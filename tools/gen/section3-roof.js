// tools/gen/section3-roof.js — the roof of Zombville General in the 2.5D view (Section 3, Dec 22, 2026): what changes in its map file. The pieces themselves are in
// src/js/world/s3-roof.js. Edits by id (tools/lib/map-edit.js): running it again changes nothing.
//   node tools/gen/section3-roof.js [--dry] [--quiet]
//   then: node tools/map-normalise.js src/maps/hospital-roof.json && node tools/check-map.js src/maps/hospital-roof.json
'use strict';
const { mapEdit } = require('../lib/map-edit');
const A = process.argv.slice(2), M = mapEdit('hospital-roof.json', { dry: A.includes('--dry') });
// the lit name stood on the south edge, where the view looks down on its top: on the north edge its letters can be read from the roof
M.set('p55', { x: 1024, y: 152 });
// the zombies' spawn corners stood in the parapet (check-map): just inside it
M.save(A.includes('--quiet'));
{
  const fs = require('fs'), f = require('path').join(__dirname, '../../src/maps/hospital-roof.json'), s = fs.readFileSync(f, 'utf8'), t = s.replace(/("x":(?:142|1906),"y":)1394/g, '$11372');
  if (t !== s && !A.includes('--dry')) { fs.writeFileSync(f, t); console.log('hospital-roof.json: two spawn corners moved'); }
}
