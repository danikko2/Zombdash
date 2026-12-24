#!/usr/bin/env node
// Kirk as the last boss (bosses/kirk*.js): src/assets/bosses/kirk.png and kirk.json, both from the owner's own sheets: his flying sheet
// (tools/gen/survivors/src/kirk_fly_raw.png, 9 x 8 frames with arms: standing, a leap with dust, rising, hanging in the air, tipping into flight, flight with the fist out, slowing,
// coming down, landing with dust) and his walking atlas (kirk_atlas_raw.png, 10 x 8, no arms: the game draws the arms that swing the mace). Both on black.
//   node tools/gen/bosses/kirk.js [--preview out.png] [--tall 80] [--dry]
// A figure is cut out of the black, brought down to TALL px for a standing Kirk (each pixel the mean of its footprint, lightly sharpened), all frames share one palette, and get a dark line round
// them. kirk.json: {tall, F: {name: [x, y, w, h, ax, ay, fists…]}} ax, ay = his feet's middle in the frame (in the air: under his middle, as far down as his feet are when he stands);
// fists (flying frames): x, y of the one in front, then of the other.
'use strict';
const fs = require('fs'), path = require('path'), PNG = require('../../lib/png');
const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d }, TALL = +arg('tall', 80), SRC = path.join(__dirname, '../survivors/src'), OUT = path.join(__dirname, '../../../src/assets/bosses');
const DARK = .84, PAL = 60;
// ---------- the figures on a sheet, row by row ----------
function cut(im, rows, cols) {
  const { w, h, d } = im, ink = new Uint8Array(w * h);
  // the black round them: joined to the sheet's edge (his tunic is nearly black, so only what is as black as the sheet)
  { const bg = new Uint8Array(w * h), Q = [], put = (x, y) => { const i = y * w + x; if (x < 0 || y < 0 || x >= w || y >= h || bg[i]) return; const j = i * 4; if (Math.max(d[j], d[j + 1], d[j + 2]) > 7) return; bg[i] = 1; Q.push(i); };
    for (let x = 0; x < w; x++) { put(x, 0); put(x, h - 1); } for (let y = 0; y < h; y++) { put(0, y); put(w - 1, y); } while (Q.length) { const i = Q.pop(), x = i % w, y = (i - x) / w; put(x + 1, y); put(x - 1, y); put(x, y + 1); put(x, y - 1); }
    for (let i = 0; i < w * h; i++) ink[i] = bg[i] ? 0 : 1; }
  // every patch of colour on its own: the big ones are the figures, small ones (stones flying up under his feet) belong to the nearest, specks go
  const own = new Int32Array(w * h).fill(-1), B = []; for (let s = 0; s < w * h; s++) { if (!ink[s] || own[s] >= 0) continue; const L = [s], n = B.length; own[s] = n; let x0 = w, y0 = h, x1 = 0, y1 = 0; for (let k = 0; k < L.length; k++) { const i = L[k], x = i % w, y = (i - x) / w; x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy, q = Y * w + X; if (X >= 0 && Y >= 0 && X < w && Y < h && ink[q] && own[q] < 0) { own[q] = n; L.push(q); } } } B.push({ n: L.length, L, x0, y0, x1, y1 }); }
  const big = B.filter(b => b.n > 2400); if (big.length != rows * cols) throw new Error('figures found: ' + big.length + ' of ' + rows * cols);
  for (const b of B) { if (big.includes(b)) continue; if (b.n < 50) { for (const i of b.L) ink[i] = 0; continue; } const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, d = g => Math.hypot(Math.max(0, g.x0 - cx, cx - g.x1), Math.max(0, g.y0 - cy, cy - g.y1) * 1.6), g = big.slice().sort((p, q) => d(p) - d(q))[0]; if (d(g) > 60) { for (const i of b.L) ink[i] = 0; continue; } g.L.push(...b.L); (g.add || (g.add = [])).push(b); }
  for (const g of big) for (const b of g.add || []) { g.x0 = Math.min(g.x0, b.x0); g.x1 = Math.max(g.x1, b.x1); g.y0 = Math.min(g.y0, b.y0); g.y1 = Math.max(g.y1, b.y1); }
  big.sort((p, q) => p.y0 + p.y1 - q.y0 - q.y1); return Array.from({ length: rows }, (_, r) => big.slice(r * cols, (r + 1) * cols).sort((p, q) => p.x0 + p.x1 - q.x0 - q.x1).map(g => { const me = new Uint8Array(w * h); for (const i of g.L) me[i] = 1; // (the black between his locks and round his head: there nothing of him is black)
    const Y = g.y0 + (g.y1 - g.y0) * .42, Q = []; for (let y = g.y0; y < Y; y++) for (let x = g.x0; x < g.x1; x++) { const i = y * w + x; if (me[i] && Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) < 34 && [i - 1, i + 1, i - w, i + w].some(q => q < 0 || !me[q])) Q.push(i); }
    while (Q.length) { const i = Q.pop(); if (!me[i]) continue; me[i] = 0; const y = i / w | 0; for (const q of [i - 1, i + 1, i - w, i + w]) if (q >= 0 && me[q] && (q / w | 0) < Y && Math.max(d[q * 4], d[q * 4 + 1], d[q * 4 + 2]) < 34) Q.push(q); void y; }
    return { im, ink: me, x0: g.x0, x1: g.x1, y0: g.y0, y1: g.y1 }; }));
}
// where his fists are: patches of skin that are not his face (the largest); a fist held right out is the end of him
function fists(f, out) {
  const { im, ink } = f, W = im.w, d = im.d, on = (x, y) => { const j = (y * W + x) * 4, r = d[j], g = d[j + 1], b = d[j + 2]; return ink[y * W + x] && r > 128 && g > r * .46 && g < r * .8 && b > r * .26 && b < r * .64; }, seen = new Set(), L = [];
  for (let y = f.y0; y < f.y1; y++) for (let x = f.x0; x < f.x1; x++) { const k = y * W + x; if (seen.has(k) || !on(x, y)) continue; const Q = [[x, y]]; seen.add(k); let sx = 0, sy = 0; for (let i = 0; i < Q.length; i++) { const [a, b] = Q[i]; sx += a; sy += b; for (const [p, q] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (p >= f.x0 && p < f.x1 && q >= f.y0 && q < f.y1 && !seen.has(q * W + p) && on(p, q)) { seen.add(q * W + p); Q.push([p, q]); } } if (Q.length > 40) L.push({ n: Q.length, x: sx / Q.length, y: sy / Q.length }); }
  const face = L.slice().sort((a, b) => b.n - a.n).find(q => q.y < (f.y0 + f.y1) / 2) || L[0], P = L.filter(q => q !== face && q.y > (face ? face.y : f.y0) + 24 && q.y < f.y0 + (f.y1 - f.y0) * .84).sort((a, b) => b.n - a.n).slice(0, 2).sort((a, b) => b.x - a.x);
  if (out) { let sy = 0, n = 0; for (let y = f.y0; y < f.y1; y++) for (let x = f.x1 - 15; x < f.x1; x++) if (ink[y * W + x]) { sy += y; n++; } const e = { x: f.x1 - 8, y: sy / n }; return [e, ...P.filter(q => q.x < e.x - 24).slice(0, 1)]; } return P;
}
// ---------- one figure, smaller ----------
function small(f, k) {
  const { im, ink } = f, W = im.w, w = Math.ceil((f.x1 - f.x0) * k) + 4, h = Math.ceil((f.y1 - f.y0) * k) + 4, o = PNG.blank(w, h), F = new Float32Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X0 = f.x0 + (x - 2) / k, X1 = X0 + 1 / k, Y0 = f.y1 - (h - 2 - y) / k, Y1 = Y0 + 1 / k; let r = 0, g = 0, b = 0, a = 0, n = 0; for (let v = Math.floor(Y0); v < Y1; v++) for (let u = Math.floor(X0); u < X1; u++) { const c = Math.max(0, Math.min(u + 1, X1) - Math.max(u, X0)) * Math.max(0, Math.min(v + 1, Y1) - Math.max(v, Y0)); if (c <= 0) continue; n += c; if (u < f.x0 || v < f.y0 || u >= f.x1 || v >= f.y1 || !ink[v * W + u]) continue; const j = (v * W + u) * 4; r += im.d[j] * c; g += im.d[j + 1] * c; b += im.d[j + 2] * c; a += c; }
    const i = (y * w + x) * 4; if (a / n > .46) { F[i] = r / a; F[i + 1] = g / a; F[i + 2] = b / a; F[i + 3] = 1; } }
  // a little sharper (what averaging took away), then his own darkness
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (!F[i + 3]) continue; for (let c = 0; c < 3; c++) { let s = 0, n = 0; for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + p, Y = y + q; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = (Y * w + X) * 4; if (F[j + 3]) { s += F[j + c]; n++; } } const v = F[i + c]; o.d[i + c] = Math.max(0, Math.min(255, (n ? v + (v - s / n) * .55 : v) * DARK)); } o.d[i + 3] = 255; }
  return { o, w, h };
}
function palette(L, n) {
  const P = []; for (const o of L) for (let i = 0; i < o.d.length; i += 4 * 3) if (o.d[i + 3]) P.push([o.d[i], o.d[i + 1], o.d[i + 2]]); let C = []; const S = P.slice().sort((a, b) => (a[0] * 3 + a[1] * 6 + a[2]) - (b[0] * 3 + b[1] * 6 + b[2])); for (let i = 0; i < n; i++) C.push(S[Math.floor((i + .5) / n * S.length)].slice());
  const D = (a, b) => (a[0] - b[0]) ** 2 * .9 + (a[1] - b[1]) ** 2 * 1.3 + (a[2] - b[2]) ** 2 * .8, near = p => { let k = 0, m = 1e9; for (let i = 0; i < C.length; i++) { const q = D(p, C[i]); if (q < m) { m = q; k = i; } } return k; };
  for (let t = 0; t < 14; t++) { const T = C.map(() => [0, 0, 0, 0]); for (const p of P) { const k = near(p), q = T[k]; q[0] += p[0]; q[1] += p[1]; q[2] += p[2]; q[3]++; } C = C.map((c, i) => T[i][3] ? [T[i][0] / T[i][3], T[i][1] / T[i][3], T[i][2] / T[i][3]] : c); } return { C: C.map(c => c.map(Math.round)), near };
}
// ---------- what is taken from the sheets ----------
const fly = cut(PNG.read(path.join(SRC, 'kirk_fly_raw.png')), 8, 9), walk = cut(PNG.read(path.join(SRC, 'kirk_atlas_raw.png')), 8, 10);
const st = fly[7][0], K = TALL / (st.y1 - st.y0), sw = walk[0][0], K2 = TALL / (sw.y1 - sw.y0), L = [];
const take = (n, f, k, o = {}) => { const s = small(f, k); L.push(Object.assign({ n, f, k, s }, o)); };
fly[0].forEach((f, i) => take('up' + i, f, K, { fist: 1, gr: i < 5 ? 1 : 0 })); [0, 2, 4, 6, 8].forEach((c, i) => take('hang' + i, fly[1][c], K, { fist: 1 })); [3, 4, 5, 6, 7, 8].forEach((c, i) => take('tip' + i, fly[2][c], K, { fist: 1, out: i > 4 ? 1 : 0 })); [0, 2, 4, 6, 8].forEach((c, i) => take('fly' + i, fly[3][c], K, { fist: 1, out: 1 }));
[2, 3, 4, 6, 8].forEach((c, i) => take('slow' + i, fly[4][c], K, { fist: 1 })); fly[6].forEach((f, i) => take('down' + i, f, K, { fist: 1, gr: i > 5 ? 1 : 0 })); [0, 3, 6].forEach((c, i) => take('stand' + i, fly[7][c], K, { fist: 1, gr: 1 }));
// (armless: front, front-right, right, back-right, back; the left ones are these mirrored)
['s', 'se', 'e', 'ne', 'n'].forEach((d, r) => walk[r].forEach((f, i) => take('w' + d + i, f, K2, { gr: 1 })));
const { C, near } = palette(L.map(e => e.s.o), PAL);
for (const e of L) { const { o, w, h } = e.s, d = o.d; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const c = C[near([d[i], d[i + 1], d[i + 2]])]; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; }
  const E = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (d[(y * w + x) * 4 + 3]) continue; for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + p, Y = y + q; if (X >= 0 && Y >= 0 && X < w && Y < h && d[(Y * w + X) * 4 + 3] === 255) { E.push((y * w + x) * 4); break; } } } for (const i of E) { d[i] = 20; d[i + 1] = 13; d[i + 2] = 16; d[i + 3] = 254; } }
