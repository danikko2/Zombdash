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
//   flankers     how many there were; switches = side changes per flanker per minute; turn = their heading change (rad/s);
//                turnAll = the same for every zombie more than 80 px away (how much the crowd as a whole wobbles)
const H = require('./lib/headless');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d };
const O = { map: arg('map', 'open'), n: +arg('n', 130), secs: +arg('secs', 30), move: arg('move', 'still'), seed: +arg('seed', 7), mix: arg('mix', 'std'), perf: +arg('perf', 0),
  from: arg('from', 'ring'), set: JSON.parse(arg('set', '{}')), only: arg('only', '') };
process.argv[2] = require('path').join(H.ROOT, 'index.html');
const code = `
const O=${JSON.stringify(O)};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const R0=Math.random,ZCR0=JSON.parse(JSON.stringify(ZCR));
const SC={current:{soft:'off',sep:0,flank:'off',pred:'off'},separation:{soft:'on',sep:.25},flanking:{flank:'on'},both:{soft:'on',sep:.25,flank:'on'}};
function setup(){setGM('f');mapId=O.map=='open'?6:+O.map;sel=0;start();zs=[];toSp=1e12;
 if(O.map=='open'){WL.length=0;grid();P.x=WW/2;P.y=WH/2}
 P.hp=P.mx=1e9;return{x:P.x,y:P.y}}
function horde(c){const mix=O.mix=='walkers'?[0]:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,2,2,4];let g=0;
 while(zs.length<O.n&&g++<O.n*200){const a=O.from=='east'?(Math.random()-.5)*1.047:Math.random()*6.283,d=420+Math.random()*380,x=c.x+Math.cos(a)*d,y=c.y+Math.sin(a)*d;
  if(x<20||y<20||x>WW-20||y>WH-20||fdBad(x,y))continue;if(wlAt(x,y).some(w=>x>w[0]&&x<w[0]+w[2]&&y>w[1]&&y<w[1]+w[3]))continue;
  const t=mix[Math.random()*mix.length|0],z=mk(t,x,y);if(t===0)z.fkr=Math.random();zs.push(z)}}
function run(name){Object.assign(ZCR,JSON.parse(JSON.stringify(ZCR0)),{soft:'off',sep:0,flank:'off',pred:'off'},SC[name],name!='current'?O.set:{});Math.random=rng(O.seed);const c=setup();horde(c);
 const N=zs.length,first={},F=60*O.secs,reach=z=>(ZT[z.t].cr||ZT[z.t].r)+8;let gap=0,gapN=0,sideA=0,fkN=0,fkS=0,fkB=0,stuck=0;let t0=-1,fr=0,cont=0,sides=0,beh=0,behN=0,stk=0,sp=0,spN=0,sw=0,turn=0,turnN=0,ta=0,taN=0;const lastA=new Map();
 const last=new Map(),side=new Map();let pa=0;
 let bites=0;for(let f=0;f<F;f++){NOW_+=16;const hp0=P.hp;
  if(O.move=='circle'){pa+=1/60*.9;const nx=c.x+Math.cos(pa)*150,ny=c.y+Math.sin(pa)*150;P.vxs=nx-P.x;P.vys=ny-P.y;P.x=nx;P.y=ny}else{P.x=c.x;P.y=c.y}
  const before=new Map(zs.map(z=>[z,[z.x,z.y]]));upd(1/60);const T=f/60;if(P.hp<hp0)bites++;P.hp=P.mx;P.dn=0;P.dead=0;
  for(const z of zs){const d=Math.hypot(z.x-P.x,z.y-P.y);if(d<60&&first[zs.indexOf(z)]==null)first[zs.indexOf(z)]=T;
   if(d<60&&first[zs.indexOf(z)]===T){let q=Math.atan2(z.y-P.y,z.x-P.x);const isW=z.t===0&&z.fkr!==undefined&&z.fkr*100<ZCR.fpct;
    if(Math.abs(q)>Math.PI/3)sideA++;if(isW){fkN++;if(Math.abs(q)>Math.PI/3)fkS++;if(Math.abs(q)>Math.PI*2/3)fkB++}}
   const b=before.get(z);if(b&&!(z.un>0)&&!(z.ri>0)){const m=Math.hypot(z.x-b[0],z.y-b[1])*60,v=ZT[z.t].sp*DSP()*(z.spm||1);if(d>80&&m>1){sp+=Math.min(2,m/v);spN++}}
   if(b&&d>80&&!(z.un>0)){const h=Math.atan2(z.y-b[1],z.x-b[0]),l=lastA.get(z);if(l!=null){let q=h-l;while(q>Math.PI)q-=6.283;while(q<-Math.PI)q+=6.283;ta+=Math.abs(q)*60;taN++}lastA.set(z,h)}
   if(z.fkr!==undefined&&z.fkr*100<ZCR.fpct&&ZCR.flank=='on'){const h=Math.atan2(z.y-(b?b[1]:z.y),z.x-(b?b[0]:z.x)),l=last.get(z);if(l!=null&&b&&d>80){let q=h-l;while(q>Math.PI)q-=6.283;while(q<-Math.PI)q+=6.283;turn+=Math.abs(q)*60;turnN++}last.set(z,h);
    const s=side.get(z);if(s!=null&&z.fks&&s!=z.fks)sw++;if(z.fks)side.set(z,z.fks)}}
  for(const z of zs)if(z.un>0)stuck++;
  if(f%10==0){const far=zs.filter(z=>Math.hypot(z.x-P.x,z.y-P.y)>150);for(const z of far){let m=1e9;for(const w of far)if(w!==z){const q=Math.hypot(w.x-z.x,w.y-z.y);if(q<m)m=q}if(m<1e9){gap+=m;gapN++}}}
  if(t0<0&&Object.keys(first).length)t0=T;if(t0<0)continue;fr++;
  cont+=zs.filter(z=>Math.hypot(z.x-P.x,z.y-P.y)<reach(z)).length;
  const oc=new Set();let nb=0,bb=0;const hd=Math.atan2(P.vys||0,P.vxs||1);
  for(const z of zs){const dx=z.x-P.x,dy=z.y-P.y,d=Math.hypot(dx,dy);if(d<90){oc.add(Math.floor((Math.atan2(dy,dx)+Math.PI)/(Math.PI/4))%8);nb++;let q=Math.atan2(dy,dx)-hd;while(q>Math.PI)q-=6.283;while(q<-Math.PI)q+=6.283;if(Math.abs(q)>Math.PI/3)bb++}}
  sides+=oc.size;if(nb){beh+=bb/nb;behN++}
  for(let i=0;i<zs.length;i++)for(let j=i+1;j<zs.length;j++){const a=zs[i],b=zs[j];if(Math.abs(a.x-b.x)<4&&Math.abs(a.y-b.y)<4&&Math.hypot(a.x-b.x,a.y-b.y)<4)stk++}}
 const ar=Object.values(first).sort((a,b)=>a-b),q=p=>ar.length>=Math.ceil(N*p)?ar[Math.ceil(N*p)-1].toFixed(1):'>'+O.secs;
 const fk=zs.filter(z=>z.fkr!==undefined&&z.fkr*100<ZCR.fpct&&ZCR.flank=='on').length;
 return{name,N,arrive50:q(.5),arrive90:q(.9),contact:(cont/Math.max(1,fr)).toFixed(2),sides:(sides/Math.max(1,fr)).toFixed(2),behind:O.move=='circle'?(100*beh/Math.max(1,behN)).toFixed(0)+'%':'-',
  stacked:(stk/Math.max(1,fr)).toFixed(2),spd:(sp/Math.max(1,spN)).toFixed(3),flankers:fk,switches:fk?(sw/fk/(O.secs/60)).toFixed(2):'-',turn:turnN?(turn/turnN).toFixed(2):'-',turnAll:taN?(ta/taN).toFixed(2):'-',bites:(bites/(O.secs/60)).toFixed(0),gap:(gap/Math.max(1,gapN)).toFixed(1),sideArr:(100*sideA/Math.max(1,ar.length)).toFixed(0)+'%',stuck:(stuck/F).toFixed(2),fkSide:fkN?(100*fkS/fkN).toFixed(0)+'%/'+(100*fkB/fkN).toFixed(0)+'%':'-'}}
const rows=[];for(const s of Object.keys(SC))if(!O.only||O.only.split(',').includes(s))rows.push(run(s));
const K=['name','N','arrive50','arrive90','contact','sides','behind','stacked','spd','flankers','switches','turn','turnAll','bites','gap','sideArr','fkSide','stuck'];
LOG('map '+O.map+' · '+O.n+' zombies ('+O.mix+') · '+O.secs+' s · player '+O.move+' · seed '+O.seed);
LOG(K.map(k=>String(k).padEnd(11)).join(''));for(const r of rows)LOG(K.map(k=>String(r[k]).padEnd(11)).join(''));
if(O.perf){const hr=()=>Number(process.hrtime.bigint())/1e6;
 for(const n of [O.n,O.n*4]){LOG('timing at '+n+' zombies (ms per frame, crowd step only):');
  for(const s of ['current','separation','both']){Object.assign(ZCR,JSON.parse(JSON.stringify(ZCR0)),SC[s]);Math.random=rng(O.seed);const c=setup();const n0=O.n;O.n=n;horde(c);O.n=n0;
   for(let f=0;f<60;f++){NOW_+=16;P.inv=9;P.hp=P.mx;upd(1/60)}
   let tS=0,tA=0;const z0=zSep,a0=zSpreadA;zSep=function(dt){const t=hr();z0(dt);tS+=hr()-t};zSpreadA=function(z,T,a,dt){const t=hr();const r=a0(z,T,a,dt);tA+=hr()-t;return r};
   const F=300,t1=hr();for(let f=0;f<F;f++){NOW_+=16;P.inv=9;P.hp=P.mx;upd(1/60)}const tot=hr()-t1;zSep=z0;zSpreadA=a0;
   LOG('  '+s.padEnd(11)+' push-apart '+(tS/F).toFixed(3)+'  heading '+(tA/F).toFixed(3)+'  whole update '+(tot/F).toFixed(2)+'  ('+zs.length+' zombies)')}}}
Math.random=R0;`;
H.runSuite(`const LOG=m=>console.log(m);` + code, { width: 1280 });
