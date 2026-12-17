// Mini-boss features (switchable groups of abilities, rules and passive mechanics; Game Balance → Boss abilities) and the
// Juggernaut family's additions from the director's playtest: kinetic retaliation, armour overheating, relentless
// pursuit, the defensive stance, guard bounce, throwing ordinary zombies and rage when the neck pops.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
let sd=7;Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
for(const a in MBG.pool)MBG.pool[a]=a=='jug'?1:0;
const fresh=(w)=>{MBG.on='off';setGM('f');mapId=0;sel=0;MPn=0;start();BRK=null;zs=[];bs=[];ep=[];toSp=0;spT=1e9;WL=[];MBPJ=[];MBHZ=[];MBRC=[];wave=w||10;P.inv=1e9;P.hp=P.mx;P.fx=null};
const J=MBA.jug,T3=J.tiers.map(D=>D.t),st=z=>z.mbo.st,until=(f,max)=>{let T=0;while(!f()&&T<(max||10)){tick(1);T+=1/60}return T};
const put=(i,dx,dy)=>{const z=mbMake(T3[i],P.x+dx,P.y+(dy||0));zs.push(z);z.spm=0;secs(1.2);return z};
// a shot from in front of it (MBHIT: what a bullet tells the boss), d raw damage
const shoot=(z,d)=>{const M=z.mbo,fx=Math.cos(M.fa),fy=Math.sin(M.fa);MBHIT={ox:z.x+fx*60,oy:z.y+fy*60,x:z.x+fx*30,y:z.y+fy*30,vx:-fx*480,vy:-fy*480};hurt(z,d,-fx,-fy);MBHIT=null};
const all=(D,v)=>{for(const F of D.feat)D.fon[F.id]=v};
const save=()=>J.tiers.map(D=>Object.assign({},D.fon)),restore=S0=>J.tiers.forEach((D,i)=>Object.assign(D.fon,S0[i]));
const S0=save();

