#!/usr/bin/env node
// Death benchmark: what zombie deaths and dead bodies cost, measured in the real game (headless Chrome).
//   node tools/bench-deaths.js [--only kill,corpses,breakdown,sustained,rocket] [--map 0] [--set key=value,...] [--json out.json]
// Scenarios (from the death-animation brief, section 15):
//   kill       1, 10, 20, 50 and 100 zombies killed in the same frame (half by a close shotgun, half by a pistol from range):
//              the kill frame and the next 1.5 s (while they fall)
//   corpses    160 bodies lying still, with 0 and with 100 living zombies on screen
//   breakdown  160 bodies all breaking down into the ground at once
//   rocket     5 blasts in a row, 20 zombies each
//   sustained  10 kills every quarter second for 12 s (the cap keeps it at 160 bodies): frame times and JS heap growth
// Every scenario times each frame's update (upd) and drawing (draw, flushed so raster work counts), and separately the
// time spent drawing bodies (zlDeadDraw). Prints average, 95th percentile and worst frame in ms. 16.7 ms = 60 fps.
// --set changes test switches first (S.dt), e.g. --set dold=1 for the old death look, so old and new can be compared.
// Headless Chrome draws on the CPU: absolute numbers are a worst case; compare runs with each other.
// Needs Playwright with Chromium (as tools/bench-horde.js). Free tools only.
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
let chromium; try { ({ chromium } = require('playwright')) } catch (e) { try { ({ chromium } = require('/opt/npm-tools/node_modules/playwright')) } catch (e2) { console.error('needs playwright: npm i -D playwright && npx playwright install chromium'); process.exit(2) } }
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d };
const ONLY = arg('only', 'kill,corpses,breakdown,rocket,sustained').split(','), MAP = +arg('map', 0), JSONOUT = arg('json', '');
const SET = Object.fromEntries((arg('set', '') || '').split(',').filter(Boolean).map(kv => { const [k, v] = kv.split('='); return [k, isNaN(+v) ? v : +v] }));
(async () => {
  const br = await chromium.launch({ args: ['--enable-precise-memory-info', '--js-flags=--expose-gc'] }), pg = await br.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  await pg.goto('file://' + path.join(ROOT, 'index.html'));
  await pg.waitForFunction(() => typeof start == 'function' && typeof spawnZ == 'function');
  await pg.evaluate(([MAP, SET]) => {
    window.requestAnimationFrame = () => 0;
    S.tut = 1; S.ac.name = S.ac.name || 'Tester'; try { endIntro() } catch (e) {}
    S.dev = 1; S.dt = Object.assign(S.dt || {}, { god: 1 }, SET);
    // fresh game, nobody shooting, every body timer measured
    window.B = {
      reset() { setGM('f'); mapId = MAP; S.mp = MAP; sel = 0; { const mo = mapOK; mapOK = () => true; try { start() } finally { mapOK = mo } }
        BRK = null; mode = 'play'; for (const k in keys) delete keys[k]; mouse.d = 0; zs = []; bs.length = 0; pt.length = 0; B.now = performance.now();
        if (typeof zlDeadDraw == 'function' && !zlDeadDraw._t) { const f = zlDeadDraw; zlDeadDraw = function () { const a = performance.now(), r = f.apply(this, arguments); B.cd += performance.now() - a; return r }; zlDeadDraw._t = 1 } },
      cd: 0, now: 0,
      add(n, t) { const out = []; for (let i = 0; i < n; i++) { const z = mk(t ?? 0, P.x + (Math.random() - .5) * W * .8, P.y + (Math.random() - .5) * H * .7); z.hp = 1e9; z.sp = 0; z.spm = 0; zs.push(z); out.push(z) }
        for (let i = 0; i < 3; i++) for (const z of out) zFr(z, ZT[z.t]); return out },
      // a kill the way a bullet does it: the bullet is in bs with its gun and where it was fired from
      shoot(z, g, near) { const a = Math.random() * 6.283, d = near ? 30 : 300, b = { px: z.x - Math.cos(a) * d, py: z.y - Math.sin(a) * d, g, zh: z, d: 1, x: z.x, y: z.y, vx: Math.cos(a) * 900, vy: Math.sin(a) * 900, l: 0 };
        bs.push(b); z.hp = .5; hurt(z, 1, b.vx * .15, b.vy * .15); bs.splice(bs.indexOf(b), 1) },
      blast(x, y, r) { for (const z of zs.slice()) { const d = Math.hypot(z.x - x, z.y - y); if (d < r && z.hp > 0) { z.hp = .5; hurt(z, 1, (z.x - x) * 4, (z.y - y) * 4) } } },
      frames(n, each) { const U = [], Dw = [], CD = [], g = C.getContext('2d');
        for (let i = 0; i < n; i++) { if (each) each(i); B.now += 1000 / 60; last = B.now - 1000 / 60; B.cd = 0;
          const a = performance.now(); upd(1 / 60); const b = performance.now(); draw(); g.getImageData(0, 0, 1, 1); const c = performance.now();
          U.push(b - a); Dw.push(c - b); CD.push(B.cd) }
        const st = A => { const s = A.slice().sort((x, y) => x - y); return { avg: A.reduce((x, y) => x + y, 0) / A.length, p95: s[Math.floor(s.length * .95)], max: s[s.length - 1] } };
        return { u: st(U), d: st(Dw), t: st(U.map((x, i) => x + Dw[i])), bodies: st(CD), first: U[0] + Dw[0] } },
      heap() { try { if (window.gc) gc() } catch (e) {} return performance.memory ? performance.memory.usedJSHeapSize / 1048576 : NaN },
      count() { return typeof ZLDEAD != 'undefined' ? ZLDEAD.L.length : 0 }, slow() { return typeof ZLDS != 'undefined' ? ZLDS.slow || 0 : 0 }
    };
  }, [MAP, SET]);
  const rows = [], f = v => (v ?? NaN).toFixed(1).padStart(6);
  const show = (name, r, extra) => { rows.push(Object.assign({ name }, r, extra || {}));
    console.log(`${name.padEnd(34)} frame ${f(r.t.avg)} avg ${f(r.t.p95)} p95 ${f(r.t.max)} max | bodies ${f(r.bodies.avg)} avg ${f(r.bodies.max)} max | ${extra ? Object.entries(extra).map(([k, v]) => k + ' ' + (typeof v == 'number' ? v.toFixed(1) : v)).join(' ') : ''}`) };
  if (ONLY.includes('kill')) for (const N of [1, 10, 20, 50, 100]) {
    const r = await pg.evaluate(N => { B.reset(); const Z = B.add(N); B.frames(40);
      return B.frames(90, i => { if (i == 0) Z.forEach((z, k) => B.shoot(z, k % 2 ? 2 : 0, k % 2 == 1)) }) }, N);
    show(`kill ${N} at once`, r, { 'kill frame': r.first });
  }
  if (ONLY.includes('corpses')) for (const live of [0, 100]) {
    const r = await pg.evaluate(live => { B.reset(); const Z = B.add(160); B.frames(60); Z.forEach((z, k) => B.shoot(z, k % 3 ? 0 : 2, k % 3 == 0)); B.frames(90); B.add(live, 0);
      return Object.assign(B.frames(180), { n: B.count() }) }, live);
    show(`160 bodies + ${live} living`, r, { bodies: r.n });
  }
  if (ONLY.includes('breakdown')) {
    const r = await pg.evaluate(() => { B.reset(); const Z = B.add(160); B.frames(60); Z.forEach(z => B.shoot(z, 0, 0)); B.frames(60);
      if (typeof ZLDEAD != 'undefined') for (const c of ZLDEAD.L) c.go = ZLDEAD.now; return B.frames(150) });
    show('160 bodies break down at once', r);
  }
  if (ONLY.includes('rocket')) {
    const r = await pg.evaluate(() => { B.reset(); return B.frames(300, i => { if (i % 40 == 0 && i < 200) { const Z = B.add(20); const x = Z[0].x, y = Z[0].y; Z.forEach(z => { z.x = x + (Math.random() - .5) * 90; z.y = y + (Math.random() - .5) * 70 }); B.blast(x, y, 120) } }) });
    show('5 blasts x 20 zombies', r);
  }
  if (ONLY.includes('sustained')) {
    const h0 = await pg.evaluate(() => { B.reset(); B.add(100); return B.heap() });
    const r = await pg.evaluate(() => B.frames(720, i => { if (i % 15 == 0) { const Z = B.add(10); Z.forEach((z, k) => B.shoot(z, k % 3 ? 0 : 2, k % 3 == 0)) } }));
    const h1 = await pg.evaluate(() => B.heap()), n = await pg.evaluate(() => B.count());
    show('sustained: 10 kills / 0.25 s, 12 s', r, { 'heap MB before': h0, after: h1, bodies: n, 'page redraws': await pg.evaluate(() => B.slow()) });
  }
  if (errs.length) console.log('page errors:', errs.slice(0, 5));
  if (JSONOUT) fs.writeFileSync(JSONOUT, JSON.stringify({ set: SET, rows }, null, 1));
  await br.close();
})().catch(e => { console.error(e); process.exit(1) });
