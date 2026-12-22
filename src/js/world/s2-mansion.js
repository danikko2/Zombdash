//# world/s2-mansion.js — The Haunted Mansion in the 2.5D view: its rooms' walls (wallpaper, panelling, tiles, windows with curtains), its slate roofs, its doors, the light on its walls, its furniture and garden, collision bases and lamps (Dec 22, 2026)
//# Everything here is for this one map (MNID). The walls are pictures, painted once for each stretch of wall and laid on it row by row (mnTexFace), so a room can look rich for the price of a few copies.
const MNID='builtin-mansion';
const mnOn=()=>typeof HS!='undefined'&&!!HS&&HS.CM==MNID;
const mnTx=(k,w,h,f)=>whTx('mn|'+k,w,h,f),mnHs=(a,b,c=0)=>pvHash(Math.round(a),Math.round(b),c+733);
// dark wood [face, side, line, light], brass [face, dark, light]
const MNW=['#6e4629','#4c2f1b','#2c1a0f','#8c5e38'],MNB=['#c8a040','#84621f','#ecd27e'];
// upright or level grain on a board
function mnGrain(q,x,y,w,h,c,sd=0,lv=0){spR(q,c,x,y,w,h);const n=Math.max(1,Math.round((lv?h:w)/3));for(let i=0;i<n;i++){const a=mnHs(i,sd,5);q.globalAlpha=.16+a*.2;if(lv)spR(q,a<.5?'#160c06':pcSh(c,1.35),x+mnHs(i,sd,6)*w*.5,y+(i+.5)*h/n,w*(.3+a*.5),1);else spR(q,a<.5?'#160c06':pcSh(c,1.35),x+(i+.5)*w/n,y+mnHs(i,sd,6)*h*.4,1,h*(.4+a*.6))}q.globalAlpha=1}
// a raised panel in a board
function mnPanel(q,x,y,w,h,c){spR(q,pcSh(c,.5),x,y,w,h);spR(q,pcSh(c,1.3),x+1,y+h-2,w-1,2);spR(q,pcSh(c,.84),x+1,y+2,w-2,h-4);spR(q,pcSh(c,1.1),x+2,y+4,w-4,Math.max(1,h-9))}

// ================= the walls =================
// ---------- the rooms: [look, x0, y0, x1, y1] (their floors); the first one that holds a place counts ----------
const MNROOM=[['ritual',485,365,677,587],['library',485,365,837,737],['study',843,365,1117,737],['nursery',1123,365,1437,737],['bath',1923,365,2075,567],['master',1443,365,2075,737],['gallery',485,743,2075,847],
 ['dining',485,853,977,1227],['foyer',983,853,1577,1555],['parlour',1583,853,2075,1227],['kitchen',485,1233,777,1555],['pantry',783,1233,977,1555],['conserv',1583,1233,1827,1555],['locked',1833,1233,2075,1555],['ballroom',2085,685,2635,1395],['crypt',1485,45,1715,195]];
const mnRoomAt=(x,y)=>{for(const r of MNROOM)if(x>=r[1]-3&&x<=r[3]+3&&y>=r[2]-3&&y<=r[4]+3)return r[0];return'out'};
// how each looks: p the paper, f its figure, g the pattern, w the panelling's wood (or tl tiles) up to dh, cu the curtains, gd gilding, ag how old it looks (0..1)
const MNLOOK={library:{p:'#3a4d3c',f:'#4f684e',g:'dam',w:'#6b4426',dh:50,cu:'#6a2430',ag:.4},ritual:{p:'#4a4446',g:'stone',ag:.9},study:{p:'#465a46',f:'#5b7258',g:'str',w:'#5f3c22',dh:40,cu:'#3d5a46',ag:.5},
 nursery:{p:'#a68f90',f:'#bfa9a6',g:'nur',w:'#c0b4a2',dh:32,cu:'#c79aa2',ag:.6},bath:{p:'#8b9a94',g:'plain',tl:'#c4cec6',ln:'#3f5a52',dh:52,ag:.6},master:{p:'#6c3140',f:'#8c4b5c',g:'dam',w:'#5a3820',dh:38,cu:'#7c2232',gd:1,ag:.4},
 gallery:{p:'#74343c',f:'#96504e',g:'dam',w:'#54341e',dh:36,gd:1,ag:.45},dining:{p:'#7a5f3c',f:'#987a4b',g:'str',w:'#5a3820',dh:42,cu:'#6a2a2a',gd:1,ag:.35},foyer:{p:'#514e69',f:'#6c6888',g:'dam',w:'#573620',dh:42,cu:'#4a2c58',gd:1,ag:.4},
 parlour:{p:'#50644a',f:'#8a9a5e',g:'flo',w:'#64401f',dh:36,cu:'#7a5a2a',gd:1,ag:.5},kitchen:{p:'#a59c86',g:'plain',tl:'#cfc8b2',ln:'#6a5238',dh:46,ag:.6},pantry:{p:'#96866a',g:'plank',ag:.6},conserv:{p:'#93a28a',g:'plain',st:1,dh:20,ag:.7,ivy:1},
 locked:{p:'#50433e',f:'#5f514a',g:'str',w:'#412a1a',dh:38,ag:1},ballroom:{p:'#b39d72',f:'#cdb786',g:'pan',w:'#bba67e',dh:30,cu:'#8a2030',gd:1,ag:.3},crypt:{g:'stone',p:'#74717e',ag:.5}};
const MNST='#8a8693';   // the house's stone
// stone blocks over rows r0..r1 of a picture: courses 12 high, blocks 27 long, counted from x0 in map px so that neighbours meet
function mnStone(q,L,r0,r1,c,x0,o={}){const ch=12,bw=27;spR(q,c,0,r0,L,r1-r0);for(let r=0;r*ch<r1-r0;r++){const b=r1-r*ch,a=Math.max(r0,b-ch),jt=j=>j*bw+(r%2)*bw/2+(mnHs(j,r,1)-.5)*10;for(let j=Math.floor(x0/bw)-2;;j++){const xa=jt(j)-x0,xb=jt(j+1)-x0;if(xa>=L)break;if(xb<=0)continue;const k=mnHs(j,r,2);
   spR(q,k<.3?pcSh(c,.8+k*.4):k>.74?pcSh(c,1+(k-.74)*.55):c,xa+1,a+2,xb-xa-1,b-a-2);spR(q,'rgba(255,255,255,.12)',xa+1,a+2,xb-xa-1,2);spR(q,o.ln||'rgba(26,22,34,.55)',xa,a,1,b-a);if(k>.55&&k<.62)spR(q,'rgba(20,16,26,.35)',xa+6,a+5,7,2)}spR(q,o.ln||'rgba(26,22,34,.55)',0,a,L,2)}}
