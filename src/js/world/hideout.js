//# world/hideout.js — boss hideouts: rooms or buildings that stay shut (and dark) until the boss, or his machine, comes out
// The Boss hideout feature (CMFEAT 'hideout', world/kit-core.js) is a box round a building or a room. What waits inside (option
// w): 'boss', the wave-20 survivor boss (on Dave's House, the neighbor's garage, where Bill waits; on Zombville General a small
// room on the north corridor, where Dr. Watts waits), or 'lsm', Dr. Watts's Life Support 3000 (a room by the lab on Zombville
// General; the owner's ask, Nov 30). A map can have one of each. From the start of every run until it opens:
//   - its garage doors (walls of style Garage door on the box) stay shut, as garage doors always are;
//   - its doorways (doorway, automatic doors, open roll-up door) are locked: a solid blocker in WL (nobody walks in, nothing is
//     shot in), drawn as a shut door (world/perspective.js asks hdLock);
//   - its roof stays down on a 2.5D map, however close a player comes (pvFade asks hdFade), so nobody sees inside;
//   - it is blacked out: the light map is dark over the box (world/kit-lighting.js cmLight asks hdDark) until whoever waits
//     inside has come out, then it lights up as normal over a second;
//   - nothing spawns inside it (it's added to the no-spawn boxes; nothing can walk there either).
// A boss hideout opens when wave 20 starts, in any mode (hdOpen): its garage doors roll up (HDC.t s; halfway up they and the
// doorways stop being solid) or, with no garage door, its doorways open. In the campaign the wave-20 survivor boss starts inside
// (svSpawn asks hdBoss), waits for the doors, and walks out of the garage door, or the doorway, nearest the players (svUpd runs
// hdExit until he's out). The machine's hideout opens when Dr. Watts reaches half health (bosses/watts.js asks hdLsm): the machine
// waits for its doors, then drives out and along the corridors to him (hdPath). Each stays open for the rest of the run.
// build() makes HS afresh for each run, so every run starts with them shut. The map file is never changed.
const HDC={t:1.4,v:80,lt:1};   // seconds the doors take to open; the boss's walking speed coming out (px/s); seconds to light up
// from cmFeatHS (after WL = cmColl(d)): HS.HIDS = the hideouts (box, role, garage doors with their WL entries, doorways with the
// blockers put in WL for them, role: 'boss' or 'lsm'); HS.HID = the boss's
function hdMake(d){const F=(d.feats||[]).filter(q=>q.f=='hideout'&&q.w>0&&q.h>0);if(!F.length)return;HS.HIDS=[];
 for(const f of F){const role=f.o&&f.o.w=='lsm'?'lsm':'boss';if(HS.HIDS.some(H=>H.role==role))continue;
  const on=w=>w.x<f.x+f.w+6&&w.x+w.w>f.x-6&&w.y<f.y+f.h+6&&w.y+w.h>f.y-6,same=(e,w)=>e[0]===w.x&&e[1]===w.y&&e[2]===w.w&&e[3]===w.h;
  const G=[],Dw=[];for(const w of d.walls||[]){if(!(w.w>0&&w.h>0)||!on(w))continue;const s=CMWI[w.s]||CMWI.wall;
   if(w.s=='garage'){const e=WL.find(q=>same(q,w)),hz=w.w>=w.h,mx=w.x+w.w/2,my=w.y+w.h/2;G.push({x:w.x,y:w.y,w:w.w,h:w.h,c:w.c,e,nx:hz?0:mx>f.x+f.w/2?1:-1,ny:hz?my>f.y+f.h/2?1:-1:0})}
   else if(s.walk){const e=[w.x,w.y,w.w,w.h,0,'hd'];WL.push(e);const hz=w.w>=w.h,mx=w.x+w.w/2,my=w.y+w.h/2;Dw.push({x:w.x,y:w.y,w:w.w,h:w.h,e,nx:hz?0:mx>f.x+f.w/2?1:-1,ny:hz?my>f.y+f.h/2?1:-1:0})}}
  const fl=(d.areas||[]).find(a=>a.a=='floor'&&a.x<f.x+f.w&&a.x+a.w>f.x&&a.y<f.y+f.h&&a.y+a.h>f.y);
  // what is blacked out: the floor inside (its walls and its shut door stay in view), on a 2.5D map less a strip along the
  // bottom, where the front wall stands in front of it
  let dr=fl?[Math.max(fl.x,f.x),Math.max(fl.y,f.y),Math.min(fl.x+fl.w,f.x+f.w),Math.min(fl.y+fl.h,f.y+f.h)]:[f.x+8,f.y+8,f.x+f.w-8,f.y+f.h-8];if(d.pv)dr[3]=Math.max(dr[1]+8,dr[3]-Math.min(36,(dr[3]-dr[1])/3));
  HS.HIDS.push({role,x:f.x,y:f.y,w:f.w,h:f.h,cx:f.x+f.w/2,cy:f.y+f.h/2,G,D:Dw,fc:fl&&fl.c||'#8d8d8d',dr:[dr[0],dr[1],dr[2]-dr[0],dr[3]-dr[1]],open:0,k:0,t:0,un:0,out:0,lt:0});
  HS.NS=(HS.NS||[]).concat([[f.x,f.y,f.x+f.w,f.y+f.h]])}
 HS.HID=HS.HIDS.find(H=>H.role=='boss')||null}
