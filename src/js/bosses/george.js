//# bosses/george.js — George and Gill, Port Mortem's survivor boss: a goofy marine biologist on the shoulders of the sea monster he raised; the scene that shuts the ring, the fight, the monster's flight into the sea and the way out by fishing boat (Dec 23, 2026)
// ---------- George (29) and Gill (both names stand-ins, the owner's words: "we're gonna call him George, just as a stand-in name … some kind of like marine biologist with glasses … just one
// mutant like aquatic zombie … that is really big … think like a lake monster") ----------
// Wave 20 of the port does not begin by itself: the yard is quiet until everyone still standing is inside the perimeter (PRTRG.per, world/s5-port-4.js). Then, as a scene (SCENE: the camera goes along,
// black bars, nobody can move or be hurt): the monster leaps out of the harbour, lands between the northern stacks and runs a lap round the yard's middle, ramming the blocks; their top boxes come
// down and shut the ring. The fight is inside it. A life lost: the ring is still shut, everyone stands in it again and the fight starts over, without the scene.
// The monster is the boss (in zs, type 15, ci 29); George only rides, talks and throws. Its attacks (GEC holds every number, Game Balance shows them all):
//   rush   it paws the ground and charges in a straight line (the lane is shown) until it hits the ring, and that stuns it: it takes more damage while it sees stars. Later it turns round and charges
//          again, twice, three times, before the wall gets it. A box lying in its way (toss) stops it too, for longer.
//   sweep  its tail all round, when someone stands too close
//   flop   up into the air and down on whoever its shadow follows; a ring of water runs out from there
//   jet    a deep breath, then a beam of water that follows its target slowly and pushes
//   toss   a box off one of the stacks, thrown; it stays where it lands (cover, and something to bait the rush into) until it is rammed or a fourth one comes
//   chum   George empties buckets of fish: slippery puddles, and the dead smell it: a few climb over the boxes
// Three moods by its health (GEC.p2, p3): 1 rush, flop, chum; 2 also jet and toss, two charges; 3 faster, three charges.
// Beaten it does not die: it panics, throws George off, runs through the wall to the small harbour, jumps in, breaks the footbridge over the way out and is gone. The hole is the players' way to the
// boats; George gives up, runs ahead and starts one. Everyone at the boat: it takes them out to sea, and the map is won (campaign only, as the boss is).
var GEO=null,SCENE=null;
// (GEC, every number of the encounter: bosses/george-numbers.js, loaded before Game Balance)
const GEOY=44;   // its feet are this far below its middle (z.y)
// what they say
const GEL={in1:['MAKE WAY! MAKE WAY!','He’s very excited!'],in2:['Fresh specimens, Gill!','Say hello!'],go:['Don’t worry!','He only wants to dissect you!'],m2:['You’re upsetting him!','He gets hiccups!'],m3:['Gill! Inside voice! …','No? All right. EAT THEM.'],st:[['No, no! The OTHER way!'],['That was a WALL, Gill!'],['Eyes front! Both of them!'],['He does that at home too.']],ch:[['Snack time!'],['Who wants chum?'],['It’s only four days old!']],ts:[['Special delivery!'],['Fragile! Ha!']],
 pn:['Gill? What’s wrong?','GILL! Not the WATER!'],a1:['Gill! GILL! …','He didn’t even look back.'],a2:['Eleven years I raised him.','In my bathtub.'],a3:['Fine. You win. I know','a boat that still floats.'],bo:['All aboard! She’s only','leaking a little!']};
const geoT=()=>performance.now()/1000,geoFx=z=>[z.x,z.y+GEOY],geoE=u=>{u=cl(u,0,1);return u*u*(3-2*u)},geoFeet=p=>[p.x,p.y+16];
const geoBoss=()=>zs.find(z=>z.gil&&z.hp>0)||null,geoMood=z=>{const k=z.hp/z.mh;return k>GEC.p2?1:k>GEC.p3?2:3};

// ================= where its feet can go: inside the ring =================
// each side of the floor (PRTRG.in): a point on it, the way in; a big body keeps further from the sides than from top and bottom
const geoSides=(()=>{let S=null;return()=>{if(S)return S;const P=PRTRG.in;return S=P.map((a,i)=>{const b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];return{a,b,n,m:34*Math.abs(n[0])+(n[1]>0?20:24)*Math.abs(n[1])}})}})();
function geoKeep(x,y,k=1){for(let i=0;i<3;i++)for(const s of geoSides()){const d=(x-s.a[0])*s.n[0]+(y-s.a[1])*s.n[1]-s.m*k;if(d<0){x-=s.n[0]*d;y-=s.n[1]*d}}return[x,y]}
// how far it can run from x, y along a, and the side it hits
function geoRay(x,y,a,k=1){const c=Math.cos(a),s=Math.sin(a);let L=2000,S=null;for(const e of geoSides()){const v=c*e.n[0]+s*e.n[1];if(v>=-1e-3)continue;const t=((x-e.a[0])*e.n[0]+(y-e.a[1])*e.n[1]-e.m*k)/-v;if(t<L){L=Math.max(0,t);S=e}}return{l:L,s:S,x:x+c*L,y:y+s*L}}
// the boxes that lie in the middle (thrown there): the first one along a line, w wide
function geoBoxOn(x,y,a,l,w){const R=prtRg();let best=null;if(!R)return null;const c=Math.cos(a),s=Math.sin(a);for(const b of R.T){if(!b.id||b.st!=1)continue;const dx=b.q.x-x,dy=b.q.y-y,u=dx*c+dy*s,v=Math.abs(-dx*s+dy*c),h=94*Math.abs(Math.sin(b.q.a-a))+27*Math.abs(Math.cos(b.q.a-a)),d=94*Math.abs(Math.cos(b.q.a-a))+27*Math.abs(Math.sin(b.q.a-a));if(v>h+w*.7||u<0||u-d>l)continue;if(!best||u-d<best.d)best={b,d:Math.max(0,u-d)}}return best}

// ================= the start =================
// wave 20 (svSpawn): the scene waits in the yard; after a lost life the ring is shut already
function geoTake(){const R=prtRg();if(!R||typeof cBossNow!='function'||cBossNow()!==29)return 0;SVB=1;SCENE=null;const again=R.st>0;GEO={ph:again?'again':'wait',t:0,R,G:null,W:[],P:[],J:null,B:[],th:2.2,am:0,ct:0};nzn=again?'GEORGE & GILL ARE STILL HERE':'IT IS TOO QUIET IN THE YARD';for(const p of PL)p.slk=1;
 // (its sheet is unpacked now, while nothing moves, not at its first leap)
 try{const I=mbArtImg('gill');if(I&&I.decode)I.decode().catch(()=>{})}catch(e){}
 if(again){geoLineUp(PL,2300,1800);const z=geoMake(2300,1470);z.scn=1;z.pose=['roar',2];svSay(z,GEL.go,2.4);sfx('gillroar',z.x,z.y)}return 1}
// (gil: George on the monster. Without it he is a survivor boss on foot like the others: the ring's blocks are not where they belong, so there is no encounter)
function geoMake(x,y){const D=SVS[29],k=(S.df?1.8:1)*BMP(),z={x,y:y-GEOY,t:15,ci:29,gil:1,hp:D.hp*k,k:0,kx:0,ky:0,spm:1,ph:2,h2:D.hp*k,bn:'GEORGE & GILL',fa:Math.PI/2,cd:1,ab:1,tr:[],hr:GEC.hr,wf:[GEOY,120,84],by:-132,gp:1.6,q:0,sw:0,md:1};z.mh=z.hp;zs.push(z);return z}
const geoLineUp=(L,x,y)=>L.forEach((p,i)=>{if(!p.dead){p.x=x+[-16,16,-44,44][i%4];p.y=y-16;p.eat=null}});
const geoIn=p=>{const r=PRTRG.per,f=geoFeet(p);return f[0]>r[0]&&f[0]<r[2]&&f[1]>r[1]&&f[1]<r[3]};
// where it comes out of the water: the gap between the ship and the quay, beside the crane
const GEOIN=[1935,696];
// ----- the lap: where its feet run, and which boxes come down where (the corners it rams) -----
const GEOLAP={P:[[2073,1226],[2090,1400],[2260,1430],[2540,1436],[2664,1540],[2704,1680],[2664,1800],[2540,1896],[2300,1910],[2130,1902],[1980,1868],[1914,1740],[1914,1590],[1984,1462],[2130,1428],[2300,1478]],hit:{3:1,4:2,6:3,7:4,9:5,10:6,12:7,13:8}};
const geoLap=(()=>{let C=null;return()=>{if(C)return C;const P=GEOLAP.P,O=[],at=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);let l=0;for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let k=0;k<12;k++){const t=k/12,p=[at(a[0],b[0],c[0],d[0],t),at(a[1],b[1],c[1],d[1],t)],q=O[O.length-1];if(q)l+=Math.hypot(p[0]-q[0],p[1]-q[1]);O.push([...p,l,k?0:GEOLAP.hit[i]||0])}}const e=P[P.length-1],q=O[O.length-1];l+=Math.hypot(e[0]-q[0],e[1]-q[1]);O.push([...e,l,0]);return C={O,L:l}}})();
function geoLapAt(s){const{O}=geoLap();let i=1;while(i<O.length-1&&O[i][2]<s)i++;const a=O[i-1],b=O[i],u=cl((s-a[2])/Math.max(.01,b[2]-a[2]),0,1);return{x:a[0]+(b[0]-a[0])*u,y:a[1]+(b[1]-a[1])*u,a:Math.atan2(b[1]-a[1],b[0]-a[0])}}
// a blow against a block: what comes down after it, dust, a jolt
function geoBlow(n,x,y){prtRgFall(prtRg(),n);shk=Math.max(shk,.42);sfx('prtbang',x,y,1);rg.push({x,y,l:.4,m:.4,r:80,c:'#d8d2c4'});for(let i=0;i<16;i++){const a=Math.random()*6.283,v=60+Math.random()*170;pt.push({x,y:y-20,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6-40,l:.5,c:i%3?'#8a8478':'#d8c25a'})}}
const geoSafe=()=>{for(const p of PL)if(!p.dead){p.inv=Math.max(p.inv||0,.58);p.eat=null}};
const geoCam=(x,y,k,dt)=>{if(!SCENE)return;const c=SCENE.cam;c.x+=(x-c.x)*Math.min(1,dt*k);c.y+=(y-c.y)*Math.min(1,dt*k)};