// ivy climbing over a stretch of wall (rows from the top, hz how high it gets)
function mnIvy(q,L,sd,hz,k=1){const G=['#2c4a2c','#3a5e36','#4a7244','#23391f'];for(let i=0;i<L*k;i++){const x=mnHs(i,sd,11)*L,t=mnHs(i,sd,12),h=hz*(1-t*t)*(.55+.45*Math.sin(x*.09+sd)),y=100-h*mnHs(i,sd,13);if(h<4)continue;spR(q,G[i%4],x,y,3,3);if(i%3==0)spR(q,'rgba(170,200,140,.35)',x,y,1,1)}}
// the patterns: rows 0..r1 (the paper's part of the picture)
const MNPAT={
 plain(q,L,r1,C,x0){for(let i=0;i<L/9;i++)spR(q,mnHs(i,x0,3)<.5?'rgba(255,250,230,.07)':'rgba(30,20,20,.07)',mnHs(i,x0,4)*L,mnHs(i,x0,5)*r1,9,5)},
 // an ogee with a bud, half a tile along on every other row
 dam(q,L,r1,C,x0){const tw=20,th=26,d=pcSh(C.p,.84);for(let j=-1;j*th/2<r1;j++)for(let i=Math.floor(x0/tw)-1;i*tw<x0+L+tw;i++){const x=i*tw+(j&1)*tw/2-x0,y=j*th/2+6;spR(q,C.f,x-1,y-9,2,18);spR(q,C.f,x-4,y-5,8,10);spR(q,C.f,x-6,y-2,12,4);spR(q,d,x-2,y-3,4,6);spR(q,C.f,x-1,y-1,2,2);spR(q,d,x-7,y-8,2,3);spR(q,d,x+5,y-8,2,3);spR(q,C.f,x-8,y+4,2,2);spR(q,C.f,x+6,y+4,2,2)}},
 str(q,L,r1,C,x0){const tw=12;for(let i=Math.floor(x0/tw)-1;i*tw<x0+L;i++){const x=i*tw-x0;spR(q,C.f,x,0,5,r1);spR(q,pcSh(C.f,1.2),x+2,0,1,r1);spR(q,pcSh(C.p,.8),x+8,0,1,r1);for(let y=5;y<r1;y+=14)spR(q,pcSh(C.p,.8),x+7,y,3,3)}},
 // sprigs of flowers
 flo(q,L,r1,C,x0){const tw=16,th=18;for(let j=0;j*th<r1+th;j++)for(let i=Math.floor(x0/tw)-1;i*tw<x0+L+tw;i++){const x=i*tw+(j&1)*tw/2-x0,y=j*th+4;spR(q,pcSh(C.f,.72),x,y+2,1,8);spR(q,pcSh(C.f,.72),x-3,y+6,3,2);spR(q,pcSh(C.f,.72),x+1,y+4,3,2);spR(q,(i+j)%3?'#c08a72':'#d8c07a',x-2,y-2,5,4);spR(q,'#e8dcae',x,y-1,1,2)}},
 // the nursery: soft stripes, and a frieze of stars and little horses under the ceiling
 nur(q,L,r1,C,x0){for(let i=Math.floor(x0/14)-1;i*14<x0+L;i++)spR(q,C.f,i*14-x0,0,6,r1);spR(q,'#8f7478',0,12,L,2);spR(q,'#b9a3a0',0,14,L,20);spR(q,'#8f7478',0,34,L,2);for(let i=Math.floor(x0/26)-1;i*26<x0+L;i++){const x=i*26-x0+13,c=['#7f6a8c','#6b7f96','#a0724e'][((i%3)+3)%3];if(i%2)for(const[a,b,w,h]of[[-1,16,3,16],[-6,21,13,4],[-4,27,3,4],[2,27,3,4]])spR(q,c,x+a,b,w,h);else for(const[a,b,w,h]of[[-6,20,11,6],[4,17,4,6],[-6,26,2,6],[3,26,2,6],[-9,20,3,3]])spR(q,c,x+a,b,w,h)}},
 // the ballroom: tall panels in gilt frames between flat pillars
 pan(q,L,r1,C,x0){const n=Math.max(1,Math.round(L/72)),st=L/n;for(let i=0;i<n;i++){const a=i*st+8,w=st-16;if(w<18)continue;spR(q,pcSh(C.p,.7),a,13,w,r1-19);spR(q,MNB[0],a+1,14,w-2,r1-21);spR(q,MNB[2],a+1,14,w-2,2);spR(q,pcSh(C.p,.72),a+3,17,w-6,r1-27);spR(q,C.f,a+4,19,w-8,r1-30);const m=a+w/2;for(let y=28;y<r1-18;y+=20){spR(q,pcSh(C.f,.86),m-1,y-6,2,12);spR(q,pcSh(C.f,.86),m-5,y-2,10,4);spR(q,pcSh(C.f,1.2),m-1,y-1,2,2)}}
  for(let i=0;i<=n;i++){const x=i*st;spR(q,pcSh(C.p,1.16),x-5,8,10,r1-8);spR(q,pcSh(C.p,.8),x+4,8,1,r1-8);spR(q,pcSh(C.p,.8),x-5,8,1,r1-8);spR(q,MNB[0],x-7,8,14,4);spR(q,MNB[2],x-7,8,14,1)}},
 plank(q,L,r1,C,x0){for(let i=Math.floor(x0/11);i*11<x0+L;i++){const x=i*11-x0;spR(q,pcSh(C.p,.86+mnHs(i,3)*.26),x,0,11,r1);spR(q,'rgba(24,16,10,.6)',x,0,1,r1);if(mnHs(i,5)<.4)spR(q,'rgba(40,26,14,.4)',x+4,20+mnHs(i,6)*60,3,4)}for(const y of[16,70])spR(q,pcSh(C.p,.74),0,y,L,5)}};
// age: water stains from above, torn paper with the plaster showing, cracks
function mnAge(q,L,r1,C,sd){const a=C.ag||0,n=Math.round(L/70*a*1.6+mnHs(sd,1)*a);for(let i=0;i<n;i++){const x=mnHs(i,sd,21)*L,t=mnHs(i,sd,22);if(t<.45){const h=20+mnHs(i,sd,23)*40,w=12+mnHs(i,sd,24)*22;for(let k=0;k<4;k++)spR(q,'rgba(26,18,14,.10)',x-w/2+k*w*.12,0,w*(1-k*.24),h*(1-k*.2));spR(q,'rgba(20,12,8,.22)',x-w*.3,h-2,w*.6,2)}
  else if(t<.8&&C.g!='stone'&&r1>30){const y=8+mnHs(i,sd,25)*(r1-26),w=8+mnHs(i,sd,26)*14;q.fillStyle='#a2988a';q.beginPath();q.moveTo(x,y);q.lineTo(x+w,y+3);q.lineTo(x+w*.8,y+16);q.lineTo(x+w*.3,y+21);q.lineTo(x-3,y+10);q.closePath();q.fill();spR(q,'rgba(60,50,40,.5)',x+2,y+7,w*.6,1);spR(q,'rgba(60,50,40,.5)',x+2,y+13,w*.5,1);spR(q,pcSh(C.p,1.3),x-3,y+10,w*.4,3)}
  else{q.strokeStyle='rgba(18,12,14,.45)';q.lineWidth=1;q.beginPath();let cx=x,cy=2;q.moveTo(cx,cy);for(let k=0;k<5;k++){cx+=(mnHs(k,sd+i,27)-.5)*12;cy+=6+mnHs(k,sd+i,28)*9;q.lineTo(cx,cy)}q.stroke()}}}
// ---------- a stretch of wall as seen from a room: L long, x0 where it starts on the map (patterns run on from piece to piece), win: a window's style, ln: over a doorway ----------
function mnInside(k,L,x0,win,ln,sh){const C=MNLOOK[k]||MNLOOK.gallery;return pvvMk(L,100,q=>{const sd=x0+k.length*31;
  if(C.g=='stone'){mnStone(q,L,0,100,C.p,x0);if(k=='ritual')for(let i=0;i<L/16;i++)spR(q,'rgba(10,6,8,.22)',mnHs(i,sd,31)*L,mnHs(i,sd,32)*70,10,22);mnAge(q,L,100,C,sd)}
  else{const dt=100-(C.dh||0);spR(q,C.p,0,0,L,100);(MNPAT[C.g]||MNPAT.plain)(q,L,C.dh?dt:100,C,x0);mnAge(q,L,C.dh?dt:100,C,sd);
   // the panelling, the tiles or the stone base below, and the rail on it
   if(C.w){const n=Math.max(1,Math.round(L/(k=='ballroom'?36:27))),st=L/n;mnGrain(q,0,dt,L,C.dh,C.w,sd,1);for(let i=0;i<n;i++)mnPanel(q,i*st+3,dt+7,st-6,C.dh-18,C.w);spR(q,pcSh(C.w,1.34),0,dt,L,2);spR(q,C.gd?MNB[0]:pcSh(C.w,1.1),0,dt+2,L,2);spR(q,pcSh(C.w,.5),0,dt+4,L,2);spR(q,pcSh(C.w,.8),0,91,L,9);spR(q,pcSh(C.w,1.2),0,90,L,2);spR(q,'rgba(8,4,6,.4)',0,98,L,2)}
   else if(C.tl){spR(q,C.tl,0,dt,L,C.dh);for(let r=0;dt+r*10<100;r++){for(let i=Math.floor(x0/10)-1;i*10<x0+L;i++){const x=i*10+(r%2)*5-x0,a=mnHs(i,r,41);if(a<.16)spR(q,pcSh(C.tl,.84),x,dt+r*10,10,10);else if(a>.95)spR(q,'#6a5f58',x,dt+r*10,10,10);spR(q,'rgba(60,64,64,.42)',x,dt+r*10,1,10)}spR(q,'rgba(60,64,64,.42)',0,dt+r*10,L,2)}spR(q,C.ln,0,dt-3,L,5);spR(q,pcSh(C.ln,1.4),0,dt-3,L,1);spR(q,pcSh(C.tl,.62),0,93,L,7)}
   else if(C.st){mnStone(q,L,dt,100,MNST,x0);spR(q,'#a9a5b2',0,dt-3,L,4)}
   else spR(q,pcSh(C.p,.6),0,93,L,7);
   if(C.ivy)mnIvy(q,L,sd,70,1.3);
   // the moulding under the ceiling
   if(C.w||C.tl){const m=C.tl?C.p:C.w;spR(q,pcSh(m,.62),0,0,L,9);spR(q,pcSh(m,1.14),0,0,L,4);if(C.gd)spR(q,MNB[0],0,5,L,2);spR(q,'rgba(6,4,8,.3)',0,9,L,3)}}
  if(win)mnWinIn(q,L,win,C,k,sd);
  // over a doorway: a wooden head with a keystone
  if(ln){const w=C.w||(C.g=='stone'?'#6d6978':'#5a3a22');spR(q,pcSh(w,.6),0,13,L,8);spR(q,pcSh(w,1.12),0,12,L,5);spR(q,pcSh(w,1.4),0,12,L,1);if(C.gd)spR(q,MNB[0],0,17,L,1);const m=L/2;spR(q,pcSh(w,.5),m-6,8,12,13);spR(q,pcSh(w,1.2),m-5,9,10,11);spR(q,pcSh(w,1.45),m-5,9,10,2)}
  if(sh<1){spR(q,'rgba(12,8,18,'+(1-sh).toFixed(3)+')',0,0,L,100)}})}
