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
  M.rm('a294').add('props', { id: 'p2fs', kind: 'flagstand', x: 1294, y: 1610 });
  // bookcases showed their books to the wall behind them: on walls they can be read from
  M.set('p1122', { x: 1303, y: 1433.5, shape: undefined }).set('p1123', { x: 1351, y: 1433.5, shape: undefined }).set('p1124', { x: 1442.5, y: 1566, rot: 90, shape: undefined });
  M.set('p1105', { x: 989.5, y: 1528, rot: 270, shape: undefined }).set('p1110', { x: 1262.5, y: 1574, rot: 90, shape: undefined }).set('p1076', { x: 2103, y: 1223.5, shape: undefined });
  // boxes measured on the old flat pictures: the pieces' own bases are used now
  M.set('p1089', { shape: undefined }); for (const i of ['p1092', 'p1104', 'p1111', 'p1112', 'p1087', 'p1100', 'p1106', 'p1132', 'p445']) M.set(i, { shape: undefined, solid: undefined });
  // the restrooms: the signs hang over their doors in the lobby (they lay on the floor inside), the toilets stand back against the wall
  M.set('p310', { y: 1449 }).set('p311', { y: 1449 });
  for (const i of [435, 436, 437, 441, 442, 443]) M.set('p' + i, { y: 1587, rot: 180, shape: undefined, solid: undefined });
  M.set('p1137', { x: 1292, y: 2094 });                  // the hydrant on the kerbed island at the lot's corner, out from behind the hedge
  // the hall: the banner over the lockers on the side people see; each drinking fountain on the wall in a gap of the lockers; the torn-off locker clear of the row
  M.set('p309', { y: 1095 });
  M.split('a263', 'a263b', [{ w: 240 }, { x: 2146, w: 144 }]).set('p517', { x: 2134, y: 1101, shape: undefined });
  M.split('a260', 'a260b', [{ w: 84 }, { x: 1440, w: 60 }]).set('p516', { x: 1428, y: 1101, shape: undefined });
  M.set('p446', { x: 2186, y: 1132, shape: undefined }).set('p445', { x: 1236, y: 1132 });
};

// ---------------------------------------------------------------- the Warehouse
DO.warehouse = M => {
  M.rm('p233');                                           // the big green Highway Entrance sign
};

// ---------------------------------------------------------------- Hometown Market
DO.market = M => {
  // the produce department: one island a row in the middle of its green floor, 66 px and more clear on every side (they stood 13 px off the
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
  M.set('a359', { x: 843 }).set('p355', { x: 649, y: 1899 }).set('p360', { x: 834, y: 1899 });
  // the drive-up pharmacy's sign was wider than the strip it stood on: half of it was inside the store. A solid monument sign that fits between the lane and the wall
  M.set('p491', { kind: 'monosign', x: 238, text: 'DRIVE|UP RX' });
  M.set('p473', { x: 2098 }).set('p480', { x: 1968, y: 2060 });   // the hours sign clear of the trash can; the newspaper box hidden behind it to the wall by the door
  M.set('p397', { y: 1617 }).set('p396', { y: 1257 });    // two carts out of the shelves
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
};

for (const k of Object.keys(DO)) { if (only.length && !only.includes(k)) continue; const M = mapEdit(k + '.json', { dry }); DO[k](M); M.save(quiet); }
