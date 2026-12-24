// tools/gen/survivors/jones.js — Farmer Jones's stand-in look: the lanky old farmer with the combine harvester (survivor 30, src/js/bosses/jones.js): straw hat, grey whiskers, a stalk in his mouth, dungarees over a
// checked shirt. Modelled from simple solids and painted at the survivors' size as George is (george.js beside this one), without arms (the rig draws them); then his walking legs by drawn/make.js.
//   node tools/gen/survivors/jones.js [--look out.png]      writes drawn/jones_body.png + .json; then: node tools/gen/survivors/drawn/make.js jones
// The owner's own atlas replaces all of it later: tools/gen/survivors/make.js jones (docs/TOOLS.md, Survivor atlas converter).
'use strict';
const fs = require('fs'), path = require('path'), PNG = require('../../lib/png'), S = require('../bosses/sculpt');
const A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const PAL = [[0, 0, 0]], C = h => { PAL.push([1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))); return PAL.length - 1; }, R = (...L) => L.map(C);
const LINE = C('#1a1214'), SK = R('#8a4c30', '#b87348', '#d8986a', '#eeb98a'), NOSE = R('#a0503a', '#c87558', '#e49a78'), HAIR = R('#6e6a68', '#98938e', '#c2bdb4', '#e6e2d8'), HAT = R('#8a6426', '#b88c3c', '#dcb45c', '#f4d88a'), BAND = R('#5a1f1c', '#7e2c26', '#a03e32'),
  DEN = R('#24324e', '#34486c', '#4a628e', '#6480ac'), RED = R('#6e221e', '#9a342a', '#c04a3a', '#d86852'), CHK = R('#4a1816', '#6e221e', '#8a2e26', '#a03e32'), BOOT = R('#2a1a12', '#4a2f1e', '#6b472e', '#8c6240'), BRASS = C('#e8c860'), EYE = C('#1c1416'), STALK = R('#8a7a2c', '#c0a83e', '#e8d468'), MOUTH = C('#4a2420');
const deg = Math.PI / 180;
const MATS = { skin: { ramp: SK }, nose: { ramp: NOSE }, hair: { ramp: HAIR, dk: HAIR[0] }, boot: { ramp: BOOT }, mouth: { flat: 1, ramp: [MOUTH] }, eye: { flat: 1, ramp: [EYE] }, stalk: { ramp: STALK },
  // straw: rings of a darker weave on the brim, a red band round the crown
  hat: { ramp: HAT, dk: HAT[0], pick: H => { const d = Math.hypot(H.p[0] + 1.4, H.p[1]); return d > 9.6 && Math.floor(d * 1.25) % 3 === 0 ? [HAT[0], HAT[1], HAT[1], HAT[2]] : HAT; } }, band: { ramp: BAND },
  // the checked shirt, the bib of the dungarees in front of it with its brass buttons, the straps over the shoulders and crossed on his back
  coat: { ramp: RED, dk: RED[0], pick: H => { const a = Math.atan2(H.p[1], H.p[0]) / deg, z = H.p[2], f = Math.abs(a); if (z < 17.2) return DEN; if (f < 40 && z < 25.4) return f > 27 && f < 33 && z > 23.6 ? [BRASS, BRASS, BRASS, BRASS] : f < 14 && z > 19.6 && z < 23 ? [DEN[0], DEN[0], DEN[1], DEN[2]] : DEN; if (f > 24 && f < 37 || f > 143 && f < 157) return DEN;
      return (Math.floor((a + 360) / 17) % 2) !== (Math.floor(z / 2.1) % 2) ? CHK : RED; } },
  legs: { ramp: DEN } };
