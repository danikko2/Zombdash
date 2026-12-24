// tools/gen/survivors/george.js — George's stand-in look: the marine biologist who rides the sea monster in the port (survivor 29, src/js/bosses/george.js). Modelled from simple solids like the
// monster (tools/gen/bosses/sculpt.js), painted at the survivors' size, without arms (the rig draws them), then given his walking legs by the same tool as everybody (drawn/make.js).
//   node tools/gen/survivors/george.js [--look out.png]      writes drawn/george_body.png + .json; then: node tools/gen/survivors/drawn/make.js george
// The owner's own atlas replaces all of it later: tools/gen/survivors/make.js george (docs/TOOLS.md, Survivor atlas converter).
'use strict';
const fs = require('fs'), path = require('path'), PNG = require('../../lib/png'), S = require('../bosses/sculpt'), { add, sub, nrm } = S;
const A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const PAL = [[0, 0, 0]], C = h => { PAL.push([1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))); return PAL.length - 1; }, R = (...L) => L.map(C);
const LINE = C('#1a1214'), SK = R('#a85f42', '#d68a5e', '#f0b080', '#ffd0a2'), NOSE = R('#b85848', '#e08064', '#f8a888'), HAIR = R('#6e2a14', '#a84a1c', '#d8702a', '#f29a48'), HAT = R('#8a5a14', '#c08a1c', '#e8b82e', '#ffe070'), COAT = R('#8e8a92', '#bcb8bc', '#e2ded8', '#fbf8f0'), BIB = R('#7a3a16', '#b85a1c', '#e27c26', '#f6a245'), SHIRT = R('#1c4a5c', '#2c7486', '#48a0ac'), BOOT = R('#14261e', '#22402e', '#37614a', '#548a6a'), RIM = C('#17131a'), LENS = C('#e4f4f8'), LENS2 = C('#ffffff'), TOOTH = C('#fffbea'), MOUTH = C('#5a1c20');
const MATS = { skin: { ramp: SK }, nose: { ramp: NOSE }, hair: { ramp: HAIR, dk: HAIR[0] }, hat: { ramp: HAT, dk: HAT[0] }, boot: { ramp: BOOT }, mouth: { flat: 1, ramp: [MOUTH] }, tooth: { flat: 1, ramp: [TOOTH] }, rim: { flat: 1, ramp: [RIM] },
  // a thick round lens: its rim, the white, a pupil that looks somewhere of its own
  lens: { flat: 1, ramp: [LENS], pick: H => { const P = H.part, y = (H.p[1] - P.c[1]) / P.r[1], z = (H.p[2] - P.c[2]) / P.r[2], d = Math.hypot(y, z); return d > .74 ? RIM : Math.hypot(H.p[1] - P.c[1] - P.pu[0], H.p[2] - P.c[2] - P.pu[1]) < 1.15 ? RIM : z > .25 && y * P.s < 0 ? LENS2 : LENS; } },
  // the coat hangs open: the orange bib of his waders and a striped jersey show between its edges
  coat: { ramp: COAT, dk: COAT[0], pick: H => { const a = Math.atan2(H.p[1], H.p[0]) * 180 / Math.PI, w = 44; if (Math.abs(a) > w) return COAT; if (Math.abs(a) > w - 7) return [COAT[0], COAT[0], COAT[1], COAT[1]]; return H.p[2] > 20 ? (Math.floor(H.p[2]) % 2 ? SHIRT : COAT) : BIB; } },
  legs: { ramp: BIB } };
