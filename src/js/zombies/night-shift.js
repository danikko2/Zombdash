//# zombies/night-shift.js — the Night Shift (type 51): big soldiers asleep on their feet in pyjama tops and sleep masks; blind, they hear everything, run to the place of a noise and hit whatever stands there (Dec 25, 2026)
// z.ns = {st, t, hx, hy, ha (its bed: where it stands asleep, and which way), nx, ny, F (the noise it is after, the map of ways to it), nt (when), by (the player who made it), m (0 … 1: how nearly awake), …}
//   st: 's' asleep · 'q' stirring (steps close by, a touch: it goes on or settles) · 'w' waking · 'r' running to the noise · 'h' the blow · 'l' listening, head to one side · 'b' walking back to bed in its sleep
// nshHear(x, y, r, p, k): a noise at (x, y) that carries r px, made by player p (or nobody). Guns: amUse (HRRN.nsh.loud), blasts: boom and slam, steps: nshSteps. Anything of a map may call it too (an alarm, a door).
// nshUp(box) → how many are awake (in [x0, y0, x1, y1]); nshAsleep(box) → how many sleep: for the raid's "got past them".
hrrRow('nsh','Night Shift','#8a93b8','nsnore');
let NSHL=[],NSHR=[],NSHBL=0;   // the living, the rings of noise, 1 while a blow of theirs is dealt
const NSHMUM=[['…five more','minutes…'],['…left… right…','left…'],['…mum, not','the peas…'],['…who ate my','pudding…'],['…it wasn\'t me,','sir…'],['…stand easy…'],['…just resting','my eyes…'],['…tell him I\'m','on patrol…']];
HRRM.nsh={
 init(z){z.hw=[];if(Math.random()*10<HRRN.nsh.cap)z.hw.push('nsc');if(Math.random()*10<HRRN.nsh.ted)z.hw.push('nst');z.hvv=Math.random()*3|0;z.ns={st:'s',t:rnd(0,6),hx:z.x,hy:z.y,ha:Math.PI/2,nx:z.x,ny:z.y,F:null,nt:0,by:null,m:0,ls:0,tl:rnd(4,18)}},
 upd(z,T,dt){const A=z.ns,N=HRRN.nsh;A.t+=dt;z.vt=9;
  if(z._h0){A.hx=z.x;A.hy=z.y;z._h0=0}
  if(A.st=='s'||A.st=='q'){
   hrrStep(z,T,0,0,dt,null,null,{free:1});if(Math.hypot(z.x-A.hx,z.y-A.hy)>60){A.hx=z.x;A.hy=z.y}
   if(A.m>=1){const p=A.mp;nshWake(z,p?p.x:z.x,p?p.y:z.y,p,null);return}
   A.st=A.m>.22?'q':'s';A.m=Math.max(0,A.m-dt*.45);
   A.tl-=dt;if(A.tl<=0){A.tl=rnd(9,26);const p=hrrNear(z.x,z.y);if(p&&hrrD(p,z)<430&&A.st=='s'&&!NSHL.some(w=>w!==z&&w.ns.say&&w.ns.say.l>0)){A.say={L:NSHMUM[Math.random()*NSHMUM.length|0],l:2.6,m:2.6};sfx('nmum',z.x,z.y,.7)}}
   A.sn=(A.sn??rnd(0,3))-dt;if(A.sn<=0){A.sn=rnd(2.6,4.2);if(A.st=='s')sfx('nsnore',z.x,z.y,.55,.25)}return}
  if(A.st=='w'){hrrStep(z,T,0,0,dt,null,null,{free:1});z.ha=hrrTurn(z.ha,Math.atan2(A.ny-z.y,A.nx-z.x),dt*7);if(A.t>=N.wake){A.st='r';A.t=0;A.rt=0}return}
  if(A.st=='r'){const d=Math.hypot(A.nx-z.x,A.ny-z.y),q=nshFeels(z,T);A.rt+=dt;
   if(q){z.ha=Math.atan2(q.y-z.y,q.x-z.x);nshBlow(z);return}
   // at the place: whoever stands there is hit; nobody: it stops and listens
   if(d<20||A.rt>9||d<60&&A.rt>.4&&z.hv_<20){const w=nshThere(z);if(w){z.ha=Math.atan2(w.y-z.y,w.x-z.x);nshBlow(z)}else{A.st='l';A.t=0;A.lt=rnd(N.ls0,N.ls1);A.la=z.ha;sfx('nsniff',z.x,z.y,.8,.1)}return}
   const a=hrrWay(z,A.nx,A.ny,A.F);hrrStep(z,T,a,hrrV(z,N.run),dt,{x:A.nx,y:A.ny},A.F);z.ha=hrrTurn(z.ha,a,dt*11);
   A.ft=(A.ft||0)-dt;if(A.ft<=0){A.ft=.19;sfx('nflap',z.x,z.y,.9,.04);const p=hrrNear(z.x,z.y),D=p?hrrD(p,z):1e9;if(D<N.shake)shk=Math.max(shk,.07*(1-D/N.shake)+.02)}return}
  if(A.st=='h'){hrrStep(z,T,z.ha,A.hit?0:26,dt,null,null,{free:1});if(!A.hit&&A.t>=N.wind)nshHit(z,T);
   if(A.t>=N.wind+N.cd){if(A.nq&&performance.now()/1000-A.nq[3]<1.6){const q=A.nq;A.nq=null;nshTo(z,q[0],q[1],q[2],null);A.st='r';A.t=0;A.rt=0}else{A.st='l';A.t=0;A.lt=rnd(N.ls0,N.ls1);A.la=z.ha;sfx('nsniff',z.x,z.y,.8)}}return}
  if(A.st=='l'){hrrStep(z,T,0,0,dt,null,null,{free:1});const q=nshFeels(z,T);if(q){z.ha=Math.atan2(q.y-z.y,q.x-z.x);nshBlow(z);return}
   z.ha=hrrTurn(z.ha,A.la+Math.sin(A.t*1.3)*1.1,dt*2.2);if(A.t>=A.lt){A.st='b';A.t=0;A.F=null;sfx('nyawn',z.x,z.y,.8)}return}
  if(A.st=='b'){const d=Math.hypot(A.hx-z.x,A.hy-z.y),q=nshFeels(z,T);if(q){z.ha=Math.atan2(q.y-z.y,q.x-z.x);nshBlow(z);return}
   if(d<10||A.t>40){A.st='s';A.t=0;A.m=0;A.F=null;if(d>=10){A.hx=z.x;A.hy=z.y}return}
   if(!A.F)A.F=hrrField(A.hx,A.hy);const a=hrrWay(z,A.hx,A.hy,A.F);hrrStep(z,T,a,hrrV(z,N.bed),dt,{x:A.hx,y:A.hy},A.F);z.ha=hrrTurn(z.ha,a,dt*4)}
 },
 // asleep it takes far more, and screams; the others go to where the scream came from
 // (the Cold Case's breath doesn't wake him: he freezes in his sleep; the others hear him break)
 hurt(z,d,kx,ky){const A=z.ns;return(A.st=='s'||A.st=='q')&&hrrGun()!='cold'?d*HRRN.nsh.sx:d},
 hit(z,d,kx,ky,was){const A=z.ns,p=P;if(z.icn){nshHear(z.x,z.y,HRRN.nsh.shat,p,'yell',z);return}if(hrrGun()=='cold'&&z.hp>0)return;if((was=='s'||was=='q'||z.hp<=0)&&!NSHBL){sfx('nyelp',z.x,z.y,1);nshHear(z.x,z.y,HRRN.nsh.yell,p,'yell',z)}
  if(z.hp>0&&(A.st=='s'||A.st=='q')){const h=Math.hypot(kx,ky)||1;nshWake(z,z.x-kx/h*120,z.y-ky/h*120,p,null)}
  else if(z.hp>0&&(A.st=='l'||A.st=='b')){const h=Math.hypot(kx,ky);if(h>1){nshTo(z,z.x-kx/h*150,z.y-ky/h*150,p,null);A.st='r';A.t=0;A.rt=0}}},
 st:z=>z.ns.st
};
const nshIn=(z,b)=>!b||z.x>=b[0]&&z.y>=b[1]&&z.x<=b[2]&&z.y<=b[3];
const nshUp=b=>NSHL.filter(z=>z.hp>0&&z.ns.st!='s'&&z.ns.st!='q'&&nshIn(z,b)).length,nshAsleep=b=>NSHL.filter(z=>z.hp>0&&(z.ns.st=='s'||z.ns.st=='q')&&nshIn(z,b)).length;
// who stands where it has come to: a player first, then any zombie that is not one of them
function nshThere(z){const N=HRRN.nsh;let b=null,bd=N.feel;for(const p of PL)if(alive(p)){const d=Math.hypot(p.x-z.x,p.y-z.y);if(d<bd&&los(z,p)){bd=d;b=p}}if(b)return b;for(const w of zs){if(w===z||w.ns||!(w.hp>0)||w.alt>4)continue;const d=Math.hypot(w.x-z.x,w.y-z.y);if(d<bd){bd=d;b=w}}return b}
// somebody right in its way or beside it: it feels him
function nshFeels(z,T){for(const p of PL)if(alive(p)&&Math.hypot(p.x-z.x,p.y-z.y)<T.r+13&&los(z,p))return p;return null}
function nshTo(z,x,y,p,F){const A=z.ns;A.nx=cl(x,20,WW-20);A.ny=cl(y,20,WH-20);A.by=p||A.by;A.nt=performance.now()/1000;A.F=F||hrrField(A.nx,A.ny)}
function nshWake(z,x,y,p,F){const A=z.ns;nshTo(z,x,y,p,F);A.st='w';A.t=-rnd(0,.2);A.m=0;A.say=null;hrrMk(z,'!','#ff6a4a',.9);sfx('nwake',z.x,z.y,1.1,.05)}
function nshBlow(z){const A=z.ns;A.st='h';A.t=0;A.hit=0;A.nq=null;sfx('nhuff',z.x,z.y,1)}
function nshHit(z,T){const A=z.ns,N=HRRN.nsh;A.hit=1;const cx=z.x+Math.cos(z.ha)*N.at,cy=z.y+Math.sin(z.ha)*N.at;sfx('slam',cx,cy,.7);sfx('club',cx,cy,.8);shk=Math.max(shk,.18);
 rg.push({x:cx,y:cy+8,l:.35,m:.35,r:N.reach,c:'#cfd6ee'});for(let i=0;i<12;i++){const a=Math.random()*6.283,v=50+Math.random()*130;pt.push({x:cx,y:cy+8,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6,l:.4,c:i%2?'#8d8a86':'#b9b4ac'})}
 for(const q of PL)if(alive(q)&&Math.hypot(q.x-cx,q.y-cy)<N.reach&&los(z,q))hrrHit(z,q,N.dm,Math.atan2(q.y-z.y,q.x-z.x),N.kb,N.dmH);
 for(const w of zs){if(w===z||!(w.hp>0)||w.alt>4||Math.hypot(w.x-cx,w.y-cy)>N.reach+(ZT[w.t].r||8)*.6)continue;const D=ZT[w.t],a=Math.atan2(w.y-z.y,w.x-z.x);NSHBL=1;try{hrrZHit(z,w,D.boss||D.sv?70:(w.m0||w.hp)*(w.ns?N.zs:N.zd),a,240,A.by)}finally{NSHBL=0}}}
