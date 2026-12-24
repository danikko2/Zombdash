// tools/gen/section5-beach.js — Landfall (map 23), the whole map file, written from the layout below (the owner, Dec 23, 2026: "I want you to build the opening map of section 5 … basically
// a beach … there's like a small village … they have like little farms and stuff. But they're now have been invaded by zombies … like a beach, like kind of coastal with like almost like a
// rainforest as being like its backdrop. With a volcano at the top of that rainforest on that island"). From south to north: the reef and the lagoon with the jetty the fishing boat lies at,
// the beach that sweeps round to the north-east, the village round its green, the farms on the stream, the rainforest with its trails and clearings and three old black flows coming down
// through it, the black field at the foot of the hill, and the hill itself: it climbs out of the picture, nobody sees its top (the owner, the same evening: "I just wanted the volcano visible in the
// background, like you're going up the hill. I didn't want to actually see the top of the volcano"; crater, lava lake and live lava wait in src/js/world/s5-volcano.js for a map of their own).
//   node tools/build.js && node tools/gen/section5-beach.js [--check] [--plan out.png] [--dry]      writes src/maps/beach.json (a second run: "nothing to do")
//   then: node tools/build.js && node tools/check-map.js src/maps/beach.json
// The models and painters: src/js/world/s5-beach.js and its further parts (s5-beach-2.js …).
'use strict';
const fs = require('fs'), path = require('path'), { city } = require('../lib/city-gen'), { Sheet, smooth } = require('../map-plan'), { thickets, ribbon } = require('../lib/thicket');
const FILE = path.join(__dirname, '../../src/maps/beach.json'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const LAYERS = [['terrain', 'Terrain', 'tiles'], ['roads', 'Roads & paths', 'tiles'], ['ground', 'Ground detail'], ['buildings', 'Buildings'], ['walls', 'Walls & collision'], ['env', 'Environmental props'], ['interior', 'Interior props'], ['vehicles', 'Vehicles'], ['effects', 'Effects & lights'], ['spawns', 'Zombie spawns'], ['features', 'Special features']].map(([id, name, kind = 'objects']) => ({ id, name, kind }));
const TW = 128, TH_ = 124, W = TW * 32, H = TH_ * 32;
const C = city({
  id: 'builtin-beach', name: 'Landfall', width: TW, height: TH_, ground: 'sand', lighting: { time: 'islandsun', amount: 0.6 }, layers: LAYERS, created: '2026-12-24T03:00:00.000Z', updated: '2026-12-24T12:00:00.000Z',
  description: 'The first island the SOLE SURVIVOR came to: white sand, a village with its gardens, a rainforest behind it and a hill that climbs out of sight. The volcano is up there somewhere. The islanders saw it coming and sailed in good time; they left a note, the lamps and a landing form. The dead came ashore without filling it in.',
  playerStart: { x: 2183, y: 3318 }, zombieSpawns: { points: [] }
});
const SPAWN = [], { rnd } = C, R0 = Math.round;
// a path, its order set by the call (lower first); a piece of ground of kind s with a ragged edge e (0..1)
let ORD = 0; const put = (kind, P, q = {}) => C.path(kind, P, { sharp: false, order: ++ORD, ...q });
const land = (P, s, e = .5, q = {}) => put('lflland', P, { options: { s, e }, ...q }), way = (P, s, w, q = {}) => put('lflway', P, { width: w, options: { s, ...(q.o || {}) }, ...(q.id ? { id: q.id } : {}) });
const props = L => { for (const [k, x, y, q] of L) C.prop(k, x, y, q || {}); };

// ================= where everything lies =================
// the water's edge at rest, from the west edge round to the east one; the sea is everything south and east of it
const COAST = [[-60, 3322], [160, 3318], [420, 3346], [690, 3312], [940, 3266], [1220, 3292], [1540, 3350], [1880, 3376], [2210, 3350], [2500, 3292], [2790, 3232], [3060, 3124], [3250, 2920], [3364, 2670], [3424, 2450], [3520, 2276], [3656, 2148], [3810, 2060], [3960, 2004], [4156, 1976]];
const SEA = COAST.concat([[4156, H + 60], [-60, H + 60]]);
// where the mountain begins: nobody gets north of this line
const FOOT = [[-60, 660], [150, 640], [330, 560], [470, 508], [600, 520], [780, 520], [900, 512], [1060, 566], [1240, 610], [1440, 590], [1640, 530], [1840, 506], [1960, 520], [2075, 530], [2190, 520], [2310, 506], [2510, 530], [2720, 594], [2920, 596], [3120, 540], [3330, 500], [3560, 506], [3740, 560], [3850, 610], [3990, 640], [4156, 640]];
const MOUNT = [[-60, -60], [W + 60, -60]].concat(FOOT.slice().reverse());
// the stream: from the pool under the waterfall through the forest, the farms and the village to the beach
const FALL = { x: 690, y: 520, w: 92 };
const STREAM = [[704, 700], [770, 790], [842, 900], [832, 1090], [742, 1270], [752, 1440], [820, 1590], [900, 1740], [956, 1920], [962, 2120], [968, 2320], [912, 2500], [946, 2680], [900, 2880], [800, 3060], [716, 3200], [690, 3330]];
// the old flows, cold and black, that one can run on (a third number: half how wide it is there), and a younger one, all blocks, that nobody climbs over: it went down the east side into the sea
const FLOWA = [[1530, 960, 130], [1446, 1120, 88], [1540, 1290, 118], [1436, 1450, 84], [1476, 1600, 110], [1416, 1720, 78], [1462, 1806, 46]], FLOWB = [[2620, 960, 120], [2746, 1130, 88], [2656, 1300, 122], [2726, 1440, 92], [2640, 1590, 84], [2766, 1740, 110], [2776, 1884, 62]], FLOWC = [[3690, 840, 112], [3744, 1040, 118], [3636, 1230, 92], [3706, 1420, 124], [3616, 1600, 90], [3724, 1800, 122], [3800, 2050, 108]];
const OLD = [[3848, 592], [3850, 640], [3880, 800], [3918, 1040], [3880, 1300], [3830, 1540], [3840, 1740], [3916, 1890], [3952, 1990], [3968, 2090]], DELTA = [[[3936, 1930], [4030, 1984], [4140, 2010]], [[3956, 2010], [4044, 2070], [4140, 2112]]];
// the trails through the forest: none runs straight, none crosses the island at one height
const T1 = [[700, 1800], [668, 1660], [540, 1530], [574, 1370], [462, 1240], [486, 1090], [560, 960], [610, 860]], TX = [[560, 1424], [650, 1400], [748, 1432], [860, 1478], [1000, 1446], [1150, 1452], [1290, 1510], [1440, 1500]], TM = [[1490, 1580], [1610, 1520], [1740, 1570], [1890, 1612], [2050, 1560], [2200, 1524], [2350, 1590], [2510, 1566], [2650, 1490]], TE = [[2700, 1430], [2820, 1366], [2950, 1406], [3060, 1370], [3200, 1430], [3330, 1390], [3480, 1450], [3640, 1420]],
  T3 = [[1960, 2090], [2016, 1930], [1950, 1790], [2046, 1670], [2060, 1550], [1970, 1400], [2040, 1260], [2140, 1140], [2090, 1000]], TUW = [[800, 850], [960, 902], [1120, 940], [1320, 920]], TUE = [[2840, 900], [3040, 872], [3220, 850]], T5 = [[2900, 2090], [3100, 2010], [3340, 1920], [3640, 1830]], T6 = [[3110, 2010], [3140, 1850], [3036, 1720], [3098, 1580], [3020, 1480], [3044, 1380]], T9 = [[3340, 940], [3262, 1060], [3340, 1200], [3230, 1310], [3270, 1410]],
  // … and the narrow ones, under the trees
  TN = [[[2300, 1040], [2376, 1160], [2290, 1290], [2410, 1410], [2370, 1570]], [[1130, 960], [1084, 1100], [1190, 1210], [1110, 1330], [1150, 1440]], [[3010, 930], [2950, 1070], [3074, 1180], [2990, 1290], [3030, 1370]], [[2380, 1590], [2470, 1690], [2370, 1790], [2420, 1910]], [[480, 1140], [600, 1170], [720, 1116], [830, 1156], [960, 1106], [1090, 1120]], [[1520, 1250], [1650, 1216], [1760, 1300], [1890, 1256], [2010, 1330]], [[1740, 1570], [1690, 1690], [1760, 1790], [1730, 1890]], [[548, 1500], [420, 1540], [300, 1450], [226, 1300], [270, 1130], [390, 1040], [520, 1010]]];
// clearings: under the great fig, in the middle, where the fallen giant lies
const CLEAR = [['fig', 1150, 1452, 216, 150], ['mid', 2064, 1556, 256, 154], ['e', 3044, 1386, 204, 134], ['west', 262, 1290, 146, 140], ['old', 1716, 1720, 158, 114]];

// ================= the ground =================
C.zone('gr');
put('lflsea', SEA, { id: 'sea', options: { sh: 184, rf: 430 } });
// two sandbanks one can wade out to
put('lflcay', [[3530, 2836], [3580, 2768], [3680, 2716], [3770, 2722], [3796, 2776], [3724, 2838], [3620, 2880], [3546, 2878]], { id: 'cay1' }); put('lflcay', [[1040, 3562], [1110, 3522], [1230, 3508], [1340, 3528], [1384, 3566], [1300, 3602], [1160, 3612], [1070, 3598]], { id: 'cay2' });
put('lflmount', MOUNT, { id: 'mount', sharp: true });
// the whole island is forest floor first; then what people and the mountain made of it
land([[-60, 560], [W + 60, 560], [W + 60, 2300], [3200, 2300], [2900, 2120], [2300, 2060], [1500, 2060], [1100, 1900], [300, 1760], [-60, 1760]], 'leaf', .6, { id: 'g-forest' });
land([[-60, 1700], [300, 1720], [700, 1700], [1100, 1760], [1500, 1830], [1950, 1880], [2500, 1900], [2900, 1960], [3140, 1940], [3400, 1900], [3760, 1880], [4156, 1860], [4156, 2060], [3500, 2200], [3300, 2560], [3140, 2860], [2860, 3130], [2500, 3200], [1880, 3260], [1220, 3200], [560, 3240], [-60, 3230]], 'lawn', .75, { id: 'g-lawn' });
land([[1140, 700], [1240, 600], [1440, 566], [1650, 500], [1840, 480], [2075, 500], [2310, 480], [2500, 500], [2720, 566], [2940, 590], [2980, 760], [2930, 960], [2760, 1040], [2480, 1060], [2160, 1010], [1900, 1040], [1640, 1040], [1380, 1030], [1190, 940]], 'black', .55, { id: 'g-field' });
land([[3060, 700], [3200, 560], [3400, 520], [3620, 540], [3720, 640], [3700, 900], [3520, 960], [3300, 960], [3120, 900]], 'ash', .6, { id: 'g-springs' });
land([[440, 640], [560, 560], [820, 560], [930, 640], [900, 800], [800, 880], [620, 920], [480, 860]], 'moss', .6, { id: 'g-basin' });
for (const [n, P] of [['1', T1], ['x', TX], ['m', TM], ['e', TE], ['3', T3], ['uw', TUW], ['ue', TUE], ['5', T5], ['6', T6], ['9', T9]]) way(P, 'earth', 92, { id: 'g-t' + n }); TN.forEach((P, i) => way(P, 'earth', 62, { id: 'g-tn' + i }));
// the flows lie over the trails
for (const [n, P] of [['a', FLOWA], ['b', FLOWB], ['c', FLOWC]]) land(ribbon(P), 'black', .55, { id: 'g-flow' + n });
for (const [n, x, y, a, b] of CLEAR) land(oval(x, y, a, b, 9, n), 'moss', .7, { id: 'g-cl' + n });
// the beach: sand along the whole shore, wind-blown into the grass
land(COAST.map(p => p.slice()).concat([[4156, 1890], [3900, 1880], [3700, 1960], [3480, 2010], [3310, 2110], [3190, 2300], [3120, 2540], [3020, 2780], [2860, 2960], [2620, 3080], [2300, 3090], [1950, 3110], [1600, 3110], [1250, 3060], [900, 3050], [620, 3090], [300, 3050], [-60, 3040]]), 'sand', .8, { id: 'g-beach' });
land([[3560, 2180], [3600, 2010], [3700, 1920], [3900, 1900], [4000, 2060], [3780, 2120]], 'blacksand', .7, { id: 'g-blacksand' });
// lush and worn places in the grass: darker where nobody goes, trodden bare where everybody does
for (const [k, x, y, a, b] of [['moss', 250, 2380, 90, 150], ['moss', 300, 2660, 80, 120], ['moss', 760, 2920, 90, 60], ['moss', 1120, 3010, 110, 40], ['moss', 1410, 2250, 70, 60], ['moss', 1560, 2000, 60, 90], ['moss', 2130, 1990, 60, 60], ['moss', 2730, 2380, 46, 110], ['moss', 3090, 2260, 80, 110], ['moss', 2750, 2700, 60, 60], ['moss', 3060, 2660, 60, 90], ['moss', 480, 2440, 130, 40], ['moss', 2420, 1950, 110, 40], ['moss', 3200, 2030, 110, 50], ['moss', 1760, 2030, 60, 60], ['moss', 230, 1940, 60, 120],
  ['green', 1240, 2330, 100, 34], ['green', 1010, 2590, 70, 60], ['green', 2640, 2000, 130, 50], ['green', 800, 2520, 80, 70], ['green', 560, 2790, 160, 34], ['green', 222, 2866, 46, 40], ['green', 596, 2866, 46, 40], ['green', 408, 2868, 84, 44], ['green', 2900, 2690, 120, 50], ['green', 1380, 2680, 80, 40], ['green', 2400, 2760, 70, 40], ['green', 940, 2010, 60, 130], ['green', 590, 1990, 40, 220], ['green', 3010, 2160, 70, 60], ['green', 1700, 2830, 40, 80]]) land(oval(x, y, a, b, 10, k + x), k, .95);
land(oval(3208, 2170, 86, 64, 9, 'pen'), 'mud', .7, { id: 'g-pen' });
// the green, the yards round the houses, the school's playing field, the places in front of the shop and the canoe house
land(oval(1960, 2620, 330, 176, 12, 'green'), 'green', .3, { id: 'g-green' });

// the road over the black field to the gate
way([[2092, 1016], [2058, 930], [2116, 836], [2084, 740], [2075, 560]], 'earth', 88, { id: 'g-road' }); way([[2110, 820], [2260, 846], [2420, 800], [2600, 850]], 'earth', 54, { id: 'g-hut' }); way([[2080, 720], [2000, 716], [1960, 712]], 'earth', 60, { id: 'g-view' });

// ================= water on land =================
C.zone('wa');
put('lflpool', oval(700, 630, 146, 104, 11, 'basin'), { id: 'basin', options: { k: 'fresh' } });
put('lflstream', STREAM, { id: 'stream', width: 58 });

const GROUND = id => C.M.paths.find(p => p.id === id).points;
// ================= the houses =================
// a house: rooms and openings as the kit wants them; r: its roof (i: the shape, t: how old the thatch, w wc m: its walls, in: what hangs inside); pl: how far its platform reaches beyond
// the walls (n e s w), st: where steps go down
const LOOKS = { mat: ['lflmt', '#b39a66', '#9c8454'], board: ['lflbd', '#a5814f', '#8f6d42'], earth: ['lfldt', '#a58c66', '#977f5b'], shop: ['lflsh', '#9c8258', '#87704a'] };
const house = (n, b) => {
  const [x, y, w, h] = b.at, p = b.pl || [20, 24, 24, 24], rooms = {}; for (const k in b.rooms) { const q = b.rooms[k]; rooms[k] = [x + q[0], y + q[1], q[2], q[3], q[4] || 'mat']; }
  C.zone(n); if (b.pl !== 0) C.area('lflplat', x - p[3], y - p[0], w + p[1] + p[3], h + p[0] + p[2], { id: n + '-pl', options: { k: b.k || 'coral', st: b.st || '' } });
  C.building(n, { style: b.style || 'plank', inner: b.inner || 'plank', color: '#8a6440', zone: 0, looks: LOOKS, rooms, open: b.open || [], roofs: b.roofs || [[x, y, w, h, { v: 'gable', p: 60, c: '#8a6a3a', s: '#8a6440', ...(b.r || {}) }]] });
};
// an open house: a roof on posts (po: how many along its length and its depth; mid: 1 with a row down the middle), a floor, a platform
const shed = (n, b) => {
  const [x, y, w, h] = b.at, p = b.pl || [18, 18, 18, 18], [nx, ny] = b.po, skip = b.skip || []; C.zone(n); if (b.pl !== 0) C.area('lflplat', x - p[3], y - p[0], w + p[1] + p[3], h + p[0] + p[2], { id: n + '-pl', options: { k: b.k || 'coral', st: b.st || '' } });
  C.area('floor', x + 4, y + 4, w - 8, h - 8, { color: '#a58c66', color2: '#977f5b', options: { pt: b.fl || 'lfldt', in: 1 } }); C.feature('roof', x - 3, y - 3, w + 6, h + 6, { v: 'gable', p: 50, c: '#8a6a3a', s: '#8a6440', open: 1, ...(b.r || {}) });
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { if ((i > 0 && i < nx - 1 && j > 0 && j < ny - 1 && !b.mid) || skip.includes(i + ',' + j)) continue; C.prop('lflpost', x + 5 + i * (w - 10) / (nx - 1), y + 8 + j * (h - 12) / (ny - 1), { var: b.big ? .8 : .2, id: n + '-p' + i + j }); }
};
// ---------- round the green ----------
shed('hall', { at: [1600, 2110, 720, 290], po: [7, 3], mid: 1, big: 1, fl: 'lflmt', r: { i: 'hall', t: 0 }, pl: [26, 30, 34, 30], st: 's0,s-240,s240,n-120,n120,e0,w0' });
house('fa', { at: [1120, 2430, 260, 190], rooms: { main: [0, 0, 156, 190], bed: [156, 0, 104, 190] }, r: { i: 'hip', t: 0, w: 'mat', m: 'honey' }, pl: [20, 26, 62, 26], st: 's-34,e36,n-30',
  open: [['main', 's', 96, 54, 'door'], ['main', 'n', 100, 52, 'door'], ['main', 'w', 58, 46, 'window_b'], ['main', 'w', 140, 40, 'window'], ['main', 'e', 60, 50, 'door'], ['bed', 'e', 130, 52, 'door'], ['bed', 's', 56, 44, 'window'], ['bed', 'n', 52, 44, 'window']] });
house('fb', { at: [1080, 2780, 250, 190], rooms: { main: [96, 0, 154, 190], bed: [0, 0, 96, 190] }, r: { i: 'prow', t: 1, w: 'mat', m: 'brown', hole: 1 }, pl: [58, 24, 24, 24], st: 'n50,e-6,s50',
  open: [['main', 'n', 76, 54, 'door'], ['main', 's', 80, 52, 'door'], ['main', 'e', 84, 52, 'door'], ['main', 'e', 34, 38, 'window_x'], ['main', 'w', 120, 50, 'door'], ['bed', 'w', 100, 50, 'door'], ['bed', 'n', 48, 42, 'window'], ['bed', 's', 48, 42, 'window']] });
house('fc', { at: [1430, 2820, 260, 190], rooms: { main: [0, 0, 260, 190] }, r: { i: 'apse', t: 0, w: 'cane' }, k: 'lava', pl: [56, 24, 24, 24], st: 'n0,s-50,w20',
  open: [['main', 'n', 130, 58, 'door'], ['main', 's', 80, 54, 'door'], ['main', 'w', 130, 52, 'door'], ['main', 'e', 60, 44, 'window'], ['main', 'e', 134, 44, 'window'], ['main', 's', 190, 48, 'window_b'], ['main', 'n', 48, 44, 'window'], ['main', 'n', 214, 44, 'window']] });
house('fd', { at: [2430, 2130, 260, 200], rooms: { main: [0, 0, 260, 118], bed: [0, 118, 130, 82], kids: [130, 118, 130, 82] }, r: { i: 'prow', t: 0, w: 'mat', m: 'honey' }, pl: [22, 24, 54, 60], st: 'w-20,s-82,s80,n40',
  open: [['main', 'w', 60, 54, 'door'], ['main', 'n', 170, 52, 'door'], ['main', 'e', 60, 46, 'window'], ['main', 'n', 60, 46, 'window'], ['bed', 'n', 48, 50, 'door'], ['bed', 's', 48, 50, 'door'], ['bed', 'w', 42, 38, 'window'], ['kids', 'n', 80, 50, 'door'], ['kids', 's', 80, 50, 'door'], ['kids', 'e', 42, 38, 'window']] });
house('fe', { at: [2430, 2600, 270, 190], rooms: { main: [0, 0, 160, 190], bed: [160, 0, 110, 190] }, r: { i: 'hip', t: 2, w: 'cane', hole: 1 }, k: 'lava', pl: [22, 24, 24, 62], st: 'w0,s40,e-20',
  open: [['main', 'w', 96, 56, 'door'], ['main', 's', 104, 52, 'door'], ['main', 'n', 60, 46, 'window'], ['main', 'e', 130, 50, 'door'], ['main', 's', 40, 40, 'window_x'], ['bed', 'e', 76, 52, 'door'], ['bed', 'n', 56, 46, 'window'], ['bed', 's', 56, 44, 'window_b']] });
house('ff', { at: [2830, 2400, 250, 190], rooms: { main: [0, 0, 250, 190] }, r: { i: 'apse', t: 1, w: 'mat', m: 'honey' }, pl: [22, 24, 60, 24], st: 's0,e0,w20',
  open: [['main', 's', 125, 56, 'door'], ['main', 'e', 96, 52, 'door'], ['main', 'w', 116, 52, 'door'], ['main', 'n', 70, 46, 'window'], ['main', 'n', 180, 46, 'window'], ['main', 's', 46, 42, 'window_b'], ['main', 's', 204, 42, 'window_x'], ['main', 'w', 44, 40, 'window']] });
shed('ca', { at: [1440, 2520, 190, 150], po: [2, 2], r: { i: 'cook', t: 1 }, pl: [12, 14, 14, 14], k: 'lava' });
shed('cb', { at: [2480, 2410, 190, 140], po: [2, 2], r: { i: 'cook', t: 2 }, pl: [12, 14, 14, 14], k: 'lava' });
// ---------- between the green and the beach: what came later, of boards and tin ----------
house('shop', { at: [2080, 2850, 310, 180], rooms: { shop: [0, 0, 206, 180, 'shop'], back: [206, 0, 104, 180, 'shop'] }, r: { i: 'tin', w: 'board', wc: '#6fa39a', c2: '#9a4a38' }, pl: [20, 22, 66, 24], st: 's-60,n-60,e20',
  open: [['shop', 's', 60, 60, 'door'], ['shop', 's', 146, 62, 'window_b'], ['shop', 'n', 96, 54, 'door'], ['shop', 'w', 90, 48, 'window'], ['shop', 'e', 60, 50, 'door'], ['back', 'e', 112, 52, 'door'], ['back', 'n', 52, 42, 'window'], ['back', 's', 52, 42, 'window']] });
house('cl', { at: [1770, 2860, 200, 170], rooms: { ward: [0, 0, 200, 170, 'board'] }, r: { i: 'tin', w: 'board', wc: '#d9d2bd', c2: '#5d7f86' }, pl: [54, 20, 20, 20], st: 'n0,s50',
  open: [['ward', 'n', 100, 56, 'door'], ['ward', 's', 150, 52, 'door'], ['ward', 'w', 84, 48, 'window'], ['ward', 'e', 84, 52, 'door'], ['ward', 's', 60, 50, 'window'], ['ward', 'n', 36, 36, 'window'], ['ward', 'n', 166, 36, 'window']] });
house('sc', { at: [390, 2520, 340, 200], rooms: { class: [0, 0, 236, 200, 'board'], store: [236, 0, 104, 200, 'board'] }, r: { i: 'tin', w: 'board', wc: '#c9a24e', c2: '#7d8a58' }, pl: [22, 24, 58, 22], st: 's-103,e0,n-103',
  open: [['class', 's', 66, 58, 'door'], ['class', 'n', 66, 54, 'door'], ['class', 'w', 60, 50, 'window'], ['class', 'w', 146, 50, 'window'], ['class', 's', 134, 46, 'window'], ['class', 's', 194, 46, 'window_x'], ['class', 'e', 100, 52, 'door'], ['store', 'e', 100, 52, 'door'], ['store', 'n', 52, 42, 'window'], ['store', 's', 52, 42, 'window']] });
// ---------- by the water: the canoe house, the rest house ----------
shed('cn', { at: [2540, 2856, 380, 230], po: [5, 2], big: 1, r: { i: 'canoe', t: 1 }, pl: [14, 14, 14, 14], k: 'coral' });
shed('rest', { at: [420, 2990, 210, 150], po: [3, 3], r: { i: 'hip', t: 0 }, fl: 'lflmt', pl: [16, 16, 18, 16], st: 's0,e0' });
// ---------- the gardens' and the forest's ----------
shed('co', { at: [2800, 2130, 230, 140], po: [2, 2], r: { i: 'cook', t: 2 }, pl: 0 });
shed('fs', { at: [1060, 2285, 150, 100], po: [2, 2], r: { i: 'hip', t: 1 }, pl: 0 });
house('vw', { at: [2640, 720, 200, 150], rooms: { watch: [0, 0, 200, 150, 'board'] }, r: { i: 'tin', w: 'board', wc: '#8c6a54', c2: '#6d6a68' }, k: 'lava', pl: [20, 20, 40, 20], st: 's0,w0',
  open: [['watch', 's', 100, 56, 'door'], ['watch', 'w', 86, 52, 'door'], ['watch', 'n', 60, 50, 'window'], ['watch', 'n', 146, 50, 'window'], ['watch', 'e', 76, 50, 'window']] });
shed('ba', { at: [3130, 630, 160, 120], po: [2, 2], r: { i: 'hip', t: 2 }, k: 'lava', pl: [14, 14, 14, 14] });
// a stall for those who have been up there
shed('gs', { at: [1350, 724, 140, 96], po: [2, 2], r: { i: 'hip', t: 1 }, pl: 0 });
// the viewing place on the black field: a terrace of lava stones, a low wall along its brink
C.zone('vp'); C.area('lflplat', 1790, 650, 180, 112, { id: 'vp-pl', options: { k: 'lava', st: 's0,e0,w0' } });
// ---------- the ways between them, of crushed shell ----------
C.zone('wy');
for (const [n, P, w] of [['jet', [[2186, 3262], [2140, 3150], [2040, 3060], [2024, 2940], [2010, 2800], [1980, 2660]], 92], ['hall', [[1970, 2660], [1960, 2520], [1960, 2440]], 100], ['west', [[1760, 2640], [1600, 2706], [1400, 2720], [1200, 2712], [1040, 2694], [930, 2684], [820, 2716], [700, 2790], [560, 2780]], 78], ['nw', [[1650, 2470], [1560, 2440], [1430, 2420], [1300, 2400], [1130, 2396], [1000, 2340], [900, 2336], [760, 2400]], 70],
  ['north', [[1960, 2100], [1954, 1990], [1970, 1900]], 84], ['east', [[2180, 2630], [2300, 2560], [2400, 2572], [2560, 2572], [2720, 2590], [2860, 2640], [3000, 2700], [3110, 2790]], 76], ['ne', [[2350, 2390], [2370, 2250], [2400, 2080], [2600, 2060], [2800, 2080], [2960, 2100]], 70], ['shop', [[2036, 3064], [2200, 3110], [2420, 3104], [2560, 3130], [2700, 3140]], 70], ['fc', [[1560, 2716], [1560, 2780]], 60], ['cl', [[1870, 2760], [1890, 2820]], 64], ['ff', [[2950, 2520], [2950, 2660]], 60]]) { way(P, 'green', w + 40, { id: 'g-v' + n }); way(P, 'shell', w, { id: 'g-w' + n }); }

// ---------- what stands in them ----------
C.fit('fa.main', [['w', 'lflshelf', 98], ['w', 'lfljar', 20, { var: .5 }], ['c', 'lfltable', [78, 104], { var: .1 }], ['c', 'lflstool', [36, 128], { slide: 20 }], ['s', 'lflchest', 30, { slide: 30 }], ['n', 'lflbask', 24, { var: .3 }]]);
C.fit('fa.main', [['c', 'lflslate', [122, 164], { text: 'LUNCH|BACK AT 1', slide: 40 }]]); C.fit('fa.bed', [['n', 'lflbed', 78, { var: .2, gap: 3 }], ['s', 'lflrolls', 36, { var: .2 }], ['w', 'lfllant', 124, { var: .1 }]]);
C.fit('fb.main', [['w', 'lflshelf', 44], ['e', 'lfltipped', 152, { var: .2 }], ['s', 'lfljar', 24, { var: .8 }]]);
C.fit('fb.bed', [['n', 'lflbed', 74, { var: .3, gap: 3 }], ['s', 'lflrolls', 66, { var: .8 }], ['w', 'lflbask', 40, { var: .9 }]]);
C.fit('fc.main', [['e', 'lflbed', 44, { var: .8 }], ['w', 'lflshelf', 41], ['c', 'lfltable', [130, 104], { var: .8 }], ['c', 'lflstool', [92, 112], { slide: 10 }], ['s', 'lflchest', 232], ['s', 'lfljar', 22, { var: .1 }], ['e', 'lflrolls', 150, { var: .3 }], ['s', 'lflplait', 140, { on: 1, gap: 14 }]]);
C.fit('fd.main', [['e', 'lflshelf', 66], ['n', 'lfljar', 112, { var: .5 }], ['s', 'lfltable', 130, { var: .1 }], ['n', 'lflbask', 22, { var: .6 }]]);
C.fit('fd.bed', [['n', 'lflbed', 104, { var: .2 }]]); C.fit('fd.kids', [['n', 'lflbed', 26, { var: .1 }]]);
C.fit('fe.main', [['n', 'lflshelf', 116], ['c', 'lfltipped', [80, 88], { var: .2 }], ['c', 'lfltipped', [84, 128], { var: .8, rot: 20, slide: 20 }], ['e', 'lflchest', 40], ['w', 'lflbask', 160, { var: .45 }], ['e', 'lflstool', 164]]);
C.fit('fe.bed', [['s', 'lflbed', 28, { var: .4, gap: 3 }], ['n', 'lflrolls', 40, { var: .4 }], ['n', 'lfllant', 92, { var: .1 }]]);
C.fit('ff.main', [['e', 'lflbed', 40, { var: .3 }], ['n', 'lflshelf', 124], ['w', 'lfljar', 40, { var: .8 }], ['c', 'lfltable', [84, 86], { var: .1 }], ['n', 'lflchest', 30], ['s', 'lflbask', 168, { var: .75 }], ['c', 'lflplait', [172, 120], { on: 1 }]]);
C.fit('shop.shop', [['w', 'lflwares', 44], ['w', 'lflwares', 140], ['n', 'lflwares', 166], ['c', 'lflcount', [128, 104], { var: .1 }], ['s', 'lflsacks', 24, { var: .2 }], ['e', 'lflsacks', 124, { var: .8 }]]);
C.fit('shop.back', [['n', 'lflsacks', 78, { var: .8 }], ['s', 'lflbask', 22, { var: .3 }], ['w', 'barrel', 150], ['w', 'crate', 124]]);
C.fit('cl.ward', [['s', 'lflslate', 24, { text: 'NOW SERVING|BITE 4', rot: 0 }], ['w', 'lflcot', 40], ['w', 'lflcot', 128], ['n', 'lflmedi', 26], ['n', 'lfltable', 168, { var: .8 }]]);
C.fit('sc.class', [['n', 'lflboard', 166, { text: 'TODAY|RUNNING|TOMORROW TOO' }], ['c', 'lfldesk', [128, 53], { slide: 8 }], ['c', 'lfldesk', [190, 53], { slide: 8 }], ['c', 'lfldesk', [128, 164], { slide: 8 }], ['c', 'lfldesk', [192, 164], { slide: 8 }]]);
C.fit('sc.store', [['n', 'lflwares', 60], ['s', 'lflchest', 44], ['e', 'lflrolls', 40, { var: .2 }], ['w', 'lflbask', 160, { var: .02 }]]);
C.fit('vw.watch', [['s', 'lflslate', 44, { text: 'DAY 3|NOT THE|VOLCANO', rot: 0 }], ['n', 'lflseis', 104], ['e', 'bunk', 40], ['w', 'lflmedi', 28], ['s', 'lflstool', 160], ['w', 'lfllant', 128, { var: .1 }]]);

// ================= the jetty, the boat =================
C.zone('je');
const JX = { w: 2140, e: 2480, y: 3500 };
C.area('lfldeck', JX.w, 3296, 86, 290, { id: 'deck-w', options: { k: 'jetty', v: 1 } }); C.area('lfldeck', JX.e, 3246, 86, 340, { id: 'deck-e', options: { k: 'jetty', v: 1 } }); C.area('lfldeck', JX.w + 86, JX.y, JX.e - JX.w - 86, 86, { id: 'deck-s', options: { k: 'jetty', v: 0 } });
props([['prttrawl', 2354, 3452, { text: 'SOLE SURVIVOR', color: '#8a3a2e' }], ['lflpile', 2144, 3404, { var: .8 }], ['lflpile', 2222, 3440], ['lflpile', 2144, 3500, { var: .8 }], ['lflpile', 2144, 3580], ['lflpile', 2270, 3580], ['lflpile', 2440, 3580], ['lflpile', 2562, 3580], ['lflpile', 2562, 3490, { var: .8 }], ['lflpile', 2484, 3420], ['lflpile', 2562, 3380], ['lflpile', 2484, 3330],
  ['lfltorch', 2132, 3300], ['lfltorch', 2556, 3262], ['lfllant', 2232, 3508, { var: .1 }], ['lfllant', 2470, 3512, { var: .1 }], ['prtcoil', 2540, 3554, { var: .2 }], ['crate', 2162, 3560], ['suitcase', 2190, 3548, { rot: 20 }], ['lflcanoe', 2690, 3410, { rot: 12, var: .8, color: '#2f5a5a' }], ['prtskiff', 2044, 3404, { rot: 86, var: .2 }]]);

// ================= the beach =================
C.zone('be');
const palms = L => { for (const [x, y, r, v] of L) C.prop('lflpalm', x, y, { rot: r ? 180 : 0, var: v == null ? +rnd('pv', x, y).toFixed(2) : v }); };
palms([[70, 3070, 0], [196, 3010, 1], [30, 3130, 0], [104, 2930, 1], [690, 2950, 0], [840, 3110, 0], [806, 2930, 0], [1040, 3040, 1], [1200, 3080, 0], [1300, 3076, 1], [1434, 3106, 0], [1716, 3080, 0], [1800, 3150, 1], [1960, 3140, 0], [2110, 3190, 1], [2450, 3120, 0], [2690, 3190, 1], [2980, 3060, 0], [3040, 2990, 1], [3150, 2900, 0], [3130, 2760, 1], [3148, 2604, 1], [3330, 2776, 0], [3160, 2390, 1], [3290, 2380, 0], [3390, 2250, 0], [3300, 2120, 1], [3500, 2130, 0], [3570, 1990, 1], [3380, 2050, 0]]);
props([['lflsign', 2060, 3236, { text: 'LANDFALL|VISITORS SIGN IN|RUNNERS KEEP LEFT', color: '#3f7a74' }], ['lflnotice', 2290, 3196, { text: 'LANDING FORM|1 NAME|2 PURPOSE|3 PULSE' }], ['lflarrow', 2116, 3096, { text: '<VILLAGE|>SHOP|<VOLCANO' }],
  ['lflcanoe', 1560, 3254, { rot: 80, var: .3, color: '#a5742f' }], ['lflcanoe', 1680, 3262, { rot: 96, var: .8, color: '#8a4a2c' }], ['lflcanoe', 1010, 3196, { rot: 74, var: .2, color: '#3a3230' }], ['lflnets', 1130, 3162, {}], ['lflnets', 1340, 3164, {}], ['lflfish', 1226, 3236, {}], ['lflfish', 858, 3206, {}], ['lflbask', 1156, 3250, { var: .02 }], ['lflbarrow', 1830, 3230, { rot: 170 }],
  ['prtone', 1390, 3324, { var: .84, rot: 9, color: '#2f6f73' }], ['lfldrift', 470, 3216, { var: .2 }], ['lfldrift', 1130, 3270, { var: .5, rot: 20 }], ['lfldrift', 1900, 3300, { var: .9, rot: 350 }], ['lfldrift', 2850, 3176, { var: .2, rot: 340 }], ['lfldrift', 3216, 2860, { var: .5, rot: 300 }], ['lfldrift', 3402, 2322, { var: .9, rot: 116 }], ['lfldrift', 3600, 2130, { var: .2, rot: 330 }], ['lflfloats', 560, 3262], ['lflfloats', 1790, 3318], ['lflfloats', 3040, 3040],
  // the visitors' corner
  ['lflsign', 312, 2990, { text: "VISITORS' BEACH|NO LIFEGUARD|HE IS ONE OF THEM", color: '#3a4f78' }], ['lflshade', 250, 3150], ['lflloung', 236, 3178, { rot: 180 }], ['lflloung', 266, 3178, { rot: 180 }], ['lflshade', 120, 3180], ['lflloung', 112, 3208, { rot: 180 }], ['cooler', 142, 3204], ['lflrock', 70, 3292, { var: .9 }], ['lflrock', 150, 3324, { var: .6 }], ['lflrock', 300, 3340, { var: .8 }], ['lflrock', 28, 3230, { var: .5 }], ['lflrock', 396, 3322, { var: .3 }],
  ['hammock', 446, 3056, { rot: 90 }], ['hammock', 540, 3014, { rot: 0 }], ['lfljar', 580, 3118, { var: .8 }], ['lfltorch', 392, 3166], ['lfltorch', 660, 3166],
  // the north-east shore: campers who did not check out
  ['dtent', 3286, 2690, { var: .3 }], ['dtent', 3336, 2506, { var: .7 }], ['campring', 3240, 2608], ['cooler', 3296, 2600], ['fchair', 3180, 2650, { rot: 60 }], ['lflsign', 3232, 2446, { text: 'CAMPING|CHECK-OUT WAS 11 AM', color: '#5a6a34' }], ['prtskiff', 3480, 2370, { rot: 250, var: .2 }]]);
// tide pools between the rocks in the south-west
C.zone('tp'); put('lflpool', oval(206, 3296, 56, 26, 9, 'tp1'), { id: 'tide1', options: { k: 'tide' } }); put('lflpool', oval(110, 3254, 40, 20, 8, 'tp2'), { id: 'tide2', options: { k: 'tide' } });
// ---------- the canoe house, the slip ----------
C.zone('cy');
props([['lflvoyage', 2740, 2972], ['lflshav', 2700, 2978], ['lflshav', 2810, 2970, { rot: 180 }], ['lflwood', 2556, 2972, { rot: 90 }], ['lflcanoe', 3010, 2836, { rot: 20, var: .3, color: '#2f5a5a' }], ['lflarrow', 2960, 3090, { text: '<CANOE HOUSE|>CAMPING' }], ['lflsign', 2960, 3010, { text: 'CANOE HIRE|BACK BY SUNDOWN|OR KEEP PADDLING', color: '#6b4a2c' }], ['lflnets', 2800, 3162, {}]]);

// ================= the village =================
C.zone('vi');
const torch = L => { for (const [x, y] of L) C.prop('lfltorch', x, y, {}); };
torch([[1700, 2470], [2206, 2470], [1706, 2800], [2256, 2770], [1880, 2090], [2030, 2090], [2360, 2130], [2376, 2560], [1064, 2676], [1396, 2700], [2056, 3050], [2410, 3050], [2766, 2620], [3000, 2760], [1520, 2110], [1398, 2350], [830, 2650], [740, 2730], [2760, 2100], [3010, 2110]]);
props([['lflnotice', 1770, 2466, { text: 'NOTICES|LUNCH MOVED|TO NEXT ISLAND|TAKE PLATES' }], ['lflbench', 1700, 2560, { rot: 90 }], ['lflbench', 1690, 2690, { rot: 90 }], ['lflbench', 2240, 2700, { rot: 90 }], ['lflbench', 2120, 2456], ['lflbread', 2170, 2560, { var: .3 }],
  // kitchens
  ['lfloven', 1474, 2606, { var: .2 }], ['lflprep', 1576, 2533], ['lflcook', 1600, 2634], ['lflwood', 1558, 2496], ['lfloven', 2540, 2470, { var: .8 }], ['lflprep', 2620, 2440], ['lflcook', 2640, 2527], ['lflbask', 2504, 2532, { var: .45 }],
  // yards
  ['lflline', 1330, 2334, {}], ['lflline', 1010, 2960, { rot: 90 }], ['lflline', 2880, 2700, {}], ['lflstore', 1430, 2300], ['lflstore', 2740, 2280], ['lflstore', 1380, 3020], ['lfltank', 2430, 2870], ['lfltank', 368, 2470], ['lflbell', 800, 2540], ['lflbarrow', 1040, 2560, { rot: 90 }], ['lfltools', 1060, 2440], ['lflhusk', 2920, 2720], ['lflbench', 1290, 2636], ['lfljar', 1346, 2646, { var: .1 }], ['lflbask', 1160, 2640, { var: .45 }], ['lfljar', 2410, 2346, { var: .8 }], ['lflbask', 2392, 2136, { var: .3 }], ['lflbench', 2880, 2622], ['lflstool', 3026, 2612], ['lflbask', 2812, 2414, { var: .6 }], ['lflrolls', 2409, 2630, { rot: 90, var: .8 }],
  // the shop's veranda, the clinic's step
  ['lflsign', 2256, 3090, { text: 'TRADER|OPEN. PROBABLY.|NO CREDIT. NO BITING.', color: '#8a3f2c' }], ['barrel', 2106, 3056], ['lflbench', 2300, 3052], ['lflsacks', 2374, 3064, { var: .2 }], ['icebox', 2204, 3054], ['lflslate', 1800, 2848, { text: 'CLINIC|BITES BACK DOOR', color: '#8a3f2c' }], ['lflbench', 1820, 3042],
  // the school's
  ['lflgoal', 166, 2866, { rot: 270, var: .2 }], ['lflgoal', 650, 2866, { rot: 90, var: .8 }], ['lflslate', 404, 2812, { text: 'HOME 2|VISITORS ATE|THE REFEREE' }], ['lflsign', 622, 2756, { text: 'SCHOOL|CLOSED FOR ONCE', color: '#5a6a34' }], ['tether', 830, 2470], ['lflbench', 560, 2744], ['lflcrow', 1180, 2150]]);
// ---------- in the community house: the farewell lunch, the dishes washed ----------
C.zone('hl');
props([['lfltable', 1720, 2196, { var: .1 }], ['lfltable', 1960, 2196, { var: .5 }], ['lfltable', 2200, 2196, { var: .1 }], ['lfltable', 1840, 2336, { var: .8 }], ['lfltable', 2080, 2336, { var: .1 }], ['lflrolls', 1640, 2336, { rot: 90, var: .8 }], ['lflrolls', 2284, 2336, { rot: 90, var: .4 }], ['lflbask', 1640, 2190, { var: .9 }], ['lfljar', 2280, 2180, { var: .5 }], ['lflstool', 1720, 2230], ['lflstool', 1960, 2230], ['lflstool', 2200, 2230], ['lfllant', 1840, 2170, { var: .1 }], ['lfllant', 2080, 2170, { var: .1 }], ['lflsign', 1770, 2440, { text: 'FAREWELL LUNCH|DISHES ARE WASHED', color: '#6b4a2c' }]]);

// ================= gardens =================
C.zone('ga');
const bed = (P, k, q = {}) => put('lflbed', P, { options: { k }, ...q }), box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], wob = (P, sd, a = 7) => P.map(([x, y], i) => [R0(x + (rnd('wo', sd, i) - .5) * a * 2), R0(y + (rnd('wp', sd, i) - .5) * a * 2)]);
const pond = (P, n) => put('lflpool', P, { id: 'taro' + n, options: { k: 'taro' } });
// (a pond's corners are cut, its sides wander a little; between two of them runs a dyke one can walk on)
const rr = (x0, y0, x1, y1, sd) => { const c = 20, j = k => (rnd('rr', sd, k) - .5) * 9; return [[x0 + c, y0 + j(1)], [(x0 + x1) / 2, y0 + j(2)], [x1 - c, y0 + j(3)], [x1 + j(4), y0 + c], [x1 + j(5), y1 - c], [x1 - c, y1 + j(6)], [(x0 + x1) / 2, y1 + j(7)], [x0 + c, y1 + j(8)], [x0 + j(9), y1 - c], [x0 + j(10), y0 + c]].map(p => p.map(R0)); };
[[326, 1800, 566, 1890], [612, 1800, 832, 1886], [314, 1930, 562, 2022], [608, 1926, 868, 2020], [312, 2064, 566, 2160], [612, 2060, 880, 2158], [330, 2202, 574, 2306], [620, 2198, 856, 2300]].forEach((q, i) => pond(rr(...q, i), i + 1));
// the water's way through them: from the stream into the first, over from one to the next, back into the stream; a board in every gap
for (const [i, P] of [[[912, 1838], [820, 1842]], [[624, 1846], [554, 1846]], [[446, 1880], [440, 1942]], [[552, 1976], [620, 1976]], [[742, 2010], [748, 2072]], [[624, 2110], [554, 2110]], [[440, 2150], [446, 2212]], [[562, 2254], [632, 2252]], [[846, 2256], [930, 2262]]].entries()) { put('lflstream', P, { id: 'gut' + i, width: 24 }); }
props([['lflsluice', 872, 1840, { rot: 90 }], ['lflsluice', 589, 1846, { rot: 90 }], ['lflsluice', 443, 1910], ['lflsluice', 585, 1976, { rot: 90 }], ['lflsluice', 745, 2040], ['lflsluice', 589, 2110, { rot: 90 }], ['lflsluice', 443, 2181], ['lflsluice', 597, 2253, { rot: 90 }], ['lflsluice', 890, 2258, { rot: 90 }]]);
bed(wob([[1060, 1826], [1262, 1834], [1252, 2010], [1056, 2020]], 'sp'), 'sweet'); bed(wob([[1056, 2076], [1290, 2066], [1296, 2236], [1066, 2244]], 'pa'), 'pine'); bed(wob([[1500, 1900], [1680, 1900], [1690, 2050], [1500, 2060]], 'vg'), 'veg'); bed(wob([[2210, 1930], [2360, 1940], [2350, 2050], [2210, 2050]], 'sq'), 'sweet'); bed(wob([[620, 2420], [860, 2410], [850, 2470], [630, 2480]], 'sg'), 'veg');
// flowers along the houses' walls
for (const [x0, y0, x1, y1] of [[1100, 2622, 1160, 2660], [1700, 2520, 1720, 2540], [2420, 2360, 2560, 2392], [2720, 2660, 2756, 2780], [1450, 3040, 1600, 3070], [1000, 2820, 1040, 2930], [760, 2600, 786, 2720], [2830, 2350, 3060, 2374], [2060, 2806, 2120, 2828]]) if (x1 - x0 > 30) bed(box(x0, y0, x1, y1), 'flow');
props([['lflbanana', 1350, 1870], ['lflbanana', 1410, 1950], ['lflbanana', 1340, 2000], ['lflbanana', 1430, 2060], ['lflbanana', 1390, 2140], ['lflbread', 1480, 2170, { var: .2 }], ['lflbread', 2440, 1960, { var: .5 }], ['lflbread', 1000, 1804, { var: .8 }], ['lflbread', 3112, 2310, { var: .1 }], ['lflbread', 420, 2420, { var: .6 }], ['lflbanana', 930, 3020], ['lflbanana', 1010, 2806], ['lflbanana', 890, 2800], ['lflbanana', 360, 2760], ['lflpandan', 1760, 1960], ['lflpandan', 880, 2990],
  ['lflcrow', 440, 1846], ['lflcrow', 2280, 1986], ['lflhusk', 2800, 2034], ['lflcopra', 2915, 2200], ['lflcopra', 3040, 2322], ['lflcoop', 2546, 1950], ['lflcoop', 2674, 1942], ['lflbask', 2492, 1986, { var: .3 }], ['lfltrough', 3240, 2150, { var: .2 }], ['lflsign', 3214, 2068, { text: 'PIGS LEFT FIRST|SMART PIGS', color: '#5a6a34' }], ['lfltools', 1000, 2020, { rot: 270 }], ['lflbarrow', 1346, 2296, {}], ['lflbask', 1110, 2320, { var: .45 }], ['lflbench', 1150, 2350], ['lflsign', 480, 1760, { text: 'TARO|NO DIVING', color: '#3f7a74' }]]);
