// tools/gen/bosses/make.js — turns ChatGPT mini-boss sprite sheets into a game atlas (plain Node, no packages)
//
//   node tools/gen/bosses/make.js import ID NAME FILE.png   store a sheet as tools/gen/bosses/src/ID/NAME.png (NAME = ANIM-DIR,
//                                                           e.g. walk-d); the key-coloured background is made one flat colour
//   node tools/gen/bosses/make.js ID [--preview out.png] [--only ANIM] [--dry 1]
//                                                           builds src/assets/bosses/ID.png and ID.json from the config
//                                                           tools/gen/bosses/ID.json (--dry: preview only, nothing written)
//
// A sheet is one animation in one direction: a single row of figures on a flat key colour (magenta), any number of frames.
// Drawn directions: d, dr, r, ur, u (the game mirrors the other three). For each sheet:
//  1. frames are the figures found by shape (connected pieces of non-key pixels, big ones first; small loose bits join the
//     figure they sit in), left to right; the ground is the lowest figure pixel of the sheet (every figure stands on it)
//  2. edge pixels tinted by the key (blue far above green) are pulled back toward the body colour
//  3. the colours are matched to the reference sheet: per channel, the sheet's skin is brought to the reference's skin
//     (body-coloured pixels only, red well above green: plates and cloth keep their colours)
//  4. each frame is brought down to game size: the reference frame (config "ref", its first frame) is "height" px tall and
//     every sheet is scaled by that, times its own factor (config anims.ANIM.k.DIR, for sheets drawn bigger or smaller);
//     anims.ANIM.bob (0-1) calms an up-and-down bob: each frame's height is pulled toward the sheet's mean (0.5 = half the
//     bob) by stretching or squashing only the body above the hips (anims.ANIM.hip, share of its height), feet planted;
//     a game pixel is opaque when at least half its footprint is figure, and takes the medoid colour of the middle of its
//     footprint (the real colour most like the others there), not the average, so outlines and eyes stay crisp
//  5. the frame's anchor is the middle of its torso (the median column of its pixels between 25% and 65% of its height,
//     config "band") on the ground row, so frames don't jump when the arms or feet move (config "anchor": "hip" uses the
//     middle of the loincloth colour instead; unreliable in side views, where the cloth is small or hidden)
//  6. one palette for every frame (k-means, "pal" colours), then a 1 px dark outline round each figure
//  7. extra pieces: config "fist": for frames that hold something (the Juggernaut's throw), the fist's centre in the source
//     frame (px from the figure's top-left) and its radius; the atlas gets the lower part of that fist (the fingers) as a
//     separate piece, drawn again over what it holds, and the json its point (game px from the anchor)
//     config "points": named points on chosen frames, the same way (source px from the figure's top-left), e.g. points.neck
//     .kneel.d = [[x, y], …] for where the weak-point growth sits on each kneeling frame; null or a missing frame: none
// Output json: { id, h, dirs, anims: { ANIM: { DIR: [[x, y, w, h, ax, ay], …] } }, fist: { ANIM: { DIR: [[fx, fy, x, y, w, h,
// px, py] or null, …] } }, pts: { NAME: { ANIM: { DIR: [[x, y] or null, …] } } } } — atlas rectangle, anchor inside it; fist
// point and finger piece (rectangle, top-left) from the anchor; named points (game px) from the anchor.
'use strict';
const fs = require('fs'), path = require('path'), PNG = require('../../lib/png');
const ROOT = path.join(__dirname, '../../..'), argv = process.argv.slice(2);
const opt = k => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : null };
const isKey = (d, i, K) => d[i + 3] < 128 || (d[i] > K.r && d[i + 1] < K.g && d[i + 2] > K.b);
const KEY = { r: 170, g: 100, b: 170 };   // magenta: red and blue high, green low

if (argv[0] == 'import') {   // import ID NAME FILE
  const [, id, name, file] = argv; if (!id || !name || !file) { console.log('usage: make.js import ID NAME FILE.png'); process.exit(1) }
  const im = PNG.read(file), dir = path.join(__dirname, 'src', id); fs.mkdirSync(dir, { recursive: true });
  for (let i = 0; i < im.d.length; i += 4) if (isKey(im.d, i, KEY)) im.d.set([255, 0, 255, 255], i);
  PNG.write(path.join(dir, name + '.png'), im); console.log('stored ' + path.relative(ROOT, path.join(dir, name + '.png')) + ' (' + im.w + 'x' + im.h + ')'); process.exit(0);
}

