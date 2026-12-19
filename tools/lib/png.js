// Minimal PNG reader/writer for the art tools (Node only, no packages): 8-bit greyscale, RGB, RGBA and palette images,
// not interlaced. Images are { w, h, d } with d a Uint8ClampedArray of RGBA bytes.
//   const PNG = require('./png');  const im = PNG.read('a.png');  PNG.write('b.png', im);
//   PNG.blank(w, h)  PNG.crop(im, x, y, w, h)  PNG.paste(dst, src, x, y)  PNG.scale(im, k)  (nearest neighbour)
const fs = require('fs'), zlib = require('zlib');
const CRC = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c });
const crc = b => { let c = -1; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0 };
const paeth = (a, b, c) => { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c };
function read(file) {
  const b = fs.readFileSync(file);
  if (b.readUInt32BE(0) !== 0x89504e47) throw new Error(file + ' is not a PNG');
  let p = 8, w, h, depth, type, inter, pal = null, trns = null; const idat = [];
  while (p < b.length) {
    const len = b.readUInt32BE(p), t = b.toString('ascii', p + 4, p + 8), c = b.subarray(p + 8, p + 8 + len); p += 12 + len;
    if (t == 'IHDR') { w = c.readUInt32BE(0); h = c.readUInt32BE(4); depth = c[8]; type = c[9]; inter = c[12] }
    else if (t == 'PLTE') pal = c; else if (t == 'tRNS') trns = c; else if (t == 'IDAT') idat.push(c); else if (t == 'IEND') break;
  }
  if (depth !== 8 || inter) throw new Error(file + ': only 8-bit, non-interlaced PNGs are supported');
  const ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type], raw = zlib.inflateSync(Buffer.concat(idat)), st = w * ch, out = new Uint8ClampedArray(w * h * 4);
  let prev = new Uint8Array(st), q = 0;
  for (let y = 0; y < h; y++) {
    const f = raw[q++], line = new Uint8Array(st);
    for (let x = 0; x < st; x++) {
      const a = x >= ch ? line[x - ch] : 0, up = prev[x], ul = x >= ch ? prev[x - ch] : 0, v = raw[q++];
      line[x] = (v + (f == 1 ? a : f == 2 ? up : f == 3 ? (a + up) >> 1 : f == 4 ? paeth(a, up, ul) : 0)) & 255;
    }
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4, s = x * ch;
      if (type == 6) { out[o] = line[s]; out[o + 1] = line[s + 1]; out[o + 2] = line[s + 2]; out[o + 3] = line[s + 3] }
      else if (type == 2) { out[o] = line[s]; out[o + 1] = line[s + 1]; out[o + 2] = line[s + 2]; out[o + 3] = 255 }
      else if (type == 3) { const i = line[s]; out[o] = pal[i * 3]; out[o + 1] = pal[i * 3 + 1]; out[o + 2] = pal[i * 3 + 2]; out[o + 3] = trns && i < trns.length ? trns[i] : 255 }
      else if (type == 0) { out[o] = out[o + 1] = out[o + 2] = line[s]; out[o + 3] = 255 }
      else { out[o] = out[o + 1] = out[o + 2] = line[s]; out[o + 3] = line[s + 1] }
    }
    prev = line;
  }
  return { w, h, d: out };
}
function encode(im) {
  const { w, h, d } = im, st = w * 4, raw = Buffer.alloc((st + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (st + 1)] = 4;
    for (let x = 0; x < st; x++) { const v = d[y * st + x], a = x >= 4 ? d[y * st + x - 4] : 0, b = y ? d[(y - 1) * st + x] : 0, c = x >= 4 && y ? d[(y - 1) * st + x - 4] : 0; raw[y * (st + 1) + 1 + x] = (v - paeth(a, b, c)) & 255 }
  }
  const chunk = (t, data) => { const l = Buffer.alloc(4); l.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(t, 'ascii'), data]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]) };
  const hd = Buffer.alloc(13); hd.writeUInt32BE(w, 0); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = 6;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', hd), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
// an 8-bit palette PNG (far smaller than RGBA for flat-shaded art): pal is [r, g, b, ...] (at most 256 colours), idx one
// palette number per pixel; opaque unless trns is given: [alpha of palette 0, alpha of palette 1, ...] (e.g. [0] makes
// palette 0 see-through)
function encodeIndexed(w, h, pal, idx, trns) {
  const raw = Buffer.alloc((w + 1) * h); for (let y = 0; y < h; y++) Buffer.from(idx.buffer, idx.byteOffset + y * w, w).copy(raw, y * (w + 1) + 1);
  const chunk = (t, data) => { const l = Buffer.alloc(4); l.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(t, 'ascii'), data]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]) };
  const hd = Buffer.alloc(13); hd.writeUInt32BE(w, 0); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = 3;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', hd), chunk('PLTE', Buffer.from(pal))].concat(trns && trns.length ? [chunk('tRNS', Buffer.from(trns))] : [], [chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}
const write = (file, im) => fs.writeFileSync(file, encode(im));
const blank = (w, h, rgba) => { const d = new Uint8ClampedArray(w * h * 4); if (rgba) for (let i = 0; i < w * h; i++) d.set(rgba, i * 4); return { w, h, d } };
function crop(im, x0, y0, w, h) { const o = blank(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const sx = x0 + x, sy = y0 + y; if (sx < 0 || sy < 0 || sx >= im.w || sy >= im.h) continue; o.d.set(im.d.subarray((sy * im.w + sx) * 4, (sy * im.w + sx) * 4 + 4), (y * w + x) * 4) } return o }
// alpha-over paste (binary alpha art: a source pixel with alpha replaces the destination)
function paste(dst, src, x0, y0) { for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) { const s = (y * src.w + x) * 4; if (!src.d[s + 3]) continue; const X = x0 + x, Y = y0 + y; if (X < 0 || Y < 0 || X >= dst.w || Y >= dst.h) continue; dst.d.set(src.d.subarray(s, s + 4), (Y * dst.w + X) * 4) } return dst }
function scale(im, k) { const o = blank(im.w * k, im.h * k); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) o.d.set(im.d.subarray(((y / k | 0) * im.w + (x / k | 0)) * 4, ((y / k | 0) * im.w + (x / k | 0)) * 4 + 4), (y * o.w + x) * 4); return o }
module.exports = { read, write, encode, encodeIndexed, blank, crop, paste, scale };
