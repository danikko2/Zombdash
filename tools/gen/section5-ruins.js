// tools/gen/section5-ruins.js — Temple of Nobody (map 24), the whole map file, written from the layout below (the owner, Dec 24, 2026: "I also want you to do the other map ideas you spelled out
// they all sound great so the jungle ruins (night) …"). From south to north: the trail in along the drag marks from Landfall, the dig camp, the gorge with the giant that stands in it and five
// ways over the water (a ford, stepping stones, two rope bridges, a fallen hollow tree), the outer court with its avenue of statues, the great court on its platform in black water, the flooded
// halls and the inner room with the wall pictures; forest with trails and what lies in it on both sides.
//   node tools/build.js && node tools/gen/section5-ruins.js [--check] [--plan out.png] [--dry]      writes src/maps/ruins.json (a second run: "nothing to do")
//   then: node tools/build.js && node tools/check-map.js src/maps/ruins.json
// The models and painters: src/js/world/s5-ruins.js and its further parts (s5-ruins-2.js …).
'use strict';
const fs = require('fs'), path = require('path'), { city } = require('../lib/city-gen'), { Sheet, smooth } = require('../map-plan'), { thickets, ribbon } = require('../lib/thicket');
const FILE = path.join(__dirname, '../../src/maps/ruins.json'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const LAYERS = [['terrain', 'Terrain', 'tiles'], ['roads', 'Roads & paths', 'tiles'], ['ground', 'Ground detail'], ['buildings', 'Buildings'], ['walls', 'Walls & collision'], ['env', 'Environmental props'], ['interior', 'Interior props'], ['vehicles', 'Vehicles'], ['effects', 'Effects & lights'], ['spawns', 'Zombie spawns'], ['features', 'Special features']].map(([id, name, kind = 'objects']) => ({ id, name, kind }));
const TW = 128, TH_ = 124, W = TW * 32, H = TH_ * 32;
const C = city({
  id: 'builtin-ruins', name: 'Temple of Nobody', width: TW, height: TH_, ground: 'grass', lighting: { time: 'ruinight', amount: 1 }, layers: LAYERS, created: '2026-12-24T23:00:00.000Z', updated: '2026-12-25T08:00:00.000Z',
  description: 'Where the drag marks from the village end: deep rainforest at night, a gorge with black water in it, and an old temple half under water. Every statue in it is of the same man, and somebody has struck off every one of his faces. What glows here goes dark when the dead come near.',
  playerStart: { x: 1846, y: 3690 }, zombieSpawns: { points: [] }
});
const SPAWN = [], { rnd } = C, R0 = Math.round;
let ORD = 0; const put = (kind, P, q = {}) => C.path(kind, P, { sharp: false, order: ++ORD, ...q });
const land = (P, s, e = .5, q = {}) => put('lflland', P, { options: { s, e }, ...q }), way = (P, s, w, q = {}) => put('lflway', P, { width: w, options: { s, ...(q.o || {}) }, ...(q.id ? { id: q.id } : {}) });
const props = L => { for (const [k, x, y, q] of L) C.prop(k, x, y, q || {}); };
function oval(x, y, a, b, n, sd) { return Array.from({ length: n }, (_, i) => { const t = i / n * 2 * Math.PI, k = .93 + rnd('ov', sd, i) * .16; return [R0(x + Math.cos(t) * a * k), R0(y + Math.sin(t) * b * k)]; }); }
const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

// ================= where everything lies =================
// ---- the great court: a platform in black water, a causeway in the middle of each side ----
const CT = { x: 2048, y: 1790, rx: 550, ry: 450, cw: 80, m: 140, cut: 60 };   // cw: half a causeway's width; m: how wide the water round it is; cut: how much is taken off its corners
const PIL = [[-170, -150], [170, -150], [-170, 150], [170, 150], [-400, -180], [400, -180], [-400, 180], [400, 180], [-250, -340], [250, -340], [-250, 340], [250, 340]].map(([a, b]) => [CT.x + a, CT.y + b]);
const MOAT = (() => { const { x, y, rx, ry, cw, m, cut } = CT, one = (sx, sy) => [[x + sx * cw, y + sy * (ry + m)], [x + sx * (rx + m), y + sy * (ry + m)], [x + sx * (rx + m), y + sy * cw], [x + sx * rx, y + sy * cw], [x + sx * rx, y + sy * (ry - cut)], [x + sx * (rx - cut), y + sy * ry], [x + sx * cw, y + sy * ry]]; return { nw: one(-1, -1), ne: one(1, -1), sw: one(-1, 1), se: one(1, 1) }; })();
// ---- the gorge: its rim, the north side from west to east, the south side back; between x 1010 and 1200 the river falls in ----
const RIMN = [[1010, 2890], [1200, 2896], [1300, 2872], [1480, 2905], [1660, 2890], [1830, 2868], [1960, 2846], [2140, 2846], [2270, 2872], [2440, 2895], [2640, 2880], [2860, 2925], [3060, 2902], [3260, 2930], [3480, 2892], [3700, 2915], [3900, 2872], [4150, 2890]];
const RIMS = [[4150, 3180], [3900, 3190], [3700, 3230], [3480, 3215], [3260, 3250], [3060, 3225], [2860, 3262], [2640, 3240], [2440, 3262], [2270, 3290], [2140, 3310], [1960, 3310], [1830, 3290], [1660, 3262], [1480, 3240], [1290, 3262], [1150, 3240], [1010, 3200], [930, 3110], [918, 3000], [950, 2920]];
const GORGE = RIMN.concat(RIMS), GIANT = [2048, 3096];
// ---- the river above the falls: shallow, one can wade through all of it. It comes in from the west, past the one who sleeps in it, down the forest and round to the ford ----
const RIVER = [[-60, 1040], [120, 1052], [290, 1046], [420, 1060], [540, 1070], [700, 1068], [850, 1110], [900, 1220], [870, 1340], [760, 1410], [600, 1424], [470, 1440], [392, 1540], [372, 1700], [350, 1880], [356, 2050], [400, 2200], [500, 2330], [650, 2400], [820, 2500], [960, 2600], [1090, 2700], [1190, 2790], [1200, 2900], [1010, 2894], [980, 2830], [860, 2760], [720, 2690], [560, 2640], [420, 2590], [310, 2480], [236, 2330], [196, 2130], [190, 1900], [206, 1700], [226, 1520], [290, 1390], [330, 1270], [280, 1190], [120, 1180], [-60, 1176]];
const STONES = [[800, 2742], [832, 2696], [862, 2650], [894, 2604], [926, 2560]];
// ---- the temple ----
const HALL = { x: 1360, y: 600, w: 1376, h: 500 }, INNER = { x: 1720, y: 180, w: 656, h: 380 };
const HPIL = [[1476, 722], [1640, 722], [1804, 722], [1476, 978], [1640, 978], [1804, 978]].flatMap(([x, y]) => [[x, y], [2 * CT.x - x, y]]).concat([[1926, 770], [2170, 770], [1926, 930], [2170, 930]]);
// ---- trails: a third number is half how wide it is there ----
const TRAIL = {
  in: [[1716, 4030], [1752, 3900], [1806, 3790], [1880, 3690]],
  // south-west
  sw1: [[1580, 3480], [1420, 3470], [1230, 3420], [1050, 3390], [880, 3310], [760, 3170], [690, 3020], [600, 2860], [500, 2720], [470, 2600]], sw2: [[690, 3020], [520, 3110], [380, 3240], [320, 3430], [420, 3610], [640, 3720], [880, 3740], [1120, 3700], [1340, 3640], [1560, 3620]], sw3: [[880, 3310], [800, 3480], [860, 3620], [880, 3740]], sw4: [[880, 3310], [900, 3180], [850, 3040], [790, 2900], [800, 2790]],
  // south-east
  se1: [[2560, 3520], [2720, 3470], [2900, 3440], [3080, 3390], [3260, 3330]], se2: [[2900, 3440], [3010, 3560], [3110, 3700], [3300, 3790], [3520, 3800], [3740, 3730], [3860, 3570], [3820, 3400], [3640, 3320], [3450, 3310], [3260, 3330]], se3: [[2590, 3640], [2740, 3700], [2920, 3720], [3110, 3700]],
  rim: [[1560, 3400], [1660, 3340], [1850, 3370], [2048, 3376], [2260, 3368], [2440, 3340], [2560, 3420]],
  fr: [[3450, 3310], [3420, 3400], [3432, 3470]], fr2: [[3370, 3630], [3310, 3700], [3270, 3780]],
  // west of the temple, from the ford and the stones up to the inner room
  w1: [[560, 2330], [520, 2180], [500, 2060], [540, 1940], [530, 1820], [600, 1690], [620, 1560], [690, 1430]], w1b: [[640, 1060], [520, 940], [430, 800], [430, 640]], w1c: [[520, 520], [700, 420], [900, 380], [1140, 400], [1400, 410], [1700, 400]],
  w2: [[950, 2590], [930, 2440], [980, 2300], [1040, 2140], [1090, 1970], [1090, 1790], [1080, 1600], [1110, 1430], [1130, 1240], [1120, 1060], [1160, 900], [1340, 850]], w2b: [[930, 2440], [1090, 2510], [1260, 2560]],
  wx1: [[520, 1940], [700, 2040], [860, 2160], [1010, 2220]], wx2: [[610, 1680], [780, 1740], [930, 1770], [1090, 1790]], wx3: [[850, 1260], [980, 1220], [1130, 1240]], wx4: [[440, 760], [640, 830], [860, 850], [1140, 880]],
  // east of it, from the tree up to the inner room
  e1: [[3260, 2850], [3230, 2720], [3080, 2640], [2860, 2580]], e2: [[3230, 2720], [3420, 2600], [3640, 2520], [3760, 2380], [3730, 2210], [3600, 2070], [3500, 1950], [3480, 1800], [3470, 1640], [3440, 1500], [3520, 1360], [3560, 1220], [3500, 1070], [3520, 930]], e2b: [[3330, 600], [3170, 480], [2960, 400], [2700, 410], [2400, 400]],
  e3: [[2850, 2560], [2990, 2420], [3050, 2240], [3020, 2060], [3010, 1790], [3020, 1600], [2990, 1430], [2960, 1240], [2980, 1060], [2920, 900], [2750, 850]],
  ex1: [[3480, 1800], [3320, 1760], [3160, 1770], [3010, 1790]], ex2: [[3560, 1220], [3380, 1260], [3180, 1230], [2960, 1240]], ex3: [[3500, 1070], [3340, 960], [3160, 900], [2920, 900]], ex4: [[3640, 2520], [3820, 2600], [3930, 2720], [3830, 2820], [3620, 2830], [3430, 2820], [3260, 2850]], ex5: [[3730, 2210], [3560, 2280], [3400, 2270]],
  hid: [[3560, 1220], [3720, 1280], [3880, 1276], [3996, 1190], [4014, 1050], [3946, 910], [3780, 850]]
};
const NARROW = { fr: 40, fr2: 50, sw3: 34, sw4: 36, se3: 46, wx1: 38, wx3: 38, ex5: 36, hid: 36, w2b: 48 }, WIDE = 50;
// ---- clearings: [name, x, y, half across, half down] ----
const CLEAR = [['sleep', 650, 1250, 250, 186], ['grove', 440, 620, 176, 146], ['shrine', 500, 1870, 150, 120], ['colossus', 3470, 1800, 220, 150], ['garden', 3560, 760, 260, 190], ['frogs', 3440, 3560, 176, 120], ['swbay', 400, 3420, 130, 130], ['fordn', 590, 2290, 130, 70], ['fords', 480, 2690, 150, 60], ['terr', 3210, 2200, 210, 150], ['ne', 2960, 480, 130, 90], ['nw', 1050, 480, 150, 90]];
const CAMP = [[1540, 3440], [1660, 3350], [1850, 3330], [2048, 3326], [2260, 3330], [2440, 3340], [2580, 3410], [2650, 3530], [2600, 3680], [2440, 3780], [2220, 3820], [1980, 3816], [1760, 3800], [1610, 3720], [1530, 3580]];
const OUTER = [[1230, 2480], [1500, 2440], [2600, 2440], [2860, 2480], [2900, 2640], [2860, 2925], [2640, 2880], [2440, 2895], [2270, 2872], [2140, 2846], [1960, 2846], [1830, 2868], [1660, 2890], [1480, 2905], [1300, 2872], [1216, 2790], [1200, 2640]];
const RING = [[1200, 1100], [2896, 1100], [2896, 2500], [1200, 2500]];

// ================= the ground =================
C.zone('gr');
// what people laid and what grew over it (the base is forest floor)
for (const n in TRAIL) { const P = TRAIL[n].map(p => p.slice(0, 2)), w = (NARROW[n] || WIDE) * 2; way(P, 'earth', w - 14, { id: 'g-t-' + n }); }
for (const [n, x, y, a, b] of CLEAR) land(oval(x, y, a, b, 10, n), 'moss', .8, { id: 'g-cl-' + n });
land(CAMP, 'earth', .7, { id: 'g-camp' }); land([[1180, 1080], [2916, 1080], [2916, 2520], [2880, 2930], [1240, 2920], [1180, 2520]], 'moss', .5, { id: 'g-temple' });
const pave = (P, k, e, id, s, gr) => put('ruipave', P, { id, sharp: true, options: { k, e, ...(s ? { s } : {}), ...(gr ? { gr } : {}) } });
pave(OUTER, 'old', .75, 'pv-outer'); pave(RING, 'old', .5, 'pv-ring');
pave(box(CT.x - CT.rx - 20, CT.y - CT.ry - 20, CT.x + CT.rx + 20, CT.y + CT.ry + 20), 'court', 0, 'pv-court', 0, 1);
for (const [n, x0, y0, x1, y1] of [['n', CT.x - 82, CT.y - CT.ry - CT.m - 6, CT.x + 82, CT.y - CT.ry], ['s', CT.x - 82, CT.y + CT.ry, CT.x + 82, CT.y + CT.ry + CT.m + 6], ['w', CT.x - CT.rx - CT.m - 6, CT.y - 82, CT.x - CT.rx, CT.y + 82], ['e', CT.x + CT.rx, CT.y - 82, CT.x + CT.rx + CT.m + 6, CT.y + 82]]) pave(box(x0, y0, x1, y1), 'court', 0, 'pv-cw-' + n, 0, 1);
put('ruidisc', [[CT.x, CT.y], [CT.x + 168, CT.y]], { id: 'pv-disc', sharp: true });
pave(box(HALL.x, HALL.y, HALL.x + HALL.w, HALL.y + HALL.h), 'hall', 0, 'pv-hall'); pave(box(INNER.x, INNER.y, INNER.x + INNER.w, INNER.y + INNER.h), 'room', 0, 'pv-inner');

// two narrow channels run from the black water of the court along the avenue and fall into the gorge on both sides of the giant
const CHAN = [1900, 2196];
for (const x of CHAN) for (const s of [-1, 1]) pave(box(Math.min(x + s * 16, x + s * 29), 2380, Math.max(x + s * 16, x + s * 29), 2848), 'court', 0, 'pv-ch' + x + (s < 0 ? 'w' : 'e'));

// ================= the water =================
C.zone('wa');
put('ruiwade', RIVER, { id: 'river', options: { k: 'river', a: 60 } });
for (const n in MOAT) put('ruideep', MOAT[n], { id: 'moat-' + n, sharp: true, options: { d: 30, k: 'block' } });
put('ruideep', GORGE, { id: 'gorge', options: { d: 160, k: 'cliff' } });
put('ruifall', [[1014, 2893], [1196, 2897]], { id: 'fall-w', sharp: true, options: { k: 'moon' } });
for (const x of CHAN) { put('ruiwade', box(x - 17, 2378, x + 17, 2862), { id: 'chan-' + x, sharp: true, options: { k: 'light', a: 90 } }); put('ruifall', [[x - 16, 2857], [x + 16, 2857]], { id: 'fall-' + x, sharp: true, options: { k: 'glow' } }); }

// ================= the ways over it =================
C.zone('br');
for (const [n, x, y0, y1] of [['w', 1660, 2872, 3282], ['e', 2440, 2876, 3282]]) { C.area('ruirope', x - 38, y0, 76, y1 - y0, { id: 'rope-' + n }); for (const s of [-1, 1]) { C.prop('ruipost', x + s * 45, y0 + 6, { id: 'po-' + n + 'n' + (s > 0 ? 2 : 1) }); C.prop('ruipost', x + s * 45, y1 - 2, { id: 'po-' + n + 's' + (s > 0 ? 2 : 1) }); } }
C.area('ruiway', 3260 - 42, 2880, 84, 420, { id: 'log-way' }); C.prop('ruilog', 3260, 3090, { id: 'log' }); C.prop('ruilogtop', 3260, 3090, { id: 'log-top' });
STONES.forEach(([x, y], i) => C.prop('ruistone', x, y, { id: 'step' + (i + 1), var: +((i * .37 + .1) % 1).toFixed(2) }));

// ================= the great court =================
C.zone('ct');
PIL.forEach(([x, y], i) => C.prop('ruipillar', x, y, { id: 'pil' + (i + 1), var: [.05, .2, .3, .45, .17, .4, .07, .28, .35, .1, .48, .22][i] }));   // (var under .5: whole)

// four stands with the old guards in its north and south gates (var: .3 no head, .5 one arm, .7 whole, 0: the guardian herself; she changes places when nobody looks) and eight small guards along its rim, some of which
// she wakes (var: which way one looks, a share of a turn from east over south): bosses/petra-show.js
[[-120, -395, .5], [120, -395, .3], [-120, 365, .7], [120, 365, 0]].forEach(([x, y, v], i) => C.prop('ptrstand', CT.x + x, CT.y + y, { id: 'stand' + (i + 1), var: v }));
[[-310, -424, .25], [310, -424, .25], [-310, 424, .25], [310, 424, .25], [-522, -262, 0], [522, -262, .5], [-522, 262, 0], [522, 262, .5]].forEach(([x, y, v], i) => C.prop('ptrguard', CT.x + x, CT.y + y, { id: 'guard' + (i + 1), var: v }));

// ================= the outer court =================
C.zone('oc');
{
  const terr = (id, x, y, w, h, o) => C.area('ruiterr', x, y, w, h, { id: 't-' + id, order: ++ORD + 40, options: o }), P = (k, L) => { for (const [x, y, v, q] of L) C.prop(k, x, y, { ...(v != null ? { var: v } : {}), ...(q || {}) }); };
  // green that crept over the paving, puddles
  for (const [x, y, a, b] of [[1262, 2590, 60, 84], [1330, 2850, 90, 44], [1580, 2840, 84, 34], [2540, 2846, 96, 40], [2812, 2790, 74, 74], [2838, 2470, 66, 50], [1230, 2300, 50, 120], [1222, 1500, 44, 150], [1240, 1130, 90, 46], [2878, 1960, 46, 150], [2872, 1330, 50, 120], [2820, 1126, 110, 40], [1704, 2470, 56, 34], [2392, 2468, 60, 36], [2700, 2436, 90, 36], [1420, 2436, 80, 34]]) land(oval(x, y, a, b, 11, 'mo' + x), 'moss', .9, { id: 'g-mo' + x + '-' + y });
  for (const [x, y, a, b] of [[1716, 2580, 44, 24], [2400, 2700, 52, 27], [1270, 1960, 36, 50], [2832, 1560, 34, 58], [2470, 1146, 60, 20]]) put('ruiwade', oval(x, y, a, b, 9, 'pu' + x), { id: 'pud-' + x, options: { k: 'hall', a: 0 } });
  // a terrace on each side of the avenue: the west one with the workbench, the east one with the hand; one in two steps in the forest to the east
  terr('w', 1330, 2520, 300, 190, { z: 24, b: 0, s: 'se', w: 110 }); terr('e', 2480, 2510, 300, 200, { z: 24, b: 0, s: 'sw', w: 110 }); terr('m1', 3064, 2076, 292, 226, { z: 22, b: 0, s: 'sw', w: 120 }); terr('m2', 3130, 2100, 160, 112, { z: 46, b: 22, s: 's', w: 84, k: 'room' });
  P('ruilroot', [[1372, 2722, .1], [2742, 2722, .8], [2520, 2722, .4], [3090, 2314, .1], [3330, 2314, .8], [1590, 2722, .5]]);
  P('ruibrok', [[1266, 2452, .1], [1338, 2796, .62], [2846, 2452, .3], [2786, 2800, .1], [1566, 2452, .9], [2560, 2452, .6], [1216, 1300, .62], [2888, 1700, .9], [2874, 1180, .3], [1212, 1700, .9]]);
  for (const [n, x, y] of [['w', 1660, 2806], ['e', 2440, 2810], ['t', 3252, 2790]]) { C.prop('ruigate', x, y, { id: 'gate-' + n }); C.prop('ruigatetop', x, y, { id: 'gatetop-' + n }); }
  P('ruiblock', [[1240, 2690, .1], [1520, 2766, .4], [2350, 2566, .1], [1230, 2020, .6], [1236, 1420, .1], [2856, 2130, .4], [2880, 1430, .85], [1296, 1040, .4], [2560, 1160, .1], [2968, 2336, .4], [3390, 2154, .1]]);
  P('ruidrum', [[1262, 2372, .2], [2828, 2330, .7, { rot: 90 }]]);
  C.prop('ruihand', 2690, 2590, { id: 'hand3', var: .8 }); C.prop('ruiman', 3210, 2150, { id: 'mound-man', var: .5 }); P('ruivot', [[1360, 2546, .1], [1396, 2540, .5], [2512, 2536, .9], [3094, 2110, .4], [3328, 2112, .1]]);
  // moonlight lies in the open places
  for (const [x, y, r, k] of [[2048, 1790, 250, .62], [1660, 1980, 170, .4], [2440, 1600, 170, .4], [2048, 2640, 210, .5], [1470, 2600, 170, .5], [2640, 2620, 170, .45], [1280, 1700, 150, .4], [2816, 2060, 150, .4], [3210, 2170, 170, .7], [2048, 1150, 150, .4], [3560, 760, 160, .4], [500, 1870, 120, .4]]) C.fx('ruimoon', x, y, { options: { r, k, b: 0 } });
  // stones that lean over a way: they fall when shot or pushed, and stand again after the break
  for (const [n, x, y, r] of [['1', 1186, 2110, 180], ['2', 2912, 1950, 0], ['3', 1034, 2478, 180], ['4', 3120, 3352, 0], ['5', 2484, 508, 0]]) C.prop('ruilean', x, y, { id: 'lean' + n, rot: r });
}

// ================= the temple =================
C.zone('te');
{
  // walls 22 px thick, 100 high (world/s5-ruins-5.js); a doorway is a wall one walks under
  const T = 22, w = (x0, y0, x1, y1, s = 'stone') => C.wall(x0, y0, x1 - x0, y1 - y0, s), run = (hz, at, a, b, cuts) => { let u = a; for (const [c, half, s] of cuts) { const p = c - half, q = c + half; if (hz) { w(u, at, p, at + T); if (s) w(p, at, q, at + T, s); } else { w(at, u, at + T, p); if (s) w(at, p, at + T, q, s); } u = q; } if (hz) w(u, at, b, at + T); else w(at, u, at + T, b); };
  const H1 = { x0: HALL.x, y0: HALL.y, x1: HALL.x + HALL.w, y1: HALL.y + HALL.h }, I1 = { x0: INNER.x, y0: INNER.y, x1: INNER.x + INNER.w };
  run(true, H1.y1 - T, H1.x0, H1.x1, [[CT.x, 80, 'ruidoor']]); run(true, H1.y0, H1.x0, H1.x1, [[1850, 46, 'ruidoor'], [2246, 46, 'ruidoor'], [2602, 42, 0]]);
  run(false, H1.x0, H1.y0 + T, H1.y1 - T, [[850, 60, 'ruidoor']]); run(false, H1.x1 - T, H1.y0 + T, H1.y1 - T, [[850, 60, 'ruidoor']]);
  run(true, I1.y0, I1.x0, I1.x1, []); run(false, I1.x0, I1.y0 + T, H1.y0, [[420, 46, 'ruidoor']]); run(false, I1.x1 - T, I1.y0 + T, H1.y0, [[420, 46, 'ruidoor']]);
  C.feature('roof', H1.x0 - 3, H1.y0 - 3, HALL.w + 6, HALL.h + 6, { i: 'ruihall' }, { id: 'rf-hall' }); C.feature('roof', I1.x0 - 3, I1.y0 - 3, INNER.w + 6, H1.y0 + T - I1.y0, { i: 'ruiinner' }, { id: 'rf-inner' });
  // the water on both sides of a dry way in the middle; the way's edge has lost a block here and there
  const edge = (x, s) => { const P = []; for (let i = 0, y = 624; y < 1076; i++) { const e = Math.min(1076, y + 34 + Math.floor(rnd('he', s, i) * 40)), d = R0((rnd('hd', s, i) - .42) * 34); P.push([x + s * d, y], [x + s * d, e]); y = e; } return P; };
  put('ruiwade', [[H1.x0 + T, 624], ...edge(1978, 1), [H1.x0 + T, 1076]], { id: 'hall-w', sharp: true, options: { k: 'hall', a: 0 } }); put('ruiwade', [[H1.x1 - T, 624], ...edge(2118, -1), [H1.x1 - T, 1076]], { id: 'hall-e', sharp: true, options: { k: 'hall', a: 180 } });
  // its pillars: three rows on each side, two pairs along the way
  HPIL.forEach(([x, y], i) => C.prop('ruihpil', x, y, { id: 'hp' + (i + 1), var: +((i * .39 + .12) % 1).toFixed(2) }));
  // where the roof fell in
  for (const [x, y, r, k] of [[1562, 846, 104, 1.1], [1716, 1010, 60, .8], [2048, 838, 92, 1.1], [2372, 716, 70, .9], [2536, 900, 110, 1.1], [2048, 424, 96, 1.7]]) C.fx('ruimoon', x, y, { options: { r, k, b: 1 } });
  for (const [k, x, y, c] of [['ruilily', 1436, 780, 'teal'], ['ruilily', 1560, 906, 'violet'], ['ruilily', 1722, 800, 'teal'], ['ruilily', 1868, 1036, 'blue'], ['ruilily', 1420, 1030, 'violet'], ['ruilily', 1876, 676, 'teal'], ['ruilily', 2218, 676, 'violet'], ['ruilily', 2380, 830, 'teal'], ['ruilily', 2540, 1030, 'blue'], ['ruilily', 2670, 800, 'teal'], ['ruilily', 2560, 690, 'amber'], ['ruilily', 2240, 1010, 'teal'],
    ['ruimoss', 1400, 660, 'teal'], ['ruimoss', 2694, 1050, 'teal'], ['ruicaps', 1764, 588, 'amber'], ['ruicaps', 2338, 588, 'amber'], ['ruimoss', 1962, 452, 'teal'], ['ruimoss', 2150, 480, 'teal']]) C.prop(k, x, y, { color: { teal: '#3fd8bc', violet: '#a77bff', amber: '#ffb24a', blue: '#58b4ff' }[c], var: +rnd('hg', x, y).toFixed(2) });
  // what came down with the roof
  for (const [x, y, v] of [[1530, 800, .1], [1604, 884, .6], [1700, 1046, .35], [2372, 772, .3], [2536, 926, .85], [2584, 866, .12]]) C.prop('ruiblock', x, y, { var: v });
  // its front to the court: two masks beside the door, a great fig's roots over the wall, steps
  for (const [x, s] of [[1862, 1], [2234, 2]]) C.prop('ruimask', x, H1.y1 + 9, { id: 'mask' + s });
  for (const [x, v] of [[1500, .1], [1642, .5], [2560, .8], [2404, .3]]) C.prop('ruiroots', x, H1.y1 + 9, { var: v });
  C.area('ruistep', CT.x - 92, H1.y1, 184, 44, { id: 'st-door', order: ++ORD, options: { n: 3, a: 's' } });
  // the inner room
  C.prop('ruipics', CT.x, I1.y0 + T, { id: 'pics' }); C.prop('ruialtar', CT.x, 424, { id: 'altar' });
}

// ================= the statues =================
C.zone('st');
C.prop('ruigiant', GIANT[0], GIANT[1], { id: 'giant' });
[[1836, 2524, .1], [2260, 2524, .5], [1836, 2650, .9], [2260, 2650, .15], [1836, 2776, .55], [2260, 2776, .85]].forEach(([x, y, v], i) => C.prop('ruiman', x, y, { id: 'av' + (i + 1), var: v }));
// the sleeper in the river, his hand; the colossus the trail runs under; the one with a face, behind roots; the little ones, some with a light in front of them
const lights = L => { for (const [k, x, y, c] of L) C.prop(k, x, y, { color: { teal: '#3fd8bc', violet: '#a77bff', amber: '#ffb24a', blue: '#58b4ff' }[c], var: +rnd('sg', x, y).toFixed(2) }); };
C.prop('ruisleep', 640, 1232, { id: 'sleeper' }); C.fx('ruimoon', 640, 1262, { options: { r: 150, k: 1.1, b: 1 } }); C.prop('ruihand', 826, 1322, { id: 'hand1', var: .2 });
lights([['ruilily', 500, 1150, 'teal'], ['ruilily', 470, 1310, 'violet'], ['ruilily', 780, 1120, 'teal'], ['ruilily', 560, 1398, 'teal'], ['ruilily', 742, 1392, 'blue'], ['ruilily', 850, 1230, 'violet'], ['ruilily', 408, 1200, 'teal']]);
C.prop('ruicolo', 3470, 1800, { id: 'colo' }); C.prop('ruicolotop', 3470, 1800, { id: 'colo-top' });
lights([['ruimoss', 3380, 1890, 'teal'], ['ruicaps', 3604, 1888, 'violet'], ['ruibells', 3300, 1712, 'blue']]);
C.prop('ruiwhole', 3900, 1086, { id: 'whole' }); lights([['ruimoss', 3856, 1172, 'amber'], ['ruicaps', 3966, 1166, 'amber'], ['ruipuffs', 3838, 1148, 'teal']]);
for (let i = 0; i < 7; i++) { const a = Math.PI * (1.08 + i * .14), x = R0(500 + Math.cos(a) * 112), y = R0(1866 + Math.sin(a) * 66); C.prop('ruivot', x, y, { var: +((i * .37 + .05) % 1).toFixed(2) }); }
C.prop('ruihand', 500, 1862, { id: 'hand2', var: .1 }); lights([['ruicaps', 452, 1880, 'amber'], ['ruicaps', 548, 1882, 'amber'], ['ruipuffs', 500, 1902, 'amber'], ['ruimoss', 414, 1850, 'teal'], ['ruimoss', 588, 1846, 'teal']]);

// ================= the dig camp =================
C.zone('ca');
{
  const P = (k, L) => { for (const [x, y, v, q] of L) C.prop(k, x, y, { ...(v != null ? { var: v } : {}), ...(q || {}) }); };
  // the caretaker's: hut, barrier over the way to the bridge, broom, shelf; her words for visitors
  C.prop('ruihut', 1832, 3452, { id: 'hut' }); C.prop('ruibar', 1722, 3404, { id: 'barrier' }); C.prop('broom', 1760, 3462); C.prop('ruilost', 1994, 3440, { id: 'lost' });
  P('ruisign', [[1986, 3352, null, { text: 'NO PHOTOGRAPHS' }], [1780, 2826, null, { text: 'PLEASE DO NOT|LEAN ON THE GODS' }], [1914, 3478, null, { text: 'OPEN|9 TO 5', color: '#efe6cc' }], [1736, 3724, null, { text: 'DIG TEAM 3|DO NOT DRINK|FROM THE TEMPLE' }]]);
  P('stanch', [[2070, 3326], [2134, 3326], [2198, 3327]]); C.prop('lflscope', 2126, 3372); C.prop('bench', 2060, 3398);
  // the dig: the hole with the nose, sieve, finds, crates
  C.area('ruidig', 2262, 3440, 270, 190, { id: 'dig', options: { d: 26 } }); C.prop('ruinose', 2440, 3540, { id: 'nose' });
  C.prop('ruisieve', 2200, 3598); C.prop('ruifinds', 2136, 3508, { id: 'finds' }); C.prop('ruicrate', 2066, 3566, { id: 'samples' });
  P('crate', [[2002, 3554], [1990, 3580], [2600, 3436], [2622, 3458]]); C.prop('wheelb', 2226, 3660, { rot: 20 }); C.prop('shovel', 2246, 3540); C.prop('bucket', 2150, 3616); C.prop('bucket', 2246, 3420);
  // where they work and sleep: map table and workbench, tents, the white one is new
  C.prop('craftbench', 2170, 3716, { id: 'bench1' }); C.prop('ruimap', 2282, 3756, { id: 'map' }); P('owtent', [[2010, 3786], [2430, 3766]]); C.prop('glktent', 2584, 3620, { id: 'lab', var: .4 }); C.prop('gen3', 2508, 3694); C.prop('worklight', 2556, 3436); C.prop('worklight', 2228, 3424);
  P('ruilamp', [[1736, 3480], [2096, 3706], [1700, 3640], [2404, 3704]]); C.prop('campring', 1930, 3614); C.prop('logb', 1940, 3672); C.prop('logb', 1850, 3590, { rot: 80 }); C.prop('lflchest', 2356, 3790); C.prop('lfllant', 2060, 3778, { var: .1 });
  C.fx('fire', 1930, 3606, {});
}
// something was dragged this way, from the village to the black water
for (const [i, P] of [[[1716, 4060], [1752, 3910], [1806, 3790], [1790, 3650], [1716, 3520], [1668, 3400], [1660, 3300]], [[1660, 2868], [1660, 2790], [1700, 2690], [1764, 2560], [1786, 2470], [1790, 2390]]].entries()) C.path('lfltrack', P, { id: 'drag' + i, width: 26, order: ++ORD + 60, sharp: false, options: { k: 'drag' } });

// ================= the forest's own places =================
C.zone('fp');
{
  const col = { teal: '#3fd8bc', violet: '#a77bff', amber: '#ffb24a', blue: '#58b4ff' }, L = (k, x, y, c) => C.prop(k, R0(x), R0(y), { color: col[c], var: +rnd('fp', R0(x), R0(y)).toFixed(2) });
  // the garden in the north-east: everything that shines, in rings round a small pool, and a workbench somebody carried there
  put('ruiwade', oval(3560, 800, 92, 50, 11, 'gp'), { id: 'pool-g', options: { k: 'hall', a: 0 } });
  for (const [r0, r1, n, K] of [[118, 70, 11, ['ruicaps', 'ruibells', 'ruipuffs']], [176, 112, 15, ['ruibells', 'ruicaps', 'ruimoss']], [226, 156, 17, ['ruicaps', 'ruimoss', 'ruipuffs']]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r0, x = 3560 + Math.cos(a) * r0 * (.94 + rnd('ga', r0, i) * .12), y = 800 + Math.sin(a) * r1 * (.94 + rnd('gb', r0, i) * .12); if (Math.abs(x - 3560) < 74 && y < 740 || Math.abs(x - 3500) < 50 && y > 880 || y < 620) continue; if (x > 3600 && y > 900) continue; L(K[i % K.length], x, y, ['violet', 'teal', 'violet', 'blue', 'amber'][Math.floor(rnd('gc', r0, i) * 5)]); }
  L('ruilily', 3520, 790, 'violet'); L('ruilily', 3590, 812, 'teal'); L('ruilily', 3560, 776, 'amber'); C.prop('craftbench', 3560, 690, { id: 'bench3' }); C.prop('ruihand', 3650, 716, { var: .3 });
  // the grove in the north-west: old giants, violet light; the frogs' pond in the south-east
  C.prop('lflgiant', 310, 590); C.prop('lflgiant', 404, 498); C.prop('ruibrok', 440, 700, { var: .9 }); for (const [k, x, y, c] of [['ruibells', 380, 640, 'violet'], ['ruicaps', 500, 610, 'violet'], ['ruimoss', 440, 620, 'violet'], ['ruibells', 470, 560, 'blue'], ['ruipuffs', 400, 580, 'violet'], ['ruimoss', 520, 690, 'teal']]) L(k, x, y, c); C.prop('ruivot', 412, 560, { var: .1 }); C.prop('ruivot', 460, 552, { var: .8 });
  put('ruiwade', oval(3440, 3566, 118, 70, 11, 'fr'), { id: 'pool-f', options: { k: 'hall', a: 0 } }); for (const [k, x, y, c] of [['ruilily', 3390, 3560, 'teal'], ['ruilily', 3470, 3590, 'blue'], ['ruilily', 3490, 3540, 'teal'], ['ruicaps', 3320, 3520, 'amber'], ['ruibells', 3562, 3600, 'blue'], ['ruimoss', 3400, 3476, 'teal'], ['ruipuffs', 3546, 3500, 'amber']]) L(k, x, y, c);
  // a nose of its own in the south-west; broken walls and a giant in the two clearings beside the inner room; little ones at the ford
  C.prop('ruinose', 392, 3410); for (const [k, x, y, c] of [['ruimoss', 340, 3380, 'teal'], ['ruicaps', 452, 3456, 'amber'], ['ruibells', 360, 3486, 'violet']]) L(k, x, y, c);
  for (const [x, y, v] of [[1000, 456, .1], [1110, 520, .62], [2900, 452, .3], [3010, 520, .9]]) C.prop('ruibrok', x, y, { var: v }); for (const [x, y, v] of [[620, 2300, .1], [560, 2270, .6], [440, 2708, .9], [520, 2700, .2]]) C.prop('ruivot', x, y, { var: v }); C.prop('ruiblock', 960, 530, { var: .8 }); C.prop('ruiblock', 2990, 440, { var: .2 });
  C.prop('craftbench', 1472, 2470, { id: 'bench2' });
}

// ================= the thick of the forest =================
C.zone('fo');
// (low growth where something behind it is worth seeing)
const LOWJ = [[[-60, 1000], [104, 1012], [130, 1120], [100, 1236], [-60, 1240]], [[1808, 3858], [1980, 3852], [2230, 3856], [2450, 3816], [2620, 3716], [2706, 3736], [2716, 4060], [1808, 4060]], [[3330, 3690], [3440, 3676], [3560, 3690], [3560, 3740], [3440, 3750], [3340, 3740]], [[3060, 2424], [3200, 2416], [3340, 2424], [3360, 2476], [3220, 2496], [3070, 2486]], [[3808, 1346], [3900, 1340], [4000, 1352], [4010, 1500], [3900, 1520], [3800, 1490]]];
const OPEN = [{ P: CAMP, closed: 1, w: 6 }, { P: OUTER, closed: 1, w: 26 }, { P: box(1190, 1090, 2906, 2510), closed: 1, w: 20 }, { P: box(HALL.x - 70, HALL.y - 60, HALL.x + HALL.w + 70, HALL.y + HALL.h + 20), closed: 1, w: 0 }, { P: box(INNER.x - 60, INNER.y - 130, INNER.x + INNER.w + 60, INNER.y + INNER.h), closed: 1, w: 0 },
  { P: RIVER, closed: 1, w: 16 }, { P: GORGE, closed: 1, w: 14 }, ...CLEAR.map(([n, x, y, a, b]) => ({ P: oval(x, y, a, b, 10, n), closed: 1, w: 4 })), ...Object.keys(TRAIL).map(n => ({ P: TRAIL[n], w: NARROW[n] || WIDE })), { P: [[1500, 3300], [1660, 3300], [2048, 3350], [2440, 3300], [2600, 3330]], w: 50 }, { P: oval(3200, 2366, 190, 44, 9, 'm3'), closed: 1, w: 4 }, { P: oval(1050, 2478, 84, 56, 9, 'l3'), closed: 1, w: 4 }, { P: oval(3130, 3346, 80, 60, 9, 'l4'), closed: 1, w: 4 }, { P: oval(2500, 508, 96, 56, 9, 'l5'), closed: 1, w: 4 }, { P: oval(3900, 1130, 118, 112, 9, 'who'), closed: 1, w: 4 }, ...LOWJ.map(P => ({ P, closed: 1, w: 0 })), { P: [[3260, 2800], [3260, 2960]], w: 80 }, { P: [[3260, 3220], [3260, 3360]], w: 84 }];
const THICK = thickets({ region: [[-90, -90], [W + 90, -90], [W + 90, H + 90], [-90, H + 90]], open: OPEN, cell: 10, amp: 15, min: 9000, small: 2600, seed: 'ruins' });
LOWJ.forEach((P, i) => put('lfljungle', P, { id: 'jl' + i, options: { d: 1.4, k: 'low' } }));
THICK.forEach((t, i) => put('lfljungle', t.P, { id: 'j' + i, options: { d: t.low ? 1.4 : 1, ...(t.low ? { k: 'low' } : {}) } }));

// ================= what glows =================
C.zone('gl');
const GC = { teal: '#3fd8bc', violet: '#a77bff', amber: '#ffb24a', blue: '#58b4ff' }, GLOW = [];
{
  const inP = (P, x, y) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) on = !on; } return on; }, edge = (P, x, y) => { let m = null; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l)), X = a[0] + dx * t, Y = a[1] + dy * t, d = Math.hypot(x - X, y - Y); if (!m || d < m[0]) m = [d, X, Y]; } return m; };
  const wetR = (x, y) => inP(RIVER, x, y), dry = (x, y) => !wetR(x, y) && !inP(GORGE, x, y) && !Object.values(MOAT).some(P => inP(P, x, y)) && x > 30 && y > 40 && x < W - 30 && y < H - 30;
  const HIDE = [[3800, 850, 4000, 1086], [3230, 1560, 3710, 1868], [3130, 1980, 3290, 2140], [1580, 2700, 1740, 2806], [2360, 2700, 2520, 2806], [3170, 2690, 3330, 2790]];
  const glow = (k, x, y, c, m = 60) => { x = R0(x); y = R0(y); if (HIDE.some(h => x > h[0] && x < h[2] && y > h[1] && y < h[3])) return 0; if (LOWJ.some(P => [[0, 0], [50, 0], [-50, 0], [0, 40], [0, -40]].some(([a, b]) => inP(P, x + a, y + b)))) return 0; if (GLOW.some(g => Math.hypot(g[0] - x, g[1] - y) < m)) return 0; GLOW.push([x, y]); C.prop(k, x, y, { color: GC[c] || c, var: +rnd('gv', x, y).toFixed(2) }); return 1; };
  // along the foot of the thickets: every so often a family of something, more where few people go
  let n = 0; for (const t of THICK) { let run = 0, next = 60 + rnd('g0', t.area) * 90; const P = t.P; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; run += Math.hypot(b[0] - a[0], b[1] - a[1]); if (run < next) continue; run = 0; next = 92 + rnd('g1', t.area, i) * 120; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let q = [m[0] + (b[1] - a[1]) / l * 9, m[1] - (b[0] - a[0]) / l * 9]; if (inP(P, ...q)) q = [m[0] * 2 - q[0], m[1] * 2 - q[1]]; if (!dry(...q)) continue; const u = rnd('g2', t.area, i), camp = inP(CAMP.map(p => [2080 + (p[0] - 2080) * 1.15, 3570 + (p[1] - 3570) * 1.2]), ...q); if (camp && u < .6) continue; n += glow(u < .5 ? 'ruicaps' : u < .78 ? 'ruibells' : u < .92 ? 'ruimoss' : 'ruipuffs', q[0], q[1], u < .5 ? (rnd('g3', i, t.area) < .8 ? 'teal' : 'blue') : u < .78 ? (rnd('g3', i, t.area) < .7 ? 'violet' : 'teal') : u < .92 ? 'teal' : 'amber'); } }
  console.log('glow: ' + n + ' along the thickets');
}

