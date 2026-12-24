#!/usr/bin/env node
// Zombie crowd simulation: runs the real game headless and compares crowd behaviour settings (zombies/crowd.js, ZCR) on the
// same seeded horde. No drawing; the game's own update runs at 60 frames a second.
//   node tools/crowd-sim.js [--map open|N] [--n 130] [--secs 30] [--move still|circle] [--seed 7] [--mix std|walkers]
//        [--from ring|east] (the horde starts all round, or in a 60° arc to the east) [--set '{"push":20}'] (ZCR changes
//        on top of every scenario) [--only current,both] [--perf 1]   (adds a timing run: ms per frame for the crowd step, old zSep vs the shared grid, at n and 4n zombies)
// Scenarios (each sets only ZCR; everything else is the game's own):
//   current     everything off: the game before the crowd behaviour
//   separation  soft foot collision on, separation strength 0.25
//   flanking    flanking on (15% of plain walkers)
//   both        separation and flanking together
//   v1          the director's Crowd Behavior V1 – Baseline (Game Balance preset): separation 7.5, space 2.1, 25% flankers at 225 px all
//               the way round, 5–8 s, prediction 1.5 s; v2dist / v2pred / v2react: V1 and one V2 switch; v2: V1 and all three
//   (--only picks scenarios in that order, e.g. --only v1,v2; --cols picks columns; --move kite: the player stands 8 s while the
//   horde gathers, then runs circles 260 px round, 140 px/s)
// Measured per scenario (averaged after the first zombie arrives):
//   arrive50/90  seconds until half / 90% of the horde has been within 60 px of the player at least once
//   contact      zombies within biting reach of the player per frame (the game's own reach: (cr || r) + 8)
//   sides        how many of the 8 directions round the player (45° each) have a zombie within 90 px
//   behind%      for a moving player: share of zombies within 90 px that are behind or beside the player's direction
//   gap          on the way in (zombies over 150 px from the player): average distance to the nearest other zombie (px)
//   sideArr      share of zombies that first reach the player from more than 60° off east (with --from east: round the sides)
//   fkSide       the walkers that roll as flankers (the same ones in every scenario): share that reach the player from
//                more than 60° off east / more than 120° off east (round the side / from behind), with --from east
//   stuck        zombies the game is getting unstuck (z.un) per frame
//   bites        times per minute the player lost health (bites land at most once per invulnerability window)
//   stacked      pairs of zombies whose feet are under 4 px apart, per frame (drawn on top of each other)
//   spd          average ground speed of moving zombies ÷ their own walking speed (1.00 = speed unchanged)
//   lockstep     how alike the far zombies' turns are in a frame: |sum of heading changes| ÷ sum of their sizes (1 = all turn the same
//                way together, 0 = independent); burst95: the share of far zombies turning sharply in the same frame (95th percentile)
//   ball         how spread the horde is: average distance of the zombies within 500 px of the player from their middle (px)
//   sec250       how many of the 8 directions round the player have a zombie within 250 px
//   react50/Sd   with --move rev (as kite, turning back every 3 s): how long far zombies take to change course after a turn-back
//                (median and spread, s; a small spread = the horde turning in unison)
//   groups       after the first 8 s: separate groups of 3 or more (zombies within 48 px of each other count as one group), and
//   bigGrp       the biggest group's share of the horde
//   dispNow      zombies dispersing at once (V3), on average; dispMin: dispersals started per zombie per minute; ends: why they ended
//   (--map funnel: open ground with a wall and a 60 px doorway; the horde starts beyond it, the player just past the doorway,
//   and with kite or rev the circles run out in the open past it; scenarios v3: V1 with space 2.5 and congestion-aware
//   movement; v2s: V1, space 2.5 and all three V2 switches; v2v3: those and V3)
//   V3.1 (zombies/crowd-natural.js): scenarios v3a: the director's Crowd Behavior V3 – Approved Testing Baseline; v31: that and all
//   three V3.1 switches; v31s / v31v / v31w: that and one switch (smooth steering / dispersal speed / wandering). Columns:
//   there%       dispersals that ended by arriving at their spot (the successful dispersal rate)
//   snap95/Max   how sharply dispersing zombies are told to turn: the per-frame change (degrees) of the heading they choose (before
//                separation nudges it), from the start of a dispersal or wander until 1 s after it ends: 95th percentile, largest
//   snaps        turns of more than 30° in one frame per dispersal; snapWhy: between which states (from>to, numbers as z._cr)
//   trav/trav95  how sharply they are seen to turn: the change in their direction of travel between one sixth of a second and
//                the next (degrees), average and 95th percentile, over the same time
//   wandNow/Max  zombies wandering at once, on average and the most; wandCap: the most allowed; wandMin: wanders started per
//                100 zombies per minute; wandSec: how long one lasted on average; wEnds: why they ended
//   (--zsp 0.6 multiplies every zombie's walking speed; --kill 2 removes that many zombies a second from second 10 on,
//   furthest from the player first, to watch the cap and the last few)
//   ahead        for a moving player: share of zombies that first reach the player from in front of where the player is going
//   flankers     how many there were; switches = side changes per flanker per minute; turn = their heading change (rad/s);
//                turnAll = the same for every zombie more than 80 px away (how much the crowd as a whole wobbles)
const H = require('./lib/headless');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d };
const O = { map: arg('map', 'open'), n: +arg('n', 130), secs: +arg('secs', 30), move: arg('move', 'still'), seed: +arg('seed', 7), mix: arg('mix', 'std'), perf: +arg('perf', 0),
  from: arg('from', 'ring'), set: JSON.parse(arg('set', '{}')), only: arg('only', ''), cols: arg('cols', ''), zsp: +arg('zsp', 1), kill: +arg('kill', 0) };
