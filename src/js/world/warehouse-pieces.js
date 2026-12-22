//# world/warehouse-pieces.js — the Warehouse in 2.5D (Dec 11, 2026): the owner asked for everything on the map to stand up, reusing
//# the School and Dave's House pieces where they fit and making new ones where they don't. Each piece here is a 3D model (pvpKit,
//# world/perspective-yard.js) for a prop kind that was only a flat picture: the kind keeps its flat picture on flat maps and in the
//# map editor, and on any 2.5D map it stands up (PVVP). Kinds that also stand on a map the owner has already approved in 2.5D
//# (the School, Zombville General, Dave's House) are opt-in per map (opt: WHMAPS), so those maps don't change without his OK.
//# The semi trailers and the hatchbacks are vehicles (PVVK builders). Shared bits: whTx (cached face pictures), whBox (a box with a
//# picture on each face), whWheel (an upright wheel), whCone, whDrum. Generator for the map: tools/gen/warehouse-25d.js.
const WHMAPS=new Set(['builtin-warehouse']);   // maps where the opt-in pieces (furniture also on approved maps) stand up
const WHO='#16111c',WHTX=new Map();
// a face picture made once per key (trailers of one colour share theirs)
function whTx(key,w,h,fn){let c=WHTX.get(key);if(!c){c=pvvMk(w,h,fn);WHTX.set(key,c)}return c}
// a box with its own picture on each face: T {top, s0 (the end at s0), s1, nt (the −t side), pt (the +t side)}
function whBox(K,s0,s1,t0,t1,h0,h1,top,side,T){K.box(s0,s1,t0,t1,h0,h1,top,side,T&&T.top?{top:T.top}:null);if(!T)return K;const F=K.F,B=F.slice(F.length-5);
 const put=(fc,st)=>{if(!st)return;const a=fc.P[0],b=fc.P[1];fc.tex=st;fc.O=[a[0],a[1],h1];fc.Ua=pvvMul([b[0]-a[0],b[1]-a[1],0],1/st.width);fc.Va=[0,0,-(h1-h0)/st.height]};
 put(B[1],T.s0);put(B[2],T.s1);put(B[3],T.nt);put(B[4],T.pt);return K}
// an upright wheel, its axle across (t): tread and two sides, a hub on the side out (out: +1 the +t side, −1 the −t side)
function whWheel(K,s,t0,t1,R,h,out,col='#1b191d',hub='#8a8f98',n=14){const Fr=K.Fr,P=(a,t,r)=>Fr.W3(s+Math.cos(a)*r,t,h+Math.sin(a)*r);
 for(const[t,sg]of[[t0,-1],[t1,1]]){const Q=[];for(let i=0;i<n;i++)Q.push(P(i/n*Math.PI*2,t,R));K.F.push({P:Q,n:Fr.V3(0,sg,0),col});
  if(sg==out){const H=[],C=[];for(let i=0;i<n;i++){H.push(P(i/n*Math.PI*2,t+sg*.4,R*.52));C.push(P(i/n*Math.PI*2,t+sg*.6,R*.18))}K.F.push({P:H,n:Fr.V3(0,sg,0),col:hub},{P:C,n:Fr.V3(0,sg,0),col:pcSh(hub,.55)})}}
 for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,m=(a+b)/2;K.F.push({P:[P(a,t0,R),P(b,t0,R),P(b,t1,R),P(a,t1,R)],n:Fr.V3(Math.cos(m),0,Math.sin(m)),col:pcSh(col,1.2)})}
 return K}
// a cone (or a drum's tapered part) standing at (s, t): radius r0 at h0 to r1 at h1, in bands of colours [[h, colour]...] from the bottom
function whCone(K,s,t,r0,r1,h0,h1,bands,n=12){const Fr=K.Fr,R=h=>r0+(r1-r0)*(h-h0)/(h1-h0),P=(a,h)=>{const r=R(h);return Fr.W3(s+Math.cos(a)*r,t+Math.sin(a)*r,h)},sl=(r0-r1)/(h1-h0);
 const B=bands.concat([[h1]]);for(let j=0;j<B.length-1;j++){const ha=Math.max(h0,B[j][0]),hb=B[j+1][0],col=B[j][1];if(hb<=ha)continue;
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,m=(a+b)/2,k=Math.hypot(1,sl);K.F.push({P:[P(a,ha),P(b,ha),P(b,hb),P(a,hb)],n:Fr.V3(Math.cos(m)/k,Math.sin(m)/k,sl/k),col})}}
 if(r1>.3){const Q=[];for(let i=0;i<n;i++)Q.push(P(i/n*Math.PI*2,h1));K.F.push({P:Q,n:[0,0,1],col:bands[bands.length-1][1]})}
 const O=[];for(let i=0;i<=n;i++)O.push(P(i/n*Math.PI*2,h0));K.S.push({P:O.concat([Fr.W3(s,t,h1)])});{const G=(r,h)=>Array.from({length:n},(_,i)=>Fr.W3(s+Math.cos(i/n*6.2832)*r,t+Math.sin(i/n*6.2832)*r,h));K.hide(G(Math.max(r0,r1),0),h0,h1,G(r0,h0).concat(G(Math.max(r1,.2),h1)))}return K}
// a steel drum at (s, t): rolled rings, a lid with its bung (open: a dark inside instead of a lid)
function whDrum(K,s,t,r,H,col,open){const Fr=K.Fr,d=pcSh(col,.72),l=pcSh(col,1.12),K2=pvpKit({x:Fr.W3(s,t,0)[0],y:Fr.W3(s,t,0)[1],a:0},0);
 K2.cyl(r,0,H*.33,d,col,14).cyl(r+.5,H*.33,H*.37,l,d,14).cyl(r,H*.37,H*.63,d,col,14).cyl(r+.5,H*.63,H*.67,l,d,14).cyl(r,H*.67,H,open?'#1a1614':l,col,14);
 if(!open)K2.cylAt(r*.45,-r*.35,1.6,H,H+.8,d,d,6);else K2.ring(r-1,r+.4,H,H+.6,'#3a3230','#3a3230',0,Math.PI*2,14);
 K.F.push(...K2.F);K.S.push(...K2.S);K.RX.push(...K2.RX);return K}
const whSign=(q,s,x,y,col,k,al)=>spPix(q,s,x,y,col,k,al);
// which way a piece at (x, y) backs onto a wall: the angle (pvpKit's a) that turns its back (−t) to the nearest wall face within m px,
// looking only across dirs ('ew': east or west, 'ns', or 'all'); null when there is none (the map editor, flat maps)
function whBackTo(x,y,m,dirs){const W=typeof PVMD!='undefined'&&PVMD&&PVMD.walls;if(!W)return null;let best=null;
 for(const[dx,dy,a]of[[-1,0,-Math.PI/2],[1,0,Math.PI/2],[0,-1,0],[0,1,Math.PI]]){if(dirs=='ew'&&dy||dirs=='ns'&&dx)continue;
  for(const w of W){if(typeof CMWI!='undefined'&&CMWI[w.s]&&CMWI[w.s].walk)continue;let d;if(dx){if(y<w.y||y>w.y+w.h)continue;d=dx<0?x-(w.x+w.w):w.x-x}else{if(x<w.x||x>w.x+w.w)continue;d=dy<0?y-(w.y+w.h):w.y-y}
   if(d>=-2&&d<=m&&(!best||d<best.d))best={d,a}}}return best&&best.a}

