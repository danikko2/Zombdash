// tools/gen/section5-dayzero.js — Day Zero (map 28), the lower half of the secret base, the whole map file, written from the plan at the head of src/js/world/s5-dayzero.js (rooms, cells, doors, glass) and the
// furniture below (the owner, Dec 24, 2026: "I want the secret base to be a huge long map so you go through a lot of corridors and can even go ways that end in dead ends but some could also tell the player
// more about how the virus start … Some other dead ends could have weapons that could only be found there"). A serpentine from the clean floor in the north down to the old temple, and round it, first
// seen when everything comes down, the way out.
//   node tools/build.js && node tools/gen/section5-dayzero.js [--check] [--dry]      writes src/maps/dayzero.json (a second run: "nothing to do")
//   then: node tools/build.js && node tools/check-map.js src/maps/dayzero.json
// The looks and models: src/js/world/s5-dayzero.js, -2, -3, -4. What happens where: src/js/raid/plan-dayzero.js. Doors, vents, files, cases: world/raid-doors.js, raid-props.js.
'use strict';
const fs = require('fs'), path = require('path'), { city } = require('../lib/city-gen');
const FILE = path.join(__dirname, '../../src/maps/dayzero.json'), A = process.argv.slice(2);
const PLAN = (() => { const s = fs.readFileSync(path.join(__dirname, '../../src/js/world/s5-dayzero.js'), 'utf8'), b = s.split('//== PLAN')[1].split('//== END OF PLAN')[0]; return new Function(b + ';return{T:DZRT,R:DZRR,N:DZRCN,S:DZRCS,P:DZRCP,D:DZRD,G:DZRG,B:DZRBL,I:DZRIC,Q:DZRQG,F:DZRBRN}')(); })();
const LAYERS = [['terrain', 'Terrain', 'tiles'], ['roads', 'Roads & paths', 'tiles'], ['ground', 'Ground detail'], ['buildings', 'Buildings'], ['walls', 'Walls & collision'], ['env', 'Environmental props'], ['interior', 'Interior props'], ['vehicles', 'Vehicles'], ['effects', 'Effects & lights'], ['spawns', 'Zombie spawns'], ['features', 'Special features']].map(([id, name, kind = 'objects']) => ({ id, name, kind }));
const W = 4096, H = 4096, T = PLAN.T, R = PLAN.R;
const C = city({ id: 'builtin-dayzero', name: 'Day Zero', width: 128, height: 128, ground: 'dzrrock', lighting: { time: 'daybelow', amount: 1 }, layers: LAYERS, created: '2026-12-25T00:00:00.000Z', updated: '2026-12-25T00:00:00.000Z',
  description: 'The laboratories under the volcano. White floors, soft light, glass everywhere, and behind the glass everybody who was ever told that it would not hurt.', playerStart: { x: 290, y: 400 }, zombieSpawns: { points: [] } });
const V = (v, q = {}) => ({ var: v, ...q });
const props = (zone, L) => { C.zone(zone); for (const [k, x, y, q] of L) C.prop(k, x, y, q || {}); };

// ================= the cells beside the white hall =================
const CELLS = []; for (let i = 0; i < PLAN.N.n; i++) { const x = PLAN.N.x + i * PLAN.N.p; CELLS.push({ id: 'n' + (i + 1), r: [x, PLAN.N.y0, x + PLAN.N.w, PLAN.N.y1], side: 'n' }); } PLAN.S.L.forEach(([a, b], i) => CELLS.push({ id: 's' + (i + 1), r: [a, PLAN.S.y0, b, PLAN.S.y1], side: 's' })); PLAN.P.L.forEach(([a, b], i) => CELLS.push({ id: 'p' + (i + 1), r: [a, PLAN.P.y0, b, PLAN.P.y1], side: 'n' }));

