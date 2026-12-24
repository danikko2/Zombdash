//# bosses/sea-fight.js — Gill at sea: his mind in the ocean fight (bosses/sea.js): where he keeps, what he does (claw, bite, wave, under, charge, jet, tail, whirlpool), how each warns, lands and leaves him open, where a shot hurts him, his three moods (Dec 23, 2026)
// ---------- how he thinks ----------
// SEA.G is Gill. He keeps a place in the water beside the boat (x, y: the world's, where the boat's middle stands still, so he swims along by staying), and a pose that runs after its aim like a thing on a
// spring (seaRun). One attack at a time (G.A = {k, s: its stage, t: seconds in it}; SEAK[k]: b begins it, u is every frame of it and says 1 when it is over). An attack says where his head should be
// (it changes the pose P that seaRest made), or takes the head over itself (A.own), as a strike does.
// What an attack aims at lies on the DECK (claw, tail, jet: one walks out of it), or on the SEA (bite, under, charge: one steers out of it; on the deck that mark slides as she moves on).
const SEAK={},SEAQ=[null,['claw','bite','claw','wave','under','bite','claw','wave'],['jet','claw','tail','bite','charge','wave','under','claw'],['whirl','claw','jet','charge','tail','bite','wave','under']];
// a number that runs after its aim (critically damped: quick, never over it): o[k] toward `to`, w how stiff
const seaRun=(o,k,to,w,dt)=>{const q='_'+k,v=o[q]||0,x=(o[k]||0)-to,e=Math.exp(-w*dt),n=(v+w*x)*dt;o[q]=(v-w*n)*e;o[k]=to+(x+n)*e},seaRunA=(o,k,to,w,dt)=>seaRun(o,k,(o[k]||0)+seaTurn(o[k]||0,to),w,dt);
const seaMix=(a,b,u)=>a+(b-a)*u,seaIO=u=>{u=cl(u,0,1);return u*u*(3-2*u)};
// how far the boat reaches from her middle in a direction of the world
const seaExt=f=>{const a=f-SEA.b.a;return Math.abs(Math.cos(a))*SEAL/2*.96+Math.abs(Math.sin(a))*SEAB/2};
function seaGill(fi=-1.57){const C=SEAC,k=(S.df?1.8:1)*DBH()*(1+C.hpP*Math.max(0,MPn-1))*Math.max(.3,1-C.lK*(SEA.ll||0)),hp=C.hp*k,G={hp,mh:hp,md:1,on:1,fi,x:SEAC0[0]+Math.cos(fi)*620,y:SEAC0[1]+Math.sin(fi)*620,lx:SEA.sx,ly:SEA.sy,dep:1,t:0,gp:1.6,qi:0,A:null,op:null,H:[null,null],T:null,Z:{},glow:1,lit:0,wet:0,dmg:0,
  hd:{x:0,y:0,h:-460,yaw:1.57,pit:-.6,rol:0,jaw:.1,lid:.1,ear:.3,brow:.25,ex:0,ey:0,sn:1},sh:{x:0,y:0,h:-190,ba:1.57,bk:.55}};G.hd.x=G.x;G.hd.y=G.y;return SEA.G=G}
const seaMood=G=>{const k=G.hp/G.mh;return k>SEAC.p2?1:k>SEAC.p3?2:3},seaDir=G=>{const x=SEAC0[0]-G.x,y=SEAC0[1]-G.y,l=Math.hypot(x,y)||1;return[x/l,y/l]};
// ----- where he keeps: abeam of her rather than ahead or astern (there she is shortest), and north rather than south, where one would see only the back of his head -----
function seaKeepBy(G,dt){const E=SEA;let b=G.fi,bv=1e9;for(let d=-190;d<=10;d+=10){const f=d*Math.PI/180,v=seaExt(f)*1.1+Math.abs(seaTurn(G.fi,f))*46+Math.abs(d+90)*.62;if(v<bv){bv=v;b=f}}G.fi+=cl(seaTurn(G.fi,b),-dt*.62,dt*.62);
 const r=seaExt(G.fi)+330+G.dep*60+(G.bk||0),k=1-Math.exp(-dt*1.7);G.x+=(SEAC0[0]+Math.cos(G.fi)*r-G.x)*k;G.y+=(SEAC0[1]+Math.sin(G.fi)*r*.96-G.y)*k}
// ----- the pose he comes back to: his face to us, rising and sinking with the swell -----
function seaRest(G){const t=SEA.t,[fx,fy]=seaDir(G),to=Math.atan2(fy,fx),yaw=1.5708+cl(seaTurn(1.5708,to),-.95,.95),Q=seaNigh(G.hd.x,G.hd.y),lk=Q?seaTurn(G.hd.yaw,Math.atan2(Q.y-G.hd.y,Q.x-G.hd.x)):0;
 return{x:G.x+fx*104+Math.sin(t*.7)*9,y:G.y+fy*104+Math.cos(t*.55)*6,h:76+Math.sin(t*1.15)*10-G.dep*520,yaw:yaw+Math.sin(t*.5)*.07,pit:-.58+Math.sin(t*.9)*.05,rol:Math.sin(t*.6)*.06,jaw:.13+Math.sin(t*1.15+1)*.05,lid:t%4.3<.13?1:.14,ear:.3+G.md*.1+Math.sin(t*.8)*.08,brow:.2+G.md*.1,ex:cl(lk,-.42,.42),ey:0,w:4.4}}
const SEAPK=['x','y','h','rol','pit','jaw','lid','ear','brow','ex','ey'];
function seaPoseTo(H,P,dt){const w=P.w||4.4;for(const k of SEAPK)seaRun(H,k,P[k],k=='jaw'||k=='lid'||k=='ear'?(P.wj||Math.max(w,11)):w,dt);seaRunA(H,'yaw',P.yaw,w,dt)}
// a strike: from the pose it has now to another in T seconds, u from 0 to 1 (e: how it gathers way)
const seaFrom=H=>{const o={};for(const k of SEAPK)o[k]=H[k];o.yaw=H.yaw;return o},seaBlend=(H,a,b,u)=>{for(const k of SEAPK)if(b[k]!=null)H[k]=seaMix(a[k],b[k],u);if(b.yaw!=null)H.yaw=a.yaw+seaTurn(a.yaw,b.yaw)*u;for(const k of SEAPK)H['_'+k]=0;H._yaw=0};
const seaNigh=(x,y)=>{let b=null,d=1e9;for(const p of PL)if(alive(p)){const e=Math.hypot(p.x-x,p.y-y);if(e<d){d=e;b=p}}return b};
// ----- a hand: up out of the water beside her, over the deck, down again -----
// where its arm comes out of the water: from the mark (mx, my) outward along (dx, dy) until it is clear of her side, a little to its own side
function seaElbow(mx,my,dx,dy,s){let r=90;while(r<520){const[u,v]=seaD(mx+dx*r,my+dy*r);if(!seaIn(u,v,-74))break;r+=16}r=Math.max(r,190);return[mx+dx*r-dy*s*52,my+dy*r+dx*s*52]}
function seaHandUp(G,i,mx,my){const x=G.x-mx,y=G.y-my,l=Math.hypot(x,y)||1,s=i?-1:1,[ex,ey]=seaElbow(mx,my,x/l,y/l,s),a=Math.atan2(my-ey,mx-ex);sfx('seaup',mx,my,.8);{const q=seaS(ex,ey);seaSplash(q[0],q[1],LMX?14:30,210,58)}return G.H[i]={i,x:ex,y:ey,h:-190,ex,ey,eh:-130,yaw:a,pit:-1.1,rol:0,cu:.7,sp:.8,on:1,wet:1.6}}
// its arm keeps up with where the hand is; w: how stiff
function seaHandTo(h,x,y,hh,o,dt,w=9){seaRun(h,'x',x,w,dt);seaRun(h,'y',y,w,dt);seaRun(h,'h',hh,w,dt);seaRunA(h,'yaw',o.yaw==null?h.yaw:o.yaw,w,dt);seaRun(h,'pit',o.pit||0,w,dt);seaRun(h,'cu',o.cu||0,w,dt);seaRun(h,'sp',o.sp==null?1:o.sp,w,dt);seaRun(h,'rol',o.rol||0,w,dt)}
function seaArm(G,h,mx,my,dt){const x=G.x-mx,y=G.y-my,l=Math.hypot(x,y)||1,[ex,ey]=seaElbow(mx,my,x/l,y/l,h.i?-1:1),k=1-Math.exp(-dt*5);h.ex+=(ex-h.ex)*k;h.ey+=(ey-h.ey)*k;h.eh=-130}
// back into the water; 1 when it is gone
function seaHandOff(G,h,dt){h.off=(h.off||0)+dt;seaHandTo(h,h.ex,h.ey,h.off<.22?120:-260,{pit:-.7,cu:.6,sp:.8},dt,h.off<.22?9:7);if(h.h<-170){const q=seaS(h.x,h.y);seaSplash(q[0],q[1],LMX?10:22,150,46);sfx('seadip',h.x,h.y,.6);G.H[h.i]=null;return 1}return 0}

