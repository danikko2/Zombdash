// tools/gen/section4-base.js — the Military Base (map 6), the whole map file, written from the layout below (the owner, Dec 23, 2026: "completely redo the military base map. I want to
// basically think like Area 51 military base in the desert … Have nice areas to move around, but not too much open space. And have the whole map contained inside of a fenced in area. So the
// player cannot get out of that fenced in area"). A secret airbase on the edge of a dry lake: the flight line along the north with its hangars (a captured saucer in the big one, a black
// prototype jet in the second, a small one whose doors stay shut until wave 20), the apron and its parked aircraft, the laboratory in the west ("Laundry"), Operations with the control tower,
// the parade ground, barracks and mess in the south-west, the main gate in the south, the motor pool, power and fuel, ammunition and boneyard in the east, radar in the north-east, and in the
// north-west the crater where it all began.
//   node tools/build.js && node tools/gen/section4-base.js [--check] [--plan out.png] [--dry]      writes src/maps/base.json (a second run: "nothing to do")
//   then: node tools/map-normalise.js src/maps/base.json && node tools/check-map.js src/maps/base.json
// The helpers are in tools/lib/city-gen.js. The models of the pieces, the looks of walls, roofs, fence and ground: src/js/world/s4-base.js, s4-base-2.js.
'use strict';
const fs = require('fs'), path = require('path'), { city, offset, smooth } = require('../lib/city-gen'), { planPicture } = require('../map-plan');
const FILE = path.join(__dirname, '../../src/maps/base.json'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const LAYERS = [['terrain', 'Terrain', 'tiles'], ['roads', 'Roads & paths', 'tiles'], ['ground', 'Ground detail'], ['buildings', 'Buildings'], ['walls', 'Walls & collision'], ['env', 'Environmental props'], ['interior', 'Interior props'], ['vehicles', 'Vehicles'], ['effects', 'Effects & lights'], ['spawns', 'Zombie spawns'], ['features', 'Special features']].map(([id, name, kind = 'objects']) => ({ id, name, kind }));
const TW = 118, TH = 98;
const C = city({
  id: 'builtin-base', name: 'Military Base', width: TW, height: TH, ground: 'desert_hard', lighting: { time: 'desertdusk', amount: 0.7 }, layers: LAYERS, created: '2026-12-23T01:06:00.000Z', updated: '2026-12-23T06:00:00.000Z',
  description: 'A base that is on no map, at the edge of a dry lake: hangars nobody may look into, a laundry that washes nothing, and one incident too many. Everything lies inside the double fence, and so do you.',
  playerStart: { x: 1900, y: 2322 }, zombieSpawns: { points: [] }
});
const { rnd, W, H } = C, D = 'door', S1 = 'sdoor', S2 = 'sdoor2';

// ================= the fence =================
// the line nobody passes (the inner fence): everything outside it is shut (s4-base.js, path kind glkfence: it draws both fences, the raked track between them and what stands in it)
const FENCE = [[520, 410], [3060, 410], [3490, 760], [3490, 2720], [3360, 2850], [430, 2850], [290, 2710], [290, 640]];
C.zone('fn'); C.path('glkfence', FENCE, { width: 80, sharp: true, options: { gate: 1900, gy: 1505, tx: 372, ty: 492, tr: 118, t2x: 3530, t2y: 2640, t2r: 52 } });

// ================= the ground =================
// terrain: hardpan inside, sand outside; the line between them runs under the raked track of the fence. The dry lake to the north is a patch with a ragged shore
const TER = { h: 'desert_hard', d: 'desert' }, rowsT = [];
const within = (P, x, y) => { let I = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) I ^= 1; } return !!I; };
const grow = (P, d) => { const n = P.length; return P.map((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], l = Math.hypot(...u), m = Math.hypot(...v), A = [u[1] / l, -u[0] / l], B = [v[1] / m, -v[0] / m], k = 1 + A[0] * B[0] + A[1] * B[1]; return [p[0] + (A[0] + B[0]) / k * d, p[1] + (A[1] + B[1]) / k * d]; }); };
const MIDL = grow(FENCE, 40);
for (let j = 0; j < TH; j++) { let r = ''; for (let i = 0; i < TW; i++) r += within(MIDL, i * 32 + 16, j * 32 + 16) ? 'h' : 'd'; rowsT.push(r); }
C.zone('gr'); C.area('glksky', 0, 0, W, 112);
C.path('glkground', [[-60, 90], [W + 60, 90], [W + 60, 560], [3560, 440], [3090, 372], [480, 372], [250, 440], [-60, 520]], { sharp: true, options: { t: 'playa', e: 40 } });
// the apron before the hangars, the hangars' own floors run out onto it; the taxiway; the roads; the track along the fence
C.path('glkapron', [[1064, 1008], [2968, 1008], [2968, 1456], [1064, 1456]], { sharp: true, options: { cw: 112, ch: 112, d: 1 } });
C.path('glkapron', [[1090, 786], [1420, 786], [1420, 1010], [1090, 1010]], { sharp: true, options: { cw: 110, ch: 112, d: 1 } });
C.path('glkapron', [[1530, 500], [2270, 500], [2270, 1012], [1530, 1012]], { sharp: true, options: { cw: 112, ch: 112, d: .6 } });
C.path('glkapron', [[2370, 500], [2920, 500], [2920, 1012], [2370, 1012]], { sharp: true, options: { cw: 112, ch: 112, d: .6 } });
const TAXI = [[W + 60, 1505], [2600, 1505], [1400, 1505], [1120, 1480], [900, 1385], [770, 1240], [700, 1060], [676, 900]];
C.path('glkway', TAXI, { width: 132, options: { k: 'taxi' } });
C.path('glkway', [[1900, 1560], [1900, 2100], [1900, 2600], [1900, H + 40]], { width: 132, options: { k: 'road', cl: 1 } });
C.path('glkway', [[300, 2312], [700, 2316], [1200, 2330], [1600, 2322], [1846, 2322]], { width: 104, options: { k: 'road', cl: 1 } });
C.path('glkway', [[1954, 2112], [2400, 2118], [2900, 2102], [3340, 2112]], { width: 104, options: { k: 'road', cl: 1 } });
C.path('glkway', [[345, 700], [345, 1500], [345, 2690], [440, 2796], [1000, 2800], [1836, 2800]], { width: 62, options: { k: 'track' } });
C.path('glkway', [[1964, 2800], [2700, 2804], [3330, 2800], [3436, 2700], [3440, 2500]], { width: 62, options: { k: 'track' } });
C.path('glkway', [[560, 462], [1500, 460], [2400, 462], [3030, 462], [3260, 640], [3436, 800], [3440, 1030]], { width: 62, options: { k: 'track' } });
// where it came down: the furrow from the desert through both fences to the crater
C.path('glkgouge', [[60, 150], [250, 352], [430, 545], [560, 668], [640, 738]], { width: 104 });