function george(bob) {
  const P = [], put = (g, m, o) => P.push(Object.assign({ g, m, k: 2 }, o)), cap = (g, m, a, b, ra, rb, o) => put(g, m, { t: 'cap', a, b, ra, rb, ...o }), ell = (g, m, c, r, o) => put(g, m, { t: 'ell', c, r, ...o }), B = -bob, z = v => v + B;
  for (const s of [-1, 1]) { cap(20 + s, 'legs', [0, s * 2.9, 14 + B * .5], [0, s * 2.9, 6], 3, 2.6); ell(24 + s, 'boot', [1.4, s * 3, 2.6], [4, 2.7, 2.7]); cap(24 + s, 'boot', [0, s * 2.9, 3], [0, s * 2.9, 6.4], 2.7, 2.9); }
  ell(1, 'coat', [0, 0, z(20)], [4.9, 6, 4.2], { k: 2.4 }); cap(1, 'coat', [0, -1.4, z(18)], [0, 1.4, z(18)], 4.9, 4.9, { k: 3 }); cap(1, 'coat', [-.4, -1.8, z(16.6)], [-.4, 1.8, z(16.6)], 5.1, 5.1, { k: 3 });
  // the head: long nose, buck teeth, ears that stand out
  ell(2, 'skin', [0, 0, z(33)], [10, 9.6, 10], { k: 3 }); ell(2, 'skin', [4, 0, z(27.4)], [6.5, 6.6, 4.6], { k: 3 }); for (const s of [-1, 1]) ell(3, 'skin', [-1, s * 10.4, z(31.5)], [2, 1.9, 3]); ell(4, 'nose', [11.6, 0, z(30.6)], [3.4, 1.8, 1.7]);
  cap(5, 'mouth', [9.6, -3.4, z(26.6)], [9.6, 3.4, z(26.6)], .9, .9, { k: 0, no: 1 }); for (const s of [-1, 1]) ell(6, 'tooth', [10.7, s * 1.05, z(25.5)], [.9, 1, 1.5], { k: 0, no: 1 });
  for (const s of [-1, 1]) { ell(7, 'lens', [9.6, s * 4.9, z(34.6)], [1.8, 4.5, 4.5], { k: 0, no: 1, s, pu: s > 0 ? [-1.3, .4] : [1.6, -.9] }); cap(8, 'rim', [8.6, s * 8.8, z(35.2)], [-1, s * 10.6, z(34.6)], .7, .7, { k: 0, no: 1 }); } cap(8, 'rim', [10.8, -1, z(35.4)], [10.8, 1, z(35.4)], .7, .7, { k: 0, no: 1 });
  // red hair that sticks out from under the oilskin hat
  for (const s of [-1, 1]) { ell(9, 'hair', [-3, s * 9.6, z(35.6)], [4.6, 3.6, 4.6], { k: 1 }); cap(9, 'hair', [-2, s * 10.6, z(35)], [-1, s * 15, z(32)], 2.3, .6, { k: 1 }); cap(9, 'hair', [-4, s * 10.4, z(37)], [-4, s * 15.4, z(37)], 2.3, .6, { k: 1 }); cap(9, 'hair', [-7, s * 7, z(31)], [-11, s * 11, z(27.6)], 2.6, .6, { k: 1 }); } ell(9, 'hair', [-5.6, 0, z(34)], [6, 9.4, 7.4], { k: 1 }); cap(9, 'hair', [-9, 0, z(31)], [-13.4, 0, z(27.6)], 3, .7, { k: 1 }); cap(9, 'hair', [6, 2, z(40)], [11.6, 5, z(39.4)], 1.7, .6, { k: 1 });
  const tl = (x, y, zz) => { const a = -.16, c = Math.cos(a), s = Math.sin(a); return [x * c - zz * s, y, z(39.6) + x * s + zz * c]; }, ax = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v => { const a = -.16, c = Math.cos(a), s = Math.sin(a); return [v[0] * c - v[2] * s, v[1], v[0] * s + v[2] * c]; });
  ell(10, 'hat', tl(-1.6, 0, 0), [14.2, 12.6, 1.7], { ax, k: 1.4 }); ell(10, 'hat', tl(-.6, 0, 1.6), [9.4, 9, 7], { ax, k: 1.4 });
  return P;
}
const CW = 44, CH = 54, AX = 22, AY = 50, YAW = [0, 45, 90, 135, 180, 225, 270, 315];
const shot = (d, bob) => { const I = S.paint(george(bob), { yaw: YAW[d], pitch: 12, w: CW, h: CH, ax: AX, ay: AY + (d === 6 ? 1 : 0), mats: MATS, line: LINE, gap: 2.6, light: [-.45, .75, .85] }), o = I.px.slice(); for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) { const q = j * CW + i; if (!I.px[q] && ((i && I.px[q - 1]) || (i < CW - 1 && I.px[q + 1]) || (j && I.px[q - CW]) || (j < CH - 1 && I.px[q + CW]))) o[q] = LINE; } return o; };
const im = PNG.blank(CW * 2, CH * 8); for (let d = 0; d < 8; d++) for (let c = 0; c < 2; c++) { const p = shot(d, c); for (let q = 0; q < p.length; q++) if (p[q]) im.d.set([...PAL[p[q]], 255], ((d * CH + (q / CW | 0)) * CW * 2 + c * CW + q % CW) * 4); }
if (arg('look')) { const L = PNG.blank(CW * 8, CH); for (let i = 0; i < L.d.length; i += 4) L.d.set([96, 112, 92, 255], i); for (let d = 0; d < 8; d++) for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) { const a = ((d * CH + j) * CW * 2 + i) * 4; if (im.d[a + 3]) L.d.set(im.d.subarray(a, a + 4), (j * L.w + d * CW + i) * 4); } PNG.write(arg('look'), PNG.scale(L, 5)); }
else { const O = path.join(__dirname, 'drawn'), hf = [5, 5.5, 6, 5.5, 5, 5.5, 6, 5.5]; PNG.write(path.join(O, 'george_body.png'), im); fs.writeFileSync(path.join(O, 'george_body.json'), JSON.stringify({ cell: [CW, CH], anchor: [AX, 52], bob: YAW.map(() => [0, 1]), dir: YAW.map((y, i) => ({ th: y * Math.PI / 180, cx: 22, chestY: 32, shoulderY: 30, half: hf[i] })) }) + '\n'); console.log('george_body.png'); }
