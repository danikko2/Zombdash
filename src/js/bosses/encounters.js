//# bosses/encounters.js — environmental boss encounters (the owner's brief, Dec 12; first: the robot in the Warehouse's sorting room)
//# A survivor boss can be seen at work on their map from the first wave, then come out at their boss wave through a scripted
//# introduction, then fight as usual (bosses/survivors.js), then say their piece when beaten. Each encounter is data (ENC, keyed by
//# the map file's id); what the boss does before the fight is an idle loop (ENCIDLE: code, as it is particular to each); the
//# introduction is a list of steps (ENCSTEP: walk, face, reach, wait, say, state, sfx, visor, lights, strike, break, belts, boss).
// While the encounter's boss is at work (HS.EN.ph 'work', 'drain', 'stopped') he is not a zombie or a boss in zs at all: only drawn
// (encItems: a piece in the 2.5D view's order, behind the room's glass), so nothing can see, target, hit or trigger him. The wave
// that brings him (wave ≥ ENC.wave in the campaign, when the map's survivor is him) calls svSpawn, which starts the introduction
// instead (encTake); the wave is held open while it plays (encBusy, game/update.js); at its 'boss' step the real svSpawn puts the
// boss where he stands (with his visor red, z.rv). Beaten (svDown), he is drawn by the encounter again (KN.own), with his lines.
// Split screen: one game, so one encounter state for every player; he turns to the nearest player still standing; nothing moves
// a camera. Each run builds it afresh (encMake from cmBuild): a restart puts the glass back and sets him working again.
// Numbers: speeds in px/s; the in-belt's feed every feed[0]..feed[1] s, at most max boxes on it; belts run at belt px/s and get up
// to speed (or stop) at acc px/s²; the motor's hum every hum s; a pool of boxes boxes
const ENCC={walk:64,run:92,turn:9,feed:[3.4,6.2],max:3,belt:14,acc:10,hum:.85,boxes:12};
// spots: [x, y of his feet, facing in degrees: 0 east, 90 south (toward the camera), -90 north, 180 west]
const ENC={
 // (map coordinates: the Warehouse grew 448 px to the west on Dec 12, tools/gen/warehouse-dock-yard.js, and these moved with it)
 'builtin-warehouse':{ci:1,wave:20,room:[911,683,1290,858],brk:'wsgbrk',door:'wsgdoor',lane:791,lights:[1008,1183],
  belts:[{at:[991,758],k:'in'},{at:[1198,758],k:'out',sp:'putb'},{at:[1098,828],k:'out',sp:'putc'}],
  spots:{pick:[1054,787,-90],putb:[1140,787,-90],putc:[1042,795,90],term:[1220,807,90],slot:[940,791,180],tun:[1230,787,-90],brk:[992,840,90],out:[992,896,90]},
  idle:'sorter',
  // Free Play: the room as the campaign left it (the panel broken, the belts stopped, the robot gone)
  free:'after',
  // the introduction (about 7.5 s): the empty belt checked, a look at the terminal, the error; the second look; the visor goes red and
  // he turns to the nearest player; out through the panel in front of him
  intro:[{do:'belts',t:3},{do:'walk',to:'pick',run:1},{do:'face',a:-90,t:.15},{do:'reach',r:1,t:.25,e:1},{do:'wait',t:.15},{do:'reach',r:0,t:.15,e:1},
   {do:'face',to:'term',t:.2},{do:'wait',t:.15},{do:'state',v:'err'},{do:'sfx',n:'encErr'},
   {do:'say',L:['ERROR.','NO PACKAGES DETECTED.'],l:1.7,w:1.1},
   {do:'face',a:-90,t:.15},{do:'reach',r:1,t:.2,e:1},{do:'wait',t:.1},{do:'reach',r:0,t:.15,e:1},
   {do:'say',L:['PRODUCTIVITY DOWN 100%.'],l:1.5,w:1},
   {do:'visor',v:1},{do:'lights',v:1},{do:'state',v:'alarm'},{do:'sfx',n:'encMalf'},{do:'face',to:'player',t:.45},
   {do:'say',L:['THIS IS YOUR FAULT.'],l:1.8,w:.45},
   {do:'walk',to:'brk',run:1},{do:'face',a:90,t:.15},{do:'strike',crk:.55},{do:'wait',t:.12},{do:'strike',crk:1},{do:'wait',t:.08},{do:'break'},
   {do:'walk',to:'out',run:1},{do:'boss'}],
  // beaten: the visor flickers back to cyan over flick s (before the usual 5.5 s of the beaten boss: KN.t starts at -flick), then
  // his lines, each from its time on KN.t (a bubble shows from .7 s)
  post:{flick:.8,lines:[[0,['SYSTEM REBOOT COMPLETE.']],[2.1,['NEW OBJECTIVE REQUIRED.']],[3.6,['NOW ACCEPTING','ALTERNATIVE EMPLOYMENT.']]]}}};