// ================= every frame while it is on (game/update.js, in place of the wave's timer) =================
// a scene shows about 720 px of the yard from top to bottom, however big the screen: closer on a big one, a step back on a phone; it comes closer and goes back smoothly (SCENE.out: on its way out).
// Split screen: every part follows the scene (camT), at its own size
const geoZoom=dt=>{const S=SCENE,h=drawW.z?drawW.H0:H,k=S.out?0:1;S.bar=cl((S.bar||0)+(k?dt*2.4:-dt*2.6),0,1);S.zk=cl((S.zk||0)+(k?dt*.9:-dt*1.5),0,1);S.z=S.z0+(cl(h/720,.7,1.6)-S.z0)*geoE(S.zk)},geoScn=()=>{const z=GEO&&GEO.v?GEO.v.z:1;return{z,z0:z,fz:1,cam:{x:P.x,y:P.y},bar:0}};
// a phone shows too little of the ring: the fight steps back (GEC.pz), and closer again after it
const geoBackOff=(E,dt)=>{if(MPn||SCENE)return;const h=drawW.z?drawW.H0:H,to=h<520&&E.ph=='fight'?GEC.pz:1;if(!E.v){if(to==1)return;E.v={z:1}}E.v.z+=(to-E.v.z)*Math.min(1,dt*2.4);if(to==1&&E.v.z>.995)E.v=null};
function geoUpd(dt){const E=GEO,R=E.R;E.t+=dt;toSp=0;bossQ=-1;const S_=PL.filter(alive);if(SCENE)geoZoom(dt);else geoBackOff(E,dt);
 // ---- quiet: far-off thuds until everyone is in the middle ----
 if(E.ph=='wait'){E.th-=dt;if(E.th<=0){E.th=3.4;shk=Math.max(shk,.09);sfx('gillstep',GEOIN[0],GEOIN[1],.8);for(let i=0;i<8;i++)pt.push({x:GEOIN[0]+rnd(-60,60),y:GEOIN[1]+rnd(-14,14),vx:rnd(-20,20),vy:-rnd(20,70),l:.6,c:'#9cc4ce'})}
  const n=S_.filter(geoIn).length;E.nin=n;if(S_.length&&n==S_.length&&!PL.some(p=>p.dn&&!p.dead)){E.ph='enter';E.t=0;E.sg=0;E.c0=S_.map(p=>[p,p.x,p.y]);SCENE=geoScn();music(null);sfx('gillfar',...GEOIN);zs=[];ep=[];bs=[];banner=0;nzn=''}return}
 if(E.ph=='enter'){geoScene(E,dt);return}
 // ---- after a lost life: it roars, and on with it ----
 if(E.ph=='again'){geoSafe();const z=geoBoss();if(z){z.pose=['roar',E.t<.25?1:2+(E.t*8|0)%2]}if(E.t>1.7){E.ph='fight';E.t=0;if(z){z.scn=0;z.pose=null;z.gp=.8}music('boss')}return}
 if(E.ph=='fight'){geoHaz(E,dt);E.am+=dt;if(!geoBoss()){/* gone some other way (a test, a cheat): as if it had fled */const f=geoMake(2560,1662);geoBeat(f)}return}
 if(E.ph=='panic'){geoHaz(E,0);geoFlee(E,dt);return}
 if(E.ph=='run'){geoHaz(E,dt);geoRun(E,dt,S_);return}
 if(E.ph=='sail')geoSail(E,dt)}
// ----- the scene: out of the water, the lap, the roar -----
function geoScene(E,dt){const t=E.t,k=GEC.sc;geoSafe();
 // everyone steps back to the middle while the camera looks away
 {const u=geoE(t/1.1);E.c0.forEach(([p,x,y],i)=>{if(p.dead)return;const tx=2300+[-16,16,-44,44][i%4],ty=1712;p.x=x+(tx-x)*u;p.y=y+(ty-y)*u;p.a=u<1?Math.atan2(ty-y,tx-x):Math.atan2((E.z?E.z.y:900)-p.y,(E.z?E.z.x:GEOIN[0])-p.x)})}
 if(E.sg==0){geoCam(2000,825,3.4,dt);shk=Math.max(shk,.05+.1*Math.min(1,t));if(Math.random()<dt*40)pt.push({x:GEOIN[0]+rnd(-50,50),y:GEOIN[1]+rnd(-14,14),vx:rnd(-30,30),vy:-rnd(30,120),l:.6,c:Math.random()<.5?'#cfe6ea':'#8fb8c4'});
  if(t>1.35/k){E.sg=1;E.s0=t;const z=E.z=geoMake(...GEOIN);z.scn=1;z.pose=['leap',1];z.fa=Math.PI/2;sfx('prtsplash',...GEOIN,1);sfx('gillroar',2073,900,.8);for(let i=0;i<46;i++){const a=Math.random()*6.283,v=60+Math.random()*240;pt.push({x:GEOIN[0],y:GEOIN[1],vx:Math.cos(a)*v,vy:Math.sin(a)*v*.5-120,l:.5+Math.random()*.5,c:i%3?'#cfe6ea':'#5d8d9c'})}rg.push({x:GEOIN[0],y:GEOIN[1],l:.7,m:.7,r:110,c:'#bfe0e6'})}return}
 const z=E.z;if(!z)return;
 if(E.sg==1){const T=1.15/k,u=Math.min(1,(t-E.s0)/T);z.x=GEOIN[0]+(2073-GEOIN[0])*Math.pow(u,1.6);z.y=GEOIN[1]+(1226-GEOIN[1])*u-GEOY;z.alt=155*Math.sin(Math.PI*Math.min(1,u*.96+.04))-(1-Math.min(1,u*8))*40;z.pose=['leap',u<.45?1:u<.96?2:3];geoCam(2030,825+(1240-825)*Math.pow(u,1.5),7,dt);if(u>=1){z.alt=0;E.sg=2;E.s0=t;z.pose=['leap',3];geoSlam(z.x,z.y+GEOY,120,0);shk=.7;geoBlow(0,2073,1290)}return}
 if(E.sg==2){geoCam(2073,1300,5,dt);if(t-E.s0>.42/k){E.sg=3;E.s=0;E.li=1;z.pose=null;z.run=1;svSay(z,GEL.in1,2.3)}return}
 if(E.sg==3){const{O,L}=geoLap(),s0=E.s;E.s=Math.min(L,E.s+dt*640*k*(E.s>L-190?.62:1));const q=geoLapAt(E.s);z.x=q.x;z.y=q.y-GEOY;z.fa=q.a;for(const o of O)if(o[3]&&o[2]>s0&&o[2]<=E.s){const m=PRTRG.mid,d=Math.hypot(o[0]-m[0],(o[1]-m[1])*1.3)||1;geoBlow(o[3],o[0]+(o[0]-m[0])/d*62,o[1]+(o[1]-m[1])/d*62)}
  geoStep(z,dt);geoCam(q.x*.6+2300*.4,q.y*.6+1662*.4,5,dt);if(E.s>=L){E.sg=4;E.s0=t;z.run=0;z.fa=Math.PI/2;prtRgShut();const R=E.R;prtRgSeal(R);z.pose=['roar',0]}return}
 // it stands before them and bellows; whose monster this is
 if(E.sg==4){const u=t-E.s0;geoCam(2300,1560,5,dt);z.pose=['roar',u<.22?0:u<.4?1:2+(u*9|0)%2];if(u>.3&&!E.ro){E.ro=1;sfx('gillroar',z.x,z.y);svSay(z,GEL.in2,2.1);E.nm=2.3}if(u>.3&&u<1.5){shk=Math.max(shk,.16);if(Math.random()<dt*50)pt.push({x:z.x+rnd(-16,16),y:z.y-20,vx:rnd(-60,60),vy:rnd(40,160),l:.5,c:'#bfe6d8'})}
  if(u>2.2/k){E.sg=5;E.s0=t}return}
 {const u=(t-E.s0)/.75;SCENE.out=1;z.pose=['walk',0];geoCam(P.x,P.y,6+u*10,dt);if(u>=1){SCENE=null;E.ph='fight';E.t=0;z.scn=0;z.pose=null;z.gp=.9;svSay(z,GEL.go,2.4);music('boss');banner=0}}}
// footfalls while it runs
function geoStep(z,dt){z.st_=(z.st_||0)-dt;if(z.st_<=0){z.st_=.19;sfx('gillstep',z.x,z.y,.8,.05);shk=Math.max(shk,.07);for(let i=0;i<5;i++)pt.push({x:z.x+rnd(-30,30),y:z.y+GEOY+rnd(-4,6),vx:rnd(-50,50)-Math.cos(z.fa)*40,vy:-rnd(10,50),l:.4,c:i%2?'#8a8478':'#9cc4ce'})}}

// ================= the fight =================
// what comes after what, in each mood; an attack that cannot work from here is passed over
const GEOR=[null,['rush','flop','rush','chum','flop'],['rush','jet','toss','rush','flop','chum'],['rush','flop','jet','rush','toss','chum','rush','jet']];
function svGeorge(z,Q,dt){const C=GEC;z.wh=Math.max(0,(z.wh||0)-dt);if(z.scn||!GEO)return;z.hr=C.hr;const md=geoMood(z);z.sw=(z.sw||0)-dt;
 // a new mood: it bellows, the dead come
 if(md>z.md){z.md=md;z.A={k:'mood',t:0};z.pose=['roar',0];svSay(z,md==2?GEL.m2:GEL.m3,2.8);sfx('gillroar',z.x,z.y);FT.push({x:z.x,y:z.y-150,t:md==2?'GILL IS UPSET!':'GILL HAS HAD ENOUGH!',c:'#ff8a5a',l:2});z.gs=0;geoDrops(md==2?3:4);return}
 const A=z.A,sp=[0,SVS[29].sp,C.s2,C.s3][md]*DSP(),[fx,fy]=geoFx(z),q=geoFeet(Q),dx=q[0]-fx,dy=q[1]-fy,d=Math.hypot(dx,dy);
 if(A){A.t+=dt;GEOA[A.k](z,A,dt,Q,d,md);return}
 // between attacks: after you, not too close; someone at its feet gets the tail
 z.gp-=dt;let a=Math.atan2(dy,dx);z.fa=geoTurn(z.fa,a,dt*3.4);const near=PL.some(p=>{const f=geoFeet(p);return alive(p)&&Math.hypot(f[0]-fx,(f[1]-fy)*1.25)<C.swR*.82});z.nr_=near?(z.nr_||0)+dt:0;
 if(z.nr_>.3&&z.sw<=0){geoGo(z,'sweep',Q);return}
 if(d>C.nr){const k=Math.min(1,(d-C.nr)/60);geoMove(z,a,sp*k,dt)}z.mvg=d>C.nr?1:0;geoTouch(z,34,C.tc);
 if(z.gp<=0&&alive(Q)){const L=GEOR[md];for(let i=0;i<L.length;i++){const k=L[(z.q+i)%L.length];if(k=='flop'&&d<90||k=='toss'&&!geoStock(z)||k=='rush'&&geoRay(fx,fy,a).l<130||k=='chum'&&zs.length>GEC.chM)continue;z.q=(z.q+i+1)%L.length;geoGo(z,k,Q);break}}}
const geoTurn=(a,b,k)=>{let d=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+cl(d,-k,k)},geoGap=z=>{z.A=null;z.pose=null;z.run=0;z.gp=[0,GEC.g1,GEC.g2,GEC.g3][z.md]*(.85+Math.random()*.3)};
function geoMove(z,a,v,dt){const[fx,fy]=geoFx(z);let[x,y]=geoKeep(fx+Math.cos(a)*v*dt,fy+Math.sin(a)*v*dt);const R=prtRg();for(const b of R?R.T:[]){if(!b.id||b.st!=1)continue;const c=Math.cos(b.q.a),s=Math.sin(b.q.a),u=(x-b.q.x)*c+(y-b.q.y)*s,w=-(x-b.q.x)*s+(y-b.q.y)*c;if(Math.abs(u)<94+30&&Math.abs(w)<27+24){const g=(27+24)*Math.sign(w||1);x+=-(g-w)*s;y+=(g-w)*c}}z.x=x;z.y=y-GEOY}
function geoTouch(z,r,dm,hit,a){const[fx,fy]=geoFx(z);for(const p of PL){if(!alive(p)||hit&&hit.has(p))continue;const f=geoFeet(p);if(Math.hypot(f[0]-fx,(f[1]-fy)*1.3)<r){const b=a==null?Math.atan2(f[1]-fy,f[0]-fx):a;if(p.inv<=0||hit){if(hit)hit.add(p);hitP(p,dm,b);geoPush(p,b,hit?70:26)}}}}
// the dead in its lane fly aside, the weak ones for good
function geoBowl(z,A,r){const[fx,fy]=geoFx(z);for(const q of zs.slice())if(q!==z&&q.hp>0&&!q.clb&&!(q.ri>0)&&!A.hit.has(q)&&!ZT[q.t].boss&&Math.hypot(q.x-fx,(q.y+16-fy)*1.3)<r+8){A.hit.add(q);const a=A.a+(Math.random()<.5?.9:-.9);hurt(q,14,0,0);q.kx=Math.cos(a)*620;q.ky=Math.sin(a)*620;sfx('hard',q.x,q.y,.7,.05)}}
// throw someone d px that way (along the walls, not through them)
function geoPush(p,a,d){for(let i=0;i<d;i+=6){p.x=cl(p.x+Math.cos(a)*6,10,WW-10);p.y=cl(p.y+Math.sin(a)*6,10,WH-10);push(p,9)}}
function geoGo(z,k,Q){const C=GEC,md=z.md,[fx,fy]=geoFx(z),q=geoFeet(Q);z.pose=null;z.run=0;z.A={k,s:0,t:0};const A=z.A;
 if(k=='rush'){A.n=[0,C.ruN1,C.ruN2,C.ruN3][md];A.w=C.ruW;sfx('gillsnort',z.x,z.y)}
 if(k=='sweep'){z.sw=C.swC;sfx('dashwarn',z.x,z.y,.7)}
 if(k=='flop')sfx('gillsnort',z.x,z.y);
 if(k=='jet'){A.a=Math.atan2(q[1]-fy,q[0]-fx);sfx('gillbreath',z.x,z.y)}
 if(k=='toss'){A.S=geoStock(z);if(!A.S){geoGap(z);return}}
 if(k=='chum'){A.n=[0,C.ch1,C.ch2,C.ch3][md];A.i=0;svSay(z,GEL.ch[Math.random()*GEL.ch.length|0],1.8)}}
