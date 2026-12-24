// tools/gen/bosses/sculpt.js — a figure modelled from simple solids (balls, eggs, tapered limbs, thin plates) and painted as pixel art, for stand-in creatures whose real sheets are not drawn yet
// (plain Node, no packages). Used by gill.js; a new creature brings its own solids, colours and poses.
// (prep, field, HIT: the softly joined solids by themselves, a distance at a point, for gill-sea.js, which makes a mesh of them)
//   paint(parts, { yaw, pitch, w, h, ax, ay, mats, light, line }) → { px: Uint8Array of colour numbers (0 = clear), z: how near each pixel is, part: which part it is of }
// Space: f forward, l to the figure's left, z up, in pixels of the finished picture. yaw 0 looks east, 90 south (at us), as the game's angles. The view is level with no perspective, looking down
// by pitch degrees.
// A part: { t: 'cap', a, b, ra, rb } a limb from a to b; { t: 'ell', c, r, m } an egg (m: its three axes, rows, or none); { t: 'tri', a, b, c, th } a thin plate; g: its group (parts of one group
// run into each other softly by k px, groups meet hard); m: its material; u: a number the material may use; no: it casts no line round itself.
// A material: { ramp: [dark … light, colour numbers], tex(hit) → how much lighter or darker (−1 … 1), pick(hit) → another ramp, flat: 1 not lit }
'use strict';
const D = Math.PI / 180, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, t) => a + (b - a) * t, lerp = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)], cl = (v, a, b) => v < a ? a : v > b ? b : v;
// the distance from p to a part's skin
function dist(P, x, y, z) {
  if (P.t === 0) { const a = P.a, bx = P.bx, by = P.by, bz = P.bz, px = x - a[0], py = y - a[1], pz = z - a[2]; let t = (px * bx + py * by + pz * bz) * P.il; t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = px - bx * t, dy = py - by * t, dz = pz - bz * t; P.ht = t; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (P.ra + (P.rb - P.ra) * t); }
  if (P.t === 1) { let px = x - P.c[0], py = y - P.c[1], pz = z - P.c[2]; const M = P.mm; if (M) { const a = M[0][0] * px + M[0][1] * py + M[0][2] * pz, b = M[1][0] * px + M[1][1] * py + M[1][2] * pz, c = M[2][0] * px + M[2][1] * py + M[2][2] * pz; px = a; py = b; pz = c; } const r = P.r, ax = px / r[0], ay = py / r[1], az = pz / r[2], k0 = Math.sqrt(ax * ax + ay * ay + az * az), bx = ax / r[0], by = ay / r[1], bz = az / r[2], k1 = Math.sqrt(bx * bx + by * by + bz * bz); return k1 < 1e-9 ? -Math.min(r[0], r[1], r[2]) : k0 * (k0 - 1) / k1; }
  // a triangle, a little thick
  const a = P.a, b = P.b, c = P.c, pa = [x - a[0], y - a[1], z - a[2]], pb = [x - b[0], y - b[1], z - b[2]], pc = [x - c[0], y - c[1], z - c[2]], ba = P.ba, cb = P.cb, ac = P.ac, n = P.n, s = Math.sign(dot(P.n1, pa)) + Math.sign(dot(P.n2, pb)) + Math.sign(dot(P.n3, pc));
  if (s < 2) { const e = (v, p) => { const t = cl(dot(v, p) / P_len2(v), 0, 1), q = [v[0] * t - p[0], v[1] * t - p[1], v[2] * t - p[2]]; return dot(q, q); }; return Math.sqrt(Math.min(e(ba, pa), e(cb, pb), e(ac, pc))) - P.th; }
  return Math.abs(dot(n, pa)) - P.th;
}
const P_len2 = v => v[0] * v[0] + v[1] * v[1] + v[2] * v[2] || 1e-9;
function prep(p) {
  const P = Object.assign({}, p, { t: p.t === 'cap' ? 0 : p.t === 'ell' ? 1 : 2, k: p.k == null ? 5 : p.k, g: p.g || 0 });
  if (P.t === 0) { P.bx = P.b[0] - P.a[0]; P.by = P.b[1] - P.a[1]; P.bz = P.b[2] - P.a[2]; P.il = 1 / Math.max(1e-6, P.bx * P.bx + P.by * P.by + P.bz * P.bz); P.bc = lerp(P.a, P.b, .5); P.br = len(sub(P.b, P.a)) / 2 + Math.max(P.ra, P.rb); }
  else if (P.t === 1) { P.bc = P.c; P.br = Math.max(...P.r); P.mm = P.ax || null; }
  else { P.ba = sub(P.b, P.a); P.cb = sub(P.c, P.b); P.ac = sub(P.a, P.c); P.n = nrm(cross(P.ba, P.ac)); P.n1 = cross(P.ba, P.n); P.n2 = cross(P.cb, P.n); P.n3 = cross(P.ac, P.n); if (dot(P.n1, sub(P.c, P.a)) < 0) { P.n1 = P.n1.map(v => -v); P.n2 = P.n2.map(v => -v); P.n3 = P.n3.map(v => -v); } P.th = P.th || 1; P.bc = [0, 1, 2].map(i => (P.a[i] + P.b[i] + P.c[i]) / 3); P.br = Math.max(...[P.a, P.b, P.c].map(q => len(sub(q, P.bc)))) + P.th; }
  return P;
}
// the whole figure at a point: the softly joined distance of each group, the nearest group wins; HIT keeps the nearest part
const HIT = { P: null, d: 0 };
function field(L, x, y, z) {
  let best = 1e9, bp = null, g = -1, gd = 1e9, gn = 1e9, gp = null;
  for (let i = 0; i < L.length; i++) { const P = L[i]; if (P.g !== g) { if (gd < best) { best = gd; bp = gp; } g = P.g; gd = 1e9; gn = 1e9; gp = null; }
    const d = dist(P, x, y, z); if (d < gn) { gn = d; gp = P; } if (gd > 1e8) gd = d; else { const k = P.k, h = k > 0 ? Math.max(k - Math.abs(gd - d), 0) / k : 0; gd = Math.min(gd, d) - h * h * k * .25; } }
  if (gd < best) { best = gd; bp = gp; }
  HIT.P = bp; HIT.d = best; return best;
}
function paint(parts, o) {
  const w = o.w, h = o.h, n = w * h, px = new Uint8Array(n), zb = new Float32Array(n).fill(-1e9), pt = new Int16Array(n).fill(-1), L = parts.map(prep).sort((a, b) => a.g - b.g); L.forEach((P, i) => { P.i = i; });
  const cy = Math.cos(o.yaw * D), sy = Math.sin(o.yaw * D), cp = Math.cos(o.pitch * D), sp = Math.sin(o.pitch * D);
  // the ground's axes: X east, Y south, Z up; the figure's: forward (cy, sy), left (sy, −cy)
  const body = v => [v[0] * cy + v[1] * sy, v[0] * sy - v[1] * cy, v[2]], R = body([1, 0, 0]), U = body([0, -sp, cp]), V = body([0, -cp, -sp]), Li = nrm(body(o.light || [-.5, .55, .85]));   // R, U: the picture's right and up; V: into the picture
  const scr = p => [dot(p, R), dot(p, U), -dot(p, V)];   // right, up, toward us
  for (const P of L) P.sc = scr(P.bc);
  const T = 8, tw = Math.ceil(w / T), th = Math.ceil(h / T), tiles = [];
  for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) { const x = (i + .5) * T - o.ax, y = o.ay - (j + .5) * T, r = T * .75 + 7; tiles.push(L.filter(P => Math.hypot(P.sc[0] - x, P.sc[1] - y) < P.br + r)); }
  const at = (x, y, z) => [R[0] * x + U[0] * y - V[0] * z, R[1] * x + U[1] * y - V[1] * z, R[2] * x + U[2] * y - V[2] * z], nor = (Q, p) => { const e = .6, a = field(Q, p[0] + e, p[1] - e, p[2] - e), b = field(Q, p[0] - e, p[1] - e, p[2] + e), c = field(Q, p[0] - e, p[1] + e, p[2] - e), d = field(Q, p[0] + e, p[1] + e, p[2] + e); return nrm([a - b - c + d, -a - b + c + d, -a + b - c + d]); };
  const hits = new Array(n);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const Q = tiles[(j / T | 0) * tw + (i / T | 0)]; if (!Q.length) continue; const x = i + .5 - o.ax, y = o.ay - j - .5; let z = -1e9, z0 = 1e9; for (const P of Q) { z = Math.max(z, P.sc[2] + P.br + 2); z0 = Math.min(z0, P.sc[2] - P.br - 2); }
    let p = null, d = 0, k = 0; for (; k < 90 && z > z0; k++) { p = at(x, y, z); d = field(Q, p[0], p[1], p[2]); if (d < .12) break; z -= Math.max(.25, d * .86); } if (d >= .3) continue;
    const P = HIT.P; field(Q, p[0], p[1], p[2]); hits[j * w + i] = { p, z, P, Q, n: nor(Q, p) }; zb[j * w + i] = z; pt[j * w + i] = P.i;
  }
  // light: the key light with its shade, the sky from above, the dark where parts meet
  for (let q = 0; q < n; q++) { const H = hits[q]; if (!H) continue; const { p, P, Q, n: N } = H, M = o.mats[P.m]; H.part = P; H.x = q % w; H.y = q / w | 0; H.L = Li;
    if (M.flat) { px[q] = M.ramp[0]; if (M.pick) { const r = M.pick(H); if (r != null) px[q] = Array.isArray(r) ? r[0] : r; } continue; }
    let s = 1; { let t = 3; for (let k = 0; k < 14 && t < 60; k++) { const d = field(L, p[0] + N[0] * 1.5 + Li[0] * t, p[1] + N[1] * 1.5 + Li[1] * t, p[2] + N[2] * 1.5 + Li[2] * t); if (d < .3) { s = 0; break; } s = Math.min(s, d * 7 / t); t += Math.max(2, d); } s = cl(s, 0, 1); }
    let ao = 0; for (const [e, k] of [[3, .5], [7, .3], [13, .2]]) ao += Math.max(0, (e - field(Q, p[0] + N[0] * e, p[1] + N[1] * e, p[2] + N[2] * e)) / e) * k;
    const kd = Math.max(0, dot(N, Li)), up = N[2] * .5 + .5, rim = Math.pow(1 - Math.max(0, -dot(N, V)), 3); let l = .10 + .62 * kd * (.28 + .72 * s) + .24 * up + .1 * rim * up - .42 * ao;
    if (M.tex) l += M.tex(H, l); const rp = M.pick ? M.pick(H) || M.ramp : M.ramp; px[q] = rp[cl(Math.floor(l * rp.length * (M.gain || 1.06)), 0, rp.length - 1)]; }
  // lines where one part stands before another: the one behind goes dark along the edge
  if (o.line) { const cp_ = px.slice(); for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const q = j * w + i, H = hits[q]; if (!H || H.P.no) continue; let k = 0; for (const e of [q - 1, q + 1, q - w, q + w]) if (hits[e] && zb[e] - zb[q] > (o.gap || 6) && !hits[e].P.no) k = 1; if (k) cp_[q] = o.mats[H.P.m].dk || o.line; } px.set(cp_); }
  return { px, z: zb, part: pt, w, h, scr, L };
}
module.exports = { paint, prep, field, HIT, D, dot, sub, add, len, nrm, cross, mix, lerp, cl };
