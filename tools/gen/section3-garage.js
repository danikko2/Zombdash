#!/usr/bin/env node
// Zombville General's parking garage (src/maps/hospital-garage.json, the level a campaign run on map 18 starts on), written from scratch by this script:
//   node tools/gen/section3-garage.js [--dry] [--force]     needs a built index.html; then build again, and node tools/check-map.js src/maps/hospital-garage.json
// A second run says "nothing to do". It refuses to write over a file that was edited since (the owner publishes maps from the Workshop: its revision goes up) unless --force.
// The plan (px): four drive aisles running north-south (W, CW, CE, E) and five running east-west (1 … 5) with double rows of stalls between them, a row along the north and the south wall.
//   north-west  the way in: the ramp down from the street with its gate shut, the army's roadblock, the booth       middle  the elevator core, the lobby south of it, where it is upstairs
//   north-east  a corner of the ceiling that came down                                                                south-east  the generator room, a door on aisle 5 and one on aisle E
//   south-west  the ramp to the level below, under water                                      along aisle 3 east  the hospital's overflow: cots, laundry, a cable on the floor that runs to the generator
// Pillars: rows A to D from the north, columns 1 to 10 from the west (world/s3-garage.js letters them). A wall's colour is the band of paint on it: blue west, amber middle, green east, red by the generator.
'use strict';
const fs = require('fs'), path = require('path'), { mapText } = require('../lib/map-text');
const FILE = path.join(__dirname, '../../src/maps/hospital-garage.json'), DRY = process.argv.includes('--dry'), FORCE = process.argv.includes('--force');
const TW = 100, TH = 84, W = TW * 32, H = TH * 32;                                              // 3200 × 2688
const X0 = 112, X1 = 3088, Y0 = 168, Y1 = 2576, T = 24;                                         // the hall's inside; the outer walls' thickness
const NS = { W: [X0, 352], CW: [1000, 1240], CE: [1800, 2040], E: [2848, X1] };                 // the aisles running north-south, x from … to
const EW = [null, [272, 512], [760, 1000], [1248, 1488], [1736, 1976], [2224, 2464]];           // the aisles running east-west, y from … to
const BL = { W: [352, 1000], M: [1240, 1800], E: [2040, 2848] };                                // the blocks between them, x from … to
const ROW = [null, [512, 760], [1000, 1248], [1488, 1736], [1976, 2224]];                       // the double rows, y from … to (each: stalls 104, a kerb of 40 with the pillars, stalls 104)
const SW = 62, SD = 104, PIL = 44;                                                              // a stall's width and depth, a pillar's side

// ---------- the file ----------
const J = {
  format: 'zombdash-map', version: 3, id: 'builtin-hospital-garage', name: 'Zombville General (garage)',
  description: 'The parking garage under Zombville General, without power: find the generator in the dark, bring the elevator back to life and ride it up to the hospital.',
  tileSize: 32, width: TW, height: TH, ground: 'asphalt_dark',
  terrain: { legend: { A: 'asphalt_dark' }, rows: Array.from({ length: TH }, () => 'A'.repeat(TW)) },
  perspective: true, feetCollision: true, lighting: { time: 'pitch', amount: 1 },
  layers: [['terrain', 'Terrain', 'tiles'], ['roads', 'Roads & paths', 'tiles'], ['ground', 'Ground detail'], ['buildings', 'Buildings'], ['walls', 'Walls & collision'], ['env', 'Environmental props'],
    ['interior', 'Interior props'], ['vehicles', 'Vehicles'], ['effects', 'Effects & lights'], ['spawns', 'Zombie spawns'], ['features', 'Special features']].map(([id, name, kind]) => ({ id, name, kind: kind || 'objects' })),
  props: [], vehicles: [], decals: [], effects: [], areas: [], paths: [], features: [], walls: [],
  playerStart: { x: 300, y: 292 }, zombieSpawns: { points: [], zones: [] }, created: '2026-12-22T00:00:00.000Z', updated: '2026-12-22T00:00:00.000Z'
};
const N = {}, id = p => p + (N[p] = (N[p] || 0) + 1);
const clean = o => { for (const k in o) if (o[k] === undefined) delete o[k]; return o; };
const wall = (x, y, w, h, style, o) => J.walls.push(clean(Object.assign({ id: id('w'), x, y, w, h, style: style || 'concrete' }, o)));
const prop = (kind, x, y, o) => J.props.push(clean(Object.assign({ id: id('p'), kind, x, y }, o)));
const car = (kind, x, y, rot, o) => J.vehicles.push(clean(Object.assign({ id: id('v'), kind, x, y, rot }, o)));
const decal = (kind, x, y, o) => J.decals.push(clean(Object.assign({ id: id('d'), kind, x, y }, o)));
const fx = (kind, x, y, o) => J.effects.push(clean(Object.assign({ id: id('x'), kind, x, y }, o)));
const area = (kind, x, y, w, h, o) => J.areas.push(clean(Object.assign({ id: id('a'), kind, x, y, w, h }, o)));
const line = (kind, points, o) => J.paths.push(clean(Object.assign({ id: id('l'), kind, points }, o)));
const feat = (kind, x, y, w, h, o) => J.features.push(clean(Object.assign({ id: id('f'), kind, x, y, w, h }, o)));
// the same dice every run
let seed = 20261222; const R = () => (seed = (seed * 48271) % 2147483647) / 2147483647, pick = L => L[Math.floor(R() * L.length)], rnd = (a, b) => a + R() * (b - a);