const GEOA={
 mood(z,A,dt){z.iv=.1;z.pose=['roar',A.t<.2?0:A.t<.35?1:2+(A.t*9|0)%2];if(A.t<1)shk=Math.max(shk,.12);if(A.t>1.15)geoGap(z)},
 rush(z,A,dt,Q,d,md){const C=GEC,[fx,fy]=geoFx(z),q=geoFeet(Q);
  if(A.s==0){// it paws the ground, turns after you until the last quarter of a second; then the lane stands
   if(A.t<A.w-.24||A.a==null){A.a=geoTurn(A.a==null?z.fa:A.a,Math.atan2(q[1]-fy,q[0]-fx),dt*(A.a==null?99:5));z.fa=A.a}z.pose=['run',(A.t*9|0)%2?1:0];if(Math.random()<dt*24)pt.push({x:fx-Math.cos(A.a)*30+rnd(-14,14),y:fy+rnd(-4,8),vx:-Math.cos(A.a)*90+rnd(-30,30),vy:-Math.sin(A.a)*60-rnd(10,40),l:.4,c:'#8a8478'});
   const r=geoRay(fx,fy,A.a),b=geoBoxOn(fx,fy,A.a,r.l,C.ruR);A.L=b?b.d+8:r.l;A.b=b?b.b:null;if(A.t>=A.w){A.s=1;A.t=0;A.hit=new Set();z.pose=null;z.run=1;A.go=0;sfx('swoosh',z.x,z.y);sfx('gillroar',z.x,z.y,.6)}return}
  if(A.s==1){const v=(md>2?C.ruV3:C.ruV)*Math.min(1,.45+A.t*3),s=Math.min(v*dt,Math.max(0,A.L-A.go));A.go+=s;z.x+=Math.cos(A.a)*s;z.y+=Math.sin(A.a)*s;z.fa=A.a;geoStep(z,dt);geoTouch(z,C.ruR,C.ruD,A.hit,A.a+(Math.random()<.5?.8:-.8));geoBowl(z,A,C.ruR);
   if(A.go>=A.L-.5||A.t>2.4){z.run=0;const x=z.x+Math.cos(A.a)*46,y=z.y+GEOY-14+Math.sin(A.a)*30,b=A.b&&A.b.st==1&&A.b;shk=Math.max(shk,.5);sfx('prtbang',x,y,1);rg.push({x,y,l:.4,m:.4,r:80,c:'#d8d2c4'});for(let i=0;i<22;i++){const a=Math.random()*6.283,w=60+Math.random()*200;pt.push({x,y:y-24,vx:Math.cos(a)*w,vy:Math.sin(a)*w*.6-40,l:.45,c:i%3?'#8a8478':'#ffd84a'})}geoAmmo(x-Math.cos(A.a)*70,y-Math.sin(A.a)*60);
    if(b){geoSmash(b);A.n=0}A.n--;if(A.n>0){A.s=0;A.t=0;A.w=C.ruQ;A.a=null;A.b=null;return}
    A.s=2;A.t=0;A.T=b?C.ruB:C.ruS;z.pose=['stun',0];z.stn=A.T;svSay(z,GEL.st[Math.random()*GEL.st.length|0],1.7);sfx('gilldizzy',z.x,z.y);FT.push({x:z.x,y:z.y+GEOY+44,t:'STUNNED!',c:'#ffd84a',l:1.4})}return}
  z.stn=A.T-A.t;z.pose=['stun',[0,1,2,1][(A.t*5|0)%4]];if(A.t>=A.T){z.stn=0;geoGap(z)}},
 sweep(z,A){const C=GEC;if(A.s==0){z.pose=['sweep',0];if(A.t>=C.swW){A.s=1;A.t=0;A.a0=z.fa;A.hit=new Set();sfx('swipe',z.x,z.y);sfx('swoosh',z.x,z.y);shk=Math.max(shk,.15)}return}
  const u=A.t/.42;z.pose=['sweep',1];z.fa=A.a0+u*Math.PI*2.4;const[fx,fy]=geoFx(z);for(const p of PL)if(alive(p)&&!A.hit.has(p)){const f=geoFeet(p);if(Math.hypot(f[0]-fx,(f[1]-fy)*1.25)<C.swR){A.hit.add(p);const a=Math.atan2(f[1]-fy,f[0]-fx);hitP(p,C.swD,a);geoPush(p,a,C.swP)}}
  for(const q of zs)if(q!==z&&q.hp>0&&!q.clb&&Math.hypot(q.x-fx,q.y+16-fy)<C.swR){const a=Math.atan2(q.y-fy,q.x-fx);q.kx=Math.cos(a)*420;q.ky=Math.sin(a)*420}if(u>=1){z.fa=A.a0;geoGap(z)}},
 flop(z,A,dt,Q){const C=GEC,[fx,fy]=geoFx(z);if(A.s==0){z.pose=['leap',0];z.fa=geoTurn(z.fa,Math.atan2(Q.y+16-fy,Q.x-fx),dt*7);if(A.t>=C.flW){A.s=1;A.t=0;const k=Q.mv?.28:0,q=geoKeep(Q.x+Math.cos(Q.ma||0)*k*0,Q.y+16);A.f=[fx,fy];A.g=q;sfx('swoosh',z.x,z.y);sfx('gillroar',z.x,z.y,.5)}return}
  if(A.s==1){const u=Math.min(1,A.t/C.flT);// its shadow follows you for the first half
   if(u<.5&&alive(Q)){const q=geoKeep(Q.x,Q.y+16),v=170*dt,dx=q[0]-A.g[0],dy=q[1]-A.g[1],l=Math.hypot(dx,dy)||1;A.g=[A.g[0]+dx/l*Math.min(l,v),A.g[1]+dy/l*Math.min(l,v)]}
   z.x=A.f[0]+(A.g[0]-A.f[0])*u;z.y=A.f[1]+(A.g[1]-A.f[1])*u-GEOY;z.alt=C.flH*Math.sin(Math.PI*u);z.fa=Math.abs(A.g[0]-A.f[0])+Math.abs(A.g[1]-A.f[1])>20?Math.atan2(A.g[1]-A.f[1],A.g[0]-A.f[0]):z.fa;z.pose=['leap',u<.42?1:2];if(u>=1){z.alt=0;A.s=2;A.t=0;geoSlam(z.x,z.y+GEOY,C.flR,C.flD);for(const b of(prtRg()||{T:[]}).T.slice())if(b.st==1&&Math.hypot(b.q.x-z.x,b.q.y-z.y-GEOY)<96)geoSmash(b);GEO.W.push({x:z.x,y:z.y+GEOY,r:C.flR*.6,R:C.flX,hit:new Set()})}return}
  z.pose=['leap',3];if(A.t>.62)geoGap(z)},
 jet(z,A,dt,Q){const C=GEC,[fx,fy]=geoFx(z),g=Math.atan2(Q.y+16-fy,Q.x-fx);if(A.s==0){z.pose=['jet',0];if(A.t<C.jtW-.2)A.a=geoTurn(A.a,g,dt*4);z.fa=A.a;if(A.t>=C.jtW){A.s=1;A.t=0;sfx('gilljet',z.x,z.y);A.sf=.5}return}
  if(A.s==1){z.pose=['jet',1+(A.t*14|0)%2];if(alive(Q))A.a=geoTurn(A.a,g,dt*C.jtS*Math.PI/180);z.fa=A.a;A.sf-=dt;if(A.sf<=0){A.sf=.5;sfx('gilljet',z.x,z.y,.8)}const l=Math.min(C.jtR,geoRay(fx,fy,A.a,.2).l+16),b=geoBoxOn(fx,fy,A.a,l,C.jtB),L=A.l=b?b.d+10:l,ex=fx+Math.cos(A.a)*L,ey=fy+Math.sin(A.a)*L;A.e=[ex,ey];shk=Math.max(shk,.05);
   for(const p of PL)if(alive(p)){const f=geoFeet(p);if(svSegD(f[0],f[1],fx+Math.cos(A.a)*34,fy+Math.sin(A.a)*24,ex,ey)<C.jtB+8){hitP(p,C.jtD,null);const v=C.jtP*dt;p.x+=Math.cos(A.a)*v;p.y+=Math.sin(A.a)*v;push(p,9)}}
   for(const q of zs)if(q!==z&&q.hp>0&&!q.clb&&svSegD(q.x,q.y+16,fx,fy,ex,ey)<C.jtB+8){q.kx=Math.cos(A.a)*300;q.ky=Math.sin(A.a)*300}
   for(let i=0;i<2;i++)pt.push({x:ex+rnd(-14,14),y:ey-6+rnd(-8,8),vx:rnd(-120,120),vy:-rnd(20,130),l:.35,c:i%2?'#e6f6fa':'#8fd0e0'});if(A.t>=C.jtT){A.s=2;A.t=0}return}
  z.pose=['walk',0];if(A.t>.3)geoGap(z)},
 // to a stack, a box off it, up over its head, away
 toss(z,A,dt,Q){const C=GEC,[fx,fy]=geoFx(z),S_=A.S;if(A.s==0){const dx=S_.x-fx,dy=S_.y-fy,l=Math.hypot(dx,dy);z.fa=geoTurn(z.fa,Math.atan2(dy,dx),dt*9);z.run=1;if(l>8&&A.t<1.6){const v=Math.min(l,360*dt);z.x+=dx/l*v;z.y+=dy/l*v;geoStep(z,dt);return}z.run=0;A.s=1;A.t=0;z.fa=S_.a;z.pose=['throw',0];return}
  if(A.s==1){z.pose=['throw',0];z.fa=S_.a;if(A.t>.3){const R=GEO.R,b=prtBlkTake(R,S_.k,S_.j,S_.i);if(!b){geoGap(z);return}A.b=b;A.s=2;A.t=0;sfx('clank',z.x,z.y);shk=Math.max(shk,.12);svSay(z,GEL.ts[Math.random()*GEL.ts.length|0],1.5)}return}
  if(A.s==2){z.fa=geoTurn(z.fa,Math.atan2(Q.y+16-fy,Q.x-fx),dt*6);z.pose=['throw',A.t<C.tsW*.5?1:2];z.hold=A.b;
   // where it will come down is shown while it still aims
   if(A.t<C.tsW-.2||!A.g){const m=Q.mv&&Q.lx!=null?[(Q.x-Q.lx)/Math.max(dt,.008),(Q.y-Q.ly)/Math.max(dt,.008)]:[0,0],k=.45;A.g=geoKeep(Q.x+cl(m[0]*k,-70,70),Q.y+16+cl(m[1]*k,-70,70),1.2);A.ga=z.fa+Math.PI/2}
   if(A.t>=C.tsW){A.s=3;A.t=0;z.hold=null;z.pose=['throw',3];const b=A.b,h=geoHands(z),R=GEO.R,bx={k:b.k,n:b.n,dr:b.dr,tw:1,q:{x:z.x,y:z.y+GEOY,f:h,a:A.ga,r:0,p:0}},g=A.g;sfx('throw',z.x,z.y);sfx('swoosh',z.x,z.y);GEO.B.push({g,a:A.ga,t:0,T:C.tsT});prtFly(R,bx,{to:{x:g[0],y:g[1],f:0,a:A.ga},T:C.tsT,arc:90,roll:Math.random()<.5?0:1,wob:.3,on:b=>{geoTossed(b)}})}return}
  if(A.t>.45)geoGap(z)},
 chum(z,A,dt,Q){const C=GEC,[fx,fy]=geoFx(z),d=Math.hypot(Q.x-fx,Q.y+16-fy);z.fa=geoTurn(z.fa,Math.atan2(Q.y+16-fy,Q.x-fx),dt*3);if(d>C.nr)geoMove(z,z.fa,SVS[29].sp*.6,dt);z.mvg=d>C.nr?1:0;geoTouch(z,34,C.tc);if(A.t>=.45&&A.i<A.n){A.i++;A.t=0;z.thr=.35;const L=PL.filter(alive),q=L[A.i%Math.max(1,L.length)]||Q,a=Math.random()*6.283,r=A.i==1?20:60+Math.random()*70,g=geoKeep(q.x+Math.cos(a)*r,q.y+16+Math.sin(a)*r,1);GEO.P.push({f:[z.x,z.y+GEOY],h:112,g,t:0,T:.95,on:0,l:C.chT,sd:Math.random()*99});sfx('throw',z.x,z.y,.7)}if(A.i>=A.n&&A.t>.6){geoDrops(C.chZ+(z.md>2?1:0));geoGap(z)}}};
