// tools/gen/section3-hospital.js — Zombville General's main floor in the 2.5D view (Section 3, Dec 22, 2026): what changes in its map file. The pieces themselves are in
// src/js/world/s3-hospital.js. Edits by id (tools/lib/map-edit.js): running it again changes nothing.
//   node tools/gen/section3-hospital.js [--dry] [--quiet]
//   then: node tools/map-normalise.js src/maps/hospital.json && node tools/check-map.js src/maps/hospital.json
'use strict';
const { mapEdit } = require('../lib/map-edit');
const A = process.argv.slice(2), M = mapEdit('hospital.json', { dry: A.includes('--dry') });

// A piece is placed by the middle of its model and the way its front faces: s (south, as drawn), n, w or e. Its x, y in the file is the middle of its front edge before
// it turns; D: how far the model's middle lies behind that (the same numbers as in s3Own, src/js/world/s3-hospital.js)
const D = { bookshelf: 0, chair: 7, ochair: 4, deskpc: 14, cabinet: 8, recl: 15, vending: 9, labfrz: 9, fcab: 8, kc_long: 12, kc_range: 12, kc_sink: 12, kfridge2: 14, kpantry: 8, dishmach: 15, trayrack: 9, servline: 15, drinkst: 10,
  stershelf: 8, mdrawers: 17, lockrow: 8, micro: 9, msink: 9, medcart: 10, anesth: 13, nstation: 18, admdesk: 15, wc: 14, pew: 7, tv_flat: 3, o2rack: 7, orlight: 30, mri: 37, counter: 10, rxshelf: 9, qsign: 8, gurney: 33, cotx: 29, ammo: 9, privscr: 6, xray: 9 };
const ROT = { s: 0, w: 90, n: 180, e: 270 };
function put(id, x, y, face, more) {
  const q = M.get(id); if (!q) { M.set(id, {}); return; }
  const r = ROT[face || 's'], d = D[q.kind], a = r * Math.PI / 180; if (d == null) throw new Error('no depth for ' + q.kind);
  M.set(id, Object.assign({ x: Math.round(x - d * Math.sin(a)), y: Math.round(y + d * Math.cos(a)), rot: r || undefined }, more));
}

// ---------------------------------------------------------------- doors that stand open, flat against the wall beside them (one leaf up to 64 px, two in the wider ones)
for (const w of M.d.walls) if (w.style === 'door') M.set(w.id, { style: Math.max(w.w, w.h) > 70 ? 'sdoor2' : 'sdoor' });

// ---------------------------------------------------------------- the floor that was missing in the passage from the hall to the emergency room's hall (asphalt showed)
M.add('areas', { id: 's3h_f1', kind: 'floor', x: 3904, y: 2688, w: 128, h: 256, color: '#dfe3e6', color2: '#d3d7da', options: { pt: 'tile', in: 1 } });

// ---------------------------------------------------------------- the atrium: the floor before the elevators stays free (x 1712–2144, 300 px deep); the army's things to its sides
put('p842', 1650, 2080); put('p843', 2196, 2074); put('p844', 2196, 2124); put('p772', 1660, 1890);
put('p824', 2544, 1992, 'w'); put('p825', 2544, 2024, 'w');              // two vending machines, their backs to the east wall
put('p819', 2206, 1955, 'e'); put('p820', 2274, 1955, 'w'); put('p822', 2426, 1955, 'e'); put('p823', 2494, 1955, 'w');   // chairs face their table

// the elevator that runs is the same car as in the garage below (kind pgcab, world/s3-garage.js; var over .67: its inside only), at the middle of its door sill
if (!M.get('s3h_c1')) M.add('props', { id: 's3h_c1', kind: 'pgcab', x: 1872, y: 1864, var: 0.9 });

