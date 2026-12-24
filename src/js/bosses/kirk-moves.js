//# bosses/kirk-moves.js — Kirk's moves in the last battle, one by one: KRKA[name](z, A, dt, his target, bar). Every one can be got out of by the slowest survivor who reads it (tests/suites/final-fight.js) (Dec 24, 2026)
// A.s the step, A.t seconds in it, A.n how many of it are done, A.w how long the warning is. z.open 1: he only stands there (2: and every hit counts more)
// ---------- what he can lift ----------
const KRKLF=/^(gtscart|gtsmix|gtsexc|gtspip|gtslum|gtsbri|gtstrus|gtstree|gtsbbq|gtsthron|gtstab|gazebo|fntn|porta|dumpster|officetrl|lvcab|gtsurn|gtstopi|gtssign|wrkheap|wrkcar|tramp|swing|gtsboard|toolbox|jncsacks|lvpalm)$/,KRKHV=/^(gtsmix|gtsexc|officetrl|gtspip|gazebo)$/;
// the thing nearest to him that is worth throwing: a car if there is one; not one in a house that still stands, not one somebody could not get away from
function krkPick(z,Q,car){const S_=wrkS();if(!S_)return null;let b=null,bd=1e9;const f=krkFeet(Q);for(const t of S_.T){if(t.gone||t.hard||!(t.veh||!car&&KRKLF.test(t.k))||KRKHV.test(t.k)&&FNL&&FNL.bar<3)continue;const d=Math.hypot(t.x-z.gx,t.y-z.gy);if(d>KRKE.caL)continue;const e=Math.hypot(t.x-f[0],t.y-f[1]);if(car&&e<190)continue;const v=d+(t.veh?0:520)+(e<120?240:0)+(t.k=='gtstree'||t.k=='gtsurn'||t.k=='gtstopi'?260:0);if(v<bd&&!wrkHouse(t.x,t.y)){bd=v;b=t}}return b}
// it is up over his head: a target of its own (whoever shoots it blows it up in his hands)
function krkTakeUp(z,t){const F=wrkTake(t);if(!F)return 0;F.lo=0;F.yaw=0;z.hold=F;F.tum=0;const k=(S.df?1.8:1)*BMP();if(t.veh||t.k=='gtscart'||t.k=='gtsmix'||t.k=='gtsexc'){const c={x:z.gx,y:z.gy-z.h*KRKH-92,t:15,ci:7,krkc:1,own:z,hp:KRKE.caH*k,mh:KRKE.caH*k,k:0,kx:0,ky:0,spm:1,scn:1,hr:40,npay:1,tr:[],fa:0,ph:2};c.cb=()=>krkHoldBlows(z);z.hc=c;nq.push(c)}sfx('ogre',z.x,z.y,.6);sfx('prtcrack',z.x,z.y,.6);shk=Math.max(shk,.3);return 1}
// blown up in his hands: he comes down stunned, and it costs him
function krkHoldBlows(z){const F=z.hold;if(!F)return;krkClearHold(z);const x=z.gx,y=z.gy;krkBlast(x,y-z.h*KRKH*.4,KRKE.caR,0);FT.push({x:z.x,y:z.y-70,t:'IN HIS HANDS!',c:'#9be860',l:1.6});wrkBreakF(Object.assign(F,{x,y}));krkStun(z,KRKE.caS);const P0=P;P=PL[0];hurt(z,z.mh*KRKE.caX/KRKE.sx,0,0);P=P0;if(FNL)FNL.blown=(FNL.blown||0)+1}
function krkClearHold(z){z.hold=null;if(z.hc){z.hc.hp=0;z.hc.cb=null;z.hc=null}}
function krkDropHold(z){const F=z.hold;krkClearHold(z);if(!F)return;F.x=z.gx;F.y=z.gy;F.h=60;wrkThrow(F,krkIn(z.gx+rnd(-60,60),z.gy+40),.45,{arc:20,spin:.3,end:q=>krkSlam(q.x,q.y,46,{k:0,shk:.3})})}
// where somebody will be in s seconds if he goes on as he goes now (k: how much of that he believes)
const krkLead=(Q,s,k=.8)=>{const f=krkFeet(Q),v=Q.krv||[0,0];return krkIn(f[0]+v[0]*s*k,f[1]+v[1]*s*k,10)};
// how far a straight flight goes from x, y along a: to the walls round the place, or to what does not break (hard: that)
function krkRay(x,y,a,L){const c=Math.cos(a),s=Math.sin(a),S_=wrkS();let hard=null,l=0;for(l=14;l<=L;l+=10){const X_=x+c*l,Y_=y+s*l,q=krkIn(X_,Y_);if(q[0]!=X_||q[1]!=Y_){const e=X_<KRKIN[0]||Y_>KRKIN[3];return{l:l-10,hard:e?{wall:1}:null}}if(S_)for(const t of S_.T)if(t.hard&&!t.gone&&t.k!='craftbench'&&wrkTouch(t,X_,Y_,17)){hard=t;break}if(hard)break}return{l:Math.min(L,l),hard}}
// ================= the moves =================
const KRKA={
 // ----- the mace, swung: he comes near, draws back (the mark), strikes; one to three times, each after you -----
 cleave(z,A,dt,Q,b){const C=KRKE,f=krkFeet(Q),d=Math.hypot(f[0]-z.gx,f[1]-z.gy),aim=Math.atan2(f[1]-z.gy,f[0]-z.gx);
  if(A.s==0){z.fa=krkTrn(z.fa,aim,dt*12);z.pose={k:'fly',a:aim};if(d>86)krkGo(z,f[0]-Math.cos(aim)*78,f[1]-Math.sin(aim)*78,520,dt,8,420);else z.h=Math.max(0,z.h-dt*420);if(d<94||A.t>1.5){krkStep(A,1);A.a=aim;A.w=krkWarn(A.n?'clQ':'clW');A.dr=A.n%2?-1:1;sfx('ogre',z.x,z.y,.5)}return}
  if(A.s==1){const u=A.t/A.w;z.h=Math.max(0,z.h-dt*420);if(u<.45)A.a=krkTrn(A.a,aim,dt*3.4);z.fa=A.a;z.pose={k:'swing',a:A.a,th:A.a-A.dr*(1.1+1.25*krkE(u*1.4))};if(u>=1){krkStep(A,2);sfx('krkswing',z.x,z.y,1);A.hit=new Set()}return}
  if(A.s==2){const u=cl(A.t/.16,0,1),w=C.clA*Math.PI/360,th=A.a-A.dr*2.3+A.dr*4.2*u;z.pose={k:'swing',a:A.a,th};A.sl=u;if(!A.dn&&u>=.5){A.dn=1;for(const p of PL){if(!alive(p))continue;const q=krkFeet(p),dx=q[0]-z.gx,dy=(q[1]-z.gy)*1.2,r=Math.hypot(dx,dy),e=Math.abs(Math.atan2(Math.sin(Math.atan2(dy/1.2,dx)-A.a),Math.cos(Math.atan2(dy/1.2,dx)-A.a)));if(r<C.clR&&(e<w||r<26)){if(p.inv<=0){hitP(p,C.clD,Math.atan2(dy,dx));FNL.hits=(FNL.hits||0)+1}geoPush(p,Math.atan2(dy,dx),C.clP)}}
    const x=z.gx+Math.cos(A.a)*66,y=z.gy+Math.sin(A.a)*56;shk=Math.max(shk,.35);wrkBump(x,y,44,A.a,380,{cut:52});wrkDust(x,y,3,40,'#c8baa2',14,90);for(const q of zs.slice())if(!q.krk&&!q.krkc&&q.hp>0&&!(q.ri>0)&&Math.hypot(q.x-x,q.y+14-y)<70){q.npay=1;hurt(q,30,Math.cos(A.a)*900,Math.sin(A.a)*900)}}
   if(A.t>.3){A.dn=0;A.n++;if(A.n<KRKB('cl',b)){krkStep(A,0);A.t=.9}else{krkStep(A,3);z.open=1}}return}
  // the mace has gone deep into the ground: he has to pull it out
  z.pose={k:'plant'};z.h=0;if(A.t>C.clS)krkGap(z)},
 // ----- straight through everything: a lane, then he is through it, house or no house. Granite stops him -----
 ram(z,A,dt,Q,b){const C=KRKE,f=krkFeet(Q);
  if(A.s==0){const a=Math.atan2(f[1]-z.gy,f[0]-z.gx),d=Math.hypot(f[0]-z.gx,f[1]-z.gy);if(d<170&&A.t<.8){krkGo(z,z.gx-Math.cos(a)*200,z.gy-Math.sin(a)*160,430,dt,40,300);z.fa=a;z.pose={k:'hang'};return}krkStep(A,1);A.w=krkWarn(A.n?'rmQ':'rmW');A.a=a;A.L=400;sfx('dashwarn',z.x,z.y,.9);return}
  if(A.s==1){const u=A.t/A.w,q=krkLead(Q,u<.7?.35:0,.7);if(u<.7){const a=Math.atan2(q[1]-z.gy,q[0]-z.gx);A.a=krkTrn(A.a,a,dt*5)}if(A.t-(A.ry||-1)>.08||u>=.7&&!A.lk){A.ry=A.t;const r=krkRay(z.gx,z.gy,A.a,C.rmL);A.L=r.l;A.hd=r.hard;if(u>=.7)A.lk=1}z.fa=A.a;z.h+=cl(36-z.h,-300*dt,300*dt);const e=krkE(u)*16;z.pose={k:'tip',u:.2+.7*u,rot:0};z.gx-=Math.cos(A.a)*dt*e;z.gy-=Math.sin(A.a)*dt*e;if(Math.random()<dt*40)pt.push({x:z.gx+rnd(-20,20),y:z.gy+rnd(-6,6),vx:-Math.cos(A.a)*120,vy:-Math.sin(A.a)*120-20,l:.35,c:'#ffe9a0'});
   if(u>=1){krkStep(A,2);A.go=0;A.hit=new Set();sfx('krkup',z.x,z.y,1);shk=Math.max(shk,.25);z.trail=[]}return}
  if(A.s==2){const v=Math.min(C.rmV*dt,A.L-A.go),n=Math.max(1,Math.ceil(v/14));z.pose={k:'fly',a:A.a};(A.tr=(A.tr||0)-dt)<=0&&(A.tr=.03,z.trail.push([z.gx,z.gy,z.h,1]));for(let i=0;i<n;i++){z.gx+=Math.cos(A.a)*v/n;z.gy+=Math.sin(A.a)*v/n;krkHit(z.gx,z.gy,C.rmR+9,C.rmD,{not:A.hit,push:80,a:A.a+(Math.sin(A.a)*(krkFeet(Q)[0]-z.gx)-Math.cos(A.a)*(krkFeet(Q)[1]-z.gy)>0?-1:1)*1.2});const q=wrkBump(z.gx,z.gy,C.rmR*.8,A.a,430,{cut:50});if(q.W>0){shk=Math.max(shk,.5);A.th=1}}A.go+=v;if(Math.random()<dt*50)wrkDust(z.gx,z.gy,1,22,'#c8baa2',8,30);
   if(A.go>=A.L-.5||A.t>2.6){if(A.hd){// into granite, head first
     const x=z.gx+Math.cos(A.a)*18,y=z.gy+Math.sin(A.a)*12;sfx('krkbell',x,y,1);sfx('slam',x,y,.8);FT.push({x:z.x,y:z.y-64,t:'GRANITE!',c:'#9be860',l:1.4});for(let i=0;i<24;i++){const a=A.a+Math.PI+rnd(-1.2,1.2),w=80+Math.random()*260;pt.push({x,y:y-20,vx:Math.cos(a)*w,vy:Math.sin(a)*w-40,l:.5,c:i%2?'#a29ea8':'#ffe9a0'})}wrkDust(x,y,5,40,'#b4b0bc',30,90);krkStun(z,C.rmS*(b>=4?1.15:1));FNL.granite=(FNL.granite||0)+1;krkSay(z,krkPickL(KRKLN.granite),1.6);krkBroke({x:z.gx,y:z.gy+30,veh:1});return}
     A.n++;z.trail=null;if(A.n<KRKB('rm',b)){krkStep(A,0);A.t=.8;A.lk=0;A.ry=-1}else krkStep(A,3)}return}
  z.h=Math.max(0,z.h-dt*200);z.pose={k:'slow',u:cl(A.t/C.rmT,0,.99)};z.open=1;if(A.t>C.rmT)krkGap(z)},
 // ----- up out of sight; his shadow comes after you, stands still, and he is there -----
 dive(z,A,dt,Q,b){const C=KRKE,f=krkFeet(Q);
  if(A.s==0){if(A.t<.22&&!A.n){z.h=Math.max(0,z.h-dt*300);z.pose={k:'crouch',u:A.t/.22};return}if(!A.up){A.up=1;sfx('krkup',z.x,z.y,1);krkSlam(z.gx,z.gy,34,{k:0,shk:.3})}z.h+=dt*(700+z.h*3.4);z.pose={k:'rise',u:cl(z.h/300,0,.99)};if(z.h>1000){krkStep(A,1);A.g=[z.gx,z.gy];z.gone=1;A.v=760}return}
  if(A.s==1){A.v=Math.max(C.dvV*(b>=3?1.12:1),A.v-dt*1100);const dx=f[0]-A.g[0],dy=f[1]-A.g[1],d=Math.hypot(dx,dy),l=Math.min(d,A.v*dt);if(d>.1){A.g[0]+=dx/d*l;A.g[1]+=dy/d*l}z.gx=A.g[0];z.gy=A.g[1];z.h=1000;if(A.t>C.dvF*(A.n?.7:1)){krkStep(A,2);sfx('dashwarn',A.g[0],A.g[1],1)}return}
  if(A.s==2){const u=A.t/C.dvL;if(u>.62){z.gone=0;z.h=1000*(1-krkE((u-.62)/.38));z.pose={k:'fly',a:Math.PI/2}}if(u>=1){z.h=0;const[x,y]=A.g,h=wrkHouse(x,y,6);krkSlam(x,y,C.dvR,{shk:.75});krkHit(x,y,C.dvR,C.dvD,{push:64});if(h)wrkFall(h);if(b>1&&C.dvX>0){const o=Math.random()*6.28;for(let i=0;i<6;i++)krkCrack(x,y,o+i/6*6.283,C.dvX)}A.n++;if(A.n<KRKB('dv',b)){krkStep(A,0);A.up=0;A.t=.0}else{krkStep(A,3);z.open=1}}return}
  z.h=0;z.pose={k:'land',u:cl(A.t/C.dvS,0,.99)};if(A.t>C.dvS)krkGap(z)},
 // ----- a car, or whatever is at hand, over his head, then at you. Shoot it while he holds it -----
 car(z,A,dt,Q,b){const C=KRKE;
  if(A.s==0){if(!A.o)A.o=krkPick(z,Q);const o=A.o;if(!o||o.gone){A.o=null;if(A.t>.4||!krkPick(z,Q)){krkGap(z);z.gp=.2}return}const d=krkGo(z,o.x,o.y+6,660,dt,60,400);z.fa=Math.atan2(o.y-z.gy,o.x-z.gx);z.pose={k:'fly',a:z.fa};if(d<6){if(!krkTakeUp(z,o)){A.o=null;return}krkStep(A,1)}if(A.t>3)krkGap(z);return}
  if(A.s==1){z.h+=cl(46-z.h,-160*dt,160*dt);z.pose={k:'lift'};z.hold.lo=-40*(1-krkE(A.t/.35));if(A.t>.35){krkStep(A,2);A.w=krkWarn('caT');A.g=krkFeet(Q).slice();sfx('dashwarn',z.x,z.y,.7)}return}
  if(A.s==2){const u=A.t/A.w,g=krkLead(Q,C.caF+(1-u)*A.w*.4,.75);if(u<.78){const k=Math.min(1,dt*7);A.g[0]+=(g[0]-A.g[0])*k;A.g[1]+=(g[1]-A.g[1])*k}A.u=u;z.pose={k:'lift'};z.fa=Math.atan2(A.g[1]-z.gy,A.g[0]-z.gx);z.hold.yaw=Math.sin(krkT()*9)*.05;if(u>=1){const F=z.hold;krkClearHold(z);F.h=150;F.y=z.gy+4;const fire=F.veh||F.k=='gtscart'||F.k=='gtsmix'||F.k=='gtsexc',big=KRKHV.test(F.k)?1.3:1;wrkThrow(F,A.g.slice(),C.caF,{arc:70,spin:F.veh?1.2:.8,end:q=>{if(fire)krkBlast(q.x,q.y,C.caR*big,C.caD);else{krkSlam(q.x,q.y,C.caR*big*.9);krkHit(q.x,q.y,C.caR*big,C.caD)}}});sfx('throw',z.x,z.y,1);sfx('swoosh',z.x,z.y,1);krkStep(A,3);A.g=null}return}
  z.pose={k:'hang'};if(A.t>.5){A.n++;A.o=A.n<KRKB('ca',b)?krkPick(z,Q):null;if(A.o)krkStep(A,0);else krkGap(z)}},
 // ----- a car sent rolling down the lane -----
 roll(z,A,dt,Q,b){const C=KRKE,f=krkFeet(Q);
  if(A.s==0){if(!A.o)A.o=krkPick(z,Q,1);const o=A.o;if(!o||o.gone){krkGap(z);z.gp=.2;return}const a=Math.atan2(f[1]-o.y,f[0]-o.x),d=krkGo(z,o.x-Math.cos(a)*50,o.y-Math.sin(a)*40,660,dt,14,400);z.fa=a;z.pose={k:'fly',a:Math.atan2(o.y-z.gy,o.x-z.gx)};if(d<6||A.t>2.4){krkStep(A,2);A.w=krkWarn('roW');A.a=a;sfx('ogre',z.x,z.y,.7)}return}
  if(A.s==2){const u=A.t/A.w,o=A.o;if(o.gone){krkGap(z);return}if(u<.6)A.a=krkTrn(A.a,Math.atan2(f[1]-o.y,f[0]-o.x),dt*2.6);z.fa=A.a;z.gx+=(o.x-Math.cos(A.a)*50-z.gx)*Math.min(1,dt*8);z.gy+=(o.y-Math.sin(A.a)*40-z.gy)*Math.min(1,dt*8);z.h=Math.max(0,z.h-dt*160);z.pose={k:'swing',a:A.a,th:A.a-1.2-krkE(u)*1.4};if(u>=1){const F=wrkTake(o);if(F){F.yaw=0;FNL.R.push({F,a:A.a,l:0,t:0,hit:new Set()});sfx('prtbang',z.x,z.y,1);sfx('club',z.x,z.y,1);shk=Math.max(shk,.45)}krkStep(A,3)}return}
  z.pose={k:'swing',a:A.a,th:A.a+1.6};if(A.t>.55)krkGap(z)},
 // ----- the mace flies out, hangs, and comes back to him; without it he can be hurt -----
 mace(z,A,dt,Q,b){const C=KRKE,f=krkFeet(Q);
  if(A.s==0){const d=Math.hypot(f[0]-z.gx,f[1]-z.gy);if(d>430&&A.t<1.4){krkGo(z,f[0],f[1],480,dt,24);z.fa=Math.atan2(f[1]-z.gy,f[0]-z.gx);z.pose={k:'fly',a:z.fa};return}krkStep(A,1);A.w=krkWarn('mcW');A.a=Math.atan2(f[1]-z.gy,f[0]-z.gx);sfx('dashwarn',z.x,z.y,.8);return}
  if(A.s==1){const u=A.t/A.w;if(u<.72){const q=krkLead(Q,.4,.7);A.a=krkTrn(A.a,Math.atan2(q[1]-z.gy,q[0]-z.gx),dt*5)}z.fa=A.a;z.h=Math.max(6,z.h-dt*80);z.pose={k:'swing',a:A.a,th:A.a-2.4*krkE(u*1.3)};if(u>=1){z.mace=0;FNL.M={x:z.gx+Math.cos(A.a)*30,y:z.gy+Math.sin(A.a)*22,a:A.a,l:0,r:A.a,st:0,t:0,hit:new Set()};sfx('swoosh',z.x,z.y,1);sfx('throw',z.x,z.y,1);krkStep(A,2);A.sd=Math.random()<.5?-1:1}return}
  // meanwhile he goes sideways: it comes back another way
  if(FNL.M){const a=A.a+Math.PI/2*A.sd,q=krkIn(z.gx+Math.cos(a)*120,z.gy+Math.sin(a)*100,20);krkGo(z,q[0],q[1],190+b*20,dt,24+4*Math.sin(krkT()*3));z.fa=krkTrn(z.fa,Math.atan2(f[1]-z.gy,f[0]-z.gx),dt*6);z.pose={k:'hang'};if(A.t>6){FNL.M=null;z.mace=1}return}
  z.mace=1;A.n++;if(b>=4&&A.n<2){krkStep(A,1);A.w=krkWarn('mcW')*.8;return}krkGap(z)},
 // ----- the mace in the ground: lightning, volley after volley. He stands there all the while -----
 storm(z,A,dt,Q,b){const C=KRKE,f=krkFeet(Q);
  if(A.s==0){const d=Math.hypot(f[0]-z.gx,f[1]-z.gy);if(d>330&&A.t<1.2){krkGo(z,f[0],f[1],480,dt,20);z.fa=Math.atan2(f[1]-z.gy,f[0]-z.gx);z.pose={k:'fly',a:z.fa};return}z.h=Math.max(0,z.h-dt*260);z.pose={k:'raise'};if(A.t>1.2&&!A.go){A.go=1;A.t=1.2}if(A.go||A.t>.7&&z.h<=0){krkStep(A,1);A.v=0;sfx('kcharge',z.x,z.y,1);sfx('thunder',null,null,.8);krkSlam(z.gx,z.gy,30,{k:0,shk:.3})}return}
  if(A.s==1){z.h=0;z.pose={k:'plant'};z.open=1;if(A.v<=KRKB('st',b)-1&&A.t>.25+A.v*(C.stW*.62+C.stG)){krkVolley(z,A.v,b);A.v++}if(A.v>=KRKB('st',b)&&!FNL.L.some(s=>!s.on)){krkStep(A,2)}return}
  z.pose={k:'raise'};if(A.t>.5)krkGap(z)},
 // ----- the mace down on the ground with all he has: cracks run out all round, and again between them -----
 crack(z,A,dt,Q,b){const C=KRKE,f=krkFeet(Q);
  if(A.s==0){const a=Math.atan2(z.gy-f[1],z.gx-f[0]),d=krkGo(z,f[0]+Math.cos(a)*150,f[1]+Math.sin(a)*120,560,dt,60,300);z.fa=a+Math.PI;z.pose={k:'fly',a:Math.atan2(f[1]-z.gy,f[0]-z.gx)};if(d<8||A.t>1.4){krkStep(A,1);A.w=krkWarn('ckW');A.o=Math.random()*6.283;krkFan(z,A);sfx('dashwarn',z.x,z.y,.9)}return}
  if(A.s==1){const u=A.t/A.w;z.pose={k:'raise'};z.h=Math.max(0,70*Math.sin(Math.PI*Math.min(1,u))*(u<.5?1:1));if(u>=1){z.h=0;krkSlam(z.gx,z.gy,62,{shk:.7});krkHit(z.gx,z.gy,62,C.ckD,{push:50});krkStep(A,2)}return}
  z.h=0;z.pose={k:'plant'};z.open=1;const m=A.n+1<KRKB('ck',b);if(A.t>(m?.5:1.1)){A.n++;if(m){krkStep(A,1);A.w=krkWarn('ckW')*.86;A.o+=Math.PI/C.ckN;krkFan(z,A)}else krkGap(z)}},
 // ----- an open hand: he has you, takes you up and throws you, unless he lets go first -----
 grab(z,A,dt,Q,b){const C=KRKE,f=krkFeet(Q);
  if(A.s==0){const d=Math.hypot(f[0]-z.gx,f[1]-z.gy);if(d>C.gbL*.72&&A.t<1.3){krkGo(z,f[0],f[1],480,dt,16);z.fa=Math.atan2(f[1]-z.gy,f[0]-z.gx);z.pose={k:'fly',a:z.fa};return}krkStep(A,1);A.w=krkWarn('gbW');A.a=Math.atan2(f[1]-z.gy,f[0]-z.gx);A.L=C.gbL;sfx('dashwarn',z.x,z.y,1);return}
  if(A.s==1){const u=A.t/A.w;if(u<.7)A.a=krkTrn(A.a,Math.atan2(f[1]-z.gy,f[0]-z.gx),dt*4);z.fa=A.a;z.h+=cl(14-z.h,-200*dt,200*dt);z.pose={k:'tip',u:.5+.4*u};if(u>=1){krkStep(A,2);A.go=0;sfx('swoosh',z.x,z.y,1)}return}
  if(A.s==2){const v=Math.min(C.gbV*dt,A.L-A.go);z.gx+=Math.cos(A.a)*v;z.gy+=Math.sin(A.a)*v;[z.gx,z.gy]=krkIn(z.gx,z.gy);A.go+=v;z.pose={k:'fly',a:A.a};const q=krkAlive().find(p=>{const e=krkFeet(p);return !(p.inv>0)&&Math.hypot(e[0]-z.gx,(e[1]-z.gy)*1.1)<C.gbR+10});if(q){A.p=q;krkStep(A,3);z.grbd={d:0};q.eat=null;sfx('khit',z.x,z.y,1);krkSay(z,krkPickL(KRKLN.grab),2);FT.push({x:q.x,y:q.y-60,t:'SHOOT!',c:'#ff8a5a',l:1.6});return}if(A.go>=A.L-.5){krkStep(A,4)}return}
  if(A.s==3){const p=A.p,u=A.t/C.gbH;z.h+=cl(150-z.h,-300*dt,120*dt);z.pose={k:'hang'};const fl=Math.cos(z.fa)<0?-1:1;p.krg=1;p.inv=Math.max(p.inv,.1);p.x=z.gx+fl*26;p.y=z.gy-z.h*KRKH-34;if(!alive(p)){z.grbd=null;p.krg=0;krkGap(z);return}
   if(z.grbd.d>=z.mh*C.gbK){// he lets go
     z.grbd=null;p.krg=0;krkLand(p,z.gx+fl*50,z.gy+20);p.inv=1;FT.push({x:p.x,y:p.y-40,t:'HE LETS GO!',c:'#9be860',l:1.3});krkStun(z,1.5);return}
   if(u>=1){z.grbd=null;p.krg=0;const a=krkThrowA(z,p),t=krkIn(z.gx+Math.cos(a)*210,z.gy+Math.sin(a)*170,20);krkLand(p,t[0],t[1]);p.inv=0;hitP(p,C.gbD,null);FNL.hits=(FNL.hits||0)+1;krkSlam(t[0],t[1],40,{k:.5,shk:.5});krkStep(A,4)}return}
  z.h=Math.max(20,z.h-dt*160);z.pose={k:'slow',u:cl(A.t/.7,0,.99)};z.open=1;if(A.t>.8)krkGap(z)},
 // ----- he hangs over the place and everything he sees burns: get something between him and you -----
 sun(z,A,dt,Q,b){const C=KRKE,E=FNL;
  if(A.s==0){if(!A.g)A.g=krkSunAt(z);if(!A.g){krkGap(z);z.gp=.2;return}const d=krkGo(z,A.g[0],A.g[1],620,dt,120,240);z.fa=Math.PI/2;z.pose={k:'fly',a:Math.atan2(A.g[1]-z.gy,A.g[0]-z.gx)};if(d<6||A.t>2.2){krkStep(A,1);A.w=C.snW;E.sun={x:z.gx,y:z.gy,k:0,b:0};krkSay(z,krkPickL(KRKLN.sun),2.2);sfx('krksun',null,null,1);E.s0=E.sky?E.sky[1]:E.skyN;E.sky=[E.skyN,'sun',0,A.w]}return}
  if(A.s==1){const u=A.t/A.w;z.pose={k:'raise'};z.h+=cl(150-z.h,-100*dt,100*dt);E.sun.k=u;E.sun.x=z.gx;E.sun.y=z.gy;if((A.b_=(A.b_||0)-dt)<=0){A.b_=.5-.3*u;sfx('kspark',z.x,z.y,.5+.5*u)}if(u>=1){krkStep(A,2);A.hit=new Set();sfx('krkburn',null,null,1);shk=Math.max(shk,.6)}return}
  if(A.s==2){const u=A.t/C.snT;E.sun.b=1;E.fl=.5*(1-u);z.pose={k:'raise'};shk=Math.max(shk,.12);for(const p of krkAlive())if(!A.hit.has(p)&&krkSees(z.gx,z.gy,p)){A.hit.add(p);if(p.inv<=0){hitP(p,C.snD,null);E.hits=(E.hits||0)+1;p.bn=0}}if(u>=1){E.sun=null;E.sunC=C.snC;E.sky=['sun',E.skyN,0,1.2];krkStep(A,3);krkSay(z,krkPickL(KRKLN.spent),1.6)}return}
  // spent: he drops
  z.h=Math.max(0,z.h-dt*420);z.pose=z.h>0?{k:'sink'}:{k:'kneel'};z.open=2;if(A.t>2.4)krkGap(z)},
 // ----- somebody hides in a house: he takes the house -----
 house(z,A,dt,Q,b){const h=A.hs;if(!h||h.st>=2&&A.s<2){krkGap(z);z.gp=.3;return}
  if(A.s==0){const d=krkGo(z,h.cx,h.cy,600,dt,330,420);z.fa=Math.atan2(h.cy-z.gy,h.cx-z.gx);z.pose={k:'fly',a:z.fa};if(d<8||A.t>2){krkStep(A,1);krkSay(z,krkPickL(KRKLN.house),2)}return}
  if(A.s==1){z.h+=cl(360-z.h,-200*dt,200*dt);z.pose={k:'raise'};if(A.t>.7){krkStep(A,2);A.h0=z.h}return}
  if(A.s==2){const u=cl(A.t/.16,0,1);z.h=A.h0-(A.h0-210)*u;z.pose={k:'fly',a:Math.PI/2};if(u>=1){shk=Math.max(shk,.7);sfx('slam',h.cx,h.cy,1);sfx('prtbang',h.cx,h.cy,1);wrkBits(26,h.cx-80,h.cy-60,h.cx+80,h.cy+60,200,null,300,wrkRoofC(h),'chunk');wrkDust(h.cx,h.cy,9,90,'#cfc4b2',210,60);wrkFall(h);FT.push({x:Q.x,y:Q.y-50,t:'IT IS COMING DOWN! OUT!',c:'#ff8a5a',l:2});krkStep(A,3)}return}
  z.h+=cl(240-z.h,-200*dt,120*dt);z.pose={k:'hang'};if(A.t>.7)krkGap(z)},
 // ----- the dead he made: he calls them up out of the lawns -----
 dead(z,A,dt,Q,b){if(A.s==0){z.h+=cl(60-z.h,-160*dt,160*dt);z.pose={k:'raise'};if(!A.sy){A.sy=1;krkSay(z,krkPickL(KRKLN.dead),2)}if(A.t>.8){FNL.deC=KRKE.deC;sfx('thunder',null,null,.7);const n=Math.round(KRKB('de',b)*(1+.35*Math.max(0,MPn-1)));for(let i=0;i<n;i++)krkDead1(Q);krkStep(A,1)}return}z.pose={k:'hang'};if(A.t>.5)krkGap(z)},
 // ----- the opening of a new bar: he throws everybody back, says what he thinks, then something big -----
 turn(z,A,dt,Q,b){const E=FNL,C=KRKE;z.iv=9;
  if(A.s==0){z.h=Math.max(0,z.h-dt*500);z.pose={k:'kneel'};if(!A.sy){A.sy=1;krkSay(z,KRKLN['b'+b],3);sfx('krkroar',null,null,1);sfx('thunder',null,null,.7);FT.push({x:z.x,y:z.y-80,t:['','','ONE DOWN','HALF OF HIM','THE LAST BAR'][b],c:'#ffcf40',l:2.4})}if(A.t>1.3){krkStep(A,1);krkSlam(z.gx,z.gy,120,{shk:.7,k:.5});for(const p of krkAlive()){const f=krkFeet(p),d=Math.hypot(f[0]-z.gx,f[1]-z.gy);if(d<210)geoPush(p,Math.atan2(f[1]-z.gy,f[0]-z.gx),210-d*.6)}}return}
  if(A.s==1){z.h+=cl(260-z.h,-300*dt,340*dt);z.pose={k:'raise'};if(Math.random()<dt*3)krkSky1(z);if(A.t>1.5){z.iv=.2;z.A={k:b==2?'roof':b==3?'rain':'crack',s:0,t:0,n:0,op:1};if(!KRKA[z.A.k])krkGap(z)}return}},
 // ----- a roof, torn off and thrown -----
 roof(z,A,dt,Q,b){const C=KRKE;
  if(A.s==0){if(!A.hs){const S_=wrkS();let bh=null,bd=1e9;for(const h of S_?S_.H:[]){if(h.st>1||!h.r.gt||h.x1-h.x0<300&&S_.H.filter(q=>q.st<2).length>2)continue;const d=Math.hypot(h.cx-z.gx,h.cy-z.gy);if(d<bd){bd=d;bh=h}}if(!bh||bd>1900){z.A={k:'rain',s:0,t:0,n:0};return}A.hs=bh}const h=A.hs,d=krkGo(z,h.cx,h.cy,760,dt,250,300);z.fa=Math.atan2(h.cy-z.gy,h.cx-z.gx);z.pose={k:'fly',a:z.fa};if(d<8||A.t>3){krkStep(A,1);sfx('seacreak',h.cx,h.cy,1)}return}
  if(A.s==1){const h=A.hs;shk=Math.max(shk,.2);h.r.wob=Math.sin(A.t*40)*3;if(Math.random()<dt*20)wrkDust(wrkR(h.x0,h.x1),h.y1,1,26,'#d8cdbc',100,40);z.h=250;z.pose={k:'crouch',u:.6};if(A.t>.9){const F=krkUnroof(h);if(!F){krkGap(z);return}z.hold=F;sfx('krkroof',z.x,z.y,1);krkStep(A,2);A.w=C.rfW;A.g=krkFeet(Q).slice()}return}
  if(A.s==2){const u=A.t/A.w,g=krkFeet(Q);if(u<.55){const k=Math.min(1,dt*4);A.g[0]+=(g[0]-A.g[0])*k;A.g[1]+=(g[1]-A.g[1])*k}A.u=u;z.h+=cl(200-z.h,-60*dt,90*dt);z.pose={k:'lift'};if(z.hold)z.hold.yaw=Math.sin(krkT()*3)*.12;if(u>=.62){const F=z.hold;z.hold=null;if(F){F.h=z.h+60;wrkThrow(F,krkIn(A.g[0],A.g[1]),A.w*.38,{arc:90,spin:.55,end:q=>{krkSlam(q.x,q.y,C.rfR,{shk:.85,k:.8});krkHit(q.x,q.y,C.rfR,C.rfD,{push:70});krkRoofBits(q)}});sfx('throw',z.x,z.y,1);sfx('swoosh',z.x,z.y,1)}krkStep(A,3)}return}
  z.pose={k:'hang'};A.u=1;if(A.t>A.w*.4+.2){A.g=null;krkGap(z)}},
 // ----- the cars go up into the sky, and come down where you are -----
 rain(z,A,dt,Q,b){const C=KRKE,E=FNL,S_=wrkS();
  if(A.s==0){z.h+=cl(170-z.h,-200*dt,200*dt);z.pose={k:'raise'};if(!A.L_){const f=krkFeet(Q);A.L_=(S_?S_.T:[]).filter(t=>!t.gone&&!t.hard&&(t.veh||/^(gtscart|gtsmix|gtsexc|dumpster|porta)$/.test(t.k))&&!wrkHouse(t.x,t.y)).sort((p,q)=>Math.hypot(p.x-f[0],p.y-f[1])-Math.hypot(q.x-f[0],q.y-f[1])).slice(0,8).map(t=>{const F=wrkTake(t);if(F){F.vh=wrkR(420,760);F.sp=wrkR(1,3);S_.F.push(Object.assign(F,{a:{x:F.x,y:F.y,h:F.h},to:[F.x+wrkR(-60,60),F.y-30],T:1.25,t:0,o_:{arc:0,spin:F.sp,step:(q,dt_)=>{q.h=20+q.t*q.t*820},end:q=>{q.keep=1}},keep:1,dir:Math.random()*6,tu0:0}));wrkDust(F.x,F.y,2,30,'#b8ab98',10,60)}return F}).filter(Boolean);sfx('swoosh',null,null,1);shk=Math.max(shk,.4)}if(A.t>1.7){if(!A.L_.length){z.A={k:'crack',s:0,t:0,n:0};return}krkStep(A,1);A.i=0}return}
  if(A.s==1){z.pose={k:'raise'};const T=.62;if(A.i<A.L_.length&&A.t>A.i*T){const F=A.L_[A.i],L=krkAlive(),p=L[A.i%Math.max(1,L.length)]||Q,g=A.i%3==2?krkLead(p,1.1,1):krkFeet(p),q=krkIn(g[0]+wrkR(-34,34),g[1]+wrkR(-26,26),20);A.i++;const G={x:q[0],y:q[1],r:C.caR*.94,t:0,T:1.35};(E.G||(E.G=[])).push(G);F.dn=0;F.keep=0;Object.assign(F,{x:q[0],y:q[1],h:900,a:{x:q[0],y:q[1],h:900},to:q,T:1.35,t:0,tu0:F.tum||0,o_:{arc:0,spin:1.1,step:(e)=>{const u=cl(e.t/e.T,0,1);e.h=900*(1-u*u)+10;G.t=e.t},end:e=>{E.G=E.G.filter(g_=>g_!==G);krkBlast(e.x,e.y,C.caR*.94,C.caD)}}});S_.F.push(F)}if(A.i>=A.L_.length&&A.t>A.L_.length*T+1.5)krkGap(z)}}};
