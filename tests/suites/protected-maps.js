// Protected maps (the owner, Dec 12): polished campaign maps must keep their look when shared systems change. Each map's drawing is
// fingerprinted (tools/lib/protect.js: every drawing call while it is built and painted, and its 2.5D view from fixed spots) and
// compared with tests/fixtures/protected-maps.json. A failure names the map and view: check the change with screenshots; if it is
// intended, accept it with `node tools/protect-maps.js --accept` and say so in the commit. Also: the School's 2.5D drawing of
// Dec 11 (people clipped at wall faces, corner fade) stays on the maps converted with it (PVNEW in world/perspective.js): the School,
// the Warehouse, the Hometown Market and Main Street (the warehouse-25d branch, Dec 12).
const fs = require('fs'), path = require('path');
const H = require('../../tools/lib/headless'), { pmRun, pmDiff, FX, PROTECT } = require('../../tools/lib/protect');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++ };
const old = JSON.parse(fs.readFileSync(FX, 'utf8')), cur = pmRun(html), ch = pmDiff(old, cur);
for (const id in PROTECT) { const c = ch.filter(s => s.startsWith(id + ':')); ok(!c.length && cur[id] && cur[id].bake != 'failed', id + ' draws as accepted' + (c.length ? ': changed ' + c.map(s => s.slice(id.length + 2)).join('; ') + ' (node tools/protect-maps.js --accept if intended)' : '')) }
const errs = H.runSuite(`
ok(PVNEW.size==4&&['builtin-school','builtin-warehouse','builtin-market','builtin-mainst'].every(k=>PVNEW.has(k)),'the newer 2.5D drawing is on the maps converted with it only: the School, the Warehouse, the Hometown Market, Main Street');
mapOK=()=>true;mapId=0;S.mp=0;setGM('f');sel=0;start();ok(HS.CM=='builtin-suburb'&&!pvNew(),'Dave\\'s House draws the older way');
{let n=0;const o=pvOcclude;pvOcclude=function(){n++;return o.apply(this,arguments)};P.x=680;P.y=740;pvDrawLo();pvDraw();pvOcclude=o;ok(n==1,'on Dave\\'s House walls are drawn again over people behind them (pvOcclude), as before Dec 11')}
ok(!HS.PV.W.some(w=>w.cut),'no wall corner is cut there (no corner fade)');
mapId=18;S.mp=18;start();ok(HS.CM=='builtin-hospital'&&!pvNew(),'the hospital draws the older way');
mapId=3;S.mp=3;start();ok(HS.CM=='builtin-school'&&pvNew(),'the School draws the newer way');
`, { html, width: 1280 });
console.log('TOTAL fails', fails + errs.length);
