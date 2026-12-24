//# world/perspective-props.js — the 2.5D view's furniture and cars: raised boxes instead of flat pictures
// The owner asked for the cars and the furniture on Dave's House in 2.5D, and for the TV as a slim set standing on a low cabinet (Nov 2026).
// On a 2.5D map (perspective.js) the furniture and appliances in PVPH and the cars in PVCAR are not painted flat into the background:
// while cmPaint paints the map, pvPropAdd draws each one on its own, keeps its solid pixels and makes darker side copies in its main
// colour (only its soft shadow goes into the background), and pvPropsDraw stacks the side copies from the floor up to the piece's
// height each frame, the top picture last, every layer scaled about the middle of the view like the walls (so the sides that face
// the middle show). A car is a low body and a taller cabin where its glass is. The TV (tvs_tv) is three boxes: a low cabinet on its
// footprint, a stand and a thin panel with the screen on the front. Things under a roof that is down are not drawn. Nothing about
// what blocks moving changes (the furniture stays non-solid where the map says so; cars keep their collision boxes). Tests and other
// places without real canvases get the flat pictures as before.
// The wood rail fence (the woodfence path) stands up too: posts every 40 px with two rails between them; only its shadow is painted.
const PVPH={kfridge:62,wardrobe:66,dress_w:34,dress_s:30,mbed:20,bed:20,nstand:20,tub:18,toilet:16,msink:30,shower:70,washer:34,bookshelf:64,fplace:40,
 kc_range:30,kc_sink:30,kc_long:30,kc_base:30,kisland:30,ktable:24,ktable_l:24,sdesk:28,chair:14,sofa3:22,sofa2:22,armch:22,coffeetable:14,
 craftbench:30,gbench:30,gcab_w:60,tirestack:26,grill:32,bench:12,hplant:28,acunit:28,
 // Zombville General's (Nov 30): beds, gurneys, seats, desks, cabinets, machines, counters, the chapel's pews and altar
 pbed:22,gurney:18,wseat:16,wseat2:16,recl:22,lounge:18,pew:16,deskpc:28,ctable:24,ochair:16,cabinet:44,stershelf:50,vending:60,stool:12,hctab:14,kfridge2:62,fcab:40,wc:18,wchair:18,
 medcart:30,labfrz:56,counter:30,ortable:24,mayo:22,backtab:24,o2rack:40,anesth:40,privscr:46,infodesk:30,admdesk:30,nstation:30,rxcounter:30,rxshelf:50,servline:30,cbar:30,drinkst:44,
 trayrack:44,giftshelf:44,cardrack:40,kprep:30,kpantry:56,dishmach:40,mtrolley:36,mri:40,ctscan:40,xray:40,labbench:30,fumehood:56,mdrawers:56,autopsy:26,obtable:26,linen:30,hvent:36,
 scrubsink:30,sinkrow:30,planter:20,planterb:24,pbench:14,column:100,lockrow:60,stall:56,hkiosk:44,altar:30,biobin:22,cot:12,cotx:12,cmdtable:26,suppal:20,crate:24,table:24,waterst:40,micro:12,
 // the School's (Dec 9): desks, tables, lockers, shelves and the trophy case, the nurse's bed, fountains, picnic tables, the buses
 sdeskx:28,tdesk:30,rtable:24,lockerx:64,couch:24,shelf:60,trophy:56,cooler:26,fount:34,hbed:24};
