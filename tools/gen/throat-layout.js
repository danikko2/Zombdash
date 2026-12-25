// tools/gen/throat-layout.js — where everything lies in Iron Throat (map 27): its rooms, corridors, doors and windows, cut out of the rock with tools/lib/carve.js. Used by section5-throat.js (the map file)
// and by its --plan picture. One table of rooms, one of openings, one of windows; every number on a grid of 8 px. A room's look decides its floor and its walls (src/js/world/s5-throat.js, IRTLK).
'use strict';
const { carve } = require('../lib/carve');
const W = 4096, H = 4096;
// id: [x0, y0, x1, y1, look, name on the screen ('' : a stretch of another one), group (which part of the base), {cut …}]
const ROOMS = {
  // the way in
  out: [0, 3584, 248, 3840, 'ash', 'THE CRATER', 'in'], dock: [272, 3448, 920, 3952, 'dock', 'LOADING DOCK 1', 'in'], guard: [944, 3472, 1616, 3928, 'guard', 'GUARD ROOM', 'in'],
  // Broadway, south: along, then up; blocked half way by the ceiling that came down
  bws1: [1640, 3560, 2128, 3720, 'bway', 'BROADWAY', 'bw'], bws2: [1968, 2928, 2128, 3560, 'bway', '', 'bw'], bws3: [1968, 2344, 2128, 2928, 'bway', '', 'bw'],
  st1: [1720, 3000, 1944, 3128, 'rock', 'SIDE TUNNEL', 'st'], st2: [1592, 3000, 1720, 3352, 'rock', '', 'st'], st3: [1480, 3224, 1592, 3352, 'rock', '', 'st'],
  // the garrison: where they ate, slept and washed
  mess: [640, 2864, 1456, 3424, 'mess', 'MESS HALL', 'gar'], kit: [1000, 2568, 1456, 2840, 'kitchen', 'KITCHEN', 'gar'], cook: [1480, 2568, 1720, 2840, 'cook', "THE COOK'S CORNER", 'gar'],
  qcor: [496, 2184, 616, 3424, 'quarters', 'QUARTERS', 'gar'], dormA: [128, 3064, 472, 3424, 'dorm', 'DORMITORY A', 'gar'], dormB: [128, 2680, 472, 3040, 'dorm', 'DORMITORY B', 'gar'], laun: [128, 2432, 472, 2656, 'wash', 'LAUNDRY', 'gar'],
  wash: [640, 2568, 976, 2840, 'wash', 'WASHROOM', 'gar'], infi: [640, 2184, 1216, 2544, 'infirm', 'INFIRMARY', 'gar'], rec: [1240, 2184, 1760, 2544, 'rec', 'RECREATION ROOM', 'gar'], link: [1784, 2416, 1944, 2544, 'quarters', '', 'gar'],
  // the Crossing and the arms west and east
  hub: [1808, 1840, 2288, 2320, 'hub', 'THE CROSSING', 'bw', { cut: 120 }], bww: [1240, 2000, 1784, 2160, 'bway', 'BROADWAY WEST', 'bw'], bwe: [2312, 2000, 2904, 2160, 'bway', 'BROADWAY EAST', 'bw'], surf: [2520, 1720, 2840, 1976, 'dock', 'SURFACE EXIT', 'bw'],
  tele: [1400, 1848, 1656, 1976, 'office', 'TELEPHONES', 'bw'], kiss: [1696, 3744, 2064, 3952, 'guard', 'KIT ISSUE', 'bw'], fake: [2152, 2664, 2736, 2784, 'rock', 'THIS DOOR IS NOT A DOOR', 'st'],
  // the west wing
  t1: [912, 2016, 1216, 2144, 'cable', 'CABLE TUNNEL', 'west'], t2: [912, 1160, 1040, 2016, 'cable', '', 'west'], t3: [448, 1160, 912, 1288, 'cable', '', 'west'], r1: [128, 1312, 864, 2048, 'r1', 'REACTOR 1', 'west', { cut: 216 }], r1v: [496, 2072, 616, 2160, 'quarters', '', 'west'],
  // the east wing
  brigc: [2452 - 4, 2184, 2600, 2640, 'brig', 'THE BRIG', 'east'], bc1: [2312, 2184, 2424, 2320, 'cell', '', 'east'], bc2: [2312, 2344, 2424, 2480, 'cell', '', 'east'], bc3: [2312, 2504, 2424, 2640, 'cell', '', 'east'], bc4: [2624, 2184, 2736, 2320, 'cell', '', 'east'], bc5: [2624, 2344, 2736, 2480, 'cell', '', 'east'], bc6: [2624, 2504, 2736, 2640, 'cell', '', 'east'],
  e2a: [2768, 2184, 2896, 2376, 'bway', 'AIR SHAFT ROAD', 'east'], lung: [2768, 2400, 3160, 2728, 'lung', 'THE LUNG', 'east'], e2b: [3008, 2752, 3152, 2920, 'bway', '', 'east'],
  s1: [3184, 2352, 3336, 2920, 'road', 'SERVICE ROAD', 'east'], s2: [3336, 2352, 3984, 2496, 'road', '', 'east'], s3: [3840, 2136, 3984, 2352, 'road', '', 'east'], gym: [3360, 2520, 3984, 2944, 'gym', 'BOXING CLUB', 'east'],
  motor: [2152, 2944, 3336, 3728, 'motor', 'MOTOR POOL', 'east'], moff: [2520, 3752, 2880, 3952, 'office', 'DISPATCH OFFICE', 'east'], range: [3360, 3456, 3984, 3728, 'range', 'FIRING RANGE', 'east'], armo: [3360, 2968, 3984, 3432, 'armory', 'ARMORY', 'east'], pay: [3360, 3752, 3808, 3952, 'pay', 'PAYMASTER', 'east'],
  pump: [2928, 1864, 3560, 2264, 'pump', 'PUMP STATION', 'east'], p2a: [3584, 2008, 3984, 2136, 'road', '', 'east'], p2b: [3840, 1800, 3984, 2008, 'road', '', 'east'], r2: [3048, 1160, 3984, 1776, 'r2', 'REACTOR 2', 'east'],
  // behind the great door
  cmd: [1928, 1400, 2168, 1816, 'cmd', 'COMMAND', 'cmd'], radio: [1352, 1400, 1904, 1816, 'radio', 'RADIO ROOM', 'cmd'], war: [2192, 1112, 2976, 1672, 'war', 'WAR ROOM', 'cmd'], wait: [1744, 1112, 2168, 1376, 'wait', 'WAITING ROOM', 'cmd'],
  gal1: [1064, 1176, 1720, 1304, 'gallery', 'HALL OF PORTRAITS', 'cmd'], gal2: [1064, 520, 1192, 1176, 'gallery', '', 'cmd'], trop: [480, 440, 1040, 880, 'trophy', "THE GENERAL'S TROPHY ROOM", 'cmd'],
  // the General
  para: [1440, 192, 2656, 1088, 'parade', 'PARADE HALL', 'par'], gw1: [1216, 256, 1416, 544, 'gate', '', 'par'], gw2: [1216, 736, 1416, 1024, 'gate', '', 'par'], ge1: [2680, 256, 2880, 544, 'gate', '', 'par'], ge2: [2680, 736, 2880, 1024, 'gate', '', 'par'],
  l1: [2904, 336, 3248, 464, 'clean', 'STAFF ONLY', 'par'], lift: [3272, 152, 3768, 648, 'lift', 'FREIGHT LIFT', 'par']
};
// id: [x0, y0, x1, y1, door ('' : open), {…}] — a door is as wide as its opening
const NECKS = {
  gate0: [248, 3600, 272, 3824, 'rblast'], d1: [920, 3664, 944, 3760, 'rdoor'], d2: [1616, 3592, 1640, 3688, 'rdoor'],
  bwa: [1968, 3560, 2128, 3560, ''], nst: [1944, 3016, 1968, 3112, ''], d3: [1456, 3240, 1480, 3336, 'rdoor'], d4: [1336, 2840, 1432, 2864, 'rdoor'], d5: [616, 2912, 640, 3008, 'rdoor'], d6: [1456, 2640, 1480, 2736, ''],
  dA: [472, 3196 - 4, 496, 3288, 'rdoor'], dB: [472, 2816, 496, 2912, 'rdoor'], dL: [472, 2496, 496, 2592, 'rdoor'], dW: [616, 2656, 640, 2752, ''], dI: [616, 2312, 640, 2408, 'rdoor'], dR: [1216, 2312, 1240, 2408, 'rdoor'], dR2: [1760, 2432, 1784, 2528, 'rdoor'], dR3: [1944, 2432, 1968, 2528, ''],
  hs: [1968, 2320, 2128, 2344, ''], hw: [1784, 2000, 1808, 2160, ''], he: [2288, 2000, 2312, 2160, 'rblast'], great: [1936, 1816, 2160, 1840, 'rblast'],
  dT: [1216, 2032, 1240, 2128, 'rdoor'], r1n: [448, 1288, 544, 1312, 'rdoor'], r1e: [864, 1728, 912, 1824, 'rdoor'], r1s: [504, 2048, 600, 2072, ''], r1q: [504, 2160, 600, 2184, 'rdoor'],
  dsurf: [2600, 1976, 2760, 2000, ''], dTel: [1480, 1976, 1576, 2000, ''], dKis: [1784, 3720, 1880, 3744, 'rdoor'], dFak: [2128, 2680, 2152, 2776, ''], dbrig: [2480, 2160, 2576, 2184, 'rdoor'], c1: [2424, 2216, 2448, 2280, 'rcell'], c2: [2424, 2376, 2448, 2440, 'rcell'], c3: [2424, 2536, 2448, 2600, 'rcell'], c4: [2600, 2216, 2624, 2280, 'rcell'], c5: [2600, 2376, 2624, 2440, 'rcell'], c6: [2600, 2536, 2624, 2600, 'rcell'],
  de2: [2768, 2160, 2896, 2184, 'rshut'], lu1: [2768, 2376, 2896, 2400, ''], lu2: [3016, 2728, 3144, 2752, ''], dM: [3016, 2920, 3144, 2944, 'rshut'], dMn: [3200, 2920, 3328, 2944, 'rshut'], dGy: [3624, 2496, 3720, 2520, 'rdoor'], dMs: [2128, 3576, 2152, 3704, 'rshut'], dMo: [2752, 3728, 2848, 3752, 'rdoor'], dMr: [3336, 3520, 3360, 3616, 'rdoor'], dAr: [3856, 3432, 3952, 3456, 'rdoor'], dPay: [3400, 3728, 3496, 3752, 'rdoor'],
  dP: [2904, 2032, 2928, 2128, 'rdoor'], pn: [3080, 1776, 3176, 1864, 'rdoor'], pe: [3560, 2024, 3584, 2120, 'rdoor'], pr: [3864, 1776, 3960, 1800, 'rdoor'],
  dRad: [1904, 1560, 1928, 1656, 'rdoor'], dWar: [2168, 1480, 2192, 1576, 'rdoor'], dWait: [2000, 1376, 2096, 1400, 'rdoor'], dPar: [1936, 1088, 2160, 1112, 'rblast'], dGal: [1720, 1192, 1744, 1288, 'rdoor'], dTr: [1040, 600, 1064, 696, 'rdoor'],
  gW1: [1416, 288, 1440, 512, 'rblast'], gW2: [1416, 768, 1440, 992, 'rblast'], gE1: [2656, 288, 2680, 512, 'rblast'], gE2: [2656, 768, 2680, 992, 'rblast'], dL1: [2880, 352, 2904, 448, 'rdoor'], dL2: [3248, 320, 3272, 480, 'rblast']
};
// windows and grilles: a stretch of wall one sees through
const PANES = { wR1: [864, 1552, 912, 1704, 'glass'], wM: [2128, 3120, 2152, 3312, 'glass'], wA: [3336, 3080, 3360, 3240, 'glass'], hatch: [1040, 2840, 1280, 2864, 'hatch'], wOff: [2560, 3728, 2720, 3752, 'glass'], wPar: [2224, 1088, 2400, 1112, 'glass'] };
// pillars: pieces of wall standing free
const PILLARS = [];
// what the raid calls a room (src/js/raid/plan-throat.js): one or several of the above, with the openings that have no door. n: its name on the screen; a piece of a corridor may be cut: ['qcor', x0, y0, x1, y1]
const ZONES = {
  out: ['THE CRATER', ['out']], dock: ['LOADING DOCK 1', ['dock']], guard: ['GUARD ROOM', ['guard']], bws: ['BROADWAY', ['bws1', 'bws2', 'nst']], kiss: ['KIT ISSUE', ['kiss']], st: ['SIDE TUNNEL', ['st1', 'st2', 'st3']],
  mess: ['MESS HALL', ['mess']], kit: ['KITCHEN', ['kit', 'd6', 'cook']], qs: ['QUARTERS', [['qcor', 496, 2800, 616, 3424]]], qn: ['', [['qcor', 496, 2184, 616, 2800], 'dW']], dormA: ['DORMITORY A', ['dormA']], dormB: ['DORMITORY B', ['dormB']], laun: ['LAUNDRY', ['laun']], wash: ['WASHROOM', ['wash']],
  infi: ['INFIRMARY', ['infi']], rec: ['RECREATION ROOM', ['rec']], bwn: ['BROADWAY, NORTH OF THE RUBBLE', ['bws3', 'link', 'dR3', 'dFak', 'hs']], fake: ['', ['fake']], hub: ['THE CROSSING', ['hub', 'hw']], bww: ['BROADWAY WEST', ['bww', 'dTel']], tele: ['TELEPHONES', ['tele']],
  cab1: ['CABLE TUNNEL', ['t1', ['t2', 912, 1600, 1040, 2016]]], cab2: ['', [['t2', 912, 1160, 1040, 1600], 't3']], r1: ['REACTOR 1', ['r1', 'r1s', 'r1v']],
  bwe: ['BROADWAY EAST', ['bwe']], surf: ['SURFACE EXIT', ['surf', 'dsurf']], brig: ['THE BRIG', ['brigc']], bc1: ['', ['bc1']], bc2: ['', ['bc2']], bc3: ['', ['bc3']], bc4: ['', ['bc4']], bc5: ['', ['bc5']], bc6: ['', ['bc6']], lung: ['THE LUNG', ['e2a', 'lu1', 'lung', 'lu2', 'e2b']],
  motor: ['MOTOR POOL', ['motor']], moff: ['DISPATCH OFFICE', ['moff']], range: ['FIRING RANGE', ['range']], armo: ['ARMORY', ['armo']], pay: ['PAYMASTER', ['pay']], road1: ['SERVICE ROAD', ['s1', 's2']], gym: ['BOXING CLUB', ['gym']], road2: ['', ['s3', 'p2a', 'p2b']],
  pump: ['PUMP STATION', ['pump', ['pn', 3080, 1832, 3176, 1864]]], r2: ['REACTOR 2', ['r2', ['pn', 3080, 1776, 3176, 1808]]],
  cmd: ['COMMAND', ['cmd']], radio: ['RADIO ROOM', ['radio']], war: ['WAR ROOM', ['war']], wait: ['WAITING ROOM', ['wait']], gal1: ['HALL OF PORTRAITS', ['gal1']], gal2: ['', ['gal2']], trop: ["THE GENERAL'S TROPHY ROOM", ['trop']],
  para: ['PARADE HALL', ['para']], gw1: ['', ['gw1']], gw2: ['', ['gw2']], ge1: ['', ['ge1']], ge2: ['', ['ge2']], l1: ['STAFF ONLY', ['l1']], lift: ['FREIGHT LIFT', ['lift']]
};
// the zones as the plan wants them: {n, rs: boxes, p: an outline when its corners are slanted}
function zones(K) {
  const Z = {}; for (const z in ZONES) { const [n, L] = ZONES[z], rs = [], q = {}; if (n) q.n = n; for (const e of L) { if (Array.isArray(e)) { rs.push(e.slice(1)); continue; } const s = K.id[e]; if (!s) throw new Error('zone ' + z + ': no ' + e); if (s.cut) { const [a, b, c, d] = s.cut; q.p = [[s.x0 + a, s.y0], [s.x1 - b, s.y0], [s.x1, s.y0 + b], [s.x1, s.y1 - c], [s.x1 - c, s.y1], [s.x0 + d, s.y1], [s.x0, s.y1 - d], [s.x0, s.y0 + a]]; } else rs.push([s.x0, s.y0, s.x1, s.y1]); } if (rs.length === 1 && !q.p) q.r = rs[0]; else if (rs.length) q.rs = rs; Z[z] = q; }
  return Z;
}
function layout() {
  const K = carve({ width: W, height: H, grid: 8, wall: 24 });
  for (const k in ROOMS) { const [a, b, c, d, look, n, g, q] = ROOMS[k]; K.room(k, [a, b, c, d], { look, n, g, ...(q || {}) }); }
  for (const k in NECKS) { const [a, b, c, d, door, q] = NECKS[k]; if (a === c || b === d) continue; K.neck(k, [a, b, c, d], { door, ...(q || {}) }); }
  for (const k in PANES) { const [a, b, c, d, st] = PANES[k]; K.pane(k, [a, b, c, d], { style: st }); }
  for (const p of PILLARS) K.pillar(p); return K;
}
module.exports = { W, H, ROOMS, NECKS, PANES, PILLARS, ZONES, layout, zones };
