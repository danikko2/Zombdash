//# bosses/watts.js — Dr. Watts, Zombville General's survivor boss: four phases, blackouts, and the Life Support 3000
// ---------- Dr. Watts (19): white lab coat over teal scrubs, blue gloves, two defibrillator paddles ----------
// One health bar (SVS[19].hp, scaled once by players and difficulty in svSpawn), four phases. Each phase starts exactly at its
// threshold (wtCut clamps a big hit there, so none is skipped):
//   1  100–75%  on foot. Rotation: Electric Shots, Electric Shots, CLEAR!, Electric Shots, Anesthesia.
//   2   75–50%  on foot, faster; more shots, a wider CLEAR!, two canisters. Rotation: Electric Shots, Electric Shots,
//               Emergency Transport, CLEAR!, Anesthesia (Code Blue was taken out on Dec 1, 2026; its floor grids live on in
//               Critical Overload). Lights Out runs on its own timer: one wing goes dark straight away,
//               then up to two wings every 22 s.
//   3   50–25%  the Life Support 3000 drives up (on Zombville General out of its locked room, world/hideout.js), he jumps in (invulnerable only while that happens, about 4 s). Rotation: Dual
//               Defibrillators, Shock Barrage, Dual Defibrillators, High Voltage, Dual Defibrillators, Emergency Grounding.
//               Two wings go dark, then the other two, every 20 s.
//   4   25–0%   the machine is damaged and lurches about; bigger volleys, longer beams, three grounding waves; it opens with
//               Critical Overload (the whole hospital dark, radial bursts, two warned floor patterns, then 2 s with no attacks).
// Rotations are priorities: an attack still cooling down is waited for if it's ready within WTC.df seconds, otherwise skipped
// for the next ready one; an attack that can't work from here (no line of sight, nobody in reach, no corridor for the beds) is
// skipped. One attack at a time: the next waits until the last one's waves, grids, beds or beams are over (a gas cloud that is
// still hanging about doesn't hold it up). Cooldowns count from the end of each attack.
// Blackouts never last less than WTC.bMin or more than WTC.bMax seconds (the owner's 5–8 s rule, after difficulty scaling).
// The four power zones (WTZ) follow Zombville General's layout as shares of the map's size, so the map file is never changed:
// only the light map is darkened there (world/kit-lighting.js cmLightPaint), and as soon as Watts is gone (beaten, a life lost,
// a restart, leaving the run) nothing is dark any more. The map's red alarm lights, players' lights, fire and every electric
// effect stay lit; warnings, waves, grids, lanes, beds, beams and bolt cores are drawn after the light so they always show.
// Numbers are in WTC (and SVS[19]); every one of them is in GAME BALANCE (tab "Dr. Watts"). Where the brief left a value open
// (wave speed, ranges, cell size, fan width, canister flight) it's marked "engine default" below.
var WCL=[],WCN=[],WCD=[],WGR=[],WBD=[],WFL=[];
function wtClear(){WCL=[];WCN=[];WCD=[];WGR=[];WBD=[];WFL=[];if(typeof PL!='undefined'&&PL)for(const p of PL)if(p){p.an=0;p.ant=0;p.anl=0}}
const WTC={
 // phases: thresholds (share of max health); on-foot speed in phase 2 (phase 1 is SVS[19].sp); the machine's speed in 3 and 4
 t2:.75,t3:.5,t4:.25,s2:125,s3:85,s4:105,
 // pause between attacks (s); an attack next in the rotation that's ready within df seconds is waited for, not skipped (2.5 s
 // covers Electric Shots' and Dual Defibrillators' cooldowns, so ES → ES and the machine's Dual shots keep their places)
 gp:.5,df:2.5,
 // Electric Shots: warning, shots (phase 2), gap, speed (phase 2), cooldown, reach (engine default)
 esW:.45,esN:4,esN2:6,esG:.18,esV:430,esV2:480,esC:2.2,esR:560,
 // CLEAR!: charge, waves, gap, radius (phase 2), damage, cooldown, seconds a wave takes to reach its radius (engine default)
 clW:1,clN:3,clG:.65,clR:210,clR2:250,clD:2,clC:8,clX:.45,
 // Experimental Anesthesia: wind-up, canisters (phase 2), cloud radius, seconds, slow, damage every anI s, cooldown,
 // canister flight (s) and longest throw (px) (engine defaults); seconds the slow lingers after you leave the gas
 anW:.6,anN:1,anN2:2,anR:75,anT:5,anS:.3,anD:1,anI:2,anC:10,anF:.85,anM:440,anL:2,
 // floor grids (Critical Overload's two warned floor patterns; once Code Blue's): warning, seconds on, damage; cell size, cells
 // each way from the middle
 cbW:1.4,cbA:2.5,cbD:2,cbS:96,cbK:3,
 // Emergency Transport: warning, beds, gap, speed, damage, cooldown; shortest corridor, lanes apart (engine defaults)
 etW:1.2,etN:3,etG:.65,etV:500,etD:2,etC:14,etL:320,etO:90,
 // Lights Out (phase 2): warning, seconds dark (before the 5–8 s clamp), seconds between outages
 loW:1.5,loT:6.5,loI:22,
 // rotating blackout (phases 3–4): warning, seconds dark for each pair, seconds between sequences, first one after boarding
 rbW:1.5,rbT:6,rbI:20,rbF:2,
 // every blackout: shortest and longest seconds dark (after difficulty), how dark (0 = normal, 1 = black)
 bMin:5,bMax:8,bK:.85,
 // the transformation: power-up seconds, jump seconds, the machine's least speed driving up, the seconds it aims to take from its
 // room, how near him it starts slowing down (px, slowing to 35% at the end); the machine's footprint radius,
 // its hit radius, how fast its arms turn (rad/s)
 tfP:1.1,tfJ:.55,tfV:170,tfT:4,tfE:150,mr:22,mh:30,at:5,
 // Dual Defibrillators: charge, shots per arm (phase 4), gap (phase 4), speed (phase 4), cooldown, reach
 ddW:.4,ddN:6,ddN4:10,ddG:.18,ddG4:.12,ddV:500,ddV4:575,ddC:2,ddR:640,
 // Shock Barrage: charge, shots per arm a volley (phase 4), volleys (phase 4), gap, speed, cooldown, fan width (degrees,
 // engine default), reach
 sbW:.85,sbN:7,sbN4:9,sbV:3,sbV4:4,sbG:.7,sbS:350,sbC:10,sbA:50,sbR:560,
 // High Voltage: warning, seconds (phase 4), reach, sweep (degrees/s), where each beam starts (degrees off its target), damage, cooldown
 hvW:1.5,hvT:3,hvT4:4,hvR:450,hvS:40,hvO:30,hvD:2,hvC:15,
 // Emergency Grounding: warning, waves (phase 4), gap, radius (phase 4), damage, cooldown
 egW:1,egN:2,egN4:3,egG:.8,egR:240,egR4:300,egD:2,egC:10,
 // Critical Overload: warning (alarm) seconds, seconds dark (before the 5–8 s clamp), burst speed and size (engine default
 // speed), the last burst, cooldown after it ends
 coA:2,coB:8,coV:320,coN:16,coN5:24,coC:35,
 // difficulty Easy / Normal / Hard: blackout length, warnings, cooldowns, projectile speed, projectile count
 dB:[.75,1,1.25],dW:[1.25,1,.85],dC:[1.2,1,.85],dV:[.85,1,1.1],dQ:[.75,1,1.25],
 // playable Dr. Watts, Medical Expertise (mastery 3): a Life Saver heart he fires heals × this (2 → 3)
 me:1.5};
// the approved lines, word for word (split over two lines of the bubble)
const WTL={i1:['This hospital is under','my supervision!'],i2:['Nobody gets discharged','without my approval!'],p2:['Let’s see how you handle','a power outage!'],
 p3:['Now you’ll experience','modern medicine'],cl:['CLEAR!'],df:['Well... I suppose you\'re','healthy enough to leave.']};
// Zombville General's four power zones as shares of the map: the north hall, the old wing (west), the atrium, the east tower
const WTZ=[{n:'NORTH HALL',r:[0,0,1,.1667]},{n:'OLD WING',r:[0,.1667,.2656,.8333]},{n:'ATRIUM',r:[.2656,.1667,.3594,.8333]},{n:'EAST TOWER',r:[.625,.1667,.375,.8333]}],WTP=[[0,2],[1,3]];
function wtZn(x,y){return y<WH*.1667?0:x<WW*.2656?1:x>=WW*.625?3:2}
const WTM=.9,WGY=38;   // the machine is drawn at 0.9 world px per sheet px; the ground under it is 38 px below z.y
// difficulty
const wtDf=()=>{const d=typeof DIF=='function'?DIF():1;return d>=0&&d<=2?d:1};
function wtW(s){return s*WTC.dW[wtDf()]}
function wtCd(s){return s*WTC.dC[wtDf()]}
function wtV(v){return v*WTC.dV[wtDf()]}
function wtBo(s){return cl(s*WTC.dB[wtDf()],WTC.bMin,WTC.bMax)}
// how many projectiles: rounded, at least 1; a fan with an odd count (one shot down the middle) stays odd
function wtN(n,odd){let v=Math.max(1,Math.round(n*WTC.dQ[wtDf()]));if(odd&&n%2==1&&v%2==0)v+=v<n?1:-1;return v}
// ----- where things are -----
const wtS=()=>SVK/1.6;
function wtTip(z,a){const s=wtS();return{x:z.x+Math.cos(a)*35*s,y:z.y-10.2*s+Math.sin(a)*35*s}}
function wtPv(z,i){return{x:z.x+(i?31:-31)*WTM,y:z.y+WGY-57*WTM}}
function wtMz(z,i){const p=wtPv(z,i),a=z.ar[i];return{x:p.x+Math.cos(a)*50*WTM,y:p.y+Math.sin(a)*50*WTM}}
function wtRay(x,y,a,R){const c=Math.cos(a),s=Math.sin(a);let L=0;while(L<R){const nx=x+c*(L+6),ny=y+s*(L+6);if(nx<0||ny<0||nx>WW||ny>WH||knInW(nx,ny))break;L+=6}return Math.min(L,R)}
function wtSay(z,L,l){svSay(z,L,l)}
// ----- phases -----
function wtInit(z){if(z.wi)return;z.wi=1;z.wp=1;z.wc={};z.wq=0;z.gap=3.2;z.pz=[0,0,0,0];z.po=[];z.ar=[Math.PI/2,Math.PI/2];z.wa=null;
 wtSay(z,WTL.i1,2.6);z.sq={t:2.7,L:WTL.i2}}