// cars: [body height, cabin height, the cabin only behind the windscreen (a pickup's cab)] (sedans, pickups and the camper van are
// 3D models instead: perspective-vehicles.js)
const PVCAR={hatch:[22,42],sedan:[22,42],police:[22,42],taxi:[22,42],limo:[22,42],hearse:[24,46],suv:[26,52],pickup:[24,46,1],van:[26,60]};
// the TV: [x0,y0,x1,y1,h0,h1,top colour,side colour,front texture] in the prop's own frame (front = +y, the footprint is y -14..0)
const PVTVB=[[-33,-14,33,0,0,18,'#c08f56','#8a6234','cons'],[-6,-10,6,-4,18,21,'#1c1c22','#24242a',''],[-25,-9,25,-6,21,49,'#2e3036','#1a1a1e','scr']];
let PVPQ=null,PVTVT=null,PVMD=null;   // PVMD: the map being painted (cmPaint), for pieces that look at their neighbours (the hoops)
// does this map thing stand up in the 2.5D view?
function pvPropOK(o){if(!o||o.dc||o.fx)return false;if(o.veh)return !!(PVCAR[o.veh]||typeof PVVK!='undefined'&&PVVK[o.veh]&&(typeof PVVK[o.veh]!='function'||!PVVK[o.veh].opt||pvOptOK(PVVK[o.veh].opt)));return !!(PVPH[o.k]||o.k=='tvs_tv'||typeof pvVP!='undefined'&&pvVP(o.k)&&pvOptOK(pvVP(o.k).opt)||typeof PVMK!='undefined'&&PVMK.has(o.k)&&pvOptOK(PVMOPT[o.k]))}
// a prop model that is opt-in per map (opt: 1 the maps in PVYARD, or its own Set of map ids) stands up only on those maps
function pvOptOK(op){if(!op)return true;const S=op instanceof Set?op:typeof PVYARD!='undefined'?PVYARD:null;return !!(S&&PVMD&&S.has(PVMD.id))}
// a picture cut to its solid pixels, the side copies (the main colour, darker low down, plus tyres on a car), a glass copy and its soft shadow
function pvPCut(src,car){const w=src.width,h=src.height,mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 const c=mk(),g=c.getContext('2d');g.drawImage(src,0,0);const d=g.getImageData(0,0,w,h),D=d.data,sh=mk(),sq=sh.getContext('2d'),sd=sq.createImageData(w,h),S=sd.data,B={};
 for(let i=0;i<D.length;i+=4){const a=D[i+3];if(a>=190){D[i+3]=255;const r=D[i],gg=D[i+1],b=D[i+2];if(r+gg+b>=120&&!(b>150&&b>r+30)){const k=(r>>4)*256+(gg>>4)*16+(b>>4);B[k]=(B[k]||0)+1}}
  else{S[i]=D[i];S[i+1]=D[i+1];S[i+2]=D[i+2];S[i+3]=a;D[i+3]=0}}
 g.putImageData(d,0,0);sq.putImageData(sd,0,0);let bk=0x888,bn=-1;for(const k in B)if(B[k]>bn){bn=B[k];bk=+k}const mc=[bk>>8,bk>>4&15,bk&15].map(v=>v*16+8);
 const fill=(col,tyres)=>{const s=mk(),q=s.getContext('2d');q.drawImage(c,0,0);q.globalCompositeOperation='source-in';q.fillStyle=col;q.fillRect(0,0,w,h);
  if(tyres){q.fillStyle='#121014';const vt=h>w,L=vt?h:w;for(const f of[.2,.78]){const a=Math.round(L*f)-5;if(vt)q.fillRect(0,a,w,11);else q.fillRect(a,0,11,h)}}return s};
 const sc=k=>'rgb('+mc.map(v=>Math.round(v*k)).join(',')+')';
 return{top:c,lo:fill(sc(.5),car),hi:fill(sc(.68),0),dk:fill(sc(.36),0),gl:car?fill('#3c4e5e',0):null,sh}}
