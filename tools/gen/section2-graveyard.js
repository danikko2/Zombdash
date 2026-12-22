// tools/gen/section2-graveyard.js — the Graveyard for the 2.5D view (Section 2, Dec 22, 2026): what changes in src/maps/graveyard.json so that its pieces stand right
// (the pieces themselves: src/js/world/s2-graveyard.js). Edits by id (tools/lib/map-edit.js): running it again changes nothing.
//   node tools/gen/section2-graveyard.js [--dry] [--quiet]
//   then: node tools/map-normalise.js src/maps/graveyard.json && node tools/check-map.js src/maps/graveyard.json
'use strict';
const { mapEdit } = require('../lib/map-edit');
const A = process.argv.slice(2), M = mapEdit('graveyard.json', { dry: A.includes('--dry') });

// ---------------------------------------------------------------- the chapel
// a slate hip roof over its walls; its two doorways get doors
M.add('features', { id: 'f_chapel', kind: 'roof', x: 127, y: 127, w: 426, h: 336, options: { c: 'grey', s: 'metal', p: 42 } });
M.set('w329', { style: 'sdoor2' }).set('w332', { style: 'sdoor2' });
// the bell tower stood behind the altar wall, 60 px from the map's top edge: the camera stops at that edge, so nobody ever saw more of it than its foot. It stands at
// the chapel's front corner now, beside the door; the candle that stood on it stands at its foot (behind the wall it shone on the altar)
M.set('p347', { x: 163, y: 525 }).set('p54', { x: 207, y: 534 });
// the pews: a little shorter and off the walls, so people can walk along both side walls and behind the last row
[[188, 226, 286], [189, 454, 286], [190, 226, 332], [191, 454, 332], [192, 226, 378], [193, 454, 378], [194, 226, 424], [195, 454, 424]].forEach(([i, x, y]) => M.set('p' + i, { x, y }));
// the two stone figures stood in the last pews: on both sides of the altar, between its windows
M.set('p280', { x: 231, y: 152 }).set('p281', { x: 449, y: 152 });
M.set('p353', { x: 414, y: 256 }).set('p354', { x: 298, y: 257 });       // the coffins clear of the first pews
M.set('p262', { x: 860 });                                               // the lamp off the lot's yellow line, on its edge

// the walls met 3 px short of the outer corners (flat, nobody saw it): a sliver of the floor inside showed through each
M.set('w319', { x: 127, w: 60 }).set('w327', { w: 60 }).set('w328', { x: 127, w: 179 }).set('w330', { w: 179 });
M.set('w368', { x: 747, w: 121 }).set('w369', { w: 121 }).set('w370', { x: 747, w: 121 }).set('w371', { w: 121 });

// ---------------------------------------------------------------- the crypt
// an unseen roof: its walls are a room's walls (the near ones go see-through for whoever is inside); it stays open to the sky
M.add('features', { id: 'f_crypt', kind: 'roof', x: 747, y: 787, w: 306, h: 226, options: { v: 'none' } });
M.add('features', { id: 'f_cryptsky', kind: 'noceil', x: 747, y: 787, w: 306, h: 226 });   // no ceiling all the same: nothing crawls over it, and big mini-bosses come in as before
M.set('p377', { x: 764, y: 814 }).set('p378', { x: 1036, y: 814 }).set('p379', { x: 764, y: 1005 }).set('p380', { x: 1036, y: 1005 });   // the columns into the corners
M.set('d396', { x: 872, y: 963 });                                      // bones that lay half under a sarcophagus
M.set('p395', { x: 945, y: 898 });                                      // a candle out from under a broken lid
M.set('x386', { y: 889 });                                               // the fire in its bowl (the bowl draws it)
// the crafting bench stood in the middle of the main path: against the crypt's south wall, a few steps from the start
M.add('props', { id: 'p_bench', kind: 'craftbench', x: 996, y: 1037 });

// ---------------------------------------------------------------- the dug-up graves
// crosses at the heads of the pits, the coffins beside them (one lay over a pit), heaps nobody walks through
M.set('p413', { x: 198 }).set('p416', { x: 313 }).set('p419', { x: 245 });
M.set('p425', { x: 109, y: 724 }).set('p424', { x: 298, y: 797 });
M.set('p427', { x: 217, y: 768 }).set('x428', { x: 217, y: 766 });
for (const i of ['p421', 'p423', 'p437']) M.set(i, { solid: undefined });
M.set('x414', { x: 198, y: 712 }).set('x417', { x: 313, y: 694 }).set('x420', { x: 245, y: 808 }).set('x422', { x: 380, y: 770 });

// ---------------------------------------------------------------- the funeral
// the chairs that still stand face the casket; two blocks with an aisle between them, so people get through
M.set('p440', { x: 1524, y: 890, rot: 180 }).set('p441', { x: 1552, y: 890, rot: 180 }).set('p444', { x: 1520, y: 926, rot: 180 }).set('p445', { x: 1549, y: 926, rot: 180 });
M.set('p439', { x: 1492, y: 897 }).set('p442', { x: 1629, y: 894 }).set('p443', { x: 1661, y: 890 }).set('p446', { x: 1613, y: 929 }).set('p447', { x: 1647, y: 934 }).set('p448', { x: 1698, y: 939 }).set('p461', { x: 1722, y: 902 });
M.set('p435', { y: 836 });                                               // the canopy a step back: the open casket shows under its front edge
M.set('p459', { x: 1488, y: 962 }).set('p450', { x: 1667, y: 828 });

// ---------------------------------------------------------------- the shed, the paths, the signs
M.set('p482', { x: 1764, y: 608 }).set('p488', { x: 1746, y: 572, rot: 270 }).set('p486', { x: 1612, y: 584, rot: 90 });
M.set('x481', { x: 1639, y: 616 }).set('x484', { y: 630 });
M.set('p273', { y: 392 }).set('p272', { rot: 180 }).set('p274', { rot: 180 });   // benches off the path, facing it
M.set('p316', { y: 86 });                                                // MANSION THIS WAY: a little down, whole on the screen at the map's top edge

// ---------------------------------------------------------------- the fields
// a headstone stood in a tree's trunk, a tree grew against a lamp; two wreaths lay in the empty grass: at the feet of the stones next to them, as the others do
M.set('p285', { x: 1728, y: 148 }).set('p306', { x: 780, y: 1266 }).set('p275', { x: 222, y: 1072 }).set('p276', { x: 287, y: 1072 });

// the cobwebs hung outside their rooms' corners (their picture starts 15 px up and left of their spot): into the corners; in the crypt beside the columns that stand there
M.set('d366', { x: 148, y: 148 }).set('d367', { x: 532, y: 148 }).set('d400', { x: 768, y: 830 }).set('d401', { x: 1032, y: 830 });

M.save(A.includes('--quiet'));