// the night outside, through a pane: cloud light, bare twigs
function mnNight(q,x,y,w,h,sd){const gr=q.createLinearGradient?q.createLinearGradient(0,y,0,y+h):null;if(gr&&gr.addColorStop){gr.addColorStop(0,'#3a4c80');gr.addColorStop(.6,'#5d74ae');gr.addColorStop(1,'#2c3a62');q.fillStyle=gr}else q.fillStyle='#46598e';q.fillRect(x,y,w,h);q.strokeStyle='#141a30';for(let i=0;i<4;i++){q.lineWidth=i?1:2;q.beginPath();let a=x+w*(.15+mnHs(i,sd,51)*.8),b=y+h;q.moveTo(a,b);for(let j=0;j<4;j++){a+=(mnHs(i*7+j,sd,52)-.5)*11;b-=h*(.16+mnHs(i*7+j,sd,53)*.1);q.lineTo(a,b)}q.stroke()}}
// a window from inside: panes from 28 to 82 high, a frame, a sill, curtains tied back (win: whole, _x broken, _b boarded)
const MNWIN={hw:12.5,h0:28,h1:82};
function mnWinIn(q,L,win,C,k,sd){const m=L/2,a=m-MNWIN.hw,w=MNWIN.hw*2,y=100-MNWIN.h1,h=MNWIN.h1-MNWIN.h0,T=k=='nursery'||k=='bath'||k=='conserv'?'#d2cabb':k=='ballroom'?'#d8c89e':'#4e3019',TL=pcSh(T,1.3);
 spR(q,'rgba(10,6,10,.45)',a-5,y-6,w+10,h+10);spR(q,T,a-4,y-5,w+8,h+8);spR(q,TL,a-4,y-5,w+8,2);spR(q,TL,a-4,y-5,1,h+8);q.save();q.beginPath();q.rect(a,y,w,h);q.clip();mnNight(q,a,y,w,h,sd);
 if(win=='window_x'){q.fillStyle='#0a0d1a';const N=10,R=[];for(let i=0;i<N;i++){const e=i/N*6.283,r=i%2?.62+mnHs(i,sd,61)*.2:1+mnHs(i,sd,62)*.25;R.push([m+Math.cos(e)*w*.44*r,y+h*.5+Math.sin(e)*h*.44*r])}q.beginPath();R.forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));q.closePath();q.fill();q.strokeStyle='rgba(214,230,255,.7)';q.lineWidth=1;q.stroke()}
 q.restore();if(win!='window_x'){spR(q,T,m-1,y,2,h);for(const f of[.3,.64])spR(q,T,a,y+h*f,w,2)}else{spR(q,T,m-1,y,2,h*.2);spR(q,T,a,y+h*.3,w*.22,2)}
 spR(q,TL,a-7,y+h+2,w+14,3);spR(q,pcSh(T,.6),a-7,y+h+5,w+14,2);
 if(win=='window_b')for(let i=0;i<4;i++){const e=(mnHs(i,sd,63)-.5)*8,yy=y+3+i*(h/3.7);q.fillStyle='rgba(8,4,6,.5)';q.beginPath();q.moveTo(a-7,yy-e+2);q.lineTo(a+w+7,yy+e+2);q.lineTo(a+w+7,yy+e+13);q.lineTo(a-7,yy-e+13);q.fill();q.fillStyle=['#86603a','#74502f','#93683f'][i%3];q.beginPath();q.moveTo(a-7,yy-e);q.lineTo(a+w+7,yy+e);q.lineTo(a+w+7,yy+e+10);q.lineTo(a-7,yy-e+10);q.fill();spR(q,'#d0ccc4',a-4,yy-e+4,2,2);spR(q,'#d0ccc4',a+w+2,yy+e+4,2,2)}
 else if(C.cu){const c=C.cu,rg=win=='window_x';spR(q,MNB[1],a-9,y-8,w+18,3);spR(q,MNB[0],a-9,y-8,w+18,1);for(const s of[-1,1]){const X=t=>s<0?a-8+t:a+w+8-t,yb=100-10,ym=y+h*.62;q.fillStyle=pcSh(c,.62);q.beginPath();q.moveTo(X(0),y-5);q.lineTo(X(12),y-5);q.lineTo(X(rg?10:7),y+h*.3);q.lineTo(X(4),ym);q.lineTo(X(7),yb-(rg?14:0));q.lineTo(X(0),yb);q.closePath();q.fill();
  for(let i=0;i<4;i++){q.strokeStyle=i%2?pcSh(c,1.24):c;q.lineWidth=1.6;q.beginPath();q.moveTo(X(1+i*2.8),y-5);q.quadraticCurveTo(X(1+i*1.6),y+h*.4,X(1+i),ym);q.lineTo(X(1+i*1.5),yb-3);q.stroke()}spR(q,MNB[0],Math.min(X(0),X(5)),ym-1,5,3)}
  // the pelmet
  for(let i=0;i<5;i++){q.fillStyle=pcSh(c,i%2?.9:1.1);q.beginPath();q.arc(a-6+(i+.5)*(w+12)/5,y-6,(w+12)/10+.6,0,Math.PI);q.fill()}}}
// ---------- the house's outside: cut stone on a plinth, a band under the eaves, corner stones, moss, ivy and rain streaks; windows in stone frames ----------
function mnOutside(L,x0,win,lit,ln,sh,o={}){return pvvMk(L,100,q=>{const sd=x0+17,c=o.c||MNST;mnStone(q,L,0,100,c,x0);
 // the plinth, the band, the corners
 spR(q,pcSh(c,.84),0,86,L,14);spR(q,pcSh(c,1.24),0,84,L,2);spR(q,'rgba(20,16,28,.5)',0,86,L,2);for(let i=Math.floor(x0/40);i*40<x0+L;i++)spR(q,'rgba(20,16,28,.5)',i*40-x0,88,1,12);
 if(!o.crypt){spR(q,pcSh(c,1.12),0,0,L,10);spR(q,pcSh(c,1.34),0,0,L,2);spR(q,'rgba(20,16,28,.55)',0,10,L,3);for(let i=Math.floor(x0/12);i*12<x0+L;i++)spR(q,pcSh(c,.7),i*12-x0+2,4,6,4)}
 for(const e of o.q||[])for(let r=0;r<6;r++){const w=r%2?9:14,x=e<0?0:L-w;spR(q,pcSh(c,1.26),x,13+r*12,w,11);spR(q,'rgba(20,16,28,.5)',x,23+r*12,w,1);spR(q,'rgba(20,16,28,.4)',e<0?w:x-1,13+r*12,1,11)}
 for(let i=0;i<L/22;i++){const x=mnHs(i,sd,71)*L;if(mnHs(i,sd,72)<.4)spR(q,'rgba(20,18,30,.16)',x,12,3,30+mnHs(i,sd,73)*40)}
 for(let i=0;i<L/7;i++){const k=mnHs(i,sd,74);if(k<.36)spR(q,'rgba(64,104,58,.42)',i*7,100-4-k*34,7,4+k*34)}
 if(o.iv&&!win&&!ln)mnIvy(q,L,sd,o.iv,1.6);
 if(win)mnWinOut(q,L,win,lit,c,sd);
 if(ln){spR(q,pcSh(c,1.18),0,12,L,9);spR(q,'rgba(20,16,28,.6)',0,20,L,2);for(let x=6;x<L-3;x+=9)spR(q,'rgba(20,16,28,.45)',x,12,1,8);spR(q,pcSh(c,1.4),L/2-6,8,12,14);spR(q,'rgba(20,16,28,.5)',L/2-6,21,12,1)}
 if(sh<1)spR(q,'rgba(12,8,22,'+(1-sh).toFixed(3)+')',0,0,L,100)})}
