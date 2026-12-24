// tools/gen/section1-farm.js — Jones Farm (map 22), the whole map file, written from the layout below (the owner, Dec 23, 2026: "on section 1, I actually want to add another map right after Dave's house …
// down the road from Dave's house, basically. There's gonna be like a big cornfield. Big red barn, and then like a farmhouse, and then a lot of like open areas through the fields. But make it so that the
// crops are really tall … there's like openings that the players are gonna want to stay to, but zombies can go through the corn areas. But not all of them. Some of the areas kind of limit.").
// The road is the one that passes Dave's House, further east: the woods on its north side, the rail fence and the corn on its south side, as there. The drive leads down between the farmhouse (west of it)
// and the barn (east of it) to the yard before them; behind the yard the fields: a corn maze Jones charges money for, the great field with a crop circle he has nothing to say about, and between them lanes
// wide enough for his combine harvester. Corn stands close up to the yard, the house and the road, so that open ground is where he keeps it open.
//   node tools/build.js && node tools/gen/section1-farm.js [--check] [--plan out.png] [--dry]      writes src/maps/farm.json (a second run: "nothing to do")
//   then: node tools/check-map.js src/maps/farm.json
// The corn: src/js/world/s1-farm-2.js (paths jnfcorn, jnfmown, jnfclear) and -3.js; the ground: -6.js; the buildings and pieces: -4.js, -5.js; the boss: bosses/jones.js.
'use strict';
const fs = require('fs'), path = require('path'), { city } = require('../lib/city-gen'), { Sheet, smooth } = require('../map-plan');
const FILE = path.join(__dirname, '../../src/maps/farm.json'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const LAYERS = [['terrain', 'Terrain', 'tiles'], ['roads', 'Roads & paths', 'tiles'], ['ground', 'Ground detail'], ['buildings', 'Buildings'], ['walls', 'Walls & collision'], ['env', 'Environmental props'], ['interior', 'Interior props'], ['vehicles', 'Vehicles'], ['effects', 'Effects & lights'], ['spawns', 'Zombie spawns'], ['features', 'Special features']].map(([id, name, kind = 'objects']) => ({ id, name, kind }));
const TW = 120, TH_ = 100, W = TW * 32, H = TH_ * 32;
const C = city({
  id: 'builtin-farm', name: 'Jones Farm', width: TW, height: TH_, ground: 'grass', lighting: { time: 'harvest', amount: 0.62 }, layers: LAYERS, created: '2026-12-24T04:00:00.000Z', updated: '2026-12-24T12:00:00.000Z',
  description: 'The next farm down the road from Dave’s House: corn higher than anybody’s head, a red barn, a white farmhouse and a corn maze nobody asked for. Farmer Jones is still getting the harvest in. The dead walk through the corn as if it were not there. You don’t.',
  playerStart: { x: 1690, y: 540 }, zombieSpawns: { points: [] }
});
const SPAWN = [], { rnd } = C, R0 = Math.round, D = Math.PI / 180;
// paths in the order they are laid (the later over the earlier)
let ORD = 0; const put = (kind, P, q = {}) => C.path(kind, P, { sharp: true, order: ++ORD, ...q }), box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const corn = (P, k = 'deep', q = {}) => put('jnfcorn', Array.isArray(P[0]) ? P : box(...P), { options: { k }, ...q }), mown = (P, w, s = 'stub', q = {}) => put('jnfmown', P, { width: w, options: { s }, ...q }), clear = (P, s = 'stub', q = {}) => put('jnfclear', P, { sharp: false, options: { s }, ...q });
const ground = (P, s, q = {}) => put('jnfground', P.map(p => p.map(R0)), { options: { s, e: 22 }, sharp: false, ...q }), ruts = (P, k = 'ruts', w, f = 120, q = {}) => put('jnfruts', P.map(p => p.map(R0)), { sharp: false, width: w || (k === 'foot' ? 26 : 88), options: { k, f }, ...q });
const circle = (x, y, r, n = 20, sq = 1) => Array.from({ length: n }, (_, i) => [R0(x + Math.cos(i / n * 2 * Math.PI) * r), R0(y + Math.sin(i / n * 2 * Math.PI) * r * sq)]);
const off = (P, d) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * d, p[1] + (b[0] - a[0]) / l * d]; });
const cut = (P, x0, x1) => P.filter(p => p[0] >= x0 && p[0] <= x1), sign = (x, y, text, color, q = {}) => C.prop('jnfsign', x, y, { text, color, ...q });

