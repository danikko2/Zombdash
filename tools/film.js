// A scene, a boss fight or an ending of the real game as a sheet of pictures: a small script steps the game (its own clock, so every run is the same length) and takes a picture wherever it wants one.
// For looking at anything that moves without playing up to it, on any screen size, with one to four players; also for frame times.
//   node tools/film.js tools/film/george.js OUT.png [--map 21] [--mode c|f] [--size 1600x900] [--players 1] [--touch] [--cols 3] [--k .6] [--html old.html]
// The script runs inside the page, in the game's scope (P, zs, GEO … are there), with:
//   step(n, f)            n frames of 1/60 s, drawn; f(i) before each (return 1 to stop)
//   fast(n, f)            the same without drawing (quick: to get somewhere)
//   until(f, max)         fast until f() is true
//   shot(name[, [x, y, w, h]])   a picture of the screen, or of w × h around a spot of the map
//   time(n, f)            n drawn frames; gives [average, 95 %, longest] milliseconds
//   log(…), wait(ms)      a line here; real time (pictures that still load)
// A line "//# map=21 mode=c players=1" at the top of a script gives its own defaults; lines that begin with "//@ " are run before the game is started (a raid's plan for a map that has none yet, a switch). Playwright, like tools/map-picture.js.
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i < 0 ? d : A[i + 1] && !A[i + 1].startsWith('--') ? A[i + 1] : true };
if (!A[0] || !A[1] || A[0].startsWith('--')) { console.log(fs.readFileSync(__filename, 'utf8').split('\n').filter(l => l.startsWith('//')).join('\n')); process.exit(1) }
const src = fs.readFileSync(A[0], 'utf8'), own = Object.fromEntries(((src.match(/^\/\/# (.*)$/m) || [])[1] || '').split(/\s+/).filter(Boolean).map(s => s.split('='))), get = (n, d) => opt(n, own[n] != null ? own[n] : d);
const [VW, VH] = String(get('size', '1600x900')).split('x').map(Number), touch = !!get('touch', false), html = path.resolve(opt('html', path.join(ROOT, 'index.html')));
(async () => {
  const { chromium } = require('playwright'), b = await chromium.launch(), pg = await b.newPage({ viewport: { width: VW, height: VH }, hasTouch: touch, isMobile: touch }), errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { const t = m.text(); if (t.startsWith('FILM ')) console.log(t.slice(5)); else if (m.type() == 'error' && !/ERR_FAILED/.test(t)) errs.push(t.slice(0, 300)) });
  await pg.route('**/*', r => { const u = r.request().url(); return u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:') ? r.continue() : r.abort() });
  await pg.goto('file://' + html); await pg.waitForTimeout(900);
  const url = await pg.evaluate(async ([VW, VH, np, src, cols, k, map, gm]) => {
    { const pre = src.split('\n').filter(l => l.startsWith('//@ ')).map(l => l.slice(4)).join('\n'); if (pre) (0, eval)(pre) }
    S.tut = 1; S.ac.name = 'Tester'; S.ac.tut = 1; try { endIntro() } catch (e) {} S.ac.cp = CORD.length; S.ac.bm = [0, 1, 2].map(() => CORD.filter(m => m != map).reduce((v, m) => v | 1 << m, 0));
    setGM(gm); mapId = map; S.mp = map; sel = 0; if (typeof GART != 'undefined') GART.on = 'off'; const mo = mapOK; mapOK = () => true;
    try { if (np > 1) { const G = n => ({ name: n, xp: 0, lv: 1, sp: 0, sk: {}, pts: 0, un: [0, 2, 3], cp: CORD.length }); S.prof = [G('Two'), G('Three'), G('Four')]; LBY = { s: [{ inp: 'km', ac: S.ac, ci: 0, v: 0, rdy: 1 }, ...S.prof.slice(0, np - 1).map((a, i) => ({ inp: i, ac: a, ci: i + 1, v: 1, rdy: 1 }))] }; startMP() } else window.start() } finally { mapOK = mo }
    const lb = loopBody; loopBody = function () {}; await new Promise(r => setTimeout(r, 900)); let clock = performance.now(); const pn = performance.now.bind(performance), cells = [], log = (...a) => console.log('FILM ' + a.join(' ')); performance.now = () => clock; MSE.on = 0;
    const F = 1000 / 60, step = (n, f) => { for (let i = 0; i < n; i++) { clock += F; if (f && f(i) === 1) return i; last = clock - F; lb(clock) } return n };
    const fast = (n, f) => { const w = drawW; try { drawW = function () {}; return step(n, f) } finally { drawW = w } }, until = (f, max) => fast(max || 1200, () => f() ? 1 : 0);
    // (while a frame is timed the clock really runs in it: the 2.5D view paints as many pictures anew as its time allows)
    const time = (n, f) => { const T = [], pf = performance.now; let t0 = pn(); performance.now = () => clock + pn() - t0; try { step(n, i => { const r = f && f(i); t0 = pn(); T.push(t0); return r }) } finally { performance.now = pf } T.push(pn()); const D = T.slice(1).map((t, i) => t - T[i]).sort((a, b) => a - b); return [D.reduce((a, b) => a + b, 0) / D.length, D[Math.floor(D.length * .95)], D[D.length - 1]].map(v => Math.round(v * 10) / 10) };
    const wait = async ms => { const c = performance.now; performance.now = pn; await new Promise(r => setTimeout(r, ms)); performance.now = c };
    const shot = (n, c) => { const e = document.createElement('canvas'), q = C.width / W * tutZ(); if (c) { e.width = c[2] * q; e.height = c[3] * q; e.getContext('2d').drawImage(C, (c[0] - cam.x) * q - e.width / 2, (c[1] - cam.y) * q - e.height / 2, e.width, e.height, 0, 0, e.width, e.height) } else { e.width = C.width; e.height = C.height; e.getContext('2d').drawImage(C, 0, 0) } if (k < 1) { /* (kept small at once: a long film would fill the memory) */ const m = document.createElement('canvas'), g = m.getContext('2d'); m.width = Math.max(1, Math.round(e.width * k)); m.height = Math.max(1, Math.round(e.height * k)); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(e, 0, 0, m.width, m.height); e.width = e.height = 1; m._s = 1; cells.push([n, m]); return } cells.push([n, e]) };
    try { await new Function('step', 'fast', 'until', 'shot', 'time', 'log', 'wait', 'VW', 'VH', 'np', 'return (async () => {' + src + '\n})()')(step, fast, until, shot, time, log, wait, VW, VH, np) } catch (e) { log('THE SCRIPT STOPPED: ' + e.stack.slice(0, 900)) }
    performance.now = pn; if (!cells.length) return null;
    const kk = c => c._s ? 1 : k; let y = 0; const rows = []; for (let i = 0; i < cells.length; i += cols) { const h = Math.max(...cells.slice(i, i + cols).map(c => c[1].height * kk(c[1]))) + 20; rows.push(y); y += h }
    const cw = Math.max(...cells.map(c => c[1].width * kk(c[1]))) + 6, cv = document.createElement('canvas'); cv.width = Math.min(cols, cells.length) * cw; cv.height = y; const q = cv.getContext('2d'); q.fillStyle = '#223'; q.fillRect(0, 0, cv.width, cv.height); q.font = '12px monospace'; q.imageSmoothingEnabled = k < 1;
    cells.forEach(([n, c], i) => { const x = (i % cols) * cw, Y = rows[Math.floor(i / cols)]; q.drawImage(c, x, Y + 16, c.width * kk(c), c.height * kk(c)); q.fillStyle = '#ff0'; q.fillText(n, x + 3, Y + 12) }); return cv.toDataURL('image/png')
  }, [VW, VH, +get('players', 1), src, +get('cols', 3), +get('k', .6), +get('map', 0), get('mode', 'c') == 'f' ? 'f' : 'c']);
  if (url) { fs.writeFileSync(path.resolve(A[1]), Buffer.from(url.split(',')[1], 'base64')); console.log('wrote ' + A[1]) } console.log(errs.length ? 'ERRORS ' + errs.slice(0, 6).join(' | ') : 'no page errors'); await b.close();
})();
