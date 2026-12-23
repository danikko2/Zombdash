// tools/gen/section3-park.js — City Park in 2.5D (Section 3, Dec 22, 2026): what changes in src/maps/park.json.
// (The drawing side, its models, fences, ponds and the skate bowl, is in src/js/world/s3-park.js.) Edits by id (tools/lib/map-edit.js): a second run says "nothing to do".
//   node tools/gen/section3-park.js [--dry] [--quiet]        then map-normalise.js and check-map.js, as usual
// The owner (Dec 22): "make sure that nothing looks too jumbled … the character and the zombies, even in big hordes, can run around everywhere … the roads need to work for the boss".
// So the park grows from 108×80 to 128×96 tiles and everything in it is spread out, at least 90 px between solid things, 110 px or more in every gate:
//   1. the size, the ground, the lawns          2. the roads (160 px wide, corners of 190 px) and the truck's road graph, crossings, trails
//   3. the north lot                            4. the food court                  5. the plaza and the restrooms
//   6. the playground                           7. the basketball court            8. the picnic grove
//   9. the ponds with boardwalks right across   10. the gazebo                     11. the left-in-a-hurry corner
//  12. the skate park                           13. the dog park                   14. the tennis court          15. the second lot
//  16. spawn points, crafting benches, the menu's view                       17. trees in clumps, bushes, flowers
// Numbers below are map points. Nothing solid stands within 45 px of a road's edge: the boss's truck mounts the kerb there when it turns round.
'use strict';
const { mapEdit } = require('../lib/map-edit');
const A = process.argv.slice(2), M = mapEdit('park.json', { dry: A.includes('--dry') }), d = M.d;
const W = 128, H = 96, PW = W * 32, PH = H * 32;
const at = (id, x, y, more) => M.set(id, Object.assign({ x, y }, more || {}));
const box = (id, x, y, w, h, more) => M.set(id, Object.assign({ x, y, w, h }, more || {}));
const line = (id, points, more) => M.set(id, Object.assign({ points }, more || {}));
const put = (list, id, v) => M.get(id) ? M.set(id, v) : M.add(list, Object.assign({ id }, v));              // new things: added once, from then on only set
const r0 = Math.round, ell = (cx, cy, rx, ry, n, wob) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, k = wob ? wob(a) : 1; return [r0(cx + Math.cos(a) * rx * k), r0(cy + Math.sin(a) * ry * k)]; });
const closed = P => P.concat([P[0]]);

// ---------- 1. the size, the ground, the lawns ----------
// grass everywhere; blue rubber in the playground, red under its big climbers
const PG = { x0: 2144, y0: 512, x1: 3200, y1: 1216 };                                              // the playground's fence
{
  const red = (x, y) => (x >= 2400 && x < 2912 && y >= 576 && y < 736) || (x >= 2240 && x < 2464 && y >= 768 && y < 928) || (x >= 2976 && x < 3136 && y >= 576 && y < 704);
  const rows = Array.from({ length: H }, (_, r) => Array.from({ length: W }, (_, c) => { const x = c * 32 + 16, y = r * 32 + 16; return x > PG.x0 && x < PG.x1 && y > PG.y0 && y < PG.y1 ? (red(x, y) ? 'C' : 'B') : 'A'; }).join(''));
  if (d.width !== W || d.height !== H || JSON.stringify(d.terrain.rows) !== JSON.stringify(rows)) { d.width = W; d.height = H; d.terrain.rows = rows; M.set('a1', { w: PW - 1 }); }
}
box('a1', 0, 0, PW, 170);
box('a2', 400, 940, 1150, 330); box('a3', 400, 1450, 1080, 710); box('a4', 1650, 2340, 440, PH - 2340); box('a5', 3880, 200, 216, PH - 200); box('a6', 0, 200, 216, PH - 200); box('a337', 264, 2472, 1142, 328);

