//# campaign/garage.js — Zombville General's parking garage: where its campaign run starts (find the generator in the dark, bring the elevator back to life, ride up to the main floor and wave 1)
// ---------- the parking garage (Zombville General, map 18) ----------
// The owner, Dec 22, 2026: "Before you even get to the main floor, you actually come in on a basement. You don't do a wave based thing on the basement floor … almost pitch black like a parking
// garage. And there's only a couple red flashing emergency lights around … you got to kind of find your way through it. There's going to be a generator on one side that you flip the power on, and
// that's what turns on the elevator … then that's when the actual game starts." And its zombies: "nothing to where it'd be like a full wave … 2 zombies hidden in where the generator room is … and
// a couple kind of wandering around that once you shine your light on them, they start coming for you, or if you just walk near them."
// Campaign only, a new run at wave 1 (garOK). start() / startMP() build the garage (BIMX['18g']: a map file of its own) instead of the hospital (garBuild) and garStart() takes the place of
// nextWave(). GAR is the state; update.js calls garUpd in place of the wave timer. Its phases:
//   find   dark: find the generator (the prop 'pgen'), hold the use button beside its panel (E, A or the on-screen button) for GART.hold seconds
//   go     the power is on: the street gate rolls up and the dead run in (campaign/garage-rush.js); the garage's lamps come on one after another along the way (world/s3-garage.js), a ding: the elevator's car (the 'elev' area marked 'esc', the same bank as upstairs)
//          has light; its doors open when someone comes near. Everyone still standing in the car →
//   in, ride, arrive, out   the ride (elvRide, campaign/escape.js): the hospital's main floor is built in place of the garage (garUp), then nextWave(): wave 1, as every run starts it
// The car upstairs shuts behind them (GARD) and is the roof escape's again. wave stays 0 down here, as in the tutorial: no waves, no bench, no break, no rewards; kills count as any kill.
// Zombies that haven't noticed anyone carry z.gz: 'h' standing still in hiding, 'w' wandering, 't' turning round to whoever they noticed; garZ moves them in place of the game's own walking. Where
// they hide are the map's spawn points, where they wander its spawn zones (so both can be moved in the Map Workshop). Nothing else ever spawns.
// Everyone has a flashlight while they are down there (garBeam: extras/headlamp.js asks it), a Headlamp's owner that. F, B or the LIGHT button turns it off, to slip past one in the dark.
// Losing a life starts the garage again, at its start or, once it runs, by the generator. Free Play, custom maps, the Workshop's own tests, later waves and kept runs start upstairs as ever.
var GAR=null,GARD=null;const GARM='builtin-hospital-garage';
// Every number of it (Game Balance → Hospital garage)
const GART={on:'on',
 hide:2,wk0:.7,wk1:1.4,          // zombies hidden in the generator room; seconds until the first and each further one comes once someone walks in
 wand:2,wsp:26,                  // zombies wandering about; how fast (px a second)
 near:140,lite:1,look:.15,shot:320,turn:.55,   // noticing: a player this near (px); how far along the beam (share of its reach, 0 never), after this many seconds in it; a shot this near (px); then this long to turn round
 r:440,i:1.2,w:46,fd:1.1,        // the flashlight: reach (px), brightness, width (degrees), how it fades going out
 me:.34,mr:78,                   // the little light round each player: brightness, reach
 dark:1,red:1,                   // how dark it is (1 pitch black, 0 as painted); the red emergency lights' brightness
 hold:2.5,reach:50,              // starting the generator: seconds to hold the button; how near its panel (px)
 open:230,ride:3,calm:4,         // the elevator opens with a player this near (px); seconds the ride takes; seconds before wave 1's first zombie
 hint:55,arrow:150,              // seconds of looking for it before the prompt says where it is, and before an arrow shows the way (0: never)
 // the street gate, which the power opens too (campaign/garage-rush.js):
 rush:'on',gd:2.2,gt:2.6,        // on or off; seconds after the generator starts until it moves; seconds it takes to roll up
 n0:12,ev:.55,mx:36,mxp:10,      // how many rush in as it opens; seconds between those who come after them; the most of them alive at once, and how many more for each further player
 // they run so as to reach the elevator ld seconds behind somebody who heads straight for it, but never slower than rv and never faster than rx; near somebody (within rj px) they come at rn
 // (all × the slowest player's own speed: the same chase for Robot as for Susie)
 ld:2.5,rv:.5,rx:1.1,rn:.65,rj:330,
 pay:12,                         // how many of them pay when killed (Scrap, drops, XP); the rest give nothing
 cam:4.5};                       // seconds the gate's camera shows in the corner of the screen (0: not at all)
