#!/usr/bin/env node
// 2.5D picture check from the command line: how far the cached pictures of standing things (world/perspective-models.js pvCache)
// are from fresh paintings while the camera walks, measured in the real game (headless Chrome). The same comparison as test mode's
// "2.5D picture check" (dev/picture-check.js pvChkCmp), on every picture every frame.
//   node tools/pv-jitter.js                         the standard walks on every 2.5D map, one line each
//   node tools/pv-jitter.js --map 1 --from 560,400 --by 0,2.2 [--frames 150] [--top 12]     one walk, its worst pieces listed
//   --budget 6     ms a frame for painting pictures again (default 6; the game itself allows 4 to 9 by how busy the frame is).
//                  Headless Chrome on a small machine paints 2–3 times slower than a gaming PC: 12 is like a fast one.
//   --old 1        the rules before Dec 15, to compare (PVCN.hon = 0)
//   --shear 0|1    as on a machine without / with a graphics card (default 1)
//   --dump 1128,1562 out.png    one piece (its middle, as listed) at its worst moment: the picture the game shows, a fresh painting, and both on each other (red: only in the game's, blue: only in the fresh one)
// Columns: pieces checked; new pictures a frame; mean edge error in px; how many pieces were ever 2 px / 3 px or more off (their
// 90th-percentile edge error in some frame). Good: mean under 0.4, nothing at 3 px. A piece listed with "est 0.3 / true 5" is one the
// game thinks is fine and is not: its error rule is wrong (that is how the Dec 15 sliding was found).
// Needs Playwright with Chromium (the same set-up as tools/bench-horde.js). Free tools only.
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
let chromium; try { ({ chromium } = require('playwright')) } catch (e) { console.error('needs playwright: npm i -D playwright && npx playwright install chromium'); process.exit(2) }
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d };
const HTML = arg('html', path.join(ROOT, 'index.html')), FRAMES = +arg('frames', 150), BUD = +arg('budget', 6), OLD = +arg('old', 0), SHEAR = arg('shear', '1'), TOP = +arg('top', 12), DUMP = arg('dump', ''), DOUT = DUMP ? process.argv[process.argv.indexOf('--dump') + 2] : '';
// the standard walks: map, start, pixels a frame (a survivor walks 2.2), name
const WALKS = [[1, '900,700', '-2.2,0', 'Warehouse, dock yard west'], [1, '560,400', '0,2.2', 'Warehouse, yard south'], [1, '1300,300', '1.56,1.56', 'Warehouse, north lot'], [1, '1300,900', '-2.2,0', 'Warehouse, inside'],
  [14, '1000,1500', '2.2,0', 'Market, aisles'], [14, '700,700', '2.2,0', 'Market, rear yard'], [15, '1500,1196', '2.2,0', 'Main Street, the road'], [3, '1500,1150', '2.2,0', 'School, hall'],
  [0, '680,1000', '2.2,0', "Dave's House"], [18, '1824,2500', '0,-2.2', 'Zombville General']];
