// tools/gen/section5-port.js — Port Mortem (map 21), the whole map file, written from the layout below (the owner, Dec 23, 2026: "a map for section 5 … a railroad coming into a large
// commercial port for loading large shipping containers. Make it complete with all the stuff that would be in a large port like this and make a good amount of area for players to run from
// zombies and have the ability to go on one of the shipping containers ships. Also leave a small dock area in a small bay on the southern side of the map with some smaller tug boat and boats
// around that size."; the same evening, for the survivor boss: "move that bay side with the fishing boats and everything over more to the right because that's where the monster is going to run …
// knock a bunch of the containers out of the way, making an opening for the player"). From north to south: the harbour with the container ship at her berth (her deck is ground one can walk on,
// three ways up to it and a stern ramp from the mole) and a second ship behind her; the quay with its cranes; the container yard, open in the middle, where the boss of wave 20 waits
// (src/js/bosses/george.js, world/s5-port-4.js: the blocks round it are where his containers fall from); the rail yard the railroad runs into; the landside with the gate, the offices, the transit
// shed; the depot of the empties. East of the yard, behind a wall of containers, the small harbour with its piers, tugs and boats: shut until the wall is broken through.
//   node tools/build.js && node tools/gen/section5-port.js [--check] [--plan out.png] [--dry]      writes src/maps/port.json (a second run: "nothing to do")
//   then: node tools/check-map.js src/maps/port.json
// The models and painters: src/js/world/s5-port.js, s5-port-2.js, s5-port-3.js; the railroad: s4-junction.js.
'use strict';
const fs = require('fs'), path = require('path'), { city } = require('../lib/city-gen'), { Sheet, smooth } = require('../map-plan');
const FILE = path.join(__dirname, '../../src/maps/port.json'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const LAYERS = [['terrain', 'Terrain', 'tiles'], ['roads', 'Roads & paths', 'tiles'], ['ground', 'Ground detail'], ['buildings', 'Buildings'], ['walls', 'Walls & collision'], ['env', 'Environmental props'], ['interior', 'Interior props'], ['vehicles', 'Vehicles'], ['effects', 'Effects & lights'], ['spawns', 'Zombie spawns'], ['features', 'Special features']].map(([id, name, kind = 'objects']) => ({ id, name, kind }));
const TW = 128, TH_ = 120, W = TW * 32, H = TH_ * 32;
const C = city({
  id: 'builtin-port', name: 'Port Mortem', width: TW, height: TH_, ground: 'asphalt_worn', lighting: { time: 'seadusk', amount: 0.55 }, layers: LAYERS, created: '2026-12-23T20:00:00.000Z', updated: '2026-12-24T12:00:00.000Z',
  description: 'The end of the railroad and of the mainland: a container port, and the last ship out still at her berth. Everybody came here to leave. The trains stopped in the yard, the cranes stopped with their boxes in the air, and what was in the containers did not stay in the containers.',
  playerStart: { x: 1790, y: 900 }, zombieSpawns: { points: [] }
});
const SPAWN = [], { rnd } = C, R1 = v => Math.round(v * 10) / 10, R0 = Math.round;
const D = Math.PI / 180;
// a path, its order set by the call (lower first)
let ORD = 0; const put = (kind, P, q = {}) => C.path(kind, P, { sharp: true, order: ++ORD, ...q }), box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const ground = (P, s, o = {}, q = {}) => put('prtground', Array.isArray(P[0]) ? P : box(...P), { options: { s, ...o }, ...q }), mark = (P, o = {}, q = {}) => put('prtmark', P, { options: o, ...q });

// ================= where everything lies =================
const QY = 752, DEEP = 80;                                   // the quay's edge; how far down the harbour's water lies
const MOLE = { x: 400, y: 262 };                             // the mole in the north-west: land up to x and from y on
// ---------- the ship: her outline from the stern's north corner, clockwise ----------
const SHIP = { x0: 512, x1: 3150, y0: 212, y1: 642, cy: 427, half: 215, bow: 2690 };
const bowY = x => { const u = Math.max(0, (x - SHIP.bow) / (SHIP.x1 - SHIP.bow)); return SHIP.half * Math.pow(Math.max(0, 1 - Math.pow(u, 2.1)), .74); };
const HULL = (() => { const P = [[512, 248], [518, 230], [534, 218], [560, 212], [SHIP.bow, 212]], n = 17, X = Array.from({ length: n }, (_, i) => SHIP.bow + (SHIP.x1 - SHIP.bow) * Math.sin((i + 1) / n * 90 * D)); for (const x of X) P.push([R1(x), R1(SHIP.cy - bowY(x))]); for (const x of X.slice(0, -1).reverse()) P.push([R1(x), R1(SHIP.cy + bowY(x))]); return P.concat([[SHIP.bow, 642], [560, 642], [534, 636], [518, 624], [512, 606]]); })();
// the harbour's outline, the ship a hole in it (a slit joins the two, at x = 1200 from the map's edge to her side)
const SEA = [[-40, -40], [1200, -40], [1200, 212], ...(() => { const i = HULL.findIndex(p => p[0] === SHIP.bow && p[1] === 212); return HULL.slice(i).concat(HULL.slice(0, i)); })(), [1200, 212], [1200, -40], [W + 40, -40], [W + 40, QY], [MOLE.x, QY], [MOLE.x, MOLE.y], [-40, MOLE.y]];
// ---------- the small harbour in the east: its basin between the wharf (x 3306) and two moles, the way out between their heads, the open sea beyond ----------
const WX = 3306, MX0 = 3830, MX1 = 3950, BY0 = 1200, BY1 = 2190, MO = [1574, 1762];             // the wharf's edge; the moles from … to; the basin's north and south walls; the way out
const BAY = [[WX, BY0], [MX0, BY0], [MX0, MO[0] - 24], [MX0 + 22, MO[0]], [MX1 - 22, MO[0]], [MX1, MO[0] - 24], [MX1, BY0], [W + 40, BY0], [W + 40, BY1], [MX1, BY1], [MX1, MO[1] + 24], [MX1 - 22, MO[1]], [3786, MO[1]], [3764, MO[1] + 24], [3764, 1946], [3786, 1968], [MX0, 1968], [MX0, BY1], [WX, BY1]];
// ---------- the railroad ----------
const { pose, step, flip, track, at, near, lenOf, part, rails } = require('../lib/track-gen'), { T, ST, lay, on } = rails();
const RY = { r1: 2300, r2: 2364, r3: 2540, q: 948 }, RE = 3560;   // the yard's tracks, the one along the quay; where the yard's tracks end
lay('m', track(pose(-40, 2472, -4)).to(pose(520, 2433, -4), .4), 'main');                         // in from the west …
lay('m2', track(pose(520, 2433, -4)).line(210), 'quay');                                          // … over the road, set flush in it …
{ const e = at(T.m2, 1e6); lay('r2', track(pose(e.x, e.y, -4)).to(pose(1140, RY.r2, 0), .45).line(RE - 1140), 'yard'); }
lay('r1', track(on('r2', 920, 2390)).to(pose(1290, RY.r1, 0), .46).line(RE - 1290), 'yard', ['r2']);
lay('r3', track(on('r2', 850, 2398)).to(pose(1260, RY.r3, 0), .46).line(1960), 'rust', ['r2']);
// the branch to the quay: off the main line, round to the north along the yard's west side, round again to the east along the quay under the cranes
{ const p = on('m', 30, 2468), a = track(p).arc(410, -(90 + p.a / D)).line(120); lay('q1', a, 'yard', ['m']); lay('q2', track(a.e).line(560).arc(420, 66).to(pose(990, RY.q, 0), .42).line(2350), 'quay'); }
const QX = T.q2[0][0];                                                                            // the column it runs up on
// ---------- buildings: [x, y, w, h, name] ----------
const BL = { shiphouse: [700, 325, 300, 204, 'HOUSE'], pilots: [60, 560, 230, 170, 'PILOTS'], shop: [28, 1330, 300, 420, 'WORKSHOP'], customs: [900, 2700, 260, 240, 'CUSTOMS'], office: [1290, 2690, 520, 300, 'OFFICES'], shed: [2200, 2672, 960, 340, 'TRANSIT SHED'], master: [2962, 1262, 250, 210, 'HARBOUR MASTER'], cafe: [3340, 3190, 300, 190, 'CAFE'], boats: [2962, 1890, 250, 212, 'BOAT SHED'], repair: [2740, 3230, 290, 240, 'REPAIRS'] };

// ================= the ground =================
C.zone('gr');
put('prtsea', SEA, { id: 'sea', options: { d: DEEP }, order: -40 }); put('prtsea', BAY, { id: 'bay', options: { d: 44 }, order: -39 });
put('prthull', HULL, { id: 'ship', color: '#24303f', options: { t: 'UNSINKABLE TOO', h: 'PORT MORTEM', l: 'HEAVE-HO', a: .9474, b: .464 }, order: -38 });
// the quay's slabs, the yard's asphalt, the rail yard's cinders, the landside, the old harbour's setts, the headlands
ground([[-40, MOLE.y], [MOLE.x, MOLE.y], [MOLE.x, QY], [W + 40, QY], [W + 40, 1152], [-40, 1152]], 'quay', {}, { id: 'g-quay' });
ground([-40, 1152, W + 40, 2208], 'dark', {}, { id: 'g-yard' });
ground([-40, 2208, W + 40, 2640], 'stone', { e: 8 }, { id: 'g-rail' });
ground([-40, 2632, W + 40, 3130], 'lane', { b: 'seam' }, { id: 'g-land' });
// the land in the south: bare earth and grass by the road in and in the south-east, the empties' depot between them
ground([-40, 3120, 760, H + 40], 'dirt', { e: 10 }, { id: 'g-west' }); ground([3250, 3120, W + 40, H + 40], 'dirt', { e: 10 }, { id: 'g-east' });
for (const [n, P, s, e] of [['ga', [[560, 3150], [752, 3150], [742, 3500], [736, H + 40], [560, H + 40]], 'grass', 22], ['gc', [[3700, 3150], [W + 40, 3150], [W + 40, H + 40], [3660, H + 40], [3620, 3700], [3760, 3480]], 'grass', 24], ['gd', [[3290, 3420], [3440, 3404], [3620, 3420], [3590, 3580], [3310, 3600]], 'gravel', 22], ['ge', [[-40, 3150], [330, 3150], [330, H + 40], [-40, H + 40]], 'gravel', 16], ['gf', [[3270, 3680], [3430, 3760], [3560, H + 40], [3262, H + 40]], 'grass', 20]]) ground(P, s, { e }, { id: 'g-' + n });
ground([752, 3118, 3262, H + 40], 'dark', { b: 'seam' }, { id: 'g-depot' });
// the small harbour: setts to the wharf's edge, the moles' slabs, the slip under the boat shed's doors, a patch of grass where the light keeper looks out
ground([2844, 1152, WX, BY1 + 18], 'setts', { b: 'none' }, { id: 'g-wharf' }); ground([MX0, 1150, MX1, MO[0]], 'quay', {}, { id: 'g-mole1' }); ground([3236, 1150, W + 40, BY0], 'quay', {}, { id: 'g-qedge' });
ground([[3786, MO[1]], [MX1, MO[1]], [MX1, BY1 + 18], [MX0, BY1 + 18], [MX0, 1968], [3786, 1968], [3764, 1946], [3764, MO[1] + 24]], 'quay', {}, { id: 'g-mole2' });
ground([WX, BY1, W + 40, 2236], 'slab', { b: 'seam' }, { id: 'g-south' }); ground([[3860, 2232], [W + 40, 2226], [W + 40, 2470], [3990, 2500], [3880, 2420]], 'grass', { e: 18 }, { id: 'g-look' });
ground([3208, 1934, WX, 2058], 'slab', { b: 'seam' }, { id: 'g-slip' }); for (const y of [1976, 2016]) put('prtcrail', [[3208, y], [WX - 1, y]], { id: 'slip' + y, width: 12, order: 48 });
// ---------- roads: the one in from the south, the gate, over the rails and up the yard's west side; the harbour road along the wharf; a lane east of the rail yard ----------
const RIN = smooth([[430, H + 60], [430, 3560], [452, 3330], [560, 3160], [630, 3040], [630, 2900]], false), off = (P, d) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * d, p[1] + (b[0] - a[0]) / l * d]; });
const strip = (P, w) => off(P, -w / 2).concat(off(P, w / 2).reverse());
ground(strip(RIN, 176), 'lane', { b: 'kerb' }, { id: 'r-in' }); ground([466, 2632, 826, 3060], 'slab', { b: 'seam' }, { id: 'r-gate' });
ground([546, 2196, 714, 2652], 'slab', { b: 'none' }, { id: 'r-cross' });
ground([[700, 3024], [W + 40, 3024], [W + 40, 3118], [700, 3118]], 'dark', { b: 'kerb' }, { id: 'r-wharf' });
ground([3640, 2232, 3800, 3040], 'dark', { b: 'seam' }, { id: 'r-east' });
// ---------- the rails ----------
for (const k in T) put('jnctrack', T[k], { id: 't-' + k, options: { st: ST[k] }, order: 60 });
put('prtcrail', [[430, 815], [W + 40, 815]], { id: 'cr1', order: 50 }); put('prtcrail', [[430, 1081], [W + 40, 1081]], { id: 'cr2', order: 50 });

