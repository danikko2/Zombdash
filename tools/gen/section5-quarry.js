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

// ================= the pit: read from the game's own tables (src/js/world/s5-quarry.js), so that code, map and boss agree =================
const SRC = fs.readFileSync(path.join(__dirname, '../../src/js/world/s5-quarry.js'), 'utf8'), tab = n => { const m = SRC.match(new RegExp('const ' + n + '=(\\[[\\s\\S]*?\\]);')); if (!m) throw new Error('no table ' + n); return JSON.parse(m[1]); };
const LEV = tab('QRYLV'), RAMP = tab('QRYRP'), ROCK = tab('QRYROCK'), HILL = tab('QRYHILL'), NOSE = tab('QRYNOSE'), CH = tab('QRYCH').map(q => [q.x, q.y, q.px, q.py]);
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

// ================= the ground =================
const land = (P, s, e = .5, q = {}) => put('lflland', P, { options: { s, e }, ...q }), way = (P, s, w, q = {}) => put('lflway', P, { width: w, options: { s, ...(q.o || {}) }, ...(q.id ? { id: q.id } : {}) });
C.zone('gr');
land([[-60, -60], [W + 60, -60], [W + 60, H + 60], [-60, H + 60]], 'qdust', 0, { id: 'g-all', sharp: true });
// grass that gave up: round the camp, in the west, along the hill
land([[330, 1480], [480, 1520], [470, 1760], [420, 2020], [440, 2380], [470, 2760], [420, 3010], [300, 3190], [180, 3260], [60, 3000], [60, 1500]], 'qdry', .9, { id: 'g-dw' });
land([[380, 3900], [420, 3540], [470, 3260], [700, 3040], [1040, 3010], [1300, 3040], [1420, 3260], [1590, 3420], [1640, 3700], [1700, 3930], [1400, 4040], [700, 4000]], 'qdry', .9, { id: 'g-dc' });
land([[2560, 3520], [2700, 3340], [2960, 3300], [3180, 3420], [3300, 3620], [3260, 3900], [2900, 4010], [2500, 3980], [2320, 3920], [2660, 3820]], 'qdry', .9, { id: 'g-de' });
land([[3420, 3560], [3700, 3500], [3950, 3560], [4150, 3640], [4150, 4100], [3300, 4040], [3330, 3800]], 'qdry', .9, { id: 'g-ds' });
land([[3330, 1420], [3560, 1380], [3940, 1360], [3990, 1500], [3900, 1520], [3500, 1500]], 'qdry', .9, { id: 'g-dy' });
// the works' yard and the loading place: crushed stone; round the crusher and the mixer spilled cement
land([[120, 190], [700, 150], [1500, 170], [2300, 150], [2790, 200], [2840, 520], [2800, 900], [2500, 960], [2000, 1010], [1560, 1000], [1200, 1010], [700, 1000], [330, 980], [180, 800]], 'qgrit', .7, { id: 'g-works' });
land([[2900, 200], [3300, 160], [3640, 190], [3860, 520], [3930, 800], [3930, 1240], [3620, 1330], [3260, 1300], [2980, 1140], [2880, 800]], 'qgrit', .7, { id: 'g-load' });
land([[2440, 300], [2620, 250], [2790, 330], [2800, 520], [2700, 640], [2520, 650], [2400, 560]], 'qcem', .7, { id: 'g-cem' }); land([[1500, 560], [1600, 540], [1680, 640], [1640, 780], [1540, 760]], 'qcem', .8, { id: 'g-cem2' });
// the masons' yard: chips of white stone
land([[3310, 1540], [3560, 1500], [3910, 1520], [3930, 1900], [3960, 2300], [3950, 2700], [3880, 2920], [3500, 2950], [3300, 2880], [3290, 2500], [3330, 2100]], 'qsawn', .6, { id: 'g-yard' });
for (const [n, P, w] of ROADS) way(P, n === 'trail' ? 'earth' : 'qhaul', w, { id: 'g-r' + n });
// the forest that just stops: its floor, then the wall of it, west and south
const EDGE = [[-60, 1440], [30, 1450], [84, 1530], [100, 1640], [60, 1760], [96, 1930], [70, 2080], [104, 2240], [80, 2420], [60, 2560], [90, 2760], [150, 2920], [200, 3060], [160, 3230], [70, 3300], [-60, 3330]],
  EDGS = [[-60, 3570], [90, 3560], [230, 3520], [300, 3620], [260, 3780], [300, 3920], [470, 4020], [760, 4044], [1050, 4016], [1320, 4040], [1640, 4030], [1960, 4040], [2230, 4046], [2540, 4030], [2820, 4040], [3140, 3990], [3420, 4010], [3700, 3970], [3930, 3995], [W + 60, 3970]];
