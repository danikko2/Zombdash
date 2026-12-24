// tools/gen/section3-downtown.js — Downtown Zombville in the 2.5D view (Section 3, Dec 22, 2026): what changes in its map file. The pieces themselves are in
// src/js/world/s3-downtown.js. Edits by id (tools/lib/map-edit.js): running it again changes nothing.
//   node tools/gen/section3-downtown.js [--dry] [--quiet]
//   then: node tools/map-normalise.js src/maps/downtown.json && node tools/check-map.js src/maps/downtown.json
'use strict';
const { mapEdit } = require('../lib/map-edit');
const A = process.argv.slice(2), M = mapEdit('downtown.json', { dry: A.includes('--dry') });

// ---------------------------------------------------------------- the elevated railway: a pair of columns every 120 to 245 px, one pair at each side of every avenue,
// none in a crossing (a pair's place is the foot of its south column; the other stands 116 px north, the roadway between them is 96 px clear)
{
  const X = [76, 240, 420, 620, 820, 980, 1160, 1320, 1476, 1684, 1880, 2096, 2340, 2545, 2765, 2980, 3128, 3250, 3388, 3568, 3740];   // (and none in front of a shop's door)
  X.forEach((x, i) => { const id = i < 11 ? 'p' + (1341 + i) : 'elc' + (i + 1); if (i < 11) M.set(id, { x, y: 2868 }); else M.add('props', { id, kind: 'elpillar', x, y: 2868 }); });
  M.rm('elc22');
}

// the station beside the plaza: its stairs (their place sets the platform's: x 196 px west of it to 122 east), and what stood where they stand now
M.add('props', { id: 'elst1', kind: 'elstairs', x: 1900, y: 2704 });
M.set('p1641', { x: 1716, y: 2564 }).set('p1642', { x: 2164, y: 2540 }).set('p1643', { x: 2052, y: 2718 }).set('p612', { x: 1970, y: 2592 }).set('p615', { x: 1776, y: 2598 }).set('p597', { x: 1716, y: 2340 });

