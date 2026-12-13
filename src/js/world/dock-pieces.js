//# world/dock-pieces.js — the loading docks and the yard (the Warehouse polish pass, Dec 13): the dock door wall styles (dock: open, a
//# trailer backed onto it; dockshut: shut), the trailer at a dock (open at the back, cargo inside, its roof by the door lifting for
//# anyone inside the building), the dock seal round a door (dockseal), the yard truck (yardtruck) and the lot lights (lotlight,
//# lotlight4). Real 3D models on the kit of perspective-yard.js; registered like the School's pieces (spReg).
// Numbers: DKH the dock door's sill and head (px up the wall); DKT the docked trailer: how far in from its doors it is open, how
// much of that roof still shows when lifted, and how far from the door (px) a player inside starts and finishes lifting it.
const DKH={sill:24,top:88},DKT={open:104,min:.1,near:330,far:450};

// ---------- the wall styles ----------
cmAddWall({id:'dock',n:'Loading dock door (open, a trailer at it)',fl:0,f(g,x,y,w,h){const hz=kwH(w,h);g.fillStyle='#16111c';g.fillRect(x,y,w,h);g.fillStyle='#3a3d44';g.fillRect(x+1,y+1,Math.max(0,w-2),Math.max(0,h-2));
 g.fillStyle='#e0b830';if(hz){g.fillRect(x+1,y+1,3,h-2);g.fillRect(x+w-4,y+1,3,h-2)}else{g.fillRect(x+1,y+1,w-2,3);g.fillRect(x+1,y+h-4,w-2,3)}}});
cmAddWall({id:'dockshut',n:'Loading dock door (shut)',fl:0,pal:[['#d8d4c8','White'],['#8a8f96','Grey'],['#3a4a6a','Navy']],f(g,x,y,w,h,c){c=c||'#d8d4c8';const hz=kwH(w,h);g.fillStyle='#16111c';g.fillRect(x,y,w,h);g.fillStyle=c;g.fillRect(x+1,y+1,Math.max(0,w-2),Math.max(0,h-2));
 g.fillStyle='rgba(0,0,0,.22)';if(hz)for(let k=x+5;k<x+w-2;k+=8)g.fillRect(k,y+1,1,h-2);else for(let k=y+5;k<y+h-2;k+=8)g.fillRect(x+1,k,w-2,1);
 g.fillStyle='#e0b830';if(hz){g.fillRect(x+1,y+1,2,h-2);g.fillRect(x+w-3,y+1,2,h-2)}else{g.fillRect(x+1,y+1,w-2,2);g.fillRect(x+1,y+h-3,w-2,2)}}});
// in the 2.5D view: the dock's concrete face up to the sill with a steel lip, steel jambs with guard stripes, the head above; an
// open door's curtain rolled up under the head (the trailer shows through the opening: pvAfter cuts only the sill and the head out
// of what stands behind it), a shut one's sections with a row of windows
function dkFace(shut){return function(g,s,H,L,pr,Q,ln){const len=Math.hypot(s.bx-s.ax,s.by-s.ay)||1,wl=pvSh(s.col,L);if(len<12){Q(0,1,0,H,wl);return}
 const S0=DKH.sill,T0=DKH.top,j=3/len,st=pvSh('#6a7078',L);
 Q(0,1,0,S0-2,s.out?pvSh('#9a968c',L):wl);Q(0,1,S0-2,S0,pvSh('#4a4e56',L));Q(0,1,T0,H,wl);if(s.out)Q(0,1,H-5,H,pvSh(s.trim,L));
 if(shut){Q(j,1-j,S0,T0,pvSh('#d8d4c8',L));g.strokeStyle='rgba(0,0,0,.24)';g.lineWidth=.8;g.beginPath();for(let t=S0+13;t<T0-2;t+=13)ln(t);g.stroke();
  for(const u of[.2,.6])Q(u,u+.2,T0-24,T0-17,s.out?'rgba(120,160,185,.9)':'rgba(170,205,225,.9)');Q(j,1-j,S0,S0+2,pvSh('#2a2a30',L))}
 else{Q(j,1-j,T0-8,T0,pvSh('#c8ccd2',L*.92));g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=.7;g.beginPath();for(const t of[T0-6,T0-4,T0-2])ln(t);g.stroke();Q(j,1-j,T0-9.5,T0-8,'rgba(20,16,22,.5)')}
 Q(0,j,S0,T0,st);Q(1-j,1,S0,T0,st);for(let t=S0+2,k=0;t<S0+26;t+=6,k++){const c=k%2?'#26232b':'#e0b830';Q(0,j,t,Math.min(t+6,S0+26),pvSh(c,L));Q(1-j,1,t,Math.min(t+6,S0+26),pvSh(c,L))}}}
