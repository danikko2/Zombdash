// Dynamic Spawning V2 (zombies/dynamic-waves.js): the switch (read when a run starts), wave kinds and templates, mixed
// introduction waves, a handful of types a wave (seeded), combat-role caps, threat costs, most share, replays, Game Balance.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
let sd=9;Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const run=(mode,on)=>{DYN.on=on?'dyn':'legacy';setGM(mode);mapId=0;sel=0;MPn=0;MBG.on='off';start();BRK=null;zs=[];nq=[]};
// play wave w (from w-1) without spawning anything: the picks in order
const play=w=>{wave=w-1;nextWave();zs=[];nq=[];const L=[],n=toSp;let k=0;while(toSp>0&&k++<5000){const t=zPick();if(t==null){ZD.wt+=5;continue}L.push(t);toSp--}return{n,L}};
const cnt=(L,t)=>L.filter(x=>x===t).length;

// ----- legacy: untouched -----
{run('f',0);ok(DYN.on=='legacy'&&!DYNV,'legacy spawning by default');const it=+Object.keys(IW).find(t=>IW[t]==3);
 const r=play(3);ok(r.L.length&&r.L.every(t=>t===it),'legacy: wave 3 is all '+ZC[it].n+' ('+r.L.length+')');ok(DYNW==null,'no V2 plan');
 DYN.on='dyn';ok(!DYNV,'turning V2 on in a run changes nothing until the next run');const r2=play(4);ok(DYNW==null&&r2.L.length,'still legacy');
 start();ok(DYNV,'the next run uses V2')}

// ----- V2: mixed introduction waves -----
{run('f',1);const it=+Object.keys(IW).find(t=>IW[t]==3),c=ZC[it],r=play(3),W=DYNW,ni=cnt(r.L,it),sh=dsShare(it);
 ok(W&&W.kind=='intro'&&W.it===it,'wave 3 is an introduction wave for '+c.n);
 ok(ni==W.itT&&ni>=DYN.intro.min,'the new type comes '+ni+' times (planned '+W.itT+')');
 ok(Math.abs(ni/r.L.length-sh)<.06,'about its share of the wave: '+Math.round(ni*100/r.L.length)+'% (set '+Math.round(sh*100)+'%)');
 ok(cnt(r.L,ZCFG.filler)>r.L.length*.4,'mixed with Walkers ('+cnt(r.L,ZCFG.filler)+')');
 const third=r.L.slice(0,Math.ceil(r.L.length/3));ok(cnt(third,it)>=ni/3-2,'spread through the wave, not bunched at the end ('+cnt(third,it)+' in the first third)');
 DYN.intro.min=40;const r2=play(3);ok(cnt(r2.L,it)>=Math.min(40,r2.L.length),'at least intro.min of them');DYN.intro.min=3}

// ----- wave kinds and templates -----
{run('f',1);const a=play(1),W1=DYNW,g1=zSpGap();ok(W1.kind=='warmup','free play wave 1 is a warm-up');
 ok(near(g1,Math.max(+ZPACE.sMin,ZPACE.s0-1*ZPACE.sd)*DYN.kinds.warmup.gap,1e-6),'spawn gap × the kind ('+g1.toFixed(2)+' s)');
 const b=play(11),W11=DYNW;ok(W11.kind=='recovery','free play wave 11 is a recovery wave');ok(near(zSpGap(),Math.max(+ZPACE.sMin,ZPACE.s0-11*ZPACE.sd)*DYN.kinds.recovery.gap,1e-6),'slower spawns ('+zSpGap().toFixed(2)+' s)');
 ok(b.n<=Math.round(W11.n0*DYN.kinds.recovery.n*DYN.budget.hi)+1&&b.n<W11.n0*.8,'fewer zombies: '+b.n+' (normal '+W11.n0+')');
 play(7);const W7=DYNW,p=play(8),W8=DYNW;ok(W8.kind=='pressure'&&W8.K.n>W7.K.n&&zSpGap()<Math.max(+ZPACE.sMin,ZPACE.s0-8*ZPACE.sd),'wave 8 is high pressure: × '+W8.f.toFixed(2)+' zombies (wave 7 × '+W7.f.toFixed(2)+'), faster spawns');
 ok(dsKind(21)=='recovery'&&dsKind(29)=='preboss'&&dsKind(31)=='recovery','every later ten repeats the late template (21 recovery, 29 pre-boss)');
 play(10);ok(DYNW&&DYNW.boss&&dsW()==null,'boss waves are left to the boss systems');
 setGM('c');ok(DYN.camp.length==20&&dsKind(10)=='boss'&&dsKind(11)=='recovery'&&dsKind(20)=='survivor'&&dsKind(1)=='warmup','campaign template: 1 warm-up, 10 boss, 11 recovery, 20 survivor boss');
 DYNLV[0]={4:'recovery'};ok(dsKind(4)=='recovery','a map can override single waves');delete DYNLV[0];setGM('f')}