// ---------- 2. the roads ----------
const RW = 160, RR = 190, X0 = 310, X1 = 3786, Y0 = 354, Y1 = 2250, YC = 1360, XS = 1560;
const arc = (cx, cy, a0, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + 90 * i / n) * Math.PI / 180; return [r0(cx + RR * Math.cos(a)), r0(cy + RR * Math.sin(a))]; });
const corners = n => [arc(X1 - RR, Y0 + RR, -90, n), arc(X1 - RR, Y1 - RR, 0, n), arc(X0 + RR, Y1 - RR, 90, n), arc(X0 + RR, Y0 + RR, 180, n)];
{ const [ne, se, sw, nw] = corners(8); line('l7', [[XS, Y0], ...ne, ...se, ...sw, ...nw, [XS, Y0]], { width: RW }); }
line('l8', [[0, YC], [PW, YC]], { width: RW }); line('l9', [[XS, Y1], [XS, PH]], { width: RW });
box('a10', X0 - 80, YC - 80, 160, 160); box('a11', X1 - 80, YC - 80, 160, 160); box('a12', XS - 80, Y1 - 80, 160, 160);
// the truck's road graph: the loop with its corners, the cross drive, the south road; its ends stay well inside the map
{
  const [ne, se, sw, nw] = corners(4), N = [], E = [], add = p => N.push(p) - 1, chain = L => { const I = L.map(p => typeof p == 'number' ? p : add(p)); for (let i = 1; i < I.length; i++) E.push([I[i - 1], I[i]]); return I; };
  const w = add([X0, YC]), e = add([X1, YC]), s = add([XS, Y1]), n0 = add([XS, Y0]);
  chain([n0, [2670, Y0], ...ne, [X1, 960], e, [X1, 1720], ...se, [2670, Y1], s, [1040, Y1], ...sw, [X0, 1720], w, [X0, 960], ...nw, [1040, Y0], n0]);
  chain([[110, YC], w, [830, YC], [1560, YC], [2300, YC], [3040, YC], e, [PW - 110, YC]]); chain([s, [XS, PH - 110]]);
  M.set('froads', { nodes: N, edges: E });
}
// crossings: the trails over the roads
const zb = (id, x, y, ns) => ns ? box(id, x - 32, y - 76, 64, 152) : box(id, x - 76, y - 32, 152, 64), znew = (id, x, y, ns) => { put('areas', id, { kind: 'zebra' }); zb(id, x, y, ns); };
zb('a35', 118, YC, 1); zb('a36', 760, YC, 1); zb('a37', 1650, YC, 1); zb('a38', 1966, YC, 1); zb('a39', 2620, YC, 1); zb('a40', 3976, YC, 1); zb('a41', 760, Y1, 1); zb('a42', XS, 2620, 0);
znew('p3z1', 3470, YC, 1); znew('p3z2', 2050, Y1, 1); znew('p3z3', 3166, Y1, 1); znew('p3z4', X0, 975, 0);
// trails: round the whole park, round each pond, and from everywhere to everywhere (an end at paving, a court or rubber lies exactly at its edge: it is cut straight there)
const TW = 40, trail = (id, P) => put('paths', id, { kind: 'gravelpath', points: P, width: TW });
const S = { x: 800, y: 1800, rx: 345, ry: 268 }, B = { x: 1990, y: 1800, rx: 465, ry: 298 }, GZ = { x: 1340, y: 1800 };   // the rings round the small and the big pond, the gazebo
trail('l26', [[230, 252], [700, 230], [1200, 238], [1700, 228], [2200, 238], [2700, 228], [3200, 238], [3700, 230], [3880, 252]]);
trail('l28', [[122, PH - 20], [128, 2860], [110, 2500], [124, 2100], [108, 1700], [118, 1360], [108, 1000], [122, 640], [126, 420], [152, 312], [230, 252]]);
trail('l27', [[3880, 252], [3950, 312], [3978, 420], [3968, 800], [3984, 1200], [3976, 1360], [3986, 1700], [3968, 2100], [3984, 2500], [3974, 2860], [3980, PH - 20]]);
trail('l13', closed(ell(S.x, S.y, S.rx, S.ry, 24))); trail('l14', closed(ell(B.x, B.y, B.rx, B.ry, 28)));
trail('l19', [[760, 1442], [764, 1490], [790, 1535]]);                                             // cross drive to the small pond
trail('l22', [[455, 1800], [420, 1806], [392, 1806]]);                                            // the small pond to the west road
trail('l16', [[1145, 1800], [1190, 1806], [1236, 1802]]); trail('l17', [[1444, 1802], [1490, 1806], [1525, 1800]]);   // through the gazebo
trail('l15', [[1650, 1442], [1636, 1500], [1540, 1590], [1420, 1650], [1350, 1696]]);             // cross drive to the gazebo
trail('l18', [[1340, 1906], [1350, 1990], [1410, 2080], [1468, 2160]]);                           // the gazebo to the south junction
trail('l20', [[1966, 1442], [1966, 1480], [1980, 1504]]);                                         // the plaza's crossing to the big pond
trail('l21', [[2455, 1800], [2560, 1812], [2680, 1802], [2726, 1802]]); trail('l31', [[2620, 1442], [2600, 1540], [2500, 1640], [2430, 1700]]);   // the big pond to the skate park, and to the playground's crossing
trail('l29', [[760, 2064], [764, 2110], [760, 2170]]); trail('p3t1', [[760, 2320], [760, 2404]]);  // the small pond to the dog park
trail('l30', [[1412, 2620], [1450, 2624], [1480, 2620]]); trail('l32', [[1640, 2620], [1740, 2600], [1900, 2612], [2030, 2596], [2090, 2606], [2126, 2606]]);   // the dog park to the south road, on to the tennis court
trail('p3t2', [[2050, 2098], [2050, 2170]]); trail('p3t3', [[2050, 2330], [2046, 2420], [2030, 2596]]);   // the big pond over the south road to the tennis court
trail('l33', [[3396, 1080], [3398, 1116], [3436, 1190], [3468, 1240], [3470, 1290]]); trail('l34', [[3470, 1430], [3470, 1476]]);            // the basketball court to the skate park
trail('p3t4', [[3166, 2129], [3166, 2180]]);                                                      // the skate park to the second lot
trail('l23', [[380, 975], [560, 968], [760, 980], [1000, 966], [1250, 980], [1450, 968], [1520, 976], [1560, 976]]);   // the grove: the west road to the plaza
trail('l24', [[760, 980], [742, 1100], [760, 1280]]);                                             // the grove to the small pond's crossing
trail('p3t5', [[108, 1000], [170, 982], [232, 975]]); trail('l25', [[2468, 424], [2468, 512]]);                                                          // the north road to the playground's gate
trail('p3t6', [[2628, 1216], [2626, 1250], [2620, 1290]]); trail('p3t7', [[1650, 1240], [1650, 1290]]); trail('p3t8', [[1966, 1240], [1966, 1290]]);   // the playground's south gate and the plaza to their crossings

