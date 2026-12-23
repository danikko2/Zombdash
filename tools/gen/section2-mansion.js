// tools/gen/section2-mansion.js — what the 2.5D pass (Section 2, Dec 22, 2026) changes in the Haunted Mansion's map file. The drawing side is
// src/js/world/s2-mansion.js. Edits by id (tools/lib/map-edit.js): running it again changes nothing.
//   node tools/gen/section2-mansion.js [--dry] [--quiet]
// then: node tools/map-normalise.js src/maps/mansion.json && node tools/check-map.js src/maps/mansion.json
'use strict';
const { mapEdit } = require('../lib/map-edit');
const A = process.argv.slice(2), M = mapEdit('mansion.json', { dry: A.includes('--dry') });
// a piece at x, y, turned (0 back to the north, 90 east, 180 south, 270 west); (x, y) is the middle of its front edge, as in the file
const at = (id, x, y, rot) => M.set(id, { x, y, rot: rot || undefined });

// ---------------------------------------------------------------- the buildings
// a roof over the house, one over the ballroom wing, one over the crypt (the boxes are the walls' outer edges): the walls inside them are indoor walls now
M.add('features', { id: 'fs2r1', kind: 'roof', x: 475, y: 355, w: 1610, h: 1210, options: { v: 'mansard', c: 'black', s: 'white' } });
M.add('features', { id: 'fs2r2', kind: 'roof', x: 2085, y: 675, w: 560, h: 730, options: { v: 'mansard', c: 'black', s: 'white' } });
M.add('features', { id: 'fs2r3', kind: 'roof', x: 1475, y: 35, w: 250, h: 170, options: { v: 'gable', c: 'grey', s: 'white' } });
// chimneys over the three fireplaces and the kitchen's stoves
for (const [i, x, y] of [[1, 558, 586], [2, 538, 846], [3, 1938, 846], [4, 517, 1226]]) M.add('features', { id: 'fs2c' + i, kind: 'chimney', x, y, w: 44, h: 26 });
// the outer walls' corners closed (5 px were open at each)
M.set('w361', { x: 475, w: 278 }).set('w381', { w: 88 }).set('w382', { x: 475, w: 58 }).set('w400', { w: 153 }).set('w814', { w: 121 }).set('w836', { w: 105 });
M.set('w49', { x: 1475, w: 250 }).set('w56', { x: 1475, w: 95 }).set('w57', { w: 95 });
// the house's east wall runs along the ballroom for a part of its length: cut where the ballroom starts and ends, so that each part knows whether it looks out or in
M.split('w419', 'w419b', [{ h: 83 }, { y: 675, h: 92 }]).split('w423', 'w423b', [{ h: 317 }, { y: 1405, h: 53 }]);
// the smashed holes: the walls beside them end 15 px sooner, the broken courses (wallbreak) stand there
M.set('w401', { h: 65 }).set('w402', { y: 515, h: 138 }).set('w51', { h: 37 }).set('w52', { y: 163, h: 37 });
// the way into the secret room gets its lintel, the foyer's opening to the gallery its arch
M.add('walls', { id: 'ws2sec', x: 677, y: 432, w: 6, h: 52, style: 'door' }).add('walls', { id: 'ws2arch', x: 1210, y: 847, w: 140, h: 6, style: 'door' });
// doors in the doorways; the gallery's keep their open arches (style door), so does the way to the dining room and the parlour
for (const i of ['w366', 'w405', 'w409', 'w420', 'w427', 'w430', 'w433', 'w436', 'w439', 'w462', 'w464', 'w467', 'w469', 'w472', 'w474', 'w477', 'w480']) M.set(i, { style: 'sdoor' });
for (const i of ['w385', 'w393', 'w422', 'w821', 'w835']) M.set(i, { style: 'sdoor2' });
// the ballroom's garden door: the windows beside it moved off, so that its two leaves have wall to lie on
M.set('w819', { h: 24 }).set('w820', { y: 908 }).set('w822', { y: 1124 }).set('w823', { y: 1172, h: 24 });
M.add('walls', { id: 'ws2g1', x: 2635, y: 956, w: 10, h: 44, style: 'stone' }).add('walls', { id: 'ws2g2', x: 2635, y: 1080, w: 10, h: 44, style: 'stone' });
M.set('d940', { y: 932 });
// the two larger patches of moonlight lie before their windows too; the fallen chandelier's two flickers under the candles that still burn on it
at('p70', 1580, 152); at('p80', 1352, 244); at('p81', 1346, 232); at('p82', 1236, 262);   // (the lantern clear of the grave's edge)
   // (the candle beside the coffin, not on it)
