//# world/perspective-models.js — the 2.5D view's furniture as 3D pieces, open French doors, and everything that stands up after the walls
// The owner's tilted mock-ups of Dave's House (Nov 2026), made the game: furniture with its drawers and doors on the front and a plain
// top (not the flat picture lying on the floor), a toilet with its tank behind the bowl, sofas and chairs with backs, beds with
// headboards, a glass shower, a slim TV on its cabinet, French doors folded back flat against the wall beside their doorway, and the
// crafting bench (perspective-bench.js). Every piece keeps its back against the wall behind it: one that would poke into a wall is
// slid out along its front until it clears.
// Each piece (PVMB kinds: a box; the others: a few boxes, a round stack or glass) is built while the map is painted from the prop's
// own picture: its rows above the split are the top, the rows below it the front, and the sides take the picture's main colour.
// They are drawn after the walls (pvAfter, called by pvFrame), nearest the back first, so a wall never covers the piece in front of it.
// A wall nearer the camera than a piece hides the part of it behind that wall (clipped to the wall's outline); a see-through wall
// (south of the player, pvFrame) lets it show dimmed.
// Tests and other places without real canvases fall back to the stacked pictures (perspective-props.js).
// box kinds: [the picture's row where the top ends and the front starts, depth, height]
const PVMB={kfridge:[14,28,62],wardrobe:[7,14,66],dress_w:[9,14,34],dress_s:[9,14,30],nstand:[10,12,20],kc_range:[6,22,30],kc_sink:[17,22,30],kc_long:[17,22,30],kc_base:[17,22,30],
 kisland:[25,28,30],washer:[16,22,34],bookshelf:[5,10,64],fplace:[12,14,40],gcab_w:[7,14,60],bench:[8,10,12],tub:[20,26,18]};
const PVMK=new Set([...Object.keys(PVMB),'gbench','mbed','bed','msink','ktable','ktable_l','coffeetable','sdesk','chair','sofa3','sofa2','armch','toilet','shower']);
let PVVAN=null,PVDT=null;
function pvMkC(w,h){const c=document.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);return c}
// a quarter turn at a time: cos and sin of the prop's turn
function pvRot(o){const r=((Math.round((+o.r||0)/90)%4)+4)%4;return[[1,0,-1,0][r],[0,1,0,-1][r],r]}
// the prop's picture unturned, its feet (x, y) at the middle of its bottom edge
function pvMSprite(o){const B=cmOB(o.k);if(!B)return null;const w=B.w,h=B.h,N=Math.max(w,h)*2+40,c=pvMkC(N,N),q=c.getContext('2d');if(!q||!q.getImageData)return null;
 const on=vRec.on;vRec.on=0;try{q.translate(N/2-o.x,N-10-o.y);cmProp(q,Object.assign({},o,{r:0}))}finally{vRec.on=on}
 const s=pvMkC(w,h);s.getContext('2d').drawImage(c,N/2-w/2,N-10-h,w,h,0,0,w,h);c.width=c.height=0;return s}
