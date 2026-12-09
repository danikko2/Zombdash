#!/usr/bin/env node
// Zombie head styles built on Dave's own head (src/assets/chars/dave.png), so zombies keep Dave's face proportions:
// the same head shape, eye size and spacing in every direction. Each style recolours the skin and hair and redraws the
// eyes, brows, mouth and wounds in the zombie way.
//   node tools/gen/zombies/head-styles.js out.png [--only 1,2] [--scale 5]
// Writes a review sheet: each style as a whole zombie (T-shirt and jeans) in 5 directions (S, SE, E, NE, N) enlarged, plus
// the same at 1:1 (the size in the game). The chosen style becomes the zombie heads in src/js/chars/zombie-parts.js.
// Needs the built index.html (it bakes the zombies with the game's own code).
const path = require('path');
const H = require('../../lib/headless'), PNG = require('../../lib/png');
const ROOT = H.ROOT, args = process.argv.slice(2), out = args[0] || 'head-styles.png';
const opt = (k, d) => { const i = args.indexOf('--' + k); return i > 0 ? args[i + 1] : d };
const DAVE = PNG.read(path.join(ROOT, 'src', 'assets', 'chars', 'dave.png'));
const DIRROW = { E: 0, SE: 1, S: 2, NE: 7, N: 6 }, D5 = ['S', 'SE', 'E', 'NE', 'N'];

// ---------- Dave's head as letters ----------
// # outline, a b c hair (light to dark), 1-4 skin (light to dark), w the eye's light spot, k a dark face feature
// (eye, brow) inside the head. Rows 0-17 (row 18 down is the jacket).
function daveHead(dk) {
  const g = [], y0 = DIRROW[dk] * 46;
  const px = (x, y) => { const i = ((y0 + y) * DAVE.w + x) * 4; return [DAVE.d[i], DAVE.d[i + 1], DAVE.d[i + 2], DAVE.d[i + 3]] };
  for (let y = 0; y < 18; y++) { const r = []; for (let x = 0; x < 32; x++) {
    const [R, G, B, A] = px(x, y); let c = '.';
    if (A) { const L = R + G + B;
      if (L < 150) c = '#'; else if (L > 600 && Math.max(R, G, B) - Math.min(R, G, B) < 60) c = 'w';
      else if (G >= 118 && B >= 78 && R > 170) c = L > 560 ? '1' : L > 480 ? '2' : L > 400 ? '3' : '4';
      else if (R > 140 && G < 125) c = 'a'; else if (R > 90) c = 'b'; else c = 'c' }
    r.push(c) } g.push(r) }
  // dark pixels inside the face (not on the head's edge, skin next to them) are features, not outline
  const at = (x, y) => (g[y] && g[y][x]) || '.';
  for (let y = 0; y < 18; y++) for (let x = 0; x < 32; x++) {
    if (g[y][x] != '#') continue;
    const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => at(x + dx, y + dy) == '.');
    let skin = 0; for (let k = -2; k <= 2; k++) if (/[1-4w]/.test(at(x + k, y))) skin++;
    if (!edge && skin) g[y][x] = 'k';
  }
  return g;
}
// eye positions in Dave's face (cell pixels): the light spot column, the dark columns, rows top..bottom
const EYES = {
  S: [{ hx: 14, dx: 16, y0: 10, y1: 12 }, { hx: 20, dx: 21, y0: 10, y1: 12 }],
  SE: [{ hx: 14, dx: 16, y0: 10, y1: 12 }, { hx: 20, dx: 21, y0: 10, y1: 12 }],
  E: [{ hx: 18, dx: 19, y0: 11, y1: 13 }]
};
// mouth: left column, row, width (front views); in profile it sits at the face's front edge
const MOUTH = { S: { x: 16, y: 15, w: 4 }, SE: { x: 16, y: 15, w: 4 }, E: { x: 18, y: 15, w: 3 } };