// ---------- build: from cmBuild, after everything else ----------
// kept off the map's saved and compared data: HS.EN and a belt's o._cv are hidden properties (JSON, copies and saves skip them)
function encHide(o,k,v){Object.defineProperty(o,k,{value:v,writable:true,configurable:true,enumerable:false})}
function encMake(d){if(!HS)return;encHide(HS,'EN',null);for(const o of d&&d.obj||[])if(o._cv)o._cv=null;const D=d&&ENC[d.id];if(!D)return;
 // in the campaign only where this map's survivor is still him (a custom campaign may put someone else here)
 try{if(GMD=='c'&&typeof cBossNow=='function'&&cBossNow()!==D.ci)return}catch(e){return}
 const B=[];for(const b of D.belts){const o=(d.obj||[]).find(o=>o.k=='conveyor'&&Math.abs(o.x-b.at[0])<1&&Math.abs(o.y-b.at[1])<1);if(!o)return;
  const st={k:b.k,sp:b.sp,o,x0:o.x-74,L:148,cy:o.y-6,v:ENCC.belt,off:0,B:[]};encHide(o,'_cv',st);B.push(st)}
 const bw=(d.walls||[]).find(w=>w.id==D.brk);
 const s=D.spots.pick,A={x:s[0],y:s[1],a:s[2]*Math.PI/180,rc:0,rv:0,box:null,q:[],t:0,ws:0,p:{ci:D.ci,v:0,x:s[0],y:s[1]-18,a:s[2]*Math.PI/180,cur:(CH[D.ci]||{}).w||0,mv:0,fk:0,rl:0,inv:0,cb:null,rv:0}};
 const pool=[];for(let i=0;i<ENCC.boxes;i++)pool.push({on:0,s:0,w:11,d:9,h:8,sc:0});
 encHide(HS,'EN',{D,id:d.id,B,pool,A,ph:'work',ms:'ok',ft:1.2,hum:0,say:null,si:-1,al:0,lt:0,bw:bw?{x:bw.x,y:bw.y,w:bw.w,h:bw.h}:null,t:0});
 // outside the campaign (Free Play) a map can start as if the campaign had already been: D.free 'after' = the panel broken, the belts
 // stopped and empty, nobody in the room (the glass broken on the first frame, once the 2.5D view is built)
 if(GMD!='c'&&D.free=='after'){const E=HS.EN;E.ph='after';E.ms='idle';E.A.gone=1;E.pa=1;for(const b of B)b.v=0}
 // nobody spawns in the room
 const R=D.room;HS.NS=(HS.NS||[]).concat([[R[0],R[1],R[2],R[3]]])}
function encNow(){return typeof HS!='undefined'&&HS&&HS.EN||null}
// the wave is held open while the introduction plays (game/update.js)
function encBusy(){const E=encNow();return!!(E&&E.ph=='intro')}
// the room's state for its lights and screens (world/sorting-pieces.js): 'ok', 'idle', 'err', 'alarm'; 'ok' away from the room
function encState(x,y){const E=encNow();if(!E)return'ok';const R=E.D.room;if(x!=null&&(x<R[0]-80||x>R[2]+80||y<R[1]-80||y>R[3]+80))return'ok';return E.ms}
// a glass door's status light (world/perspective-glass.js)
function encLamp(w){const st=encState(w&&w.x0,w&&w.y0);if(st=='err'||st=='alarm')return Math.floor(performance.now()/180)%2?'#ff4a3a':'#8a1a14';return st=='idle'?'#c8b040':'#5fe36a'}