// ---------- the hall ----------
const BLUE = '#3f73b5', AMBER = '#d39a2a', GREEN = '#3d8a5a', RED = '#a8382e', zone = x => x < 1120 ? BLUE : x < 1920 ? AMBER : GREEN;
const cw = (x, y, w, h, c) => wall(x, y, w, h, 'pgwall', { color: c || zone(x + w / 2) });
area('pgfloor', X0, Y0, X1 - X0, Y1 - Y0, { options: { jx: 366, jy: 260 } });
feat('roof', X0 - T, Y0 - T, X1 - X0 + 2 * T, Y1 - Y0 + 2 * T, { options: { v: 'none' } });
const cut = (a, b, at) => { const L = [a, ...at.filter(v => v > a && v < b), b]; return L.slice(1).map((v, i) => [L[i], v]) };
for (const [a, b] of cut(X0 - T, X1 + T, [1120, 1920])) { cw(a, Y0 - T, b - a, T); cw(a, Y1, b - a, T) }
for (const [a, b] of cut(Y0, Y1, [800, 1500, 2000])) { cw(X0 - T, a, T, b - a, BLUE); cw(X1, a, T, b - a, a >= 2000 ? RED : GREEN) }
for (const k in NS) area('pglane', NS[k][0], 272, NS[k][1] - NS[k][0], k == 'E' ? 1704 : k == 'W' ? 2192 : 2192);
for (let r = 1; r <= 5; r++) area('pglane', r == 5 ? 740 : X0, EW[r][0], (r == 1 ? 2330 : r == 5 ? 2560 : X1) - (r == 5 ? 740 : X0), EW[r][1] - EW[r][0]);

// ---------- the elevator core: the bank as upstairs (four cars, the second from the left works), its doors on aisle 3 ----------
const EX = [1302, 1414, 1526, 1638], EY = 1184;
cw(1240, 1000, 560, 168, AMBER); cw(1240, 1168, 560, 16, AMBER); cw(1240, 1184, 62, 64, AMBER); cw(1734, 1184, 66, 64, AMBER);
EX.forEach((x, i) => { area('elev', x, EY, 96, 64, { options: { d: 's', st: ['pried', 'esc', 'shut', 'shut'][i] } }); if (i) cw(x - 16, 1184, 16, 64, AMBER); });
area('pgpaint', 1262, 1250, 514, 152, { color: '#47627f' });
EX.forEach((x, i) => prop('pgcab', x + 48, 1248, { var: i == 1 ? .5 : 0 })); prop('pgelev', 1518, 1250);
prop('pgpay', 1767, 1278); prop('vend3', 1271, 1278, { color: '#2f5a9a' }); prop('trash', 1230, 1272); prop('trash', 1816, 1276);
for (const x of [1286, 1396, 1640, 1750]) prop('bollard', x, 1412);
decal('text', 1518, 1376, { text: 'ELEVATORS', scale: 1.7, color: '#e8e8e0', opacity: .8 });
decal('bloodsmear', 1352, 1296, { rot: 90, scale: 1.2 }); decal('drag', 1352, 1330, { rot: 92, scale: 1.2 }); decal('handprint', 1420, 1270); decal('bloodtrail', 1330, 1420, { rot: 100, scale: 1.3 }); decal('bloodfoot', 1462, 1330, { rot: 250 });