// called from hurt() right after the damage: a hit that crosses a threshold stops there and starts the next phase
function wtCut(z){z.wh=.12;if(z.wm&&Math.random()<.5)for(let i=0;i<3;i++){const a=Math.random()*6.283;pt.push({x:z.x+rnd(-20,20),y:z.y-20+rnd(-16,16),vx:Math.cos(a)*90,vy:Math.sin(a)*90-30,l:.3,c:i%2?'#8ae0ff':'#ffffff'})}
 wtInit(z);const T=[0,WTC.t2,WTC.t3,WTC.t4][z.wp];if(!T||z.hp>z.mh*T)return 0;z.hp=z.mh*T;
 if(z.wp==1)wtP2(z);else if(z.wp==2)wtP3(z);else wtP4(z);return 1}
function wtP2(z){z.wp=2;z.bn=CH[19].n.toUpperCase()+' · MEDICAL EMERGENCY';wtSay(z,WTL.p2,2.8);z.sq=null;z.wq=0;FT.push({x:z.x,y:z.y-118,t:'MEDICAL EMERGENCY!',c:'#8ae0ff',l:2.2});sfx('wover',z.x,z.y,.6);
 // the first wing loses power straight away: the one with the most players in it
 const n=[0,0,0,0];for(const q of PL)if(alive(q))n[wtZn(q.x,q.y)]++;let b=wtZn(P.x,P.y);for(let i=0;i<4;i++)if(n[i]>n[b])b=i;wtOut(z,[b],0,wtW(WTC.loW),wtBo(WTC.loT));z.lo=WTC.loI}
function wtP3(z){z.wp=3;wtHaz(z);z.wa=null;z.sq=null;wtSay(z,WTL.p3,3);z.iv=99;z.lo=null;z.rb=null;wtCalm(z);
 // the machine: out of its room when the map has one (a Life Support 3000 hideout, world/hideout.js: its door opens and it drives
 // out and along the corridors to him), else from a clear spot it can drive straight from, up to Watts
 const LH=typeof hdLsm=='function'?hdLsm(z):null;if(LH){z.tf={s:0,t:0,mx:LH.x,my:LH.y,wx:z.x,wy:z.y,h:LH.h,ex:LH.ex,pt:null,ma:-Math.PI/2}}else{
 let p=null;for(const[r0,r1]of[[170,300],[90,170]]){for(let k=0;k<30&&!p;k++){const q=svPt(z.x,z.y,r0,r1);if(q&&los(q,z))p=q}if(p)break}
 if(!p)p={x:z.x,y:z.y};z.tf={s:0,t:0,mx:p.x,my:p.y,wx:z.x,wy:z.y}}sfx('wstart',z.tf.mx,z.tf.my,.8);FT.push({x:z.x,y:z.y-118,t:'ADVANCED LIFE SUPPORT!',c:'#8ae0ff',l:2.4})}
function wtP4(z){z.wp=4;z.wa=null;WGR=[];z.gap=1;z.bn=CH[19].n.toUpperCase()+' · CRITICAL CONDITION';z.wc.co=0;sfx('wover',z.x,z.y,.9);shk=Math.max(shk,.35);
 FT.push({x:z.x,y:z.y-132,t:'CRITICAL CONDITION!',c:'#ff6a5a',l:2.4});for(let i=0;i<30;i++){const a=Math.random()*6.283,v=60+Math.random()*220;pt.push({x:z.x,y:z.y-20,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.5,c:i%3?'#ffd84a':'#8ae0ff'})}}
// clear what the attacks left about (bolts, waves, canisters, clouds, grids, beds); on-foot only lights stay as they are
function wtHaz(z){ep=ep.filter(e=>!e.wb);WCL=[];WCN=[];WCD=[];WGR=[];WBD=[];for(const p of PL){p.an=0;p.ant=0;p.anl=0}}
// every outage ends (with its flicker back on)
function wtCalm(z){for(const o of z.po||[])if(o.st<3){o.st=3;o.tr=.6}}
// ----- power: outages of zones (o.dl seconds' wait, then o.w warning, o.d dark, .6 s back on) -----
function wtOut(z,zn,dl,w,d){z.po.push({zn,dl,w,d,st:0,t:0})}
function wtPow(z,dt){const pz=[0,0,0,0];
 for(const o of z.po){o.t+=dt;
  if(o.st==0){o.dl-=dt;if(o.dl<=0){o.st=1;o.tw=o.w;o.t=0;sfx('walarm',z.x,z.y,.55);const Q=PL.find(alive)||P;FT.push({x:Q.x,y:Q.y-62,t:'POWER FAILING · '+(o.zn.length>=4?'WHOLE HOSPITAL':o.zn.map(i=>WTZ[i].n).join(' + ')),c:'#ff6a5a',l:Math.max(1.4,o.w)});if(!z.wm&&!z.tf)z.rg=.9}}
  else if(o.st==1){o.tw-=dt;if(o.tw<=0){o.st=2;o.td=o.d;sfx('wout',z.x,z.y,.8)}}
  else if(o.st==2){o.td-=dt;if(o.td<=0){o.st=3;o.tr=.6;sfx('wback',z.x,z.y,.6)}}
  else if(o.st==3){o.tr-=dt;if(o.tr<=0)o.st=4}
  // warning: a slow, soft flicker (2.4 a second, never fully dark) that drops to dark at the end; back on: a short fade
  const k=o.st==1?Math.max(.3+.3*(.5+.5*Math.sin(o.t*15)),cl(1-o.tw/.25,0,1)):o.st==2?1:o.st==3?(o.tr/.6)*(Math.sin(o.t*18)>0?1:.55):0;
  for(const i of o.zn)pz[i]=Math.max(pz[i],k)}
 z.po=z.po.filter(o=>o.st<4);z.pz=pz;
 // phase 2: Lights Out on its own timer (the first one started with the phase); 2 zones from now on
 if(z.wp==2&&z.lo!=null){z.lo-=dt;if(z.lo<=0){z.lo=WTC.loI;const a=wtZn(P.x,P.y),o=[0,1,2,3].filter(i=>i!=a);wtOut(z,[a,o[Math.random()*3|0]],0,wtW(WTC.loW),wtBo(WTC.loT))}}
 // phases 3–4: two zones, then the other two, every rbI s (paused while Critical Overload runs)
 if(z.wp>=3&&z.rb!=null&&!(z.wa&&z.wa.k=='co')){z.rb-=dt;if(z.rb<=0){z.rb=WTC.rbI;const a=wtZn(P.x,P.y),A=WTP[0].includes(a)?WTP[0]:WTP[1],B=A===WTP[0]?WTP[1]:WTP[0],w=wtW(WTC.rbW),d=wtBo(WTC.rbT);wtOut(z,A,0,w,d);wtOut(z,B,d,w,d)}}}
// the light map's dark boxes now ([x, y, w, h, how dark]); world/kit-lighting.js asks for these every frame
function wtDark(){let pz=null;const z=zs.find(q=>q.ci==19&&q.hp>0&&q.pz);if(z)pz=z.pz;else if(KN&&KN.ci==19&&KN.pz)pz=KN.t<-2?KN.pz:KN.t<-1.4?KN.pz.map(k=>k*(1-(KN.t+2)/.6)*(Math.sin(KN.t*30)>0?1:.6)):null;
 if(!pz)return null;const R=[];for(let i=0;i<4;i++)if(pz[i]>.01){const r=WTZ[i].r;R.push([r[0]*WW,r[1]*WH,r[2]*WW,r[3]*WH,pz[i]*WTC.bK])}return R.length?R:null}
// ----- the fight -----
const WTR=[null,['es','es','cl','es','an'],['es','es','et','cl','an'],['dd','sb','dd','hv','dd','eg'],['dd','sb','hv','dd','eg']];
function svWatts(z,Q,d,sg,aim,dt){const C=WTC;wtInit(z);z.wh=Math.max(0,(z.wh||0)-dt);z.rg=Math.max(0,(z.rg||0)-dt);z.cf=Math.max(0,(z.cf||0)-dt);z.mf=Math.max(0,(z.mf||0)-dt);if(z.af)for(let i=0;i<2;i++)z.af[i]-=dt;
 // the damaged machine sparks and smokes
 if(z.wm&&z.wp>=4){if(Math.random()<dt*11){const sx=z.x+rnd(-30,30),sy=z.y+WGY-rnd(20,80);for(let i=0;i<3;i++){const b=Math.random()*6.283;pt.push({x:sx,y:sy,vx:Math.cos(b)*90,vy:Math.sin(b)*90-30,l:.25,c:i%2?'#ffd84a':'#ffffff'})}}if(Math.random()<dt*7)sk.push({x:z.x+rnd(-14,14),y:z.y+WGY-88*WTM,vx:rnd(-5,5),vy:-24-Math.random()*12,l:1.6,m:1.6})}
 if(z.sq){z.sq.t-=dt;if(z.sq.t<=0){wtSay(z,z.sq.L,2.8);z.sq=null}}
 for(const k in z.wc)z.wc[k]-=dt;wtPow(z,dt);
 if(z.tf)return wtTf(z,dt);
 z.gap-=dt;if(!z.wa&&z.gap<=0){const k=wtPick(z,Q,d,sg);if(k)wtGo(z,k,Q,d)}
 return z.wm?wtMach(z,Q,d,sg,aim,dt):wtFoot(z,Q,d,sg,aim,dt)}
function wtPick(z,Q,d,sg){if(z.wp==4&&(z.wc.co||0)<=0)return'co';const R=WTR[z.wp],n=R.length;
 for(let k=0;k<n;k++){const i=(z.wq+k)%n,a=R[i],c=z.wc[a]||0;if(k==0&&c>0&&c<=WTC.df)return null;if(c>0||!wtOK(z,a,Q,d,sg))continue;z.wq=(i+1)%n;return a}return null}
