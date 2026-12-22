// tools/gen/section1-pass2.js — the owner's "Section 1 master map polish, pass 2" (Dec 21, 2026): what changes in the map files of the
// School, the Warehouse, Hometown Market and Main Street. (The drawing side of the pass is in src/js/world/depth-order.js, tall-pieces.js,
// vehicle-lights.js, school-fixtures.js.) Edits by id (tools/lib/map-edit.js): running it again changes nothing.
//   node tools/gen/section1-pass2.js [school|warehouse|market|mainst …] [--dry] [--quiet]
'use strict';
const { mapEdit } = require('../lib/map-edit');
const A = process.argv.slice(2), dry = A.includes('--dry'), quiet = A.includes('--quiet'), only = A.filter(a => a[0] !== '-');
const DO = {};

// ---------------------------------------------------------------- the School
DO.school = M => {
  M.rm('p998', 'x1000');                                  // the Warehouse 1 Mile sign; the smoke of a bus that is gone
  // west lot: the lamps stood between cars parked nose to nose. Now each stands where the stalls on both sides of the island are empty
  // (the rows' lines are y 640, 704, 768 …), the fourth on the island's south end, made a little longer for it
  M.set('pxb1', { y: 672 }).set('pxb2', { y: 928 }).set('pxb3', { y: 1312 }).set('pxb4', { x: 332, y: 1678, rot: undefined }).set('ax8z', { h: 1048, order: 1 });   // (order: it lay under the asphalt, never seen)
  M.set('p1216', { x: 2459, rot: 90 });                   // the lamp by the playground: its arms along the wall, not into it
  M.set('p498', { y: 751 }).set('p499', { y: 1469 });     // the hoops behind their baselines
  M.set('p521', { x: 1186 });                             // the bench off the bike rack
  // the principal's office: in from the teachers' break room; a whole wall to the nurse's office
  M.rm('wjujmy465', 'w255').set('w254', { w: 180 }).split('w245', 'w245b', [{ h: 217 }, { y: 1479, h: 141 }]);
  M.add('walls', { id: 'wp2pr', x: 1453, y: 1427, w: 6, h: 52, style: 'sdoor' });
  M.set('p1131', { x: 1481.5, y: 1321, rot: 270, shape: undefined });          // the couch stood where the door is: on the break room's west wall
  M.set('p1121', { x: 1306, y: 1476, rot: 270 });                               // the filing cabinet beside the other one
  M.rm('a294').add('props', { id: 'p2fs', kind: 'flagstand', x: 1436, y: 1606 });
  // bookcases showed their books to the wall behind them: on walls they can be read from
  M.set('p1122', { x: 1303, y: 1433.5, shape: undefined }).set('p1123', { x: 1351, y: 1433.5, shape: undefined }).set('p1124', { x: 1442.5, y: 1566, rot: 90, shape: undefined });
  M.set('p1105', { x: 989.5, y: 1528, rot: 270, shape: undefined }).set('p1110', { x: 1262.5, y: 1530, rot: 90, shape: undefined }).set('p1076', { x: 2103, y: 1223.5, shape: undefined });
  // (the owner, Dec 22) a second way out of the principal's office, into the guidance office: a door by the front wall; the guidance office's bookcase a little up, the flag to the other corner
  M.split('w244', 'w244b', [{ h: 346 }, { y: 1608, h: 12 }]).add('walls', { id: 'wp2gd', x: 1273, y: 1556, w: 6, h: 52, style: 'sdoor' });
  // boxes measured on the old flat pictures: the pieces' own bases are used now
  M.set('p1089', { shape: undefined }); for (const i of ['p1092', 'p1104', 'p1111', 'p1112', 'p1087', 'p1100', 'p1106', 'p1132', 'p445']) M.set(i, { shape: undefined, solid: undefined });
  // the restrooms: the signs hang over their doors in the lobby (they lay on the floor inside), the toilets stand back against the wall
  M.set('p310', { y: 1449 }).set('p311', { y: 1449 });
  for (const i of [435, 436, 437, 441, 442, 443]) M.set('p' + i, { y: 1587, rot: 180, shape: undefined, solid: undefined });
  M.set('p1115', { y: 1231 }).set('p1126', { y: 1249 });     // the nurse's washbasin and the break room's fridge back against the wall
  M.set('p1137', { x: 1292, y: 2094 });                  // the hydrant on the kerbed island at the lot's corner, out from behind the hedge
  M.rm('a429', 'a430').add('props', { id: 'p2w3', kind: 'sinkrow', x: 1767, y: 1540 }).add('props', { id: 'p2w4', kind: 'sinkrow', x: 1927, y: 1540 });   // washbasins with taps and a mirror, as in the Warehouse
  M.set('a296', { color: '#7a3a2a', color2: '#e0b860', options: { pat: 1, fringe: 1 } });   // the reading rug in the corner of the big classroom looked like a chalkboard lying on the floor
  // the hall: the banner over the lockers on the side people see; each drinking fountain on the wall in a gap of the lockers; the torn-off locker clear of the row
  M.set('p309', { y: 1095 });
  M.split('a263', 'a263b', [{ w: 240 }, { x: 2146, w: 144 }]).set('p517', { x: 2134, y: 1101, shape: undefined });
  M.split('a260', 'a260b', [{ w: 84 }, { x: 1440, w: 60 }]).set('p516', { x: 1428, y: 1101, shape: undefined });
  M.set('p446', { x: 2186, y: 1132, shape: undefined }).set('p445', { x: 1236, y: 1132 });
  M.set('vxbo', { y: 735.4 }).set('vxbn', { y: 800 });                // the van behind the lower car next to it, so that it hides none of it
};

