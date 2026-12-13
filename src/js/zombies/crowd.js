//# zombies/crowd.js — Shared crowd behaviour for every zombie type: soft foot collision, separation, flanking, movement prediction
// One system for all types (nothing per variant). It wraps zSep (zombies pushing apart, zombies/spread.js) and zSpreadA (the
// heading each zombie takes), and only ever turns a zombie's heading or nudges overlapping zombies apart: spawn rates,
// speeds, health and damage are never touched. With everything off (Off, 0, Off, Off) both run exactly as before.
// Switches and numbers: ZCR (Game Balance → Crowd, test mode). Shipped (director, Dec 11): soft collision on, separation
// 0.25, flanking on at 15%, movement prediction off (measured with tools/crowd-sim.js).
//   soft  'on': soft collision on the feet. Each zombie has a footprint, an ellipse at its feet (half-width foot[type] px,
//         height × flat, because the ground is seen at an angle), instead of a circle round its body. Overlapping
//         footprints are pushed apart at `push` per second (today's body circles: 10; 45 keeps a crowd from piling up,
//         tools/crowd-sim.js), bigger ones move less, bosses not at
//         all. Front-to-back a crowd packs closer than side by side, the way it is drawn. Players have a footprint too
//         (`pfoot` px, 0 = none) that zombies' feet keep off, so a crowd forms a ring round you instead of piling onto
//         your spot; the ring is never wider than the zombie's biting reach less 3 px ((cr || r) + 8 - 3), so every type
//         still bites exactly as before. Players are never pushed.
//   sep   separation strength: zombies steer away from neighbours inside their personal space (`space` × both footprints)
//         before they touch. 0 = none. It turns the heading by at most `turn` radians (never backwards) and fades out
//         near the player (from `near2` px in), so the crowd still closes in to bite.
//   flank 'on': `fpct` % of plain walkers (type 0) are flankers. A flanker picks a side (left or right of its line to the
//         player, the side it already leans to) and commits to it for fmin–fmax seconds; it heads for a point `fdist` px out
//         to that side and `fwrap` × that past the player (0 = beside you, .8 = round to your side and back, where the
//         ordinary spread doesn't go), each flanker ±25%, closing in as it gets near. It changes sides only
//         when its commitment ends and that side is blocked. A slow weave (±wv radians) keeps it from marching in step.
//   pred  'on': movement prediction. Zombies that can see the player aim at where the player will be (their velocity ×
//         a look-ahead of up to `lead` seconds, shorter when close) instead of where the player is.
// Neighbours: one grid per frame (typed arrays, cell `cell` px; built after zombies move, read by the next frame's
// steering), so each zombie only looks at the 9 cells round its feet.
// V2 (each its own switch, all off by default; with all three off nothing below runs and the crowd is exactly the above):
//   dist  'on': distributed targeting. `ddir` % of zombies pursue directly (the usual way); the rest each aim at their own point
//         round the player, `drad` body widths out (each ±20%), at an angle they keep for dmin–dmax s, then pick again. The point
//         closes in as they near the player, so nobody circles an empty spot, and it is only used while the way there is clear
//         (else the usual path; stuck zombies use the path for 3 s).
//   ipred 'on': individual movement prediction. `ppct` % of zombies predict; each has its own look-ahead between pmin and
//         pmax s (kept for life); the rest aim at where the player is. Off: prediction as above (pred, lead) for everyone.
//   rdel  'on': individual reaction delays. Each zombie updates its idea of where the player is (or will be) every
//         rmin–rmax s on its own clock and keeps it in between; walking, pushing apart and biting go on every frame.
// Priority, per zombie and frame: 1 close (within ZSPR.near or dnear body widths of the real player): straight at them, always
// the real position; 2 a flanker: flanks; 3 a distributed zombie: its own point; 4 the rest: the usual path and spread. 2–4 aim
// round the zombie's idea of the player (prediction and reaction delay); 1 never. Each zombie's target is its own player, as
// before (tgt). A body width is 2 × the type's body radius (a walker: 16 px).
// V3 (its own switch, off by default; off = V2 exactly):
//   cong  'on': congestion-aware movement. `cpct` % of zombies (a roll kept for life) look round themselves every `cint` s on
//         their own clocks: when at least `cthr` zombies stand within `crad` body widths and a good share of them are ahead
//         (in the way to where it is going), it picks a less crowded spot to one side, `cdmin`–`cdmax` body widths away, that
//         it can walk to in a straight line (left or right, scored on how crowded the spot and the way there are, how many
//         others are already heading near it, a little chance), and walks there for `ccmin`–`ccmax` s. That spot is fixed on
//         the ground: the player turning doesn't end it. It ends on arriving, when the time is up, when the way gets blocked,
//         when the zombie is stuck or within `cnear` body widths (or ZSPR.near) of its player; then `ccd` s before it looks
//         again. No straight way out (corridors, doorways): no dispersal, the usual path. Separation and the pushing apart
//         go on underneath.
// Priority with V3: 1 close in; 2 dispersing; 3 flank; 4 own point (distributed); 5 the usual path.
// V3.1 (zombies/crowd-natural.js; three switches, all off by default; off = V3 exactly): sds smooth dispersal steering (a
// dispersing zombie eases into and out of its turn and bends a little toward its player), vds variable dispersal speed (it
// walks slower while dispersing), wan temporary disengagement (a few walkers that got out of the crowd wander for a while).
// Priority with V3.1: 0 wandering (until a player comes near, it is hurt, its time is up, few zombies are left); 1 close in;
// 2 dispersing (entering, active); 3 flank; 4 own point; 5 the usual path; 3–5 eased into while leaving a dispersal or a wander.
// Bug fix with V2 (Dec 12): a distributed zombie whose point is found unusable (not walkable, the way blocked) picks a new
// point instead of waiting out its whole commitment on the usual path (on Dave's House most points round the house were
// unusable, so distributed targeting hardly ran there).
const ZCR = { soft: 'on', push: 45, flat: .75, fy: 16, foot: { 0: 7, 1: 6.5, 2: 11, 4: 11 }, pfoot: 5,
  sep: .25, space: 1.8, turn: 1.2, near2: 120,
  flank: 'on', fpct: 15, fdist: 160, fwrap: .8, fmin: 3, fmax: 6, wv: .12,
  pred: 'off', lead: .5, cell: 48,
  // V2 (the director's brief, Dec 11): each its own switch, all off by default; off = the crowd behaviour above exactly
  dist: 'off', drad: 6, ddir: 50, dmin: 3, dmax: 6, dnear: 2,
  ipred: 'off', ppct: 40, pmin: 0, pmax: 1.5,
  rdel: 'off', rmin: .2, rmax: .6,
  // V3 (the director's brief, Dec 12): congestion-aware movement, off by default; off = V2 exactly
  cong: 'off', crad: 6, cthr: 8, cpct: 35, cdmin: 8, cdmax: 15, ccmin: 3, ccmax: 6, cint: .5, ccd: 3, cnear: 2,
  // V3.1 (the director's brief, Dec 12; zombies/crowd-natural.js): three switches, all off by default; off = V3 exactly
  sds: 'off', sdpa: 15, sdin: .3, sdout: .8, sdvar: 15,
  vds: 'off', vdm: .75, vddn: .3, vdup: .4,
  wan: 'off', wch: 15, wcap: 2, wsp: .5, wrad: 8, wtmin: 5, wtmax: 15, wimin: 2, wimax: 4, wacc: .4, wforce: 10 };