// blood writing on the floor so far from the wall south of it that the standing wall does not hide it
M.set('d584', { y: 672 }); M.set('d594', { y: 672 }); M.set('d640', { y: 784 }); M.set('d708', { x: 1978, y: 1148 });
// two bare trees: one grew through a drive lamp and a gate pillar, one reached over the house's corner
at('p256', 1108, 2102); at('p262', 2098, 262);
// the middle of the maze: a bench stood in a hedge, the candles at its edge. The angel and the benches have the hedge at their backs now, so that one can walk past in front of them
at('p151', 476, 1878); at('p152', 384, 1866); at('p153', 612, 1866); at('p154', 520, 1880); at('p155', 460, 1886); at('p156', 476, 1887); at('p157', 492, 1886); at('p158', 506, 1885);
M.set('d880', { y: 932 }); M.set('d881', { y: 1220 });
M.set('x685', { x: 1240, y: 1138 }); M.set('x686', { x: 1326, y: 1139 });

// ---------------------------------------------------------------- the rooms
// the library: bookcases back to the walls, the secret one swung open on its hinge (683, 484), wing chairs by the fire
at('p502', 718, 379); at('p503', 823, 420, 90); at('p504', 823, 474, 90); at('p512', 710, 488, 345); at('p522', 824, 560, 90);
M.set('d513', { x: 706, y: 442, rot: 28 }).set('d514', { x: 724, y: 456, rot: 62 });
at('p505', 580, 612); at('p506', 512, 607); at('p507', 648, 607); at('p508', 540, 672, 200); at('p509', 622, 672, 160); at('p510', 581, 704); at('p511', 584, 696);
at('p533', 580, 384); at('p534', 520, 394); at('p535', 640, 394);
// the study
at('p552', 873, 379); at('p595', 846, 440, 270); at('p596', 1030, 400); at('p553', 1104, 450, 90); at('p559', 1101, 560, 90); at('p558', 858, 585, 270); at('p557', 862, 510, 270); at('p555', 980, 526, 180);
// the nursery: the dolls look at the middle of their ring
at('p570', 1166, 392); at('p572', 1414, 421); at('p573', 1420, 520, 90); at('p598', 1300, 400);
for (const [i, r] of [[575, 90], [576, 145], [577, 215], [578, 270], [579, 325], [580, 35]]) M.set('p' + i, { rot: r });
// the master bedroom and its bathroom
at('p586', 1610, 433); at('p599', 1563, 400); at('p600', 1784, 400); at('p589', 1474, 382); at('p590', 1662, 381); at('p591', 1550, 470); at('p588', 1740, 384); at('p609', 1884, 382); at('p608', 2043, 655, 90);
at('p601', 1938, 389); at('p602', 2010, 383); at('p603', 2049, 392);
// the gallery: armour back to the wall, busts and candle stands along the other side; the runner stays free
for (const [i, x] of [[610, 540], [611, 880], [612, 1180], [613, 1400], [614, 1700], [615, 2030]]) at('p' + i, x, 761);
for (const [i, x] of [[633, 600], [634, 940], [635, 1450], [636, 1980]]) at('p' + i, x, 828, 180);
for (const i of ['p637', 'p638', 'p639']) M.set(i, { y: 840 });
// the dining room: every chair at its plate, one still knocked over; the wardrobe and the clock on the east wall, a crafting bench on the north one
at('p654', 560, 872); at('p656', 958, 1112, 90); at('p655', 964, 960, 90); at('p662', 518, 1185, 270); at('p659', 488, 900, 270); at('p660', 974, 905, 90);
for (const [i, x] of [[644, 636], [646, 683], [648, 730], [650, 777], [651, 824]]) at('p' + i, x, 1019);
for (const [i, x] of [[645, 636], [647, 683], [649, 730], [652, 824]]) at('p' + i, x, 1050, 180);
at('p653', 816, 1094, 80);
M.add('props', { id: 'ps2b1', kind: 'craftbench', x: 852, y: 877 });
// the foyer: armour, candle stands and angels stand against its walls
at('p687', 1001, 1150, 270); at('p688', 1559, 1150, 90); M.set('p689', { x: 1004 }).set('p690', { x: 1556 }); at('p691', 1180, 1537, 180); at('p692', 1380, 1537, 180); M.set('p693', { y: 1546 }).set('p694', { y: 1546 });
// the parlour: the covered sofa and chairs round the fire, off the blood trail; the piano on the west wall, a crafting bench where it stood
at('p710', 1960, 872); at('p711', 1960, 985, 180); at('p713', 1893, 940, 270); at('p712', 2027, 940, 90); at('p714', 1960, 962); at('p715', 2040, 866); at('p709', 1602, 1150, 270); M.set('p718', { x: 1612 });
M.add('props', { id: 'ps2b2', kind: 'craftbench', x: 1700, y: 877 });
// the kitchen and the pantry
at('p723', 520, 1255); at('p724', 558, 1255); at('p725', 700, 1250); at('p727', 752, 1249); at('p732', 817, 1248); at('p735', 962, 1500); at('p736', 798, 1500); M.set('x730', { x: 552, y: 1262 });
// the conservatory and the locked room
at('p742', 1705, 1540, 180); at('p802', 2058, 1520, 90); M.add('props', { id: 'ps2c1', kind: 'candle', x: 1990, y: 1444 });
// the ballroom: the grand piano across the stage with its player's chair, the other musicians beside it; the covered chairs back to the walls; chairs at their plates
at('p844', 2212, 750, 90); at('p845', 2205, 750, 270); at('p846', 2380, 762); at('p847', 2430, 756); at('p848', 2480, 762); at('p849', 2184, 788); at('p850', 2536, 788); at('p851', 2200, 721); at('p852', 2580, 721);
at('p874', 2118, 1300, 270); at('p875', 2118, 1158, 270); at('p876', 2602, 1155, 90); at('p877', 2602, 1300, 90); at('p878', 2604, 848, 90); at('p879', 2612, 745);
for (const [i, x] of [[870, 2156], [871, 2203], [872, 2297], [873, 2344]]) at('p' + i, x, 1363);
// the crypt: its door hung on the left side of the doorway, an urn off the coffin
at('p61', 1584, 231, 60); at('p73', 1497, 112);