// ================= who is hit =================
const seaOut=p=>{const[u,v]=seaFeet(p);return!seaHouse(u,v,-1)};
// thrown across her deck: a hop of T seconds over d px (sea.js carries it out: she turns under them meanwhile)
function seaFling(p,du,dv,d){const l=Math.hypot(du,dv)||1,T=.2+d*.0016;p.fl_={u:du/l,v:dv/l,s:d/T,t:0,T,h:8+d*.16};if(SEA.helm===p&&d>40)SEA.helm=null}
// everybody within r px of a place of the deck (test: or whom it says yes to): damage, thrown away from it. o: d how far, in: damage in the wheelhouse, dir: [du, dv] all of them that way
function seaSmite(u,v,r,dm,o={}){let n=0;for(const p of PL){if(!alive(p))continue;const f=seaFeet(p);if(o.test?!o.test(f[0],f[1],p):Math.hypot(f[0]-u,f[1]-v)>r+2)continue;const out=seaOut(p),k=out?dm:o.in==null?dm:o.in;if(k>0&&p.inv<=0){n++;hitP(p,k,null)}if(out&&o.d!==0){const q=o.dir||[f[0]-u||.1,f[1]-v];seaFling(p,q[0],q[1],o.d||44)}}
 for(const z of zs)if(z.brd&&z.hp>0&&!(z.ri>0)){const f=seaD(z.x,z.y+(z.ff||SEAF));if(o.test?o.test(f[0],f[1],z):Math.hypot(f[0]-u,f[1]-v)<=r+5)hurt(z,60,0,0)}return n}
// planks and splinters
function seaSplinter(x,y,n){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=70+Math.random()*230;pt.push({x:x+rnd(-20,20),y:y+rnd(-14,14),vx:Math.cos(a)*v,vy:Math.sin(a)*v*.8-40,l:.4+Math.random()*.5,c:['#b98a52','#8f6d4b','#5e4430','#e6e0cc'][i%4]})}}
function seaScar(u,v,a,k){const L=SEA.SC||(SEA.SC=[]);L.push({u,v,a,k,s:Math.random()});if(L.length>16)L.shift()}

// ================= where he can be hit =================
// Shots fly in the picture's plane, so his places are where one sees them: round spots that lie over his face, crown, neck, hands and tail as they are drawn. They stand in zs as things of type 15 like every
// boss. The face is he himself (its bar, its health); the others pass on what hits them (seaMul: how much of it counts).
function seaSpot(G,k,x,y,r,o){let z=G.Z[k];if(!z||z.hp<=0||!zs.includes(z)){z=G.Z[k]={x,y,t:15,ci:29,sea:1,part:k,hp:k=='face'?G.hp:1e9,k:0,kx:0,ky:0,spm:1,ph:2,h2:1,bn:'GILL',fa:0,cd:1,ab:1,tr:[],npay:1,scn:1};z.mh=k=='face'?G.mh:1e9;zs.push(z)}z.x=x;z.y=y;z.hr=r;z.alt=o&&o.no?99:0;z.kx=z.ky=0;return z}
const seaGone=(G,k)=>{const z=G.Z[k];if(z){z.hp=0;delete G.Z[k]}};
function seaSpots(G){const H=G.hd,C=SEAC,f=seaFrame(H.yaw,H.pit,H.rol||0),pt_=(a,b)=>{const p=seaAt(f,[H.x,H.y,H.h],[a,0,b],SEAGZ);return[seaPr(p[0],p[1],Math.min(p[2],700)),p[2]]},up=G.on&&!G.dead;
 const[a,ha]=pt_(17,4),[c,hc]=pt_(0,11),[n,hn]=pt_(-20,-10);const sunk=q=>q<-SEAFB-20;seaSpot(G,'face',a[0],a[1],104*C.hr*Math.min(1.3,a[2]),{no:!up||sunk(ha)});G.Z.face.dvd=sunk(ha);if(up&&!sunk(hc))seaSpot(G,'crown',c[0],c[1],96*C.hr*Math.min(1.3,c[2]));else seaGone(G,'crown');if(up&&!sunk(hn)&&H.h>10)seaSpot(G,'neck',n[0],n[1],88*C.hr);else seaGone(G,'neck');
 for(let i=0;i<2;i++){const h=G.H[i],k='hand'+i;if(up&&h&&h.on&&h.h>-30){const x=h.x+Math.cos(h.yaw)*20,y=h.y+Math.sin(h.yaw)*20,p=seaPr(x,y,Math.max(0,h.h));seaSpot(G,k,p[0],p[1],58*C.hc*Math.min(1.35,p[2]),{no:0})}else seaGone(G,k)}
 const T=G.T;if(up&&T&&T.on&&T.th>-40){const p=seaPr(T.tx,T.ty,Math.max(0,T.th)),q=seaPr((T.x+T.tx)/2,(T.y+T.ty)/2,Math.max(0,(T.h+T.th)/2+(T.arch||0)));seaSpot(G,'tail',p[0],p[1],52);seaSpot(G,'tail2',q[0],q[1],54)}else{seaGone(G,'tail');seaGone(G,'tail2')}}
// what a hit there counts: more where he is open, less on hide, hand and tail
const seaMul=z=>{const G=SEA.G,C=SEAC,o=G.op,h=z.part=='face'||z.part=='crown'||z.part=='neck'?'head':z.part.slice(0,4)=='tail'?'tail':z.part;return o&&o.k==h?C.sx:h=='head'?z.part=='neck'?C.sb:1:C.sb};
const seaOpen=(G,k,t,w)=>{G.op={k,t,T:t,n:0,w};const z=G.Z[k=='head'?'face':k];if(z)FT.push({x:z.x,y:z.y-70,t:w||'NOW!',c:'#ffe27a',l:1.2});if(!G.op1||SEA.t-G.op1>16){G.op1=SEA.t;seaCall('open')}};
{const h0=hurt;hurt=function(z,d,kx,ky){if(!z||!z.sea||!(z.hp>0))return h0.apply(this,arguments);const E=SEA,G=E&&E.G;if(!G||!G.on)return;const F=G.Z.face;if(!F||z.alt>4&&z.part=='face')return;if(E.bm_){E.bm_.push([z,d]);return}d*=seaMul(z);if(E.ph=='fight'&&E.pt>SEAC.tT)d*=1+SEAC.tK*(E.pt-SEAC.tT)/60;{const lim=E.ph=='fight'&&(G.na||0)<SEAC.nA&&d<1e8?G.mh*(G.md==1?SEAC.p2:G.md==2?SEAC.p3:.02)+1:0;if(lim>0&&F.hp-d<lim)d=Math.max(0,F.hp-lim)}const x=F.x,y=F.y,op=G.op&&(G.op.k=='head'?z.part=='face'||z.part=='crown'||z.part=='neck':G.op.k==z.part);if(F.iv>0&&!(z.iv>0)){z.iv=F.iv}
  F.x=z.x;F.y=z.y;const h=F.hp,r=h0.call(this,F,d,0,0);F.x=x;F.y=y;F.kx=F.ky=0;if(F.hp<h){G.hp=Math.max(0,F.hp);G.wh=.09;if(Math.random()<.4&&pt.length<240){const a=Math.random()*6.283,q=Math.random()*z.hr*.6,v=50+Math.random()*120;pt.push({x:z.x+Math.cos(a)*q,y:z.y+Math.sin(a)*q,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6-60,l:.35+Math.random()*.25,c:['#6db574','#2f7756','#cfe6ea','#9fd28a'][Math.random()*4|0]})}G.dmg+=h-F.hp;if(op&&G.op){G.op.n+=h-F.hp;if(Math.random()<.10)FT.push({x:z.x+rnd(-20,20),y:z.y-26,t:'×'+(+SEAC.sx).toFixed(1).replace('.0',''),c:'#ffe27a',l:.5})}}return r}}
// (his head is three round spots, but a blast that reaches them all, or a shot that goes through one into the next, hits him once)
{const b0=boom;boom=function(){if(!seaOn()||!SEA.G)return b0.apply(this,arguments);const E=SEA,L=E.bm_=[];try{b0.apply(this,arguments)}finally{E.bm_=null}if(SEA===E&&L.length){L.sort((a,b)=>b[1]*seaMul(b[0])-a[1]*seaMul(a[0]));hurt(L[0][0],L[0][1],0,0)}}}
{const h0=bHitOrd;bHitOrd=function(b){const L=h0.apply(this,arguments);return b.hz&&b.hz.sea?L.filter(z=>!z.sea):L}}
{const p0=svPh;svPh=function(z){if(!z.sea)return p0.apply(this,arguments);z.hp=1;z.iv=1e9;if(SEA&&SEA.G&&!SEA.G.dead)seaBeat();return 1}}
{const u0=svUpd;svUpd=function(z){if(z.sea)return;return u0.apply(this,arguments)}}
{const d0=svDraw;svDraw=function(z){if(z.sea)return;return d0.apply(this,arguments)}}
{const c0=csSv;csSv=function(S_,z){if(z&&z.sea)return;return c0.apply(this,arguments)}}