// ---------------------------------------------------------------- the Warehouse
DO.warehouse = M => {
  M.rm('p233');                                           // the big green Highway Entrance sign
  M.rm('py7');                                            // a barrel shut inside the red container, never seen
};

// ---------------------------------------------------------------- Hometown Market
DO.market = M => {
  // the produce department: one island a row in the middle of its green floor, 40 px or more between them and 48 or more to the wall (they stood 13 px off the
  // wall, 12 px apart): the slanted stands back to back, round stands in tiers, a farm cart, melon bins
  const X = 2054, rows = [1258, 1340, 1422, 1504, 1586, 1668, 1750, 1832];
  [['p310', 'p311', 0], ['p314', 'p315', 2], ['p318', 'p319', 4], ['p322', 'p323', 6]].forEach(([a, b, r]) => M.set(a, { x: X, y: rows[r] + 18 }).set(b, { x: X, y: rows[r] - 18, rot: 180 }));
  M.rm('p312', 'p313', 'p316', 'p317', 'p320', 'p321', 'p324', 'p325');
  const round = (id, x, r, c) => M.add('props', { id, kind: 'prodround', x, y: rows[r] + 22, color: c });
  round('p2r1', 2004, 1, '#e0782a'); round('p2r2', 2090, 1, '#c8302a'); round('p2r3', 2004, 7, '#5a9a3a'); round('p2r4', 2090, 7, '#8a4ab0');
  M.add('props', { id: 'p2k1', kind: 'prodcart', x: X, y: rows[3] + 15 });
  M.add('props', { id: 'p2b1', kind: 'prodbin', x: 2010, y: rows[5] + 18, color: '#3f8a44' }).add('props', { id: 'p2b2', kind: 'prodbin', x: 2092, y: rows[5] + 18, color: '#e8862a' });
  M.rm('p251');                                           // the bread rack in the way between the deli and the bakery
  // the restrooms: a real east wall (the women's room was open to the office behind the sinks), tiled walls that show against the pale floor, open doorways
  // under a lintel (the door leaves lay over the toilets seen through the faded wall), a sign with a figure over each
  M.set('w70', { style: 'door' }).set('w72', { style: 'door' }).set('w71', { style: 'tilewall', color: '#6f9fb0' }).set('w74', { style: 'tilewall', color: '#6f9fb0' });
  M.add('walls', { id: 'w73', x: 860, y: 1907, w: 6, h: 133, style: 'wall' }).add('walls', { id: 'w73t', x: 858, y: 1913, w: 2, h: 124, style: 'tilewall', color: '#6f9fb0' }).add('walls', { id: 'w68t', x: 623, y: 1913, w: 2, h: 124, style: 'tilewall', color: '#6f9fb0' });
  M.set('p355', { x: 649, y: 1899 }).set('p360', { x: 834, y: 1899 });
  // the drive-up pharmacy's sign was wider than the strip it stood on: half of it was inside the store. A solid monument sign that fits between the lane and the wall
  M.set('p491', { kind: 'monosign', x: 238, text: 'DRIVE|UP RX' });
  M.set('p473', { x: 2098 }).set('p480', { x: 1968, y: 2060 });   // the hours sign clear of the trash can; the newspaper box hidden behind it to the wall by the door
  M.set('p397', { y: 1617 }).set('p396', { y: 1257 });    // two carts out of the shelves
  // own sweep: the Warehouse's washbasins (mirror, taps) for the plain counters; stacks that stood in each other
  M.rm('a354', 'a359').add('props', { id: 'p2w1', kind: 'sinkrow', x: 739, y: 2025 }).add('props', { id: 'p2w2', kind: 'sinkrow', x: 850, y: 2025 });
  M.set('p210', { x: 950, y: 870 }).set('p211', { x: 956 }).set('p175', { x: 2068, y: 624 }).set('p171', { y: 620 }).set('v695', { y: 2340 });
  M.set('p218', { y: 773 }).set('p219', { y: 773 }).set('p339', { x: 531, y: 1704, rot: 90 }).set('p364', { x: 880, y: 2010, rot: 270 }).set('p363', { y: 2011, rot: 180 });   // cabinets, files and the safe with their backs to a wall
};

