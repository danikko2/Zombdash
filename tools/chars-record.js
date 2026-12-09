#!/usr/bin/env node
// Records a character in the real game (headless Chrome) for review: frame-exact clips, GIFs and contact sheets.
//   node tools/chars-record.js SCRIPT.json OUTDIR
// SCRIPT: { "map": 0, "scale": 3, "crop": [w, h], "fps": 30, "zombies": false, "takes": [
//            { "name": "walk-ring", "art": "new"|"old"|"both", "steps": [ { "t": 2, "move": [1, 0], "aim": 0 }, ... ] } ] }
//   move: [x, y] direction held (keyboard), aim: angle in degrees, or "move" (aim where you walk), or {"spin": deg/s}
//   "follow": game expression the crop centres on instead of the player, e.g. "zs.find(z=>z.ci==2)" (script or take).
//   fire: true holds the trigger. "at": [x, y] (script or take) puts the player there first.
//   "do": game code run once at the start of the step, e.g. "P.cur=3" (hold the Rifle) or "P.rl=RLT[P.cur]" (reload). Each take starts from the map's player start. "both" puts old and new side by side.
// Output per take: NAME.gif (enlarged, nearest neighbour), NAME-sheet.png (every 2nd frame), NAME-1x.png (a frame at 1:1).
// Needs Playwright with Chromium (npm i -D playwright; npx playwright install chromium) and ffmpeg for GIFs. Free tools.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const PNG = require('./lib/png');
const ROOT = path.join(__dirname, '..');
let chromium; try { ({ chromium } = require('playwright')) } catch (e) { console.error('needs playwright: npm i -D playwright && npx playwright install chromium'); process.exit(2) }
const [scriptFile, outDir] = process.argv.slice(2);
if (!scriptFile || !outDir) { console.log('usage: node tools/chars-record.js SCRIPT.json OUTDIR'); process.exit(2) }
const SC = JSON.parse(fs.readFileSync(scriptFile, 'utf8')); fs.mkdirSync(outDir, { recursive: true });
const fps = SC.fps || 30, scale = SC.scale || 3, [CW, CHh] = SC.crop || [96, 80];
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: SC.vw || 960, height: SC.vh || 600 } });
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() == 'error') errs.push(m.text()) });
  await pg.goto('file://' + path.join(ROOT, 'index.html'));
  await pg.waitForFunction(() => typeof start == 'function' && typeof crOn == 'function' && PIMG.naturalWidth > 0);
  await pg.evaluate(() => { window.requestAnimationFrame = () => 0; window.__now = performance.now(); });
  async function take(T, art) {
    await pg.evaluate(([map, art, zombies, at]) => {
      S.tut = 1; S.ac.name = S.ac.name || 'Tester'; try { endIntro() } catch (e) {}
      setGM('f'); mapId = map; S.mp = map; sel = 0; { const mo = mapOK; mapOK = () => true; try { start() } finally { mapOK = mo } } BRK = null; mode = 'play'; CRX = art == 'old' ? 0 : 1;
      window.__z = zombies; if (!zombies) { zs = []; toSp = 1e9 }
      if (at) { P.x = at[0]; P.y = at[1] }
      for (const k in keys) delete keys[k]; mouse.d = 0;
    }, [SC.map || 0, art, !!SC.zombies, T.at || SC.at]);
    const frames = [], dt = 1 / fps;
    for (const st of T.steps) {
      const n = Math.round(st.t * fps);
      for (let i = 0; i < n; i++) {
        const png = await pg.evaluate(([st, dt, CW, CH, i, fol]) => {
          if (i == 0 && st.do) (0, eval)(st.do);
          for (const k of ['w', 'a', 's', 'd']) delete keys[k];
          const mv = st.move || [0, 0]; if (mv[0] > 0) keys.d = 1; if (mv[0] < 0) keys.a = 1; if (mv[1] > 0) keys.s = 1; if (mv[1] < 0) keys.w = 1;
          let a = null;
          if (st.aim === 'move') a = Math.atan2(mv[1], mv[0]); else if (typeof st.aim == 'number') a = st.aim * Math.PI / 180;
          else if (st.aim && st.aim.spin != null) a = ((st.aim.from || 0) + st.aim.spin * i * dt) * Math.PI / 180;
          if (a != null) { mouse.x = P.x - cam.x + Math.cos(a) * 150; mouse.y = P.y - cam.y + Math.sin(a) * 150; MSE.on = 1 }
          mouse.d = st.fire ? 1 : 0;
          // whole frames at a steady step (the game loop is driven from here, not by the browser)
          const steps = Math.round(dt / (1 / 60)); for (let k = 0; k < steps; k++) { window.__now += 1000 / 60; loop(window.__now) }
          if (!window.__z) zs = [];
          const F = (fol && (0, eval)(fol)) || P, cx = Math.round(F.x - cam.x), cy = Math.round(F.y + 18 - cam.y) - Math.round(CH * .4);
          const c = document.createElement('canvas'); c.width = CW; c.height = CH; c.getContext('2d').drawImage(C, cx - CW / 2, cy - CH / 2, CW, CH, 0, 0, CW, CH);
          return c.toDataURL('image/png');
        }, [st, dt, CW, CHh, i, T.follow || SC.follow || null]);
        frames.push(Buffer.from(png.split(',')[1], 'base64'));
      }
    }
    return frames;
  }
  for (const T of SC.takes) {
    const arts = T.art == 'both' ? ['old', 'new'] : [T.art || 'new'], sets = [];
    for (const a of arts) sets.push(await take(T, a));
    const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'crr-'));
    const n = Math.min(...sets.map(s => s.length)), W = CW * sets.length + (sets.length - 1) * 2;
    const sheet = [];
    for (let i = 0; i < n; i++) {
      const fr = PNG.blank(W, CHh, [20, 20, 20, 255]);
      sets.forEach((s, j) => { fs.writeFileSync(path.join(tmp, 'x.png'), s[i]); PNG.paste(fr, PNG.read(path.join(tmp, 'x.png')), j * (CW + 2), 0) });
      PNG.write(path.join(tmp, 'f' + String(i).padStart(4, '0') + '.png'), PNG.scale(fr, scale));
      if (i == 0) PNG.write(path.join(outDir, T.name + '-1x.png'), fr);
      if (i % (T.every || 2) == 0 && sheet.length < (T.max || 48)) sheet.push(fr);
    }
    // contact sheet: 8 per row
    const cols = 8, rows = Math.ceil(sheet.length / cols), S2 = PNG.blank(cols * (W + 2), rows * (CHh + 2), [40, 40, 40, 255]);
    sheet.forEach((f, i) => PNG.paste(S2, f, (i % cols) * (W + 2), Math.floor(i / cols) * (CHh + 2)));
    PNG.write(path.join(outDir, T.name + '-sheet.png'), PNG.scale(S2, 2));
    try {
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(tmp, 'f%04d.png'), '-vf', 'split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=none', path.join(outDir, T.name + '.gif')]);
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(tmp, 'f%04d.png'), '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', path.join(outDir, T.name + '.mp4')]);
    } catch (e) { console.log('ffmpeg not available: frames are in ' + tmp) }
    console.log(T.name + ': ' + n + ' frames');
  }
  if (errs.length) console.log('PAGE ERRORS:\n' + [...new Set(errs)].slice(0, 10).join('\n')); else console.log('no page errors');
  await br.close();
})();
