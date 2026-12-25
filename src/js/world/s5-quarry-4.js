//# world/s5-quarry-4.js — Overtime Quarry (map 25), fourth part: what moves and what one can use. Two belts with levers, the crusher GRANNY and her cubes of Scrap, three blasting charges, two dump trucks on the ramps, the nose on the derrick, the lunch whistle (Dec 25, 2026)
//# USE FROM OUTSIDE (the boss does): qryBlast(i) lights charge i of QRYCH (siren, 3 s, bang; then qryOnBlast(i, x, y, r), if there is such a function) · qryReset(i) arms it again (without i: all) · qryRoll(i) lets truck i go · qryNose() lets the nose fall ·
//#   qryStop(1|0) belts, crusher and kiln stand still, their noise too; no truck starts, no nose falls (the charges go on working: the boss wants them). All numbers: QRYE (Game Balance, "Overtime Quarry"). What a player can press: QRYUSE, a list of f(p) → {t, x, y, go}; E, A or the button on the screen.
const QRYE={belt:92,hold:1.6,clum:.6,against:.35,turn:.6,jam:10,jamT:14,cube:3,pay:1,bite:.12,crushP:2,
 fuse:3,blastP:3,blastB:.3,roll:205,rollA:115,warn:1.1,rollP:2,rollB:.35,winch:110,
 noseP:3,noseB:.4,noseR:92,noseLie:9,noseUp:9,noseWarn:.85,lunch:6,lunchR:1000,lunchCd:50,reach:46,dust:1,heat:1,hats:.55};
// belts: ax n runs north (y1 → y0), e runs east (x0 → x1); lv where their levers stand (ids lever0 … in the map file)
const QRYBL=[{ax:'n',x0:1360,x1:1464,y0:738,y1:1800,lv:[[1512,940],[1512,1800]]},{ax:'e',x0:880,x1:1362,y0:850,y1:946,lv:[[960,806]]}];
const QRYMO={x:1412,w:114,y0:697,y1:757,cx:1536,cy:672};   // the crusher's mouth; where the cubes come out
// trucks: where one stands, which way it rolls (its height follows the ground), where it comes to rest; w its wedge
const QRYTD=[{nr:'11',x:806,y:1944,d:1,e:1486,w:[902,2012],c:'#e8b22a',edge:1360},{nr:'07',x:2650,y:1576,d:-1,e:1930,w:[2552,1644],c:'#d8742a'}],QRYTS=[112,54];
const QRYNS={L:122,hang:-92,f:-260,wi:[2352,1204],pu:[1850,1700]};   // the nose: how long, how high it hangs, the floor; its winch on the rim, its rope on the floor
let QRYQ=null;
const qryFt=()=>HS&&HS.FT?CMFTY:0,qryBig=z=>{const T=ZT[z.t];return!!(T.boss||T.sv||typeof mbIs=='function'&&mbIs(z.t))},qryLvl=(o,z)=>!lvlOn()||Math.abs(lvlZF(o)-z)<70,qryBrk=()=>typeof BRK!='undefined'&&!!BRK;
const qryNear=(x,y)=>{let b=null,d=1e9;for(const p of PL)if(alive(p)){const e=Math.hypot(p.x-x,p.y-y);if(e<d){d=e;b=p}}return b||P};
LFLMKS.push((V,d)=>{if(!qryOf(d)){QRYQ=null;return}
 QRYQ={V,t:0,stop:0,brk:0,B:QRYBL.map(()=>({dir:1,v:QRYE.belt,d:0})),C:{a:0,n:0,pay:0,q:0,jam:0,idle:0,F:[]},K:[],H:QRYCH.map(()=>({st:0,t:0,by:null})),T:QRYTD.map((q,i)=>({i,q,st:0,x:q.x,v:0,t:0,z:0,th:0,bx:null})),N:{st:0,t:0,z:QRYNS.hang,v:0},W:{cd:0,t:0},U:[],R:[],dt:0,hs:0};
 for(const k of['qrybelt','qrygrind','qrykiln'])void k;const S=V.LFSO=V.LFSO||[],add=(x,y,s,r,v)=>{const o={x,y,a:{s,r,v},qv:v};S.push(o);return o};QRYQ.S=[add(1412,1010,'qrybelt',520,.5),add(1412,1620,'qrybelt',520,.5),add(1120,898,'qrybelt',420,.4),add(1412,690,'qrygrind',760,.8),add(740,430,'qrykilnr',620,.6)]});
// ================= hurting =================
function qryHurt(p,h){if(!alive(p)||p.inv>0||mode!='play')return 0;const P0=P;P=p;P.hp-=arm(h*(S.df?2:1));P.inv=.9;if(P.hp<=0&&ded())pend=1;P=P0;return 1}
// one of the dead under something heavy: small ones are gone, big ones lose a share of their health. by: whose kill it is
function qrySquash(z,share,by,kx,ky){if(!(z.hp>0)||z.dug||z.gone)return 0;const P0=P;P=by&&alive(by)?by:qryNear(z.x,z.y)||P;try{if(qryBig(z))hurt(z,(z.mh||z.m0||z.hp)*share,0,0);else hurt(z,z.hp+1,0,0)}finally{P=P0}z.kx=kx||0;z.ky=ky||0;return 1}
const qryPuff=(x,y,z,r,T,o={})=>{const Q=QRYQ;if(!Q||Q.U.length>110)return;Q.U.push({x,y,z,r,T,t:0,g:o.g==null?1.5:o.g,vx:o.vx||0,vy:o.vy||0,vz:o.vz||0,c:o.c||'222,210,182',a:o.a||.7,k:Math.floor(Math.random()*3)})};
const qryStones=(x,y,z,n,v,o={})=>{const Q=QRYQ;if(!Q)return;for(let i=0;i<n&&Q.R.length<150;i++){const a=Math.random()*6.283,s=v*(.25+Math.random()*.75);Q.R.push({x,y,z:z+4,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.8,vz:(o.up||260)*(.4+Math.random()*.8),r:(o.r||3)*(.5+Math.random()),c:(o.c||QRYGT)[Math.floor(Math.random()*(o.c||QRYGT).length)],t:0})}};
// ================= the belts =================
const qryOnBelt=(x,y)=>{for(let i=0;i<QRYBL.length;i++){const b=QRYBL[i];if(x>b.x0&&x<b.x1&&y>b.y0&&y<b.y1)return i}return-1};
function qryTurn(i){const Q=QRYQ,b=Q&&Q.B[i];if(!b||Q.stop)return 0;b.dir=-b.dir;const L=QRYBL[i].lv[0];sfx('qryclank',L[0],L[1],1);return 1}
function qryBelts(Q,dt){const run=!Q.stop,F=qryFt();Q.B.forEach((b,i)=>{const off=!run||i==0&&Q.C.jam>0||i==1&&Q.C.jam>0&&b.dir>0,to=off?0:QRYE.belt*b.dir,s=QRYE.belt/Math.max(.05,QRYE.turn)*dt;b.v+=Math.max(-s,Math.min(s,to-b.v));b.d+=b.v*dt});
 for(const p of PL){if(p.dead)continue;const i=qryOnBelt(p.x,p.y+F);if(i<0||p.alt>4)continue;const v=Q.B[i].v*dt;if(!v)continue;QRYBL[i].ax=='n'?p.y-=v:p.x+=v;push(p,9)}
 for(const z of zs){if(!(z.hp>0)||z.alt>4||z.dug||z.gone){if(z._qb)z._qb=null;continue}const i=qryOnBelt(z.x,z.y+F);if(i<0){if(z._qb){z._qb=null;z._qa=z._qs=0}continue}const n=QRYBL[i].ax=='n',was=z._qb,own=was?(n?was[1]-z.y:z.x-was[0]):0,sd=was?(n?z.x-was[0]:z.y-was[1]):0;if(sd&&Math.abs(Q.B[i].v)>20&&(z._qs=(z._qs||0)+dt)<QRYE.hold){const k=sd*QRYE.clum;n?z.x-=k:z.y-=k}   // (on a moving belt they are clumsy at first: they get off it more slowly than they got on)
  let v=Q.B[i].v*dt*(qryBig(z)?.6:1);
  if(own*v<0&&(z._qa=(z._qa||0)+dt)>QRYE.hold){const m=Math.abs(own)*QRYE.against;if(Math.abs(v)>m)v=Math.sign(v)*m}   // (for a moment the belt has the better of them, then they get on against it: no wave ends with somebody running on the spot)
  if(v){n?z.y-=v:z.x+=v;push(z,Math.min(ZT[z.t].r,22))}z._qb=[z.x,z.y]}
 for(const d of DR){const i=qryOnBelt(d.x,d.y+4);if(i<0)continue;const v=Q.B[i].v*dt;if(QRYBL[i].ax=='n'){d.y-=v;if(d.y<790&&v>0){d.x=1505;d.y=800}}else d.x+=v}}