// how high its hands hold a box (its picture's own points: gill.json at)
const geoHands=()=>112*GEC.sz;
// a box to throw: the nearest block round the ring that still has one to spare on the side toward the middle
const GEOSTK=[['NB',1,0,2234,1366,-90],['NB',1,1,2428,1366,-90],['SB',0,0,2234,1960,90],['SB',0,1,2428,1960,90],['EN',2,0,2734,1560,0],['ES',2,0,2734,1764,0],['WB',1,1,1900,1620,180],['WB',2,1,1900,1700,180]];
function geoStock(z){const R=prtRg(),[fx,fy]=geoFx(z);let best=null;for(const[k,j,i,x,y,a]of GEOSTK){const L=R&&R.S[k]&&R.S[k].H[j];if(!L||!(L[i]>1))continue;const p=geoKeep(x,y),d=Math.hypot(p[0]-fx,p[1]-fy);if(!best||d<best.d)best={k,j,i,x:p[0],y:p[1],a:a*Math.PI/180,d}}return best}
function geoTossed(b){const E=GEO,R=prtRg();if(!R)return;b.tos=1;for(const o of R.T.slice())if(o.st==1&&Math.hypot(o.q.x-b.q.x,o.q.y-b.q.y)<112)geoSmash(o);R.T.push(b);const c=Math.cos(b.q.a),s=Math.sin(b.q.a);for(const p of PL)if(alive(p)){const f=geoFeet(p),u=(f[0]-b.q.x)*c+(f[1]-b.q.y)*s,v=-(f[0]-b.q.x)*s+(f[1]-b.q.y)*c;if(Math.abs(u)<108&&Math.abs(v)<42){const a=b.q.a+Math.PI/2*Math.sign(v||1);hitP(p,GEC.tsD,a);geoPush(p,a,46)}}if(E)E.B=E.B.filter(q=>Math.hypot(q.g[0]-b.q.x,q.g[1]-b.q.y)>4);while(R.T.length>GEC.tsN)geoSmash(R.T[0])}
// a box that lies in the middle bursts: sheets of steel, and it is gone
function geoSmash(b){const R=prtRg();if(!R)return;const i=R.T.indexOf(b);if(i>=0)R.T.splice(i,1);prtBxGone(R,b);b.st=9;const C=b.B?[b.B.C,b.B.dk,b.B.lt]:['#8a8478','#5a544c','#b8b0a0'];sfx('prtbang',b.q.x,b.q.y,1);sfx('prtcrack',b.q.x,b.q.y,.7);shk=Math.max(shk,.4);for(let i=0;i<(LMX?18:40);i++){const a=Math.random()*6.283,v=70+Math.random()*260;pt.push({x:b.q.x+rnd(-80,80)*Math.cos(b.q.a),y:b.q.y+rnd(-80,80)*Math.sin(b.q.a)-16,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7-60,l:.5+Math.random()*.4,c:C[i%3]})}geoAmmo(b.q.x,b.q.y,1)}
function geoSlam(x,y,r,dm){shk=Math.max(shk,.55);sfx('slam',x,y);sfx('prtsplash',x,y,.7);rg.push({x,y,l:.5,m:.5,r:r*1.15,c:'#bfe0e6'});for(let i=0;i<34;i++){const a=Math.random()*6.283,v=70+Math.random()*230;pt.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6-30,l:.5,c:i%3?'#cfe6ea':'#8a8478'})}if(dm)for(const p of PL)if(alive(p)){const f=geoFeet(p),d=Math.hypot(f[0]-x,(f[1]-y)*1.2);if(d<r){const a=Math.atan2(f[1]-y,f[0]-x);hitP(p,dm,a);geoPush(p,a,40)}}}
// ammunition out of the boxes
function geoAmmo(x,y,sure){const E=GEO;if(!E||E.ph!='fight')return;const n=DR.filter(d=>d.k=='am').length;if(n>=3||!(sure||E.am>GEC.amT||Math.random()<GEC.amP))return;E.am=0;const q=geoKeep(x,y,1.3),T=[];for(const p of PL)if(alive(p))for(const i of p.own||[])if(typeof AMT!='undefined'&&AMT[i])T.push(AMT[i]);DR.push({x:q[0],y:q[1]-16,k:'am',a:T[Math.random()*T.length|0]||'pa',l:16,ph:Math.random()*6})}
// the dead come over the boxes: they stand up there for a moment, then jump down (z.clb, as the roof's climbers: campaign/escape.js)
const GEOTOP=[[2196,2480,1330,0,-1],[2196,2480,2006,0,1],[2196,2480,1330,0,-1]],GEOTOP2=[[2200,2470,1330,0,-1],[2200,2470,2006,0,1],[1890,1890,1560,-1,0],[2966,2966,1840,-1,0],[3262,3290,1262,0,-1],[3262,3290,2098,0,1]];
function geoDrops(n,L=GEOTOP){for(let i=0;i<n;i++){if(zs.filter(z=>z.hp>0&&!ZT[z.t].sv).length>=(GEO&&GEO.ph=='fight'?GEC.chM:GEC.boM))return;const s=L[Math.random()*L.length|0],x=s[0]+Math.random()*(s[1]-s[0]),y=s[2]-16;let t=null;try{t=zPick()}catch(e){}const T=t!=null&&ZT[t]&&!ZT[t].boss&&!ZT[t].sv&&!ZT[t].gh&&(ZT[t].r||12)<17?t:0,z=mk(T,x,y);z.ri=z.rT=1.15+i*.16+Math.random()*.3;z.sf=4;z.clb={g29:1,x,y,nx:s[3],ny:s[4],h:118};zs.push(z)}}
{const u0=escClimbUpd,d0=escClimbDr;escClimbUpd=function(z,dt){if(!z.clb||!z.clb.g29)return u0(z,dt);z.ri-=dt;if(z.ri<=0){z.ri=0;z.clb=null;z.alt=0;sfx('hard',z.x,z.y,.9,.05);for(let k=0;k<9;k++)pt.push({x:z.x+rnd(-12,12),y:z.y+rnd(6,14),vx:rnd(-80,80),vy:-rnd(10,50),l:.32,c:'#8a8478'})}};
 escClimbDr=function(z){const C=z.clb;if(!C||!C.g29)return d0(z);const T=z.rT,l=z.ri,J=.42,ox=z.x,oy=z.y,up=l>J?Math.min(1,(T-l)/.35):1,u=l>J?0:1-l/J,b=C.ny>0?-26:0;z.x=C.x+C.nx*30*(1-u);z.y=C.y+C.ny*(30+b)*(1-u);const al=C.h*(1-u*u)-(1-up)*46;X.save();try{if(up<1){X.beginPath();X.rect(z.x-60,z.y-C.h-90,120,90+26);X.clip()}if(u>0){X.globalAlpha=.3;X.fillStyle='#000';X.beginPath();X.ellipse(C.x,C.y+18,12,4,0,0,7);X.fill();X.globalAlpha=1}X.translate(0,-al);z._rd=1;zDr(z)}finally{z._rd=0;z.x=ox;z.y=oy;X.restore()}}}
// ----- what lies about: buckets in the air, puddles, rings of water, warnings of boxes -----
function geoHaz(E,dt){const C=GEC;for(const p of PL)p.slk=1;for(const c of E.P){c.t+=dt;if(!c.on){if(c.t>=c.T){c.on=1;c.t=0;sfx('splat',c.g[0],c.g[1]);sfx('acid',c.g[0],c.g[1],.3);for(let i=0;i<16;i++){const a=Math.random()*6.283,v=40+Math.random()*120;pt.push({x:c.g[0],y:c.g[1],vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6-30,l:.4,c:['#b8504a','#d88a7a','#8a2f34'][i%3]})}for(const p of PL)if(alive(p)&&Math.hypot(p.x-c.g[0],p.y+16-c.g[1])<30)hitP(p,1,null)}continue}if(c.t<c.l)for(const p of PL)if(alive(p)&&Math.hypot(p.x-c.g[0],(p.y+16-c.g[1])*1.35)<C.chR)p.slk=C.chS}
 E.P=E.P.filter(c=>!c.on||c.t<c.l);for(const w of E.W){const r0=w.r;w.r+=C.flV*dt;for(const p of PL)if(alive(p)&&!w.hit.has(p)){const f=geoFeet(p),d=Math.hypot(f[0]-w.x,(f[1]-w.y)*1.25);if(d>r0-14&&d<w.r+6){w.hit.add(p);hitP(p,C.flE,Math.atan2(f[1]-w.y,f[0]-w.x))}}}E.W=E.W.filter(w=>w.r<w.R);for(const b of E.B)b.t+=dt;E.B=E.B.filter(b=>b.t<b.T+.1);
 for(const p of PL){p.lx=p.x;p.ly=p.y}}
// more damage while it is stunned; a flash when it is hit; at the end of its health it does not die
{const h0=hurt;hurt=function(z,d,kx,ky){if(z&&z.gil&&z.hp>0){if(z.stn>0)d*=GEC.sx;const hp=z.hp,r=h0.call(this,z,d,kx,ky);z.kx=z.ky=0;if(z.hp<hp)z.wh=.08;return r}return h0.apply(this,arguments)}}
{const p0=svPh;svPh=function(z){if(!z.gil)return p0(z);z.hp=1;z.iv=1e9;if(GEO&&GEO.ph=='fight')geoBeat(z);return 1}}

