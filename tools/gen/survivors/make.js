#!/usr/bin/env node
// Survivors at screen resolution: builds src/assets/chars/ID.png and ID.json from the director's ChatGPT atlas
// (tools/gen/survivors/src/ID_atlas_raw.png: Dave's layout, 10 columns (2 idle, 8 walk) x 8 directions
// E SE S SW W NW N NE, any size, no exact pixel grid, with or without arms).
//   node tools/gen/survivors/make.js ID [--preview out.png] [--dry 1] [--src FILE] [--cols N] [--bg white] [--tol 40]
//        [--sample medoid|mean] [--core 0.7] [--sharp 0.8] [--pal 56] [--smooth 1]
// Settings per survivor are in S below (command-line options override them). The steps:
// 1. Each cell is brought down to 32x46 (the medoid colour of each pixel's footprint, or the average), the head is
//    lightly sharpened, then all frames share one palette (k-means, PAL colours), so the pixels stay crisp.
// 2. Drawn arms go (only if the survivor has a sleeve test): the game draws the arms holding the gun (chars/rig.js). The
//    sleeves are found by colour in the full-size art, closed over their pattern, grown over their outline, then shrunk
//    with the frame. Arm pixels over the body (inside the hips' width) take the body's colour from the same row; the
//    rest are cleared. An armless atlas (arms: null) skips this.
// 3. Every frame on the ground row, small bulges on the torso's sides trimmed, a one-pixel dark outline like Dave.
// 4. ID.json: cell, foot anchor, shoulder/chest geometry per direction (from the sleeves, or for an armless atlas from
//    the shoulder row and the torso's width against Dave's), body bob per frame.
// --dry 1 writes only the preview (e.g. a design sheet: --src sheet.png --cols 1 --bg white --dry 1 --preview out.png).
const fs = require('fs'), path = require('path');
const PNG = require('../../lib/png');
const ROOT = path.join(__dirname, '..', '..', '..');