// ----- a handful of types a wave -----
{run('f',1);const S5=(play(5),DYNW.set.slice()),S19=(play(19),DYNW.set.slice());
 ok(S5.length<=S19.length,'more types later in a run ('+S5.length+' at wave 5, '+S19.length+' at wave 19)');
 ok(S19.includes(ZCFG.filler),'Walkers always come');
 const nw=Object.keys(IW).map(Number).filter(t=>ZC[t].of==null&&IW[t]>0&&IW[t]<19).sort((a,b)=>IW[b]-IW[a]).slice(0,DYN.variety.keepNew);ok(nw.every(t=>S19.includes(t)),'the newest types always come');
 const r=play(19);ok(r.L.every(t=>DYNW.set.includes(t)||ZC[t].of!=null||t===ZCFG.filler),'every zombie of the wave is from its set');
 const rc={};for(const t of DYNW.set){const q=dsZ(t).role;rc[q]=(rc[q]||0)+1}const must=[ZCFG.filler,DYNW.it].concat(nw);
 ok(Object.keys(rc).every(q=>rc[q]<=dsCap(q,19)||DYNW.set.filter(t=>dsZ(t).role==q&&!must.includes(t)).length==0),'no role over its cap '+JSON.stringify(rc));
 const s0=DYNS,A=dsSet(15,null);DYNS=s0;ok(JSON.stringify(dsSet(15,null))==JSON.stringify(A),'seeded: the same run and wave pick the same set');
 let diff=0;for(let w=12;w<20;w++){DYNS=s0;const x=JSON.stringify(dsSet(w,null));DYNS=s0+12345;if(JSON.stringify(dsSet(w,null))!=x)diff++}DYNS=s0;ok(diff>0,'another run picks other sets')}

// ----- threat costs and most share -----
{run('f',1);play(14);const n0=DYNW.n,K=JSON.parse(JSON.stringify(DYNZ));for(const t in DYNZ)if(+t!=ZCFG.filler)DYNZ[t].cost*=3;
 play(14);ok(DYNW.n<n0,'a heavier mix sends fewer zombies ('+n0+' → '+DYNW.n+')');Object.assign(DYNZ,K);for(const t in K)DYNZ[t]=K[t];
 DYNZ[0].cost=.4;play(14);ok(DYNW.n<=Math.round(DYNW.n0*DYNW.K.n*DYN.budget.hi)+1,'never more than budget.hi × ('+DYNW.n+')');DYNZ[0].cost=1;
 const t=play(16)&&DYNW.set.find(u=>u!==ZCFG.filler&&u!==DYNW.it);if(t!=null){const m0=DYNZ[t].max;DYNZ[t].max=5;const r=play(16);ok(cnt(r.L,t)<=Math.ceil(.05*r.L.length)+2,ZC[t].n+' kept to its most share: '+cnt(r.L,t)+' of '+r.L.length);DYNZ[t].max=m0}}

// ----- a replayed wave brings the same zombies -----
{run('f',1);const it=+Object.keys(IW).find(t=>IW[t]==6),a=play(6);WRP={w:WRC.w,b:WRC.b,t:WRC.t,x:WRC.x};const b=play(6);
 ok(JSON.stringify(a.L)==JSON.stringify(b.L),'a restarted wave replays the same '+a.L.length+' zombies, the new type included ('+cnt(b.L,it)+')')}

