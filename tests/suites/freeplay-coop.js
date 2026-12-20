// Free play under Dynamic Spawning V2 (miniboss/freeplay.js): the archetype policy (met through boss waves, campaign
// introductions, all, a pool), elites only of archetypes allowed, the campaign records never touched, a free play ten as
// campaign levels, caps against health inflation; the co-op controls for 1-4 players; Game Balance.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
let sd=33;Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const F0=JSON.parse(JSON.stringify(DYNFP)),C0=JSON.parse(JSON.stringify(DYNCO)),E0=JSON.parse(JSON.stringify(DYNEL));
const reset=()=>{for(const k in F0)DYNFP[k]=JSON.parse(JSON.stringify(F0[k]));for(const k in C0)DYNCO[k]=JSON.parse(JSON.stringify(C0[k]));for(const k in E0)DYNEL[k]=JSON.parse(JSON.stringify(E0[k]));MPn=0};
const free=on=>{DYN.on=on===0?'legacy':'dyn';setGM('f');mapId=0;sel=0;MPn=0;MBG.on='on';start();BRK=null;zs=[];nq=[];toSp=0};
// wave w: start it; a boss wave: wait for the boss, then beat it
const go=w=>{wave=w-1;nextWave();zs=[];nq=[];if(zBossW(w)&&MBX){const X=MBX;let k=0;while(!X.bz.length&&k++<1500){P.inv=9;P.hp=P.mx;tick(1)}const a=X.a;for(const z of X.bz)z.hp=0;for(let i=0;i<3;i++)tick(1);zs=[];MBX=null;toSp=0;return a}const E=DYNEL.cur;toSp=0;return E?E.list:null};
const cls=a=>DYNMB.arch[a].cls,ord=['easy','moderate','hard','vhard'];