// a type's footprint half-width: its own (ZCR.foot), or from its size like today's body circle
function zcFoot(z) { const f = ZCR.foot[z.t]; return f != null ? +f : Math.min(ZT[z.t].r, 22) * .8 }
// zombies that take part: the same ones today's push-apart uses (not survivors, ghosts, the People Eater, ones in the air,
// lying down or still crawling out of the ground)
function zcIn(z) { const T = ZT[z.t]; return !(z.hp <= 0 || T.sv || T.gh || z.lp || z.alt > 4 || z.t == 14 || z.ri > 0) }
function zcOff() { return ZCR.soft != 'on' && !(ZCR.sep > 0) && ZCR.flank != 'on' && ZCR.pred != 'on' && !zcV2On() }
function zcV2On() { return ZCR.dist == 'on' || ZCR.ipred == 'on' || ZCR.rdel == 'on' || ZCR.cong == 'on' }

// ---------- the neighbour grid ----------
// per zombie in the grid: X, Y (its feet), FR (footprint half-width), kept in typed arrays so the neighbour loops read no
// object properties; a cell is as wide as the widest personal space, so the 9 cells round a zombie hold every neighbour
const ZCG = { head: null, next: null, X: null, Y: null, FR: null, L: [], cols: 0, rows: 0, c: 48, frame: 0 };
function zcGrid() {
  let big = 0; for (const k in ZCR.foot) big = Math.max(big, +ZCR.foot[k] || 0); big = Math.max(big, 17.6);   // 17.6: the widest fallback (r 22 × .8)
  const c = ZCG.c = Math.max(ZCR.cell, 2 * big * Math.max(1, ZCR.space)), cols = ZCG.cols = Math.max(1, Math.ceil((WW || 1) / c) + 2), rows = ZCG.rows = Math.max(1, Math.ceil((WH || 1) / c) + 2), N = cols * rows;
  if (!ZCG.head || ZCG.head.length < N) ZCG.head = new Int32Array(N);
  ZCG.head.fill(-1, 0, N);
  const L = ZCG.L; L.length = 0; for (const z of zs) if (zcIn(z) && isFinite(z.x) && isFinite(z.y)) L.push(z);   // a broken position never enters the grid
  if (!ZCG.next || ZCG.next.length < L.length) { const n = Math.max(256, L.length * 2); ZCG.next = new Int32Array(n); ZCG.X = new Float32Array(n); ZCG.Y = new Float32Array(n); ZCG.FR = new Float32Array(n) }
  for (let i = 0; i < L.length; i++) { const z = L[i], k = zcCell(z.x, z.y + ZCR.fy); z._cg = i; ZCG.next[i] = ZCG.head[k]; ZCG.head[k] = i; ZCG.X[i] = z.x; ZCG.Y[i] = z.y; ZCG.FR[i] = zcFoot(z) }
  ZCG.frame++;
}
function zcCell(x, y) { const c = ZCG.c, i = Math.min(ZCG.cols - 1, Math.max(0, Math.floor(x / c) + 1)), j = Math.min(ZCG.rows - 1, Math.max(0, Math.floor(y / c) + 1)); return j * ZCG.cols + i }

