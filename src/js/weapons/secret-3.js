//# weapons/secret-3.js — how they look (Dec 25, 2026)
// ---------- the secret guns: pictures ----------
// Drawn by code, one art pixel = one screen pixel, pointing right, like every gun of the character system (chars/guns.js). They
// are exact pictures (CRGX: no automatic shading), so the store, the armory, the editors and every survivor's hands show the
// same pixels; camos work on them as on the others. arsArt() puts them in when the gun art loads (just before what the Weapon
// Editor applied, so an edit made there still wins), arsLate() fills the tables that load after it.
const ARSB = {};                                             // gun number: {b: picture, p, f, t, s: points as in CRGA}
// a little drawing kit on a pixel buffer: r = filled box, l = line, d = one pixel, o = disc; colours '#rrggbb'
function arsKit(w, h, fn) {
  const b = pxNew(w, h), C = {}, c = v => C[v] || (C[v] = pxC(v)), K = {
    b, d: (x, y, v) => pxSet(b, x | 0, y | 0, c(v)),
    r: (x, y, W_, H_, v) => { for (let j = 0; j < H_; j++) for (let i = 0; i < W_; i++) pxSet(b, x + i, y + j, c(v)) },
    l: (x0, y0, x1, y1, v, t = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) for (let k = 0; k < t; k++) pxSet(b, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n) + k, c(v)) },
    o: (x, y, R, v) => { for (let j = -Math.ceil(R); j <= R; j++) for (let i = -Math.ceil(R); i <= R; i++) if (i * i + j * j <= R * R + .3) pxSet(b, x + i, y + j, c(v)) },
    // clear a pixel again
    x: (x, y) => { const i = (y * w + x) * 4; if (x >= 0 && y >= 0 && x < w && y < h) b.d[i + 3] = 0 }
  }; fn(K); return b;
}
const ARSO = '#0b0a0d';
// ----- Final Notice: two rails with a gap between them, five copper coils round them, a breech with a notice glued to it -----
function arsRail() {
  const S = ['#1b1e25', '#2c313b', '#434a58', '#5f6a7c', '#8f9bae', '#c5cfdd'], C = ['#5a2e16', '#9a5226', '#d08340', '#ffc684'];
  return arsKit(43, 17, K => {
    // the capacitor drum on top of the breech
    K.r(5, 1, 9, 3, S[2]); K.r(5, 1, 9, 1, S[4]); K.r(5, 3, 9, 1, S[1]); K.r(4, 2, 1, 2, S[1]); K.r(14, 2, 1, 2, S[3]); for (const x of [7, 10]) K.r(x, 1, 1, 3, S[1]);
    // the breech: rounded at the back, lit from above
    K.r(3, 4, 13, 8, S[2]); K.r(3, 4, 13, 1, S[4]); K.r(3, 5, 13, 1, S[3]); K.r(3, 10, 13, 2, S[1]); K.r(1, 5, 2, 6, S[1]); K.r(1, 5, 2, 1, S[3]); K.r(2, 6, 1, 4, S[2]);
    // the red band and the notice (a cream slip, two lines of small print, a red stamp)
    K.r(4, 4, 2, 8, '#b92b2b'); K.r(4, 4, 2, 1, '#ef6a5c'); K.r(4, 10, 2, 2, '#7a181b');
    K.r(7, 6, 7, 4, '#f1e8d0'); K.r(7, 9, 7, 1, '#cbbf9f'); K.r(8, 7, 4, 1, '#6d675a'); K.r(8, 8, 3, 1, '#8d8776'); K.r(12, 7, 2, 2, '#d8433a');
    // the rails and the gap between them
    K.r(16, 4, 24, 2, S[3]); K.r(16, 4, 24, 1, S[5]); K.r(16, 9, 24, 2, S[2]); K.r(16, 9, 24, 1, S[3]); K.r(16, 10, 24, 1, S[1]); K.r(16, 6, 23, 3, '#101a26'); K.r(16, 7, 23, 1, '#1f4c68');
    K.r(39, 4, 2, 2, S[4]); K.r(39, 9, 2, 2, S[3]); K.d(41, 5, S[4]); K.d(41, 9, S[3]);
    // five coils
    for (let i = 0; i < 5; i++) { const x = 18 + i * 4; K.r(x, 3, 2, 9, C[1]); K.r(x, 3, 2, 1, C[3]); K.r(x, 4, 2, 2, C[2]); K.r(x + 1, 5, 1, 5, C[1]); K.r(x, 10, 2, 2, C[0]) }
    // the cable from the drum to the first coil, the grips
    K.l(14, 13, 17, 13, '#8e2a24'); K.d(13, 12, '#8e2a24'); K.d(18, 12, '#8e2a24');
    K.r(8, 12, 4, 1, S[0]); K.r(8, 13, 3, 3, '#33292a'); K.r(8, 13, 1, 3, '#55464a'); K.r(12, 12, 1, 2, S[1]);
    K.r(25, 12, 3, 1, S[1]); K.r(25, 13, 2, 3, '#33292a'); K.r(25, 13, 1, 3, '#55464a');
    pxOutline(K.b, pxC(ARSO));
  });
}
// ----- Return to Sender: the first try of somebody else's golden mace: a straight shaft, a lumpy head, flanges by eye, a dent -----
function arsMace() {
  const G = ['#5e3a0e', '#96661a', '#cf9a2c', '#f0c656', '#fff0b4'];
  return arsKit(37, 21, K => {
    // the shaft: wood, wound with a strap where one holds it, a brass ring at its end
    K.r(1, 9, 2, 3, G[2]); K.r(1, 9, 2, 1, G[4]); K.r(1, 11, 2, 1, G[0]); K.r(3, 9, 18, 3, '#6b4526'); K.r(3, 9, 18, 1, '#97683c'); K.r(3, 11, 18, 1, '#432813');
    for (let x = 4; x < 12; x += 2) { K.r(x, 9, 1, 3, '#3a3f4a'); K.d(x, 9, '#6a7282') }
    // the collar
    K.r(17, 8, 3, 5, G[1]); K.r(17, 8, 3, 1, G[3]); K.r(17, 12, 3, 1, G[0]);
    // the head: a cast lump, lit from the upper left
    K.o(26, 10, 7, G[1]); K.o(25, 9, 6, G[2]); K.o(24, 8, 4, G[3]); K.o(23, 6, 1, G[4]); K.d(25, 5, G[4]);
    // flanges and knobs, no two alike
    K.r(24, 1, 4, 3, G[2]); K.r(24, 1, 4, 1, G[4]); K.r(27, 2, 1, 2, G[1]); K.r(25, 17, 3, 3, G[1]); K.r(25, 19, 3, 1, G[0]); K.r(33, 8, 3, 4, G[2]); K.r(33, 8, 3, 1, G[4]); K.r(33, 11, 3, 1, G[0]);
    K.r(20, 4, 2, 2, G[2]); K.d(20, 4, G[4]); K.r(30, 4, 2, 2, G[2]); K.r(20, 15, 2, 2, G[1]); K.r(31, 15, 2, 2, G[0]);
    // the dent, and the mark of whoever hit it back into shape
    K.o(29, 12, 2, G[0]); K.d(28, 11, G[1]); K.d(29, 11, G[1]); K.l(30, 14, 31, 12, G[2]); K.d(24, 12, G[1]); K.d(22, 10, G[1]); K.d(26, 14, G[0]);
    pxOutline(K.b, pxC(ARSO));
  });
}
// ----- Cold Case: a picnic cooler with a horn on it: white lid, blue box, a pressure gauge, icicles -----
function arsCold() {
  const B = ['#17405f', '#26648f', '#3f8abb', '#74b6dc'], W_ = ['#93a9b6', '#c3d4de', '#eef6fa'], N = ['#454e5a', '#6b7684', '#a2aebb', '#dbe5ec'];
  return arsKit(41, 19, K => {
    // the carrying handle and the lid
    K.r(6, 1, 10, 1, W_[1]); K.d(5, 2, W_[1]); K.d(16, 2, W_[1]); K.r(3, 3, 17, 3, W_[2]); K.r(3, 5, 17, 1, W_[0]); K.r(3, 4, 17, 1, W_[1]); K.r(3, 3, 17, 1, '#ffffff');
    // the box
    K.r(3, 6, 17, 7, B[2]); K.r(3, 6, 17, 1, B[3]); K.r(3, 11, 17, 2, B[1]); K.r(3, 6, 1, 7, B[3]); K.r(19, 7, 1, 6, B[1]); K.r(3, 12, 17, 1, B[0]);
    // a latch, a snow star, frost creeping up from the corners
    K.r(15, 5, 2, 3, N[2]); K.d(15, 5, N[3]);
    K.r(8, 7, 1, 5, '#ffffff'); K.r(6, 9, 5, 1, '#ffffff'); for (const [x, y] of [[7, 8], [9, 8], [7, 10], [9, 10]]) K.d(x, y, '#d5eefa');
    for (const [x, y] of [[4, 12], [5, 12], [4, 11], [18, 12], [17, 12], [18, 11], [13, 12]]) K.d(x, y, '#d5eefa');
    // the collar with its gauge
    K.r(20, 6, 3, 6, N[1]); K.r(20, 6, 3, 1, N[3]); K.r(20, 11, 3, 1, N[0]); K.o(21, 3, 1, '#ffffff'); K.d(21, 3, '#d8433a'); K.r(21, 5, 1, 1, N[2]);
    // the horn: opens toward the front, white with frost at the rim
    for (let i = 0; i < 13; i++) { const x = 23 + i, u = i / 12, y0 = Math.round(6 - 4 * u * u), y1 = Math.round(11 + 4 * u * u), H_ = y1 - y0 + 1; K.r(x, y0, 1, H_, N[2]); K.d(x, y0, N[3]); K.r(x, y0 + 1, 1, 1, i > 8 ? '#f4fbff' : N[3]); K.r(x, y1 - 1, 1, 1, N[1]); K.d(x, y1, N[0]); if (i > 6 && H_ > 5) K.r(x, y0 + 3, 1, H_ - 6, N[1]) }
    K.r(36, 1, 2, 15, '#eef8fd'); K.r(37, 2, 1, 13, '#bfe0ee'); K.r(36, 4, 1, 9, '#2a6f95'); K.r(37, 5, 1, 7, '#9ad8f2');
    for (const [x, n] of [[36, 2], [33, 1], [30, 1]]) K.r(x, x > 35 ? 16 : 15, 1, n, '#d5eefa');
    // a copper pipe under the box, the grips
    K.l(12, 14, 19, 14, '#a85a2a'); K.d(20, 13, '#a85a2a'); K.d(20, 12, '#d98844');
    K.r(7, 13, 4, 1, N[0]); K.r(7, 14, 3, 4, '#2b2f38'); K.r(7, 14, 1, 4, '#4a505d');
    pxOutline(K.b, pxC(ARSO));
  });
}
// ----- Power Trip: a breaker box with a stack of insulators and two prongs; the long slot on its side is the heat gauge -----
function arsArc() {
  const D = ['#161a24', '#262d3d', '#3a4560', '#56658a', '#8a9bc4'], I = ['#7c3417', '#b5532a', '#e07f45', '#ffc79a'], M = ['#5b6470', '#96a3b0', '#dfe8ee'];
  return arsKit(42, 17, K => {
    // the big red lever and the lamp
    K.l(7, 3, 10, 1, '#b92b2b'); K.l(8, 3, 11, 1, '#ef5a4c'); K.r(11, 0, 2, 2, '#ef5a4c'); K.r(4, 2, 2, 2, '#ffd84a');
    // the box
    K.r(2, 4, 17, 9, D[2]); K.r(2, 4, 17, 1, D[4]); K.r(2, 5, 17, 1, D[3]); K.r(2, 11, 17, 2, D[1]); K.r(18, 5, 1, 7, D[1]);
    // hazard stripes at the back
    for (let y = 5; y < 12; y++) for (let x = 2; x < 6; x++) K.d(x, y, (x + y) % 4 < 2 ? '#f0c23a' : '#1c1a1e');
    // the heat gauge (its light is drawn live), two screws, a plate
    K.r(7, 6, 11, 3, D[0]); K.r(8, 7, 9, 1, '#2d5a46'); K.d(7, 10, M[1]); K.d(17, 10, M[1]); K.r(9, 10, 6, 1, D[3]);
    // the insulators: big and small discs on a rod
    K.r(19, 7, 14, 3, M[0]); K.r(19, 7, 14, 1, M[1]);
    for (let i = 0; i < 4; i++) { const x = 20 + i * 3, h = [11, 9, 9, 7][i], y = 8 - (h >> 1); K.r(x, y, 2, h, I[1]); K.r(x, y, 2, 1, I[3]); K.r(x, y + 1, 1, h - 3, I[2]); K.r(x, y + h - 2, 2, 2, I[0]) }
    // two prongs with balls
    K.l(32, 6, 34, 3, M[1], 2); K.r(34, 3, 5, 1, M[2]); K.r(34, 4, 5, 1, M[1]); K.l(32, 9, 34, 12, M[0], 2); K.r(34, 12, 5, 1, M[1]); K.r(34, 13, 5, 1, M[0]);
    K.r(38, 2, 3, 3, '#ffd98a'); K.d(38, 2, '#fff6dc'); K.d(40, 4, '#b5812e'); K.r(38, 12, 3, 3, '#ffd98a'); K.d(38, 12, '#fff6dc'); K.d(40, 14, '#b5812e');
    // a yellow cable, the grips
    K.l(12, 14, 19, 14, '#d9a92e'); K.d(20, 13, '#d9a92e'); K.d(11, 13, '#d9a92e');
    K.r(7, 13, 4, 1, D[0]); K.r(7, 14, 3, 2, '#2b2628'); K.r(7, 14, 1, 2, '#4d4548');
    pxOutline(K.b, pxC(ARSO));
  });
}
// ----- the same three seen from above (aimed straight at the camera or away from it): the rig's own top view is a thin strip, and
// these are wide: the breech with its drum and five coils; the cooler's lid and the horn; the box with its lever and the insulators -----
function arsRailT() { const S = ['#1b1e25', '#2c313b', '#434a58', '#5f6a7c', '#8f9bae', '#c5cfdd'], C = ['#5a2e16', '#9a5226', '#d08340', '#ffc684']; return arsKit(43, 13, K => {
  K.r(3, 2, 13, 9, S[2]); K.r(3, 2, 13, 1, S[3]); K.r(3, 10, 13, 1, S[1]); K.r(1, 3, 2, 7, S[1]); K.r(4, 2, 2, 9, '#b92b2b'); K.r(4, 2, 2, 1, '#ef6a5c'); K.r(4, 10, 2, 1, '#7a181b'); K.r(7, 4, 8, 5, S[3]); K.r(7, 4, 8, 1, S[4]); K.r(7, 8, 8, 1, S[2]); for (const x of [9, 12]) K.r(x, 4, 1, 5, S[1]);
  K.r(16, 5, 25, 3, S[4]); K.r(16, 5, 25, 1, S[5]); K.r(16, 7, 25, 1, S[2]); for (let i = 0; i < 5; i++) { const x = 18 + i * 4; K.r(x, 3, 2, 7, C[1]); K.r(x, 3, 2, 1, C[3]); K.r(x, 4, 2, 2, C[2]); K.r(x, 9, 2, 1, C[0]) } pxOutline(K.b, pxC(ARSO)) }) }
