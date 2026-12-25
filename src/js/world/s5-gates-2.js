//# world/s5-gates-2.js — Pearly Gates, second part: the big houses. Their walls inside and out, the upper floor, hipped roofs in slate, shingle and clay tile, dormers, chimneys, porches with a balcony or a pediment. A house's top is a list of faces kept as a picture (as Landfall's roofs); it lifts as somebody comes near (Dec 24, 2026)
//# A Roof feature with v 'manor': k the house's look (GTSH), px, pw, pd the porch on its south side (middle from the roof's west end, width, depth), pk what is over it (bal, ped), ch how many chimneys, dm dormers on the south slope
// ================= the looks =================
// w: what the walls are of; wc: its colours; tr: trim; sh: shutters ('' none); bs: the stone it stands on; rf: the roof's stuff; rc: its colours, dark to light; up: how high the upper floor is; p: how steep the roof; wn: the windows (sash, arch, tall)
const GTSH={
 col:{w:'clap',wc:['#eceee8','#f6f7f3','#d3d7d2'],tr:'#ffffff',sh:'#27323f',bs:'#a08c7c',rf:'slate',rc:['#3a3e48','#474c58','#555b68','#666d7b'],up:70,p:.46,wn:'sash'},
 geo:{w:'brick',wc:['#a4523f','#b4604b','#8c4333'],tr:'#f4f0e4',sh:'',bs:'#c9c0ae',rf:'slate',rc:['#2f333c','#3b404b','#484e5b','#596070'],up:72,p:.44,wn:'sash'},
 tus:{w:'stucco',wc:['#ecd5a6','#f4e2bb','#d9bd88'],tr:'#fbf0d6',sh:'#5b7a57',bs:'#b99b74',rf:'clay',rc:['#8e4227','#a95434','#c26a45','#d98a60'],up:68,p:.34,wn:'arch'},
 fre:{w:'ashlar',wc:['#d8d2c2','#e4dfd2','#c4bdac'],tr:'#f6f2e8',sh:'#7f93ab',bs:'#b4ab99',rf:'slate',rc:['#4b586b','#5a687d','#6b7a91','#8291a8'],up:72,p:.52,wn:'tall'},
 ham:{w:'shingle',wc:['#a9b7c0','#b9c6ce','#93a2ad'],tr:'#ffffff',sh:'#f1efe6',bs:'#8f8b86',rf:'shake',rc:['#5f5a55','#706a64','#847d75','#9b938a'],up:66,p:.5,wn:'sash'},
 sto:{w:'ashlar',wc:['#b9a98e','#c9bba1','#a39278'],tr:'#f3ead6',sh:'#6d3f32',bs:'#9b8a70',rf:'shake',rc:['#4e4238','#5f5146','#746456','#8b796a'],up:68,p:.48,wn:'sash'},
 pal:{w:'marble',wc:['#f2eee4','#fbf9f3','#dcd6c8'],tr:'#ffffff',sh:'',bs:'#d8cfba',rf:'gold',rc:['#8d8f9a','#a9abb6','#c6c8d1','#e3e4ea'],up:80,p:.36,wn:'tall',gold:'#d9ae4c'}};