// ---------- one sheet, packed by height ----------
const SW = 1024; { const S = L.slice().sort((a, b) => b.s.h - a.s.h); let x = 0, y = 0, rh = 0; for (const e of S) { if (x + e.s.w > SW) { x = 0; y += rh + 1; rh = 0; } e.px = x; e.py = y; x += e.s.w + 1; rh = Math.max(rh, e.s.h); } L.H = y + rh; }
// (a fist the search does not find, seen by eye)
const MISS = { up1: [48, 60], tip2: [69, 48], slow1: [68, 43], tip4: [75, 40], slow0: [67, 36] };
const out = PNG.blank(SW, L.H), J = { tall: TALL, F: {} }, R1 = v => Math.round(v * 10) / 10;
for (const e of L) { PNG.paste(out, e.s.o, e.px, e.py); const { f, k, s } = e, bm = (() => { let sx = 0, n = 0; const { im, ink } = f; for (let y = f.y0; y < f.y1; y++) for (let x = f.x0; x < f.x1; x++) if (ink[y * im.w + x]) { sx += x; n++; } return sx / n; })();
  const ax = 2 + (bm - f.x0) * k, foot = e.gr ? s.h - 2 : null, ay = foot != null ? foot : s.h - 2 + 2; const q = [e.px, e.py, s.w, s.h, R1(ax), R1(ay)]; if (e.fist) { const Z = fists(f, e.out).map(z => [R1(2 + (z.x - f.x0) * k), R1(s.h - 2 - (f.y1 - z.y) * k)]); if (Z.length == 1 && Z[0][0] < ax + 12) Z.unshift(MISS[e.n] || (console.log('one fist missing: ' + e.n), Z[0])); q.push(...Z.flat()); } J.F[e.n] = q; }