// the solid part of a picture's rows r0..r1: [x0,x1,y0,y1]
function pvOpq(s,r0,r1){const w=s.width,D=s.getContext('2d').getImageData(0,0,w,s.height).data;let x0=w,x1=-1,y0=1e9,y1=-1;
 for(let y=r0;y<r1;y++)for(let x=0;x<w;x++)if(D[(y*w+x)*4+3]>=170){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return[x0,x1,y0,y1]}
// a picture's main colour (its commonest solid, not too dark), as #rrggbb
function pvMCol(s){const D=s.getContext('2d').getImageData(0,0,s.width,s.height).data,B={};for(let i=0;i<D.length;i+=4){if(D[i+3]<190)continue;const r=D[i],g=D[i+1],b=D[i+2];if(r+g+b<120)continue;const k=(r>>4)*256+(g>>4)*16+(b>>4);B[k]=(B[k]||0)+1}
 let bk=0x888,bn=-1;for(const k in B)if(B[k]>bn){bn=B[k];bk=+k}return'#'+[bk>>8,bk>>4&15,bk&15].map(v=>(v*16+8).toString(16).padStart(2,'0')).join('')}
function pvDk(hex,k){const n=parseInt(hex.slice(1),16);return'#'+[n>>16,n>>8&255,n&255].map(v=>Math.round(v*k).toString(16).padStart(2,'0')).join('')}
// a part: a box in the piece's own frame (front = +y; most pieces have their front edge at y=0), a picture or a colour on each face
function pvBox(x0,y0,x1,y1,h0,h1,f){return Object.assign({t:'box',x0,y0,x1,y1,h0,h1},f)}
// the front of a bathroom vanity: two doors
function pvVanity(){if(PVVAN)return PVVAN;const c=pvMkC(22,14),q=c.getContext('2d');q.fillStyle='#e8e4dc';q.fillRect(0,0,22,14);q.fillStyle='#16111c';q.fillRect(0,0,22,1);q.fillRect(10,1,1,13);
 q.fillStyle='#c8c4bc';q.fillRect(1,1,9,12);q.fillRect(11,1,10,12);q.fillStyle='#8a8f96';q.fillRect(8,6,1,3);q.fillRect(12,6,1,3);return PVVAN=c}
// the parts of one piece, from its picture
function pvModel(o){const k=o.k,s=pvMSprite(o);if(!s)return null;const w=s.width,h=s.height,L=x=>x-w/2,Y=r=>r-h,P=[];const[a0,a1,t0,b1]=pvOpq(s,0,h);if(a1<0)return null;const mc=pvMCol(s);
 if(PVMB[k]){const[sp,D,H]=PVMB[k],x0=L(a0),x1=L(a1+1),yb=Y(t0);P.push(pvBox(x0,yb,x1,yb+D,0,H,{tp:[a0,t0,a1-a0+1,sp-t0],fr:[a0,sp,a1-a0+1,b1+1-sp],side:pvDk(mc,.75),open:k=='bench'}))}
 // a workbench: the worktop and drawers a box, its pegboard flat on the wall behind (seen mostly from above: a worktop with tools on it)
 else if(k=='gbench'){const x0=L(a0),x1=L(a1+1),yb=Y(t0),WT=pvMkC(a1-a0+1,22),q=WT.getContext('2d'),W_=WT.width;q.fillStyle='#16111c';q.fillRect(0,0,W_,22);q.fillStyle='#b08a5a';q.fillRect(1,0,W_-2,21);
  for(let t=4;t<22;t+=5){q.fillStyle='rgba(90,60,30,.35)';q.fillRect(1,t,W_-2,1)}q.fillStyle='rgba(255,240,200,.3)';q.fillRect(1,19,W_-2,2);
  q.fillStyle='#6a6e78';q.fillRect(40,6,9,6);q.fillStyle='#4a4e58';q.fillRect(42,8,5,2);q.fillStyle='#c9cdd4';q.fillRect(8,9,14,3);q.fillStyle='#8a5a2a';q.fillRect(4,9,5,3);q.fillStyle='#c0392b';q.fillRect(26,5,3,9);q.fillStyle='#e8b830';q.fillRect(W_-10,12,5,5);
  P.push(pvBox(x0,yb,x1,yb+22,0,26,{tpC:WT,fr:[a0,13,a1-a0+1,b1+1-13],side:'#6a4a2a'}));P.push(pvBox(L(3),yb,L(57),yb+1.5,26,44,{fr:[3,1,54,12],side:'#8a6a42',top:'#8a6a42'}))}
 // beds: the mattress (the picture on top), a headboard at the back
 else if(k=='mbed'||k=='bed'){const x0=L(a0),x1=L(a1+1),D=b1+1-t0;P.push(pvBox(x0,-D,x1,0,0,18,{tp:[a0,t0,a1-a0+1,b1+1-t0],side:'#6b4a2a'}));P.push(pvBox(x0,-D,x1,-D+4,0,36,{side:'#5a3a22',top:'#7a5232'}))}
 else if(k=='msink'){const x0=L(a0),x1=L(a1+1),D=b1+1-t0;P.push(pvBox(x0,-D,x1,0,0,30,{tp:[a0,t0,a1-a0+1,b1+1-t0],frC:pvVanity(),side:'#c8c4bc'}))}
 // tables: a top on four legs
 else if(k=='ktable'||k=='ktable_l'||k=='coffeetable'){let A0=a0,A1=a1,T0=t0,B1=b1;if(k!='coffeetable'){A0=9;A1=w-10;T0=9;B1=36}
  const x0=L(A0),x1=L(A1+1),D=B1+1-T0,H=k=='coffeetable'?14:24,lg='#3a2416';P.push(pvBox(x0,-D,x1,0,H-3,H,{tp:[A0,T0,A1-A0+1,B1+1-T0],side:pvDk(mc,.6)}));
  for(const[lx,ly]of[[x0+1,-D+1],[x1-4,-D+1],[x0+1,-3],[x1-4,-3]])P.push(pvBox(lx,ly,lx+3,ly+3,0,H-3,{side:lg,top:lg}))}
 else if(k=='sdesk'){P.push(pvBox(L(3),-14,L(23),0,23,26,{tp:[3,4,20,9],side:'#8a5a2c'}));for(const lx of[L(4),L(19)])for(const ly of[-13,-3])P.push(pvBox(lx,ly,lx+2,ly+2,0,23,{side:'#6a6f7a',top:'#6a6f7a'}))}
 // a chair: seat, legs and a back
 else if(k=='chair'){P.push(pvBox(L(3),-8,L(13),0,10,13,{tp:[3,4,10,8],side:'#2c5590'}));for(const lx of[L(3),L(11)])for(const ly of[-8,-2])P.push(pvBox(lx,ly,lx+2,ly+2,0,10,{side:'#6a6f7a',top:'#6a6f7a'}));
  P.push(pvBox(L(3),-8,L(13),-6,13,30,{side:'#2c5590',top:'#4a7fc5',frC2:'#3a6fb5'}))}
 // sofas and armchairs: a seat, a back, two arms, all in the fabric
 else if(k=='sofa3'||k=='sofa2'||k=='armch'){const x0=L(a0),x1=L(a1+1),D=Math.min(b1+1-t0,24),fab=pvDk(mc,.8);
  P.push(pvBox(x0+6,-D+7,x1-6,0,0,11,{tp:[a0+6,t0+7,a1-a0-11,b1+1-t0-7],side:fab}));P.push(pvBox(x0,-D,x1,-D+7,0,26,{tp:[a0,t0,a1-a0+1,7],side:fab}));
  P.push(pvBox(x0,-D,x0+6,0,0,17,{tp:[a0,t0,6,b1+1-t0],side:fab}));P.push(pvBox(x1-6,-D,x1,0,0,17,{tp:[a1-5,t0,6,b1+1-t0],side:fab}))}
 // the toilet: the tank at the back, the bowl a round stack in front of it
 else if(k=='toilet'){P.push(pvBox(L(4),-25,L(18),-16,0,30,{tp:[4,2,14,8],side:'#c8ccd2',top:'#e8ecf0',frC2:'#e4e8ee',lever:1}));P.push({t:'stack',sx:3,sy:9,sw:16,sh:17,lx:L(3),ly:-17,h:15})}
 else if(k=='shower'){const x0=L(a0),x1=L(a1+1),D=b1+1-t0;P.push(pvBox(x0,-D,x1,0,0,2,{tp:[a0,t0,a1-a0+1,b1+1-t0],side:'#8aa0aa'}));P.push({t:'glass',x0,y0:-D,x1,y1:0,h:70})}
 else return null;
 return{s,P}}
// while the map is painted (pvPropAdd): one piece into the queue; nothing goes into the background, not even a shadow
function pvModelAdd(o){if(!PVPQ||!PVMK.has(o.k))return 0;let M=null;try{M=pvModel(o)}catch(e){M=null}if(!M)return 0;
 const m={mdl:1,o,S:M.s,P:M.P,cx:o.x,cy:o.y,ox:o.x,oy:o.y};pvModelPlace(m);PVPQ.push(m);return 1}
// where it stands: its parts' footprints on the map, the edge it is sorted by (its front), a box to cull it by
function pvModelPlace(m){const[ca,sa]=pvRot(m.o),T=(x,y)=>[m.ox+x*ca-y*sa,m.oy+x*sa+y*ca];m.fp=[];let fy=-1e9,X0=1e9,Y0=1e9,X1=-1e9,Y1=-1e9;
 for(const q of m.P){const pts=q.t=='stack'?[T(q.lx,q.ly),T(q.lx+q.sw,q.ly+q.sh)]:[T(q.x0,q.y0),T(q.x1,q.y1)],r=[Math.min(pts[0][0],pts[1][0]),Math.min(pts[0][1],pts[1][1]),Math.max(pts[0][0],pts[1][0]),Math.max(pts[0][1],pts[1][1])];
  if(q.t=='box')m.fp.push(r);X0=Math.min(X0,r[0]);Y0=Math.min(Y0,r[1]);X1=Math.max(X1,r[2]);Y1=Math.max(Y1,r[3]);
  for(const p of q.t=='stack'?[T(q.lx,q.ly+q.sh)]:[T(q.x0,q.y1||0),T(q.x1,q.y1||0)])fy=Math.max(fy,p[1])}
 m.fy=fy;m.x=X0-80;m.y=Y0-90;m.w=X1-X0+160;m.h=Y1-Y0+170;m.y2=Y1;m.mx=(X0+X1)/2;m.my=(Y0+Y1)/2}
// pvMake (pvPropsTake): a piece that pokes into a wall slides out along its front, a pixel at a time, until it clears (at most 30)
function pvModelFit(m,W){const[ca,sa]=pvRot(m.o),fx=-sa,fy=ca,o=m.o,VW=(W||[]).filter(w=>!PVLOW[w.s]);
 const hits=d=>{for(const q of m.P){if(q.t!='box')continue;const A=[[q.x0,q.y0],[q.x1,q.y1]].map(([x,y])=>[o.x+d*fx+x*ca-y*sa,o.y+d*fy+x*sa+y*ca]),x0=Math.min(A[0][0],A[1][0])+.5,x1=Math.max(A[0][0],A[1][0])-.5,y0=Math.min(A[0][1],A[1][1])+.5,y1=Math.max(A[0][1],A[1][1])-.5;
  if(VW.some(w=>w.x0<x1&&w.x1>x0&&w.y0<y1&&w.y1>y0))return true}return false};
 let d=0;while(d<30&&hits(d))d++;if(d>0&&d<30){m.ox=o.x+d*fx;m.oy=o.y+d*fy;m.dd=d;pvModelPlace(m)}}
// a picture drawn onto a face: its bottom-left, bottom-right and top-left corners on the screen
function pvFace(g,tex,sr,BL,BR,TL){const[sx,sy,sw,sh]=sr;if(!(sw>0&&sh>0))return;g.save();g.transform((BR[0]-BL[0])/sw,(BR[1]-BL[1])/sw,(TL[0]-BL[0])/sh,(TL[1]-BL[1])/sh,BL[0],BL[1]);g.transform(1,0,0,-1,0,sh);g.drawImage(tex,sx,sy,sw,sh,0,0,sw,sh);g.restore()}
function pvPoly(g,P,col){g.fillStyle=col;g.beginPath();g.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)g.lineTo(P[i][0],P[i][1]);g.closePath();g.fill()}
// a round part's layers (its picture cut to the solid pixels, side copies, turned with the piece), made once
function pvStackL(m,q){if(q.L)return q.L;const cr=pvMkC(q.sw,q.sh);cr.getContext('2d').drawImage(m.S,q.sx,q.sy,q.sw,q.sh,0,0,q.sw,q.sh);const cut=pvPCut(cr,0),rr=pvRot(m.o)[2];
 const rot=img=>{const W_=rr%2?img.height:img.width,H_=rr%2?img.width:img.height,k=pvMkC(W_,H_),qq=k.getContext('2d');qq.translate(W_/2,H_/2);qq.rotate(rr*Math.PI/2);qq.drawImage(img,-img.width/2,-img.height/2);return k};
 return q.L={lo:rot(cut.lo),hi:rot(cut.hi),top:rot(cut.top)}}
