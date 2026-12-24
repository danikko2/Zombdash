// tools/gen/section1-farm.js — Jones Farm (map 22), the whole map file, written from the layout below (the owner, Dec 23, 2026: "on section 1, I actually want to add another map right after Dave's house …
// down the road from Dave's house, basically. There's gonna be like a big cornfield. Big red barn, and then like a farmhouse, and then a lot of like open areas through the fields. But make it so that the
// crops are really tall … there's like openings that the players are gonna want to stay to, but zombies can go through the corn areas. But not all of them. Some of the areas kind of limit.").
// The road is the one that passes Dave's House, further east: the woods on its north side, the rail fence and the corn on its south side, as there. The drive leads down to the farmhouse (west of it) and the barn
// (east of it) with the yard before them; behind the yard the fields: a corn maze Jones charges money for, the great field with a crop circle he has nothing to say about, lanes for his machines between them.
//   node tools/build.js && node tools/gen/section1-farm.js [--check] [--plan out.png] [--dry]      writes src/maps/farm.json (a second run: "nothing to do")
//   then: node tools/check-map.js src/maps/farm.json
// The corn: src/js/world/s1-farm-2.js (paths jnfcorn, jnfmown, jnfclear) and -3.js; the buildings and pieces: -4.js, -5.js; the boss: bosses/jones.js.
'use strict';
const fs = require('fs'), path = require('path'), { city } = require('../lib/city-gen'), { Sheet, smooth } = require('../map-plan');
const FILE = path.join(__dirname, '../../src/maps/farm.json'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const LAYERS = [['terrain', 'Terrain', 'tiles'], ['roads', 'Roads & paths', 'tiles'], ['ground', 'Ground detail'], ['buildings', 'Buildings'], ['walls', 'Walls & collision'], ['env', 'Environmental props'], ['interior', 'Interior props'], ['vehicles', 'Vehicles'], ['effects', 'Effects & lights'], ['spawns', 'Zombie spawns'], ['features', 'Special features']].map(([id, name, kind = 'objects']) => ({ id, name, kind }));
const TW = 120, TH_ = 100, W = TW * 32, H = TH_ * 32;
const C = city({
  id: 'builtin-farm', name: 'Jones Farm', width: TW, height: TH_, ground: 'grass', lighting: { time: 'harvest', amount: 0.62 }, layers: LAYERS, created: '2026-12-24T04:00:00.000Z', updated: '2026-12-24T12:00:00.000Z',
  description: 'The next farm down the road from Dave’s House: corn higher than anybody’s head, a red barn, a white farmhouse and a corn maze nobody asked for. Farmer Jones is still getting the harvest in. The dead walk through the corn as if it were not there. You don’t.',
  playerStart: { x: 1690, y: 520 }, zombieSpawns: { points: [] }
});
const SPAWN = [], { rnd } = C, R0 = Math.round, D = Math.PI / 180;
// paths in the order they are laid (the later over the earlier)
let ORD = 0; const put = (kind, P, q = {}) => C.path(kind, P, { sharp: true, order: ++ORD, ...q }), box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const corn = (P, k = 'deep', q = {}) => put('jnfcorn', Array.isArray(P[0]) ? P : box(...P), { options: { k }, ...q }), mown = (P, w, s = 'stub', q = {}) => put('jnfmown', P, { width: w, options: { s }, ...q }), clear = (P, s = 'stub', q = {}) => put('jnfclear', P, { sharp: false, options: { s }, ...q });
const circle = (x, y, r, n = 20, sq = 1) => Array.from({ length: n }, (_, i) => [R0(x + Math.cos(i / n * 2 * Math.PI) * r), R0(y + Math.sin(i / n * 2 * Math.PI) * r * sq)]);
const off = (P, d) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * d, p[1] + (b[0] - a[0]) / l * d]; });
const cut = (P, x0, x1) => P.filter(p => p[0] >= x0 && p[0] <= x1);