// ================= vehicles =================
// ---- the semi trailer (vehicle 'trailer'): a tall box on a tandem of dual wheels at the back (s = 0), landing legs near the front
// (s = L), corrugated sides with reflective tape, rear doors with lock rods, an underride bar; its colour from the map ----
// a trailer's pictures: its long side, its front, its rear doors and its roof (W wide, the box BH high)
function whTrTex(col,L,W,BH){const dk=pcSh(col,.8),lt=pcSh(col,1.08),key='tr|'+col+'|'+L+'|';
 const side=whTx(key+'s',L,BH,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,lt,0,0,w,3);spR(q,dk,0,3,w,1);for(let x=7;x<w-3;x+=14){spR(q,pcSh(col,.88),x,4,1,h-13);spR(q,pcSh(col,1.06),x+1,4,1,h-13)}
  spR(q,pcSh(col,.86),0,h-9,w,9);spR(q,dk,0,h-9,w,1);for(let x=2;x<w-2;x+=12){spR(q,'#c8302a',x,h-6,6,2);spR(q,'#f4f0e8',x+6,h-6,6,2)}
  for(const x of[3,w/2-1,w-6]){spR(q,'#f0a020',x,1,3,2)}spR(q,'rgba(0,0,0,.25)',0,h-1,w,1)});
 const front=whTx(key+'f',W,BH,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,lt,0,0,w,3);for(let y=10;y<h-8;y+=10)spR(q,pcSh(col,.88),1,y,w-2,1);spR(q,pcSh(col,.86),0,h-8,w,8);
  spR(q,'#2a2a30',w/2-7,h-12,14,3);spR(q,'#c8302a',w/2-6,h-12,4,3);spR(q,'#3a6fd0',w/2+2,h-12,4,3);spR(q,'#f0a020',1,1,2,2);spR(q,'#f0a020',w-3,1,2,2)});
 const rear=whTx(key+'r',W,BH,(q,w,h)=>{spR(q,pcSh(col,.62),0,0,w,h);spR(q,pcSh(col,.96),2,3,w-4,h-10);spR(q,pcSh(col,.55),w/2-.5,3,1,h-10);
  for(const x of[7,w/2-6,w/2+5,w-8]){spR(q,'#a8aeb6',x,4,1.5,h-12);spR(q,'#5a5e66',x-1.5,h*.55,4.5,2);spR(q,'#5a5e66',x-1,5,3.5,1.5);spR(q,'#5a5e66',x-1,h-10,3.5,1.5)}
  for(const y of[7,h/2-2,h-16]){spR(q,'#3a3d44',1,y,3,4);spR(q,'#3a3d44',w-4,y,3,4)}
  spR(q,'#c8302a',2,h-7,6,5);spR(q,'#c8302a',w-8,h-7,6,5);spR(q,'#ff6a50',3,h-6,2,2);spR(q,'#ff6a50',w-7,h-6,2,2);for(let x=10;x<w-10;x+=8){spR(q,'#c8302a',x,h-5,4,2);spR(q,'#f4f0e8',x+4,h-5,4,2)}});
 const roof=whTx(key+'t',W,L,(q,w,h)=>{spR(q,lt,0,0,w,h);for(let y=7;y<h;y+=14)spR(q,'rgba(0,0,0,.08)',1,y,w-2,1);spR(q,dk,0,0,1,h);spR(q,dk,w-1,0,1,h)});
 return{side,front,rear,roof}}
// under a trailer: the slider frame over the wheels, the duals, the underride bar and its struts, the landing legs
function whTrUnder(K,L,W,hb){const G='#2a2a30',S_='#5a5e66';
 whBox(K,10,68,-W/2+6,W/2-6,17,hb,G,G);
 for(const s of[24,47])for(const sg of[1,-1]){const o=sg*(W/2-1),i=sg*(W/2-12);whWheel(K,s,Math.min(o,i),Math.max(o,i),10.5,10.5,sg,'#1b191d','#9aa0a8')}
 whBox(K,-.5,2.5,-W/2+2,W/2-2,7,12,'#c8302a','#3a3d44');for(const t of[-13,10])whBox(K,1,3.5,t,t+3,12,hb,S_,S_);
 const lg=L-62;for(const sg of[1,-1]){const t=sg*14;whBox(K,lg-2,lg+2,t-2,t+2,3,hb,S_,G);whBox(K,lg-5,lg+5,t-4,t+4,0,3,S_,G)}K.rod([lg,-14,12],[lg,14,12],1.6,S_).rod([lg,-14,22],[lg+18,-14,hb-1],1.4,S_).rod([lg,14,22],[lg+18,14,hb-1],1.4,S_);}
function whTrailer(v){const DK=typeof dkDock=='function'?dkDock(v):null;if(DK)return dkTrailer(v,DK);   // backed onto a dock door: open (dock-pieces.js)
 const L=v.L||222,W=Math.min(v.W||48,46),col=cmCol(v.c,'#e8e8e4'),K=pvpKit(v,L),hb=26,HT=90,BH=HT-hb,lt=pcSh(col,1.08),{side,front,rear,roof}=whTrTex(col,L,W,BH);
 whTrUnder(K,L,W,hb);
 whBox(K,0,L,-W/2,W/2,hb,HT,lt,WHO,{top:roof,s0:rear,s1:front,nt:side,pt:side});
 return K.done(HT)}
