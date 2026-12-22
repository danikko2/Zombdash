// tools/gen/section3-downtown.js — Downtown Zombville in the 2.5D view (Section 3, Dec 22, 2026): what changes in its map file. The pieces themselves are in
// src/js/world/s3-downtown.js. Edits by id (tools/lib/map-edit.js): running it again changes nothing.
//   node tools/gen/section3-downtown.js [--dry] [--quiet]
//   then: node tools/map-normalise.js src/maps/downtown.json && node tools/check-map.js src/maps/downtown.json
'use strict';
const { mapEdit } = require('../lib/map-edit');
const A = process.argv.slice(2), M = mapEdit('downtown.json', { dry: A.includes('--dry') });

// ---------------------------------------------------------------- the elevated railway: a pair of columns every 160 to 210 px, one pair at each side of every avenue,
// none in a crossing (a pair's place is the foot of its south column; the other stands 116 px north, the roadway between them is 96 px clear)
{
  const X = [76, 240, 420, 620, 820, 980, 1160, 1320, 1476, 1684, 1880, 2040, 2180, 2340, 2500, 2660, 2820, 2980, 3180, 3388, 3568, 3740];
  X.forEach((x, i) => { const id = i < 11 ? 'p' + (1341 + i) : 'elc' + (i + 1); if (i < 11) M.set(id, { x, y: 2868 }); else M.add('props', { id, kind: 'elpillar', x, y: 2868 }); });
}

// the station beside the plaza: its stairs (their place sets the platform's: x 196 px west of it to 122 east), and what stood where they stand now
M.add('props', { id: 'elst1', kind: 'elstairs', x: 1900, y: 2704 });
M.set('p1641', { x: 1716, y: 2564 }).set('p1642', { x: 2154, y: 2562 }).set('p1643', { x: 2052, y: 2718 }).set('p612', { x: 2012, y: 2592 }).set('p615', { x: 1776, y: 2598 }).set('p597', { x: 1716, y: 2340 });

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
  for (const [id, y] of [['v489', 1382], ['v1535', 2182], ['v1534', 2182], ['v1532', 2184], ['v1533', 2058], ['v1529', 1502], ['v1530', 1502], ['v1531', 1378], ['v1536', 3540], ['v1537', 3541], ['v1538', 3541], ['v1539', 3421], ['v1541', 3541]]) M.set(id, { y });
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
  at('p1813', 2338, 2046);
}

// ---------------------------------------------------------------- roofs over everything with a room under it (their looks, by id: DTUP in the map's module); wooden doors that stand open
{
  const R = { frtw: [1897, 1767, 706, 156], frbk: [1247, 1747, 156, 666], frpo: [419, 913, 392, 266], frfs: [989, 913, 303, 438], frbd: [1292, 913, 175, 438], frhl: [3009, 1145, 350, 146], frph: [2989, 1529, 390, 196], frdl: [2989, 1835, 390, 196],
    frdi: [2349, 2209, 462, 196], frco: [2349, 2501, 462, 196], frap: [3069, 2541, 230, 156], frgm: [479, 2903, 276, 136], frmm: [989, 2903, 478, 368], frbo: [1693, 2903, 478, 196], frte: [1693, 3195, 478, 196], frcb: [2349, 2903, 462, 196], frno: [2349, 3195, 462, 196],
    frgy: [2989, 3215, 390, 176], frs1: [419, 3569, 392, 176], frs2: [989, 3569, 478, 176], frs3: [1693, 3569, 478, 176], frs4: [2349, 3569, 462, 176], frs5: [2989, 3569, 390, 176] };
  for (const id in R) { const [x, y, w, h] = R[id]; M.add('features', { id, kind: 'roof', x, y, w, h, options: { v: 'flat', s: 'brick' } }); }
  for (const w of M.d.walls) if (w.style === 'door') M.set(w.id, { style: 'sdoor' });
}

M.save(A.includes('--quiet'));