function wtOK(z,a,Q,d,sg){const C=WTC,ok=alive(Q),near=r=>PL.some(q=>alive(q)&&Math.hypot(q.x-z.x,q.y-z.y)<r);
 switch(a){case'es':return ok&&sg&&d<C.esR*.9;case'cl':return near((z.wp>=2?C.clR2:C.clR)*1.1);case'an':return ok&&d<C.anM;
 case'et':return ok&&!!(z.etL=wtLanes(Q));
 case'dd':return PL.some(q=>alive(q)&&los(z,q)&&Math.hypot(q.x-z.x,q.y-z.y)<C.ddR);case'sb':return ok&&d<C.sbR;case'hv':return ok&&sg&&d<C.hvR*1.05;
 case'eg':return near((z.wp>=4?C.egR4:C.egR)*1.1);case'co':return true}return false}
function wtGo(z,k,Q,d){const C=WTC,p4=z.wp>=4;
 switch(k){
 case'es':z.wa={k,s:0,t:wtW(C.esW),n:wtN(z.wp>=2?C.esN2:C.esN),i:0};sfx('wcharge',z.x,z.y,.7);break;
 case'cl':z.wa={k,s:0,t:wtW(C.clW),i:0,R:z.wp>=2?C.clR2:C.clR};wtSay(z,WTL.cl,1.4);sfx('wcharge',z.x,z.y,.9);break;
 case'an':z.wa={k,s:0,t:wtW(C.anW),T:wtW(C.anW),n:z.wp>=2?C.anN2:C.anN};sfx('wbuzz',z.x,z.y,.4);break;
 case'et':{const L=z.etL||wtLanes(Q),w=wtW(C.etW);if(!L){z.wc.et=1;break}for(let i=0;i<C.etN;i++){const l=L[i%L.length];WBD.push({l,dl:i*C.etG,w,st:-1,t:0,x:l.x0,y:l.y0,h:new Set()})}z.wa={k,s:0,t:.9};z.rg=.9;break}
 case'dd':z.wa={k,s:0,t:wtW(C.ddW),n:wtN(p4?C.ddN4:C.ddN)*2,i:0};sfx('wcharge',z.x,z.y,.8);break;
 case'sb':z.wa={k,s:0,t:wtW(C.sbW),v:0,V:p4?C.sbV4:C.sbV,m:wtN(p4?C.sbN4:C.sbN,1)};sfx('wcharge',z.x,z.y,1);break;
 case'hv':{const T=wtArmT(z),A=[0,1].map(i=>{const p=wtPv(z,i),q=T[i];return Math.atan2(q.y-p.y,q.x-p.x)}),o=C.hvO*Math.PI/180;
  // the beams start either side of their targets and sweep across them, scissoring
  z.wa={k,s:0,t:wtW(C.hvW),T:p4?C.hvT4:C.hvT,a:[A[0]-o,A[1]+o],dr:[1,-1]};z.ar=[A[0]-o,A[1]+o];sfx('wbuzz',z.x,z.y,.8);break}
 case'eg':z.wa={k,s:0,t:wtW(C.egW),n:p4?C.egN4:C.egN,i:0,R:p4?C.egR4:C.egR};sfx('wbuzz',z.x,z.y,.8);break;
 case'co':{wtCalm(z);const a=wtW(C.coA),D=wtBo(C.coB);z.wa={k,s:0,t:0,A:a,D,b:0,g:0};wtOut(z,[0,1,2,3],0,a,D);sfx('walarm',z.x,z.y,1);sfx('wover',z.x,z.y,1);
  FT.push({x:z.x,y:z.y-150,t:'CRITICAL OVERLOAD!',c:'#ff5a4a',l:2.6});break}}}
// an attack has finished: its cooldown starts now
function wtDone(z){const k=z.wa.k,C=WTC,c={es:C.esC,cl:C.clC,an:C.anC,et:C.etC,dd:C.ddC,sb:C.sbC,hv:C.hvC,eg:C.egC,co:C.coC}[k];z.wc[k]=wtCd(c);z.wa=null;z.gap=WTC.gp;if(z.ar){z.wab=z.ar.slice();z.ao=[0,0]}if(k=='co')z.rb=Math.max(z.rb||0,6)}
// on foot (phases 1–2)
function wtFoot(z,Q,d,sg,aim,dt){const C=WTC,A=z.wa,sp=(z.wp>=2?C.s2:SVS[19].sp);let[a,m]=svKite(z,Q,d,sg,dt);if(z.gap>2)m*=.35;
 if(A)switch(A.k){
 case'es':A.t-=dt;m*=A.s?.5:.4;if(A.t<=0){if(A.s==0){A.s=1;A.t=0}else{const tp=wtTip(z,z.fa),v=wtV(z.wp>=2?C.esV2:C.esV),b=Math.atan2(Q.y-tp.y,Q.x-tp.x);wtShot(tp.x,tp.y,b,v,C.esR,1);sfx('wzap',z.x,z.y,.6,.03);z.mf=.1;A.i++;A.t=C.esG;if(A.i>=A.n)wtDone(z)}}break;
 case'cl':A.t-=dt;m=0;if(A.t<=0){if(A.s==0)A.s=1;wtRing(z.x,z.y+10,A.R,C.clD,'cl');sfx('wclear',z.x,z.y);shk=Math.max(shk,.18);z.cf=.2;A.i++;A.t=C.clG;if(A.i>=C.clN){A.s=2;A.t=99}}
  if(A.s==2&&!WCL.some(r=>r.k=='cl'))wtDone(z);break;
 case'an':A.t-=dt;m*=.4;if(A.s==0&&A.t<=0){A.s=1;A.t=.35;const L=PL.filter(alive);for(let i=0;i<A.n;i++){let q=L[i%Math.max(1,L.length)]||Q,tx=q.x,ty=q.y;
   if(i>0&&L.length<2){const b=Math.atan2(Q.y-z.y,Q.x-z.x)+Math.PI/2;tx+=Math.cos(b)*(i%2?100:-100);ty+=Math.sin(b)*(i%2?100:-100)}
   const dd=Math.hypot(tx-z.x,ty-z.y);if(dd>C.anM){tx=z.x+(tx-z.x)*C.anM/dd;ty=z.y+(ty-z.y)*C.anM/dd}if(knInW(tx,ty)||tx<20||ty<20||tx>WW-20||ty>WH-20){tx=q.x;ty=q.y}
   const h=wtTip(z,z.fa);WCN.push({sx:h.x,sy:h.y,tx,ty,t:0,T:C.anF})}sfx('wtoss',z.x,z.y,.8)}
  else if(A.s==1&&A.t<=0){A.s=2}if(A.s==2&&!WCN.length)wtDone(z);break;
 case'et':A.t-=dt;m*=.3;if(A.t<=0&&!WBD.length)wtDone(z);break}
 return[a,sp*m,0]}
// the Life Support 3000 (phases 3–4)
// each arm's target: the nearest player for both; with two or more players, the two nearest, the one further left for the left arm
function wtArmT(z){const L=PL.filter(alive).sort((a,b)=>Math.hypot(a.x-z.x,a.y-z.y)-Math.hypot(b.x-z.x,b.y-z.y));const a=L[0]||P,b=L[1];return b?(a.x<=b.x?[a,b]:[b,a]):[a,a]}
function wtAim(z,dt,T){const C=WTC;z.wab=z.wab||z.ar.slice();z.ao=z.ao||[0,0];for(let i=0;i<2;i++){const p=wtPv(z,i),q=T[i],g=Math.atan2(q.y-6-p.y,q.x-p.x);let df=Math.atan2(Math.sin(g-z.wab[i]),Math.cos(g-z.wab[i]));z.wab[i]+=cl(df,-C.at*dt,C.at*dt);z.ar[i]=z.wab[i]+z.ao[i]}}
function wtMach(z,Q,d,sg,aim,dt){const C=WTC,A=z.wa,p4=z.wp>=4;let[a,m]=svKite(z,Q,d,sg,dt);const T=wtArmT(z);
 if(!A||A.k!='hv'&&A.k!='eg'&&A.k!='co')wtAim(z,dt,T);
 if(A)switch(A.k){
 case'dd':A.t-=dt;m*=.5;if(A.t<=0){if(A.s==0){A.s=1;A.t=0}else{const i=A.i%2,mz=wtMz(z,i);wtShot(mz.x,mz.y,z.ar[i],wtV(p4?C.ddV4:C.ddV),C.ddR,2);sfx('warm',mz.x,mz.y,.55,.03);z.af=z.af||[0,0];z.af[i]=.1;A.i++;A.t=p4?C.ddG4:C.ddG;if(A.i>=A.n)wtDone(z)}}break;
 case'sb':{A.t-=dt;m*=.3;if(A.s==0){const u=cl(1-A.t/wtW(C.sbW),0,1);z.ao=[-.35*u,.35*u];if(A.t<=0){A.s=1;A.t=0}}
  if(A.s==1&&A.t<=0){const sp=C.sbA*Math.PI/180/Math.max(1,A.m-1),off=A.v%2?sp/2:0;for(let i=0;i<2;i++){const mz=wtMz(z,i);for(let j=0;j<A.m;j++)wtShot(mz.x,mz.y,z.ar[i]+(j-(A.m-1)/2)*sp+off,wtV(C.sbS),C.sbR,2)}
   sfx('warm',z.x,z.y,.9);sfx('wzap',z.x,z.y,.6);z.af=[.12,.12];A.v++;A.t=C.sbG;if(A.v>=A.V)wtDone(z)}break}
 case'hv':{m=0;A.t-=dt;if(A.s==0){z.ar=A.a.slice();if(A.t<=0){A.s=1;A.t=A.T;sfx('wbeam',z.x,z.y,1)}}
  else{const w=C.hvS*Math.PI/180;for(let i=0;i<2;i++){A.a[i]+=A.dr[i]*w*dt;z.ar[i]=A.a[i];const p=wtMz(z,i),L=wtRay(p.x,p.y,A.a[i],C.hvR),ex=p.x+Math.cos(A.a[i])*L,ey=p.y+Math.sin(A.a[i])*L;
    for(const q of PL)if(alive(q)&&svSegD(q.x,q.y-6,p.x,p.y,ex,ey)<14)hitP(q,C.hvD,A.a[i]+Math.PI/2*A.dr[i])}
   if(Math.random()<dt*6)sfx('wzap',z.x,z.y,.35,.12);if(A.t<=0)wtDone(z)}break}
 case'eg':{m=0;A.t-=dt;const up=-Math.PI/2;if(A.s==0){z.ar[0]+=(up-.45-z.ar[0])*Math.min(1,dt*8);z.ar[1]+=(up+.45-z.ar[1])*Math.min(1,dt*8);if(A.t<=0){A.s=1;A.t=0}}
  if(A.s==1){z.ar[0]+=(Math.PI/2+.5-z.ar[0])*Math.min(1,dt*14);z.ar[1]+=(Math.PI/2-.5-z.ar[1])*Math.min(1,dt*14);if(A.t<=0&&A.i<A.n){wtRing(z.x,z.y+WGY-10,A.R,C.egD,'eg');sfx('wslam',z.x,z.y);shk=Math.max(shk,.35);A.i++;A.t=C.egG}
   if(A.i>=A.n&&!WCL.some(r=>r.k=='eg'))wtDone(z)}break}
 case'co':wtCO(z,A,dt);m=0;break}
 // phase 4: a lurching, jerky drive: every 0.6 s it stalls for 0.12 s, then surges at 1.25× (on average its speed, s4)
 if(p4){z.jt=((z.jt||0)+dt)%.6;m*=z.jt<.12?0:1.25}
 const v=(p4?C.s4:C.s3)*m;z.wmv=v>5;
 // the machine itself runs players over (1, like every survivor boss's bump)
 for(const q of PL)if(alive(q)&&Math.abs(q.x-z.x)<34&&q.y-z.y>-30&&q.y-z.y<WGY)hitP(q,1,Math.atan2(q.y-z.y,q.x-z.x));
 return[a,v,0]}
