#!/usr/bin/env node
// Dave (Style B, V17 foundation) at screen resolution: builds src/assets/chars/dave.png and src/assets/chars/dave.json.
//   node tools/gen/dave/make.js [--preview out.png]
// 1. V17's pistol body atlas (tools/gen/dave/src/) is brought down to screen resolution by dropping repeated rows and
//    columns (tools/lib/pixel-reduce.js): the figure goes from 49 to 41 px tall, the height V17 showed on screen.
// 2. Small repairs to the upper body (see FIX below).
// 3. Idle: V17's own legs. Walk: 8 frames, legs drawn by the shared leg rig (chars/pixels.js pxLimb) in V17's jeans and
//    boot style: distance-driven stride, heel strike, passing pose with the swinging foot lifted, the hips dropping a pixel at
//    each contact. The upper body (head, jacket, joined denim waist) is V17's, so the waist never splits.
// 4. dave.json: cell size, foot anchor, per-direction shoulder/chest geometry for the arm rig, per-frame body offsets.
const fs = require('fs'), path = require('path');
const PNG = require('../../lib/png'), RD = require('../../lib/pixel-reduce'), L = require('../../lib/chars-lib');
const ROOT = path.join(__dirname, '..', '..', '..');
const SRC = PNG.read(path.join(__dirname, 'src', 'V17_Style_B_Pistol_Atlas.png'));
const SW = 32, SH = 52, DIRS = 8;
const CW = 32, CH = 46, AX = 16, AY = 44;          // output cell, foot anchor (sole bottom edge, body centre)
const LEGX = 2;                                    // legs this much longer than V17's (Dec 6 feedback)
const NECK = 23, WAIST = 34;                      // V17 rows (same in every direction)
const KG = 0.5;                                    // ground foreshortening of the 2.5D camera
const C = { o: [36, 26, 23], jm: [56, 76, 109], jl: [83, 109, 145], jd: [43, 57, 82], jfm: [49, 68, 99], jfl: [70, 93, 128], knee: [188, 139, 101] };

// ---------- 1. reduce ----------
const cellOf = (d, c) => PNG.crop(SRC, c * SW, d * SH, SW, SH);
const RED = [];
for (let d = 0; d < DIRS; d++) {
  const cells = [0, 1, 2, 3, 4].map(c => cellOf(d, c)), face = [];
  for (let y = NECK - 11; y <= NECK - 4; y++) face.push(y);
  const p = RD.plan(cells, { rows: [[3, NECK - 2, 3], [NECK + 1, WAIST - 2, 2], [WAIST + 2, 43, 3]], keep: face, cols: [[9, 22, 1]] });
  RED.push(RD.apply(cellOf(d, 0), 0, 0, SW, SH, p));   // 31 x 44, idle
}
// pad to the output cell (one column on the right)
const IDLE = RED.map(r => { const o = PNG.blank(CW, CH); PNG.paste(o, r, 0, 0); return o });

// ---------- 2. repairs ----------
// FIX: the dark collar stub sticking out left of the neck in the front views (S, SE, SW): V17 left a corner of the old
// jacket collar there. Cleared, and the jacket's own outline closed.
function fix(d, im) {
  const clr = (x, y) => { const i = (y * im.w + x) * 4; im.d[i + 3] = 0 };
  if (d == 1 || d == 2 || d == 3) {
    for (let y = 15; y <= 18; y++) for (let x = 0; x < 9; x++) clr(x, y);
  }
  return im;
}
// FIX: see-through notches at the edge of the face (the far eye and cheek in the S, SE, SW views, where V17 left the
// background showing inside the head's outline). Any gap in rows 3-17 with head both above and below it (within 3 rows)
// and beside it is filled with the face colour next to it, and the new edge gets the outline.
function fillNotches(im, y0, y1) {
  const on = (x, y) => x >= 0 && y >= 0 && x < im.w && y < im.h && im.d[(y * im.w + x) * 4 + 3] > 0;
  const col = (x, y) => im.d.subarray((y * im.w + x) * 4, (y * im.w + x) * 4 + 3);
  const dark = (x, y) => { const c = col(x, y); return c[0] + c[1] + c[2] < 120 };
  const add = [];
  for (let y = y0; y <= y1; y++) for (let x = 0; x < im.w; x++) {
    if (on(x, y)) continue;
    let up = 0, dn = 0; for (let k = 1; k <= 3; k++) { if (on(x, y - k)) up = 1; if (on(x, y + k)) dn = 1 }
    if (!(up && dn && (on(x - 1, y) || on(x + 1, y)))) continue;
    // colour: the nearest light (not outline) pixel in this row toward the face, else above/below
    let c = null; for (let k = 1; k <= 4 && !c; k++) for (const [X, Y] of [[x - k, y], [x + k, y], [x, y - k], [x, y + k]]) if (!c && on(X, Y) && !dark(X, Y)) c = [...col(X, Y)];
    if (c) add.push([x, y, c]);
  }
  for (const [x, y, c] of add) L.pxSet(im, x, y, c);
  // the new edge: filled pixels that now touch the outside get the outline colour
  for (const [x, y] of add) if (!on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1)) L.pxSet(im, x, y, C.o);
  return add.length;
}
IDLE.forEach((im, d) => { fix(d, im); for (let pass = 0; pass < 2; pass++) fillNotches(im, 3, 17) });

