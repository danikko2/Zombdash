//# chars/guns.js — Gun art at screen resolution (1 art pixel = 1 screen pixel): complete pictures for the character system and the store
// ---------- gun art ----------
// Each gun is pixel art written as text rows (pointing right), one letter per pixel from the shared palette CRGPAL
// ('.' = empty) plus the gun's own letters in c. p = where the shooting hand holds it, f = where the support hand goes
// (none for one-handed holds), t = the barrel tip (bullets and the flash start there), all in pixels. cls = how it is held
// (CRGC in chars/rig.js). Preview and check: node tools/chars.js guns out.png. Options for one gun can sit in CRGOPT
// until one is chosen.
const CRGPAL = {
  '#': '#0b0a0d', a: '#5d626b', b: '#3b3e45', c: '#27292e', d: '#1b1c20', w: '#b07a44', v: '#7a4c28', o: '#7f8f4c', O: '#55612f',
  r: '#cf3d33', y: '#e8b83a', W: '#eef1f4', g: '#c2c9d1', e: '#63e0ff', E: '#2a92c4', p: '#ff6fa5', k: '#f6d24a', n: '#7a3a2a',
  q: '#e3dccb', l: '#4e8fd0', L: '#2f5f99', s: '#8ab8d8', f: '#ff8a2a', F: '#ffd27a', m: '#8d6a3a'
};
// How each gun is held (rig.js): 'shoulder' = butt in the shoulder at cheek height; 'hip' = low at the waist (heavy guns); 'over' = launcher on top of the shoulder;
// pistols (cls 'pistol') default to 'extend' (both arms out); anything not listed uses the chest hold. F9 compares.
const CRGHOLD = {
  1: 'shoulder', 2: 'shoulder', 3: 'shoulder', 5: 'shoulder', 6: 'shoulder', 7: 'shoulder', 9: 'shoulder', 11: 'shoulder',
  12: 'shoulder', 13: 'shoulder', 14: 'shoulder', 15: 'shoulder', 16: 'shoulder',
  8: 'hip', 10: 'hip', 17: 'hip', 18: 'hip',
  4: 'over'
};
const CRGA = {
  0: { cls: 'pistol', p: [2.5, 3.5], t: [10, 1.5], rows: [
    '.########.',
    '#aaaaaaaa#',
    '#bbbbbbbb#',
    '##cc######',
    '.#cc#.....',
    '.####.....'] },
  2: { cls: 'rifle', p: [7.5, 5], f: [16, 6], t: [27, 3], rows: [
    '##.........................',
    '#v###......................',
    '#wvvv######################.',
    '#wwwvaaaaaaaaaaaaaaaaaaaaaa#',
    '#vvvvbbbbbbbbbbbbbbbbbbbbbb#',
    '.####cc#####wwwwww#########.',
    '.....#c#...#vvvvvv#.........',
    '.....###...########.........'] },
  3: { cls: 'rifle', p: [8.5, 9.5], f: [18.5, 7.5], t: [27, 5.5], rows: [
    '..........###',
    '.........#bbb#',
    '........##bbc###########',
    '.#####.#cccccccccccccccc###',
    '#caaaa##aaaaaaaaaaaaaaaa#bb#',
    '#cbbbbccbbbbbbbddbddbddbcbd#',
    '#cdddb##bbddbb####cc#####bb#',
    '#cbd##.#bbbbbbb#.#cc#....##',
    '#cb#...#bb#dccc#.#cc#',
    '.##....#bbccbbb#..##',
    '......#bb####ccc#',
    '......#bb#..#bbb#',
    '.......##....###'] },
  4: { cls: 'rifle', p: [9, 6.5], f: [17, 6], t: [27, 3.5], rows: [
    '..............###..........',
    '....##########c############',
    '...#ooooooooooooooooooooooO#',
    '##.#ooooooooooooooooooooOOO#',
    '#O##OOOOOOOOOOOOOOOOOOOOOOO#',
    '.##.#OOO#cc#######O#OOOOO##.',
    '....####.#cc#....###.#####..',
    '.........####...............'] },
  5: { cls: 'rifle', p: [7, 6], f: [14, 5.5], t: [27, 3], rows: [
    '#####.....................##',
    '#vvvv####################c#',
    '#vvvvvaaaaaaaaaaaaaaaaaaac#',
    '#vvvvvbbbbbbbbbbbbbbbbbbbc#',
    '#vvvv#rrcccccccccccccccc##.',
    '.####.#cc#vvvvvvvvv#####..',
    '......#cc###########......',
    '......#rr#................',
    '......####................'] },
  7: { cls: 'rifle', p: [5.5, 7], f: [12, 6.5], t: [22, 4], rows: [
    '.......######.........',
    '......#WWWWWW#........',
    '####.#WWWWWWWW#####...',
    '#gg##WeeeeeeeeeW#E##..',
    '#gggWWWWWWWWWWWWW#ee#.',
    '####gggggggggggg##E##.',
    '....#cc#gg######.##...',
    '....#cc#..............',
    '....####..............'] },
  8: { cls: 'heavy', p: [5.5, 7], f: [12, 2], t: [30, 4], rows: [
    '..#######...................',
    '.#cccccc#######################',
    '#cbbbbbbbaaaaaaaaaaaaaaaaaaaa##',
    '#cbbbbbbb#c#c#c#c#c#c#c#c#c#cc#',
    '#cbbbbbbbaaaaaaaaaaaaaaaaaaaaa#',
    '#ccccccccbbbbbbbbbbbbbbbbbbbbb#',
    '.###yyyy#######################',
    '...#ycyc#....................',
    '...######....................'] },
  9: { cls: 'rifle', p: [5.5, 7], f: [12, 6], t: [22, 4], rows: [
    '....#########.........',
    '...#WWWWWWWWW#####....',
    '####WeeeeeeeeeW#ee#...',
    '#ggWWWWWWWWWWWWWW##...',
    '#ggWWWWWWWWWWWWWWW#ee#',
    '####ggggggggggggg####.',
    '....#cc#..............',
    '....#cc#..............',
    '....####..............'] },
  10: { cls: 'heavy', p: [4.5, 6.5], f: [11, 1.5], t: [25, 3], rows: [
    '..#######................',
    '.#WWWWWW################.',
    '#WWWWWWW#eeeeeeeeeeeeee#W#',
    '#WWWWWWWg##############gW#',
    '#WWWWWWW#eeeeeeeeeeeeee#W#',
    '#ggggggg################.',
    '.#cc##...................',
    '.#cc#....................',
    '.####....................'] },
  11: { cls: 'rifle', p: [6.5, 6], f: [12, 5], t: [21, 5], rows: [
    '..............##.....',
    '..............#a#....',
    '...........#q.#a#....',
    '..........#q..#a#....',
    '#####....#q###aa#....',
    '#vvvv####wwwwwwwwwwq#',
    '#wwwwwwwwwvvvvvvvvvw#',
    '#####vcc##q###aa#####',
    '.....#cc#..#q.#a#....',
    '.....####...#q#a#....',
    '..............#a#....',
    '..............##.....'] },
  12: { cls: 'rifle', p: [7.5, 6.5], f: [14, 6], t: [24, 3.5], rows: [
    '...#############......',
    '..#ssssssssssss###.##.',
    '.#sllllllllyllll#k#k#.',
    '#llllllllllyllllkkkk##',
    '#LLLLLLLLLLyLLLLkk#kf#',
    '.#LLL#cc#LLLLLLL#####.',
    '..###.#cc#######......',
    '......####............'] },
  13: { cls: 'rifle', p: [6.5, 6], f: [12, 5], t: [21, 5], rows: [
    '..............##.....',
    '..............#c#....',
    '...........#q.#c#....',
    '..........#q..#c#....',
    '#####....#q###cc#....',
    '#cccc####bbbbbbbbbbb#',
    '#bbbbbbbbbrrrrrrrrrb#',
    '#####ccc##q###cc#####',
    '.....#cc#..#q.#c#....',
    '.....####...#q#c#....',
    '..............#c#....',
    '..............##.....'] },
  14: { cls: 'rifle', p: [6.5, 7], f: [13, 7], t: [28, 4.5], rows: [
    '.....#########..............',
    '....#ssssssss#..............',
    '..##############..........##',
    '.#bbbbbbbbbbbbbb###########e#',
    '#bbbWbWbbybyybbbfcfcfcfcfcc##',
    '#bbbbWbbbybyybbbfcfcfcfcfccee',
    '#ccccccccccccccc###########e#',
    '.###cc######cc##..........##',
    '....#cc#...####.............',
    '....####....................'] },
  15: { cls: 'rifle', p: [6.5, 6], f: [12, 5], t: [21, 5], rows: [
    '.............F##.....',
    '............fF#y#....',
    '...........#q.#y#....',
    '..........#q..#y#....',
    '#####....#q###yy#....',
    '#mmmm####yyyyyyyyyyf#',
    '#yyyyyyyyymmmmmmmmmF#',
    '#####mcc##q###yy#####',
    '.....#cc#..#q.#y#....',
    '.....####...#q#y#f...',
    '..............#yF....',
    '..............##.....'] },
  16: { cls: 'rifle', p: [5.5, 6.5], f: [20, 6], t: [29, 3], c: { g: '#c4cad3', h: '#e6eaef', x: '#d8343a' }, rows: [
    '...###########...............',
    '..#hhhhhhhhhhh###############.',
    '.#WWWWWWxWWWWWhhhhhhhhhhhhhhhh#',
    '#WWWWWWxxxWWWWWWWWWWWWWWWWWWWW#',
    '#WWWWWWWxWWWWWgggggggggggggggg#',
    '#ggggggggggggg#wwwwwwwwwww####.',
    '.####hh#######.#vvvvvvvvvv#....',
    '....#gg#.......############....',
    '....####......................'] },
  17: { cls: 'rifle', p: [7, 7], f: [13, 6.5], t: [26, 4], rows: [
    '..#########...............',
    '.#WWsWWsWWs#.............',
    '#ssssssssssssy#.........##',
    '#ssssssssssssy###########E#',
    '#lllllllllllly#lllllllllEsE',
    '#LLLLLLLLLLLLy###########E#',
    '.##LL#cc#LLLL#..........##',
    '...##.#cc#####............',
    '......####................'] },
  18: { cls: 'rifle', p: [7, 7], f: [13, 6], t: [27, 4], rows: [
    '.#.#.#.#.#.................',
    '.##########................',
    '#rrrrrrrrrr#y#.........##..',
    '#WWWWWWWWWW#y###########yy#',
    '#rrrrrrrrrr#yyyyyyyyyyyyyyF',
    '#WWWWWWWWWW#y###########yy#',
    '.###cc#####y#..........##..',
    '...#cc#.#oooo#.............',
    '...####.#OOOO#.............',
    '........######.............'] },
};
// candidate designs waiting for the director's choice
const CRGOPT = {
  6: [
    { name: 'H.Rifle A: anti-materiel', cls: 'rifle', p: [8.5, 7.5], f: [17, 6], t: [33, 4.5], rows: [
      '..........#########..............',
      '.........#gaaaaaaae#.............',
      '..........##c###c##..............',
      '##........#######################.',
      '#c########aaaaaaaaaaaaaaaaaaaaaaa###',
      '#cccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb#',
      '#c########ccccbbbbbbbb#############.',
      '##.....#cc#EE####.#.#...............',
      '.......#cc#.....#.#.#...............',
      '.......####.....##..##..............'] },
    { name: 'H.Rifle B: AUG style', cls: 'rifle', p: [9.5, 9], f: [20.5, 7.5], t: [26, 5.5], c: { o: '#6d7a43', O: '#4d5730', q: '#8a985a', E: '#2a6fa0', M: '#b39a6e' }, rows: [
      '......###########',
      '.....#dbbbbbbbbbE#',
      '.....#dcccccccccE#',
      '.#######c......c##......##',
      '#Oqqqqqqqqqqbbbbbb######bb#',
      '#Oooooooooooccccccccccccbd#',
      '#OooOOOOOooooooooooocc##bb#',
      '#OoOommmoooo######oocc#.##',
      '#OoooMMMOood....#oo#cc#',
      '#OOOOmmm#oo#...#oo##cc#',
      '.####MMM#oo#..#oo#..##',
      '....#mmm#oo###oo#',
      '.....####OOOOOOO#',
      '.........#######'] },
    { name: 'H.Rifle C: heavy battle rifle', cls: 'rifle', p: [7.5, 7.5], f: [16, 6.5], t: [31, 4], rows: [
      '.........######................',
      '#########gaaaae#...............',
      '#vvvvvvv##c##c##################',
      '#wwwwwwwvaaaaaaaaaaaaaaaaaaaaaaE#',
      '#vvvvvvvvbbbbbbbbbbbbbbbbbbbbbbE#',
      '#vvvvv##ccbbbbbbb###############.',
      '.#####.#cc#dd#####.............',
      '.......#cc#dd#.................',
      '.......####dd#.................',
      '..........####.................'] }
  ],
  1: [
    { name: 'SMG A: MP5 style', cls: 'rifle', p: [5.5, 6], f: [11, 7], t: [23, 3.5], rows: [
      '....###############....',
      '###.#aaaaaaaaaaaaaa#...',
      '#.###bbbbbbbbbbbbbbb####',
      '###bbbbbbbbbbbbbbbbbbbb#',
      '..##ccc##cccccc#######.',
      '...#cc#.#gb#...........',
      '...#cc#.#gb#...........',
      '...####..#gb#..........',
      '.........#gb#..........',
      '..........###..........'] },
    { name: 'SMG B: Uzi style', cls: 'rifle', p: [7.5, 6], f: [14, 5.5], t: [19, 3.5], rows: [
      '...###############.',
      '..#aaaaaaaaaaaaaaa#',
      '##.#bbbbbbbbbbbbbbb###',
      '#.##cccccccccccccbbbb#',
      '####ccccccccccccc####.',
      '....###cc#####cc#....',
      '......#gb#...#cc#....',
      '......#gb#...####....',
      '......#gb#...........',
      '......#gb#...........',
      '......####...........'] },
    { name: 'SMG C: P90 style', cls: 'rifle', p: [9.5, 6.5], f: [15, 6], t: [21, 4.5], rows: [
      '....############......',
      '...#gggggggggggg#.....',
      '..#aaaaaaaaaaaaaa###..',
      '.#bbbbbbbbbbbbbbbbbb###',
      '#bbbbbbb###bbbbbbbbbbb#',
      '#cccccc#...#ccccc######',
      '#cccccc#cc#ccccc#.....',
      '.#######cc#######.....',
      '.......####...........'] }
  ]
};