// ---------- the boxes and the belts ----------
function encBox(E){const b=E.pool.find(q=>!q.on);if(!b)return null;b.on=1;b.sc=0;b.w=10+Math.floor(Math.random()*4);b.d=8+Math.floor(Math.random()*3);b.h=7+Math.floor(Math.random()*4);return b}
function encFree(b){b.on=0}
function encBelts(E,dt){const run=E.ph=='work'||E.ph=='drain'||E.dn>0;
 for(const b of E.B)for(let i=b.B.length-1;i>=0;i--){const x=b.B[i];if(x.fo!=null){x.fo-=dt;if(x.fo<=0){b.B.splice(i,1);encFree(x);x.fo=null}}}
 for(const b of E.B){const tg=run?ENCC.belt:0;b.v=b.v<tg?Math.min(tg,b.v+ENCC.acc*dt):Math.max(tg,b.v-ENCC.acc*dt);b.off=(b.off+b.v*dt)%8;
  // front box first: each moves on until the end stop (the in-belt) or the box ahead of it
  b.B.sort((p,q)=>q.s-p.s);let lim=b.k=='in'?b.L-4:1e9;
  for(const x of b.B){x.s=Math.min(x.s+b.v*dt,lim-x.w/2);lim=x.s-x.w/2-2}
  // an out-belt's boxes go into its scanner tunnel (a beep as each is read) and are gone
  if(b.k=='out')for(let i=b.B.length-1;i>=0;i--){const x=b.B[i];if(!x.sc&&x.s>b.L-24){x.sc=1;sfx('encScan',b.x0+b.L-14,b.cy,.8)}if(x.s>=b.L-6){b.B.splice(i,1);encFree(x)}}}
 // the feed: a new box comes through the slot onto the in-belt now and then while the room works
 const I=E.B.find(b=>b.k=='in');if(I&&E.ph=='work'){E.ft-=dt;if(E.ft<=0&&I.B.length<ENCC.max&&!I.B.some(x=>x.s<x.w+6)){const x=encBox(E);if(x){x.s=2;I.B.push(x)}E.ft=ENCC.feed[0]+Math.random()*(ENCC.feed[1]-ENCC.feed[0])}}
 // drained: the belts empty and nothing in his hands, the machinery stops
 if(E.ph=='drain'&&!E.B.some(b=>b.B.length)&&!E.A.box){E.ph='stopped';E.ms='idle'}
 // the motors' hum, quieter as they slow and as you go away (sfx is positional)
 const sp=Math.max(...E.B.map(b=>b.v))/ENCC.belt;E.hum-=dt;if(sp>.05&&E.hum<=0){E.hum=ENCC.hum;const R=E.D.room;sfx('encHum',(R[0]+R[2])/2,(R[1]+R[3])/2,.55*sp)}}

// ---------- him: one action at a time from his queue (walk, face, reach, wait, take, put, call) ----------
const ENCA={
 walk(A,q,dt,E){const sp=q.run?ENCC.run:ENCC.walk,dx=q.x-A.x,dy=q.y-A.y,d=Math.hypot(dx,dy);if(d<1.5){A.x=q.x;A.y=q.y;return 1}const s=Math.min(d,sp*dt);A.x+=dx/d*s;A.y+=dy/d*s;A.a=encTurn(A.a,Math.atan2(dy,dx),ENCC.turn*dt);A.mv=1;return 0},
 face(A,q,dt){if(q.t0==null){q.t0=q.t||.25;q.a0=A.a}q.u=(q.u||0)+dt;const k=Math.min(1,q.u/q.t0);A.a=encLerpA(q.a0,q.a,k*k*(3-2*k));return k>=1},
 reach(A,q,dt){if(q.r0==null){q.r0=A.rc;A.re=q.e?1:0}q.u=(q.u||0)+dt;const k=Math.min(1,q.u/(q.t||.3));A.rc=q.r0+(q.r-q.r0)*k*k*(3-2*k);return k>=1},
 wait(A,q,dt){q.u=(q.u||0)+dt;return q.u>=q.t},
 call(A,q,dt,E){q.f(A,E);return 1}};
function encTurn(a,b,k){let d=b-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return a+Math.max(-k,Math.min(k,d))}
function encLerpA(a,b,k){let d=b-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return a+d*k}
// a walk to a spot: along the lane between the belts when it means going across
function encWalk(E,to,run){const A=E.A,S=typeof to=='string'?E.D.spots[to]:to,L=E.D.lane,Q=[];if(!S)return Q;const tx=S[0],ty=S[1];
 if(Math.abs(A.x-tx)>6&&Math.abs(A.y-L)>3)Q.push({k:'walk',x:A.x,y:L,run});if(Math.abs(A.x-tx)>6&&Math.abs(ty-L)>3)Q.push({k:'walk',x:tx,y:L,run});Q.push({k:'walk',x:tx,y:ty,run});return Q}
const encFace=(a,t)=>({k:'face',a:a*Math.PI/180,t:t||.25}),encReach=(r,t,e)=>({k:'reach',r,t:t||.3,e:e?1:0}),encWait=t=>({k:'wait',t});
function encDo(E,dt){const A=E.A;A.mv=0;let n=0;while(A.q.length&&n++<4){const q=A.q[0];if(!ENCA[q.k](A,q,dt,E))break;A.q.shift();dt=0}}

