// tools/gen/section3-stadium.js — Zombville Stadium in the 2.5D view (Section 3, Dec 22, 2026): what changes in its map file. The pieces themselves are in
// src/js/world/s3-stadium.js. Edits by id (tools/lib/map-edit.js): running it again changes nothing.
//   node tools/gen/section3-stadium.js [--dry] [--quiet]
//   then: node tools/map-normalise.js src/maps/stadium.json && node tools/check-map.js src/maps/stadium.json
'use strict';
const { mapEdit } = require('../lib/map-edit');
const A = process.argv.slice(2), M = mapEdit('stadium.json', { dry: A.includes('--dry') });
const at = (id, x, y, o) => M.set(id, Object.assign({ x, y }, o));

// ---------------------------------------------------------------- the stands
// the light banks stand on masts among the seats, near enough to the field to be in view (they lay on the map's edge), their lamps turned to the field
M.set('p20', { x: 3506, y: 318 }).set('p21', { x: 590, y: 318, rot: 328 }).set('p22', { x: 590, y: 2434, rot: 212 }).set('p23', { x: 3506, y: 2434, rot: 148 });

// ---------------------------------------------------------------- the tents
// The wards are 36 px deeper (236): two rows of cots along the walls and an 86 px lane between them (it was 52), 84 px between one tent and the next (it was 60 and 70),
// doors 84 px wide, so that the widest mini-boss (76 px) gets in and out. [tent, x, y, w, h, options]
const TENTS = { a138: [1662, 754, 380, 236], a139: [2106, 754, 380, 236], a26: [1662, 1054, 380, 236], a27: [2106, 1054, 380, 236], a28: [1662, 1462, 380, 236], a29: [2106, 1462, 380, 236], a167: [1662, 1762, 380, 236], a461: [3358, 950, 380, 236], a207: [880, 754, 440, 236], a411: [2550, 1462, 640, 372] };
for (const id in TENTS) { const [x, y, w, h] = TENTS[id], o = M.get(id).options; M.set(id, { x, y, w, h, options: Object.assign({}, o, { dw: id === 'a411' ? 100 : 84 }, id === 'a461' ? { d: 'sw' } : id === 'a207' ? { d: 'sew' } : {}) }) }
M.set('a196', { x: 2116, y: 1772, w: 360, h: 216 });   // the floor of the one that burned down