// ---- the hatchback (vehicle 'hatch'): a sedan's build (pvvCar) with a short body, the cabin running back to a steep hatch ----
function whHatch(v){const L=84,W=36,R=8,hb=9,col=cmCol(v.c,'#8a8f96'),dk=pvvHx(col,.78),GLS='#a6d4ee',CH='#b8bcc2',Fr=pvvFrame(v.x,v.y,[Math.cos(v.a),Math.sin(v.a)],L),{W3,V3}=Fr;
 const Pb=[[0,hb],[0,22],[1.2,24.5],[3,26],[60,26.5],[72,25],[79,23.5],[83,21],[84,19],[84,hb]],HT=26.5;
 const side=pvvMk(L,HT,(q,w,h)=>{const u=hh=>HT-hh;q.fillStyle=col;q.fillRect(0,0,w,h);q.fillStyle=dk;q.fillRect(0,u(hb+3),w,3);q.fillStyle=PVVO;q.fillRect(38,u(HT-.5),1,HT-hb-2);q.fillRect(6,u(HT-.5),1,HT-hb-2);
  q.fillStyle=dk;q.fillRect(44,u(20),4,1);q.fillRect(12,u(20),4,1);q.fillStyle='#d8403a';q.fillRect(0,u(23),2,4);q.fillStyle='#ffa040';q.fillRect(w-2,u(19),2,2)});
 const rear=pvvMk(W,22-hb,(q,w,h)=>{q.fillStyle=col;q.fillRect(0,0,w,h);q.fillStyle='#d8403a';q.fillRect(1,0,6,5);q.fillRect(w-7,0,6,5);q.fillStyle='#f08a70';q.fillRect(2,1,2,2);q.fillRect(w-6,1,2,2);
  q.fillStyle='#e8e2d0';q.fillRect(w/2-5,h-7,10,4);q.fillStyle=PVVO;q.fillRect(w/2-3,h-6,6,1);q.fillStyle=dk;q.fillRect(0,h-2,w,2)});
 const front=pvvMk(W,19-hb,(q,w,h)=>{q.fillStyle=col;q.fillRect(0,0,w,h);q.fillStyle=PVVO;q.fillRect(10,2,w-20,h-4);q.fillStyle='#45474e';for(let y=3;y<h-2;y+=2)q.fillRect(11,y,w-22,1);
  q.fillStyle='#f2e6b0';q.fillRect(2,1,6,4);q.fillRect(w-8,1,6,4);q.fillStyle='#fffbe0';q.fillRect(3,2,2,2);q.fillRect(w-7,2,2,2)});
 const hood=pvvMk(W,14,(q,w,h)=>{q.fillStyle=col;q.fillRect(0,0,w,h);q.fillStyle='rgba(0,0,0,.14)';q.fillRect(6,0,1,h);q.fillRect(w-7,0,1,h);q.fillStyle='rgba(255,255,255,.12)';q.fillRect(9,2,w-18,1)});
 const WH=[15,L-17],body=pvvExtrude(Fr,Pb,-W/2,W/2,{tex:side,body:col},{0:{tex:rear,vert:1},4:{tex:hood},5:{tex:hood},8:{tex:front,vert:1}});
 for(const F of body)if(F.side){F.O=W3(0,F.side*W/2,HT);F.holes=pvvArches(Fr,WH,R,hb,F.side*W/2)}
 // the cabin to the back: a steep hatch window, two side windows, a short roof spoiler
 const Pc=[[2.5,26],[6,36],[9,38.5],[47,38.5],[50,37],[61,26.5]],c0=Pc[0][0],c1=Pc[Pc.length-1][0],CT=38.5,CB=26,CW=W/2-2.5;
 const cabSide=pvvMk(c1-c0,CT-CB,(q,w,h)=>{q.fillStyle=col;q.fillRect(0,0,w,h);const mx=Pc.reduce((a,p)=>a+p[0],0)/Pc.length-c0,my=CT-Pc.reduce((a,p)=>a+p[1],0)/Pc.length;
  q.fillStyle=GLS;q.beginPath();Pc.forEach((p,i)=>{const x=p[0]-c0,y=CT-p[1],X_=x+(mx-x)*.2,Y_=y+(my-y)*.25;i?q.lineTo(X_,Y_):q.moveTo(X_,Y_)});q.closePath();q.fill();
  q.fillStyle=col;q.fillRect(w*.56-1,0,2.4,h);q.fillRect(0,0,w*.2,h)});
 const glass=pvvMk(W-5,12,(q,w,h)=>{q.fillStyle=PVVO;q.fillRect(0,0,w,h);q.fillStyle=GLS;q.fillRect(1.5,1,w-3,h-2);q.fillStyle='rgba(255,255,255,.3)';q.fillRect(4,3,w/3,1)});
 const roofT=pvvMk(W-5,40,(q,w,h)=>{q.fillStyle=col;q.fillRect(0,0,w,h);q.fillStyle='rgba(255,255,255,.12)';q.fillRect(3,2,w-6,h-4);q.fillStyle=dk;q.fillRect(0,0,w,2)});
 const cab=pvvExtrude(Fr,Pc,-CW,CW,{tex:cabSide,body:col},{0:{tex:glass},2:{tex:roofT},4:{tex:glass}});for(const F of cab)if(F.side)F.O=W3(c0,F.side*CW,CT);
 const B_=pvvBox,Gx=[[W3(0,0,hb),V3(-1,0,0),B_(Fr,-1.5,.8,-W/2+1,W/2-1,hb-2,hb+4,'#2a2a30','#2a2a30')],[W3(L,0,hb),V3(1,0,0),B_(Fr,L-.8,L+1.5,-W/2+1,W/2-1,hb-2,hb+4,CH,pvvHx(CH,.8))],
  ...[1,-1].map(sg=>[W3(c1-3,sg*W/2,CB),V3(0,sg,0),[...B_(Fr,c1-4,c1-2.5,sg>0?W/2-2:-W/2-2,sg>0?W/2+2:-W/2+2,CB+1,CB+2,'#2a2a30','#2a2a30'),...B_(Fr,c1-4.5,c1-2,sg>0?W/2+1:-W/2-3,sg>0?W/2+3:-W/2-1,CB+1.5,CB+5,col,dk)]])];
 const SP=B_(Fr,1.5,7,-CW,CW,CT-1,CT+.8,dk,dk);
 return{L,W,H:CT+1,draw:(g,c,Z,pr)=>{const D=pvvPainter(g,c,Z,pr),sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
  D.wheels(Fr,W,WH,R,hb);D.fixed(Gx.map(([p,n,F])=>[p,n,()=>D.list(F)]),false);D.list(body);D.list(cab);D.list(SP);D.fixed(Gx.map(([p,n,F])=>[p,n,()=>D.list(F)]),true);g.imageSmoothingEnabled=sm}}}
Object.assign(PVVK,{trailer:whTrailer,hatch:whHatch});

// ================= yard and dock =================
// ---- the shipping container (wcont, colour from the map): corrugated steel, corner posts, doors with lock rods on its east end
// (s = L), a code stencilled on its sides ----
function whCont(v){const o=v.o||{},C=cmCol(o.c,'#b5483a'),L=92,K=pvpKit(v,L),H=60,T=15,key='ct|'+C+'|',dk=pcSh(C,.72),lt=pcSh(C,1.14),id='ZMBU '+(2000+((v.x*7+v.y*3)|0)%7000);
 const rib=(q,w,h)=>{spR(q,C,0,0,w,h);for(let x=1;x<w-1;x+=4){spR(q,lt,x,3,1,h-6);spR(q,dk,x+2,3,1,h-6)}spR(q,dk,0,0,w,3);spR(q,dk,0,h-3,w,3);spR(q,pcSh(C,.6),0,0,2,h);spR(q,pcSh(C,.6),w-2,0,2,h)};
 const side=whTx(key+'s'+id,L,H,(q,w,h)=>{rib(q,w,h);spR(q,'rgba(20,14,12,.25)',5,6,36,8);spPix(q,id,7,7,'#f0ece0',1);spPix(q,'22G1',7,15,'#f0ece0',1);spR(q,'rgba(60,30,20,.25)',w*.6,h-10,8,4);spR(q,'rgba(60,30,20,.2)',w*.25,h*.4,3,6)});
 const end=whTx(key+'e',T*2,H,rib);
 const doors=whTx(key+'d',T*2,H,(q,w,h)=>{spR(q,pcSh(C,.6),0,0,w,h);spR(q,C,2,3,w/2-2.5,h-6);spR(q,C,w/2+.5,3,w/2-2.5,h-6);for(let y=6;y<h-6;y+=4){spR(q,dk,3,y,w/2-4,1);spR(q,dk,w/2+1,y,w/2-4,1)}
  for(const x of[6,w/2-4,w/2+3,w-7]){spR(q,'#a8aeb6',x,4,1.2,h-8);spR(q,'#4a4e56',x-1,h*.5,3,2)}spR(q,'#e8e4d8',4,8,8,4)});
 const top=whTx(key+'t',T*2,L,(q,w,h)=>{spR(q,lt,0,0,w,h);for(let y=2;y<h;y+=4)spR(q,C,1,y,w-2,1);spR(q,dk,0,0,w,2);spR(q,dk,0,h-2,w,2);spR(q,dk,0,0,1,h);spR(q,dk,w-1,0,1,h)});
 whBox(K,0,L,-T,T,0,H,lt,WHO,{top,s0:end,s1:end,nt:side,pt:side});whBox(K,L,L+.8,-T+1,T-1,1,H-1,C,WHO,{s1:doors});
 return K.done(H)}
