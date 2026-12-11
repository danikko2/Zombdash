// The five sample official props for Prop Studio (Phase 1), drawn as pixel art here and written to src/props/<id>.json in the
// zombdash-prop format (docs/prop-format.md), encoded by the game's own prArtFrom. Plain Node, no packages.
//   node tools/gen/props/samples.js        (then node tools/build.js and node tools/catalog.js)
// Each one shows a different setting: shots fly over / blocks everything, a 2.5D box that hides people behind it / a low school desk /
// a decoration / a tall plant hanging over people. All but the papers cast a shadow.
// Own work (Claude, for Zombdash), the same licence as the game's other code-drawn props.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..'), OUT = path.join(ROOT, 'src', 'props');
const { loadGame } = require('../../lib/headless');
const { mapText } = require('../../lib/map-text');
const G = loadGame({ html: path.join(ROOT, 'index.html'), expose: ['prArtFrom', 'prVal'] });

// a tiny pixel canvas: rect, px, hline, colours as '#rrggbb'
function pic(w, h) {
  const d = new Uint8ClampedArray(w * h * 4);
  const rgb = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const P = {
    w, h, d,
    px(x, y, c, a = 255) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= w || y >= h) return; const k = (y * w + x) * 4, v = rgb(c); d[k] = v[0]; d[k + 1] = v[1]; d[k + 2] = v[2]; d[k + 3] = a },
    rect(x, y, rw, rh, c, a) { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) P.px(x + i, y + j, c, a) },
    disc(cx, cy, rx, ry, c) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1) P.px(x, y, c) },
    line(x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) P.px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c) },
  };
  return P;
}