function arsColdT() { const B = ['#17405f', '#26648f', '#3f8abb', '#74b6dc'], N = ['#454e5a', '#6b7684', '#a2aebb', '#dbe5ec']; return arsKit(41, 21, K => {
  K.r(3, 3, 17, 15, B[2]); K.r(3, 3, 17, 1, B[3]); K.r(3, 17, 17, 1, B[0]); K.r(3, 4, 17, 12, '#eef6fa'); K.r(3, 4, 17, 1, '#ffffff'); K.r(3, 15, 17, 1, '#93a9b6'); K.r(3, 4, 1, 12, '#c3d4de'); K.r(6, 9, 10, 3, '#93a9b6'); K.r(6, 9, 10, 2, '#c3d4de'); K.r(6, 9, 10, 1, '#ffffff'); K.r(17, 9, 2, 3, N[2]);
  K.r(20, 6, 3, 9, N[1]); K.r(20, 6, 3, 1, N[3]); K.o(21, 10, 1, '#ffffff'); K.d(21, 10, '#d8433a'); for (let i = 0; i < 13; i++) { const x = 23 + i, u = i / 12, r = Math.round(4 + 5 * u * u); K.r(x, 10 - r, 1, r * 2 + 1, N[2]); K.d(x, 10 - r, N[3]); K.d(x, 11 - r, N[3]); K.d(x, 10 + r, N[0]); K.d(x, 9 + r, N[1]); K.r(x, 8, 1, 2, '#e9f6fd') } K.r(36, 1, 2, 19, '#eef8fd'); K.r(37, 2, 1, 17, '#bfe0ee'); pxOutline(K.b, pxC(ARSO)) }) }