// The option the game uses until the director picks one (CRGOPT[i][CRGPICK[i]]).
const CRGPICK = { 1: 1, 6: 1 };   // director, Dec 6: SMG B (Uzi style) and H.Rifle B (AUG style)
for (const i in CRGPICK) if (!CRGA[i] && CRGOPT[i]) CRGA[i] = CRGOPT[i][CRGPICK[i]];
// A gun's picture as a pixel buffer, with camo cm painted on (frame fr of an animated camo). Camo follows the store's
// rule (render/camos.js camoC): metal-coloured pixels take the camo's pattern at their own brightness; outlines and bright
// coloured accents (energy glow, red trim, gold) keep their colours.
const CRGB = {};
// Exact pictures by gun number: {b: pixel buffer}. A gun listed here is drawn from these pixels as they are (no automatic
// shading), with its points and hold in CRGA / CRGHOLD as usual. Filled by the Weapon Editor: what was applied to the game
// (data/weapon-edits.js, through weapons/weapon-custom.js) and, while the editor is open, the draft being previewed or tested.
const CRGX = {};
// detail: every coloured pixel right under the outline gets a lighter top edge, every one right over it a darker bottom
// edge, and the barrel's last column is a shade darker (the bore), so flat runs read as rounded metal and wood
function crGunShade(b) {
  const on = (x, y) => x >= 0 && y >= 0 && x < b.w && y < b.h && b.d[(y * b.w + x) * 4 + 3] > 0;
  const dark = (x, y) => { const i = (y * b.w + x) * 4; return b.d[i] + b.d[i + 1] + b.d[i + 2] < 60 };
  const edge = (x, y) => !on(x, y) || dark(x, y), ch = [];
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
    if (!on(x, y) || dark(x, y)) continue; const i = (y * b.w + x) * 4;
    let k = 1; if (edge(x, y - 1) && !edge(x, y + 1)) k = 1.22; else if (edge(x, y + 1) && !edge(x, y - 1)) k = .8;
    if (edge(x + 1, y) && x > b.w * .75) k *= .85;
    if (k != 1) ch.push([i, k]);
  }
  for (const [i, k] of ch) for (let j = 0; j < 3; j++) b.d[i + j] = Math.min(255, Math.max(0, b.d[i + j] * k + (k > 1 ? 10 : 0)));
}
function crGunArt(i, cm, fr) {
  const A = CRGA[i]; if (!A) return null; cm = cm || 0; const an = cm && typeof CAMO != 'undefined' && CAMO[cm] && CAMO[cm].an; fr = an ? (fr || 0) & 7 : 0;
  const key = i + '_' + cm + '_' + fr; if (CRGB[key]) return CRGB[key];
  const X_ = CRGX[i] && CRGX[i].b, w = X_ ? X_.w : Math.max(...A.rows.map(r => r.length)), h = X_ ? X_.h : A.rows.length, b = pxNew(w, h);
  if (X_) b.d.set(X_.d);
  else { A.rows.forEach((r, y) => [...r].forEach((ch, x) => { const c = (A.c && A.c[ch]) || CRGPAL[ch]; if (c && ch != '.') pxSet(b, x, y, pxC(c)) })); crGunShade(b) }
  if (cm && typeof camoCol == 'function') {
    const lum = c => .3 * c[0] + .59 * c[1] + .11 * c[2], T = [], L = [];
    for (let k = 0; k < w * h; k++) { const o = k * 4; if (!b.d[o + 3]) continue; const r = b.d[o], g = b.d[o + 1], bb = b.d[o + 2], mx = Math.max(r, g, bb), mn = Math.min(r, g, bb), l = lum([r, g, bb]); if (l < 34 || mx - mn > 90 && mx > 170) continue; T.push(k); L.push(l) }
    L.sort((x, y) => x - y); const Lm = L.length ? L[L.length >> 1] : 100, sd = i * 13;
    for (const k of T) {
      const o = k * 4, x = k % w, y = k / w | 0, f = Math.max(.45, Math.min(1.6, lum([b.d[o], b.d[o + 1], b.d[o + 2]]) / Lm)), col = camoCol(cm, x * 2, y * 2, fr, sd);
      let r = col[0] * f, g = col[1] * f, bb = col[2] * f;
      if (cm == 7) { const u = x * 2 + y * 1.4, cc = fr / 8 * (w * 2 + 50) - 25, dd = Math.abs(u - cc), m = dd < 3 ? .7 : dd < 6 ? .35 : 0; r += (255 - r) * m; g += (255 - g) * m; bb += (255 - bb) * m }
      if (cm == 9 && col[1] > 150) { const q = .75 + .35 * Math.sin(fr * .785 + x * .3); r *= q; g *= q; bb *= q }
      b.d[o] = Math.min(255, r); b.d[o + 1] = Math.min(255, g); b.d[o + 2] = Math.min(255, bb);
    }
  }
  return CRGB[key] = b;
}
// The store shows the same complete pictures, enlarged by whole pixels (paintGuns in render/camos.js otherwise).
{
  const pg0 = typeof paintGuns == 'function' ? paintGuns : null;
  if (pg0) paintGuns = function (root) {
    pg0(root); if (!root || !root.querySelectorAll || typeof document == 'undefined') return;
    for (const cv of root.querySelectorAll('canvas[data-gn]')) {
      const gi = +cv.dataset.gn, art = crGunArt(gi, +cv.dataset.cm || 0, typeof gunFr == 'function' ? gunFr() : 0), g = cv.getContext && cv.getContext('2d'); if (!art || !g) continue;
      const W2 = cv.width, H2 = cv.height, k = Math.max(1, Math.floor(Math.min((W2 - 4) / art.w, (H2 - 4) / art.h, +cv.dataset.k * 1.6 || 99)));
      const t = document.createElement('canvas'); t.width = art.w; t.height = art.h; const tg = t.getContext('2d'); if (!tg || !tg.createImageData) continue;
      const id = tg.createImageData(art.w, art.h); id.data.set(art.d); tg.putImageData(id, 0, 0);
      g.clearRect(0, 0, W2, H2); g.imageSmoothingEnabled = false; g.drawImage(t, Math.round((W2 - art.w * k) / 2), Math.round((H2 - art.h * k) / 2), art.w * k, art.h * k);
    }
  };
}
// what the Weapon Editor applied to the game (weapons/weapon-custom.js): pictures, points and holds
if (typeof wxArt == 'function') wxArt();
