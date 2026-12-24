// A whole map in one picture, as the game draws it (2.5D pieces, roofs, light): the middle band of many views, side by side. For before/after sheets, for a look over a map,
// and for the map cards' pictures (src/assets/thumbs/map-NN.jpg).
//   node tools/map-picture.js OUT.jpg --map 12 [--scale .4] [--html old.html] [--bright] [--roofs open|shut] [--step 320,160]
//   node tools/map-picture.js --thumbs 11,12,13        writes the cards' pictures (480 x 360) of these maps
// Roofs are shut unless the map is mostly rooms (the Mansion, the Foundry, the Hospital). Playwright, about a minute a map.
'use strict';
const path = require('path'), fs = require('fs'), ROOT = path.join(__dirname, '..');
const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i < 0 ? d : (A[i + 1] && !A[i + 1].startsWith('--') ? A[i + 1] : true) };
const html = path.resolve(opt('html', path.join(ROOT, 'index.html'))), thumbs = opt('thumbs'), maps = String(thumbs || opt('map', '0')).split(',').map(Number), scale = +opt('scale', .4), step = String(opt('step', '320,160')).split(',').map(Number), OPEN = new Set([9, 16, 18]);
if (!thumbs && (!A[0] || A[0].startsWith('--'))) { console.log(fs.readFileSync(__filename, 'utf8').split('\n').filter(l => l.startsWith('//')).join('\n')); process.exit(1) }
(async () => {
  const { chromium } = require('playwright'), b = await chromium.launch();
  for (const m of maps) {
    const pg = await b.newPage({ viewport: { width: 1280, height: 800 } }), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.route('**/*', r => { const u = r.request().url(); return u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:') ? r.continue() : r.abort() });
    await pg.goto('file://' + html); await pg.waitForTimeout(900);
    const roofs = opt('roofs') ? (opt('roofs') == 'open' ? 1 : 0) : OPEN.has(m) ? 1 : 0;
    const url = await pg.evaluate(async ([m, k, bright, open, step, thumb]) => {
      S.tut = 1; S.ac.name = 'T'; try { endIntro() } catch (e) {} setGM('f'); mapId = m; S.mp = m; const mo = mapOK; mapOK = () => true; loopBody = function () {}; try { window.start() } finally { mapOK = mo } await new Promise(r => setTimeout(r, 1200));
      hud = function () {}; drawPlayers = function () {}; BRK = null; mode = 'play'; zs = []; if (bright) HS.LT = null; cmStorm = () => [0, 0, 0]; let tgt = null; const CT = camT; camT = p => tgt || CT(p);
      if (thumb) k = Math.min(1, Math.max(960 / WW, 720 / WH));
      const [SX, SY] = step, cv = document.createElement('canvas'); cv.width = Math.round(WW * k); cv.height = Math.round(WH * k); const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; let n = 0;
      for (let y = SY / 2; y < WH + SY / 2; y += SY) for (let x = SX / 2; x < WW + SX / 2; x += SX) {
        tgt = { x, y }; for (const p of PL) { if (open) { p.x = x; p.y = y } else { p.x = x < WW / 2 ? WW - 24 : 24; p.y = y < WH / 2 ? WH - 24 : 24 } p.hp = 99; p.dead = 0; p.inv = 1e9 }
        for (let f = 0; f < (n++ ? 3 : 40); f++) { last = performance.now(); PVCN.fix = 60; drawW(); PVCN.fix = 0; for (const R of (HS.PV && HS.PV.R) || []) R.a = open ? 0 : 1 }
        const dx = x - cam.x - 640, dy = y - cam.y - 400; g.drawImage(C, 640 + dx - SX / 2, 400 + dy - SY / 2, SX, SY, (x - SX / 2) * k, (y - SY / 2) * k, SX * k + .6, SY * k + .6); if (n % 12 == 0) await new Promise(r => setTimeout(r, 0))
      }
      if (!thumb) return cv.toDataURL('image/jpeg', .88);
      // a card's picture: 4 by 3, the map as large as fills it, cut round its middle
      const t = document.createElement('canvas'); t.width = 480; t.height = 360; const q = t.getContext('2d'); q.imageSmoothingQuality = 'high'; const s = Math.max(480 / cv.width, 360 / cv.height), w = 480 / s, h = 360 / s; const put = () => q.drawImage(cv, (cv.width - w) / 2, (cv.height - h) / 2, w, h, 0, 0, 480, 360); put();
      // (a dark map a little lighter, so that something shows on a small card; a map in daylight as it is)
      const D = q.getImageData(0, 0, 480, 360).data; const lum = []; for (let i = 0; i < D.length; i += 16) lum.push(D[i] * .3 + D[i + 1] * .59 + D[i + 2] * .11); const mean = lum.reduce((a, b) => a + b, 0) / lum.length, hi = lum.sort((a, b) => a - b)[Math.floor(lum.length * .92)]; const gain = Math.max(1, Math.min(1.5, 78 / mean, 200 / hi)); if (gain > 1.02) { q.filter = 'brightness(' + gain.toFixed(2) + ')'; put() } return t.toDataURL('image/jpeg', .8)
    }, [m, scale, !!opt('bright'), roofs, step, !!thumbs]);
    const out = thumbs ? path.join(ROOT, 'src/assets/thumbs/map-' + String(m).padStart(2, '0') + '.jpg') : A[0]; fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); console.log(out, errs.length ? 'ERRORS ' + errs.slice(0, 3).join(' | ') : ''); await pg.close();
  }
  await b.close();
})();
