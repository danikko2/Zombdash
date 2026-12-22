//# world/s3-hospital.js — Zombville General in the 2.5D view: its own models, wall looks, collision bases and lights (Dec 22, 2026)
//# Its functions and constants start with zg (one global scope: two modules with the same name, and the later one silently wins).
//# In this order: the rooms and their walls (a picture for each stretch, painted once and laid on row by row: ZGROOM, ZGLOOK, zgInside, zgOutside) · glass and doors
const ZGID='builtin-hospital';
const zgOn=()=>typeof HS!='undefined'&&!!HS&&HS.CM==ZGID;
const zgMap=()=>typeof PVMD!='undefined'&&!!PVMD&&PVMD.id==ZGID;
const zgTx=(k,w,h,f)=>whTx('zg|'+k,w,h,f),zgH=(a,b,c=0)=>pvHash(Math.round(a),Math.round(b),c+1187);
// can this place draw real pictures? (tests' canvases cannot)
let ZGCAN=null;function zgCan(){if(ZGCAN===null){ZGCAN=false;try{const g=document.createElement('canvas').getContext('2d');ZGCAN=!!(g&&g.getImageData&&g.drawImage&&g.createLinearGradient&&g.getTransform)}catch(e){}}return ZGCAN}

// ================= the rooms and their walls =================
// ---------- the rooms: [look, x0, y0, x1, y1] (their floors); the first one that holds a place counts ----------
const ZGROOM=[['stairO',64,64,320,384],['records',320,64,832,384],['lounge',832,64,1472,384],['ward',64,640,576,928],['ward',64,928,576,1216],['recov',64,1216,576,1504],['recov',64,1504,576,1792],
 ['or',832,640,1280,1024],['or',832,1024,1280,1408],['or',832,1408,1280,1792],['cafe',64,1792,576,2560],['kitchen',64,2560,576,2944],['morgue',64,2944,576,3328],['gift',832,1792,1088,2368],
 ['stairO',832,2624,1088,2848],['wc',832,2848,1088,3072],['chapel',64,3328,1088,3776],['hallS',1280,640,1472,1792],['hallO',64,384,1472,640],['hallO',576,640,832,3328],['hallO',832,2368,1088,2624],['hallO',832,3072,1088,3328],
 ['sky',1472,384,2560,640],['atrium',1088,1792,2560,3328],
 ['stairT',2560,64,2880,384],['icu',2880,64,3104,384],['icu',3104,64,3328,384],['seal',3328,64,3552,384],['icu',3552,64,3776,384],['seal',3776,64,4032,640],['station',3136,640,3520,960],['med',3136,960,3328,1344],['seal',3328,960,3520,1344],
 ['bath',2768,912,2880,1072],['pat',2560,640,2880,992],['pat',2560,992,2880,1344],['seal',3776,640,4032,992],['pat',3776,992,4032,1344],['rad',2560,1600,2880,2016],['rad',2560,2016,2880,2432],['rad',3136,1600,3520,2016],
 ['lab',3136,2016,3520,2432],['rx',3776,1600,4032,2016],['stairT',3776,2016,4032,2432],['triage',2944,2688,3200,2944],['er',2560,2688,3200,3456],['exam',3200,2688,3434,2944],['exam',3434,2688,3668,2944],['seal',3668,2688,3904,2944],
 ['erh',3904,2688,4032,2944],['erh',3200,2944,4032,3200],['trauma',3200,3200,3616,3456],['trauma',3616,3200,4032,3456],
 ['hallT',2560,384,3776,640],['hallT',2880,640,3136,2688],['hallT',3520,640,3776,2688],['hallT',2560,1344,4032,1600],['hallT',2560,2432,4032,2688]];
const zgRoomAt=(x,y)=>{for(const r of ZGROOM)if(x>=r[1]-3&&x<=r[3]+3&&y>=r[2]-3&&y<=r[4]+3)return r[0];return'out'};
// how each looks. p the paint above; lo what is below up to dh high: a colour (enamel), tl tiles (sz their size, gl the joints), w wood panels; rl a bumper rail (1: in the wall's own colour, else its colour), hr: the rail is a
// handrail on brackets; ln a line of colour high up; ag how worn (0..1); bs the base's colour
const ZGLOOK={
 hallO:{p:'#d9d2bd',lo:'#8fa595',dh:50,rl:1,ag:.75,bs:'#4a4742'},hallS:{p:'#dfe4da',tl:'#a9c4b8',gl:'#7d9a8e',sz:9,dh:62,rl:1,ag:.45,bs:'#46504c'},
 stairO:{p:'#c3bfae',lo:'#8a9088',dh:48,block:1,ag:.8,bs:'#54564f'},records:{p:'#c8b48a',w:'#7b5532',dh:36,ag:.6,bs:'#3a2818'},lounge:{p:'#93a081',w:'#76502e',dh:36,ag:.5,bs:'#38261a'},
 ward:{p:'#dfe5da',lo:'#aec3b4',dh:44,rl:1,ag:.4,bs:'#5a645e',head:1},recov:{p:'#e4e3d2',lo:'#b9c6a6',dh:44,rl:1,ag:.5,bs:'#5e6454',head:1},
 or:{p:'#dfe9e2',tl:'#8fbfa9',gl:'#6d9c88',sz:10,dh:76,ag:.4,bs:'#3f5c50',ln:'#3f7f68'},
 cafe:{p:'#e8d9b6',lo:'#c68d50',dh:40,rl:'#8a5a34',wave:['#d9793a','#e8b04a','#8a4a2c'],ag:.55,bs:'#4e3a2a'},kitchen:{p:'#e6e6dc',tl:'#d9ddd6',gl:'#a4aaa4',sz:9,dh:84,band:'#a8463a',ag:.8,bs:'#5a5e5c'},
 morgue:{p:'#aeb8b8',tl:'#b9c6c6',gl:'#86959a',sz:11,dh:86,band:'#4c6a70',ag:.9,bs:'#4a5458'},gift:{p:'#f0dcc0',stripe:'#e6c49c',w:'#d8cbb2',dh:30,ag:.25,bs:'#8a7a60'},
 wc:{p:'#e6ebe8',tl:'#c4d6de',gl:'#98b0ba',sz:9,dh:70,band:'#4f8aa8',ag:.7,bs:'#5a6c74'},bath:{p:'#eceeea',tl:'#d0dde0',gl:'#a6b8bc',sz:9,dh:70,band:'#5ab0a0',ag:.35,bs:'#687a7c'},
 chapel:{p:'#6a4358',w:'#5b3821',dh:46,gd:1,ag:.4,bs:'#2c1a10'},
 atrium:{p:'#d6ccb6',slab:1,ag:.2,bs:'#57503f'},sky:{p:'#dfe6ec',lo:'#b6c2cc',dh:40,rl:'#7f8c98',hr:1,ag:.2,bs:'#56616c'},
 hallT:{p:'#e2e8ec',lo:'#c0ccd4',dh:42,rl:1,hr:1,ln:1,ag:.3,bs:'#56616a'},stairT:{p:'#b0b5b8',block:2,ag:.6,bs:'#5c6266',ln:'#4f9a78'},
 icu:{p:'#dce9f0',lo:'#aac8d6',dh:42,rl:'#5f93aa',ag:.2,bs:'#4e6672',head:1},seal:{p:'#8f979c',lo:'#6e767c',dh:42,ag:1,bs:'#3e444a'},station:{p:'#eeeadc',w:'#b99468',dh:40,ag:.2,bs:'#6a5238'},
 med:{p:'#eceadf',lo:'#c9cdb8',dh:40,ag:.3,bs:'#5e6054'},pat:{p:'#f0e2c6',w:'#b88d5c',dh:32,rl:'#8f6a40',ag:.25,bs:'#6e5232',head:1},
 rad:{p:'#ccd2e2',lead:1,ln:'#7a68b4',ag:.3,bs:'#4c5268'},lab:{p:'#e4e6f0',tl:'#cdd2e2',gl:'#a2a9c0',sz:10,dh:52,band:'#7a68b4',ag:.25,bs:'#525870'},rx:{p:'#e8efe6',lo:'#b4d2bc',dh:40,ln:'#2f9a5c',ag:.2,bs:'#4e6a56'},
 er:{p:'#eceeea',lo:'#cbc9c0',dh:42,rl:1,hr:1,ln:1,ag:.45,bs:'#5e5a56'},triage:{p:'#f0efe6',lo:'#d8d0bc',dh:42,rl:1,ag:.25,bs:'#66604e',head:1},
 erh:{p:'#e8edef',lo:'#c2ccd2',dh:42,rl:1,hr:1,ln:1,ag:.5,bs:'#565e64'},exam:{p:'#e8f0f2',lo:'#bcd2d8',dh:42,rl:1,ag:.25,bs:'#526a72',head:1},trauma:{p:'#eaf0f0',tl:'#cfdcde',gl:'#a4b6ba',sz:10,dh:62,band:'#c0463a',ag:.4,bs:'#50605f',head:1}};
// which way a face looks, a little: the south one full, the side ones a shade darker (indoors there is no low sun)
const zgSh=s=>s.ny>.5?1:s.ny<-.5?.8:s.nx<0?.92:.84;
const zgShade=(q,L,sh,H=100)=>{if(sh<1)spR(q,'rgba(14,16,30,'+(1-sh).toFixed(3)+')',0,0,L,H)};
// tiles over rows r0..r1: joints counted along the wall in map px so that neighbours meet; a few darker, a few gone
function zgTiles(q,L,r0,r1,c,gl,sz,x0,ag,sd){spR(q,c,0,r0,L,r1-r0);const lt=pcSh(c,1.14),dk=pcSh(c,.9);for(let r=0,y=r1-sz;y>r0-sz;r++,y-=sz){for(let i=Math.floor(x0/sz)-1;i*sz<x0+L;i++){const x=i*sz-x0,k=zgH(i,r,sd+3),a=Math.max(r0,y);
   if(k<.05*ag){spR(q,'#8f8a7e',x,a,sz,y+sz-a);spR(q,'#6e695f',x+2,a+2,sz-4,1);continue}if(k<.13)spR(q,dk,x,a,sz,y+sz-a);else if(k>.9)spR(q,lt,x,a,sz,y+sz-a);spR(q,gl,x,a,1,y+sz-a)}
  if(y>=r0)spR(q,gl,0,y,L,1)}
 for(let i=0;i<L/60*ag;i++){const x=zgH(i,sd,31)*L,h=12+zgH(i,sd,32)*26;spR(q,'rgba(70,60,40,.13)',x,r1-h,3+zgH(i,sd,33)*7,h);}}
// wood: boards of panelling with a rail on top
function zgWood(q,L,r0,c,x0,sd){const h=100-r0;spR(q,c,0,r0,L,h);for(let i=0;i<L/3;i++){const a=zgH(i,sd,41);spR(q,a<.5?'rgba(20,10,4,.12)':'rgba(255,220,170,.10)',(i*3+a*2)%L,r0+4,1,h-10)}
 const pw=26;for(let i=Math.floor(x0/pw);i*pw<x0+L;i++){const x=i*pw-x0;spR(q,pcSh(c,.62),x+3,r0+7,pw-6,h-19);spR(q,pcSh(c,.94),x+4,r0+8,pw-7,h-20);spR(q,pcSh(c,1.18),x+4,r0+h-13,pw-7,1.5)}
 spR(q,pcSh(c,1.3),0,r0,L,2);spR(q,pcSh(c,1.05),0,r0+2,L,2);spR(q,pcSh(c,.5),0,r0+4,L,1.5)}
// what time and that night did to a wall: hairline cracks, water marks from the ceiling, flaked paint, scuffs along the bottom, a smear of blood here and there
function zgWear(q,L,C,sd,dt){const a=C.ag||0,n=Math.round(L/80*a*1.5+zgH(sd,1)*a);for(let i=0;i<n;i++){const x=zgH(i,sd,21)*L,t=zgH(i,sd,22);
  if(t<.4){const h=16+zgH(i,sd,23)*34,w=10+zgH(i,sd,24)*20;for(let k=0;k<3;k++)spR(q,'rgba(94,74,40,.10)',x-w/2+k*w*.15,0,w*(1-k*.3),h*(1-k*.22));spR(q,'rgba(80,60,30,.20)',x-w*.3,h-2,w*.6,1.6)}
  else if(t<.68&&dt>30&&!C.tl){const y=6+zgH(i,sd,25)*(dt-24),w=7+zgH(i,sd,26)*13;q.fillStyle='#b3ab9c';q.beginPath();q.moveTo(x,y);q.lineTo(x+w,y+2);q.lineTo(x+w*.8,y+12);q.lineTo(x+w*.3,y+16);q.lineTo(x-3,y+8);q.closePath();q.fill();spR(q,'rgba(40,36,34,.35)',x-1,y+1,1,9);spR(q,'rgba(60,54,46,.4)',x+2,y+6,w*.5,1)}
  else{q.strokeStyle='rgba(40,38,44,.42)';q.lineWidth=1;q.beginPath();let cx=x,cy=2;q.moveTo(cx,cy);for(let k=0;k<5;k++){cx+=(zgH(k,sd+i,27)-.5)*13;cy+=6+zgH(k,sd+i,28)*8;q.lineTo(cx,cy)}q.stroke()}}
 for(let i=0;i<L/34*a;i++){const x=zgH(i,sd,51)*L,y=70+zgH(i,sd,52)*20;spR(q,'rgba(30,28,34,.20)',x,y,8+zgH(i,sd,53)*18,1.6)}}