// ================= the road and what is along it =================
const ROAD = smooth([[-60, 306], [420, 290], [960, 256], [1500, 240], [2060, 262], [2620, 296], [3220, 292], [3900, 250]], false).map(p => [R0(p[0]), R0(p[1])]);
const roadY = x => { for (let i = 1; i < ROAD.length; i++) if (ROAD[i][0] >= x) { const a = ROAD[i - 1], b = ROAD[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return ROAD[ROAD.length - 1][1]; };
C.zone('rd');
put('road', ROAD, { id: 'road', width: 116, sharp: false, options: { cl: 'double', lanes: 1, edge: 1, curb: 0, s: 'asphalt' }, order: 8 });
// the rail fence on its south side, with the drive, the field gate and a place where something came through it
const FN = off(ROAD, 100), fence = (x0, x1, o = {}) => put('woodfence', cut(FN, x0, x1).filter((p, i, L) => i % 2 === 0 || i === L.length - 1), { width: 6, order: 0, ...o });
fence(-60, 372); fence(474, 1590); fence(1788, 2950); fence(3132, 3900);

// ================= the fields =================
// Lanes are mown out of them; their edges lie on whole rows of corn (28 px) where they run east and west. BELT: the lane between the farmyard and the fields
C.zone('co');
const BELT = 1650;
corn([[96, 1010], [890, 1010], [890, 1556], [96, 1556]], 'deep', { id: 'f-west' });
corn([[104, 1744], [1490, 1744], [1490, 3024], [104, 3024]], 'deep', { id: 'f-maze' });
corn([[1682, 1744], [3764, 1744], [3764, 3024], [1682, 3024]], 'deep', { id: 'f-great' });
corn([[2760, 432], [2976, 436], [2976, 588], [2760, 588]], 'deep', { id: 'f-gate1' }); corn([[3140, 434], [3764, 404], [3764, 588], [3140, 588]], 'deep', { id: 'f-gate2' });   // along the road, both sides of the field gate
corn([[3500, 1064], [3764, 1064], [3764, 1556], [3500, 1556]], 'deep', { id: 'f-east' });
// ---------- the maze: from above it is a pig (two ears, two eyes, a snout with its nostrils); every way in it leads on ----------
const PIG = [800, 2420], onHead = (a, k = 1) => [R0(PIG[0] + Math.cos(a * D) * 556 * k), R0(PIG[1] + Math.sin(a * D) * 508 * k)], mir = P => P.map(p => [1600 - p[0], p[1]]);
const HEAD = Array.from({ length: 49 }, (_, i) => onHead(i * 7.5)), EAR = smooth([onHead(-158), [214, 2010], [212, 1838], [330, 1822], [440, 1858], onHead(-116)], false).map(p => p.map(R0));
corn([[1010, 2560], [1220, 2500], [1230, 2680], [1080, 2790], [1010, 2720]], 'thin', { id: 'f-cheek' });
mown(HEAD, 124, 'stub', { id: 'maze-ring' }); mown(EAR, 112, 'stub', { id: 'maze-ear1' }); mown(mir(EAR), 112, 'stub', { id: 'maze-ear2' });
for (const [n, f] of [['1', p => p], ['2', p => [1600 - p[0], p[1]]]]) { const E = f([600, 2240]); clear(circle(...E, 122, 20), 'stub', { id: 'maze-eye' + n }); mown([f([600, 2240]), f([420, 2140]), f(onHead(-146))], 104); mown([f([610, 2300]), f([650, 2420]), f([690, 2500])], 106); corn(circle(...E, 44, 12).map(p => p), 'deep', { id: 'maze-pupil' + n, sharp: false }); }
clear(circle(800, 2580, 236, 28, .64), 'stub', { id: 'maze-snout' }); for (const x of [722, 878]) corn(circle(x, 2582, 40, 12, 1.15), 'deep', { id: 'maze-nostril' + x, sharp: false });
mown([[800, 2700], [800, 3080]], 116); mown([[800, 1660], [800, 1930]], 132); mown([onHead(4), [1590, 2456]], 124); mown([onHead(176), [104, 2456], [40, 2456]], 112);
// ---------- the great field: a crop circle ----------
const CC = [2680, 2380], cc = (a, r) => [R0(CC[0] + Math.cos(a * D) * r), R0(CC[1] + Math.sin(a * D) * r)], flat = (P, w, q) => mown(P, w, 'flat', q);
flat(Array.from({ length: 49 }, (_, i) => cc(i * 7.5, 340)), 132, { id: 'cc-ring' }); clear(circle(...CC, 134, 24), 'flat', { id: 'cc-mid' });
for (const a0 of [20, 92, 164, 236, 308]) flat(Array.from({ length: 9 }, (_, i) => cc(a0 + i * 9, 110 + i * 29)), 96);                                                          // five arms, turning
for (const [a, r] of [[-64, 470], [-90, 500], [-116, 470]]) clear(circle(...cc(a, r), a === -90 ? 74 : 46, 14), 'flat');
flat([cc(-90, 330), [2680, 1880], [2680, 1660]], 116); flat([cc(28, 330), cc(28, 560), [3440, 2660]], 116); clear(circle(...cc(28, 520), 84, 16), 'flat'); flat([cc(150, 330), cc(150, 560), [1590, 2690]], 116); clear(circle(...cc(150, 520), 84, 16), 'flat');
flat([cc(80, 330), [2760, 2900], [2770, 3080]], 112);
// ---------- the scarecrow's clearing, and the way through it ----------
clear(circle(2020, 2040, 146, 18), 'stub', { id: 'c-scare' }); mown([[1600, 1890], [2020, 2040], cc(205, 340)], 128);
// ---------- dry corn anybody can push through: ways across ----------
corn([[1690, 2230], [2060, 2290], [2130, 2470], [2060, 2560], [1690, 2560]], 'thin', { id: 'thin-w' }); corn([[3120, 1960], [3350, 1900], [3350, 2360], [3140, 2290]], 'thin', { id: 'thin-e' }); corn([[300, 1180], [690, 1160], [700, 1420], [320, 1440]], 'thin', { id: 'thin-n' });
flat(Array.from({ length: 49 }, (_, i) => cc(i * 7.5, 340)), 132);
// ---------- lanes for the machines ----------
mown([[220, 1000], [220, 1660]], 130); mown([[220, 1296], [900, 1290]], 128);
mown([[-20, BELT], [W + 20, BELT]], 190, 'grass', { id: 'belt' }); mown([[1586, 1560], [1586, 3150]], 190, 'grass', { id: 'lane-mid' }); mown([[3440, 1560], [3440, 3150]], 176, 'grass', { id: 'lane-east' }); mown([[40, 3096], [3560, 3096]], 150, 'grass', { id: 'lane-south' });

// ================= the woods =================
// as round Dave's House: the forest floor nobody can walk into, oaks and pines on it
C.zone('wd');
const inP = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const edgeD = (P, x, y) => { let d = 1e9; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / l)); d = Math.min(d, Math.hypot(x - a[0] - (b[0] - a[0]) * t, y - a[1] - (b[1] - a[1]) * t)); } return d; };
function woods(id, P, { x0 = 6, y0 = 14, x1 = W - 6, y1 = H - 6, gap = 35 } = {}) {
  C.path('forest', P, { id: 'wood-' + id, solid: true }); const Q = P.concat([P[0]]), B = [Math.max(x0, Math.min(...P.map(p => p[0]))), Math.max(y0, Math.min(...P.map(p => p[1]))), Math.min(x1, Math.max(...P.map(p => p[0]))), Math.min(y1, Math.max(...P.map(p => p[1])))], T = [];
  for (let j = 0, y = B[1]; y < B[3]; y += gap * .82, j++) for (let x = B[0] + (j % 2) * gap / 2, i = 0; x < B[2]; x += gap, i++) { const u = x + (rnd(id, i, j, 1) - .5) * gap * .8, v = y + (rnd(id, i, j, 2) - .5) * gap * .7; if (!inP(P, u, v) || edgeD(Q, u, v) < 9) continue; const k = rnd(id, i, j, 3); if (k < .05) C.prop('sstump', u, v); else { const oak = k < .68; C.prop(oak ? 'foak' : 'fpine', u, v, { var: Math.round((Math.floor(rnd(id, i, j, 4) * (oak ? 13 : 12)) * 3 + Math.floor(rnd(id, i, j, 5) * 3))) / 100, color: oak ? '#224b22' : '#18391f' }); } } }