palms([[220, 2360, 0], [260, 2520, 1], [200, 2680, 0], [152, 2796, 1], [180, 2200, 0], [3080, 2380, 1], [2740, 2700, 0], [1880, 1950, 1], [2140, 1960, 0], [800, 2876, 0]]);

// ---------- low walls laid dry, fences of sticks, stepping stones ----------
C.zone('wl');
const wall = (P, k = 'coral') => put('lflwall', P, { options: { k } }), sticks = P => put('lflstick', P, {}), stones = (P, k = 'coral') => put('lflstep', P, { options: { k } });
wall([[284, 1806], [280, 1904]]); wall([[282, 2000], [285, 2112]]); wall([[286, 2210], [290, 2330]]);   // the old terrace wall of the flooded gardens
wall([[1006, 3070], [1100, 3086], [1200, 3096], [1300, 3092]]); wall([[1440, 3112], [1540, 3118], [1640, 3110], [1716, 3096]]);   // between the village and the sand
wall([[1800, 656], [1960, 656]], 'lava');   // the viewing place's brink
{ const r = oval(2170, 2562, 31, 23, 9, 'ring'); put('lflwall', r.concat([r[0]]), { id: 'ring', options: { k: 'coral' } }); }   // round the tree on the green, to sit on
sticks([[1060, 2046], [1160, 2050], [1258, 2044]]); sticks([[1312, 2080], [1314, 2160], [1310, 2236]]); sticks([[1486, 1990], [1488, 1886], [1594, 1880], [1704, 1886]]); sticks([[610, 2404], [740, 2398], [868, 2402]]); sticks([[2370, 1946], [2374, 1990], [2368, 2036]]);
sticks([[3126, 2140], [3126, 2112], [3288, 2104], [3292, 2226], [3250, 2230]]); sticks([[3180, 2232], [3130, 2232], [3128, 2210]]);   // the pen: a gate, and where they left
stones([[1250, 2384], [1256, 2306], [1310, 2262], [1352, 2190], [1366, 2100]]); stones([[790, 2566], [860, 2530], [930, 2508], [1010, 2500], [1084, 2512]]); stones([[2430, 2056], [2490, 2022], [2560, 2012], [2650, 1996]]); stones([[556, 2806], [548, 2890], [530, 2966]]); stones([[530, 3176], [460, 3194], [376, 3186], [296, 3196]]); stones([[640, 800], [700, 786], [776, 790], [840, 806]], 'lava'); stones([[776, 1136], [832, 1132], [896, 1130]], 'lava');
props([['lflpalm', 3700, 2806, { var: .4 }], ['lflpalm', 3612, 2782, { rot: 180, var: .8 }], ['lflshade', 3656, 2824], ['lflloung', 3642, 2848, { rot: 180 }], ['lflsign', 3580, 2844, { text: 'LAST RESORT|VACANCIES', color: '#3a4f78' }], ['lflfloats', 3748, 2760], ['lflpalm', 1196, 3570, { var: .3 }], ['lflsign', 1290, 3560, { text: 'TIDES|IN|OUT|REPEAT', color: '#3f7a74' }], ['lfldrift', 1100, 3566, { var: .5, rot: 12 }]]);

