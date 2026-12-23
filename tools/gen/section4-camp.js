// tools/gen/section4-camp.js — the Campground for the 2.5D view (Section 4, Dec 23, 2026): what changes in src/maps/camp.json so that its houses, docks and pieces stand right
// (the pieces themselves: src/js/world/s4-camp.js, s4-camp-2.js, s4-camp-3.js). Edits by id (tools/lib/map-edit.js): running it again changes nothing.
//   node tools/gen/section4-camp.js [--dry] [--quiet]
//   then: node tools/map-normalise.js src/maps/camp.json && node tools/check-map.js src/maps/camp.json
'use strict';
const { mapEdit } = require('../lib/map-edit');
const A = process.argv.slice(2), M = mapEdit('camp.json', { dry: A.includes('--dry') }), d = M.d;
const hash = (a, b, c) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

// ---------------------------------------------------------------- the ground
// meadow, and needles where the conifers stand (the game's own view paints its ground itself, in soft fields: this is what the editor, the menu and a copy show)
const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
{
  const fir = d.props.filter(p => /^(spruce|pine|pine_g|fpine)$/.test(p.kind) && !/^p_cg/.test(p.id)), woods = d.paths.filter(p => p.kind === 'woods').map(p => p.points), rows = [];
  for (let j = 0; j < d.height; j++) {
    let r = ''; for (let i = 0; i < d.width; i++) {
      const x = i * 32 + 16, y = j * 32 + 16, n = fir.reduce((s, p) => s + Math.max(0, 1 - Math.hypot(p.x - x, p.y - y) / 120), 0);
      r += woods.some(P => inPoly(P, x, y)) || n > .95 ? 'B' : 'A';
    } rows.push(r);
  }
  d.ground = 'meadow_dark'; d.terrain = { legend: { A: 'meadow_dark', B: 'needles' }, rows };
}

// ---------------------------------------------------------------- roofs
// a plain shingle roof over every house (what the editor and a copy show; the game gives each its own: cgpRoofMake)
const roof = (id, x, y, w, h, c, p, s) => M.add('features', { id: 'f_' + id, kind: 'roof', x, y, w, h, options: { c, s: s || 'yellow', p } });
roof('lodge', 1454, 374, 712, 432, 'green', 42);
[['bear', 2454, 234], ['owl', 2754, 264], ['moose', 2454, 694], ['eagle', 2754, 674], ['fox', 2454, 994], ['wolf', 2754, 1024], ['health', 894, 214]].forEach(([n, x, y]) => roof(n, x, y, 232, 172, 'brown', 52));
roof('shower', 2414, 1294, 252, 172, 'grey', 36, 'white'); roof('boat', 755, 924, 182, 152, 'grey', 50, 'red'); roof('trade', 2034, 1894, 252, 172, 'red', 46);

// ---------------------------------------------------------------- the cabins
// Each has its door in one long wall (screen doors that fold back against it now, so the windows beside it moved a few steps) and got a second way out: a side door, away from its neighbour,
// with a step before it. What stood where the new door opens moved along the wall.
//   x, y its box; w the number of its first wall; S: its door looks south; out: the side of the new door
const CAB = [
  { n: 'bear', x: 2454, y: 234, w: 289, S: 1, out: 'w' }, { n: 'owl', x: 2754, y: 264, w: 327, S: 1, out: 'e' }, { n: 'moose', x: 2454, y: 694, w: 359, S: 0, out: 'w' },
  { n: 'eagle', x: 2754, y: 674, w: 396, S: 0, out: 'e' }, { n: 'fox', x: 2454, y: 994, w: 434, S: 1, out: 'w' }, { n: 'wolf', x: 2754, y: 1024, w: 466, S: 1, out: 'e' }, { n: 'health', x: 894, y: 214, w: 504, S: 1, out: 'e' }];