// ---------- the idle loops ----------
const ENCIDLE={
 // the robot sorting: takes the box waiting at the in-belt's end, sets it on one of the out-belts (sorted by its size), now and then
 // keys something into the terminal or checks a slot or a tunnel; with no box coming he waits at the belt and looks about
 sorter(E){const A=E.A,D=E.D,I=E.B.find(b=>b.k=='in'),r=Math.random;
  if(A.box){const big=A.box.w+A.box.h>=19,O=E.B.filter(b=>b.k=='out'),b=O[big?0:1]||O[0],free=!b.B.some(x=>x.s<x.w+18);
   if(!free){A.q.push(encWait(.4+r()*.4));return}
   A.q.push(...encWalk(E,b.sp),encFace(D.spots[b.sp][2]),encReach(1,.32),{k:'call',f:(A,E)=>{const x=A.box;A.box=null;if(x){x.s=10;b.B.push(x)}sfx('encThud',A.x,A.y-30,.7)}},encReach(0,.28,1),encWait(.15+r()*.35));return}
  const ready=I&&I.B.find(x=>x.s>=I.L-5-x.w/2);
  if(ready){A.q.push(...encWalk(E,'pick'),encFace(D.spots.pick[2]),encReach(1,.3,1),{k:'call',f:(A,E)=>{const i=I.B.indexOf(ready);if(i>=0){I.B.splice(i,1);A.box=ready}sfx('encThud',A.x,A.y-30,.5)}},encReach(0,.3),encWait(.1+r()*.3));
   if(r()<.12)A.q.push(encFace(D.spots.pick[2]+(r()<.5?-55:55),.3),encWait(.3),encFace(D.spots.pick[2],.3));return}
  // nothing to take: something else, or wait at the belt
  const k=r();
  if(E.ph=='work'&&k<.26){A.q.push(...encWalk(E,'term'),encFace(D.spots.term[2]),encReach(.55,.25,1),{k:'call',f:(A,E)=>sfx('encBeep',A.x,A.y,.6)},encWait(.45+r()*.4),{k:'call',f:(A,E)=>sfx('encBeep',A.x,A.y,.6)},encWait(.3),encReach(0,.25,1),encWait(.2));return}
  if(k<.4&&E.ph!='stopped'){const sp=r()<.5?'slot':'tun';A.q.push(...encWalk(E,sp),encFace(D.spots[sp][2]),encWait(.7+r()*.5),encFace(D.spots[sp][2]+(r()<.5?-30:30),.35),encWait(.4),encFace(D.spots[sp][2],.3));return}
  A.q.push(...encWalk(E,'pick'),encFace(D.spots.pick[2]),encWait(.5+r()*.9));
  // the belts stopped (just before his wave): a puzzled look along the empty belt toward the slot, and back
  if(E.ph!='work'&&r()<.5)A.q.push(encFace(180,.5),encWait(.6),encFace(D.spots.pick[2],.4))}};

// ---------- the introduction ----------
const ENCSTEP={
 // the belts finish what's on them (up to s.t s, his sorting going on), then stop; anything left fades off
 belts(E,s){E.ph='intro';E.dn=E.B.some(b=>b.B.length)||E.A.box?(s.t||3):0;if(!E.dn){E.ms='idle'}return[]},
 walk(E,s){return encWalk(E,s.to,s.run)},
 face(E,s){let a=s.a!=null?s.a*Math.PI/180:null;const A=E.A;
  if(s.to=='player'){const T=encTarget(E);a=T?Math.atan2(T.y-A.y,T.x-A.x):Math.PI/2}else if(s.to){const S=E.D.spots[s.to];if(S)a=Math.atan2(S[1]-A.y,S[0]-A.x)}
  return[{k:'face',a:a==null?A.a:a,t:s.t||.25}]},
 reach(E,s){return[encReach(s.r,s.t,s.e)]},
 wait(E,s){return[encWait(s.t)]},
 say(E,s){E.say={L:s.L,l:s.l||1.8,m:s.l||1.8};sfx('encTalk',E.A.x,E.A.y,.9);return[encWait(s.w!=null?s.w:s.l||1.8)]},
 state(E,s){E.ms=s.v;return[]},
 sfx(E,s){sfx(s.n,E.A.x,E.A.y,1);return[]},
 visor(E,s){E.vt=s.v?.32:0;E.A.rv=s.v?1:0;return[]},
 lights(E,s){E.al=s.v?1:0;return[]},
 // a blow at the panel in front of him: his arm out and back, the glass cracking to crk (0..1)
 strike(E,s){return[encReach(1,.07,1),{k:'call',f:(A,E)=>{encCrack(E,s.crk)}},encWait(.06),encReach(0,.14,1)]},
 break(E,s){return[{k:'call',f:(A,E)=>encShatter(E)}]},
 boss(E,s){return[{k:'call',f:(A,E)=>encBoss(E)}]}};