function arsArcT() { const D = ['#161a24', '#262d3d', '#3a4560', '#56658a', '#8a9bc4'], I = ['#7c3417', '#b5532a', '#e07f45', '#ffc79a'], M = ['#5b6470', '#96a3b0', '#dfe8ee']; return arsKit(42, 13, K => {
  K.r(2, 1, 17, 11, D[2]); K.r(2, 1, 17, 1, D[4]); K.r(2, 11, 17, 1, D[1]); K.r(18, 2, 1, 9, D[1]); for (let y = 2; y < 11; y++) for (let x = 2; x < 6; x++) K.d(x, y, (x + y) % 4 < 2 ? '#f0c23a' : '#1c1a1e'); K.r(7, 3, 10, 7, D[3]); K.r(7, 9, 10, 1, D[1]); K.r(8, 5, 6, 3, '#b92b2b'); K.r(8, 5, 6, 1, '#ef5a4c'); K.r(14, 5, 2, 3, '#ef5a4c');
  K.r(19, 5, 14, 3, M[0]); K.r(19, 5, 14, 1, M[1]); for (let i = 0; i < 4; i++) { const x = 20 + i * 3, r = [5, 4, 4, 3][i]; K.r(x, 6 - r, 2, r * 2 + 1, I[1]); K.r(x, 6 - r, 2, 1, I[3]); K.r(x, 7 - r, 1, r, I[2]); K.r(x, 6 + r - 1, 2, 2, I[0]) } K.r(32, 5, 6, 3, M[1]); K.r(32, 5, 6, 1, M[2]); K.r(37, 4, 4, 5, '#ffd98a'); K.r(37, 4, 3, 1, '#fff6dc'); K.r(38, 8, 3, 1, '#b5812e'); pxOutline(K.b, pxC(ARSO)) }) }
