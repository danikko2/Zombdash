// tools/gen/section5-road.js — the road under the mountain (builtin-gates-road): the way into the last battle, the whole map file, written from the layout below (the owner, Dec 24, 2026: "we start the final
// battle by coming out of a long under ground road"). It runs south for 2,800 px: rock and a cave-in at the base's end, a parking hall, white tiles, at last marble and a red carpet; then daylight.
//   node tools/build.js && node tools/gen/section5-road.js [--check]      writes src/maps/gates-road.json (a second run: "nothing to do")
//   then: node tools/build.js && node tools/check-map.js src/maps/gates-road.json
// Its pieces and walls: src/js/world/s5-gates-8.js. What happens in it: src/js/bosses/kirk-scene.js.
'use strict';
const fs = require('fs'), path = require('path'), { city } = require('../lib/city-gen');
const FILE = path.join(__dirname, '../../src/maps/gates-road.json'), A = process.argv.slice(2);
const LAYERS = [['terrain', 'Terrain', 'tiles'], ['roads', 'Roads & paths', 'tiles'], ['ground', 'Ground detail'], ['buildings', 'Buildings'], ['walls', 'Walls & collision'], ['env', 'Environmental props'], ['interior', 'Interior props'], ['vehicles', 'Vehicles'], ['effects', 'Effects & lights'], ['spawns', 'Zombie spawns'], ['features', 'Special features']].map(([id, name, kind = 'objects']) => ({ id, name, kind }));
const TW = 50, TH_ = 100, W = TW * 32, H = TH_ * 32;
const C = city({ id: 'builtin-gates-road', name: 'The Road Under the Mountain', width: TW, height: TH_, ground: 'concrete', lighting: { time: 'underroad', amount: 0.9 }, layers: LAYERS, created: '2026-12-24T22:30:00.000Z', updated: '2026-12-24T22:30:00.000Z',
  description: 'A road for trucks, far below ground, that starts out as an army tunnel and ends with a carpet.', playerStart: { x: 800, y: 330 }, zombieSpawns: { points: [] } });
