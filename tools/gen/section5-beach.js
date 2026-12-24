// tools/gen/section5-beach.js — Landfall (map 23), the whole map file, written from the layout below (the owner, Dec 23, 2026: "I want you to build the opening map of section 5 … basically
// a beach … there's like a small village … they have like little farms and stuff. But they're now have been invaded by zombies … like a beach, like kind of coastal with like almost like a
// rainforest as being like its backdrop. With a volcano at the top of that rainforest on that island"). From south to north: the reef and the lagoon with the jetty the fishing boat lies at,
// the beach that sweeps round to the north-east, the village round its green, the farms on the stream, the rainforest with its trails and clearings and three old black flows coming down
// through it, the black field under the volcano, and the mountain itself, which nobody climbs.
//   node tools/build.js && node tools/gen/section5-beach.js [--check] [--plan out.png] [--dry]      writes src/maps/beach.json (a second run: "nothing to do")
//   then: node tools/build.js && node tools/check-map.js src/maps/beach.json
// The models and painters: src/js/world/s5-beach.js and its further parts (s5-beach-2.js …).
'use strict';
const fs = require('fs'), path = require('path'), { city } = require('../lib/city-gen'), { Sheet, smooth } = require('../map-plan');
const FILE = path.join(__dirname, '../../src/maps/beach.json'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const LAYERS = [['terrain', 'Terrain', 'tiles'], ['roads', 'Roads & paths', 'tiles'], ['ground', 'Ground detail'], ['buildings', 'Buildings'], ['walls', 'Walls & collision'], ['env', 'Environmental props'], ['interior', 'Interior props'], ['vehicles', 'Vehicles'], ['effects', 'Effects & lights'], ['spawns', 'Zombie spawns'], ['features', 'Special features']].map(([id, name, kind = 'objects']) => ({ id, name, kind }));
const TW = 128, TH_ = 124, W = TW * 32, H = TH_ * 32;
const C = city({
  id: 'builtin-beach', name: 'Landfall', width: TW, height: TH_, ground: 'sand', lighting: { time: 'islandsun', amount: 0.6 }, layers: LAYERS, created: '2026-12-24T03:00:00.000Z', updated: '2026-12-24T12:00:00.000Z',
  description: 'The first island the SOLE SURVIVOR came to: white sand, a village with its gardens, a rainforest behind it and a volcano over everything. The islanders saw it coming and sailed in good time; they left a note, the lamps and a landing form. The dead came ashore without filling it in.',
  playerStart: { x: 2352, y: 3626 }, zombieSpawns: { points: [] }
});
const SPAWN = [], { rnd } = C, R0 = Math.round;
// a path, its order set by the call (lower first); a piece of ground of kind s with a ragged edge e (0..1)
let ORD = 0; const put = (kind, P, q = {}) => C.path(kind, P, { sharp: false, order: ++ORD, ...q });
const land = (P, s, e = .5, q = {}) => put('lflland', P, { options: { s, e }, ...q }), way = (P, s, w, q = {}) => put('lflway', P, { width: w, options: { s, ...(q.o || {}) }, ...(q.id ? { id: q.id } : {}) });
const props = L => { for (const [k, x, y, q] of L) C.prop(k, x, y, q || {}); };

// ================= where everything lies =================
// the water's edge at rest, from the west edge round to the east one; the sea is everything south and east of it
const COAST = [[-60, 3322], [160, 3318], [420, 3346], [690, 3312], [940, 3266], [1220, 3292], [1540, 3350], [1880, 3376], [2210, 3350], [2500, 3292], [2790, 3228], [3050, 3086], [3196, 2856], [3266, 2606], [3318, 2400], [3420, 2220], [3580, 2102], [3790, 2036], [3960, 1996], [4156, 1976]];
const SEA = COAST.concat([[4156, H + 60], [-60, H + 60]]);
// where the mountain begins: nobody gets north of this line
const FOOT = [[-60, 660], [150, 640], [330, 560], [470, 508], [600, 520], [780, 520], [900, 512], [1060, 566], [1240, 610], [1440, 590], [1640, 530], [1840, 506], [1960, 520], [2075, 530], [2190, 520], [2310, 506], [2510, 530], [2720, 594], [2920, 596], [3120, 540], [3330, 500], [3560, 506], [3740, 560], [3850, 610], [3990, 640], [4156, 640]];
const MOUNT = [[-60, -60], [W + 60, -60]].concat(FOOT.slice().reverse());
// the stream: from the pool under the waterfall through the forest, the farms and the village to the beach
const FALL = { x: 690, y: 520, w: 92 };
const STREAM = [[704, 700], [770, 790], [842, 900], [832, 1090], [742, 1270], [752, 1440], [820, 1590], [900, 1740], [956, 1920], [962, 2120], [968, 2320], [912, 2500], [946, 2680], [900, 2880], [800, 3060], [716, 3200], [690, 3330]];
// the old flows, cold and black, that one can run on, and the live one that goes down the east side into the sea
const FLOWA = [[1530, 960], [1452, 1180], [1500, 1480], [1430, 1680], [1450, 1790]], FLOWB = [[2620, 960], [2716, 1240], [2660, 1510], [2752, 1720], [2762, 1870]], FLOWC = [[3680, 840], [3730, 1080], [3650, 1420], [3640, 1700], [3720, 1900], [3790, 2050]];
const LAVA = [[3850, 600], [3880, 800], [3918, 1040], [3880, 1300], [3830, 1540], [3840, 1740], [3920, 1900], [3960, 2010]];
// the trails through the forest
const T1 = [[700, 1790], [640, 1600], [560, 1440], [500, 1280], [470, 1120], [520, 960], [600, 870]], TX = [[560, 1440], [760, 1424], [960, 1450], [1150, 1446], [1330, 1484], [1500, 1490], [1760, 1440], [2060, 1480], [2340, 1450], [2660, 1510], [2960, 1452], [3260, 1490], [3640, 1500]],
  T3 = [[1960, 2090], [2000, 1900], [1980, 1740], [2060, 1600], [2060, 1480], [2010, 1300], [2060, 1150], [2070, 1000]], TUW = [[800, 850], [960, 902], [1120, 940], [1320, 920]], TUE = [[2840, 900], [3040, 872], [3220, 850]], T5 = [[2900, 2090], [3100, 2010], [3340, 1920], [3640, 1830]], T6 = [[3110, 2010], [3104, 1800], [3060, 1640], [3040, 1470]], T9 = [[3340, 940], [3300, 1150], [3240, 1320], [3260, 1490]];

// ================= the ground =================
C.zone('gr');
put('lflsea', SEA, { id: 'sea', options: { sh: 128, rf: 430 } });
put('lflmount', MOUNT, { id: 'mount', sharp: true });
// the whole island is forest floor first; then what people and the mountain made of it
land([[-60, 560], [W + 60, 560], [W + 60, 2300], [3200, 2300], [2900, 2120], [2300, 2060], [1500, 2060], [1100, 1900], [300, 1760], [-60, 1760]], 'leaf', .6, { id: 'g-forest' });
land([[-60, 1700], [300, 1720], [700, 1700], [1100, 1760], [1500, 1830], [1950, 1880], [2500, 1900], [2900, 1960], [3140, 1940], [3400, 1900], [3760, 1880], [4156, 1860], [4156, 2060], [3500, 2200], [3300, 2560], [3140, 2860], [2860, 3130], [2500, 3200], [1880, 3260], [1220, 3200], [560, 3240], [-60, 3230]], 'lawn', .75, { id: 'g-lawn' });
land([[1140, 700], [1240, 600], [1440, 590], [1650, 540], [2075, 560], [2500, 540], [2720, 590], [2940, 590], [2980, 760], [2930, 960], [2760, 1040], [2480, 1060], [2160, 1010], [1900, 1040], [1640, 1040], [1380, 1030], [1190, 940]], 'black', .55, { id: 'g-field' });
land([[3060, 700], [3200, 560], [3400, 520], [3620, 540], [3720, 640], [3700, 900], [3520, 960], [3300, 960], [3120, 900]], 'ash', .6, { id: 'g-springs' });
land([[440, 640], [560, 560], [820, 560], [930, 640], [900, 800], [800, 880], [620, 920], [480, 860]], 'moss', .6, { id: 'g-basin' });
for (const [n, P] of [['1', T1], ['x', TX], ['3', T3], ['uw', TUW], ['ue', TUE], ['5', T5], ['6', T6], ['9', T9]]) way(P, 'earth', 84, { id: 'g-t' + n });
// the flows lie over the trails
for (const [n, P, w] of [['a', FLOWA, 200], ['b', FLOWB, 210], ['c', FLOWC, 230]]) way(P, 'black', w, { id: 'g-flow' + n });
// clearings: round the great fig, between flows, by the springs
for (const [n, x, y, a, b] of [['fig', 1150, 1440, 170, 120], ['mid', 2060, 1480, 190, 120], ['e', 3040, 1470, 130, 90]]) land(oval(x, y, a, b, 9, n), 'moss', .7, { id: 'g-cl' + n });
// the beach: sand along the whole shore, wind-blown into the grass
land(COAST.map(p => p.slice()).concat([[4156, 1890], [3900, 1880], [3700, 1960], [3480, 2010], [3310, 2110], [3190, 2300], [3120, 2540], [3020, 2780], [2860, 2960], [2620, 3080], [2300, 3090], [1950, 3110], [1600, 3110], [1250, 3060], [900, 3050], [620, 3090], [300, 3050], [-60, 3040]]), 'sand', .8, { id: 'g-beach' });
land([[3560, 2180], [3600, 2010], [3700, 1920], [3900, 1900], [4000, 2060], [3780, 2120]], 'blacksand', .7, { id: 'g-blacksand' });
// the green, the yards round the houses, the school's playing field, the places in front of the shop and the canoe house
land(oval(1960, 2620, 330, 176, 12, 'green'), 'green', .3, { id: 'g-green' });

// ================= water on land =================
C.zone('wa');
put('lflpool', oval(700, 630, 146, 104, 11, 'basin'), { id: 'basin', options: { k: 'fresh' } });
put('lflstream', STREAM, { id: 'stream', width: 58 });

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
  open: [['main', 's', 96, 54, 'door'], ['main', 'n', 100, 52, 'door'], ['main', 'w', 58, 46, 'window'], ['main', 'w', 140, 40, 'window'], ['main', 'e', 60, 50, 'door'], ['bed', 'e', 130, 52, 'door'], ['bed', 's', 56, 44, 'window'], ['bed', 'n', 52, 44, 'window']] });