const gtsS=r=>GTSH[r&&r.f&&r.f.o&&r.f.o.k]||null;
// ---------- what a wall is of: L px along × h rows; its foot is the last row; x0 where it begins on the map (blocks and boards go on from one piece to the next) ----------
function gtsSkin(q,L,h,x0,S){const[a,b,d]=S.wc,X=k=>k-x0;
 if(S.w=='clap'){spR(q,a,0,0,L,h);for(let y=h%7;y<h;y+=7){spR(q,d,0,y,L,1.4);spR(q,b,0,y+1.4,L,1.2);const n=Math.floor((h-y)/7);for(let i=Math.floor(x0/96)-1;i*96<x0+L;i++){const x=X(i*96+(n*37%96));if(x>=0&&x<L)spR(q,d,x,y,1,7)}}}
 else if(S.w=='brick'){spR(q,a,0,0,L,h);const n=Math.ceil(h/6);for(let j=0;j<n;j++){const y=h-(j+1)*6;for(let i=Math.floor(x0/16)-1;i*16<x0+L;i++){const x=X(i*16+(j%2)*8),u=gtsR(i,j,3);if(x+15<0||x>L)continue;const c=u<.22?d:u>.78?b:a;if(c!=a)spR(q,c,x,y,15,5);if(u>.94)spR(q,pcSh(d,.8),x,y,15,5)}spR(q,'rgba(240,224,204,.40)',0,y+5,L,1);for(let i=Math.floor(x0/16)-1;i*16<x0+L;i++){const x=X(i*16+(j%2)*8)+15;if(x>=0&&x<L)spR(q,'rgba(240,224,204,.34)',x,y,1,5)}}}
 else if(S.w=='stucco'){spR(q,a,0,0,L,h);for(let i=0;i<L*h/70;i++){const x=gtsR(i,1,x0+5)*L,y=gtsR(i,2,x0+5)*h,u=gtsR(i,3,5);spR(q,u<.5?b:d,x,y,2+u*5,1.4);}for(let i=0;i<L/60;i++){const x=gtsR(i,4,x0)*L;const g=q.createLinearGradient?q.createLinearGradient(0,0,0,h):null;if(g){g.addColorStop(0,'rgba(150,110,60,.16)');g.addColorStop(.6,'rgba(150,110,60,0)');q.fillStyle=g;q.fillRect(x,0,16+gtsR(i,5)*26,h)}}}
 else if(S.w=='ashlar'){spR(q,a,0,0,L,h);const bh=13,bw=30,n=Math.ceil(h/bh);for(let j=0;j<n;j++){const y=h-(j+1)*bh;for(let i=Math.floor(x0/bw)-1;i*bw<x0+L;i++){const x=X(i*bw+(j%2)*bw/2),u=gtsR(i,j,7);spR(q,u<.3?d:u>.7?b:a,x+1,y+1,bw-1,bh-1);spR(q,'rgba(255,255,250,.34)',x+1,y+1,bw-1,1);spR(q,'rgba(86,74,60,.34)',x,y,1,bh);if(u>.86)spR(q,'rgba(96,84,66,.14)',x+6,y+5,12,4)}spR(q,'rgba(86,74,60,.34)',0,y,L,1)}}
 else if(S.w=='shingle'){spR(q,a,0,0,L,h);const rh=9,n=Math.ceil(h/rh);for(let j=0;j<n;j++){const y=h-(j+1)*rh;for(let i=Math.floor(x0/9)-1;i*9<x0+L;i++){const x=X(i*9+(j%2)*4.5),u=gtsR(i,j,9);spR(q,u<.3?d:u>.66?b:a,x,y,8.4,rh-1);spR(q,'rgba(50,62,72,.34)',x+8.2,y,1,rh)}spR(q,'rgba(44,54,64,.42)',0,y+rh-1.4,L,1.4);spR(q,'rgba(255,255,255,.18)',0,y,L,1)}}
 else{spR(q,a,0,0,L,h);// marble in tall panels between gold lines
  for(let i=Math.floor(x0/64)-1;i*64<x0+L;i++){const x=X(i*64);spR(q,gtsR(i,1,11)<.5?a:b,x+2,0,61,h);for(let k=0;k<3;k++){q.strokeStyle='rgba(150,142,150,.22)';q.lineWidth=1;q.beginPath();const u=x+gtsR(i,k,12)*60;q.moveTo(u,0);q.quadraticCurveTo(u+gtsR(i,k,13)*22-8,h*.5,u+gtsR(i,k,14)*30-15,h);q.stroke()}spR(q,'#b98f38',x,0,1.6,h);spR(q,'#f0d488',x+1.6,0,.8,h)}for(let y=h-50;y>0;y-=50){spR(q,'#b98f38',0,y,L,1.4)}}}
// ---------- a window: x its middle, y the top of its glass, w, h ----------
// lk 1: seen from inside. The sky lies on the glass; curtains, all drawn back to the same width
function gtsWin(q,x,y,w,h,S,lk,sh=1){const T=S.tr,X0=Math.round(x-w/2),arch=S.wn=='arch',f=3;q.save();
 if(!lk&&S.sh&&sh)for(const s of[-1,1]){const a=s<0?X0-f-9:X0+w+f+1;spR(q,pcSh(S.sh,.6),a-.6,y-1,9.2,h+3);spR(q,S.sh,a,y,8,h+1);for(let k=y+2;k<y+h-1;k+=3)spR(q,pcSh(S.sh,1.25),a+1.4,k,5.2,1);spR(q,pcSh(S.sh,.7),a,y+h*.5,8,1.4)}
 const box=(m,c)=>{q.fillStyle=c;if(arch){q.beginPath();q.moveTo(X0-m,y+h+m);q.lineTo(X0-m,y+w/2-2);q.arc(X0+w/2,y+w/2-2,w/2+m,Math.PI,0);q.lineTo(X0+w+m,y+h+m);q.fill()}else q.fillRect(X0-m,y-m,w+m*2,h+m*2)};
 box(f+1,'rgba(40,34,40,.42)');box(f,T);if(!lk&&!arch){spR(q,T,X0-f-3,y-f-4,w+f*2+6,4);spR(q,pcSh(T,.8),X0-f-3,y-f-.6,w+f*2+6,1)}if(S.gold&&!lk)box(1.2,S.gold);
 q.save();q.beginPath();if(arch){q.moveTo(X0,y+h);q.lineTo(X0,y+w/2-2);q.arc(X0+w/2,y+w/2-2,w/2,Math.PI,0);q.lineTo(X0+w,y+h)}else q.rect(X0,y,w,h);q.clip();
 const g=q.createLinearGradient?q.createLinearGradient(0,y,0,y+h):null;if(g){if(lk){g.addColorStop(0,'#bfe4f6');g.addColorStop(.62,'#e6f5f4');g.addColorStop(.64,'#8fc07a');g.addColorStop(1,'#6fae5c')}else{g.addColorStop(0,'#7fb4d8');g.addColorStop(.5,'#5a86ad');g.addColorStop(1,'#3c5a78')}q.fillStyle=g}else q.fillStyle='#6a9cc4';q.fillRect(X0,y,w,h);
 const cc=S.gold?'#a8323a':lk?'#efe7d6':'#d9d2c4';for(const s of[-1,1]){const a=s<0?X0:X0+w-w*.2;spR(q,cc,a,y,w*.2,h);for(let k=0;k<w*.2;k+=3)spR(q,pcSh(cc,.8),a+k,y,1,h)}spR(q,cc,X0,y,w,h*.1);
 if(!lk){q.fillStyle='rgba(255,255,255,.34)';q.beginPath();q.moveTo(X0+w*.3,y);q.lineTo(X0+w*.5,y);q.lineTo(X0+w*.2,y+h);q.lineTo(X0,y+h);q.fill();q.beginPath();q.moveTo(X0+w*.62,y);q.lineTo(X0+w*.68,y);q.lineTo(X0+w*.38,y+h);q.lineTo(X0+w*.32,y+h);q.fill()}q.restore();
 // glazing bars
 const by=S.wn=='tall'?3:2;spR(q,T,x-.8,y,1.6,h);for(let i=1;i<=by;i++)if(S.wn!='arch'||i==1)spR(q,T,X0,y+h*i/(by+1)-.8,w,1.6);
 spR(q,pcSh(T,lk?.9:1),X0-f-3,y+h+f-1,w+f*2+6,3);spR(q,'rgba(40,34,40,.4)',X0-f-3,y+h+f+2,w+f*2+6,1.4);q.restore()}
