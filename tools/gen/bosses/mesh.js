// tools/gen/bosses/mesh.js — solids → a mesh of few triangles with its shade baked in, for the figures the game turns into pixels itself, frame by frame (src/js/bosses/clawdera-ras.js; the way tools/gen/bosses/gill-sea.js
// makes Gill's head, here as a library any creature can use). Plain Node, no packages.
//   const M = require('./mesh'), part = M.make([solids], { step, faces, …}) → { P, N, S, K, T, M } arrays; M.pack(part) → the same as base64 for a json
// A solid is an object with d(x, y, z) (distance to its skin, negative inside), its middle c and how far it reaches r. Made by: cap (a limb from a to b), ell (an egg), box (a rounded box), cyl, cone (standing), prism (an
// outline in x, y between two heights), tor (a ring), fun (any distance of one's own). Options of every solid:
//   m   its material (a number the renderer knows)      k   how softly it runs into the others (px)      cut: 1 it is taken away instead      in: the material of a cut's inside (default: what it cuts)
//   n   [how much, how coarse, seed]: its skin is rough by so much      rot  [yaw, pitch, roll] about its middle (radians)      s  lighter (+) or darker (−) all over      b  how much of the second colour (0 … 1)
// make(): step = px between two samples; faces = triangles left at the end; flat = how hard edges stay (the normal is taken over so many px); ao = [[how far, how strong] …]; edge = how much edges are lit; up = second colour
// on what looks up ([from, to] of the normal's z, how blotchy); shade(p, n, m) and blend(p, n, m) = more of one's own; mirror: 1 = left becomes right.
'use strict';
const S = require('./sculpt'), { add, sub, len, nrm, cross, dot, cl, mix } = S;
const hs = (a, b, c) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v) };
// soft noise, −1 … 1, features about s px wide
const noise3 = (x, y, z, s, sd = 0) => { x = x / s + sd * 17.13; y = y / s + sd * 5.7; z = z / s - sd * 9.31; const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = t => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j), w = f(z - k); let r = 0; for (let c = 0; c < 8; c++) { const a = c & 1, b = c >> 1 & 1, d = c >> 2 & 1; r += hs(i + a, j + b, k + d) * (a ? u : 1 - u) * (b ? v : 1 - v) * (d ? w : 1 - w) } return r * 2 - 1 };
// rough stone: two sizes of it
const rough = (x, y, z, n) => n[0] * (.68 * noise3(x, y, z, n[1], n[2] || 0) + .32 * noise3(x, y, z, n[1] * .45, (n[2] || 0) + 3));
// a turned frame: rows [forward, left, up] of yaw, pitch (+ looks down), roll
const frame = (yaw = 0, pit = 0, rol = 0) => { const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit), c = Math.cos(rol), s = Math.sin(rol), F = [cy * cp, sy * cp, -sp], L0 = [-sy, cy, 0], U0 = [cy * sp, sy * sp, cp]; return [F, add(L0.map(v => v * c), U0, s), add(U0.map(v => v * c), L0, -s)] };
// ---------- the solids ----------
function solid(d, c, r, o) {
  const q = { d, c, r: r + (o.n ? Math.abs(o.n[0]) : 0), m: o.m || 0, k: o.k == null ? 6 : o.k, cut: o.cut ? 1 : 0, in: o.in, n: o.n || null, s: o.s || 0, b: o.b || 0 };
  if (o.rot) { const R = frame(...o.rot), f = q.d, [x0, y0, z0] = c; q.d = (x, y, z) => { x -= x0; y -= y0; z -= z0; return f(x0 + R[0][0] * x + R[0][1] * y + R[0][2] * z, y0 + R[1][0] * x + R[1][1] * y + R[1][2] * z, z0 + R[2][0] * x + R[2][1] * y + R[2][2] * z) } }
  if (o.n) { const f = q.d; q.d = (x, y, z) => { const e = f(x, y, z); return e > Math.abs(o.n[0]) * 2 + 4 ? e : e - rough(x, y, z, o.n) } }
  return q;
}
const cap = (a, b, ra, rb, o = {}) => { const v = sub(b, a), l2 = Math.max(1e-6, dot(v, v)); return solid((x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2], t = cl((px * v[0] + py * v[1] + pz * v[2]) / l2, 0, 1), dx = px - v[0] * t, dy = py - v[1] * t, dz = pz - v[2] * t; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (ra + (rb - ra) * t) }, [0, 1, 2].map(i => (a[i] + b[i]) / 2), Math.sqrt(l2) / 2 + Math.max(ra, rb), o) };
// a limb through several places [x, y, z, radius]; fl: flattened (its height is so much of its width)
const run = (L, o = {}) => L.slice(1).map((q, i) => cap(L[i].slice(0, 3), q.slice(0, 3), L[i][3], q[3], o));
const ell = (c, r, o = {}) => solid((x, y, z) => { const ax = (x - c[0]) / r[0], ay = (y - c[1]) / r[1], az = (z - c[2]) / r[2], k0 = Math.sqrt(ax * ax + ay * ay + az * az), bx = ax / r[0], by = ay / r[1], bz = az / r[2], k1 = Math.sqrt(bx * bx + by * by + bz * bz); return k1 < 1e-9 ? -Math.min(...r) : k0 * (k0 - 1) / k1 }, c, Math.max(...r), o);
const box = (c, h, rd = 2, o = {}) => solid((x, y, z) => { const qx = Math.abs(x - c[0]) - h[0] + rd, qy = Math.abs(y - c[1]) - h[1] + rd, qz = Math.abs(z - c[2]) - h[2] + rd, a = Math.max(qx, 0), b = Math.max(qy, 0), e = Math.max(qz, 0); return Math.sqrt(a * a + b * b + e * e) + Math.min(Math.max(qx, qy, qz), 0) - rd }, c, Math.hypot(...h), o);
// standing: c the middle of its foot, r its radius (r1 at the top), h its height
const cone = (c, r, r1, h, o = {}) => { const rd = o.rd == null ? 1.5 : o.rd, m = [c[0], c[1], c[2] + h / 2], sl = (r - r1) / h, cs = 1 / Math.hypot(1, sl); return solid((x, y, z) => { const e = Math.hypot(x - c[0], y - c[1]), u = (e - (r + (r1 - r) * cl((z - c[2]) / h, 0, 1))) * cs + rd, v = Math.abs(z - m[2]) - h / 2 + rd; return Math.min(Math.max(u, v), 0) + Math.hypot(Math.max(u, 0), Math.max(v, 0)) - rd }, m, Math.hypot(Math.max(r, r1), h / 2), o) };
const cyl = (c, r, h, o = {}) => cone(c, r, r, h, o);
const tor = (c, R, r, o = {}) => solid((x, y, z) => { const e = Math.hypot(x - c[0], y - c[1]) - R; return Math.hypot(e, z - c[2]) - r }, c, R + r, o);
// an outline [[x, y] …] between two heights
const prism = (P, z0, z1, o = {}) => { const n = P.length, rd = o.rd == null ? 2 : o.rd, cx = P.reduce((s, p) => s + p[0], 0) / n, cy = P.reduce((s, p) => s + p[1], 0) / n, R = Math.max(...P.map(p => Math.hypot(p[0] - cx, p[1] - cy))), zm = (z0 + z1) / 2, sl = o.sl || 0; return solid((x, y, z) => { if (sl) { const f = 1 + sl * cl((z - z0) / (z1 - z0), 0, 1); x = cx + (x - cx) * f; y = cy + (y - cy) * f } let d = 1e18, s = 1; for (let i = 0, j = n - 1; i < n; j = i++) { const ex = P[j][0] - P[i][0], ey = P[j][1] - P[i][1], wx = x - P[i][0], wy = y - P[i][1], t = cl((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1), bx = wx - ex * t, by = wy - ey * t; d = Math.min(d, bx * bx + by * by); const a = y >= P[i][1], b = y < P[j][1], c = ex * wy > ey * wx; if (a && b && c || !a && !b && !c) s = -s } const u = s * Math.sqrt(d) + rd, v = Math.abs(z - zm) - (z1 - z0) / 2 + rd; return Math.min(Math.max(u, v), 0) + Math.hypot(Math.max(u, 0), Math.max(v, 0)) - rd }, [cx, cy, zm], Math.hypot(R, (z1 - z0) / 2), o) };
const fun = (d, c, r, o = {}) => solid(d, c, r, o);
// the same solids elsewhere: moved by v, or turned over left to right
const move = (L, v) => L.map(q => ({ ...q, c: add(q.c, v), d: (x, y, z) => q.d(x - v[0], y - v[1], z - v[2]) })), flip = L => L.map(q => ({ ...q, c: [q.c[0], -q.c[1], q.c[2]], d: (x, y, z) => q.d(x, -y, z) }));
// ---------- all of them at a point: softly joined; what is cut is cut in the order of the list ----------
const HIT = { q: null, d: 0 };
function field(L, x, y, z) {
  let g = 1e9, hit = null, near = 1e9;
  for (const q of L) { const e = Math.hypot(x - q.c[0], y - q.c[1], z - q.c[2]) - q.r; if (q.cut ? e > Math.max(24, q.k * 2) - 0 && e > -g + q.k : e > g + q.k + 2 && g < 1e8) continue; const d = q.d(x, y, z), k = q.k;
    if (q.cut) { const v = -d; if (v > g - 1.5 && q.in != null && v > -4) { hit = q; near = v } const h = k > 0 ? Math.max(k - Math.abs(g - v), 0) / k : 0; g = Math.max(g, v) + h * h * k * .25; continue }
    if (d < near) { near = d; hit = q } if (g > 1e8) g = d; else { const h = k > 0 ? Math.max(k - Math.abs(g - d), 0) / k : 0; g = Math.min(g, d) - h * h * k * .25 } }
  HIT.q = hit; HIT.d = g; return g;
}
// ---------- surface nets: one point in every cell the skin runs through ----------
function nets(L, g, bx) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const q of L) if (!q.cut) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], q.c[i] - q.r - g * 2); hi[i] = Math.max(hi[i], q.c[i] + q.r + g * 2) } if (bx) for (let i = 0; i < 3; i++) { lo[i] = Math.max(lo[i], bx[0][i] - g * 2); hi[i] = Math.min(hi[i], bx[1][i] + g * 2) }
  const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / g) + 1), F = new Float32Array(n[0] * n[1] * n[2]), at = (i, j, k) => (k * n[1] + j) * n[0] + i;
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) F[at(i, j, k)] = field(L, lo[0] + i * g, lo[1] + j * g, lo[2] + k * g);
  const id = new Int32Array(F.length).fill(-1), V = [], T = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) { const f = []; let neg = 0; for (let c = 0; c < 8; c++) { f.push(F[at(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2 & 1))]); if (f[c] < 0) neg++ } if (!neg || neg === 8) continue; const p = [0, 0, 0]; let m = 0; for (const [a, b] of E) if (f[a] < 0 !== f[b] < 0) { const t = f[a] / (f[a] - f[b]); for (let q = 0; q < 3; q++) { const A = a >> q & 1, B = b >> q & 1; p[q] += A + (B - A) * t } m++ } id[at(i, j, k)] = V.length; V.push([lo[0] + (i + p[0] / m) * g, lo[1] + (j + p[1] / m) * g, lo[2] + (k + p[2] / m) * g]) }
  const quad = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; const Q = fl ? [a, d, c, b] : [a, b, c, d]; T.push([Q[0], Q[1], Q[2]], [Q[0], Q[2], Q[3]]) };
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) { const f = F[at(i, j, k)] < 0; if (f !== F[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !f); if (f !== F[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !f); if (f !== F[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !f) }
  return { V, T };
}
const grad = (L, p, e) => { const f = (a, b, c) => field(L, p[0] + a, p[1] + b, p[2] + c); return nrm([f(e, 0, 0) - f(-e, 0, 0), f(0, e, 0) - f(0, -e, 0), f(0, 0, e) - f(0, 0, -e)]) };
// ---------- fewer triangles where it is flat: edges fold away one by one, the one that changes the skin least first (quadrics) ----------
function thin(M, want) {
  const V = M.V.map(v => v.slice()), n = V.length, T = M.T.map(t => t.slice()), Q = V.map(() => new Float64Array(10)), VT = V.map(() => new Set()), live = new Uint8Array(T.length).fill(1); let left = T.length; if (left <= want) return M;
  const nor = t => cross(sub(V[t[1]], V[t[0]]), sub(V[t[2]], V[t[0]])); T.forEach((t, i) => { const c = nor(t), l = len(c) || 1e-9, N = c.map(v => v / l), d = -dot(N, V[t[0]]), q = [N[0] * N[0], N[0] * N[1], N[0] * N[2], N[0] * d, N[1] * N[1], N[1] * N[2], N[1] * d, N[2] * N[2], N[2] * d, d * d]; for (const v of t) { for (let k = 0; k < 10; k++) Q[v][k] += q[k] * l; VT[v].add(i) } });
  const err = (q, p) => q[0] * p[0] * p[0] + 2 * q[1] * p[0] * p[1] + 2 * q[2] * p[0] * p[2] + 2 * q[3] * p[0] + q[4] * p[1] * p[1] + 2 * q[5] * p[1] * p[2] + 2 * q[6] * p[1] + q[7] * p[2] * p[2] + 2 * q[8] * p[2] + q[9];
  const H = [], push = h => { let i = H.length; H.push(h); while (i) { const j = i - 1 >> 1; if (H[j][0] <= H[i][0]) break;[H[i], H[j]] = [H[j], H[i]]; i = j } }, pop = () => { const r = H[0], l = H.pop(); if (H.length) { H[0] = l; let i = 0; for (; ;) { let j = 2 * i + 1; if (j >= H.length) break; if (j + 1 < H.length && H[j + 1][0] < H[j][0]) j++; if (H[i][0] <= H[j][0]) break;[H[i], H[j]] = [H[j], H[i]]; i = j } } return r }, ver = new Int32Array(n), dead = new Uint8Array(n);
  const cand = (a, b) => { const q = new Float64Array(10); for (let k = 0; k < 10; k++) q[k] = Q[a][k] + Q[b][k]; let best = null; for (const p of [V[a], V[b], V[a].map((v, i) => (v + V[b][i]) / 2)]) { const e = err(q, p) + .002 * Math.pow(len(sub(V[a], V[b])), 2); if (!best || e < best[0]) best = [e, p] } push([best[0], a, b, ver[a], ver[b], best[1]]) };
  const done = new Set(); T.forEach(t => { for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]]) { const k = a < b ? a * n + b : b * n + a; if (!done.has(k)) { done.add(k); cand(a, b) } } });
  while (left > want && H.length) { const [, a, b, va, vb, p] = pop(); if (dead[a] || dead[b] || ver[a] !== va || ver[b] !== vb) continue; const nb = v => { const s = new Set(); for (const t of VT[v]) for (const q of T[t]) if (q !== v) s.add(q); return s }, A_ = nb(a), B = nb(b); let sh = 0; for (const v of A_) if (B.has(v)) sh++; if (sh > 2) continue; let bad = 0; for (const [v, o] of [[a, b], [b, a]]) for (const t of VT[v]) { const q = T[t]; if (q.includes(o)) continue; const n0 = nor(q), s = V[v]; V[v] = p; const n1 = nor(q); V[v] = s; if (dot(n0, n1) < .2 * len(n0) * len(n1)) bad = 1 } if (bad) continue;
    V[a] = p.slice(); for (let k = 0; k < 10; k++) Q[a][k] += Q[b][k]; for (const t of VT[b]) { const q = T[t]; if (q.includes(a)) { if (live[t]) { live[t] = 0; left-- } for (const v of q) if (v !== b) VT[v].delete(t); continue } q[q.indexOf(b)] = a; VT[a].add(t) } VT[b].clear(); dead[b] = 1; ver[a]++; for (const v of nb(a)) { ver[v]; cand(a, v) } }
  const map = new Int32Array(n).fill(-1), O = [], R = []; T.forEach((t, i) => { if (!live[i]) return; R.push(t.map(v => { if (map[v] < 0) { map[v] = O.length; O.push(V[v]) } return map[v] })) }); return { V: O, T: R };
}
// ---------- the finished part ----------
const AO = [[3, .30], [7, .30], [14, .24], [26, .18]];
function make(L, o = {}) {
  const g = o.step || 3, fl = o.flat || g * .5, R = thin(nets(L, g, o.box), o.faces || 600), P = [], N = [], Sh = [], K = [], Mt = [], ao = o.ao || AO;
  for (const v0 of R.V) { let p = v0.slice(); for (let k = 0; k < 4; k++) { const d = field(L, ...p); p = add(p, grad(L, p, .4), -d * .85) } if (len(sub(p, v0)) > g) p = v0; const n = grad(L, p, fl); field(L, ...add(p, n, -.2)); const q = HIT.q, m = q ? q.cut ? q.in == null ? 0 : q.in : q.m : 0; let a = 0; for (const [e, k] of ao) a += Math.max(0, (e - field(L, ...add(p, n, e))) / e) * k;
    // an edge: a little way inside, the skin is further off than it would be under a flat place
    const e = o.edge ? cl((-field(L, ...add(p, n, -g * 1.6)) / (g * 1.6)), 0, 1) : 1; let s = -a * (o.aoK == null ? 1 : o.aoK) + (q ? q.s : 0) + (o.edge ? (1 - e) * o.edge : 0) + (o.shade ? o.shade(p, n, m, q) : 0), b = q ? q.b : 0;
    if (o.up) { const [z0, z1, bl] = o.up; b = Math.max(b, cl((n[2] - z0) / (z1 - z0) + noise3(p[0], p[1], p[2], o.upS || 20, 5) * bl - a * .8, 0, 1)) } if (o.blend) b = o.blend(p, n, m, b, a, q);
    P.push(p); N.push(n); Sh.push(cl(s, -1, 1)); K.push(cl(b, 0, 1)); Mt.push(m) }
  // a triangle's material: what most of its corners are of
  const T = R.T, M = T.map(t => { const [a, b, c] = t.map(v => Mt[v]); return b === c ? b : a }); return { P, N, S: Sh, K, T, M };
}
// ---------- pieces built corner by corner (what is made by people: walls, domes, stairs): the same kind of mesh, every face flat or round as one says ----------
//   const B = builder(); B.quad(a, b, c, d, m, {s, k}); B.lathe([[radius, height, shade?] …], n, m, {c, a0, a1, sm: 1 round}); B.boxy(x0, x1, y0, y1, z0, z1, m, {s, top}); B.done()
function builder() {
  const P = [], N = [], Sh = [], K = [], T = [], M = [], v = (p, n, s = 0, k = 0) => { P.push(p.slice()); N.push(nrm(n)); Sh.push(cl(s, -1, 1)); K.push(k); return P.length - 1 };
  const B = { v, t: (a, b, c, m) => { T.push([a, b, c]); M.push(m) },
    tri(a, b, c, m, o = {}) { const n = cross(sub(b, a), sub(c, a)), q = [a, b, c].map((p, i) => v(p, n, Array.isArray(o.s) ? o.s[i] : o.s, o.k)); B.t(...q, m); if (o.two) { const r = [a, c, b].map(p => v(p, n.map(e => -e), Array.isArray(o.s) ? o.s[0] : o.s, o.k)); B.t(...r, m) } return B },
    quad(a, b, c, d, m, o = {}) { const n = cross(sub(b, a), sub(d, a)), S_ = i => Array.isArray(o.s) ? o.s[i] : o.s, q = [a, b, c, d].map((p, i) => v(p, n, S_(i), o.k)); B.t(q[0], q[1], q[2], m); B.t(q[0], q[2], q[3], m); if (o.two) B.quad(a, d, c, b, m, { ...o, two: 0 }); return B },
    // a box; which sides (six letters of wensbt left out in o.no); o.top another material for its top; o.R a frame and o.at a place it is put to
    boxy(x0, x1, y0, y1, z0, z1, m, o = {}) { const f = o.R ? (x, y, z) => add(o.at || [0, 0, 0], [0, 1, 2].map(i => o.R[0][i] * x + o.R[1][i] * y + o.R[2][i] * z)) : (x, y, z) => add(o.at || [0, 0, 0], [x, y, z]), no = o.no || '', s = o.s || 0, lo = s - (o.dk == null ? .10 : o.dk);
      if (!no.includes('t')) B.quad(f(x0, y0, z1), f(x1, y0, z1), f(x1, y1, z1), f(x0, y1, z1), o.top == null ? m : o.top, { s: s + (o.ts || 0), k: o.tk || 0 }); if (!no.includes('b')) B.quad(f(x0, y1, z0), f(x1, y1, z0), f(x1, y0, z0), f(x0, y0, z0), m, { s: lo - .2 });
      if (!no.includes('e')) B.quad(f(x1, y0, z0), f(x1, y1, z0), f(x1, y1, z1), f(x1, y0, z1), m, { s: [lo, lo, s, s], k: o.k }); if (!no.includes('w')) B.quad(f(x0, y1, z0), f(x0, y0, z0), f(x0, y0, z1), f(x0, y1, z1), m, { s: [lo, lo, s, s], k: o.k });
      if (!no.includes('n')) B.quad(f(x1, y1, z0), f(x0, y1, z0), f(x0, y1, z1), f(x1, y1, z1), m, { s: [lo, lo, s, s], k: o.k }); if (!no.includes('s')) B.quad(f(x0, y0, z0), f(x1, y0, z0), f(x1, y0, z1), f(x0, y0, z1), m, { s: [lo, lo, s, s], k: o.k }); return B },
    // turned on a lathe round the z axis at c: L [[radius, height, shade, blend] …] from below to the top
    lathe(L, n, m, o = {}) { const c = o.c || [0, 0, 0], a0 = o.a0 || 0, a1 = o.a1 == null ? a0 + Math.PI * 2 : o.a1, full = Math.abs(a1 - a0) > 6.28, G = []; for (let i = 0; i < L.length; i++) { const p = L[Math.max(0, i - 1)], q = L[Math.min(L.length - 1, i + 1)], dz = q[1] - p[1], dr = q[0] - p[0], l = Math.hypot(dz, dr) || 1; G.push(Array.from({ length: n + 1 }, (_, j) => { const a = a0 + (a1 - a0) * (full && j === n ? 0 : j / n), x = Math.cos(a), y = Math.sin(a); return v([c[0] + x * L[i][0], c[1] + y * L[i][0], c[2] + L[i][1]], [x * dz / l, y * dz / l, -dr / l], (L[i][2] || 0) + (o.sh ? o.sh(a, i) : 0), L[i][3] || 0) })) }
      for (let i = 0; i < L.length - 1; i++) for (let j = 0; j < n; j++) { if (o.skip && o.skip(i, j)) continue; const mm = o.mt ? o.mt(i, j) : m; if (L[i][0] > .01) B.t(G[i][j], G[i][j + 1], G[i + 1][j + 1], mm); if (L[i + 1][0] > .01) B.t(G[i][j], G[i + 1][j + 1], G[i + 1][j], mm) } return B },
    // a bar from a to b, w thick
    bar(a, b, w, m, o = {}) { const d = nrm(sub(b, a)), u = nrm(Math.abs(d[2]) > .8 ? cross(d, [1, 0, 0]) : cross(d, [0, 0, 1])), q = cross(d, u), n = o.n || 4, w1 = o.w1 == null ? w : o.w1, G = [[a, w], [b, w1]].map(([p, r]) => Array.from({ length: n }, (_, j) => { const t = (j + .5) / n * Math.PI * 2, x = Math.cos(t), y = Math.sin(t), nn = add(u.map(e => e * x), q, y); return v(add(p, nn, r / 2 * (n === 4 ? 1.35 : 1)), nn, o.s || 0, o.k || 0) })); for (let j = 0; j < n; j++) { const e = (j + 1) % n; B.t(G[0][j], G[1][e], G[0][e], m); B.t(G[0][j], G[1][j], G[1][e], m) } if (!o.open) for (let j = 1; j < n - 1; j++) B.t(G[1][0], G[1][j + 1], G[1][j], m), B.t(G[0][0], G[0][j], G[0][j + 1], m); return B },
    // another part put in: moved by at, turned by the frame R, z times as big
    put(Q, at = [0, 0, 0], R = null, z = 1, mm = null) { const f = p => R ? [0, 1, 2].map(i => R[0][i] * p[0] + R[1][i] * p[1] + R[2][i] * p[2]) : p, b = P.length; Q.P.forEach((p, i) => { P.push(add(at, f(p), z)); N.push(f(Q.N[i])); Sh.push(Q.S[i]); K.push(Q.K[i]) }); Q.T.forEach((t, i) => { T.push(t.map(q => q + b)); M.push(mm == null ? Q.M[i] : mm) }); return B },
    done: () => ({ P, N, S: Sh, K, T, M }) }; return B;
}
// left for right (a right claw out of a left one)
const mirror = Q => ({ ...Q, P: Q.P.map(p => [p[0], -p[1], p[2]]), N: Q.N.map(p => [p[0], -p[1], p[2]]), T: Q.T.map(t => [t[0], t[2], t[1]]) });
// for the json: places in 1/U px
const pack = (Q, U = 64) => { const b = (A, a) => Buffer.from(A.from(a).buffer).toString('base64'); return { n: Q.P.length, m: Q.T.length, u: U, P: b(Int16Array, Q.P.flat().map(v => Math.round(v * U))), N: b(Int8Array, Q.N.flat().map(v => Math.round(v * 127))), S: b(Int8Array, Q.S.map(v => Math.round(v * 127))), K: b(Uint8Array, Q.K.map(v => Math.round(v * 100))), T: b(Uint16Array, Q.T.flat()), M: b(Uint8Array, Q.M) } };
module.exports = { cap, run, ell, box, cone, cyl, tor, prism, fun, move, flip, field, HIT, make, builder, mirror, pack, frame, noise3, rough, hs, add, sub, len, nrm, cross, dot, cl, mix };
