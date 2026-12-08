#!/usr/bin/env node
// Horde benchmark: how many zombies the game can run, measured in the real game (headless Chrome).
//   node tools/bench-horde.js [--n 60,130,200,300,400] [--map 0] [--secs 4] [--types mix|0] [--onscreen 1] [--old 1]
// --onscreen 1 puts every zombie inside the view (the worst case for drawing); without it they come in from walking reach.
// For each horde size it fills the map with that many zombies near the player (spawnZ, the game's own placement), lets
// them close in for a second, then times every frame: the update (upd) and the drawing (draw, flushed so the raster work is
// counted). The player can't be hurt and doesn't shoot, so the count stays steady.
// Prints average and 95th-percentile milliseconds per frame. 16.7 ms is a 60 fps frame. Headless Chrome draws on the CPU,
// so absolute numbers are a worst case (a real GPU is faster); comparisons between runs and renderers are what count.
// --old 1 draws zombies with the old side-view sprites (test switch "Old zombie looks"), to compare with the new looks.
// Needs Playwright with Chromium (the same set-up as tools/chars-record.js). Free tools only.
const path = require('path');
const ROOT = path.join(__dirname, '..');
let chromium; try { ({ chromium } = require('playwright')) } catch (e) { console.error('needs playwright: npm i -D playwright && npx playwright install chromium'); process.exit(2) }
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d };
const NS = arg('n', '60,130,200,300,400').split(',').map(Number), MAP = +arg('map', 0), SECS = +arg('secs', 4);
const ONS = +arg('onscreen', 0), TYPES = arg('types', 'mix'), PLAYERS = +arg('players', 1), ZL = +arg('old', 0);
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  await pg.goto('file://' + path.join(ROOT, 'index.html'));
  await pg.waitForFunction(() => typeof start == 'function' && typeof spawnZ == 'function');
  await pg.evaluate(() => { window.requestAnimationFrame = () => 0 });
  const rows = [];
  for (const N of NS) {
    const r = await pg.evaluate(([N, MAP, SECS, TYPES, PLAYERS, ZL, ONS]) => {
      S.tut = 1; S.ac.name = S.ac.name || 'Tester'; try { endIntro() } catch (e) {}
      S.dev = 1; S.dt = Object.assign(S.dt || {}, { god: 1 }); S.dt.zold = ZL ? 1 : 0;
      setGM('f'); mapId = MAP; S.mp = MAP; sel = 0; { const mo = mapOK; mapOK = () => true; try { start() } finally { mapOK = mo } }
      BRK = null; mode = 'play'; for (const k in keys) delete keys[k]; mouse.d = 0;
      if (PLAYERS > 1 && typeof MPn != 'undefined') { /* split screen not set up here yet */ }
      const mix = [0, 0, 0, 0, 0, 1, 1, 1, 2, 2, 3, 4, 10, 18, 19], pick = i => TYPES == 'mix' ? mix[i % mix.length] : +TYPES;
      zs = []; let k = 0; const fill = () => { let g = 0; while (zs.length < N && g++ < N * 4) { const z = spawnZ(pick(k++)); if (z) { z.ri = 0; z.rT = 0; if (ONS) { z.x = P.x + (Math.random() - .5) * W * .9; z.y = P.y + (Math.random() - .5) * H * .85 } } } if (zs.length > N) zs.length = N };
      let now = performance.now(); const step = () => { now += 1000 / 60; loop(now) };
      fill(); for (let i = 0; i < 60; i++) { step(); fill() }
      // timed frames: the same work loop() does, split into update and draw
      const U = [], Dw = [], dt = 1 / 60, g = C.getContext('2d');
      for (let i = 0; i < SECS * 60; i++) {
        now += 1000 / 60; last = now - 1000 / 60;
        const a = performance.now(); upd(dt); const b = performance.now(); draw(); g.getImageData(0, 0, 1, 1); const c = performance.now();
        U.push(b - a); Dw.push(c - b); fill();
      }
      const st = A => { const s = A.slice().sort((x, y) => x - y); return [A.reduce((x, y) => x + y, 0) / A.length, s[Math.floor(s.length * .95)]] };
      const vis = zs.filter(z => z.x > cam.x - 40 && z.x < cam.x + W + 40 && z.y > cam.y - 60 && z.y < cam.y + H + 40).length;
      return { N, alive: zs.length, vis, u: st(U), d: st(Dw), t: st(U.map((x, i) => x + Dw[i])) };
    }, [N, MAP, SECS, TYPES, PLAYERS, ZL, ONS]);
    rows.push(r);
    const f = v => v.toFixed(1).padStart(6);
    console.log(`${String(r.N).padStart(4)} zombies (${r.vis} on screen) | update ${f(r.u[0])} avg ${f(r.u[1])} p95 | draw ${f(r.d[0])} avg ${f(r.d[1])} p95 | frame ${f(r.t[0])} avg ${f(r.t[1])} p95 ms`);
  }
  if (errs.length) console.log('page errors:', errs.slice(0, 5));
  await br.close();
})().catch(e => { console.error(e); process.exit(1) });