// ================= buildings =================
// ---------- the flight line ----------
C.building('h9', { style: 'metal', rooms: { hall: [1550, 515, 700, 485, 'hangar'], ctl: [2110, 515, 140, 180, 'grid'] }, looks: { hangar: ['concrete', '#8b8d8e'], grid: ['tile', '#9aa0a4', '#8c9297'] },
  open: [['hall', 's', 350, 300, 'glkway'], ['hall', 'w', 385, 56, S1], ['hall', 'e', 385, 56, S1], ['hall', 'n', 70, 56, S1], ['ctl', 'w', 60, 120, 'glass'], ['ctl', 's', 96, 50, D], ['ctl', 's', 38, 60, 'glass'], ['ctl', 'n', 40, 48, S1]],
  roofs: [[1550, 515, 700, 485, { v: 'flat', gl: 'h9', h: 120 }]] });
C.building('h2', { style: 'metal', rooms: { hall: [2390, 515, 510, 400, 'hangar'] }, looks: { hangar: ['concrete', '#85888a'] },
  open: [['hall', 's', 255, 280, 'glkway'], ['hall', 'w', 290, 56, S1], ['hall', 'e', 90, 56, S1], ['hall', 'n', 60, 52, S1]], roofs: [[2390, 515, 510, 400, { v: 'flat', gl: 'h2', h: 120 }]] });
C.building('h0', { style: 'metal', rooms: { hall: [1110, 545, 290, 245, 'hangar'] }, looks: { hangar: ['concrete', '#6c7072'] }, open: [['hall', 's', 145, 230, 'garage', '#5c6468']], roofs: [[1110, 545, 290, 245, { v: 'flat', gl: 'h0', h: 90 }]] });
C.feature('hideout', 1107, 542, 296, 251, { w: 'boss' });

// ---------- Building 7, "Laundry" ----------
const LX = 400, LY = 1640;
C.building('lab', { style: 'siding', color: '#dfe3e4', rooms: { tank: [LX, LY, 360, 250, 'clean'], exam: [LX + 360, LY, 230, 250, 'clean'], cells: [LX + 590, LY, 370, 250, 'clean'], hall: [LX, LY + 250, 960, 90, 'hall'], comp: [LX, LY + 340, 310, 250, 'raised'], brk: [LX + 310, LY + 340, 160, 250, 'lino'], suit: [LX + 470, LY + 340, 160, 110, 'clean'], decon: [LX + 470, LY + 450, 160, 140, 'wet'], off: [LX + 630, LY + 340, 160, 250, 'carpet'], lift: [LX + 790, LY + 340, 170, 250, 'hall'] },
  looks: { clean: ['tile', '#c6cccc', '#b9c0c1'], hall: ['tile', '#b4bbbd', '#a6aeb1'], raised: ['tile', '#8e979c', '#828b91'], lino: ['check', '#aeb6a8', '#9da698'], wet: ['tile', '#a9bcc2', '#9aaeb5'], carpet: ['carpet', '#54626a'] },
  open: [['decon', 's', 80, 64, S2], ['decon', 'n', 80, 60, D], ['suit', 'n', 80, 60, D], ['hall', 'w', 45, 54, S1], ['hall', 'e', 45, 54, S1], ['tank', 'n', 180, 64, S2], ['cells', 'n', 300, 56, S1],
    ['tank', 's', 70, 56, D], ['tank', 's', 210, 170, 'glass'], ['tank', 'e', 60, 52, D], ['exam', 's', 60, 54, D], ['exam', 's', 160, 90, 'glass'], ['exam', 'e', 190, 52, D], ['cells', 's', 60, 56, D], ['cells', 's', 220, 190, 'glass'],
    ['comp', 'n', 70, 56, D], ['comp', 'n', 210, 150, 'glass'], ['comp', 'e', 190, 52, D], ['brk', 'n', 60, 52, D], ['off', 'n', 60, 52, D], ['off', 'e', 60, 52, D], ['lift', 'n', 110, 56, D], ['lift', 'e', 190, 54, S1]],
  roofs: [[LX, LY, 960, 590, { v: 'flat', gl: 'lab', h: 112, ph: 10, mc: '#c3c7c6', s: 'white' }]] });

// ---------- Operations under the control tower ----------
C.building('ops', { style: 'concrete', rooms: { brief: [1490, 1650, 180, 240, 'carpet'], radio: [1670, 1770, 130, 120, 'raised'] }, looks: { carpet: ['carpet', '#5a5f52'], raised: ['tile', '#8e979c', '#828b91'] },
  open: [['brief', 's', 50, 60, S2], ['brief', 's', 130, 50, 'window'], ['brief', 'w', 60, 52, S1], ['brief', 'w', 160, 44, 'window'], ['brief', 'e', 180, 52, D], ['radio', 's', 80, 50, S1], ['radio', 'e', 60, 44, 'window']],
  roofs: [[1490, 1650, 310, 240, { v: 'flat', gl: 'ops', h: 108, ph: 9, mc: '#a39c8a', s: 'cream' }]] });

// ---------- the powerhouse ----------
C.building('pow', { style: 'concrete', rooms: { hall: [2030, 1650, 270, 200, 'concrete'] }, looks: { concrete: ['concrete', '#7f7d76'] }, open: [['hall', 's', 90, 70, 'rollup', '#7c8288'], ['hall', 's', 200, 60, 'window'], ['hall', 'e', 134, 54, S1], ['hall', 'w', 150, 54, S1], ['hall', 'n', 135, 70, 'window']],
  roofs: [[2030, 1650, 270, 200, { v: 'flat', gl: 'pow', h: 108, ph: 8, mc: '#98948a', s: 'cream' }]] });

// ---------- the barracks: three round huts of corrugated steel, each a step further south ----------
C.building('hut', { style: 'metal', rooms: { a: [400, 2392, 180, 340, 'boards'], b: [680, 2404, 180, 340, 'boards'], c: [960, 2392, 180, 180, 'wet'], d: [960, 2572, 180, 160, 'lino'] }, looks: { boards: ['board', '#7d6b52'], wet: ['tile', '#aab6b8', '#99a7aa'], lino: ['check', '#a9a28e', '#978f7a'] },
  open: [['a', 'n', 90, 56, S1], ['a', 's', 90, 56, S1], ['b', 'n', 90, 56, S1], ['b', 's', 90, 56, S1], ['c', 'n', 90, 56, S1], ['c', 's', 90, 54, D], ['d', 's', 90, 56, S1]],
  roofs: [[400, 2392, 180, 340, { v: 'flat', gl: 'hut', h: 56 }], [680, 2404, 180, 340, { v: 'flat', gl: 'hut', h: 56 }], [960, 2392, 180, 340, { v: 'flat', gl: 'hut', h: 56 }]] });