// ================= every frame of him =================
function seaGillUpd(dt){const E=SEA,G=E.G;if(!G)return;G.t+=dt;const mx=E.sx-G.lx,my=E.sy-G.ly;G.lx=E.sx;G.ly=E.sy;G.mx=mx;G.my=my;const dr=G.drift==null?.35:G.drift;G.x-=mx*dr;G.y-=my*dr;
 if(G.op&&(G.op.t-=dt)<=0)G.op=null;G.wh=Math.max(0,(G.wh||0)-dt);G.lit=Math.max(0,(G.lit||0)-dt*2.5);
 if(E.ph=='fight'){const md=seaMood(G);if(md>G.md&&!G.nm){G.nm=md}
  if(!G.A){G.gp-=dt;if(G.nm){G.md=G.nm;G.nm=0;G.na=0;seaGo(G,'roar')}else if(G.gp<=0&&PL.some(alive)){G.na=(G.na||0)+1;seaGo(G,seaPick(G))}}}
 if(!(G.A&&G.A.stay))seaKeepBy(G,dt);const P=G.P=seaRest(G);let A=G.A;if(A){A.t+=dt;let done=0;try{done=SEAK[A.k].u(G,A,dt,P)}catch(e){seaSay('attack '+A.k,e);done=1}if(done&&G.A===A){if(SEAK[A.k].e)SEAK[A.k].e(G,A);G.A=null;G.drift=null;G.bk=0;G.gp=[0,SEAC.g1,SEAC.g2,SEAC.g3][G.md]*(.85+Math.random()*.3)*(MPn>2?.6:MPn>1?.8:1)*(E.ph=='fight'?1+Math.min(1.2,Math.max(0,E.pt-SEAC.tT)/60*SEAC.tK*.67):1)}}
 A=G.A;if(!(A&&A.own))seaPoseTo(G.hd,P,dt);
 // his shoulders follow, under the water; he leans into what he does
 {const H=G.hd,[fx,fy]=seaDir(G),re=Math.hypot(H.x-G.x,H.y-G.y),ln=cl((re-110)*.42,-20,150),k=1-Math.exp(-dt*7),s=G.sh,tx=G.x-fx*20+(H.x-G.x)/(re||1)*ln,ty=G.y-fy*20+(H.y-G.y)/(re||1)*ln;s.x+=(tx-s.x)*k;s.y+=(ty-s.y)*k;s.h=Math.min(-150,H.h-250);const ba=Math.atan2(fy,fx);s.ba=1.5708+cl(seaTurn(1.5708,ba),-1.1,1.1)}
 for(const h of G.H)if(h){if(h.wet>0)h.wet-=dt;if(h.now!==E.t)seaHandOff(G,h,dt)}if(G.wet>0)G.wet-=dt;seaSpots(G);seaDrip(G,dt)}
function seaGo(G,k,o){const A=G.A=Object.assign({k,s:0,t:0},o);G.last=k;try{SEAK[k].b&&SEAK[k].b(G,A)}catch(e){seaSay('begin '+k,e);G.A=null}return A}
const seaSt=(A,s)=>{A.s=s;A.t=0};
// what comes next: along the list of the mood, but not twice the same, and nothing that cannot be done from here
function seaPick(G){const L=SEAQ[G.md];for(let i=0;i<L.length;i++){const k=L[G.qi++%L.length];if(k==G.last)continue;if(k=='claw'&&Math.random()<.6&&!PL.some(p=>alive(p)&&seaOut(p)))continue;if(k=='whirl'&&G.t-(G.whA||-99)<34)continue;if(Math.random()<.16&&G.qi>4)continue;return k}return'claw'}
// foam where he comes out of the water, water running off him while he is still wet from it
function seaDrip(G,dt){const E=SEA;G.fo=(G.fo||0)-dt;const go=G.fo<=0;if(go)G.fo=.07;const lim=-SEAFB;const cut=(B,b0,n,z,r0)=>{for(let i=0;i<n-1;i++){const a=(b0+i)*12,b=a+12,h0=B[a+11],h1=B[b+11];if(h0<=lim&&h1>lim){const u=(lim-h0)/(h1-h0||1),x=B[a+3]+(B[b+3]-B[a+3])*u,y=B[a+7]+(B[b+7]-B[a+7])*u;return[x,y,r0*z]}}return null};
 if(go){const g=G._;if(g){if(g.hd&&!g.hd.off){const p=cut(SEAGB.nk,0,SEANR,SEAGZ,19);if(p){const q=seaS(p[0],p[1]);seaFoamRing(q[0],q[1],p[2]*(.98+Math.random()*.14),30,.45+Math.random()*.5,1.2);E.neck={x:q[0],y:q[1],r:p[2]}}else if(g.hd.h<120&&g.hd.h>-240){const q=seaS(g.hd.x,g.hd.y+40);seaFoamRing(q[0],q[1],118+Math.random()*26,34,.5,1.2)}}
   for(const i of[0,1]){const h=G.H[i];if(h&&h.on){const q=seaS(h.ex,h.ey);seaFoamRing(q[0],q[1],46+Math.random()*12,20,.55,1.2)}}if(G.T&&G.T.on){const q=seaS(G.T.x,G.T.y);seaFoamRing(q[0],q[1],74+Math.random()*16,26,.6,1.2)}}}
 const n=LMX?26:70;if(G.wet>0&&G.hd.h>-200)for(let i=0,m=n*dt*Math.min(1.6,G.wet)*(1+(G.pour||0)*2.4);i<m;i++){const a=Math.random()*6.283,r=Math.random()*150,p=seaS(G.hd.x+Math.cos(a)*r,G.hd.y+50+Math.sin(a)*r);seaDrop(p[0],p[1],G.hd.h+rnd(-60,90),rnd(-14,14),rnd(-14,14),-rnd(20,90),(Math.random()<.4?4:3)+(G.pour>.2&&Math.random()<.4?2:0),2)}
 for(const h of G.H)if(h&&h.on&&h.wet>0)for(let i=0;i<n*.7*dt*Math.min(1.6,h.wet);i++){const p=seaS(h.x+rnd(-56,56),h.y+rnd(-40,40));seaDrop(p[0],p[1],h.h-10,rnd(-12,12),rnd(-12,12),-rnd(20,60),3,2)}}
// what of him is drawn: null while there is nothing over the water, or close under it
function seaGillLook(G){const g=G._||(G._={});g.hd=Object.assign(g.hd||{},G.hd);g.hd.off=G.hd.h<-425;g.sh=G.sh;g.H=G.H.map(h=>h&&h.on&&h.h>-200?h:null);g.T=G.T&&G.T.on?G.T:null;g.glow=G.glow;g.lit=G.lit;if(g.hd.off&&!g.H[0]&&!g.H[1]&&!g.T)return null;return g}

// ================= what he does =================
// whom he means: somebody on the deck, others before those he meant last; two hands never the same one
function seaWho(G,not=[]){const L=PL.filter(p=>alive(p)&&!not.includes(p));if(!L.length)return PL.find(alive)||null;const w=L.map(p=>(p===G.lq?.35:1)*(seaOut(p)?1:.55));let s=w.reduce((a,b)=>a+b,0)*Math.random();for(let i=0;i<L.length;i++)if((s-=w[i])<=0)return G.lq=L[i];return G.lq=L[0]}
// a place his hand has room on: not half on the wheelhouse (he lays it on the roof, or clear of it), not on the net drum
const seaFit=(u,v)=>{const h=SEAHS;if(u>h.u0-26&&u<h.u1+26&&Math.abs(v)<h.v+22){if(seaHouse(u,v,0))return[79,0,1];return u<79?[Math.min(u,6),cl(v,-34,34),0]:u>h.u1-4?[Math.max(u,152),0,0]:[u,Math.sign(v||1)*46,0]}return[cl(u,-150,168),cl(v,-44,44),0]};

// ----- the claw: a hand comes out of the water, looks for somebody, and comes down flat; its claws stick in the planks -----
SEAK.claw={b(G,A){A.n=Math.max(1,Math.round(SEAC['cl'+G.md]));A.i=0;A.nx=0;A.L=[];seaCall('claw')},
 u(G,A,dt,P){const C=SEAC;A.nx-=dt;P.h+=26;P.jaw=.3;if(A.i<A.n&&A.nx<=0){const i=[0,1].find(k=>!G.H[k]);if(i!=null){const Q=seaWho(G,A.L.map(c=>c.q));if(Q){const f=seaFeet(Q),q=seaFit(f[0],f[1]),w=seaW(q[0],q[1]);A.L.push({i,q:Q,u:q[0],v:q[1],ho:q[2],s:0,t:0,h:seaHandUp(G,i,w[0],w[1])})}A.i++;A.nx=C.clW*(G.md>2?.6:.9)}}
  for(const c of A.L){c.t+=dt;c.done=seaClaw(G,A,c,dt)}A.L=A.L.filter(c=>!c.done);return A.i>=A.n&&!A.L.length},
 e(G){for(const h of G.H)if(h)h.bye=1}};