// ---------- 3. the north lot: eight stalls a side, a wide aisle, open to the road, the food court and the grove ----------
box('a43', 430, 482, 464, 418); box('a44', 386, 612, 48, 160); box('a45', 438, 488, 448, 112, { options: { rows: '1', sw: 56 } }); box('a46', 438, 782, 448, 112, { options: { rows: '1', sw: 56 } });
const st = i => 466 + 56 * i, jit = (i, k) => ((i * 37 + k * 17) % 7) - 3;
[['v47', 1], ['v48', 2], ['v49', 3], ['v50', 4], ['v51', 5], ['v52', 6], ['v53', 7]].forEach(([id, i]) => at(id, st(i), 546 + jit(i, 1)));
[['v54', 0], ['v55', 1], ['v56', 4], ['v57', 5], ['v58', 6], ['v59', 7]].forEach(([id, i]) => at(id, st(i), 836 + jit(i, 2)));
at('v63', 846, 660, { rot: 205 }); at('x64', 846, 660); at('p65', 800, 746, { rot: -14 }); at('p66', 700, 708, { rot: 15 });
at('p60', 456, 924); at('p61', 896, 790); at('p62', 790, 926);

// ---------- 4. the food court: three trucks along the north with room between them, tables in two rows, lights strung round it ----------
box('a67', 930, 482, 630, 440);
at('v68', 1005, 532, { rot: 0 }); at('v70', 1240, 532, { rot: 0 }); at('v72', 1475, 532, { rot: 0 });
at('p69', 966, 586); at('p71', 1190, 584); at('p73', 1425, 584);                                   // each menu board under its truck's window
at('p74', 901, 556, { rot: 90 }); line('l75', [[904, 602], [918, 616], [940, 604], [946, 560]]);
at('p76', 1050, 712); at('p77', 1240, 712); at('p78', 1430, 712); at('p79', 1050, 866); at('p80', 1430, 866); at('p81', 1240, 878);
at('p83', 1016, 712); at('p84', 1086, 700); at('p85', 1206, 704); at('p86', 1276, 712); at('p87', 1396, 712); at('p88', 1466, 700); at('p89', 1016, 858); at('p90', 1086, 866); at('p91', 1396, 866); at('p92', 1468, 850);
at('p97', 1526, 584); at('p180', 1562, 556);
line('l93', [[938, 598], [1568, 664], [1568, 914], [1240, 916], [938, 914], [938, 598]], { solid: true, options: { h: 50, poles: 1 } });
at('p94', 1546, 912); at('p95', 1262, 914); at('p96', 960, 912);
at('x112', 1240, 790); at('x113', 1146, 640);
at('d98', 1120, 640); at('d99', 1335, 650); at('d100', 1500, 780); at('d101', 1146, 800); at('d102', 1336, 900); at('d103', 1000, 640); at('d104', 1120, 900); at('d105', 1336, 780); at('d106', 980, 780); at('d107', 1300, 640); at('d108', 1146, 740); at('d109', 1520, 700); at('d110', 1520, 830); at('d111', 1340, 830);

// ---------- 5. the plaza: the fountain and its ring, the founder, the restrooms with two ways out of each room ----------
const PZ = { x: 1820, y: 978, w: 480 };
box('a142', 1560, 482, 584, 758); box('a143', PZ.x - PZ.w / 2, PZ.y - PZ.w / 2, PZ.w, PZ.w);
at('p161', PZ.x, PZ.y + 26); at('x162', PZ.x, PZ.y + 4);
// benches in front of the raised beds, facing the fountain; lamps and bins behind the beds
at('p165', 1690, 848, { rot: -45 }); at('p166', 1950, 848, { rot: 45 }); at('p167', 1690, 1108, { rot: -135 }); at('p168', 1950, 1108, { rot: 135 });
at('p171', 1644, 802); at('p172', 1996, 802); at('p173', 1644, 1158); at('p174', 1996, 1158);
at('p184', 1978, 786); at('p185', 2014, 1172); at('p186', 1626, 1172);
at('p177', 2002, 612); at('p175', 1702, 654); at('p176', 1738, 654); at('p179', 1594, 654);
at('p178', 2080, 1230); at('p191', 1758, 1228);
at('d188', 2076, 700, { rot: undefined }); at('d189', 1900, 1190); at('d190', 1680, 720); at('x163', 1750, 1080); at('x164', 1910, 890);
// the restrooms: men's in the west, women's in the east; each has a door to the plaza and one in its side
{
  const x = 1580, y = 495, w = 280, h = 146, t = 6, D = 64, s = 'brick', dr = 'sdoor', mx = x + w / 2;
  box('a144', x, y, w, h);
  box('w145', x, y, w, t); box('w148', mx - 3, y + t, t, h - 2 * t);
  box('w146', x, y + t, t, 66); box('w147', x + w - t, y + t, t, 66);
  put('walls', 'w146d', { x, y: y + t + 66, w: t, h: D, style: dr }); put('walls', 'w146b', { x, y: y + t + 66 + D, w: t, h: h - t - 66 - D, style: s });
  put('walls', 'w147d', { x: x + w - t, y: y + t + 66, w: t, h: D, style: dr }); put('walls', 'w147b', { x: x + w - t, y: y + t + 66 + D, w: t, h: h - t - 66 - D, style: s });
  const d1 = x + 38, d2 = x + w - 38 - D, by = y + h - t;
  box('w149', x + t, by, d1 - x - t, t); box('w150', d1, by, D, t, { style: dr }); box('w151', d1 + D, by, d2 - d1 - D, t); box('w152', d2, by, D, t, { style: dr }); box('w153', d2 + D, by, x + w - t - d2 - D, t);
  at('p156', x + 72, y + 58); at('p157', x + w - 72, y + 58); at('p158', mx - 14, y + 104, { rot: 90 }); at('p159', mx + 14, y + 104, { rot: 270 });
  at('p154', d1 + D / 2, y + h - 3); at('p155', d2 + D / 2, y + h - 3); at('p160', x + 20, y + h - 12);
  put('features', 'froofp1', { kind: 'roof', x: x - 8, y: y - 8, w: w + 16, h: h + 16, options: { c: 'brown', s: 'cream' } });
}