// ---------- the mess hall, its kitchen, the PX ----------
C.building('mes', { style: 'siding', color: '#b9ae93', rooms: { hall: [1260, 2420, 370, 160, 'lino'], kit: [1260, 2580, 220, 100, 'wet'], px: [1480, 2580, 150, 100, 'plank'] }, looks: { lino: ['check', '#b7ad94', '#a49a80'], wet: ['tile', '#b9bfbc', '#a8b0ad'], plank: ['plank', '#8a7050'] },
  open: [['hall', 'n', 90, 60, S2], ['hall', 'w', 80, 54, S1], ['hall', 'e', 80, 54, S1], ['hall', 'n', 200, 60, 'window'], ['hall', 'n', 300, 60, 'window'], ['kit', 'n', 170, 54, D], ['kit', 'w', 50, 50, S1], ['px', 'n', 40, 50, D], ['px', 's', 90, 54, S1], ['px', 'e', 50, 50, 'window'], ['kit', 's', 110, 60, 'window']],
  roofs: [[1260, 2420, 370, 260, { v: 'flat', gl: 'mes', h: 108, ph: 6, mc: '#a59f92', s: 'cream', rs: 'seam' }]] });

// ---------- the motor pool ----------
C.building('mot', { style: 'metal', rooms: { tool: [2170, 2200, 150, 240, 'concrete'], bay: [2320, 2200, 440, 240, 'concrete'] }, looks: { concrete: ['concrete', '#7c7b77'] },
  open: [['bay', 's', 75, 116, 'rollup', '#8a8f84'], ['bay', 's', 220, 116, 'rollup', '#8a8f84'], ['bay', 's', 365, 116, 'glkshut', '#8a8f84'], ['tool', 'e', 150, 56, D], ['tool', 's', 60, 54, S1], ['bay', 'n', 220, 60, S1], ['bay', 'e', 60, 56, S1], ['tool', 'w', 70, 50, 'window'], ['bay', 'n', 90, 60, 'window'], ['bay', 'n', 360, 60, 'window']],
  roofs: [[2170, 2200, 590, 240, { v: 'flat', gl: 'mot', h: 118, ph: 6, mc: '#8f958f', s: 'metal', rs: 'seam' }]] });

// ---------- the armoury ----------
C.building('arm', { style: 'concrete', rooms: { front: [2990, 2540, 210, 110, 'concrete'], cage: [2990, 2650, 210, 110, 'concrete'] }, looks: { concrete: ['concrete', '#77756f'] },
  open: [['front', 'w', 60, 56, S1], ['front', 'e', 60, 54, S1], ['cage', 'n', 60, 54, D], ['cage', 's', 150, 56, S1], ['cage', 'n', 150, 90, 'bars']], roofs: [[2990, 2540, 210, 220, { v: 'flat', gl: 'arm', h: 106, ph: 8, mc: '#8e897c', s: 'cream' }]] });

// ================= what stands where, outdoors =================
const P = C.prop, FX = C.fx, V8 = (k, x, y, r, q) => C.car(k, x, y, r, q || {}), deg = a => a * Math.PI / 180;
// the hills over the lake; the towers stand between the two fences, where they are in nobody's way
C.zone('ld'); C.path('glkhills', [[-60, 128], [W + 60, 128]], { sharp: true });
C.zone('tw'); for (const [x, y] of [[1476, 370], [2330, 370], [3300, 554], [3530, 1210], [3530, 2230], [3453, 2813], [2760, 2890], [1690, 2890], [980, 2890], [332, 2808], [250, 2060], [250, 1230]]) P('glkguard', x, y);

// ---------- the crash: the furrow, what stuck in the fence, the crater, the white tents round it ----------
C.zone('cr'); P('glkshard', 411, 531, { rot: 315 }); P('glkcrater', 660, 740);
for (const [x, y, v, r] of [[516, 640, .12, 20], [470, 590, .3, 80], [585, 560, .2, 0], [846, 640, .35, 40], [560, 960, .42, 10], [450, 760, .22, 130], [820, 985, .15, 60], [1010, 760, .3, 0]]) P('glkbits', x, y, { var: v, rot: r });
P('glkbits', 392, 800, { var: .7, rot: 20 }); P('glkbits', 930, 730, { var: .9, rot: 200 });
P('glktent', 946, 590, { var: .4 }); P('glktent', 960, 930, { var: .8, rot: 346 }); P('glktent', 440, 1010, { var: .2, rot: 8 });
for (const [x, y, r] of [[852, 560, 40], [506, 926, 215], [858, 838, 320]]) P('worklight', x, y, { rot: r });
P('ltower', 700, 512, { rot: 0 }); P('glkpower', 760, 1016, { rot: 0 });
for (const [x, y, v, r] of [[1056, 960, .1, 0], [1058, 510, .8, 0], [880, 1030, .3, 0]]) P('glkcrate', x, y, { var: v, rot: r });
for (const [x, y] of [[1022, 846], [1050, 852], [1034, 874]]) P('barrel', x, y, { color: '#d8b02c' });
P('glksign', 566, 1000, { color: '#e2a818', text: 'CAUTION|HOLE|IT HUMS' }); P('glksign', 1010, 1010, { color: '#1f4fa0', text: 'NOTICE|WEATHER BALLOON|(RECOVERY SITE)' });
C.path('tape', [[846, 700], [884, 790], [850, 902], [760, 968], [640, 984]], { sharp: true }); C.path('tape', [[640, 520], [772, 540], [842, 622]], { sharp: true });

// ---------- the quarantine post at the west fence; the evacuation helicopter that didn't get far ----------
C.zone('qp'); P('medtent', 470, 1304); P('screen', 494, 1486); P('helixf', 846, 1330, { rot: 344 });
for (const [x, y, k] of [[620, 1262, 'cotx'], [664, 1268, 'cotx'], [620, 1360, 'cot'], [664, 1352, 'cotx']]) P(k, x, y);
for (const [x, r] of [[330, 0], [394, 0]]) P('jersey', x, 1560, { rot: r }); P('crowdbar', 600, 1470, { rot: 90 }); P('crowdbar', 600, 1556, { rot: 90 }); P('crowdbar', 650, 1540, { rot: 12 });
P('glksign', 384, 1420, { color: '#c8281e', text: 'QUARANTINE|IF YOU FEEL FINE|SAY SO SLOWLY' }); P('porta', 330, 1230); P('porta', 370, 1232); P('biobin', 566, 1180); P('biobin', 590, 1184); P('ltower', 700, 1486, { rot: 200 }); P('suppal', 366, 1120);