const hdAll=()=>HS&&HS.HIDS||[];
const hdIn=(H,x,y,m=0)=>x>H.x-m&&x<H.x+H.w+m&&y>H.y-m&&y<H.y+H.h+m;
// is this wall (one of the map's) one of the hideouts'? its garage door record
const hdSame=(a,w)=>a.x===w.x&&a.y===w.y&&a.w===w.w&&a.h===w.h;
function hdGd(w){for(const H of hdAll()){const g=H.G.find(g=>hdSame(g,w));if(g)return[H,g]}return null}
// a locked doorway (drawn shut)?  how far up a garage door is (0 shut … 1 up)?
function hdLock(w){return hdAll().some(H=>!H.un&&H.D.some(q=>hdSame(q,w)))}
function hdUp(w){const r=hdGd(w);return r&&r[0].open?r[0].k:0}
// the roof over each shut one stays down (world/perspective.js pvFade)
function hdFade(V){for(const H of hdAll()){if(H.open)continue;for(const r of V.R)if(!r.nv&&r.F.in(H.cx,H.cy))r.a=1}}
// the dark over the shut ones, and over the open ones until they've lit up ([x, y, w, h, how dark]; world/kit-lighting.js);
// not under a roof of its own (Bill's garage: its roof stays down instead)
function hdDark(){const R=[],V=HS&&HS.PV;for(const H of hdAll())if(H.lt<1&&!(V&&V.R.some(r=>!r.nv&&r.F.in(H.cx,H.cy))))R.push([...H.dr,.97*(1-H.lt)]);return R.length?R:null}
// opening: the boss's at wave 20 (waves-and-shop.js nextWave); the machine's when Watts asks (hdLsm)
function hdOpenH(H){if(!H||H.open)return;H.open=1;H.t=0;H.k=0;sfx(H.G.length?'gdoor':'edoor',H.cx,H.cy,.9)}
function hdOpen(){if(wave<20)return;hdOpenH(HS&&HS.HID)}
// every frame (svTick): the doors opening; halfway, they and the doorways stop being solid and the walk grid is redone; the
// lights coming on once whoever was inside is out
function hdTick(dt){for(const H of hdAll()){if(H.out&&H.lt<1)H.lt=Math.min(1,H.lt+dt/HDC.lt);if(!H.open||H.k>=1&&H.un)continue;H.t+=dt;H.k=Math.min(1,H.t/HDC.t);
 // dust shaken off garage doors as they go up
 if(H.k<1&&Math.random()<dt*30)for(const g of H.G){const u=Math.random(),x=g.ny?g.x+u*g.w:g.x+g.w/2+g.nx*6,y=g.nx?g.y+u*g.h:g.y+g.h/2+g.ny*6;pt.push({x,y,vx:g.nx*30+rnd(-15,15),vy:g.ny*30+rnd(-25,0),l:.5,c:'#b8a88a'})}
 if(!H.un&&H.k>=.5){H.un=1;const R=new Set([...H.G.map(g=>g.e),...H.D.map(q=>q.e)].filter(Boolean));WL=WL.filter(e=>!R.has(e));grid()}
 // nobody waits inside (no boss this run, or not the campaign): it lights up once it is open
 if(H.k>=1&&!H.wt)H.out=1}}
// the ground under its doors: an open garage door shows its threshold (the floor and the rolled-up door's tracks); a locked
// doorway on a flat map shows a shut door (on a 2.5D map the wall faces draw both)
function hdDrawS(){for(const H of hdAll()){
 for(const q of H.D)if(!H.un&&!(HS.PV)){X.fillStyle='#16111c';X.fillRect(q.x,q.y,q.w,q.h);X.fillStyle='#7a5a3a';X.fillRect(q.x+1,q.y+1,q.w-2,q.h-2)}
 if(H.open)for(const g of H.G){X.globalAlpha=Math.min(1,H.k*1.5);X.fillStyle=H.fc;X.fillRect(g.x,g.y,g.w,g.h);if(CMWI.rollup)CMWI.rollup.f(X,g.x,g.y,g.w,g.h,g.c||'#e8e4d8');X.globalAlpha=1}}}
// the way out of a hideout by its door g (a garage door or a doorway, with its outward normal): from a spot deep enough inside to
// be out of sight, through its middle, to a spot outside; free(x,y) says a spot is clear for something r px wide
function hdWay(H,g,r){const free=(x,y)=>x>16&&y>16&&x<WW-16&&y<WH-16&&!wlAt(x,y).some(w=>w[5]!=='hd'&&!H.G.some(q=>q.e===w)&&x>w[0]-r&&x<w[0]+w[2]+r&&y>w[1]-r&&y<w[1]+w[3]+r);
 const gx=g.x+g.w/2,gy=g.y+g.h/2,nx=g.nx,ny=g.ny,dep=g.w>=g.h?H.h:H.w;
 let s0=null;for(let s=Math.min(90,dep-24);s>=28;s-=6)if(free(gx-nx*s,gy-ny*s)){s0=s;break}
 if(s0==null)return null;let so=80;while(so>30&&!free(gx+nx*so,gy+ny*so))so-=10;
 return{x:gx-nx*s0,y:gy-ny*s0,ex:{s:0,i:0,p:[{x:gx,y:gy},{x:gx+nx*so,y:gy+ny*so}]}}}