// a smear of blood along a wall, a hand's marks at its end
function zgBlood(q,x,y,w,sd){q.fillStyle='rgba(120,12,16,.78)';for(let i=0;i<5;i++){const yy=y+i*2.6+zgH(i,sd,61)*2;q.fillRect(x+zgH(i,sd,62)*6,yy,w*(.6+zgH(i,sd,63)*.4),1.8)}q.fillStyle='rgba(120,12,16,.6)';q.fillRect(x+w*.3,y+12,2,9);q.fillRect(x+w*.62,y+12,1.6,14);
 q.fillStyle='rgba(128,14,18,.85)';const hx=x-3,hy=y+2;q.fillRect(hx,hy,6,6);for(let i=0;i<4;i++)q.fillRect(hx-1+i*2,hy-5-(i%3),1.4,6)}
// the unit on the wall over a bed's head: a long panel with gas outlets, sockets, a reading lamp, the call button; m its middle
function zgHeadwall(q,m,k){const w=70,x=m-w/2,y=30;spR(q,'rgba(20,24,34,.35)',x-1,y-1,w+3,25);spR(q,k=='pat'?'#c9a57a':'#cfd8de',x,y,w,22);spR(q,k=='pat'?'#e2c49a':'#eef3f5',x,y,w,2.5);spR(q,'#8a96a0',x,y+20,w,2);
 for(const[d,c]of[[6,'#3aa05a'],[14,'#e8d23a'],[22,'#f0f0ee']]){spR(q,'#3a4048',x+d,y+7,6,7);spR(q,c,x+d+1,y+8,4,5)}for(const d of[36,45])spR(q,'#f4f4f0',x+d,y+7,7,7),spR(q,'#4a5058',x+d+1.6,y+9,1,3),spR(q,'#4a5058',x+d+4.4,y+9,1,3);
 spR(q,'#c8322a',x+56,y+8,4,4);spR(q,'#5ad07a',x+62,y+9,2,2);spR(q,'#9aa6b0',x+10,y-14,50,8);spR(q,'#f6fbff',x+12,y-9,46,3)}
// ---------- windows ----------
// the night over the city through a pane: a dim sky, a skyline with a few lit rooms
function zgNight(q,x,y,w,h,sd,lo){const gr=q.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,'#22305a');gr.addColorStop(.55,'#3d5388');gr.addColorStop(1,'#5a6d9c');q.fillStyle=gr;q.fillRect(x,y,w,h);
 for(let i=Math.floor(sd/14);i*14<sd+w;i++){const bx=x+i*14-sd,bh=h*(.18+zgH(i,7,71)*.42);if(lo)continue;const a=Math.max(x,bx),b=Math.min(x+w,bx+14);if(b<=a)continue;spR(q,'#141c38',a,y+h-bh,b-a,bh);for(let r=0;r<bh/6;r++)for(let c=0;c<3;c++)if(zgH(i*5+c,r,72)>.86){const wx=bx+2+c*4;if(wx>=x&&wx<x+w-2)spR(q,zgH(i,r,73)>.5?'#ffcf7a':'#9ec4ff',wx,y+h-bh+2+r*6,2,2)}}}
const ZGWN={h0:30,h1:86};
// a window seen from inside, over the whole piece of wall. Old wing: sash windows in white wood, two or three side by side; tower: one long window in aluminium. Blinds half down, a sill
function zgWinIn(q,L,C,x0,sd,old,win){const y=100-ZGWN.h1,h=ZGWN.h1-ZGWN.h0,F=old?'#e6e1d2':'#aeb9c2',FL=old?'#f8f5ea':'#dfe7ec',FD=old?'#9d9785':'#6d7883',m0=old?7:3,n=Math.max(1,Math.round((L-m0*2)/(old?46:52))),st=(L-m0*2)/n;
 spR(q,'rgba(16,20,34,.35)',m0-3,y-4,L-m0*2+6,h+9);spR(q,F,m0-2,y-3,L-m0*2+4,h+6);spR(q,FL,m0-2,y-3,L-m0*2+4,2);
 for(let i=0;i<n;i++){const a=m0+i*st+(old?4:2),w=st-(old?8:4),bl=(.12+zgH(x0+i,sd,81)*.5)*h,br=win=='window_x'&&i==(n>>1);zgNight(q,a,y+1,w,h-1,x0+i*40,0);
  if(br){q.fillStyle='#0a0e1c';q.beginPath();for(let k=0;k<11;k++){const e=k/11*6.283,r=k%2?.55+zgH(k,sd,82)*.2:.95;const px=a+w/2+Math.cos(e)*w*.47*r,py=y+h/2+Math.sin(e)*h*.46*r;k?q.lineTo(px,py):q.moveTo(px,py)}q.closePath();q.fill();q.strokeStyle='rgba(214,230,255,.75)';q.lineWidth=1;q.stroke()}
  else{q.fillStyle='rgba(220,232,255,.13)';q.beginPath();q.moveTo(a+w*.1,y+h);q.lineTo(a+w*.55,y+1);q.lineTo(a+w*.8,y+1);q.lineTo(a+w*.35,y+h);q.closePath();q.fill();
   // the blinds: slats down to bl, a crooked one now and then
   for(let r=0;r*4<bl;r++){const d=zgH(i,r,83)<.12?1.5:0;spR(q,old?'#cfc8b2':'#c6d0d8',a,y+1+r*4+d,w,2.6);spR(q,'rgba(20,26,44,.4)',a,y+3.4+r*4+d,w,.8)}}
  if(old){spR(q,F,a,y+h*.5-1,w,2.6);spR(q,FD,a,y+h*.5+1.6,w,.8)}
  if(i)spR(q,F,m0+i*st-(old?4:1.6),y,old?8:3.2,h),spR(q,FD,m0+i*st+(old?3:1),y,1,h)}
 spR(q,FL,m0-5,y+h+3,L-m0*2+10,3);spR(q,FD,m0-5,y+h+6,L-m0*2+10,1.6)}
// the chapel's: a pointed window of coloured glass
function zgGlassWin(q,m,sd,out){const w=34,y=10,h=72,P=['#c8323a','#2f6fd0','#e8b83a','#3a9a5a','#8a4ab0','#e87a3a'];q.save();const path=d=>{q.beginPath();q.moveTo(m-w/2-d,y+h+d);q.lineTo(m-w/2-d,y+22);q.quadraticCurveTo(m-w/2-d,y+4,m,y-d-3);q.quadraticCurveTo(m+w/2+d,y+4,m+w/2+d,y+22);q.lineTo(m+w/2+d,y+h+d);q.closePath()};
 path(5);q.fillStyle='#2a1a16';q.fill();path(3.5);q.fillStyle='#9a8a72';q.fill();path(0);q.fillStyle='#16111c';q.fill();q.clip();
 for(let r=0;r<10;r++)for(let c=-2;c<=2;c++){const x=m+c*8-4+(r%2)*4-2,yy=y-3+r*8;q.fillStyle=pcSh(P[Math.floor(zgH(c,r,sd)*6)],out?.55:1.12);q.beginPath();q.moveTo(x+4,yy);q.lineTo(x+7.4,yy+4);q.lineTo(x+4,yy+8);q.lineTo(x+.6,yy+4);q.closePath();q.fill();q.fillStyle=pcSh(P[Math.floor(zgH(c+9,r,sd)*6)],out?.42:.8);q.beginPath();q.moveTo(x+4.6,yy+8);q.lineTo(x+7.8,yy+4.6);q.lineTo(x+7.8,yy+8);q.fill()}
 q.fillStyle=pcSh('#f4d060',out?.6:1.1);q.beginPath();q.arc(m,y+22,7,0,7);q.fill();spR(q,out?'#8a7a5a':'#fff4c8',m-1,y+16,2.4,13);spR(q,out?'#8a7a5a':'#fff4c8',m-4,y+19.6,8.4,2.4);q.restore()}
// ---------- things hung flat on long walls: a notice board, a framed print, a hygiene poster, the way out, a clock ----------
const ZGPIN=['#f4f1e6','#ffe27a','#9ad0ff','#ffb0b0','#b8f0b0'];
function zgDecor(q,k,x,sd){const o='#1a1820';if(k=='board'){spR(q,'rgba(10,10,20,.3)',x-1,23,46,26);spR(q,'#7a5836',x-2,21,46,26);spR(q,'#b98f5c',x,23,42,22);for(let i=0;i<7;i++){const a=x+2+(i%4)*10+zgH(i,sd,91)*2,b=24+(i>3?10:0)+zgH(i,sd,92)*2;spR(q,'rgba(40,26,14,.4)',a+1,b+1,8,8);spR(q,ZGPIN[i%5],a,b,8,8);spR(q,'#8a8f98',a+1,b+3,6,1);spR(q,'#8a8f98',a+1,b+5,4,1);spR(q,'#c8322a',a+3.5,b,1.4,1.4)}}
 else if(k=='print'){const P=[['#7fb0d8','#5a8a4a','#e8c86a'],['#e8b88a','#a8563a','#5a3a4a'],['#9fc4c0','#3f6a72','#e8e4d0']][Math.floor(zgH(sd,3,93)*3)];spR(q,'rgba(10,10,20,.3)',x-1,21,32,26);spR(q,'#5a4028',x-2,19,32,26);spR(q,'#a8844a',x-1,20,30,1.4);spR(q,'#f2eee2',x,21,28,22);spR(q,P[0],x+3,24,22,16);spR(q,P[1],x+3,33,22,7);spR(q,P[1],x+7,30,9,4);spR(q,P[2],x+18,26,4,4)}
 else if(k=='hands'){spR(q,o,x,20,20,28);spR(q,'#f4f8fa',x+1,21,18,26);spR(q,'#2f6fd0',x+1,21,18,7);spR(q,'#fff',x+4,23,12,1.4);spR(q,'#e8b88a',x+5,32,5,8);spR(q,'#e8b88a',x+10,34,5,7);spR(q,'#7ac8f0',x+8,29,2,3);spR(q,'#7ac8f0',x+11,31,2,3);spR(q,'#8a98a4',x+3,43,14,1.4)}
 else if(k=='exit'){spR(q,'#c8281e',x,22,30,22);spR(q,'#f4f4ee',x+1.5,24,27,18);spR(q,'#c8281e',x+3,25.4,14,2);q.strokeStyle='#5a6470';q.lineWidth=1;q.strokeRect(x+4.5,29.5,20,10);spR(q,'#5a6470',x+12,29,1,10);spR(q,'#5a6470',x+4,34,9,1);spR(q,'#2f9a4a',x+17,33,6,2);spR(q,'#c8281e',x+7,36,2,2)}
 else if(k=='clock'){q.fillStyle=o;q.beginPath();q.ellipse(x+9,24,9,10,0,0,7);q.fill();q.fillStyle='#f4f4ee';q.beginPath();q.ellipse(x+9,24,7.4,8.4,0,0,7);q.fill();spR(q,o,x+8.4,18.6,1.4,6);spR(q,o,x+9,23.6,4.6,1.6);spR(q,'#c8281e',x+8.4,23,1.6,2)}
 else if(k=='quiet'){spR(q,o,x,24,26,15);spR(q,'#f4f1e6',x+1,25,24,13);tpWords(q,'QUIET',x+13,27,'#2a3a5a',1,2)}
 else if(k=='switch'){spR(q,'#8a8f96',x,46,5,7);spR(q,'#f4f4f0',x+.6,46.6,4,5.6);spR(q,'#5a5e66',x+2,48,1.2,2.4)}}