// ---------- 6. the playground: six gates, every piece with room to run round it ----------
{
  const { x0, y0, x1, y1 } = PG, g = 136;   // (what is left between the posts for feet: about 115)
  line('l192', [[x0, y0], [2400, y0]]); put('paths', 'p3i1', { kind: 'iron', points: [[2400 + g, y0], [2830, y0]] }); put('paths', 'p3i2', { kind: 'iron', points: [[2830 + g, y0], [x1, y0]] });
  line('l196', [[x0, y0], [x0, PZ.y - g / 2]]); line('l197', [[x0, PZ.y + g / 2], [x0, y1]]);
  line('l193', [[x0, y1], [2560, y1]]); line('l194', [[2560 + g, y1], [2900, y1]]); line('l195', [[2900 + g, y1], [x1, y1]]);
  line('l198', [[x1, y0], [x1, 796]]); put('paths', 'p3i3', { kind: 'iron', points: [[x1, 796 + g], [x1, y1]] });
}
at('p202', 2622, 664); at('p203', 2345, 846);
at('p204', 2614, 850); at('p205', 2732, 850);
at('p206', 2332, 1074); at('p216', 2330, 1120); box('a199', 2262, 1098, 150, 84, { options: { edge: 1, tufts: 0 } });
at('p207', 2520, 1046); at('p208', 2700, 1046); at('p213', 2856, 1034, { rot: 90 }); at('p214', 2886, 1034, { rot: 90 });
box('a200', 2925, 925, 250, 250); at('p201', 3050, 1056); at('p232', 3050, 916);
at('p215', 2960, 800);
at('p217', 3084, 652); at('p209', 3028, 626); at('p210', 3088, 626); at('p211', 3028, 676); at('p212', 3088, 676);
at('p218', 2640, 540); at('p219', 2760, 540); at('p222', 2164, 700, { rot: 270 }); at('p220', 2450, 1200, { rot: 180 }); at('p221', 3110, 1200, { rot: 180 });
at('p223', 3160, 1200); at('p224', 3182, 964); at('p225', 2800, 940); at('p226', 2190, 756);
at('p230', 2290, 1518);                                                                           // the ice cream cart: by the big pond, where the trail from the playground comes down
at('p231', 2798, 1234);
at('d227', 2440, 960); at('d228', 2470, 900); at('d229', 2900, 880);

// ---------- 7. the basketball court, the bleachers' back to the playground's fence ----------
box('a233', 3320, 520, 300, 560); at('p234', 3470, 512, { rot: 180 }); at('p235', 3470, 1092); at('p236', 3244, 660, { rot: 270 });
at('p247', 3312, 512); at('p248', 3622, 512); at('p249', 3312, 1100); at('p250', 3628, 1100); at('p251', 3286, 1108); at('p252', 3262, 1108);
at('d237', 3410, 860); at('d238', 3570, 1040);

// ---------- 8. the picnic grove: tables with walking room, the pavilion over two of them ----------
at('p114', 960, 1122); at('p117', 881, 1142); at('p118', 1039, 1142);
at('p115', 580, 1084); at('p116', 530, 1230); at('p119', 680, 1230); at('p120', 1240, 1088);
at('p124', 626, 1082); at('p125', 1286, 1086); at('p126', 484, 1226); at('p131', 726, 1226); at('p132', 1320, 1150, { rot: 30 });
at('p127', 646, 1080); at('p128', 1342, 1186);
at('p187', 1450, 1234); at('p169', 1392, 1196, { rot: 180 }); at('p170', 1506, 1196, { rot: 180 }); at('p181', 1292, 1208); at('p182', 1580, 1230); at('p183', 1596, 1230);
at('d129', 480, 1060); at('d130', 1340, 1060); at('d133', 1210, 1170); at('d140', 610, 1160); at('x141', 560, 1140);