house('fb', { at: [1080, 2780, 250, 190], rooms: { main: [96, 0, 154, 190], bed: [0, 0, 96, 190] }, r: { i: 'prow', t: 1, w: 'mat', m: 'brown' }, pl: [58, 24, 24, 24], st: 'n50,e20,s50',
  open: [['main', 'n', 76, 54, 'door'], ['main', 's', 80, 52, 'door'], ['main', 'e', 110, 52, 'door'], ['main', 'e', 44, 40, 'window'], ['main', 'w', 120, 50, 'door'], ['bed', 'w', 100, 50, 'door'], ['bed', 'n', 48, 42, 'window'], ['bed', 's', 48, 42, 'window']] });
house('fc', { at: [1430, 2820, 260, 190], rooms: { main: [0, 0, 260, 190] }, r: { i: 'apse', t: 0, w: 'cane' }, k: 'lava', pl: [56, 24, 24, 24], st: 'n0,s-50,w20',
  open: [['main', 'n', 130, 58, 'door'], ['main', 's', 80, 54, 'door'], ['main', 'w', 130, 52, 'door'], ['main', 'e', 60, 44, 'window'], ['main', 'e', 134, 44, 'window'], ['main', 's', 190, 48, 'window'], ['main', 'n', 48, 44, 'window'], ['main', 'n', 214, 44, 'window']] });
house('fd', { at: [2430, 2130, 260, 200], rooms: { main: [0, 0, 260, 118], bed: [0, 118, 130, 82], kids: [130, 118, 130, 82] }, r: { i: 'prow', t: 0, w: 'mat', m: 'honey' }, pl: [22, 24, 54, 60], st: 'w-20,s-82,s80,n40',
  open: [['main', 'w', 60, 54, 'door'], ['main', 'n', 170, 52, 'door'], ['main', 'e', 60, 46, 'window'], ['main', 'n', 60, 46, 'window'], ['bed', 'n', 48, 50, 'door'], ['bed', 's', 48, 50, 'door'], ['bed', 'w', 42, 38, 'window'], ['kids', 'n', 80, 50, 'door'], ['kids', 's', 80, 50, 'door'], ['kids', 'e', 42, 38, 'window']] });
house('fe', { at: [2430, 2600, 270, 190], rooms: { main: [0, 0, 160, 190], bed: [160, 0, 110, 190] }, r: { i: 'hip', t: 2, w: 'cane' }, k: 'lava', pl: [22, 24, 24, 62], st: 'w0,s40,e-20',
  open: [['main', 'w', 96, 56, 'door'], ['main', 's', 104, 52, 'door'], ['main', 'n', 60, 46, 'window'], ['main', 'e', 130, 50, 'door'], ['main', 's', 40, 40, 'window'], ['bed', 'e', 76, 52, 'door'], ['bed', 'n', 56, 46, 'window'], ['bed', 's', 56, 44, 'window']] });
