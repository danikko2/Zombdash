// tools/gen/section3-stadium.js — Zombville Stadium in the 2.5D view (Section 3, Dec 22, 2026): what changes in its map file. The pieces themselves are in
// src/js/world/s3-stadium.js. Edits by id (tools/lib/map-edit.js): running it again changes nothing.
//   node tools/gen/section3-stadium.js [--dry] [--quiet]
//   then: node tools/map-normalise.js src/maps/stadium.json && node tools/check-map.js src/maps/stadium.json
'use strict';
const { mapEdit } = require('../lib/map-edit');
const A = process.argv.slice(2), M = mapEdit('stadium.json', { dry: A.includes('--dry') });

// ---------------------------------------------------------------- the stands
// the light banks stand on masts among the seats, near enough to the field to be in view (they lay on the map's edge), their lamps turned to the field
M.set('p20', { x: 3506, y: 318 }).set('p21', { x: 590, y: 318, rot: 328 }).set('p22', { x: 590, y: 2434, rot: 212 }).set('p23', { x: 3506, y: 2434, rot: 148 });

M.save(A.includes('--quiet'));
