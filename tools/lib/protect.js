// tools/lib/protect.js — fingerprints of what each protected (polished) map draws, so a shared change that alters one shows up in
// the tests (tests/suites/protected-maps.js) instead of in play (the owner, Dec 12, after the School's 2.5D polish changed Dave's
// House). A fingerprint is a hash of every drawing call (and style set) on the fake canvas (tools/lib/headless.js __CTXREC) while
// the map is built and painted, and while its 2.5D view is drawn from a few fixed spots. Accept an intended change with
// `node tools/protect-maps.js --accept` (it rewrites tests/fixtures/protected-maps.json) and say which maps changed and why.
const PROTECT = {
  // id: map number; spots: where the player stands for a 2.5D view (2.5D maps only)
  'builtin-suburb':    { id: 0,  spots: [[680, 1000], [680, 740], [560, 760], [860, 900], [680, 1250], [1400, 1100], [600, 520]] },
  'builtin-hospital':  { id: 18, spots: [[1824, 2780], [1300, 1100], [800, 1500], [2300, 700]] },
  'builtin-school':    { id: 3,  spots: [[1120, 830], [1120, 1420], [1120, 300], [730, 560], [1660, 1060]] },
  // Section 2 (Dec 22, 2026): each map's best known places
  'builtin-highway':   { id: 8,  spots: [[470, 420], [1000, 760], [1600, 760], [2650, 960], [2300, 1300]] },
  'builtin-graveyard': { id: 2,  spots: [[340, 330], [900, 900], [1480, 440], [1700, 960], [500, 1290], [1480, 1300]] },
  'builtin-mansion':   { id: 9,  spots: [[620, 700], [1500, 1400], [2600, 900], [1700, 260], [480, 1960], [1500, 1960]] },
  'builtin-forest':    { id: 10, spots: [[2400, 260], [250, 320], [1500, 1000], [460, 1640], [2400, 1760]] },
  'builtin-foundry':   { id: 16, spots: [[2000, 900], [700, 1000], [1760, 420], [2800, 1500], [600, 420]] },
  'builtin-warehouse': { id: 1 }, 'builtin-urban': { id: 11, spots: [[1960, 1610], [2000, 2380], [900, 900], [3400, 360], [480, 1800], [3200, 2520]] }, 'builtin-park': { id: 12, spots: [[1820, 1130], [2517, 948], [1579, 1536], [3456, 1740], [630, 2700], [2517, 2712]] },
  'builtin-downtown':  { id: 13, spots: [[2250, 1870], [2040, 2856], [2050, 2300], [640, 3330], [2048, 420], [3456, 1100]] }, 'builtin-market': { id: 14 }, 'builtin-mainst': { id: 15 }, 'builtin-stadium': { id: 17, spots: [[2048, 1376], [640, 868], [2517, 868], [3456, 1884], [1579, 2264]] },
  // Section 4 (Dec 23, 2026)
  'builtin-oldwest':   { id: 4,  spots: [[640, 360], [1792, 1408], [640, 1932], [1821, 1944], [2944, 1408], [1780, 2467]] },
  'builtin-base':      { id: 6,  spots: [[663, 420], [1472, 964], [2304, 964], [640, 1568], [2304, 2172], [2304, 2776]] },
  'builtin-camp':      { id: 7,  spots: [[655, 979], [1664, 973], [2704, 973], [1654, 1575], [864, 2200], [2688, 2200]] },
  'builtin-vegas':     { id: 19, spots: [[2517, 984], [1579, 984], [2550, 2266], [3456, 360], [640, 3480], [2517, 3480]] },
  'builtin-junction':  { id: 20, spots: [[1579, 882], [2517, 1403], [1563, 2445], [2517, 2462], [640, 2968], [3456, 1925]] },
  // The Countryside's last (Dec 23, 2026)
  'builtin-port':      { id: 21, spots: [[1790, 900], [1740, 470], [2030, 1640], [1716, 2420], [630, 2900], [1800, 3566], [3450, 830]] },
  // Dec 24, 2026: the Island's first map and Hometown's second
  'builtin-beach':     { id: 23, spots: [[2352, 3420], [1960, 2620], [596, 2030], [1150, 1450], [690, 760], [2075, 680], [3400, 2700]] },
  'builtin-farm':      { id: 22, spots: [[2260, 1300], [2260, 900], [800, 2540], [2680, 2330], [2100, 400], [1240, 900], [3200, 820], [1800, 2420]] },
  // the last battle's neighborhood in place of the old one (map 5)
  'builtin-gates':     { id: 5,  spots: [[2048, 1960], [470, 900], [1400, 1180], [2850, 1720], [3560, 1300], [1210, 2000], [2700, 3170], [640, 1960]] },
  // Dec 25, 2026: the Island between Landfall and Pearly Gates, and the secret base's two levels
  'builtin-ruins':     { id: 24, spots: [[2048, 3360], [1700, 870], [1990, 300], [760, 1380], [1960, 2480], [1950, 3620], [3560, 880], [3480, 1980], [3900, 1220]] },
  'builtin-quarry':    { id: 25, spots: [[1960, 2830], [2050, 1420], [2050, 1800], [3580, 2270], [1560, 1000], [1900, 3300], [2620, 3440], [3270, 780]] },
  'builtin-volcano':   { id: 26, spots: [[2000, 2420], [1560, 560], [3110, 2500], [3000, 860], [3390, 1830], [520, 1560], [1952, 1840]] },
  'builtin-throat':    { id: 27, spots: [[2048, 1990], [1040, 3125], [496, 1900], [3516, 1500], [2700, 3330], [2590, 1330], [2048, 640]] },
  'builtin-dayzero':   { id: 28, spots: [[2016, 900], [1824, 1560], [2860, 1760], [2160, 2600], [900, 2060], [1100, 3440], [2400, 380], [310, 3800]] },
};
// the code run in the game (a runSuite template): sets global.__PMFP = { mapId: { bake, views: [...] } }
const PM_GAME = only => `
{const PM=${JSON.stringify(only ? { [only]: PROTECT[only] } : PROTECT)};
 const H32=()=>{let h=2166136261>>>0;return{add(s){for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}},get v(){return h.toString(16)}}};
 const enc=v=>typeof v=='number'?(Math.round(v*100)/100).toString():typeof v=='string'?v:v&&v.width!=null?'img'+v.width+'x'+v.height:typeof v;
 const rec=h=>(k,a)=>{h.add(k);for(const v of a)h.add(','+enc(v));h.add(';')};
 const out={};
 for(const id in PM){const m=PM[id];Math.random=(s=>()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff})(7);
  const h=H32();global.__CTXREC=rec(h);mapOK=()=>true;mapId=m.id;S.mp=m.id;setGM('f');sel=0;start();global.__CTXREC=null;
  const r={bake:h.v,cm:HS&&HS.CM,views:[]};zs=[];
  for(const[x,y]of(m.spots||[])){if(!HS||!HS.PV)break;P.x=x;P.y=y;P.dead=0;cam.x=x-W/2;cam.y=y-H/2;if(typeof clampCam=='function')clampCam();
   for(let i=0;i<3;i++){try{pvDrawLo();pvDraw()}catch(e){}}   // settle the picture caches
   const g=H32();global.__CTXREC=rec(g);try{pvDrawLo();pvDraw()}catch(e){g.add('ERR '+e.message)}global.__CTXREC=null;r.views.push(g.v)}
  out[id]=r}
 global.__PMFP=out}`;