// ---------- plants one by one: at the feet of palms, round the platforms, along the stream; the first green on the old lava ----------
C.zone('pl');
{
  const KD = ['ear', 'split', 'heli', 'ging', 'fern', 'nest', 'croton', 'bush', 'grass', 'taro', 'pine'], near = [], A = C.M.areas, inR = (a, x, y, m) => x > a.x - m && x < a.x + a.w + m && y > a.y - m && y < a.y + a.h + m, dl = (P, x, y) => { let m = 1e9; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l)); m = Math.min(m, Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t)); } return m; }, inP = (P, x, y) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) on = !on; } return on; };
  const SH = C.M.paths.filter(p => p.kind === 'lflway' && p.options.s === 'shell').map(p => ({ P: smooth(p.points, false), w: p.width / 2 })), PO = C.M.paths.filter(p => /^lfl(pool|bed)$/.test(p.kind)).map(p => smooth(p.points, true)), DOOR = C.M.walls.filter(w => /door/.test(w.style));
  const plant = (kinds, x, y, sd, m = 24) => { if (A.some(a => /^(floor|lflplat|lfldeck)$/.test(a.kind) && inR(a, x, y, a.kind === 'lflplat' ? 7 : 5)) || SH.some(s => dl(s.P, x, y) < s.w + 6) || PO.some(P => inP(P, x, y) || dl(P.concat([P[0]]), x, y) < 12) || C.M.props.some(q => !/^lfl(palm|bread|banana|pandan)$/.test(q.kind) && Math.abs(q.x - x) < 34 && Math.abs(q.y - y) < 22) || near.some(q => Math.hypot(q[0] - x, q[1] - y) < m) || DOOR.some(w => Math.abs(w.x + w.w / 2 - x) < 54 && Math.abs(w.y + w.h / 2 - y) < 74)) return 0; near.push([x, y]); const k = kinds[Math.floor(rnd('pk', sd, x, y) * kinds.length)]; C.prop('lflplant', x, y, { var: +((KD.indexOf(k) + .2 + rnd('pv', sd, x) * .6) / KD.length).toFixed(3) }); return 1; };
  for (const p of C.M.props.filter(p => /^lfl(palm|bread|banana|pandan)$/.test(p.kind)).slice()) for (let i = 0; i < 3; i++) if (rnd('pf', p.x, p.y, i) < .5) { const a = rnd('pa', p.x, i) * 6.283, d = 20 + rnd('pd', p.y, i) * 22, sand = p.y > 3040 || p.x > 3110; plant(sand ? ['grass', 'grass', 'fern'] : ['fern', 'grass', 'ear', 'croton', 'bush', 'nest'], p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * .7 + 6, 'f' + i); }
  for (const a of A.filter(a => a.kind === 'lflplat')) { const L = []; for (let x = a.x + 16; x < a.x + a.w - 10; x += 38) L.push([x, a.y - 11], [x, a.y + a.h + 22]); for (let y = a.y + 20; y < a.y + a.h; y += 34) L.push([a.x - 17, y], [a.x + a.w + 17, y]); L.forEach(([x, y], i) => { if (rnd('ph', a.x, a.y, i) < .4) plant(['croton', 'bush', 'heli', 'ging', 'fern', 'grass', 'croton', 'split'], x + (rnd('px', i, a.x) - .5) * 14, y + (rnd('py', i, a.y) - .5) * 8, 'h' + i, 28); }); }
  { const S = smooth(STREAM, false); let run = 0, k = 0; for (let i = 1; i < S.length; i++) { run += Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]); if (run < 46) continue; run = 0; const a = Math.atan2(S[i][1] - S[i - 1][1], S[i][0] - S[i - 1][0]); for (const s of [-1, 1]) if (rnd('ps', ++k) < .62 && S[i][1] > 760 && S[i][1] < 3120) plant(S[i][1] < 1700 ? ['fern', 'ear', 'split', 'nest', 'ging'] : ['ear', 'taro', 'fern', 'grass', 'heli'], S[i][0] - Math.sin(a) * s * (43 + rnd('pt', k) * 9), S[i][1] + Math.cos(a) * s * 43, 's' + k); } }
  // the first ones back on the old lava
  for (let i = 0; i < 420; i++) { const x = 1160 + rnd('pg', i) * 2700, y = 560 + rnd('pq', i) * 1300, on = [FLOWA, FLOWB, FLOWC].some(F => dl(F, x, y) < 92) || inP(GROUND('g-field'), x, y); if (!on || rnd('pr', i) < .55 || Math.hypot(x - 2075, (y - 628) * 1.5) < 250) continue; plant(['fern', 'grass', 'fern', 'grass', 'bush'], x, y, 'l' + i, 110); }
}