// ---------- the four sides' light ----------
const gtsLit=(nx,ny)=>nx<-.5?1.04:ny>.5?1:ny<-.5?.86:.76;
const gtsShade=(q,L,h,k)=>{if(k<1){q.globalCompositeOperation='source-atop';spR(q,'rgba(22,16,40,'+((1-k)*.95).toFixed(3)+')',0,0,L,h);q.globalCompositeOperation='source-over'}else if(k>1){q.globalCompositeOperation='source-atop';spR(q,'rgba(255,248,224,'+((k-1)*2).toFixed(3)+')',0,0,L,h);q.globalCompositeOperation='source-over'}};
// ================= the ground floor's walls =================
// a wall's own picture, one a side: 100 rows for its 100 px of height
function gtsFace(w,s){if(s._gt)return s._gt;const hz=Math.abs(s.bx-s.ax)>=Math.abs(s.by-s.ay),lo=Math.round(hz?Math.min(s.ax,s.bx):Math.min(s.ay,s.by)),L=Math.max(1,Math.round(hz?Math.abs(s.bx-s.ax):Math.abs(s.by-s.ay))),S=gtsS(w.rf)||GTSH.col,win=/^window/.test(w.s),k=gtsLit(s.nx,s.ny),rk=w.rf&&w.rf.f.o&&w.rf.f.o.k||'col',col=String(s.col||'#e9dfcc');
 const key='f|'+[rk,s.out?1:0,L,lo%960,win?1:0,k,s.out?'':col].join();return s._gt=gtsTx(key,L,100,q=>{
  if(s.out){gtsSkin(q,L,100,lo,S);// the stone it stands on, the band under the upper floor
   spR(q,S.bs,0,86,L,14);for(let j=0;j<2;j++)for(let i=Math.floor(lo/26)-1;i*26<lo+L;i++){const x=i*26+j*13-lo;spR(q,pcSh(S.bs,.86+gtsR(i,j,21)*.26),x+1,87+j*7,25,6);spR(q,'rgba(40,30,24,.4)',x,86+j*7,1,7)}spR(q,pcSh(S.bs,1.3),0,85,L,1.6);spR(q,'rgba(30,22,20,.35)',0,98.6,L,1.4);
   if(win)gtsWin(q,L/2,24,Math.min(32,L-20),44,S,0);
   spR(q,S.tr,0,0,L,5);spR(q,pcSh(S.tr,.78),0,5,L,1.4);if(S.gold)spR(q,S.gold,0,2,L,1.4)}
  else{// inside: paper with a stripe in it, white panels up to the rail, a moulding under the ceiling
   const c=/^#[0-9a-f]{6}$/i.test(col)?col:'#e6dcc8',W_=S.gold?'#fbf7ec':'#f2ece0';spR(q,c,0,0,L,100);for(let i=Math.floor(lo/14)-1;i*14<lo+L;i++){spR(q,pcSh(c,.95),i*14-lo,8,6,56);if(i%2)spR(q,pcSh(c,1.12),i*14-lo+9,14+(gtsW(i,3))*15,2,3)}
   spR(q,W_,0,0,L,7);spR(q,pcSh(W_,.8),0,7,L,1.4);spR(q,W_,0,64,L,36);spR(q,pcSh(W_,.72),0,63,L,1);spR(q,pcSh(W_,1.1),0,64,L,2);spR(q,pcSh(W_,.8),0,66,L,1);for(let i=Math.floor(lo/34)-1;i*34<lo+L;i++){const x=i*34-lo+4;spR(q,pcSh(W_,.8),x,71,26,1);spR(q,pcSh(W_,.8),x,71,1,19);spR(q,pcSh(W_,1.1),x,90,26,1);spR(q,pcSh(W_,1.1),x+26,71,1,20)}
   if(S.gold){spR(q,S.gold,0,8,L,1.4);spR(q,S.gold,0,63.4,L,1.2)}spR(q,pcSh(W_,.86),0,93,L,7);spR(q,'rgba(40,30,24,.4)',0,99,L,1);if(win)gtsWin(q,L/2,24,Math.min(32,L-14),44,S,1)}
  gtsShade(q,L,100,k)})}
// (brk: a side where it was broken through: what is inside a wall)
function gtsWall(g,s,t0,t1,L,pr,Q,w){if(s.brk){Q(0,1,t0,t1,pvSh('#8f7a66',L));Q(0,1,t0,Math.min(t1,t0+(t1-t0)*.3),'rgba(40,26,20,.3)');return}mnTexFace(g,gtsFace(w,s),s,0,1,t0,t1,pr)}
gtsWall.over=()=>{};
for(const m of GTSIDS)PVWMAT[m]=(w,s)=>PVLOW[w.s]||!gtsS(w.rf)?null:gtsWall;
PVWPM[GTSID]={cap:Object.fromEntries(['siding','brick','wall','window','door','sdoor','sdoor2','french','hole','garage','plank','concrete'].map(k=>[k,'#e4ddcf']))};PVWNEAR.add(GTSID);

