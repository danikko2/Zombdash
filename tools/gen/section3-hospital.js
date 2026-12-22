// tools/gen/section3-hospital.js — Zombville General's main floor in the 2.5D view (Section 3, Dec 22, 2026): what changes in its map file. The pieces themselves are in
// src/js/world/s3-hospital.js. Edits by id (tools/lib/map-edit.js): running it again changes nothing.
//   node tools/gen/section3-hospital.js [--dry] [--quiet]
//   then: node tools/map-normalise.js src/maps/hospital.json && node tools/check-map.js src/maps/hospital.json
'use strict';
const { mapEdit } = require('../lib/map-edit');
const A = process.argv.slice(2), M = mapEdit('hospital.json', { dry: A.includes('--dry') });

// ---------------------------------------------------------------- doors that stand open, flat against the wall beside them (one leaf up to 64 px, two in the wider ones)
for (const w of M.d.walls) if (w.style === 'door') M.set(w.id, { style: Math.max(w.w, w.h) > 70 ? 'sdoor2' : 'sdoor' });

M.save(A.includes('--quiet'));
