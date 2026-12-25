//# bosses/quill.js — Dr. Quill's fight in the main laboratory of Day Zero (map 28), the raid's last boss: her three bars, what she does when, how she gets about, her needles (they fly, they stick, they hum, they come back), the cold tanks and the frost, the supplies, how she is drawn (Dec 25, 2026)
//# Her moves one by one: quill-moves.js (QLLM); what is said, her arrival, the changes, the end, the screen: quill-scene.js; her figure: quill-draw.js, quill-figure.js; sounds and tunes: quill-show.js; numbers: QLLE in quill-numbers.js
// ---------- The idea: what is in her does not let her stop; only cold makes it quiet. Everything she does that goes in a straight line goes on until something stops it: a wall, or a cold tank ----------
// QLL = null, or the fight: {ph: 'come' her arrival | 'fight' | 'turn' a change of size | 'again' after a lost life | 'wait' until they are back | 'end', t seconds in it, tm seconds since it began, bar 1-3, z: she, N needles in the air, S needles that are stuck,
//   K the four tanks {x, y, id, st: 0 whole 1 cracked 2 burst 3 torn off}, F frost on the floor, C lines of the surgeon's light, J the nozzles, G marks (what comes down there), th how far the thickets have grown, last: she does not stop any more}
// She (in zs, type 15, qll 1): z.gx, z.gy where she stands, z.f her size 1 2 3, z.ball rolled up, z.A = {k: her move, s: its step, t, …} or null, z.frz seconds she is still frozen, z.open 1: she only stands there
var QLL=null;
const QLA={x0:2600,y0:3030,x1:3838,y1:4000},QLK=[[2790,3200],[3650,3200],[2790,3830],[3650,3830]],QLBE=[[3010,3420],[3430,3420],[3010,3660],[3430,3660]],QLDK=[3055,3083,3205,3127],QLCO=[[2700,3330,Math.PI,'cons1'],[3738,3330,0,'cons2'],[3219,3912,Math.PI/2,'cons3']];
const qllSaid=new Set(),qllErr=(k,e)=>{if(!qllSaid.has(k)){qllSaid.add(k);try{console.warn('quill: '+k,e&&(e.stack||e.message)||e)}catch(x){}}};
const qllFeet=p=>[p.x,p.y+16],qllUp=()=>PL.filter(alive),qllPick=L=>L[Math.random()*L.length|0],qllE_=u=>{u=cl(u,0,1);return u*u*(3-2*u)};
// how long a warning is: a little shorter with every bar, longer for whoever walks slower than Dave
const qllFoot=p=>115*(p&&p.sp||1.15),qllSlow=p=>cl(QLLE.fT/qllFoot(p),1,1.65),qllDw=()=>[QLLE.w0,1,QLLE.w2][DIF()]||1,qllPc=()=>[QLLE.p0,1,QLLE.p2][DIF()]||1,qllWarn=(k,Q)=>QLLE[k]*Math.pow(QLLE.wk,(QLL&&QLL.bar||1)-1)*(Q?qllSlow(Q):1)*qllDw();
const qllSlowest=()=>Math.max(1,...qllUp().map(qllSlow));
// ================= the room =================
// where the middle of her may be, by her size (the ball bounces off exactly these four lines)
function qllLim(z){const t=QLL?QLL.th:0;return z.f>=3?[QLA.x0+Math.max(58,t)+58,QLA.y0+Math.max(66,t)+70,QLA.x1-Math.max(58,t)-58,QLA.y1-Math.max(58,t)-44]:z.ball?[2694,3166,3744,3912]:z.f==2?[2676,3158,3762,3920]:[2654,3146,3784,3934]}
const qllIn=(x,y,m=0)=>{const t=Math.max(QLL?QLL.th:0,34)+m;return[cl(x,QLA.x0+t,QLA.x1-t),cl(y,QLA.y0+Math.max(t,60+m),QLA.y1-t)]};
const qllPiece=id=>{const S_=wrkS();return S_&&S_.T.find(t=>t.o&&t.o.id===id)||null};
// what she walks round: [x0, y0, x1, y1], r wider on every side
function qllObs(z,r){const L=[];for(const k of QLL.K)if(k.st<2)L.push([k.x-40-r,k.y-30-r,k.x+40+r,k.y+30+r]);if(z.f<3)L.push([QLDK[0]-r,QLDK[1]-r,QLDK[2]+r,QLDK[3]+r]);if(z.f==1&&!z.ball)for(const b of QLL.B)if(b.t&&!b.t.gone)L.push([b.x-100-r,b.y-23-r,b.x+100+r,b.y+23+r]);return L}
// where the straight way from a to b goes into a box: 0 … 1, or null
function qllCut(ax,ay,bx,by,q){let t0=0,t1=1;for(let i=0;i<2;i++){const o=i?ay:ax,d=(i?by:bx)-o,lo=q[i],hi=q[i+2];if(Math.abs(d)<1e-6){if(o<=lo||o>=hi)return null;continue}let a=(lo-o)/d,b=(hi-o)/d;if(a>b){const c=a;a=b;b=c}if(a>t0)t0=a;if(b<t1)t1=b;if(t0>=t1)return null}return t0}
const qllInBox=(x,y,q)=>x>q[0]&&x<q[2]&&y>q[1]&&y<q[3];
const qllOutBox=(x,y,q)=>{const d=[x-q[0],q[2]-x,y-q[1],q[3]-y],i=d.indexOf(Math.min(...d));return i==0?[q[0]-1,y]:i==1?[q[2]+1,y]:i==2?[x,q[1]-1]:[x,q[3]+1]};
// not into the corner behind a cold tank: no shot reaches her there
const qllOpen=(x,y)=>{for(const k of QLL.K){if(k.st>1)continue;const i=k.x<3219?-1:1,j=k.y<3515?-1:1;if(i*(x-k.x)>-46&&j*(y-k.y)>-38){const a=k.x-i*66,b=k.y-j*58;Math.abs(a-x)<Math.abs(b-y)?x=a:y=b}}return[x,y]};
// the next point on her way to x, y round whatever stands there (at most two corners)
function qllWay(z,x,y,r){const L=qllObs(z,r),B=qllLim(z),A=[z.gx,z.gy];for(let n=0;n<3;n++)for(const q of L)if(qllInBox(x,y,q))[x,y]=qllOutBox(x,y,q);x=cl(x,B[0],B[2]);y=cl(y,B[1],B[3]);for(const q of L)if(qllInBox(A[0],A[1],q))return qllOutBox(A[0],A[1],q);
 const free=(a,b,c,d)=>!L.some(q=>qllCut(a,b,c,d,q)!=null);if(free(A[0],A[1],x,y))return[x,y];const C=[];for(const q of L)for(const[u,v]of[[q[0]-2,q[1]-2],[q[2]+2,q[1]-2],[q[0]-2,q[3]+2],[q[2]+2,q[3]+2]])if(u>=B[0]&&u<=B[2]&&v>=B[1]&&v<=B[3]&&!L.some(e=>qllInBox(u,v,e)))C.push([u,v]);
 let b=null,bd=1e9;const see=C.filter(c=>free(A[0],A[1],c[0],c[1]));for(const c of see){const d=Math.hypot(c[0]-A[0],c[1]-A[1]);if(free(c[0],c[1],x,y)){const e=d+Math.hypot(x-c[0],y-c[1]);if(e<bd){bd=e;b=c}}else for(const f of C){if(!free(c[0],c[1],f[0],f[1])||!free(f[0],f[1],x,y))continue;const e=d+Math.hypot(f[0]-c[0],f[1]-c[1])+Math.hypot(x-f[0],y-f[1]);if(e<bd){bd=e;b=c}}}return b||[x,y]}