// ================= bridges =================
C.zone('br');
const bridge = (x, y, w, h, k, v, rail) => { C.area('lfldeck', x - w / 2, y - h / 2, w, h, { options: { k, v } }); if (rail) for (const e of v ? [x - w / 2 + 3, x + w / 2 - 3] : [y - h / 2 + 3, y + h / 2 - 1]) put('lflrope', v ? [[e, y - h / 2], [e, y + h / 2]] : [[x - w / 2, e], [x + w / 2, e]], {}); };
bridge(748, 1430, 130, 84, 'log', 0); bridge(845, 906, 150, 88, 'rope', 0, 1); bridge(944, 2690, 124, 84, 'log', 0); bridge(968, 2334, 124, 80, 'log', 0); bridge(740, 3150, 130, 80, 'log', 0); bridge(960, 2030, 116, 72, 'log', 0);

// ================= the forest's clearings, the mountain's foot =================
C.zone('fo');
props([['lflfig', 1150, 1462, { var: .3 }], ['lfllog', 3020, 1366, { rot: 12 }], ['lfllog', 530, 1484, { rot: 62 }], ['lfllog', 1716, 1716, { rot: 8 }],
  ['lflarrow', 1916, 1880, { text: '<VOLCANO|1 HOUR|NO REFUNDS' }], ['lflarrow', 2150, 1492, { text: '<FALLS|>HOT SPRINGS|<VOLCANO' }], ['lflarrow', 640, 1444, { text: '<FALLS|>FIG' }], ['lflarrow', 3210, 1462, { text: '<SPRINGS|>OLD LAVA' }], ['dtent', 2150, 1610, { var: .7 }], ['craftbench', 1976, 1508], ['lflslate', 2060, 1626, { text: 'RESEARCH CAMP|RESULTS|RUN' }],
  ['lfltorch', 1890, 1530], ['lfltorch', 2224, 1500], ['lfltorch', 1010, 1388], ['lfltorch', 1296, 1430], ['lfltorch', 2920, 1430], ['lfltorch', 3150, 1440], ['lfllant', 600, 1372, { var: .9 }], ['lfllant', 2080, 1290, { var: .9 }], ['lfllant', 3290, 1230, { var: .9 }], ['lfllant', 1992, 1720, { var: .9 }], ['lfllant', 3070, 1650, { var: .9 }], ['lfllant', 520, 1080, { var: .9 }], ['lfllant', 1240, 900, { var: .9 }], ['lfllant', 2380, 1240, { var: .9 }], ['lfllant', 820, 1110, { var: .9 }],
  ['lflrock', 520, 640, { var: .8, color: '#6b6a5a' }], ['lflrock', 880, 640, { var: .7, color: '#6b6a5a' }], ['lflrock', 540, 740, { var: .4, color: '#6b6a5a' }], ['lflrock', 836, 716, { var: .3, color: '#6b6a5a' }], ['lflsign', 590, 850, { text: 'FALLS|SWIM AT OWN RISK|SOMETHING DOES', color: '#3f7a74' }],
  // the walkers' rest in the west
  ['campring', 236, 1300], ['lflbench', 236, 1236], ['lflbench', 316, 1318, { rot: 100 }], ['lflsign', 292, 1212, { text: 'REST AREA|KEEP MOVING', color: '#5a6a34' }], ['lflrock', 170, 1360, { var: .7, color: '#6b6a5a' }], ['lflrock', 356, 1236, { var: .3, color: '#6b6a5a' }],
  // on the black field
  ['lflgate', 2075, 556, { text: 'TO THE VOLCANO|NOT TODAY' }], ['lflsign', 2262, 616, { text: 'VOLCANO TOURS|DAILY AT 9|REFUNDS AT THE TOP', color: '#8a3f2c' }], ['lflsign', 1716, 930, { text: 'THIS LAVA|USED TO RUN|SO SHOULD YOU', color: '#8a3f2c' }], ['lflslate', 1930, 584, { text: 'PLEASE DO NOT|FEED THE HILL' }],
  // the stall
  ['lflcount', 1420, 794, { var: .8 }], ['lflwares', 1420, 740], ['lfljar', 1378, 770, { var: .5 }], ['lflsign', 1540, 806, { text: 'SOUVENIRS|ASH IN A JAR|FRESH DAILY', color: '#6b4a2c' }],
  // a tour turned back in a hurry
  ['suitcase', 2154, 690, { rot: 24 }], ['suitcase', 2222, 722, { rot: 300 }], ['lflcam', 2150, 744], ['lflbarrow', 2010, 846, { rot: 200 }], ['lfltorch', 1964, 552], ['lfltorch', 2188, 554],
  // the viewing place
  ['lflscope', 1846, 676], ['lflscope', 1912, 676], ['lflbench', 1880, 728], ['lflsign', 1800, 806, { text: 'VIEWPOINT|BEST ENJOYED|FROM FURTHER AWAY', color: '#3f7a74' }], ['lflwmast', 2880, 760], ['lflcam', 2600, 660], ['lflcam', 2560, 920], ['craftbench', 2500, 830], ['lfltorch', 2620, 930], ['lfltorch', 1560, 980], ['lfltorch', 2140, 1000],
  ['lflrock', 1340, 660, { var: .8 }], ['lflrock', 1520, 700, { var: .4 }], ['lflrock', 1660, 790, { var: .6 }], ['lflrock', 1252, 880, { var: .5 }], ['lflrock', 2440, 640, { var: .7 }], ['lflrock', 1660, 620, { var: .9 }], ['lflrock', 2330, 700, { var: .3 }], ['lflrock', 1800, 1000, { var: .4 }], ['lflrock', 1448, 1210, { var: .7 }], ['lflrock', 1540, 1560, { var: .5 }], ['lflrock', 2760, 1400, { var: .6 }], ['lflrock', 2720, 1800, { var: .8 }], ['lflrock', 3640, 1000, { var: .7 }], ['lflrock', 3790, 1340, { var: .5 }],
  ['lflsnag', 1290, 700, { var: .3 }], ['lflsnag', 1580, 620, { var: .8 }], ['lflsnag', 1480, 960, { var: .5 }], ['lflsnag', 1790, 860, { var: .1 }], ['lflsnag', 2390, 600, { var: .6 }], ['lflsnag', 2700, 1000, { var: .2 }], ['lflsnag', 2860, 930, { var: .9 }], ['lflsnag', 1390, 1180, { var: .4 }], ['lflsnag', 1370, 1460, { var: .7 }], ['lflsnag', 1400, 1744, { var: .15 }], ['lflsnag', 2800, 1160, { var: .35 }], ['lflsnag', 2590, 1640, { var: .85 }], ['lflsnag', 2830, 1700, { var: .55 }], ['lflsnag', 3650, 960, { var: .25 }], ['lflsnag', 3600, 1360, { var: .65 }], ['lflsnag', 3740, 1660, { var: .95 }], ['lflsnag', 3560, 780, { var: .45 }], ['lflsnag', 1200, 640, { var: .75 }],
  // the hot springs
  ['lflsign', 3230, 860, { text: 'HOT SPRINGS|WARM|SOUP', color: '#3a4f78' }], ['lflbench', 3210, 700], ['lfljar', 3168, 660, { var: .5 }], ['lflbask', 3240, 652, { var: .02 }], ['lflline', 3400, 640, {}], ['lflrock', 3600, 640, { var: .8, color: '#c9bda2' }], ['lflrock', 3640, 800, { var: .5, color: '#c9bda2' }], ['lflrock', 3300, 900, { var: .4, color: '#c9bda2' }]]);
