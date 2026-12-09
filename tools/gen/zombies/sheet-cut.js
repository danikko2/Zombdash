#!/usr/bin/env node
// Cuts a sheet of several outfits (side-by-side columns of 8 directions, as ChatGPT sometimes returns them) into one
// transparent PNG per column, ready for from-atlas.js. The flat background is taken away from the sheet's edges inward
// (so dark outlines and dark clothes inside a figure stay), and the columns are found by the gaps between figures.
//   node tools/gen/zombies/sheet-cut.js SHEET.png OUT_PREFIX [--tol 16] [--grey 60] [--scale K] [--names a,b,c]
// --scale K: resize each column (nearest) so the art's pixel becomes a whole number of image pixels (from-atlas needs it):
// K = wanted px / measured px, e.g. 4 / 3.34
// Writes OUT_PREFIX + name + '_raw.png' for each column (names default to 1, 2, 3...). Takes PNG: convert a JPEG first.
const PNG = require('../../lib/png');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d };
const [SRC, PRE] = process.argv.slice(2), TOL = +arg('tol', 16), NAMES = (arg('names', '') || '').split(',').filter(Boolean);
if (!SRC || !PRE) { console.error('usage: sheet-cut.js SHEET.png OUT_PREFIX [--tol 16] [--names a,b,c]'); process.exit(1) }
const im = PNG.read(SRC), { w, h, d } = im;
// the background: the most common colour along the top row
const cnt = {}; for (let x = 0; x < w; x++) { const i = x * 4, k = d[i] + ',' + d[i + 1] + ',' + d[i + 2]; cnt[k] = (cnt[k] || 0) + 1 }
const bg = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0].split(',').map(Number);
// background: close to its colour; or (--grey, for JPEG fringes) a grey a little darker or lighter than it, with no colour
// in it, so blends between the background and a black outline go too, but dark coloured clothes stay
const GREY = +arg('grey', 0), near = i => { const df = Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]);
  if (df <= TOL) return true; if (!GREY || df > GREY) return false; return Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) <= 10 };
// flood from every edge pixel through background-coloured pixels
const seen = new Uint8Array(w * h), st = [];
for (let x = 0; x < w; x++) st.push(x, (h - 1) * w + x); for (let y = 0; y < h; y++) st.push(y * w, y * w + w - 1);
while (st.length) { const p = st.pop(); if (seen[p] || !near(p * 4)) continue; seen[p] = 1; d[p * 4 + 3] = 0; const x = p % w;
  if (x > 0) st.push(p - 1); if (x < w - 1) st.push(p + 1); if (p >= w) st.push(p - w); if (p < w * (h - 1)) st.push(p + w) }
// columns: runs of x with any figure pixel
const runs = []; let s0 = -1; for (let x = 0; x <= w; x++) { let on = false; if (x < w) for (let y = 0; y < h; y++) if (d[(y * w + x) * 4 + 3]) { on = true; break }
  if (on && s0 < 0) s0 = x; if (!on && s0 >= 0) { if (x - s0 > 8) runs.push([s0, x]); s0 = -1 } }
runs.forEach(([a, b], k) => { const pad = 6, x0 = Math.max(0, a - pad), cw = Math.min(w, b + pad) - x0, out = PNG.crop(im, x0, 0, cw, h), f = PRE + (NAMES[k] || String(k + 1)) + '_raw.png';
  const SC = +arg('scale', 1), o2 = SC == 1 ? out : (() => { const W2 = Math.round(out.w * SC), H2 = Math.round(out.h * SC), r = PNG.blank(W2, H2);
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { const sx = Math.min(out.w - 1, Math.floor(x / SC)), sy = Math.min(out.h - 1, Math.floor(y / SC)), i = (sy * out.w + sx) * 4, j = (y * W2 + x) * 4; for (let c = 0; c < 4; c++) r.d[j + c] = out.d[i + c] } return r })();
  PNG.write(f, o2); console.log('wrote', f, o2.w + 'x' + o2.h) });
console.log('background', bg.join(','), '·', runs.length, 'columns');