// ---------------------------------------------------------------- the grounds
// the gate's pillars in line with the fence
M.set('p10', { y: 2183 }).set('p11', { y: 2183 });
// the front porch gets a stone balustrade (as the terrace has) that people walk round, open where the steps are
for (const [i, P] of [[1, [[1180, 1569], [1180, 1602]]], [2, [[1380, 1569], [1380, 1602]]]]) M.add('paths', { id: 'ls2p' + i, kind: 'stonewall', points: P, width: 10 });
at('p14', 1196, 1596); at('p15', 1364, 1596);
// no dead ends: gaps in the fence along the south road, a gate on each side of the family plot, a way through the maze's south-east corner
// long inner walls cut where a wall between two rooms meets them: a wall fades by how near somebody stands, and the dining room's took the foyer's staircase with it
for (const [id, cut] of [['w446', 840], ['w448', 1120], ['w450', 1440], ['w457', 980], ['w458', 1580], ['w473', 780], ['w481', 1830]]) { const w = M.get(id); if (w && w.x < cut - 1 && w.x + w.w > cut + 1) M.split(id, id + 'b', [{ w: cut - w.x }, { x: cut, w: w.x + w.w - cut }]) }
M.split('w8', 'w8b', [{ w: 300 }, { x: 400, w: 380 }, { x: 880, w: 334 }]).split('w9', 'w9b', [{ w: 434 }, { x: 1880, w: 440 }, { x: 2420, w: 588 }]);
M.split('w9c', 'w9d', [{ w: 320 }, { x: 2840, w: 168 }]);
M.set('w30', { h: 180 }).set('w31', { h: 180 }).rm('w30b', 'w31b');
M.rm('l116');

// ---------------------------------------------------------------- the ballroom: the three couples still dancing were ribs, skulls and bones laid out flat on the floor; they stand now
for (const [id, x, y, rot, old] of [['ps2k1', 2305, 1080, 30, 882], ['ps2k2', 2455, 1152, 340, 887], ['ps2k3', 2262, 1238, 115, 892]]) {
  M.add('props', { id, kind: 'skelpair', x, y, rot }); for (let i = 0; i < 5; i++) M.rm('d' + (old + i));
}

M.save(A.includes('--quiet'));