// ---------- what happened here this morning ----------
C.zone('iv');
const track = (P, k, w, q = {}) => put('lfltrack', P, { width: w, options: { k }, ...q });
// they came ashore in a box that was never ordered: out of its doors, up the beach, through the village
track([[1496, 3322], [1580, 3260], [1700, 3180], [1850, 3130], [2010, 3030], [2020, 2900], [1990, 2740], [1930, 2620]], 'crowd', 120); track([[1510, 3300], [1480, 3180], [1390, 3050], [1360, 2900], [1360, 2740], [1200, 2712]], 'crowd', 80); track([[2380, 3440], [2420, 3330], [2440, 3200], [2420, 3090]], 'crowd', 70); track([[2660, 3230], [2760, 3130], [2960, 3060], [3060, 2900]], 'crowd', 70);
track([[2250, 3100], [2180, 3150], [2120, 3220], [2060, 3300], [2010, 3352]], 'drag', 20); track([[1880, 2560], [1800, 2600], [1700, 2620], [1640, 2690]], 'drag', 20); track([[3230, 2660], [3290, 2760], [3300, 2840]], 'drag', 20); track([[2830, 2660], [2900, 2760], [2990, 2840]], 'cart', 26); track([[1160, 2660], [1130, 2700], [1040, 2706]], 'blood', 22); track([[2440, 2720], [2390, 2700], [2330, 2640]], 'blood', 22); track([[660, 2770], [740, 2800], [820, 2860]], 'drag', 20);
props([['lflbanner', 2352, 3296, { text: 'DO NOT LAND|TOO LATE. RUN.' }], ['lflwreck', 1900, 3392, { rot: 8, color: '#2f5a5a' }], ['lflslate', 1486, 3268, { text: 'WE DID NOT|ORDER THESE' }],
  // a stand was made at the green's edge
  ['lflbarri', 1780, 2770, { var: .2 }], ['lflbarri', 2110, 2782, { var: .8 }], ['lfltipped', 2210, 2790, { var: .2 }], ['lfltipped', 1880, 2462, { var: .8 }], ['lflbarri', 1640, 2508, { var: .8 }], ['lfltipped', 2300, 2690, { rot: 90, var: .8 }],
  ['lflfdoor', 1290, 2676, { rot: 12 }], ['lflfdoor', 2340, 2716, { rot: 70 }], ['lflfdoor', 2980, 2640, { rot: 160 }], ['lflfdoor', 1400, 2880, { rot: 80 }], ['lflfdoor', 770, 2580, { rot: 100 }],
  ['lflbarri', 806, 2700, { rot: 90, var: .2 }], ['lflslate', 1440, 2800, { text: 'BEWARE OF THE|NEIGHBOURS' }], ['lflslate', 2372, 2752, { text: 'PLEASE KNOCK|THEY DID' }], ['lflslate', 1180, 2756, { text: 'GONE SAILING|BACK NEVER' }], ['lflslate', 2560, 2350, { text: 'NO ZOMBIES|IN OUR ROOM' }], ['lflslate', 2790, 2570, { text: 'FREE ROOM|SEA VIEW' }], ['lflslate', 2560, 3068, { text: 'HALF A BOAT|IS A RAFT' }]]);
