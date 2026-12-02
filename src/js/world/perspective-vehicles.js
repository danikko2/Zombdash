//# world/perspective-vehicles.js — the cars in the 2.5D view as 3D models: sedans, pickups and the camper van
// The owner's mock-ups (Dec 1 2026), made the game: on a 2.5D map a sedan, a pickup or the camper van is not its picture stacked up
// (perspective-props.js) but a model built from a side profile pushed out across its width, with pictures on its faces: a body,
// a narrower cabin with sloped glass and pillars on a car, the bed on a pickup, bumpers and mirrors, and tyres that show only
// through the wheel arches cut in its sides (never through the body). The camper van is cream with a blue stripe, rust spots, a
// big windscreen and a roof rack with a crate and a duffel bag strapped on (the owner's picture). Each one is drawn among the
// furniture (pvAfter), hidden behind the walls nearer the camera and painted into a cached picture like them; only its soft
// shadow goes into the background. What blocks moving is unchanged (the vehicle's collision boxes, maps/highway.js hwCol).
// Other kinds (police cars, SUVs...) still stand up the old way.
// functions only: pvPropAdd (perspective-props.js) calls pvVehAdd while a 2.5D map is painted; pvAfter draws the models
const PVVK={sedan:1,pickup:1,camper:1};
const pvvAdd=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],pvvMul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const pvvMk=(w,h,fn)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));fn(c.getContext('2d'),c.width,c.height);return c};
const PVVO='#26232b';
// a colour lighter (k>1) or darker (k<1)
function pvvHx(h,k){const n=parseInt(String(h).slice(1),16)||0;let r=n>>16,g=n>>8&255,b=n&255;const t=k>1?k-1:0,f=Math.min(k,1);r=r*f+(255-r*f)*t;g=g*f+(255-g*f)*t;b=b*f+(255-b*f)*t;
 return'#'+[r,g,b].map(v=>Math.max(0,Math.min(255,v|0)).toString(16).padStart(2,'0')).join('')}
// a vehicle's frame: s along it (0 = the back, L = the front), t across, h up; f = the way the front points
function pvvFrame(x,y,f,L){const l=[-f[1],f[0]];return{f,l,W3:(s,t,h)=>[x+(s-L/2)*f[0]+t*l[0],y+(s-L/2)*f[1]+t*l[1],h],V3:(ds,dt,dh)=>[ds*f[0]+dt*l[0],ds*f[1]+dt*l[1],dh]}}
// a side profile [[s,h]...] pushed out across t0..t1: both sides (one picture, its top-left at s0 and the top) and a strip along each
// edge; edges[i] = {tex, vert (a vertical end: its picture upright), col}
function pvvExtrude(Fr,P,t0,t1,side,edges){const{W3,V3}=Fr,F=[],cs=P.reduce((a,p)=>a+p[0],0)/P.length,ch=P.reduce((a,p)=>a+p[1],0)/P.length,top=Math.max(...P.map(p=>p[1])),s0=Math.min(...P.map(p=>p[0]));
 for(const t of[t0,t1])F.push({P:P.map(p=>W3(p[0],t,p[1])),n:V3(0,t>0?1:-1,0),tex:side.tex,col:side.col,O:W3(s0,t,top),Ua:V3(1,0,0),Va:[0,0,-1],side:t>0?1:-1});
 for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],ds=b[0]-a[0],dh=b[1]-a[1],len=Math.hypot(ds,dh);let ns=dh/len,nh=-ds/len;if(((a[0]+b[0])/2-cs)*ns+((a[1]+b[1])/2-ch)*nh<0){ns=-ns;nh=-nh}
  const e=edges[i]||{},fc={P:[W3(a[0],t0,a[1]),W3(b[0],t0,b[1]),W3(b[0],t1,b[1]),W3(a[0],t1,a[1])],n:V3(ns,0,nh),col:e.col||side.body};
  if(e.tex){fc.tex=e.tex;fc.Ua=V3(0,(t1-t0)/e.tex.width,0);if(e.vert){fc.O=W3(a[0],t0,Math.max(a[1],b[1]));fc.Va=[0,0,-Math.abs(dh)/e.tex.height]}else{fc.O=W3(a[0],t0,a[1]);fc.Va=pvvAdd(V3(ds/e.tex.height,0,0),[0,0,dh/e.tex.height])}}
  F.push(fc)}return F}