// ---------- the apron: the cargo plane, the helicopter, the fighters between their blast walls ----------
C.zone('ap'); P('glkcargo', 1330, 1230, { rot: 180 }); P('glksteps', 1192, 1306, { rot: 90 }); P('glktug', 1022, 1232, { rot: 180 });
P('glkcrate', 1596, 1190, { var: .1 }); P('glkcrate', 1600, 1270, { var: .3 }); P('suppal', 1668, 1190); P('glkpower', 1190, 1112, { rot: 4 }); V8('tanker', 1700, 1080, 0, { color: '#7a8466' }); P('cone', 1420, 1330); P('cone', 1240, 1330); P('cone', 1096, 1180); P('cone', 1096, 1284);
P('glkheli', 2050, 1262, { rot: 0 }); P('windsock', 1836, 1408); P('fueltank', 1880, 1090); P('fext', 0, 0); C.M.props.pop();
for (const [x, y, w, h] of [[2242, 1050, 16, 226], [2586, 1050, 16, 226], [2930, 1050, 16, 226], [2258, 1050, 218, 14], [2602, 1050, 218, 14]]) C.wall(x, y, w, h, 'glkblast');
P('glkjet', 2422, 1176, { rot: 90, var: .2 }); P('glkjet', 2766, 1176, { rot: 90, var: .8 }); P('glkbombs', 2350, 1330, { rot: 0, var: .2 }); P('glkbombs', 2520, 1346, { rot: 12, var: .8 }); P('glkpower', 2690, 1342, { rot: 180 }); P('glktug', 2870, 1352, { rot: 20 }); P('glksteps', 2140, 1080, { rot: 180 });
P('ltower', 1500, 1040, { rot: 0 }); P('ltower', 2176, 1412, { rot: 180 }); P('ltower', 2560, 1418, { rot: 180 });
P('glksign', 2180, 1010, { color: '#3f5a3a', text: 'HANGAR 9|NOTHING IN HERE' }); P('glksign', 1452, 1000, { color: '#c8281e', text: 'WARNING|NO ENTRY|NO PEEKING|NO HUMMING ALONG' }); P('glksign', 2952, 990, { color: '#1f4fa0', text: 'NOTICE|THIS AIRCRAFT|DOES NOT EXIST' });
// the taxiway's edge lights, blue; amber where it bends
{ const T = smooth(TAXI, false), L = C.length(T); for (let d = 330, i = 0; d < L - 60; d += 150, i++) for (const s of [-1, 1]) { const p = C.along(T, d), x = p.x - Math.sin(p.a) * 74 * s, y = p.y + Math.cos(p.a) * 74 * s; if ((s > 0 && Math.abs(x - 1900) < 90) || (Math.abs(x - 846) < 130 && Math.abs(y - 1280) < 110)) continue; P('glkedge', x, y, { var: p.x < 1150 ? .8 : .2 }); } }

// ---------- radar: the dome, the big dish, the masts, the signals trailer; the boneyard south of it ----------
C.zone('rd'); P('glkdome', 3290, 906); P('glkdish', 3050, 900); P('mast', 3000, 520); P('mast', 3110, 596); P('mast', 2990, 700); P('officetrl', 3170, 762, { text: 'SIGNALS' }); P('satdish', 3170, 700); C.M.props.pop(); P('gen3', 3040, 1010); P('utilbox', 3400, 1010);
P('glksign', 3180, 1000, { color: '#e2a818', text: 'CAUTION|WE ARE LISTENING|SPEAK UP' });
C.zone('by'); P('glkscrap', 3226, 1120, { var: .1 }); P('glkscrap', 3390, 1180, { var: .3, rot: 8 }); P('glkscrap', 3170, 1266, { var: .5 }); P('glkscrap', 3320, 1300, { var: .7, rot: 350 }); P('glkscrap', 3424, 1390, { var: .9, rot: 180 }); P('glkscrap', 3160, 1390, { var: .1, rot: 6 }); P('tirestack', 3296, 1420); P('barrel', 3070, 1130); P('barrel', 3094, 1138); P('pallet', 3060, 1300); P('glksign', 3080, 1200, { color: '#3f5a3a', text: 'SPARE PARTS|NO REFUNDS' });

// ---------- Operations' yard: the tower, the parade ground with its flag and its rocket ----------
C.zone('op'); P('glkctower', 1735, 1708); P('glkrocket', 1570, 2120); P('flagpole', 1716, 2110); C.path('glkapron', [[1488, 1958], [1804, 1958], [1804, 2228], [1488, 2228]], { sharp: true, color: '#aaa594', options: { cw: 53, ch: 54, d: .6 } });
P('bench3', 1520, 1986); P('bench3', 1600, 1986); P('glksign', 1656, 2216, { color: '#3f5a3a', text: 'PARADE GROUND|SMILE. SATELLITES.' }); P('glksign', 1826, 1914, { color: '#c8281e', text: 'DAYS SINCE LAST|INCIDENT|0' });

// ---------- power, fuel, water, the stores ----------
C.zone('pw'); C.path('glkground', [[2372, 1636], [2726, 1630], [2736, 1886], [2366, 1890]], { sharp: true, options: { t: 'gravel', e: 14 } }); P('glkframe', 2550, 1692); P('glktrafo', 2470, 1784, { var: .1 }); P('glktrafo', 2632, 1784, { var: .8 }); P('utilbox', 2700, 1690); P('utilbox', 2404, 1690); P('glksign', 2550, 1858, { color: '#16161a', text: 'DANGER|40000 VOLTS|(WAS 60000)' });
P('pgen', 2166, 1900); C.M.props.pop(); P('gen3', 2340, 1760); P('glktankf', 2834, 1716); P('glktankf', 2988, 1876); C.path('glkberm', [[2912, 1628], [2748, 1628], [2748, 1790]], { sharp: true, width: 22, options: { h: 26 } }); C.path('glkberm', [[2910, 1966], [3076, 1966], [3076, 1796]], { sharp: true, width: 22, options: { h: 26 } });
C.path('glkground', [[2756, 1636], [3070, 1636], [3070, 1960], [2756, 1960]], { sharp: true, options: { t: 'gravel', e: 12 } }); P('fueltank', 3010, 1700); P('glkwater', 2742, 1996); P('glksign', 2846, 1950, { color: '#c8281e', text: 'NO SMOKING|SERIOUSLY' });
for (const [x, c, y] of [[2110, '#6a7a4e', 2012], [2290, '#8a5a3a', 2016], [2470, '#4e6a78', 2010], [2620, '#6a7a4e', 2014]]) P('container', x, y, { color: c });
P('glkcrate', 2202, 1940, { var: .3 }); P('pallet', 2380, 1950); P('pbox', 2388, 1912); P('glkcrate', 2552, 1936, { var: .1 }); P('forklift', 2040, 1930);

// ---------- the hill with the tunnel, the bunkers, the ammunition yard ----------
C.zone('am'); P('glkhill', 3322, 1868); for (const [x, v] of [[3088, .1], [3248, .8], [3408, .5]]) P('glkbunk', x, 2272, { var: v });
P('glkbombs', 3060, 2440, { rot: 0, var: .8 }); P('glkcrate', 3300, 2440, { var: .8 }); P('ammo', 3372, 2430); P('ammo', 3416, 2434); P('ammo', 3394, 2462); P('glkcrate', 3300, 2520, { var: .3 }); P('forklift', 3190, 2450, { rot: 180 }); V8('mtruck', 3532, 2640, 180, { color: '#66704c' }); P('glksign', 2960, 2396, { color: '#16161a', text: 'DANGER|EXPLOSIVES|HANDLE WITH REGRET' });
P('floodtower', 3270, 2640); P('sbagw', 3420, 2590); P('jersey', 3380, 2700, { rot: 90 });