// ================= the crusher =================
function qryCrush(Q,dt){const C=Q.C,F=qryFt(),M=QRYMO,run=!Q.stop&&C.jam<=0;if(run)C.a+=dt*2.6;if(C.jam>0&&!Q.stop){C.jam-=dt;if(Math.random()<dt*9)qryPuff(M.x-90+Math.random()*30,690,110,9,1.6,{vz:46,c:'92,88,86',a:.6});if(C.jam<=0){C.jam=0;C.n=0;sfx('qryclank',M.x,M.y0,.8);FT.push({x:M.x,y:M.y0-30,t:'GRANNY IS HUNGRY AGAIN',c:'#ffb04a',l:1.6})}}
 if(run){for(const z of zs){if(!(z.hp>0)||z.alt>4||z.dug||z.gone||Math.abs(z.x-M.x)>M.w/2+4)continue;const fy=z.y+F;if(fy>M.y1-6||fy<M.y0-26)continue;
   if(qryBig(z)){if((z._qc||0)>Q.t)continue;z._qc=Q.t+2.5;qrySquash(z,QRYE.bite,null,0,420);z.y=M.y1+30-F;push(z,22);C.jam=Math.max(C.jam,3);sfx('qryjam',M.x,M.y0,1);shk=Math.max(shk,.2);FT.push({x:M.x,y:M.y0-30,t:'TOO BIG FOR GRANNY',c:'#ff8a6a',l:1.6});continue}
   const T=ZT[z.t],P0=P;P=qryNear(z.x,z.y)||P;z.hp=0;z.gone=1;kills++;P.k=(P.k||0)+1;try{pKill(z,T);gainXP(T.v>20?3:1)}catch(e){}C.F.push({z,x:z.x,y:z.y,t:0,h:Math.random()});C.n++;C.q++;C.pay+=T.v||0;C.idle=0;P=P0;sfx('qrycrunch',M.x,M.y0,.9,.09);
   if(C.q>=QRYE.cube)qryCubeOut(Q);if(C.n>=QRYE.jam){C.jam=QRYE.jamT;sfx('qryjam',M.x,M.y0,1);FT.push({x:M.x,y:M.y0-30,t:'GRANNY IS FULL',c:'#ff8a6a',l:2});break}}
  zs=zs.filter(z=>!z.gone);
  for(const p of PL){if(!alive(p)||Math.abs(p.x-M.x)>M.w/2-2)continue;const fy=p.y+F;if(fy>M.y1-10||fy<M.y0-26)continue;p.hp=Math.max(1,p.hp-(p.inv>0?0:QRYE.crushP));p.inv=Math.max(p.inv>0?p.inv:0,2);p.x=M.cx+58+Math.random()*24;p.y=M.cy+22;push(p,9);sfx('qrycrunch',M.x,M.y0,1);sfx('qrypop',p.x,p.y,1);shk=Math.max(shk,.25);qryStones(M.cx+10,M.cy,12,16,120,{up:170,r:2.4,c:['#e8b22a','#8fb8c8','#c23a2c','#efe9dd']});FT.push({x:p.x,y:p.y-40,t:'PROCESSED',c:'#ffcf40',l:2})}}
 C.idle+=dt;if(C.q>0&&(C.idle>3.5||C.jam>0))qryCubeOut(Q);for(const f of C.F)f.t+=dt;if(C.F.length)C.F=C.F.filter(f=>f.t<.5);
 for(const k of Q.K){k.t+=dt;if(k.h>0||k.vh>0){k.vh-=640*dt;k.h+=k.vh*dt;k.x+=k.vx*dt;k.y+=k.vy*dt;if(k.h<=0){k.h=0;if(k.vh<-90){k.vh*=-.35;sfx('qryknock',k.x,k.y,.5)}else k.vh=0;k.vx*=.5;k.vy*=.5}}
  else for(const p of PL)if(alive(p)&&Math.hypot(p.x-k.x,p.y+8-k.y)<26){k.done=1;for(const q of MPn?PL:[P])q.cash=(q.cash||0)+k.n;sfx('coin',k.x,k.y);FT.push({x:k.x,y:k.y-20,t:'+'+k.n+' SCRAP'+(MPn>1?' EVERYONE':''),c:'#5ae05a',l:1.3});break}}
 if(Q.K.length)Q.K=Q.K.filter(k=>!k.done&&k.t<90)}
function qryCubeOut(Q){const C=Q.C,M=QRYMO,n=Math.max(1,Math.round(C.pay*QRYE.pay*(S.df?2:1)));C.pay=0;C.q=0;if(Q.K.length>24)Q.K[0].n+=n;else Q.K.push({x:M.cx,y:M.cy,h:22,vh:130,vx:46+Math.random()*52,vy:14+Math.random()*50,n,t:0,s:Math.floor(Math.random()*4)});sfx('qrypop',M.cx,M.cy,.8);qryPuff(M.cx+6,M.cy,14,8,.7,{vx:30,a:.5})}
// ================= the charges =================
function qryBlast(i,by){const Q=QRYQ,h=Q&&Q.H[i];if(!h||h.st)return 0;h.st=1;h.t=QRYE.fuse;h.by=by||null;const q=QRYCH[i];sfx('qryplunge',q.px,q.py,1);sfx('qrysiren',q.x,q.y,1);return 1}
function qryReset(i){const Q=QRYQ;if(!Q)return;Q.H.forEach((h,j)=>{if((i==null||i===j)&&h.st==2){h.st=0;h.t=0;qryPuff(QRYCH[j].x,QRYCH[j].y,lvlZ(QRYCH[j].x,QRYCH[j].y),12,.8)}})}
function qryBang(i){const Q=QRYQ,h=Q.H[i],c=QRYCH[i],z0=lvlZ(c.x,c.y);h.st=2;h.t=0;sfx('qryboom',c.x,c.y,1);shk=Math.max(shk,.75);
 for(let k=0;k<20;k++){const a=k/20*6.283,r=c.r*(.2+Math.random()*.7);qryPuff(c.x+Math.cos(a)*r*.5,c.y+Math.sin(a)*r*.4,z0+Math.random()*30,26+Math.random()*26,1.6+Math.random()*1.3,{vx:Math.cos(a)*90,vy:Math.sin(a)*70,vz:24+Math.random()*50,g:2.2,a:.85,c:k%3?'222,210,182':'150,136,120'})}qryStones(c.x,c.y,z0,46,300,{up:420,r:4.4});Q.fl={x:c.x,y:c.y,z:z0,t:0,r:c.r};
 for(const z of zs.slice()){const d=Math.hypot(z.x-c.x,z.y-c.y);if(d<c.r&&!(z.alt>40)&&qryLvl(z,z0))qrySquash(z,QRYE.blastB,h.by,(z.x-c.x)/(d||1)*520,(z.y-c.y)/(d||1)*520)}
 if(!(typeof dugLicOK=='function'&&dugLicOK(h.by)))for(const p of PL)if(alive(p)&&Math.hypot(p.x-c.x,p.y-c.y)<c.r*.92&&qryLvl(p,z0))if(qryHurt(p,QRYE.blastP)){const d=Math.hypot(p.x-c.x,p.y-c.y)||1;p.x+=(p.x-c.x)/d*34;p.y+=(p.y-c.y)/d*34;push(p,9)}
 if(typeof qryOnBlast=='function')try{qryOnBlast(i,c.x,c.y,c.r)}catch(e){qrySay('on blast',e)}}
function qryCharges(Q,dt){Q.H.forEach((h,i)=>{if(h.st==1){const a=Math.ceil(h.t);h.t-=dt;if(Math.ceil(h.t)<a&&h.t>0)sfx('qrybeep',QRYCH[i].x,QRYCH[i].y,.9);if(h.t<=0)qryBang(i)}else if(h.st==2)h.t+=dt;
  if(h.st==0&&bs.length){const c=qryStick(i);for(const b of bs)if(Math.abs(b.x-c[0])<13&&Math.abs(b.y-c[1])<15){qryBlast(i,b.o);break}}})}
// where the sticks stand: at the foot of the rock they are to bring down
const qryStick=i=>[[1384,1812],[2180,1506],[1890,2492]][i]||[0,0];
// ================= the trucks =================
const qryTrB=T=>[T.x-QRYTS[0],T.q.y-QRYTS[1],QRYTS[0]*2,QRYTS[1]*2-4];
function qryTrSolid(T,on){if(on&&!T.bx){T.bx=qryTrB(T);wrkAdd([T.bx])}else if(!on&&T.bx){wrkRm([T.bx]);T.bx=null}T._sq=null}
function qryRoll(i,by){const Q=QRYQ,T=Q&&Q.T[i];if(!T||T.st||Q.stop)return 0;T.st=1;T.t=QRYE.warn;T.by=by||null;T.hit=new Set();sfx('qrywedge',T.q.w[0],T.q.w[1],1);sfx('qryhorn',T.x,T.q.y,1);qryPuff(T.q.w[0],T.q.w[1],lvlZ(...T.q.w),9,.7);return 1}
function qryTrucks(Q,dt){for(const T of Q.T){const q=T.q,F=qryFt();if(!T.on&&T.st==0){T.on=1;T.z=qryTrZ(T.x,q);T.th=qryTrTh(T.x,q);qryTrSolid(T,1)}
  if(T.st==0){if(bs.length&&!Q.stop)for(const b of bs)if(Math.abs(b.x-q.w[0])<17&&Math.abs(b.y-q.w[1])<16){qryRoll(T.i,b.o);break}continue}
  if(T.st==1){T.t-=dt;T.sh=Math.sin(Q.t*60)*1.2;if(T.t<=0){T.st=2;T.v=26;T.sh=0;T.vz=0;qryTrSolid(T,0);sfx('qryroll',T.x,q.y,1)}continue}
  if(T.st==2){T.v=Math.min(QRYE.roll,T.v+QRYE.rollA*dt);T.x+=T.v*q.d*dt;T.rs=(T.rs||0)-dt;if(T.rs<=0){T.rs=.42;sfx('qryroll',T.x,q.y,1)}if(Math.random()<dt*26)qryPuff(T.x-q.d*(70+Math.random()*40),q.y-40+Math.random()*90,T.z+4,10+Math.random()*10,1.1,{vz:14});
   const g=qryTrZ(T.x,q);if(T.z>g+3&&q.edge&&(T.x-q.edge)*q.d>0){T.vz=(T.vz||0)-1050*dt;T.z=Math.max(g,T.z+T.vz*dt);T.th=Math.min(.46,T.th+dt*.9);if(T.z<=g)qryCrash(Q,T)}else{T.z=g;const th=qryTrTh(T.x,q);T.th+=(th-T.th)*Math.min(1,dt*9);if((T.x-q.e)*q.d>=0)qryCrash(Q,T)}
   if(T.st!=2)continue;const hw=QRYTS[0]+6,hd=QRYTS[1]+4;
   for(const z of zs.slice()){if(T.hit.has(z)||z.alt>60||Math.abs(z.x-T.x)>hw+8||Math.abs(z.y+F-q.y)>hd+8||!qryLvl(z,T.z))continue;T.hit.add(z);if(!qrySquash(z,QRYE.rollB,T.by,q.d*(260+T.v),(z.y>q.y?1:-1)*150))continue;sfx('qryknock',z.x,z.y,.8,.05);if(qryBig(z)){z.y=q.y+(z.y>q.y?1:-1)*(hd+26);push(z,22)}}
   for(const p of PL){if(!alive(p)||Math.abs(p.x-T.x)>hw+6||Math.abs(p.y+F-q.y)>hd+6||!qryLvl(p,T.z))continue;const s=p.y+F>q.y?1:-1;if(!T.hit.has(p)){T.hit.add(p);qryHurt(p,QRYE.rollP)}p.y=q.y-F+s*(hd+12);push(p,9)}
   continue}
  if(T.st==3){if(T.t<6&&Math.random()<dt*7)qryPuff(T.x+q.d*84,q.y-10,T.z+88,7,1.6,{vz:40,c:'236,236,232',a:.5});T.t+=dt;continue}
  if(T.st==4){// winched up again: lifted out of the pit, then drawn back up its ramp
   T.t+=dt;if(T.t<0)continue;T.bp=(T.bp||0)-dt;if(T.bp<=0){T.bp=.8;sfx('qrybeep',T.x,q.y,.55)}const left=(T.x-q.x)*q.d;if(left<=0){T.x=q.x;T.st=0;T.z=qryTrZ(T.x,q);T.th=qryTrTh(T.x,q);T.on=1;qryTrSolid(T,1);sfx('qryclank',T.x,q.y,.9);continue}
   const over=q.edge&&(T.x-q.edge)*q.d>-60,up=over?lvlZ(q.edge-q.d*20,q.y)+7:0;if(over&&T.z<up)T.z=Math.min(up,T.z+QRYE.winch*1.3*dt);else T.x-=Math.min(left,QRYE.winch*(1+left/500)*dt)*q.d;const g=qryTrZ(T.x,q);if(!over)T.z=g;T.th+=((T.z>g+4?0:qryTrTh(T.x,q))-T.th)*Math.min(1,dt*5);
   for(const p of PL)if(alive(p)&&Math.abs(p.x-T.x)<QRYTS[0]+12&&Math.abs(p.y+F-q.y)<QRYTS[1]+12&&qryLvl(p,T.z)){p.y=q.y-F+(p.y+F>q.y?1:-1)*(QRYTS[1]+14);push(p,9)}}}}