// ================= the road and what is along it =================
const ROAD = smooth([[-60, 306], [420, 290], [960, 256], [1500, 240], [2060, 262], [2620, 296], [3220, 292], [3900, 250]], false).map(p => [R0(p[0]), R0(p[1])]);
const roadY = x => { for (let i = 1; i < ROAD.length; i++) if (ROAD[i][0] >= x) { const a = ROAD[i - 1], b = ROAD[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return ROAD[ROAD.length - 1][1]; };
C.zone('rd');
put('road', ROAD, { id: 'road', width: 116, sharp: false, options: { cl: 'double', lanes: 1, edge: 1, curb: 0, s: 'asphalt' }, order: 8 });
// the rail fence on its south side, with the drive, the field gate and a place where something came through it
const FN = off(ROAD, 100), fence = (x0, x1, o = {}) => put('woodfence', cut(FN, x0, x1).filter((p, i, L) => i % 2 === 0 || i === L.length - 1), { width: 6, order: 0, ...o }), rail = (P, o = {}) => put('woodfence', P, { width: 6, order: 0, ...o });
fence(-60, 300); fence(402, 1580); fence(1800, 2950); fence(3132, 3315); put('woodfence', [[3310, 388], [3406, 383], [3505, 377], [3548, 374]], { width: 6, order: 0 }); put('woodfence', [[3648, 368], [3699, 364], [3782, 358], [3884, 352]], { width: 6, order: 0 });
C.prop('jnfgatep', 1594, 362); C.prop('jnfgatep', 1786, 362); C.prop('jnfgate', 1690, 362, { text: 'JONES FARM|NO TRESPASSING', var: .6 });
C.prop('jnfmail', 1822, 334); sign(1928, 367, 'THIS MEANS YOU|DAVE', '#e9e0c8'); sign(300, 206, "DAVE'S HOUSE|BACK THAT WAY. KEEP GOING.", '#4d7a56'); sign(3040 - 130, 420, 'TRESPASSERS|WILL BE HARVESTED', '#c79f63');

// ================= the fields =================
// Lanes are mown out of them; their edges lie on whole rows of corn (28 px) where they run east and west. BELT: the lane between the farmyard and the fields
C.zone('co');
const BELT = 1650, S_ = 2996;
corn([[36, 1010], [890, 1010], [890, 1556], [36, 1556]], 'deep', { id: 'f-west' });   // (the corn reaches into the edge of the woods: no slit to get caught in)
corn([[32, 1744], [1490, 1744], [1490, S_], [32, S_]], 'deep', { id: 'f-maze' });
corn([[1682, 1744], [3806, 1744], [3806, S_], [1682, S_]], 'deep', { id: 'f-great' });
corn([[640, 388], [780, 376], [960, 366], [1300, 351], [1416, 350], [1416, 506], [640, 506]], 'deep', { id: 'f-north' });                                                                  // between the road and the house
corn([[2560, 404], [2760, 407], [2906, 408], [2906, 588], [2760, 588], [2560, 560]], 'deep', { id: 'f-gate1' }); corn([[3140, 404], [3310, 397], [3505, 386], [3700, 373], [3806, 366], [3806, 560], [3140, 560]], 'deep', { id: 'f-gate2' });   // both sides of the field gate
corn([[3520, 1010], [3806, 1010], [3806, 1556], [3520, 1556]], 'deep', { id: 'f-east' });
corn([[1838, 1412], [2152, 1412], [2152, 1556], [1838, 1556]], 'deep', { id: 'f-yard1' }); corn([[2368, 1412], [2704, 1412], [2704, 1556], [2368, 1556]], 'deep', { id: 'f-yard2' });              // up to the yard, a way out of it opposite the barn
corn([[-40, 3160], [W + 40, 3160], [W + 40, H + 40], [-40, H + 40]], 'shut', { id: 'f-south' });                                                                              // the end of the map
// ---------- the maze: from above it is a pig (two ears, two eyes, a snout with its nostrils); every way in it leads on ----------
const PIG = [800, 2410], onHead = (a, k = 1) => [R0(PIG[0] + Math.cos(a * D) * 556 * k), R0(PIG[1] + Math.sin(a * D) * 500 * k)], mir = P => P.map(p => [1600 - p[0], p[1]]);
const HEAD = Array.from({ length: 49 }, (_, i) => onHead(i * 7.5)), EAR = smooth([onHead(-158), [214, 2010], [212, 1838], [330, 1822], [440, 1858], onHead(-116)], false).map(p => p.map(R0));
corn([[960, 2540], [1290, 2460], [1330, 2650], [1120, 2820], [940, 2720]], 'thin', { id: 'f-cheek' }); corn([[640, 2540], [310, 2460], [270, 2650], [480, 2820], [660, 2720]], 'thin', { id: 'f-cheek2' });
mown(HEAD, 124, 'stub', { id: 'maze-ring' }); mown([[374, 2731], [300, 2860], [262, 3060]], 112, 'stub', { id: 'maze-out-w' });   // (a second way down to the south track)
 mown(EAR, 112, 'stub', { id: 'maze-ear1' }); mown(mir(EAR), 112, 'stub', { id: 'maze-ear2' });
for (const [n, f] of [['1', p => p], ['2', p => [1600 - p[0], p[1]]]]) { const E = f([600, 2230]); clear(circle(...E, 122, 20), 'stub', { id: 'maze-eye' + n }); mown([E, f([420, 2130]), f(onHead(-146))], 104); mown([f([610, 2290]), f([650, 2410]), f([690, 2490])], 106); corn(circle(...E, 44, 12), 'deep', { id: 'maze-pupil' + n, sharp: false }); }
clear(circle(800, 2570, 240, 28, .66), 'stub', { id: 'maze-snout' }); for (const x of [716, 884]) corn(circle(x, 2592, 38, 12, 1.15), 'deep', { id: 'maze-nostril' + x, sharp: false });
mown([[800, 2690], [800, 3080]], 116); mown([[800, 1660], [800, 1920]], 132); mown([onHead(4), [1590, 2446]], 124);
// ---------- the great field: a crop circle ----------
const CC = [2680, 2370], cc = (a, r) => [R0(CC[0] + Math.cos(a * D) * r), R0(CC[1] + Math.sin(a * D) * r)], flat = (P, w, q) => mown(P, w, 'flat', q), RING = Array.from({ length: 49 }, (_, i) => cc(i * 7.5, 340));
// dry corn anybody can push through: ways across. It is laid before the lanes, or a strip of green corn would shut it off from them
corn([[1600, 2220], [2060, 2270], [2130, 2450], [2060, 2540], [1600, 2540]], 'thin', { id: 'thin-w' }); corn([[2990, 1980], [3440, 1880], [3440, 2300], [3010, 2310]], 'thin', { id: 'thin-e' }); corn([[2300, 2700], [2620, 2700], [2560, 3060], [2340, 3060]], 'thin', { id: 'thin-s' });
flat(RING, 132, { id: 'cc-ring' }); clear(circle(...CC, 134, 24), 'flat', { id: 'cc-mid' });
for (const a0 of [20, 92, 164, 236, 308]) flat(Array.from({ length: 9 }, (_, i) => cc(a0 + i * 9, 110 + i * 29)), 96);                                                          // five arms, turning
for (const [a, r] of [[-62, 440], [-90, 490], [-118, 440]]) clear(circle(...cc(a, r), a === -90 ? 74 : 54, 14), 'flat');
flat([cc(-90, 330), [2680, 1880], [2680, 1660]], 116); flat([cc(28, 330), cc(28, 560), [3440, 2660]], 116); clear(circle(...cc(28, 520), 84, 16), 'flat'); flat([cc(150, 330), cc(150, 560), [1590, 2680]], 116); clear(circle(...cc(150, 520), 84, 16), 'flat');
flat([cc(80, 330), [2760, 2890], [2770, 3070]], 112);
// ---------- the scarecrow's clearing, and the way through it ----------
clear(circle(2020, 2030, 146, 18), 'stub', { id: 'c-scare' }); mown([[1600, 1890], [2020, 2030], cc(205, 340)], 128);
corn([[380, 1000], [660, 1000], [716, 1200], [700, 1440], [340, 1448], [318, 1190]], 'thin', { id: 'thin-n' });
// ---------- the harvest camp in the corner behind the east lane ----------
clear([[3440, 2360], [3600, 2350], [3720, 2440], [3728, 2600], [3640, 2700], [3440, 2710]], 'stub', { id: 'c-camp' }); corn(circle(3560, 2530, 40, 12), 'deep', { id: 'camp-tuft', sharp: false });
// ---------- lanes for the machines ----------
mown([[3598, 346], [3596, 470], [3580, 600]], 108, 'stub', { id: 'lane-pond' });   // from the hole in the fence to the pond: the road is no dead end
mown([[220, 960], [220, 1660]], 130); mown([[220, 1294], [900, 1290]], 128); clear([[628, 1560], [628, 1458], [772, 1458], [772, 1560]], 'grass', { id: 'c-booth', sharp: true });
mown([[-20, BELT], [W + 20, BELT]], 190, 'grass', { id: 'belt' }); mown([[1586, 1560], [1586, 3060]], 190, 'grass', { id: 'lane-mid' }); mown([[3440, 1560], [3440, 3064]], 176, 'grass', { id: 'lane-east' }); mown([[40, 3078], [3700, 3078]], 164, 'grass', { id: 'lane-south' });

// ================= the woods =================
// as round Dave's House: the forest floor nobody can walk into, oaks and pines on it
C.zone('wd');
const inP = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const edgeD = (P, x, y) => { let d = 1e9; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / l)); d = Math.min(d, Math.hypot(x - a[0] - (b[0] - a[0]) * t, y - a[1] - (b[1] - a[1]) * t)); } return d; };
function woods(id, P, { x0 = 6, y0 = 14, x1 = W - 6, y1 = H - 6, gap = 35 } = {}) {
  C.path('forest', P, { id: 'wood-' + id, solid: true }); const Q = P.concat([P[0]]), B = [Math.max(x0, Math.min(...P.map(p => p[0]))), Math.max(y0, Math.min(...P.map(p => p[1]))), Math.min(x1, Math.max(...P.map(p => p[0]))), Math.min(y1, Math.max(...P.map(p => p[1])))];
  for (let j = 0, y = B[1]; y < B[3]; y += gap * .82, j++) for (let x = B[0] + (j % 2) * gap / 2, i = 0; x < B[2]; x += gap, i++) { const u = Math.max(4, Math.min(W - 4, x + (rnd(id, i, j, 1) - .5) * gap * .8)), v = Math.max(4, Math.min(H - 4, y + (rnd(id, i, j, 2) - .5) * gap * .7)); if (!inP(P, u, v) || edgeD(Q, u, v) < 9) continue; const k = rnd(id, i, j, 3); if (k < .05) C.prop('sstump', u, v); else { const oak = k < .68; C.prop(oak ? 'foak' : 'fpine', u, v, { var: Math.round((Math.floor(rnd(id, i, j, 4) * (oak ? 13 : 12)) * 3 + Math.floor(rnd(id, i, j, 5) * 3))) / 100, color: oak ? '#224b22' : '#18391f' }); } } }