// ================= beaten: it runs for the sea =================
function geoBeat(z){const E=GEO,T=ZT[15];for(const q of zs)if(q!==z&&q.hp>0){q.hp=0;try{svPop(q)}catch(e){}}E.W=[];E.P=[];E.B=[];for(const p of PL)p.slk=1;ep=[];nq=[];kills++;P.k=(P.k||0)+1;try{pKill(z,T);zCash(T);gainXP(25)}catch(e){}
 z.hp=1;z.iv=1e9;z.scn=1;z.A=null;z.hold=null;z.alt=0;z.run=0;z.stn=0;z.pose=['stun',0];z.fled=1;E.z=z;E.ph='panic';E.t=0;E.sg=0;SVB=0;if(!E.R.st){prtRgShut(1)}SCENE=geoScn();music(null);sfx('gillpanic',z.x,z.y);FT.push({x:z.x,y:z.y-150,t:'GILL PANICS!',c:'#9be860',l:2.4});svSay(z,GEL.pn,2.6);
 // everybody the last box would lie on, or that it would run over, steps aside
 for(const b of E.R.T.slice())geoSmash(b);for(const p of PL)if(p.dn){p.dn=0;p.rv=0;p.hp=Math.max(1,Math.ceil(p.mx*.34));p.inv=2}sv()}
function geoFlee(E,dt){const t=E.t,z=E.z,k=GEC.sc,Y=1662;geoSafe();for(const p of PL)if(!p.dead){const f=geoFeet(p);if(Math.abs(f[1]-Y)<74&&f[0]>2120){const s=f[1]<Y?-1:1;p.y+=s*Math.min(200*dt,74-Math.abs(f[1]-Y))}}
 // it holds its head, sees that it is hurt, and turns on the spot, wailing
 if(E.sg==0){geoCam(z.x,z.y,5,dt);z.pose=t<.8?['stun',(t*6|0)%3]:['panic',(t*13|0)%geoN('panic')];if(t>=.8)z.fa+=dt*7;if(t>1.5/k){E.sg=1;E.s0=t;sfx('gillpanic',z.x,z.y);const[fx,fy]=geoFx(z);E.p=[[fx,fy],[cl(fx,2060,2360),fy+(Y-fy)*.55],[2420,Y],[2560,Y],[3288,Y]]}return}
 if(E.sg==1){z.pose=['panic',(t*15|0)%geoN('panic')];const q=E.p[1]||E.p[0],[fx,fy]=geoFx(z),dx=q[0]-fx,dy=q[1]-fy,l=Math.hypot(dx,dy),v=(fx>2500?620:430)*k*dt;if(l<=v){z.x=q[0];z.y=q[1]-GEOY;E.p.shift();if(E.p.length<2){E.sg=2;E.s0=t;z.pose=['dive',0];sfx('swoosh',z.x,z.y);sfx('gillpanic',z.x,z.y,.8)}}else{z.x+=dx/l*v;z.y+=dy/l*v;z.fa=Math.atan2(dy,dx)}geoStep(z,dt);geoCam(z.x+120,z.y+30,6,dt);
  // through the wall
  if(!E.br&&z.x>2742){E.br=1;prtRgBreak();shk=.8;sfx('prtbang',2830,Y,1);sfx('slam',2830,Y,1);for(let i=0;i<50;i++){const a=Math.random()*6.283,w=80+Math.random()*320;pt.push({x:2840+rnd(-40,60),y:Y+rnd(-70,70),vx:Math.cos(a)*w+80,vy:Math.sin(a)*w*.7-60,l:.5+Math.random()*.5,c:['#8a8478','#b8642c','#2f7178','#d8d2c4'][i%4]})}
   // and George stays behind
   E.G={x:z.x-14,y:Y+4,h:104,vx:-120,vy:26,vh:150,st:'fly',t:0,a:Math.PI,p:geoRig()};z.nog=1;z.sl=null}
  return}
 if(E.sg==2){const u=Math.min(1,(t-E.s0)/.72);z.x=3288+190*u;z.y=Y-GEOY;z.alt=70*Math.sin(Math.PI*u)-46*u*u;z.pose=['dive',u<.45?0:1];z.fa=0;geoCam(3420,Y,5,dt);if(u>=1){E.sg=3;E.s0=t;zs=zs.filter(q=>q!==z);E.w={x:3490,y:Y};geoSplash(3478,Y,1)}return}
 // a fin, a wake, straight for the way out; the footbridge
 if(E.sg==3){const w=E.w;w.x+=dt*260*k;geoCam(Math.min(3700,w.x+40),Y,4,dt);if(Math.random()<dt*60)pt.push({x:w.x-10+rnd(-8,8),y:Y+44*0+rnd(-6,6),vx:rnd(-60,-10),vy:rnd(-22,22),l:.7,c:Math.random()<.5?'#e6f6fa':'#9cc4ce'});if(!E.bd&&w.x>3836){E.bd=1;prtBridge()}if(w.x>4040){E.sg=4;E.s0=t;E.w=null}return}
 {const u=(t-E.s0)/.9;if(u<.25)return;const G=E.G;geoCam(G?G.x*.5+P.x*.5:P.x,G?G.y*.5+P.y*.5:P.y,7,dt);if(u>.7)SCENE.out=1;if(u>1.55){SCENE=null;geoFree(E)}}}
function geoSplash(x,y,k){sfx('prtsplash',x,y,k);shk=Math.max(shk,.35*k);for(let i=0;i<60*k;i++){const a=Math.random()*6.283,v=60+Math.random()*260;pt.push({x:x+rnd(-20,20),y:y+rnd(-10,10),vx:Math.cos(a)*v*.8,vy:Math.sin(a)*v*.4-150*Math.random(),l:.5+Math.random()*.6,c:i%3?'#e6f6fa':'#8fb8c4'})}for(const r of[60,110,150])rg.push({x,y,l:.5+r/300,m:.5+r/300,r,c:'#cfe6ea'})}

// ================= the way to the boat =================
// George: his own small figure (the rig's), walking by himself
const geoRig=()=>({ci:29,v:0,x:0,y:0,a:Math.PI,cur:(CH[29]||{}).w||0,mv:0,fk:0,rl:0,inv:0,cb:null,ng:1});
// the boat they leave on: the map's own (by her name)
const GEOBT={tx:'SOLE SURVIVOR',zone:[3440,1858,190,62],way:[[2760,1662],[3180,1690],[3252,1836],[3330,1908],[3500,1880]],deck:[3494,1822]};
function geoFree(E){E.ph='run';E.t=0;E.sp=GEC.boD;E.bt=0;E.ct=0;E.go=0;const G=E.G||(E.G={x:2700,y:1690,st:'sit',t:0,a:Math.PI,p:geoRig(),h:0});G.st='sit';G.t=0;G.h=0;KN={ci:29,x:G.x,y:G.y-18,t:0,fl:-1,own:1,ln:GEL.a1};music('boss')}
function geoRun(E,dt,S_){const G=E.G;E.ct+=dt;if(KN){KN.t+=dt;KN.x=G.x;KN.y=G.y-18}
 // what he has to say, then he gets up and shows the way
 if(G.st=='sit'){G.t+=dt;if(KN)KN.ln=G.t<2.6?GEL.a1:G.t<5?GEL.a2:GEL.a3;if(G.t>7||G.t>2.6&&PL.some(p=>alive(p)&&p.x>3000)){G.st='run';G.w=0;if(KN)KN=null;sfx('power',G.x,G.y,.5)}}
 else if(G.st=='run'){const q=GEOBT.way[G.w],dx=q[0]-G.x,dy=q[1]-G.y,l=Math.hypot(dx,dy),v=205*dt;G.p.mv=1;if(l<=v){G.x=q[0];G.y=q[1];if(++G.w>=GEOBT.way.length){G.st='aboard';G.p.mv=0;G.x=GEOBT.deck[0];G.y=GEOBT.deck[1];KN={ci:29,x:G.x,y:G.y-18,t:0,fl:1,own:1,ln:GEL.bo};sfx('boatup',G.x,G.y)}}else{G.x+=dx/l*v;G.y+=dy/l*v;G.a=Math.atan2(dy,dx)}}
 else if(G.st=='aboard'){G.a=Math.atan2(P.y-G.y,P.x-G.x);if(KN&&KN.t>4){KN.t=0}}
 // the dead: slowly, then faster
 E.sp-=dt;if(E.sp<=0){E.sp=Math.max(GEC.boB,GEC.boA-E.t*.03);geoDrops(E.t>14?2:1,GEOTOP2)}
 const z0=GEOBT.zone,In=p=>{const f=geoFeet(p);return f[0]>z0[0]&&f[0]<z0[0]+z0[2]&&f[1]>z0[1]&&f[1]<z0[1]+z0[3]},inz=S_.filter(In),dn=PL.some(p=>p.dn&&!p.dead);E.nin=inz.length;E.bt=S_.length&&inz.length==S_.length&&!dn?E.bt+dt:0;
 if(E.bt>=.35){E.ph='sail';E.t=0;KN=null;if(G.st!='aboard'){G.st='aboard';G.p.mv=0}for(const p of PL)if(!p.dead){p.ab=1;p.dn=0}SCENE=geoScn();geoCast(E);sfx('boatup',3540,1822);sfx('power');FT.push({x:3540,y:1700,t:'CAST OFF!',c:'#9be860',l:2.2})}}
const geoBack=()=>GEO.ph=='sea'?'BACK ON THE BOAT':GEO.ph=='run'?'BACK TO THE HOLE IN THE WALL':'BACK INTO THE RING',geoAgain=()=>GEO.ph=='sea'?'on the boat, with Gill still out there,':GEO.ph=='run'?'from the hole in the wall':'to fight George and Gill again';
// a life lost on the way: everyone at the hole in the wall again, the dead gone; never the boss again
function geoLife(){const E=GEO;LIVES--;LLB=3;zs=[];nq=[];ep=[];bs=[];pd=[];fr=[];rg=[];bossQ=-1;toSp=0;pend=0;BRK=null;E.sp=3;E.bt=0;E.t=0;PL.forEach((p,i)=>{p.dead=0;p.dn=0;p.rv=0;p.hp=p.mx;p.inv=3;p.eat=null;p.bn=0;p.dd=0;p.ab=0;p.slk=1;p.x=2640+[0,-30,0,-30][i%4];p.y=1650+[0,0,28,28][i%4]});P=PL[0];music('boss')}
{const l0=lifeLost;lifeLost=function(){if(GEO&&(GEO.ph=='run'||GEO.ph=='sail'||GEO.ph=='panic')){geoLife();return}return l0.apply(this,arguments)}}
// ----- the trip: she leaves the pier, turns out through the gap in the moles, and the coast is gone. Out there he comes up again: bosses/sea.js (seaStart); geoWin follows after that -----
const GEOSEA=[[3540,1822],[3552,1776],[3606,1730],[3700,1696],[3820,1674],[3980,1666],[4200,1672],[4460,1690]];
function geoCast(E){const V=HS&&HS.PV,o=(E.R.d.obj||[]).find(q=>q.k=='prttrawl'&&cmTxt(q.tx,18)==GEOBT.tx);E.b={x:o?o.x:3540,y:o?o.y:1822,a:0,bx:o?o.x:3540,by:o?o.y:1822,s:0,v:0,M:null};if(V&&V.PP&&o){const i=V.PP.findIndex(m=>m.v3&&Math.hypot(m.cx-o.x,m.cy-o.y)<3&&m.v3.h0<0);if(i>=0){E.b.M=V.PP[i].v3;V.PP.splice(i,1)}}for(const S of V&&V.PRT||[])for(const q of S.B||[])if(o&&q.x==o.x&&q.y==o.y)E.b.sh=q}
const geoSea=(()=>{let L=null;return s=>{if(!L){L=[[...GEOSEA[0],0]];const at=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);for(let i=0;i<GEOSEA.length-1;i++){const[a,b,c,d]=[GEOSEA[Math.max(0,i-1)],GEOSEA[i],GEOSEA[i+1],GEOSEA[Math.min(GEOSEA.length-1,i+2)]];for(let k=1;k<=10;k++){const p=[at(a[0],b[0],c[0],d[0],k/10),at(a[1],b[1],c[1],d[1],k/10)],q=L[L.length-1];L.push([...p,q[2]+Math.hypot(p[0]-q[0],p[1]-q[1])])}}}let i=1;while(i<L.length-1&&L[i][2]<s)i++;const a=L[i-1],b=L[i],u=cl((s-a[2])/Math.max(.01,b[2]-a[2]),0,1);return{x:a[0]+(b[0]-a[0])*u,y:a[1]+(b[1]-a[1])*u,a:Math.atan2(b[1]-a[1],b[0]-a[0])}}})();
function geoSail(E,dt){const b=E.b;for(const p of PL)if(!p.dead){p.inv=1e9+.045;p.eat=null}for(const z of zs)if(z.hp>0&&z.x>3300&&!(z.alt>4)&&z.y>1820&&z.x>3520&&Math.random()<dt*1.2){z.hp=0;geoSplash(z.x,1810,.3)}
 if(E.t>.9){b.v=Math.min(b.s<50?34:150,b.v+dt*(b.s<50?30:52));b.s+=b.v*dt;const q=geoSea(b.s),w=cl((b.s-60)/90,0,1);b.x=q.x;b.y=q.y;b.a=geoTurn(b.a,Math.max(-.42,q.a)*w,dt*.7);if(b.sh){b.sh.x=b.x;b.sh.y=b.y;b.sh.a=b.a}if(Math.random()<dt*40)pt.push({x:b.x-Math.cos(b.a)*88+rnd(-10,10),y:b.y-Math.sin(b.a)*88+rnd(-10,10)-10,vx:-Math.cos(b.a)*50+rnd(-20,20),vy:-Math.sin(b.a)*50+rnd(-20,20),l:.9,c:Math.random()<.6?'#e6f6fa':'#9cc4ce'})}
 E.rs=(E.rs||0)-dt;if(E.rs<=0){E.rs=.16;sfx('boatput',b.x,b.y,.6)}if(Math.random()<dt*9)sk.push({x:b.x+Math.cos(b.a)*38,y:b.y-70,vx:rnd(-8,4)-Math.cos(b.a)*b.v*.4,vy:-26-Math.random()*10,l:1.4,m:1.4});
 PL.forEach((p,i)=>{if(p.dead)return;p.x=b.x;p.y=b.y});geoCam(b.x+40,b.y-10,3,dt);if(b.s>420)E.fb=Math.min(1,(E.fb||0)+dt/1.5);if((E.fb||0)>=1&&!E.won){E.won=1;seaStart()}}