// ---------------------------------------------------------------- the streets: a way round for the Fire Chief's engine (178 × 48 px) and for a horde. The crashes that filled a
// whole crossing now lie at its side, cars slewed over the curb; the streets that are shut on purpose (the helicopter, the jackknifed bus, the police lines, the checkpoints)
// stay shut, and his road graph no longer goes through them
{
  const at = (id, x, y, o) => M.set(id, Object.assign({ x, y }, o));
  // Stadium Blvd and 5th: over the curb onto the tower's plaza
  at('v1576', 2780, 908); at('v1577', 2806, 927); at('d1578', 2790, 934); at('d1579', 2712, 866, { rot: 24 }); at('x1580', 2816, 914);
  // Stadium Blvd's east end, 6th and Main, 6th and 8th: off the road's outer side, into the hospital's forecourt
  at('v1581', 3590, 752); at('v1582', 3636, 787); at('d1583', 3600, 780); at('d1584', 3526, 768, { rot: 340 });
  at('v1585', 3590, 1450); at('v1586', 3637, 1492); at('d1587', 3600, 1484); at('d1588', 3520, 1436, { rot: 8 }); at('x1589', 3612, 1472);
  at('v1590', 3580, 2200); at('v1591', 3631, 2241); at('d1592', 3592, 2232); at('d1593', 3528, 2164, { rot: 34 }); at('x1594', 3612, 2216);
  // two crashes behind the helicopter, on the stretch of Zombville Ave it closes: whoever fled it drove into each other
  at('v1566', 1545, 2440); at('v1567', 1577, 2463); at('d1568', 1540, 2458); at('d1569', 1562, 2376, { rot: 82 }); at('x1570', 1562, 2438);
  at('v1571', 1606, 2612); at('v1572', 1640, 2643); at('d1573', 1602, 2636); at('d1574', 1644, 2552, { rot: 96 }); at('x1575', 1624, 2616);
  // 2nd and 9th: into the Mega Mart's front lot
  at('v1561', 1040, 3366); at('v1562', 1080, 3400); at('d1563', 1050, 3392); at('d1564', 952, 3436, { rot: 334 }); at('x1565', 1048, 3398); at('p1646', 1190, 3408);
  // parked cars, two wheels up on the curb: 90 px and more beside each
  for (const [id, x, y] of [['v1550', 2962, 1095], ['v1551', 2964, 2368], ['v1552', 2964, 2466], ['v1553', 2836, 3194], ['v1542', 838, 1236], ['v1543', 960, 3000], ['v1549', 2198, 2491], ['v1557', 3416, 1834]]) at(id, x, y);
  for (const [id, y] of [['v489', 1382], ['v1535', 2182], ['v1534', 2182], ['v1532', 2184], ['v1533', 2058], ['v1529', 1502], ['v1530', 1502], ['v1536', 3540], ['v1537', 3541], ['v1538', 3541], ['v1539', 3421], ['v1541', 3541]]) M.set(id, { y });
  at('v1540', 2598, 3545, { rot: 351 }); at('v1536', 640, 3540); at('v1537', 1258, 3541); at('v1541', 3180, 3541);
  // the police lines to the south: the cars nose out no farther than the shops' corners
  for (const [id, x] of [['v1476', 388], ['v1484', 958], ['v1488', 1662], ['v1501', 2318], ['v1504', 2958], ['v1517', 3550]]) at(id, x, 3594);
  // traffic lights on the corners, not in the road; on El Street on the south corners, clear of the girders
  const AV = [[330, 56], [900, 56], [1580, 80], [2260, 56], [2900, 56], [3480, 68]], ST = [[800, 80], [1440, 56], [2120, 56], [2800, 70], [3480, 56]];
  for (const q of M.d.props) if (q.kind === 'tlight') {
    const a = AV.find(a => Math.abs(q.x - (a[0] - 50)) < 45), s = ST.find(s => Math.abs(q.y - (s[0] - 50)) < 45 || s[0] === 2800 && q.y === 2887); if (!a || !s) { console.log('light? ' + q.id); continue; }
    M.set(q.id, { x: a[0] - a[1] - 10, y: s[0] === 2800 ? 2887 : s[0] - s[1] - 7 });
  }
  // the engine's roads: every crossing, without the two shut stretches of Zombville Ave and the stubs behind the barricades
  const G = M.get('froads'); if (G && G.nodes.length > 28) {
    const N = G.nodes.slice(0, 27).concat([G.nodes[28]]), ix = i => i === 28 ? 27 : i;
    M.set('froads', { nodes: N, edges: G.edges.filter(([a, b]) => ![27, 29, 30, 31, 32, 33, 34].includes(a) && ![27, 29, 30, 31, 32, 33, 34].includes(b) && !(a === 11 && b === 17) && !(a === 17 && b === 23)).map(([a, b]) => [ix(a), ix(b)]) });
  }
  // the green road signs: over the way they point
  at('p1813', 2708, 2046); at('p236', 2250, 1926); at('p250', 2176, 2004); at('p252', 2346, 2004);   // the tower's name on the edge over its doors, no road sign in front of it
}

// ---------------------------------------------------------------- roofs over everything with a room under it (their looks, by id: DTUP in the map's module); wooden doors that stand open
{
  const R = { frtw: [1897, 1767, 706, 156], frbk: [1247, 1747, 156, 666], frpo: [419, 913, 392, 266], frfs: [989, 913, 303, 438], frbd: [1292, 913, 175, 438], frhl: [3009, 1145, 350, 146], frph: [2989, 1529, 390, 196], frdl: [2989, 1835, 390, 196],
    frdi: [2349, 2209, 462, 196], frco: [2349, 2501, 462, 196], frap: [3069, 2541, 230, 156], frgm: [479, 2903, 276, 136], frmm: [989, 2903, 478, 368], frbo: [1693, 2903, 478, 196], frte: [1693, 3195, 478, 196], frcb: [2349, 2903, 462, 196], frno: [2349, 3195, 462, 196],
    frgy: [2989, 3215, 390, 176], frs1: [419, 3569, 392, 176], frs2: [989, 3569, 478, 176], frs3: [1693, 3569, 478, 176], frs4: [2349, 3569, 462, 176], frs5: [2989, 3569, 390, 176] };
  for (const id in R) { const [x, y, w, h] = R[id]; M.add('features', { id, kind: 'roof', x, y, w, h, options: { v: 'flat', s: 'brick' } }); }
  for (const w of M.d.walls) if (w.style === 'door') M.set(w.id, { style: 'sdoor' });
}

