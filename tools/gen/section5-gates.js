// tools/gen/section5-gates.js — Pearly Gates (map 5, the Island's last: the final battle), the whole map file, written from the layout below (the owner, Dec 24, 2026: "we start the final battle by
// coming out of a long under ground road to find we are in a seemingly perfect neighborhood of bigger wealthy house with the outskirts on one side still having some being constructed … the
// neighborhood will feel weirdly empty like it is waiting for someone or group of people who have not arrived"). In the north the foot of the volcano with the mouth of the tunnel; an avenue down to the round
// plaza with a statue nobody has unveiled yet; a loop of lanes round it with seven big houses; the building site along the whole east side; in the south the white wall and the gates the place is named after.
//   node tools/build.js && node tools/gen/section5-gates.js [--check] [--plan out.png] [--dry]      writes src/maps/gates.json (a second run: "nothing to do")
//   then: node tools/build.js && node tools/check-map.js src/maps/gates.json
// The models and painters: src/js/world/s5-gates.js and its further parts.
'use strict';
const fs = require('fs'), path = require('path'), { city } = require('../lib/city-gen'), { Sheet, smooth } = require('../map-plan');
const FILE = path.join(__dirname, '../../src/maps/gates.json'), A = process.argv.slice(2), arg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const LAYERS = [['terrain', 'Terrain', 'tiles'], ['roads', 'Roads & paths', 'tiles'], ['ground', 'Ground detail'], ['buildings', 'Buildings'], ['walls', 'Walls & collision'], ['env', 'Environmental props'], ['interior', 'Interior props'], ['vehicles', 'Vehicles'], ['effects', 'Effects & lights'], ['spawns', 'Zombie spawns'], ['features', 'Special features']].map(([id, name, kind = 'objects']) => ({ id, name, kind }));
const TW = 128, TH_ = 108, W = TW * 32, H = TH_ * 32;
const C = city({
  id: 'builtin-gates', name: 'Pearly Gates', width: TW, height: TH_, ground: 'gtslawn', lighting: { time: 'paradise', amount: 0.6 }, layers: LAYERS, created: '2026-12-24T22:00:00.000Z', updated: '2026-12-24T22:00:00.000Z',
  description: 'A gated community on the far side of the volcano. Seven perfect houses, lawns nobody ever walked on, tables laid, sprinklers running, name plates that say RESERVED. One side is still a building site where every tool lies where it was dropped. It has been waiting for somebody, and it is not the SOLE SURVIVOR.',
  playerStart: { x: 2048, y: 660 }, zombieSpawns: { points: [] }
});
const SPAWN = [], { rnd } = C, R0 = Math.round;
let ORD = 0; const put = (kind, P, q = {}) => C.path(kind, P, { sharp: true, order: ++ORD, ...q });
const ground = (P, s, b = 'kerb', q = {}) => put('gtsground', P, { options: { s, b, ...(q.e ? { e: q.e } : {}) }, ...(q.id ? { id: q.id } : {}) }), box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const props = L => { for (const [k, x, y, q] of L) C.prop(k, x, y, q || {}); };
const circle = (x, y, r, n = 48, a0 = 0) => Array.from({ length: n + 1 }, (_, i) => [R0(x + Math.cos(a0 + i / n * 2 * Math.PI) * r), R0(y + Math.sin(a0 + i / n * 2 * Math.PI) * r)]);

// ================= where everything lies =================
const MID = [2048, 1850], RING = 520, LN = { n: 1330, s: 2370, w: 900, e: 3130 };   // the plaza's middle; the ring road; the loop of lanes round it
// where the mountain begins: nobody gets north of this line
const FOOT = [[-60, 500], [180, 512], [420, 486], [660, 500], [900, 520], [1150, 498], [1400, 510], [1640, 524], [1840, 540], [1930, 548], [2166, 548], [2260, 540], [2460, 520], [2700, 500], [2950, 516], [3200, 496], [3450, 512], [3700, 498], [3900, 516], [4156, 504]];
C.zone('hi'); put('lflmount', [[-60, -60], [W + 60, -60]].concat(FOOT.slice().reverse()), { id: 'mount' });

// ================= streets =================
C.zone('st');
const ST = { s: 'dark', walkColor: '#d6d0c2' };
C.street('ring', circle(MID[0], MID[1], RING, 48, 0), { w: 116, walk: 34, rank: 2, cl: 'none', ...ST });   // (it begins and ends in the east, where no street meets it)
C.street('ave', [[2048, 540], [2048, 900], [2048, MID[1] - RING]], { w: 124, walk: 36, rank: 1, cl: 'none', ...ST });
C.street('gate', [[2048, MID[1] + RING], [2048, 2900], [2048, H + 40]], { w: 124, walk: 36, rank: 1, cl: 'none', ...ST });
// the loop: west and east halves, their ends in the ring road's shoulders
const loop = (sx, x) => { const k = q => R0(2048 + sx * q), far = Math.abs(x - 2048), half = [[k(368), MID[1] - 368], [k(452), MID[1] - 452], [k(560), LN.n + 14], [k(690), LN.n], [k(far - 170), LN.n], [k(far - 50), LN.n + 50], [x, LN.n + 170]]; return half.concat([[x, 1850]], half.slice().reverse().map(p => [p[0], 2 * MID[1] - p[1]])); };
C.street('west', loop(-1, LN.w), { w: 116, walk: 34, rank: 3, cl: 'none', ...ST }); C.street('east', loop(1, LN.e), { w: 116, walk: 34, rank: 3, cl: 'none', ...ST });
C.meet('ave', 'end', 'ring'); C.meet('gate', 'start', 'ring'); C.meet('west', 'start', 'ring'); C.meet('west', 'end', 'ring'); C.meet('east', 'start', 'ring'); C.meet('east', 'end', 'ring');
// the plaza
C.zone('pz'); put('gtsplaza', [MID, [MID[0] + 400, MID[1]]], { id: 'plaza' });

