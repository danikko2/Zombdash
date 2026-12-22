// tools/gen/section2-highway.js — Deadway Highway in the 2.5D view (Dec 22, 2026): what changes in its map file. (The drawing side is src/js/world/s2-highway.js.)
// Edits by id (tools/lib/map-edit.js): running it again changes nothing.
//   node tools/gen/section2-highway.js [--dry] [--quiet]        then: node tools/map-normalise.js src/maps/highway.json && node tools/check-map.js src/maps/highway.json
'use strict';
const { mapEdit } = require('../lib/map-edit');
const A = process.argv.slice(2), dry = A.includes('--dry'), quiet = A.includes('--quiet');
const M = mapEdit('highway.json', { dry }), line = (id, ...points) => M.set(id, { points });

// ---------------------------------------------------------------- the guard rails: more ways through (the north verge and the field in the south-east had one each)
// a torn end is bent away from the road beside the car that did it; it went through the car
line('l109', [0, 302], [166, 302]); M.add('paths', { id: 'l109b', kind: 'guardrail', points: [[270, 302], [680, 302]] });   // the way in to the desert billboard, for its crew: 104 px
line('l123', [680, 302], [688, 268]);                                    // the red sedan's break (NW): its west end …
line('l110', [864, 302], [1124, 302]); line('l124', [864, 302], [858, 262]);   // … and the east end where the tire tracks are, 100 px clear of the car
M.add('paths', { id: 'l110b', kind: 'guardrail', points: [[1228, 302], [1935, 302]] });   // a gap to walk through beside the emergency phone, 104 px
line('l125', [1935, 302], [1950, 268]); line('l111', [2135, 302], [2480, 302]); line('l126', [2135, 302], [2131, 262]);   // the blue pickup's break (NE): 91 px beside it
line('l112', [2592, 302], [2816, 302]);                                  // the maintenance gap by the second gantry: its post stood in it, 95 px clear now
line('l113', [0, 1058], [290, 1058]); line('l114', [384, 1058], [465, 1058]);   // the maintenance gap in the south-west: 94 px (70)
line('l127', [465, 1058], [474, 1094]); line('l128', [575, 1058], [560, 1090]); // the yellow SUV's break: its ends beside the car (it stays shut: the car fills it)
line('l115', [575, 1058], [1046, 1058]); line('l129', [1046, 1058], [1064, 1090]);   // the bus's break: the west end clear of the bus's tail …
line('l116', [1270, 1058], [1392, 1058]); line('l130', [1270, 1058], [1281, 1092]);  // … the east end bent out of the way: 59 px between it and the bus (28)
line('l117', [1488, 1058], [1625, 1058]);                                // under the exit sign: 96 px (80)
line('l118', [2108, 1058], [2232, 1058]); line('l119', [2328, 1058], [2478, 1058]); line('l131', [2478, 1058], [2486, 1095]);   // under the second sign: 96 px (80); the white sedan's break (SE): 88 px beside it
{ // the exit ramp: its rails stop 100 px short of the map's edge, so its foot is open to both sides (the right one curled across the ramp)
  const cut = (id, end) => { const q = M.get(id); if (q) line(id, ...q.points.filter(p => p[1] < 1700), end); };
  cut('l121', [2404.1, 1712]); cut('l122', [2508.9, 1712]);
}
{ // the ramp's road: it turned back on itself at the map's edge (straight off it now), and began with a square cut across the shoulder: the white edge line swings out to open its lane
  const q = M.get('l11'); if (q && q.points[0][0] === 1630) line('l11', [1560, 1000], [1600, 1000], [1640, 1000], [1680, 1000.2], [1720, 1001.4], ...q.points.slice(6, -1));
  M.add('paths', { id: 'hwtaper', kind: 'line', points: [[1430, 971], [1470, 987], [1510, 1008], [1545, 1025], [1576, 1030]], width: 4, color: '#ecebe4', options: { st: 'solid' } });
}
// the posts and signs that stood in the new gaps
M.set('p145', { x: 150 }).set('p146', { x: 288 }).set('p152', { x: 1084 }).set('p159', { x: 2150 }).set('p160', { x: 2244 }).set('p161', { x: 2338 }).set('p174', { x: 2456 });
M.set('p727', { x: 2432, y: 1126, rot: 344 });                           // the barricade in the sedan's break, pushed aside