land([[-60, 1400]].concat(EDGE.map(([x, y]) => [x + 46, y]), [[-60, 3420]]), 'leaf', .8, { id: 'g-lw' }); land(EDGS.map(([x, y]) => [x + (y < 3900 ? 40 : 0), y - 44]).concat([[W + 60, H + 60], [-60, H + 60]]), 'leaf', .8, { id: 'g-ls' });
way(ROADS.find(r => r[0] === 'trail')[1], 'earth', 92, { id: 'g-trail2' });
C.zone('ju'); put('lfljungle', EDGE.concat([[-60, 2400]]), { id: 'j-w', options: { d: 1.2 } }); put('lfljungle', EDGS.concat([[W + 60, H + 60], [-60, H + 60]]), { id: 'j-s', options: { d: 1.2 } });

// ================= the pit =================
C.zone('pf'); ROCK.forEach(([x, y], i) => C.prop('qryrock', x, y, { id: 'rock' + i, text: String(i) })); C.prop('qryhill', HILL[0], HILL[1], { id: 'doughill' });
put('lflpool', [[1392, 2372], [1440, 2350], [1530, 2358], [1604, 2350], [1660, 2384], [1676, 2440], [1650, 2500], [1580, 2526], [1490, 2520], [1410, 2528], [1390, 2460]], { id: 'pond', options: { k: 'fresh' } });

// ================= the cement works, north of the pit =================
C.zone('wk');
// the crusher and what goes in and out of it
props([['qrycrush', 1412, 700], ['qryhigh', 1045, 640, { text: '490,190,70' }], ['qryheap', 775, 648, { ...V(.1), text: '210' }], ['qryheap', 770, 900, { ...V(.9), text: '190' }],
  ['qrysign', 1246, 800, { ...V(.1), text: 'GRANNY|EATS ANYTHING' }], ['qrysign', 1250, 1012, { ...V(.6), text: 'NO RIDING|ON THE BELT|(WE KNOW)' }],
  // sand and cement: the belt up into the silos, the mixing tower, what waits under it
  ['qryhigh', 1799, 596, { text: '526,72,232' }], ['qrysilo', 2120, 596, { text: 'SAND' }], ['qrysilo', 2280, 596, { text: 'CEMENT' }], ['qrysilo', 2440, 596, { text: 'MORE' }], ['qrymix', 2650, 600], ['qrymixt', 2650, 600],
  ['gtsmix', 2660, 772, V(.2)], ['gtsmix', 2440, 846, V(.7)], ['qryboots', 2560, 700, V(.2)], ['qrysign', 2524, 734, { ...V(.6), text: 'FRESH CEMENT|KEEP MOVING' }], ['prtbags', 2120, 748, V(.8)], ['prtbags', 2206, 752, V(.3)], ['jncsacks', 2310, 744, V(.7)], ['wheelb', 2372, 742, { rot: 20 }],
  // the kiln: burner in the west, gear in the east
  ['qrykend', 420, 430, V(.2)], ['qrykiln', 740, 430], ['qrydrum', 740, 430], ['qrykend', 1077, 430, V(.8)], ['fueltank', 300, 560], ['gen', 300, 690], ['gascyl', 400, 690], ['qrysign', 556, 548, { ...V(.1), text: 'HOT|WE CHECKED' }], ['fext', 494, 520],
  // along the foot of the hill: what the works live on
  ['gtspip', 1180, 262], ['gtspip', 1320, 262], ['beams', 560, 226], ['plates', 700, 232], ['steelrack', 1590, 236], ['prtreel', 1760, 300, V(.2)], ['prtreel', 1850, 286, V(.8)], ['scrapbin', 1440, 270], ['toolbox', 1500, 440], ['weldtable', 1420, 430], ['gascyl', 1340, 432], ['worklight', 1262, 470],
  ['jncsacks', 2110, 330, V(.9)], ['jncsacks', 2176, 330, V(.4)], ['gtsbri', 2290, 330, V(.2)], ['gtsbri', 2360, 330, V(.8)], ['gtstarp', 2470, 326, V(.6)], ['floodtower', 2760, 300], ['floodtower', 200, 960], ['utilbox', 1650, 480], ['pbox', 1880, 740], ['prtbags', 1800, 776, V(.5)], ['cone', 1590, 700], ['cone', 1590, 640], ['jersey', 1960, 960], ['jersey', 2040, 960], ['jersey', 2200, 960], ['jersey', 2280, 960],
  ['qrysign', 2120, 966, { ...V(.8), text: 'SAFETY FIRST|SPEED ALSO FIRST' }], ['porta', 2560, 330], ['gtshat', 1960, 330, V(.4)], ['craftbench', 1900, 930]]);