// ---------- 3. legs ----------
// facing of row d (screen angle) and the camera basis: forward and the character's right side on the screen
const TH = d => d * Math.PI / 4;
const basis = d => { const t = TH(d), c = Math.cos(t), s = Math.sin(t); return { F: [c, s * KG], R: [-s, c * KG] } };
const HS = 3.5, ZHIP = 13, ZANK = 6, LEG = 7.5, STRIDE = 4.2, PELVIS = .35, HIPFB = 1.2, STAG = .8, LIFT = 2.2, BOOT_TOP = 36;
// boots: cut from the idle frame, rows 36-41, split at the outline column between them
function boots(im) {
  // the two boots of the idle frame (rows 36-41), split at the outline column between them; each keeps only its own
  // coloured pixels and gets a fresh outline, so a boot moved away from the other carries no piece of the shared edge
  let split = 16, best = -1;
  for (let x = 12; x <= 20; x++) { let n = 0; for (let y = 38; y <= 40; y++) { const i = (y * im.w + x) * 4; if (!im.d[i + 3] || im.d[i] + im.d[i + 1] + im.d[i + 2] < 120) n++ } if (n > best || (n == best && Math.abs(x - 16) < Math.abs(split - 16))) { best = n; split = x } }
  const dark = i => im.d[i] + im.d[i + 1] + im.d[i + 2] < 120;
  return [[0, split - 1], [split + 1, CW - 1]].map(([x0, x1]) => {
    const b = PNG.blank(CW, CH); let lo = CW, hi = 0;
    for (let y = BOOT_TOP + 1; y <= 40; y++) for (let x = x0; x <= x1; x++) { const i = (y * im.w + x) * 4; if (im.d[i + 3] && !dark(i)) { b.d.set(im.d.subarray(i, i + 4), (y * CW + x) * 4); lo = Math.min(lo, x); hi = Math.max(hi, x) } }
    L.pxOutline(b, C.o);
    return { im: b, cx: (lo + hi + 1) / 2, full: 1 };
  });
}
function ik(h, f, len) {   // hip h and ankle f as [lat, fwd, z]; knee bends forward
  const dx = f[0] - h[0], dy = f[1] - h[1], dz = f[2] - h[2], D = Math.hypot(dx, dy, dz) || 1e-6, half = len / 2;
  const m = [(h[0] + f[0]) / 2, (h[1] + f[1]) / 2, (h[2] + f[2]) / 2];
  if (D >= len) return m;
  const k = Math.sqrt(Math.max(0, half * half - D * D / 4));
  // forward direction perpendicular to the leg
  let px = 0, py = 1, pz = 0; const dot = (px * dx + py * dy + pz * dz) / D; px -= dot * dx / D; py -= dot * dy / D; pz -= dot * dz / D;
  const n = Math.hypot(px, py, pz) || 1; return [m[0] + px / n * k, m[1] + py / n * k, m[2] + pz / n * k];
}
// One frame of legs under V17's upper body. f/N is the walk phase; idle=true gives the standing pose (feet a little
// staggered in profile, like V17's idle). Legs are LEGX px longer than V17's (the director, Dec 6: closer to the original
// Dave's walking legs) and split close under the belt in profile, so a stride opens into a clear inverted V.
function walkFrame(d, f, N, idle, breath) {
  const B = basis(d), up = IDLE[d], out = PNG.blank(CW, CH), bt = boots(up);
  const scr = p => [AX + p[0] * B.R[0] + p[1] * B.F[0], AY + p[0] * B.R[1] + p[1] * B.F[1] - p[2]];
  const side3 = Math.abs(B.F[0]);                                   // 1 in profile, 0 facing the camera or away
  const legs = [1, -1].map(side => {                                // 1 = right leg, -1 = left leg
    if (idle) return { side, fw: side * STAG * side3, z: 0 };
    const ph = ((f / N) + (side == 1 ? 0 : .5)) % 1;
    let fw, z;
    if (ph < .5) { fw = STRIDE * (1 - 4 * ph); z = 0 }                                   // stance: foot planted, slides back under the body
    else { const u = (ph - .5) * 2; fw = -STRIDE + 2 * STRIDE * (.5 - .5 * Math.cos(Math.PI * u)); z = LIFT * Math.sin(Math.PI * u) }   // swing
    return { side, fw, z };
  });
  // hips drop when the planted feet are spread (contact) — the 1-pixel bob
  let hip = ZHIP; if (!idle) for (const g of legs) hip = Math.min(hip, Math.sqrt(Math.max(0, LEG * LEG - g.fw * g.fw)) + ZANK);
  const bob = breath ? 1 : Math.round(ZHIP - hip);
  const rx = scr([HS, 0, 0])[0], lx = scr([-HS, 0, 0])[0], rightIsLeft = rx < lx - .5;
  const parts = legs.map(g => {
    // the pelvis turns with the stride; in profile the two hip joints also sit a little apart front to back (seat and lap)
    const hf = PELVIS * g.fw + g.side * HIPFB * side3;
    const h = [g.side * HS, hf, ZHIP - bob], a = [g.side * HS, g.fw, ZANK + g.z], k = ik(h, a, LEG);
    return { g, h, a, k, depth: g.side * HS * B.R[1] + g.fw * B.F[1], boot: bt[(g.side == 1) == rightIsLeft ? 0 : 1] };
  }).sort((p, q) => p.depth - q.depth);
  // Each leg is laid out row by row in V17's stripe pattern (dark, light, light, dark, dark; a pixel wider at the thigh),
  // from the belt down to the boot. The far leg is outlined on its own; the near leg and the seat of the jeans (rows
  // between the belt and the crotch, filled across both legs) are one piece with one outline, so the denim waist stays
  // joined in every frame. The seat is 3 rows facing the camera or away, 2 on the diagonals, 1 in profile.
  const seat = side3 > .9 ? 1 : side3 > .5 ? 2 : 3, BELT = 29 + bob, CROTCH = BELT + seat - 1, span = [];
  parts.forEach((p, i) => {
    const far = i == 0 && Math.abs(parts[0].depth - parts[1].depth) > .3, H = scr(p.h), K = scr(p.k), A = scr(p.a);
    const ax0 = scr([p.g.side * HS, 0, ZANK]), dy = Math.round(A[1] - ax0[1]), y1 = BOOT_TOP + LEGX + dy;
    const xAt = y => { if (y <= H[1]) return H[0]; const P = [H, K, A]; for (let j = 0; j < 2; j++) { const a = P[j], b = P[j + 1]; if (y <= b[1] || j == 1) { const t = b[1] == a[1] ? 1 : Math.max(0, Math.min(1, (y - a[1]) / (b[1] - a[1]))); return a[0] + (b[0] - a[0]) * t } } };
    const rows = []; for (let y = BELT; y <= y1; y++) { const w = y < K[1] - .5 && side3 > .5 ? 6 : 5; rows.push([y, Math.round(xAt(y + .5) - w / 2), w]) }
    span.push({ p, far, rows, K, A, ax0, dy });
  });
  const pat = (far, w) => { const m = far ? C.jfm : C.jm, l = far ? C.jfl : C.jl; return w == 6 ? [m, l, l, m, m, m] : [m, l, l, m, m] };
  const draw = (buf, L0, far) => { for (const [y, x0, w] of L0.rows) pat(far, w).forEach((c, k) => L.pxSet(buf, x0 + k, y, c)) };
  const knee = (buf, L0) => { if (B.F[1] <= 0.1) return; const ky = Math.round(L0.K[1]) + 1, r = L0.rows.find(q => q[0] == ky); if (r) for (let k = 1; k <= 3; k++) L.pxSet(buf, r[1] + k, ky, C.knee) };
  const fb = PNG.blank(CW, CH), nb = PNG.blank(CW, CH), F = span[0], Nr = span[1];
  draw(fb, F, F.far); knee(fb, F); L.pxOutline(fb, C.o); PNG.paste(out, fb, 0, 0);
  for (let y = BELT; y <= CROTCH; y++) {
    const a = F.rows.find(q => q[0] == y), b = Nr.rows.find(q => q[0] == y), hp = seat == 3 ? HIPS[d][y - bob] || [99, -1] : [99, -1];
    const x0 = Math.min(a[1], b[1], hp[0]), x1 = Math.max(a[1] + a[2] - 1, b[1] + b[2] - 1, hp[1]);
    for (let x = x0; x <= x1; x++) L.pxSet(nb, x, y, C.jm);
    for (const q of [a, b]) { L.pxSet(nb, q[1] + 1, y, C.jl); L.pxSet(nb, q[1] + 2, y, C.jl) }   // each leg's light stripe runs on up through the seat
  }
  draw(nb, Nr, false); knee(nb, Nr); L.pxOutline(nb, C.o); PNG.paste(out, nb, 0, 0);
  // boots: their idle pictures, re-outlined, moved with the ankles (each boot's top row is the hem over the leg's end)
  for (const S0 of [F, Nr]) { const dx = Math.round(S0.A[0] - S0.ax0[0]); PNG.paste(out, S0.p.boot.im, dx, S0.dy + LEGX) }
  // upper body down to the belt (V17 rows 0-28)
  PNG.paste(out, PNG.crop(up, 0, 0, CW, 29), 0, bob);
  return { im: out, bob };
}
// ---------- 4. atlas + json ----------
// the idle frame's jeans width on the seat rows (29-31): a walking seat is never narrower, so the hips don't shrink
const HIPS = IDLE.map(im => { const o = {}; for (let y = 29; y <= 31; y++) { let x0 = 99, x1 = -1; for (let x = 0; x < CW; x++) { const i = (y * CW + x) * 4; if (im.d[i + 3] && im.d[i + 2] > im.d[i] + 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x) } } o[y] = [x0, x1] } return o });
const IDLE_N = 2, WALK_N = 8, COLS = IDLE_N + WALK_N;
const ATL = PNG.blank(CW * COLS, CH * DIRS), JS = { id: 'dave', note: 'bob[dir][col]: how many pixels the upper body sits lower than in idle frame 0', cell: [CW, CH], anchor: [AX, AY], dirs: DIRS, kg: KG, idle: IDLE_N, walk: WALK_N, bob: [], dir: [] };
for (let d = 0; d < DIRS; d++) {
  const bobs = [];
  // idle: standing, and breathing (the upper body a pixel lower, knees giving a little)
  for (const br of [0, 1]) { const w = walkFrame(d, 0, WALK_N, true, br); PNG.paste(ATL, w.im, br * CW, d * CH); bobs.push(w.bob) }
  for (let f = 0; f < WALK_N; f++) { const w = walkFrame(d, f, WALK_N); PNG.paste(ATL, w.im, (IDLE_N + f) * CW, d * CH); bobs.push(w.bob) }
  JS.bob.push(bobs);
  // torso geometry for the arm rig (measured on the idle frame): centre x, shoulder row, half width
  let x0 = CW, x1 = 0; for (let x = 0; x < CW; x++) if (IDLE[d].d[(21 * CW + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x) }
  JS.dir.push({ th: TH(d), cx: (x0 + x1 + 1) / 2, chestY: 22, shoulderY: 20, half: (x1 - x0 + 1) / 2 - 1.5 });
}
const OUT = path.join(ROOT, 'src', 'assets', 'chars');
fs.mkdirSync(OUT, { recursive: true });
PNG.write(path.join(OUT, 'dave.png'), ATL);
fs.writeFileSync(path.join(OUT, 'dave.json'), JSON.stringify(JS, null, 1));
console.log('wrote src/assets/chars/dave.png (' + ATL.w + 'x' + ATL.h + ') and dave.json');
const pv = process.argv.indexOf('--preview');
if (pv > 0) {
  const k = 6, g = PNG.blank(ATL.w * k + COLS * 4, ATL.h * k + DIRS * 4, [86, 150, 70, 255]);
  for (let d = 0; d < DIRS; d++) for (let c = 0; c < COLS; c++) PNG.paste(g, PNG.scale(PNG.crop(ATL, c * CW, d * CH, CW, CH), k), c * (CW * k + 4), d * (CH * k + 4));
  PNG.write(process.argv[pv + 1], g); console.log('preview', process.argv[pv + 1]);
}