// ---------- settings per survivor ----------
// src: atlas in src/; cols, dirs: layout; grid: 'auto' finds the figures (not an even grid, any cell shape), scale
// sizes them (1: a row of figures is one 46-row cell); cw widens the cell (default 32, Penny 44: her ponytail); ch makes it taller (default 46, the Mayor 52: taller than Dave) with the feet still 2 rows from the bottom and the same scale; bg: 'white' keys out a white background joined to the cell edges (tol);
// arms: the sleeve test, or null for an armless atlas:
//   big(R,G,B): a sleeve pixel in the full-size art; armY: source rows where sleeves can be; close: px the mask is
//   closed by (over a pattern's lines); minPatch: smallest sleeve patch kept; grow: px grown over the sleeve outline;
//   small(r,g,b): a sleeve pixel after shrinking (edges the mask missed); edgeY: rows where those edges are looked for;
//   cut: share of a pixel's footprint that makes it arm
// hipsY: rows that give the hips' width; headY: rows above it are sharpened; torsoY: rows smoothed;
// shoulderY: armless only, the shoulder row (default Dave's); halfK: armless only, extra width factor
const S = {
  bill: { src: 'bill_atlas_raw.png', darken: .9, cols: 10, dirs: 8, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [31, 33], headY: 23, torsoY: [22, 31],
    arms: { big: (R, G, B) => R > 70 && G < R * .5 && B < R * .45, armY: [56, 126], close: 4, minPatch: 120, grow: 3,
      small: (r, g, b) => r > 90 && g < r * .5, edgeY: [17, 33], cut: .4 } },
  susie: { src: 'susie_atlas_raw.png', darken: .9, grid: 'auto', arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [31, 33], headY: 24, torsoY: [25, 31], shoulderY: 26 },
  // Tim: 45 tall (the director, Dec 14: a little taller than Dave), as wide as before (wide .89); a 40 x 50 cell for his plume
  tim: { src: 'tim_atlas_raw.png', darken: .9, grid: 'runs', scale: .951, wide: .89, cw: 40, ch: 50, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [36, 38], headY: 24, torsoY: [25, 36], shoulderY: 25 },
  robot: { src: 'robot_atlas_raw.png', darken: .9, grid: 'runs', bg: 'white', arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [29, 30], headY: 17, torsoY: [18, 30], shoulderY: 20 },
  penny: { src: 'penny_atlas_raw.png', darken: .9, grid: 'auto', cw: 44, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [36, 38], headY: 25, torsoY: [26, 37], shoulderY: 27 },
  mayor: { src: 'mayor_atlas_raw.png', darken: 0.74, grid: 'runs', ch: 52, scale: .95, fill: { 5: 7 }, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [39, 41], headY: 24, torsoY: [25, 40], shoulderY: 26 },
  // Rebecca (starter, survivor 20): 9 columns (2 standing, 7 walking), on an off-white background
  rebecca: { src: 'rebecca_atlas_raw.png', darken: 0.78, grid: 'runs', cols: 9, bg: 'white', cw: 44, ch: 50, hairFix: 28, gaps: 12, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [35, 37], headY: 27, torsoY: [28, 35], shoulderY: 29 },
  // Leah (starter, survivor 21): 10 columns (2 standing, 8 walking), on a white background, dark curly hair in buns
  // with a blue streak (her second atlas, Dec 14; the first repeated its last frame, hence the use setting)
  // (Dec 18: the director's new sheet, the same layout: 10 columns, 2 standing and 8 walking, on white; her face sits
  // higher, chin at row 23, shoulders at row 26)
  // Not in the game since Dec 21: drawn/leah.js keeps this sheet's body and draws her walking legs, so this only runs with --force 1
  leah: { src: 'leah_atlas_raw.png', darken: 0.78, grid: 'runs', bg: 'white', scale: .92, cw: 44, ch: 50, hairFix: 25, hairDark: 110, gaps: 12, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [35, 37], headY: 25, torsoY: [27, 34], shoulderY: 26 },
  // Bret (starter, survivor 22): 9 columns (2 standing, 7 walking), on a white background, ginger hair and beard,
  // overalls over a rolled-sleeve shirt
  bret: { src: 'bret_atlas_raw.png', darken: 0.76, grid: 'runs', cols: 9, bg: 'white', scale: .911, wide: .91, cw: 44, ch: 50, gaps: 12, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [34, 36], headY: 23, torsoY: [25, 33], shoulderY: 25 },
  // Cassie (starter, survivor 23): 10 columns (2 standing, 8 walking), on a see-through background, curly red hair in
  // a bun with a red bandana, glasses, a dark apron over a red polo, jeans
  cassie: { src: 'cassie_atlas_raw.png', darken: 0.8, grid: 'runs', flatten: 1, bg: 'white', scale: 1.03, cw: 44, ch: 50, gaps: 12, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [36, 38], headY: 24, torsoY: [26, 34], shoulderY: 26 },
  // Darren (starter, survivor 24): 10 columns (2 standing, 8 walking; his third atlas: lighter boots and a gap between
  // the legs so the steps read at game size; the first stepped with one leg, the second's dark legs merged), on an off-white background, bald, a dark hoodie
  // with a backpack strap, cargo trousers, boots
  // His third sheet still stepped too little to read at game size, so he walks on Dave's legs (legsFrom), in his
  // trouser and boot colours; the director asked for Dave's walk
  // Dec 14: 45 tall (a little taller than Dave) with a smaller, narrower head: his body at scale 1.06 and wide .9 (its
  // own rows, hips at 37), his torso 2 rows longer, on Dave's full legs stretched by 1 row, at 85% of their width
  darren: { src: 'darren_atlas_raw.png', darken: .9, grid: 'runs', bg: 'white', scale: 1.06, wide: .9, legsFrom: 'dave', legSrcDim: .9, seamClip: 4, legCut: 33, legStretch: 1, bodyStretch: 2, bodyCut: 37, legW: .85,
    legMap: { '241a17': '241a17', '314463': '2a2220', '384c6d': '372f2d', '465d80': '453834', '536d91': '534641', '65432f': '674737', '80543a': '8c634c', 'bc8b65': '453834' }, cw: 44, ch: 50, gaps: 12, fringe: 12, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [37, 39], headY: 27, torsoY: [28, 36], shoulderY: 28 },
  // Jack (starter, survivor 25): 10 columns, the last a copy of the fourth, so 9 used (2 standing, 7 walking), on a light grey background, messy brown hair,
  // glasses, a blue hoodie over a striped T-shirt, black trousers
  jack: { src: 'jack_atlas_raw.png', darken: 0.78, legLong: 2, headK: .9, grid: 'runs', use: 9, bg: 'white', scale: .895, cw: 44, ch: 50, gaps: 12, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [37, 39], headY: 25, torsoY: [26, 36], shoulderY: 26 },
  // Sora (starter, survivor 26): 10 columns, the last a copy of the fourth, so 9 used (2 standing, 7 walking), on a light grey background, long dark braids,
  // an olive utility vest over a white crop top, denim shorts
  // Horseman (survivor 11, the headless horseman: a glowing jack-o'-lantern head, a high-collared black coat trimmed in
  // crimson, a cravat, a crimson cape): the director's armless ChatGPT atlas on black, 9 columns (2 standing, 7 walking)
  // and a cut-off tenth (cropW). 46 tall; no darken, already dark
  horseman: { src: 'horseman_atlas_raw.png', cropW: 1070, grid: 'runs', cols: 9, bg: 'black', tol: 5, specks: 300, scale: .884, cw: 44, ch: 50, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [36, 38], headY: 21, torsoY: [24, 36], shoulderY: 23 },
  // Rusty (survivor 12, a mechanic: a dirty red and tan cap, grey hair and moustache, navy coveralls with a name patch):
  // the director's armless ChatGPT atlas on black, 9 columns (2 standing, 7 walking) and a cut-off tenth (cropW). It
  // has four views only (right, front, left, back, each twice), so the front view stands in for front-right and
  // front-left and the back view for both back diagonals (rowOrder) until a sheet with three-quarter views comes.
  // 45 tall, slim; darkened .9
  rusty: { src: 'rusty_atlas_raw.png', darken: .9, cropW: 1120, rowOrder: [0, 1, 1, 1, 2, 3, 3, 3], grid: 'runs', cols: 9, bg: 'black', tol: 5, specks: 300, scale: .943, cw: 44, ch: 50, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [33, 35], headY: 24, torsoY: [26, 33], shoulderY: 25 },
  // Chief Mac (survivor 14, a fire chief: a red helmet with a gold FIRE CHIEF badge, a yellow turnout coat with
  // reflective stripes, navy trousers): the director's armless ChatGPT atlas on black, 9 columns (2 standing, 7 walking).
  // Its 4th row repeats his front-right view and its 8th is a plain back view, so front-left and back-right are his
  // front-right and back-left mirrored (skipRows, fill). 45 tall with his helmet; darkened .8
  mac: { src: 'mac_atlas_raw.png', darken: .8, skipRows: [3, 7], fill: { 3: 1, 7: 5 }, grid: 'runs', cols: 9, bg: 'black', tol: 5, specks: 300, scale: .943, cw: 44, ch: 50, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [37, 39], headY: 28, torsoY: [30, 37], shoulderY: 29 },
  // Scoops (survivor 13, an ice-cream man: a paper hat with a cone badge, curly blond hair, a moustache, a white shirt,
  // a red bow tie, a striped apron): the director's armless ChatGPT atlas on white, 9 columns (2 standing, 7 walking)
  // and a cut-off tenth (cropW). 45 tall; white hat and shirt, so darkened .8 (as Dr. Watts: whites still read white)
  scoops: { src: 'scoops_atlas_raw.png', darken: .8, cropW: 1310, grid: 'runs', cols: 9, bg: 'white', scale: .943, cw: 44, ch: 50, gaps: 12, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [38, 40], headY: 26, torsoY: [27, 38], shoulderY: 26 },
  // Kirk (survivor 7, long golden hair, a red beard, a black tunic with a gold cross, a red cape): the director's
  // armless ChatGPT atlas on black (keyed tightly: his tunic is near-black), 10 columns, rows starting with his front.
  // 46 tall; darkened .8 (his golden hair; the director)
  kirk: { src: 'kirk_atlas_raw.png', darken: .8, rowOrder: [2, 1, 0, 7, 6, 5, 4, 3], grid: 'runs', bg: 'black', tol: 5, specks: 300, scale: .943, cw: 44, ch: 50, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [40, 42], headY: 25, torsoY: [26, 40], shoulderY: 25 },
  // Charles (survivor 5, a bigfoot: shaggy red-brown fur, a pale chest): the director's armless ChatGPT atlas, on black
  // with no outline (bg 'black'), 10 columns, rows starting with his front (rowOrder). Keyed tightly (tol 5) so his
  // dark eyes stay, the faint dark noise that leaves cleared by specks. 47 tall, the tallest survivor; no darken
  charles: { src: 'charles_atlas_raw.png', rowOrder: [2, 1, 0, 7, 6, 5, 4, 3], grid: 'runs', bg: 'black', tol: 5, specks: 300, scale: .925, cw: 44, ch: 50, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [39, 41], headY: 23, torsoY: [25, 39], shoulderY: 24 },
  // Ken (survivor 17, a welder: red flame welding helmet with a purple visor, orange leather jacket, jeans): the
  // director's armless ChatGPT atlas (his first had arms, Dec 15), on black with no outline (bg 'black'), 9 columns (2
  // standing, 7 walking) and a cut-off tenth (cropW), rows starting with his front (rowOrder); two left-side walking
  // frames kept a sleeve and glove, so they copy their neighbours (frameFrom). 45 tall (47 face on: the helmet); no
  // darken, already darker than the darkened survivors
  ken: { src: 'ken_atlas_raw.png', cropW: 1350, frameFrom: { 4: { 6: 5, 7: 8 } }, rowOrder: [1, 4, 0, 5, 3, 7, 2, 6], grid: 'runs', cols: 9, bg: 'black', scale: .943, cw: 44, ch: 50, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [34, 36], headY: 22, torsoY: [24, 34], shoulderY: 23 },
  // Buck (survivor 18, a football player: navy helmet with a red and white stripe, red #30 jersey, white trousers): the
  // director's armless ChatGPT atlas, glossy, on a black background with no outline (bg 'black'), 9 columns (2 standing,
  // 7 walking), its rows starting with his front (rowOrder). 45 tall with his helmet; darkened .76
  buck: { src: 'buck_atlas_raw.png', darken: .76, rowOrder: [2, 1, 0, 7, 6, 5, 4, 3], grid: 'runs', cols: 9, bg: 'black', scale: .943, cw: 44, ch: 50, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [36, 38], headY: 23, torsoY: [25, 35], shoulderY: 24 },
  // Dr. Watts (survivor 19, a doctor: wild brown hair with a white streak, goggles, a blood-spattered lab coat over teal
  // scrubs, an ID badge): the director's armless ChatGPT atlas on a grey background, 9 columns (2 standing, 7 walking),
  // its rows starting with his back (rowOrder); a soft grey shadow under each figure (bgGrey: only greys up to the
  // background's own, so the white streak in his hair, unoutlined in some frames, stays), light flecks left round the
  // figures (specks). 45 tall with his hair (a 52-row cell: his back view's spikes are taller); a white coat, so
  // darkened (.8; .72 lost the coat's white, the director)
  watts: { src: 'watts_atlas_raw.png', darken: .8, rowOrder: [2, 3, 4, 5, 6, 7, 0, 1], grid: 'runs', cols: 9, bg: 'white', tol: 6, bgGrey: [95, 214], specks: 200, scale: .943, cw: 44, ch: 52, gaps: 12, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [42, 44], headY: 31, torsoY: [33, 42], shoulderY: 32 },
  // Officer Ray (survivor 9, a police officer: peaked cap with a gold badge, navy uniform, duty belt): the director's
  // armless ChatGPT atlas on a white background, 10 columns, the last standing again, so 9 used (2 standing, 7
  // walking); already as dark as the darkened survivors, so no darken. 42 tall with his cap
  // Dec 21: head and body at Jack's and John's size (headK, bodyK, legLong), the director; then slim legs, drawn/ray.js
  ray: { src: 'ray_atlas_raw.png', headK: .92, bodyK: .87, legLong: 2, grid: 'runs', use: 9, bg: 'white', scale: .884, cw: 44, ch: 50, gaps: 12, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [36, 38], headY: 26, torsoY: [28, 35], shoulderY: 27 },
  // Abigail (survivor 10, a girl in a torn, stained sweater dress): the director's armless ChatGPT atlas on an off-white
  // background, 9 columns (2 standing, 7 walking), long wavy dark hair; 37 tall, the smallest survivor (the director). gaps over her whole height (light gaps between
  // the curls; the dress is the background's colour but isn't ringed by dark outline); hairFix without hairDark (with
  // it her pale face counted as specks)
  abigail: { src: 'abigail_atlas_raw.png', darken: .78, grid: 'runs', cols: 9, bg: 'white', scale: .956, cw: 44, ch: 50, gaps: 50, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hairFix: 26, hipsY: [40, 42], headY: 30, torsoY: [32, 40], shoulderY: 31, lower: .25 },
  // Steve (survivor 6, an alien, unlocked in the store): the director's armless ChatGPT atlas (a big green head, a grey
  // space suit with a cyan chest panel; his first sheet had arms, Dec 15) on a light grey background, 10 columns
  // (2 standing, 8 walking), none repeated
  steve: { src: 'steve_atlas_raw.png', darken: .76, grid: 'runs', bg: 'white', scale: .884, cw: 44, ch: 50, gaps: 12, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [34, 36], headY: 24, torsoY: [25, 33], shoulderY: 26 },
  sora: { src: 'sora_atlas_raw.png', darken: .82, grid: 'runs', use: 9, bg: 'white', scale: .884, cw: 44, ch: 50, gaps: 12, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [35, 37], headY: 25, torsoY: [27, 34], shoulderY: 27 },
  // Heather (starter, survivor 27): 10 columns, the last repeating the ninth, so 9 used (2 standing, 7 walking), on a white background, long wavy blonde hair,
  // a brown jacket over a white top, ripped jeans, boots
  heather: { src: 'heather_atlas_raw.png', darken: .81, grid: 'runs', use: 9, bg: 'white', scale: .884, cw: 44, ch: 50, gaps: 12, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [36, 38], headY: 26, torsoY: [28, 35], shoulderY: 28, halfK: .78, lower: .25 },
  // John (starter, survivor 28): 10 columns (2 standing, 8 walking), on a white background, spiky dark hair, red
  // headphones round his neck, a blue hoodie over a white T-shirt, dark cargo trousers; no gaps (it ate his white
  // sneakers, which are the background's colour)
  john: { src: 'john_atlas_raw.png', darken: .72, grid: 'runs', bg: 'white', scale: .86, cw: 44, ch: 50, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [35, 37], headY: 25, torsoY: [27, 34], shoulderY: 27 },
  // Hank (survivor 8): eight standing views in one row, no arms (the director, Dec 21), white background; the walk is
  // drawn/hank.js. 45 tall with his hat; head and body
  // widened to the others' build (his figure is drawn slimmer than theirs)
  hank: { src: 'hank_stand_raw.png', strip: 8, cols: 2, darken: .85, grid: 'runs', bg: 'white', scale: 1, headK: 1.2, bodyK: 1.18, cw: 44, ch: 50, arms: null, pal: 56, sharp: .8, sample: 'medoid', core: .7, smooth: 1,
    hipsY: [36, 38], headY: 22, torsoY: [25, 34], shoulderY: 24 },
};
const ID = process.argv[2];
if (!S[ID]) { console.log('usage: node tools/gen/survivors/make.js ID [options]   IDs: ' + Object.keys(S).join(', ')); process.exit(1) }
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d };
const T = S[ID], DRY = +arg('dry', 0);
// a sheet changed by hand in the Sprite Editor (APPLY TO THE GAME notes it in hand-edited.json) is not overwritten: the hand
// work would be lost. --force 1 converts anyway (the original from before the hand edit is in tools/gen/survivors/originals/).
{ let HE = {}; try { HE = JSON.parse(fs.readFileSync(path.join(__dirname, 'hand-edited.json'), 'utf8')) } catch (e) {}
  if (HE[ID] && !DRY && !+arg('force', 0)) { console.error('STOPPED: ' + ID + ' was edited by hand in the Sprite Editor (' + (HE[ID].at || '') + (HE[ID].note ? ': ' + HE[ID].note : '') + ').\nConverting it again would throw that work away. Add --force 1 to convert anyway.'); process.exit(3) } }