// ================= houses =================
// all of boards under tin, on slabs of granite; the crew painted them what the paint store had left. in: what hangs on the walls (s5-quarry-3.js)
const LOOKS = { board: ['lflbd', '#a5814f', '#8f6d42'], wet: ['tile', '#c3cbc9', '#b2bcb9'], lino: ['check', '#b7ad94', '#a49a80'] };
const house = (n, b) => {
  const [x, y, w, h] = b.at, p = b.pl || [18, 20, 22, 20], rooms = {}; for (const k in b.rooms) { const q = b.rooms[k]; rooms[k] = [x + q[0], y + q[1], q[2], q[3], q[4] || 'board']; }
  C.zone(n); C.area('lflplat', x - p[3], y - p[0], w + p[1] + p[3], h + p[0] + p[2], { id: n + '-pl', options: { k: 'gran', st: b.st || '' } });
  C.building(n, { style: 'plank', inner: 'plank', color: '#8a6440', zone: 0, looks: LOOKS, rooms, open: b.open, roofs: [[x, y, w, h, { v: 'gable', p: 50, c: '#8a6a3a', s: '#8a6440', i: 'tin', w: 'board', wc: b.wc, c2: b.c2, in: b.in }]] });
};
house('ct', { at: [1610, 776, 160, 120], wc: '#c9c2ae', c2: '#8f979a', in: 'qctl', rooms: { ctl: [0, 0, 160, 120, 'lino'] }, open: [['ctl', 'w', 74, 54, 'door'], ['ctl', 's', 104, 54, 'door'], ['ctl', 'n', 80, 70, 'window'], ['ctl', 'e', 60, 44, 'window'], ['ctl', 's', 44, 44, 'window']] });
C.fit('ct.ctl', [['n', 'deskpc', 78], ['e', 'fcab', 30], ['c', 'ochair', [70, 62]]]);
// the bunkhouses: a room to sleep in, a room to sit in; two ways out of each
const nap = (n, L) => C.fit(n, L);
house('b1', { at: [560, 3130, 320, 190], wc: '#d8b04a', c2: '#8d9498', in: 'qbunk', rooms: { zz: [0, 0, 204, 190], day: [204, 0, 116, 190] },
  open: [['zz', 's', 150, 54, 'door'], ['zz', 'n', 52, 44, 'window'], ['zz', 'n', 140, 44, 'window'], ['zz', 'w', 96, 44, 'window'], ['zz', 's', 60, 46, 'window'], ['zz', 'e', 110, 52, 'door'], ['day', 'e', 104, 54, 'door'], ['day', 'n', 58, 44, 'window'], ['day', 's', 58, 44, 'window_b']] });
house('b2', { at: [500, 3430, 320, 190], wc: '#7fa3ad', c2: '#9a5a3c', in: 'qbunk', rooms: { day: [0, 0, 116, 190], zz: [116, 0, 204, 190] },
  open: [['zz', 's', 54, 54, 'door'], ['zz', 'n', 62, 44, 'window'], ['zz', 'n', 152, 44, 'window'], ['zz', 'e', 96, 44, 'window'], ['zz', 's', 146, 46, 'window'], ['zz', 'w', 76, 52, 'door'], ['day', 'n', 58, 54, 'door'], ['day', 'w', 96, 44, 'window'], ['day', 's', 58, 44, 'window']] });
house('b3', { at: [560, 3716, 320, 180], wc: '#8fa36a', c2: '#8d9498', in: 'qbunk', rooms: { zz: [0, 0, 204, 180], day: [204, 0, 116, 180] },
  open: [['zz', 'n', 148, 54, 'door'], ['zz', 'n', 54, 44, 'window'], ['zz', 'w', 90, 44, 'window'], ['zz', 's', 60, 46, 'window'], ['zz', 's', 146, 46, 'window'], ['zz', 'e', 110, 52, 'door'], ['day', 'e', 96, 54, 'door'], ['day', 'n', 58, 44, 'window_x'], ['day', 's', 58, 44, 'window']] });
house('b4', { at: [1040, 3080, 320, 190], wc: '#b9664a', c2: '#a9adaf', in: 'qbunk', rooms: { zz: [0, 0, 204, 190], day: [204, 0, 116, 190] },
  open: [['zz', 's', 60, 54, 'door'], ['zz', 'n', 52, 44, 'window'], ['zz', 'n', 142, 44, 'window'], ['zz', 'w', 96, 44, 'window'], ['zz', 's', 148, 46, 'window'], ['zz', 'e', 76, 52, 'door'], ['day', 'e', 110, 54, 'door'], ['day', 'n', 58, 44, 'window'], ['day', 's', 58, 44, 'window']] });