// ---- the guard shack (guardbooth): a glass booth on a concrete pad, panels low down, a door and the service window on its west
// side (to the road), a flat roof with a SECURITY band; inside, the guard's console with its camera monitors and a stool. Its walls
// are drawn before or after the inside, by which face the camera sees ----
function whBooth(v){const K=pvpKit(v,0),PAN='#6e7c8c',PND=pcSh(PAN,.72),GL='rgba(150,200,226,.38)',PO='#3a4450',RF='#4e5864',s0=-48,s1=48,t0=-42,t1=42,Hp=3,Hl=30,Hg=64,Hr=70,th=2.2,Fr=K.Fr;
 const inside=pvpKit(v,0),walls=[],put=(fn,cx,cy,nx,ny)=>{const P_=pvpKit(v,0);fn(P_);walls.push({F:P_.F,p:Fr.W3(cx,cy,30),n:Fr.V3(nx,ny,0)})};
 whBox(K,s0-3,s1+3,t0-3,t1+3,0,Hp,'#b0aca2','#8e8a80');
 // inside: the floor, the console in the north-east corner with three CCTV monitors facing south, a stool, a heater
 const mon=whTx('bo|m',14,10,(q,w,h)=>{spR(q,'#1a1a20',0,0,w,h);spR(q,'#2e4a3a',1,1,w-2,h-2);spR(q,'#4a7a5a',2,2,4,3);spR(q,'#3a6a4a',7,5,5,3);spR(q,'rgba(255,255,255,.18)',1,1,w-2,1)});
 whBox(inside,s0+th,s1-th,t0+th,t1-th,Hp,Hp+.3,'#8a8e96','#8a8e96');
 whBox(inside,10,s1-th,t0+th,t0+16,Hp,26,'#3a3e46','#2a2e36');for(const s of[14,26,38])whBox(inside,s,s+11,t0+5,t0+7,26,35,'#1a1a20','#1a1a20',{pt:mon});
 whBox(inside,s0+th,s0+14,-24,4,Hp,24,'#4a4e56','#3a3e46');whBox(inside,s0+3,s0+12,-20,-8,24,25,'#e8e4d8','#d8d4c8');   // the counter at the service window, a logbook
 inside.cylAt(24,-14,4,Hp,17,'#2a2a30','#3a3a42',8).cylAt(-26,-8,3.6,Hp,15,'#2a2a30','#3a3a42',8);whBox(inside,30,40,t1-12,t1-th,Hp,16,'#c8c4b8','#9a968c');
 // a wall along one side: low panels, glass over them (or a door), the post at each end; cx, cy, nx, ny: its middle and outward way
 const wall=(a0,a1,fixed,along,out,door)=>K2=>{const B=(p0,p1,h0,h1,top,side,T)=>along=='s'?whBox(K2,p0,p1,fixed-th/2,fixed+th/2,h0,h1,top,side,T):whBox(K2,fixed-th/2,fixed+th/2,p0,p1,h0,h1,top,side,T);
  const seg=(p0,p1)=>{B(p0,p1,Hp,Hl,PAN,PND);B(p0,p1,Hl,Hl+1.5,'#c8ccd2','#9aa0a8');B(p0,p1,Hl+1.5,Hg,GL,GL);B(p0,p1,Hg,Hr,PAN,PND)};
  if(door){const[d0,d1]=door,DT=whTx('bo|door',16,56,(q,w,h)=>{spR(q,'#26303a',0,0,w,h);spR(q,'#4a5868',1,1,w-2,h-2);spR(q,'#9ac8de',3,4,w-6,22);spR(q,'#26303a',3,28,w-6,1);spR(q,'#d8c070',w-4,32,2,4)});
   seg(a0,d0);B(d0,d1,Hp,Hp+57,'#4a5868','#26303a',out>0?(along=='s'?{pt:DT}:{s1:DT}):(along=='s'?{nt:DT}:{s0:DT}));B(d0,d1,Hp+57,Hr,PAN,PND);seg(d1,a1)}else seg(a0,a1);
  for(const p of[a0,a1,(a0+a1)/2])if(!door||p<door[0]-2||p>door[1]+2)along=='s'?whBox(K2,p-1.6,p+1.6,fixed-1.8,fixed+1.8,Hp,Hr,PO,PO):whBox(K2,fixed-1.8,fixed+1.8,p-1.6,p+1.6,Hp,Hr,PO,PO)};
 put(wall(s0,s1,t0,'s',-1),0,t0,0,-1);put(wall(s0,s1,t1,'s',1),0,t1,0,1);put(wall(t0,t1,s0,'t',-1,[12,30]),s0,0,-1,0);put(wall(t0,t1,s1,'t',1),s1,0,1,0);
 // the roof: an overhang all round, the SECURITY band on the west fascia (to the road), a vent box
 const band=whTx('bo|band',t1*2+10,7,(q,w,h)=>{spR(q,'#e0b830',0,0,w,h);spR(q,'#16111c',0,h-1,w,1);spPix(q,'SECURITY',w/2,1,'#16111c',1,'c')}),trim=whTx('bo|trim',8,7,(q,w,h)=>{spR(q,'#e0b830',0,0,w,h);spR(q,'#16111c',0,h-1,w,1)});
 const RT=pvpKit(v,0);whBox(RT,s0-5,s1+5,t0-5,t1+5,Hr,Hr+7,RF,'#e0b830',{s0:band,s1:trim,nt:trim,pt:trim,top:whTx('bo|roof',t1*2+10,s1*2+10,(q,w,h)=>{spR(q,RF,0,0,w,h);spR(q,pcSh(RF,1.12),2,2,w-4,h-4);for(let y=6;y<h;y+=9)spR(q,'rgba(0,0,0,.06)',2,y,w-4,1)})});
 whBox(RT,10,26,-8,8,Hr+7,Hr+13,'#8a9098','#6a7078');K.S.push({P:[[s0-5,t0-5],[s1+5,t0-5],[s1+5,t1+5],[s0-5,t1+5]].map(([s,t])=>Fr.W3(s,t,Hr+7))});
 K.hook((g,pr,c,Z)=>{const D=pvvPainter(g,c,Z,pr),eye=[c.x,c.y,Z],sees=w=>(eye[0]-w.p[0])*w.n[0]+(eye[1]-w.p[1])*w.n[1]+(eye[2]-w.p[2])*w.n[2]>0,sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
  for(const w of walls)if(!sees(w))D.list(w.F);D.list(inside.F);for(const w of walls)if(sees(w))D.list(w.F);D.list(RT.F);g.imageSmoothingEnabled=sm});
 return K.done(Hr+13)}
// ---- the lot gate (lotgate): the control post (base at the prop) and its striped arm reaching 96 px west over the road, its tip on a rest ----
function whGate(v){const K=pvpKit(v,0),Y='#e0b830',H=30;
 const post=whTx('lg|p',10,H,(q,w,h)=>{spR(q,Y,0,0,w,h);for(let y=-w;y<h;y+=8){q.fillStyle='#16111c';q.beginPath();q.moveTo(0,y);q.lineTo(w,y+w);q.lineTo(w,y+w+3);q.lineTo(0,y+3);q.fill()}spR(q,'#2a2a30',2,4,w-4,7);spR(q,'#3fd25a',3,5,2,2);spR(q,'#e83a2e',6,5,2,2)});
 whBox(K,-6,6,-9,9,0,2,'#8e8a80','#7a766c');whBox(K,-5,5,-8,8,2,H+2,Y,WHO,{s0:post,s1:post,nt:post,pt:post});whBox(K,-6,6,-9,9,H+2,H+4,'#2a2a30','#16111c');
 for(let i=0;i<8;i++){const a=-6-i*12,b=a-12;K.rod([a,0,H-2],[b,0,H-2],2.6,i%2?'#f4f0e8':'#d83a2e',2.2)}
 K.rod([-98,-2,0],[-98,-2,H-4],1.8,'#9aa0a8').rod([-101,-2,H-4],[-95,-2,H-4],1.4,'#9aa0a8');return K.done(H+4)}
// ---- the highway entrance sign (dirsign2): a green board, its arrow and words, leaning back 50° on steel legs (it stands on the
// map's south edge, where an upright board would be seen edge-on from the camera; leaning, it reads from above), a grey back ----
function whHwySign(v){const K=pvpKit(v,0),Fr=K.Fr,W=180,BH=58,B0=16,th=50*Math.PI/180,dt=-Math.sin(th)*BH,dh=Math.cos(th)*BH,T0=6;
 const face=whTx('hs|f',W,BH,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,'#1e7a42',1,1,w-2,h-2);q.strokeStyle='#f4f0e4';q.lineWidth=2;q.strokeRect(5,5,w-10,h-10);
  q.fillStyle='#f4f0e4';q.save();q.translate(34,h/2);q.rotate(-Math.PI*.75);q.fillRect(-2,-14,4,22);q.beginPath();q.moveTo(-8,-12);q.lineTo(0,-22);q.lineTo(8,-12);q.closePath();q.fill();q.restore();
  spPix(q,'HIGHWAY',w/2+22,13,'#f4f0e4',3,'c');spPix(q,'ENTRANCE',w/2+22,35,'#f4f0e4',3,'c')});
 for(const s of[-52,52]){K.rod([s,T0,0],[s,T0,B0+1],3,'#9aa0a8').rod([s,T0+dt+2,0],[s,T0+dt+2,B0+dh-2],3,'#8a9098').rod([s,T0,B0*.5],[s,T0+dt+2,B0*.5],1.6,'#8a9098');
  whBox(K,s-3,s+3,T0-3,T0+3,0,1.5,'#7a766c','#7a766c');whBox(K,s-3,s+3,T0+dt-1,T0+dt+5,0,1.5,'#7a766c','#7a766c')}
 const n=Fr.V3(0,Math.cos(th),Math.sin(th)),A=Fr.W3(-W/2,T0,B0),B=Fr.W3(W/2,T0,B0),C=Fr.W3(W/2,T0+dt,B0+dh),D=Fr.W3(-W/2,T0+dt,B0+dh);
 K.F.push({P:[D,C,B,A],n:n.map(x=>-x),col:'#7a8088'},{P:[A,B,C,D],n,col:'#1e7a42',tex:face,O:D,Ua:pvvMul(Fr.V3(1,0,0),W/face.width),Va:pvvMul([A[0]-D[0],A[1]-D[1],A[2]-D[2]],1/face.height)});
 K.S.push({P:[A,B,C,D]});return K.done(B0+dh)}
