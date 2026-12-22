// A map open in the real game (headless Chrome), standing still, for the tools that measure it: tools/feet-audit.js, depth-audit.js, place-audit.js.
//   const { chromium, openMap, args } = require('./lib/live-map')
//   const pg = await openMap(br, html, 15)     a page with map 15 started and the game loop stopped; in it:
//     ftParts(piece)   the parts of a standing piece (one of HS.PV.PP) that touch the ground, as outlines
//     ftBox(parts)     the box round them [x0, y0, x1, y1]
//   const { has, arg } = args()                --flags and --name value
// Needs Playwright with Chromium (the same set-up as tools/bench-horde.js). Free tools only.
'use strict';
const path = require('path'), ROOT = path.join(__dirname, '../..');
let chromium; try { ({ chromium } = require('playwright')) } catch (e) { console.error('needs playwright: npm i -D playwright && npx playwright install chromium'); process.exit(2) }
function args() { const A = process.argv; return { has: k => A.includes('--' + k), arg: (k, d) => { const i = A.indexOf('--' + k); return i > 0 && A[i + 1] && !A[i + 1].startsWith('--') ? A[i + 1] : d } } }
async function openMap(br, html, mid) {
  const pg = await br.newPage({ viewport: { width: 1280, height: 800 } }); pg.on('pageerror', e => console.log('  page error: ' + e.message));
  await pg.goto('file://' + path.resolve(html || path.join(ROOT, 'index.html'))); await pg.waitForFunction(() => typeof start == 'function' && typeof pvHideParts == 'function');
  await pg.evaluate(mid => { S.tut = 1; S.ac.name = S.ac.name || 'Tester'; try { endIntro() } catch (e) {} setGM('f'); mapId = mid; S.mp = mid; const mo = mapOK; mapOK = () => true; try { window.start() } finally { mapOK = mo } }, mid);
  await pg.waitForTimeout(1500);
  await pg.evaluate(async () => {
    loopBody = function () {}; await new Promise(r => setTimeout(r, 80)); const V = HS.PV;
    window.ftParts = m => { const M = m.v3; if (M && (M.wm || M.ov)) return []; const b = m.tv && m.BX[0];
      return pvHideParts(V, { ck: m, mx: m.mx == null ? m.cx : m.mx, my: m.my == null ? m.cy : m.my, fp: b ? [[b.x0, b.y0, b.x1, b.y1]] : m.fp || [] }).filter(e => e.lo < 12 && e.hi > 4 && e.P.length > 2) };
    window.ftBox = L => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const e of L) for (const p of e.P) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]) } return [x0, y0, x1, y1] };
  });
  return pg;
}
module.exports = { chromium, openMap, args, ROOT };