// ---------------------------------------------------------------- the old wing: the records room (one row of shelves on the north wall, a double row in the middle)
for (let i = 0; i < 7; i++) { M.set('p' + (292 + i), { y: 86 }); put('p' + (299 + i), 372 + i * 48, 196, 'n'); M.set('p' + (306 + i), { y: 224 }); }
put('p316', 818, 260, 'w'); put('p317', 818, 288, 'w'); put('p315', 760, 172, 'n');
// the lounge: the little kitchen on its wall, the microwave on its own stand, lockers that open into the room, chairs that face the table
M.set('p341', { y: 96 }); M.set('p342', { y: 96 }); M.set('p343', { y: 100 }); M.set('p344', { x: 1040, y: 96 }); put('p345', 846, 170, 'e'); put('p346', 846, 252, 'e');
put('p348', 966, 236, 'e'); put('p349', 1034, 236, 'w');
// the wards: the cabinet on the wall, the visitor's chair faces the bed, nothing pokes through the wall south of it, the gel beside the door and not in it
for (const [cab, y, sanit, sy, vit, vy, A_, ay, B_, by] of [['p377', 782, 'p378', 652, 'p370', 917, 'p368', 714, 'p372', 854], ['p394', 1072, 'p402', 943, 'p387', 1205, 'p385', 1002, 'p389', 1142], ['p418', 1360, 'p419', 1232, 'p411', 1493, 'p409', 1290, 'p413', 1430], ['p435', 1648, 'p437', 1520, 'p428', 1781, 'p426', 1578, 'p430', 1718]]) {
  put(cab, 562, y, 'w'); M.set(sanit, { y: sy }); M.set(vit, { y: vy }); put(A_, 314, ay, 'w'); put(B_, 314, by, 'w');
}
// surgery: the shelves on the walls, the lamp over the table
for (const [y0, sh, sh2, o2, lamp, table] of [[646, 'p488', 'p489', 'p490', 'p483', 848], [1030, 'p517', 'p518', 'p519', 'p512', 1232], [1414, 'p534', 'p535', 'p536', 'p529', 1616]]) {
  put(sh, 902, y0 + 8, 's'); put(sh2, 846, y0 + 134, 'e'); put(o2, 1240, y0 + 8, 's'); put(lamp, 1066, table, 's');
}
// the cafeteria: drinks and snacks on the north wall, the line faces the people who queue, the trays at its start, the till at its end with room to pass to the kitchen's door
put('p566', 140, 1808); put('p567', 480, 1808); put('p568', 512, 1808); put('p563', 252, 2538, 'n'); put('p564', 81, 2460, 'e'); put('p565', 470, 2464, 's'); M.set('p586', { x: 704, y: 1800 });
// the kitchen: the line on the north wall under the pass, the cold and the dirty side on the east wall, the pantry on the west wall
['p599', 'p600', 'p601', 'p602', 'p603'].forEach((id, i) => put(id, 88 + i * 31, 2578)); put('p604', 261, 2578); put('p605', 320, 2578);
put('p606', 556, 2590, 'w'); put('p607', 556, 2634, 'w'); put('p608', 555, 2716, 'w'); put('p611', 80, 2700, 'e');
// the morgue: the wall of drawers on the north wall, where it can be seen
put('p628', 152, 2968); put('p629', 306, 2968);
// the chapel: the pews face the altar (they had their backs to it)
for (let i = 713; i <= 732; i++) M.set('p' + i, { rot: 90 });

// ---------------------------------------------------------------- the tower: the ICU (the visitor's chair faces the bed, the basin on the side wall)
for (const [ch, x, si, wx] of [['p1002', 2920, 'p1003', 3098], ['p1011', 3144, 'p1012', 3322], ['p1039', 3592, 'p1040', 3770]]) { put(ch, x, 332, 'n'); put(si, wx - 9, 300, 'w'); }
// its station: the desk faces the hall, the screens the nurses; the file cabinet on the wall
put('p1088', 3328, 694, 'n'); put('p1089', 3244, 886, 'n'); M.set('p1091', { x: 3244 }); put('p1090', 3416, 886, 'n'); put('p1093', 3506, 900, 'w');
// the medicine room: everything on a wall
put('p1107', 3150, 1280, 'e'); put('p1108', 3150, 1304, 'e'); put('p1109', 3150, 1327, 'e'); put('p1110', 3310, 1300, 'w'); put('p1111', 3310, 1240, 'w'); put('p1112', 3312, 1060, 'w');
// the patient rooms: the chair faces into the room, the basin and the toilet on their walls
put('p1140', 2585, 700, 'e'); put('p1147', 2585, 1284, 'e'); put('p1186', 4007, 1284, 'w'); put('p1157', 2850, 932, 's'); put('p1158', 2865, 1030, 'w');
// radiology: the operator looks through the window, the light boxes on walls and not on the window or over a door, the scanner in the middle of its room
put('p1211', 2612, 1705, 'n'); M.set('p1212', { x: 2612, y: 1681 }); put('p1253', 3272, 1716, 'w'); put('p1254', 3246, 1716, 'e'); M.set('p1255', { x: 3262, y: 1614 }); M.set('p1214', { x: 2762, y: 2046 }); put('p1256', 3408, 1810, 'w'); put('p1229', 2800, 2386, 'n');
// the lab and the pharmacy: the cold cabinets on the wall
put('p1267', 3504, 2110, 'w'); put('p1268', 3504, 2160, 'w'); put('p1290', 3832, 1616, 's'); for (const id of ['p1287', 'p1288', 'p1289']) M.set(id, { x: 3966 });
// the emergency room: check-in faces its queue, the desk behind it the waiting room; cabinet, television and vending machines on their walls
put('p1329', 2780, 3025, 'n'); put('p1332', 2780, 3086, 'n'); put('p1333', 2780, 3056, 's'); put('p1334', 2574, 3070, 'e'); put('p1341', 2575, 3300, 'e'); put('p1342', 3184, 3388, 'w'); put('p1343', 3184, 3420, 'w'); put('p1367', 3010, 2762, 'n');
put('p1380', 3416, 2808, 'w'); put('p1396', 3650, 2808, 'w'); put('p1382', 3215, 2850, 'e'); put('p1398', 3449, 2850, 'e');
put('p1470', 3616, 3176, 'n'); put('p1471', 3434, 2960, 's'); put('p1459', 4014, 3290, 'w'); put('p1460', 4016, 3372, 'w'); put('p1458', 3760, 3424, 'n');
for (const [lamp, x] of [['p1436', 3296], ['p1440', 3520], ['p1456', 3824]]) put(lamp, x, 3388, 's');