// a ward: six cots with their heads to the north wall, six to the south wall, drips between them (slot n: after the nth cot), the cart and the oxygen beside the north doorway
const CX = [30, 68, 106, 274, 312, 350], IV = { 1: 49, 2: 87, 4: 293, 5: 331 };
function ward(tent, north, south, dripN, dripS, cart, o2) {
  const [X, Y] = TENTS[tent];
  north.forEach((id, i) => at(id, X + CX[i], Y + 76)); south.forEach((id, i) => at(id, X + CX[i], Y + 160, { rot: 180 }));
  for (const id in dripN) at(id, X + IV[dripN[id]], Y + 27); for (const id in dripS) at(id, X + IV[dripS[id]], Y + 207);
  at(cart, X + 246, Y + 36); at(o2, X + 135, Y + 29);
}
ward('a26', ['p30', 'p31', 'p32', 'p33', 'p35', 'p36'], ['p37', 'p38', 'p40', 'p41', 'p43', 'p44'], { p34: 4 }, { p39: 2, p42: 4, p45: 5 }, 'p46', 'p47');
ward('a27', ['p57', 'p58', 'p60', 'p61', 'p62', 'p63'], ['p65', 'p66', 'p68', 'p69', 'p71', 'p72'], { p59: 2, p64: 5 }, { p67: 2, p70: 4, p73: 5 }, 'p74', 'p75');
ward('a28', ['p84', 'p85', 'p87', 'p88', 'p90', 'p91'], ['p93', 'p94', 'p96', 'p97', 'p99', 'p100'], { p86: 2, p89: 4, p92: 5 }, { p95: 2, p98: 4, p101: 5 }, 'p102', 'p103');
ward('a29', ['p112', 'p113', 'p114', 'p115', 'p117', 'p118'], ['p120', 'p121', 'p123', 'p124', 'p125', 'p126'], { p116: 4, p119: 5 }, { p122: 2 }, 'p127', 'p128');
ward('a167', ['p168', 'p169', 'p171', 'p172', 'p174', 'p175'], ['p176', 'p177', 'p179', 'p180', 'p182', 'p183'], { p170: 2, p173: 4 }, { p178: 2, p181: 4, p184: 5 }, 'p185', 'p186');
ward('a461', ['p462', 'p463', 'p465', 'p466', 'p468', 'p469'], ['p471', 'p472', 'p473', 'p474', 'p476', 'p477'], { p464: 2, p467: 4, p470: 5 }, { p475: 4 }, 'p478', 'p479');
// three gurneys stood across the wards' lanes: outside now, where they were pushed to
at('p48', 1950, 1310); at('p129', 2230, 2092); at('p187', 1734, 2022);
{ // surgery: the scrub sink and the two tables at the north wall, bins, a cart and the oxygen along the south wall
  const [X, Y] = TENTS.a138; at('p148', X + 54, Y + 60); at('p142', X + 100, Y + 27); at('p140', X + 124, Y + 62); at('p144', X + 252, Y + 62); at('p146', X + 276, Y + 27); at('p145', X + 298, Y + 36); at('p147', X + 336, Y + 29);
  at('p149', X + 28, Y + 218); at('p150', X + 50, Y + 218); at('p141', X + 84, Y + 200, { rot: 180 }); at('p143', X + 122, Y + 208, { rot: 180 });
}
{ // the ICU: four beds with their drips at the north wall, a crash cart opposite each
  const [X, Y] = TENTS.a139;[['p153', 'p154', 'p155', 36], ['p156', 'p157', 'p158', 92], ['p159', 'p160', 'p161', 268], ['p162', 'p163', 'p164', 324]].forEach(([b, d, c, x]) => { at(b, X + x, Y + 62); at(d, X + x + 24, Y + 27); at(c, X + x + 4, Y + 200, { rot: 180 }) });
}
{ // the supply tent: shelves along the north wall, the pallets against the walls beside the doors, the middle open
  const [X, Y] = TENTS.a207;['p208', 'p209', 'p210', 'p211', 'p212'].forEach((id, i) => at(id, X + 54 + i * 71, Y + 34)); at('p216', X + 402, Y + 48);
  [['p213', 38], ['p217', 82], ['p214', 126], ['p218', 314], ['p215', 358], ['p219', 402]].forEach(([id, x]) => at(id, X + x, Y + 218)); at('p798', X + 280, Y + 206);
}
{ // the shelter: twelve cots along each long wall, seven in the middle, two 82 px lanes and the way from door to door clear
  const N = ['p412', 'p413', 'p414', 'p415', 'p416', 'p422', 'p417', 'p418', 'p419', 'p420', 'p421', 'p427'], S = ['p432', 'p433', 'p434', 'p435', 'p436', 'p437', 'p438', 'p439', 'p440', 'p441', 'p442', 'p431'], C = ['p423', 'p424', 'p425', 'p426', 'p428', 'p429', 'p430'];
  const X = i => i < 6 ? 2582 + i * 40 : 2958 + (i - 6) * 40; N.forEach((id, i) => at(id, X(i), 1538)); S.forEach((id, i) => at(id, X(i), 1758, { rot: 180 })); C.forEach((id, i) => at(id, i < 4 ? 2664 + i * 40 : 2964 + (i - 4) * 40, 1678));
  at('p803', 3118, 1672); at('p804', 2804, 1690);
}

