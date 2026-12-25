//# world/s5-dayzero-4.js — Day Zero (map 28), fourth part: what moves and glows: this map's own tick (dzrTick), the cells of the white hall and who is in them, mist, water, belts, the film (Dec 25, 2026)
// One state for the run (dzrS(), world/s5-dayzero.js: fresh with every new map). Without a raid (Free Play, the Workshop) the place is simply open: the cells' glass is gone.
Object.assign(SF,{
 // glass: a crack that runs, the whole pane going, a knuckle on it
 dzrcrk:(t,d)=>{for(let i=0;i<9;i++){const u=t+i*i*.006+rnd(0,.012);noise(u,.018+i*.002,.34-i*.024,d,'highpass',3200+i*240)}osc('triangle',2100,1300,t,.09,.10,d);osc('sine',4200,3600,t+.05,.16,.05,d);return .5},
 dzrglass:(t,d)=>{noise(t,.10,.55,d,'highpass',1400,3800);noise(t+.03,.55,.20,d,'highpass',4200,7000,.8,.01);osc('sine',150,60,t,.14,.32,d);for(let i=0;i<13;i++){const f=rnd(1900,5600);osc('sine',f,f*.97,t+.04+rnd(0,.55),rnd(.08,.24),rnd(.02,.07),d)}return 1},
 dzrtap:(t,d)=>{for(const[u,v]of[[0,.30],[.13,.22]]){osc('sine',420,210,t+u,.05,v,d);noise(t+u,.02,v*.5,d,'bandpass',1500,900,2)}return .3}});