// ================= containers =================
// a block by its north-west corner: rows from north to south, how many high at each bay. Rows to the south stand high, those to the north low, so that nobody is lost behind a block
// (rot 90: its rows go from east to west, its boxes stand north and south)
const BLK = []; const block = (x, y, t, q = {}) => { const R = t.split('/'), nb = Math.max(...R.map(r => r.length)), w = nb * 194 - 6, d = R.length * 54 - 4, up = q.rot === 90; BLK.push([x, y, up ? d : w, up ? w : d, up ? 1 : 0, nb, R.length]); return C.prop('prtstk', x + (up ? d : w) / 2, y + (up ? w : d) / 2, { text: t, var: .2, ...q }); };
C.zone('ya');
const YA = 1196, YB = 1556, YC = 1916;
block(730, YA, '111/121/222/332'); block(730, YB, '11/12/22/23'); block(730, YC, '111/122/223/333');
// ---------- the ring: the blocks round the yard's open middle (x 1812 to 2790, y 1300 to 2024). Six ways lead in: two from the quay, two from the west, two from the rail yard. At wave 20 boxes
// from the tops of these blocks fall into them (src/js/world/s5-port-4.js names each block by its place here) ----------
block(1430, YA, '112/223/330/330'); block(1430, YB, '12/22/33/33'); block(1430, YC, '110/220/332/333');
block(2140, YA, '23/33'); block(2140, 2024, '22/33'); block(2656, 1202, '2/3/3'); block(2656, 1964, '2/3/3');
// the wall between the yard and the small harbour: boxes on end to the sea, three deep; its middle bay is the one that will be broken through. Boxes and a fence shut the wharf off to the north and south
block(2790, 1374, '2/3/3', { rot: 90 }); block(2790, 1568, '2/2/3', { rot: 90 }); block(2790, 1762, '3/2/3', { rot: 90 });
block(2850, YA, '23'); block(2850, 2118, '32'); put('chain', [[3236, 1222], [WX - 1, 1222]], { order: 0 });
// ---------- the empties' depot in the south ----------
C.zone('dpt');
const YD = 3206, YE = 3560;
block(800, YD, '111/122/223/333'); block(1506, YD, '11/12/23/33'); block(2020, YD, '111/112/223/333');
block(800, YE, '11/21/22/33'); block(1312, YE, '111/121/232/333'); block(2020, YE, '11/12/22/33');
// the slots painted under them, a footing of pavers under each block
C.zone('gs'); for (const [x, y, w, d] of BLK) { ground([x - 10, y - 10, x + w + 10, y + d + 10], 'pave', { b: 'none' }, { order: 20 }); }
{ let n = 0; for (const [x, y, w, d, up, nb, nr] of BLK) { const nx = up ? nr : nb, ny = up ? nb : nr; C.area('prtslots', x - 3, y - 2, up ? nr * 54 : nb * 194, up ? nb * 194 : nr * 54, { color: '#d9c25a', options: { nx, ny, v: up ? 1 : 0, t: String.fromCharCode(65 + n++ % 26) }, order: 90 }); } }

// ================= paint on the ground =================
C.zone('pa');
const Y_ = '#e0bc3e', W__ = '#d8d8cc', RD = '#b8453a';
// the quay: the edge's hazard band, the lanes under the cranes, the crane rails' keep-clear lines
mark([[430, 764], [W + 40, 764]], { d: 'haz', k: .3 }, { width: 11, color: Y_ }); mark([[400, 270], [400, 752]], { d: 'haz', k: .34 }, { width: 11, color: Y_ });
for (const y of [846, 1050, 1112]) mark([[y === 1112 ? 760 : 460, y], [W + 40, y]], { d: y === 1112 ? 'solid' : 'dash', k: .4 }, { width: 5, color: y === 1112 ? W__ : Y_ });
// the yard's lanes: a dashed middle, the edges of the blocks' rows; round the open middle a kerb line, a hatched box in it and arrows: trucks turned here
for (const [y, x0, x1] of [[1482, 716, 1424], [1842, 716, 1424], [2186, 740, 3240], [3489, 780, 2700]]) mark([[x0, y], [x1, y]], { d: 'dash', k: .46 }, { width: 5, color: W__ });
for (const [x, y0, y1] of [[630, 1170, 2196], [1368, 1170, 2160], [2073, 1160, 1300], [2589, 1160, 1300], [2073, 2024, 2160], [2589, 2024, 2160], [1441, 3130, 3780], [1954, 3130, 3780], [2660, 3130, 3780]]) mark([[x, y0], [x, y1]], { d: 'dash', k: .46 }, { width: 5, color: W__ });
mark([[1900, 1344], [2700, 1344], [2740, 1392], [2740, 1930], [2700, 1980], [1900, 1980], [1862, 1930], [1862, 1392], [1900, 1344]], { k: .4 }, { width: 5, color: Y_ });
mark([[2140, 1540], [2460, 1540], [2460, 1784], [2140, 1784], [2140, 1540]], { k: .5 }, { width: 7, color: Y_ }); for (let i = 0; i < 9; i++) { const x = 2140 + i * 64 - 244; mark([[Math.max(2140, x), x < 2140 ? 1784 - (2140 - x) : 1784], [Math.min(2460, x + 244), x + 244 > 2460 ? 1540 + (x + 244 - 2460) : 1540]], { k: .34 }, { width: 5, color: Y_ }); }
for (const x of [552, 708]) mark([[x, 1160], [x, 2640]], { k: .42 }, { width: 5, color: Y_ });
// the gate's lanes, the road's middle, the harbour road's
mark(RIN, { d: 'solid', k: .4 }, { width: 5, color: Y_, id: 'pa-mid' }); for (const x of [520, 630, 740]) mark([[x, 2650], [x, x === 630 ? 2880 : 3040]], { k: .36 }, { width: 5, color: x === 630 ? Y_ : W__ });
mark([[840, 3071], [W + 40, 3071]], { d: 'dash', k: .4 }, { width: 5, color: W__ });
// stop bars and words
for (const [t, x, y, c, rot, sc] of [['STOP', 590, 2690, W__, 0, 1], ['STOP', 670, 2140, W__, 0, 1], ['RAIL', 630, 2660, W__, 0, .9], ['KEEP CLEAR', 1068, 830, Y_, 0, .9], ['KEEP CLEAR', 2424, 830, Y_, 0, .9], ['KEEP CLEAR', 1790, 830, Y_, 0, 1], ['BERTH 1', 1580, 1130, W__, 0, 1.2], ['BERTH 2', 3400, 1130, W__, 0, 1.2], ['TURNING AREA', 2300, 1510, Y_, 0, 1.3], ['KEEP CLEAR', 2300, 1836, Y_, 0, 1.3], ['EMPTIES', 1441, 3176, W__, 0, 1.2], ['NO SMOKING', 3420, 2700, RD, 0, 1], ['IN', 574, 3090, W__, 0, 1.2], ['OUT', 672, 3090, W__, 0, 1.1]]) C.decal('text', x, y, { text: t, color: c, rot, scale: sc });