// ----- wave 10: the top tier, scaled to the expected gun -----
{run('c',1);const top=a=>MBA[a].tiers.length-1;let L=mbPlan(10);ok(L.i==top(L.a),'campaign wave 10 brings the top tier ('+MBA[L.a].tiers[L.i].n+') whatever the map');
 run('f',1);L=mbPlan(10);ok(L.i==top(L.a),'free play wave 10 too');ok(MBG.camp.t3==BALD.Mc3&&MBG.sched.t3==BALD.Ms3,'the tier schedule is left as it was');
 run('f',0);L=mbPlan(10);ok(L.i==0,'legacy: the old tier schedule (tier 1 at wave 10)');
 run('c',1);const R={a:'jug',i:2},K1=mbScale(R,{wave:10,level:1,role:'dedicated'}),K15=mbScale(R,{wave:10,level:15,role:'dedicated'}),K25=mbScale(R,{wave:10,level:25,role:'dedicated'});
 const B1=dsBossK({level:1,wave:10}),B15=dsBossK({level:15,wave:10});ok(B1.gun=='SMG'&&B15.gun=='Rifle'&&dsBossK({level:20,wave:10}).gun=='H.Rifle','expected guns: level 1 SMG, 15 Rifle, 20 H.Rifle');
 ok(near(B1.power,DYNGUN.SMG/DYNGUN.Laser,1e-9)&&near(B1.hp,B1.power*DYNB.hpc[0][1],1e-9),'level 1 health × '+B1.hp.toFixed(2)+' (SMG / Laser × the fight-length curve)');
 ok(K1.hp<K15.hp&&K15.hp<K25.hp&&K1.dmg<K15.dmg&&K15.dmg<K25.dmg,'health and damage grow through the campaign: '+[K1,K15,K25].map(k=>Math.round(k.hp)+' hp × '+k.dmg.toFixed(2)).join(', '));
 const E=mbScale({a:'crusher',i:0},{wave:12,level:1,role:'elite'});DYNV=false;const E0=mbScale({a:'crusher',i:0},{wave:12,level:1,role:'elite'});DYNV=true;const BE=dsBossK({level:1,wave:12,role:'elite'},0);ok(near(E.hp,E0.hp*BE.hp,1e-6)&&near(BE.power,DYNGUN.SMG/DYNGUN.Rifle,1e-9),'elites scale against the gun of their tier (tier 1: SMG / Rifle, × '+BE.hp.toFixed(2)+')');
 const P1=dsBossK({level:25,wave:10,sys:'persist'});ok(P1.gun==DYNB.persist[24]&&P1.power>DYNGUN[P1.gun]/DYNGUN.Laser,'persistent weapons: its own guns and upgrades (level 25 '+P1.gun+' × '+P1.power.toFixed(2)+')');
 ok(dsBossK({level:0,wave:20}).gun=='Rifle'&&dsBossK({level:0,wave:120}).gun==DYNB.free[9],'free play by boss wave (20: Rifle; past 100 the last entry)');
 ok(dsGunDps('Rifle')==DYNGUN.Rifle&&dsGunDps('Chicken Gun')>0&&dsGunDps('no such gun')==1,'measured gun numbers, estimated for a gun without one');
 TRX={};ok(!dsOn(),'never in the Test Room');TRX=null}