// ================= walls: every edge of a floor, T thick; what is neither floor nor wall is rock =================
const FL = Object.entries(R).map(([k, q]) => ({ k, r: q.r })).concat(CELLS.map(c => ({ k: c.id, r: c.r })));
const OPEN = Object.values(PLAN.D).map(d => d.r).concat(CELLS.map(c => c.side === 'n' ? [c.r[0], c.r[3], c.r[2], c.r[3] + T] : [c.r[0], c.r[1] - T, c.r[2], c.r[1]]));
{
  const X = new Set([0, W]), Y = new Set([0, H]); for (const { r } of FL) { for (const v of [r[0] - T, r[0], r[2], r[2] + T]) X.add(v); for (const v of [r[1] - T, r[1], r[3], r[3] + T]) Y.add(v); } for (const r of OPEN.concat(PLAN.G)) { X.add(r[0]); X.add(r[2]); Y.add(r[1]); Y.add(r[3]); }
  const xs = [...X].filter(v => v >= 0 && v <= W).sort((a, b) => a - b), ys = [...Y].filter(v => v >= 0 && v <= H).sort((a, b) => a - b), nx = xs.length - 1, ny = ys.length - 1, inn = (r, x, y) => x > r[0] && x < r[2] && y > r[1] && y < r[3], K = Array.from({ length: ny }, () => new Array(nx).fill(''));
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = (xs[i] + xs[i + 1]) / 2, y = (ys[j] + ys[j + 1]) / 2; if (FL.some(f => inn(f.r, x, y)) || OPEN.some(r => inn(r, x, y))) { K[j][i] = '.'; continue; }
    const near = FL.filter(({ r }) => inn([r[0] - T, r[1] - T, r[2] + T, r[3] + T], x, y)); if (!near.length) { K[j][i] = 'r'; continue; }
    const h = near.some(({ r }) => x > r[0] - T && x < r[2] + T && (y < r[1] || y > r[3])); K[j][i] = PLAN.G.some(r => inn(r, x, y)) ? (h ? 'G' : 'g') : h ? 'H' : 'V';
  }
  const done = Array.from({ length: ny }, () => new Array(nx).fill(0)), B = { H: [], V: [], G: [], g: [], r: [] };
  const take = (c, first) => { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (K[j][i] !== c || done[j][i]) continue; let i1 = i, j1 = j; const okR = (j_, a, b) => { for (let q = a; q <= b; q++) if (K[j_][q] !== c || done[j_][q]) return false; return true; }, okC = (i_, a, b) => { for (let q = a; q <= b; q++) if (K[q][i_] !== c || done[q][i_]) return false; return true; };
    if (first === 'x') { while (i1 + 1 < nx && okR(j, i1 + 1, i1 + 1)) i1++; while (j1 + 1 < ny && okR(j1 + 1, i, i1)) j1++; } else { while (j1 + 1 < ny && okC(i, j1 + 1, j1 + 1)) j1++; while (i1 + 1 < nx && okC(i1 + 1, j, j1)) i1++; }
    for (let b = j; b <= j1; b++) for (let a = i; a <= i1; a++) done[b][a] = 1; B[c].push([xs[i], ys[j], xs[i1 + 1], ys[j1 + 1]]); } };
  take('H', 'x'); take('V', 'y'); take('G', 'x'); take('g', 'y'); take('r', 'x');
  // long walls in pieces, so that only what is in front of somebody goes see-through; cut where a wall of another direction meets them too
  const cut = (L, ax, max) => L.flatMap(b => { const a0 = b[ax], a1 = b[ax + 2], n = Math.max(1, Math.round((a1 - a0) / max)), o = []; for (let i = 0; i < n; i++) { const q = b.slice(); q[ax] = Math.round((a0 + (a1 - a0) * i / n) / 4) * 4; q[ax + 2] = i === n - 1 ? a1 : Math.round((a0 + (a1 - a0) * (i + 1) / n) / 4) * 4; if (i === 0) q[ax] = a0; o.push(q); } return o; });
  C.zone('wl'); for (const b of cut(B.H, 0, 260)) C.wall(b[0], b[1], b[2] - b[0], b[3] - b[1], 'dzrwall'); for (const b of cut(B.V, 1, 260)) C.wall(b[0], b[1], b[2] - b[0], b[3] - b[1], 'dzrwall');
  C.zone('gl'); for (const b of B.G.concat(B.g)) C.wall(b[0], b[1], b[2] - b[0], b[3] - b[1], 'sglass');
  C.zone('rk'); for (const b of B.r) C.wall(b[0], b[1], b[2] - b[0], b[3] - b[1], 'dzrrock');
  for (const k of ['H', 'V']) for (const b of B[k]) if (Math.min(b[2] - b[0], b[3] - b[1]) !== T && Math.max(b[2] - b[0], b[3] - b[1]) > T) C.notes.push('a wall that is not ' + T + ' thick: ' + b.join());
  if (A.includes('--check')) console.log('walls: ' + ['H', 'V', 'G', 'g', 'r'].map(k => k + ' ' + B[k].length).join(', '));
}
// ================= floors =================
C.zone('fl');
for (const [k, q] of Object.entries(R)) C.area('dzrfloor', q.r[0], q.r[1], q.r[2] - q.r[0], q.r[3] - q.r[1], { options: { s: q.f, k } });
for (const c of CELLS) C.area('dzrfloor', c.r[0], c.r[1], c.r[2] - c.r[0], c.r[3] - c.r[1], { options: { s: 'cell', k: c.id } });
for (const [k, d] of Object.entries(PLAN.D)) C.area('dzrfloor', d.r[0], d.r[1], d.r[2] - d.r[0], d.r[3] - d.r[1], { options: { s: 'sill', k } });
// ================= doors (world/raid-doors.js): their ids are the names in the plan, their signs what is behind them =================
C.zone('dr');
const SIGN = { maild: 'MAIL ROOM', wardd: 'WARD', officed: 'DR. QUILL', archd: 'ARCHIVE', modele: 'MODEL ROOM', modelw: 'MODEL ROOM', staffe: 'STAFF', c4nd: 'TO THE LIFT', c3s: 'NORTH', colds: 'COLD STORE', coldcased: 'COLD CASE', colde: 'EXIT', quarn: 'QUARANTINE', quarw: 'TANKS', c8n: 'NORTH', obsd: 'OBSERVATION', tanke: 'TANK HALL', tankw: 'REACTOR 3', r3e: 'REACTOR 3', r3ne: 'STAFF ONLY', r3s: 'NO', shopd: 'WORKSHOP', c10n: 'TANK HALL', c10s: 'TANK HALL', antew: 'WIPE FEET', labw: 'MAIN LABORATORY', labe: 'EXIT', halle: 'NOT AN EXIT', lobbye: 'DISINFECTION', decone: 'CLEAN AREA', lobbys: 'ROAD', r3n: 'ROAD', r3sw: 'ROAD', gate: 'ROAD', maile: 'THIS WAY OUT', fpw: '', fpe: '' };
for (const [k, d] of Object.entries(PLAN.D)) { if (d.k === 'hole') continue; const hz = d.r[2] - d.r[0] > d.r[3] - d.r[1]; C.prop(d.k === 'shelf' ? 'dzrshelf' : d.k, (d.r[0] + d.r[2]) / 2, (d.r[1] + d.r[3]) / 2, { id: k, ...(hz ? {} : { rot: 90 }), ...(SIGN[k] ? { text: SIGN[k] } : {}) }); }
// ================= the cells of the white hall: fronts, beds, basins; who lives there =================
C.zone('ce');
const WHO = ['01|SLEEPS', '02|LIKES MUSIC', '03|BITES', '04|BITES TOO', '05|TALKS TO THE WALL', '06|WAS A DENTIST', '07|DO NOT TAP', '08|TAPS BACK', '09|COUNTS YOU', '10|VACANT', '11|ASKS FOR SOUP', '12|SMILES', '12 B|SUPERSTITIOUS', '14|TWINS', '15|ONE TWIN', '16|PAINTS', '17|GOOD LISTENER', '18|HOLDS HIS BREATH', '19|FORMER 20', '20|STAFF', '21|ALSO STAFF', '22|NEARLY WELL', '23|WAITS FOR YOU', '24|RESERVED'];
CELLS.filter(c => c.side === 'n' && c.id[0] === 'n').concat(CELLS.filter(c => c.side === 's')).forEach((c, i) => {
  const [x0, y0, x1, y1] = c.r, n = c.side === 'n'; C.prop('dzrcell', (x0 + x1) / 2, n ? y1 + T / 2 : y0 - T / 2, V(c.id === 's11' ? .7 : 0, { id: 'cell-' + c.id, text: WHO[i] }));
  C.prop('dzrcot', x0 + 50 + (i % 3) * 3, n ? y0 + 17 : y1 - 17, n ? {} : { rot: 180 }); C.prop('dzrbasin', x1 - 18, n ? y0 + 16 : y1 - 16, n ? {} : { rot: 180 });
});
// ================= the main laboratory (what Dr. Quill's fight needs: /home/claude/work/isl/quill/needs-lab.md) =================
C.zone('lb');
[[2790, 3200], [3650, 3200], [2790, 3830], [3650, 3830]].forEach(([x, y], i) => C.prop('dzrcold', x, y, V(0, { id: 'cold' + (i + 1) })));
[[3010, 3420], [3430, 3420], [3010, 3660], [3430, 3660]].forEach(([x, y], i) => C.prop('dzrlabt', x, y, { id: 'labt' + (i + 1) }));
C.prop('dzrdeskq', 3130, 3105, { id: 'qdesk' }); C.prop('ochair', 3118, 3070, { id: 'qchair', rot: 180 }); C.prop('dzrclock', 3300, 3031, { id: 'qclock' });
C.prop('dzrcons', 2632, 3330, { id: 'cons1', rot: 270 }); C.prop('dzrcons', 3806, 3330, { id: 'cons2', rot: 90 }); C.prop('dzrcons', 3219, 3968, { id: 'cons3', rot: 180 });
PLAN.P.L.forEach(([a, b], i) => C.prop('dzrpcell', (a + b) / 2, PLAN.P.y1 + T / 2, V(0, { id: 'pcell' + (i + 1), text: 'ABC'[i] })));
for (const [x, y] of [[2850, 3130], [3219, 3130], [3590, 3130], [2760, 3515], [3219, 3515], [3680, 3515], [2850, 3900], [3219, 3900], [3590, 3900]]) C.prop('dzrlampc', x, y);
// along its walls
props('lb', [['labfrz', 2632, 3052 + 34, {}], ['fumehood', 2718, 3052 + 24], ['glkmain', 2926, 3052 + 14], ['glkrack', 2984, 3052 + 12], ['glkrack', 3032, 3052 + 12], ['glkmain', 3800, 3140, { rot: 90 }], ['glkmain', 3800, 3210, { rot: 90 }], ['labbench', 3800, 3790, { rot: 90 }], ['labbench', 2638, 3790, { rot: 270 }], ['stershelf', 2632, 3900, { rot: 270 }], ['stershelf', 3806, 3910, { rot: 90 }], ['labbench', 2960, 3966, { rot: 180 }], ['labbench', 3478, 3966, { rot: 180 }], ['cabinet', 2740, 3978, { rot: 180 }], ['cabinet', 3700, 3978, { rot: 180 }], ['biobin', 3330, 3066], ['stool', 2960, 3920], ['stool', 3480, 3920]]);