// ================= on the ship =================
C.zone('sh');
// the hatches: covers under the blocks, a bare one amidships, the open one forward
for (const [x0, x1] of [[1112, 1518], [1650, 1938], [1962, 2368]]) ground([x0, 309, x1, 545], 'hatch', { b: 'seam' }, { order: 30 });
block(1124, 321, '11/12/22/33', { var: .8 }); block(1974, 321, '11/21/22/32', { var: .8 });
C.area('prthold', 2496, 330, 196, 194, { options: { t: '2/1/2' } });
// walkways: yellow lines along both sides, across at the lanes
for (const y of [306, 548]) mark([[700, y], [2690, y]], { k: .4 }, { width: 4, color: Y_ }); for (const x of [1012, 1124, 1530, 1636, 2378, 2478]) mark([[x, 312], [x, 542]], { k: .42 }, { width: 4, color: Y_ });
// the rails round her, open where the gangways come in; plates round the bow
const RS = q => put('prtrail', q, { color: '#e4e0d2', options: { h: 38 } });
RS([[519, 386], [519, 250], [540, 226], [566, 220], [SHIP.bow, 220]]); RS([[519, 494], [519, 606], [540, 628], [566, 634], [1010, 634]]); RS([[1126, 634], [1710, 634]]); RS([[1872, 634], [2366, 634]]); RS([[2482, 634], [SHIP.bow, 634]]);
{ const n = 13, P = [], k = (x, s) => [R1(x - Math.max(0, (x - SHIP.bow) / 460) * 9), R1(SHIP.cy + s * Math.max(0, bowY(x) - 8))]; for (let i = 0; i <= n; i++) P.push(k(SHIP.bow + 459 * Math.sin(i / n * 90 * D), -1)); for (let i = n - 1; i >= 0; i--) P.push(k(SHIP.bow + 459 * Math.sin(i / n * 90 * D), 1)); put('prtbulw', P, { color: '#24303f', options: { h: 40 } }); }
const props = L => { for (const [k, x, y, q] of L) C.prop(k, x, y, q || {}); };
props([['prtwindl', 2886, 427], ['prtfmast', 2732, 400], ['prtwinch', 550, 300, { rot: 90 }], ['prtwinch', 550, 556, { rot: 90 }], ['prtbitt', 655, 238, { var: .8 }], ['prtbitt', 655, 616, { var: .8 }], ['prtbitt', 2760, 600, { var: .8 }], ['prtbitt', 2972, 306, { var: .8, rot: 30 }], ['prtbitt', 2972, 548, { var: .8, rot: 330 }], ['prtvent', 2726, 448, { var: .7 }], ['prtvent', 1580, 330, { var: .2 }], ['prtvent', 1580, 524, { var: .2 }], ['prtvent', 2430, 330, { var: .8 }],
  ['prtcoil', 546, 373], ['prtcoil', 2726, 486, { var: .3 }], ['prtcoil', 3062, 427, { var: .8 }], ['prtcage', 1538, 420], ['prtcoil', 1950, 590, { var: .2 }], ['prtone', 1786, 366, { var: .84, rot: 8, color: '#4c7c4c' }], ['lifering', 1210, 222], ['lifering', 2210, 222], ['prtlife', 850, 196, { var: .2 }], ['prtlife', 850, 660, { rot: 180, var: .8 }], ['fuel', 722, 548], ['crate', 1954, 300]]);
C.zone('hs');
C.building('hs', { style: 'metal', inner: 'wall', zone: 0,
  rooms: { mess: [700, 325, 158, 112, 'lino'], cabin: [700, 437, 158, 92, 'grey'], bridge: [858, 325, 142, 204, 'lino'] },
  open: [['mess', 'w', 56, 54, 'door'], ['mess', 'n', 104, 40, 'window'], ['mess', 'e', 72, 50, 'door'], ['cabin', 'w', 46, 50, 'door'], ['cabin', 'e', 46, 50, 'door'], ['cabin', 's', 80, 44, 'window'], ['bridge', 'e', 102, 60, 'door'], ['bridge', 's', 71, 56, 'door'], ['bridge', 'e', 34, 36, 'window'], ['bridge', 'e', 170, 36, 'window']],
  roofs: [[700, 325, 300, 204, { v: 'flat', h: 100, ph: 4, mc: '#6f8a7e', b: 'prt_sh' }]] });
C.fit('hs.mess', [['n', 'kfridge', 20], ['n', 'kc_long', 72], ['c', 'ktable_s', [84, 106], { slide: 8 }]]);
C.fit('hs.cabin', [['s', 'bunk', 34], ['n', 'lockerx', 74]]);
C.fit('hs.bridge', [['c', 'glkcons', [71, 34], { slide: 12 }], ['e', 'officedesk', 168], ['c', 'chair', [71, 54], { rot: 180, slide: 0 }]]);

// ================= the quay =================
C.zone('qu');
props([['prtsts', 1315, 948, { text: 'CRANE 1', color: '#4a86ab', var: .62 }], ['prtsts', 2165, 948, { text: 'CRANE 2', color: '#c8842c', var: .3 }], ['prtsts', 2890, 948, { text: 'CRANE 3', color: '#4a86ab', var: .12 }], ['prtsts', 3650, 948, { text: 'CRANE 4', color: '#b5483a', var: .95 }], ['prtship2', 3820, 412, { text: 'FASHIONABLY LATE|PORT MORTEM|OVERDUE' }]]);
// gangways: the stern ramp from the mole, two gangways, a hatch cover the crane dropped across
C.area('prtgang', 390, 392, 144, 96, { options: { s: 'ramp' } }); C.area('prtgang', 1016, 630, 104, 134, { options: { s: 'gang' } }); C.area('prtgang', 1716, 628, 150, 138, { options: { s: 'plate' } }); C.area('prtgang', 2372, 630, 104, 134, { options: { s: 'gang' } });
for (const x of [1012, 1124, 2368, 2480]) put('prtrail', [[x, 640], [x, 764]], { color: '#c9ced4', options: { h: 34 } });
// bollards and the lines from them to the ship
// (those at a crane's legs, L, stand 8 px nearer the edge: they close the gap between the wheels and the water, which no big zombie fits through)
const L = 1, BO = [[470, 0], [640, 1], [790, 0], [920, 1], [1160, 0, L], [1433, 1, L], [1640, 0], [2047, 1, L], [2283, 0, L], [2560, 0], [2772, 1, L], [3008, 1, L], [3240, 1], [3532, 0, L], [3768, 0, L], [3990, 0]]; for (const [x, r, l] of BO) C.prop('prtboll', x, l ? 781 : 789, { var: r ? .8 : .2 }); for (const [x, y, r] of [[368, 316, 1], [368, 560, 1], [368, 690, 0], [40, 290, 0], [220, 290, 0]]) C.prop('prtboll', x, y, { var: r ? .8 : .2 });
for (const [a, b, o] of [[[640, 786], [566, 632], { b: 24 }], [[920, 786], [1000, 634], { b: 24, s: 10 }], [[1433, 778], [1290, 634], { b: 24 }], [[2047, 778], [2160, 634], { b: 24 }], [[2772, 778], [2702, 632], { b: 30 }], [[3008, 778], [2966, 566], { b: 34 }], [[3240, 786], [3052, 516], { b: 38, s: 24 }], [[3240, 782], [3100, 486], { b: 40, s: 20 }], [[368, 312], [528, 238], { b: 24 }], [[368, 556], [524, 618], { b: 24 }]]) put('prtrope', [a, b], { options: { a: 10, s: 14, ...o } });
C.zone('qw'); for (const x of [800, 1240, 1570, 1980, 2240, 2600]) C.prop('prtfend', x, 672, {});
// what stands on the quay between the rails: a train half loaded, trucks under the cranes, hatch covers, cages, a spreader set down
C.zone('qt');
const CAR = [], CARL = { jncbox: 264, jncreef: 264, jncstock: 264, jnctank: 236, jnchop: 228, jncgrain: 256, jncgon: 268, jncflat: 280, jncdeck: 280, jncwell: 300, jncopen: 300, jncbag: 300, jnccab: 190, jnccoach: 330, jncloco: 316, jnccrane: 250, jncsteam: 204, jncswit: 212 };
const car = (tr, x, kind, q = {}) => { const p = on(tr, x, T[tr][0][1]), P = T[tr], n = near(P, x, q.y || p.y), c = at(P, n.s); CAR.push({ kind, x: c.x, y: c.y, a: c.a, tr }); delete q.y; let deg = Math.round(c.a / D * 10) / 10; if (q.back) { deg += 180; delete q.back; } deg = ((deg % 360) + 360) % 360; const a = deg * D; return C.prop(kind, c.x - Math.sin(a) * 27, c.y + Math.cos(a) * 27, { rot: deg, ...q }); };
car('q2', 1315, 'jncwell', { y: 948, var: .2, color: '#35506a' }); car('q2', 2080, 'jncwell', { y: 948, var: .3, color: '#a8642c' }); car('q2', 2700, 'jncwell', { y: 948, var: .2 }); car('q2', 3090, 'jncswit', { y: 948, var: .3, text: 'PORT MORTEM|7' });
C.prop('prtbump', 3374, 948);
props([['prthaul', 1640, 1016, { var: .2, rot: 180 }], ['prthaul', 1852, 878, { var: .2, rot: 180, color: '#4a86ab' }], ['prthaul', 3330, 880, { var: .9 }], ['prthaul', 3560, 948, { var: .2 }],
  ['prthatch', 960, 1142, { var: .7 }], ['prthatch', 1780, 1142, { var: .9 }], ['prthatch', 2806, 1138, { var: .4 }], ['prtcage', 1130, 1112], ['prtcage', 1500, 1114, { color: '#4a86ab' }], ['prtcage', 2430, 1114], ['prtcage', 3060, 1112, { color: '#4a86ab' }], ['prtsprd', 3390, 1130], ['prtreel', 806, 1142, { var: .2 }], ['prtreel', 857, 1144, { var: .8 }], ['prtcoil', 1315, 1114, { var: .2 }], ['prtcoil', 2620, 880, { var: .8 }],
  ['prtmast', 560, 1124], ['prtmast', 1690, 1124], ['prtmast', 2700, 1126], ['prtmast', 3900, 1126], ['prtsign', 700, 1136, { text: 'BERTH 1 ]|[ PILOTS' }], ['prtsign', 3400, 1152, { text: '[ BERTH 1|BERTH 2 ]', color: '#27508a' }], ['prtsign', 3120, 1184, { text: 'SMALL CRAFT HARBOUR|CLOSED. NO BOATS LEFT', color: '#8a3a2e' }], ['prtdep', 880, 888, {}]]);
