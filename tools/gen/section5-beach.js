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