const north = Array.from({ length: 40 }, (_, i) => { const x = -30 + i * (W + 60) / 39; return [R0(x), R0(roadY(Math.max(0, Math.min(W, x))) - 58 - 48 - 16 * Math.sin(i * .9) - 14 * rnd('n', i))]; });
woods('n', [[W + 30, -30], [-30, -30], ...north]);
woods('w', smooth([[-30, 420], [60, 428], [96, 520], [84, 640], [100, 760], [82, 880], [92, 990], [70, 1100], [84, 1240], [64, 1380], [80, 1500], [40, 1545], [-30, 1550]], false).map(p => p.map(R0)));
woods('e', smooth([[W + 30, 420], [3790, 430], [3772, 560], [3786, 700], [3762, 820], [3778, 960], [3770, 1100], [3784, 1240], [3768, 1400], [3786, 1520], [W + 30, 1550]], false).map(p => p.map(R0)));
woods('se', smooth([[W + 30, 1756], [3790, 1766], [3772, 1900], [3790, 2060], [3770, 2240], [3786, 2420], [3768, 2600], [3788, 2800], [3772, 2980], [3720, 3010], [3706, 3080], [3726, 3150], [W + 30, 3230]], false).map(p => p.map(R0)));
woods('sw', smooth([[-30, 1756], [50, 1766], [78, 1900], [58, 2060], [80, 2220], [66, 2380], [58, 2530], [80, 2660], [62, 2800], [78, 2940], [50, 3000], [-30, 3004]], false).map(p => p.map(R0)));

