#!/usr/bin/env node
// Character tool: previews and checks characters made for the character system (src/js/chars/, docs/TOOLS.md).
// It draws with the game's own code (the built index.html), so what it shows is what the game draws.
//   node tools/chars.js list                     → characters, their atlases and guns with a grip setup
//   node tools/chars.js sheet dave out.png       → pose sheet: 16 aim angles × every idle/walk frame, enlarged, with the
//                                                  1:1 picture beside it; options --scale 4 --gun 0 --bg 86,150,70
//   node tools/chars.js turn dave out.png        → the aim swept round in 64 steps (walking), 1:1 and enlarged
//   node tools/chars.js guns out.png             → every gun picture (CRGA) and the options waiting for a choice (CRGOPT),
//                                                  1:1 and enlarged, with the grip (green), support hand (blue) and tip (red)
//   node tools/chars.js looks out.png            → zombie looks (chars/zombie-looks.js): a wave's dealt looks, each in 8
//                                                  directions standing, plus a walk and an attack strip; options --pool
//                                                  suburb --type 0 --seed 1 --wave 1 --n 12 --scale 4
//   node tools/chars.js check-parts              → every zombie outfit (ZLOUT): all directions and frames drawn, no gap
//                                                  across the body, what the cell cuts off (warnings), every colour known
//   node tools/chars.js check dave               → frame bounds, empty or duplicate frames, missing directions, anchors,
//                                                  the walk's foot line, grips that reach the gun; exit code 1 on errors
// Build first (node tools/build.js). Recording real gameplay: tools/chars-record.js.
const fs = require('fs'), path = require('path');
const H = require('./lib/headless'), PNG = require('./lib/png');
const args = process.argv.slice(2), cmd = args[0], id = args[1];
const opt = (k, d) => { const i = args.indexOf('--' + k); return i > 0 ? args[i + 1] : d };
const G = H.loadGame({ expose: ['CRGA', 'CRGOPT', 'CRGPAL', 'CRDEF', 'CRG', 'CRB', 'CRAX', 'CRAY', 'crPaint', 'crSnap', 'crS', 'crGunPx', 'pxNew', 'CH', 'ZLLOOK', 'ZLD5', 'ZLDIR', 'ZLFLIP', 'ZLFR', 'ZLCW', 'ZLBW', 'ZLCH', 'zlBake', 'zlWave', 'zlKey', 'zlMake', 'zlRng', 'ZLOUT', 'zlCheckAll'] });
function def(id) { const D = G.CRDEF[id]; if (!D) { console.error('no character "' + id + '" (have: ' + Object.keys(G.CRDEF).join(', ') + ')'); process.exit(2) } D.px = PNG.read(path.join(H.ROOT, 'src', 'assets', 'chars', D.j.id + '.png')); return D }
// a stand-in player in a given pose
function paint(D, a, col, gun) {
  const p = { ci: D.ci, cur: gun, a, x: 0, y: 0 }, s = G.crS(p), dir = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8;
  s.dir = dir; if (col >= D.j.idle) { s.mv = 1; s.ph = (col - D.j.idle + .5) / D.j.walk } else { s.mv = 0; s.idle = col ? 2 : 0 }
  const P0 = G.crSnap(p), b = G.pxNew(G.CRB, G.CRB); G.crPaint(b, P0); return { b, P0 };
}
const bg = (opt('bg', '86,150,70')).split(',').map(Number).concat(255);
function grid(cells, cols, k) {     // cells: list of {w,h,d}; laid out enlarged
  const w = cells[0].w, h = cells[0].h, rows = Math.ceil(cells.length / cols), o = PNG.blank(cols * (w * k + 2), rows * (h * k + 2), [30, 30, 30, 255]);
  cells.forEach((c, i) => { const t = PNG.blank(w, h, bg); PNG.paste(t, c, 0, 0); PNG.paste(o, PNG.scale(t, k), (i % cols) * (w * k + 2), Math.floor(i / cols) * (h * k + 2)) });
  return o;
}
const crop = b => PNG.crop(b, 12, 8, 48, 60);
if (cmd == 'list') {
  for (const k in G.CRDEF) { const D = G.CRDEF[k]; console.log(k + ': survivor ' + D.ci + ' (' + (G.CH[D.ci] || {}).n + '), cell ' + D.j.cell.join('x') + ', ' + D.j.dirs + ' directions, ' + D.j.idle + ' idle + ' + D.j.walk + ' walk frames') }
  console.log('guns with a grip setup: ' + Object.keys(G.CRG).join(', '));
} else if (cmd == 'sheet') {
  const D = def(id), k = +opt('scale', 4), gun = +opt('gun', 0), cols = D.j.idle + D.j.walk, cells = [];
  for (let i = 0; i < 16; i++) for (let c = 0; c < cols; c++) cells.push(crop(paint(D, i * Math.PI / 8, c, gun).b));
  PNG.write(args[2], grid(cells, cols, k)); console.log('wrote ' + args[2] + ' (rows: aim 0°, 22.5° … clockwise from east; columns: idle ×' + D.j.idle + ', walk ×' + D.j.walk + ')');
} else if (cmd == 'turn') {
  const D = def(id), k = +opt('scale', 4), cells = [];
  for (let i = 0; i < 64; i++) cells.push(crop(paint(D, i * Math.PI / 32, D.j.idle + (i % D.j.walk), +opt('gun', 0)).b));
  PNG.write(args[2], grid(cells, 16, k)); console.log('wrote ' + args[2]);
} else if (cmd == 'guns') {
  const k = +opt('scale', 5), items = [];
  const add = (label, A) => { if (A && A.rows) items.push({ label, A }) };
  for (const i in G.CRGA) add(i + ' ' + (G.CH ? '' : ''), G.CRGA[i]);
  for (const i in G.CRGOPT) G.CRGOPT[i].forEach((A, j) => add('option ' + i + '.' + j + ' ' + A.name, A));
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16), 255];
  const pic = A => { const w = Math.max(...A.rows.map(r => r.length)), h = A.rows.length, o = PNG.blank(w, h); A.rows.forEach((r, y) => [...r].forEach((ch, x) => { const c = (A.c && A.c[ch]) || G.CRGPAL[ch]; if (c && ch != '.') o.d.set(hex(c), (y * w + x) * 4) })); return o };
  const pics = items.map(it => pic(it.A)), W = Math.max(...pics.map(p => p.w)) * (k + 1) + 16, Hh = pics.reduce((s, p) => s + p.h * k + 8, 8);
  const o = PNG.blank(W, Hh, [70, 120, 60, 255]); let y = 4;
  pics.forEach((p, i) => {
    PNG.paste(o, p, 4, y); const big = PNG.scale(p, k), A = items[i].A, x0 = p.w + 12;
    PNG.paste(o, big, x0, y);
    for (const [pt, col] of [[A.p, [60, 255, 60, 255]], [A.f, [70, 140, 255, 255]], [A.t, [255, 50, 50, 255]]]) if (pt) { const cx = x0 + Math.round(pt[0] * k), cy = y + Math.round(pt[1] * k); for (let d = -1; d <= 1; d++) { o.d.set(col, (cy * o.w + cx + d) * 4); o.d.set(col, ((cy + d) * o.w + cx) * 4) } }
    y += p.h * k + 8;
  });
  PNG.write(args[1], o); console.log('wrote ' + args[1] + ': ' + items.map(it => it.label).join(' | '));
} else if (cmd == 'looks') {
  // the looks one wave deals for a type, each as a row: 8 directions standing, then the walk (E) and the attack (SE)
  const out = id || 'looks.png', k = +opt('scale', 4), n = +opt('n', 12), t = +opt('type', 0);
  const lw = G.zlWave ? null : null; G.__set = 1;
  const rnd = G.zlRng(+opt('seed', 1) ^ Math.imul(+opt('wave', 1) + 1, 0x9E3779B1)), looks = [];
  for (let i = 0; looks.length < n && i < n * 8; i++) { const L = G.zlMake(rnd, opt('pool', 'suburb'), t), key = G.zlKey(L); if (!looks.find(q => q.key == key)) looks.push({ key, L }) }
  const CW = G.ZLBW || G.ZLCW, CH = G.ZLCH, cols = 8 + 1 + 8 + 1 + 4, img = PNG.blank(cols * CW * k + 40, looks.length * (CH * k + 6) + 6, bg);
  const t0 = Date.now(); let bakeMs = 0;
  looks.forEach((q, r) => {
    const a = Date.now(), E = G.zlBake(q.L); bakeMs += Date.now() - a;
    const cell = (dk, col) => PNG.crop(E.buf, col * CW, G.ZLD5.indexOf(dk) * CH, CW, CH);   // E.buf: the look's own sheet
    const put = (im, c, flip) => { if (flip) { const f = PNG.blank(CW, CH); for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) f.d.set(im.d.subarray((y * CW + x) * 4, (y * CW + x) * 4 + 4), (y * CW + CW - 1 - x) * 4); im = f } PNG.paste(img, PNG.scale(im, k), 10 + c * CW * k + (c > 8 ? 10 : 0) + (c > 17 ? 10 : 0), 6 + r * (CH * k + 6)) };
    for (let d = 0; d < 8; d++) put(cell(G.ZLDIR[d], G.ZLFR.idle[0]), d, G.ZLFLIP[d]);
    for (let f = 0; f < 8; f++) put(cell('E', G.ZLFR.walk[0] + f), 9 + f, 0);
    for (let f = 0; f < 4; f++) put(cell('SE', G.ZLFR.atk[0] + f), 18 + f, 0);
  });
  PNG.write(out, img); console.log('wrote ' + out + ': ' + looks.length + ' looks, baked in ' + bakeMs + ' ms (' + (bakeMs / looks.length).toFixed(1) + ' ms each)');
} else if (cmd == 'check') {
  const D = def(id), J = D.j, A = D.px, E = [], W = [];
  const [cw, ch] = J.cell, cols = J.idle + J.walk;
  if (A.w != cw * cols || A.h != ch * J.dirs) E.push('atlas is ' + A.w + 'x' + A.h + ', expected ' + cw * cols + 'x' + ch * J.dirs);
  const sig = {};
  for (let d = 0; d < J.dirs; d++) for (let c = 0; c < cols; c++) {
    const f = PNG.crop(A, c * cw, d * ch, cw, ch); let n = 0, x0 = cw, y0 = ch, x1 = -1, y1 = -1, semi = 0;
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const a = f.d[(y * cw + x) * 4 + 3]; if (a) { n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); if (a < 255) semi++ } }
    const at = 'dir ' + d + ' frame ' + c;
    if (!n) { E.push(at + ' is empty'); continue }
    if (semi) W.push(at + ': ' + semi + ' half-transparent pixels (art should be fully opaque or empty)');
    if (x0 == 0 || y0 == 0 || x1 == cw - 1) W.push(at + ': touches the cell edge (no padding)');
    // idle stands exactly on the anchor; a walking foot may step up to 2 px toward the camera (lower on screen) or away
    if (c < J.idle ? y1 != J.anchor[1] - 1 : Math.abs(y1 - (J.anchor[1] - 1)) > 2) E.push(at + ': feet end on row ' + y1 + ', the anchor says ' + (J.anchor[1] - 1));
    const key = Buffer.from(f.d).toString('base64'); if (sig[key] && c >= J.idle) W.push(at + ' is the same as ' + sig[key]); sig[key] = sig[key] || at;
    if (J.bob[d][c] == null) E.push(at + ': no body offset (bob)');
  }
  if (J.dir.length != J.dirs) E.push('direction geometry for ' + J.dir.length + ' of ' + J.dirs + ' directions');
  J.dir.forEach((g, d) => { if (!(g.cx > 4 && g.cx < cw - 4 && g.shoulderY > 2 && g.shoulderY < ch - 10 && g.half > 1)) E.push('dir ' + d + ': shoulder/chest geometry looks wrong ' + JSON.stringify(g)) });
  // every gun with a grip: both hands end on the grip, the barrel tip lies along the aim, the gun picture is fully inside
  // (guns made from the old pictures need a browser; here only hand-drawn ones are checked — the characters suite and
  // the recorder cover the rest)
  for (const gi in G.CRG) if (G.CRG[gi].rows) for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8, { P0 } = paint(D, a, J.idle, +gi);
    for (const arm of P0.arms) { const g = P0.dual && arm.side == -1 ? P0.dual.G2 : P0.G, d = Math.hypot(arm.H[0] - g[0], arm.H[1] - g[1]);   // two pistols (Hank): a gun in each hand
      if (d > 1.5) E.push('gun ' + gi + ' aim ' + (i * 22.5) + '°: a hand is ' + d.toFixed(1) + ' px off the grip') }
    const ta = Math.atan2(P0.T[1] - P0.G[1], P0.T[0] - P0.G[0]), off = Math.abs(Math.atan2(Math.sin(ta - P0.qa), Math.cos(ta - P0.qa)));
    if (off > .35) E.push('gun ' + gi + ' aim ' + (i * 22.5) + '°: the barrel tip is ' + (off * 57.3).toFixed(0) + '° off the aim');
    if (P0.T[0] < 0 || P0.T[1] < 0 || P0.T[0] >= G.CRB || P0.T[1] >= G.CRB) E.push('gun ' + gi + ' aim ' + (i * 22.5) + '°: the barrel tip is outside the picture');
  }
  W.forEach(w => console.log('warning: ' + w)); E.forEach(e => console.log('ERROR: ' + e));
  console.log(id + ': ' + E.length + ' errors, ' + W.length + ' warnings'); process.exit(E.length ? 1 : 0);
} else if (cmd == 'check-parts') {
  // the Character Lab's checks (dev/character-lab.js, zlCheckAll) on every outfit
  // errors: nothing drawn, a gap across the body, an unknown colour or body; warnings: pixels the cell cuts off in the game
  const R = G.zlCheckAll(), ids = Object.keys(R), n = Object.keys(G.ZLOUT).length, warn = m => /^cut off/.test(m); let ne = 0, nw = 0;
  for (const id of ids) for (const w of R[id]) { if (warn(w)) nw++; else ne++; if (!warn(w) || opt('warnings', 0)) console.log((warn(w) ? 'warning ' : 'ERROR   ') + id.padEnd(14) + w) }
  const byO = ids.filter(id => R[id].some(warn)).map(id => id + ' (' + R[id].filter(warn).length + ')');
  if (byO.length) console.log('pixels cut off by the 32 px cell (--warnings 1 lists them): ' + byO.join(', '));
  console.log(n + ' outfits checked: ' + ne + ' errors, ' + nw + ' warnings'); process.exit(ne ? 1 : 0);
} else { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 9).map(l => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(cmd ? 2 : 0) }