// ================= the top of a house =================
const gtsCr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],gtsSb=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],gtsNz=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
// a flat face with its picture: corners as one looks at it: top left, top right, bottom right, bottom left
function gtsQ(tl,tr,br,bl,T,col){return{P:[bl,br,tr,tl],n:gtsNz(gtsCr(gtsSb(tr,tl),gtsSb(bl,tl))),col:col||'#ccc',tex:T,O:tl,Ua:pvvMul(gtsSb(tr,tl),1/T.width),Va:pvvMul(gtsSb(bl,tl),1/T.height),bare:1}}
// the upper floor: L × h, windows about every 82 px (n: how many), a glass door where a balcony is (dx)
const gtsUpTx=(rk,L,h,k,dx)=>gtsTx('up|'+[rk,L,h,k,dx==null?'':Math.round(dx)].join(),L,h,q=>{const S=GTSH[rk];gtsSkin(q,L,h,0,S);const n=Math.max(1,Math.round(L/84)),st=L/n;for(let i=0;i<n;i++){const x=(i+.5)*st;if(dx!=null&&Math.abs(x-dx)<44)continue;gtsWin(q,x,h-47,28,34,S,0)}
 if(dx!=null){for(const s of[-1,1])gtsWin(q,dx+s*30,h-50,18,34,Object.assign({},S,{sh:''}),0,0);spR(q,S.tr,dx-15,h-54,30,54);spR(q,'rgba(40,34,40,.4)',dx-16,h-54,1,54);for(const s of[-1,1]){const a=dx+(s<0?-12:1);spR(q,'#4d7699',a,h-50,11,50);spR(q,'#86b4d2',a+1,h-49,4,30);spR(q,S.tr,a,h-34,11,1.6);spR(q,S.tr,a,h-17,11,1.6)}}
 // corner boards, the frieze under the eaves
 if(S.w!='marble')for(const x of[0,L-7]){if(S.w=='brick'||S.w=='ashlar')for(let y=0;y<h;y+=11)spR(q,y%22?pcSh(S.tr,.94):S.tr,x-(x&&y%22?4:0),y,y%22?11:7,10);else{spR(q,S.tr,x,0,7,h);spR(q,'rgba(40,34,40,.3)',x?x-1:7,0,1,h)}}
 spR(q,S.tr,0,0,L,8);spR(q,pcSh(S.tr,.74),0,8,L,1.6);if(S.gold){spR(q,S.gold,0,4,L,1.6);spR(q,S.gold,0,h-2,L,2)}for(let i=0;i<14;i++)spR(q,'rgba(26,18,34,'+(.4*(1-i/14)).toFixed(3)+')',0,i,L,1);
 gtsShade(q,L,h,k)});
// ---- roofs: w × len, from the ridge (row 0) down to the eave; lk 0..5 how the light falls on it ----
const gtsRfTx=(rk,w,len,lk)=>gtsTx('rf|'+[rk,w,len,lk].join(),w,len,(q,W_,H_)=>{const S=GTSH[rk],C=S.rc,m=.58+lk*.105,c=(i,k=1)=>pcSh(C[Math.max(0,Math.min(3,i))],m*k);
 if(S.rf=='clay'){const cw=11,rh=15;spR(q,c(0,.7),0,0,W_,H_);for(let r=0;r*rh<H_+rh;r++){const y=H_-(r+1)*rh;for(let i=0;i*cw<W_;i++){const x=i*cw,u=gtsR(i,r,31);const b=u<.2?0:u<.62?1:u<.9?2:3;spR(q,c(b,.72),x,y,cw,rh);spR(q,c(b),x+1,y+1,cw-3,rh-2);spR(q,c(b,1.18),x+3,y+1,3,rh-3);spR(q,'rgba(30,8,4,.42)',x+cw-2,y,2,rh);q.fillStyle='rgba(30,8,4,.5)';q.fillRect(x,y+rh-2,cw,2)}}}
 else if(S.rf=='shake'){const rh=11;spR(q,c(0,.66),0,0,W_,H_);for(let r=0;r*rh<H_+rh;r++){const y=H_-(r+1)*rh;let x=-(gtsR(r,1,33)*10),i=0;while(x<W_){const w_=6+gtsR(i,r,34)*8,u=gtsR(i,r,35);spR(q,c(u*4|0),x+.6,y+gtsR(i,r,36)*1.6,w_-1,rh-1.6);spR(q,c(3,1.1),x+.6,y+.4,w_-1,.9);if(u>.8)spR(q,'rgba(255,250,240,.10)',x+2,y+2,1,rh-4);x+=w_;i++}spR(q,'rgba(18,12,14,.42)',0,y+rh-1.6,W_,1.6)}}
 else if(S.rf=='gold'){const rh=14,cw=20;spR(q,c(1),0,0,W_,H_);for(let r=0;r*rh<H_+rh;r++){const y=H_-(r+1)*rh;for(let i=-1;i*cw<W_;i++){const x=i*cw+(r%2)*cw/2,u=gtsR(i,r,37);spR(q,c(u<.3?1:u<.8?2:3),x+1,y+1,cw-1,rh-2);spR(q,c(3,1.1),x+1,y+1,cw-1,1)}spR(q,pcSh('#c79a3c',m*(r%4?.7:1.05)),0,y+rh-1.6,W_,r%4?1.2:2.2)}}
 else{const rh=9,cw=14;spR(q,c(0,.72),0,0,W_,H_);for(let r=0;r*rh<H_+rh;r++){const y=H_-(r+1)*rh;for(let i=-1;i*cw<W_;i++){const x=i*cw+(r%2)*cw/2,u=gtsR(i,r,38);spR(q,c(u<.16?0:u<.6?1:u<.9?2:3),x+.7,y+.4,cw-1,rh-1.6);spR(q,c(3,1.05),x+.7,y+.4,cw-1,.8)}spR(q,'rgba(10,10,16,.36)',0,y+rh-1.3,W_,1.3)}}
 for(let i=0;i<10;i++)spR(q,'rgba(10,8,18,'+(.26*(1-i/10)).toFixed(3)+')',0,i,W_,1)});
