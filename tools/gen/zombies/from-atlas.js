#!/usr/bin/env node
// Turns a zombie atlas from ChatGPT (8 figures stacked top to bottom: E, SE, S, SW, W, NW, N, NE, standing, no arms) into
// a zombie body part for the game: src/js/chars/zombie-bodies.js (generated; don't edit by hand).
//   node tools/gen/zombies/from-atlas.js ID SOURCE.png [--px 6] [--preview out.png] [--figs out.png [--wide 40]]
//   --px auto (default) finds the art-pixel size; --rows 0,1,...: which figures to use when there are more than 8
//   --mode fixed: every colour but the skin is kept as drawn (caps, vests, plaid, prints); the legs take the trousers' colour
//   --skinmin K: skin is green-yellow with green >= K x red (default .83; raise it when hair is blonde)
//   --nohands 1: skin at the sides of the torso (hands the atlas drew hanging down) is painted as the top's dark shade
//   --alpha N: pixels at least this opaque are the figure (raise it, e.g. 224, when the background has a faint haze)
//   e.g. node tools/gen/zombies/from-atlas.js walker_m_a tools/gen/zombies/src/walker_male_a_raw.png --preview a.png
// Steps:
// 1. Each figure is found by its transparency and read back to true pixels on its own grid (--px source pixels per art
//    pixel; the phase is searched so every block is one colour), then stood in a 32x46 cell with the feet on row 43.
// 2. Every pixel is sorted into a material by colour (outline, skin, hair, shirt, blood, eyes, jeans, shoes) and a shade
//    within it, written as the letters of chars/zombie-parts.js, so the game can recolour skin, hair and shirt.
// 3. The upper body (head to the shirt's hem) becomes the body part; the jeans and shoes give the colour ramps the leg
//    rig paints walking legs with. The atlas's own colours become ramps named after the ID (e.g. cloth 'walker_m_a').
// Sources stay in tools/gen/zombies/src/. Re-running replaces that ID's entry and keeps the others.
const fs = require('fs'), path = require('path');
const PNG = require('../../lib/png');
const ROOT = path.join(__dirname, '..', '..', '..'), OUT = path.join(ROOT, 'src', 'js', 'chars', 'zombie-bodies.js');
const args = process.argv.slice(2), ID = args[0], SRC = args[1];
const opt = (k, d) => { const i = args.indexOf('--' + k); return i > 0 ? args[i + 1] : d };
if (!ID || !SRC) { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 4).map(l => l.slice(3)).join('\n')); process.exit(2) }
const im = PNG.read(SRC), AL = +opt('alpha', 128); let P = opt('px', 'auto') == 'auto' ? 0 : +opt('px'); const PX0 = P;
const SKMIN = +opt('skinmin', .8), _c = 0, CW = 32, CH = 46, FOOT = 43, MODE = opt('mode', 'tee');
// --mode tee: one shirt colour and jeans (Male A). --mode layered: a top colour (x y z, e.g. a cardigan), a light second
// layer (u v, e.g. a blouse) and a skirt (K L, painted from the bottom's ramp) with bare legs under it (Female A).
const A = (x, y) => (y * im.w + x) * 4;
// ---------- 1. figures back to true pixels ----------
const rowOn = y => { let n = 0; for (let x = 0; x < im.w; x++) if (im.d[A(x, y) + 3] > AL) n++; return n > 2 };
const segs = []; for (let y = 0; y < im.h; y++) if (rowOn(y)) { const s = y; while (y < im.h && rowOn(y)) y++; if (y - s > 30) segs.push([s, y]) }
if (opt('rows', null)) { const pick = opt('rows').split(',').map(Number); const s2 = pick.map(i => segs[i]); segs.length = 0; segs.push(...s2) }
if (segs.length != 8) { console.error('expected 8 figures stacked top to bottom, found ' + segs.length); process.exit(1) }
function sample(ox, oy, y0, y1, x0, x1) {
  const H = Math.floor((y1 - oy) / P) + 1, W = Math.floor((x1 - ox) / P) + 1, o = PNG.blank(W, H); let cost = 0, n = 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const ya = Math.floor(oy + j * P + 1.2), yb = Math.floor(oy + (j + 1) * P - 1.2), xa = Math.floor(ox + i * P + 1.2), xb = Math.floor(ox + (i + 1) * P - 1.2);
    const px = []; let al = 0, cnt = 0;
    for (let y = ya; y < yb; y++) for (let x = xa; x < xb; x++) { if (x < 0 || y < 0 || x >= im.w || y >= im.h) continue; const k = A(x, y); al += im.d[k + 3] > AL ? 255 : 0; cnt++; if (im.d[k + 3] > AL) px.push([im.d[k], im.d[k + 1], im.d[k + 2]]) }
    if (!cnt || al / cnt < 128 || !px.length) continue;
    const bins = new Map(); for (const c of px) { const q = (c[0] >> 3) << 10 | (c[1] >> 3) << 5 | (c[2] >> 3); bins.set(q, (bins.get(q) || []).concat([c])) }
    let best = null; for (const v of bins.values()) if (!best || v.length > best.length) best = v;
    const m = [0, 1, 2].map(k => Math.round(best.reduce((s, c) => s + c[k], 0) / best.length));
    o.d.set([m[0], m[1], m[2], 255], (j * W + i) * 4);
    let sd = 0; for (let k = 0; k < 3; k++) { const mu = px.reduce((s, c) => s + c[k], 0) / px.length; sd += Math.sqrt(px.reduce((s, c) => s + (c[k] - mu) ** 2, 0) / px.length) } cost += sd; n++;
  }
  return { o, c: cost / Math.max(1, n) };
}
// --px auto: the art-pixel size is the one whose blocks are most even in colour on the first figure
if (!P) { let best = null; const [y0, y1] = segs[0]; let x0 = im.w, x1 = 0; for (let y = y0; y < y1; y++) for (let x = 0; x < im.w; x++) if (im.d[A(x, y) + 3] > AL) { x0 = Math.min(x0, x); x1 = Math.max(x1, x) }
  for (let p = 3.5; p <= 8.01; p += .1) { P = p; let b2 = null; for (let ox = x0 - p; ox <= x0; ox += 1) for (let oy = y0 - p; oy <= y0; oy += 1) { const r = sample(ox, oy, y0, y1, x0, x1); if (!b2 || r.c < b2) b2 = r.c } const h = (y1 - y0) / p; if (h >= 39 && h <= 45 && (!best || b2 < best[0])) best = [b2, p] }
  P = best ? best[1] : 4; console.log('art pixel size', P.toFixed(1)) }