house('b5', { at: [1000, 3400, 190, 310], wc: '#e0d6bc', c2: '#9a5a3c', in: 'qbunk', rooms: { zz: [0, 0, 190, 168], day: [0, 168, 190, 142] },
  open: [['zz', 'w', 110, 54, 'door'], ['zz', 'n', 60, 44, 'window'], ['zz', 'n', 136, 44, 'window'], ['zz', 'e', 70, 44, 'window'], ['zz', 's', 60, 52, 'door'], ['day', 'e', 70, 54, 'door'], ['day', 's', 60, 44, 'window'], ['day', 's', 134, 44, 'window'], ['day', 'w', 76, 44, 'window_x']] });
house('b6', { at: [1340, 3490, 190, 310], wc: '#7a7f9c', c2: '#8d9498', in: 'qbunk', rooms: { day: [0, 0, 190, 142], zz: [0, 142, 190, 168] },
  open: [['day', 'n', 130, 54, 'door'], ['day', 'w', 70, 44, 'window'], ['day', 'e', 76, 44, 'window'], ['day', 'n', 48, 44, 'window'], ['day', 's', 54, 52, 'door'], ['zz', 'e', 66, 54, 'door'], ['zz', 'w', 96, 44, 'window'], ['zz', 's', 56, 44, 'window_b'], ['zz', 's', 136, 44, 'window']] });
nap('b1.zz', [['n', 'campbunk', 26, V(.1)], ['n', 'campbunk', 96, V(.4)], ['n', 'campbunk', -26, V(.7)], ['s', 'footlk', 40], ['w', 'lockerx', -30], ['c', 'suitcase', [104, 132]]]);
nap('b1.day', [['n', 'stove', 30], ['c', 'table', [56, 74]], ['c', 'stool', [32, 96]], ['c', 'stool', [84, 98]], ['s', 'cabinet', 24]]);
nap('b2.zz', [['n', 'campbunk', 26, V(.8)], ['n', 'campbunk', -96, V(.2)], ['n', 'campbunk', -26, V(.5)], ['s', 'lockrow', -56], ['c', 'chair', [40, 118]]]);
nap('b2.day', [['w', 'stove', 40], ['c', 'table', [70, 122]], ['c', 'stool', [44, 146]], ['s', 'footlk', 30]]);
nap('b3.zz', [['s', 'campbunk', 28, { ...V(.3), rot: 180 }], ['s', 'campbunk', 98, { ...V(.6), rot: 180 }], ['s', 'campbunk', -26, { ...V(.9), rot: 180 }], ['n', 'footlk', 40], ['w', 'lockerx', 40]]);
nap('b3.day', [['s', 'stove', 30], ['c', 'table', [60, 96]], ['c', 'stool', [34, 74]], ['c', 'stool', [86, 72]], ['n', 'cabinet', 24]]);
nap('b4.zz', [['n', 'campbunk', 26, V(.45)], ['n', 'campbunk', 96, V(.95)], ['n', 'campbunk', -26, V(.15)], ['s', 'lockrow', -46], ['c', 'suitcase', [150, 128]]]);
nap('b4.day', [['n', 'stove', 28], ['c', 'table', [58, 120]], ['c', 'stool', [36, 146]], ['s', 'footlk', -30]]);
nap('b5.zz', [['n', 'campbunk', 28, V(.25)], ['n', 'campbunk', -96, V(.55)], ['n', 'campbunk', -28, V(.85)], ['s', 'lockerx', -36], ['e', 'footlk', -30]]);
nap('b5.day', [['w', 'stove', 30], ['c', 'table', [112, 84]], ['c', 'stool', [84, 108]], ['c', 'stool', [136, 110]], ['s', 'cabinet', -24]]);
nap('b6.zz', [['s', 'campbunk', 28, { ...V(.35), rot: 180 }], ['s', 'campbunk', 98, { ...V(.65), rot: 180 }], ['s', 'campbunk', -28, { ...V(.05), rot: 180 }], ['n', 'lockrow', -48], ['w', 'footlk', 40]]);
nap('b6.day', [['n', 'stove', 26], ['c', 'table', [66, 78]], ['c', 'stool', [40, 98]], ['e', 'cabinet', -24]]);
// the canteen: soup
house('cn', { at: [1720, 3560, 480, 280], wc: '#e6dcc2', c2: '#5d7f86', in: 'qcant', pl: [22, 22, 24, 22], rooms: { hall: [0, 0, 340, 280, 'lino'], kit: [340, 0, 140, 280, 'wet'] },
  open: [['hall', 'n', 70, 60, 'door'], ['hall', 'n', 170, 54, 'window'], ['hall', 'n', 262, 54, 'window'], ['hall', 'w', 150, 60, 'door'], ['hall', 'w', 50, 44, 'window'], ['hall', 'w', 236, 44, 'window'], ['hall', 's', 60, 56, 'door'], ['hall', 's', 160, 54, 'window'], ['hall', 's', 262, 54, 'window'], ['hall', 'e', 220, 56, 'door'], ['kit', 'e', 74, 56, 'door'], ['kit', 'n', 70, 50, 'window'], ['kit', 'e', 200, 44, 'window'], ['kit', 's', 70, 50, 'window']] });