// ================= what the moves use =================
const krkPickL=L=>L[Math.random()*L.length|0];
function krkSay(z,L,l){svSay(z,L,l)}
function krkCrack(x,y,a,L,d=0){FNL.K.push({x,y,a,L,l:0,t:-d,sd:Math.random()*1e4|0,hit:new Set()})}
// the fan of the next blow: shown while he draws back
function krkFan(z,A){const C=KRKE;for(let i=0;i<C.ckN;i++)krkCrack(z.gx,z.gy,A.o+i/C.ckN*6.283,C.ckL,A.w)}
// lightning: where the strikes of a volley fall
function krkVolley(z,v,b){const C=KRKE,E=FNL,n=Math.round(C.stK*(1+.35*Math.max(0,MPn-1))),L=krkAlive();let P_=[];const Q=L[v%Math.max(1,L.length)];if(!Q)return;const q=krkFeet(Q),l=krkLead(Q,C.stW*.8,1);
 if(v%4==0){for(const p of L){P_.push(krkFeet(p));P_.push(krkLead(p,C.stW,1))}for(let i=P_.length;i<n;i++){const a=i/n*6.283+v,r=78+(i%2)*62;P_.push([l[0]+Math.cos(a)*r,l[1]+Math.sin(a)*r*.85])}}
 else if(v%4==1){const a=Math.atan2(q[1]-z.gy,q[0]-z.gx);for(let i=0;i<n;i++){const u=(i-(n-1)/2)*88;P_.push([l[0]-Math.sin(a)*u,l[1]+Math.cos(a)*u*.9])}}
 else if(v%4==2){const a=Math.atan2(q[1]-z.gy,q[0]-z.gx),d=Math.hypot(q[0]-z.gx,q[1]-z.gy);for(let i=0;i<n;i++){const r=70+i*(d+110)/n;P_.push([z.gx+Math.cos(a+Math.sin(i*1.3)*.16)*r,z.gy+Math.sin(a+Math.sin(i*1.3)*.16)*r])}}
 else for(let i=0;i<n+3;i++){const a=i*2.4,r=34+Math.sqrt(i)*52;P_.push([q[0]+Math.cos(a)*r,q[1]+Math.sin(a)*r*.85])}
 sfx('kcharge',q[0],q[1],.7);P_.forEach((p,i)=>{const e=krkIn(p[0],p[1],8);E.L.push({x:e[0],y:e[1],t:-i*.035,T:C.stW*Math.pow(C.wk,b-1),dx:rnd(-120,120),sd:Math.random()*1e4|0,z:0})})}