const north = Array.from({ length: 40 }, (_, i) => { const x = -30 + i * (W + 60) / 39; return [R0(x), R0(roadY(Math.max(0, Math.min(W, x))) - 58 - 44 - 16 * Math.sin(i * .9) - 14 * rnd('n', i))]; });
woods('n', [[W + 30, -30], [-30, -30], ...north]);
woods('w', smooth([[-30, 420], [60, 428], [96, 520], [84, 640], [100, 760], [82, 880], [92, 990], [70, 1100], [84, 1240], [64, 1380], [80, 1500], [40, 1545], [-30, 1550]], false).map(p => p.map(R0)));
woods('e', smooth([[W + 30, 420], [3790, 430], [3772, 560], [3786, 700], [3762, 820], [3778, 960], [3770, 1100], [3784, 1240], [3768, 1400], [3786, 1520], [W + 30, 1550]], false).map(p => p.map(R0)));
woods('se', smooth([[W + 30, 1756], [3790, 1766], [3772, 1900], [3790, 2060], [3770, 2240], [3786, 2420], [3768, 2600], [3788, 2800], [3772, 2980], [3790, 3160], [W + 30, 3230]], false).map(p => p.map(R0)));
woods('sw', smooth([[-30, 1756], [50, 1766], [78, 1900], [58, 2060], [80, 2220], [66, 2380], [-30, 2392]], false).map(p => p.map(R0))); woods('sw2', smooth([[-30, 2520], [58, 2530], [80, 2660], [62, 2800], [78, 2940], [50, 3010], [-30, 3020]], false).map(p => p.map(R0)));

