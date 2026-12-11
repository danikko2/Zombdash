//# zombies/crowd.js — Shared crowd behaviour for every zombie type: soft foot collision, separation, flanking, movement prediction
// One system for all types (nothing per variant). It wraps zSep (zombies pushing apart, zombies/spread.js) and zSpreadA (the
// heading each zombie takes), and only ever turns a zombie's heading or nudges overlapping zombies apart: spawn rates,
// speeds, health and damage are never touched. With everything off (Off, 0, Off, Off) both run exactly as before.
// Switches and numbers: ZCR (Game Balance → Crowd, test mode; the shipped values are the defaults below).
//   soft  'on': soft collision on the feet. Each zombie has a footprint, an ellipse at its feet (half-width foot[type] px,
//         height × flat, because the ground is seen at an angle), instead of a circle round its body. Overlapping
//         footprints are pushed apart at `push` per second (today's body circles: 10), bigger ones move less, bosses not at
//         all. Front-to-back a crowd packs closer than side by side, the way it is drawn.
//   sep   separation strength: zombies steer away from neighbours inside their personal space (`space` × both footprints)
//         before they touch. 0 = none. It turns the heading by at most `turn` radians (never backwards) and fades out
//         near the player (from `near2` px in), so the crowd still closes in to bite.
//   flank 'on': `fpct` % of plain walkers (type 0) are flankers. A flanker picks a side (left or right of its line to the
//         player, the side it already leans to) and commits to it for fmin–fmax seconds; it heads for a point `fdist` px out
//         to that side (each flanker ±25%, a little past the player), closing in as it gets near. It changes sides only
//         when its commitment ends and that side is blocked. A slow weave (±wv radians) keeps it from marching in step.
//   pred  'on': movement prediction. Zombies that can see the player aim at where the player will be (their velocity ×
//         a look-ahead of up to `lead` seconds, shorter when close) instead of where the player is.
// Neighbours: one grid per frame (typed arrays, cell `cell` px; built after zombies move, read by the next frame's
// steering), so each zombie only looks at the 9 cells round its feet.
const ZCR = { soft: 'off', push: 10, flat: .55, fy: 16, foot: { 0: 7, 1: 6.5, 2: 11, 4: 11 },
  sep: 0, space: 1.8, turn: 1.2, near2: 120,
  flank: 'off', fpct: 15, fdist: 160, fmin: 3, fmax: 6, wv: .12,
  pred: 'off', lead: .5, cell: 48 };
// a type's footprint half-width: its own (ZCR.foot), or from its size like today's body circle
function zcFoot(z) { const f = ZCR.foot[z.t]; return f != null ? +f : Math.min(ZT[z.t].r, 22) * .8 }
// zombies that take part: the same ones today's push-apart uses (not survivors, ghosts, the People Eater, ones in the air,
// lying down or still crawling out of the ground)
function zcIn(z) { const T = ZT[z.t]; return !(z.hp <= 0 || T.sv || T.gh || z.lp || z.alt > 4 || z.t == 14 || z.ri > 0) }
function zcOff() { return ZCR.soft != 'on' && !(ZCR.sep > 0) && ZCR.flank != 'on' && ZCR.pred != 'on' }

// ---------- the neighbour grid ----------
const ZCG = { head: null, next: null, L: [], cols: 0, rows: 0, c: 48, frame: 0 };
function zcGrid() {
  let big = 0; for (const k in ZCR.foot) big = Math.max(big, +ZCR.foot[k] || 0);
  const c = ZCG.c = Math.max(ZCR.cell, 2 * Math.max(big, 18) * Math.max(1, ZCR.space)), cols = ZCG.cols = Math.max(1, Math.ceil((WW || 1) / c) + 2), rows = ZCG.rows = Math.max(1, Math.ceil((WH || 1) / c) + 2), N = cols * rows;
  if (!ZCG.head || ZCG.head.length < N) ZCG.head = new Int32Array(N);
  ZCG.head.fill(-1, 0, N);
  const L = ZCG.L; L.length = 0; for (const z of zs) if (zcIn(z)) L.push(z);
  if (!ZCG.next || ZCG.next.length < L.length) ZCG.next = new Int32Array(Math.max(256, L.length * 2));
  for (let i = 0; i < L.length; i++) { const z = L[i], k = zcCell(z.x, z.y + ZCR.fy); z._cg = i; ZCG.next[i] = ZCG.head[k]; ZCG.head[k] = i }
  ZCG.frame++;
}
function zcCell(x, y) { const c = ZCG.c, i = Math.min(ZCG.cols - 1, Math.max(0, Math.floor(x / c) + 1)), j = Math.min(ZCG.rows - 1, Math.max(0, Math.floor(y / c) + 1)); return j * ZCG.cols + i }