const gtsKit=(x,y,fn)=>{const K=pvpKit({x,y,a:0},0);fn(K);return K.F};
// a column on its base, h high (also a piece of the map: gtscol); r its half width
const gtsColF=(K,s,t,r,h0,h1,S)=>{const g=S&&S.gold;K.box(s-r-3,s+r+3,t-r-3,t+r+3,h0,h0+5,'#f3eee2','#cfc8b8');K.cylAt(s,t,r+1.4,h0+5,h0+8,'#f7f3ea','#dbd4c5',10);K.cylAt(s,t,r,h0+8,h1-9,'#f4efe4','#e9e3d5',10);K.cylAt(s,t,r+1.6,h1-9,h1-6,g||'#f7f3ea',g?pcSh(g,.8):'#d9d2c2',10);K.box(s-r-3,s+r+3,t-r-3,t+r+3,h1-6,h1,'#fbf8f0','#ddd6c6')};
function gtsTopMake(r){const f=r.f,o=f.o||{},rk=GTSH[o.k]?o.k:'col',S=GTSH[rk],{x0,y0,x1,y1}=r.F,W_=x1-x0,D_=y1-y0,h1=98,up=o.up!=null?+o.up:S.up,h2=100+up,L=[],R={L,hi:0,k:rk,S,h2},add=F=>{if(F.length)L.push({f:F})},pc=o.pw?{x:x0+(+o.px||W_/2),w:+o.pw,d:+o.pd||60,k:o.pk||'bal'}:null,tall=pc&&pc.k=='ped';
 // the four sides of the upper floor
 const sd=[[[x1,y0],[x0,y0],W_,[0,-1]],[[x0,y0],[x0,y1],D_,[-1,0]],[[x1,y1],[x1,y0],D_,[1,0]],[[x0,y1],[x1,y1],W_,[0,1]]];
 if(up>0)add(sd.map(([a,b,l,n],i)=>gtsQ([...a,h2],[...b,h2],[...b,h1],[...a,h1],gtsUpTx(rk,Math.round(l),Math.round(h2-h1),gtsLit(...n),i==3&&pc&&pc.k=='bal'?pc.x-x0:null),S.wc[0])));
 // the band between the floors and the cornice: they stand out a little
 const band=(e,ha,hb,c)=>gtsKit((x0+x1)/2,(y0+y1)/2,K=>{const a=W_/2,b=D_/2;K.box(-a-e,a+e,b,b+e,ha,hb,c,c).box(-a-e,a+e,-b-e,-b,ha,hb,c,c).box(-a-e,-a,-b,b,ha,hb,c,c).box(a,a+e,-b,b,ha,hb,c,c)});
 if(up>0)add(band(3,96,102,S.gold||S.tr));add(band(8,h2-5,h2,S.tr));
 // the roof: four slopes up to a ridge along the longer side
 const ov=11,p=(+o.p||0)/100||S.p,H0=h2+1,hs=Math.min(W_,D_)/2+ov,H1=H0+hs*p,ew=W_>=D_,A=[x0-ov,y0-ov,H0],B=[x1+ov,y0-ov,H0],C=[x1+ov,y1+ov,H0],D=[x0-ov,y1+ov,H0],r0=ew?[x0-ov+hs,(y0+y1)/2,H1]:[(x0+x1)/2,y0-ov+hs,H1],r1=ew?[x1+ov-hs,(y0+y1)/2,H1]:[(x0+x1)/2,y1+ov-hs,H1],T=(w,l,k)=>gtsRfTx(rk,w,l,k),SL=(...q)=>lflSlope(q,T);
 add(ew?[SL(r1,r0,A,B),SL(r0,r0,D,A).P?SL(r0,r0,D,A):0,SL(r1,r1,B,C),SL(r0,r1,C,D)].filter(Boolean):[SL(r0,r0,A,B),SL(r0,r1,D,A),SL(r1,r0,B,C),SL(r1,r1,C,D)]);
 // its edge, the hips and the ridge
 {const E=gtsKit((x0+x1)/2,(y0+y1)/2,K=>{const a=W_/2+ov,b=D_/2+ov;K.box(-a,a,b-3,b+1,H0-6,H0+1,S.tr,S.tr).box(-a,a,-b-1,-b+3,H0-6,H0+1,S.tr,S.tr).box(-a-1,-a+3,-b,b,H0-6,H0+1,S.tr,S.tr).box(a-3,a+1,-b,b,H0-6,H0+1,S.tr,S.tr)}),c=S.gold||S.rc[3],c0=S.gold||S.rc[2];add(E);const Q=[];for(const[a,b]of ew?[[A,r0],[D,r0],[B,r1],[C,r1]]:[[A,r0],[B,r0],[D,r1],[C,r1]])Q.push(...pvvRod([a[0],a[1],a[2]+1],[b[0],b[1],b[2]+1],5,c0));Q.push(...pvvRod([r0[0],r0[1],H1+2],[r1[0],r1[1],H1+2],7,c));add(Q);if(S.gold)for(const q of[r0,r1])add(gtsKit(q[0],q[1],K=>{K.cyl(3,H1+2,H1+10,S.gold,pcSh(S.gold,.8),8).layer();K.cyl(6,H1+10,H1+17,'#fdfbf4','#e9e4da',10)}))}
 R.hi=H1+6;const roofH=(x,y)=>H0+p*Math.min(x-(x0-ov),x1+ov-x,y-(y0-ov),y1+ov-y);
 // dormers on the slope to the south
 const dn=o.dm!=null?+o.dm:0;for(let i=0;i<dn;i++){const x=x0+W_*(i+1)/(dn+1);if(pc&&tall&&Math.abs(x-pc.x)<pc.w/2+26)continue;add(gtsDormer(x,y1+ov,H0,p,S,rk))}
 // chimneys, each on the slope it stands on
 const cn=o.ch!=null?+o.ch:2;for(let i=0;i<cn;i++){const x=ew?(i%2?x1-W_*.2:x0+W_*.2):(x0+x1)/2+(i%2?26:-26),y=ew?(y0+y1)/2-D_*.12:(i%2?y1-D_*.2:y0+D_*.2),hb=roofH(x,y)-8,Q=mnStack(x-13,y-10,x+13,y+10,hb,H1+22);add(Q.F);add(Q.cap());R.hi=Math.max(R.hi,H1+40)}
 // the porch: a balcony over it, or a pediment on tall columns
 if(pc&&!r.np){const a=pc.w/2,yf=y1+pc.d,rail='#fbf8f0';if(!tall){add(gtsKit(pc.x,(y1+yf)/2,K=>{const b=pc.d/2;K.box(-a-6,a+6,-b,b+6,91,100,'#e8e2d4','#f4efe4')}));
   add(gtsKit(pc.x,(y1+yf)/2,K=>{const b=pc.d/2;for(let s=-a+2;s<=a-2+.1;s+=(a*2-4)/Math.round((a*2-4)/11))K.box(s-1.6,s+1.6,b-1,b+2.2,100,112,rail,'#ddd6c8');for(const e of[-1,1])for(let t=-b+6;t<b;t+=11)K.box(e*(a-1)-1.6,e*(a-1)+1.6,t-1.6,t+1.6,100,112,rail,'#cfc8ba')}));
   add(gtsKit(pc.x,(y1+yf)/2,K=>{const b=pc.d/2;K.box(-a-2,a+2,b-2,b+4,112,116,S.gold||rail,S.gold||'#e6e0d2');for(const e of[-1,1])K.box(e*a-3,e*a+3,-b,b,112,116,S.gold||rail,S.gold||'#d9d2c4')}))}
  else{const hb=h2-14,hp=h2+8+a*.42,yb=y1+ov-(hp-H0)/p-6,F=[];add(gtsKit(pc.x,(y1+yf)/2,K=>{const b=pc.d/2;K.box(-a-6,a+6,-b,b+6,hb,h2+6,'#f4efe4','#efe9dc');if(S.gold)K.box(-a-6.6,a+6.6,b+6,b+6.6,hb+7,hb+10,S.gold,S.gold)}));
   const gb=gtsTx('ped|'+rk+Math.round(pc.w),pc.w+20,60,(q,w,h)=>{q.clearRect(0,0,w,h);gtsPoly(q,[[0,h],[w/2,0],[w,h]],pcSh(S.tr,.96));gtsPoly(q,[[16,h-5],[w/2,10],[w-16,h-5]],S.wc[0]);const m=w/2;if(S.gold){for(let i=0;i<14;i++){const a_=i/14*6.283;gtsLn(q,m,h-22,m+Math.cos(a_)*13,h-22+Math.sin(a_)*13,1.6,i%2?'#e9c768':'#b98f38')}q.fillStyle='#e9c768';q.beginPath();q.arc(m,h-22,6.4,0,7);q.fill();q.fillStyle='#fff3c4';q.beginPath();q.arc(m-1.6,h-23.6,2.4,0,7);q.fill()}else{q.fillStyle='rgba(40,34,40,.4)';q.beginPath();q.arc(m,h-20,10,0,7);q.fill();q.fillStyle=S.tr;q.beginPath();q.arc(m,h-20,9,0,7);q.fill();q.fillStyle='#5a86ad';q.beginPath();q.arc(m,h-20,6.4,0,7);q.fill();spR(q,S.tr,m-.7,h-27,1.4,14);spR(q,S.tr,m-7,h-20.7,14,1.4)}});
   const e=a+10,z=h2+6;F.push(lflSlope([[pc.x,yb,hp],[pc.x,yf+9,hp],[pc.x-e,yf+9,z],[pc.x-e,Math.min(yf-6,y1+ov-(z-H0)/p),z]],T),lflSlope([[pc.x,yf+9,hp],[pc.x,yb,hp],[pc.x+e,Math.min(yf-6,y1+ov-(z-H0)/p),z],[pc.x+e,yf+9,z]],T));add(F);
   add([{P:[[pc.x-e,yf+6,z],[pc.x+e,yf+6,z],[pc.x,yf+6,hp]],n:[0,1,0],col:S.tr,tex:gb,O:[pc.x-e,yf+6,hp],Ua:[2*e/gb.width,0,0],Va:[0,0,-(hp-z)/gb.height],bare:1}]);add([...pvvRod([pc.x-e,yf+9,z+1],[pc.x,yf+9,hp+2],5,S.gold||S.tr),...pvvRod([pc.x+e,yf+9,z+1],[pc.x,yf+9,hp+2],5,S.gold||S.tr)]);R.hi=Math.max(R.hi,hp+6)}
  R.pc=pc}
 R.bx=[x0-ov-8,y0-ov-8,x1+ov+8,Math.max(y1+ov+8,pc?y1+pc.d+14:0)];r.bb=[R.bx[0]-20,R.bx[1]-20,R.bx[2]+20,R.bx[3]+20];return R}
