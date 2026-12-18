// The Harpy family (miniboss/harpy.js: Harpy, Screecher, Banshee) and what it brought to the library: flight (a tier's
// "flight" section: high out of reach, low to attack, grounded when its wings are popped), the wings weak-point layout,
// the "takeoff" rule event, the "flying" condition, and the sonic scream (status effect daze).
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
let sd=7;Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
for(const a in MBG.pool)MBG.pool[a]=a=='harpy'?1:0;   // this suite is about the Harpy family
const fresh=(w)=>{MBG.on='off';setGM('f');mapId=0;sel=0;MPn=0;start();BRK=null;zs=[];bs=[];ep=[];toSp=0;spT=1e9;WL=[];MBPJ=[];MBHZ=[];MBRC=[];wave=w||10;P.inv=1e9;P.hp=P.mx;P.fx=null;HS.CEIL=null};
const C=MBA.harpy,T3=C.tiers.map(D=>D.t),st=z=>z.mbo.st,until=(f,max)=>{let T=0;while(!f()&&T<(max||10)){tick(1);T+=1/60}return T};
const F0=C.tiers.map(D=>Object.assign({},D.fon)),solo=(i,L)=>{for(const F of C.tiers[i].feat)C.tiers[i].fon[F.id]=L.includes(F.id)?'1':'0'},all=()=>C.tiers.forEach((D,i)=>Object.assign(D.fon,F0[i]));
const act=(z,k)=>{z.mbo.seq=[];mbGo(z,'pursue');z.mbo.cd[k]=0;return mbAttack(z,k)};

// ----- the family -----
{ok(C&&!C.community&&['Harpy','Screecher','Banshee'].every((n,i)=>C.tiers[i].n==n&&ZT[T3[i]].boss),'the Harpy family: Harpy, Screecher, Banshee');
 ok(C.tiers.every(D=>D.fly&&D.art.wng>0&&D.wp.length==1&&D.wp[0].lay=='wings'&&D.wp[0].n==2&&D.wp[0].in.join()=='air'&&D.wp[0].fall>0),'every tier flies and has a weak point on each wing, open in low flight');
 ok(C.tiers[0].atk.dive.spd<C.tiers[1].atk.dive.spd&&C.tiers[0].wp[0].fall>C.tiers[2].wp[0].fall,'dives get faster and its time on the ground shorter tier by tier');
 ok(!mbFOn(C.tiers[0],'scream')&&!mbFOn(C.tiers[1],'scream')&&['chain','flap','scream'].every(f=>mbFOn(C.tiers[2],f))&&mbFOn(C.tiers[1],'wave')&&!mbFOn(C.tiers[0],'wave'),'by default: the Screecher adds wider acid; the Banshee dives in twos, flaps at takeoff and screams')}

// ----- high flight: out of reach, straight over walls, only its shadow; then it comes down on open ground near its target -----
{fresh(10);const x0=P.x,y0=P.y;WL.push([x0+250,y0-300,40,600,0]);const z=mbMake(T3[0],x0+520,y0);zs.push(z);solo(0,['flight']);const M=z.mbo;tick(70);
 ok(M.air=='high'&&z.alt>4,'it arrives flying high');const h0=z.hp;hurt(z,50,0,0);bs.push({x:P.x,y:P.y,px:P.x,py:P.y,vx:900,vy:0,l:1,d:50,o:P,g:0});tick(20);ok(z.hp==h0,'nothing can hit it up there');
 let er='';try{mbDraw(z,ZT[z.t])}catch(e){er=String(e)}ok(!er,'its shadow draws '+er);
 const T=until(()=>M.air=='low',10);ok(M.air=='low'&&!(z.alt>4),'after '+T.toFixed(1)+' s it comes down');ok(mbGX(z)<x0+250,'it flew straight over the wall');
 const d=Math.hypot(mbGX(z)-P.x,mbGY(z)-P.y);ok(d<C.tiers[0].fly.near*2.6&&mbAirFree(mbGX(z),mbGY(z),8),'onto open ground near its target ('+Math.round(d)+' px away)');
 ok(mbWpOpen(M,M.D.wp[0])&&M.wp.wings.s.length==2,'low: both wing spots are open');hurt(z,10,0,0);ok(z.hp<h0,'and it can be hurt');all()}

// ----- it never comes down indoors -----
{fresh(10);const x0=P.x,y0=P.y;HS.CEIL={on:[{x:x0-260,y:y0-260,w:520,h:520}],off:[]};const z=mbMake(T3[0],x0+600,y0);zs.push(z);solo(0,['flight']);const M=z.mbo;until(()=>M.air=='low',12);
 ok(M.air=='low'&&!mbIndoor(mbGX(z),mbGY(z)),'its target indoors: it lands outside');HS.CEIL=null;all()}