const ID = argv[0]; if (!ID || ID.startsWith('--')) { console.log('usage: make.js ID [--preview out.png] [--only ANIM] [--dry 1]'); process.exit(1) }
const C = JSON.parse(fs.readFileSync(path.join(__dirname, ID + '.json'), 'utf8')), SRC = path.join(__dirname, 'src', ID);
const DIRS = C.dirs || ['d', 'dr', 'r', 'ur', 'u'], ONLY = opt('only'), DRY = !!opt('dry');
const HIP = C.hip || { r: [70, 190], g: [45, 130], b: [15, 90], rb: 40 };          // the loincloth: brown
const SKIN = C.skin || { r: [110, 220], g: [0, 90], b: [30, 110] };                 // the body colour, for matching sheets
const inR = (v, R) => v >= R[0] && v <= R[1];
const lum = (r, g, b) => .299 * r + .587 * g + .114 * b;

// ---- 1. figures by shape ----
function figures(im) {
  const { w, h, d } = im, lab = new Int32Array(w * h).fill(-1), comps = [];
  for (let s = 0; s < w * h; s++) {
    if (lab[s] >= 0 || isKey(d, s * 4, KEY)) continue;
    const id = comps.length, st = [s]; lab[s] = id; let n = 0, x0 = w, x1 = 0, y0 = h, y1 = 0, sx = 0, sy = 0;
    while (st.length) { const p = st.pop(), x = p % w, y = (p / w) | 0; n++; sx += x; sy += y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1]) if (q >= 0 && lab[q] < 0 && !isKey(d, q * 4, KEY)) { lab[q] = id; st.push(q) } }
    comps.push({ id, n, x0, x1, y0, y1, cx: sx / n, cy: sy / n });
  }
  const big = comps.filter(c => c.n >= (C.minPx || 3000)).sort((a, b) => a.cx - b.cx);
  for (const f of big) { f.ids = new Set([f.id]); f.bx = f.x0; f.by = f.y0 }   // bx, by: the main piece's top-left (config points are from there)
  for (const c of comps) { if (c.n >= (C.minPx || 3000) || c.n < 12) continue;   // loose bits join the figure whose box they sit in
    const f = big.find(f => c.cx >= f.x0 - 12 && c.cx <= f.x1 + 12 && c.cy >= f.y0 - 12 && c.cy <= f.y1 + 12); if (!f) continue;
    f.ids.add(c.id); f.x0 = Math.min(f.x0, c.x0); f.x1 = Math.max(f.x1, c.x1); f.y0 = Math.min(f.y0, c.y0); f.y1 = Math.max(f.y1, c.y1) }
  return { lab, figs: big };
}

// ---- 2, 3. colour fixes ----
function skinMean(im, F) { let r = 0, g = 0, b = 0, n = 0; const { d } = im;
  for (const f of F.figs) for (let y = f.y0; y <= f.y1; y++) for (let x = f.x0; x <= f.x1; x++) { const p = y * im.w + x; if (!f.ids.has(F.lab[p])) continue; const i = p * 4;
    if (inR(d[i], SKIN.r) && inR(d[i + 1], SKIN.g) && inR(d[i + 2], SKIN.b)) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++ } }
  return n ? [r / n, g / n, b / n] : null }
function fixColours(im, F, gain) { const { d } = im;
  for (const f of F.figs) for (let y = f.y0; y <= f.y1; y++) for (let x = f.x0; x <= f.x1; x++) { const p = y * im.w + x; if (!f.ids.has(F.lab[p])) continue; const i = p * 4;
    if (d[i + 2] > d[i + 1] + 50) d[i + 2] = Math.min(d[i + 2], d[i + 1] + 30);      // key tint on edges
    if (gain && d[i] > 1.6 * d[i + 1] && d[i] > d[i + 2]) for (let k = 0; k < 3; k++) d[i + k] = Math.min(255, d[i + k] * gain[k]) } }   // the body colour only (not plates, cloth)