// ----- the weapon progression switch, expected weapon power ranges -----
{DYNWP.on='persist';ok(DYNWV=='legacy','the weapon switch changes nothing in a run that is going');run('c',1);ok(DYNWV=='persist'&&dsBossK({level:25,wave:10}).sys=='persist','the next run uses the persistent column');
 DYNWP.on='legacy';run('c',0);ok(DYNWV=='legacy','… and back; both switches are independent (legacy spawning, legacy weapons)');DYNWP.on='persist';run('c',0);ok(!DYNV&&DYNWV=='persist','legacy spawning with persistent weapons');DYNWP.on='legacy';
 run('c',1);const K6=dsBossK({level:6,wave:10});ok(!K6.cut&&K6.gun=='Rifle'&&K6.low=='SMG','level 6: Rifle expected, SMG the weakest; within the cap');
 DYNB.lowLegacy[5]='Pistol';DYNB.cap=1.5;const C6=dsBossK({level:6,wave:10});ok(C6.cut&&near(C6.power,DYNGUN.Pistol*1.5/DYNGUN.Laser,1e-9),'a weakest gun far below the expected one: the boss is scaled to it × the cap (early campaign protection)');DYNB.cap=2.5;DYNB.lowLegacy[5]='SMG';
 ok(!dsWpCheck('legacy').length&&!dsWpCheck('persist').length,'the default guns check clean (no gun from a later section, weakest never stronger)');
 DYNB.legacy[0]='Laser';ok(dsWpCheck('legacy').some(e=>/Level 1: Laser is a .* blueprint, a later section/.test(e)),'expecting a gun players cannot have yet is reported');DYNB.legacy[0]='SMG';
 DYNB.lowLegacy[2]='Minigun';ok(dsWpCheck('legacy').some(e=>/weakest gun Minigun is stronger/.test(e)),'a weakest gun stronger than the expected one is reported');DYNB.lowLegacy[2]='Pistol';
 wpExpect=L=>({dps:20,gun:'my build'});const W1=dsWpExpect(4,10,'persist');ok(W1.dps==20&&W1.gun=='my build','the persistent weapon system can report what players have (wpExpect)');delete globalThis.wpExpect;wpExpect=undefined;
 const pv=dsWpPreview();ok(pv.includes('Legacy weapons [this run]')&&pv.includes('1 SMG/Pistol ×')&&pv.includes('Persistent weapons'),'the preview lists the expected and weakest gun of each level and the boss health for both systems');
 const own=P.own.slice(),R={a:'jug',i:2},h0=mbScale(R,{wave:10,level:3,role:'dedicated'}).hp;P.own=WP.map((_,i)=>i);P.cur=7;const h1=mbScale(R,{wave:10,level:3,role:'dedicated'}).hp;P.own=own;ok(h0==h1,'a boss never changes with what a player carries (every gun in hand: same health)')}

// ----- wave 11 after the boss: recovery, no bosses -----
{run('f',1);MBG.on='on';wave=9;nextWave();ok(MBX&&MBX.i==MBA[MBX.a].tiers.length-1,'wave 10 is a dedicated top-tier encounter');zs=[];nq=[];MBX.bz=[];
 const r=play(11);ok(DYNW.kind=='recovery'&&!MBX&&r.L.every(t=>!ZT[t].boss&&!mbIs(t)),'wave 11 is a recovery wave with no mini-boss of any tier ('+r.L.length+' zombies)');MBG.on='off'}

// ----- the tutorial and Game Balance -----
{run('f',1);TUT={};ok(!dsOn(),'never in the tutorial');TUT=null;
 balInit();ok(['Don','Dknpressure','Dkgrecovery','Dc10','Df1','Dl1','Dio','Dim','Dvb','Drranged','Dbr','Dzr0','Dzc2','Dzm19','Dwt','Dwpon','Dwc','Dwlo1','Dwqo25','Dwr','Dwl1','Dwl25','Dwq25','Dwv10','Dwhpc0','Dwdmgc3'].every(k=>BALM[k]),'Game Balance has the switch, kinds, templates, introductions, variety, roles, budget and each type');
 ok(BALM.Don.opt.length==2&&BALM.Dc11.opt.some(o=>o[0]=='recovery'),'switch and wave kinds are choices');
 DYN.on='legacy';S.dev=0;S.bal={Don:'dyn'};balApply();ok(DYN.on=='legacy','outside test mode the switch stays legacy');S.dev=1;balApply();ok(DYN.on=='dyn','in test mode Game Balance turns it on');S.bal={};balApply();S.dev=0;ok(DYN.on=='legacy','and back')}
`, { html });
process.exit(errs.length ? 1 : 0);