// the last ones to board: barriers for a line that nobody stood in any more
C.zone('ql'); for (const [k, x, y, q] of [['crowdbar', 1000, 830, { rot: 90 }], ['crowdbar', 1000, 916, { rot: 90 }], ['crowdbar', 1136, 830, { rot: 90 }], ['crowdbarx', 1150, 906, { rot: 70 }], ['jncbags', 966, 880, { var: .85 }], ['suitcase', 1040, 802], ['suitcase', 1090, 842, { rot: 60 }], ['suitcase', 1300, 792, { rot: 200 }], ['jncbags', 1170, 1010, { var: .5 }], ['suitcase', 1830, 800], ['jncbags', 1672, 800, { var: .85 }], ['crowdbar', 2348, 840, { rot: 90 }], ['crowdbarx', 2510, 860, { rot: 100 }], ['suitcase', 2440, 806, { rot: 30 }], ['wchair', 1076, 890, { rot: 200 }], ['pbarr', 1684, 872], ['pbarr', 1880, 830]]) C.prop(k, x, y, q || {});
// ---------- the mole ----------
C.zone('mo');
C.building('ps', { style: 'concrete', inner: 'wall', zone: 0, rooms: { watch: [60, 560, 130, 170, 'lino'], radio: [190, 560, 100, 170, 'grey'] },
  open: [['watch', 'n', 84, 56, 'door'], ['watch', 's', 84, 56, 'door'], ['watch', 'w', 60, 52, 'window'], ['watch', 'n', 28, 34, 'window'], ['radio', 'w', 92, 50, 'door'], ['radio', 'e', 92, 56, 'door'], ['radio', 'n', 50, 48, 'window'], ['radio', 's', 50, 44, 'window']], roofs: [[60, 560, 230, 170, { v: 'flat', h: 100, ph: 8, mc: '#8f8f88', b: 'prt_op' }]] });
C.top('ps', 0, [['ac', 50, 50], ['vent', 180, 40], ['fan', 170, 120]]);
C.fit('ps.watch', [['w', 'officedesk', 128], ['c', 'chair', [52, 116], { rot: 270, slide: 12 }], ['s', 'cabinet', 24]]); C.fit('ps.radio', [['n', 'deskpc', 50], ['s', 'sofa3', 50]]);
props([['prtmast', 214, 527], ['prtbuoy', 120, 330, { var: .2 }], ['prtbuoy', 190, 360, { var: .7 }], ['prtbuoy', 70, 400, { var: .9 }], ['prtanch', 250, 410], ['prtcoil', 330, 330, { var: .8 }], ['prtreel', 60, 480, { var: .2 }], ['prtsign', 352, 756, { text: '[ PILOTS|STERN RAMP ]', color: '#2f6a48' }], ['prtcage', 60, 846], ['prtone', 160, 1010, { var: .4, rot: 0, color: '#3a5a8e' }], ['prtone', 160, 1092, { var: .1, color: '#a83c30' }], ['prtsprd', 170, 880, {}], ['crowdbar', 384, 372, { rot: 90 }], ['crowdbarx', 356, 500, { rot: 20 }], ['suitcase', 340, 430], ['jncbags', 300, 470, { var: .3 }]]);

// ================= the yard =================
C.zone('yd');
props([['prtrtg', 1621, 1662, { text: '236|YARD 1', color: '#c8842c', var: .2 }], ['prtone', 1010, 1442, { var: .84, rot: 3, color: '#4c7c4c' }], ['prthaul', 1180, 1888, { var: .62 }], ['prtmast', 1128, 1562], ['prtmast', 2331, 1180], ['prtmast', 2466, 2146], ['prtmast', 652, 1490], ['prtmast', 3560, 1180], ['forklift', 2038, 2590, { rot: 180 }],
  ['prtsign', 760, 1426, { text: '[ GATE|BLOCKS A - H ]' }], ['prtsign', 1900, 2140, { text: '[ GATE|RAIL ]' }], ['prtbags', 1016, 2147, { var: .8 }], ['prtbags', 1076, 2147, { var: .2 }], ['prtreel', 1274, 2142, { var: .8 }]]);
// the camp of those who waited for a ship: tents between the boxes, a fire, what they had with them
C.zone('cp');
props([['craftbench', 1240, 1604], ['firebarrel', 1150, 1690], ['dtent', 1208, 1790, { var: .3 }], ['dtent', 1300, 1800, { var: .7 }], ['fchair', 1186, 1716, { rot: 60 }], ['fchair', 1130, 1744, { rot: 90 }], ['jncbags', 1142, 1640, { var: .85 }], ['suitcase', 1252, 1716], ['suitcase', 1360, 1816, { rot: 40 }], ['suppal', 1140, 1598], ['cooler', 1282, 1616], ['pbarr', 1290, 1540], ['porta', 1190, 1464], ['porta', 1150, 1464], ['pbox', 1294, 1670]]);
// what lies in the open middle: next to nothing (it must stay free: the boss runs here)

// ================= the rail yard =================
C.zone('ry');
// two strings side by side, cut at the same places: the way across; high ones to the south, low ones to the north
for (const [x0, a, b] of [[1330, [.2, .3], [.8, .9]], [2090, [.2, .2], [.9, .7]], [2850, [.3, .2], [.8, .8]]]) for (let i = 0; i < 2; i++) { car('r1', x0 + 150 + i * 317, 'jncwell', { y: RY.r1, var: a[i] }); car('r2', x0 + 150 + i * 317, 'jncwell', { y: RY.r2, var: b[i] }); }
props([['prtrtg', 1716, 2276, { text: '256|RAIL 1', color: '#4a86ab', var: .8 }], ['prtrtg', 2331, 2276, { text: '256|RAIL 2', color: '#4a86ab', var: .8 }], ['prtbump', RE + 30, RY.r1], ['prtbump', RE + 30, RY.r2], ['prtbump', 3252, RY.r3]]);
// the last train in, its engine short of the crossing; by the shed what is left of a freight
car('m', 245, 'jncloco', { y: 2452, var: .2, text: 'DEADWAY CENTRAL|1301' }); car('r3', 1520, 'jnchop', { y: RY.r3, var: .3 }); car('r3', 1790, 'jncflat', { y: RY.r3, var: .6 }); car('r3', 2330, 'jncbox', { y: RY.r3, var: .8 }); car('r3', 2630, 'jncopen', { y: RY.r3 }); car('r3', 3010, 'jncreef', { y: RY.r3, var: .3 });
props([['rrxing', 750, 2560], ['rrxing2', 510, 2310], ['jnclamp', 760, 2230], ['jnclamp', 1100, 2466], ['jnclamp', 2090, 2466], ['jnclamp', 2700, 2468], ['jnclamp', 3420, 2470], ['jncrails', 1180, 2600], ['jnctorn', 3480, 2590, { var: .3 }], ['prtreel', 3420, 2612, { var: .8 }], ['crate', 1990, 2466], ['pbox', 1960, 2590], ['jncaxle', 1380, 2606], ['jncaxle', 1440, 2612]]);

