#!/usr/bin/env node
// Survivor select portraits: brings the owner's portrait art to game size.
//   node tools/gen/portraits/make.js            every portrait in tools/gen/portraits/src/
//   node tools/gen/portraits/make.js dave tim   only those
// A source is the picture as it came (any size, PNG): tools/gen/portraits/src/<name>.png, where <name> is the survivor's
// name in small letters with nothing else (dave, themayor, officerray, drwatts). The game picks a portrait up by that
// name (ui/roster.js rsId); a survivor without one keeps its old sprite in a matching frame.
// What it does: cuts away the black around the frame, shrinks the picture to 384 px wide (area average, so nothing is
// stretched: the frame keeps its own shape) and saves it with a 160-colour palette, about 60 KB instead of 1.5 MB.
// Output: src/assets/portraits/<name>.png (embedded by the build, {{assetdir:portraits}}). Then: node tools/build.js
const fs = require('fs'), path = require('path'), PNG = require('../../lib/png');
const ROOT = path.join(__dirname, '..', '..', '..'), SRC = path.join(__dirname, 'src'), OUT = path.join(ROOT, 'src', 'assets', 'portraits');
const W = 384, COLS = 160, DARK = 60;
const want = process.argv.slice(2).filter(a => !a.startsWith('-'));
const names = fs.readdirSync(SRC).filter(f => /\.png$/i.test(f)).map(f => f.replace(/\.png$/i, '')).filter(n => !want.length || want.includes(n)).sort();
if (!names.length) { console.log('no portraits found in ' + path.relative(ROOT, SRC) + (want.length ? ' named ' + want.join(', ') : '')); process.exit(1) }
fs.mkdirSync(OUT, { recursive: true });

// the frame's box: everything brighter than the black around it
function box(im) {
  let x0 = im.w, y0 = im.h, x1 = -1, y1 = -1;
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) { const i = (y * im.w + x) * 4; if (im.d[i + 3] > 128 && Math.max(im.d[i], im.d[i + 1], im.d[i + 2]) > DARK) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y } }
  return [x0, y0, x1 + 1, y1 + 1];
}
// area-average shrink of the box [x0,y0,x1,y1) to w x h (see-through pixels count as black: the portraits are opaque)
function shrink(im, [x0, y0, x1, y1], w, h) {
  const out = new Float64Array(w * h * 3), kx = (x1 - x0) / w, ky = (y1 - y0) / h;
  for (let y = 0; y < h; y++) { const sy0 = y0 + y * ky, sy1 = sy0 + ky;
    for (let x = 0; x < w; x++) { const sx0 = x0 + x * kx, sx1 = sx0 + kx; let r = 0, g = 0, b = 0, n = 0;
      for (let yy = Math.floor(sy0); yy < Math.ceil(sy1); yy++) { const wy = Math.min(yy + 1, sy1) - Math.max(yy, sy0); if (wy <= 0) continue;
        for (let xx = Math.floor(sx0); xx < Math.ceil(sx1); xx++) { const wx = Math.min(xx + 1, sx1) - Math.max(xx, sx0); if (wx <= 0) continue;
          const i = (yy * im.w + xx) * 4, a = im.d[i + 3] / 255, k = wx * wy; r += im.d[i] * a * k; g += im.d[i + 1] * a * k; b += im.d[i + 2] * a * k; n += k } }
      const o = (y * w + x) * 3; out[o] = r / n; out[o + 1] = g / n; out[o + 2] = b / n } }
  return out;
}
// median cut: the n colours that stand for the picture best, and each pixel's nearest one
function quantise(rgb, n) {
  const cnt = new Map(), px = rgb.length / 3, key = new Int32Array(px);
  for (let i = 0; i < px; i++) { const k = (Math.round(rgb[i * 3]) << 16) | (Math.round(rgb[i * 3 + 1]) << 8) | Math.round(rgb[i * 3 + 2]); key[i] = k; cnt.set(k, (cnt.get(k) || 0) + 1) }
  const cols = [...cnt].map(([k, c]) => [k >> 16, (k >> 8) & 255, k & 255, c]);
  const span = B => { let best = 0, ch = 0; for (let c = 0; c < 3; c++) { let lo = 255, hi = 0; for (const q of B) { if (q[c] < lo) lo = q[c]; if (q[c] > hi) hi = q[c] } if (hi - lo > best) { best = hi - lo; ch = c } } return [best, ch] };
  let boxes = [{ B: cols, s: span(cols) }];
  while (boxes.length < n) {
    // split the box whose widest colour range times its weight is biggest
    let bi = -1, bv = 0; boxes.forEach((b, i) => { if (b.B.length < 2) return; const wt = b.B.reduce((a, q) => a + q[3], 0), v = b.s[0] * Math.sqrt(wt); if (v > bv) { bv = v; bi = i } });
    if (bi < 0) break; const b = boxes[bi], ch = b.s[1]; b.B.sort((p, q) => p[ch] - q[ch]);
    const tot = b.B.reduce((a, q) => a + q[3], 0); let acc = 0, cut = 1; for (let i = 0; i < b.B.length - 1; i++) { acc += b.B[i][3]; if (acc >= tot / 2) { cut = i + 1; break } }
    const A = b.B.slice(0, cut), C = b.B.slice(cut); boxes.splice(bi, 1, { B: A, s: span(A) }, { B: C, s: span(C) });
  }
  const pal = boxes.map(b => { let r = 0, g = 0, bl = 0, t = 0; for (const q of b.B) { r += q[0] * q[3]; g += q[1] * q[3]; bl += q[2] * q[3]; t += q[3] } return [Math.round(r / t), Math.round(g / t), Math.round(bl / t)] });
  const near = new Map(), idx = new Uint8Array(px);
  for (let i = 0; i < px; i++) { const k = key[i]; let j = near.get(k);
    if (j == null) { const r = k >> 16, g = (k >> 8) & 255, b = k & 255; let bd = 1e9; j = 0; for (let p = 0; p < pal.length; p++) { const d = (pal[p][0] - r) ** 2 + (pal[p][1] - g) ** 2 + (pal[p][2] - b) ** 2; if (d < bd) { bd = d; j = p } } near.set(k, j) }
    idx[i] = j }
  return { pal: pal.flat(), idx };
}
for (const n of names) {
  const im = PNG.read(path.join(SRC, n + '.png')), b = box(im), bw = b[2] - b[0], bh = b[3] - b[1];
  if (bw < 64 || bh < 64) { console.log(n + ': no frame found (the picture looks empty)'); process.exitCode = 1; continue }
  const h = Math.round(W * bh / bw), q = quantise(shrink(im, b, W, h), COLS), file = path.join(OUT, n + '.png');
  fs.writeFileSync(file, PNG.encodeIndexed(W, h, q.pal, q.idx));
  console.log(n + ': ' + im.w + 'x' + im.h + ', frame ' + bw + 'x' + bh + ' → ' + W + 'x' + h + ', ' + Math.round(fs.statSync(file).size / 1024) + ' KB');
}