// ---------- the generator room ----------
const GR = { x: 2584, y: 2000, w: X1 - 2584, h: Y1 - 2000 };
area('pgfloor', GR.x, GR.y, GR.w, GR.h, { color: '#7a7d80', options: { jx: 2700, jy: 2130 } });
for (const [a, b] of cut(GR.x - T, 2904, [2730])) cw(a, GR.y - T, b - a, T, RED); wall(2904, GR.y - T, 72, T, 'pgdoor'); cw(2976, GR.y - T, X1 - 2976, T, RED);
for (const [a, b] of [[2000, 2150], [2150, 2300], [2380, 2480], [2480, Y1]]) cw(GR.x - T, a, T, b - a, RED); wall(GR.x - T, 2300, T, 80, 'pgdoor');
area('pgpaint', 2716, 2220, 246, 128, { color: '#6a4a3c', options: { b: 'y' } });
prop('pgen', 2836, 2312); prop('pgswitch', 2690, 2031); prop('pgbatt', 3036, 2030); prop('fueltank', 2700, 2560); prop('gbench', 2836, 2034); prop('pgleaf', 2590, 2281, { rot: 270, text: 'GENERATOR|KEEP OUT' }); prop('pgleaf', 2590, 2399, { rot: 270 }); prop('pgleaf', 2996, 2006);
prop('barrel', 2618, 2470); prop('barrel', 2606, 2498); prop('barrel', 2636, 2498); prop('barrel', 3064, 2556); prop('cone', 2780, 2384); prop('cone', 2960, 2232); prop('trash', 2608, 2440); prop('fext', 2586, 2462, { rot: 270 }); prop('crate', 3052, 2420); prop('crate', 3056, 2386);
prop('pgsign', 2836, 2002, { text: 'DANGER|480 VOLTS', color: '#d9a92a' });
decal('oil', 2800, 2400, { scale: 1.5 }); decal('oil', 2720, 2360); decal('stain', 2980, 2480, { scale: 1.4 }); decal('footprints', 2930, 2130, { rot: 100 }); decal('blooddrips', 3010, 2450); decal('bloodpool', 3046, 2500, { scale: .8 }); decal('scorch', 2709, 2052, { scale: .7 }); decal('debris', 2735, 2070, { scale: .7 });

// ---------- pillars, walls between them, stalls ----------
// gaps: stalls kept free in both rows (a way through); wall: from pillar to pillar, with the words on it; rows: how many cars, which kind of trouble
const bays = [];
const bay = (r, b, i0, n, o) => { const x = b == 'W' ? 366 : b == 'M' ? 1241 : 2041, y = ROW[r][0], q = Object.assign({ r, b, x: x + i0 * SW, n, y, gaps: [], no: [] }, o); bays.push(q); area('pgstalls', q.x, y, n * SW, 2 * SD + 40, { options: { rows: '2', sw: SW, n0: r * 100 + { W: 1, M: 31, E: 61 }[b] } }); return q };
const pil = (r, xs) => { for (const x of xs) cw(x - PIL / 2, ROW[r][0] + SD - 2, PIL, PIL) };
const shear = (r, a, b, t, o) => { cw(a, ROW[r][0] + SD + 8, b - a, T); if (t) prop('pgsign', (a + b) / 2, ROW[r][0] + SD + 8 + T + 2, Object.assign({ text: t, var: 1 }, o)) };
bay(1, 'W', 0, 10, { gaps: [5, 6], no: [0, 1, 2] }); pil(1, [366, 614, 862]); shear(1, 388, 592, 'ELEVATORS →');
bay(1, 'M', 0, 9, { gaps: [5, 6] }); pil(1, [1241, 1489, 1737]); shear(1, 1263, 1467, 'ELEVATORS ↓');
bay(1, 'E', 0, 4, { gaps: [1, 2], no: [3] }); pil(1, [2041, 2289]);
bay(2, 'W', 0, 10, { gaps: [1, 2] }); pil(2, [366, 614, 862]); shear(2, 636, 840, 'ELEVATORS →');
bay(2, 'E', 0, 13, { gaps: [1, 2, 10], no: [3, 4, 5, 6, 7, 8, 9] }); pil(2, [2041, 2289, 2537, 2785]); shear(2, 2311, 2515, '← ELEVATORS');
bay(3, 'W', 0, 10, { gaps: [6, 7] }); pil(3, [366, 614, 862]); shear(3, 388, 592, 'EXIT ↑', { color: '#2f7a48' });
bay(3, 'M', 0, 9, { gaps: [6, 7] }); pil(3, [1241, 1489, 1737]); shear(3, 1263, 1467, 'ELEVATORS ↑');
bay(3, 'E', 0, 13, { gaps: [4, 5] }); pil(3, [2041, 2289, 2537, 2785]); shear(3, 2559, 2763, 'GENERATOR ROOM ↓', { color: '#d9a92a' });
bay(4, 'W', 6, 4, { gaps: [1, 2] }); pil(4, [366, 862]);
bay(4, 'M', 0, 9, { gaps: [1, 2] }); pil(4, [1241, 1489, 1737]); shear(4, 1511, 1715, 'GENERATOR ROOM →', { color: '#d9a92a' });
bay(4, 'E', 0, 8, { gaps: [4, 5] }); pil(4, [2041, 2289, 2537]);
const rows = [[622, 6, 'n', 1], [1241, 9, 'n', 11], [2041, 4, 'n', 21], [740, 4, 's', 41], [1880, 10, 's', 51]];   // along the north and the south wall: from x, how many, which wall, the first number
for (const [x, n, f, n0] of rows) area('pgstalls', x, f == 'n' ? Y0 : Y1 - SD, n * SW, SD, { options: { rows: '1', face: f, sw: SW, n0 } });