// a box s0..s1 × t0..t1 × h0..h1: its top and four sides (tx: pictures for the top and the sides)
function pvvBox(Fr,s0,s1,t0,t1,h0,h1,top,side,tx){const{W3,V3}=Fr,F=[],tt=tx&&tx.top;
 F.push({P:[W3(s0,t0,h1),W3(s1,t0,h1),W3(s1,t1,h1),W3(s0,t1,h1)],n:[0,0,1],col:top,tex:tt,O:W3(s0,t0,h1),Ua:V3(0,(t1-t0)/(tt?tt.width:1),0),Va:V3((s1-s0)/(tt?tt.height:1),0,0)});
 for(const[a,b,n]of[[[s0,t0],[s0,t1],V3(-1,0,0)],[[s1,t1],[s1,t0],V3(1,0,0)],[[s1,t0],[s0,t0],V3(0,-1,0)],[[s0,t1],[s1,t1],V3(0,1,0)]]){const fc={P:[W3(a[0],a[1],h0),W3(b[0],b[1],h0),W3(b[0],b[1],h1),W3(a[0],a[1],h1)],n,col:side},st=tx&&tx.side;
  if(st){fc.tex=st;fc.O=W3(a[0],a[1],h1);fc.Ua=pvvMul(V3(b[0]-a[0],b[1]-a[1],0),1/st.width);fc.Va=[0,0,-(h1-h0)/st.height]}F.push(fc)}return F}