house('ff', { at: [2830, 2400, 250, 190], rooms: { main: [0, 0, 250, 190] }, r: { i: 'apse', t: 1, w: 'mat', m: 'honey' }, pl: [22, 24, 60, 24], st: 's0,e0,w20',
  open: [['main', 's', 125, 56, 'door'], ['main', 'e', 96, 52, 'door'], ['main', 'w', 116, 52, 'door'], ['main', 'n', 70, 46, 'window'], ['main', 'n', 180, 46, 'window'], ['main', 's', 46, 42, 'window'], ['main', 's', 204, 42, 'window'], ['main', 'w', 44, 40, 'window']] });
shed('ca', { at: [1440, 2520, 190, 150], po: [3, 3], r: { i: 'cook', t: 1 }, pl: [12, 14, 14, 14], k: 'lava' });
shed('cb', { at: [2480, 2410, 190, 140], po: [3, 3], r: { i: 'cook', t: 2 }, pl: [12, 14, 14, 14], k: 'lava' });
// ---------- between the green and the beach: what came later, of boards and tin ----------
house('shop', { at: [2080, 2850, 310, 180], rooms: { shop: [0, 0, 206, 180, 'shop'], back: [206, 0, 104, 180, 'shop'] }, r: { i: 'tin', w: 'board', wc: '#6fa39a', c2: '#9a4a38' }, pl: [20, 22, 66, 24], st: 's-60,n-60,e20',
  open: [['shop', 's', 60, 60, 'door'], ['shop', 's', 146, 62, 'window'], ['shop', 'n', 96, 54, 'door'], ['shop', 'w', 90, 48, 'window'], ['shop', 'e', 60, 50, 'door'], ['back', 'e', 112, 52, 'door'], ['back', 'n', 52, 42, 'window'], ['back', 's', 52, 42, 'window']] });
house('cl', { at: [1770, 2860, 200, 170], rooms: { ward: [0, 0, 200, 170, 'board'] }, r: { i: 'tin', w: 'board', wc: '#d9d2bd', c2: '#5d7f86' }, pl: [54, 20, 20, 20], st: 'n0,s50',
  open: [['ward', 'n', 100, 56, 'door'], ['ward', 's', 150, 52, 'door'], ['ward', 'w', 84, 48, 'window'], ['ward', 'e', 84, 52, 'door'], ['ward', 's', 60, 50, 'window'], ['ward', 'n', 36, 36, 'window'], ['ward', 'n', 166, 36, 'window']] });
house('sc', { at: [390, 2520, 340, 200], rooms: { class: [0, 0, 236, 200, 'board'], store: [236, 0, 104, 200, 'board'] }, r: { i: 'tin', w: 'board', wc: '#c9a24e', c2: '#7d8a58' }, pl: [22, 24, 58, 22], st: 's-60,e0,n-60',
  open: [['class', 's', 110, 58, 'door'], ['class', 'n', 108, 54, 'door'], ['class', 'w', 60, 50, 'window'], ['class', 'w', 146, 50, 'window'], ['class', 's', 40, 46, 'window'], ['class', 's', 188, 46, 'window'], ['class', 'e', 100, 52, 'door'], ['store', 'e', 100, 52, 'door'], ['store', 'n', 52, 42, 'window'], ['store', 's', 52, 42, 'window']] });
// ---------- by the water: the canoe house, the rest house ----------
shed('cn', { at: [2540, 2860, 380, 210], po: [5, 2], big: 1, r: { i: 'canoe', t: 1 }, pl: [14, 14, 14, 14], k: 'coral' });
shed('rest', { at: [420, 2990, 210, 150], po: [3, 3], r: { i: 'hip', t: 0 }, fl: 'lflmt', pl: [16, 16, 18, 16], st: 's0,e0' });
// ---------- the gardens' and the forest's ----------
shed('co', { at: [2800, 2130, 230, 140], po: [3, 2], r: { i: 'cook', t: 2 }, pl: 0 });
shed('fs', { at: [1060, 2285, 150, 100], po: [2, 2], r: { i: 'hip', t: 1 }, pl: 0 });
house('vw', { at: [2640, 720, 200, 150], rooms: { watch: [0, 0, 200, 150, 'board'] }, r: { i: 'tin', w: 'board', wc: '#8c6a54', c2: '#6d6a68' }, k: 'lava', pl: [20, 20, 40, 20], st: 's0,w0',
  open: [['watch', 's', 100, 56, 'door'], ['watch', 'w', 86, 52, 'door'], ['watch', 'n', 60, 50, 'window'], ['watch', 'n', 146, 50, 'window'], ['watch', 'e', 76, 50, 'window']] });
shed('ba', { at: [3130, 630, 160, 120], po: [2, 2], r: { i: 'hip', t: 2 }, k: 'lava', pl: [14, 14, 14, 14] });
// ---------- the ways between them, of crushed shell ----------
C.zone('wy');
for (const [n, P, w] of [['jet', [[2186, 3262], [2140, 3150], [2040, 3060], [2024, 2940], [2010, 2800], [1980, 2660]], 92], ['hall', [[1970, 2660], [1960, 2520], [1960, 2440]], 100], ['west', [[1760, 2640], [1600, 2706], [1400, 2720], [1200, 2712], [1040, 2694], [930, 2684], [820, 2716], [700, 2790], [560, 2780]], 78], ['nw', [[1650, 2470], [1560, 2440], [1430, 2420], [1300, 2400], [1130, 2396], [1000, 2340], [900, 2336], [760, 2400]], 70],
  ['north', [[1960, 2100], [1954, 1990], [1970, 1900]], 84], ['east', [[2180, 2630], [2300, 2560], [2400, 2572], [2560, 2572], [2720, 2590], [2860, 2640], [3000, 2700], [3110, 2790]], 76], ['ne', [[2350, 2390], [2370, 2250], [2400, 2080], [2600, 2060], [2800, 2080], [2960, 2100]], 70], ['shop', [[2036, 3064], [2200, 3110], [2420, 3104], [2560, 3130], [2700, 3140]], 70], ['fc', [[1560, 2716], [1560, 2780]], 60], ['cl', [[1870, 2760], [1890, 2820]], 64], ['ff', [[2950, 2520], [2950, 2660]], 60]]) way(P, 'shell', w, { id: 'g-w' + n });