// ---------------------------------------------------------------- Main Street
DO.mainst = M => {
  const left = (what, L) => { if (L.length && !quiet) console.log('  ' + what + ': left, only partly inside: ' + L.map(q => q.id + ' ' + (q.kind || q.style)).join(', ')); };
  // ---- houses taken out whole, open grass left (the map's ground); the walk to each front door and its mailbox are outside the box
  left('west lots', M.clear([0, 1405, 367, 2033], { keep: ['p2029', 'p2086'] })); M.rm('l2015', 'l2076', 'p2016', 'p2077');             // 14 white and yellow, left of the police station
  left('green house', M.clear([0, 617, 366, 926], { keep: ['p1897', 'p1900', 'p1958'] })); M.rm('l1886', 'p1887');                       // 16 the green house by the lumber yard: the light blue house's back yard
  M.set('p1900', { x: 128, y: 772 }).set('p1958', { x: 262, y: 884 });
  left('east of the gas station', M.clear([3137, 617, 3488, 1163], { keep: ['p2144', 'd2846'] })); M.rm('l2134', 'l2198', 'p2135', 'p2199'); // 23 yellow and blue
  left('east of the park', M.clear([3140, 1405, 3488, 2033], { keep: ['p2339'] })); M.rm('l2271', 'l2330', 'p2272', 'p2331');               // 27, 28
  M.set('apk7s1', { w: 326 });                            // the alley's sidewalk ends with the park now
  // ---- City Hall and the theater
  M.set('p2702', { x: 1802, y: 1207 }).set('p2703', { x: 1968, y: 1364 });      // 1 the street signs at their corner (Oak St stood under the marquee, Main St behind a tree)
  M.set('x2804', { kind: 'blaze', x: 2250, y: 1246, size: 0.62, options: { fl: 1, glow: 1, smoke: 1, up: 20 } }).rm('x2805').add('effects', { id: 'p2fx1', kind: 'blaze', x: 2264, y: 1238, size: 0.32, options: { fl: 1, glow: 0, smoke: 0, up: 16 } });                 // 2 the crash burns at the two hoods
  M.add('decals', { id: 'p2sc1', kind: 'scorch', x: 2252, y: 1262, opacity: 0.8, var: 0.4 });
  M.set('v692', { x: 2091, y: 1853, rot: 180 }).rm('lpk89', 'lpk91');            // 3 the limousine along City Hall in one long bay (its nose was in the wall)
  M.set('p693', { kind: 'parksign', x: 2091, y: 1823, text: 'RESERVED|MAYOR', color: '#24508c' });                                        // 4
  M.set('p2709', { y: 1932 }).set('p2679', { y: 1920 });  // 5 the crossing sign (solid now) and the lamp clear of the lot's driveway
  M.rm('p633');                                           // 6
  // ---- fire station, café
  M.rm('p571', 'p499').set('p572', { x: 1398, y: 1858 }); // 7, 8; the grill stood inside the grey car
  // ---- police station
  M.set('x2812', { x: 720, y: 2188, rot: 344 }).rm('p442');                      // 9, 10
  M.set('p411', { x: 827.5, y: 1704, rot: 90 });          // 11 the bench on the lobby's east wall
  M.set('p431', { kind: 'lotgateup' });                   // 12
  M.set('p440', { x: 386, y: 2016, rot: 180 }).set('p441', { x: 828, y: 2016, rot: 180 });                                                // 13 in the lot's two outer corners, turned to light it
  // ---- the lumber yard: half the stock, along its fences and corners; the way from gate to gate to the store's back door open
  M.rm('p768', 'p773', 'p774', 'p775', 'p778', 'p779');   // 15
  M.set('p765', { x: 409, y: 692 }).set('p767', { x: 409, y: 720 }).rm('p766').set('p776', { x: 398, y: 744 });
  M.set('p769', { x: 559, y: 690 }).set('p770', { x: 559, y: 685.6 }).set('p777', { x: 591, y: 722, rot: 90 });
  M.set('p780', { x: 402, y: 866 }).set('p771', { x: 450, y: 872 }).set('p772', { x: 450, y: 867.6 });
  M.set('p781', { kind: 'monosign', x: 580, y: 652, text: 'LUMBER|& GARDEN', color: '#8a2a22' });
  // ---- the north street and its lots
  for (const w of ['w1125', 'w1127', 'w1131', 'w1133', 'w1136', 'w1138', 'w1143', 'w1145', 'w1148', 'w1150']) M.set(w, { style: 'window', color: '#f4f4f0' }); // 17 shop glass from floor to ceiling in a house: windows
  M.rm('p866', 'p910', 'p911');                           // 18, 22
  M.set('p865', { kind: 'monosign', x: 790, y: 621, text: 'DINER|PARKING' });    // (solid now: off the driveway)
  // 19, 20 lights out of stalls, lanes and driveways: to the curb between two stalls, an edge, a corner
  M.set('p860', { x: 952, y: 621 }).set('p861', { x: 1402, y: 621 }).set('p920', { x: 2306, y: 621 }).set('p694', { x: 2191, y: 2040 }).set('p695', { x: 2566, y: 2040 }).set('p7_1', { x: 2801, y: 1804 }).set('p2469', { x: 2701, y: 2440 });
  M.set('p2676', { y: 1740 });                            // a street lamp in the drive-thru's exit
  M.set('p885', { y: 703 });                              // the pizza lot's tree on its island (it stood in the lane)
  // ---- Gas & Go
  M.rm('p337', 'p961').set('p335', { y: 675 }).set('p336', { y: 675 }).set('p960', { x: 2752, y: 905 });                                  // 24, 25, 26
  for (const [id, x] of [['p2gs1', 2850], ['p2gs2', 2968]]) M.add('areas', { id, kind: 'paving', x, y: 1164, w: 90, h: 48, options: { s: 'asphalt', cracks: 1, curb: 0 } });   // the way in from Main for cars
  // ---- church and graveyard
  M.rm('p2498', 'p2499').add('decals', { id: 'p2gr1', kind: 'freshgrave', x: 3402, y: 2533, var: 0.3 }).set('p2493', { x: 3402, y: 2502 }).set('p2500', { x: 3428, y: 2560 });   // 30 filled, its stone at its head
  M.set('p2453', { kind: 'monosign', x: 2962, y: 2280, text: 'HOMETOWN|CHURCH' }).set('p2454', { x: 2911, y: 2306 });
  M.set('p2471', { kind: 'gatesign', x: 3366, y: 2274, text: 'HOMETOWN|CEMETERY' }).set('l2470', { points: [[3327, 2274], [3272, 2274], [3272, 2618], [3330, 2618]] });          // an arch over the gate (a board across it, solid now, would shut it)
  // ---- the station and the houses by the railroad
  M.rm('p2555', 'p1782', 'p1704', 'l1644', 'p1781');      // 31, 32, 33, 34
  M.set('p2554', { kind: 'wallsign', x: 2257, y: 2704 }); // the station's name on its wall (its board stood in the wall, across a door)
  M.set('p2659', { x: 1772, y: 1363 });                   // a hydrant out of the bank's wall, at the curb

  // ================ the owner's "look for anything else": the rooms, checked against Dave's House ================
  // furniture stood in the middle of rooms with its front to a wall (seats looked at the backs of televisions, stoves and washbasins faced the wall behind
  // them). at(id, x, y, turn): 0 back to the north, 90 back to the east, 180 back to the south, 270 back to the west
  const at = (id, x, y, r) => M.set(id, { x, y, rot: r || undefined, shape: undefined });
  // the yellow house
  at('p1090', 737, 187, 90); at('p1091', 671, 187, 270); at('p1092', 740, 101); M.set('a1089', { x: 666, y: 152 });
  at('p1093', 776, 129); at('p1095', 833, 148, 90); at('p1097', 797, 282, 90); at('p1098', 827, 252, 90); at('p1099', 830, 195);
  M.add('props', { id: 'p2h1k', kind: 'kc_sink', x: 553, y: 122, rot: 270 });       // its kitchen had nothing in it that says so
  // the grey house with the garage
  at('p1008', 77, 119); at('p1012', 151, 262, 270); at('p1013', 205, 262, 90); at('p1014', 145, 211); at('p1015', 385, 130); at('p1016', 340.4, 130); at('p1017', 305, 121, 270); at('p1019', 391, 229); at('p1020', 397, 280, 90);
  // the red house
  at('p1313', 2142, 133); at('p1314', 2142, 139, 180); at('p1317', 2114, 305, 180); at('p1318', 2114, 262); at('p1319', 2215, 130); at('p1320', 2258, 130); at('p1322', 2264, 192); at('p1328', 2373, 224);
  // the brick house
  at('p1391', 2907.5, 135); at('p1394', 2815, 252, 90); at('p1396', 2590, 161); at('p1397', 2671.3, 146); at('p1398', 2633, 139); at('p1400', 2635, 268, 270); at('p1401', 2602.4, 217); M.set('a1399', { x: 2600, y: 250 });
  // the dark grey house
  at('p1171', 1196, 303, 180); at('p1172', 1196, 260); at('p1173', 1253, 283, 90); at('p1174', 989, 148); at('p1175', 1070, 148); at('p1176', 1040, 141); at('p1178', 986, 252); at('p1179', 1016, 222); at('p1180', 975, 292, 270); M.set('a1170', { x: 1141, y: 241 });
  // the brown house with the boarded windows
  at('p1460', 3126, 255, 270); at('p1461', 3120, 313); at('p1462', 3357, 163); at('p1463', 3305.4, 148); at('p1464', 3278.8, 141); at('p1466', 3342, 247); at('p1467', 3350, 281, 90);
  // the pink house
  at('p1238', 1465, 245, 270); at('p1239', 1459, 297); at('p1240', 1669.4, 152); at('p1241', 1640, 145); at('p1243', 1667, 247); at('p1244', 1661, 262, 90); at('p1245', 1673, 288, 90);
  // the light blue house
  at('p1936', 87, 1045, 270); at('p1937', 71, 1103); at('p1938', 278, 973); at('p1939', 237.8, 951); at('p1941', 279, 1053); at('p1942', 273, 1067, 90); at('p1943', 285, 1094, 90);
  // the two-family house
  at('p1530', 61, 2405, 270); at('p1528', 123, 2495, 90); at('p1531', 196, 2500, 90); at('p1532', 175, 2501, 270); at('p1539', 387, 2405, 90); at('p1537', 325, 2495, 270); at('p1534', 266, 2500, 90); at('p1535', 245, 2501, 270);
  // the wooden house: the fireplace on a wall, the chair before it
  M.set('w1648', { style: 'wood' }); at('p1680', 1032, 2349); at('p1682', 1032, 2412, 180); at('p1681', 1125, 2361); at('p1684', 1221.8, 2465); at('p1683', 1217, 2490, 90); at('p1686', 1222, 2387); at('p1687', 1190, 2357); M.set('a1679', { x: 1000, y: 2362 });
  // the house by the railroad with the purple trim
  at('p1819', 2571, 2345); at('p1817', 2583, 2383, 90); at('p1818', 2457, 2383, 270); at('p1813', 2578, 2453); at('p1814', 2541, 2451); at('p1815', 2583, 2478, 90); at('p1812', 2560, 2519);
  // the yellow room's house: the red tool chest was in the child's room, a bookcase now
  at('p1615', 646, 2532, 270); at('p1616', 638, 2497, 270); at('p1612', 790, 2530, 90); at('p1613', 823.4, 2373); M.set('p1614', { kind: 'bookshelf' }); at('p1614', 770, 2482, 270); at('p1619', 540, 2532, 270); at('p1620', 579, 2536, 90); at('p1621', 518, 2499, 270); at('p1623', 554, 2460, 270); at('p1624', 531.2, 2361);
  // the house with the green car
  at('p1750', 1547, 2544, 270); at('p1751', 1539, 2509, 270); at('p1753', 1641, 2405, 90); at('p1754', 1584, 2405, 270); at('p1755', 1648, 2361); at('p1756', 1421, 2544, 270); at('p1757', 1480, 2548, 90); at('p1758', 1399, 2511, 270); at('p1760', 1439, 2413); at('p1761', 1395, 2373); at('p1762', 1407, 2450, 270);
  // the station's ticket office: the desk to the ticket window, the cabinet in the corner behind it
  at('p2547', 2265, 2661, 90); at('p2548', 2282, 2629);
  // fire station: the kitchen along the lounge's north wall, table and sofa out of the way through; the bunks on walls; the panel on the wall
  at('p551', 1400, 1575); at('p552', 1441, 1573); at('p553', 1486, 1575); at('p554', 1495, 1621, 90); at('p550', 1417, 1690); at('p556', 1452, 1749); at('p555', 1437, 1811, 270); at('p548', 1502, 1419);
  // urgent care: monitors by the beds (they had the fire station's electric panels, one of them in the wall); the vending machine with its front to the room; the washbasin
  M.set('p273', { kind: 'vitals' }).set('p277', { kind: 'vitals' }); at('p273', 2219, 905); at('p277', 2437, 905); at('p289', 2221, 1056, 270); at('p292', 2515, 1144, 90);
  for (const i of [279, 280, 281, 282, 283, 284, 285, 286, 287, 288, 384, 385, 386, 387, 409, 410]) M.set('p' + i, { color: '#3a6fb5' });   // the waiting rooms' plastic chairs; the shops have wooden ones
  // the flower shop's glass-door fridge stood out on the sidewalk, through the wall: in the back room
  at('p718', 2754, 1593); at('p720', 2784, 1642);
  // the post office's back room: desks (they stood in the wall) and sorting tables along the north wall, the way from door to door and to the loading door open
  at('p745', 2938, 1575); at('p746', 3092, 1575); at('p750', 3015, 1583); at('p749', 2936, 1629); at('p753', 3122, 1606, 90); at('p756', 3120, 1650); at('p757', 3104, 1652);
  // the bank: the round steel door hung in the back way out; it stands open inside the strong room now, the safes across from it, the plant out from behind the desk
  M.set('w588', { w: 13 }).set('w589', { x: 1545, style: 'door' }).set('w590', { x: 1593, w: 49 }); at('p599', 1545, 1597, 270); at('p600', 1622, 1581); at('p601', 1625, 1613, 90); at('p606', 1544, 1419);
  // the police station's front desk ran through the wall into the captain's office: a short one that fits, its front to the door
  M.set('p383', { kind: 'rdesk_s' }); at('p383', 582, 1480, 180); at('p391', 389, 1553); M.set('p384', { y: 1468 }).set('p385', { y: 1450 }).set('p388', { x: 545, y: 1422 });
  // the hardware store: two things out of the walls
  M.set('p42', { y: 1007 }).set('p165', { x: 1443, shape: undefined }).set('v2813', { x: 1944 }).set('p2671', { x: 1967 }).set('p4_2', { x: 2098 });
  // and by the rule on backs (tools/place-audit.js --only backs: 89 pieces stood with their backs to nothing): cells, police offices, lockers, the cafe's back
  // room, the hardware store (its way from door to door clear), the theater's vending machine, the clinic's cabinets, the bank's files
  at('p404', 444, 1745, 90); at('p406', 544, 1745, 90); at('p408', 644, 1745, 90); at('p392', 511, 1478, 90); at('p395', 711, 1440, 270); at('p394', 827, 1440, 90); at('p400', 812, 1543);
  at('p469', 874, 1595); at('p470', 915, 1593); at('p471', 1002, 1603); at('p40', 389, 1030, 270); at('p43', 389, 1105, 270); at('p41', 476, 1146); at('p200', 1507, 1115, 270); at('p272', 2303, 897); at('p276', 2516, 897); at('p607', 1753, 1584, 90);
  // the street: a cone out of the police car, flowers clear of the lamp and of each other, hay clear of the planter, a flower out from under the van, the bench clear of poster and lamp
  M.set('p2797', { x: 676, y: 1338 }).set('p721', { x: 2651 }).set('p722', { x: 2731 }).set('p2774', { x: 2478 }).set('p1641', { x: 551, y: 2337 }).set('p2666', { x: 1418 });
  // the pickup in the north street's garage: against the inner wall, so that zombies too get round it (a player beside it could not be reached)
  M.set('v1390', { x: 2872, y: 230 });
  // (the owner, Dec 22) the canoe in the back yard by the railroad out; the pickup beside the light south of City Hall one stall over, so that nothing stands against the post
  M.rm('p1705').set('v7_4', { x: 2641 }).set('p2671', { y: 814 });   // (p2671: a lamp with the nose of a crashed SUV over its foot, up the sidewalk)
  // cars parked side by side, one behind the other: the tallest at the back, so that none hides the car behind it; the stall in front of the gas station's dumpster empty
  M.set('v493', { y: 1695 }).set('v494', { y: 1745 }).set('v492', { y: 1795 }).set('v957', { y: 735 }).set('v955', { y: 785 }).set('v956', { y: 835 }).set('v2466', { y: 2365 }).set('v2464', { y: 2465 }).set('v2513', { y: 2425 }).set('v2512', { y: 2475 });
};

for (const k of Object.keys(DO)) { if (only.length && !only.includes(k)) continue; const M = mapEdit(k + '.json', { dry }); DO[k](M); M.save(quiet); }