// ---------- soft collision on the feet ----------
function zcSoft(dt) {
  zcGrid();
  const L = ZCG.L, H = ZCG.head, NX = ZCG.next, cols = ZCG.cols, rows = ZCG.rows, c = ZCG.c, f = Math.min(1, dt * ZCR.push), fl = ZCR.flat || .55;
  for (let a = 0; a < L.length; a++) {
    const z = L[a]; if (z.un > 0) continue;
    const rz = zcFoot(z), ci = Math.min(cols - 1, Math.max(0, Math.floor(z.x / c) + 1)), cj = Math.min(rows - 1, Math.max(0, Math.floor((z.y + ZCR.fy) / c) + 1)), Bz = ZT[z.t].boss;
    for (let j = Math.max(0, cj - 1); j <= Math.min(rows - 1, cj + 1); j++) for (let i = Math.max(0, ci - 1); i <= Math.min(cols - 1, ci + 1); i++)
      for (let b = H[j * cols + i]; b >= 0; b = NX[b]) {
        if (b <= a) continue; const w = L[b]; if (w.un > 0) continue;
        const rw = zcFoot(w), R = rz + rw, dx = w.x - z.x, dy = (w.y - z.y) / fl, dd = dx * dx + dy * dy; if (dd >= R * R) continue;
        const d = Math.sqrt(dd), ov = (R - d) * f * .5, ux = d > .01 ? dx / d : Math.random() - .5, uy = d > .01 ? dy / d : Math.random() - .5,
          mz = Bz ? 0 : rw / R, mw = ZT[w.t].boss ? 0 : rz / R;     // bigger ones move less, bosses not at all (as today)
        z.x -= ux * ov * mz * 2; z.y -= uy * ov * mz * 2 * fl; w.x += ux * ov * mw * 2; w.y += uy * ov * mw * 2 * fl;
      }
  }
  for (const z of L) push(z, z.un > 0 ? 6 : Math.min(ZT[z.t].r, 22));   // walls, as today
}

// ---------- separation: steer away from neighbours before touching ----------
function zcSteer(z, T, a) {
  const s = ZCR.sep; if (!(s > 0) || !ZCG.head || !zcIn(z) || z.un > 0 || T.boss || !P) return a;
  const pd = Math.hypot(P.x - z.x, P.y - z.y), g = Math.min(1, Math.max(0, (pd - 40) / Math.max(1, ZCR.near2 - 40))); if (!g) return a;
  const fl = ZCR.flat || .55, rz = zcFoot(z), cols = ZCG.cols, rows = ZCG.rows, c = ZCG.c, H = ZCG.head, NX = ZCG.next, L = ZCG.L,
    ci = Math.min(cols - 1, Math.max(0, Math.floor(z.x / c) + 1)), cj = Math.min(rows - 1, Math.max(0, Math.floor((z.y + ZCR.fy) / c) + 1));
  let sx = 0, sy = 0;
  for (let j = Math.max(0, cj - 1); j <= Math.min(rows - 1, cj + 1); j++) for (let i = Math.max(0, ci - 1); i <= Math.min(cols - 1, ci + 1); i++)
    for (let b = H[j * cols + i]; b >= 0; b = NX[b]) {
      const w = L[b]; if (w === z || !(w.hp > 0)) continue;
      const R = (rz + zcFoot(w)) * ZCR.space, dx = z.x - w.x, dy = (z.y - w.y) / fl, dd = dx * dx + dy * dy; if (dd >= R * R) continue;
      const d = Math.sqrt(dd); if (d < .01) { sx += Math.cos(z._cg || 0); sy += Math.sin(z._cg || 0); continue }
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
    tx = P.x - uy * o * z.fks + ux * o * .3, ty = P.y + ux * o * z.fks + uy * o * .3;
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

// ---------- hooked into the game ----------
if (typeof zSpreadA == 'function') {
  const sa0 = zSpreadA;
  zSpreadA = function (z, T, a, dt) {
    if (zcOff()) return sa0(z, T, a, dt);                            // everything off: exactly today's game
    const P0 = P; let r = a;
    P = zcAhead(z, T);
    try { const f = ZCR.flank == 'on' ? zcFlankA(z, T, dt) : null; r = f != null ? f : sa0(z, T, a, dt) } finally { P = P0 }
    return zcSteer(z, T, r);
  };
  zSpreadA.base = sa0;
}
if (typeof zSep == 'function') {
  const sp0 = zSep;
  zSep = function (dt) {
    if (ZCR.pred == 'on') zcVel(dt);
    if (ZCR.soft == 'on') return zcSoft(dt);
    sp0(dt); if (ZCR.sep > 0) zcGrid();                              // separation reads the grid next frame
  };
  zSep.base = sp0;
}