// ---------- what stands in them ----------
C.fit('fa.main', [['w', 'lflshelf', 98], ['w', 'lfljar', 20, { var: .5 }], ['c', 'lfltable', [78, 104], { var: .1 }], ['c', 'lflstool', [36, 128], { slide: 20 }], ['s', 'lflchest', 30, { slide: 30 }], ['n', 'lflbask', 24, { var: .3 }]]);
C.fit('fa.bed', [['n', 'lflbed', 78, { var: .2, gap: 3 }], ['s', 'lflrolls', 36, { var: .2 }], ['w', 'lfllant', 124, { var: .1 }]]);
C.fit('fb.main', [['w', 'lflshelf', 44], ['c', 'lfltable', [84, 100], { var: .5 }], ['c', 'lflstool', [84, 132], { slide: 12 }], ['s', 'lfljar', 24, { var: .8 }], ['e', 'lflchest', 162]]);
C.fit('fb.bed', [['n', 'lflbed', 74, { var: .3, gap: 3 }], ['s', 'lflrolls', 66, { var: .8 }], ['w', 'lflbask', 40, { var: .9 }]]);
C.fit('fc.main', [['e', 'lflbed', 44, { var: .8 }], ['w', 'lflshelf', 41], ['c', 'lfltable', [130, 104], { var: .8 }], ['c', 'lflstool', [92, 112], { slide: 10 }], ['s', 'lflchest', 232], ['s', 'lfljar', 22, { var: .1 }], ['e', 'lflrolls', 150, { var: .3 }], ['s', 'lflplait', 140, { on: 1, gap: 14 }]]);
C.fit('fd.main', [['e', 'lflshelf', 66], ['n', 'lfljar', 112, { var: .5 }], ['c', 'lfltable', [118, 66], { var: .1 }], ['n', 'lflbask', 22, { var: .6 }]]);
C.fit('fd.bed', [['n', 'lflbed', 104, { var: .2 }]]); C.fit('fd.kids', [['n', 'lflbed', 26, { var: .1 }]]);
C.fit('fe.main', [['n', 'lflshelf', 116], ['c', 'lfltable', [84, 88], { var: .5 }], ['c', 'lflstool', [84, 122], { slide: 12 }], ['e', 'lflchest', 40], ['w', 'lflbask', 160, { var: .45 }], ['e', 'lfljar', 172, { var: .4 }]]);
C.fit('fe.bed', [['s', 'lflbed', 28, { var: .4, gap: 3 }], ['n', 'lflrolls', 40, { var: .4 }], ['e', 'lfllant', 130, { var: .1 }]]);
C.fit('ff.main', [['e', 'lflbed', 40, { var: .3 }], ['n', 'lflshelf', 124], ['w', 'lfljar', 40, { var: .8 }], ['c', 'lfltable', [84, 86], { var: .1 }], ['n', 'lflchest', 30], ['s', 'lflbask', 168, { var: .75 }], ['c', 'lflplait', [172, 120], { on: 1 }]]);
C.fit('shop.shop', [['w', 'lflwares', 44], ['w', 'lflwares', 140], ['n', 'lflwares', 166], ['c', 'lflcount', [128, 104], { var: .1 }], ['s', 'lflsacks', 24, { var: .2 }], ['e', 'lflsacks', 124, { var: .8 }]]);
C.fit('shop.back', [['n', 'lflsacks', 24, { var: .8 }], ['e', 'crate', 40], ['s', 'lflbask', 22, { var: .3 }], ['w', 'barrel', 150], ['w', 'crate', 124]]);
C.fit('cl.ward', [['w', 'lflcot', 40], ['w', 'lflcot', 128], ['n', 'lflmedi', 62], ['n', 'lfltable', 168, { var: .8 }], ['s', 'lflstool', 104]]);
C.fit('sc.class', [['w', 'lflboard', 102, { text: 'TODAY: RUNNING|TOMORROW:|ALSO RUNNING' }], ['c', 'lfldesk', [92, 62], { rot: 90 }], ['c', 'lfldesk', [92, 142], { rot: 90 }], ['c', 'lfldesk', [158, 62], { rot: 90 }], ['c', 'lfldesk', [158, 142], { rot: 90 }]]);
C.fit('sc.store', [['n', 'lflwares', 60], ['s', 'lflchest', 44], ['e', 'lflrolls', 40, { var: .2 }], ['w', 'lflbask', 160, { var: .02 }]]);
C.fit('vw.watch', [['n', 'lflseis', 104], ['e', 'bunk', 40], ['w', 'lflmedi', 28], ['s', 'lfltable', 40, { var: .8 }], ['s', 'lflstool', 160], ['w', 'lfllant', 128, { var: .1 }]]);

// ================= the jetty, the boat =================
C.zone('je');
const JX = { w: 2140, e: 2480, y: 3580 };
C.area('lfldeck', JX.w, 3300, 86, 366, { id: 'deck-w', options: { k: 'jetty', v: 1 } }); C.area('lfldeck', JX.e, 3246, 86, 420, { id: 'deck-e', options: { k: 'jetty', v: 1 } }); C.area('lfldeck', JX.w + 86, JX.y, JX.e - JX.w - 86, 86, { id: 'deck-s', options: { k: 'jetty', v: 0 } });
props([['prttrawl', 2352, 3532, { text: 'SOLE SURVIVOR', color: '#8a3a2e' }], ['lflpile', 2144, 3420, { var: .8 }], ['lflpile', 2222, 3510], ['lflpile', 2144, 3576, { var: .8 }], ['lflpile', 2144, 3660], ['lflpile', 2270, 3660], ['lflpile', 2440, 3660], ['lflpile', 2562, 3660], ['lflpile', 2562, 3540, { var: .8 }], ['lflpile', 2484, 3470], ['lflpile', 2562, 3400], ['lflpile', 2484, 3340],
  ['lfltorch', 2150, 3316], ['lfltorch', 2556, 3262], ['lfllant', 2230, 3590, { var: .1 }], ['lfllant', 2470, 3594, { var: .1 }], ['prtcoil', 2540, 3634, { var: .2 }], ['crate', 2176, 3640], ['suitcase', 2204, 3622, { rot: 20 }], ['lflcanoe', 2690, 3420, { rot: 12, var: .8, color: '#2f5a5a' }], ['prtskiff', 2064, 3450, { rot: 80, var: .2 }]]);