function mnWinOut(q,L,win,lit,c,sd){const m=L/2,a=m-MNWIN.hw,w=MNWIN.hw*2,y=100-MNWIN.h1,h=MNWIN.h1-MNWIN.h0,T='#3a3644',S=pcSh(c,1.3);
 // the stone frame: a flat arch with its keystone, jambs in long and short blocks, a sill on two brackets
 spR(q,'rgba(16,12,24,.55)',a-7,y-9,w+14,h+16);for(let i=0;i<5;i++)spR(q,i%2?S:pcSh(c,1.18),a-6+i*(w+12)/5,y-8,(w+12)/5-1,7);spR(q,pcSh(c,1.46),m-4,y-11,8,11);for(let r=0;r*9<h;r++){const e=r%2?6:4;spR(q,r%2?S:pcSh(c,1.16),a-e,y+r*9,e,8);spR(q,r%2?S:pcSh(c,1.16),a+w,y+r*9,e,8)}
 spR(q,S,a-8,y+h+1,w+16,4);spR(q,pcSh(c,.66),a-8,y+h+5,w+16,2);spR(q,pcSh(c,.9),a-5,y+h+7,4,6);spR(q,pcSh(c,.9),a+w+1,y+h+7,4,6);
 q.save();q.beginPath();q.rect(a,y,w,h);q.clip();if(lit){spR(q,'#e79a44',a,y,w,h);spR(q,'#ffce80',a+4,y+h*.3,w-8,h*.5);spR(q,'#8a4a2a',a,y,4,h);spR(q,'#8a4a2a',a+w-4,y,4,h);spR(q,'#a85c32',a+4,y,2,h);spR(q,'#a85c32',a+w-6,y,2,h)}else{spR(q,'#171c30',a,y,w,h);q.fillStyle='rgba(150,176,230,.20)';q.beginPath();q.moveTo(a,y+h*.1);q.lineTo(a+w*.7,y);q.lineTo(a+w*.25,y+h);q.lineTo(a,y+h);q.fill();spR(q,'#2a2438',a,y,4,h*.9);spR(q,'#2a2438',a+w-4,y,4,h*.9)}
 if(win=='window_x'){q.fillStyle=lit?'#4a2a20':'#07080f';const N=10,R=[];for(let i=0;i<N;i++){const e=i/N*6.283,r=i%2?.62+mnHs(i,sd,61)*.2:1+mnHs(i,sd,62)*.25;R.push([m+Math.cos(e)*w*.44*r,y+h*.5+Math.sin(e)*h*.44*r])}q.beginPath();R.forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));q.closePath();q.fill();q.strokeStyle='rgba(214,230,255,.6)';q.lineWidth=1;q.stroke()}
 q.restore();if(win!='window_x'){spR(q,T,m-1,y,2,h);for(const f of[.3,.64])spR(q,T,a,y+h*f,w,2)}spR(q,T,a,y,1,h);spR(q,T,a+w-1,y,1,h);spR(q,T,a,y,w,2);
 if(win=='window_b')for(let i=0;i<4;i++){const e=(mnHs(i,sd,63)-.5)*8,yy=y+3+i*(h/3.7);q.fillStyle='rgba(8,4,6,.5)';q.beginPath();q.moveTo(a-7,yy-e+2);q.lineTo(a+w+7,yy+e+2);q.lineTo(a+w+7,yy+e+13);q.lineTo(a-7,yy-e+13);q.fill();q.fillStyle=['#7a5838','#684628','#86603a'][i%3];q.beginPath();q.moveTo(a-7,yy-e);q.lineTo(a+w+7,yy+e);q.lineTo(a+w+7,yy+e+10);q.lineTo(a-7,yy-e+10);q.fill();spR(q,'#c8c4bc',a-4,yy-e+4,2,2);spR(q,'#c8c4bc',a+w+2,yy+e+4,2,2)}}
// the crypt inside: stone with burial niches, a coffin's end or a skull in each, names under them
function mnCrypt(L,x0,win,ln,sh){return pvvMk(L,100,q=>{mnStone(q,L,0,100,MNLOOK.crypt.p,x0,{ln:'rgba(16,14,22,.62)'});const n=Math.floor(L/42);if(!ln&&n)for(let r=0;r<2;r++)for(let i=0;i<n;i++){const x=(i+.5)*L/n-16,y=16+r*40;spR(q,'#a09cac',x-3,y-3,38,31);spR(q,'#55525f',x-3,y+26,38,3);spR(q,'#0c0a12',x,y,32,25);const k=mnHs(x0+i,r,81);if(k<.4){spR(q,'#4c3522',x+7,y+8,18,17);spR(q,'#6a4a30',x+9,y+10,14,13);spR(q,'#c8a040',x+15,y+12,2,9);spR(q,'#c8a040',x+13,y+14,6,2)}else if(k<.75){spR(q,'#d6d0bf',x+11,y+12,10,9);spR(q,'#d6d0bf',x+13,y+20,6,4);spR(q,'#14101a',x+13,y+15,3,3);spR(q,'#14101a',x+17,y+15,3,3)}else{spR(q,'#8a8492',x+2,y+2,28,21);for(const h of[7,12,16])spR(q,'#4c4856',x+7,y+h,18,1)}spR(q,'#c0bccb',x+6,y+28,20,4)}
 for(let i=0;i<L/14;i++)if(mnHs(i,x0,82)<.4)spR(q,'rgba(60,96,60,.4)',i*14,100-6-mnHs(i,x0,83)*22,14,30);
 if(ln){spR(q,'#97939f',0,12,L,9);spR(q,'#2c2935',0,20,L,2)}if(sh<1)spR(q,'rgba(12,8,22,'+(1-sh).toFixed(3)+')',0,0,L,100)})}
// the end of a wall: a wooden casing at a doorway, cut stone, or torn-open masonry where the wall is smashed (bk)
function mnEnd(L,wood,bk,sh){return mnTx('end|'+Math.round(L)+wood+(bk?1:0)+sh.toFixed(2),L,100,q=>{if(bk){spR(q,'#5e5a66',0,0,L,100);for(let i=0;i<34;i++)spR(q,['#8a8693','#6f6b78','#a29eab','#4a4652'][i%4],mnHs(i,3)*L-2,mnHs(i,4)*98,4+mnHs(i,5)*4,3+mnHs(i,6)*5)}
 else if(wood){spR(q,wood,0,0,L,100);spR(q,pcSh(wood,1.4),0,0,1,100);spR(q,pcSh(wood,.55),L-1,0,1,100);spR(q,pcSh(wood,.7),0,0,L,16);spR(q,pcSh(wood,1.2),0,16,L,3);spR(q,pcSh(wood,.6),0,88,L,12)}else{spR(q,MNST,0,0,L,100);for(let r=0;r<9;r++)spR(q,'rgba(20,16,28,.5)',0,r*12+3,L,2);spR(q,pcSh(MNST,1.2),0,0,1,100)}
 if(sh<1)spR(q,'rgba(12,8,18,'+(1-sh).toFixed(3)+')',0,0,L,100)})}
// ---------- laying a picture on a wall ----------
// tx: L px along the wall × 100 rows for its height, on the face s from u0 to u1 (0..1 of it), from height t0 to t1. In bands of whole screen pixels (rows, or columns on a wall that runs
// north-south), so nothing doubles or gapes between two of them, also when the wall is see-through
function mnTexFace(g,tx,s,u0,u1,t0,t1,pr,n=4){const hz=Math.abs(s.bx-s.ax)>=Math.abs(s.by-s.ay),X=u=>s.ax+(s.bx-s.ax)*u,Y=u=>s.ay+(s.by-s.ay)*u,k=hz?1:0,j=hz?0:1,um=(u0+u1)/2,B0=hz?Y(um):X(um),E=[hz?X(u0):Y(u0),hz?X(u1):Y(u1)],
 q0=pr(X(um),Y(um),t1),q1=pr(X(um)+100,Y(um)+100,t1),S1=(q1[0]-q0[0])/100;if(!(S1>1.0001))return;const Cb=(q0[k]-B0*S1)/(1-S1),Ca=(q0[j]-(hz?X(um):Y(um))*S1)/(1-S1),Zz=t1/(1-1/S1),sc=h=>1/(1-h/Zz),pos=h=>Cb+(B0-Cb)*sc(h),hOf=p=>Zz*(1-(B0-Cb)/(p-Cb)),al=(e,h)=>Ca+(e-Ca)*sc(h);
 const P0=Math.round(pos(t0)),P1=Math.round(pos(t1)),d=P1<P0?-1:1,tw=tx.width,Em=(E[0]+E[1])/2;if(P0==P1)return;const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 for(let p=P0;p!=P1;){let e=p+d*n;if((P1-e)*d<0)e=P1;const ha=p==P0?t0:cl(hOf(p),t0,t1),hb=e==P1?t1:cl(hOf(e),t0,t1),va=100-ha,vb=100-hb,hm=(ha+hb)/2;if(va-vb>.02){const a0=al(E[0],hm),a1=al(E[1],hm),ux=(a1-a0)/tw,sh=(al(Em,ha)-al(Em,hb))/(va-vb),sv=(p-e)/(va-vb),vm=(va+vb)/2;g.save();
   // u runs along the wall (x, or y on a north-south wall), v down the picture
   if(hz)g.transform(ux,0,sh,sv,a0-sh*vm,e-sv*vb);else g.transform(0,ux,sv,sh,e-sv*vb,a0-sh*vm);g.drawImage(tx,0,vb,tw,va-vb,0,vb,tw,va-vb);g.restore()}p=e}
 g.imageSmoothingEnabled=sm}