function geoWin(){for(const p of PL){p.ab=0;p.slk=1}campRec(29);const ci=29;SCENE=null;CWIN={ci,m:cCampId(),nx:campNx(),esc:2};over(1)}
{const h0=escCwH;escCwH=function(){const C=CWIN;if(!C||C.esc!==2)return h0();const own=(S.ac.un||[]).includes(29);return `<h2 style="color:var(--tox)">YOU GOT OFF THE MAINLAND!</h2><div class=cwin><canvas data-ch=29 width=84 height=96></canvas><div><b>The ${GEOBT.tx.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase())} made it across, a little chewed, with a rubber duck on the roof.</b><small>${own?CH[29].n+' has joined your survivors: play as him in Free Play. ':''}${C.nx!=null?'Next up: '+MP[C.nx].n+' ('+SEC[secOf(C.nx)].n+').':cBeat(S.ac)>=SORD.length?'You beat the whole campaign. Every map is open in free play.':'Pick your next map on the campaign map.'}</small></div></div>`}}

// ================= drawing =================
MBART.gill={done:1,src:'data:image/png;base64,{{asset:bosses/gill.png}}',j:{{json:assets/bosses/gill.json}},use:{},kind:{},seq:{},tiers:[{}]};try{mbArtImg('gill')}catch(e){}
const geoSz=()=>GEC.sz,GEOWL=43;
// how much higher than its seat he is drawn, by the way it faces: his face over its crest
const GEORL={d:13,dr:8,r:5,ur:4,u:6};
// what it shows now: [animation, frame]; walking and running go by the ground it covers
// how many pictures a movement that goes round has (a new sheet may have fewer or more)
const geoN=a=>{const L=MBART.gill.j.anims[a];return L&&(L.d||L.r||[]).length||1};
function geoPose(z,now){if(z.pose)return z.pose;const W=z.wk||(z.wk={x:z.x,y:z.y,p:0}),d=Math.hypot(z.x-W.x,z.y-W.y);W.x=z.x;W.y=z.y;if(d<60)W.p+=d;if(z.run)return['run',Math.floor(W.p/204*geoN('run'))%geoN('run')];const w=Math.floor(W.p/104*geoN('walk'))%geoN('walk');return d>.05?(W.m=now,['walk',w]):now-(W.m||0)<160?['walk',w]:['walk',0,1]}
function geoDraw(z){const now=performance.now(),P_=geoPose(z,now),J=MBART.gill.j,s=geoSz(),x=z.x,fy=z.y+GEOY,alt=z.alt||0,M=z.art||(z.art={});M.fa=z.fa;const dive=P_[0]=='dive',oc=dive?0:mbArtOct(M,false),F=mbArtFrame('gill',P_[0],P_[1],oc);
 // its shadow; smaller while it is up
 {const k=Math.max(.35,1-Math.max(0,alt)/420);if(!dive||alt>0){X.fillStyle='rgba(6,10,14,'+(.42*k).toFixed(3)+')';X.beginPath();X.ellipse(x,fy-2,46*k*s,17*k*s,0,0,7);X.fill()}}
 if(!F||!mbArtImg('gill')){X.fillStyle='#2f7756';X.beginPath();X.ellipse(x,fy-52-alt,44,54,0,0,7);X.fill();X.fillStyle='#f2c832';X.fillRect(x-14,fy-84-alt,7,7);X.fillRect(x+8,fy-84-alt,7,7);return}
 const fl=F.fl?-1:1,y=fy-alt,rg_=z.md==3?.10+.06*Math.sin(now/160):0;if(z.hold)geoHeld(z,x,y,s,F,fl,J);mbArtBlit('gill',F,x,y,s,{flash:z.wh>0?.14:0,rg:rg_,breathe:P_[2]?.012:0});
 // the rider, and what of the beast is nearer to us than he is
 const q=(J.seat[F.an]||{})[F.dk],e=q&&q[F.i];if(e&&!z.nog&&!dive){geoRider(z,x+fl*e[0]*s,y+(e[1]-GEORL[F.dk])*s,s);if(e.length>2){const I=mbArtImg('gill');X.save();X.imageSmoothingEnabled=false;X.translate(Math.round(x),Math.round(y)+1);X.scale(fl*s,s);X.drawImage(I,e[2],e[3],e[4],e[5],e[6],e[7],e[4],e[5]);X.restore()}z.by=(e[1]-GEORL[F.dk])*s-alt+GEOY-42}
 if(z.stn>0)geoStars(x,y-104*s,now/1000)}
// George up there: seen from the hips up, leaning as the beast does; a bucket in his hands while he throws
function geoRider(z,x,y,s){const p=z.rid||(z.rid=geoRig());p.x=z.x;p.y=z.y;p.a=z.fa;const dt=Math.min(.05,Math.max(0,(performance.now()-(z.rdt||0))/1000));z.rdt=performance.now();if(z.thr>0)z.thr-=dt;p.cb=z.thr>0||z.A&&z.A.k=='chum'?{w:12,h:11,r:z.thr>0?1:.4}:null;p.ng=1;try{crTick(p,p.x,p.y,dt)}catch(e){}const bob=Math.round(Math.sin(performance.now()/90)*(z.run||z.pose&&z.pose[0]=='panic'?2:.6));let c=null;try{if(crOn(p))c=crPic(p).c.cv}catch(e){}if(!c)return;const cut=CRAY-12,sm=X.imageSmoothingEnabled;X.imageSmoothingEnabled=false;X.drawImage(c,0,0,c.width,cut,Math.round(x)-CRAX,Math.round(y)-cut+3+bob,c.width,cut);X.imageSmoothingEnabled=sm}
// the box over its head, drawn before the beast: its hands and George in front of it
function geoHeld(z,x,y,s,F,fl,J){if(!hwCan()||!HS.PV)return;const V=HS.PV,Z=V.z||PVZ,c={x:cam.x+W/2,y:cam.y+H/2+PVK},u=J.at[F.an]&&J.at[F.an][F.dk]&&J.at[F.an][F.dk][F.i],hx=u?fl*u[2]*s:0,hy=u?u[3]*s:-110;
 // (drawn where its hands are on the screen: the beast is a flat picture, the box is not)
 const q={x:z.x,y:z.y+GEOY,f:0,a:z.fa+Math.PI/2,r:0,p:0},b=z.hold,pr=(a,d,h)=>{const k=1/(1-(h+70)/Z),o=[c.x+(z.x-c.x)/(1-70/Z),c.y+(z.y+GEOY-c.y)/(1-70/Z)];return[c.x+(a-c.x)*k-o[0]+x+hx,c.y+(d-c.y)*k-o[1]+y+hy-18*s]};if(!b.B)b.B=prtBoxTx(b.k,b.n);pvvPainter(X,c,Z,pr).list(prtBxFaces(q,b.B,b.dr))}