const LOG = '#6a4a2c';
for (const c of CAB) {
  const { x, y, w: n, S, out } = c, f = n + (S ? 5 : 0), W = i => 'w' + i;   // f: the first piece of the wall with the door
  M.set(W(f), { w: 18 }).set(W(f + 1), { x: x + 18, w: 46 }).set(W(f + 2), { x: x + 64, w: 28 }).set(W(f + 3), { style: 'sdoor2' }).set(W(f + 4), { x: x + 142, w: 26 }).set(W(f + 5), { x: x + 168, w: 46 }).set(W(f + 6), { x: x + 214, w: 18 });
  const s = n + 12 + (out === 'e' ? 3 : 0), sx = out === 'e' ? x + 220 : x, U = S ? [[12, 6], [18, 42], [60, 26], [86, 50], [136, 24]] : [[12, 24], [36, 50], [86, 26], [112, 42], [154, 6]];
  if (S) { M.set(W(s), { y: y + U[0][0], h: U[0][1] }).set(W(s + 1), { y: y + U[1][0], h: U[1][1] }).set(W(s + 2), { y: y + U[2][0], h: U[2][1] }); M.add('walls', { id: 'w_cg_' + c.n, x: sx, y: y + 86, w: 12, h: 50, style: 'sdoor2' }); M.add('walls', { id: 'w_cg_' + c.n + 'b', x: sx, y: y + 136, w: 12, h: 24, style: 'logs', color: LOG }); }
  else { M.set(W(s), { y: y + 12, h: 24 }); M.add('walls', { id: 'w_cg_' + c.n, x: sx, y: y + 36, w: 12, h: 50, style: 'sdoor2' }); M.add('walls', { id: 'w_cg_' + c.n + 'b', x: sx, y: y + 86, w: 12, h: 26, style: 'logs', color: LOG }); M.set(W(s + 1), { y: y + 112, h: 42 }).set(W(s + 2), { y: y + 154, h: 6 }); }
  M.add('areas', { id: 'a_cg_' + c.n, kind: 'steps', x: out === 'e' ? x + 232 : x - 22, y: y + (S ? 84 : 34), w: 22, h: 54, options: { dir: out === 'e' ? 'w' : 'e' } });
}
// the porches: a little deeper, a step before each, posts that people walk round
const POR = { bear: ['a323', 1], owl: ['a356', 1], moose: ['a393', 0], eagle: ['a430', 0], fox: ['a463', 1], wolf: ['a500', 1], health: ['a539', 1] };
const post = (id, x, y, v) => M.add('props', { id: 'p_cg_' + id, kind: 'logpost', x, y, var: v || 0 });
for (const c of CAB) {
  const [id, S] = POR[c.n], x = c.x + 70, y = S ? c.y + 172 : c.y - 40;
  M.set(id, { y, h: 40, options: { posts: 0 } }); M.add('areas', { id: 'a_cg_' + c.n + 's', kind: 'steps', x: c.x + 91, y: S ? y + 40 : y - 16, w: 52, h: 16, options: { dir: S ? 'n' : 's' } });
  post(c.n + '1', x + 5, S ? y + 35 : y + 7); post(c.n + '2', x + 87, S ? y + 35 : y + 7);
}
// inside: the foot locker by the new door and the lantern go to where nothing passes
M.set('p315', { x: 2543, y: 340 }).set('p322', { x: 2477, y: 383 }); M.set('p354', { x: 2897, y: 370 }); M.set('p385', { x: 2543, y: 780 }).set('p392', { x: 2668, y: 716 }); M.set('p423', { x: 2897, y: 760 });
M.set('p460', { x: 2543, y: 1100 }).set('p462', { x: 2477, y: 1143 }); M.set('p493', { x: 2897, y: 1130 });

