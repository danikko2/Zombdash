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
// box kinds: [the picture's row where the top ends and the front starts, depth, height, where its back stands (from the prop's feet; left out:
// the picture's top row, against the wall behind it: Prop Studio's props stand on their ground box instead)]
const PVMB={kfridge:[14,28,62],wardrobe:[7,14,66],dress_w:[9,14,34],dress_s:[9,14,30],nstand:[10,12,20],kc_range:[6,22,30],kc_sink:[17,22,30],kc_long:[17,22,30],kc_base:[17,22,30],
 kisland:[25,28,30],washer:[16,22,34],bookshelf:[5,10,64],fplace:[12,14,40],gcab_w:[7,14,60],bench:[8,10,12],tub:[20,26,18]};
// opt-in per map: kind → a Set of map ids (pvOptOK, perspective-props.js); its piece stands up only there (the Market's fixtures, Dec 11)
const PVMOPT={};
const PVMK=new Set([...Object.keys(PVMB),'gbench','mbed','bed','msink','ktable','ktable_l','coffeetable','sdesk','chair','sofa3','sofa2','armch','toilet','shower','privscr','mri','ctscan','grill']);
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
function pvDk(hex,k){const n=parseInt(hex.slice(1),16);return'#'+[n>>16,n>>8&255,n&255].map(v=>Math.min(255,Math.round(v*k)).toString(16).padStart(2,'0')).join('')}
// a part: a box in the piece's own frame (front = +y; most pieces have their front edge at y=0), a picture or a colour on each face
function pvBox(x0,y0,x1,y1,h0,h1,f){return Object.assign({t:'box',x0,y0,x1,y1,h0,h1},f)}
// the front of a bathroom vanity: two doors
function pvVanity(){if(PVVAN)return PVVAN;const c=pvMkC(22,14),q=c.getContext('2d');q.fillStyle='#e8e4dc';q.fillRect(0,0,22,14);q.fillStyle='#16111c';q.fillRect(0,0,22,1);q.fillRect(10,1,1,13);
 q.fillStyle='#c8c4bc';q.fillRect(1,1,9,12);q.fillRect(11,1,10,12);q.fillStyle='#8a8f96';q.fillRect(8,6,1,3);q.fillRect(12,6,1,3);return PVVAN=c}
// the scanners' faces: the gantry's front (white, a coloured band round the round bore, a status panel), its lid (the name on it),
// the table's mattress (and a sheet-covered body)
function pvGantry(W_,H_,R,band){const c=pvMkC(W_,H_),q=c.getContext('2d');q.fillStyle='#16111c';q.fillRect(0,0,W_,H_);q.fillStyle='#e4e8ee';q.fillRect(1,1,W_-2,H_-1);q.fillStyle='#f4f6f8';q.fillRect(1,1,W_-2,3);q.fillStyle='#c8ccd4';q.fillRect(1,H_-6,W_-2,5);
 const cx=W_/2,cy=H_*.47,arc=(r,col)=>{q.fillStyle=col;q.beginPath();q.arc(cx,cy,r,0,7);q.fill()};arc(R+5,band);arc(R+1.5,'#16111c');arc(R,'#b8bec8');arc(R-4,'#2a2e38');
 if(q.createRadialGradient){const gr=q.createRadialGradient(cx,cy-2,1,cx,cy,R-4);gr.addColorStop(0,'#5a7a9a');gr.addColorStop(1,'#1a1c24');q.fillStyle=gr;q.beginPath();q.arc(cx,cy,R-5,0,7);q.fill()}
 q.fillStyle='#3a3d46';q.fillRect(4,6,12,7);q.fillStyle='#7aff8a';q.fillRect(6,8,2,2);q.fillStyle='#ffcf40';q.fillRect(10,8,2,2);q.fillStyle=band;q.fillRect(W_-14,7,10,2);return c}
function pvScanLid(W_,D_,band,txt){const c=pvMkC(W_,D_),q=c.getContext('2d');q.fillStyle='#16111c';q.fillRect(0,0,W_,D_);q.fillStyle='#dfe3e8';q.fillRect(1,1,W_-2,D_-2);q.fillStyle='#f2f4f6';q.fillRect(1,D_-5,W_-2,4);q.fillStyle='#c4c8d0';q.fillRect(1,1,W_-2,4);q.fillStyle=band;q.fillRect(1,D_*.55,W_-2,3);
 q.font='bold 9px monospace';q.textAlign='center';q.textBaseline='middle';q.fillStyle='#3a3d46';q.fillText(txt,W_/2,D_*.3);return c}
function pvScanBed(W_,L,body){const c=pvMkC(W_,Math.max(1,L)),q=c.getContext('2d'),h=c.height;q.fillStyle='#16111c';q.fillRect(0,0,W_,h);q.fillStyle='#bcd4e8';q.fillRect(1,1,W_-2,h-2);q.fillStyle='#d8e6f2';q.fillRect(2,1,W_-4,2);q.fillStyle='#f4f4f0';q.fillRect(4,2,W_-8,8);
 if(body){q.fillStyle='#16111c';q.fillRect(3,4,W_-6,h-10);q.fillStyle='#e8e4dc';q.fillRect(4,5,W_-8,h-12);q.fillStyle='#d8d2c4';q.fillRect(4,5,W_-8,7);q.fillStyle='#8a1a14';q.fillRect(W_/2-3,h*.45,6,5);q.fillStyle='#b8302a';q.fillRect(W_/2-2,h*.45+1,3,2)}return c}
// a plain top in a colour, with a dark edge and a lighter back
function pvThinTop(c,w,h){const q=pvMkC(w,Math.max(3,h)),g=q.getContext('2d');g.fillStyle='#16111c';g.fillRect(0,0,q.width,q.height);g.fillStyle=pvDk(c,.92);g.fillRect(1,1,q.width-2,q.height-2);g.fillStyle=pvDk(c,1.12);g.fillRect(1,1,q.width-2,Math.max(1,Math.round(q.height*.3)));return q}
// the parts of one piece, from its picture
function pvModel(o){const k=o.k,s=pvMSprite(o);if(!s)return null;const w=s.width,h=s.height,L=x=>x-w/2,Y=r=>r-h,P=[];const[a0,a1,t0,b1]=pvOpq(s,0,h);if(a1<0&&k!='grill')return null;const mc=pvMCol(s);
 if(PVMB[k]){const[sp0,D,H,BY]=PVMB[k],sp=sp0>0&&sp0<1?Math.round(t0+(b1+1-t0)*sp0):sp0,x0=L(a0),x1=L(a1+1),yb=BY!=null?BY:Y(t0);const ln=sp-t0<=4&&typeof PVMD!='undefined'&&PVMD&&PVMD.ft;   // (nothing but the picture's black edge over the split: on maps with collision at the feet the top takes the piece's own colour, not black)
  P.push(pvBox(x0,yb,x1,yb+D,0,H,Object.assign({fr:[a0,sp,a1-a0+1,b1+1-sp],side:pvDk(mc,.75),open:k=='bench'},ln?{tpC:pvThinTop(mc,a1-a0+1,Math.round(D))}:{tp:[a0,t0,a1-a0+1,sp-t0]})))}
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
 // a kettle grill (its picture is a side view; stacked up it lay on its side: the owner, Dec 2): four legs, the bowl, the lid with
 // its vents and red handle
 else if(k=='grill'){const fc=pvMkC(16,8),q=fc.getContext('2d');q.fillStyle='#2b2d33';q.fillRect(0,0,16,8);q.fillStyle='#54575f';q.fillRect(0,0,16,1);q.fillStyle='#16111c';q.fillRect(0,7,16,1);q.fillStyle='#d8503a';q.fillRect(6,3,4,1);
  const tp=pvMkC(14,10),t=tp.getContext('2d');t.fillStyle='#54575f';t.fillRect(0,0,14,10);t.fillStyle='#3a3d44';for(const x of[3,6,9])t.fillRect(x,2,2,1);t.fillStyle='rgba(255,255,255,.18)';t.fillRect(1,1,12,1);
  for(const lx of[L(4),L(16)])for(const ly of[-12,-4])P.push(pvBox(lx,ly,lx+2,ly+2,0,14,{side:'#2b2d33',top:'#2b2d33'}));
  P.push(pvBox(L(3),-14,L(19),-2,14,22,{frC:fc,side:'#24262b',top:'#2b2d33'}),pvBox(L(4),-13,L(18),-3,22,26,{tpC:tp,side:'#3a3d44'}),pvBox(L(9),-9,L(13),-7,26,28,{side:'#c0402c',top:'#e8604a'}))}
 else if(k=='chair'){P.push(pvBox(L(3),-8,L(13),0,10,13,{tp:[3,4,10,8],side:'#2c5590'}));for(const lx of[L(3),L(11)])for(const ly of[-8,-2])P.push(pvBox(lx,ly,lx+2,ly+2,0,10,{side:'#6a6f7a',top:'#6a6f7a'}));
  P.push(pvBox(L(3),-8,L(13),-6,13,30,{side:'#2c5590',top:'#4a7fc5',frC2:'#3a6fb5'}))}
 // sofas and armchairs: a seat, a back, two arms, all in the fabric
 else if(k=='sofa3'||k=='sofa2'||k=='armch'){const x0=L(a0),x1=L(a1+1),D=Math.min(b1+1-t0,24),fab=pvDk(mc,.8);
  P.push(pvBox(x0+6,-D+7,x1-6,0,0,11,{tp:[a0+6,t0+7,a1-a0-11,b1+1-t0-7],side:fab}));P.push(pvBox(x0,-D,x1,-D+7,0,26,{tp:[a0,t0,a1-a0+1,7],side:fab}));
  P.push(pvBox(x0,-D,x0+6,0,0,17,{tp:[a0,t0,6,b1+1-t0],side:fab}));P.push(pvBox(x1-6,-D,x1,0,0,17,{tp:[a1-5,t0,6,b1+1-t0],side:fab}))}
 // the toilet: the tank at the back, the bowl a round stack in front of it
 else if(k=='toilet'){P.push(pvBox(L(4),-25,L(18),-16,0,30,{tp:[4,2,14,8],side:'#c8ccd2',top:'#e8ecf0',frC2:'#e4e8ee',lever:1}));P.push({t:'stack',sx:3,sy:9,sw:16,sh:17,lx:L(3),ly:-17,h:15})}
 // a privacy screen: a thin standing screen, its panels, frame and wheels (the whole picture) on the front
 else if(k=='privscr'){P.push(pvBox(L(a0),-3,L(a1+1),0,0,b1+1-t0,{fr:[a0,t0,a1-a0+1,b1+1-t0],side:'#3a4a5a',top:'#5a6a7a'}))}
 // the MRI and the CT scanner (the owner's mock-up, Nov 30): a tall white gantry with the round bore on its front, the patient table
 // sliding out of it (a sheet-covered body on it when the prop's var is 0.5 or more). The picture lies with the gantry at its left and
 // the table to the right, so the piece is built round the picture's middle and turned to point the table that way.
 else if(k=='mri'||k=='ctscan'){const mri=k=='mri',Lg=w,GW=Math.min(h,mri?110:84),GD=mri?76:50,GH=mri?110:80,TW=mri?32:26,yb=-Lg/2+(mri?4:8),gf=yb+GD,band=mri?'#3a7ac8':'#3aa878',body=(o.vr!=null?o.vr:.5)>=.5;
  const te=Lg/2-(mri?22:16);P.push(pvBox(-GW/2,yb,GW/2,gf,0,GH,{frC:pvGantry(GW,GH,mri?36:26,band),tpC:pvScanLid(GW,GD,band,mri?'MRI':'CT'),side:'#c8ccd4'}),
   pvBox(-8,gf,8,Lg/2-(mri?30:24),0,14,{side:'#6a6e76',top:'#7a7e86'}),pvBox(-TW/2,gf-14,TW/2,te,14,21,{tpC:pvScanBed(TW,te-(gf-14),body),side:'#8a8f96',frC2:'#9aa0aa'}));
  const r=(+o.r||0)*Math.PI/180;return{s,P,o:Object.assign({},o,{x:o.x+h/2*Math.sin(r),y:o.y-h/2*Math.cos(r),r:(+o.r||0)+270})}}
 else if(k=='shower'){const x0=L(a0),x1=L(a1+1),D=b1+1-t0;P.push(pvBox(x0,-D,x1,0,0,2,{tp:[a0,t0,a1-a0+1,b1+1-t0],side:'#8aa0aa'}));P.push({t:'glass',x0,y0:-D,x1,y1:0,h:70})}
 else return null;
 return{s,P}}