// a dormer window: x its middle, ye the eave's line, on a slope of p from height h0
function gtsDormer(x,ye,h0,p,S,rk){const t=46,hb=h0+t*p,ht=hb+25,hp=ht+11,w=16,yf=ye-t,back=h=>ye-(h-h0)/p,F=[],T=gtsTx('dor|'+rk,32,25,q=>{gtsSkin(q,32,25,0,S);gtsWin(q,16,5,17,15,Object.assign({},S,{sh:''}),0,0)});
 F.push(gtsQ([x-w,yf,ht],[x+w,yf,ht],[x+w,yf,hb],[x-w,yf,hb],T,S.wc[0]));F.push({P:[[x-w-2,yf,ht],[x+w+2,yf,ht],[x,yf,hp]],n:[0,1,0],col:S.tr});for(const d of[-1,1])F.push({P:[[x+d*w,yf,hb],[x+d*w,yf,ht],[x+d*w,back(ht),ht]],n:[d,0,0],col:pcSh(S.wc[0],d<0?1:.76)});
 const R=(w_,l,k)=>gtsRfTx(rk,w_,l,k);F.push(lflSlope([[x,back(hp),hp],[x,yf+5,hp],[x-w-5,yf+5,ht-3],[x-w-5,back(ht-3),ht-3]],R),lflSlope([[x,yf+5,hp],[x,back(hp),hp],[x+w+5,back(ht-3),ht-3],[x+w+5,yf+5,ht-3]],R));return F}
