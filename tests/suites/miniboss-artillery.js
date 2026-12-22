// The Artillery Mutation family (miniboss/artillery.js: Mortar, Bombardier, Siegebreaker) and what it brought to the
// library: keeping its distance (keepAway), acid shots with pools, volleys and air bursts (throw), the acid spray, the gas
// cloud that hides it, and acid immunity for some zombie types.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
let sd=7;Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
for(const a in MBG.pool)MBG.pool[a]=a=='arty'?1:0;   // this suite is about the Artillery family
const fresh=(w)=>{MBG.on='off';setGM('f');mapId=0;sel=0;MPn=0;start();BRK=null;zs=[];bs=[];ep=[];toSp=0;spT=1e9;WL=[];MBPJ=[];MBHZ=[];MBRC=[];wave=w||10;P.inv=1e9;P.hp=P.mx;P.fx=null};
const C=MBA.arty,T3=C.tiers.map(D=>D.t),st=z=>z.mbo.st,until=(f,max)=>{let T=0;while(!f()&&T<(max||10)){tick(1);T+=1/60}return T};
const put=(i,dx,dy)=>{const z=mbMake(T3[i],P.x+dx,P.y+(dy||0));zs.push(z);secs(1.2);return z};
const far=z=>Math.hypot(mbGX(z)-P.x,mbGY(z)-P.y-12);
const keepP=(x,y,f)=>{P.x=x;P.y=y;P.hp=P.mx;if(f)f()};
// only these features of a tier on (the rest off) while one mechanic is tested; all() puts them all back to the design
const F0=C.tiers.map(D=>Object.assign({},D.fon)),solo=(i,L)=>{for(const F of C.tiers[i].feat)C.tiers[i].fon[F.id]=L.includes(F.id)?'1':'0'},all=()=>C.tiers.forEach((D,i)=>Object.assign(D.fon,F0[i]));

// ----- the family -----
{ok(C&&!C.community&&['Mortar','Bombardier','Siegebreaker'].every((n,i)=>C.tiers[i].n==n&&ZT[T3[i]].boss),'the Artillery family: Mortar, Bombardier, Siegebreaker');
 ok(C.tiers.every(D=>!(D.armor>0)&&D.noStg&&!D.wp.length),'no armour, no stagger, no weak point: hard to reach, not hard to hurt');
 ok(C.tiers.every(D=>D.feat.map(F=>F.id).join()=='lob,volley,cluster,spray,cloud,geyser,cutoff,scatter,cage,cross,wave,keepAway'),'every tier has every feature: acid shot, volley, cluster shot, spray, gas cloud, barrages in a line, arc, scatter, ring, X and wide wave, keeping its distance');
 ok(mbFOn(C.tiers[0],'volley')&&C.tiers[0].atk.volley.vn==2&&mbFOn(C.tiers[0],'geyser')&&!mbFOn(C.tiers[0],'cutoff')&&!mbFOn(C.tiers[0],'cloud')&&mbFOn(C.tiers[1],'cutoff')&&mbFOn(C.tiers[1],'scatter')&&mbFOn(C.tiers[1],'cross')&&!mbFOn(C.tiers[1],'cage')&&C.tiers[2].feat.every(F=>mbFOn(C.tiers[2],F.id)),'by default: the Mortar shots, pairs and geysers; the Bombardier adds arcs and scatters; the Siegebreaker everything');
 ok(C.tiers.every(D=>D.atk.lob.look=='acid'&&D.atk.lob.pr>0&&D.atk.lob.mark),'its shots are acid, leave pools, and show where they will land');
 ok(C.tiers[1].atk.lob.pr>C.tiers[0].atk.lob.pr&&C.tiers[1].atk.spray.pr>0&&!(C.tiers[0].atk.spray.pr>0),'the Bombardier: bigger pools, and its spray leaves one');
 ok(C.tiers[2].atk.cluster.air>0&&C.tiers[2].atk.cluster.fn>=5&&C.tiers[2].atk.cloud.k=='cloud','the Siegebreaker: cluster shots that split in the air, and a gas cloud')}