// ================= the farmyard's ground =================
C.zone('yd');
ground([[1540, 1160], [1700, 1130], [2060, 1146], [2480, 1148], [2760, 1128], [3000, 1180], [3090, 1290], [3096, 1500], [2960, 1556], [2740, 1552], [2706, 1420], [2360, 1408], [2330, 1560], [2190, 1560], [2160, 1408], [1846, 1408], [1800, 1556], [1660, 1560], [1520, 1440]], 'earth', { id: 'yard' });
ground([[2030, 560], [2260, 530], [2500, 548], [2520, 640], [2030, 640]], 'earth'); ground([[3182, 1130], [3380, 1124], [3400, 1250], [3384, 1386], [3280, 1400], [3174, 1380], [3164, 1250]], 'mud', { id: 'pen-mud' });
ground([[640, 650], [930, 646], [936, 800], [930, 944], [644, 946], [634, 800]], 'soil', { id: 'garden', options: { s: 'soil', e: 22, r: 24 } }); ground([[1030, 1262], [1290, 1250], [1420, 1280], [1430, 1500], [1300, 1536], [1040, 1530]], 'soil', { id: 'patch' });
ground([[130, 460], [560, 450], [590, 700], [560, 930], [150, 940]], 'lush', { options: { s: 'lush', e: 40 } }); ground([[3180, 640], [3640, 640], [3700, 820], [3620, 1000], [3180, 1000]], 'lush', { options: { s: 'lush', e: 40 } });
ruts([[1690, 236], [1692, 520], [1698, 860], [1730, 1120], [1790, 1300]], 'drive', 92, 100, { id: 'drive' });
// where he drives: from the drive to the barn and the machine bay, out to the fields, along every lane; from the field gate round the back
ruts([[1720, 1040], [1790, 1240], [1960, 1290], [2180, 1262], [2258, 1150], [2260, 1000]]); ruts([[1960, 1300], [2300, 1330], [2520, 1290], [2595, 1160]]); ruts([[2595, 1160], [2560, 1300], [2330, 1370], [2262, 1480], [2262, 1650]]); ruts([[1800, 1290], [1700, 1420], [1610, 1560], [1586, 1740], [1586, 2300], [1588, 3078]]);
ruts([[-40, BELT], [800, BELT + 2], [1586, BELT - 4], [2400, BELT + 3], [W + 40, BELT]], 'ruts', 92, 0); ruts([[3440, 1600], [3442, 2300], [3440, 3060]], 'ruts', 88, 100); ruts([[60, 3078], [1586, 3080], [2600, 3076], [3640, 3078]], 'ruts', 88, 100);
ruts([[3040, 280], [3040, 480], [3020, 700], [3030, 940], [3030, 1160], [2940, 1330], [2560, 1340]]); ruts([[3000, 640], [2760, 620], [2500, 590], [2260, 560], [1960, 600], [1720, 640]], 'ruts', 84, 140); ruts([[3060, 1300], [3130, 1470], [3110, 1640]], 'ruts', 84, 80);
// where people walk
ruts([[1250, 1090], [1262, 1170], [1400, 1210], [1580, 1220]], 'foot', 34, 60); ruts([[1262, 1170], [1120, 1200], [960, 1200], [900, 1290]], 'foot', 26, 60); ruts([[1235, 612], [1180, 570], [980, 570], [900, 640]], 'foot', 26, 60); ruts([[1500, 942], [1580, 930], [1680, 900]], 'foot', 28, 40); ruts([[940, 800], [990, 960], [960, 1190]], 'foot', 24, 60);
ruts([[620, 800], [560, 760], [400, 700], [260, 820], [222, 960]], 'foot', 26, 60); ruts([[1730, 700], [1800, 720], [1870, 760]], 'foot', 26, 40); ruts([[700, 1540], [760, 1640], [800, 1750]], 'foot', 40, 40); ruts([[3040, 900], [3120, 840], [3180, 850]], 'foot', 26, 40); ruts([[3440, 2440], [3560, 2430], [3660, 2520]], 'foot', 30, 60);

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
for (const x of [PORCH[0] + 6, 1212, 1288, PORCH[0] + PORCH[2] - 6]) C.wall(x - 4, PORCH[1] + PORCH[3] - 8, 8, 8, 'hidden');   // its posts (world/s1-farm-4.js jnfPosts)
C.fit('house.kitchen', [['n', 'kc_range', 24], ['n', 'kc_sink', 66], ['n', 'kc_long', 126], ['e', 'kfridge', 42], ['w', 'kpantry', 36], ['c', 'ktable_s', [36, 146], { slide: 10 }]]);
C.fit('house.hall', [['w', 'gclock', 44], ['e', 'dress_w', 36, { on: 0 }], ['w', 'footlk', 160], ['e', 'plant', 160]]);
C.fit('house.bedroom', [['n', 'mbed', 106], ['n', 'nstand', 62], ['n', 'nstand', 150], ['e', 'wardrobe', 34], ['s', 'dress_m', 52], ['e', 'armch', 146]]);
C.fit('house.dining', [['c', 'ktable', [74, 118], { slide: 10 }], ['w', 'dress_w', 40], ['n', 'plant', 128], ['e', 'bookshelf', 36], ['s', 'chair', 22]]);
C.fit('house.parlour', [['n', 'fplace', 156], ['c', 'sofa3', [134, 96], { rot: 180, slide: 16 }], ['c', 'coffeetable', [134, 78], { slide: 10 }], ['w', 'piano', 46], ['e', 'gclock', 88], ['s', 'flamp', 66], ['s', 'armch', 28]]);
C.fit('house.bath', [['w', 'tub', 42], ['n', 'toilet', 102], ['e', 'msink', 66]]);
C.fit('house.den', [['s', 'owroll', 34], ['n', 'cabinet', 20], ['s', 'plant', 114], ['c', 'owrocker', [82, 98], { slide: 14 }]]);
C.area('rug', HX + 70, HY + 90, 0, 0); C.M.areas.pop();
for (const [x, y, w, h, c, c2] of [[1040, 896, 78, 62, '#7a3a34', '#94534a'], [1262, 850, 104, 66, '#3f5f56', '#577a6e'], [1348, 710, 92, 54, '#6b4a6a', '#856284'], [1212, 720, 46, 70, '#7a5a34', '#94744a'], [1222, 972, 56, 22, '#6a4a3a', '#8a6a4a']]) C.area('rug', x, y, w, h, { color: c, color2: c2, options: { pat: 0, fringe: 1 } });
for (const [x, y, w, h, c, s] of [[HX, HY, 180, 180, '#ffe6b4', 1], [HX + 180, HY, 110, 180, '#ffd8a0', .8], [HX + 290, HY, 210, 180, '#ffd8a0', .8], [HX, HY + 180, 160, 200, '#ffe0a8', .9], [HX + 160, HY + 180, 210, 200, '#ffd8a0', 1], [HX + 370, HY + 180, 130, 84, '#fff2c8', .9], [HX + 370, HY + 264, 130, 116, '#ffd8a0', .8]]) C.area('roomlight', x, y, w, h, { color: c, options: { s } });
for (const p of C.M.props) if (['chair', 'flamp', 'plant'].includes(p.kind) && p.y > 975 && p.y < 1000 && p.x > HX && p.x < HX + 500) p.y -= 5;   // clear of the front wall
C.area('roomlight', ...PORCH, { color: '#ffd08a', options: { s: .8 } });
// on the porch and along it
C.prop('owrocker', 1092, 1036); C.prop('owrocker', 1127, 1036); C.prop('jnfchurn', 1404, 1034, { var: .5 }); C.prop('jack', 1202, 1104); C.prop('jack', 1300, 1104, { var: .6 }); for (const x of [1130, 1370]) C.prop('fbed', x, 1106);

