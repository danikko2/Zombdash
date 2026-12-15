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
  // FIX: the jacket corner that hung over the white shirt (rows 23-24) in the front-diagonal views (director, Dec 6):
  // the shirt's straight edge continues down from the rows above
  const cp = (x, y, fy) => { const a = (fy * im.w + x) * 4, b = (y * im.w + x) * 4; for (let k = 0; k < 4; k++) im.d[b + k] = im.d[a + k] };
  if (d == 3) for (const y of [23, 24]) for (const x of [12, 13]) cp(x, y, 22);
  if (d == 1) for (const y of [23, 24]) cp(19, y, 22);
  return im;
}
// FIX: the far eye (director, Dec 6: "he should have two eyes"). V17 left the background where Dave's far eye is in the
// front and front-diagonal views; after the gap is filled, the eye is painted in: brow, pupil and eye white, looking the same way as the
// near eye (narrower on the diagonals, where the far eye turns away). Rows are cell rows; x are cell columns.
function farEye(d, im) {
  // the front-right view (SE) is the model the director approved: a 4-pixel near eye (white, iris, two pupil pixels) and
  // a 2-pixel far eye, two pixels apart, under dark brows. Its colours are used for the others.
  const se = IDLE[1], at = (x, y) => [...se.d.subarray((y * se.w + x) * 4, (y * se.w + x) * 4 + 3)];
  const P = { w: at(14, 11), k: at(15, 11), p: at(16, 11), b: at(14, 9), s: [250, 178, 118], o: C.o };
  const put = (spec) => { for (const [x, y, k] of spec) L.pxSet(im, x, y, P[k]) };
  const rows = (y0, cells) => { const out = []; cells.forEach((row, j) => [...row].forEach((k, i) => { if (k != '.') out.push([y0.x + i, y0.y + j, k]) })); return out };
  if (d == 1) put(rows({ x: 19, y: 10 }, ['sbbo', 'swpo', 'swpo']));                         // SE: far eye only (near eye is V17's)
  // S and SW get SE's whole eye area (brows, both eyes, the skin between, rows 9-12): S as it is, SW mirrored
  if (d == 2 || d == 3) for (let y = 9; y <= 12; y++) for (let x = 13; x <= 22; x++) {
    const i = (y * se.w + x) * 4; if (!se.d[i + 3]) continue;
    const c = [...se.d.subarray(i, i + 3)], tx = d == 2 ? x : 30 - x;
    L.pxSet(im, tx, y, c);
  }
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
IDLE.forEach((im, d) => { fix(d, im); for (let pass = 0; pass < 2; pass++) fillNotches(im, 3, 17); farEye(d, im) });

// ---------- 3. legs ----------
// facing of row d (screen angle) and the camera basis: forward and the character's right side on the screen
const TH = d => d * Math.PI / 4;
const basis = d => { const t = TH(d), c = Math.cos(t), s = Math.sin(t); return { F: [c, s * KG], R: [-s, c * KG] } };
const TOE = 1, HS = 3.5, ZHIP = 13, ZANK = 6, THIGH = 3.7, SHIN = 3.4, HIPFB = 1.2, STAGA = 7, BOOT_TOP = 36;
// walk key poses for one leg, an eighth of a cycle apart: [thigh angle forward of straight down, knee bend], degrees
const WALKKF = [[30, 4], [18, 18], [3, 6], [-15, 4], [-28, 16], [-10, 54], [18, 50], [32, 14]];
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
// One frame of legs under V17's upper body. f/N is the walk phase; idle=true gives the standing pose (feet a little
// staggered in profile, like V17's idle). Legs are LEGX px longer than V17's (the director, Dec 6: closer to the original
// Dave's walking legs) and split close under the belt in profile, so a stride opens into a clear inverted V.
function walkFrame(d, f, N, idle, breath) {
  const B = basis(d), up = IDLE[d], out = PNG.blank(CW, CH), bt = boots(up);
  const scr = p => [AX + p[0] * B.R[0] + p[1] * B.F[0], AY + p[0] * B.R[1] + p[1] * B.F[1] - p[2]];
  const side3 = Math.abs(B.F[0]);                                   // 1 in profile, 0 facing the camera or away
  // Legs move by key poses, like a hand-animated walk: each leg's thigh angle (forward of straight down) and knee bend at
  // each eighth of the cycle — heel strike with the leg almost straight, the knee giving as the weight comes on, a straight
  // support leg passing under the body, push-off, then the knee folding so the foot lifts behind and swings through.
  // The hips sit at the height where the supporting foot just touches the ground (the body dips at each step by itself).
  const deg = Math.PI / 180;
  const legs = [1, -1].map(side => {                                // 1 = right leg, -1 = left leg
    let th, kn;
    if (idle) { th = side3 > .9 ? side * STAGA : 0; kn = 4 }
    else { const k = Math.round(((f / N) + (side == 1 ? 0 : .5)) % 1 * 8) % 8; [th, kn] = WALKKF[k] }
    const a = th * deg, b = (th - kn) * deg;
    const fw = THIGH * Math.sin(a) + SHIN * Math.sin(b), drop = THIGH * Math.cos(a) + SHIN * Math.cos(b);
    return { side, th: a, sh: b, fw, drop };
  });
  const zh = ZANK + Math.max(...legs.map(g => g.drop));            // the lower foot is on the ground
  const bob = breath ? 1 : Math.max(0, Math.round(ZHIP - zh));
  const rx = scr([HS, 0, 0])[0], lx = scr([-HS, 0, 0])[0], rightIsLeft = rx < lx - .5;
  const parts = legs.map(g => {
    const hf = side3 > .9 ? g.side * HIPFB : 0, h = [g.side * HS, hf, zh];   // legs always stand on the ground; breathing only lowers the upper body
    const k = [h[0], h[1] + THIGH * Math.sin(g.th), h[2] - THIGH * Math.cos(g.th)];
    const a = [h[0], k[1] + SHIN * Math.sin(g.sh), k[2] - SHIN * Math.cos(g.sh)];
    return { g, h, a, k, depth: g.side * HS * B.R[1] + a[1] * B.F[1] + (a[2] - ZANK) * -.01, boot: bt[(g.side == 1) == rightIsLeft ? 0 : 1] };
  }).sort((p, q) => p.depth - q.depth);
  // Each leg is laid out row by row in V17's stripe pattern (dark, light, light, dark, dark; a pixel wider at the thigh),
  // from the belt down to the boot. The far leg is outlined on its own; the near leg and the seat of the jeans (rows
  // between the belt and the crotch, filled across both legs) are one piece with one outline, so the denim waist stays
  // joined in every frame. The seat is 3 rows facing the camera or away, 2 on the diagonals, 1 in profile.
  const seat = side3 > .9 ? 1 : side3 > .5 ? 2 : 3, BELT = 29 + bob, CROTCH = BELT + seat - 1, span = [];
  parts.forEach((p, i) => {
    const far = i == 0 && Math.abs(parts[0].depth - parts[1].depth) > .3, H = scr(p.h), K = scr(p.k), A = scr(p.a);
    const ax0 = scr([p.g.side * HS, 0, ZANK]), dy = Math.round(A[1] - ax0[1]), y1 = BOOT_TOP + LEGX + dy;
    const idleX = Math.round(ax0[0] - 2.5);                       // where the leg met this boot standing still
    const xAt = y => { if (y <= H[1]) return H[0]; const P = [H, K, A]; for (let j = 0; j < 2; j++) { const a = P[j], b = P[j + 1]; if (y <= b[1] || j == 1) { const t = b[1] == a[1] ? 1 : Math.max(0, Math.min(1, (y - a[1]) / (b[1] - a[1]))); return a[0] + (b[0] - a[0]) * t } } };
    const rows = []; for (let y = BELT; y <= y1; y++) { const w = y < K[1] - .5 && side3 > .5 ? 6 : 5; rows.push([y, Math.round(xAt(y + .5) - w / 2), w]) }
    // no single-row jogs: a row that steps out while the rows above and below line up again would leave a bump
    for (let i = 1; i + 1 < rows.length; i++) if (rows[i - 1][1] == rows[i + 1][1] && rows[i][1] != rows[i - 1][1]) rows[i][1] = rows[i - 1][1];
    span.push({ p, far, rows, K, A, ax0, dy, idleX });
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
  // the boot follows the bottom of its leg exactly (the same columns relative to the leg as when standing)
  // (the boot's middle sits under the middle of the leg's last row, its toe a pixel forward in the walking direction)
  for (const S0 of [F, Nr]) { const last = S0.rows[S0.rows.length - 1], mid = last[1] + last[2] / 2 + TOE * B.F[0], dx = Math.round(mid - S0.p.boot.cx); PNG.paste(out, S0.p.boot.im, dx, S0.dy + LEGX) }
  // upper body down to the belt (V17 rows 0-28)
  PNG.paste(out, PNG.crop(up, 0, 0, CW, 29), 0, bob);
  return { im: out, bob };
}
// FIX: stray pixels sticking out of the outline (director, Dec 6): the belt nubs V17 left at the back of the jacket,
// one-pixel stubs on the jeans and the neck. A pixel with at most one neighbour (up/down/left/right) is a spur and goes;
// repeated, so two-pixel stubs go too. Where something was removed, coloured pixels left on the new edge get the outline.
function despeckle(im) {
  const on = (x, y) => x >= 0 && y >= 0 && x < im.w && y < im.h && im.d[(y * im.w + x) * 4 + 3] > 0;
  const gone = [];
  for (let pass = 0; pass < 3; pass++) {
    const kill = [];
    for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) if (on(x, y) && (on(x - 1, y) + on(x + 1, y) + on(x, y - 1) + on(x, y + 1)) <= 1) kill.push([x, y]);
    // stubs sticking out sideways: on the left or right edge, in a column only 1-2 pixels tall there
    for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) {
      if (!on(x, y) || (on(x - 1, y) && on(x + 1, y))) continue;
      let a = y, b = y; while (on(x, a - 1)) a--; while (on(x, b + 1)) b++;
      if (b - a + 1 <= 2) kill.push([x, y]);
    }
    if (!kill.length) break;
    for (const [x, y] of kill) { im.d[(y * im.w + x) * 4 + 3] = 0; gone.push([x, y]) }
  }
  for (const [gx, gy] of gone) for (const [x, y] of [[gx - 1, gy], [gx + 1, gy], [gx, gy - 1], [gx, gy + 1]]) {
    if (!on(x, y)) continue; const i = (y * im.w + x) * 4;
    if (im.d[i] + im.d[i + 1] + im.d[i + 2] >= 120) L.pxSet(im, x, y, C.o);
  }
  return gone.length;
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
// clean every frame of the finished atlas
{ let n = 0; for (let d = 0; d < DIRS; d++) for (let c = 0; c < COLS; c++) { const f = PNG.crop(ATL, c * CW, d * CH, CW, CH); n += despeckle(f); for (let i = 0; i < f.d.length; i += 4) if (!f.d[i + 3]) f.d[i] = f.d[i + 1] = f.d[i + 2] = 0; for (let y = 0; y < CH; y++) ATL.d.set(f.d.subarray(y * CW * 4, (y + 1) * CW * 4), (((d * CH + y) * ATL.w) + c * CW) * 4) } console.log('stray pixels removed: ' + n) }
const OUT = path.join(ROOT, 'src', 'assets', 'chars');
fs.mkdirSync(OUT, { recursive: true });
// every colour times DARKEN (the director, Dec 14: the survivors a little darker so they sit in the maps; the rig's
// dim: .9 on Dave darkens his arms and hands to match)
const DARKEN = .9;
for (let i = 0; i < ATL.d.length; i += 4) if (ATL.d[i + 3]) for (let c = 0; c < 3; c++) ATL.d[i + c] = Math.round(ATL.d[i + c] * DARKEN);
PNG.write(path.join(OUT, 'dave.png'), ATL);
fs.writeFileSync(path.join(OUT, 'dave.json'), JSON.stringify(JS, null, 1));
console.log('wrote src/assets/chars/dave.png (' + ATL.w + 'x' + ATL.h + ') and dave.json');
const pv = process.argv.indexOf('--preview');
if (pv > 0) {
  const k = 6, g = PNG.blank(ATL.w * k + COLS * 4, ATL.h * k + DIRS * 4, [86, 150, 70, 255]);
  for (let d = 0; d < DIRS; d++) for (let c = 0; c < COLS; c++) PNG.paste(g, PNG.scale(PNG.crop(ATL, c * CW, d * CH, CW, CH), k), c * (CW * k + 4), d * (CH * k + 4));
  PNG.write(process.argv[pv + 1], g); console.log('preview', process.argv[pv + 1]);
}