// one piece: its parts back to front; each box shows the faces that look at the middle of the view, then its top
function pvModelDraw(m,g,c,Z,pr){const[ca,sa]=pvRot(m.o),T=(x,y)=>[m.ox+x*ca-y*sa,m.oy+x*sa+y*ca],RN=(x,y)=>[x*ca-y*sa,x*sa+y*ca],S=m.S;
 const front=q=>q.t=='box'?Math.max(T(q.x0,q.y1)[1],T(q.x1,q.y1)[1]):T(0,0)[1];
 for(const q of m.P.slice().sort((a,b)=>front(a)-front(b))){
  if(q.t=='stack'){const L_=pvStackL(m,q),A=[T(q.lx,q.ly),T(q.lx+q.sw,q.ly),T(q.lx,q.ly+q.sh),T(q.lx+q.sw,q.ly+q.sh)],x=Math.min(...A.map(a=>a[0])),y=Math.min(...A.map(a=>a[1]));
   for(let h=0;h<q.h;h++){const s_=1/(1-h/Z),im=h<q.h*.5?L_.lo:L_.hi;g.drawImage(im,c.x+(x-c.x)*s_,c.y+(y-c.y)*s_,im.width*s_,im.height*s_)}
   const s_=1/(1-q.h/Z);g.drawImage(L_.top,c.x+(x-c.x)*s_,c.y+(y-c.y)*s_,L_.top.width*s_,L_.top.height*s_);continue}
  if(q.t=='glass'){const{x0,y0,x1,y1,h}=q,C=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(a=>T(a[0],a[1]));const a0=g.globalAlpha;g.globalAlpha=a0*.28;
   for(let i=0;i<4;i++){const a=C[i],b=C[(i+1)%4];pvPoly(g,[pr(a[0],a[1],0),pr(b[0],b[1],0),pr(b[0],b[1],h),pr(a[0],a[1],h)],'#bfe0ee')}g.globalAlpha=a0;
   g.strokeStyle='#d8dde2';g.lineWidth=1.5;g.beginPath();for(const a of C){const p0=pr(a[0],a[1],0),p1=pr(a[0],a[1],h);g.moveTo(p0[0],p0[1]);g.lineTo(p1[0],p1[1])}
   C.forEach((a,i)=>{const p=pr(a[0],a[1],h),n=pr(C[(i+1)%4][0],C[(i+1)%4][1],h);g.moveTo(p[0],p[1]);g.lineTo(n[0],n[1])});g.stroke();continue}
  const{x0,y0,x1,y1,h0,h1}=q;
  // the four sides: front (+y), back, right, left
  for(const[n,a,e,kind]of[[[0,1],[x0,y1],[x1,y1],'fr'],[[0,-1],[x1,y0],[x0,y0],'bk'],[[1,0],[x1,y1],[x1,y0],'sd'],[[-1,0],[x0,y0],[x0,y1],'sd']]){if(q.open&&kind!='fr')continue;
   const nw=RN(n[0],n[1]),A=T(a[0],a[1]),E=T(e[0],e[1]);if((c.x-(A[0]+E[0])/2)*nw[0]+(c.y-(A[1]+E[1])/2)*nw[1]<=0)continue;
   const BL=pr(A[0],A[1],h0),BR=pr(E[0],E[1],h0),TL=pr(A[0],A[1],h1),TR=pr(E[0],E[1],h1);
   if(kind=='fr'&&q.fr)pvFace(g,S,q.fr,BL,BR,TL);else if(kind=='fr'&&q.frC)pvFace(g,q.frC,[0,0,q.frC.width,q.frC.height],BL,BR,TL);
   else{pvPoly(g,[BL,BR,TR,TL],pvSh(kind=='fr'&&q.frC2?q.frC2:q.side,pvLit(nw[0],nw[1])));
    if(kind=='fr'&&q.lever){const l=pr(...T(x1-4,y1),h1-5),l2=pr(...T(x1-8,y1),h1-5);g.strokeStyle='#8a8f96';g.lineWidth=1.5;g.beginPath();g.moveTo(l[0],l[1]);g.lineTo(l2[0],l2[1]);g.stroke()}}
   g.strokeStyle='rgba(22,17,28,.6)';g.lineWidth=1;g.beginPath();g.moveTo(BL[0],BL[1]);g.lineTo(TL[0],TL[1]);g.lineTo(TR[0],TR[1]);g.lineTo(BR[0],BR[1]);g.stroke()}
  const tA=T(x0,y1),tB=T(x1,y1),tC=T(x0,y0),tD=T(x1,y0),BL=pr(tA[0],tA[1],h1),BR=pr(tB[0],tB[1],h1),TL=pr(tC[0],tC[1],h1),TR=pr(tD[0],tD[1],h1);
  if(q.tpC)pvFace(g,q.tpC,[0,0,q.tpC.width,q.tpC.height],BL,BR,TL);else if(q.tp){pvPoly(g,[BL,BR,TR,TL],q.side);pvFace(g,S,q.tp,BL,BR,TL)}else pvPoly(g,[BL,BR,TR,TL],q.top||q.side);
  g.strokeStyle='rgba(22,17,28,.75)';g.lineWidth=1;g.beginPath();g.moveTo(BL[0],BL[1]);g.lineTo(BR[0],BR[1]);g.lineTo(TR[0],TR[1]);g.lineTo(TL[0],TL[1]);g.closePath();g.stroke()}}

