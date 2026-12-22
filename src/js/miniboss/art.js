//# miniboss/art.js — mini-bosses drawn from sprite sheets (the Juggernaut family first), in place of the placeholder body
// The atlas and its frame table come from tools/gen/bosses/make.js (ChatGPT sheets: one animation in one direction each;
// 5 drawn directions, the other 3 mirrored). Presentation only: what the boss does never depends on whether its art loaded
// (a headless run, or an atlas still decoding, draws the placeholder body instead).
// MBART[archetype]: the atlas, the frame table, which animation each ability plays (use: by ability name, then by kind),
// how its phases step through the frames (seq), and each tier's colouring (tiers).
const MBART = {
  jug: { src: 'data:image/png;base64,{{asset:bosses/jug.png}}', j: {{json:assets/bosses/jug.json}}, wpStyle: 'parasite',
    use: { smash: 'smash', sweep: 'sweep', guard: 'guard', brace: 'guard', quake: 'stomp', stomp: 'stomp', cutoff: 'stomp', fissure: 'stomp', release: 'kinetic', roar: 'roar', toss: 'throw' },
    kind: { melee: 'smash', shockwave: 'stomp', erupt: 'stomp', guard: 'guard', throw: 'throw', buff: 'roar' },
    // per animation: the frames shown in each phase of an ability (wind-up and recovery spread over their length; the
    // act phase steps at MBARTG.actFps), stagger/getup for the kneel
    seq: { smash: { wind: [0, 1, 2, 2], act: [3], rec: [3, 4, 5] }, sweep: { wind: [0, 1, 1], act: [2, 3], rec: [3, 4] }, stomp: { wind: [0, 1, 2, 2], act: [3], rec: [3, 4] },
      kinetic: { wind: [0, 1, 1], act: [2, 3], rec: [3, 4, 4] }, roar: { wind: [0, 1], act: [2], rec: [3, 4] }, throw: { wind: [0, 1, 2, 2], act: [3], rec: [3, 4] },
      kneel: { stagger: [0, 1, 2], getup: [3, 4] } },
    // tier looks (MBARTL; the tint is only the fallback where a canvas can't read pixels)
    tiers: [{}, { look: 'behemoth', tint: 'rgba(36,6,12,.22)' }, { look: 'titan', tint: 'rgba(24,2,8,.36)' }] },
};
// Game Balance → Mini-bosses → Sheet art
const MBARTG = { on: 1, size: 1, walkPx: 72, actFps: 10, staggerIn: .45, guardIn: .25, breathe: .012, held: 1, hyst: 12, dirEase: .12, dirMin: .25, growth: 1.1, throb: .07, spotGap: 1, stalk: 19, pod: 7, emerge: .35, retract: .3, lean: .55, feel: 15, looks: 1, spikeK: 1 };
const MBARTC = {};   // loaded atlases: archetype → Image
function mbArtImg(a) { const A = MBART[a]; if (!A || typeof Image == 'undefined') return null; let I = MBARTC[a]; if (!I) { try { I = MBARTC[a] = new Image(); I.src = A.src } catch (e) { return null } } return I && I.complete && I.naturalWidth > 0 ? I : null }
try { for (const a in MBART) mbArtImg(a) } catch (e) {}   // start decoding at once, so a boss never shows the placeholder first
// is this boss drawn from its sheet now?
function mbArtOK(M) { return !!(MBARTG.on && M && MBART[M.a] && mbArtImg(M.a)) }
// the drawn direction for a facing: [sheet direction, mirrored]
const MBADIR = [['r', 0], ['dr', 0], ['d', 0], ['dr', 1], ['r', 1], ['ur', 1], ['u', 0], ['ur', 0]];
const mbArtOct8 = a => ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8, mbArtDir = fa => MBADIR[mbArtOct8(fa)];
// the drawn facing, steadied: while it walks it faces the way it is going (its smoothed movement, M.artW.vx/vy), otherwise
// the way it is turned (M.fa); it only changes to the next of the 8 views once the angle is MBARTG.hyst degrees past the
// boundary, so a heading near the edge between two views doesn't flicker between them
function mbArtOct(M, walking) {
  const W = M.artW, a = walking && W && Math.hypot(W.vx, W.vy) > MBARTG.dirMin ? Math.atan2(W.vy, W.vx) : M.fa, t = mbArtOct8(a);
  if (M.artO == null || t == M.artO) return M.artO = t;
  const c = M.artO * Math.PI / 4, d = Math.abs(Math.atan2(Math.sin(a - c), Math.cos(a - c)));
  return d > Math.PI / 8 + (+MBARTG.hyst || 0) * Math.PI / 180 ? (M.artO = t) : M.artO;
}
// which animation and frame the boss shows now: [anim, frame, held?]
function mbArtPose(z, M, now) {
  const R = MBART[M.a], st = M.st, u = M.d > 0 ? Math.max(0, Math.min(.999, M.t / M.d)) : 0, pick = (L, v) => L[Math.min(L.length - 1, Math.floor(v * L.length))];
  if (st == 'stagger') return ['kneel', mbArtKneelF(M)];
  if (st == 'getup') return ['kneel', pick(R.seq.kneel.getup, u)];
  if (st == 'stun') return ['kneel', 1];
  const A = M.atk && M.D.atk[M.atk], an = A && (R.use[M.atk] || R.kind[A.k]);
  if (an && an != 'guard' && R.seq[an] && (st == 'wind' || st == 'act' || st == 'rec')) {
    const Q = R.seq[an]; if (st == 'act') return [an, Q.act[Math.min(Q.act.length - 1, Math.floor(M.t * MBARTG.actFps))]];
    return [an, pick(Q[st], u)] }
  if (M.grd) { const g = M.artG = M.artG || { t0: now }, k = (now - g.t0) / 1000 / Math.max(.05, MBARTG.guardIn); return ['guard', M.grd.br ? 3 : k < 1 ? Math.min(2, Math.floor(k * 3)) : 2] }
  M.artG = null;
  const W = M.artW || (M.artW = { px: z.x, py: z.y, ph: 0, mv: 0, vx: 0, vy: 0 }), dx = z.x - W.px, dy = z.y - W.py, mv = Math.hypot(dx, dy); W.px = z.x; W.py = z.y;
  if (mv < 40) { const k = +MBARTG.dirEase || .12; W.vx += (dx - W.vx) * k; W.vy += (dy - W.vy) * k }   // smoothed movement (a push or a bump doesn't turn it)
  if (mv > .05 && mv < 40) { W.ph = (W.ph + mv / Math.max(8, MBARTG.walkPx)) % 1; W.mv = now }
  return now - W.mv < 220 ? ['walk', Math.floor(W.ph * 6) % 6] : ['walk', 0, 1];   // standing still: the first walk frame, breathing
}
// the kneel frame during a stagger (its drawing and its weak point both use it)
function mbArtKneelF(M) { const L = MBART[M.a].seq.kneel.stagger, k = Math.min(1, M.t / Math.max(.05, MBARTG.staggerIn)); return k < 1 ? L[Math.min(L.length - 1, Math.floor(k * L.length))] : L[L.length - 1] }
// where a weak point sits on the art while it kneels (the "neck" points of its frame table): mbWpPos uses it, so the spot
// you see is the spot you hit. Data and settings only (the frame table is always there; whether the image has loaded
// doesn't matter), so every machine and a headless run agree. null: the usual place (mbWpPos's formula)
function mbArtWp(z, w, k) {
  const G = mbArtPar(z, w, k); return G && { x: G.tx, y: G.ty };   // the parasite's pod (or the growth) is the spot
}
// the parasite on its neck (MBART[a].wpStyle 'parasite'): it bursts out of the nape as the boss drops to its knee and stands
// on a stalk, leaning back; two stand side by side leaning away from each other. Its base, its pod (the spot) and how far
// it has come out (e, 0-1, over MBARTG.emerge s); time and settings only, so the hit spot is the same everywhere. A style
// without a stalk ('growth') has its pod on the neck.
function mbArtPar(z, w, k, t) {
  const M = z.mbo; if (!MBARTG.on || !M || !MBART[M.a] || (M.st != 'stagger' && t == null)) return null; const R = MBART[M.a], J = R.j, P = J.pts && J.pts[w.id] && J.pts[w.id].kneel; if (!P) return null;
  const [dk, fl] = MBADIR[mbArtOct8(M.fa)], e0 = P[dk] && P[dk][M.st == 'stagger' ? mbArtKneelF(M) : R.seq.kneel.stagger.slice(-1)[0]]; if (!e0) return null;
  const s = mbArtS(M), n = (M.wp[w.id] && M.wp[w.id].s.length) || 1, side = n > 1 ? ((k || 0) - (n - 1) / 2) * 2 / (n - 1) : 0, fan = 1 + .3 * Math.max(0, n - 2);   // three sit a little wider
  // up and leaning back; several fan out from there on screen (every view shows them apart), from bases side by side
  let ux = -Math.cos(M.fa) * .35, uy = -1 - Math.sin(M.fa) * .18; const ul = Math.hypot(ux, uy); ux /= ul; uy /= ul;
  const px = -uy, py = ux, bx = z.x + (fl ? -e0[0] : e0[0]) * s + px * side * 2.5 * fan * s, by = z.y + M.D.fy + 1 + e0[1] * s - (M.lift || 0) + py * side * 2.5 * fan * s;
  if (R.wpStyle != 'parasite') return { bx, by, tx: bx + px * side * (w.side || 10) * .5, ty: by + py * side * (w.side || 10) * .5, e: 1, L: 0, side, s };
  const u = t != null ? t : Math.min(1, M.t / Math.max(.05, MBARTG.emerge)), e = u >= 1 ? 1 : 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2);   // eases out, overshooting a little
  const an = Math.atan2(uy, ux) + side * MBARTG.lean * (n > 2 ? 1.25 : 1), dx = Math.cos(an), dy = Math.sin(an);
  const L = MBARTG.stalk * s * Math.max(0, Math.min(1.05, e));
  return { bx, by, tx: bx + dx * L, ty: by + dy * L, dx, dy, e: Math.max(0, Math.min(1, e)), L, side, s };
}
const mbArtMix = (a, b, t) => { t = t * t * (3 - 2 * t); return [0, 1, 2].map(k => Math.round(a[k] + (b[k] - a[k]) * t)) };   // smooth blend of two colours
// draws the parasite (blood red, its pod going red-yellow at the top): a ribbed stalk out of a torn wound, a swollen pod with a hot glowing slit (the target; it
// narrows as the spot wears down: hp 0-1) and three hooked feelers that writhe; it flinches and goes white when hit.
// Pixel by pixel at 1:1 (distance to each shape), then a dark outline.
const MBPRC = { rim: [24, 2, 6], flesh: [[40, 4, 8], [74, 8, 15], [112, 14, 22], [150, 24, 30], [188, 46, 44]], top: [[140, 52, 12], [196, 92, 18], [236, 140, 34], [255, 190, 70], [255, 232, 140]], core: [[255, 120, 40], [255, 176, 70], [255, 222, 128], [255, 250, 214]], wound: [[44, 2, 6], [92, 8, 14], [132, 18, 24]], claw: [236, 176, 96] };   // blood red, the pod red going yellow at the top
function mbArtParasite(G, fl, hp, now, sd) {
  if (!G || G.e <= 0) return; const s = G.s, fz = fl ? 1 : 0, sw = Math.sin(now / 210 + sd) * 1.4 * s * G.e, nx = -G.dy, ny = G.dx;
  const tx = G.tx + nx * sw + (fz ? -G.dx * 2 : 0), ty = G.ty + ny * sw + (fz ? -G.dy * 2 : 0), cx = (G.bx + tx) / 2 + nx * sw * 1.6, cy = (G.by + ty) / 2 + ny * sw * 1.6;
  const Q = []; for (let i = 0; i <= 14; i++) { const t = i / 14, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t; Q.push([a * G.bx + b * cx + c * tx, a * G.by + b * cy + c * ty, t]) }
  const pr = (MBARTG.pod * s) * (.35 + .65 * G.e), th = t => (2.9 - 1.4 * t) * s * (.6 + .4 * G.e);
  const F = [], FA = [-1.55, -.75, .75, 1.55]; for (let j = 0; j < 4; j++) { const sg = FA[j] < 0 ? -1 : 1, a0 = Math.atan2(G.dy, G.dx) + FA[j] + Math.sin(now / 170 + j * 2 + sd) * .25, L = (MBARTG.feel + (j == 1 || j == 2 ? -3 : 0)) * s * Math.max(0, G.e - .4) / .6, pts = [];   // clawed feelers from under the pod: out, then hooking back
    let x = tx - G.dx * pr * .5, y = ty - G.dy * pr * .5, a = a0; for (let i = 0; i < 7; i++) { pts.push([x, y]); a += sg * (i < 3 ? .12 : .42); x += Math.cos(a) * L / 7; y += Math.sin(a) * L / 7 } pts.push([x, y]); F.push(pts) }
  let x0 = Math.min(G.bx, tx) - pr - 14 * s, y0 = Math.min(G.by, ty) - pr - 14 * s, x1 = Math.max(G.bx, tx) + pr + 14 * s, y1 = Math.max(G.by, ty) + pr + 8 * s; x0 = Math.floor(x0); y0 = Math.floor(y0);
  x0 -= 6 * s; y0 -= 4 * s; x0 = Math.floor(x0); y0 = Math.floor(y0); const W = Math.ceil(x1 + 6 * s) - x0, H = Math.ceil(y1) - y0, c = mbCv(W, H); if (!c || !c.createImageData || !c.putImageData) return; const D = c.createImageData(W, H), d = D.data, fill = new Uint8Array(W * H);
  const put = (X, Y, q) => { const i = (Y * W + X) * 4; d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = 255; fill[Y * W + X] = 1 };
  const seg = (px, py, ax, ay, bx, by) => { const vx = bx - ax, vy = by - ay, l = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / l)); return [Math.hypot(px - ax - vx * t, py - ay - vy * t), t] };
  const pa = Math.atan2(G.dy, G.dx), ca = Math.cos(pa), sa = Math.sin(pa), slit = .25 + .75 * Math.sqrt(Math.max(0, Math.min(1, hp)));
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) {
    const wx = x0 + X + .5, wy = y0 + Y + .5;
    // the wound it tore open: a ragged dark ellipse round the base
    const wr = Math.hypot((wx - G.bx) / (3.6 * s), (wy - G.by) / (2.2 * s)); if (wr < 1 + .18 * Math.sin(Math.atan2(wy - G.by, wx - G.bx) * 5 + sd)) { put(X, Y, MBPRC.wound[wr < .45 ? 0 : wr < .8 ? 1 : 2]) }
    // the stalk
    let best = 1e9, bt = 0, side = 0; for (let i = 0; i < Q.length - 1; i++) { const [dd, tt] = seg(wx, wy, Q[i][0], Q[i][1], Q[i + 1][0], Q[i + 1][1]); if (dd < best) { best = dd; bt = (i + tt) / (Q.length - 1); side = (wx - Q[i][0]) * nx + (wy - Q[i][1]) * ny } }
    const T = th(bt); if (best < T && bt < .97) { const rib = Math.sin(bt * G.L / (2.2 * s)) > .55, k = Math.max(0, Math.min(4, Math.round(2 + side / T * -1.6 - (rib ? 1 : 0)))); put(X, Y, fz ? [255, 255, 255] : MBPRC.flesh[k]) }
    // the pod: a teardrop along the stalk, its glowing slit down the middle
    const lx = (wx - tx) * ca + (wy - ty) * sa, ly = -(wx - tx) * sa + (wy - ty) * ca, rr = Math.hypot(lx / (pr * (lx < 0 ? 1.25 : .95)), ly / (pr * .82));
    if (rr < 1) { if (fz) { put(X, Y, [255, 255, 255]); continue } const sh = Math.max(0, Math.min(4, Math.round(2 - ly / pr * 1.4 - lx / pr * .8 + (1 - rr) * 1.2)));
      put(X, Y, Math.abs(ly) < pr * .22 * slit && Math.abs(lx) < pr * .75 * slit ? MBPRC.core[Math.max(0, Math.min(3, Math.round(3 - Math.abs(ly) / (pr * .22 * slit) * 2.5)))] : mbArtMix(MBPRC.flesh[sh], MBPRC.top[sh], Math.max(0, Math.min(1, (lx / pr + .55) / 1.3)))) }
  }
  for (const pts of F) for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1]; for (let q = 0; q <= 4; q++) { const X = Math.round(ax + (bx - ax) * q / 4 - x0 - .5), Y = Math.round(ay + (by - ay) * q / 4 - y0 - .5);
    for (const [ox, oy] of i < 3 ? [[0, 0], [0, 1]] : [[0, 0]]) if (X + ox >= 0 && Y + oy >= 0 && X + ox < W && Y + oy < H) put(X + ox, Y + oy, fz ? [255, 255, 255] : i == pts.length - 2 ? MBPRC.claw : MBPRC.flesh[i < 3 ? 1 : 2]) } }   // thicker near the pod, a pale claw at the tip
  const rim = []; for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) if (!fill[Y * W + X] && ((X > 0 && fill[Y * W + X - 1]) || (X < W - 1 && fill[Y * W + X + 1]) || (Y > 0 && fill[(Y - 1) * W + X]) || (Y < H - 1 && fill[(Y + 1) * W + X]))) rim.push([X, Y]);
  for (const [X, Y] of rim) { const i = (Y * W + X) * 4; d[i] = MBPRC.rim[0]; d[i + 1] = MBPRC.rim[1]; d[i + 2] = MBPRC.rim[2]; d[i + 3] = 255 }
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.putImageData(D, 0, 0);
  X.save(); X.globalAlpha = (.2 + .1 * Math.sin(now / 150 + sd)) * G.e; X.fillStyle = '#ff6a1e'; X.beginPath(); X.arc(tx, ty, pr + 5 * s, 0, 7); X.fill(); X.restore();   // a faint glow round the pod
  X.save(); X.imageSmoothingEnabled = false; X.drawImage(MBDC.cv, 0, 0, W, H, x0, y0, W, H); X.restore();
}
// the top of its parasites (for its health bar to stay above them), or Infinity
function mbArtTop(z, M) { let t = Infinity; if (!MBART[M.a] || MBART[M.a].wpStyle != 'parasite' || !mbArtOK(M)) return t;
  for (const w of M.D.wp || []) if (mbWpOpen(M, w)) M.wp[w.id].s.forEach((Q, k) => { const G = mbArtPar(z, w, k); if (G) t = Math.min(t, G.ty - MBARTG.pod * G.s - 14 * G.s * Math.max(0, G.e - .4) / .6) });
  return t }