// ---------- soft collision on the feet ----------
function zcSoft(dt) {
  zcGrid();
  const L = ZCG.L, H = ZCG.head, NX = ZCG.next, cols = ZCG.cols, rows = ZCG.rows, c = ZCG.c, f = Math.min(1, dt * ZCR.push), fl = ZCR.flat || .55;
  for (let a = 0; a < L.length; a++) {
    const z = L[a]; if (z.un > 0) continue;
    const rz = ZCG.FR[a], ci = Math.min(cols - 1, Math.max(0, Math.floor(z.x / c) + 1)), cj = Math.min(rows - 1, Math.max(0, Math.floor((z.y + ZCR.fy) / c) + 1)), Bz = ZT[z.t].boss;
    for (let j = Math.max(0, cj - 1); j <= Math.min(rows - 1, cj + 1); j++) for (let i = Math.max(0, ci - 1); i <= Math.min(cols - 1, ci + 1); i++)
      for (let b = H[j * cols + i]; b >= 0; b = NX[b]) {
        if (b <= a) continue; const rw = ZCG.FR[b], R = rz + rw, w = L[b], dx = w.x - z.x; if (dx >= R || dx <= -R) continue; if (w.un > 0) continue;
        const dy = (w.y - z.y) / fl, dd = dx * dx + dy * dy; if (dd >= R * R) continue;
        const d = Math.sqrt(dd), ov = (R - d) * f * .5, ux = d > .01 ? dx / d : Math.random() - .5, uy = d > .01 ? dy / d : Math.random() - .5,
          mz = Bz ? 0 : rw / R, mw = ZT[w.t].boss ? 0 : rz / R;     // bigger ones move less, bosses not at all (as today)
        z.x -= ux * ov * mz * 2; z.y -= uy * ov * mz * 2 * fl; w.x += ux * ov * mw * 2; w.y += uy * ov * mw * 2 * fl;
      }
  }
  // players' footprints: zombies' feet keep off them (a ring inside biting reach); bosses as today
  if (ZCR.pfoot > 0) for (const p of (typeof PL != 'undefined' && PL ? PL : [P])) { if (!alive(p)) continue;
    for (const z of L) { const T = ZT[z.t]; if (T.boss || z.un > 0) continue;
      const R = Math.min(ZCR.pfoot + zcFoot(z), (T.cr || T.r) + 8 - 3), dx = z.x - p.x, dy = (z.y - p.y) / fl, dd = dx * dx + dy * dy; if (dd >= R * R) continue;
      const d = Math.sqrt(dd), k = R - d; if (d < .01) { z.x += k; continue } z.x += dx / d * k; z.y += dy / d * k * fl } }
  for (const z of L) push(z, z.un > 0 ? 6 : Math.min(ZT[z.t].r, 22));   // walls, as today
}

// ---------- separation: steer away from neighbours before touching ----------
const ZCNB = 12;
function zcSteer(z, T, a) {
  const s = ZCR.sep; if (!(s > 0) || !ZCG.head || !zcIn(z) || z.un > 0 || T.boss || !P) return a;
  const pd = Math.hypot(P.x - z.x, P.y - z.y), g = Math.min(1, Math.max(0, (pd - 40) / Math.max(1, ZCR.near2 - 40))); if (!g) return a;
  const fl = ZCR.flat || .55, ifl = 1 / fl, sp = ZCR.space, rz = zcFoot(z), cols = ZCG.cols, rows = ZCG.rows, c = ZCG.c, H = ZCG.head, NX = ZCG.next,
    GX = ZCG.X, GY = ZCG.Y, FR = ZCG.FR, me = ZCG.L[z._cg] === z ? z._cg : -1, zx = z.x, zy = z.y,
    ci = Math.min(cols - 1, Math.max(0, Math.floor(zx / c) + 1)), cj = Math.min(rows - 1, Math.max(0, Math.floor((zy + ZCR.fy) / c) + 1));
  let sx = 0, sy = 0, n = 0;
  // at most ZCNB neighbours count (in a packed crowd the nearest rows are what matter; keeps a big horde cheap)
  for (let j = Math.max(0, cj - 1); j <= Math.min(rows - 1, cj + 1) && n < ZCNB; j++) for (let i = Math.max(0, ci - 1); i <= Math.min(cols - 1, ci + 1) && n < ZCNB; i++)
    for (let b = H[j * cols + i]; b >= 0 && n < ZCNB; b = NX[b]) {
      if (b === me) continue;
      const R = (rz + FR[b]) * sp, dx = zx - GX[b]; if (dx >= R || dx <= -R) continue;
      const dy = (zy - GY[b]) * ifl, dd = dx * dx + dy * dy; if (dd >= R * R) continue;
      n++; const d = Math.sqrt(dd); if (d < .01) { sx += Math.cos(me); sy += Math.sin(me); continue }
      const k = (1 - d / R) / d; sx += dx * k; sy += dy * k * fl;
    }
  if (!sx && !sy) return a;
  let b = Math.atan2(Math.sin(a) + sy * s * g, Math.cos(a) + sx * s * g), t = b - a;
  while (t > Math.PI) t -= 2 * Math.PI; while (t < -Math.PI) t += 2 * Math.PI;
  return a + Math.max(-ZCR.turn, Math.min(ZCR.turn, t));
}