// ----- French doors (the 'french' wall style): two glass doors folded right back against the wall on the inside of the house -----
// pvMake: each French doorway's two doors, [hinge, free edge] along the wall, on the face looking into the house (or south)
function pvFrench(W,roofAt){const L=[];for(const w of W){if(w.s!='french')continue;const hz=w.x1-w.x0>=w.y1-w.y0,a0=hz?w.x0:w.y0,a1=hz?w.x1:w.y1,lw=(a1-a0)/2,m=(a0+a1)/2;
 const inP=hz?roofAt(m,w.y1+10,0):roofAt(w.x1+10,m,0),inN=hz?roofAt(m,w.y0-10,0):roofAt(w.x0-10,m,0),sd=inN&&!inP?-1:1,pl=sd>0?(hz?w.y1:w.x1)+1.2:(hz?w.y0:w.x0)-1.2;
 L.push({hz,sd,pl,lv:[[a0,a0-lw],[a1,a1+lw]],r:roofAt(hz?m:w.x0,hz?w.y0:m,12)||null,mx:hz?m:pl,my:hz?pl:m,fy:hz?pl+(sd>0?2.5:0):w.y1,fp:[hz?[a0-lw,Math.min(pl,pl+2.5*sd),a1+lw,Math.max(pl,pl+2.5*sd)]:[Math.min(pl,pl+2.5*sd),a0-lw,Math.max(pl,pl+2.5*sd),a1+lw]]})}return L}