// ================= Reactor 3 =================
C.zone('r3'); C.area('dzrpit', 310, 1820, 684, 560, { options: { k: 'react' } });
C.prop('dzrcore', 652, 2080, { id: 'core' }); C.prop('rcons', 652, 2176, { id: 'cons-r3', text: 'START' });
for (const [x0, y0, x1, y1] of [[302, 1812, 584, 1820], [720, 1812, 1002, 1820], [302, 1820, 310, 2032], [302, 2168, 310, 2388], [994, 1820, 1002, 2032], [994, 2168, 1002, 2388], [310, 2380, 994, 2388],   // round the hole
  [584, 1820, 592, 1960], [712, 1820, 720, 1960], [310, 2032, 502, 2040], [310, 2160, 502, 2168], [802, 2032, 994, 2040], [802, 2160, 994, 2168],   // along the bridges
  [502, 1952, 584, 1960], [720, 1952, 802, 1960], [494, 1960, 502, 2032], [494, 2168, 502, 2260], [802, 1960, 810, 2032], [802, 2168, 810, 2260], [502, 2260, 802, 2268]]) C.area('dzrrail', x0, y0, x1 - x0, y1 - y0);
for (const [x, y, r, v] of [[240, 1641, 0, .1], [880, 1641, 0, .1], [1080, 1641, 0, .6], [111, 1840, 270, .1], [111, 2080, 270, .6], [111, 2360, 270, .1], [1193, 1840, 90, .1], [1193, 2240, 90, .1]]) C.prop('dzrwl', x, y, V(v, r ? { rot: r } : {}));
props('r3', [['glkcons', 200, 1672], ['glkmain', 760, 1670], ['glkmain', 826, 1670], ['glkrack', 940, 1664], ['glkrack', 990, 1664], ['gascyl', 146, 2500], ['gascyl', 178, 2526], ['steelrack', 540, 2524, { rot: 180 }], ['steelrack', 720, 2524, { rot: 180 }], ['barrel', 860, 2536], ['barrel', 886, 2540], ['toolbox', 960, 2540, { rot: 180 }]]);
// ================= the tank hall: twelve months, two rows; the control gallery in its corner =================
C.zone('ta');
for (let m = 0; m < 12; m++) C.prop('dzrtank', m < 6 ? 1840 + m * 172 : 1600 + (m - 6) * 216, m < 6 ? 2400 : 2790, V(Math.round((m + .3) / 12 * 1000) / 1000, { id: 'tank' + (m + 1) }));
// ================= the model room =================
C.zone('mo'); C.area('dzrmodel', 1490, 1490, 668, 440);
props('mo', [['dzrscreen', 1824, 1401], ['dzrproj', 1824, 2036], ['dzrseat', 1824, 1990, V(.6)], ...Array.from({ length: 12 }, (_, i) => ['dzrseat', i < 6 ? 1552 + i * 44 : 1876 + (i - 6) * 44, 1990, { text: String(i + 1) }]),
  ['dzrrope', 1650, 1462], ['dzrrope', 2000, 1462], ['dzrtable', 2220, 1992, V(.6)], ['rfile', 2232, 1990, V(.2, { id: 'file-13' })], ['plant', 1392, 1432], ['plant', 2256, 1432]]);