// ---------------------------------------------------------------- signs that a wall would hide or cut, alarms that had no wall or faced away
M.set('p681', { y: 2580 }); M.set('p1369', { y: 2644 }); M.set('p682', { y: 2594 }); M.set('p1612', { y: 3170 }); M.set('p694', { x: 1070, y: 3090 }); M.set('p1309', { x: 3746 }); M.set('p1611', { x: 3994 });
M.set('x1604', { y: 398 }); M.set('x1606', { x: 2800 }); M.set('x1607', { x: 3900, y: 2446 }); M.set('x1608', { y: 3160 });

// ---------------------------------------------------------------- the crafting benches: in the old wing's link hall, in the tower's hall and in the atrium beside the way in, each with its back to a wall (they stood in the middle of the halls)
M.set('p1771', { x: 956, y: 2398 }); M.set('p1772', { x: 3230, y: 1374 }); M.set('p1773', { x: 1568, y: 1826 });

// ---------------------------------------------------------------- after the first look at every room
M.set('p464', { y: 686 }); M.set('p560', { y: 712 }); M.set('p1192', { y: 696 }); M.set('p771', { x: 1936, y: 2230 });   // no strip light crosses a sign's words
M.set('x1545', { x: 1928, y: 2030 }); M.set('d769', { x: 1764 });      // the lamp hangs over the seal where the elevators open; the words beside it, not across it
M.set('p351', { y: 336 }); M.set('p665', { x: 1052, y: 2236, rot: undefined }); M.set('p1215', { x: 2862, y: 1798 });   // the television beside the window, the card rack in its shop, the light box where the open door does not cover it
M.set('x735', { y: 3478 }); M.set('x736', { y: 3618 });                 // the glow at the candle stands

// ---------------------------------------------------------------- light: nobody without a headlamp should be bitten by what they could not see on the way. A dim emergency lamp in each long dark stretch of the halls, warm light where the elevators open
for (const [id, x, y] of [['s3h_e1', 3290, 512], ['s3h_e2', 3420, 1472], ['s3h_e3', 3860, 3084], ['s3h_e4', 3648, 1210], ['s3h_e5', 704, 2432], ['s3h_e6', 3880, 1472]]) M.add('effects', { id, kind: 'softlight', x, y, size: 0.9, color: '#56657e' });
M.add('effects', { id: 's3h_e7', kind: 'softlight', x: 1824, y: 2736, color: '#7a746a' });      // the atrium's sixth ring lamp: over the way from the stairs to the elevators
for (const [id, x] of [['s3h_l1', 1768], ['s3h_l2', 1928], ['s3h_l3', 2088]]) M.add('effects', { id, kind: 'light', x, y: 1900, size: 0.9, color: '#ffd9a0' });