// ---- an outdoor trash can (can): a ribbed steel can with a domed lid and its handle ----
function whCan(v){const K=pvpKit(v,0),M='#8a9098',d=pcSh(M,.72);K.cyl(7,0,20,d,M,14).ring(7,7.6,4,5.5,d,d,0,Math.PI*2,14).ring(7,7.6,13,14.5,d,d,0,Math.PI*2,14);
 whCone(K,0,0,8,4,20,23.5,[[20,pcSh(M,1.1)]],14);K.rod([-2.5,0,23.5],[2.5,0,23.5],1.2,d);return K.done(24)}
// ---- the traffic cone (cone): a black square base, the orange cone with two white bands ----
function whConeP(v){const K=pvpKit(v,0),O='#f06a1c';whBox(K,-6,6,-6,6,0,1.6,'#26232b','#16111c');whCone(K,0,0,4.8,.8,1.6,17,[[1.6,O],[7,'#f4f0e8'],[9,O],[11.5,'#f4f0e8'],[13,O]],10);return K.done(17)}
// ---- a tyre lying flat (tire) ----
function whTire(v){const K=pvpKit(v,0);K.ring(4.2,9.5,0,5.5,'#2a282e','#1a181e',0,Math.PI*2,16,'#121014');K.ring(3.4,4.2,0,4,'#5a5e66','#5a5e66',0,Math.PI*2,12);return K.done(6)}
// ---- the oil drum (barrel), and the fire barrel (firebarrel): scorched, open, flames licking out of it (they move) ----
function whBarrel(v){const K=pvpKit(v,0),o=v.o||{};whDrum(K,0,0,7.5,24,cmCol(o.c,'#b8472e'),0);return K.done(25)}
function whFireBarrel(v){const K=pvpKit(v,0);whDrum(K,0,0,8,24,'#5a4438',1);const Fr=K.Fr,c0=Fr.W3(0,0,24);
 K.hook((g,pr)=>{const t=(typeof performance!='undefined'?performance.now():0)/1000,p=pr(c0[0],c0[1],c0[2]);g.save();g.globalCompositeOperation='lighter';
  for(let i=0;i<7;i++){const a=i/7*Math.PI*2+t*1.7,f=.5+.5*Math.sin(t*9+i*2.1),x=p[0]+Math.cos(a)*4,h=8+f*9;const gr=g.createLinearGradient(x,p[1],x,p[1]-h);
   gr.addColorStop(0,'rgba(255,170,60,.85)');gr.addColorStop(.6,'rgba(255,90,30,.55)');gr.addColorStop(1,'rgba(255,60,20,0)');g.fillStyle=gr;g.beginPath();g.moveTo(x-3,p[1]+1);g.quadraticCurveTo(x-2,p[1]-h*.6,x+Math.sin(t*6+i)*2,p[1]-h);g.quadraticCurveTo(x+2,p[1]-h*.6,x+3,p[1]+1);g.fill()}
  g.fillStyle='rgba(255,220,140,.5)';g.beginPath();g.ellipse(p[0],p[1],6,2.5,0,0,7);g.fill();g.restore()});return K.done(36)}
// ---- the wooden pallet (pallet), a cardboard box (box), a wooden crate (crate), boxes on a pallet (pbox) ----
const whPalTop=()=>whTx('pl|t',30,34,(q,w,h)=>{spR(q,'#5a3e24',0,0,w,h);for(let x=0;x<w;x+=6){spR(q,'#b08a58',x,0,5,h);spR(q,'#c8a070',x,0,5,1);spR(q,'#8a6a40',x+4,0,1,h)}});
const whPalSide=()=>whTx('pl|s',34,6,(q,w,h)=>{spR(q,'#3a2614',0,0,w,h);spR(q,'#a8804e',0,0,w,2);for(const x of[0,w/2-3,w-6])spR(q,'#9a7446',x,2,6,h-2)});
function whPallet(K,s,t,w=34,d=30){whBox(K,s-w/2,s+w/2,t-d/2,t+d/2,0,6,'#b08a58','#7a5a34',{top:whPalTop(),s0:whPalSide(),s1:whPalSide(),nt:whPalSide(),pt:whPalSide()});return K}
const whCard=(w,h,tape)=>whTx('bx|'+w+'|'+h+'|'+tape,w,h,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,tape?'#c4955c':'#b8874e',.5,.5,W_-1,H_-1);spR(q,'rgba(255,255,255,.12)',.5,.5,W_-1,1);if(tape){spR(q,'#d8c8a0',W_/2-1.5,0,3,H_)}else{spR(q,'rgba(60,40,20,.25)',2,H_/2,W_-4,1)}});
function whCarton(K,s,t,h0,w,d,h){const c=whCard(w,h,0),top=whCard(d,w,1);whBox(K,s-w/2,s+w/2,t-d/2,t+d/2,h0,h0+h,'#c4955c','#8a6438',{top,s0:whCard(d,h,0),s1:whCard(d,h,0),nt:c,pt:c});return K}
function whPalletP(v){const K=pvpKit(v,0);whPallet(K,0,0,32,22);return K.done(6)}
function whBoxP(v){const K=pvpKit(v,0);whCarton(K,0,0,0,15,11,12);return K.done(12)}
function whCrate(v){const K=pvpKit(v,0),pl=w=>whTx('cr|'+w,w,22,(q,W_,H_)=>{spR(q,'#4a3018',0,0,W_,H_);for(let y=1;y<H_;y+=5)spR(q,'#a8784a',1,y,W_-2,4);spR(q,'#7a5430',1,1,3,H_-2);spR(q,'#7a5430',W_-4,1,3,H_-2);
  q.strokeStyle='#7a5430';q.lineWidth=2.5;q.beginPath();q.moveTo(3,H_-2);q.lineTo(W_-3,2);q.stroke();spR(q,'rgba(20,10,0,.25)',1,H_-2,W_-2,1)});
 whBox(K,-12,12,-9,9,0,22,'#b08254','#4a3018',{top:whTx('cr|t',18,24,(q,W_,H_)=>{spR(q,'#4a3018',0,0,W_,H_);for(let x=1;x<W_;x+=6)spR(q,'#b88a5a',x,1,5,H_-2)}),s0:pl(18),s1:pl(18),nt:pl(24),pt:pl(24)});return K.done(22)}
function whPbox(v){const K=pvpKit(v,0);whPallet(K,0,0,40,26);whCarton(K,-10,-4,6,18,14,14).layer();whCarton(K,9,-5,6,16,13,12);whCarton(K,-1,6,6,20,12,13);K.layer();whCarton(K,-4,-1,19,16,12,11);return K.done(30)}

