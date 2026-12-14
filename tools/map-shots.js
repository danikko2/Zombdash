#!/usr/bin/env node
// Map screenshots for regression checks: every built-in map in the real game (headless Chrome), from five spots each,
// with the clock and the dice frozen so two runs of the same build give the same pixels. Take them from two builds and
// compare: a change that should not touch the maps must come out with no shot different.
//   node tools/map-shots.js OUTDIR [ROOT]      shots of ROOT/index.html (default: this repo) into OUTDIR
//   node tools/map-shots.js --diff DIR_A DIR_B   compare two sets; exits 1 if any shot differs
// Typical use (a branch against main):
//   git worktree add /tmp/main origin/main
//   node tools/map-shots.js /tmp/shots-main /tmp/main && node tools/map-shots.js /tmp/shots-branch
//   node tools/map-shots.js --diff /tmp/shots-main /tmp/shots-branch
// Needs playwright (as tools/chars-record.js): npm i -D playwright && npx playwright install chromium
const fs = require('fs'), path = require('path'), PNG = require('./lib/png');
const args = process.argv.slice(2);
if (args[0] == '--diff') {
  const [, A, B] = args; if (!A || !B) { console.log('usage: node tools/map-shots.js --diff DIR_A DIR_B'); process.exit(2) }
  const files = fs.readdirSync(A).filter(f => /^m\d+_\d+\.png$/.test(f)).sort(); let bad = 0;
  for (const f of files) {
    if (!fs.existsSync(path.join(B, f))) { console.log(f + ': missing in ' + B); bad++; continue }
    const a = PNG.read(path.join(A, f)), b = PNG.read(path.join(B, f)); let n = 0;
    if (a.w != b.w || a.h != b.h) n = -1; else for (let i = 0; i < a.d.length; i += 4) if (a.d[i] != b.d[i] || a.d[i + 1] != b.d[i + 1] || a.d[i + 2] != b.d[i + 2]) n++;
    if (n) { console.log(f + ': ' + (n < 0 ? 'different size' : n + ' px differ')); bad++ }
  }
  for (const d of [A, B]) { const e = path.join(d, 'errors.txt'); if (fs.existsSync(e) && JSON.parse(fs.readFileSync(e, 'utf8')).length) { console.log('page errors in ' + d + ': ' + fs.readFileSync(e, 'utf8').slice(0, 400)); bad++ } }
  console.log(files.length + ' shots compared · ' + (bad ? bad + ' differ' : 'all identical')); process.exit(bad ? 1 : 0);
}
const OUT = args[0], ROOT = path.resolve(args[1] || path.join(__dirname, '..'));
if (!OUT) { console.log('usage: node tools/map-shots.js OUTDIR [ROOT]   |   --diff DIR_A DIR_B'); process.exit(2) }
let chromium; try { ({ chromium } = require('playwright')) } catch (e) { console.error('needs playwright: npm i -D playwright && npx playwright install chromium'); process.exit(2) }
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 960, height: 600 } });
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() == 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()) });
  // before any game code runs: no animation frames of its own, a clock that only moves when we step it, the same dice
  // every time (so nothing depends on how long the page took to load)
  await pg.addInitScript(() => { window.requestAnimationFrame = () => 0; window.__T = 5000; performance.now = () => window.__T; Date.now = () => 1.7e12 + window.__T;
    window.__seed = () => { Math.random = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647 })() }; window.__seed() });
  await pg.goto('file://' + path.join(ROOT, 'index.html'));
  await pg.waitForFunction(() => typeof start == 'function' && typeof MP != 'undefined' && PIMG.naturalWidth > 0);
  // the pictures decode in their own time: wait until the player is drawn by the character system (new art), not the old sprite
  for (let k = 0; k < 30; k++) { const ok = await pg.evaluate(() => { try { S.tut = 1; S.ac.name = S.ac.name || 'Tester'; try { endIntro() } catch (e) {} setGM('f'); mapId = 0; sel = 0; start(); return typeof crOn != 'function' || crOn(P) } catch (e) { return false } }); if (ok) break; await pg.waitForTimeout(300) }
  const n = await pg.evaluate(() => MP.length);
  for (let m = 0; m < n; m++) {
    const spots = await pg.evaluate((m) => { window.__seed();
      S.tut = 1; S.ac.name = S.ac.name || 'Tester'; try { endIntro() } catch (e) {} setGM('f'); mapId = m; S.mp = m; sel = 0;
      { const mo = mapOK; mapOK = () => true; try { start() } finally { mapOK = mo } } BRK = null; mode = 'play'; zs = []; toSp = 1e9;
      const x0 = P.x, y0 = P.y; return [[x0, y0], [x0 + 300, y0], [x0 - 300, y0], [x0, y0 + 250], [x0, y0 - 250]] }, m);
    for (let i = 0; i < spots.length; i++) {
      // 40 frames at each spot, so roofs have faded and the camera has settled
      const e = await pg.evaluate(([x, y]) => { P.x = x; P.y = y; window.__seed(); let err = null;
        for (let k = 0; k < 40; k++) { window.__T += 16; zs = []; toSp = 1e9; try { loopBody(window.__T) } catch (e) { err = String(e) } } return err }, spots[i]);
      if (e) errs.push('map ' + m + ' spot ' + i + ': ' + e);
      await pg.screenshot({ path: path.join(OUT, `m${String(m).padStart(2, '0')}_${i}.png`) });
    }
  }
  fs.writeFileSync(path.join(OUT, 'errors.txt'), JSON.stringify(errs));
  await br.close(); console.log(n + ' maps, ' + n * 5 + ' shots in ' + OUT + (errs.length ? ' · ' + errs.length + ' page errors (errors.txt)' : ' · no page errors'));
})();