// ---------- which picture goes where ----------
// the smashed holes (from the map's wallbreak pieces): a wall's end within 40 px of one is torn masonry
const mnHoleAt=(x,y)=>(typeof CMOB!='undefined'&&CMOB||[]).some(o=>o.k=='wallbreak'&&Math.abs(o.x-x)<12&&Math.abs(o.y-48-y)<40);
// is there light behind a window? The map's lamps that reach the floor just inside it
function mnLitAt(x,y){const L=HS.LT&&HS.LT.L;if(!L)return 0;let k=0;for(const s of L){const d=Math.hypot(s.x-x,s.y-y),r=s.r*1.25;if(d>=r||s.c=='#5a6c9c'||s.c=='#6a7cac')continue;if(s.vis&&s.vis.length&&!mnInPoly(s.vis,x+(s.x-x)/(d||1)*Math.max(0,d-s.r*.98),y+(s.y-y)/(d||1)*Math.max(0,d-s.r*.98)))continue;k+=(1-d/r)*(s.ri!=null?s.ri:s.i)}return k}
function mnInPoly(V,x,y){let c=0;for(let i=0,j=V.length-2;i<V.length;j=i,i+=2){const a=V[i],b=V[i+1],e=V[j],f=V[j+1];if((b>y)!=(f>y)&&x<(e-a)*(y-b)/(f-b)+a)c^=1}return c}
// the pictures of one face, made when it is first seen: [{u0, u1, tx, k: the room's look or 'out', pane: 1 for a window}]
function mnSegs(w,s){if(s._mn)return s._mn;const R=[],hz=Math.abs(s.bx-s.ax)>=Math.abs(s.by-s.ay),lo=hz?s.ax:s.ay,hi=hz?s.bx:s.by,L=hi-lo,sh=Math.min(1,pvLit(s.nx,s.ny)+.02),win=/^window/.test(w.s)?w.s:null,ln=!!w.walk,X=t=>(hz?t:s.ax)+s.nx*9,Y=t=>(hz?s.ay:t)+s.ny*9,thin=w.x1-w.x0<8||w.y1-w.y0<8;
 if(L<=14&&!ln&&!win){const mx=(s.ax+s.bx)/2,my=(s.ay+s.by)/2,k=mnRoomAt(mx+s.nx*9,my+s.ny*9),C=MNLOOK[k];return s._mn=[{u0:0,u1:1,tx:mnEnd(L,thin?(C&&C.w)||'#54341e':null,mnHoleAt(mx,my),sh),k}]}
 if(L<=14)return s._mn=[{u0:0,u1:1,tx:mnEnd(L,thin?'#54341e':null,0,sh),k:'end'}];
 // where the room beyond changes along the wall
 const C=[lo,hi];for(const r of MNROOM)for(const e of hz?[r[1]-3,r[3]+3]:[r[2]-3,r[4]+3])if(e>lo+4&&e<hi-4&&!C.includes(e))C.push(e);C.sort((a,b)=>a-b);
 for(let i=0;i+1<C.length;i++){const a=C[i],b=C[i+1],m=(a+b)/2,k=mnRoomAt(X(m),Y(m)),p=R[R.length-1];if(p&&p.k==k){p.b=b;continue}R.push({a,b,k})}
 for(const e of R){e.u0=(e.a-lo)/L;e.u1=(e.b-lo)/L;const l=Math.max(2,Math.round(e.b-e.a)),x0=Math.round(e.a);
  if(e.k=='out'){const ins=win?mnLitAt((s.ax+s.bx)/2-s.nx*44,(s.ay+s.by)/2-s.ny*44):0,cr=w.y1<260&&w.x0>1400&&w.x1<1800,qn=[];if(!cr)for(const[c,d]of[[lo,-1],[hi,1]])if(e[d<0?'a':'b']==c&&(hz?[475,2085,2645].some(v=>Math.abs(v-c)<7):[355,1565,675,1405].some(v=>Math.abs(v-c)<7)))qn.push(d);
   e.lit=ins>.16?Math.min(1,.45+ins):0;e.tx=mnOutside(l,x0,win,e.lit>0,ln,sh,{q:qn,crypt:cr,c:cr?'#7d7a88':null,iv:mnHs(x0,s.nx*3+s.ny,91)<.5?40+mnHs(x0,9,92)*50:0})}
  else e.tx=e.k=='crypt'?mnCrypt(l,x0,win,ln,sh):mnInside(e.k,l,x0,win,ln,sh);if(win)e.pane=1}
 return s._mn=R}