// Critical Overload, its timeline from A.t = 0: the alarm (A.A s, the hospital flickering), then the whole hospital dark for A.D s;
// radial bursts 1, 3, 5, 7 (turned half a step) and 9 s into the dark (the last one bigger), floor patterns live 2.5 and 6 s in
// (each marked cbW before), no attacks from 10 s in, over at 12 s
function wtCO(z,A,dt){const C=WTC,b=A.A;A.t+=dt;const u=A.t-b;
 if(Math.random()<dt*(u<0?14:8)){const a=Math.random()*6.283;pt.push({x:z.x+rnd(-28,28),y:z.y-24+rnd(-20,20),vx:Math.cos(a)*110,vy:Math.sin(a)*110-40,l:.35,c:Math.random()<.5?'#8ae0ff':'#ffffff'})}
 const BT=[1,3,5,7,9];while(A.b<5&&u>=BT[A.b]){const n=wtN(A.b==4?C.coN5:C.coN),r=A.b==3?.5:0;for(let j=0;j<n;j++)wtShot(z.x,z.y-12,(j+r)/n*6.283,wtV(C.coV),900,2);sfx('wzap',z.x,z.y,1);sfx('warm',z.x,z.y,.8);shk=Math.max(shk,.2);A.b++}
 const GT=[2.5,6];while(A.g<2&&u>=GT[A.g]-wtW(C.cbW)){const w=wtW(C.cbW),c=wtCells(z.x,z.y).filter(q=>q.p==A.g);WGR.push({c,dl:0,w,a:C.cbA,st:0,h:new Set()});sfx('wbuzz',z.x,z.y,.7);A.g++}
 if(u>=12)wtDone(z)}
function wtShot(x,y,a,v,R,big){ep.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:R/v,k:5,c:'#8ae0ff',wb:big})}
function wtRing(x,y,R,dm,k){WCL.push({x,y,r:6,R,v:R/WTC.clX,dm,k,h:new Set()})}
// Code Blue cells: a square of cells round x,y (only cells on open floor), in three diagonal bands: pattern 0, pattern 1, and
// a band that is never live (so there's always somewhere safe, one cell away at most)
function wtCells(x,y){const S=WTC.cbS,K=WTC.cbK,i0=Math.floor(x/S),j0=Math.floor(y/S),R=[];
 for(let j=j0-K;j<=j0+K;j++)for(let i=i0-K;i<=i0+K;i++){const cx=i*S+S/2,cy=j*S+S/2;if(cx<S/2||cy<S/2||cx>WW-S/2||cy>WH-S/2||knInW(cx,cy))continue;const p=((i+j)%3+3)%3;if(p<2)R.push({x:i*S,y:j*S,p})}return R}
// Emergency Transport lanes: through the target (and 90 px either side), along whichever way the corridor runs longer; a bed
// starts at the end farther from the target. A lane has to be clear for a bed's width the whole way.
function wtLanes(Q){const C=WTC,span=(x,y,ax)=>{const st=(dx,dy)=>{let L=0;while(L<2400){const nx=x+dx*(L+8),ny=y+dy*(L+8);if(nx<16||ny<16||nx>WW-16||ny>WH-16)break;let hit=0;for(const o of[-12,0,12])if(knInW(nx+(ax?o:0),ny+(ax?0:o))){hit=1;break}if(hit)break;L+=8}return L};
  return ax?[st(0,-1),st(0,1)]:[st(-1,0),st(1,0)]};
 if(knInW(Q.x,Q.y))return null;const sp=[span(Q.x,Q.y,0),span(Q.x,Q.y,1)],ax=sp[1][0]+sp[1][1]>sp[0][0]+sp[0][1]?1:0,L=[];
 for(const o of[0,C.etO,-C.etO]){const x=Q.x+(ax?o:0),y=Q.y+(ax?0:o);if(knInW(x,y))continue;const s=o?span(x,y,ax):sp[ax];if(s[0]+s[1]<C.etL)continue;
  const f=s[0]>s[1]?-1:1,a0=f<0?s[0]:s[1],a1=f<0?s[1]:s[0];// start at the far end, run to the other
  L.push(ax?{x0:x,y0:y+f*a0,x1:x,y1:y-f*a1,a:f<0?Math.PI/2:-Math.PI/2}:{x0:x+f*a0,y0:y,x1:x-f*a1,y1:y,a:f<0?0:Math.PI})}
 return L.length?L:null}
// the machine slows down as it nears him (from WTC.tfE px away to 35% of its speed at the end), so it rolls up rather than snapping in
function wtEase(z,F){const d=Math.hypot(z.x-F.mx,z.y-F.my);return d>=WTC.tfE?1:.35+.65*Math.max(0,d-36)/(WTC.tfE-36)}
// the transformation: the machine drives up, he jumps in, it powers up (invulnerable throughout, about 4 s)
function wtTf(z,dt){const C=WTC,F=z.tf;F.t+=dt;z.iv=Math.max(z.iv,.2);
 // from its room: waiting for the doors, out of the doorway, then along the corridors (fast enough to be there in about tfT s)
 if(F.s==0&&F.h){if(F.h.k<1){z.fa=Math.atan2(F.my-z.y,F.mx-z.x);F.t=0;return[0,0,0]}
  if(!F.pt){const e=F.ex[F.ex.length-1];F.pt=F.ex.concat(hdPath(e.x,e.y,z.x,z.y));F.t=0;let L=0,px=F.mx,py=F.my;for(const q of F.pt){L+=Math.hypot(q.x-px,q.y-py);px=q.x;py=q.y}F.v=Math.max(C.tfV,L/C.tfT)}
  let st=F.v*wtEase(z,F)*dt;while(st>0&&F.pt.length){const q=F.pt[0],dx=q.x-F.mx,dy=q.y-F.my,dd=Math.hypot(dx,dy);if(dd>.01)F.ma=Math.atan2(dy,dx);if(st>=dd){F.mx=q.x;F.my=q.y;F.pt.shift();st-=dd}else{F.mx+=dx/dd*st;F.my+=dy/dd*st;st=0}}
  if(!F.h.out&&typeof hdIn=='function'&&!hdIn(F.h,F.mx,F.my,4))F.h.out=1;z.fa=Math.atan2(F.my-z.y,F.mx-z.x);
  if(Math.hypot(z.x-F.mx,z.y-F.my)<36||!F.pt.length||F.t>10){F.h.out=1;F.h=null;F.s=1;F.t=0;sfx('wjump',z.x,z.y,.8)}return[0,0,0]}
 if(F.s==0){const dx=z.x-F.mx,dy=z.y-F.my,dd=Math.hypot(dx,dy),v=Math.max(C.tfV,dd/(C.tfT*.5))*wtEase(z,F);if(dd<36||F.t>C.tfT){F.s=1;F.t=0;sfx('wjump',z.x,z.y,.8)}else{F.mx+=dx/dd*v*dt;F.my+=dy/dd*v*dt;F.ma=Math.atan2(dy,dx)}z.fa=Math.atan2(F.my-z.y,F.mx-z.x);return[0,0,0]}
 if(F.s==1){if(F.t>=C.tfJ){F.s=2;F.t=0;z.x=F.mx;z.y=F.my;z.wm=1;z.pr=C.mr;z.hr=C.mh;z.ar=[Math.PI/2+.3,Math.PI/2-.3];sfx('wstart',z.x,z.y,1);push(z,C.mr)}return[0,0,0]}
 const u=Math.min(1,F.t/C.tfP),e=u*u*(3-2*u),T=wtArmT(z);for(let i=0;i<2;i++){const p=wtPv(z,i),d0=Math.PI/2+(i?-.3:.3),g=Math.atan2(T[i].y-6-p.y,T[i].x-p.x);z.ar[i]=d0+Math.atan2(Math.sin(g-d0),Math.cos(g-d0))*e}
 if(F.t>=C.tfP){z.wab=z.ar.slice();z.ao=[0,0];z.tf=null;z.iv=0;z.gap=.8;z.rb=WTC.rbF;z.bn=CH[19].n.toUpperCase()+' · LIFE SUPPORT 3000'}return[0,0,0]}
