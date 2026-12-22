#!/usr/bin/env node
// Every kind of piece on a map on one sheet: its flat picture, how many there are, and what stands for it in the 2.5D view (a model, boxes with its picture, a
// stacked picture, a leaning tree, or still flat, in yellow). The list to start a map's 2.5D conversion from.
//   node tools/kind-sheet.js OUT.png --map 11 [--only flat] [--html old.html]      (the same list is printed)
// On a map that has no "perspective" yet it says what the shared models would do; per-map sets (section2.js, town-pieces.js TWN …) only count once the map is in them.
// Needs Playwright with Chromium (the same set-up as tools/bench-horde.js). Free tools only.
const fs = require('fs'), { chromium, openMap, args } = require('./lib/live-map'), { arg } = args(), OUT = process.argv[2], MID = +arg('map', '15'), ONLY = arg('only');
if (!OUT || OUT.startsWith('--')) { console.log('usage: node tools/kind-sheet.js OUT.png --map N [--only flat]'); process.exit(1) }
const PAGE = ([mid, only]) => { const D = cmRead(JSON.stringify(BIMF[mid])).doc, n = {}, ex = {}; for (const o of D.obj) { if (o.dc || o.fx) continue; const k = o.veh ? 'veh:' + o.veh : o.k; n[k] = (n[k] || 0) + 1; ex[k] = ex[k] || o }
  const sv = PVMD; PVMD = D; const how = o => { if (o.veh) return PVVK[o.veh] ? 'model' : PVCAR[o.veh] ? 'stacked' : 'flat'; if (pvIsTree(o, D)) return 'tree'; const E = pvVP(o.k); return E && pvOptOK(E.opt) ? 'model' : PVMK.has(o.k) && pvOptOK(PVMOPT[o.k]) ? 'boxes' : PVPH[o.k] ? 'stacked' : 'flat' };
  const L = Object.keys(n).map(k => ({ k, n: n[k], o: ex[k], how: how(ex[k]) })).filter(q => !only || q.how == only).sort((a, b) => (a.how == b.how ? b.n - a.n : a.how < b.how ? 1 : -1)); PVMD = sv; const flatFirst = L.filter(q => q.how == 'flat').concat(L.filter(q => q.how != 'flat'));
  const cv = document.createElement('canvas'); cv.width = 1800; cv.height = 7000; const g = cv.getContext('2d'); g.fillStyle = '#7d8a78'; g.fillRect(0, 0, 1800, 7000); let x = 6, y = 6, rh = 0;
  for (const q of flatFirst) { const o = q.o, V = o.veh && cmHW(o.veh), B = V ? { w: V[0] + 16, h: V[1] + 16 } : cmOB(q.k) || { w: 40, h: 40 }, s = Math.min(1.6, 220 / Math.max(B.w, B.h)), w = Math.max(120, B.w * s + 10), h = B.h * s + 34; if (x + w > 1794) { x = 6; y += rh + 6; rh = 0 }
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = '#8c9986'; g.fillRect(x, y, w, h); g.translate(x + w / 2, y + (V ? B.h * s / 2 + 4 : B.h * s + 4)); g.scale(s, s); try { (V ? cmCar : cmProp)(g, Object.assign({}, o, { x: 0, y: 0, r: 0 })) } catch (e) {} g.restore();
    g.fillStyle = q.how == 'flat' ? '#ffe14a' : '#fff'; g.font = 'bold 12px sans-serif'; g.fillText(q.k + ' ×' + q.n, x + 3, y + h - 16); g.font = '11px sans-serif'; g.fillText(q.how + ' ' + Math.round(B.w) + '×' + Math.round(B.h), x + 3, y + h - 4); x += w + 6; rh = Math.max(rh, h) }
  const H_ = y + rh + 8, c = document.createElement('canvas'); c.width = 1800; c.height = H_; c.getContext('2d').drawImage(cv, 0, 0); return { u: c.toDataURL('image/png'), L: flatFirst.map(q => [q.k, q.n, q.how]) } };
(async () => { const br = await chromium.launch(); try { const pg = await openMap(br, arg('html'), MID), r = await pg.evaluate(PAGE, [MID, ONLY || '']); fs.writeFileSync(OUT, Buffer.from(r.u.split(',')[1], 'base64'));
  const by = {}; for (const [k, n, h] of r.L) (by[h] = by[h] || []).push(k + ' ×' + n); for (const h in by) console.log(`${h} (${by[h].length}): ${by[h].join(', ')}`); console.log('sheet: ' + OUT) } finally { await br.close() } })();