// ================= the workshop, the fuel stop, the west side =================
C.zone('ws');
C.building('ws', { style: 'metal', inner: 'wall', zone: 0, rooms: { hall: [28, 1330, 300, 330, 'concrete'], store: [28, 1660, 150, 90, 'concrete'], office: [178, 1660, 150, 90, 'lino'] },
  open: [['hall', 'e', 88, 112, 'rollup'], ['hall', 'e', 242, 112, 'rollup'], ['hall', 'n', 150, 112, 'rollup'], ['store', 'n', 75, 52, 'door'], ['store', 'e', 45, 48, 'door'], ['office', 'e', 45, 54, 'door'], ['office', 's', 75, 48, 'window'], ['hall', 'w', 90, 60, 'window'], ['hall', 'w', 240, 60, 'window']],
  roofs: [[28, 1330, 300, 420, { v: 'flat', h: 146, ph: 6, rs: 'seam', mc: '#8d8f8c', b: 'prt_ws', logo: 'WORKSHOP' }]] });
C.top('ws', 0, [['fan', 60, 60], ['fan', 240, 60], ['vent', 60, 380], ['ac', 230, 370]]);
C.fit('ws.hall', [['w', 'gbench', 60], ['w', 'lathe', 150], ['w', 'drillpress', 220], ['w', 'gascyl', 262], ['c', 'prtprop', [196, 120], { slide: 40 }], ['s', 'toolbox', 170], ['c', 'tirestack', [40, 292], { slide: 20 }], ['c', 'craftbench', [120, 250], { slide: 40 }], ['s', 'barrel', 116], ['s', 'barrel', 140]]);
C.fit('ws.store', [['s', 'garageshelf', 60], ['w', 'crate', 24]]); C.fit('ws.office', [['s', 'officedesk', 50], ['c', 'chair', [64, 48], { slide: 14 }], ['n', 'cabinet', 24]]);
props([['jncpump', 250, 1930], ['prttank', 130, 1960, { var: .46, text: 'DIESEL', color: '#c9c4b4' }], ['forklift', 200, 1240, { rot: 200 }], ['prtstrad', 230, 2140, { color: '#b5483a', var: .9 }], ['tirestack', 40, 1186], ['tirestack', 40, 1222], ['prtsprd', 200, 1800, {}], ['jnclamp', 380, 1800], ['prtmast', 380, 2060], ['fuel', 300, 1980], ['barrel', 60, 1850], ['barrel', 84, 1858], ['pallet', 70, 2060]]);

// ================= the gate =================
C.zone('ga');
props([['prtgate', 630, 2880, { var: .5, text: 'PORT MORTEM|GATE 1' }], ['guardbooth', 588, 3036, { rot: 0 }], ['boomgate', 456, 3000], ['lotgateup', 704, 2990], ['prtscan', 824, 2790, { rot: 90 }], ['prtsign', 800, 2990, { text: '[ BERTHS|OFFICES ]|TOW AWAY' }], ['prtmast', 450, 2700], ['prtmast', 850, 2650], ['jersey', 470, 3080, { rot: 60 }], ['jersey', 790, 3010], ['pbarr', 588, 3060], ['sbag', 540, 2740], ['sbag', 720, 2720]]);
C.car('semi', 640, 3292, 112, { color: '#8a3a2e' }); C.car('mtruck', 300, 2780, 80); C.car('pickup', 372, 3420, 262, { color: '#6d7f92' }); C.car('sedan', 486, 3530, 96, { color: '#b8b2a2', damaged: true }); C.car('van', 370, 3700, 268, { color: '#d8d2c0' });
// ---------- customs ----------
C.building('cu', { style: 'concrete', inner: 'wall', zone: 0, rooms: { hall: [900, 2700, 260, 140, 'lino'], office: [900, 2840, 130, 100, 'grey'], lock: [1030, 2840, 130, 100, 'concrete'] },
  open: [['hall', 'w', 70, 60, 'door'], ['hall', 'e', 70, 60, 'door'], ['hall', 'n', 70, 56, 'window'], ['hall', 'n', 190, 56, 'window'], ['office', 'n', 65, 50, 'door'], ['office', 's', 65, 50, 'door'], ['lock', 'n', 65, 50, 'door'], ['lock', 'e', 50, 50, 'door'], ['office', 'w', 50, 44, 'window']], roofs: [[900, 2700, 260, 240, { v: 'flat', h: 100, ph: 8, mc: '#97948a', b: 'prt_cu', logo: 'CUSTOMS' }]] });
C.top('cu', 0, [['ac', 40, 200], ['vent', 210, 40], ['ac', 210, 200]]);
C.fit('cu.hall', [['n', 'officedesk', 130], ['e', 'vend3', 122], ['s', 'bench3', 130, { gap: 4 }], ['c', 'chair', [130, 50], { rot: 180, slide: 14 }]]); C.fit('cu.office', [['w', 'officedesk', 82], ['e', 'cabinet', 30]]); C.fit('cu.lock', [['s', 'garageshelf', 60], ['w', 'crate', 22], ['w', 'ammo', 60]]);
// ---------- the offices ----------
C.building('op', { style: 'concrete', inner: 'wall', zone: 0, rooms: { control: [1290, 2690, 260, 160, 'grey'], dispatch: [1550, 2690, 260, 160, 'blue'], lobby: [1290, 2850, 180, 140, 'shop'], canteen: [1470, 2850, 200, 140, 'lino'], lockers: [1670, 2850, 140, 140, 'bath'] },
  open: [['lobby', 's', 90, 66, 'autodoor'], ['lobby', 'w', 70, 58, 'door'], ['lobby', 'n', 90, 54, 'door'], ['lobby', 'e', 70, 54, 'door'], ['canteen', 's', 150, 54, 'door'], ['canteen', 's', 60, 60, 'window'], ['canteen', 'n', 130, 54, 'door'], ['lockers', 'w', 100, 50, 'door'], ['lockers', 'e', 70, 54, 'door'], ['lockers', 'n', 70, 50, 'door'], ['dispatch', 'e', 80, 58, 'door'], ['dispatch', 'w', 80, 58, 'door'], ['control', 'w', 80, 60, 'window'], ['control', 'n', 60, 60, 'window'], ['control', 'n', 190, 60, 'window'], ['dispatch', 'n', 70, 60, 'window'], ['dispatch', 'n', 190, 60, 'window_x']],
  roofs: [[1290, 2690, 520, 300, { v: 'flat', h: 100, ph: 9, mc: '#8d8d86', b: 'prt_op', logo: 'PORT MORTEM' }]] });
C.top('op', 0, [['ac', 60, 220], ['ac', 110, 220], ['vent', 300, 230], ['fan', 460, 230], ['hatch', 400, 60], ['vent', 480, 60]]);
C.fit('op.control', [['n', 'glkcons', 125], ['w', 'glkwmap', 130], ['c', 'cmdtable', [150, 96], { slide: 20 }], ['c', 'chair', [120, 50], { slide: 12 }]]); C.fit('op.dispatch', [['n', 'officedesk', 130], ['s', 'deskpc', 190], ['e', 'cabinet', 30]]);
C.fit('op.lobby', [['e', 'vend3', 120], ['n', 'fchair', 24], ['n', 'fchair', 156]]); C.fit('op.canteen', [['n', 'kc_long', 50], ['c', 'ktable_l', [70, 133], { slide: 8 }], ['e', 'vending', 32]]); C.fit('op.lockers', [['s', 'lockerx', 26], ['s', 'lockerx', 70]]);
props([['prtflags', 1230, 2996], ['prtmast', 1220, 2680], ['bench', 1330, 3008]]);
for (const [k, x, y, r, c] of [['sedan', 1904, 2730, 90, '#7d2f2c'], ['pickup', 1955, 2734, 92, '#c9c4b4'], ['hatch', 2096, 2736, 88, '#c8a23a'], ['sedan', 1904, 2930, 270, '#2f4a6a'], ['suv', 2096, 2930, 268, '#8f959b']]) C.car(k, x, y, r, { color: c });
C.area('parking', 1880, 2670, 240, 130, {}); C.area('parking', 1880, 2866, 240, 130, {});

// ================= the transit shed =================
C.zone('wh');
C.building('wh', { style: 'metal', inner: 'wall', zone: 0, rooms: { hall: [2200, 2672, 760, 340, 'concrete'], cold: [2960, 2672, 200, 170, 'white'], office: [2960, 2842, 200, 170, 'lino'] },
  open: [['hall', 'n', 100, 112, 'rollup'], ['hall', 'n', 280, 112, 'rollup'], ['hall', 'n', 460, 112, 'rollup'], ['hall', 'n', 640, 112, 'rollup'], ['hall', 's', 150, 112, 'rollup'], ['hall', 's', 390, 112, 'rollup'], ['hall', 's', 620, 112, 'rollup'], ['hall', 'w', 170, 112, 'rollup'], ['cold', 'w', 85, 72, 'door'], ['cold', 'e', 85, 60, 'door'], ['office', 'w', 85, 56, 'door'], ['office', 's', 100, 56, 'door'], ['office', 'e', 85, 56, 'window']],
  roofs: [[2200, 2672, 960, 340, { v: 'flat', h: 140, ph: 6, rs: 'seam', mc: '#7f97a0', b: 'prt_wh', logo: 'TRANSIT SHED 3', logo2: 'PORT MORTEM' }]] });