// the ground under a truck's middle; how steep it lies (its nose down: +)
// (one that goes over an edge stands on the upper ground with all its wheels until its middle is past it, then it belongs to the lower one)
const qryTrS=(x,q,o)=>{const v=x+o;if(!q.edge)return v;const c=(x-q.edge)*q.d,u=(v-q.edge)*q.d;return q.edge+q.d*(c<0?Math.min(u,-6):Math.max(u,6))};
const qryTrZ=(x,q)=>(lvlZ(qryTrS(x,q,-60),q.y)+lvlZ(qryTrS(x,q,60),q.y))/2,qryTrTh=(x,q)=>Math.atan2(lvlZ(qryTrS(x,q,-q.d*60),q.y)-lvlZ(qryTrS(x,q,q.d*60),q.y),120);
function qryCrash(Q,T){const q=T.q,x=T.x+q.d*70;T.st=3;T.t=0;T.v=0;T.z=qryTrZ(T.x,q);T.th=0;qryTrSolid(T,1);sfx('qrycrash',T.x,q.y,1);shk=Math.max(shk,.55);for(let k=0;k<13;k++){const a=k*.48;qryPuff(x+Math.cos(a)*50,q.y+Math.sin(a)*44,T.z+6,20+Math.random()*16,1.4+Math.random(),{vx:Math.cos(a)*70,vy:Math.sin(a)*50,vz:18,g:2,a:.8})}qryStones(x,q.y,T.z,24,230,{up:240,r:3.6});
 for(const z of zs.slice())if(Math.hypot(z.x-T.x,(z.y-q.y)*1.2)<136&&qryLvl(z,T.z)&&!T.hit.has(z)){T.hit.add(z);qrySquash(z,QRYE.rollB,T.by,q.d*300,(z.y-q.y)*4)}for(const p of PL)if(alive(p)&&Math.hypot(p.x-T.x,(p.y-q.y)*1.2)<130&&qryLvl(p,T.z)){if(!T.hit.has(p))qryHurt(p,QRYE.rollP);const s=p.y>q.y?1:-1;p.y=q.y-qryFt()+s*(QRYTS[1]+16);push(p,9)}}
// ================= the nose =================
function qryNose(by){const Q=QRYQ,N=Q&&Q.N;if(!N||N.st||Q.stop)return 0;N.st=1;N.t=QRYE.noseWarn;N.by=by||null;sfx('qrychain',QRYNOSE[0],QRYNOSE[1],1);return 1}
const qryNoseB=()=>[QRYNOSE[0]-44,QRYNOSE[1]-40,88,72];
function qryNoseT_(Q,dt){const N=Q.N,G=QRYNS,[x,y]=QRYNOSE,F=qryFt();if(N.st==1){N.t-=dt;if(N.t<=0){N.st=2;N.v=0}}
 else if(N.st==2){N.v-=1150*dt;N.z+=N.v*dt;if(N.z<=G.f){N.z=G.f;N.st=3;N.t=QRYE.noseLie;sfx('qrynose',x,y,1);shk=Math.max(shk,.6);for(let k=0;k<16;k++){const a=k*.393;qryPuff(x+Math.cos(a)*46,y+Math.sin(a)*36,G.f+4,18+Math.random()*14,1.2+Math.random()*.8,{vx:Math.cos(a)*130,vy:Math.sin(a)*96,vz:12,g:2,a:.8})}qryStones(x,y,G.f,26,260,{up:230,r:3.4});
   for(const z of zs.slice()){const d=Math.hypot(z.x-x,(z.y+F-y)*1.15);if(d<QRYE.noseR&&qryLvl(z,G.f)){qrySquash(z,QRYE.noseB,N.by,(z.x-x)*5,(z.y-y)*5);if(z.hp>0&&d<62){z.x=x+(z.x<x?-1:1)*78;push(z,22)}}}
   for(const p of PL)if(alive(p)&&Math.hypot(p.x-x,(p.y+F-y)*1.15)<QRYE.noseR-14&&qryLvl(p,G.f)){qryHurt(p,QRYE.noseP);p.x=x+(p.x<x?-1:1)*62;push(p,9)}N.bx=qryNoseB();wrkAdd([N.bx])}}
 else if(N.st==3){N.t-=dt;if(N.t<=0||Q.brkN){Q.brkN=0;N.st=4;wrkRm([N.bx]);N.bx=null;sfx('qrychain',x,y,.8)}}
 else if(N.st==4){N.z+=(G.hang-G.f)/Math.max(.5,QRYE.noseUp)*dt;N.cs=(N.cs||0)-dt;if(N.cs<=0){N.cs=.7;sfx('qrychain',x,y,.25)}if(N.z>=G.hang){N.z=G.hang;N.st=0}}}
// ================= lunch =================
function qryLunch(){const Q=QRYQ,L=Q&&Q.W;if(!L||L.cd>0||Q.stop)return 0;const[x,y]=[1960,3262];L.cd=QRYE.lunchCd;L.t=QRYE.lunch;sfx('qrywhistle',x,y,1);let n=0;for(const z of zs)if(z.hp>0&&!qryBig(z)&&!(z.alt>4)&&Math.hypot(z.x-x,z.y-y)<QRYE.lunchR){z._ln=QRYE.lunch-Math.random()*.6;z._lnx=z.x;z._lny=z.y;n++}FT.push({x,y:y-120,t:n?'LUNCH BREAK':'NOBODY IS HUNGRY',c:'#ffcf40',l:2.4});return 1}
function qryLunchT(Q,dt){const L=Q.W;L.cd=Math.max(0,L.cd-dt);L.t=Math.max(0,L.t-dt);if(L.t>QRYE.lunch-1.4&&Math.random()<dt*30)qryPuff(1960,3254,128,8,1,{vz:70,vx:(Math.random()-.5)*50,c:'250,250,248',a:.7});for(const z of zs)if(z._ln>0){z._ln-=dt;z.x=z._lnx+(z.x-z._lnx)*.02;z.y=z._lny+(z.y-z._lny)*.02;z._lnx=z.x;z._lny=z.y;z.kx=z.ky=0}}
// ================= smoke: x, y, height, size, seconds, how often, 1 stands still with the machines (2: with GRANNY), colour =================
const QRYSM=[[414,410,266,11,3.2,.9,1],[1530,604,120,7,1.8,.8,2],[592,3150,128,6,2.2,.4,0,'150,146,140'],[1068,3140,128,6,2.2,.35,0,'150,146,140'],[1980,3600,132,8,2.4,.5,0,'206,204,198']],qryJam=Q=>Q.C.jam;
// ================= everything, every step =================
function qryStop(on){if(QRYQ)QRYQ.stop=on?1:0}
LFLTK.push(dt=>{if(!qryIs())return;const Q=QRYQ;if(!Q||Q.V!==HS.PV&&HS.PV&&!HS.PV._lv&&(Q.V=HS.PV,0))return;try{Q.t+=dt;const b=qryBrk();if(b&&!Q.brk){Q.bk=0;Q.brkN=Q.N.st==3?1:0}Q.brk=b?1:0;if(b){Q.bk=(Q.bk||0)+dt;for(const T of Q.T)if(T.st==3&&T.t>1.2&&Q.bk>1.4+T.i*.8){qryTrSolid(T,0);T.st=4;T.t=0;T.bp=0}Q.H.forEach((h,i)=>{if(h.st==2&&Q.bk>1+i*.7)qryReset(i)})}
  else for(const T of Q.T)if(T.st==3&&T.t>90&&!Q.stop){qryTrSolid(T,0);T.st=4;T.t=-1;T.bp=0}
  if(mode=='play'||b){qryBelts(Q,dt);qryCrush(Q,dt);qryCharges(Q,dt);qryTrucks(Q,dt);qryNoseT_(Q,dt);qryLunchT(Q,dt)}
  for(const s of Q.S||[]){const on=!Q.stop&&(s.a.s!='qrygrind'||Q.C.jam<=0);s.a.v=on?s.qv:0}
  if(Q.fl){Q.fl.t+=dt;if(Q.fl.t>.5)Q.fl=null}
  for(const u of Q.U){u.t+=dt;u.x+=u.vx*dt;u.y+=u.vy*dt;u.z+=u.vz*dt;const k=Math.exp(-dt*2.2);u.vx*=k;u.vy*=k}if(Q.U.length)Q.U=Q.U.filter(u=>u.t<u.T);
  for(const r of Q.R){r.t+=dt;if(r.dn)continue;r.vz-=900*dt;r.x+=r.vx*dt;r.y+=r.vy*dt;r.z+=r.vz*dt;const g=lvlZ(r.x,r.y);if(r.z<=g){r.z=g;if(r.vz<-150&&!r.b){r.b=1;r.vz*=-.3;r.vx*=.4;r.vy*=.4}else{r.dn=1;r.t=0}}}if(Q.R.length)Q.R=Q.R.filter(r=>r.dn?r.t<1.4:r.t<4);
  // smoke: the kiln's stack, GRANNY's exhaust, the camp's stoves
  if((Q.sm=(Q.sm||0)-dt)<=0){Q.sm=.2;for(const m of QRYSM)if((!m[6]||!Q.stop&&(m[6]!=2||qryJam(Q)<=0))&&Math.random()<m[5]&&m[0]>cam.x-160&&m[0]<cam.x+W+160&&m[1]>cam.y-160&&m[1]<cam.y+H+420)qryPuff(m[0]+(Math.random()-.5)*6,m[1],m[2],m[3]*(.8+Math.random()*.4),m[4],{vx:16+Math.random()*10,vz:36,vy:-4,c:m[7]||'112,108,104',a:.5,g:2.4})}
  // dust behind running feet
  if(QRYE.dust>0&&mode=='play'&&(Q.dt-=dt)<=0){Q.dt=lowMem()?.16:.09;const on=(o,s)=>o.x>cam.x-20&&o.x<cam.x+W+20&&o.y>cam.y-20&&o.y<cam.y+H+40&&/^q(dust|haul|gran|grit|sawn)$/.test(lflMat(o.x,o.y+14))&&qryPuff(o.x+(Math.random()-.5)*8,o.y+15,lvlZF(o)+2,s*(.8+Math.random()*.5),.8,{vz:7,a:.42*QRYE.dust,g:1.8});for(const p of PL)if(alive(p)&&p.mv)on(p,6);let n=0;const k=zs.length;for(let i=0;i<k&&n<3;i+=1+Math.floor(Math.random()*Math.max(1,k/5))){const z=zs[i];if(z.hp>0&&!(z.alt>4)&&!(z._ln>0)){on(z,ZT[z.t].r>18?9:5);n++}}}
 }catch(e){qrySay('step',e)}});