// ================= the barn =================
C.zone('barn');
const BX = 2040, BY = 640, BW = 440, BH = 500;
C.building('barn', { style: 'wood', color: '#a5392e', inner: 'wood', zone: 0,
  rooms: { hall: [BX, BY, BW, BH, 'none'], bay: [BX + BW, 800, 230, 340, 'none'] },
  open: [['hall', 'n', 220, 132, 'door'], ['hall', 's', 220, 132, 'door'], ['bay', 's', 115, 204, 'garage', '#a5392e'], ['hall', 'e', 252, 60, 'garage', '#7a5636']],
  roofs: [[BX, BY, BW, BH, { jn: 'barn', h: 112, p: 50, s: 'red' }], [BX + BW, 800, 230, 340, { jn: 'bay', h: 100, p: 15, s: 'red' }]] });
C.area('floor', BX, BY, BW, BH, { color: '#8a6a44', options: { pt: 'plain', in: 1 }, order: -200 }); C.area('floor', BX + BW, 800, 230, 340, { color: '#6f655a', options: { pt: 'concrete', in: 1 } });
put('jnfground', box(BX + 3, BY + 3, BX + BW - 3, BY + BH - 3), { options: { s: 'planks', e: 0 }, order: 300 });
C.prop('craftbench', BX + 84, BY + 28); C.prop('jnfsacks', BX + 30, BY + 24);
// the loft over the north-east corner, what stands under it; the small one in the south-west corner over the tools
C.prop('jnfloft', BX + BW - 73, BY + 104, { var: 0 }); C.prop('jnfpost', BX + BW - 137, BY + 198); C.wall(BX + BW - 40, BY + 214, 24, 8, 'hidden'); C.prop('jnfstack', BX + BW - 39, BY + 32, { var: .4 }); C.prop('jnfchurn', BX + BW - 100, BY + 22, { var: .9 }); C.prop('barrel', BX + BW - 16, BY + 100); C.prop('barrel', BX + BW - 16, BY + 124);
C.prop('jnfloft', BX + 73, BY + BH - 64, { var: .8 }); C.prop('jnfpost', BX + 137, BY + BH - 122); C.prop('owtools', BX + 24, BY + BH - 60, { rot: 270 }); C.prop('jnfsacks', BX + 62, BY + BH - 22); C.prop('barrel', BX + 104, BY + BH - 6);
// stalls along the west wall, one with hay, one with a trough
for (const y of [170, 272, 374]) { C.prop('owstall', BX + 52, BY + y); if (y < 374) C.prop('jnfpost', BX + 104, BY + y - 3); } C.prop('jnffork', BX + 24, BY + 196); C.prop('jnftrough', BX + 18, BY + 322, { rot: 90, var: .7 }); C.prop('jnfladder', BX + 36, BY + 250);
C.prop('jnftractor', BX + BW - 38, BY + 366, { rot: 90, var: .8 }); C.prop('jnfstack', BX + BW - 58, BY + BH - 18, { var: .8 }); C.prop('bucket', BX + BW - 84, BY + 420); C.prop('jnfpost', BX + BW - 137, BY + 330); C.prop('shovel', BX + 14, BY + 128);
C.prop('jnfhang', BX + 220, BY + 130); C.prop('jnfhang', BX + 220, BY + 350); C.prop('jnfhang', BX + 84, BY + 90); for (const y of [BY + 20, BY + 260]) C.area('roomlight', BX + 10, y, BW - 20, 230, { color: '#ffce8a', options: { s: .7 } });
sign(BX + BW - 44, 1172, 'BETSY|DO NOT WAKE', '#c79f63');
// its silos in the corner behind the machine bay
C.prop('jnfsilo', 2539, 738, { var: .8 }); C.prop('jnfsilo', 2652, 738, { var: .2 }); C.wall(2590, 774, 12, 24, 'hidden');
// in front and behind
C.prop('jnfstack', 1968, 1118, { var: .1 }); C.prop('jnfchurn', 2008, 1000, { var: .9 });  C.prop('jnflight', 1996, 1150); C.prop('jnflight', 2717, 1158); C.prop('jnftrough', 1996, 880, { rot: 90, var: .2 });