C.top('wh', 0, [['fan', 90, 80], ['fan', 330, 80], ['fan', 570, 80], ['fan', 810, 80], ['vent', 210, 270], ['ac', 880, 250], ['ac', 830, 250]]);
C.fit('wh.hall', [['c', 'highbay', [190, 150], { slide: 20 }], ['c', 'highbay', [190, 240], { slide: 20 }], ['c', 'highbay', [560, 150], { slide: 20 }], ['c', 'highbay', [560, 240], { slide: 20 }], ['c', 'forklift', [382, 150], { rot: 300, slide: 30 }], ['c', 'pbox', [350, 86], { slide: 20 }], ['c', 'prtbags', [668, 60], { var: .7, slide: 24 }], ['c', 'prtbags', [690, 290], { var: .2, slide: 24 }], ['c', 'pbox', [40, 60], { slide: 20 }], ['c', 'pbox', [40, 300], { slide: 20 }], ['c', 'prtreel', [510, 306], { var: .8, slide: 20 }]]);
C.fit('wh.cold', [['n', 'prtfish', 60, { var: .7 }], ['n', 'prtfish', 146, { var: .3 }], ['s', 'steelrack', 96]]); C.fit('wh.office', [['e', 'officedesk', 40], ['n', 'cabinet', 40], ['n', 'cabinet', 64], ['n', 'sofa3', 136], ['c', 'chair', [146, 60], { slide: 14 }]]);

// ================= oil and power =================
C.zone('tk');
props([['prttank', 3330, 2780, { var: .5, text: 'BUNKER 1' }], ['prttank', 3520, 2790, { var: .5, text: 'BUNKER 2' }], ['prttank', 3425, 2936, { var: .42, text: 'BUNKER 3', color: '#a86a4a' }], ['jncpump', 3290, 2990], ['prttrafo', 3880, 2740], ['prttrafo', 4000, 2740], ['pgen', 3900, 2930], ['utilbox', 4030, 2850], ['prtmast', 3610, 2660], ['prtmast', 3820, 3000], ['barrel', 3586, 2920], ['barrel', 3600, 2940], ['fuel', 3240, 2900]]);
put('chain', [[3830, 2690], [4070, 2690]], { order: 0 }); put('chain', [[3830, 2690], [3830, 2800]], { order: 0 }); put('chain', [[3830, 2900], [3830, 2990], [3930, 2990]], { order: 0 });

// ================= the small harbour =================
// two piers from the wharf, the way out between the moles' heads with a footbridge over it (the boss breaks it on his way out to sea), rocks on the moles' sea side
C.zone('dk');
C.area('prtdock', WX - 6, 1376, 414, 90, { options: { s: 'wood' } }); C.area('prtdock', WX - 6, 1862, 430, 94, { options: { s: 'stone' }, color: '#8f8b80' }); C.area('prtdock', 3838, 1558, 88, 220, { options: { s: 'wood' } });
// from the end of each pier a gangway over to the mole, so neither is a dead end; a police barrier bars it until the harbour is open (PRTRG.GT, world/s5-port-4.js)
C.area('prtdock', 3708, 1398, 130, 60, { options: { s: 'wood' } }); C.area('prtdock', 3724, 1898, 60, 54, { options: { s: 'wood' } });
put('prtrocks', [[3954, 1210], [3954, 1300], [3950, 1420], [3952, 1546]], { id: 'rk1' }); put('prtrocks', [[3952, 1790], [3950, 1900], [3954, 2040], [3954, 2196]], { id: 'rk2' }); put('prtrocks', [[3966, 2196], [4050, 2194], [4130, 2196]], { id: 'rk3' });
C.zone('bt');
props([['prttug', 3500, 1258, { text: 'BIG SHOVE', color: '#27405a', var: .5, rot: 180 }], ['prttug', 3580, 2136, { text: 'PUSHOVER', color: '#7a2f2a', var: .1 }], ['prttug', 4036, 1392, { text: 'LITTLE SHOVE', var: .1, rot: 96 }], ['prtferry', 3496, 2000, { text: 'MISS TAKE' }], ['prtpilot', 3640, 1346, { rot: 180 }],
  ['prttrawl', 3540, 1822, { text: 'SOLE SURVIVOR', color: '#8a3a2e' }], ['prttrawl', 3480, 1508, { text: 'REEL TROUBLE', color: '#3f6a4c', rot: 180 }], ['prttrawl', 3792, 1292, { text: 'COD ALMIGHTY', rot: 270 }],
  ['prtskiff', 3378, 1346, { var: .2, color: '#8a3a2e' }], ['prtskiff', 3352, 2080, { rot: 90, var: .8 }], ['prtskiff', 3660, 1496, { var: .2, color: '#2f5f86', rot: 170 }], ['prtskiff', 3800, 2010, { var: .8, rot: 90 }],
  ['prtbuoy', 4060, 1580, { var: .2 }], ['prtbuoy', 4060, 1760, { var: .7 }], ['prtpile', 3776, 1392], ['prtpile', 3752, 1960]]);
C.zone('dp');
props([['prtcleat', 3400, 1380], ['prtcleat', 3600, 1380], ['prtcleat', 3410, 1462], ['prtcleat', 3560, 1462], ['prtcleat', 3470, 1866], ['prtcleat', 3620, 1866], ['prtcleat', 3420, 1952], ['prtcleat', 3590, 1952], ['prtboll', 3292, 1300, { var: .8 }], ['prtboll', 3292, 2110, { var: .8 }],
  ['prtlamp', 3292, 1500], ['prtlamp', 3292, 1836], ['prtlamp', 3700, 1386], ['prtlamp', 3664, 1950], ['prtlamp', 3842, 1540], ['prtlamp', 3842, 1240], ['prtlamp', 3846, 2150],
  ['prtpots', 3536, 1394, { var: .9 }], ['prtnet', 3646, 1396], ['prtfish', 3456, 1392, { var: .3 }], ['prtcoil', 3706, 1884, { var: .8 }], ['prtfuel', 3352, 1880, {}], ['lifering', 3500, 1468], ['lifering', 3680, 1864], ['lifering', 3842, 1700]]);
// what is stacked in the corners between the boxes and the houses, where nobody gets to
props([['prtreel', 2872, 1274, { var: .2 }], ['prtreel', 2926, 1274, { var: .2 }], ['prttrafo', 2898, 1350], ['barrel', 2866, 1319], ['barrel', 2897, 1319], ['barrel', 2928, 1319], ['prtbuoy', 2866, 1976, { var: .9 }], ['prtpots', 2926, 1972, { var: .9 }], ['prtpots', 2880, 2014, { var: .7 }], ['barrel', 2932, 2012], ['prtnet', 2878, 2058], ['barrel', 2932, 2046], ['prtpots', 2880, 2098, { var: .9 }], ['barrel', 2930, 2094]]);
props([['pbarr', 3820, 1430, { rot: 90 }], ['pbarr', 3772, 1928, { rot: 90 }], ['pbarr', 3269, 2158]]);   // (the third across the strip south of the slip: so the corner by the boat shed is no dead end either)
// ---------- the harbour master's, the boat shed with its slip ----------
C.zone('hm');
{ const [x, y] = BL.master; C.building('hm', { style: 'brick', inner: 'wall', zone: 0, rooms: { office: [x, y, 250, 120, 'wood'], parlor: [x, y + 120, 130, 90, 'rose'], bunk: [x + 130, y + 120, 120, 90, 'wood'] },
  open: [['office', 'e', 60, 54, 'door'], ['office', 'n', 70, 44, 'window'], ['office', 'n', 180, 44, 'window'], ['parlor', 'n', 70, 50, 'door'], ['parlor', 's', 65, 50, 'door'], ['bunk', 'n', 76, 58, 'door'], ['bunk', 'e', 45, 50, 'door'], ['bunk', 's', 60, 44, 'window']], roofs: [[x, y, 250, 210, { c: 'grey', s: 'brick', p: 46, b: 'prt_hm' }]] }); }
C.fit('hm.office', [['w', 'officedesk', 90], ['s', 'bookshelf', 135], ['c', 'chair', [60, 84], { slide: 14 }], ['e', 'cabinet', 100]]); C.fit('hm.parlor', [['w', 'armch', 24], ['e', 'stove', 70]]); C.fit('hm.bunk', [['s', 'bunk', 22]]);
{ const [x, y] = BL.boats; C.building('bs', { style: 'plank', inner: 'wall', zone: 0, rooms: { hall: [x, y, 250, 212, 'concrete'] }, open: [['hall', 'e', 106, 124, 'rollup'], ['hall', 'n', 180, 60, 'door'], ['hall', 'n', 70, 50, 'window']], roofs: [[x, y, 250, 212, { c: 'black', s: 'red', p: 44, b: 'prt_bs' }]] }); }
C.fit('bs.hall', [['c', 'prtskiff', [110, 128], { var: .2, slide: 30 }], ['s', 'gbench', 124], ['w', 'prtpots', 40, { var: .6 }], ['w', 'barrel', 176]]);
// ---------- the depot's repair shop, its yard with the machines ----------
C.zone('rp');
{ const [x, y] = BL.repair; C.building('rp', { style: 'metal', inner: 'wall', zone: 0, rooms: { hall: [x, y, 200, 240, 'concrete'], store: [x + 200, y, 90, 120, 'concrete'], office: [x + 200, y + 120, 90, 120, 'lino'] },
  open: [['hall', 'n', 100, 112, 'rollup'], ['hall', 's', 100, 112, 'rollup'], ['hall', 'w', 70, 60, 'window'], ['hall', 'w', 170, 60, 'door'], ['store', 'w', 60, 52, 'door'], ['store', 's', 45, 48, 'door'], ['office', 'e', 60, 54, 'door'], ['office', 's', 45, 44, 'window']],
  roofs: [[x, y, 290, 240, { v: 'flat', h: 130, ph: 6, rs: 'seam', mc: '#8f8a7c', b: 'prt_rp', logo: 'REPAIRS' }]] }); }