// a door: white frame, ten glass panes, a kick panel
function pvDoorTex(){if(PVDT)return PVDT;const c=pvMkC(26,80),q=c.getContext('2d');q.fillStyle='#16111c';q.fillRect(0,0,26,80);q.fillStyle='#ece8de';q.fillRect(1,1,24,78);
 for(let j=0;j<5;j++)for(let i=0;i<2;i++){q.fillStyle='rgba(120,170,200,.85)';q.fillRect(4+i*10,5+j*12,8,10);q.fillStyle='rgba(255,255,255,.35)';q.fillRect(4+i*10,5+j*12,8,2)}
 q.fillStyle='#d8d2c4';q.fillRect(1,66,24,13);q.fillStyle='#bdb6a6';q.fillRect(3,68,20,9);return PVDT=c}
function pvFrenchDraw(f,g,c,pr){const n=f.hz?[0,f.sd]:[f.sd,0],at=(u,off,h)=>f.hz?pr(u,f.pl+off*f.sd,h):pr(f.pl+off*f.sd,u,h),HD=80,tex=pvDoorTex();
 if((f.hz?c.y-f.pl:c.x-f.pl)*f.sd<=0)return;
 // seen from in front, which end of a door is on the left: along (-ny, nx)
 const lf=f.hz?-n[1]:n[0];
 for(const[hx,ex]of f.lv){const lo=Math.min(hx,ex),hi=Math.max(hx,ex),uL=lf>0?hi:lo,uR=lf>0?lo:hi;pvFace(g,tex,[0,0,26,80],at(uL,0,0),at(uR,0,0),at(uL,0,HD));
  // its free edge: the door's thickness, standing out from the wall
  pvPoly(g,[at(ex,0,0),at(ex,2.5,0),at(ex,2.5,HD),at(ex,0,HD)],'#bdb6a6');const b0=at(ex,2.5,0),b1=at(ex,2.5,HD);g.strokeStyle='#16111c';g.lineWidth=1;g.beginPath();g.moveTo(b0[0],b0[1]);g.lineTo(b1[0],b1[1]);g.stroke();
  const h1=at(ex+(ex<hx?3:-3),1,36);g.fillStyle='#c8a040';g.fillRect(h1[0]-1,h1[1]-1,2,3)}}