// one thing, drawn on its own instead of flat (cmPaint calls this on a 2.5D map); 1 if it was taken
function pvPropAdd(g,o){const n=PVPQ?PVPQ.length:0,r=pvPropAdd_(g,o);if(r&&PVPQ)for(let i=n;i<PVPQ.length;i++)PVPQ[i].src=o;return r}   // src: the map object a standing piece was made from
function pvPropAdd_(g,o){if(!PVPQ||!pvPropOK(o)||typeof document=='undefined'||!document.createElement)return 0;
 try{if(o.k=='tvs_tv')return pvTVAdd(g,o);
  // sedans, pickups, the camper van, the school buses and the playground are 3D models (perspective-vehicles.js, perspective-yard.js)
  if((o.veh||typeof pvVP!='undefined'&&pvVP(o.k)&&pvOptOK(pvVP(o.k).opt))&&typeof pvVehAdd=='function'&&pvVehAdd(g,o))return 1;
  // furniture built as 3D pieces (perspective-models.js); the rest stacks its picture
  if(typeof pvModelAdd=='function'&&pvModelAdd(o))return 1;
  // a prop model that could not be built (no real canvas) and has no stacking height keeps its flat picture
  if(!o.veh&&!PVPH[o.k])return 0;
  const B=o.veh?cmHW(o.veh):cmOB(o.k);if(!B)return 0;const N=Math.ceil(Math.hypot(o.veh?B[0]:B.w,o.veh?B[1]:B.h)*1.2)+24,cv=document.createElement('canvas');cv.width=cv.height=N;
  const q=cv.getContext('2d');if(!q||!q.getImageData)return 0;const on=vRec.on;vRec.on=0;try{q.translate(N/2-o.x,N/2-o.y);if(o.veh)cmCar(q,o);else cmProp(q,o)}finally{vRec.on=on}
  const D=q.getImageData(0,0,N,N).data;let x0=N,y0=N,x1=-1,y1=-1;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(D[(y*N+x)*4+3]>0){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<0)return 0;
  const cr=document.createElement('canvas');cr.width=x1-x0+1;cr.height=y1-y0+1;cr.getContext('2d').drawImage(cv,-x0,-y0);cv.width=cv.height=0;
  const car=o.veh?PVCAR[o.veh]:null,S=pvPCut(cr,!!car),m={x:o.x-N/2+x0,y:o.y-N/2+y0,w:cr.width,h:cr.height,S,cx:o.x,cy:o.y,hb:car?car[0]:PVPH[o.k]};m.y2=m.y+m.h;
  if(car){const w=m.w,h=m.h,vt=h>w,L=vt?h:w,A=vt?w:h,T=S.top.getContext('2d').getImageData(0,0,w,h).data;let f=1e9,l=-1;
   for(let i=0;i<L;i++){let n=0;for(let j=0;j<A;j++){const k=((vt?i:j)*w+(vt?j:i))*4;if(T[k+3]&&T[k+2]>150&&T[k+2]>T[k]+30)n++}if(n>A*.25){if(i<f)f=i;if(i>l)l=i}}
   if(l>=0){let a0=f-1,a1=l+1;if(car[2]){const fr=f<L/2;a0=fr?f-1:l-L*.3;a1=fr?f+L*.3:l+1}a0=Math.max(0,Math.round(a0));a1=Math.min(L,Math.round(a1));m.ht=car[1];m.cab=vt?[3,a0,w-6,a1-a0]:[a0,3,a1-a0,h-6]}}
  g.drawImage(S.sh,m.x,m.y);g.globalAlpha=.22;g.drawImage(S.dk,m.x+2,m.y+3);g.globalAlpha=1;PVPQ.push(m);return 1}catch(e){return 0}}
// the TV: its boxes in the map's frame (a quarter turn at a time), which face is the front, and a soft shadow on the floor
function pvTVAdd(g,o){const r=((Math.round((o.r||0)/90)%4)+4)%4,ca=[1,0,-1,0][r],sa=[0,1,0,-1][r],T=(x,y)=>[o.x+x*ca-y*sa,o.y+x*sa+y*ca],fn=[-sa,ca];
 const BX=PVTVB.map(([a,b,c,d,h0,h1,top,side,tx])=>{const p=T(a,b),q=T(c,d);return{x0:Math.min(p[0],q[0]),y0:Math.min(p[1],q[1]),x1:Math.max(p[0],q[0]),y1:Math.max(p[1],q[1]),h0,h1,top,side,tx}});
 const c=BX[0];g.fillStyle='rgba(10,8,6,.22)';g.fillRect(c.x0+1,c.y0+2,c.x1-c.x0,c.y1-c.y0);
 const m={tv:1,BX,fn,x:c.x0-30,y:c.y0-30,w:c.x1-c.x0+60,h:c.y1-c.y0+60,cx:o.x,cy:o.y};m.y2=c.y1;PVPQ.push(m);return 1}