if (fs.existsSync(path.join(__dirname, 'drawn', process.argv[2] + '.js')) && !arg('force')) { console.log('this survivor has walking legs drawn from code: node tools/gen/survivors/drawn/make.js (or --force 1 to convert the sheet over it; then drawn/make.js take ID and ID again)'); process.exit(1) }
const SRCF = arg('src') || path.join(__dirname, 'src', T.src);
// rows: [8 files]: the sheet stacked from one strip per direction, in the usual order (right side, front-right, front,
// front-left, left side, back-left, back, back-right), each a single row as ChatGPT draws one direction at a time (Leah,
// Dec 20); a missing strip is left out with --dry previews. Strips of other widths are padded on the right
let SRC = T.rows ? (() => { const st = T.rows.map(f => PNG.read(path.join(__dirname, 'src', f))), W = Math.max(...st.map(s => s.w)), o = PNG.blank(W, st.reduce((h, s) => h + s.h, 0));
  const bg = st[0].d.slice(0, 4); for (let i = 0; i < o.d.length; i += 4) o.d.set(bg, i);
  let t = 0; for (const s of st) { for (let y = 0; y < s.h; y++) o.d.set(s.d.subarray(y * s.w * 4, (y + 1) * s.w * 4), ((t + y) * W) * 4); t += s.h } return o })() : PNG.read(SRCF);
// cropW: N: only the sheet's first N source pixels across (Ken's armless sheet has a cut-off tenth column at its edge)
if (T.cropW) { const o = PNG.blank(T.cropW, SRC.h); for (let y = 0; y < SRC.h; y++) o.d.set(SRC.d.subarray(y * SRC.w * 4, y * SRC.w * 4 + T.cropW * 4), y * T.cropW * 4); SRC = o }
// strip: N (Hank): the sheet is one row of N standing figures, one per direction in the usual order, and nothing else (the
// walk is drawn by drawn/legs.js): each becomes a row of its own with the same figure twice (both standing frames). A row
// is as tall as the figure and a bit, so scale sizes it as for a sheet
if (T.strip) { const W = SRC.w, H = SRC.h, d = SRC.d, ink = (x, y) => { const i = (y * W + x) * 4; return d[i + 3] > 40 && Math.min(d[i], d[i + 1], d[i + 2]) < 225 }, R = []; let s0 = -1, y0 = H, y1 = 0;
  for (let x = 0; x <= W; x++) { let on = false; if (x < W) for (let y = 0; y < H; y++) if (ink(x, y)) { on = true; y0 = Math.min(y0, y); y1 = Math.max(y1, y) } if (on && s0 < 0) s0 = x; if (!on && s0 >= 0) { if (x - s0 > 12) R.push([s0, x - 1]); s0 = -1 } }
  if (R.length != T.strip) { console.log('strip: found ' + R.length + ' figures, not ' + T.strip); process.exit(1) }
  const cw = Math.max(...R.map(r => r[1] - r[0] + 1)) + 60, rh = Math.round((y1 - y0 + 1) * 1.1), o = PNG.blank(cw * 2, rh * R.length); o.d.fill(255);
  R.forEach(([a, b], k) => { for (const c of [0, 1]) { const x0 = c * cw + ((cw - (b - a + 1)) >> 1); for (let y = y0; y <= y1; y++) for (let x = a; x <= b; x++) { const i = (y * W + x) * 4; o.d.set(d.subarray(i, i + 4), ((k * rh + rh - 4 - (y1 - y)) * o.w + x0 + x - a) * 4) } } });
  SRC = o; console.log('strip: ' + R.length + ' standing figures') }
// rowOrder: [r0..r7]: the source row that holds each direction in the usual order (right side, front-right, front,
// front-left, left side, back-left, back, back-right). Dr. Watts's sheet starts with his back. The sheet is cut in the
// middle of the empty bands between its rows of figures (they are not evenly spaced) and restacked, each row in a slot
// of its own height, before anything else reads the sheet.
if (T.rowOrder) { const n = T.rowOrder.length, W = SRC.w, d = SRC.d, bg = [d[0], d[1], d[2]];
  const ink = y => { for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) > 60) return true } return false };
  const bands = []; let y0 = -1; for (let y = 0; y <= SRC.h; y++) { const on = y < SRC.h && ink(y); if (on && y0 < 0) y0 = y; if (!on && y0 >= 0) { bands.push([y0, y - 1]); y0 = -1 } }
  if (bands.length != n) { console.log('rowOrder: found ' + bands.length + ' rows of figures, not ' + n); process.exit(1) }
  const cut = [0]; for (let k = 1; k < n; k++) cut.push(Math.round((bands[k - 1][1] + bands[k][0]) / 2)); cut.push(SRC.h);
  // a row may be used more than once (Rusty: four views standing in for eight), so the restacked sheet is as tall as
  // the rows it holds
  const o = PNG.blank(W, T.rowOrder.reduce((h, r) => h + cut[r + 1] - cut[r], 0)); let t = 0;
  for (const r of T.rowOrder) { for (let y = cut[r]; y < cut[r + 1]; y++) o.d.set(d.subarray(y * W * 4, (y + 1) * W * 4), (t + y - cut[r]) * W * 4); t += cut[r + 1] - cut[r] }
  SRC = o; console.log('rowOrder: ' + T.rowOrder.join(' ')) }
// flatten: the atlas came with its background (and a little of every figure) see-through (Cassie): lay it on white first
if (T.flatten) { const d = SRC.d; for (let i = 0; i < d.length; i += 4) { const k = d[i + 3] / 255; for (let c = 0; c < 3; c++) d[i + c] = Math.round(d[i + c] * k + 255 * (1 - k)); d[i + 3] = 255 } }
// fill: directions the atlas left out, each the mirror image of another ({ 5: 7 }: North-West is North-East mirrored; the
// Mayor's atlas came with 7 rows); the atlas's rows are then the other directions in order
const FILL = T.fill || {};
let COLS = +arg('cols', T.cols || 10), DIRS = +arg('dirs', T.dirs || 8 - Object.keys(FILL).length + (T.skipRows || []).length), CW = T.cw || 32, CH = T.ch || 46, AX = CW / 2, AY = CH - 2;   // cw: a wider cell for wide hair (Penny's ponytail); the rig reads the cell from the JSON
let SW = SRC.w / COLS, SH = SRC.h / DIRS, KX = SW / CW, KY = SH / CH;
// where cell (c, d) starts in the source: an even grid over the whole picture, or (grid: 'auto') the figures' own grid
let cellAt = (c, d) => [c * SW, d * SH];
const ARMS = arg('arms') === 'none' ? null : T.arms;
const OUT = [36, 26, 23];                 // outline colour (Dave's CRO)
const PAL = +arg('pal', T.pal || 56);
const at = (im, x, y) => (y * im.w + x) * 4;
const LUM = c => .3 * c[0] + .59 * c[1] + .11 * c[2];