// ================= the mail room =================
C.zone('ma'); for (const b of PLAN.B) C.area('dzrbelt', b.r[0], b.r[1], b.r[2] - b.r[0], b.r[3] - b.r[1]);
for (const [x, y, w, h, n, k] of [[1520, 1060, 760, 320, 3, 'mail'], [1480, 1170, 200, 200, 8, 'mail'], [1700, 1240, 220, 146, 8, 'mail'], [1366, 1090, 130, 290, 5, 'mail'], [1500, 830, 150, 130, 3, 'cards'], [1380, 834, 60, 140, 5, 'cards'], [2110, 740, 170, 210, 5, 'mail'], [2090, 1270, 196, 116, 8, 'mail'], [1960, 740, 130, 210, 2, 'mail']]) C.area('dzrlitter', x, y, w, h, { options: { s: k, n } });
props('ma', [['dzrpress', 1470, 790], ['dzrsorter', 1800, 1010], ['dzrsack', 2236, 986, V(.9, { text: 'HOMETOWN' })], ['dzrsack', 2236, 1034, V(.9, { text: 'ZOMBVILLE' })], ...[1650, 1774, 1898, 2152].map(x => ['dzrpigeon', x, 724]),
  ['dzrtable', 1650, 862, V(0)], ['rfile', 1640, 860, V(.2, { id: 'file-10' })], ['dzrheap', 1560, 1262, V(0)], ['dzrheap', 1798, 1330, V(.4)], ['dzrheap', 1424, 1106, V(.8)], ['dzrheap', 2226, 1326, V(.4)], ['dzrheap', 1690, 1346, V(.8)], ['dzrheap', 2222, 800, V(.8)],
  ['dzrsack', 1396, 1190, V(.7, { text: 'LOST VEGAS' })], ['dzrsack', 1396, 1262, V(.4, { text: 'THE FARM' })], ['dzrsack', 1408, 1352, V(.7, { text: 'OLD WEST' })], ['dzrsack', 1930, 1352, V(.7, { text: 'PORT MORTEM' })], ['dzrsack', 2006, 1362, V(.1, { text: 'HIGHWAY' })], ['dzrsack', 2258, 868, V(.4, { text: 'LAST STOP' })], ['dzrsack', 2120, 1362, V(.4, { text: 'DOWNTOWN' })]]);