// ---------- styles ----------
const ST = [
  { n: '1 Dave, turned', skin: [[188, 196, 160], [158, 168, 132], [122, 132, 104], [92, 102, 80]], hair: 'dkbrown', eye: 'dave', mouth: 'line', brow: 0, blood: 1 },
  { n: '2 Concept: pale eyes', skin: [[198, 192, 164], [168, 164, 136], [130, 128, 104], [98, 98, 80]], hair: 'black', eye: 'pale', mouth: 'open', brow: 1, blood: 2, sock: 1 },
  { n: '3 Blank stare', skin: [[184, 186, 176], [152, 156, 146], [118, 122, 114], [88, 92, 86]], hair: 'black', eye: 'blank', mouth: 'jaw', brow: 1, blood: 1, sock: 2 },
  { n: '4 Red eyes', skin: [[178, 190, 150], [148, 162, 122], [112, 126, 94], [84, 96, 72]], hair: 'dkbrown', eye: 'red', mouth: 'teeth', brow: 1, blood: 1 },
  { n: '5 Sunken', skin: [[170, 180, 184], [140, 150, 156], [106, 116, 124], [78, 86, 94]], hair: 'grey', eye: 'pale', mouth: 'open', brow: 0, blood: 1, sock: 2, gaunt: 1 },
  { n: '6 Feral', skin: [[200, 196, 140], [168, 166, 110], [130, 130, 84], [98, 98, 64]], hair: 'black', eye: 'pale', mouth: 'grin', brow: 2, blood: 3, sock: 1 },
  { n: '7 Rotten', skin: [[176, 186, 150], [146, 158, 120], [110, 124, 92], [82, 94, 70]], hair: 'dkbrown', eye: 'oneeye', mouth: 'jaw', brow: 1, blood: 2, rot: 1 },
  { n: '8 Classic green', skin: [[160, 196, 128], [128, 166, 100], [96, 130, 76], [70, 98, 56]], hair: 'black', eye: 'pale', mouth: 'open', brow: 1, blood: 1 },
  { n: '9 Freshly turned', skin: [[214, 200, 176], [186, 170, 146], [148, 132, 112], [112, 98, 84]], hair: 'brown', eye: 'blood', mouth: 'line', brow: 0, blood: 3 },
  { n: '10 Ghoul', skin: [[214, 214, 206], [182, 184, 178], [144, 146, 142], [108, 110, 108]], hair: 'black', eye: 'black', mouth: 'black', brow: 1, blood: 1, sock: 2 }
];
const EX = { E: [226, 218, 150], P: [40, 24, 20], Q: [150, 24, 24], W: [244, 244, 226], K: [24, 18, 16], V: [96, 112, 60] };

function styled(dk, s, seed) {
  const g = daveHead(dk).map(r => r.slice()), at = (x, y) => (g[y] && g[y][x]) || '.', set = (x, y, c) => { if (g[y] && x >= 0 && x < 32) g[y][x] = c };
  // messier hair: tufts along the top edge, and a few strands falling over the hairline
  for (let x = 0; x < 32; x++) {
    let y = 0; while (y < 18 && at(x, y) == '.') y++; if (y >= 18 || y < 1 || at(x, y) != '#') continue;
    const h = (x * 13 + seed * 7 + (x >> 2) * 5) % 9; if (h < 3 && /[abc]/.test(at(x, y + 1))) { set(x, y, 'c'); set(x, y - 1, h == 0 && y > 1 ? 'c' : '#'); if (h == 0 && y > 1) set(x, y - 2, '#') }
  }
  // the eyes
  const eyes = EYES[dk] || [];
  eyes.forEach((e, i) => {
    const cells = []; for (let y = e.y0; y <= e.y1; y++) for (let x = e.hx; x <= e.dx + 1; x++) if (/[kw]/.test(at(x, y))) cells.push([x, y]);
    const fill = c => cells.forEach(([x, y]) => set(x, y, c));
    if (s.eye == 'dave') { cells.forEach(([x, y]) => set(x, y, at(x, y) == 'w' ? 'E' : 'K')) }
    else if (s.eye == 'pale' || s.eye == 'red' || s.eye == 'blood') {
      fill('E'); const px = Math.min(e.dx + 1, e.dx + (i ? 0 : 1)), py = e.y1;
      if (s.eye == 'red') { set(e.dx, e.y1, 'Q'); set(e.dx + 1, e.y1, 'Q'); set(e.dx, e.y1 - 1, 'Q') } else set(px, py, 'P');
      if (s.eye == 'blood') { cells.forEach(([x, y]) => { if (y == e.y0) set(x, y, 'r') }); set(e.dx, e.y1, 'K'); set(e.dx + 1, e.y1, 'K') }
      cells.filter(([x, y]) => y == e.y0).forEach(([x, y]) => set(x, y, 'k'));                 // the lid / brow line on top
    }
    else if (s.eye == 'blank') { fill('W'); cells.filter(([x, y]) => y == e.y0).forEach(([x, y]) => set(x, y, 'k')) }
    else if (s.eye == 'black') { fill('K'); set(e.dx, e.y1 - 1, 'W') }
    else if (s.eye == 'oneeye') { if (i == 0) { fill('E'); set(e.dx + 1, e.y1, 'P'); cells.filter(([x, y]) => y == e.y0).forEach(([x, y]) => set(x, y, 'k')) } else { fill('K'); set(e.dx, e.y1 + 1, 'R'); set(e.dx, e.y1 + 2, 'r') } }
    // dark sockets round the eye
    if (s.sock) for (const [x, y] of cells) for (const [dx, dy] of [[-1, 0], [1, 0], [0, 1]]) if (/[12]/.test(at(x + dx, y + dy))) set(x + dx, y + dy, s.sock > 1 ? '4' : '3');
    // angry brows: the brow above the eye dips toward the nose
    if (s.brow) { const inner = i == 0 ? e.dx + 1 : e.hx; for (let x = e.hx; x <= e.dx + 1; x++) if (/[1-3]/.test(at(x, e.y0 - 1))) set(x, e.y0 - 1, 'k'); if (s.brow > 1) set(inner, e.y0, 'k') }
  });
  // the mouth
  const m = MOUTH[dk];
  if (m) {
    const { x, y, w } = m;
    if (s.mouth == 'line') { for (let k = 0; k < w; k++) set(x + k, y, k == 0 || k == w - 1 ? '3' : 'k') }
    else if (s.mouth == 'open') { for (let k = 0; k < w; k++) { set(x + k, y, k == 0 || k == w - 1 ? 'k' : 't'); set(x + k, y + 1, k == 0 || k == w - 1 ? 'k' : 'm') } }
    else if (s.mouth == 'jaw') { for (let k = 0; k < w; k++) { set(x + k, y, 'k'); set(x + k, y + 1, k == 0 || k == w - 1 ? 'k' : 'm'); } set(x + 1, y, 't'); }
    else if (s.mouth == 'teeth') { for (let k = 0; k < w; k++) { set(x + k, y, 'k'); set(x + k, y + 1, k % 2 ? 'k' : 't') } }
    else if (s.mouth == 'grin') { for (let k = -1; k <= w; k++) { set(x + k, y, k < 0 || k >= w ? 'k' : 't'); if (k >= 0 && k < w) set(x + k, y + 1, 'm') } }
    else if (s.mouth == 'black') { for (let k = 0; k < w; k++) { set(x + k, y, 'K'); set(x + k, y + 1, k == 0 || k == w - 1 ? '3' : 'K') } }
    // blood from the mouth down the chin
    if (s.blood) { set(x + w - 1, y + 2, 'r'); if (s.blood > 1) set(x + w - 1, y + 3 > 17 ? 17 : y + 2, 'R'); if (s.blood > 2) { set(x, y + 2, 'r'); set(x + 1, y + 2, 'R') } }
  }
  if (s.gaunt && m) for (let yy = 12; yy <= 14; yy++) { if (/[12]/.test(at(m.x - 2, yy))) set(m.x - 2, yy, '3') }
  if (s.rot) { const spots = dk == 'N' ? [[12, 15], [13, 15]] : dk == 'NE' ? [[19, 12], [19, 13]] : [[12, 13], [13, 13], [12, 14]]; spots.forEach(([x, y]) => { if (/[1-4]/.test(at(x, y))) set(x, y, 'V') }) }
  // a neck (row 18) so the head joins the collar
  const row = [];
  for (let x = 0; x < 32; x++) row.push(x >= 12 && x <= 19 ? (x == 12 || x == 19 ? '#' : '3') : '.');
  g.push(row);
  return { x: 0, y: 0, rows: g.map(r => r.join('')) };
}