// ---- 4, 5. one frame down to game size ----
function torsoX(im, F, f) {   // the median column of the figure's pixels in its middle band (the torso outweighs a swinging arm or leg)
  const w = im.w, ya = f.y0 + Math.round((f.y1 - f.y0) * (C.band ? C.band[0] : .25)), yb = f.y0 + Math.round((f.y1 - f.y0) * (C.band ? C.band[1] : .65)), cols = new Float64Array(f.x1 - f.x0 + 1); let n = 0;
  for (let y = ya; y <= yb; y++) for (let x = f.x0; x <= f.x1; x++) if (f.ids.has(F.lab[y * w + x])) { cols[x - f.x0]++; n++ }
  let acc = 0; for (let i = 0; i < cols.length; i++) { acc += cols[i]; if (acc >= n / 2) return f.x0 + i + .5 } return (f.x0 + f.x1) / 2;
}
function hipX(im, F, f) {   // the middle of the biggest patch of hip colour in the middle band of the figure
  const { d } = im, w = im.w, ya = f.y0 + Math.round((f.y1 - f.y0) * .3), yb = f.y0 + Math.round((f.y1 - f.y0) * .9), seen = new Uint8Array((f.x1 - f.x0 + 1) * (yb - ya + 1));
  const isHip = p => { if (!f.ids.has(F.lab[p])) return false; const i = p * 4, r = d[i], g = d[i + 1], b = d[i + 2]; return inR(r, HIP.r) && inR(g, HIP.g) && inR(b, HIP.b) && r > g && g > b && r - b > HIP.rb };
  let best = null;
  for (let y = ya; y <= yb; y++) for (let x = f.x0; x <= f.x1; x++) { const k = (y - ya) * (f.x1 - f.x0 + 1) + x - f.x0; if (seen[k] || !isHip(y * w + x)) continue;
    const st = [[x, y]]; seen[k] = 1; let n = 0, sx = 0;
    while (st.length) { const [px, py] = st.pop(); n++; sx += px; for (const [qx, qy] of [[px - 1, py], [px + 1, py], [px, py - 1], [px, py + 1]]) { if (qx < f.x0 || qx > f.x1 || qy < ya || qy > yb) continue; const q = (qy - ya) * (f.x1 - f.x0 + 1) + qx - f.x0; if (!seen[q] && isHip(qy * w + qx)) { seen[q] = 1; st.push([qx, qy]) } } }
    if (!best || n > best.n) best = { n, x: sx / n } }
  return best && best.n > 400 ? best.x : (f.x0 + f.x1) / 2;
}
// T (optional): the frame's height above the ground in game px; the legs (below hipK of its natural height) keep their
// scale and only the body above them is stretched or squashed to reach it, so the feet stay planted (calming a walk's bob)
function shrink(im, F, f, S, axs, bys, core, T, hipK) {
  const N = (bys - f.y0) * S, hp = N * (hipK || .45), fk = T ? (N - hp) / Math.max(1, T - hp) : 1, u = 1 / S;
  const ry = dd => dd <= hp ? bys - dd * u : bys - hp * u - (dd - hp) * u * fk;   // source y at dd game px above the ground
  const { d } = im, w = im.w, AX = Math.ceil((axs - f.x0) * S) + 1, AY = Math.ceil(T || N), W = AX + Math.ceil((f.x1 + 1 - axs) * S) + 2, H = AY + 1;
  const o = PNG.blank(W, H), inF = p => f.ids.has(F.lab[p]);
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) {
    const fx0 = axs + (X - AX) * u, fy0 = ry(AY - Y), fx1 = fx0 + u, fy1 = ry(AY - Y - 1), hy = (fy1 - fy0) / 2 * core; let cov = 0, tot = 0;
    for (let sy = Math.floor(fy0); sy < Math.ceil(fy1); sy++) for (let sx = Math.floor(fx0); sx < Math.ceil(fx1); sx++) {
      const wt = (Math.min(fx1, sx + 1) - Math.max(fx0, sx)) * (Math.min(fy1, sy + 1) - Math.max(fy0, sy)); if (wt <= 0) continue; tot += wt;
      if (sx >= 0 && sy >= 0 && sx < w && sy < im.h && inF(sy * w + sx)) cov += wt }
    if (!(tot > 0) || cov / tot < .5) continue;
    const cx = (fx0 + fx1) / 2, cy = (fy0 + fy1) / 2, hx = u / 2 * core, P = [];
    for (let sy = Math.floor(cy - hy); sy < Math.ceil(cy + hy); sy++) for (let sx = Math.floor(cx - hx); sx < Math.ceil(cx + hx); sx++) {
      if (sx < 0 || sy < 0 || sx >= w || sy >= im.h) continue; const p = sy * w + sx; if (inF(p)) P.push(p * 4) }
    if (!P.length) for (let sy = Math.floor(fy0); sy < Math.ceil(fy1); sy++) for (let sx = Math.floor(fx0); sx < Math.ceil(fx1); sx++) { if (sx < 0 || sy < 0 || sx >= w || sy >= im.h) continue; const p = sy * w + sx; if (inF(p)) P.push(p * 4) }
    let best = P[0], bd = 1e18;
    for (const a of P) { let s = 0; for (const b of P) s += Math.abs(d[a] - d[b]) + Math.abs(d[a + 1] - d[b + 1]) + Math.abs(d[a + 2] - d[b + 2]); if (s < bd) { bd = s; best = a } }
    o.d.set([d[best], d[best + 1], d[best + 2], 255], (Y * W + X) * 4);
  }
  return { im: o, ax: AX, ay: AY, map: (x, y) => [AX + (x - axs) * S, AY + (y - bys) * S] };
}