// ---------------------------------------------------------------- the lodge
for (const i of ['w105', 'w114', 'w121', 'w128', 'w130', 'w133']) M.set(i, { style: 'sdoor2' });
// the porch along its front: deeper, open at both ends with steps there too, rails between its posts, two big posts under the gable
M.set('a212', { h: 56, options: { posts: 0 } }).set('a213', { y: 862, h: 28 });
M.add('areas', { id: 'a_cg_lpw', kind: 'steps', x: 1428, y: 812, w: 22, h: 46, options: { dir: 'e' } }).add('areas', { id: 'a_cg_lpe', kind: 'steps', x: 2170, y: 812, w: 22, h: 46, options: { dir: 'w' } });
[1456, 1570, 1684, 1756, 1892, 2028, 2164].forEach((x, i) => post('lp' + (i + 1), x, 858)); post('lg1', 1630, 884, .8); post('lg2', 1810, 884, .8);
M.add('paths', { id: 'l_cg_rail1', kind: 'woodfence', points: [[1456, 855], [1684, 855]], color: '#7a5636' }).add('paths', { id: 'l_cg_rail2', kind: 'woodfence', points: [[1756, 855], [2164, 855]], color: '#7a5636' });
M.set('l214', { points: [[1456, 876], [1570, 876], [1630, 888], [1810, 888], [1892, 876], [2028, 876], [2164, 876]], options: { h: 78, poles: 0 } });
M.set('p167', { x: 1500, y: 893 });                                      // KIDS ON BUS, WE STAYED: before the rail west of the steps, where neither flag nor notice board hides it
// steps before its two side doors
M.add('areas', { id: 'a_cg_lw', kind: 'steps', x: 1430, y: 558, w: 24, h: 64, options: { dir: 'e' } }).add('areas', { id: 'a_cg_le', kind: 'steps', x: 2166, y: 678, w: 24, h: 64, options: { dir: 'w' } });
// inside: the fireplace against the north wall (it stood in the room), its logs beside it; the kitchen's fridge and pantry against their walls
M.set('p145', { y: 402 }).set('p146', { x: 1602, y: 408 }).set('p152', { x: 2125, y: 536, rot: 90 }).set('p153', { x: 1922, y: 540, rot: 270 });
M.set('p253', { x: 1938, y: 268 });                                      // CAMP GARDEN stood behind the lodge: beside the garden's fence

// ---------------------------------------------------------------- the shower house, the boathouse, the trading post
M.set('w561', { style: 'sdoor2' }).set('w571', { h: 34 }).set('w572', { y: 1340, h: 50, style: 'sdoor2' }).set('w573', { y: 1390, h: 64 });   // a second door, east, to the trail
for (const i of ['w574', 'w575', 'w576']) M.set(i, { style: 'partition' });   // the stalls' walls: partitions on feet, not house walls
[2451, 2510, 2570, 2628].forEach((x, i) => M.add('props', { id: 'p_cg_sh' + (i + 1), kind: 'shstall', x, y: 1392, var: [.2, .7, .4, .9][i] }));   // a rail, a curtain and a shower in each
M.add('areas', { id: 'a_cg_shs', kind: 'steps', x: 2666, y: 1338, w: 20, h: 54, options: { dir: 'w' } });
M.set('p580', { x: 2644, y: 1212 });                                     // SHOWERS stood against the back of its house
M.set('w604', { style: 'sdoor2' }).set('w607', { style: 'sdoor2' });
// (the boathouse) the canoe on its horses, the kayaks on their rack along the walls, the way through free; the life jackets hang outside, on the beach side
M.set('p609', { x: 848, y: 957 }).set('p611', { x: 846, y: 1049 }).set('w600', { w: 33 }).set('w601', { x: 788, w: 46 }).set('w602', { x: 834, w: 103 }).set('p610', { x: 888, y: 1092 });
M.set('p614', { x: 1060, y: 958 });                                      // BOATHOUSE stood behind it: beside its land door
// (the trading post) its fixtures against the walls, a second door in the east, the counter's two sides both open
M.set('w728', { style: 'sdoor2' }).set('w731', { y: 1946, h: 50, style: 'sdoor2' }); M.set('p737', { y: 1920 }).set('p738', { y: 1920 }).set('p739', { y: 2014 }).set('p740', { x: 2058, y: 2047 }).set('p742', { x: 2263, y: 2025, rot: 90 }).set('p741', { x: 2061, y: 1919 });
{ const q = M.get('w730'); if (q && q.style === 'logs') M.set('w730', { y: 1906, h: 40 }); const e = M.get('w732'); if (e) M.set('w732', { y: 1996, h: 58 }); }
M.add('areas', { id: 'a_cg_tps', kind: 'steps', x: 2286, y: 1944, w: 20, h: 54, options: { dir: 'w' } });
M.set('a751', { x: 1994, y: 1936, w: 40, h: 88, options: { posts: 0 } }); post('tp1', 1999, 1943); post('tp2', 1999, 2019); M.set('p749', { x: 1956, y: 2066 });
// (the health lodge) the supplies against the north wall, the cabinet against the west one, the cart out of the new door's way
M.set('w506', { w: 10 }).set('w507', { x: 1000 }).set('w508', { x: 1046, w: 80 }); M.set('p529', { x: 1080, y: 244 }).set('p531', { x: 922, y: 352, rot: 270 }).set('p530', { x: 1094, y: 368 }).set('p538', { x: 913, y: 369 });

