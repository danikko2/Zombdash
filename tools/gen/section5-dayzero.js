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
const PLAN = (() => { const s = fs.readFileSync(path.join(__dirname, '../../src/js/world/s5-dayzero.js'), 'utf8'), b = s.split('//== PLAN')[1].split('//== END OF PLAN')[0]; return new Function(b + ';return{T:DZRT,R:DZRR,N:DZRCN,S:DZRCS,P:DZRCP,D:DZRD,G:DZRG}')(); })();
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
// ================= the main laboratory (what Dr. Quill's fight needs: /home/claude/work/isl/quill/needs-lab.md) =================
C.zone('lb');
[[2790, 3200], [3650, 3200], [2790, 3830], [3650, 3830]].forEach(([x, y], i) => C.prop('dzrcold', x, y, V(0, { id: 'cold' + (i + 1) })));
[[3010, 3420], [3430, 3420], [3010, 3660], [3430, 3660]].forEach(([x, y], i) => C.prop('dzrlabt', x, y, { id: 'labt' + (i + 1) }));
C.prop('dzrdeskq', 3130, 3105, { id: 'qdesk' }); C.prop('ochair', 3118, 3070, { id: 'qchair', rot: 180 }); C.prop('dzrclock', 3300, 3031, { id: 'qclock' });
C.prop('dzrcons', 2632, 3330, { id: 'cons1', rot: 270 }); C.prop('dzrcons', 3806, 3330, { id: 'cons2', rot: 90 }); C.prop('dzrcons', 3219, 3968, { id: 'cons3', rot: 180 });
PLAN.P.L.forEach(([a, b], i) => C.prop('dzrpcell', (a + b) / 2, PLAN.P.y1 + T / 2, V(0, { id: 'pcell' + (i + 1), text: 'ABC'[i] })));
for (const [x, y] of [[2850, 3130], [3219, 3130], [3590, 3130], [2760, 3515], [3219, 3515], [3680, 3515], [2850, 3900], [3219, 3900], [3590, 3900]]) C.prop('dzrlampc', x, y);
// along its walls
props('lb', [['labfrz', 2632, 3052 + 34, {}], ['fumehood', 2718, 3052 + 24], ['glkmain', 2926, 3052 + 14], ['glkrack', 2984, 3052 + 12], ['glkrack', 3032, 3052 + 12], ['glkmain', 3800, 3140, { rot: 90 }], ['glkmain', 3800, 3210, { rot: 90 }], ['labbench', 3800, 3790, { rot: 90 }], ['labbench', 2638, 3790, { rot: 270 }], ['stershelf', 2632, 3900, { rot: 270 }], ['stershelf', 3806, 3910, { rot: 90 }], ['labbench', 2960, 3966, { rot: 180 }], ['labbench', 3478, 3966, { rot: 180 }], ['cabinet', 2740, 3978, { rot: 180 }], ['cabinet', 3700, 3978, { rot: 180 }], ['biobin', 3330, 3066], ['stool', 2960, 3920], ['stool', 3480, 3920], ['craftbench', 2324, 3264 + 24]]);
props('lo', [['craftbench', 640, 174]]); props('st', [['craftbench', 1000, 884]]);
C.zone('rf'); C.feature('roof', 0, 0, W, H, { v: 'none' });
C.zone('mv').feature('menuview', 1700, 240, 900, 300);

// ================= the finished file =================
const map = C.done(); map.zombieSpawns = { points: [[3600, 1000], [1800, 1000], [1800, 1960], [2900, 1700], [3400, 2500], [2100, 2600], [900, 1740], [1100, 3700], [3200, 3700], [3930, 2500], [560, 1100], [310, 3300]].map(([x, y], i) => ({ id: 'sp' + (i + 1), x, y })) };
for (const n of C.notes) console.log('note: ' + n);
if (A.includes('--check')) for (const n of C.check()) console.log('check: ' + n);
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(map)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('dayzero.json: nothing to do'); else if (A.includes('--dry')) console.log('dayzero.json: would change'); else { fs.writeFileSync(FILE, t); console.log('dayzero.json: written, ' + Object.keys(C.M).map(k => C.M[k].length + ' ' + k).join(', ')); } }
module.exports = { C, PLAN, CELLS };