// ================= inside the warehouse =================
// ---- the conveyor (conveyor): a belt on a steel frame with legs, rollers in the side rails, cartons riding along it (they move,
// wrapping round from the far end to the near one) ----
function whConveyor(v){const L=148,K=pvpKit(v,L),Fr=K.Fr,H=26,BW=7,G='#8a9098',Gd='#5a5e66';
 const rail=whTx('cv|r',L,6,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,G,0,1,w,h-2);spR(q,pcSh(G,1.2),0,1,w,1);for(let x=6;x<w-4;x+=10){spR(q,'#e0b830',x,2,4,2);spR(q,'#16111c',x,4,4,.6)}});
 for(const s of[5,L/2,L-5]){for(const t of[-BW+1,BW-1])K.rod([s,t,0],[s,t,H-5],2.2,Gd);K.rod([s,-BW+1,6],[s,BW-1,6],1.4,Gd);whBox(K,s-2.5,s+2.5,-BW,BW,0,1,Gd,Gd)}
 whBox(K,0,L,-BW-1,-BW,H-6,H,G,WHO,{nt:rail,pt:rail});whBox(K,0,L,BW,BW+1,H-6,H,G,WHO,{nt:rail,pt:rail});
 for(const s of[0,L])whBox(K,s-1.5,s+1.5,-BW,BW,H-5,H-1,'#3a3d44','#2a2a30');
 const top=Fr.W3(0,0,0);K.S.push({P:[[0,-BW-1],[L,-BW-1],[L,BW+1],[0,BW+1]].map(([s,t])=>Fr.W3(s,t,H))});
 // the belt and its cartons, each frame
 K.hide([[0,-BW],[L,-BW],[L,BW],[0,BW]].map(([s,t])=>Fr.W3(s,t,0)),H-5,H);
 K.hook((g,pr,c,Z)=>{const t=(typeof performance!='undefined'?performance.now():0)/1000,D=pvvPainter(g,c,Z,pr),sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
  const P=(s,tt,h)=>pr(...Fr.W3(s,tt,h)),q=[P(0,-BW,H-1.5),P(L,-BW,H-1.5),P(L,BW,H-1.5),P(0,BW,H-1.5)];g.fillStyle='#2a2a30';g.beginPath();q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill();
  // a belt run by a boss encounter (bosses/encounters.js: v.o._cv): its own belt position, speed and boxes, not the clock's
  const cv=v.o&&v.o._cv;g.strokeStyle='rgba(90,94,102,.9)';g.lineWidth=.7;g.beginPath();const off=cv?cv.off:(t*14)%8;for(let s=off;s<L;s+=8){const a=P(s,-BW,H-1.5),b=P(s,BW,H-1.5);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}g.stroke();
  if(cv){for(const b of cv.B){const K2=pvpKit(v,L);whCarton(K2,b.s,0,H-1.5,b.w,b.d,b.h);g.globalAlpha=(cv.k=='in'?Math.min(1,Math.max(.2,(b.s-b.w/2+4)/8)):1)*(b.fo!=null?Math.max(0,b.fo/.4):1);D.list(K2.F);g.globalAlpha=1}g.imageSmoothingEnabled=sm;return}
  for(let i=0;i<3;i++){const s=((t*14+i*L/3+(v.x*3)%40)%(L+12))-6;if(s<2||s>L-14)continue;const w=11+((i*5+v.y)|0)%5,d=9+i%2*2,h=7+i*1.5,K2=pvpKit(v,L);whCarton(K2,s+w/2,(i-1)*1.2,H-1.5,w,d,h);
   g.globalAlpha=Math.min(1,(s-2)/6,(L-14-s)/6);D.list(K2.F);g.globalAlpha=1}g.imageSmoothingEnabled=sm});
 return K.done(H+12)}
// ---- the control cabinet on a wall (panel): a steel cabinet, two doors with gauges behind glass, a hazard band and three lamps
// (green steady, red and amber blinking), conduit up into the wall ----
function whPanel(v){const K=pvpKit(v,0),G='#7c838c',H=58,Dp=12;
 const front=whTx('pn|f',24,H,(q,w,h)=>{spR(q,WHO,0,0,w,h);spR(q,G,1,1,w-2,h-2);spR(q,pcSh(G,1.18),1,1,w-2,1);spR(q,pcSh(G,.7),w/2-.5,2,1,30);
  for(const x of[3,w/2+1.5]){spR(q,'#16111c',x,4,w/2-4.5,20);spR(q,'#a8b4c0',x+.5,4.5,w/2-5.5,19);spR(q,'#e8ecf0',x+2,7,6,6);spR(q,'#2a2a30',x+4.5,9.5,2.5,.8);spR(q,'#e8ecf0',x+2,15,6,6);spR(q,'#c8302a',x+4.5,17,.8,2.5)}
  spR(q,'#4a4e56',w/2-3,27,1.5,3);spR(q,'#4a4e56',w/2+1.5,27,1.5,3);for(let x=0;x<w;x+=4){spR(q,'#e0b830',x,34,2,4);spR(q,'#16111c',x+2,34,2,4)}spR(q,'#16111c',2,40,w-4,8);spR(q,'#2a2e36',3,41,w-6,6);
  spR(q,pcSh(G,.62),1,h-4,w-2,3)});
 const side=whTx('pn|s',Dp,H,(q,w,h)=>{spR(q,WHO,0,0,w,h);spR(q,pcSh(G,.86),1,1,w-2,h-2);for(let y=8;y<h-8;y+=4)spR(q,pcSh(G,.66),3,y,w-6,1)});
 whBox(K,-12,12,-Dp/2,Dp/2,0,H,pcSh(G,1.08),WHO,{pt:front,s0:side,s1:side,nt:side});K.rod([-6,-Dp/2+2,H],[-6,-Dp/2+2,H+28],2.4,'#6a7078').rod([5,-Dp/2+2,H],[5,-Dp/2+2,H+28],1.8,'#6a7078');
 const L0=K.Fr.W3(-7,Dp/2+.2,13),L1=K.Fr.W3(0,Dp/2+.2,13),L2=K.Fr.W3(7,Dp/2+.2,13),ph=((v.x*13+v.y*7)|0)%10/10;
 K.hook((g,pr)=>{const t=(typeof performance!='undefined'?performance.now():0)/1000+ph*3,on=[1,(t%1.4)<.7,(t%2.3)<.35],C=[['#3fd25a','#1a4a22'],['#ff4a3a','#5a1a14'],['#ffc040','#5a4214']];
  [L0,L1,L2].forEach((p,i)=>{const a=pr(...p);g.fillStyle=on[i]?C[i][0]:C[i][1];g.fillRect(a[0]-1.4,a[1]-1.4,2.8,2.8);if(on[i]){g.save();g.globalCompositeOperation='lighter';g.fillStyle=C[i][0]+'55';g.fillRect(a[0]-3,a[1]-3,6,6);g.restore()}})});
 return K.done(H+28)}
// ---- the pallet rack (shelf, opt-in): blue uprights with their bracing, orange beams on three levels, cartons and pallets on them ----
function whRack(v){const L=86,K=pvpKit(v,L),U='#2f5fb0',Bm='#e0782a',H=64,T=7,lv=[3,25,47];let sd=((v.x*7+v.y*13)|0)%97;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 for(const s of[1.5,L-1.5])for(const t of[-T,T])whBox(K,s-1.5,s+1.5,t-1,t+1,0,H,U,pcSh(U,.75));
 for(const s of[1.5,L-1.5]){for(let h=6;h<H-8;h+=14)K.rod([s,-T,h],[s,T,h+12],.9,U);K.rod([s,-T,H-2],[s,T,H-2],1,U)}
 for(const h of lv){for(const t of[-T,T])whBox(K,1.5,L-1.5,t-1,t+1,h,h+3,Bm,pcSh(Bm,.75));if(h>3)whBox(K,2,L-2,-T+1,T-1,h+2.6,h+3,'#9aa0a8','#7a8088')}
 for(const h of lv){let s=4;while(s<L-10){const w=12+rnd()*10|0,d=10+rnd()*3|0,hh=10+rnd()*9|0;if(s+w>L-3)break;if(rnd()>.2)whCarton(K,s+w/2,(rnd()-.5)*2,h+3,w,d,Math.min(hh,19));s+=w+1+(rnd()*3|0)}}
 return K.done(H)}