// ---------------------------------------------------------------- the waterfront
// The three docks ended in the lake. Two piers and a link between them close them into rings: out over the boathouse dock, along the swim dock, back to the beach at either end.
const pier = (id, x, y, w, h, c) => M.add('areas', { id: 'a_cg_' + id, kind: 'bridge', x, y, w, h, color: c || '#a8a49a' });
pier('pn1', 541, 1022, 46, 92, '#8a5f36'); pier('pn2', 506, 1070, 35, 44); pier('ps', 506, 1286, 262, 44);
M.set('l627', { points: [[456, 1080], [330, 1040], [170, 1070], [96, 1190], [120, 1310], [290, 1400], [456, 1322]] });   // the float line round the raft too
M.set('l628', { points: [[506, 1336], [610, 1396], [742, 1404]] }).set('l629', { points: [[590, 1106], [664, 1128], [748, 1128]] });
M.set('p637', { x: 792, y: 1362 }).set('p638', { x: 802, y: 1396 }).set('p635', { x: 828, y: 1494 }).set('p636', { x: 822, y: 1572 }).set('p639', { x: 656, y: 1586, rot: 340 }).set('p644', { x: 910, y: 1424 });   // the beach's boats a step apart
M.set('p617', { x: 650, y: 952 }).set('p618', { x: 664, y: 1052 }).set('p619', { x: 556, y: 974 }).set('p622', { x: 452, y: 1066 }).set('p623', { x: 482, y: 1336 });

// ---------------------------------------------------------------- the creek
// The health lodge's corner had one way in, the footbridge: a second one, two split logs over the creek below it, on a trail down to the boathouse
M.add('areas', { id: 'a_cg_logs', kind: 'bridge', x: 984, y: 656, w: 56, h: 112, color: '#7a5434' });
M.add('paths', { id: 'l_cg_health', kind: 'trail', points: [[1010, 424], [1080, 510], [1088, 590], [1034, 648], [1012, 690], [1012, 770], [1006, 860], [978, 1000], [938, 1084], [914, 1136], [880, 1210]], width: 30 });
M.set('p933', { x: 940, y: 812 }).set('p939', { x: 950, y: 878 }).set('p1166', { x: 1046, y: 1006 }).set('p942', { x: 1070, y: 912 });
M.set('p556', { x: 948, y: 632 });

// … and a third, stepping stones up by the health lodge, on a trail round the west of the mess hall, so that nobody is caught up there; the fallen tree that lay across it a few steps north
M.add('areas', { id: 'a_cg_stones', kind: 'bridge', x: 1232, y: 232, w: 116, h: 44, color: '#8a8578' });
// the footbridge: a rail of poles along either side (nobody walks through it), the planks 6 px wider each way to carry it; the way over stays 70 px wide
M.set('a1221', { y: 472, h: 82 });
M.add('paths', { id: 'l_cg_br1', kind: 'woodfence', points: [[1174, 475], [1306, 475]], color: '#7a5636' }).add('paths', { id: 'l_cg_br2', kind: 'woodfence', points: [[1174, 551], [1306, 551]], color: '#7a5636' });
M.add('paths', { id: 'l_cg_stones', kind: 'trail', points: [[1168, 262], [1232, 254], [1348, 254], [1398, 290], [1414, 400], [1402, 566]], width: 28 }); M.set('p1122', { x: 1456, y: 238 });