// ---- read every sheet ----
const ANIMS = Object.keys(C.anims).filter(a => !ONLY || a == ONLY || a == C.ref.split('-')[0]);
const sheet = n => { const p = path.join(SRC, n + '.png'); return fs.existsSync(p) ? PNG.read(p) : null };
const refIm = sheet(C.ref); if (!refIm) { console.log('missing reference sheet ' + C.ref); process.exit(1) }
const refF = figures(refIm), refSkin = skinMean(refIm, refF), refH = refF.figs[0].y1 - refF.figs[0].y0 + 1, S0 = C.height / refH;
console.log('reference ' + C.ref + ': first frame ' + refH + ' px tall -> ' + C.height + ' (x' + S0.toFixed(4) + '), skin ' + refSkin.map(v => v.toFixed(0)).join(','));
const OUT = {}, FIST = {}, warn = [];
for (const A of ANIMS) { OUT[A] = {}; const cfg = C.anims[A] || {};
  for (const D of DIRS) {
    const name = A + '-' + D, im = sheet(name); if (!im) { warn.push('missing ' + name); continue }
    const F = figures(im), n = F.figs.length; if (cfg.frames && n != cfg.frames) warn.push(name + ': ' + n + ' frames, expected ' + cfg.frames);
    let gain = null; if (C.match !== false && cfg.match !== false) { const m = skinMean(im, F); if (m) gain = m.map((v, k) => Math.max(.85, Math.min(1.15, refSkin[k] / v))) }
    fixColours(im, F, gain);
    const k = (cfg.k && cfg.k[D]) || 1, S = S0 * k, bys = Math.max(...F.figs.map(f => f.y1)) + 1, fist = C.fist && C.fist[A] && C.fist[A][D];
    const hN = F.figs.map(f => (bys - f.y0) * S), hM = hN.reduce((a, b) => a + b, 0) / hN.length;   // bob: frames' heights pulled toward their mean
    OUT[A][D] = F.figs.map((f, i) => { const axs = C.anchor == 'hip' ? hipX(im, F, f) : torsoX(im, F, f), T = cfg.bob != null ? hM + (hN[i] - hM) * cfg.bob : 0, r = shrink(im, F, f, S, axs, bys, C.core || .7, T, cfg.hip);
      for (const nm in C.points || {}) { const L = C.points[nm][A] && C.points[nm][A][D], e = L && L[i]; if (e) { const [px, py] = r.map(f.bx + e[0], f.by + e[1]); (r.pts = r.pts || {})[nm] = [+(px - r.ax).toFixed(1), +(py - r.ay).toFixed(1)] } }
      if (fist && fist[i]) { const [fx, fy, fr] = fist[i], [px, py] = r.map(f.bx + fx, f.by + fy); r.fist = { x: px, y: py, r: (fr || C.fistR || 44) * S } }
      return r });
    console.log(name + ': ' + n + ' frames, x' + k + (gain ? ', colour x' + gain.map(v => v.toFixed(2)).join('/') : ''));
  } }

