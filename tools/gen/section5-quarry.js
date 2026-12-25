// tools/gen/section5-quarry.js — Overtime Quarry (map 25), the whole map file, written from the layout below (the owner, Dec 24, 2026: "the quarry and workers camp (blazing day)"; the lead's brief:
// "Behind the temple the forest just stops. White noon, no shade, no wind, dust … granite pits like giant stairs, a cement works, belts that still run, bunkhouses with the beds not made, crates and
// crates of golden taps"). In the middle the pit, cut in steps that really lie lower (areas `qrylev` and `qryramp`, src/js/world/s5-quarry.js): the rim (0), the bench (-100), the floor (-200, the boss's
// arena). North the cement works with the crusher, east the masons' yard, north-east the loading place and the road up to the volcano, south the workers' camp; jungle to the west and south, uncut
// granite standing in steps to the north and east.
//   node tools/build.js && node tools/gen/section5-quarry.js [--check] [--plan out.png] [--dry]      writes src/maps/quarry.json (a second run: "nothing to do")
//   then: node tools/build.js && node tools/check-map.js src/maps/quarry.json
// The models and painters: src/js/world/s5-quarry.js and its further parts.
'use strict';
const fs = require('fs'), path = require('path'), { city } = require('../lib/city-gen'), { Sheet, smooth } = require('../map-plan');
const FILE = path.join(__dirname, '../../src/maps/quarry.json'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const LAYERS = [['terrain', 'Terrain', 'tiles'], ['roads', 'Roads & paths', 'tiles'], ['ground', 'Ground detail'], ['buildings', 'Buildings'], ['walls', 'Walls & collision'], ['env', 'Environmental props'], ['interior', 'Interior props'], ['vehicles', 'Vehicles'], ['effects', 'Effects & lights'], ['spawns', 'Zombie spawns'], ['features', 'Special features']].map(([id, name, kind = 'objects']) => ({ id, name, kind }));
const TW = 128, TH_ = 128, W = TW * 32, H = TH_ * 32;
const C = city({
  id: 'builtin-quarry', name: 'Overtime Quarry', width: TW, height: TH_, ground: 'dirt', lighting: { time: 'whitenoon', amount: 0.6 }, layers: LAYERS, created: '2026-12-25T00:00:00.000Z', updated: '2026-12-25T00:00:00.000Z',
  description: 'Behind the temple the forest just stops. White noon, no shade: somebody is having the perfect neighborhood dug, cut and packed here, down to the last golden tap. The crew got a free flu shot and never clocked out. The SOLE SURVIVOR has no hard hat and no appointment.',
  playerStart: { x: 1980, y: 2905 }, zombieSpawns: { points: [] }
});
const SPAWN = [], { rnd } = C, R0 = Math.round, V = (v, q = {}) => ({ var: v, ...q });
let ORD = 0; const put = (kind, P, q = {}) => C.path(kind, P, { sharp: false, order: ++ORD, ...q });
const props = L => { for (const [k, x, y, q] of L) C.prop(k, x, y, q || {}); }, box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

// ================= the pit: what lies how high =================
// terraces [id, x, y, w, h, height, look] in order (a later one lies over an earlier one); slopes [id, x, y, w, h, way down, height at its top, height at its foot, kind]
const LEV = [
  ['bench', 1120, 1240, 1880, 1560, -100, 'bench'], ['bnw', 1030, 1240, 90, 440, -100, 'bench'], ['bse', 2330, 2800, 670, 90, -100, 'bench'], ['bay', 3000, 1850, 190, 290, -100, 'bench'], ['bne', 2800, 1190, 200, 50, -100, 'bench'], ['floor', 1360, 1480, 1400, 1080, -200, 'floor'],
  // giant stairs: ledges nobody stands on, half way up the walls and in the corners
  ['lgn', 1480, 1240, 400, 46, -50, 'ledge'], ['lgn2', 2230, 1240, 250, 40, -50, 'ledge'], ['lge', 2950, 2200, 50, 330, -50, 'ledge'], ['lgw1', 1120, 2690, 150, 110, -67, 'ledge'], ['lgw2', 1120, 2740, 84, 60, -34, 'ledge'],
  ['lfn', 1464, 1480, 190, 42, -150, 'ledge'], ['lfe', 2712, 1750, 48, 200, -150, 'ledge'], ['lfse1', 2620, 2464, 140, 96, -167, 'ledge'], ['lfse2', 2684, 2510, 76, 50, -134, 'ledge'], ['lfw', 1360, 2060, 40, 110, -150, 'ledge'],
  // the hill that is being cut away, north and east: steps going up, the way out of the picture
  ['hn1', 0, 0, 3630, 128, 100, 'hill'], ['hn2', 3850, 0, 246, 128, 100, 'hill'], ['hn3', 0, 0, 1240, 44, 200, 'hill'], ['hn4', 1660, 0, 1500, 60, 200, 'hill'], ['hw', 0, 128, 90, 560, 100, 'hill'], ['he1', 3980, 128, 116, 2900, 100, 'hill'], ['he2', 3900, 128, 80, 420, 100, 'hill'], ['he3', 3920, 1420, 60, 760, 100, 'hill'], ['he4', 4040, 128, 56, 2300, 200, 'hill']
];
const RAMP = [
  ['rampA', 700, 1880, 420, 230, 'e', 0, -100, 'road'], ['rampB', 2360, 1480, 400, 230, 'w', -100, -200, 'road'],
  ['beltlow', 1360, 1480, 104, 260, 's', -100, -200, 'belt'], ['belttop', 1360, 980, 104, 260, 's', 0, -100, 'belt'],
  ['s1', 1360, 2190, 150, 100, 'e', -100, -200, 'iron'], ['s2', 2240, 2410, 100, 150, 'n', -100, -200, 'stone'], ['s3', 2610, 2020, 150, 100, 'w', -100, -200, 'iron'],
  ['t1', 1720, 2800, 100, 150, 'n', 0, -100, 'stone'], ['t2', 3000, 1400, 150, 100, 'w', 0, -100, 'iron'], ['t3', 2520, 1090, 100, 150, 's', 0, -100, 'iron'], ['t4', 3000, 2560, 150, 100, 'w', 0, -100, 'stone'], ['t5', 970, 2590, 150, 100, 'e', 0, -100, 'iron']
];
// the arena's granite that never breaks: [middle x, middle y, across, deep, height, kind]; the gravel hill the foreman sleeps under; the marked faces and their plungers
const ROCK = [[1740, 1590, 150, 100, 130, 'cliff'], [2520, 1860, 140, 120, 150, 'cliff'], [1700, 2130, 130, 130, 120, 'stack'], [2400, 2170, 150, 100, 110, 'stack'], [2050, 2360, 180, 100, 140, 'cliff'], [2570, 2375, 130, 120, 120, 'stack']];
const HILL = [2060, 1980, 330, 230], NOSE = [2050, 1690], CH = [[1450, 1800, 1745, 1890], [2680, 2330, 2420, 2490], [1890, 2480, 1590, 2300]];
module.exports = { C, LEV, RAMP, ROCK, HILL, CH };

// ================= streets, belts, buildings (first as a plan) =================
const ROADS = [
  ['haul', [[560, 3050], [545, 2700], [560, 2350], [585, 2050], [580, 1700], [640, 1350], [860, 1150], [1200, 1100]], 170], ['haulA', [[580, 1990], [720, 1995]], 180],
  ['north', [[1470, 1110], [1900, 1130], [2400, 1040], [2900, 1090], [3120, 1240], [3150, 1500]], 150], ['east', [[3150, 1500], [3260, 1800], [3270, 2150], [3180, 2450], [3140, 2800], [3060, 2930]], 140],
  ['south', [[560, 2960], [900, 2890], [1400, 2880], [2000, 2890], [2600, 2880], [3060, 2930]], 150], ['up', [[3120, 1200], [3420, 1030], [3660, 760], [3740, 420], [3740, 60]], 150], ['trail', [[-40, 3480], [160, 3420], [330, 3260], [520, 3020]], 90]
];
const BELT = [['b1', 1360, 760, 104, 980, 'n'], ['b2', 880, 850, 480, 96, 'e']];
const HOUSE = [['bunk 1', 560, 3130, 320, 190], ['bunk 2', 500, 3430, 320, 190], ['bunk 3', 560, 3730, 320, 190], ['bunk 4', 1040, 3080, 320, 190], ['bunk 5', 1000, 3390, 190, 320], ['bunk 6', 1330, 3480, 190, 320], ['canteen', 1720, 3560, 480, 280], ['wash house', 2360, 3650, 280, 190], ['site office', 2130, 2990, 270, 160], ['control', 1110, 640, 150, 120], ['shed', 3540, 1540, 360, 230], ['magazine', 260, 2180, 150, 120]];
const THING = [['crusher', 1300, 560, 224, 200, '#c8a030'], ['silo', 2030, 330, 124, 124, '#d8d4c8'], ['silo', 2170, 330, 124, 124, '#d8d4c8'], ['silo', 2310, 330, 124, 124, '#d8d4c8'], ['mixing tower', 2480, 320, 160, 150, '#c0b8a4'], ['kiln', 420, 420, 640, 90, '#b87850'], ['stack', 1090, 400, 90, 90, '#a09484'], ['gravel', 640, 720, 230, 200, '#b8ac98'],
  ['giant face', 1910, 1240, 280, 74, '#efe9dc'], ['derrick', 2230, 1130, 70, 70, '#e0a020'], ['flatbed', 3260, 480, 330, 90, '#5a7a9a'], ['crane', 3040, 330, 150, 110, '#e0a020'], ['dump truck', 3480, 830, 210, 96, '#e0a020'], ['dump truck', 300, 1420, 210, 96, '#e0a020'], ['dump truck', 300, 1580, 210, 96, '#e0a020'],
  ['time cards', 1480, 3010, 220, 24, '#8a6a48'], ['flu shots', 2480, 3180, 260, 180, '#f4f2ea'], ['water tower', 3010, 3180, 110, 110, '#9ab0b8'], ['horseshoes', 2790, 3430, 90, 300, '#d8c080'], ['whistle', 1930, 3230, 60, 60, '#c04030'], ['heap of noses', 3480, 3220, 330, 240, '#efe9dc'], ['crew bus', 3050, 3640, 300, 80, '#d8b040'], ['pickups', 3480, 3640, 260, 160, '#6a7a8a'], ['nose table', 3300, 2760, 260, 60, '#8a6a48'], ['columns', 3680, 2760, 200, 150, '#f2ede2'], ['throne 1 of 12', 3300, 1650, 90, 90, '#8a6a48'], ['spoil', 250, 2600, 200, 260, '#c8b894'], ['logs', 210, 1820, 220, 120, '#7a5a3a']];
const HEADS = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) HEADS.push([3400 + i * 150, 1960 + j * 190]);