// ---------- 0. a white background out (flood fill from every cell's edges) ----------
let BGC = null;                          // the background's average colour (for gaps)
const BG = arg('bg', T.bg);
// bg: 'black': a black background instead (Buck: a glossy sheet with no dark outline, so keying black takes nothing of
// him; the outline is drawn at game size as for every survivor): pixels whose brightest channel is under tol (default 14)
// bg: 'magenta': a #FF00FF background (one-direction strips, Leah), keyed by its colour
if (BG == 'white' || BG == 'black' || BG == 'magenta') { const tol = +arg('tol', T.tol || (BG == 'black' ? 14 : 40)), d = SRC.d, W = SRC.w, H = SRC.h, seen = new Uint8Array(W * H), st = [];
  // bgGrey: [lo, hi]: also colourless greys from lo to hi, so a grey background and the soft grey shadow under each
  // figure go too (Dr. Watts: with tol small, so whites lighter than the background, his white streak, stay); the fill
  // still stops at the dark outline, so greys inside the figure stay
  const GR = T.bgGrey, pale = p => { const i = p * 4, mn = Math.min(d[i], d[i + 1], d[i + 2]), mx = Math.max(d[i], d[i + 1], d[i + 2]); return BG == 'magenta' ? d[i] - d[i + 1] > 70 && d[i + 2] - d[i + 1] > 70 : BG == 'black' ? mx <= tol : 255 - mn <= tol || (GR && mn >= GR[0] && mx <= GR[1] && mx - mn <= 14) };
  const seed = (x, y) => { const p = y * W + x; if (!seen[p] && pale(p)) { seen[p] = 1; st.push(p) } };
  for (let c = 0; c <= COLS; c++) { const x = Math.min(W - 1, Math.round(c * SW)); for (let y = 0; y < H; y++) seed(x, y) }
  for (let r = 0; r <= DIRS; r++) { const y = Math.min(H - 1, Math.round(r * SH)); for (let x = 0; x < W; x++) seed(x, y) }
  const bgS = [0, 0, 0, 0];
  while (st.length) { const p = st.pop(), x = p % W, y = (p / W) | 0; d[p * 4 + 3] = 0; bgS[0] += d[p * 4]; bgS[1] += d[p * 4 + 1]; bgS[2] += d[p * 4 + 2]; bgS[3]++;
    if (x > 0) seed(x - 1, y); if (x < W - 1) seed(x + 1, y); if (y > 0) seed(x, y - 1); if (y < H - 1) seed(x, y + 1) }
  // magenta is never a figure's colour, so on a magenta sheet it goes wherever it is, gaps the fill can't reach too
  if (BG == 'magenta') for (let p = 0; p < W * H; p++) if (d[p * 4 + 3] && pale(p)) d[p * 4 + 3] = 0;
  if (bgS[3]) BGC = bgS.slice(0, 3).map(v => v / bgS[3]);
  // specks: N: what the fill left on its own in the background (light flecks round the figures, Dr. Watts) goes: any
  // patch of under N source pixels with no dark pixel in it (the figures are one big patch, with a dark outline); on a
  // black sheet (Charles, keyed tightly so his dark eyes stay) any patch under N, the faint dark noise round the figures
  if (T.specks) { const lab = new Uint8Array(W * H); let cut = 0;
    for (let s0 = 0; s0 < W * H; s0++) { if (lab[s0] || !d[s0 * 4 + 3]) continue; const q = [s0], cells = []; lab[s0] = 1; let dark = 0;
      while (q.length) { const p = q.pop(); cells.push(p); if (Math.max(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]) < 80) dark = 1; const x = p % W, y = (p / W) | 0;
        for (const n of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1]) if (n >= 0 && !lab[n] && d[n * 4 + 3]) { lab[n] = 1; q.push(n) } }
      if ((!dark || BG == 'black') && cells.length < T.specks) for (const p of cells) { d[p * 4 + 3] = 0; cut++ } }
    console.log('specks: ' + cut + ' source pixels cleared') }
  if (arg('dumpbg')) PNG.write(arg('dumpbg'), SRC) }