// ---------------------------------------------------------------- the sleeping rows
// 54 cots in the open: two double rows, head to head, and half a row at the screens, with 86 px lanes and a 90 px way across (the rows were 42 px apart), east of the wards
{
  const X = i => i < 6 ? 2588 + i * 40 : 2906 + (i - 6) * 40, R = [
    [769, 180, ['p319', 'p320', 'p322', 'p323', 'p324', 'p325', 'p326', 'p327', 'p328', 'p330', 'p331', 'p332']], [891, 0, ['p335', 'p336', 'p338', 'p339', 'p340', 'p341', 'p342', 'p344', 'p346', 'p349', 'p351', 'p352']],
    [975, 180, ['p354', 'p355', 'p356', 'p358', 'p359', 'p360', 'p361', 'p362', 'p365', 'p366', 'p368', 'p369']], [1097, 0, ['p370', 'p371', 'p372', 'p373', 'p374', 'p375', 'p378', 'p379', 'p380', 'p381', 'p382', 'p383']], [1181, 180, ['p384', 'p385', 'p386', 'p387', 'p388', 'p389']]];
  for (const [y, rot, L] of R) L.forEach((id, i) => at(id, X(i), y, rot ? { rot } : {}));
  // the screens at the heads of the last row, and one at the east end; the fires where people stood round them
  at('p391', 2612, 1258); at('p392', 2688, 1258); at('p393', 2764, 1258); at('p394', 3124, 1036, { rot: 90 }); at('p409', 3146, 836); at('p410', 3072, 1217); at('p926', 3154, 768);
  // the corner with water and chairs under its canopy, by the street
  at('p445', 3006, 1278); at('p448', 3006, 1206);['p449', 'p450', 'p451', 'p452'].forEach((id, i) => at(id, 2970 + i * 24, 1252)); at('p453', 3070, 1272); at('p454', 2420, 1304);
  // the suitcases at the ends of the rows
  [['p333', 2561, 796, { rot: 90 }], ['p350', 2561, 858, { rot: 90 }], ['p367', 2561, 1006, { rot: 90 }], ['p353', 2561, 1062, { rot: 90 }], ['p797', 2561, 1212, { rot: 90 }], ['p343', 3134, 790], ['p345', 3133, 866], ['p337', 3134, 1090], ['p363', 2812, 1214], ['p376', 3070, 1192], ['p357', 2882, 850]].forEach(q => at(...q));
}

// ---------------------------------------------------------------- the street and the camp round it
at('p600', 2688, 1316);   // the light tower that was knocked over: along the screens, out of the ward's doorway; it shines down the street
// the command post and the water canopy 72 px west, clear of ward 1's doorway
at('p273', 1394, 1280); at('p274', 1374, 1254); at('p275', 1452, 1204); at('p276', 1356, 1272, { rot: 180 }); at('p277', 1420, 1272, { rot: 180 }); at('p278', 1350, 1108); at('p280', 1542, 1280); at('p281', 1542, 1196); at('p282', 1542, 1284);
// the street's middle is the boss's running lane: the dropped suitcases lie along its edges
at('p805', 1704, 1452); at('p799', 1985, 1452); at('p802', 1520, 1306);
at('p609', 1634, 1494); at('p610', 3150, 1436); at('p923', 1400, 1504); at('p925', 2420, 2044);
// intake: the barriers' lane starts past the goalpost; staff at their desks
at('p242', 496, 1156); at('v232', 496, 1258); at('x234', 514, 1258); at('p246', 887, 1430); at('p243', 890, 1331); M.set('p255', { rot: 180 }).set('p257', { rot: 180 }).set('p260', { rot: 180 }); at('p262', 786, 1558);
// triage: the cots and the carts clear of the canopies' legs
at('p289', 918, 1612); at('p290', 958, 1612); at('p293', 938, 1548); at('p291', 999, 1548); at('p292', 1041, 1548);
// the two eastern tarps with all that is on them 46 px east, so that there is a way between the canopies (it was 30 px)
M.set('a284', { x: 1156 }).set('a286', { x: 1156 }); at('p288', 1256, 1630); at('p294', 1196, 1630); at('p295', 1236, 1630); at('p296', 1276, 1630); at('p297', 1316, 1630); at('p298', 1300, 1556); at('p318', 1116, 1470);
for (const [id, x, y] of [['d308', 1256, 1720], ['d309', 1256, 1750], ['d310', 1256, 1780], ['d311', 1256, 1810], ['d312', 1362, 1771], ['d316', 1206, 1682], ['d628', 1250, 1662], ['d656', 1230, 1542], ['d720', 1223, 1440], ['d739', 1275, 1694]]) M.set(id, { x, y });
// screening and registration: the desks apart, so that people (and what came after them) get through between them
at('p254', 650, 1210); at('p255', 650, 1235); at('p256', 770, 1210); at('p257', 770, 1235); at('p258', 664, 1590); at('p260', 674, 1610); at('p259', 784, 1590); at('p261', 632, 1566);

