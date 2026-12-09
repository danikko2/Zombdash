//# chars/pixels.js — Pixel buffers for the character system: blit, thick limbs with pixel-art shading and outlines, pixel-safe rotation
// ---------- character pixels ----------
// Everything here works on plain buffers {w, h, d} (d: RGBA bytes), never on a canvas, so the same code draws a character in
// the game, in the art tools (tools/chars.js, tools/gen/) and in the tests, pixel for pixel. Art is binary alpha: a pixel is
// there or not. Colours are [r, g, b] arrays.
function pxNew(w, h) { return { w, h, d: new Uint8ClampedArray(w * h * 4) } }
function pxClear(b) { b.d.fill(0); return b }
// b.m: a buffer with m px of extra room each side (drawn at x + m; zlFrame's cut-off check, ZLPAD)
function pxAt(b, x, y) { if (b.m) x += b.m; return x < 0 || y < 0 || x >= b.w || y >= b.h ? -1 : (y * b.w + x) * 4 }
function pxSet(b, x, y, c) { const i = pxAt(b, x, y); if (i < 0) return; b.d[i] = c[0]; b.d[i + 1] = c[1]; b.d[i + 2] = c[2]; b.d[i + 3] = 255 }
function pxOn(b, x, y) { const i = pxAt(b, x, y); return i >= 0 && b.d[i + 3] > 0 }
// copy a rectangle (sx, sy, sw, sh) of src to dst at (dx, dy); fx mirrors it left-right; only opaque pixels are copied
function pxBlit(dst, src, sx, sy, sw, sh, dx, dy, fx) {
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
    const s = ((sy + y) * src.w + sx + (fx ? sw - 1 - x : x)) * 4; if (!src.d[s + 3]) continue;
    const X = dx + x + (dst.m || 0), Y = dy + y; if (X < 0 || Y < 0 || X >= dst.w || Y >= dst.h) continue;   // dst.m: see pxAt
    const o = (Y * dst.w + X) * 4; dst.d[o] = src.d[s]; dst.d[o + 1] = src.d[s + 1]; dst.d[o + 2] = src.d[s + 2]; dst.d[o + 3] = 255;
  }
}
// A limb: a thick line through the points P (at least two, [x, y] in pixels; pixel centres are at +0.5), radius r.
// pal {o: outline, m: main, l: light, d: shade (optional)}. Shading follows the light from the upper left: a light band
// `lw` pixels wide (default 2) starts one pixel in from the lit edge; with pal.d the far edge gets one pixel of shade.
// The outline is drawn round the limb over whatever is under it (another limb, the body), so overlapping parts stay readable;
// o.noCap leaves the far end of the last segment without an outline (where a hand or boot covers it).
// Returns the number of pixels filled.
function pxLimb(b, P, r, pal, o) {
  o = o || {}; const lw = o.lw == null ? 2 : o.lw, LX = -0.86, LY = -0.5;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]) }
  x0 = Math.floor(x0 - r - 2); y0 = Math.floor(y0 - r - 2); x1 = Math.ceil(x1 + r + 2); y1 = Math.ceil(y1 + r + 2);
  const W = x1 - x0 + 1, H = y1 - y0 + 1, M = new Uint8Array(W * H); let n = 0;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + .5, py = y + .5; let best = 1e9, t = 0;
    for (let i = 0; i + 1 < P.length; i++) {
      const ax = P[i][0], ay = P[i][1], dx = P[i + 1][0] - ax, dy = P[i + 1][1] - ay, L2 = dx * dx + dy * dy || 1e-9;
      let u = ((px - ax) * dx + (py - ay) * dy) / L2; u = u < 0 ? 0 : u > 1 ? 1 : u;
      const qx = ax + dx * u - px, qy = ay + dy * u - py, dd = qx * qx + qy * qy;
      if (dd < best) { best = dd; const L = Math.sqrt(L2); let nx = -dy / L, ny = dx / L; if (nx * LX + ny * LY < 0) { nx = -nx; ny = -ny } t = (px - ax) * nx + (py - ay) * ny }
    }
    if (best > r * r) continue;
    M[(y - y0) * W + x - x0] = 1; n++;
    const c = t > r - 1 - lw && t <= r - 1 ? pal.l : pal.d && t < -r + 1 ? pal.d : pal.m;
    pxSet(b, x, y, c || pal.m);
  }
  if (pal.o) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (M[(y - y0) * W + x - x0]) continue;
    const m = (X, Y) => X >= x0 && Y >= y0 && X <= x1 && Y <= y1 && M[(Y - y0) * W + X - x0];
    if (m(x - 1, y) || m(x + 1, y) || m(x, y - 1) || m(x, y + 1)) {
      if (o.noCap) { const e = P[P.length - 1], dx = x + .5 - e[0], dy = y + .5 - e[1]; if (dx * dx + dy * dy < (r + 1.2) * (r + 1.2)) continue }
      pxSet(b, x, y, pal.o);
    }
  }
  return n;
}
// outline everything opaque in b that touches transparency (4 neighbours) — used on parts drawn into their own buffer
function pxOutline(b, c) {
  const on = new Uint8Array(b.w * b.h); for (let i = 0; i < b.w * b.h; i++) on[i] = b.d[i * 4 + 3] > 0;
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
    if (on[y * b.w + x]) continue;
    if ((x > 0 && on[y * b.w + x - 1]) || (x < b.w - 1 && on[y * b.w + x + 1]) || (y > 0 && on[(y - 1) * b.w + x]) || (y < b.h - 1 && on[(y + 1) * b.w + x])) pxSet(b, x, y, c);
  }
  return b;
}
// RotSprite-style pixel-safe rotation: scale up 8x with EPX (Scale2x, three times), turn with nearest neighbour,
// sample back down. Keeps one-pixel lines and outlines unbroken where a plain nearest-neighbour turn would shred them.
// The result is centred on (cx, cy) of the source, at (R, R) of a (2R+1) square buffer; fy mirrors the source top-bottom first.
function pxEpx(s) {
  const o = pxNew(s.w * 2, s.h * 2), g = (x, y) => { x = x < 0 ? 0 : x >= s.w ? s.w - 1 : x; y = y < 0 ? 0 : y >= s.h ? s.h - 1 : y; return (y * s.w + x) * 4 };
  const eq = (a, b) => s.d[a] == s.d[b] && s.d[a + 1] == s.d[b + 1] && s.d[a + 2] == s.d[b + 2] && s.d[a + 3] == s.d[b + 3];
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const P = g(x, y), A = g(x, y - 1), B = g(x + 1, y), C = g(x - 1, y), D = g(x, y + 1);
    const q = [P, P, P, P];
    if (eq(C, A) && !eq(C, D) && !eq(A, B)) q[0] = A;
    if (eq(A, B) && !eq(A, C) && !eq(B, D)) q[1] = B;
    if (eq(D, C) && !eq(D, B) && !eq(C, A)) q[2] = C;
    if (eq(B, D) && !eq(B, A) && !eq(D, C)) q[3] = D;
    for (let k = 0; k < 4; k++) { const O = ((y * 2 + (k >> 1)) * o.w + x * 2 + (k & 1)) * 4; o.d[O] = s.d[q[k]]; o.d[O + 1] = s.d[q[k] + 1]; o.d[O + 2] = s.d[q[k] + 2]; o.d[O + 3] = s.d[q[k] + 3] }
  }
  return o;
}
// pxBig(s, fy): the 8x EPX picture once (pass it to pxRot as `big` when turning the same picture many times)
function pxFlipY(s) { const f = pxNew(s.w, s.h); for (let y = 0; y < s.h; y++) f.d.set(s.d.subarray((s.h - 1 - y) * s.w * 4, (s.h - y) * s.w * 4), y * s.w * 4); return f }
function pxBig(s, fy) { return pxEpx(pxEpx(pxEpx(fy ? pxFlipY(s) : s))) }
function pxRot(s, a, cx, cy, R, fy, big) {
  if (fy) cy = s.h - cy;
  big = big || pxBig(s, fy); const K = 8, o = pxNew(2 * R + 1, 2 * R + 1), c = Math.cos(a), sn = Math.sin(a);
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) {
    const dx = x - R, dy = y - R;                                       // output pixel centre relative to the pivot pixel's centre
    const sx = cx + dx * c + dy * sn, sy = cy - dx * sn + dy * c;        // back into source space
    const bx = Math.floor(sx * K), by = Math.floor(sy * K);
    if (bx < 0 || by < 0 || bx >= big.w || by >= big.h) continue;
    const i = (by * big.w + bx) * 4; if (!big.d[i + 3]) continue;
    const O = (y * o.w + x) * 4; o.d[O] = big.d[i]; o.d[O + 1] = big.d[i + 1]; o.d[O + 2] = big.d[i + 2]; o.d[O + 3] = 255;
  }
  return o;
}
// colour from '#rrggbb'
function pxC(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)] }
// Shrink pixel art to w x h without resampling: repeatedly drop the row (then column) that differs least from its
// neighbour, so outlines and edges survive and flat runs get shorter. Used for the old 1.6x gun pictures.
function pxShrink(s, w, h) {
  const R = [], C = []; for (let y = 0; y < s.h; y++) R.push(y); for (let x = 0; x < s.w; x++) C.push(x);
  const px = (x, y) => (y * s.w + x) * 4, df = (a, b) => Math.abs(s.d[a] - s.d[b]) + Math.abs(s.d[a + 1] - s.d[b + 1]) + Math.abs(s.d[a + 2] - s.d[b + 2]) + Math.abs(s.d[a + 3] - s.d[b + 3]) > 40 ? 1 : 0;
  const rowCost = i => { let n = 0; for (const x of C) n += df(px(x, R[i]), px(x, R[i - 1])); return n };
  const colCost = i => { let n = 0; for (const y of R) n += df(px(C[i], y), px(C[i - 1], y)); return n };
  while (R.length > Math.max(1, h)) { let bi = 1, bc = 1e9; for (let i = 1; i < R.length; i++) { const c = rowCost(i); if (c < bc) { bc = c; bi = i } } R.splice(bi, 1) }
  while (C.length > Math.max(1, w)) { let bi = 1, bc = 1e9; for (let i = 1; i < C.length; i++) { const c = colCost(i); if (c < bc) { bc = c; bi = i } } C.splice(bi, 1) }
  const o = pxNew(C.length, R.length); R.forEach((y, j) => C.forEach((x, i) => o.d.set(s.d.subarray(px(x, y), px(x, y) + 4), (j * o.w + i) * 4)));
  return o;
}