// ---------- flanking ----------
function zcFlankA(z, T, dt) {
  if (z.t !== 0 || T.boss || T.gh || T.sv || z.lp || z.alt > 4 || z.ri > 0 || !alive(P)) return null;
  if (z.fkr === undefined) z.fkr = Math.random();                  // its roll: a flanker while fkr < fpct % (so the slider works live)
  if (z.fkr * 100 >= ZCR.fpct) return null;
  const dx = P.x - z.x, dy = P.y - z.y, d = Math.hypot(dx, dy) || 1; if (d < ZSPR.near) return null;   // close: straight at you
  if (!z.fks) { z.fks = z.fo ? Math.sign(z.fo) : (Math.random() < .5 ? -1 : 1); z.fkt = ZCR.fmin + Math.random() * Math.max(0, ZCR.fmax - ZCR.fmin); z.fkj = .75 + Math.random() * .5; z.fkw = Math.random() * 6.283 }
  if (z.un > 0) z.fno = 3; if (z.fno > 0) { z.fno -= dt; return null }   // stuck: the normal path for a few seconds
  const o = Math.min(ZCR.fdist * z.fkj, (d - ZSPR.near) * 1.2), ux = dx / d, uy = dy / d,
    tx = P.x - uy * o * z.fks + ux * o * ZCR.fwrap, ty = P.y + ux * o * z.fks + uy * o * ZCR.fwrap;
  z.fct = (z.fct ?? Math.random() * ZSPR.chk) - dt;
  if (z.fct <= 0) { z.fct = ZSPR.chk; z.fok = tx > 10 && ty > 10 && tx < WW - 10 && ty < WH - 10 && !fdBad(tx, ty) && zOpen(z) && zWide(z, { x: tx, y: ty }, T.r + 6) }
  z.fkt -= dt;
  if (z.fkt <= 0) { if (!z.fok) { z.fks = -z.fks; z.fct = 0 } z.fkt = ZCR.fmin + Math.random() * Math.max(0, ZCR.fmax - ZCR.fmin) }
  if (!z.fok) return null;
  return Math.atan2(ty - z.y, tx - z.x) + Math.sin(performance.now() / 1000 * .9 + z.fkw) * ZCR.wv;
}

// ---------- movement prediction: each player's velocity, smoothed ----------
function zcVel(dt) {
  if (!(dt > 0)) return;
  for (const p of (typeof PL != 'undefined' && PL ? PL : [P])) { if (!p) continue;
    if (p._cpx != null) { const vx = (p.x - p._cpx) / dt, vy = (p.y - p._cpy) / dt;
      if (Math.hypot(vx, vy) > 1500) { p._cvx = p._cvy = 0 } else { p._cvx = p._cvx == null ? vx : p._cvx * .8 + vx * .2; p._cvy = p._cvy == null ? vy : p._cvy * .8 + vy * .2 } }
    p._cpx = p.x; p._cpy = p.y }
}
function zcAhead(z, T) {
  const p = P; if (ZCR.pred != 'on' || !p || p._cvx == null) return p;
  const d = Math.hypot(p.x - z.x, p.y - z.y), t = Math.min(ZCR.lead, d / Math.max(1, T.sp) * .5);
  const q = p._cpp && Object.getPrototypeOf(p._cpp) === p ? p._cpp : (p._cpp = Object.create(p));
  q.x = p.x + p._cvx * t; q.y = p.y + p._cvy * t; return q;
}

