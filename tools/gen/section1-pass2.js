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

for (const k of Object.keys(DO)) { if (only.length && !only.includes(k)) continue; const M = mapEdit(k + '.json', { dry }); DO[k](M); M.save(quiet); }