// ================= what one can press =================
const QRYUSE=[];   // f(p) → {t: what the button says, x, y: where it says so, go()} or null
const qryBy=(p,q,r)=>Math.hypot(p.x-q[0],p.y+6-q[1])<(r||QRYE.reach);
QRYUSE.push(p=>{for(const[i,b]of QRYBL.entries())for(const l of b.lv)if(qryBy(p,l))return{t:'TURN THE BELT',x:l[0],y:l[1]-52,go:()=>qryTurn(i)};return null});
QRYUSE.push(p=>{for(const[i,c]of QRYCH.entries())if(QRYQ.H[i].st==0&&qryBy(p,[c.px,c.py]))return{t:'BLAST',x:c.px,y:c.py-48,go:()=>qryBlast(i,p)};return null});
QRYUSE.push(p=>{for(const T of QRYQ.T)if(T.st==0&&!QRYQ.stop&&qryBy(p,T.q.w))return{t:'KICK OUT THE WEDGE',x:T.q.w[0],y:T.q.w[1]-34,go:()=>qryRoll(T.i,p)};return null});
QRYUSE.push(p=>{const N=QRYQ.N;if(N.st||QRYQ.stop)return null;for(const q of[QRYNS.wi,QRYNS.pu])if(qryBy(p,q))return{t:'DROP THE NOSE',x:q[0],y:q[1]-64,go:()=>qryNose(p)};return null});
QRYUSE.push(p=>QRYQ.W.cd<=0&&!QRYQ.stop&&!qryBrk()&&qryBy(p,[1960,3262],54)?{t:'BLOW FOR LUNCH',x:1960,y:3150,go:()=>qryLunch()}:null);
QRYUSE.push(p=>QRYQ.C.jam>1.2&&!QRYQ.stop&&(qryBy(p,[1318,712],58)||qryBy(p,[1506,712],58))?{t:'KICK GRANNY',x:p.x<1412?1318:1506,y:650,go:()=>{QRYQ.C.jam=Math.min(QRYQ.C.jam,1);sfx('qryclank',1412,700,1);shk=Math.max(shk,.12);return 1}}:null);
function qryUseAt(p){if(!qryIs()||!QRYQ||mode!='play'||!p||!alive(p)||p.dn||p.bo)return null;for(const f of QRYUSE){const u=f(p);if(u)return u}return null}
{const u0=gbUse;gbUse=function(p){const u=qryUseAt(p);if(u){u.go();return 1}return u0.apply(this,arguments)}}
{const n0=gbNear;gbNear=function(p){const g=n0.apply(this,arguments);if(g)return g;const u=qryUseAt(p);return u?{open:0,t:u.t}:g}}
{const t0=gbTop;gbTop=function(){t0.apply(this,arguments);if(!qryIs()||mode!='play')return;for(const p of PL){const u=qryUseAt(p);if(!u)continue;const k=(bnTch()&&!MPn?'':bnPad(p)?'A · ':'E · ')+u.t;X.save();X.font='9px "Press Start 2P", ui-monospace, monospace';X.textAlign='center';X.lineWidth=3;X.strokeStyle='#070a08';X.fillStyle='#ffcf40';X.strokeText(k,u.x,u.y);X.fillText(k,u.x,u.y);X.restore()}}}

// ================= drawing: the belts =================
const QRYBP=384;   // a belt's picture: 104 wide, 384 long, seen as it runs north; stones on it, arrows
const qryBeltTx=up=>qryTx('belt|'+up,104,QRYBP,(q,w,h)=>{spR(q,'#2e2d34',0,0,w,h);for(let y=0;y<h;y+=6){spR(q,'#3a3942',7,y,w-14,2);spR(q,'#25242b',7,y+2,w-14,1)}for(let i=0;i<260;i++)spR(q,pvHash(i,1,8901)<.5?'rgba(214,204,184,.28)':'rgba(255,250,236,.16)',8+pvHash(i,2,8901)*(w-18),pvHash(i,3,8901)*h,1+pvHash(i,4,8901)*3,1+pvHash(i,5,8901)*2);
 for(let k=0;k<4;k++){const y0=k*96+30;for(let i=0;i<16;i++){const y=up>0?y0+i*2:y0+30-i*2;for(const s of[-1,1]){spR(q,'#1c1b20',w/2+(s>0?i*1.7:-i*1.7-9),y+1,9,3);spR(q,'#f0b92e',w/2+(s>0?i*1.7:-i*1.7-9),y,9,2.4)}}}
 for(let i=0;i<34;i++){const x=14+pvHash(i,6,8901)*(w-34),y=pvHash(i,7,8901)*(h-10),s=3+pvHash(i,8,8901)*6;spR(q,'rgba(10,8,14,.5)',x+1,y+s*.5,s+1,s*.6);spR(q,['#b9b1a3','#cbc3b5','#a49b8d'][i%3],x,y,s,s*.8);spR(q,'#ece6da',x,y,s,1.4)}});
let QRYBT=null;const qryBTx=(dir,e)=>{const B=QRYBT||(QRYBT={}),k=(dir>0?'f':'b')+(e?'e':'n');if(B[k])return B[k];const T=qryBeltTx(dir>0?1:-1);if(!e)return B[k]=T;const c=document.createElement('canvas');c.width=QRYBP;c.height=104;const q=c.getContext('2d');if(q&&q.drawImage){q.translate(QRYBP,0);q.rotate(Math.PI/2);q.drawImage(T,0,0)}return B[k]=c};
// a piece of belt i on the ground: rows y0..y1 of the one that runs north, columns x0..x1 of the one that runs east
function qryBeltDraw(g,i,a,b){const L=QRYBL[i],s=QRYQ.B[i],n=L.ax=='n',T=qryBTx(s.dir,!n),M=QRYBP;g.imageSmoothingEnabled=false;let v=a;while(v<b-.01){const r=(((n?v+s.d:v-s.d)%M)+M)%M,l=Math.min(M-r,b-v);if(n)g.drawImage(T,0,r,104,l,L.x0,v,L.x1-L.x0,l+.4);else g.drawImage(T,r,0,l,104,v,L.y0,l+.4,L.y1-L.y0);v+=l}}
// its steel rails with little lamps that run the way it goes
function qryRailsB(g,i,a,b){const L=QRYBL[i],s=QRYQ.B[i],n=L.ax=='n',R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};for(const e of[0,1]){const o=n?(e?L.x1-7:L.x0):(e?L.y1-7:L.y0);n?(R(o,a,7,b-a,'#d9a323'),R(o+(e?0:5),a,2,b-a,'#8f6a18'),R(o+(e?5:0),a,1.4,b-a,'#f7dc8a')):(R(a,o,b-a,7,'#d9a323'),R(a,o+(e?0:5),b-a,2,'#8f6a18'),R(a,o+(e?5:0),b-a,1.4,'#f7dc8a'));
   for(let k=Math.ceil(a/44);k*44<b-5;k++){const u=((k*(n?-1:1)*s.dir-Math.floor(QRYQ.t*7))%4+4)%4,on=Math.abs(s.v)>4&&u==0,c=on?'#fff3b0':'#6b4f16';n?(R(o+1,k*44,5,5,'#2a2118'),R(o+2,k*44+1,3,3,c)):(R(k*44,o+1,5,5,'#2a2118'),R(k*44+1,o+2,3,3,c))}}}
// flat stretches: on the rim, on the bench, on the floor; and the belt from the gravel heap
QRYOVR.push((g,z)=>{const Q=QRYQ;if(!Q||!pkmReal())return;const y0=cam.y-8,y1=cam.y+H+8,x0=cam.x-8,x1=cam.x+W+8,L=QRYBL[0],S=z==0?[L.y0,980]:z==-130?[1240,1480]:z==-260?[1740,L.y1]:null;if(S&&L.x1>x0&&L.x0<x1){const a=Math.max(S[0],Math.floor(y0)),b=Math.min(S[1],y1);if(b>a){qryBeltDraw(g,0,a,b);qryRailsB(g,0,a,b)}
   if(z==-260&&b>a){g.fillStyle='#5c6066';g.fillRect(L.x0-3,L.y1-3,110,9);g.fillStyle='#8a8f94';g.fillRect(L.x0-3,L.y1-3,110,3);g.fillStyle='rgba(30,22,30,.35)';g.fillRect(L.x0-3,L.y1+6,112,5)}}
 if(z==0){const E=QRYBL[1],a=Math.max(E.x0,Math.floor(x0)),b=Math.min(L.x0,x1);if(b>a&&E.y1>y0&&E.y0<y1){qryBeltDraw(g,1,a,b);qryRailsB(g,1,a,b);g.fillStyle='#5c6066';g.fillRect(E.x0-7,E.y0-2,9,E.y1-E.y0+4);g.fillStyle='#8a8f94';g.fillRect(E.x0-7,E.y0-2,3,E.y1-E.y0+4)}
  qryMouth(g,Q)}});