const FIGS = [];
const cells = segs.map(([y0, y1]) => {
  let x0 = im.w, x1 = 0; for (let y = y0; y < y1; y++) for (let x = 0; x < im.w; x++) if (im.d[A(x, y) + 3] > AL) { x0 = Math.min(x0, x); x1 = Math.max(x1, x) }
  let best = null;
  for (let ox = x0 - P; ox <= x0; ox += 1) for (let oy = y0 - P; oy <= y0; oy += 1) { const r = sample(ox, oy, y0, y1, x0, x1); if (!best || r.c < best.c) best = r }
  const o = best.o; let bx0 = o.w, bx1 = -1, by0 = o.h, by1 = -1;
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) if (o.d[(y * o.w + x) * 4 + 3]) { bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by0 = Math.min(by0, y); by1 = Math.max(by1, y) }
  const f = PNG.crop(o, bx0, by0, bx1 - bx0 + 1, by1 - by0 + 1), c = PNG.blank(CW, CH);
  FIGS.push(f);                                                              // --figs: the whole figure, before the cell crops it
  PNG.paste(c, f, 16 - Math.floor(f.w / 2), FOOT - f.h + 1);
  return c;
});
// light grey haze left round the figure by the background (not the eyes: those are inside the outline): cleared
cells.forEach(c => { for (let pass = 0; pass < 2; pass++) { const kill = [];
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const i = (y * CW + x) * 4; if (!c.d[i + 3]) continue;
    const r = c.d[i], g = c.d[i + 1], b = c.d[i + 2], L = r * .3 + g * .59 + b * .11, sat = Math.max(r, g, b) - Math.min(r, g, b);
    const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const X = x + dx, Y = y + dy; return X < 0 || Y < 0 || X >= CW || Y >= CH || !c.d[(Y * CW + X) * 4 + 3] });
    if (edge && L > 150 && sat < 30) kill.push(i) }
  for (const i of kill) c.d[i + 3] = 0 } });
// the waist over the hips: shift a direction's picture sideways so the middle of its last rows (the waist) sits over the
// rig's legs (x 16), or the torso leans back or forward off the legs (side views showed it). Returns the shift.
function alignWaist(rows, hem) { let n = 0, sx = 0; for (let y = Math.max(0, hem - 3); y <= hem; y++) for (let x = 0; x < CW; x++) if (rows[y][x] != '.') { n++; sx += x + .5 }
  const dx = n ? Math.round(16 - sx / n) : 0; if (!dx) return 0;
  for (let y = 0; y < rows.length; y++) rows[y] = dx > 0 ? ('.'.repeat(dx) + rows[y]).slice(0, CW) : (rows[y].slice(-dx) + '.'.repeat(-dx));
  return dx }