// the cabinet's doors and the screen, drawn once
function pvTVTex(){if(PVTVT)return PVTVT;const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
 PVTVT={cons:mk(64,18,(q,w,h)=>{q.fillStyle='#a87642';q.fillRect(0,0,w,h);q.fillStyle='#16111c';q.fillRect(0,0,w,1);q.fillRect(0,h-1,w,1);
   for(const[x,ww]of[[2,19],[43,19]]){q.fillStyle='#16111c';q.fillRect(x,3,ww,12);q.fillStyle='#b98a52';q.fillRect(x+1,4,ww-2,10);q.fillStyle='#e8d8a8';q.fillRect(x+(x<30?ww-4:2),8,2,2)}
   q.fillStyle='#16111c';q.fillRect(23,3,18,12);q.fillStyle='#2a1e14';q.fillRect(24,4,16,10);q.fillStyle='#3a3c44';q.fillRect(26,9,12,4);q.fillStyle='#ff4a3a';q.fillRect(36,10,1,1)}),
  scr:mk(48,28,(q,w,h)=>{q.fillStyle='#141418';q.fillRect(0,0,w,h);const gr=q.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#3a6a8a');gr.addColorStop(.55,'#2a4a6a');gr.addColorStop(1,'#1e3048');q.fillStyle=gr;q.fillRect(2,2,w-4,h-4);
   q.fillStyle='rgba(120,200,120,.55)';q.fillRect(4,16,40,8);q.fillStyle='rgba(255,230,140,.8)';q.fillRect(30,5,6,6);q.fillStyle='rgba(255,255,255,.18)';for(let i=0;i<10;i++)q.fillRect(8+i*2,3+i,2,1);q.fillStyle='#e8e8e8';q.fillRect(23,h-2,2,1)})};return PVTVT}
// pvMake: the list for the frame, each with the roof over it, back to front; a 3D piece that pokes into a wall slides out of it
function pvPropsTake(roofAt,W){const L=PVPQ||[];PVPQ=null;for(const m of L){if(m.mdl&&typeof pvModelFit=='function')pvModelFit(m,W);m.r=roofAt(m.cx,m.cy,0)||null}return L.sort((a,b)=>a.y2-b.y2)}
// every frame (pvFrame, under the walls): the pieces in view whose roof is up (the TVs and the 3D pieces stand up after the walls: pvAfter)
function pvPropsDraw(V,g,c,Z,pr,v0,v1,v2,v3){const L=V.PP;if(!L||!L.length)return;const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 const at=(img,x,y,h,clip)=>{const s=1/(1-h/Z),X0=c.x+(x-c.x)*s,Y0=c.y+(y-c.y)*s;if(clip){const[a,b,w,hh]=clip;if(w>0&&hh>0)g.drawImage(img,a,b,w,hh,X0+a*s,Y0+b*s,w*s,hh*s)}else g.drawImage(img,X0,Y0,img.width*s,img.height*s)};
 for(const m of L){if(m.r&&m.r.a>=.999)continue;if(m.x>v2||m.x+m.w<v0||m.y>v3||m.y+m.h<v1)continue;if(m.tv||m.mdl||m.v3)continue;
  // layers far enough apart to leave no gaps: one a pixel's shift at a time
  const far=Math.max(Math.abs(m.cx-c.x),Math.abs(m.cy-c.y))+Math.max(m.w,m.h)/2,st=Math.max(1,Math.min(4,Math.floor(Z*.9/Math.max(far,1)))),S=m.S;
  for(let h=0;h<m.hb;h+=st)at(h<1?S.dk:h<m.hb*.5?S.lo:S.hi,m.x,m.y,h);at(S.top,m.x,m.y,m.hb);
  if(m.cab){for(let h=m.hb;h<m.ht;h+=st)at(h>m.ht-3?S.hi:S.gl,m.x,m.y,h,m.cab);at(S.top,m.x,m.y,m.ht,m.cab)}}
 g.imageSmoothingEnabled=sm}