// ---------- V2: each zombie's own idea of the player, distributed targets ----------
// look-ahead in seconds for this zombie: its own (individual prediction: a share predict, each its own lead, kept for life;
// the rolls are fractions, so the sliders work live) or everyone's (prediction)
function zcLook(z) {
  if (ZCR.ipred == 'on') { if (z.cpr === undefined) { z.cpr = Math.random(); z.cpf = Math.random() } return z.cpr * 100 < ZCR.ppct ? ZCR.pmin + z.cpf * Math.max(0, ZCR.pmax - ZCR.pmin) : 0 }
  return ZCR.pred == 'on' ? ZCR.lead : 0;
}
// where this zombie thinks its player is or will be (shorter look-ahead when close, as prediction does); with reaction
// delays it refreshes that on its own clock and keeps it in between (and at once when its player changes)
function zcAnchor(z, T, dt) {
  const p = P, idea = () => { const L = zcLook(z); let x = p.x, y = p.y; if (L > 0 && p._cvx != null) { const t = Math.min(L, Math.hypot(p.x - z.x, p.y - z.y) / Math.max(1, T.sp) * .5); x += p._cvx * t; y += p._cvy * t } z.cax = x; z.cay = y };
  if (ZCR.rdel == 'on') { z.crt = (z.crt ?? Math.random() * ZCR.rmax) - dt; if (z.crt <= 0 || z.crp !== p || z.cax == null) { idea(); z.crp = p; z.crt = ZCR.rmin + Math.random() * Math.max(0, ZCR.rmax - ZCR.rmin) } }
  else idea();
  const q = z._cq && Object.getPrototypeOf(z._cq) === p ? z._cq : (z._cq = Object.create(p)); q.x = z.cax; q.y = z.cay; return q;
}
// a distributed zombie's heading to its own point round the player (P is its idea of the player here); null: pursue directly
function zcDistA(z, T, dt, bw, near) {
  if (z.cdr === undefined) z.cdr = Math.random(); if (z.cdr * 100 < ZCR.ddir) return null;
  if (z.un > 0) z.dno = 3; if (z.dno > 0) { z.dno -= dt; return null }
  const p = P, d = Math.hypot(p.x - z.x, p.y - z.y) || 1;
  z.dkt = (z.dkt ?? 0) - dt;
  if (z.dka == null || z.dkt <= 0) { z.dka = Math.atan2(z.y - p.y, z.x - p.x) + (Math.random() * 2 - 1) * 1.9; z.dkj = .8 + Math.random() * .4; z.dkt = ZCR.dmin + Math.random() * Math.max(0, ZCR.dmax - ZCR.dmin) }
  const o = Math.min(ZCR.drad * bw * z.dkj, Math.max(0, (d - near) * .8)), tx = p.x + Math.cos(z.dka) * o, ty = p.y + Math.sin(z.dka) * o;
  z.dck = (z.dck ?? Math.random() * ZSPR.chk) - dt;
  if (z.dck <= 0) { z.dck = ZSPR.chk; const op = zOpen(z); z.dok = tx > 10 && ty > 10 && tx < WW - 10 && ty < WH - 10 && !fdBad(tx, ty) && op && zWide(z, { x: tx, y: ty }, T.r + 6);
    if (!z.dok && op) z.dkt = 0 }   // the point itself is unusable (not walkable or the way blocked): pick another next frame (fix, Dec 12)
  if (!z.dok) return null;
  z._ctx = tx; z._cty = ty; return Math.atan2(ty - z.y, tx - z.x);
}
// the heading with V2 on; z._cr: what it did this frame (1 close, 2 flank, 3 distributed, 4 the usual), for the debug overlay
function zcV2A(z, T, a, dt, sa0) {
  const p = P; z._cr = 0; z._ctx = null; z._cp = p;
  if (T.boss || T.gh || T.sv || z.t == 14 || z.lp || z.alt > 4 || z.ri > 0 || !alive(p)) return sa0(z, T, a, dt);
  const bw = 2 * Math.min(T.r, 22), cg = ZCR.cong == 'on', near = Math.max(ZSPR.near, ZCR.dnear * bw, cg ? ZCR.cnear * bw : 0);
  if (z.cwn) { const h = zcWanA(z, T, dt, bw); if (h != null) { z._cr = 8; return h } }   // V3.1: wandering comes first, until something ends it
  if (Math.hypot(p.x - z.x, p.y - z.y) < near) { if (z.cds) { z.cds = null; z.cgcd = ZCR.ccd; z.cge = 'close' } z.cxb = null; z._cr = 1; return a }
  if (cg) { const g = zcCongA(z, T, dt, bw, near); if (g != null) { z._cr = 5; return z.cds && zcN31() ? zcNDisp(z, T, g, dt, p) : g } } else if (z.cds) z.cds = null;
  if (z.cwn) { z._cr = 8; return z.cwn.h }             // it began to wander this frame (its dispersal just ended)
  P = zcAnchor(z, T, dt);
  let r = null;
  if (ZCR.flank == 'on') { r = zcFlankA(z, T, dt); if (r != null) z._cr = 2 }
  if (r == null && ZCR.dist == 'on') { r = zcDistA(z, T, dt, bw, near); if (r != null) z._cr = 3 }
  if (r == null) { z._cr = 4; r = sa0(z, T, a, dt) }
  return z.cxb ? zcNExit(z, T, r, dt) : r;             // V3.1: eased back into pursuit after a dispersal or a wander
}