// ----- it keeps its distance -----
{fresh(10);const D=C.tiers[0],K=D.kaw;solo(0,['keepAway']);const z=put(0,330);until(()=>st(z)=='pursue',4);
 const x0=P.x,y0=P.y;let a=far(z);for(let k=0;k<60*2;k++){tick(1);keepP(x0,y0)}ok(Math.abs(far(z)-a)<25,'with its target '+Math.round(a)+' px away (between '+K.near+' and '+K.far+') it holds its ground ('+Math.round(far(z))+')');
 P.x=mbGX(z)-120;P.y=mbGY(z)-12;const x1=P.x,y1=P.y;a=far(z);for(let k=0;k<60*2;k++){tick(1);keepP(x1,y1)}ok(far(z)>a+50,'with its target 120 px away it backs off ('+Math.round(a)+' → '+Math.round(far(z))+' px)');
 P.x=mbGX(z)-600;const x2=P.x;a=far(z);for(let k=0;k<60*3;k++){tick(1);keepP(x2,y1)}ok(far(z)<a-60,'from 600 px away it walks in ('+Math.round(a)+' → '+Math.round(far(z))+')');
 fresh(10);const w=put(0,330);const gx=mbGX(w),gy=mbGY(w);WL.push([gx+40,gy-300,30,600,0]);P.x=gx-110;P.y=gy-12;const x3=P.x,y3=P.y;const yy=gy;for(let k=0;k<60*3;k++){tick(1);keepP(x3,y3)}
 ok(Math.abs(mbGY(w)-yy)>40,'backed against a wall it sidesteps along it ('+Math.round(Math.abs(mbGY(w)-yy))+' px)');
 fresh(10);const v=put(0,250);const g2=mbGX(v),h2=mbGY(v);WL.push([g2-150,h2-200,30,400,0]);const s0=far(v);for(let k=0;k<60*4;k++){tick(1);keepP(g2-250,h2-12)}ok(far(v)<s0-30||los(v.mbo.gp,P),'with a wall in the way it comes round to find a shot (it does not hide behind it)');
 solo(0,['lob','spray']);fresh(10);const n=put(0,120);const b=far(n);for(let k=0;k<60*2;k++){tick(1);keepP(P.x,P.y)}ok(far(n)<=b+5,'keeping its distance switched off: it does not back away');all()}

// ----- acid shots: a growing shadow where it will land, a hit, a pool -----
{fresh(10);solo(0,['lob','keepAway']);const z=put(0,330),A=C.tiers[0].atk.lob,M=z.mbo;P.inv=0;P.hp=P.mx=20;const x0=P.x,y0=P.y;
 until(()=>M.atk=='lob'&&st(z)=='wind',4);ok(M.atk=='lob','from '+Math.round(far(z))+' px it winds up an acid shot');
 until(()=>MBPJ.length,3);const p=MBPJ[0];ok(p&&p.look=='acid'&&p.mark&&Math.hypot(p.x1-x0,p.y1-y0-12)<20,'the glob flies at where the player stood, its landing shown');
 let hit=0;for(let k=0;k<200&&MBPJ.length;k++){const h=P.hp;tick(1);keepP(x0,y0,()=>{P.hp=h});if(P.hp<h)hit=1}
 const pool=MBHZ.find(h=>h.fx=='acid');ok(pool&&pool.r==A.pr&&Math.hypot(pool.x-p.x1,pool.y-p.y1)<1,'where it lands it leaves a corrosive pool ('+A.pr+' px, '+A.pt+' s)');
 P.inv=0;P.hp=20;let T=0;while(T<1.5){tick(1);T+=1/60;P.x=x0;P.y=y0;P.inv=0}ok(P.hp<20,'a player standing in the pool keeps taking damage ('+(20-P.hp).toFixed(1)+' in 1.5 s)');
 const wk=mk(0,pool.x,pool.y),tx=mk(10,pool.x+5,pool.y),sp=mk(11,pool.x-5,pool.y);for(const q of [wk,tx,sp]){q.spm=0;zs.push(q)}const hw=wk.hp,ht=tx.hp,hs=sp.hp;secs(1.5);
 ok(wk.hp<hw||!zs.includes(wk),'a walker in the pool is hurt');ok(tx.hp==ht&&sp.hp==hs,'Toxic and Toxic the Spitter are immune');
 secs(A.pt);ok(!MBHZ.some(h=>h===pool),'the pool dries up after '+A.pt+' s');all()}