// does this run start in the garage?
function garOK(){return GMD=='c'&&!cmIs(mapId)&&!TUT&&!CPR&&GART.on!='off'&&typeof BIMX!='undefined'&&!!BIMX[mapId+'g']&&swEff()==1&&!(typeof PTX!='undefined'&&PTX&&PTX.gar==null)
 &&!(typeof DYNLAB!='undefined'&&DYNLAB)&&!(typeof TRX!='undefined'&&TRX)}
function garBuild(){const d=(typeof mpGarDoc=='function'&&mpGarDoc(mapId))||bimDocX(mapId+'g');escLevel(d);if(HS.LT)HS.LT.a*=cl(+GART.dark,0,1);const g=(CMOB||[]).find(o=>o.k=='pgen'),e=escElevOf(escElevIn(d)),fl=g?(d.areas||[]).filter(a=>/floor$/.test(a.a)&&g.x>a.x&&g.x<a.x+a.w&&g.y>a.y&&g.y<a.y+a.h).sort((a,b)=>a.w*a.h-b.w*b.h)[0]:null;
 // e0: the car; el: the same once it has light (elvR in escape.js); g: where to stand at the generator's panel; rm: its room; pw: seconds since the power came on; hp: how far it is started (0–1)
 GAR={ph:'find',t:0,ct:0,e0:e,el:null,k:0,fl:null,z:1,dk:0,fb:1,fz:0,cam:null,g:g?garAt(g):null,go:g||null,rm:fl||null,hp:0,pw:0,op:0,hid:[],wt:0,wn:0,ic:0,sd:[2,6,2.4,5],src:garSrc()}}