// ---- 6. one palette, then the outline ----
const all = []; for (const A in OUT) for (const D in OUT[A]) for (const r of OUT[A][D]) all.push(r.im);
const pts = []; for (const im of all) for (let i = 0; i < im.d.length; i += 4) if (im.d[i + 3]) pts.push([im.d[i], im.d[i + 1], im.d[i + 2]]);
const K = C.pal || 64, step = Math.max(1, Math.floor(pts.length / 60000)), smp = pts.filter((_, i) => i % step == 0).sort((a, b) => lum(...a) - lum(...b));
let pal = Array.from({ length: K }, (_, j) => smp[Math.floor((j + .5) / K * smp.length)].slice());
const near = p => { let b = 0, bd = 1e9; for (let j = 0; j < pal.length; j++) { const q = pal[j], e = (p[0] - q[0]) ** 2 * .3 + (p[1] - q[1]) ** 2 * .59 + (p[2] - q[2]) ** 2 * .11; if (e < bd) { bd = e; b = j } } return b };
for (let it = 0; it < 12; it++) { const S = pal.map(() => [0, 0, 0, 0]); for (const p of smp) { const j = near(p); S[j][0] += p[0]; S[j][1] += p[1]; S[j][2] += p[2]; S[j][3]++ }
  pal = pal.map((q, j) => S[j][3] ? [S[j][0] / S[j][3], S[j][1] / S[j][3], S[j][2] / S[j][3]] : q) }
pal = pal.map(q => q.map(Math.round)); const dark = pal.reduce((a, b) => lum(...a) <= lum(...b) ? a : b), OL = C.outline || 70;
for (const im of all) { const { w, h, d } = im;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3]) d.set(pal[near([d[i], d[i + 1], d[i + 2]])], i);
  const edge = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (!d[i + 3]) continue;
    const t = (X, Y) => X < 0 || Y < 0 || X >= w || Y >= h || !d[(Y * w + X) * 4 + 3]; if ((t(x - 1, y) || t(x + 1, y) || t(x, y - 1) || t(x, y + 1)) && lum(d[i], d[i + 1], d[i + 2]) > OL) edge.push(i) }
  for (const i of edge) d.set(dark, i) }

// ---- 7. finger pieces ----
for (const A in OUT) for (const D in OUT[A]) for (const r of OUT[A][D]) if (r.fist) { const { x, y, r: R } = r.fist, cut = y - R + 2 * R * (C.fistCut ?? .45);
  const x0 = Math.max(0, Math.floor(x - R)), y0 = Math.max(0, Math.floor(cut)), x1 = Math.min(r.im.w, Math.ceil(x + R)), y1 = Math.min(r.im.h, Math.ceil(y + R)), pc = PNG.blank(Math.max(1, x1 - x0), Math.max(1, y1 - y0));
  for (let Y = y0; Y < y1; Y++) for (let X = x0; X < x1; X++) if ((X + .5 - x) ** 2 + (Y + .5 - y) ** 2 <= R * R) { const i = (Y * r.im.w + X) * 4; if (r.im.d[i + 3]) pc.d.set(r.im.d.subarray(i, i + 4), ((Y - y0) * pc.w + X - x0) * 4) }
  r.piece = { im: pc, px: x0 - r.ax, py: y0 - r.ay } }

// ---- pack and write ----
const items = []; for (const A in OUT) for (const D in OUT[A]) OUT[A][D].forEach(r => { items.push({ r, im: r.im }); if (r.piece) items.push({ r, im: r.piece.im, pc: 1 }) });
const AW = C.atlasW || 1024; items.sort((a, b) => b.im.h - a.im.h); let cx = 0, cy = 0, rh = 0;
for (const it of items) { if (cx + it.im.w > AW) { cx = 0; cy += rh + 1; rh = 0 } it.x = cx; it.y = cy; cx += it.im.w + 1; rh = Math.max(rh, it.im.h) }
const atlas = PNG.blank(AW, cy + rh); for (const it of items) { PNG.paste(atlas, it.im, it.x, it.y); if (it.pc) it.r.pc = it; else it.r.at = it }
const J = { id: ID, h: C.height, dirs: DIRS, anims: {}, fist: {}, pts: {} };
for (const nm in C.points || {}) { J.pts[nm] = {}; for (const A in C.points[nm]) if (OUT[A]) { J.pts[nm][A] = {}; for (const D in OUT[A]) J.pts[nm][A][D] = OUT[A][D].map(r => r.pts && r.pts[nm] || null) } }
for (const A in OUT) { J.anims[A] = {}; for (const D in OUT[A]) { J.anims[A][D] = OUT[A][D].map(r => [r.at.x, r.at.y, r.im.w, r.im.h, r.ax, r.ay]);
  if (OUT[A][D].some(r => r.fist)) { (J.fist[A] = J.fist[A] || {})[D] = OUT[A][D].map(r => r.fist ? [+(r.fist.x - r.ax).toFixed(1), +(r.fist.y - r.ay).toFixed(1), r.pc.x, r.pc.y, r.pc.im.w, r.pc.im.h, r.piece.px, r.piece.py] : null) } } }