// ----- policy: met through this run's boss waves -----
{S.ac.mbu={v:1,seed:3,c:{i:{},s:{}}};const camp0=JSON.stringify(S.ac.mbu);free();ok(DYNFP.policy=='run','default policy: archetypes are met through this run\\'s boss waves');
 const boss=[],eli=[];for(let w=1;w<=110;w++){const r=go(w);if(zBossW(w))boss.push(r);else if(r)eli.push([w,r])}
 ok(new Set(boss.slice(0,10)).size==10,'boss waves 10-100 bring each archetype once ('+boss.slice(0,10).join(', ')+')');
 ok(boss.slice(0,10).every((a,i,L)=>!i||ord.indexOf(cls(a))>=ord.indexOf(cls(L[i-1]))),'the lowest difficulty class first (Easy, Moderate, Hard, Very hard)');
 ok(boss[10]!==boss[9],'after all are met, any, never the same twice in a row');
 ok(!eli.some(([w])=>w<10),'no elites before the first boss wave is beaten');ok(!eli.some(([w])=>w%10==1),'never on the recovery waves (11, 21 …)');
 let okMet=1;for(const[w,L]of eli)for(const e of L){const k=boss.findIndex(a=>a==e.a);if(k<0||(k+1)*10>w)okMet=0}ok(eli.length>10&&okMet,'elites only of archetypes already met in this run ('+eli.length+' elite waves)');
 ok(eli.some(([w,L])=>w>70&&L.length>1),'more elites at once later in the run');ok(eli.some(([w,L])=>L.some(e=>e.i==1)),'tier 2 elites later in the run');
 ok(JSON.stringify(S.ac.mbu)==camp0,'free play never touches the campaign records');ok(Object.keys(DYNFPR.i).length==10,'this run\\'s records know all ten');
 free();ok(!Object.keys(DYNFPR?DYNFPR.i:{}).length,'a new run starts with none met')}

// ----- the other policies -----
{reset();DYNFP.policy='all';free();DYNEL.force=1;const L=go(5);ok(L&&L.length,'all from the start: elites already on wave 5');const b1=go(10),b2=go(20);ok(b1&&b2&&b1!=b2,'boss waves pick by repeat weight, never the same twice in a row');reset();
 DYNFP.policy='pool';for(const a in DYNFP.pool)DYNFP.pool[a]=a=='bsk'||a=='harpy'?1:0;free();DYNEL.force=1;let ok1=1;for(let w=2;w<=40;w++){const r=go(w);if(zBossW(w)){if(!['bsk','harpy'].includes(r))ok1=0}else if(r&&r.some(e=>!['bsk','harpy'].includes(e.a)))ok1=0}ok(ok1,'only the pool: boss waves and elites only of the Berserker and the Harpy');reset();
 DYNFP.policy='campaign';S.ac.mbu={v:1,seed:3,c:{i:{jug:1,charger:2},s:{}}};free();DYNEL.force=1;const r5=go(5);ok(r5&&r5.every(e=>e.a=='jug'||e.a=='charger'),'campaign introductions count: Juggernaut and Charger elites from the start');
 const b=go(10);ok(['jug','charger'].includes(b),'boss waves still bring the archetypes not met in this run, Easy first (wave 10: '+b+')');ok(DYNMB.rec=='record'&&JSON.stringify(S.ac.mbu.c.i)=='{"jug":1,"charger":2}','… read only');reset()}

// ----- a free play ten as campaign levels; caps -----
{free();ok(dsFpLevel(1)==1&&dsFpLevel(10)==1&&dsFpLevel(11)==4&&dsFpLevel(21)==7&&dsFpLevel(300)==25,'free play waves 1-10 count as level 1, 11-20 level 4, 21-30 level 7 … (at most 25)');
 const v150=zHpK(150);DYNV=false;const l150=zHpK(150);DYNV=true;ok(v150<=DYNFP.zhpCap+1e-9&&l150>DYNFP.zhpCap&&near(zHpK(40),(DYNV=false,zHpK(40)),1e-9),'ordinary zombie health capped at × '+DYNFP.zhpCap+' (wave 150: legacy × '+l150.toFixed(0)+'), unchanged at lower waves');DYNV=true;
 const R={a:'jug',i:2},k=w=>mbScale(R,{wave:w,role:'dedicated'}),g=w=>{const t=Math.max(0,Math.floor((w-mbTierWave(2))/20));return Math.pow(MBG.grow,t)};
 const h70=k(70).hp/dsBossK({wave:70}).hp,h150=k(150).hp/dsBossK({wave:150}).hp;ok(near(h150/h70,Math.min(DYNFP.bCap,g(150))/Math.min(DYNFP.bCap,g(70)),1e-6)&&g(150)>DYNFP.bCap,'boss health growth past its first wave capped at × '+DYNFP.bCap+' (uncapped it would be × '+g(150).toFixed(0)+' at wave 150)');
 ok(k(150).sp<=DYNFP.bSpCap+1e-9,'boss speed growth capped at × '+DYNFP.bSpCap);reset()}

// ----- co-op controls -----
{free();ok(dsPlayers()==1&&dsCo('ech')==1&&dsCo('emost')==0,'one player: the baseline');
 const one=(go(13),DYNW.n0);MPn=4;ok(dsPlayers()==4&&dsCo('ech')==DYNCO.ech[3]&&dsCo('emost')==1&&dsCo('enum')==1,'four players: more elites by default (chance × '+DYNCO.ech[3]+', +1 alive, +1 a wave), no extra health');
 DYNCO.n[3]=1;go(14);const n1=DYNW.n;DYNELR=null;DYNCO.n[3]=1.5;go(14);const W=DYNW;ok(Math.abs(W.n-Math.round(n1*1.5))<=1,'× ordinary zombies ('+n1+' → '+W.n+')');
 DYNCO.hp[3]=2;const h=zHpK(14);MPn=0;const h1=zHpK(14);MPn=4;ok(near(h,2*h1,1e-9),'× ordinary zombie health');
 const R={a:'bsk',i:2},b4=(DYNCO.bhp[3]=1.5,DYNCO.bdmg[3]=1.2,mbScale(R,{wave:10,role:'dedicated'}));DYNCO.bhp[3]=1;DYNCO.bdmg[3]=1;const b1=mbScale(R,{wave:10,role:'dedicated'});ok(near(b4.hp,1.5*b1.hp,1e-6)&&near(b4.dmg,1.2*b1.dmg,1e-9),'× boss health and damage');
 const E={a:'bsk',i:0},e4=(DYNCO.ehp[3]=2,mbScale(E,{wave:14,role:'elite'}));DYNCO.ehp[3]=1;ok(near(e4.hp,2*mbScale(E,{wave:14,role:'elite'}).hp,1e-6),'× elite health');
 DYNFP.policy='all';DYNEL.force=1;DYNELR=null;const L=go(15);ok(L&&L.length>=2,'+1 elite in an elite wave ('+L.length+')');reset()}

// ----- Game Balance -----
{balInit();ok(['Dfpol','Dffl','Dfzc','Dfbc','Dfbs','Dfpjug','Dfpbsk','Dfe2','Dfe9','Dfn2','Dfn9','Dcon1','Dcon4','Dcohp2','Dcobhp4','Dcobdmg3','Dcoehp4','Dcoedmg2','Dcosup4','Dcoech4','Dcoemost3','Dcoenum4'].every(k=>BALM[k]&&BALM[k].g=='dynfp'),'Game Balance → Free play & co-op: policy, levels, caps, pool, elite chances, every co-op control for 1-4 players')}
`, { html });
process.exit(errs.length ? 1 : 0);