C.fit('cn.hall', [['c', 'servline', [214, 28]], ['c', 'mtable', [147, 122]], ['c', 'mtable', [147, 200]]]);
C.fit('cn.kit', [['s', 'kc_range', 24], ['s', 'kc_range', 56], ['s', 'kpantry', -22], ['n', 'kfridge2', 24], ['n', 'kc_sink', -34], ['e', 'cabinet', 130], ['c', 'table', [62, 150]]]);
// the wash house
house('ws', { at: [2360, 3650, 300, 190], wc: '#a9c2c0', c2: '#8d9498', in: 'qwash', rooms: { sh: [0, 0, 170, 190, 'wet'], wc: [170, 0, 130, 190, 'wet'] },
  open: [['sh', 'w', 140, 54, 'door'], ['sh', 's', 96, 54, 'door'], ['sh', 'e', 140, 52, 'door'], ['wc', 'e', 134, 54, 'door'], ['wc', 's', 64, 44, 'window'], ['sh', 's', 36, 36, 'window']] });
C.fit('ws.sh', [['c', 'glkshow', [84, 38]]]); C.fit('ws.wc', [['n', 'stalls', 66], ['s', 'msink', 34]]);
// the foreman's office: forty bathrooms behind
house('of', { at: [2130, 2990, 270, 160], wc: '#efe9da', c2: '#b0503a', in: 'qoff', rooms: { doug: [0, 0, 150, 160], front: [150, 0, 120, 160] },
  open: [['doug', 'w', 100, 54, 'door'], ['doug', 'n', 76, 60, 'window'], ['doug', 's', 80, 54, 'window'], ['doug', 'e', 104, 52, 'door'], ['front', 's', 70, 54, 'door'], ['front', 'n', 60, 50, 'window'], ['front', 'e', 80, 46, 'window']] });
C.fit('of.doug', [['n', 'officedesk', 78], ['c', 'ochair', [64, 74]], ['w', 'fcab', 34], ['n', 'fcab', -20]]); C.fit('of.front', [['e', 'cabinet', 30], ['c', 'table', [56, 70]], ['c', 'stool', [34, 96]], ['s', 'cooler', -22]]);
// the powder store, far from everything (not far enough)
house('mg', { at: [270, 2160, 160, 120], wc: '#b0503a', c2: '#8d9498', in: 'qday', rooms: { bang: [0, 0, 160, 120] }, open: [['bang', 'e', 72, 54, 'door'], ['bang', 's', 52, 54, 'door'], ['bang', 'n', 84, 40, 'window_b']] });
C.fit('mg.bang', [['n', 'crate', 24], ['n', 'crate', 54], ['w', 'pbox', 30], ['e', 'crate', 24]]);
// ================= the camp =================
C.zone('ca');
props([['qrycards', 1590, 3024], ['qrysign', 1376, 3040, { ...V(.6), text: 'OVERTIME IS|A STATE OF MIND' }], ['qrydays', 1900, 3040], ['qrywhis', 1960, 3262], ['qrysign', 2070, 3300, { ...V(.6), text: 'LUNCH|12:00 TO 12:01' }],
  // free flu shots for all staff today
  ['qryflu', 2610, 3280], ['qryflur', 2610, 3280], ['qrysign', 2400, 3340, { ...V(.6), text: 'FREE FLU SHOTS|FOR ALL STAFF|TODAY' }], ['stanch', 2540, 3400], ['stanch', 2604, 3400], ['stanch', 2508, 3448, { rot: 90 }], ['stanch', 2572, 3496], ['stanch', 2636, 3496], ['stanch', 2700, 3448, { rot: 90 }],
  // water, washing, sitting
  ['owwtank', 3070, 3240], ['clothesl', 1284, 3366, V(.7)], ['clothesl', 2500, 3596, V(.2)], ['picnic', 1800, 3450], ['picnic', 1900, 3466], ['picnic', 2010, 3450], ['picnic', 2120, 3466], ['firebarrel', 1610, 3300], ['lbench', 1610, 3220], ['lbench', 1610, 3380, { rot: 180 }], ['lbench', 1516, 3300, { rot: 90 }], ['hammock', 1020, 3836], ['porta', 2752, 3680], ['porta', 2802, 3680], ['porta', 2852, 3680],
  ['qrysign', 1660, 3520, { ...V(.8), text: 'TODAY: SOUP|TOMORROW: SOUP' }], ['noticeb', 1480, 3170], ['barrel', 1690, 3280], ['crate', 1540, 3240], ['trash', 2250, 3560], ['trash', 1688, 3800],
  // a horseshoe pitch; the crew's own bus, still packed
  ['qryshoe', 2900, 3380], ['qryshoe', 2900, 3580], ['lbench', 2990, 3480, { rot: 90 }], ['qrysign', 2776, 3420, { ...V(.9), text: 'LEAGUE|DAY 212: DRAW' }], ['suitcase', 3150, 3600], ['suitcase', 3200, 3610, V(.6)], ['suitcase', 3130, 3630, V(.3)], ['qrysign', 3080, 3550, { ...V(.6), text: 'BUS HOME|FRIDAY (MAYBE)' }],
  ['qrynheap', 3650, 3340], ['qrysign', 3480, 3270, { ...V(.6), text: 'NOSES|DO NOT PILE' }], ['wheelb', 3480, 3390, { rot: 200 }], ['qrynoses', 3520, 3140], ['craftbench', 1770, 3140], ['cone', 2470, 3160], ['worklight', 2300, 3230], ['bhoop', 1262, 3560], ['qrysign', 2500, 3046, { ...V(.8), text: 'PLOT 7 WITH PORCH|WAITING LIST:|214 NAMES' }]]);
