#!/usr/bin/env node
// Pieces on an empty floor, each at the top, the middle and the bottom of the screen (and so left, middle and right), as the real game draws them in
// the 2.5D view: the quickest way to look at a model while building it. The floor, the light and the per-map models are those of --map.
//   node tools/model-view.js OUT.png --map 2 g_round lantern coffin@60 veh:semi@90 'signboard:{"tx":"A|B"}'
//     kind@degrees turns it, kind:{...} sets its fields as in a map file (tx, color, var), veh:kind is a vehicle
//     --bright (without the map's darkness)  --person (a zombie in front of, behind and beside each, the player between them)  --dx 150 (px between pieces)  --html old.html
// Needs Playwright with Chromium (the same set-up as tools/bench-horde.js). Free tools only.
const fs = require('fs'), { chromium, openMap, args } = require('./lib/live-map'), { has, arg } = args();
const VAL = new Set(['--map', '--dx', '--html']), pos = []; for (let i = 2; i < process.argv.length; i++) { const a = process.argv[i]; if (VAL.has(a)) i++; else if (!a.startsWith('--')) pos.push(a) }
const OUT = pos.shift(), MID = +arg('map', '15'), DX = +arg('dx', '150');
const KS = pos.map(s => { const m = /^((?:veh:)?[a-z0-9_]+)(?:@(-?\d+))?(?::(\{.*\}))?$/i.exec(s); return m ? { k: m[1], r: +(m[2] || 0), o: m[3] ? JSON.parse(m[3]) : {} } : null }).filter(Boolean);
if (!OUT || !KS.length) { console.log('usage: node tools/model-view.js OUT.png --map N kind[@rot][:{…}] … [--bright] [--person] [--dx 150]'); process.exit(1) }
// one page of pieces: the map emptied, the pieces put on it, the game started on it, one picture taken
const PAGE = async ([mid, L, dx, bright, person]) => {
  const J0 = window.mvJ || (window.mvJ = JSON.parse(JSON.stringify(BIMF[mid]))), J = JSON.parse(JSON.stringify(J0));
  for (const q of ['props', 'vehicles', 'decals', 'effects', 'areas', 'paths', 'features', 'walls', 'zombieSpawns']) J[q] = [];
  if (bright) delete J.lighting; const cx = J.width * 16, cy = J.height * 16, n = L.length, x0 = cx - (n - 1) * dx / 2, rows = [-270, 20, 300]; J.playerStart = { x: cx, y: cy }; let id = 0;
  L.forEach((q, i) => rows.forEach(ry => { const v = q.k.startsWith('veh:'); (v ? J.vehicles : J.props).push(Object.assign({ id: 'm' + id++, kind: q.k.replace('veh:', ''), x: Math.round(x0 + i * dx), y: Math.round(cy + ry) }, q.r ? { rot: q.r } : {}, q.o)) }));
  BIMF[mid] = J; const lb = loopBody; mapId = mid; S.mp = mid; setGM('f'); const mo = mapOK; mapOK = () => true; try { window.start() } finally { mapOK = mo; BIMF[mid] = J0 } await new Promise(r => setTimeout(r, 700)); loopBody = lb;
  hud = function () {}; camT = () => ({ x: cx, y: cy }); mode = 'play'; BRK = null; BN = [];
  for (const q of PL) { q.x = person ? x0 + dx * .5 : cx - 5000; q.y = cy + 30; q.hp = 100; q.inv = 0; q.a = 1.57; q.mv = 0; q.dead = 0 } zs.length = 0;
  if (person) for (let i = 0; i < n; i++) for (const [j, ry] of rows.entries()) { const z = mk(0, x0 + i * dx + (j - 1) * 8, cy + ry + (j == 1 ? -34 : 14)); z.ri = 0; z.rT = 0; z.a = 1.57; zs.push(z) }
  for (let f = 0; f < 26; f++) { last = performance.now(); drawW(); await new Promise(r => setTimeout(r, 24)) } for (let f = 0; f < 3; f++) { last = performance.now(); PVCN.fix = 60; drawW(); PVCN.fix = 0 }
  const c = document.createElement('canvas'); c.width = C.width; c.height = C.height; const g = c.getContext('2d'); g.drawImage(C, 0, 0); g.fillStyle = '#ff0'; g.font = 'bold 12px monospace';
  L.forEach((q, i) => g.fillText(q.k + (q.r ? '@' + q.r : ''), x0 + i * dx - cam.x - 30, C.height - 6)); return c.toDataURL('image/png') };
const SHEET = async P => { const I = await Promise.all(P.map(u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u }))), c = document.createElement('canvas'); c.width = I[0].width; c.height = I.reduce((s, i) => s + i.height + 8, 0); const g = c.getContext('2d'); let y = 0; for (const i of I) { g.drawImage(i, 0, y); y += i.height + 8 } return c.toDataURL('image/png') };
(async () => { const br = await chromium.launch(); try { const pg = await openMap(br, arg('html'), MID), per = Math.max(1, Math.floor(1180 / DX)), P = [];
  for (let i = 0; i < KS.length; i += per) P.push(await pg.evaluate(PAGE, [MID, KS.slice(i, i + per), DX, has('bright'), has('person')]));
  fs.writeFileSync(OUT, Buffer.from((await pg.evaluate(SHEET, P)).split(',')[1], 'base64')); console.log(`${KS.length} pieces on ${P.length} page${P.length > 1 ? 's' : ''}: ${OUT}`) } finally { await br.close() } })();