function geoStars(x,y,t){for(let i=0;i<5;i++){const a=t*4+i*1.257,px=x+Math.cos(a)*30,py=y+Math.sin(a)*9,k=Math.sin(a)>0?1:.7;X.save();X.translate(px,py);X.rotate(a);X.fillStyle='#16111c';X.beginPath();for(let j=0;j<10;j++){const r=(j%2?3.4:8)*k,b=j*.6283;j?X.lineTo(Math.cos(b)*r,Math.sin(b)*r):X.moveTo(Math.cos(b)*r,Math.sin(b)*r)}X.fill();X.fillStyle='#ffd84a';X.beginPath();for(let j=0;j<10;j++){const r=(j%2?2.4:6)*k,b=j*.6283;j?X.lineTo(Math.cos(b)*r,Math.sin(b)*r):X.moveTo(Math.cos(b)*r,Math.sin(b)*r)}X.fill();X.restore()}}
{const d0=svDraw;svDraw=function(z){if(z.gil){try{geoDraw(z)}catch(e){prtSay('gill',e)}return}return d0(z)}}
{const u0=svUpd;svUpd=function(z,T,dt){if(z.gil){if(z.sl&&(z.sl.l-=dt)<=0)z.sl=null;z.iv=Math.max(0,(z.iv||0)-dt);svGeorge(z,P,dt);return}return u0(z,T,dt)}}
// ----- on the ground, under everybody: warnings, puddles, rings of water -----
function geoLane(g,x,y,a,l,w,k,t){const c=Math.cos(a),s=Math.sin(a),n=[-s*w,c*w/1.3];g.save();g.globalAlpha=.16+.12*k;g.fillStyle='#ff3a2a';g.beginPath();g.moveTo(x+n[0],y+n[1]);g.lineTo(x+c*l+n[0],y+s*l+n[1]);g.lineTo(x+c*l-n[0],y+s*l-n[1]);g.lineTo(x-n[0],y-n[1]);g.closePath();g.fill();g.globalAlpha=.75;g.strokeStyle='#ff6a3a';g.lineWidth=3;g.stroke();g.globalAlpha=.3+.55*k;g.fillStyle='#ffb05a';for(let u=20+((t*230)%64);u<l-20;u+=64){const X_=x+c*u,Y_=y+s*u,p=(f,q)=>[X_+c*f-s*q,Y_+s*f+c*q];g.beginPath();g.moveTo(...p(17,0));g.lineTo(...p(-11,-15));g.lineTo(...p(-4,0));g.lineTo(...p(-11,15));g.closePath();g.fill()}g.restore()}
const geoRing=(g,x,y,r,k,col)=>{g.save();g.globalAlpha=.15+.13*k;g.fillStyle=col||'#ff4a2a';g.beginPath();g.ellipse(x,y,r,r/1.25,0,0,7);g.fill();g.globalAlpha=.8;g.strokeStyle='#ff6a3a';g.lineWidth=3;g.beginPath();g.ellipse(x,y,r,r/1.25,0,0,7);g.stroke();g.restore()};
function geoDrawS(){const E=GEO;if(!E||!X||!X.ellipse)return;const t=geoT(),pu=.5+.5*Math.sin(t*13);
 for(const c of E.P){const[x,y]=c.g;if(!c.on){if(GEC.mk>0)geoRing(X,x,y,GEC.chR*.8,pu);continue}const k=Math.min(1,(c.l-c.t)/1.2,c.t*5+.2),R=GEC.chR;X.save();X.globalAlpha=.78*k;X.fillStyle='#5e1f26';X.beginPath();for(let i=0;i<=20;i++){const a=i/20*6.2832,r=R*(.86+.16*Math.sin(a*3+c.sd)+.07*Math.sin(a*7+c.sd*2));i?X.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r/1.35):X.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r/1.35)}X.fill();X.fillStyle='#8c3438';X.beginPath();X.ellipse(x-6,y-3,R*.62,R*.4,0,0,7);X.fill();
  for(let i=0;i<7;i++){const a=i*2.4+c.sd,r=R*(.25+.5*((i*37%10)/10)),fx=x+Math.cos(a)*r,fy=y+Math.sin(a)*r/1.4;X.save();X.translate(fx,fy);X.rotate(a);X.fillStyle='#16111c';X.beginPath();X.ellipse(0,0,8.4,4,0,0,7);X.fill();X.fillStyle=i%2?'#a9b8c0':'#c08a7a';X.beginPath();X.ellipse(0,0,7.2,2.9,0,0,7);X.fill();X.beginPath();X.moveTo(-6,0);X.lineTo(-11,-3.4);X.lineTo(-11,3.4);X.fill();X.fillStyle='#16111c';X.fillRect(4,-1,1.4,1.4);X.restore()}X.restore()}
 for(const w of E.W){const k=1-(w.r-60)/(w.R-60);X.save();X.globalAlpha=.75*Math.max(0,k);X.strokeStyle='#e6f6fa';X.lineWidth=9;X.beginPath();X.ellipse(w.x,w.y,w.r,w.r/1.25,0,0,7);X.stroke();X.strokeStyle='#5fb0c4';X.lineWidth=4;X.beginPath();X.ellipse(w.x,w.y,w.r-7,(w.r-7)/1.25,0,0,7);X.stroke();X.restore()}
 if(GEC.mk>0)for(const b of E.B)geoBoxMark(b.g,b.a,.6+.4*pu);
 const z=GEC.mk>0&&E.ph=='fight'&&geoBoss(),A=z&&z.A;if(A){const[fx,fy]=geoFx(z);if(A.k=='rush'&&A.s==0&&A.a!=null)geoLane(X,fx,fy,A.a,Math.max(60,A.L||400),GEC.ruR,cl(A.t/A.w,0,1)*(.6+.4*pu),t);if(A.k=='sweep'&&A.s==0)geoRing(X,fx,fy,GEC.swR,pu);if(A.k=='flop'&&A.s==1){geoRing(X,A.g[0],A.g[1],GEC.flR,pu);X.save();X.globalAlpha=.9;X.strokeStyle='#ffcf40';X.lineWidth=3;X.beginPath();const k=.25+.75*cl(A.t/GEC.flT,0,1);X.ellipse(A.g[0],A.g[1],GEC.flR*k,GEC.flR*k/1.25,0,0,7);X.stroke();X.restore()}
  if(A.k=='jet'&&A.s==0){const l=Math.min(GEC.jtR,geoRay(fx,fy,A.a,.2).l+16);X.save();X.globalAlpha=.3+.3*pu;X.strokeStyle='#7fd8ff';X.lineWidth=GEC.jtB*1.6;X.beginPath();X.moveTo(fx+Math.cos(A.a)*40,fy+Math.sin(A.a)*26);X.lineTo(fx+Math.cos(A.a)*l,fy+Math.sin(A.a)*l);X.stroke();X.restore()}if(A.k=='toss'&&A.s==2&&A.g)geoBoxMark(A.g,A.ga,pu)}
 // where to stand at the boat
 if(E.ph=='run'){const q=GEOBT.zone;X.save();X.globalAlpha=.16+.14*pu;X.fillStyle='#7dff8a';X.fillRect(q[0],q[1],q[2],q[3]);X.globalAlpha=.85;X.strokeStyle='#9be860';X.lineWidth=3;X.setLineDash&&X.setLineDash([12,8]);X.lineDashOffset=-t*20;X.strokeRect(q[0],q[1],q[2],q[3]);X.setLineDash&&X.setLineDash([]);X.restore()}}
function geoBoxMark(g,a,k){X.save();X.translate(g[0],g[1]);X.transform(1,0,0,1,0,0);X.rotate(a);X.globalAlpha=.16+.14*k;X.fillStyle='#ff4a2a';X.fillRect(-98,-30,196,60);X.globalAlpha=.85;X.strokeStyle='#ff6a3a';X.lineWidth=3;X.strokeRect(-98,-30,196,60);X.beginPath();X.moveTo(-98,-30);X.lineTo(98,30);X.moveTo(98,-30);X.lineTo(-98,30);X.globalAlpha=.4;X.stroke();X.restore()}
{const d0=wtDrawS;wtDrawS=function(){d0();if(GEO)try{geoDrawS()}catch(e){prtSay('george ground',e)}}}
// ----- over everybody: the jet, buckets in the air, the fin -----
// a zinc pail, full of what he feeds it
function geoPail(g,x,y,a){const q=(c,P)=>{g.fillStyle=c;g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()};g.save();g.translate(Math.round(x),Math.round(y));g.rotate(a);q('#16111c',[[-11,-10],[11,-10],[8.4,11],[-8.4,11]]);q('#8f9aa4',[[-9,-8],[9,-8],[6.8,9],[-6.8,9]]);q('#c8d2da',[[-9,-8],[-4.6,-8],[-3.4,9],[-6.8,9]]);q('#5f6a74',[[5.4,-8],[9,-8],[6.8,9],[4,9]]);g.fillStyle='#5f6a74';g.fillRect(-8,-2,16,1.6);g.fillStyle='#16111c';g.beginPath();g.ellipse(0,-9,11,4.2,0,0,7);g.fill();g.fillStyle='#8c3438';g.beginPath();g.ellipse(0,-9,8.6,2.8,0,0,7);g.fill();q('#16111c',[[-3,-10],[-7,-19],[-1,-16],[4,-20],[3,-10]]);q('#a9b8c0',[[-1.6,-10],[-5,-17],[-.6,-14],[2.6,-17.6],[1.8,-10]]);g.restore()}
// a thrown box, as long as it is overhead: over everybody it passes (among the pieces of the view it would be under them all)
function geoBoxOver(){const R=prtRg(),V=HS.PV;if(!R||!V||!hwCan())return;for(const b of R.F){if(!b.tw||b.st==3||!(b.t>=0)||b.q.f<34)continue;const Z=V.z||PVZ,c={x:cam.x+W/2,y:cam.y+H/2+PVK},pr=(a,d,h)=>{const k=1/(1-h/Z);return[c.x+(a-c.x)*k,c.y+(d-c.y)*k]};pvvPainter(X,c,Z,pr).list(prtBxFaces(b.q,prtBxLook(b),b.dr))}}
function geoDrawT(){const E=GEO;if(!E||!X.quadraticCurveTo)return;const t=geoT(),z=geoBoss(),A=z&&z.A;geoBoxOver();
 for(const c of E.P)if(!c.on){const u=c.t/c.T,x=c.f[0]+(c.g[0]-c.f[0])*u,y=c.f[1]+(c.g[1]-c.f[1])*u-c.h*(1-u)-110*Math.sin(Math.PI*u);geoPail(X,x,y,c.t*7)}
 if(A&&A.k=='jet'&&A.s==1&&A.e&&MBART.gill.j){const F=mbArtFrame('gill',z.pose[0],z.pose[1],mbArtOct(z.art||(z.art={fa:z.fa}),false));if(F){const J=MBART.gill.j,m=J.at[F.an][F.dk][F.i],s=geoSz(),fl=F.fl?-1:1,x0=z.x+fl*m[0]*s,y0=z.y+GEOY+m[1]*s,[x1,y1]=A.e,mx=(x0+x1)/2,my=(y0+y1)/2-26,W_=k=>{X.beginPath();X.moveTo(x0,y0);X.quadraticCurveTo(mx,my,x1,y1-6);X.lineWidth=k;X.stroke()};X.save();X.lineCap='round';X.globalAlpha=.5;X.strokeStyle='#1c5a78';W_(GEC.jtB*2.3);X.globalAlpha=.9;X.strokeStyle='#4aa6c8';W_(GEC.jtB*1.7);X.strokeStyle='#a8e4f2';W_(GEC.jtB*1.0);X.strokeStyle='#ffffff';X.setLineDash&&X.setLineDash([26,14,9,18]);X.lineDashOffset=-t*900;W_(GEC.jtB*.45);X.setLineDash&&X.setLineDash([]);
   X.globalAlpha=.8;X.fillStyle='#e6f6fa';for(let i=0;i<9;i++){const a=i*.7+t*11;X.beginPath();X.arc(x1+Math.cos(a)*16*(.5+.5*Math.sin(t*20+i)),y1-8+Math.sin(a)*9,3.4,0,7);X.fill()}X.restore()}}
 if(E.w){const o=tmOn()?tmUp(E.w.x,E.w.y,-PRTRG.water):[0,30],x=E.w.x+o[0],y=E.w.y+o[1],J=MBART.gill.j,F=J.anims.swim&&mbArtFrame('gill','swim',Math.floor(t*7)%4,0),k=geoSz(),dn=cl((E.w.x-3890)/130,0,1);X.save();X.globalAlpha=.6;X.strokeStyle='#e6f6fa';X.lineWidth=3;for(const[a,b]of[[96,30],[60,18]]){X.beginPath();X.moveTo(x-a-40,y-b);X.lineTo(x+62-(96-a),y-4);X.lineTo(x-a-40,y+b);X.stroke()}X.globalAlpha=1;
  // (its picture stands on the ground; the water is GEOWL px up its body; it sinks away at the end)
  if(F&&mbArtImg('gill')){X.save();X.beginPath();X.rect(x-160,y-150,320,150+7);X.clip();mbArtBlit('gill',F,x-10,y+GEOWL*k+dn*70+Math.sin(t*6)*1.5,k,{});X.restore()}X.fillStyle='#e6f6fa';for(let i=0;i<10;i++){const a=i*.63+t*5;X.globalAlpha=.7;X.beginPath();X.ellipse(x-78+i*17,y+5+Math.sin(a)*2.5,9,3,0,0,7);X.fill()}X.restore()}}
{const d0=escDrawT;escDrawT=function(){d0();if(GEO)try{geoDrawT()}catch(e){prtSay('george top',e)}}}
// ----- among the pieces of the view: George on his own feet, the boat under way with everybody on her deck -----
function geoMan(g,G,x,y,cut){const p=G.p,now=performance.now(),dt=Math.min(.05,Math.max(0,(now-(G.pt||now))/1000));G.pt=now;const x0=p.x,y0=p.y;p.x=x;p.y=y-18;p.a=G.a;p.cb=G.st=='sit'?{e:1,down:1}:null;p.ng=1;try{crTick(p,x0||p.x,y0||p.y,dt)}catch(e){}g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(x,y-2,11,3.5,0,0,7);g.fill();let c=null;try{if(crOn(p))c=crPic(p).c.cv}catch(e){}if(!c)return;const sm=g.imageSmoothingEnabled,h=G.h||0,k=cut?CRAY-cut:c.height;g.imageSmoothingEnabled=false;
 if(G.st=='fly'){g.save();g.translate(Math.round(x),Math.round(y-h-20));g.rotate(G.t*-9);g.drawImage(c,-CRAX,-CRAY+20);g.restore()}else if(G.st=='sit')g.drawImage(c,0,0,c.width,CRAY-9,Math.round(x)-CRAX,Math.round(y)-CRAY+9,c.width,CRAY-9);else g.drawImage(c,0,0,c.width,k,Math.round(x)-CRAX,Math.round(y-h)-CRAY+(cut||0),c.width,k);g.imageSmoothingEnabled=sm}
{const i0=encItems;encItems=function(V,g,c,Z,pr,...v){const L=i0(V,g,c,Z,pr,...v),E=GEO;if(!E)return L;const G=E.G;
 if(G&&E.ph!='sail'&&G.st!='aboard')L.push({ck:{},k:'geo',live:1,nph:1,fp:[[G.x-10,G.y-6,G.x+10,G.y]],fy:G.y,mx:G.x,my:G.y-3,d:q=>geoMan(q,G,G.x,G.y)});
 if(G&&E.ph!='sail'&&G.st=='aboard')L.push({ck:{},k:'geo',live:1,nph:1,fp:[[G.x-10,G.y+30,G.x+10,G.y+34]],fy:G.y+34,mx:G.x,my:G.y+32,d:q=>{const p=pr(G.x,G.y,-22);geoMan(q,G,p[0],p[1],6)}});
 if(E.ph=='sail'&&E.b&&E.b.M){const b=E.b;L.push({ck:{},k:'geb',live:1,nph:1,fp:[[b.x-80,b.y-30,b.x+80,b.y+30]],fy:b.y+30,mx:b.x,my:b.y,d:q=>geoBoat(q,E,c,Z,pr)})}return L}}