const MAPF = { 0: 'suburb', 1: 'warehouse', 3: 'school', 14: 'market', 15: 'mainst', 18: 'hospital' };
async function walk(br, mid, start, vel) {
  const pg = await br.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  await pg.goto('file://' + path.resolve(HTML)); await pg.waitForFunction(() => typeof start == 'function' && typeof pvCache == 'function');
  await pg.evaluate(([mid]) => { S.tut = 1; S.ac.name = S.ac.name || 'Tester'; try { endIntro() } catch (e) {} setGM('f'); mapId = mid; S.mp = mid; sel = 0; { const mo = mapOK; mapOK = () => true; try { window.start() } finally { mapOK = mo } } hud = function () {} }, [mid]);
  await pg.waitForTimeout(1500);
  const { out: res, shot, cm } = await pg.evaluate(async ([start, vel, frames, BUD, SHEAR, OLD, DUMP]) => {
    const [sx, sy] = start.split(',').map(Number), [vx, vy] = vel.split(',').map(Number);
    loopBody = function () {}; await new Promise(r => setTimeout(r, 100)); BRK = null; mode = 'play';
    for (const p of PL) { p.x = sx; p.y = sy; p.hp = p.mx || 100 } zs.length = 0;
    PVCN.shear = SHEAR === '1'; PVCN.fix = BUD; PVCN.hon = OLD ? 0 : 1;
    const mk = () => { const c = document.createElement('canvas'); c.width = 900; c.height = 700; return c.getContext('2d', { willReadFrequently: true }) }, ga = mk(), gt = mk();
    const orig = pvCache; let rec = null, on = false, shot = null, sp = 0;
    pvCache = function (ck, g, c, B, key, paint, e, yb, tp) {
      const q0 = (ck._pcs || [])[PVCN.v], was = q0 && q0.w ? q0.cx + ',' + q0.cy + ',' + q0.key : null; orig(ck, g, c, B, key, paint, e, yb, tp);
      if (!on || e == null) return; const q = (ck._pcs || [])[PVCN.v]; if (!q || !q.w) return; const rep = was !== (q.cx + ',' + q.cy + ',' + q.key);
      if (B[2] < c.x - W / 2 || B[0] > c.x + W / 2 || B[3] < cam.y || B[1] > cam.y + H) return;
      const r = { id: Math.round(ck.mx) + ',' + Math.round(ck.my), e: +(e || 0).toFixed(2), rep: rep ? 1 : 0 };
      if (!rep) { const x0 = Math.floor(B[0]) - 8, y0 = Math.floor(B[1]) - 8, w = Math.min(900, Math.ceil(B[2] - B[0]) + 16), h = Math.min(700, Math.ceil(B[3] - B[1]) + 16);
        for (const [q_, dr] of [[ga, () => pvCachePut(ga, q, c, e, yb, tp)], [gt, () => paint(gt)]]) { q_.setTransform(1, 0, 0, 1, 0, 0); q_.clearRect(0, 0, w, h); q_.setTransform(1, 0, 0, 1, -x0, -y0); q_.imageSmoothingEnabled = false; q_.save(); try { dr() } catch (e) {} q_.restore() }
        const m = pvChkCmp(ga.getImageData(0, 0, w, h).data, gt.getImageData(0, 0, w, h).data, w, h); if (!m) return; r.mean = m.mean; r.p90 = m.p90;
        if (DUMP && r.id === DUMP && m.p90 >= sp) { sp = m.p90; const k = 3, D = document.createElement('canvas'), d = D.getContext('2d'), A_ = ga.getImageData(0, 0, w, h), T_ = gt.getImageData(0, 0, w, h), X_ = new ImageData(w, h); for (let i = 0; i < A_.data.length; i += 4) { const a = A_.data[i + 3] > 100, t = T_.data[i + 3] > 100; X_.data[i + 3] = a || t ? 255 : 0; if (a && t) X_.data[i] = X_.data[i + 1] = X_.data[i + 2] = 90; else if (a) X_.data[i] = 255; else if (t) X_.data[i + 2] = 255 } D.width = w * 3 * k; D.height = h * k; d.fillStyle = '#d8d8d8'; d.fillRect(0, 0, D.width, D.height); d.imageSmoothingEnabled = false; [A_, T_, X_].forEach((I, n) => { const q2 = document.createElement('canvas'); q2.width = w; q2.height = h; q2.getContext('2d').putImageData(I, 0, 0); d.drawImage(q2, n * w * k, 0, w * k, h * k) }); shot = { u: D.toDataURL(), p: m.p90, e: r.e } } }
      rec.push(r) };
    for (let i = 0; i < 8; i++) { last = performance.now(); draw(); await new Promise(r => setTimeout(r, 0)) }
    const out = [];
    for (let f = 0; f < frames; f++) { for (const p of PL) { p.x += vx; p.y += vy; p.hp = p.mx || 100 } zs.length = 0; rec = []; on = true; last = performance.now(); draw(); on = false; out.push(rec); if (f % 10 == 0) await new Promise(r => setTimeout(r, 0)) }
    return { out, shot, cm: HS.CM || '' } }, [start, vel, FRAMES, BUD, SHEAR, OLD, DUMP]);
  if (shot && DOUT) { fs.writeFileSync(DOUT, Buffer.from(shot.u.split(',')[1], 'base64')); console.log('wrote ' + DOUT + ': ' + shot.p + ' px off, the game thinks ' + shot.e) }
  await pg.close(); if (errs.length) console.log('ERRORS', errs.slice(0, 3));
  const per = {}; let reps = 0;
  for (const fr of res) for (const r of fr) { const p = per[r.id] || (per[r.id] = { id: r.id, n: 0, rep: 0, sum: 0, cmp: 0, p90: 0, at: '' }); p.n++; if (r.rep) { p.rep++; reps++ } else { p.cmp++; p.sum += r.mean; if (r.p90 > p.p90) p.p90 = r.p90; if (r.p90 >= 2 && r.p90 / Math.max(.6, r.e) > (p.rt || 0)) { p.rt = r.p90 / Math.max(.6, r.e); p.at = 'est ' + r.e + ' / true ' + r.p90 } } }
  const L = Object.values(per).filter(p => p.cmp > 10); let MJ = null; try { MJ = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'maps', (MAPF[mid] || cm.replace(/^builtin-/, '')) + '.json'), 'utf8')) } catch (e) {}
  const kind = id => { if (!MJ) return ''; const [x, y] = id.split(',').map(Number); let b = null, bd = 60; for (const p of MJ.props.concat(MJ.vehicles || [])) { const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; b = p } } return b ? b.kind : '?' };
  return { n: L.length, reps: reps / res.length, mean: L.reduce((s, p) => s + p.sum / p.cmp, 0) / Math.max(1, L.length), n2: L.filter(p => p.p90 >= 2).length, n3: L.filter(p => p.p90 >= 3).length, worst: L.sort((a, b) => b.p90 - a.p90).slice(0, TOP).map(p => ({ kind: kind(p.id), id: p.id, p90: p.p90, mean: p.sum / p.cmp, reps: p.rep, at: p.at })) } }
(async () => {
  const br = await chromium.launch(), one = arg('map', null) != null, L = one ? [[+arg('map', 1), arg('from', '560,400'), arg('by', '2.2,0'), 'map ' + arg('map', 1)]] : WALKS;
  console.log((OLD ? 'the rules before Dec 15' : 'the honest rule') + ' · ' + BUD + ' ms a frame for new pictures · ' + FRAMES + ' frames a walk');
  console.log('walk'.padEnd(28) + 'pieces  new/frame  mean px  2 px+  3 px+');
  for (const [mid, st, v, name] of L) { const r = await walk(br, mid, st, v);
    console.log(name.padEnd(28) + String(r.n).padStart(6) + r.reps.toFixed(1).padStart(11) + r.mean.toFixed(2).padStart(9) + String(r.n2).padStart(7) + String(r.n3).padStart(7));
    if (one) for (const p of r.worst) console.log('   ' + p.kind.padEnd(12) + p.id.padEnd(11) + ' worst ' + String(p.p90).padStart(2) + ' px  mean ' + p.mean.toFixed(2) + '  painted ' + String(p.reps).padStart(3) + ' times  ' + p.at) }
  await br.close() })();