function gtsTopPaint(q,R,c,Z,pr){const D=pvvPainter(q,c,Z,pr);for(const o of R.L)D.list(o.f)}
// (fk, wob: it is coming down, or shakes before it does: world/wreck.js)
function gtsTopDraw(g,r,c,Z,sc,pr){const R=r.gt;if(!R)return;if(r.fk!=null){const f=r.fk,mx=(r.F.x0+r.F.x1)/2,my=(r.F.y0+r.F.y1)/2,w=1+(1-f)*.12;gtsTopPaint(g,R,c,Z,(x,y,h)=>pr(mx+(x-mx)*w+(1-f)*Math.sin(x*.7+y)*7,my+(y-my)*w,Math.max(0,h*f+(1-f)*Math.sin(x*.31+y*.17)*9*f)));return}if(r.wob){g.save();g.translate(r.wob,0);const q=r.wob;r.wob=0;try{gtsTopDraw(g,r,c,Z,sc,pr)}finally{r.wob=q;g.restore()}return}const b=R.bx;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const x of[b[0],b[2]])for(const y of[b[1],b[3]])for(const h of[80,R.hi+4]){const p=pr(x,y,h);x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}if(x1<cam.x||x0>cam.x+W||y1<cam.y||y0>cam.y+H)return;if(HS.PV&&HS.PV.z||typeof smPic!='function'){gtsTopPaint(g,R,c,Z,pr);return}smPic(R,g,c,[x0,y0,x1,y1],84,Math.min(R.hi,280),q=>gtsTopPaint(q,R,c,Z,pr))}
{const L=CMFEI.roof.opts.find(o=>o[0]=='v')[2];if(!L.some(e=>e[0]=='manor'))L.push(['manor','Manor: two floors, hipped (Pearly Gates)'])}
// ---------- the doors: panelled leaves in the house's own colour, open against the front beside their doorway, roof or no roof; behind it the hall is dark until the roof lifts ----------
const gtsLeafTx=(c,hl)=>gtsTx('leaf|'+c+(hl?1:0),30,80,q=>{const X=(k,x,y,w,h)=>spR(q,k,hl?x:30-x-w,y,w,h),D=pcSh(c,.5),M=pcSh(c,.8),L=pcSh(c,1.3);X(D,0,0,30,80);X(c,1,1,28,78);X(L,1,1,28,1);for(const[y,h]of[[5,17],[26,24],[56,19]])for(const x of[4,16]){X(D,x,y,10,h);X(M,x+1,y+1,9,h-1);X(c,x+2,y+3,6,h-6);X(L,x+1,y+h-1,9,1)}
 X('#8f6a22',23,39,4,8);X('#d9ae4c',23,39,3.4,7.4);X('#fff0b8',23.6,40,1.2,2);for(const y of[8,38,68])X('#c79a3c',0,y,1.8,6)});