function geoBoat(g,E,c,Z,pr){const b=E.b,ca=Math.cos(b.a),sa=Math.sin(b.a),bob=Math.sin(geoT()*2)*1.6,wp=(X_,Y_,h)=>{const u=X_-b.bx,v=Y_-b.by;return pr(b.x+u*ca-v*sa,b.y+u*sa+v*ca,h+bob)},ex=c.x-b.x,ey=c.y-b.y;b.M.draw(g,{x:b.bx+ex*ca+ey*sa,y:b.by-ex*sa+ey*ca},Z,wp);
 const L=PL.filter(p=>!p.dead),on=(s,t)=>pr(b.x+s*ca-t*sa,b.y+s*sa+t*ca,-PRTRG.water+23+bob),G=E.G;L.forEach((p,i)=>{const q=on(-22-(i>>1)*20,i%2?11:-9);let k=null;try{const P0=P;P=p;const o={ci:p.ci,v:p.v||0,x:q[0],y:q[1],a:p.a,cur:p.cur,mv:0,fk:0,rl:0,inv:0,ng:1};p.bt_=p.bt_||o;Object.assign(p.bt_,{x:q[0],y:q[1],a:b.a+Math.PI*.8});crTick(p.bt_,q[0],q[1],.016);if(crOn(p.bt_))k=crPic(p.bt_).c.cv;P=P0}catch(e){}if(k)g.drawImage(k,Math.round(q[0])-CRAX,Math.round(q[1])-CRAY)});
 if(G){const q=on(4,-14);G.a=b.a;geoMan(g,G,q[0],q[1],0)}}
// George in the air when he is thrown off, and down again
{const t0=svTick;svTick=function(dt){t0(dt);const G=GEO&&GEO.G;if(G&&G.st=='fly'){G.t+=dt;G.vh-=430*dt;G.h+=G.vh*dt;G.x+=G.vx*dt;G.y+=G.vy*dt;if(G.h<=0){G.h=0;if(G.vh<-120){G.vh*=-.42;G.vx*=.5;sfx('hard',G.x,G.y)}else{G.st='sit';G.t=0;for(let i=0;i<8;i++)pt.push({x:G.x+rnd(-12,12),y:G.y,vx:rnd(-60,60),vy:-rnd(10,40),l:.4,c:'#8a8478'})}}}}}
// ----- the screen: bars, what to do, the fade -----
const geoArrow=(x,y,l)=>{const k=tutZ();escArrow(cam.x+(x-cam.x)*k,cam.y+(y-cam.y)*k,l)};
function geoHud(){const E=GEO;if(!E||mode!='play'||!X.fillRect)return;X.save();X.globalAlpha=1;if(SCENE&&SCENE.bar>0){const h=Math.round((H<520?26:54)*geoE(SCENE.bar));X.fillStyle='#000';X.fillRect(0,0,W,h);X.fillRect(0,H-h,W,h)}
 if(E.nm>0&&E.ph=='enter'){E.nm-=1/60;const a=Math.min(1,E.nm*2,(2.3-E.nm)*4),y=H-(H<520?74:150),s=H<520?13:22;X.globalAlpha=Math.max(0,a);X.textAlign='center';X.textBaseline='middle';X.lineWidth=7;X.strokeStyle='#070a08';X.font=s+'px '+ESCPX;X.strokeText('GEORGE & GILL',W/2,y);X.fillStyle='#ffcf40';X.fillText('GEORGE & GILL',W/2,y);X.font=(H<520?16:22)+'px VT323, ui-monospace, monospace';X.lineWidth=5;X.strokeText('marine biologist, and his life’s work',W/2,y+(H<520?18:28));X.fillStyle='#e9f1e2';X.fillText('marine biologist, and his life’s work',W/2,y+(H<520?18:28));X.globalAlpha=1}
 if(E.ph=='wait'){const n=PL.filter(alive).length;escCard('GO TO THE MIDDLE OF THE CONTAINER YARD',MPn&&E.nin>0&&E.nin<n?'Waiting for everyone: '+E.nin+' of '+n:'Something heavy is moving out there'+(MPn?' · everyone together':''),E.t);if(!geoIn(P))geoArrow(PRTRG.mid[0],PRTRG.mid[1],'YARD')}
 if(E.ph=='run'){escCard('GET TO THE FISHING BOAT',H<520?(MPn?'Everyone beside her and she leaves':'Stand beside her and she leaves'):MPn?'Everyone on the pier beside her and she leaves':'Stand on the pier beside her and she leaves',E.ct);const q=GEOBT.zone;geoArrow(q[0]+q[2]/2,q[1]+q[3]/2,'BOAT')}
 {const z=E.ph=='fight'&&geoBoss(),k=tutZ();if(z&&(z.x<cam.x-20||z.x>cam.x+W/k+20||z.y+GEOY<cam.y+20||z.y-70>cam.y+H/k))geoArrow(z.x,z.y-20,'GILL')}
 if(E.fb>0)escFade(E);X.restore();X.textAlign='left';X.textBaseline='alphabetic'}
{const h0=escHud;escHud=function(){h0();if(GEO)try{geoHud()}catch(e){prtSay('george hud',e)}}}
// the monster's eyes, the boat's lamp while she runs, in the dark
{const l0=escLights;escLights=function(S){l0(S);const E=GEO;if(!E)return;if(E.ph=='sail'&&E.b){S.push({x:E.b.x,y:E.b.y-40,r:210,c:'#ffe8c0',i:.9,ph:0})}const z=geoBoss();if(z)S.push({x:z.x,y:z.y-20,r:150,c:'#bfe6d8',i:.45,ph:0})}}

// ================= hooks =================
// test mode's key for boss introductions (U, bosses/encounters.js): wave 20's quiet yard, a step from where the scene begins; in the fight: the monster beaten; after it: beside the boat
{const d0=encDev;encDev=function(){if(!(typeof DT=='function'&&DT('encu'))||mode!='play'||GMD!='c'||!prtRg()||cBossNow()!==29)return d0();const put=(x,y)=>PL.forEach((p,i)=>{if(!p.dead){p.x=x+[0,-26,0,-26][i%4];p.y=y+[0,0,30,30][i%4];p.dn=0}});
 if(!GEO){zs=[];toSp=0;bossQ=-1;BRK=null;KN=null;bxSet('');ui.innerHTML='';wave=19;nextWave();put(1872,1650);return 1}if(GEO.ph=='fight'){const z=geoBoss();if(z){z.iv=0;hurt(z,1e9,0,0)}return 1}if(GEO.ph=='run'){put(3390,1880);return 1}return 0}}
{const s0=svSpawn;svSpawn=function(){if(geoTake())return;return s0.apply(this,arguments)};svSpawn.base=s0.base||s0}
{const m0=encMake;encMake=function(d){GEO=null;SCENE=null;if(d&&d.id===PRTRG.id)try{crImg(crDef({ci:29}),0)}catch(e){}return m0(d)}}
// no panels while the scene plays
{const h0=hud;hud=function(){if(SCENE&&SCENE.bar>.25)return;h0()}}
// ----- sounds -----
Object.assign(SF,{
 gillroar:(t,d)=>{vox('sawtooth',88,40,t,1.35,.5,d,620,9,14,.08);vox('sawtooth',132,58,t+.05,1.1,.26,d,900,12,22,.1);noise(t,1.1,.22,d,'lowpass',520,160,1,.1);for(let i=0;i<6;i++)osc('sine',rnd(180,320),rnd(420,620),t+.2+i*.13,.07,.07,d);return 1.4},
 gillfar:(t,d)=>{vox('sawtooth',62,34,t,1.8,.3,d,300,5,8,.3);noise(t,1.6,.1,d,'lowpass',240,120,1,.3);return 1.9},
 gillsnort:(t,d)=>{noise(t,.2,.4,d,'bandpass',420,240,2,.02);noise(t+.24,.24,.45,d,'bandpass',380,200,2,.02);vox('sawtooth',92,70,t+.2,.35,.22,d,500,8,14,.03);return .5},
 gillbreath:(t,d)=>{noise(t,.75,.4,d,'bandpass',300,1500,1.6,.3);vox('sawtooth',58,120,t,.7,.16,d,500,6,8,.2);return .8},
 gilljet:(t,d)=>{noise(t,.6,.42,d,'highpass',1400,1900,.6,.03);noise(t,.6,.3,d,'lowpass',900,700,.7,.03);osc('sine',70,60,t,.55,.18,d,.03);return .6},
 gillstep:(t,d)=>{osc('sine',74,30,t,.26,.7,d);noise(t,.14,.3,d,'lowpass',420,120);noise(t+.02,.08,.1,d,'highpass',2400);return .28},
 gilldizzy:(t,d)=>{for(let i=0;i<5;i++)osc('triangle',1100+(i%2)*260,1000+(i%2)*260,t+i*.13,.1,.07,d);vox('sawtooth',150,90,t,.7,.2,d,700,7,26,.05);return .8},
 gillpanic:(t,d)=>{vox('sawtooth',300,520,t,.34,.34,d,1500,16,60,.02);vox('sawtooth',500,260,t+.32,.5,.34,d,1400,18,70,.02);noise(t,.7,.12,d,'bandpass',900,500,1.4,.05);return .9},
 boatup:(t,d)=>{for(let i=0;i<7;i++){noise(t+i*.16-(i*i)*.006,.08,.3,d,'lowpass',340,140);osc('sine',70,46,t+i*.16-(i*i)*.006,.09,.35,d)}osc('sawtooth',233,228,t+.9,.8,.09,d,.05);osc('sawtooth',175,172,t+.9,.8,.09,d,.05);return 1.8},
 boatput:(t,d)=>{noise(t,.07,.2,d,'lowpass',300,130);osc('sine',62,44,t,.08,.24,d);return .09}});