// ---------------------------------------------------------------- the stairwells: the flight that climbs beside the one that goes down (it was painted stripes on the floor). var: which of the four sizes
D.stairup = 83;
for (const [id, x, y, face, v] of [['s3h_u1', 250, 167, 's', 0.1], ['s3h_u2', 1018, 2773, 'n', 0.3], ['s3h_u3', 2794, 167, 's', 0.6], ['s3h_u4', 3948, 2322, 'w', 0.9]]) { if (!M.get(id)) M.add('props', { id, kind: 'stairup', x: 0, y: 0, var: v }); put(id, x, y, face); }

// ---------------------------------------------------------------- ways round (walk-map): no bay, room or stairwell with one way in that a move or a doorway can open
// the wards' curtains leave a gap at the window wall, so the two bays of a ward are one round
for (const [y, ids] of [[794, ['p373', 'p374', 'p375', 'p376']], [1082, ['p390', 'p391', 'p392', 'p393']], [1370, ['p414', 'p415', 'p416', 'p417']], [1658, ['p431', 'p432', 'p433', 'p434']]]) ids.forEach((id, i) => M.set(id, { x: 172 + i * 72, y }));
// the trauma room's screens stood from wall to wall: two between the beds, the third at the foot of the second bed
M.set('p1444', { y: 3337 }); M.set('p1445', { y: 3409 }); M.set('p1443', { x: 3500, y: 3278, rot: undefined });
// the queue's ropes stand clear of the check-in desk
M.set('p1330', { y: 2932 }); M.set('p1331', { y: 2932 });
// a second doorway for stairwell A (into the records room) and for stairwell C (into the old wing's long hall)
M.split('w279', 's3h_w1', [{ y: 64, h: 232 }, { y: 296, h: 64, style: 'sdoor', color: undefined }, { y: 360, h: 24 }]);
M.split('w695', 's3h_w5', [{ y: 2624, h: 20 }, { y: 2644, h: 64, style: 'sdoor', color: undefined }, { y: 2708, h: 242 }]);

// the monitor and the drip stand side by side at the head of their bed, not in a row that fenced off the strip between bed and wall
for (const [vit, drip] of [['p366', 'p367'], ['p370', 'p371'], ['p383', 'p384'], ['p387', 'p388'], ['p407', 'p408'], ['p411', 'p412'], ['p424', 'p425'], ['p428', 'p429']]) { M.set(vit, { x: 100 }); M.set(drip, { x: 128, y: M.get(vit).y }); }

// ---------------------------------------------------------------- ways wide enough for the big ones (tools/narrow-ways.js): every zombie follows the same paths, and where a path slips through less than
// about 50 px a mini-boss stands still. Beds and shelves right against their wall, stools under the bench, the chapel's side aisles 52 px and its middle aisle 76
put('p1613', 606, 1067); put('p1617', 2908, 867);
for (const id of ['p1261', 'p1263']) M.set(id, { y: 2186 });
for (const id of ['p1262', 'p1264']) M.set(id, { y: 2336 });
for (const id of ['p662', 'p663', 'p664']) M.set(id, { x: 893 });
// (the columns of pews make way before the double door: 66 and 71 px to walk between them there)
[329, 392, 455, 518, 581, 664, 752, 815, 878, 941].forEach((x, i) => { M.set('p' + (713 + i * 2), { x, y: 3457 }); M.set('p' + (714 + i * 2), { x, y: 3658 }); });
put('p1626', 3300, 2547); M.set('p669', { x: 1046 }); M.set('d737', { x: 495, y: 3452, rot: 90 });   // (the covered body lies between two pews, not under one)
// the atrium's lounge a step off the planter, the kiosks right beside the admissions desk, the rows of seats a step apart; the cot by the CT off its door
for (const id of ['p809', 'p811', 'p813']) M.set(id, { x: 2286 });
for (const id of ['p810', 'p812', 'p814']) M.set(id, { x: 2416 });
M.set('p815', { x: 2351 }); M.set('p816', { x: 2351, y: 2428 }); M.set('p789', { x: 1188 }); M.set('p790', { x: 1472 });
for (const [a, b, y] of [['p783', 'p784', 2330], ['p785', 'p786', 2428], ['p787', 'p788', 2526]]) { M.set(a, { x: 1236, y }); M.set(b, { y }); }
M.set('p1620', { x: 2978 });
// the tower's waiting bay: a sofa stood before the door of the X-ray room; now both face the little table, one with its back to the window
D.lounge = 14; put('p1313', 2690, 1392, 's'); put('p1314', 2584, 1470, 'e'); M.set('p1317', { x: 2690 }); M.set('p1316', { x: 2584 });

M.save(A.includes('--quiet'));
