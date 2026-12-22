// tools/gen/section3-urban.js — Urban Outskirts (map 11), the whole map file, written from the layout below (the owner, Dec 22, 2026: "that map looks very grid-like … it should
// look like this one that maybe used to have some like warehouses and stuff, but is predominantly residential. Like apartments and stuff. But it's like run down, like it was
// already run down before the zombie apocalypse"). An old mill town's edge: Mill Road comes in from the west, swings round the Holloway Mill, crosses its rail spur and leaves
// in the north-east; Garden Crescent hangs under it through the walk-ups; no street runs straight, no two blocks have one shape, nothing crosses at a right angle.
//   node tools/build.js && node tools/gen/section3-urban.js [--plan out.png] [--check]      writes src/maps/urban.json (a second run: "nothing to do")
//   then: node tools/check-map.js src/maps/urban.json
// The helpers are in tools/lib/city-gen.js. Order: streets, ground, buildings block by block (rooms, openings, roofs), what stands in the rooms, the streets and the yards, the
// marks on the ground, the ways in for zombies. The models of the pieces and the looks of walls and upper floors: src/js/world/s3-urban.js.
'use strict';
const fs = require('fs'), path = require('path'), { city, game, nearest } = require('../lib/city-gen'), { planPicture } = require('../map-plan');
const FILE = path.join(__dirname, '../../src/maps/urban.json'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const LAYERS = [['terrain', 'Terrain', 'tiles'], ['roads', 'Roads & paths', 'tiles'], ['ground', 'Ground detail'], ['buildings', 'Buildings'], ['walls', 'Walls & collision'], ['env', 'Environmental props'], ['interior', 'Interior props'], ['vehicles', 'Vehicles'], ['effects', 'Effects & lights'], ['spawns', 'Zombie spawns'], ['features', 'Special features']].map(([id, name, kind = 'objects']) => ({ id, name, kind }));
const C = city({
  id: 'builtin-urban', name: 'Urban Outskirts', width: 120, height: 90, ground: 'grass_olive', lighting: { time: 'sunrise', amount: 0.6 }, layers: LAYERS, created: '2026-12-09T22:32:06.812Z', updated: '2026-12-22T22:00:00.000Z',
  description: 'The mill side of Zombville at sunrise: worn out for years before the outbreak, and worse now. Mill Road swings round the old Holloway Mill; about it brick walk-ups, the Lincoln Arms, triple-deckers and row houses that held out and lost, a few dead shops, the Sunset Motor Inn, a closed gas station, Ace Salvage by the rail spur, and a camp under the freeway.',
  playerStart: { x: 1250, y: 1800 }, zombieSpawns: { points: [] }
});
const { rnd } = C;

// ================= streets =================
C.zone('st');
C.street('mill', [[-60, 1400], [240, 1392], [520, 1412], [800, 1478], [1050, 1590], [1290, 1722], [1540, 1822], [1830, 1862], [2120, 1850], [2380, 1786], [2570, 1660], [2680, 1480], [2730, 1270], [2800, 1070], [2940, 920], [3160, 826], [3440, 776], [3900, 742]], { w: 124, walk: 32, main: 1 });
C.street('kiln', [[1318, 1737], [1296, 1560], [1336, 1330], [1322, 1090], [1376, 900], [1520, 790], [1800, 748], [2090, 754], [2340, 806], [2580, 930], [2795, 1085]], { w: 104, walk: 28, rank: 1 });
C.street('garden', [[1560, 1828], [1486, 2000], [1496, 2200], [1632, 2372], [1870, 2452], [2120, 2462], [2350, 2396], [2488, 2236], [2500, 2040], [2440, 1890], [2385, 1784]], { w: 104, walk: 28, rank: 1 });
C.street('elm', [[-60, 2140], [240, 2128], [560, 2160], [860, 2230], [1160, 2290], [1380, 2290], [1546, 2270]], { w: 104, walk: 28 });
C.street('depot', [[2412, 2340], [2620, 2424], [2900, 2500], [3200, 2560], [3500, 2600], [3900, 2620]], { w: 104, walk: 28, rank: 2 });
C.street('cooper', [[3080, 855], [3190, 1060], [3230, 1300], [3170, 1560], [3080, 1800], [3060, 2050], [3100, 2300], [3120, 2545]], { w: 96, walk: 26 });
C.street('weir', [[2000, 2465], [2030, 2600], [1990, 2760], [2010, 2940]], { w: 96, walk: 26 });
C.street('tannery', [[1330, 990], [1140, 930], [900, 790], [640, 640], [330, 560], [-60, 545]], { w: 96, walk: 26 });
for (const [a, end, b] of [['kiln', 'start', 'mill'], ['kiln', 'end', 'mill'], ['garden', 'start', 'mill'], ['garden', 'end', 'mill'], ['elm', 'end', 'garden'], ['depot', 'start', 'garden'], ['cooper', 'start', 'mill'], ['cooper', 'end', 'depot'], ['weir', 'start', 'garden'], ['tannery', 'start', 'kiln']]) C.meet(a, end, b);
// the rail line: in from the east past the salvage yard, sunk into the asphalt where it crosses Cooper Lane and Mill Road, along the mill's dock to its buffer
const RAIL = [[3900, 2010], [3560, 1990], [3240, 1940], [2960, 1840], [2740, 1745], [2520, 1690], [2260, 1680], [1960, 1680], [1600, 1680]];
C.path('rails', RAIL, { width: 60, order: 24 });
// the freeway: over the north-west corner on its pillars, toward the towers
const FWY = [[-90, 1000], [200, 960], [470, 850], [720, 690], [930, 490], [1080, 270], [1160, 60], [1190, -90]];
C.path('viaduct', FWY, { width: 216, options: { bent: 205, skip: '760-1010' } });
C.area('skyline', 0, 0, 3840, 190, { options: { dawn: 1 } }); C.wall(-6, 184, 3852, 8, 'soundwall');

// ================= buildings =================
// brick by its age: soot red, brown, ochre, dark; the slab's concrete; the triple-deckers' paint
const BR = { red: '#7e4538', brown: '#6d4c3c', ochre: '#8c6748', dark: '#5c3c36', pale: '#8f7a68' }, CN = '#9b968a', SD = { blue: '#7d8c94', green: '#7f8a6c', yellow: '#a8965f', white: '#b2aa98', rose: '#96766a' };
const RF = (h, up, o = {}) => ({ v: 'flat', s: 'brick', h, up, ph: 8, mc: '#706b64', ...o });
const D = 'door', S1 = 'sdoor', S2 = 'sdoor2', WB = 'winbroke', W = 'window', WX = 'window_x', WD = 'window_b';

// ---------- Mill Road, north side: four shops, each a step further back as the road bends ----------
const SHOP = [['suds', 470, 1070], ['pawn', 650, 1096], ['liq', 830, 1144], ['chk', 1010, 1220]];
C.building('shop', { style: 'brick', color: BR.red, use: 'shops',
  rooms: Object.fromEntries(SHOP.flatMap(([n, x, y]) => [[n, [x, y + 70, 180, 160, n === 'suds' ? 'white' : 'shop']], [n + 'b', [x, y, 180, 70, 'concrete']]])),
  open: SHOP.flatMap(([n], i) => [[n + 'b', 'n', [40, 140, 40, 140][i], 48, S1], [n, 'n', [140, 40, 140, 40][i], 48, D], [n, 's', [128, 52, 128, 52][i], 48, 'autodoor'], [n, 's', [52, 124, 48, 130][i], 72, ['glass', 'glass', WD, WX][i]], [n + 'b', 'n', [120, 60, 120, 60][i], 40, WD]]).concat([['suds', 'w', 90, 44, WX], ['chk', 'e', 110, 44, 'bars']]),
  roofs: SHOP.map(([n, x, y], i) => [x, y, 180, 230, RF([142, 156, 134, 150][i], 'tenement', { ph: 9, c1: [BR.red, BR.ochre, BR.brown, BR.dark][i] })]) });

// ---------- between Mill Road and Elm Street: the Aldine round its light court, five row houses (a sixth runs off the map), a triple-decker, the corner store ----------
C.building('ald', { style: 'brick', color: BR.brown, use: 'home',
  rooms: { a1: [190, 1562, 170, 94, 'olive'], lob: [360, 1562, 110, 94, 'hall'], b1: [470, 1562, 170, 94, 'wood'], a2: [190, 1656, 140, 94, 'tan'], b2: [500, 1656, 140, 94, 'rose'] },
  open: [['lob', 'n', 55, 64, S2], ['lob', 's', 55, 48, S1], ['a1', 'e', 58, 48, D], ['b1', 'w', 58, 48, D], ['a1', 's', 96, 48, D], ['b1', 's', 74, 48, D], ['a2', 'e', 50, 46, WB], ['b2', 'w', 50, 46, WB], ['a1', 'n', 60, 40, WD], ['a1', 'n', 124, 40, W], ['b1', 'n', 46, 40, WX], ['b1', 'n', 112, 40, WD], ['a1', 'w', 46, 40, W], ['a2', 'w', 46, 40, WX], ['a2', 's', 70, 40, WD], ['b2', 's', 70, 40, W], ['b1', 'e', 46, 40, WD], ['b2', 'e', 46, 40, W]],
  roofs: [[190, 1562, 450, 94, RF(150, 'walkup', { grp: 'ald', c1: BR.brown })], [190, 1656, 140, 94, RF(150, 'walkup', { grp: 'ald', c1: BR.brown })], [500, 1656, 140, 94, RF(150, 'walkup', { grp: 'ald', c1: BR.brown })]] });
const ROW = [['r1', 130, 1844, 'red', 'wood', 'kitchen'], ['r2', 256, 1844, 'brown', 'grey', 'lino'], ['r3', 382, 1852, 'ochre', 'olive', 'kitchen'], ['r4', 508, 1866, 'red', 'darkwood', 'lino'], ['r5', 634, 1888, 'dark', 'tan', 'kitchen']];
for (const [n, x, y, c, f, k] of ROW) { const i = +n[1];
  C.building(n, { style: 'brick', color: BR[c], use: 'home', rooms: { f: [x, y + 80, 126, 90, f], k: [x, y, 126, 80, k] },
    open: [['f', 's', i % 2 ? 90 : 36, 46, [S1, 'boards', S1, 'boards', S1][i - 1]], ['f', 's', i % 2 ? 36 : 90, 40, [WD, WD, WX, WD, W][i - 1]], ['f', 'n', i % 2 ? 40 : 86, 48, D], ['k', 'n', i % 2 ? 88 : 38, 46, D], ['k', 'n', i % 2 ? 36 : 90, 40, [W, WD, WD, WX, WD][i - 1]]].concat(i === 3 ? [['f', 'w', 50, 50, 'hole'], ['f', 'e', 46, 50, 'hole']] : i === 5 ? [['k', 'e', 40, 40, WD], ['f', 'e', 46, 40, WX]] : []),
    roofs: [[x, y, 126, 170, RF([128, 132, 126, 134, 128][i - 1], 'row', { ph: 7, c1: BR[c] })]] }); }
C.zone('row').wall(-8, 1847, 135, 168, 'sealed'); C.feature('roof', -8, 1844, 135, 174, RF(130, 'row', { c1: BR.pale, sealed: 1 }));
const DECK = [['td1', 884, 1796, 'yellow', 1], ['td2', 3336, 1486, 'green', 1], ['td3', 3534, 1524, 'blue', 0], ['td4', 2700, 2640, 'white', 1], ['td5', 1232, 2456, 'rose', 1], ['td6', 1476, 2536, 'blue', 0], ['td7', 1716, 2596, 'yellow', 1]];
for (const [n, x, y, c, inside] of DECK) { const i = +n[2];
  if (!inside) { C.zone(n).wall(x - 3, y - 3, 156, 192, 'sealed'); C.feature('roof', x - 3, y - 3, 156, 192, RF(168, 'decker', { s: 'cream', c1: SD[c], sealed: 1, ph: 6 })); continue; }
  C.building(n, { style: 'siding', color: SD[c], use: 'home', rooms: { l: [x, y + 100, 150, 86, ['wood', 'rose', 'tan', 'grey', 'olive', 'wood', 'darkwood'][i - 1]], b: [x, y, 78, 100, ['tan', 'grey', 'olive', 'rose', 'wood', 'tan', 'blue'][i - 1]], k: [x + 78, y, 72, 100, i % 2 ? 'kitchen' : 'lino'] },
    open: [['l', 's', i % 2 ? 42 : 108, 46, S1], ['l', 's', i % 2 ? 108 : 42, 40, i % 3 ? WX : WD], ['b', 's', 40, 46, D], ['k', 's', 36, 46, D], ['k', 'n', 36, 46, S1], ['b', 'n', 40, 40, i % 2 ? WD : W], ['b', 'w', 50, 40, i % 2 ? W : WD], ['k', 'e', 50, 40, WX], ['l', 'w', 46, 40, WD], ['l', 'e', 44, 40, i % 2 ? WD : W], ['b', 'e', 46, 44, D]],
    roofs: [[x, y, 150, 186, RF(168, 'decker', { s: 'cream', c1: SD[c], ph: 6 })]] }); }
C.building('cor', { style: 'brick', color: BR.ochre, use: 'store', rooms: { shop: [1110, 2040, 260, 130, 'shop'], stock: [1110, 1928, 112, 112, 'concrete'], hall: [1222, 1928, 56, 112, 'hall'], own: [1278, 1928, 92, 112, 'olive'] },
  open: [['shop', 's', 60, 72, 'glass'], ['shop', 's', 130, 52, 'autodoor'], ['shop', 's', 200, 72, WD], ['shop', 'e', 66, 48, S1], ['shop', 'w', 60, 44, WD], ['stock', 's', 56, 48, D], ['stock', 'n', 56, 46, S1], ['hall', 's', 28, 46, D], ['hall', 'n', 28, 44, S1], ['hall', 'e', 56, 46, D], ['own', 'n', 46, 40, WX], ['own', 'e', 56, 40, W], ['stock', 'w', 56, 40, WD], ['own', 's', 48, 44, D]],
  roofs: [[1110, 1928, 260, 242, RF(148, 'tenement', { c1: BR.ochre, ph: 9 })]] });

// ---------- inside Garden Crescent: three walk-ups round a court open to the south, ways out between them ----------
C.building('gcw', { style: 'brick', color: BR.red, use: 'home', rooms: { n: [1606, 2010, 140, 82, 'rose'], h: [1606, 2092, 140, 50, 'hall'], s: [1606, 2142, 140, 74, 'wood'] },
  open: [['h', 'e', 25, 40, S1], ['h', 'w', 25, 40, S1], ['n', 's', 40, 46, D], ['s', 'n', 100, 46, D], ['n', 'e', 40, 44, WB], ['s', 's', 40, 44, WB], ['n', 'n', 40, 40, WD], ['n', 'n', 104, 40, W], ['n', 'w', 40, 40, WX], ['s', 'w', 36, 40, WD], ['s', 'e', 38, 40, W], ['s', 's', 104, 34, WX]],
  roofs: [[1606, 2010, 140, 206, RF(158, 'walkup', { c1: BR.red, fe: 'e' })]] });
C.building('gcn', { style: 'brick', color: BR.red, use: 'home', rooms: { b1: [1836, 2010, 140, 90, 'tan'], l1: [1836, 2100, 140, 90, 'wood'], h: [1976, 2010, 60, 180, 'hall'], b2: [2036, 2010, 140, 90, 'blue'], l2: [2036, 2100, 140, 90, 'olive'] },
  open: [['h', 'n', 30, 48, S1], ['h', 's', 30, 48, S1], ['l1', 'e', 50, 48, D], ['l2', 'w', 44, 48, D], ['l1', 'n', 44, 46, D], ['l2', 'n', 100, 46, D], ['b1', 'e', 44, 46, D], ['b2', 'w', 48, 46, D], ['l1', 's', 40, 40, WX], ['l1', 's', 104, 40, WD], ['l2', 's', 40, 40, W], ['l2', 's', 104, 46, WB], ['b1', 'n', 40, 40, WD], ['b1', 'n', 104, 40, WX], ['b2', 'n', 40, 40, W], ['b2', 'n', 104, 40, WD], ['b1', 'w', 46, 40, WX], ['l1', 'w', 46, 40, WD], ['b2', 'e', 46, 40, WX], ['l2', 'e', 46, 40, W]],
  roofs: [[1836, 2010, 340, 180, RF(158, 'walkup', { c1: BR.red, fe: 's', sign: 'GARDEN COURT' })]] });
C.building('gce', { style: 'brick', color: BR.red, use: 'home', rooms: { n: [2268, 2010, 128, 84, 'grey'], h: [2268, 2094, 128, 50, 'hall'], s: [2268, 2144, 128, 80, 'tan'] },
  open: [['h', 'w', 25, 40, S1], ['h', 'e', 25, 40, S1], ['n', 's', 92, 46, D], ['s', 'n', 36, 46, D], ['n', 'w', 40, 44, WB], ['s', 's', 88, 44, WB], ['n', 'n', 36, 40, WX], ['n', 'n', 94, 40, WD], ['n', 'e', 40, 40, W], ['s', 'e', 40, 40, WX], ['s', 'w', 42, 40, WD], ['s', 's', 34, 34, WD]],
  roofs: [[2268, 2010, 128, 214, RF(158, 'walkup', { c1: BR.red, fe: 'w' })]] });

// ---------- the Holloway Mill: the weaving hall, half of it turned into lofts nobody finished, the boiler house and its stack ----------
C.building('mil', { style: 'brick', color: BR.dark, use: 'mill', rooms: { hall: [1530, 1040, 530, 450, 'mill'], cor: [2060, 1100, 250, 64, 'concrete'], la: [2060, 1164, 124, 140, 'concrete'], lb: [2184, 1164, 126, 140, 'wood'], sq: [2060, 1304, 250, 186, 'mill'], boi: [2310, 1240, 150, 250, 'concrete'] },
  looks: { mill: ['plank', '#6b5844'] },
  open: [['hall', 's', 90, 96, 'rollup', '#7c6a58'], ['hall', 's', 400, 96, 'rollup', '#7c6a58'], ['hall', 's', 245, 96, 'dockshut', '#6e5a48'], ['hall', 'w', 130, 64, S2], ['hall', 'n', 380, 64, S2], ['hall', 'e', 92, 56, D], ['hall', 'e', 360, 70, 'hole'],
    ...[60, 150, 240, 310, 460].map((x, i) => ['hall', 'n', x, 44, i % 3 ? WX : WD]), ...[24, 172, 320, 484].map((x, i) => ['hall', 's', x, 40, i % 2 ? WX : WD]), ...[60, 210, 290, 370].map((y, i) => ['hall', 'w', y, 44, i % 2 ? WX : WD]),
    ['cor', 'n', 190, 56, S1], ['cor', 'n', 70, 44, WX], ['cor', 'e', 32, 48, S1], ['la', 'n', 62, 50, D], ['lb', 'n', 62, 48, D], ['la', 's', 62, 60, 'hole'], ['lb', 's', 80, 48, D], ['lb', 'e', 36, 44, W], ['sq', 's', 60, 44, WX], ['sq', 's', 140, 50, S1], ['sq', 's', 212, 44, WD], ['boi', 'w', 140, 50, D], ['boi', 's', 76, 84, 'rollup', '#6a6460'], ['boi', 'n', 40, 48, S1], ['boi', 'e', 60, 44, WX], ['boi', 'e', 150, 44, WX]],
  roofs: [[1530, 1040, 530, 450, RF(152, 'mill', { grp: 'mil', saw: 5, c1: BR.dark, sign: 'HOLLOWAY MILLS' })], [2060, 1100, 250, 390, RF(152, 'loft', { grp: 'mil', c1: BR.dark, sign: 'LOFTS' })], [2310, 1240, 150, 250, RF(118, 'boiler', { grp: 'mil', c1: BR.brown })]] });

// ---------- Kiln Street, north side: the Sunset Motor Inn round its drained pool, the Gas & Go ----------
const MOT = [101, 102, 103, 104, 105, 106];
C.building('mot', { style: 'siding', color: '#b89a78', use: 'motel', rooms: { ...Object.fromEntries(MOT.map((n, i) => ['m' + n, [1440 + i * 116, 300, 116, 130, ['tan', 'olive', 'rose', 'tan', 'grey', 'olive'][i]]])), m107: [1440, 430, 120, 104, 'rose'], m108: [1440, 534, 120, 104, 'tan'], off: [2020, 520, 140, 126, 'wood'] },
  open: [...MOT.flatMap((n, i) => [['m' + n, 's', i === 0 ? 90 : 30, 44, [D, S1, 'boards', S1, D, S1][i]], ...(i ? [['m' + n, 's', 82, 40, [W, WX, WD, W, WX, WD][i]]] : []), ['m' + n, 'n', 86, 34, i % 2 ? WD : WX]]), ['m103', 'w', 40, 48, 'hole'], ['m101', 'e', 36, 48, 'hole'], ['m104', 'e', 36, 48, 'hole'], ['m106', 'e', 60, 44, WB], ['m107', 'e', 36, 44, S1], ['m107', 'e', 82, 30, WD], ['m108', 'e', 36, 44, S1], ['m108', 'e', 82, 30, WX], ['m108', 'n', 90, 44, 'hole'], ['m108', 's', 60, 40, W], ['off', 'w', 50, 48, S1], ['off', 's', 70, 72, 'glass'], ['off', 'n', 100, 44, S1], ['off', 'e', 62, 40, WD], ['m107', 'w', 50, 34, WX], ['m108', 'w', 50, 34, WD]],
  roofs: [[1440, 300, 696, 130, RF(146, 'motel', { s: 'cream', grp: 'mot', c1: '#b89a78', ph: 5 })], [1440, 430, 120, 208, RF(146, 'motel', { s: 'cream', grp: 'mot', c1: '#b89a78', ph: 5 })], [2020, 520, 140, 126, RF(104, 'none', { s: 'cream', ph: 10, c1: '#b89a78' })]] });
C.building('gas', { style: 'wall', color: undefined, use: 'shops', rooms: { mart: [2480, 300, 190, 140, 'shop'], back: [2670, 300, 80, 140, 'concrete'] },
  open: [['mart', 's', 50, 72, 'glass'], ['mart', 's', 118, 52, 'autodoor'], ['mart', 'w', 60, 44, WD], ['mart', 'e', 100, 48, D], ['back', 'n', 40, 44, S1], ['back', 's', 40, 40, WD], ['back', 'e', 60, 40, WX], ['mart', 'n', 60, 40, WX]],
  roofs: [[2480, 300, 270, 140, RF(104, 'none', { s: 'white', ph: 14, c1: '#c8c0b0' })]] });

// ---------- the north-east corner: the Lincoln Arms, a concrete slab from the seventies with a breezeway through it ----------
{ const half = (k, x) => ({ [k + 'c']: [x, 392, 245, 56, 'hall'], [k + '1']: [x, 290, 122, 102, k === 'w' ? 'tan' : 'grey'], [k + '2']: [x + 122, 290, 123, 102, k === 'w' ? 'wood' : 'rose'], [k + '3']: [x, 448, 122, 102, k === 'w' ? 'olive' : 'tan'], [k + '4']: [x + 122, 448, 123, 102, k === 'w' ? 'rose' : 'olive'] });
  const op = (k, m) => [[k + '1', 's', 50, 46, D], [k + '2', 's', 74, 46, D], [k + '3', 'n', 50, 46, D], [k + '4', 'n', 74, 46, D], [k + '1', 'e', 52, 48, 'hole'], [k + '3', 'e', 52, 48, D], [k + (m ? '4' : '3'), 's', 36, 44, WB], [k + '1', 'n', 60, 40, WX], [k + '2', 'n', 60, 40, WD], [k + '3', 's', 90, 40, WD], [k + '4', 's', 90, 40, W], [k + 'c', 'w', 28, 46, S1], [k + 'c', 'e', 28, 46, S1]];
  C.building('lin', { style: 'concrete', use: 'home', rooms: { ...half('w', 3070), pass: [3315, 290, 90, 260, 'concrete'], ...half('e', 3405) }, open: [...op('w', 0), ...op('e', 1).filter(q => !(q[0] === 'ec' && q[1] === 'w')), ['ec', 'w', 28, 46, S1], ['pass', 'n', 45, 84, 'bridge'], ['pass', 's', 45, 84, 'bridge'], ['w1', 'w', 50, 40, WD], ['w3', 'w', 50, 40, WX], ['e2', 'e', 50, 40, W], ['e4', 'e', 50, 40, WD]],
    roofs: [[3070, 290, 580, 260, RF(178, 'slab', { s: 'white', c1: CN, ph: 7, say: '4 ALIVE|HELP US', sx: .5, sy: .72, sz: 42, sign: 'LINCOLN ARMS' })]] }); }

// ---------- between Mill Road and Cooper Lane: the tenement that burned, its north half open to the sky ----------
C.building('bur', { style: 'charwall', inner: 'charwall', use: 'home', rooms: { yd: [2905, 1150, 185, 110, 'charred'], m: [2905, 1260, 185, 90, 'charred'], s1: [2905, 1350, 100, 140, 'darkwood'], s2: [3005, 1350, 85, 140, 'lino'] },
  open: [['yd', 'n', 60, 70, 'hole'], ['yd', 'e', 60, 60, 'hole'], ['yd', 's', 60, 80, 'hole'], ['m', 'w', 46, 56, 'hole'], ['m', 'e', 46, 46, WB], ['m', 's', 40, 48, D], ['m', 's', 140, 60, 'hole'], ['yd', 'w', 50, 40, WX], ['yd', 'n', 140, 40, WX], ['s1', 'e', 90, 48, D], ['s1', 's', 60, 48, S1], ['s2', 's', 44, 40, WD], ['s1', 'w', 60, 40, WD], ['s2', 'e', 70, 40, WX]],
  roofs: [[2905, 1350, 185, 140, RF(156, 'burnt', { c1: '#4c3a36', tp: 'tar' })]] });

// ---------- east of Cooper Lane: Prospect Arms, an L round a yard ----------
C.building('pro', { style: 'brick', color: BR.ochre, use: 'home', rooms: { p1: [3350, 962, 130, 138, 'wood'], h: [3480, 962, 60, 138, 'hall'], p2: [3540, 962, 110, 138, 'tan'], p3: [3350, 1100, 130, 112, 'kitchen'], p4: [3350, 1212, 130, 118, 'rose'] },
  open: [['h', 'n', 30, 48, S1], ['h', 's', 30, 48, S1], ['p1', 'e', 90, 48, D], ['p2', 'w', 50, 48, D], ['p1', 's', 60, 48, D], ['p3', 's', 60, 48, D], ['p4', 's', 40, 46, S1], ['p3', 'e', 60, 46, S1], ['p2', 's', 60, 46, WB], ['p1', 'n', 40, 40, W], ['p1', 'n', 100, 40, WD], ['p2', 'n', 56, 40, WX], ['p1', 'w', 60, 40, WX], ['p3', 'w', 56, 40, WD], ['p4', 'w', 56, 40, W], ['p4', 'e', 60, 40, WX], ['p4', 's', 100, 34, WD], ['p2', 'e', 60, 40, WD]],
  roofs: [[3350, 962, 300, 138, RF(160, 'walkup', { grp: 'pro', c1: BR.ochre, sign: 'PROSPECT ARMS' })], [3350, 1100, 130, 230, RF(160, 'walkup', { grp: 'pro', c1: BR.ochre, fe: 'e' })]] });

// ---------- by the tracks: Baker Paper under its bow roof, somebody's home now ----------
C.building('bak', { style: 'brick', color: BR.pale, use: 'warehouse', rooms: { hall: [2640, 1962, 290, 196, 'concrete'], sq: [2640, 2158, 150, 104, 'mill'], of: [2790, 2158, 140, 104, 'lino'] }, looks: { mill: ['plank', '#6b5844'] },
  open: [['hall', 'w', 100, 92, 'rollup', '#6f7a80'], ['hall', 'e', 60, 52, S1], ['hall', 'n', 70, 56, S2], ['hall', 'n', 180, 44, WX], ['hall', 'n', 240, 44, WD], ['sq', 'n', 70, 52, D], ['of', 'n', 70, 48, D], ['sq', 'e', 60, 46, 'hole'], ['of', 's', 60, 48, S1], ['sq', 's', 50, 46, WB], ['sq', 's', 110, 40, WX], ['of', 's', 112, 36, WD], ['hall', 'e', 140, 44, WX], ['of', 'e', 50, 40, WD]],
  roofs: [[2640, 1962, 290, 300, RF(116, 'paper', { c1: BR.pale, bow: 1, sign: 'BAKER PAPER CO.' })]] });

// ---------- south of Elm Street: the Carver, a T of flats ----------
C.building('car', { style: 'brick', color: BR.brown, use: 'home', rooms: { a: [150, 2330, 160, 112, 'grey'], h: [310, 2330, 150, 112, 'hall'], b: [460, 2330, 160, 112, 'wood'], c: [320, 2442, 130, 82, 'olive'], d: [320, 2524, 130, 82, 'rose'] },
  open: [['h', 'n', 75, 60, S2], ['h', 'w', 56, 48, D], ['h', 'e', 56, 48, D], ['c', 'n', 65, 48, D], ['d', 'n', 40, 46, D], ['d', 's', 65, 46, S1], ['a', 's', 60, 46, WB], ['b', 's', 110, 46, S1], ['c', 'e', 40, 40, WX], ['c', 'w', 40, 40, WD], ['d', 'w', 40, 40, WX], ['d', 'e', 40, 40, WD], ['a', 'n', 50, 40, WD], ['a', 'n', 116, 40, WX], ['b', 'n', 46, 40, W], ['b', 'n', 112, 40, WD], ['a', 'w', 56, 40, WX], ['b', 'e', 56, 40, W], ['b', 's', 46, 40, WX], ['a', 's', 126, 36, WD]],
  roofs: [[150, 2330, 470, 112, RF(146, 'walkup', { grp: 'car', c1: BR.brown, sign: 'THE CARVER' })], [320, 2442, 130, 164, RF(146, 'walkup', { grp: 'car', c1: BR.brown })]] });
// (beside it a block the city condemned years ago: shut, boards on every window)
C.zone('con').wall(767, 2427, 186, 206, 'sealed'); C.feature('roof', 767, 2427, 186, 206, RF(152, 'walkup', { c1: BR.dark, sealed: 1, fe: 's' }));
// ---------- five lock-up garages behind the crescent ----------
C.zone('gar').wall(2187, 2597, 376, 96, 'sealed'); C.feature('roof', 2187, 2597, 376, 96, RF(76, 'garages', { c1: '#8a7a66', ph: 5, sealed: 1 }));

// ---------- on the roofs (from each roof's north-west corner) ----------
for (const [b, i, L] of [
  ['shop', 0, [['bulk', 42, 42], ['vent', 132, 70], ['acr', 96, 150]]], ['shop', 1, [['chim', 30, 40], ['skyr', 100, 110], ['dish', 150, 190]]], ['shop', 2, [['acr', 60, 60], ['vent', 140, 90], ['bill', 90, 190, { n: 0 }]]], ['shop', 3, [['chim', 150, 40], ['hatchr', 60, 90], ['ant', 120, 170]]],
  ['ald', 0, [['bulk', 60, 38], ['tank', 225, 46], ['ant', 316, 34], ['dish', 404, 50]]], ['ald', 1, [['chim', 110, 48], ['vent', 44, 56]]], ['ald', 2, [['wash', 72, 50]]],
  ['r1', 0, [['chim', 104, 50]]], ['r2', 0, [['chim', 104, 60], ['dish', 40, 120]]], ['r3', 0, [['chim', 104, 50], ['ant', 40, 70]]], ['r4', 0, [['chim', 104, 60], ['hatchr', 40, 60]]], ['r5', 0, [['chim', 100, 50], ['ant', 40, 100]]],
  ['td1', 0, [['chim', 112, 56], ['ant', 40, 120]]], ['td2', 0, [['chim', 40, 60], ['dish', 110, 140]]], ['td4', 0, [['chim', 112, 56], ['hatchr', 40, 60]]], ['td5', 0, [['chim', 40, 60], ['ant', 112, 60]]], ['td7', 0, [['chim', 112, 60], ['dish', 44, 146]]],
  ['cor', 0, [['acr', 60, 60], ['vent', 200, 60], ['bill', 130, 206, { n: 1 }]]],
  ['gcw', 0, [['bulk', 44, 40], ['camp', 72, 118], ['chim', 116, 176]]], ['gcn', 0, [['bulk', 60, 50], ['tank', 170, 70], ['wash', 268, 62], ['dish', 314, 130], ['vent', 96, 130]]], ['gce', 0, [['coop', 62, 60], ['chim', 100, 120], ['ant', 40, 170]]],
  ['mil', 1, [['skyr', 70, 70], ['skyr', 180, 70], ['acr', 60, 190], ['vent', 150, 210], ['hatchr', 206, 300], ['bulk', 66, 320]]], ['mil', 2, [['vent', 50, 60]]],
  ['mot', 0, [['acr', 120, 60], ['acr', 352, 60], ['acr', 584, 60], ['vent', 236, 56], ['vent', 468, 60]]], ['mot', 1, [['acr', 60, 110]]], ['mot', 2, [['acr', 70, 50]]], ['gas', 0, [['acr', 80, 56], ['vent', 210, 60]]],
  ['lin', 0, [['bulk', 110, 60], ['bulk', 470, 60], ['acr', 220, 70], ['acr', 360, 70], ['camp', 420, 180], ['ant', 300, 60], ['dish', 60, 180], ['dish', 540, 190], ['vent', 180, 190]]], ['bur', 0, [['chim', 140, 60]]],
  ['pro', 0, [['bulk', 60, 60], ['tank', 170, 66], ['dish', 260, 80]]], ['pro', 1, [['wash', 64, 70], ['chim', 100, 170]]], ['car', 0, [['chim', 40, 50], ['bulk', 130, 50], ['tank', 250, 54], ['ant', 420, 50]]], ['car', 1, [['vent', 40, 60], ['skyr', 72, 114]]]
]) C.top(b, i, L);
C.top('con', [767, 2427], [['bulk', 50, 50], ['chim', 150, 60], ['chim', 40, 150]]); C.top('td3', [3534, 1524], [['chim', 110, 60]]); C.top('td6', [1476, 2536], [['chim', 40, 60], ['ant', 110, 110]]); C.top('row', [-5, 1847], [['chim', 100, 50]]);

// ================= what stands in the rooms =================
// B1, B2: a piece's first and second look (var). Every room says who lived there and how it ended; everything stands with its back to a wall and out of the ways in
const B1 = { var: .1 }, B2 = { var: .8 }, F = C.fit, MK = C.mark, at = (kind, x, y, q) => ['c', kind, [x, y], q];
// ---------- the shops ----------
F('shop.suds', [['w', 'washer', 30], ['w', 'washer', 66], ['w', 'washer', 128], ['e', 'washer', 76], ['e', 'washer', 112], ['n', 'washer', 40], ['n', 'washer', 78], at('table', 92, 104), at('cart', 62, 132), ['e', 'chair', 148]]); F('shop.sudsb', [['w', 'msink', 34], ['n', 'cabinet', 84], ['e', 'garageshelf', 34], at('bucket', 96, 46)]);
F('shop.pawn', [['e', 'display', 92], ['n', 'bookshelf', 96], ['n', 'bookshelf', 150], ['w', 'tvs_s', 96], ['w', 'tv_crt', 128, B2], at('checkout', 100, 112)]); F('shop.pawnb', [['w', 'safe', 34], ['n', 'fcab', 112], ['n', 'fcab', 138], ['e', 'box', 22], ['e', 'box', 44]]);
F('shop.liq', [['w', 'wineshelf', 84], ['n', 'fridge', 58], ['e', 'wineshelf', 84], at('checkout', 88, 128), ['s', 'candy', 92]]); F('shop.liqb', [['n', 'crate', 92], ['n', 'crate', 122], ['e', 'crate', 24], ['w', 'box', 24], ['w', 'box', 44]]);
F('shop.chk', [at('rdesk_s', 112, 62), ['e', 'atm', 118], ['w', 'chair', 84], ['w', 'chair', 104], ['s', 'plant', 166]]); F('shop.chkb', [['e', 'safe', 34], ['n', 'sdesk', 122], at('ochair', 122, 48), ['n', 'fcab', 86]]);
MK('shop.suds', [['clothes', 90, 60], ['puddle', 40, 100]]); MK('shop.pawn', [['glass', 120, 140], ['paper', 70, 80]]); MK('shop.liq', [['glass', 60, 116], ['bloodsmear', 120, 108]]); MK('shop.chk', [['papers', 96, 90], ['bloodpool', 60, 118]].map(q => q[0] === 'papers' ? ['paper', q[1], q[2]] : q)); MK('shop.liqb', [['deadz', 80, 40, { options: { z: '0', pool: 1 } }]]);
// ---------- the Aldine ----------
F('ald.a1', [['n', 'kc_long', 40], ['n', 'kc_range', 90], ['n', 'kfridge', 158], ['w', 'ktable_s', 62], at('chair', 48, 72, { rot: 70 })]); F('ald.b1', [['n', 'sofa3', 80], ['e', 'tv_crt', 60, B1], at('coffeetable', 96, 72), ['n', 'bookshelf', 144]]);
F('ald.a2', [['n', 'bed', 30], ['w', 'nstand', 74], ['s', 'dress_w', 98]]); F('ald.b2', [['e', 'tub', 30], ['e', 'toilet', 70], ['n', 'msink', 92], ['s', 'mattress', 60, B2]]); F('ald.lob', [['w', 'mail', 16], ['e', 'chair', 18], ['s', 'trash', 16]]);
MK('ald.a1', [['cans', 70, 70]]); MK('ald.a2', [['clothes', 86, 50], ['bloodtrail', 80, 60]]); MK('ald.lob', [['paper', 40, 52], ['leaves', 70, 30]]); MK('ald.b1', [['toy', 60, 80]]);
// ---------- the row houses: one of them held three days (r4), one burned its furniture (r2) ----------
F('r1.f', [['w', 'sofa2', 44], ['e', 'tv_crt', 30, B1], ['n', 'dress_s', 92]]); F('r1.k', [['w', 'kc_range', 20], ['w', 'kfridge', 52], ['e', 'ktable_s', 56], ['n', 'msink', 30]]);
F('r2.f', [['w', 'mattress', 24, B2], ['e', 'firebarrel', 24], ['s', 'dress_s', 92], ['e', 'chair', 56]]); F('r2.k', [['e', 'kc_long', 40], ['w', 'kfridge', 56], ['n', 'kc_range', 88]]);
F('r3.f', [['n', 'sofa3', 44], ['n', 'tvs_s', 100]]); F('r3.k', [['w', 'kc_long', 40], ['e', 'tub', 34], ['n', 'toilet', 50]]);
F('r4.f', [['w', 'mattress', 26, B2], ['w', 'mattress', 66, B2], ['e', 'box', 20], ['e', 'box', 40], ['n', 'candle', 40]]); F('r4.k', [['e', 'kc_long', 44], ['w', 'kc_range', 56], ['w', 'bucket', 26]]);
F('r5.f', [['w', 'bed', 40], ['e', 'dress_s', 20], ['n', 'recl', 92]]); F('r5.k', [['w', 'kfridge', 20], ['w', 'kc_range', 52], ['n', 'kc_long', 36], ['e', 'chair', 62]]);
MK('r2.f', [['scorch', 70, 50], ['ash', 84, 44]]); MK('r4.f', [['bloodpool', 90, 60], ['bodybag', 70, 24], ['cans', 104, 56]]); MK('r4.k', [['scrawl', 70, 50]]); MK('r3.f', [['bloodtrail', 60, 50]]); MK('r1.f', [['paper', 60, 60]]); MK('r5.f', [['clothes', 70, 60]]);
// ---------- the triple-deckers' ground floors ----------
for (const [n, i] of [['td1', 0], ['td2', 1], ['td4', 2], ['td5', 3], ['td7', 4]]) { const o = i % 2;
  F(n + '.l', [['w', ['sofa3', 'couch', 'sofa2', 'couch', 'sofa3'][i], 38], ['e', 'tv_crt', 34, i === 3 ? B2 : B1], ['n', ['bookshelf', 'dress_w', 'bookshelf', 'dress_s', 'tvs_s'][i], 76], at('coffeetable', 74, 54), ['s', 'chair', o ? 62 : 90]]);
  F(n + '.b', [['n', ['bed', 'mattress', 'bed', 'bed', 'mattress'][i], i % 2 ? 40 : 58, i % 2 ? B2 : {}], ['w', 'nstand', 84], ['w', 'dress_s', 60]]); F(n + '.k', [['w', 'kc_range', 40], ['w', 'kfridge', 72], ['e', 'kc_long', 50], ['s', 'trash', 8]]); }
MK('td1.l', [['blood', 60, 60], ['chalk', 100, 60]]); MK('td2.l', [['toy', 90, 64], ['cobweb', 14, 12]]); MK('td4.l', [['bloodsmear', 60, 40]]); MK('td5.l', [['glass', 110, 50]]); MK('td7.b', [['sheetbody', 40, 70]]); MK('td2.k', [['cans', 36, 60]]);
// ---------- the corner store, and the room behind it where its owner slept ----------
F('cor.shop', [['n', 'fridge', 44], ['n', 'icebox', 210], at('gshelf', 88, 78), at('gshelf', 190, 78), ['s', 'checkout', 166, { gap: 26 }], ['w', 'candy', 40], ['e', 'cartrow', 20]]); F('cor.stock', [['w', 'crate', 40], ['w', 'crate', 72], ['e', 'pbox', 40], ['e', 'box', 76], ['n', 'box', 16]]);
F('cor.own', [['n', 'bed', 24], ['e', 'tv_crt', 88, B1], ['w', 'msink', 20], ['n', 'dress_s', 66]]); F('cor.hall', [['w', 'mail', 20], ['w', 'trash', 90]]); MK('cor.shop', [['cans', 130, 96], ['bloodtrail', 60, 40], ['paper', 220, 60]]); MK('cor.own', [['paper', 50, 60]]);
// ---------- Garden Court: the last ones to hold out here were on the ground floor of the middle house ----------
F('gcw.n', [['w', 'bed', 24], ['e', 'dress_w', 60], ['n', 'nstand', 66], ['s', 'chair', 110]]); F('gcw.s', [['w', 'sofa2', 24], ['e', 'tv_crt', 60, B1], ['n', 'kc_long', 40], ['n', 'kc_range', 128]]); F('gcw.h', [['n', 'bucket', 90], ['s', 'trash', 30]]);
F('gcn.h', [['w', 'ubmbox', 20], ['e', 'mail', 24], ['e', 'trash', 160]]);
F('gcn.b1', [['n', 'bed', 34], ['w', 'dress_s', 24], ['n', 'wardrobe', 72], ['s', 'nstand', 110]]); F('gcn.l1', [['w', 'kc_long', 40], ['n', 'kfridge', 94], ['n', 'kc_range', 126], ['s', 'ktable_s', 72], at('chair', 74, 60, { rot: 160 })]);
F('gcn.b2', [['e', 'bed', 24], ['n', 'mattress', 40, B2], ['s', 'dress_w', 40]]); F('gcn.l2', [['n', 'sofa3', 40], ['e', 'tv_crt', 24, B2], ['s', 'mattress', 40, B2], ['e', 'box', 60], ['e', 'box', 78], ['n', 'candle', 124]]);
F('gce.n', [['n', 'bed', 24], ['e', 'dress_s', 30], ['s', 'tub', 30], ['e', 'toilet', 64]]); F('gce.s', [['e', 'kc_long', 40], ['w', 'kfridge', 66], ['n', 'kc_range', 88], ['s', 'recl', 30]]); F('gce.h', [['s', 'chair', 90]]);
MK('gcn.h', [['bloodtrail', 30, 90], ['paper', 24, 40], ['paper', 40, 120]]); MK('gcn.l2', [['bloodpool', 84, 56], ['bodybag', 110, 40], ['cans', 64, 60]]); MK('gcn.b2', [['clothes', 90, 60]]); MK('gcw.n', [['toy', 80, 50]]); MK('gce.s', [['blood', 66, 44]]); MK('gcw.s', [['cobweb', 126, 10]]);
// ---------- the mill: looms along the walls, the floor in the middle worn by a hundred years of feet; the lofts; the squat; the boiler ----------
F('mil.hall', [['n', 'ubloom', 60], ['n', 'ubloom', 150], ['n', 'ubloom', 240], ['n', 'ubloom', 310], ['n', 'ubloom', 460], ['w', 'ubloom', 250], ['w', 'ubloom', 350], ['w', 'pbox', 40], ['e', 'ubloom', 200], ['e', 'ubloom', 290], ['s', 'crate', 170], ['s', 'crate', 200], ['s', 'barrel', 330], ['s', 'pallet', 480], ['e', 'cabinet', 26], at('forklift', 150, 320, { rot: 24 }), at('pbox', 390, 300), at('pbox', 420, 316), at('ubloom', 230, 190), at('ubloom', 340, 200)]);
F('mil.cor', [['s', 'bucket', 118], ['n', 'pallet', 130]]); F('mil.la', [at('ubstud', 60, 78), ['w', 'pallet', 116], ['e', 'bucket', 116], ['n', 'crate', 16]]);
F('mil.lb', [['n', 'kc_long', 100], ['e', 'kfridge', 86], ['w', 'sofa2', 74], ['s', 'plant', 20], ['e', 'dress_w', 116]]); F('mil.sq', [['w', 'mattress', 40, B2], ['n', 'mattress', 40, B2], ['e', 'mattress', 40, B2], ['w', 'tv_crt', 84, B2], ['e', 'couch', 96], at('firebarrel', 118, 92), ['w', 'cartjunk', 136], ['e', 'fchair', 146], at('fchair', 160, 104, { rot: 100 }), at('bucket', 80, 90)]);
F('mil.boi', [at('ubboil', 78, 116), ['e', 'cabinet', 24], ['w', 'toolbox', 36], ['w', 'barrel', 196], ['e', 'barrel', 200]]);
MK('mil.hall', [['oil', 260, 330], ['drag', 300, 380], ['footprints', 120, 400], ['deadz', 440, 390, { options: { z: '2', pool: 1 } }], ['paper', 180, 270], ['trashpile', 500, 120], ['oilsheen', 100, 250]]); MK('mil.sq', [['cans', 140, 110], ['ash', 118, 104], ['graffiti', 60, 120], ['cardbed', 200, 60]]); MK('mil.la', [['footprints', 70, 100]]); MK('mil.boi', [['oil', 60, 170], ['bloodpool', 100, 190], ['scorch', 40, 120]]);
// ---------- the Sunset Motor Inn ----------
F('mot.m101', [['w', 'bed', 30], ['w', 'nstand', 62], ['w', 'tv_crt', 92, B1], ['n', 'chair', 100, { rot: 200 }]]); F('mot.m102', [['n', 'bed', 90], ['e', 'dress_s', 92], ['n', 'nstand', 62], ['s', 'tv_crt', 82, B2]]); F('mot.m103', [['n', 'bed', 90], ['n', 'bed', 40], ['e', 'dress_s', 84], ['e', 'toilet', 112]]);
F('mot.m104', [['n', 'mattress', 44, B2], ['w', 'dress_s', 62], ['w', 'chair', 88], ['e', 'toilet', 94]]); F('mot.m105', [['n', 'bed', 90], ['e', 'tv_crt', 80, B1], ['e', 'dress_s', 110], ['n', 'nstand', 62]]); F('mot.m106', [['w', 'bed', 30], ['w', 'nstand', 62], ['n', 'tub', 84], ['e', 'toilet', 108]]);
F('mot.m107', [['n', 'bed', 24], ['s', 'nstand', 20], ['w', 'dress_s', 84], ['s', 'tv_crt', 100, B1]]); F('mot.m108', [['w', 'bed', 40], ['w', 'nstand', 74], ['s', 'tub', 88], ['s', 'chair', 24]]);
F('mot.off', [at('rdesk_s', 78, 66), ['n', 'bookshelf', 34], ['e', 'vending', 96], ['w', 'chair', 104], ['s', 'plant', 126], ['e', 'safe', 58]]);
MK('mot.m102', [['bloodpool', 60, 80], ['sheetbody', 60, 76]]); MK('mot.m103', [['clothes', 60, 80], ['trashpile', 90, 40]]); MK('mot.m104', [['cans', 60, 90], ['bloodtrail', 40, 100]]); MK('mot.m106', [['duffel', 60, 84]]); MK('mot.m107', [['blood', 70, 60]]); MK('mot.off', [['paper', 50, 40], ['glass', 70, 118]]); MK('mot.m105', [['scrawl', 60, 90]]);
// ---------- the Gas & Go's shop ----------
F('gas.mart', [['n', 'fridge', 124], at('gshelf', 80, 72), ['w', 'candy', 106], at('checkout', 134, 102)]); F('gas.back', [['w', 'toilet', 24], ['e', 'crate', 74], ['e', 'box', 100], ['s', 'box', 60]]); MK('gas.mart', [['cans', 60, 90], ['glass', 50, 124], ['bloodsmear', 140, 100]]);
// ---------- the Lincoln Arms: eight flats and what was left in them ----------
F('lin.w1', [['n', 'bed', 24], ['w', 'dress_s', 84], ['n', 'nstand', 94]]); F('lin.w2', [['n', 'sofa2', 92], ['e', 'tv_crt', 66, B1], ['n', 'bookshelf', 24], ['e', 'chair', 92]]); F('lin.w3', [['w', 'kc_sink', 32], ['n', 'kc_range', 100], ['e', 'kfridge', 90], ['s', 'chair', 84]]); F('lin.w4', [['s', 'couch', 40], ['e', 'tv_crt', 44, B2], ['e', 'box', 74]]);
F('lin.e1', [['n', 'kc_long', 40], ['w', 'kfridge', 60], ['n', 'kc_range', 102]]); F('lin.e2', [['n', 'bed', 24], ['e', 'dress_w', 60], ['n', 'nstand', 98]]); F('lin.e3', [['w', 'tub', 60], ['w', 'toilet', 28], ['s', 'msink', 60]]); F('lin.e4', [['e', 'sofa2', 36], ['s', 'tvs_s', 66], ['w', 'plant', 40]]);
F('lin.wc', [['n', 'ubmbox', 120], ['s', 'trash', 120]]); F('lin.ec', [['n', 'ubmbox', 120], ['s', 'chair', 120]]); F('lin.pass', [['w', 'bags', 26], ['e', 'cartjunk', 150, { slide: 60 }], ['w', 'mattress', 190, B1]]);
MK('lin.w1', [['bloodtrail', 60, 70]]); MK('lin.w4', [['cans', 60, 60], ['bodybag', 70, 40]]); MK('lin.wc', [['bloodtrail', 60, 30], ['paper', 130, 36]]); MK('lin.ec', [['paper', 60, 30], ['scrawl', 180, 30], ['bloodpool', 200, 34]]); MK('lin.e2', [['toy', 70, 60]]); MK('lin.pass', [['graffiti', 46, 120], ['trashpile', 40, 220], ['puddle', 50, 60]]); MK('lin.e3', [['bloodsmear', 70, 50]]);
// ---------- the tenement that burned ----------
F('bur.yd', [['n', 'chimney', 120, { slide: 40 }], at('fridgex', 146, 96, B2), ['w', 'rubble', 80]]); F('bur.m', [['n', 'toilet', 122], ['s', 'rubble', 90]]); F('bur.s1', [['w', 'mattress', 90, B1], ['e', 'dress_s', 38], ['e', 'chair', 128]]); F('bur.s2', [['e', 'kc_long', 70], ['e', 'kc_range', 120]]);
MK('bur.yd', [['scorchround', 90, 60], ['ash', 60, 80], ['ash', 140, 70], ['debris', 40, 40]]); MK('bur.m', [['scorch', 70, 44], ['ash', 120, 50], ['bones', 160, 40]]); MK('bur.s1', [['ash', 50, 60], ['scorch', 40, 30]]); MK('bur.s2', [['scorch', 40, 60], ['ash', 44, 100]]);
// ---------- Prospect Arms ----------
F('pro.p1', [['n', 'sofa3', 70], ['w', 'tv_crt', 100, B1], at('coffeetable', 66, 70), ['e', 'bookshelf', 30]]); F('pro.p2', [['n', 'bed', 24], ['e', 'dress_w', 104], ['e', 'dress_t', 22], ['w', 'nstand', 90]]); F('pro.p3', [['w', 'kc_long', 40], ['w', 'kc_range', 90], ['n', 'kfridge', 108]]); F('pro.p4', [['w', 'bed', 60], ['e', 'tub', 88], ['e', 'toilet', 26], ['w', 'chair', 96]]);
F('pro.h', [['e', 'mail', 96]]); MK('pro.p1', [['cans', 90, 90], ['blood', 60, 110]]); MK('pro.p2', [['clothes', 60, 80]]); MK('pro.h', [['paper', 30, 60], ['bloodsmear', 30, 110]]); MK('pro.p4', [['bloodpool', 70, 60]]); MK('pro.p3', [['cans', 70, 60]]);
// ---------- Baker Paper: the rolls that were never sent, and who moved in ----------
F('bak.hall', [['n', 'ubroll', 130], ['n', 'ubroll', 216], ['e', 'ubroll', 154], ['w', 'pallet', 24], ['s', 'pbox', 30], ['s', 'pbox', 130], at('pbox', 168, 104)]); F('bak.sq', [['w', 'mattress', 36, { ...B2, on: 1 }], ['w', 'firebarrel', 86], ['e', 'tv_crt', 20, B2], ['e', 'fchair', 92]]); F('bak.of', [['e', 'officedesk', 40], ['n', 'fcab', 18], at('ochair', 92, 52), ['s', 'box', 20]]);
MK('bak.hall', [['drag', 120, 110], ['oil', 60, 90], ['paper', 180, 60], ['paper', 220, 130], ['footprints', 90, 140]]); MK('bak.sq', [['cans', 70, 60], ['ash', 60, 80]]); MK('bak.of', [['paper', 70, 60], ['bloodtrail', 60, 40]]);
// ---------- the Carver ----------
F('car.h', [['n', 'ubmbox', 22], ['n', 'chair', 128], ['s', 'trash', 20], ['s', 'mail', 120]]); F('car.a', [['n', 'bed', 24], ['w', 'dress_s', 90], ['n', 'sofa2', 90], ['s', 'tv_crt', 20, B1]]); F('car.b', [['n', 'kc_long', 78], ['n', 'kc_range', 140], ['s', 'tub', 40], ['e', 'ktable_s', 60]]);
F('car.c', [['w', 'sofa2', 40], ['e', 'tv_crt', 40, B2], ['s', 'chair', 96]]); F('car.d', [['n', 'bed', 96], ['w', 'dress_s', 40], ['s', 'nstand', 20]]); MK('car.h', [['paper', 60, 50], ['bloodtrail', 90, 80]]); MK('car.a', [['clothes', 100, 70]]); MK('car.b', [['bloodpool', 90, 70], ['deadz', 86, 60, { options: { z: '1', pool: 1 } }]]); MK('car.c', [['chalk', 70, 50]]); MK('car.d', [['toy', 60, 60]]);

// ================= the ground =================
// what each block is paved with: old asphalt, cracked slabs, brick setts, gravel, bare dirt; the rest is olive scrub. The shapes run on under the streets, so a block's ground
// ends where its street does. O: the order (a later shape lies over an earlier one)
C.zone('gr');
const lot = (kind, pts, q = {}) => C.path(kind, pts, { sharp: q.sharp, order: q.o || 0, color: q.color, options: q.options }), old = s => ({ s });
lot('oldpave', [[0, 0], [C.W, 0], [C.W, C.H], [0, C.H]], { sharp: true, o: -20, options: old('scrub') });
// under the freeway no rain falls and nothing grows
{ const { offset } = require('../lib/city-gen'), { smooth } = require('../map-plan'), F = smooth(FWY, false).filter((p, i) => i % 6 === 0 && p[1] > 170 && p[0] > -40); lot('oldpave', offset(F, 118).concat(offset(F, -118).reverse()), { sharp: true, options: old('cinder') }); }
// behind and before the shops
lot('oldpave', [[440, 1010], [600, 830], [760, 760], [920, 850], [1120, 960], [1300, 1000], [1290, 1300], [1240, 1480], [1190, 1500], [1000, 1240], [820, 1160], [640, 1100], [470, 1090]], { sharp: true, options: old('asphalt') });
lot('oldpave', [[320, 1296], [470, 1296], [470, 1298], [650, 1298], [650, 1324], [830, 1324], [830, 1372], [1010, 1372], [1010, 1448], [1190, 1448], [1290, 1500], [1290, 1640], [1000, 1530], [780, 1430], [520, 1360], [320, 1340]], { sharp: true, options: { s: 'flags', cw: 60, ch: 60 } });
lot('oldpave', [[40, 1120], [220, 1090], [400, 1110], [430, 1230], [300, 1290], [110, 1280]], { options: old('dirt') });
// the block between Mill Road and Elm Street: a paved lane behind the houses, bare yards, the half court
lot('oldpave', [[120, 1764], [330, 1752], [660, 1770], [860, 1800], [866, 2010], [800, 2120], [764, 2120], [764, 1880], [640, 1846], [380, 1832], [120, 1828]], { sharp: true, options: old('asphalt') });
lot('oldpave', [[330, 1656], [500, 1656], [500, 1764], [330, 1764]], { sharp: true, options: { s: 'flags', cw: 57, ch: 54 }, o: 1 });
lot('oldpave', [[340, 1500], [490, 1500], [490, 1562], [340, 1562]], { sharp: true, options: { s: 'flags', cw: 50, ch: 40 }, o: 1 });
lot('oldpave', [[1060, 1770], [1200, 1830], [1240, 1910], [1090, 1930], [1050, 2090], [1070, 2180], [940, 2130], [900, 2020], [1050, 1990]], { options: old('dirt') });
C.area('court', 676, 1590, 176, 170, { options: { s: 'none' } }); C.area('paving', 664, 1578, 200, 194, { options: { s: 'asphalt', cracks: 1, curb: 0 }, order: -4 });
// the court in the crescent: slabs worn hollow, a sand pit
lot('oldpave', [[1746, 1990], [2268, 1990], [2268, 2400], [1746, 2400]], { sharp: true, options: { s: 'flags', cw: 74, ch: 70 } });
C.area('sandlot', 1880, 2236, 190, 104, { options: { tufts: 1 } });
// the mill's yard: setts to the south and round the boiler house, cinders and weeds to the north
lot('oldpave', [[1450, 1492], [2470, 1492], [2540, 1560], [2560, 1640], [2440, 1730], [2200, 1790], [1850, 1820], [1560, 1780], [1400, 1690], [1380, 1600]], { sharp: true, options: old('setts') });
lot('oldpave', [[1400, 930], [1560, 850], [1900, 820], [2280, 850], [2560, 1000], [2690, 1090], [2620, 1360], [2560, 1540], [2460, 1500], [2460, 1240], [2310, 1236], [2310, 1096], [2060, 1096], [2060, 1036], [1530, 1036], [1530, 1494], [1390, 1500]], { sharp: true, options: old('cinder') });
// the motel's court and the gas station's apron
lot('oldpave', [[1400, 250], [2190, 250], [2200, 520], [2230, 700], [2100, 690], [1900, 680], [1700, 690], [1560, 715], [1470, 760], [1400, 700]], { sharp: true, options: old('asphalt') });
lot('oldpave', [[2420, 280], [2990, 280], [3000, 640], [2960, 860], [2800, 1000], [2640, 900], [2420, 790]], { sharp: true, options: { s: 'flags', cw: 96, ch: 96 } });
lot('oldpave', [[2230, 330], [2390, 300], [2410, 470], [2380, 700], [2280, 690], [2220, 540]], { options: old('dirt') });
// the Lincoln Arms' lot, its path and what was lawn
lot('oldpave', [[3040, 566], [3300, 566], [3300, 760], [3050, 800]], { sharp: true, options: old('asphalt') });
lot('oldpave', [[3315, 548], [3405, 548], [3405, 740], [3315, 740]], { sharp: true, options: { s: 'flags', cw: 45, ch: 48 }, o: 1 });
lot('oldpave', [[3010, 230], [3840, 230], [3840, 290], [3010, 290]], { sharp: true, options: { s: 'flags', cw: 90, ch: 60 } });
lot('oldpave', [[3440, 590], [3620, 575], [3680, 640], [3560, 680], [3430, 670]], { options: old('dirt') });
// soot, ash and mud round the tenement that burned
lot('oldpave', [[2850, 1090], [3020, 1060], [3150, 1120], [3130, 1330], [3110, 1500], [3060, 1720], [2900, 1740], [2790, 1620], [2820, 1380]], { options: old('dirt') });
// east of Cooper Lane: a yard of slabs, dirt drives between the triple-deckers, the garden
lot('oldpave', [[3480, 1100], [3660, 1100], [3660, 1330], [3480, 1330]], { sharp: true, options: { s: 'flags', cw: 60, ch: 58 } });
lot('oldpave', [[3230, 1440], [3340, 1430], [3520, 1440], [3532, 1700], [3480, 1800], [3300, 1760], [3240, 1600]], { options: old('dirt') });
// Baker Paper's loading yard; Ace Salvage; behind the garages; the drives south of the crescent; the Carver's court
lot('oldpave', [[2550, 1900], [2700, 1850], [2990, 1930], [3000, 2380], [2860, 2400], [2600, 2320], [2560, 2200]], { sharp: true, options: old('asphalt') });
lot('oldpave', [[3180, 2050], [3840, 2060], [3840, 2560], [3400, 2530], [3190, 2490]], { sharp: true, options: old('cinder') });
lot('oldpave', [[2110, 2540], [2600, 2520], [2660, 2600], [2660, 2800], [2140, 2800]], { sharp: true, options: old('asphalt') });
lot('oldpave', [[2660, 2560], [2900, 2590], [2920, 2760], [2860, 2860], [2660, 2850]], { options: old('dirt') });
lot('oldpave', [[1180, 2400], [1420, 2420], [1470, 2560], [1690, 2560], [1900, 2600], [1890, 2800], [1660, 2800], [1420, 2740], [1200, 2700]], { options: old('dirt') });
lot('oldpave', [[140, 2440], [320, 2440], [320, 2600], [140, 2600]], { sharp: true, options: { s: 'flags', cw: 60, ch: 54 } });
lot('oldpave', [[450, 2446], [640, 2440], [740, 2520], [700, 2680], [480, 2660]], { options: old('dirt') });

// the ways people have trodden across the lots since long before
const way = (pts, w = 34) => C.path('trodden', pts, { width: w });
way([[1120, 1640], [1090, 1760], [1070, 1900], [1040, 2010]]); way([[1320, 1800], [1290, 1890], [1180, 1910], [1080, 1960]], 28); way([[664, 1700], [560, 1790], [420, 1800], [250, 1796]], 30); way([[1420, 800], [1380, 700], [1430, 640]], 28);
way([[2260, 700], [2330, 560], [2350, 420], [2300, 320], [2180, 250]]); way([[2860, 1080], [2800, 1240], [2830, 1420], [2880, 1560], [3010, 1620], [3130, 1640]]); way([[3240, 1500], [3300, 1460], [3500, 1450], [3710, 1480]], 30);
way([[3440, 740], [3480, 660], [3620, 620], [3760, 640]], 28); way([[1190, 2400], [1210, 2560], [1200, 2720], [1420, 2760], [1690, 2810], [1930, 2790]]); way([[640, 2460], [710, 2560], [700, 2680], [520, 2700], [470, 2620]], 30);
way([[960, 2360], [1050, 2440], [1110, 2560], [1080, 2680]], 28); way([[2640, 2560], [2680, 2620], [2670, 2760], [2600, 2820]], 30); way([[60, 1160], [220, 1180], [420, 1160]], 30); way([[1380, 1000], [1500, 960], [1800, 930], [2100, 940], [2360, 1010]], 40);

// ================= the finished file =================
const map = C.done();
if (arg('plan')) {
  const NAMES = [['CAMP UNDER THE FREEWAY', 420, 900], ['SUDS  PAWN  LIQUOR  CHECKS', 830, 1250], ['THE ALDINE', 415, 1610], ['ROW HOUSES', 440, 1950], ['TRIPLE-DECKER', 959, 1890], ['CORNER MART', 1240, 2060], ['GARDEN COURT', 2006, 2100], ['HOLLOWAY MILL', 1795, 1250], ['LOFTS', 2185, 1290], ['BOILER', 2385, 1370], ['SUNSET MOTOR INN', 1790, 365], ['GAS & GO', 2615, 370], ['LINCOLN ARMS', 3360, 420], ['BURNT', 2997, 1210], ['TENEMENT', 2997, 1420], ['PROSPECT ARMS', 3500, 1030], ['BAKER PAPER', 2785, 2060], ['ACE SALVAGE', 3520, 2300], ['THE CARVER', 385, 2385], ['GARAGES', 2375, 2645], ['TRIPLE-DECKERS', 1550, 2660], ['TRIPLE-DECKERS', 3520, 1610], ['CONDEMNED', 860, 2530], ['HALF COURT', 764, 1680], ['DRAINED POOL', 1760, 560], ['GARDEN', 1070, 2560]].map(q => [q[1], q[2], q[0], 2]);
  const ST = [['MILL RD', 700, 1450], ['KILN ST', 1336, 1290], ['GARDEN CRES', 1990, 2462], ['ELM ST', 960, 2255], ['DEPOT ST', 2900, 2500], ['COOPER LN', 3222, 1300], ['WEIR ST', 2010, 2720], ['TANNERY ST', 500, 600], ['MILL RD', 2716, 1330], ['MILL RD', 3500, 768]].map(q => [q[1], q[2], q[0], 2, '#ffe070']);
  const TINT = { shops: '#c8943c', store: '#c8943c', motel: '#c07a4a', mill: '#8a5a50', warehouse: '#8a5a50' };
  planPicture(map, { out: path.resolve(arg('plan')), scale: +(arg('scale') || .42), bare: A.includes('--bare'), labels: NAMES.concat(ST), tint: f => { const u = Object.values(C.buildings).find(b => b.list.some(r => f.x < r.x + r.w && f.x + f.w > r.x && f.y < r.y + r.h && f.y + f.h > r.y)); return TINT[u && u.res] || (f.options.up === 'garages' ? '#7a7064' : '#b0705c'); } });
}
for (const n of C.notes) console.log('note: ' + n);
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(map)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('urban.json: nothing to do'); else if (A.includes('--dry')) console.log('urban.json: would change'); else { fs.writeFileSync(FILE, t); console.log('urban.json: written, ' + Object.keys(C.M).map(k => C.M[k].length + ' ' + k).join(', ')); } }
module.exports = { C, game, nearest, rnd };