// ---- the forklift (forklift): yellow, its forks to the west (s = 0) carrying a pallet of cartons, the mast, the overhead guard,
// the seat and wheel, the counterweight at the back, black tyres ----
function whForklift(v){const L=100,K=pvpKit(v,L),Y='#e3a82a',Yd=pcSh(Y,.75),Bk='#26232b',G='#3a3d44',W=15;
 // the wheels: big drive wheels under the mast, small steer wheels under the counterweight
 for(const sg of[1,-1]){whWheel(K,40,Math.min(sg*W,sg*(W-6)),Math.max(sg*W,sg*(W-6)),9,9,sg,Bk,'#8a8f98');whWheel(K,86,Math.min(sg*(W-1),sg*(W-6)),Math.max(sg*(W-1),sg*(W-6)),7,7,sg,Bk,'#8a8f98')}
 // the forks with their load
 for(const t of[-7,7])whBox(K,2,32,t-1.5,t+1.5,1.5,3,'#5a5e66','#3a3d44');whPallet(K,16,0,28,24);K.layer();whCarton(K,10,-4,6,14,12,13);whCarton(K,23,-4,6,12,12,11);whCarton(K,16,6,6,26,10,12);whCarton(K,13,-1,19,14,11,10);
 K.layer();whBox(K,31,34,-11,11,1,26,G,Bk);   // the carriage plate
 for(const t of[-10,10]){whBox(K,34,37,t-2,t+2,0,62,G,Bk);whBox(K,37,39,t-1.5,t+1.5,4,58,'#5a5e66',Bk)}whBox(K,34,39,-10,10,58,62,G,Bk);K.rod([36,-6,40],[36,6,40],1.6,G);
 // the body, the step, the counterweight, the seat and the steering wheel, the guard over the driver
 const side=whTx('fk|s',58,18,(q,w,h)=>{spR(q,Y,0,0,w,h);spR(q,pcSh(Y,1.15),0,0,w,2);spR(q,Yd,0,h-4,w,4);spR(q,Bk,6,6,10,1);spPix(q,'ZD-30',30,7,'#26232b',1)});
 whBox(K,39,97,-W+1,W-1,5,23,Y,Bk,{nt:side,pt:side});whBox(K,84,100,-W+2,W-2,5,30,Yd,Bk);whBox(K,86,99,-W+3,W-3,30,31,pcSh(Y,.6),Bk);
 whBox(K,64,76,-8,8,23,26,Bk,Bk);whBox(K,74,78,-8,8,26,38,Bk,Bk);K.rod([52,0,23],[56,0,34],2,G).rod([54,-5,35],[58,5,33],1.8,Bk);
 for(const s of[46,82])for(const t of[-W+3,W-3])K.rod([s,t,23],[s+(s<60?2:-2),t,62],1.8,Bk);
 for(let s=46;s<=82;s+=6)K.rod([s,-W+3,62],[s,W-3,62],1.1,Bk);K.rod([46,-W+3,62],[82,-W+3,62],1.6,Bk).rod([46,W-3,62],[82,W-3,62],1.6,Bk);
 K.rod([90,-W+4,31],[90,-W+4,40],1.4,G);whBox(K,88.5,91.5,-W+2.5,-W+5.5,40,42,'#f0a020','#c88018');
 return K.done(62)}

// ================= the offices, the washrooms and the break room (opt-in: these kinds also stand on approved maps) =================
// ---- the office desk with a computer (deskpc): a wooden top on panel ends, a modesty panel to the north, the monitor facing the
// chair (south, +t), keyboard, mouse, papers and a mug ----
function whDesk(v){const K=pvpKit(v,0),Wd='#9a6a3e',Wl=pcSh(Wd,1.14),Wk=pcSh(Wd,.7),H=28,w=40,d=13;
 const scr=whTx('dk|scr',20,13,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,'#4a8aa8',1,1,W_-2,H_-2);spR(q,'#6ab0c8',2,2,8,2);spR(q,'#dfe8ee',2,5,12,1);spR(q,'#dfe8ee',2,7,9,1);spR(q,'#dfe8ee',2,9,11,1)});
 const top=whTx('dk|top',d*2,w*2,(q,W_,H_)=>{spR(q,Wk,0,0,W_,H_);spR(q,Wl,1,1,W_-2,H_-2);for(let y=8;y<H_;y+=11)spR(q,pcSh(Wl,.94),1,y,W_-2,1)});
 for(const s of[-w,w-3])whBox(K,s,s+3,-d+1,d-1,0,H-2,Wd,Wk);whBox(K,-w+3,w-3,-d+1,-d+3,6,H-2,Wd,Wk);whBox(K,w-17,w-3,-d+3,d-2,6,H-2,Wd,Wk);   // ends, modesty panel, drawers
 whBox(K,-w,w,-d,d,H-2,H,Wl,Wk,{top});
 whBox(K,-6,6,-8,-5,H,H+1,'#2a2a30','#2a2a30');K.rod([0,-6.5,H+1],[0,-6.5,H+5],1.4,'#2a2a30');whBox(K,-10,10,-7.5,-5.5,H+4,H+17,'#2a2a30','#16111c',{pt:scr});
 whBox(K,-9,7,1,5,H,H+1,'#3a3a42','#2a2a30');whBox(K,10,13,2,5,H,H+1,'#3a3a42','#2a2a30');whBox(K,-30,-18,-6,4,H,H+1.2,'#f4f0e8','#d8d4c8');whBox(K,-31,-20,-4,6,H+1.2,H+1.8,'#e8e4d8','#d8d4c8');
 K.cylAt(22,-2,2.2,H,H+5,'#3a2a20','#c83a2e',8);return K.done(H+17)}
// ---- the office chair (ochair): five legs on castors, the gas column, the seat and its back (to the south, +t: it faces the desk) ----
function whChair(v){const K=pvpKit(v,0),B='#2a2a30',S='#3a3e48';for(let i=0;i<5;i++){const a=i/5*Math.PI*2+.3;K.rod([0,0,2.5],[Math.cos(a)*8,Math.sin(a)*8,1.5],1.4,B);K.cylAt(Math.cos(a)*8,Math.sin(a)*8,1.2,0,1.5,B,B,6)}
 K.rod([0,0,2.5],[0,0,11],1.8,'#8a9098');whBox(K,-7,7,-7,6,11,14,S,B);whBox(K,-6.5,6.5,5.5,8,14,30,S,B);K.rod([0,6.5,11],[0,6.5,14],2,B);return K.done(30)}
// ---- the potted plant (hplant): a pot with soil, a tuft of leaves fanning out (shaded slabs) ----
function whPlant(v){const K=pvpKit(v,0),G=['#3f8a42','#4a9a4c','#2f6b34','#5aaa58'];whCone(K,0,0,6,7.2,0,11,[[0,'#a8643a'],[9.5,'#8a4e2c']],12);K.disc(6.2,10.6,'#3a2a1e',12);
 for(let i=0;i<9;i++){const a=i/9*Math.PI*2+(i%2)*.3,r=6+(i%3)*2,h=12+(i%4)*4,col=G[i%4];K.rod([Math.cos(a)*1.5,Math.sin(a)*1.5,10],[Math.cos(a)*r,Math.sin(a)*r,h],3.2,col,1.2)}
 K.cylAt(0,0,3.5,13,22,'#4a9a4c','#3f8a42',8);return K.done(24)}