// ---------- a stretch of wall as seen from a room ----------
// L long, x0 where it starts on the map (patterns run on from piece to piece); o: win (a window's style), ln (the piece over a doorway), rail (the wall's own colour), sh (how much light it catches), old (the brick wing),
// bed [where along it a bed's head stands], pic [[kind, x]], seal [x: a shut door, taped over], num (a stairwell's letters)
function zgInside(k,L,x0,o){const C=ZGLOOK[k]||ZGLOOK.hallT;return pvvMk(L,100,q=>{const sd=x0+k.length*31,dh=C.dh||0,dt=100-dh,p=C.p;
 spR(q,p,0,0,L,100);
 // the upper part's own pattern
 if(C.slab)for(let r=0;r*25<100;r++){spR(q,'rgba(90,76,50,.34)',0,r*25,L,1);for(let i=Math.floor(x0/50)-1;i*50<x0+L;i++){const x=i*50+(r%2)*25-x0,h=zgH(i,r,11);if(h<.34)spR(q,'rgba(120,96,56,.10)',x,r*25,50,25);else if(h>.7)spR(q,'rgba(255,250,230,.20)',x,r*25,50,25);spR(q,'rgba(90,76,50,.34)',x,r*25,1,25);for(let j=0;j<4;j++)spR(q,'rgba(130,106,66,.22)',x+6+zgH(i*4+j,r,12)*36,r*25+4+j*5,5+zgH(j,i,13)*7,1)}}
 if(C.block)for(let r=0;r*12.5<100;r++){spR(q,'rgba(60,62,66,.28)',0,r*12.5,L,1);for(let i=Math.floor(x0/28)-1;i*28<x0+L;i++)spR(q,'rgba(60,62,66,.22)',i*28+(r%2)*14-x0,r*12.5,1,12.5)}
 if(C.lead)for(let i=Math.floor(x0/64);i*64<x0+L;i++){const x=i*64-x0;spR(q,'rgba(60,66,96,.4)',x,0,1.4,93);spR(q,'rgba(255,255,255,.25)',x+1.4,0,1,93);for(const y of[10,30,50,70,88])spR(q,'rgba(60,66,96,.45)',x+4,y,1.6,1.6),spR(q,'rgba(60,66,96,.45)',x-4,y,1.6,1.6)}
 if(C.stripe)for(let i=Math.floor(x0/12)-1;i*12<x0+L;i++){const x=i*12-x0;spR(q,C.stripe,x,0,5,dt);spR(q,pcSh(C.stripe,.86),x+2,0,1,dt)}
 if(C.wave)for(let j=0;j<3;j++)for(let x=0;x<L;x+=2)spR(q,C.wave[j],x,24+j*7+Math.sin((x+x0)*.045)*5,2,6);
 // what is below: tiles, wood, enamel
 if(C.tl)zgTiles(q,L,dt,100,C.tl,C.gl,C.sz,x0,C.ag,sd);else if(C.w)zgWood(q,L,dt,C.w,x0,sd);else if(C.lo){spR(q,C.lo,0,dt,L,dh);spR(q,pcSh(C.lo,1.22),0,dt,L,1.6);spR(q,pcSh(C.lo,.62),0,dt+1.6,L,1.4);for(let i=0;i<L/11;i++)spR(q,zgH(i,sd,14)<.5?'rgba(255,255,255,.06)':'rgba(20,30,30,.06)',zgH(i,sd,15)*L,dt+4+zgH(i,sd,16)*(dh-14),12,5)}
 if(C.tl&&dh<90){spR(q,pcSh(C.tl,.7),0,dt-2,L,3);spR(q,pcSh(C.tl,1.2),0,dt-2,L,1)}if(C.band)spR(q,C.band,0,dt+C.sz,L,C.sz-1),spR(q,'rgba(255,255,255,.25)',0,dt+C.sz,L,1.2);
 if(C.block&&C.lo){spR(q,C.lo,0,dt,L,dh);spR(q,pcSh(C.lo,.6),0,dt,L,2);for(let r=0;r*12.5<100;r++)if(r*12.5>dt)spR(q,'rgba(30,34,36,.28)',0,r*12.5,L,1)}
 if(C.ln){const c=typeof C.ln=='string'?C.ln:o.rail||'#7f8c98';spR(q,c,0,13,L,4);spR(q,pcSh(c,.7),0,17,L,1)}
 zgWear(q,L,C,sd,C.lo||C.tl||C.w?dt:90);
 if(o.win){if(k=='chapel')for(let i=0,n=Math.max(1,Math.round(L/70));i<n;i++)zgGlassWin(q,(i+.5)*L/n,sd+i*7);else zgWinIn(q,L,C,x0,sd,o.old,o.win)}
 else if(!o.ln){if(o.num){q.save();q.font='bold 46px "Barlow Condensed",Impact,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillStyle=k=='stairT'?'#3f7f68':'#8a5a3a';q.globalAlpha=.8;q.fillText(o.num,L*.5,30);q.restore()}
  for(const m of o.bed||[])zgHeadwall(q,m,k);for(const[kk,x]of o.pic||[])zgDecor(q,kk,x,sd+x);if(zgH(x0,L,95)<(C.ag||0)*.24&&L>60)zgBlood(q,L*(.2+zgH(x0,7,96)*.5),46+zgH(x0,8,97)*16,16+zgH(x0,9,98)*18,sd)}
 // the rail at the height of a bed's bumper; a handrail stands out on brackets, its shadow under it
 if(C.rl){const c=C.rl===1?o.rail||'#8a98a4':C.rl,y=C.hr?60:62;spR(q,'rgba(10,14,24,.34)',0,y+6,L,C.hr?4:2.4);if(C.hr)for(let i=Math.floor(x0/44);i*44<x0+L;i++)spR(q,'#6d7883',i*44-x0,y+2,3,8);spR(q,pcSh(c,.62),0,y+5,L,1.6);spR(q,c,0,y,L,5.4);spR(q,pcSh(c,1.42),0,y,L,1.8)}
 // the base, the edge under the ceiling
 spR(q,C.bs,0,92,L,8);spR(q,pcSh(C.bs,1.5),0,92,L,1.2);spR(q,'rgba(0,0,0,.3)',0,98.6,L,1.4);spR(q,'rgba(20,24,40,.20)',0,0,L,4);
 if(C.gd)spR(q,'#c8a040',0,dt-3,L,2);
 for(const x of o.seal||[])zgSealed(q,x,sd);
 // over a doorway: the door frame's head
 if(o.ln){const c=o.old?(C.w||'#8a6a48'):'#8f9ba6';spR(q,pcSh(c,.55),0,13,L,7);spR(q,c,0,14.4,L,5.6);spR(q,pcSh(c,1.35),0,14.4,L,1.4)}
 zgShade(q,L,o.sh)})}
// a door nobody opens any more: shut in its frame, warning tape across it, the biohazard mark on a red board (x its middle)
function zgSealed(q,x,sd){const w=56,a=x-w/2,y=16;spR(q,'#4e565e',a-5,y-4,w+10,88);spR(q,'#8a96a0',a-4,y-3,w+8,87);spR(q,'#1a1e26',a-.6,y,w+1.2,84);for(const d of[0,1]){const b=a+d*w/2;spR(q,'#7f8b95',b+.6,y+.8,w/2-1.2,83.2);spR(q,'#a2adb6',b+.6,y+.8,w/2-1.2,1.4);spR(q,'#1c222c',b+w/4-4,y+8,8,22);spR(q,'rgba(150,180,210,.25)',b+w/4-3.4,y+8.6,2.4,20);spR(q,'#b4bec6',b+3,y+66,w/2-6,14);spR(q,'#d8dee2',d?b+3:b+w/2-6,y+42,3,9)}
 const tape=(x0,y0,x1,y1)=>{const l=Math.hypot(x1-x0,y1-y0),e=Math.atan2(y1-y0,x1-x0);q.save();q.translate(x0,y0);q.rotate(e);spR(q,'rgba(0,0,0,.35)',0,1.6,l,7);spR(q,'#e8c020',0,0,l,7);for(let i=-1;i*12<l;i++){q.fillStyle='#1a1820';q.beginPath();q.moveTo(i*12+4,0);q.lineTo(i*12+10,0);q.lineTo(i*12+5,7);q.lineTo(i*12-1,7);q.closePath();q.fill()}spR(q,'rgba(255,255,255,.35)',0,0,l,1.2);q.restore()};
 tape(a-8,y+14,a+w+9,y+66);tape(a-8,y+64,a+w+9,y+12);tape(a-8,y+40,a+w+9,y+38);
 q.fillStyle='#16111c';q.fillRect(x-14,y+22,28,31);q.fillStyle='#c8281e';q.fillRect(x-13,y+23,26,29);q.fillStyle='#f4f1e6';q.fillRect(x-11,y+25,22,21);const cx=x,cy=y+36;q.fillStyle='#c8281e';for(let k=0;k<3;k++){const e=-Math.PI/2+k*2.094;q.beginPath();q.ellipse(cx+Math.cos(e)*4.4,cy+Math.sin(e)*4.8,4.2,4.6,0,0,7);q.fill()}q.fillStyle='#f4f1e6';for(let k=0;k<3;k++){const e=-Math.PI/2+k*2.094;q.beginPath();q.ellipse(cx+Math.cos(e)*6,cy+Math.sin(e)*6.6,2.4,2.8,0,0,7);q.fill()}q.beginPath();q.arc(cx,cy,1.8,0,7);q.fill();spR(q,'#f4f1e6',x-9,y+48,18,2)}
// the end of a wall at an opening: the door frame's jamb (old wing: painted wood, tower: steel), or plain plaster
function zgEnd(L,old,sh){return zgTx('end|'+L+'|'+(old?1:0)+'|'+sh.toFixed(2),L,100,q=>{const c=old?'#8f7a58':'#8f9ba6';spR(q,c,0,0,L,100);spR(q,pcSh(c,1.4),0,0,1.6,100);spR(q,pcSh(c,.6),L-1.6,0,1.6,100);spR(q,pcSh(c,.8),L*.42,0,1.4,100);spR(q,pcSh(c,.66),0,0,L,16);spR(q,pcSh(c,1.2),0,16,L,2);spR(q,pcSh(c,.5),0,92,L,8);zgShade(q,L,sh)})}

// ---------- the outside: the old wing's brick with stone courses, the tower's concrete panels with long dark windows ----------
// Pictures 210 rows high: the storey people walk on (rows 0..100) and the one below it (100..210), down to the ground a floor below. low: the storey below is a glass front (gl), the emergency entrance (er), a plain wall
function zgOutside(L,x0,o){const H_=210,old=o.old;return pvvMk(L,H_,q=>{const sd=x0+17,c=old?'#8a4c38':'#8f959b';
 if(old){spR(q,c,0,0,L,H_);for(let r=0;r*6<H_;r++){const off=(r%2)*8,y=H_-(r+1)*6;for(let i=Math.floor(x0/16)-1;i*16<x0+L;i++){const x=i*16+off-x0,h=zgH(i,r,101);if(h<.2)spR(q,'#743d2c',x,y,16,6);else if(h>.82)spR(q,'#a05e46',x,y,16,6);spR(q,'rgba(214,196,176,.30)',x,y,1,6)}spR(q,'rgba(214,196,176,.26)',0,y+5,L,1)}
  // stone bands at the floors, a plinth on the ground
  for(const[y,h]of[[0,7],[96,10]]){spR(q,'#b9ae98',0,y,L,h);spR(q,'#d8cfba',0,y,L,2);spR(q,'rgba(30,20,16,.5)',0,y+h,L,2);for(let i=Math.floor(x0/40);i*40<x0+L;i++)spR(q,'rgba(60,50,40,.4)',i*40-x0,y,1,h)}spR(q,'#8d8576',0,196,L,14);spR(q,'#a9a08e',0,196,L,2)}
 else{spR(q,c,0,0,L,H_);for(let r=0;r<6;r++)spR(q,r%2?'rgba(30,34,42,.34)':'rgba(255,255,255,.10)',0,[0,2,96,98,200,202][r],L,1.6);for(let i=Math.floor(x0/64);i*64<x0+L;i++){const x=i*64-x0;spR(q,'rgba(30,34,42,.42)',x,0,1.4,H_);spR(q,'rgba(255,255,255,.14)',x+1.4,0,1,H_);for(const y of[12,86,112,190])for(const d of[8,56])spR(q,'rgba(40,44,52,.4)',x+d,y,2,2)}
  for(let i=0;i<L/26;i++)spR(q,'rgba(30,34,44,.12)',zgH(i,sd,102)*L,2,2,30+zgH(i,sd,103)*50)}
 const pane=(x,y,w,h,lit,k)=>{spR(q,'#0e1424',x,y,w,h);if(lit){spR(q,lit,x+1,y+1,w-2,h-2);spR(q,'rgba(255,255,255,.35)',x+2,y+2,w-4,h*.3);spR(q,'rgba(30,20,16,.45)',x+2+zgH(k,3)*w*.4,y+h*.45,w*.28,h*.55)}else{spR(q,'#1c2742',x+1,y+1,w-2,h-2);q.fillStyle='rgba(150,180,230,.20)';q.beginPath();q.moveTo(x+1,y+h*.5);q.lineTo(x+w*.6,y+1);q.lineTo(x+w*.9,y+1);q.lineTo(x+1,y+h*.95);q.fill()}},
  row=(y,h,on,sill)=>{if(old){const n=Math.max(1,Math.round(L/54)),st=L/n;for(let i=0;i<n;i++){const w=Math.min(26,st-14),x=(i+.5)*st-w/2,k=x0+i*31+y;if(w<12)continue;spR(q,'#c4b9a2',x-4,y-7,w+8,6);spR(q,'#dcd3be',x-4,y-7,w+8,1.6);spR(q,'#cfc5ae',x-5,y+h+1,w+10,4);spR(q,'#e8e2d0',x-2,y-1,w+4,h+2);pane(x,y,w,h,on(k),k);spR(q,'#e8e2d0',x,y+h/2-1,w,2);spR(q,'#e8e2d0',x+w/2-1,y,2,h)}}
   else{const m=Math.min(6,L*.06),n=Math.max(1,Math.round((L-m*2)/36)),st=(L-m*2)/n;spR(q,'#5d666f',m-2,y-2,L-m*2+4,h+4);for(let i=0;i<n;i++){const k=x0+i*31+y;pane(m+i*st+1,y,st-2,h,on(k),k)}spR(q,'#aab4bc',m-3,y+h+2,L-m*2+6,2.4)}};
 // this floor: only where the map has a window; below: a row of them (rooms down there: most dark, a few lit)
 if(o.win)row(14,58,()=>o.lit?'#e8c890':null);if(o.low!='none')row(122,46,k=>zgH(k,5,104)<.16?(zgH(k,6,105)<.5?'#d8c080':'#9ab8e8'):null);
 if(o.dirt)for(let i=0;i<L/30;i++)spR(q,'rgba(20,18,24,.16)',zgH(i,sd,106)*L,100,3,20+zgH(i,sd,107)*60);
 zgShade(q,L,o.sh,H_)})}
// ---------- glass: a curtain wall in aluminium, panes 46 wide, a rail at 62; o.in: a ward's front (a band of frosted glass, no panes gone), out: the building's glass front, seen from below too ----------
function zgGlass(L,x0,o){const H_=o.low?210:100;return pvvMk(L,H_,q=>{q.clearRect(0,0,L,H_);const n=Math.max(1,Math.round(L/(o.in?40:46))),st=L/n,F='#9aa7b2',FL='#d6dfe6',FD='#56616c';
 const bay=(y0,h,lo)=>{for(let i=0;i<n;i++){const a=i*st+1.5,w=st-3,k=zgH(x0+i*46,y0,111),gone=!o.in&&!lo&&o.br&&k<.1;
   if(lo){spR(q,zgH(x0+i*7,3,112)<.3?'#2a3a56':'#1a2540',a,y0,w,h);if(zgH(x0+i*9,4,113)<.34)spR(q,'rgba(255,214,140,.55)',a+2,y0+4,w-4,h*.6)}else if(!gone)spR(q,o.in?'rgba(176,214,232,.17)':'rgba(140,184,214,.17)',a,y0,w,h);
   if(gone){q.strokeStyle='rgba(220,236,250,.75)';q.lineWidth=1;q.beginPath();q.moveTo(a,y0+h*.3);q.lineTo(a+w*.22,y0+h*.5);q.lineTo(a+w*.1,y0+h);q.moveTo(a+w,y0+h*.2);q.lineTo(a+w*.8,y0+h*.34);q.lineTo(a+w*.9,y0);q.stroke()}
   else{q.fillStyle='rgba(235,245,255,.20)';q.beginPath();q.moveTo(a+w*.12,y0+h);q.lineTo(a+w*.52,y0);q.lineTo(a+w*.74,y0);q.lineTo(a+w*.34,y0+h);q.closePath();q.fill();q.beginPath();q.moveTo(a+w*.44,y0+h);q.lineTo(a+w*.84,y0);q.lineTo(a+w*.9,y0);q.lineTo(a+w*.5,y0+h);q.closePath();q.fill();
    if(!lo&&k>.9){q.strokeStyle='rgba(232,244,255,.8)';q.lineWidth=.8;const cx=a+w*.6,cy=y0+h*.45;q.beginPath();for(let j=0;j<7;j++){const e=j*.9+k*9;q.moveTo(cx,cy);q.lineTo(cx+Math.cos(e)*9,cy+Math.sin(e)*10)}q.stroke();spR(q,'#0c1020',cx-1.4,cy-1.4,3,3)}}}};
 bay(15,79);if(o.in){spR(q,'rgba(214,234,240,.42)',0,48,L,14);spR(q,'#5f93aa',0,54,L,2)}
 if(o.low){bay(112,88,1);spR(q,FD,0,100,L,12);spR(q,F,0,101,L,9);spR(q,FL,0,101,L,1.6)}
 // the frame: head, foot, a rail, a post between two panes
 spR(q,FD,0,0,L,15);spR(q,F,0,1,L,12.4);spR(q,FL,0,1,L,2);spR(q,FD,0,93,L,7);spR(q,F,0,94,L,4.4);spR(q,FL,0,94,L,1.2);if(!o.in){spR(q,FD,0,38,L,3.4);spR(q,F,0,38,L,2)}
 for(let i=0;i<=n;i++){const x=Math.min(L-3.4,Math.max(0,i*st-1.7));spR(q,FD,x,0,3.4,H_);spR(q,F,x,0,2.4,H_);spR(q,FL,x,0,.9,H_)}
 zgShade(q,L,Math.max(o.sh,.9),H_)})}
// ---------- which picture goes where ----------
// the old wing is the brick building in the west; everything right of the atrium's west wall is the tower's or the atrium's
const zgOld=(x,y)=>x<1474&&(y<1790||x<1097);
// what stands or hangs on the walls: where a bed's head is (the unit over it), the doors that are taped over, where something hangs or a leaf lies (no print there). Worked out once for a map
function zgWallThings(d){if(d._zgw)return d._zgw;const R={bed:[],seal:[],busy:[],num:[]},W=d.walls||[];
 for(const o of d.obj||[]){if(o.dc||o.fx||o.veh)continue;const r=((+o.r||0)%360+360)%360,a=r*Math.PI/180;if(o.k=='pbed')R.bed.push([o.x+100*Math.sin(a),o.y-100*Math.cos(a),Math.sin(a),-Math.cos(a)]);
  if(/^(tv_flat|xbox|sanit|dplate|exitsign|wcsign|scrubsink|hsign|bookshelf|lockrow|vending|mdrawers|labfrz|fumehood|stershelf|anesth|dirboard|kpantry|kfridge2|dishmach|drinkst|craftbench|rxshelf|giftshelf|fcab|trayrack|servline)$/.test(o.k))R.busy.push([o.x,o.y,o.k=='craftbench'?90:o.k=='hsign'?0:Math.max(26,(cmOB(o.k)||{w:40}).w*.6)])}
 for(const o of d.obj||[])if(o.fx=='alarm')R.busy.push([o.x,o.y,18]);
 for(const w of W)if(/door|garage/.test(w.s)){const hz=w.w>=w.h,l=Math.max(w.w,w.h);R.busy.push([w.x+w.w/2,w.y+w.h/2,l*1.05+6])}
 // two strips of tape that cross in front of a wall: the taped-over door in that wall
 const T=(d.paths||[]).filter(p=>p.p=='tape').map(p=>{const P=p.pts.map(q=>[p.x+q[0],p.y+q[1]]);return[(P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2]});
 for(const t of T){if(R.seal.some(s=>Math.hypot(s[0]-t[0],s[1]-t[1])<30))continue;R.seal.push(t)}
 return d._zgw=R}
// the pictures of one face, made when it is first seen: [{u0, u1, tx, k: the room's look or 'out'}]; kept with the wall, the ones not seen for long let go (zgKeep)
const ZGK={L:[],px:0,max:14e6};
function zgKeep(s,px){ZGK.L.push(s);ZGK.px+=px;if(ZGK.px>ZGK.max){const now=performance.now();ZGK.L.sort((a,b)=>(a._zgt||0)-(b._zgt||0));while(ZGK.L.length&&ZGK.px>ZGK.max*.7){const e=ZGK.L[0];if(now-(e._zgt||0)<4e3)break;ZGK.L.shift();for(const g of e._zg||[])if(g.own){ZGK.px-=g.tx.width*g.tx.height;g.tx.width=g.tx.height=0}e._zg=null}}}
function zgSegs(w,s){if(s._zg)return s._zg;const R=[],hz=Math.abs(s.bx-s.ax)>=Math.abs(s.by-s.ay),lo=hz?s.ax:s.ay,hi=hz?s.bx:s.by,L=hi-lo,sh=zgSh(s),win=/^window/.test(w.s)?w.s:null,ln=!!w.walk,gl=w.s=='glass',X=t=>(hz?t:s.ax)+s.nx*9,Y=t=>(hz?s.ay:t)+s.ny*9;
 const mx=(s.ax+s.bx)/2,my=(s.ay+s.by)/2,k0=zgRoomAt(X((lo+hi)/2),Y((lo+hi)/2)),thick=Math.min(w.x1-w.x0,w.y1-w.y0);
 if(L<=16&&!ln&&!win){const k=zgRoomAt(mx+s.nx*9,my+s.ny*9);return s._zg=[{u0:0,u1:1,tx:zgEnd(Math.max(2,Math.round(L)),zgOld(mx,my),sh),k}]}
 if(L<=16)return s._zg=[{u0:0,u1:1,tx:zgEnd(Math.max(2,Math.round(L)),zgOld(mx,my),sh),k:'end'}];
 if(gl){const tx=zgGlass(Math.round(L),Math.round(lo),{sh,in:thick<14,br:my>3300});s._zg=[{u0:0,u1:1,tx,k:k0,own:1}];zgKeep(s,tx.width*tx.height);return s._zg}
 // where the room beyond changes along the wall
 const C=[lo,hi];for(const r of ZGROOM)for(const e of hz?[r[1],r[3]]:[r[2],r[4]])if(e>lo+5&&e<hi-5&&!C.some(q=>Math.abs(q-e)<5)&&zgRoomAt(X(e-4),Y(e-4))!=zgRoomAt(X(e+4),Y(e+4)))C.push(e);C.sort((a,b)=>a-b);
 for(let i=0;i+1<C.length;i++){const a=C[i],b=C[i+1],m=(a+b)/2,k=zgRoomAt(X(m),Y(m)),p=R[R.length-1];if(p&&p.k==k){p.b=b;continue}R.push({a,b,k})}
 const D=(typeof CMOB!='undefined'&&CMOB.length&&HS._zgd)||null,T=D?zgWallThings(D):{bed:[],seal:[],busy:[]};let px=0;
 for(const e of R){e.u0=(e.a-lo)/L;e.u1=(e.b-lo)/L;const l=Math.max(2,Math.round(e.b-e.a)),x0=Math.round(e.a),old=zgOld(X((e.a+e.b)/2)-s.nx*18,Y((e.a+e.b)/2)-s.ny*18);e.own=1;
  if(e.k=='out'){e.tx=zgOutside(l,x0,{old:w.s=='brick'||old,sh,win:!!win,lit:0,low:'none'})}
  // the old wing's brick shows in the glass atrium and on the skybridge: it was the outside of that house
  else if((e.k=='atrium'||e.k=='sky')&&(w.s=='brick'||win&&old))e.tx=zgOutside(l,x0,{old:1,sh,win:!!win,lit:1,low:'none',dirt:0});
  else{const at=(q,dd)=>{const u=hz?q[0]:q[1],v=hz?(q[1]-s.ay)*s.ny:(q[0]-s.ax)*s.nx;return u>e.a&&u<e.b&&v>-22&&v<dd?u-e.a:null},bed=[],pic=[],seal=[];
   if((ZGLOOK[e.k]||{}).head&&!ln&&!win)for(const b of T.bed){const u=at(b,40);if(u!=null&&(b[2]*s.nx+b[3]*s.ny)<-.5&&u>36&&u<l-36)bed.push(u)}
   if(!ln&&!win)for(const t of T.seal){const u=at(t,40);if(u!=null&&u>30&&u<l-30&&(hz?(t[1]-s.ay)*s.ny:(t[0]-s.ax)*s.nx)>0)seal.push(u)}
   // prints and notices on long bare stretches, where nothing hangs or stands
   if(!ln&&!win&&l>70&&!/^(or|kitchen|morgue|seal|chapel|gift|wc|bath|stairO|stairT)$/.test(e.k)){const K=/^hall|erh|er$/.test(e.k)?['board','hands','exit','print','quiet','hands']:e.k=='atrium'?['print','exit']:/^(records|lounge|pat|station)$/.test(e.k)?['clock','print','board']:['hands','clock','exit'];
    for(let i=0,n=Math.floor(l/150)+(l%150>90?1:0);i<n;i++){const u=(i+.5)*l/n+(zgH(x0+i,l,121)-.5)*40,gx=hz?e.a+u:s.ax,gy=hz?s.ay:e.a+u,kk=K[Math.floor(zgH(x0+i*7,l,122)*K.length)];if(u<26||u>l-50||seal.some(z=>Math.abs(z-u)<60)||bed.some(z=>Math.abs(z-u)<60)||T.busy.some(b=>Math.hypot(b[0]-gx,b[1]-gy)<b[2]+34))continue;pic.push([kk,Math.round(u-12)])}}
   const num=/^stair/.test(e.k)&&!ln&&!win&&l>90&&s.ny>.5?'3':'';
   e.tx=zgInside(e.k,l,x0,{win,ln,rail:w.c||null,sh,old,bed,pic,seal,num})}
  px+=e.tx.width*e.tx.height}
 zgKeep(s,px);return s._zg=R}
function zgWall(g,s,t0,t1,L,pr,Q,w){s._zgt=performance.now();for(const e of zgSegs(w,s))if(e.tx.width)mnTexFace(g,e.tx,s,e.u0,e.u1,t0,t1,pr)}
PVWMAT[ZGID]=(w,s)=>PVLOW[w.s]||!zgCan()?null:zgWall;zgWall.over=()=>{};
PVWPM[ZGID]={cap:{hwall:'#8f979e',brick:'#93725f',concrete:'#9ba2a8',window:'#9aa1a6',window_x:'#93725f',glass:'#aab6c0',door:'#8f979e',sdoor:'#8f979e',sdoor2:'#8f979e',autodoor:'#aab6c0'},
 glass:(g,s,H,L,pr,Q,ln,w)=>zgCan()?zgWall(g,s,0,H,L,pr,Q,w):Q(0,1,0,H,'rgba(150,190,210,.55)')};
// a doorway: the piece of wall over it; a hideout's, until it opens (world/hideout.js): its two leaves shut and chained
for(const k of['sdoor','sdoor2'])PVWPM[ZGID][k]=(g,s,H,L,pr,Q,ln,w)=>{const l=Math.round(Math.abs(s.bx-s.ax)+Math.abs(s.by-s.ay)),lk=typeof hdLock=='function'&&hdLock(w.w);if(lk&&l>16&&zgCan())mnTexFace(g,zgShutTx(l),s,0,1,0,.8*H,pr);else if(lk)Q(0,1,0,.8*H,pvSh('#7f8b95',L));if(zgCan())zgWall(g,s,.8*H,H,L,pr,Q,w);else Q(0,1,.8*H,H,pvSh(s.col,L))};
const zgShutTx=L=>zgTx('shut'+L,L,100,q=>{const n=L>70?2:1,w=L/n;spR(q,'#1a1e26',0,20,L,80);for(let i=0;i<n;i++){const a=i*w;spR(q,'#8a96a0',a+1,21,w-2,79);spR(q,'#b4bfc8',a+1,21,w-2,1.6);spR(q,'#1c2436',a+w/2-5,28,10,24);spR(q,'rgba(150,180,214,.3)',a+w/2-4,29,2.6,22);spR(q,'#b9c4cc',a+3,82,w-6,14)}
 if(n>1){for(const d of[-9,5])spR(q,'#d8dfe4',L/2+d,56,4,14);q.strokeStyle='#3a3f48';q.lineWidth=2.6;q.beginPath();q.moveTo(L/2-8,62);q.quadraticCurveTo(L/2,72,L/2+8,62);q.moveTo(L/2-8,65);q.quadraticCurveTo(L/2,58,L/2+8,66);q.stroke();spR(q,'#c8a030',L/2-3,64,7,7);spR(q,'#6a5010',L/2-.4,67,1.6,2.4)}else spR(q,'#d8dfe4',L-10,56,4,14)});

// ================= the doors =================
// The open doors (wall styles sdoor and sdoor2, world/doors.js) with this hospital's own leaves. Old wing: honey-coloured wood with a wired-glass window; tower: pale laminate with a tall window; both with a steel
// kick plate and a push plate. They lie flat on the wall beside their doorway, on the side where nothing hangs or stands
const zgLeafTx=(hl,old,red)=>zgTx('lf'+(hl?1:0)+(old?1:0)+(red?1:0),30,80,q=>{const W=old?['#a9713c','#7c4e26','#4e3018','#c58d54']:red?['#b9c3ca','#8d99a3','#4e5963','#dbe3e8']:['#c3cdd4','#95a2ac','#525e69','#e2eaee'],X=(c,x,y,w,h)=>spR(q,c,hl?x:30-x-w,y,w,h);
 spR(q,W[2],0,0,30,80);X(W[0],1,1,28,78);if(old)for(let i=0;i<9;i++)X(i%2?'rgba(70,36,14,.25)':'rgba(255,214,160,.16)',2+i*3,2,1.2,76);X(W[3],1,1,28,1.6);X(W[1],1,77,28,2);
 // the window toward the handle's side, a sign on the staff doors
 X(W[2],14,8,10,30);X('#22304a',15,9,8,28);X('rgba(170,200,232,.45)',16,10,2.2,26);if(old)for(let y=12;y<36;y+=5)X('rgba(200,220,240,.28)',15,y,8,.8);if(red){X('#c8281e',3,14,9,8);X('#fff',4.4,17,6,1.8)}
 // kick plate, push plate and handle, hinges
 X('#a9b4bd',2,62,26,14);X('#dfe6ea',2,62,26,1.4);X('#7b8791',2,75,26,1);X('#c9d2d8',24,40,4,12);X('#5a656f',25,43,2.4,6);for(const y of[7,38,69])X('#59636d',0,y,2,5)});
function zgDoorDraw(f,g,c,pr){if(hdLock(f.w.w))return;const W_=(u,off)=>f.hz?[u,f.pl+off*f.sd]:[f.pl+off*f.sd,u],lf=f.hz?-f.sd:f.sd,ga=g.globalAlpha,bk=f.hz&&f.sd<0&&c.y>f.pl,old=f._old,red=f._red;for(const[hx,ex]of f.lv){const side=ex<hx?f.lo:f.hi;g.globalAlpha=ga*(bk?1:(side&&side.al)||1);const hl=(ex<hx)==(lf>0),H0=W_(hx,1),F0=W_(ex,1),d=Math.sign(ex-hx),e0=W_(ex-d*.4,3.6),h0=W_(hx,3.6);
  // its thickness first (top and free edge), then its face, a hair in front of the wall
  pvPoly(g,[pr(h0[0],h0[1],80),pr(e0[0],e0[1],80),pr(F0[0],F0[1],80),pr(H0[0],H0[1],80)],old?'#c58d54':'#e2eaee');pvPoly(g,[pr(F0[0],F0[1],0),pr(e0[0],e0[1],0),pr(e0[0],e0[1],80),pr(F0[0],F0[1],80)],old?'#5a381c':'#5f6b76');const Lp=hl?h0:e0,Rp=hl?e0:h0;pvFaceH(g,zgLeafTx(hl,old,red),[0,0,30,80],Lp,Rp,0,80,pr)}g.globalAlpha=ga}
// ---------- automatic doors: two glass leaves on a track that slide aside when somebody comes near, zombies too ----------
const ZGAD={near:92,rate:5.2};   // from how near they open (px from the doorway's middle), how fast (1/s)
const zgAutoTx=(w,hl)=>zgTx('ad'+w+(hl?1:0),w,80,q=>{q.clearRect(0,0,w,80);spR(q,'rgba(168,208,230,.24)',2,2,w-4,74);q.fillStyle='rgba(238,248,255,.26)';q.beginPath();q.moveTo(w*.2,78);q.lineTo(w*.62,2);q.lineTo(w*.86,2);q.lineTo(w*.44,78);q.closePath();q.fill();
 const F='#a7b3bd',L='#e2eaef',D='#5a6570';for(const[x,y,a,b]of[[0,0,w,3],[0,72,w,8],[0,0,3,80],[w-3,0,3,80]]){spR(q,F,x,y,a,b)}spR(q,L,0,0,w,1.2);spR(q,L,0,72,w,1.4);spR(q,D,0,78.4,w,1.6);const e=hl?w-1.4:0;spR(q,D,e,0,1.4,80);spR(q,'#c8281e',hl?w-9:4,34,5,5);spR(q,'#2f9a5c',hl?w-9:4,41,5,3)});
function zgAutoK(f){const t=performance.now()/1000,dt=f._t==null?1:Math.min(.1,Math.max(0,t-f._t));f._t=t;let on=0;const r=ZGAD.near+f.l/2;for(const p of PL)if(p&&!p.dead&&Math.hypot(p.x-f.mx,p.y-f.my)<r){on=1;break}if(!on)for(const z of zs)if(z.hp>0&&Math.abs(z.x-f.mx)<r&&Math.abs(z.y-f.my)<r){on=1;break}
 if(!on)for(const b of bs)if(Math.abs(b.x-f.mx)<r*.7&&Math.abs(b.y-f.my)<r*.7){on=1;break}f.k_=f.k_==null?on:cl(f.k_+(on?1:-1)*dt*ZGAD.rate,0,1);return f.k_}
function zgAutoItem(w,roofAt){const hz=w.x1-w.x0>=w.y1-w.y0,a0=hz?w.x0:w.y0,a1=hz?w.x1:w.y1,m=(a0+a1)/2,pl=hz?(w.y0+w.y1)/2:(w.x0+w.x1)/2;
 return{hz,a0,a1,l:a1-a0,pl,w,auto:1,_sol:false,r:roofAt(hz?m:w.x0,hz?w.y0:m,12)||null,mx:hz?m:pl,my:hz?pl:m,fy:hz?pl+2:w.y1,fp:[hz?[a0,pl-2,a1,pl+2]:[pl-2,a0,pl+2,a1]],ak(){return'|a'+Math.round(zgAutoK(this)*14)+((w.al)||1).toFixed(2)},dr:zgAutoDraw}}
function zgAutoDraw(f,g,c,pr){const ga=g.globalAlpha,k=Math.round((f.k_||0)*14)/14,h=f.l/2,at=(u,o,z)=>f.hz?pr(u,f.pl+o,z):pr(f.pl+o,u,z);g.globalAlpha=ga*((f.w.al)||1);
 // the track in the floor, a strip of steel
 pvPoly(g,[at(f.a0,-3,0),at(f.a1,-3,0),at(f.a1,3,0),at(f.a0,3,0)],'rgba(150,162,172,.55)');pvPoly(g,[at(f.a0,-.7,0),at(f.a1,-.7,0),at(f.a1,.7,0),at(f.a0,.7,0)],'rgba(30,36,44,.6)');
 const vis=1-k*.86,tw=Math.max(8,Math.round(h)),n=Math.max(2,Math.round(tw*vis));for(const e of[0,1]){const u0=e?f.a1-h*vis:f.a0,u1=e?f.a1:f.a0+h*vis,tx=zgAutoTx(tw,!e),sx=e?0:tw-n,A=f.hz?[u0,f.pl]:[f.pl,u1],B=f.hz?[u1,f.pl]:[f.pl,u0];
  // (the leaf's outer part is behind the wall or the glass beside the opening: only the part of its picture that is in the opening)
  const flip=!f.hz&&c.x<f.pl;pvFaceH(g,tx,[f.hz?sx:e?tw-n-sx:sx,0,n,80],flip?B:A,flip?A:B,0,80,pr)}g.globalAlpha=ga}

// ================= the level below, in the tilted view =================
// The engine's level below (world/lower-level.js) is the painted ground, made smaller about the middle of the screen: right for a camera straight overhead. This map's camera is tilted, so here it lies ZGD
// under the floor in the same projection as everything else (pr at height -ZGD): the ground slides the way the walls lean, the facades that look south and to the middle run on down to it with the storey
// below painted on them, and what stands there stands: the same 3D models as anywhere, seen from ZGD higher up, trees with their crowns in the air. Lights below move with their ground.
const ZGD=110;   // one floor: 1/(1+.11), the size lowS() gives one floor
const zgLowOn=()=>zgOn()&&HS.PV&&HS.LOW&&HS.LOW.zg,zgEye=()=>{const V=HS.PV;return{x:cam.x+W/2,y:cam.y+H/2+(V&&V.z?0:PVK),Z:V&&V.z||PVZ}};
// a picture on an upright plane, along x at y = e (hz) or along y at x = e, from height h1 (its row r0) down to h0; in bands of whole screen pixels
function zgLay(g,tx,hz,e,a0,a1,h0,h1,r0,c,n=4){const Z=c.Z,cb=hz?c.y:c.x,ca=hz?c.x:c.y,sc=h=>1/(1-h/Z),pos=h=>cb+(e-cb)*sc(h),hOf=p=>Z*(1-(e-cb)/(p-cb)),al=(v,h)=>ca+(v-ca)*sc(h),P0=Math.round(pos(h0)),P1=Math.round(pos(h1)),d=P1<P0?-1:1,tw=tx.width,m=(a0+a1)/2;if(P0==P1||!tw)return;
 const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;for(let p=P0;p!=P1;){let q=p+d*n;if((P1-q)*d<0)q=P1;const ha=p==P0?h0:cl(hOf(p),h0,h1),hb=q==P1?h1:cl(hOf(q),h0,h1),va=r0+(h1-ha),vb=r0+(h1-hb),hm=(ha+hb)/2;if(va-vb>.02){const A0=al(a0,hm),A1=al(a1,hm),ux=(A1-A0)/tw,sh=(al(m,ha)-al(m,hb))/(va-vb),sv=(p-q)/(va-vb),vm=(va+vb)/2;g.save();
   if(hz)g.transform(ux,0,sh,sv,A0-sh*vm,q-sv*vb);else g.transform(0,ux,sv,sh,q-sv*vb,A0-sh*vm);g.drawImage(tx,0,vb,tw,va-vb,0,vb,tw,va-vb);g.restore()}p=q}g.imageSmoothingEnabled=sm}
// ---------- trees seen from above: a trunk, a crown of leafy clumps at their own heights; each kind [trunk's top, width, colours, clumps [dx, dy, h, r]…] ----------
const ZGLEAF={oak:['#2c7336','#3c9248','#1c4f26'],birch:['#7db53a','#a2d455','#4f7a22'],maple:['#c8642a','#e88f45','#83381a'],willow:['#3f8a4a','#62ad62','#24582e']};
const zgClump=(k,r,v)=>zgTx('lf'+k+r+'|'+v,r*2+6,r*2+6,q=>{const[b,l,d]=ZGLEAF[k],m=r+3,n=26;q.fillStyle='#10180f';q.beginPath();for(let i=0;i<=n;i++){const a=i/n*6.283,e=r+1.6+(zgH(i%n,v,201)-.5)*3.4;i?q.lineTo(m+Math.cos(a)*e,m+Math.sin(a)*e):q.moveTo(m+Math.cos(a)*e,m+Math.sin(a)*e)}q.fill();
 q.fillStyle=d;q.beginPath();for(let i=0;i<=n;i++){const a=i/n*6.283,e=r+(zgH(i%n,v,201)-.5)*3.4;i?q.lineTo(m+Math.cos(a)*e,m+Math.sin(a)*e):q.moveTo(m+Math.cos(a)*e,m+Math.sin(a)*e)}q.fill();
 q.fillStyle=b;q.beginPath();q.arc(m-r*.1,m-r*.14,r*.84,0,7);q.fill();for(let i=0;i<r*3.2;i++){const a=zgH(i,v,202)*6.283,e=Math.sqrt(zgH(i,v,203))*r*.92,x=m+Math.cos(a)*e,y=m+Math.sin(a)*e,up=(x-m)*.6+(y-m)<-r*.18;q.fillStyle=up?l:zgH(i,v,204)<.5?d:pcSh(b,.86);q.fillRect(x-1.2,y-.8,2.6,1.7)}
 q.fillStyle=pcSh(l,1.16);for(let i=0;i<r*.6;i++){const a=3.6+zgH(i,v,205)*1.5,e=r*(.2+zgH(i,v,206)*.5);q.fillRect(m+Math.cos(a)*e,m+Math.sin(a)*e,2,1.4)}});
const ZGTREE={oak_b:{c:'oak',t:46,w:9,tc:'#5b4029',B:[[-25,-9,60,19],[25,-9,60,19],[0,-22,62,18],[-18,13,60,18],[19,13,60,18],[0,2,70,24],[-10,-9,84,17],[12,-5,86,16],[1,5,94,14]]},oak:{c:'oak',t:34,w:7,tc:'#5b4029',B:[[-15,-6,46,14],[15,-6,46,14],[0,11,46,14],[0,-3,58,17],[-3,-1,70,11]]},
 maple:{c:'maple',t:32,w:6,tc:'#5a3a26',B:[[-12,-5,42,12],[12,-5,42,12],[0,9,42,13],[0,-3,54,14],[1,-1,68,9]]},birch:{c:'birch',t:50,w:5,tc:'#d9d6cb',B:[[-8,-4,52,11],[9,-2,54,10],[0,6,56,11],[0,-1,68,11],[1,0,82,8]]},
 willow:{c:'willow',t:42,w:8,tc:'#544131',str:1,B:[[-20,-7,58,16],[20,-7,58,16],[0,14,58,17],[0,-10,66,19],[0,0,78,15]]}};
function zgTree(g,t,pr){const o=t.o,T=t.T,x=o.x,y=o.y,p0=pr(x,y,-ZGD),p1=pr(x,y,-ZGD+T.t+10),w=T.w;g.fillStyle='#120d0c';g.beginPath();g.moveTo(p0[0]-w*.72-1,p0[1]);g.lineTo(p0[0]+w*.72+1,p0[1]);g.lineTo(p1[0]+w*.4+1,p1[1]);g.lineTo(p1[0]-w*.4-1,p1[1]);g.fill();g.fillStyle=T.tc;g.beginPath();g.moveTo(p0[0]-w*.6,p0[1]-1);g.lineTo(p0[0]+w*.6,p0[1]-1);g.lineTo(p1[0]+w*.36,p1[1]);g.lineTo(p1[0]-w*.36,p1[1]);g.fill();
 if(T.c=='birch'){g.fillStyle='#2a2a2e';for(let i=1;i<6;i++){const q=pr(x,y,-ZGD+i*8);g.fillRect(q[0]-1.6+(i%2),q[1],2.4,1)}}
 // a willow's hanging twigs, all round under its crown
 if(T.str){g.lineWidth=1.6;for(let i=0;i<30;i++){const a=i/30*6.283,e=25+zgH(i,x,211)*7,q0=pr(x+Math.cos(a)*e,y+Math.sin(a)*e*.8,-ZGD+62),q1=pr(x+Math.cos(a)*(e+3),y+Math.sin(a)*(e+3)*.8,-ZGD+20+zgH(i,x,212)*16);g.strokeStyle=ZGLEAF.willow[i%3];g.beginPath();g.moveTo(q0[0],q0[1]);g.lineTo(q1[0],q1[1]);g.stroke()}}
 T.B.forEach((b,i)=>{const s=1/(1-(b[2]-ZGD)/PVZ),q=pr(x+b[0],y+b[1],b[2]-ZGD),sp=zgClump(T.c,b[3],(i+Math.round(x))%3),d=sp.width*s;g.drawImage(sp,q[0]-d/2,q[1]-d/2,d,d)})}
// ---------- the storey below, painted on the faces that run down to it ----------
// k: brick | conc | glass | bridge (the skybridge: only its slab, then the dark under it); en: [middle, half width, words] an entrance in it
function zgBelow(L,x0,k,sh,en){return pvvMk(L,ZGD,q=>{const sd=x0+91;if(k=='brick'||k=='conc'){const t=zgOutside(L,x0,{old:k=='brick',sh:1,win:0,low:1,dirt:1});q.drawImage(t,0,-100);t.width=0}
 else if(k=='glass'){const t=zgGlass(L,x0,{low:1,sh:1});spR(q,'#0f1626',0,0,L,ZGD);q.drawImage(t,0,-100);t.width=0}
 else{const G=q.createLinearGradient(0,16,0,ZGD);G.addColorStop(0,'#05080c');G.addColorStop(1,'#141d19');q.fillStyle=G;q.fillRect(0,0,L,ZGD);for(let i=0;i<L/7;i++)spR(q,'rgba(60,88,60,.22)',zgH(i,sd,221)*L,70+zgH(i,sd,222)*38,3,2);for(let i=0;i*214<L+214;i++){const x=i*214+60-(x0%214);spR(q,'#23282c',x,14,30,ZGD);spR(q,'#4a5156',x,14,8,ZGD);spR(q,'#33393d',x+8,14,14,ZGD)}
  spR(q,'#6d757c',0,0,L,16);spR(q,'#a5afb7',0,0,L,2);spR(q,'#4c545b',0,13,L,3);for(let i=Math.floor(x0/46);i*46<x0+L;i++)spR(q,'rgba(30,36,42,.5)',i*46-x0,2,1,11)}
 if(en){const[m,h,t,c]=en,w=h*2;spR(q,'#0c1220',m-h-4,20,w+8,90);const n=Math.max(2,Math.round(w/34)),st=w/n;for(let i=0;i<n;i++){const a=m-h+i*st;spR(q,i%3==1?'#0a0e18':'rgba(255,224,164,.88)',a+2,34,st-4,76);if(i%3!=1){spR(q,'rgba(255,250,226,.6)',a+4,38,st-8,24);spR(q,'rgba(90,70,40,.5)',a+4,86,st-8,24)}spR(q,'#8a96a0',a,30,2.4,80)}spR(q,'#8a96a0',m-h-4,30,w+8,4);
  spR(q,'#14161c',m-h-2,14,w+4,17);spR(q,c||'#c8281e',m-h-1,15,w+2,15);const k_=Math.min(3,Math.floor((w-8)/(t.length*4)));tpWords(q,t,m,17,'#fff6ea',Math.max(1,k_),2)}
 // the shade a wall throws on itself near the ground
 const G=q.createLinearGradient(0,40,0,ZGD);G.addColorStop(0,'rgba(8,10,22,0)');G.addColorStop(1,'rgba(8,10,22,.42)');q.fillStyle=G;q.fillRect(0,40,L,ZGD-40);zgShade(q,L,sh,ZGD)})}
const ZGENT=[[1824,3336,118,'MAIN ENTRANCE','#24508c'],[3600,3464,88,'EMERGENCY','#c8281e']];   // the doors down there: under the main stairs, under the canopy
// what stands below, taken out of the painted ground as the map is built (cmBuild → lowMake)
{const m0=lowMake;lowMake=(g,LS)=>{const pd=PVMD;if(!(pd&&pd.id==ZGID&&pd.pv&&zgCan()))return m0(g,LS);const R=LS.R,on=vRec.on,Q=PVPQ;vRec.on=0;PVPQ=[];const T=[];g.save();
 try{g.beginPath();for(const r of R)g.rect(r[0],r[1],r[2],r[3]);g.clip();for(const it of cmDrawList(LS.L,0)){const o=it.o;
   if(it.t=='o'&&!o.veh&&!o.dc&&!o.fx&&ZGTREE[o.k]){T.push({o,T:ZGTREE[o.k],fy:o.y+2});g.save();g.fillStyle='rgba(6,10,18,.34)';g.beginPath();g.ellipse(o.x+9,o.y-2,ZGTREE[o.k].B[0][3]*2.1,ZGTREE[o.k].B[0][3]*1.6,0,0,7);g.fill();g.restore();continue}
   if(it.t=='o'&&!o.dc&&!o.fx&&pvPropAdd(g,o))continue;cmPaintIt(g,o,it.t)}}
 finally{g.restore();vRec.on=on}const P_=PVPQ.filter(m=>m.v3);PVPQ=Q;
 // (its lights: worked out from everything that stands there, lamps too)
 const LT_=cmLightData(LS.L),C=cmFxData(LS.L),Lo={R,s:LS.s,zg:1,L:LT_?LT_.L:[],A:(C?C.A:[]).filter(it=>it.o.fx!='siren'),T,P:P_.map(m=>({m,M:m.v3,fy:m.y2,fx:m.src&&m.src.veh?LS.L.obj.filter(o=>o.fx=='siren'&&Math.hypot(o.x-m.src.x,o.y-m.src.y)<70):[]}))};
 // the faces that run down: every wall side that looks at a box and south, west or east
 const F=[];for(const w of LS.B.walls){const S_=CMWI[w.s];if(!(w.w>0&&w.h>0)||S_&&S_.hid)continue;const hz=w.w>=w.h;for(const sd of hz?[1]:[-1,1]){const e=hz?w.y+w.h:sd<0?w.x:w.x+w.w;if(!(hz?lowIn(R,w.x+w.w/2,e+4):lowIn(R,e+sd*4,w.y+w.h/2)))continue;const a=hz?w.x:w.y,b=hz?w.x+w.w:w.y+w.h,br=hz&&w.y>600&&w.y<660,ol=hz?e<800&&w.x<1470||w.y>3600:sd>0&&e<1500,
   k=br?'bridge':/^glass$/.test(w.s)?'glass':w.s=='brick'||/^window/.test(w.s)&&(ol||e<1500)?'brick':'conc',en=ZGENT.find(q=>hz&&Math.abs(q[1]-e)<6&&q[0]-q[2]-4>=a&&q[0]+q[2]+4<=b);F.push({hz,sd,e,a,b,k,st:w.s,en:en?[en[0]-a,en[2],en[3],en[4]]:null})}}
 // stretches of one kind in one line are one picture (windows and wall alike: the storey below has its own windows)
 F.sort((p,q)=>p.hz-q.hz||p.e-q.e||p.sd-q.sd||p.a-q.a);const J=[];for(const f of F){const p=J[J.length-1];if(p&&p.hz==f.hz&&p.e==f.e&&p.sd==f.sd&&p.k==f.k&&Math.abs(p.b-f.a)<2&&f.b-p.a<900&&!p.en&&!f.en)p.b=f.b;else J.push({...f})}Lo.F=J;return Lo}}
{const l0=lowLights;lowLights=S_=>{if(!zgLowOn())return l0(S_);const Lo=HS.LOW,c=zgEye(),s=1/(1+ZGD/c.Z),P=(x,y)=>[c.x+(x-c.x)*s,c.y+(y-c.y)*s];for(const q of Lo.L){const p=P(q.x,q.y);if(p[0]<cam.x-q.r||p[0]>cam.x+W+q.r||p[1]<cam.y-q.r||p[1]>cam.y+H+q.r)continue;const o=Object.assign({},q,{x:p[0],y:p[1],r:q.r*s,vis:0,cr:Lo.R});if(q.rect){const a=P(q.rect[0],q.rect[1]);o.rect=[a[0],a[1],q.rect[2]*s,q.rect[3]*s]}S_.push(o)}}}
{const d0=lowDraw;lowDraw=()=>zgLowOn()?zgLowDraw():d0()}
// one piece down there: its own picture, moved with the ground as the camera moves and painted again when what is left wrong reaches a pixel
const ZGLB={n:0};
function zgLowPiece(g,e,c,pr){const M=e.M,m=e.m,H_=Math.max(M.H||0,M.zt||0),s0=1/(1+ZGD/c.Z),s1=1/(1+(ZGD-H_)/c.Z);let a=1e9,b=1e9,x1=-1e9,y1=-1e9;for(const x of[m.x-4,m.x+m.w+4])for(const y of[m.y-4,m.y+m.h+4])for(const h of[0,H_+4]){const p=pr(x,y,h-ZGD);a=Math.min(a,p[0]);b=Math.min(b,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}if(x1<cam.x||a>cam.x+W||y1<cam.y||b>cam.y+H)return;
 const eye={x:c.x,y:c.y},dr=q=>M.draw(q,eye,c.Z+ZGD,(x,y,h)=>pr(x,y,h-ZGD));if(M.live){dr(g);return}
 const v=Math.max(0,PL.indexOf(P)),S_=e.S||(e.S=[]);let q=S_[v];const mv=q?Math.hypot(c.x-q.cx,c.y-q.cy):1e9,er=mv*(s1-s0)/2,k=1-(s0+(s1-s0)*.45);
 if(!q||er>=4||er>=1&&ZGLB.n<4){ZGLB.n++;const X0=Math.floor(a)-2,Y0=Math.floor(b)-2,w=Math.ceil(x1)+2-X0,h=Math.ceil(y1)+2-Y0;if(!q)q=S_[v]={cv:document.createElement('canvas')};if(q.cv.width<w||q.cv.height<h){q.cv.width=Math.max(q.cv.width,w);q.cv.height=Math.max(q.cv.height,h)}const G=q.cv.getContext('2d');G.setTransform(1,0,0,1,0,0);G.clearRect(0,0,q.cv.width,q.cv.height);G.setTransform(1,0,0,1,-X0,-Y0);G.imageSmoothingEnabled=false;try{dr(G)}catch(er_){}Object.assign(q,{x:X0,y:Y0,w,h,cx:c.x,cy:c.y})}
 g.drawImage(q.cv,0,0,q.w,q.h,Math.round(q.x+(c.x-q.cx)*k),Math.round(q.y+(c.y-q.cy)*k),q.w,q.h)}
// an ambulance's or a fire engine's lamps turning, on its roof
function zgLowSiren(g,e,pr){const v=cmVeh(e.m.src),t=performance.now()/1000;for(const o of e.fx){const ph=cmR(o,0,63),k=Math.floor(t*6+ph*6)%4,Fr=pvvFrame(v.x,v.y,[Math.cos(v.a),Math.sin(v.a)],v.L),B=e.M.vl&&e.M.vl.bar||[v.L*.72,v.W/2-4,e.M.H];for(const[u,on]of[[-1,k%2==0],[1,k%2==1]])if(on){const p=Fr.W3(B[0],u*B[1]*.55,B[2]),q=pr(p[0],p[1],p[2]-ZGD);g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.8;g.drawImage(tpGlowPic('#ff2a1a'),q[0]-30,q[1]-30,60,60);g.restore();g.fillStyle='#ffd0c0';g.fillRect(Math.round(q[0])-2,Math.round(q[1])-2,4,3)}}}
// beyond the map's north edge the ground goes on: the pavement and the street behind the courtyard
const zgStreet=()=>zgTx('street',1300,150,q=>{spR(q,'#25282e',0,0,1300,150);for(let i=0;i<900;i++)spR(q,i%2?'rgba(255,255,255,.035)':'rgba(0,0,0,.12)',zgH(i,1,231)*1300,zgH(i,2,232)*110,3,2);for(let x=10;x<1300;x+=64)spR(q,'#a8a06a',x,46,34,3);spR(q,'#8d8f90',0,108,1300,5);spR(q,'#b4b6b6',0,108,1300,1.4);spR(q,'#6e7275',0,113,1300,37);for(let x=0;x<1300;x+=36)spR(q,'rgba(20,22,28,.4)',x,113,1,37)});
function zgLowDraw(){const Lo=HS.LOW;if(!BG||!BG.width)return;const x0=cam.x,y0=cam.y,x1=x0+W,y1=y0+H,V=Lo.R.filter(r=>r[0]<x1&&r[0]+r[2]>x0&&r[1]<y1&&r[1]+r[3]>y0);if(!V.length)return;const c=zgEye(),s=1/(1+ZGD/c.Z),pr=(x,y,h)=>{const k=1/(1-h/c.Z);return[c.x+(x-c.x)*k,c.y+(y-c.y)*k]},src=BGL||BG,k=BGL?BGL.k:1,on=vRec.on;vRec.on=0;ZGLB.n=0;X.save();
 try{X.beginPath();for(const r of V)X.rect(r[0],r[1],r[2],r[3]);X.clip();X.fillStyle='#14181f';X.fillRect(x0,y0,W,H);
  X.save();X.translate(c.x,c.y);X.scale(s,s);X.translate(-c.x,-c.y);const ux=x=>c.x+(x-c.x)/s,uy=y=>c.y+(y-c.y)/s,wx=Math.max(0,ux(x0)-2),wy=Math.max(0,uy(y0)-2),wx1=Math.min(WW,ux(x1)+2),wy1=Math.min(WH,uy(y1)+2);
  if(wx1>wx&&wy1>wy){const sm=X.imageSmoothingEnabled;X.imageSmoothingEnabled=true;X.drawImage(src,wx*k,wy*k,(wx1-wx)*k,(wy1-wy)*k,wx,wy,wx1-wx,wy1-wy);X.imageSmoothingEnabled=sm}if(uy(y0)<0)X.drawImage(zgStreet(),1400,-150);
  const t=performance.now()/1000;for(const it of Lo.A){if(!it.f.anim)continue;X.save();try{fxTurn(X,it.o);it.f.anim(it.o,t)}finally{X.restore()}}X.restore();
  // the ground darkens toward the walls round it; then the faces that run down to it, the far ones first
  const sh=(f,d)=>{const A=f.hz?[f.a,f.e]:[f.e,f.a],B=f.hz?[f.b,f.e]:[f.e,f.b],p=pr(A[0],A[1],-ZGD),q=pr(B[0],B[1],-ZGD),nx=f.hz?0:f.sd*d,ny=f.hz?f.sd*d:0,G=X.createLinearGradient(p[0],p[1],p[0]+nx,p[1]+ny);G.addColorStop(0,'rgba(4,6,14,.55)');G.addColorStop(1,'rgba(4,6,14,0)');X.fillStyle=G;X.beginPath();X.moveTo(p[0],p[1]);X.lineTo(q[0],q[1]);X.lineTo(q[0]+nx,q[1]+ny);X.lineTo(p[0]+nx,p[1]+ny);X.fill()};
  const FC=Lo.F.filter(f=>(f.hz?f.e>y0-130&&f.e<y1+130&&f.b>x0-140&&f.a<x1+140:f.e>x0-130&&f.e<x1+130&&f.b>y0-140&&f.a<y1+140)&&(f.hz?c.y>f.e:(c.x-f.e)*f.sd>0));for(const f of FC)sh(f,46);
  for(const f of FC.sort((p,q)=>q.hz-p.hz)){if(!f.tx)f.tx=zgBelow(Math.round(f.b-f.a),Math.round(f.a),f.k,f.hz?1:f.sd<0?.9:.78,f.en);zgLay(X,f.tx,f.hz,f.e,f.a,f.b,-ZGD,0,0,c)}
  // what stands there, back to front
  const L=[];for(const e of Lo.P)L.push(e);for(const e of Lo.T){const p=pr(e.o.x,e.o.y,-ZGD);if(p[0]>x0-70&&p[0]<x1+70&&p[1]>y0-20&&p[1]<y1+110)L.push(e)}L.sort((a,b)=>a.fy-b.fy);const sm=X.imageSmoothingEnabled;X.imageSmoothingEnabled=false;
  for(const e of L){if(e.T){zgTree(X,e,pr);continue}zgLowPiece(X,e,c,pr);if(e.fx.length)zgLowSiren(X,e,pr)}X.imageSmoothingEnabled=sm;
  // a little air between
  X.fillStyle='rgba(16,26,48,.20)';X.fillRect(x0,y0,W,H)}finally{X.restore();vRec.on=on}}

// ================= the light on the walls =================
// The map's light is worked out on the floor (kit-lighting.js). On the screen a standing wall covers the floor of the room behind it, and so it showed that room's light: a dark hall's wall glowed with the ward
// behind it. Here every wall face in view gets the light that falls on the floor at its own foot, worked out once a face from the map's lamps (zgProf), the ones that blink or fail added as they are now, the
// players' headlamps too; a face in a room without power stays dark. Window panes show the night, the tops of the walls a little of what lies beside them.
const zgFall=u=>u>=1?0:u<.45?1-u:.55*(1-u)/.55;
function zgProf(V,s,k){const L=HS.LT.L;if(s._zp&&s._zpL===L)return s._zp;s._zpL=L;const hz=Math.abs(s.bx-s.ax)>=Math.abs(s.by-s.ay),lo=hz?s.ax:s.ay,hi=hz?s.bx:s.by,n=Math.max(2,Math.min(26,Math.ceil((hi-lo)/26)+1)),st=new Float32Array(n*3),dy=[];
 for(const l of L){if(l.pl||l.cw)continue;const w=new Float32Array(n);let any=0;for(let i=0;i<n;i++){const u=lo+(hi-lo)*(n==1?.5:cl(i/(n-1),.02,.98)),x=(hz?u:s.ax)+s.nx*5,y=(hz?s.ay:u)+s.ny*5;let g=0;if(l.rect){const[a,b,c,d]=l.rect;g=x>a-14&&x<a+c+14&&y>b-14&&y<b+d+14?1:0}
    else{const d=Math.hypot(l.x-x,l.y-y);if(d<l.r&&((l.x-s.ax)*s.nx+(l.y-s.ay)*s.ny>.5)){g=zgFall(d/l.r);if(g>0&&l.vis&&l.vis.length&&d>6&&!mnInPoly(l.vis,x+(l.x-x)*Math.min(.4,8/d),y+(l.y-y)*Math.min(.4,8/d)))g=0}}if(g>0){w[i]=g;any=1}}
  if(!any)continue;const C=cmLtRGB(l.c).map(x=>x+(255-x)*.45),A=Math.min(1,k*l.i*1.15);if(!l.f)for(let i=0;i<n;i++)for(let j=0;j<3;j++)st[i*3+j]+=w[i]*A*C[j];else dy.push({l,w,C})}
 return s._zp={n,st,dy,hz,lo,hi}}
function zgWallLight(q,k,amb,t){const V=HS.PV,pr=V&&V.PR;if(!V||!V.FS||!pr||!zgCan())return;const A=(/(\d+),\s*(\d+),\s*(\d+)/.exec(amb)||[0,38,49,76]).slice(1).map(Number),now=new Map();
 const D1=typeof wtDark=='function'&&wtDark()||[],DK=D1.concat(typeof hdDark=='function'&&hdDark()||[]),poly=L=>{q.beginPath();q.moveTo(L[0][0],L[0][1]);for(let i=1;i<L.length;i++)q.lineTo(L[i][0],L[i][1]);q.closePath()};
 // the headlamps: how far each beam gets, by angle
 const BM=[];if(typeof hlBeam=='function')for(const p of PL||[]){const B=hlBeam(p);if(!B||!(B.i>0))continue;const R=[],m=16,a0=B.a-B.cw*1.45,da=B.cw*2.9/m;for(let j=0;j<=m;j++)R.push(hlRay(B.x,B.y,a0+da*j,B.r));BM.push({B,R,a0,da,m})}
 const beam=(x,y)=>{let g=0;for(const b of BM){const dx=x-b.B.x,dy=y-b.B.y,d=Math.hypot(dx,dy);if(d>=b.B.r)continue;let a=Math.atan2(dy,dx);while(a<b.a0)a+=6.28319;while(a>b.a0+6.28319)a-=6.28319;const j=(a-b.a0)/b.da;if(j<0||j>b.m)continue;const j0=Math.floor(j),ds=Math.max(b.R[j0],b.R[Math.min(b.m,j0+1)]);if(d>ds+14)continue;const e=Math.abs(a-b.B.a)/b.B.cw;g+=(e<1?1:Math.max(0,1-(e-1)/.45)*.5)*Math.min(1,b.B.i*k*1.15)*Math.pow(1-d/b.B.r,b.B.fd==null?1:b.B.fd)}return g};
 let lw=null,la=[0,0,0];const css=c=>'rgb('+Math.min(255,c[0]|0)+','+Math.min(255,c[1]|0)+','+Math.min(255,c[2]|0)+')';
 for(const f of V.FS){const w=f.w,al=w.al==null?1:w.al;if(f.cap){const z=lw===w?la:A,c=[0,1,2].map(j=>A[j]*.86+16+z[j]*.2);poly([pr(w.x0,w.y0,w.H),pr(w.x1,w.y0,w.H),pr(w.x1,w.y1,w.H),pr(w.x0,w.y1,w.H)]);q.globalAlpha=w.s=='glass'?al*.6:al;q.fillStyle=css(c);q.fill();continue}
  const s=f.s,Z=zgProf(V,s,k),{n,st,dy,hz,lo,hi}=Z,P=(u,h)=>hz?pr(u,s.ay,h):pr(s.ax,u,h),t0=w.walk&&!(hdLock(w.w))?.8*w.H:0,C=[],av=[0,0,0];
  for(let i=0;i<n;i++){let r=st[i*3],g=st[i*3+1],b=st[i*3+2],ar=0,ag=0,ab=0;for(const e of dy){if(!(e.w[i]>0))continue;let z=now.get(e.l);if(z==null)now.set(e.l,z=cmLtNow(e.l,t,0));if(z<=0||e.l.i<=0)continue;const v=e.w[i]*Math.min(1,k*e.l.i*z*1.15);if(e.l.f=='alarm'){ar+=v*e.C[0];ag+=v*e.C[1];ab+=v*e.C[2]}else{r+=v*e.C[0];g+=v*e.C[1];b+=v*e.C[2]}}
   const u=lo+(hi-lo)*i/(n-1),x=(hz?u:s.ax)+s.nx*5,y=(hz?s.ay:u)+s.ny*5;r+=A[0];g+=A[1];b+=A[2];if(DK.length){const d=cmLtIn(DK,x,y);if(d>0){r+=(8-r)*d;g+=(10-g)*d;b+=(16-b)*d}}if(BM.length){const z=beam(x,y);r+=z*250;g+=z*240;b+=z*214}
   const c=[r+ar,g+ag,b+ab];C.push(c);for(let j=0;j<3;j++)av[j]+=c[j]/n}
  if(lw!==w){lw=w;la=av}else la=la.map((v,j)=>Math.max(v,av[j]));if(w.s=='glass')continue;
  const a=P(lo,50),b=P(hi,50);poly([P(lo,t0),P(hi,t0),P(hi,w.H),P(lo,w.H)]);q.globalAlpha=al;let same=1;for(const c of C)for(let j=0;j<3;j++)if(Math.abs(c[j]-C[0][j])>5)same=0;
  if(same)q.fillStyle=css(av);else{const G=q.createLinearGradient(a[0],a[1],b[0],b[1]);C.forEach((c,i)=>G.addColorStop(i/(n-1),css(c)));q.fillStyle=G}q.fill();
  // window panes: the night's own light
  if(!w.walk&&/^window/.test(w.s)&&hi-lo>20){const m=6,ch=s.ay>3320&&s.ax<1100;poly([P(lo+m,ZGWN.h0),P(hi-m,ZGWN.h0),P(hi-m,ZGWN.h1),P(lo+m,ZGWN.h1)]);q.globalAlpha=al*(ch?.85:.6);q.fillStyle=ch?'#d8c4d0':'#90a6de';q.fill()}}
 q.globalAlpha=1}
CMLWALL[ZGID]=zgWallLight;

// ================= the lamps =================
// The old view had pools of light on the floor and nothing that made them. Each pool now has its lamp over it: strip lights with bare tubes down the halls, ring lamps in the atrium, red emergency lamps, the
// broken ones hanging by their wires, the fire alarms on their walls. What hangs is drawn over people and thins out where it covers one (biOver); what shines is drawn after the dark, at the lamp (zgGlow).
const ZGLH=88;   // how high the tubes hang
// the wall face nearest to a place: {x, y on the face, nx, ny, w}
function zgFaceNear(V,x,y,m){let b=null;for(const w of V.W){if(w.walk||PVLOW[w.s])continue;for(const s of w.S){const hz=s.ny!=0,u=hz?x:y,lo=hz?s.ax:s.ay,hi=hz?s.bx:s.by;if(u<lo-4||u>hi+4||hi-lo<18)continue;const d=hz?(y-s.ay)*s.ny:(x-s.ax)*s.nx;if(d<-10||d>m)continue;if(!b||Math.abs(d)<b.d)b={d:Math.abs(d),x:hz?cl(x,lo+7,hi-7):s.ax,y:hz?s.ay:cl(y,lo+7,hi-7),nx:s.nx,ny:s.ny,w}}}return b}
const zgPut=(V,M,o)=>{const[a,b,e,f]=M.bb,x=(a+e)/2,y=(b+f)/2,m=Object.assign({v3:M,x:a,y:b,w:e-a,h:f-b,y2:f,cx:x,cy:y,fp:[[a,b,e,f]],fy:f,mx:x,my:y,r:V.R.find(r=>!r.op&&r.F.in(x,y,12))||null},o);V.PP.push(m);return m};
// a strip light: a spine with a bare tube along each side, on two rods; bent: one end torn loose
function zgStrip(x,y,vt){const K=pvpKit({x,y,a:vt?Math.PI/2:0},0),h=ZGLH,S='#c3ccd3',D='#7e8a94';for(const s of[-22,22])K.rod([s,0,h+4],[s,0,100],1,D);K.layer().box(-31,31,-2.6,2.6,h,h+4,S,D).box(-32,-28,-7,7,h-1,h+3,S,D).box(28,32,-7,7,h-1,h+3,S,D);for(const t of[-5,5])K.rod([-28,t,h+1],[28,t,h+1],2.8,'#e4ecf1');return biOver(K.done(100),h-2,{mn:.22,mz:.4})}
// a ring lamp of the atrium: a steel ring with a lit band, on three cables
function zgRing(x,y,R){const K=pvpKit({x,y,a:0},0),h=90;for(let i=0;i<3;i++){const a=i*2.094+.5;K.rod([Math.cos(a)*R,Math.sin(a)*R,h+4],[0,0,100],.8,'#7e8a94')}K.layer().ring(R-3,R+3,h,h+4,'#dfe5ea','#8a949c',0,Math.PI*2,28);return biOver(K.done(100),h-2,{mn:.22,mz:.4})}
// a red emergency lamp: a cage round a red glass, on a short rod
function zgRedLamp(x,y){const K=pvpKit({x,y,a:0},0),h=84;K.rod([0,0,h+8],[0,0,100],1.4,'#5a656f').cyl(6.4,h+6,h+10,'#7e8a94','#4e5963',10).layer().cyl(4.6,h-4,h+6,'#e0554a','#a8261c',10);K.layer();for(let i=0;i<4;i++){const a=i*1.571+.4;K.rod([Math.cos(a)*6,Math.sin(a)*6,h+6],[Math.cos(a)*3.4,Math.sin(a)*3.4,h-6],.9,'#3a4048')}return biOver(K.done(100),h-7,{mn:.3,mz:.5})}
// a fire alarm on its wall: a red box, its horn and its white strobe
function zgAlarm(f){const K=pvpKit({x:f.x,y:f.y,a:Math.atan2(-f.nx,f.ny)},0),tx=zgTx('alm',14,18,q=>{spR(q,'#5a120e',0,0,14,18);spR(q,'#d8342a',1,1,12,16);spR(q,'#f0655a',1,1,12,1.4);for(let y=10;y<16;y+=2)spR(q,'#7a1a14',3,y,8,1);spR(q,'#f6f6f2',3,3,8,5);tpWords(q,'F',7,3,'#c8281e',1,1)});K.box(-7,7,.3,5,66,84,'#e8483c','#8a1c16',{pt:tx}).layer().box(-4.4,4.4,5,8,76,82,'#fbfbf8','#d8d8d2');const M=K.done(84);M.shadow=()=>{};M.wq=f.w.w;return M}
// the lamps of this map, made with the view: the map's own light effects tell where they are
function zgLamps(V,d){const L=V.ZL=[],isRed=c=>/^#ff1e14$/i.test(c||'');for(const o of d.obj){if(!o.fx)continue;const k=zgRoomAt(o.x,o.y),ph=cmH(o.x,o.y,9)*6.283;
  if(o.fx=='softlight'){const fk=po(o,'k','on')=='flk';if(k=='atrium'){const m=zgPut(V,zgRing(o.x,o.y,30));L.push({k:'ring',x:o.x,y:o.y,h:91,R:30,m,ph})}else{const r=ZGROOM.find(r=>/^(hall|sky|erh)/.test(r[0])&&o.x>=r[1]&&o.x<=r[3]&&o.y>=r[2]&&o.y<=r[4]),vt=r?r[4]-r[2]>r[3]-r[1]?1:0:0,m=zgPut(V,zgStrip(o.x,o.y,vt));L.push({k:'strip',x:o.x,y:o.y,h:ZGLH+1,vt,m,ph,fk})}}
  else if(o.fx=='light'&&isRed(o.c)){const m=zgPut(V,zgRedLamp(o.x,o.y));L.push({k:'red',x:o.x,y:o.y,h:84,m})}
  else if(o.fx=='alarm'){const f=zgFaceNear(V,o.x,o.y,34);if(f){const m=zgPut(V,zgAlarm(f));o.pvh=1;L.push({k:'alarm',x:f.x+f.nx*8,y:f.y+f.ny*8,h:79,m,o,f})}}
  else if(o.fx=='hanglight')L.push({k:'hang',x:o.x,y:o.y,o});else if(o.fx=='sparks')L.push({k:'spark',x:o.x,y:o.y,o})}}
// what the lamps on the floor gave of a haze round their pools is at the lamps now
function zgLights(d){const T=HS.LT;if(!T)return;for(const l of T.L)if(!l.f||l.f=='fault'||l.f=='alarm')l.ng=1;T.K=null}
const zgView3=()=>{const c=zgEye();return(x,y,h)=>{const s=1/(1-h/c.Z);return[c.x+(x-c.x)*s,c.y+(y-c.y)*s]}};
// is a point up in the room hidden by a wall that stands nearer the camera? how much of it still shows (0..1)
function zgShown(V,e,x,y,h){const c=zgEye();let q=1;const B=e.B||(e.B=V.W.filter(w=>w.s!='glass'&&!PVTHRU.has(w.s)&&w.x1>x-90&&w.x0<x+90&&w.y1>y-6&&w.y0<y+110));for(const w of B){const u1=(w.H-h)/(c.Z-h);if(u1<=0)continue;let a=w.walk?Math.max(0,(w.H*.8-h)/(c.Z-h)):0,b=u1;for(const[o,d,l,g]of[[x,c.x-x,w.x0,w.x1],[y,c.y-y,w.y0,w.y1]]){if(Math.abs(d)<1e-6){if(o<=l||o>=g)b=-1;continue}const s=(l-o)/d,t=(g-o)/d;a=Math.max(a,Math.min(s,t));b=Math.min(b,Math.max(s,t))}if(a<b)q*=1-(w.al==null?1:w.al)}return q}
function zgGlow(){const V=HS.FT&&HS.PV,T=HS.LT;if(!V||V.z||!X||!X.drawImage||!zgCan())return;const P_=T?cmLtP(T.t):null,k=P_?P_.lit*cl(+T.a||0,0,1):0,pr=zgView3(),x0=cam.x-90,y0=cam.y-90,x1=cam.x+W+90,y1=cam.y+H+90,t=performance.now()/1000,in_=p=>p[0]>x0&&p[0]<x1&&p[1]>y0&&p[1]<y1;if(k<=.02)return;const al=Math.min(.9,.35+k*.6);X.save();X.globalCompositeOperation='lighter';X.lineCap='round';
 const halo=(p,col,r,a,ry)=>{if(a<=.02)return;X.globalAlpha=Math.min(1,a);X.drawImage(tpGlowPic(col),p[0]-r,p[1]-(ry||r),r*2,(ry||r)*2)},DK=typeof wtDark=='function'&&wtDark()||[];
 for(const e of V.ZL||[]){if(e.k=='hang'||e.k=='spark')continue;const p=pr(e.x,e.y,e.h);if(!in_(p))continue;let a=e.m&&e.m._oa!=null?e.m._oa:1;if(e.k!='alarm'&&e.k!='red'&&DK.length)a*=1-cmLtIn(DK,e.x,e.y);
  if(e.k=='strip'){if(e.fk)a*=cmLtNow({f:'fault',ph:e.ph},t,0);if(a<.05)continue;const q=e.vt?[pr(e.x-5,e.y-28,e.h),pr(e.x-5,e.y+28,e.h),pr(e.x+5,e.y-28,e.h),pr(e.x+5,e.y+28,e.h)]:[pr(e.x-28,e.y-5,e.h),pr(e.x+28,e.y-5,e.h),pr(e.x-28,e.y+5,e.h),pr(e.x+28,e.y+5,e.h)];
   X.globalAlpha=a;for(const[w,c]of[[5,'rgba(120,170,230,.45)'],[2.4,'#eef6ff']]){X.strokeStyle=c;X.lineWidth=w;X.beginPath();for(const i of[0,2]){X.moveTo(q[i][0],q[i][1]);X.lineTo(q[i+1][0],q[i+1][1])}X.stroke()}halo(p,'#a8c8f4',e.vt?34:62,a*al*.62,e.vt?62:34)}
  else if(e.k=='ring'){const s=1/(1-e.h/PVZ);X.globalAlpha=a;for(const[w,c]of[[7,'rgba(255,214,150,.34)'],[2.8,'#fff3d8']]){X.strokeStyle=c;X.lineWidth=w;X.beginPath();X.arc(p[0],p[1],e.R*s,0,7);X.stroke()}halo(p,'#ffdca0',86,a*al*.5)}
  else if(e.k=='red'){const b=.82+.18*Math.sin(t*2.2+e.x);halo(p,'#ff3020',44,a*al*b);X.globalAlpha=a;X.fillStyle='#ff9a80';X.beginPath();X.arc(p[0],p[1],3,0,7);X.fill()}
  else if(e.k=='alarm'){const u=(t*.85+cmR(e.o,0,97))%1,b=u<.55?Math.sin(u/.55*Math.PI):0,q=zgShown(V,e,e.x,e.y,e.h);if(q<.05)continue;halo(p,'#ff2a1a',20+44*b,q*al*(.3+.7*b));if(b>.55){X.globalAlpha=q;X.fillStyle='#ffe8e0';X.fillRect(p[0]-4,p[1]-2,8,4)}}}
 // everything else that has a lamp of its own (tpLit): bedside screens, light boxes, exit signs
 for(const m of V.PP||[]){const L=m.v3&&m.v3.lamps;if(!L||m.x>x1+200||m.x+m.w<x0-200||m.y>y1+200||m.y+m.h<y0-60)continue;const B=m._zb||(m._zb=L.map(()=>({})));L.forEach((l,i)=>{const p=pr(l[0],l[1],l[2]);if(!in_(p))return;let q=al*zgShown(V,B[i],l[0],l[1],l[2])*(m.v3.ov&&m._oa!=null?m._oa:1);if(l[5])q*=l[5](t);if(DK.length&&!l[6])q*=1-cmLtIn(DK,m.mx,m.my);if(q>.03)halo(p,l[3],l[4],q)})}
 X.restore()}
{const g0=dpGlow;dpGlow=()=>zgOn()&&zgCan()?zgGlow():g0()}
// ---------- the broken lights: one end torn from the ceiling, the tubes flickering, the wires spitting sparks ----------
const zgHangEnds=(o,t)=>{const ph=cmR(o,0,93)*7,sw=Math.sin(t*1.4+ph)*.16,a=cmR(o,0,94)*6.283;return{A:[o.x-Math.cos(a)*20,o.y-Math.sin(a)*14,96],B:[o.x+Math.cos(a+sw)*22,o.y+Math.sin(a+sw)*16,40+Math.sin(t*2.8+ph)*1.4],a:a+sw}};
{const F=CMFXI.hanglight,f0=F.top;F.top=(o,t)=>{if(!(zgOn()&&HS.PV&&zgCan()))return f0(o,t);const pr=zgView3(),E=zgHangEnds(o,t),nx=-Math.sin(E.a)*5,ny=Math.cos(E.a)*5,p=q=>pr(q[0],q[1],q[2]),A=p(E.A),B=p(E.B),on=hsHangOn(o,t);X.save();X.lineCap='round';
  // the wires to the end that came down, the spine, the two tubes
  X.strokeStyle='#1c1e24';X.lineWidth=1.3;for(const d of[-1,1]){const c=pr(E.B[0]+d*6,E.B[1]-6,100);X.beginPath();X.moveTo(c[0],c[1]);X.quadraticCurveTo(c[0]+d*5,(c[1]+B[1])/2,B[0]+d*2,B[1]);X.stroke()}
  for(const[w,c]of[[8,'#16181e'],[6,'#8a949c'],[2.4,'#c9d2d8']]){X.strokeStyle=c;X.lineWidth=w;X.beginPath();X.moveTo(A[0],A[1]);X.lineTo(B[0],B[1]);X.stroke()}
  for(const d of[-1,1]){const a=pr(E.A[0]+nx*d,E.A[1]+ny*d,E.A[2]-2),b=pr(E.B[0]+nx*d,E.B[1]+ny*d,E.B[2]-2);X.strokeStyle=on?'#f4faff':'#8f9aa4';X.lineWidth=2.6;X.beginPath();X.moveTo(a[0],a[1]);X.lineTo(b[0],b[1]);X.stroke()}X.restore()};
 const S_=CMFXI.sparks,s0=S_.top;S_.top=(o,t)=>{if(!(zgOn()&&HS.PV&&zgCan()))return s0(o,t);const pr=zgView3(),h=(HS.PV.ZL||[]).find(e=>e.k=='hang'&&Math.hypot(e.x-o.x,e.y-o.y)<40),E=h?zgHangEnds(h.o,t).B:[o.x,o.y,o.y>3150&&o.x<1100?92:94],p=pr(E[0],E[1],E[2]),u=hsSpkU(o,t);
  if(!h){X.strokeStyle='#1c1e24';X.lineWidth=1.4;X.beginPath();const c=pr(E[0],E[1],100);for(const d of[-3,3]){X.moveTo(c[0]+d,c[1]);X.quadraticCurveTo(c[0]+d*2.4,(c[1]+p[1])/2+4,p[0]+d*.6,p[1]+8)}X.stroke()}
  if(u<0)return;const tau=u*.7;if(u<.25){X.fillStyle='rgba(255,242,190,'+(1-u*4)+')';X.beginPath();X.arc(p[0],p[1],8-u*14,0,7);X.fill()}
  for(let i=0;i<18;i++){const vx=(cmH(i,o.x,7)-.5)*170,vy=(cmH(i,o.y,8)-.5)*110,z=Math.max(0,E[2]+30*tau-260*tau*tau),a=Math.max(0,1-u*(1+cmH(i,3,9)));if(a<=0)continue;const q=pr(E[0]+vx*tau,E[1]+vy*tau,z);X.fillStyle=i%3?'rgba(255,170,60,'+a+')':'rgba(255,236,170,'+a+')';X.fillRect(Math.round(q[0]),Math.round(q[1]),i%2?3:2,2)}}}

// ================= what the view changes when this map is built =================
function zgView(V,d){HS._zgd=d;if(!zgCan())return V;const W=V.W;
 for(const f of V.FD||[])if(f.dr===sdDoorDraw){const k0=f.ak;f.dr=zgDoorDraw;f.ak=function(){return k0.call(this)+(hdLock(this.w.w)?'L':'')};try{mnDoorSide(f,d)}catch(e){}f._old=zgOld(f.mx,f.my);f._red=f.mx>2540&&f.my>2670}
 const roofAt=(x,y,m)=>V.R.find(r=>!r.op&&r.F.in(x,y,m));for(const w of W)if(w.s=='autodoor')V.FD.push(zgAutoItem(w,roofAt));
 zgLamps(V,d);zgLights(d);return V}
{const pm=pvMake;pvMake=d=>{const V=pm(d);if(V&&d&&d.id==ZGID)zgView(V,d);return V}}