// ================= the archive and what is behind it =================
C.zone('ar'); C.area('dzrrails', 2534, 716, 130, 322); C.area('dzrrails', 2694, 716, 130, 322); C.area('dzrlitter', 2470, 760, 360, 150, { options: { s: 'files', n: 3 } }); C.area('dzrlitter', 2470, 950, 260, 84, { options: { s: 'papers', n: 5 } });
props('ar', [['dzrrack', 2600, 728], ['dzrrack', 2760, 728], ['dzrrack', 2600, 930], ['dzrrack', 2760, 930], ['dzrtable', 2790, 1004, V(.6)], ['rfile', 2800, 1002, V(.2, { id: 'file-11' })], ['dzrletters', 2940, 713], ['dzrwrite', 2966, 866], ['rfile', 2890, 713, V(.9, { id: 'file-12' })], ['ochair', 2966, 900, { rot: 180 }]]);
// ================= the cold store and Cold Case =================
C.zone('co'); for (const [x, y, a, b] of PLAN.I) C.area('dzrice', x - a, y - b, a * 2, b * 2); C.area('dzrspots', 2460, 1440, 780, 560);
props('co', [...[2532, 2694, 2856, 3018].map(x => ['dzrfrack', x, 1416]), ['dzrevap', 2614, 1401], ['dzrevap', 2936, 1401], ['dzrfrack', 3166, 1416], ['dzrheat', 3218, 1826, { id: 'heater' }], ['dzrcrust', 3249, 1900, { id: 'crust' }], ['dzrfrack', 2780, 2032, { rot: 180 }], ['dzrfrack', 2940, 2032, { rot: 180 }],
  ['dzrblock', 3452, 1604, V(0, { id: 'iceblock' })], ['dzrevap', 3450, 1401], ['dzrfrack', 3345, 1416], ['dzrfrack', 3556, 1416], ['rcase', 3560, 1752, { id: 'case-cold' }]]);
// ================= quarantine, observation, the first patient =================
C.zone('qu'); for (const b of PLAN.Q) C.wall(b[0], b[1], b[2] - b[0], b[3] - b[1], 'sglass');
const PO = (x, y, i) => ['dzrposter', x, y, V(Math.round((i + .5) / 12 * 1000) / 1000)];
props('qu', [['dzrcurt', 3741, 2430, V(.372)], ['dzrcurt', 3532, 2510, V(.384)], ['dzrcurt', 3316, 2510, V(.384)], ['dzrcurt', 3082, 2600, V(.47)], ['gurney', 3808, 2320], ['ivp', 3780, 2300], ['glkhum', 3818, 2560, { rot: 90 }], ['wetsign', 3700, 2262], ['obtable', 3466, 2300], ['pbed', 3600, 2350, V(.2, { color: '#8fc0a6' })], ['vitals', 3560, 2320],
  ['glksuits', 3300, 2240], ['gurney', 3392, 2640], ['biobin', 3230, 2766], ['pbed', 3010, 2330, V(.8, { color: '#8fc0a6' })], ['ivp', 3050, 2300], ['glkhum', 2984, 2700, { rot: 270 }], ['sanit', 3170, 2236], ['obtable', 3170, 2300], PO(3090, 2223, 6), PO(3440, 2223, 5)]);
props('ob', [['dzrgold', 3530, 2866, { rot: 90 }], ['wseat', 3650, 2862, { rot: 90, color: '#3a4660' }], ['wseat', 3740, 2862, { rot: 90, color: '#3a4660' }], ['dzrlect', 3464, 2902], ['rfile', 3464, 2904, V(.2, { id: 'file-9' })], ['cabinet', 3816, 2816], ['dzrdeadpl', 3444, 2826]]);
props('fi', [['dzrchair', 3184, 2904], ['orlight', 3184, 2880], ['mayo', 3118, 2900], ['dzrhat', 3252, 2962], ['dzrclk', 3184, 2803], ['vitals', 3250, 2850], ['ivp', 3130, 2846], ['fumehood', 3030, 2812], ['labbench', 3330, 2832], ['backtab', 3040, 2990, { rot: 180 }], ['biobin', 3384, 2990]]);
// ================= the ward: thirty beds; Dr. Quill's office =================
const BED = [...[3076, 3148, 3220, 3292, 3364, 3712, 3784].map(x => [x, 752, 0]), ...Array.from({ length: 10 }, (_, i) => [3070 + i * 78, 1346, 180]), ...[3076, 3148, 3220, 3640, 3712, 3784].flatMap(x => [[x, 920, 0], [x, 998, 180]]), [3794, 1180, 90]];
props('wa', [...BED.map(([x, y, r], i) => ['dzrbed', x, y, V([0, 0, .8, 0, 0, .5][i % 6], { id: 'bed' + (i + 1), ...(r ? { rot: r } : {}) })]), ['nstation', 3434, 962, { text: 'NIGHT NURSE' }], ['dzrpass', 3434, 950, { id: 'vpass' }], ['ochair', 3434, 930], ...[[3112, 742], [3256, 742], [3748, 742], [3106, 1352], [3262, 1352], [3574, 1352]].map(q => ['vitals', ...q]), ...[[3184, 742], [3328, 742], [3184, 1352], [3496, 1352], [3730, 1352]].map(q => ['ivp', ...q]),
  ['privscr', 3112, 870], ['privscr', 3748, 870], ['medcart', 3560, 1010], ['wchair', 3300, 1120], ['gurney', 3052, 1130], ['linen', 3420, 732], PO(3450, 713, 4), PO(3676, 713, 0)]);