// what makes a noise down here, from the map's own pieces: the beacons, the gate, the car with the alarm, the lamps
function garSrc(){const L=CMOB||[],of=k=>L.filter(o=>o.k==k);for(const o of L)if(o._pgs)o._pgs=0;return{beac:of('pgbeac').map(o=>({x:o.x,y:o.y,ph:cmH(o.x,o.y,9)*6.283,n:null})),gate:of('pggate')[0]||null,alarm:L.find(o=>o.fx=='hazard')||null,tube:of('pgtube')}}
// the place in front of the generator's panel (OB.pgen.use: from its foot, turned with it)
function garAt(o){const u=OB.pgen&&OB.pgen.use||[0,16],a=(+o.r||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return{x:o.x+u[0]*c-u[1]*s,y:o.y+u[0]*s+u[1]*c}}
// start() / startMP(), in place of nextWave()
function garStart(){OPF=0;RXC=0;BRK=null;bxSet('');PRE=0;wave=0;toSp=0;bossQ=-1;mode='play';ui.innerHTML='';banner=0;nzn='';ep=[];pd=[];fr=[];rg=[];DR=[];FT=[];ET=0;P=PL[0];
 for(const p of PL){p.bo=null;p.hl0=p.hlo?1:0;p.hlo=1;p.a=0;p.shd=sPk(p,1)?1:0;p.sc0=null}garPut();duck(1);music(null);garEcho(1);sfx('gdoor',null,null,.9)}
// ---------- its zombies ----------
// an ordinary kind for the run's first wave: Walkers and whichever easy kinds this run has from the start (the schedule, IW), never one that shoots or drags people about
function garType(){const L=Object.keys(ZC).map(Number).filter(t=>t==0||!ZC[t].rg&&ZC[t].of==null&&ZC[t].tier==1&&IW[t]!=null&&IW[t]<=1&&t!=14);let n=0;for(const t of L)n+=ZC[t].w;let r=Math.random()*n;for(const t of L){r-=ZC[t].w;if(r<=0)return t}return 0}
function garMk(x,y,gz){const w0=wave;wave=1;let z;try{z=mk(garType(),x,y)}finally{wave=w0}z.gz=gz;z.gf=Math.PI/2;z.ph=Math.random()*9;z.vt=rnd(2,9);push(z,Math.min(ZT[z.t].r,22));zs.push(z);return z}
const garOpen=(x,y,r)=>{const i=x/gs|0,j=y/gs|0;return i>1&&j>1&&i<gw-2&&j<gh-2&&!bl[j*gw+i]&&!zsWall(x,y,r)};
// a spot to stand on in box b, away from every player (far px) when there is one
function garSpot(b,far){let q=null;for(let n=0;n<60;n++){const x=b[0]+Math.random()*b[2],y=b[1]+Math.random()*b[3];if(!garOpen(x,y,14)||fdBad(x,y))continue;q=[x,y];if(!PL.some(p=>Math.hypot(p.x-x,p.y-y)<far))break}return q}
// all of them as the garage starts, or (n: after a life lost with the power on) only n, wandering
function garPut(n){const C=HS.CZ||{p:[],z:[]},E=GAR;zs=[];nq=[];E.hid=[];E.wt=0;E.wn=0;bfs(fd,P.x,P.y);if(n==null)for(let i=0;i<Math.round(+GART.hide||0)&&C.p.length;i++){const q=C.p[i%C.p.length],k=Math.floor(i/C.p.length);E.hid.push(garMk(q[0]+k*22*(i%2?1:-1),q[1]+(k?rnd(-12,12):0),'h'))}
 const m=n==null?Math.round(+GART.wand||0):n;for(let i=0;i<m&&C.z.length;i++){const b=C.z[i%C.z.length],q=garSpot(b,480);if(!q)continue;const z=garMk(q[0],q[1],'w');z.gb=b;z.gf=Math.random()*6.283}}
// has it noticed someone? → the player: near it (not through a wall), a shot close by, or a light on it long enough
function garSees(z,dt){let lit=null;for(const p of PL){if(!alive(p))continue;const d=Math.hypot(z.x-p.x,z.y-p.y);if(d<GART.near&&(d<44||los(z,p)))return p;if((p.fk||0)>0&&d<GART.shot)return p;if(garLitBy(z,p))lit=p}
 z.gl=lit?(z.gl||0)+dt:Math.max(0,(z.gl||0)-dt*.5);return lit&&z.gl>=(+GART.look||0)?lit:null}
// is player p's light on it: inside the beam's angle and reach, nothing solid between
function garLitBy(z,p){const B=GART.lite>0?hlBeam(p):null;if(!B)return false;const dx=z.x-B.x,dy=z.y-B.y,d=Math.hypot(dx,dy);if(d>B.r*GART.lite)return false;const a=Math.atan2(dy,dx)-B.a;return Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<B.cw+Math.asin(Math.min(1,8/Math.max(8,d)))&&!!los({x:B.x,y:B.y},z)}
function garWake(z,p){if(!z||z.gz=='t'||!z.gz)return;z.gz='t';z.gt=Math.max(.05,+GART.turn||0);z.gp=p||null;const i=GAR?GAR.hid.indexOf(z):-1;if(i>=0)GAR.hid.splice(i,1);sfx(ZV[z.t]||'groan',z.x,z.y,1.3);FT.push({x:z.x,y:z.y-34,t:'!',c:'#ff5a4a',l:.9})}
// one that hasn't noticed anyone, in place of the game's own walking and biting (update.js); 1: it still hasn't
function garZ(z,dt){const T=ZT[z.t];if(z.hp<=0)return 1;
 if(z.gz=='t'){const q=z.gp&&alive(z.gp)?z.gp:P,w=Math.atan2(q.y-z.y,q.x-z.x);let d=w-z.gf;d=Math.atan2(Math.sin(d),Math.cos(d));z.gf+=d*Math.min(1,dt*9);z.gt-=dt;if(z.gt<=0){z.gz=0;z.gf=null;z.vt=rnd(1.5,4);return 0}}
 else{const p=z.hp<z.m0?rndAlive():garSees(z,dt);if(p)garWake(z,p);else{if(z.gz=='w')garWalk(z,T,dt);z.vt-=dt;if(z.vt<=0){z.vt=rnd(5,12);sfx(ZV[z.t]||'groan',z.x,z.y,.55)}}}
 z.x+=(z.kx||0)*dt;z.y+=(z.ky||0)*dt;z.kx*=.85;z.ky*=.85;push(z,Math.min(T.r,22));return 1}
// wandering: to a spot in its part of the garage that it can see and walk straight to, a moment's rest there, on to the next
function garWalk(z,T,dt){if(z.gw>0){z.gw-=dt;return}const r=Math.min(T.r,22)+5;
 if(!z.gd){const b=z.gb||[0,0,WW,WH];for(let n=0;n<16&&!z.gd;n++){const a=z.gf+(Math.random()-.5)*(n<8?2.4:6.28),d=70+Math.random()*320,x=z.x+Math.cos(a)*d,y=z.y+Math.sin(a)*d;if(x<b[0]||y<b[1]||x>b[0]+b[2]||y>b[1]+b[3]||!garOpen(x,y,r)||!zWide(z,{x,y},r))continue;z.gd=[x,y];z.gn=d/Math.max(4,+GART.wsp||0)+2}
  if(!z.gd){z.gw=.5+Math.random();z.gf+=rnd(-1.5,1.5);return}}
 const dx=z.gd[0]-z.x,dy=z.gd[1]-z.y,d=Math.hypot(dx,dy);z.gn-=dt;if(d<6||z.gn<=0){z.gd=null;z.gw=Math.random()<.35?0:.8+Math.random()*2.6;return}
 const w=Math.atan2(dy,dx);let q=w-z.gf;q=Math.atan2(Math.sin(q),Math.cos(q));z.gf+=q*Math.min(1,dt*4);const v=(+GART.wsp||0)*(Math.abs(q)>1?.3:1)*dt;z.x+=dx/d*Math.min(d,v);z.y+=dy/d*Math.min(d,v)}
// ---------- the flashlight ----------
// is this the garage, so that every player has a light of their own?
function garFl(){return!!HS&&HS.CM===GARM}
// player p's beam, as extras/headlamp.js has it for the Headlamp (whose owner wears that, no weaker than a flashlight): it starts at their feet's place on the floor, so a wall in front of
// them stops it even when they stand right against it
function garBeam(p){if(!p||!p.hlo||p.dead||p.dn)return null;const hl=exHas(p,'hl'),I=hl?EXI.hl:GART,r=Math.max(0,+GART.r||0,hl?+I.r||0:0);if(!(r>0))return null;
 return{x:p.x,y:p.y+4,a:p.a||0,r,i:Math.max(+GART.i||0,+I.i||0),cw:Math.max(2,+I.w||0)/2*Math.PI/180,fd:Math.max(0,+I.fd||0),hl}}
// ---------- every frame (update.js, in place of the wave timer) ----------
function garUpd(dt){const E=GAR;E.t+=dt;E.ct+=dt;toSp=0;bossQ=-1;if(E.pw>0){E.pw+=dt;if(HS.LT){if(E.la==null)E.la=HS.LT.a;HS.LT.a=E.la*(1-.03*Math.min(1,E.pw/6))}}const S_=PL.filter(alive);
 if(E.ph=='find'||E.ph=='go'){garAir(dt);E.ec=(E.ec||0)-dt;if(E.ec<=0){E.ec=1;garEcho(1)}}
 // the ones in hiding: they come out one after another once someone has walked in, or the generator runs
 if(E.hid.length&&(E.pw>0||E.rm&&S_.some(p=>p.x>E.rm.x&&p.x<E.rm.x+E.rm.w&&p.y>E.rm.y&&p.y<E.rm.y+E.rm.h))){E.wt+=dt;if(E.wt>=(+GART.wk0||0)+E.wn*(+GART.wk1||0)){E.wn++;garWake(E.hid[0],S_[0])}}
 if(E.fb>0&&(E.ph=='find'||E.ph=='go'))E.fb=Math.max(0,E.fb-dt/1.4);   // (from black, at the start)
 if(E.ph=='find'){if(!E.nr&&E.e0&&S_.some(p=>Math.abs(p.x-E.e0.x-E.e0.w/2)<150&&p.y>E.e0.y+E.e0.h-10&&p.y<E.e0.y+E.e0.h+150)){E.nr=1;E.ct=0;sfx('click',E.e0.x+E.e0.w/2,E.e0.y+E.e0.h,.8)}const h=S_.find(p=>garNear(p)&&garHeld(p));
  if(h){const u0=E.hp;E.hp=Math.min(1,E.hp+dt/Math.max(.1,+GART.hold||0));E.by=h;E.cs=(E.cs||0)-dt;if(E.cs<=0){E.cs=.42;sfx('gcrank',E.g.x,E.g.y,1.2)}if(Math.floor(u0*3)<Math.floor(E.hp*3)&&E.hp<1)sfx('gcough',E.g.x,E.g.y,1.2);shk=Math.max(shk,.03+E.hp*.05);if(E.hp>=1)garPower()}
  else{E.hp=Math.max(0,E.hp-dt*.7);E.cs=0}return}
 if(E.ph=='go'){garRush(dt);if(!E.el&&E.pw>=1.7){E.el=E.e0;E.fl='B';E.ct=0;sfx('ding');sfx('power',null,null,.6)}
  if(E.el){const c=escCarC();if(!E.op&&S_.some(p=>Math.hypot(p.x-c.x,p.y-c.y)<GART.open)){E.op=1;escUnbar(E.el);if(typeof pgDoorOpen=='function')pgDoorOpen(E.el);sfx('edoor',c.x,c.y);sfx('ding',c.x,c.y,.7)}if(E.op)E.k=Math.min(1,E.k+dt/1.1);if(E.k>.75&&S_.length&&S_.every(escInCar))elvIn(E)}return}
 elvRide(E,dt,{F:['B','1','2'],T:Math.max(1.6,+GART.ride||0),build:garUp,done:garDone})}
// the generator catches: its room's lamps first, then the others one by one toward the elevator (world/s3-garage.js pgPow), the hum, the elevator's light and bell a moment later
function garPower(){const E=GAR;E.ph='go';E.t=0;E.hp=1;E.pw=.001;sfx('gcatch',E.g.x,E.g.y,1.4);shk=.4;if(E.go)AMB.S.push({x:E.go.x,y:E.go.y,a:{s:'hum',r:620,v:.5}});for(let k=0;k<16;k++)pt.push({x:E.g.x+rnd(-60,60),y:E.g.y-40+rnd(-20,10),vx:rnd(-40,40),vy:-rnd(20,90),l:rnd(.4,.9),c:k%2?'#4a4a50':'#6a6a70'})}
// a player at the panel; holding the use button (E on the keyboard, A on a controller, the button on a touch screen)
function garNear(p){const g=GAR&&GAR.g;return!!g&&Math.hypot(p.x-g.x,p.y-g.y)<GART.reach}
function garHeld(p){if((p.inp=='km'||p.inp=='any')&&(keys.e||GAR.tch))return true;for(const q of GP)if((p.inp=='any'||q.i===p.inp)&&q.b[0])return true;return false}
// up on the main floor: built as every run builds it, the players in the same car of the same bank, its doors still shut
function garUp(E){for(const p of PL){p.hlo=exHas(p,'hl')?p.hl0:0}garEcho(0);build();escClear();BNMC=null;const it=HS.CX&&HS.CX.A.find(q=>q.o&&q.o.a=='elev'&&po(q.o,'st','shut')=='esc');E.bar=escBoard(E,it&&it.o,'2');grid()}
function garDone(E){GAR=null;GARD={el:E.el,bar:E.bar,k:1,t:0,m:HS.CM};nextWave();spT=Math.max(spT,+GART.calm||0)}
// ---------- the car upstairs shuts behind them: once nobody has stood in it or its doorway for a moment; then it is a wall again, dark until the roof escape ----------
function garElevK(o){return GARD&&elvIs(GARD.el,o)?GARD.k:null}
function garDoor(dt){const D=GARD;if(!D)return;if(ESC||!HS||HS.CM!==D.m){GARD=null;return}const o=D.el,inn=(q,m)=>q.x>o.x-m&&q.x<o.x+o.w+m&&q.y>o.y-m&&q.y<o.y+o.h+m+8,busy=PL.some(p=>!p.dead&&inn(p,14))||zs.some(z=>z.hp>0&&inn(z,Math.min(ZT[z.t].r,22)+6));
 if(busy){D.t=0;D.k=Math.min(1,D.k+dt/.8);return}D.t+=dt;if(D.t<.7)return;if(D.k>=1)sfx('edoor',o.x+o.w/2,o.y+o.h);D.k=Math.max(0,D.k-dt/.8);if(D.k<=0){WL.push(...D.bar);GARD=null;grid()}}
// ---------- a life lost down here (lifeLost) ----------
function garLife(){const E=GAR,on=E.pw>0,n=zs.filter(z=>z.hp>0&&!z.gr).length;LIVES--;LLB=3;nq=[];ep=[];bs=[];ckClear();pd=[];fr=[];rg=[];KN=null;RKS=[];GHH=[];GRN=[];ICB=[];GCI=[];GCC=[];SVB=0;bossQ=-1;toSp=0;pend=0;ET=0;BRK=null;bxSet('');
 E.fz=0;E.z=1;E.dk=0;E.cam=null;E.hp=on?1:0;E.ct=0;if(!on){E.t=0;E.fb=.8}const s=on?E.g:{x:HS.px,y:HS.py};
 PL.forEach((p,i)=>{p.dead=0;p.dn=0;p.rv=0;p.hp=p.mx;p.inv=3;p.eat=null;p.bn=0;p.dd=0;p.bo=null;p.hlo=1;p.x=s.x+[0,26,-26,0][i];p.y=s.y+[0,0,0,26][i];push(p,9)});P=PL[0];garPut(on?n:null);music(null);rushAgain()}
// ---------- what the screens say in place of the wave ----------
const garLv=()=>'GARAGE',garPw=()=>GAR.pw>0?'POWER ON':'NO POWER',garMap=()=>GAR.pw>1.7;   // garMap: the little map comes back with the power
const garBack=()=>GAR.pw>0?'BACK TO THE GENERATOR':'BACK TO THE GATE',garAgain=()=>GAR.pw>0?'from the generator':'from the garage gate';
function garWv(){return GAR?'<span><b>B</b>GARAGE</span>':FNL?'<span><b>'+fnlBars()+'/4</b>BARS BROKEN</span>':STG&&stgAsk('end')?'<span><b>'+stgAsk('end').join('</b>')+'</span>':'<span><b>'+wave+'</b>WAVE</span>'}
// the fourth quarter of a three-player screen (the map's place): what to do; with the power on, the map again
function garMini(v){const on=garMap();X.textAlign='center';X.font='12px '+ESCPX;X.fillStyle='#ffcf40';if(!on){X.fillText('NO POWER',v.x+v.w/2,v.y+v.h/2-8);X.font='18px VT323, ui-monospace, monospace';X.fillStyle='#9fb3a0';X.fillText('Find the generator',v.x+v.w/2,v.y+v.h/2+16);return 1}return 0}
// touch screens: the button that starts the generator, held down (it stays the same while it is held: a new one would lose the finger)
function garDom(){if(!P||!alive(P)||GAR.ph!='find'||!bnTch()||!garNear(P)){GAR.tch=0;return''}return'<button data-q=1 class="bxu" style="touch-action:none" onpointerdown="GAR&&(GAR.tch=1);event.preventDefault()" onpointerup="GAR&&(GAR.tch=0)" onpointercancel="GAR&&(GAR.tch=0)" onpointerleave="GAR&&(GAR.tch=0)" oncontextmenu="return false"><b>START GENERATOR</b><small style="color:#3a2a08;opacity:1">hold it down</small></button>'}
// over the generator's panel (drawn late, over the dark): what to press, and how far it is
function garTop(){if(typeof pgHaze=='function')pgHaze();const E=GAR;if(!E||E.ph!='find'||!E.g||mode!='play')return;const p=P,near=p&&alive(p)&&garNear(p);if(!near&&!(E.hp>0))return;const x=E.g.x,y=E.g.y-88;X.save();X.textAlign='center';
 if(near){const t=bnTch()&&!MPn?'START THE GENERATOR':(bnPad(p)?'HOLD A':'HOLD E')+' · START THE GENERATOR';X.font='9px '+ESCPX;const tw=X.measureText(t).width+14;X.fillStyle='rgba(7,10,8,.82)';X.fillRect(x-tw/2,y-12,tw,17);X.fillStyle='#ffcf40';X.fillRect(x-tw/2,y+4,tw,1);X.fillStyle='#ffe9a8';X.fillText(t,x,y)}
 if(E.hp>0){X.lineWidth=7;X.strokeStyle='rgba(7,10,8,.85)';X.beginPath();X.arc(x,y+26,14,0,7);X.stroke();X.lineWidth=4;X.strokeStyle='#ffcf40';X.beginPath();X.arc(x,y+26,14,-Math.PI/2,-Math.PI/2+E.hp*6.283);X.stroke()}X.restore()}
// the card, the arrow once the elevator has power, the fades, the car's floor display
function garHud(){const E=GAR;if(!E||mode!='play')return;X.save();X.globalAlpha=1;escFade(E);const h=+GART.hint||0;
 if(E.ph=='find'){const late=h>0&&E.t>h,a=+GART.arrow||0;if(late&&!E.hs){E.hs=1;E.ct=0}escCard('NO POWER',late?'Follow the cable to the south-east corner':E.nr?'The elevator is dead. Follow the cable':'The elevator is dead. Find the generator',E.ct-.6);if(a>0&&E.t>a&&E.g)escArrow(E.g.x,E.g.y-20,'GENERATOR')}
 else if(E.ph=='go'&&E.el){const c=escCarC(),inn=P&&alive(P)&&escInCar(P),R=rushCard(),g=rushGate();if(R)escCard(R.k<1&&!inn?'THE STREET GATE IS OPENING':R.t-R.t0<5||inn?'THE STREET GATE IS OPEN':'GET TO THE ELEVATOR',inn&&MPn?'Waiting for the others':'They are coming in! Get to the elevator'+(MPn?' · everyone in the car':''),inn?.6:R.t-R.t0);else if(!g)escCard('THE ELEVATOR HAS POWER',inn&&MPn?'Waiting for the others':'Get to the elevator'+(MPn?' · everyone in the car':''),inn?.6:E.ct);rushCam();if(!inn)escArrow(c.x,c.y,'ELEVATOR')}
 else if(E.ph=='ride')escFloor(E.fl,E.fl=='2'?'MAIN FLOOR':'GOING UP');
 X.restore();X.textAlign='left';X.textBaseline='alphabetic'}
// ---------- sound: water dripping somewhere, a groan far off, an echo on everything ----------
function garAir(dt){const E=GAR,D=E.sd,Q=E.src,q=PL.find(alive)||P,at=(a,b)=>{const u=Math.random()*6.283,d=a+Math.random()*(b-a);return[q.x+Math.cos(u)*d,q.y+Math.sin(u)*d]},near=(o,r)=>PL.some(p=>!p.dead&&Math.hypot(p.x-o.x,p.y-o.y)<r);
 D[0]-=dt;if(D[0]<=0){D[0]=rnd(1.6,5.5);const s=at(90,460);sfx('gdrip',s[0],s[1],.8)}D[1]-=dt;if(D[1]<=0){D[1]=rnd(13,30);const s=at(380,560);sfx('gfar',s[0],s[1],1.6)}
 // the dead behind the gate, while someone is near enough to hear them
 if(Q.gate&&!(E.rs&&E.rs.on)&&near(Q.gate,620)){D[2]-=dt;if(D[2]<=0){D[2]=rnd(1.4,3.8);sfx('grattle',Q.gate.x,Q.gate.y,1);if(Math.random()<.45)sfx(Math.random()<.5?'groan':'gfar',Q.gate.x,Q.gate.y,.7)}}
 if(Q.alarm&&near(Q.alarm,560)){D[3]-=dt;if(D[3]<=0){D[3]=rnd(4,8);sfx('galarm',Q.alarm.x,Q.alarm.y,.8)}}
 // a beacon's relay, twice a turn (its light: world/s3-garage.js pgTurn)
 if(GART.red>0&&typeof pgTurn=='function'){const t=performance.now()/1000;for(const b of Q.beac){const n=Math.floor(pgTurn(b,t)/Math.PI);if(b.n!=null&&n!==b.n&&near(b,300))sfx('grelay',b.x,b.y,.5);b.n=n}}
 // the lamps as they come on
 if(E.pw>0&&E.pw<12&&typeof pgTubeOn=='function')for(const o of Q.tube)if(!o._pgs&&E.pw>=pgTubeOn(o)){o._pgs=1;if(o._pgv>=.15&&near(o,760))sfx('gtube',o.x,o.y,.9)}}
// one delay line fed by everything that sounds, its tail damped: the concrete hall. Made once; off (nothing goes into it) anywhere else. It fades out by itself 2.5 s after the garage stops
// asking for it (garUpd does, once a second): paused, the run over, back in the menu, up in the hospital
function garEcho(on){const c=AU.c;if(!c||!c.createDelay)return;try{if(!AU.ec){const i=c.createGain(),d=c.createDelay(1),f=c.createBiquadFilter(),b=c.createGain(),o=c.createGain();i.gain.value=0;d.delayTime.value=.19;f.type='lowpass';f.frequency.value=1500;b.gain.value=.38;o.gain.value=.5;AU.sf.connect(i);i.connect(d);d.connect(f);f.connect(b);b.connect(d);f.connect(o);o.connect(AU.m);AU.ec=i}const g=AU.ec.gain,t=c.currentTime;if(g.cancelScheduledValues)g.cancelScheduledValues(t);g.setTargetAtTime(on?.6:0,t,on?.1:.25);if(on)g.setTargetAtTime(0,t+2.5,.3)}catch(e){}}
Object.assign(SF,{
 // a drop into a puddle, with its ring
 gdrip:(t,d)=>{const f=rnd(900,1500);osc('sine',f,f*1.7,t,.05,.12,d,.002);osc('sine',f*.6,f*1.1,t+.05,.09,.07,d,.004);return .2},
 // a groan at the far end of the hall: only its low part arrives
 gfar:(t,d)=>{vox('sawtooth',rnd(70,86),rnd(48,56),t,1.9,.16,d,240,3.2,4,.5);noise(t+.1,1.6,.03,d,'lowpass',260,140,1,.4);return 2.1},
 // the starter: turning over, slow and heavy
 gcrank:(t,d)=>{for(const o of[0,.19]){osc('sawtooth',62,44,t+o,.17,.22,d,.01);noise(t+o,.13,.16,d,'bandpass',420,240,1.4,.01)}osc('square',122,118,t,.38,.05,d,.02);return .42},
 // it fires once and dies again
 gcough:(t,d)=>{noise(t,.22,.5,d,'lowpass',700,120);osc('sawtooth',78,38,t,.3,.34,d,.004);noise(t+.2,.3,.14,d,'bandpass',600,200,1);return .5},
 // it catches: a bark, then the engine running up to speed
 gcatch:(t,d)=>{noise(t,.3,.6,d,'lowpass',900,140);osc('sine',90,34,t,.35,.5,d);for(let i=0;i<9;i++){const u=t+.12+i*(.15-i*.009);osc('sawtooth',52+i*7,48+i*8,u,.12,.24,d,.006);noise(u,.07,.14,d,'lowpass',500+i*60,200)}osc('sawtooth',60,120,t+1.1,1.1,.14,d,.2);osc('sine',30,60,t+.9,1.3,.3,d,.2);return 2.4},
 // the grille shaken from outside
 grattle:(t,d)=>{const n=3+Math.floor(Math.random()*4);for(let i=0;i<n;i++){const u=t+i*(.07+Math.random()*.05),v=.10+Math.random()*.09;noise(u,.05,v,d,'bandpass',1500+Math.random()*1500,900,4,.001);osc('triangle',330+Math.random()*180,240,u,.07,v*.5,d,.001);osc('square',88,70,u,.05,v*.35,d,.002)}return n*.12+.15},
 // a car alarm with next to nothing left in its battery: two tired whoops
 galarm:(t,d)=>{for(const o of[0,.46]){osc('square',520,300,t+o,.38,.045,d,.05,-20);osc('sawtooth',528,304,t+o,.38,.03,d,.05)}return .9},
 // an emergency light's relay; a tube coming on
 grelay:(t,d)=>{osc('square',1900,1900,t,.008,.07,d,.001);noise(t+.002,.02,.08,d,'bandpass',2600,0,2);return .05},
 gtube:(t,d)=>{osc('triangle',2100,2100,t,.03,.08,d,.001);osc('triangle',2480,2480,t+.09,.03,.07,d,.001);osc('sawtooth',120,120,t+.12,.5,.03,d,.05);noise(t,.04,.08,d,'highpass',3500);return .7}});
// ---------- Game Balance (dev/balance-editor.js): every number above ----------
function garBal(add){const G='gar',a='How it starts',z='Its zombies',n='What a wandering or hidden zombie notices',f='The flashlight (every player has one down there; a Headlamp\'s owner wears that)',l='Light and dark',g='The generator and the elevator';
 add('grOn',G,a,'A campaign run on Zombville General starts in the parking garage',GART,'on',0,0,0,[['on','Yes'],['off','No: on the main floor']]);
 add('grHi',G,z,'Hidden in the generator room',GART,'hide',0,12,1);add('grW0',G,z,'Seconds until the first of them comes once someone walks in',GART,'wk0',0,10,.1);add('grW1',G,z,'Seconds between them after that',GART,'wk1',0,10,.1);
 add('grWa',G,z,'Wandering the garage',GART,'wand',0,20,1);add('grWs',G,z,'How fast a wandering one walks (px a second)',GART,'wsp',0,120,1);
 add('grNe',G,n,'A player this near (px; not through walls)',GART,'near',0,600,5);add('grLi',G,n,'A light on it, this far along the beam (share of its reach; 0 = light never wakes them)',GART,'lite',0,2,.05);add('grLo',G,n,'Seconds in the light before it notices',GART,'look',0,3,.05);
 add('grSh',G,n,'A shot fired this near (px; 0 = it never hears one)',GART,'shot',0,2000,10);add('grTu',G,n,'Seconds it takes to turn round before it comes',GART,'turn',0,3,.05);
 add('grR',G,f,'How far it reaches (px)',GART,'r',60,1200,10);add('grI',G,f,'Brightness',GART,'i',0,3,.05);add('grW',G,f,'Beam width (degrees, edge to edge)',GART,'w',5,160,1);add('grF',G,f,'Fade going out (0 = none, 1 = steady, 3 = fast)',GART,'fd',0,4,.05);
 add('grD',G,l,'How dark it is (1 = pitch black, 0 = as painted)',GART,'dark',0,1,.01);add('grMe',G,l,'The faint light round each player: brightness',GART,'me',0,1.5,.02);add('grMr',G,l,'The faint light round each player: reach (px)',GART,'mr',20,400,2);add('grRe',G,l,'The red emergency lights: brightness',GART,'red',0,2,.05);
 add('grHo',G,g,'Seconds to hold the button to start the generator',GART,'hold',.1,15,.1);add('grRc',G,g,'How near its panel (px)',GART,'reach',20,200,2);add('grOp',G,g,'The elevator opens when a player is this near (px)',GART,'open',60,1200,10);
 add('grRi',G,g,'Seconds the elevator ride takes',GART,'ride',1.6,12,.1);add('grCa',G,g,'Upstairs: seconds before the first zombie of wave 1',GART,'calm',0,30,.5);
 add('grHt',G,g,'Seconds of looking before the prompt says where the generator is (0 = never)',GART,'hint',0,600,5);add('grAr',G,g,'Seconds of looking before an arrow points to it (0 = never)',GART,'arrow',0,900,5);
 const r='The street gate: it opens when the generator runs, and they come in';add('grRu',G,r,'The generator opens the street gate too',GART,'rush',0,0,0,[['on','Yes'],['off','No']]);add('grGd',G,r,'Seconds after the generator starts until the gate moves',GART,'gd',0,60,.1);add('grGt',G,r,'Seconds it takes to roll up',GART,'gt',.2,20,.1);
 add('grN0',G,r,'Zombies that rush in as it opens',GART,'n0',0,80,1);add('grEv',G,r,'Seconds between those who come after them',GART,'ev',.05,10,.05);add('grMx',G,r,'The most of them alive at once',GART,'mx',0,120,1);add('grMp',G,r,'... and how many more for each further player',GART,'mxp',0,60,1);
 add('grLd',G,r,'They reach the elevator this many seconds behind somebody who heads straight for it',GART,'ld',-10,60,.5);add('grRv',G,r,'... but they never run slower than this (× the slowest player\'s own speed)',GART,'rv',.1,4,.05);add('grRx',G,r,'... and never faster than this',GART,'rx',.1,6,.05);add('grRn',G,r,'How fast they are near somebody (× the slowest player\'s own speed)',GART,'rn',.1,4,.05);add('grRj',G,r,'How near that is (px)',GART,'rj',0,1500,10);
 add('grPa',G,r,'How many of them pay Scrap, drops and XP when killed (the rest give nothing)',GART,'pay',0,500,1);add('grCm',G,r,'Seconds the gate\'s camera shows in the corner of the screen (0 = never)',GART,'cam',0,20,.5)}
