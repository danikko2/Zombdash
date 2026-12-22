// tools/gen/section2-forest.js — the Enchanted Forest in 2.5D (Section 2, Dec 22, 2026): what changes in src/maps/forest.json.
// (The drawing side, its models, log walls and lamps, is in src/js/world/s2-forest.js.) Edits by id (tools/lib/map-edit.js): a second run says "nothing to do".
//   node tools/gen/section2-forest.js [--dry] [--quiet]        then map-normalise.js and check-map.js, as usual
// What it does, block by block (each one looks whether it has been done):
//   1. five tiles more forest in the east (82 → 87 tiles): the camera could never get past the cabin, so its chimney leaned out of the picture
//   2. the woods' outlines: a second way out of each clearing (a footpath), wider mouths for the three narrow detours, the strip behind the cabin shut,
//      a bay by the wagon for the crafting bench; the trees on them moved into the woods beside them
//   3. the cabin and its things
//   4. what stands differently now that it has a height: the crafting bench's place, lamps with their arms over the trail, the pumpkins out of each other,
//      trees off the crash, the fallen oak and the wagon, mushrooms at the footpaths' mouths
// Worth copying for another map of woods: cutPath (a path through a closed outline makes two of it), replace and widen (an outline changed, or kept clear of a line), forest (the trees
//   on a grid, and where one may stand). When a second map needs them, move them to tools/lib: this file runs when it is loaded, so it can't be required.
'use strict';
const { mapEdit } = require('../lib/map-edit');
const A = process.argv.slice(2), M = mapEdit('forest.json', { dry: A.includes('--dry') }), d = M.d;
const TREES = new Set(['eoak', 'eoakv', 'epine']), r1 = v => Math.round(v * 10) / 10, rY = x => 1000 + 60 * Math.sin(x / 420) + 20 * Math.sin(x / 160 + 1);   // rY: the road's middle
const hsh = (a, b) => { let x = Math.imul(Math.round(a) * 73856093 ^ Math.round(b) * 19349663, 1274126177); x ^= x >>> 15; return ((x >>> 0) % 10000) / 10000; };

