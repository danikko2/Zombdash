// tools/gen/survivors/doug.js — Doug, the site foreman (survivor 32, src/js/bosses/doug*.js): a white hard hat with an orange ridge, a sunburnt face behind a walrus moustache, an orange safety vest over a
// belly that has seen eleven years of lunches, rolled-up sleeves, jeans, tan boots. Modelled from simple solids and painted at the survivors' size as Farmer Jones is (jones.js beside this one), without arms
// (the rig draws them); then his walking legs by drawn/make.js.
//   node tools/gen/survivors/doug.js [--look out.png]      writes drawn/doug_body.png + .json; then: node tools/gen/survivors/drawn/make.js doug
'use strict';
const fs = require('fs'), path = require('path'), PNG = require('../../lib/png'), S = require('../bosses/sculpt');
const A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const PAL = [[0, 0, 0]], C = h => { PAL.push([1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))); return PAL.length - 1; }, R = (...L) => L.map(C);
const LINE = C('#1a1214'), SK = R('#8e4428', '#b9653c', '#dd8656', '#f2ab7c'), NOSE = R('#a8482e', '#cc6644', '#e88a62'), HAIR = R('#3c2416', '#5c3a22', '#7e5432', '#a3774c'), HAT = R('#a9a294', '#d2ccbe', '#efeadd', '#ffffff'), OR = R('#a8420e', '#d8641a', '#f4872c', '#ffab58'),
  REF = R('#b5b08a', '#dcd8b0', '#f4f2d4', '#ffffff'), SHIRT = R('#3c4654', '#56647a', '#74869c', '#94a6ba'), DEN = R('#22304a', '#324866', '#486286', '#6280a4'), BOOT = R('#6a3e1a', '#96602c', '#c08642', '#dca860'), BELT = R('#2c1a10', '#4a2e1c', '#6b472c', '#8a6240'), BRASS = C('#e8c860'), EYE = C('#1c1416'), YEL = R('#b98a14', '#e0b024', '#f8d24c'), RED = C('#c4402f');
const deg = Math.PI / 180;
const MATS = { skin: { ramp: SK }, nose: { ramp: NOSE }, hair: { ramp: HAIR, dk: HAIR[0] }, boot: { ramp: BOOT }, eye: { flat: 1, ramp: [EYE] }, pen: { ramp: YEL }, tape: { ramp: YEL },
  // the hard hat: an orange stripe over the ridge, a sticker, the scratches of things that fell
  hat: { ramp: HAT, dk: HAT[0], pick: H => { const a = Math.atan2(H.p[1], H.p[0]) / deg, z = H.p[2]; if (Math.abs(H.p[1]) < 1.7 && z > 41) return OR; if (a > 62 && a < 96 && z > 39.6 && z < 43.4) return [RED, RED, RED, RED]; return HAT } }, brim: { ramp: HAT, dk: HAT[0] },
  // the vest: open over the shirt down the middle, two bands round him, one over each shoulder; below it the belt
  coat: { ramp: OR, dk: OR[0], pick: H => { const a = Math.atan2(H.p[1], H.p[0]) / deg, z = H.p[2], f = Math.abs(a); if (z < 14.4) return DEN; if (z < 16) return f < 9 ? [BRASS, BRASS, BRASS, BRASS] : BELT; if (f < 12) return SHIRT; if (z > 17.8 && z < 19.4 || z > 22.4 && z < 23.8) return REF; if (z > 24 && (f > 33 && f < 48 || f > 136 && f < 152)) return REF; return OR } },
  legs: { ramp: DEN } };