PVWP.dock=dkFace(0);PVWP.dockshut=dkFace(1);

// ---------- a trailer at a dock ----------
// the dock door a trailer is backed onto: a 'dock' wall just behind its rear doors → {w, x, y (the door's middle), nx, ny (into the building)}
function dkDock(v){const W=typeof PVMD!='undefined'&&PVMD&&PVMD.walls;if(!W)return null;const L=v.L||222,f=[Math.cos(v.a),Math.sin(v.a)],rx=v.x-f[0]*(L/2+4),ry=v.y-f[1]*(L/2+4);
 for(const w of W)if(w.s=='dock'&&rx>=w.x-2&&rx<=w.x+w.w+2&&ry>=w.y-2&&ry<=w.y+w.h+2)return{w,x:w.x+w.w/2,y:w.y+w.h/2,nx:-f[0],ny:-f[1]};return null}
// a face standing from a to b ([s, t]) between h0 and h1, turned n ([ds, dt]); its picture runs from a to b
function dkQuad(K,a,b,h0,h1,n,col,tex,bare){const Fr=K.Fr,A=Fr.W3(a[0],a[1],h0),B=Fr.W3(b[0],b[1],h0),f={P:[A,B,Fr.W3(b[0],b[1],h1),Fr.W3(a[0],a[1],h1)],n:Fr.V3(n[0],n[1],0),col};
 if(tex){f.tex=tex;f.O=[A[0],A[1],h1];f.Ua=pvvMul([B[0]-A[0],B[1]-A[1],0],1/tex.width);f.Va=[0,0,-(h1-h0)/tex.height];if(bare)f.bare=1}K.F.push(f);return K}
// a level face s0..s1 × t0..t1 at h, its picture's width across (t) and its height along (s), as a box's top
function dkFlat(K,s0,s1,t0,t1,h,col,tex,bare){const Fr=K.Fr,f={P:[Fr.W3(s0,t0,h),Fr.W3(s1,t0,h),Fr.W3(s1,t1,h),Fr.W3(s0,t1,h)],n:[0,0,1],col};
 if(tex){f.tex=tex;f.O=Fr.W3(s0,t0,h);f.Ua=Fr.V3(0,(t1-t0)/tex.width,0);f.Va=Fr.V3((s1-s0)/tex.height,0,0);if(bare)f.bare=1}K.F.push(f);return K}