// the TV's boxes: the faces toward the middle of the view, then the top; the cabinet front and the screen are pictures
function pvTVDraw(m,g,c,pr){const TX=pvTVTex(),poly=(P,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)g.lineTo(P[i][0],P[i][1]);g.closePath();g.fill()};
 for(const b of m.BX){const{x0,y0,x1,y1,h0,h1}=b,F=[[[0,1],[x0,y1],[x1,y1]],[[0,-1],[x1,y0],[x0,y0]],[[1,0],[x1,y1],[x1,y0]],[[-1,0],[x0,y0],[x0,y1]]];
  for(const[n,a,e]of F){if((c.x-a[0])*n[0]+(c.y-a[1])*n[1]<=0)continue;const tx=b.tx&&n[0]==m.fn[0]&&n[1]==m.fn[1]?TX[b.tx]:null,BL=pr(a[0],a[1],h0),BR=pr(e[0],e[1],h0),TL=pr(a[0],a[1],h1),TR=pr(e[0],e[1],h1);
   if(tx){g.save();g.transform((BR[0]-BL[0])/tx.width,(BR[1]-BL[1])/tx.width,(TL[0]-BL[0])/tx.height,(TL[1]-BL[1])/tx.height,BL[0],BL[1]);g.transform(1,0,0,-1,0,tx.height);g.drawImage(tx,0,0);g.restore()}
   else poly([BL,BR,TR,TL],pvSh(b.side,pvLit(n[0],n[1])))}
  poly([pr(x0,y0,h1),pr(x1,y0,h1),pr(x1,y1,h1),pr(x0,y1,h1)],b.top);
  if(b.tx=='cons'){g.strokeStyle='#16111c';g.lineWidth=1;const P=[pr(x0,y0,h1),pr(x1,y0,h1),pr(x1,y1,h1),pr(x0,y1,h1)];g.beginPath();g.moveTo(P[0][0],P[0][1]);for(const p of P.slice(1))g.lineTo(p[0],p[1]);g.closePath();g.stroke()}}}
// ----- the wood rail fence -----
let PVFQ=null;
// while the map is painted (cmPaint): its shadow into the background, the fence into the queue (pvMake takes it as V.FN)
function pvFenceAdd(g,o){if(!PVPQ||!o||o.p!='woodfence')return 0;let P=null;try{P=cmPathSm(o)}catch(e){}if(!P||P.length<2)return 0;
 try{cmLine(g,cmOffset(P,3),3,'rgba(0,0,0,.2)','butt')}catch(e){}const K=pcK(cmCol(o.c,'#7a5232')),posts=[];cmAlong(P,40,(x,y)=>posts.push([x,y]),20);
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}
 (PVFQ=PVFQ||[]).push({P,K,posts,bb:[x0,y0,x1,y1]});return 1}
function pvFenceTake(){const L=PVFQ||[];PVFQ=null;return L}
// every frame (pvFrame, under the walls): the fence in stretches of 8 rails, each a cached picture (perspective-models.js pvCache)
function pvFenceDraw(V,g,c,pr,v0,v1,v2,v3){let nf=0;V.FND=HS&&HS.FT?[]:null;if(typeof PVCN!='undefined'&&PVCN.hon)PVCN.v=Math.max(0,typeof PL!='undefined'&&P?PL.indexOf(P):0);   // (each part of a split screen its own pictures: the fence is drawn before pvAfter sets this)
 for(const f of V.FN||[]){if(f.bb[0]>v2||f.bb[2]<v0||f.bb[1]>v3+40||f.bb[3]<v1)continue;
  if(!f.ch){f.ch=[];for(let i=0;i<f.P.length-1;i+=8){const P=f.P.slice(i,i+9);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}
   f.ch.push({P,posts:f.posts.filter(([x,y])=>x>=Math.min(P[0][0],P[P.length-1][0])-.01&&x<Math.max(P[0][0],P[P.length-1][0])+(i+9>=f.P.length?.01:0)),bb:f.tw?[x0-12,y0-12,x1+12,y1+12]:[x0-4,y0-4,x1+4,y1+4]})}}
  for(const h of f.ch){const b=h.bb;if(b[0]>v2||b[2]<v0||b[1]-(f.still?f.H:0)>v3||b[3]<v1)continue;let a=1e9,e=1e9,r=-1e9,t=-1e9;for(const x of[b[0],b[2]])for(const y of[b[1],b[3]])for(const z of[0,f.tw?f.H+4:30]){const p=pr(x,y,z);a=Math.min(a,p[0]);e=Math.min(e,p[1]);r=Math.max(r,p[0]);t=Math.max(t,p[1])}if(f.still){a=b[0];e=b[1]-(h.H||f.H);r=b[2];t=b[3]}
   if(typeof pvCache!='function'){pvFenceBit(f,h,g,c,pr);continue}
   if(V.FND){const B=[a,e,r,t],v=PVCN.v;V.FND.push({h,q:B,pr,H:f.tw?f.H:28,soft:f.tw=='chain',dr:()=>{const v0=PVCN.v;PVCN.v=v;try{pvCache(h,g,c,B,'f',q=>pvFenceBit(f,h,q,c,pr),0,null,0)}finally{PVCN.v=v0}}})}   // (drawn again over whoever stands behind it: ftFenceOver)
   // (Dec 15, the honest rule, perspective-models.js: a stretch is painted again when its top's lean is PVCE px old, at most PVFK
   // stretches a frame; before, only after 16 px of camera, 64 with many in view: its rails 1–4 px behind. f.still: a stretch that looks the same from everywhere, plants standing as pictures do: painted once)
   if(PVCN.hon){const q=(h._pcs||[])[PVCN.v],Z=V.z||PVZ,hf=f.tw?f.H+4:30,er=q&&q.w&&!f.still?Math.hypot(c.x-q.cx,c.y-q.cy)*hf/Math.max(50,Z-hf):0,go=er>=PVCJ||er>=PVCE&&nf<PVFK;if(go)nf++;pvCache(h,g,c,[a,e,r,t],'f',q=>pvFenceBit(f,h,q,c,pr),go?PVCJ:0,null,0)}
   else pvCache(h,g,c,[a,e,r,t],'f',q=>pvFenceBit(f,h,q,c,pr))}}}