// towards x, y at v px a second (round the furniture, slower on frost). → how far it still is
function qllGo(z,x,y,v,dt){const E=QLL;[x,y]=qllOpen(x,y);if((z.wyT=(z.wyT||0)-dt)<=0||!z.wy||Math.hypot(z.wy[0]-z.gx,z.wy[1]-z.gy)<4){z.wyT=.14;z.wy=qllWay(z,x,y,z.f==1?12:z.f==2?24:56)}const w=z.wy,dx=w[0]-z.gx,dy=w[1]-z.gy,d=Math.hypot(dx,dy),q=v*qllChill(z)*qllPc(),l=Math.min(d,q*dt);if(d>.01){z.gx+=dx/d*l;z.gy+=dy/d*l;z.ma=Math.atan2(dy,dx)}z.spd=l/Math.max(dt,.001);{const w=z.wk||0,s=z.f==1?31:54;z.wk=w+l;if(z.f<3&&Math.floor(z.wk/s)>Math.floor(w/s))sfx(z.f==1?'qlheel':'qlstep',z.x,z.y,z.f==1?.42:.3,.09)}const B=qllLim(z);z.gx=cl(z.gx,B[0],B[2]);z.gy=cl(z.gy,B[1],B[3]);if(z.f==2)qllBreak(z.gx,z.gy,20,z.ma);void E;return Math.hypot(x-z.gx,y-z.gy)}
const qllTrn=(a,b,k)=>{const d=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+cl(d,-k,k)};
// benches in her way go to pieces
function qllBreak(x,y,r,a){let n=0;for(const b of QLL.B){if(!b.t||b.t.gone||!qllInBox(x,y,[b.x-100-r,b.y-23-r,b.x+100+r,b.y+23+r]))continue;n++;shk=Math.max(shk,.3);wrkSmash(b.t,a,300,{cb:0});sfx('encShatter',b.x,b.y,.9);wrkBits(16,b.x-90,b.y-16,b.x+90,b.y+16,44,a,300,WRKMT.glass.C,'shard');if(Math.random()<.5)qllBox(b.x+rnd(-60,60),b.y+rnd(20,34),'am')}return n}
// ================= damage to the players =================
function qllHurt(p,dm,a){if(!alive(p)||p.inv>0||!(dm>0))return 0;hitP(p,Math.round(dm*Math.pow(Math.max(1,(p.mx||5)/5),QLLE.mxK)*2)/2,a);if(QLL)QLL.hits=(QLL.hits||0)+1;return 1}
// everybody whose feet are within r of x, y
function qllHit(x,y,r,dm,o={}){let n=0;for(const p of PL){if(!alive(p)||o.not&&o.not.has(p))continue;const f=qllFeet(p),d=Math.hypot(f[0]-x,(f[1]-y)*(o.ky||1.15));if(d>=r)continue;if(o.not)o.not.add(p);const a=o.a==null?Math.atan2(f[1]-y,f[0]-x):o.a;if(p.inv<=0)n+=qllHurt(p,dm,null);if(o.push)geoPush(p,a,o.push)}
 if(o.dead!==0)for(const q of zs.slice())if(!q.qll&&q.hp>0&&!(q.ri>0)&&Math.hypot(q.x-x,(q.y+14-y)*1.15)<r){const P0=P;P=PL[0];q.npay=1;hurt(q,30,(q.x-x)*5,(q.y-y)*5);P=P0}return n}
// how fast each player goes, for whoever throws at where he will be
function qllVel(dt){for(const p of PL){const v=p.qlv||(p.qlv=[0,0]),k=Math.min(1,dt*6);if(p.qlx!=null){v[0]+=((p.x-p.qlx)/Math.max(dt,.004)-v[0])*k;v[1]+=((p.y-p.qly)/Math.max(dt,.004)-v[1])*k;if(Math.hypot(v[0],v[1])>400)v[0]=v[1]=0}p.qlx=p.x;p.qly=p.y}}
const qllLead=(Q,s,k=.7)=>{const f=qllFeet(Q),v=Q.qlv||[0,0];return qllIn(f[0]+v[0]*s*k,f[1]+v[1]*s*k,10)};
// ================= she =================
const QLMID=[0,20,31,42];   // from her feet up to the middle of her picture
function qllAt_(z){z.wf=[z.ball?30:QLMID[z.f],z.ball?70:[0,46,74,104][z.f]];z.x=z.gx;z.y=z.gy-(z.ball?30:QLMID[z.f])-(z.h||0)*.6;z.hr=z.ball?36:[0,QLLE.r1,QLLE.r2,QLLE.r3][z.f];return z}
function qllMake(x,y,f){const z={x,y,gx:x,gy:y,h:0,f:f||1,t:15,ci:7,qll:1,hp:1,k:0,kx:0,ky:0,spm:1,ph:2,h2:1,bn:'DR. QUILL',fa:Math.PI/2,cd:1,ab:1,tr:[],q:0,gp:1,scn:1,frz:0,fr:0,wh:0,op:0,ra:0,dn:1,hot:0,sz:1,k0:(S.df?QLLE.hH:1)*BMP(),M:[[1,0,0],[0,1,0],[0,0,1]],pose:null,seed:Math.random()*9};z.cold=(k,p)=>qllCold(z,k,p);qllBar(z,f||1);qllAt_(z);zs.push(z);return z}
function qllBar(z,b,lost=0){z.mh=z.h2=QLLE.hp*QLLB_('h',b)*z.k0;z.hp=z.mh*Math.max(.5,1-QLLE.lK*lost);z.bar=b}
// how fast she is: frost on the floor, the breath of Cold Case
const qllFrost=(x,y)=>(QLL&&QLL.F.some(f=>Math.hypot(f.x-x,(f.y-y)*1.2)<f.r))||typeof arsFrostAt=='function'&&!!arsFrostAt(x,y),qllChill=z=>(qllFrost(z.gx,z.gy)?QLLE.frV:1)*(1-(1-QLLE.cdV)*cl((z.cold_||0)/Math.max(.1,QLLE.cdT),0,1));
// the gun Cold Case breathes on her (weapons/secret*.js calls z.cold): it adds up
function qllCold(z,k){const E=QLL;if(!E||E.ph!='fight'||z.frz>0||z.iv>0||z.cdC>0)return;z.cold_=(z.cold_||0)+k;z.cT=1.2;if(z.cold_>=QLLE.cdT){z.cold_=0;z.cdC=QLLE.cdC;qllFreeze(z,QLLE.cdF,{gun:1})}}
// she stands still at last
function qllFreeze(z,s,o={}){const E=QLL;if(!E||E.ph!='fight')return;z.A=null;z.open=0;z.frz=s;z.frT=0;z.fS=s;z.cold_=0;z.ra=0;z.hot=0;z.froz=(z.froz||0)+1;E.frozen=(E.frozen||0)+1;E.C=[];E.J=null;if(E.auto){qllConsOff(E.auto);E.auto=null}if(E.hold)qllDropTank(E);sfx('qlfreeze',z.x,z.y,1);shk=Math.max(shk,.4);qllBits(z.gx,z.gy,z.f==3?40:20,z.f*22,'ice');if(E.last){z.frz=99;z.fS=99}qllMus(E,'qllq');qllSay(z,z.froz<2||E.last?QLLN.cold1:qllPick(QLLN.cold),2.6);if(!o.gun)for(const p of qllUp().filter((p,i,L)=>!L.slice(0,i).some(q=>Math.hypot(q.x-p.x,q.y-p.y)<190)))FT.push({x:p.x,y:p.y-46,t:'SHE IS FROZEN. NOW!',c:'#bfeaff',l:1.8})}
function qllFrozen(z,dt){const E=QLL;z.frT+=dt;z.frz-=dt;z.fr=Math.min(1,z.fr+dt*4.5);if(E.last){if(z.frT>7)qllBeaten(z);return}
 if(z.frz<1.15&&!z.bk){z.bk=1;qllSay(z,QLLN.back,1.5);sfx('qlcrack',z.x,z.y,1);qllMus(E,qllTune(E))}if(z.frz<1.15){z.fr=Math.max(.25,z.fr-dt*5.6);if(Math.random()<dt*26)qllBits(z.gx+rnd(-20,20)*z.f,z.gy-rnd(0,30)*z.f,2,16,'ice')}
 if(z.frz<=0){z.frz=0;z.bk=0;z.fr=0;z.gp=.55;sfx('qlburst',z.x,z.y,1);shk=Math.max(shk,.35);qllBits(z.gx,z.gy-10,z.f==3?46:24,z.f*24,'ice');rg.push({x:z.gx,y:z.gy,l:.4,m:.4,r:60*z.f,c:'#bfe6ff'})}}
