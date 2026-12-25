#!/usr/bin/env node
// tools/gen/zombies/horrors.js — the figures of the secret base's own zombies (types 51 to 55): modelled from simple solids (tools/gen/bosses/sculpt.js) on a skeleton one can pose, painted as pixel art from
// eight sides, packed tightly into one sheet each: src/assets/horrors/<key>.png + .json. Plain Node, no packages, nothing taken from anywhere.
// (nsc and nst are layers, laid over the same frame of nsh: minus says of what they are the difference)
//   node tools/gen/zombies/horrors.js [nsh rio mdc gsd …] [--look out.png] [--anim run,listen] [--k 4]      without names: all of them; --look: a sheet to look at instead of writing the files
// The json: {A: {anim: [frames a second, once (1) or round (0), [dir 0-7 → [frame → [x, y, w, h, ax, ay]]]]}} ax, ay: where the middle of the feet is inside the frame; after them, for figures with points (a hand, a paddle, the tip of a knife), x, y from the feet and 1 seen or 0 behind him, for each. dir: 0 east, 2 south (at us), 4 west, 6 north.
'use strict';
const fs = require('fs'), path = require('path'), PNG = require('../../lib/png'), S = require('../bosses/sculpt');
const ARG = process.argv.slice(2), arg = (k, d) => { const i = ARG.indexOf('--' + k); return i >= 0 ? ARG[i + 1] : d; }, NAMES = ARG.filter((a, i) => !a.startsWith('--') && !(i && ARG[i - 1].startsWith('--')));
const OUT = path.join(__dirname, '../../../src/assets/horrors'), RAD = Math.PI / 180, { add, sub, len, nrm, cross, dot, lerp, cl, mix } = S;
const YAW = [0, 45, 90, 135, 180, 225, 270, 315];
// ---------- colours: one palette for each sheet ----------
function palette() { const L = [[0, 0, 0, 0]], C = (h, a = 255) => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const k = L.findIndex((q, i) => i && q[0] === c[0] && q[1] === c[1] && q[2] === c[2] && q[3] === a); if (k > 0) return k; L.push([...c, a]); return L.length - 1; }; return { L, C, R: (...q) => q.map(h => C(h)) }; }
// ---------- turning: yaw to the left, pitch forward, roll to the left (degrees); a frame of axes is [forward, left, up] ----------
function axes(y = 0, p = 0, r = 0) { const cy = Math.cos(y * RAD), sy = Math.sin(y * RAD), cp = Math.cos(p * RAD), sp = Math.sin(p * RAD), cr = Math.cos(r * RAD), sr = Math.sin(r * RAD);
  const t = v => { const a = [v[0], cr * v[1] + sr * v[2], -sr * v[1] + cr * v[2]], b = [cp * a[0] + sp * a[2], a[1], -sp * a[0] + cp * a[2]]; return [cy * b[0] - sy * b[1], sy * b[0] + cy * b[1], b[2]]; }; return [t([1, 0, 0]), t([0, 1, 0]), t([0, 0, 1])]; }
