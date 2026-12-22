#!/usr/bin/env node
// Set-up scenes of the real game in one picture: where the player stands, where the camera looks, which zombies or bosses stand where. For checking who hides whom,
// a boss beside a machine, a doorway with a crowd, the same place before and after.
//   node tools/scene-shots.js OUT.png --map 2 --scenes scenes.json      (or the list itself: --scenes '[{"p":[900,900]}]')
//     a scene: {"n": "its name", "p": [x,y] the player, "cam": [x,y] what the camera looks at (the player), "at": [x,y] the middle of the picture (the camera), "c": [w,h] its size
//     (640,420), "k": zoom (1.6), "ko": frames to let roofs and walls finish fading (50), "z": [[type,x,y], …] zombies and bosses (ZT in data/tables.js), "bright": 1 without the
//     map's darkness, "js": "…" run before it is drawn}
//     --before old.html: each scene twice, the old build on the left      --html other.html
// Needs Playwright with Chromium (the same set-up as tools/bench-horde.js). Free tools only.
const fs = require('fs'), { chromium, openMap, args } = require('./lib/live-map'), { arg } = args(), OUT = process.argv[2], MID = +arg('map', '15'), S0 = arg('scenes');
if (!OUT || OUT.startsWith('--') || !S0) { console.log('usage: node tools/scene-shots.js OUT.png --map N --scenes scenes.json [--before old.html]'); process.exit(1) }
const SC = JSON.parse(S0.trim()[0] == '[' ? S0 : fs.readFileSync(S0, 'utf8'));
const TAKE = async s => { if (!window.ssC) { hud = function () {}; const c0 = camT; camT = p => window.ssC || c0(p); window.ssLT = HS.LT }
  const p = s.p || s.cam, cm = s.cam || p, at = s.at || cm, [w, h] = s.c || [640, 420], k = s.k || 1.6; window.ssC = { x: cm[0], y: cm[1] }; mode = 'play'; BRK = null; HS.LT = s.bright ? null : window.ssLT;
  for (const q of PL) { q.x = p[0]; q.y = p[1]; q.hp = q.mx || 100; q.inv = 0; q.a = s.a != null ? s.a : 1.57; q.mv = 0; q.dead = 0 } zs.length = 0; for (const [t, x, y] of s.z || []) { const z = mk(t, x, y); z.ri = 0; z.rT = 0; z.a = 1.57; zs.push(z) }
  if (s.js) (0, eval)(s.js); for (let f = 0; f < (s.ko || 50); f++) { last = performance.now(); drawW(); await new Promise(r => setTimeout(r, 24)) } for (let f = 0; f < 3; f++) { last = performance.now(); PVCN.fix = 60; drawW(); PVCN.fix = 0 }
  const c = document.createElement('canvas'); c.width = w * k; c.height = h * k + 16; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#223'; g.fillRect(0, 0, c.width, c.height); g.drawImage(C, Math.round(at[0] - cam.x - w / 2), Math.round(at[1] - cam.y - h / 2), w, h, 0, 16, w * k, h * k); g.fillStyle = '#ff0'; g.font = '12px monospace'; g.fillText(s.n || p.join(','), 3, 12); return c.toDataURL('image/png') };
const SHEET = async ([P, pair]) => { const I = await Promise.all(P.map(u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u }))), at = []; let x = 0, y = 0, rh = 0, W_ = 0; I.forEach((i, n) => { if (x && (pair ? n % 2 == 0 : x + i.width > 2400)) { x = 0; y += rh + 6; rh = 0 } at.push([x, y]); x += i.width + 6; rh = Math.max(rh, i.height); W_ = Math.max(W_, x) });
  const c = document.createElement('canvas'); c.width = W_; c.height = y + rh; const g = c.getContext('2d'); g.fillStyle = '#14161c'; g.fillRect(0, 0, c.width, c.height); I.forEach((i, n) => g.drawImage(i, at[n][0], at[n][1])); return c.toDataURL('image/png') };
(async () => { const br = await chromium.launch(), B = arg('before'), run = async html => { const pg = await openMap(br, html, MID), o = []; for (const s of SC) o.push(await pg.evaluate(TAKE, s)); return [pg, o] };
  try { const old = B ? (await run(B))[1] : null, [pg, now] = await run(arg('html')), P = old ? now.flatMap((u, i) => [old[i], u]) : now; fs.writeFileSync(OUT, Buffer.from((await pg.evaluate(SHEET, [P, !!old])).split(',')[1], 'base64')); console.log(`${SC.length} scenes: ${OUT}`) } finally { await br.close() } })();
