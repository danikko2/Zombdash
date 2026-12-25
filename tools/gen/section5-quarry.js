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
const EDGE = [[-60, 1440], [60, 1450], [150, 1530], [176, 1640], [128, 1760], [150, 1930], [120, 2080], [176, 2240], [150, 2420], [110, 2560], [140, 2760], [190, 2920], [230, 3060], [180, 3230], [70, 3300], [-60, 3330]],
  EDGS = [[-60, 3570], [90, 3560], [230, 3520], [300, 3620], [270, 3780], [330, 3900], [480, 3960], [760, 3985], [1050, 3965], [1320, 4010], [1640, 3970], [1960, 3950], [2230, 3990], [2540, 3960], [2820, 4005], [3140, 3970], [3420, 3995], [3700, 3950], [3930, 3985], [W + 60, 3960]];
land([[-60, 1400]].concat(EDGE.map(([x, y]) => [x + 46, y]), [[-60, 3420]]), 'leaf', .8, { id: 'g-lw' }); land(EDGS.map(([x, y]) => [x + (y < 3900 ? 40 : 0), y - 44]).concat([[W + 60, H + 60], [-60, H + 60]]), 'leaf', .8, { id: 'g-ls' });
way(ROADS.find(r => r[0] === 'trail')[1], 'earth', 92, { id: 'g-trail2' });
C.zone('ju'); put('lfljungle', EDGE.concat([[-60, 2400]]), { id: 'j-w', options: { d: 1.2 } }); put('lfljungle', EDGS.concat([[W + 60, H + 60], [-60, H + 60]]), { id: 'j-s', options: { d: 1.2 } });

// ================= the pit =================
C.zone('pf'); ROCK.forEach(([x, y], i) => C.prop('qryrock', x, y, { id: 'rock' + i, text: String(i) })); C.prop('qryhill', HILL[0], HILL[1], { id: 'doughill' });
put('lflpool', [[1392, 2372], [1440, 2350], [1530, 2358], [1604, 2350], [1660, 2384], [1676, 2440], [1650, 2500], [1580, 2526], [1490, 2520], [1410, 2528], [1390, 2460]], { id: 'pond', options: { k: 'fresh' } });

// ================= where they come from =================
SPAWN.push([300, 300], [900, 220], [1800, 220], [2700, 240], [3500, 260], [3900, 1000], [3880, 2100], [3880, 3080], [3860, 3840], [3000, 3880], [2100, 3900], [1500, 3930], [420, 3560], [60, 3440], [260, 1300], [300, 2500]);

// ================= the finished file =================
const map = C.done(); map.zombieSpawns = { points: SPAWN.map(([x, y], i) => ({ id: 'sp' + (i + 1), x, y })) };
if (arg('plan')) plan(path.resolve(arg('plan')), +(arg('scale') || .34));
for (const n of C.notes) console.log('note: ' + n);
if (A.includes('--check')) for (const n of C.check()) console.log('check: ' + n);
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(map)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('quarry.json: nothing to do'); else if (A.includes('--dry')) console.log('quarry.json: would change'); else { fs.writeFileSync(FILE, t); console.log('quarry.json: written, ' + Object.keys(C.M).map(k => C.M[k].length + ' ' + k).join(', ')); } }
