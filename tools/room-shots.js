#!/usr/bin/env node
// Pictures of a map as players see it, put together on sheets: what to look at in a polish pass. The real game draws them (headless Chrome).
//   node tools/room-shots.js OUT --map 15                  every building from inside: a person stands in it, so its roof and near walls fade
//   node tools/room-shots.js OUT --map 3 --floors          every room (floor area) instead of every building; --area 6000 leaves small ones out
//   node tools/room-shots.js OUT --map 15 --sweep [x0,y0,x1,y1]     the whole map (or a part), screen by screen, nobody inside anything
//   node tools/room-shots.js OUT --map 15 --at 1590,1590 1240,1640,330,440      close-ups: x,y (a person stands there)[,width,height of the picture]
//     --zoom 1.7   --per 6 (pictures a sheet)   --html old.html (another build, to compare)   --walkers 1 (two zombies beside the person)
// Writes OUT_0.png, OUT_1.png, ... Each picture is labelled with its area and where the person stands.
// Needs Playwright with Chromium (the same set-up as tools/bench-horde.js). Free tools only.
const fs = require('fs'), { chromium, openMap, args } = require('./lib/live-map'), { has, arg } = args();
const OUT = process.argv[2], MID = +arg('map', '15'), SW = has('sweep'), Z = +arg('zoom', SW ? 1 : has('at') ? 2.4 : 1.7), PER = +arg('per', SW ? 2 : 6);
if (!OUT || OUT.startsWith('--')) { console.log('usage: node tools/room-shots.js OUT --map N [--floors | --sweep [x0,y0,x1,y1] | --at x,y[,w,h] ...]'); process.exit(1) }
const list = k => { const i = process.argv.indexOf('--' + k), L = []; for (let j = i + 1; i > 0 && j < process.argv.length && !process.argv[j].startsWith('--'); j++) L.push(process.argv[j].split(',').map(Number)); return L };
// what to take: [{n, p: where the person stands, c: [x, y] the picture's middle, s: [w, h]}]
const PLAN = ([what, AREA, box, AT]) => {
  const D = cmRead(JSON.stringify(BIMF[mapId])).doc, L = [], R = Math.round;
  if (what == 'at') return AT.map(a => ({ n: a.slice(0, 2).join(','), p: [a[0], a[1]], c: [a[0], a[1] - 10], s: [a[2] || 260, a[3] || 190] }));
  if (what == 'sweep') { const [x0, y0, x1, y1] = box || [0, 0, WW, WH], nx = Math.max(1, Math.ceil((x1 - x0) / 1240)), ny = Math.max(1, Math.ceil((y1 - y0) / 740)); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const c = [R(x0 + (x1 - x0) * (i + .5) / nx), R(y0 + (y1 - y0) * (j + .5) / ny)]; L.push({ n: c.join(','), p: c, c, s: [Math.ceil((x1 - x0) / nx) + 20, Math.ceil((y1 - y0) / ny) + 20] }) } return L }
  const free = (x, y) => { for (const w of wlAt(x, y)) { const a = Math.max(w[0], Math.min(x, w[0] + w[2])), b = Math.max(w[1], Math.min(y, w[1] + w[3])); if ((x - a) ** 2 + (y - b) ** 2 < 121) return false } return true };
  const F = what == 'floors' ? D.areas.filter(a => a.a == 'floor' && a.w * a.h >= AREA) : (D.feats || []).concat(D.areas).filter(f => (f.f == 'roof' || f.a == 'roof') && f.w > 80 && f.h > 60);
  for (const f of F) { const cx = f.x + f.w / 2, cy = f.y + f.h / 2; let b = null, bd = 1e9; for (let y = f.y + 24; y < f.y + f.h - 10; y += 6) for (let x = f.x + 14; x < f.x + f.w - 12; x += 6) { const d = Math.hypot(x - cx, (y - cy) * 1.3); if (d < bd && free(x, y) && !D.obj.some(o => !o.dc && !o.fx && Math.abs(o.x - x) < 26 && Math.abs(o.y - y) < 24)) { bd = d; b = [x, y] } }
    L.push({ n: (f.id || '') + ' ' + [f.x, f.y, f.w, f.h].map(R).join(','), p: b || [cx, cy], c: [cx, cy + 10], s: [Math.min(1180, f.w + 70), Math.min(720, f.h + 90)] }) }
  return L.sort((a, b) => a.c[1] - b.c[1] || a.c[0] - b.c[0]);
};
const SHEET = async ([SC, k, zz]) => {
  if (!window.rsC) { hud = function () {}; const c0 = camT; camT = p => window.rsC || c0(p) }
  let W_ = 0, H_ = 0, x = 0, y = 0, rh = 0; const cell = []; for (const s of SC) { const [w, h] = s.s; if (x && x + w * k > 2400) { x = 0; y += rh + 20; rh = 0 } cell.push([x, y]); x += w * k + 6; rh = Math.max(rh, h * k); W_ = Math.max(W_, x); H_ = Math.max(H_, y + rh + 20) }
  const cv = document.createElement('canvas'); cv.width = W_; cv.height = H_; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#223'; g.fillRect(0, 0, W_, H_);
  for (let i = 0; i < SC.length; i++) { const s = SC[i]; window.rsC = { x: s.c[0], y: s.c[1] }; mode = 'play'; BRK = null; for (const q of PL) { q.x = s.p[0]; q.y = s.p[1]; q.hp = q.mx || 100; q.inv = 0; q.a = 1.57; q.mv = 0; q.dead = 0 }
    zs.length = 0; if (zz) for (const d of [-34, 34]) { const z = mk(0, s.p[0] + d, s.p[1] + 6); z.ri = 0; z.rT = 0; z.a = 1.57; zs.push(z) }
    for (let f = 0; f < 50; f++) { last = performance.now(); drawW(); await new Promise(r => setTimeout(r, 24)) } for (let f = 0; f < 3; f++) { last = performance.now(); PVCN.fix = 60; drawW(); PVCN.fix = 0 }
    const [w, h] = s.s; g.drawImage(C, Math.round(s.c[0] - cam.x - w / 2), Math.round(s.c[1] - cam.y - h / 2), w, h, cell[i][0], cell[i][1] + 16, w * k, h * k); g.fillStyle = '#ff0'; g.font = '12px monospace'; g.fillText(s.n + '  @' + s.p.map(Math.round).join(','), cell[i][0] + 3, cell[i][1] + 12) }
  return cv.toDataURL('image/png');
};
(async () => {
  const br = await chromium.launch();
  try { const pg = await openMap(br, arg('html'), MID), box = (list('sweep')[0] || []).length == 4 ? list('sweep')[0] : null, L = await pg.evaluate(PLAN, [SW ? 'sweep' : has('at') ? 'at' : has('floors') ? 'floors' : 'roofs', +arg('area', 6000), box, list('at')]); let n = 0;
    for (let a = 0; a < L.length; a += PER) { const u = await pg.evaluate(SHEET, [L.slice(a, a + PER), Z, has('walkers')]); fs.writeFileSync(`${OUT}_${n++}.png`, Buffer.from(u.split(',')[1], 'base64')) }
    console.log(`${L.length} pictures on ${n} sheets: ${OUT}_0.png …`) } finally { await br.close() }
})();