// ---------- grid: 'auto' (figures not on an even grid, cells not 32:46) ----------
// The opaque columns and rows of the picture split into COLS x DIRS runs (one per figure); a straight line through the
// runs' middles (x) and bottoms (y) gives each figure's centre and ground line. The pitch between rows sets the scale
// (one cell = PITCH*SCALE source px tall, 46 rows; same scale across), and each cell is a 32:46 window on the figure's
// centre with its ground line on the anchor row.
const GRID = arg('grid', T.grid);
let clipAt = null;                       // (c, d) => [x0, x1, y0, y1]: the source box a cell may sample (grid 'runs')
if (GRID == 'auto' || GRID == 'runs') {
  const W = SRC.w, H = SRC.h, op = (x, y) => SRC.d[(y * W + x) * 4 + 3] > 128;
  const px = new Array(W).fill(0), py = new Array(H).fill(0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (op(x, y)) { px[x]++; py[y]++ }
  const runs = a => { const r = []; let s0 = -1; a.forEach((v, i) => { if (v > 2 && s0 < 0) s0 = i; if (v <= 2 && s0 >= 0) { r.push([s0, i - 1]); s0 = -1 } }); if (s0 >= 0) r.push([s0, a.length - 1]); return r };
  // a sliver run (under 12 px: a fur tuft or hair tip cut off by a near-empty line, Charles) joins the nearer neighbour
  const merge = r => { r = r.slice(); for (let i = 0; i < r.length; i++) if (r[i][1] - r[i][0] < 12 && r.length > 1) {
      const gp = i > 0 ? r[i][0] - r[i - 1][1] : 1e9, gn = i < r.length - 1 ? r[i + 1][0] - r[i][1] : 1e9, j = gp <= gn ? i - 1 : i + 1;
      r[j] = [Math.min(r[j][0], r[i][0]), Math.max(r[j][1], r[i][1])]; r.splice(i, 1); i = -1 } return r };
  const rx = merge(runs(px)), ry = merge(runs(py));
  if (rx.length != COLS || ry.length != DIRS) { console.log('grid auto: found ' + rx.length + ' columns and ' + ry.length + ' rows of figures, not ' + COLS + ' x ' + DIRS); process.exit(1) }
  const fit = v => { const n = v.length, mx = (n - 1) / 2, my = v.reduce((a, b) => a + b) / n; let sxy = 0, sxx = 0; v.forEach((y, i) => { sxy += (i - mx) * (y - my); sxx += (i - mx) ** 2 }); const b = sxy / sxx; return [my - b * mx, b] };
  const [ax, bx] = fit(rx.map(r => (r[0] + r[1] + 1) / 2)), [ay, by] = fit(ry.map(r => r[1] + 1));
  KY = KX = by * +arg('scale', T.scale || 1) / 46;   // scale 1: a row of figures is 46 game rows, whatever the cell's height SW = CW * KX; SH = CH * KY;
  if (T.wide) KX = KY / T.wide;                      // wide: under 1 makes the figure narrower than its height says (Darren .9)
  // each direction's row is centred on the body below the head (the lower LOWER of each figure), not on the whole
  // figure, so a bun or a cap brim doesn't pull the feet off the anchor; one line per row, so the walk doesn't jitter
  const LOWER = +arg('lower', T.lower || .4), AXD = ry.map((r, d) => { const yb = ay + by * d, y0 = Math.round(yb - LOWER * by), v = [];
    rx.forEach(([a, b]) => { let lo = 1e9, hi = -1; for (let y = Math.max(0, y0); y < Math.min(H, Math.round(yb)); y++) for (let x = a; x <= b; x++) if (op(x, y)) { lo = Math.min(lo, x); hi = Math.max(hi, x) } v.push((lo + hi + 1) / 2) });
    return fit(v)[0] });
  cellAt = (c, d) => [AXD[d] + bx * c - AX * KX, ay + by * d - AY * KY];
  // grid 'runs': figures spaced unevenly (Tim's rows and columns are up to 15 px off a straight line). Each cell sits on
  // its own column's middle plus its row's body offset (the median, over the row, of the body's middle against the
  // column's), its ground line on its own row's bottom, and samples only its own figure's box, so a neighbour's plume
  // or hair never gets in
  if (GRID == 'runs') {
    const mid = rx.map(r => (r[0] + r[1] + 1) / 2);
    const OFF = ry.map((r, d) => { const yb = r[1] + 1, y0 = Math.round(yb - LOWER * by), v = [];
      rx.forEach(([a, b], c) => { let lo = 1e9, hi = -1; for (let y = Math.max(0, y0); y < yb; y++) for (let x = a; x <= b; x++) if (op(x, y)) { lo = Math.min(lo, x); hi = Math.max(hi, x) } if (hi >= 0) v.push((lo + hi + 1) / 2 - mid[c]) });
      v.sort((a, b) => a - b); return v[v.length >> 1] || 0 });
    cellAt = (c, d) => [mid[c] + OFF[d] - AX * KX, ry[d][1] + 1 - AY * KY];
    clipAt = (c, d) => [rx[c][0], rx[c][1], ry[d][0], ry[d][1]];
  }
  console.log('grid auto: pitch ' + bx.toFixed(1) + ' x ' + by.toFixed(1) + ' px, ' + KY.toFixed(2) + ' source px per game px');
}

// ---------- gaps: N: background trapped between the legs ----------
// The flood fill can't reach background shut in by the figure (between a stepping leg and the floor shadow), so it
// stayed off-white and looked like a third leg (Rebecca). In the bottom N game rows of each figure, any patch of
// background colour (within gapTol) of at least gapMin source pixels, ringed mostly (gapDark) by dark outline, is cleared. Only low down: her white crop top
// is the background's colour too.
if (T.gaps && BGC) { const N = T.gaps, tol = T.gapTol || 12, MIN = T.gapMin || 12, d = SRC.d, W = SRC.w, H = SRC.h, lab = new Uint8Array(W * H);
  const bgish = p => { const i = p * 4; return d[i + 3] > 128 && Math.abs(d[i] - BGC[0]) <= tol && Math.abs(d[i + 1] - BGC[1]) <= tol && Math.abs(d[i + 2] - BGC[2]) <= tol };
  let cleared = 0;
  for (let dd = 0; dd < DIRS; dd++) for (let c = 0; c < COLS; c++) {
    const [cx0, cy0] = cellAt(c, dd), [bx0, bx1, by0, by1] = clipAt ? clipAt(c, dd) : [cx0, cx0 + SW - 1, cy0, cy0 + SH - 1];
    const ground = cy0 + AY * KY, x0 = Math.max(0, Math.round(bx0)), x1 = Math.min(W - 1, Math.round(bx1)), y0 = Math.max(0, Math.round(ground - N * KY), Math.round(by0)), y1 = Math.min(H - 1, Math.round(by1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const p = y * W + x; if (lab[p] || !bgish(p)) continue;
      const st = [p], cells = []; lab[p] = 1;
      while (st.length) { const q = st.pop(); cells.push(q); const qx = q % W, qy = (q / W) | 0;
        for (const [ex, ey] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = qx + ex, Y = qy + ey, n = Y * W + X; if (X >= x0 && X <= x1 && Y >= y0 && Y <= y1 && !lab[n] && bgish(n)) { lab[n] = 1; st.push(n) } } }
      if (cells.length < MIN) continue;
      // a pocket is ringed by the legs' dark outline; a shoe's highlight by the shoe's light grey: look 2-3 px out
      const inC = new Set(cells), near = new Set(), ring = new Set();
      for (const q of cells) { const qx = q % W, qy = (q / W) | 0; for (let ey = -3; ey <= 3; ey++) for (let ex = -3; ex <= 3; ex++) { const X = qx + ex, Y = qy + ey; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const n = Y * W + X; if (inC.has(n)) continue; (Math.abs(ex) <= 1 && Math.abs(ey) <= 1 ? near : ring).add(n) } }
      let dark = 0, all = 0; for (const n of ring) { if (near.has(n)) continue; all++; if (Math.min(d[n * 4], d[n * 4 + 1], d[n * 4 + 2]) < 120) dark++ }
      if (all && dark / all >= (T.gapDark || .6)) for (const q of cells) { d[q * 4 + 3] = 0; cleared++ } } }
  console.log('gaps: ' + cleared + ' source pixels of trapped background cleared');
}

// ---------- the sleeves in the full-size art ----------
function armMask(c, d) {
  const [cx0, cy0] = cellAt(c, d), x0 = Math.round(cx0), y0 = Math.round(cy0), w = Math.floor(SW), h = Math.floor(SH), m = new Uint8Array(w * h);
  if (!ARMS) return { m, w, h };
  for (let y = ARMS.armY[0]; y < Math.min(h, ARMS.armY[1]); y++) for (let x = 0; x < w; x++) {
    const i = at(SRC, x0 + x, y0 + y), R = SRC.d[i], G = SRC.d[i + 1], B = SRC.d[i + 2];
    if (SRC.d[i + 3] > 128 && ARMS.big(R, G, B)) m[y * w + x] = 1;
  }
  const grow = (m, r, v) => { const o = new Uint8Array(m.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let hit = v ? 0 : 1;
    for (let dy = -r; dy <= r && (v ? !hit : hit); dy++) for (let dx = -r; dx <= r; dx++) { const X = x + dx, Y = y + dy; const on = X >= 0 && Y >= 0 && X < w && Y < h && m[Y * w + X];
      if (v && on) { hit = 1; break } if (!v && !on) { hit = 0; break } } o[y * w + x] = hit } return o };
  let k = grow(grow(m, ARMS.close, 1), ARMS.close, 0);                 // closed over the pattern's dark lines
  // keep only real sleeves (drop specks: eye corners, stitching)
  const lab = new Int32Array(w * h).fill(-1), keep = new Uint8Array(w * h);
  for (let s = 0; s < w * h; s++) if (k[s] && lab[s] < 0) { const st = [s], cells = []; lab[s] = s;
    while (st.length) { const q = st.pop(); cells.push(q); const qx = q % w, qy = (q / w) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = qx + dx, Y = qy + dy, n = Y * w + X; if (X >= 0 && Y >= 0 && X < w && Y < h && k[n] && lab[n] < 0) { lab[n] = s; st.push(n) } } }
    if (cells.length >= ARMS.minPatch) for (const q of cells) keep[q] = 1 }
  return { m: grow(keep, ARMS.grow, 1), w, h };                        // grown over the sleeve's own outline
}

// ---------- 1. down to screen size ----------
// A pixel's colour: the medoid of the source pixels in the middle CORE of its footprint (the real colour most like the
// others there), not their average: eyes, beard edges and the cap's lines stay crisp instead of blurring (--sample mean
// for the average)
const SAMPLE = arg('sample', T.sample || 'medoid'), CORE = +arg('core', T.core || .7);
function medoid(x0, y0, fx0, fx1, fy0, fy1) {
  const cx = (fx0 + fx1) / 2, cy = (fy0 + fy1) / 2, hx = (fx1 - fx0) / 2 * CORE, hy = (fy1 - fy0) / 2 * CORE, P = [];
  for (let sy = Math.floor(cy - hy); sy < Math.ceil(cy + hy); sy++) for (let sx = Math.floor(cx - hx); sx < Math.ceil(cx + hx); sx++) {
    const X = Math.floor(x0) + sx, Y = Math.floor(y0) + sy; if (X < 0 || Y < 0 || X >= SRC.w || Y >= SRC.h) continue; const i = at(SRC, X, Y);
    if (SRC.d[i + 3] > 128 && inside(X, Y)) P.push([SRC.d[i], SRC.d[i + 1], SRC.d[i + 2]]) }
  if (!P.length) return null; let best = P[0], bd = 1e18;
  for (const p of P) { let s = 0; for (const q of P) s += Math.sqrt((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2); if (s < bd) { bd = s; best = p } }
  return best.slice();
}
let CLIP = null;                          // the current cell's box (grid 'runs'), used by inside()
const inside = (X, Y) => !CLIP || (X >= CLIP[0] && X <= CLIP[1] && Y >= CLIP[2] && Y <= CLIP[3]);
// legLong: N and headK: k (Jack): the figure redrawn from its own art with legs N rows longer (the hips to the feet
// stretched) and the head (rows above headY) at k of its size round the anchor column, the torso moved up with the
// legs. wY/wX map a row or column line of the new frame to the old one (fractional), so each pixel is still averaged
// from the full-size art; the rows given by headY, hipsY, torsoY and shoulderY stay in the old frame's numbers.
const WS = T.legLong || 0, WK = T.headK || 1, WH = (T.hipsY || [31, 33])[0], WN = T.headY || 23, WL = AY - WH, wlk = (WL + WS) / WL;
const wY = y => !WS && WK == 1 ? y : y >= AY - WL - WS ? AY - (AY - y) / wlk : y >= WN - WS ? y + WS : WN + (y - WN + WS) / WK;
// bodyK: k: everything below the head at k of its width (Officer Ray, to Jack's and John's build)
const WB = T.bodyK || 1, wX = (x, y) => { const k = y + .5 >= WN - WS ? WB : WK; return k == 1 ? x : AX + (x - AX) / k };
if (WS || WK != 1) console.log('legLong ' + WS + ', headK ' + WK);
function shrink(c, d) {
  CLIP = clipAt ? clipAt(c, d) : null;
  const [x0, y0] = cellAt(c, d), A = armMask(c, d), o = PNG.blank(CW, CH), arm = new Float32Array(CW * CH);
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
    let r = 0, g = 0, b = 0, cov = 0, tot = 0, am = 0;
    const fx0 = wX(x, y) * KX, fx1 = wX(x + 1, y) * KX, fy0 = wY(y) * KY, fy1 = wY(y + 1) * KY;
    for (let sy = Math.floor(fy0); sy < Math.ceil(fy1); sy++) for (let sx = Math.floor(fx0); sx < Math.ceil(fx1); sx++) {
      const wx = Math.min(fx1, sx + 1) - Math.max(fx0, sx), wy = Math.min(fy1, sy + 1) - Math.max(fy0, sy), wt = wx * wy; if (wt <= 0) continue;
      const X = Math.floor(x0) + sx, Y = Math.floor(y0) + sy; tot += wt; if (X < 0 || Y < 0 || X >= SRC.w || Y >= SRC.h) continue;
      const i = at(SRC, X, Y); if (SRC.d[i + 3] > 128 && inside(X, Y)) { cov += wt; r += SRC.d[i] * wt; g += SRC.d[i + 1] * wt; b += SRC.d[i + 2] * wt; if (A.m[sy * A.w + sx]) am += wt }
    }
    if (cov / tot >= .5) { o.d.set(SAMPLE == 'mean' ? [r / cov, g / cov, b / cov, 255] : (medoid(x0, y0, fx0, fx1, fy0, fy1) || [r / cov, g / cov, b / cov]).concat(255), at(o, x, y)); arm[y * CW + x] = am / cov }
  }
  return { im: o, arm };
}
const F = [];
// skipRows: [r...]: source rows not used (Chief Mac's sheet repeats his front-right view where his front-left should be,
// and has a plain back view for back-right), to be filled by mirrors instead (fill: { dir: fromDir })
const SKIP = T.skipRows || [];
for (let d = 0, r = 0; d < DIRS - SKIP.length + Object.keys(FILL).length; d++) { F.push([]); if (FILL[d] == null) { while (SKIP.includes(r)) r++; for (let c = 0; c < COLS; c++) F[d].push(shrink(c, r)); r++ } }
for (const d in FILL) F[d] = F[FILL[d]].map(f => { const o = PNG.blank(CW, CH), arm = new Float32Array(CW * CH);
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { o.d.set(f.im.d.subarray(at(f.im, CW - 1 - x, y), at(f.im, CW - 1 - x, y) + 4), at(o, x, y)); arm[y * CW + x] = f.arm[y * CW + CW - 1 - x] }
  return { im: o, arm } });
DIRS = F.length;

// the head (rows above HEADY) sharpened a little (unsharp mask: each pixel pushed away from the blur of its opaque
// neighbours, SHARP of the difference), so the face reads at screen size; before the palette, so it keeps the new tones
const SHARP = +arg('sharp', T.sharp != null ? T.sharp : .8), HEADY = (T.headY || 23) - WS;
if (SHARP > 0) for (const row of F) for (const f of row) { const im = f.im, d = im.d, o = Uint8ClampedArray.from(d);
  for (let y = 0; y < HEADY; y++) for (let x = 0; x < CW; x++) { const i = at(im, x, y); if (!d[i + 3]) continue; let s = [0, 0, 0], w = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= CW || Y >= CH) continue; const j = at(im, X, Y); if (!d[j + 3]) continue;
      const k = (dx ? 1 : 2) * (dy ? 1 : 2); s[0] += d[j] * k; s[1] += d[j + 1] * k; s[2] += d[j + 2] * k; w += k }
    for (let c = 0; c < 3; c++) { const diff = d[i + c] - s[c] / w; if (Math.abs(diff) > 2) o[i + c] = d[i + c] + SHARP * diff } }
  im.d.set(o) }