// ================= the cold tanks =================
const qllLeft_=()=>QLL?QLL.K.filter(k=>k.st<2).length:0;
// what she runs into: the tank it is, or null
function qllTankAt(x,y,r){for(const k of QLL.K)if(k.st<2&&qllInBox(x,y,[k.x-40-r,k.y-30-r,k.x+40+r,k.y+30+r]))return k;return null}
function qllTankSet(k,st){k.st=st;const t=qllPiece(k.id);if(!t)return;try{if(st==3){if(!t.gone)wrkOff(t)}else if(t.gone&&st<2)qllPutBack(t,0);else if(!t.gone)wrkSwap(t,[0,.4,.7][st])}catch(e){qllErr('tank',e)}}
// a piece that was taken away or smashed stands in its place again (after a lost life)
function qllPutBack(t,vr){const V=HS.PV;t.gone=0;t.o.vr=vr;for(const q of t.pp){let i=V.PP.findIndex(e=>e.y2>q.y2);if(i<0)i=V.PP.length;V.PP.splice(i,0,q)}wrkAdd(t.w);wrkSwap(t,vr);HS.WRK.gone--}
// it bursts: glass, frost over the floor, everything near turns white. → 1 when it did (the last one only cracks until the very end)
function qllTankHit(k,z){const E=QLL;if(qllLeft_()<=1&&!E.last){sfx('qltank',k.x,k.y,1);shk=Math.max(shk,.45);if(k.st==0)qllTankSet(k,1);qllBits(k.x,k.y,14,26,'ice');FT.push({x:k.x,y:k.y-120,t:'THE LAST ONE HOLDS',c:'#9ad8ff',l:1.8});return 0}
 qllTankSet(k,2);qllColdBurst(k.x,k.y,QLLE.fzR);E.burst=(E.burst||0)+1;void z;return 1}
function qllColdBurst(x,y,r){const E=QLL;sfx('qlburst',x,y,1);sfx('encShatter',x,y,1);sfx('qltank',x,y,.8);shk=Math.max(shk,.7);E.fl=Math.max(E.fl||0,.5);E.flc='#dff4ff';wrkBits(40,x-34,y-24,x+34,y+16,130,null,340,['#dff4ff','#a9d8f0','#ffffff','#7fb6d6'],'shard');qllBits(x,y,LMX?26:60,r*.7,'ice');for(let i=0;i<(LMX?6:14);i++)wrkDust(x,y,1,r*.8,'#e4f4fc',30,70);rg.push({x,y,l:.6,m:.6,r:r*1.3,c:'#bfe6ff'});E.F.push({x,y,r:r*.92,t:0,T:QLLE.frT,sd:Math.random()*1e4|0});
 for(const s of E.S)if(Math.hypot(s.x-x,s.y-y)<r*1.15)qllNeedleBreak(s);E.S=E.S.filter(s=>!s.dn);for(const q of zs)if(!q.qll&&q.hp>0&&Math.hypot(q.x-x,q.y-y)<r){q.npay=1;hurt(q,40,0,0)}}