// while the map is painted (pvPropAdd): one piece into the queue; nothing goes into the background, not even a shadow. A piece can
// stand round another point and turn than its prop's (M.o: the scanners)
function pvModelAdd(o){if(!PVPQ||!PVMK.has(o.k)||PVMOPT[o.k]&&!pvOptOK(PVMOPT[o.k]))return 0;let M=null;try{M=pvModel(o)}catch(e){M=null}if(!M)return 0;
 const q=M.o||o,m={mdl:1,o:q,S:M.s,P:M.P,cx:o.x,cy:o.y,ox:q.x,oy:q.y};pvModelPlace(m);PVPQ.push(m);return 1}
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
// a tall face (over 40 px): in slices from the bottom up, each its own share of the picture, so the picture follows the perspective
// (the face's top is wider than its bottom) and its edges meet the sides beside it
function pvFaceH(g,tex,sr,A,E,h0,h1,pr){const n=Math.ceil((h1-h0)/10);for(let i=0;i<n;i++){const ha=h0+(h1-h0)*i/n,hb=h0+(h1-h0)*(i+1)/n,ra=sr[1]+sr[3]*(1-(i+1)/n),rb=sr[1]+sr[3]*(1-i/n);
 pvFace(g,tex,[sr[0],ra,sr[2],rb-ra],pr(A[0],A[1],ha),pr(E[0],E[1],ha),pr(A[0],A[1],hb+.3))}}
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
   if(kind=='fr'&&(q.fr||q.frC)){const tx=q.fr?S:q.frC,sr=q.fr||[0,0,q.frC.width,q.frC.height];if(h1-h0>40)pvFaceH(g,tx,sr,A,E,h0,h1,pr);else pvFace(g,tx,sr,BL,BR,TL)}
   else{pvPoly(g,[BL,BR,TR,TL],pvSh(kind=='fr'&&q.frC2?q.frC2:q.side,pvLit(nw[0],nw[1])));
    if(kind=='fr'&&q.lever){const l=pr(...T(x1-4,y1),h1-5),l2=pr(...T(x1-8,y1),h1-5);g.strokeStyle='#8a8f96';g.lineWidth=1.5;g.beginPath();g.moveTo(l[0],l[1]);g.lineTo(l2[0],l2[1]);g.stroke()}}
   g.strokeStyle='rgba(22,17,28,.6)';g.lineWidth=1;g.beginPath();g.moveTo(BL[0],BL[1]);g.lineTo(TL[0],TL[1]);g.lineTo(TR[0],TR[1]);g.lineTo(BR[0],BR[1]);g.stroke()}
  const tA=T(x0,y1),tB=T(x1,y1),tC=T(x0,y0),tD=T(x1,y0),BL=pr(tA[0],tA[1],h1),BR=pr(tB[0],tB[1],h1),TL=pr(tC[0],tC[1],h1),TR=pr(tD[0],tD[1],h1);
  if(q.tpC)pvFace(g,q.tpC,[0,0,q.tpC.width,q.tpC.height],BL,BR,TL);else if(q.tp){pvPoly(g,[BL,BR,TR,TL],q.side);pvFace(g,S,q.tp,BL,BR,TL)}else pvPoly(g,[BL,BR,TR,TL],q.top||q.side);
  g.strokeStyle='rgba(22,17,28,.75)';g.lineWidth=1;g.beginPath();g.moveTo(BL[0],BL[1]);g.lineTo(BR[0],BR[1]);g.lineTo(TR[0],TR[1]);g.lineTo(TL[0],TL[1]);g.closePath();g.stroke()}}