// ---------- V3: congestion-aware movement ----------
// zombies within R of (x, y) in the grid (feet), and of those how many lie ahead along (ux, uy) within 60°; stops at cap
function zcCount(x, y, R, me, ux, uy, cap) {
  if (!ZCG.head) return [0, 0];
  const c = ZCG.c, cols = ZCG.cols, rows = ZCG.rows, H = ZCG.head, NX = ZCG.next, GX = ZCG.X, GY = ZCG.Y, k = Math.ceil(R / c),
    ci = Math.min(cols - 1, Math.max(0, Math.floor(x / c) + 1)), cj = Math.min(rows - 1, Math.max(0, Math.floor((y + ZCR.fy) / c) + 1)), R2 = R * R;
  let n = 0, a = 0;
  for (let j = Math.max(0, cj - k); j <= Math.min(rows - 1, cj + k); j++) for (let i = Math.max(0, ci - k); i <= Math.min(cols - 1, ci + k); i++)
    for (let b = H[j * cols + i]; b >= 0; b = NX[b]) { if (b === me) continue; const dx = GX[b] - x, dy = GY[b] - y, dd = dx * dx + dy * dy; if (dd >= R2) continue;
      n++; if (ux != null && dx * ux + dy * uy > .5 * Math.sqrt(dd)) a++; if (n >= cap) return [n, a] }
  return [n, a];
}
// the spots zombies are dispersing to right now (built once a frame), so a zombie choosing one can see where others are going
const ZCDS = { L: [], f: -1 };
function zcDsList() { if (ZCDS.f === ZCG.frame) return ZCDS.L; ZCDS.f = ZCG.frame; const L = ZCDS.L; L.length = 0; for (const z of zs) if (z.cds) L.push(z.cds); return L }
// look round: crowded, and the way ahead too? then pick a spot to one side and commit (z.cds), or leave it (no way out)
function zcCongEval(z, T, p, bw, ux, uy) {
  const me = ZCG.L[z._cg] === z ? z._cg : -1, R = ZCR.crad * bw, [n, ah] = zcCount(z.x, z.y, R, me, ux, uy, Math.max(ZCR.cthr * 3, 24));
  z.cgn = n; z.cgc = n >= ZCR.cthr && ah >= Math.max(2, n * .3); if (!z.cgc) return;
  const D = zcDsList(), base = Math.atan2(uy, ux), dpl = Math.hypot(p.x - z.x, p.y - z.y), C = [];
  for (const sd of [-1, 1]) for (const off of [.85, 1.25, 1.75]) {      // left and right, from ahead-and-aside to well aside
    const a = base + sd * (off + (Math.random() - .5) * .35), dist = (ZCR.cdmin + Math.random() * Math.max(0, ZCR.cdmax - ZCR.cdmin)) * bw,
      x = z.x + Math.cos(a) * dist, y = z.y + Math.sin(a) * dist;
    if (x < 12 || y < 12 || x > WW - 12 || y > WH - 12 || fdBad(x, y)) { C.push({ x, y, bad: 1 }); continue }
    const nd = zcCount(x, y, R * .75, -1, null, null, 30)[0], nm = zcCount((x + z.x) / 2, (y + z.y) / 2, bw * 2.5, me, null, null, 30)[0];
    let nq = 0; for (const q of D) if (Math.hypot(q.x - x, q.y - y) < R) nq++;
    C.push({ x, y, s: nd + nm * .6 + nq * 2.5 + Math.max(0, Math.hypot(p.x - x, p.y - y) - dpl) / bw * .15 + Math.random() * 1.5 });
  }
  const ok = C.filter(c => !c.bad).sort((a, b) => a.s - b.s), rej = C.filter(c => c.bad);
  let pick = null; for (const c of ok.slice(0, 2)) { if (zWide(z, c, T.r + 2)) { pick = c; break } rej.push(c) }   // a straight way there, at most 2 looks (line checks cost)
  z.cgr2 = rej.map(c => [c.x, c.y]); z.cgrt = 1;
  if (!pick) { z.cgx = (z.cgx || 0) + 1; return }   // no way out (a corridor, a doorway): the usual path
  z.cds = { x: pick.x, y: pick.y, t: ZCR.ccmin + Math.random() * Math.max(0, ZCR.ccmax - ZCR.ccmin) }; z.cgs = (z.cgs || 0) + 1;
}
// a zombie's dispersal this frame: its heading to its spot, or null (not dispersing); ends it when due and starts the cooldown
function zcCongA(z, T, dt, bw, near) {
  if (z.cgp === undefined) z.cgp = Math.random(); if (z.cgp * 100 >= ZCR.cpct) { z.cds = null; return null }
  const p = P, dr = Math.hypot(p.x - z.x, p.y - z.y);
  z.cgt = (z.cgt ?? Math.random() * ZCR.cint) - dt; z.cgcd = (z.cgcd || 0) - dt; if (z.cgrt > 0) z.cgrt -= dt;
  const end = why => { z.cds = null; z.cgcd = ZCR.ccd; z.cge = why; if (zcN31()) zcNDone(z, T, why, bw); return null };
  if (z.cds) {
    const q = z.cds; q.t -= dt;
    if (dr < near) return end('close'); if (z.un > 0) return end('stuck'); if (q.t <= 0) return end('time'); if (Math.hypot(q.x - z.x, q.y - z.y) < bw * 1.5) return end('there');
    if (z.cgt <= 0) { z.cgt = Math.max(1, ZCR.cint); if (!zWide(z, q, T.r + 2)) { z.cgr2 = [[q.x, q.y]]; z.cgrt = 1; return end('blocked') } }
    return Math.atan2(q.y - z.y, q.x - z.x);
  }
  if (z.cgt > 0) return null; z.cgt = ZCR.cint;
  if (z.cgcd > 0 || z.un > 0 || dr < Math.max(near * 2, ZCR.cdmin * bw)) { z.cgc = 0; return null }   // cooling down, stuck, or close enough to just attack
  const h = z._ch ?? Math.atan2(p.y - z.y, p.x - z.x);
  zcCongEval(z, T, p, bw, Math.cos(h), Math.sin(h));
  return z.cds ? Math.atan2(z.cds.y - z.y, z.cds.x - z.x) : null;
}