// ================= the beach =================
C.zone('be');
const palms = L => { for (const [x, y, r, v] of L) C.prop('lflpalm', x, y, { rot: r ? 180 : 0, var: v == null ? +rnd('pv', x, y).toFixed(2) : v }); };
palms([[70, 3070, 0], [196, 3010, 1], [336, 3098, 0], [250, 2900, 1], [690, 2950, 1], [840, 3110, 0], [806, 2930, 0], [1040, 3040, 1], [1200, 3080, 0], [1386, 3062, 1], [1470, 3130, 0], [1716, 3080, 0], [1800, 3150, 1], [1960, 3140, 0], [2110, 3190, 1], [2440, 3150, 0], [2640, 3170, 1], [2980, 3060, 0], [3040, 2990, 1], [3110, 2890, 0], [3096, 2690, 1], [3190, 2600, 0], [3140, 2440, 1], [3230, 2330, 0], [3340, 2170, 0], [3300, 2060, 1], [3480, 2080, 0], [3560, 1960, 1]]);
props([['lflsign', 2060, 3236, { text: 'LANDFALL|VISITORS: SIGN IN|RUNNERS: KEEP LEFT', color: '#3f7a74' }], ['lflnotice', 2320, 3190, { text: 'LANDING FORM|1 NAME|2 PURPOSE|3 PULSE Y/N' }], ['lflarrow', 2170, 3140, { text: '<VILLAGE|>SHOP|<VOLCANO' }],
  ['lflcanoe', 1560, 3230, { rot: 80, var: .3, color: '#a5742f' }], ['lflcanoe', 1680, 3246, { rot: 96, var: .8, color: '#8a4a2c' }], ['lflcanoe', 1010, 3170, { rot: 74, var: .2, color: '#3a3230' }], ['lflnets', 1180, 3170, {}], ['lflnets', 1330, 3150, {}], ['lflfish', 1290, 3226, {}], ['lflfish', 890, 3200, {}], ['lflbask', 1216, 3244, { var: .02 }], ['lflbarrow', 1830, 3230, { rot: 170 }],
  ['prtone', 1390, 3324, { var: .84, rot: 9, color: '#2f6f73' }], ['lfldrift', 470, 3216, { var: .2 }], ['lfldrift', 1130, 3270, { var: .5, rot: 20 }], ['lfldrift', 1900, 3300, { var: .9, rot: 350 }], ['lfldrift', 2730, 3170, { var: .2, rot: 340 }], ['lfldrift', 3140, 2900, { var: .5, rot: 300 }], ['lfldrift', 3250, 2480, { var: .9, rot: 80 }], ['lfldrift', 3480, 2150, { var: .2, rot: 330 }], ['lflfloats', 560, 3262], ['lflfloats', 2010, 3290], ['lflfloats', 3040, 3040],
  // the visitors' corner
  ['lflsign', 330, 3010, { text: "VISITORS' BEACH|NO LIFEGUARD|HE IS ONE OF THEM", color: '#3a4f78' }], ['lflshade', 250, 3150], ['lflloung', 214, 3170, { rot: 180 }], ['lflloung', 290, 3172, { rot: 180 }], ['lflshade', 120, 3180], ['lflloung', 86, 3200, { rot: 180 }], ['cooler', 172, 3176], ['lflrock', 70, 3292, { var: .9 }], ['lflrock', 150, 3324, { var: .6 }], ['lflrock', 300, 3340, { var: .8 }], ['lflrock', 28, 3230, { var: .5 }], ['lflrock', 396, 3322, { var: .3 }],
  ['hammock', 480, 3040, { rot: 0 }], ['hammock', 480, 3100, { rot: 0 }], ['lfljar', 590, 3024, { var: .8 }], ['lfltorch', 392, 3166], ['lfltorch', 660, 3166],
  // the north-east shore: campers who did not check out
  ['dtent', 3290, 2700, { var: .3 }], ['dtent', 3310, 2560, { var: .7 }], ['campring', 3250, 2636], ['cooler', 3300, 2620], ['fchair', 3196, 2690, { rot: 60 }], ['lflsign', 3120, 2560, { text: 'CAMPING|CHECK-OUT WAS 11 AM', color: '#5a6a34' }], ['prtskiff', 3400, 2330, { rot: 250, var: .2 }]]);
C.fx('prtgulls', 700, 3300); C.fx('prtgulls', 2350, 3450); C.fx('prtgulls', 3400, 2500);
// tide pools between the rocks in the south-west
C.zone('tp'); put('lflpool', oval(206, 3296, 56, 26, 9, 'tp1'), { id: 'tide1', options: { k: 'tide' } }); put('lflpool', oval(110, 3254, 40, 20, 8, 'tp2'), { id: 'tide2', options: { k: 'tide' } });
// ---------- the canoe house, the slip ----------
C.zone('cy');
props([['lflvoyage', 2730, 2968], ['lflshav', 2690, 2974], ['lflshav', 2800, 2966, { rot: 180 }], ['lflwood', 2562, 2966, { rot: 90 }], ['lfltools', 2560, 3030, { rot: 270 }], ['lflcanoe', 3010, 2836, { rot: 20, var: .3, color: '#2f5a5a' }], ['lflarrow', 2500, 3130, { text: 'CANOE HOUSE|>BEACH' }], ['lflsign', 2960, 3010, { text: 'CANOE HIRE|BACK BY SUNDOWN|OR KEEP PADDLING', color: '#6b4a2c' }], ['lflnets', 2790, 3130, {}]]);

// ================= the village =================
C.zone('vi');
const torch = L => { for (const [x, y] of L) C.prop('lfltorch', x, y, {}); };
torch([[1700, 2470], [2206, 2470], [1706, 2800], [2256, 2770], [1880, 2090], [2030, 2090], [2360, 2130], [2376, 2560], [1064, 2676], [1396, 2700], [2056, 3050], [2410, 3050], [2766, 2620], [3000, 2760], [1520, 2110], [1320, 2390], [830, 2650], [740, 2730], [2760, 2100], [3010, 2110]]);
props([['lflnotice', 1770, 2466, { text: 'NOTICES|LUNCH MOVED|TO NEXT ISLAND|TAKE PLATES' }], ['lflbench', 1700, 2560, { rot: 90 }], ['lflbench', 1690, 2690, { rot: 90 }], ['lflbench', 2240, 2700, { rot: 90 }], ['lflbench', 2120, 2456], ['lflbread', 2170, 2560, { var: .3 }], ['lfljar', 1640, 2560, { var: .5 }],
  // kitchens
  ['lfloven', 1500, 2590, { var: .2 }], ['lflprep', 1576, 2548], ['lflcook', 1590, 2630], ['lflwood', 1486, 2652], ['lfloven', 2540, 2470, { var: .8 }], ['lflprep', 2620, 2444], ['lflcook', 2626, 2516], ['lflbask', 2500, 2520, { var: .45 }],
  // yards
  ['lflline', 1250, 2330, {}], ['lflline', 1010, 2960, { rot: 90 }], ['lflline', 2880, 2700, {}], ['lflstore', 1430, 2300], ['lflstore', 2740, 2280], ['lflstore', 1380, 3020], ['lfltank', 2430, 2870], ['lfltank', 368, 2470], ['lflbell', 800, 2560], ['lflbarrow', 1040, 2560, { rot: 90 }], ['lfltools', 1060, 2440], ['lflhusk', 2920, 2720], ['lflbench', 1290, 2636], ['lfljar', 1346, 2646, { var: .1 }], ['lflbask', 1160, 2640, { var: .45 }], ['lfljar', 2380, 2350, { var: .8 }], ['lflbask', 2570, 2348, { var: .3 }], ['lflbench', 2880, 2622], ['lflstool', 3026, 2612], ['lflbask', 2990, 2380, { var: .6 }], ['lflrolls', 2380, 2660, { rot: 90, var: .8 }],
  // the shop's veranda, the clinic's step
  ['lflsign', 2230, 3076, { text: 'TRADER|OPEN. PROBABLY.|NO CREDIT. NO BITING.', color: '#8a3f2c' }], ['barrel', 2106, 3056], ['lflbench', 2300, 3052], ['lflsacks', 2374, 3064, { var: .2 }], ['icebox', 2204, 3054], ['lflsign', 1800, 2836, { text: 'CLINIC|BITES: BACK DOOR', color: '#3f7a74' }], ['lflbench', 1820, 3042],
  // the school's
  ['lflsign', 640, 2756, { text: 'SCHOOL|CLOSED FOR ONCE', color: '#5a6a34' }], ['tether', 830, 2470], ['lflbench', 426, 2744], ['lflcrow', 1180, 2150]]);