// ================= needles =================
// in the air: {x, y, a, v, l how far it still goes, w seconds until it starts, k: 'q' a quill, 's' a syringe, 'b' on its way back to her}
function qllShoot(x,y,a,v,l,k,o){const E=QLL;if(E.N.length>=260)return null;const n=Object.assign({x,y,a,c:Math.cos(a),s:Math.sin(a),v,l,k:k||'q',w:0,t:0,hu:0},o||{});E.N.push(n);return n}
function qllStick(x,y,a,k,hu,wl){const E=QLL;if(E.S.length>=QLLE.ndM){const s=E.S.shift();qllNeedleBreak(s,1)}E.S.push({x,y,a,k,t:0,hu,wl:wl||0,sd:Math.random()*6.283,ln:.8+Math.random()*.35})}
function qllNeedleBreak(s,q){s.dn=1;if(!q)sfx('qltick',s.x,s.y,.5,.03);for(let i=0;i<4;i++)pt.push({x:s.x+rnd(-4,4),y:s.y-rnd(2,20),vx:rnd(-90,90),vy:rnd(-110,20),l:.32,c:i%2?'#f4eee2':'#2a1f34'})}
function qllNeedles(E,dt){const C=QLLE,z=E.z;
 for(const n of E.N){if(n.w>0){n.w-=dt;continue}n.t+=dt;let d=Math.min(n.l,n.v*dt);const ox=n.x,oy=n.y;n.x+=n.c*d;n.y+=n.s*d;n.l-=d;
  for(const p of PL){if(!alive(p)||p.inv>0)continue;const f=qllFeet(p);if(svSegD(f[0],f[1]-3,ox,oy,n.x,n.y)<(n.k=='s'?C.syR:C.ndR)+8){if(qllHurt(p,n.k=='s'?C.syD:C.ndD,n.a)){n.dn=1;sfx('qlprick',p.x,p.y,.8);qllNeedleBreak(n,1)}break}}
  if(n.dn)continue;for(const q of zs)if(!q.qll&&q.hp>0&&!(q.ri>0)&&svSegD(q.x,q.y+8,ox,oy,n.x,n.y)<13){const P0=P;P=PL[0];q.npay=1;hurt(q,8,n.c*200,n.s*200);P=P0;n.dn=1;break}if(n.dn)continue;
  if(n.k=='b'){if(z&&Math.hypot(z.gx-n.x,z.gy-n.y)<(z.f==3?46:26)||n.l<=0){n.dn=1;if(z&&n.l>0||z&&Math.hypot(z.gx-n.x,z.gy-n.y)<90){z.dn=Math.min(1,z.dn+.012);if(Math.random()<.3)sfx('qltick',n.x,n.y,.4,.03)}else qllNeedleBreak(n)}continue}
  const k=qllTankAt(n.x,n.y-0,0);if(k){n.dn=1;if(Math.random()<.4)sfx('qltick',n.x,n.y,.5,.04);qllNeedleBreak(n,1);continue}
  // a wall, the thicket, or it has flown far enough: it sticks
  const t=Math.max(E.th-16,14),wl=n.x<QLA.x0+t?1:n.x>QLA.x1-t?2:n.y<QLA.y0+t?3:n.y>QLA.y1-t?4:0;if(wl||n.l<=0){n.dn=1;if(E.th>30&&wl)continue;if(Math.random()<.35)sfx('qlstick',n.x,n.y,.45,.03);if(qllFrost(n.x,n.y)){qllNeedleBreak(n,1);continue}qllStick(cl(n.x,QLA.x0+3,QLA.x1-3),cl(n.y,QLA.y0+6,QLA.y1-3),n.a,n.k,n.k=='s'?-1:n.hu,wl)}}
 E.N=E.N.filter(n=>!n.dn);
 for(const s of E.S){s.t+=dt;if(s.k=='s'&&s.t>4){s.dn=1;continue}if(qllFrost(s.x,s.y)&&Math.random()<dt*4){qllNeedleBreak(s);continue}if(!s.wl&&s.t>.12)for(const p of PL){if(!alive(p))continue;const f=qllFeet(p);if(Math.hypot(f[0]-s.x,(f[1]-s.y)*1.2)<C.stR+6&&p.inv<=0){if(s.k=='q'){qllHurt(p,C.stD,null);sfx('qlprick',p.x,p.y,.7)}qllNeedleBreak(s);break}}if(E.th>s.x-QLA.x0||E.th>QLA.x1-s.x||E.th>s.y-QLA.y0||E.th>QLA.y1-s.y)s.dn=1}
 // a bullet breaks the ones it meets
 if(E.S.length)for(const b of bs){if(b.qln>2)continue;for(const s of E.S)if(!s.dn&&Math.abs(s.x-b.x)<16&&Math.abs(s.y-10-b.y)<20&&svSegD(s.x,s.y-10,b.px==null?b.x-b.vx*dt:b.px,b.py==null?b.y-b.vy*dt:b.py,b.x,b.y)<8){qllNeedleBreak(s);b.qln=(b.qln||0)+1;break}}
 E.S=E.S.filter(s=>!s.dn);
 // they hum: they will all go back to where she stood when it began. She is part of it: QLLM.call
 if(E.hum){const H_=E.hum;H_.t+=dt;if(H_.t>=H_.T){for(const s of E.S)if(s.hm){s.dn=1;const a=Math.atan2(H_.y-s.y,H_.x-s.x);qllShoot(s.x,s.y,a,C.hmV,Math.hypot(H_.x-s.x,H_.y-s.y)+10,'b')}E.S=E.S.filter(s=>!s.dn);E.hum=null;sfx('qlwhoosh',H_.x,H_.y,1)}}}
function qllBits(x,y,n,r,k){const C=k=='ice'?['#dff4ff','#a9d8f0','#ffffff']:k=='quill'?['#f4eee2','#2a1f34','#c9bdb8']:['#d784ff','#ab3fe6','#f8dcff'];if(LMX)n=Math.ceil(n*.5);for(let i=0;i<n;i++){const a=Math.random()*6.283,d=Math.random()*r,v=40+Math.random()*170;pt.push({x:x+Math.cos(a)*d,y:y-Math.random()*r*.8+Math.sin(a)*d*.6,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6-70*Math.random(),l:.3+Math.random()*.45,c:C[i%C.length]})}}
// ================= what the laboratory does: the light, the nozzles, marks where something comes down =================
function qllHaz(E,dt){const C=QLLE;
 for(const c of E.C){c.t+=dt;if(c.t<c.T)continue;const u=cl((c.t-c.T)/C.ltV,0,1),v=c.t-c.T-C.ltV;if(!c.go){c.go=1;sfx('qlzap',c.x0,c.y0,.7,.05)}const x=c.x0+(c.x1-c.x0)*u,y=c.y0+(c.y1-c.y0)*u;if(v<C.ltT)for(const p of PL){if(!alive(p)||p.inv>0)continue;const f=qllFeet(p);if(svSegD(f[0],f[1]-2,c.x0,c.y0,x,y)<C.ltR+7)qllHurt(p,C.ltD,null)}else if(!c.dn){c.dn=1}c.z=v;if(u<1&&Math.random()<.8)pt.push({x,y,vx:rnd(-70,70),vy:-rnd(20,120),l:.3,c:'#fff0c0'})}
 for(const c of E.C)if(c.dn&&!c.sc){c.sc=1;const q=c;wrkGround(g=>{g.strokeStyle='rgba(40,26,24,.34)';g.lineWidth=2.4;g.lineCap='round';g.beginPath();g.moveTo(q.x0,q.y0);g.lineTo(q.x1,q.y1);g.stroke()})}E.C=E.C.filter(c=>!(c.z>C.ltT+.25));
 const J=E.J;if(J){J.t+=dt;if(J.t>=J.T&&!J.on){J.on=1;J.z=0;J.hit=new Set();sfx('qlsteam',null,null,.9)}if(J.on){J.z+=dt;if(J.z<C.nzT){for(const p of PL){if(!alive(p)||p.inv>0||J.hit.has(p))continue;const f=qllFeet(p);if(qllNozAt(J.p,f[0],f[1])){J.hit.add(p);qllHurt(p,C.nzD,null)}}for(const q of zs)if(!q.qll&&q.hp>0&&!J.hit.has(q)&&qllNozAt(J.p,q.x,q.y+14)){J.hit.add(q);q.npay=1;hurt(q,6,0,-80)}}else if(J.z>C.nzT+.2)E.J=null}}
 // (left running by itself: she has gone on to something else)
 if(E.auto&&!E.J){const a=E.auto;if(a.n>=a.N||E.bar>1){qllConsOff(a);E.auto=null}else{qllNozBeat(E,a.n,a.p,C.nzS);a.n++}}
 for(const g of E.G){g.t+=dt;if(!g.on&&g.t>=g.T){g.on=1;g.z=0;if(g.f)try{g.f(g)}catch(e){qllErr('mark',e)}}if(g.on)g.z+=dt}E.G=E.G.filter(g=>!g.on||g.z<(g.Z||.25));
 for(const f of E.F)f.t+=dt;E.F=E.F.filter(f=>f.t<f.T);
 // the thickets: they grow towards how far they are to be, and prick whoever comes too near
 if(E.th<E.thT){E.th=Math.min(E.thT,E.th+C.thV*dt);if(Math.random()<dt*9)sfx('qlgrow',null,null,.35,.1)}else if(E.th>E.thT)E.th=Math.max(E.thT,E.th-C.thV*5*dt);
 if(E.th>20)for(const p of PL){if(!alive(p))continue;const f=qllFeet(p),t=E.th-3,dx=f[0]<QLA.x0+t?1:f[0]>QLA.x1-t?-1:0,dy=f[1]<QLA.y0+t?1:f[1]>QLA.y1-t?-1:0;if(!dx&&!dy)continue;const k=Math.max(dx>0?QLA.x0+t-f[0]:dx<0?f[0]-QLA.x1+t:0,dy>0?QLA.y0+t-f[1]:dy<0?f[1]-QLA.y1+t:0);geoPush(p,Math.atan2(dy,dx),Math.min(18,k+4));if(C.thD>0&&E.ph=='fight'&&!(E.th<E.thT&&k<10))qllHurt(p,C.thD,null)}}
