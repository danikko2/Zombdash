#!/usr/bin/env node
// Who hides whom against what is drawn, measured in the real game (headless Chrome), on maps with "feetCollision".
//   node tools/depth-audit.js [--map 1,14,15,3]      every kind of standing piece: how well the outlines that hide people behind it
//                                                    match its picture. "cut" = people vanish where the piece shows nothing (an open cage
//                                                    that hides them), "over" = people are drawn on top of the piece (a missing part)
//   node tools/depth-audit.js --map 3 --kind hoop,lamp     only these kinds, every one of them
//   --png out.png   a sheet of the pieces listed: the picture, red where people are cut by nothing, blue where they are drawn over it
//   --min .12       list a piece from this share on (of its picture's size); --all lists everything
//   --tall          instead: tall pieces and people. Someone stands in front of, behind and beside every piece over 58 high, near the top, the
//                   middle and the bottom of the screen; lists what of its high parts they cover (should be nothing)
//   --order         instead: every pair of parked vehicles near each other, seen from far left, the middle and far right: drawn in the
//                   wrong order, or leaning into each other by more than 6 px
// Needs Playwright with Chromium (the same set-up as tools/bench-horde.js). Free tools only.
const path = require('path'), fs = require('fs'), ROOT = path.join(__dirname, '..');
let chromium; try { ({ chromium } = require('playwright')) } catch (e) { console.error('needs playwright: npm i -D playwright && npx playwright install chromium'); process.exit(2) }
const has = k => process.argv.includes('--' + k), arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d };
const HTML = arg('html', path.join(ROOT, 'index.html')), MAPS = arg('map', '1,14,15,3').split(',').map(Number), KIND = arg('kind', ''), PNG = arg('png', ''), MIN = +arg('min', .12);
async function open(br, mid) {
  const pg = await br.newPage({ viewport: { width: 1280, height: 800 } }); pg.on('pageerror', e => console.log('  page error: ' + e.message));
  await pg.goto('file://' + path.resolve(HTML)); await pg.waitForFunction(() => typeof start == 'function' && typeof pvHideParts == 'function');
  await pg.evaluate(mid => { S.tut = 1; S.ac.name = S.ac.name || 'Tester'; try { endIntro() } catch (e) {} setGM('f'); mapId = mid; S.mp = mid; const mo = mapOK; mapOK = () => true; try { window.start() } finally { mapOK = mo } }, mid);
  await pg.waitForTimeout(1500);
  await pg.evaluate(async () => {
    loopBody = function () {}; await new Promise(r => setTimeout(r, 80)); hud = function () {}; mode = 'play'; BRK = null;
    window.daT = null; { const c0 = camT; camT = p => daT || c0(p) }
    // look at (x, y): everything drawn there, people off the screen
    window.daLook = (x, y, px, py) => { daT = { x, y }; for (const p of PL) { p.x = px == null ? x : px; p.y = py == null ? y : py; p.hp = p.mx || 100; p.inv = 0 } zs.length = 0; last = performance.now(); PVCN.fix = 80; draw(); PVCN.fix = 0; return { x: cam.x + W / 2, y: cam.y + H / 2 + PVK } };
    window.daItems = () => HS.PV.PP.filter(m => m.v3 || m.mdl).map(m => ({ m, o: m.src, k: m.src ? m.src.veh || m.src.k : 'area piece', x: m.mx, y: m.my }));
    window.daPr = (m, c) => { const lx = dpLim(m), e = lx == null ? c : dpEye(lx, c); return [e, dpPr(e, PVZ)] };
  });
  return pg;
}
// one piece: its picture against the outlines of its parts, seen from c
const FIT = ([kinds, all, min]) => {
  const out = [], seen = {}, L = daItems(), want = kinds ? new Set(kinds.split(',')) : null;
  for (const it of L) { const { m, k } = it, M = m.v3; if (want ? !want.has(k) : M && (M.wm && !M.oh || M.ov)) continue; const id = k + (m.src && m.src.r ? '@' + Math.round(((m.src.r % 360) + 360) % 360 / 45) * 45 : ''); if (!want && seen[id]) continue; seen[id] = 1;
    const V = HS.PV, c = { x: it.x + 90, y: it.y + 40 + PVK }, [e, pr] = daPr(m, c); PVPHF_.n++; PVPHF_.pr = dpPr(c, PVZ); PVPHF_.c = c; PVPHF_.Z = PVZ;
    const parts = pvHideParts(V, { ck: m, mx: m.mx, my: m.my, fp: m.fp || [] }), S = 460, x0 = it.x - S / 2, y0 = it.y - S * .62, mk = () => { const q = document.createElement('canvas'); q.width = q.height = S; const g = q.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; g.translate(-x0, -y0); return g };
    const a = mk(), b = mk(); a.save(); try { if (M) M.draw(a, e, PVZ, pr); else pvModelDraw(m, a, e, PVZ, pr) } catch (er) {} a.restore(); b.fillStyle = '#000';
    for (const p of parts) { const h = p.hull(); if (!h || h.length < 3) continue; b.beginPath(); h.forEach((q, i) => i ? b.lineTo(q[0], q[1]) : b.moveTo(q[0], q[1])); b.fill() }
    const A = a.getImageData(0, 0, S, S).data, B = b.getImageData(0, 0, S, S).data; let n = 0, cut = 0, ov = 0; const im = a.createImageData(S, S); let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
    // (a pixel's width round every edge does not count)
    const near = (D, i, x, y) => { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const X_ = x + dx, Y_ = y + dy; if (X_ >= 0 && Y_ >= 0 && X_ < S && Y_ < S && D[(Y_ * S + X_) * 4 + 3] > 110) return true } return false };
    for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i += 4) { const p = A[i + 3] > 110, h = B[i + 3] > 110; if (p) n++; if (p || h) { bx0 = Math.min(bx0, x); by0 = Math.min(by0, y); bx1 = Math.max(bx1, x); by1 = Math.max(by1, y) }
      const c_ = h && !p && !near(A, i, x, y), o_ = p && !h && !near(B, i, x, y); if (c_) cut++; if (o_) ov++; im.data[i] = c_ ? 255 : A[i]; im.data[i + 1] = c_ ? 60 : o_ ? 90 : A[i + 1]; im.data[i + 2] = c_ ? 60 : o_ ? 255 : A[i + 2]; im.data[i + 3] = c_ || o_ ? 255 : A[i + 3] }
    const H_ = M ? M.H : 0, r = { k: id, id: m.src && m.src.id, x: Math.round(it.x), y: Math.round(it.y), n, cut: n ? cut / n : 0, over: n ? ov / n : 1, h: Math.round(H_ || 0), low: H_ > 0 && H_ < 8 || M && M.low };
    if (all || want || !r.low && (r.cut >= min && cut > 60 || r.over >= min && ov > 60)) { a.setTransform(1, 0, 0, 1, 0, 0); a.putImageData(im, 0, 0); const w = Math.max(8, bx1 - bx0 + 5), h = Math.max(8, by1 - by0 + 5), q = document.createElement('canvas'); q.width = w; q.height = h; q.getContext('2d').drawImage(a.canvas, bx0 - 2, by0 - 2, w, h, 0, 0, w, h); r.png = q.toDataURL(); out.push(r) } }
  return { n: Object.keys(seen).length, out: out.sort((p, q) => Math.max(q.cut, q.over) - Math.max(p.cut, p.over)) };
};
// tall pieces: a person's picture (a plain 24 × 42 block at the feet) against the parts over their head, at three places on the screen
const TALL = ([kinds, all]) => {
  const V = HS.PV, out = [], seen = {}, want = kinds ? new Set(kinds.split(',')) : null; let n = 0;
  for (const it of daItems()) { const { m, k } = it, M = m.v3; if (!M || M.wm && !M.oh || M.ov || !(Math.max(M.H, M.zt || 0) >= 58)) continue; if (want && !want.has(k)) continue; if (!all && !want && (seen[k] = (seen[k] || 0) + 1) > 2) continue; n++;
    const parts = pvHideParts(V, { ck: m, mx: m.mx, my: m.my, fp: m.fp || [] }), up = parts.filter(p => p.lo >= 60 || p.thin && p.hi > 90); let worst = 0, at = '', hang = up.filter(dpHangs).length;
    for (const D of [860, 480, 130]) { const c = { x: it.x, y: it.y + D }; PVPHF_.n++; PVPHF_.pr = dpPr(c, PVZ); PVPHF_.c = c; PVPHF_.Z = PVZ;
      for (const [dx, dy] of [[0, 12], [14, 8], [-14, 8], [0, 26], [0, -14], [18, 0], [-18, 0]]) { const fx = it.x + dx, fy = it.y + dy, Hc = dpHead(42);
        for (const p of up) { const hidden = ftFrontP(p.P, fx, fy, c.x) ? p.hull() : dpOver(p, Hc), Q = p.lo >= Hc * DPH.k ? p.hull() : p.thin ? pvPtsHull(p.cut(Math.max(p.lo, Hc)).map(q => PVPHF_.pr(q[0], q[1], q[2]))) : null; if (!Q || Q.length < 3) continue;
          if (hidden && hidden.length > 2) continue; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of Q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]) }
          const w = Math.min(x1, fx + 12) - Math.max(x0, fx - 12), h = Math.min(y1, fy) - Math.max(y0, fy - 42); if (w > 1 && h > 1 && w * h > worst) { worst = w * h; at = (D > 600 ? 'top' : D < 300 ? 'bottom' : 'middle') + ' of the screen, ' + dx + ',' + dy } } } }
    if (worst > 20) out.push({ k, id: m.src && m.src.id, x: Math.round(it.x), y: Math.round(it.y), h: Math.round(M.H), px: Math.round(worst), at, hang }) }
  return { n, out: out.sort((a, b) => b.px - a.px) };
};
// parked vehicles: neighbours in the wrong order, or their pictures over each other sideways
const ORDER = () => {
  const L = daItems().filter(i => dpLim(i.m) != null), out = [], bad = new Map(); let n = 0;
  const box = (m, c) => { const [e, pr] = daPr(m, c), o = dpOut({ ck: m, fp: m.fp }), h = Math.max(20, m.v3.H); let x0 = 1e9, x1 = -1e9; for (const p of o.P) for (const z of [0, h]) { const q = pr(p[0], p[1], z); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]) } return [x0, x1, o] };
  for (const A of L) for (const B of L) { if (A === B || A.x > B.x) continue; const a = dpOut({ ck: A.m, fp: A.m.fp }), b = dpOut({ ck: B.m, fp: B.m.fp }), gap = b.x0 - a.x1, side = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); if (gap < -2 || gap > 40 || side < 20) continue; n++;
    for (const off of [-600, -300, 0, 300, 600]) { const c = daLook((A.x + B.x) / 2 + off, (A.y + B.y) / 2 + 60), P_ = box(A.m, c), Q = box(B.m, c), lap = P_[1] - Q[0]; const near = c.x > b.x0 ? 1 : c.x < a.x1 ? -1 : 0; if (lap <= 0) continue;
      const ia = HS.PV.PHO ? HS.PV.PHO.indexOf(A.m) : -1, ib = HS.PV.PHO ? HS.PV.PHO.indexOf(B.m) : -1, wrong = near && ia >= 0 && ib >= 0 && (near > 0) != (ib > ia);
      if (wrong || lap > 6) { const key = A.m.src.id + '|' + B.m.src.id, o = bad.get(key) || { a: A.k + ' ' + A.m.src.id, b: B.k + ' ' + B.m.src.id, x: Math.round((A.x + B.x) / 2), y: Math.round((A.y + B.y) / 2), gap: Math.round(gap), lap: 0, wrong: 0 }; o.lap = Math.max(o.lap, Math.round(lap)); if (wrong) o.wrong++; bad.set(key, o) } } }
  return { n, out: [...bad.values()] };
};
(async () => {
  const br = await chromium.launch(); let bad = 0; const sheet = [];
  for (const mid of MAPS) { const pg = await open(br, mid), name = await pg.evaluate(() => HS.CM);
    if (has('order')) { const r = await pg.evaluate(ORDER); console.log(name + ': ' + r.n + ' pairs of vehicles side by side, ' + r.out.length + ' wrong'); for (const o of r.out) console.log('  ' + o.a + ' and ' + o.b + ' at ' + o.x + ',' + o.y + ' (' + o.gap + ' px apart): ' + (o.wrong ? 'wrong order from ' + o.wrong + ' views; ' : '') + 'pictures overlap by ' + o.lap + ' px'); bad += r.out.length }
    else if (has('tall')) { const r = await pg.evaluate(TALL, [KIND, has('all')]); console.log(name + ': ' + r.n + ' tall pieces, ' + r.out.length + ' covered by someone in front'); for (const o of r.out) console.log('  ' + (o.k + ' ' + (o.id || '')).padEnd(26) + ' at ' + (o.x + ',' + o.y).padEnd(10) + ' ' + o.h + ' high: ' + o.px + ' px² covered, ' + o.at); bad += r.out.length }
    else { const r = await pg.evaluate(FIT, [KIND, has('all'), MIN]); console.log(name + ': ' + r.n + ' kinds, ' + r.out.length + ' listed'); for (const o of r.out) { console.log('  ' + (o.k + ' ' + (o.id || '')).padEnd(26) + ' at ' + (o.x + ',' + o.y).padEnd(10) + ' H' + String(o.h).padEnd(4) + ' cut by nothing ' + (o.cut * 100).toFixed(0).padStart(3) + '%   drawn over ' + (o.over * 100).toFixed(0).padStart(3) + '%'); if (PNG) sheet.push([name.replace('builtin-', '') + ' ' + o.k + ' ' + Math.round(o.cut * 100) + '/' + Math.round(o.over * 100), o.png]) } bad += r.out.length }
    if (PNG && mid === MAPS[MAPS.length - 1] && sheet.length) { const url = await pg.evaluate(async L => { const I = []; for (const [n, u] of L) { const i = new Image(); i.src = u; await i.decode(); I.push([n, i]) } const K = 2, WM = 2300; let x = 0, y = 0, rh = 0, P = []; for (const [n, i] of I) { const w = Math.max(i.width * K, 130) + 10, h = i.height * K + 24; if (x + w > WM) { x = 0; y += rh; rh = 0 } P.push([n, i, x, y]); x += w; rh = Math.max(rh, h) } const c = document.createElement('canvas'); c.width = WM; c.height = Math.min(16000, y + rh); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#3a4a3a'; g.fillRect(0, 0, c.width, c.height); g.font = '11px monospace'; for (const [n, i, a, b] of P) { g.drawImage(i, a, b + 16, i.width * K, i.height * K); g.fillStyle = '#ff0'; g.fillText(n, a + 2, b + 11) } return c.toDataURL() }, sheet); fs.writeFileSync(PNG, Buffer.from(url.split(',')[1], 'base64')); console.log('sheet: ' + PNG) }
    await pg.close() }
  await br.close(); console.log(bad ? bad + ' to look at' : 'nothing to look at'); process.exit(0);
})();