// ---------- hearing ----------
// k: 'gun', 'boom', 'step', 'yell' or whatever a map calls it; no: the one that made it itself
function nshHear(x,y,r,p,k,no){if(!NSHL.length||!(r>0))return 0;const N=HRRN.nsh;let n=0,F=null;
 for(const z of NSHL){if(z===no||!(z.hp>0)||z.hst>0)continue;const A=z.ns,up=A.st!='s'&&A.st!='q',d=Math.hypot(z.x-x,z.y-y);let R=r*(up?N.ear:1);if(d>R)continue;if(d>70&&!los(z,{x,y}))R*=N.wall;if(d>R)continue;
  if(!F)F=hrrField(x,y,p&&(k=='gun'||k=='step')?(MPn?p.fd:fd):null);n++;
  // where exactly it was: a little off, the further away the more (whoever stays there is found); several of them beside each other
  const e=Math.min(15,d*.04),q=n>1?Math.min(84,22*Math.sqrt(n-1)):0,g=n*2.4,tx=x+rnd(-e,e)+Math.cos(g)*q,ty=y+rnd(-e,e)+Math.sin(g)*q*.8;
  if(!up){nshWake(z,tx,ty,p,F);continue}
  if(A.st=='h'){A.nq=[tx,ty,p,performance.now()/1000];continue}
  nshTo(z,tx,ty,p,F);if(A.st!='w'&&A.st!='r'){A.st=A.st=='b'?'w':'r';A.t=0;A.rt=0;sfx('nhuff',z.x,z.y,.8,.1)}else A.rt=0}
 return n}