// ---------- geometry ----------
const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) != (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
// the nearest point of a line (closed: of an outline): [distance, x, y]
const nearest = (P, x, y, closed) => { let m = [1e9, 0, 0]; for (let i = closed ? 0 : 1; i < P.length; i++) { const a = P[(i || P.length) - 1], b = P[i], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1e-9, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)), qx = a[0] + dx * t, qy = a[1] + dy * t, e = Math.hypot(qx - x, qy - y); if (e < m[0]) m = [e, qx, qy]; } return m; };
// a curve through points (as the game draws a path), a point every step px
function curve(P, step) {
  const S = [], at = (p, q, r, s, t) => [0, 1].map(k => .5 * (2 * q[k] + (r[k] - p[k]) * t + (2 * p[k] - 5 * q[k] + 4 * r[k] - s[k]) * t * t + (3 * q[k] - p[k] - 3 * r[k] + s[k]) * t * t * t));
  for (let i = 0; i + 1 < P.length; i++) for (let k = 0; k < 24; k++) S.push(at(P[i - 1] || P[i], P[i], P[i + 1], P[i + 2] || P[i + 1], k / 24)); S.push(P[P.length - 1]);
  const R = [S[0]]; let acc = 0; for (let i = 1; i < S.length; i++) { const l = Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]); acc += l; if (acc >= step) { R.push(S[i]); acc = 0; } } R.push(S[S.length - 1]); return R;
}
const beside = (P, f) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, o = f(i, p); return [p[0] - dy / l * o, p[1] + dx / l * o]; });
// where an open line crosses an outline: [place along the outline, place along the line, point]
function crossings(R, L) {
  const out = []; for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length]; for (let j = 0; j + 1 < L.length; j++) { const c = L[j], e = L[j + 1], x1 = b[0] - a[0], y1 = b[1] - a[1], x2 = e[0] - c[0], y2 = e[1] - c[1], den = x1 * y2 - y1 * x2; if (Math.abs(den) < 1e-9) continue; const t = ((c[0] - a[0]) * y2 - (c[1] - a[1]) * x2) / den, u = ((c[0] - a[0]) * y1 - (c[1] - a[1]) * x1) / den; if (t >= 0 && t < 1 && u >= 0 && u < 1) out.push([i + t, j + u, [a[0] + x1 * t, a[1] + y1 * t]]); } }
  return out.sort((p, q) => p[1] - q[1]);
}
const arc = (R, a, b) => { const P = [], n = R.length; let i = Math.floor(a) + 1; const end = b > a ? b : b + n; for (; i < end; i++) P.push(R[i % n]); return P; };   // the outline's own corners from place a on to place b
const area = P => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; };
const tidy = P => { const Q = []; for (const p of P) { const q = Q[Q.length - 1]; if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 5) Q.push([Math.round(p[0]), Math.round(p[1])]); } return Q; };
// a path w wide along C through the woods `id` (C starts and ends outside them): the outline becomes two, the smaller one new (id2)
function cutPath(id, id2, C, w) {
  const o = M.get(id), R = o.points, S = curve(C, 14), wob = k => i => k * (w / 2 + (hsh(i * 7 + k * 3, id2.length * 31 + i) - .35) * 9), side = [-1, 1].map(k => { const L = beside(S, wob(k)), X = crossings(R, L); if (X.length < 2) throw new Error(id2 + ': the path does not go through ' + id); return { L, a: X[0], b: X[X.length - 1] }; });
  // round the outline: from the end of one side of the path to that of the other, whichever way does not go over the path's mouths
  const between = s => { const P = []; for (let i = Math.floor(s.a[1]) + 1; i <= Math.floor(s.b[1]); i++) P.push(s.L[i]); return P; }, n = R.length, on = (a, b, x) => { const e = b > a ? b : b + n, y = x > a ? x : x + n; return y < e; };
  const parts = side.map((s, k) => { const o_ = side[1 - k], fwd = !on(s.a[0], s.b[0], o_.a[0]) && !on(s.a[0], s.b[0], o_.b[0]), ring = fwd ? arc(R, s.a[0], s.b[0]).concat([s.b[2]], between(s).reverse(), [s.a[2]]) : arc(R, s.b[0], s.a[0]).concat([s.a[2]], between(s), [s.b[2]]); return tidy(ring); }).sort((p, q) => area(q) - area(p));
  M.set(id, { points: parts[0] }); M.add('paths', Object.assign({}, o, { id: id2, points: parts[1] })); return S;
}
// keep the outlines at least w/2 from the line C (between its places u0 and u1): their corners near it move straight away from it
function widen(ids, C, w, u0 = 0, u1 = 1) {
  const S = curve(C, 8), n = S.length, Q = S.slice(Math.floor(n * u0), Math.ceil(n * u1)); for (const id of ids) { const o = M.get(id), P = o.points.map(p => { const [e, x, y] = nearest(Q, p[0], p[1]); if (e >= w / 2 || e < 1) return p; const ends = Math.min(Math.hypot(x - Q[0][0], y - Q[0][1]), Math.hypot(x - Q[Q.length - 1][0], y - Q[Q.length - 1][1])); if (ends < 1) return p; return [Math.round(x + (p[0] - x) / e * w / 2), Math.round(y + (p[1] - y) / e * w / 2)]; }); M.set(id, { points: P }); }
}
// part of an outline (from the corner nearest a to the one nearest b, the short way round) replaced by other corners
function replace(id, a, b, Q) {
  const o = M.get(id), P = o.points, n = P.length, near = q => P.reduce((m, p, i) => { const e = Math.hypot(p[0] - q[0], p[1] - q[1]); return e < m[0] ? [e, i] : m; }, [1e9, 0])[1]; let i = near(a), j = near(b); const f = (j - i + n) % n; if (f > n - f) { [i, j] = [j, i]; Q = Q.slice().reverse(); }
  const keep = []; for (let k = j; ; k = (k + 1) % n) { keep.push(P[k]); if (k === i) break; } M.set(id, { points: keep.concat(Q) });
}

