// tools/gen/bosses/gill-sea.js — Gill as he is at sea, ten times as big (the ocean fight, src/js/bosses/sea-gill.js): his skull and his lower jaw, modelled from the same solids as the small one
// (gill.js) with what only shows at this size (lips, brows, cheeks, folds, scars), turned into two meshes with their shade baked in, for the game's own small renderer (src/js/bosses/sea-draw.js).
// His hand too: palm, knuckles, four fingers and the skin between them in one piece, each point hung on two bones, so that it bends without a seam (the right one is the left one turned over).
// Neck, back, sail, arms, tail, teeth, eyes and fins are made by the game itself (tubes, cones, sheets). A stand-in, like the small one's sheets.
//   node tools/gen/bosses/gill-sea.js            writes src/assets/bosses/gillsea.json
//   node tools/gen/bosses/gill-sea.js --step 1.3 --faces 1800     how fine the solids are sampled, how many triangles are left of the skull (the jaw gets a bit more than half of that)
// Space: x forward, y to his left, z up, in the small one's pixels (he is 124 high there); the head's own origin is the joint in his neck.
'use strict';
const fs = require('fs'), path = require('path'), S = require('./sculpt'), { add, sub, len, nrm, cross, dot, cl } = S, ROOT = path.join(__dirname, '../../..'), A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? +A[i + 1] : d };
const cap = (m, a, b, ra, rb, o) => ({ t: 'cap', g: 1, m, a, b, ra, rb, ...o }), ell = (m, c, r, o) => ({ t: 'ell', g: 1, m, c, r, ...o }), both = f => [-1, 1].flatMap(f);
// ---------- the skull: m 'back' (dark), 'skin', 'lip' (paler), 'in' (the roof of his mouth) ----------
const SKULL = [
  ell('back', [2, 0, 6], [21, 21.5, 14.5], { k: 7 }), ell('back', [-12, 0, 3], [12, 18.5, 14], { k: 8 }),
  ell('skin', [17, 0, 2.6], [18.5, 20, 8.6], { k: 6 }), ell('skin', [27, 0, 3.4], [10, 13.5, 6.6], { k: 5 }),
  ...both(s => [
    // brows: heavy ridges over the eyes, running back along the skull
    cap('back', [23, s * 6, 14.6], [12.5, s * 17.4, 20.6], 4.6, 4.6, { k: 3.4 }), cap('back', [12.5, s * 17.4, 20.6], [-4, s * 19.6, 18], 4.6, 3, { k: 4 }),
    // cheeks, the bone below the eye, the fold down to the corner of the mouth
    ell('skin', [7, s * 18.6, 2.5], [9.5, 5.6, 8], { k: 5 }), cap('skin', [24, s * 13.4, 6.4], [10, s * 20.2, 7.4], 2.7, 3.2, { k: 3 }), cap('back', [2, s * 21, 0], [-6, s * 19, -7], 3.6, 2.6, { k: 4 }),
    // the upper lip: a rim round the snout
    cap('lip', [36, s * 2.2, -2.2], [32.6, s * 9.4, -2.6], 2.9, 2.9, { k: 2.4 }), cap('lip', [32.6, s * 9.4, -2.6], [24, s * 16.6, -3], 2.9, 2.9, { k: 2.4 }), cap('lip', [24, s * 16.6, -3], [9, s * 21.4, -4.2], 2.9, 3.1, { k: 2.4 }), cap('lip', [9, s * 21.4, -4.2], [-1, s * 20.6, -7.4], 3.1, 2.2, { k: 2.6 }),
    // nostrils on a swelling of the snout, folds above it
    ell('skin', [31.4, s * 5.2, 7.6], [4.4, 3.6, 3.4], { k: 3 }), cap('skin', [25, s * 2.6, 10.4], [24, s * 9.4, 9.2], 1.7, 1.5, { k: 2 }), cap('skin', [21.2, s * 2.4, 11.6], [20.6, s * 8.4, 11], 1.8, 1.5, { k: 2 })]),
  // the crest down the middle of his head
  cap('back', [19, 0, 12.6], [6, 0, 19.6], 2.6, 4.2, { k: 5 }), cap('back', [6, 0, 19.6], [-16, 0, 15.4], 4.2, 4.4, { k: 5 }),
  ell('in', [13, 0, -3.4], [18, 15.4, 5.6], { k: 1.5 })];