// one palette for every frame (k-means; started from the brightness quantiles, so it is the same every run)
{ const px = []; for (const row of F) for (const f of row) for (let i = 0; i < f.im.d.length; i += 4) if (f.im.d[i + 3]) px.push([f.im.d[i], f.im.d[i + 1], f.im.d[i + 2]]);
  const s = px.slice().sort((a, b) => LUM(a) - LUM(b)); let C = []; for (let k = 0; k < PAL; k++) C.push(s[Math.floor((k + .5) * s.length / PAL)].slice());
  const near = p => { let bi = 0, bd = 1e9; C.forEach((q, i) => { const e = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2; if (e < bd) { bd = e; bi = i } }); return bi };
  for (let it = 0; it < 12; it++) { const S = C.map(() => [0, 0, 0, 0]); for (const p of px) { const j = near(p); S[j][0] += p[0]; S[j][1] += p[1]; S[j][2] += p[2]; S[j][3]++ } C = C.map((q, j) => S[j][3] ? [S[j][0] / S[j][3], S[j][1] / S[j][3], S[j][2] / S[j][3]] : q) }
  C = C.map(q => q.map(Math.round));
  for (const row of F) for (const f of row) for (let i = 0; i < f.im.d.length; i += 4) if (f.im.d[i + 3]) f.im.d.set(C[near([f.im.d[i], f.im.d[i + 1], f.im.d[i + 2]])], i) }

// ---------- 2. the arms out ----------
const HIPS = (T.hipsY || [31, 33]).map(v => v - WS);
function unarm(f) {
  const { im, arm } = f, on = (x, y) => x >= 0 && y >= 0 && x < CW && y < CH && im.d[at(im, x, y) + 3], isArm = (x, y) => ARMS && arm[y * CW + x] >= ARMS.cut;
  // the hips' width: the body below the sleeves
  let h0 = CW, h1 = -1; for (let y = HIPS[0]; y <= HIPS[1]; y++) for (let x = 0; x < CW; x++) if (on(x, y) && !isArm(x, y)) { h0 = Math.min(h0, x); h1 = Math.max(h1, x) }
  if (!ARMS) return { h0, h1, sl: [] };
  const sleeves = []; for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (on(x, y) && isArm(x, y)) sleeves.push([x, y]);
  const red = (x, y) => { const i = at(im, x, y); return ARMS.small(im.d[i], im.d[i + 1], im.d[i + 2]) };
  const body = (x, y) => on(x, y) && !isArm(x, y) && !red(x, y) && LUM([...im.d.subarray(at(im, x, y), at(im, x, y) + 3)]) > 55;
  // sleeve edges the mask missed: sleeve-coloured pixels at the body's sides go as well
  for (let y = ARMS.edgeY[0]; y <= ARMS.edgeY[1]; y++) for (let x = 0; x < CW; x++) if (on(x, y) && red(x, y) && (x <= h0 || x >= h1)) arm[y * CW + x] = 1;
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (on(x, y) && isArm(x, y) && !sleeves.some(p => p[0] == x && p[1] == y)) sleeves.push([x, y]);
  for (const [x, y] of sleeves) {
    if (x < h0 - 1 || x > h1 + 1) { im.d[at(im, x, y) + 3] = 0; continue }
    let src = null; for (let k = 1; k < CW && !src; k++) for (const X of [x - k, x + k]) if (body(X, y)) { src = [X, y]; break }
    for (let k = 1; k < 4 && !src; k++) if (body(x, y - k)) src = [x, y - k];
    if (src) im.d.copyWithin(at(im, x, y), at(im, src[0], src[1]), at(im, src[0], src[1]) + 4);
  }
  // specks left on their own by the cut go too
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (on(x, y) && !on(x - 1, y) && !on(x + 1, y) && !on(x, y - 1) && !on(x, y + 1)) im.d[at(im, x, y) + 3] = 0;
  return { h0, h1, sl: sleeves };
}
// ---------- 3. outline ----------
function outline(im) {
  const on = (x, y) => x >= 0 && y >= 0 && x < CW && y < CH && im.d[at(im, x, y) + 3], edge = [];
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (on(x, y) && (!on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1))) edge.push([x, y]);
  for (const [x, y] of edge) { const i = at(im, x, y); if (LUM([im.d[i], im.d[i + 1], im.d[i + 2]]) > 60) im.d.set(OUT, i) }
}
// every frame stands on the ground row (one foot always down): a frame drawn a pixel high is moved down
function ground(f) { const im = f.im; let b = -1; for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (im.d[at(im, x, y) + 3]) b = y;
  const k = AY - 1 - b; if (!k || b < 0) return;
  // k < 0: feet below the line (a strip that draws its figure low in the cell, Leah's): up by -k
  const o = PNG.blank(CW, CH); if (k > 0) PNG.paste(o, PNG.crop(im, 0, 0, CW, CH - k), 0, k); else PNG.paste(o, PNG.crop(im, 0, -k, CW, CH + k), 0, 0); f.im = o;
  const a = new Float32Array(CW * CH); for (let y = 0; y < CH; y++) { const sy = y - k; if (sy >= 0 && sy < CH) for (let x = 0; x < CW; x++) a[y * CW + x] = f.arm[sy * CW + x] } f.arm = a }
F.forEach(row => row.forEach(ground));
// ---------- smoothing: small bulges on the body's sides go (what an arm cut left, e.g. a lump on Bill's back) ----------
// in the torso rows, a run of up to 4 rows whose left (or right) edge sticks out 1-2 px from an otherwise straight edge
// (the rows just above and below the run line up) is trimmed back to it
const TORSO = (T.torsoY || [22, 31]).map(v => v - WS);
function smooth(im) {
  const on = (x, y) => im.d[at(im, x, y) + 3], Y0 = TORSO[0], Y1 = TORSO[1];
  for (const side of [-1, 1]) { const E = []; for (let y = 0; y < CH; y++) { let e = null; if (side < 0) { for (let x = 0; x < CW; x++) if (on(x, y)) { e = x; break } } else for (let x = CW - 1; x >= 0; x--) if (on(x, y)) { e = x; break } E.push(e) }
    const out = (y, ref) => side < 0 ? ref - E[y] : E[y] - ref;                // how far row y sticks out past ref (original edges)
    for (let y = Y0; y <= Y1; y++) for (let n = 1; n <= 4; n++) { const a = y - 1, b = y + n; if (E[a] == null || E[b] == null || Math.abs(E[a] - E[b]) > 1) continue;
      let ok = true; for (let k = y; k < b; k++) if (E[k] == null || out(k, E[a]) < 1 || out(k, E[b]) < 1 || out(k, E[a]) > 2 || out(k, E[b]) > 2) ok = false;
      if (!ok) continue; const ref = side < 0 ? Math.max(E[a], E[b]) : Math.min(E[a], E[b]);
      for (let k = y; k < b; k++) { if (side < 0) for (let x = E[k]; x < ref; x++) im.d[at(im, x, k) + 3] = 0; else for (let x = ref + 1; x <= E[k]; x++) im.d[at(im, x, k) + 3] = 0 }
      y = b - 1; break } }
}
const SMOOTH = +arg('smooth', T.smooth != null ? T.smooth : 1);
const INFO = F.map(row => row.map(f => { const r = unarm(f); if (SMOOTH) smooth(f.im); outline(f.im); return r }));