// 1. a low coffee table: walnut top with a bevel, a magazine and a mug; bullets fly over it
function coffeeTable() {
  const P = pic(46, 26);
  P.rect(3, 19, 3, 6, '#3e2616'); P.rect(40, 19, 3, 6, '#3e2616');                 // front legs
  P.rect(1, 3, 44, 15, '#7a4a2a'); P.rect(1, 3, 44, 2, '#9a6238'); P.rect(1, 3, 1, 15, '#8a5630');
  for (let x = 4; x < 44; x += 7) P.line(x, 6, x + 3, 16, '#6e4224');               // wood grain
  P.rect(1, 18, 44, 4, '#4e2e18'); P.rect(1, 18, 44, 1, '#5e3a20');                 // front edge
  P.rect(7, 7, 12, 9, '#e8e2d2'); P.rect(7, 7, 12, 3, '#c0392b'); P.rect(9, 11, 8, 1, '#9a948a'); P.rect(9, 13, 6, 1, '#9a948a');  // a magazine
  P.rect(37, 8, 2, 4, '#d8d8de'); P.disc(33, 10, 3.6, 3.6, '#f0f0f4'); P.disc(33, 10, 2.4, 2.4, '#4a2c18'); P.px(32, 9, '#7a5030');  // a mug of coffee
  return { id: 'coffee_table_low', name: 'Low coffee table', category: 'living', P, foot: { x: -22, y: -12, w: 44, h: 12 }, solid: true, shots: 'over', height: 12, shadow: { len: 0.6 } };
}
// 2. a tall bookcase: five shelves of books; blocks walking and bullets, stands tall in 2.5D
function bookcase() {
  const P = pic(42, 66), C = ['#3a6ab0', '#c0392b', '#d8b030', '#3f8a4a', '#7a4a9a', '#d87a2a', '#2e8a8a', '#d8d0b8'];
  P.rect(1, 1, 40, 64, '#5a3820'); P.rect(1, 1, 40, 3, '#7a5030'); P.rect(1, 1, 2, 64, '#6a4428'); P.rect(39, 1, 2, 64, '#4a2c18');
  let s = 11;
  const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff, s >> 8);
  for (let r = 0; r < 5; r++) {
    const y0 = 5 + r * 11; P.rect(4, y0, 34, 9, '#2c1a0e'); P.rect(4, y0, 34, 1, '#22140a');
    let x = 5, lean = r == 2 ? 30 : r == 4 ? 12 : -1;
    while (x < 37) {
      const bw = 3 + rnd() % 3, bh = 6 + rnd() % 3, c = C[rnd() % C.length];
      if (x + bw > 37) break;
      if (Math.abs(x - lean) < 2) { P.rect(x, y0 + 6, 6, 3, c); P.rect(x, y0 + 6, 6, 1, '#ffffff', 60); x += 7; continue }   // a book lying down
      P.rect(x, y0 + 9 - bh, bw, bh, c); P.rect(x, y0 + 9 - bh, 1, bh, '#ffffff', 70); P.rect(x + bw - 1, y0 + 9 - bh, 1, bh, '#000000', 70);
      P.rect(x + 1, y0 + 11 - bh, bw - 2, 1, '#f0e8d0', 150); x += bw;
      if (rnd() % 7 == 0) x += 2;
    }
    P.rect(3, y0 + 9, 36, 2, '#7a5030'); P.rect(3, y0 + 10, 36, 1, '#5e3c22');
  }
  P.rect(3, 60, 36, 5, '#4a2c18'); P.rect(3, 60, 36, 1, '#6a4428'); P.rect(19, 62, 4, 1, '#8a6a40');
  return { id: 'bookcase_tall', name: 'Tall bookcase', category: 'furniture', P, foot: { x: -20, y: -12, w: 40, h: 12 }, solid: true, shots: 'block', height: 64,
    model: 'box', split: 4, depth: 12, occlude: 'behind', fade: 0.5, shadow: { len: 1 } };   // 2.5D: rows 1-3 (the cap) are its top, the shelves its front
}
// 3. a school desk with its chair: a lift-top with a pencil groove, steel legs, a blue plastic seat; low, bullets fly over
function schoolDesk() {
  const P = pic(30, 34);
  P.rect(5, 26, 20, 6, '#2f5a9a'); P.rect(5, 26, 20, 2, '#4a7ac0'); P.rect(6, 32, 2, 2, '#6a6e78'); P.rect(22, 32, 2, 2, '#6a6e78');  // the seat
  P.rect(4, 21, 22, 6, '#2a4e88'); P.rect(4, 21, 22, 1, '#3d68aa');                                                                 // its back
  P.rect(3, 16, 2, 6, '#7a7e88'); P.rect(25, 16, 2, 6, '#7a7e88');                                                                  // desk legs
  P.rect(1, 2, 28, 13, '#c89858'); P.rect(1, 2, 28, 2, '#deb070'); P.rect(1, 2, 1, 13, '#d4a464');                                  // the top
  P.rect(3, 4, 18, 1, '#a87a40'); P.rect(22, 4, 5, 1, '#a87a40');                                                                   // pencil groove
  P.rect(1, 15, 28, 3, '#8a6430'); P.rect(1, 15, 28, 1, '#9c7238');                                                                 // front edge
  P.rect(6, 8, 9, 5, '#f0ece0'); P.line(7, 9, 13, 9, '#9aa0b0'); P.line(7, 11, 12, 11, '#9aa0b0');                                 // a worksheet
  P.line(18, 10, 24, 7, '#e0b030'); P.px(24, 7, '#2a2a2a'); P.px(18, 10, '#e08a8a');                                                // a pencil
  return { id: 'school_desk_chair', name: 'School desk with chair', category: 'office', P, foot: { x: -13, y: -20, w: 26, h: 20 }, solid: true, shots: 'over', height: 26, shadow: { len: 0.8 } };
}
// 4. scattered papers: a decoration that blocks nothing
function papers() {
  const P = pic(34, 18);
  const sheet = (x, y, w, h, sl) => { for (let j = 0; j < h; j++) { const o = Math.round(j * sl); P.rect(x + o, y + j, w, 1, '#ece8dc'); if (j % 2 == 1 && j > 0 && j < h - 1) P.rect(x + o + 1, y + j, w - 3, 1, '#a8b0c0') } P.rect(x + Math.round((h - 1) * sl), y + h - 1, w, 1, '#c8c2b0') };
  sheet(2, 4, 10, 12, .25); sheet(14, 1, 9, 11, -.2); sheet(20, 7, 11, 10, .15); sheet(9, 9, 8, 8, -.1);
  P.rect(25, 3, 3, 3, '#c0392b'); P.px(5, 15, '#6a2a2a'); P.px(6, 16, '#6a2a2a', 160);
  return { id: 'papers_scattered', name: 'Scattered papers', category: 'office', P, foot: null, solid: false, shots: 'block', height: 0, outline: false };
}
// 5. a tall potted palm: the pot blocks; the fronds stand over people and turn see-through when someone is behind them
function palm() {
  const P = pic(52, 72), cx = 26, cy = 24;
  // a frond: a solid tapered leaf along a drooping curve, lit on its upper side, notched into leaflets along its edges
  const frond = (ang, len, droop, dark) => {
    const lit = dark ? '#3f7a32' : '#5aa048', mid = dark ? '#33662a' : '#4a8a3a', sh = dark ? '#28501f' : '#3a7030', rib = dark ? '#4a6a2a' : '#7aa040';
    const at = t => [cx + Math.cos(ang) * t * len, cy + Math.sin(ang) * t * len * .8 + droop * t * t * len * .45];
    for (let i = 2; i <= len * 2; i++) { const t = i / (len * 2), [x, y] = at(t), r = 3.6 * Math.sin(Math.PI * Math.min(1, t * 1.1)) + .4;
      for (let yy = Math.floor(y - r); yy <= y + r; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++) { const dx = xx + .5 - x, dy = yy + .5 - y; if (dx * dx + dy * dy > r * r) continue;
        if (r > 1.6 && dx * dx + dy * dy > (r - 1.1) ** 2 && ((xx * 3 + yy * 5) & 3) == 0) continue;   // notches: the leaflets' tips
        P.px(xx, yy, dy < -r * .3 ? lit : dy > r * .35 ? sh : mid) } }
    for (let i = 3; i <= len * 2 - 2; i++) { const [x, y] = at(i / (len * 2)); P.px(x, y, rib) }
  };
  P.rect(24, 30, 4, 26, '#7a5a34'); P.rect(24, 30, 1, 26, '#94704a'); for (let y = 32; y < 56; y += 3) P.rect(24, y, 4, 1, '#5e4428');   // the trunk
  for (const [a, l, d] of [[2.6, 22, 1.1], [0.55, 22, 1.1], [3.0, 20, .7], [0.15, 20, .7]]) frond(a, l, d, true);                         // the back fronds
  for (const [a, l, d] of [[-2.3, 20, .5], [-0.85, 20, .5], [-1.6, 16, .2], [2.15, 18, 1.3], [1.0, 18, 1.3]]) frond(a, l, d, false);       // the front ones
  P.disc(cx, cy + 1, 3, 2, '#5a7a2a');
  P.rect(17, 57, 18, 12, '#b86a3a'); P.rect(16, 55, 20, 3, '#d0804a'); P.rect(16, 55, 20, 1, '#e09460'); P.rect(17, 58, 18, 1, '#9a5430');
  P.rect(19, 62, 14, 1, '#c87848'); P.rect(18, 69, 16, 2, '#8a4a28'); P.rect(18, 56, 16, 1, '#3a2a1a');   // the pot, its soil line
  return { id: 'palm_tall_potted', name: 'Tall potted palm', category: 'nature', P, foot: { x: -9, y: -10, w: 18, h: 10 }, solid: true, shots: 'block', height: 0, occlude: 'over', fade: 0.35, shadow: { len: 1 } };
}

