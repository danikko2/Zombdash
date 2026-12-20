//# miniboss/art.js — mini-bosses drawn from sprite sheets (the Juggernaut family first), in place of the placeholder body
// The atlas and its frame table come from tools/gen/bosses/make.js (ChatGPT sheets: one animation in one direction each;
// 5 drawn directions, the other 3 mirrored). Presentation only: what the boss does never depends on whether its art loaded
// (a headless run, or an atlas still decoding, draws the placeholder body instead).
// MBART[archetype]: the atlas, the frame table, which animation each ability plays (use: by ability name, then by kind),
// how its phases step through the frames (seq), and each tier's colouring (tiers).
const MBART = {
  jug: { src: 'data:image/png;base64,{{asset:bosses/jug.png}}', j: {{json:assets/bosses/jug.json}},
    use: { smash: 'smash', sweep: 'sweep', guard: 'guard', brace: 'guard', quake: 'stomp', stomp: 'stomp', cutoff: 'stomp', fissure: 'stomp', release: 'kinetic', roar: 'roar', toss: 'throw' },
    kind: { melee: 'smash', shockwave: 'stomp', erupt: 'stomp', guard: 'guard', throw: 'throw', buff: 'roar' },
    // per animation: the frames shown in each phase of an ability (wind-up and recovery spread over their length; the
    // act phase steps at MBARTG.actFps), stagger/getup for the kneel
    seq: { smash: { wind: [0, 1, 2, 2], act: [3], rec: [3, 4, 5] }, sweep: { wind: [0, 1, 1], act: [2, 3], rec: [3, 4] }, stomp: { wind: [0, 1, 2, 2], act: [3], rec: [3, 4] },
      kinetic: { wind: [0, 1, 1], act: [2, 3], rec: [3, 4, 4] }, roar: { wind: [0, 1], act: [2], rec: [3, 4] }, throw: { wind: [0, 1, 2, 2], act: [3], rec: [3, 4] },
      kneel: { stagger: [0, 1, 2], getup: [3, 4] } },
    tiers: [{}, { tint: 'rgba(36,6,12,.22)' }, { tint: 'rgba(24,2,8,.36)' }] },
};
// Game Balance → Mini-bosses → Sheet art
const MBARTG = { on: 1, size: 1, walkPx: 72, actFps: 10, staggerIn: .45, guardIn: .25, breathe: .012, held: 1, hyst: 12, dirEase: .12, dirMin: .25, growth: 1.1, throb: .07, spotGap: 1 };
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
  const M = z.mbo; if (!MBARTG.on || !M || M.st != 'stagger' || !MBART[M.a]) return null; const J = MBART[M.a].j, P = J.pts && J.pts[w.id] && J.pts[w.id].kneel; if (!P) return null;
  const [dk, fl] = MBADIR[mbArtOct8(M.fa)], e = P[dk] && P[dk][mbArtKneelF(M)]; if (!e) return null;
  const s = mbArtS(M), n = (M.wp[w.id] && M.wp[w.id].s.length) || 1, o = ((k || 0) - (n - 1) / 2) * (w.side || 10) * MBARTG.spotGap;
  return { x: z.x + (fl ? -e[0] : e[0]) * s - Math.sin(M.fa) * o, y: z.y + M.D.fy + 1 + e[1] * s - (M.lift || 0) + Math.cos(M.fa) * o };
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
function mbArtBlit(a, F, x, fy, s, o) {
  const I = mbArtImg(a); if (!I || !F) return; const [sx, sy, w, h, ax, ay] = F.f, c = mbCv(w, h); o = o || {};
  const fx = o.tint || o.rg > 0 || o.glow > 0 || o.flash > 0 || o.vent > 0;
  let img = I, ix = sx, iy = sy;
  if (fx && c) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h); c.imageSmoothingEnabled = false; c.drawImage(I, sx, sy, w, h, 0, 0, w, h);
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
// the scale for a tier: its height against the atlas's
const mbArtS = (M) => (M.D.h || MBART[M.a].j.h) / MBART[M.a].j.h * (+MBARTG.size || 1);
// the fist of a frame in world terms (null if the frame holds nothing)
function mbArtFist(M, P, x, fy, s, o) { const J = MBART[M.a].j, [dk, fl] = MBADIR[o], L = J.fist && J.fist[P[0]] && J.fist[P[0]][dk], e = L && L[P[1]]; if (!e) return null; return { x: x + (fl ? -e[0] : e[0]) * s, y: fy + 1 + e[1] * s, e, fl } }
// draws the boss (called by mbDraw in place of the placeholder body); returns false if it can't
function mbArtDraw(z, M, D, fy, lift, now, o) {
  const P = mbArtPose(z, M, now), oc = M.st == 'stagger' ? (M.artO = mbArtOct8(M.fa)) : mbArtOct(M, P[0] == 'walk' && !P[2]), F = mbArtFrame(M.a, P[0], P[1], oc); if (!F) return false;   // kneeling: the same view its weak point uses
  const s = mbArtS(M), T = MBART[M.a].tiers[M.i] || {}, x = z.x, y = fy - lift;
  const held = M.hz && MBARTG.held && M.hz.hp > 0 && P[0] == 'throw' ? M.hz : null, fist = held ? mbArtFist(M, P, x, y, s, oc) : null;
  mbArtBlit(M.a, F, x, y, s, Object.assign({ tint: T.tint, breathe: P[2] ? MBARTG.breathe : 0 }, o));
  if (fist) { mbArtHeld(held, fist, M, now); const e = fist.e, I = mbArtImg(M.a);   // the fingers again, over the zombie's neck
    if (I) { X.save(); X.imageSmoothingEnabled = false; X.translate(Math.round(x), Math.round(y) + 1); X.scale(fist.fl ? -s : s, s); X.drawImage(I, e[2], e[3], e[4], e[5], e[6], e[7], e[4], e[5]); X.restore() } }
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
  mbArtBlit(B.a, F, B.x, B.y + B.D.fy, s, { tint: T.tint });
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
  add('Magr', g, s, 'Neck growth: size × its weak point\'s hit radius (drawing only)', MBARTG, 'growth', .5, 2.5, .05);
  add('Math', g, s, 'Neck growth: how much it throbs (share of its size)', MBARTG, 'throb', 0, .3, .01);
  add('Maho', g, s, 'Throw: the zombie it holds during the wind-up is drawn by the neck in its fist (0 = drawn where it is, beside its hand)', MBARTG, 'held', 0, 1, 1);
}