// the player he turns to: the nearest one still standing (any, if none is)
function encTarget(E){let best=null,bd=1e9;for(const q of PL||[]){if(!q||q.dead||q.dn)continue;const d=Math.hypot(q.x-E.A.x,q.y-E.A.y);if(d<bd){bd=d;best=q}}return best||(PL&&PL[0])||null}
function encIntro(E,dt){const A=E.A,S=E.D.intro;
 if(E.dn>0){E.dn-=dt;const left=E.B.some(b=>b.B.some(x=>x.fo==null))||A.box;if(left&&E.dn>0){if(!A.q.length&&ENCIDLE[E.D.idle])ENCIDLE[E.D.idle](E);return}
  if(A.q.length&&!A.box&&!left)return;E.dn=0;A.q=[];encClear(E);E.ms='idle'}
 // the next steps in turn; the ones that take no time (a state, a sound, the visor) all in the same frame
 while(!A.q.length&&E.si<S.length-1&&E.ph=='intro'){E.si++;const s=S[E.si],f=ENCSTEP[s.do];if(f)A.q.push(...f(E,s))}}
// the wave's survivor boss arrives: here, the introduction starts instead (once a run); false where there is none
function encTake(){const E=encNow();if(!E||E.ph=='intro'||E.ph=='boss'||E.ph=='done'||E.ph=='after')return false;if(typeof wave!='undefined'&&wave<E.D.wave&&!E.dev)return false;
 E.ph='intro';E.si=-1;E.ms='idle';E.t=0;E.mus=1;
 // whatever he was doing with empty hands (keying the terminal, a look at the slot) stops: his arms down
 if(!E.A.box)E.A.q=[encReach(0,.15,1)];
 // a first step for the belts starts at once (the belts keep going), whatever he's in the middle of
 const s0=E.D.intro[0];if(s0&&s0.do=='belts'){E.si=0;ENCSTEP.belts(E,s0)}return true}
// anything still on the belts when the introduction starts (the break before it skipped early): fades off over .4 s, the box in his
// hands set back on the in-belt first
function encClear(E){const A=E.A,I=E.B.find(b=>b.k=='in');if(A.box){const x=A.box;A.box=null;if(I){x.s=I.L-4-x.w/2;I.B.push(x)}else encFree(x)}
 A.rc=0;for(const b of E.B)for(const x of b.B)if(x.fo==null)x.fo=.4}
// the panel struck: cracks spreading on its face (the 2.5D view) and a ring of grit off it
function encCrack(E,k){const w=encWall(E);if(w){w.crk=k;w.cu=.5;w.ct=36}const b=E.bw;sfx('encCrack',E.A.x,E.A.y,1);shk=Math.max(shk,.1);
 if(b)for(let i=0;i<6;i++)pt.push({x:b.x+b.w/2+rnd(-8,8),y:b.y+b.h,vx:rnd(-30,30),vy:rnd(10,60),l:.35,c:i%2?'#cfe8f8':'#9ec4dc'})}
function encWall(E){const V=HS&&HS.PV;return V&&V.W.find(w=>w.w&&w.w.id==E.D.brk)||null}
// the panel breaks: gone from the walls people and bullets meet and from the way-finding grid (at once), drawn as an empty frame
// with shards; glass flying out and lying on the floor for the rest of the run
function encShatter(E,quiet){const b=E.bw,w=encWall(E);if(w){w.brk=1;w.crk=0}E.broke=1;
 if(b){const same=e=>cmSameBox(e,b);WL=WL.filter(e=>!same(e));if(typeof grid=='function')grid();
  const cx=b.x+b.w/2,C=['#e8f6ff','#bfe6ff','#8fc3e8','#a9c3d6'];if(!quiet)for(let i=0;i<34;i++)pt.push({x:b.x+Math.random()*b.w,y:b.y+b.h/2,vx:rnd(-70,70),vy:i%4?rnd(30,170):rnd(-60,20),l:rnd(.35,.8),c:C[i%4]});
  try{const g=BG.getContext('2d');for(const[x,y,sc,vr]of[[cx,b.y+20,.9,.31],[cx-16,b.y+34,.55,.62],[cx+18,b.y+28,.5,.84],[cx+2,b.y-12,.45,.15]])cmDecDraw(g,{dc:'glass',x,y,sc,vr,op:.85})}catch(e){}
  if(!quiet)sfx('encShatter',cx,b.y,1)}if(!quiet)shk=Math.max(shk,.22)}
