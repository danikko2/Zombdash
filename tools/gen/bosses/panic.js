#!/usr/bin/env node
// tools/gen/bosses/panic.js — General Gus Panic, the raid's first boss (src/js/bosses/panic*.js), and the men who march for him: both modelled here from simple solids and painted as pixel art
// (sculpt.js), nothing drawn by hand, nothing from outside. Two sheets come out: src/assets/bosses/panic.png + panic.json (him) and panicmen.png + panicmen.json (the soldiers).
//   node tools/gen/bosses/panic.js                       writes all four files
//   node tools/gen/bosses/panic.js --look out.png [--who gen|men] [--anim walk,cut] [--dirs d,dr,r,ur,u] [--k 4] [--pose '{…}'] [--medals]     only shows
// panic.json:   { h, F: { anim: { dir: [[x, y, w, h, ax, ay], …] } }, M: { anim: { dir: ['…', …] } }, P: { anim: { dir: [[mouth, hand, blade tip], …] } } }
//   ax, ay: the point between his feet, from the frame's corner. M: where his forty medals hang in this frame, two characters each (x, y from that point, + 60, as base-91 letters), '..' when the medal
//   cannot be seen from here: the game draws those he still has (bosses/panic-draw.js), so every one can come off by itself. P: points for sparks and light, from the same point.
// panicmen.json: { h, V: how many different men, F: { anim: { dir: [[x, y, w, h, ax, ay], …] } }, H: { anim: { dir: [[x, y] the fist that holds the flag's pole, …] } } }
'use strict';
const fs = require('fs'), path = require('path'), PNG = require('../../lib/png'), S = require('./sculpt'), { D, add, sub, len, nrm, cross, lerp, mix, cl, dot } = S;
const ROOT = path.join(__dirname, '../../..'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; }, has = k => A.includes('--' + k);

// ---------- colours: every ramp from dark to light; the numbers are the picture's palette ----------
const PAL = [[0, 0, 0]], C = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), k = PAL.findIndex((p, i) => i && p.join() === c.join()); if (k > 0) return k; PAL.push(c); return PAL.length - 1; }, R = (...L) => L.map(C);
const LINE = C('#100c14'), COAT = R('#0d1c1a', '#14302a', '#1c463a', '#28604c', '#397d60', '#569c79', '#86bd9a'), SCAR = R('#36080f', '#5e0f19', '#8c1922', '#b9282b', '#dc4a38', '#f4825c'), GOLD = R('#4a2a0c', '#7c4c12', '#ae781e', '#d8a434', '#f3d062', '#fff2b0'), CREAM = R('#4e4738', '#7a705a', '#a89c7e', '#cfc3a0', '#ece2c2', '#fffae4');
const BOOT = R('#09080d', '#15131b', '#24212e', '#3a3648', '#5c566c', '#9590ab'), WHITE = R('#5d6070', '#8b8fa0', '#b7bcc8', '#dde1e8', '#ffffff'), SKIN = R('#1b2a22', '#2e4334', '#455f47', '#61805a', '#82a26f', '#a7c48a', '#cde0ac'), LEATH = R('#1f110a', '#3d220f', '#643b18', '#8f5a26', '#bd8340'), STEEL = R('#2a303b', '#4a5362', '#75818f', '#a6b1bc', '#d6dee4', '#ffffff');
const EYEY = C('#ffe27a'), EYEO = C('#f08a1e'), PUP = C('#1a0a0a'), SOCK = R('#141a18', '#22301f', '#33472f'), MOUTH = R('#1e060c', '#46101c', '#7c2030'), TOOTH = R('#a89c74', '#d9cda0', '#f6efd0'), GLASS = R('#8fc4d6', '#c8ecf4', '#ffffff'), NOSE = R('#2b2c33', '#4b4350', '#775a68', '#a57a80', '#cfa29a'), FELT = R('#0b1614', '#122622', '#19382f', '#234d3f', '#316650', '#4b866a');
// the men
const TUN = R('#1a1a10', '#2b2b19', '#403f25', '#585633', '#737045', '#938f60'), TRO = R('#15160f', '#232518', '#343723', '#484b30', '#60633f'), HELM = R('#13160f', '#20261a', '#313a27', '#465237', '#61704c', '#8a9a70'), WEB = R('#33281a', '#574527', '#7f6739', '#a88c54', '#cdb27a'), MSKIN = R('#1d2a20', '#33472f', '#4d6843', '#6d8b59', '#92ad76', '#b9cf9a'), MBOOT = R('#0d0908', '#1b1210', '#2e201a', '#483329', '#6a4d3d'), WOOD = R('#24130a', '#432512', '#6b3f1f', '#955e30'), GUN = R('#121318', '#22242c', '#383c46', '#5b616c', '#969da8'), BAND = R('#7c7462', '#aaa18a', '#d2cab4', '#f1ebdb');

const hs = (a, b, c = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); }, noise = (x, y, sd) => { const i = Math.floor(x), j = Math.floor(y), w = t => t * t * (3 - 2 * t), u = w(x - i), v = w(y - j); return mix(mix(hs(i, j, sd), hs(i + 1, j, sd), u), mix(hs(i, j + 1, sd), hs(i + 1, j + 1, sd), u), v); };
const rotY = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; }, rotZ = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; }, rotX = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; };
// two bones from a to b (lengths l1, l2), the joint pushed toward dir
const joint = (a, b, l1, l2, dir) => { const v = sub(b, a), d = Math.min(len(v), l1 + l2 - .3), n = nrm(v), x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), k = dot(dir, n), q = nrm(add(dir, n, -k)); return add(add(a, n, x), q, h); };
const reach = (a, b, l) => { const v = sub(b, a), d = len(v); return d <= l ? b : add(a, v, l / d); };