// on the slopes: strip by strip, each at its height
function qryBeltStep(g,a,s){if(!QRYQ||!pkmReal())return;const r=s.r;if(!lvlVis([r[0]-8,r[1]-8,r[0]+r[2]+8,r[1]+r[3]+8],s.z,20))return;lvlAt(s.z,()=>{qryBeltDraw(g,0,r[1],r[1]+r[3]);qryRailsB(g,0,r[1],r[1]+r[3])},g)}
// ================= drawing: the crusher's mouth, who falls in, the cubes =================
function qryMouth(g,Q){const M=QRYMO,x0=M.x-M.w/2,y0=M.y0-1,w=M.w,h=M.y1-M.y0+1;if(x0+w<cam.x||x0>cam.x+W||y0+h<cam.y||y0>cam.y+H)return;const R=(c,x,y,a,b)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};R('#141218',x0,y0,w,h);R('#26232b',x0,y0,w,5);R('rgba(255,170,70,.16)',x0,y0+18,w,22);
 const sh=Q.C.jam>0?Math.sin(Q.t*50)*.9:0;for(const[k,yc]of[[1,y0+17],[-1,y0+45]]){const r=15;R('#2c2a30',x0+2,yc-r,w-4,r*2);for(let i=0;i<9;i++){const a=((Q.C.a*k+i*.6981)%6.2832+6.2832)%6.2832,s=Math.sin(a);if(Math.cos(a)<-.1)continue;const y=yc+s*r+sh,l=.45+.55*Math.cos(a);R(pcSh('#8a8f96',.4+l*.75),x0+3,y-2.4*l,w-6,5*l);for(let j=0;j<10;j++){const x=x0+5+j*10.6+(i%2)*5.3;if(x>x0+w-8)continue;R('#17151a',x,y-4*l,6,7*l);R(pcSh('#d8dce0',.45+l*.7),x+1,y-3.4*l,4,5*l);R(pcSh('#f6f8fa',.5+l*.6),x+1,y-3.4*l,4,1.2)}}R('rgba(10,8,14,.5)',x0+2,yc+r-3,w-4,4);R('rgba(10,8,14,.42)',x0+2,yc-r,w-4,3)}
 if(Q.C.jam>0){for(let i=0;i<9;i++)R(['#6f8a5a','#5a6f84','#8a5a4a'][i%3],x0+12+i*10.5,y0+24+pvHash(i,3,8903)*10,9,8);R('rgba(255,60,40,'+(.12+.1*Math.sin(Q.t*9)).toFixed(3)+')',x0,y0,w,h)}
 R('#e8b22a',x0-2,y0+h-3,w+4,4);for(let i=0;i<6;i++)R('#1c1b20',x0+4+i*20,y0+h-3,9,4)}
// a step of the belt's slope is drawn alive (s5-quarry-5.js, qryStep)
const qryLiveIt=(L,k,b,H_,z,d,o={})=>{const P_=[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]];L.push(Object.assign({ck:{v3:{H:H_,zt:H_,BX:[],RX:[],HX:[],S:[],live:1,tall:H_>60?1:0,bb:b},ob:P_},k,live:1,nph:1,lvz:z,fp:[b],fy:b[3],mx:(b[0]+b[2])/2,my:(b[1]+b[3])/2,d},o))};
const qryLn=(g,a,b,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()};
const qrySee=(x,y,m=160)=>x>cam.x-m&&x<cam.x+W+m&&y>cam.y-m&&y<cam.y+H+m*1.6;
function qryCubeDraw(g,k,z0){const c=pkmEye(),s=7,p=(x,y,h)=>c.pr(x,y,h),h=k.h,q=(P,col)=>{g.fillStyle=col;g.beginPath();P.forEach((v,i)=>i?g.lineTo(v[0],v[1]):g.moveTo(v[0],v[1]));g.closePath();g.fill()},x=k.x,y=k.y;void z0;g.fillStyle='rgba(38,28,54,.32)';g.beginPath();g.ellipse(x+3,y+1,10,5,0,0,7);g.fill();
 const f=[p(x-s,y+5,h),p(x+s,y+5,h),p(x+s,y+5,h+13),p(x-s,y+5,h+13)],t=[p(x-s,y+5,h+13),p(x+s,y+5,h+13),p(x+s,y-5,h+13),p(x-s,y-5,h+13)],C=[['#7f8f6a','#a9b88e'],['#6f7f92','#9db0c4'],['#93705c','#c29a80'],['#8a8794','#b9b6c4']][k.s||0];q([...f],C[0]);q([...t],C[1]);const u=(a,b,i)=>[a[0]+(b[0]-a[0])*i,a[1]+(b[1]-a[1])*i];for(let i=0;i<5;i++){const a=u(f[0],f[1],.1+pvHash(i,k.s,8904)*.7),b=u(f[3],f[2],.1+pvHash(i,k.s,8904)*.7),m=u(a,b,pvHash(i,k.s+3,8904)*.8);g.fillStyle=['#d8b040','#c23a2c','#3a3f44','#dfe6ea','#5a7a9a'][i];g.fillRect(Math.round(m[0]),Math.round(m[1]),3,2)}g.strokeStyle='rgba(20,16,20,.7)';g.lineWidth=1;g.beginPath();[...f,f[0]].forEach((v,i)=>i?g.lineTo(v[0],v[1]):g.moveTo(v[0],v[1]));g.stroke();if(Math.sin(QRYQ.t*5+x)>.86){g.fillStyle='#fff8d8';g.fillRect(Math.round(t[0][0]+3),Math.round(t[0][1]-4),2,2)}}
// ================= drawing: a truck, wherever it is =================
const qryTrM=T=>T.M||(T.M=qryTruckKit({x:0,y:0,a:T.q.d>0?0:Math.PI,o:{}},{nr:T.q.nr,load:T.i==0,c:T.q.c,sd:T.i+5}).done(112));
function qryTruckDraw(g,T){const M=qryTrM(T),q=T.q,c=pkmEye(),d=q.d,co=Math.cos(T.th),si=Math.sin(T.th)*d,X_=T.x+(T.sh||0),Y_=q.y,Z=PVZ,ex=(c.x-X_)*co-Z*si,ez=Z*co+(c.x-X_)*si,pr=(x,y,h)=>c.pr(X_+x*co+h*si,Y_+y,h*co-x*si),paint=k=>M.draw(k,{x:ex,y:c.y-Y_},ez,pr);
 // its shadow lies under it
 g.fillStyle='rgba(38,28,54,'+(T.air?.2:.42)+')';g.fillRect(X_-104,Y_-46,232,112);
 if(T.st==0||T.st==3){const P0=c.pr(X_-118,Y_-58,0),P1=c.pr(X_+118,Y_+62,0),P2=c.pr(X_-118,Y_-58,126),P3_=c.pr(X_+118,Y_+62,126);smPic(T,g,c,[Math.min(P0[0],P2[0])-8,Math.min(P0[1],P2[1])-8,Math.max(P1[0],P3_[0])+8,Math.max(P1[1],P3_[1])+8],0,126,paint)}else paint(g);
 if(T.st==0){// the wedge
  const w=q.w,x=w[0]-T.x+X_,y=w[1];for(const[a,b,k]of[['#2a1c10',1,1.5],['#c23a2c',0,0]]){g.fillStyle=a;g.beginPath();const A=c.pr(x-d*13-b,y-7,0),B=c.pr(x+d*13+b,y-7,0),C=c.pr(x-d*13-b,y-7,17+k),D=c.pr(x-d*13-b,y+7,0),E=c.pr(x+d*13+b,y+7,0),G=c.pr(x-d*13-b,y+7,17+k);void A;for(const f of[[D,E,G],[G,E,B,C]]){g.moveTo(f[0][0],f[0][1]);for(const p of f.slice(1))g.lineTo(p[0],p[1]);g.closePath()}g.fill()}const t=c.pr(x,y+7,0);g.fillStyle='#ffe9a0';g.fillRect(t[0]-7,t[1]-6,14,2)}}
// ================= everything that stands among people =================
{const i0=encItems;encItems=function(V,g,c,Z,pr,...v){const L=i0(V,g,c,Z,pr,...v),Q=QRYQ;if(!Q||!qryIs()||V.z||!pkmReal())return L;try{
  for(const T of Q.T)if(qrySee(T.x,T.q.y,380)){if(!T.on){T.z=qryTrZ(T.x,T.q);T.th=qryTrTh(T.x,T.q)}qryLiveIt(L,'qrytruck',[T.x-112,T.q.y-54,T.x+112,T.q.y+54],112,T.z,q=>{try{qryTruckDraw(q,T)}catch(e){qrySay('truck',e)}})}
  for(const f of Q.C.F)L.push({ck:{},k:'qryin',live:1,nph:1,lvz:0,fp:[[f.x-8,700,f.x+8,712]],fy:712,mx:f.x,my:706,d:q=>{const u=f.t/.5,z=f.z,y1=726;q.save();q.beginPath();q.rect(QRYMO.x-58,600,116,y1-600);q.clip();q.translate((Math.random()-.5)*4,u*u*70+(QRYMO.y0+10-z.y-qryFt()));z._rd=1;try{zDr(z)}catch(e){}z._rd=0;q.restore();for(let i=0;i<5;i++){q.fillStyle=['#7f9a5a','#5a7a9a','#d8b040','#c9c2b2','#93705c'][i];q.fillRect(Math.round(f.x-20+pvHash(i,f.h*99|0,8905)*40),Math.round(712-Math.sin(u*3.1)*(16+i*7)),3,3)}}});
  for(const k of Q.K)if(qrySee(k.x,k.y,60))L.push({ck:{},k:'qrycub',live:1,nph:1,lvz:0,fp:[[k.x-7,k.y-5,k.x+7,k.y+5]],fy:k.y+5,mx:k.x,my:k.y,d:q=>qryCubeDraw(q,k,0)});
  // levers and plunger boxes: their handles
  for(const[i,b]of QRYBL.entries())for(const l of b.lv)if(qrySee(l[0],l[1],80)){const z=lvlZ(l[0],l[1]);L.push({ck:{},k:'qryhan',live:1,nph:1,lvz:z,fp:[[l[0]-12,l[1]-4,l[0]+12,l[1]+13]],fy:l[1]+13,mx:l[0],my:l[1],d:q=>{const c=pkmEye(),s=Math.max(-1,Math.min(1,QRYQ.B[i].v/(QRYE.belt||1)||QRYQ.B[i].dir)),a=c.pr(l[0],l[1],30),e=c.pr(l[0]+s*17,l[1],60);q.lineCap='round';qryLn(q,a,e,6,'#1c1a1e');qryLn(q,a,e,3.4,'#a9adaf');q.fillStyle='#1c1a1e';q.beginPath();q.arc(e[0],e[1],6,0,7);q.fill();q.fillStyle='#d8402c';q.beginPath();q.arc(e[0],e[1],4.6,0,7);q.fill();q.fillStyle='#ff9a80';q.fillRect(e[0]-3,e[1]-3,2,2);q.lineCap='butt'}})}
  for(const[i,q0]of QRYCH.entries()){const h=Q.H[i],z=lvlZ(q0.px,q0.py);if(qrySee(q0.px,q0.py,80))L.push({ck:{},k:'qryhan',live:1,nph:1,lvz:z,fp:[[q0.px-10,q0.py-3,q0.px+10,q0.py+10]],fy:q0.py+10,mx:q0.px,my:q0.py,d:q=>{const c=pkmEye(),t=h.st==0?22:4,a=c.pr(q0.px,q0.py,26),e=c.pr(q0.px,q0.py,28+t),l=c.pr(q0.px-11,q0.py,28+t),r=c.pr(q0.px+11,q0.py,28+t);qryLn(q,a,e,5,'#1c1a1e');qryLn(q,a,e,3,'#c9cdd0');q.lineCap='round';qryLn(q,l,r,7,'#1c1a1e');qryLn(q,l,r,4.6,'#4a4d52');q.lineCap='butt';if(h.st==0&&Math.sin(Q.t*4+i)>.2){q.fillStyle='#ff5a3a';q.fillRect(e[0]-13,a[1]+5,4,4)}}});
   if(h.st<2){const s=qryStick(i),zs_=lvlZ(s[0],s[1]);if(qrySee(s[0],s[1],80))L.push({ck:{},k:'qrytnt',live:1,nph:1,lvz:zs_,fp:[[s[0]-12,s[1]-7,s[0]+12,s[1]+7]],fy:s[1]+7,mx:s[0],my:s[1],d:q=>{const c=pkmEye();for(const[dx,dy,H_]of[[-7,-3,24],[7,-3,24],[0,3,27]]){const a=c.pr(s[0]+dx,s[1]+dy,0),e=c.pr(s[0]+dx,s[1]+dy,H_);qryLn(q,a,e,8.6,'#2a1210');qryLn(q,a,e,6.4,'#d8402c');qryLn(q,[a[0]-1.6,a[1]],[e[0]-1.6,e[1]],1.6,'#ff8a70');q.fillStyle='#f0d8c0';q.fillRect(e[0]-3,e[1]-2,6,2.4)}const m=c.pr(s[0],s[1]+4,13);q.fillStyle='#2a2622';q.fillRect(m[0]-13,m[1]-2,26,5);q.fillStyle='#f2ead0';q.fillRect(m[0]-6,m[1]-6,13,11);q.fillStyle='#1c1a1e';q.fillRect(m[0]-5,m[1]-5,11,9);if(h.st==1&&typeof spPix=='function')spPix(q,Math.max(1,Math.ceil(h.t)),m[0]+1,m[1]-3,'#ff5a3a',1.4,'c');else if(Math.sin(Q.t*5+i*2)>0){q.fillStyle='#ff5a3a';q.fillRect(m[0]-1,m[1]-2,3,3)}if(h.st==1){const e=c.pr(s[0],s[1],30+Math.sin(Q.t*40)*2);q.fillStyle='#fff2b0';q.fillRect(e[0]-2,e[1]-4,4,4);q.fillStyle='#ff9a2e';q.fillRect(e[0]-4+Math.random()*7,e[1]-9+Math.random()*7,2,2)}}})}}
  // the nose, when it lies on the floor
  if(Q.N.st==3&&qrySee(QRYNOSE[0],QRYNOSE[1],240))qryLiveIt(L,'qrynose',[QRYNOSE[0]-46,QRYNOSE[1]-46,QRYNOSE[0]+46,QRYNOSE[1]+38],120,QRYNS.f,q=>{const c=pkmEye();ruiCarveDraw(q,c,qryNoseBig(),QRYNOSE[0],QRYNOSE[1],0)});
 }catch(e){qrySay('items',e)}return L}}