// ---------- the motor pool ----------
C.zone('mp'); C.path('glkapron', [[2140, 2470], [2880, 2470], [2880, 2790], [2140, 2790]], { sharp: true, color: '#8f8a80', options: { cw: 104, ch: 107, d: 1 } });
P('glktank', 2230, 2690, { rot: 270, color: '#a3946c' }); P('glktank', 2350, 2690, { rot: 270, color: '#66704c' }); V8('hmv', 2480, 2700, 270, { color: '#a3946c' }); V8('hmv', 2580, 2704, 270, { color: '#66704c' }); V8('mtruck', 2700, 2690, 270, { color: '#66704c' }); V8('mtruck', 2820, 2686, 270, { color: '#a3946c' });
V8('hmv', 2830, 2520, 184, { color: '#66704c' }); P('gpump', 2150, 2540); P('tirestack', 2796, 2400); P('tirestack', 2828, 2410); P('fueltank', 2830, 2330, { rot: 90 }); P('floodtower', 2160, 2776); P('floodtower', 2890, 2800); P('glksign', 2100, 2440, { color: '#3f5a3a', text: 'MOTOR POOL|KEYS UNDER THE TANK' });

// ================= what stands in the rooms =================
const T = (name, L) => { const r = C.room(name), keep = C.id; C.zone(name.split('.')[0]); for (const [t, x, y, c] of L) C.prop('dplate', r.x + x, r.y + y, { text: t, ...(c ? { color: c } : {}) }); C.zone(keep); };
// ---------- Hangar 9: the saucer in its ring of tape, the scaffold, racks and tables, lamps from the roof ----------
C.zone('h9'); P('glksaucer', 1900, 757); { const R = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * 2 * Math.PI, x = Math.cos(a), y = Math.sin(a); R.push([1900 + x * (170 + (x > .8 ? 110 * (x - .8) / .2 : 0)), 757 + y * 170]); } C.path('line', R, { width: 7, color: '#d8ae2c', sharp: true }); }
P('glkscaf', 1712, 690, { rot: 90 }); P('worklight', 1770, 936, { rot: 200 }); P('worklight', 2044, 590, { rot: 30 }); P('glksign', 1820, 962, { color: '#e2a818', text: 'CAUTION|DO NOT LICK|(AGAIN)' });
C.fit('h9.hall', [['n', 'glkrack', 140], ['n', 'glkrack', 330], ['n', 'glkcons', 420], ['n', 'glkmain', 520, { var: .2 }], ['w', 'glkrack', 60], ['w', 'toolbox', 190], ['w', 'glktable', 270], ['s', 'glkcrate', 60, { var: .3, rot: 0 }], ['s', 'steelrack', -110, { rot: 0 }], ['s', 'gascyl', -40, { rot: 0 }], ['e', 'glktable', 302, { slide: 16 }]]);
P('glkcrate', 1690, 960, { var: .6 }); P('glkbits', 2196, 950, { var: .8 }); P('craftbench', 1788, 548);
for (const [x, y, k] of [[1650, 640, 0], [1650, 880, 0], [1900, 590, 0], [1900, 940, 0], [2080, 660, 1], [2150, 860, 0]]) P(k ? 'glkhangx' : 'glkhang', x, y);
C.fit('h9.ctl', [['e', 'glkmain', 50, { var: .8 }], ['e', 'glkmain', 116, { var: .3 }], ['w', 'glkcons', 104]]);
T('h9.hall', [['HE CAME IN PEACES', 262, 6]]); P('glkpost', 1568, 520, { var: .05 }); P('glkpost', 2080, 520, { var: .9 });
// ---------- Hangar 2: the black one ----------
C.zone('h2'); P('glkblack', 2645, 712, { rot: 90 }); C.fit('h2.hall', [['n', 'gchest', 130], ['n', 'weldtable', 220], ['n', 'glkrack', 330], ['n', 'toolbox', 400], ['w', 'steelrack', 120], ['w', 'glkpower', 220, { slide: 60 }], ['e', 'glkguns', 210], ['s', 'glkcrate', 60, { var: .1, rot: 0 }], ['s', 'gascyl', -60, { rot: 0 }]]);
P('glkscrap', 2836, 780, { var: .7, rot: 90 }); P('glksign', 2460, 860, { color: '#1f4fa0', text: 'IF YOU CAN SEE IT|YOU ARE CLEARED' }); for (const [x, y] of [[2480, 620], [2480, 830], [2810, 620], [2700, 880]]) P('glkhang', x, y); P('glkpost', 2560, 520, { var: .35 });
// ---------- the locked one ----------
C.zone('h0'); P('glktube', 1150, 590, { var: .1 }); P('glktube', 1360, 590, { var: .8 }); C.fit('h0.hall', [['n', 'glkrack', 100], ['n', 'glkcons', 170]]);
// ---------- Building 7 ----------
C.fit('lab.tank', [['c', 'glktube', [48, 46], { var: .3 }], ['c', 'glktube', [112, 46], { var: .1 }], ['c', 'glktube', [262, 46], { var: .8 }], ['c', 'glktube', [196, 146], { var: .6 }], ['c', 'glktube', [318, 178], { var: .35 }], ['w', 'glkrack', 150], ['s', 'glkcons', 200, { rot: 0 }]]);
C.fit('lab.exam', [['n', 'fumehood', 80], ['n', 'scrubsink', 165], ['c', 'ortable', [118, 150]], ['e', 'trayrack', 60], ['e', 'biobin', 110], ['c', 'ivp', [152, 118]], ['w', 'cabinet', 140]]); P('orlight', LX + 360 + 118, LY + 134); P('xbox', LX + 360 + 205, LY + 5);
C.zone('lab'); for (const x of [112, 224]) C.wall(LX + 590 + x, LY + 3, 5, 92, 'glass'); C.fit('lab.cells', [['c', 'gurney', [52, 82]], ['c', 'cotx', [166, 84]], ['c', 'ivp', [90, 40]], ['c', 'vitals', [132, 38]], ['e', 'glkrack', 150], ['e', 'biobin', 205], ['s', 'crate', 340]]);
C.fit('lab.comp', [['c', 'glkmain', [122, 124], { var: .2 }], ['c', 'glkmain', [187, 124], { var: .7 }], ['w', 'glkcons', 160], ['e', 'glkmain', 60, { var: .3 }], ['e', 'glkrack', 110], ['s', 'fcab', 130, { rot: 0 }], ['s', 'fcab', 156, { rot: 0 }], ['s', 'deskpc', 220, { rot: 0 }]]);
C.fit('lab.brk', [['n', 'vend3', 120], ['e', 'cbar', 90], ['c', 'btable', [92, 190]], ['e', 'fridge', 150]]); P('glkpost', LX + 310 + 24, LY + 345, { var: .7 });
C.fit('lab.suit', [['e', 'glksuits', 56], ['w', 'lockerx', 56]]); P('glkdecon', LX + 550, LY + 520);
C.fit('lab.off', [['n', 'bookshelf', 126], ['e', 'officedesk', 150, { slide: 60 }], ['w', 'fcab', 90], ['w', 'fcab', 116], ['s', 'safe', 40, { rot: 0 }], ['s', 'flagstand', 130, { rot: 0 }]]); P('glkpost', LX + 630 + 24, LY + 345, { var: .55 });
C.fit('lab.lift', [['n', 'elevator', 44], ['w', 'stershelf', 160], ['s', 'glkcrate', 90, { var: .8, rot: 0 }]]); P('glksign', LX + 790 + 122, LY + 340 + 130, { color: '#e2a818', text: 'OUT OF ORDER|SINCE 1962|DO NOT LISTEN' });
T('lab.hall', [['TANKS', 116, 8], ['EXAMINATION', 372, 8], ['GUESTS', 602, 8, '#2a6a4a']]); T('lab.comp', [['COMPUTER', 30, 6]]);
C.zone('lab'); for (const [x, y] of [[200, 125], [470, 125], [775, 125], [150, 295], [480, 295], [800, 295], [150, 460], [390, 460], [550, 395], [710, 460], [870, 460]]) P('ceillight', LX + x, LY + y); P('fext', LX + 345, LY + 253); P('wclock', LX + 696, LY + 253);
// ---------- Operations, the powerhouse ----------
C.fit('ops.brief', [['e', 'glkplot', 74, { rot: 90, slide: 30 }], ['w', 'fcab', 110], ['s', 'pbench', 130, { slide: 20 }]]); P('glkwmap', 1572, 1654); P('glkpost', 1504, 1655, { var: .2 }); C.fit('ops.radio', [['n', 'glkradio', 66], ['e', 'fcab', 100]]); C.zone('ops'); for (const [x, y] of [[1560, 1800], [1734, 1840]]) P('ceillight', x, y);
C.fit('pow.hall', [['n', 'pgen', 106], ['n', 'utilbox', 236], ['s', 'toolbox', 156, { rot: 0, slide: 20 }]]); C.zone('pow'); P('ceillight', 2120, 1780); P('ceilflk', 2240, 1780); T('pow.hall', [['HIGH VOLTAGE', 236, 6]]);
// ---------- the barracks ----------
C.zone('hut'); for (const [x0, y0, z] of [[400, 2392, 0], [680, 2404, 1]]) { for (const [s, x] of [[0, 22], [1, 158]]) for (let i = 0; i < 3; i++) { const y = y0 + 88 + i * 100; if (z && s && i == 1) { P('cotx', x0 + x, y); continue; } P('bunk', x0 + x, y); P('footlk', x0 + x, y + 24); } P('ceillight', x0 + 90, y0 + 100); P(z ? 'ceilflk' : 'ceillight', x0 + 90, y0 + 240); }
C.fit('hut.c', [['w', 'showers', 90], ['e', 'sinkrow', 84], ['n', 'wc', 150, { slide: 10 }]]); C.fit('hut.d', [['w', 'washer', 40], ['w', 'washer', 78], ['w', 'washer', 116], ['e', 'btable', 80, { slide: 40 }]]); C.zone('hut'); P('ceillight', 1050, 2480); P('ceillight', 1050, 2650);
// ---------- the mess, its kitchen, the PX ----------
C.fit('mes.hall', [['c', 'ctable', [208, 56]], ['c', 'ctable', [316, 56]], ['s', 'drinkst', 60, { rot: 0 }], ['s', 'trayrack', 330, { rot: 0 }]]); C.fit('mes.kit', [['n', 'kc_range', 34], ['n', 'kc_sink', 80], ['n', 'kfridge2', 124], ['s', 'kprep', 160, { rot: 0 }]]); C.fit('mes.px', [['w', 'counter', 60, { slide: 20 }], ['n', 'gshelf', 104, { slide: 30 }], ['s', 'candy', 30, { rot: 0 }]]);
C.zone('mes'); for (const [x, y] of [[1350, 2500], [1530, 2500], [1370, 2640], [1555, 2640]]) P('ceillight', x, y); P('glkpost', 1290, 2425, { var: .4 }); T('mes.px', [['YOU NEVER SHOPPED HERE', 104, 6]]);
// ---------- the motor shop, the armoury ----------
C.zone('mot'); P('craftbench', 2245, 2234); C.fit('mot.tool', [['w', 'gchest', 130], ['w', 'grinder', 170], ['e', 'drillpress', 60]]); C.car('hmv', 2690, 2340, 90, { color: '#8a8468' }); C.fit('mot.bay', [['n', 'steelrack', 150, { slide: 40 }], ['n', 'toolbox', 300], ['n', 'weldtable', 372, { slide: 30 }], ['e', 'gascyl', 130]]); P('glkhoist', 2590, 2310); P('tirestack', 2742, 2428); P('fuel', 2350, 2236); for (const [x, y] of [[2245, 2340], [2400, 2330], [2560, 2360], [2700, 2290]]) P('ceillight', x, y);
C.zone('arm'); P('craftbench', 3095, 2572); C.fit('arm.cage', [['e', 'glkguns', 55], ['w', 'glkguns', 55], ['c', 'ammo', [104, 60]]]); C.fit('arm.front', [['s', 'counter', 160, { rot: 0, slide: 20 }]]); P('ceillight', 3095, 2606); P('ceillight', 3095, 2716);