const V = (v, q = {}) => ({ var: v, ...q }), props = L => { for (const [k, x, y, q] of L) C.prop(k, x, y, q || {}); };
let ORD = 0; const ground = (P, s, b = 'none') => C.path('gtsground', P, { sharp: true, order: ++ORD, options: { s, b } }), box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
// ================= the way: [from y, to y, west wall, east wall] =================
const X0 = 640, X1 = 960, HALL = [900, 1420, 440, 1160], END = 3130;
C.zone('wl');
C.wall(0, 0, W, 150, 'gtstun'); for (const [x, w] of [[0, X0], [X1, W - X1]]) C.wall(x, HALL[1], w, END - HALL[1], 'gtstun');
for (const [x, w] of [[0, HALL[2]], [HALL[2], X0 - HALL[2]], [X1, HALL[3] - X1], [HALL[3], W - HALL[3]]]) C.wall(x, 150, w, HALL[0] - 150, 'gtstun');   // (the hall's shoulders are blocks of their own: a side that another block touches in part is not drawn at all)
C.wall(0, HALL[0], HALL[2], HALL[1] - HALL[0], 'gtstun'); C.wall(HALL[3], HALL[0], W - HALL[3], HALL[1] - HALL[0], 'gtstun');
// ================= the floor =================
C.zone('gr');
ground(box(X0, 140, X1, END + 70), 'concrete'); ground(box(HALL[2], HALL[0], HALL[3], HALL[1]), 'concrete');
C.street('road', [[800, 100], [800, 1200], [800, 2230]], { w: 196, walk: 0, rank: 0, cl: 'none', s: 'dark' });
for (let y = 260; y < 2180; y += 96) if (Math.abs(y + 22 - 408) > 44 && Math.abs(y + 22 - 1850) > 60 && Math.abs(y + 22 - 2170) > 44) ground(box(797, y, 803, y + 44), 'setts');
ground(box(X0, 2230, X1, END + 70), 'marble'); ground(box(X0, 2222, X1, 2236), 'setts', 'steel');
C.area('rug', 760, 2290, 80, 800, { color: '#8e1f28', color2: '#c79a3c', options: { pat: 0, fringe: 0 } });
for (const x of [476, 556, 636, 964, 1044, 1124]) ground(box(x - 2, 930, x + 2, 1110), 'marble');
// ================= ribs, lamps, signs =================
C.zone('rb');
const RIB = [[300, .1, 'SUBLEVEL 9'], [520, .1], [740, .1, 'NO STAFF BEYOND THIS POINT'], [1560, .4], [1740, .4, 'HUMANS: PLEASE TURN AROUND'], [1920, .4], [2100, .4, 'THIS MEANS YOU'], [2330, .9], [2520, .9, 'WIPE YOUR FEET'], [2710, .9], [2900, .9, 'WELCOME HOME']];
for (const [y, v, t] of RIB) C.prop('gtsrbt', 800, y, V(v, t ? { text: t } : {}));
props([['glkhang', 620, 1010], ['glkhang', 980, 1010], ['glkhang', 620, 1290], ['glkhang', 980, 1290], ['glkhang', 800, 1160]]);
// ================= the base's end =================
C.zone('ba');
props([['gtscave', 800, 220, { id: 'cave' }], ['glkcrate', 682, 372, V(.1)], ['ammo', 684, 424], ['jersey', 896, 462, { rot: 12 }], ['jersey', 900, 580, { rot: 172 }], ['sbagw', 896, 640], ['guardbooth', 902, 822], ['lotgateup', 846, 866], ['cone', 770, 480], ['cone', 846, 600], ['suitcase', 742, 452], ['gtsword', 800, 408, { text: 'KEEP OUT', ...V(.1) }]]);
C.car('mtruck', 704, 632, 90, { color: '#66704c' });
// ================= the hall: everything that is still to be moved in =================
C.zone('ha');
C.car('mtruck', 500, 1300, 90, { color: '#66704c' }); C.car('van', 1100, 1010, 90, { color: '#f2efe8' }); C.car('limo', 1090, 1290, 90, { color: '#f2efe8' });
props([['craftbench', 560, 940], ['gtscart', 520, 1030, { rot: 90 }], ['gtsthron', 1010, 968, { rot: 180 }], ['gtsthron', 960 + 6, 968, { rot: 180 }], ['gtstopi', 604, 1376, V(.3)], ['gtstopi', 640 + 4, 1376, V(.1)], ['gtsurn', 676, 1378, V(.4)], ['glkcrate', 1000, 1376, V(.1)], ['glkcrate', 1030, 1210, V(.4)], ['jncbags', 936, 1376, V(.2)], ['gtsgift', 660, 960, V(.2)], ['gtsgift', 700, 944, V(.7)], ['lvlugg', 0, 0]].slice(0, -1));
props([['gtsboard', 924, 944, { text: 'MOVING IN|HERCULES|HELEN|ACHILLES' }], ['handt', 0, 0]].slice(0, -1));
// ================= tiles =================
C.zone('ti');
props([['gtsurn', 668, 1640, V(.1)], ['gtsurn', 932, 1640, V(.1)], ['gtsurn', 668, 1830, V(.4)], ['gtsurn', 932, 1830, V(.4)], ['gtsurn', 668, 2010, V(.7)], ['gtsurn', 932, 2010, V(.7)], ['gtscart', 916, 1500, { rot: 90 }], ['gtsword', 800, 1850, { text: 'NO|LITTER', ...V(.1) }], ['gtsword', 800, 2170, { text: 'NEARLY', ...V(.6) }]]);
// ================= marble =================
C.zone('ma');
for (const y of [2420, 2615, 2805]) for (const e of [-1, 1]) C.prop('gtscol', 800 + e * 128, y, V(.9, { text: 'gold' }));
props([['gtstopi', 672, 2300, V(.6)], ['gtstopi', 928, 2300, V(.6)], ['gtsease', 704, 2570, V(.8)], ['gtsurn', 928, 2570, V(.2)], ['stanch', 702, 2704], ['stanch', 898, 2704], ['gtstopi', 672, 3000, V(.3)], ['gtstopi', 928, 3000, V(.3)], ['balloons', 706, 2960], ['balloons', 894, 2960]]);
C.feature('playerspawn', 700, 330, 200, 90, {}); C.M.features.pop();
// ================= the finished file =================
const map = C.done(); map.zombieSpawns = { points: [] };
for (const n of C.notes) console.log('note: ' + n);
if (A.includes('--check')) for (const n of C.check()) console.log('check: ' + n);
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(map)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('gates-road.json: nothing to do'); else if (A.includes('--dry')) console.log('gates-road.json: would change'); else { fs.writeFileSync(FILE, t); console.log('gates-road.json: written, ' + C.M.props.length + ' props, ' + C.M.walls.length + ' walls'); } }