props('of', [['dzrwindow', 2800, 1065], ['dzrbooks', 2672, 1077], ['dzrmugs', 2950, 1065], ['dzrdeskq', 2800, 1196, { id: 'odesk' }], ['ochair', 2790, 1160], ['rfile', 2782, 1194, V(.2, { id: 'file-8' })], ['dzrbed', 2650, 1320, V(.8)], ['lounge', 2900, 1342, { rot: 180, color: '#6a4a3a' }], ['dzrdeadpl', 2996, 1090], ['cabinet', 2780, 1364, { rot: 180 }], ['dzrlect', 2720, 1360]]);
// ================= the lift lobby, the staff room, the washroom =================
C.zone('lo'); C.area('dzrdeck', 140, 196, 300, 370); C.area('dzremb', 500, 340, 230, 190);
props('lo', [['craftbench', 740, 174], ...[[144, 200], [436, 200], [144, 562], [436, 562]].map(q => ['dzrliftp', ...q]), ['dzrrecep', 548, 238], ['ochair', 560, 206], ['dzrdays', 545, 151], ['dzremp', 236, 151], ['dzrdeadpl', 464, 172], ['dzrjan', 720, 586], ['wetsign', 672, 560], ['wseat', 250, 588, { rot: 180, color: '#3a8fd0' }], ['plant', 128, 600], PO(400, 151, 9), PO(654, 151, 0), ['rammo', 786, 560, { id: 'ammo-lobby', rot: 90 }]]);
props('st', [['craftbench', 1130, 884], ['dzrbanner', 1010, 861], ['dzrcake', 986, 1040], ['lounge', 846, 1150, { rot: 270, color: '#5a7a52' }], ['lounge', 846, 1262, { rot: 270, color: '#5a7a52' }], ['kfridge2', 832, 1010, { rot: 270 }], ['waterst', 816, 1346, { rot: 270 }], ['kc_long', 1168, 1100, { rot: 90 }], ['kc_sink', 1168, 1160, { rot: 90 }], ['balloons', 1050, 1060], ['plant', 1176, 1376], ['rmed', 803, 1080, { id: 'med-staff', rot: 270 }], ['rammo', 1166, 940, { id: 'ammo-staff', rot: 90 }]]);
props('wh', [['dzrsinks', 886, 676], ['dzrstall', 1010, 690], ['dzrstall', 1064, 690, V(.6)], ['dzrstall', 1118, 690], ['biobin', 822, 830, { rot: 270 }], ['wetsign', 960, 780]]);
// ================= corridors: coloured lines, posters, a door that is none =================
C.zone('li'); for (const k of ['decon', 'hall', 'mailp', 'wardp', 'c4n', 'c4', 'c3', 'c5', 'c7', 'c7b', 'c8']) { const r = R[k].r; C.area('dzrlines', r[0], r[1], r[2] - r[0], r[3] - r[1]); }
props('li', [PO(1420, 2071, 7), PO(1560, 2071, 3), ['dzrnodoor', 1770, 2071], ['dzrplate', 1850, 2071, { text: 'THIS DOOR|IS NOT A DOOR' }], PO(2040, 2071, 5), PO(2200, 2071, 10), PO(2490, 2071, 8), PO(2800, 2071, 0), PO(2372, 713, 4), PO(3340, 1831, 11), PO(3520, 1831, 3), ['dzrplate', 3650, 1831, { text: 'PLEASE|COUGH' }],
  ['gurney', 2424, 1130], ['wchair', 2322, 1720], ['gurney', 1224, 1420], ['medcart', 1328, 860], ['linen', 2930, 2100], ['gurney', 1500, 2184, { rot: 90 }], ['waterst', 3300, 1846], ['wchair', 3814, 2140], ['gurney', 2934, 2800], ['glkcrate', 2864, 2896], ['rmed', 2690, 2071, { id: 'med-c5' }], ['rammo', 1376, 2100, { id: 'ammo-c5', rot: 270 }]]);