// ---------- the way in: the gate with the dead behind it, the ticket machine between the lanes, the booth, the army's roadblock ----------
prop('pggate', 286, 170); prop('pgexit', 462, 170, { var: .7 }); prop('pgsign', 628, 170, { text: 'ELEVATORS →', var: 1 });
prop('pgticket', 274, 412, { rot: 90 }); prop('lotgateup', 236, 470); prop('lotgate', 424, 470); prop('guardbooth', 510, 356);
prop('pgbump', 214, 548); decal('stopline', 200, 440, { scale: 1.1 }); decal('stopline', 360, 440, { scale: 1.1 }); decal('text', 200, 330, { text: 'STOP', scale: .8 }); decal('arrow', 210, 520, { rot: 90 }); decal('arrow', 346, 520, { rot: 270 });
prop('sbagw', 164, 640); prop('sbagw', 404, 566, { rot: 8 }); prop('jersey', 480, 520, { rot: 78 }); prop('jersey', 462, 588, { rot: 100 }); prop('rcbarr', 300, 664, { text: 'CHECKPOINT', rot: 6 }); prop('ammo', 420, 610); prop('ammo', 146, 600); prop('cone', 236, 616); prop('cone', 440, 498); prop('barrel', 136, 580);
car('hmv', 420, 690, 176); decal('bullets', 330, 600); decal('bullets', 200, 660); decal('bloodpool', 344, 616); decal('sheetbody', 214, 700, { rot: 12 }); decal('sheetbody', 178, 742, { rot: 176 }); decal('bloodtrail', 300, 720, { rot: 70 }); decal('flashlight', 372, 650, { rot: 300 }); decal('paper', 560, 420); decal('duffel', 152, 498);
prop('trash', 588, 300); prop('pgbump', 1120, 640); prop('pgbump', 2968, 1130); prop('pgbump', 1920, 1650);

// ---------- aisle 1: an ambulance across it ----------
car('amb', 1512, 404, 34, { damaged: true }); car('sedan', 1622, 338, 204, { damaged: true, color: '#77756c' });
decal('skid', 1330, 452, { rot: 158, scale: 1.5 }); decal('skid', 1400, 420, { rot: 150, scale: 1.3 }); decal('glass', 1590, 372, { scale: 1.3 }); decal('debris', 1560, 440); decal('glass', 1466, 350); decal('bloodtrail', 1420, 372, { rot: 20, scale: 1.2 }); decal('bloodpool', 1390, 350); decal('medlitter', 1430, 396, { scale: 1.2 }); decal('hubcap', 1660, 420); prop('gurney', 1398, 372, { rot: 70 }); prop('medcart', 1452, 310); decal('tiremarks', 1220, 470, { rot: 170, scale: 1.4 });
prop('pgstair', 1120, 170); decal('bloodsmear', 1120, 196, { rot: 5 }); decal('handprint', 1092, 190); prop('suitcase', 1180, 214); decal('clothes', 1060, 222);
prop('pgsign', 900, 170, { text: 'GENERATOR ROOM →', color: '#d9a92a' }); prop('pgsign', 1365, 170, { text: 'ELEVATORS ↓', var: 1 }); prop('pgsign', 2140, 170, { text: '← EXIT', color: '#2f7a48' });