// a bolt somewhere behind him, only to be seen
function krkSky1(z){const E=FNL;(E.bo||(E.bo=[])).push({x0:z.x+rnd(-260,260),y0:cam.y-40,x1:z.x+rnd(-20,20),y1:z.y-40,t:0,T:.3,w:4,sd:Math.random()*1e4|0});sfx('kzap',z.x,z.y,.6)}
// somebody he held stands on the ground again
function krkLand(p,x,y){const q=krkIn(x,y,20);p.x=q[0];p.y=q[1]-16;for(let i=0;i<6;i++)push(p,9)}
const krkThrowA=(z,p)=>{const a=Math.atan2(1850-z.gy,2048-z.gx);return a+rnd(-.9,.9)};
// one of the dead: up out of the ground, not too near, not in a wall
function krkDead1(Q){if(zs.length+nq.length>=KRKE.deM+4)return;const L=krkAlive();for(let n=0;n<30;n++){const a=Math.random()*6.283,r=190+Math.random()*200,x=Q.x+Math.cos(a)*r,y=Q.y+Math.sin(a)*r;if(!svOK(x,y)||y<620||L.some(p=>Math.hypot(p.x-x,p.y-y)<150)||HS.PV.R.some(e=>!e.op&&e.F.in(x,y)))continue;let t=0;try{t=zPick()}catch(e){}const T=t!=null&&ZT[t]&&!ZT[t].boss&&!ZT[t].sv&&!ZT[t].gh&&(ZT[t].r||12)<17?t:0,z=mk(T,x,y);z.ri=0;try{zRise(z)}catch(e){z.ri=z.rT=1.1}nq.push(z);return z}}
// ---------- the sun ----------
// does he see them from x, y? Whatever stops a shot stops his light
const krkSees=(x,y,p)=>los({x,y:y-16},{x:p.x,y:p.y});
// a place for it from which everybody can still get into some shadow in time: → [x, y], or null (nothing is left standing near enough)
function krkSunAt(z){const L=krkAlive();if(!L.length)return null;const Q=L[0],f=krkFeet(Q);let best=null,bs=1e9;const reach=Math.min(300,92*(KRKE.snW-.9));for(let i=0;i<14;i++){const a=i/14*6.283+.2,r=i%2?250:350,q=krkIn(f[0]+Math.cos(a)*r,f[1]+Math.sin(a)*r*.8,60);if(wrkHouse(q[0],q[1],10))continue;let w=0;for(const p of L){let d0=1e9;for(let j=0;j<40;j++){const b=j*2.4,s=j?26+j*reach/40:0,x=p.x+Math.cos(b)*s,y=p.y+Math.sin(b)*s;if(s>=d0||j&&!svOK(x,y))continue;if(!krkSees(q[0],q[1],{x,y})&&!krkSees(q[0],q[1],{x:x+7,y})&&!krkSees(q[0],q[1],{x:x-7,y}))d0=s}w=Math.max(w,d0)}if(w>reach)continue;const s=Math.abs(w-120);if(s<bs){bs=s;best=q}}return best}
// the light on the ground, the shadows behind whatever stops it (there one is safe)
function krkSunDraw(S_,t){const u=S_.k,x=S_.x,y=S_.y,x0=cam.x-20,y0=cam.y-20,w=W+40,h=H+60;X.save();X.beginPath();X.rect(x0,y0,w,h);X.clip();const G=X.createRadialGradient(x,y,30,x,y,900);G.addColorStop(0,'rgba(255,226,120,'+(.5*u+.2*S_.b).toFixed(3)+')');G.addColorStop(1,'rgba(255,150,40,'+(.3*u+.2*S_.b).toFixed(3)+')');X.fillStyle=G;X.fillRect(x0,y0,w,h);
 X.fillStyle='rgba(28,30,74,'+(.34+.32*u).toFixed(3)+')';X.beginPath();const L=[];for(const b of WL){if(b[4]==2||b[0]>x0+w+300||b[0]+b[2]<x0-300||b[1]>y0+h+300||b[1]+b[3]<y0-300)continue;const c=[[b[0],b[1]+16],[b[0]+b[2],b[1]+16],[b[0]+b[2],b[1]+b[3]+16],[b[0],b[1]+b[3]+16]];if(x>c[0][0]&&x<c[1][0]&&y>c[0][1]&&y<c[2][1])continue;let a0=null,lo=0,hi=0,pl=0,ph=0;c.forEach((p,i)=>{const a=Math.atan2(p[1]-y,p[0]-x);if(i==0){a0=a;return}const d=Math.atan2(Math.sin(a-a0),Math.cos(a-a0));if(d<lo){lo=d;pl=i}if(d>hi){hi=d;ph=i}});const A=c[pl],B=c[ph],R=1700,f=p=>{const d=Math.hypot(p[0]-x,p[1]-y)||1;return[p[0]+(p[0]-x)/d*R,p[1]+(p[1]-y)/d*R]};if(hi-lo<.004)continue;const a=f(A),e=f(B);X.moveTo(A[0],A[1]);X.lineTo(B[0],B[1]);X.lineTo(e[0],e[1]);X.lineTo(a[0],a[1]);X.closePath();L.push(b)}X.fill('nonzero');X.restore()}
