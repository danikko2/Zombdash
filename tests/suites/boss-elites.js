// Regular-wave elites (miniboss/elites.js): only introduced archetypes, tiers by level, the chance by wave and stage,
// never on boss / recovery / survivor waves, the dry-spell rule, arrival timing and warning, most alive at once, a wave
// can't end before its elites, a restarted wave brings the same, the kill pays the elite's share, scaling, Game Balance.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
let sd=21;Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const E0=JSON.parse(JSON.stringify(DYNEL)),reset=()=>{for(const k in E0)DYNEL[k]=JSON.parse(JSON.stringify(E0[k]))};
const camp=(L,on)=>{DYN.on=on===0?'legacy':'dyn';setGM('c');mapId=CORD[L-1];sel=0;MPn=0;MBG.on='on';start();mapId=CORD[L-1];BRK=null;zs=[];nq=[];toSp=0};
const recs=i=>{DYNMB.rec='record';S.ac.mbu={v:1,seed:5,c:{i,s:{}}}};
const at=w=>{wave=w-1;nextWave();return DYNEL.cur};
// play the current wave: kill ordinary zombies as they come; returns the elites seen, in order, with when they came
const play=(o)=>{o=o||{};let T=0;const seen=[],S=new Set();while(T<(o.secs||300)&&!BRK){P.inv=9;P.hp=P.mx;for(const z of zs)if(!z.mbo&&z.hp>0&&Math.random()<(o.k||.05))z.hp=-1;tick(1);T+=1/60;
  for(const z of zs)if(z.mbo&&z.mbo.role=='elite'&&!S.has(z)){S.add(z);seen.push({z,T,sp:DYNW.sp,n:DYNW.n,alive:zs.filter(q=>q.mbo&&q.mbo.role=='elite'&&q.hp>0).length})}
  if(o.killE&&toSp==0&&zs.every(z=>z.mbo))for(const z of zs)z.hp=-1;if(o.each)o.each(T)}return{seen,T,over:!!BRK}};

// ----- who may come -----
{recs({});camp(1);let any=0;for(let w=12;w<=19;w++)if(at(w))any++;ok(!any,'level 1 with nothing introduced: no elites');
 camp(14,0);recs({jug:1});ok(!at(14),'legacy spawning: never');
 recs({jug:1});camp(1);DYNEL.force=1;const ws={};for(let w=1;w<=20;w++){const X=at(w);if(X)ws[w]=X.list}reset();
 ok(Object.keys(ws).every(w=>w>=12&&w<=19),'only waves with a chance (12-19 by default): never the boss wave, recovery wave 11 or the survivor wave 20 ('+Object.keys(ws).join(',')+')');
 ok(Object.values(ws).every(L=>L.every(e=>e.a=='jug'&&e.i==0)),'level 1: only the Juggernaut, introduced there, at tier 1');
 recs({jug:1,charger:2,crusher:4});camp(8);DYNEL.force=1;const tiers=new Set(),arch=new Set();for(let k=0;k<40;k++){DYNS=k*997+1;DYNELR=null;const X=at(14);for(const e of X.list){tiers.add(e.i);arch.add(e.a)}}reset();
 ok(tiers.has(0)&&tiers.has(1)&&!tiers.has(2),'level 8: tier 1 and tier 2 elites, never tier 3');ok(arch.size==3,'all three introduced archetypes come ('+[...arch].join(', ')+')');
 MBG.eliteTiers[0]=0;recs({jug:1});camp(3);DYNEL.force=1;ok(!at(14),'a tier switched off as an elite never comes (Mini-bosses → may be an elite)');MBG.eliteTiers[0]=1;reset();
 setGM('f');DYN.on='dyn';mapId=0;start();DYNEL.force=1;ok(!at(14),'free play: none (its own policy comes later)');reset()}

// ----- how often: the chance by wave, the dry-spell rule -----
{recs({jug:1,charger:2});const hits={},N=300;let worst=0;
 for(let k=0;k<N;k++){camp(3);DYNS=k*7919+3;DYNELR=null;let dry=0;for(let w=11;w<=19;w++){const X=at(w);if(X)hits[w]=(hits[w]||0)+1;if(+DYNEL.p[w-1]>0){dry=X?0:dry+1;worst=Math.max(worst,dry)}}}
 ok(!hits[11],'wave 11 never');ok(worst<=DYNEL.maxDry,'never more than '+DYNEL.maxDry+' eligible waves in a row without one (worst '+worst+')');
 ok(hits[12]/N>.18&&hits[12]/N<.4&&hits[17]/N>hits[12]/N,'more often later in the level: wave 12 '+Math.round(hits[12]*100/N)+'%, wave 17 '+Math.round(hits[17]*100/N)+'%');
 DYNEL.minGap=2;camp(3);let last=0,gapOK=1;for(let w=12;w<=19;w++){if(at(w)){if(last&&w-last<=2)gapOK=0;last=w}}ok(gapOK,'a minimum gap between elite waves');reset()}

