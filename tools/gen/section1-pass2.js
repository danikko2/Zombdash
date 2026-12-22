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
  // (the rows' lines are y 640, 704, 768 …), the fourth at the lot's west edge
  M.set('pxb1', { y: 672 }).set('pxb2', { y: 928 }).set('pxb3', { y: 1312 }).set('pxb4', { x: 14, y: 1568, rot: 90 });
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
  M.set('p1105', { x: 989.5, y: 1528, rot: 270, shape: undefined }).set('p1110', { x: 1262.5, y: 1574, rot: 90, shape: undefined });
  // boxes measured on the old flat pictures: the pieces' own bases are used now
  M.set('p1089', { shape: undefined }); for (const i of ['p1092', 'p1104', 'p1111', 'p1112', 'p1087', 'p1100', 'p1106', 'p1132', 'p445']) M.set(i, { shape: undefined, solid: undefined });
  // the restrooms: the signs hang over their doors in the lobby (they lay on the floor inside), the toilets stand back against the wall
  M.set('p310', { y: 1449 }).set('p311', { y: 1449 });
  for (const i of [435, 436, 437, 441, 442, 443]) M.set('p' + i, { y: 1615, shape: undefined, solid: undefined });
  M.set('p1137', { x: 1292, y: 2094 });                  // the hydrant on the kerbed island at the lot's corner, out from behind the hedge
  // the hall: the banner over the lockers on the side people see; each drinking fountain on the wall in a gap of the lockers; the torn-off locker clear of the row
  M.set('p309', { y: 1095 });
  M.split('a263', 'a263b', [{ w: 240 }, { x: 2146, w: 144 }]).set('p517', { x: 2134, y: 1101, shape: undefined });
  M.split('a260', 'a260b', [{ w: 84 }, { x: 1440, w: 60 }]).set('p516', { x: 1428, y: 1101, shape: undefined });
  M.set('p446', { x: 2186, y: 1132, shape: undefined }).set('p445', { x: 1236, y: 1132 });
};

for (const k of Object.keys(DO)) { if (only.length && !only.includes(k)) continue; const M = mapEdit(k + '.json', { dry }); DO[k](M); M.save(quiet); }