const dkCrop=(key,T,x,y,w,h)=>whTx(key,w,h,q=>{q.drawImage(T,-x,-y)});
// The model: the chassis; the shut front part with its roof; the open back part without one: floor, lining, the far door leaf and
// post; the cargo; a shade deepening toward the front; then the near side, the near leaf and post and the door's head. Its back
// roof is a piece of its own (overhead: pvOverDraw), solid until a player inside the building comes near the door.
function dkTrailer(v,DK){const L=v.L||222,W=Math.min(v.W||48,46),col=cmCol(v.c,'#e8e8e4'),K=pvpKit(v,L),Fr=K.Fr,hb=26,HT=90,BH=HT-hb,hf=hb+2,OP=Math.min(DKT.open,L-60),w2=W/2,lt=pcSh(col,1.08),
  T=whTrTex(col,L,W,BH),key='dk|'+col+'|'+L+'|'+OP+'|',ST='#4a4e56',far=Fr.l[1]>0?-1:1;
 whTrUnder(K,L,W,hb);K.layer();
 const dark=whTx('dk|dark',W,BH,(q,w,h)=>{spR(q,'#0d0b10',0,0,w,h);spR(q,'#16131a',2,2,w-4,h-4)});
 const body=()=>{whBox(K,OP,L,-w2,w2,hb,HT,lt,WHO,{top:dkCrop(key+'tb',T.roof,0,OP,W,L-OP),s0:dark,s1:T.front,nt:dkCrop(key+'nb',T.side,0,0,L-OP,BH),pt:dkCrop(key+'pb',T.side,OP,0,L-OP,BH)});return K.F.slice(K.F.length-5)};body();
 // the floor (planks, darker toward the front) and the lining (plywood below, the wall's ribs above)
 const floor=whTx('dk|fl|'+OP,W-4,OP,(q,w,h)=>{spR(q,'#8a6a44',0,0,w,h);for(let x=0;x<w;x+=6){spR(q,'#9a7850',x,0,5,h);spR(q,'#6a4e30',x+5,0,1,h)}for(let y=22;y<h;y+=31)spR(q,'rgba(40,26,14,.3)',0,y,w,1);
   spR(q,'#8a8f98',0,0,w,2);const gr=q.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(8,6,12,0)');gr.addColorStop(.35,'rgba(8,6,12,.25)');gr.addColorStop(1,'rgba(8,6,12,.86)');q.fillStyle=gr;q.fillRect(0,0,w,h)});
 const lin=whTx('dk|in|'+OP,OP,HT-2-hf,(q,w,h)=>{spR(q,'#d8d8d4',0,0,w,h);for(let x=5;x<w;x+=12)spR(q,'#b4b6b8',x,0,1,h);spR(q,'#a8845a',0,h-22,w,22);spR(q,'#c09a6a',0,h-22,w,1);for(let x=0;x<w;x+=24)spR(q,'#8a6a44',x,h-22,1,22);
   for(const y of[14,34])spR(q,'#8a8f98',0,y,w,2);const gr=q.createLinearGradient(0,0,w,0);gr.addColorStop(0,'rgba(8,6,12,.05)');gr.addColorStop(.4,'rgba(8,6,12,.35)');gr.addColorStop(1,'rgba(8,6,12,.88)');q.fillStyle=gr;q.fillRect(0,0,w,h)});
 dkFlat(K,0,OP,-w2+2,w2-2,hf,'#8a6a44',floor);
 dkQuad(K,[0,-w2+2],[OP,-w2+2],hf,HT-2,[0,1],'#b8b8b4',lin);dkQuad(K,[0,w2-2],[OP,w2-2],hf,HT-2,[0,-1],'#b8b8b4',lin);
 whBox(K,-.4,2.4,-w2,w2,hb-1,hf,'#8a8f98',ST);
 const leaf=whTx('dk|lf|'+col,w2-1,BH,(q,w,h)=>{spR(q,pcSh(col,.62),0,0,w,h);spR(q,pcSh(col,.92),1.5,2,w-3,h-4);for(const x of[5,w-7]){spR(q,'#a8aeb6',x,3,1.5,h-6);spR(q,'#5a5e66',x-1.5,h*.55,4.5,2)}for(const y of[6,h/2-2,h-12])spR(q,'#3a3d44',0,y,2.5,4)});
 // a door leaf swung right round against its side, and that side's corner post (sg: which side)
 const side=sg=>{const t0=sg*(w2+.7),t1=sg*(w2+2.3);whBox(K,1,w2,Math.min(t0,t1),Math.max(t0,t1),hb,HT,pcSh(col,.8),pcSh(col,.7),sg>0?{pt:leaf}:{nt:leaf});
  const p0=sg*(w2-3),p1=sg*w2;whBox(K,-.4,2.4,Math.min(p0,p1),Math.max(p0,p1),hf,HT,ST,ST)};
 side(far);
 // the dock seal's far pad and bumper (the rest of the seal, a prop, is drawn after the trailer): in a frame along the wall
 {const KS=pvpKit({x:DK.x-DK.nx*(DK.w.w>DK.w.h?DK.w.h:DK.w.w)/2,y:DK.y-DK.ny*(DK.w.w>DK.w.h?DK.w.h:DK.w.w)/2,a:Math.atan2(DK.nx,-DK.ny)},0),fs=KS.Fr.f[1]<0?1:-1;dkSealSide(KS,KS.Fr.f[1]==0?1:fs);K.F.push(...KS.F)}
 K.layer();
 // the cargo: pallets two across in three rows, their cartons stacked to different heights (by the trailer's place); the rows
 // nearer the door are lower, so every row shows
 let sd=((v.x*13+v.y*7)|0)%233;const rnd=()=>{sd=(sd*73+41)%233;return sd/233},ROW=far>0?[1,-1]:[-1,1];
 // (the row at the door: single cartons; the rows behind: each stack one block with its cartons drawn on, to keep the model light)
 const stk=(w,h,n,v)=>whTx('dk|st|'+w+'|'+h+'|'+n+'|'+v,w,h,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,'#b8874e',.5,.5,W_-1,H_-1);for(let k=0;k<n;k++){const y=H_*k/n;spR(q,'rgba(40,26,14,.55)',0,y,W_,.8);spR(q,'rgba(255,255,255,.12)',.5,y+.8,W_-1,1);
    spR(q,'rgba(60,40,20,.25)',2,y+H_/n*.55,W_-4,.8);if((k+v)%2)spR(q,'rgba(40,26,14,.5)',W_/2-.4,y,.8,H_/n);else for(const x of[W_/3,W_*2/3])spR(q,'rgba(40,26,14,.4)',x-.4,y,.8,H_/n)}}),
  stkTop=(w,d,v)=>whTx('dk|stt|'+w+'|'+d+'|'+v,d,w,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,'#c4955c',.5,.5,W_-1,H_-1);spR(q,'rgba(40,26,14,.5)',0,H_/2-.4,W_,.8);if(v%2)spR(q,'rgba(40,26,14,.4)',W_/2-.4,0,.8,H_);for(const y of[H_/4,H_*3/4])spR(q,'#d8c8a0',1,y-1,W_-2,2)});
 for(const s of[OP-18,OP-52,18])for(const sg of ROW){if(s<20&&rnd()<.35)continue;const t=sg*10.5,n=s<20?1+Math.floor(rnd()*2):2+Math.floor(rnd()*3);
   whBox(K,s-15,s+15,t-9,t+9,hf,hf+4,'#b08a58','#7a5a34',{s0:whPalSide(),s1:whPalSide(),nt:whPalSide(),pt:whPalSide()});
   if(s<20)for(let k=0,h=hf+4;k<n;k++){const ch=11+Math.floor(rnd()*3),two=rnd()<.7;if(two)for(const ds of[-7.2,7.2])whCarton(K,s+ds,t,h,14,17,ch);else whCarton(K,s,t,h,26,16,ch);h+=ch}
   else{const H_=n*12,v=Math.floor(rnd()*2),sd_=stk(28,H_,n,v),en=stk(17,H_,n,v+1);whBox(K,s-14,s+14,t-8.5,t+8.5,hf+4,hf+4+H_,'#c4955c','#8a6438',{top:stkTop(28,17,v),s0:en,s1:en,nt:sd_,pt:sd_})}}
 // the shade inside, seen from above
 const shade=whTx('dk|sh|'+OP,8,OP,(q,w,h)=>{const gr=q.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(8,6,12,0)');gr.addColorStop(.3,'rgba(8,6,12,.16)');gr.addColorStop(1,'rgba(8,6,12,.8)');q.fillStyle=gr;q.fillRect(0,0,w,h)});
 dkFlat(K,2.4,OP,-w2+2,w2-2,HT-2.5,'rgba(0,0,0,0)',shade,1);
 // seen from ahead of the open part the shut part is nearer than the cargo: over it again, for those views only
 K.layer();{const cn=Fr.V3(1,0,0),cp=Fr.W3(OP,0,0);for(const f of body()){f.cn=cn;f.cp=cp}}
 // (the open part's sides in plain colour under their pictures: a picture is drawn in bands, and the dark inside showed at their seams)
 dkQuad(K,[OP,-w2],[0,-w2],hb,HT,[0,-1],col);dkQuad(K,[0,w2],[OP,w2],hb,HT,[0,1],col);
 K.layer();
 dkQuad(K,[OP,-w2],[0,-w2],hb,HT,[0,-1],col,dkCrop(key+'na',T.side,L-OP,0,OP,BH));dkQuad(K,[0,w2],[OP,w2],hb,HT,[0,1],col,dkCrop(key+'pa',T.side,0,0,OP,BH));
 for(const sg of[-1,1])dkFlat(K,2.4,OP,Math.min(sg*w2,sg*(w2-2)),Math.max(sg*w2,sg*(w2-2)),HT,lt);
 side(-far);whBox(K,-.4,2.4,-w2,w2,HT-4,HT,ST,ST);
 K.S.push({P:[[0,-w2],[OP,-w2],[OP,w2],[0,w2]].map(([s,t])=>Fr.W3(s,t,HT))});
 const M=K.done(HT);M.dock=DK;
 // its shadow stops at the building's wall (it fell across the floor inside)
 {const S=M.S,w=DK.w;M.shadow=g=>{g.save();g.beginPath();if(Math.abs(DK.nx)>.5)g.rect(DK.nx>0?-1e5:w.x+w.w,-1e5,DK.nx>0?w.x+1e5:1e5,2e5);else g.rect(-1e5,DK.ny>0?-1e5:w.y+w.h,2e5,DK.ny>0?w.y+1e5:1e5);g.clip();try{pvpShadow(g,S)}finally{g.restore()}}}
 // the roof over the open part
 if(typeof PVPQ!='undefined'&&PVPQ){const K2=pvpKit(v,L);whBox(K2,0,OP,-w2,w2,HT-1.5,HT,lt,lt,{top:dkCrop(key+'ta',T.roof,0,0,W,OP)});const M2=K2.done(HT);M2.shadow=()=>{};M2.ov=1;M2.ovm=DKT.min;
  const R=(PVMD.feats||[]).find(f=>f.f=='roof'&&DK.x+DK.nx*12>=f.x&&DK.x+DK.nx*12<=f.x+f.w&&DK.y+DK.ny*12>=f.y&&DK.y+DK.ny*12<=f.y+f.h);
  // how solid: 1, or less the nearer a player inside the building is to the door
  M2.ovf=()=>{let a=1;for(const p of typeof PL!='undefined'?PL:[]){if(!p||p.dead)continue;const dx=p.x-DK.x,dy=p.y-DK.y;if(dx*DK.nx+dy*DK.ny<2)continue;if(R&&(p.x<R.x||p.x>R.x+R.w||p.y<R.y||p.y>R.y+R.h))continue;
    a=Math.min(a,DKT.min+(1-DKT.min)*cl((Math.hypot(dx,dy)-DKT.near)/(DKT.far-DKT.near),0,1))}return a};
  const[x0,y0,x1,y1]=M2.bb;PVPQ.push({v3:M2,x:x0,y:y0,w:x1-x0,h:y1-y0,y2:y1,cx:(x0+x1)/2,cy:(y0+y1)/2,fp:[[x0,y0,x1,y1]],fy:y1,mx:(x0+x1)/2,my:(y0+y1)/2})}
 return M}

// ---------- the dock seal (dockseal; on a wall round a dock door, its back to the wall) ----------
// Foam pads down both sides and across the head, laminated rubber bumpers under the sill, a signal light, the door's number over
// it (var: 0.01 = 1 …). With a trailer at the door the far pad and its bumper are part of the trailer's model (dkTrailer), so they
// sort right with it: before it, the rest of the seal after.
function dkSealTex(){const PD='#1c1a20',PL_='#2c2a32',Y='#e0b830';return{PD,PL_,Y,pad:whTx('dk|pad',6,68,(q,w,h)=>{spR(q,PD,0,0,w,h);spR(q,PL_,0,0,1,h);for(let y=6;y<h;y+=16)spR(q,'rgba(255,255,255,.05)',0,y,w,1)}),
  padF:whTx('dk|padf',5,68,(q,w,h)=>{spR(q,PD,0,0,w,h);spR(q,Y,1.5,2,2,h-4);for(let y=10;y<h;y+=12)spR(q,PD,1.5,y,2,3)}),
  bum:whTx('dk|bum',6,13,(q,w,h)=>{spR(q,'#141216',0,0,w,h);for(let y=1;y<h;y+=2)spR(q,'#2a282e',0,y,w,1);spR(q,'#5a5e66',0,0,w,1);spR(q,'#5a5e66',0,h-1,w,1)})}}
// a side pad and the bumper on that side (sg), in a frame along the wall (s; t out from it)
function dkSealSide(K,sg){const T=dkSealTex(),a=sg*21,b=sg*26;whBox(K,Math.min(a,b),Math.max(a,b),0,6,DKH.sill-2,92,T.PL_,T.PD,{pt:T.padF,s0:T.pad,s1:T.pad});
 const c=sg*10,e=sg*17;whBox(K,Math.min(c,e),Math.max(c,e),0,4.5,DKH.sill-14,DKH.sill-1,'#2a282e','#141216',{pt:T.bum,s0:T.bum,s1:T.bum})}
// is a trailer backed onto the door at (x, y)?
function dkTrailerAt(x,y){const D=typeof PVMD!='undefined'&&PVMD;if(!D||!D.obj)return false;for(const o of D.obj){if(o.veh!='trailer')continue;const v=typeof cmVeh=='function'?cmVeh(o):null,dk=v&&dkDock(v);if(dk&&Math.abs(dk.x-x)<8&&Math.abs(dk.y-y)<8)return true}return false}
function dkSeal(v){const o=v.o||{},num=Math.max(1,Math.round((+o.v||0)*100)),T=dkSealTex(),D=6,K=pvpKit(v,0),near=K.Fr.f[1]<0?-1:1,busy=dkTrailerAt(v.x+K.Fr.l[0]*-3,v.y+K.Fr.l[1]*-3);
 if(!busy)dkSealSide(K,-near);dkSealSide(K,near);
 const head=whTx('dk|head',52,7,(q,w,h)=>{spR(q,T.PD,0,0,w,h);spR(q,T.PL_,0,0,w,1);for(let x=4;x<w;x+=12){spR(q,T.Y,x,2,6,3)}});
 whBox(K,-26,26,0,D,88,95,T.PL_,T.PD,{pt:head});
 const plate=whTx('dk|no|'+num,13,6,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,'#2a4a8a',.5,.5,w-1,h-1);spPix(q,'D'+num,w/2,.5,'#f4f0e8',1,'c')});
 whBox(K,-6.5,6.5,0,1.2,94,100,'#2a4a8a','#16111c',{pt:plate});
 // the signal light on the near pad's outer side: green for a dock in use, red for an empty one
 const sl=near*28.5;whBox(K,sl-2,sl+2,0,3.5,60,70,'#26232b','#16111c',{pt:whTx('dk|sig'+(busy?1:0),4,10,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,busy?'#5a1a14':'#ff4a3a',1,1,2,3);spR(q,busy?'#3fd25a':'#1a4a22',1,5.5,2,3);spR(q,busy?'#b8ffc8':'#ffb0a0',1.5,busy?6:1.5,1,1)})});
 return K.done(100)}