// ----- stages -----
{recs({jug:1,charger:2,crusher:4,arty:5,brood:9});camp(13);DYNEL.force=1;let n2=0;for(let k=0;k<30;k++){DYNS=k*31+7;DYNELR=null;const X=at(15);if(X.list.length==2)n2++;ok(X.list.length>=1&&X.list.length<=2,'')}
 ok(n2>0,'levels 11-15: sometimes two elites in one wave ('+n2+' of 30)');reset()}

// ----- in the game: arrival, warning, room, the wave end, replays, pay -----
{recs({jug:1});camp(3);DYNEL.force=1;DYNEL.when={early:0,mid:1,late:0};const X=at(14),e=X.list[0];let warned=-1;
 const r=play({each:T=>{if(warned<0&&FT.some(f=>/ELITE INCOMING: JUGGERNAUT/.test(f.t)))warned=T},killE:1});const s=r.seen[0];
 ok(s&&s.z.mbo.a=='jug'&&s.z.mbo.i==0&&s.z.mbo.role=='elite','the Juggernaut came as an elite (role elite: the small bar, no boss intro)');
 ok(s&&s.sp/s.n>=e.at-.02&&s.sp/s.n<=.7,'in the middle of the wave: after '+Math.round(s.sp*100/s.n)+'% of its spawns (planned '+Math.round(e.at*100)+'%)');
 ok(warned>=0&&s&&s.T-warned>=DYNEL.warn-.1,'announced '+(s&&(s.T-warned).toFixed(1))+' s before it came');ok(r.over,'the wave ended once it was dead');
 ok(s&&near(s.z.mh,mbScale({a:'jug',i:0},{wave:14,level:3,role:'elite'}).hp,1e-6),'its health: the elite share scaled to the gun expected on level 3 ('+Math.round(s.z.mh)+')');
 // the wave can't end before its elites have come (everything killed at once)
 camp(3);DYNEL.when={early:0,mid:0,late:1};at(14);const r2=play({k:1,killE:1});ok(r2.seen.length==1&&r2.over,'everything else killed early: the elite still comes before the wave can end');
 // a restarted wave brings the same elites
 camp(3);const A=JSON.stringify(at(16).list.map(x=>[x.a,x.i,x.at]));WRP={w:WRC.w,b:WRC.b,t:WRC.t,x:WRC.x};wave=16;lifeLost&&0;wave=15;nextWave();ok(JSON.stringify(DYNEL.cur.list.map(x=>[x.a,x.i,x.at]))==A,'a restarted wave plans the same elites');
 // most alive at once
 recs({jug:1,charger:2,crusher:4,arty:5,brood:9});camp(13);DYNEL.st[2].nLo=DYNEL.st[2].nHi=3;DYNEL.st[2].most=1;DYNEL.when={early:1,mid:0,late:0};for(const a in DYNMB.arch)DYNMB.arch[a].max=1;
 at(15);let most=0;const r3=play({each:()=>{most=Math.max(most,zs.filter(q=>q.mbo&&q.mbo.role=='elite'&&q.hp>0).length);for(const z of zs)if(z.mbo&&z.mbo.role=='elite'&&z.hp>0&&Math.random()<.004)z.hp=-1},killE:1});
 ok(r3.seen.length==3&&most==1,'three elites, never more than the stage allows alive at once ('+most+')');reset();
 // the kill pays its share
 recs({jug:1});camp(3);DYNEL.force=1;DYNEL.when={early:1,mid:0,late:0};at(14);const r4=play({k:.05,secs:60,each:()=>{}});const z=r4.seen[0]&&r4.seen[0].z;
 if(z&&z.hp>0){const T=ZT[z.t],v0=T.v,c0=P.cash;hurt(z,1e7);ok(z.hp<=0&&P.cash-c0<=Math.round(v0*DYNEL.pay[0]*1.3)+2&&P.cash-c0>0,'killing it pays '+(P.cash-c0)+' scrap (×'+DYNEL.pay[0]+' of the boss\\'s '+v0+')');tick(1);ok(T.v==v0,'the boss table is left as it was')}else ok(false,'no living elite to kill');reset()}

// ----- Game Balance -----
{balInit();ok(['Deon','Defc','Dep12','Dep19','Dedry','Degap','Dewe','Dewn','Depy0','Des0k','Des2t2','Des4m','Des4hi','Dwe','Dwe0','Dwe1'].every(k=>BALM[k]),'Game Balance has the elites: switch, chance by wave, gaps, arrival, warning, pay, stages, scaling')}
`, { html });
process.exit(errs.length ? 1 : 0);