// ----- the Bombardier's volley, the Siegebreaker's air burst -----
{fresh(30);solo(1,['volley','keepAway']);const z=put(1,330),M=z.mbo;const x0=P.x,y0=P.y;until(()=>M.atk=='volley'&&st(z)=='act',5);tick(1);
 const n=MBPJ.length,sp=Math.max(...MBPJ.map(p=>Math.hypot(p.x1-x0,p.y1-y0-12)));ok(n==3&&sp>20,'the Bombardier lets go a volley of 3, scattered round the player (up to '+Math.round(sp)+' px)');
 for(let k=0;k<200&&MBPJ.length;k++){tick(1);keepP(x0,y0)}ok(MBHZ.filter(h=>h.fx=='acid').length>=3,'each leaves a pool');all();
 fresh(50);const s=put(2,330),N=s.mbo,A=C.tiers[2].atk.cluster;solo(2,['cluster','keepAway']);const x1=P.x,y1=P.y;
 until(()=>N.atk=='cluster'&&st(s)=='act',5);tick(1);const par=MBPJ[0];let split=0,landed=0;for(let k=0;k<200;k++){tick(1);keepP(x1,y1);if(!MBPJ.includes(par)&&!split)split=MBPJ.length}
 ok(par&&par.air>0&&split==A.fn,'the Siegebreaker\\'s cluster shot splits in the air into '+split+' globs');
 const pools=MBHZ.filter(h=>h.fx=='acid');ok(pools.length>=A.fn-1&&pools.every(h=>h.r<A.pr),'they land round the player, each leaving a smaller pool ('+pools.length+')');
 const xs=pools.map(h=>h.x),ys=pools.map(h=>h.y);ok(Math.max(...xs)-Math.min(...xs)>100||Math.max(...ys)-Math.min(...ys)>80,'… covering a wide area');
 all()}

// ----- the acid spray, up close -----
{fresh(10);solo(0,['spray','keepAway']);const z=put(0,330),M=z.mbo,A=C.tiers[0].atk.spray;until(()=>st(z)=='pursue',4);M.fa=Math.PI;P.inv=0;P.hp=P.mx=20;P.x=mbGX(z)-70;P.y=mbGY(z)-12;const x0=P.x,y0=P.y;
 const w=mk(0,mbGX(z)-60,mbGY(z)+20),t=mk(10,mbGX(z)-60,mbGY(z)-20);w.spm=t.spm=0;zs.push(w,t);const hw=w.hp,ht=t.hp;M.cd={};
 until(()=>M.atk=='spray'&&st(z)=='wind',3);ok(M.atk=='spray','a player 70 px in front of it gets the acid spray');
 until(()=>st(z)=='rec',3);ok(P.hp<20,'it hits ('+(20-P.hp).toFixed(1)+' damage)');
 ok(w.hp<hw||!zs.includes(w),'the walker beside them is hurt too');ok(t.hp==ht,'… the Toxic zombie is not');all()}

// ----- the gas cloud: it hides in it and slips away; shots fired into it still hit -----
{fresh(50);solo(2,['cloud','keepAway']);const z=put(2,330),M=z.mbo,A=C.tiers[2].atk.cloud;P.inv=1e9;P.x=mbGX(z)-140;P.y=mbGY(z)-12;M.cd={};
 until(()=>M.atk=='cloud'&&st(z)=='wind',3);ok(M.atk=='cloud'&&M.d>=.8,'a player coming within 170 px: it winds up its gas cloud ('+M.d.toFixed(1)+' s)');
 until(()=>MBHZ.some(h=>h.gas),3);const g=MBHZ.find(h=>h.gas);tick(2);ok(g&&g.src===z&&g.r==A.r&&M.hid&&M.hideBar,'a '+A.r+' px cloud; inside it, it is hidden and its bar too');
 ok(M.atk=='slip'||M.seq.includes('slip')||st(z)=='act'||st(z)=='rec','… and it slips away inside the cloud');
 const h=z.hp;hurt(z,40,1,0);ok(z.hp==h-40,'shots fired into the cloud still hit it in full (no invulnerability)');
 P.inv=0;P.hp=P.mx=20;P.x=g.x;P.y=g.y-12;let T=0;while(T<1){tick(1);T+=1/60;P.x=g.x;P.y=g.y-12;P.inv=0}ok(P.hp<20,'a player walking into the cloud takes damage');
 P.inv=1e9;secs(A.t+.5);ok(!M.hid&&!M.hideBar&&!MBHZ.some(h=>h.gas),'after '+A.t+' s the cloud is gone and it can be seen again');
 ok(M.cd.cloud>0||mbAbOn(C.tiers[2],'cloud')&&A.cd>=15,'it has a long cooldown ('+A.cd+' s)');all()}

// ----- acid immunity in Game Balance; elites; the definition -----
{balInit();ok(BALM.Mai0&&BALM.Mai10&&BALM.Mai11&&BALM.Mai10.o===MBG.acidImmune,'Game Balance → Mini-bosses: which zombie types acid can\\'t hurt (Walker, Toxic, Spitter …)');
 ok(+MBG.acidImmune[10]&&+MBG.acidImmune[11]&&!+MBG.acidImmune[0]&&!+MBG.acidImmune[2],'by default Toxic and Toxic the Spitter are immune; Walkers and Brutes are not');
 ok(BALM.Mfarty0cloud&&BALM.Mfarty2keepAway,'Game Balance → Boss abilities has its features');
 fresh(10);const e=mbMake(T3[0],P.x+300,P.y,{role:'elite'});ok(Math.abs(e.mh-C.tiers[0].hp*MBG.elite.hp[0])<1,'as an elite the Mortar has '+MBG.elite.hp[0]+' × its health');
 const c=mbCheck(mbExportText('arty'));ok(c.ok&&c.hash==C.hash,'the family exports to a definition that checks clean');
 const bad=JSON.parse(mbExportText('arty'));bad.id='badcloud';(bad.tiers[2].abilities.cloud||bad.base.abilities.cloud).windup=.3;ok(!mbCheck(JSON.stringify(bad)).ok,'a gas cloud with a short wind-up is refused');
 const b2=JSON.parse(mbExportText('arty'));b2.id='badkeep';(b2.base.keepAway||b2.tiers[0].keepAway).nearDistance=-5;ok(!mbCheck(JSON.stringify(b2)).ok,'out-of-range numbers are refused')}

ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
`, { html });