// ---------- in the community house: the farewell lunch, the dishes washed ----------
C.zone('hl');
props([['lfltable', 1720, 2196, { var: .1 }], ['lfltable', 1960, 2196, { var: .5 }], ['lfltable', 2200, 2196, { var: .1 }], ['lfltable', 1840, 2336, { var: .8 }], ['lfltable', 2080, 2336, { var: .1 }], ['lflrolls', 1640, 2336, { rot: 90, var: .8 }], ['lflrolls', 2284, 2336, { rot: 90, var: .4 }], ['lflbask', 1640, 2190, { var: .9 }], ['lfljar', 2280, 2180, { var: .5 }], ['lflstool', 1720, 2230], ['lflstool', 1960, 2230], ['lflstool', 2200, 2230], ['lfllant', 1840, 2170, { var: .1 }], ['lfllant', 2080, 2170, { var: .1 }], ['lflsign', 1770, 2440, { text: 'FAREWELL LUNCH|DISHES ARE WASHED', color: '#6b4a2c' }]]);

// ================= gardens =================
C.zone('ga');
const bed = (P, k, q = {}) => put('lflbed', P, { options: { k }, ...q }), box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], wob = (P, sd, a = 7) => P.map(([x, y], i) => [R0(x + (rnd('wo', sd, i) - .5) * a * 2), R0(y + (rnd('wp', sd, i) - .5) * a * 2)]);
const pond = (P, n) => put('lflpool', P, { id: 'taro' + n, options: { k: 'taro' } });
[[[330, 1800], [560, 1790], [566, 1884], [330, 1904]], [[604, 1786], [830, 1800], [838, 1886], [612, 1886]], [[320, 1948], [560, 1930], [572, 2022], [320, 2042]], [[614, 1928], [868, 1932], [888, 2020], [618, 2024]], [[310, 2088], [558, 2068], [568, 2172], [320, 2192]], [[608, 2068], [890, 2068], [896, 2166], [612, 2176]], [[334, 2240], [566, 2220], [576, 2326], [350, 2336]], [[616, 2220], [876, 2210], [846, 2310], [622, 2326]]].forEach((P, i) => pond(P, i + 1));
bed(wob([[1060, 1826], [1262, 1834], [1252, 2010], [1056, 2020]], 'sp'), 'sweet'); bed(wob([[1056, 2076], [1290, 2066], [1296, 2236], [1066, 2244]], 'pa'), 'pine'); bed(wob([[1500, 1900], [1680, 1900], [1690, 2050], [1500, 2060]], 'vg'), 'veg'); bed(wob([[2210, 1930], [2360, 1940], [2350, 2050], [2210, 2050]], 'sq'), 'sweet'); bed(wob([[620, 2420], [860, 2410], [850, 2470], [630, 2480]], 'sg'), 'veg');
// flowers along the houses' walls
for (const [x0, y0, x1, y1] of [[1100, 2622, 1160, 2660], [1700, 2520, 1720, 2540], [2420, 2360, 2560, 2392], [2720, 2660, 2756, 2780], [1450, 3040, 1600, 3070], [1000, 2820, 1040, 2930], [760, 2600, 786, 2720], [2830, 2350, 3060, 2374], [2060, 2806, 2120, 2828]]) if (x1 - x0 > 30) bed(box(x0, y0, x1, y1), 'flow');
props([['lflbanana', 1350, 1870], ['lflbanana', 1410, 1950], ['lflbanana', 1340, 2000], ['lflbanana', 1430, 2060], ['lflbanana', 1390, 2140], ['lflbread', 1480, 2170, { var: .2 }], ['lflbread', 2440, 1960, { var: .5 }], ['lflbread', 1060, 1740, { var: .8 }], ['lflbread', 2960, 2300, { var: .1 }], ['lflbread', 420, 2420, { var: .6 }], ['lflbanana', 2740, 2820], ['lflbanana', 1360, 2850], ['lflbanana', 940, 2790], ['lflbanana', 360, 2760], ['lflpandan', 1760, 1960], ['lflpandan', 3060, 2260], ['lflpandan', 880, 2990],
  ['lflcrow', 440, 1846], ['lflcrow', 2280, 1986], ['lflhusk', 2900, 2000], ['lflcopra', 2870, 2220], ['lflcopra', 2976, 2170], ['lflcoop', 2560, 1950], ['lflcoop', 2660, 1940], ['lfltrough', 2540, 2010, { var: .2 }], ['lflsign', 2620, 2040, { text: 'PIGS LEFT FIRST|SMART PIGS', color: '#5a6a34' }], ['lfltools', 1000, 2020, { rot: 270 }], ['lflbarrow', 1330, 2250, {}], ['lflbask', 1110, 2320, { var: .45 }], ['lflbench', 1150, 2350], ['lflsign', 480, 1760, { text: 'TARO|NO DIVING', color: '#3f7a74' }]]);
palms([[220, 2360, 0], [260, 2520, 1], [200, 2680, 0], [300, 2810, 1], [180, 2200, 0], [3080, 2380, 1], [2740, 2700, 0], [1880, 1950, 1], [2140, 1960, 0], [740, 2860, 1]]);

