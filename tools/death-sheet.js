#!/usr/bin/env node
// Death sheet: every outfit (rows) killed facing each of the 8 directions (columns), for checking deaths on new
// outfits and zombie types. Real game, headless Chrome, plain floor, no HUD.
//   node tools/death-sheet.js out.png [--type 0|1] [--gun pistol|smg|rifle|laser|shotgun|rocket] [--at 0.15,2]
//        [--outfits m_a,f_b,...] [--set elbows=1] [--scale 2.5]
// --at: seconds after the kill to photograph (one image per time: out-0.15.png, out-2.png); the default shows a moment in
// the fall and the body lying. The shot comes from below (the camera side). --set changes ZLDG switches first.
// Needs Playwright with Chromium (as tools/bench-horde.js). Free tools only.
const path = require('path');
const ROOT = path.join(__dirname, '..');
let chromium; try { ({ chromium } = require('playwright')) } catch (e) { try { ({ chromium } = require('/opt/npm-tools/node_modules/playwright')) } catch (e2) { console.error('needs playwright: npm i -D playwright && npx playwright install chromium'); process.exit(2) } }
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d };
const OUT = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'death-sheet.png', TYPE = +arg('type', 0), GUN = arg('gun', 'pistol'), AT = arg('at', '0.15,2').split(',').map(Number);
const OUTF = arg('outfits', ''), SC = +arg('scale', 2.5), SET = Object.fromEntries((arg('set', '') || '').split(',').filter(Boolean).map(kv => { const [k, v] = kv.split('='); return [k, +v] }));
(async () => {
  const br = await chromium.launch(); const CW = 74, CH = 66;
  const outs = await (async () => { const pg = await br.newPage(); await pg.goto('file://' + path.join(ROOT, 'index.html')); await pg.waitForFunction(() => typeof ZLOUT == 'object');
    const r = await pg.evaluate(o => o ? o.split(',') : Object.keys(ZLOUT).filter(k => Object.values(ZLPOOL).some(P => P.groups.some(g => g.out[k]))), OUTF); await pg.close(); return r })();
  const W = Math.ceil(8 * CW * SC + 120), H = Math.ceil(outs.length * CH * SC + 30);
  const pg = await br.newPage({ viewport: { width: W, height: H } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  await pg.goto('file://' + path.join(ROOT, 'index.html')); await pg.waitForFunction(() => typeof start == 'function' && typeof spawnZ == 'function');
  await pg.evaluate(([outs, TYPE, GUN, SC, SET, CW, CH]) => {
    window.requestAnimationFrame = () => 0; S.tut = 1; S.ac.name = S.ac.name || 'Tester'; try { endIntro() } catch (e) {}
    setGM('f'); mapId = 0; sel = 0; { const mo = mapOK; mapOK = () => true; try { start() } finally { mapOK = mo } } BRK = null; mode = 'play';
    Object.assign(ZLDG, SET); zs = []; bs.length = 0; pt.length = 0; ZLDEAD.L = []; ZLMAX = Math.max(ZLMAX, outs.length * 8 + 8); ZLPG.cv = ZLPG.sil = null; ZLPG.free = []; ZLC.clear();   // room for every look on the sheet (the game keeps 24)
    const g = +Object.keys(ZLWPN).find(i => ZLWPN[i] == GUN), ox = P.x - 4 * CW, oy = P.y - outs.length * CH / 2; window._S = [];
    outs.forEach((o, r) => { ZLPOOL._one = { n: 'one', groups: [{ n: 'one', w: 1, out: { [o]: 1 } }] }; if (typeof ZLBIG != 'undefined') { ZLBIG._one = { [o]: 1 }; const bt = (ZLTYPE[TYPE] || {}).big; if (bt) ZLBIG[bt] = { [o]: 1 } }   // this page only
      for (let d = 0; d < 8; d++) { const L = zlMake(Math.random, '_one', TYPE), k = zlKey(L); ZLLOOK[k] = L; const z = mk(TYPE, ox + d * CW + CW / 2, oy + r * CH + CH * .55); z.lk = k; z.zd = d; z.hp = 1e9; z.sp = z.spm = 0; zs.push(z); _S.push(z) } });
    for (let i = 0; i < 120; i++) for (const z of _S) zlGet(z.lk, performance.now() + i * 20);   // a frame's worth of baking each round
    window._kill = () => { for (const z of _S) { if (GUN == 'rocket') { z.hp = .5; hurt(z, 1, 0, 60 * 4); continue }
      const b = { px: z.x, py: z.y + 60, sx: z.x, sy: z.y + 60, g, zh: z, d: 1, o: P }; bs.push(b); z.hp = .5; hurt(z, 1, 0, 135); bs.splice(bs.indexOf(b), 1) } };
    window._draw = () => { X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#5d6058'; X.fillRect(0, 0, C.width, C.height); X.save(); X.scale(SC, SC); cam.x = ox - 40; cam.y = oy - 10; X.translate(-cam.x, -cam.y);
      zlDeadDraw(); for (const z of zs) if (z.hp > 0) zsp(z, ZT[z.t]); zlBloodDraw();
      X.fillStyle = '#ddd'; X.font = '6px monospace'; outs.forEach((o, r) => X.fillText(o, ox - 38, oy + r * CH + CH * .5)); X.restore() };
  }, [outs, TYPE, GUN, SC, SET, CW, CH]);
  await pg.evaluate(() => { _kill() }); let t = 0;
  for (const a of AT) { await pg.evaluate(n => { for (let i = 0; i < n; i++) { ZLDEAD.now += 1 / 60; zlBloodUpd(1 / 60); zdUpd(1 / 60) } _draw() }, Math.round((a - t) * 60)); t = a;
    const f = AT.length > 1 ? OUT.replace(/\.png$/, '') + '-' + a + '.png' : OUT; await pg.screenshot({ path: f }); console.log('wrote', f) }
  if (errs.length) console.log('page errors:', errs.slice(0, 3)); await br.close();
})().catch(e => { console.error(e); process.exit(1) });
