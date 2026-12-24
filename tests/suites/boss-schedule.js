// The mini-boss introduction scheduler (miniboss/schedule.js): all ten by level 15, classes and ranges, fixed levels,
// repeats, validation (an invalid set-up never becomes active), the unlock records (campaign only; replays keep their
// archetype; free play, the Test Room and the override modes never write), elite eligibility, Game Balance and its preview.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
let sd=11;Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const D0=JSON.parse(JSON.stringify(DYNMB)),reset=()=>{for(const k in D0)DYNMB[k]=JSON.parse(JSON.stringify(D0[k]))};
const sim=(C,seed,n)=>{const R={i:{},s:{}},L=[];for(let l=1;l<=(n||15);l++){const c=dsMbChoose(C,R,l,seed);R.s[l]=c.a;const nw=R.i[c.a]==null;if(nw)R.i[c.a]=l;L.push([l,c.a,nw])}return{R,L}};

// ----- the defaults -----
{ok(Object.keys(DYNMB.arch).length==10&&DYNMB.arch.jug.cls=='easy'&&DYNMB.arch.charger.cls=='easy'&&DYNMB.arch.ovl.cls=='vhard'&&DYNMB.arch.bsk.cls=='vhard'&&['crusher','arty','burrow'].every(a=>DYNMB.arch[a].cls=='moderate')&&['brood','harpy','crawler'].every(a=>DYNMB.arch[a].cls=='hard'),'the ten archetypes in the director\\'s classes');
 const ck=dsMbCheck(DYNMB);ok(!ck.err.length&&!ck.warn.length,'the defaults check clean '+JSON.stringify(ck));
 let miss=0,out=0,reps=0,unseenRepeat=0;for(let k=1;k<=300;k++){const{R,L}=sim(DYNMB,k*977);if(Object.keys(R.i).length<10)miss++;const seen=new Set();
  for(const[l,a,nw]of L){if(nw){const[lo,hi]=dsMbRange(DYNMB,a);if(l<lo||l>hi)out++}else{reps++;if(!seen.has(a))unseenRepeat++}seen.add(a)}}
 ok(!miss,'300 sample campaigns: all ten introduced by level 15 every time');ok(!out,'each introduced within its class\\'s levels');
 ok(reps>0&&!unseenRepeat,'occasional repeats ('+(reps/300).toFixed(1)+' a campaign in levels 1-15), only of archetypes already met');
 const a=sim(DYNMB,5).L.map(x=>x[1]).join(),b=sim(DYNMB,5).L.map(x=>x[1]).join(),c=sim(DYNMB,6).L.map(x=>x[1]).join();ok(a==b&&a!=c,'seeded: the same account plans the same; another account differently');
 const{R}=sim(DYNMB,3,20);ok(Object.keys(R.s).length==20&&[16,17,18,19,20].every(l=>R.i[R.s[l]]!=null&&R.i[R.s[l]]<l),'after level 15 every level brings one already met')}

// ----- set-ups: fixed levels, preferred levels, disabled, maps, validation -----
{reset();DYNMB.arch.bsk.fix=3;let ok3=1;for(let k=1;k<40;k++){const{R,L}=sim(DYNMB,k*31);if(L[2][1]!='bsk'||Object.keys(R.i).length<10)ok3=0}ok(ok3&&!dsMbCheck(DYNMB).err.length,'a fixed level: the Berserker always comes on level 3, the rest still by 15');
 DYNMB.arch.ovl.fix=3;ok(dsMbCheck(DYNMB).err.some(e=>/both fixed to level 3/.test(e)),'two archetypes fixed to one level: an error');ok(dsMbCfg()===DYNMB0,'… and the defaults are used instead');reset();
 DYNMB.arch.harpy.hi=18;ok(dsMbCheck(DYNMB).err.some(e=>/after level 15/.test(e)),'a latest level past 15: an error');reset();
 DYNMB.arch.crusher.lo=9;DYNMB.arch.crusher.hi=6;ok(dsMbCheck(DYNMB).err.some(e=>/is after its latest/.test(e)),'earliest after latest: an error');reset();
 for(const a in DYNMB.arch)DYNMB.arch[a].cls='easy';const e=dsMbCheck(DYNMB).err;ok(e.some(x=>/Impossible deadlines/.test(x)),'ten archetypes squeezed into levels 1-4: impossible deadlines');ok(dsMbCfg()===DYNMB0,'not active');reset();
 DYNMB.arch.jug.pref=9;ok(dsMbCheck(DYNMB).warn.some(w=>/preferred level 9/.test(w))&&!dsMbCheck(DYNMB).err.length,'a preferred level outside its range: a warning');reset();
 DYNMB.arch.charger.pref=1;let first=0;for(let k=1;k<=200;k++)if(sim(DYNMB,k*17,1).L[0][1]=='charger')first++;ok(first>120,'a preferred level pulls it there ('+first+' of 200 on level 1)');reset();
 DYNMB.arch.brood.on=0;let any=0,miss=0;for(let k=1;k<=60;k++){const{R,L}=sim(DYNMB,k*13,25);if(L.some(x=>x[1]=='brood'))any++;if(Object.keys(R.i).length<9)miss++}ok(!any&&!miss,'a disabled archetype never comes; the other nine still by 15');ok(dsMbCheck(DYNMB).warn.some(w=>/9 archetypes/.test(w)),'… with a warning');reset();
 DYNMB.arch.jug.notOn=[LORD[0]];let j1=0;for(let k=1;k<=80;k++)if(sim(DYNMB,k*7,1).L[0][1]=='jug')j1++;ok(!j1,'an archetype kept off a map never comes on that level');reset();
 DYNMB.arch.bsk.hpK=2;setGM('c');mapId=LORD[11];DYNV=true;const K=mbScale({a:'bsk',i:2},{wave:10,level:12,role:'dedicated'});DYNMB.arch.bsk.hpK=1;const K0=mbScale({a:'bsk',i:2},{wave:10,level:12,role:'dedicated'});ok(near(K.hp,2*K0.hp,1e-6),'its own campaign health ×');reset()}

// ----- early levels: the Juggernaut easier on level 1 -----
{reset();setGM('c');DYNV=true;const X=DYNMB.arch.jug,R={a:'jug',i:2},K=L=>mbScale(R,{wave:10,level:L,role:'dedicated'}).hp/dsBossK({level:L,wave:10}).hp;
 ok(X.e1==.6&&X.eN==4&&near(dsMbEarly(X,1),.6,1e-9)&&near(dsMbEarly(X,4),1,1e-9)&&dsMbEarly(X,2)>.6&&dsMbEarly(X,2)<1,'the Juggernaut: health × 0.6 on level 1, back to × 1 by level 4');
 const k1=K(1),k4=K(4);ok(near(k1/k4,.6,.01),'… on its encounter (level 1 vs level 4 before the level curves: × '+(k1/k4).toFixed(2)+')');ok(dsMbEarly(DYNMB.arch.bsk,1)==1,'other archetypes unchanged');reset()}

// ----- in the game: records -----
const camp=(L,on)=>{DYN.on=on?'dyn':'legacy';setGM('c');mapId=LORD[L-1];sel=0;MPn=0;MBG.on='on';start();mapId=LORD[L-1];BRK=null;zs=[];nq=[];toSp=0};   // start() puts the campaign's own map back: set it again
const boss10=()=>{wave=9;nextWave();tick(1);const X=MBX;return X};
const killAll=X=>{for(const z of X.bz)z.hp=0;for(let i=0;i<3;i++)tick(1)};
{delete S.ac.mbu;camp(1,1);ok(dsLevel()==1,'campaign level 1 (the first map)');const X=boss10(),a=X&&X.a;ok(a&&(a=='jug'||a=='charger')&&X.i==2,'level 1 wave 10 brings an Easy archetype at its top tier: '+(a&&MBA[a].tiers[2].n));
 ok(S.ac.mbu&&S.ac.mbu.c.s[1]==a&&S.ac.mbu.c.i[a]==null,'the level keeps its archetype; not introduced until defeated');
 camp(1,1);const Y=boss10();ok(Y.a==a,'retrying the level brings the same one');killAll(Y);ok(S.ac.mbu.c.i[a]==1,'defeating it introduces it (level 1)');
 const b=Y.a;camp(2,1);const Z=boss10();ok(Z.a!=null&&S.ac.mbu.c.s[2]==Z.a,'level 2 is given its own ('+MBA[Z.a].n+')');killAll(Z);
 {const r2=S.ac.mbu.c.s[2],keep=JSON.stringify(S.ac.mbu.c);setGM('c');mapId=22;sel=0;start();mapId=22;BRK=null;zs=[];nq=[];toSp=0;const Q=boss10();ok(dsLevel()===2&&dsRecL()===1.5&&Q.a!=null&&S.ac.mbu.c.s[1.5]===Q.a&&S.ac.mbu.c.s[2]===r2&&Q.a!==r2,'Jones Farm, put in between later, is as hard as the School and has a mini-boss of its own on record ('+MBA[Q.a].n+'), the School keeps its');killAll(Q);S.ac.mbu.c=JSON.parse(keep);ok(LORD.length===CORD.length-1&&LORD.indexOf(3)===1&&lvIdx(22)===1&&lvIdx(14)===3,'the maps after it keep their level')}
 camp(1,1);ok(boss10().a==b,'replaying level 1 later brings the same one, nothing new');
 const saved=JSON.stringify(S.ac.mbu.c);DYN.on='legacy';camp(3,0);boss10();ok(JSON.stringify(S.ac.mbu.c)==saved,'legacy spawning never touches the records');
 setGM('f');DYN.on='dyn';mapId=0;start();MBG.on='on';const F=boss10();killAll(F);ok(JSON.stringify(S.ac.mbu.c)==saved,'free play never touches them');
 DYNMB.rec='all';camp(4,1);ok(dsMbKnown('ovl')&&dsMbKnown('bsk'),'override all: every archetype counts as introduced');const W=boss10();killAll(W);ok(JSON.stringify(S.ac.mbu.c)==saved,'… and nothing is saved');
 DYNMB.rec='none';camp(4,1);ok(!dsMbKnown('jug'),'override none: nothing introduced');DYNMB.rec='record';
 TRX={};ok(!dsOn(),'the Test Room never uses V2 nor writes');TRX=null;
 DYNMB.rec='clear';camp(5,1);ok(DYNMB.rec=='record'&&!Object.keys(S.ac.mbu.c.i).length&&!Object.keys(S.ac.mbu.c.s).length,'clear: wiped at the next run, then back to recording')}

// ----- elites: eligibility (used by regular-wave elites) -----
{DYNMB.rec='record';S.ac.mbu.c={i:{jug:1,ovl:11},s:{1:'jug',11:'ovl'}};
 ok(dsMbElite('jug',0,1)&&dsMbElite('jug',0,5),'tier 1 Juggernaut elites right after its introduction');ok(!dsMbElite('jug',1,5)&&dsMbElite('jug',1,6),'tier 2 from level 6');
 ok(!dsMbElite('ovl',1,12)&&dsMbElite('ovl',1,13),'tier 2 also waits two levels after its introduction');ok(!dsMbElite('jug',2,20),'never tier 3');ok(!dsMbElite('harpy',0,20),'never an archetype not introduced');
 DYNMB.arch.jug.on=0;ok(!dsMbElite('jug',0,5),'nor a disabled one');reset();DYNMB.rec='record'}

// ----- old saves and Game Balance -----
{delete S.ac.mbu;let er='';try{camp(2,1);boss10()}catch(e){er=String(e)}ok(!er&&S.ac.mbu&&S.ac.mbu.v==1,'an old save without records starts them '+er);
 balInit();ok(['Dmrec','Dmdl','Dmrep','Dmceasy0','Dmcvhard1','Dmjugon','Dmjugcls','Dmovlfix','Dmbsklo','Dmharpyt2','Dmbroodew','Dmcrawlermax','Dmarthp'.replace('art','arty')].every(k=>BALM[k]),'Game Balance has the schedule and every archetype\\'s introduction and progression');
 ok(BALM.Dmjugcls.opt.length==4&&BALM.Dmrec.opt.length==4,'class and records are choices');
 const t=BALNOTE['Introduction schedule (campaign, Dynamic Spawning V2)']();ok(/Sample 1: 1 /.test(t)&&/Your campaign records/.test(t),'the preview shows sample schedules and the records');
 DYNMB.arch.harpy.hi=19;ok(/NOT ACTIVE/.test(BALNOTE['Introduction schedule (campaign, Dynamic Spawning V2)']()),'… and says when a set-up is not active');reset()}
`, { html });
process.exit(errs.length ? 1 : 0);