function plan(out, k) {
  const S = new Sheet(W, H, k, '#c9b48a'), T = { bench: '#d8d2c4', floor: '#efe9dc', hill: '#a89f90', ledge: '#b8b0a2' };
  S.poly([[-40, 1500], [170, 1560], [120, 1900], [190, 2300], [130, 2700], [220, 3050], [200, 3300], [260, 3560], [220, 4000], [700, 3930], [1400, 3990], [2100, 3920], [2800, 3985], [3400, 3930], [4140, 3960], [4140, 4140], [-40, 4140]], '#23482c');
  S.rect(300, 180, 2500, 860, '#b9b0a0'); S.rect(2860, 180, 1100, 1200, '#aaa598'); S.rect(3300, 1480, 660, 1500, '#d9cba8'); S.rect(560, 3010, 2700, 900, '#bfae80', .7);
  for (const [, P, w] of ROADS) S.line(smooth(P, false), w, '#e4d5ae');
  { const L = LEV.filter(q => q[6] != 'ledge'); for (const [, x, y, w, h] of L.filter(q => q[6] != 'floor')) S.rect(x - 6, y - 6, w + 12, h + 12, '#5a5248'); for (const [, x, y, w, h, z, s] of LEV) { if (s == 'floor' || s == 'ledge') S.rect(x - 4, y - 4, w + 8, h + 8, '#5a5248'); S.rect(x, y, w, h, z > 150 ? '#8a8276' : T[s]); } }
  for (const [, x, y, w, h, d, , , kind] of RAMP) { S.rect(x, y, w, h, kind == 'road' ? '#c9b98e' : kind == 'belt' ? '#3a3a40' : '#8e9aa6'); const n = Math.max(3, Math.round((d == 'e' || d == 'w' ? w : h) / 22)); for (let i = 1; i < n; i++) if (d == 'e' || d == 'w') S.rect(x + w * i / n, y, 3, h, '#6a6050', .7); else S.rect(x, y + h * i / n, w, 3, '#6a6050', .7); }
  for (const [, x, y, w, h, d] of BELT) { S.rect(x, y, w, h, '#33333a', .85); for (let i = 20; i < (d == 'n' ? h : w); i += 60) d == 'n' ? S.poly([[x + w / 2, y + i - 12], [x + w / 2 + 16, y + i + 10], [x + w / 2 - 16, y + i + 10]], '#f0c030') : S.poly([[x + i + 12, y + h / 2], [x + i - 10, y + h / 2 - 16], [x + i - 10, y + h / 2 + 16]], '#f0c030'); }
  S.line([[1524, 660], [2090, 400]], 34, '#6a6a72'); S.line([[640, 560], [750, 800]], 30, '#6a6a72'); S.line([[2370, 380], [2560, 390]], 26, '#6a6a72');
  S.rect(1385, 2350, 290, 185, '#5fa08a'); for (const [x, y, w, h] of ROCK) { S.rect(x - w / 2, y - h / 2, w, h, '#7c756a'); S.rect(x - w / 2 + 8, y - h / 2 + 6, w - 16, h - 22, '#a8a094'); }
  S.disc(HILL[0], HILL[1], HILL[2] / 2, '#c8b894'); S.disc(HILL[0], HILL[1], HILL[2] / 4, '#ddcfae'); S.disc(NOSE[0], NOSE[1], 90, '#d04030', .5);
  for (const [x, y, px, py] of CH) { S.disc(x, y, 160, '#e04030', .35); S.line([[x, y], [px, py]], 6, '#c02020'); S.rect(px - 14, py - 14, 28, 28, '#c02020'); }
  S.line([[800, 1950], [1360, 1950], [1560, 1950]], 10, '#e06020', 1, 30); S.line([[2700, 1560], [2360, 1560], [1830, 1580]], 10, '#e06020', 1, 30); S.rect(695, 1905, 210, 96, '#e0a020'); S.rect(2540, 1510, 210, 96, '#e0a020');
  for (const [, x, y, w, h] of HOUSE) { S.rect(x - 8, y - 8, w + 16, h + 16, '#6a4a34'); S.rect(x, y, w, h, '#b88a5c'); }
  for (const [, x, y, w, h, c] of THING) S.rect(x, y, w, h, c); for (const [x, y] of HEADS) { S.disc(x, y, 40, '#8a8478'); S.disc(x, y - 6, 34, '#f2ede2'); }
  const L = [['THE RIM', 1230, 1190], ['BENCH -100', 1240, 1700], ['FLOOR -200', 2060, 2250], ['TRUCK ROLLS OFF THE EDGE', 1000, 2150], ['TRUCK 2', 2560, 1660], ['BELT UP INTO THE CRUSHER', 1560, 900], ['NOSE (DROPS)', 2050, 1690], ['HILL: DOUG', 2060, 1980], ['POND', 1530, 2440], ['CEMENT WORKS', 1500, 220], ['LOADING PLACE', 3400, 640], ['MASONS YARD', 3630, 1880], ['CAMP', 1660, 3300], ['ROAD TO THE VOLCANO', 3700, 230], ['START', 1980, 2960], ['JUNGLE', 90, 2500], ['JUNGLE', 2000, 4040], ['HILL IN STEPS', 1500, 60], ['BAY', 3090, 1990]];
  for (const [n, x, y, w, h] of HOUSE.concat(THING)) L.push([n, x + w / 2, y + h / 2]); for (const [t, x, y] of L) S.text(x, y, t, 1, '#ffffff');
  for (const [x, y] of SPAWN) S.disc(x, y, 16, '#ff2020'); for (let x = 0; x < W; x += 500) S.text(x + 40, 20, String(x), 1, '#ffffff'); for (let y = 500; y < H; y += 500) S.text(50, y, String(y), 1, '#ffffff');
  S.disc(1980, 2905, 26, '#ff40ff'); S.save(out); console.log('plan: ' + out);
}
if (arg('plan')) plan(path.resolve(arg('plan')), +(arg('scale') || .34));