// ================= the General =================
// a point as the coat sees it: [forward, left, up] from his waist, whatever he does (parts carry loc)
const loc = H => H.part.loc ? H.part.loc(H.p) : H.p, BONE = R('#8a7d58', '#b8ab7c', '#ded3a6');
const coatPick = H => { const [x, y, z] = loc(H), P = H.part;
  if (P.sk) { const r = Math.hypot(H.p[0] - P.ax0[0], H.p[1] - P.ax0[1]) || 1, inw = (H.n[0] * (H.p[0] - P.ax0[0]) + H.n[1] * (H.p[1] - P.ax0[1])) / r; if (inw < -.12) return SCAR; if (H.p[2] < P.hem + 2.2) return GOLD; }
  if (z > 1 && z < 4.4) return x > 3 && Math.abs(y) < 3.4 ? GOLD : LEATH;
  if (z >= 4.4 && z < 21 && x > 0 && Math.abs(z - 12.4 - y * .66) < 1.25) return LEATH;
  if (z > 25.2) return SCAR; return COAT; };
const coatTex = H => { const [x, y, z] = loc(H), P = H.part, th = Math.atan2(y, x); let k = (noise(H.p[1] * .35 + 9, H.p[2] * .3, 3) - .5) * .10; if (P.sk) k += Math.sin(th * 9 + 1) * .07 - (Math.abs(((th * 57.3 + 360) % 40) - 20) < 2 ? .10 : 0); else if (x > 2 && z > 4.5 && z < 23 && Math.abs(y - 1.2) < .7) k -= .22; return k; };
const MATS = {
  coat: { ramp: COAT, pick: coatPick, tex: coatTex }, sleeve: { ramp: COAT, tex: H => (noise(H.p[0] * .5, H.p[2] * .5, 5) - .5) * .12 }, scar: { ramp: SCAR }, gold: { ramp: GOLD, gain: 1.25 }, goldf: { ramp: GOLD, gain: 1.1, tex: H => (Math.round(H.p[1] * 1.1 + H.p[0]) & 1 ? -.14 : .05) },
  cream: { ramp: CREAM }, boot: { ramp: BOOT, gain: 1.12 }, glove: { ramp: WHITE, gain: 1.08 }, leather: { ramp: LEATH }, hair: { ramp: WHITE, gain: 1.1, tex: H => (hs(Math.round(H.p[1] * .8), 2, H.part.sd || 0) - .5) * .22 }, steel: { ramp: STEEL, gain: 1.3 },
  skin: { ramp: SKIN, tex: H => (noise(H.p[1] * .34 + 4, H.p[2] * .34 + 7, 8) - .5) * .22, pick: H => { const q = H.part.fc ? H.part.fc(H.p) : null; if (!q) return SKIN; /* the cheek that is gone: teeth to the ear */ if (q[1] > 4.6 && q[1] < 11 && q[2] > -9.2 && q[2] < -4.6 && q[0] > 1) return Math.abs(q[2] + 6.9) < .55 ? MOUTH : (Math.round(q[0] * .62 + q[1] * .62) & 1) ? TOOTH : BONE; return SKIN; } },
  nose: { ramp: NOSE, gain: 1.1 }, sock: { ramp: SOCK }, mouth: { ramp: MOUTH }, tooth: { ramp: TOOTH, gain: 1.3 }, eye: { flat: 1, ramp: [EYEY], pick: H => { const q = nrm(sub(H.p, H.part.c)), e = H.part.look, d = dot(q, e); return d > .84 ? PUP : d > .45 ? EYEY : EYEO; } }, mono: { flat: 1, ramp: GLASS, pick: H => { const q = sub(H.p, H.part.c); return q[2] + q[1] * .6 > 1.1 ? GLASS[2] : q[2] + q[1] * .6 > -.4 ? GLASS[1] : GLASS[0]; } },
  felt: { ramp: FELT, tex: H => (noise(H.p[0] * .4, H.p[1] * .4, 11) - .5) * .08 }, band: { ramp: SCAR, gain: 1.1 }, visor: { ramp: BOOT, gain: 1.35, pick: H => { const q = H.part.fc ? H.part.fc(H.p) : [0, 0, 0], r = Math.hypot(q[0], q[1] * .92); return r > 17.4 && r < 19.6 ? GOLD : BOOT; } },
  horn: { ramp: CREAM, gain: 1.15, pick: H => { const P = H.part, v = sub(H.p, P.a), t = dot(v, sub(P.b, P.a)) / dot(sub(P.b, P.a), sub(P.b, P.a)); return t > .82 ? SCAR : t < .16 ? BOOT : CREAM; } }, dark: { ramp: BOOT }
};
// pf, pl, pz: his hips; lean, roll, tw: the trunk (degrees); hd, hy, hr: the head; jaw, brow; FL, FR: feet [forward, left, up, toes up in degrees]; L, R: hands; fl: how far the coat flies, sw: which way it hangs;
// sab: the way the sabre points (none: it is in its scabbard), meg: the way the megaphone points from his mouth (none: at his belt), whi: 1 the whistle between his teeth, cap: [forward, left, up, tilt] of his cap
const GB = { pf: 0, pl: 0, pz: 27, lean: 2, roll: 0, tw: 0, hd: 0, hy: 0, hr: 0, jaw: 0, brow: 0, FL: [1, 6.4, 0], FR: [1, -6.4, 0], L: [6, 19, 27], R: [6, -19, 27], fl: 0, sw: [0, 0], cap: [0, 0, 0, 0], look: 0 };
function general(q0) {
  const q = Object.assign({}, GB, q0), P = [], put = (g, m, o) => { P.push(Object.assign({ g, m }, o)); return P[P.length - 1]; }, cap = (g, m, a, b, ra, rb, o) => put(g, m, { t: 'cap', a, b, ra, rb, ...o }), ell = (g, m, c, r, o) => put(g, m, { t: 'ell', c, r, ...o }), tri = (g, m, a, b, c, o) => put(g, m, { t: 'tri', a, b, c, th: .8, no: 1, ...o });
  const O = [q.pf, q.pl, q.pz], a = q.lean * D, tw = q.tw * D, ro = q.roll * D, Tv = v => rotX(rotY(rotZ(v, tw), a), ro), T = (x, y, z) => add(O, Tv([x, y, z])), AX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(Tv), un = p => { const v = sub(p, O); return [dot(v, AX[0]), dot(v, AX[1]), dot(v, AX[2])]; }, body = { ax: AX, loc: un };
  // ---- the coat: chest, a well-fed belly, hips; its skirts in panels that swing with his legs ----
  const coat = [], cp = (...e) => { const p = ell(1, 'coat', ...e); coat.push(p); return p; };
  cp(T(-.5, 0, 16.5), [10.5, 15.5, 10], { ...body, k: 8 }); cp(T(2.4, 0, 7), [11.5, 13.6, 9.5], { ...body, k: 8 }); cp(T(0, 0, 0), [10.5, 12.6, 6], { ...body, k: 7 }); for (const s of [-1, 1]) cp(T(-1, s * 11.4, 20), [6.6, 6.6, 5.6], { ...body, k: 7 });
  const hem = q.pz - 14.5, ax0 = [O[0], O[1]]; for (const th of [27, 58, 92, 128, 164, -164, -128, -92, -58, -27]) { const r0 = th * D, c = Math.cos(r0), s = Math.sin(r0), F = s > 0 ? q.FL : q.FR, u = Math.max(0, c) * Math.max(0, F[0]) * .55 + Math.min(0, c) * Math.max(0, -F[0]) * .55, w = 14 + q.fl * 6 + Math.max(0, F[2]) * .1, v = Math.abs(u), top = T(c * 7.4, s * 8.6, 1), bot = [O[0] + c * w * .92 + (c >= 0 ? v : -v) * Math.abs(c) + q.sw[0], O[1] + s * w * 1.06 + q.sw[1], hem + 5 + q.fl * 2 + (c > 0 ? Math.max(0, F[2]) * .55 : 0)]; coat.push(cap(1, 'coat', top, bot, 5.4, 4.6, { k: 6, sk: 1, hem: bot[2] - 4.6, ax0, loc: un })); }
  // collar, shoulder boards with their fringe, the cord across his chest
  cap(2, 'scar', T(0, 0, 23.5), T(1, 0, 27.4), 7.2, 6.4, { k: 3 }); for (const s of [-1, 1]) { tri(2, 'scar', T(9.4, s * 1.2, 12.5), T(6.5, s * 8.6, 22), T(7.6, s * 1.6, 23.6), { th: 1.5 }); const e = T(-.8, s * 15.4, 24.2); ell(3, 'goldf', e, [6.6, 6.4, 2.2], { ax: AX, k: 2 }); for (let i = 0; i < 7; i++) { const b = (-86 + i * 28.6) * D, f = add(e, Tv([Math.sin(b) * 6.2, s * Math.cos(b) * 6, -.6])); cap(3, 'goldf', f, add(f, [0, s * .5, -4.6]), 1.25, .95, { k: 1, no: 1 }); } }
  { const L = [T(3, -13, 24), T(9.5, -11, 17), T(11.6, -5.5, 13.6), T(11.4, -.5, 17.5), T(9.2, 1, 22)]; for (let i = 0; i < 4; i++) cap(4, 'gold', L[i], L[i + 1], 1.05, 1.05, { k: 1, no: 1 }); }
  // ---- legs: breeches, tall boots ----
  for (const [s, F, g] of [[1, q.FL, 6], [-1, q.FR, 8]]) { const h = add(O, [0, s * 6, -3]), tp = (F[3] || 0) * D, an = [F[0] - Math.sin(tp) * 3, F[1], F[2] + 6], k = joint(h, reach(h, an, 22.4), 11, 11.6, nrm([1, s * .22, .1])); cap(g, 'cream', h, k, 6.4, 5.2, { k: 4 }); cap(g + 1, 'boot', lerp(k, an, .04), an, 5.3, 4.2, { k: 4 }); cap(g + 1, 'boot', add(k, [0, 0, 1.4]), add(k, [0, 0, -1.2]), 5.8, 5.6, { k: 1 }); const d = [Math.cos(tp), 0, Math.sin(tp)]; cap(g + 1, 'boot', [F[0] - 2.4, F[1], F[2] + 3.4], add([F[0] - 2.4, F[1], F[2] + 3.4], d, 8.4), 3.9, 3.5, { k: 3 }); }
  // ---- arms: sleeves, red cuffs, white gloves ----
  const hand = {}; for (const [s, H0, g, n] of [[1, q.L, 10, 'L'], [-1, q.R, 13, 'R']]) { const sh = T(-1, s * 14.2, 19.4), W = reach(sh, H0, 21.6), up = cl((W[2] - sh[2]) / 14, 0, 1), e = joint(sh, W, 11, 11.2, nrm([mix(-.7, -.2, up), s * mix(.7, 1, up), mix(-.35, -.5, up)])); cap(g, 'sleeve', sh, e, 6, 5.2, { k: 4 }); cap(g, 'sleeve', e, lerp(e, W, .8), 5.2, 4.8, { k: 4 }); const v = nrm(sub(W, e)); cap(g + 1, 'scar', lerp(e, W, .62), lerp(e, W, .92), 5.6, 5.6, { k: 0 }); cap(g + 1, 'gold', lerp(e, W, .6), lerp(e, W, .64), 5.8, 5.8, { k: 0, no: 1 }); ell(g + 2, 'glove', add(W, v, 2.6), [4.3, 4.3, 4.1], { k: 2 }); cap(g + 2, 'glove', add(W, v, 1.5), add(add(W, v, 3), [1.6, -s * 1.8, 1.8]), 2, 1.6, { k: 1 }); hand[n] = add(W, v, 2.8); }
  // ---- the head ----
  const N = T(.6, 0, 25.5), hy = tw + q.hy * D, hp = a * .5 + q.hd * D, hr = ro * .6 + q.hr * D, Hv = v => rotZ(rotY(rotX(v, hr), hp), hy), HC = add(N, Hv([1.6, 0, 11])), H = (x, y, z) => add(HC, Hv([x, y, z])), HX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(Hv), fc = p => { const v = sub(p, HC); return [dot(v, HX[0]), dot(v, HX[1]), dot(v, HX[2])]; }, hx = { ax: HX, fc }, jo = q.jaw;
  cap(16, 'skin', N, H(-1, 0, -5), 6, 7, { k: 4, fc }); ell(16, 'skin', H(0, 0, 0), [11.4, 11.4, 11], { ...hx, k: 6 }); ell(16, 'skin', H(2.6, 0, -5.4), [9.6, 9.8, 5.6], { ...hx, k: 6 }); for (const s of [-1, 1]) { ell(16, 'skin', H(-.5, s * 11.2, -1), [2.6, 1.8, 3.6], { ...hx, k: 1.5 }); ell(16, 'skin', H(9, s * 5.4, -3.2), [3, 3.4, 2.6], { ...hx, k: 3 }); }
  // the lower jaw comes down when he shouts
  { const J = (x, y, z) => { const v = rotY([x + 1, y, z + 4], jo * 34 * D); return H(v[0] - 1, v[1], v[2] - 4 - jo * 1.4); }; ell(17, 'skin', J(3.8, 0, -7.2), [8.4, 8.2, 4.4], { ax: HX, k: 4 }); if (jo > .2) { ell(18, 'mouth', J(7.6, 0, -4.4), [5, 6.2, 1.6 + jo * 1.4], { ax: HX, k: 0, no: 1 }); for (let i = -2; i <= 2; i++) ell(18, 'tooth', J(12 - Math.abs(i) * .9, i * 1.9, -4.6), [.9, .95, 1.3], { k: 0, no: 1 }); } }
  // eyes: one glows in its hole, the other behind a monocle; brows, nose, a moustache one could sweep a floor with
  ell(19, 'sock', H(8.6, 4.9, 1.6), [3, 3.5, 3], { ...hx, k: 0, no: 1 }); ell(20, 'eye', H(10, 4.7, 1.4), [2, 2.3, 2.2], { k: 0, no: 1, look: nrm(add(add(HX[0], HX[1], -.25), HX[2], q.look)) });
  ell(19, 'gold', H(9.9, -4.9, 1.2), [1.4, 4.1, 4], { ...hx, k: 0 }); ell(20, 'mono', H(10.9, -4.9, 1.2), [1, 3, 2.9], { ...hx, k: 0, no: 1 }); { const m = [H(10.6, -8, -1.4), H(9.4, -9.6, -7), H(8, -8.6, -13)]; cap(21, 'gold', m[0], m[1], .55, .55, { k: 0, no: 1 }); cap(21, 'gold', m[1], m[2], .55, .55, { k: 0, no: 1 }); }
  for (const s of [-1, 1]) cap(22, 'hair', H(11.2, s * 2, 4.2 - q.brow * 1.6), H(8.4, s * 8.4, 5.4 + q.brow * 1.8), 1.7, 1.3, { k: 1, sd: s });
  ell(22, 'nose', H(12.6, 0, -1.8), [3.3, 3, 3.2], { ...hx, k: 2 }); const my = q.whi ? .6 : 0; for (const s of [-1, 1]) { const b0 = H(12.4, s * 1, -4.8 + my), b1 = H(11.4, s * 6.4, -6.4 + my), b2 = H(8.6, s * 11.4, -4.2 + my), b3 = H(7, s * 13.6, -.6 + my); cap(23, 'hair', b0, b1, 2.7, 2.9, { k: 2, sd: 3 + s }); cap(23, 'hair', b1, b2, 2.9, 1.8, { k: 2, sd: 5 + s }); cap(23, 'hair', b2, b3, 1.8, .7, { k: 1, sd: 7 + s }); }
  for (const s of [-1, 1]) cap(22, 'hair', H(-.5, s * 11, 3.4), H(1.2, s * 10.6, -4.6), 1.9, 1.2, { k: 1, sd: 9 }); cap(22, 'hair', H(-9.8, -5, 1), H(-9.8, 5, 1), 2.4, 2.4, { k: 2, sd: 11 });
  // the cap: far too big, its front pulled up, gold on the peak
  { const [cf, cL, cu, ct] = q.cap, ca = ct * D, K = (x, y, z) => { const v = rotY([x, y, z], ca); return H(v[0] + cf, v[1] + cL, v[2] + cu + 6.6); }, KX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v => Hv(rotY(v, ca))), KC = K(0, 0, 0), kc = p => { const v = sub(p, KC); return [dot(v, KX[0]), dot(v, KX[1]), dot(v, KX[2])]; };
    cap(24, 'band', K(0, 0, -.6), K(-.4, 0, 3), 11.8, 12.2, { k: 1 }); const TX = [Hv(rotY(rotY([1, 0, 0], -13 * D), ca)), KX[1], Hv(rotY(rotY([0, 0, 1], -13 * D), ca))]; ell(25, 'felt', K(.6, 0, 7.2), [17.6, 18.4, 5.2], { ax: TX, k: 2 }); ell(25, 'felt', K(1.4, 0, 9.2), [14, 14.6, 4.4], { ax: TX, k: 3 }); cap(24, 'gold', K(10.8, -6.4, .4), K(12.2, 0, .2), .8, .9, { k: 0, no: 1 }); cap(24, 'gold', K(12.2, 0, .2), K(10.8, 6.4, .4), .9, .8, { k: 0, no: 1 });
    ell(26, 'visor', K(6.4, 0, -1.6), [13.4, 12.6, 1.5], { ax: [Hv(rotY(rotY([1, 0, 0], 17 * D), ca)), KX[1], Hv(rotY(rotY([0, 0, 1], 17 * D), ca))], k: 0, fc: p => { const v = kc(p); return [v[0] + .2, v[1], 0]; } }); ell(27, 'gold', K(16.4, 0, 9), [1.6, 4, 4.4], { ax: TX, k: 0 }); ell(27, 'scar', K(17.6, 0, 9), [1.2, 1.9, 2.1], { ax: TX, k: 0, no: 1 }); }
  // ---- what he carries ----
  const O_ = {}; { const h = T(-3, 13.4, 3); if (q.scab !== 0) { const e = add(h, nrm([-.52, .22, -.86 + q.fl * .3]), 25); cap(28, 'dark', h, e, 1.9, 1.5, { k: 0 }); cap(28, 'gold', lerp(h, e, .86), e, 1.9, 1.6, { k: 0, no: 1 }); cap(28, 'gold', h, lerp(h, e, .1), 2.2, 2.2, { k: 0, no: 1 }); if (!q.sab) { const n = nrm([.5, -.2, .8]); cap(28, 'gold', add(h, n, 1), add(h, n, 7), 1.5, 1.4, { k: 0 }); } } }
  if (q.sab) { const h = hand.R, d = nrm(q.sab), up = nrm(cross(d, Math.abs(d[2]) > .9 ? [1, 0, 0] : [0, 0, 1])), bow = nrm(cross(up, d)), n = 7, Lb = 37; let p = add(h, d, 3); for (let i = 0; i < n; i++) { const u = (i + 1) / n, w = add(add(h, d, 3 + Lb * u), bow, Math.sin(u * 1.9) * 4.4 - u * 1.2); cap(29, 'steel', p, w, 1.7 - i * .1, 1.6 - i * .1, { k: 1 }); p = w; } O_.tip = p; ell(30, 'gold', add(h, d, 2.6), [2.7, 2.7, 2.7], { k: 0 }); cap(30, 'gold', add(h, d, 2.4), add(add(h, d, -4), bow, -3.2), 1.1, 1.1, { k: 1 }); cap(30, 'scar', add(h, d, -4.4), add(add(h, d, -5.6), [0, 0, -5.6]), 1.1, 1.7, { k: 1, no: 1 }); }
  if (q.meg) { const d = nrm(q.meg), m = add(H(12.6, 0, -6.2), d, 1.4), s = nrm(cross([0, 0, 1], d)); cap(31, 'horn', m, add(m, d, 15), 2, 7.6, { k: 0 }); ell(32, 'dark', add(m, d, 21.4), [2.2, 5.6, 5.6], { ax: [d, s, cross(d, s)], k: 0, no: 1 }); O_.mouth = add(m, d, 23); } else if (q.meg !== 0) { const m = T(4, -13, 1.5), d = nrm([.25, -.5, -.8]); cap(31, 'horn', m, add(m, d, 9), 1.6, 5, { k: 0 }); }
  if (q.whi) { const m = H(14.4, 0, -6.6); ell(33, 'steel', m, [2.6, 1.8, 1.9], { k: 0 }); cap(33, 'steel', m, add(m, Hv([3.4, 0, .4])), 1.2, 1, { k: 0 }); O_.mouth = m; } else { const w = T(12.6, 2.4, 9); for (const s of [-1, 1]) cap(33, 'dark', T(6.4, s * 5, 24.6), w, .6, .6, { k: 0, no: 1 }); ell(33, 'steel', w, [1.9, 1.7, 1.9], { k: 0, no: 1 }); }
  if (!O_.mouth) O_.mouth = H(13, 0, -7);
  // ---- where the forty medals hang: rows over chest and belly, the rest down his skirts ----
  const cf = coat.map(S.prep), MD = [], at = (th, z, sk) => { const r0 = th * D, c = Math.cos(r0), s = Math.sin(r0); for (let r = 32; r > 3; r -= .4) { const p = sk ? add([O[0], O[1], O[2] + z], [c * r, s * r, 0]) : T(c * r, s * r, z); if (S.field(cf, p[0], p[1], p[2]) < .5) return add(p, sk ? [c, s, 0] : Tv([c, s, 0]), .5); } return null; };
  for (const z of [20.4, 15.4, 10.4, 5.6]) for (const th of [13, -13, 32, -32, 51, -51, 70, -70]) MD.push(at(th, z)); for (const [z, L] of [[-2.6, [24, -24, 50, -50]], [-7.4, [28, -28, 54, -54]]]) for (const th of L) MD.push(at(th, z, 1));
  return { parts: P, medals: MD, mouth: O_.mouth, hand: hand.R, left: hand.L, tip: O_.tip || hand.R, top: H(0, 0, 20) };
}
// ---------- how he moves ----------
const TAU = Math.PI * 2, sn = (a, k = 1) => Math.sin(a * TAU) * k, cs = (a, k = 1) => Math.cos(a * TAU) * k;
// a parade step: the knee comes up, the boot is thrown out and stamped down; on the ground it slides back under him
const step = (u, st, up, sh = .5) => { u = ((u % 1) + 1) % 1; if (u < sh) { const v = u / sh; return [st * (1 - 2 * v), 0, 0]; } const v = (u - sh) / (1 - sh), e = v * v * (3 - 2 * v); return [-st + 2 * st * e, Math.sin(Math.min(1, v * 1.12) * Math.PI) * up, v > .55 ? 22 * Math.sin((v - .55) / .45 * Math.PI) : -14 * Math.sin(v / .55 * Math.PI)]; };
const sabUp = [.12, -.12, 1];   // carried at the shoulder
const GA = {
  idle: [{ R: [8, -15, 26], sab: sabUp }, { pz: 26.6, R: [8, -15, 25.4], sab: sabUp, hd: 2 }],
  walk: Array.from({ length: 8 }, (_, i) => { const u = i / 8, l = step(u, 9, 7), r = step(u + .5, 9, 7); return { FL: [l[0] + 1, 6, l[1], l[2]], FR: [r[0] + 1, -6, r[1], r[2]], pz: 27 + Math.abs(cs(u, 1.4)) - .6, lean: 4, tw: cs(u, -5), L: [cs(u, -13) + 3, 18, 29 + Math.abs(cs(u, 3))], R: [8, -15, 26], sab: [.12, -.12 + cs(u, .04), 1], sw: [cs(u * 2, -1.2) - 1.5, 0], fl: .15, hy: cs(u, 3) }; }),
  run: Array.from({ length: 6 }, (_, i) => { const u = i / 6, l = step(u, 14, 11, .42), r = step(u + .5, 14, 11, .42); return { FL: [l[0] + 1, 6, l[1], l[2]], FR: [r[0] + 1, -6, r[1], r[2]], pz: 27 + Math.abs(sn(u, 3)) - 1, lean: 17, tw: cs(u, -7), L: [cs(u, -15) + 2, 18, 31 + Math.abs(cs(u, 4))], R: [19, -13, 40 + sn(u * 2, 1)], sab: [1, .08, .34 + sn(u * 2, .05)], sw: [-6 - sn(u * 2, 1.5), 0], fl: .75, jaw: .7, brow: 1, hd: -6 }; }),
  // the cuts: back over the shoulder, through, over; and the same from the other side
  cut: [{ lean: -4, tw: -34, R: [-4, -20, 50], sab: [-.6, -.5, .75], L: [12, 15, 34], FL: [7, 7, 0], FR: [-7, -7, 0], jaw: .3, brow: 1, sw: [2, 0], fl: .2 }, { lean: 12, tw: 4, R: [21, -6, 38], sab: [1, -.25, .1], L: [-4, 18, 32], FL: [12, 7, 0], FR: [-9, -7, 0], jaw: .7, brow: 1, sw: [-4, 2], fl: .6 }, { lean: 14, tw: 34, R: [14, 14, 28], sab: [.55, .95, -.3], L: [-9, 17, 32], FL: [13, 7, 0], FR: [-9, -7, 0], jaw: .6, brow: 1, sw: [-3, -4], fl: .7 },
    { lean: 0, tw: 32, R: [6, 12, 47], sab: [-.3, .85, .65], L: [-6, 18, 30], FL: [-7, 7, 0], FR: [8, -7, 0], jaw: .3, brow: 1, sw: [1, -2], fl: .3 }, { lean: 12, tw: 0, R: [21, -3, 37], sab: [1, .2, .05], L: [2, 19, 33], FL: [-9, 7, 0], FR: [13, -7, 0], jaw: .7, brow: 1, sw: [-4, -2], fl: .6 }, { lean: 13, tw: -36, R: [12, -21, 27], sab: [.5, -1, -.3], L: [10, 14, 34], FL: [-9, 7, 0], FR: [13, -7, 0], jaw: .6, brow: 1, sw: [-3, 4], fl: .7 }],
  // the sabre in the floor: he pulls at it
  stuck: [{ pz: 25, lean: 26, R: [18, -7, 24], sab: [.5, .1, -1], L: [16, 6, 26], FL: [9, 9, 0], FR: [-6, -9, 0], jaw: .4, brow: 1, hd: 4 }, { pz: 26, lean: 18, R: [16, -7, 27], sab: [.5, .1, -1], L: [14, 6, 29], FL: [9, 9, 0], FR: [-6, -9, 0], jaw: .2, brow: 1, hd: -8, sw: [-2, 0] }],
  whistle: [{ whi: 1, lean: -5, hd: -8, L: [13, 6, 52], R: [6, -20, 27], sab: [.3, -.6, .9], brow: .6 }, { whi: 1, lean: -8, hd: -12, L: [13, 6, 53], R: [5, -21, 28], sab: [.3, -.7, .8], brow: 1, pz: 27.6 }],
  shout: [{ meg: [1, 0, .16], L: [17, 6, 53], R: [5, -21, 30], sab: [.4, -.7, .8], jaw: .7, lean: -2, hd: -4, brow: .8 }, { meg: [1, 0, .22], L: [17, 6, 54], R: [3, -22, 33], sab: [.3, -.8, .9], jaw: 1, lean: -5, hd: -7, brow: 1, pz: 27.6 }],
  throw: [{ lean: -10, tw: 30, L: [-10, 19, 50], R: [10, -17, 32], sab: [.5, -.4, .7], FL: [-8, 7, 0], FR: [8, -7, 0], brow: .8 }, { lean: 14, tw: -20, L: [21, 12, 42], R: [-2, -20, 28], sab: [.1, -.7, .5], FL: [10, 7, 0], FR: [-8, -7, 0], jaw: .5, brow: 1, sw: [-3, 0], fl: .4 }],
  // current goes through him
  zap: [{ pz: 28, lean: -8, roll: 7, hd: -14, jaw: 1, brow: -1, L: [4, 25, 48], R: [3, -26, 44], sab: [.2, -.8, .7], FL: [4, 9, 2, 20], FR: [-2, -9, 0], fl: .8, cap: [-1, 1, 3, -8] }, { pz: 26, lean: 7, roll: -8, hd: 8, jaw: .8, brow: -1, L: [8, 24, 32], R: [6, -26, 52], sab: [.3, -.5, 1], FL: [0, 9, 0], FR: [5, -9, 3, 20], fl: .5, cap: [0, -1, 5, 6] }, { pz: 28, lean: -3, roll: 2, hd: -6, hy: 18, jaw: 1, brow: -1, L: [0, 26, 54], R: [0, -26, 36], sab: [.1, -1, .5], FL: [-2, 10, 0], FR: [2, -10, 0], fl: .9, cap: [-1, 0, 4, -4] }],
  // hit so that he has to catch himself
  reel: [{ pz: 25, lean: -14, hd: -10, jaw: .7, brow: -1, L: [2, 24, 42], R: [2, -24, 38], sab: [.1, -.9, .4], FL: [9, 7, 0], FR: [-6, -8, 0], sw: [4, 0], fl: .5, cap: [-2, 0, 2, -10] }, { pz: 24, lean: 16, hd: 10, jaw: .3, brow: -.6, L: [13, 12, 28], R: [12, -13, 27], sab: [.5, -.3, -.7], FL: [8, 8, 0], FR: [-7, -8, 0], cap: [2, 0, 0, 8] }],
  jump: [{ pz: 21, lean: 14, hd: -4, L: [-6, 20, 26], R: [6, -20, 32], sab: [.2, -.6, .9], FL: [4, 8, 0], FR: [-3, -8, 0], jaw: .3, brow: 1 }, { pz: 31, lean: 8, hd: -4, L: [4, 25, 52], R: [8, -20, 54], sab: [.3, -.2, 1], FL: [7, 8, 6, 10], FR: [-5, -8, 3, -20], jaw: 1, brow: 1, fl: 1, sw: [-3, 0] }]
};
// on the stand (only seen from the front): what he does while he gives an order: G… = [left, right, forward, halt, about, fist, wave]
const say = o => Object.assign({ meg: [1, 0, .1], L: [17, 6, 52], jaw: 1, lean: -2, hd: -3, brow: 1 }, o);
const GF = {
  order: [say({ R: [10, -22, 38], sab: [.45, -1, .3] }), say({ R: [4, -23, 40], sab: [.1, -1, .35] }), say({ R: [13, 4, 40], sab: [.45, 1, .3] }), say({ R: [20, -6, 41], sab: [1, 0, .2] }), say({ R: [8, -15, 58], sab: [0, .05, 1] }), say({ R: [2, -21, 52], sab: [-.4, -.35, 1] }), say({ R: [10, -18, 26], sab: [.4, -.2, -1] })],
  back: [{ hy: 0, L: [-7, 6, 24], R: [-7, -6, 24] }],
  thump: [{ L: [14, 12, 50], R: [8, -15, 26], sab: sabUp, brow: 1, jaw: .6 }, { L: [19, 9, 46], R: [8, -15, 26], sab: sabUp, brow: 1, jaw: .9, lean: 8 }, { L: [8, -15, 26], R: [8, -18, 58], sab: [-.35, -.2, 1], brow: 1, jaw: 1, lean: -6 }, { R: [20, -4, 38], sab: [1, .1, -.25], L: [2, 20, 32], brow: 1, jaw: 1, lean: 12 }],
  // the end: he stands, sways, puts his cap straight, salutes, stands easy; then he falls the way a tree does
  end: [{ pz: 25.5, lean: 5, hd: 10, brow: -.6, L: [5, 19, 24], R: [5, -19, 24], cap: [1, 2.4, 0, 9], jaw: .2 }, { pz: 26, lean: -4, roll: 6, hd: 4, brow: -.6, L: [3, 20, 25], R: [6, -20, 25], cap: [0, 3, 0, 4], jaw: .3 }, { pz: 26, lean: 3, roll: -6, hd: 8, brow: -.4, L: [6, 20, 25], R: [3, -20, 25], cap: [1, 2, 0, 9], jaw: .2 },
    { pz: 27, lean: 1, hd: 3, brow: -.2, L: [13, 11, 62], R: [13, -11, 62], cap: [1, 1.6, .6, 7] }, { pz: 27.4, lean: 0, hd: -1, brow: 0, L: [12, 11, 62], R: [12, -11, 62], cap: [0, 0, 0, 0] }, { pz: 27.6, lean: -1, hd: -2, brow: .2, L: [5, 19, 25], R: [13, -11, 61] }, { pz: 27.4, lean: 0, hd: 0, brow: -.3, jaw: .5, L: [-7, 6, 25], R: [-7, -6, 25], FL: [1, 9, 0], FR: [1, -9, 0] }, { pz: 27.2, lean: 0, hd: 6, brow: -.5, look: -.5, L: [-7, 6, 25], R: [-7, -6, 25], FL: [1, 9, 0], FR: [1, -9, 0] }]
};
module.exports = { general, GA, GF, PAL, MATS, LINE };

