// tools/gen/section5-throat.js — Iron Throat (map 27, campaign section 5): the garrison half of the secret base under the volcano, the whole map file, written from the table of rooms in throat-layout.js
// and what is laid out below (the owner, Dec 24, 2026: "I want the secret base to be a huge long map so you go through a lot of corridors and can even go ways that end in dead ends …"). In the campaign it is a raid
// (src/js/raid/plan-throat.js says what happens where), in Free Play and in the Workshop an ordinary map with waves.
//   node tools/build.js && node tools/gen/section5-throat.js [--check] [--dry]      writes src/maps/throat.json (a second run: "nothing to do")
//   then: node tools/build.js && node tools/check-map.js src/maps/throat.json
// The models and painters: src/js/world/s5-throat.js and its further parts.
'use strict';
const fs = require('fs'), path = require('path'), { city } = require('../lib/city-gen'), { layout, W, H, ROOMS, NECKS, PANES } = require('./throat-layout');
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

// round halls: the slanted corners
C.zone('co'); for (const c of B.corners) C.prop('irtslant', c.x, c.y, { rot: c.q * 90, text: String(c.c) });

// ================= lamps =================
// room: [kind, across, down, colour, {fail: [which ones fail], out: [which ones are dead or missing], dx, dy, rot}] — a lamp every 230 px or so; corridors one row
const WARM = '#ffdca6', COLD = '#dfeaff', AMB = '#ffbf72', RED = '#ff5a44', DIM = '#8fa6d8';
const LAMPS = {
  dock: [['irtlampb', 2, 2, '#ffcf96']], guard: [['irttube', 3, 2, COLD, { fail: [4] }]], bws1: [['irtlamp', 2, 1, WARM]], bws2: [['irtlamp', 1, 3, WARM]], bws3: [['irtlamp', 1, 2, WARM, { dy: -60 }]], kiss: [['irtlamp', 1, 1, WARM]],
  mess: [['irtlamp', 3, 1, DIM, { dy: 60 }]], kit: [['irttube', 2, 1, '#fff0d0']], cook: [['irtlampd', 1, 1, '#ffc98a']], qcor: [['irtlamp', 1, 5, '#cfe0d8']], dormA: [['irtlamp', 1, 1, DIM]], dormB: [['irtlamp', 1, 1, DIM]], laun: [['irttubef', 1, 1, COLD]], wash: [['irttube', 1, 1, COLD]], infi: [['irttube', 2, 1, '#e2fff0', { fail: [1] }]], rec: [['irtlampd', 2, 1, '#ffd9a0']], link: [['irtlamp', 1, 1, WARM]],
  hub: [['irtlampb', 1, 1, WARM]], bww: [['irtlamp', 2, 1, WARM]], bwe: [['irtlamp', 2, 1, WARM]], surf: [['irtlamp', 1, 1, AMB]], tele: [['irtlampd', 1, 1, '#ffd9a0']],
  r1: [['irtlampb', 2, 2, COLD]], r1v: [['irtlamp', 1, 1, AMB]], brigc: [['irttubef', 1, 1, COLD, { rot: 90, dy: -110 }], ['irttube', 1, 1, COLD, { rot: 90, dy: 110 }]],
  e2a: [['irtlamp', 1, 1, WARM]], e2b: [['irtlamp', 1, 1, WARM]], s1: [['irtlamp', 1, 2, AMB]], s2: [['irtlamp', 2, 1, AMB]], s3: [['irtlamp', 1, 1, AMB]], p2a: [['irtlamp', 1, 1, AMB]], p2b: [['irtlamp', 1, 1, AMB]], motor: [['irtlampb', 4, 3, '#ffd59a', { out: [6] }]], moff: [['irtlampd', 1, 1, '#ffe0a8']], range: [['irttube', 3, 1, COLD]], armo: [['irttube', 2, 2, COLD]], pay: [['irtlampd', 1, 1, '#ffd48a']], gym: [['irtlampb', 1, 1, '#fff0d0'], ['irtlamp', 2, 1, '#b8a58a', {}]],
  pump: [['irttube', 2, 1, '#c8ffe8', { fail: [1] }]], lung: [['irtlamp', 1, 1, '#dfe6d0']], r2: [], cmd: [['irtlamp', 1, 2, '#ffd9a0']], radio: [['irtlampd', 2, 1, '#ffcf90']], war: [['irtlampd', 2, 1, '#ffd9a0']], wait: [['irtlampd', 2, 1, '#ffe2b8']], gal1: [['irtlamp', 2, 1, '#e8b070']], gal2: [['irtlamp', 1, 2, '#e8b070']], trop: [['irtlampb', 1, 1, '#ffd9a0']],
  para: [['irtlamph', 5, 3, '#ffdca8', { dy: 40, out: [2] }]], gw1: [['irtlamp', 1, 1, RED]], gw2: [['irtlamp', 1, 1, RED]], ge1: [['irtlamp', 1, 1, RED]], ge2: [['irtlamp', 1, 1, RED]], l1: [['irttube', 2, 1, '#f2f8ff']], lift: [['irtlampb', 1, 1, COLD]]
};
C.zone('la');
for (const r in LAMPS) for (const [k, nx, ny, col, q = {}] of LAMPS[r]) { const s = R[r], w = s.x1 - s.x0, h = s.y1 - s.y0; let n = 0; for (let j = 0; j < ny; j++)for (let i = 0; i < nx; i++, n++) { if ((q.out || []).includes(n)) continue; C.prop((q.fail || []).includes(n) ? 'irttubef' : k, s.x0 + (i + .5) * w / nx + (q.dx || 0), s.y0 + (j + .5) * h / ny + (q.dy || 0), { color: col, ...(q.rot ? { rot: q.rot } : {}) }); } }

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

for (const k of ['guard', 'mess', 'motor', 'para', 'r2', 'war', 'bws2', 'lung']) SPAWN.push([(R[k].x0 + R[k].x1) / 2, (R[k].y0 + R[k].y1) / 2]);
// ================= the finished file =================
const map = C.done(); map.zombieSpawns = { points: SPAWN.map(([x, y], i) => ({ id: 'sp' + i, x, y })) };
for (const n of K.check()) console.log('layout: ' + n); for (const n of C.notes) console.log('note: ' + n);
if (A.includes('--check')) for (const n of C.check()) console.log('check: ' + n);
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(map)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('throat.json: nothing to do'); else if (A.includes('--dry')) console.log('throat.json: would change'); else { fs.writeFileSync(FILE, t); console.log('throat.json: written, ' + C.M.props.length + ' props, ' + C.M.walls.length + ' walls, ' + C.M.areas.length + ' areas'); } }
