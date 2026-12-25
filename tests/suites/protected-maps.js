// Protected maps (the owner, Dec 12): polished campaign maps must keep their look when shared systems change. Each map's drawing is
// fingerprinted (tools/lib/protect.js: every drawing call while it is built and painted, and its 2.5D view from fixed spots) and
// compared with tests/fixtures/protected-maps.json. A failure names the map and view: check the change with screenshots; if it is
// intended, accept it with `node tools/protect-maps.js --accept` and say so in the commit. Also: the School's 2.5D drawing of
// Dec 11 (people clipped at wall faces, corner fade) is on the maps converted with it only (PVNEW in world/perspective.js): the School,
// the Hospital (Dec 12), the Warehouse, the Hometown Market and Main Street; the walls easing in and out of see-through (PVSMOOTH)
// and the Hospital's own pieces (PVVPM) on the Hospital only.
const fs = require('fs'), path = require('path');
const H = require('../../tools/lib/headless'), { pmRun, pmDiff, FX, PROTECT } = require('../../tools/lib/protect');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++ };
const old = JSON.parse(fs.readFileSync(FX, 'utf8')), cur = pmRun(html), ch = pmDiff(old, cur);
for (const id in PROTECT) { const c = ch.filter(s => s.startsWith(id + ':')); ok(!c.length && cur[id] && cur[id].bake != 'failed', id + ' draws as accepted' + (c.length ? ': changed ' + c.map(s => s.slice(id.length + 2)).join('; ') + ' (node tools/protect-maps.js --accept if intended)' : '')) }
const errs = H.runSuite(`
{const L=['builtin-school','builtin-warehouse','builtin-market','builtin-mainst',...S2SET,...S3SET];ok(PVNEW.size==L.length&&L.every(k=>PVNEW.has(k))&&S2SET.size==5&&S3MAPS.length==5&&S4SET.size==5&&S5MAPS.length==9&&S3SET.has('builtin-farm')&&S3SET.size==8+S4SET.size+S5SET.size&&[...S4SET,...S5SET].every(k=>S3SET.has(k))&&S3SET.has('builtin-hospital')&&!PVNEW.has('builtin-suburb'),'the newer 2.5D drawing is on the maps converted with it only: the School, the Warehouse, the Hometown Market, Main Street, Section 2\\'s five, Section 3\\'s five and the Hospital\\'s other two levels, Section 4\\'s five, Port Mortem, Landfall, Jones Farm, Pearly Gates and the road to it, and the Island\\'s five new maps')}
ok(PVSMOOTH.size==3&&['hospital','throat','dayzero'].every(k=>PVSMOOTH.has('builtin-'+k)),'easing walls are on the Hospital and in the secret base only');
ok(Object.keys(PVVPM).filter(k=>!S2SET.has(k)&&!S3SET.has(k)).sort().join()=='builtin-mainst,builtin-school','besides the maps of Sections 2 and 3 only the School and Main Street have pieces of their own');
mapOK=()=>true;mapId=0;S.mp=0;setGM('f');sel=0;start();ok(HS.CM=='builtin-suburb'&&!pvNew(),'Dave\\'s House draws the older way');
{let n=0;const o=pvOcclude;pvOcclude=function(){n++;return o.apply(this,arguments)};P.x=680;P.y=740;pvDrawLo();pvDraw();pvOcclude=o;ok(n==1,'on Dave\\'s House walls are drawn again over people behind them (pvOcclude), as before Dec 11')}
ok(!HS.PV.W.some(w=>w.cut),'no wall corner is cut there (no corner fade)');
mapId=18;S.mp=18;start();ok(HS.CM=='builtin-hospital'&&pvNew()&&pvSmooth(),'the Hospital draws the newer way, its walls easing');
{const V={W:[{al:1}]},w=V.W[0],step=t=>{w.al=t;V._st=[performance.now()-50];pvSmoothWalls(V);return w.al};
 step(1);const a1=step(.32);ok(a1<1&&a1>.32,'a wall eases toward see-through');for(let i=0;i<20;i++)step(.32);ok(Math.abs(w.al-.32)<.01,'and gets there');
 let mx=0;for(let i=0;i<20;i++)mx=Math.max(mx,step(i%2?1:.32));ok(mx<.4,'a wall wobbled over its line does not flicker');
 for(let i=0;i<3;i++)step(1);ok(w.al<.4,'going solid waits for the hold');for(let i=0;i<30;i++)step(1);ok(w.al>.99,'then eases back to solid')}
mapId=3;S.mp=3;start();ok(HS.CM=='builtin-school'&&pvNew(),'the School draws the newer way');
`, { html, width: 1280 });
console.log('TOTAL fails', fails + errs.length);