// ================= round the yard =================
C.zone('yp');
// the bin with its auger, the machines nobody has put away
C.prop('jnfbin', 2796, 1000); C.prop('jnfauger', 2798, 1092, { rot: 270 }); C.prop('jnfgear', 2806, 1312, { var: .1 }); C.prop('jnfgear', 2822, 1414, { var: .4 }); C.prop('jnfgear', 2836, 1516, { var: .8 }); C.prop('jnftank', 2864, 1176); C.prop('barrel', 2842, 1214);
C.prop('jnfround', 2624, 1232, { rot: 90 }); C.prop('jnfround', 2470, 1400); C.prop('jnfround', 1876, 1404, { rot: 90 }); C.prop('jnfstack', 2086, 1400, { var: .1 }); C.prop('jnfround', 1556, 1376);   // (a way of 220 px for Betsy between them and the houses)
// the tool shed's place: the second lamp, the hen house, the outhouse
C.prop('jnfcoop', 1878, 742); C.prop('jnftrough', 1840, 826, { var: .7 }); C.prop('jnfprivy', 928, 560); C.prop('owpump', 1130, 556); C.prop('jnfblock', 1046, 540); C.prop('logpile', 1000, 601); C.prop('clothesl', 1420, 574); C.prop('jnflight', 1536, 1130); C.prop('jnflight', 1616, 598);
C.prop('jnfstand', 1530, 446, { text: 'HONEST JONES|PAY IN THE BOX. I COUNT.' }); C.prop('jnfpump', 1440, 560, { var: .4 }); C.M.props.pop();
for (const [x, y, k, v] of [[1610, 720, 'oak_b', .3], [980, 1180, 'oak', .6], [3440, 577, 'birch', .4], [3160, 1034, 'birch', .8], [560, 420, 'oak', .8], [3766, 600, 'oak', .5], [2700, 640, 'birch', .2], [120, 420, 'oak', .1]]) C.prop(k, x, y, { var: v });
// ---------- the vegetable garden, the pumpkins ----------
for (const [y, a, b] of [[690, .9, .92], [762, .7, .55], [834, .4, .05], [906, .1, .2]]) { C.prop('jnfveg', 698, y, { var: a }); C.prop('jnfveg', 854, y, { var: b }) }   // sunflowers along the north, beans and tomatoes, then the low ones: nothing hides behind them
C.prop('jnfscare', 912, 764, { var: .5 }); C.prop('wheelb', 560, 902); C.prop('bucket', 644, 696);
[[1080, 1306, .2], [1165, 1298, .55], [1249, 1310, .3], [1090, 1400, .6], [1186, 1396, .45], [1100, 1492, .35], [1196, 1488, .62], [1290, 1490, .25], [1286, 1400, .5], [1386, 1486, .4]].forEach(([x, y, v]) => C.prop('jnfpump', x, y, { var: v })); C.prop('jnfpump', 1380, 1376, { var: .9 }); sign(1380, 1333, '1ST PRIZE|DISPUTED', '#e9e0c8');
// ---------- the orchard ----------
[[180, 520], [330, 500], [486, 530], [204, 664], [356, 640], [510, 676], [176, 812], [330, 790], [482, 826], [330, 922]].forEach(([x, y], i) => C.prop('jnfapple', x, y, { var: (i % 4) / 4 + .1 }));
C.prop('jnfladder', 388, 676); C.prop('jnfapples', 420, 700, { var: .1 }); C.prop('jnfapples', 262, 560, { var: .9 }); C.prop('jnfapples', 440, 860, { var: .9 }); C.prop('jnfapples', 250, 700, { var: .9 }); C.prop('jnfapples', 129, 730, { var: .6 }); sign(600, 548, 'TAKE ONE APPLE|I COUNT THEM', '#c79f63');
// ---------- the pond, the windpump, the water tank ----------
// (between the pond and the woods Betsy has to get through, round a corner: 260 px, or whoever stands there is safe from her)
C.path('pond', smooth([[3254, 716], [3326, 672], [3410, 662], [3480, 696], [3510, 776], [3496, 870], [3434, 940], [3360, 966], [3286, 944], [3240, 850]], true).map(p => p.map(R0)), { id: 'pond', options: { lily: 1, reeds: 0 } });
for (const [x, y] of [[3236, 706], [3282, 672], [3440, 658], [3494, 670], [3550, 782], [3536, 854], [3262, 948], [3322, 976], [3464, 958]]) C.prop('jnfreed', x, y); sign(3420, 1006, 'NO FISH|I LOOKED', '#e9e0c8'); C.prop('owmill', 3168, 700); C.prop('jncwater', 3180, 880, { text: 'JONES' });
// ---------- two loaded wagons where the tracks end ----------
C.prop('jnfwagon', 118, 1668, { var: .3 }); C.prop('jnfwagon', 3574, 3076, { var: .9 });
// ---------- the pigs' pen: two ways into it ----------
rail([[3172, 1206], [3172, 1118], [3396, 1118], [3396, 1230]]); rail([[3396, 1300], [3396, 1392], [3172, 1392], [3172, 1282]]); C.prop('jnfhut', 3266, 1163); C.prop('jnftrough', 3330, 1340, { var: .7 }); sign(3300, 1428, "DON'T FEED THEM|THEY ATE THE LAST SIGN", '#e9e0c8');

