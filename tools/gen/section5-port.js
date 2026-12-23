// tools/gen/section5-port.js — Port Mortem (map 21), the whole map file, written from the layout below (the owner, Dec 23, 2026: "a map for section 5 … a railroad coming into a large
// commercial port for loading large shipping containers. Make it complete with all the stuff that would be in a large port like this and make a good amount of area for players to run from
// zombies and have the ability to go on one of the shipping containers ships. Also leave a small dock area in a small bay on the southern side of the map with some smaller tug boat and boats
// around that size."). From north to south: the harbour with the container ship at her berth (her deck is ground one can walk on, three ways up to it and a stern ramp from the mole) and a
// second ship behind her; the quay with its cranes; the container yard; the rail yard the railroad runs into; the landside with the gate, the offices, the transit shed; the small bay with its
// piers, tugs and boats.
//   node tools/build.js && node tools/gen/section5-port.js [--check] [--plan out.png] [--dry]      writes src/maps/port.json (a second run: "nothing to do")
//   then: node tools/check-map.js src/maps/port.json
// The models and painters: src/js/world/s5-port.js, s5-port-2.js, s5-port-3.js; the railroad: s4-junction.js.
'use strict';
const fs = require('fs'), path = require('path'), { city } = require('../lib/city-gen'), { Sheet, smooth } = require('../map-plan');
const FILE = path.join(__dirname, '../../src/maps/port.json'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const LAYERS = [['terrain', 'Terrain', 'tiles'], ['roads', 'Roads & paths', 'tiles'], ['ground', 'Ground detail'], ['buildings', 'Buildings'], ['walls', 'Walls & collision'], ['env', 'Environmental props'], ['interior', 'Interior props'], ['vehicles', 'Vehicles'], ['effects', 'Effects & lights'], ['spawns', 'Zombie spawns'], ['features', 'Special features']].map(([id, name, kind = 'objects']) => ({ id, name, kind }));
const TW = 128, TH_ = 120, W = TW * 32, H = TH_ * 32;
const C = city({
  id: 'builtin-port', name: 'Port Mortem', width: TW, height: TH_, ground: 'asphalt_worn', lighting: { time: 'sunset', amount: 0.42 }, layers: LAYERS, created: '2026-12-23T20:00:00.000Z', updated: '2026-12-24T12:00:00.000Z',
  description: 'The end of the railroad: a container port on the Island, and the last ship out still at her berth. Everybody came here to leave. The trains stopped in the yard, the cranes stopped with their boxes in the air, and what was in the containers did not stay in the containers.',
  playerStart: { x: 1660, y: 1100 }, zombieSpawns: { points: [] }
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
const SHIP = { x0: 512, x1: 3150, y0: 232, y1: 642, cy: 437, bow: 2690 };
const bowY = x => { const u = Math.max(0, (x - SHIP.bow) / (SHIP.x1 - SHIP.bow)); return 205 * Math.pow(Math.max(0, 1 - Math.pow(u, 2.1)), .74); };
const HULL = (() => { const P = [[512, 268], [518, 250], [534, 238], [560, 232], [SHIP.bow, 232]], n = 17, X = Array.from({ length: n }, (_, i) => SHIP.bow + (SHIP.x1 - SHIP.bow) * Math.sin((i + 1) / n * 90 * D)); for (const x of X) P.push([R1(x), R1(SHIP.cy - bowY(x))]); for (const x of X.slice(0, -1).reverse()) P.push([R1(x), R1(SHIP.cy + bowY(x))]); return P.concat([[SHIP.bow, 642], [560, 642], [534, 636], [518, 624], [512, 606]]); })();
// the harbour's outline, the ship a hole in it (a slit joins the two, at x = 1200 from the map's edge to her side)
const SEA = [[-40, -40], [1200, -40], [1200, 232], ...(() => { const i = HULL.findIndex(p => p[0] === SHIP.bow && p[1] === 232); return HULL.slice(i).concat(HULL.slice(0, i)).map(p => p); })(), [1200, 232], [1200, -40], [W + 40, -40], [W + 40, QY], [MOLE.x, QY], [MOLE.x, MOLE.y], [-40, MOLE.y]];
// ---------- the small bay in the south ----------
const BAY = [[1290, 3190], [3010, 3190], [3066, 3214], [3120, 3262], [3190, 3330], [3246, 3420], [3270, 3530], [3262, 3640], [3232, 3730], [3220, 3890], [1190, 3890], [1176, 3780], [1146, 3690], [1120, 3590], [1110, 3480], [1130, 3380], [1176, 3300], [1236, 3226]];
// ---------- the railroad ----------
const { pose, step, flip, track, at, near, lenOf, part, rails } = require('../lib/track-gen'), { T, ST, lay, on } = rails();
const RY = { r1: 2300, r2: 2364, r3: 2540, q: 948 };
lay('m', track(pose(-40, 2470, -4)).to(pose(560, 2430, -4), .4), 'main');                         // in from the west …
lay('m2', track(T.m.length ? pose(560, 2430, -4) : pose(0, 0, 0)).line(150), 'quay');            // … over the road (flush in it) …
{ const e = at(T.m2, 1e6); lay('r2', track(pose(e.x, e.y, -4)).to(pose(1120, RY.r2, 0), .45).line(2440 + 0), 'yard'); }
lay('r1', track(on('r2', 900, 2390)).to(pose(1290, RY.r1, 0), .46).line(2260), 'yard', ['r2']);
lay('r3', track(on('r2', 830, 2400)).to(pose(1260, RY.r3, 0), .46).line(1900), 'rust', ['r2']);
// the branch to the quay: off the main line, round to the north along the yard's west side, round again to the east along the quay under the cranes
lay('q1', track(on('m', 40, 2466)).arc(400, -86).to(pose(470, 1960, -90), .4).line(20), 'yard', ['m']);
lay('q2', track(pose(470, 1940, -90)).line(520).arc(400, 68).to(pose(960, RY.q, 0), .4).line(2380), 'quay');

// ================= the ground =================
C.zone('gr');
put('prtsea', SEA, { id: 'sea', options: { d: DEEP }, order: -40 }); put('prtsea', BAY, { id: 'bay', options: { d: 44 }, order: -39 });
put('prthull', HULL, { id: 'ship', color: '#24303f', options: { t: 'UNSINKABLE TOO|PORT MORTEM|HEAVE-HO' }, order: -38 });
// the quay's slabs, the yard's asphalt with the blocks' own footing, the rail yard, the landside, the old harbour's setts
ground([[-40, MOLE.y], [MOLE.x, MOLE.y], [MOLE.x, QY], [W + 40, QY], [W + 40, 1152], [-40, 1152]], 'quay', {}, { id: 'g-quay' });
ground([-40, 1152, W + 40, 2208], 'dark', {}, { id: 'g-yard' });
ground([-40, 2208, W + 40, 2624], 'cinder', { e: 10 }, { id: 'g-rail' });
ground([-40, 2624, W + 40, 3104], 'lane', { b: 'none' }, { id: 'g-land' });
ground([[1150, 3104], [3240, 3104], [3240, 3190], [1150, 3190]], 'setts', {}, { id: 'g-wharf' });
// ---------- the rails ----------
for (const k in T) put('jnctrack', T[k], { id: 't-' + k, options: { st: ST[k] }, order: 60 });
put('prtcrail', [[430, 815], [W + 40, 815]], { id: 'cr1', order: 50 }); put('prtcrail', [[430, 1081], [W + 40, 1081]], { id: 'cr2', order: 50 });

// ================= containers =================
// a block by its north-west corner: rows from north to south, how many high at each bay
const BLK = []; const block = (x, y, t, q = {}) => { const R = t.split('/'), nb = Math.max(...R.map(r => r.length)), w = nb * 194 - 6, d = R.length * 54 - 4, up = q.rot === 90; BLK.push([x, y, up ? d : w, up ? w : d]); return C.prop('prtstk', x + (up ? d : w) / 2, y + (up ? w : d) / 2, { text: t, var: .2, ...q }); };
C.zone('ya');
// row A, B, C from the quay inland
block(730, 1196, '111/121/222/332'); block(1452, 1196, '101/112/232/333'); block(2178, 1196, '11/21/22/33'); block(2900, 1196, '111/211/322/333');
block(730, 1556, '11/12/22/23'); block(1260, 1556, '111/212/223/333'); block(2560, 1556, '110/121/232/333'); block(3290, 1540, '1/1/2/2/3', { rot: 90 });
block(730, 1916, '111/122/223/333'); block(1460, 1916, '11/21/32/33'); block(2240, 1916, '111/121/222/332'); block(2960, 1916, '101/112/223/333');
// on the ship
C.zone('sh');
block(1124, 326, '11/12/22/33', { var: .8 }); block(1974, 326, '11/21/22/32', { var: .8 }); block(2490, 326, '1/1/2/3', { var: .8 });

// ================= cranes =================
C.zone('cr');
C.prop('prtsts', 1315, 948, { text: 'CRANE 1', color: '#4a86ab', var: .62 }); C.prop('prtsts', 2165, 948, { text: 'CRANE 2', color: '#c8842c', var: .3 }); C.prop('prtsts', 2890, 948, { text: 'CRANE 3', color: '#4a86ab', var: .1 }); C.prop('prtsts', 3650, 948, { text: 'CRANE 4', color: '#b5483a', var: .95 });
C.prop('prtrtg', 1548, 1660, { text: '236|YARD 1', color: '#c8842c', var: .2 }); C.prop('prtrtg', 2540, 2020, { text: '236|YARD 2', color: '#c8842c', var: .2 });
C.prop('prtrtg', 1900, 2266, { text: '270|RAIL 1', color: '#4a86ab', var: .8 }); C.prop('prtrtg', 2960, 2266, { text: '270|RAIL 2', color: '#4a86ab', var: .8 });
C.prop('prtstrad', 1960, 1720, { color: '#c8842c', var: .3 }); C.prop('prtreach', 2200, 1650, { var: .3 }); C.prop('prthaul', 1700, 1020, { var: .2, rot: 180 }); C.prop('prthaul', 2600, 870, { var: .6 });
C.prop('prtone', 2000, 1560, { var: .4 }); C.prop('prtone', 2300, 1780, { var: .8, rot: 20 }); C.prop('prtone', 2080, 1800, { var: .6, rot: 340 });

// ================= gangways, docks =================
C.zone('gw');
C.area('prtgang', 390, 392, 144, 96, { options: { s: 'ramp' } }); C.area('prtgang', 1016, 630, 104, 134, { options: { s: 'gang' } }); C.area('prtgang', 1716, 628, 150, 138, { options: { s: 'plate' } }); C.area('prtgang', 2372, 630, 104, 134, { options: { s: 'gang' } });
C.zone('dk');
C.area('prtdock', 1480, 3184, 92, 430, { options: { s: 'wood' } }); C.area('prtdock', 2060, 3184, 96, 520, { options: { s: 'stone' }, color: '#8f8b80' }); C.area('prtdock', 2640, 3184, 92, 410, { options: { s: 'wood' } });
C.area('prtdock', 1572, 3524, 488, 84, { options: { s: 'float' } }); C.area('prtdock', 1090, 3524, 390, 84, { options: { s: 'float' } }); C.area('prtdock', 2732, 3510, 560, 84, { options: { s: 'float' } }); C.area('prtbarge', 2156, 3380, 484, 124, {});

// ================= the finished file =================
SPAWN.push([60, 1000], [60, 2466], [4040, 1400], [4040, 2900], [600, 3800], [3700, 3700], [2300, 1700], [2800, 437], [700, 437]);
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
