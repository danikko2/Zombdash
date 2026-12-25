// tools/gen/survivors/petra.js — Petra, caretaker of the Temple of Nobody (survivor 31, src/js/bosses/petra.js): sixty, small, silver hair in a bun with a pencil through it, round glasses on a chain, khaki shirt with a
// name tag, khaki shorts, long socks, hiking boots, all the keys at her belt. Modelled from simple solids and painted at the survivors' size as George is (george.js beside this one), without arms (the rig draws them);
// then her walking legs by drawn/make.js.
//   node tools/gen/survivors/petra.js [--look out.png]      writes drawn/petra_body.png + .json; then: node tools/gen/survivors/drawn/make.js petra
// The owner's own atlas replaces all of it later: tools/gen/survivors/make.js petra (docs/TOOLS.md, Survivor atlas converter).
'use strict';
const fs = require('fs'), path = require('path'), PNG = require('../../lib/png'), S = require('../bosses/sculpt');
const A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const PAL = [[0, 0, 0]], C = h => { PAL.push([1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))); return PAL.length - 1; }, R = (...L) => L.map(C);
const LINE = C('#1a1214'), SK = R('#8a5236', '#bd7c54', '#dfa275', '#f4c79a'), HAIR = R('#77757e', '#a3a2aa', '#cdccd0', '#f1efec'), KH = R('#6b5630', '#977d48', '#bfa268', '#dcc68e'), SH = R('#574628', '#7c653a', '#9d844e', '#b9a06a'), SOCK = R('#a8a08a', '#d0c8b0', '#ece6d2', '#fbf7ea'), BOOT = R('#33201a', '#573626', '#7a4e34', '#996848'),
  BELT = R('#2c1c14', '#432b1e', '#5c3d2a', '#74503a'), BRASS = R('#8a6420', '#c4962e', '#ecc654', '#fff0a4'), GLASS = C('#dff0f2'), GLASS2 = C('#a9ccd4'), RIM = C('#7a2436'), EYE = C('#1c1416'), LIP = C('#a8443e'), PEN = R('#a8641e', '#e0982e', '#f6c64e', '#ffe48a'), TIP = C('#e88a92'), TAG = C('#fbf7ea'), RED = C('#b0322e'), CHAIN = C('#d9b048');
const deg = Math.PI / 180;
const MATS = { skin: { ramp: SK }, hair: { ramp: HAIR, dk: HAIR[0], tex: H => Math.sin(Math.atan2(H.p[1], H.p[2] - 30) * 13 + H.p[0] * .5) * .32 }, boot: { ramp: BOOT }, lip: { flat: 1, ramp: [LIP] }, eye: { flat: 1, ramp: [EYE] }, rim: { flat: 1, ramp: [RIM] }, chain: { flat: 1, ramp: [CHAIN] }, pen: { ramp: PEN }, tip: { flat: 1, ramp: [TIP] }, brass: { ramp: BRASS }, belt: { ramp: BELT },
  // a lens: light, a shine across it, the eye behind it looking straight at you
  lens: { flat: 1, ramp: [GLASS], pick: H => { const P = H.part, y = H.p[1] - P.c[1], z = H.p[2] - P.c[2]; return Math.hypot(y + P.s * .5, z + .1) < 1.35 ? EYE : y * .7 + z > 2.3 ? GLASS2 : GLASS; } },
  // the shirt: buttons down the front, a pocket on each side, the name tag, a collar
  coat: { ramp: KH, dk: KH[0], pick: H => { const y = H.p[1], z = H.p[2], f = H.p[0] > 1.5; if (f && Math.abs(y) < .55 && Math.floor(z * .62) % 2) return [KH[0], KH[0], KH[0], KH[1]]; if (f && y > 1.6 && y < 4.4 && z > 21.6 && z < 23.2) return [TAG, TAG, TAG, TAG]; if (f && y > -4.2 && y < -1.4 && (z > 22.6 && z < 23.3)) return [KH[0], KH[0], KH[0], KH[1]]; return KH; } },
  shorts: { ramp: SH, dk: SH[0], pick: H => H.p[2] < 11.2 ? [SH[0], SH[0], SH[1], SH[2]] : SH }, legs: { ramp: SK }, sock: { ramp: SOCK } };