// ---------- the sheet ----------
const G = H.loadGame({ expose: ['ZLP', 'ZLFIX', 'ZLRAMP', 'zlBake', 'ZLD5', 'ZLCW', 'ZLBW', 'ZLCH', 'ZLFR'] });
Object.assign(G.ZLFIX, EX, { k: [36, 26, 23] });
const only = opt('only', null) ? opt('only').split(',').map(Number) : null, k = +opt('scale', 5), CW = G.ZLBW || G.ZLCW, CH = G.ZLCH;
const styles = ST.filter((s, i) => !only || only.includes(i + 1));
const rowH = CH * k + 26, img = PNG.blank(10 + 5 * (CW * k + 8) + 30 + 5 * (CW + 4) + 10, styles.length * rowH + 10, [70, 112, 58, 255]);
const tshirts = ['white', 'navy', 'red', 'mustard', 'grey', 'green', 'white', 'plum', 'navy', 'black'];
styles.forEach((s, r) => {
  const id = 'style' + r; G.ZLP.head[id] = {}; for (const dk of D5) G.ZLP.head[id][dk] = styled(dk, s, r);
  G.ZLRAMP.skin[id] = s.skin;
  const L = { t: 0, skin: id, sex: 'm', head: id, hair: s.hair, top: 'tee', topC: tshirts[ST.indexOf(s)], bot: 'jeans', botC: 'blue', shoe: 'brown', belt: 'brown', wear: 6 };
  const E = G.zlBake(L), y = 8 + r * rowH;
  D5.forEach((dk, c) => {
    const cell = PNG.crop(E.buf, G.ZLFR.idle[0] * CW, G.ZLD5.indexOf(dk) * CH, CW, CH);
    PNG.paste(img, PNG.scale(cell, k), 10 + c * (CW * k + 8), y);
    PNG.paste(img, cell, 10 + 5 * (CW * k + 8) + 30 + c * (CW + 4), y + CH * k - CH);
  });
});
PNG.write(out, img);
console.log('wrote ' + out + ': ' + styles.map(s => s.n).join(' | '));