C.top('rp', 0, [['fan', 60, 60], ['vent', 60, 190], ['ac', 230, 190]]);
C.fit('rp.hall', [['c', 'craftbench', [58, 70], { slide: 30 }], ['e', 'gbench', 180], ['w', 'gascyl', 118], ['e', 'toolbox', 112], ['s', 'tirestack', 178]]); C.fit('rp.store', [['e', 'garageshelf', 60], ['n', 'crate', 24]]); C.fit('rp.office', [['w', 'officedesk', 62], ['c', 'chair', [58, 62], { rot: 90, slide: 10 }]]);
props([['prtstrad', 2830, 3600, { color: '#4a86ab', var: .8 }], ['prtstrad', 2830, 3710, { color: '#c8842c', var: .9 }], ['prtstrad', 3098, 3600, { color: '#c8842c', var: .3 }], ['prtreach', 3110, 3730, { var: .3 }], ['prthaul', 1250, 3500, { var: .9, rot: 180 }], ['prthaul', 1760, 3436, { var: .62, color: '#4a86ab' }], ['prtrtg', 2308, 3312, { text: '236|EMPTIES', color: '#c8842c', var: .2 }], ['prtone', 2490, 3450, { var: .6, rot: 0 }], ['prtone', 2550, 3640, { var: .4, rot: 90, color: '#c9a23a' }], ['prtone', 3130, 3500, { var: .84, rot: 352, color: '#3a5a8e' }],
  ['prtcage', 2450, 3738], ['prtplug', 1250, 3680], ['prtsprd', 2560, 3170, {}], ['prtmast', 1441, 3440], ['prtmast', 2630, 3480], ['prtmast', 3216, 3180], ['prtreel', 1250, 3790, { var: .8 }], ['pallet', 2670, 3300], ['tirestack', 2712, 3254], ['prtsign', 860, 3182, { text: '[ GATE|EMPTIES ]', color: '#2f6a48' }], ['bench', 1860, 3142], ['prtbuoy', 588, 3470, { var: .9 }]]);
for (const x of [1400, 1640, 1990, 2230, 2560, 2820, 3060]) C.prop('prtlamp', x, 3130);
// ---------- the café, the light, boats ashore ----------
C.zone('cf');
C.building('cf', { style: 'siding', inner: 'wall', zone: 0, rooms: { shop: [3340, 3190, 190, 190, 'hall'], kitchen: [3530, 3190, 110, 190, 'kitchen'] },
  open: [['shop', 'w', 95, 56, 'door'], ['shop', 'n', 95, 56, 'door'], ['shop', 's', 60, 56, 'window'], ['shop', 's', 140, 50, 'window'], ['kitchen', 'w', 60, 50, 'door'], ['kitchen', 'e', 120, 54, 'door'], ['kitchen', 'n', 55, 44, 'window']], roofs: [[3340, 3190, 300, 190, { c: 'green', s: 'cream', p: 42, b: 'prt_cf' }]] });
C.fit('cf.shop', [['e', 'rdesk_s', 138, { slide: 30 }], ['c', 'ktable', [60, 140], { slide: 20 }], ['c', 'ktable_s', [130, 40], { slide: 20 }]]); C.fit('cf.kitchen', [['s', 'kc_range', 30], ['s', 'kfridge', 80], ['n', 'kc_long', 60]]);
props([['prtlight', 3812, 1868], ['prttrawl', 3790, 3300, { text: 'NAUTI BUOY', color: '#2f5f86', rot: 90 }], ['prtskiff', 3922, 3250, { rot: 80, var: .2 }], ['prtskiff', 3982, 3260, { rot: 95, var: .2, color: '#8a3a2e' }], ['prttug', 3860, 3560, { text: 'HAS BEEN', color: '#2f4a3a', rot: 90, var: .8 }], ['prttrawl', 4044, 3580, { text: 'LEAK OF FAITH', color: '#d8d2c0', rot: 90 }], ['picnic', 3390, 3440], ['picnic', 3490, 3452], ['prtpots', 3680, 3240, { var: .9 }], ['prtnet', 3440, 3538], ['prtfish', 3700, 3340, { var: .4 }], ['prtlamp', 3296, 3412], ['prtlamp', 3560, 3560], ['prtbuoy', 3600, 3700, { var: .2 }], ['prtanch', 3942, 2320], ['prtprop', 3690, 3585], ['prtmast', 3700, 3130], ['bench', 3900, 2262, { rot: 0 }], ['prtflags', 4046, 2300], ['prtbuoy', 3976, 2390, { var: .9 }]]);
// ---------- where the buses put people down ----------
C.zone('ev');
props([['medtent', 102, 3590], ['medtent', 102, 3750], ['suppal', 60, 3440], ['suppal', 116, 3444], ['crowdbar', 316, 3500, { rot: 90 }], ['crowdbar', 316, 3590, { rot: 90 }], ['crowdbarx', 300, 3690, { rot: 80 }], ['jncbags', 268, 3560, { var: .85 }], ['suitcase', 250, 3640], ['gen', 250, 3810], ['porta', 40, 3210], ['porta', 40, 3270], ['firebarrel', 250, 3440], ['prtsign', 290, 3176, { text: '[ ALL ABOARD|HAVE PAPERS READY', color: '#8a3a2e' }], ['jnclamp', 326, 3420], ['jnclamp', 582, 3780]]);
C.car('citybus', 200, 3330, 4); C.car('bus', 620, 3729, 268); C.car('amb', 130, 3176, 8);
// the fence round it all, open at the road, the rails, the harbour road
C.zone('fe');
for (const P of [[[16, 1160], [16, 2416]], [[16, 2530], [16, H - 5], [330, H - 5]], [[534, H - 5], [W - 14, H - 5], [W - 14, 3140]], [[W - 14, 3006], [W - 14, 2224]], [[W - 14, 1190], [W - 14, 772]]]) put('chain', P, { order: 0 });