// ---------- the north-east corner: the ceiling came down ----------
area('pgrubble', 2300, Y0, X1 - 2300, 600);
for (const [k, x, y, v, r] of [['s', 2446, 742, .45], ['h', 2566, 748, .2], ['s', 2676, 738, .7], ['h', 2786, 750, .3], ['s', 2912, 738, .4], ['h', 3018, 750, .1], ['h', 2380, 662, .3], ['h', 2322, 560, .7], ['s', 2400, 560, .72], ['h', 2318, 440, .2], ['s', 2426, 452, .15], ['h', 2330, 320, .6], ['s', 2400, 322, .5], ['h', 2346, 236, .3],
  ['h', 2560, 640, .2], ['s', 2660, 622, .1], ['h', 2800, 640, .4], ['s', 2920, 610, .5], ['h', 3016, 640, .3], ['s', 2600, 500, .4], ['h', 2740, 510, .1], ['s', 2860, 490, .7], ['s', 3000, 480, .2], ['h', 2540, 390, .3], ['s', 2680, 370, .15], ['h', 2830, 380, .2], ['s', 2960, 350, .45], ['s', 2520, 270, .65], ['h', 2660, 250, .1], ['s', 2800, 292, .2], ['h', 2930, 240, .3], ['s', 2996, 262, .72]])
  prop(k == 's' ? 'pgslab' : 'pgheap', x, y, k == 's' ? { var: v, rot: Math.round(rnd(-26, 26) / 2) * 2 || undefined } : { var: v });
car('sedan', 2300, 390, 8, { damaged: true, color: '#7d5a55' }); for (const [x, y, w, h] of [[2380, Y0, 708, 470], [2350, 640, 738, 60]]) wall(x, y, w, h, 'hidden');
fx('sparks', 2326, 392);

// ---------- the ramp to the level below, under water ----------
prop('pgpit', 600, 2372); for (const [x, y, w, h] of [[470, 1992, 12, 380], [718, 1992, 12, 380], [470, 2372, 260, 12]]) wall(x, y, w, h, 'lowconcrete');
prop('rcbarr', 600, 1984, { text: 'FLOODED' }); prop('cone', 508, 1980); prop('cone', 694, 1978); for (const [x, y, k] of [[430, 2060, 1.3], [760, 2300, 1.2], [590, 2440, 1.6], [420, 2330, 1.1], [800, 2160, 1]]) decal('pgpool', x, y, { scale: k });
decal('wetfloor', 600, 1950, { scale: 1.6 }); prop('pgsign', 114, 2060, { rot: 270, text: 'LEVEL C →', color: '#d9a92a' });

// ---------- aisle 3 east: where the hospital put people it had no room for ----------
for (const [x, y, k] of [[2324, 1236, 'cot'], [2374, 1236, 'cotx'], [2436, 1238, 'cot'], [2492, 1236, 'cotx']]) prop(k, x, y);
prop('ivp', 2350, 1212); prop('ivp', 2466, 1216); prop('linen', 2556, 1240); prop('linen', 2606, 1236, { rot: 8 }); prop('medcart', 2292, 1236); prop('gurney', 2620, 1330, { rot: 82 }); prop('wchair', 2210, 1296, { rot: 40 }); prop('fchair', 2404, 1286); prop('fchair', 2520, 1288, { var: .8 }); prop('biobin', 2650, 1232); prop('cardsign', 2264, 1272, { text: 'NO MORE BEDS|WAIT HERE' });
decal('medlitter', 2400, 1300, { scale: 1.3 }); decal('gauze', 2470, 1290); decal('bloodpool', 2374, 1296, { scale: .8 }); decal('blanket', 2324, 1290); decal('clipb', 2296, 1300); decal('ivbag', 2466, 1262); decal('pills', 2540, 1300); decal('teddy', 2438, 1310);
// ---------- aisle 5: the overflow of the morgue ----------
for (let i = 0; i < 8; i++) decal(i % 3 == 1 ? 'sheetbody' : 'bodybag', 1276 + i * 66, 2506, { rot: 88 + (i * 37 % 9) }); for (const [x, y, r] of [[1290, 2420, 4], [1366, 2414, 176]]) decal('bodybag', x, y, { rot: r }); prop('gurney', 1452, 2466, { rot: 80 }); prop('biobin', 1222, 2470); prop('biobin', 1222, 2506); prop('cardsign', 1200, 2430, { text: 'MORGUE FULL' }); prop('linen', 1810, 2520); decal('medlitter', 1500, 2440); decal('stain', 1420, 2490, { scale: 1.5 }); prop('fchair', 1560, 2440, { var: .8 });
// ---------- somebody lived in their car for a while ----------
prop('pgcdoor', 800, 1528, { rot: 270, color: '#c9ccd0' }); decal('sleepbag', 846, 1500, { rot: 80 }); prop('cooler', 872, 1566); decal('cans', 846, 1536); prop('suitcase', 770, 1486); decal('backpack', 880, 1500); prop('fchair', 892, 1548);
// ---------- burnt out ----------
for (const [x, y] of [[2196, 2030], [2258, 2034], [2256, 2172]]) decal('scorchround', x, y, { scale: .42 });