// ---------- 1. five tiles more forest in the east ----------
const OLDW = 2624, NEWW = 2784, DX = NEWW - OLDW;
if (d.width === 82) {
  d.width = NEWW / 32; d.terrain.rows = d.terrain.rows.map(r => r + r[r.length - 1].repeat(DX / 32));
  M.set('a337', { w: NEWW });                                                                            // the mist over the whole map
  const road = M.get('l5').points.slice(); for (let x = road[road.length - 1][0] + 32; x <= NEWW + 68; x += 32) road.push([x, r1(rY(x))]); M.set('l5', { points: road });
  // the woods north and south of the road: their edge goes on beside it, 67 to 80 px from its middle, as before
  const wav = (x, s) => (hsh(x, s) - .5) * 12, up = [], dn = []; for (let x = 2612; x <= NEWW + 40; x += 18) { up.push([x, Math.round(rY(x) - 72 + wav(x, 3))]); dn.push([x, Math.round(rY(x) + 82 + wav(x, 5))]); }
  const east = (id, edge) => { const P = M.get(id).points.map(p => p[0] >= 2660 ? [p[0] + DX, p[1]] : p); return [P, edge]; };
  { const [P] = east('l1'), i = P.findIndex(p => p[0] < 2612 && p[1] > 880 && p[1] < 930); let j = i; while (P[(j - 1 + P.length) % P.length][0] >= 2600 && P[(j - 1 + P.length) % P.length][1] > 890) j = (j - 1 + P.length) % P.length; const Q = P.filter((p, k) => !(p[0] >= 2600 && p[1] > 880)), at = Q.findIndex(p => p[0] < 2612 && p[1] > 880 && p[1] < 930); Q.splice(at, 0, [NEWW + 44, up[up.length - 1][1]], ...up.slice().reverse()); M.set('l1', { points: Q }); }
  { const [P] = east('l4'), Q = P.filter(p => !(p[0] >= 2600 && p[1] > 1000 && p[1] < 1080)), at = Q.reduce((m, p, k) => p[1] < 1080 && p[0] > Q[m][0] && p[0] < 2612 ? k : m, 0); Q.splice(at + 1, 0, ...dn, [NEWW + 44, dn[dn.length - 1][1]]); M.set('l4', { points: Q }); }
}

// the trees of the map on a grid, and what the woods' outlines leave them: whoever moves one asks these
function forest() {
  const RINGS = d.paths.filter(p => p.kind === 'woods').map(p => p.points), T = d.props.filter(o => TREES.has(o.kind)), rad = o => { const i = Math.round((o.var || 0) * 100); return o.kind === 'epine' ? 14 + Math.floor(i / 3) % 6 : 18 + Math.floor(i / 3) % 10; };
  const CELL = 40, G = new Map(), key = (x, y) => Math.floor(x / CELL) + ',' + Math.floor(y / CELL), put = o => { const k = key(o.x, o.y); if (!G.has(k)) G.set(k, new Set()); G.get(k).add(o); }, out = o => G.get(key(o.x, o.y)).delete(o);
  const near = (x, y, me) => { let m = 1e9; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const o of G.get(key(x + i * CELL, y + j * CELL)) || []) if (o !== me) m = Math.min(m, Math.hypot(o.x - x, o.y - y)); return m; };
  // how much room an outline leaves a tree: 0 = outside. A crown reaches up the screen from its foot, so a tree south of a way keeps further off
  const room = (x, y) => { const R = RINGS.find(P => inside(P, x, y)); if (!R) return [0, 0]; const [e, qx, qy] = nearest(R, x, y, true); return [e, qy < y - e * .7 ? 1 : 0]; }, okAt = (x, y, r) => { const [e, s] = room(x, y); return e >= (s ? 12 + r * .7 : 15); };
  T.forEach(put); return { T, put, out, near, room, okAt, rad };
}