// ================= the houses =================
// openings of a house: [room, side, at, width, style, colour]
const DOOR = '#7a2f2a';
C.building('h1', { style: 'siding', color: '#eceee8', inner: 'wall', rooms: { living: [180, 690, 240, 210, 'wood'], hall: [420, 690, 140, 420, 'hall'], dining: [180, 900, 240, 210, 'darkwood'], kitchen: [560, 690, 200, 210, 'kitchen'], garage: [560, 900, 200, 210, 'concrete'] },
  open: [['hall', 's', 70, 52, 'sdoor2', DOOR], ['hall', 'n', 70, 48, 'french'], ['living', 'e', 110, 56, 'hole'], ['dining', 'e', 110, 56, 'hole'], ['kitchen', 'w', 60, 48, 'hole'], ['garage', 'w', 60, 44, 'sdoor', '#e8e4da'], ['garage', 's', 100, 128, 'garage', '#f2efe6'], ['living', 'n', 70, 56, 'window'], ['living', 'n', 170, 56, 'window'], ['living', 'w', 100, 56, 'window'], ['dining', 'w', 100, 56, 'window'], ['dining', 's', 70, 56, 'window'], ['dining', 's', 170, 56, 'window'], ['kitchen', 'n', 100, 56, 'window'], ['kitchen', 'e', 100, 48, 'french']],
  roofs: [[180, 690, 580, 420, { v: 'manor', k: 'col', px: 313, pw: 150, pd: 56, pk: 'bal', dm: 3, ch: 2 }]] });
props([['gtscol', 427, 1158], ['gtscol', 477, 1158], ['gtscol', 503, 1158], ['gtscol', 553, 1158]]);
props([['gtspil', 1900, 1180], ['gtspil', 2196, 1180]]);
C.prop('sdeskx', 300, 760);
SPAWN.push([300, 1400], [3400, 1400], [600, 2900], [3300, 2900], [2048, 3200]);
// ================= the finished file =================
const map = C.done(); map.zombieSpawns = { points: SPAWN.map(([x, y], i) => ({ id: 'sp' + (i + 1), x, y })) };
if (arg('plan')) plan(path.resolve(arg('plan')), +(arg('scale') || .3));
for (const n of C.notes) console.log('note: ' + n);
if (A.includes('--check')) for (const n of C.check()) console.log('check: ' + n);
{ const { canonical } = require('../lib/map-publish'); let t = canonical(JSON.stringify(map)); for (let i = 0; i < 4; i++) { const n = canonical(t); if (n === t) break; t = n; } const old = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : ''; if (old === t) console.log('gates.json: nothing to do'); else if (A.includes('--dry')) console.log('gates.json: would change'); else { fs.writeFileSync(FILE, t); console.log('gates.json: written, ' + C.M.props.length + ' props, ' + C.M.walls.length + ' walls'); } }
function plan(out, k) {
  const S = new Sheet(W, H, k, '#5f9f4a'), G = { lawn: '#4fa446', rough: '#84964c', marble: '#ebe8e0', pavers: '#c2a684', flag: '#cfc5b2', setts: '#c9c0ae', gravel: '#c7baa0', earth: '#927253', concrete: '#b4b1a9', bed: '#4a3423', asphalt: '#46484e' };
  for (const p of C.M.paths.slice().sort((a, b) => (a.kind == 'lflmount' ? -1e3 : a.order || 0) - (b.kind == 'lflmount' ? -1e3 : b.order || 0))) { const cl = /ground|mount/.test(p.kind), P = p.sharp ? p.points : smooth(p.points, cl), o = p.options || {};
    if (p.kind == 'gtsground') S.poly(P, G[o.s] || '#ff00ff'); else if (p.kind == 'lflmount') S.poly(P, '#574a44'); else if (p.kind == 'gtsplaza') S.disc(p.points[0][0], p.points[0][1], Math.hypot(p.points[1][0] - p.points[0][0], p.points[1][1] - p.points[0][1]), '#ddd6c6'); else if (p.kind == 'road') S.line(P, p.width, '#46484e'); else if (p.kind == 'walk') S.line(P, p.width, '#d6d0c2'); else if (p.kind == 'oldpave') S.poly(P, '#46484e'); else S.line(P, p.width || 8, '#7a5a3a'); }
  for (const a of C.M.areas) if (a.kind == 'floor') S.rect(a.x, a.y, a.w, a.h, '#a08058'); else S.rect(a.x, a.y, a.w, a.h, '#6fb0c8', .5);
  for (const w of C.M.walls) S.rect(w.x, w.y, w.w, w.h, /door|french|hole|garage/.test(w.style) ? '#ffd070' : '#2a1a10');
  for (const p of C.M.props) S.disc(p.x, p.y, 8, '#c04040', .8); for (const v of C.M.vehicles) S.disc(v.x, v.y, 18, '#3050c0', .8); for (const [x, y] of SPAWN) S.disc(x, y, 14, '#ff2020');
  for (let x = 0; x < W; x += 500) S.text(x + 40, 20, String(x), 1, '#ffffff'); for (let y = 500; y < H; y += 500) S.text(50, y, String(y), 1, '#ffffff'); S.disc(2048, 660, 22, '#ffffff'); S.save(out); console.log('plan: ' + out);
}
module.exports = { C, FOOT };