function seaClaw(G,A,c,dt){const C=SEAC,h=c.h;h.now=SEA.t;const W_=C.clW,k='hand'+c.i;let[mx,my]=seaW(c.u,c.v);const top=c.ho?97+SEA.b.hv:0;seaArm(G,h,mx,my,dt);const a=Math.atan2(my-h.ey,mx-h.ex),fx=Math.cos(a),fy=Math.sin(a);
 if(c.s==0){// over the deck: its shadow runs after him, then it stands
  const fix=c.t>W_-.5;if(!fix&&c.q&&alive(c.q)){const f=seaFeet(c.q),q=seaFit(f[0],f[1]),d=Math.hypot(q[0]-c.u,q[1]-c.v),s=Math.min(d,C.clF*dt*(c.t<.35?3:1));if(d>.5&&q[2]==c.ho){c.u+=(q[0]-c.u)/d*s;c.v+=(q[1]-c.v)/d*s}else if(q[2]!=c.ho&&c.t<W_*.4){c.u=q[0];c.v=q[1];c.ho=q[2]}}
  c.k=c.t/W_;const bk=fix?112:104;seaHandTo(h,mx-fx*bk,my-fy*bk,top+(fix?262:226)+Math.sin(SEA.t*5)*4,{yaw:a,pit:fix?-.5:-.22,cu:fix?.35:.05,sp:1.12},dt,c.t<.35?13:16);if(c.t>=W_){c.s=1;c.t=0;c.f={x:h.x,y:h.y,h:h.h,pit:h.pit,cu:h.cu};sfx('swoosh',mx,my)}return 0}
 if(c.s==1){const u=Math.min(1,c.t/.11),e=u*u;h.x=seaMix(c.f.x,mx-fx*20,e);h.y=seaMix(c.f.y,my-fy*20,e);h.h=seaMix(c.f.h,top+13,e);h.pit=seaMix(c.f.pit,.05,e);h.cu=seaMix(c.f.cu,.02,e);h.yaw=a;for(const q of['_x','_y','_h','_pit','_cu','_yaw'])h[q]=0;
  if(u>=1){c.s=2;c.t=0;c.ar=a-SEA.b.a;c.d0=G.dmg;c.au=0;c.av=0;seaSmite(c.u,c.v,C.clR,C.clD,c.ho?{d:0,test:(u_,v_)=>seaHouse(u_,v_,0),in:C.clI}:{d:46});if(c.ho){/* on the roof: a bang that knocks her off her course, but the house holds */SEA.b.r+=(Math.random()<.5?-1:1)*.45;sfx('seacrunch',mx,my,.6)}seaKnock(c.u,c.v,c.ho?26:34);shk=Math.max(shk,.55);sfx('seaslam',mx,my);seaSplinter(mx,my,LMX?10:26);if(!c.ho)seaScar(c.u,c.v,c.ar,1);for(let i=0;i<18;i++){const b=i/18*6.283;pt.push({x:mx+Math.cos(b)*30,y:my+Math.sin(b)*24,vx:Math.cos(b)*190,vy:Math.sin(b)*150,l:.3,c:i%2?'#cfe6ea':'#8fb8c4'})}seaOpen(G,k,C.clS,'STUCK!')}return 0}
 if(c.s==2){// it lies there and pulls: whoever stands by has it before his gun
  const p=seaW(c.u,c.v),y=SEA.b.a+c.ar,j=Math.sin(SEA.t*31)*(c.t>C.clS*.55?1.6:.5),st=Math.max(0,1-c.t*6);h.yaw=y;h.x=p[0]-Math.cos(y)*20+j;h.y=p[1]-Math.sin(y)*20;h.h=top+13+st*3;h.pit=.05-Math.abs(Math.sin(c.t*3.1))*.09;h.cu=.10+.16*Math.abs(Math.sin(c.t*3.1));h.sp=1.05;for(const q of['_x','_y','_h','_pit','_cu','_yaw'])h[q]=0;
  // (enough of it, and he pulls it back with a howl)
  if(c.t>=C.clS||G.op&&G.op.k==k&&G.op.n>G.mh*.075){if(G.op&&G.op.k==k&&G.op.n>G.mh*.075){sfx('gillyelp',p[0],p[1]);FT.push({x:p[0],y:p[1]-50,t:'OW!',c:'#9be860',l:1});G.hd.jaw=.8;G.gp=1}if(G.op&&G.op.k==k)G.op=null;c.s=3;c.t=0;seaSplinter(p[0],p[1],8);sfx('seacreak',p[0],p[1],.7)}return 0}
 h.wet=0;return seaHandOff(G,h,dt)}

// ----- the bite: a ring on the deck where somebody stands: walk out of it. Near the end he makes up his mind: with somebody at the wheel the ring stops on the SEA then, and a boat under way slides out from under it. He bites where the ring was seen last -----
SEAK.bite={b(G,A){const C=SEAC,Q=seaWho(G),f=Q?seaFeet(Q):[0,0];A.u=cl(f[0],-150,150);A.v=cl(f[1],-40,40);const q=seaS(...seaW(A.u,A.v));A.m={x:q[0],y:q[1]};A.R=C.btR;sfx('gillinh',G.hd.x,G.hd.y);seaCall('bite')},
 u(G,A,dt,P){const C=SEAC,H=G.hd;if(A.s==1){const q=seaS(...seaW(A.u,A.v));A.m.x=q[0];A.m.y=q[1]}const o=seaO(A.m.x,A.m.y),dx=o[0]-G.x,dy=o[1]-G.y,l=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx),yw=1.5708+cl(seaTurn(1.5708,a),-1.25,1.25),fx=Math.cos(yw),fy=Math.sin(yw);
  if(A.s==0){A.kk=A.t/C.btW;if(A.kk<C.btL||!SEA.helm&&!A.lk){const q=seaS(...seaW(A.u,A.v));A.m.x=q[0];A.m.y=q[1]}else if(!A.lk){A.lk=1;sfx('seaping',o[0],o[1],.6)}const u=seaIO(A.t/(C.btW*.6));P.x=G.x+(P.x-G.x)*(1-u*.5);P.y=G.y+(P.y-G.y)*(1-u*.5);P.h=P.h+u*150;P.pit=-.6-u*.42;P.jaw=.2+u*.8;P.ear=1;P.brow=.6;P.yaw=yw;P.w=6;P.rol=Math.sin(SEA.t*22)*.02*u;if(A.t>=C.btW){{const q=seaD(...seaO(A.m.x,A.m.y));A.u=q[0];A.v=q[1]}seaSt(A,1);A.own=1;A.f=seaFrom(H);sfx('gillsnap',o[0],o[1]);sfx('swoosh',o[0],o[1])}return 0}
  if(A.s==1){const u=Math.min(1,A.t/.17),e=u*u*(1.6-.6*u),k=.34;seaBlend(H,A.f,{x:o[0]-fx*128,y:o[1]-fy*128,h:64+Math.sin(u*3.14)*30,yaw:yw,pit:k,rol:0,jaw:u<.86?1:.15,ear:.9,brow:.7,lid:.1},e);
   if(u>=1){const q=seaD(o[0],o[1]),on=seaIn(q[0],q[1],-12);shk=Math.max(shk,.7);G.wet=1;if(on){seaSmite(q[0],q[1],A.R,C.btD,{d:64});seaKnock(q[0],q[1],46);sfx('seacrunch',o[0],o[1]);seaSplinter(o[0],o[1],LMX?14:36);A.q=[cl(q[0],-170,176),cl(q[1],-52,52)];A.yr=yw-SEA.b.a;seaScar(A.q[0],A.q[1],A.yr,2);seaSt(A,2);seaOpen(G,'head',C.btS,'STUCK!')}
    else{seaSplash(A.m.x,A.m.y,LMX?40:110,330,110);sfx('seasplash',o[0],o[1]);A.own=0;seaSt(A,3);seaOpen(G,'head',C.btM,'A MOUTHFUL!');sfx('gillcough',o[0],o[1])}}return 0}
  if(A.s==2){// his teeth are in the planks: he tugs, and comes along wherever she goes
   G.drift=0;const p=seaW(A.q[0],A.q[1]),y=SEA.b.a+A.yr,w=Math.sin(A.t*17)*(A.t>C.btS*.5?.05:.015);H.yaw=y+w;H.x=p[0]-Math.cos(y)*128;H.y=p[1]-Math.sin(y)*128;H.h=64+Math.abs(Math.sin(A.t*6))*7;H.pit=.34-Math.abs(Math.sin(A.t*6))*.05;H.rol=Math.sin(A.t*11)*.05;H.jaw=.14;H.brow=-.2;H.lid=.05+.3*Math.abs(Math.sin(A.t*8));H.ear=.5+.4*Math.sin(A.t*13);for(const k of SEAPK)H['_'+k]=0;SEA.b.kr+=Math.sin(A.t*17)*.004;if((A.n_=(A.n_||0)-dt)<=0){A.n_=.5;sfx('seacreak',p[0],p[1],.5)}
   if(A.t>=C.btS){A.own=0;G.op=null;seaSt(A,4);seaSplinter(p[0],p[1],16);sfx('gillsnort',p[0],p[1]);SEA.b.hw+=20}return 0}
  if(A.s==3){// a mouthful of salt water
   P.h=30+Math.sin(A.t*9)*8;P.pit=-.30+Math.sin(A.t*9)*.14;P.jaw=.35+.4*Math.abs(Math.sin(A.t*9));P.lid=.75;P.brow=-.3;P.ear=.1;P.w=7;P.rol=Math.sin(A.t*4)*.1;if(Math.random()<dt*50){const s=seaS(H.x+fx*150,H.y+fy*150);seaDrop(s[0],s[1],H.h,rnd(-60,60)+fx*80,rnd(-20,60)+fy*80,rnd(20,120),4,2)}return A.t>=C.btM}
  P.h+=60;return A.t>.55}};