function petra(bob) {
  const P = [], put = (g, m, o) => P.push(Object.assign({ g, m, k: 2 }, o)), cap = (g, m, a, b, ra, rb, o) => put(g, m, { t: 'cap', a, b, ra, rb, ...o }), ell = (g, m, c, r, o) => put(g, m, { t: 'ell', c, r, ...o }), B = -bob, z = v => v + B;
  // boots, long socks turned down under the knee, knees, wide shorts
  for (const s of [-1, 1]) { ell(30 + s, 'boot', [1.4, s * 2.9, 2.3], [4, 2.5, 2.3]); cap(30 + s, 'boot', [0, s * 2.8, 2.6], [0, s * 2.8, 4], 2.3, 2.3); cap(27 + s, 'sock', [0, s * 2.8, 4.6], [0, s * 2.8, 5.8], 2.1, 2.3); cap(24 + s, 'legs', [0, s * 2.8, 6.6], [0, s * 2.8, 12], 1.95, 2.2); cap(20, 'shorts', [0, s * 2.4, 15 + B * .5], [0, s * 3, 13.4 + B * .3], 3.1, 3.3, { k: 2 }); }
  // a small, square-shouldered body
  ell(1, 'coat', [0, 0, z(21.2)], [4.5, 5.7, 4.8], { k: 2.4 }); cap(1, 'coat', [0, -1.4, z(18.4)], [0, 1.4, z(18.4)], 4.2, 4.2, { k: 3 }); ell(6, 'belt', [0, 0, z(16.8)], [4.9, 6.3, 1.25], { k: .5 });
  // all the keys: a ring at her left hip, and what hangs on it
  cap(13, 'brass', [1.6, 6.2, z(16.4)], [1.6, 6.9, z(14.8)], .85, .85, { k: .4 }); for (const [a, b, l] of [[.2, 7, 2.6], [1.9, 7.5, 4.2], [3.4, 6.7, 2.4]]) cap(13, 'brass', [a, b, z(14.2)], [a + .1, b + .3, z(14.2 - l)], .7, .85, { k: 0 });
  // the head: high cheeks, a small firm mouth, a straight nose
  ell(2, 'skin', [0, 0, z(33)], [9.4, 9, 9.4], { k: 3 }); ell(2, 'skin', [3.2, 0, z(27.6)], [6, 6.2, 4.6], { k: 3 }); for (const s of [-1, 1]) ell(3, 'skin', [-1, s * 9.6, z(31.4)], [1.8, 1.6, 2.6]); ell(4, 'skin', [10.4, 0, z(30.6)], [2.2, 1.3, 1.9]);
  cap(5, 'lip', [8.6, -1.7, z(26.4)], [8.6, 1.7, z(26.4)], .85, .85, { k: 0, no: 1 });
  // round glasses, brows over them drawn up, the chain that holds them
  for (const s of [-1, 1]) { ell(8, 'rim', [8.6, s * 4.5, z(33.2)], [1.9, 4.5, 4.4], { k: 0, no: 1 }); ell(9, 'lens', [9.6, s * 4.5, z(33.2)], [1.6, 3.5, 3.4], { k: 0, no: 1, s }); cap(8, 'rim', [7.4, s * 8.3, z(33.6)], [-1, s * 9.7, z(33)], .6, .6, { k: 0, no: 1 }); cap(10, 'hair', [9, s * 2.4, z(38.3)], [7, s * 6.9, z(38.9)], 1, .75, { k: 0, no: 1 }); for (let i = 0; i < 4; i++) { const u = i / 3; ell(14, 'chain', [-1 + u * 1.5, s * (10.2 - u * 3.6), z(30.4 - u * 5.2 - Math.sin(u * 3.1) * 1.2)], [.62, .62, .62], { k: 0, no: 1 }); } }
  // silver hair combed back hard into a bun; a pencil through it
  ell(11, 'hair', [-2.6, 0, z(36.4)], [9.8, 9.8, 7.6], { k: 1.5 }); ell(11, 'hair', [-5, 0, z(32)], [6.4, 8.9, 6.6], { k: 1.5 }); for (const s of [-1, 1]) { ell(11, 'hair', [-1.6, s * 8.6, z(35.4)], [4.8, 2.4, 4.2], { k: 1.5 }); cap(11, 'hair', [2.6, s * 9.2, z(33.6)], [3.6, s * 9, z(29.8)], 1.1, .5, { k: .8 }); }
  ell(12, 'hair', [-7.4, 0, z(43.6)], [5.4, 5.4, 4.6], { k: 1 }); ell(12, 'hair', [-7.4, 0, z(46)], [3.2, 3.2, 2.4], { k: 1 });
  cap(15, 'pen', [-7.6, -8.6, z(45.6)], [-7, 6.6, z(42.8)], .95, .95, { k: 0 }); ell(16, 'tip', [-7.7, -9.8, z(45.8)], [1.1, 1.1, 1.1], { k: 0 }); cap(15, 'pen', [-7, 6.6, z(42.8)], [-6.9, 8.8, z(42.4)], .85, .25, { k: 0 });
  void RED; return P;
}
const CW = 44, CH = 54, AX = 22, AY = 50, YAW = [0, 45, 90, 135, 180, 225, 270, 315];
const shot = (d, bob) => { const I = S.paint(petra(bob), { yaw: YAW[d], pitch: 12, w: CW, h: CH, ax: AX, ay: AY + (d === 6 ? 1 : 0), mats: MATS, line: LINE, gap: 2.6, light: [-.45, .75, .85] }), o = I.px.slice(); for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) { const q = j * CW + i; if (!I.px[q] && ((i && I.px[q - 1]) || (i < CW - 1 && I.px[q + 1]) || (j && I.px[q - CW]) || (j < CH - 1 && I.px[q + CW]))) o[q] = LINE; } return o; };
const im = PNG.blank(CW * 2, CH * 8); for (let d = 0; d < 8; d++) for (let c = 0; c < 2; c++) { const p = shot(d, c); for (let q = 0; q < p.length; q++) if (p[q]) im.d.set([...PAL[p[q]], 255], ((d * CH + (q / CW | 0)) * CW * 2 + c * CW + q % CW) * 4); }
if (arg('look')) { const L = PNG.blank(CW * 8, CH); for (let i = 0; i < L.d.length; i += 4) L.d.set([96, 112, 92, 255], i); for (let d = 0; d < 8; d++) for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) { const a = ((d * CH + j) * CW * 2 + i) * 4; if (im.d[a + 3]) L.d.set(im.d.subarray(a, a + 4), (j * L.w + d * CW + i) * 4); } PNG.write(arg('look'), PNG.scale(L, 5)); }
else { const O = path.join(__dirname, 'drawn'), hf = [4.8, 5.2, 5.7, 5.2, 4.8, 5.2, 5.7, 5.2]; PNG.write(path.join(O, 'petra_body.png'), im); fs.writeFileSync(path.join(O, 'petra_body.json'), JSON.stringify({ cell: [CW, CH], anchor: [AX, 52], bob: YAW.map(() => [0, 1]), dir: YAW.map((y, i) => ({ th: y * Math.PI / 180, cx: 22, chestY: 32, shoulderY: 30, half: hf[i] })) }) + '\n'); console.log('petra_body.png'); }