// ---------------------------------------------------------------- isolation
// the pen's fence runs to the stadium wall (it left a 25 px slot behind it); a second way out where its south side was pushed over; the gate hangs on its post
M.set('l455', { points: [[3280, 1340], [3280, 952], [3716, 952]] }).set('l456', { points: [[3420, 1830], [3280, 1830], [3280, 1440]] }).set('l457', { points: [[3284, 1340], [3376, 1308]] });
M.add('paths', { id: 'ls3p1', kind: 'chain', points: [[3716, 1830], [3540, 1830]] });
at('p459', 3240, 1326); at('p460', 3244, 1476); at('p924', 3250, 1226);

// ---------------------------------------------------------------- the sidelines
// benches with their backs to the stands, cameras turned to the field
at('p521', 1300, 472); at('p522', 2780, 472); at('p525', 3000, 548); at('p565', 1500, 2222); M.set('p567', { rot: 180 }).set('p568', { rot: 180 }).set('p524', { rot: 90 }).set('p571', { rot: 270 });
// supplies: the pallets by the forklift in one stack, two deep; the light tower and the fuel cans off them
['p220', 'p221', 'p222', 'p223', 'p224'].forEach((id, i) => at(id, 1170 + i * 48, 641)); at('p517', 800, 668); at('p514', 1018, 630); at('p515', 954, 628); at('p516', 944, 636); at('p231', 1400, 752); at('p230', 1432, 640, { rot: 180 });
// the portable toilets at the north wall, their doors to the camp (on the south side they opened into the wall, two of them in a dead light tower)
['p557', 'p558', 'p559', 'p560', 'p561', 'p562', 'p563'].forEach((id, i) => at(id, 2020 + i * 40, 492));
// the towers on the south side shine onto the field, not into the wall
for (const id of ['p536', 'p537', 'p538', 'p539']) M.set(id, { rot: 180 });
at('p564', 2420, 2296); at('p566', 2482, 2298); at('p538', 2660, 2280); at('p539', 3290, 2280); at('p599', 2176, 2136); at('p598', 1946, 2171);
// the last stand: wider ways between and beside the sandbags
// two more flares there, and the red lamps of the three tunnels at their mouths (they burned deep inside, under the stands)
M.add('effects', { id: 'xs3f1', kind: 'flare', x: 1976, y: 2118 }).add('effects', { id: 'xs3f2', kind: 'flare', x: 2132, y: 2134 }); at('x249', 262, 1376); at('x250', 3834, 1376); at('x251', 2048, 2410);
M.set('l572', { points: [[1930, 2222], [1930, 2190], [1992, 2190]] }).set('l573', { points: [[2104, 2190], [2166, 2190], [2166, 2222]] });

// ---------------------------------------------------------------- string lights: poles beside the doorways and at the corners of the tents, off the eaves
M.set('l24', { points: [880, 1036, 1192, 1300, 1448, 1590, 1666, 1800, 1964, 2112, 2242, 2408, 2560, 2690, 2812, 2894, 3054, 3220].map(x => [x, x === 2690 ? 1273 : 1294]) });
M.set('l25', { points: [880, 1024, 1176, 1330, 1500, 1666, 1800, 1964, 2112, 2242, 2408, 2556, 2690, 2812, 2974, 3100, 3220].map(x => [x, 1458]) });
// over the sleeping rows: along the heads of the double rows and across their ends
M.set('l329', { points: [[2560, 830], [2808, 830], [2886, 830], [3134, 830]] }).set('l347', { points: [[2560, 1036], [2808, 1036], [2886, 1036], [3138, 1036]] }).set('l364', { points: [[2560, 1244], [2808, 1244], [2952, 1178], [3062, 1178]] })
  .set('l377', { points: [[2560, 830], [2560, 1036], [2560, 1244]] }).set('l390', { points: [[3134, 830], [3138, 1036], [3062, 1178]] });