// ---------------------------------------------------------------- vehicles: apart from each other, wide enough to walk past
M.set('v331', { x: 2434, y: 914 }).set('v347', { x: 2534, y: 960 }).set('v344', { x: 2658, y: 878 }).set('v340', { rot: 5.4 });   // the pile-up's green sedan, the two police cars, the ambulance (its corner stood out of its own box)
M.set('v373', { x: 2142.2, y: 1183.3 });                                 // the sedan on the ramp, against the rail: 56 px beside it (38)
M.set('d415', { x: 2600, y: 999 });                                      // the body bag from under the police car

// ---------------------------------------------------------------- the roadblock: no pocket behind the sandbags
// The humvee stood in the middle of the strip behind them and shut off the south end. It fills that end now, the work light stands against the sandbags, and the strip runs from one opening to the other
M.set('v720', { x: 2786, y: 1002, rot: 270 }).set('x721', { x: 2786, y: 1002, rot: 270 }).set('p719', { x: 2760, y: 851 });
line('l706', [2748, 640], [2748, 668]); line('l711', [2722, 644], [2722, 666]); line('l707', [2748, 693], [2748, 730]); line('l712', [2722, 695], [2722, 728]); M.set('p715', { x: 2719 });   // sandbags and wire up to the median, not into it; the barrier off the sandbags
M.set('p416', { x: 2612, y: 1040 });                                     // the hospital bed out of the opening, to the crash victims

// ---------------------------------------------------------------- things in each other or under each other
M.set('p138', { x: 1300, y: 718 }).set('p140', { x: 506, y: 651 });      // the knocked-out barriers: off the truck's cab, away from the ice cream truck's hatch
M.set('p423', { x: 592, y: 1106 }).set('p666', { x: 6, y: 1478 });       // the bags out of the yellow SUV; two bushes in one
M.set('p395', { x: 2462, y: 738 }).set('p396', { x: 2480, y: 813 });     // two cones under the fire engine
M.set('x403', { x: 2462, y: 778 }).set('x405', { x: 2491, y: 886 }).set('x408', { x: 1352, y: 528 });   // flares: from under the fire engine and the green sedan; one lay by nothing: at the fallen light

// ---------------------------------------------------------------- lights and fires on their own vehicles
// A car had two sets of hazard lights, an ambulance and the fire engine two sirens (one flat light at each end). One, at the vehicle's middle, drives all its lamps now
// (world/vehicle-lights.js), at the size every map uses; it was scaled to the vehicle's length.
const own = (x, v, twin) => { const q = M.get('v' + v); if (!q || !M.get('x' + x)) return; M.set('x' + x, { x: q.x, y: q.y, size: undefined }); if (twin) M.rm('x' + twin); };
for (const [x, v] of [[183, 182], [190, 189], [202, 201], [223, 222], [226, 225], [230, 229], [242, 241], [253, 252], [258, 257], [261, 260], [284, 283], [289, 288], [304, 303], [315, 314], [332, 331], [351, 350], [355, 354], [358, 357], [369, 368], [374, 373], [234, 233], [341, 340], [337, 336]]) own(x, v, x + 1);
for (const [x, v] of [[187, 185], [206, 204], [216, 214], [228, 225], [236, 233], [251, 250], [270, 268], [273, 272], [276, 275], [287, 286], [302, 300], [343, 340], [346, 344], [345, 344]]) own(x, v);
M.set('x339', { size: 1.25 }).set('x721', { size: 1.25 });               // the fire engine's and the humvee's headlights
M.set('x299', { x: 1222, y: 712 });                                       // the steam out of the truck's bonnet

// ---------------------------------------------------------------- the crafting bench: by hand, its back to the median, a step from where the players start
M.add('props', { id: 'hwbench', kind: 'craftbench', x: 1472, y: 716 });
M.d.playerStart = Object.assign({}, M.d.playerStart, { y: 756 });        // (saved with the rest)

M.save(quiet);
