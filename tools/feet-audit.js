#!/usr/bin/env node
// Collision against what is drawn, measured in the real game (headless Chrome): can anybody stand with their feet inside a piece?
//   node tools/feet-audit.js [--map 1,14,15,3] [--who P|<zombie type>]    every standing piece somebody can reach and stand in, by how
//                                                 many px their feet get into its base (nothing listed: nobody walks on anything)
//   node tools/feet-audit.js --bases             kinds whose collision base (OB[k].c, or CMFTB in world/feet-collision.js) is not
//                                                 where their 3D piece touches the ground: what to put in CMFTB for a new prop
//   node tools/feet-audit.js --fit src/maps/x.json --map 3    writes a hand-made box (shape) on each object of that map whose own piece
//                                                 stands somewhere else than its kind's base (slid out of a wall, an older picture)
// Works on maps with "feetCollision" (docs/map-format.md); on others it shows what turning it on would have to fix.
// Needs Playwright with Chromium (the same set-up as tools/bench-horde.js). Free tools only.
const path = require('path'), fs = require('fs'), ROOT = path.join(__dirname, '..');
let chromium; try { ({ chromium } = require('playwright')) } catch (e) { console.error('needs playwright: npm i -D playwright && npx playwright install chromium'); process.exit(2) }
const has = k => process.argv.includes('--' + k), arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d };
const HTML = arg('html', path.join(ROOT, 'index.html')), MAPS = arg('map', '1,14,15,3').split(',').map(Number), WHO = arg('who', 'P');
async function open(br, mid) {
  const pg = await br.newPage({ viewport: { width: 1280, height: 800 } }); pg.on('pageerror', e => console.log('  page error: ' + e.message));
  await pg.goto('file://' + path.resolve(HTML)); await pg.waitForFunction(() => typeof start == 'function' && typeof pvHideParts == 'function');
  await pg.evaluate(mid => { S.tut = 1; S.ac.name = S.ac.name || 'Tester'; try { endIntro() } catch (e) {} setGM('f'); mapId = mid; S.mp = mid; const mo = mapOK; mapOK = () => true; try { window.start() } finally { mapOK = mo } }, mid);
  await pg.waitForTimeout(1500);
  await pg.evaluate(async () => {
    loopBody = function () {}; await new Promise(r => setTimeout(r, 80)); const V = HS.PV;
    // the parts of a standing piece that touch the ground, as outlines
    window.ftParts = m => { const M = m.v3; if (M && (M.wm || M.ov)) return []; const b = m.tv && m.BX[0];
      return pvHideParts(V, { ck: m, mx: m.mx == null ? m.cx : m.mx, my: m.my == null ? m.cy : m.my, fp: b ? [[b.x0, b.y0, b.x1, b.y1]] : m.fp || [] }).filter(e => e.lo < 12 && e.hi > 4 && e.P.length > 2) };
    window.ftBox = L => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const e of L) for (const p of e.P) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]) } return [x0, y0, x1, y1] };
  });
  return pg;
}
// the places a body of radius R can reach from the start (a 4 px grid), and how deep feet there are inside each piece
const STAND = who => {
  const V = HS.PV, R = who == 'P' ? 9 : Math.min(ZT[+who].r, 22), FY = 16, G = 4, w_ = Math.ceil(WW / G), h_ = Math.ceil(WH / G), ok = new Uint8Array(w_ * h_), seen = new Uint8Array(w_ * h_);
  for (let j = 0; j < h_; j++) for (let i = 0; i < w_; i++) { const x = i * G, y = j * G; if (x < 9 || y < 9 || x > WW - 9 || y > WH - 9) continue; let f = 1;
    for (const w of wlAt(x, y)) { const nx = Math.max(w[0], Math.min(x, w[0] + w[2])), ny = Math.max(w[1], Math.min(y, w[1] + w[3])); if ((x - nx) ** 2 + (y - ny) ** 2 < (R - .6) ** 2) { f = 0; break } } ok[j * w_ + i] = f }
  const si = Math.round(P.x / G), sj = Math.round(P.y / G); let s = -1; for (let r = 0; r < 20 && s < 0; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (ok[(sj + b) * w_ + si + a]) s = (sj + b) * w_ + si + a;
  const q = [s]; seen[s] = 1; for (let h = 0; h < q.length; h++) for (const d of [1, -1, w_, -w_]) { const k = q[h] + d; if (ok[k] && !seen[k]) { seen[k] = 1; q.push(k) } }
  const depth = (Q, x, y) => { let m = 1e9, s = 0; for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < .01) continue; const c = (dx * (y - a[1]) - dy * (x - a[0])) / L; if (!s && Math.abs(c) > .001) s = Math.sign(c); if (c * s < 0) return 0; m = Math.min(m, Math.abs(c)) } return m == 1e9 ? 0 : m };
  const out = []; for (const m of V.PP) { let worst = 0, at = null; for (const e of ftParts(m)) for (let j = Math.max(0, Math.floor((e.y0 - FY) / G)); j * G + FY <= e.y1; j++) for (let i = Math.max(0, Math.floor(e.x0 / G)); i * G <= e.x1; i++) { if (!seen[j * w_ + i]) continue; const d = depth(e.P, i * G, j * G + FY); if (d > worst) { worst = d; at = [i * G, j * G] } }
    if (worst > 1.5) { const o = m.src; out.push({ d: worst, at, k: o ? o.veh || o.k : 'area piece', id: o && o.id, x: Math.round(m.mx == null ? m.cx : m.mx), y: Math.round(m.my == null ? m.cy : m.my), sol: o ? cmFtObjBoxes(o).length > 0 : null }) } }
  return { n: q.length, out: out.sort((a, b) => b.d - a.d) };
};
const BASES = () => { const D = cmRead(JSON.stringify(BIMF[mapId])).doc, out = []; for (const m of HS.PV.PP) { const o = m.src; if (!o || o.veh) continue; const L = ftParts(m); if (!L.length) continue; const B = ftBox(L), C = (o.sh ? cmShapeBoxes(o) : cmFtObjBoxes(o)); let c = null;
  if (C.length) { c = [1e9, 1e9, -1e9, -1e9]; for (const b of C) { c[0] = Math.min(c[0], b[0]); c[1] = Math.min(c[1], b[1]); c[2] = Math.max(c[2], b[0] + b[2]); c[3] = Math.max(c[3], b[1] + b[3]) } }
  out.push({ id: o.id, k: o.k, r: ((o.r || 0) % 360 + 360) % 360, sh: !!o.sh, ns: !cmSolid(o, 'o'), B: B.map((v, i) => +(v - (i % 2 ? o.y : o.x)).toFixed(1)), C: c && c.map((v, i) => +(v - (i % 2 ? o.y : o.x)).toFixed(1)) }) } return out };