// ---------- the debug overlays (test switches Show crowd targeting, Show crowd congestion; test mode only) ----------
// targeting: each zombie's line to what it heads for (red closing in, purple dispersing, orange flanking, cyan its own point,
// pale its idea of the player), a magenta cross where a zombie thinks the player will be, the targeting radius round each
// player, a dot over each zombie in its colour
// V3.1 states: 6 entering a dispersal (light purple), 7 leaving one (pink), 8 wandering (green), 9 reacquiring a player (yellow)
const ZCDC = { 1: '#ff5a4a', 2: '#ff9a2e', 3: '#4ad8ff', 4: 'rgba(255,240,200,.55)', 5: '#c77dff', 6: '#e2c2ff', 7: '#ff8ad0', 8: '#7dffb0', 9: '#ffe14a' },
  ZCDL = { 1: 'CLOSE', 2: 'FLANK', 3: 'POINT', 4: 'PATH', 5: 'DISPERSE', 6: 'ENTER', 7: 'EXIT', 8: 'WANDER', 9: 'REACQUIRE' };
function zcDbgDr() {
  const A = typeof DT == 'function' && DT('crd'), B = typeof DT == 'function' && DT('crc'); if (!A && !B) return;
  X.save(); X.lineWidth = 1; X.textAlign = 'center'; X.font = '10px VT323, ui-monospace, monospace';
  const x0 = cam.x - 60, y0 = cam.y - 60, x1 = cam.x + W + 60, y1 = cam.y + H + 60, vis = z => z._cr && z.x > x0 && z.x < x1 && z.y > y0 && z.y < y1;
  if (A) {
    if (ZCR.dist == 'on') for (const p of (typeof PL != 'undefined' && PL ? PL : [P])) { if (!alive(p)) continue; X.strokeStyle = 'rgba(74,216,255,.6)'; X.setLineDash([5, 5]); X.beginPath(); X.arc(p.x, p.y, ZCR.drad * 2 * ZT[0].r, 0, 7); X.stroke(); X.setLineDash([]) }
    for (const z of zs) { if (!vis(z)) continue; const c = ZCDC[z._cr], p = z._cp || P;
      const ds = (z._cr == 5 || z._cr == 6) && z.cds ? z.cds : z._cr == 8 && z.cwn ? z.cwn : null, tx = z._cr == 1 ? p.x : z._cr == 3 ? z._ctx : ds ? ds.x : z._cr == 4 ? z.cax : null, ty = z._cr == 1 ? p.y : z._cr == 3 ? z._cty : ds ? ds.y : z._cr == 4 ? z.cay : null;
      X.strokeStyle = c; X.fillStyle = c;
      if (tx != null) { X.beginPath(); X.moveTo(z.x, z.y); X.lineTo(tx, ty); X.stroke(); if (z._cr == 3) X.fillRect(tx - 1.5, ty - 1.5, 3, 3) }
      else { const h = z._ch ?? 0; X.beginPath(); X.moveTo(z.x, z.y); X.lineTo(z.x + Math.cos(h) * 24, z.y + Math.sin(h) * 24); X.stroke() }
      X.fillRect(z.x - 2, z.y - ZT[z.t].r - 9, 4, 4);
      if (z._cr > 1 && z.cax != null && Math.hypot(z.cax - p.x, z.cay - p.y) > 4) { X.strokeStyle = '#ff4ae0'; X.beginPath(); X.moveTo(z.cax - 3, z.cay - 3); X.lineTo(z.cax + 3, z.cay + 3); X.moveTo(z.cax + 3, z.cay - 3); X.lineTo(z.cax - 3, z.cay + 3); X.stroke() } }
  }
  // congestion (V3): each taking part shows how many stand round it (red at the threshold or over), an orange ring when its way is
  // crowded, the detection radius round crowded and dispersing ones, the heading it is taking, and while dispersing a purple line
  // to its spot (a diamond) with the seconds left; grey crosses where a spot was turned down (no straight way there, not walkable);
  // a tag with what it is doing; at the top, how many are dispersing, crowded and cooling down
  // V3.1: ENTER / EXIT / WANDER / REACQUIRE tags with how far the turn has got (%), × its walking speed when slowed, a wanderer's
  // green line to its spot, the seconds it has left and its reacquisition radius, why its last dispersal or wander ended (while
  // it cools down), UNSTUCK while the unstuck system has it; at the top also how many wander and the cap
  if (B) { let nD = 0, nC = 0, nK = 0, nP = 0, nW = 0;
    for (const z of zs) { if (z.cwn) nW++; if (z.cgp === undefined || z.cgp * 100 >= ZCR.cpct) continue; nP++; if (z.cds) nD++; else if (z.cgc) nC++; if (!z.cds && z.cgcd > 0) nK++;
      if (!vis(z)) continue; const bw = 2 * Math.min(ZT[z.t].r, 22), r = ZT[z.t].r;
      if (z.cgc || z.cds) { X.strokeStyle = 'rgba(255,154,46,.35)'; X.beginPath(); X.arc(z.x, z.y, ZCR.crad * bw, 0, 7); X.stroke() }
      if (z.cgc && !z.cds) { X.strokeStyle = '#ff9a2e'; X.lineWidth = 2; X.beginPath(); X.arc(z.x, z.y, r + 4, 0, 7); X.stroke(); X.lineWidth = 1 }
      const h = z._ch; if (h != null) { X.strokeStyle = 'rgba(255,255,255,.7)'; X.beginPath(); X.moveTo(z.x, z.y); X.lineTo(z.x + Math.cos(h) * 18, z.y + Math.sin(h) * 18); X.stroke() }
      if (z.cds) { const q = z.cds; X.strokeStyle = '#c77dff'; X.fillStyle = '#c77dff'; X.beginPath(); X.moveTo(z.x, z.y); X.lineTo(q.x, q.y); X.stroke();
        X.beginPath(); X.moveTo(q.x, q.y - 5); X.lineTo(q.x + 5, q.y); X.lineTo(q.x, q.y + 5); X.lineTo(q.x - 5, q.y); X.closePath(); X.fill(); X.fillText(q.t.toFixed(1) + 's', q.x, q.y - 8) }
      if (z.cgrt > 0 && z.cgr2) { X.strokeStyle = 'rgba(180,180,180,.8)'; for (const [qx, qy] of z.cgr2) { X.beginPath(); X.moveTo(qx - 3, qy - 3); X.lineTo(qx + 3, qy + 3); X.moveTo(qx + 3, qy - 3); X.lineTo(qx - 3, qy + 3); X.stroke() } }
      X.fillStyle = z.cgn >= ZCR.cthr ? '#ff5a4a' : '#9be860'; X.fillText(String(z.cgn ?? '-'), z.x, z.y - r - 12);
      if (z.cwn) { const w = z.cwn; X.strokeStyle = '#7dffb0'; X.fillStyle = '#7dffb0'; X.beginPath(); X.moveTo(z.x, z.y); X.lineTo(w.x, w.y); X.stroke(); X.fillRect(w.x - 2, w.y - 2, 4, 4);
        X.setLineDash([3, 5]); X.beginPath(); X.arc(z.x, z.y, ZCR.wrad * bw, 0, 7); X.stroke(); X.setLineDash([]); X.fillText(Math.max(0, w.t).toFixed(1) + 's', z.x, z.y - r - 22) }
      X.fillStyle = ZCDC[z._cr] || '#fff'; X.fillText((ZCDL[z._cr] || '') + ((z._cr == 6 || z._cr == 7 || z._cr == 9) && z.ctp != null ? ' ' + Math.round(z.ctp * 100) + '%' : ''), z.x, z.y + r + 12);
      let ln = z.cvm != null && z.cvm !== 1 ? '×' + z.cvm.toFixed(2) : ''; if (z.un > 0) ln += (ln ? ' ' : '') + 'UNSTUCK';
      if (!z.cds && !z.cwn && z.cgcd > 0) { const y = z.cwe && z.cwt === z.cws ? 'wander: ' + z.cwe : z.cge ? 'end: ' + z.cge : ''; if (y) ln += (ln ? ' ' : '') + y }
      if (ln) { X.fillStyle = '#e9f1e2'; X.fillText(ln, z.x, z.y + r + 22) } }
    X.fillStyle = 'rgba(0,0,0,.55)'; X.fillRect(cam.x + W / 2 - 210, cam.y + 58, 420, 18); X.fillStyle = '#e9f1e2'; X.font = '14px VT323, ui-monospace, monospace';
    X.fillText(ZCR.cong == 'on' ? 'Dispersing ' + nD + ' · crowded ' + nC + ' · cooling down ' + nK + ' · taking part ' + nP + (ZCR.wan == 'on' ? ' · wandering ' + nW + ' of ' + Math.floor(zs.filter(z => z.hp > 0).length * ZCR.wcap / 100) + ' allowed' : '') : 'Congestion-aware movement is off', cam.x + W / 2, cam.y + 71) }
  X.restore();
}

