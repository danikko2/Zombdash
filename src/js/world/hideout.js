//# world/hideout.js — a boss's hideout: a building that stays shut until wave 20, when its garage doors roll up and the boss walks out
// The Boss hideout feature (CMFEAT 'hideout', world/kit-core.js) is a box round a building: on Dave's House, the neighbor's
// garage, where Bill waits. From the start of every run until wave 20:
//   - its garage doors (walls of style Garage door on the box) stay shut, as garage doors always are;
//   - its doorways (doorway, automatic doors, open roll-up door) are locked: a solid blocker in WL (nobody walks in, nothing is
//     shot in), drawn as a shut door (world/perspective.js asks hdLock);
//   - its roof stays down on a 2.5D map, however close a player comes (pvFade asks hdFade), so nobody sees inside;
//   - nothing spawns inside it (it's added to the no-spawn boxes; nothing can walk there either).
// When wave 20 starts, in any mode, hdOpen() rolls the garage doors up (HDC.t s; halfway up they and the doorways stop being
// solid) and they stay open for the rest of the run. In the campaign the wave-20 survivor boss starts inside (svSpawn asks
// hdBoss), waits for the doors, and walks out of the garage door nearest the players (svUpd runs hdExit until he's out).
// build() makes HS afresh for each run, so every run starts with it shut. The map file is never changed.
const HDC={t:1.4,v:80};   // seconds the garage doors take to roll up; the boss's walking speed coming out (px/s)
// from cmFeatHS (after WL = cmColl(d)): HS.HID = the box, its garage doors (with their WL entries), its doorways (with the
// blockers put in WL for them)
function hdMake(d){const f=(d.feats||[]).find(q=>q.f=='hideout'&&q.w>0&&q.h>0);if(!f)return;
 const on=w=>w.x<f.x+f.w+6&&w.x+w.w>f.x-6&&w.y<f.y+f.h+6&&w.y+w.h>f.y-6,same=(e,w)=>e[0]===w.x&&e[1]===w.y&&e[2]===w.w&&e[3]===w.h;
 const G=[],Dw=[];for(const w of d.walls||[]){if(!(w.w>0&&w.h>0)||!on(w))continue;const s=CMWI[w.s]||CMWI.wall;
  if(w.s=='garage'){const e=WL.find(q=>same(q,w)),hz=w.w>=w.h,mx=w.x+w.w/2,my=w.y+w.h/2;G.push({x:w.x,y:w.y,w:w.w,h:w.h,c:w.c,e,nx:hz?0:mx>f.x+f.w/2?1:-1,ny:hz?my>f.y+f.h/2?1:-1:0})}
  else if(s.walk){const e=[w.x,w.y,w.w,w.h,0,'hd'];WL.push(e);Dw.push({x:w.x,y:w.y,w:w.w,h:w.h,e})}}
 const fl=(d.areas||[]).find(a=>a.a=='floor'&&a.x<f.x+f.w&&a.x+a.w>f.x&&a.y<f.y+f.h&&a.y+a.h>f.y);
 HS.HID={x:f.x,y:f.y,w:f.w,h:f.h,cx:f.x+f.w/2,cy:f.y+f.h/2,G,D:Dw,fc:fl&&fl.c||'#8d8d8d',open:0,k:0,t:0,un:0};
 const B=[f.x,f.y,f.x+f.w,f.y+f.h];HS.NS=(HS.NS||[]).concat([B])}
// is this wall (one of the map's) one of the hideout's? its garage door record, or doorway record
const hdSame=(a,w)=>a.x===w.x&&a.y===w.y&&a.w===w.w&&a.h===w.h;
function hdGd(w){const H=HS&&HS.HID;return H?H.G.find(g=>hdSame(g,w)):null}
// a locked doorway (drawn shut)?  how far up a garage door is (0 shut … 1 up)?
function hdLock(w){const H=HS&&HS.HID;return!!(H&&!H.un&&H.D.some(q=>hdSame(q,w)))}
function hdUp(w){const H=HS&&HS.HID;return H&&H.open&&hdGd(w)?H.k:0}
// the roof over it stays down until it opens (world/perspective.js pvFade)
function hdFade(V){const H=HS&&HS.HID;if(!H||H.open)return;for(const r of V.R)if(r.F.in(H.cx,H.cy))r.a=1}
// wave 20 (waves-and-shop.js nextWave): up go the doors
function hdOpen(){const H=HS&&HS.HID;if(!H||H.open||wave<20)return;H.open=1;H.t=0;H.k=0;sfx('gdoor',H.cx,H.cy,.9)}
// every frame (svTick): the doors rolling up; halfway, they and the doorways stop being solid and the walk grid is redone
function hdTick(dt){const H=HS&&HS.HID;if(!H||!H.open||H.k>=1&&H.un)return;H.t+=dt;H.k=Math.min(1,H.t/HDC.t);
 // dust shaken off the doors as they go up
 if(H.k<1&&Math.random()<dt*30)for(const g of H.G){const u=Math.random(),x=g.ny?g.x+u*g.w:g.x+g.w/2+g.nx*6,y=g.nx?g.y+u*g.h:g.y+g.h/2+g.ny*6;pt.push({x,y,vx:g.nx*30+rnd(-15,15),vy:g.ny*30+rnd(-25,0),l:.5,c:'#b8a88a'})}
 if(!H.un&&H.k>=.5){H.un=1;const R=new Set([...H.G.map(g=>g.e),...H.D.map(q=>q.e)].filter(Boolean));WL=WL.filter(e=>!R.has(e));grid()}}
