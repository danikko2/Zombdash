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

// ================= provisional lamps =================
C.zone('lt');
for (const s of K.S) if (s.kind === 'room') { const w = s.x1 - s.x0, h = s.y1 - s.y0, nx = Math.max(1, Math.round(w / 280)), ny = Math.max(1, Math.round(h / 260)); for (let j = 0; j < ny; j++)for (let i = 0; i < nx; i++)C.fx('softlight', s.x0 + (i + .5) * w / nx, s.y0 + (j + .5) * h / ny, { scale: 3, color: '#ffe0b0' }); }

for (const k of ['guard', 'mess', 'motor', 'para', 'r2', 'war', 'bws2', 'lung']) SPAWN.push([(R[k].x0 + R[k].x1) / 2, (R[k].y0 + R[k].y1) / 2]);
// ================= the finished file =================
const map = C.done(); map.zombieSpawns = { points: SPAWN.map(([x, y], i) => ({ id: 'sp' + i, x, y })) };
for (const n of K.check()) console.log('layout: ' + n); for (const n of C.notes) console.log('note: ' + n);
if (A.includes('--check')) for (const n of C.check()) console.log('check: ' + n);
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(map)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('throat.json: nothing to do'); else if (A.includes('--dry')) console.log('throat.json: would change'); else { fs.writeFileSync(FILE, t); console.log('throat.json: written, ' + C.M.props.length + ' props, ' + C.M.walls.length + ' walls, ' + C.M.areas.length + ' areas'); } }