const qryNoseBig=()=>qryNoseT(1,QRYNS.L,.4);
// ================= marks on the ground =================
// (lvlLay loses the last piece of a row unless x+r lies on its grid of 8 px: r is rounded up so that it does)
const qryLay=(x,y,r,fn,g)=>lvlLay(x,y,Math.ceil((x+r)/8)*8-x,fn,g);
// … and a mark that belongs to one height only: nothing of it on a bench above or a floor below
function qryLayZ(x,y,r,z0,fn,g){if(!lvlPl())return fn();const q=8,R=[];for(let v=Math.floor((y-r)/q)*q;v<y+r;v+=q){let a=null;for(let u=Math.floor((x-r)/q)*q;;u+=q){const on=u<x+r&&Math.abs(lvlZ(u+q/2,v+q/2)-z0)<3;if(on&&a==null)a=u;else if(!on&&a!=null){R.push([a,v,u-a,q]);a=null}if(u>=x+r)break}}if(!R.length)return;lvlAt(z0,()=>{g.save();g.beginPath();for(const b of R)g.rect(b[0],b[1],b[2],b[3]);g.clip();try{fn()}finally{g.restore()}},g)}
function qryLow(){const Q=QRYQ;if(!Q||!qryIs()||!pkmReal()||!HS.PV||HS.PV.z)return;const g=X,ring=(x,y,r,k,t)=>qryLayZ(x,y,r+4,lvlZ(x,y),()=>{g.fillStyle='rgba(224,40,24,'+(.13+.09*Math.sin(t*9)).toFixed(3)+')';g.beginPath();g.ellipse(x,y,r,r*.96,0,0,7);g.fill();g.strokeStyle='rgba(255,64,40,.95)';g.lineWidth=4;g.beginPath();g.ellipse(x,y,r,r*.96,0,0,7);g.stroke();g.strokeStyle='rgba(255,226,190,.9)';g.lineWidth=2.5;g.beginPath();g.ellipse(x,y,Math.max(2,r*k),Math.max(2,r*.96*k),0,0,7);g.stroke()},g);
 Q.H.forEach((h,i)=>{const c=QRYCH[i];if(!qrySee(c.x,c.y,c.r+60))return;if(h.st==1)ring(c.x,c.y,c.r,Math.max(0,h.t/QRYE.fuse),Q.t);else if(h.st==2)qryLayZ(c.x,c.y,c.r*.8,lvlZ(c.x,c.y),()=>{const a=Math.min(1,h.t*3);for(let k=0;k<70;k++){const u=pvHash(k,i,8906)*6.283,o=Math.sqrt(pvHash(k,i,8907))*c.r*.62,s=10+pvHash(k,i,8908)*20;g.fillStyle='rgba(40,34,36,'+(.12*a*(1-o/c.r)).toFixed(3)+')';g.fillRect(c.x+Math.cos(u)*o-s/2,c.y+Math.sin(u)*o*.9-s/3,s,s*.7)}for(let k=0;k<30;k++){const u=pvHash(k,i,8909)*6.283,o=20+pvHash(k,i,8910)*c.r*.7,s=2+pvHash(k,i,8911)*6;g.fillStyle='rgba(38,28,54,.4)';g.fillRect(c.x+Math.cos(u)*o+1,c.y+Math.sin(u)*o*.9+s*.5,s+1,s*.6);g.fillStyle=QRYGT[2+k%5];g.fillRect(c.x+Math.cos(u)*o,c.y+Math.sin(u)*o*.9,s,s*.75)}},g)});
 // the way a truck is going to take
 for(const T of Q.T)if(T.st==1||T.st==2){const q=T.q,x0=T.x+q.d*60,x1=q.e+q.d*118,a=Math.min(x0,x1),b=Math.max(x0,x1),al=T.st==1?.5+.3*Math.sin(Q.t*18):.62;if(b<a+4)continue;for(let x=a;x<b;x+=64){const w=Math.min(64,b-x),m=x+w/2;if(!qrySee(m,q.y,110))continue;qryLay(m,q.y,66,()=>{g.save();g.beginPath();g.rect(x,q.y-58,w+.5,116);g.clip();g.fillStyle='rgba(224,40,24,'+(.2*al).toFixed(3)+')';g.fillRect(x,q.y-58,w+.5,116);g.fillStyle='rgba(255,64,40,'+al.toFixed(2)+')';g.fillRect(x,q.y-58,w+.5,3.5);g.fillRect(x,q.y+54.5,w+.5,3.5);const p=(Q.t*150*q.d)%64;g.fillStyle='rgba(255,228,190,'+(al*.6).toFixed(2)+')';for(const e of[-64,0,64]){const u=x+32+p+e;g.beginPath();g.moveTo(u+q.d*13,q.y);g.lineTo(u-q.d*7,q.y-24);g.lineTo(u-q.d*17,q.y-24);g.lineTo(u+q.d*3,q.y);g.lineTo(u-q.d*17,q.y+24);g.lineTo(u-q.d*7,q.y+24);g.closePath();g.fill()}g.restore()},g)}}
 // the nose: its shadow; when it is let go a red ring
 {const N=Q.N,[x,y]=QRYNOSE;if(qrySee(x,y,160)&&N.st!=3){const u=Math.max(0,Math.min(1,(N.z-QRYNS.f)/(QRYNS.hang-QRYNS.f))),r=54-14*u;qryLayZ(x,y,90,QRYNS.f,()=>{g.fillStyle='rgba(38,28,54,'+(.46-.16*u).toFixed(2)+')';g.beginPath();g.ellipse(x+u*16,y+u*6,r,r*.72,0,0,7);g.fill()},g);if(N.st==1||N.st==2)ring(x,y,QRYE.noseR,N.st==2?0:N.t/QRYE.noseWarn,Q.t)}}}
{const d0=wtDrawS;wtDrawS=function(){d0.apply(this,arguments);if(!qryIs()||!QRYQ||!X||!X.ellipse)return;try{qryLow()}catch(e){qrySay('marks',e)}}}
// ================= what hangs and flies over everybody =================
LFLGL.push((V,c,t)=>{const Q=QRYQ;if(!Q||!qryIs())return;const g=X,zc=lvlPl()?LVLV.zc:0;try{
  // the nose on its chain
  const N=Q.N,[nx,ny]=QRYNOSE,p0=lvlPr(nx,ny,N.z);if(p0[0]>cam.x-200&&p0[0]<cam.x+W+200&&p0[1]>cam.y-420&&p0[1]<cam.y+H+260){const C=qryNoseBig(),top=lvlPr(nx,ny,QRYDR.tip-6),e=lvlPr(nx,ny,N.z+QRYNS.L*.94),sw=N.st==1?Math.sin(Q.t*40)*1.6:N.st==0?Math.sin(t*.9)*2:0;
   if(N.st<2||N.st==4){for(const o of[-9,9]){qryLn(g,[top[0],top[1]],[e[0]+sw+o,e[1]],3.4,'#2a2622');qryLn(g,[top[0],top[1]],[e[0]+sw+o,e[1]],1.8,'#8a8f94')}const n=Math.max(4,Math.round(Math.hypot(top[0]-e[0],top[1]-e[1])/11));for(let i=0;i<n;i++){const u=(i+.5)/n;g.fillStyle=i%2?'#5c6066':'#c9cdd0';g.fillRect(top[0]+(e[0]+sw-top[0])*u-1.5,top[1]+(e[1]-top[1])*u-2,3,4)}}
   else if(N.st==2)qryLn(g,top,[top[0]+Math.sin(Q.t*30)*8,top[1]+40],2,'#5c6066');
   if(N.st!=3)ruiCarveDraw(g,c,C,nx+sw,ny,N.z-zc);if(N.st<2||N.st==4){const a=lvlPr(nx+sw-30,ny+4,N.z+60),b=lvlPr(nx+sw+30,ny+4,N.z+60);void a;void b}}
  // the kiln turns: rows of plates on its skin
  {const K=QRYKL,kx=740,ky=430;if(kx+330>cam.x&&kx-330<cam.x+W&&ky+90>cam.y&&ky-220<cam.y+H){if(!Q.stop)Q.ka=(Q.ka||0)+Math.min(.05,Math.max(0,t-(Q.kt||t)))*.7;Q.kt=t;let un=0;for(const p of PL)if(!p.dead&&Math.abs(p.x-kx)<K.L/2&&Math.abs(p.y-ky)<K.r+16)un=1;Q.ku=(Q.ku||0)+((un?1:0)-(Q.ku||0))*.14;g.globalAlpha=1-.7*Q.ku;for(let j=0;j<7;j++){const a=(Q.ka||0)+j*.8976,ny_=Math.cos(a),nz=Math.sin(a);if((c.y-(ky+ny_*K.r))*ny_+(PVZ-K.h0+zc)*nz<20)continue;const l=.45+.6*Math.max(0,nz*.86-ny_*.05);for(let i=0;i<20;i++){const u=.05+i*.047;if([.14,.5,.86,.68].some(v=>Math.abs(v-u)<.03))continue;const q=QRYKD.at(u,a,K.r+.6),e=QRYKD.at(u+.012,a,K.r+.6),f=QRYKD.at(u+.012,a+.12,K.r+.6),h=QRYKD.at(u,a+.12,K.r+.6),P_=[q,e,f,h].map(v=>c.pr(kx+v[0],ky+v[1],v[2]-zc));g.fillStyle=pcSh(i%5==2?'#c9a184':'#5e4232',l);g.beginPath();P_.forEach((v,k)=>k?g.lineTo(v[0],v[1]):g.moveTo(v[0],v[1]));g.closePath();g.fill()}}g.globalAlpha=1}}
  // stones, dust
  for(const r of Q.R){const s=lvlS(r.z),q=lvlPr(r.x,r.y,r.z),w=Math.max(1.5,r.r*s*1.6);if(q[0]<cam.x-9||q[0]>cam.x+W+9||q[1]<cam.y-9||q[1]>cam.y+H+9)continue;g.globalAlpha=r.dn?Math.max(0,1-r.t/1.4):1;g.fillStyle='#4a423c';g.fillRect(Math.round(q[0]-w/2-1),Math.round(q[1]-w/2-1),w+2,w+2);g.fillStyle=r.c;g.fillRect(Math.round(q[0]-w/2),Math.round(q[1]-w/2),w,w)}g.globalAlpha=1;
  for(const u of Q.U){const k=u.t/u.T,s=lvlS(u.z),q=lvlPr(u.x,u.y,u.z),r=u.r*s*(1+u.g*k);if(q[0]<cam.x-r||q[0]>cam.x+W+r||q[1]<cam.y-r||q[1]>cam.y+H+r)continue;g.globalAlpha=u.a*(1-k)*Math.min(1,k*8+.3);g.drawImage(lflPuffTx(u.c,u.k),q[0]-r*1.3,q[1]-r*1.1,r*2.6,r*2.2)}g.globalAlpha=1;
  // the flash of a charge
  if(Q.fl){const f=Q.fl,k=f.t/.5,q=lvlPr(f.x,f.y,f.z+20);g.globalAlpha=Math.max(0,1-k*1.6);g.fillStyle='#fff6d8';g.beginPath();g.ellipse(q[0],q[1],f.r*(.5+k*.7),f.r*(.4+k*.6),0,0,7);g.fill();g.globalAlpha=Math.max(0,.9-k);g.strokeStyle='#ffb04a';g.lineWidth=10*(1-k);g.beginPath();g.ellipse(q[0],q[1],f.r*(.5+k*.9),f.r*(.42+k*.8),0,0,7);g.stroke();g.globalAlpha=1}
  // who has his lunch break
  if(Q.W.t>0){let n=0;for(const z of zs){if(!(z._ln>0)||n>70)continue;const q=lvlPr(z.x,z.y,lvlZF(z)),y=q[1]-52-((t*2+z.x*.01)%1<.5?1:0);if(q[0]<cam.x||q[0]>cam.x+W||y<cam.y||y>cam.y+H)continue;n++;g.globalAlpha=Math.min(1,z._ln*2);g.fillStyle='#1c1a1e';g.fillRect(q[0]-9,y-6,18,13);g.fillStyle='#f7f2e2';g.fillRect(q[0]-8,y-5,16,11);g.fillRect(q[0]-2,y+7,4,2);g.fillStyle='#c23a2c';g.fillRect(q[0]-5,y-2,10,6);g.fillStyle='#8a2418';g.fillRect(q[0]-5,y+1,10,1);g.fillStyle='#4a4d52';g.fillRect(q[0]-2,y-4,4,2)}g.globalAlpha=1}
 }catch(e){g.globalAlpha=1;qrySay('air',e)}});