// ================= the farmyard's ground =================
C.zone('yd');
const ruts = (P, q = {}, w = 88) => put('jnfruts', P, { sharp: false, width: w, ...q });
ruts([[1690, 250], [1692, 520], [1700, 860], [1740, 1140], [1800, 1330]], { id: 'drive', options: { k: 'drive', f: 90 } }, 92);
put('jnfground', smooth([[1500, 1150], [1700, 1120], [2060, 1146], [2480, 1150], [2800, 1130], [3080, 1160], [3110, 1380], [3070, 1545], [2700, 1552], [2200, 1540], [1800, 1552], [1540, 1530], [1450, 1380]], true).map(p => p.map(R0)), { id: 'yard', options: { s: 'earth', e: 26 }, order: 4 });

// ================= the farmhouse =================
// seven rooms, two ways out of each; its front with the porch looks south on the yard
C.zone('house');
const HX = 1000, HY = 620;
C.building('house', { style: 'siding', color: '#f2efe4', inner: 'wall', zone: 0,
  rooms: { kitchen: [HX, HY, 180, 180, 'kitchen'], hall: [HX + 180, HY, 110, 180, 'darkwood'], bedroom: [HX + 290, HY, 210, 180, 'rose'], dining: [HX, HY + 180, 160, 200, 'wood'], parlour: [HX + 160, HY + 180, 210, 200, 'wood'], bath: [HX + 370, HY + 180, 130, 84, 'bath'], den: [HX + 370, HY + 264, 130, 116, 'olive'] },
  open: [['hall', 'n', 55, 56, 'door'], ['hall', 'w', 100, 52, 'door'], ['hall', 'e', 100, 52, 'door'], ['hall', 's', 60, 56, 'door'], ['kitchen', 's', 80, 52, 'door'], ['dining', 'e', 100, 56, 'door'], ['parlour', 's', 105, 60, 'sdoor'], ['parlour', 'e', 146, 52, 'door'], ['bedroom', 's', 140, 48, 'door'], ['bath', 's', 60, 48, 'door'], ['den', 'e', 58, 52, 'sdoor'],
    ['kitchen', 'n', 60, 44, 'window'], ['kitchen', 'w', 90, 44, 'window'], ['kitchen', 'n', 130, 44, 'window'], ['bedroom', 'n', 60, 44, 'window'], ['bedroom', 'n', 150, 44, 'window'], ['bedroom', 'e', 90, 44, 'window'], ['dining', 'w', 100, 44, 'window'], ['dining', 's', 50, 44, 'window'], ['dining', 's', 112, 44, 'window'], ['parlour', 's', 36, 40, 'window'], ['parlour', 's', 174, 40, 'window'], ['bath', 'e', 40, 36, 'window'], ['den', 's', 66, 44, 'window']],
  roofs: [[HX, HY, 500, 380, { jn: 'house', c: 'grey', s: 'white', p: 46 }]] });