// (what lights the trails stands close by the thicket: the gap behind it would hold a big zombie fast)
C.zone('hs'); for (const [n, x, y, a, b] of [[1, 3340, 770, 62, 38], [2, 3500, 730, 76, 46], [3, 3440, 870, 56, 34]]) { put('lflpool', oval(x, y, a, b, 9, 'hot' + n), { id: 'hot' + n, options: { k: 'hot' } }); C.fx('lflvent', x, y, { options: { k: 'spring' } }); }
C.zone('cb'); C.prop('craftbench', 2560, 3170);

// what the menus show of it: the shore with the jetty and the boat
C.zone('mv'); C.feature('menuview', 1700, 2880, 1100, 620);

// ================= where they come from =================
SPAWN.push([1240, 800], [1700, 640], [2440, 560], [2900, 860], [620, 900], [510, 1080], [1000, 1430], [1440, 1100], [2060, 1260], [2700, 1420], [3270, 1330], [3640, 1220], [3560, 860], [3076, 1600], [3560, 1840], [1980, 1780], [700, 1740], [230, 1960], [180, 2480], [1240, 1780], [2540, 1880], [3210, 2300], [3560, 2230], [3330, 2600], [3180, 3060], [420, 3420], [1000, 3366], [1500, 3440], [560, 2880], [2780, 1960], [1420, 2220]);