// ----- the wave: he is gone, and then the sea stands up at the edge of the picture. Take it with the bow -----
SEAK.wave={b(G,A){A.n=Math.max(1,Math.round(SEAC['wv'+G.md]));A.i=0;seaCall('wave');sfx('gillbreath',G.hd.x,G.hd.y)},
 u(G,A,dt,P){const E=SEA,C=SEAC,b=E.b;G.dep=1;P.pit=.5;P.w=3.4;if(A.s==0){if(!A.sp&&G.hd.h<20){A.sp=1;const q=seaS(G.hd.x,G.hd.y+60);seaSplash(q[0],q[1],LMX?30:70,260,130);sfx('seadip',G.hd.x,G.hd.y)}if(A.t<.85)return 0;
   // from which side: so that she has something to turn, and can. (55° to 110° off her bow, on the side that is more to the north if either will do)
   const off=(.95+Math.random()*.95)*(Math.sin(b.a-1.4)<Math.sin(b.a+1.4)?-1:1)*(A.i?-1:1),a=b.a+off;E.wv={a:a+Math.PI,w:a,t:0,D:C.wvV*C.wvW,v:C.wvV,hit:0,h:1,sd:Math.random()*99};sfx('searumble',SEAC0[0]+Math.cos(a)*500,SEAC0[1]+Math.sin(a)*500,1);seaSt(A,1);A.i++;return 0}
  if(A.s==1){if(E.wv&&!E.wv.hit)return 0;if(A.i<A.n&&A.t>.8){seaSt(A,0);A.t=.85;return 0}if(A.i<A.n)return 0;if(!E.wv||E.wv.t>99||E.wv.D<-260){G.dep=0;if(!A.up){A.up=1;const f=E.wv?E.wv.w:G.fi;G.fi=seaTurn(-1.57,f)>1.75?.1:seaTurn(-1.57,f)<-1.75?-3.3:f;const r=seaExt(G.fi)+330;G.x=SEAC0[0]+Math.cos(G.fi)*r;G.y=SEAC0[1]+Math.sin(G.fi)*r;G.hd.x=G.x;G.hd.y=G.y;G.wet=2.2;seaSt(A,2)}}return 0}
  G.dep=0;P.pit=-.58;P.w=4.2;return A.t>.9},e(G){G.dep=0}};
// the wall of water itself (SEA.wv: a the way it runs, D how far off her middle it still is)
function seaWaveUpd(dt){const E=SEA,q=E.wv,b=E.b,C=SEAC;if(!q)return;q.t+=dt;const ca=Math.cos(q.a),sa=Math.sin(q.a);q.D-=(q.v-(b.vx*ca+b.vy*sa)*.35)*dt;q.near=cl(1-(q.D-40)/520,0,1);shk=Math.max(shk,q.near*.13);
 // her bow against it?
 const d=Math.abs(seaTurn(b.a,q.w)),ok=d<C.wvA*Math.PI/180;q.ok=ok;q.off=d;
 if(!q.hit&&q.D<=64){q.hit=1;const du=[ca*Math.cos(b.a)+sa*Math.sin(b.a),-ca*Math.sin(b.a)+sa*Math.cos(b.a)];
  if(ok){// up and over it
   q.th=1;b.pw+=2.3;b.hw+=130;b.kp+=.12;shk=Math.max(shk,.4);sfx('seasplash',...SEAC0,1);for(let i=0;i<(LMX?40:110);i++){const v=rnd(-70,70),s=seaS(...seaW(190+rnd(-26,20),v*.6));seaDrop(s[0],s[1],rnd(-20,30),ca*rnd(60,260)+rnd(-40,40),sa*rnd(60,260)+rnd(-40,40),rnd(90,330),Math.random()<.4?5:3,2.4)}for(const p of PL)if(alive(p)&&seaOut(p))seaFling(p,du[0],du[1],22);FT.push({x:SEAC0[0],y:SEAC0[1]-110,t:'BOW ON!',c:'#9be860',l:1.3});E.goodW=(E.goodW||0)+1;seaCall('waveok')}
  else{shk=Math.max(shk,.95);sfx('seawave',...SEAC0,1);const sg=du[1]>0?1:-1;b.rw+=sg*2.6*Math.abs(du[1]);b.pw-=du[0]*1.4;b.hw+=70;b.kr+=sg*.12;const P_=E.pull||{x:0,y:0};P_.x+=ca*230;P_.y+=sa*230;E.pull=P_;seaSmite(0,0,9999,C.wvD,{d:C.wvP,dir:du,in:C.wvI});E.wash={t:0,T:1.1,a:q.a};for(let i=0;i<(LMX?60:170);i++){const s=seaS(...seaW(rnd(-200,200),rnd(-76,76)));seaDrop(s[0],s[1],rnd(0,70),ca*rnd(60,360),sa*rnd(60,360),rnd(40,300),Math.random()<.45?5:3,2.6)}FT.push({x:SEAC0[0],y:SEAC0[1]-110,t:d<1.9?'BROADSIDE!':'FROM ASTERN!',c:'#ff7a5c',l:1.4});seaCall('wavebad')}}
 if(q.D<-760)E.wv=null}

// ----- under: he goes down, his shadow gathers below her, and he comes up mouth first. Drive! -----
SEAK.under={b(G,A){seaCall('under');sfx('gillbreath',G.hd.x,G.hd.y);A.x=0},
 u(G,A,dt,P){const E=SEA,C=SEAC,b=E.b,H=G.hd;
  if(A.s==0){G.dep=1;P.pit=.7;P.w=3.6;if(!A.sp&&H.h<10){A.sp=1;const q=seaS(H.x,H.y+60);seaSplash(q[0],q[1],LMX?30:80,270,130);sfx('seadip',H.x,H.y)}if(A.t>.95){seaSt(A,1);const q=seaS(G.x,G.y);A.p={x:q[0],y:q[1]};const dx=E.sx-q[0],dy=E.sy-q[1],l=Math.hypot(dx,dy)||1;A.p={x:E.sx-dx/l*300,y:E.sy-dy/l*300,a:Math.atan2(dy,dx),k:0}}return 0}
  G.dep=1;const p=A.p;
  if(A.s==1||A.s==2){// down there: it grows as he comes up under her
   const go=A.s==1,dx=E.sx-p.x,dy=E.sy-p.y,d=Math.hypot(dx,dy)||1;p.k=Math.min(1,p.k+dt*(go?1.1:3));if(go){const v=Math.min(d,(C.unV+(A.t<.7?170:0))*dt);p.x+=dx/d*v;p.y+=dy/d*v;p.a+=cl(seaTurn(p.a,Math.atan2(dy,dx)),-dt*2.2,dt*2.2)}
   const o=seaO(p.x,p.y);A.m=p;A.kk=go?Math.min(.75,A.t/C.unT*.75):.75+A.t/C.unL*.25;if((A.b_=(A.b_||0)-dt)<=0){A.b_=go?.12:.04;const a=Math.random()*6.283,r=Math.random()*C.unR*.8;seaFoam(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r,go?14:24,go?.8:1.2,1)}if((A.pi=(A.pi||0)-dt)<=0){A.pi=go?.62-.3*A.t/C.unT:.13;sfx('seaping',o[0],o[1],.8)}
   if(go&&A.t>=C.unT){seaSt(A,2);sfx('searumble',o[0],o[1],.8)}else if(!go){shk=Math.max(shk,.16);if(A.t>=C.unL){seaSt(A,3);A.own=1;H.x=o[0];H.y=o[1]+30;H.h=-420;H.yaw=1.5708;H.pit=-1.35;H.jaw=1;G.wet=3;A.a={x:p.x,y:p.y};A.f=seaFrom(H);sfx('seaburst',o[0],o[1]);sfx('gillroar',o[0],o[1],.8)}}return 0}
  const o=seaO(A.a.x,A.a.y);G.x=o[0];G.y=o[1]-40;
  if(A.s==3){const u=Math.min(1,A.t/.30),e=1-(1-u)*(1-u);H.x=o[0];H.y=o[1]+36;H.h=seaMix(-420,96,e);H.pit=-1.35;H.jaw=1;H.ear=1;H.brow=.6;H.lid=0;for(const k of SEAPK)H['_'+k]=0;if(!A.hit&&u>.35){A.hit=1;seaSplash(A.a.x,A.a.y,LMX?70:190,430,150,{R:2.6});shk=1;const q=seaD(o[0],o[1]),nu=cl(q[0],-175,190),d=Math.hypot(q[0]-nu,q[1]);if(d<C.unR*.72+40){A.got=1;seaSmite(q[0],q[1],C.unR+60,C.unD,{d:92,in:Math.max(1,C.unD-1)});b.hw+=300;b.rw+=(q[1]>0?-1:1)*2.4;b.pw+=(q[0]>0?1:-1)*1.6;const l=Math.hypot(E.sx-A.a.x,E.sy-A.a.y)||1,P_=E.pull||{x:0,y:0};P_.x+=(E.sx-A.a.x)/l*420;P_.y+=(E.sy-A.a.y)/l*420;E.pull=P_;sfx('seacrunch',o[0],o[1])}}
   if(u>=1){seaSt(A,4);seaOpen(G,'head',A.got?1:C.unS,A.got?'NOW!':'MISSED!')}return 0}
  if(A.s==4){// he hangs there and chews on nothing
   const T=A.got?1.1:C.unS,sn=Math.sin(A.t*8);H.x=o[0]+Math.sin(A.t*1.7)*8;H.y=o[1]+36;H.h=96+Math.sin(A.t*2.4)*10-Math.max(0,A.t-T+.3)*200;H.pit=-1.18+sn*.05;H.jaw=.45+.45*Math.abs(Math.sin(A.t*5));H.lid=.1;H.ear=.7+.2*sn;H.rol=Math.sin(A.t*3)*.08;for(const k of SEAPK)H['_'+k]=0;
   // (he must not stay in her way: she pushes past him)
   const dx=E.sx-A.a.x,dy=E.sy-A.a.y,l=Math.hypot(dx,dy)||1,ex=seaExt(Math.atan2(-dy,-dx))+150;if(l<ex){const v=Math.min(ex-l,260*dt);A.a.x-=dx/l*v;A.a.y-=dy/l*v}
   if((A.c_=(A.c_||.3)-dt)<=0){A.c_=.62;sfx('gillchomp',o[0],o[1],.8)}if(A.t>=T){A.own=0;seaSt(A,5);G.dep=1;const s=seaS(H.x,H.y);seaSplash(s[0],s[1],LMX?20:50,200,110)}return 0}
  // under again, and up at his place
  P.w=4;P.x=H.x;P.y=H.y;P.pit=.3;if(A.t>.75){G.dep=0;const x=o[0]-SEAC0[0],y=o[1]-SEAC0[1];G.fi=seaTurn(0,Math.atan2(y>40?-Math.abs(y)*.4:y,x||.01));const r=seaExt(G.fi)+380;G.x=SEAC0[0]+Math.cos(G.fi)*r;G.y=SEAC0[1]+Math.sin(G.fi)*r;H.x=G.x;H.y=G.y;H.h=-460;H.pit=-.6;H._h=0;G.wet=2;return 1}return 0},e(G){G.dep=0}};