// ---------- the lower jaw, shut (it swings round the head's origin, moved by (−2, 0, −4)) ----------
const JAW = [
  ell('skin', [16.5, 0, -6.4], [21, 21.6, 7.6], { k: 5 }), ell('belly', [13, 0, -11], [18.5, 17.4, 7.4], { k: 6 }), ell('belly', [1, 0, -11.5], [16, 15.6, 9], { k: 8 }), ell('skin', [32, 0, -6.6], [7.6, 10.4, 5.6], { k: 5 }),
  ...both(s => [cap('lip', [38.4, s * 2.4, -2.4], [34.4, s * 10.6, -2.2], 3, 3, { k: 2.4 }), cap('lip', [34.4, s * 10.6, -2.2], [25.6, s * 18.2, -2], 3, 3, { k: 2.4 }), cap('lip', [25.6, s * 18.2, -2], [9, s * 22.6, -3], 3, 3, { k: 2.4 }), cap('skin', [9, s * 22.6, -3], [-3, s * 20, -6], 3, 2.4, { k: 3 }),
    // jowls
    ell('skin', [9, s * 17, -9.4], [11, 6.4, 6.6], { k: 5 }), cap('belly', [27, s * 8, -13], [6, s * 13, -17], 2, 2.4, { k: 3 })]),
  ell('in', [16, 0, -1.2], [18.6, 17.6, 3], { k: 1.2 })];
// ---------- the left hand, flat, palm down, fingers along x. HAND says where its joints are; the game reads them out of the file ----------
const HAND = { x: 14.4, y: 8.6, yaw: .66, l0: 15.5, l1: 12, dip: .16, th: [.86, 1, 1, .86], a: [-1.05, -.36, .36, 1.05] };
const FING = HAND.a.map((a, i) => { const o = [HAND.x - Math.abs(a) * 2.6, a * HAND.y, .3], w = a * HAND.yaw, d0 = [Math.cos(w), Math.sin(w), 0], l0 = HAND.l0 * HAND.th[i], p1 = add(o, d0, l0), d1 = [Math.cos(w) * Math.cos(HAND.dip), Math.sin(w) * Math.cos(HAND.dip), -Math.sin(HAND.dip)], l1 = HAND.l1 * HAND.th[i]; return { o, w, d0, l0, p1, d1, l1, p2: add(p1, d1, l1) } });
const WEB = [0, 1, 2].map(i => { const A = FING[i], B = FING[i + 1], a0 = add(A.o, A.d0, -1), b0 = add(B.o, B.d0, -1), a1 = add(A.o, A.d0, A.l0 * 1.24), b1 = add(B.o, B.d0, B.l0 * 1.24), m = add(add(A.o, A.d0, A.l0 * .96), sub(add(B.o, B.d0, B.l0 * .96), add(A.o, A.d0, A.l0 * .96)), .5); return { a0, b0, a1, b1, m } });
const tri3 = (a, b, c, o) => ({ t: 'tri', g: 1, m: 'web', a, b, c, th: 1.05, ...o });
const HANDP = [
  cap('skin', [-13, 0, 0], [2, 0, 0], 11.4, 10.6, { k: 6 }), ell('skin', [7.6, 0, -.4], [12.4, 12.6, 6.4], { k: 6 }), ell('belly', [8.6, 0, -3.6], [10.6, 10.4, 4.6], { k: 4 }),
  ...FING.flatMap((f, i) => [cap('back', [2, HAND.a[i] * 4.6, 4.2], add(f.o, [0, 0, 1.8]), 3, 3.2, { k: 3 }), ell('skin', add(f.o, [0, 0, 1]), [4.8, 4.4, 4.6], { k: 3 }), cap('skin', f.o, f.p1, 3.9, 3.4, { k: 2.4 }), ell('skin', add(f.p1, [0, 0, .6]), [4.2, 4, 4.1], { k: 2 }), cap('skin', f.p1, f.p2, 3.4, 2.9, { k: 2 }), ell('back', add(f.p2, [-.4, 0, .6]), [3.3, 3.2, 3.1], { k: 1.6 })]),
  ...WEB.flatMap(w => [tri3(w.a0, w.b0, w.m, { k: .8 }), tri3(w.a0, w.a1, w.m, { k: .8 }), tri3(w.b0, w.b1, w.m, { k: .8 })])];