// the boss that waits inside (svSpawn): where he starts and how he comes out. Bosses that drive, fly or ride stay as they were,
// and so does Dr. Watts at a garage (he only waits in a room with a doorway). He comes out of the door nearest the players.
function hdBoss(ci){const H=HS&&HS.HID;if(!H||[6,7,13,14,16].includes(ci))return null;const Dr=H.G.length?H.G:H.D;if(!Dr.length||ci==19&&H.G.length)return null;
 const L=PL.filter(alive),near=g=>Math.min(...(L.length?L:[P]).map(p=>Math.hypot(p.x-(g.x+g.w/2),p.y-(g.y+g.h/2))));
 // the nearest door with room inside it (a car parked behind one door sends him to the other)
 for(const g of Dr.slice().sort((a,b)=>near(a)-near(b))){const w=hdWay(H,g,14);if(w){H.wt=1;return w}}
 return null}
// coming out (svUpd, until z.hx is gone): out of reach while still inside, waiting for the doors, then walking out; at the door
// he says his line (Bill's, bosses/bill.js); outside he starts to fight (Bill jogs over first, z.hj, until he sees a player)
function hdExit(z,dt){const X_=z.hx,H=HS&&HS.HID,inside=H&&hdIn(H,z.x,z.y);if(inside)z.iv=Math.max(z.iv,.1);
 if(X_.s==0){if(!H||H.k>=1){X_.s=1}return null}
 const p=X_.p[X_.i],dx=p.x-z.x,dy=p.y-z.y,dd=Math.hypot(dx,dy);z.lk=1;z.fa=Math.atan2(dy,dx);
 if(dd<4){X_.i++;if(X_.i==1&&typeof blOut=='function')blOut(z);if(X_.i>=X_.p.length){z.hx=null;z.lk=0;z.hj=1;z.cd=Math.max(z.cd,.8);z.ab=Math.max(z.ab,1.2);if(H)H.out=1}return null}
 return[Math.atan2(dy,dx),Math.min(HDC.v,dd/dt),0]}
// Dr. Watts at half health (bosses/watts.js wtP3): the machine's hideout opens and the machine sets off from inside it, out of
// the doorway nearest him: {h: the hideout, x, y: where it starts, ex: the doorway and the spot outside it}; null without one
function hdLsm(z){const H=hdAll().find(H=>H.role=='lsm'&&!H.open);if(!H)return null;const Dr=H.G.length?H.G:H.D;
 for(const g of Dr.slice().sort((a,b)=>Math.hypot(z.x-(a.x+a.w/2),z.y-(a.y+a.h/2))-Math.hypot(z.x-(b.x+b.w/2),z.y-(b.y+b.h/2)))){const w=hdWay(H,g,24);if(w){H.wt=1;hdOpenH(H);return{h:H,x:w.x,y:w.y,ex:w.ex.p}}}
 H.wt=0;hdOpenH(H);return null}
// the way along the corridors from (x0,y0) to (x1,y1) on the walk grid: the squares' middles where it turns, then (x1,y1)
function hdPath(x0,y0,x1,y1){if(typeof bfsCore!='function'||!bl||!gw)return[{x:x1,y:y1}];const F=new Int16Array(gw*gh),Q=new Int32Array(gw*gh);bfsCore(F,Q,bl,gw,gh,cl(x1/gs|0,0,gw-1),cl(y1/gs|0,0,gh-1));
 let i=cl(x0/gs|0,0,gw-1),j=cl(y0/gs|0,0,gh-1);if(F[j*gw+i]<0)return[{x:x1,y:y1}];const P_=[];let pd=null;
 for(let n=0;n<4000&&F[j*gw+i]>0;n++){let bi=i,bj=j,bd=F[j*gw+i];for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const a=i+di,b=j+dj;if(a<0||b<0||a>=gw||b>=gh)continue;const v=F[b*gw+a];if(v>=0&&v<bd){bd=v;bi=a;bj=b}}
  if(bi==i&&bj==j)break;const d=(bi-i)+','+(bj-j);if(d!==pd&&pd!==null)P_.push({x:i*gs+gs/2,y:j*gs+gs/2});pd=d;i=bi;j=bj}
 P_.push({x:x1,y:y1});return P_}
Object.assign(SF,{
// a garage door rolling up: a motor's hum and the panels rattling up the tracks
gdoor:(t,d)=>{osc('sawtooth',60,72,t,1.4,.05,d,.08);osc('square',120,130,t,1.4,.02,d,.08);for(let i=0;i<14;i++)noise(t+i*.1+Math.random()*.03,.05,.07,d,'bandpass',700+Math.random()*500,0,4);noise(t+1.38,.08,.18,d,'lowpass',500);return 1.5}});