// ================= where the dead come from =================
// (spots in the open for the crowd that crawls out; most of them come out of the water or the leaves near by: world/s5-ruins-3.js, -9)
SPAWN.push([1716, 3940], [1590, 3520], [620, 3700], [1000, 3730], [360, 3300], [690, 3080], [822, 3446], [818, 2960], [466, 2690], [2720, 3480], [3000, 3560], [3300, 3780], [3740, 3730], [3840, 3480], [3560, 3312], [2780, 3700], [560, 2290], [480, 2040], [600, 1700], [930, 2440], [1090, 1970], [1090, 1700], [1120, 1240], [1140, 880], [640, 830], [430, 740], [780, 410], [1180, 400], [1560, 400], [2560, 400], [2940, 400], [3180, 480], [3520, 930], [3940, 890], [3720, 1270], [3440, 1500], [3500, 1950], [3730, 2230], [3640, 2520], [3920, 2700], [3240, 2720], [3000, 2420], [3015, 1700], [2980, 1240], [2920, 900], [2048, 700], [1500, 640], [2600, 640]);

// ================= the finished file =================
const map = C.done(); map.zombieSpawns = { points: SPAWN.map(([x, y], i) => ({ id: 'sp' + (i + 1), x, y })) };
if (arg('plan')) plan(path.resolve(arg('plan')), +(arg('scale') || .3));
for (const n of C.notes) console.log('note: ' + n);
if (A.includes('--check')) { for (const n of C.check(/^(lflplant)$/)) console.log('check: ' + n); const inP = (P, x, y) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) on = !on; } return on; }; for (const q of C.M.props) if (THICK.some(t => inP(t.P, q.x, q.y))) console.log('check: ' + q.kind + ' ' + q.id + ' (' + q.x + ',' + q.y + ') stands in the thicket'); for (const [x, y] of SPAWN) if (THICK.some(t => inP(t.P, x, y)) || inP(GORGE, x, y)) console.log('check: a spawn point in the thicket or the gorge ' + x + ',' + y); }
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(map)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('ruins.json: nothing to do'); else if (A.includes('--dry')) console.log('ruins.json: would change'); else { fs.writeFileSync(FILE, t); console.log('ruins.json: written, ' + Object.keys(C.M).map(k => C.M[k].length + ' ' + k).join(', ')); } }
function plan(out, k) {
  const S = new Sheet(W, H, k, '#17301f'), sm = P => smooth(P, true);
  for (const n in TRAIL) S.line(smooth(TRAIL[n], false), (NARROW[n] || WIDE) * 2, '#6b5a3c');
  for (const [, x, y, a, b] of CLEAR) S.poly(sm(oval(x, y, a, b, 10, x)), '#47633a');
  S.poly(sm(CAMP), '#7a6642'); S.poly(OUTER, '#6f7466'); S.poly(RING, '#5e6458');
  S.poly(box(CT.x - CT.rx, CT.y - CT.ry, CT.x + CT.rx, CT.y + CT.ry), '#8f9486'); for (const n in MOAT) S.poly(MOAT[n], '#12323c');
  for (const [a, b, c, d] of [[CT.x - 80, CT.y - CT.ry - CT.m, 160, CT.m], [CT.x - 80, CT.y + CT.ry, 160, CT.m], [CT.x - CT.rx - CT.m, CT.y - 80, CT.m, 160], [CT.x + CT.rx, CT.y - 80, CT.m, 160]]) S.rect(a, b, c, d, '#8f9486');
  S.rect(HALL.x, HALL.y, HALL.w, HALL.h, '#1c4a50'); S.rect(CT.x - 70, HALL.y, 140, HALL.h, '#8f9486'); S.rect(INNER.x, INNER.y, INNER.w, INNER.h, '#9a9c86');
  S.poly(sm(RIVER), '#2f7078'); S.poly(GORGE, '#0a1a22');
  for (const x of [1900, 2196]) S.rect(x - 18, 2380, 36, 470, '#2f7078');
  for (const x of [1660, 2440]) S.rect(x - 38, 2880, 76, 400, '#b58a52'); S.rect(3260 - 62, 2880, 124, 420, '#7a5432');
  for (const [x, y] of STONES) S.disc(x, y, 24, '#a7a897');
  for (const [x, y] of PIL) S.disc(x, y, 33, '#e8e4d0'); for (const x of [1836, 2260]) for (const y of [2510, 2640, 2770]) S.disc(x, y, 24, '#d8d2b8');
  S.disc(GIANT[0], GIANT[1], 74, '#f0e8c8'); S.disc(3480, 1800, 90, '#d8d2b8'); S.disc(660, 1240, 90, '#d8d2b8'); S.disc(3900, 1130, 40, '#d8d2b8');
  const L = [['TRAIL IN', 1716, 3900], ['DIG CAMP', 2100, 3560], ['TICKETS', 1470, 3350], ['ROPE BRIDGE', 1660, 3080], ['ROPE BRIDGE', 2440, 3080], ['HOLLOW TREE', 3260, 3080], ['THE GIANT', 2048, 3200], ['FALLS', 1105, 2960], ['STEPPING STONES', 860, 2830], ['FORD', 440, 2440], ['RIVER', 290, 1800], ['TERRACES', 3210, 2200], ['OUTER COURT', 1530, 2700], ['AVENUE', 2048, 2640], ['OUTER COURT', 2560, 2700], ['GREAT COURT', 2048, 1790], ['FLOODED HALLS', 2048, 850], ['INNER ROOM', 2048, 400], ['WALL PICTURES', 2048, 230], ['THE SLEEPER', 650, 1330], ['GROVE', 440, 620], ['SHRINE', 500, 1870], ['LEANING COLOSSUS', 3470, 1900], ['GLOW GARDEN', 3560, 760], ['FROG POND', 3440, 3560], ['HE WITH A FACE', 3880, 1040], ['BENCH 1', 2300, 3700], ['BENCH 2', 1480, 2540], ['BENCH 3', 3650, 660]];
  for (const [t, x, y] of L) S.text(x, y, t, k > .28 ? 2 : 1, '#fff4d8');
  for (let x = 0; x < W; x += 500) S.text(x + 40, 26, String(x), 1, '#ffffff'); for (let y = 500; y < H; y += 500) S.text(56, y, String(y), 1, '#ffffff'); S.disc(1846, 3690, 20, '#ffff40'); S.save(out); console.log('plan: ' + out);
}
void props; void thickets; void ribbon;