// which nozzles blow: 0 even rows, 1 odd rows, 2 even columns, 3 odd columns
const qllNoz=()=>typeof DZRNOZ!='undefined'?DZRNOZ:{x0:2690,y0:3180,dx:88,dy:110,nx:13,ny:7};
function qllNozAt(p,x,y){const N=qllNoz(),R=QLLE.nzR+4;if(x<N.x0-34||x>N.x0+(N.nx-1)*N.dx+34||y<N.y0-30||y>N.y0+(N.ny-1)*N.dy+30)return 0;const u=p<2?(y-N.y0)/N.dy:(x-N.x0)/N.dx,j=Math.round(u);return(j&1)==(p&1)&&Math.abs(u-j)*(p<2?N.dy:N.dx)<R?1:0}
// ================= help =================
function qllBox(x,y,k){const e=qllIn(x,y,16),T=[];if(k=='am')for(const p of PL)if(alive(p))for(const i of p.own||[]){if(amSt(p,i))continue;const t=AMT[i];if(t)T.push(t,...((p.am[t]||0)<AMI[t].max*.3?[t,t]:[]))}if(k=='am'&&!T.length)return;DR.push({x:e[0],y:e[1],k,a:T[Math.random()*T.length|0],l:18,ph:Math.random()*6});sfx('coin',e[0],e[1],.4)}
function qllGive(am,hp){for(let i=0;i<am+hp;i++){const L=qllUp(),p=L[i%Math.max(1,L.length)];if(!p)return;for(let n=0;n<24;n++){const a=Math.random()*6.283,r=70+Math.random()*110,q=qllIn(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r,24);if(!svOK(q[0],q[1])&&n<23)continue;qllBox(q[0],q[1],i<am?'am':'hp');break}}}
function qllSupply(E,dt){const C=QLLE;E.am=(E.am||0)+dt;E.hpT=(E.hpT||0)+dt;const n=DR.filter(d=>d.k=='am').length,low=qllUp().some(p=>(p.own||[]).some(i=>!amSt(p,i)&&AMT[i]&&(p.am[AMT[i]]||0)<AMI[AMT[i]].max*.35));if(E.am>C.amT&&low&&n<2){E.am=0;qllGive(1,0)}if(E.hpT>C.hT&&qllUp().some(p=>p.hp<=Math.max(1,p.mx*.35))&&!DR.some(d=>d.k=='hp')){E.hpT=0;qllGive(0,1)}}
// ================= her mind =================
// what comes after what in the three bars; what cannot work now is passed over; a new thing is shown alone the first time
const QLSEQ=[null,['syr','noz','syr','lunge','light','pat','lunge','syr','noz','lunge','light'],['ring','roll','fan','call','roll','fan','ring','roll','call','fan'],['slam','crawl','sweep','throw','slam','ring','crawl','call','rain','slam','crawl','sweep']];
function qllCan(z,k,Q){const E=QLL;if(E.auto&&(k=='noz'||k=='light'))return false;if(k=='call')return E.S.filter(s=>s.k=='q').length>9;if(k=='pat')return E.paC<=0&&zs.filter(q=>!q.qll&&q.hp>0).length<QLLE.paM&&!!qllCell(E);if(k=='throw')return qllLeft_()>1;if(k=='ring')return E.S.length<QLLE.ndM*.6;return true}
function qllNext(z,Q,b){const L=QLSEQ[b];if(QLL.last&&QLL.lastN++%3!=1)return 'crawl';for(let i=0;i<L.length;i++){const k=L[(z.q+i)%L.length];if(!qllCan(z,k,Q))continue;z.q=(z.q+i+1)%L.length;return k}return b==1?'syr':b==2?'roll':'slam'}
function qllDo(z,k,Q,o){z.A=Object.assign({k,s:0,t:0,n:0},o||{});z.pose=null;z.open=0;QLL.done=(QLL.done||0)+1;if(QLL.log)QLL.log.push(k)}
const qllStep=(A,s)=>{A.s=s;A.t=0};
function qllGap(z){z.A=null;z.open=0;z.pose=null;z.ball=0;z.gp=QLLB_('g',QLL?QLL.bar:1)*(.85+Math.random()*.3)/qllPc();if(QLL&&QLL.last)z.gp*=.6}
// between two moves she keeps moving: the doctor walks round at some distance, the quills prowl, the big one crawls after you
function qllStalk(z,Q,dt,b){const f=qllFeet(Q),d=Math.hypot(z.gx-f[0],z.gy-f[1]),a0=Math.atan2(z.gy-f[1],z.gx-f[0]);if(z.sd==null||(z.sdT=(z.sdT||0)-dt)<=0){z.sd=Math.random()<.5?-1:1;z.sdT=1.3+Math.random()*2}const R=z.f==1?230:z.f==2?215:190,a=a0+z.sd*(d>R*1.8?.1:.6),v=QLLB_('v',b);qllGo(z,f[0]+Math.cos(a)*R,f[1]+Math.sin(a)*R*.85,d>R*1.9?v*1.5:v*(z.f==1?.72:1),dt);const am=Math.atan2(f[1]-z.gy,f[0]-z.gx);z.fa=z.f==1&&z.spd>60?qllTrn(z.fa,z.ma,dt*12):qllTrn(z.fa,am,dt*(z.f==3?2.4:6))}
// ================= every frame =================
function qllUpdZ(z,Q,dt){const E=QLL;z.kx=z.ky=0;z.wh=Math.max(0,(z.wh||0)-dt*7);z.spd=0;if(z.cdC>0)z.cdC-=dt;if(z.cT>0)z.cT-=dt;else if(z.cold_>0)z.cold_=Math.max(0,z.cold_-dt*.5);if(!E){qllAt_(z);return}
 z.op+=cl((z.opT||0)-z.op,-dt*3.2,dt*4.2);z.dn=Math.min(1,z.dn+dt*.05);if(!(z.frz>0)&&z.fr>0&&E.ph!='end')z.fr=Math.max(0,z.fr-dt*2);if(!(z.frz>0))z.fr=Math.max(z.fr,cl((z.cold_||0)/Math.max(.1,QLLE.cdT),0,1)*.6);
 if(E.ph!='fight'){qllAt_(z);return}const b=E.bar;E.paC=(E.paC||0)-dt;z.fzL=Math.max(0,(z.fzL||0)-dt);
 if(z.frz>0){qllFrozen(z,dt);qllAt_(z);return}
 if(E.last&&z.hp<z.mh*QLLE.lsH)z.hp=Math.min(z.mh*QLLE.lsH,z.hp+z.mh*(QLLE.lsH-QLLE.lsK)/QLLE.lsT*dt);
 if(b==3){const u=z.hp/z.mh;E.thT=u>.66?QLLE.th1:u>.33?QLLE.th2:QLLE.th3}
 // who touches her quills gets pricked
 if(z.f>1&&!z.ball)for(const p of PL){if(!alive(p)||p.inv>0)continue;const f=qllFeet(p),r=z.f==3?48:24;if(Math.hypot(f[0]-z.gx,(f[1]-z.gy)*1.2)<r+8){const a=Math.atan2(f[1]-z.gy,f[0]-z.gx);qllHurt(p,1,null);geoPush(p,a,34)}}
 const A=z.A;if(A){A.t+=dt;const F=QLLM[A.k];try{F?F(z,A,dt,Q,b):qllGap(z)}catch(e){qllErr('move '+A.k,e);qllGap(z)}qllAt_(z);return}
 z.opT=0;z.ra=0;z.hot=0;qllStalk(z,Q,dt,b);z.gp-=dt;if(z.gp<=0){const k=E.nx&&QLLM[E.nx]?E.nx:qllNext(z,Q,b);E.nx=null;qllDo(z,k,Q)}qllAt_(z)}
