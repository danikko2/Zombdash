// tools/gen/section5-throat.js — Iron Throat (map 27, campaign section 5): the garrison half of the secret base under the volcano, the whole map file, written from the table of rooms in throat-layout.js
// and what is laid out below (the owner, Dec 24, 2026: "I want the secret base to be a huge long map so you go through a lot of corridors and can even go ways that end in dead ends …"). In the campaign it is a raid
// (src/js/raid/plan-throat.js says what happens where), in Free Play and in the Workshop an ordinary map with waves.
//   node tools/build.js && node tools/gen/section5-throat.js [--check] [--dry]      writes src/maps/throat.json (a second run: "nothing to do")
//   then: node tools/build.js && node tools/check-map.js src/maps/throat.json
// The models and painters: src/js/world/s5-throat.js and its further parts.
'use strict';
const fs = require('fs'), path = require('path'), { city } = require('../lib/city-gen'), { layout, zones, W, H, ROOMS, NECKS, PANES } = require('./throat-layout');
const FILE = path.join(__dirname, '../../src/maps/throat.json'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const LAYERS = [['terrain', 'Terrain', 'tiles'], ['roads', 'Roads & paths', 'tiles'], ['ground', 'Ground detail'], ['buildings', 'Buildings'], ['walls', 'Walls & collision'], ['env', 'Environmental props'], ['interior', 'Interior props'], ['vehicles', 'Vehicles'], ['effects', 'Effects & lights'], ['spawns', 'Zombie spawns'], ['features', 'Special features']].map(([id, name, kind = 'objects']) => ({ id, name, kind }));
const C = city({
  id: 'builtin-throat', name: 'Iron Throat', width: W / 32, height: H / 32, ground: 'irtrock', lighting: { time: 'irtdark', amount: 1 }, layers: LAYERS, created: '2026-12-25T00:00:00.000Z', updated: '2026-12-25T00:00:00.000Z',
  description: 'The upper half of the secret base under the volcano: a garrison of three hundred, all of them still on duty. Mess hall, dormitories, motor pool, two reactors, a parade hall. The floors are very clean. Somebody mops. It is not the SOLE SURVIVOR.',
  playerStart: { x: 420, y: 3712 }, zombieSpawns: { points: [] }
});
const K = layout(), B = K.build(), SPAWN = [], { rnd } = C, V = (v, q = {}) => ({ var: v, ...q }), R = K.id;
const props = L => { for (const [k, x, y, q] of L) C.prop(k, x, y, q || {}); };
// a place in a room: from its north-west corner (a negative number: from the other side)
const at = (r, x, y) => { const s = R[r]; return [x < 0 ? s.x1 + x : s.x0 + x, y < 0 ? s.y1 + y : s.y0 + y]; };

// ================= floors, walls, rock =================
C.zone('fl');
for (const s of K.S) if (s.kind === 'room') C.area('irtroom', s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0, { id: 'r-' + s.id, options: { k: s.look, ...(s.cut ? { cut: s.cut[0] } : {}) } });
for (const s of K.S) if (s.kind === 'neck') { const hz = s.x1 - s.x0 < s.y1 - s.y0, m = [(s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2], a = hz ? K.at(s.x0 - 4, m[1]) : K.at(m[0], s.y0 - 4), b = hz ? K.at(s.x1 + 4, m[1]) : K.at(m[0], s.y1 + 4); C.area('irtroom', s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0, { id: 'n-' + s.id, options: { k: (b && b.kind === 'room' ? b : a).look } }); }
C.zone('wl');
for (const w of B.walls) C.wall(w.x, w.y, w.w, w.h, 'irtwall');
for (const p of B.panes) C.wall(p.x0, p.y0, p.x1 - p.x0, p.y1 - p.y0, { glass: 'irtglass', bars: 'irtbars', hatch: 'irthatch' }[p.style]);
for (const s of K.S) if (s.kind === 'neck' && !s.door) C.wall(s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0, 'irtarch');
C.zone('rk');
for (const w of B.solid.concat(B.stairs)) C.wall(w.x, w.y, w.w, w.h, 'irtsolid');
C.feature('roof', 0, 0, W, H, { v: 'none' });

// ================= doors (raid's pieces: world/raid-doors.js). The id of a door is the name of its opening =================
C.zone('do');
const SIGN = { d1: 'GUARD ROOM', d2: 'BROADWAY', dKis: 'KIT ISSUE', d3: 'MESS HALL', d4: 'KITCHEN', d5: 'QUARTERS', dA: 'A', dB: 'B', dL: 'LAUNDRY', dI: 'INFIRMARY', dR: 'RECREATION', dR2: 'BROADWAY', dT: 'REACTOR 1', r1n: 'REACTOR 1', r1e: 'EXIT', r1q: 'REACTOR 1', he: 'EAST WING', great: 'COMMAND', dbrig: 'BRIG',
  c1: '1', c2: '2', c3: '3', c4: '4', c5: '5', c6: '6', de2: 'MOTOR POOL', dM: 'MOTOR POOL', dMn: 'SERVICE ROAD', dMs: 'BROADWAY', dMo: 'DISPATCH', dMr: 'RANGE', dAr: 'ARMORY', dPay: 'PAYMASTER', dGy: 'BOXING CLUB', dP: 'PUMPS', pe: 'PUMPS', pn: 'REACTOR 2', pr: 'REACTOR 2',
  dRad: 'RADIO', dWar: 'WAR ROOM', dWait: 'WAITING ROOM', dGal: 'PRIVATE', dTr: 'PRIVATE', dPar: 'PARADE HALL', gW1: 'GATE 1', gW2: 'GATE 2', gE1: 'GATE 3', gE2: 'GATE 4', dL1: 'STAFF ONLY', dL2: 'FREIGHT LIFT', gate0: 'KEEP SHUT' };
for (const s of K.S) if (s.kind === 'neck' && s.door) { const hz = s.x1 - s.x0 < s.y1 - s.y0, w = hz ? s.y1 - s.y0 : s.x1 - s.x0, k = { rblast: w > 200 ? 'rblast2' : 'rblast', rshut: w > 150 ? 'rshut2' : 'rshut' }[s.door] || s.door; C.prop(k, (s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, { id: s.id, ...(hz ? { rot: 90 } : {}), ...(SIGN[s.id] ? { text: SIGN[s.id] } : {}) }); }

// round halls: the slanted corners
C.zone('co'); for (const c of B.corners) C.prop('irtslant', c.x, c.y, { rot: c.q * 90, text: String(c.c) });

// ================= lamps =================
// room: [kind, across, down, colour, {fail: [which ones fail], out: [which ones are dead or missing], dx, dy, rot}] — a lamp every 230 px or so; corridors one row
const WARM = '#ffdca6', COLD = '#dfeaff', AMB = '#ffbf72', RED = '#ff5a44', DIM = '#8fa6d8';
const LAMPS = {
  dock: [['irtlampb', 2, 2, '#ffcf96']], guard: [['irttube', 3, 2, COLD, { fail: [4] }]], bws1: [['irtlamp', 2, 1, WARM]], bws2: [['irtlamp', 1, 3, WARM]], bws3: [['irtlamp', 1, 2, WARM, { dy: -60, out: [1] }]], kiss: [['irtlamp', 1, 1, WARM]],
  mess: [['irtlamp', 3, 1, DIM, { dy: 60 }]], kit: [['irttube', 2, 1, '#fff0d0']], cook: [['irtlampd', 1, 1, '#ffc98a']], qcor: [['irtlamp', 1, 5, '#cfe0d8']], dormA: [['irtlamp', 1, 1, DIM]], dormB: [['irtlamp', 1, 1, DIM]], laun: [['irttubef', 1, 1, COLD]], wash: [['irttube', 1, 1, COLD]], infi: [['irttube', 2, 1, '#e2fff0', { fail: [1] }]], rec: [['irtlampd', 2, 1, '#ffd9a0']], link: [['irtlamp', 1, 1, WARM]],
  hub: [['irtlampb', 1, 1, WARM]], bww: [['irtlamp', 2, 1, WARM, { out: [0] }]], bwe: [['irtlamp', 2, 1, WARM, { out: [0] }]], surf: [['irtlamp', 1, 1, AMB]], tele: [['irtlampd', 1, 1, '#ffd9a0']],
  r1: [['irtlampb', 2, 2, COLD]], r1v: [['irtlamp', 1, 1, AMB]], brigc: [['irttubef', 1, 1, COLD, { rot: 90, dy: -110 }], ['irttube', 1, 1, COLD, { rot: 90, dy: 110 }]],
  e2a: [['irtlamp', 1, 1, WARM]], e2b: [['irtlamp', 1, 1, WARM]], s1: [['irtlamp', 1, 2, AMB]], s2: [['irtlamp', 2, 1, AMB]], s3: [['irtlamp', 1, 1, AMB]], p2a: [['irtlamp', 1, 1, AMB]], p2b: [['irtlamp', 1, 1, AMB]], motor: [['irtlampb', 4, 3, '#ffd59a', { out: [6] }]], moff: [['irtlampd', 1, 1, '#ffe0a8']], range: [['irttube', 3, 1, COLD]], armo: [['irttube', 2, 2, COLD]], pay: [['irtlampd', 1, 1, '#ffd48a']], gym: [['irtlampb', 1, 1, '#fff0d0'], ['irtlamp', 2, 1, '#b8a58a', {}]],
  pump: [['irttube', 2, 1, '#c8ffe8', { fail: [1] }]], lung: [['irtlamp', 1, 1, '#dfe6d0']], r2: [], cmd: [['irtlamp', 1, 2, '#ffd9a0']], radio: [['irtlampd', 2, 1, '#ffcf90']], war: [['irtlampd', 2, 1, '#ffd9a0']], wait: [['irtlampd', 2, 1, '#ffe2b8']], gal1: [['irtlamp', 2, 1, '#e8b070']], gal2: [['irtlamp', 1, 2, '#e8b070']], trop: [['irtlampb', 1, 1, '#ffd9a0']],
  para: [['irtlamph', 5, 3, '#ffdca8', { dy: 40, out: [2] }]], gw1: [['irtlamp', 1, 1, RED]], gw2: [['irtlamp', 1, 1, RED]], ge1: [['irtlamp', 1, 1, RED]], ge2: [['irtlamp', 1, 1, RED]], l1: [['irttube', 2, 1, '#f2f8ff']], lift: [['irtlampb', 1, 1, COLD]]
};
C.zone('la');
for (const r in LAMPS) for (const [k, nx, ny, col, q = {}] of LAMPS[r]) { const s = R[r], w = s.x1 - s.x0, h = s.y1 - s.y0; let n = 0; for (let j = 0; j < ny; j++)for (let i = 0; i < nx; i++, n++) { if ((q.out || []).includes(n)) continue; C.prop((q.fail || []).includes(n) ? 'irttubef' : k, s.x0 + (i + .5) * w / nx + (q.dx || 0), s.y0 + (j + .5) * h / ny + (q.dy || 0), { color: col, ...(q.rot ? { rot: q.rot } : {}) }); } }

// ================= what the raid puts into the rooms (world/raid-props.js) =================
C.zone('ra');
// where the dead come out: in the floor (close to a wall, out of the way), or low in a wall (W: the piece stands before the wall north of it)
const VENTS = { vg1: [1572, 3510], vg2: [990, 3886], vb1: [1996, 3420], vb2: [2100, 3170], vk1: [1260, 2640], vi1: [690, 2502], vi2: [1170, 2226], vh1: [1850, 2242], vh2: [2246, 1918], vw1: [1290, 2130], vc1: [940, 1900], vc2: [1008, 1190], vc3: [700, 1190], vb3: [2000, 2600], vr1: [240, 1640], vr2: [752, 1720], vr3: [392, 1346], vr4: [600, 2010], ve1: [2360, 2130], vl1: [2806, 2690], vl2: [3124, 2436], vm1: [2200, 2990], vm2: [3290, 3680], vm3: [2200, 3440], vm4: [2186, 3530], vs1: [3220, 2392], vs2: [3944, 2456], vp1: [2964, 1902], vp2: [3520, 2226], vq1: [3084, 1200], vq2: [3948, 1200], vq3: [3084, 1736], vq4: [3948, 1736], vo1: [1390, 1776], vo2: [2230, 1636], vo3: [2940, 1150], va1: [3400, 3010], va2: [3944, 3010], vt1: [520, 480], vt2: [1000, 840] };
for (const k in VENTS) C.prop('rvent', VENTS[k][0], VENTS[k][1], { id: k, var: .1 });
// loudspeakers and alarm lamps: on the wall north of them, or hung from the ceiling
const HORNS = [[640, 3448], [1200, 3472], [1800, 3560], [2048, 3330], [1656, 3000], [1310, 2864], [1100, 2568], [556, 2184], [556, 3000], [300, 2432], [900, 2184], [1549, 2184], [2048, 2480], [1960, 1905], [1500, 2000], [976, 1500], [700, 1160], [420, 1312], [2700, 2000], [2524, 2184], [2832, 2280], [2900, 2400], [2420, 2944], [3140, 2944], [2700, 3752], [3560, 3456], [3480, 2968], [3480, 3752], [3260, 2600], [3560, 2352], [3480, 2520], [3920, 2136], [3260, 1864], [3360, 1160], [2048, 1520], [1500, 1400], [2300, 1560], [1870, 1250], [1400, 1176], [1128, 700], [620, 440], [1760, 192], [2336, 192], [3076, 336], [3300, 152]];
HORNS.forEach(([x, y], i) => C.prop('rhorn', x, y + 1, { id: 'horn' + (i + 1) }));
const ALARMS = [[1300, 3472], [1980, 3560], [2048, 3160], [656, 2864], [556, 2500], [2048, 2640], [2130, 1905], [1400, 2000], [976, 1750], [560, 1312], [250, 1500], [742, 1500], [2338, 2000], [2832, 2220], [2960, 2400], [2620, 2944], [3260, 2700], [3700, 2352], [3400, 1864], [3140, 1160], [3900, 1160], [2048, 1700], [2424, 1112], [3730, 152]];
ALARMS.forEach(([x, y], i) => C.prop('ralarm', x, y + 1, { id: 'alarm' + (i + 1) }));
props([['rcons', 496, 1846, { id: 'cons1', text: 'START' }], ['rcons', 3516, 1440, { id: 'cons2', text: 'START' }], ['rcase', 3672, 3170, { id: 'case1' }], ['rcase', 620, 620, { id: 'case2' }],
  ['rfile', 330, 2622, { id: 'file1', ...V(0) }], ['rfile', 1146, 2708, { id: 'file2', ...V(.2) }], ['rfile', 2524, 2184.6, { id: 'file3', ...V(.8) }], ['rfile', 2776, 3852, { id: 'file4', ...V(.2) }], ['rfile', 2680, 2504.6, { id: 'file5', ...V(.6) }], ['rfile', 1586, 1604, { id: 'file6', ...V(.2) }], ['rfile', 2600, 1200, { id: 'file7', ...V(.6) }]]);
// ammunition: one crate or two for every room that costs some; first aid on a wall now and then
for (const [x, y] of [[852, 3480], [1000, 3500], [1732, 3772], [2018, 3772], [1690, 3030], [1420, 2900], [580, 2230], [1192, 2500], [1300, 2520], [2258, 2186], [1290, 2030], [945, 1200], [156, 1552], [156, 1808], [2350, 2030], [2860, 2220], [2800, 2430], [2180, 3250], [3300, 2990], [3230, 3690], [3400, 3480], [3400, 3400], [3210, 2560], [3420, 2560], [3950, 2300], [2960, 2230], [3080, 1220], [3950, 1700], [1960, 1430], [1880, 1430], [2230, 1150], [1768, 1138], [1100, 560], [520, 850], [1460, 650], [2636, 650], [2930, 440], [3694, 574]]) C.prop('rammo', x, y);
for (const [x, y] of [[360, 3448], [1520, 3472], [860, 2184], [1300, 2184], [300, 2680], [1450, 2000], [860, 1160], [392, 1312], [3010, 2400], [2240, 2944], [3260, 2700], [3020, 1864], [3064, 1160], [1700, 1400], [1764, 1112], [3000, 336]]) C.prop('rmed', x, y + 1);
props([['craftbench', 596, 3474], ['craftbench', 1500, 2210], ['craftbench', 1830, 1138]]);

// ================= the parade hall =================
// (as the General's fight needs it: 12 x 9 squares of 96 px from 1472,208; the stand against the north wall; nothing else on the floor)
C.zone('pa');
C.area('irtgrid', 1472, 208, 1152, 864, { options: { s: 96 } });
C.prop('irtstand', 2048, 300, { id: 'stand' });
props([['irtseal', 2048, 192.6], ['irtlett', 1690, 192.6, { text: 'NO REASON' }], ['irtlett', 2406, 192.6, { text: 'TO PANIC' }]]);
for (const x of [1482, 1896, 2200, 2614]) C.prop('irtbann', x, 193, V(.1));
for (const [x, y] of [[1456, 236], [1456, 556], [1456, 724], [1456, 1040], [2640, 236], [2640, 556], [2640, 724], [2640, 1040]]) C.prop('irtflag', x, y, { ...V(.1), ...(x > 2000 ? { rot: 180 } : {}) });
// light on the wall itself: the letters, the banners, the emblem
for (const [x, k] of [[1560, 2], [1740, 2], [1900, 1.4], [2196, 1.4], [2350, 2], [2540, 2]]) C.fx('light', x, 214, { scale: k, color: '#ffc880' }); C.fx('light', 2048, 206, { scale: 1.5, color: '#ffdca8' }); C.fx('light', 2048, 418, { scale: 2.6, color: '#ffe6c0' });
// two spots on the stand, from the side walls' shoulders
props([['irtspot', 1800, 193, { rot: 306 }], ['irtspot', 2296, 193, { rot: 54 }]]);

// ================= what decides where one can walk =================
C.zone('wa');
C.prop('irtcave', 2048, 2876, { id: 'cavein' });   // Broadway, south: the ceiling came down; one goes round by the mess hall
// reactor 2: the shaft, 616 px across, and the bridge over it (120 px wide, a platform of 200 in the middle). The holes stop feet, not shots
const SH = [3208, 1160, 3824, 1776], BR = [1408, 1528], PL2 = [3416, 1368, 3616, 1568];
for (const [a, b, c, d] of [[SH[0], SH[1], SH[2], PL2[1]], [SH[0], PL2[1], PL2[0], BR[0]], [PL2[2], PL2[1], SH[2], BR[0]], [SH[0], BR[1], PL2[0], PL2[3]], [PL2[2], BR[1], SH[2], PL2[3]], [SH[0], PL2[3], SH[2], SH[3]]]) C.wall(a, b, c - a, d - b, 'hidden');
C.area('irtshaft', SH[0], SH[1], SH[2] - SH[0], SH[3] - SH[1], { options: { by: BR[0], bh: BR[1] - BR[0], px: PL2[0], pw: PL2[2] - PL2[0], py: PL2[1], ph: PL2[3] - PL2[1] } });
{ const [a, b, c, d] = SH, [y0, y1] = BR, [p, q, r, s] = PL2, rail = (P, c_ = 'y') => C.path('irtrail', P, { sharp: true, options: { c: c_ } }); rail([[a, y0], [p, y0], [p, q], [r, q], [r, y0], [c, y0]]); rail([[a, y1], [p, y1], [p, s], [r, s], [r, y1], [c, y1]]); for (const x of [a, c]) { rail([[x, b + 4], [x, y0]]); rail([[x, y1], [x, d - 4]]); } }
// the freight lift: a platform of 420 px in an open shaft. Nobody steps into the gap; from the door a plate leads over it
for (const [a, b, c, d] of [[3272, 152, 3768, 190], [3272, 610, 3768, 648], [3730, 190, 3768, 610], [3272, 190, 3310, 320], [3272, 480, 3310, 610]]) C.wall(a, b, c - a, d - b, 'hidden');
props([['irtcore', 496, 1680, { id: 'core1' }], ['irtgant', 496, 1680], ['irtfan', 2964, 2564, V(.4)], ['irtplat', 3520, 400], ['irtlpost', 3676, 240]]);

// ================= everything that stands in the rooms: throat-rooms.js =================
require('./throat-rooms')(C, K, SPAWN);

// ================= the raid's rooms: src/js/raid/plan-throat-map.js, so that the plan's rooms are always the map's =================
{ const f = path.join(__dirname, '../../src/js/raid/plan-throat-map.js'), Z = zones(K), t = `//# raid/plan-throat-map.js — the rooms of Iron Throat as the raid sees them: written by tools/gen/section5-throat.js from tools/gen/throat-layout.js (do not edit by hand) (Dec 25, 2026)
const IRTZ={
${Object.entries(Z).map(([k, z]) => ` ${k}:${JSON.stringify(z)}`).join(',\n')}};
`; if (!A.includes('--dry') && (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== t)) { fs.writeFileSync(f, t); console.log('plan-throat-map.js: written, ' + Object.keys(Z).length + ' rooms'); } }
// ================= the finished file =================
const map = C.done(); map.zombieLooks = { preset: 'garrison' }; map.zombieSpawns = { points: SPAWN.map(([x, y], i) => ({ id: 'sp' + i, x, y })) };
for (const n of K.check()) console.log('layout: ' + n); for (const n of C.notes) console.log('note: ' + n);
if (A.includes('--check')) for (const n of C.check()) console.log('check: ' + n);
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(map)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('throat.json: nothing to do'); else if (A.includes('--dry')) console.log('throat.json: would change'); else { fs.writeFileSync(FILE, t); console.log('throat.json: written, ' + C.M.props.length + ' props, ' + C.M.walls.length + ' walls, ' + C.M.areas.length + ' areas'); } }