// ----- hazards, every frame (svTick) -----
function svTick8(dt){const C=WTC;
 // shockwaves (CLEAR! and Emergency Grounding): a player the ring passes over is hit once by it, unless a wall is in between
 for(const r of WCL){r.r+=r.v*dt;for(const q of PL){if(!alive(q)||r.h.has(q))continue;const d=Math.hypot(q.x-r.x,q.y-r.y);if(d<r.r+10&&d>r.r-22&&d<=r.R+10){r.h.add(q);if(los(r,q))hitP(q,r.dm,Math.atan2(q.y-r.y,q.x-r.x))}}}
 WCL=WCL.filter(r=>r.r<r.R);
 // canisters land into gas clouds
 for(const c of WCN){c.t+=dt;if(c.t>=c.T){c.done=1;WCD.push({x:c.tx,y:c.ty,r:C.anR,l:C.anT,m:C.anT});sfx('whiss',c.tx,c.ty,.8);for(let i=0;i<14;i++){const a=Math.random()*6.283;pt.push({x:c.tx,y:c.ty,vx:Math.cos(a)*80,vy:Math.sin(a)*50,l:.5,c:i%2?'#bfe8c4':'#8ac894'})}}}
 WCN=WCN.filter(c=>!c.done);
 for(const g of WCD)g.l-=dt;WCD=WCD.filter(g=>g.l>0);
 // in a cloud: slowed, and 1 health every anI seconds inside
 // in the gas: slowed, hurt every anI s; out of it, still slowed (and drawn dazed) for anL s
 for(const q of PL){if(!q)continue;const ins=alive(q)&&WCD.some(g=>Math.hypot(q.x-g.x,q.y-g.y)<g.r);if(ins)q.anl=C.anL;else if(q.anl>0)q.anl=alive(q)?q.anl-dt:0;q.an=ins||q.anl>0?1:0;if(ins){q.ant=(q.ant||0)+dt;if(q.ant>=C.anI){q.ant-=C.anI;hitP(q,C.anD,null)}}else q.ant=0}
 // Code Blue grids: marked (warning), live (each player hit at most once by each pattern), then gone
 for(const g of WGR){if(g.st==0){g.dl-=dt;if(g.dl<=0){g.st=1;g.t=g.w}}else if(g.st==1){g.t-=dt;if(g.t<=0){g.st=2;g.t=g.a;sfx('wgrid',g.c[0]?g.c[0].x:0,g.c[0]?g.c[0].y:0,.8)}}
  else if(g.st==2){g.t-=dt;for(const q of PL){if(!alive(q)||g.h.has(q))continue;if(g.c.some(c=>q.x>=c.x&&q.x<c.x+C.cbS&&q.y>=c.y&&q.y<c.y+C.cbS)){g.h.add(q);hitP(q,C.cbD,null)}}if(g.t<=0)g.st=3}}
 WGR=WGR.filter(g=>g.st<3);
 // beds: their lane is marked for etW seconds, then they roll; a player in the way is hit once by each bed
 for(const b of WBD){b.t+=dt;const l=b.l;if(b.st==-1){b.dl-=dt;if(b.dl<=0){b.st=0;b.t=0;sfx('wwheels',l.x0,l.y0,.8)}}
  else if(b.st==0){if(b.t>=b.w){b.st=1;b.t=0;sfx('wbed',l.x0,l.y0,.8)}}
  else if(b.st==1){const L=Math.hypot(l.x1-l.x0,l.y1-l.y0),u=Math.min(1,b.t*wtV(C.etV)/L);b.x=l.x0+(l.x1-l.x0)*u;b.y=l.y0+(l.y1-l.y0)*u;
   for(const q of PL){if(!alive(q)||b.h.has(q))continue;const ax=Math.abs(Math.cos(l.a))>.5,dx=Math.abs(q.x-b.x),dy=Math.abs(q.y-b.y);if(ax?dx<30&&dy<18:dx<18&&dy<30){b.h.add(q);hitP(q,C.etD,l.a)}}
   if(u>=1){b.st=2;b.t=0;sfx('slam',b.x,b.y,.5);for(let i=0;i<12;i++){const a=Math.random()*6.283;pt.push({x:b.x,y:b.y,vx:Math.cos(a)*120,vy:Math.sin(a)*90,l:.4,c:i%2?'#d8dce4':'#8a909a'})}}}
  else if(b.t>.3)b.st=3}
 WBD=WBD.filter(b=>b.st<3);
 for(const f of WFL)f.l-=dt;WFL=WFL.filter(f=>f.l>0);
 // after the fight: the defeat sequence's sounds and smoke, and the unlock once his line is up
 if(KN&&KN.ci==19)wtKNt(dt)}
// a bolt is spent (update.js): a flash where it ended
function wtHit(p){WFL.push({x:p.x,y:p.y,l:.16,m:.16,b:p.wb==2});for(let i=0;i<6;i++){const a=Math.random()*6.283,s=40+Math.random()*110;pt.push({x:p.x,y:p.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.25,c:i%2?'#8ae0ff':'#ffffff'})}sfx('khit',p.x,p.y,.35,.05)}
// ----- beaten (svDown → KN, with KN.t starting at -5: the machine breaks down for 5 s before his line) -----
// 0 s everything stops · 0.5 the arms malfunction · 1 they drop · 1.5 sparks and smoke · 2 it powers down · 3 the lights come
// back · 4 he climbs out and dusts off his coat · 5 his line (every time) and, the first time only, DR. WATTS UNLOCKED!
function wtDown(z,K){K.t=-5;K.wm=!!z.wm||!!z.tf;K.ar=(z.ar||[Math.PI/2,Math.PI/2]).slice();K.pz=(z.pz||[0,0,0,0]).map(k=>k>.5?1:k>.05?k:0);K.ev=0;K.ln=WTL.df;
 if(z.tf&&!z.wm){K.x=z.tf.mx;K.y=z.tf.my}wtClear();}
function wtKNt(dt){const K=KN,t=K.t;if(!K.wm){if(t<-1)K.t=-1}
 const ev=[[-4.5,()=>sfx('wzap',K.x,K.y,.8)],[-4,()=>sfx('wdrop',K.x,K.y,.8)],[-3.5,()=>sfx('wspark',K.x,K.y,.8)],[-3,()=>sfx('wdown',K.x,K.y,1)],[-2,()=>{if(K.pz.some(k=>k))sfx('wback',K.x,K.y,.8)}],[-1,()=>sfx('wjump',K.x,K.y,.7)],[0,wtUnlock]];
 while(K.ev<ev.length&&t>=ev[K.ev][0]){ev[K.ev][1]();K.ev++}
 // dusting off his coat: a puff of dust
 if(t>-.5&&t<.6&&Math.random()<dt*24){const h=64*SVK/1.6;pt.push({x:K.x+(K.wm?K.fl*52:0)+K.fl*6+rnd(-6,6),y:K.y+h*.45-h*.4+rnd(-6,6),vx:rnd(-30,30),vy:rnd(-30,-5),l:.4,c:'#c8c4bc'})}
 if(K.wm&&t>-3.5&&Math.random()<dt*(t<-2?14:5)){sk.push({x:K.x+rnd(-22,22),y:K.y-30+rnd(-8,8),vx:rnd(-6,6),vy:-26-Math.random()*16,l:1.8,m:1.8});if(t<-2&&Math.random()<.5){const a=Math.random()*6.283;pt.push({x:K.x+rnd(-30,30),y:K.y-24+rnd(-14,14),vx:Math.cos(a)*90,vy:Math.sin(a)*90-50,l:.35,c:Math.random()<.5?'#ffd84a':'#8ae0ff'})}}}
// the unlock: saved now (once per account, never twice), shown with the game's usual note; the map itself is marked beaten
// when the helicopter takes off, as on any escape map
function wtUnlock(){if(GMD!='c'||cmIs(cCampId()))return;for(const p of PL){const A=p.ac;if(!A||A.g)continue;A.un=A.un||[0];if(A.un.includes(19))continue;A.un.push(19);pNote(p,'DR. WATTS UNLOCKED!','#9be860',CH[19].n+' joined your survivors')}sv()}
// ----- drawing -----
// Watts on foot: his arm pose for what he's doing (two paddles forward; CLEAR! paddles apart, then thrust; the canister swung
// round his shoulder; the remote raised for a blackout; an open hand)
function wtPose(z,fl){const A=z.wa,Q=PS[19],up=a=>fl>0?a:Math.PI-a;
 if(z.tf)return{g:Q.hand,a:up(.9)};if(z.rg>0)return{g:Q.rem,a:up(-1.15)};
 if(z.gap>2.2)return{g:Q.clr,a:up(0)};
 if(A&&A.k=='cl')return{g:z.cf>0?Q.clr2:Q.clr,a:up(0)};
 if(A&&A.k=='an'){if(A.s==0){const u=1-A.t/A.T;return{g:Q.can,a:up(.4-u*2.6)}}return{g:A.s==1?Q.hand:Q.pad,a:A.s==1?up(.2):z.fa}}
 if(A&&A.k=='et')return{g:Q.rem,a:up(-1.15)};return{g:Q.pad,a:z.fa}}
function wtDraw(z){const t=performance.now()/1000,k=SVK,s=k/1.6,h=64*s;
 const jx=z.wh>0?(Math.random()-.5)*3:0;
 if(z.wm){wtMachine(z.x+jx+(z.wp>=4?(Math.random()-.5)*1.5:0),z.y,{fr:z.wmv?Math.floor(t*10)%2:0,dmg:z.wp>=4,ar:z.ar,fl:Math.cos(z.fa)<0?-1:1,bu:z.wp>=4?1:0,t});if(!cmLtOn())wtFx(z,t);return}
 if(z.tf&&z.tf.s>=1){const F=z.tf;wtMachine(F.mx,F.my,{fr:0,ar:z.ar,bu:F.s==2?0:-1,t,on:F.s==2?Math.min(1,F.t/WTC.tfP):0});
  if(F.s==1){const u=Math.min(1,F.t/WTC.tfJ),x=F.wx+(F.mx-F.wx)*u,y=F.wy+(F.my-50-F.wy)*u-Math.sin(Math.PI*u)*46,fy=y+h*.45;svBody(19,x,fy,F.mx>F.wx?1:-1,0,k,0,{gi:PS[19].hand,sq:1-.1*Math.sin(Math.PI*u)})}return}
 if(z.tf)wtMachine(z.tf.mx,z.tf.my,{fr:Math.floor(t*12)%2,ar:[Math.PI/2+.3,Math.PI/2-.3],bu:-1,t,on:0});
 const fl=Math.cos(z.fa)<0?-1:1,fy=z.y+h*.45;X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(z.x,fy-2,15,5,0,0,7);X.fill();
 const P_=wtPose(z,fl);svBody(19,z.x+jx,fy,fl,z.mvg,k,P_.a,{gi:P_.g});if(!cmLtOn())wtFx(z,t)}