const PORCH = [1056, 1003, 388, 84]; C.area('porch', ...PORCH, { color: '#b9b2a4' }); C.feature('roof', ...PORCH, { jn: 'porch', open: 1, h: 84, p: 15, s: 'white' });
for (let i = 0; i <= 4; i++) { const x = PORCH[0] + 6 + (PORCH[2] - 12) * i / 4; if (Math.abs(x - 1250) > 40) C.wall(x - 4, PORCH[1] + PORCH[3] - 8, 8, 8, 'hidden'); }

// ================= the barn =================
C.zone('barn');
const BX = 2040, BY = 640, BW = 440, BH = 500;
C.building('barn', { style: 'wood', color: '#a5392e', inner: 'wood', zone: 0,
  rooms: { hall: [BX, BY, BW, BH, 'none'], bay: [BX + BW, 800, 230, 340, 'none'] },
  open: [['hall', 'n', 220, 132, 'door'], ['hall', 's', 220, 132, 'door'], ['bay', 's', 115, 168, 'garage', '#a5392e'], ['hall', 'e', 330, 60, 'garage', '#7a5636']],
  roofs: [[BX, BY, BW, BH, { jn: 'barn', h: 112, p: 50, s: 'red' }], [BX + BW, 800, 230, 340, { jn: 'bay', h: 100, p: 15, s: 'red' }]] });
C.area('floor', BX, BY, BW, BH, { color: '#8a6a44', options: { pt: 'plain', in: 1 }, order: -200 }); C.area('floor', BX + BW, 800, 230, 340, { color: '#6f655a', options: { pt: 'concrete', in: 1 } });
put('jnfground', box(BX + 3, BY + 3, BX + BW - 3, BY + BH - 3), { options: { s: 'planks', e: 0 }, order: 300 });
C.prop('craftbench', BX + 90, BY + 30);

// ================= the finished file =================
const map = C.done(); map.zombieSpawns = { points: SPAWN.map(([x, y], i) => ({ id: 'sp' + (i + 1), x, y })) };
if (arg('plan')) plan(path.resolve(arg('plan')), +(arg('scale') || .3));
for (const n of C.notes) console.log('note: ' + n);
if (A.includes('--check')) for (const n of C.check()) console.log('check: ' + n);
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(map)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('farm.json: nothing to do'); else if (A.includes('--dry')) console.log('farm.json: would change'); else { fs.writeFileSync(FILE, t); console.log('farm.json: written, ' + Object.keys(C.M).map(k => C.M[k].length + ' ' + k).join(', ')); } }
function plan(out, k) {
  const S = new Sheet(W, H, k, '#4f9a44');
  for (const p of C.M.paths.slice().sort((a, b) => (a.order || 0) - (b.order || 0))) { const P = p.sharp ? p.points : smooth(p.points, p.kind === 'jnfclear'), v = (p.options || {}).k, s = (p.options || {}).s;
    if (p.kind === 'jnfcorn') S.poly(P, v === 'thin' ? '#c8b050' : v === 'shut' ? '#24481c' : '#33702a'); else if (p.kind === 'jnfmown') S.line(P, p.width, s === 'grass' ? '#6fae52' : s === 'flat' ? '#d8c070' : '#b08a50'); else if (p.kind === 'jnfclear') S.poly(P, s === 'flat' ? '#d8c070' : '#b08a50'); else if (p.kind === 'road') S.line(P, p.width, '#46424a'); else if (p.kind === 'woodfence') S.line(P, 10, '#6a4a2a'); else if (p.kind === 'forest') S.poly(P, '#4a3020'); }
  S.save(out); console.log('plan: ' + out);
}
module.exports = { C };