// ================= hooks =================
// damage: more in the cold and while she is open; at the very end only the cold ends it
{const h0=hurt;hurt=function(z,d,kx,ky){if(z&&z.qll&&z.hp>0){const E=QLL,C=QLLE;if(!E||E.ph!='fight'||z.iv>0)return qllDeny(z);if(z.frz>0)d*=C.cx*(E.last?1.7:1);else if(z.ball)return qllDeny(z);else if(z.open)d*=C.ox;if(E.bar==3&&!(z.frz>0&&E.last)){const fl=z.mh*C.lsK;if(z.hp-d<fl){d=Math.max(0,z.hp-fl);if(!E.last)qllLast(z)}if(d<=0){z.wh=Math.max(z.wh,.3);return}}
  const hp=z.hp,r=h0.call(this,z,d,0,0);z.kx=z.ky=0;if(z.hp<hp){z.wh=.75;if(z.frz>0){if(Math.random()<.5)qllBits(z.x+rnd(-14,14)*z.f,z.y+rnd(-12,12)*z.f,3,8,'ice');if(Math.random()<.16)sfx('qltick',z.x,z.y,.6,.05);z.dn=Math.max(.25,z.dn-.004)}else if(z.f>1&&Math.random()<.12)qllBits(z.x,z.y-10,2,20*z.f,'quill')}return r}return h0.apply(this,arguments)}}
function qllDeny(z){if(Math.random()<.2)FT.push({x:z.x+rnd(-8,8),y:z.y-34,t:z.ball?'QUILLS':'NOT NOW',c:'#c9b0e0',l:.5});sfx('qltick',z.x,z.y,.35,.05)}
{const p0=svPh;svPh=function(z){if(!z.qll)return p0.apply(this,arguments);z.hp=1;if(QLL&&QLL.ph=='fight'&&!(z.iv>0))qllBarOut(z);return 1}}
{const u0=svUpd;svUpd=function(z,T,dt){if(!z.qll)return u0.apply(this,arguments);if(z.sl&&(z.sl.l-=dt)<=0)z.sl=null;z.iv=Math.max(0,(z.iv||0)-dt);try{qllUpdZ(z,P,dt)}catch(e){qllErr('she',e)}}}
{const d0=svDraw;svDraw=function(z){if(!z.qll)return d0.apply(this,arguments);try{if(!z.gone)qllDraw(X,z)}catch(e){qllErr('figure',e)}}}
// ================= her picture =================
const QLOX=330,QLOY=370;
function qllCanvas(z){let c=z.pc;if(c||typeof document=='undefined')return c;const B=QLLB;try{if(!B.im){const g=pvvMk(4,4,()=>{}).getContext('2d');B.im=g.createImageData(B.w,B.h);if(!B.im||!B.im.data||!B.im.data.buffer){B.im=null;return null}B.z=null}c=z.pc={c:pvvMk(B.w,B.h,()=>{}),b:null,t:-9,k:''};c.g=c.c.getContext('2d')}catch(e){B.im=null;return null}return c}
const qllPut_=(pc,r)=>{const g=pc.g;if(pc.b)g.clearRect(pc.b.x,pc.b.y,pc.b.w,pc.b.h);if(r.w>0)g.putImageData(QLLB.im,0,0,r.x,r.y,r.w,r.h);pc.b=r};
// the way she looks in the picture: the ground is seen from straight above there, she from pitch degrees
const qllYaw=(a,pitch,n)=>{const s=Math.sin(pitch*Math.PI/180);let y=pitch<20?a:Math.atan2(Math.sin(a)/Math.max(.55,s),Math.cos(a));if(n)y=Math.round(y/6.2832*n)/n*6.2832;return y};
function qllDraw(g,z){const pc=qllCanvas(z);qllShadow(g,z);if(!pc||!pc.g||!pc.g.putImageData)return;const E=QLL,tm=E?E.tm:performance.now()/1000,fps=QLLE.fps*(LMX?.66:1),key=(z.f)+'|'+(z.ball?1:0)+'|'+(z.wh>.35?1:0);if(tm-pc.t>=1/fps||tm<pc.t||key!==pc.k){pc.t=tm;pc.k=key;qllPut_(pc,qllPaint(z,tm))}
 const b=pc.b;if(!b||!b.w)return;const x=Math.round(z.gx),y=Math.round(z.gy-(z.h||0)*.6),sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 if(z.tr_&&z.tr_.length)for(const q of z.tr_){g.globalAlpha=q[2]*.3;g.drawImage(pc.c,b.x,b.y,b.w,b.h,Math.round(q[0])-QLOX+b.x,Math.round(q[1])-QLOY+b.y,b.w,b.h)}g.globalAlpha=z.al==null?1:z.al;
 if(z.f==3&&E&&E.arm&&E.arm.y<z.gy-8)qllArmDraw(g,z);g.drawImage(pc.c,b.x,b.y,b.w,b.h,x-QLOX+b.x,y-QLOY+b.y,b.w,b.h);g.globalAlpha=1;g.imageSmoothingEnabled=sm}