// ---------------------------------------------------------------- cables: from the generators' panels to where they are plugged in
for (const [id, ...points] of [
  ['l279', [1362, 1110], [1396, 1184], [1390, 1238]], ['l535', [1364, 1109], [1420, 1150], [1540, 1110], [1669, 1116]],
  ['l527', [712, 611], [744, 660], [752, 716], [888, 798]], ['l528', [714, 611], [752, 634], [776, 656]],
  ['l529', [1572, 621], [1612, 700], [1692, 762]], ['l530', [1574, 621], [1767, 640], [1950, 664]],
  ['l531', [2342, 621], [2380, 690], [2428, 762]], ['l532', [2344, 621], [2468, 646], [2590, 664]],
  ['l533', [3164, 611], [3264, 648], [3350, 664]], ['l534', [3162, 611], [3214, 790], [3290, 930], [3420, 958]],
  ['l543', [1332, 2261], [1240, 2284], [1150, 2276]], ['l544', [1330, 2261], [1400, 2090], [1392, 1800], [1404, 1514]],
  ['l545', [2332, 2261], [2480, 2240], [2634, 2272]], ['l546', [2974, 2261], [3030, 2160], [2990, 2003], [3010, 1828]], ['l547', [2972, 2261], [2860, 2286], [2688, 2276]]]) M.set(id, { points });