// ================= the thick parts of the forest =================
C.zone('ju');
// where the wood may stand: from the mountain's foot down to the gardens, round their west side, and the strip beyond the old flow. The ways through it, its clearings and the water are drawn; what is left
// between them grows shut (tools/lib/thicket.js)
const WOOD = FOOT.map(([x, y]) => [x, y - 40]).concat([[4156, 1964], [4010, 1936], [3900, 1890], [3560, 1790], [3330, 1846], [3190, 1930], [3010, 1950], [2880, 1960], [2640, 1866], [2420, 1884], [2200, 1880], [2080, 1816], [1900, 1836], [1760, 1870], [1600, 1836], [1500, 1790], [1340, 1800], [1200, 1766], [1050, 1790], [930, 1736], [800, 1700], [590, 1720], [430, 1766], [250, 1776], [120, 1870], [76, 2100], [96, 2460], [70, 2800], [24, 2960], [-60, 2980]]);
const OPEN = [{ P: T3, w: 82 }, { P: T1, w: 78 }, { P: TX, w: 76 }, { P: TM, w: 80 }, { P: TE, w: 76 }, { P: TUW, w: 78 }, { P: TUE, w: 78 }, { P: T5, w: 82 }, { P: T6, w: 74 }, { P: T9, w: 76 }, ...TN.map(P => ({ P, w: 60 })), { P: [[FALL.x, 470], [FALL.x, 640]], w: 118 }, { P: FLOWA }, { P: FLOWB }, { P: FLOWC }, { P: STREAM, w: 56 }, { P: OLD, w: 62 },
  ...CLEAR.map(([, x, y, a, b]) => ({ P: oval(x, y, a, b, 12, 'c'), closed: 1 })), ...['g-basin', 'g-field', 'g-springs'].map(id => ({ P: GROUND(id), closed: 1 }))];