// ----- the charge: far off a sail stands up out of the water and comes straight at her -----
SEAK.charge={b(G,A){A.n=Math.max(1,Math.round(SEAC['ch'+Math.max(2,G.md)]));A.i=0;seaCall('charge');sfx('gillbreath',G.hd.x,G.hd.y)},
 u(G,A,dt,P){const E=SEA,C=SEAC,b=E.b,H=G.hd;
  if(A.s==0){G.dep=1;P.pit=.6;P.w=3.6;if(!A.sp&&H.h<10){A.sp=1;const q=seaS(H.x,H.y+60);seaSplash(q[0],q[1],LMX?30:70,260,130);sfx('seadip',H.x,H.y)}if(A.t<.9)return 0;seaSt(A,1);A.own=1}
  A.stay=1;G.dep=1;
  if(A.s==1){// where he starts: abeam of her, on the side where one sees him come (from the edge of the picture), and he rolls there a moment
   if(!A.p){const sd=A.i?-A.sd:Math.sin(b.a+1.57)<Math.sin(b.a-1.57)?1:-1;A.sd=sd;const a=b.a+sd*(1.25+Math.random()*.6),R=cl(Math.min(C.chX,W*.46),420,1200);A.p={x:E.sx+Math.cos(a)*R,y:E.sy+Math.sin(a)*R*.8};A.to=seaAim(A.p,C.chV,b,.12);A.a=Math.atan2(A.to.y-A.p.y,A.to.x-A.p.x);G.wet=1.5;sfx('gillfar',...seaO(A.p.x,A.p.y))}
   const o=seaO(A.p.x,A.p.y),u=seaIO(A.t/.5);A.to=seaAim(A.p,C.chV,b,.12);if(A.t<C.chW-C.chL)A.a+=cl(seaTurn(A.a,Math.atan2(A.to.y-A.p.y,A.to.x-A.p.x)),-dt*1.6,dt*1.6);seaRide(G,A,o,u,dt);if(A.t>=C.chW){seaSt(A,2);A.d=0;A.min=1e9;sfx('gillroar',o[0],o[1],.6)}return 0}
  if(A.s==2){A.a+=cl(seaTurn(A.a,Math.atan2(E.sy-A.p.y,E.sx-A.p.x)),-C.chT*Math.PI/180*dt,C.chT*Math.PI/180*dt)*(A.by?0:1);const v=C.chV*dt;A.p.x+=Math.cos(A.a)*v;A.p.y+=Math.sin(A.a)*v;A.d+=v;const o=seaO(A.p.x,A.p.y);seaRide(G,A,o,1,dt);seaFoam(A.p.x-Math.cos(A.a)*60,A.p.y-Math.sin(A.a)*60,40,1.4,1);if((A.w_=(A.w_||0)-dt)<=0){A.w_=.04;for(const q of[-1,1])E.WK.push({x:A.p.x+Math.cos(A.a)*110-Math.sin(A.a)*q*50,y:A.p.y+Math.sin(A.a)*110+Math.cos(A.a)*q*50,vx:-Math.sin(A.a)*q*90,vy:Math.cos(A.a)*q*90,l:1.5,k:1.3,n:0})}
   // does his snout meet her side?
   const q=seaD(o[0]+Math.cos(A.a)*90,o[1]+Math.sin(A.a)*90),nu=cl(q[0],-185,185),d=Math.hypot(q[0]-nu,q[1]);
   // (a third of a length off it is settled: where will he cross her keel? past her end: he goes down under it, and his bow wave shoves her on)
   if(!A.dec&&d<330){const r=A.a-b.a,w0=Math.cos(r)*C.chV-b.f,w1=Math.sin(r)*C.chV,u=q[0]+w0*(Math.abs(w1)>20?-q[1]/w1:0);A.dec=Math.abs(u)<SEAL/2-6?1:2;if(A.dec==2){const s=u<0?1:-1,P_=E.pull||{x:0,y:0};P_.x+=Math.cos(b.a)*95*s;P_.y+=Math.sin(b.a)*95*s;E.pull=P_;b.pw-=s*.7}}
   if(A.dec==2)A.lo=Math.min(1,(A.lo||0)+dt*4);if(!A.by&&A.dec==1&&Math.abs(q[1])<seaHw(seaT(nu))+30){A.by=1;const du=[Math.cos(A.a-b.a),Math.sin(A.a-b.a)];shk=1;sfx('seacrunch',o[0],o[1]);sfx('seaslam',o[0],o[1]);seaSmite(0,0,9999,C.chD,{d:88,dir:du,in:Math.max(1,C.chD-1)});b.rw+=du[1]*2.9;b.hw+=60;b.r+=(nu>0?1:-1)*du[1]*.8;const P_=E.pull||{x:0,y:0};P_.x+=Math.cos(A.a)*330;P_.y+=Math.sin(A.a)*330;E.pull=P_;seaSplash(A.p.x+Math.cos(A.a)*80,A.p.y+Math.sin(A.a)*80,LMX?50:120,330,110);A.got=1;FT.push({x:SEAC0[0],y:SEAC0[1]-110,t:'RAMMED!',c:'#ff7a5c',l:1.3});seaSt(A,5);return 0}
   if(A.by&&A.d<A.dE||!A.by&&d<150){if(!A.dE)A.dE=A.d+330}if(!A.by&&A.d>40&&(o[0]-SEAC0[0])*Math.cos(A.a)+(o[1]-SEAC0[1])*Math.sin(A.a)>150&&!A.pass){A.pass=1;A.dE=A.d+300;if(!A.got)seaCall('miss')}
   if(A.d>(A.dE||C.chX*2.4)){A.i++;A.p=null;A.by=A.pass=A.dE=A.dec=A.lo=0;if(A.i<A.n&&!A.got)seaSt(A,3);else seaSt(A,4)}return 0}
  if(A.s==5){// (she stops him dead: he bounces off, shakes his head, sinks)
   const v=-190*Math.exp(-A.t*3.4)*dt;A.p.x+=Math.cos(A.a)*v+G.mx*.9;A.p.y+=Math.sin(A.a)*v+G.my*.9;const o=seaO(A.p.x,A.p.y);seaRide(G,A,o,1,dt);H.h-=Math.max(0,A.t-.55)*430;H.yaw=A.a+Math.sin(A.t*21)*.10*Math.max(0,1-A.t);H.lid=.8;H.jaw=.2;if(A.t>1.15){A.i=A.n;A.p=null;seaSt(A,4)}return 0}
  if(A.s==3){H.h-=dt*260;if(A.t>.7)seaSt(A,1);return 0}
  if(A.s==4){// tired: he comes up beside her with the hiccups
   if(!A.up){A.up=1;const x=H.x-SEAC0[0],y=H.y-SEAC0[1];G.fi=seaTurn(0,Math.atan2(y>40?-Math.abs(y)*.3:y,x||.01));const r=seaExt(G.fi)+330;G.x=SEAC0[0]+Math.cos(G.fi)*r;G.y=SEAC0[1]+Math.sin(G.fi)*r;H.x=G.x;H.y=G.y;H.h=-460;H._h=0;G.wet=2;A.own=0}
   A.stay=0;G.dep=0;const hk=Math.max(0,Math.sin(A.t*4.2));P.jaw=.2+hk*hk*.6;P.h+=hk*hk*26-30;P.pit=-.62-hk*.1;P.lid=.35;P.brow=-.25;P.ear=.2+hk*.5;P.w=6;if(A.t>.5&&!A.op){A.op=1;seaOpen(G,'head',C.chS,'HICCUPS!')}if(A.t>.4&&(A.hc=(A.hc||0)-dt)<=0){A.hc=1.5;sfx('gillhic',H.x,H.y)}return A.t>C.chS+.5}return 1},
 e(G){G.dep=0}};