function jones(bob) {
  const P = [], put = (g, m, o) => P.push(Object.assign({ g, m, k: 2 }, o)), cap = (g, m, a, b, ra, rb, o) => put(g, m, { t: 'cap', a, b, ra, rb, ...o }), ell = (g, m, c, r, o) => put(g, m, { t: 'ell', c, r, ...o }), B = -bob, z = v => v + B;
  for (const s of [-1, 1]) { cap(20 + s, 'legs', [0, s * 2.7, 14.6 + B * .5], [0, s * 2.8, 5.6], 2.6, 2.4); ell(24 + s, 'boot', [1.5, s * 2.9, 2.4], [4.1, 2.5, 2.5]); cap(24 + s, 'boot', [0, s * 2.8, 2.8], [0, s * 2.8, 5.4], 2.4, 2.5); }
  // thin in the body
  ell(1, 'coat', [0, 0, z(20.6)], [4.2, 5.4, 4.8], { k: 2.4 }); cap(1, 'coat', [0, -1.2, z(18)], [0, 1.2, z(18)], 4.1, 4.1, { k: 3 }); cap(1, 'coat', [-.3, -1.4, z(16.4)], [-.3, 1.4, z(16.4)], 4.2, 4.2, { k: 3 });
  // a long face: hollow cheeks, a big nose, eyes screwed up under grey brows
  ell(2, 'skin', [0, 0, z(33.4)], [9.4, 8.8, 9.8], { k: 3 }); ell(2, 'skin', [3.4, 0, z(27.2)], [6, 5.8, 5], { k: 3 }); for (const s of [-1, 1]) ell(3, 'skin', [-1, s * 9.6, z(32)], [2, 1.8, 3.1]); ell(4, 'nose', [10.9, 0, z(31)], [3.7, 2, 2.1]); ell(4, 'nose', [9.4, 0, z(33.6)], [1.8, 1.3, 2.6]);
  for (const s of [-1, 1]) { cap(7, 'eye', [9.4, s * 3.2, z(34.4)], [8.7, s * 5.4, z(34.2)], .85, .8, { k: 0, no: 1 }); cap(8, 'hair', [9.7, s * 2.4, z(36.6)], [7.8, s * 6.6, z(35.8)], 1.15, .8, { k: 0 }); }
  // whiskers: a moustache like a broom, side whiskers down to the jaw, a tuft at the chin; hair at the back of his neck
  for (const s of [-1, 1]) { cap(9, 'hair', [10, s * .9, z(28.6)], [8.2, s * 5.2, z(26.8)], 1.75, 1.1, { k: 1 }); cap(9, 'hair', [3.4, s * 8.6, z(33)], [4.6, s * 6.6, z(26)], 1.7, 2.3, { k: 1.4 }); cap(9, 'hair', [5, s * 6.2, z(25.4)], [6.8, s * 2.6, z(22.8)], 2, 1.7, { k: 1.4 }); cap(9, 'hair', [-5, s * 7.6, z(31)], [-7, s * 7.4, z(27.8)], 2.4, 1, { k: 1 }); }
  ell(9, 'hair', [7.2, 0, z(22.6)], [2.4, 2.8, 2.4], { k: 1.4 }); ell(9, 'hair', [-5, 0, z(31.6)], [5.6, 8.6, 5.4], { k: 1 });
  // the stalk he chews
  cap(5, 'stalk', [10.6, -1.8, z(26.9)], [15.6, -5.6, z(26.2)], .6, .5, { k: 0, no: 1 }); cap(5, 'stalk', [15.2, -5.3, z(26.3)], [17.4, -7.2, z(27.6)], .95, .5, { k: 0, no: 1 });
  // the straw hat: a wide brim, dented crown, tipped back a little
  const t = .1, c = Math.cos(t), s_ = Math.sin(t), tl = (x, y, zz) => [x * c - zz * s_, y, z(39.8) + x * s_ + zz * c], ax = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v => [v[0] * c - v[2] * s_, v[1], v[0] * s_ + v[2] * c]);
  ell(10, 'hat', tl(-1.2, 0, 0), [16.6, 15.2, 1.5], { ax, k: 1 }); ell(12, 'band', tl(-1.4, 0, 1.6), [8.7, 8.3, 2.5], { ax, k: 0 }); ell(11, 'hat', tl(-1.4, 0, 4), [8.2, 7.8, 5.2], { ax, k: 1 });
  return P;
}
const CW = 44, CH = 54, AX = 22, AY = 50, YAW = [0, 45, 90, 135, 180, 225, 270, 315];
const shot = (d, bob) => { const I = S.paint(jones(bob), { yaw: YAW[d], pitch: 12, w: CW, h: CH, ax: AX, ay: AY + (d === 6 ? 1 : 0), mats: MATS, line: LINE, gap: 2.6, light: [-.45, .75, .85] }), o = I.px.slice(); for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) { const q = j * CW + i; if (!I.px[q] && ((i && I.px[q - 1]) || (i < CW - 1 && I.px[q + 1]) || (j && I.px[q - CW]) || (j < CH - 1 && I.px[q + CW]))) o[q] = LINE; } return o; };
const im = PNG.blank(CW * 2, CH * 8); for (let d = 0; d < 8; d++) for (let c = 0; c < 2; c++) { const p = shot(d, c); for (let q = 0; q < p.length; q++) if (p[q]) im.d.set([...PAL[p[q]], 255], ((d * CH + (q / CW | 0)) * CW * 2 + c * CW + q % CW) * 4); }
if (arg('look')) { const L = PNG.blank(CW * 8, CH); for (let i = 0; i < L.d.length; i += 4) L.d.set([96, 112, 92, 255], i); for (let d = 0; d < 8; d++) for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) { const a = ((d * CH + j) * CW * 2 + i) * 4; if (im.d[a + 3]) L.d.set(im.d.subarray(a, a + 4), (j * L.w + d * CW + i) * 4); } PNG.write(arg('look'), PNG.scale(L, 5)); }
else { const O = path.join(__dirname, 'drawn'), hf = [4.6, 5, 5.4, 5, 4.6, 5, 5.4, 5]; PNG.write(path.join(O, 'jones_body.png'), im); fs.writeFileSync(path.join(O, 'jones_body.json'), JSON.stringify({ cell: [CW, CH], anchor: [AX, 52], bob: YAW.map(() => [0, 1]), dir: YAW.map((y, i) => ({ th: y * Math.PI / 180, cx: 22, chestY: 32, shoulderY: 30, half: hf[i] })) }) + '\n'); console.log('jones_body.png'); }