const DZRTK=[];   // f(S_, dt, R): everything that wants to run once a frame; R the raid's state or null
{const g0=gbTick;gbTick=function(dt){const r=g0.apply(this,arguments);if(dzrIs()&&mode=='play')try{dzrTick(dt)}catch(e){dzrSay('tick',e)}return r}}
function dzrTick(dt){const S_=dzrS(),R=raidE();S_.t+=dt;if(!S_.on){S_.on=1;S_.raid=R?1:0;for(const f of DZRTK0)try{f(S_,R)}catch(e){dzrSay('begin',e)}}for(const f of DZRTK)try{f(S_,dt,R)}catch(e){dzrSay('tick '+(f.name||''),e)}}
const DZRTK0=[];  // f(S_, R): once, at the first frame of a run
// a piece of the map by its id, as something that can change (world/wreck.js)
const dzrThing=id=>{const W_=wrkS();if(!W_)return null;const M=W_._dz||(W_._dz=new Map(W_.T.filter(t=>t.o&&t.o.id).map(t=>[t.o.id,t])));return M.get(id)||null};
const dzrNear=(x,y)=>{let b=null,d=1e9;for(const p of PL){if(!alive(p))continue;const q=Math.hypot(p.x-x,p.y-y);if(q<d){d=q;b=p}}return[b,d]};
// ================= the cells =================
// who is in which one: types (tables.js; 53 to 55: zombies/horror-numbers.js). Number 10 says VACANT, and one sees nobody in it; number 12 only smiles
const DZRWHO={n1:[0],n2:[1],n3:[9],n4:[9],n5:[0],n6:[0],n7:[2],n8:[1],n9:[0],n10:[55],n11:[2],n12:[54],n13:[0],s1:[1,1],s2:[1],s3:[0],s4:[2],s5:[4],s6:[0],s7:[53],s8:[0],s9:[1],s10:[5,5],s11:[]};
// see: from how far they look; tap: how near the glass one has to come; go: px a second; crk: s from the first crack until it goes; gap: s between two that go; ahead: so far before him it cracks
const DZRCE={see:560,tap:120,go:34,crk:.62,gap:.38,ahead:250,wake:.25};
function dzrCells(S_){if(S_.cells)return S_.cells;const L=S_.cells=[];for(const c of DZRC){if(c.k[0]=='p')continue;const n=c.side=='n';L.push({k:c.k,r:c.r,n,cx:(c.r[0]+c.r[2])/2,gy:n?c.r[3]+6:c.r[1]-6,sy:n?-1:1,st:c.k=='s11'?2:0,t:0,z:[],w:DZRWHO[c.k]||[],tp:1+dzrR(c.r[0],c.r[1],401)*3})}return L}
const dzrCellPut=c=>{c.w.forEach((t,i)=>{const x=c.cx+(c.w.length>1?(i-.5)*44:0),y=c.n?c.r[1]+124:c.r[3]-62;let z=null;try{z=t>50&&HRRSP[t]?HRRSP[t](x,y,1,{a:c.n?Math.PI/2:-Math.PI/2})[0]:mk(t,x,y)}catch(e){dzrSay('cell '+c.k,e)}if(!z)return;z.x=x;z.y=y;z.ri=0;z.rT=0;z.dzc=c.k;raidHold(z,'stand',c.n?Math.PI/2:-Math.PI/2);z.rd.lk=1e9;zs.push(z);c.z.push(z)})};
// the glass of one goes: first it cracks (all of a sudden), then it is gone and whoever was behind it is not
function dzrCellCrack(c){if(c.st)return;c.st=1;c.t=0;const t=dzrThing('cell-'+c.k);if(t)wrkSwap(t,.4);sfx('dzrcrk',c.cx,c.gy,1)}
function dzrCellBurst(c,quiet){if(c.st==2)return;c.st=2;const t=dzrThing('cell-'+c.k);if(t)wrkSwap(t,.7);if(quiet)return;const W_=c.r[2]-c.r[0];sfx('dzrglass',c.cx,c.gy,1);shk=Math.max(shk,.12);wrkBits(26,c.r[0]+6,c.gy-4,c.r[2]-6,c.gy+4,84,c.n?Math.PI/2:-Math.PI/2,260,WRKMT.glass.C,'shard');dzrShards(c.cx,c.gy+(c.n?34:-30),W_*.46,30,c.cx);for(const z of c.z)if(z.rd){raidWakeZ(z,DZRCE.wake);z.rz='cells';z.ky=(c.n?1:-1)*150}}
// broken glass on the floor, painted into the ground
function dzrShards(x,y,rx,ry,sd){wrkGround(g=>{for(let i=0;i<46;i++){const a=dzrR(i,sd,411)*6.283,d=Math.sqrt(dzrR(i,sd,412)),px=x+Math.cos(a)*d*rx,py=y+Math.sin(a)*d*ry,l=2+dzrR(i,sd,413)*7,e=dzrR(i,sd,414)*3.14;g.save();g.translate(px,py);g.rotate(e);g.fillStyle='rgba(20,50,46,.25)';g.fillRect(-l/2+.8,-.4,l,2.4);g.fillStyle=['rgba(224,250,242,.9)','rgba(170,226,208,.85)','rgba(255,255,255,.95)'][i%3];g.beginPath();g.moveTo(-l/2,1.2);g.lineTo(l/2,.6);g.lineTo(l*.1,-1.6-dzrR(i,sd,415)*2);g.fill();g.restore()}})}
DZRTK0.push((S_,R)=>{if(R)return;for(const c of dzrCells(S_))dzrCellBurst(c,1);for(const k of['pcell1','pcell2','pcell3']){const t=dzrThing(k);if(t)wrkSwap(t,.7)}});
DZRTK.push(function dzrCellTick(S_,dt,R){if(!R)return;const L=dzrCells(S_),near=PL.some(p=>alive(p)&&/^(hall|decon|wardp|mailp|c4n|lobby)$/.test(p.rz||''))||!!R.x;
 if(near&&!S_.cin){S_.cin=1;for(const c of L)if(c.st<2){for(const z of c.z)if(z.hp>0&&!zs.includes(z))zs.push(z);if(!c.put){c.put=1;dzrCellPut(c)}}}
 else if(!near&&S_.cin){S_.cin=0;const G=new Set();for(const c of L)if(c.st<2)for(const z of c.z)G.add(z);zs=zs.filter(z=>!G.has(z))}   // (nobody there to see them: they wait outside of the count of the living)
 if(!near)return;const open=R.fl.has('cellsopen')&&!R.x;S_.cgap=Math.max(0,(S_.cgap||0)-dt);
 for(const c of L){if(c.st==1){c.t+=dt;if(c.t>=DZRCE.crk)dzrCellBurst(c);continue}if(c.st==2||!c.z.length)continue;const[p,d]=dzrNear(c.cx,c.gy);if(!p||d>DZRCE.see)continue;
  // on the way back: one after the other, a little ahead of whoever walks
  if(open&&S_.cgap<=0&&c.cx>2040&&p.rz=='hall'&&Math.abs(p.x-c.cx)<DZRCE.ahead&&p.x<c.cx+DZRCE.ahead){S_.cgap=DZRCE.gap;dzrCellCrack(c);continue}
  const at=d<DZRCE.tap;c.z.forEach((z,i)=>{if(!z.rd||z.hp<=0)return;const T=ZT[z.t],r=Math.min(T.r||8,20);z.rd.a=Math.atan2(p.y-z.y,p.x-z.x);z.rd.lk=1e9;
   // it comes to the glass and goes along with him on its side of it
   const tx=at?cl(p.x+(c.z.length>1?(i-.5)*36:0),c.r[0]+r+6,c.r[2]-r-6):c.cx+(c.z.length>1?(i-.5)*44:0),ty=at?(c.n?c.r[3]-3:c.r[1]+30):(c.n?c.r[1]+124:c.r[3]-62),dx=tx-z.x,dy=ty-z.y,l=Math.hypot(dx,dy);if(l>2){const v=Math.min(l,DZRCE.go*(at?1.5:.8)*dt);z.x+=dx/l*v;z.y+=dy/l*v;z.dzw=1}else z.dzw=0;
   if(at&&l<10&&i==0){c.tp-=dt;if(c.tp<=0){c.tp=(c.k=='n8'?.7:1.6)+Math.random()*2;const n=c.k=='n8'?2:1;for(let j=0;j<n;j++)setTimeout(()=>{if(dzrIs())sfx('dzrtap',z.x,c.gy,.8)},j*190);z.atk=.2;rg.push({x:z.x+rnd(-8,8),y:c.gy-(c.n?26:20),l:.3,m:.3,r:9,c:'rgba(255,255,255,.7)'})}}})}});
// (in the end, when everything burns: all that are still shut)
const dzrCellsAll=()=>{const S_=dzrS();for(const c of dzrCells(S_))if(c.st<2){const vis=Math.abs(c.cx-PL[0].x)<1000&&PL[0].y<700;dzrCellBurst(c,!vis);for(const z of c.z)z.rd&&raidWakeZ(z,.2+Math.random())}};