// the machine at x,y: o.fr tread frame, o.dmg damaged, o.ar arm angles, o.fl which way Watts looks, o.bu his face (0 grin,
// 1 angry, 2 dazed, -1 not in it), o.on how far it has powered up (undefined = on), o.off powered down
function wtMachine(x,y,o){const Q=PS[19];if(!Q||!PIMG.naturalWidth)return;const M=WTM,gy=y+WGY,t=o.t;
 X.fillStyle='rgba(0,0,0,.32)';X.beginPath();X.ellipse(x,gy-3,40,9,0,0,7);X.fill();
 const a=o.dmg?Q.lsad:Q.lsa,arm=i=>{const px=x+(i?31:-31)*M,py=gy-57*M,an=o.ar[i];X.save();X.translate(px,py);X.rotate(an);if(Math.cos(an)<0)X.scale(1,-1);X.drawImage(PIMG,a[0],a[1],a[2],a[3],-a[4]*M,-a[5]*M,a[2]*M,a[3]*M);X.restore()},bk=i=>Math.sin(o.ar[i])<-.3;
 for(let i=0;i<2;i++)if(bk(i))arm(i);
 const f=(o.dmg?Q.lsd:Q.lsm)[o.fr||0];X.drawImage(PIMG,f[0],f[1],f[2],f[3],Math.round(x-f[4]*M),Math.round(gy-f[5]*M),f[2]*M,f[3]*M);
 // Watts in the cockpit, then the glass over him
 if(o.bu>=0){const b=Q.wcp[o.bu],cy=gy-50*M,bob=o.off?0:Math.round(Math.sin(t*3)*.6);X.save();X.translate(x,cy+bob);X.scale(o.fl||1,1);X.drawImage(PIMG,b[0],b[1],b[2],b[3],-b[4]*M,-b[5]*M,b[2]*M,b[3]*M);X.restore()}
 const g=Q.lsg;X.globalAlpha=.55;X.drawImage(PIMG,g[0],g[1],g[2],g[3],x-14*M,gy-74*M,g[2]*M,g[3]*M);X.globalAlpha=1;
 // the ECG: a bright blip running along it while it's on; flickering when damaged; dark when off
 const on=o.off?0:o.on==null?1:o.on,ex=x-12*M,ey=gy-46*M,ew=24*M,eh=10*M;
 if(!on||o.dmg&&Math.sin(t*23)>.55||on<1&&Math.random()>on){X.fillStyle='rgba(6,14,10,.92)';X.fillRect(ex,ey,ew,eh)}
 else{const u=(t*.9)%1;X.fillStyle='#d8ffe0';X.fillRect(ex+u*ew-1,ey+eh*.55-1,2.5,2.5);X.globalAlpha=.4;X.fillStyle='#5af07a';X.fillRect(ex+u*ew-5,ey+eh*.55-.5,4,1.5);X.globalAlpha=1}
 if(!on){X.fillStyle='rgba(10,30,60,.55)';for(const sx of[-28,26])X.fillRect(x+sx*M-4,gy-90*M,9,16)}
 // the arms, each turned on its own shoulder (flipped when it points left so its stripe stays on top); one pointing up the
// screen (away from us) was drawn behind the chassis, the others go in front
 for(let i=0;i<2;i++)if(!bk(i))arm(i);
}
// the electric effects on Watts or his machine (charges, arcs, flashes); after the light on lit maps (wtLit)
function wtFx(z,t){const A=z.wa;X.lineCap='round';X.lineJoin='round';
 if(!z.wm&&!z.tf){const tp=wtTip(z,z.fa);
  if(A&&A.k=='es'&&A.s==0){const u=1-A.t/wtW(WTC.esW);X.globalAlpha=.3+.4*u;X.fillStyle='#3aa8e8';X.beginPath();X.arc(tp.x,tp.y,4+9*u,0,7);X.fill();X.globalAlpha=1;X.fillStyle='#ffffff';X.beginPath();X.arc(tp.x,tp.y,1.5+2*u,0,7);X.fill();knArc(tp.x,tp.y,8+8*u)}
  if(z.mf>0){X.globalAlpha=.75;X.fillStyle='#e8faff';X.beginPath();X.arc(tp.x,tp.y,9,0,7);X.fill();X.globalAlpha=1}
  if(A&&A.k=='cl'||z.gap>2.2&&!A){// CLEAR!: the charge arcing between the paddles held apart
   const s=wtS(),fl=Math.cos(z.fa)<0?-1:1,hx=z.x+fl*39*s,hy=z.y-10.2*s;X.globalAlpha=.9;drStroke(drBolt({x:hx,y:hy-12*s},{x:hx,y:hy+12*s},5),'#e8faff',1.6);X.globalAlpha=.45;drStroke(drBolt({x:hx,y:hy-12*s},{x:hx,y:hy+12*s},7),'#3aa8e8',4);X.globalAlpha=1;
   if(A&&A.k=='cl'&&A.s==0){const u=1-A.t/wtW(WTC.clW);X.globalAlpha=.25+.25*Math.sin(t*20);X.strokeStyle='#8ae0ff';X.lineWidth=2;X.setLineDash([8,8]);X.beginPath();X.arc(z.x,z.y+10,A.R,0,7);X.stroke();X.setLineDash([]);X.globalAlpha=.2+.3*u;X.fillStyle='#3aa8e8';X.beginPath();X.arc(hx,hy,10+10*u,0,7);X.fill();X.globalAlpha=1}}
  if(z.rg>0){const s=wtS(),fl=Math.cos(z.fa)<0?-1:1,rx=z.x+fl*14*s,ry=z.y-40*s,u=(.9-z.rg)/.9;X.globalAlpha=.6*(1-u);X.strokeStyle='#ff6a5a';X.lineWidth=2;X.beginPath();X.arc(rx,ry,6+40*u,0,7);X.stroke();X.globalAlpha=1}}
 if(z.wm){
  if(A&&(A.k=='dd'||A.k=='sb')&&A.s==0){const u=1-A.t/wtW(A.k=='dd'?WTC.ddW:WTC.sbW);for(let i=0;i<2;i++){const m=wtMz(z,i);X.globalAlpha=.3+.4*u;X.fillStyle='#3aa8e8';X.beginPath();X.arc(m.x,m.y,5+10*u,0,7);X.fill();X.globalAlpha=1;knArc(m.x,m.y,10+10*u)}}
  if(z.af)for(let i=0;i<2;i++){if(z.af[i]>0){const m=wtMz(z,i);X.globalAlpha=.8;X.fillStyle='#e8faff';X.beginPath();X.arc(m.x,m.y,10,0,7);X.fill();X.globalAlpha=1}}
  if(A&&A.k=='hv'){for(let i=0;i<2;i++){const m=wtMz(z,i),L=wtRay(m.x,m.y,z.ar[i],WTC.hvR),e={x:m.x+Math.cos(z.ar[i])*L,y:m.y+Math.sin(z.ar[i])*L};
   if(A.s==0){X.globalAlpha=.3+.3*Math.sin(t*24);X.strokeStyle='#ff5a4a';X.lineWidth=3;X.setLineDash([10,8]);X.beginPath();X.moveTo(m.x,m.y);X.lineTo(e.x,e.y);X.stroke();X.setLineDash([]);
    // which way it will sweep
    const r=70,a0=z.ar[i],a1=a0+A.dr[i]*.6;X.globalAlpha=.55;X.lineWidth=2.5;X.beginPath();X.arc(m.x,m.y,r,Math.min(a0,a1),Math.max(a0,a1));X.stroke();const ax=m.x+Math.cos(a1)*r,ay=m.y+Math.sin(a1)*r;X.fillStyle='#ff5a4a';X.beginPath();X.arc(ax,ay,4,0,7);X.fill();X.globalAlpha=1;knArc(m.x,m.y,12)}
   else{const B=drBolt(m,e,10);X.globalAlpha=.3;drStroke(B,'#3aa8e8',14);X.globalAlpha=.9;drStroke(B,'#8ae0ff',5);X.globalAlpha=1;drStroke(B,'#ffffff',2);X.globalAlpha=.5;X.fillStyle='#e8faff';X.beginPath();X.arc(e.x,e.y,8+Math.random()*5,0,7);X.fill();X.globalAlpha=1}}}
  if(A&&A.k=='eg'&&A.s==0){const u=1-A.t/wtW(WTC.egW);X.globalAlpha=.25+.3*Math.sin(t*20);X.strokeStyle='#ff8a5a';X.lineWidth=3;X.setLineDash([10,8]);X.beginPath();X.arc(z.x,z.y+WGY-10,A.R,0,7);X.stroke();X.setLineDash([]);X.globalAlpha=1;for(let i=0;i<2;i++){const m=wtMz(z,i);knArc(m.x,m.y,8+12*u)}}
  if(A&&A.k=='co'){const u=A.t-A.A;if(u<0){X.globalAlpha=.25+.25*Math.sin(t*16);X.strokeStyle='#ff3a2a';X.lineWidth=4;X.beginPath();X.ellipse(z.x,z.y+WGY-8,60+20*Math.sin(t*8),20,0,0,7);X.stroke();X.globalAlpha=1}
   if(u<10&&Math.random()<.7){const a=Math.random()*6.283,r=30+Math.random()*30;X.globalAlpha=.85;drStroke(drBolt({x:z.x,y:z.y-14},{x:z.x+Math.cos(a)*r,y:z.y-14+Math.sin(a)*r},6),Math.random()<.5?'#ffffff':'#8ae0ff',1.5);X.globalAlpha=1}}}
 X.lineCap='butt';X.lineJoin='miter';X.globalAlpha=1}