// ---------------------------------------------------------------- the rooms: two ways out of each, furniture with its back to a wall and its front to the room
{
  const door = (id, parts) => M.split(id, id + 'b', parts), S = 'sdoor';
  // party walls that stood twice in the same place, and the barber's own wall across the doorway to the fire station
  M.rm('w414', 'w424', 'w432', 'w523', 'w571', 'w656', 'w699', 'w877', 'w918', 'w937', 'w991', 'w1040', 'w1136', 'w1178', 'w1223', 'w1267', 'w1309');
  // side doors: the police headquarters (east), the fire station (west), the donut shop (east), the hotel (east), the apartments (west), the gas station's shop (north), the gym (east)
  door('w356', [{ y: 919, h: 141 }, { y: 1060, h: 44, style: S }, { y: 1104, h: 69 }]);
  door('w390', [{ y: 919, h: 297 }, { y: 1216, h: 44, style: S }, { y: 1260, h: 85 }]);
  door('w463', [{ y: 1151, h: 6 }, { y: 1157, h: 44, style: S }, { y: 1201, h: 84 }]);
  door('w740', [{ y: 2547, h: 53 }, { y: 2600, h: 44, style: S }, { y: 2644, h: 47 }]);
  door('w761', [{ x: 479, w: 211 }, { x: 690, w: 44, style: S }, { x: 734, w: 21 }]);
  door('w803', [{ x: 989, w: 409 }, { x: 1398, w: 44, style: S }, { x: 1442, w: 25 }]);   // the mega mart's back door
  for (const id of ['w214', 'w215']) door(id, [{ y: 1773, h: 57 }, { y: 1830, h: 44, style: S }, { y: 1874, h: 43 }]);   // the tower's lobby: a door at each end
  const br = (id, id0, o) => { if (!M.get(id)) { const q = Object.assign({}, M.get(id0), { id }, o); M.add('walls', q); } };
  M.set('w434', { h: 88 }).set('w435', { y: 1232, h: 6 }); br('dtd1', 'w435', { y: 1238, h: 44, style: S }); br('dtd2', 'w435', { y: 1282, h: 6 }); M.set('w436', { y: 1288, h: 52 });
  M.set('w1084', { h: 90 }).set('w1085', { y: 3316, h: 6 }); br('dtd3', 'w1085', { y: 3322, h: 44, style: S }); M.set('w1086', { y: 3366, h: 14, style: 'brick' });
  // the shops of the south row: each a side door to the shut street beside it (so that no police line is a dead end either)
  for (const [x, y] of [[419, 3650], [805, 3650], [989, 3650], [1461, 3650], [1693, 3650], [2165, 3650], [2349, 3650], [2805, 3650], [2989, 3650], [3373, 3650]]) {
    const w = M.d.walls.find(w => w.x === x && w.w === 6 && w.y === 3575 && w.h === 164); if (w) door(w.id, [{ y: 3575, h: y - 3575 }, { y, h: 44, style: S }, { y: y + 44, h: 3739 - y - 44 }]);
  }
  const at = (id, x, y, rot) => M.set(id, rot == null ? { x, y } : { x, y, rot });
  // police: lockers against the side walls, desks against the back wall; fire station: lockers and bench on the back wall
  at('p365', 467, 948); at('p366', 763, 948); at('p367', 442, 1012, 270); at('p368', 788, 1000, 90);
  at('p401', 1216, 936); at('p402', 1260, 936); at('p403', 1161, 945);
  // donuts, hotel, bank, tower
  at('p445', 1366, 1158); at('p477', 3262, 1172); at('p311', 1325, 1764); at('p316', 1272, 1770); at('p317', 1325, 2396); at('p235', 2042, 1796); at('p230', 1950, 1801); at('p231', 2550, 1801); at('p232', 1946, 1907); at('p233', 2555, 1907);
  // quick mart, deli, tap room, diner, pizza, coffee, burgers, apartments
  at('p531', 3255, 1702, 180); at('p554', 3079, 1860); at('p582', 3284, 1870); at('p636', 2449, 2380, 180); at('p639', 2440, 2364); at('p640', 2477, 2364); at('p660', 2633, 2340, 270); at('p683', 2472, 2526); at('p713', 2657, 2526); at('p746', 3119, 2560); at('p747', 3152, 2560);
  // gas station's shop, mega mart, books, clothes, bank, boutique
  at('p777', 545, 2927); at('p778', 641, 2927); at('p779', 525, 3018, 180); at('p827', 1135, 2927); at('p828', 1344, 2927); at('p833', 1062, 3250, 180);
  at('p859', 1914, 2978, 90); at('p860', 1914, 3030, 90); at('p861', 1730, 3034, 270); at('p862', 1890, 2925); at('p881', 2004, 3078, 180); at('p882', 1964, 2948, 315); at('p975', 2448, 3074, 180); at('p997', 2665, 3078, 180); at('p998', 2634, 2950, 315);
  // electronics, pawn shop, noodles, sushi, gym
  at('p905', 1748, 3217); at('p952', 2052, 3217); at('p1023', 2431, 3220); at('p1058', 2659, 3220); at('p1105', 3011, 3300, 270);
  // the south row
  at('p1124', 520, 3722, 180); for (const [id, x] of [['p1144', 702], ['p1165', 1099], ['p1207', 1791], ['p1298', 3088], ['p1315', 3271]]) at(id, x, 3720, 180);
  at('p1166', 1206, 3710, 180); for (const [id, x] of [['p1184', 1262], ['p1185', 1313], ['p1186', 1364], ['p1187', 1415]]) at(id, x, 3724, 180);
  at('p1188', 1262, 3680, 270); at('p1189', 1422, 3591); at('p1208', 1901, 3722, 180); for (const id of ['p1229', 'p1230', 'p1231']) M.set(id, { y: 3731 });
  at('p1251', 2398, 3592); at('p1252', 2538, 3592); at('p1253', 2466, 3724, 180); at('p1275', 2650, 3722, 180); at('p1276', 2749, 3722, 180); at('p1277', 2621, 3591);
  at('p418', 1345, 1128); at('p419', 1411, 1128);
  // the crafting benches, by hand: the tower's lobby by the player's start, the fire station, the mega mart, each with its back to the wall
  M.add('props', { id: 'dtb1', kind: 'craftbench', x: 2448, y: 1801 }).add('props', { id: 'dtb2', kind: 'craftbench', x: 1064, y: 944 }).add('props', { id: 'dtb3', kind: 'craftbench', x: 1240, y: 2934 });
}