// the wheel arches cut in a side at t, for the wheels at WH (radius R, the body's bottom at hb)
function pvvArches(Fr,WH,R,hb,t){return WH.map(s=>{const r=R+2,P=[];for(let i=0;i<=14;i++){const a=i/14*Math.PI;P.push(Fr.W3(s+Math.cos(a)*r,t,Math.max(hb,R+Math.sin(a)*r)))}return P})}
// drawing in a frame: which faces turn to the camera (its eye over the middle of the view), back to front, pictures on the faces in
// thin bands (they follow the perspective), shaded by which way they face like the walls (pvLit)
function pvvPainter(g,c,Z,pr){const P3=p=>pr(p[0],p[1],p[2]),eye=[c.x,c.y,Z];
 const faces=(p,n)=>(eye[0]-p[0])*n[0]+(eye[1]-p[1])*n[1]+(eye[2]-p[2])*n[2]>1e-6,vis=F=>faces(F.P[0],F.n);
 const dist=F=>{let x=0,y=0,z=0;for(const p of F.P){x+=p[0];y+=p[1];z+=p[2]}const n=F.P.length;return Math.hypot(x/n-eye[0],y/n-eye[1],z/n-eye[2])};
 const path=(Q,H)=>{g.beginPath();Q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();if(H)for(const h of H){const q=h.map(P3);g.moveTo(q[q.length-1][0],q[q.length-1][1]);for(let i=q.length-2;i>=0;i--)g.lineTo(q[i][0],q[i][1]);g.closePath()}};
 const shade=n=>{if(n[2]>.6)return 0;const h=Math.hypot(n[0],n[1])||1;return Math.max(0,1-pvLit(n[0]/h,n[1]/h))*.9*(1-Math.max(0,n[2]))+.03};
 const drawF=F=>{const Q=F.P.map(P3);path(Q,F.holes);
  if(F.tex){g.save();g.clip('evenodd');const T=F.tex,tw=T.width,th=T.height,N=Math.max(1,Math.ceil(th/5));
   for(let i=0;i<N;i++){const v0=th*i/N,v1=th*(i+1)/N,A=P3(pvvAdd(F.O,pvvMul(F.Va,v0))),B=P3(pvvAdd(pvvAdd(F.O,pvvMul(F.Ua,tw)),pvvMul(F.Va,v0))),C=P3(pvvAdd(F.O,pvvMul(F.Va,v1)));
    g.save();g.transform((B[0]-A[0])/tw,(B[1]-A[1])/tw,(C[0]-A[0])/(v1-v0),(C[1]-A[1])/(v1-v0),A[0],A[1]);g.drawImage(T,0,v0,tw,v1-v0,0,-.3,tw,v1-v0+.6);g.restore()}
   g.restore();path(Q,F.holes)}else{g.fillStyle=F.col||'#888';g.fill('evenodd')}
  const k=shade(F.n);if(k>0){g.fillStyle='rgba(22,18,28,'+k.toFixed(3)+')';g.fill('evenodd')}g.strokeStyle='rgba(32,28,36,.28)';g.lineWidth=.5;g.stroke()};
 const list=L=>{for(const F of L.filter(vis).sort((a,b)=>dist(b)-dist(a)))drawF(F)};
 // things fixed to one face of the body (bumpers, mirrors): before the body when that face turns away, after it when it shows
 const fixed=(G,after)=>{for(const[p,n,draw]of G)if(faces(p,n)==after)draw()};
 // the tyres (both sides) and the dark wells, before the body: they show only through its arches and below it
 const wheels=(Fr,W,WH,R,hb)=>{const{W3,V3}=Fr,near=faces(W3(0,W/2,20),V3(0,1,0))?1:-1;
  const disc=(s,t,r,col)=>{g.fillStyle=col;g.beginPath();for(let i=0;i<=22;i++){const a=i/22*Math.PI*2,p=P3(W3(s+Math.cos(a)*r,t,R+Math.sin(a)*r));i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.closePath();g.fill()};
  const tyre=(s,t,d)=>{for(let k=6;k>=0;k--)disc(s,t-d*k,R,k?'#1b191d':'#26232a');disc(s,t+d*.3,R*.55,'#7e838b');disc(s,t+d*.4,R*.42,'#a9aeb6');disc(s,t+d*.5,R*.14,'#3a3d44')};
  for(const s of WH)tyre(s,-near*(W/2-1.5),-near);
  for(const s of WH){const t=near*(W/2-.2),r=R+2;g.fillStyle='rgba(16,13,18,.92)';g.beginPath();for(let i=0;i<=14;i++){const a=i/14*Math.PI,p=P3(W3(s+Math.cos(a)*r,t,R+Math.sin(a)*r));i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}
   const a=P3(W3(s-r,t,hb)),b=P3(W3(s+r,t,hb));g.lineTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.closePath();g.fill()}
  for(const s of WH)tyre(s,near*(W/2-1.2),near)};
 return{g,P3,list,fixed,wheels}}

// ---- the camper van (kind 'camper'), back doors shut ----
function pvvCamper(v){const L=100,W=46,HR=58,R=9,Fr=pvvFrame(v.x,v.y,[Math.cos(v.a),Math.sin(v.a)],L),{W3,V3}=Fr;let seed=11+((v.x*7+v.y*3)|0)%97;
 const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},rust=(q,w,h,n,y0)=>{for(let i=0;i<n;i++){const x=rnd()*w|0,y=y0+(rnd()*h|0);q.fillStyle='#b9733b';q.fillRect(x,y,2+(rnd()*3|0),1);if(rnd()<.6)q.fillRect(x+(rnd()<.5?0:1),y+1,1,1)}};
 const win=(q,x0,x1,y0,y1)=>{q.fillStyle=PVVO;q.fillRect(x0-1,y0-1,x1-x0+2,y1-y0+2);q.fillStyle='#3b3e47';q.fillRect(x0,y0,x1-x0,y1-y0);q.fillStyle='rgba(255,255,255,.14)';q.fillRect(x0+1,y0+1,Math.max(1,(x1-x0)/3|0),1)};
 const CR='#e8dcbf',CRd='#cdbd99',BLU='#4d6fa3',WS='#a3d6ec',DK='#34353b',BM='#4a4b52',T={};
 T.side=pvvMk(L,HR,(q,w,h)=>{const u=hh=>HR-hh;q.fillStyle=CR;q.fillRect(0,0,w,h);q.fillStyle=CRd;q.fillRect(0,u(13),w,4);q.fillStyle=BLU;q.fillRect(0,u(27),w,5);q.fillStyle=PVVO;q.fillRect(58,u(55),1,43);q.fillRect(0,u(9.5),w,1);
  win(q,38,54,u(46),u(36));win(q,62,72,u(46),u(36));q.fillStyle=PVVO;q.fillRect(56,u(31),3,1);q.fillRect(73,u(31),3,1);q.fillStyle=WS;q.fillRect(78,u(52),10,16);q.fillStyle='rgba(255,255,255,.35)';q.fillRect(80,u(50),1,10);
  rust(q,w,30,3,10);q.fillStyle='#f2d36a';q.fillRect(w-3,u(23),3,5);q.fillStyle='#d8403a';q.fillRect(0,u(31),2,9)});
 T.rear=pvvMk(W,44,(q,w,h)=>{q.fillStyle=CR;q.fillRect(0,0,w,h);q.fillStyle=BLU;q.fillRect(0,h-18,w,5);q.fillStyle=CRd;q.fillRect(0,h-4,w,4);q.fillStyle=PVVO;q.fillRect(w/2|0,1,1,h-2);win(q,4,w/2-3,5,15);win(q,w/2+3,w-4,5,15);
  q.fillStyle=PVVO;q.fillRect(w/2-4,h-22,2,1);q.fillRect(w/2+2,h-22,2,1);q.fillStyle='#d8403a';q.fillRect(1,h-25,3,10);q.fillRect(w-4,h-25,3,10);q.fillStyle='#ff8a5a';q.fillRect(1,h-25,3,2);q.fillRect(w-4,h-25,3,2)});
 T.front=pvvMk(W,16,(q,w,h)=>{q.fillStyle=CR;q.fillRect(0,0,w,h);q.fillStyle=BLU;q.fillRect(0,h-13,w,4);q.fillStyle=PVVO;q.fillRect(12,3,w-24,9);q.fillStyle='#55575e';for(let y=4;y<11;y+=2)q.fillRect(13,y,w-26,1);
  q.fillStyle='#f2d36a';q.fillRect(2,3,7,5);q.fillRect(w-9,3,7,5);q.fillStyle='#fff6c8';q.fillRect(3,4,3,2);q.fillRect(w-8,4,3,2)});
 T.roof=pvvMk(W,L,(q,w,h)=>{q.fillStyle=CR;q.fillRect(0,0,w,h);q.fillStyle='rgba(0,0,0,.07)';for(let y=4;y<h;y+=6)q.fillRect(2,y,w-4,1)});
 T.hood=pvvMk(W,10,(q,w,h)=>{q.fillStyle=CR;q.fillRect(0,0,w,h);q.fillStyle='rgba(0,0,0,.12)';q.fillRect(4,0,1,h);q.fillRect(w-5,0,1,h)});
 T.glass=pvvMk(W,28,(q,w,h)=>{q.fillStyle=PVVO;q.fillRect(0,0,w,h);q.fillStyle=WS;q.fillRect(2,2,w-4,h-4);q.fillStyle='rgba(255,255,255,.45)';for(let i=0;i<7;i++)q.fillRect(8+i,4+i*2,2,2);q.fillRect(30,5,1,12);q.fillStyle='rgba(30,60,90,.25)';q.fillRect(2,h-8,w-4,6)});
 T.crate=pvvMk(20,16,(q,w,h)=>{q.fillStyle='#6f8240';q.fillRect(0,0,w,h);q.fillStyle='#55662f';for(let x=4;x<w;x+=5)q.fillRect(x,0,1,h);q.fillStyle='#8ea052';q.fillRect(0,0,w,1);q.fillStyle=PVVO;q.fillRect(0,h-1,w,1)});
 T.bag=pvvMk(28,20,(q,w,h)=>{q.fillStyle='#4469a8';q.fillRect(0,0,w,h);q.fillStyle='#3a5a92';q.fillRect(w/2|0,0,1,h);q.fillStyle='#6d8fd0';q.fillRect(2,2,w-4,1);q.fillStyle='#7a4a26';q.fillRect(9,0,2,h);q.fillRect(19,0,2,h)});
 const WH=[17,L-19],body=pvvExtrude(Fr,[[0,9],[0,53],[.6,55.8],[2.5,58],[L-31,58],[L-28,57.2],[L-15,33],[L-12,31],[L-4,28.5],[L-1,27],[L,24.5],[L,9]],-W/2,W/2,{tex:T.side,body:CR},
  {0:{tex:T.rear,vert:1},3:{tex:T.roof},5:{tex:T.glass},7:{tex:T.hood},10:{tex:T.front,vert:1}});
 for(const F of body)if(F.side){F.O=W3(0,F.side*W/2,HR);F.holes=pvvArches(Fr,WH,R,9,F.side*W/2)}
 // the bumpers, the mirrors, the roof rack with the crate and the bag
 const B_=pvvBox,G=[[W3(0,0,10),V3(-1,0,0),B_(Fr,-1.5,.5,-W/2+1,W/2-1,6,12,BM,BM)],[W3(L,0,10),V3(1,0,0),B_(Fr,L-.5,L+1.5,-W/2+1,W/2-1,6,12,BM,BM)],
  ...[1,-1].map(sg=>[W3(L-14,sg*W/2,40),V3(0,sg,0),[...B_(Fr,L-16,L-13,sg>0?W/2:-W/2-4,sg>0?W/2+4:-W/2,37,45,DK,DK),...B_(Fr,L-15.5,L-13,sg>0?W/2+1:-W/2-3.5,sg>0?W/2+3.5:-W/2-1,38,40,'#55575e','#55575e')]])];
 const RK=[];for(const sg of[1,-1]){RK.push(...B_(Fr,8,L-38,sg*(W/2-5)-1,sg*(W/2-5)+1,58,63,DK,DK));for(const s of[8,L-38])RK.push(...B_(Fr,s-1,s+1,sg*(W/2-5)-1,sg*(W/2-5)+1,58,63,DK,DK))}
 RK.push(...B_(Fr,12,32,-19,1,63,79,'#7d9048','#6f8240',{top:T.crate,side:T.crate}),...B_(Fr,36,57,-15,13,63,74,'#5079bd','#4469a8',{top:T.bag,side:T.bag}));
 return{L,W,H:80,draw:(g,c,Z,pr)=>{const D=pvvPainter(g,c,Z,pr),sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
  D.wheels(Fr,W,WH,R,9);D.fixed(G.map(([p,n,F])=>[p,n,()=>D.list(F)]),false);D.list(body);D.fixed(G.map(([p,n,F])=>[p,n,()=>D.list(F)]),true);D.list(RK);g.imageSmoothingEnabled=sm}}}

