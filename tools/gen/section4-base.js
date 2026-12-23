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
C.zone('fn'); C.path('glkfence', FENCE, { width: 80, sharp: true, options: { gate: 1900, tx: 372, ty: 492, tr: 118 } });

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
  open: [['brief', 's', 50, 60, S2], ['brief', 's', 130, 50, 'window'], ['brief', 'w', 60, 52, S1], ['brief', 'w', 160, 44, 'window'], ['brief', 'e', 180, 52, D], ['radio', 's', 80, 50, S1], ['radio', 'e', 60, 44, 'window'], ['brief', 'n', 90, 60, 'window']],
  roofs: [[1490, 1650, 310, 240, { v: 'flat', gl: 'ops', h: 108, ph: 9, mc: '#a39c8a', s: 'cream' }]] });

// ---------- the powerhouse ----------
C.building('pow', { style: 'concrete', rooms: { hall: [2030, 1650, 270, 200, 'concrete'] }, looks: { concrete: ['concrete', '#7f7d76'] }, open: [['hall', 's', 90, 70, 'rollup', '#7c8288'], ['hall', 's', 200, 60, 'window'], ['hall', 'e', 60, 54, S1], ['hall', 'w', 150, 54, S1], ['hall', 'n', 135, 70, 'window']],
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
  open: [['front', 'w', 60, 56, S1], ['front', 'e', 60, 54, S1], ['cage', 'n', 60, 54, D], ['cage', 's', 150, 56, S1], ['cage', 'n', 150, 90, 'bars'], ['front', 'n', 110, 50, 'bars']], roofs: [[2990, 2540, 210, 220, { v: 'flat', gl: 'arm', h: 106, ph: 8, mc: '#8e897c', s: 'cream' }]] });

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