// ---------- 9. the ponds: a boardwalk right across each, with places to fish beside the way ----------
const wob = (a, b) => t => 1 + a * Math.sin(2 * t + 0.6) + b * Math.sin(3 * t + 2.1);
line('l254', ell(S.x, S.y, 266, 188, 30, wob(0.03, 0.045))); line('l255', ell(B.x, B.y, 388, 214, 36, wob(0.03, 0.04)));
box('a256', S.x - 50, S.y - 216, 100, 432);
box('a257', 1574, 1762, 416, 100); box('a258', 1890, 1862, 100, 176);
const deck = (id, x, y, w, h) => put('areas', id, { kind: 'dock', x, y, w, h, color: '#8a5f36' });
deck('p3d1', S.x + 50, S.y - 44, 84, 88); deck('p3d2', 1894, 1676, 88, 86); deck('p3d3', 1990, 1906, 84, 86);
at('p265', S.x + 116, S.y - 10); at('p266', S.x + 122, S.y + 30); at('p267', S.x + 100, S.y - 30); at('p268', S.x + 84, S.y + 10);
at('p269', 1930, 1690, { rot: -90 }); at('p270', 1910, 1700); at('p271', 1964, 1702);
at('p272', 2056, 1950); at('p273', 2040, 1924); at('p274', 2024, 1960);
at('p296', 668, 1606); at('p297', 1800, 2042); at('p275', 910, 1586); at('p276', 1584, 1718); at('p277', 2170, 2046); at('p278', 868, 1594); at('p279', 1586, 1888); at('p280', 2006, 2046);
// benches round the ponds, outside the trail, looking at the water
at('p281', 702, 1520); at('p282', 960, 1536); at('p287', 450, 1920, { rot: 270 }); at('p288', 1000, 2070, { rot: 180 });
at('p283', 1800, 1510); at('p284', 2180, 1510); at('p285', 2478, 1880, { rot: 90 }); at('p286', 1750, 2118, { rot: 180 });
at('p289', 446, 1690); at('p290', 1166, 1690); at('p294', 640, 2090); at('p291', 1516, 1660); at('p292', 2400, 1566); at('p293', 1520, 1950);
at('x259', 645, 1800); at('x260', 2190, 1890); at('x261', 1765, 1692); at('x262', 660, 1760); at('x263', 2160, 1790); at('x264', 2236, 1730);
line('l298', [[560, 1490], [650, 1486], [660, 1514], [566, 1520]]); line('l299', [[1080, 2086], [1168, 2080], [1176, 2112], [1090, 2118]]);
line('l300', [[1674, 1486], [1760, 1484], [1764, 1510], [1680, 1514]]); line('l301', [[1840, 2106], [1940, 2104], [1944, 2126], [1846, 2126]]);
at('d422', 2416, 2104); at('d424', 1130, 1530); at('p425', 1036, 1514); at('d428', 1080, 2050); at('d426', 860, 1470); at('d427', 2420, 1480); at('p430', 1650, 2106, { rot: 120 });

// ---------- 10. the gazebo, where four trails meet ----------
at('p295', GZ.x, GZ.y); at('p121', 1236, 1660); at('p122', 1390, 1980);
at('d431', 1500, 1770); at('d433', 2560, 1800);

// ---------- 11. left in a hurry: the cruiser, the tape round someone under a sheet, between the big pond and the south road ----------
line('l405', [[2500, 2010], [2630, 1990], [2654, 2066], [2526, 2086], [2500, 2010]]); at('d406', 2574, 2044, { rot: 15 }); at('d407', 2590, 2054);
at('v403', 2684, 1940, { rot: -20 }); at('x404', 2684, 1940); at('p408', 2470, 1960, { rot: 10 });
line('l409', [[2440, 1850], [2500, 1940], [2552, 2026]]); at('d434', 2440, 1846); at('d432', 2520, 1700);

// ---------- 12. the skate park: down into the bowl anywhere, a clear run between any two pieces ----------
box('a302', 2730, 1480, 936, 645); box('a303', 2784, 1540, 470, 320);
at('p304', 3626, 1600, { rot: 90 }); at('p305', 3626, 1720, { rot: 90 });
at('p310', 3410, 1580, { rot: 180 }); at('p306', 3410, 1750); at('p309', 3410, 1916); at('p307', 3410, 2036); at('p313', 3582, 1920, { rot: 90 });
at('p314', 3072, 1902, { rot: 90 }); at('p308', 3180, 1902); at('p312', 3180, 2064); at('p311', 2900, 2050);
at('p315', 2746, 1920, { rot: 270 }); at('p316', 3330, 2122, { rot: 180 }); at('p317', 3080, 1514); at('p318', 2746, 1868); at('p319', 2890, 1508);
at('d320', 3500, 1660); at('d321', 3050, 1960); at('d322', 3300, 1870); at('d323', 3500, 1990); at('d324', 2780, 1890); at('d325', 3290, 1980);
at('d326', 2960, 1720); at('d327', 3300, 1700); at('d328', 3500, 1840);