// ---------- the main gate, shut for good ----------
C.zone('mg'); P('guardbooth', 1768, 2700); P('boomgate', 1902, 2720); V8('mtruck', 1925, 2822, 0, { color: '#66704c' }); P('jersey', 1860, 2600); P('jersey', 1944, 2596, { rot: 14 }); C.path('sandbags', [[2016, 2664], [2016, 2742], [2092, 2742]], { sharp: true }); P('floodtower', 2060, 2714); P('glksign', 1800, 2560, { color: '#c8281e', text: 'NOBODY LEAVES|WITHOUT SIGNING|(PEN BROKEN)' }); P('rcbarr', 1900, 2560);

// ---------- barracks yard and the mess's back yard ----------
C.zone('bk'); P('porta', 620, 2780); P('porta', 660, 2780); P('bench3', 630, 2450); P('barrel', 630, 2640); P('dumpster', 1300, 2744); P('barrel', 1390, 2744); P('picnic', 1190, 2470); P('glksign', 1210, 2380, { color: '#3f5a3a', text: 'MESS HALL|ALSO THE FOOD' }); P('floodtower', 1210, 2770); P('floodtower', 620, 2560);

// ---------- on the flat roofs: air handlers with their ducts, skylights, fans, vents, hatches ----------
{ const top = (z, L) => { C.zone(z); for (const [k, x, y, w = 32, h = 32] of L) C.feature('rtu', x, y, w, h, { k }); };
  top('lab', [['ahu', 470, 1690, 110, 56], ['duct', 582, 1710, 440, 14], ['ahu', 1024, 1690, 110, 56], ['ahu', 470, 2070, 110, 56], ['duct', 582, 2092, 300, 14], ['ahu', 1180, 2090, 110, 56], ['duct', 1150, 1740, 14, 340], ['sky', 660, 1790, 56, 92], ['sky', 800, 1790, 56, 92], ['sky', 940, 1790, 56, 92], ['fan', 600, 1920], ['fan', 660, 1960], ['fan', 1240, 1700], ['fan', 1290, 1700], ['fan', 1265, 1750], ['vent', 860, 1960], ['vent', 890, 1960], ['vent', 920, 1960], ['vent', 1230, 1900], ['hatch', 1000, 1980], ['ac', 1290, 1980], ['ac', 1290, 2030], ['pipe', 440, 1980, 120, 10], ['sky', 720, 2130, 90, 46], ['fan', 960, 2160], ['vent', 440, 1860], ['vent', 440, 1830]]);
  top('ops', [['ac', 1520, 1680], ['ac', 1520, 1730], ['hatch', 1610, 1690], ['vent', 1600, 1820], ['fan', 1540, 1840], ['pipe', 1560, 1690, 10, 110], ['ac', 1700, 1800], ['vent', 1770, 1850]]);
  top('pow', [['fan', 2060, 1680], ['fan', 2120, 1680], ['fan', 2180, 1680], ['ahu', 2190, 1770, 90, 50], ['vent', 2060, 1780], ['vent', 2060, 1810], ['hatch', 2120, 1790]]);
  top('mes', [['fan', 1290, 2600], ['fan', 1340, 2600], ['duct', 1390, 2560, 14, 90], ['ac', 1300, 2450], ['ac', 1350, 2450], ['hatch', 1560, 2600], ['vent', 1450, 2640]]);
  top('mot', [['sky', 2350, 2250, 60, 100], ['sky', 2500, 2250, 60, 100], ['sky', 2650, 2250, 60, 100], ['fan', 2220, 2240], ['fan', 2220, 2380], ['vent', 2430, 2400], ['vent', 2600, 2400], ['ac', 2280, 2300]]);
  top('arm', [['ac', 3020, 2570], ['vent', 3130, 2580], ['vent', 3160, 2580], ['hatch', 3140, 2690]]); }