C.car('citybus', 3220, 3710, 0, { color: '#c9b48a' }); C.car('pickup', 3560, 3620, 90, { color: '#6a7a8a' }); C.car('pickup', 3690, 3640, 90, { color: '#9a4a3a' }); C.car('van', 3820, 3600, 90, { color: '#d9d2bd' });
// ================= the masons' yard: the same head, again and again, without a nose =================
C.zone('ya');
{ const st = [.1, .35, .6, .9]; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { if (j === 0 && i === 0) continue; C.prop('qryhead', 3352 + i * 152, 1990 + j * 190, { var: st[i], rot: [0, -4, 3, -3, 2, 0, -4, 4, 3, -4, 4, 0, -3, 4, 0, 3][j * 4 + i] }); } }
props([['qrysign', 3352, 1930, { ...V(.6), text: 'WAITING|FOR APPROVAL' }], ['qrysign', 3352, 2000, { ...V(.1), text: 'ALL NOSES MUST|BE APPROVED' }], ['qrynoses', 3440, 2790], ['qrysign', 3440, 2730, { ...V(.8), text: 'APPROVED: 0|NOT APPROVED:|SEE HEAP' }], ['qrycol', 3780, 2800, V(.8)], ['qrycol', 3640, 2860, V(.2)], ['qrycol', 3850, 2900, V(.3)],
  ['qrycrate', 3350, 1660, { ...V(.92), text: 'THRONE|1 OF 12' }], ['qrycrate', 3350, 1556, { ...V(.6), text: 'THRONE|2 OF 12' }], ['qrytub', 3690, 1440], ['qrycube', 3830, 1440, { text: 'STEP' }], ['qrycube', 3460, 1450, { text: 'GATE' }], ['craftbench', 3390, 1790]]);
// their shed: a tin roof on posts, the big saw, a bench of noses
{ const [x, y, w, h] = [3470, 1530, 400, 250]; C.zone('sd'); C.area('lflplat', x - 16, y - 16, w + 32, h + 32, { id: 'sd-pl', options: { k: 'gran' } }); C.feature('roof', x - 3, y - 3, w + 6, h + 6, { v: 'gable', p: 50, c: '#8a6a3a', s: '#8a6440', open: 1, i: 'tin', w: 'board', wc: '#c9c2ae', c2: '#8d9498' });
  for (const [px, py] of [[8, 10], [200, 10], [392, 10], [8, 242], [200, 242], [392, 242]]) C.prop('qrypost', x + px, y + py);
  props([['qrysaw', x + 130, y + 120], ['gbench', x + 300, y + 60], ['toolbox', x + 360, y + 62], ['qrycube', x + 320, y + 170, { text: 'NOSE' }], ['qrysign', x + 200, y + 276, { ...V(.6), text: 'MASONS|CHISELS ARE|NOT TOYS' }], ['gtshat', x + 240, y + 170, V(.2)]]); }