// where one has to head from p at speed v to meet her, if she goes on as she does (k: how well he guesses)
const seaAim=(p,v,b,k)=>{let t=0;for(let i=0;i<3;i++)t=Math.hypot(SEA.sx+b.vx*t*k-p.x,SEA.sy+b.vy*t*k-p.y)/v;return{x:SEA.sx+b.vx*t*k,y:SEA.sy+b.vy*t*k}};
// flat in the water, the comb up like a sail, mouth open
function seaRide(G,A,o,u,dt){const H=G.hd;H.x=o[0];H.y=o[1];H.h=seaMix(-330,-62,u)-(A.lo||0)*112+Math.sin(SEA.t*7)*7;H.yaw=A.a;H.pit=-.06;H.rol=Math.sin(SEA.t*5)*.05;H.jaw=.35+.2*Math.sin(SEA.t*6);H.lid=0;H.ear=.05;H.brow=.7;H.ex=H.ey=0;for(const k of SEAPK)H['_'+k]=0;G.x=o[0]-Math.cos(A.a)*150;G.y=o[1]-Math.sin(A.a)*150;const s=seaS(o[0]+Math.cos(A.a)*150,o[1]+Math.sin(A.a)*150);if(u>.6&&A.s==2&&Math.random()<dt*70)seaDrop(s[0],s[1],-30,Math.cos(A.a)*80+rnd(-90,90),Math.sin(A.a)*80+rnd(-90,90),rnd(60,220),4,2)}

// is the wheelhouse between a place of the world and somebody?
const seaLeeOf=(m,p)=>{for(let i=1;i<20;i++){const k=i/20,q=seaD(m[0]+(p.x-m[0])*k,m[1]+(p.y+SEAF-m[1])*k);if(seaHouse(q[0],q[1],-2))return 1}return 0};
// ----- the jet: he gargles, then a beam of water along the deck. Behind or in the wheelhouse one is dry -----
SEAK.jet={b(G,A){seaCall('jet');sfx('gillgargle',G.hd.x,G.hd.y);const Q=seaWho(G),f=Q?seaFeet(Q):[0,0];A.d=f[0]>0?1:-1;A.u0=-A.d*0+(A.d>0?196:-196);A.u1=-A.u0},
 u(G,A,dt,P){const C=SEAC,H=G.hd,E=SEA;const mo=()=>{const f=seaFrame(H.yaw,H.pit,H.rol||0);return seaAt(f,[H.x,H.y,H.h],[36,0,-6-H.jaw*6],SEAGZ)};
  if(A.s==0){const u=A.t/C.jtW;A.kk=u;A.at=seaW(A.u0,0);P.h+=40+Math.sin(SEA.t*30)*3;P.pit=-.5-u*.2;P.jaw=.18+.12*Math.abs(Math.sin(SEA.t*26));P.brow=.5;P.ear=.9;P.lid=.3;P.w=6;G.glow=1+u*1.6;if(Math.random()<dt*40){const m=mo(),s=seaS(m[0],m[1]);seaDrop(s[0],s[1],m[2],rnd(-70,70),rnd(10,80),rnd(20,120),3,2)}if(A.t>=C.jtW){seaSt(A,1);sfx('gilljet',H.x,H.y)}return 0}
  if(A.s==1){const u=Math.min(1,A.t/C.jtT),uu=seaMix(A.u0,A.u1,u),p=seaW(uu,Math.sin(u*9)*14);A.at=p;P.h+=30;P.pit=-.34;P.jaw=.62;P.brow=.7;P.ear=1;P.w=9;P.yaw=1.5708+cl(seaTurn(1.5708,Math.atan2(p[1]-H.y,p[0]-H.x)),-1.2,1.2);const m=mo();A.m3=m;if((A.sn=(A.sn||0)-dt)<=0){A.sn=.5;sfx('gilljet',p[0],p[1],.9)}
   // the beam from his mouth to where it strikes, on over the far rail; the house stops it
   const a=Math.atan2(p[1]-m[1],p[0]-m[0]),L=Math.hypot(p[0]-m[0],p[1]-m[1])+170,ca=Math.cos(a),sa=Math.sin(a);let e=L;for(let r=40;r<L;r+=6){const q=seaD(m[0]+ca*r,m[1]+sa*r);if(seaHouse(q[0],q[1],2)){e=r;break}}{const hi=A.hi||(A.hi=[]);hi.unshift(a);if(hi.length>16)hi.pop();A.b={x:m[0],y:m[1],h:m[2],a,l:e,L,stop:e<L,cut:e/L,rp:Math.hypot(p[0]-m[0],p[1]-m[1]),hi};if(e>=L)seaWet(...seaD(m[0]+ca*(A.b.rp-30),m[1]+sa*(A.b.rp-30)),C.jtB*1.5)}b2(e<L?e:A.b.rp,ca,sa,m,dt);
   for(const p_ of PL){if(!alive(p_))continue;const f=[p_.x-m[0],p_.y+SEAF-m[1]],al=f[0]*ca+f[1]*sa,ac=Math.abs(-f[0]*sa+f[1]*ca);if(al<0||al>e+10||ac>C.jtB+9||!seaOut(p_)||seaLeeOf(m,p_))continue;if(p_.inv<=0){hitP(p_,C.jtD,null)}const w=seaD(SEAC0[0]+ca,SEAC0[1]+sa),q=seaFeet(p_),n=seaKeep(q[0]+w[0]*C.jtP*dt,q[1]+w[1]*C.jtP*dt,9);seaPut(p_,n[0],n[1])}
   for(const z of zs)if(z.brd&&z.hp>0){const f=[z.x-m[0],z.y+SEAF-m[1]],al=f[0]*ca+f[1]*sa;if(al>0&&al<e+10&&Math.abs(-f[0]*sa+f[1]*ca)<C.jtB+9)hurt(z,60*dt,0,0)}
   if(u>=1){seaSt(A,2);A.b=null;G.glow=1;seaOpen(G,'head',C.jtS,'OUT OF WATER!')}return 0}
  P.jaw=.75+.15*Math.sin(A.t*10);P.lid=.5;P.brow=-.2;P.h-=16;P.pit=-.5;if((A.pa=(A.pa||0)-dt)<=0){A.pa=.5;sfx('gillbreath',H.x,H.y,.5)}return A.t>=C.jtS;
  function b2(e,ca,sa,m,dt_){const n=LMX?30:80;for(let i=0;i<n*dt_;i++){const x=m[0]+ca*e,y=m[1]+sa*e,s=seaS(x,y);seaDrop(s[0],s[1],8,rnd(-130,130)-ca*60,rnd(-130,130)-sa*60,rnd(40,200),Math.random()<.4?5:3,2)}}},
 e(G,A){A.b=null;G.glow=1}};