// ---------- 13. the dog park: the double gate with two inner gates side by side, four ways out of each side ----------
{
  const x0 = 260, x1 = 1410, y0 = 2466, y1 = 2806, m = 760, v0 = 596, v1 = 924, yv = 2400;
  line('l332', [[v0, y0], [x0, y0]]); line('l329', [[x0, y0], [x0, 2612]]);
  line('l330', [[x0, 2748], [x0, y1], [462, y1]]); line('l333', [[598, y1], [m, y1], [936, y1]]); put('paths', 'p3c1', { kind: 'chain', points: [[1072, y1], [x1, y1], [x1, 2708]] }); put('paths', 'p3c2', { kind: 'chain', points: [[x1, 2572], [x1, y0], [v1, y0]] });
  line('l335', [[v0, y0], [v0, yv], [676, yv]]); line('l336', [[844, yv], [v1, yv], [v1, y0]]);     // the vestibule: its outer gate 168 wide, so that a crowd gets round the middle post, the way in to either side beside the middle post
  line('l331', [[m, y0], [m, 2612]]); line('l334', [[m, 2748], [m, y1]]);
}
at('p347', 1012, 2416); at('p348', 456, 2502); at('p349', 1130, 2502);
at('p356', 400, 2626); at('p353', 590, 2626); at('p357', 668, 2748); at('p363', 316, 2496); at('p365', 380, 2792, { rot: 180 });
at('p350', 915, 2626); at('p354', 1112, 2628); at('p352', 850, 2772); at('p355', 1118, 2768); at('p351', 1322, 2748); at('p364', 1394, 2536, { rot: 90 });
at('p358', 574, 2492); at('p360', 550, 2484); at('p359', 1010, 2492); at('p361', 986, 2484); at('p385', 1034, 2488); at('p362', 434, 2794);
{ const P = [[470, 2576], [690, 2536], [900, 2706], [660, 2696], [1150, 2696], [420, 2716], [1360, 2646], [1010, 2556], [330, 2576]], old = ['l338', 'l339', 'l340', 'l341', 'l342', 'l343', 'l344', 'l345', 'l346'], sz = [[80, 34], [84, 36], [120, 44], [90, 40], [110, 44], [100, 44], [50, 46], [96, 30], [50, 26]];
  old.forEach((id, i) => line(id, ell(P[i][0], P[i][1], sz[i][0], sz[i][1], 9, t => 1 + 0.12 * Math.sin(3 * t + i)))); }
[['d368', 380, 2706], ['d369', 1020, 2706], ['d370', 640, 2576], ['d371', 1230, 2576], ['d372', 1220, 2706], ['d373', 720, 2686], ['d374', 320, 2656], ['d375', 1010, 2756], ['d376', 1370, 2606]].forEach(([id, x, y]) => at(id, x, y));
[['d377', 500, 2716], ['d378', 620, 2706], ['d379', 1180, 2726], ['d380', 460, 2556], ['d381', 700, 2606], ['d382', 860, 2576]].forEach(([id, x, y]) => at(id, x, y)); at('d383', 790, 2576); at('d384', 1300, 2656);

// ---------- 14. the tennis court, now by the second lot: four gates, a way out of each half on two sides ----------
{
  const x0 = 2110, x1 = 2762, y0 = 2404, y1 = 2796, cy = 2600;
  box('a239', x0 + 16, cy - 150, 620, 300);
  line('l240', [[x0, cy - 68], [x0, y0], [2230, y0]]); const add = (id, P) => put('paths', id, { kind: 'chain', points: P });
  add('p3n1', [[2366, y0], [x1, y0], [x1, cy - 68]]); add('p3n2', [[x1, cy + 68], [x1, y1], [2650, y1]]); add('p3n3', [[2514, y1], [x0, y1], [x0, cy + 68]]);
  at('p241', x0 + 326, cy - 118); at('p243', 2150, 2440); at('p242', 2560, 2432); at('p253', 1990, 2416);
  at('d244', 2300, 2700); at('d245', 2620, 2540); at('d246', 2470, 2650);
}

// ---------- 15. the second lot: the way in from the south road where three stalls stay free ----------
box('a386', 2850, 2380, 690, 418); box('a387', 3086, 2326, 160, 60); box('a388', 2859, 2386, 672, 112, { options: { rows: '1', sw: 56 } }); box('a389', 2859, 2680, 672, 112, { options: { rows: '1', sw: 56 } });
const s2 = i => 2887 + 56 * i; [['v390', 0], ['v391', 1], ['v392', 3], ['v393', 7], ['v394', 8], ['v395', 9], ['v396', 11]].forEach(([id, i]) => at(id, s2(i), 2444 + jit(i, 3))); [['v397', 1], ['v398', 3], ['v399', 5], ['v400', 8], ['v401', 10]].forEach(([id, i]) => at(id, s2(i), 2734 + jit(i, 4)));
at('p402', 3548, 2690);
at('d423', 1980, 2520); at('d429', 2800, 2360);
at('p123', 1880, 2690); at('p82', 1734, 2566);

// the dead at the edges of the woods, each with the shots that stopped them
[['d410', 'd411', 200, 700], ['d412', 'd413', 3900, 980], ['d414', 'd415', 190, 2340], ['d416', 'd417', 3900, 2140], ['d418', 'd419', 1840, 2720], ['d420', 'd421', 3590, 2580]].forEach(([a, b, x, y]) => { at(a, x, y); at(b, x + 32, y - 20); });