// as it gets up the parasites pull back into its neck (drawing only: the spots are shut by then)
function mbArtParIn(z, M, now) {
  if (M.st != 'getup' || !MBART[M.a] || MBART[M.a].wpStyle != 'parasite') return; const u = 1 - Math.min(1, M.t / Math.max(.05, MBARTG.retract)); if (u <= 0) return;
  for (const w of M.D.wp || []) { const S = M.wp[w.id]; if (!S || !S.s.length || !(w.in || []).includes('stagger')) continue;
    S.s.forEach((Q, k) => mbArtParasite(mbArtPar(z, w, k, u), 0, w.hp > 0 ? Math.max(0, Q.hp / (w.hp * S.k)) : 1, now, k * 2.1 + 1)) }
}
// a weak point drawn as a growth on its neck: a lumpy, glossy boil of swollen flesh, pus showing through (its core shrinks
// as the spot wears down: hp 0-1), dark veins into the skin round it, throbbing; white when hit. Pixel by pixel at 1:1.
const MBGRC = { rim: [38, 6, 18], ramp: [[70, 14, 38], [118, 28, 64], [168, 50, 100], [214, 88, 146], [246, 150, 196]], pus: [[128, 104, 44], [176, 150, 64], [214, 192, 96], [238, 224, 150]], vein: [96, 16, 44], shine: [255, 236, 244] };
function mbArtGrowth(x, y, r, fl, hp, now, sd) {
  const R = Math.max(4, r * MBARTG.growth * (1 + MBARTG.throb * Math.sin(now / 150 + sd))), N = Math.ceil(R * 1.25 + 4), S = 2 * N + 1, c = mbCv(S, S); if (!c) return;
  if (!c.createImageData || !c.putImageData) return; const D = c.createImageData(S, S), d = D.data, put = (i, q, a) => { d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = a == null ? 255 : a }, core = R * .42 * Math.sqrt(Math.max(0, Math.min(1, hp)));
  for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) {
    const dx = px - N, dy = (py - N) * 1.12, t = Math.atan2(dy, dx), rad = R * (1 + .13 * Math.sin(3 * t + sd) + .07 * Math.sin(5 * t + 2 * sd)), dd = Math.hypot(dx, dy), i = (py * S + px) * 4;
    if (dd > rad) { if (dd < rad + 3.5 && Math.abs(Math.sin(2 * t + sd * 1.3)) < .1) put(i, MBGRC.vein, 230); continue }   // veins running into the neck
    if (dd > rad - 1.1) { put(i, MBGRC.rim); continue }
    if (fl) { put(i, [255, 255, 255]); continue }
    const u = dd / rad, nz = Math.sqrt(Math.max(0, 1 - u * u)), sh = Math.max(0, Math.min(1, (-dx / rad * .5 - dy / rad * .6 + nz * .62) * .9 + .1));
    if (sh > .95 && u < .65) { put(i, MBGRC.shine); continue }
    const L = dd < core ? MBGRC.pus : MBGRC.ramp; put(i, L[Math.min(L.length - 1, Math.floor(sh * L.length))]);
  }
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, S, S); c.putImageData(D, 0, 0);
  X.save(); X.globalAlpha = .28 + .12 * Math.sin(now / 150 + sd); X.fillStyle = '#ff3a96'; X.beginPath(); X.arc(x, y, R + 4, 0, 7); X.fill(); X.restore();   // a faint glow, to find it in a fight
  X.save(); X.imageSmoothingEnabled = false; X.drawImage(MBDC.cv, 0, 0, S, S, Math.round(x) - N, Math.round(y) - N, S, S); X.restore();
}
// the frame rectangle: [x, y, w, h, ax, ay] and whether it is mirrored
function mbArtFrame(a, an, n, o) { const J = MBART[a].j, [dk, fl] = MBADIR[o], L = J.anims[an] && J.anims[an][dk]; if (!L || !L.length) return null; const i = Math.max(0, Math.min(L.length - 1, n | 0)); return { f: L[i], fl, dk, an, i } }
// draws frame F of archetype a with its feet at (x, fy), scale s; o: { tint, rg, glow, flash, vent, breathe }
function mbArtBlit(a, F, x, fy, s, o, ti) {   // ti: the tier (its look)
  const I = mbArtImg(a); if (!I || !F) return; o = o || {}; const Sr = mbArtSrc(a, ti || 0, F.f), { sx, sy, w, h, ax, ay } = Sr, c = mbCv(w, h); o.tint = Sr.tint;
  const fx = o.tint || o.rg > 0 || o.glow > 0 || o.flash > 0 || o.vent > 0;
  let img = Sr.img, ix = sx, iy = sy;
  if (fx && c) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h); c.imageSmoothingEnabled = false; c.drawImage(Sr.img, sx, sy, w, h, 0, 0, w, h);
    c.globalCompositeOperation = 'source-atop';
    if (o.tint) { c.fillStyle = o.tint; c.fillRect(0, 0, w, h) }
    if (o.vent > 0) { c.fillStyle = 'rgba(255,' + (110 + Math.round(70 * o.vent)) + ',40,' + (.18 + .22 * o.vent).toFixed(3) + ')'; c.fillRect(0, 0, w, h) }   // armour overheating
    if (o.rg > 0) { c.fillStyle = 'rgba(255,30,10,' + o.rg.toFixed(3) + ')'; c.fillRect(0, 0, w, h) }   // raging: flushed red
    if (o.glow > 0) { c.fillStyle = 'rgba(120,210,255,' + Math.min(.6, o.glow * .5).toFixed(3) + ')'; c.fillRect(0, 0, w, h) }   // stored kinetic energy
    if (o.flash > 0) { c.fillStyle = 'rgba(255,255,255,' + Math.min(.7, o.flash * 5) + ')'; c.fillRect(0, 0, w, h) }
    c.globalCompositeOperation = 'source-over'; img = MBDC.cv; ix = iy = 0 }
  const by = o.breathe ? 1 + o.breathe * Math.sin(performance.now() / 520) : 1;
  X.save(); X.imageSmoothingEnabled = false; X.translate(Math.round(x), Math.round(fy) + 1); X.scale(F.fl ? -s : s, s * by);
  X.drawImage(img, ix, iy, w, h, -ax, -ay, w, h); X.restore();
}
// ---- tier looks: the same frames recoloured and grown, made in the browser from the atlas (no extra file) ----
// Each pixel is sorted into outline (near black), skin (red well above green) and bone (the plates, eyes, cloth: the
// rest) and recoloured along its tier's ramps by brightness: skin and bone each get a gradient (dark → light). veins: the
// muscle lines drawn in the skin (pixels darker than the skin round them by d) in their own colour; cracks: the lines
// between plates (darker than the bright plate round them by d) glowing. Both follow the drawing, so the pattern moves with the body. grow: bone growths, spikes pushed out of
// the plates' outer tips (where a plate meets the outline on the figure's edge) outward, tapering, pointing up or
// sideways only. Game Balance → Mini-bosses → Sheet art: looks on/off, growth length.
const MBARTL = {
  behemoth: { skin: [[22, 6, 20], [50, 14, 38], [82, 24, 58], [116, 38, 78], [150, 58, 100]], bone: [[48, 48, 42], [84, 82, 70], [122, 118, 100], [160, 154, 130], [194, 188, 162]],
    veins: { c: [200, 110, 230], d: 10 }, cracks: null, grow: 1, spike: 4 },
  titan: { skin: [[12, 4, 6], [30, 8, 10], [52, 12, 14], [76, 18, 18], [102, 28, 24]], bone: [[62, 54, 46], [108, 98, 84], [150, 140, 120], [190, 180, 156], [222, 214, 190]],
    veins: { c: [196, 34, 16], d: 10 }, cracks: { c: [255, 106, 24], hi: [255, 206, 90], d: 18 }, grow: 2, spike: 5 },
};
const MBARTV = {};   // made frames: archetype → tier → rectangle key → { cv, m } (m: margin added round the frame)
const MBARTPX = {};  // the atlas's pixels: archetype → ImageData (null: can't be read here)
function mbArtPx(a) { if (MBARTPX[a] !== undefined) return MBARTPX[a]; const I = mbArtImg(a); if (!I || typeof document == 'undefined') return null; MBARTPX[a] = null;
  try { const cv = document.createElement('canvas'); cv.width = I.naturalWidth; cv.height = I.naturalHeight; const c = cv.getContext('2d'); if (!c || !c.getImageData) return null; c.drawImage(I, 0, 0); const D = c.getImageData(0, 0, cv.width, cv.height); if (D && D.data && D.data.length) MBARTPX[a] = D } catch (e) { MBARTPX[a] = null }
  return MBARTPX[a] }
