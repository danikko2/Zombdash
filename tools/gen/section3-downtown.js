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

M.save(A.includes('--quiet'));