const fs = require('fs'), path = require('path'), H = require('./headless'), FX = path.join(H.ROOT, 'tests/fixtures/protected-maps.json');
// run the game headless and return the fingerprints (quietly: the suite's own PASS/FAIL lines are not wanted here)
// each map in a process of its own, so one map's changes can't shift another's fingerprint through state left behind, and the memory
// of one map is gone before the next one starts (since the Island, all maps together no longer fit into one process)
// words: only the maps whose id holds one of them
function pmOne(id, html) { const log = console.log; console.log = () => {}; global.__PMFP = null;
  try { H.runSuite(PM_GAME(id), { html: html || path.join(H.ROOT, 'index.html'), width: 1280 }) } finally { console.log = log }
  return (global.__PMFP || {})[id] || { bake: 'failed', views: [] } }
function pmRun(html, words) { const out = {}, cp = require('child_process');
  for (const id in PROTECT) { if (words && words.length && !words.some(w => id.includes(w))) continue;
    let r = null; try { const s = cp.execFileSync(process.execPath, ['--max-old-space-size=2600', __filename, '--one', id, html || path.join(H.ROOT, 'index.html')], { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }); r = JSON.parse(s.slice(s.indexOf('@@PM') + 4)) } catch (e) {}
    out[id] = r || { bake: 'failed', views: [] } }
  return out }
// what changed between two sets of fingerprints, in words
function pmDiff(old, cur) { const ch = []; for (const id in cur) { const a = cur[id], b = old[id]; if (!b) { ch.push(id + ': new'); continue }
  if (a.bake !== b.bake) ch.push(id + ': the map as built and painted'); a.views.forEach((v, i) => { if (v !== b.views[i]) ch.push(id + ': the 2.5D view from spot ' + (i + 1) + ' (' + PROTECT[id].spots[i] + ')') }) }
  for (const id in old) if (!cur[id]) ch.push(id + ': missing'); return ch }
module.exports = { PROTECT, PM_GAME, FX, pmRun, pmDiff };
if (require.main === module && process.argv[2] === '--one') { const r = pmOne(process.argv[3], process.argv[4]); fs.writeSync(1, '@@PM' + JSON.stringify(r)); process.exit(0) }