let n = 0;
for (const mk of [coffeeTable, bookcase, schoolDesk, papers, palm]) {
  const s = mk(), art = G.prArtFrom(s.P.d, s.P.w, s.P.h);
  const def = { format: 'zombdash-prop', version: 1, id: s.id, name: s.name, category: s.category, rev: 1, art, outline: s.outline !== false, solid: s.solid, shots: s.shots, height: s.height };
  if (s.foot) def.foot = s.foot;
  for (const k of ['model', 'split', 'depth', 'occlude', 'fade', 'alpha', 'shadow', 'lights']) if (s[k] != null) def[k] = s[k];
  def.author = 'Claude (Zombdash sample)'; def.license = 'own work, the same terms as the game';
  const v = G.prVal(def); if (!v.ok) { console.error(s.id, v.errors); process.exit(1) }
  const f = path.join(OUT, s.id + '.json'); let rev = 1; try { rev = JSON.parse(fs.readFileSync(f, 'utf8')).rev || 1 } catch (e) {}
  if (fs.existsSync(f)) { const o = JSON.parse(fs.readFileSync(f, 'utf8')), a = Object.assign({}, o, { rev: 0 }), b = Object.assign({}, def, { rev: 0 }); if (JSON.stringify(a) !== JSON.stringify(b)) rev++ }
  def.rev = rev; fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(f, mapText(def)); n++;
  console.log('wrote src/props/' + s.id + '.json', s.P.w + '×' + s.P.h, art.pal.length + ' colours');
}
console.log(n + ' sample props: now node tools/build.js && node tools/catalog.js');