function qllShadow(g,z){const E=QLL;g.save();g.fillStyle='rgba(22,16,34,.34)';const el=(x,y,a,b)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()},k=(z.sz||1)*cl(1-(z.h||0)/260,.4,1);if(z.ball)el(z.gx,z.gy+4,40*k,20*k);else if(z.f==1){el(z.gx,z.gy+1,13*k,5.6*k);if(z.q1>0&&E&&E.ph!='end')qllOmen(g,z,E.tm)}else if(z.f==2){el(z.gx-Math.cos(z.fa)*4,z.gy,33*k,18*k)}else{el(z.gx,z.gy+2,66*k,42*k);for(const h of z.hd||[])if(h&&!(h.z>30))el(h.x,h.y+2,17,8)}void E;g.restore()}
// her shadow knows already: spines on it, more with every one that is out, and they move when nothing else does
function qllOmen(g,z,t){const n=9+Math.round(z.q1*14),R=16+z.q1*34;g.save();g.globalAlpha=.16+.22*z.q1+(z.tw_>0?.15:0);g.translate(z.gx,z.gy+1);g.beginPath();for(let i=0;i<=n*2;i++){const a=i/(n*2)*6.283+.2*Math.sin(t*.6),k=i%2?R*(.72+.28*Math.sin(t*2.3+i*1.7))*(.75+qllHs(i%(n*2),4)*.35):R*.34,x=Math.cos(a)*k,y=Math.sin(a)*k*.5;i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath();g.fill();g.restore()}
// what she looks like right now, put together out of her state
function qllPaint(z,t){const o={fr:z.fr,wh:z.wh>.35?.6:0},P_=z.pose||null;
 if(z.ball){qllStart(0,34,QLOX,QLOY,z.sz);qllBall({M:z.M,t,ra:z.ra,hot:z.hot,k:z.bk_==null?1:z.bk_,ql:.55+.45*z.dn});return qllEnd(o)}
 if(z.f==1){qllStart(qllYaw(z.fa,14,16),14,QLOX,QLOY,z.sz);const m=P_||(z.spd>70?{k:'run',u:z.wk/27}:z.spd>8?{k:'walk',u:z.wk/17}:{k:'stand',u:t*.45});const u=m.k=='run'||m.k=='walk'||m.k=='lunge'?Math.round((m.u%1)*12)/12:m.u;qllDocAt(m.k,u,Object.assign({mo:qllMouth(z,t),vi:z.vi},m.x));if(z.q1>0)qllFirst(z,t);return qllEnd(o)}
 if(z.f==2){qllStart(qllYaw(z.fa,28,32),28,QLOX,QLOY,z.sz);qllBeast(qllPoseB(z,t));return qllEnd(o)}
 qllStart(qllYaw(z.fa,42,40),42,QLOX,QLOY,z.sz);qllBig(qllPoseG(z,t));return qllEnd(o)}
const qllMouth=(z,t)=>z.sl&&z.sl.l>.35?(.35+.35*Math.sin(t*17))*(Math.sin(t*5.3)>-.6?1:0):0;
// the first ones: one through the shoulder of her coat, then along the shoulders and down her back
const QLF1=[[.4,6.6,24,.1,.75,.9,13],[-3.6,-4.4,25.4,-.6,-.45,.9,15],[-5,2.4,24.4,-1,.25,.7,17],[.2,-6.8,23.4,.05,-.85,.75,11],[-5.6,-1.4,21.6,-1,-.1,.35,17],[-2.6,6,25.2,-.45,.5,1,14],[-5.4,3.8,18.8,-1,.35,.1,15],[-5.4,-3.8,18.2,-1,-.4,.05,15],[-4,0,26.4,-.75,0,1,18]];
function qllFirst(z,t){const n=Math.ceil(z.q1*9),j=z.tw_>0?Math.sin(t*60)*.1:0;for(let i=0;i<Math.min(n,9);i++){const q=QLF1[i],k=cl(z.q1*9-i,0,1);qllN([q[0],q[1],q[2]],qllAdd([q[0],q[1],q[2]],qllNm([q[3]+j,q[4]+j,q[5]+.08*Math.sin(t*5+i)]),q[6]*k),1.15,QLM.quill,{g:90+i,hot:z.wh>.1?.7:0})}}
// the second size: prowling on her hands, or as the move says (z.pose: {k, u})
function qllPoseB(z,t){const p={op:z.op,ra:z.ra,dn:z.dn,hot:z.hot,t,mo:qllMouth(z,t),hy:cl((z.lk_||0)*57.3,-70,70)},m=z.pose,u=m?m.u||0:0,w=z.wk/46,mv=z.spd>8;if(z.frz>0)p.t=1;const q=(f,l,x,st,up)=>{const a=qllLimb(x,f,st,up,.56);return[a[0],l,Math.max(1.6,a[1]+2),a[2]]};
 if(m&&m.k=='curl'){const k=qllE_(u);Object.assign(p,{lean:10+k*62,pz:-k*12,hp:30*k,L:[22-k*12,16-k*6,6+k*10],R:[22-k*12,-16+k*6,6+k*10],FL:[-4+k*8,10,0],FR:[-4+k*8,-10,0]})}
 else if(m&&m.k=='rear'){const k=qllE_(u);Object.assign(p,{lean:-24*k,pz:3*k,hp:-4-10*k,L:[26-k*8,24+k*12,2+k*44],R:[26-k*8,-24-k*12,2+k*44],sp:.6,mo:Math.max(p.mo,.5*k)})}
 else if(m&&m.k=='turn'){const k=qllE_(u);Object.assign(p,{lean:14*k,pz:-3*k,hy:Math.sin(z.seed)>0?72*k:-72*k,hp:2,L:[25,19,2],R:[25,-19,2]})}
 else if(m&&m.k=='dizzy'){const s=Math.sin(u*9);Object.assign(p,{lean:16+s*3,pz:-6,hp:14,hy:s*26,tl:Math.cos(u*9)*14,shut:0,L:[24,24,2],R:[22,-24,2],FL:[-2,16,0],FR:[-6,-16,0],sd:1})}
 else if(m&&m.k=='hug'){const k=qllE_(u);Object.assign(p,{lean:-10*k,hp:-6,L:[24,30,20+k*20],R:[24,-30,20+k*20],sp:.7,mo:Math.max(p.mo,.3)})}
 else if(mv){Object.assign(p,{L:q(30,20,w,13,9),R:q(30,-20,w+.5,13,9),FL:q(-7,12,w+.55,11,7),FR:q(-7,-12,w+.05,11,7),pz:Math.cos(w*12.566)*1.6,tw:Math.sin(w*6.283)*5,lean:Math.sin(w*12.566)*2})}
 else p.pz=Math.sin(t*2.2)*.7;return p}
// ----- on four arms: every hand stays where it stands until she has moved on far enough, then it takes a step -----
const QLH=[[74,58],[74,-58],[-52,64],[-52,-64]];   // where they stand when she stands, along her and across, on the ground
function qllHands(z,dt){const E=QLL,c=Math.cos(z.fa),s=Math.sin(z.fa),H_=z.hd||(z.hd=QLH.map(()=>null)),mv=z.spd>6,up=H_.filter(h=>h&&h.st>0).length;for(let i=0;i<4;i++){const[f,l]=QLH[i],lead=mv?Math.min(34,z.spd*.18):0,ma=z.ma||z.fa,X_=z.gx+c*f+s*l+Math.cos(ma)*lead,Y_=z.gy+s*f-c*l+Math.sin(ma)*lead;let h=H_[i];if(!h)h=H_[i]={x:X_,y:Y_,z:0,st:0};if(h.own)continue;/* (a move has it) */
  if(h.st>0){h.st-=dt/(z.spd>240?.11:.2);const u=cl(1-h.st,0,1),e=u*u*(3-2*u);h.x=h.x0+(X_-h.x0)*e;h.y=h.y0+(Y_-h.y0)*e;h.z=Math.sin(u*Math.PI)*22;if(h.st<=0){h.st=0;h.z=0;h.x=X_;h.y=Y_;if(E&&E.ph!='wait')sfx('qlstep',h.x,h.y,.55,.05);if(z.spd>240)shk=Math.max(shk,.12)}}
  else{const d=Math.hypot(X_-h.x,Y_-h.y),mate=H_[[3,2,1,0][i]],oth=H_[[1,0,3,2][i]];if(d>(mv?30:14)&&!(oth&&oth.st>0)&&(up<2||mate&&mate.st>0)||d>78){h.st=1;h.x0=h.x;h.y0=h.y}}}}
// from the ground into her own space (forward, left, up)
function qllLoc(z,x,y,h,pitch,yaw){const s=Math.sin(pitch*Math.PI/180),dx=(x-z.gx)/z.sz,dy=(y-z.gy)/z.sz/s,c=Math.cos(yaw),q=Math.sin(yaw);/* (up in the picture is up in the air and north on the ground: a hand in the air keeps its place) */return[dx*c+dy*q,dx*q-dy*c,h]}
function qllPoseG(z,t){const yaw=qllYaw(z.fa,42,40),m=z.pose,u=m?m.u||0:0,E=QLL,H_=z.hd||[],p={op:z.op,ra:z.ra,dn:z.dn,hot:z.hot,t:z.frz>0?1:t,mo:Math.max(qllMouth(z,t),m&&m.mo||0),hy:cl((z.lk_||0)*57.3,-60,60),pz:Math.sin(t*2)*1.4+(z.spd>8?Math.sin(z.wk/16)*2.4:0),lg:z.spd>200?1:0,cape:0};p.H=QLH.map((q,i)=>{const h=H_[i];return h?qllLoc(z,h.x,h.y,3+(h.z||0),42,yaw):[q[0],q[1]*1.05,3]});
 if(E&&E.arm&&E.arm.i!=null)p.H[E.arm.i]=E.arm.near||p.H[E.arm.i];if(m){if(m.k=='rear'){const k=qllE_(u);p.lean=-20*k;p.pz+=10*k;p.hp=-10-22*k}else if(m.k=='low'){const k=qllE_(u);p.lean=9*k;p.pz-=13*k;p.hp=-34}else if(m.k=='daze'){p.lean=6;p.pz-=15;p.roll=Math.sin(u*7)*4;p.hy=Math.sin(u*7)*30;p.tl=Math.cos(u*7)*12;p.hp=-14}else if(m.k=='lift'){const k=qllE_(u);p.lean=-26*k;p.pz+=12*k;p.hp=-20-20*k;p.H[0]=qllLp(p.H[0],[30,26,128],k);p.H[1]=qllLp(p.H[1],[30,-26,128],k);p.sp=.7}else if(m.k=='die'){const k=qllE_(u);p.pz-=26*k;p.lean=12*k;p.hp=-20+24*k}}if(m&&m.tw)p.tw=m.tw;return p}
// an arm that reaches far out: a picture of its own (it may lie in front of her, or behind). E.arm = {i: which, x, y, h: where its hand is, near: where the short stump of it is in her own picture}
function qllArmDraw(g,z){const E=QLL,A=E&&E.arm;if(!A||!A.on)return;const pc=A.pc||(A.pc=E.armPc||(E.armPc={c:pvvMk(QLLB.w,QLLB.h,()=>{}),b:null,t:-9}));if(!pc.g)pc.g=pc.c.getContext('2d');const tm=E.tm;if(tm-pc.t>=1/(QLLE.fps*1.2)||tm<pc.t){pc.t=tm;const yaw=qllYaw(z.fa,42,40),mx=Math.round(cl((A.x-z.gx)/2,-300,300)),my=Math.round(cl((A.y-z.gy)/2,-220,220));pc.o=[mx,my];qllStart(yaw,42,QLOX-mx,QLOY-90-my,1);const s=A.i%2?-1:1,S_=[29,s*33,60],W=qllLoc(z,A.x,A.y,A.h,42,yaw),d=qllLen(qllSub(W,S_)),x=Math.max(1,d/102),n=1/Math.sqrt(Math.min(2.4,x)),e=qllBone(S_,W,50,52,qllNm([.12,s*.4,1]));qllC(S_,e,13*n,10*n,QLM.rag,{g:24,k:5,v:6});qllC(e,W,10.5*n,8.6*n,QLM.rsleeve,{g:25,v:1});qllC(e,W,8.6*n,6*n,QLM.arm,{g:26,k:3});const v=qllSub(W,e);qllClaw(W,qllNm([v[0],v[1],A.h<20?-.1*Math.hypot(v[0],v[1]):v[2]]),s,27,2.3,A.sp||.5);const r=qllEnd({fr:z.fr,wh:z.wh>.35?.6:0});if(pc.b)pc.g.clearRect(pc.b.x,pc.b.y,pc.b.w,pc.b.h);if(r.w>0)pc.g.putImageData(QLLB.im,0,0,r.x,r.y,r.w,r.h);pc.b=r}
 const b=pc.b;if(b&&b.w)g.drawImage(pc.c,b.x,b.y,b.w,b.h,Math.round(z.gx)+pc.o[0]-QLOX+b.x,Math.round(z.gy)+pc.o[1]-(QLOY-90)+b.y,b.w,b.h)}