const ARSTB = {};
// gun i's top view as crGunRot wants it, with camo cm (painted by crGunArt itself, given this picture for a moment)
function arsTopOf(i, cm, fr, g) {
  const T = ARSTB[i]; if (!T) return null; let b = T.b; if (cm) { const K = CRGX[i], key = i + '_' + cm + '_' + fr, k0 = CRGB[key]; delete CRGB[key]; CRGX[i] = { b: { w: b.w, h: b.h, d: b.d } }; try { b = crGunArt(i, cm, fr) } finally { CRGX[i] = K; if (k0) CRGB[key] = k0; else delete CRGB[key] } }
  const c = (b.h - 1) / 2 + .5, m = q => q && [q[0], c]; return { b, p: m(g.p), t: m(g.t), f: m(g.f), s: m(g.s), R: Math.max(g.R, 36), big: {}, rot: {}, arsT: 1 };
}
// is gun i's picture still the one made here (an unchanged copy of it from the Weapon Editor counts)?
const ARSEQ = new WeakMap();
function arsSame(i) { const A = CRGX[i] && CRGX[i].b.d, B = ARSB[i] && ARSB[i].b.d; if (!A || !B) return false; if (A === B) return true; let r = ARSEQ.get(A); if (r == null) { r = A.length === B.length; for (let k = 0; r && k < A.length; k++) if (A[k] !== B[k]) r = false; ARSEQ.set(A, r) } return r }
{ const g0 = crGunPx; crGunPx = function (i, cm, fr) { const g = g0.apply(this, arguments); if (g && !g.top && ARSTB[i] && arsSame(i)) g.top = arsTopOf(i, cm || 0, CAMO[cm || 0] && CAMO[cm].an ? fr & 7 : 0, g); return g } }
function arsArt() {
  if (typeof CRGA == 'undefined') return;
  const put = (i, b, A, hold) => { ARSB[i] = Object.assign({ b }, A); CRGX[i] = { b: { w: b.w, h: b.h, d: b.d } }; CRGA[i] = Object.assign({ cls: 'heavy', rows: [] }, A); CRGHOLD[i] = hold };
  put(19, arsRail(), { p: [9.5, 13], f: [26, 13], t: [41.5, 7.5], k: 4 }, 'hip');
  put(20, arsMace(), { p: [7, 10.5], t: [35, 10.5], k: 0 }, 'chest');
  put(21, arsCold(), { p: [8.5, 14.5], f: [19, 14], t: [38, 8.5], k: 0 }, 'hip');
  put(22, arsArc(), { p: [8.5, 14], f: [18, 14], t: [40, 8.5], k: 0 }, 'hip');
  ARSTB[19] = { b: arsRailT() }; ARSTB[21] = { b: arsColdT() }; ARSTB[22] = { b: arsArcT() };
}
{ const a0 = wxArt; wxArt = function () { arsArt(); const r = a0.apply(this, arguments); for (const k in WXNEW) { const f = WXNEW[k].from; if (ARSB[f] && CRGX[k] && CRGX[k] === CRGX[f]) { ARSB[k] = ARSB[f]; if (ARSTB[f]) ARSTB[k] = ARSTB[f] } } return r } }   // (a weapon made from one of them, with its picture, has its lights and its view from above)
// what loads after the gun art: the rig's grip setups, how a body falls, the old sheet (a survivor drawn the old way holds the
// Death Row's picture), muzzle points and flashes for it
// how a body falls from each (chars/zombie-deaths.js, ZLIMP): flung along the line; sent over by the mace; stiff from the arc, where he stood
const ARSZI = {
  rail: { n: 'Rail cannon', str: 100, kb: [1.3, 2.6], air: [.25, .7], dur: [600, 950], rot: 1, loose: 1, knee: .2, bounce: .3, slide: 0, range: 0, min: 1, hit: 1, ways: { back: 0, front: 0, side: 0, knees: 0, stumble: 0, hard: 2, air: 5, tumble: 2, slide: 3 } },
  mace: { n: 'Golden mace', str: 100, kb: [1.1, 2.3], air: [.35, 1], dur: [650, 1050], rot: 1.3, loose: 1, knee: .2, bounce: .35, slide: 0, range: 0, min: 1, hit: 1.2, ways: { back: 0, front: 0, side: 0, knees: 0, stumble: 0, hard: 1, air: 4, tumble: 5, slide: 1 } },
  cold: { n: 'Cold', str: 15, kb: [0, .1], air: [0, 0], dur: [500, 700], rot: .1, loose: .2, knee: .8, bounce: 0, slide: 0, range: 0, min: 1, hit: 0, ways: { back: 1, front: 2, side: 3, knees: 3, stumble: 0, hard: 0, air: 0, tumble: 0, slide: 0 } },
  arc: { n: 'Lightning', str: 45, kb: [.05, .3], air: [0, .08], dur: [420, 640], rot: .3, loose: 1.5, knee: .35, bounce: .1, slide: 0, range: 0, min: 1, hit: .3, ways: { back: 3, front: 3, side: 4, knees: 1, stumble: 0, hard: 1, air: 0, tumble: 0, slide: 0 } }
};
function arsLate() {
  for (const i of ARSG) { CRG[i] = { cls: 'heavy', g: [.25, .8], f: [.55, .8] }; if (!(i in ZLWPN)) ZLWPN[i] = WP[i].sg }
  for (const k in ARSZI) if (!ZLIMP[k]) ZLIMP[k] = ARSZI[k];
  if (typeof MZ != 'undefined') for (const i of ARSG) { MZ[i] = [32, -1]; FS[i] = [0, 0] }
  if (typeof PS != 'undefined') for (const c in PS) { const Q = PS[c]; if (!Q) continue; const put = q => { if (q && Array.isArray(q.gun) && q.gun[14]) for (const i of ARSG) if (!q.gun[i]) q.gun[i] = q.gun[14] }; put(Q); for (const k in Q) if (Q[k] && typeof Q[k] == 'object' && !Array.isArray(Q[k])) put(Q[k]) }
}
{ const l0 = wxLate; wxLate = function () { arsLate(); return l0.apply(this, arguments) } }