// the rings of the noise one makes, seen on the ground while there is somebody to hear it
function nshRing(x,y,r,k){if(NSHR.length>14)return;const near=NSHL.some(z=>z.hp>0&&Math.hypot(z.x-x,z.y-y)<r*1.35+260);if(near)NSHR.push({x,y,r,t:0,T:k=='step'?.45:.3+r/900,k})}
const nshLoud=(p,i)=>HRRN.nsh.loud[i]??(WP[i]&&WP[i].nf?HRRN.nsh.loudQ:HRRN.nsh.loudO);
{const a0=amUse;amUse=function(p){const r=a0.apply(this,arguments);if(r&&NSHL.length&&p){const R=nshLoud(p,p.cur);nshRing(p.x,p.y+14,R,'gun');nshHear(p.x,p.y,R,p,'gun')}return r}}
{const b0=boom;boom=function(x,y){const r=b0.apply(this,arguments);if(NSHL.length){nshRing(x,y,HRRN.nsh.boom,'boom');nshHear(x,y,HRRN.nsh.boom,P,'boom')}return r};for(const k in b0)boom[k]=b0[k]}
{const s0=slam;slam=function(x,y){const r=s0.apply(this,arguments);if(NSHL.length)nshHear(x,y,HRRN.nsh.slam,null,'boom');return r};for(const k in s0)slam[k]=s0[k]}
// steps: how fast everybody goes, against how fast he could
function nshSteps(dt){const N=HRRN.nsh;for(const p of PL){const v=p._nx==null||!(dt>0)?0:Math.hypot(p.x-p._nx,p.y-p._ny)/dt;p._nx=p.x;p._ny=p.y;if(v>1200)continue;p.nsv=(p.nsv||0)*.7+v*.3;if(!alive(p))continue;
  const k=p.nsv/(115*(p.sp||1)),u=Math.min(1.25,Math.max(0,(k-N.slow)/(1-N.slow))),R=N.step*u;if(R<4&&k<.06)continue;p.nsr=(p.nsr||0)-dt;
  if(R>12&&p.nsr<=0){p.nsr=.34;nshRing(p.x,p.y+14,R,'step')}
  for(const z of NSHL){if(!(z.hp>0))continue;const A=z.ns,d=Math.hypot(p.x-z.x,p.y-z.y),sl=A.st=='s'||A.st=='q';if(d>140)continue;
   if(sl){if(d<ZT[z.t].r+12&&k>.1){A.m+=dt/N.touch+dt*.45;A.mp=p}else if(R>0&&d<R&&los(z,p)){A.m+=dt/N.stir*(1-.67*d/R)+dt*.45;A.mp=p}}
   else if(R>0&&d<R*N.ear&&los(z,p))nshHear(p.x,p.y,R*N.ear,p,'step')}}}