// which two bones a point of the hand hangs on, and how much on the first: 0 the palm, 1 + 2 i the first joint of finger i, 2 + 2 i its second
function handBones(p, m) {
  const ss = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t) }, D = FING.map(f => { const q = sub(p, f.o), t = q[0] * f.d0[0] + q[1] * f.d0[1], s = Math.abs(-q[0] * f.d0[1] + q[1] * f.d0[0]); return { t, s } }), i = D.reduce((b, d, k) => d.s < D[b].s ? k : b, 0), d = D[i], f = FING[i];
  if (m === 'web' && d.t > 3) { let j = -1; for (const k of [i - 1, i + 1]) if (D[k] && (j < 0 || D[k].s < D[j].s)) j = k; const w = D[j].s / Math.max(.01, D[j].s + d.s); return [1 + 2 * i, 1 + 2 * j, w] }
  if (d.t < 5) return [1 + 2 * i, 0, ss((d.t + 4.5) / 9)]; return [2 + 2 * i, 1 + 2 * i, ss((d.t - f.l0 + 4) / 8)];
}
// ---------- a mesh of them: surface nets (one point in every cell the skin runs through), then moved onto the skin exactly ----------
function mesh(parts, g) {
  const L = parts.map(S.prep), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const P of L) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], P.bc[i] - P.br - 3); hi[i] = Math.max(hi[i], P.bc[i] + P.br + 3) }
  const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / g) + 1), F = new Float32Array(n[0] * n[1] * n[2]), at = (i, j, k) => (k * n[1] + j) * n[0] + i;
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) F[at(i, j, k)] = S.field(L, lo[0] + i * g, lo[1] + j * g, lo[2] + k * g);
  const id = new Int32Array(F.length).fill(-1), V = [], T = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], C = i => [i & 1, i >> 1 & 1, i >> 2 & 1];
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    const f = []; let neg = 0; for (let c = 0; c < 8; c++) { const [a, b, d] = C(c); f.push(F[at(i + a, j + b, k + d)]); if (f[c] < 0) neg++ } if (!neg || neg === 8) continue;
    const p = [0, 0, 0]; let m = 0; for (const [a, b] of E) if (f[a] < 0 !== f[b] < 0) { const t = f[a] / (f[a] - f[b]), A_ = C(a), B = C(b); for (let q = 0; q < 3; q++) p[q] += A_[q] + (B[q] - A_[q]) * t; m++ }
    id[at(i, j, k)] = V.length; V.push([lo[0] + (i + p[0] / m) * g, lo[1] + (j + p[1] / m) * g, lo[2] + (k + p[2] / m) * g]) }
  const quad = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; const Q = fl ? [a, d, c, b] : [a, b, c, d]; T.push([Q[0], Q[1], Q[2]], [Q[0], Q[2], Q[3]]) };
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) { const f = F[at(i, j, k)] < 0;
    if (f !== F[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !f);
    if (f !== F[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !f);
    if (f !== F[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !f) }
  return { L, V, T };
}
const grad = (L, p, e = .35) => { const f = (a, b, c) => S.field(L, p[0] + a, p[1] + b, p[2] + c); return nrm([f(e, 0, 0) - f(-e, 0, 0), f(0, e, 0) - f(0, -e, 0), f(0, 0, e) - f(0, 0, -e)]) };
// ---------- fewer triangles where it is flat: edges fold away one by one, the one that changes the skin least first (quadrics) ----------
function thin(M, want) {
  const V = M.V.map(v => v.slice()), n = V.length, T = M.T.map(t => t.slice()), Q = V.map(() => new Float64Array(10)), VT = V.map(() => new Set()), live = new Uint8Array(T.length).fill(1); let left = T.length;
  const nor = t => cross(sub(V[t[1]], V[t[0]]), sub(V[t[2]], V[t[0]])); T.forEach((t, i) => { const c = nor(t), l = len(c) || 1e-9, N = c.map(v => v / l), d = -dot(N, V[t[0]]), q = [N[0] * N[0], N[0] * N[1], N[0] * N[2], N[0] * d, N[1] * N[1], N[1] * N[2], N[1] * d, N[2] * N[2], N[2] * d, d * d]; for (const v of t) { for (let k = 0; k < 10; k++) Q[v][k] += q[k] * l; VT[v].add(i) } });
  const err = (q, p) => q[0] * p[0] * p[0] + 2 * q[1] * p[0] * p[1] + 2 * q[2] * p[0] * p[2] + 2 * q[3] * p[0] + q[4] * p[1] * p[1] + 2 * q[5] * p[1] * p[2] + 2 * q[6] * p[1] + q[7] * p[2] * p[2] + 2 * q[8] * p[2] + q[9];
  const H = [], push = h => { let i = H.length; H.push(h); while (i) { const j = i - 1 >> 1; if (H[j][0] <= H[i][0]) break;[H[i], H[j]] = [H[j], H[i]]; i = j } }, pop = () => { const r = H[0], l = H.pop(); if (H.length) { H[0] = l; let i = 0; for (; ;) { let j = 2 * i + 1; if (j >= H.length) break; if (j + 1 < H.length && H[j + 1][0] < H[j][0]) j++; if (H[i][0] <= H[j][0]) break;[H[i], H[j]] = [H[j], H[i]]; i = j } } return r }, ver = new Int32Array(n), dead = new Uint8Array(n);
  const cand = (a, b) => { const q = new Float64Array(10); for (let k = 0; k < 10; k++) q[k] = Q[a][k] + Q[b][k]; let best = null; for (const p of [V[a], V[b], V[a].map((v, i) => (v + V[b][i]) / 2)]) { const e = err(q, p) + .002 * Math.pow(len(sub(V[a], V[b])), 2); if (!best || e < best[0]) best = [e, p] } push([best[0], a, b, ver[a], ver[b], best[1]]) };
  const done = new Set(); T.forEach(t => { for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]]) { const k = a < b ? a * n + b : b * n + a; if (!done.has(k)) { done.add(k); cand(a, b) } } });
  while (left > want && H.length) { const [, a, b, va, vb, p] = pop(); if (dead[a] || dead[b] || ver[a] !== va || ver[b] !== vb) continue;
    // (never turn a triangle over, never pinch the skin)
    const nb = v => { const s = new Set(); for (const t of VT[v]) for (const q of T[t]) if (q !== v) s.add(q); return s }, A_ = nb(a), B = nb(b); let sh = 0; for (const v of A_) if (B.has(v)) sh++; if (sh > 2) continue; let bad = 0; for (const [v, o] of [[a, b], [b, a]]) for (const t of VT[v]) { const q = T[t]; if (q.includes(o)) continue; const n0 = nor(q), s = V[v]; V[v] = p; const n1 = nor(q); V[v] = s; if (dot(n0, n1) < .25 * len(n0) * len(n1)) bad = 1 } if (bad) continue;
    V[a] = p.slice(); for (let k = 0; k < 10; k++) Q[a][k] += Q[b][k]; for (const t of VT[b]) { const q = T[t]; if (q.includes(a)) { if (live[t]) { live[t] = 0; left-- } for (const v of q) if (v !== b) VT[v].delete(t); continue } q[q.indexOf(b)] = a; VT[a].add(t) } VT[b].clear(); dead[b] = 1; ver[a]++; for (const v of nb(a)) { ver[v]; cand(a, v) } }
  const map = new Int32Array(n).fill(-1), O = [], R = []; T.forEach((t, i) => { if (!live[i]) return; R.push(t.map(v => { if (map[v] < 0) { map[v] = O.length; O.push(V[v]) } return map[v] })) }); return { L: M.L, V: O, T: R };
}
const hs = (a, b, c) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v) }, noise = (p, s) => { const q = p.map(v => v / s), i = q.map(Math.floor), f = q.map((v, k) => { const t = v - i[k]; return t * t * (3 - 2 * t) }); let r = 0; for (let c = 0; c < 8; c++) { const o = [c & 1, c >> 1 & 1, c >> 2 & 1]; r += hs(i[0] + o[0], i[1] + o[1], i[2] + o[2]) * o.reduce((w, b, k) => w * (b ? f[k] : 1 - f[k]), 1) } return r };
// ---------- what each point keeps: place, the way it looks, its shade (hollows, the darker back, blotches, old scars), how much belly it is ----------
const SCAR = [[[27, 11, 9], [12, 21, 13]], [[29, 13.4, 6], [17, 21.6, 9]], [[24, -4, 13], [14, -11, 18]], [[-2, -15, 18], [9, -21, 10]]];
function bake(M, scars, bones) {
  const { L, V, T } = M, P = [], N = [], B = [], Q = [], H = [], X = [], segd = (p, a, b) => { const v = sub(b, a), t = cl(dot(sub(p, a), v) / dot(v, v), 0, 1); return len(sub(p, add(a, v, t))) };
  for (const v0 of V) { let p = v0.slice(); for (let k = 0; k < 4; k++) { const d = S.field(L, ...p); p = add(p, grad(L, p), -d * .9) } if (len(sub(p, v0)) > 1.6) p = v0; const n = grad(L, p); S.field(L, ...p); const m = S.HIT.P.m; let ao = 0; for (const [e, k] of [[1.5, .28], [3.4, .3], [7, .26], [12, .16]]) ao += Math.max(0, (e - S.field(L, ...add(p, n, e))) / e) * k;
    let s = -.62 * ao + (m === 'back' ? -.10 : m === 'lip' ? .10 : m === 'in' ? -.2 : 0); const b = noise(p, 7.5); if (m !== 'belly' && m !== 'in') s += b > .62 ? -.11 : b < .3 ? .05 : 0; for (const [a, c] of scars || []) { const d = segd(p, a, c); if (d < 1.1) s += .24; else if (d < 2) s -= .10 }
    P.push(p); N.push(n); B.push(cl(s, -1, 1)); Q.push(m === 'belly' ? 1 : m === 'in' ? 2 : 0);
    if (bones) { H.push(bones(p, m)); let e = 0; if (m === 'web') { const D = FING.map(f => { const q = sub(p, f.o); return q[0] * f.d0[0] + q[1] * f.d0[1] }); e = cl(Math.max(...D) / 17, 0, 1) } X.push(m === 'web' ? 60 + Math.round(e * 60) : 0) } }
  // belly runs into skin over an edge's length
  const nb = V.map(() => []); for (const t of T) for (let i = 0; i < 3; i++) nb[t[i]].push(t[(i + 1) % 3]); const K = Q.map((q, i) => q === 2 ? 2 : (q + nb[i].reduce((s, j) => s + (Q[j] === 1 ? 1 : 0), 0) / Math.max(1, nb[i].length)) / 2);
  const i16 = a => Buffer.from(Int16Array.from(a).buffer).toString('base64'), i8 = a => Buffer.from(Int8Array.from(a).buffer).toString('base64');
  return { n: P.length, m: T.length, P: i16(P.flat().map(v => Math.round(v * 256))), N: i8(N.flat().map(v => Math.round(v * 127))), S: i8(B.map(v => Math.round(v * 127))), K: i8(K.map(v => Math.round(v * 60))), T: Buffer.from(Uint16Array.from(T.flat()).buffer).toString('base64'), ...(bones ? { B: i8(H.map(h => h[0])), C: i8(H.map(h => h[1])), W: i8(H.map(h => Math.round(h[2] * 127))), X: i8(X) } : {}) };
}
// (his face is as short and broad as the small one's: what lies in front of the eyes is pushed back by a sixth; the game does the same with teeth, tongue and nostrils: SEAGS)
const short = L => L.map(p => { const f = v => [v[0] > 9 ? 9 + (v[0] - 9) * .84 : v[0], v[1], v[2]]; return p.t === 'cap' ? { ...p, a: f(p.a), b: f(p.b) } : p.t === 'ell' ? { ...p, c: f(p.c), r: [p.c[0] > 9 ? p.r[0] * .92 : p.r[0], p.r[1], p.r[2]] } : p });
const SKULL_ = short(SKULL), JAW_ = short(JAW), g = arg('step', 1.35), nf = arg('faces', 1800), out = {}; for (const [k, L, f, sc] of [['skull', SKULL_, nf, SCAR], ['jaw', JAW_, Math.round(nf * .55), null]]) { const M = mesh(L, g), R = thin(M, f); out[k] = bake(R, sc); console.log(k + ': ' + M.T.length + ' triangles, ' + R.T.length + ' kept, ' + R.V.length + ' points') }
{ const M = mesh(HANDP, 1.15), R = thin(M, arg('hand', 1150)); out.hand = Object.assign(bake(R, null, handBones), { j: { f: FING.map(f => ({ o: f.o, w: f.w, l0: f.l0, l1: f.l1 })), dip: HAND.dip } }); console.log('hand: ' + M.T.length + ' triangles, ' + R.T.length + ' kept, ' + R.V.length + ' points') }
const file = path.join(ROOT, 'src/assets/bosses/gillsea.json'); fs.writeFileSync(file, JSON.stringify(out) + '\n'); console.log('wrote ' + path.relative(ROOT, file) + ', ' + Math.round(fs.statSync(file).size / 1024) + ' KB');