// ---------- the roof of a house as a thing of its own ----------
function krkUnroof(h){const R=h.r.gt,V=HS.PV;if(!R)return null;const M={H:R.hi-100,bb:R.bx,draw:(g,c,Z,pr)=>gtsTopPaint(g,R,c,Z,pr)},F={M,k:'roof',o:{},c0:[h.cx,h.cy,(100+R.hi)/2],x:h.cx,y:h.cy,h:150,yaw:0,tum:0,dir:0,r:120,sz:.5,hs:h};V.R=V.R.filter(r=>r!==h.r);for(const q of V.LT||[])if(q.r===h.r)q.r={a:0};for(const m of V.PP)if(m.r===h.r)m.r=null;if(V.FD)for(const f of V.FD)if(f.r===h.r)f.r=null;h.r.a=0;h.r.wob=0;h.st=Math.max(h.st,1);h.nr=1;wrkUnHouse(h);wrkBits(40,h.x0,h.y0,h.x1,h.y1,140,null,240,wrkRoofC(h),'board');for(let i=0;i<14;i++)wrkDust(wrkR(h.x0,h.x1),wrkR(h.y0,h.y1),1,70,'#cfc4b2',100,70);return F}
function krkRoofBits(q){const h=q.hs;wrkBits(34,q.x-90,q.y-50,q.x+90,q.y+50,70,null,360,wrkRoofC(h),'chunk');wrkBits(16,q.x-90,q.y-50,q.x+90,q.y+50,70,null,300,WRKMT.wood.C,'board');wrkScar(q.x,q.y,120,wrkRoofC(h),90);const S_=wrkS();if(S_)for(const[a,r]of[[.4,66],[2.6,74],[4.6,60]])wrkHeap(S_,q.x+Math.cos(a)*r,q.y+Math.sin(a)*r*.7,wrkR(26,36),wrkR(22,34),h,200+(S_.gone%90)+a*10|0)}