// the boss comes out: the real survivor boss put where he stands, facing the same way, his visor red; the boss music
function encBoss(E){const A=E.A,n0=zs.length;E.ph='boss';E.say=null;try{if(typeof svSpawn.base=='function')svSpawn.base()}catch(e){}
 const z=zs.slice(n0).find(z=>z.t==15&&z.ci==E.D.ci);if(z){z.x=A.x;z.y=A.y-24;z.fa=A.a;z.rv=1;z.hx=null;z.cd=Math.max(z.cd||0,1.2)}A.gone=1;if(E.mus)music('boss')}

// ---------- every frame (svTick) ----------
function encTick(dt){const E=encNow();if(!E)return;E.t+=dt;
 // after the campaign (Free Play): the panel already broken, quietly; nothing more
 if(E.ph=='after'){if(E.pa&&(encWall(E)||E.t>.2)){E.pa=0;encShatter(E,1)}return}
 // the campaign's boss wave is next: no more boxes once the wave before it is cleared; what's on the belts is sorted, then they stop
 if(E.ph=='work'&&GMD=='c'&&typeof wave!='undefined'&&(wave>=E.D.wave||wave==E.D.wave-1&&typeof BRK!='undefined'&&BRK))E.ph='drain';
 encBelts(E,dt);
 if(E.mus&&E.ph=='intro'){music(null)}
 if(E.vt>0){E.vt-=dt;E.A.rv=E.vt>0?Math.floor(E.vt/.06)%2:1}
 if(E.ph=='work'||E.ph=='drain'||E.ph=='stopped'){if(!E.A.q.length&&ENCIDLE[E.D.idle])ENCIDLE[E.D.idle](E)}
 else if(E.ph=='intro')encIntro(E,dt);
 else if(E.ph=='done')encPost(E,dt);
 if(E.ph!='boss')encDo(E,dt);
 if(E.say){E.say.l-=dt;if(E.say.l<=0)E.say=null}
 // his stand-in for the character rig: what he holds, his visor, his walk
 const A=E.A,p=A.p,x0=p.x,y0=p.y;p.x=A.x;p.y=A.y-18;p.a=A.a;p.mv=A.mv?1:0;p.rv=A.rv;p.ng=1;
 p.cb=A.box?{w:A.box.w,h:A.box.h+2,r:A.rc}:A.rc>.02?{w:12,h:10,r:A.rc,e:1}:{e:1,down:1};
 try{if(typeof crTick=='function'&&crDef(p))crTick(p,x0,y0,dt)}catch(e){}}
// beaten: his visor flickers back to cyan, the machine reboots, then his lines in turn
function encPost(E,dt){if(!KN)return;const P_=E.D.post,t=KN.t;E.A.rv=t<0?Math.floor(-t/.07)%2:0;if(t>=0&&!E.boot){E.boot=1;E.ms='idle';E.al=0;sfx('encBoot',E.A.x,E.A.y,1)}
 let L=null;for(const[t0,ln]of P_.lines)if(t>=t0)L=ln;if(L)KN.ln=L}
function encDown(z){const E=encNow();if(!E||E.ph!='boss'||!z||z.ci!==E.D.ci||!KN)return;KN.own=1;E.ph='done';const A=E.A;A.gone=0;A.x=KN.x;A.y=KN.y+24;A.q=[];A.rc=0;A.rv=1;
 const T=encTarget(E);A.a=T?Math.atan2(T.y-A.y,T.x-A.x):Math.PI/2;KN.t=-(E.D.post.flick||0);KN.ln=E.D.post.lines[0][1]}

// ---------- drawing ----------
// him, at his feet (the character rig's picture, as the players and the bosses are drawn); the old sprite if the new art is off
function encActor(g,E){const A=E.A;if(A.gone)return;const p=A.p,fx=Math.round(A.x),fy=Math.round(A.y);
 g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(A.x,fy-2,11,3.5,0,0,7);g.fill();
 let ok=0;try{if(typeof crPic=='function'&&crOn(p)){const{c}=crPic(p);if(c&&c.cv){const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;g.drawImage(c.cv,fx-CRAX,fy-CRAY);g.imageSmoothingEnabled=sm;ok=1}}}catch(e){}
 if(!ok&&typeof svBody=='function'){const k=SVK,h=64*k/1.6;try{(svBody.base||svBody)(E.D.ci,A.x,fy,Math.cos(A.a)<0?-1:1,A.mv?1:0,k,A.a,{gun:false})}catch(e){}}}