// ----- after the walls -----
// a wall's outline on the screen (its box from the floor to its top)
function pvWallHull(w,pr){const P=[];for(const[x,y]of[[w.x0,w.y0],[w.x1,w.y0],[w.x0,w.y1],[w.x1,w.y1]])for(const h of[0,w.H])P.push(pr(x,y,h));P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];for(const p of P){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
 for(let i=P.length-1;i>=0;i--){const p=P[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}return lo.slice(0,-1).concat(up.slice(0,-1))}
// Each thing is painted once into its own little picture (with the walls in front of it already cut out) and that picture is drawn
// every frame; it is painted again only when the camera has moved PVCT px or more since (what stands up shifts by under a pixel in
// that), when a wall in front of it turns see-through or solid, or when the thing changes (a bench's level). Only PVCB pictures are
// painted again a frame for moving the camera (more only after a jump), so walking around never costs a burst of them (the owner
// found the game laggy, Nov 30). Each part of a split screen keeps its own pictures.
const PVCT=16,PVCB=5;
// a cached picture: holder ck (keeps it), the screen box B it covers, a key for what it shows, how to paint it on a context
function pvCache(ck,g,c,B,key,paint){const S=ck._pcs||(ck._pcs=[]);let q=S[PVCN.v];const x0=Math.floor(B[0])-2,y0=Math.floor(B[1])-2,w=Math.ceil(B[2])+2-x0,h=Math.ceil(B[3])+2-y0;
 const off=q?Math.max(Math.abs(c.x-q.cx),Math.abs(c.y-q.cy)):1e9,ok=q&&q.key===key&&off<PVCT;
 if(!ok&&(!q||q.key!==key||off>PVCT*4||PVCN.n>0)){PVCN.n--;if(!q)q=S[PVCN.v]={cv:document.createElement('canvas')};const cv=q.cv;
  if(cv.width<w||cv.height<h){cv.width=Math.max(cv.width,w);cv.height=Math.max(cv.height,h)}const qq=cv.getContext('2d');if(!qq)return;
  qq.setTransform(1,0,0,1,0,0);qq.clearRect(0,0,cv.width,cv.height);qq.setTransform(1,0,0,1,-x0,-y0);qq.imageSmoothingEnabled=false;
  try{paint(qq)}catch(e){}qq.setTransform(1,0,0,1,0,0);Object.assign(q,{x:x0,y:y0,w,h,cx:c.x,cy:c.y,key})}
 if(q&&q.w)g.drawImage(q.cv,0,0,q.w,q.h,q.x,q.y,q.w,q.h)}
const PVCN={n:0,v:0};
// pvFrame, after the walls: the TVs, the furniture, the French doors and the benches, back to front, each hidden behind the walls nearer the camera
function pvAfter(V,g,c,Z,pr,v0,v1,v2,v3){const L=[],up=r=>!(r&&r.a>=.999);PVCN.n=PVCB;PVCN.v=Math.max(0,typeof PL!='undefined'&&P?PL.indexOf(P):0);
 for(const m of V.PP||[]){if(!(m.tv||m.mdl)||!up(m.r)||m.x>v2||m.x+m.w<v0||m.y>v3||m.y+m.h<v1)continue;
  if(m.tv){const b=m.BX[0];L.push({ck:m,k:'tv',fp:[[b.x0,b.y0,b.x1,b.y1]],fy:b.y1,mx:(b.x0+b.x1)/2,my:(b.y0+b.y1)/2,d:q=>pvTVDraw(m,q,c,pr)})}else L.push({ck:m,k:'m',fp:m.fp,fy:m.fy,mx:m.mx,my:m.my,d:q=>pvModelDraw(m,q,c,Z,pr)})}
 for(const f of V.FD||[])if(up(f.r)&&f.mx>v0&&f.mx<v2&&f.my>v1&&f.my<v3)L.push({ck:f,k:'f',fp:f.fp,fy:f.fy,mx:f.mx,my:f.my,d:q=>pvFrenchDraw(f,q,c,pr)});
 if(typeof pvBenchItems=='function')for(const it of pvBenchItems(g,c,pr,v0,v1,v2,v3))L.push(it);
 if(!L.length)return;L.sort((a,b)=>a.fy-b.fy||Math.abs(b.mx-c.x)-Math.abs(a.mx-c.x));
 V.W.forEach((w,i)=>w.ix=i);
 const HL=new Map(),hull=w=>{let h=HL.get(w);if(!h){h=pvWallHull(w,pr);let a=1e9,b=1e9,e=-1e9,f=-1e9;for(const p of h){a=Math.min(a,p[0]);b=Math.min(b,p[1]);e=Math.max(e,p[0]);f=Math.max(f,p[1])}h.bb=[a,b,e,f];HL.set(w,h)}return h};
 // where a thing can show on the screen: its footprint from the floor to 110 px up
 const sbb=fp=>{let a=1e9,b=1e9,e=-1e9,f=-1e9;for(const r of fp)for(const x of[r[0],r[2]])for(const y of[r[1],r[3]])for(const h of[0,110]){const p=pr(x,y,h);a=Math.min(a,p[0]);b=Math.min(b,p[1]);e=Math.max(e,p[0]);f=Math.max(f,p[1])}return[a,b,e,f]};
 const path=(q,Q)=>{for(const w of Q){const h=hull(w);q.moveTo(h[0][0],h[0][1]);for(let i=1;i<h.length;i++)q.lineTo(h[i][0],h[i][1]);q.closePath()}};
 const clipOut=(q,Q,B)=>{for(const w of Q){q.beginPath();q.rect(B[0]-2,B[1]-2,B[2]-B[0]+4,B[3]-B[1]+4);path(q,[w]);q.clip('evenodd')}};
 // is a wall in front of a thing (its box R)? It is clear of it, past it on one side, and the camera is on that side; a wall clear
 // of it both ways (off a corner) counts by north and south only. (Not by which is nearer the camera: a long piece of furniture
 // against a wall made of several pieces is nearer than the pieces off to its side.)
 const front=(w,R)=>{const sy=w.y0>=R[3]-.5||w.y1<=R[1]+.5;if(sy)return w.y0>=R[3]-.5?c.y>w.y1:c.y<w.y0;return w.x0>=R[2]-.5?c.x>w.x1:w.x1<=R[0]+.5?c.x<w.x0:false};
 const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 for(const it of L){const R=[1e9,1e9,-1e9,-1e9];for(const r of it.fp){R[0]=Math.min(R[0],r[0]);R[1]=Math.min(R[1],r[1]);R[2]=Math.max(R[2],r[2]);R[3]=Math.max(R[3],r[3])}
  // the walls in front of it: between it and the camera, and close to it; the solid ones hide it, the see-through ones let it show dimmed
  // (only those whose outline on the screen overlaps where it can show)
  const B=sbb(it.fp),FW=V.W.filter(w=>{if(w.x1<it.mx-130||w.x0>it.mx+130||w.y1<it.my-130||w.y0>it.my+160||!front(w,R))return false;const q=hull(w).bb;return q[0]<B[2]&&q[2]>B[0]&&q[1]<B[3]&&q[3]>B[1]}),op=FW.filter(w=>!(w.al<1)),tr=FW.filter(w=>w.al<1);
  const key=it.k+'|'+op.map(w=>w.ix).join(',')+'|'+tr.map(w=>w.ix).join(',');
  pvCache(it.ck,g,c,B,key,q=>{if(!FW.length){it.d(q);return}
   q.save();try{clipOut(q,op,B);clipOut(q,tr,B);it.d(q)}catch(e){}q.restore();
   if(tr.length){q.save();try{clipOut(q,op,B);q.beginPath();path(q,tr);q.clip();q.globalAlpha=.6;it.d(q)}catch(e){}q.restore()}});
  if(it.post)try{it.post()}catch(e){}}
 g.imageSmoothingEnabled=sm}