// ---------- 2. the woods' outlines ----------
const MUSH = [['p303', 90, 356], ['p304', 180, 388], ['p294', 214, 1668], ['p295', 2178, 176], ['p298', 1722, 748], ['p308', 1138, 1458], ['p309', 1314, 1467], ['p296', 1092, 1664], ['p297', 1814, 902],
  ['p314', 2568, 1756], ['p317', 2446, 1684], ['p316', 2288, 1836], ['p299', 1850, 742]];
// the second ways out: [the woods it goes through, the new part's id, the footpath's id, how wide the woods open, its points from the clearing to the trail or the road]
const WAYS = [
  ['l1', 'lw1', 'lf1', 104, [[146, 340], [126, 400], [110, 480], [122, 570], [176, 640], [276, 692]]],            // the ruins, south to the trail's west side
  ['l4', 'lw2', 'lf2', 104, [[186, 1690], [160, 1640], [140, 1572], [150, 1480], [196, 1400], [280, 1350]]],       // the little graveyard, north to the trail
  ['l2', 'lw3', 'lf3', 104, [[1784, 716], [1782, 770], [1776, 830], [1764, 916]]],                                 // the stone circle, south to the road
  ['l3', 'lw4', 'lf4', 104, [[1184, 1446], [1166, 1500], [1148, 1566], [1136, 1676]]],                              // the pumpkin patch, south to the trail
  ['l4', 'lw5', 'lf5', 104, [[2438, 1722], [2454, 1664], [2510, 1594], [2592, 1492], [2632, 1350], [2620, 1210], [2632, 1110], [2650, 1000]]],  // the campsite, north to the road's east end (which would be a dead end too)
  ['l1', 'lw6', 'lf6', 104, [[2206, 214], [2150, 214], [2094, 230], [2046, 270], [2010, 342]]]                     // the cabin's back door, west to the trail
];
if (!M.get('lf1')) {
  // the narrow mouths (80 px and less for a crowd) of three detours: the woods stand back from them
  widen(['l1'], M.get('l10').points, 150); widen(['l3'], M.get('l11').points, 150); widen(['l4'], M.get('l13').points, 150);
  // behind the cabin: a strip nobody could see into, shut in between its east wall and the map's edge: woods up to the wall. And bushes under the lit window: a corner behind the sign with no way out
  replace('l1', [2574, 373], [2585, 84], [[2566, 373], [2526, 375], [2488, 369], [2477, 353], [2481, 336], [2498, 329], [2560, 327], [2560, 90]]);
  // a bay off the road by the wagon, for the crafting bench
  replace('l2', [1100, 975], [1262, 955], [[1101, 946], [1108, 918], [1128, 902], [1165, 897], [1205, 897], [1240, 902], [1257, 920], [1262, 944]]);
  for (const [w, w2, f, wide, P] of WAYS) { cutPath(w, w2, P, wide); M.add('paths', { id: f, kind: 'trail', width: 70, color: '#574a38', order: -12, points: P }); }

  // the trees: whoever stands on a path or too near an edge moves into the woods beside it, or to the new woods in the east
  const { T, put, out, near, room, okAt, rad } = forest(); let moved = 0; const lost = [];
  for (const o of T) { const r = rad(o), [e] = room(o.x, o.y); if (e >= 14) continue; let best = null; for (let k = 0; k < 220 && !best; k++) { const a = k * 2.399, q = 5 + Math.sqrt(k) * 6.4, x = Math.round(o.x + Math.cos(a) * q), y = Math.round(o.y + Math.sin(a) * q); if (okAt(x, y, r) && near(x, y, o) >= 22) best = [x, y]; } if (best) { out(o); M.set(o.id, { x: best[0], y: best[1] }); put(o); moved++; } else { out(o); lost.push(o); } }
  // the new woods in the east: first the trees that found no place, then more of the same, thick as the rest
  let n = 0, added = 0; const spots = []; for (let k = 0; k < 9000 && spots.length < 400; k++) { const x = Math.round(2584 + hsh(k, 11) * (NEWW - 2 - 2584)), y = Math.round(4 + hsh(k, 12) * (d.height * 32 - 6)), kd = hsh(k, 13), kind = kd < .6 ? 'eoak' : kd < .78 ? 'eoakv' : 'epine', v = kind === 'epine' ? Math.floor(hsh(k, 14) * 18) : Math.floor(hsh(k, 14) * 30), q = { kind, var: v / 100 }; if (y > 40 && y < 340 && x < 2620) continue; if (!okAt(x, y, rad(q)) || near(x, y) < 27) continue; const o = lost[n]; if (o) { n++; M.set(o.id, { x, y }); put(o); continue; } const t = { id: 'pe' + (k.toString(36)), kind, x, y, var: v / 100, solid: false }; M.add('props', t); spots.push(t); put(t); added++; }
  for (const o of lost.slice(n)) M.rm(o.id);
  console.log('trees: ' + moved + ' moved into the woods beside, ' + n + ' to the new woods in the east, ' + added + ' new ones there, ' + Math.max(0, lost.length - n) + ' taken out');
}
// ---------- 3. the cabin ----------
M.add('features', { id: 'fcab', kind: 'roof', x: 2244, y: 86, w: 322, h: 236, options: { v: 'hip', c: 'brown', s: 'cream', p: 50 } });      // the roof over its outer walls: lifts for a player, its walls inside are indoor walls
M.set('w28', { style: 'sdoor' }).set('w33', { style: 'sdoor' });                                                                        // plank doors in both doorways, folded back against the wall outside
M.set('p50', { x: 2536, y: 250, rot: 90 });                                                                                             // the hearth showed its back to the room; its chimney is outside behind it
M.set('p48', { x: 2584, y: 262 }).set('x49', { x: 2584, y: 250 });
// against their walls, not touching them: what touches a wall is neither behind it nor before it, and the floor candlestick was drawn over the outside of the front wall
M.set('p61', { y: 112 }).set('p60', { y: 111 }).set('p62', { x: 2374, y: 116 }).set('p63', { x: 2270, y: 301 }).set('p64', { y: 157 }).set('p72', { x: 2544, y: 297, rot: 90 }).set('p70', { x: 2492, y: 110 });
M.set('x95', { y: 685 });                                                                                                               // (the kettle's steam: drawn over its rim)
// ---------- 4. what stands differently now that it has a height ----------
if (!M.get('cb1')) {
  M.add('props', { id: 'cb1', kind: 'craftbench', x: 1184, y: 930 });                                      // the crafting bench in its bay, a short walk west of the start (without one the game set it down in the middle of the road)
  M.set('p66', { x: 2293, y: 281 }).set('p67', { x: 2310, y: 284 });                                       // the two candles on the table, not beside it
  M.set('a47', { h: 16 }).set('p75', { x: 2349, y: 350 }).set('p77', { x: 2371, y: 347 });                 // the porch steps; the two pumpkins by them stood in each other
  M.set('p165', { x: 2350, y: 1828 });                                                                      // a log by the fire that lay half under the back of the tent
  M.set('p157', { x: 348, y: 1764 });                                                                       // a lantern in the middle of the way into the graveyard
  M.set('x155', { y: 1874 }).set('x335', { x: 212, y: 520 }).set('p219', { y: 1858 });                     // the hands in front of their stone; an owl's oak (a footpath runs where it sat); a rock that shut in three steps of the bank
  // the car that hit a tree: the oak's crown lay over its hood; the crash, the fallen oak, the wagon and the cabin's sign: no trunk in them, no crown before them. The last two: close behind
  // the cabin, where its walls and its roof hid the trees, and each one was cut at every wall in every frame (a third of the time of the whole picture)
  M.set('p185', { x: 2007, y: 850 });
  const CLEAR = [[548, 786, 704, 1004], [893, 840, 1070, 1000], [1948, 853, 2064, 945], [2030, 1030, 2275, 1084], [2412, 318, 2592, 448], [1078, 862, 1260, 975], [2084, 1640, 2190, 1744], [2212, 0, 2640, 90], [2556, 84, 2654, 348]], clear = (x, y) => !CLEAR.some(c => x > c[0] && x < c[2] && y > c[1] && y < c[3]);
  { const { T, put, out, near, okAt, rad } = forest(); let n = 0; for (const o of T) { if (clear(o.x, o.y) || o.id === 'p185') continue; const r = rad(o); let best = null; for (let k = 0; k < 4000 && !best; k++) { const a = k * 2.399, q = 5 + Math.sqrt(k) * 6, x = Math.round(o.x + Math.cos(a) * q), y = Math.round(o.y + Math.sin(a) * q); if (x > 4 && y > 20 && x < d.width * 32 - 2 && y < d.height * 32 - 2 && clear(x, y) && okAt(x, y, r) && near(x, y, o) >= 20) best = [x, y]; } if (!best) { console.log('no place for ' + o.id); continue; } out(o); M.set(o.id, { x: best[0], y: best[1] }); put(o); n++; } console.log(n + ' trees off the crash, the fallen oak, the wagon, the sign, a lamp that lies on the trail and the back of the cabin'); }
  // the last row: the forest ended a crown's height above the map's south edge, in a strip of bare ground
  { const { put, near, okAt, rad } = forest(); let n = 0; for (let k = 0; k < 260; k++) { const x = Math.round(8 + hsh(k, 31) * (NEWW - 16)), y = Math.round(d.height * 32 - 3 - hsh(k, 32) * 9), kd = hsh(k, 33), kind = kd < .45 ? 'eoak' : kd < .6 ? 'eoakv' : 'epine', v = Math.floor(hsh(k, 34) * (kind === 'epine' ? 18 : 30)), q = { id: 'pf' + k.toString(36), kind, x, y, var: v / 100, solid: false }; if (!okAt(x, y, rad(q)) || near(x, y) < 24) continue; M.add('props', q); put(q); n++; } console.log(n + ' trees along the south edge'); }
  // every lantern post holds its arm out over the way it stands by
  { const L = ['l6', 'l7', 'l8', 'l9', 'l10', 'l11', 'l12', 'l13'].map(id => curve(M.get(id).points, 10)); for (const o of d.props.filter(o => /^lampostd?$/.test(o.kind))) { let m = [1e9]; for (const P of L) { const q = nearest(P, o.x, o.y); if (q[0] < m[0]) m = q; } const a = Math.atan2(m[2] - o.y, m[1] - o.x) * 180 / Math.PI, r = [0, 45, 135, 180, 225, 315].reduce((b, k) => { const e = Math.abs(((a - k) % 360 + 540) % 360 - 180); return e < b[0] ? [e, k] : b; }, [1e9, 0])[1]; if (r) M.set(o.id, { rot: r }); } }
  // the pumpkin patch: they stood in each other and in the crate. The same pumpkins in heaps that touch, with room to walk between the heaps
  for (const [id, x, y] of [['p126', 1160, 1395], ['p124', 1183, 1394], ['p133', 1171, 1374], ['p125', 1193, 1372], ['p123', 1296, 1330], ['p136', 1321, 1335], ['p137', 1285, 1352], ['p128', 1309, 1354], ['p131', 1332, 1356], ['p134', 1298, 1376], ['p121', 1322, 1378],
    ['p130', 1243, 1452], ['p129', 1259, 1438], ['p122', 1283, 1447], ['p132', 1401, 1438], ['p135', 1344, 1458], ['p127', 1367, 1459]]) M.set(id, { x, y });
  // the three lights stood on the grass: each burns in a pumpkin now
  for (const [x, p] of [['x140', 'p133'], ['x141', 'p121'], ['x142', 'p130']]) { const o = M.get(p); M.set(x, { x: o.x, y: o.y }); }
  // glowing mushrooms by the mouths of the footpaths: the four behind the cabin that nobody could see, those that stood in the middle of a path, and those that grew inside a tent, a stone or a pumpkin
  for (const [id, x, y] of MUSH) M.set(id, { x, y });
}
M.save(A.includes('--quiet'));