// the ground under its doors: an open garage door shows its threshold (the floor and the rolled-up door's tracks); a locked
// doorway on a flat map shows a shut door (on a 2.5D map the wall faces draw both)
function hdDrawS(){const H=HS&&HS.HID;if(!H)return;
 for(const q of H.D)if(!H.un&&!(HS.PV)){X.fillStyle='#16111c';X.fillRect(q.x,q.y,q.w,q.h);X.fillStyle='#7a5a3a';X.fillRect(q.x+1,q.y+1,q.w-2,q.h-2)}
 if(H.open)for(const g of H.G){X.globalAlpha=Math.min(1,H.k*1.5);X.fillStyle=H.fc;X.fillRect(g.x,g.y,g.w,g.h);if(CMWI.rollup)CMWI.rollup.f(X,g.x,g.y,g.w,g.h,g.c||'#e8e4d8');X.globalAlpha=1}}
// the boss that waits inside (svSpawn): where he starts and how he comes out. Bosses that drive, fly or ride stay as they were.
// He comes out of the garage door nearest the players: from a spot deep enough inside to be out of sight, through its middle,
// to a spot outside.
function hdBoss(ci){const H=HS&&HS.HID;if(!H||!H.G.length||[6,7,13,14,16,19].includes(ci))return null;
 const L=PL.filter(alive),near=g=>Math.min(...(L.length?L:[P]).map(p=>Math.hypot(p.x-(g.x+g.w/2),p.y-(g.y+g.h/2))));
 const free=(x,y)=>x>16&&y>16&&x<WW-16&&y<WH-16&&!wlAt(x,y).some(w=>w[5]!=='hd'&&!H.G.some(q=>q.e===w)&&x>w[0]-14&&x<w[0]+w[2]+14&&y>w[1]-14&&y<w[1]+w[3]+14);
 // the nearest door with room inside it (a car parked behind one door sends him to the other)
 for(const g of H.G.slice().sort((a,b)=>near(a)-near(b))){const gx=g.x+g.w/2,gy=g.y+g.h/2,nx=g.nx,ny=g.ny,dep=g.w>=g.h?H.h:H.w;
  let s0=null;for(let s=Math.min(90,dep-24);s>=28;s-=6)if(free(gx-nx*s,gy-ny*s)){s0=s;break}
  if(s0==null)continue;let so=80;while(so>30&&!free(gx+nx*so,gy+ny*so))so-=10;
  return{x:gx-nx*s0,y:gy-ny*s0,ex:{s:0,i:0,p:[{x:gx,y:gy},{x:gx+nx*so,y:gy+ny*so}]}}}
 return null}
// coming out (svUpd, until z.hx is gone): out of reach while still inside, waiting for the doors, then walking out; at the door
// he says his line (Bill's, bosses/bill.js); outside he starts to fight (Bill jogs over first, z.hj, until he sees a player)
function hdExit(z,dt){const X_=z.hx,H=HS&&HS.HID,inside=H&&z.x>H.x&&z.x<H.x+H.w&&z.y>H.y&&z.y<H.y+H.h;if(inside)z.iv=Math.max(z.iv,.1);
 if(X_.s==0){if(!H||H.k>=1){X_.s=1}return null}
 const p=X_.p[X_.i],dx=p.x-z.x,dy=p.y-z.y,dd=Math.hypot(dx,dy);z.lk=1;z.fa=Math.atan2(dy,dx);
 if(dd<4){X_.i++;if(X_.i==1&&typeof blOut=='function')blOut(z);if(X_.i>=X_.p.length){z.hx=null;z.lk=0;z.hj=1;z.cd=Math.max(z.cd,.8);z.ab=Math.max(z.ab,1.2)}return null}
 return[Math.atan2(dy,dx),Math.min(HDC.v,dd/dt),0]}
Object.assign(SF,{
// a garage door rolling up: a motor's hum and the panels rattling up the tracks
gdoor:(t,d)=>{osc('sawtooth',60,72,t,1.4,.05,d,.08);osc('square',120,130,t,1.4,.02,d,.08);for(let i=0;i<14;i++)noise(t+i*.1+Math.random()*.03,.05,.07,d,'bandpass',700+Math.random()*500,0,4);noise(t+1.38,.08,.18,d,'lowpass',500);return 1.5}});