// ================= disinfection; the tank hall's gallery and the trail =================
props('de', [['dzrspray', 1002, 380]]);
C.zone('tg'); for (const b of [[1480, 2376, 1500, 2384], [1596, 2376, 1760, 2384], [1752, 2222, 1760, 2376]]) C.wall(b[0], b[1], b[2] - b[0], b[3] - b[1], 'sglass'); C.area('dzrtrail', 1470, 2380, 1180, 260);
props('tg', [['glkcons', 1590, 2244], ['glkmain', 1690, 2252], ['dzrtape', 1712, 2330], ['rfile', 1712, 2332, V(.4, { id: 'file-14' })], ['ochair', 1590, 2280], ['dzrposter', 1520, 2223, V(.625)], ['gascyl', 2780, 2260], ['steelrack', 2700, 2240], ['glkcrate', 2766, 2904], ['glkcrate', 1530, 2904], ['toolbox', 2760, 2320], ['rmed', 2470, 2223, { id: 'med-tanks' }], ['rammo', 1500, 2860, { id: 'ammo-tanks', rot: 270 }]]);
// ================= the workshop =================
props('ws', [['dzrtesla', 800, 2820], ['dzrmlock', 640, 2700], ['dzrmlock', 714, 2700], ['dzrmlock', 896, 2700], ['dzrmlock', 966, 2700], ['dzrmenu', 804, 2681], ['lathe', 690, 3066, { rot: 180 }], ['weldtable', 640, 2990, { rot: 270 }], ['drillpress', 964, 3060], ['bandsaw', 860, 3066, { rot: 180 }], ['welder', 622, 2920], ['coil', 966, 2990], ['toolbox', 960, 2940], ['gascyl', 640, 2850, { rot: 270 }], ['rcase', 800, 2960, { id: 'case-power' }]]);
// ================= the source =================
C.zone('so'); { const [x, y, a, b] = [1100, 3650, 320, 214]; C.area('dzrpool', x - a, y - b, a * 2, b * 2); }
props('so', [['dzrstand', 1100, 3650], ['dzrfresco', 800, 3213, V(0)], ['dzrfresco', 952, 3213, V(.3)], ['dzrfresco', 1214, 3213, V(.6)], ['dzrfresco', 1366, 3213, V(.9)], ['dzrgod', 740, 3420], ['dzrgod', 742, 3640], ['dzrgod', 744, 3860], ['dzrgod', 1460, 3420], ['dzrgod', 1462, 3860], ['dzrgod', 1000, 3950], ['dzrgod', 1199, 3950],
  ['dzrwork', 1290, 3500], ['dzrwork', 860, 3830], ['dzrsample', 1340, 3476, V(0)], ['dzrsample', 1396, 3500, V(.6)], ['dzrlect', 1230, 3470], ['rfile', 1230, 3472, V(.2, { id: 'file-15' })], ['rubble', 720, 3980], ['rubble', 1480, 3300], ['rubble', 1330, 3980]]);
