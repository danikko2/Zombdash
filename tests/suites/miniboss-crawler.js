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

// ----- the pounce: its shadow shows where; it hits; it lets go of its wall; then a weak moment -----
{const z=setup(0);solo(0,['climb','pounce']);const M=z.mbo,A=C.tiers[0].atk.pounce;const x0=P.x-120,y0=P.y;hold(x0,y0);P.inv=0;
 until(()=>M.atk=='pounce'&&st(z)=='wind',8);ok(M.atk=='pounce'&&M.wall,'from its wall it winds up a pounce');tick(Math.round(M.d*60*.8));ok(M.pj&&Math.hypot(M.pj.x1-x0,M.pj.y1-y0-12)<12,'… its landing spot (shown by its shadow) is where the player stands');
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

// ----- elites, Game Balance, the definition -----
{fresh(10);const e=mbMake(T3[0],P.x+300,P.y,{role:'elite'});ok(Math.abs(e.mh-C.tiers[0].hp*MBG.elite.hp[0])<1,'as an elite the Stalker has '+MBG.elite.hp[0]+' × its health');
 balInit();ok(BALM.Mcrawler0climbk&&BALM.Mcrawler0wp0fall&&BALM.Mfcrawler2double,'Game Balance has its numbers and switches');
 const c=mbCheck(mbExportText('crawler'));ok(c.ok&&c.hash==C.hash,'the family exports to a definition that checks clean');
 const bad=JSON.parse(mbExportText('crawler'));bad.id='badlimb';(bad.base.weakPoints||bad.tiers[0].weakPoints)[0].layout='tentacles';ok(!mbCheck(JSON.stringify(bad)).ok,'an unknown sac layout is refused')}

ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
`, { html });