function mnWall(g,s,t0,t1,L,pr,Q,w){for(const e of mnSegs(w,s))mnTexFace(g,e.tx,s,e.u0,e.u1,t0,t1,pr);
 // a rounded head to the open doorways inside (style door: the gallery's, the way behind the shelves)
 if(w.arch&&Math.abs(s.bx-s.ax)+Math.abs(s.by-s.ay)>20){const P=(u,t)=>pr(s.ax+(s.bx-s.ax)*u,s.ay+(s.by-s.ay)*u,t),C=pvSh('#5e3a22',Math.min(1,L)),D=pvSh('#8a5c38',Math.min(1,L));for(const d of[0,1]){const N=7,A=[];for(let i=0;i<=N;i++){const a=i/N*Math.PI/2;A.push([.5-Math.cos(a)*.5,60+Math.sin(a)*20])}g.fillStyle=C;g.beginPath();const o=P(d,80.5);g.moveTo(o[0],o[1]);for(const p of A){const q=P(d?1-p[0]:p[0],p[1]);g.lineTo(q[0],q[1])}g.closePath();g.fill();g.strokeStyle=D;g.lineWidth=1.6;g.beginPath();A.forEach((p,i)=>{const q=P(d?1-p[0]:p[0],p[1]);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.stroke()}}}
PVWMAT[MNID]=(w,s)=>PVLOW[w.s]?null:mnWall;mnWall.over=()=>{};
PVWPM[MNID]={cap:{stone:'#9d99a8',window:'#9d99a8',window_x:'#9d99a8',window_b:'#9d99a8',door:'#9d99a8',sdoor:'#9d99a8',sdoor2:'#9d99a8',manor:'#4e3c30',mnd:'#4e3c30',mnbar:'#4e3c30',glass:'#c9c4b4'}};
PVWNEAR.add(MNID);   // the walls between the player and the camera go see-through by how near they are, as in the Market
// ---------- the boarded doors (wall style barricade): the oak door shut in its frame, planks nailed across, hands in blood ----------
function mnBoarded(L,sd,sh){return mnTx('bar|'+L+'|'+sd+'|'+sh.toFixed(2),L,100,q=>{const C=MNLOOK[sd%2?'conserv':'locked'];spR(q,sd%2?C.p:C.p,0,0,L,100);spR(q,pcSh('#54341e',.62),0,0,L,9);spR(q,pcSh('#54341e',1.14),0,0,L,4);
 spR(q,'#54341e',0,14,L,86);spR(q,'#7a5230',0,14,L,2);spR(q,'#241409',4,20,L-8,80);mnGrain(q,6,21,L-12,79,'#5e3a20',3);const w=(L-18)/2;for(const x of[8,L/2+1])for(const[y,h]of[[26,22],[52,14],[70,26]])mnPanel(q,x,y,w,h,'#5e3a20');spR(q,MNB[0],L-13,60,4,5);spR(q,MNB[2],L-13,60,2,2);
 [[22,-5,'#8a6238'],[42,6,'#765231'],[61,-4,'#93693d'],[80,3,'#7e5834']].forEach(([y,e,c],i)=>{q.fillStyle='rgba(8,4,4,.55)';q.beginPath();q.moveTo(-1,y-e+3);q.lineTo(L+1,y+e+3);q.lineTo(L+1,y+e+15);q.lineTo(-1,y-e+15);q.fill();q.fillStyle=c;q.beginPath();q.moveTo(-1,y-e);q.lineTo(L+1,y+e);q.lineTo(L+1,y+e+12);q.lineTo(-1,y-e+12);q.fill();q.strokeStyle='rgba(30,16,8,.45)';q.lineWidth=1;for(const k of[4,8]){q.beginPath();q.moveTo(0,y-e+k);q.lineTo(L,y+e+k);q.stroke()}for(const x of[3,L-6])spR(q,'#d2cec6',x,y+(x<9?-e:e)+4,3,3)});
 for(const[x,y]of[[L*.36,56],[L*.66,38]]){spR(q,'rgba(122,14,18,.85)',x-3,y,7,7);for(let i=0;i<4;i++)spR(q,'rgba(122,14,18,.85)',x-4+i*2.4,y-6-(i%3)*2,1.6,7);spR(q,'rgba(122,14,18,.6)',x-1,y+7,2,13)}
 if(sh<1)spR(q,'rgba(12,8,18,'+(1-sh).toFixed(3)+')',0,0,L,100)})}
PVWPM[MNID].mnbar=(g,s,H,L,pr,Q,ln,w)=>{const l=Math.round(Math.abs(s.bx-s.ax)+Math.abs(s.by-s.ay));mnTexFace(g,l<14?mnEnd(l,'#54341e',0,Math.min(1,L)):mnBoarded(l,Math.abs(s.nx)>.5&&s.nx<0?1:0,Math.min(1,L)),s,0,1,0,H,pr)};
// ---------- the conservatory's glass front: a stone foot, white iron arches with small panes, some of them gone; you see through it ----------
const mnGlassTx=(L,out)=>mnTx('gl|'+L+out,L,100,q=>{q.clearRect(0,0,L,100);const n=Math.max(1,Math.round(L/47)),st=L/n,F='#d3cdbd',D='#8d8879';mnStone(q,L,86,100,out?MNST:'#9d99a8',0);spR(q,F,0,83,L,4);spR(q,F,0,0,L,7);spR(q,D,0,7,L,2);spR(q,'#f0ebdc',0,0,L,2);
 for(let i=0;i<n;i++){const a=i*st+3,w=st-6,cols=3,rows=5,top=16;for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const k=mnHs(i*5+c,r,33),x=a+c*w/cols,y=top+r*(83-top)/rows,pw=w/cols,ph=(83-top)/rows;if(k<.2){q.strokeStyle='rgba(214,234,248,.75)';q.lineWidth=1;q.beginPath();q.moveTo(x+1,y+ph*.3);q.lineTo(x+pw*.4,y+ph*.55);q.lineTo(x+pw*.3,y+ph-1);q.moveTo(x+pw-1,y+ph*.2);q.lineTo(x+pw*.6,y+2);q.stroke();continue}spR(q,k>.7?'rgba(120,160,150,.34)':'rgba(120,150,176,.26)',x,y,pw,ph);spR(q,'rgba(225,240,250,.3)',x+2,y+2,2,ph*.5)}
  for(let c=1;c<cols;c++)spR(q,F,a+c*w/cols-1,top-6,1.6,89-top);for(let r=1;r<rows;r++)spR(q,F,a,top+r*(83-top)/rows-1,w,2);q.strokeStyle=F;q.lineWidth=2.4;q.beginPath();q.arc(a+w/2,top+w/2-7,w/2,Math.PI,0);q.stroke();q.fillStyle=F;for(const d of[0,1]){q.beginPath();q.moveTo(d?a+w:a,7);q.lineTo(d?a+w:a,top+w/2-7);q.arc(a+w/2,top+w/2-7,w/2,d?0:Math.PI,d?-.9:Math.PI+.9,!!d);q.closePath();q.globalAlpha=.5;q.fill();q.globalAlpha=1}}
 for(let i=0;i<=n;i++){const x=Math.min(L-3,Math.max(0,i*st-3));spR(q,F,x,5,6,80);spR(q,D,x+5,5,1,80);spR(q,'#f0ebdc',x,5,1,80)}mnIvy(q,L*.3,5,60,1.4)});
PVWPM[MNID].glass=(g,s,H,L,pr)=>{const l=Math.round(Math.abs(s.bx-s.ax)+Math.abs(s.by-s.ay));if(l>14)mnTexFace(g,mnGlassTx(l,s.out?1:0),s,0,1,0,H,pr);else mnTexFace(g,mnEnd(l,null,0,Math.min(1,L)),s,0,1,0,H,pr)};

// ================= the roofs =================
// A look of the Roof feature: mansard (a steep lower slope in patterned slate with dormer windows, a cornice, iron cresting, a low upper roof, chimneys from the map's chimney boxes) and
// gable (the crypt's stone roof with its pediment). Both lift as every roof does (pvFade).
const MNRF={in:36,ov:8,h0:100,h1:168,up:.08};
for(const q of[['mansard','Mansard (slate, dormer windows; the Mansion)'],['gable','Stone gable with a pediment (a crypt)']]){const L=CMFEI.roof.opts.find(o=>o[0]=='v')[2];if(!L.some(e=>e[0]==q[0]))L.push(q)}
// slates: a tile 240 long, from the eave up; k: the light on that side; f: 1 the lower slope's fish scales in two colours, 0 the plain upper roof
const mnSlate=(len,k,f)=>mnTx('sl|'+len+'|'+k+'|'+f,240,len,q=>{const C=pcSh('#474b59',k),B=pcSh('#6a6f80',k),D=pcSh('#2a2c37',k),V=pcSh('#5b5068',k),rh=f?8:10,sw=f?10:15;spR(q,C,0,0,240,len);for(let r=0;r*rh<len;r++){const y=len-(r+1)*rh,band=f&&(r==3||r==4||r==7);for(let i=-1;i*sw<240;i++){const x=i*sw+(r%2)*sw/2,h=mnHs(((i%24)+24)%24,r,f+5),di=f&&(r==5||r==6)&&((i%4)+4)%4==(r-5),c=band||di?B:h<.16?pcSh(C,.8):h>.86?pcSh(C,1.12):h>.8&&!f?V:C;spR(q,D,x,y,sw,rh);
   if(f){q.fillStyle=c;q.beginPath();q.moveTo(x+.8,y);q.lineTo(x+sw-.8,y);q.lineTo(x+sw-.8,y+rh*.5);q.quadraticCurveTo(x+sw/2,y+rh*1.35,x+.8,y+rh*.5);q.closePath();q.fill();spR(q,pcSh(c,1.18),x+2,y+1,sw-5,1)}else{spR(q,c,x+1,y,sw-1,rh-2);spR(q,pcSh(c,1.16),x+1,y,sw-1,1)}}}
  if(!f)for(let i=0;i<7;i++)spR(q,'rgba(84,110,66,.4)',mnHs(i,8)*230,mnHs(i,9)*len,14,5)});
const mnRot=(t,d)=>mnTx('rot|'+t._k+d,t.height,240,q=>{q.save();if(d<0){q.translate(t.height,0);q.rotate(Math.PI/2)}else{q.translate(0,240);q.rotate(-Math.PI/2)}q.drawImage(t,0,0);q.restore()});
// one slope: its eave from E0 to E1 at height ha, its top edge T0..T1 at hb (all [x, y] on the ground); in bands of whole pixels
function mnSlope(g,E0,E1,T0,T1,ha,hb,k,f,c,Z,n=4){const hz=Math.abs(E1[0]-E0[0])>Math.abs(E1[1]-E0[1]),j=hz?1:0,i=hz?0:1,b0=E0[j],b1=T0[j],cj=hz?c.y:c.x,ci=hz?c.x:c.y,run=Math.abs(b1-b0),len=Math.max(4,Math.round(Math.hypot(run,hb-ha))),nx=b1>b0?-1:1;
 // seen at all? (its normal points out and up)
 const nn=(hb-ha)/len,nz=run/len;if((cj-b0)*nx*nn+(Z-ha)*nz<=0)return;
 const S=h=>1/(1-h/Z),pj=(b,h)=>cj+(b-cj)*S(h),pi=(a,h)=>ci+(a-ci)*S(h),P0=Math.round(pj(b0,ha)),P1=Math.round(pj(b1,hb)),d=P1<P0?-1:1,fo=p=>((p-cj)*(1-ha/Z)-(b0-cj))/((b1-b0)+(p-cj)*(hb-ha)/Z),ln=f?len:240,t0=mnSlate(ln,k,f);t0._k='sl|'+ln+'|'+k+'|'+f;const tx=hz?t0:mnRot(t0,nx);if(P0==P1)return;
 const q=(e,h)=>{const s=S(h);return[c.x+(e[0]-c.x)*s,c.y+(e[1]-c.y)*s]},Q=[q(E0,ha),q(E1,ha),q(T1,hb),q(T0,hb)];g.save();g.beginPath();Q.forEach((p,z)=>z?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.clip();
 const v0=hz?cam.y:cam.x,v1=v0+(hz?H:W),u0=hz?cam.x:cam.y,u1=u0+(hz?W:H);
 for(let p=P0;p!=P1;){let e=p+d*n;if((P1-e)*d<0)e=P1;const lo=Math.min(p,e),hi=Math.max(p,e);if(hi>v0&&lo<v1){const fa=cl(fo(p),0,1),fb=cl(fo(e),0,1),hm=ha+(hb-ha)*(fa+fb)/2,s=S(hm);
   // rows from the eave: va (nearer the eave), vb
   let va=len*fa,vb=len*fb;if(!f){const o=Math.floor(va/240)*240;va-=o;vb=Math.min(240,vb-o)}const dv=vb-va;if(dv>.02)for(let k_=Math.floor((ci+(u0-ci)/s)/240);;k_++){const a=pi(k_*240,hm);if(a>u1)break;const w=240*s;if(hz)g.drawImage(tx,0,ln-vb,240,dv,a,lo,w+.7,hi-lo);else g.drawImage(tx,nx<0?va:ln-vb,0,dv,240,lo,a,hi-lo,w+.7)}}p=e}
 g.restore()}
// the slate roofs of a building, given its walls' outer edges
function mnMansard(r){const{x0,y0,x1,y1}=r.F,o=MNRF.ov,In=Math.min(MNRF.in,(Math.min(x1-x0,y1-y0))*.2),h0=MNRF.h0,h1=MNRF.h1,half=Math.min(x1-x0,y1-y0)/2-In,h2=h1+6+half*MNRF.up,hz=x1-x0>=y1-y0,rg=hz?[[x0+In+half,(y0+y1)/2],[x1-In-half,(y0+y1)/2]]:[[(x0+x1)/2,y0+In+half],[(x0+x1)/2,y1-In-half]];
 const A=[x0-o,y0-o],B=[x1+o,y0-o],C=[x1+o,y1+o],D=[x0-o,y1+o],a=[x0+In,y0+In],b=[x1-In,y0+In],c=[x1-In,y1-In],d=[x0+In,y1-In],R=rg[0],Q=rg[1],hk=h1+5;
 // [eave from, to, top from, to, heights, light, fish scales]
 return{lo:[[A,B,a,b,h0,h1,.86,1],[A,D,a,d,h0,h1,1.06,1],[B,C,b,c,h0,h1,.76,1],[D,C,d,c,h0,h1,.98,1]],up:hz?[[a,b,R,Q,hk,h2,.8,0],[a,d,R,R,hk,h2,.98,0],[b,c,Q,Q,hk,h2,.72,0],[d,c,R,Q,hk,h2,.9,0]]:[[a,b,R,R,hk,h2,.8,0],[a,d,R,Q,hk,h2,.98,0],[b,c,R,Q,hk,h2,.72,0],[d,c,Q,Q,hk,h2,.9,0]],
  In,h1,hk,h2,rg,k:[a,b,c,d],e:[A,B,C,D]}}
// a dormer window on a slope: its front, two cheeks, a small gabled roof. (x, y) the middle of its foot at the wall's line, nx, ny the way it looks; lit: a light in it, girl: someone at the window
function mnDormer(x,y,nx,ny,lit,girl){const w=15,F=[],tx=mnTx('dm|'+(lit?1:0)+(girl?1:0),30,38,q=>{spR(q,'#8f8b98',0,0,30,38);spR(q,'#b3afbc',0,0,30,3);spR(q,'#b3afbc',0,0,2,38);spR(q,'#605c6a',28,0,2,38);spR(q,'#3a3644',5,6,20,28);const c=lit?'#eaa04a':'#171c30';spR(q,c,7,8,16,24);if(lit){spR(q,'#ffd890',10,12,10,14);spR(q,'#8a4a2a',7,8,3,24);spR(q,'#8a4a2a',20,8,3,24)}else spR(q,'rgba(150,176,230,.25)',8,9,5,18);
   if(girl){spR(q,'#1c1220',12,17,7,15);spR(q,'#1c1220',13,11,5,6);spR(q,'#1c1220',12,12,1,9);spR(q,'#1c1220',18,12,1,9)}spR(q,'#3a3644',14,8,2,24);spR(q,'#3a3644',7,19,16,2);spR(q,'#b3afbc',3,34,24,4)});
 const P=(u,t,h)=>[x+(nx?0:u)-nx*t,y+(ny?0:u)-ny*t,h],sg=ny>0||nx<0?1:-1,rl='#565b6c',rd='#3a3e4c',t0=1,h0=110,h1=148,hp=160,b1=20,b2=27;
 F.push({P:[P(-w,t0,h0),P(w,t0,h0),P(w,t0,h1),P(-w,t0,h1)],n:[nx,ny,0],col:'#8f8b98',tex:tx,O:P(-w*sg,t0,h1),Ua:[(nx?0:1)*sg,(ny?0:1)*sg,0],Va:[0,0,-1]},{P:[P(-w-2,t0-1,h1),P(w+2,t0-1,h1),P(0,t0-1,hp)],n:[nx,ny,0],col:'#a5a1ae'},{P:[P(-3,t0-1.2,h1+3),P(3,t0-1.2,h1+3),P(0,t0-1.2,h1+8)],n:[nx,ny,0],col:'#3a3644'});
 for(const d of[-1,1])F.push({P:[P(d*w,t0,h0),P(d*w,t0,h1),P(d*w,b1,h1)],n:nx?[0,d,0]:[d,0,0],col:'#6c687a'},{P:[P(d*(w+3),t0-3,h1-2),P(0,t0-3,hp+1),P(0,b2,hp+1),P(d*(w+3),b1,h1-2)],n:nx?[0,d*.62,.78]:[d*.62,0,.78],col:d*(nx?1:1)>0?rd:rl});return F}
// how high the roof is over a point of its plan
function mnRoofH(m,F,x,y){const i=Math.min(x-F.x0,F.x1-x,y-F.y0,F.y1-y);return i<m.In?MNRF.h0+(i+MNRF.ov)/(m.In+MNRF.ov)*(m.h1-MNRF.h0):m.hk+Math.min(m.h2-m.hk,(i-m.In)*(m.h2-m.hk)/((Math.min(F.x1-F.x0,F.y1-F.y0)/2)-m.In))}
// a chimney stack: brick with a stone cap, its pots
function mnStack(x0,y0,x1,y1,hb,ht){const Br='#7c4a3c',F=[],face=(ax,ay,bx,by,n,k)=>{const L=Math.abs(bx-ax)+Math.abs(by-ay),t=mnTx('ch|'+Math.round(L)+'|'+Math.round(ht-hb),L,ht-hb,(q,w,h)=>{spR(q,Br,0,0,w,h);for(let r=0;r*5<h;r++){spR(q,'rgba(30,14,12,.45)',0,r*5,w,1);for(let i=-1;i*9<w;i++){const u=i*9+(r%2)*4.5;spR(q,'rgba(30,14,12,.4)',u,r*5,1,5);if(mnHs(i,r,7)<.2)spR(q,'rgba(20,10,10,.22)',u,r*5,9,5)}}spR(q,'#5c3428',0,h*.62,w,4);spR(q,'#96604e',0,h*.62-2,w,2);spR(q,'rgba(10,8,12,.35)',0,0,w,8)});F.push({P:[[ax,ay,hb],[bx,by,hb],[bx,by,ht],[ax,ay,ht]],n,col:Br,tex:t,O:[ax,ay,ht],Ua:[(bx-ax)/t.width,(by-ay)/t.width,0],Va:[0,0,-1]})};
 face(x0,y1,x1,y1,[0,1,0]);face(x0,y0,x1,y0,[0,-1,0]);face(x0,y0,x0,y1,[-1,0,0]);face(x1,y0,x1,y1,[1,0,0]);const bx=(a,b,e,f,h0,h1,top,sd)=>{F.push({P:[[a,b,h1],[e,b,h1],[e,f,h1],[a,f,h1]],n:[0,0,1],col:top});for(const[p,q,n]of[[[a,f],[e,f],[0,1,0]],[[a,b],[a,f],[-1,0,0]],[[e,b],[e,f],[1,0,0]]])F.push({P:[[...p,h0],[...q,h0],[...q,h1],[...p,h1]],n,col:sd})};
 const G=[],lz=x1-x0>=y1-y0,n=2;return{F,cap(){const K=[];const S=F.length;bx(x0-3,y0-3,x1+3,y1+3,ht,ht+5,'#a6a2ae','#7c7886');K.push(...F.splice(S));const T=F.length;for(let i=0;i<n;i++){const cx=lz?x0+(x1-x0)*(i+.5)/n:(x0+x1)/2,cy=lz?(y0+y1)/2:y0+(y1-y0)*(i+.5)/n;bx(cx-4,cy-4,cx+4,cy+4,ht+5,ht+15,'#1a1218','#a45a40')}K.push(...F.splice(T));return K}}}
const MNOFF={cv:null};
function mnRoofDraw(g,r,c,Z,sc,pr){
 // while it lifts it is painted whole on a sheet of its own first, or its parts would show through each other
 if(r.a<.999&&typeof document!='undefined'){const o=MNOFF.cv||(MNOFF.cv=document.createElement('canvas')),rx=Math.round(cam.x),ry=Math.round(cam.y);if(o.width!==W||o.height!==H){o.width=W;o.height=H}const q=o.getContext('2d');if(q&&q.setTransform){q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.clearRect(0,0,W,H);q.setTransform(1,0,0,1,-rx,-ry);q.imageSmoothingEnabled=false;r.mk(q,r,c,Z,pr);g.globalAlpha=r.a;g.drawImage(o,rx,ry);return}}
 const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;r.mk(g,r,c,Z,pr);g.imageSmoothingEnabled=sm}
// the band under the eaves: a stone moulding with teeth; s a face as of a wall
const mnCornice=L=>mnTx('co|'+L,L,100,q=>{q.clearRect(0,0,L,100);spR(q,'#a7a3b0',0,0,L,10);spR(q,'#c6c2ce',0,0,L,2);spR(q,'#5e5a68',0,8,L,2);for(let x=3;x<L-4;x+=9)spR(q,'#6e6a78',x,4,4,4)});
function mnHouseRoof(g,r,c,Z,pr){const m=r.m,F=r.F,o=MNRF.ov,D=pvvPainter(g,c,Z,pr);
 for(const s of[{ax:F.x0-o,ay:F.y0-o,bx:F.x0-o,by:F.y1+o,v:c.x<F.x0-o},{ax:F.x1+o,ay:F.y0-o,bx:F.x1+o,by:F.y1+o,v:c.x>F.x1+o},{ax:F.x0-o,ay:F.y1+o,bx:F.x1+o,by:F.y1+o,v:c.y>F.y1+o}])if(s.v)mnTexFace(g,mnCornice(Math.round(s.bx-s.ax+s.by-s.ay)),s,0,1,90,100,pr,2);
 for(const e of m.up)mnSlope(g,...e,c,Z,8);for(const e of m.lo)mnSlope(g,...e,c,Z);
 const P=(q,h)=>pr(q[0],q[1],h),ln=(a,b,ha,hb,w,col)=>{const p=P(a,ha),q=P(b,hb);g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()};
 // hips and ridge in lead, the kerb between the two slopes with its iron cresting
 g.lineCap='butt';for(let i=0;i<4;i++){const A=m.e[i],a=m.k[i],hz=F.x1-F.x0>=F.y1-F.y0,R=m.rg[hz?(i==0||i==3?0:1):(i<2?0:1)];ln(a,R,m.hk,m.h2,5,'#23252f');ln(a,R,m.hk,m.h2,2,'#6d7284');ln(A,a,MNRF.h0,m.h1,5,'#23252f');ln(A,a,MNRF.h0,m.h1,2.4,'#7c8194')}ln(m.rg[0],m.rg[1],m.h2,m.h2,6,'#23252f');ln(m.rg[0],m.rg[1],m.h2,m.h2,3,'#787d90');
 for(let i=0;i<4;i++){const a=m.k[i],b=m.k[(i+1)%4];ln(a,b,m.h1,m.h1,5,'#1e2029');ln(a,b,m.h1+3,m.h1+3,3.4,'#8b90a2')}
 {const x0=cam.x-60,x1=cam.x+W+60,y0=cam.y-60,y1=cam.y+H+60;g.strokeStyle='#14151c';g.lineWidth=1.4;g.beginPath();for(let i=0;i<4;i++){const a=m.k[i],b=m.k[(i+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]),h=m.hk;const e=P(a,h+8),f=P(b,h+8);g.moveTo(e[0],e[1]);g.lineTo(f[0],f[1]);for(let t=0;t<=L;t+=9){const q=[a[0]+(b[0]-a[0])*t/L,a[1]+(b[1]-a[1])*t/L],p=P(q,h);if(p[0]<x0||p[0]>x1||p[1]<y0||p[1]>y1)continue;const u=P(q,h+(Math.round(t/9)%3?11:16));g.moveTo(p[0],p[1]);g.lineTo(u[0],u[1])}}g.stroke()}
 // dormers and chimneys, the far ones first
 const L=r.DM.concat(r.CK).filter(e=>e.x>cam.x-160&&e.x<cam.x+W+160&&e.y>cam.y-120&&e.y<cam.y+H+260).sort((a,b)=>a.y-b.y||Math.abs(b.x-c.x)-Math.abs(a.x-c.x));for(const e of L){D.list(e.F);if(e.cap)D.list(e.cap)}}
// the crypt: two slopes of stone slabs, ridge north-south, a pediment on its columns in front with the name on its beam, a cross on top
function mnCryptRoof(g,r,c,Z,pr){const F=r.F,D=pvvPainter(g,c,Z,pr);if(!r.CF){const x0=F.x0-9,x1=F.x1+9,y0=F.y0-6,y1=F.y1+44,m=(x0+x1)/2,h0=86,h=100,hp=146,L=y1-y0,w=(x1-x0)/2,sl=Math.hypot(w,hp-h),slab=k=>mnTx('cs|'+k,Math.round(L),Math.round(sl),(q,W_,H_)=>{spR(q,pcSh('#8d8a98',k),0,0,W_,H_);for(let i=0;i*30<W_;i++)for(let j=0;j*22<H_;j++){const a=mnHs(i,j,k*9);spR(q,a<.3?pcSh('#7b7886',k):a>.75?pcSh('#a19dac',k):pcSh('#8d8a98',k),i*30+(j%2)*15-15,j*22,29,20);if(a>.5&&a<.62)spR(q,'rgba(70,104,64,.5)',i*30,j*22+8,16,9)}for(let j=0;j*22<H_;j++)spR(q,'rgba(22,18,30,.6)',0,j*22+20,W_,2);for(let i=0;i*30<W_;i++)for(let j=0;j*22<H_;j++)spR(q,'rgba(22,18,30,.5)',i*30+(j%2)*15-1,j*22,1,20)}),
   fr=mnTx('cfr',Math.round(x1-x0),Math.round(hp-h),(q,W_,H_)=>{q.clearRect(0,0,W_,H_);q.fillStyle='#a19dab';q.beginPath();q.moveTo(0,H_);q.lineTo(W_/2,0);q.lineTo(W_,H_);q.fill();q.fillStyle='#74707f';q.beginPath();q.moveTo(24,H_-4);q.lineTo(W_/2,9);q.lineTo(W_-24,H_-4);q.fill();const cx=W_/2;for(const[a,b,e,f]of[[-9,20,18,12],[-6,30,12,7]])spR(q,'#c4c0cd',cx+a,b,e,f);spR(q,'#2a2632',cx-6,24,5,5);spR(q,'#2a2632',cx+1,24,5,5);spR(q,'#2a2632',cx-1,30,2,3);for(const s of[-1,1])for(let i=0;i<4;i++)spR(q,'#9691a2',cx+s*(16+i*9)-3,H_-14+i*1.6,7,6-i)}),
   bm=mnTx('cbm',Math.round(x1-x0),14,(q,W_,H_)=>{spR(q,'#918d9c',0,0,W_,H_);spR(q,'#bab6c3',0,0,W_,2);spR(q,'#55515f',0,H_-2,W_,2);spPix(q,'BLACKWOOD',W_/2,2,'#33303d',2,'c')}),bs=mnTx('cbs',Math.round(L),14,(q,W_,H_)=>{spR(q,'#807c8b',0,0,W_,H_);spR(q,'#a9a5b3',0,0,W_,2);spR(q,'#4a4654',0,H_-2,W_,2)});
  const cx=(m0,y,a)=>[[m0-a,y,h],[m0+a,y,h]],A=[];r.CF=[
   // the slopes: west, east (pictures laid from the ridge down)
   {P:[[x0,y0,h],[x0,y1,h],[m,y1,hp],[m,y0,hp]],n:[-(hp-h)/sl,0,w/sl],col:'#8d8a98',tex:slab(1.04),O:[m,y0,hp],Ua:[0,1,0],Va:[-w/sl,0,-(hp-h)/sl]},{P:[[x1,y0,h],[x1,y1,h],[m,y1,hp],[m,y0,hp]],n:[(hp-h)/sl,0,w/sl],col:'#75727f',tex:slab(.82),O:[m,y0,hp],Ua:[0,1,0],Va:[w/sl,0,-(hp-h)/sl]},
   {P:[[x0,y0,h0],[x0,y1,h0],[x0,y1,h],[x0,y0,h]],n:[-1,0,0],col:'#807c8b',tex:bs,O:[x0,y0,h],Ua:[0,1,0],Va:[0,0,-1]},{P:[[x1,y0,h0],[x1,y1,h0],[x1,y1,h],[x1,y0,h]],n:[1,0,0],col:'#807c8b',tex:bs,O:[x1,y0,h],Ua:[0,1,0],Va:[0,0,-1]}];
  r.CG=[{P:[[x0,y1,h0],[x1,y1,h0],[x1,y1,h],[x0,y1,h]],n:[0,1,0],col:'#918d9c',tex:bm,O:[x0,y1,h],Ua:[1,0,0],Va:[0,0,-1]},{P:[[x0,y1,h],[x1,y1,h],[m,y1,hp]],n:[0,1,0],col:'#a19dab',tex:fr,O:[x0,y1,hp],Ua:[1,0,0],Va:[0,0,-1]}];
  const K=pvpKit({x:m,y:y1-6,a:0},0);K.box(-7,7,-7,7,hp-4,hp+6,'#b0acba','#8b8796').layer().box(-2.6,2.6,-2.6,2.6,hp+6,hp+34,'#bcb8c6','#9490a0').box(-10,10,-2.6,2.6,hp+19,hp+25,'#bcb8c6','#9490a0');r.CK_=K.done(hp+34)}
 D.list(r.CF);D.list(r.CG);{const F_=r.F,m=(F_.x0+F_.x1)/2,a=pr(m,F_.y0-6,146),b=pr(m,F_.y1+44,146);g.strokeStyle='#4a4654';g.lineWidth=5;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.strokeStyle='#c0bcca';g.lineWidth=2.4;g.stroke()}r.CK_.draw(g,c,Z,pr)}

// ================= the view's walls, doors and roofs put right for this map =================
function mnView(V,d){
 for(const w of V.W){const thin=Math.min(w.x1-w.x0,w.y1-w.y0)<8;if(thin&&/^s?door2?$/.test(w.s)){if(w.s=='door')w.arch=1;w.s='mnd'}else if(w.s=='barricade'){w.s='mnbar';w.H=PVH}}
 for(const r of V.R){const v=r.f.o&&r.f.o.v;if(v!='mansard'&&v!='gable')continue;r.faces=[];r.E=[];r.HP=[];r.tex={cv:null};r.dr=mnRoofDraw;if(v=='gable'){r.mk=mnCryptRoof;continue}
  r.mk=mnHouseRoof;r.m=mnMansard(r);r.DM=[];r.CK=[];const F=r.F,put=(x,y,nx,ny,i)=>{const lit=i==4;r.DM.push({x,y,F:mnDormer(x,y,nx,ny,lit,lit&&F.x1-F.x0>1200)})};
  // dormers over the south, west and east fronts, about 150 px apart, none where another roof stands against them or over the entrance
  const row=(a,b,f)=>{const n=Math.max(1,Math.round((b-a)/152));for(let i=0;i<n;i++)f(a+(b-a)*(i+.5)/n,i)},clear=(x,y)=>!V.R.some(q=>q!==r&&q.F.in(x,y,6));
  row(F.x0+30,F.x1-30,(x,i)=>{if(clear(x,F.y1+8)&&!(F.x1-F.x0>1200&&Math.abs(x-1280)<100))put(x,F.y1,0,1,F.x1-F.x0>1200?i:-1)});row(F.y0+30,F.y1-30,(y,i)=>{if(clear(F.x0-8,y))put(F.x0,y,-1,0,-1);if(clear(F.x1+8,y))put(F.x1,y,1,0,-1)});
  for(const k of V.CH.filter(k=>k.R===r)){const hb=mnRoofH(r.m,F,k.x+k.w/2,k.y+k.h/2)-6,S=mnStack(k.x,k.y,k.x+k.w,k.y+k.h,hb,hb+54);r.CK.push({x:k.x+k.w/2,y:k.y+k.h,F:S.F,cap:S.cap()})}}
 V.CH=V.CH.filter(k=>!(k.R&&k.R.dr));return V}
{const pm=pvMake;pvMake=d=>{const V=pm(d);if(V&&d&&d.id==MNID)mnView(V,d);return V}}