// ================= bridges =================
C.zone('br');
const bridge = (x, y, w, h, k, v, rail) => { C.area('lfldeck', x - w / 2, y - h / 2, w, h, { options: { k, v } }); if (rail) for (const e of v ? [x - w / 2 + 3, x + w / 2 - 3] : [y - h / 2 + 3, y + h / 2 - 1]) put('lflrope', v ? [[e, y - h / 2], [e, y + h / 2]] : [[x - w / 2, e], [x + w / 2, e]], {}); };
bridge(746, 1430, 130, 84, 'log', 0); bridge(845, 906, 150, 88, 'rope', 0, 1); bridge(944, 2690, 124, 84, 'log', 0); bridge(968, 2334, 124, 80, 'log', 0); bridge(740, 3150, 130, 80, 'log', 0); bridge(960, 2030, 116, 72, 'log', 0);

// ================= the forest's clearings, the mountain's foot =================
C.zone('fo');
props([['lflfig', 1150, 1452, { var: .3 }], ['lfllog', 3040, 1392, { rot: 8 }], ['lfllog', 480, 1240, { rot: 70 }], ['lfllog', 2240, 1546, { rot: 350 }], ['lflarrow', 1910, 1846, { text: '<VOLCANO|1 HOUR|NO REFUNDS' }], ['lflarrow', 2140, 1420, { text: '<FALLS|>HOT SPRINGS|<VOLCANO' }], ['lflarrow', 680, 1500, { text: '<FALLS|>FIG' }], ['lflarrow', 3180, 1440, { text: '<SPRINGS|>LAVA (OLD)' }], ['dtent', 2160, 1510, { var: .7 }], ['craftbench', 1990, 1420], ['lfltorch', 1890, 1450], ['lfltorch', 2210, 1450], ['lfltorch', 1010, 1390], ['lfltorch', 1290, 1420], ['lfltorch', 2960, 1430], ['lfltorch', 3140, 1500], ['lfllant', 640, 1350, { var: .9 }], ['lfllant', 2090, 1180, { var: .9 }], ['lfllant', 3250, 1180, { var: .9 }], ['lfllant', 1960, 1700, { var: .9 }], ['lfllant', 3130, 1740, { var: .9 }], ['lfllant', 540, 1060, { var: .9 }], ['lfllant', 1240, 900, { var: .9 }],
  ['lflrock', 520, 620, { var: .8, color: '#6b6a5a' }], ['lflrock', 880, 640, { var: .7, color: '#6b6a5a' }], ['lflrock', 560, 760, { var: .4, color: '#6b6a5a' }], ['lflrock', 830, 760, { var: .3, color: '#6b6a5a' }], ['lflsign', 920, 760, { text: 'FALLS|SWIM AT OWN RISK|SOMETHING DOES', color: '#3f7a74' }],
  // on the black field
  ['lflsign', 1900, 900, { text: 'LAVA|IT IS ALWAYS LAVA', color: '#8a3f2c' }], ['lflsign', 2300, 880, { text: 'DO NOT FEED|THE VOLCANO', color: '#8a3f2c' }], ['lflwmast', 2880, 760], ['lflcam', 2600, 660], ['lflcam', 2560, 920], ['craftbench', 2500, 830], ['lfltorch', 2620, 930], ['lfltorch', 1560, 980], ['lfltorch', 2140, 1000],
  ['lflrock', 1340, 660, { var: .8 }], ['lflrock', 1520, 700, { var: .4 }], ['lflrock', 1700, 760, { var: .6 }], ['lflrock', 1420, 880, { var: .5 }], ['lflrock', 2440, 640, { var: .7 }], ['lflrock', 1660, 620, { var: .9 }], ['lflrock', 2330, 700, { var: .3 }], ['lflrock', 1800, 1000, { var: .4 }], ['lflrock', 1420, 1300, { var: .7 }], ['lflrock', 1540, 1560, { var: .5 }], ['lflrock', 2620, 1380, { var: .6 }], ['lflrock', 2790, 1700, { var: .8 }], ['lflrock', 3640, 1000, { var: .7 }], ['lflrock', 3790, 1340, { var: .5 }], ['lflrock', 3600, 1640, { var: .8 }],
  // the hot springs
  ['lflsign', 3230, 860, { text: 'HOT SPRINGS|WARM|SOUP', color: '#3a4f78' }], ['lflbench', 3210, 700], ['lfljar', 3168, 660, { var: .5 }], ['lflbask', 3240, 652, { var: .02 }], ['lflline', 3400, 640, {}], ['lflrock', 3600, 640, { var: .8, color: '#c9bda2' }], ['lflrock', 3640, 800, { var: .5, color: '#c9bda2' }], ['lflrock', 3300, 900, { var: .4, color: '#c9bda2' }]]);
C.zone('hs'); for (const [n, x, y, a, b] of [[1, 3340, 770, 62, 38], [2, 3500, 730, 76, 46], [3, 3440, 870, 56, 34]]) { put('lflpool', oval(x, y, a, b, 9, 'hot' + n), { id: 'hot' + n, options: { k: 'hot' } }); C.fx('lflvent', x, y, { options: { k: 'spring' } }); }
C.zone('cb'); C.prop('craftbench', 2280, 3130);

// ================= where they come from =================
SPAWN.push([1240, 800], [1700, 640], [2440, 560], [2900, 860], [620, 900], [470, 1160], [1060, 1420], [1500, 1300], [2060, 1260], [2700, 1420], [3300, 1300], [3640, 1220], [3560, 860], [3100, 1720], [3560, 1840], [1980, 1780], [700, 1740], [230, 1960], [180, 2480], [1240, 1780], [2540, 1880], [3080, 2160], [3560, 2230], [3330, 2600], [3180, 3060], [420, 3420], [1000, 3390], [1500, 3440], [560, 2880], [2780, 1960], [1420, 2220]);