// a bolt in flight (svBul): a short jagged blue-white streak
function wtBolt(p){const v=Math.hypot(p.vx,p.vy)||1,L=p.wb==2?24:18,tx=p.x-p.vx/v*L,ty=p.y-p.vy/v*L;X.lineCap='round';X.lineJoin='round';const B=drBolt({x:tx,y:ty},{x:p.x,y:p.y},4);
 X.globalAlpha=.35;drStroke(B,'#3aa8e8',p.wb==2?9:7);X.globalAlpha=.95;drStroke(B,'#8ae0ff',3);X.globalAlpha=1;drStroke(B,'#ffffff',1.2);X.fillStyle='#ffffff';X.beginPath();X.arc(p.x,p.y,p.wb==2?3:2.4,0,7);X.fill();X.lineCap='butt';X.lineJoin='miter'}
// ground hazards: under everyone on maps without lighting; after the light on lit maps (wtLit)
function wtDrawS(){if(cmLtOn())return;wtGround();wtDaze(performance.now()/1000)}
function wtGround(){const t=performance.now()/1000,C=WTC;
 // gas clouds
 for(const g of WCD){const a=Math.min(1,g.l/.6,(g.m-g.l)/.3+.2);for(let i=0;i<7;i++){const b=i*.9+t*.4,r=g.r*(.42+.18*Math.sin(t*1.3+i)),x=g.x+Math.cos(b)*g.r*.45,y=g.y+Math.sin(b)*g.r*.3;X.globalAlpha=.16*a;X.fillStyle=i%2?'#9ad8a4':'#c8ecd0';X.beginPath();X.ellipse(x,y,r,r*.75,0,0,7);X.fill()}
  X.globalAlpha=.5*a;X.strokeStyle='#8ac894';X.lineWidth=1.5;X.setLineDash([6,6]);X.beginPath();X.arc(g.x,g.y,g.r,0,7);X.stroke();X.setLineDash([])}
 // where canisters will land
 for(const c of WCN){const u=c.t/c.T,p=.5+.5*Math.sin(t*14);X.globalAlpha=.3+.3*p;X.strokeStyle='#d8ff7a';X.lineWidth=2;X.beginPath();X.arc(c.tx,c.ty,C.anR*(.5+.5*u),0,7);X.stroke();X.globalAlpha=.6;X.beginPath();X.moveTo(c.tx-8,c.ty);X.lineTo(c.tx+8,c.ty);X.moveTo(c.tx,c.ty-6);X.lineTo(c.tx,c.ty+6);X.stroke()}
 // Code Blue cells: marked (outline and a soft pulse), then live (bright, crackling)
 for(const g of WGR){if(g.st==0)continue;const S=C.cbS,live=g.st==2;for(const c of g.c){if(live){X.globalAlpha=.32+.12*Math.sin(t*30+c.x);X.fillStyle='#3aa8e8';X.fillRect(c.x+3,c.y+3,S-6,S-6);X.globalAlpha=.9;X.strokeStyle='#e8faff';X.lineWidth=2;X.strokeRect(c.x+4,c.y+4,S-8,S-8);if(Math.random()<.35){X.globalAlpha=.8;drStroke(drBolt({x:c.x+8+Math.random()*(S-16),y:c.y+8},{x:c.x+8+Math.random()*(S-16),y:c.y+S-8},6),'#ffffff',1.3)}}
   else{const u=1-g.t/g.w;X.globalAlpha=.12+.18*u+.08*Math.sin(t*12);X.fillStyle='#3aa8e8';X.fillRect(c.x+6,c.y+6,S-12,S-12);X.globalAlpha=.75;X.strokeStyle='#8ae0ff';X.lineWidth=2;X.setLineDash([8,6]);X.strokeRect(c.x+6,c.y+6,S-12,S-12);X.setLineDash([]);X.fillStyle='#e8faff';X.fillRect(c.x+S/2-2,c.y+S/2-7,4,8);X.fillRect(c.x+S/2-2,c.y+S/2+3,4,3)}}}
 // bed lanes while a bed waits to roll: a red stripe with arrows the way it will come
 for(const b of WBD){if(b.st!=0)continue;const l=b.l,u=b.t/b.w,L=Math.hypot(l.x1-l.x0,l.y1-l.y0),ux=(l.x1-l.x0)/L,uy=(l.y1-l.y0)/L;X.globalAlpha=.16+.12*Math.sin(t*18);X.strokeStyle='#ff4a3a';X.lineWidth=36;X.lineCap='butt';X.beginPath();X.moveTo(l.x0,l.y0);X.lineTo(l.x1,l.y1);X.stroke();
  X.globalAlpha=.75;X.strokeStyle='#ffb0a0';X.lineWidth=3;X.beginPath();for(let d=((t*160)%60);d<L;d+=60){const cx=l.x0+ux*d,cy=l.y0+uy*d;X.moveTo(cx-ux*8-uy*9,cy-uy*8+ux*9);X.lineTo(cx,cy);X.lineTo(cx-ux*8+uy*9,cy-uy*8-ux*9)}X.stroke();X.globalAlpha=1}
 X.globalAlpha=1}
// rolling beds and shockwaves (over the ground, under the HUD)
function wtObjs(){const t=performance.now()/1000;
 for(const b of WBD){if(b.st<1)continue;const a=b.st==2?Math.max(0,1-b.t/.3):1;X.save();X.globalAlpha=a;X.translate(b.x,b.y);const ax=Math.abs(Math.cos(b.l.a))>.5;if(!ax)X.rotate(Math.PI/2);if(Math.cos(b.l.a)<-.5||Math.sin(b.l.a)<-.5)X.scale(-1,1);wtBed(t);X.restore()}
 for(const r of WCL){const u=r.r/r.R,c=r.k=='eg'?'#ffb08a':'#e8faff';X.globalAlpha=.55*(1-u*.6);X.strokeStyle='#3aa8e8';X.lineWidth=12;X.beginPath();X.arc(r.x,r.y,r.r,0,7);X.stroke();X.globalAlpha=.95*(1-u*.4);X.strokeStyle=c;X.lineWidth=3;X.stroke();
  for(let i=0;i<3;i++){const b=Math.random()*6.283,x=r.x+Math.cos(b)*r.r,y=r.y+Math.sin(b)*r.r;drStroke(drBolt({x,y},{x:x+Math.cos(b)*14,y:y+Math.sin(b)*14},5),'#ffffff',1.2)}}
 for(const c of WCN){const u=c.t/c.T,x=c.sx+(c.tx-c.sx)*u,y=c.sy+(c.ty-c.sy)*u-Math.sin(Math.PI*u)*70,f=PS[19]&&PS[19].cnp;X.globalAlpha=.3;X.fillStyle='#000';X.beginPath();X.ellipse(c.sx+(c.tx-c.sx)*u,c.sy+(c.ty-c.sy)*u+4,5,2,0,0,7);X.fill();X.globalAlpha=1;
  if(f&&PIMG.naturalWidth){X.save();X.translate(x,y);X.rotate(u*9);X.drawImage(PIMG,f[0],f[1],f[2],f[3],-f[4]*.8,-f[5]*.8,f[2]*.8,f[3]*.8);X.restore()}}
 for(const f of WFL){const u=f.l/f.m;X.globalAlpha=.6*u;X.fillStyle='#8ae0ff';X.beginPath();X.arc(f.x,f.y,(f.b?8:5)+12*(1-u),0,7);X.fill();X.globalAlpha=u;X.fillStyle='#ffffff';X.beginPath();X.arc(f.x,f.y,2.5,0,7);X.fill()}X.globalAlpha=1}
// a motorized hospital bed, running to the right (pixel art in rectangles like the game's other drawn vehicles)
function wtBed(t){const g=(c,x,y,w,h)=>{X.fillStyle=c;X.fillRect(x,y,w,h)},O='#16111c',wb=Math.floor(t*20)%2;
 g('rgba(0,0,0,.3)',-28,8,56,6);g(O,-29,-13,58,22);g('#9aa0aa',-28,-12,56,20);g('#eceef0',-26,-12,40,13);g('#c4c8d0',-26,-2,40,3);g('#f4f1e6',-26,-12,9,6);g('#c4c8d0',-26,-7,9,1);
 g('#2a9a92',-14,-12,6,13);g(O,15,-17,4,22);g('#7a808a',16,-16,2,20);g(O,-29,-17,4,22);g('#7a808a',-28,-16,2,20);
 for(const x of[-22,16]){g(O,x-1,6,8,7);g(wb?'#3a3e48':'#5e646e',x,7,6,5)}g('#ff3a2a',20,-20,4,4);g('#ffd84a',24,-6,4,6);g(O,-30,-2,2,8)}
// after the light (lit maps): telegraphs, waves, beds, bolt cores, his effects. Always readable in the dark. (His speech
// bubbles: svTalk in bosses/survivors.js, like every survivor boss's.)
// a player slowed by the gas: green wisps round him, thinning out as the lingering slow wears off
function wtDaze(t){for(const q of PL){if(!q||!q.an||q.dead)continue;const k=q.anl>0?Math.min(1,q.anl/WTC.anL):1;
 for(let i=0;i<5;i++){const a=t*1.6+i*1.257,r=13+Math.sin(t*3+i)*2;X.globalAlpha=.75*k;X.fillStyle=i%2?'#d4f5d8':'#8ad494';X.beginPath();X.arc(q.x+Math.cos(a)*r,q.y-26+Math.sin(a)*r*.45,4.5,0,7);X.fill()}}X.globalAlpha=1}
function wtLit(){const t=performance.now()/1000;wtGround();wtObjs();wtDaze(t);for(const e of ep)if(e.wb){X.fillStyle='#ffffff';X.globalAlpha=.9;X.beginPath();X.arc(e.x,e.y,e.wb==2?3:2.4,0,7);X.fill();X.globalAlpha=.35;X.fillStyle='#8ae0ff';X.beginPath();X.arc(e.x,e.y,7,0,7);X.fill();X.globalAlpha=1}
 for(const z of zs)if(z.ci==19&&z.hp>0&&!z.tf)wtFx(z,t)}