// ----- the tail: up on the far side, and flat across the deck -----
SEAK.tail={b(G,A){A.n=G.md>2?Math.max(1,Math.round(SEAC.tl3)):1;A.i=0;seaCall('tail')},
 u(G,A,dt,P){const C=SEAC,E=SEA,b=E.b;P.h+=20;P.brow=.6;P.jaw=.25;{const w=A.u==null?0:A.u>0?-1:1,c=Math.cos(b.a)*w*(A.u>-30&&A.u<30?1:.8),n=Math.sin(b.a)*w;P.x+=c*165;P.y+=n*100-20}
  if(A.s==0){if(!A.q){const Q=seaWho(G),f=Q?seaFeet(Q):[-60,0],u=seaHouse(f[0],f[1],8)?(Math.random()<.5?-8:150):f[0];A.q=Q||PL[0];A.u=cl(u,-160,160);if(A.u>14&&A.u<144)A.u=A.u<79?10:148;A.sd=(G.x-SEAC0[0])*-Math.sin(b.a)+(G.y-SEAC0[1])*Math.cos(b.a)>0?1:-1;const w=seaW(A.u,A.sd*210);G.T={on:1,x:w[0],y:w[1],h:-90,tx:w[0],ty:w[1],th:-200,ux:0,uy:0,up:1.7,dn:.2,fo:.6,arch:30};const s=seaS(w[0],w[1]);seaSplash(s[0],s[1],LMX?24:60,280,90);sfx('seaup',w[0],w[1])}
   const T=G.T,fix=A.t>C.tlW-.4;if(!fix&&alive(A.q)){let u=seaFeet(A.q)[0];u=cl(u,-160,160);if(u>14&&u<144)u=A.u<79?10:148;A.u+=cl(u-A.u,-60*dt,60*dt)}A.kk=A.t/C.tlW;const r=seaW(A.u,A.sd*205),m=seaW(A.u,A.sd*60),t=seaW(A.u,A.sd*(fix?196:150)),k=1-Math.exp(-dt*9);T.x+=(r[0]-T.x)*k;T.y+=(r[1]-T.y)*k;T.h=-90;T.tx+=(t[0]-T.tx)*k;T.ty+=(t[1]-T.ty)*k;T.th+=((fix?330:285)+Math.sin(E.t*6)*10-T.th)*k;const dx=m[0]-r[0],dy=m[1]-r[1],l=Math.hypot(dx,dy)||1;T.ux=dx/l;T.uy=dy/l;T.up=1.9;T.dn=.5;T.fo=.3;
   if(A.t>=C.tlW){seaSt(A,1);A.f={tx:T.tx,ty:T.ty,th:T.th};sfx('swoosh',m[0],m[1])}return 0}
  const T=G.T,r=seaW(A.u,A.sd*205),far=seaW(A.u,-A.sd*112);T.x=r[0];T.y=r[1];{const dx=far[0]-r[0],dy=far[1]-r[1],l=Math.hypot(dx,dy)||1;T.ux=dx/l;T.uy=dy/l}
  if(A.s==1){const u=Math.min(1,A.t/.14),e=u*u;T.tx=seaMix(A.f.tx,far[0],e);T.ty=seaMix(A.f.ty,far[1],e);T.th=seaMix(A.f.th,26,e);T.up=seaMix(1.9,.75,e);T.dn=seaMix(.5,-.5,e);T.fo=seaMix(.3,.8,e);T.h=seaMix(-90,-70,e);if(u>=1){seaSt(A,2);seaSmite(A.u,0,0,C.tlD,{d:C.tlP,test:(u_,v_)=>Math.abs(u_-A.u)<C.tlB+5&&!seaHouse(u_,v_,0)});seaKnock(A.u,-A.sd*40,46);shk=Math.max(shk,.7);const m=seaW(A.u,0);sfx('seaslam',m[0],m[1]);seaSplinter(m[0],m[1],LMX?12:30);for(let i=0;i<4;i++){const p=seaW(A.u,-60+i*40);for(let j=0;j<5;j++)pt.push({x:p[0],y:p[1],vx:rnd(-150,150),vy:rnd(-120,60),l:.4,c:j%2?'#cfe6ea':'#8f6d4b'})}seaOpen(G,'tail',.9,'HIT IT!')}return 0}
  if(A.s==2){T.tx=far[0];T.ty=far[1]+Math.sin(A.t*20)*2;T.th=24+Math.max(0,.2-A.t)*60;T.up=.75;T.dn=-.5;if(A.t>.85)seaSt(A,3);return 0}
  {const u=Math.min(1,A.t/.6),e=u*u,g=seaW(A.u,A.sd*250);T.tx=seaMix(far[0],g[0],e);T.ty=seaMix(far[1],g[1],e);T.th=seaMix(24,-190,e)+Math.sin(u*3.14)*90;T.up=1;if(u>=1){const s=seaS(g[0],g[1]);seaSplash(s[0],s[1],20,170,60);G.T=null;A.i++;A.q=null;if(A.i<A.n){seaSt(A,0);return 0}return 1}}return 0},
 e(G){G.T=null}};

// ----- he has pulled the plug: a whirlpool, and his mouth is the drain. Full speed outward -----
SEAK.whirl={b(G,A){G.whA=G.t;seaCall('whirl');sfx('gillbreath',G.hd.x,G.hd.y)},
 u(G,A,dt,P){const E=SEA,C=SEAC,b=E.b,H=G.hd;
  if(A.s==0){G.dep=1;P.pit=.7;P.w=3.6;if(!A.sp&&H.h<10){A.sp=1;const q=seaS(H.x,H.y+60);seaSplash(q[0],q[1],LMX?30:70,260,130);sfx('seadip',H.x,H.y);sfx('seaplug',H.x,H.y)}if(A.t<1)return 0;seaSt(A,1);
   // its middle: ahead of her to one side, so she has to turn away from it
   const a=b.a+(Math.random()<.5?-1:1)*(.75+Math.random()*.6),r=C.whX;E.wh={x:E.sx+Math.cos(a)*r,y:E.sy+Math.sin(a)*r,r:40,R:C.whR,k:0,t:0,s:Math.random()<.5?-1:1};A.own=1;A.stay=1;return 0}
  const w=E.wh;if(!w)return 1;w.t+=dt;const T=C.whT,end=A.s==2;w.k=end?Math.max(0,w.k-dt*1.1):Math.min(1,w.k+dt/1.5);w.r=w.R*(.35+.65*seaIO(w.k));const o=seaO(w.x,w.y),dx=o[0]-SEAC0[0],dy=o[1]-SEAC0[1],d=Math.hypot(dx,dy)||1,in_=cl(1-d/(w.R*1.25),0,1),F=C.whF*w.k*(in_>0?.55+.75*in_:0);
  // it draws her in, and round with it
  E.flow={x:dx/d*F-dy/d*F*.45*w.s,y:dy/d*F+dx/d*F*.45*w.s};b.r+=w.s*in_*w.k*dt*.5;const pu=seaD(SEAC0[0]+dx/d,SEAC0[1]+dy/d);b.kp+=(-pu[0]*.10*in_*w.k-b.kp)*dt*3;b.kr+=(-pu[1]*.13*in_*w.k-b.kr)*dt*3;shk=Math.max(shk,.05+in_*.12*w.k);
  // his mouth in the middle of it
  G.x=o[0];G.y=o[1]-30;H.x=o[0];H.y=o[1]+40;H.h=seaMix(-420,-34-150*seaIO((250-d)/170),seaIO(w.k))+Math.sin(E.t*3)*6;H.yaw=1.5708+Math.sin(E.t*.9)*.25;H.pit=-1.32;H.jaw=.8+.2*Math.sin(E.t*5);H.ear=.8;H.lid=.05;H.brow=.6;H.rol=Math.sin(E.t*1.3)*.1;for(const k of SEAPK)H['_'+k]=0;
  if(w.k>.6&&!end&&!A.op){A.op=1;seaOpen(G,'head',T-1.2,'DOWN HIS THROAT!')}
  if(d<C.whK+70&&w.k>.5){A.cd=(A.cd||0)-dt;if(A.cd<=0){A.cd=1.5;A.n=(A.n||0)+1;seaSmite(0,0,9999,C.whD,{d:36,dir:[rnd(-1,1),rnd(-1,1)],in:C.whD});sfx('seacrunch',o[0],o[1],.8);shk=.7;if(A.n>=C.whN&&!end){// enough: he spits her out
    const P_=E.pull||{x:0,y:0};P_.x-=dx/d*620;P_.y-=dy/d*620;E.pull=P_;seaSt(A,2);G.op=null;sfx('seaglug',o[0],o[1]);FT.push({x:SEAC0[0],y:SEAC0[1]-110,t:'PTOOEY!',c:'#9be860',l:1.4});seaSplash(w.x,w.y,LMX?30:80,300,120);seaCall('spit');return 0}}}
  if((A.sn=(A.sn||0)-dt)<=0){A.sn=.9;sfx('seawhirl',o[0],o[1],.5+w.k*.5)}
  if(!end&&(w.t>T||A.cd<0&&w.t>T*.75)){seaSt(A,2);G.op=null;sfx('gillgargle',o[0],o[1])}
  if(end&&w.k<=0){E.wh=null;E.flow=null;A.own=0;A.stay=0;G.dep=0;G.fi=-1.57;const r=seaExt(G.fi)+380;G.x=SEAC0[0];G.y=SEAC0[1]-r;H.x=G.x;H.y=G.y;H.h=-460;H._h=0;G.wet=2;return 1}return 0},
 e(G){SEA.wh=null;SEA.flow=null;G.dep=0}};

// (split screen: who was out is hauled aboard again now: there is no next wave out here to wait for)
function seaFish(){let n=0;for(const p of PL)if(p.dead){p.dead=0;p.dn=0;p.rv=0;p.rt=0;p.hp=Math.max(1,Math.ceil(p.mx*.5));p.inv=3;p.bn=0;p.eat=null;p.fl_=null;seaPut(p,-120+24*n++,-18+12*n);FT.push({x:p.x,y:p.y-40,t:'FISHED OUT!',c:'#9be860',l:1.8});sfx('seahook',p.x,p.y)}}
// ----- between two moods: he bellows, and the weather listens -----
SEAK.roar={b(G,A){seaFish();sfx('gillroar',G.hd.x,G.hd.y);seaCall(G.md==2?'m2':'m3');SEA.wT=G.md==2?.55:1;if(G.Z.face)G.Z.face.iv=0;A.fl=0},
 u(G,A,dt,P){const u=A.t;P.h+=60;P.pit=-.86;P.jaw=u>.25&&u<1.5?1:.3;P.ear=1;P.brow=.8;P.w=7;P.rol=Math.sin(u*26)*.03;if(u>.25&&u<1.5){shk=Math.max(shk,.28);if(!A.fl){A.fl=1;seaFlash(1)}const m=seaS(G.hd.x,G.hd.y+120);if(Math.random()<dt*60)seaDrop(m[0]+rnd(-60,60),m[1],G.hd.h+90,rnd(-160,160),rnd(60,260),rnd(-20,120),4,2)}return u>1.9}};
