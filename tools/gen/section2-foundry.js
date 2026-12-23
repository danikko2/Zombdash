// tools/gen/section2-foundry.js — the Black Iron Foundry in the 2.5D view (Section 2, Dec 22, 2026): what changes in its map file. The pieces themselves are in
// src/js/world/s2-foundry.js. Edits by id (tools/lib/map-edit.js): running it again changes nothing.
//   node tools/gen/section2-foundry.js [--dry] [--quiet]
//   then: node tools/map-normalise.js src/maps/foundry.json && node tools/check-map.js src/maps/foundry.json
'use strict';
const { mapEdit } = require('../lib/map-edit');
const A = process.argv.slice(2), M = mapEdit('foundry.json', { dry: A.includes('--dry') });

// ---------------------------------------------------------------- roofs: the offices' first, the hall's (higher) over it
M.add('features', { id: 'frofof', kind: 'roof', x: 616, y: 856, w: 340, h: 568, options: { v: 'flat', s: 'brick', mc: '#8a877e', ph: 8 } });
M.add('features', { id: 'frofhl', kind: 'roof', x: 956, y: 556, w: 2128, h: 1168, options: { v: 'flat', s: 'metal', mc: '#7b828b', ph: 9, rs: 'seam', h: 140 } });
{
  const U = [];
  // skylights in three rows (none over the furnaces' stacks), air handlers and fans along the ridge between them, a duct, two hatches
  for (const y of [780, 1040, 1440]) for (let i = 0; i < 7; i++) { const x = 1060 + i * 292; if (y === 780 && (i === 3 || i === 4)) continue; U.push(['sky', x, y, 56, 88]); }
  for (const x of [1210, 1940, 2670]) U.push(['ahu', x, 1238, 110, 60]);
  for (const x of [1400, 1580, 2230, 2440, 2900]) U.push(['fan', x, 1256, 24, 24]);
  for (const [x, y] of [[1010, 610], [1700, 1660], [2330, 610], [3030, 1660]]) U.push(['fan', x, y, 24, 24]);
  U.push(['duct', 1322, 1264, 76, 10], ['duct', 2052, 1264, 176, 10], ['hatch', 1010, 1660, 26, 26], ['hatch', 2960, 610, 26, 26]);
  for (const [x, y] of [[1180, 640], [1480, 640], [2560, 640], [1300, 1680], [2300, 1680]]) U.push(['vent', x, y, 6, 6]);
  U.push(['ac', 680, 930, 30, 30], ['ac', 730, 930, 30, 30], ['ahu', 800, 1090, 84, 48], ['vent', 900, 1360, 6, 6], ['vent', 700, 1340, 6, 6], ['fan', 860, 1290, 24, 24], ['hatch', 660, 1220, 26, 26]);
  U.forEach(([k, x, y, w, h], i) => M.add('features', { id: 'frh' + i, kind: 'rtu', x, y, w, h, options: { k } }));
}

// ---------------------------------------------------------------- doors that stand open, flat against the wall beside them (single and double)
for (const w of ['w65', 'w72', 'w78', 'w81', 'w84', 'w87', 'w242', 'w251']) M.set(w, { style: 'sdoor2' });
for (const w of ['w247', 'w253', 'w256', 'w259']) M.set(w, { style: 'sdoor' });

// ---------------------------------------------------------------- the shop floor
// the steel racks back against the north wall (they stood 70 px off it, a walk behind them that led nowhere)
M.set('p103', { x: 1048, y: 594 }).set('p104', { x: 1214, y: 594 }).set('p105', { y: 594 }).set('p191', { x: 2988, y: 594 });
// the welding bays: machine and gas rack behind each table, not in it; the west ones a step off the wall, so there is a way round them
for (const [t, w, g, x] of [['p106', 'p107', 'p108', 1080], ['p114', 'p115', 'p116', 1080]]) M.set(t, { x }).set(w, { x: x + 34 }).set(g, { x: x - 30 });
for (const w of ['p107', 'p110', 'p112']) M.set(w, { y: 844 }); for (const w of ['p108', 'p113']) M.set(w, { y: 844 });
for (const w of ['p115', 'p118', 'p120']) M.set(w, { y: 1024 }); for (const w of ['p116', 'p121']) M.set(w, { y: 1024 });
// lathe, two drill presses side by side, two grinders side by side: ways through between them, none too narrow
M.set('p126', { x: 1262 }).set('p127', { x: 1292 }).set('p128', { x: 1374 }).set('p129', { x: 1410 });
// gas cages with their backs to the west wall, clear of the door
M.set('p137', { x: 983, y: 1449, rot: 270 }).set('p138', { x: 983, y: 1511, rot: 270 });
// tool chests with their backs to a wall
M.set('p130', { x: 986, y: 1686, rot: 270 }).set('p131', { x: 1052, y: 1694, rot: 180 }).set('p132', { y: 1694, rot: 180 });

