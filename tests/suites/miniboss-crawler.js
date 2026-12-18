// The Wall Crawler family (miniboss/wallcrawler.js: Stalker, Ravager, Nightmare) and what it brought to the library:
// wall crawling (a tier's "climb" section), the pounce, four limb sacs that drop it off its wall, the conditions "clinging"
// and "clingSeconds", and uneven wind-ups.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
let sd=7;Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
for(const a in MBG.pool)MBG.pool[a]=a=='crawler'?1:0;   // this suite is about the Wall Crawler family
const fresh=(w)=>{MBG.on='off';setGM('f');mapId=0;sel=0;MPn=0;start();BRK=null;zs=[];bs=[];ep=[];toSp=0;spT=1e9;WL=[];MBPJ=[];MBHZ=[];MBRC=[];wave=w||10;P.inv=1e9;P.hp=P.mx;P.fx=null};
const C=MBA.crawler,T3=C.tiers.map(D=>D.t),st=z=>z.mbo.st,until=(f,max)=>{let T=0;while(!f()&&T<(max||10)){tick(1);T+=1/60}return T};
const F0=C.tiers.map(D=>Object.assign({},D.fon)),solo=(i,L)=>{for(const F of C.tiers[i].feat)C.tiers[i].fon[F.id]=L.includes(F.id)?'1':'0'},all=()=>C.tiers.forEach((D,i)=>Object.assign(D.fon,F0[i]));
const hold=(x,y)=>{P.x=x;P.y=y;P.hp=P.mx};
// a wall 40 px wide and 400 px tall, 150 px right of the player; the boss starts beyond it
const setup=(i,w)=>{fresh(w);WL.push([P.x+150,P.y-200,40,400,0]);const z=mbMake(T3[i],P.x+260,P.y+60);zs.push(z);return z};