// ---- the toilet (wc): the tank against the wall (−t), the round bowl with its seat, the flush handle ----
function whToilet(v,m,dirs){const ab=whBackTo(v.x,v.y,m||26,dirs||'all'),K=pvpKit(ab==null?v:{x:v.x,y:v.y,a:ab},0),Wt='#eef0f0',Wd='#c8ccd0';whBox(K,-8,8,-14,-8,10,28,Wt,Wd);whBox(K,-8.5,8.5,-14.5,-7.5,28,29.5,'#f8fafa',Wd);K.rod([-6,-7.6,25],[-3,-7.6,25],1,'#9aa0a8');
 whBox(K,-4,4,-8,-2,0,12,Wt,Wd);K.cylAt(0,1.5,6.5,4,12.5,Wt,Wd,14);K.cylAt(0,1.5,6.8,12.5,13.6,'#e4e6e8',Wd,14);K.cylAt(0,1.5,4.2,12.8,13.8,'#5a7a8a','#5a7a8a',12);whBox(K,-3,3,-4,-1,0,4,Wt,Wd);return K.done(30)}
// ---- the row of washbasins (sinkrow): a counter with three basins and taps, the cabinet under it, a long mirror on the wall ----
function whSinks(v){const L=70,ab=whBackTo(v.x,v.y,24,'all'),K=pvpKit(ab==null?v:{x:v.x,y:v.y,a:ab},L),C='#d8dce0',Cd=pcSh(C,.75),H=28;
 const front=whTx('sk|f',L,H-2,(q,w,h)=>{spR(q,WHO,0,0,w,h);spR(q,'#8a9098',1,0,w-2,h-1);for(let x=1;x<w-1;x+=23){spR(q,'#9aa0a8',x+1,1,21,h-4);spR(q,'#5a5e66',x+18,h/2-3,1.5,6)}});
 const top=whTx('sk|t',16,L,(q,w,h)=>{spR(q,Cd,0,0,w,h);spR(q,C,1,1,w-2,h-2);for(const y of[12,35,58]){q.fillStyle='#b8bec4';q.beginPath();q.ellipse(w/2+1,y,5,8,0,0,7);q.fill();q.fillStyle='#e8ecf0';q.beginPath();q.ellipse(w/2+1,y,4,7,0,0,7);q.fill();q.fillStyle='#5a5e66';q.fillRect(w/2,y,2,2)}});
 whBox(K,1,L-1,-6,8,0,H-2,'#8a9098',WHO,{pt:front});whBox(K,0,L,-8,8,H-2,H,C,Cd,{top});
 for(const s of[12,35,58]){K.rod([s,-6,H],[s,-6,H+6],1.4,'#c8ccd4').rod([s,-6,H+6],[s,-2,H+5],1.2,'#c8ccd4')}
 const mir=whTx('sk|m',L-4,26,(q,w,h)=>{spR(q,'#8a9098',0,0,w,h);spR(q,'#a8c8d8',1,1,w-2,h-2);q.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<5;i++){q.fillRect(8+i*14,3+i,3,h-8);q.fillRect(11+i*14,3+i,1,h-10)}});
 whBox(K,2,L-2,-8,-7.2,H+10,H+36,'#8a9098','#6a7078',{pt:mir});whBox(K,L-8,L-3,-7.2,-4,H+12,H+21,'#e8ecf0','#b8bec4');return K.done(H+36)}
// ---- the break table (btable): a laminate top on steel legs, a coffee maker, mugs and a pizza box ----
function whBreak(v){const K=pvpKit(v,0),T='#c8c0b0',M='#6a7078',H=25;for(const s of[-22,22])for(const t of[-5,5])K.rod([s,t,0],[s,t,H-1],1.6,M);
 whBox(K,-25,25,-7,7,H-1.5,H,T,pcSh(T,.75));whBox(K,-20,-10,-5,3,H,H+12,'#2a2a30','#16111c');whBox(K,-19,-11,1,3.5,H,H+6,'#3a2a20','#6a4a30');
 whBox(K,0,14,-5,5,H,H+2,'#f0ece0','#c83a2e');K.cylAt(19,0,1.8,H,H+4,'#e8e4d8','#3a7ae0',8).cylAt(-4,3,1.8,H,H+4,'#e8e4d8','#e83a2e',8);return K.done(H+12)}

// ---- the staff lockers (lockstrip): a row of tall lockers, doors (with vents, handles and number plates) away from the wall behind
// them, whichever side that is; its colours as the School's lockers ----
function whLockers(v){const L=92,ab=whBackTo(v.x,v.y,22,Math.abs(Math.sin(v.a))>.5?'ew':'ns'),K=pvpKit(ab==null?v:{x:v.x,y:v.y,a:ab},L),H=64,C=['#4a6a8a','#2a3e54','#8a9098'];
 const doors=whTx('lk|d',L,H,(q,w,h)=>{for(let k=0,i=0;k<w;k+=15.33,i++){const c=C[i%3==1?1:i%5==2?2:0],x=Math.round(k),s_=Math.round(k+15.33)-x;spR(q,WHO,x,0,s_,h);spR(q,c,x+1,1,s_-2,h-2);spR(q,pcSh(c,1.18),x+1,1,s_-2,1);
  for(let j=0;j<4;j++)spR(q,'rgba(0,0,0,.45)',x+3,5+j*2.5,s_-6,1);spR(q,'#d8dce4',x+4,16,5,3);spR(q,'#c8ccd4',x+s_-4,h/2-3,1.5,6);spR(q,'rgba(0,0,0,.3)',x+1,h-5,s_-2,4);spR(q,'rgba(0,0,0,.35)',x+1,h/2+8,s_-2,1)}});
 const side=whTx('lk|s',16,H,(q,w,h)=>{spR(q,WHO,0,0,w,h);spR(q,'#3a5068',1,1,w-2,h-2)});
 whBox(K,0,L,-8,8,0,H,'#5a6e84',WHO,{pt:doors,nt:side,s0:side,s1:side});whBox(K,-.5,L+.5,-8.5,8.5,H,H+2,'#6a7e94','#2a3e54');return K.done(H+2)}

// under a roof (a roof feature, seen or not) a piece's shadow is the short soft indoor one (a ceiling over it), as the School's 'in' pieces
function whUnder(x,y){const F=typeof PVMD!='undefined'&&PVMD&&PVMD.feats;return !!(F&&F.some(f=>f.f=='roof'&&x>=f.x&&x<=f.x+f.w&&y>=f.y&&y<=f.y+f.h))}
const whIn=fn=>v=>{const M=fn(v);if(M&&whUnder(v.x,v.y))M.shadow=g=>pvpShadow(g,M.S,.25,.26);return M};
// the kinds and where each model's middle stands north of the prop's base (half its ground box); opt: only on WHMAPS
Object.assign(PVVP,{wcont:{m:whIn(whCont),d:14},guardbooth:{m:whIn(whBooth),d:42},lotgate:{m:whIn(whGate),d:8},dirsign2:{m:whIn(whHwySign),d:3},can:{m:whIn(whCan),d:4},cone:{m:whIn(whConeP),d:3},tire:{m:whIn(whTire),d:5},
 barrel:{m:whIn(whBarrel),d:6},firebarrel:{m:whIn(whFireBarrel),d:6},pallet:{m:whIn(whPalletP),d:8},box:{m:whIn(whBoxP),d:4,opt:WHMAPS},crate:{m:whIn(whCrate),d:9,opt:WHMAPS},pbox:{m:whIn(whPbox),d:7},
 conveyor:{m:whIn(whConveyor),d:6},panel:{m:whIn(whPanel),d:6},shelf:{m:whIn(whRack),d:6,opt:WHMAPS},forklift:{m:whIn(whForklift),d:12},
 deskpc:{m:whIn(whDesk),d:14,opt:WHMAPS},ochair:{m:whIn(whChair),d:4,opt:WHMAPS},hplant:{m:whIn(whPlant),d:4,opt:WHMAPS},wc:{m:whIn(whToilet),d:14,opt:WHMAPS},sinkrow:{m:whIn(whSinks),d:35,opt:WHMAPS},btable:{m:whIn(whBreak),d:6},lockstrip:{m:whIn(whLockers),d:9}});