// ---------- the desert outside, that you see and don't get to ----------
{ C.zone('ds'); const OUT = grow(FENCE, 108), no = (x, y) => within(OUT, x, y) || Math.abs(x - 1900) < 96 && y > 2800 || Math.abs(y - 1505) < 96 && x > 3400 || y < 246 || (x < 420 && y < 520 && Math.abs(y - x * 1.03 - 92) < 100);
  const K = [['joshua', .16], ['sage', .30], ['yucca', .10], ['saguaro', .10], ['sandrock', .16], ['pricklypear', .07], ['dead', .05], ['tumbleweed', .06]], got = [];
  for (let i = 0; i < 1100 && got.length < 96; i++) { const x = 14 + rnd('dx', i) * (W - 28), y = 250 + rnd('dy', i) * (H - 262); if (no(x, y) || got.some(q => Math.hypot(q[0] - x, q[1] - y) < 62)) continue; let r = rnd('dk', i), k = 'sage'; for (const [n, p] of K) { if (r < p) { k = n; break; } r -= p; } if (y < 340 && /joshua|saguaro/.test(k)) k = 'sage'; got.push([x, y]); P(k, x, y, { var: Math.round(rnd('dv', i) * 100) / 100, ...(k === 'sandrock' ? { color: rnd('dc', i) < .5 ? '#a8714f' : '#c4a477' } : {}) }); } }

// ================= plan =================
const PLAN = [];   // shapes for the plan only: [polygon or circle, colour, name]
const poly = (P, c, n, x, y) => PLAN.push({ P, c, n, x, y }), circ = (x, y, r, c, n) => PLAN.push({ P: Array.from({ length: 28 }, (_, i) => [x + Math.cos(i / 14 * Math.PI) * r, y + Math.sin(i / 14 * Math.PI) * r]), c, n, x, y });
const box = (x, y, w, h, c, n, a = 0) => { const s = Math.sin(a * Math.PI / 180), k = Math.cos(a * Math.PI / 180); poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(p => [x + p[0] * k - p[1] * s, y + p[0] * s + p[1] * k]), c, n, x, y); };
const jet = (x, y, a, L, S, c, n) => { const s = Math.sin(a * Math.PI / 180), k = Math.cos(a * Math.PI / 180); poly([[L / 2, 0], [L * .2, 10], [-L * .1, S / 2], [-L * .28, S / 2], [-L * .2, 12], [-L / 2, S * .22], [-L / 2, -S * .22], [-L * .2, -12], [-L * .28, -S / 2], [-L * .1, -S / 2], [L * .2, -10]].map(p => [x + p[0] * k - p[1] * s, y + p[0] * s + p[1] * k]), c, n, x, y); };
const lines = [], line = (P, w, c, n, x, y) => { const Q = smooth(P, false); PLAN.push({ P: offset(Q, w / 2).concat(offset(Q, -w / 2).reverse()), c, n, x, y }); };