// the room's light: two warm pools under the light bars; in the alarm, a red glow over the floor, pulsing with the beacons
function encLights(g,E){const R=E.D.room,t=performance.now()/1000;g.save();g.globalCompositeOperation='lighter';
 for(const x of E.D.lights||[]){const y=R[1]+70,gr=g.createRadialGradient(x,y,6,x,y,86);gr.addColorStop(0,'rgba(255,236,190,.10)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-90,y-90,180,180)}
 if(E.al){const k=.5+.5*Math.sin(t*9),cx=(R[0]+R[2])/2,cy=(R[1]+R[3])/2,gr=g.createRadialGradient(cx,cy,10,cx,cy,220);gr.addColorStop(0,'rgba(255,40,30,'+(.10+.12*k)+')');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(R[0],R[1],R[2]-R[0],R[3]-R[1])}
 g.restore()}
// for the 2.5D view's pieces (perspective-models.js pvAfter): the room's light (at the back) and him, each in order by its front
function encItems(V,g,c,Z,pr,v0,v1,v2,v3){const E=encNow();if(!E)return[];const R=E.D.room,A=E.A,L=[];if(R[0]>v2||R[2]<v0||R[1]>v3||R[3]<v1)return L;
 L.push({ck:E,k:'enl',live:1,nph:1,fp:[[R[0],R[1],R[2],R[1]+4]],fy:R[1]+2,mx:(R[0]+R[2])/2,my:R[1]+2,d:q=>encLights(q,E)});
 if(!A.gone)L.push({ck:A,k:'ena',live:1,nph:1,fp:[[A.x-10,A.y-6,A.x+10,A.y]],fy:A.y,mx:A.x,my:A.y-3,d:q=>encActor(q,E)});return L}
// his speech bubble (with the bosses', after the roofs and the light)
function encTalk(){const E=encNow();if(!E||!E.say||E.A.gone)return;const s=E.say,a=Math.min(1,s.l/.3,(s.m-s.l)/.15+.2);svBubble(E.A.x,E.A.y-44,s.L,a,E.D.ci)}

// ---------- hooks ----------
if(typeof cmBuild=='function'){const b0=cmBuild;cmBuild=function(d){const r=b0.apply(this,arguments);try{encMake(d)}catch(e){if(typeof HS!='undefined'&&HS)encHide(HS,'EN',null)}return r}}
if(typeof svSpawn=='function'){const s0=svSpawn;svSpawn=function(){if(encTake())return;return s0.apply(this,arguments)};svSpawn.base=s0}
if(typeof svTick=='function'){const t0=svTick;svTick=function(dt){t0(dt);try{encTick(dt)}catch(e){}}}
if(typeof svDown=='function'){const d0=svDown;svDown=function(z){const r=d0(z);try{encDown(z)}catch(e){}return r}}
// the fight: the broken panel lets anyone through, but he goes back into the room only after a player who's in there (backing away
// from you, he meets the gap as if the glass were still in it, so he can't hide behind the glass)
if(typeof svMove=='function'){const m0=svMove;svMove=function(z,a,v,dt,fly){const ox=z.x,oy=z.y;m0.apply(this,arguments);try{encKeep(z,ox,oy,v,dt,fly)}catch(e){}}}
function encKeep(z,ox,oy,v,dt,fly){const E=encNow();if(!E||E.ph!='boss'||fly||!z||z.ci!==E.D.ci||!E.bw)return;const b=E.bw,R=E.D.room,r=z.pr||13;
 if(oy<b.y+b.h)return;for(const q of PL||[])if(q&&!q.dead&&!q.dn&&q.x>R[0]&&q.x<R[2]&&q.y>R[1]&&q.y<b.y+b.h)return;
 const nx=cl(z.x,b.x,b.x+b.w),ny=cl(z.y,b.y,b.y+b.h),dx=z.x-nx,dy=z.y-ny,d=Math.hypot(dx,dy);if(d>=r)return;
 if(d>.01){z.x+=dx/d*(r-d);z.y+=dy/d*(r-d)}else z.y=b.y+b.h+r;const ex=v*dt;z.wallHit=ex>1.5&&Math.hypot(z.x-ox,z.y-oy)<ex*.35}
if(typeof svTalk=='function'){const k0=svTalk;svTalk=function(){k0();try{encTalk()}catch(e){}}}
// a flat map (no 2.5D view): him drawn with the boss extras instead; beaten, his own figure (KN.own) instead of the old one
if(typeof svExtra=='function'){const x0=svExtra;svExtra=function(){x0();const E=encNow();if(E&&!(HS&&HS.PV)){try{encLights(X,E);encActor(X,E)}catch(e){}}}}

// ---------- the sounds ----------
if(typeof SF!='undefined')Object.assign(SF,{
 encHum:(t,d)=>{osc('sine',55,55,t,1.1,.10,d,.25);osc('sine',110,110,t,1.1,.045,d,.25);osc('sawtooth',165,165,t,1.1,.01,d,.3);noise(t,1.1,.025,d,'lowpass',320,260,.7,.25);return 1.1},
 encScan:(t,d)=>{osc('square',1760,1760,t,.05,.045,d);osc('square',2350,2350,t+.07,.06,.045,d);return .14},
 encThud:(t,d)=>{noise(t,.07,.16,d,'lowpass',520,200,.8);osc('sine',150,80,t,.06,.1,d);return .08},
 encBeep:(t,d)=>{osc('square',1320,1320,t,.04,.035,d);osc('square',990,990,t+.06,.04,.035,d);return .1},
 encErr:(t,d)=>{for(let i=0;i<3;i++)osc('square',196,196,t+i*.2,.14,.07,d);osc('square',147,147,t+.6,.32,.07,d);return .95},
 encTalk:(t,d)=>{const n=6+(Math.random()*4|0);for(let i=0;i<n;i++){const f=[330,370,294,247,262,220][Math.random()*6|0];osc('square',f,f*.97,t+i*.1,.07,.04,d);osc('sine',f*2,f*2,t+i*.1,.07,.018,d)}return n*.1},
 encMalf:(t,d)=>{osc('sawtooth',720,70,t,.85,.07,d);osc('square',96,58,t+.1,.65,.045,d);for(let i=0;i<6;i++)noise(t+i*.11,.05,.1,d,'bandpass',2000+i*400,0,3);return .95},
 encCrack:(t,d)=>{noise(t,.05,.32,d,'highpass',3500);osc('sine',2600,2200,t,.12,.05,d);noise(t+.02,.18,.09,d,'bandpass',4200,2400,4);return .25},
 encShatter:(t,d)=>{noise(t,.5,.48,d,'highpass',2600,1500,.8);noise(t,.18,.32,d,'lowpass',900,200,.8);for(let i=0;i<9;i++){const f=2600+Math.random()*3400;osc('sine',f,f*.97,t+.04+Math.random()*.5,.09+Math.random()*.1,.045,d)}return .7},
 encBoot:(t,d)=>{[523,659,784,1047].forEach((f,i)=>osc('square',f,f,t+i*.09,.08,.045,d));osc('sine',1047,1047,t+.36,.3,.045,d);return .7}});

// ---------- test mode: see the introduction now ----------
// the switch Boss intro key: in game, U on a map with an encounter skips to it (the campaign: its boss wave, as if the wave before had
// just been cleared; elsewhere: the introduction and the fight alone)
if(typeof DTL!='undefined')DTL.push(['encu','Boss intro key','in game, U on a map with a boss encounter (the Warehouse: the robot at the sorting room) skips straight to its introduction at the boss wave; at Port Mortem to the quiet yard of wave 20, pressed again to the end of the fight, then to the boat; at Pearly Gates off the road, to Kirk\'s arrival, past it, then bar after bar (the pause screen also lets you pick what he does next)']);
function encDev(){const E=encNow();if(!(typeof DT=='function'&&DT('encu'))||mode!='play'||!E||E.ph=='intro'||E.ph=='boss'||E.ph=='done'||E.ph=='after')return 0;
 zs.length=0;toSp=0;BRK=null;if(GMD=='c'){wave=E.D.wave-1;nextWave()}else{wave=E.D.wave;E.dev=1;encTake()}
 try{FT.push({x:P.x,y:P.y-44,t:'BOSS INTRO',c:'#ffd24a',l:1})}catch(e){}return 1}
// the same on the pause screen while the switch is on (a telephone has no U)
const encPzB=(f,n,d)=>`<button data-q=1 class="np pzo" onclick="resume();${f}">${n}<small>test mode${d?' · '+d:''}</small></button>`;
function encPause(){return typeof DT=='function'&&DT('encu')?encPzB('encDev()||encNone()','SKIP AHEAD','next boss step (U)'):''}
function encNone(){try{FT.push({x:P.x,y:P.y-44,t:'NOTHING TO SKIP TO HERE',c:'#ffd24a',l:1.4})}catch(e){}return 0}
if(typeof addEventListener=='function')addEventListener('keydown',e=>{if(e.key!='u'&&e.key!='U')return;const t=e.target&&e.target.tagName;if(t=='INPUT'||t=='TEXTAREA'||e.repeat)return;if(encDev()&&e.preventDefault)e.preventDefault()});