// ---------- the yard truck (yardtruck; a terminal tractor: its front to the east unturned, colour: the cab's) ----------
// A short frame on a single rear axle with duals, the fifth wheel on its lifting boom over it, a one-man cab offset to the left with
// glass all round, the engine cover beside it, a flat front with its lights in the bumper, steps and a grab rail, mirrors, the
// exhaust stack, the air lines' mast, a beacon.
function dkYardTruck(v){const o=v.o||{},C=cmCol(o.c,'#e9e6dc'),Cd=pcSh(C,.78),Cl=pcSh(C,1.08),L=92,K=pvpKit(v,L),G='#2a2a30',S_='#5a5e66',GLS='#9fd0ea',key='yt|'+C+'|',R=10.5,CH=70,W2=22;
 const glass=(q,x,y,w,h)=>{spR(q,'#16111c',x,y,w,h);spR(q,GLS,x+1,y+1,w-2,h-2);spR(q,'rgba(255,255,255,.4)',x+2,y+1.5,Math.max(1,w*.3),1.5);spR(q,'rgba(20,40,60,.25)',x+1,y+h*.6,w-2,h*.4-1)};
 // the frame, the axles (duals behind), the fenders and flaps, the tanks, the rear light bar
 whBox(K,3,86,-8,8,10,16,G,G);whBox(K,39,53,-21,-10,8,16,'#a8aeb6','#7a8088');whBox(K,39,53,10,21,8,16,'#3a3d44','#26232b');
 for(const sg of[1,-1]){const a=sg*9.5,b=sg*21.5;whWheel(K,18,Math.min(a,b),Math.max(a,b),R,R,sg,'#1b191d','#c8ccd2');const c=sg*15,e=sg*21.5;whWheel(K,70,Math.min(c,e),Math.max(c,e),R,R,sg,'#1b191d','#c8ccd2');
  whBox(K,4.5,31.5,Math.min(a,b)-.5,Math.max(a,b)+.5,22.5,24,Cd,pcSh(C,.6));whBox(K,3.5,4.8,Math.min(a,b),Math.max(a,b),8,22.5,'#1b191d','#1b191d')}
 whBox(K,0,2.5,-21,21,12,17,G,G,{s0:whTx('yt|rl',42,5,(q,w,h)=>{spR(q,G,0,0,w,h);for(const x of[1,w-7]){spR(q,'#c8302a',x,1,4,3);spR(q,'#ff6a50',x+1,1.5,1.5,1.5);spR(q,'#f0a020',x+(x<9?4.5:-2),1,1.5,3)}for(let x=11;x<w-11;x+=4)spR(q,x%8<4?'#c8302a':'#f4f0e8',x,3,2,1.5)})});
 K.layer();
 // the fifth wheel: its boom hinged ahead of the axle, the two lift rams, the plate with its slot, the guide ramps behind it
 for(const t of[-6,6])K.rod([44,t,15],[11,t,20.5],3.4,S_,3.8);K.rod([36,-2.8,11],[21,-2.8,19],2.2,'#c8ccd2').rod([36,2.8,11],[21,2.8,19],2.2,'#c8ccd2');
 whBox(K,7,12,-9,9,18.5,22,S_,G);K.cylAt(18,0,11,21,23.6,'#3c4048','#1e2026',18);
 K.layer();whBox(K,5.5,18,-1.9,1.9,23.6,23.9,'#0e0c10','#0e0c10');dkFlat(K,12,25,-7,7,23.75,'rgba(214,196,130,.2)');for(const t of[-10,10])whBox(K,1.5,8,t-2.4,t+2.4,22,23.2,S_,G);
 // the deck behind the cab, the mast with the air lines
 whBox(K,38,54,-W2+1,W2-1,16,18,'#6a6e78','#3a3d44',{top:whTx('yt|deck',42,16,(q,w,h)=>{spR(q,'#6a6e78',0,0,w,h);for(let y=0;y<h;y+=2)for(let x=(y/2)%2;x<w;x+=2)spR(q,'#565a64',x,y,1,1);spR(q,'#e0b830',0,0,w,1.5)})});
 K.rod([51,6,18],[51,6,60],1.8,S_).rod([51,6,58],[38,2,21],1.1,'#c8302a').rod([51,6,56],[38,8,21],1.1,'#3a6fd0').rod([51,6,54],[40,5,21],1,'#26232b');
 K.layer();
 // the engine cover on the right, the exhaust stack behind it; the cab on the left: glass all round, a door on its left side
 const vent=whTx(key+'vent',30,20,(q,w,h)=>{spR(q,C,0,0,w,h);spR(q,Cl,0,0,w,1);spR(q,'#16111c',4,4,w-8,10);for(let y=5;y<13;y+=2)spR(q,'#4a4e56',5,y,w-10,1);spR(q,Cd,0,h-2,w,2)}),
  grille=whTx(key+'gr',18,20,(q,w,h)=>{spR(q,C,0,0,w,h);spR(q,'#16111c',2,2,w-4,h-6);for(let x=3;x<w-3;x+=2)spR(q,'#5a5e66',x,3,1,h-8);spR(q,Cd,0,h-2,w,2)});
 whBox(K,54,84,3,W2-1,16,36,Cl,WHO,{pt:vent,nt:vent,s1:grille,s0:vent});K.rod([57,13,36],[57,13,77],3.2,'#8a9098').rod([57,13,70],[57,13,78],4,'#5a5e66');
 const ch=CH-16,cf=whTx(key+'cf',24,ch,(q,w,h)=>{spR(q,C,0,0,w,h);glass(q,1.5,3,w-3,28);spR(q,'#16111c',w/2-.4,4,.8,26);spR(q,'#26232b',5,28,6,1);spR(q,'#26232b',13,28,6,1);spR(q,Cd,0,h-17,w,1);spR(q,'#16111c',6,h-13,12,7);spPix(q,'YT',w/2,h-12,'#f4f0e8',1,'c');spR(q,Cd,0,h-2,w,2)}),
  cr=whTx(key+'cr',24,ch,(q,w,h)=>{spR(q,C,0,0,w,h);glass(q,2,4,w-4,24);spR(q,Cd,0,h-2,w,2);for(let x=4;x<w-4;x+=3)spR(q,Cd,x,33,1.5,12)}),
  cl_=whTx(key+'cl',30,ch,(q,w,h)=>{spR(q,C,0,0,w,h);spR(q,Cd,3,2,w-6,h-4);spR(q,C,3.8,2.8,w-7.6,h-5.6);glass(q,5,4,w-10,26);spR(q,'#26232b',w-10,33,4,1.5);spR(q,'#e0b830',3,h-9,w-6,2);for(let x=3;x<w-3;x+=4)spR(q,'#26232b',x,h-9,2,2);spR(q,Cd,0,h-2,w,2)}),
  crt=whTx(key+'crt',30,ch,(q,w,h)=>{spR(q,C,0,0,w,h);glass(q,3,4,w-6,24);spR(q,Cd,0,h-2,w,2)}),
  roof=whTx(key+'rf',26,32,(q,w,h)=>{spR(q,Cl,0,0,w,h);spR(q,Cd,0,0,w,1);spR(q,Cd,0,h-1,w,1);spR(q,Cd,0,0,1,h);spR(q,Cd,w-1,0,1,h);for(let y=6;y<h-3;y+=5)spR(q,'rgba(0,0,0,.09)',3,y,w-6,1)});
 whBox(K,54,84,-W2+1,3,16,CH,Cl,WHO,{s1:cf,s0:cr,nt:cl_,pt:crt});
 // the bumper with the headlights, the steps and the grab rails, the mirrors (in the cab's layer: behind it from the back, before it from the front)
 whBox(K,84,89,-W2,W2,8,21,G,G,{s1:whTx('yt|bp',44,13,(q,w,h)=>{spR(q,G,0,0,w,h);for(let x=0;x<w;x+=6){spR(q,'#e0b830',x,h-3,3,3)}for(const x of[2,w-10]){spR(q,'#16111c',x,2,8,6);spR(q,'#fff2b0',x+1,3,3.5,4);spR(q,'#f0a020',x+5,3,2,4)}spR(q,'#5a5e66',w/2-6,2,12,6)})});
 for(const[h0,s0,s1]of[[6.5,60,76],[12.5,61,75]])whBox(K,s0,s1,-W2-3.5,-W2+1,h0,h0+1.8,S_,G);K.rod([54.6,-W2,24],[54.6,-W2,60],1.2,'#e0b830').rod([83.4,-W2,24],[83.4,-W2,48],1.2,'#e0b830');
 for(const[t0,t1]of[[-W2+1,-W2-6],[3,W2+3]]){K.rod([83,t0,54],[85.5,t1,55],1.2,G);const m=t1+(t1<0?-1:1);whBox(K,84.5,86.5,Math.min(t1,m)-.8,Math.max(t1,m)+.8,48,60,G,G,{s0:whTx('yt|mir',4,12,(q,w,h)=>{spR(q,G,0,0,w,h);spR(q,'#b8d8e8',.5,1,w-1,h-2)})})}
 K.layer();whBox(K,53,85,-W2,4,CH,CH+2,Cl,Cd,{top:roof});K.layer();K.cylAt(60,-14,2.6,CH+2,CH+7,'#ffb020','#e08a10',8);
 return K.done(CH+8)}

