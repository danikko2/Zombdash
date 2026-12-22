// tools/gen/section2-mansion.js — what the 2.5D pass (Section 2, Dec 22, 2026) changes in the Haunted Mansion's map file. The drawing side is
// src/js/world/s2-mansion.js. Edits by id (tools/lib/map-edit.js): running it again changes nothing.
//   node tools/gen/section2-mansion.js [--dry] [--quiet]
// then: node tools/map-normalise.js src/maps/mansion.json && node tools/check-map.js src/maps/mansion.json
'use strict';
const { mapEdit } = require('../lib/map-edit');
const A = process.argv.slice(2), M = mapEdit('mansion.json', { dry: A.includes('--dry') });

// ---------------------------------------------------------------- the buildings
// a roof over the house, one over the ballroom wing, one over the crypt (the boxes are the walls' outer edges): the walls inside them are indoor walls now
M.add('features', { id: 'fs2r1', kind: 'roof', x: 475, y: 355, w: 1610, h: 1210, options: { v: 'mansard', c: 'black', s: 'white' } });
M.add('features', { id: 'fs2r2', kind: 'roof', x: 2085, y: 675, w: 560, h: 730, options: { v: 'mansard', c: 'black', s: 'white' } });
M.add('features', { id: 'fs2r3', kind: 'roof', x: 1475, y: 35, w: 250, h: 170, options: { v: 'mansard', c: 'grey', s: 'white' } });
// chimneys over the three fireplaces and the kitchen's stoves
for (const [i, x, y] of [[1, 558, 586], [2, 538, 846], [3, 1938, 846], [4, 517, 1226]]) M.add('features', { id: 'fs2c' + i, kind: 'chimney', x, y, w: 44, h: 26 });
// the house's east wall runs along the ballroom for a part of its length: cut where the ballroom starts and ends, so that each part knows whether it looks out or in
M.split('w419', 'w419b', [{ h: 83 }, { y: 675, h: 92 }]).split('w423', 'w423b', [{ h: 317 }, { y: 1405, h: 53 }]);
// the way into the secret room gets its lintel
M.add('walls', { id: 'ws2sec', x: 677, y: 432, w: 6, h: 52, style: 'door' });

M.save(A.includes('--quiet'));