// ---------- parked cars, dusty ----------
const DUST = ['#8f8e88', '#7a5650', '#56637a', '#a9a69b', '#414146', '#776d55', '#56665a', '#8c7c5e', '#b5b2a6', '#6b7d8c', '#8d8278'], KIND = ['sedan', 'sedan', 'hatch', 'hatch', 'suv', 'suv', 'van', 'van', 'pickup', 'pickup'];
const park = (x, y, up, o) => { const { kind, ...rest } = o || {}, k = kind || pick(KIND); if (!o && R() < .07) return prop('pgcover', x + (up ? -22 : 22), y, { color: pick(['#8b95a1', '#a39a86', '#6f7f74']), rot: up ? 90 : 270 }); car(k, x + rnd(-3, 3), y + rnd(-3, 4), (up ? 90 : 270) + rnd(-2.5, 2.5), Object.assign({ color: pick(DUST) }, rest)) };
const PICK = { '3W0:7': { kind: 'sedan', color: '#c9ccd0' }, '4E0:2': { kind: 'sedan', burnt: true }, '4E0:3': { kind: 'suv', burnt: true }, '4E1:3': { kind: 'pickup', burnt: true }, '2W0:3': { kind: 'camper' }, '3E1:9': { kind: 'camper' }, '3E0:11': { kind: 'sedan', color: '#56637a' }, '2W1:8': { kind: 'sedan', color: '#7a5650' }, '3M0:1': { kind: 'police' } };
for (const q of bays) for (const up of [1, 0]) for (let i = 0; i < q.n; i++) { const key = q.r + q.b + (up ? 0 : 1) + ':' + i, x = q.x + i * SW + SW / 2, y = up ? q.y + 54 : q.y + 2 * SD + 40 - 54, f = PICK[key]; const dice = R(), keep = !q.gaps.includes(i) && !(q.no.includes(i) && !(q.r == 2 && up)); if (f) park(x, y, up, Object.assign({}, f)); else if (keep && dice < .5) { park(x, y, up); if (key == '3W0:8') J.props.pop() } } // (3W0:8, beside the car somebody lived in, is where its chair and cooler stand: what the dice park there is taken away again, so the rest of them fall the same)
for (const [x, n, f] of rows) for (let i = 0; i < n; i++) { if (R() > .55 || f == 'n' && x == 622 && i == 5) continue; park(x + i * SW + SW / 2, f == 'n' ? Y0 + 52 : Y1 - 52, f == 's') }
fx('hazard', 2041 + 11.5 * SW, 1488 + 54);

// ---------- the cable: from beside the elevators along aisle 3 and down aisle E to the generator ----------
line('pgcable', [[1792, 1262], [1846, 1300], [2060, 1290], [2230, 1330], [2700, 1322], [2830, 1360], [2872, 1480], [2866, 1700], [2900, 1880], [2940, 1984], [2946, 2100], [2966, 2200], [2950, 2270], [2900, 2290]], { color: '#d9762a' });