// ---------- a dark shape in place of a gun that is not found yet ----------
// canvas[data-ars=gun] (data-w × data-h its size on the page), painted with the other gun pictures
const ARSK = {};
function arsShape(i) {
  if (ARSK[i] !== undefined) return ARSK[i]; ARSK[i] = null; const B = ARSB[i]; if (!B || typeof document == 'undefined' || !document.createElement) return null;
  try { const b = B.b, c = document.createElement('canvas'); c.width = b.w; c.height = b.h; const g = c.getContext('2d'), m = g.createImageData(b.w, b.h), on = (x, y) => x >= 0 && y >= 0 && x < b.w && y < b.h && b.d[(y * b.w + x) * 4 + 3] > 0;
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { if (!on(x, y)) continue; const o = (y * b.w + x) * 4, e = !on(x, y - 1), v = e ? [132, 152, 140] : !on(x, y + 1) || !on(x - 1, y) || !on(x + 1, y) ? [78, 95, 86] : [31, 40, 36]; m.data[o] = v[0]; m.data[o + 1] = v[1]; m.data[o + 2] = v[2]; m.data[o + 3] = 255 }
    g.putImageData(m, 0, 0); return ARSK[i] = c } catch (e) { return null } }
function arsPaint(root) {
  if (!root || !root.querySelectorAll) return; for (const cv of root.querySelectorAll('canvas[data-ars]')) { const c = arsShape(+cv.dataset.ars), g = cv.getContext && cv.getContext('2d'), W2 = (+cv.dataset.w || 110) * 2, H2 = (+cv.dataset.h || 40) * 2; if (!c || !g) continue;
    cv.width = W2; cv.height = H2; g.imageSmoothingEnabled = false; const k = Math.max(1, Math.floor(Math.min((W2 - 4) / c.width, (H2 - 4) / c.height))); g.drawImage(c, Math.round((W2 - c.width * k) / 2), Math.round((H2 - c.height * k) / 2), c.width * k, c.height * k) } }
{ const p0 = paintGuns; paintGuns = function (root) { const r = p0.apply(this, arguments); arsPaint(root); return r } }
{ const w0 = wsPaint; wsPaint = function (root) { const r = w0.apply(this, arguments); arsPaint(root || ui); return r } }