function nshShots(B){const N=HRRN.nsh;let k=0;for(const b of B){if(b.l!==0||b.zh||b.rk||k>2||!isFinite(b.x))continue;k++;const R=b.ab?N.wallx:N.wallb;nshRing(b.x,b.y,R,'wall');nshHear(b.x,b.y,R,b.o||null,'wall')}}
{const u0=upd;upd=function(dt){const B=NSHL.length&&bs.length?bs.slice():null,r=u0.apply(this,arguments);if(B&&NSHL.length)try{nshShots(B)}catch(e){hrrSay('shots',e)}return r}}
{const u0=upd;upd=function(dt){NSHL=[];for(const z of zs)if(z.ns&&z.hp>0)NSHL.push(z);if(NSHL.length)try{nshSteps(dt||0)}catch(e){hrrSay('steps',e)}else if(NSHR.length)NSHR=[];for(const r of NSHR)r.t+=dt||0;if(NSHR.length)NSHR=NSHR.filter(r=>r.t<r.T);for(const z of NSHL)if(z.ns.say&&(z.ns.say.l-=dt||0)<=0)z.ns.say=null;return u0.apply(this,arguments)}}
// ---------- n of them in loose rows round (x, y), 75 px apart; no two beside each other in the same pyjamas ----------
HRRSP[51]=(x,y,n,o)=>{const L=[],O=o||{},c=Math.ceil(Math.sqrt(n||1)),g=75,k0=Math.random()*6|0;for(let i=0;i<(n||1);i++){let X_=x,Y_=y;if((n||1)>1){X_=x+(i%c-(c-1)/2)*g+rnd(-9,9);Y_=y+((i/c|0)-(Math.ceil((n||1)/c)-1)/2)*g+rnd(-9,9)}
  const z=mk(hrrT.nsh,X_,Y_);push(z,ZT[z.t].r+2);z.ha=O.a??Math.PI/2+rnd(-.5,.5);z.ns.ha=z.ha;if((n||1)>1){const q=i+k0;z.hvv=q%3;z.hw=[];if(q*5%10<HRRN.nsh.cap)z.hw.push('nsc');if((q*7+3)%10<HRRN.nsh.ted)z.hw.push('nst')}z.ns.hx=O.home?O.home[0]:z.x;z.ns.hy=O.home?O.home[1]:z.y;if(O.sl===0){z.ns.st='l';z.ns.lt=rnd(1,3);z.ns.la=z.ha}L.push(z)}return L};