// ---------------------------------------------------------------- the green
M.set('p1231', { x: 2286, y: 917 }).set('p1180', { x: 2336, y: 1004 });  // the crafting bench a step off the trail, the wood pile from in front of it
M.set('p1126', { x: 992, y: 1052 }); M.set('p1213', { x: 2212, y: 846 });
// trees that grew in and against the crafts tent
M.set('p971', { x: 1580, y: 1424 }).set('p970', { x: 1196, y: 1330 }).set('p974', { x: 1204, y: 1424 }).set('p966', { x: 1330, y: 1236 }); M.set('p1129', { x: 1222, y: 1292 });

// ---------------------------------------------------------------- the amphitheater
// its benches stood in straight rows: in curved ones now, round the fire and the stage, with ways between them
{ const cx = 1620, cy = 1700, R = [[178, [40, 90, 140]], [246, [36, 72, 108, 144]], [314, [62, 90, 118]]], ids = ['p660', 'p661', 'p662', 'p663', 'p664', 'p665', 'p666', 'p667', 'p668', 'p669']; let i = 0;
  for (const [r, L] of R) for (const a of L) { const t = a * Math.PI / 180; M.set(ids[i++], { x: Math.round(cx + Math.cos(t) * r), y: Math.round(cy + Math.sin(t) * r), rot: a === 90 ? undefined : (a - 90 + 360) % 360 }); } }

// the ground steps down to the stage in low rises: a half-buried log behind every bench and between them (people walk over them)
{ const cx = 1620, cy = 1700; let k = 0; for (const [r, a0, a1] of [[212, 30, 150], [281, 20, 160]]) { const n = Math.round((a1 - a0) * Math.PI / 180 * r / 85), st = (a1 - a0) / n; for (let i = 0; i < n; i++) { const a = a0 + st * (i + .5), t = a * Math.PI / 180; M.add('props', { id: 'p_cg_st' + (++k), kind: 'logstep', x: Math.round(cx + Math.cos(t) * r), y: Math.round(cy + Math.sin(t) * r), rot: Math.round((a - 90 + 360) % 360) || undefined }); } } while (M.get('p_cg_st' + (++k))) M.rm('p_cg_st' + k); }
// the stage's back wall, solid now (it was painted on the ground); TALENT NIGHT hangs from it
M.add('props', { id: 'p_cg_stage', kind: 'stageback', x: 1620, y: 1610 }); M.set('p654', { x: 1620, y: 1599 }).set('p652', { x: 1650, y: 1668 });

// ---------------------------------------------------------------- the lodge's front, the range, the garden, the hammocks
M.add('props', { id: 'p_cg_bear', kind: 'carvbear', x: 1584, y: 876 });
M.add('props', { id: 'p_cg_quiv', kind: 'quivrack', x: 2938, y: 1558 });
// the garden had one gate, 60 px wide: its fence is down from there to the corner
M.set('l252', { points: [[1680, 324], [1546, 324], [1546, 186], [1874, 186], [1874, 324]] });
// a tree at each end of the hammocks
M.add('props', { id: 'p_cg_h1', kind: 'pine', x: 876, y: 636, var: .42 }).add('props', { id: 'p_cg_h2', kind: 'pine', x: 1020, y: 636, var: .7 }); M.add('props', { id: 'p_cg_h3', kind: 'pine', x: 1026, y: 2114, var: .3 }).add('props', { id: 'p_cg_h4', kind: 'pine', x: 1174, y: 2114, var: .6 }); M.set('p713', { y: 2110 });
// the mess hall's tables between their benches; the bunks along the near walls with their heads to the wall
M.set('p135', { y: 489 }).set('p140', { y: 599 });
for (const c of CAB) if (!c.S) for (const i of [0, 1, 2, 3]) M.set('p' + ({ moose: 381, eagle: 418 }[c.n] + i), { y: c.y + 96, rot: 180 });
M.set('p386', { y: 780 }).set('p422', { y: 760 });