const at = (o, M, v) => [0, 1, 2].map(i => o[i] + M[0][i] * v[0] + M[1][i] * v[1] + M[2][i] * v[2]), into = (M, N) => N.map(v => [0, 1, 2].map(i => M[0][i] * v[0] + M[1][i] * v[1] + M[2][i] * v[2])), inside = (o, M, p) => { const d = sub(p, o); return [dot(d, M[0]), dot(d, M[1]), dot(d, M[2])]; };
// the joint between a and b for two bones of length u and l, bending towards h
function joint(a, b, u, l, h) { const d = sub(b, a), D = len(d); if (D >= u + l - .01) return lerp(a, b, u / (u + l)); const n = nrm(d), x = (u * u - l * l + D * D) / (2 * D), y = Math.sqrt(Math.max(0, u * u - x * x)); let s = sub(h, [n[0] * dot(h, n), n[1] * dot(h, n), n[2] * dot(h, n)]); if (len(s) < 1e-6) s = [1, 0, 0]; return add(add(a, n, x), nrm(s), y); }
// ---------- the skeleton ----------
// B: its measures {hip: height, hw: half the hips, th, sh: thigh and shin, tl: hips to shoulders, sw: half the shoulders, ua, fa: arm, nk: neck, ft: height of the ankle}
// P: a pose {x, y, z: the hips moved (forward, left, up), lean, roll, tw (degrees), hd: [yaw, pitch, roll] of the head, L, R: a foot as [forward, left, up, toe pitch] or a leg as {t: thigh, k: knee, o: outward} (degrees),
//    lh, rh: a hand as [forward, left, up] from the hips' middle on the ground's axes, or {a, o, e}: upper arm forward, outward, elbow (degrees), in the torso's own axes; le, re: where the elbow points}
function bones(B, P) {
  const o = [P.x || 0, P.y || 0, B.hip + (P.z || 0)], T = axes(P.tw || 0, P.lean || 0, P.roll || 0), J = { o, T, B, P }, pel = axes((P.tw || 0) * .3, (P.lean || 0) * .25, (P.roll || 0) * .3); J.pel = pel;
  J.sh = at(o, T, [0, 0, B.tl]); J.nk = at(o, T, [B.nf || 0, 0, B.tl + B.nk]); const h = P.hd || [0, 0, 0]; J.H = into(T, axes(h[0], h[1], h[2])); J.hc = at(J.nk, J.H, [B.hf || .6, 0, B.hr]);
  for (const [k, s] of [['L', 1], ['R', -1]]) {
    const H = at(o, pel, [0, s * B.hw, 0]), F = P[k] || { t: 0, k: 4 }; let kn, an, tp = 0;
    if (Array.isArray(F)) { an = [F[0], s * B.hw + F[1], B.ft + F[2]]; tp = F[3] || 0; const d = sub(an, H), D = len(d), m = B.th + B.sh - .05; if (D > m) an = add(H, nrm(d), m); kn = joint(H, an, B.th, B.sh, [1, s * .18, .1]); }
    else { const a = F.t * RAD, b = (F.t - F.k) * RAD, ou = (F.o || 0) * RAD; kn = add(H, [Math.sin(a) * B.th, s * Math.sin(ou) * B.th, -Math.cos(a) * B.th * Math.cos(ou)]); an = add(kn, [Math.sin(b) * B.sh, s * Math.sin(ou) * B.sh * .6, -Math.cos(b) * B.sh]); tp = F.p == null ? (F.t - F.k) * .8 : F.p; }
    J[k] = { h: H, k: kn, a: an, tp, s };
  }
  for (const [k, s, q, e] of [['l', 1, P.lh, P.le], ['r', -1, P.rh, P.re]]) {
    const A = at(o, T, [B.sf || 0, s * B.sw, B.tl - (B.sd || 1.4)]); let el, ha; const Q = q || { a: 6, o: 8, e: 14 };
    if (Array.isArray(Q)) { ha = [o[0] + Q[0], o[1] + Q[1], B.hip + (P.z || 0) + Q[2]]; const d = sub(ha, A), m = B.ua + B.fa - .05; if (len(d) > m) ha = add(A, nrm(d), m); el = joint(A, ha, B.ua, B.fa, e || [-.6, s * .8, -.7]); }
    else { const a = Q.a * RAD, b = (Q.a + Q.e) * RAD, ou = (Q.o || 0) * RAD, i = (Q.i || 0) * RAD; el = at(A, T, [Math.sin(a) * Math.cos(ou) * B.ua, s * Math.sin(ou) * B.ua, -Math.cos(a) * Math.cos(ou) * B.ua]); ha = at(el, T, [Math.sin(b) * Math.cos(ou) * B.fa, s * Math.sin(ou - i) * B.fa, -Math.cos(b) * Math.cos(ou) * B.fa]); }
    J[k] = { s: A, e: el, h: ha, sd: s, d: nrm(sub(ha, el)) };
  }
  return J;
}
// a list of solids with short names
function solids() { const P = [], put = (g, m, o) => { P.push(Object.assign({ g, m, k: 2 }, o)); return P[P.length - 1]; }; return { P, put, cap: (g, m, a, b, ra, rb, o) => put(g, m, { t: 'cap', a, b, ra, rb: rb == null ? ra : rb, ...o }), ell: (g, m, c, r, M, o) => put(g, m, { t: 'ell', c, r, ...(M ? { ax: M } : {}), ...o }), tri: (g, m, a, b, c, th, o) => put(g, m, { t: 'tri', a, b, c, th, ...o }) }; }
// a flat four-cornered plate out of two triangles
const plate = (K, g, m, a, b, c, d, th, o) => { K.tri(g, m, a, b, c, th, o); K.tri(g, m, a, c, d, th, o); };
// eight frames of a walk or a run: phase u (0 … 1) → a leg {t, k}
const step = (T, u) => { const n = T.length, q = ((u % 1) + 1) % 1 * n, i = Math.floor(q), f = q - i, a = T[i % n], b = T[(i + 1) % n]; return { t: mix(a[0], b[0], f), k: mix(a[1], b[1], f) }; };
const WALK = [[24, 4], [13, 14], [1, 5], [-12, 4], [-22, 12], [-10, 42], [14, 40], [26, 14]], RUN = [[42, 14], [20, 34], [-6, 26], [-30, 14], [-40, 48], [-14, 104], [26, 98], [50, 48]];
// ---------- painting one frame ----------
// the figures' light comes from the upper left, as on every sheet of the game; one dark line round the whole and where a part stands before another
// marks: small pictures laid onto a spot of the figure where it faces us (stitched eyes, a badge): {p: the spot, n: which way it faces, c: {letter: colour}, W: [seen from the front, at a slant, nearly from the side]}, each a list of rows
function mark(o, I, m, w, h, ax, ay) { const q = I.scr(m.p), r = I.scr(add(m.p, m.n)), f = r[2] - q[2], k = f > .78 ? 0 : f > .42 ? 1 : f > .12 ? 2 : -1, W = m.W[Math.min(k, m.W.length - 1)]; if (k < 0 || !W) return; const n = W[0].length, X = Math.round(ax + q[0] - n / 2), Y = Math.round(ay - q[1] - W.length / 2);
  W.forEach((row, j) => { for (let i = 0; i < n; i++) { const c = m.c[row[i]], x = X + i, y = Y + j, e = y * w + x; if (c == null || x < 0 || y < 0 || x >= w || y >= h || !I.px[e] && !m.free || I.z[e] > q[2] + 3.5) continue; o[e] = c; } }); }