// ---------- hooked into the game ----------
if (typeof zSpreadA == 'function') {
  const sa0 = zSpreadA;
  zSpreadA = function (z, T, a, dt) {
    if (z.cvm != null || z.cwn || z.cxb) zcNKeep(z, dt);            // V3.1: its walking speed eases; all cleared when V3.1 is off
    if (zcOff()) return sa0(z, T, a, dt);                            // everything off: exactly today's game
    const P0 = P; let r = a;
    if (zcV2On()) { try { r = zcV2A(z, T, a, dt, sa0) } finally { P = P0 } if ((z.cds || z.cwn) && z.cvm == null && zcN31()) zcNKeep(z, dt); z._cb = r; return z._ch = zcSteer(z, T, r) }
    P = zcAhead(z, T);
    try { const f = ZCR.flank == 'on' ? zcFlankA(z, T, dt) : null; r = f != null ? f : sa0(z, T, a, dt) } finally { P = P0 }
    return zcSteer(z, T, r);
  };
  zSpreadA.base = sa0;
}
if (typeof zSep == 'function') {
  const sp0 = zSep;
  zSep = function (dt) {
    if (ZCR.pred == 'on' || ZCR.ipred == 'on') zcVel(dt);
    if (ZCR.soft == 'on') return zcSoft(dt);
    sp0(dt); if (ZCR.sep > 0 || ZCR.cong == 'on') zcGrid();          // separation and congestion read the grid next frame
  };
  zSep.base = sp0;
}