function svExtra8(){if(cmLtOn())return;wtObjs()}
// beaten: the machine breaking down, Watts climbing out and dusting himself off (svExtra draws this in KN's place)
function wtKN(){const K=KN,t=K.t,T=performance.now()/1000,k=SVK,s=k/1.6,h=64*s;
 if(K.wm){const ar=K.ar.slice();
  if(t>=-4.5&&t<-4)for(let i=0;i<2;i++)ar[i]+=Math.sin(T*40+i*2)*.35;
  else if(t>=-4){const u=Math.min(1,(t+4)/.4);for(let i=0;i<2;i++){const d=Math.PI/2+(i?-.25:.25);ar[i]=K.ar[i]+(Math.atan2(Math.sin(d-K.ar[i]),Math.cos(d-K.ar[i])))*u}}
  if(t>=-4&&!K.ad)K.ad=1;wtMachine(K.x,K.y,{fr:0,dmg:1,ar,fl:K.fl,bu:t<-1?2:-1,t:T,off:t>=-3});
  if(t<-3&&Math.random()<.5){const a=Math.random()*6.283;X.globalAlpha=.8;drStroke(drBolt({x:K.x,y:K.y-14},{x:K.x+Math.cos(a)*34,y:K.y-14+Math.sin(a)*24},5),'#8ae0ff',1.3);X.globalAlpha=1}}
 if(t<-1)return;
 // he climbs out (a hop from the cockpit to the floor beside it), then dusts off his coat
 const ox=K.wm?K.fl*52:0,u=K.wm?Math.min(1,(t+1)/.5):1,x=K.x+ox*u,y=K.wm?K.y-50+50*u-Math.sin(Math.PI*u)*30:K.y,fy=y+h*.45;
 X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(x,K.y+h*.45-2,15,5,0,0,7);X.fill();
 const br=t>-.5&&t<.6,ang=br?(K.fl>0?1:Math.PI-1)+Math.sin(T*16)*.35:(K.fl>0?.5:Math.PI-.5);svBody(19,x,fy,K.fl,0,k,ang,{gi:PS[19].hand});
}
// lights (cmLight): bolts, charging paddles and arms, beams, grids, flashes, his machine's glow, playable Watts's SMG bolts
function wtLights(S){const C=WTC;let n=0;
 for(const e of ep)if(e.wb&&n++<28)S.push({x:e.x,y:e.y,r:e.wb==2?90:70,c:'#8ae0ff',i:e.wb==2?.5:.65});
 for(const f of WFL)S.push({x:f.x,y:f.y,r:30+90*f.l/f.m,c:'#c8f0ff',i:1});
 for(const z of zs){if(z.ci!=19||z.hp<=0)continue;const A=z.wa;
  if(z.wm){S.push({x:z.x,y:z.y-20,r:90,c:'#8ae0ff',i:.55});if(A&&(A.k=='dd'||A.k=='sb')&&A.s==0||z.af&&(z.af[0]>0||z.af[1]>0))for(let i=0;i<2;i++){const m=wtMz(z,i);S.push({x:m.x,y:m.y,r:110,c:'#8ae0ff',i:1})}
   if(A&&A.k=='hv'&&A.s==1)for(let i=0;i<2;i++){const m=wtMz(z,i),L=wtRay(m.x,m.y,z.ar[i],C.hvR);for(let d=30;d<L;d+=110)S.push({x:m.x+Math.cos(z.ar[i])*d,y:m.y+Math.sin(z.ar[i])*d,r:100,c:'#8ae0ff',i:1})}
   if(A&&A.k=='co'&&A.t<A.A)S.push({x:z.x,y:z.y-10,r:120,c:'#ff5a4a',i:Math.sin(A.t*14)>0?1:.4})}
  else if(!z.tf){const tp=wtTip(z,z.fa);S.push({x:tp.x,y:tp.y,r:A&&(A.k=='es'||A.k=='cl')&&A.s==0||z.mf>0?90:45,c:'#8ae0ff',i:A?1:.6})}}
 for(const g of WGR)if(g.st==2)for(const c of g.c)if(n++<56)S.push({x:c.x+C.cbS/2,y:c.y+C.cbS/2,r:70,c:'#5ab8ff',i:.8});
 for(const r of WCL)S.push({x:r.x,y:r.y,r:Math.max(40,r.r*1.1),c:'#8ae0ff',i:.7});
 for(const b of WBD)if(b.st==1)S.push({x:b.x,y:b.y,r:70,c:'#ff6a5a',i:.8});
 let m=0;for(const b of bs)if(b.lv&&b.o&&b.o.ci===19&&m++<16)S.push({x:b.x,y:b.y,r:40,c:'#8ae0ff',i:.8})}
// ---------- sounds ----------
Object.assign(SF,{
// paddles charging: a rising whine with a defibrillator's climbing tone
wcharge:(t,d)=>{osc('sine',300,1400,t,.42,.08,d,.02);osc('sawtooth',140,520,t,.42,.035,d,.02);for(let i=0;i<4;i++)noise(t+i*.08+Math.random()*.02,.03,.06+i*.02,d,'highpass',3200+Math.random()*2000);return .44},
// an electric shot: a sharp snap and a short fizz
wzap:(t,d)=>{noise(t,.05,.5,d,'highpass',2800);osc('square',1800,300,t,.1,.05,d);osc('sawtooth',220,120,t,.08,.06,d);noise(t+.02,.08,.12,d,'bandpass',1800,4000,1.5);return .14},
// CLEAR!: a heavy defibrillator thump with a crackle
wclear:(t,d)=>{osc('sine',120,40,t,.35,.5,d,.004);noise(t,.08,.6,d,'lowpass',1200,200);noise(t+.01,.2,.3,d,'highpass',2500);osc('square',900,90,t,.15,.08,d);return .4},
// the canister: a whoosh as it goes
wtoss:(t,d)=>{noise(t,.3,.25,d,'bandpass',600,2400,1.2,.03);osc('triangle',300,500,t,.2,.06,d,.02);return .32},
// it lands: a clank and a long gas hiss
whiss:(t,d)=>{osc('square',900,700,t,.06,.1,d);osc('triangle',520,480,t+.01,.1,.08,d);noise(t+.04,1.2,.22,d,'highpass',4200,3000,.7,.05);return 1.25},
// a warning buzz (grids, beams, braces)
wbuzz:(t,d)=>{for(let i=0;i<3;i++)osc('square',110,110,t+i*.16,.12,.07,d,.005);osc('sawtooth',55,55,t,.48,.05,d,.01);return .5},
// the power warning: an alarm's two tones, twice
walarm:(t,d)=>{for(let i=0;i<4;i++)osc('square',i%2?660:880,i%2?660:880,t+i*.22,.2,.06,d,.01);return .9},
// power out: a dropping hum and a clunk
wout:(t,d)=>{osc('sawtooth',120,30,t,.7,.12,d,.01);osc('sine',60,25,t,.8,.2,d);noise(t,.08,.3,d,'lowpass',500);return .85},
// power back: a hum climbing up and a tick of the lights
wback:(t,d)=>{osc('sawtooth',40,120,t,.5,.08,d,.05);osc('sine',220,220,t+.4,.08,.05,d);noise(t+.38,.03,.15,d,'highpass',3000);return .55},
// the Life Support 3000 starting up: a motor turning over, then monitors beeping on
wstart:(t,d)=>{osc('sawtooth',50,140,t,.7,.1,d,.05);osc('square',70,200,t,.7,.04,d,.05);[0,1,2].forEach(i=>osc('sine',1000,1000,t+.75+i*.14,.08,.07,d,.003));return 1.2},
// an arm firing: a heavier zap with a thud
warm:(t,d)=>{noise(t,.06,.55,d,'highpass',2200);osc('sawtooth',300,90,t,.12,.09,d);osc('sine',90,50,t,.12,.18,d);return .16},
// High Voltage: a long buzzing hum with arcs spitting
wbeam:(t,d)=>{osc('sawtooth',90,96,t,3,.07,d,.05);osc('square',180,190,t,3,.03,d,.05);for(let i=0;i<14;i++)noise(t+i*.2+Math.random()*.1,.04,.12,d,'highpass',2500+Math.random()*3000);return 3},
// the arms slamming into the floor
wslam:(t,d)=>{osc('sine',90,30,t,.4,.6,d,.003);noise(t,.15,.5,d,'lowpass',900,120);noise(t+.02,.25,.25,d,'highpass',2600);return .45},
// overload: alarm and a climbing, straining whine
wover:(t,d)=>{osc('sawtooth',100,600,t,1.2,.1,d,.05);osc('square',150,900,t,1.2,.04,d,.05);for(let i=0;i<12;i++)noise(t+i*.09,.04,.15+Math.random()*.15,d,'highpass',2600+Math.random()*3000);return 1.3},
// a grid going live
wgrid:(t,d)=>{noise(t,.4,.3,d,'bandpass',1400,3600,2,.01);osc('square',60,60,t,.4,.06,d,.01);return .42},
// beds: wheels rattling closer, then the motor whine as one goes
wwheels:(t,d)=>{for(let i=0;i<10;i++)noise(t+i*.11,.05,.06+i*.012,d,'bandpass',900+i*60,0,3);osc('triangle',180,240,t,1.1,.03,d,.2);return 1.15},
wbed:(t,d)=>{osc('sawtooth',160,420,t,.5,.06,d,.02);noise(t,.5,.1,d,'bandpass',700,1400,2);return .5},
// the machine breaking down: a spark, the arms dropping, power down
wspark:(t,d)=>{for(let i=0;i<6;i++)noise(t+i*.05+Math.random()*.02,.04,.2,d,'highpass',3000+Math.random()*3000);return .35},
wdrop:(t,d)=>{osc('square',220,70,t,.35,.08,d);noise(t+.3,.1,.4,d,'lowpass',700);osc('sine',70,40,t+.3,.25,.3,d);return .6},
wdown:(t,d)=>{osc('sawtooth',300,25,t,1.3,.1,d,.01);osc('sine',1000,1000,t,.5,.06,d,.003);osc('sine',1000,1000,t+.6,.9,.05,d,.003);return 1.5},
// Watts jumping (in, or out)
wjump:(t,d)=>{noise(t,.12,.2,d,'bandpass',500,1500,1);osc('triangle',220,440,t,.15,.08,d);return .2},
// playable Dr. Watts: a quick crackle on each Electric SMG shot
wsmg:(t,d)=>{noise(t,.03,.12,d,'highpass',3800);osc('square',1400,500,t,.05,.03,d);return .06}});