if (!A.includes('--dry')) { const P = new Map(), pal = [0, 0, 0], idx = new Uint8Array(out.w * out.h); for (let i = 0; i < idx.length; i++) { if (!out.d[i * 4 + 3]) continue; const c = out.d[i * 4] << 16 | out.d[i * 4 + 1] << 8 | out.d[i * 4 + 2]; let n = P.get(c); if (n === undefined) { n = P.size + 1; P.set(c, n); pal.push(c >> 16, c >> 8 & 255, c & 255); } idx[i] = n; } fs.writeFileSync(path.join(OUT, 'kirk.png'), PNG.encodeIndexed(out.w, out.h, pal, idx, [0])); fs.writeFileSync(path.join(OUT, 'kirk.json'), JSON.stringify(J)); }
console.log(L.length + ' frames, ' + out.w + ' x ' + out.h + (A.includes('--dry') ? '' : ', ' + fs.statSync(path.join(OUT, 'kirk.png')).size + ' bytes'));
if (arg('preview')) { const p = PNG.blank(out.w, out.h); for (let i = 0; i < p.d.length; i += 4) { const a = out.d[i + 3] ? 1 : 0; p.d[i] = a ? out.d[i] : 96; p.d[i + 1] = a ? out.d[i + 1] : 132; p.d[i + 2] = a ? out.d[i + 2] : 96; p.d[i + 3] = 255; }
  for (const n in J.F) { const q = J.F[n]; const dot = (x, y, c) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const i = ((Math.round(q[1] + y) + b) * p.w + Math.round(q[0] + x) + a) * 4; if (i >= 0 && i < p.d.length) p.d.set([...c, 255], i); } }; dot(q[4], q[5], [255, 0, 255]); if (q.length > 7) dot(q[6], q[7], [0, 255, 255]); if (q.length > 9) dot(q[8], q[9], [0, 120, 255]); } PNG.write(arg('preview'), PNG.scale(p, 2)); }