// ---------- lamps (var: under .15 dead, over .88 failing): those along the way back work, most others don't ----------
for (const [x, y, v, r] of [[2720, 2150, .5], [2990, 2430, .5, 90], [2968, 1840, .5, 90], [2968, 1500, .92, 90], [2700, 1400, .5], [2430, 1400, .1], [2180, 1400, .5], [1920, 1440, .95, 90], [1650, 1452, .5], [1380, 1452, .5], [2440, 2344, .5], [2100, 2344, .1], [1920, 2300, .93, 90], [1920, 1850, .5, 90], [1120, 1380, .1, 90],
  [700, 392, .1], [1000, 392, .05], [1120, 880, .03, 90], [1560, 880, .1], [2200, 880, .1], [2700, 880, .06], [800, 1380, .1], [232, 1000, .1, 90], [232, 1700, .02, 90], [1500, 1860, .1], [900, 1860, .1], [1500, 2340, .1]]) prop('pgtube', x, y, { var: v, rot: r });

// ---------- red beacons: between the ramp and the elevators, at the elevators, by the generator room ----------
prop('pgbeac', 1217, 636, { rot: 90 }); prop('pgbeac', 1246, 1250); prop('pgbeac', 3086, 1910, { rot: 90 });

// ---------- words ----------
prop('pgsign', 1238, 1120, { rot: 90, text: 'ELEVATORS →', var: 1 }); prop('pgsign', 1802, 1120, { rot: 270, text: '← ELEVATORS', var: 1 }); prop('pgsign', 2558, 2200, { rot: 90, text: 'GENERATOR ROOM →', color: '#d9a92a' }); prop('pgsign', 3086, 1740, { rot: 90, text: 'GENERATOR ROOM →', color: '#d9a92a' }); prop('pgsign', 3086, 1130, { rot: 90, text: 'GENERATOR ROOM →', color: '#d9a92a' }); prop('pgsign', 114, 900, { rot: 270, text: 'ELEVATORS →' }); prop('pgsign', 114, 1360, { rot: 270, text: 'ELEVATORS →' });
prop('pghung', 1120, 772, { text: '↓ ELEVATORS' }); prop('pghung', 1920, 1262, { text: '← ELEVATORS' }); prop('pghung', 1920, 1752, { text: 'GENERATOR ROOM →', color: '#d9a92a' }); prop('pghung', 2968, 1262, { text: 'GENERATOR ROOM ↓', color: '#d9a92a' }); prop('pghung', 1920, 780, { text: '← ELEVATORS' }); prop('pghung', 1120, 2240, { text: 'GENERATOR ROOM →', color: '#d9a92a' });
for (const [x, y, r] of [[760, 334, 0], [1080, 334, 0], [1900, 334, 0], [780, 450, 180], [1060, 700, 90], [1180, 700, 270], [1060, 1700, 90], [1180, 1700, 270], [1860, 900, 90], [1980, 900, 270], [1860, 2060, 90], [2300, 820, 0], [2300, 940, 180], [700, 820, 0], [700, 940, 180], [700, 1310, 0], [700, 1430, 180], [2400, 1800, 0], [2400, 1916, 180], [1500, 1800, 0], [1500, 1916, 180], [2908, 1600, 90], [3028, 1600, 270], [2908, 900, 90], [172, 1100, 90], [292, 1100, 270], [2200, 2284, 0], [2200, 2404, 180]]) decal('arrow', x, y, { rot: r, opacity: .7 });
for (const [x, y, t] of [[1300, 830, 'SLOW'], [980, 1430, 'EXIT'], [2620, 1916, 'EXIT']]) decal('text', x, y, { text: t, opacity: .7 });
// ---------- water, wear, what people dropped ----------
for (const [x, y, k] of [[1120, 540, 1], [1920, 1130, 1.1], [2968, 760, 1.4], [2420, 800, 1.5], [2700, 830, 1.3], [232, 860, 1], [1700, 960, 1], [1920, 2100, 1.2], [560, 1800, 1], [2140, 420, 1.2]]) decal('pgpool', x, y, { scale: k });
for (const [x, y] of [[880, 392], [1120, 1124], [1920, 640], [232, 1250], [2968, 1250], [1600, 1856], [2300, 2344], [2760, 1368]]) decal('drain', x, y);
for (const [x, y, r, k] of [[640, 860, 20, 1], [1420, 900, 200, 1.2], [2600, 900, 90, 1], [500, 1370, 300, 1], [1100, 1960, 40, 1.2], [2100, 1850, 160, 1], [2960, 1050, 10, 1], [1700, 2300, 80, 1]]) decal('crack_big', x, y, { rot: r, scale: k });
for (const [x, y] of [[980, 300], [1960, 900], [1140, 1300], [250, 1500], [1890, 1950], [2300, 1450], [1360, 2280], [2820, 1240]]) decal('paper', x, y); for (const [x, y, r] of [[1680, 860, 10], [2100, 940, 170], [420, 1900, 20], [1240, 1880, 5]]) decal('tiremarks', x, y, { rot: r, scale: 1.3 });
prop('cart', 1000, 1296, { rot: 30 }); prop('cart', 1048, 2120, { rot: 200 }); prop('wchair', 1846, 1180, { rot: 300 }); prop('gurney', 1050, 900, { rot: 14 }); prop('linen', 1846, 1060); prop('linen', 1838, 1110, { rot: 6 }); prop('wetsign', 1640, 1330); prop('cone', 1700, 620); prop('payphone', 1206, 1250); prop('trash', 890, 1010); prop('trash', 2010, 1500); prop('dumpster', 232, 2540); prop('dumpster', 160, 1420, { rot: 90 }); prop('barrel', 2830, 1700); prop('barrel', 2836, 1724); prop('pallet', 2806, 1952); prop('suitcase', 1960, 1310); decal('toy', 980, 1500); decal('handprint', 1120, 1490); decal('bloodtrail', 1960, 1560, { rot: 80, scale: 1.4 }); decal('bloodcrawl', 1930, 1660, { rot: 85, scale: 1.2 }); decal('deadz', 1900, 1790, { rot: 40 }); decal('bloodpool', 1900, 1796);
// ---------- under the ceiling: the sprinkler mains along the rows of pillars, the cable tray ----------
// (beside the pillars, not through their heads)
line('pgpipe', [[340, 602], [2320, 602]], { options: { k: 'spr' } }); line('pgpipe', [[340, 1578], [2830, 1578]], { options: { k: 'spr' } }); line('pgpipe', [[1210, 2058], [2550, 2058]], { options: { k: 'duct' } }); line('pgpipe', [[1806, 1090], [2830, 1090]], { options: { k: 'tray' } }); line('pgpipe', [[340, 1090], [900, 1090]], { options: { k: 'spr' } });