// ---- a sedan or a pickup, in its own colour ----
function pvvCar(v){const PK=v.k=='pickup',L=PK?94:80,W=PK?40:36,R=PK?9.5:8,hb=PK?11:9,col=v.c||'#8a8f96',dk=pvvHx(col,.78),GLS='#a6d4ee',CH='#b8bcc2',Fr=pvvFrame(v.x,v.y,[Math.cos(v.a),Math.sin(v.a)],L),{W3,V3}=Fr;
 const Pb=PK?[[0,hb],[0,30],[1,31],[44,31],[46,31.5],[48,32],[72,32],[84,30.5],[92,29],[94,26],[94,hb]]:[[0,hb],[0,21],[1.5,24],[4,25.5],[18,26],[60,26.5],[74,25],[78.5,23],[80,20],[80,hb]];
 const HT=PK?32:26.5,side=pvvMk(L,HT,(q,w,h)=>{const u=hh=>HT-hh;q.fillStyle=col;q.fillRect(0,0,w,h);q.fillStyle=dk;q.fillRect(0,u(hb+3),w,3);q.fillStyle=PVVO;q.fillRect(PK?71:42,u(HT-.5),1,HT-hb-2);
  q.fillStyle='#d8403a';q.fillRect(0,u(PK?28:21),2,PK?6:4);q.fillStyle='#ffa040';q.fillRect(w-2,u(PK?24:19),2,2);if(PK){q.fillStyle=dk;q.fillRect(2,u(29),40,1)}});
 const rear=pvvMk(W,PK?30-hb:21-hb,(q,w,h)=>{q.fillStyle=col;q.fillRect(0,0,w,h);q.fillStyle='#d8403a';q.fillRect(1,1,5,4);q.fillRect(w-6,1,5,4);q.fillStyle='#e8e2d0';q.fillRect(w/2-5,h-6,10,4);q.fillStyle=PVVO;q.fillRect(w/2-3,h-5,6,1);
  if(PK){q.fillStyle=dk;q.fillRect(2,7,w-4,1);q.fillStyle=PVVO;q.fillRect(w/2-2,3,4,1)}});
 const front=pvvMk(W,(PK?26:20)-hb,(q,w,h)=>{q.fillStyle=col;q.fillRect(0,0,w,h);q.fillStyle=PK?CH:PVVO;q.fillRect(9,1,w-18,h-3);q.fillStyle=PK?'#6a6f7a':'#45474e';for(let y=2;y<h-2;y+=2)q.fillRect(10,y,w-20,1);
  q.fillStyle='#f2e6b0';q.fillRect(2,1,6,4);q.fillRect(w-8,1,6,4);q.fillStyle='#fffbe0';q.fillRect(3,2,2,2);q.fillRect(w-7,2,2,2)});
 const hood=pvvMk(W,14,(q,w,h)=>{q.fillStyle=col;q.fillRect(0,0,w,h);q.fillStyle='rgba(0,0,0,.14)';q.fillRect(6,0,1,h);q.fillRect(w-7,0,1,h);q.fillStyle='rgba(255,255,255,.12)';q.fillRect(9,2,w-18,1)});
 const bed=pvvMk(W,43,(q,w,h)=>{q.fillStyle=col;q.fillRect(0,0,w,h);q.fillStyle='#2a2a30';q.fillRect(2,2,w-4,h-3);q.fillStyle='#3a3a42';for(let x=5;x<w-4;x+=6)q.fillRect(x,3,2,h-5);q.fillStyle='rgba(0,0,0,.35)';q.fillRect(2,h-4,w-4,2)});
 const WH=PK?[17,L-18]:[15,L-15],body=pvvExtrude(Fr,Pb,-W/2,W/2,{tex:side,body:col},PK?{0:{tex:rear,vert:1},2:{tex:bed},6:{tex:hood},7:{tex:hood},9:{tex:front,vert:1}}:{0:{tex:rear,vert:1},3:{tex:hood},5:{tex:hood},8:{tex:front,vert:1}});
 for(const F of body)if(F.side){F.O=W3(0,F.side*W/2,HT);F.holes=pvvArches(Fr,WH,R,hb,F.side*W/2)}
 // the cabin: narrower, glass all round with pillars in the body colour
 const Pc=PK?[[48,32],[50.5,44],[53,45.5],[62,45.5],[64.5,44],[72,32]]:[[21,26],[30,36.5],[33,38],[51,38],[54,36.5],[63,26.5]];
 const c0=Pc[0][0],c1=Pc[Pc.length-1][0],CT=Math.max(...Pc.map(p=>p[1])),CB=Pc[0][1],CW=W/2-2.5;
 const cabSide=pvvMk(c1-c0,CT-CB,(q,w,h)=>{q.fillStyle=col;q.fillRect(0,0,w,h);const mx=Pc.reduce((a,p)=>a+p[0],0)/Pc.length-c0,my=CT-Pc.reduce((a,p)=>a+p[1],0)/Pc.length;
  q.fillStyle=GLS;q.beginPath();Pc.forEach((p,i)=>{const x=p[0]-c0,y=CT-p[1],X_=x+(mx-x)*.2,Y_=y+(my-y)*.25;i?q.lineTo(X_,Y_):q.moveTo(X_,Y_)});q.closePath();q.fill();q.fillStyle=col;q.fillRect(PK?w*.28:w*.5-1,0,2.2,h)});
 const glass=pvvMk(W-5,12,(q,w,h)=>{q.fillStyle=PVVO;q.fillRect(0,0,w,h);q.fillStyle=GLS;q.fillRect(1.5,1,w-3,h-2)});
 const roof=pvvMk(W-5,20,(q,w,h)=>{q.fillStyle=col;q.fillRect(0,0,w,h);q.fillStyle='rgba(255,255,255,.12)';q.fillRect(3,2,w-6,h-4)});
 const cab=pvvExtrude(Fr,Pc,-CW,CW,{tex:cabSide,body:col},{0:{tex:glass},2:{tex:roof},4:{tex:glass}});for(const F of cab)if(F.side)F.O=W3(c0,F.side*CW,CT);
 const B_=pvvBox,G=[[W3(0,0,hb),V3(-1,0,0),B_(Fr,-1.5,.8,-W/2+1,W/2-1,hb-2,hb+4,CH,pvvHx(CH,.8))],[W3(L,0,hb),V3(1,0,0),B_(Fr,L-.8,L+1.5,-W/2+1,W/2-1,hb-2,hb+4,CH,pvvHx(CH,.8))],
  ...[1,-1].map(sg=>[W3(c1-3,sg*W/2,CB),V3(0,sg,0),[...B_(Fr,c1-4,c1-2.5,sg>0?W/2-2:-W/2-2,sg>0?W/2+2:-W/2+2,CB+1,CB+2,'#2a2a30','#2a2a30'),...B_(Fr,c1-4.5,c1-2,sg>0?W/2+1:-W/2-3,sg>0?W/2+3:-W/2-1,CB+1.5,CB+5,col,dk)]])];
 return{L,W,H:CT,draw:(g,c,Z,pr)=>{const D=pvvPainter(g,c,Z,pr),sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
  D.wheels(Fr,W,WH,R,hb);D.fixed(G.map(([p,n,F])=>[p,n,()=>D.list(F)]),false);D.list(body);D.list(cab);D.fixed(G.map(([p,n,F])=>[p,n,()=>D.list(F)]),true);g.imageSmoothingEnabled=sm}}}