console.log('atlas ' + AW + 'x' + atlas.h + ', ' + items.length + ' pieces, palette ' + K);
if (!DRY && !ONLY) { const od = path.join(ROOT, 'src/assets/bosses'); fs.mkdirSync(od, { recursive: true }); const PI = [[0, 0, 0]].concat(pal), idx = new Uint8Array(atlas.w * atlas.h), key = c => c[0] * 65536 + c[1] * 256 + c[2], pk = new Map(pal.map((c, j) => [key(c), j + 1]));   // palette 0: see-through
  for (let i = 0; i < idx.length; i++) if (atlas.d[i * 4 + 3]) idx[i] = pk.get(key([atlas.d[i * 4], atlas.d[i * 4 + 1], atlas.d[i * 4 + 2]])) || near([atlas.d[i * 4], atlas.d[i * 4 + 1], atlas.d[i * 4 + 2]]) + 1;
  fs.writeFileSync(path.join(od, ID + '.png'), PNG.encodeIndexed(atlas.w, atlas.h, PI.flat(), idx, [0])); fs.writeFileSync(path.join(od, ID + '.json'), JSON.stringify(J) + '\n');
  console.log('wrote src/assets/bosses/' + ID + '.png (' + fs.statSync(path.join(od, ID + '.png')).size + ' bytes) and ' + ID + '.json') }
for (const w of warn) console.log('WARNING ' + w);

// ---- preview: per animation, a row per direction (the walk's first frame, then the frames), x2, on grass, anchors marked ----
const PV = opt('preview'); if (PV) {
  const Z = +(opt('zoom') || 2), rows = []; for (const A in OUT) if (A != C.ref.split('-')[0] || ONLY == A || !ONLY) for (const D of DIRS) if (OUT[A][D]) rows.push([A, D]);
  const ref = (D) => OUT[C.ref.split('-')[0]] && OUT[C.ref.split('-')[0]][D] && OUT[C.ref.split('-')[0]][D][0];
  const cellW = Math.max(...items.filter(i => !i.pc).map(i => i.im.w)) + 8, cellH = Math.max(...items.filter(i => !i.pc).map(i => i.im.h)) + 8, cols = 1 + Math.max(...rows.map(([A, D]) => OUT[A][D].length));
  const pv = PNG.blank(cols * cellW * Z, rows.length * cellH * Z, [60, 74, 58, 255]);
  rows.forEach(([A, D], j) => { [ref(D)].concat(OUT[A][D]).forEach((r, i) => { if (!r) return; const big = PNG.scale(r.im, Z), ox = (i * cellW + cellW / 2) * Z - r.ax * Z, oy = ((j + 1) * cellH - 4) * Z - r.ay * Z;
    for (let y = 0; y < 6 * Z; y++) pv.d.set([230, 230, 90, 255], ((((j + 1) * cellH - 4) * Z + y - 3 * Z) * pv.w + Math.round((i * cellW + cellW / 2) * Z)) * 4);
    PNG.paste(pv, big, Math.round(ox), Math.round(oy));
    for (const nm in r.pts || {}) { const qx = Math.round(ox + (r.pts[nm][0] + r.ax) * Z), qy = Math.round(oy + (r.pts[nm][1] + r.ay) * Z); for (let t = -3; t <= 3; t++) { pv.d.set([255, 60, 200, 255], (qy * pv.w + qx + t) * 4); pv.d.set([255, 60, 200, 255], ((qy + t) * pv.w + qx) * 4) } }
    if (r.fist) { const fx = Math.round(ox + r.fist.x * Z), fy = Math.round(oy + r.fist.y * Z); for (let t = -3; t <= 3; t++) { pv.d.set([40, 255, 80, 255], ((fy) * pv.w + fx + t) * 4); pv.d.set([40, 255, 80, 255], ((fy + t) * pv.w + fx) * 4) } } }) });
  PNG.write(PV, pv); console.log('preview ' + PV + ' (' + rows.length + ' rows)');
}