// ================= the thick parts of the forest =================
C.zone('ju');
const JUN = {
  west: [[-60, 640], [170, 650], [320, 720], [400, 860], [380, 1080], [410, 1290], [460, 1440], [540, 1590], [580, 1700], [430, 1740], [270, 1750], [170, 1850], [130, 2100], [150, 2460], [120, 2800], [60, 2960], [-60, 2980]],
  bank: [[594, 1030], [690, 970], [748, 1010], [740, 1160], [668, 1270], [664, 1340], [606, 1344], [566, 1200]],
  figw: [[930, 1010], [1120, 1034], [1300, 1030], [1364, 1140], [1348, 1290], [1370, 1390], [1210, 1340], [1080, 1310], [960, 1350], [880, 1346], [916, 1180]],
  mida: [[1640, 1104], [1800, 1090], [1950, 1100], [1916, 1250], [1950, 1376], [1800, 1350], [1640, 1400], [1592, 1300], [1574, 1190]],
  midb: [[2160, 1080], [2330, 1100], [2520, 1120], [2606, 1250], [2570, 1410], [2400, 1366], [2210, 1390], [2120, 1376], [2096, 1270]],
  spra: [[2850, 1000], [3040, 960], [3230, 960], [3236, 1110], [3180, 1280], [3170, 1400], [2980, 1364], [2830, 1410], [2790, 1300], [2826, 1140]],
  sprb: [[3420, 1010], [3540, 1010], [3620, 1110], [3590, 1270], [3540, 1390], [3400, 1410], [3334, 1396], [3372, 1200]],
  farmn: [[870, 1530], [1010, 1534], [1180, 1590], [1350, 1570], [1340, 1680], [1340, 1770], [1200, 1744], [1050, 1766], [960, 1700], [900, 1630]],
  halla: [[1600, 1590], [1760, 1530], [1950, 1580], [1896, 1700], [1900, 1810], [1760, 1840], [1620, 1810], [1530, 1740], [1560, 1660]],
  hallb: [[2150, 1580], [2330, 1540], [2560, 1610], [2640, 1740], [2636, 1840], [2430, 1860], [2200, 1850], [2084, 1790], [2070, 1700]],
  cope: [[2800, 1590], [2940, 1556], [2980, 1680], [3010, 1830], [3010, 1920], [2940, 1960], [2870, 1930], [2866, 1800], [2830, 1690]],
  east: [[3170, 1580], [3300, 1580], [3520, 1590], [3530, 1700], [3500, 1770], [3330, 1830], [3210, 1890], [3190, 1760]],
  nwf: [[940, 560], [1060, 600], [1130, 660], [1140, 790], [1160, 850], [1060, 838], [960, 800], [920, 700]],
  nef: [[2960, 590], [3090, 560], [3080, 680], [3090, 790], [3000, 800], [2960, 720]],
  far: [[3960, 560], [4156, 560], [4156, 1960], [4010, 1930], [3930, 1760], [3920, 1540], [3970, 1300], [4010, 1040], [3970, 800], [3930, 640]]
};
for (const k in JUN) put('lfljungle', JUN[k], { id: 'j-' + k, options: { d: 1 } });
put('lfllava', LAVA, { id: 'lava', width: 74 });
put('lflcauldron', oval(2075, 628, 176, 104, 12, 'cauldron'), { id: 'cauldron' });

C.zone('fx');
C.fx('lflfall', FALL.x, FALL.y, { options: { w: FALL.w } });
for (const [x, y, k] of [[1330, 760, 'steam'], [1760, 900, 'steam'], [2560, 720, 'steam'], [2420, 980, 'steam'], [1460, 1150, 'steam'], [2700, 1290, 'steam'], [3700, 1200, 'steam'], [3650, 1560, 'steam'], [3940, 2010, 'sea']]) C.fx('lflvent', x, y, { options: { k } });
// a ragged oval of n points
function oval(x, y, a, b, n, sd) { return Array.from({ length: n }, (_, i) => { const t = i / n * 2 * Math.PI, k = .93 + rnd('ov', sd, i) * .16; return [R0(x + Math.cos(t) * a * k), R0(y + Math.sin(t) * b * k)]; }); }
// ================= the finished file =================
const map = C.done(); map.zombieSpawns = { points: SPAWN.map(([x, y], i) => ({ id: 'sp' + (i + 1), x, y })) };
if (arg('plan')) plan(path.resolve(arg('plan')), +(arg('scale') || .3));
for (const n of C.notes) console.log('note: ' + n);
if (A.includes('--check')) for (const n of C.check()) console.log('check: ' + n);
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(map)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('beach.json: nothing to do'); else if (A.includes('--dry')) console.log('beach.json: would change'); else { fs.writeFileSync(FILE, t); console.log('beach.json: written, ' + Object.keys(C.M).map(k => C.M[k].length + ' ' + k).join(', ')); } }
function plan(out, k) {
  const S = new Sheet(W, H, k, '#5f7f45'), G = { leaf: '#3a4a2e', lawn: '#6f8f4a', black: '#33302f', ash: '#6d655c', moss: '#4d6a38', earth: '#7a6040', sand: '#e6d8b0', blacksand: '#4a4644', green: '#b9ad78', shell: '#efe6cc', soil: '#6a4a30' };
  for (const p of C.M.paths.slice().sort((a, b) => a.order - b.order)) { const cl = /land|sea|mount|jungle|pool|cauldron|taro|bed/.test(p.kind), P = p.sharp ? p.points : smooth(p.points, cl), o = p.options || {};
    if (p.kind == 'lflland') S.poly(P, G[o.s] || '#ff00ff'); else if (p.kind == 'lflway') S.line(P, p.width, G[o.s] || '#ff00ff'); else if (p.kind == 'lflsea') S.poly(P, '#3f9a9c'); else if (p.kind == 'lflmount') S.poly(P, '#574a44'); else if (p.kind == 'lfljungle') S.poly(P, '#1f3a22');
    else if (p.kind == 'lflstream') S.line(P, p.width, '#5fb0b8'); else if (p.kind == 'lflpool') S.poly(P, '#5fb0b8'); else if (p.kind == 'lfllava') S.line(P, p.width, '#f07020'); else if (p.kind == 'lflcauldron') S.poly(P, '#f07020'); else if (p.kind == 'lfltaro') S.poly(P, '#5a9a7a'); else if (p.kind == 'lflbed') S.poly(P, '#8a5a3a'); else S.line(P, 8, '#c8b8a0'); }
  for (const a of C.M.areas) if (a.kind == 'floor') S.rect(a.x, a.y, a.w, a.h, '#a08058'); else if (/deck|plat/.test(a.kind)) S.rect(a.x, a.y, a.w, a.h, '#c8a878', .8);
  for (const w of C.M.walls) S.rect(w.x, w.y, w.w, w.h, /door/.test(w.style) ? '#ffd070' : '#2a1a10');
  for (const p of C.M.props) S.disc(p.x, p.y, 9, '#c04040', .8); for (const [x, y] of SPAWN) S.disc(x, y, 16, '#ff2020');
  for (let x = 0; x < W; x += 500) S.text(x + 40, 20, String(x), 1, '#ffffff'); for (let y = 500; y < H; y += 500) S.text(50, y, String(y), 1, '#ffffff'); S.disc(2352, 3626, 26, '#ffffff'); S.save(out); console.log('plan: ' + out);
}
module.exports = { C, COAST, FOOT, STREAM };