// ================= looks =================
const YAW = { r: 0, dr: 45, d: 90, u: 270, ur: 315 }, PITCH = 24;
const BOX = { gen: [150, 140, 75, 122], men: [84, 84, 42, 70] };
function outline(I) { const { w, h, px } = I, o = px.slice(); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = j * w + i; if (px[q]) continue; if ((i && px[q - 1]) || (i < w - 1 && px[q + 1]) || (j && px[q - w]) || (j < h - 1 && px[q + w])) o[q] = LINE; } px.set(o); }
function shotGen(q, dir) {
  const B = general(q), [w, h, ax, ay] = BOX.gen, I = S.paint(B.parts, { yaw: YAW[dir], pitch: PITCH, w, h, ax, ay, mats: MATS, line: LINE, gap: 3.4 });
  // which medals one sees from here
  I.medals = B.medals.map(p => { if (!p) return null; const s = I.scr(p), x = Math.round(ax + s[0] - .5), y = Math.round(ay - s[1] - .5); if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) return null; const z = I.z[y * w + x]; return z > -1e8 && s[2] > z - 2.4 ? [x - ax, y - ay] : null; });
  for (const k of ['mouth', 'hand', 'left', 'tip', 'top']) { const s = I.scr(B[k]); I[k] = [Math.round(s[0]), Math.round(-s[1])]; }
  outline(I); return I;
}
const HERE = require.main === module;
if (HERE && arg('look')) {
  const who = arg('who') || 'gen', Ds = (arg('dirs') || 'd,dr,r,ur,u').split(','), an = arg('anim'), k = +(arg('k') || 4), AN = who == 'gen' ? { ...GA, ...GF } : {}, [CW, CH, AX0, AY0] = BOX[who];
  const Q = an ? an.split(',').flatMap(a => a.includes(':') ? [AN[a.split(':')[0]][+a.split(':')[1]]] : AN[a]) : [JSON.parse(arg('pose') || '{}')];
  const M = PNG.blank(an ? Q.length * CW : Ds.length * CW, an ? Ds.length * CH : CH); for (let i = 0; i < M.d.length; i += 4) M.d.set([118, 122, 116, 255], i);
  const MC = [['#c23a3a', '#ffd84a'], ['#3a66c2', '#ffd84a'], ['#e8e2d0', '#d0d6de'], ['#3f9a4a', '#ffd84a'], ['#7a3ac2', '#e0a030']].map(q => q.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))));
  const put = (I, n, m) => { const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < CW && y < CH) M.d.set([...c, 255], ((m * CH + y) * M.w + n * CW + x) * 4); }; for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) { const c = I.px[j * CW + i]; if (c) set(i, j, PAL[c]); }
    if (has('medals') && I.medals) I.medals.forEach((p, i) => { if (!p) return; const [r, g] = MC[i % 5], x = p[0] + AX0, y = p[1] + AY0; for (let a = -1; a < 2; a++) { set(x + a, y - 2, r); set(x + a, y - 1, r); for (let b = 0; b < 3; b++) set(x + a, y + b, a == -1 && b == 0 ? [255, 246, 200] : g); } set(x - 2, y + 1, [60, 34, 10]); set(x + 2, y + 1, [60, 34, 10]); set(x, y + 3, [60, 34, 10]); }); };
  if (an) Ds.forEach((d, m) => Q.forEach((q, n) => put(shotGen(q, d), n, m))); else Ds.forEach((d, n) => put(shotGen(Q[0], d), n, 0));
  PNG.write(arg('look'), PNG.scale(M, k));
}