// ================= in the fields =================
C.zone('fp');
// the maze: a booth, a gate, lamps, advice; a workbench where the snout is
C.prop('jnfbooth', 700, 1500); C.prop('jnfgatep', 720, 1752); C.prop('jnfgatep', 880, 1752); C.prop('jnfgate', 800, 1752, { text: 'ENTER|IF YOU MUST', var: .35 }); C.prop('jnfpole', 590, 1556); C.prop('jnfpole', 842, 1556); C.prop('jnfstring', 716, 1556, { var: .633 });
C.prop('craftbench', 800, 2470); sign(906, 2466, 'LOST?|GOOD', '#e9e0c8'); C.prop('jnflight', 676, 2470); sign(930, 1938, 'NOT THIS WAY', '#e9e0c8'); sign(560, 1952, 'NOT THIS WAY|EITHER', '#e9e0c8'); sign(1004, 2834, 'YOU ARE HERE|SO ARE THEY', '#e9e0c8');
for (const [x, y] of [[684, 1990], [916, 2012], [300, 2210], [1300, 2210], [330, 2620], [1262, 2640], [884, 2866], [716, 2866]]) C.prop('lantern', x, y); for (const [x, y, v] of [[560, 2330, .1], [1046, 2336, .5], [246, 1830, .4], [1356, 1830, .8]]) C.prop('jack', x, y, { var: v });
C.prop('jnfround', 800, 2640, { rot: 90 }); C.prop('jnfstack', 390, 2790, { var: .8 }); C.prop('jnfround', 1190, 2790);
// the crop circle: he has nothing to say about it
sign(2680, 2330, 'NO COMMENT|JONES', '#e9e0c8'); C.prop('jnfround', 2500, 2120); C.prop('jnfround', 2930, 2600, { rot: 90 }); C.prop('lantern', 2612, 2402); C.prop('lantern', 2752, 2402); C.prop('lantern', 2616, 1770); C.prop('lantern', 2744, 1770);
// the scarecrow's clearing
// (one scarecrow, five places: world/s1-farm-7.js jnfWander moves him while nobody looks)
for (const [x, y] of [[2020, 1990], [1868, 2014], [2150, 2064], [1510, 2360], [1822, 1592]]) C.prop('jnfscare', x, y, { var: .2, text: 'WANDERS' }); sign(1744, 1968, 'I DID NOT|MOVE HIM', '#e9e0c8'); C.prop('jnfround', 1934, 2076, { rot: 90 }); C.prop('lantern', 2110, 1950); C.prop('lantern', 1880, 1930);
// the harvest camp: the third workbench
C.prop('craftbench', 3650, 2404); C.prop('jnfwagon', 3586, 2640, { var: .9 }); C.prop('jnflight', 3560, 2378); C.prop('campring', 3672, 2560); C.prop('jnfstack', 3528, 2424, { var: .8 }); C.M.props.pop();
// bales along the lanes
C.prop('jnfround', 1522, 2050); C.prop('jnfround', 1650, 2820, { rot: 90 }); C.prop('jnfstack', 1140, 1590, { var: .8 }); C.prop('jnfround', 3376, 2180); C.prop('jnfround', 2130, 3018, { rot: 90 }); C.prop('jnfround', 3000, 1596); C.prop('jnfstack', 420, 3030, { var: .8 }); C.prop('jnflight', 1484, 1590); C.prop('jnflight', 3352, 1580); C.prop('lantern', 1482, 3014); C.prop('lantern', 1690, 3014);