// ================= the loading place =================
C.zone('lo');
C.car('flatbed', 3400, 520, 0, { color: '#5a7a9a' });
props([['lvcrane', 3130, 400], ['qrycrate', 3080, 560, { ...V(.5), text: 'TAPS, GOLD|LEFT' }], ['qrycrate', 3190, 560, { ...V(.5), text: 'TAPS, GOLD|RIGHT' }], ['qrytaps', 3080, 674, V(.2)], ['qrytaps', 3176, 676, V(.8)], ['qrytub', 3326, 650], ['qrytub', 3438, 654], ['qrycrate', 3590, 650, { ...V(.4), text: 'SINK' }], ['qrycrate', 2938, 560, { ...V(.85), text: 'BIDETS|40 OF 40' }],
  ['qrydump', 3152, 836, { ...V(.8), text: '04' }], ['qrycube', 2940, 690, { text: 'PLOT 7' }], ['qrycube', 2940, 806, { text: 'PORCH' }], ['qrycube', 3820, 640, { text: 'POOL' }], ['qrycube', 3820, 730, { text: 'POOL' }], ['qrycrate', 3840, 860, { ...V(.6), text: 'NOSE|WITH CARE' }], ['gtspip', 3560, 262], ['prtreel', 3420, 260, V(.2)], ['beams', 3240, 230], ['jncsacks', 3040, 250, V(.6)], ['gtsexc', 3800, 1040, { rot: 180 }], ['gtstarp', 3560, 1290, V(.4)], ['toolbox', 2930, 420], ['worklight', 3640, 420],
  ['rcbarr', 3700, 250, { text: 'ROAD CLOSED' }], ['rcbarr', 3786, 236, { text: 'BY A VOLCANO' }], ['qrysign', 3640, 330, { ...V(.9), text: 'VOLCANO 2 KM|RESEARCH STATION|CLOSED' }], ['craftbench', 3000, 940], ['jersey', 3560, 900, { rot: 125 }], ['jersey', 3300, 1010, { rot: 150 }], ['porta', 2930, 330], ['floodtower', 3880, 1180]]);
// ================= the west: trucks, stumps where the forest was =================
C.zone('we');
props([['qrydump', 340, 1470, { ...V(.2), text: '02' }], ['qrydump', 340, 1650, { ...V(.9), text: '09', color: '#d8742a' }], ['qryheap', 300, 2470, { ...V(.5), text: '200' }], ['qryheap', 330, 2610, { ...V(.1), text: '150' }], ['log', 320, 1900], ['log', 330, 1960, { rot: 12 }], ['log', 300, 2020], ['qrysign', 400, 2342, { ...V(.1), text: 'EXPLOSIVES|KNOCK GENTLY' }], ['qrysign', 440, 1800, { ...V(.6), text: 'FOREST|(REMOVED)' }], ['gtsexc', 330, 1240, V(.4)], ['barrel', 440, 1290], ['barrel', 466, 1302], ['fuel', 446, 1322], ['beams', 330, 2800], ['worklight', 470, 2560], ['qrysign', 420, 3330, { ...V(.8), text: 'TEMPLE 3 KM|CLOSED 9 TO 5' }]]);
for (const [x, y] of [[180, 1390], [200, 1560], [190, 1780], [210, 1850], [180, 1980], [200, 2090], [180, 2360], [190, 2560], [220, 2740], [270, 2900], [420, 2900], [330, 3010], [300, 3140], [420, 3080], [380, 3200], [400, 3640], [360, 3760], [430, 3820], [980, 3920], [1240, 3930], [1620, 3920], [1900, 3950], [2300, 3930], [2760, 3940], [3050, 3910], [3400, 3900], [3640, 3890]]) C.prop('stump', x, y);
// ================= the pit's rim: the derrick with the nose, the giant without it, signs, rails =================
C.zone('ri');
props([['qrygiant', 2050, 1262], ['qrygiantt', 2050, 1262], ['qryderr', 2278, 1158], ['qryderrt', 2278, 1158], ['qrysign', 1760, 1196, { ...V(.1), text: 'MIND THE GAP|IT IS A PIT' }], ['qrysign', 1190, 2890, { ...V(.1), text: 'HARD HAT AREA' }], ['qrysign', 2580, 2850, { ...V(.6), text: 'PIT|(STAFF ONLY)' }], ['qrysign', 3080, 1700, { ...V(.1), text: 'TRUCKS HAVE|NO BRAKES' }], ['qrysign', 640, 1830, { ...V(.1), text: 'TRUCKS HAVE|NO BRAKES' }], ['worklight', 1030, 1186], ['worklight', 3050, 2320], ['floodtower', 1010, 2820], ['cone', 1700, 2821], ['cone', 1840, 2821], ['jersey', 1500, 2822], ['jersey', 2100, 2822], ['jersey', 2180, 2822]]);
// ================= in the pit: what they left lying along its walls =================
C.zone('pi');
props([['qrydrill', 1190, 1330, V(.3)], ['qrydrill', 2900, 2310, V(.7)], ['gen', 2620, 1290], ['prtreel', 2700, 1300, V(.3)], ['toolbox', 2550, 1292], ['gtshat', 2480, 1300, V(.3)], ['qrycube', 1172, 1610, { text: '7' }], ['qrycube', 1172, 1710, { text: '7' }], ['qrycube', 2940, 2130, { text: 'TUB' }], ['glkscaf', 1840, 1300], ['steelrack', 1300, 2760], ['qrycube', 1600, 2760, { text: 'STAIR' }], ['qrycube', 1970, 2760, { text: 'X' }], ['gtstarp', 2140, 2762, V(.3)], ['qrycube', 2380, 2850, { text: 'SINK' }], ['qrycube', 2480, 2850, { text: 'SINK' }], ['gascyl', 2760, 2850], ['worklight', 1152, 2330], ['gtshat', 1150, 2430, V(.7)], ['wheelb', 1152, 2510, { rot: 90 }],
  // on the floor, close to its walls: nothing one could be pinned at
  ['toolbox', 1560, 1540], ['gtshat', 1640, 1540, V(.5)], ['worklight', 1440, 2100], ['prtreel', 2700, 1790, V(.8)], ['qrysign', 1470, 2320, { ...V(.6), text: 'POOL|STAFF: SUNDAYS' }], ['wheelb', 2170, 2484, { rot: 10 }], ['gtshat', 2070, 2480, V(.9)], ['cone', 1850, 2486]]);