// ----- the family -----
{ok(C&&!C.community&&['Stalker','Ravager','Nightmare'].every((n,i)=>C.tiers[i].n==n&&ZT[T3[i]].boss),'the Wall Crawler family: Stalker, Ravager, Nightmare');
 ok(C.tiers.every(D=>D.clm&&D.wp.length==1&&D.wp[0].lay=='limbs'&&D.wp[0].n==4&&D.wp[0].in.join()=='wall'&&D.wp[0].fall>0),'every tier climbs walls and has four limb sacs, open while it clings, that drop it when all are popped');
 ok(C.tiers[0].wp[0].r>C.tiers[1].wp[0].r&&C.tiers[1].wp[0].r>C.tiers[2].wp[0].r&&C.tiers[0].wp[0].hp<C.tiers[1].wp[0].hp&&C.tiers[1].wp[0].hp<C.tiers[2].wp[0].hp,'sacs get smaller and tougher tier by tier ('+C.tiers.map(D=>D.wp[0].r+' px / '+D.wp[0].hp).join(', ')+')');
 ok(!(C.tiers[0].wp[0].armor>0)&&C.tiers[2].wp[0].armor>0,'the Nightmare\\'s sacs are partly armoured');
 ok(C.tiers[0].atk.pounce.rec>C.tiers[2].atk.pounce.rec&&C.tiers[0].wp[0].fall>C.tiers[2].wp[0].fall,'the Stalker\\'s windows are longer than the Nightmare\\'s');
 ok(!mbFOn(C.tiers[0],'spit')&&mbFOn(C.tiers[1],'spit')&&mbFOn(C.tiers[1],'streak')&&!mbFOn(C.tiers[1],'double')&&C.tiers[2].feat.every(F=>mbFOn(C.tiers[2],F.id)),'by default: the Ravager adds acid from the wall, the Nightmare double pounces and acid barrages');
 ok(C.tiers[2].atk.pounce.wj>0&&C.tiers[2].atk.pounce2.lead>0,'the Nightmare\\'s pounces come at uneven times and aim where you are going')}

// ----- it climbs a wall near it and moves along it toward its target -----
{const z=setup(0);solo(0,['climb']);const M=z.mbo,w=WL[0];const x0=P.x,y0=P.y;until(()=>M.wall,6);hold(x0,y0);
 ok(M.wall===w,'it walks to the wall near it and climbs on');tick(30);
 ok(M.lift>0&&mbRectD(w,mbGX(z),mbGY(z))<z.mbo.D.r+8,'it clings to the wall\\'s edge, drawn up on it');
 const s0=mbPerimS(w,x0,y0+12),p=mbPerim(w,s0);for(let k=0;k<60*3;k++){tick(1);hold(x0,y0)}ok(Math.hypot(mbGX(z)-(p.x+p.nx*(M.D.r+2)),mbGY(z)-(p.y+p.ny*(M.D.r+2)))<20,'it crawls along it to the point nearest its target');
 P.x=x0;P.y=y0+300;const yA=mbGY(z);let T=0;while(T<.5){tick(1);T+=1/60;P.y=y0+300}const vFull=Math.abs(mbGY(z)-yA)/.5;ok(vFull>M.D.sp*1.2,'along the wall it is faster than on foot ('+Math.round(vFull)+' px a second)');
 mbWpPop(z,M.D.wp[0],0);hold(x0,y0-300);const yB=mbGY(z);T=0;while(T<.5){tick(1);T+=1/60;P.y=y0-300}const vLost=Math.abs(mbGY(z)-yB)/.5;ok(vLost<vFull*.85&&M.wall,'a popped sac: that limb loses its grip and it crawls slower ('+Math.round(vLost)+' px a second), still on the wall');all()}

// ----- its sacs: one at each limb, open while it clings, hit from any side; all four popped and it falls -----
{const z=setup(0);solo(0,['climb']);const M=z.mbo,W=M.D.wp[0];until(()=>M.wall,6);tick(10);
 ok(mbWpOpen(M,W)&&M.wp.sacs.s.length==4,'clinging to its wall: its four sacs are open');
 const pos=[0,1,2,3].map(k=>mbWpPos(z,W,k));ok(new Set(pos.map(p=>Math.round(p.x)+','+Math.round(p.y))).size==4&&pos.some(p=>p.x<z.x)&&pos.some(p=>p.x>z.x),'one at each gripping limb, on both sides of its body');
 const p=pos[1];MBHIT={ox:p.x+80,oy:p.y,x:p.x+40,y:p.y,vx:-480,vy:0};const h0=M.wp.sacs.s[1].hp;hurt(z,10,-1,0);MBHIT=null;ok(M.wp.sacs.s[1].hp<h0,'a shot from its far side still hits a sac');
 const h=z.hp;for(let k=3;k>=1;k--)mbWpPop(z,W,k);ok(M.wall&&st(z)!='stun','three sacs popped: it still hangs on');
 mbWpPop(z,W,0);ok(!M.wall&&st(z)=='stun'&&Math.abs(M.d-W.fall)<.01,'the fourth: it falls off its wall, stunned for '+W.fall+' s');
 ok(mbArmor(M)==0,'… its armour is off while it is down');ok(!mbWpOpen(M,W),'… its sacs are gone');
 until(()=>M.wall,W.fall+M.D.clm.re+6);ok(M.wall&&M.wp.sacs.s.length==4,'when it climbs on again its sacs have grown back');all()}

// ----- with no wall near, it fights on the ground -----
{fresh(10);const z=mbMake(T3[0],P.x+260,P.y);zs.push(z);const M=z.mbo;let walled=0,atk=new Set();for(let k=0;k<60*12;k++){tick(1);hold(P.x,P.y);if(M.wall)walled=1;if(M.atk)atk.add(M.atk)}
 ok(!walled&&atk.size>=2,'no wall near: it never climbs, and still attacks ('+[...atk].join(', ')+')')}

// ----- the pounce: it aims where the player stands; it hits; it lets go of its wall; then a weak moment -----
{const z=setup(0);solo(0,['climb','pounce']);const M=z.mbo,A=C.tiers[0].atk.pounce;const x0=P.x-120,y0=P.y;hold(x0,y0);P.inv=0;
 until(()=>M.atk=='pounce'&&st(z)=='wind',8);ok(M.atk=='pounce'&&M.wall,'from its wall it winds up a pounce');tick(Math.round(M.d*60*.8));ok(M.pj&&Math.hypot(M.pj.x1-x0,M.pj.y1-y0-12)<12,'… its landing spot is where the player stands');
 P.hp=P.mx=20;until(()=>st(z)=='rec',3);for(let k=0;k<2;k++){tick(1);P.x=x0;P.y=y0}ok(!M.wall&&P.hp<20,'it lets go of the wall and lands on the player ('+(20-P.hp)+' damage)');
 ok(mbArmor(M)==0&&Math.abs(M.d-A.rec)<.05,'then it recovers for '+A.rec+' s with no armour: its weak moment');P.inv=1e9;all()}

// ----- a player who walks under its wall gets dropped on -----
{const z=setup(0);solo(0,['climb','drop']);const M=z.mbo;until(()=>M.wall,6);until(()=>(MBCLK-M.wallT)>.7,2);const p=mbPerim(M.wall,M.ws);hold(p.x-90,p.y-12);
 until(()=>M.atk=='drop'&&st(z)=='wind',3);ok(M.atk=='drop','a player 90 px from its wall: it drops on them');all()}

// ----- it does not hide behind its wall: out of sight for a moment, it lets go and comes round -----
{fresh(10);WL.push([P.x+150,P.y-600,40,1200,0]);const z=mbMake(T3[0],P.x+260,P.y+60);zs.push(z);solo(0,['climb']);const M=z.mbo,w=WL[0];until(()=>M.wall,6);const y0=mbGY(z)-12;const xs=mbGX(z);let let_go=0;for(let k=0;k<60*4;k++){tick(1);P.x=(xs<w[0]?w[0]+w[2]+120:w[0]-120);P.y=y0;if(!M.wall)let_go=1}
 ok(let_go,'with its wall between it and its target, it lets go (it never hides there for long)');all()}

// ----- the Ravager spits acid from its wall; the Nightmare's double pounce -----
{const z=setup(1,30);solo(1,['climb','spit']);const M=z.mbo;until(()=>M.wall,6);hold(P.x-200,P.y);until(()=>M.atk=='spit',5);ok(M.atk=='spit'&&M.wall,'the Ravager spits acid from its wall');all();
 fresh(50);const n=mbMake(T3[2],P.x+260,P.y);zs.push(n);solo(2,['double','pounce']);const N=n.mbo,seq=[];let last='';for(let k=0;k<60*8&&seq.length<2;k++){tick(1);hold(P.x,P.y);if(st(n)=='act'&&N.atk!=last){last=N.atk;seq.push(N.atk)}}
 ok(seq.join()=='pounce,pounce2','the Nightmare pounces twice in a row ('+seq.join(', ')+')');all();
 const W=[];for(let k=0;k<12;k++){mbAttack(n,'pounce');W.push(+n.mbo.d.toFixed(3));mbGo(n,'pursue')}ok(new Set(W).size>6&&Math.max(...W)-Math.min(...W)>.2,'… its wind-ups vary ('+Math.min(...W).toFixed(2)+' to '+Math.max(...W).toFixed(2)+' s)')}

// ----- no landing mark in the game: only the Test Room shows where it will land -----
{const z=setup(0);solo(0,['climb','pounce']);const M=z.mbo;hold(P.x-120,P.y);until(()=>M.atk=='pounce'&&st(z)=='wind'&&M.pj,8);const A=M.D.atk.pounce;
 let n=0;const f0=mbBlobPath;mbBlobPath=function(){n++;return f0.apply(this,arguments)};
 const t0=MBG.tele;MBG.tele='off';MBKD.pounce(z,M,A,'wind',.9);const nGame=n+(M.pj?0:100);n=0;MBG.tele='on';MBKD.pounce(z,M,A,'wind',.9);const nTest=n;MBG.tele=t0;mbBlobPath=f0;
 ok(nGame==0&&nTest>0,'its pounce shows no landing shadow in the game (the Test Room still outlines it) '+nGame+'/'+nTest);all()}

// ----- faster than before, and it gets the jump on you -----
{ok(C.tiers.every((D,i)=>D.sp>=[100,108,116][i])&&C.tiers.every(D=>D.clm.k>=1.7&&D.atk.pounce.spd>=650&&D.atk.pounce.wind<=.75),'faster: walking '+C.tiers.map(D=>D.sp).join(' / ')+' px a second, along walls × '+C.tiers[0].clm.k+', pounces '+C.tiers[0].atk.pounce.spd+' px a second');
 const run=(away)=>{fresh(10);const z=mbMake(T3[0],P.x+400,P.y);zs.push(z);solo(0,['ambush']);tick(60);const x0=mbGX(z);for(let k=0;k<30;k++){P.a=away?Math.PI:0;tick(1);P.x=P.x;P.hp=P.mx}return Math.abs(mbGX(z)-x0)/.5};
 const vSeen=run(0),vAway=run(1);ok(vAway>vSeen*1.3,'on the ground it darts in when you look away ('+Math.round(vAway)+' px a second) and holds back while you aim at it ('+Math.round(vSeen)+')');all();
 fresh(10);const z=mbMake(T3[0],P.x+260,P.y);zs.push(z);solo(0,['pounce','ambush']);const M=z.mbo;tick(60);P.a=Math.PI;let used='';for(let k=0;k<60*4&&!used;k++){P.a=Math.PI;tick(1);hold(P.x,P.y);if(M.atk=='pounce'&&st(z)=='wind')used=M.rule||'pounce'}
 const R=M.D.ai.find(r=>r.id=='ambush');ok(used&&mbCtx(z,M).lk*180/Math.PI>70&&R,'with your back turned, it pounces');all();
 fresh(10);const y=mbMake(T3[0],P.x+260,P.y);zs.push(y);const c=mbCtx(y,y.mbo);P.a=Math.atan2(mbGY(y)-P.y,mbGX(y)-P.x);ok(mbCtx(y,y.mbo).lk<.05,'"targetAimDegrees": 0 when the player aims right at it');P.rl=1;ok(MBCOND.trl.test(y,y.mbo,mbCtx(y,y.mbo),true),'"targetReloading" reads whether the player is reloading');P.rl=0}

// ----- the web snare: a strand that holds a player still; struggling frees them sooner -----
{fresh(30);const z=mbMake(T3[1],P.x+260,P.y);zs.push(z);solo(1,['snare']);const M=z.mbo,A=C.tiers[1].atk.snare;tick(60);P.inv=0;mbGo(z,'pursue');M.seq=[];mbAttack(z,'snare');until(()=>!M.atk||st(z)=='rec',3);
 let T=0;while(!mbFxHas(P,'web')&&T<2){tick(1);T+=1/60;hold(P.x,P.y)}ok(mbFxHas(P,'web'),'the strand flies straight at the player and webs them');
 const W=P.fx.find(f=>f.k=='web');ok(Math.abs(W.t-A.sec)<.2,'held for '+A.sec+' s');
 keys.d=1;const I=inp(P);ok(I.mx==0&&I.my==0&&P.mbPush,'webbed: pushing to move does not move them (they can still shoot)');
 const t1=W.t;tick(30);ok(t1-W.t>.5*1.5,'struggling shakes it off faster ('+(t1-W.t).toFixed(2)+' s gone in 0.5 s)');keys.d=0;inp(P);
 until(()=>!mbFxHas(P,'web'),4);ok(!mbFxHas(P,'web'),'then they are free');
 fresh(30);WL.push([P.x+100,P.y-100,30,200,0]);const z2=mbMake(T3[1],P.x+260,P.y);zs.push(z2);z2.mbo.seq=[];mbGo(z2,'pursue');mbAttack(z2,'snare');let T2=0;while(T2<2){tick(1);T2+=1/60;hold(P.x,P.y)}ok(!mbFxHas(P,'web'),'a wall stops the strand');
 ok(C.tiers[0].atk.snare.sec<C.tiers[1].atk.snare.sec&&C.tiers[1].atk.snare.sec<C.tiers[2].atk.snare.sec,'held longer tier by tier ('+C.tiers.map(D=>D.atk.snare.sec).join(' / ')+' s)');
 const R=C.tiers[0].ai.find(r=>r.id=='pinned');ok(R&&R.pri>C.tiers[0].ai.find(r=>r.id=='snare').pri,'a webbed player is its first choice of target for a pounce');P.inv=1e9;all()}

// ----- the web patch: a big web on the ground that slows players right down -----
{const z=setup(0);solo(0,['web']);const M=z.mbo,A=C.tiers[0].atk.web;const x0=P.x-80,y0=P.y;hold(x0,y0);mbGo(z,'pursue');M.seq=[];mbAttack(z,'web');let T=0;while(!MBHZ.length&&T<4){tick(1);T+=1/60;hold(x0,y0)}
 const h=MBHZ[0];ok(h&&h.look=='web'&&h.fx=='slow'&&Math.abs(h.v-A.pv)<.01&&h.B,'a ball of web lands and leaves an uneven web patch ('+(h&&h.r)+' px, '+A.pt+' s)');
 tick(5);hold(h.x,h.y-12);tick(5);ok(mbFxHas(P,'slow')&&mbFxK(P,'move')<=.35,'walking on it: the player moves at × '+mbFxK(P,'move').toFixed(2));
 ok(P.hp==P.mx,'it does no damage');all()}

// ----- elites, Game Balance, the definition -----
{fresh(10);const e=mbMake(T3[0],P.x+300,P.y,{role:'elite'});ok(Math.abs(e.mh-C.tiers[0].hp*MBG.elite.hp[0])<1,'as an elite the Stalker has '+MBG.elite.hp[0]+' × its health');
 balInit();ok(BALM.Mcrawler0climbk&&BALM.Mcrawler0wp0fall&&BALM.Mfcrawler2double,'Game Balance has its numbers and switches');
 const c=mbCheck(mbExportText('crawler'));ok(c.ok&&c.hash==C.hash,'the family exports to a definition that checks clean');
 const bad=JSON.parse(mbExportText('crawler'));bad.id='badlimb';(bad.base.weakPoints||bad.tiers[0].weakPoints)[0].layout='tentacles';ok(!mbCheck(JSON.stringify(bad)).ok,'an unknown sac layout is refused')}

ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
`, { html });