// use: N: only the first N columns go into the atlas (Leah's atlas repeats its last walk frame in a tenth column; kept,
// the walk would stall once a stride)
if (T.use && T.use < COLS) { for (const row of F) row.length = T.use; COLS = T.use; console.log('use: the first ' + COLS + ' columns') }
// ---------- 4. atlas and geometry ----------
const atlas = PNG.blank(CW * COLS, CH * DIRS);
F.forEach((row, d) => row.forEach((f, c) => PNG.paste(atlas, f.im, c * CW, d * CH)));
// legsFrom: 'dave': this survivor's own legs replaced by another survivor's (Dave's), recoloured with legMap, so it walks
// as he does (Darren: his sheets drew steps too small to read at game size). Every frame: the upper body (rows above
// legCut) is this survivor's standing frame 0, lowered by Dave's bob for that frame; below it, Dave's legs for the same
// direction and frame, matched at the anchor, recoloured, and widened to this survivor's hips by doubling the columns
// with the least outline. J.bob becomes Dave's, so the rig's arms move with the body. legStretch: N repeats N of Dave's
// thigh and shin rows (longer legs, Darren); bodyCut: the row of this survivor's own frame where the upper body ends (its
// hips, default legCut), placed on top of the legs; bodyStretch: N repeats N torso rows below the shoulders (a longer
// torso, Darren).
let LEGBOB = null, LSHIFT = 0;           // LSHIFT: how far legsFrom moved the upper body (its shoulder row moves with it)
if (T.legsFrom) { const LJ = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'assets', 'chars', T.legsFrom + '.json'), 'utf8')), LA = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', T.legsFrom + '.png'));
  const [LW, LH] = LJ.cell, [LAX, LAY] = LJ.anchor, CUT = T.legCut, VCUT = CUT - (AY - LAY), E = T.legStretch || 0, BC = T.bodyCut || CUT, N = T.bodyStretch || 0, hex = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)), MAP = {};
  // legSrcDim: how much the borrowed atlas was darkened after legMap was written (Dave .9), so its keys still match;
  // a colour then takes the nearest key
  const SD = T.legSrcDim || 1;
  for (const k in T.legMap) MAP[hex(k).map(v => Math.round(v * SD)).join()] = hex(T.legMap[k]);
  const MK = Object.keys(MAP).map(k => [k.split(',').map(Number), MAP[k]]), near = (r, g, b) => { let best = null, bd = 1e9;
    for (const [c, v] of MK) { const dd = Math.abs(c[0] - r) + Math.abs(c[1] - g) + Math.abs(c[2] - b); if (dd < bd) { bd = dd; best = v } }
    return bd < 60 ? best : [r, g, b] };
  const span = (im, ox, oy, w, y) => { let a = w, b = -1; for (let x = 0; x < w; x++) if (im.d[at(im, ox + x, oy + y) + 3]) { a = Math.min(a, x); b = Math.max(b, x) } return [a, b] };
  const base = F.map(row => row[0].im);
  for (let d = 0; d < DIRS; d++) {
    const [d0, d1] = span(base[d], 0, 0, CW, BC + 3), [v0, v1] = span(LA, 0, d * LH, LW, VCUT + 3), cxD = (d0 + d1) / 2, cxV = (v0 + v1) / 2,
      extra = T.legW ? Math.round((v1 - v0 + 1) * (T.legW - 1)) : Math.max(0, (d1 - d0) - (v1 - v0));   // legW: the borrowed legs at this share of their width (under 1: columns dropped)
    for (let c = 0; c < COLS; c++) {
      const ox = c * CW, oy = d * CH, sx = c * LW, sy0 = d * LH, bob = c >= 2 ? LJ.bob[d][c] : 0, shift = CUT - E - BC - N;
      for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) atlas.d.fill(0, at(atlas, ox + x, oy + y), at(atlas, ox + x, oy + y) + 4);
      const up = c >= 2 ? base[d] : F[d][c].im;
      const brows = []; for (let y = 0; y < BC; y++) brows.push(y);
      for (let k = 0; k < N; k++) { const t0 = (T.shoulderY || 0) + 2, y = t0 + Math.round((k + .5) * (BC - 2 - t0) / N); brows.splice(brows.indexOf(y), 0, y) }
      brows.forEach((y, bi) => { const Y = bi + bob + shift; if (Y < 0 || Y >= CH) return; for (let x = 0; x < CW; x++) { const i = at(up, x, y); if (up.d[i + 3]) atlas.d.set(up.d.subarray(i, i + 4), at(atlas, ox + x, oy + Y)) } })
      const cols = []; for (let x = 0; x < LW; x++) { for (let y = VCUT; y < LH; y++) if (LA.d[at(LA, sx + x, sy0 + y) + 3]) { cols.push(x); break } }
      if (!cols.length) continue;
      const a0 = cols[0], a1 = cols[cols.length - 1], score = [];
      for (let x = a0 + 1; x < a1; x++) { let op = 0, dk = 0; for (let y = VCUT; y < LH; y++) { const i = at(LA, sx + x, sy0 + y); if (LA.d[i + 3]) { op++; if (Math.max(LA.d[i], LA.d[i + 1], LA.d[i + 2]) < 50) dk++ } } score.push([op ? dk / op : 1, Math.abs(x - (a0 + a1) / 2), x]) }
      score.sort((p, q) => p[0] - q[0] || p[1] - q[1]); const dup = new Set(score.slice(0, Math.abs(extra)).map(q => q[2])), xs = [];
      for (let x = a0; x <= a1; x++) { if (extra < 0 && dup.has(x)) continue; xs.push(x); if (extra > 0 && dup.has(x)) xs.push(x) }
      const off = Math.round(cxD - (xs.length - 1) / 2) + Math.round((a0 + a1) / 2 - cxV);
      const rows = []; for (let y = VCUT; y < LH; y++) rows.push(y);
      for (let k = 0; k < E; k++) { const y = VCUT + 1 + Math.round((k + .5) * ((LAY - 6) - (VCUT + 1)) / E); rows.splice(rows.indexOf(y), 0, y) }
      rows.forEach((y, ri) => { const Y = (LH - 1 + AY - LAY) - (rows.length - 1 - ri); if (Y < 0 || Y >= CH) return;
        xs.forEach((x, k) => { const i = at(LA, sx + x, sy0 + y); if (!LA.d[i + 3]) return; const X = off + k; if (X < 0 || X >= CW) return;
          const rgb = near(LA.d[i], LA.d[i + 1], LA.d[i + 2]); atlas.d.set(rgb.concat(255), at(atlas, ox + X, oy + Y)) }) });
      // seamClip: N: the rows round the join (one above the legs, N-1 below) no wider than the torso just above, so the
      // top of the borrowed legs doesn't stick out past a slimmer body (Darren); the new edge gets the outline colour
      if (T.seamClip) { const top = CUT - E, ref = top - 2, sp = y => { let a = CW, b = -1; for (let x = 0; x < CW; x++) if (atlas.d[at(atlas, ox + x, oy + y) + 3]) { a = Math.min(a, x); b = Math.max(b, x) } return [a, b] };
        const [r0, r1] = sp(ref + bob);
        if (r1 >= 0) for (let y = top - 1 + bob; y < top - 1 + bob + T.seamClip && y < CH; y++) { let cut = 0;
          for (let x = 0; x < CW; x++) if ((x < r0 || x > r1) && atlas.d[at(atlas, ox + x, oy + y) + 3]) { atlas.d[at(atlas, ox + x, oy + y) + 3] = 0; cut = 1 }
          if (cut) { const [a0, a1] = sp(y); for (const x of [a0, a1]) if (x >= 0 && x < CW) atlas.d.set([36, 26, 23, 255], at(atlas, ox + x, oy + y)) } } } } }
  LEGBOB = LJ.bob; LSHIFT = CUT - E - BC - N; console.log('legsFrom: ' + T.legsFrom + '\'s legs, recoloured, below row ' + CUT);
}
// hairFix: N: white specks the source left in brown or red hair (light, colourless pixels in the top N rows of each cell,
// touching hair and no skin, so eye whites stay) take the colour of the hair around them; two passes for 2-pixel specks
// (Rebecca: her curls had white highlights that turned into white dots at game size)
if (T.hairFix) {
  const d = atlas.d, AW = atlas.w, at4 = (x, y) => (y * AW + x) * 4, HR = T.hairFix;
  // hairDark: N also counts dark, not-blue pixels (brightest channel under N) as hair, for near-black hair (Leah)
  const HD = T.hairDark || 0, hair = i => d[i + 3] > 0 && ((d[i] > d[i + 1] + 25 && d[i] > 90 && d[i + 2] < d[i + 1] + 10) || (HD && Math.max(d[i], d[i + 1], d[i + 2]) < HD && d[i + 2] <= d[i] + 10));
  const light = i => { if (!d[i + 3]) return 0; const mn = Math.min(d[i], d[i + 1], d[i + 2]), sp = Math.max(d[i], d[i + 1], d[i + 2]) - mn; return (mn > 140 && sp < 80) || (mn > 95 && sp < 40) };
  // skin: only the face and neck (skin patches of 12 pixels or more), not the light-orange highlights in the curls
  const sk0 = i => d[i + 3] > 0 && d[i] > 200 && d[i + 1] > 140 && d[i + 2] > 90 && d[i] - d[i + 2] > 40, face = new Uint8Array(AW * atlas.h), seenS = new Uint8Array(AW * atlas.h);
  for (let s0 = 0; s0 < AW * atlas.h; s0++) { if (seenS[s0] || !sk0(s0 * 4)) continue; const st = [s0], cells = []; seenS[s0] = 1;
    while (st.length) { const q = st.pop(); cells.push(q); const qx = q % AW, qy = (q / AW) | 0;
      for (const [ex, ey] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = qx + ex, Y = qy + ey, n = Y * AW + X; if (X >= 0 && Y >= 0 && X < AW && Y < atlas.h && Math.floor(X / CW) == Math.floor(qx / CW) && Math.floor(Y / CH) == Math.floor(qy / CH) && !seenS[n] && sk0(n * 4)) { seenS[n] = 1; st.push(n) } } }
    if (cells.length >= 12) for (const q of cells) face[q] = 1 }
  const skin = i => face[i >> 2];
  let fixed = 0;
  for (let pass = 0; pass < 2; pass++) {
    const set = [];
    for (let y = 0; y < atlas.h; y++) { if (y % CH > HR) continue;
      for (let x = 0; x < AW; x++) { const i = at4(x, y); if (!light(i)) continue; let near = 0; const H = [];
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if ((!dx && !dy) || xx < 0 || yy < 0 || xx >= AW || yy >= atlas.h || Math.floor(xx / CW) != Math.floor(x / CW) || Math.floor(yy / CH) != Math.floor(y / CH)) continue;
          const j = at4(xx, yy); if (skin(j)) near = 1; if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1 && hair(j)) H.push(j) }
        if (!near && H.length) set.push([i, H]) } }
    for (const [i, H] of set) { for (let c = 0; c < 3; c++) d[i + c] = Math.round(H.reduce((a, j) => a + d[j + c], 0) / H.length); fixed++ }
  }
  console.log('hairFix: ' + fixed + ' specks recoloured from the hair around them');
}
// fringe: N: in the bottom N rows of each cell, light grey pixels (the anti-aliased edge of background in a narrow slit
// between the legs) that touch the see-through background, or sit between two dark pixels, are cleared (Darren). Not for survivors with white shoes.
if (T.fringe) { const d = atlas.d, AW = atlas.w; let n = 0;
  for (let k = 0; k < 4; k++) { const cl = [];
    for (let y = 0; y < atlas.h; y++) { if (y % CH < CH - T.fringe) continue;
      for (let x = 0; x < AW; x++) { const i = (y * AW + x) * 4; if (!d[i + 3]) continue; const mn = Math.min(d[i], d[i + 1], d[i + 2]), mx = Math.max(d[i], d[i + 1], d[i + 2]); if (mn < 170 || mx - mn > 30) continue;
        let tr = 0; for (const [ex, ey] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + ex, Y = y + ey; if (X < 0 || Y < 0 || X >= AW || Y >= atlas.h || Math.floor(X / CW) != Math.floor(x / CW) || Math.floor(Y / CH) != Math.floor(y / CH) || !d[(Y * AW + X) * 4 + 3]) tr++ }
        const dk = X => { if (X < 0 || X >= AW || Math.floor(X / CW) != Math.floor(x / CW)) return 0; const j = (y * AW + X) * 4; return d[j + 3] && Math.max(d[j], d[j + 1], d[j + 2]) < 110 };
        if (tr || (dk(x - 1) && dk(x + 1))) cl.push(i) } }
    for (const i of cl) { d[i + 3] = 0; n++ } }
  console.log('fringe: ' + n + ' light edge pixels cleared');
}
// on a magenta sheet the dark outline blends into the magenta at its edge (dark purple): those pixels take the outline
// colour, as no figure drawn on magenta has purple in it
if (BG == 'magenta') for (let i = 0; i < atlas.d.length; i += 4) { const d = atlas.d; if (d[i + 3] && d[i] - d[i + 1] > 30 && d[i + 2] - d[i + 1] > 30) d.set(OUT, i) }
// frameFrom: { dir: { col: fromCol } }: a frame replaced by another of the same direction, for a frame the art got
// wrong (Ken's left side: two walking frames kept a sleeve and glove at his hip), dirs in the usual order
if (T.frameFrom) for (const dd in T.frameFrom) for (const cc in T.frameFrom[dd]) { const fc = T.frameFrom[dd][cc], d = atlas.d;
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const a = at(atlas, fc * CW + x, +dd * CH + y), b = at(atlas, +cc * CW + x, +dd * CH + y); for (let k = 0; k < 4; k++) d[b + k] = d[a + k] } }
// darken: k: every colour times k (the director, Dec 14: Jack, Rebecca, Leah, Bret, Cassie and the Mayor stood out on
// the maps; their brightest tenth was 0.77-0.88 against Dave's 0.67). The rig's dim setting darkens their arms to match.
if (T.darken) { const d = atlas.d; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { d[i] = Math.round(d[i] * T.darken); d[i + 1] = Math.round(d[i + 1] * T.darken); d[i + 2] = Math.round(d[i + 2] * T.darken) } console.log('darken: x' + T.darken) }
const pv = arg('preview'); if (pv) { PNG.write(pv, PNG.scale(atlas, 4)); console.log('wrote ' + pv) }
if (DRY) process.exit(0);
const top = im => { for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (im.d[at(im, x, y) + 3]) return y; return 0 };
const DAVE = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'assets', 'chars', 'dave.json'), 'utf8'));
let g0, k, sy;
if (ARMS) {
  // shoulders: the highest sleeve row of the idle frame; in the front and back views each sleeve's middle gives the half width
  g0 = INFO.map((row, d) => { const s = row[0].sl, y = s.length ? Math.min(...s.map(p => p[1])) : 20, cx = (row[0].h0 + row[0].h1 + 1) / 2;
    const xs = s.filter(p => p[1] <= y + 2).map(p => p[0]), L = xs.filter(x => x < cx), R = xs.filter(x => x >= cx);
    const half = L.length && R.length ? ((R.reduce((a, b) => a + b, 0) / R.length) - (L.reduce((a, b) => a + b, 0) / L.length)) / 2 : null;
    return { cx, sy: y + 1, half } });
  const fr = [2, 6].map(d => g0[d].half).filter(v => v); k = fr.length ? fr.reduce((a, b) => a + b) / fr.length / DAVE.dir[2].half : 1;
  sy = Math.round(g0.reduce((a, g) => a + g.sy, 0) / DIRS);
} else {
  // armless: the shoulder row is a setting (default Dave's); the width is Dave's, scaled by this torso's width at that
  // row in the front and back views against Dave's
  sy = (T.shoulderY || DAVE.dir[2].shoulderY) - WS;
  const DA = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'dave.png'));
  const wid = (im, ox, oy, y, cw = CW) => { let a = cw, b = -1; for (let x = 0; x < cw; x++) if (im.d[at(im, ox + x, oy + y) + 3]) { a = Math.min(a, x); b = Math.max(b, x) } return b - a + 1 };
  const mine = [2, 6].map(d => wid(F[d][0].im, 0, 0, sy + 1)), his = [2, 6].map(d => wid(DA, 0, d * DAVE.cell[1], DAVE.dir[d].shoulderY + 1, DAVE.cell[0]));
  k = (mine[0] + mine[1]) / (his[0] + his[1]) * (T.halfK || 1);
  g0 = INFO.map(row => { const r = row[0]; return { cx: (r.h0 + r.h1 + 1) / 2 } });
}
const J = { id: ID, note: DAVE.note, cell: [CW, CH], anchor: [AX, AY], dirs: DIRS, kg: DAVE.kg, idle: 2, walk: COLS - 2,
  bob: LEGBOB ? LEGBOB.map(r => r.slice(0, COLS)) : F.map(row => { const t0 = top(row[0].im); return row.map(f => Math.max(0, Math.min(2, top(f.im) - t0))) }),
  dir: DAVE.dir.map((D, d) => ({ th: D.th, cx: Math.round(g0[d].cx * 2) / 2, chestY: sy + 2 + LSHIFT, shoulderY: sy + LSHIFT, half: Math.round(D.half * k * 2) / 2 })) };
PNG.write(path.join(ROOT, 'src', 'assets', 'chars', ID + '.png'), atlas);
fs.writeFileSync(path.join(ROOT, 'src', 'assets', 'chars', ID + '.json'), JSON.stringify(J, null, 1) + '\n');
console.log('wrote src/assets/chars/' + ID + '.png and ' + ID + '.json · shoulders row ' + (sy + LSHIFT) + ', width x' + k.toFixed(2) + ' of Dave, cx ' + J.dir.map(D => D.cx).join(' '));