const mbRamp = (R, t) => { t = Math.max(0, Math.min(1, t)) * (R.length - 1); const i = Math.min(R.length - 2, Math.floor(t)), f = t - i; return [0, 1, 2].map(k => Math.round(R[i][k] + (R[i + 1][k] - R[i][k]) * f)) };
// the rectangle (sx, sy, w, h) of archetype a's atlas in tier look L, with growths if grow; null if pixels can't be read
function mbArtVar(a, ti, look, sx, sy, w, h, grow) {
  const L = MBARTL[look]; if (!L) return null; const A = MBARTV[a] = MBARTV[a] || {}, K = A[ti] = A[ti] || {}, key = sx + ',' + sy + ',' + w + ',' + h + (grow ? 'g' + MBARTG.spikeK : '');
  if (K[key] !== undefined) return K[key]; const PX = mbArtPx(a); if (!PX || typeof document == 'undefined') return null; K[key] = null;
  const m = grow ? Math.ceil(L.spike * L.grow * MBARTG.spikeK) + 2 : 0, W = w + 2 * m, H = h + 2 * m, cls = new Uint8Array(W * H), out = new Uint8ClampedArray(W * H * 4), lum = new Float32Array(W * H);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((sy + y) * PX.width + sx + x) * 4, r = PX.data[i], g = PX.data[i + 1], b = PX.data[i + 2], j = (y + m) * W + x + m; if (PX.data[i + 3] < 128) continue;
    const lu = .299 * r + .587 * g + .114 * b; lum[j] = lu; cls[j] = lu < 20 ? 1 : r > g * 1.9 ? 2 : 3; out[j * 4] = r; out[j * 4 + 1] = g; out[j * 4 + 2] = b; out[j * 4 + 3] = 255 }
  // a line drawn in the art: darker than the same kind of pixel round it, and (veins) clear of the outline,
  // (cracks) inside bright plate rather than in a dark patch such as the cloth
  const line = (x, y, q, d, br) => { let n = 0, sm = 0, lit = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) return false; const k = yy * W + xx, c = cls[k];
      if (!c || (c == 1 && Math.abs(dx) < 2 && Math.abs(dy) < 2)) return false; if (c == q) { n++; sm += lum[k]; if (lum[k] > br) lit++ } }
    return n > 8 && lum[y * W + x] < sm / n - d && (!br || lit >= 7) };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const j = y * W + x, q = cls[j]; if (q < 2) continue; const lu = lum[j]; let c;
    if (q == 2) c = L.veins && line(x, y, 2, L.veins.d, 0) ? mbArtMix(mbRamp(L.skin, .15), L.veins.c, .8) : mbRamp(L.skin, (lu - 18) / 82);
    else { const t = (lu - 30) / 175; c = L.cracks && line(x, y, 3, L.cracks.d, 125) ? mbArtMix(L.cracks.c, L.cracks.hi, Math.max(0, Math.min(1, t * 1.6))) : mbRamp(L.bone, t) }
    out[j * 4] = c[0]; out[j * 4 + 1] = c[1]; out[j * 4 + 2] = c[2] }
  if (grow) mbArtGrow(cls, out, W, H, L, L.grow * MBARTG.spikeK);
  try { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), D = c.createImageData(W, H); D.data.set(out); c.putImageData(D, 0, 0); K[key] = { cv, m } } catch (e) { K[key] = null }
  return K[key];
}
// bone growths: where a plate meets the outline on the figure's edge and the plate is pointed (few plate pixels round it),
// a spike grows outward: about 3 px wide at the base narrowing to 1, bone-coloured with a lit side, its own outline
function mbArtGrow(cls, out, W, H, L, gk) {
  if (!(gk > 0)) return; const seeds = [], at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : cls[y * W + x];
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { if (at(x, y) != 1) continue; let tx = 0, ty = 0, nt = 0, nb = 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const q = at(x + dx, y + dy); if (!q) { tx += dx; ty += dy; nt++ } else if (q == 3) nb++ }
    if (!nt || nb < 3) continue; let bb = 0; for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) if (at(x + dx, y + dy) == 3) bb++;
    const l = Math.hypot(tx, ty); if (l < 1.5) continue; const nx = tx / l, ny = ty / l; if (ny > .35) continue;   // outward; never pointing down
    seeds.push({ x, y, nx, ny, v: nt * 2 - bb * .35 }) }
  seeds.sort((a, b) => b.v - a.v); const pick = [], gap = 7;
  for (const s of seeds) { if (s.v < 4) break; if (pick.every(p => Math.abs(p.x - s.x) > gap || Math.abs(p.y - s.y) > gap)) pick.push(s); if (pick.length >= 6 + 3 * gk) break }
  const put = (x, y, c, q) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const j = y * W + x; if (cls[j] == 3 || cls[j] == 2) return; out[j * 4] = c[0]; out[j * 4 + 1] = c[1]; out[j * 4 + 2] = c[2]; out[j * 4 + 3] = 255; cls[j] = q };
  for (const p of pick) { const len = Math.round(L.spike * gk * (.7 + .3 * Math.min(1, (p.v - 4) / 6))), qx = -p.ny, qy = p.nx;
    for (let i = 0; i <= len; i++) { const wdt = 1.6 * (1 - i / (len + 1)), cx = p.x + p.nx * i, cy = p.y + p.ny * i;
      for (let o = -Math.ceil(wdt); o <= Math.ceil(wdt); o++) { const lit = o < 0 ? .85 : o > 0 ? .45 : .65; put(cx + qx * o, cy + qy * o, mbRamp(L.bone, lit - i / (len + 1) * .15 + .2), 4) } } }
  const rim = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!cls[y * W + x] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => at(x + dx, y + dy) == 4)) rim.push(y * W + x);
  for (const j of rim) { out[j * 4] = 18; out[j * 4 + 1] = 10; out[j * 4 + 2] = 10; out[j * 4 + 3] = 255; cls[j] = 1 }
}
// the source to draw for frame rectangle f [sx, sy, w, h, ax, ay] of a tier: its made look, or the atlas itself
function mbArtSrc(a, ti, f) { const T = MBART[a].tiers[ti] || {}, v = T.look && MBARTG.looks ? mbArtVar(a, ti, T.look, f[0], f[1], f[2], f[3], 1) : null;
  return v ? { img: v.cv, sx: 0, sy: 0, w: f[2] + 2 * v.m, h: f[3] + 2 * v.m, ax: f[4] + v.m, ay: f[5] + v.m, tint: null } : { img: mbArtImg(a), sx: f[0], sy: f[1], w: f[2], h: f[3], ax: f[4], ay: f[5], tint: T.tint } }