// ================= over the ledge: the dead jump down after whoever is in the pit, a player who presses against a ledge hops down (world/levels-jump.js) =================
LVLJMP[QRYID]=Object.assign({},LVLJD);
{const j0=LVLJON;LVLJON=function(o,x,y){if(!qryIs()){if(j0)j0.apply(this,arguments);return}const z=lvlZF(o);for(let i=0;i<4;i++)qryPuff(x+(Math.random()-.5)*20,y+14+(Math.random()-.5)*8,z+3,8+Math.random()*6,.9,{vx:(Math.random()-.5)*60,vy:(Math.random()-.5)*36,vz:8,a:.6});sfx('lvlland',x,y,o.hp!=null&&o.t!=null?.5:.8,.05)}}
// ================= the crew: about half of the dead still wear their hard hats (looks only; the boss's crew has real ones: z.hat) =================
const QRYHP=new Map(),qryHatPic=c=>{let T=QRYHP.get(c);if(!T){T=document.createElement('canvas');T.width=24;T.height=18;dugHat(T.getContext('2d'),12,12,c,0);QRYHP.set(c,T)}return T};   // (each colour once, as a small picture)
const QRYHT=['#f2b632','#f2b632','#efe9dd','#d8742a','#5a8fb8','#c23a2c'];
LFLTK.push(()=>{if(!qryIs()||!(QRYE.hats>0))return;for(const z of zs)if(z.qh==null){const T=ZT[z.t];z.qh=!T.boss&&!T.sv&&!T.gh&&!qryBig(z)&&(T.r||12)<15&&z.t!=5&&Math.random()<QRYE.hats?QRYHT[Math.floor(Math.random()*QRYHT.length)]:0}});
{const z0=zDr;zDr=function(z){z0.apply(this,arguments);if(z.qh&&!(z.hat>0)&&!(z.ri>.35)&&QRYQ&&qryIs()&&typeof dugHat=='function')try{const F=zFeet(z);X.drawImage(qryHatPic(z.qh),Math.round(z.x)-12,Math.round(F[0]-F[1]*.95+3)-12)}catch(e){qrySay('hat',e)}}}
// ================= the heat over the stone: a few thin ripples of light that rise and tremble in the upper part of the picture (not on phones). Drawn, not copied from the canvas: copying cost a quarter of a frame =================
function qryHeat(t){const k=QRYE.heat;if(!(k>0)||!X||!X.stroke||lowMem()||typeof bnTch=='function'&&bnTch())return;const x0=cam.x,w=W,h=H*.42;X.save();X.lineCap='round';for(let i=0;i<9;i++){const u=(t*(.045+pvHash(i,1,8920)*.03)+pvHash(i,2,8920))%1,y=cam.y+h*(1-u),a=.085*k*Math.sin(Math.PI*u),l=w*(.16+pvHash(i,3,8920)*.2),x=x0+((pvHash(i,4,8920)+Math.floor(t*.05+i)*.37)%1)*(w-l);if(a<.01)continue;X.strokeStyle='rgba(255,253,244,'+a.toFixed(3)+')';X.lineWidth=2+pvHash(i,5,8920)*3;X.beginPath();for(let q=0;q<=14;q++){const f=q/14,yy=y+Math.sin(f*9+t*3.4+i*2)*2.6+Math.sin(f*23-t*5.1+i)*1.1;q?X.lineTo(x+l*f,yy):X.moveTo(x,yy)}X.stroke()}X.restore()}
LFLGL.push((V,c,t)=>{if(qryIs()&&mode=='play')try{qryHeat(t)}catch(e){X.globalAlpha=1;qrySay('heat',e)}});
// ================= noon: cicadas along the forest's edge, now and then a siren far away that nobody answers =================
LFLMKS.push((V,d)=>{if(!qryOf(d))return;const S=V.LFSO=V.LFSO||[];for(const[x,y]of[[120,1700],[120,2600],[500,3960],[1400,3980],[2300,3980],[3200,3960],[3900,3920]])S.push({x,y,a:{s:'qrycic',r:900,v:.5}})});
LFLTK.push(dt=>{const Q=QRYQ;if(!Q||!qryIs()||mode!='play')return;Q.fs=(Q.fs==null?26:Q.fs)-dt;if(Q.fs<=0){Q.fs=80+Math.random()*70;sfx('qryfar',null,null,.5)}});

// ================= two more pieces: the nose's winch on the rim, its rope on the floor =================
function qryWinch(v){const K=pvpKit(v,0),Y=QRYY.y;K.box(-24,24,-13,13,0,5,'#a8a59f','#7c7974');whBox(K,-20,20,-9,9,5,30,Y,'#b98414',{pt:qryTx('win',40,25,q=>{spR(q,'#e8b22a',0,0,40,25);spR(q,'#1c1a1e',2,3,36,19);spPix(q,'DO NOT',20,6,'#ffcf40',1,'c');spPix(q,'RELEASE',20,14,'#ffcf40',1,'c')})});K.layer().rod([-14,0,42],[14,0,42],9,'#8a8f94').rod([-17,0,30],[-17,0,46],3,'#4a4d52').rod([17,0,30],[17,0,46],3,'#4a4d52').rod([17,0,42],[26,0,42],3,'#4a4d52').rod([26,0,42],[26,0,56],3,'#4a4d52').rod([26,0,56],[33,0,56],5,'#c23a2c');return K.done(58)}
function qryPull(v){const K=pvpKit(v,0);K.box(-13,13,-9,9,0,6,'#d3ccbf','#9d9588').box(-3,3,-3,3,6,118,'#9a7248','#74502f');K.rod([0,0,112],[22,0,118],4,'#74502f');K.layer().rod([20,0,117],[20,0,64],1.8,'#d8c494');whBox(K,-20,16,-4.6,-3,76,100,'#efe9dd','#c9c2b2',{pt:qryTx('pul',36,24,q=>{spR(q,'#efe9dd',0,0,36,24);spR(q,'#b8402c',0,0,36,2);spR(q,'#b8402c',0,22,36,2);spPix(q,'IN CASE',18,4,'#4a4038',1,'c');spPix(q,'OF NOSE',18,10,'#4a4038',1,'c');spPix(q,'PULL',18,16,'#b8402c',1,'c')})});K.box(15,25,-2,2,56,64,'#d8402c','#8a241a');return K.done(118)}
qryReg('qrywinch','Winch that lets the nose fall',qryWinch,[-22,-12,22,12],{w:60,h:60,so:1});
qryReg('qrypull','Rope that lets the nose fall',qryPull,[-12,-8,12,8],{w:50,h:120});