// the plunger boxes of the three charges, and the wires to them (the charges themselves: s5-quarry-4.js)
QCH: for (const [i, [x, y, px, py]] of CH.entries()) { C.prop('qryplunge', px, py, { id: 'plunge' + i }); void x; void y; continue QCH; }
// the nose's winch on the rim, its rope on the floor (QRYNS, s5-quarry-4.js)
props([['qrywinch', 2352, 1204], ['qrypull', 1850, 1700]]);
// where the levers of the belts stand (QRYBL, s5-quarry-4.js)
props([['qrylever', 1512, 940, { id: 'lever0' }], ['qrylever', 1512, 1800, { id: 'lever1' }], ['qrylever', 960, 806, { id: 'lever2' }]]);
C.zone('mv'); C.feature('menuview', 1700, 1600, 700, 500, {});

// ================= cover on the wide sand: blocks, pipes, columns that wait for a truck (closed groups, lanes of 60 px and more between them; the lead, Dec 25: "large empty stretches in the west and east") =================
C.zone('cv');
props([['qrycube', 700, 1380, { text: 'STEP' }], ['qrycube', 788, 1380, { text: 'STEP' }], ['qrycube', 876, 1380, { text: 'GATE' }], ['qrycube', 744, 1446, { text: 'X' }], ['gtspip', 760, 1680], ['gtspip', 872, 1680], ['jncsacks', 950, 1500, V(.7)],
  ['qrycol', 800, 2290, V(.8)], ['qrycrate', 930, 2296, { ...V(.6), text: 'COLUMN|FOR A PORCH' }], ['qrysign', 846, 2390, { ...V(.9), text: 'PORCHES|14 OF 214' }], ['officetrl', 820, 2600], ['gtsbri', 740, 2776, V(.2)], ['gtsbri', 802, 2776, V(.8)], ['jncsacks', 866, 2778, V(.5)], ['prtreel', 700, 2470, V(.2)],
  ['qryheap', 440, 1050, { ...V(.5), text: '180' }], ['gtstarp', 620, 1010, V(.5)], ['beams', 900, 1236],
  ['qrycube', 3112, 2390, { text: 'TUB' }], ['qrycube', 3112, 2456, { text: 'SINK' }], ['qrycube', 3230, 3060, { text: 'POOL' }], ['qrycube', 3318, 3060, { text: 'POOL' }], ['qrycube', 3274, 3126, { text: 'POOL' }], ['tarpshel', 3250, 3340], ['picnic', 3250, 3436], ['firebarrel', 3350, 3410], ['qrycrate', 3870, 3330, { ...V(.6), text: 'NOSES|RETURNED' }], ['gtsbri', 3870, 3230, V(.3)], ['fueltank', 3420, 3760], ['barrel', 3490, 3764], ['log', 3640, 3820]]);

// ================= birds that stayed =================
C.zone('fx'); C.fx('crows', 3580, 2460, { w: 260, h: 200 }); C.fx('crows', 1700, 2990, { w: 160, h: 60 }); C.fx('pigeons', 1960, 3440, { w: 260, h: 90 });

// ================= where they come from =================
SPAWN.push([300, 300], [900, 220], [1800, 220], [2700, 240], [3500, 260], [3900, 1000], [3880, 2100], [3880, 3080], [3860, 3840], [3000, 3880], [2100, 3900], [1500, 3930], [420, 3560], [60, 3440], [260, 1300], [225, 2655]);

// ================= the finished file =================
const map = C.done(); map.zombieSpawns = { points: SPAWN.map(([x, y], i) => ({ id: 'sp' + (i + 1), x, y })) };
if (arg('plan')) plan(path.resolve(arg('plan')), +(arg('scale') || .34));
for (const n of C.notes) console.log('note: ' + n);
if (A.includes('--check')) for (const n of C.check()) console.log('check: ' + n);
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(map)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('quarry.json: nothing to do'); else if (A.includes('--dry')) console.log('quarry.json: would change'); else { fs.writeFileSync(FILE, t); console.log('quarry.json: written, ' + Object.keys(C.M).map(k => C.M[k].length + ' ' + k).join(', ')); } }