// ---------------------------------------------------------------- signs that stood behind their houses, or in the way of a door or a trail now that they are solid
M.set('p394', { x: 2430, y: 612 }).set('p431', { x: 3024, y: 612 }); M.set('p324', { x: 2684, y: 456 }); M.set('p357', { x: 2984, y: 472 }); M.set('p464', { x: 2458, y: 1206 }); M.set('p501', { x: 2978, y: 1246 }); M.set('p540', { x: 1144, y: 436 }); M.set('p595', { x: 3014, y: 1580 });
// the washing lines hung across two cabins' doors: over the yard by the fire, and in the meadow south of the shower house
M.set('p549', { x: 2866, y: 572 }).set('p550', { x: 2536, y: 1540 });
// the archery range: nine trees and stones stood between the line and the targets; they frame it now
M.set('p976', { x: 3200, y: 1338 }).set('p977', { x: 3206, y: 1286 }).set('p983', { x: 2790, y: 1392 }).set('p984', { x: 3196, y: 1400 }).set('p992', { x: 2796, y: 1472 }).set('p994', { x: 3206, y: 1470 }).set('p993', { x: 3164, y: 1582 }).set('p1176', { x: 2800, y: 1330 }).set('p1183', { x: 3012, y: 1662 });

M.rm('l_cg_pick');
// ---------------------------------------------------------------- trees out of what they stood in or hid: the washing line before Owl cabin, a lantern, the line behind the showers, a bear box
M.set('p919', { x: 3084, y: 356 }).set('p960', { x: 1476, y: 1232 }).set('p991', { x: 2394, y: 1560 }).set('p1050', { x: 1228, y: 2446 });
M.set('p1216', { x: 1334, y: 568 }).set('p1215', { x: 1398, y: 600 }).set('p1212', { x: 1178, y: 1216 }).set('p1211', { x: 1428, y: 1172 }).set('p1210', { x: 1628, y: 1121 }).set('p906', { x: 1372, y: 322 });      // lantern posts out of the trails they light, a young pine off the new trail
M.set('p1146', { x: 1946, y: 186 }).set('p1136', { x: 1212, y: 1112 }).set('p1117', { x: 2252, y: 2384 }).set('p555', { x: 944, y: 584 }).set('p703', { x: 1404, y: 2252 });      // seats, a boulder and logs out from behind trees, a lantern off a bear box
M.set('p1233', { x: 2392, y: 2050 });                                                                                                      // the crafting bench stood right before the shop's new east door
M.set('p940', { x: 2404, y: 850 });                                                                                                       // a young pine over the other bench's sign
M.set('p925', { x: 2310, y: 728 }).set('p930', { x: 2328, y: 820 });                                                                              // two spruces that hid the kitchen's bins and its new side door
M.set('p903', { x: 3084, y: 232 }).set('p980', { x: 988, y: 1474 }).set('p1044', { x: 1092, y: 2384 });                                                                             // an oak out of Owl cabin's eaves, one off the lantern by the canoe racks, a birch off a bear box
M.set('p964', { x: 966, y: 1300 }).set('p1012', { x: 3088, y: 1802 }).set('p1022', { x: 2296, y: 2140 }).set('p1222', { x: 1382 });          // a birch before the shop's windows; the arrow clear of the lodge's wall
M.set('d284', { x: 1536, y: 1006 });                                      // a flashlight that shone over the mess hall's sign
M.set('p276', { x: 1936, y: 938 });                                      // the notice board off the trail, a step nearer the lodge
M.set('p625', { x: 892, y: 1254 }).set('p631', { x: 868, y: 1302 });      // the swimming rules and the cooler beside the lifeguard's chair, not behind it
M.save(A.includes('--quiet'));