const PVFK=6;
// a stretch of fence: the rails (a board on its edge, outlined), then the posts (boxes) in front of them
function pvFenceBit(f,h,g,c,pr){if(f.tw){twFenceBit(f,h,g,c,pr);return}   // a town map's other fences, hedges and sandbags (town-pieces.js)
 const RL=[[7,12,'l'],[17,22,'b']],PH=28,P=h.P;{
  for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];
   let nx=a[1]-b[1],ny=b[0]-a[0];if((c.x-a[0])*nx+(c.y-a[1])*ny<0){nx=-nx;ny=-ny}const nl=Math.hypot(nx,ny)||1,lit=pvLit(nx/nl,ny/nl);
   for(const[h0,h1,k]of RL){pvPoly(g,[pr(a[0],a[1],h0-1),pr(b[0],b[1],h0-1),pr(b[0],b[1],h1+1),pr(a[0],a[1],h1+1)],'#16111c');pvPoly(g,[pr(a[0],a[1],h0),pr(b[0],b[1],h0),pr(b[0],b[1],h1),pr(a[0],a[1],h1)],pvSh(f.K[k],lit))}}
  for(const[x,y]of h.posts){const x0=x-2.5,x1=x+2.5,y0=y-2.5,y1=y+2.5;
   for(const[n,A,B]of[[[0,1],[x0,y1],[x1,y1]],[[0,-1],[x1,y0],[x0,y0]],[[1,0],[x1,y1],[x1,y0]],[[-1,0],[x0,y0],[x0,y1]]]){if((c.x-A[0])*n[0]+(c.y-A[1])*n[1]<=0)continue;
    const Q=[pr(A[0],A[1],0),pr(B[0],B[1],0),pr(B[0],B[1],PH),pr(A[0],A[1],PH)];pvPoly(g,Q,pvSh(f.K.d,pvLit(n[0],n[1])));g.strokeStyle='rgba(22,17,28,.7)';g.lineWidth=1;g.beginPath();g.moveTo(Q[0][0],Q[0][1]);for(const q of Q.slice(1))g.lineTo(q[0],q[1]);g.closePath();g.stroke()}
   const T=[pr(x0,y0,PH),pr(x1,y0,PH),pr(x1,y1,PH),pr(x0,y1,PH)];pvPoly(g,T,f.K.b);g.strokeStyle='rgba(22,17,28,.8)';g.beginPath();g.moveTo(T[0][0],T[0][1]);for(const q of T.slice(1))g.lineTo(q[0],q[1]);g.closePath();g.stroke()}}}