// ---------- the moment one is found (weapons/secret.js, arsHud): its picture large, turning a little, light behind it ----------
const ARSI = {};
function arsImg(i) {
  if (ARSI[i] !== undefined) return ARSI[i]; ARSI[i] = null; const A = typeof crGunArt == 'function' && crGunArt(i, 0, 0); if (!A || typeof document == 'undefined') return null;
  try { const c = document.createElement('canvas'); c.width = A.w; c.height = A.h; const g = c.getContext('2d'), m = g.createImageData(A.w, A.h); m.data.set(A.d); g.putImageData(m, 0, 0); return ARSI[i] = c } catch (e) { return null } }
function arsShine(x, y, w, h, t) {
  X.save(); X.translate(x, y); const R = Math.max(w, h) * .75; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + t * .35, d = .09 + .04 * Math.sin(i * 2.4); X.globalAlpha = .1 * Math.min(1, t * 2); X.fillStyle = i % 2 ? '#ffdf8a' : '#fff6d8'; X.beginPath(); X.moveTo(0, 0); X.lineTo(Math.cos(a - d) * R, Math.sin(a - d) * R); X.lineTo(Math.cos(a + d) * R, Math.sin(a + d) * R); X.fill() }
  X.restore();
}
function arsBig(i, x, y, w, h, t) {
  const c = arsImg(i); if (!c) return; const k = Math.max(1, Math.floor(Math.min(w / c.width, h / c.height))), u = Math.min(1, t / .35), s = k * (1 + .35 * (1 - u) * (1 - u)); X.save(); X.imageSmoothingEnabled = false; X.translate(Math.round(x), Math.round(y + Math.sin(t * 2.2) * 2)); X.drawImage(c, -c.width * s / 2, -c.height * s / 2, c.width * s, c.height * s); X.restore();
}