// ================= sounds =================
AMBS.qrybelt=(c,out)=>{lflNoise(c,out,'bandpass',420,1.4,.13,[[5.6,.07],[.5,.02]]);lflNoise(c,out,'bandpass',1900,3,.03,[[11.2,.028]])};
AMBS.qrygrind=(c,out)=>{lflNoise(c,out,'lowpass',210,1.2,.42,[[3.1,.16],[7.3,.1]]);lflNoise(c,out,'bandpass',760,2.4,.07,[[4.4,.06]])};
AMBS.qrycic=(c,out)=>{lflNoise(c,out,'bandpass',4700,14,.09,[[23,.05],[.16,.04]]);lflNoise(c,out,'bandpass',6100,16,.05,[[31,.03],[.11,.025]]);lflNoise(c,out,'bandpass',3300,12,.03,[[19,.02],[.23,.015]])};
AMBS.qrykilnr=(c,out)=>{lflNoise(c,out,'lowpass',150,.8,.4,[[.7,.12]]);lflNoise(c,out,'bandpass',520,1.2,.06,[[1.4,.04]])};
Object.assign(SF,{
 qryclank:(t,d)=>{noise(t,.05,.5,d,'bandpass',2100,900,1.4,.001);osc('square',240,170,t,.09,.16,d);noise(t+.11,.12,.3,d,'bandpass',700,300,1.2,.004);osc('triangle',620,560,t+.11,.22,.12,d);return .4},
 qryknock:(t,d)=>{osc('sine',190,70,t,.14,.42,d);noise(t,.07,.26,d,'lowpass',900,240,.8,.001);return .22},
 qrypop:(t,d)=>{osc('sine',210,640,t,.09,.4,d);noise(t+.05,.1,.22,d,'highpass',1800,1200,.7,.002);osc(P25,1100,1500,t+.09,.08,.08,d);return .3},
 qrycrunch:(t,d)=>{for(let i=0;i<4;i++){noise(t+i*.06,.09,.42-i*.06,d,'bandpass',820-i*130,260,1.3,.002);osc('sawtooth',130-i*14,60,t+i*.06,.08,.12,d)}noise(t+.04,.34,.3,d,'lowpass',300,90,.9,.01);return .5},
 qryjam:(t,d)=>{for(let i=0;i<6;i++)noise(t+i*.11*(1+i*.12),.12,.5-i*.05,d,'bandpass',520-i*40,190,2.2,.004);osc('sawtooth',92,34,t,.95,.26,d,.02);noise(t+.86,.5,.3,d,'highpass',2600,4200,.6,.04);return 1.5},
 qryplunge:(t,d)=>{noise(t,.16,.24,d,'bandpass',900,2200,2,.03);osc('sine',150,80,t+.16,.12,.5,d);noise(t+.16,.06,.3,d,'bandpass',1500,700,1,.001);return .34},
 qrysiren:(t,d)=>{for(let i=0;i<3;i++){osc('sawtooth',330,620,t+i*.98,.46,.13,d,.05);osc('sawtooth',620,330,t+i*.98+.46,.5,.13,d,.02);osc('square',333,624,t+i*.98,.46,.05,d,.05)}return 3},
 qryfar:(t,d)=>{for(let i=0;i<2;i++){osc('sine',420,640,t+i*2.1,1,.05,d,.3);osc('sine',640,420,t+i*2.1+1,1.1,.05,d,.05)}noise(t,4,.012,d,'lowpass',500,400,.5,1);return 4.2},
 qrybeep:(t,d)=>{osc('square',1046,1046,t,.16,.12,d,.004);return .2},
 qryboom:(t,d)=>{osc('sine',96,24,t,1.3,.72,d,.002);noise(t,.5,.7,d,'lowpass',1500,120,.6,.001);noise(t+.06,2.2,.42,d,'lowpass',420,70,.7,.02);for(let i=0;i<9;i++)noise(t+.45+i*.13+Math.random()*.06,.07,.2-i*.016,d,'bandpass',900+Math.random()*900,400,1.4,.002);return 2.6},
 qrywedge:(t,d)=>{osc('triangle',420,180,t,.07,.4,d);noise(t,.05,.4,d,'bandpass',1300,600,1,.001);for(let i=0;i<3;i++)osc('sawtooth',88+i*9,70,t+.24+i*.24,.2,.09,d,.05);return 1},
 qryhorn:(t,d)=>{for(const f of[146,185]){osc('sawtooth',f,f*.98,t+.1,.62,.14,d,.02);osc('square',f*2,f*1.97,t+.1,.62,.04,d,.02)}return .8},
 qryroll:(t,d)=>{noise(t,.62,.5,d,'lowpass',230,170,.9,.12);noise(t+.05,.5,.16,d,'bandpass',720,520,1.2,.1);osc('sine',52,46,t,.6,.34,d,.1);return .7},
 qrycrash:(t,d)=>{osc('sine',120,30,t,.7,.7,d,.001);noise(t,.34,.8,d,'bandpass',900,200,.6,.001);for(let i=0;i<6;i++){noise(t+.08+i*.1,.12,.36-i*.045,d,'bandpass',2400-i*250,900,2.4,.001);osc('triangle',760-i*70,420,t+.08+i*.1,.16,.08,d)}noise(t+.2,1.5,.26,d,'lowpass',380,80,.7,.03);return 1.9},
 qrynose:(t,d)=>{osc('sine',84,26,t,.95,.66,d,.001);noise(t,.3,.5,d,'lowpass',800,140,.7,.001);noise(t+.1,1.2,.3,d,'lowpass',300,80,.8,.03);for(let i=0;i<5;i++)noise(t+.3+i*.12,.06,.16,d,'bandpass',1100,500,1.6,.002);return 1.5},
 qrychain:(t,d)=>{for(let i=0;i<9;i++){const a=t+i*.075+Math.random()*.02;noise(a,.035,.26,d,'bandpass',3100+Math.random()*1300,1900,3,.001);osc('triangle',1500+Math.random()*500,1200,a,.05,.05,d)}return .8},
 qrywhistle:(t,d)=>{for(const[f,v]of[[523,.15],[659,.12],[784,.1]]){osc('sine',f*.8,f,t,.22,v,d,.05);osc('sine',f,f*.995,t+.2,1.5,v,d,.01);osc('triangle',f*.995,f*.7,t+1.68,.34,v*.8,d,.01)}noise(t,1.9,.12,d,'highpass',2800,2400,.5,.08);return 2.1}});

// ================= Game Balance =================
const QRYBAL=[['Belts and GRANNY',[['bV','How fast the belts carry (px a second; a survivor walks 115)',QRYE,'belt',0,400,2],['bH','Seconds a belt has the better of one of the dead that walks against it',QRYE,'hold',0,20,.1],['bC','… and how clumsy they are on it meanwhile (share of a step to the side it takes back)',QRYE,'clum',0,.95,.05],['bA','… after that: share of their own step it still takes back',QRYE,'against',0,.95,.01],['bT','Seconds a belt takes to turn round',QRYE,'turn',.05,5,.05],['cJ','Bodies until GRANNY is full',QRYE,'jam',1,200,1],['cT','Seconds she takes to swallow',QRYE,'jamT',0,60,.5],['cC','Bodies to a cube',QRYE,'cube',1,20,1],['cP','Scrap in a cube (1 = what its dead are worth)',QRYE,'pay',0,5,.05],['cB','What she bites off a big one (share of its health)',QRYE,'bite',0,1,.01],['cH','What it costs one of us (hearts, never the last)',QRYE,'crushP',0,8,1]]],
 ['Charges',[['fT','Seconds from the plunger to the bang',QRYE,'fuse',.5,10,.1],['fP','What a bang costs one of us (hearts)',QRYE,'blastP',0,8,1],['fB','What it costs a big one (share of its health)',QRYE,'blastB',0,1,.01]]],
 ['Dump trucks',[['tV','How fast they roll at the most (px a second)',QRYE,'roll',40,500,5],['tA','How fast they get there',QRYE,'rollA',10,600,5],['tW','Seconds of warning before one rolls',QRYE,'warn',.1,5,.05],['tP','What one costs one of us (hearts)',QRYE,'rollP',0,8,1],['tB','What one costs a big one (share of its health)',QRYE,'rollB',0,1,.01],['tU','How fast one is winched up again',QRYE,'winch',20,600,5]]],
 ['The nose',[['nR','How far from its middle it still hits (px)',QRYE,'noseR',30,240,2],['nP','What it costs one of us (hearts)',QRYE,'noseP',0,8,1],['nB','What it costs a big one (share of its health)',QRYE,'noseB',0,1,.01],['nL','Seconds it lies there',QRYE,'noseLie',0,120,1],['nU','Seconds it takes to go up again',QRYE,'noseUp',.5,120,.5],['nW','Seconds of warning',QRYE,'noseWarn',.1,4,.05]]],
 ['The lunch whistle',[['lT','Seconds the dead have their lunch break',QRYE,'lunch',0,30,.5],['lR','How far off they hear it (px)',QRYE,'lunchR',0,4000,20],['lC','Seconds until it has steam again',QRYE,'lunchCd',0,600,5]]],
 ['Over the ledge',[['jS','Share of the dead that jump down after a player',LVLJMP[QRYID],'share',0,1,.05],['jN','How near a player tempts them (px)',LVLJMP[QRYID],'near',0,1500,10],['jD','Seconds they lie there afterwards',LVLJMP[QRYID],'down',0,5,.05],['jP','Seconds a player presses against a ledge until they hop down (0 = never)',LVLJMP[QRYID],'press',0,3,.02]]],
 ['Look',[['dU','Dust behind running feet (0 = none)',QRYE,'dust',0,2,.05],['dH','Heat over the stone (0 = none)',QRYE,'heat',0,3,.05],['dK','Share of the dead that still wears a hard hat',QRYE,'hats',0,1,.05]]]];
if(typeof BALG!='undefined'&&typeof balInit=='function'){if(!BALG.some(g=>g[0]=='qry'))BALG.push(['qry','Overtime Quarry']);if(typeof BALGRP!='undefined'){const g=BALGRP.find(g=>g[0]=='Look & feel');if(g&&!g[1].includes('qry'))g[1].push('qry')}
 const b0=balInit;balInit=function(){b0();if(BALM.qrybV)return;for(const[sub,L]of QRYBAL)for(const[k,lab,o,f,mn,mx,st]of L){const id='qry'+k,e={id,k:id,g:'qry',sub,lab,o,f,mn,mx,st,opt:undefined};BALR.push(e);BALM[id]=e;BALD[id]=o[f];BALO['qry|'+sub+'|'+lab]=id}}}