// ----- features: the same list on every tier of a family; on or off per tier; Game Balance has a row for each -----
{const want={jug:['smash','sweep','guard','bounce','quake','kinetic','stance','overheat','pursuit','rage','toss'],crusher:['slam','swat','rock','aftershock','cracks'],charger:['charge','chain','rage','zigzag','curve','swipe'],arty:['lob','volley','cluster','spray','cloud','keepAway']};
 for(const a in want){const A=MBA[a];ok(A.tiers.every(D=>D.feat.map(F=>F.id).join()==want[a].join()),A.n+' family: every tier has every feature ('+want[a].join(', ')+')')}
 ok(['sweep','quake'].every(k=>!mbFOn(J.tiers[0],k))&&!mbFOn(J.tiers[1],'quake')&&J.tiers[2].feat.every(F=>mbFOn(J.tiers[2],F.id)),'by default the Juggernaut has no sweep or stand-up shockwave and the Behemoth no shockwave (the design); the Titan has everything');
 ok(['kinetic','stance','overheat','pursuit','bounce','rage','toss'].every(k=>J.tiers.every(D=>mbFOn(D,k))),'the new features are on for all three tiers');
 balInit();let n=0,miss=[];for(const a in MBA){if(MBA[a].community)continue;MBA[a].tiers.forEach((D,i)=>D.feat.forEach(F=>{const e=BALM['Mf'+a+i+F.id];if(e&&e.g=='mba'&&e.opt&&e.o===D.fon)n++;else miss.push(a+i+F.id)}))}
 ok(!miss.length&&n==Object.keys(MBA).filter(a=>!MBA[a].community).reduce((t,a)=>t+MBA[a].tiers.reduce((u,D)=>u+D.feat.length,0),0)&&n>=3*(11+5+6+6),'Game Balance → Boss abilities: an On/Off row for each feature of each tier ('+n+' rows)'+(miss.length?' missing: '+miss.join(','):''));
 ok(BALG.some(g=>g[0]=='mba'),'… on its own tab');
 ok(BALM.Mjug0pursuitmax&&BALM.Mjug0kineticfull&&BALM.Mjug0overheatak&&BALM.Mjug0bouncep&&BALM.Mjug0abtossgrab&&BALM.Mjug0abreleaseec,'their numbers are on the Mini-bosses tab');
 // switching one off: the smash is never used; a sequence skips what is off
 fresh(10);const z=put(0,70);z.mbo.fa=Math.PI;J.tiers[0].fon.smash='0';until(()=>z.mbo.atk!='smash',4);let sm=0;for(let k=0;k<60*5;k++){tick(1);if(z.mbo.atk=='smash')sm++}
 ok(sm==0,'smash switched off: a player at its feet for 5 s is never smashed');J.tiers[0].fon.smash='1';
 let sw=0;for(let k=0;k<60*5;k++){tick(1);if(z.mbo.atk=='smash')sw++}ok(sw>0,'… switched on again: it smashes');
 ok(!mbAttack(z,'quake')&&mbAbOn(J.tiers[0],'smash'),'an ability that is off can\\'t be started at all (the Juggernaut\\'s stand-up shockwave)');
 const C=MBA.crusher.tiers[2];C.fon.aftershock='0';fresh(50);const c=mbMake(C.t,P.x+200,P.y);zs.push(c);secs(1.2);const seq=[];let last='';for(let k=0;k<60*8&&seq.length<3;k++){tick(1);if(c.mbo.st=='act'&&c.mbo.atk!=last){last=c.mbo.atk;seq.push(last)}}
 ok(seq[0]=='slam'&&seq[1]=='cracks','Cataclysm with its second slam off: slam, then straight to the cracked ground ('+seq.join(', ')+')');C.fon.aftershock='1'}

// ----- kinetic retaliation: its armour stores what it stops; full, it bursts forward -----
{fresh(10);const z=put(0,250),M=z.mbo,D=J.tiers[0],K=D.kin,A=D.atk.release;J.tiers[0].fon.stance='0';J.tiers[0].fon.toss='0';
 ok(K&&A.k=='shockwave'&&A.arc<=90&&A.ec==1,'the release is a forward burst (a shockwave of '+A.arc+' degrees) that spends all its energy');
 const e0=M.en||0;shoot(z,10);ok(Math.abs((M.en||0)-e0-10*D.armor*K.gain)<.01,'10 damage on its armour stores '+((M.en||0)-e0).toFixed(1)+' energy (what the armour stopped)');
 M.en=K.full-1;M.cd={};P.x=mbGX(z)-200;P.y=mbGY(z)-12;M.fa=Math.PI;until(()=>st(z)=='wind',2);ok(st(z)!='wind'||M.atk!='release','… not quite full: no release');
 M.en=K.full;M.cd={};mbGo(z,'pursue');until(()=>st(z)=='wind',2);ok(M.atk=='release','full: it releases at a player 200 px away');
 P.inv=0;P.hp=P.mx=20;const x0=P.x,y0=P.y;until(()=>st(z)=='rec',3);for(let k=0;k<60;k++){tick(1);P.x=x0;P.y=y0}ok(P.hp<20&&(M.en||0)<1,'the burst hits them, and its energy is spent');
 fresh(10);const b=put(0,250);b.mbo.fa=0;P.x=mbGX(b)-200;P.y=mbGY(b)-12;P.inv=0;P.hp=P.mx=20;mbForce(b,'use:release');const xb=P.x,yb=P.y;for(let k=0;k<150;k++){tick(1);P.x=xb;P.y=yb}
 ok(P.hp==20,'a player behind it is not hit (it is a forward burst)');restore(S0)}

// ----- armour overheating: after a release its armour opens for a while -----
{fresh(10);const z=put(0,300),M=z.mbo,D=J.tiers[0],H0=D.heat;M.fa=0;
 let h=z.hp;hurt(z,100,1,0);const closed=h-z.hp;mbForce(z,'use:release');until(()=>st(z)=='rec',3);
 ok(M.vt>0&&Math.abs(mbArmor(M)-D.armor*H0.ak)<.001,'after the release its armour drops to '+Math.round(D.armor*H0.ak*100)+'% for '+H0.t+' s (from '+Math.round(D.armor*100)+'%)');
 mbGo(z,'pursue');h=z.hp;hurt(z,100,1,0);const open=h-z.hp;ok(open>closed*3,'the same shot does '+open.toFixed(0)+' damage instead of '+closed.toFixed(0));
 secs(H0.t+.2);ok(!(M.vt>0)&&mbArmor(M)==D.armor,'… then it closes again');
 D.fon.overheat='0';mbForce(z,'use:release');until(()=>st(z)=='rec',3);ok(!(M.vt>0),'switched off: its armour stays shut');restore(S0)}

// ----- relentless pursuit: faster the further away its target stays; never a run -----
{fresh(10);const z=mbMake(T3[0],P.x+700,P.y);zs.push(z);secs(1.2);const M=z.mbo,C=J.tiers[0].chase;J.tiers[0].fon.toss='0';
 const keep=n=>{for(let k=0;k<n;k++){P.x=mbGX(z)-700;P.y=mbGY(z)-12;tick(1)}},sp=()=>{const x=z.x;keep(6);return Math.abs(z.x-x)/(6/60)};let v0=sp();keep(Math.round((C.ramp+.5)*60));let v1=sp();
 ok(M.ck>C.max-.05&&v1>v0*1.25,'with its target 700 px away it builds up to × '+M.ck.toFixed(2)+' ('+Math.round(v0)+' → '+Math.round(v1)+' px a second)');
 ok(v1<150,'… still slower than a survivor walks ('+Math.round(v1)+' px a second)');
 P.x=mbGX(z)-120;P.y=mbGY(z)-12;secs(C.ramp*.6);ok(M.ck<1.15,'close again: it slows back down (× '+M.ck.toFixed(2)+')');
 J.tiers[0].fon.pursuit='0';P.x=mbGX(z)-700;secs(C.ramp+.5);ok(M.ck==1,'switched off: no speed-up');restore(S0)}

// ----- the defensive stance: it plants its feet, front fire barely hurts and charges it; then it releases -----
{fresh(10);const z=put(0,250),M=z.mbo,D=J.tiers[0],B=D.atk.brace;J.tiers[0].fon.toss='0';M.fa=Math.PI;P.x=mbGX(z)-250;P.y=mbGY(z)-12;M.en=D.kin.full*.5;M.cd={};
 for(let k=0;k<4;k++)shoot(z,10);tick(1);ok(M.atk=='brace'&&M.grd&&M.grd.br,'shot hard from the front with some energy stored, it braces');
 const x=z.x;tick(30);ok(Math.abs(z.x-x)<1,'… and does not move');
 let h=z.hp,e=M.en;shoot(z,20);const dB=h-z.hp,eB=M.en-e;ok(dB<20*(1-D.armor)*B.dmgK+.01&&eB>20*D.armor*B.chg*.9,'front shots do '+dB.toFixed(2)+' damage and store '+eB.toFixed(1)+' energy ('+B.chg+'× faster)');
 M.stg=1e4;tick(2);ok(st(z)!='stagger','… it can\\'t be knocked down while bracing');M.stg=0;
 until(()=>M.atk=='release',4);ok(M.atk=='release','then it releases');restore(S0)}

// ----- guard bounce: shots on its raised guard can ricochet back at the shooter -----
{fresh(10);const z=put(0,250),M=z.mbo,D=J.tiers[0];J.tiers[0].fon.toss='0';M.fa=Math.PI;P.x=mbGX(z)-200;P.y=mbGY(z)-12;P.inv=0;P.hp=P.mx=20;
 mbForce(z,'use:guard');tick(1);const b0=MBST.bounce;for(let k=0;k<40;k++){const M2=z.mbo;MBHIT={ox:mbGX(z)-80,oy:z.y,x:mbGX(z)-40,y:z.y-10,vx:480,vy:0};hurt(z,2,1,0);MBHIT=null}
 const n=MBST.bounce-b0;ok(n>=6&&n<=20,'40 bullets on its guard: '+n+' ricochet (share '+D.bnc.p+')');
 const x0=P.x,y0=P.y;let T=0;while(P.hp==20&&T<2){tick(1);T+=1/60;P.x=x0;P.y=y0}ok(P.hp<20,'a ricochet hits the shooter');
 MBRC=[];z.mbo.grd=null;const b1=MBST.bounce;for(let k=0;k<20;k++){MBHIT={ox:mbGX(z)-80,oy:z.y,x:mbGX(z)-40,y:z.y-10,vx:480,vy:0};hurt(z,2,1,0);MBHIT=null}ok(MBST.bounce==b1,'none when its guard is down');
 D.fon.bounce='0';mbForce(z,'use:guard');tick(1);for(let k=0;k<20;k++){MBHIT={ox:mbGX(z)-80,oy:z.y,x:mbGX(z)-40,y:z.y-10,vx:480,vy:0};hurt(z,2,1,0);MBHIT=null}ok(MBST.bounce==b1,'switched off: none at all');restore(S0)}

// ----- it throws an ordinary zombie standing next to it at a player who keeps away -----
{fresh(10);const z=put(0,450),M=z.mbo,D=J.tiers[0],A=D.atk.toss;M.fa=Math.PI;P.inv=0;P.hp=P.mx=20;const x0=P.x,y0=P.y;J.tiers[0].fon.pursuit='0';
 ok(!MBAB.throw.can(z,M,A),'no ordinary zombie within '+A.grab+' px: it has nothing to throw');
 const w=mk(0,mbGX(z)+30,mbGY(z));zs.push(w);const hp0=w.hp;M.cd={};until(()=>M.atk=='toss'&&st(z)=='act',4);ok(M.atk=='toss','with one beside it and its target '+Math.round(Math.hypot(mbGX(z)-P.x,mbGY(z)-P.y))+' px away, it grabs it');
 tick(2);ok(w.mbt&&w.alt>4&&w.spm===0,'the zombie is in the air, not walking');
 let hit=0;for(let k=0;k<200&&w.mbt;k++){const h=P.hp;tick(1);P.x=x0;P.y=y0;if(P.hp<h)hit=1}
 ok(!w.mbt&&zs.includes(w)&&w.hp>0&&w.alt==0&&Math.hypot(w.x-x0,w.y-y0)<70,'it lands alive next to the player ('+Math.round(Math.hypot(w.x-x0,w.y-y0))+' px away)');
 ok(hit,'… hitting them');ok(w.spm!==0,'… and walks again');
 const r=mk(9,mbGX(z)+20,mbGY(z));zs.push(r);ok(mbGrabZ(z,A)!==r,'it never grabs a shooter, a boss or a survivor');
 D.fon.toss='0';const w2=mk(0,mbGX(z)+20,mbGY(z));zs.push(w2);M.cd={};let t=0;for(let k=0;k<60*4;k++){tick(1);if(M.atk=='toss')t++}ok(!t,'switched off: it never throws');restore(S0)}

// ----- rage when the neck pops -----
{fresh(10);const z=put(0,300),M=z.mbo;J.tiers[0].fon.toss='0';P.x=mbGX(z)-300;mbGo(z,'stagger');const w=J.tiers[0].wp[0];mbWpPop(z,w,0);until(()=>st(z)=='pursue'||M.atk=='roar',8);until(()=>mbFxHas(z,'rage'),4);
 ok(mbFxHas(z,'rage'),'popping its neck sends it into a rage (faster, a red ring)');
 J.tiers[0].fon.rage='0';fresh(10);const y=put(0,300);P.x=mbGX(y)-300;mbGo(y,'stagger');mbWpPop(y,w,0);secs(8);ok(!mbFxHas(y,'rage'),'switched off: no rage');restore(S0)}

// ----- the definition format: features are checked like everything else -----
{const d=JSON.parse(mbExportText('jug'));ok(mbCheck(d).ok&&mbCheck(d).hash==J.hash,'the family exports and checks clean with its features');
 const bad=(f,why)=>{const x=JSON.parse(JSON.stringify(d));f(x);const c=mbCheck(x);ok(!c.ok,why+(c.ok?'':' ('+c.errors[0].slice(0,80)+')'))};
 bad(x=>x.base.features.push({id:'mystery',name:'Mystery',abilities:['fireball']}),'a feature naming an ability the boss lacks is refused');
 bad(x=>x.base.features.push({id:'mystery',name:'Mystery',passive:'flight'}),'… a passive the game lacks is refused');
 bad(x=>x.base.features.push({id:'smash',name:'Again',abilities:['smash']}),'… two features with one id are refused');
 bad(x=>{x.tiers[0].featuresOff=['nothing']},'… switching off a feature that does not exist is refused');
 bad(x=>x.base.features.push({id:'empty',name:'Empty'}),'… a feature with nothing in it is refused');
 bad(x=>{x.tiers[0].kinetic.full=-5},'… out-of-range passive numbers are refused');
 J.tiers[0].fon.pursuit='0';const e=mbCheck(mbExportText('jug'));ok(e.ok&&e.tiers[0].fon.pursuit=='0'&&e.tiers[1].fon.pursuit=='1','a feature switched off is kept in an exported definition');restore(S0)}

// ----- preparing for the spawning overhaul: one scaling function with a context, roles, stable keys -----
{fresh(10);const R={a:'jug',i:0},D=J.tiers[0];const d=mbScale(R,{wave:10});
 ok(Math.abs(d.hp-D.hp)<.01&&d.dmg==1&&d.ctx.role=='dedicated'&&d.ctx.level==0&&d.ctx.mode=='f','free play, wave 10, 1 player: health and damage exactly as before ('+Math.round(d.hp)+')');
 const e=mbScale(R,{wave:10,role:'elite'});ok(Math.abs(e.hp-D.hp*MBG.elite.hp[0])<.01&&e.ctx.role=='elite','as an elite, tier 1 has '+MBG.elite.hp[0]+' × the health ('+Math.round(e.hp)+')');
 const e5=mbScale({a:'jug',i:2},{wave:50,role:'elite'});ok(Math.abs(e5.hp-J.tiers[2].hp*MBG.elite.hp[2])<.01,'tier 3 as an elite: '+MBG.elite.hp[2]+' ×');
 const l0=MBG.lvl.hp,d0=MBG.lvl.dmg;MBG.lvl.hp=.1;MBG.lvl.dmg=.05;const c=mbScale(R,{wave:10,level:11});ok(Math.abs(c.hp-D.hp*2)<.01&&Math.abs(c.dmg-1.5)<1e-9&&c.ctx.level==11,'campaign scaling: level 11 with +10% health and +5% damage a level = × 2 health, × 1.5 damage');MBG.lvl.hp=l0;MBG.lvl.dmg=d0;
 ok(mbScale(R,{wave:10,level:20}).hp==d.hp,'… with the campaign shares at 0 (the default), the level changes nothing');

 const z=put(0,200);ok(z.mbo.key=='jug:1'&&z.mbo.dk==1&&z.mbo.role=='dedicated','a boss knows its key (jug:1), damage scale and role');
 const k=mbFromKey('charger:3');ok(k&&k.a=='charger'&&k.i==2&&k.D===MBA.charger.tiers[2]&&!mbFromKey('jug:9')&&!mbFromKey('nope:1')&&!mbFromKey(''),'keys turn back into a family and tier; unknown ones give nothing');
 P.inv=0;P.hp=P.mx=20;z.mbo.dk=2;mbHitP(z,P,2);ok(20-P.hp==4||20-P.hp==arm(4),'a boss with damage × 2 does double damage ('+(20-P.hp)+')');
 P.inv=0;P.hp=20;mbThrow(z.x,z.y,P.x,P.y,.2,{r:40,dmg:2,zd:0,big:1,fn:0,q:P,src:z});secs(.4);ok(20-P.hp==4||20-P.hp==arm(4),'… its thrown things too');
 ok(MBF.maxTiers>=5,'a family may have up to '+MBF.maxTiers+' tiers (room for more later)');
 // the Test Room: a tier as an elite, alone or with a whole regular wave
 S.dev=1;trStart();zs=[];trmbDo('reset');trmbDo('var','jug:0');trmbDo('n',1);trmbDo('w',10);trmbDo('role');trmbKeys({key:'m',shiftKey:false});const el=zs.find(q=>q.mbo);
 ok(el&&el.mbo.role=='elite'&&Math.abs(el.mh-J.tiers[0].hp*MBG.elite.hp[0])<1,'Test Room: "as ELITE" spawns the tier as an elite ('+Math.round(el.mh)+' health)');
 trmbDo('reset');zs=[];trmbDo('fw');trmbKeys({key:'m',shiftKey:false});ok(TRMB.left==zWaveCount(10)&&MBX&&!MBX.E.rein,'with FULL WAVE it comes with a whole regular wave 10 ('+TRMB.left+' zombies), not a boss-wave horde');
 trmbDo('fw');trmbDo('role');trmbDo('reset');trEnd()}

ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
`, { html });
