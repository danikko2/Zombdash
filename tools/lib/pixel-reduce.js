// Shrink pixel art to a smaller pixel size without resampling: drop whole rows and columns, choosing the ones whose loss
// changes least (rows nearly equal to the row above), never the protected ones, at most one in any two neighbours.
// Used to bring hi-res character art down to screen resolution (1 art pixel = 1 screen pixel). See docs/TOOLS.md.
//   plan(cells, {rows: [[from, to, count], ...], cols: [[from, to, count]], keep: [rows never dropped]}) → {rows:[...], cols:[...]}
//   apply(img, x, y, w, h, plan) → a new {w, h, d} without those rows and columns
const PNG = require('./png');
function diff(im, a, b, axis) {   // pixels that differ between row/column a and b of a cell
  let n = 0; const L = axis == 'r' ? im.w : im.h;
  for (let i = 0; i < L; i++) {
    const p = axis == 'r' ? (a * im.w + i) * 4 : (i * im.w + a) * 4, q = axis == 'r' ? (b * im.w + i) * 4 : (i * im.w + b) * 4;
    if (Math.abs(im.d[p] - im.d[q]) + Math.abs(im.d[p + 1] - im.d[q + 1]) + Math.abs(im.d[p + 2] - im.d[q + 2]) + Math.abs(im.d[p + 3] - im.d[q + 3]) > 30) n++;
  }
  return n;
}
function pick(cells, ranges, axis, keep) {
  const out = [];
  for (const [from, to, count] of ranges || []) {
    const c = []; for (let y = from; y <= to; y++) if (!(keep || []).includes(y)) c.push(y);
    const cost = y => cells.reduce((s, im) => s + diff(im, y, y - 1, axis), 0);
    c.sort((a, b) => cost(a) - cost(b) || a - b);
    let n = 0; for (const y of c) { if (n == count) break; if (out.every(o => Math.abs(o - y) > 1)) { out.push(y); n++ } }
  }
  return out.sort((a, b) => a - b);
}
function plan(cells, o) { return { rows: pick(cells, o.rows, 'r', o.keep), cols: pick(cells, o.cols, 'c', o.keepCols) } }
function apply(im, x0, y0, w, h, p) {
  const R = [], C = []; for (let y = 0; y < h; y++) if (!p.rows.includes(y)) R.push(y); for (let x = 0; x < w; x++) if (!p.cols.includes(x)) C.push(x);
  const o = PNG.blank(C.length, R.length);
  R.forEach((y, j) => C.forEach((x, i) => o.d.set(im.d.subarray(((y0 + y) * im.w + x0 + x) * 4, ((y0 + y) * im.w + x0 + x) * 4 + 4), (j * o.w + i) * 4)));
  return o;
}
module.exports = { plan, apply, diff };