// ----- pop both wings: it crash-lands, stunned, fights on foot, regrows them and takes off -----
{fresh(10);const z=mbMake(T3[0],P.x+300,P.y);zs.push(z);solo(0,['flight']);const M=z.mbo,W=M.D.wp[0];until(()=>M.air=='low',10);
 mbWpPop(z,W,0);ok(M.air=='low'&&M.wp.wings.s.length==1,'one wing popped: it stays up');const p=mbWpPos(z,W,0);mbWpPop(z,W,0);
 ok(M.air=='ground'&&st(z)=='stun'&&!(M.lift>0),'both popped: it crash-lands, stunned');until(()=>st(z)!='stun',W.fall+1);ok(M.air=='ground'&&!mbWpOpen(M,W),'then it is on foot');
 until(()=>M.air=='high',C.tiers[0].fly.gr+2);ok(M.air=='high'&&M.wp.wings.s.length==2,'its wings grow back and it takes off');all()}

// ----- after a while low it climbs away again -----
{fresh(10);const z=mbMake(T3[0],P.x+300,P.y);zs.push(z);solo(0,['flight']);const M=z.mbo;until(()=>M.air=='low',10);const T=until(()=>M.air=='high',20);ok(Math.abs(T-C.tiers[0].fly.lo)<1.5,'low for '+T.toFixed(1)+' s, then high again');all()}

// ----- the diving strike -----
{fresh(10);const z=mbMake(T3[0],P.x+300,P.y);zs.push(z);solo(0,['flight','dive']);const M=z.mbo;until(()=>M.air=='low',10);P.inv=0;const h0=P.hp,x0=P.x,y0=P.y;let used=0,T=0;while(T<8&&!(P.hp<h0)){tick(1);T+=1/60;P.x=x0;P.y=y0;if(M.atk=='dive')used=1}
 ok(used&&P.hp<h0,'it dives onto the player');ok(st(z)=='rec'||st(z)=='act','and is on the ground a moment after');P.inv=1e9;all()}

// ----- the Banshee: a wing flap at takeoff, and the sonic scream -----
{fresh(50);const z=mbMake(T3[2],P.x+90,P.y);zs.push(z);solo(2,['flight','flap']);const M=z.mbo;M.air='low';z.alt=0;M.airT=.1;mbGo(z,'pursue');const x0=P.x;P.inv=0;let fl=0,T=0;while(T<3&&M.air!='high'){tick(1);T+=1/60;if(M.atk=='flap')fl=1}
 ok(fl&&M.air=='high','taking off, it flaps its wings');ok(P.x<x0-40,'and blows the player back ('+Math.round(x0-P.x)+' px)');P.inv=1e9;all();
 fresh(50);const y=mbMake(T3[2],P.x+200,P.y);zs.push(y);solo(2,['scream']);const N=y.mbo,A=C.tiers[2].atk.scream;N.air='low';y.alt=0;N.airT=99;tick(2);act(y,'scream');until(()=>mbFxHas(P,'daze'),3);
 ok(mbFxHas(P,'daze'),'its scream dazes a player in reach');ok(Math.abs(mbFxK(P,'move')-A.sv)<.03,'slowed to × '+mbFxK(P,'move').toFixed(2)+' at first');
 bs=[];for(let k=0;k<40;k++)bs.push({x:P.x,y:P.y,px:P.x,py:P.y,vx:480,vy:0,l:1,d:1,o:P,g:0});mbDazeShots();const sp=Math.max(...bs.map(b=>Math.abs(Math.atan2(b.vy,b.vx))))*180/Math.PI;ok(sp>4&&sp<=A.spr+.01,'their shots scatter (up to '+sp.toFixed(1)+' degrees)');bs=[];
 let er='';try{mbDazeDraw(P,800,600)}catch(e){er=String(e)}ok(!er,'the screen effect draws '+er);ok(BALM||1,'');
 for(let k=0;k<60*(A.st+A.fd*.5);k++)tick(1);const m=mbFxK(P,'move');ok(m>A.sv+.1&&m<1,'it fades (× '+m.toFixed(2)+' half way)');for(let k=0;k<60*(A.fd*.5+.3);k++)tick(1);ok(!mbFxHas(P,'daze')&&mbFxK(P,'move')==1,'and is gone after '+(A.st+A.fd)+' s');
 P.x+=2000;y.mbo.cd.scream=0;act(y,'scream');until(()=>st(y)=='rec',3);ok(!mbFxHas(P,'daze'),'out of reach: not dazed');all()}

// ----- Game Balance, the definition -----
{balInit();ok(['flighthi','flightlo','flightgr','abscreamrad','abscreamsv','abscreamspr'].every(k=>BALM['Mharpy2'+k])&&BALM.Mdzv,'Game Balance has the flight times, the scream and the screen-effect strength');
 const c=mbCheck(mbExportText('harpy'));ok(c.ok&&c.tiers.length==3,'the family exports to a definition that checks clean')}
`, { html });
process.exit(errs.length ? 1 : 0);