process.argv[2] = require('path').join(H.ROOT, 'index.html');
const code = `
const O=${JSON.stringify(O)};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const R0=Math.random,ZCR0=JSON.parse(JSON.stringify(ZCR));
const V1={soft:'on',sep:7.5,space:2.1,flank:'on',fpct:25,fdist:225,fwrap:1,fmin:5,fmax:8,pred:'on',lead:1.5};
const SC={current:{soft:'off',sep:0,flank:'off',pred:'off'},separation:{soft:'on',sep:.25},flanking:{flank:'on'},both:{soft:'on',sep:.25,flank:'on'},
 v3:Object.assign({},V1,{space:2.5,cong:'on'}),v2v3:Object.assign({},V1,{space:2.5,dist:'on',ipred:'on',rdel:'on',cong:'on'}),v2s:Object.assign({},V1,{space:2.5,dist:'on',ipred:'on',rdel:'on'}),
 v1:V1,v2dist:Object.assign({},V1,{dist:'on'}),v2pred:Object.assign({},V1,{ipred:'on'}),v2react:Object.assign({},V1,{rdel:'on'}),v2:Object.assign({},V1,{dist:'on',ipred:'on',rdel:'on'})};
const V3A={soft:'on',push:45,flat:.75,pfoot:5,sep:9,space:2.5,turn:1.2,near2:120,flank:'on',fpct:40,fdist:160,fwrap:1.5,fmin:5,fmax:8,wv:.3,pred:'off',lead:1.5,
 dist:'on',drad:15,ddir:35,dmin:6,dmax:9,dnear:2,ipred:'on',ppct:30,pmin:.5,pmax:1.5,rdel:'off',rmin:.2,rmax:2,cong:'on',crad:6,cthr:10,cpct:10,cdmin:8,cdmax:15,ccmin:3,ccmax:6,cint:1,ccd:3,cnear:3};
Object.assign(SC,{v3a:V3A,v31:Object.assign({},V3A,{sds:'on',vds:'on',wan:'on'}),v31s:Object.assign({},V3A,{sds:'on'}),v31v:Object.assign({},V3A,{vds:'on'}),v31w:Object.assign({},V3A,{wan:'on'})});
const DEF=O.only?O.only.split(','):['current','separation','flanking','both'];
if(O.map=='open'||O.map=='funnel'){const d=cmNew({name:'Open field',w:75,h:63,ground:'grass_olive'});d.id='test-field';BIMF[6]=cmWrite(d)}   // an empty field in the Military Base's place
function setup(){if(O.map=='open'||O.map=='funnel'){setGM('f');mapId=6}else{mapOK=()=>true;mapId=+O.map;S.mp=+O.map;setGM('f')}sel=0;start();zs=[];toSp=1e12;
 if(O.map=='open'||O.map=='funnel'){WL.length=0;P.x=WW/2;P.y=WH/2;if(O.map=='funnel'){const wx=P.x-200;WL.push([wx,0,16,P.y-30],[wx,P.y+30,16,WH-P.y-30]);P.x=wx+80}grid()}
 P.hp=P.mx=1e9;return{x:P.x,y:P.y}}
function horde(c){const mix=O.mix=='walkers'?[0]:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,2,2,4];let g=0;
 while(zs.length<O.n&&g++<O.n*200){const a=O.from=='east'?(Math.random()-.5)*1.047:O.map=='funnel'?Math.PI+(Math.random()-.5)*1.6:Math.random()*6.283,d=O.map=='funnel'?380+Math.random()*420:420+Math.random()*380,x=c.x+Math.cos(a)*d,y=c.y+Math.sin(a)*d;
  if(x<20||y<20||x>WW-20||y>WH-20||fdBad(x,y)||(O.map=='funnel'&&x>c.x-110))continue;if(wlAt(x,y).some(w=>x>w[0]&&x<w[0]+w[2]&&y>w[1]&&y<w[1]+w[3]))continue;
  const t=mix[Math.random()*mix.length|0],z=mk(t,x,y);if(t===0)z.fkr=Math.random();zs.push(z)}}
function run(name){Object.assign(ZCR,JSON.parse(JSON.stringify(ZCR0)),{soft:'off',sep:0,flank:'off',pred:'off',dist:'off',ipred:'off',rdel:'off',cong:'off',sds:'off',vds:'off',wan:'off'},SC[name],name!='current'?O.set:{});Math.random=rng(O.seed);const c=setup();horde(c);if(O.zsp!=1)for(const z of zs)z.spm*=O.zsp;
 const rec=new Map(),lh=new Map(),lastW=new Map(),wasW=new Map(),sn=[],wends={},big2={},tv=[],lp=new Map(),ld=new Map();let wn=0,wmax=0,wst=0,wover=0;
 const N=zs.length,first={},F=60*O.secs,reach=z=>(ZT[z.t].cr||ZT[z.t].r)+8;let gap=0,gapN=0,sideA=0,fkN=0,fkS=0,fkB=0,stuck=0;let t0=-1,fr=0,cont=0,sides=0,beh=0,behN=0,stk=0,sp=0,spN=0,sw=0,turn=0,turnN=0,ta=0,taN=0;const lastA=new Map();let fS=0,fA=0,fN=0,fT=0,ball=0,ballN=0,sec250=0,secN=0,ahead=0,arrM=0;const lock=[],burst=[],revs=[],hist=[];let grp=0,big=0,grpN=0,dsp=0,starts=0;const ends={},lastE=new Map(),lastS=new Map();
 const last=new Map(),side=new Map();let pa=0;
 let bites=0;for(let f=0;f<F;f++){NOW_+=16;const hp0=P.hp;
  if(O.move=='circle'){pa+=1/60*.9;const nx=c.x+Math.cos(pa)*150,ny=c.y+Math.sin(pa)*150;P.vxs=nx-P.x;P.vys=ny-P.y;P.x=nx;P.y=ny}
  else if(O.move=='rev'){if(f<480){P.x=c.x;P.y=c.y;P.vxs=P.vys=0}else{const k=Math.floor((f-480)/180);if((f-480)%180==0&&f>480)revs.push(f);pa+=(k%2?-1:1)/60*140/260;const kx=O.map=='funnel'?c.x+420:c.x,nx=kx+260-Math.cos(pa)*260,ny=c.y+Math.sin(pa)*260;P.vxs=nx-P.x;P.vys=ny-P.y;P.x=nx;P.y=ny}}   // as kite, turning back every 3 s
  else if(O.move=='kite'){if(f<480){P.x=c.x;P.y=c.y;P.vxs=P.vys=0}else{pa+=1/60*140/260;const kx=O.map=='funnel'?c.x+420:c.x,nx=kx+260-Math.cos(pa)*260,ny=c.y+Math.sin(pa)*260;P.vxs=nx-P.x;P.vys=ny-P.y;P.x=nx;P.y=ny}}   // gather 8 s, then run circles round the crowd
  else{P.x=c.x;P.y=c.y}
  const before=new Map(zs.map(z=>[z,[z.x,z.y]]));upd(1/60);const T=f/60;if(P.hp<hp0)bites++;P.hp=P.mx;P.dn=0;P.dead=0;
  for(const z of zs){const d=Math.hypot(z.x-P.x,z.y-P.y);if(d<60&&first[zs.indexOf(z)]==null)first[zs.indexOf(z)]=T;
   if(d<60&&first[zs.indexOf(z)]===T&&(P.vxs||P.vys)){let k=Math.atan2(z.y-P.y,z.x-P.x)-Math.atan2(P.vys,P.vxs);while(k>Math.PI)k-=6.283;while(k<-Math.PI)k+=6.283;arrM++;if(Math.abs(k)<Math.PI/3)ahead++}
   if(d<60&&first[zs.indexOf(z)]===T){let q=Math.atan2(z.y-P.y,z.x-P.x);const isW=z.t===0&&z.fkr!==undefined&&z.fkr*100<ZCR.fpct;
    if(Math.abs(q)>Math.PI/3)sideA++;if(isW){fkN++;if(Math.abs(q)>Math.PI/3)fkS++;if(Math.abs(q)>Math.PI*2/3)fkB++}}
   const b=before.get(z);if(b&&!(z.un>0)&&!(z.ri>0)){const m=Math.hypot(z.x-b[0],z.y-b[1])*60,v=ZT[z.t].sp*DSP()*(z.spm||1);if(d>80&&m>1){sp+=Math.min(2,m/v);spN++}}
   if(b&&d>80&&!(z.un>0)){const h=Math.atan2(z.y-b[1],z.x-b[0]),l=lastA.get(z);if(l!=null){let q=h-l;while(q>Math.PI)q-=6.283;while(q<-Math.PI)q+=6.283;ta+=Math.abs(q)*60;taN++;fS+=q;fA+=Math.abs(q);fN++;if(Math.abs(q)>.06)fT++}lastA.set(z,h)}
   if(z.fkr!==undefined&&z.fkr*100<ZCR.fpct&&ZCR.flank=='on'){const h=Math.atan2(z.y-(b?b[1]:z.y),z.x-(b?b[0]:z.x)),l=last.get(z);if(l!=null&&b&&d>80){let q=h-l;while(q>Math.PI)q-=6.283;while(q<-Math.PI)q+=6.283;turn+=Math.abs(q)*60;turnN++}last.set(z,h);
    const s=side.get(z);if(s!=null&&z.fks&&s!=z.fks)sw++;if(z.fks)side.set(z,z.fks)}}
  if(O.move=='rev'&&f%6==0)hist.push({f,h:new Map(zs.filter(z=>!(z.un>0)).map(z=>[z,[z.x,z.y,Math.hypot(z.x-P.x,z.y-P.y)]]))});
  if(fA>.05&&fN>5)lock.push(Math.abs(fS)/fA);if(fN>5)burst.push(fT/fN);fS=fA=0;fN=fT=0;
  if(f%10==0){const nb=zs.filter(z=>Math.hypot(z.x-P.x,z.y-P.y)<500);if(nb.length>4){const mx=nb.reduce((a,z)=>a+z.x,0)/nb.length,my=nb.reduce((a,z)=>a+z.y,0)/nb.length;ball+=nb.reduce((a,z)=>a+Math.hypot(z.x-mx,z.y-my),0)/nb.length;ballN++}
   const oc=new Set();for(const z of zs){const dx=z.x-P.x,dy=z.y-P.y;if(dx*dx+dy*dy<250*250)oc.add(Math.floor((Math.atan2(dy,dx)+Math.PI)/(Math.PI/4))%8)}sec250+=oc.size;secN++}
  if(f>=480&&f%30==0){const L=zs.filter(z=>z.hp>0),n=L.length,par=L.map((_,i)=>i),fd_=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i};
   for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const dx=L[i].x-L[j].x;if(dx>48||dx<-48)continue;const dy=L[i].y-L[j].y;if(dx*dx+dy*dy<48*48){const a=fd_(i),b=fd_(j);if(a!==b)par[a]=b}}
   const sz={};for(let i=0;i<n;i++){const r=fd_(i);sz[r]=(sz[r]||0)+1}const G=Object.values(sz).filter(v=>v>=3);grp+=G.length;big+=G.length?Math.max(...G)/n:0;grpN++}
  for(const z of zs){if(z.cds)dsp++;if(z.cge&&z.cge!==lastE.get(z)){ends[z.cge]=(ends[z.cge]||0)+1}lastE.set(z,z.cge);if(z.cgs&&z.cgs!==lastS.get(z)){starts++}lastS.set(z,z.cgs)}
  {let wc=0;for(const z of zs){if(z.cds||z.cwn||z.cxb)rec.set(z,60);const r=rec.get(z)||0,h=z._cb,l=lh.get(z);if(r>0&&h!=null&&l!=null&&!(z.un>0)){let q=(h-l)%6.283185307;if(q>Math.PI)q-=6.283185307;if(q<-Math.PI)q+=6.283185307;sn.push(Math.abs(q));if(Math.abs(q)>.52){const k=(z._pcr||0)+'>'+z._cr+(z._cr==1||z._pcr==1?'':z.cge&&!z.cds?'/'+z.cge:'');big2[k]=(big2[k]||0)+1}}z._pcr=z._cr;
    if(r>0)rec.set(z,r-1);lh.set(z,h);if(z.cwn){wc++;wn++}if(z.cws&&z.cws!==lastW.get(z)){wst++;lastW.set(z,z.cws)}if(wasW.get(z)&&!z.cwn)wends[z.cwe]=(wends[z.cwe]||0)+1;wasW.set(z,!!z.cwn)}
   if(f%10==0)for(const z of zs){const b=lp.get(z);lp.set(z,[z.x,z.y]);if(!b)continue;const m=Math.hypot(z.x-b[0],z.y-b[1]);if(m<1.5||z.un>0){ld.delete(z);continue}const d=Math.atan2(z.y-b[1],z.x-b[0]),l=ld.get(z);ld.set(z,d);
    if(l!=null&&(rec.get(z)||0)>0){let q=(d-l)%6.283185307;if(q>Math.PI)q-=6.283185307;if(q<-Math.PI)q+=6.283185307;tv.push(Math.abs(q))}}
   wmax=Math.max(wmax,wc);if(wc>Math.floor(zs.filter(z=>z.hp>0).length*ZCR.wcap/100))wover++}
  if(O.kill>0&&f>=600&&zs.length>1&&f%Math.max(1,Math.round(60/O.kill))==0){let b=0,bd=-1;zs.forEach((z,i)=>{const d=Math.hypot(z.x-P.x,z.y-P.y);if(d>bd){bd=d;b=i}});zs.splice(b,1);toSp=0}
  for(const z of zs)if(z.un>0)stuck++;
  if(f%10==0){const far=zs.filter(z=>Math.hypot(z.x-P.x,z.y-P.y)>150);for(const z of far){let m=1e9;for(const w of far)if(w!==z){const q=Math.hypot(w.x-z.x,w.y-z.y);if(q<m)m=q}if(m<1e9){gap+=m;gapN++}}}
  if(t0<0&&Object.keys(first).length)t0=T;if(t0<0)continue;fr++;
  cont+=zs.filter(z=>Math.hypot(z.x-P.x,z.y-P.y)<reach(z)).length;
  const oc=new Set();let nb=0,bb=0;const hd=Math.atan2(P.vys||0,P.vxs||1);
  for(const z of zs){const dx=z.x-P.x,dy=z.y-P.y,d=Math.hypot(dx,dy);if(d<90){oc.add(Math.floor((Math.atan2(dy,dx)+Math.PI)/(Math.PI/4))%8);nb++;let q=Math.atan2(dy,dx)-hd;while(q>Math.PI)q-=6.283;while(q<-Math.PI)q+=6.283;if(Math.abs(q)>Math.PI/3)bb++}}
  sides+=oc.size;if(nb){beh+=bb/nb;behN++}
  for(let i=0;i<zs.length;i++)for(let j=i+1;j<zs.length;j++){const a=zs[i],b=zs[j];if(Math.abs(a.x-b.x)<4&&Math.abs(a.y-b.y)<4&&Math.hypot(a.x-b.x,a.y-b.y)<4)stk++}}
 const ar=Object.values(first).sort((a,b)=>a-b),q=p=>ar.length>=Math.ceil(N*p)?ar[Math.ceil(N*p)-1].toFixed(1):'>'+O.secs;
 // reaction to a turn-back: for each far zombie, how long until its direction of travel (over 0.1 s) is 0.5 rad off what it was
 const RT=[];for(const r of revs){const i0=hist.findIndex(q=>q.f>=r);if(i0<1)continue;const dir=(A,B,z)=>{const a=A.h.get(z),b=B.h.get(z);return a&&b&&Math.hypot(b[0]-a[0],b[1]-a[1])>1?Math.atan2(b[1]-a[1],b[0]-a[0]):null};
  for(const z of hist[i0].h.keys()){const e=hist[i0].h.get(z);if(e[2]<120)continue;const h0=dir(hist[i0-1],hist[i0],z);if(h0==null)continue;
   for(let i=i0+1;i<hist.length&&hist[i].f-r<=120;i++){const h=dir(hist[i-1],hist[i],z);if(h==null)continue;let q=h-h0;while(q>Math.PI)q-=6.283;while(q<-Math.PI)q+=6.283;if(Math.abs(q)>.5){RT.push((hist[i].f-r)/60);break}}}}
 RT.sort((a,b)=>a-b);const rm=RT.length?RT.reduce((a,b)=>a+b,0)/RT.length:0,rsd=RT.length?Math.sqrt(RT.reduce((a,b)=>a+(b-rm)*(b-rm),0)/RT.length):0;
 const fk=zs.filter(z=>z.fkr!==undefined&&z.fkr*100<ZCR.fpct&&ZCR.flank=='on').length;
 return{name,N,arrive50:q(.5),arrive90:q(.9),contact:(cont/Math.max(1,fr)).toFixed(2),sides:(sides/Math.max(1,fr)).toFixed(2),behind:O.move=='circle'?(100*beh/Math.max(1,behN)).toFixed(0)+'%':'-',
  stacked:(stk/Math.max(1,fr)).toFixed(2),spd:(sp/Math.max(1,spN)).toFixed(3),flankers:fk,switches:fk?(sw/fk/(O.secs/60)).toFixed(2):'-',turn:turnN?(turn/turnN).toFixed(2):'-',turnAll:taN?(ta/taN).toFixed(2):'-',bites:(bites/(O.secs/60)).toFixed(0),gap:(gap/Math.max(1,gapN)).toFixed(1),sideArr:(100*sideA/Math.max(1,ar.length)).toFixed(0)+'%',stuck:(stuck/F).toFixed(2),fkSide:fkN?(100*fkS/fkN).toFixed(0)+'%/'+(100*fkB/fkN).toFixed(0)+'%':'-',
  lockstep:lock.length?(lock.reduce((a,b)=>a+b,0)/lock.length).toFixed(2):'-',burst95:burst.length?(100*burst.sort((a,b)=>a-b)[Math.floor(burst.length*.95)]).toFixed(0)+'%':'-',ball:(ball/Math.max(1,ballN)).toFixed(0),sec250:(sec250/Math.max(1,secN)).toFixed(2),ahead:arrM?(100*ahead/arrM).toFixed(0)+'%':'-',react50:RT.length?RT[RT.length>>1].toFixed(2):'-',reactSd:RT.length?rsd.toFixed(2):'-',reacted:RT.length,
  groups:grpN?(grp/grpN).toFixed(1):'-',bigGrp:grpN?(100*big/grpN).toFixed(0)+'%':'-',dispNow:(dsp/F).toFixed(1),dispMin:(starts/Math.max(1,N)/(O.secs/60)).toFixed(2),there:(()=>{const t=Object.values(ends).reduce((a,b)=>a+b,0);return t?(100*(ends.there||0)/t).toFixed(0)+'%':'-'})(),snap95:sn.length?(sn.sort((a,b)=>a-b)[Math.floor(sn.length*.95)]*57.3).toFixed(1):'-',snapMax:sn.length?(sn[sn.length-1]*57.3).toFixed(0):'-',snaps:(sn.filter(q=>q>.52).length/Math.max(1,starts)).toFixed(2),snapWhy:Object.entries(big2).sort((a,b)=>b[1]-a[1]).slice(0,7).map(([k,v])=>k+':'+v).join(' ')||'-',trav:tv.length?(tv.reduce((a,b)=>a+b,0)/tv.length*57.3).toFixed(1):'-',trav95:tv.length?(tv.sort((a,b)=>a-b)[Math.floor(tv.length*.95)]*57.3).toFixed(0):'-',wandNow:(wn/F).toFixed(2),wandMax:wmax,wandCap:Math.floor(N*ZCR.wcap/100),wandOver:wover,wandMin:(wst/Math.max(1,N)*100/(O.secs/60)).toFixed(1),wandSec:wst?(wn/60/wst).toFixed(1):'-',wEnds:Object.entries(wends).map(([k,v])=>k+':'+v).join(' ')||'-',left:zs.length,ends:Object.entries(ends).map(([k,v])=>k+':'+v).join(' ')||'-'}}
const rows=[];for(const s of DEF)if(SC[s])rows.push(run(s));
const K=(O.cols||'name,N,arrive50,arrive90,contact,sides,behind,stacked,spd,flankers,switches,turn,turnAll,bites,gap,sideArr,fkSide,stuck,lockstep,burst95,ball,sec250,ahead,react50,reactSd,groups,bigGrp,dispNow,dispMin,ends').split(',');
LOG('map '+O.map+' ('+(typeof HS!='undefined'&&HS&&HS.CM||'built-in '+mapId)+', '+WW+'×'+WH+') · '+O.n+' zombies ('+O.mix+') · '+O.secs+' s · player '+O.move+' · seed '+O.seed);
const CW=K.map(k=>Math.max(k.length,...rows.map(r=>String(r[k]).length))+2);LOG(K.map((k,i)=>String(k).padEnd(CW[i])).join(''));for(const r of rows)LOG(K.map((k,i)=>String(r[k]).padEnd(CW[i])).join(''));
if(O.perf){const hr=()=>Number(process.hrtime.bigint())/1e6;
 for(const n of [O.n,O.n*4]){LOG('timing at '+n+' zombies (ms per frame, crowd step only):');
  for(const s of (O.only?DEF:['current','separation','both'])){Object.assign(ZCR,JSON.parse(JSON.stringify(ZCR0)),{soft:'off',sep:0,flank:'off',pred:'off',dist:'off',ipred:'off',rdel:'off',cong:'off',sds:'off',vds:'off',wan:'off'},SC[s]);Math.random=rng(O.seed);const c=setup();const n0=O.n;O.n=n;horde(c);O.n=n0;
   for(let f=0;f<60;f++){NOW_+=16;P.inv=9;P.hp=P.mx;upd(1/60)}
   let tS=0,tA=0;const z0=zSep,a0=zSpreadA;zSep=function(dt){const t=hr();z0(dt);tS+=hr()-t};zSpreadA=function(z,T,a,dt){const t=hr();const r=a0(z,T,a,dt);tA+=hr()-t;return r};
   const F=300,t1=hr();for(let f=0;f<F;f++){NOW_+=16;P.inv=9;P.hp=P.mx;upd(1/60)}const tot=hr()-t1;zSep=z0;zSpreadA=a0;
   LOG('  '+s.padEnd(11)+' push-apart '+(tS/F).toFixed(3)+'  heading '+(tA/F).toFixed(3)+'  whole update '+(tot/F).toFixed(2)+'  ('+zs.length+' zombies)')}}}
Math.random=R0;`;
H.runSuite(`const LOG=m=>console.log(m);` + code, { width: 1280 });