function doug(bob) {
  const P = [], put = (g, m, o) => P.push(Object.assign({ g, m, k: 2 }, o)), cap = (g, m, a, b, ra, rb, o) => put(g, m, { t: 'cap', a, b, ra, rb, ...o }), ell = (g, m, c, r, o) => put(g, m, { t: 'ell', c, r, ...o }), B = -bob, z = v => v + B;
  for (const s of [-1, 1]) { cap(20 + s, 'legs', [0, s * 3.2, 14.2 + B * .5], [0, s * 3.4, 5.8], 3.2, 2.8); ell(24 + s, 'boot', [1.6, s * 3.5, 2.6], [4.5, 2.9, 2.7]); cap(24 + s, 'boot', [0, s * 3.4, 3], [0, s * 3.4, 6], 2.8, 2.9); }
  // round in the body, and rounder in front
  ell(1, 'coat', [-.2, 0, z(21.4)], [6, 7.4, 6], { k: 2.4 }); ell(1, 'coat', [4.6, 0, z(19)], [7.8, 8, 5.6], { k: 3 }); cap(1, 'coat', [.2, -2, z(15.6)], [.2, 2, z(15.6)], 5, 5, { k: 3 });
  // a tape measure on his belt
  ell(2, 'tape', [2, 7.4, z(15.6)], [1.7, 1.3, 1.9], { k: 0 });
  // a broad red face, no neck to speak of
  ell(3, 'skin', [0, 0, z(32.8)], [9.6, 9.6, 8.8], { k: 3 }); ell(3, 'skin', [2.6, 0, z(27.6)], [7, 7.6, 4.8], { k: 3 }); for (const s of [-1, 1]) ell(4, 'skin', [-.8, s * 10.2, z(31.4)], [2, 1.8, 2.9]); ell(5, 'nose', [10.4, 0, z(31.2)], [3.4, 2.7, 2.6]);
  for (const s of [-1, 1]) { cap(7, 'eye', [9.6, s * 3.6, z(34)], [8.9, s * 5.4, z(33.9)], .9, .85, { k: 0, no: 1 }); cap(8, 'hair', [9.8, s * 2.6, z(36.2)], [7.9, s * 6.8, z(35.6)], 1.3, .9, { k: 0 }); }
  // the moustache: a walrus would be proud of it; grey at its ends, hair at the back of his neck, side whiskers
  for (const s of [-1, 1]) { cap(9, 'hair', [10.6, s * 1.2, z(28.9)], [8.6, s * 5.6, z(26.4)], 2.5, 1.9, { k: 1 }); cap(9, 'hair', [8.6, s * 5.6, z(26.4)], [8, s * 6, z(23.8)], 1.9, .9, { k: 1 }); cap(9, 'hair', [1.6, s * 9.4, z(33.4)], [2.4, s * 8.8, z(29.4)], 1.5, 1, { k: 1.4 }); }
  ell(9, 'hair', [-4.6, 0, z(31)], [5.8, 9, 5.2], { k: 1 });
  // the pencil behind his ear
  cap(6, 'pen', [4.2, 10.9, z(34.8)], [-2.6, 11.5, z(33.9)], .7, .7, { k: 0, no: 1 });
  // the hard hat, pulled down: dome, ridge, a short brim that is longer in front
  const t = -.05, c = Math.cos(t), s_ = Math.sin(t), tl = (x, y, zz) => [x * c - zz * s_, y, z(38) + x * s_ + zz * c], ax = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v => [v[0] * c - v[2] * s_, v[1], v[0] * s_ + v[2] * c]);
  ell(10, 'brim', tl(2.2, 0, -.4), [13.4, 11.6, 1.5], { ax, k: 1 }); ell(11, 'hat', tl(-.2, 0, 1), [10.8, 10.6, 8], { ax, k: 0 }); cap(11, 'hat', tl(-7.6, 0, 6.6), tl(7, 0, 6.8), 1.5, 1.5, { k: .8 });
  return P;
}
const CW = 44, CH = 54, AX = 22, AY = 50, YAW = [0, 45, 90, 135, 180, 225, 270, 315];
const shot = (d, bob) => { const I = S.paint(doug(bob), { yaw: YAW[d], pitch: 12, w: CW, h: CH, ax: AX, ay: AY, mats: MATS, line: LINE, gap: 2.6, light: [-.45, .75, .85] }), o = I.px.slice(); for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) { const q = j * CW + i; if (!I.px[q] && ((i && I.px[q - 1]) || (i < CW - 1 && I.px[q + 1]) || (j && I.px[q - CW]) || (j < CH - 1 && I.px[q + CW]))) o[q] = LINE; } return o; };
const im = PNG.blank(CW * 2, CH * 8); for (let d = 0; d < 8; d++) for (let c = 0; c < 2; c++) { const p = shot(d, c); for (let q = 0; q < p.length; q++) if (p[q]) im.d.set([...PAL[p[q]], 255], ((d * CH + (q / CW | 0)) * CW * 2 + c * CW + q % CW) * 4); }
if (arg('look')) { const L = PNG.blank(CW * 8, CH); for (let i = 0; i < L.d.length; i += 4) L.d.set([96, 112, 92, 255], i); for (let d = 0; d < 8; d++) for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) { const a = ((d * CH + j) * CW * 2 + i) * 4; if (im.d[a + 3]) L.d.set(im.d.subarray(a, a + 4), (j * L.w + d * CW + i) * 4); } PNG.write(arg('look'), PNG.scale(L, 5)); }
else { const O = path.join(__dirname, 'drawn'), hf = [6.4, 6.8, 7, 6.8, 6.4, 6.8, 7, 6.8]; PNG.write(path.join(O, 'doug_body.png'), im); fs.writeFileSync(path.join(O, 'doug_body.json'), JSON.stringify({ cell: [CW, CH], anchor: [AX, 52], bob: YAW.map(() => [0, 1]), dir: YAW.map((y, i) => ({ th: y * Math.PI / 180, cx: 22, chestY: 32, shoulderY: 30, half: hf[i] })) }) + '\n'); console.log('doug_body.png'); }