// ================= on the ground: what the work and the last night left =================
C.zone('gd');
{ const V_ = (...a) => Math.round(rnd('vr', ...a) * 100) / 100, rot = (...a) => R0(rnd('rt', ...a) * 360), D_ = (k, x, y, q = {}) => C.decal(k, R0(x), R0(y), q);
  // oil under the machines and along the lanes, tyre marks where they turned
  for (const [x, y] of [[1640, 1030], [2490, 1030], [1880, 892], [2060, 1730], [1180, 1850], [2520, 1700], [2120, 1420], [2640, 1880], [1960, 3490], [2880, 3500], [1240, 3300], [3090, 3560], [200, 1250], [230, 2130], [380, 2790], [630, 2600], [630, 2250], [2300, 2620], [2900, 2620], [1700, 3070], [2600, 3076], [3500, 3070], [1960, 2830], [3720, 2500], [1310, 1100], [2170, 1100]]) D_(rnd('ok', x, y) < .6 ? 'oil' : 'stain', x + (V_('ox', x) - .5) * 40, y + (V_('oy', x) - .5) * 16, { rot: rot('o', x, y) });
  for (const [x, y, r] of [[630, 1240, 90], [630, 1700, 88], [642, 2080, 92], [1379, 1290, 90], [2073, 1300, 86], [2100, 1500, 30], [1960, 1860, 160], [2560, 1500, 140], [2420, 1900, 20], [2589, 2080, 92], [900, 1842, 2], [1240, 1482, 178], [1441, 3500, 90], [2300, 3490, 2], [2650, 3700, 88], [1000, 3070, 0], [2200, 3076, 182], [3720, 2800, 90], [2350, 2640, 60], [600, 2960, 95], [430, 3400, 80], [1500, 890, 0], [2050, 1040, 4]]) D_('tiremarks', x, y, { rot: r });
  for (const [x, y, r] of [[700, 3150, 118], [486, 3600, 96], [1760, 1482, 175], [3660, 3066, 5]]) D_('skid', x, y, { rot: r });
  // puddles that never dry: by the quay's edge, in the yard, by the sheds
  for (const [x, y] of [[700, 900], [1480, 870], [2300, 1030], [3120, 860], [3560, 1120], [250, 900], [900, 1470], [2040, 1860], [2620, 1440], [1950, 3560], [2700, 3560], [470, 1290], [560, 2240], [1230, 2620], [2140, 2620], [3360, 2640], [1240, 2860], [2170, 3000], [980, 3080], [2960, 3074], [430, 2740], [640, 3700], [180, 3420], [3720, 3420], [3240, 1640], [3880, 1320]]) { const a = V_('pa', x) * 3.1, r = 18 + V_('ps', x) * 20, El = (k, d) => Array.from({ length: 9 }, (_, i) => { const t = i / 9 * 2 * Math.PI, q = r * (1 + (rnd('pq', x, y, i) - .5) * .3) + d, u = Math.cos(t) * q * k, v = Math.sin(t) * q * .6; return [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) * .7 + v * Math.cos(a)]; }); C.path('jncpatch', El(1.5, 0), { id: 'pud-' + x + '-' + y, sharp: false, options: { s: 'wet', e: 5 }, order: 95 }); }
  // the last stand at the gangways; the camp; the train; the harbour
  for (const [k, x, y, q] of [['blood', 1070, 800], ['bloodtrail', 1060, 700, { rot: 90 }], ['bloodpool', 1052, 588], ['bullets', 1140, 840], ['bullets', 990, 850], ['deadz', 1170, 940, { var: .3 }], ['deadz', 1000, 980, { var: .6 }], ['clothes', 1120, 870], ['paper', 1040, 940], ['paper', 1190, 880], ['teddy', 1096, 906], ['duffel', 1156, 1060], ['blood', 1790, 700], ['bloodsmear', 1810, 600, { rot: 80 }], ['deadz', 1900, 470, { var: .2 }], ['bloodpool', 1700, 500], ['bloodcrawl', 1560, 590, { rot: 10 }], ['blood', 2430, 700], ['deadz', 2440, 560, { var: .8 }], ['bloodfoot', 2430, 640, { rot: 90 }], ['bullets', 2520, 600], ['blood', 640, 430], ['bloodtrail', 590, 440, { rot: 0 }], ['paper', 460, 440], ['backpack', 330, 380], ['bloodpool', 3010, 380], ['deadz', 3060, 480, { var: .5 }],
    ['blood', 1230, 1660], ['bloodpool', 1250, 1750], ['clothes', 1180, 1840], ['clothes', 1340, 1740], ['cans', 1190, 1660], ['sleepbag', 1220, 1850], ['blanket', 1340, 1870], ['teddy', 1264, 1740], ['bodybag', 960, 1800], ['bodybag', 994, 1812, { rot: 12 }], ['deadz', 2130, 1600, { var: .4 }], ['deadz', 2520, 1560, { var: .9 }], ['bloodcrawl', 2240, 1900, { rot: 20 }], ['bones', 2600, 1880], ['bullets', 2010, 1660], ['blood', 2460, 1760], ['scorch', 2496, 3456], ['scorch', 2470, 3448], ['scorch', 2530, 3468], ['manhole', 2730, 3012, { rot: 0 }], ['scorchround', 2400, 3480], ['ash', 2496, 3500], ['debris', 862, 1446], ['debris', 2580, 3560], ['glass', 1120, 1690],
    ['bloodtrail', 1700, 2470, { rot: 10 }], ['blood', 2020, 2300], ['deadz', 2780, 2330, { var: .1 }], ['blood', 2660, 2600], ['bloodsmear', 2620, 2640, { rot: 80 }], ['paper', 2420, 2610], ['clipb', 2500, 2636], ['blood', 600, 2700], ['deadz', 700, 2620, { var: .7 }], ['bullets', 540, 2790], ['bullets', 720, 2770], ['bloodpool', 640, 2790], ['paper', 1060, 2980], ['paper', 1350, 3030], ['blood', 1560, 3016], ['deadz', 1980, 2990, { var: .35 }],
    ['blood', 1440, 3260], ['bloodtrail', 1444, 3420, { rot: 90 }], ['deadz', 1950, 3440, { var: .6 }], ['bloodfoot', 2200, 3490, { rot: 0 }], ['blood', 2660, 3400], ['bloodcrawl', 3040, 3540, { rot: 180 }], ['deadz', 1060, 3480, { var: .8 }], ['blood', 1240, 3620], ['bones', 1960, 3700], ['paper', 2690, 3560], ['cans', 3430, 3480], ['paper', 3480, 3420], ['blood', 3380, 3560], ['deadz', 3300, 3490, { var: .5 }], ['blood', 3240, 1690], ['clothes', 3230, 1800], ['paper', 3150, 1700], ['bones', 3880, 1480], ['blood', 3890, 2060], ['cans', 3920, 2280], ['clothes', 250, 3560], ['paper', 330, 3620], ['medlitter', 230, 3680], ['medlitter', 150, 3790], ['deadz', 370, 3560, { var: .15 }], ['bodybag', 80, 3790], ['bodybag', 110, 3796, { rot: 8 }], ['backpack', 560, 3560], ['cardbed', 1160, 2990], ['wildflowers', 724, 3480], ['wildflowers', 3820, 3700], ['wildflowers', 3960, 3440], ['wildflowers', 3950, 2380], ['rocks', 3500, 3740], ['twigs', 3600, 3480]]) D_(k, x, y, { rot: rot(k, x, y), ...(q || {}) });
  // what the wall by the gate has to say
  for (const [t, x, y, c, r] of [['NO SHIP', 1330, 1150, '#b8332a', 4], ['WE WAITED', 1190, 1880, '#d8d2c0', 354], ['DONT OPEN 13', 1650, 3190, '#b8332a', 0], ['THEY LEFT WITHOUT US', 3070, 1170, '#b8332a', 2]]) C.decal('spray', x, y, { text: t, color: c, rot: r });
}
// ================= light and air =================
C.zone('fx');
for (const [k, x, y, o, q] of [['fire', 2496, 3446, { glow: 1 }], ['smoke', 2470, 3440], ['smoke', 2530, 3460], ['prthorn', 2700, 60], ['prtgulls', 300, 330], ['prtgulls', 760, 1010], ['prtgulls', 2960, 440], ['prtgulls', 3560, 1420], ['prtgulls', 3600, 1910], ['prtgulls', 3480, 3560], ['prtgulls', 3260, 1300], ['prtgulls', 3480, 1010], ['prtgulls', 3880, 1420], ['litter', 1500, 1010], ['litter', 2700, 3070], ['litter', 1000, 1842], ['crows', 1240, 2600], ['crows', 3760, 2420], ['steam', 2730, 3010], ['siren', 130, 3172]]) C.fx(k, x, y, { ...(o ? { options: o } : {}), ...(q || {}) });
// lamps in the rooms
for (const [x, y, s] of [[780, 380], [780, 480, 1.3], [930, 430], [124, 640], [240, 640, 1.4], [110, 1450, 2.2], [250, 1580, 2.2], [252, 1700, 1.3], [1030, 2768], [964, 2890, 1.3], [1420, 2770], [1680, 2770], [1380, 2920], [1570, 2920], [1740, 2920, 1.3], [2340, 2840, 2.4], [2600, 2840, 2.4], [2840, 2840, 2.4], [3060, 2756, 1.5], [3060, 2926, 1.5], [3082, 1322], [3026, 1426, 1.2], [3152, 1426, 1.2], [3082, 2000, 2.2], [2840, 3350, 2.2], [2984, 3290, 1.2], [2984, 3410, 1.2], [3434, 3284], [3584, 3284, 1.4]]) C.fx('softlight', x, y, { scale: s || 1.7, color: '#ffe0b0', options: { k: 'on' } });

// ================= where the dead come from =================
SPAWN.push([92, 1146], [60, 2470], [40, 2300], [3890, 1330], [3890, 2090], [4060, 3070], [4060, 2260], [430, 3800], [500, 3790], [120, 3800], [700, 3800], [3700, 3790], [4040, 3700], [2300, 1720], [1900, 1880], [2964, 427], [660, 427], [1580, 427], [40, 700], [330, 600], [3300, 2240], [3580, 2480], [1240, 3420], [3200, 3400], [2660, 3560], [1954, 3700], [1600, 2466], [2800, 2470], [3990, 960], [600, 1300], [1368, 1300]);
C.zone('mv').feature('menuview', 1500, 480, 800, 500);

// ================= the finished file =================
const map = C.done(); map.zombieSpawns = { points: SPAWN.map(([x, y], i) => ({ id: 'sp' + (i + 1), x, y })) };
if (arg('plan')) plan(path.resolve(arg('plan')), +(arg('scale') || .3));
for (const n of C.notes) console.log('note: ' + n);
if (A.includes('--check')) for (const n of C.check()) console.log('check: ' + n);
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(map)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('port.json: nothing to do'); else if (A.includes('--dry')) console.log('port.json: would change'); else { fs.writeFileSync(FILE, t); console.log('port.json: written, ' + Object.keys(C.M).map(k => C.M[k].length + ' ' + k).join(', ')); } }
function plan(out, k) {
  const S = new Sheet(W, H, k, '#5d5e5d'); S.rect(0, 0, W, 1152, '#99958a', 1); S.rect(0, 1152, W, 1056, '#4d4f54', 1); S.rect(0, 2208, W, 416, '#4a4640', 1); S.rect(0, 2624, W, 480, '#6a6a6a', 1); S.poly(SEA, '#234a58'); S.poly(HULL, '#74463c'); S.poly(BAY, '#234a58');
  for (const n in T) { S.line(T[n], 60, '#6b675f'); for (const d of [-13, 13]) S.line(T[n].map((p, i) => { const a = T[n][Math.max(0, i - 1)], b = T[n][Math.min(T[n].length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * d, p[1] + (b[0] - a[0]) / l * d]; }), 4, '#d8dce2'); }
  for (const b of BLK) S.rect(b[0], b[1], b[2], b[3], '#b8642c', 1); for (const a of C.M.areas) if (/^prt(gang|dock|barge)/.test(a.kind)) S.rect(a.x, a.y, a.w, a.h, '#a99a78', 1);
  for (const p of C.M.props) if (/sts|rtg|strad|reach|haul|one$/.test(p.kind)) S.disc(p.x, p.y, /sts/.test(p.kind) ? 60 : 26, '#4a86ab');
  S.save(out); console.log('plan: ' + out);
}
module.exports = { C, T, at, near, lenOf };