// ---------- fire hoses in their cabinets; the one by the generator room's west door was pulled out to put out the burning cars ----------
prop('pghose', 1214, 170); prop('pghose', 3086, 1500, { rot: 90 }); prop('pghose', 2558, 2430, { rot: 90, var: .7 });
line('pgfhose', [[2540, 2437], [2500, 2440], [2452, 2420], [2420, 2372], [2372, 2350], [2330, 2300], [2300, 2262], [2278, 2240]]);
decal('pgpool', 2262, 2252, { scale: .9 }); decal('glass', 2530, 2462, { scale: .7 });

// ---------- its zombies: where two hide in the generator room, where the others wander ----------
J.zombieSpawns.points = [{ id: 'hide1', x: 2646, y: 2112, enabled: true }, { id: 'hide2', x: 3040, y: 2470, enabled: true }];
J.zombieSpawns.zones = [{ id: 'roam1', x: 1810, y: 780, w: 1000, h: 700, enabled: true }, { id: 'roam2', x: 700, y: 1750, w: 1300, h: 700, enabled: true }];
feat('menuview', 1240, 1000, 560, 480);

// ---------- write it: through the game's own reader and writer (as map-normalise does), so that a second run finds the same text ----------
const P = require('../lib/map-publish'); let txt = mapText(J); try { for (let i = 0; i < 4; i++) { const n = P.canonical(txt); if (n === txt) break; txt = n } } catch (e) { console.log('(not normalised: ' + e.message + ' Build the game and run this again.)') }
let old = null; try { old = fs.readFileSync(FILE, 'utf8') } catch (e) {}
if (old === txt) console.log('hospital-garage.json: nothing to do');
else if (old && (JSON.parse(old).revision || 1) > 1 && !FORCE) { console.log('hospital-garage.json was published from the Workshop since (revision ' + JSON.parse(old).revision + '): not written. --force writes over it.'); process.exitCode = 1 }
else { if (!DRY) fs.writeFileSync(FILE, txt); console.log('hospital-garage.json: ' + ['props', 'vehicles', 'walls', 'decals', 'effects', 'areas', 'paths', 'features'].map(k => J[k].length + ' ' + k).join(', ') + (DRY ? ' (dry run)' : '')); }