const THICK = thickets({ region: WOOD, open: OPEN, amp: 17, min: 9000, small: 2600, seed: 'landfall' });
// (up to the rock: its north edge follows the mountain's foot, no gap between the two)
{ const F = smooth(FOOT, false), foot = x => { for (let i = 1; i < F.length; i++) if (F[i][0] >= x) { const a = F[i - 1], b = F[i], t = (x - a[0]) / (b[0] - a[0] || 1); return a[1] + (b[1] - a[1]) * t; } return F[F.length - 1][1]; }; for (const t of THICK) t.P = t.P.map(([x, y]) => [x, Math.max(y, R0(foot(x) + 1))]); }
THICK.forEach((t, i) => put('lfljungle', t.P, { id: 'j' + i, options: { d: t.low ? 1.4 : 1, ...(t.low ? { k: 'low' } : {}) } }));
{ const near = (x, y) => { let b = null; for (const t of THICK) for (let i = 0; i < t.P.length; i++) { const p = t.P[i], q = t.P[(i + 1) % t.P.length], dx = q[0] - p[0], dy = q[1] - p[1], l = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / l)), X = p[0] + dx * u, Y = p[1] + dy * u, d = Math.hypot(x - X, y - Y); if (!b || d < b.d) b = { d, X, Y }; } return b; };
  for (const p of C.M.props) if (/^fo/.test(p.id) && /^lfl(torch|lant|arrow)$/.test(p.kind) && p.y > 1020) { const b = near(p.x, p.y); if (b && b.d > 4 && b.d < 110) { p.x = R0(b.X + (p.x - b.X) / b.d * 7); p.y = R0(b.Y + (p.y - b.Y) / b.d * 7); } } }
// islands of green that the old flows went round
for (const [n, x, y, a, b] of [[1, 1524, 1296, 40, 50], [2, 2660, 1296, 38, 52], [3, 3738, 1040, 44, 50], [4, 3708, 1424, 46, 54], [5, 1474, 1604, 36, 42], [6, 3706, 1812, 38, 44]]) put('lfljungle', oval(x, y, a, b, 9, 'isl' + n), { id: 'j-i' + n, options: { d: 1.5, k: 'low' } });
// trees whose crowns close over the narrow trails: their trunks stand inside the thicket south of the trail, their leaves over whoever walks there (they thin while somebody is under them)
C.zone('cn');
{
  const inP = (P, x, y) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) on = !on; } return on; }, edge = (P, x, y) => { let m = 1e9; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l)); m = Math.min(m, Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t)); } return m; }, set = [];
  const put_ = (kind, up, gap, r, L) => { for (const [P, from] of L) { const S = smooth(P, false); let run = 0, next = from; for (let i = 1; i < S.length; i++) { run += Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]); if (run < next) continue; const [qx, qy] = S[i]; let best = null; for (let dy = up - 50; dy <= up + 60; dy += 10) for (let dx = -70; dx <= 70; dx += 10) { const x = qx + dx, y = qy + dy, T = THICK.find(t => !t.low && inP(t.P, x, y)); if (!T || edge(T.P, x, y) < r || set.some(q => Math.hypot(q[0] - x, q[1] - y) < 170)) continue; const v = Math.abs(dx) + Math.abs(dy - up) * .7; if (!best || v < best[0]) best = [v, x, y]; } if (best) { set.push([best[1], best[2]]); C.prop(kind, best[1], best[2], { var: +rnd('cn', best[1], best[2]).toFixed(2) }); next = run + gap; } else next = run + 40; } } };
  put_('lflgiant', 235, 420, 46, [[TN[0], 160], [TN[1], 200], [TN[2], 180], [TN[5], 200], [TN[4], 260], [T1, 420], [T9, 240], [T6, 330]]);
  put_('lfltree', 190, 300, 26, [[TN[3], 120], [TN[6], 140], [TN[0], 340], [TN[4], 120], [T3, 260], [TE, 200], [TM, 260], [TN[2], 330]]);
}
C.zone('hi');
put('lflold', OLD, { id: 'oldflow', width: 92 }); DELTA.forEach((P, i) => put('lflold', P, { id: 'delta' + i, width: i ? 96 : 110 }));   // (where it ran out into the sea it spread: no blind bay behind it)
 C.prop('lfltube', 3849, 616, { var: .9 });   // (nothing has come out of it for years)
// ---------- the hill: what runs over its slope (scenery; it begins at the mountain's foot) ----------
const climb = (k, P, w, id) => put('lflclimb', P, { id, width: w, options: { k } });
climb('flow', [[1560, 640], [1590, 460], [1520, 340], [1576, 210], [1500, 60]], 130, 'cl-a'); climb('flow', [[2660, 640], [2570, 460], [2664, 350], [2600, 210], [2690, 40]], 140, 'cl-b'); climb('flow', [[3690, 600], [3640, 450], [3716, 330], [3660, 190], [3740, 20]], 110, 'cl-c'); climb('flow', [[3850, 640], [3880, 480], [3832, 340], [3900, 190], [3860, 20]], 84, 'cl-d'); climb('flow', [[1130, 600], [1090, 450], [1150, 300], [1090, 140]], 70, 'cl-e');
climb('road', [[2075, 570], [2080, 510], [2150, 472], [2290, 454], [2404, 430], [2446, 396], [2396, 364], [2250, 346], [2090, 324], [1944, 298], [1852, 264], [1842, 228], [1920, 198], [2080, 174], [2224, 142], [2300, 90]], 58, 'cl-road');
climb('gully', [[1996, 150], [2036, 240], [2012, 330], [1950, 420], [1962, 540]], 70, 'cl-wash'); climb('gully', [[2330, 200], [2300, 330], [2356, 450], [2340, 540]], 40, 'cl-wash2');

C.zone('fx');
C.fx('lflfall', FALL.x, FALL.y, { options: { w: FALL.w } });
for (const [x, y, k] of [[1610, 620, 'steam'], [2520, 640, 'steam'], [2420, 980, 'steam'], [1460, 1150, 'steam'], [2700, 1290, 'steam'], [3700, 1200, 'steam'], [4000, 2120, 'wisp']]) C.fx('lflvent', x, y, { options: { k } });
// a ragged oval of n points
function oval(x, y, a, b, n, sd) { return Array.from({ length: n }, (_, i) => { const t = i / n * 2 * Math.PI, k = .93 + rnd('ov', sd, i) * .16; return [R0(x + Math.cos(t) * a * k), R0(y + Math.sin(t) * b * k)]; }); }
// ================= the finished file =================
const map = C.done(); map.zombieSpawns = { points: SPAWN.map(([x, y], i) => ({ id: 'sp' + (i + 1), x, y })) };
if (arg('plan')) plan(path.resolve(arg('plan')), +(arg('scale') || .3));
for (const n of C.notes) console.log('note: ' + n);
if (A.includes('--check')) { const inP = (P, x, y) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) on = !on; } return on; }; for (const q of C.M.props) if (!/^cn/.test(q.id) && THICK.some(t => inP(t.P, q.x, q.y))) console.log('check: ' + q.kind + ' ' + q.id + ' (' + q.x + ',' + q.y + ') stands in the thicket'); for (const [x, y] of SPAWN) if (THICK.some(t => inP(t.P, x, y))) console.log('check: a spawn point in the thicket ' + x + ',' + y); }
if (A.includes('--check')) for (const n of C.check(/^(lflplant|lflshav)$/)) console.log('check: ' + n);
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(map)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('beach.json: nothing to do'); else if (A.includes('--dry')) console.log('beach.json: would change'); else { fs.writeFileSync(FILE, t); console.log('beach.json: written, ' + Object.keys(C.M).map(k => C.M[k].length + ' ' + k).join(', ')); } }
function plan(out, k) {
  const S = new Sheet(W, H, k, '#5f7f45'), G = { leaf: '#3a4a2e', lawn: '#6f8f4a', black: '#33302f', ash: '#6d655c', moss: '#4d6a38', earth: '#7a6040', sand: '#e6d8b0', blacksand: '#4a4644', green: '#b9ad78', shell: '#efe6cc', soil: '#6a4a30' };
  for (const p of C.M.paths.slice().sort((a, b) => a.order - b.order)) { const cl = /land|sea|mount|jungle|pool|cauldron|taro|bed/.test(p.kind), P = p.sharp ? p.points : smooth(p.points, cl), o = p.options || {};
    if (p.kind == 'lflland') S.poly(P, G[o.s] || '#ff00ff'); else if (p.kind == 'lflway') S.line(P, p.width, G[o.s] || '#ff00ff'); else if (p.kind == 'lflsea') S.poly(P, '#3f9a9c'); else if (p.kind == 'lflcay') S.poly(P, G.sand); else if (p.kind == 'lflmount') S.poly(P, '#574a44'); else if (p.kind == 'lfljungle') S.poly(P, '#1f3a22');
    else if (p.kind == 'lflstream') S.line(P, p.width, '#5fb0b8'); else if (p.kind == 'lflpool') S.poly(P, '#5fb0b8'); else if (p.kind == 'lflold') S.line(P, p.width, '#1d1a1c'); else if (p.kind == 'lflclimb') S.line(P, p.width, p.options.k == 'road' ? '#b09a78' : p.options.k == 'gully' ? '#8a7e76' : '#2a2628'); else if (p.kind == 'lfltaro') S.poly(P, '#5a9a7a'); else if (p.kind == 'lflbed') S.poly(P, '#8a5a3a'); else S.line(P, 8, '#c8b8a0'); }
  for (const a of C.M.areas) if (a.kind == 'floor') S.rect(a.x, a.y, a.w, a.h, '#a08058'); else if (/deck|plat/.test(a.kind)) S.rect(a.x, a.y, a.w, a.h, '#c8a878', .8);
  for (const w of C.M.walls) S.rect(w.x, w.y, w.w, w.h, /door/.test(w.style) ? '#ffd070' : '#2a1a10');
  for (const p of C.M.props) S.disc(p.x, p.y, 9, '#c04040', .8); for (const [x, y] of SPAWN) S.disc(x, y, 16, '#ff2020');
  for (let x = 0; x < W; x += 500) S.text(x + 40, 20, String(x), 1, '#ffffff'); for (let y = 500; y < H; y += 500) S.text(50, y, String(y), 1, '#ffffff'); S.disc(2183, 3318, 26, '#ffffff'); S.save(out); console.log('plan: ' + out);
}
module.exports = { C, COAST, FOOT, STREAM };