// while a 2.5D map is painted (pvPropAdd): a sedan, pickup or camper van becomes a model (its soft shadow into the background, g);
// 1 if it was taken
function pvVehAdd(g,o){if(!o||!PVVK[o.veh]||typeof document=='undefined'||!document.createElement)return 0;const v=cmVeh(o);if(!v)return 0;
 const k0=document.createElement('canvas').getContext('2d');if(!k0||!k0.getImageData)return 0;
 let M=null;try{M=v.k=='camper'?pvvCamper(v):pvvCar(v)}catch(e){return 0}
 const f=[Math.cos(v.a),Math.sin(v.a)],l=[-f[1],f[0]],C=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[v.x+a*(M.L/2+3)*f[0]+b*(M.W/2+4)*l[0],v.y+a*(M.L/2+3)*f[1]+b*(M.W/2+4)*l[1]]);
 g.fillStyle='rgba(0,0,0,.28)';g.beginPath();C.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill();
 const x0=Math.min(...C.map(p=>p[0])),y0=Math.min(...C.map(p=>p[1])),x1=Math.max(...C.map(p=>p[0])),y1=Math.max(...C.map(p=>p[1]));
 PVPQ.push({v3:M,x:x0,y:y0,w:x1-x0,h:y1-y0,y2:y1,cx:v.x,cy:v.y,fp:[[x0,y0,x1,y1]],fy:y1,mx:v.x,my:v.y});return 1}