// ---------------------------------------------------------------- the blood, the bodies and the litter go with their tents
// [x, y, turn]: what lay in a tent lies in it still, in the lane or by a doorway, not under the cots
const D = {
  d49: [1877, 1190], d50: [1711, 1172], d51: [1837, 1187], d52: [1767, 1178], d53: [1869, 1172], d54: [1843, 1160], d55: [1916, 1160], d56: [1870, 1236], d641: [1950, 1180], d653: [1730, 1176], d747: [1919, 1152],
  d76: [2169, 1187], d77: [2204, 1180], d78: [2424, 1172], d79: [2261, 1160], d80: [2158, 1158], d81: [2158, 1184], d82: [2295, 1172], d83: [2236, 1179], d649: [2312, 1244], d665: [2193, 1152], d772: [2416, 1176], d774: [2175, 1190], d775: [2229, 1154],
  d104: [1943, 1570], d105: [1709, 1577], d106: [1955, 1572], d107: [1886, 1583], d108: [1885, 1590], d109: [1960, 1561], d110: [1785, 1558], d111: [1838, 1586], d619: [1722, 1590, 78], d664: [1750, 1604], d678: [1834, 1560], d734: [2006, 1566], d788: [1862, 1648], d795: [1856, 1512],
  d130: [2295, 1570], d131: [2363, 1592], d132: [2373, 1598], d133: [2427, 1570], d134: [2399, 1604], d135: [2398, 1566], d136: [2354, 1584], d137: [2356, 1580], d617: [2290, 1640], d704: [2430, 1590], d794: [2196, 1580],
  d188: [1976, 1888], d189: [1734, 1878], d190: [1831, 1859], d191: [1814, 1867], d192: [1870, 1894], d193: [1717, 1872], d194: [1883, 1863], d195: [1788, 1884], d638: [1962, 1886, 80], d659: [1772, 1876], d719: [1716, 1894], d782: [1700, 1868],
  d151: [1818, 906], d152: [1922, 916], d624: [1880, 884], d654: [1766, 884], d688: [1790, 900], d165: [2266, 912], d166: [2366, 906],
  d443: [2870, 1692], d444: [2866, 1637], d614: [3120, 1572], d644: [3050, 1584], d661: [2810, 1572], d672: [3146, 1600], d716: [2600, 1586], d732: [2809, 1589], d741: [3110, 1560], d764: [3097, 1722], d790: [2936, 1572], d793: [2606, 1712, 262],
  d480: [3418, 1073], d481: [3673, 1056], d482: [3506, 1058], d483: [3417, 1077], d484: [3484, 1080], d485: [3660, 1056], d486: [3497, 1065], d487: [3580, 1064], d679: [3388, 1082], d748: [3400, 1064], d766: [3618, 1076],
  d749: [1012, 876], d760: [1290, 884], d808: [1092, 878],
  d197: [2384, 1832], d198: [2142, 1837], d199: [2216, 1852], d200: [2353, 1801], d201: [2387, 1821], d202: [2318, 1930], d203: [2149, 1832], d612: [2250, 1806], d698: [2322, 1905], d728: [2244, 1881], d792: [2196, 1936], d810: [2250, 2032],
  // off the walls and out from under pieces that stand there now
  d264: [748, 1546], d266: [758, 1534], d271: [816, 1572], d447: [3162, 1040], d507: [3246, 1356], d621: [2090, 1318], d622: [846, 1356], d629: [3318, 1662], d640: [2158, 1022], d648: [1640, 1326], d650: [1716, 1352], d652: [958, 1652], d686: [1352, 700], d707: [1636, 1540], d725: [3148, 1452],
  d593: [1994, 2152], d596: [2008, 2130], d750: [1296, 1140], d726: [3556, 1640], d744: [3566, 1700], d730: [1696, 1884], d736: [1041, 2176], d754: [1840, 2046], d785: [3120, 1722],
  // the sleeping rows
  d321: [2632, 736, 82], d334: [2760, 733, 95], d348: [3196, 1010, 352], d395: [3176, 1160, 193], d397: [2668, 934, 82], d400: [3010, 1138, 100], d405: [2948, 735, 84], d398: [2847, 1212], d406: [2934, 1136], d399: [2526, 946], d401: [2648, 1138], d402: [2800, 1140], d753: [2708, 932],
  d396: [2610, 906], d403: [2628, 1118], d404: [2546, 960], d742: [2590, 752], d407: [2850, 1006], d408: [2972, 1126], d613: [2748, 930], d632: [2850, 1060], d636: [2640, 740], d693: [2748, 920], d703: [2880, 942], d705: [2966, 938], d791: [2706, 1140, 92]
};
for (const id in D) { const [x, y, rot] = D[id]; M.set(id, rot == null ? { x, y } : { x, y, rot }) }
// the trails of blood lead through the doorways
M.set('l811', { points: [[1880, 1858], [2036, 1882], [2104, 1900], [2190, 1960]] }).set('l812', { points: [[1712, 930], [1800, 872], [1852, 800], [1876, 716]] });
// the fires in the burned tent, each on its scorch mark, and one under the small fire in the oil by the generator that blew up
M.add('decals', { id: 'ds3s1', kind: 'scorch', x: 1732, y: 2190, rot: 20, scale: 0.7 });
at('x204', 2214, 1846); at('x205', 2388, 1824); at('x206', 2316, 1922);
// its frame, with rags of cloth on it (new kind tentx); the stretch of the pen's fence that was pushed over (new kind fencex)
M.add('props', { id: 'ps3t1', kind: 'tentx', x: 2296, y: 1988 }).add('props', { id: 'ps3f1', kind: 'fencex', x: 3482, y: 1874, rot: 5 });

// ---------------------------------------------------------------- crafting benches, their backs to a tent's wall
M.add('props', { id: 'ps3b1', kind: 'craftbench', x: 1745, y: 1307 }).add('props', { id: 'ps3b2', kind: 'craftbench', x: 976, y: 1007 }).add('props', { id: 'ps3b3', kind: 'craftbench', x: 2690, y: 1851 });

M.save(A.includes('--quiet'));