// ---------- 16. where zombies come in, the crafting benches, where the player starts, the menu's view ----------
d.playerStart.x === 1820 && d.playerStart.y === 1130 || (d.playerStart.x = 1820, d.playerStart.y = 1130, M.set('a1', { w: PW - 1 }), M.set('a1', { w: PW }));
box('f644', 1300, 470, 1120, 660);
const bench = (id, x, y) => put('props', id, { kind: 'craftbench', x, y });
bench('bnc1', 2270, 550); bench('bnc2', 1290, 2504); bench('bnc3', 3215, 1524);
{
  const P = d.zombieSpawns.points, Wx = P.filter(p => p.x === 24), Ex = P.filter(p => p.x === 3432 || p.x === PW - 24), Sx = P.filter(p => !Wx.includes(p) && !Ex.includes(p)), put_ = (p, x, y) => { if (p.x !== x || p.y !== y) { p.x = x; p.y = y; M.set('a1', { w: PW - 1 }); M.set('a1', { w: PW }); } };
  // (in the gaps between the trees; the south edge clear of the lots' and the dog park's fences by a wide strip)
  const ys = [270, 570, 620, 650, 920, 990, 1290, 1340, 1390, 1440, 1740, 1800, 2100, 2150, 2533, 2721], ye = [270, 570, 620, 650, 930, 990, 1290, 1340, 1390, 1440, 1740, 1800, 2100, 2160, 2492, 2830], xs = [90, 260, 500, 560, 980, 1030, 1236, 1256, 1476, 1520, 1600, 1660, 2100, 2124, 2560, 2606, 2836, 3096, 3356, 3610, 3940];
  Wx.sort((a, b) => a.y - b.y).forEach((p, i) => put_(p, 24, ys[i % ys.length])); Ex.sort((a, b) => a.y - b.y).forEach((p, i) => put_(p, PW - 24, ye[i % ye.length])); Sx.sort((a, b) => a.x - b.x).forEach((p, i) => put_(p, xs[i % xs.length], PH - 24));
}
// ---------- 17. trees: clumps with open lawn between, nothing in front of a door, a sign, a table or a trail ----------
// (each region is filled on a loose grid, the same every time; may(x, y) says where a trunk can stand: a crown hangs over what is up to 120 px north of its trunk)
{
  const T = ['oak', 'maple', 'canopytree', 'birch', 'foak', 'fpine', 'oak_b'], pool = {}, all = d.props.filter(p => T.includes(p.kind)).map(p => p.id).sort((a, b) => +a.slice(1) - +b.slice(1)); for (const k of T) pool[k] = all.filter(id => M.get(id).kind === k);
  const hash = (a, b) => { let x = Math.imul(r0(a) * 73856093 ^ r0(b) * 19349663, 1274126177); x ^= x >>> 15; return ((x >>> 0) % 10000) / 10000; };
  const away = (P, x, y) => { let m = 1e9; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)); m = Math.min(m, Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y)); } return m; };
  const dots = P => { const R = []; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 12); for (let k = 0; k <= n; k++) R.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return R; };
  const of = (...k) => d.paths.filter(p => k.includes(p.kind)), trails = of('gravelpath').map(p => p.points), way = trails.flatMap(dots), roads = of('road').map(p => p.points), fence = of('iron', 'chain').map(p => p.points).concat(of('pond', 'flowerbed').map(p => closed(p.points)));
  const small = d.props.filter(p => !T.includes(p.kind) && !['bush', 'flower', 'fchair', 'bucket', 'rod', 'tackle', 'chair', 'cooler'].includes(p.kind)), spots = d.zombieSpawns.points, lots = ['a43', 'a386', 'a302', 'a233'].map(M.get), planted = [];
  // the way out of a gate, straight on: no trunk stands in it (the dog park's south and west gates, the tennis court's south gate)
  const gates = [[462, 2806, 598, 2990], [936, 2806, 1072, 2990], [130, 2612, 260, 2748], [2514, 2796, 2650, 2990]];
  // (S of a road or a trail the crown hangs over it: further off than on its other sides)
  const lanes = roads.flatMap(dots), may = (x, y) => !gates.some(g => x > g[0] - 16 && x < g[2] + 16 && y > g[1] - 16 && y < g[3] + 16) && !way.some(([a, b]) => Math.hypot(a - x, b - y) < 36 || Math.abs(a - x) < 44 && b < y - 20 && b > y - 108) && !roads.some(P => away(P, x, y) < 126) && !lanes.some(([a, b]) => Math.abs(a - x) < 34 && b < y && b > y - 184) && !fence.some(P => away(P, x, y) < 46) &&
    !small.some(p => Math.hypot(p.x - x, p.y - y) < 60 || Math.abs(p.x - x) < 56 && p.y < y - 12 && p.y > y - 120) && !spots.some(p => Math.hypot(p.x - x, p.y - y) < 44) && !lots.some(q => x > q.x - 24 && x < q.x + q.w + 24 && y > q.y - 24 && y < q.y + q.h + 46);
  // kinds, [x0, y0, x1, y1], how far apart, how many at the most
  const grow = (kinds, R, sp, max) => { let n = 0; const st = sp * 0.88; for (let y = R[1], j = 0; y <= R[3] + 1 && n < max; y += st, j++) for (let x = R[0] + (j % 2) * sp / 2; x <= R[2] + 1 && n < max; x += sp) { let hit = 0; for (let k = 0; k < 9 && !hit; k++) { const px = r0(Math.max(R[0], Math.min(R[2], x + (hash(x + k * 7, y) - 0.5) * (12 + k * 5)))), py = r0(Math.max(R[1], Math.min(R[3], y + (hash(x, y + k * 11) - 0.5) * (12 + k * 5)))); if (!may(px, py) || planted.some(q => Math.hypot(q[1] - px, q[2] - py) < sp * 0.9)) continue; planted.push([kinds[planted.length % kinds.length], px, py]); hit = 1; n++; } } return n; };
  const O = 'oak', Q = 'oak_b', Mp = 'maple', C = 'canopytree', Bi = 'birch', F = 'foak', Pi = 'fpine';
  // the places people come to first: the grove, the ponds' corners, the gazebo's lawn, the basketball court
  grow([O, Mp], [446, 1112, 470, 1130], 90, 1); grow([Mp, O], [682, 1118, 704, 1136], 90, 1); grow([O, Bi, C], [1390, 1112, 1510, 1140], 92, 2); grow([C], [1180, 1212, 1196, 1234], 90, 1);
  grow([O, Mp, O], [3246, 1218, 3660, 1234], 100, 4);
  grow([Bi, O, C], [450, 1520, 560, 1620], 86, 3); grow([O, Mp, Bi], [496, 2036, 566, 2124], 80, 4); grow([Bi, C, O], [1070, 1520, 1190, 1630], 88, 4); grow([O, Bi, Mp], [1090, 1960, 1220, 2124], 88, 5);
  grow([O, Q, Mp, O], [1200, 1524, 1540, 1640], 88, 7); grow([C, O, Bi], [1230, 1930, 1330, 2124], 88, 4); grow([Bi, O, C], [1430, 1960, 1620, 2124], 88, 4);
  grow([O, Mp, Q], [2380, 1524, 2480, 1600], 86, 3); grow([Bi, O, Mp], [2340, 2060, 2460, 2124], 88, 3); grow([O, C, O, Bi, Mp], [2540, 1524, 2696, 1764], 88, 8);
  // the south lawn, west of the tennis court
  grow([O, Mp, O, C, Q, Bi], [1700, 2416, 1960, 2560], 88, 8); grow([O, F, Bi, O, Mp, C], [1700, 2730, 2096, PH - 24], 84, 24);
  // the woods in the corners, the trail through them
  grow([O, Pi, F, C, O, Mp, Q, Bi], [3620, 2430, 3908, PH - 24], 88, 38); grow([Pi, O, F], [4032, 2210, 4062, PH - 24], 84, 9); grow([Pi, O, F, O, Mp, C], [28, 2190, 62, PH - 24], 84, 10); grow([O, Mp, Pi], [178, 2350, 330, 2420], 80, 4); grow([O, C, Pi], [178, 2480, 212, PH - 24], 86, 7);
  // the belt of woods along the south edge: behind the dog park, the tennis court and the second lot
  for (const [x0, x1, m] of [[296, 446, 7], [614, 920, 12], [1088, 1200, 6], [1290, 1430, 6], [2160, 2496, 14], [2668, 2790, 6], [2880, 3050, 7], [3140, 3310, 7], [3400, 3580, 8]]) grow([O, Pi, F, C, Mp, Bi, Q], [x0, 2892, x1, PH - 24], 88, m);
  // the west and the east edge, along the trail, with gaps for whoever comes out of the woods
  for (const [y0, y1, a, b] of [[310, 560, 4, 2], [672, 910, 3, 1], [1030, 1234, 3, 2], [1488, 1724, 3, 2], [1840, 2090, 4, 2]]) { grow([O, Pi, F, Bi], [30, y0, 64, y1], 80, a); grow([Mp, O, C], [168, y0 + 20, 178, y1], 86, b); grow([O, Mp, Pi, Q], [PW - 64, y0, PW - 30, y1], 80, a); grow([F, O, Bi], [3918, y0 + 20, 3928, y1], 86, b); }
  const left = () => T.reduce((a, k) => pool[k].length > pool[a].length ? k : a, T[0]); let n = 0;
  for (const [k, x, y] of planted) { const q = pool[k].length ? k : left(); if (!pool[q].length) break; at(pool[q].shift(), x, y); n++; }
  const rest = T.flatMap(k => pool[k]); if (rest.length || A.includes('--trees')) console.log('trees: ' + n + ' of ' + all.length + ' placed, ' + (planted.length - n) + ' places over, left without a place: ' + rest.join(' '));
}
// bushes and flowers: where a fence, a bed or a clump ends
[['p614', 66, 1790], ['p616', 1178, 1738], ['p617', 474, 944], ['p624', 2806, 2850], ['p629', 1726, 2652], ['p633', 1690, 2112], ['p638', 2094, 2830], ['p639', 1196, 1716]].forEach(([id, x, y]) => at(id, x, y));
[['p610', 3580, 2840], ['p611', 2300, 1488], ['p615', 2090, 2392], ['p618', 1454, 2840], ['p626', 440, 1486], ['p631', 420, 206]].forEach(([id, x, y]) => at(id, x, y));
{ const P = [[190, 640], [1960, 2160 - 40], [2090, 2660], [3890, 1500], [2796, 2700], [70, 960], [196, 2160], [1660, 2660], [200, 1290], [70, 1770], [3900, 860], [3936, 300], [1440, 2700], [1000, 2856], [3930, 1440], [420, 1460]]; ['d609', 'd613', 'd619', 'd620', 'd621', 'd622', 'd623', 'd625', 'd627', 'd628', 'd630', 'd635', 'd636', 'd637', 'd640', 'd643'].forEach((id, i) => at(id, P[i][0], P[i][1])); }
[['d612', 3650, 2340], ['d632', 2700, 2850], ['d634', 2060, 1480], ['d641', 1250, 1480], ['d642', 1470, 1870]].forEach(([id, x, y]) => at(id, x, y));

M.save(A.includes('--quiet'));