// ---------------------------------------------------------------- the forge
// the furnaces and the arc furnace back at the wall under their flues; the arc furnace clear of the second furnace
M.set('p141', { y: 640 }).set('p143', { y: 640 }).set('p145', { x: 2106, y: 686 }).set('x146', { x: 2106, y: 626 });
// hammer, forge, anvil: room for a smith between them (and for whoever runs through)
M.set('p158', { x: 1776 }).set('p163', { x: 1776 }).set('p160', { x: 1972 }).set('p165', { x: 1972 }).set('p161', { var: 0.9 });   // (the first quench tank steams: its var)
// the ladle in the middle of its hazard square, its melt with it
M.set('p148', { y: 1262 }).set('x149', { y: 1173 });
// the loose gas cage beside a pillar
M.set('p174', { x: 2455, y: 700 });
// smoke where something smokes: each forging furnace's flue (the model draws it out of the flue's top), the ladle's fumes, the fire barrel in the yard
M.set('x142', { x: 1800, y: 640 }).set('x144', { x: 1945, y: 640 }).set('x147', { x: 2100, y: 1250 }).set('x162', { x: 2320, y: 2120 });

// ---------------------------------------------------------------- the crafting benches, by hand: one before a pillar of the forge row, one at the north wall by the crane
M.add('props', { id: 'pbn1', kind: 'craftbench', x: 1700, y: 1326 });
M.add('props', { id: 'pbn2', kind: 'craftbench', x: 2586, y: 590 });

// ---------------------------------------------------------------- the offices: backs to the walls, room to walk
M.set('p269', { x: 790, y: 872 });                                                       // the blackboard on the brick between the two windows
M.set('p270', { x: 638, y: 892 }).set('p271', { x: 662, y: 892 }).set('p275', { x: 640, y: 1018, rot: 270 });
M.set('p278', { y: 1222, rot: 180 }).set('p279', { x: 926, y: 1222, rot: 180 }).set('p280', { x: 940, y: 1088, rot: 90 });
M.set('p282', { x: 832, y: 1260 }).set('p283', { x: 906, y: 1266 }).set('p286', { x: 640, y: 1388, rot: 270 }).set('p285', { x: 802 });
M.set('p287', { x: 936, y: 1362 }).set('p288', { x: 896, y: 1350 });
for (const q of M.d.decals) if (q.kind === 'sheetbody') M.set(q.id, { x: 750 });          // the covered body beside the table, not half under a chair

// ---------------------------------------------------------------- outside
// the tanks turned: their valves to the yard, not into the wall; the propane cage and the jerry cans too
M.set('p374', { y: 502, rot: 180 }).set('p375', { y: 502, rot: 180 }).set('p377', { y: 536, rot: 180 }).set('p376', { y: 548 });
// the lot's lamp by the crash: the car ran into it (the glass lies there); it stood beside the car's flank
M.set('p353', { x: 590, y: 1610 });
// the flood tower stood right before the TRUCK ENTRANCE sign: a step to the west
M.set('p396', { x: 2466 });

// a bare tree grew through the dumpster by the guard booth: beside it
M.set('p533', { x: 3062, y: 284 });

// parked cars side by side: 54 px apart a van hid half the car behind it. 66 to 72 now (as far apart as in the School's lot), in the same places and order
for (const [v, y] of [['v330', 1102], ['v332', 1172], ['v334', 1242], ['v338', 1400], ['v340', 1470], ['v341', 1498], ['v343', 1567], ['v345', 1636], ['v331', 1108], ['v335', 1178], ['v336', 1246], ['v337', 1312], ['v339', 1380]]) M.set(v, { y });

M.save(A.includes('--quiet'));