function gtsDoorDraw(f,g,c,pr){const W_=(u,off)=>f.hz?[u,f.pl+off*f.sd]:[f.pl+off*f.sd,u],lf=f.hz?-f.sd:f.sd,ga=g.globalAlpha,bk=f.hz&&f.sd<0&&c.y>f.pl,col=f.w&&f.w.w&&f.w.w.c||'#6b4630';for(const[hx,ex]of f.lv){const side=ex<hx?f.lo:f.hi;g.globalAlpha=ga*(bk?1:(side&&side.al)||1);const hl=(ex<hx)==(lf>0),H0=W_(hx,.8),F0=W_(ex,.8),d=Math.sign(ex-hx),e0=W_(ex-d*.4,3.2),h0=W_(hx,3.2);
  pvPoly(g,[pr(h0[0],h0[1],80),pr(e0[0],e0[1],80),pr(F0[0],F0[1],80),pr(H0[0],H0[1],80)],pcSh(col,1.2));pvPoly(g,[pr(F0[0],F0[1],0),pr(e0[0],e0[1],0),pr(e0[0],e0[1],80),pr(F0[0],F0[1],80)],pcSh(col,.6));pvFaceH(g,gtsLeafTx(col,hl),[0,0,30,80],hl?h0:e0,hl?e0:h0,0,80,pr)}g.globalAlpha=ga}
function gtsDarkDraw(f,g,c,pr){const a=f._r?f._r.a==null?1:f._r.a:0;if(a<.03)return;const w=f.w,ga=g.globalAlpha,A=f.hz?[w.x0,f.pl]:[f.pl,w.y0],B=f.hz?[w.x1,f.pl]:[f.pl,w.y1];g.globalAlpha=ga*a;for(const[h0,h1,k]of[[0,80,.6],[22,80,.3],[46,80,.3]]){g.globalAlpha=ga*a*k;pvPoly(g,[pr(A[0],A[1],h0),pr(B[0],B[1],h0),pr(B[0],B[1],h1),pr(A[0],A[1],h1)],'#140d14')}g.globalAlpha=ga}
function gtsDoors(V){if(!V.FD)return;for(const f of V.FD){if(f.dr===sdDoorDraw)f.dr=gtsDoorDraw;if(f.bar&&f.r&&!f.r.F.in(f.mx,f.my,0))f.r=null}
 for(const w of V.W){if(!/^(sdoor2?|french)$/.test(w.s))continue;const hz=w.x1-w.x0>=w.y1-w.y0,m=hz?(w.x0+w.x1)/2:(w.y0+w.y1)/2,q=hz?(w.y0+w.y1)/2:(w.x0+w.x1)/2,at=d=>V.R.find(r=>r.gt&&(hz?r.F.in(m,q+d,0):r.F.in(q+d,m,0))),a=at(-12),b=at(12);if(!a==!b)continue;const f={dark:1,hz,w,_r:a||b,pl:q,sd:1,mx:hz?m:q,my:hz?q:m,r:null,fy:w.y1-.5,fp:[[w.x0,w.y0,w.x1,w.y1]],dr:gtsDarkDraw};f.ak=function(){return'|d'+Math.round((this._r&&this._r.a!=null?this._r.a:1)*12)};V.FD.push(f)}}
// ---------- it lifts as somebody comes near, or stands behind it ----------
const GTSFD={near:64,far:92,sp:3.2};
// is a player hidden by the top of a house: his picture on the screen inside its outline
function gtsHides(r,p,c,Z){const R=r.gt,b=R.bx,s=1/(1-Math.min(R.hi,240)/Z),X_=a=>c.x+(a-c.x)*s,Y=a=>c.y+(a-c.y)*s,x0=Math.min(b[0],X_(b[0])),x1=Math.max(b[2],X_(b[2])),y0=Math.min(b[1],Y(b[1]));return p.x>x0-10&&p.x<x1+10&&p.y>y0-18&&p.y<b[3]}
{const f0=pvFade;pvFade=function(V){f0(V);if(!gtsIs()||V!==HS.PV)return;const mn=mode=='menu'||mode=='lobby'||!P,t=gtsT(),dt=V._gtd?Math.min(.1,Math.max(0,t-V._gtd)):9;V._gtd=t;const c={x:cam.x+W/2,y:cam.y+H/2+PVK};let on=0;
 for(const r of V.R){if(!r.gt)continue;on=1;let up=0,dn=1;if(!mn)for(const p of PL){if(p.dead)continue;const d=r.F.d(p.x,p.y+10),h=!MPn&&gtsHides(r,p,c,PVZ);if(d<GTSFD.near||h&&d<230)up=1;if(d<GTSFD.far||h&&d<250)dn=0}if(up)r._up=1;else if(dn)r._up=0;const to=r._up?0:1;r.a=r._la==null?to:r._la+cl(to-r._la,-dt*GTSFD.sp,dt*GTSFD.sp);r._la=r.a}
 if(on)for(const q of V.LT)q.q.i=q.i*(1-q.r.a)}}
{const m0=pvMake;pvMake=function(d){const V=m0(d);if(V&&gtsOn(d)&&hwCan())try{for(const r of V.R)if(r.f.o&&r.f.o.v=='manor'){r.faces=[];r.E=[];r.HP=[];r.tex={cv:null};r.gt=gtsTopMake(r);r.he=r.gt.h2;r.dr=gtsTopDraw}gtsDoors(V);for(const f of typeof GTSMK!='undefined'?GTSMK:[])f(V,d)}catch(e){gtsSay('view',e)}return V}}