// ---------- the lot lights (lotlight: two heads; lotlight4: four) ----------
// A commercial parking-lot light: a round concrete footing with a painted band, a base plate, a tall square steel pole, short arms
// and flat box heads, their lenses underneath lit along the edges.
function dkLot(n){return function(v){const PL_='#8a9098',HD='#6a6f78',LN='#fff6c8',H=150,FT=13,K=pvpKit(v,0);
 K.cyl(6.5,0,FT,'#b8b4a8','#9a968c',10);K.ring(6.5,6.9,FT-5,FT-1,'#d8b92e','#d8b92e',0,Math.PI*2,10);K.layer();whBox(K,-4.5,4.5,-4.5,4.5,FT,FT+1.6,'#5a5e66','#3a3d44');
 K.layer();K.rod([0,0,FT+1.6],[0,0,H+1],4.4,PL_);K.layer();
 const head=(ds,dt)=>{const hz=ds!=0,sg=ds+dt,a=sg*13,b=sg*39,lo=Math.min(a,b),hi=Math.max(a,b);K.rod(hz?[sg*2,0,H-2]:[0,sg*2,H-2],hz?[sg*15,0,H-2]:[0,sg*15,H-2],2.8,PL_);
  if(hz){whBox(K,lo+1.5,hi-1.5,-6.5,6.5,H-6.5,H-5,LN,LN);whBox(K,lo,hi,-7.5,7.5,H-5,H+1.5,'#a8aeb6',HD)}else{whBox(K,-6.5,6.5,lo+1.5,hi-1.5,H-6.5,H-5,LN,LN);whBox(K,-7.5,7.5,lo,hi,H-5,H+1.5,'#a8aeb6',HD)}};
 head(-1,0);head(1,0);if(n==4){head(0,-1);head(0,1)}
 K.layer();whBox(K,-3,3,-3,3,H+1,H+3,PL_,HD);const M=K.done(H+3);M.tall=1;return M}}   // tall: its picture reaches its own height (perspective-models.js)

spReg('dockseal',{n:'Dock seal (round a dock door, on a wall)',cat:'industry',m:dkSeal,d:0,w:56,h:76,c:0,sh:'wall'});
spReg('yardtruck',{n:'Yard truck (terminal tractor)',cat:'industry',m:dkYardTruck,d:22,w:92,h:70,c:[92,44],pc:[['#e9e6dc','White'],['#e3ae2a','Yellow'],['#d05a2a','Orange'],['#3a6fd0','Blue']]});
spReg('lotlight',{n:'Lot light (tall pole, two heads)',cat:'lights',m:dkLot(2),d:4,w:80,h:120,c:[10,10],lt:[{dx:-26,dy:-4,r:215,c:'#f2f5ff'},{dx:26,dy:-4,r:215,c:'#f2f5ff'}]});
spReg('lotlight4',{n:'Lot light (tall pole, four heads)',cat:'lights',m:dkLot(4),d:4,w:80,h:120,c:[10,10],lt:[{dx:-26,dy:-4,r:210,c:'#f2f5ff'},{dx:26,dy:-4,r:210,c:'#f2f5ff'},{dx:0,dy:-30,r:210,c:'#f2f5ff'},{dx:0,dy:22,r:210,c:'#f2f5ff'}]});