// ---------- 2. materials and shades ----------
function mat(r, g, b, zone) {
  const mx = Math.max(r, g, b), L = r * .3 + g * .59 + b * .11;
  if (mx < 50) return '#';
  if (r > g * 2.2 && r > 80) return 'r';
  if (r > 215 && g > 200 && b < g * .82) return 'e';            // glowing yellow eyes (brighter than any skin)
  if (b > r + 4) return 'j';
  const shirt = b >= g * .84 && L > 92, skin = g >= r * SKMIN && b < g * .86;
  if (zone == 'head') return L > 200 && Math.max(r, g, b) - Math.min(r, g, b) < 40 ? 'e' : r > g * 1.9 && r > 110 ? 'r' : (skin || (g >= r * .72 && L > 95)) ? 's' : 'h';   // white eyes, the mouth, lighter warm skin                       // no shirt colours in the head (dark red-brown hair)
  if (zone == 'body' && MODE == 'layered') return skin ? 's' : L > 150 ? 'u' : r > g * 1.25 && L > 60 ? 'x' : 'k';
  if (zone == 'body') return skin ? 's' : 'x';                       // no hair in the torso (shirt folds)
  return shirt ? 'x' : skin ? 's' : 'h';
}
// per figure: the shirt's first row (strictly light shirt pixels) and its last row above the jeans
const strictShirt = MODE == 'layered' ? (r, g, b) => r > g * 1.25 && r < g * 2 && r * .3 + g * .59 + b * .11 > 60 && r > 90 : (r, g, b) => b >= g * .84 && r * .3 + g * .59 + b * .11 > 140 && !(b > r + 4);
const ZONE = cells.map(c => {
  const cnt = (y, f) => { let n = 0; for (let x = 6; x < 26; x++) { const i = (y * CW + x) * 4; if (c.d[i + 3] && f(c.d[i], c.d[i + 1], c.d[i + 2])) n++ } return n };
  let top = 40; for (let y = MODE == 'layered' ? 19 : 12; y < 36; y++) if (cnt(y, strictShirt) >= (MODE == 'layered' ? 7 : 3)) { top = y; break }   // layered: wider than a bloody mouth
  let hem = top;
  if (MODE == 'layered') { for (let y = top; y < 37; y++) if (cnt(y, (r, g, b) => Math.max(r, g, b) >= 50 && !(g >= r * .8 && b < g * .86)) >= 3) hem = y }   // the skirt's last row
  else for (let y = top; y < 38; y++) { if (cnt(y, (r, g, b) => b > r + 4) >= 4) break; hem = y }
  if (top >= 36) top = 22;                                       // not found (a view with little of the top showing)
  if (hem < top || hem > 36) hem = Math.min(34, top + 10);
  return { top, hem };
});
const zoneOf = (ci, y) => y < ZONE[ci].top ? 'head' : 'body';
const LUM = c => c[0] * .3 + c[1] * .59 + c[2] * .11;
const byMat = {}; cells.forEach((c, ci) => { for (let i = 0; i < c.d.length; i += 4) if (c.d[i + 3]) { const y = Math.floor(i / 4 / CW), m = y > ZONE[ci].hem + 1 ? mat(c.d[i], c.d[i + 1], c.d[i + 2]) : mat(c.d[i], c.d[i + 1], c.d[i + 2], zoneOf(ci, y)); (byMat[m] = byMat[m] || []).push([c.d[i], c.d[i + 1], c.d[i + 2]]) } });
// shade levels per material: split by luminance into n equal-count bands; the ramp is each band's mean colour
const LEV = { s: ['1', '2', '3', '4'], h: ['a', 'b', 'c'], x: ['x', 'y', 'z'], u: ['u', 'v'], k: ['K', 'L'], r: ['r', 'R'], j: ['jl', 'jm', 'jd'] };
const cuts = {}, ramps = {};
for (const m in LEV) {
  const v = (byMat[m] || []).slice().sort((p, q) => LUM(q) - LUM(p)), n = LEV[m].length; if (!v.length) continue;
  cuts[m] = []; ramps[m] = [];
  for (let k = 0; k < n; k++) { const part = v.slice(Math.floor(k * v.length / n), Math.floor((k + 1) * v.length / n)); cuts[m].push(LUM(part[part.length - 1] || v[v.length - 1])); ramps[m].push([0, 1, 2].map(i => Math.round(part.reduce((s, c) => s + c[i], 0) / Math.max(1, part.length)))) }
}
const shade = (m, c) => { const L = LUM(c), cs = cuts[m]; for (let k = 0; k < cs.length; k++) if (L >= cs[k] - .01) return LEV[m][k]; return LEV[m][LEV[m].length - 1] };
// ---------- 3. the body part ----------
const D8 = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'], USE = ['S', 'SE', 'E', 'NE', 'N'];
const part = { src: path.relative(ROOT, SRC) }, geo = {};
// the hem: the lowest row whose middle is still shirt (below it the rig's jeans take over)
for (const dk of USE) {
  const ci = D8.indexOf(dk), c = cells[ci], Z = ZONE[ci], at = (x, y) => { const i = (y * CW + x) * 4; return c.d[i + 3] ? mat(c.d[i], c.d[i + 1], c.d[i + 2], zoneOf(ci, y)) : '.' };
  const hem = Z.hem, rows = [];
  for (let y = 0; y <= hem + 1; y++) { let s = ''; for (let x = 0; x < CW; x++) { const i = (y * CW + x) * 4, m = at(x, y); s += y > hem && m != '#' ? '.' : m == '.' || m == 'j' ? '.' : m == '#' || m == 'e' ? m : shade(m, [c.d[i], c.d[i + 1], c.d[i + 2]]) } rows.push(s) }
  // the hem's outline row: only under shirt pixels, so no stray jeans edges are kept
  rows[hem + 1] = rows[hem + 1].split('').map((ch, x) => ch == '#' && rows[hem][x] != '.' && rows[hem][x] != '#' ? '#' : '.').join('');
  // shoulders: the shirt's widest row among its first three
  let best = [0, 0, -1]; for (let y = Z.top; y <= Z.top + 2; y++) { let x0 = 99, x1 = -1; for (let x = 0; x < CW; x++) if (/[xr]/.test(at(x, y))) { x0 = Math.min(x0, x); x1 = Math.max(x1, x) } if (x1 - x0 > best[2]) best = [x0, x1, x1 - x0] }
  if (opt('nohands', 0)) for (let y = Z.top + 4; y <= hem; y++) { const r = rows[y].split(''); let x0 = r.findIndex(ch => ch != '.'), x1 = r.length - 1 - [...r].reverse().findIndex(ch => ch != '.');
    for (let x = 0; x < r.length; x++) if (/[1-4]/.test(r[x]) && (x - x0 <= 2 || x1 - x <= 2)) r[x] = 'z'; rows[y] = r.join('') }
  // clean-up: loose one-pixel strands hanging beside the face (hair wisps, background bits): a coloured pixel with nothing
  // on its left and right, or a pixel with at most one neighbour, goes (twice over)
  for (let pass = 0; pass < 2; pass++) { const g = rows.map(r => r.split('')), on = (x, y) => g[y] && g[y][x] && g[y][x] != '.';
    for (let y = 0; y < g.length; y++) for (let x = 0; x < CW; x++) { if (!on(x, y)) continue; const n = on(x - 1, y) + on(x + 1, y) + on(x, y - 1) + on(x, y + 1);
      if (n <= 1 || (g[y][x] != '#' && !on(x - 1, y) && !on(x + 1, y))) rows[y] = rows[y].slice(0, x) + '.' + rows[y].slice(x + 1) } }
  // a closed-mouth copy: the mouth (red inside the lower face, with the teeth and dark around it) becomes skin with one
  // dark line through its middle
  let closed = null; {
    // the mouth: dark (inside the outline) or red pixels in the lower face, in runs of at least 2, near the face's middle
    const g = rows.map(r => r.split('')), edge = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !g[y + dy] || !g[y + dy][x + dx] || g[y + dy][x + dx] == '.');
    const skinNear = (x, y) => { let l = 0, r = 0; for (let k = 1; k <= 3; k++) { if (/[1-4]/.test((g[y] || [])[x - k] || '')) l = 1; if (/[1-4]/.test((g[y] || [])[x + k] || '')) r = 1 } return l && r };
    const cand = (x, y) => g[y] && g[y][x] && (/[rR]/.test(g[y][x]) || (g[y][x] == '#' && !edge(x, y)) || (/[ac]/.test(g[y][x]) && skinNear(x, y)));
    // the window: from 2 rows under the eyes down 6 rows (where the eyes are; else above the shirt)
    let eyeY = -1; for (let y = 0; y < Z.top; y++) if (g[y].includes('e')) eyeY = y;
    const wy0 = eyeY >= 0 ? eyeY + 2 : Z.top - 5, wy1 = eyeY >= 0 ? Math.min(Z.top - 1, eyeY + 7) : Z.top - 1;
    const C = []; for (let y = wy0; y <= wy1; y++) for (let x = 3; x < CW - 3; x++) if (cand(x, y)) C.push([x, y]);
    // connected groups; the mouth is the biggest one reaching the lowest rows, at most 7 wide
    const seen = new Set(), key = (x, y) => x + ',' + y, inC = new Set(C.map(p => key(p[0], p[1]))); let R = null;
    for (const p of C) { if (seen.has(key(...p))) continue; const grp = [], st = [p]; seen.add(key(...p));
      while (st.length) { const [x, y] = st.pop(); grp.push([x, y]); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(x + dx, y + dy); if (inC.has(k) && !seen.has(k)) { seen.add(k); st.push([x + dx, y + dy]) } } }
      const w = Math.max(...grp.map(q => q[0])) - Math.min(...grp.map(q => q[0])), low = Math.max(...grp.map(q => q[1]));
      if (grp.length >= 3 && w <= 7 && (!R || grp.length > R.length)) R = grp }
    if (R) { const x0 = Math.min(...R.map(p => p[0])), x1 = Math.max(...R.map(p => p[0])), y0 = Math.min(...R.map(p => p[1])), y1 = Math.max(...R.map(p => p[1])), mid = Math.round((y0 + y1) / 2);
      { for (let y = y0 - 2; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) if (g[y] && g[y][x] && g[y][x] != '.' && !edge(x, y) && ((y >= y0 && y <= y1 && x >= x0 && x <= x1 && /[#ac]/.test(g[y][x])) || /[rRe]/.test(g[y][x]) && !(y < y0 && g[y][x] == 'e'))) g[y][x] = y == mid && x >= x0 && x <= x1 ? '#' : '3';   // the red lips and teeth round it too
        closed = g.map(r => r.join('')) } } }
  const sh = alignWaist(rows, hem); if (closed) alignWaist(closed, hem);
  part[dk] = { x: 0, y: 0, rows, closed, sh };
  geo[dk] = { cx: (best[0] + best[1] + 1) / 2 + sh, half: Math.max(3, (best[1] - best[0] + 1) / 2 - 1.5), shy: Z.top + 1, hem };
}
const EYE = byMat.e && byMat.e.length ? [0, 1, 2].map(i => Math.round(byMat.e.reduce((a, c) => a + c[i], 0) / byMat.e.length)) : null;
const RAMP = { eye: EYE, skin: ramps.s, hair: ramps.h, cloth: ramps.x, cloth2: ramps.u, pants: MODE == 'layered' ? ramps.k && [ramps.k[0], ramps.k[0], ramps.k[1]] : ramps.j && [ramps.j[0], ramps.j[1], ramps.j[2]] };
// shoes: the darkest-but-not-outline colours of the bottom rows
{ const v = []; cells.forEach(c => { for (let y = 39; y <= 42; y++) for (let x = 0; x < CW; x++) { const i = (y * CW + x) * 4; if (c.d[i + 3] && mat(c.d[i], c.d[i + 1], c.d[i + 2]) == 'h') v.push([c.d[i], c.d[i + 1], c.d[i + 2]]) } });
  v.sort((p, q) => LUM(q) - LUM(p)); const h = v.length >> 1; const mean = a => [0, 1, 2].map(i => Math.round(a.reduce((s, c) => s + c[i], 0) / Math.max(1, a.length)));
  if (v.length) RAMP.shoe = [mean(v.slice(0, h)), mean(v.slice(h))] }
// ---------- fixed mode: skin recolourable, everything else kept as drawn ----------
let FIXED = null;
if (MODE == 'fixed') {
  const SK = +opt('skinmin', .83), isSkin = (r, g, b) => g >= r * SK && b < g * .86 && Math.max(r, g, b) >= 50;
  const CH8 = 'ABCDEFHIJMNOPQSTUVWXYZdfhijklnoqsw'.split('');
  // the palette of everything that isn't skin or outline: k-means on all 8 figures (k up to the free letters)
  const px = []; cells.forEach(c => { for (let i = 0; i < c.d.length; i += 4) if (c.d[i + 3]) { const r = c.d[i], g = c.d[i + 1], b = c.d[i + 2]; if (Math.max(r, g, b) >= 50 && !isSkin(r, g, b)) px.push([r, g, b]) } });
  const K = Math.min(24, CH8.length); let C = []; for (let k = 0; k < K; k++) C.push(px[Math.floor((k + .5) * px.length / K)].slice());
  px.sort((p, q) => LUM(p) - LUM(q)); C = []; for (let k = 0; k < K; k++) C.push(px[Math.floor((k + .5) * px.length / K)].slice());
  const near = c => { let bi = 0, bd = 1e9; C.forEach((q, i) => { const d = (q[0] - c[0]) ** 2 + (q[1] - c[1]) ** 2 + (q[2] - c[2]) ** 2; if (d < bd) { bd = d; bi = i } }); return bi };
  for (let it = 0; it < 8; it++) { const S = C.map(() => [0, 0, 0, 0]); for (const c of px) { const i = near(c); S[i][0] += c[0]; S[i][1] += c[1]; S[i][2] += c[2]; S[i][3]++ } C = C.map((q, i) => S[i][3] ? [S[i][0] / S[i][3], S[i][1] / S[i][3], S[i][2] / S[i][3]].map(Math.round) : q) }
  const sk = []; cells.forEach(c => { for (let i = 0; i < c.d.length; i += 4) if (c.d[i + 3] && isSkin(c.d[i], c.d[i + 1], c.d[i + 2])) sk.push([c.d[i], c.d[i + 1], c.d[i + 2]]) });
  sk.sort((p, q) => LUM(q) - LUM(p)); const skR = [0, 1, 2, 3].map(k => { const part = sk.slice(Math.floor(k * sk.length / 4), Math.floor((k + 1) * sk.length / 4)); return [0, 1, 2].map(i => Math.round(part.reduce((s, c) => s + c[i], 0) / Math.max(1, part.length))) });
  const skCut = [0, 1, 2].map(k => LUM(sk[Math.floor((k + 1) * sk.length / 4) - 1]));
  const letter = (r, g, b) => { if (Math.max(r, g, b) < 50) return '#'; if (isSkin(r, g, b)) { const L = LUM([r, g, b]); return L >= skCut[0] ? '1' : L >= skCut[1] ? '2' : L >= skCut[2] ? '3' : '4' } return CH8[near([r, g, b])] };
  const fix = {}; C.forEach((c, i) => fix[CH8[i]] = c);
  const part = { src: path.relative(ROOT, SRC) }, geo = {}, pantsPx = [], shoePx = [], sleevePx = [];
  const eyeOf = c => { let ey = -1; for (let y = 6; y < 26; y++) for (let x = 0; x < CW; x++) { const i = (y * CW + x) * 4; if (c.d[i + 3] && LUM([c.d[i], c.d[i + 1], c.d[i + 2]]) > 200 && !isSkin(c.d[i], c.d[i + 1], c.d[i + 2])) ey = Math.max(ey, y) } return ey };
  const eyes = D8.map((dk, ci) => eyeOf(cells[ci])), eyeAvg = Math.round(eyes.filter(e => e > 0).reduce((a, b) => a + b, 0) / Math.max(1, eyes.filter(e => e > 0).length));
  for (const dk of USE) {
    const ci = D8.indexOf(dk), c = cells[ci], at = (x, y) => { const i = (y * CW + x) * 4; return c.d[i + 3] ? [c.d[i], c.d[i + 1], c.d[i + 2]] : null };
    // the trousers: the commonest colour of the thighs (rows 34-37, middle columns), then up while rows keep it
    const cnt = new Map(); for (let y = 34; y <= 37; y++) for (let x = 9; x < 24; x++) { const v = at(x, y); if (v && Math.max(...v) >= 50 && !isSkin(...v)) { const k = near(v); cnt.set(k, (cnt.get(k) || 0) + 1) } }
    const pk = [...cnt.entries()].sort((a, b) => b[1] - a[1])[0], pc = pk ? C[pk[0]] : null;
    const isP = v => v && pc && Math.abs(LUM(v) - LUM(pc)) < 40 && (v[0] - pc[0]) ** 2 + (v[1] - pc[1]) ** 2 + (v[2] - pc[2]) ** 2 < 2600;
    let hem = 30; if (pc) { let y = 37; while (y > 24) { let n = 0; for (let x = 9; x < 24; x++) if (isP(at(x, y))) n++; if (n < 3) break; y-- } hem = Math.max(29, Math.min(31, y)) }   // 29-31: the rig's legs start at the belt row (29); a lower hem shortens them (looks seated)
    if (+opt('hem', 0)) hem = +opt('hem');
    for (let y = hem + 1; y <= 38; y++) for (let x = 0; x < CW; x++) { const v = at(x, y); if (isP(v)) pantsPx.push(v) }
    for (let y = 40; y <= 42; y++) for (let x = 0; x < CW; x++) { const v = at(x, y); if (v && Math.max(...v) >= 50 && !isP(v) && !isSkin(...v)) shoePx.push(v) }
    // --legs keep (big bodies): the drawn legs stay in the picture down to the feet; the game waddles them instead of
    // drawing rig legs (their legs are short and wide, the rig's are a walker's)
    const KEEP = opt('legs', '') == 'keep', yEnd = KEEP ? CH - 1 : hem + 1;
    const rows = []; for (let y = 0; y <= yEnd; y++) { let r = ''; for (let x = 0; x < CW; x++) { const v = at(x, y); r += !v || (!KEEP && y > hem && Math.max(...v) >= 50) ? '.' : letter(...v) } rows.push(r) }
    if (!KEEP) rows[hem + 1] = rows[hem + 1].split('').map((ch, x) => ch == '#' && rows[hem][x] != '.' && rows[hem][x] != '#' ? '#' : '.').join('');
    for (let pass = 0; pass < 2; pass++) { const g = rows.map(r => r.split('')), on = (x, y) => g[y] && g[y][x] && g[y][x] != '.';
      for (let y = 0; y < g.length; y++) for (let x = 0; x < CW; x++) { if (!on(x, y)) continue; const n = on(x - 1, y) + on(x + 1, y) + on(x, y - 1) + on(x, y + 1);
        if (n <= 1 || (g[y][x] != '#' && !on(x - 1, y) && !on(x + 1, y))) rows[y] = rows[y].slice(0, x) + '.' + rows[y].slice(x + 1) } }
    const ey = eyes[ci] > 0 ? eyes[ci] : eyeAvg, shy = Math.max(20, Math.min(26, ey + 8));
    let x0 = 99, x1 = -1; for (let x = 0; x < CW; x++) if (rows[Math.min(shy + 1, rows.length - 1)][x] != '.') { x0 = Math.min(x0, x); x1 = Math.max(x1, x) }
    if (dk == 'S') for (let y = shy; y <= shy + 5; y++) for (const x of [x0 + 1, x1 - 1]) { const v = at(x, y); if (v && Math.max(...v) >= 50 && !isSkin(...v)) sleevePx.push(v) }
    if (+opt('nohands', 0)) for (let y = shy + 3; y <= hem; y++) { const r = rows[y].split(''); const a0 = r.findIndex(ch => ch != '.'), a1 = r.length - 1 - [...r].reverse().findIndex(ch => ch != '.');
      for (let x = 0; x < r.length; x++) if (/[1-4]/.test(r[x]) && (x - a0 <= 2 || a1 - x <= 2)) { const nb = r[x - 1] && /[A-Za-z]/.test(r[x - 1]) && !/[1-4]/.test(r[x - 1]) ? r[x - 1] : r[x + 1] && /[A-Za-z]/.test(r[x + 1]) ? r[x + 1] : '#'; r[x] = nb } rows[y] = r.join('') }
    const sh = alignWaist(rows, hem); x0 += sh; x1 += sh;
    part[dk] = { x: 0, y: 0, rows, sh };
    geo[dk] = { cx: (x0 + x1 + 1) / 2, half: Math.max(3, (x1 - x0 + 1) / 2 - 1.5), shy, hem };
  }
  const ramp3 = v => { v = v.slice().sort((p, q) => LUM(q) - LUM(p)); return [0, 1, 2].map(k => { const part = v.slice(Math.floor(k * v.length / 3), Math.floor((k + 1) * v.length / 3)); return [0, 1, 2].map(i => Math.round(part.reduce((s, c) => s + c[i], 0) / Math.max(1, part.length))) }) };
  const sl = sleevePx.length ? ramp3(sleevePx) : null, sh = shoePx.length ? ramp3(shoePx) : null;
  FIXED = { part, geo, legs: opt('legs', '') == 'keep' ? 1 : undefined, ramp: { skin: skR, pants: pantsPx.length ? ramp3(pantsPx) : null, shoe: sh && [sh[0], sh[2]], cloth: sl, fix } };
  for (const dk of USE) console.log(dk, JSON.stringify(geo[dk]));
}
// ---------- write src/js/chars/zombie-bodies.js ----------
let cur = {}; if (fs.existsSync(OUT)) { const m = fs.readFileSync(OUT, 'utf8').match(/\/\*DATA\*\/([\s\S]*)\/\*END\*\//); if (m) cur = JSON.parse(m[1]) }
// ---------- 4. every direction's head at the same height, and garments that can change colour ----------
// ChatGPT draws the 5 directions a little taller or shorter (a figure 3 px taller in the side view), but the game's legs
// are the same in every direction, so the zombie would grow and shrink as it turns. Each direction's top is brought to
// the middle height of the five by taking out or doubling torso rows (the most alike neighbours, never two together),
// so the head, the hem and the legs keep their size. --level 0 turns it off.
const PT = FIXED ? FIXED.part : part, GE = FIXED ? FIXED.geo : geo;
const topOf = R => R.findIndex(r => /[^.]/.test(r));
function levelHeads(P, G) {
  const ks = USE.filter(dk => P[dk]), tops = {}; ks.forEach(dk => tops[dk] = topOf(P[dk].rows));
  const hs = ks.map(dk => tops[dk]).sort((a, b) => a - b), aim = hs[hs.length >> 1], log = [];
  if (opt('level', '1') == '0') return;
  for (const dk of ks) {
    const d = aim - tops[dk]; if (!d) continue;
    const R = P[dk].rows, diff = y => { let n = 0; for (let x = 0; x < CW; x++) if (R[y][x] != R[y + 1][x]) n++; return n };
    const y0 = tops[dk] + 15, y1 = G[dk].hem - 2, cand = [];   // under the chin, above the hem
    for (let y = y0; y <= y1; y++) cand.push([diff(y), Math.abs(y - (y0 + y1) / 2), y]);
    cand.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const pick = [];
    for (const c of cand) { if (pick.length >= Math.abs(d)) break; if (pick.every(y => Math.abs(y - c[2]) > 1)) pick.push(c[2]) }
    if (pick.length < Math.abs(d) || (d < 0 && tops[dk] < -d)) { log.push(dk + ' kept'); continue }
    pick.sort((a, b) => b - a);                                       // bottom first, so the picked rows keep their place
    for (const R2 of [R, P[dk].closed].filter(Boolean)) {
      const empty = '.'.repeat(CW);
      for (const y of pick) { if (d > 0) { R2.splice(y, 1); R2.unshift(empty) } else { R2.splice(y, 0, R2[y]); R2.shift() } } }
    G[dk].shy += Math.sign(d) * pick.filter(y => y >= G[dk].shy).length; log.push(dk + (d > 0 ? ' -' : ' +') + Math.abs(d));
  }
  console.log('heads level at row ' + aim + (log.length ? ': ' + log.join(', ') : ''));
}
// --despur 1 (JPEG sheets): specks and spurs of outline left by the background round a figure go: loose groups of dark
// pixels that touch no part of the body, and the tips of one-pixel spurs (twice). Big dark areas (black trousers) stay.
if (+opt('despur', 0)) { let n = 0; for (const dk of USE) { if (!PT[dk]) continue; for (const R of [PT[dk].rows, PT[dk].closed].filter(Boolean)) {
  const g = R.map(r => r.split('')), H2 = g.length, body = (x, y) => g[y] && g[y][x] && g[y][x] != '.' && g[y][x] != '#', dark = (x, y) => g[y] && g[y][x] == '#';
  const seen = g.map(r => r.map(() => 0));
  for (let y = 0; y < H2; y++) for (let x = 0; x < CW; x++) { if (!dark(x, y) || seen[y][x]) continue; const grp = [], st = [[x, y]]; seen[y][x] = 1; let touch = false;
    while (st.length) { const [px, py] = st.pop(); grp.push([px, py]); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const qx = px + dx, qy = py + dy; if (body(qx, qy)) touch = true; else if (dark(qx, qy) && !seen[qy][qx]) { seen[qy][qx] = 1; st.push([qx, qy]) } } }
    if (!touch) for (const [px, py] of grp) { g[py][px] = '.'; n++ } }
  for (let k = 0; k < 2; k++) for (let y = 0; y < H2; y++) for (let x = 0; x < CW; x++) if (dark(x, y)) {
    let n4 = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (dark(x + dx, y + dy) || body(x + dx, y + dy)) n4++;
    let b8 = false; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && body(x + dx, y + dy)) b8 = true;
    if (n4 <= 1 && !b8) { g[y][x] = '.'; n++ } }
  g.forEach((r, y) => R[y] = r.join('')) } }
  console.log('despur: ' + n + ' specks taken away') }
levelHeads(PT, GE);
// --shy N: the shoulder row (where the arms join), N rows under the top of the head, in every direction. For atlases where
// it isn't found well (the hoodie and long hair put it too low, so the arms hung at the waist)
if (+opt('shy', 0)) for (const dk of USE) if (PT[dk]) GE[dk].shy = topOf(PT[dk].rows) + +opt('shy');
// --garb "hat:h0-12,s.4,head;flannel:h0-12,s.4,body;vest:h20-32,s.4,body" (fixed mode): the garments a look may recolour.
// Each is picked out by its colours (h hue range in degrees, wrapping if the first is bigger; s saturation and l lightness
// ranges, 0-1, a single number is a minimum), where it is (head: the top 11 rows; body: from 17 rows under the top; all; or y<N / y>=N, rows from the top) and
// size (n: the smallest patch kept, default 6, so a mouth or a blood drop the same colour isn't taken). The first garment
// that fits a pixel gets it. A garment's pixels get letters of their own, listed in garb (the drawn colours), which the
// game shades into a ramp's colour (chars/zombie-looks.js zlGarb). A garment named hair takes hair ramps.
function garments(P, G, fix, spec) {
  const HSL = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2; let h = 0, s = 0;
    if (M != m) { const d = M - m; s = l > .5 ? d / (2 - M - m) : d / (M + m); h = (M == r ? (g - b) / d + (g < b ? 6 : 0) : M == g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 } return [h, s, l] };
  const rng = (v, d) => { if (v == null) return d; const p = v.split('-').map(Number); return p.length > 1 ? p : [p[0], d[1]] };
  const GS = spec.split(';').filter(Boolean).map(t => { const [name, rest] = t.split(':'), o = { name, h: [0, 360], s: [0, 1], l: [0, 1], zone: 'all', n: 6 };
    for (const c of (rest || '').split(',')) { if (/^(head|body|all|y<\d+|y>=\d+)$/.test(c)) o.zone = c; else if (/^h/.test(c)) o.h = rng(c.slice(1), [0, 360]); else if (/^s/.test(c)) o.s = rng(c.slice(1), [0, 1]); else if (/^l/.test(c)) o.l = rng(c.slice(1), [0, 1]); else if (/^n/.test(c)) o.n = +c.slice(1); else if (c) throw new Error('--garb: unknown ' + c) }
    return o });
  const fits = (o, ch) => { const c = fix[ch]; if (!c) return false; const [h, s, l] = HSL(c), inH = o.h[0] <= o.h[1] ? h >= o.h[0] && h <= o.h[1] : h >= o.h[0] || h <= o.h[1]; return inH && s >= o.s[0] && s <= o.s[1] && l >= o.l[0] && l <= o.l[1] };
  const POOL = '56789!$%&+=?@^~:;<>|()[]{}0_-,`'.split(''), own = {}, garb = {};
  for (const dk of USE) { if (!P[dk]) continue;
    for (const R of [P[dk].rows, P[dk].closed].filter(Boolean)) {
      const at = R.map(r => r.split('')), who = at.map(r => r.map(() => -1));
      at.forEach((r, y) => r.forEach((ch, x) => { const t0 = topOf(R), dy = y - t0, zoneOk = o => o.zone == 'all' || (o.zone == 'head' ? dy < 11 : o.zone == 'body' ? dy >= 17 : /^y<\d+$/.test(o.zone) ? dy < +o.zone.slice(2) : /^y>=\d+$/.test(o.zone) ? dy >= +o.zone.slice(3) : false); who[y][x] = GS.findIndex(o => zoneOk(o) && fits(o, ch)) }));
      const seen = at.map(r => r.map(() => false));
      for (let y = 0; y < at.length; y++) for (let x = 0; x < CW; x++) { const gi = who[y][x]; if (gi < 0 || seen[y][x]) continue;
        const grp = [], st = [[x, y]]; seen[y][x] = true;
        while (st.length) { const [px, py] = st.pop(); grp.push([px, py]); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const qx = px + dx, qy = py + dy; if (who[qy] && who[qy][qx] === gi && !seen[qy][qx]) { seen[qy][qx] = true; st.push([qx, qy]) } } }
        if (grp.length < GS[gi].n) continue;
        for (const [px, py] of grp) { const ch = at[py][px], k = gi + ':' + ch;
          if (!own[k]) { if (!POOL.length) throw new Error('too many garment colours'); own[k] = POOL.shift(); ((garb[GS[gi].name] = garb[GS[gi].name] || {}))[own[k]] = fix[ch]; fix[own[k]] = fix[ch] }
          at[py][px] = own[k] } }
      at.forEach((r, y) => R[y] = r.join('')) } }
  for (const o of GS) console.log('garment ' + o.name + ': ' + (garb[o.name] ? Object.keys(garb[o.name]).length + ' colours' : 'nothing found'));
  return garb;
}
const GARB = FIXED && opt('garb', null) ? garments(PT, GE, FIXED.ramp.fix, opt('garb')) : null;
cur[ID] = Object.assign(FIXED || { part, geo, ramp: RAMP }, GARB ? { garb: GARB } : {});
const js = `//# chars/zombie-bodies.js — zombie bodies made from ChatGPT atlases (generated by tools/gen/zombies/from-atlas.js; don't edit)
// Each entry: part (head and shirt, 5 drawn directions, letters as in chars/zombie-parts.js), geo (per direction: torso
// centre cx, half shoulder width, shoulder row shy, the shirt's last row hem) and ramp (the atlas's own colours).
const ZLBODIES = /*DATA*/${JSON.stringify(cur)}/*END*/;
for (const id in ZLBODIES) { const B = ZLBODIES[id]; ZLP.body = ZLP.body || {}; ZLP.body[id] = Object.assign({ geo: B.geo, legs: B.legs }, B.part);
  for (const k in B.ramp) if (B.ramp[k]) (ZLRAMP[k] = ZLRAMP[k] || {})[id] = B.ramp[k];
  if (B.garb) (ZLRAMP.garb = ZLRAMP.garb || {})[id] = B.garb }

`;
fs.writeFileSync(OUT, js);
console.log('wrote ' + path.relative(ROOT, OUT) + ' (' + Object.keys(cur).join(', ') + ')');
for (const dk of USE) console.log(dk, JSON.stringify(geo[dk]));
console.log('ramps', JSON.stringify(RAMP));
// --figs out.png: every direction's whole figure, as the 32-wide cell cuts it today (top row) and in a WIDE cell (bottom
// row, red lines where the 32 cell ends), to see what a wider cell would keep (--wide 40)
{ const fo = opt('figs', null); if (fo) { const W2 = +opt('wide', 40), K = 4, gap = 4, H = CH, img = PNG.blank((W2 + gap) * FIGS.length * K, (H * 2 + gap) * K), bg = [62, 78, 60, 255], red = [230, 60, 60, 255];
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) img.d.set(bg, (y * img.w + x) * 4);
  const put = (src, ox, oy) => { for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) { const i = (y * src.w + x) * 4; if (!src.d[i + 3]) continue;
    for (let b = 0; b < K; b++) for (let a = 0; a < K; a++) img.d.set([src.d[i], src.d[i + 1], src.d[i + 2], 255], (((oy + y) * K + b) * img.w + (ox + x) * K + a) * 4) } };
  const box = (ox, oy, w, h, c) => { for (let y = oy * K; y < (oy + h) * K; y++) for (const x of [ox * K - 1, (ox + w) * K]) if (x >= 0 && x < img.w) img.d.set(c, (y * img.w + x) * 4) };
  FIGS.forEach((f, i) => { const ox = i * (W2 + gap), c32 = PNG.blank(CW, CH), cw = PNG.blank(W2, CH);
    PNG.paste(c32, f, 16 - Math.floor(f.w / 2), FOOT - f.h + 1); PNG.paste(cw, f, W2 / 2 - Math.floor(f.w / 2), FOOT - f.h + 1);
    put(c32, ox + (W2 - CW) / 2, 0); box(ox + (W2 - CW) / 2, 0, CW, H, [40, 40, 40, 255]);
    put(cw, ox, H + gap); box(ox + (W2 - CW) / 2, H + gap, CW, H, red); box(ox, H + gap, W2, H, [40, 40, 40, 255]) });
  PNG.write(fo, img); console.log('wrote ' + fo + ' (' + FIGS.length + ' figures, widest ' + Math.max(...FIGS.map(f => f.w)) + ' px)') } }
const pv = opt('preview', null);
if (pv) { const k = 8, g = PNG.blank(8 * (CW * k + 8), CH * k, [86, 150, 70, 255]); cells.forEach((c, i) => PNG.paste(g, PNG.scale(c, k), i * (CW * k + 8), 0)); PNG.write(pv, g); console.log('preview', pv) }