// ---------------------------------------------------------------- the streets, thing by thing
{
  const at = (id, x, y, rot) => M.set(id, rot == null ? { x, y } : { x, y, rot });
  // the five checkpoints: trucks beside the barriers, bags end to end, the bags of the two that were rammed thrown clear of the cars, the signs in front of the tents and trees
  at('v1399', 204, 710); at('v1417', 188, 1374); at('v1430', 204, 2054); at('v1449', 176, 2720); at('v1462', 204, 3414); at('p1427', 116, 2098); at('p1459', 116, 3458);
  at('p1392', 110, 712); at('p1395', 110, 906); at('p1426', 110, 2226); at('p1438', 110, 2722); at('p1458', 110, 3586);
  at('p1410', 232, 1450, 18); at('p1411', 222, 1524, 22); at('p1412', 122, 1428, 97); at('p1413', 118, 1540, 84); at('p1442', 204, 2796, 152); at('p1443', 226, 2936, 112); at('p1444', 116, 2898, 95); at('p1445', 170, 2908, 11);
  at('p1402', 190, 916); at('p1420', 190, 1572); at('p1433', 190, 2214); at('p1452', 176, 2958); at('p1465', 190, 3574);
  // the quarantine zone is no trap: its fence is torn open at the hospital's wall, north and south, and the barrier in its gateway lies aside
  M.set('l163', { points: [[3752, 2380], [3600, 2380], [3600, 2700]] }).set('l164', { points: [[3600, 2820], [3600, 3120], [3752, 3120]] }); at('p178', 3646, 2716);
  // cars out of doorways, off each other and off what stands at the curb
  at('v1531', 1262, 1376); at('v1539', 2010, 3421); at('v1547', 1524, 2972); at('v1548', 1522, 3238); at('v1529', 664, 1502); at('v1530', 1158, 1502); at('v783', 724, 3246);
  // the message trailers beside the police cars, not in them
  for (const [id, x] of [['p1477', 310], ['p1494', 1574], ['p1502', 2240], ['p1510', 2880], ['p1518', 3472]]) M.set(id, { x }); at('p1485', 886, 3642);
  for (const [v, e, x] of [['v1482', 'x1483', 892], ['v1499', 'x1500', 2252], ['v1515', 'x1516', 3460]]) { at(v, x, 3712); at(e, x, 3712); }   // clear of the shops' side doors
  M.set('p1507', { x: 2958, y: 3746, rot: undefined }); at('p1492', 1500, 3728);
  // the last strip of pavement south of two unbroken police lines: nobody gets there
  M.add('walls', { id: 'dth1', x: 806, y: 3824, w: 186, h: 16, style: 'hidden' }).add('walls', { id: 'dth2', x: 2168, y: 3824, w: 184, h: 16, style: 'hidden' }); at('p1508', 2908, 3716);
  // suitcases: none in another or under a car
  at('p1376', 1650, 3300); at('p1377', 1646, 3040); at('p1378', 1486, 3330); at('p1379', 1600, 3318); at('p479', 3092, 1404); at('p485', 3050, 1372); at('p488', 3016, 1388); at('p487', 3276, 1359); at('p481', 3282, 1306); at('p482', 3266, 1334); at('p483', 3322, 1310); at('p484', 3316, 1338); at('p147', 3754, 1150); at('p150', 3716, 1134); at('p149', 3692, 1174); at('p145', 3802, 1040); at('p146', 3802, 1200);
  // signs that can be read: the hospital's green sign north of its stone one; the station's clear of the subway's; two road signs out of the road and from behind houses; MORGUE beside its tent
  at('p154', 3620, 1180); at('p1815', 2726, 1292); at('p97', 1916, 676); at('p1810', 640, 3436); at('p96', 2462, 616);
  ['d89', 'd90', 'd91', 'd92', 'd93', 'd94', 'd95'].forEach((id, i) => at(id, 2556 + i * 34, 604));
  at('p598', 2166, 2700); 
  // sprayed words from under cars, the station and the railway to where they are seen
  at('d388', 716, 1326); M.set('d616', { x: 2060, y: 2330, color: '#e8e8e0' }).set('d617', { x: 2070, y: 2120, color: '#e8e8e0' }).set('p802', { text: 'GAS & GO' }); at('d754', 3090, 2092); at('d191', 3800, 3068); at('d1802', 1855, 3480); at('d1808', 1822, 2120);
  // effects at what they come from: the roof fire's smoke at its barrel, a lid under each steam, scorched ground under the oil that burns, the tanker's fires round it
  at('x752', 3300, 2434); M.add('decals', { id: 'dtm1', kind: 'manhole', x: 3261, y: 1790 }).add('decals', { id: 'dtm2', kind: 'manhole', x: 2671, y: 3157 }).add('decals', { id: 'dts1', kind: 'scorchround', x: 1654, y: 2244 });
  at('x784', 628, 3262); at('x788', 838, 3308); at('x792', 700, 3190); at('x793', 760, 3230); at('x794', 610, 3230); at('d785', 628, 3268); at('d789', 838, 3314); at('d1360', 1610, 2192);
  // the helicopter 30 px south, so that the engine gets by north of it; what burns and lies round it with it
  at('p1356', 1610, 2230); at('x1357', 1611, 2164); at('x1359', 1654, 2240); at('d1358', 1654, 2240);
  // solid to the map's very edge (nobody walks along inside the last wall)
  M.set('a105', { h: 704 }); for (const id of ['a1150', 'a1192', 'a1234', 'a1281', 'a1321']) M.set(id, { h: 122 });
  // room at the kerbs for the fire engine to turn: posts, meters and trees that stood every 130 px stand in pairs
  for (const [id, x] of [['p1596', 606], ['p1598', 1126], ['p1602', 1778], ['p1606', 2036], ['p1610', 2298], ['p1614', 2556], ['p1617', 3208], ['p1603', 1778], ['p1607', 2038], ['p1611', 2298], ['p1615', 2558], ['p1620', 608], ['p1621', 606], ['p1629', 1796], ['p1635', 2578], ['p1630', 1746], ['p1645', 606], ['p1648', 1258]]) M.set(id, { x });
  for (const [id, y] of [['p1651', 1136], ['p1653', 1732], ['p1661', 2304], ['p1669', 3214], ['p1654', 1732], ['p1662', 2304], ['p1670', 3214], ['p1672', 3102], ['p1692', 2422], ['p1694', 1024], ['p1699', 1804]]) M.set(id, { y });
}

// ---------------------------------------------------------------- no tree, lamp or sign on a stick in a parked car: clear of its outline by 6 px and more
{
  const at = (id, x, y) => M.set(id, { x, y });
  at('p1623', 1230, 1522); at('p1626', 3372, 1362); at('p1671', 826, 1160); at('p1674', 826, 3222); at('p1691', 2186, 2438);
  at('p1809', 404, 3543); at('p1812', 1650, 3543); at('p1814', 2330, 3543);
}

// ---------------------------------------------------------------- the gas station's canopy at a real height (its underside 96 px up): less deep, so that the shop's front behind it can be seen
// over it; its two columns stand on the pumps' islands, out of everybody's way, instead of at the four corners (one was in the tanker, one in the burnt car)
M.set('a756', { y: 3106, h: 140 }).add('props', { id: 'dtcp1', kind: 'pillar', x: 552, y: 3179 }).add('props', { id: 'dtcp2', kind: 'pillar', x: 712, y: 3179 });

M.save(A.includes('--quiet'));