// ================= where the dead come from: out of the corn, the woods, along the road =================
SPAWN.push([40, 330], [40, 250], [3800, 270], [3800, 330], [700, 330], [2300, 340], [40, 1620], [40, 1680], [3800, 1620], [3800, 1680], [60, 3070], [1500, 3120], [2900, 3120], [3470, 3120],
  [150, 1110], [150, 1450], [830, 1100], [830, 1480], [760, 440], [1000, 440], [1300, 430], [2700, 500], [2860, 500], [3240, 500], [3480, 500], [3700, 500], [3600, 1100], [3700, 1300], [3600, 1480], [1900, 1490], [2090, 1490], [2440, 1490], [2640, 1490],
  [150, 1800], [560, 1800], [1040, 1800], [1440, 1800], [150, 2300], [140, 2700], [200, 2940], [560, 2960], [1060, 2960], [1440, 2300], [1440, 2720], [1440, 2940], [800, 2300], [500, 2420], [1100, 2420],
  [1760, 1800], [2300, 1820], [2520, 1800], [2900, 1800], [3280, 1800], [1760, 2100], [2300, 2160], [1760, 2900], [2100, 2900], [2500, 2940], [3000, 2900], [3300, 2900], [3300, 2440], [3120, 2700], [3640, 1900], [3640, 2140], [3640, 2860], [2240, 2560]);
C.zone('mv').feature('menuview', 1900, 1000, 760, 460);

// ================= the finished file =================
const map = C.done(); map.zombieSpawns = { points: SPAWN.map(([x, y], i) => ({ id: 'sp' + (i + 1), x, y })) };
if (arg('plan')) plan(path.resolve(arg('plan')), +(arg('scale') || .3));
for (const n of C.notes) console.log('note: ' + n);
if (A.includes('--check')) for (const n of C.check(/^(jnfloft|jnfhang|jnfstring|jnfgate|jnfpost|jnfapples|tuft|foak|fpine|sstump|jnfladder)$/)) console.log('check: ' + n);
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(map)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('farm.json: nothing to do'); else if (A.includes('--dry')) console.log('farm.json: would change'); else { fs.writeFileSync(FILE, t); console.log('farm.json: written, ' + Object.keys(C.M).map(k => C.M[k].length + ' ' + k).join(', ')); } }
function plan(out, k) {
  const S = new Sheet(W, H, k, '#4f9a44');
  for (const p of C.M.paths.slice().sort((a, b) => (a.order || 0) - (b.order || 0))) { const P = p.sharp ? p.points : smooth(p.points, p.kind === 'jnfclear' || p.kind === 'jnfground'), v = (p.options || {}).k, s = (p.options || {}).s;
    if (p.kind === 'jnfcorn') S.poly(P, v === 'thin' ? '#c8b050' : v === 'shut' ? '#24481c' : '#33702a'); else if (p.kind === 'jnfmown') S.line(P, p.width, s === 'grass' ? '#6fae52' : s === 'flat' ? '#d8c070' : '#b08a50'); else if (p.kind === 'jnfclear') S.poly(P, s === 'flat' ? '#d8c070' : '#b08a50'); else if (p.kind === 'road') S.line(P, p.width, '#46424a'); else if (p.kind === 'woodfence') S.line(P, 10, '#6a4a2a'); else if (p.kind === 'forest') S.poly(P, '#4a3020'); else if (p.kind === 'jnfground') S.poly(P, s === 'mud' ? '#5a4632' : s === 'soil' ? '#604734' : '#94765a'); }
  S.save(out); console.log('plan: ' + out);
}
module.exports = { C };
