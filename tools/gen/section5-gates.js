// tools/gen/section5-gates.js — Pearly Gates (map 5, the Island's last: the final battle), the whole map file, written from the layout below (the owner, Dec 24, 2026: "we start the final battle by
// coming out of a long under ground road to find we are in a seemingly perfect neighborhood of bigger wealthy house with the outskirts on one side still having some being constructed … the
// neighborhood will feel weirdly empty like it is waiting for someone or group of people who have not arrived"). In the north the foot of the volcano with the mouth of the tunnel; an avenue down to the round
// plaza with a statue nobody has unveiled yet; a loop of lanes round it with seven big houses; the building site along the whole east side; in the south the white wall and the gates the place is named after.
//   node tools/build.js && node tools/gen/section5-gates.js [--check] [--plan out.png] [--dry]      writes src/maps/gates.json (a second run: "nothing to do")
//   then: node tools/build.js && node tools/check-map.js src/maps/gates.json
// The models and painters: src/js/world/s5-gates.js and its further parts.
'use strict';
const fs = require('fs'), path = require('path'), { city } = require('../lib/city-gen'), { Sheet, smooth } = require('../map-plan');
const FILE = path.join(__dirname, '../../src/maps/gates.json'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const LAYERS = [['terrain', 'Terrain', 'tiles'], ['roads', 'Roads & paths', 'tiles'], ['ground', 'Ground detail'], ['buildings', 'Buildings'], ['walls', 'Walls & collision'], ['env', 'Environmental props'], ['interior', 'Interior props'], ['vehicles', 'Vehicles'], ['effects', 'Effects & lights'], ['spawns', 'Zombie spawns'], ['features', 'Special features']].map(([id, name, kind = 'objects']) => ({ id, name, kind }));
const TW = 128, TH_ = 108, W = TW * 32, H = TH_ * 32;
const C = city({
  id: 'builtin-gates', name: 'Pearly Gates', width: TW, height: TH_, ground: 'gtslawn', lighting: { time: 'paradise', amount: 0.6 }, layers: LAYERS, created: '2026-12-24T22:00:00.000Z', updated: '2026-12-24T22:00:00.000Z',
  description: 'A gated community on the far side of the volcano. Seven perfect houses, lawns nobody ever walked on, tables laid, sprinklers running, name plates that say RESERVED. One side is still a building site where every tool lies where it was dropped. It has been waiting for somebody, and it is not the SOLE SURVIVOR.',
  playerStart: { x: 2048, y: 660 }, zombieSpawns: { points: [] }
});
const SPAWN = [], { rnd } = C, R0 = Math.round;
let ORD = 0; const put = (kind, P, q = {}) => C.path(kind, P, { sharp: true, order: ++ORD, ...q });
const ground = (P, s, b = 'kerb', q = {}) => put('gtsground', P, { options: { s, b, ...(q.e ? { e: q.e } : {}) }, ...(q.id ? { id: q.id } : {}) }), box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const V = (v, q = {}) => ({ var: v, ...q });
const props = L => { for (const [k, x, y, q] of L) C.prop(k, x, y, q || {}); };
const circle = (x, y, r, n = 48, a0 = 0) => Array.from({ length: n + 1 }, (_, i) => [R0(x + Math.cos(a0 + i / n * 2 * Math.PI) * r), R0(y + Math.sin(a0 + i / n * 2 * Math.PI) * r)]);

// ================= where everything lies =================
const MID = [2048, 1850], RING = 520, LN = { n: 1330, s: 2370, w: 900, e: 3130 };   // the plaza's middle; the ring road; the loop of lanes round it
// where the mountain begins: nobody gets north of this line
const FOOT = [[-60, 500], [180, 512], [420, 486], [660, 500], [900, 520], [1150, 498], [1400, 510], [1640, 524], [1840, 540], [1930, 548], [2166, 548], [2260, 540], [2460, 520], [2700, 500], [2950, 516], [3200, 496], [3450, 512], [3700, 498], [3900, 516], [4156, 504]];
C.zone('hi'); put('lflmount', [[-60, -60], [W + 60, -60]].concat(FOOT.slice().reverse()), { id: 'mount' });

// ================= streets =================
C.zone('st');
const ST = { s: 'dark', walkColor: '#d6d0c2' };
C.street('ring', Array.from({ length: 51 }, (_, i) => { const a = (i - 1) / 48 * 2 * Math.PI; return [R0(MID[0] + Math.cos(a) * RING), R0(MID[1] + Math.sin(a) * RING)]; }), { w: 116, walk: 34, rank: 2, cl: 'none', ...ST });   // (it begins and ends in the east, where no street meets it; the ends lie over each other)
C.street('ave', [[2048, 540], [2048, 900], [2048, MID[1] - RING]], { w: 124, walk: 36, rank: 1, cl: 'none', ...ST });
C.street('gate', [[2048, MID[1] + RING], [2048, 2900], [2048, H + 40]], { w: 124, walk: 36, rank: 1, cl: 'none', ...ST });
// the loop: west and east halves, their ends in the ring road's shoulders
const loop = (sx, x) => { const k = q => R0(2048 + sx * q), far = Math.abs(x - 2048), half = [[k(368), MID[1] - 368], [k(452), MID[1] - 452], [k(560), LN.n + 14], [k(690), LN.n], [k(far - 170), LN.n], [k(far - 50), LN.n + 50], [x, LN.n + 170]]; return half.concat([[x, 1850]], half.slice().reverse().map(p => [p[0], 2 * MID[1] - p[1]])); };
C.street('west', loop(-1, LN.w), { w: 116, walk: 34, rank: 3, cl: 'none', ...ST }); C.street('east', loop(1, LN.e), { w: 116, walk: 34, rank: 3, cl: 'none', ...ST });
C.meet('ave', 'end', 'ring'); C.meet('gate', 'start', 'ring'); C.meet('west', 'start', 'ring'); C.meet('west', 'end', 'ring'); C.meet('east', 'start', 'ring'); C.meet('east', 'end', 'ring');
// the plaza
C.zone('pz'); put('gtsplaza', [MID, [MID[0] + 400, MID[1]]], { id: 'plaza' });

// ================= the houses =================
// openings of a house: [room, side, at, width, style, colour]
const DOOR = '#7a2f2a', LOOK = { marb: ['marble', '#ece7dd', '#d3ccc0'], oak: ['plank', '#b08a5c'], cream: ['carpet', '#c9bda2'], sky: ['carpet', '#8ea3b8'], tile: ['tile', '#e6e4de', '#cfcdc6'], terr: ['tile', '#c98a62', '#b87850'] };
const house = (id, k, b) => C.building(id, { style: 'siding', color: '#eceee8', inner: 'wall', looks: LOOK, ...b, roofs: (b.roofs || []).map(([x, y, w, h, o]) => [x, y, w, h, { v: 'manor', k, ...o }]) });
const win = (r, s, ...at) => at.map(a => [r, s, a, 56, 'window']);
// 1 Colonial, in the north-west: white boards, a balcony over the door
house('h1', 'col', { rooms: { living: [180, 690, 240, 210, 'oak'], hall: [420, 690, 140, 420, 'marb'], dining: [180, 900, 240, 210, 'darkwood'], kitchen: [560, 690, 200, 210, 'tile'], garage: [560, 900, 200, 210, 'concrete'] },
  open: [['living', 's', 170, 60, 'hole'], ['hall', 's', 70, 52, 'sdoor2', DOOR], ['hall', 'n', 70, 48, 'french'], ['living', 'e', 110, 60, 'hole'], ['dining', 'e', 110, 60, 'hole'], ['kitchen', 'w', 60, 50, 'hole'], ['garage', 'w', 60, 44, 'sdoor', '#e8e4da'], ['garage', 's', 100, 128, 'garage', '#f2efe6'], ['kitchen', 'e', 100, 48, 'french'], ...win('living', 'n', 70, 170), ...win('living', 'w', 100), ...win('dining', 'w', 100), ...win('dining', 's', 70, 170), ...win('kitchen', 'n', 100)],
  roofs: [[180, 690, 580, 420, { px: 313, pw: 150, pd: 74, pk: 'bal', dm: 3, ch: 2 }]] });
C.fit('h1.living', [['w', 'fplace', 40, { slide: 20 }], ['c', 'sofa3', [150, 96], { rot: 270, slide: 20 }], ['c', 'coffeetable', [104, 150], { rot: 90, slide: 40 }], ['n', 'bookshelf', 120], ['s', 'armch', 60], ['n', 'gtsurn', 218, V(.3, { gap: 4 })]]);
C.fit('h1.dining', [['c', 'gtstab', [118, 112], V(0)], ['n', 'dress_w', 60], ['w', 'gclock', 30]]);
C.fit('h1.hall', [['w', 'dress_w', 330], ['e', 'gtsurn', 100, V(.7, { gap: 4 })], ['e', 'bust', 360]]);
C.fit('h1.kitchen', [['n', 'kc_long', 44], ['n', 'kc_sink', 150], ['e', 'kfridge', 40], ['s', 'kc_range', 60], ['c', 'gtsktab', [96, 118], { slide: 20 }]]);
C.fit('h1.garage', [['w', 'gbench', 150], ['n', 'toolbox', 60], ['e', 'steelrack', 90, { slide: 40 }]]);
props([['gtscol', 427, 1176], ['gtscol', 453, 1176], ['gtscol', 533, 1176], ['gtscol', 559, 1176]]);
// 2 the palace: his own. Marble, gold, tall columns; a throne in the hall, the plan in the back room
house('h2', 'pal', { inner: 'wall', rooms: { salon: [1080, 650, 210, 230, 'marb'], dining: [1080, 880, 210, 220, 'darkwood'], hall: [1290, 650, 220, 450, 'marb'], library: [1510, 650, 210, 210, 'darkwood'], war: [1510, 860, 210, 240, 'marb'] },
  open: [['salon', 's', 160, 60, 'hole'], ['hall', 's', 110, 84, 'sdoor2', '#c79a3c'], ['hall', 'n', 30, 40, 'french'], ['salon', 'e', 130, 64, 'hole'], ['dining', 'e', 110, 64, 'hole'], ['library', 'w', 110, 60, 'hole'], ['war', 'w', 130, 64, 'hole'], ['war', 'e', 110, 48, 'french'], ['salon', 'w', 110, 48, 'french'], ...win('salon', 'n', 60, 150), ...win('dining', 'w', 110), ...win('dining', 's', 60, 150), ...win('library', 'n', 60, 150), ...win('library', 'e', 105), ...win('war', 's', 60, 150)],
  roofs: [[1080, 650, 640, 450, { px: 320, pw: 270, pd: 74, pk: 'ped', ch: 0, dm: 0 }]] });
C.fit('h2.hall', [['c', 'gtsthr2', [118, 52], { slide: 10 }], ['w', 'bust', 330], ['e', 'bust', 330], ['w', 'gtstopi', 400, V(.3)], ['e', 'gtstopi', 400, V(.3)], ['w', 'gtsurn', 80, V(.1, { gap: 4 })], ['e', 'gtsurn', 60, V(.1, { gap: 4 })]]);
C.area('rug', 1376, 760, 48, 300, { color: '#8e1f28', color2: '#c79a3c', options: { pat: 0, fringe: 0 } });
C.fit('h2.salon', [['n', 'piano', 105], ['c', 'sofa3', [70, 170], { rot: 270, slide: 20 }], ['c', 'coffeetable', [112, 172], { rot: 90, slide: 10 }], ['w', 'bust', 40], ['s', 'armch', 150]]);
C.fit('h2.dining', [['c', 'gtstab', [100, 118], V(.8)], ['n', 'fplace', 60, { slide: 40 }], ['n', 'gtsurn', 180, V(.5, { gap: 4 })]]);
C.fit('h2.library', [['e', 'bookshelf', 36], ['e', 'bookshelf', 170], ['s', 'bookshelf', 50], ['c', 'officedesk', [104, 92], { slide: 20 }], ['n', 'gclock', 105]]);
C.fit('h2.war', [['c', 'gtsdior', [104, 130], { slide: 20 }], ['n', 'gtsease', 90, { slide: 60 }], ['e', 'bust', 200], ['n', 'bust', 20]]);
props([['gtscol', 1282, 1166, V(.9, { text: 'gold' })], ['gtscol', 1350, 1166, V(.9, { text: 'gold' })], ['gtscol', 1450, 1166, V(.9, { text: 'gold' })], ['gtscol', 1518, 1166, V(.9, { text: 'gold' })]]);
// 3 Georgian brick, in the north-east
house('h3', 'geo', { rooms: { study: [2380, 660, 210, 200, 'darkwood'], hall: [2590, 660, 150, 440, 'marb'], living: [2740, 660, 280, 220, 'oak'], kitchen: [2740, 880, 280, 220, 'tile'], dining: [2380, 860, 210, 240, 'oak'] },
  open: [['living', 's', 34, 52, 'hole'], ['hall', 's', 75, 52, 'sdoor2', '#26405c'], ['hall', 'n', 75, 48, 'french'], ['study', 'e', 100, 50, 'hole'], ['dining', 'e', 120, 60, 'hole'], ['living', 'w', 120, 64, 'hole'], ['kitchen', 'w', 120, 60, 'hole'], ['kitchen', 'e', 110, 48, 'french'], ['dining', 'w', 60, 48, 'french'], ...win('study', 'n', 60, 150), ...win('study', 'w', 100), ...win('living', 'n', 80, 200), ...win('living', 'e', 110), ...win('kitchen', 's', 70, 210), ...win('dining', 's', 60, 150)],
  roofs: [[2380, 660, 640, 440, { px: 285, pw: 156, pd: 74, pk: 'bal', dm: 4, ch: 2 }]] });
C.fit('h3.study', [['c', 'officedesk', [100, 96], { slide: 20 }], ['w', 'bookshelf', 34, { slide: 30 }], ['w', 'bookshelf', 160, { slide: 30 }], ['s', 'armch', 60], ['s', 'gtsurn', 180, V(.6, { gap: 4 })]]);
C.fit('h3.hall', [['w', 'gclock', 30], ['e', 'dress_m', 330], ['w', 'gtsurn', 380, V(.4, { gap: 4 })], ['e', 'gtsurn', 60, V(.4, { gap: 4 })]]);
C.fit('h3.living', [['n', 'fplace', 140, { slide: 30 }], ['c', 'sofa3', [140, 150], { rot: 180, slide: 20 }], ['c', 'coffeetable', [140, 112], { slide: 16 }], ['c', 'armch', [60, 110], { rot: 270, slide: 20 }], ['c', 'armch', [222, 110], { rot: 90, slide: 20 }], ['e', 'piano', 180, { slide: 60 }]]);
C.fit('h3.kitchen', [['n', 'kc_long', 108], ['n', 'kc_range', 172], ['n', 'kc_sink', 214], ['n', 'kfridge', 260], ['c', 'gtsktab', [140, 130], { slide: 20 }]]);
C.fit('h3.dining', [['c', 'gtstab', [112, 130], V(.2)], ['n', 'dress_w', 120], ['w', 'gtsurn', 200, V(.4, { gap: 4 })]]);
props([['gtscol', 2597, 1166], ['gtscol', 2623, 1166], ['gtscol', 2707, 1166], ['gtscol', 2733, 1166]]);
// 4 Tuscan, in the west: an L round a patio
house('h4', 'tus', { rooms: { living: [170, 1580, 260, 280, 'terr'], hall: [430, 1580, 130, 280, 'terr'], kitchen: [560, 1580, 160, 280, 'tile'], bed: [170, 1860, 260, 240, 'cream'] },
  open: [['kitchen', 'e', 150, 52, 'sdoor2', '#5b3a24'], ['kitchen', 'w', 150, 56, 'hole'], ['living', 'e', 150, 64, 'hole'], ['hall', 's', 65, 60, 'french'], ['hall', 'n', 65, 48, 'french'], ['bed', 'n', 130, 52, 'hole'], ['bed', 'e', 130, 52, 'french'], ...win('living', 'n', 70, 190), ...win('living', 'w', 90, 200), ...win('kitchen', 'n', 80), ...win('kitchen', 's', 80), ...win('bed', 'w', 120), ...win('bed', 's', 70, 190)],
  roofs: [[170, 1580, 550, 280, { dm: 0, ch: 1 }], [170, 1860, 260, 240, { dm: 0, ch: 1 }]] });
C.fit('h4.living', [['w', 'fplace', 146, { slide: 20 }], ['c', 'sofa3', [150, 100], { slide: 20 }], ['c', 'coffeetable', [150, 142], { slide: 16 }], ['c', 'armch', [150, 196], { rot: 180, slide: 20 }], ['n', 'gtsurn', 130, V(.5, { gap: 4 })], ['s', 'bookshelf', 40]]);
C.fit('h4.hall', [['n', 'gtstopi', 20, V(.1)], ['w', 'dress_w', 50], ['e', 'bust', 60]]);
C.fit('h4.kitchen', [['n', 'kc_long', 40, { slide: 30 }], ['e', 'kc_sink', 60], ['s', 'kc_range', 30], ['s', 'kfridge', 130, { slide: 20 }], ['c', 'gtsktab', [76, 196], { slide: 20 }]]);
C.fit('h4.bed', [['s', 'mbed', 130, { rot: 0, slide: 40 }], ['w', 'wardrobe', 40], ['w', 'dress_m', 200], ['n', 'armch', 220]]);
// 5 a house by the sea without a sea, in the south-west: grey shingles, a deck, a pool
house('h5', 'ham', { rooms: { garage: [170, 2600, 200, 210, 'concrete'], bed: [170, 2810, 200, 230, 'sky'], living: [370, 2600, 230, 440, 'oak'], kitchen: [600, 2600, 170, 220, 'tile'], bath: [600, 2820, 170, 220, 'tile'] },
  open: [['garage', 'n', 100, 128, 'garage', '#f2efe6'], ['garage', 'e', 120, 44, 'sdoor', '#e8e4da'], ['living', 'n', 115, 56, 'sdoor2', '#2c5a68'], ['living', 's', 115, 100, 'french'], ['bed', 'e', 120, 50, 'hole'], ['kitchen', 'w', 120, 64, 'hole'], ['bath', 'w', 120, 46, 'sdoor', '#e8e4da'], ['kitchen', 'e', 120, 48, 'french'], ['bed', 'w', 110, 48, 'french'], ...win('bed', 's', 60, 146), ...win('bath', 's', 85), ...win('bath', 'e', 110), ...win('kitchen', 'n', 85), ...win('garage', 'w', 110)],
  roofs: [[170, 2600, 600, 440, { px: 315, pw: 210, pd: 80, pk: 'bal', dm: 4, ch: 2 }]] });
C.fit('h5.garage', [['s', 'gbench', 60], ['s', 'toolbox', 150]]);
C.fit('h5.living', [['e', 'fplace', 180, { slide: 60 }], ['c', 'sofa3', [110, 330], { rot: 270, slide: 20 }], ['c', 'coffeetable', [150, 334], { rot: 90, slide: 16 }], ['w', 'bookshelf', 220], ['w', 'gtsurn', 60, V(.9, { gap: 4 })], ['e', 'gtsurn', 60, V(.9, { gap: 4 })], ['w', 'piano', 400, { slide: 40 }]]);
C.fit('h5.kitchen', [['n', 'kfridge', 26, { slide: 10 }], ['e', 'kc_long', 50], ['s', 'kc_range', 40], ['s', 'kc_sink', 110], ['c', 'gtsktab', [96, 126], { slide: 20 }]]);
C.fit('h5.bed', [['n', 'mbed', 60, { slide: 60 }], ['n', 'nstand', 110], ['e', 'wardrobe', 40], ['s', 'dress_m', 100, { slide: 40 }]]);
C.fit('h5.bath', [['e', 'tub', 180, { slide: 60 }], ['n', 'toilet', 50], ['n', 'msink', 110], ['s', 'gtsurn', 26, V(.2, { gap: 4 })]]);
props([['gtscol', 390, 3110], ['gtscol', 440, 3110], ['gtscol', 530, 3110], ['gtscol', 580, 3110]]);
// 6 French, in the south: a ballroom nobody danced in
house('h6', 'fre', { rooms: { dining: [1080, 2600, 200, 220, 'darkwood'], music: [1080, 2820, 200, 220, 'cream'], ball: [1280, 2600, 240, 440, 'marb'], kitchen: [1520, 2600, 200, 210, 'tile'], bed: [1520, 2810, 200, 230, 'cream'] },
  open: [['ball', 'n', 120, 60, 'sdoor2', '#3a4a62'], ['ball', 's', 120, 110, 'french'], ['dining', 'e', 110, 60, 'hole'], ['music', 'e', 110, 60, 'hole'], ['kitchen', 'w', 110, 56, 'hole'], ['bed', 'w', 110, 52, 'hole'], ['music', 'w', 110, 48, 'french'], ['kitchen', 'e', 100, 48, 'french'], ...win('dining', 'n', 60, 140), ...win('dining', 'w', 110), ...win('music', 's', 60, 140), ...win('kitchen', 'n', 100), ...win('bed', 's', 60, 140), ...win('bed', 'e', 120)],
  roofs: [[1080, 2600, 640, 440, { px: 320, pw: 220, pd: 80, pk: 'bal', dm: 4, ch: 2 }]] });
C.fit('h6.ball', [['w', 'gtschair', 180, { slide: 20 }], ['w', 'gtschair', 210, { slide: 20 }], ['w', 'gtschair', 240, { slide: 20 }], ['e', 'gtschair', 180, { slide: 20 }], ['e', 'gtschair', 210, { slide: 20 }], ['e', 'gtschair', 240, { slide: 20 }], ['w', 'gtsurn', 60, V(.1, { gap: 4 })], ['e', 'gtsurn', 60, V(.1, { gap: 4 })], ['w', 'gtstopi', 400, V(.6)], ['e', 'gtstopi', 400, V(.6)]]);
C.fit('h6.dining', [['c', 'gtstab', [98, 108], V(.9)], ['s', 'dress_w', 60]]);
C.fit('h6.music', [['n', 'piano', 60], ['n', 'gclock', 150], ['c', 'sofa3', [90, 150], { rot: 180, slide: 20 }], ['s', 'gtsurn', 100, V(.5, { gap: 4 })]]);
C.fit('h6.kitchen', [['n', 'kc_long', 40], ['n', 'kc_sink', 160], ['s', 'kc_range', 50], ['s', 'kfridge', 100], ['c', 'gtsktab', [100, 100], { slide: 20 }]]);
C.fit('h6.bed', [['n', 'mbed', 110, { slide: 40 }], ['n', 'nstand', 60], ['e', 'wardrobe', 200, { slide: 60 }], ['s', 'dress_m', 100, { slide: 30 }]]);
props([['gtscol', 1294, 3110], ['gtscol', 1344, 3110], ['gtscol', 1456, 3110], ['gtscol', 1506, 3110]]);
// 7 of stone, in the south-east
house('h7', 'sto', { rooms: { living: [2380, 2600, 260, 240, 'oak'], dining: [2380, 2840, 260, 200, 'darkwood'], hall: [2640, 2600, 170, 440, 'marb'], garage: [2810, 2600, 210, 210, 'concrete'], study: [2810, 2810, 210, 230, 'cream'] },
  open: [['living', 's', 200, 60, 'hole'], ['hall', 'n', 85, 56, 'sdoor2', '#4a2f22'], ['hall', 's', 85, 80, 'french'], ['living', 'e', 120, 64, 'hole'], ['dining', 'e', 100, 60, 'hole'], ['garage', 'n', 105, 128, 'garage', '#6d4a34'], ['garage', 'w', 110, 44, 'sdoor', '#e8e4da'], ['study', 'w', 110, 52, 'hole'], ['study', 'e', 110, 48, 'french'], ['dining', 'w', 110, 48, 'french'], ...win('living', 'n', 70, 190), ...win('living', 'w', 120), ...win('dining', 's', 70, 190), ...win('study', 's', 60, 150)],
  roofs: [[2380, 2600, 640, 440, { px: 345, pw: 160, pd: 80, pk: 'bal', dm: 4, ch: 2 }]] });
C.fit('h7.living', [['w', 'fplace', 150, { slide: 30 }], ['c', 'sofa3', [130, 60], { slide: 20 }], ['c', 'coffeetable', [130, 104], { slide: 16 }], ['w', 'bookshelf', 40], ['s', 'armch', 60]]);
C.fit('h7.dining', [['c', 'gtstab', [120, 100], V(.3)], ['n', 'dress_w', 60, { slide: 40 }], ['s', 'gtsurn', 130, V(.8, { gap: 4 })]]);
C.fit('h7.hall', [['w', 'gclock', 60], ['e', 'dress_m', 260], ['w', 'gtstopi', 400, V(.9)], ['e', 'gtstopi', 400, V(.9)]]);
C.fit('h7.garage', [['s', 'gbench', 50], ['s', 'toolbox', 160]]);
C.fit('h7.study', [['c', 'officedesk', [110, 110], { slide: 20 }], ['n', 'bookshelf', 50], ['n', 'bookshelf', 150], ['s', 'armch', 105]]);
props([['gtscol', 2654, 3110], ['gtscol', 2684, 3110], ['gtscol', 2766, 3110], ['gtscol', 2796, 3110]]);
// the gatekeeper's: one room, one bench, nobody's cap
house('gh', 'geo', { rooms: { guard: [2214, 3110, 180, 150, 'terr'] }, open: [['guard', 'w', 75, 48, 'sdoor', '#26405c'], ['guard', 's', 90, 60, 'window'], ['guard', 'e', 75, 56, 'window'], ['guard', 'n', 98, 48, 'french']], roofs: [[2214, 3110, 180, 150, { up: 0, dm: 0, ch: 0 }]] });
C.fit('gh.guard', [['c', 'craftbench', [116, 74], { slide: 30 }], ['e', 'fcab', 26]]);

// ================= drives, paths, terraces =================
C.zone('gr');
ground([[592, 1112], [728, 1112], [728, 1436], [850, 1436], [844, 1544], [690, 1544], [622, 1512], [592, 1450]], 'pavers', 'brick'); ground([[461, 1112], [525, 1112], [525, 1262], [596, 1262], [596, 1326], [461, 1326]], 'flag', 'none'); ground(box(406, 612, 574, 692), 'flag', 'kerb');
ground(box(1254, 1096, 1546, 1246), 'marble', 'kerb'); ground([[1130, 570], [1670, 570], [1670, 652], [1130, 652]], 'marble', 'kerb'); ground(box(1720, 900, 1800, 1030), 'marble', 'none');
ground(box(2628, 1096, 2702, 1246), 'flag', 'none'); ground(box(2866, 1104, 3004, 1250), 'pavers', 'brick'); ground(box(2596, 600, 2734, 662), 'flag', 'kerb');
ground([[718, 1676], [846, 1676], [846, 1786], [718, 1786]], 'pavers', 'brick'); ground(box(430, 1858, 742, 2116), 'flag', 'kerb');
ground([[200, 2604], [200, 2330], [246, 2284], [818, 2176], [842, 2292], [384, 2384], [340, 2424], [340, 2604]], 'pavers', 'brick'); ground([[455, 2604], [455, 2370], [515, 2358], [515, 2604]], 'flag', 'none'); ground(box(170, 3036, 770, 3126), 'setts', 'kerb');
ground(box(1366, 2454, 1434, 2604), 'flag', 'none'); ground(box(1560, 2454, 1700, 2604), 'pavers', 'brick'); ground(box(1080, 3036, 1720, 3128), 'marble', 'kerb');
ground(box(2694, 2454, 2756, 2604), 'flag', 'none'); ground(box(2846, 2454, 2986, 2604), 'pavers', 'brick'); ground(box(2420, 3036, 3020, 3196), 'flag', 'kerb'); ground(box(2140, 3152, 2216, 3218), 'flag', 'none');
C.path('lvpool', box(236, 3190, 704, 3274), { sharp: true, options: { g: 'blue' } }); C.path('lvpool', circle(1400, 3222, 52, 20).slice(0, -1), { sharp: true, options: { g: 'blue' } });
props([['gtssign', 1826, 800, { text: 'PEARLY GATES|A GATED COMMUNITY' }], ['gtsport', 2048, 548, V(0)]]);
props([['gtsarch', 2048, 980, V(.12, { text: 'WELCOME HOME' })], ['gtsrib', 2048, 1036, V(0)]]);
// ================= the plaza =================
C.zone('pz'); C.prop('gtsstat', MID[0], MID[1], { id: 'statue', ...V(0) });
for (let i = 0; i < 12; i++) { const a = (15 + i * 30) * Math.PI / 180; C.prop('gtsthron', MID[0] + Math.cos(a) * 316, MID[1] + Math.sin(a) * 316, { rot: (15 + i * 30 + 90) % 360 }); }
for (let i = 0; i < 4; i++) { const a = (45 + i * 90) * Math.PI / 180; C.prop('gtstab', MID[0] + Math.cos(a) * 196, MID[1] + Math.sin(a) * 196, { rot: (45 + i * 90 + 90) % 180, ...V(i % 2 ? .2 : .8) }); }
for (let i = 0; i < 8; i++) { const a = (22.5 + i * 45) * Math.PI / 180; C.prop('gtsurn', MID[0] + Math.cos(a) * 386, MID[1] + Math.sin(a) * 386, V(.1 + (i % 2) * .3)); }
// ================= green =================
C.zone('gn');
for (const y of [660, 780, 900, 1086]) for (const e of [-1, 1]) C.prop('lvpalm', 2048 + e * 128, y); for (const y of [720, 840, 1150]) for (const e of [-1, 1]) C.prop('gtslamp', 2048 + e * 112, y);
for (const y of [2620, 2740, 2860, 2980, 3100]) for (const e of [-1, 1]) if (!(e > 0 && y > 3060 && y < 3200)) C.prop('lvpalm', 2048 + e * 128, y); for (const y of [2680, 2920, 3160]) for (const e of [-1, 1]) if (!(e > 0 && y > 3040)) C.prop('gtslamp', 2048 + e * 112, y);
// round the ring
for (const [a, v] of [[0, .5], [24, .9], [336, .9], [180, .5], [156, .9], [204, .9], [66, .5], [114, .5], [246, .5], [294, .5]]) { const r = a * Math.PI / 180; C.prop('gtstree', MID[0] + Math.cos(r) * 662, MID[1] + Math.sin(r) * 662, V(v)); }
for (const a of [12, 168, 192, 348, 74, 106, 254, 286]) { const r = a * Math.PI / 180; C.prop('gtslamp', MID[0] + Math.cos(r) * 624, MID[1] + Math.sin(r) * 624); }
props([['gtspil', 1912, 1186], ['gtspil', 2184, 1186], ['gtspil', 1912, 2516], ['gtspil', 2184, 2516], ['gtspil', 1010, 1440], ['gtspil', 1010, 2262], ['gtspil', 3020, 1440], ['gtspil', 3020, 2262]]);
// the lanes' lamps and letter boxes
for (const [x, y] of [[1120, 1256], [1620, 1256], [1470, 1404], [1200, 1404], [2470, 1256], [2790, 1256], [2620, 1404], [2900, 1404], [816, 1610], [816, 1860], [816, 2100], [984, 1660], [984, 1980], [3046, 1660], [3046, 1980], [1190, 2448], [1500, 2448], [1200, 2296], [1470, 2296], [2540, 2448], [2800, 2448], [2620, 2296], [2900, 2296]]) C.prop('gtslamp', x, y);
props([['gtsmail', 800, 1408, { text: 'THESEUS' }], ['gtsmail', 1226, 1262, { text: 'KIRK' }], ['gtsmail', 2606, 1262, { text: 'PERSEUS' }], ['gtsmail', 802, 1660, { text: 'ACHILLES' }], ['gtsmail', 560, 2372, { text: 'HELEN' }], ['gtsmail', 1344, 2460, { text: 'CASTOR' }], ['gtsmail', 2776, 2460, { text: 'RESERVED' }]]);
// hedges: along a line, pieces of 40 to 120 px end to end. Beside a house there are 60 px of lawn: a mini-boss (Free Play) is up to 52 wide (tools/narrow-ways.js)
const hedge = (x0, y0, x1, y1, gap) => { const hz = y0 === y1, a = hz ? x0 : y0, b = hz ? x1 : y1, spans = []; let p = a; for (const [g0, g1] of gap || []) { spans.push([p, g0]); p = g1; } spans.push([p, b]); for (const [s, e] of spans) { const L = e - s; if (L < 40) continue; const n = Math.ceil(L / 118), l = L / n; for (let i = 0; i < n; i++) { const m = s + (i + .5) * l, q = V(R0(Math.max(0, Math.min(1, (l - 40) / 80)) * 100) / 100); hz ? C.prop('gtshedg', m, y0, q) : C.prop('gtshedg', x0, m, { rot: 90, ...q }); } } };
hedge(62, 1400, 560, 1400, [[430, 560]]); hedge(62, 590, 400, 590); hedge(62, 602, 62, 1388); hedge(822, 640, 822, 1250); hedge(1004, 620, 1004, 1210); hedge(1070, 1236, 1240, 1236); hedge(1560, 1236, 1700, 1236); hedge(1820, 1010, 1820, 1160);
hedge(2302, 640, 2302, 1160); hedge(2364, 1236, 2600, 1236); hedge(2730, 1236, 2850, 1236); hedge(3098, 640, 3098, 1210); hedge(62, 1552, 700, 1552, [[86, 152], [450, 540]]); hedge(62, 2176, 700, 2176); hedge(62, 1564, 62, 2164);
hedge(62, 2188, 62, 3080); hedge(842, 2520, 842, 3060); hedge(1004, 2500, 1004, 3060); hedge(1070, 2486, 1330, 2486); hedge(1460, 2486, 1540, 2486); hedge(1798, 2560, 1798, 3060); hedge(2304, 2560, 2304, 3000); hedge(2366, 2486, 2680, 2486); hedge(3098, 2500, 3098, 3060);
// flowers along the fronts of the houses
const flow = (y, v, ...X) => { for (const x of X) C.prop('gtsflow', x, y, V(v)); };
flow(1130, .1, 240, 344); flow(1120, .6, 1140, 1650); flow(1120, .3, 2432, 2536); flow(1120, .3, 2790); flow(1096, .9, 0); C.M.props.pop(); flow(2122, .6, 240, 344); flow(3060, .1, 228, 716); flow(3060, .4, 1140, 1660); flow(3064, .8, 2560, 2900);
props([['gtstopi', 404, 1160, V(.3)], ['gtstopi', 582, 1160, V(.3)], ['gtstopi', 1240, 1200, V(.6)], ['gtstopi', 1560, 1200, V(.6)], ['gtstopi', 2560, 1150, V(.1)], ['gtstopi', 2770, 1150, V(.1)], ['gtstopi', 1190, 610, V(.3)], ['gtstopi', 1610, 610, V(.3)], ['gtsurn', 1250, 1130, V(.1)], ['gtsurn', 1550, 1130, V(.1)]]);
// trees on the lawns
for (const [x, y, v] of [[240, 1290, .1], [360, 1420 + 60, .5], [120, 650, .1], [300, 640, .1], [700, 610, .1], [854, 640, .1], [900, 860, .5], [854, 1080, .1], [900, 1240, .5], [1880, 640, .1], [1760, 740, .5], [1880, 940, .1], [2240, 640, .1], [2240, 940, .1], [2440, 610, .1], [2740, 590, .5], [3010, 610, .1], [110, 1480, .5], [240, 2260, .1], [420, 2213, .5], [660, 2440, .1], [120, 2420, .1], [874, 2560, .1], [920, 2760, .5], [874, 2960, .1], [920, 3150, .1], [1880, 2600, .5], [1880, 2820, .1], [1900, 3040, .5], [1840, 3220, .1], [2240, 2620, .5], [2240, 2840, .1], [2460, 3230, .1], [2960, 3230, .5], [3130, 2620, .1], [3130, 2860, .5], [3130, 3100, .1], [3130, 700, .1], [3130, 920, .5], [3130, 1130, .1], [120, 3180, .1], [874, 3250, .5], [1120, 3230, .1], [1690, 3230, .1]]) C.prop('gtstree', x, y, V(v));
// ---------- the park in the west: a fountain, a gazebo, a playground nobody has played on ----------
C.zone('pw');
ground([[1010, 1816], [1420, 1816], [1420, 1884], [1010, 1884]], 'flag', 'none'); ground([[1176, 1446], [1244, 1446], [1244, 2256], [1176, 2256]], 'flag', 'none'); ground(circle(1210, 1850, 118, 28).slice(0, -1), 'setts', 'kerb'); ground([[1070, 2040], [1360, 2040], [1360, 2210], [1070, 2210]], 'gravel', 'kerb');
props([['fntn', 1210, 1876], ['gazebo', 1210, 1640], ['pbench', 1090, 1800], ['pbench', 1330, 1800], ['swing', 1140, 2130], ['slide', 1290, 2120], ['tramp', 1290, 2210], ['gtsflow', 1074, 1920, V(.4)], ['gtsflow', 1346, 1920, V(.1)], ['gtsflow', 1074, 1770, V(.9)], ['gtsflow', 1346, 1770, V(.6)], ['picnic', 1130, 2022], ['picnic', 1300, 2022]]);
for (const [x, y, v] of [[1070, 1500, .9], [1360, 1500, .5], [1060, 1690, .1], [1370, 1690, .1], [1040, 1984, .5], [1392, 1984, .9], [1390, 2230, .1]]) C.prop('gtstree', x, y, V(v));
// ---------- the garden in the east: everything ready for the arrival ----------
C.zone('pe');
ground(box(2700, 1480, 3000, 1600), 'marble', 'kerb'); C.area('rug', 2832, 1610, 36, 270, { color: '#8e1f28', color2: '#c79a3c', options: { pat: 0, fringe: 0 } }); ground(box(2690, 1930, 3010, 2210), 'setts', 'kerb');
props([['gtsarch', 2850, 1596, V(0, { text: 'AT LAST, YOU' })], ['lvcake', 2850, 1540], ['gtsgift', 2760, 1540, V(.2)], ['gtsgift', 2944, 1528, V(.7)], ['balloons', 2710, 1500], ['balloons', 2990, 1500], ['gtstab', 2770, 1990, V(.8)], ['gtstab', 2938, 2090, V(.2)], ['gtstab', 2770, 2180, V(.2)], ['umb', 2930, 2010], ['umb', 2720, 2100], ['gtstree', 2690, 1450 + 30, V(.5)], ['gtstree', 3010, 1700, V(.9)], ['gtstree', 2680, 1800, V(.9)], ['gtstree', 2990, 2240, V(.5)]]);
for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) for (const e of [-1, 1]) C.prop('gtschair', 2850 + e * (42 + i * 30), 1650 + r * 64, { rot: 180 });
// the houses' gardens
C.zone('gd');
props([['umb', 520, 2010], ['umb', 650, 2060], ['gtsurn', 446, 1900, V(.7)], ['gtsurn', 726, 1884, V(.7)], ['gtsbbq', 640, 1908], ['lvloung', 300, 3134], ['lvloung', 350, 3134], ['lvloung', 618, 3134], ['lvloung', 654, 3134], ['lvcab', 790, 3300 - 90, { rot: 0 }], ['gtsurn', 1100, 3124, V(.2)], ['gtsurn', 1700, 3124, V(.2)], ['lvloung', 1230, 3190], ['lvloung', 1280, 3190], ['lvloung', 1540, 3190], ['lvloung', 1590, 3190], ['gtsbbq', 2532, 3104], ['umb', 2620, 3190], ['umb', 2900, 3190], ['doghouse', 700, 660], ['bhoop', 780, 1300], ['tramp', 2880, 644], ['gtsgift', 440, 1130, V(.4)], ['gtsgift', 2607, 1133, V(.9)]]);
for (const [x, y, v] of [[300, 1240, .3], [560, 1400 + 60, .1], [900, 1000, .6], [1880, 780, .4], [2240, 780, .8], [2450, 1184, 0], [640, 2500, .1], [1190, 2512, 0], [1880, 2720, .2], [2460, 2528, 0], [1330, 1580, .6], [2240, 1160, .3], [1890, 3130, .7], [1110, 1580, .2]]) C.prop('gtssprk', x, y, V(v));
// ---------- cars that wait: white, black and gold ----------
C.zone('ca');
const WH = '#f2efe8', BL = '#22242c', GO = '#c79a3c', SI = '#b8bcc4';
for (const [k, x, y, r, c] of [['limo', 660, 1300, 90, WH], ['sedan', 660, 1010, 90, BL], ['suv', 1180, 1292, 0, BL], ['sedan', 1470, 1292, 180, GO], ['suv', 2935, 1163, 90, WH], ['sedan', 800, 1732, 0, SI], ['suv', 270, 2500, 90, SI], ['sedan', 270, 2700, 90, GO], ['sedan', 1630, 2530, 90, WH], ['suv', 1270, 2408, 0, WH], ['suv', 2918, 2506, 90, BL], ['suv', 2915, 2710, 90, GO], ['sedan', 862, 1960, 90, WH], ['sedan', 3092, 1960, 90, SI], ['sedan', 2560, 2408, 180, BL], ['suv', 2006, 2740, 90, BL], ['sedan', 2090, 2960, 270, WH]]) C.car(k, x, y, r, { color: c });
props([['gtscart', 1700, 1180, { rot: 0 }], ['gtscart', 2160, 1030, { rot: 90 }], ['gtscart', 2720, 1900, { rot: 0 }], ['gtscart', 990, 2080, { rot: 90 }]]);
// ================= the building site =================
C.zone('bs');
ground([[3224, 560], [3420, 540], [3700, 548], [4096, 540], [4096, 3300], [3700, 3300], [3400, 3296], [3224, 3280]], 'earth', 'none', { e: 1 });
ground([[3222, 1186], [4060, 1190], [4060, 1284], [3222, 1284]], 'gravel', 'none', { e: 1 }); ground([[3222, 2420], [4060, 2416], [4060, 2520], [3222, 2520]], 'gravel', 'none', { e: 1 }); ground([[3222, 1800], [3300, 1800], [3300, 1900], [3222, 1900]], 'gravel', 'none', { e: 1 });
ground(box(3258, 680, 3922, 1176), 'concrete', 'steel'); ground(box(3300, 1590, 3860, 2110), 'concrete', 'steel'); ground(box(3258, 2590, 3882, 3040), 'concrete', 'steel');
// the timber house: stud walls and nothing else
const stud = (x, y, v, r = 0) => C.prop('gtsstud', x, y, { ...(r ? { rot: r } : {}), ...V(v) });
for (const [x, v] of [[3350, .3], [3510, .1], [3670, .6], [3830, .3]]) stud(x, 696, v); for (const [x, v] of [[3350, .1], [3510, .3], [3670, .6], [3830, .3]]) stud(x, 1160, v); for (const [y, v] of [[786, .1], [948, .6], [1070, .8]]) { stud(3275, y, v, 90); stud(3905, y, v === .6 ? .3 : v, 90); }
stud(3364, 1000, .6); stud(3590, 786, .1, 90); stud(3590, 948, .6, 90); stud(3816, 930, .1); stud(3650, 930, .8);
props([['gtstrus', 3440, 840], ['gtslum', 3760, 830, V(.9)], ['gtssaw', 3450, 1070], ['gtshat', 3540, 1090, V(.1)], ['gtshat', 3640, 1010, V(.5)], ['gtshat', 3780, 1080, V(.9)], ['glkscaf', 3700, 1258 - 30]]);
// the foundations, the crane over them
for (const [x, y, v, r] of [[3400, 1610, 0], [3570, 1610, 0], [3760, 1610, 0], [3320, 1700, 0, 90], [3320, 1980, 0, 90], [3400, 2090, 0], [3570, 2090, 0], [3780, 2090, 0], [3840, 1760, 0, 90], [3840, 1990, .7, 90], [3580, 1730, .7, 90], [3470, 1850, 0]]) C.prop('gtsfou', x, y, { ...(r ? { rot: r } : {}), ...V(v) });
props([['gtscage', 3700, 1730], ['gtscage', 3780, 1730], ['gtscage', 3700, 1960], ['gtscage', 3780, 1960], ['gtscage', 3440, 1730], ['lvcrane', 3966, 1880], ['gtsmix', 3420, 1238, { color: '#e9e5da' }], ['gtsexc', 3420, 2300], ['gtspip', 3960, 2320, { rot: 90 }], ['gtspip', 3700, 2330, { rot: 90 }], ['gtsbri', 3560, 2380, V(.2)], ['gtsbri', 3260 + 40, 2350, V(.8)], ['jncsacks', 3830, 2370, V(.6)], ['gtstarp', 3600, 2230, V(.8)], ['gtshat', 3520, 1960, V(.1)], ['wheelb', 3560, 1960, { rot: 200 }]]);
props([['officetrl', 3700, 1420], ['craftbench', 3880, 1420], ['gtsplan', 3480, 1440], ['gtshat', 3560, 1450, V(.5)], ['porta', 4004, 760], ['porta', 4004, 850], ['dumpster', 4004, 980], ['gtslum', 3400, 1370, V(.3)], ['gtsboard', 3300, 1330, { text: 'HALO HOMES|PHASE 2 OF 40|SOLD OUT. DO NOT ASK TO WHOM.' }], ['gtsboard', 3310, 2560, { text: 'HALO HOMES|NO ACCIDENTS|14 DAYS SINCE ANYBODY WAS HERE' }], ['cone', 3250, 1190], ['cone', 3250, 1280], ['cone', 3250, 2424], ['cone', 3250, 2516], ['jersey', 3280, 1776], ['jersey', 3280, 1932]]);
// the half-built one: walls, no roof
C.building('s3', { style: 'brick', inner: 'plank', rooms: { a: [3270, 2610, 240, 200, 'concrete'], b: [3510, 2610, 170, 410, 'concrete'], c: [3270, 2810, 240, 210, 'concrete'], d: [3680, 2610, 190, 410, 'concrete'] }, open: [['b', 'n', 85, 56, 'hole'], ['b', 's', 85, 64, 'hole'], ['a', 'e', 100, 56, 'hole'], ['c', 'e', 100, 56, 'hole'], ['d', 'w', 120, 56, 'hole'], ['d', 'e', 300, 56, 'hole'], ['c', 'w', 100, 60, 'hole'], ['a', 'n', 120, 60, 'hole'], ['d', 's', 95, 60, 'hole']] });
C.fit('s3.a', [['w', 'gtsbri', 40, V(.2)], ['c', 'gtssaw', [150, 90], { slide: 30 }]]); C.fit('s3.b', [['w', 'gtshat', 40, V(.9)]]); C.fit('s3.c', [['s', 'gtslum', 100, V(.2)], ['n', 'toolbox', 50]]); C.fit('s3.d', [['e', 'gtscem', 0, { on: 1 }]].slice(1).concat([['e', 'jncsacks', 60, V(.3)], ['c', 'gtshat', [90, 230], V(.1)], ['n', 'gbench', 90]]));
props([['glkscaf', 3760, 3110], ['gtsbri', 3460, 3100, V(.8)], ['gtslum', 3330, 3130, V(.6)], ['gtstarp', 3600, 3200, V(.4)], ['gtstrus', 3910 - 40, 3230], ['dumpster', 3990, 2700], ['gtsplan', 3960, 2860], ['wheelb', 3420, 3210]]);
for (const [k, x, y, r, c] of [['pickup', 3860, 1238, 180, '#e6e2d8'], ['van', 3990, 2468, 90, '#f2efe8'], ['pickup', 3700, 2468, 0, '#d9ae4c']]) C.car(k, x, y, r, { color: c });
// ================= the edges of the place =================
C.zone('ed');
const wall = (x, y, w, h, s) => C.wall(x, y, w, h, s); wall(36, 470, 12, 2842, 'gtsewall'); wall(48, 3300, 1812, 12, 'gtsewall'); wall(2236, 3300, 1270, 12, 'gtsewall'); C.prop('gtsgate', 2048, 3306);
wall(3506, 3304, 548, 6, 'fence'); wall(4048, 500, 6, 2810, 'fence'); wall(3210, 548, 6, 630, 'fence'); wall(3230, 1296, 6, 494, 'fence'); wall(3230, 1910, 6, 500, 'fence'); wall(3210, 2530, 6, 770, 'fence');
for (const x of [140, 420, 700, 980, 1260, 1540, 1800, 2300, 2580, 2860, 3140, 3420]) C.prop('lvpalm', x, 3410);
C.feature('menuview', 1480, 1180, 1140, 660);
SPAWN.push([980, 600], [1760, 1000], [2300, 600], [3160, 640], [100, 1500], [130, 2232], [900, 3260], [1760, 3240], [2480, 3260], [3140, 3240], [3980, 640], [3980, 1500], [3980, 2200], [3980, 3200], [3300, 3240]);
// ================= the finished file =================
const map = C.done(); map.zombieSpawns = { points: SPAWN.map(([x, y], i) => ({ id: 'sp' + (i + 1), x, y })) };
if (arg('plan')) plan(path.resolve(arg('plan')), +(arg('scale') || .3));
for (const n of C.notes) console.log('note: ' + n);
if (A.includes('--check')) for (const n of C.check()) console.log('check: ' + n);
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(map)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('gates.json: nothing to do'); else if (A.includes('--dry')) console.log('gates.json: would change'); else { fs.writeFileSync(FILE, t); console.log('gates.json: written, ' + C.M.props.length + ' props, ' + C.M.walls.length + ' walls'); } }
function plan(out, k) {
  const S = new Sheet(W, H, k, '#5f9f4a'), G = { lawn: '#4fa446', rough: '#84964c', marble: '#ebe8e0', pavers: '#c2a684', flag: '#cfc5b2', setts: '#c9c0ae', gravel: '#c7baa0', earth: '#927253', concrete: '#b4b1a9', bed: '#4a3423', asphalt: '#46484e' };
  for (const p of C.M.paths.slice().sort((a, b) => (a.kind == 'lflmount' ? -1e3 : a.order || 0) - (b.kind == 'lflmount' ? -1e3 : b.order || 0))) { const cl = /ground|mount/.test(p.kind), P = p.sharp ? p.points : smooth(p.points, cl), o = p.options || {};
    if (p.kind == 'gtsground') S.poly(P, G[o.s] || '#ff00ff'); else if (p.kind == 'lflmount') S.poly(P, '#574a44'); else if (p.kind == 'gtsplaza') S.disc(p.points[0][0], p.points[0][1], Math.hypot(p.points[1][0] - p.points[0][0], p.points[1][1] - p.points[0][1]), '#ddd6c6'); else if (p.kind == 'road') S.line(P, p.width, '#46484e'); else if (p.kind == 'walk') S.line(P, p.width, '#d6d0c2'); else if (p.kind == 'oldpave') S.poly(P, '#46484e'); else S.line(P, p.width || 8, '#7a5a3a'); }
  for (const a of C.M.areas) if (a.kind == 'floor') S.rect(a.x, a.y, a.w, a.h, '#a08058'); else S.rect(a.x, a.y, a.w, a.h, '#6fb0c8', .5);
  for (const w of C.M.walls) S.rect(w.x, w.y, w.w, w.h, /door|french|hole|garage/.test(w.style) ? '#ffd070' : '#2a1a10');
  for (const p of C.M.props) S.disc(p.x, p.y, 8, '#c04040', .8); for (const v of C.M.vehicles) S.disc(v.x, v.y, 18, '#3050c0', .8); for (const [x, y] of SPAWN) S.disc(x, y, 14, '#ff2020');
  for (let x = 0; x < W; x += 500) S.text(x + 40, 20, String(x), 1, '#ffffff'); for (let y = 500; y < H; y += 500) S.text(50, y, String(y), 1, '#ffffff'); S.disc(2048, 660, 22, '#ffffff'); S.save(out); console.log('plan: ' + out);
}
module.exports = { C, FOOT };