if (arg('plan')) {
  // big things as they will stand
  poly([[0, 0], [W, 0], [W, 200], [0, 200]], '#6a4a5c', 'HILLS, EVENING SKY', 1900, 100); poly([[0, 200], [W, 200], [W, 330], [0, 330]], '#c4b996', 'DRY LAKE', 1900, 265);
  poly([[1060, 1010], [2960, 1010], [2960, 1440], [1060, 1440]], '#93918a'); line([[3836, 1505], [2600, 1505], [1400, 1505], [1120, 1480], [900, 1385], [760, 1240], [690, 1060], [672, 880]], 130, '#4a4d52', 'TAXIWAY', 2600, 1505);
  line([[1900, 1540], [1900, 3136]], 130, '#4a4d52', 'MAIN ROAD', 1900, 2080); line([[290, 2310], [700, 2316], [1200, 2330], [1600, 2322], [1900, 2322]], 104, '#54565a', 'SERVICE ROAD', 760, 2316); line([[1900, 2110], [2400, 2118], [2900, 2100], [3340, 2110]], 104, '#54565a', 'TUNNEL ROAD', 2960, 2104);
  line([[340, 640], [340, 2700], [440, 2800], [3340, 2800], [3440, 2700], [3440, 2600]], 60, '#a08c64'); line([[340, 640], [540, 460], [3040, 460], [3440, 790], [3440, 1040]], 60, '#a08c64');
  line([[120, 200], [400, 480], [660, 740]], 90, '#3a302a'); circ(660, 740, 150, '#2c2420', 'CRATER'); box(870, 560, 130, 80, '#e6e4dc', 'TENT', -8); box(900, 870, 130, 80, '#e6e4dc', 'TENT', 12); box(410, 930, 80, 130, '#e6e4dc', 'TENT', 8); box(800, 1320, 190, 60, '#4d5a40', 'EVAC HELI', -34); box(470, 1330, 260, 200, '#8c7a5c', 'QUARANTINE POST', 0);
  circ(1900, 757, 140, '#c4ccd2', 'SAUCER'); jet(2645, 712, 90, 230, 196, '#23252a', 'BLACK JET'); box(1330, 1230, 450, 56, '#8b9398', 'CARGO PLANE'); box(1290, 1230, 70, 420, '#8b9398'); circ(2100, 1255, 86, '#5a5d60', 'HELI');
  for (const x of [2430, 2750]) jet(x, 1180, 90, 200, 140, '#7d8790', 'JET'); for (const x of [2270, 2590, 2910]) box(x, 1160, 16, 230, '#c2bdb0'); for (const x of [2380, 2700]) box(x, 1050, 200, 14, '#c2bdb0', 'BLAST WALLS');
  circ(3290, 900, 95, '#eef0f0', 'RADOME'); circ(3060, 880, 84, '#d8dcdc', 'DISH'); for (const [x, y] of [[3010, 500], [3120, 590], [3010, 680]]) circ(x, y, 14, '#c0402c'); box(3190, 720, 100, 50, '#b8b4a4', 'SHELTER');
  box(1742, 1707, 116, 126, '#d0ccbe', 'TOWER'); box(1640, 2090, 310, 250, '#a89c80', 'PARADE GROUND'); circ(1560, 2130, 18, '#e8e8e0', 'ROCKET'); circ(1720, 2050, 8, '#e8e8e0', 'FLAG');
  box(2545, 1760, 300, 210, '#8c8778', 'SUBSTATION'); circ(2885, 1735, 62, '#e2e0d6', 'FUEL'); circ(3030, 1735, 62, '#e2e0d6', 'FUEL'); circ(2958, 1865, 62, '#e2e0d6', 'FUEL'); circ(2790, 1990, 40, '#c8d0d4', 'WATER TOWER'); box(2370, 1985, 640, 90, '#b09a6a', 'STORES YARD');
  poly([[3200, 1660], [3330, 1610], [3490, 1620], [3490, 2060], [3400, 2040], [3300, 2040], [3190, 2000], [3170, 1820]], '#a8764e', 'HILL', 3340, 1800); box(3345, 2030, 120, 40, '#4a4640', 'TUNNEL');
  box(3310, 1240, 330, 300, '#9aa0a0', 'BONEYARD'); for (const x of [3080, 3245, 3410]) box(x, 2280, 155, 130, '#8a7c5c', 'BUNKER'); box(1900, 2640, 300, 200, '#c8a860', 'MAIN GATE'); box(2500, 2640, 740, 340, '#7c7a74', 'MOTOR POOL YARD'); box(1440, 2765, 330, 90, '#a89c80', 'YARD'); box(3500, 2660, 206, 46, '#e8e8e4', 'BUS'); box(3340, 2440, 280, 110, '#b09a6a', 'AMMO YARD');
  for (const [x, y] of [[455, 585], [2320, 455], [3250, 640], [3440, 1500], [3400, 2770], [1700, 2790], [400, 2770], [340, 1580]]) box(x, y, 46, 46, '#ffe9a0', 'T');
}

const SPAWN = [[1040, 480], [700, 960], [350, 1040], [470, 1520], [340, 1980], [1250, 2180], [340, 2320], [630, 2600], [1200, 2700], [1540, 2790], [2090, 2790], [2500, 2810], [3080, 2810], [3380, 2590], [3345, 2110], [3440, 1440], [3130, 1600], [3060, 1040], [3180, 560], [2320, 470], [1470, 470], [1010, 1330], [2230, 1390], [1960, 1610], [2740, 1620], [2350, 2050], [1420, 1990]];
C.M.zombieSpawns = undefined;

// ================= the file =================
const m = C.done(); m.terrain = { legend: TER, rows: rowsT }; m.zombieSpawns = { points: SPAWN.map(([x, y]) => ({ x, y, enabled: true })) }; delete m.updated; m.updated = '2026-12-23T06:00:00.000Z';
if (arg('plan')) {
  const S = planPicture({ ...m, props: m.props, features: m.features }, { scale: .42, tint: () => null }), sc = [];
  void sc; for (const q of PLAN) { S.poly(q.P, q.c, .94); }
  // the buildings over the ground shapes again
  for (const a of m.areas) if (a.kind === 'floor') S.rect(a.x, a.y, a.w, a.h, a.color || '#a09888'); for (const w of m.walls) S.rect(w.x, w.y, w.w, w.h, /door|way|rollup/.test(w.style) ? '#ffd070' : /window|glass|bars/.test(w.style) ? '#8fd0f0' : /garage|shut/.test(w.style) ? '#e08040' : '#1c1618');
  circShow(S); function circShow(S) { for (const q of PLAN) if (/SAUCER|BLACK JET|TOWER$/.test(q.n || '')) S.poly(q.P, q.c, .94); }
  S.line(FENCE.concat([FENCE[0]]), 8, '#f0f0f0'); S.line(offset(FENCE.concat([FENCE[0]]), -80), 8, '#f0f0f0');
  for (const s of m.zombieSpawns.points) S.disc(s.x, s.y, 14, '#ff3cff'); S.disc(m.playerStart.x, m.playerStart.y, 20, '#ffee30');
  for (const q of PLAN) if (q.n) S.text(q.x, q.y, q.n, 2, '#fff4d8');
  for (const [x, y, t] of [[1900, 560, 'HANGAR 9'], [2645, 545, 'HANGAR 2'], [1255, 660, 'THE LOCKED ONE'], [880, 1935, 'BUILDING 7  LAB'], [580, 1760, 'TANKS'], [875, 1760, 'EXAM'], [1175, 1760, 'CELLS'], [555, 2100, 'COMPUTERS'], [950, 2170, 'DECON'], [1275, 2100, 'LIFT'], [1590, 1830, 'OPERATIONS'], [2165, 1750, 'POWER'], [490, 2560, 'HUT A'], [770, 2572, 'HUT B'], [1050, 2560, 'WASH'], [1440, 2500, 'MESS'], [1555, 2630, 'PX'], [2465, 2320, 'MOTOR SHOP'], [3095, 2650, 'ARMOURY']]) S.text(x, y, t, 2, '#ffffff');
  S.save(arg('plan')); console.log('plan: ' + arg('plan'));
}
for (const n of C.notes) console.log('note: ' + n);
if (A.includes('--check')) for (const l of C.check()) console.log(l);
if (A.includes('--dry')) process.exit(0);
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(m)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('base.json: nothing to do'); else { fs.writeFileSync(FILE, t); console.log('base.json: written, ' + Object.keys(C.M).map(k => (C.M[k] || []).length + ' ' + k).join(', ')); } }