(async () => {
  const br = await chromium.launch();
  try {
    for (const mid of MAPS) {
      const pg = await open(br, mid);
      if (has('bases') || has('fit')) {
        const L = await pg.evaluate(BASES);
        // off: the piece reaches more than 2 px past its base, or its base sticks out more than 12 px past the piece
        const off = e => e.C && (e.B[0] < e.C[0] - 2 || e.B[1] < e.C[1] - 2 || e.B[2] > e.C[2] + 2 || e.B[3] > e.C[3] + 2 || e.B[1] > e.C[1] + 12 && e.B[3] < e.C[3] - 6);
        if (has('fit')) {
          const f = arg('fit'); let s = fs.readFileSync(f, 'utf8'), n = 0;
          for (const e of L) { if (e.sh || !off(e) || e.r % 90 || e.k == 'pgym3') continue; const [x0, y0, x1, y1] = e.B, sh = { type: 'rect', x: +x0.toFixed(1), y: +(y0 - 11).toFixed(1), w: +(x1 - x0).toFixed(1), h: +Math.max(4, y1 - y0 - 9).toFixed(1) };
            const i = s.indexOf('{"id":"' + e.id + '",'), j = s.indexOf('\n', i); if (i < 0) continue; const ln = s.slice(i, j), m = ln.match(/\}(,?)$/); if (!m || /"shape":/.test(ln)) continue; s = s.slice(0, i) + ln.slice(0, ln.length - m[0].length) + (e.ns && !/"solid":/.test(ln) ? ',"solid":true' : '') + ',"shape":' + JSON.stringify(sh) + m[0] + s.slice(j); n++; console.log(`  ${e.k} ${e.id}: box ${JSON.stringify(sh)} (was ${e.C})`) }
          JSON.parse(s); fs.writeFileSync(f, s); console.log(`${f}: ${n} boxes written`);
        } else { const K = {}; for (const e of L) { if (e.sh || !off(e)) continue; const k = e.k + ' r' + e.r + ' piece ' + e.B.join(',') + ' base ' + e.C.join(','); (K[k] = K[k] || []).push(e.id) } console.log('map ' + mid); for (const k in K) console.log('  ' + k + '  ×' + K[k].length + ' ' + K[k].slice(0, 4).join(' ')) }
      } else {
        const r = await pg.evaluate(STAND, WHO); console.log(`map ${mid}: ${r.n} places reached, feet get into ${r.out.length} pieces`);
        for (const e of r.out.slice(0, 40)) console.log(`  ${e.k} ${e.id || ''} at ${e.x},${e.y}: ${e.d.toFixed(1)} px in, standing at ${e.at}${e.sol === false ? ' (not solid)' : ''}`);
      }
      await pg.close();
    }
  } finally { await br.close() }
})();