function shot(D, yaw, parts, mats, pitch, pts, marks) {
  const [w, h] = D.cell, [ax, ay] = D.anchor, I = S.paint(parts, { yaw, pitch: pitch || D.pitch || 14, w, h, ax, ay, mats, line: D.line, gap: D.gap || 2.6, light: D.light || [-.5, .72, .85] }), o = I.px.slice();
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = j * w + i; if (I.px[q]) continue; if ((i && I.px[q - 1]) || (i < w - 1 && I.px[q + 1]) || (j && I.px[q - w]) || (j < h - 1 && I.px[q + w])) o[q] = D.line; }
  for (const m of marks || []) mark(o, I, m, w, h, ax, ay);
  if (D.post) D.post(o, w, h, I);
  // where a point of the figure is in the picture (from the feet's middle), and whether it is seen (1) or behind the figure (0)
  if (pts) o.pts = pts.map(p => { const q = I.scr(p), x = Math.round(ax + q[0] - .5), y = Math.round(ay - q[1] - .5), i = y * w + x, z = x >= 0 && y >= 0 && x < w && y < h ? I.z[i] : -1e9; return [Math.round(q[0] * 2) / 2, Math.round(-q[1] * 2) / 2, z > q[2] + 4 ? 0 : 1]; });
  return o;
}
const FIG = {};
module.exports = { FIG, palette, axes, at, into, inside, joint, bones, solids, plate, step, WALK, RUN, shot, RAD };
for (const f of ['nsh', 'rio', 'mdc', 'gsd']) { const p = path.join(__dirname, 'horror-figures', f + '.js'); if (fs.existsSync(p)) require(p); }
// ---------- making and packing ----------
function make(key, only) {
  const D = FIG[key], L = []; for (const a in D.anims) { if (only && !only.includes(a)) continue; const [n, fps, once] = D.anims[a]; for (let d = 0; d < 8; d++) for (let f = 0; f < n; f++) { const Q = D.paint ? null : D.draw(a, f, n, d), px = D.paint ? D.paint(a, f, YAW[d]) : shot(D, YAW[d] + (Q.yaw || 0), Q.parts, Q.mats || D.mats, Q.pitch, Q.pts, Q.marks);
    // a layer: only what is different from the figure it is laid over (both have one palette)
    if (D.minus) { const b = FIG[D.minus].draw(a, f, n, d), o = shot(D, YAW[d] + (b.yaw || 0), b.parts, b.mats || D.mats, b.pitch, null, b.marks); for (let i = 0; i < px.length; i++) if (px[i] === o[i]) px[i] = 0; px.pts = null; }
    let x0 = 999, y0 = 999, x1 = -1, y1 = -1; const [w, h] = D.cell; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (px[j * w + i]) { x0 = Math.min(x0, i); y0 = Math.min(y0, j); x1 = Math.max(x1, i); y1 = Math.max(y1, j); } if (x1 < 0) { x0 = y0 = x1 = y1 = 0; } if (!x0 || !y0 || x1 === w - 1 || y1 === h - 1) D.cut = (D.cut || 0) + 1; L.push({ a, d, f, px, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }); } }
  return L;
}
function pack(D, L, W = 1024) { const q = L.slice().sort((a, b) => b.h - a.h); let x = 0, y = 0, rh = 0; for (const e of q) { if (x + e.w > W) { x = 0; y += rh; rh = 0; } e.X = x; e.Y = y; x += e.w; rh = Math.max(rh, e.h); } return [W, y + rh]; }
function write(key) {
  const D = FIG[key], L = make(key), [W, H] = pack(D, L), idx = new Uint8Array(W * H), J = { A: {} }, cw = D.cell[0], P = D.pal.L;
  for (const e of L) for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) idx[(e.Y + j) * W + e.X + i] = e.px[(e.y0 + j) * cw + e.x0 + i];
  for (const a in D.anims) J.A[a] = [D.anims[a][1], D.anims[a][2] || 0, YAW.map((_, d) => L.filter(e => e.a === a && e.d === d).sort((p, q) => p.f - q.f).map(e => [e.X, e.Y, e.w, e.h, D.anchor[0] - e.x0, D.anchor[1] - e.y0].concat(e.px.pts ? e.px.pts.flat() : [])))];
  if (D.json) Object.assign(J, D.json); fs.mkdirSync(OUT, { recursive: true }); const b = PNG.encodeIndexed(W, H, P.flatMap(c => c.slice(0, 3)), idx, P.map(c => c[3])); fs.writeFileSync(path.join(OUT, key + '.png'), b); fs.writeFileSync(path.join(OUT, key + '.json'), JSON.stringify(J));
  console.log(key + ': ' + L.length + ' frames, ' + W + ' x ' + H + ', ' + P.length + ' colours, ' + b.length + ' bytes' + (D.cut ? ', ' + D.cut + ' FRAMES TOUCH THE EDGE' : ''));
}
function look(key, file, only, k, dirs) {
  const D = FIG[key], L = make(key, only), [cw, ch] = D.cell, A = Object.keys(D.anims).filter(a => !only || only.includes(a)), n = Math.max(...A.map(a => D.anims[a][0])), O = PNG.blank(cw * n, ch * dirs.length * A.length);
  for (let i = 0; i < O.d.length; i += 4) O.d.set([104, 108, 106, 255], i);
  for (const e of L) { const r = dirs.indexOf(e.d); if (r < 0) continue; const X = e.f * cw, Y = (A.indexOf(e.a) * dirs.length + r) * ch; for (let q = 0; q < e.px.length; q++) { const c = D.pal.L[e.px[q]]; if (!e.px[q]) continue; const o = ((Y + (q / cw | 0)) * O.w + X + q % cw) * 4, a = c[3] / 255; for (let i = 0; i < 3; i++) O.d[o + i] = c[i] * a + O.d[o + i] * (1 - a); } }
  PNG.write(file, PNG.scale(O, k)); console.log(file + ' ' + O.w * k + ' x ' + O.h * k + (D.cut ? ', ' + D.cut + ' FRAMES TOUCH THE EDGE' : ''));
}
if (require.main === module) { const K = NAMES.length ? NAMES : Object.keys(FIG); for (const key of K) { if (!FIG[key]) { console.log('no figure ' + key); continue; } if (arg('look')) look(key, arg('look').replace('%', key), arg('anim') ? arg('anim').split(',') : null, +arg('k', 3), arg('dirs') ? arg('dirs').split(',').map(Number) : [2, 1, 0, 7, 6]); else write(key); } }