// ----- French doors (the 'french' wall style): two glass doors folded right back against the wall on the inside of the house -----
// pvMake: each French doorway's two doors, [hinge, free edge] along the wall, on the face looking into the house (or south)
function pvFrench(W,roofAt){const L=[];for(const w of W){if((w.s=='sdoor'||w.s=='sdoor2')&&typeof sdDoorItem=='function'){const it=sdDoorItem(w,W,roofAt);if(it)L.push(it);continue}   // wooden doors (doors.js)
 if(w.s!='french')continue;const hz=w.x1-w.x0>=w.y1-w.y0,a0=hz?w.x0:w.y0,a1=hz?w.x1:w.y1,lw=(a1-a0)/2,m=(a0+a1)/2;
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
// (Dec 21, FT maps) a shop window hid the pieces right behind it like a brick wall: from the street the Market's row of carts and its flower stand were gone, only their shadows
// lay on the floor. Only the head over the glass hides them now; through the glass they show, dimmed
function pvGlassHead(w){return w._gh||(w._gh=Object.assign({},w,{s:'glasshead'}))}
function pvWallHull(w,pr,h0=0,h1=w.H){const P=[];for(const[x,y]of[[w.x0,w.y0],[w.x1,w.y0],[w.x0,w.y1],[w.x1,w.y1]])for(const h of[h0,h1])P.push(pr(x,y,h));P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];for(const p of P){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
 for(let i=P.length-1;i>=0;i--){const p=P[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}return lo.slice(0,-1).concat(up.slice(0,-1))}
// Each thing is painted once into its own little picture (with the walls in front of it already cut out) and that picture is drawn
// every frame; it is painted again only when the camera has moved PVCT px or more since (what stands up shifts by under a pixel in
// that), when a wall in front of it turns see-through or solid, or when the thing changes (a bench's level). Only PVCB pictures are
// painted again a frame for moving the camera (more only after a jump), so walking around never costs a burst of them (the owner
// found the game laggy, Nov 30). Each part of a split screen keeps its own pictures.
// Dec 11 (the School stuttered: with ~270 pieces on screen and 5 repaints a frame most of its furniture kept a lean up to 64 px of
// camera old, 2–7 px off the walls, then all snapped at once in one slow frame): a picture painted for an older camera is drawn
// corrected. A point standing up moves, when the camera moves by Δ, by −Δ × its rise on the screen above its base / Y0 (how far the
// base is above the point things rise away from) exactly, so an upright piece's picture is drawn sheared sideways by that (pixel art
// kept: no smoothing, no stretching); up and down, and its tops, are left to the repaints. pvAfter hands each piece that error left in px; a piece is
// painted again once it reaches PVCE (a piece more than PVCD px deep is not sheared: its error is the plain one), the worst first, as many a frame as fit in PVCMS ms (at least PVCB; PVCN.ms: the running cost
// of one), at once past PVCJ (a jump: a respawn), and always once the camera has moved PVCO px.
const PVCT=16,PVCB=5,PVCE=1,PVCJ=4,PVCMS=4,PVCO=160,PVCD=40;   // PVCD: deeper than this (north–south), a piece is not sheared
// Dec 13 (Main Street jittered while walking: ~290 pictures on screen, each needing a new painting every 1/(its height/1000) px of
// camera travel to stay within a pixel; at 3 px a frame that is ~40 paintings a frame, and PVCMS 2 ms bought ~17, so pictures ran up
// to PVCJ 4 px behind and then snapped): the time for repaints grows where the frame has room. Up to PVCMX ms, as long as the
// repaints end within PVCF ms of the frame's start (the update and the drawing before them are done by then; a slow machine keeps
// PVCMS). PVCN.bud: this frame's budget in ms.
const PVCMX=9,PVCF=12;   // (Dec 15: PVCMS 2 → 4, PVCMX 7 → 9, PVCF 9 → 12. The time is now counted in full, a picture's first drawing
// included: before, a painting was timed without it and cost two to three times what was counted, so the game really spent 4–6 ms
// where it meant 3. These spend about what it did.)
// Dec 15 (the Warehouse: light poles, trailers and trucks slid about and snapped back while walking; the same on the other maps). The
// corrections above were chosen and their leftover error estimated from averages over a model's faces: a lot light is mostly head, so
// its picture was moved as one and its foot slid 4 px off its footing; a trailer's body starts above its wheels, so it counted as
// floating and the whole trailer slid; a low piece behind a wall kept that wall's cut-out as old as its picture (a car's end 2 px out
// from behind a corner); the estimates said under a pixel, so nothing was painted again for 40–80 px of camera, then it snapped.
// Measured against fresh paintings (tools/pv-jitter.js): 15–28 of ~50 pictures 3 px or more off in the yard, up to 11.
// The honest rule (PVCN.hon; all maps): a picture is never bent, and its error is the most any point of it can be off, not an average:
//   every part of it near one height (its lowest and highest points z0..z1 close: an awning, a hanging sign, a lamp on a wall):
//     moved as one, which is exact for a flat thing; off by half that range's lean;
//   anything else: drawn as painted (its foot never leaves the ground), off by its full height's lean.
// A picture holds the thing whole; the walls in front of it are cut out when it is drawn (pvAfter), so a cut is never old.
// Painted again at PVCE px, the worst first, by what each picture cost to paint last time (q.ms) within the frame's budget, at most
// PVCK a frame; so the lean of a tall thing is at most a pixel old where the machine keeps up, and a slow one falls behind evenly
// instead of in jumps. PVHR: moved as one only if that leaves under this share of the full error. (The box corrections of Dec 13,
// pvCacheFix's other branches, are not used by this rule: measured, a box's side face and the ground under a raised one came out
// wrong by up to 5 px.)
const PVHR=.35,PVCK=60,PVDIM=.6;   // PVDIM: how strongly a thing shows through a see-through wall
// which pictures are painted again this frame: st the pieces at PVCE or more (it.e), bud the time there is, into the set SL. The worst
// first, and of two as far off the one nearer the middle of the view (c; a piece PVCNR px from it counts half: where there is not
// time for all, what stands round the player stays sharpest), each counted by what it cost last time (one too dear for what is left waits: it is first in line soon enough). A piece
// PVCJ px off is painted whatever the time left, but only PVCJN of them a frame beyond it (the rest wait a frame: no burst of slow
// frames on a machine that cannot keep up); a jump (it.jmp: the camera moved PVCO px, a respawn) always is.
const PVCJN=3,PVCNR=420;
function pvPick(st,bud,SL,c){if(c)for(const it of st){const d=Math.hypot(it.mx-c.x,it.my-(c.y-PVK))/PVCNR;it.pe=it.e/(1+d*d)}else for(const it of st)it.pe=it.e;
 st.sort((a,b)=>b.pe-a.pe);let acc=0,over=0;
 for(const it of st){const q=(it.ck._pcs||[])[PVCN.v],cs=q&&q.ms>0?q.ms:PVCN.ms,fits=!acc||acc+cs<=bud;
  if(it.jmp||fits&&SL.size<PVCK||it.e>=PVCJ&&over<PVCJN){if(!fits&&!it.jmp)over++;acc+=cs;SL.add(it.ck)}else if(it.e>=PVCJ)it.e=PVCJ*.99}
 return SL}
// a cached piece's honest error and how to draw it: it (pvAfter's item: ck, fp), q its picture, hh its height. Sets it.e, it.yb, it.tp
function pvHonest(it,q,c,Z,hh,SH){const m=it.ck,M3=m.v3,pf=M3&&M3.pf,tt=h=>h/Math.max(50,Z-h),ax=Math.abs(c.x-q.cx),ay=Math.abs(c.y-q.cy),mv=Math.hypot(ax,ay);
 // (lo: what lies lower than the ground, a boat or a fender on a harbour's water, moves the other way, by its depth; all of it down there: moved as one)
 const lo=pf&&M3.h0<0&&pf.z0<0?-tt(pf.z0):0,kt=Math.max(tt(Math.max(hh,M3&&M3.zt||0)),lo);let e=mv*kt,yb=null;
 if(lo&&pf.z1<0){const b=tt(pf.z1);let x0=1e9,x1=-1e9,y1=-1e9;for(const r of it.fp){x0=Math.min(x0,r[0]);x1=Math.max(x1,r[2]);y1=Math.max(y1,r[3])}e=mv*(b+lo)/2;yb={y1,x0,x1,t:b,rg:(b-lo)/2,sh:SH}}
 if(pf&&pf.z0>0){const a=tt(pf.z0),b=tt(pf.z1);if((b-a)/2<=PVHR*kt){let x0=1e9,x1=-1e9,y1=-1e9;for(const r of it.fp){x0=Math.min(x0,r[0]);x1=Math.max(x1,r[2]);y1=Math.max(y1,r[3])}e=mv*(b-a)/2;yb={y1,x0,x1,t:b,rg:(a+b)/2,sh:SH}}}
 it.tp=mv*kt;it.yb=yb;it.jmp=Math.max(ax,ay)>=PVCO;it.e=it.jmp?PVCJ:e}
function pvBudget(){let b=PVCMS;try{if(typeof performance!='undefined'&&typeof last=='number'&&last>0){const el=performance.now()-last;if(el>=0&&el<100)b=Math.max(PVCMS,Math.min(PVCMX,PVCF-el))}}catch(e){}
 return PVCN.bud=PVCN.fix||b/Math.max(1,typeof MPn!='undefined'&&MPn>1?MPn:1)}
// The pictures' memory. Every piece seen keeps a picture, and a phone's browser stops drawing canvases at about 380 MB of them: over PVMEM.mb MB, the ones nobody has looked at
// for PVMEM.age s are let go, the longest unseen first (they are painted again when they come back into view). Whoever keeps pictures of its own hands them in too:
// pvMemReg({cv: canvas, u: when last used}, drop: called when it is let go); set q.u = performance.now() whenever it is drawn.
// how wide or high a piece's own canvas is made. m: what a new canvas has by itself, 300 by 150: six times what a chair's picture shows. A little to spare, so that it doesn't
// grow at every step. (q.cw, q.ch: what is cleared, as wide as such a canvas used to be: the protected maps' fingerprints hold these numbers)
function pvCw(w,m){return w+12<=m?w+12:w}
const PVMEM={mb:150,age:20,L:[],hs:null,t:0,n:0};
function pvMemReg(q,drop){const M=PVMEM,t=performance.now();if(M.hs!==HS){M.hs=HS;M.L=[]}q.u=t;q.drop=drop;M.L.push(q);if(t-M.t>2000)pvMemSweep(t);return q}
function pvMemSweep(t){const M=PVMEM,A=q=>q.cv?q.cv.width*q.cv.height:0;M.t=t;let px=0;for(const q of M.L)px+=A(q);const mx=M.mb*262144;if(px<=mx)return;const F=new Set();
 for(const q of M.L.filter(q=>t-q.u>M.age*1000).sort((a,b)=>a.u-b.u)){if(px<=mx*.8)break;px-=A(q);F.add(q);try{q.drop(q)}catch(e){}if(q.cv)q.cv.width=q.cv.height=0}if(F.size){M.n+=F.size;M.L=M.L.filter(q=>!F.has(q))}}
// a cached picture: holder ck (keeps it), the screen box B it covers, a key for what it shows, how to paint it on a context
// e: its error in px now; yb: the world y its base stands on; tp: how far its top is off uncorrected, px (pvAfter; left out: the old
// rule, by how far the camera moved, drawn as painted). The shear is only drawn once the top is half a pixel off: a sheared picture
// costs more where the canvas is drawn without the graphics card.
function pvCache(ck,g,c,B,key,paint,e,yb,tp){const S=ck._pcs||(ck._pcs=[]);let q=S[PVCN.v];const x0=Math.floor(B[0])-2,y0=Math.floor(B[1])-2,w=Math.ceil(B[2])+2-x0,h=Math.ceil(B[3])+2-y0;
 const off=q?Math.max(Math.abs(c.x-q.cx),Math.abs(c.y-q.cy)):1e9,fresh=!q||q.key!==key;
 const go=e==null?!(q&&q.key===key&&off<PVCT)&&(fresh||off>PVCT*4||PVCN.n>0):fresh||e>=PVCJ||PVCN.sel.has(ck);let t0=-1;PVCN.np++;
 if(go){PVCN.n--;PVCN.nr++;t0=e!=null&&typeof performance!='undefined'?performance.now():-1;if(!q){const vi=PVCN.v;q=S[vi]={cv:document.createElement('canvas')};q.cw=q.mw=q.cv.width;q.ch=q.mh=q.cv.height;q.cv.width=pvCw(w,q.mw);q.cv.height=pvCw(h,q.mh);pvMemReg(q,o=>{if(S[vi]===o)S[vi]=undefined})}const cv=q.cv;
  if(cv.width<w||cv.height<h){cv.width=Math.max(cv.width,pvCw(w,q.mw));cv.height=Math.max(cv.height,pvCw(h,q.mh))}q.cw=Math.max(q.cw,w);q.ch=Math.max(q.ch,h);const qq=cv.getContext('2d');if(!qq)return;
  qq.setTransform(1,0,0,1,0,0);qq.clearRect(0,0,q.cw,q.ch);qq.setTransform(1,0,0,1,-x0,-y0);qq.imageSmoothingEnabled=false;
  try{paint(qq)}catch(e){}qq.setTransform(1,0,0,1,0,0);Object.assign(q,{x:x0,y:y0,w,h,cx:c.x,cy:c.y,key})}
 if(!q||!q.w)return;q.u=performance.now();
 // what a new painting cost, for the budget: timed to after its first drawing (the browser only really paints a picture when it is
 // first used: the painting calls alone are a quarter of it). PVCN.ms: the running mean; q.ms: this picture's own. A picture's first
 // painting is not counted (the code is cold then, ten times slower), and one slow painting (the browser tidying up) only counts in part
 try{pvCachePut(g,q,c,e,yb,tp)}finally{if(t0>=0&&!fresh){const dt=performance.now()-t0;PVCN.ms=PVCN.ms*.9+dt*.1;q.ms=q.ms>0?Math.min(q.ms*.5+dt*.5,q.ms*1.5+.1):Math.min(dt,PVCN.ms*8+.5)}}
 if(PVCN.chk&&!go&&e!=null&&typeof pvChk=='function')pvChk(q,g,c,B,paint,e,yb,tp)}   // (test mode's picture check, dev/picture-check.js)
// a cached picture onto the screen, as painted or corrected for where the camera is now
function pvCachePut(g,q,c,e,yb,tp){const dx=c.x-q.cx,dy=c.y-q.cy;
 if(yb&&typeof yb=='object'){pvCacheFix(g,q,dx,dy,yb,tp);return}
 const Y0=q.cy-yb;
 if(e==null||yb==null||!(tp>=.5)||!(Y0>120)){g.drawImage(q.cv,0,0,q.w,q.h,q.x,q.y,q.w,q.h);return}
 // painted for an older camera: sheared sideways to where a new painting would lean it (x' = x − dx·rise/Y0, rise = yb − y). Only
 // sideways: a shear never changes its size; stretched up and down too, low wide pieces (bushes, rocks: mostly their tops) grew and
 // shrank as the camera moved (the owner, Dec 12). Up and down it is painted again, a pixel at a time (pvAfter's error)
 const k=1/Y0;g.save();g.transform(1,0,dx*k,1,-dx*k*yb,0);g.drawImage(q.cv,0,0,q.w,q.h,q.x,q.y,q.w,q.h);g.restore()}
const PVCMH=36;   // (the Hospital pass moved a picture as a thing this high would move; since the honest rule, Dec 15, no picture is moved that way)
const PVCN={n:0,v:0,sel:new Set(),ms:.3,shear:null,bud:2,fix:0,hon:1,np:0,nr:0,chk:0};   // fix: a set budget in ms (tests, measuring); hon: the honest rule (Dec 15; 0: the rules before it, kept for comparing); np, nr: pictures drawn and painted again (counted for the frame meter); chk: the picture check is on
// Dec 13 (Main Street, the maps with the newer drawing: pvNew). A picture painted for an older camera, corrected in two parts, both
// ways the camera moves. When the camera moves by Δ a point h up moves by −Δ·t on the screen, t = h/(Z−h). The camera is always south
// of a piece, so its picture is its south face under its top. The rows below the top's front edge are the south face: there the row
// says the height (the rise above the base's front edge, cor.y1, is Y0·t), so they are sheared sideways and stretched up and down
// about the base row, exactly. The rows above are the top (and what stands on it), all near the full height: moved as one, by
// −Δ·cor.t, never stretched (a stretched top is what made bushes grow and shrink, Dec 12). What is left wrong is the slivers of the
// east and west faces and whatever is lower than the top inside the top's rows (a car's hood, a chair's seat): PVCR of the full
// error, which is what pvAfter counts toward a new painting. cor.sh off (no graphics card): no shear, the south face only stretched.
function pvCacheFix(g,q,dx,dy,cor,tp){const Yf=q.cy-cor.y1,im=q.cv;
 if(!(tp>=.5)){g.drawImage(im,0,0,q.w,q.h,q.x,q.y,q.w,q.h);return}
 // a floating piece (a crown on a thin trunk, an awning, a sign on a wall): moved as one, by its floating part's height
 if(cor.rg){g.drawImage(im,0,0,q.w,q.h,Math.round(q.x-dx*cor.rg),Math.round(q.y-dy*cor.rg),q.w,q.h);return}
 // (painted when it stood low on the screen, near the point things lean away from: its south face was a row or two; those are
 // left as painted and only the top is moved, PVCY)
 const t=cor.t,s=1+t,cl_=(v,a,b)=>v<a?a:v>b?b:v,far=Yf>PVCY,rs=cl_(Math.round(cor.y1-(far?Yf:Math.max(0,Yf))*t-q.y),0,q.h),k=far?dy/Yf:0;
 // the south face: the rows below the top's front edge
 if(rs<q.h){const hA=q.h-rs;
  if(!far)g.drawImage(im,0,rs,q.w,hA,q.x,q.y+rs,q.w,hA);
  else if(cor.sh){g.save();g.transform(1,0,dx/Yf,1+k,-dx*cor.y1/Yf,-cor.y1*k);g.drawImage(im,0,rs,q.w,hA,q.x,q.y+rs,q.w,hA);g.restore()}
  else{const ya=y=>y*(1+k)-cor.y1*k,top=Math.round(ya(q.y+rs)),bot=Math.round(ya(q.y+q.h));if(bot>top)g.drawImage(im,0,rs,q.w,hA,q.x,top,q.w,bot-top)}}
 if(rs<=0)return;const hB=Math.min(q.h,rs+1);let c0=0,c1=q.w;
 // the side face toward the camera (west of the top when the piece is east of the camera, east when it is west): there the column
 // says the height (how far past the base's edge, as a share of that edge's distance from the camera)
 const side=(xe,a,b)=>{const D=xe-q.cx;if(b-a<2||Math.abs(D)<60)return;if(cor.sh){g.save();g.transform(1-dx/D,-dy/D,0,1,dx*xe/D,dy*xe/D);g.drawImage(im,a,0,b-a,hB,q.x+a,q.y,b-a,hB);g.restore()}
  else g.drawImage(im,a,0,b-a,hB,q.x+a,q.y,b-a,hB)};
 if(cor.x0>q.cx){c0=cl_(Math.round(q.cx+(cor.x0-q.cx)*s-q.x),0,q.w);side(cor.x0,0,Math.min(q.w,c0+1))}
 else if(cor.x1<q.cx){c1=cl_(Math.round(q.cx+(cor.x1-q.cx)*s-q.x),0,q.w);side(cor.x1,Math.max(0,c1-1),q.w)}
 // the top and what stands on it: moved as one
 if(c1>c0)g.drawImage(im,c0,0,c1-c0,hB,Math.round(q.x+c0-dx*t),Math.round(q.y-dy*t),c1-c0,hB)}
// (PVCR: the rules before Dec 15)
// what the correction leaves of a picture's error: a picture box (a true box), a model with no profile; PVCR[2]: a model at least this floating is moved as one
const PVCY=40,PVCR=[.25,.5,.6];
// pieces lower than this don't cut people behind them (rugs, papers, low tufts); PVPHH px
const PVPHH=14;
// the outline on the screen of a box (x0..x1, y0..y1 on the ground, 0..h up): the hull of its eight corners
// the outline of a set of points on the screen (their convex hull)
const PVPHF_={n:0,pr:null,c:null,Z:1000};   // the frame and its projection (c: the point it is seen from), for the outlines of a model's boxes (pvAfter)
function pvPtsHull(P_){P_=P_.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];for(const p of P_){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
 for(let i=P_.length-1;i>=0;i--){const p=P_[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}lo.pop();up.pop();return lo.concat(up)}
function pvBoxHull(pr,x0,y0,x1,y1,h){const P_=[];for(const z of[0,h])for(const[x,y]of[[x0,y0],[x1,y0],[x1,y1],[x0,y1]])P_.push(pr(x,y,z));P_.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];for(const p of P_){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
 for(let i=P_.length-1;i>=0;i--){const p=P_[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}lo.pop();up.pop();return lo.concat(up)}
// ----- a map with collision at the feet (HS.FT) -----
// What of a piece hides someone behind it: every part it is built from (boxes, round parts, rods, a vehicle's pushed-out bodies), each by
// its own outline on the ground (P, for ftFrontP) and on the screen (hull): people used to be cut by its boxes at least 14 px high only,
// so they stood on top of low benches, tables and pallets, and behind round or slatted pieces they were drawn over them.
// Worked out once a piece (ck._phF), the PVPHN largest parts; a stacked picture (no model) is one box as high as its stack.
const PVPHL=4,PVPHN=18,PVPHO=26;   // PVPHO: and up to this many more that hang over people (depth-order.js dpHangs)
// the roof a piece stands under: by the middle of its own ground (Dec 21: by the point it was placed at, the church's tower, placed on the front wall, counted as inside the
// church and hid nobody on the street behind it)
function dpRoof(V,it){const f=it.fp&&it.fp[0],M=it.ck.v3,own=f&&M&&!M.wm,x=own?(f[0]+f[2])/2:it.mx,y=own?(f[1]+f[3])/2:it.my;return V.R.find(r=>!r.op&&r.F.in(x,y))||null}
function pvHideParts(V,it){const ck=it.ck;if(ck._phF)return ck._phF;const M=ck.v3,L=[],rf=dpRoof(V,it),box=(P,h0,h1)=>P.map(p=>[p[0],p[1],h0]).concat(P.map(p=>[p[0],p[1],h1])),TH=DPH.thin,lx=dpLim(ck),
  // P: the part's outline on the ground; Q: its points (their hull on the screen is what it covers); thin, cut(h): a narrow part, and its points from h up
  add=(P,Q,hi,thin,cut)=>{if(hi<PVPHL)return;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,z0=1e9,z1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}for(const q of Q){z0=Math.min(z0,q[2]);z1=Math.max(z1,q[2])}
  L.push({x0,x1,y0,y1,rf,P,lx,lo:z0,hi,thin:thin?1:0,cut,z:(x1-x0+2)*(z1-z0+(y1-y0)*.5+1),_f:-1,_h:null,hull(){if(this._f!==PVPHF_.n){this._f=PVPHF_.n;const pr_=dpPart(lx);this._h=pvPtsHull(Q.map(p=>pr_(p[0],p[1],p[2])))}return this._h}})},
  bx=(P,h0,h1)=>add(P,box(P,h0,h1),h1,P.length==4?Math.min(Math.hypot(P[1][0]-P[0][0],P[1][1]-P[0][1]),Math.hypot(P[2][0]-P[1][0],P[2][1]-P[1][1]))<=TH:Math.max(...P.map(p=>p[0]))-Math.min(...P.map(p=>p[0]))<=TH,h=>box(P,Math.max(h0,h),h1));
 // (low: a piece of the ground's edging, a sleeper round a sandpit, that people step over: it never hides them)
 if(M&&(M.low||M.over))return ck._phF=L;   // (over: an open wire frame, a bike rack, a goal's net: drawn again over whoever is behind it, depth-order.js dpOverDraw)
 if(M){if(typeof M.HX=='function')M.HX=M.HX();for(const b of M.HX||[])if(b.Q)add(b.P,b.Q,b.h1);else bx(b.P,b.h0,b.h1);for(const b of M.BX||[])if(b.a>=6)bx(b.P,b.h0,b.h1);
  for(const b of M.RX||[])if(b.A){const w=b.w/2;if(Math.hypot(b.B[0]-b.A[0],b.B[1]-b.A[1],b.B[2]-b.A[2])<6)continue;const pts=(A,B)=>{const Q=[];for(const p of[A,B])for(const[i,j]of[[-w,0],[w,0],[0,-w],[0,w]])Q.push([p[0]+i,p[1],p[2]+j]);return Q};
    const lo=b.A[2]<=b.B[2]?b.A:b.B,up=lo===b.A?b.B:b.A;add([b.A,b.B],pts(b.A,b.B),Math.max(b.A[2],b.B[2]),b.w<=TH,h=>{if(h<=lo[2])return pts(lo,up);const k=(h-lo[2])/((up[2]-lo[2])||1);return pts([lo[0]+(up[0]-lo[0])*k,lo[1]+(up[1]-lo[1])*k,h],up)})}else if(b.a>=6)bx(b.P,b.h0,b.h1);
  const f=it.fp[0],ol=ck.ol&&ck.ol.length==4?ck.ol:null;for(const e of M.EX||[]){let s0=1e9,s1=-1e9,h1=0;for(const p of e.P){s0=Math.min(s0,p[0]);s1=Math.max(s1,p[0]);h1=Math.max(h1,p[1])}const Q=[];for(const t of[e.t0,e.t1])for(const p of e.P)Q.push(e.Fr.W3(p[0],t,p[1]));
   add(ol&&s1-s0>8?ol:[[s0,e.t0],[s1,e.t0],[s1,e.t1],[s0,e.t1]].map(p=>e.Fr.W3(p[0],p[1],0)),Q,h1)}
  if(!L.length&&f&&M.H>0&&!(M.pf&&M.pf.z0>14)){const P=ol||[[f[0],f[1]],[f[2],f[1]],[f[2],f[3]],[f[0],f[3]]];add(P,box(P,0,M.H),M.H)}}
 else if(ck.S&&ck.hb&&!ck.mdl){const P=[[ck.x,ck.y],[ck.x+ck.w,ck.y],[ck.x+ck.w,ck.y+ck.h],[ck.x,ck.y+ck.h]];add(P,box(P,0,ck.hb),ck.hb)}
 else for(const b of ck.mdl&&ck.P||[]){const[ca,sa]=pvRot(ck.o),T=(x,y)=>[ck.ox+x*ca-y*sa,ck.oy+x*sa+y*ca];if(b.t=='stack'){const P=[T(b.lx,b.ly),T(b.lx+b.sw,b.ly),T(b.lx+b.sw,b.ly+b.sh),T(b.lx,b.ly+b.sh)];add(P,box(P,0,b.h),b.h);continue}if(b.t!='box'||!(b.h1>0))continue;const P=[T(b.x0,b.y0),T(b.x1,b.y0),T(b.x1,b.y1),T(b.x0,b.y1)];add(P,box(P,b.h0||0,b.h1),b.h1)}
 if(!L.length&&!M){const h=pvItH(it);for(const r of it.fp||[]){const P=[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]];add(P,box(P,0,h),h)}}
 L.sort((a,b)=>b.z-a.z);return ck._phF=L.length<=PVPHN?L:L.slice(0,PVPHN).concat(L.slice(PVPHN).filter(dpHangs).slice(0,PVPHO))}
// a piece cuts people only if it is mostly solid on the screen: its picture covers at least PVPHF of its box's outline (a swing set,
// a picnic table: open frames, people show through them); worked out once from its first picture
const PVPHF=.55;
function pvSolid(ck,hull){if(ck._sol!=null)return ck._sol;const q=(ck._pcs||[])[PVCN.v];if(!q||!q.w||!q.cv.getContext)return false;
 let A=0;for(let i=0;i<hull.length;i++){const a=hull[i],b=hull[(i+1)%hull.length];A+=a[0]*b[1]-b[0]*a[1]}A=Math.abs(A)/2;if(A<20)return ck._sol=false;
 let n=0;try{const d=q.cv.getContext('2d').getImageData(0,0,q.w,q.h).data;for(let i=3;i<d.length;i+=4)if(d[i]>60)n++}catch(e){return ck._sol=false}return ck._sol=n/A>=PVPHF}
// the wall a wall-mounted piece (its model's wm) hangs on: the nearest wall whose box comes within 8 px of its ground box; found once
// only on the newer-drawing maps (perspective.js PVNEW); the protected maps' wall pieces stay as they were
function pvWallOf(V,it){const m=it.ck;if(!m.v3||!m.v3.wm||!pvNew())return null;if(m._wl!==undefined)return m._wl;let best=null,bd=9;
 for(const r of it.fp)for(const w of V.W){if(w.walk)continue;const dx=Math.max(0,w.x0-r[2],r[0]-w.x1),dy=Math.max(0,w.y0-r[3],r[1]-w.y1),d=Math.max(dx,dy);if(d<bd){bd=d;best=w}}return m._wl=best}
// is a sheared picture cheap here? Once a session: 200 small pictures drawn plain and sheared on a canvas the size the browser draws
// on the graphics card; drawn by the processor instead (no graphics card, or it is blocked), a sheared one costs several plain ones
// and the pictures are then drawn plain (the repaints alone keep them close: a pixel or two)
function pvShearOK(){if(PVCN.shear!=null)return PVCN.shear;PVCN.shear=false;try{if(typeof document=='undefined'||!document.createElement||typeof performance=='undefined')return false;
 const cv=document.createElement('canvas');cv.width=cv.height=512;const g=cv.getContext('2d'),im=document.createElement('canvas');im.width=48;im.height=64;const q=im.getContext('2d');if(!g||!q||!g.transform)return false;
 for(let i=0;i<40;i++){q.fillStyle=i%2?'#8a5a2c':'#2a6ad0';q.fillRect((i*7)%44,(i*11)%60,4,4)}g.imageSmoothingEnabled=false;
 const run=sh=>{const t0=performance.now();for(let i=0;i<200;i++){const x=(i*37)%460,y=(i*53)%440;if(sh){g.save();g.transform(1,0,.03,1.02,-3,-5);g.drawImage(im,x,y);g.restore()}else g.drawImage(im,x,y)}if(g.getImageData)g.getImageData(0,0,1,1);return performance.now()-t0};
 run(0);run(1);const a=run(0),b=run(1);PVCN.shear=(b-a)/200<.004}catch(e){PVCN.shear=false}return PVCN.shear}
// Overhead pieces (a model with ov: a shop awning), on the maps with the newer drawing: drawn in the high pass, after the people and
// the roofs, so cars and people on the sidewalk are under them (Main Street, Dec 13: the crashed car and parked vans showed over
// the awnings); see-through while a player or a zombie stands under one, more the nearer its middle (PVOV: its least alpha, the
// distance from its footprint where the fade starts). Their pictures are cached and corrected like the rest (moved as one).
const PVOV={min:.3,d:34,k:6};   // k: at most this many of them painted again a frame
function pvOverDraw(V,g,c,Z,pr,v0,v1,v2,v3){if(!pvNew()||typeof pvCache!='function'||!(V.PP||[]).some(m=>m.v3&&m.v3.ov))return;let n=0;
 const EN=[];for(const p of typeof PL!='undefined'?PL:[])if(p&&!p.dead)EN.push(p);for(const z of typeof zs!='undefined'?zs:[])if(z.hp>0&&z.x>v0&&z.x<v2&&z.y>v1&&z.y<v3)EN.push(z);
 PVCN.v=Math.max(0,typeof PL!='undefined'&&P?PL.indexOf(P):0);const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 for(const m of V.PP||[]){if(!m.v3||!m.v3.ov||m.x>v2||m.x+m.w<v0||m.y>v3||m.y+m.h<v1)continue;const M=m.v3,H=M.H||72;
  let d=1e9;for(const e of EN){const dx=Math.max(m.x-e.x,0,e.x-(m.x+m.w)),dy=Math.max(m.y-e.y,0,e.y-(m.y+m.h));d=Math.min(d,Math.hypot(dx,dy))}
  const mn=M.ovm!=null?M.ovm:PVOV.min;let al=mn+(1-mn)*cl(d/PVOV.d,0,1);
  // (ovf: a piece may say how solid it is itself, eased. None does now: a docked trailer's roof did at first, world/dock-pieces.js)
  if(M.ovf){const t=M.ovf();m._oa=m._oa==null?t:Math.abs(m._oa-t)<.02?t:m._oa+(t-m._oa)*.16;al=m._oa}
  if(M.ur&&m.r&&m.r.a>0){al*=1-m.r.a;if(al<.02)continue}   // (ur: a piece hung under a roof, a store's signs: gone with the roof over it)
  let a=1e9,b=1e9,e_=-1e9,f=-1e9;for(const x of[m.x,m.x+m.w])for(const y of[m.y,m.y+m.h])for(const h of[M.h0||0,H+12]){const p=pr(x,y,h);a=Math.min(a,p[0]);b=Math.min(b,p[1]);e_=Math.max(e_,p[0]);f=Math.max(f,p[1])}   // (h0: a piece that is all up there, a hanging sign: its picture from that height)
  const q=(m._pcs||[])[PVCN.v],pf=M.pf,hf=pf?pf.hf:H*.85,rg=hf/Math.max(50,Z-hf),kz=H/Math.max(50,Z-H);let er=0,tp=0;
  let cor={y1:m.y+m.h,x0:m.x,x1:m.x+m.w,t:kz,rg,sh:pvShearOK()};
  if(q&&q.w&&PVCN.hon){const it={ck:m,fp:[[m.x,m.y,m.x+m.w,m.y+m.h]]};pvHonest(it,q,c,Z,H,cor.sh);er=it.e;tp=it.tp;cor=it.yb;if(er>=PVCE&&er<PVCJ&&n<PVOV.k){n++;er=PVCJ}}   // (a pole that reaches the ground is not moved as one any more)
  else if(q&&q.w){const off=Math.max(Math.abs(c.x-q.cx),Math.abs(c.y-q.cy));tp=off*kz;er=off>=PVCO?PVCJ:off*kz*Math.max(.12,pf?pf.rr:.3);if(er>=PVCE&&er<PVCJ&&n<3){n++;er=PVCJ}}
  g.globalAlpha=al;try{pvCache(m,g,c,[a,b,e_,f],'ov',qq=>M.draw(qq,c,Z,pr),er,cor,tp)}catch(e){}g.globalAlpha=1;
  // (FT maps: a street lamp or a sign that stands in front of it: again over it, where they meet. A sign showed through the see-through theater marquee
  // as a ghost, and the lamps along the shops lost their lanterns behind the awnings)
  if(V.TL)for(const t of V.TL){const A=dpOut(t),o=m._do2||(m._do2={P:[[m.x,m.y],[m.x+m.w,m.y],[m.x+m.w,m.y+m.h],[m.x,m.y+m.h]],x0:m.x,y0:m.y,x1:m.x+m.w,y1:m.y+m.h,ax:[]});if(t.B[0]>e_||t.B[2]<a||t.B[1]>f||t.B[3]<b||dpRel(o,A,c.x,c.y)<=0)continue;
   g.save();try{g.beginPath();g.rect(Math.max(a,t.B[0])-1,Math.max(b,t.B[1])-1,Math.min(e_,t.B[2])-Math.max(a,t.B[0])+2,Math.min(f,t.B[3])-Math.max(b,t.B[1])+2);g.clip();t.dr()}finally{g.restore()}}}
 g.imageSmoothingEnabled=sm}
// how tall a piece in pvAfter stands (its error grows with it): a 3D model's H, a picture box's tallest part, else a wall's height
function pvItH(it){const m=it.ck;let h=100;if(m.v3&&m.v3.H>0)h=m.v3.H;else if(m.mdl&&m.P){h=0;for(const p of m.P)h=Math.max(h,p.h1||0);h=h||100}else if(it.k=='tv')h=46;else if(it.k&&it.k[0]=='b')h=40;return Math.min(h,400)}
// pvFrame, after the walls: the TVs, the furniture, the 3D vehicles, the French doors and the benches, back to front, each hidden behind the walls nearer the camera
function pvAfter(V,g,c,Z,pr,v0,v1,v2,v3){const L=[],up=r=>!(r&&r.a>=.999);PVCN.n=PVCB;PVCN.v=Math.max(0,typeof PL!='undefined'&&P?PL.indexOf(P):0);
 for(const m of V.PP||[]){if(!(m.tv||m.mdl||m.v3)||!up(m.r)||m.x>v2||m.x+m.w<v0||m.y>v3||m.y+m.h<v1||m.v3&&m.v3.ov&&pvNew())continue;   // (ov: an overhead piece, drawn over people by pvOverDraw)
  if(m.tv){const b=m.BX[0];L.push({ck:m,k:'tv',fp:[[b.x0,b.y0,b.x1,b.y1]],fy:b.y1,mx:(b.x0+b.x1)/2,my:(b.y0+b.y1)/2,d:q=>pvTVDraw(m,q,c,pr)})}
  else if(m.v3){const lx=HS.FT?dpLim(m):null,ec=lx==null?c:dpEye(lx,c),ep=ec===c?pr:dpPr(ec,Z);L.push({ck:m,k:'v',live:!!m.v3.live,wq:m.v3.wq,fp:m.fp,fy:HS.FT&&m.v3.low?-1e9:m.fy,mx:m.mx,my:m.my,c:ec,d:q=>m.v3.draw(q,ec,Z,ep)})}   // (ec: a parked car leans sideways only so far, depth-order.js)
  else L.push({ck:m,k:'m',fp:m.fp,fy:m.fy,mx:m.mx,my:m.my,d:q=>pvModelDraw(m,q,c,Z,pr)})}
 for(const f of V.FD||[])if(up(f.r)&&f.mx>v0&&f.mx<v2&&f.my>v1&&f.my<v3)L.push({ck:f,k:'f'+(f.ak?f.ak():''),fp:f.fp,fy:f.fy,mx:f.mx,my:f.my,d:q=>(f.dr||pvFrenchDraw)(f,q,c,pr)});
 if(typeof pvBenchItems=='function')for(const it of pvBenchItems(g,c,pr,v0,v1,v2,v3))L.push(it);
 // safety glass walls (perspective-glass.js) and what a boss encounter has standing about (bosses/encounters.js: the robot at work), in order with the rest
 if(typeof pvGlassItems=='function')for(const it of pvGlassItems(V,c,pr,v0,v1,v2,v3))L.push(it);
 if(typeof encItems=='function')for(const it of encItems(V,g,c,Z,pr,v0,v1,v2,v3))L.push(it);
 for(const e of V.EL||[]){const o=e.o;if(o.x>v2||o.x+o.w<v0||o.y>v3||o.y+o.h<v1)continue;const E=pvElev(e),fa=Math.round(pvElevFade(e)*10)/10;L.push({ck:e,k:'el'+E.key+(fa<1?':'+fa:''),fp:E.fp,fy:E.fy,mx:E.mx,my:E.my,d:q=>{const a=q.globalAlpha;q.globalAlpha=a*fa;pvModelDraw(E.m,q,c,Z,pr);q.globalAlpha=a}})}
 V.PH=[];V.OH=HS.FT?[]:null;V.OVR=HS.FT?[]:null;V.TL=HS.FT?[]:null;if(HS.FT&&!V._vl)vlBind(V);if(!L.length)return;if(HS.FT){dpOrder(L,c);if(typeof daT!='undefined')V.PHO=L.map(i=>i.ck)}else L.sort((a,b)=>a.fy-b.fy||Math.abs(b.mx-c.x)-Math.abs(a.mx-c.x));   // (depth-order.js)
 if(HS.FT)for(const m of V.PP||[])if(!m.tv&&!m.mdl&&!m.v3&&m.S&&up(m.r)&&m.x<v2&&m.x+m.w>v0&&m.y<v3&&m.y+m.h>v1)for(const e of pvHideParts(V,{ck:m,mx:m.cx,my:m.cy,fp:[]}))V.PH.push(e);   // (the pieces that are still stacked pictures)
 {const SL=PVCN.sel,st=[],SH=pvShearOK(),NW=pvNew(),HN=PVCN.hon;SL.clear();for(const it of L){if(it.live){it.e=0;continue}const q=(it.ck._pcs||[])[PVCN.v],hh=pvItH(it);
   let d0=1e9,d1=-1e9;for(const r of it.fp){d0=Math.min(d0,r[1]);d1=Math.max(d1,r[3])}it.yb=(d0+d1)/2;
  it.tp=0;if(q&&q.w&&HN)pvHonest(it,q,it.c||c,Z,hh,SH);
  else if(q&&q.w&&NW){const off=Math.max(Math.abs(c.x-q.cx),Math.abs(c.y-q.cy)),ax=Math.abs(c.x-q.cx),ay=Math.abs(c.y-q.cy),kz=hh/Math.max(50,Z-hh),Yq=q.cy-d1,ok=true;
    // the newer drawing: corrected in two parts (pvCacheFix); a new painting once what the correction leaves reaches PVCE
    // (how: as a box of its footprint and height, or, mostly floating or on a wall, moved as one: its profile, perspective-yard.js)
    const m=it.ck,pf=m.v3&&m.v3.pf,rg=pf&&(pf.fl>=PVCR[2]||m.v3.wm)?pf.hf/Math.max(50,Z-pf.hf):m.v3&&m.v3.wm&&!pf?kz*.85:0,rho=Math.max(.12,rg?(pf?pf.rr:.3):m.mdl?PVCR[0]:pf?pf.rb+.1:PVCR[1]);
    let fx0=1e9,fx1=-1e9;for(const r of it.fp){fx0=Math.min(fx0,r[0]);fx1=Math.max(fx1,r[2])}
    it.tp=Math.max(ax,ay)*kz;it.yb=ok?{y1:d1,x0:fx0,x1:fx1,t:kz,rg,sh:SH}:null;it.e=off>=PVCO?PVCJ:off*kz*rho*(rg||Yq>120?1:Yq>PVCY?120/Yq:3)+(SH?0:ax*kz*.5)}
  else if(q&&q.w){const off=Math.max(Math.abs(c.x-q.cx),Math.abs(c.y-q.cy)),Y0=q.cy-it.yb;const ax=Math.abs(c.x-q.cx),ay=Math.abs(c.y-q.cy),kz=hh/Math.max(50,Z-hh);it.tp=ax*kz;
   if(d1-d0>PVCD||d1-d0>hh||!SH||!(Y0>120))it.yb=null;   // shear only upright pieces (taller than deep, not a long north–south one)
   it.e=off>=PVCO?PVCJ:it.yb!=null?Math.max(ay*kz,Math.min(ax*kz,ax*((d1-d0)/2+2)/Y0)):off*kz}else it.e=0;
  if(it.e>=PVCE)st.push(it)}
  if(st.length&&HN)pvPick(st,pvBudget(),SL,c);
  else if(st.length){st.sort((a,b)=>b.e-a.e);const K=Math.max(PVCB,Math.floor(pvBudget()/Math.max(.05,PVCN.ms)));for(let i=0;i<st.length&&i<K;i++)SL.add(st[i].ck)}}
 V.W.forEach((w,i)=>w.ix=i);const TG=typeof pvTight=='function'&&pvTight();PVPHF_.n++;PVPHF_.pr=pr;PVPHF_.c=c;PVPHF_.Z=Z;
 // (an open dock door, world/dock-pieces.js: only its head and its sill hide what stands behind it; the trailer shows through the opening)
 const HL=new Map(),hull=w=>{let h=HL.get(w);if(!h){const long=Math.max(w.x1-w.x0,w.y1-w.y0)>=12,dk=w.s=='dock'&&typeof DKH!='undefined'&&long,dr=TG&&long&&(w.walk&&w.s!='garage'||w.s=='boards');   // (PVTIGHT maps: an open doorway hides only what is behind its lintel)
   h=pvWallHull(w,pr,dk?DKH.top:w.s=='glasshead'?.85*w.H:dr?(w.s=='rollup'?.7*w.H:w.dh||.8*w.H):0);if(dk)h.lo=pvWallHull(w,pr,0,DKH.sill);let a=1e9,b=1e9,e=-1e9,f=-1e9;for(const p of h.lo?h.concat(h.lo):h){a=Math.min(a,p[0]);b=Math.min(b,p[1]);e=Math.max(e,p[0]);f=Math.max(f,p[1])}h.bb=[a,b,e,f];HL.set(w,h)}return h};
 // where a thing can show on the screen: its footprint from the floor to 110 px up
 // (a model marked tall, the lot lights: to its own height; h0: from that height, a piece that is all up there)
 const sbb=(fp,ht=110,h0=0)=>{let a=1e9,b=1e9,e=-1e9,f=-1e9;for(const r of fp)for(const x of[r[0],r[2]])for(const y of[r[1],r[3]])for(const h of[h0,ht]){const p=pr(x,y,h);a=Math.min(a,p[0]);b=Math.min(b,p[1]);e=Math.max(e,p[0]);f=Math.max(f,p[1])}return[a,b,e,f]};
 const path=(q,Q)=>{for(const w of Q){const h0=hull(w);for(const h of h0.lo?[h0,h0.lo]:[h0]){q.moveTo(h[0][0],h[0][1]);for(let i=1;i<h.length;i++)q.lineTo(h[i][0],h[i][1]);q.closePath()}}};
 const clipOut=(q,Q,B)=>{for(const w of Q){q.beginPath();q.rect(B[0]-2,B[1]-2,B[2]-B[0]+4,B[3]-B[1]+4);path(q,[w]);q.clip('evenodd')}};
 // is a wall in front of a thing (its box R)? It is clear of it, past it on one side, and the camera is on that side; a wall clear
 // of it both ways (off a corner) counts by north and south only. (Not by which is nearer the camera: a long piece of furniture
 // against a wall made of several pieces is nearer than the pieces off to its side.)
 const front=(w,R)=>{const sy=w.y0>=R[3]-.5||w.y1<=R[1]+.5;if(sy)return w.y0>=R[3]-.5?c.y>w.y1:c.y<w.y0;return w.x0>=R[2]-.5?c.x>w.x1:w.x1<=R[0]+.5?c.x<w.x0:false};
 const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 for(const it of L){const R=[1e9,1e9,-1e9,-1e9];for(const r of it.fp){R[0]=Math.min(R[0],r[0]);R[1]=Math.min(R[1],r[1]);R[2]=Math.max(R[2],r[2]);R[3]=Math.max(R[3],r[3])}
  // the walls in front of it: between it and the camera, and close to it; the solid ones hide it, the see-through ones let it show dimmed
  // (only those whose outline on the screen overlaps where it can show)
  // (a rounded part, a toilet's bowl, is not in the footprint: its front was cut off the picture)
  const M3=it.ck.v3,B=sbb(HS.FT&&it.ck.mdl&&it.ck.y2>R[3]+.5?it.fp.concat([[R[0],R[1],R[2],it.ck.y2]]):it.fp,M3&&(M3.tall||HS.FT&&Math.max(M3.zt||0,M3.H||0)>104)?Math.max(110,Math.max(M3.zt||0,M3.H||0)+8):TG&&M3&&M3.zt>0&&!it.live&&!M3.wm?Math.max(M3.zt,M3.H||0)+5:110,M3&&M3.h0||0),FW=V.W.filter(w=>{if(PVGLS[w.s]||w.x1<it.mx-130||w.x0>it.mx+130||w.y1<it.my-130||w.y0>it.my+160||!front(w,R))return false;const q=hull(w).bb;return q[0]<B[2]&&q[2]>B[0]&&q[1]<B[3]&&q[3]>B[1]}),seeT=pvSmooth()?PVSEET:1,gl=HS.FT?FW.filter(w=>w.s=='glass'&&!(w.al<seeT)):[],op=FW.filter(w=>!(w.al<seeT)&&!gl.includes(w)).concat(gl.map(pvGlassHead)),tr=FW.filter(w=>w.al<seeT).concat(gl);
  // a piece on a wall (wq: hospital-pieces.js) goes see-through with its wall
  let WA=1;if(it.wq){const M_=V._wqm||(V._wqm=new Map());let e=M_.get(it.wq);if(e===undefined){e=V.W.find(x=>x.w===it.wq)||null;M_.set(it.wq,e)}if(e&&e.al<1)WA=e.al}
  const WAq=WA<1?Math.round(WA*20)/20:1,dd=WA<1?(q=>{const a=q.globalAlpha;q.globalAlpha=a*WAq;it.d(q);q.globalAlpha=a}):it.d;
  // (PVTIGHT maps: what shows through a fading wall shows by how far the wall has faded, in six steps, not at full strength from its first step)
  const ta=TG&&tr.length?Math.round(cl((1-Math.min(...tr.map(w=>gl.includes(w)?.45:w.al)))/.68,0,1)*6):6,key=PVCN.hon?it.k:it.k+'|'+op.map(w=>w.ix).join(',')+'|'+tr.map(w=>w.ix).join(',')+(TG&&tr.length?'|'+ta:'')+(WA<1?'|a'+Math.round(WA*20):'');
  // (a dock wall, world/dock-pieces.js, is many short pieces in a row: a clip for each made painting what stands behind them slow; there
  // the thing is painted whole into its picture and the walls' outlines rubbed out of it, all at once)
  const rub=!it.live&&FW.length>2&&FW.some(w=>w.s=='dock'||w.s=='dockshut'),rubOut=(q,Q)=>{if(!Q.length)return;q.save();q.globalCompositeOperation='destination-out';q.globalAlpha=1;q.beginPath();path(q,Q);q.fill();q.restore()};
  const paint=q=>{if(!FW.length){dd(q);return}
   if(rub){q.save();try{dd(q)}catch(e){}q.restore();rubOut(q,FW);if(tr.length){q.save();try{q.beginPath();path(q,tr);q.clip();q.globalAlpha=.6*ta/6;dd(q)}catch(e){}q.restore();rubOut(q,op)}return}
   q.save();try{clipOut(q,op,B);clipOut(q,tr,B);dd(q)}catch(e){}q.restore();
   if(tr.length){q.save();try{clipOut(q,op,B);q.beginPath();path(q,tr);q.clip();q.globalAlpha=.6*ta/6;dd(q)}catch(e){}q.restore()}};
  // a model with moving parts (the fountain's water: live) is painted every frame; a cached picture would freeze it until the camera moved
  // on a wall (wm: clocks, exit signs, wall lamps, chalkboards, the kitchen hoods): fades with that wall (Dec 12)
  const wl=pvWallOf(V,it),wa=wl?wl.al:1;if(wa<.999){g.save();g.globalAlpha*=wa}
  try{if(it.live){g.save();try{paint(g)}finally{g.restore()}}
   // Dec 15, the honest rule: the picture is the thing whole, and the walls in front of it are cut out as it is drawn (the same
   // outlines, the same dimming through a fading wall). Baked into the picture, a cut was as old as the picture: a wall's top moves
   // 1 px for every 9 px of camera, so a low piece behind a wall showed 2 px past its corner and snapped back; and every step of a
   // wall's fading painted everything behind it again, all in one frame.
   else if(PVCN.hon){if(WA<1){g.save();g.globalAlpha*=WAq}try{const whole=q=>it.d(q),cut=(Q,m)=>{for(const w of Q){g.beginPath();g.rect(B[0]-m,B[1]-m,B[2]-B[0]+2*m,B[3]-B[1]+2*m);path(g,[w]);g.clip('evenodd')}};
    const c_=it.c||c;if(!FW.length)pvCache(it.ck,g,c_,B,it.k,whole,it.e,it.yb,it.tp);
    else{g.save();try{cut(op,8);cut(tr,8);pvCache(it.ck,g,c_,B,it.k,whole,it.e,it.yb,it.tp)}finally{g.restore()}
     // through a fading wall: a second picture of it, painted with every face see-through as before (PVDIM: faces behind show
     // through the ones in front, which a whole picture made paler would not), kept beside the first and painted again with it;
     // a wall part-way through its fade (PVTIGHT maps, ta sixths) shows that picture that much fainter
     if(tr.length){const dm=it.ck._dim||(it.ck._dim={});if(PVCN.sel.has(it.ck))PVCN.sel.add(dm);
      // (Dec 21: the second picture is older than the first when the wall stood solid for a while: seen again, it was as many as 7 px off)
      {const a=(dm._pcs||[])[PVCN.v],b=(it.ck._pcs||[])[PVCN.v];if(a&&b&&Math.hypot(c.x-a.cx,c.y-a.cy)>Math.hypot(c.x-b.cx,c.y-b.cy)+1)PVCN.sel.add(dm)}
      g.save();try{cut(op,8);g.beginPath();path(g,tr);g.clip();g.globalAlpha*=ta/6;pvCache(dm,g,c_,B,it.k,q=>{q.save();q.globalAlpha=PVDIM;try{it.d(q)}finally{q.restore()}},it.e,it.yb,it.tp)}finally{g.restore()}}}}finally{if(WA<1)g.restore()}}
   else pvCache(it.ck,g,c,B,key,paint,it.e,it.yb,it.tp)}finally{if(wa<.999)g.restore()}
  if(V.TL&&V.TL.length)dpAbove(V,g,it,sbb(it.fp,it.k[0]=='b'?100:pvItH(it)));   // (FT maps: a light's arm that hangs over this car stays over it, depth-order.js)
  // the siren, blinkers or headlights a map effect puts on this vehicle (FT maps, vehicle-lights.js)
  if(it.ck.fxl&&WA>=.66&&wa>=.66){g.save();try{for(const w of op){g.beginPath();g.rect(B[0]-60,B[1]-60,B[2]-B[0]+120,B[3]-B[1]+120);path(g,[w]);g.clip('evenodd')}const e=it.c||c;vlDraw(it.ck,g,e,e===c?pr:dpPr(e,Z))}catch(e){}finally{g.restore()}}
  // people behind it are cut where its box covers them (pvActClip): standing pieces at least PVPHH tall
  // (PVTIGHT maps: a model made of boxes cuts them box by box, so nobody vanishes behind the empty part of its outline: the Market's
  // semi hid anyone standing in front of its hood)
  if(HS.FT&&(M3||it.ck.mdl||it.ck.tv)){if(M3&&M3.over&&!it.nph&&WA>=.66&&wa>=.66){const c_=it.c||c,v_=PVCN.v;V.OVR.push({x0:R[0],y0:R[1],x1:R[2],y1:R[3],B,rf:dpRoof(V,it),dr:()=>{const v0_=PVCN.v;PVCN.v=v_;g.save();try{for(const w of op){g.beginPath();g.rect(B[0]-8,B[1]-8,B[2]-B[0]+16,B[3]-B[1]+16);path(g,[w]);g.clip('evenodd')}pvCache(it.ck,g,c_,B,it.k,q=>it.d(q),0,null,0)}finally{g.restore();PVCN.v=v0_}}})}
   if(M3&&M3.H>=88&&!M3.wm&&!M3.ov&&!it.live){const c_=it.c||c,v_=PVCN.v;V.TL.push({ck:it.ck,fp:it.fp,B,it,no:()=>{for(const w of op){g.beginPath();g.rect(B[0]-8,B[1]-8,B[2]-B[0]+16,B[3]-B[1]+16);path(g,[w]);g.clip('evenodd')}},dr:()=>{const v0_=PVCN.v;PVCN.v=v_;try{pvCache(it.ck,g,c_,B,it.k,q=>it.d(q),0,null,0)}finally{PVCN.v=v0_}}})}   // (TL: tall pieces, for pvOverDraw)
   if(!it.nph&&WA>=.66&&wa>=.66&&!(M3&&(M3.wm&&!M3.oh&&!M3.wh||M3.ov)))for(const e of pvHideParts(V,it)){if(!(M3&&M3.oh))V.PH.push(e);if(dpHangs(e))V.OH.push(e)}}else
  // (a crafting bench: its worktop and tool chests, and the board standing at its back)
  if(HS.FT&&it.k[0]=='b'&&/^b\d/.test(it.k)){const f=it.fp[0],Q=pvBenchPieces(+it.k.slice(1)),rf=V.R.find(r=>!r.op&&r.F.in(it.mx,it.my))||null;for(const[a,b,h,d]of[[f[0]+2,f[2]-2,38,f[3]],[it.mx-32,it.mx+32,Q?pvBRow(Q,0):60,f[1]+2]])V.PH.push({x0:a,x1:b,y0:f[1],y1:d,rf,hull:()=>pvBoxHull(pr,a,f[1],b,d,h)})}else
  if(TG&&M3&&M3.BX&&M3.BX.length&&!M3.wm&&!it.nph&&!M3.ov){const ck=it.ck;
   // (its boxes worth cutting by, worked out once: the ten largest that stand at least PVPHH tall; each one's outline once a frame, when asked)
   if(!ck._ph){const rf=V.R.find(r=>!r.op&&r.F.in(it.mx,it.my))||null;ck._ph=[];for(const b of M3.BX.slice().sort((p,q)=>q.a*(q.h1-q.h0)-p.a*(p.h1-p.h0))){if(ck._ph.length>=10)break;if(b.h1<PVPHH||b.h1-b.h0<7||b.a<50)continue;
     let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of b.P){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}
     ck._ph.push({x0,x1,y0,y1,rf,b,_f:-1,_h:null,hull(){if(this._f!==PVPHF_.n){this._f=PVPHF_.n;const b_=this.b,pr_=PVPHF_.pr;this._h=pvPtsHull(b_.P.map(p=>pr_(p[0],p[1],b_.h0)).concat(b_.P.map(p=>pr_(p[0],p[1],b_.h1))))}return this._h}})}}
   for(const e of ck._ph)V.PH.push(e)}else
  {const hh=it.nph?0:pvItH(it);if(!it.ck.v3||!it.ck.v3.wm)if(hh>=PVPHH){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const r of it.fp){x0=Math.min(x0,r[0]);y0=Math.min(y0,r[1]);x1=Math.max(x1,r[2]);y1=Math.max(y1,r[3])}
   const ck=it.ck,mx=(x0+x1)/2,my=(y0+y1)/2;let H_=null;V.PH.push({x0,x1,y0,y1,rf:V.R.find(r=>!r.op&&r.F.in(mx,my))||null,hull:()=>{if(H_)return H_;const h_=pvBoxHull(pr,x0,y0,x1,y1,hh);if(!pvSolid(ck,h_))return null;return H_=h_}})}}
  if(it.post)try{it.post()}catch(e){}}
 if(V.FXF&&V.FXF.length)vlFires(V,g,c,Z,pr,v0,v1,v2,v3);
 g.imageSmoothingEnabled=sm}

// ----- the elevators (Zombville General's 'elev' areas): a steel front with the doors in it along the door side -----
// The car behind it is open to the view like every room; the doors slide apart as they open (the roof escape's car), the floor
// display over them and the call button beside them are on the front (on a flat map the kit draws them on the floor).
const PVER={s:0,n:180,e:270,w:90};
function pvElevTex(W_,k,st,fl,on,call,see){const c=pvMkC(W_,PVH),q=c.getContext('2d'),T=8,H_=PVH;q.fillStyle='#16111c';q.fillRect(0,0,W_,H_);q.fillStyle='#5a5e66';q.fillRect(1,1,W_-2,H_-1);q.fillStyle='#6a6e76';q.fillRect(1,1,W_-2,2);
 q.fillStyle='#16111c';q.fillRect(T-1,19,W_-2*T+2,H_-19);const half=(W_-2*T)/2,gap=Math.round(half*k);q.fillStyle=on?'#8a8f98':'#0a0a0e';q.fillRect(T,20,W_-2*T,H_-20);
 const leaf=(x0,x1)=>{if(x1<=x0)return;q.fillStyle='#16111c';q.fillRect(x0,20,x1-x0,H_-20);q.fillStyle='#a8b0ba';q.fillRect(x0+1,21,x1-x0-2,H_-21);q.fillStyle='#d4dae2';q.fillRect(x0+1,21,2,H_-21);q.fillStyle='rgba(0,0,0,.12)';q.fillRect(x0+1,58,x1-x0-2,1)};
 if(see&&gap>1)q.clearRect(T+half-gap,20,gap*2,H_-20);leaf(T,T+half-gap);leaf(T+half+gap,W_-T);
 q.fillStyle='#16111c';q.fillRect(W_/2-12,5,24,12);q.fillStyle='#160a08';q.fillRect(W_/2-11,6,22,10);q.font='bold 8px monospace';q.textAlign='center';q.textBaseline='middle';q.fillStyle=st=='shut'||st=='esc'&&!on?'#5a2a20':'#ff6a3a';q.fillText(fl,W_/2,11);
 q.fillStyle='#16111c';q.fillRect(W_-7,52,6,11);q.fillStyle='#8a8f96';q.fillRect(W_-6,53,4,9);q.fillStyle=call?'#ffe27a':'#5a4a2a';q.fillRect(W_-5,55,2,2);q.fillRect(W_-5,58,2,2);return c}
// the levels of Section 3 (the hospital's garage, main floor and roof): you see into the car through its open doors, and its front goes see-through while a player is in it, as a
// room's walls do, so that you see yourself ride. e.fa: how solid the front is just now (what else hangs over the doors fades with it: pvElevIn(x0, x1) = somebody is in a car there)
function pvElevSee(){return typeof S3SET!='undefined'&&!!HS&&S3SET.has(HS.CM)}
function pvElevRid(o){const r=elG(o).inr;return PL.some(p=>!p.dead&&p.x>r[0]-6&&p.x<r[0]+r[2]+6&&p.y>r[1]-10&&p.y<r[1]+r[3]+6)}
function pvElevFade(e){if(!pvElevSee())return 1;const t=performance.now(),dt=Math.min(.1,(t-(e.ft||t))/1000),T=pvElevRid(e.o)?.18:1;e.ft=t;if(e.fa==null)e.fa=T;return e.fa+=cl(T-e.fa,-dt*4,dt*4)}
function pvElevIn(x0,x1){let a=1;const V=HS&&HS.PV;for(const e of V&&V.EL||[])if(e.fa!=null&&e.o.x<x1&&e.o.x+e.o.w>x0)a=Math.min(a,e.fa);return a}
// the front as a piece (pvModelDraw draws it), remade when the doors, the display or the button change
function pvElev(e){const o=e.o,d=po(o,'d','s'),st=po(o,'st','shut'),k=typeof elOpenK=='function'?elOpenK(o):0,on=typeof elEsc=='function'&&elEsc(o),T=8;
 const fl0=typeof escElevFloor=='function'?escElevFloor(o):null,fl=fl0!=null?fl0:st=='open'||st=='esc'&&on?'1':'--',call=st=='esc'&&on&&typeof escElevCall=='function'&&escElevCall(o),key=[Math.round(k*30),fl,on?1:0,call?1:0].join(':');
 if(e.key===key&&e.E)return e.E;const hz=d=='s'||d=='n',W_=hz?o.w:o.h,r=PVER[d]||0,x=d=='e'?o.x+o.w:d=='w'?o.x:o.x+o.w/2,y=d=='s'?o.y+o.h:d=='n'?o.y:o.y+o.h/2,tex=pvElevTex(W_,k,st,fl,on,call,st!='pried'&&pvElevSee());
 const m={o:{x,y,r},ox:x,oy:y,S:tex,P:[pvBox(-W_/2,-T,W_/2,0,0,PVH,{frC:tex,top:'#7a7e86',side:'#6a6e76'})]};pvModelPlace(m);e.key=key;return e.E={m,key,fp:m.fp,fy:m.fy,mx:m.mx,my:m.my}}
