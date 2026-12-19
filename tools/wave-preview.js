#!/usr/bin/env node
// Previews the waves of a run, headless, without playing them: each wave's kind, how many zombies, the seconds between
// spawns and which types come (counted pick by pick with the real wave manager). Legacy and Dynamic Spawning V2 side by
// side, so changes to DYN / DYNZ (zombies/dynamic-waves.js) can be judged before playing. Seeded, so runs compare.
//   node tools/wave-preview.js [--mode f|c] [--map N] [--waves 1-20] [--system both|legacy|dyn] [--seed N]
//                              [--set '{"DYN":{"intro":{"other":40}}}']   (changes to DYN / DYNZ first)
// --mode c: the campaign on that map (its section's line-up). --map: map id (default 0, the Suburb).
const H = require('./lib/headless');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d };
const mode = arg('mode', 'f') == 'c' ? 'c' : 'f', map = +arg('map', 0) || 0, sys = arg('system', 'both'), seed = Math.max(1, +arg('seed', 7) || 7);
const [w0, w1] = arg('waves', '1-20').split('-').map(Number), set = arg('set', '{}');
try { JSON.parse(set) } catch (e) { console.log('--set is not JSON'); process.exit(1) }
H.runSuite(`
boot();const SET=${set};const mg=(o,s)=>{for(const k in s){if(s[k]&&typeof s[k]=='object'&&!Array.isArray(s[k])&&o[k])mg(o[k],s[k]);else o[k]=s[k]}};
if(SET.DYN)mg(DYN,SET.DYN);if(SET.DYNZ)mg(DYNZ,SET.DYNZ);
const run=on=>{let s=${seed};Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};DYN.on=on;setGM('${mode}');mapId=${map};sel=0;MPn=0;MBG.on='off';start();BRK=null;zs=[];nq=[];
 const R=[];for(let w=${w0 || 1};w<=${w1 || 20};w++){wave=w-1;nextWave();zs=[];nq=[];const n=toSp,g=zSpGap(),c={};let k=0;
  while(toSp>0&&k++<9999){const t=zPick();if(t==null){ZD.wt+=5;continue}c[t]=(c[t]||0)+1;toSp--}
  const it=Object.keys(IW).find(t=>IW[t]==w);R.push({w,kind:DYNW&&DYNW.kind||(zBossW(w)?'boss':''),n,g,c,it:it!=null?ZC[it].n:''})}return R};
const fmt=r=>('W'+r.w).padEnd(4)+' '+(r.kind||'-').padEnd(9)+String(r.n).padStart(4)+'  '+r.g.toFixed(2)+'s  '+(r.it?'NEW '+r.it+' · ':'')+
 Object.keys(r.c).sort((a,b)=>r.c[b]-r.c[a]).map(t=>ZC[t].n+' '+r.c[t]).join(', ');
const head='${mode == 'c' ? 'Campaign' : 'Free play'}, map ${map}, seed ${seed}';
for(const on of ${JSON.stringify(sys == 'both' ? ['legacy', 'dyn'] : [sys == 'legacy' ? 'legacy' : 'dyn'])}){console.log('\\n'+(on=='dyn'?'DYNAMIC SPAWNING V2':'LEGACY SPAWNING')+' · '+head+'\\nwave kind      n   gap    types (count)');
 const R=run(on);for(const r of R)console.log(fmt(r));console.log('total '+R.reduce((q,r)=>q+r.n,0)+' zombies')}
`, { html: arg('html', H.ROOT + '/index.html') });