// ================= the clean room before the main laboratory =================
props('an', [['craftbench', 2200, 3264 + 10], ['dzrcoats', 2350, 3241], ['dzrhelmets', 2500, 3241], ['dzrlect', 2540, 3440], ['rfile', 2540, 3442, V(.2, { id: 'file-16' })], ['wseat', 2320, 3726, { rot: 180, color: '#3a8fd0' }], ['scrubsink', 2470, 3732, { rot: 180 }], ['biobin', 2080, 3740], ['sanit', 2090, 3420], ['rmed', 2098, 3241, { id: 'med-ante' }], ['rammo', 2082, 3330, { id: 'ammo-ante', rot: 270 }], ['plant', 2566, 3270]]);
// ================= passages down there: roots, rubble; the pumps and the tunnel of the way out =================
props('ps', [['rubble', 1230, 2566], ['rubble', 1034, 2700], ['rubble', 1130, 2990], ['rubble', 1782, 3120], ['rubble', 1878, 3350], ['rubble', 1530, 3630], ['rubble', 2030, 3516], ['dzrwork', 1130, 2800], ['dzrwork', 1536, 3520], ['glkcrate', 1860, 3450]]);
props('pu', [['dzrpump', 3904, 1650], ['dzrpump', 3730, 1450], ['gascyl', 3690, 1790, { rot: 180 }], ['barrel', 3676, 1560], ['barrel', 3672, 1590], ['toolbox', 3980, 1430], ['dzrcart', 3876, 2300, { rot: 90 }], ['dzrcart', 3984, 2700, { rot: 90 }], ['barrel', 3866, 3000], ['barrel', 3990, 2140], ['steelrack', 3980, 3240, { rot: 90 }], ['dzrcart', 3876, 3300, { rot: 90 }], ['barrel', 3868, 900], ['steelrack', 3980, 700, { rot: 90 }], ['dzrcart', 3876, 560, { rot: 90 }], ['steelrack', 594, 3586], ['rubble', 660, 3690]]);
// ================= ammunition and first aid between the fights =================
props('am', [['rammo', 1966, 560, { id: 'ammo-mail', rot: 270 }], ['rmed', 2455, 966, { id: 'med-arch', rot: 270 }], ['rmed', 3748, 713, { id: 'med-ward' }], ['rmed', 2311, 1560, { id: 'med-c3', rot: 270 }], ['rammo', 3420, 1852, { id: 'ammo-c7' }], ['rmed', 2821, 2700, { id: 'med-c8', rot: 270 }], ['rammo', 1172, 2300, { id: 'ammo-r3', rot: 90 }], ['rammo', 134, 1960, { id: 'ammo-r3b', rot: 270 }], ['rmed', 330, 1641, { id: 'med-r3' }], ['rammo', 1332, 1500, { id: 'ammo-c4', rot: 90 }]]);
// ================= what was left lying in the passages =================
props('le', [['medcart', 2760, 446], ['wchair', 1780, 314], ['gurney', 3290, 308, { rot: 90 }], ['dzrjan', 2262, 446], ['wetsign', 2322, 428], ['dzrsack', 2340, 1306, V(.4, { text: 'LAST STOP' })], ['dzrsack', 2418, 1010, V(.1, { text: 'EVERGREEN' })], ['balloons', 1326, 1206], ['glkcrate', 1390, 2186], ['cabinet', 2230, 2088], ['wetsign', 3640, 1890], ['glkdecon', 3768, 2170], ['steelrack', 2846, 2420, { rot: 270 }], ['linen', 1222, 1010, { rot: 270 }], ['biobin', 3630, 690]]);
for (const [x, y, w, h, n, k] of [[2306, 1110, 130, 190, 5, 'mail'], [2306, 1330, 130, 260, 2, 'mail'], [2330, 750, 110, 170, 3, 'files'], [1960, 480, 116, 210, 3, 'mail'], [1212, 860, 126, 300, 2, 'papers'], [1360, 2080, 420, 120, 2, 'papers'], [2830, 2300, 110, 300, 2, 'papers'], [3040, 1090, 700, 200, 1, 'papers'], [2640, 1090, 360, 280, 2, 'papers'], [500, 160, 300, 130, 1, 'papers']]) C.area('dzrlitter', x, y, w, h, { options: { s: k, n } });
// ================= vents, loudspeakers, alarm lamps (world/raid-props.js) =================
C.zone('ra');
for (const [id, x, y, v] of [['v-ward1', 3330, 1210], ['v-ward2', 3650, 1210], ['v-mail1', 2090, 1190], ['v-mail2', 1690, 1190], ['v-c51', 1470, 2140], ['v-c52', 2710, 2140], ['v-tank1', 2700, 2600], ['v-tank2', 1590, 2700], ['v-tank3', 2400, 2620], ['v-r1', 240, 1740], ['v-r2', 1100, 1760], ['v-r3', 1100, 2470], ['v-r4', 230, 2470], ['v-r5', 780, 1760], ['v-c3', 2372, 1010]]) C.prop('rvent', x, y, V(v || .1, { id }));
for (const [x, y] of [[480, 158], [1002, 258], [1700, 372], [2500, 372], [3260, 372], [3420, 720], [2140, 720], [1500, 1408], [3110, 1408], [1130, 868], [3570, 2230], [2010, 2230], [560, 1648], [1900, 2078], [3560, 1838], [2700, 3038], [2290, 3248], [560, 700]]) C.prop('rhorn', x, y);
for (const [x, y] of [[1500, 340], [2200, 340], [2900, 340], [3600, 340], [650, 300], [300, 1720], [1000, 1720], [600, 2460], [3930, 900], [3930, 2200], [3930, 2900], [3830, 1480], [560, 900], [560, 1400], [310, 2900], [310, 3500]]) C.prop('ralarm', x, y);
// ================= where it burns when everything comes down (nothing to be seen before) =================
C.zone('pk'); C.area('dzrbay', 392, 2680, 74, 126); props('pk', [['dzrbike', 432, 2752, { rot: 90 }], ['dzrpark', 446, 2664]]);
C.zone('fi'); C.prop('dzrday', 310, 4030); for (const [x, y, z] of PLAN.F) C.prop('dzrfire', x, y, V(Math.round(z * 500) / 1000)); for (const [i, c] of CELLS.filter(c => c.id[0] !== 'p').entries()) C.prop('dzrfire', c.r[0] + 60 + (i * 29) % 70, c.side === 'n' ? c.r[3] - 44 : c.r[1] + 70, V(.34 + (i * 7 % 5) * .05));
C.zone('rf'); C.feature('roof', 0, 0, W, H, { v: 'none' });
C.zone('mv').feature('menuview', 1700, 240, 900, 300);

// ================= the finished file =================
const map = C.done(); map.zombieSpawns = { points: [[3300, 1120], [3620, 1240], [1880, 1180], [2150, 1140], [1430, 1700], [2220, 1700], [2700, 1700], [3080, 1850], [3560, 1900], [3100, 2480], [3520, 2660], [2100, 2600], [2700, 2560], [900, 1740], [260, 2300], [1080, 2300], [860, 3300], [1430, 3700], [2300, 3500], [2720, 3700], [3300, 3560], [3930, 2500], [3930, 900], [560, 1100], [310, 3300], [1700, 380], [2900, 380], [700, 520], [900, 1300], [1276, 1100]].map(([x, y], i) => ({ id: 'sp' + (i + 1), x, y })) };
for (const n of C.notes) console.log('note: ' + n);
if (A.includes('--check')) for (const n of C.check()) console.log('check: ' + n);
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(map)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('dayzero.json: nothing to do'); else if (A.includes('--dry')) console.log('dayzero.json: would change'); else { fs.writeFileSync(FILE, t); console.log('dayzero.json: written, ' + Object.keys(C.M).map(k => C.M[k].length + ' ' + k).join(', ')); } }
module.exports = { C, PLAN, CELLS };