// ---------- sounds ----------
Object.assign(SF,{
 // a long breath in that rattles, a soft whistle out
 nsnore:(t,d)=>{const f=rnd(62,80);vox('sawtooth',f,f*1.25,t,1.0,.13,d,340,24,30,.35);noise(t,1.0,.05,d,'bandpass',420,560,2,.4);noise(t+1.25,.9,.035,d,'bandpass',900,640,5,.2);osc('sine',rnd(620,760),rnd(480,560),t+1.3,.75,.018,d,.2);return 2.3},
 nmum:(t,d)=>{for(let i=0;i<5;i++)vox('sawtooth',rnd(88,120),rnd(76,104),t+i*.19,.15,.07,d,rnd(380,620),9,14,.03);return 1.1},
 nwake:(t,d)=>{vox('sawtooth',95,190,t,.26,.3,d,700,26,40,.02);noise(t,.2,.14,d,'bandpass',800,1800,2,.02);vox('sawtooth',150,88,t+.27,.34,.34,d,520,14,20,.03);return .65},
 nhuff:(t,d)=>{noise(t,.32,.22,d,'bandpass',420,1100,1.6,.1);vox('sawtooth',74,118,t,.34,.26,d,430,8,10,.08);return .36},
 nsniff:(t,d)=>{for(const u of[0,.24,.6])noise(t+u,.13,.28,d,'bandpass',1500,2400,2.4,.04);return .8},
 nyawn:(t,d)=>{vox('sawtooth',120,205,t,.7,.14,d,620,5,7,.25);vox('sawtooth',205,92,t+.68,.8,.15,d,560,5,9,.05);return 1.5},
 nyelp:(t,d)=>{vox('sawtooth',210,430,t,.16,.28,d,1100,20,30,.01);vox('sawtooth',430,170,t+.16,.42,.3,d,900,18,34,.02);return .62},
 nflap:(t,d)=>{noise(t,.045,.2,d,'lowpass',900,300);noise(t+.04,.03,.12,d,'highpass',2400);osc('sine',86,52,t,.07,.24,d);return .09}});