// the scale for a tier: its height against the atlas's
const mbArtS = (M) => (M.D.h || MBART[M.a].j.h) / MBART[M.a].j.h * (+MBARTG.size || 1);
// the fist of a frame in world terms (null if the frame holds nothing)
function mbArtFist(M, P, x, fy, s, o) { const J = MBART[M.a].j, [dk, fl] = MBADIR[o], L = J.fist && J.fist[P[0]] && J.fist[P[0]][dk], e = L && L[P[1]]; if (!e) return null; return { x: x + (fl ? -e[0] : e[0]) * s, y: fy + 1 + e[1] * s, e, fl } }
// draws the boss (called by mbDraw in place of the placeholder body); returns false if it can't
function mbArtDraw(z, M, D, fy, lift, now, o) {
  const P = mbArtPose(z, M, now), oc = M.st == 'stagger' ? (M.artO = mbArtOct8(M.fa)) : mbArtOct(M, P[0] == 'walk' && !P[2]), F = mbArtFrame(M.a, P[0], P[1], oc); if (!F) return false;   // kneeling: the same view its weak point uses
  const s = mbArtS(M), T = MBART[M.a].tiers[M.i] || {}, x = z.x, y = fy - lift;
  const held = M.hz && MBARTG.held && M.hz.hp > 0 && P[0] == 'throw' ? M.hz : null, fist = held ? mbArtFist(M, P, x, y, s, oc) : null;
  mbArtBlit(M.a, F, x, y, s, Object.assign({ breathe: P[2] ? MBARTG.breathe : 0 }, o), M.i);
  if (fist) { mbArtHeld(held, fist, M, now); const e = fist.e, I = mbArtImg(M.a);   // the fingers again, over the zombie's neck
    if (I) { X.save(); X.imageSmoothingEnabled = false; X.translate(Math.round(x), Math.round(y) + 1); X.scale(fist.fl ? -s : s, s); const v = T.look && MBARTG.looks ? mbArtVar(M.a, M.i, T.look, e[2], e[3], e[4], e[5], 0) : null; X.drawImage(v ? v.cv : I, v ? 0 : e[2], v ? 0 : e[3], e[4], e[5], e[6], e[7], e[4], e[5]); X.restore() } }
  return true;
}
// a zombie held by the neck in the fist: drawn by its usual code, moved so its neck is in the fist, swinging a little
function mbArtHeld(w, f, M, now) {
  if (typeof zDr != 'function') return; const a0 = w.alt, sw = Math.sin(now / 160) * .18 + (M.st == 'wind' ? (M.t / Math.max(.01, M.d) - .5) * .3 : 0), neck = 27;
  X.save(); X.translate(f.x, f.y); X.rotate(sw); X.translate(-w.x, -(w.y + 16 - neck)); w.alt = 0; w.mbhD = 1;
  try { zDr(w) } catch (e) {} finally { w.alt = a0; w.mbhD = 0; X.restore() }
}
// is this zombie drawn by the boss holding it (so the usual pass skips it)?
const mbArtHolds = w => !!(w && w.mbh && w.mbh.mbo && w.mbh.mbo.hz === w && mbArtOK(w.mbh.mbo) && w.mbh.mbo.st == 'wind');
// a dead boss on the ground: its death frames over MBDG.fall, then the last one
function mbArtDead(B, age) {
  if (!B.a || !MBARTG.on || !MBART[B.a] || !mbArtImg(B.a)) return false; const J = MBART[B.a].j, n = (J.anims.death && J.anims.death.d || []).length || 1;
  const F = mbArtFrame(B.a, 'death', Math.min(n - 1, Math.floor(age / Math.max(.05, MBDG.fall) * n)), B.o != null ? B.o : mbArtOct8(B.fa)); if (!F) return false;
  const s = (B.D.h || J.h) / J.h * (+MBARTG.size || 1), T = MBART[B.a].tiers[B.i] || {};
  mbArtBlit(B.a, F, B.x, B.y + B.D.fy, s, {}, B.i);
  if (age >= MBDG.fall && !B.du && typeof pt != 'undefined') { B.du = 1; const cx = B.x + Math.cos(B.fa) * B.D.h * .3, cy = B.y + B.D.fy + Math.sin(B.fa) * B.D.h * .2;   // the crash: dust where it lands
    for (let i = 0; i < 18; i++) { const a = Math.random() * 6.283; pt.push({ x: cx + Math.cos(a) * B.D.w * .4, y: cy, vx: Math.cos(a) * 90, vy: -Math.random() * 60, l: .5, c: i % 2 ? '#8a7a68' : '#b8a890' }) } }
  return true;
}
// Game Balance rows (Mini-bosses → Sheet art), added by the Mini-bosses tab's builder (dev/miniboss-panel.js)
function mbArtBal(add, g) { const s = 'Sheet art';
  add('Maon', g, s, 'Mini-bosses with sheet art (the Juggernaut family) are drawn from it (off: the placeholder body, to compare)', MBARTG, 'on', 0, 1, 1);
  add('Masz', g, s, 'Size of the sheet art × (1 = its height matches the tier\'s height)', MBARTG, 'size', .6, 1.6, .02);
  add('Mawp', g, s, 'Walk: ground covered per walk cycle, px (lower = quicker steps)', MBARTG, 'walkPx', 20, 200, 2);
  add('Mafp', g, s, 'Attacks: frames a second while an attack lands', MBARTG, 'actFps', 2, 30, 1);
  add('Mahy', g, s, 'Facing: degrees past the edge between two of its 8 views before it turns to the next (higher = steadier)', MBARTG, 'hyst', 0, 22, 1);
  add('Made', g, s, 'Facing while walking: how quickly it turns to the way it is going (lower = smoother, slower to turn)', MBARTG, 'dirEase', .02, 1, .02);
  add('Mast', g, s, 'Stagger: seconds to drop to one knee', MBARTG, 'staggerIn', .1, 2, .05);
  add('Malk', g, s, 'Behemoth and Titan: their own colours and bone growths (0 = the Juggernaut colours, darkened)', MBARTG, 'looks', 0, 1, 1);
  add('Masp', g, s, 'Behemoth and Titan: length of their bone growths ×', MBARTG, 'spikeK', 0, 2.5, .05);
  add('Mapl', g, s, 'Neck parasite: length of its stalk, px (its pod is the weak spot)', MBARTG, 'stalk', 6, 50, 1);
  add('Mapp', g, s, 'Neck parasite: size of its pod, px', MBARTG, 'pod', 2, 12, .5);
  add('Mape', g, s, 'Neck parasite: seconds to burst out as it drops to its knee', MBARTG, 'emerge', .05, 1.5, .05);
  add('Maho', g, s, 'Throw: the zombie it holds during the wind-up is drawn by the neck in its fist (0 = drawn where it is, beside its hand)', MBARTG, 'held', 0, 1, 1);
}
