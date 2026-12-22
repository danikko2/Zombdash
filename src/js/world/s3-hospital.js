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
 ['lift',1712,1800,2144,1864],['sky',1472,384,2560,640],['atrium',1088,1792,2560,3328],
 ['stairT',2560,64,2880,384],['icu',2880,64,3104,384],['icu',3104,64,3328,384],['seal',3328,64,3552,384],['icu',3552,64,3776,384],['seal',3776,64,4032,640],['station',3136,640,3520,960],['med',3136,960,3328,1344],['seal',3328,960,3520,1344],
 ['bath',2768,912,2880,1072],['pat',2560,640,2880,992],['pat',2560,992,2880,1344],['seal',3776,640,4032,992],['pat',3776,992,4032,1344],['rad',2560,1600,2880,2016],['rad',2560,2016,2880,2432],['rad',3136,1600,3520,2016],
 ['lab',3136,2016,3520,2432],['rx',3776,1600,4032,2016],['stairT',3776,2016,4032,2432],['triage',2944,2688,3200,2944],['er',2560,2688,3200,3456],['exam',3200,2688,3434,2944],['exam',3434,2688,3668,2944],['seal',3668,2688,3904,2944],
 ['erh',3904,2688,4032,2944],['erh',3200,2944,4032,3200],['trauma',3200,3200,3616,3456],['trauma',3616,3200,4032,3456],
 ['hallT',2560,384,3776,640],['hallT',2880,640,3136,2688],['hallT',3520,640,3776,2688],['hallT',2560,1344,4032,1600],['hallT',2560,2432,4032,2688]];
const zgRoomAt=(x,y)=>{for(const r of ZGROOM)if(x>=r[1]-3&&x<=r[3]+3&&y>=r[2]-3&&y<=r[4]+3)return r[0];return'out'};
// how each looks. p the paint above; lo what is below up to dh high: a colour (enamel), tl tiles (sz their size, gl the joints), w wood panels; rl a bumper rail (1: in the wall's own colour, else its colour), hr: the rail is a
// handrail on brackets; ln a line of colour high up; ag how worn (0..1); bs the base's colour
const ZGLOOK={
 lift:{p:'#8b939b',lo:'#6e767e',dh:42,rl:'#c9d0d6',ag:.1,bs:'#33383f',nd:1},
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
  for(const m of o.bed||[])zgHeadwall(q,m,k);if(!C.nd)for(const[kk,x]of o.pic||[])zgDecor(q,kk,x,sd+x);if(zgH(x0,L,95)<(C.ag||0)*.24&&L>60)zgBlood(q,L*(.2+zgH(x0,7,96)*.5),46+zgH(x0,8,97)*16,16+zgH(x0,9,98)*18,sd)}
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
 Lo.F=F;F.sort((p,q)=>p.hz-q.hz||p.e-q.e||p.sd-q.sd||p.a-q.a);const J=[];for(const f of F){const p=J[J.length-1];if(p&&p.hz==f.hz&&p.e==f.e&&p.sd==f.sd&&p.k==f.k&&Math.abs(p.b-f.a)<2&&f.b-p.a<900&&!p.en&&!f.en)p.b=f.b;else J.push({...f})}Lo.J=J;return Lo}}
{const l0=lowLights;lowLights=S_=>{if(!zgLowOn())return l0(S_);const Lo=HS.LOW,c=zgEye(),s=1/(1+ZGD/c.Z),P=(x,y)=>[c.x+(x-c.x)*s,c.y+(y-c.y)*s];for(const q of Lo.L){const p=P(q.x,q.y);const o=Object.assign({},q,{x:p[0],y:p[1],r:q.r*s,vis:0,cr:Lo.R});if(q.rect){const a=P(q.rect[0],q.rect[1]);o.rect=[a[0],a[1],q.rect[2]*s,q.rect[3]*s]}S_.push(o)}}}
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
  const FC=Lo.J.filter(f=>(f.hz?f.e>y0-130&&f.e<y1+130&&f.b>x0-140&&f.a<x1+140:f.e>x0-130&&f.e<x1+130&&f.b>y0-140&&f.a<y1+140)&&(f.hz?c.y>f.e:(c.x-f.e)*f.sd>0));for(const f of FC)sh(f,46);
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
// faces that give their own light (M.lit on a model, section3.js): screens, lit signs. Drawn once more over the dark, as much of them as no nearer wall hides, dark in a power cut, people who stand in front left out by their outline
function zgLit(V,pr){const c=zgEye(),DK=typeof wtDark=='function'&&wtDark()||[],x0=cam.x-60,y0=cam.y-60,w=W+120,h=H+120;for(const m of V.PP||[]){const L=m.v3&&m.v3.lit;if(!L||m.x>x0+w+140||m.x+m.w<x0-140||m.y>y0+h+240||m.y+m.h<y0)continue;const F=L.map(f=>f()).filter(Boolean);if(!F.length)continue;
  const Q=F[0].P,n=Q.length,a=[0,1,2].map(i=>Q.reduce((u,p)=>u+p[i],0)/n);let q=zgShown(V,m._zl||(m._zl={}),a[0],a[1],a[2])*(m._oa==null?1:m._oa);if(DK.length)q*=1-cmLtIn(DK,m.mx,m.my);if(q<.05)continue;X.save();try{
   for(const p of PL.concat(zs))if(p&&!p.dead&&(p.hp==null||p.hp>0)&&p.y>m.y2-6&&p.y<m.y2+130&&p.x>m.x-60&&p.x<m.x+m.w+60){const r=p.t!=null&&ZT[p.t]?Math.max(1,(ZT[p.t].r||12)/12):1;X.beginPath();X.rect(x0,y0,w,h);X.arc(p.x,p.y-13*r,9.5*r,0,7);X.clip('evenodd');X.beginPath();X.rect(x0,y0,w,h);X.rect(p.x-7.5*r,p.y-9*r,15*r,27*r);X.clip('evenodd')}
   X.globalAlpha=q;const sm=X.imageSmoothingEnabled;X.imageSmoothingEnabled=true;pvvPainter(X,c,c.Z,pr).list(F);X.imageSmoothingEnabled=sm}catch(e){}finally{X.restore()}}}
function zgGlow(){const V=HS.FT&&HS.PV,T=HS.LT;if(!V||V.z||!X||!X.drawImage||!zgCan())return;const P_=T?cmLtP(T.t):null,k=P_?P_.lit*cl(+T.a||0,0,1):0,pr=zgView3(),x0=cam.x-90,y0=cam.y-90,x1=cam.x+W+90,y1=cam.y+H+90,t=performance.now()/1000,in_=p=>p[0]>x0&&p[0]<x1&&p[1]>y0&&p[1]<y1;if(k<=.02)return;zgLit(V,pr);const al=Math.min(.9,.35+k*.6);X.save();X.globalCompositeOperation='lighter';X.lineCap='round';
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

// ================= building parts for this map's pieces =================
const ZGST='#c6ced6',ZGSD='#8d979f',ZGIR='#4c555d',ZGDK='#23272e',ZGWH='#eef2f4';   // steel light and dark, iron, black plastic, white enamel
const zgK=v=>pvpKit(v,0);
// a box in one colour: lighter on top, darker at the sides (T: pictures for its faces, as whBox)
const zgB=(K,s0,s1,t0,t1,h0,h1,c,T)=>whBox(K,s0,s1,t0,t1,h0,h1,pcSh(c,1.1),pcSh(c,.8),T);
// four legs under the corners of a box
const zgLegs=(K,s0,s1,t0,t1,h,c,w)=>{for(const s of[s0,s1])for(const t of[t0,t1])K.rod([s,t,0],[s,t,h],w||1.7,c);return K};
// castors under the corners
const zgWheels=(K,s0,s1,t0,t1,r,h)=>{for(const s of[s0,s1])for(const t of[t0,t1]){K.cylAt(s,t,r||1.7,0,(r||1.7)*2,'#3a3f46','#1a1c21',7);if(h)K.rod([s,t,(r||1.7)*2],[s,t,h],1.3,ZGSD)}return K};
// a five-legged foot on castors
const zgStar=(K,s,t,r,c,h)=>{for(let i=0;i<5;i++){const a=i*1.2566+.35;K.rod([s,t,(h||3)+1],[s+Math.cos(a)*r,t+Math.sin(a)*r,2.4],1.8,c);K.cylAt(s+Math.cos(a)*r,t+Math.sin(a)*r,1.4,0,2.4,'#3a3f46','#1a1c21',6)}return K};
// a picture for the top of a box, drawn as you see it from above (w along the piece, d from back to front)
const zgTop=(key,w,d,fn)=>{const c=whTx('zg|'+key,d,w,(q)=>{const p=document.createElement('canvas');p.width=w;p.height=d;const g=p.getContext('2d');fn(g,w,d);q.setTransform(0,1,1,0,0,0);q.drawImage(p,0,0);q.setTransform(1,0,0,1,0,0)});return c};
// a plate leaning in the piece's own frame: corners A (top left), B (top right), C (bottom right), D (bottom left), seen from its front n
const zgPlate=(K,A,B,C,D,n,tex,col,bk)=>{const{W3,V3}=K.Fr,P=[A,B,C,D].map(p=>W3(...p)),N=V3(...n);K.F.push({P,n:N,col:col||'#888888',tex,O:P[0],Ua:[0,1,2].map(i=>(P[1][i]-P[0][i])/(tex?tex.width:1)),Va:[0,1,2].map(i=>(P[3][i]-P[0][i])/(tex?tex.height:1))});if(bk)K.F.push({P:[P[1],P[0],P[3],P[2]],n:N.map(x=>-x),col:bk});K.S.push({P});K.hide([A,B,C,D].map(p=>W3(p[0],p[1],0)),Math.min(A[2],D[2]),Math.max(A[2],D[2]),P);return K};
// an elliptical ring wall about (cs, ct): inside rx0, ry0, outside rx1, ry1
function zgEll(K,cs,ct,rx0,ry0,rx1,ry1,h0,h1,top,side,ins,n,hi){const{W3,V3}=K.Fr,P=(rx,ry,i,h)=>{const a=i/n*Math.PI*2;return W3(cs+rx*Math.cos(a),ct+ry*Math.sin(a),h)},pk=(c,i)=>Array.isArray(c)?c[i%c.length]:c;
 for(let i=0;i<n;i++){const m=(i+.5)/n*Math.PI*2;let x=Math.cos(m)/rx1,y=Math.sin(m)/ry1;const l=Math.hypot(x,y);x/=l;y/=l;K.F.push({P:[P(rx1,ry1,i,h0),P(rx1,ry1,i+1,h0),P(rx1,ry1,i+1,h1),P(rx1,ry1,i,h1)],n:V3(x,y,0),col:pk(side,i)});
  if(rx0>0)K.F.push({P:[P(rx0,ry0,i+1,hi||h0),P(rx0,ry0,i,hi||h0),P(rx0,ry0,i,h1),P(rx0,ry0,i+1,h1)],n:V3(-x,-y,0),col:pk(ins||side,i)});
  K.F.push({P:rx0>0?[P(rx0,ry0,i,h1),P(rx1,ry1,i,h1),P(rx1,ry1,i+1,h1),P(rx0,ry0,i+1,h1)]:[W3(cs,ct,h1),P(rx1,ry1,i,h1),P(rx1,ry1,i+1,h1)],n:[0,0,1],col:pk(top,i)})}
 const O=Array.from({length:n},(_,i)=>P(rx1,ry1,i,h1));K.S.push({P:O,lo:h0});K.hide(O.map(p=>[p[0],p[1],0]),h0,h1,O.concat(O.map(p=>[p[0],p[1],h0])));return K}

// ================= the atrium =================
// ---------- the fountain: a marble basin with a rim to sit on, three bowls, water that falls from bowl to bowl, jets from the rim ----------
const ZGFT={rim:20,wat:12,bw:[[50,47,44],[27,71,68]],top:88};
function zgFountains(g,o){const cx=o.x+o.w/2,cy=o.y+o.h/2,rx=o.w/2,ry=o.h/2,n=44,v={x:cx,y:cy,a:0},M='#ecebe6',G='#b9bcc0';
 // the basin: a granite step, marble slabs with dark joints, a wide polished rim with a brass line
 {const K=pvpKit(v,0),sd=Array.from({length:n},(_,i)=>i%4==0?'#c9c8c2':i%2?'#e2e1db':'#dad9d2');zgEll(K,0,0,rx-12,ry-12,rx-1,ry-1,0,5,'#8a9096','#666c74',null,n);K.layer();zgEll(K,0,0,rx-24,ry-24,rx-7,ry-7,5,ZGFT.rim-3,G,sd,['#a4b2b8','#98a7ae'],n,ZGFT.wat-1);K.layer();zgEll(K,0,0,rx-25,ry-25,rx-4,ry-4,ZGFT.rim-3,ZGFT.rim,[M,'#f4f3ef',M,'#e3e2dc'],'#cfcec8','#aab4b8',n);
  K.layer();zgEll(K,0,0,rx-15.5,ry-15.5,rx-13.8,ry-13.8,ZGFT.rim,ZGFT.rim+.3,'#b8913e','#b8913e',null,n);
  // what the evacuation left on the rim: a paper cup, a child's shoe, a folded paper
  K.layer().cylAt(-(rx-15)*Math.cos(.9),(ry-15)*Math.sin(.9),2.2,ZGFT.rim,ZGFT.rim+5,'#e8e4da','#d8d2c4',8);zgB(K,(rx-15)*.62-5,(rx-15)*.62+4,(ry-15)*.784-3,(ry-15)*.784+2,ZGFT.rim,ZGFT.rim+3.4,'#b03a34');K.box((rx-15)*-.2-6,(rx-15)*-.2+5,(ry-15)*.98-4,(ry-15)*.98+3,ZGFT.rim,ZGFT.rim+.5,'#f2f0e8','#d0cec6');
  const m=K.done(ZGFT.rim);m.noh=1;pvpQueue(g,m)}
 // the middle: an eight-sided foot, a fluted stem, two bowls, a finial
 {const K=pvpKit(v,0),c='#e9e8e2',fl=(a,j)=>j>0&&j<6?1+.07*Math.cos(a*10):1;mnLoft(K,[[ZGFT.wat-2,34,34],[ZGFT.wat+4,34,34],[ZGFT.wat+4,28,28],[ZGFT.wat+9,26,26]],8,'#cfd0cd');K.layer();mnLoft(K,[[ZGFT.wat+8,15,15],[ZGFT.wat+14,10,10],[38,9,9],[41,14,14]],20,c,{f:fl,cap:null});K.layer();
  mnLoft(K,[[39,12,12],[41,30,30],[44,44,44],[47,50,50],[48.5,50,50]],26,c,{cap:null});K.layer();zgEll(K,0,0,45,45,50,50,48,49,'#f6f5f1','#d8d7d0','#9db8c0',26,46);
  K.layer();mnLoft(K,[[46,11,11],[50,6.5,6.5],[62,6,6],[65,9,9]],16,c,{f:fl,cap:null});K.layer();mnLoft(K,[[64,8,8],[66,17,17],[70,25,25],[72,27,27]],22,c,{cap:null});K.layer();zgEll(K,0,0,23.5,23.5,27,27,71.4,72.4,'#f6f5f1','#d8d7d0','#9db8c0',22,70);K.layer();mnLoft(K,[[70,6,6],[74,3.4,3.4],[80,3,3],[82,5.4,5.4],[86,5.4,5.4],[88,2.4,2.4]],12,c);
  const m=K.done(89);pvpQueue(g,m)}
 // the water that falls and springs: drawn live, over the bowls
 pvpQueue(g,biLive([cx-52,cy+53,cx+52,cy+54],106,(q,pr)=>zgFalls(q,pr,cx,cy,rx,ry)))}
// the floor of the basin: small tiles, coins, the lamps under the water
const zgPool=(w,h)=>zgTx('pool|'+w+'|'+h,w,h,q=>{const G=q.createRadialGradient(w/2,h/2,10,w/2,h/2,w/2);G.addColorStop(0,'#4fd0e0');G.addColorStop(.45,'#2fa3bd');G.addColorStop(1,'#1c6f8c');q.fillStyle=G;q.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=7)for(let x=(y/7&1)*3;x<w;x+=7){const u=zgH(x,y,241);if(u<.5)spR(q,u<.25?'rgba(255,255,255,.10)':'rgba(8,50,80,.13)',x,y,6,6)}
 // a compass star in the mosaic
 q.save();q.translate(w/2,h/2);q.scale(1,h/w);for(let i=0;i<16;i++){const a=i/16*Math.PI*2,r=i%2?w*.27:w*.4;q.fillStyle=i%2?'rgba(240,226,170,.20)':'rgba(255,255,255,.22)';q.beginPath();q.moveTo(0,0);q.lineTo(Math.cos(a-.09)*r*.5,Math.sin(a-.09)*r*.5);q.lineTo(Math.cos(a)*r,Math.sin(a)*r);q.lineTo(Math.cos(a+.09)*r*.5,Math.sin(a+.09)*r*.5);q.fill()}q.restore();
 for(let i=0;i<54;i++){const a=zgH(i,1,242)*6.283,r=.3+zgH(i,2,242)*.62;spR(q,i%3?'#e0b848':'#d8dce0',w/2+Math.cos(a)*w/2*r,h/2+Math.sin(a)*h/2*r,2,1.4)}
 for(let i=0;i<6;i++){const a=i/6*6.283+.52,x=w/2+Math.cos(a)*w*.36,y=h/2+Math.sin(a)*h*.36,L=q.createRadialGradient(x,y,1,x,y,34);L.addColorStop(0,'rgba(236,255,255,.9)');L.addColorStop(.2,'rgba(170,240,250,.45)');L.addColorStop(1,'rgba(120,220,240,0)');q.fillStyle=L;q.fillRect(x-34,y-34,68,68)}
 // the shadow the rim throws on it
 q.strokeStyle='rgba(4,24,40,.30)';q.lineWidth=9;q.beginPath();q.ellipse(w/2,h/2,w/2-3,h/2-3,0,0,7);q.stroke()});
// the water in the basin (under the pieces, over the floor): moving light, rings, things that fell in
function zgWater(q,pr,cx,cy,rx,ry){const s=1/(1-ZGFT.wat/1000),p=pr(cx,cy,ZGFT.wat),t=performance.now()/1000,w=(rx-24)*2,h=(ry-24)*2;q.save();q.beginPath();q.ellipse(p[0],p[1],(rx-23)*s,(ry-23)*s,0,0,7);q.clip();q.translate(p[0],p[1]);q.scale(s,s);q.drawImage(zgPool(Math.round(w),Math.round(h)),-w/2-1,-h/2-1,w+2,h+2);
 // blood that spreads and fades, a chart floating
 {const a=t*.13;q.fillStyle='rgba(120,14,20,.34)';for(let i=0;i<5;i++){q.beginPath();q.ellipse(w*.31+Math.sin(a+i*1.7)*9,-h*.12+Math.cos(a*1.3+i)*6,24-i*3.4,11-i*1.5,.2*Math.sin(a+i),0,7);q.fill()}
  q.save();q.translate(-w*.3+Math.sin(t*.31)*7,h*.25+Math.cos(t*.27)*3);q.rotate(.4+Math.sin(t*.4)*.12);spR(q,'rgba(6,30,48,.35)',-7,-3,16,12);spR(q,'#e6e6dc',-8,-5,16,11);for(let i=0;i<4;i++)spR(q,'#9aa0a4',-6,-3+i*2.2,i==3?7:12,.8);q.restore()}
 // light that runs over the bottom
 q.globalCompositeOperation='lighter';q.lineCap='round';for(let i=0;i<9;i++){const a=i*.698+t*.05*(i%2?1:-1),r=.32+.07*(i%5)+.03*Math.sin(t*.7+i*2),x=Math.cos(a)*w/2*r*1.25,y=Math.sin(a)*h/2*r*1.25;q.strokeStyle='rgba(170,240,250,'+(.10+.06*Math.sin(t*1.3+i*1.9)).toFixed(3)+')';q.lineWidth=2;q.beginPath();for(let j=0;j<=5;j++){const u=j/5*46-23;q[j?'lineTo':'moveTo'](x+u,y+Math.sin(u*.16+t*1.4+i)*4)}q.stroke()}
 q.globalCompositeOperation='source-over';
 // rings: round the falls and where the jets come down
 const ring=(x,y,r,a,k)=>{if(a<=.01)return;q.strokeStyle='rgba(232,250,255,'+a.toFixed(3)+')';q.lineWidth=k||1.2;q.beginPath();q.ellipse(x,y,r,r*.94,0,0,7);q.stroke()};for(let k=0;k<3;k++){const u=(t*.42+k/3)%1;ring(0,0,53+u*62,.34*(1-u),1.4)}
 for(let i=0;i<8;i++){const a=i/8*6.283+.39,x=Math.cos(a)*76,y=Math.sin(a)*66;for(let k=0;k<2;k++){const u=(t*.7+i*.17+k*.5)%1;ring(x,y,2+u*14,.42*(1-u))}}
 q.fillStyle='rgba(240,252,255,.5)';q.beginPath();for(let i=0;i<30;i++){const a=i/30*6.283,r=50+Math.sin(t*7+i*2.3)*2.4;q.moveTo(Math.cos(a)*r+2.6,Math.sin(a)*r);q.arc(Math.cos(a)*r,Math.sin(a)*r,2.2,0,7)}q.fill();
 for(let i=0;i<20;i++){const b=Math.sin(t*2.6+i*2.1);if(b<.5)continue;const a=zgH(i,5,243)*6.283,r=.4+zgH(i,6,243)*.55;q.fillStyle='rgba(255,255,255,'+((b-.5)*1.5).toFixed(3)+')';q.fillRect(Math.round(Math.cos(a)*w/2*r),Math.round(Math.sin(a)*h/2*r),4,1)}q.restore()}
// the water in the bowls, the curtains between them, the plume, eight jets from the rim
function zgFalls(q,pr,cx,cy,rx,ry){const t=performance.now()/1000,sc=h=>1/(1-h/1000);q.save();
 const bowl=(r,h)=>{const p=pr(cx,cy,h),R=r*sc(h);q.fillStyle='#4db6ca';q.beginPath();q.arc(p[0],p[1],R,0,7);q.fill();q.fillStyle='rgba(220,248,255,.35)';for(let i=0;i<3;i++){const u=(t*.8+i/3)%1;q.beginPath();q.arc(p[0],p[1],R*(.3+u*.68),0,7);q.strokeStyle='rgba(232,250,255,'+(.5*(1-u)).toFixed(3)+')';q.lineWidth=1.1;q.stroke()}};
 // curtain: threads of water from a rim (r at h1) down to (r2 at h0); the half behind the stem first, the bowl over it, then the half in front
 const cur=(r,h1,r2,h0,n,fr)=>{for(let i=0;i<n;i++){const a=(i+.5)/n*6.283,f=Math.sin(a)>0;if(f!=fr)continue;const x=Math.cos(a),y=Math.sin(a),A=pr(cx+x*r,cy+y*r,h1),B=pr(cx+x*r2,cy+y*r2,h0),k=.42+.3*Math.sin(t*9+i*1.9);q.strokeStyle='rgba(214,243,252,'+(k*(fr?1:.7)).toFixed(3)+')';q.lineWidth=i%3?2.2:3.4;q.beginPath();q.moveTo(A[0],A[1]);q.quadraticCurveTo(A[0]*.35+B[0]*.65,A[1]*.35+B[1]*.65-1,B[0],B[1]);q.stroke();
   const u=(t*2.2+i*.37)%1;q.fillStyle='rgba(255,255,255,.85)';q.fillRect(Math.round(A[0]+(B[0]-A[0])*u),Math.round(A[1]+(B[1]-A[1])*u),1.4,3)}};
 bowl(44,47.6);cur(26.5,72,31,47.6,18,true);bowl(23,71.2);
 cur(50,48.6,53,ZGFT.wat,34,true);
 // the plume: up from the finial and down into the top bowl
 for(let k=0;k<18;k++){const u=(t*1.15+k/18)%1,a=k*2.4,r=u*15,h=88+Math.sin(Math.min(1,u*1.15)*Math.PI)*20-u*u*14,p=pr(cx+Math.cos(a)*r,cy+Math.sin(a)*r,h);q.fillStyle='rgba(236,250,255,'+(.95-u*.5).toFixed(3)+')';q.fillRect(Math.round(p[0])-1,Math.round(p[1])-1,k%3?2:3,2)}
 {const a=pr(cx,cy,88),b=pr(cx,cy,104+Math.sin(t*6)*2);q.strokeStyle='rgba(236,250,255,.8)';q.lineWidth=2.4;q.beginPath();q.moveTo(a[0],a[1]);q.lineTo(b[0],b[1]);q.stroke()}
 // the jets
 for(let i=0;i<8;i++){const a=i/8*6.283+.39,x0=cx+Math.cos(a)*(rx-27),y0=cy+Math.sin(a)*(ry-27),x1=cx+Math.cos(a)*76,y1=cy+Math.sin(a)*66,at=u=>pr(x0+(x1-x0)*u,y0+(y1-y0)*u,ZGFT.wat+2+Math.sin(Math.pow(u,.85)*Math.PI)*34);
  q.strokeStyle='rgba(206,240,250,.42)';q.lineWidth=2;q.beginPath();for(let j=0;j<=9;j++){const p=at(j/9);q[j?'lineTo':'moveTo'](p[0],p[1])}q.stroke();for(let k=0;k<6;k++){const u=(t*1.3+k/6+i*.13)%1,p=at(u);q.fillStyle='rgba(244,253,255,.92)';q.fillRect(Math.round(p[0])-1,Math.round(p[1])-1,2+(k&1),2)}}
 q.restore()}

// ---------- the stairs: flights that go down are a real pit with its steps in it; what climbs goes up as a standing flight (prop stairup) ----------
// where: [x0, y0, x1, y1, the way down (n s e w), how deep, steps, look]
const ZGPIT=[[84,84,184,250,'n',72,10,'con'],[852,2718,952,2828,'s',64,8,'con'],[2580,84,2712,250,'n',72,10,'con'],[3884,2036,4012,2216,'e',72,9,'con'],[1706,3016,1942,3316,'s',104,14,'hall']];
const zgUpBox=[[200,84,300,250],[968,2718,1068,2828],[2728,84,2860,250],[3884,2232,4012,2412]];
const zgTread=(L,hall)=>zgTx('tread|'+L+'|'+hall,L,24,q=>{spR(q,hall?'#cfc9bd':'#8f918c',0,0,L,24);for(let i=0;i<L/3;i++)spR(q,i%2?'rgba(255,255,255,.16)':'rgba(40,36,30,.16)',zgH(i,1,251)*L,zgH(i,2,251)*24,2,1.4);if(!hall)for(let i=0;i<L/14;i++)spR(q,'rgba(30,30,34,.10)',zgH(i,3,251)*L,0,6+zgH(i,4,251)*16,24)});
function zgPitOne(q,b,pr,c){const[x0,y0,x1,y1,D,dp,n,lk]=b,hall=lk=='hall',ns=D=='n'||D=='s',L=ns?x1-x0:y1-y0,run=ns?y1-y0:x1-x0,P=(x,y,h)=>pr(x,y,h),poly=(A,col)=>{q.fillStyle=col;q.beginPath();q.moveTo(A[0][0],A[0][1]);for(let i=1;i<A.length;i++)q.lineTo(A[i][0],A[i][1]);q.closePath();q.fill()};
 // a point of the flight: u across (0 west or north), v down the flight (0 top), h
 const at=(u,v,h)=>D=='n'?P(x0+u,y1-v,h):D=='s'?P(x0+u,y0+v,h):D=='e'?P(x0+v,y0+u,h):P(x1-v,y0+u,h),hh=v=>-dp*Math.min(1,v/run);
 q.save();q.beginPath();q.rect(x0,y0,x1-x0,y1-y0);q.clip();q.fillStyle='#07080c';q.fillRect(x0,y0,x1-x0,y1-y0);
 const sh=(col,k)=>pcSh(col,Math.max(.12,k)),W0=hall?'#d8d2c6':'#a3a79f',dk=v=>1-.62*Math.pow(v/run,1.15);
 // the walls of the pit: painted, a stripe, darker the deeper; a handrail along them
 const side=u=>{for(let i=0;i<n;i++){const a=i*run/n,b_=(i+1)*run/n,k=dk((a+b_)/2);poly([at(u,a,0),at(u,b_,0),at(u,b_,-dp-6),at(u,a,-dp-6)],sh(W0,k*(u?.78:.86)));poly([at(u,a,hh(a)+22),at(u,b_,hh(b_)+22),at(u,b_,hh(b_)+17),at(u,a,hh(a)+17)].map((p,i)=>p),sh(hall?'#b8913e':'#4f8f78',k))}};
 const vis0=ns?c.x>x0:c.y>y0,vis1=ns?c.x<x1:false;if(vis0)side(0);if(vis1)side(L);
 // the end wall (a flight that goes away from the viewer): a dark opening where it turns
 if(D=='n'){poly([at(0,run,0),at(L,run,0),at(L,run,-dp-4),at(0,run,-dp-4)],sh(W0,.42));poly([at(L*.12,run,-6),at(L*.88,run,-6),at(L*.88,run,-dp-4),at(L*.12,run,-dp-4)],'#050609')}
 // the steps, the deepest first
 const tx=zgTread(Math.round(L),hall);for(let i=n-1;i>=0;i--){const a=i*run/n,b_=(i+1)*run/n,h=-(i+1)*dp/n,h0=-i*dp/n,k=dk((a+b_)/2),A=at(0,a,h),B=at(L,a,h),C=at(L,b_,h),E=at(0,b_,h);
  // riser: seen when it faces the viewer
  const rs=D=='s'||D=='e'&&c.x>x0+a||D=='w'&&c.x<x1-a;
  poly([A,B,C,E],sh(hall?'#cfc9bd':'#8f918c',k));q.save();q.globalAlpha=.8*k;if(ns){const yy=Math.min(A[1],E[1]),hh_=Math.abs(E[1]-A[1]);q.drawImage(tx,0,0,tx.width,12,A[0],yy,B[0]-A[0],hh_)}q.restore();
  // the nosing: a dark rubber strip with a bright edge
  const nz=(p,q_)=>{const m=(X_,Y_,t)=>[X_[0]+(Y_[0]-X_[0])*t,X_[1]+(Y_[1]-X_[1])*t];return[m(p[0],p[1],q_[0]),m(p[2],p[3],q_[0]),m(p[2],p[3],q_[1]),m(p[0],p[1],q_[1])]};
  poly(nz([A,E,B,C],[.72,.93]),sh(hall?'#3c3f45':'#c9a53a',k));poly(nz([A,E,B,C],[.93,1]),sh('#f2efe6',k*.9));
  if(rs)poly([at(0,a,h0),at(L,a,h0),B,A],sh(hall?'#8f8a80':'#5c5f5e',k*(D=='s'?.95:.8)));
  if(hall&&D=='s'){const m0=at(0,a,h0-1.6),m1=at(L,a,h0-1.6),m2=at(L,a,h0-2.8),m3=at(0,a,h0-2.8);poly([m0,m1,m2,m3],'rgba(255,224,160,'+(.55*k).toFixed(3)+')')}}
 // blood that ran down the main stairs, step by step
 if(hall)for(let i=0;i<8;i++){const a=i*run/n,h=-(i+1)*dp/n;for(let j=0;j<5;j++){const r=zgH(i,j,252);if(r<.25+i*.07)continue;const u=L*(.30+.12*j*.6)+(zgH(j,i,253)-.5)*16,w=5+r*13,d=run/n,t0=zgH(i,j,254)*.3,A=at(u-w*.5,a+d*t0,h),B=at(u+w*.42,a+d*t0,h),C=at(u+w*.3,a+d,h),E=at(u-w*.36,a+d,h);poly([A,B,C,E],'rgba(96,10,14,'+(.62*dk(a)).toFixed(3)+')');if(i&&r>.6){const F_=at(u-w*.2,a,h+dp/n),G_=at(u+w*.1,a,h+dp/n),H_=at(u+w*.1,a,h),I_=at(u-w*.2,a,h);poly([F_,G_,H_,I_],'rgba(80,8,12,'+(.7*dk(a)).toFixed(3)+')')}}}
 // a rail down the middle of the main stairs and along the walls
 const rail=(u,c1,c2)=>{for(let i=0;i<=n;i+=2){const v=Math.min(run,i*run/n),a=at(u,v,hh(v)-2),b_=at(u,v,hh(v)+32),k=dk(v);q.strokeStyle=sh(c2,k);q.lineWidth=2;q.beginPath();q.moveTo(a[0],a[1]);q.lineTo(b_[0],b_[1]);q.stroke()}for(let i=0;i<n;i++){const v=i*run/n,w=(i+1)*run/n,a=at(u,v,hh(v)+32),b_=at(u,w,hh(w)+32),k=dk(v);for(const[lw,cc]of[[5,'#0d0f13'],[3,sh(c1,k)]]){q.strokeStyle=cc;q.lineWidth=lw;q.beginPath();q.moveTo(a[0],a[1]);q.lineTo(b_[0],b_[1]);q.stroke()}}};
 q.lineCap='round';if(hall)rail(L/2,'#c9a04a','#8a6a2c');else{if(vis0)rail(3,'#c8ced4','#7c868e');if(vis1)rail(L-3,'#c8ced4','#7c868e')}
 q.restore();
 // the edge of the floor round it: a steel lip, hazard paint at the top step
 q.save();q.lineWidth=2;q.strokeStyle='#14161c';q.strokeRect(x0-1,y0-1,x1-x0+2,y1-y0+2);const e=D=='n'?[x0,y1,x1-x0,6]:D=='s'?[x0,y0-6,x1-x0,6]:D=='e'?[x0-6,y0,6,y1-y0]:[x1,y0,6,y1-y0];if(hall){spR(q,'#b8913e',e[0],e[1]+1,e[2],1.6);spR(q,'rgba(0,0,0,.25)',e[0],e[1]+3,e[2],3)}else{spR(q,'#c9a53a',...e);q.beginPath();q.rect(...e);q.clip();q.fillStyle='#1c1d22';for(let i=-1;i<40;i++){const k=i*12;q.beginPath();if(ns){q.moveTo(e[0]+k,e[1]+6);q.lineTo(e[0]+k+6,e[1]);q.lineTo(e[0]+k+12,e[1]);q.lineTo(e[0]+k+6,e[1]+6)}else{q.moveTo(e[0],e[1]+k+6);q.lineTo(e[0]+6,e[1]+k);q.lineTo(e[0]+6,e[1]+k+6);q.lineTo(e[0],e[1]+k+12)}q.fill()}}q.restore()}
// people deep in a flight come out of the dark: its shade over them
function zgPitDark(){const V=HS.PV;if(!V||!V.ZS||V.z||!X||!X.save)return;for(const b of V.ZS){const[x0,y0,x1,y1,D,,,lk]=b;if(x0>cam.x+W||x1<cam.x||y0>cam.y+H||y1<cam.y)continue;const G=D=='n'?X.createLinearGradient(0,y1,0,y0):D=='s'?X.createLinearGradient(0,y0,0,y1):D=='e'?X.createLinearGradient(x0,0,x1,0):X.createLinearGradient(x1,0,x0,0);G.addColorStop(0,'rgba(4,6,12,0)');G.addColorStop(.45,'rgba(4,6,12,.12)');G.addColorStop(1,'rgba(4,6,12,'+(lk=='hall'?.62:.7)+')');X.fillStyle=G;X.fillRect(x0,y0,x1-x0,y1-y0)}}
// a flight that goes up to the next floor: solid steps against its wall, a painted side, a rail; the camera looks onto its treads
function zgStairUp(v){const o=v.o||{},w=o.vr>=.5?132:100,D=o.t=='110'||+o.tx==110?110:166,K=zgK(v),n=11,H=100,s=w/2,d=D/2,ST='#9a9d98',R='#6d716f',sd=whTx('zg|upsd|'+D,D,H,(q,W_,H_)=>{spR(q,'#8b8f8b',0,0,W_,H_);spR(q,'#4f8f78',0,H_-34,W_,5);for(let i=0;i<60;i++)spR(q,i%2?'rgba(255,255,255,.05)':'rgba(0,0,0,.07)',zgH(i,1,253)*W_,zgH(i,2,253)*H_,9,2)});
 for(let i=0;i<n;i++){const t1=d-i*D/n,t0=-d,h0=i*H/n,h1=(i+1)*H/n;K.layer();K.box(-s,s,t0,t1,h0,h1,ST,'#80847f');K.box(-s,s,t1-3,t1+.2,h1,h1+.5,'#c9a53a','#9a7d28')}
 K.layer();for(const e of[-s+3,s-3]){for(let i=0;i<=3;i++){const u=i/3*.92,t=d-3-u*(D-6),h=(u*n|0)*H/n+H/n;K.rod([e,t,h],[e,t,h+30],1.5,'#7c868e')}K.rod([e,d-3,38],[e,-d+12,100],2.6,'#c8ced4')}
 const M=K.done(102);return M}
spReg('stairup',{sh:'in',n:'Stairs up to the next floor (a standing flight)',cat:'office',m:zgStairUp,d:83,w:100,h:166,c:[100,166]});

// ---------- the elevators: a stone front round the four cars, a lit board over them, lamps between the doors ----------
function zgPortal(){const v={x:1928,y:1864,a:0},K=pvpKit(v,0),out=[];
 const st=zgTx('port',14,100,q=>{spR(q,'#cbc4b4',0,0,14,100);for(let i=0;i<70;i++)spR(q,i%2?'rgba(255,255,255,.16)':'rgba(90,76,56,.12)',zgH(i,1,261)*14,zgH(i,2,261)*100,3,1.4);for(const y of[24,50,76])spR(q,'rgba(60,50,38,.5)',0,y,14,1);spR(q,'#a89f8c',0,92,14,8);spR(q,'#b8913e',0,90,14,1.6);spR(q,'#b8913e',0,8,14,1.6)});
 const X_=[-224,-112,0,112,224];
 for(const x of X_){const w=Math.abs(x)>200?8:7;zgB(K,x-w,x+w,0,5,0,100,'#cbc4b4',{pt:st})}
 K.layer();for(const x of X_){zgB(K,x-3.4,x+3.4,5,8.4,60,72,'#b8913e');K.box(x-2.6,x+2.6,8.4,9,61.5,70.5,'#fff0cc','#ffe6b0')}
 // the call plates, the army's paper by the car that still runs
 K.layer();const pp=zgTx('evacp',18,22,q=>{spR(q,'#e8c020',0,0,18,22);spR(q,'#16161a',1,1,16,20);spR(q,'#e8c020',2,2,14,18);tpWords(q,'EVAC',9,4,'#16161a',1,1);tpWords(q,'ROOF',9,11,'#16161a',1,1);spR(q,'#16161a',8,17.4,2,2.4)});K.box(-121,-103,5,5.8,34,56,'#d8b020','#a08010',{pt:pp});
 const M=K.done(100);M.shadow=()=>{};M.wqx=1;tpLit(M,K,X_.map(x=>[x,11,66,'#ffdca0',26]));
 // the board on top of the wall: ELEVATORS, lit from behind
 const K2=pvpKit(v,0),bd=zgTx('elbd',300,30,q=>{spR(q,'#1c222b',0,0,300,30);spR(q,'#2b3440',2,2,296,26);spR(q,'#b8913e',0,0,300,1.6);spR(q,'#b8913e',0,28.4,300,1.6);kpText(q,'ELEVATORS',150,16,220,24,'#f6eccf');for(const x of[26,274]){spR(q,'#f6eccf',x-1.5,8,3,14);q.fillStyle='#f6eccf';q.beginPath();q.moveTo(x-7,12);q.lineTo(x,5);q.lineTo(x+7,12);q.fill();q.beginPath();q.moveTo(x-7,18);q.lineTo(x,25);q.lineTo(x+7,18);q.fill()}});
 zgB(K2,-150,150,-6,-1,100,128,'#1c222b',{pt:bd,nt:bd});for(const s of[-110,110])K2.rod([s,-3,96],[s,-3,102],3,'#5a656f');const B=K2.done(128);B.shadow=()=>{};tpLit(B,K2,[[-90,1,114,'#ffe2a8',40],[0,1,114,'#ffe2a8',44],[90,1,114,'#ffe2a8',40]]);return[M,B]}
// ---------- the floor of the atrium: brass strips between the slabs, a dark band along the walls, a ring round the fountain, the seal before the elevators ----------
function zgAtriumFloor(g){const x0=1096,y0=1800,x1=2554,y1=3320,BR='#a9843a';g.save();
 // slabs: every other one a shade darker
 const cs=184,ox=1824-cs/2-cs*4,oy=2470-cs/2-cs*4;g.beginPath();g.rect(x0,y0,x1-x0,y1-y0);g.clip();spR(g,'rgba(200,193,177,.45)',x0,y0,x1-x0,y1-y0);for(let i=0;i<9;i++)for(let j=0;j<9;j++)if((i+j)&1)spR(g,'rgba(96,88,72,.10)',ox+i*cs,oy+j*cs,cs,cs);
 // the band along the walls
 g.lineWidth=30;g.strokeStyle='rgba(78,92,100,.55)';g.strokeRect(x0+34,y0+84,x1-x0-68,y1-y0-118);g.lineWidth=1.8;g.strokeStyle=BR;for(const d of[17,-17])g.strokeRect(x0+34+d,y0+84+d,x1-x0-68-d*2,y1-y0-118-d*2);
 g.fillStyle=BR;for(let i=0;i<=9;i++){const x=ox+i*cs;if(x>x0+52&&x<x1-52)g.fillRect(x-.9,y0+102,1.8,y1-y0-154)}for(let j=0;j<=9;j++){const y=oy+j*cs;if(y>y0+104&&y<y1-52)g.fillRect(x0+52,y-.9,x1-x0-104,1.8)}
 // the ring round the fountain
 const el=(rx,ry,w,c)=>{g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.ellipse(1824,2470,rx,ry,0,0,7);g.stroke()};g.fillStyle='#c2baaa';g.beginPath();g.ellipse(1824,2470,262,182,0,0,7);g.fill();el(240,160,34,'#6d8894');el(240,160,2,'rgba(255,255,255,.18)');el(257,177,2,BR);el(223,143,2,BR);for(let i=0;i<36;i++){const a=i/36*Math.PI*2;g.save();g.translate(1824+Math.cos(a)*240,2470+Math.sin(a)*160);g.rotate(Math.atan2(Math.sin(a)*160,Math.cos(a)*240));spR(g,i%3?'rgba(255,255,255,.20)':'#d8cba4',-5,-2.4,10,4.8);g.restore()}
 // the seal where the elevators open: the hospital's cross in a star, its name round it
 const sx=1928,sy=2012,R=86;g.fillStyle='#b9b1a1';g.beginPath();g.arc(sx,sy,R+6,0,7);g.fill();g.fillStyle='#44606e';g.beginPath();g.arc(sx,sy,R,0,7);g.fill();g.fillStyle='#d6cfc0';g.beginPath();g.arc(sx,sy,R-22,0,7);g.fill();for(const[r,w]of[[R,2.4],[R-22,2],[R+6,1.6]]){g.lineWidth=w;g.strokeStyle=BR;g.beginPath();g.arc(sx,sy,r,0,7);g.stroke()}
 for(let i=0;i<8;i++){const a=i*Math.PI/4;g.fillStyle=i%2?'#8fa4ac':'#6d8894';g.beginPath();g.moveTo(sx+Math.cos(a-.2)*18,sy+Math.sin(a-.2)*18);g.lineTo(sx+Math.cos(a)*(R-26),sy+Math.sin(a)*(R-26));g.lineTo(sx+Math.cos(a+.2)*18,sy+Math.sin(a+.2)*18);g.fill()}spR(g,'#f1eee6',sx-9,sy-27,18,54);spR(g,'#f1eee6',sx-27,sy-9,54,18);spR(g,'#a8322c',sx-6.5,sy-24.5,13,49);spR(g,'#a8322c',sx-24.5,sy-6.5,49,13);
 const T='ZOMBVILLE GENERAL HOSPITAL * LEVEL ONE * ';for(let i=0;i<T.length;i++){const a=i/T.length*Math.PI*2-Math.PI*.98;g.save();g.translate(sx+Math.cos(a)*(R-11),sy+Math.sin(a)*(R-11));g.rotate(a+Math.PI/2);const f=SPFONT[T[i]];if(f){g.fillStyle='#e6d9b0';for(let j=0;j<15;j++)if(f>>(14-j)&1)g.fillRect((j%3)*2-3,(j/3|0)*2-5,2,2)}g.restore()}
 g.restore()}
{const A=CMAI.hfount,f0=A.f;A.f=(g,o)=>{if(!(PVPQ&&PVMD&&PVMD.id==ZGID&&PVMD.pv&&zgCan()))return f0(g,o);zgFountains(g,o)};
 const S_=CMAI.steps,s0=S_.f;S_.f=(g,o)=>{if(PVPQ&&PVMD&&PVMD.id==ZGID&&PVMD.pv&&zgCan())return;s0(g,o)};
 const F=CMAI.floor,l0=F.f;F.f=(g,o)=>{l0(g,o);if(PVPQ&&PVMD&&PVMD.id==ZGID&&PVMD.pv&&o.x==1088&&o.y==1792&&zgCan()){zgAtriumFloor(g);for(const M of zgPortal())pvpQueue(g,M)}}}
{const p0=pvDrawLo;pvDrawLo=()=>{const V=HS&&HS.PV;if(zgOn()&&V&&V.ZS&&!V.z&&X&&X.save){const pr=zgView3(),c=zgEye(),in_=(a,b,d,e)=>a<cam.x+W&&d>cam.x&&b<cam.y+H&&e>cam.y;for(const b of V.ZS)if(in_(b[0]-6,b[1]-6,b[2]+6,b[3]+6))zgPitOne(X,b,pr,c);if(V.ZW&&in_(V.ZW[0]-V.ZW[2],V.ZW[1]-V.ZW[3]-20,V.ZW[0]+V.ZW[2],V.ZW[1]+V.ZW[3]))zgWater(X,pr,...V.ZW)}return p0()}}
{const f0=cmFxTop;cmFxTop=(...a)=>{if(zgOn()&&zgCan())zgPitDark();return f0(...a)}}

//@lobby
// ================= the furniture: every piece built of parts (their flat pictures: maps/props/kit-hospital.js) =================
// faces that give their own light (section3.js, M.lit): L = [[s0, s1, t, h0, h1, picture, f (time → is it on; default always)], …] on the piece's front (+t)
const zgLitOn=(M,K,L)=>{M.lit=(M.lit||[]).concat(L.map(([s0,s1,t,h0,h1,tex,f])=>()=>{if(f&&!f(performance.now()/1000))return null;const{W3,V3}=K.Fr;return{P:[W3(s0,t,h0),W3(s1,t,h0),W3(s1,t,h1),W3(s0,t,h1)],n:V3(0,1,0),col:'rgba(0,0,0,0)',bare:1,tex,O:W3(s0,t,h1),Ua:V3((s1-s0)/tex.width,0,0),Va:[0,0,-(h1-h0)/tex.height]}}));return M};
// ---------- small things that lie or stand on desks and carts ----------
// a screen's picture: ui (a page of text), vit (traces), err (a red notice), off (dark, a reflection), scan (a slice of a scan)
const zgScr=(k,w,h)=>zgTx('scr|'+k+'|'+w+'|'+h,w,h,q=>{spR(q,'#0c1016',0,0,w,h);if(k=='off'){spR(q,'#1a222c',1,1,w-2,h-2);q.fillStyle='rgba(255,255,255,.10)';q.beginPath();q.moveTo(w*.3,1);q.lineTo(w*.55,1);q.lineTo(w*.25,h-1);q.lineTo(1,h-1);q.lineTo(1,h*.7);q.fill();return}
 if(k=='ui'){spR(q,'#1d5f9a',1,1,w-2,h-2);spR(q,'#e6eef6',2,2,w-4,2.6);for(let i=0;i<4;i++)spR(q,i==1?'#8fd0f4':'#6fb0dc',3,7+i*(h-10)/4,(w-7)*(.5+zgH(i,w,301)*.5),1.4)}
 if(k=='vit'){spR(q,'#071410',1,1,w-2,h-2);for(const[y,c]of[[.28,'#4ae07a'],[.55,'#e8d44a'],[.8,'#58c4f0']]){q.strokeStyle=c;q.lineWidth=1.1;q.beginPath();for(let x=2;x<w-7;x++){const u=(x*3+y*40)%18;q[x==2?'moveTo':'lineTo'](x,h*y+(y<.4?(u<1?-4:u<2?3:0):Math.sin(x*.7+y*9)*1.4))}q.stroke();spR(q,c,w-6,h*y-2,4,3.4)}}
 if(k=='err'){spR(q,'#3a0c0c',1,1,w-2,h-2);spR(q,'#e84030',3,h/2-4,w-6,8);spR(q,'#fff',5,h/2-1,w-10,1.6)}
 if(k=='scan'){spR(q,'#0a0f18',1,1,w-2,h-2);q.strokeStyle='#cfd8e0';q.lineWidth=1.6;q.beginPath();q.ellipse(w*.36,h/2,w*.2,h*.34,0,0,7);q.stroke();spR(q,'#8a96a2',w*.28,h*.36,w*.16,h*.3);for(let i=0;i<4;i++)spR(q,'#5fa8d8',w*.66,4+i*4,w*.26,1.4)}});
// a flat screen on its stand at (s, t): f 1 faces the viewer (south), −1 the other way (its back shows)
function zgMon(K,s,t,h,w,hh,k,f){f=f||1;K.layer();zgB(K,s-w*.24,s+w*.24,t-3,t+3,h,h+1.2,'#2c3036');K.rod([s,t-.6*f,h+1],[s,t-.6*f,h+5],1.8,'#23262c');K.layer();const tx=zgScr(k||'ui',Math.round(w),Math.round(hh)),bk=zgTx('monb|'+Math.round(w)+'|'+Math.round(hh),Math.round(w),Math.round(hh),q=>{spR(q,'#2b2f36',0,0,w,hh);spR(q,'#3a4048',2,2,w-4,hh*.4);for(let i=0;i<4;i++)spR(q,'#1c1f25',w*.3,hh*.5+i*2,w*.4,1);spR(q,'#8a929a',w/2-1.5,3,3,2)});
 return zgB(K,s-w/2,s+w/2,t-1.3,t+1.3,h+4,h+4+hh,'#2b2f36',f>0?{pt:tx,nt:bk}:{pt:bk,nt:tx})}
const zgKeys=(K,s,t,h,w)=>K.box(s-(w||8),s+(w||8),t-2.6,t+2.6,h,h+1,'#3a3f47','#22252b',{top:zgTop('kb|'+(w||8),(w||8)*2,5,(q,W_,H_)=>{spR(q,'#33383f',0,0,W_,H_);for(let y=0;y<3;y++)for(let x=0;x<W_-1;x+=2)spR(q,'#8a929b',x+.5,y*1.6+.4,1.3,1)})});
const zgPaper=(K,s,t,h,w,d,k)=>K.box(s-(w||4),s+(w||4),t-(d||5),t+(d||5),h,h+(k||.6),'#f4f3ec','#cfcdc2',{top:zgTop('pap|'+(w||4)+'|'+(d||5),(w||4)*2,(d||5)*2,(q,W_,H_)=>{spR(q,'#f3f2ea',0,0,W_,H_);spR(q,'#3d6f9a',1,1,W_-2,1.4);for(let y=4;y<H_-1;y+=1.8)spR(q,'#a4a9ac',1.2,y,W_*(.5+zgH(y|0,W_,302)*.35),.7)})});
const zgCup=(K,s,t,h,c)=>K.cylAt(s,t,1.7,h,h+4,'#3a2618',c||'#f2efe6',8);
const zgPhone=(K,s,t,h)=>{K.box(s-4,s+4,t-3.4,t+3.4,h,h+1.8,'#2c3037','#1b1e23');K.rod([s-3.4,t-1.6,h+2.8],[s+3.4,t-1.6,h+2.8],1.8,'#14161a');return K.box(s-2,s+2.6,t+.4,t+2.6,h+1.8,h+2,'#c8ced4','#8d979f')};
// a sign plate that stands out from a front: words in light letters
const zgPlateTx=(w,h,t,c,fg,px)=>zgTx('plt|'+w+'|'+h+'|'+t+'|'+c,w,h,q=>{spR(q,pcSh(c,.6),0,0,w,h);spR(q,c,1,1,w-2,h-2);spR(q,pcSh(c,1.25),1,1,w-2,1);kpText(q,t,w/2,h/2+.6,w-6,px||h*.72,fg||'#f6f4ec')});
// a piece of a ring wall about (0, tc): the front of a curved desk (a0 a1: angles, 90° points south); colours in turn
function zgArc(K,tc,r0,r1,a0,a1,h0,h1,top,side,n,ins){const p=K.Fr.W3(0,tc,0),at={x:p[0],y:p[1],a:K._a||0},K2=pvpKit(at,0),K3=pvpKit(at,0),d=(a1-a0)/n,pk=(c,i)=>Array.isArray(c)?c[i%c.length]:c;for(let i=0;i<n;i++){const N=K2.F.length;K2.ring(r0,r1,h0,h1,pk(top,i),pk(side,i),a0+d*i,a0+d*(i+1),1,ins);const G=K2.F.splice(N);G.forEach((f,j)=>{if(!(j==2&&typeof top=='string'||j==3&&i>0||j==4&&i<n-1))K2.F.push(f)})}if(typeof top=='string'){const O=[],I=[];for(let i=0;i<=n;i++){const a=a0+d*i,c=Math.cos(a),e=Math.sin(a);O.push(K2.Fr.W3(c*r1,e*r1,h1));I.unshift(K2.Fr.W3(c*r0,e*r0,h1))}K2.F.push({P:O.concat(I),n:[0,0,1],col:top})}
 K3.ring(r0,r1,h0,h1,'#000000','#000000',a0,a1,6);K.F.push(...K2.F);K.S.push(...K3.S);K.RX.push(...K3.RX);return K}

// ---------- the information desk: a curved front of upright boards, a white stone top, two screens, the lit i ----------
function zgInfo(v){const K=zgK(v);K._a=v.a;const tc=-144,R=160,A=.496,m=Math.PI/2,a0=m-A,a1=m+A,W1='#a97a4b',W2='#99693d',W3_='#b58656';
 zgArc(K,tc,R-20,R-3,a0+.01,a1-.01,0,4,'#2b2420','#2b2420',8);K.layer();zgArc(K,tc,R-21,R,a0,a1,4,26,'#8d6239',[W1,W2,W1,W3_,W2,W1],26,'#6f4c2b');K.layer();zgArc(K,tc,R-1.5,R+.6,a0,a1,24.4,26,'#ffe6b0','#ffe2a4',8);K.layer();zgArc(K,tc,R-24,R+3,a0-.008,a1+.008,26,30,'#f1f0eb','#cfcdc5',18,'#bdbbb3');
 K.layer();const pl=zgPlateTx(72,13,cmTxt((v.o||{}).tx,14)||'INFORMATION','#23579a');zgB(K,-37,37,R+tc-1.4,R+tc+1.8,9,21,'#23579a',{pt:pl});
 zgMon(K,-36,-7,30,19,13,'ui',-1);zgMon(K,34,-7,30,19,13,'err',-1);K.layer();zgKeys(K,-36,-14,30,7);zgKeys(K,34,-14,30,7);zgPhone(K,-14,-8,30);zgPaper(K,14,-6,30,4,5);zgPaper(K,18,-4,30.6,4,5);zgCup(K,56,-5,30,'#d8584a');
 // the bell, a rack of leaflets
 K.layer().cylAt(2,6,3,30,30.8,'#8a6a2c','#6a4f1e',10).layer().cylAt(2,6,2.6,30.8,32.6,'#e8c050','#b48c30',10).cylAt(2,6,.8,32.6,33.6,'#f4dc8a','#c8a040',6);K.layer();zgB(K,-62,-50,-4,2,30,33,'#d8dcdf');for(const[s,c]of[[-60,'#d85a48'],[-56,'#4a9ad0'],[-52,'#58a868']])K.box(s-1.7,s+1.7,-3,-1.8,31,40,c,pcSh(c,.8));
 // the i: a lit disc on a post
 K.layer().rod([62,-14,30],[62,-14,52],1.8,'#8d979f').layer();const iT=zgTx('idisc',22,22,q=>{q.fillStyle='#1b4a86';q.beginPath();q.arc(11,11,11,0,7);q.fill();q.fillStyle='#2f74c4';q.beginPath();q.arc(11,11,9.6,0,7);q.fill();spR(q,'#fff',9.6,9,3,8);spR(q,'#fff',8.4,16,5.6,1.6);spR(q,'#fff',9.6,4.6,3,3)});twPlate(K,iT,51,73,-14,51,73,null,1);
 return zgLitOn(tpLit(K.done(74),K,[[62,-13,62,'#8ac0ff',26],[0,17,15,'#9ac4f4',20]]),K,[[-37,37,R+tc+2,9,21,pl],[51,73,-13.3,51,73,iT]])}
// ---------- admissions: a long desk with three places, glass between them, a number over each ----------
function zgAdm(v){const K=zgK(v),t=cmTxt((v.o||{}).tx,16)||'ADMISSIONS',B='#2f5f80',fr=zgTx('admf',256,22,q=>{spR(q,B,0,0,256,22);for(let i=0;i<256;i+=32){spR(q,'rgba(255,255,255,.10)',i+1,1,30,19);spR(q,'rgba(6,20,34,.5)',i,0,1.2,22)}spR(q,'#a9784a',0,15,256,5);spR(q,'#c9996a',0,15,256,1.2);for(let i=0;i<256;i+=11)spR(q,'rgba(60,32,12,.4)',i,15,1,5)});
 zgB(K,-125,125,-11,11,0,4,'#20272e');K.layer();zgB(K,-128,128,-13,13,4,26,B,{pt:fr});K.layer();K.box(-130,130,-14.5,14.5,26,29,'#efeee9','#c9c7bf');K.layer();
 // the ledge people lean on, open at each place for a wheelchair
 for(const[a,b]of[[-130,-106],[-70,-20],[20,70],[106,130]]){zgB(K,a+1,b-1,8,13,29,37,'#a9784a');K.box(a,b,6,15,37,39,'#f4f3ee','#cfcdc5')}
 const pl=zgPlateTx(96,13,t,'#1f4f7c');zgB(K,-49,49,13,15.4,10,23,'#1f4f7c',{pt:pl});K.layer();for(const s of[-128,-44,44,128])zgB(K,s-1,s+1,-13,5,29,31,ZGST);
 [-88,0,88].forEach((s,i)=>{zgMon(K,s-10,-4,29,18,13,i==1?'off':'ui',-1);K.layer();zgKeys(K,s-10,-10.5,29,7);zgPaper(K,s+12,-6,29,4,5);if(i==1)zgCup(K,s+22,-4,29);else zgPhone(K,s+24,-7,29)});
 for(const s of[-128,-44,44,128]){sfPane(K,s,5,s,-13,31,56,1,0);sfPane(K,s,-13,s,5,31,56,-1,0)}K.layer();const N=[];
 ['1','2','3'].forEach((n,i)=>{const s=[-45,45,118][i],tx=zgTx('nr|'+n,14,14,q=>{spR(q,'#1a1a1e',0,0,14,14);spR(q,'#f0b820',1,1,12,12);spPix(q,n,7.5,2,'#1a1a1e',2,'c')});K.rod([s,11,39],[s,11,44],1.4,ZGSD);zgB(K,s-7,s+7,10,12,43,57,'#f0b820',{pt:tx,nt:tx});N.push([s-7,s+7,12.2,43,57,tx])});
 return zgLitOn(tpLit(K.done(58),K,[[0,15,16,'#9ac4f4',22],[-98,-6,40,'#8ac0ff',14],[78,-6,40,'#8ac0ff',14]]),K,[[-49,49,15.6,10,23,pl],...N])}
// ---------- seats on a beam (wseat: four, wseat2: two) ----------
const zgSeats=n=>v=>{const c=cmCol((v.o||{}).c,n>2?'#2f6fd0':'#7a7f88'),K=zgK(v),w=28,L=n*w,x=i=>-L/2+w/2+i*w,cu=zgTx('seat|'+c,24,20,q=>{spR(q,pcSh(c,.62),0,0,24,20);spR(q,c,1,1,22,18);spR(q,pcSh(c,1.25),2,2,20,2);spR(q,pcSh(c,.85),2,15,20,2);spR(q,pcSh(c,.72),11.5,4,1,11)}),W3=K.Fr.W3;
 for(const s of[-L/2+16,L/2-16]){zgB(K,s-2,s+2,-7,9,0,2,'#3c434b');K.rod([s,1,2],[s,1,10],3,'#59626b')}zgB(K,-L/2+3,L/2-3,-1,3,9,12,'#59626b');K.layer();
 for(let i=0;i<n;i++){const s=x(i);K.box(s-12,s+12,-5,10,12,14.6,pcSh(c,1.12),pcSh(c,.7),{top:zgTop('seatp|'+c,24,15,(q,W_,H_)=>{spR(q,pcSh(c,.8),0,0,W_,H_);spR(q,pcSh(c,1.1),1,1,W_-2,H_-2);spR(q,pcSh(c,1.3),2,H_-3,W_-4,1.4);spR(q,pcSh(c,.92),5,2,W_-10,H_-6)})})}
 K.layer();for(let i=0;i<n;i++){const s=x(i);zgPlate(K,[s-12,-10,35],[s+12,-10,35],[s+12,-6,14],[s-12,-6,14],[0,.98,.18],cu,c);zgPlate(K,[s+12,-12,35],[s-12,-12,35],[s-12,-8,14],[s+12,-8,14],[0,-.98,-.18],null,pcSh(c,.6));K.F.push({P:[[s-12,-10,35],[s+12,-10,35],[s+12,-12,35],[s-12,-12,35]].map(p=>W3(...p)),n:[0,0,1],col:pcSh(c,1.3)});for(const[e,g]of[[s-12,-1],[s+12,1]])K.F.push({P:[[e,-10,35],[e,-12,35],[e,-8,14],[e,-6,14]].map(p=>W3(...p)),n:K.Fr.V3(g,0,0),col:pcSh(c,.7)})}
 K.layer();for(let i=0;i<=n;i++){const s=-L/2+i*w;K.rod([s,-5,12],[s,-5,22],1.6,'#59626b');K.box(s-1.6,s+1.6,-7,8,22,24,'#2b3037','#1a1d22')}
 return K.done(36)};
// ---------- the lounge's couch: feet, two seat cushions, two at the back, round arms ----------
function zgLounge(v){const c=cmCol((v.o||{}).c,'#2aa8a0'),K=zgK(v),d=pcSh(c,.62),sd=((v.x*7+v.y*3)|0)%4,cs=(w,h)=>zgTx('cush|'+c+'|'+w+'|'+h,w,h,q=>{spR(q,pcSh(c,.7),0,0,w,h);spR(q,c,1,1,w-2,h-2);spR(q,pcSh(c,1.22),2,1.4,w-4,1.4);spR(q,pcSh(c,.84),2,h-3,w-4,1.6);for(let i=0;i<4;i++)spR(q,pcSh(c,.9),4+zgH(i,w,303)*(w-10),3+zgH(i,h,303)*(h-7),5,1)});
 for(const s of[-40,40])for(const t of[-10,10])K.rod([s,t,0],[s,t,4],2.2,'#2a2320');zgB(K,-44,44,-13,12,4,10,d);K.layer();for(const a of[-34,1])K.box(a,a+33,-7,13,10,16.5,pcSh(c,1.08),pcSh(c,.78),{pt:cs(33,7),top:zgTop('lgs|'+c,33,20,(q,W_,H_)=>{spR(q,pcSh(c,.86),0,0,W_,H_);spR(q,pcSh(c,1.1),1.4,1.4,W_-2.8,H_-2.8);spR(q,pcSh(c,1.2),3,H_-4,W_-6,1.4);spR(q,c,W_*.3,H_*.3,W_*.4,H_*.3)})});
 zgB(K,-44,44,-14,-9,10,32,d);K.layer();for(const a of[-34,1])K.box(a,a+33,-11,-5,16,33,pcSh(c,1.15),pcSh(c,.8),{pt:cs(33,17)});
 K.layer();for(const a of[-45,35]){const b=a+10;zgB(K,a,b,-13,14,4,20,c,{pt:cs(10,16)});K.layer();twExtr(K,Array.from({length:7},(_,i)=>{const u=Math.PI*i/6;return[(a+b)/2+5*Math.cos(u),20+4*Math.sin(u)]}),-13,14,[pcSh(c,.95),pcSh(c,1.1),pcSh(c,1.22),pcSh(c,1.22),pcSh(c,1.05),pcSh(c,.85),d],pcSh(c,.86),'t');K.layer()}
 if(sd==0){zgB(K,-28,-12,-3,7,16.6,20,'#e0d9c8');zgB(K,-26,-14,-2,6,20,22,'#ece6d8')}else if(sd==1)zgPaper(K,18,4,16.6,6,7);else if(sd==2)K.F.push({P:Array.from({length:9},(_,i)=>K.Fr.W3(12+Math.cos(i*.7)*(6+i%3*2),4+Math.sin(i*.7)*(4+i%2*2),16.7)),n:[0,0,1],col:'#7a1418'});
 return K.done(34)}
// ---------- a low table with magazines (hctab) ----------
function zgHctab(v){const K=zgK(v),sd=((v.x*3+v.y*5)|0)%5,mg=k=>zgTop('mag|'+k,8,11,(q,w,h)=>{const c=['#d8483c','#3f86d0','#e0a030','#4aa06a','#8a5ac0'][k];spR(q,c,0,0,w,h);spR(q,'#fff',1,1,w-2,2);spR(q,pcSh(c,1.4),1.4,4.4,w-3,4);spR(q,pcSh(c,.6),2,9,w-4,.8)});zgLegs(K,-24,24,-9,9,18,'#59626b',2);K.box(-23,23,-8,8,6,7.4,'#a78a64','#7d6446');K.layer();zgPaper(K,-10,0,7.4,5,5,1.4);K.layer();K.box(-27,27,-11,11,18,20.6,'#c9a878','#94764e',{top:zgTop('hct',54,22,(q,w,h)=>{spR(q,'#c6a474',0,0,w,h);for(let i=0;i<14;i++)spR(q,i%2?'rgba(120,80,40,.18)':'rgba(255,240,210,.2)',zgH(i,1,304)*w*.6,zgH(i,2,304)*h,16+zgH(i,3,304)*18,.8);spR(q,'#dcbf92',0,0,w,1);spR(q,'#94764e',0,h-1,w,1)})});K.layer();
 [[-15,-1],[-4,3],[11,-2]].forEach(([s,t],i)=>K.box(s-4,s+4,t-5.5,t+5.5,20.6,21.6+i*.2,'#e8e4da','#c9c5b8',{top:mg((sd+i*2)%5)}));zgCup(K,21,4,20.6,'#efe9dc');return K.done(26)}
// ---------- a leaf: a blade that rises and bends over, in four pieces, one half in the light ----------
function zgLeaf(K,s,t,h,az,len,up,w,c){const ca=Math.cos(az),sa=Math.sin(az),N=4,at=(u,o)=>{const r=len*u,z=h+up*Math.sin(u*2.1)*(1-.15*u)-len*.22*u*u,q=w*Math.sin(Math.min(1,.18+u*.95)*Math.PI)*o;return K.Fr.W3(s+ca*r-sa*q,t+sa*r+ca*q,z-Math.abs(o)*w*.18)};
 for(let i=0;i<N;i++)for(const o of[-1,1])K.F.push({P:[at(i/N,0),at(i/N,o),at((i+1)/N,o),at((i+1)/N,0)],n:[0,0,1],nl:1,col:pcSh(c,(o>0?1.08:.82)*(1-.10*(i%2)))});return K}
// a pot plant's leaves in a ring, n of them, and a second ring higher up
function zgBush3(K,s,t,h,n,len,up,w,c,sd){for(let i=0;i<n;i++)zgLeaf(K,s,t,h,i/n*6.283+zgH(i,sd,305)*.6,len*(.75+zgH(i,sd,306)*.4),up*(.8+zgH(i,sd,307)*.5),w,i%3?c:pcSh(c,1.18));const m=n*.6|0;for(let i=0;i<m;i++)zgLeaf(K,s,t,h+2,i/m*6.283+.4,len*.55,up*1.6,w*.9,pcSh(c,1.22));return K}
// ---------- the long planter by the fountain ----------
function zgPlanterB(v){const K=zgK(v),c='#8f8678',fr=zgTx('plb',100,20,q=>{spR(q,c,0,0,100,20);for(let i=0;i<60;i++)spR(q,i%2?'rgba(255,255,255,.10)':'rgba(40,30,20,.12)',zgH(i,1,308)*100,zgH(i,2,308)*20,3,1.3);for(const x of[33,66])spR(q,'rgba(30,24,18,.5)',x,0,1.2,20);spR(q,'#b8913e',0,14,100,1.6)});
 zgB(K,-47,47,-10,10,0,2,'#3c3a38');K.layer();zgB(K,-50,50,-12,12,2,20,c,{pt:fr,nt:fr});K.layer();K.box(-46,46,-8.5,8.5,20,20.3,'#33241a','#33241a');for(let i=0;i<12;i++){const s=-44+zgH(i,1,309)*86,t=-7+zgH(i,2,309)*13;K.box(s,s+2,t,t+1.6,20.3,21,i%2?'#5a4432':'#7a6a58','#2a1c12')}
 K.box(-51,51,-13,-9,20,21.6,'#aaa192','#7d7567').box(-51,51,9,13,20,21.6,'#aaa192','#7d7567').box(-51,-47,-9,9,20,21.6,'#aaa192','#7d7567').box(47,51,-9,9,20,21.6,'#aaa192','#7d7567');K.layer();
 for(const[s,k]of[[-31,.9],[31,.92],[0,1.12]]){K.rod([s,-1,20],[s+1,-1,20+24*k],3.2,'#6f5233',2);K.layer();zgBush3(K,s+1,-1,20+20*k,8,25*k,20*k,4.4,'#2f8a3c',s+50);K.layer()}
 for(const s of[-42,-16,17,43])zgBush3(K,s,3,20,5,9,8,2.6,'#4aa04a',s+90);return K.done(72)}
// ---------- the directory: a lit board on two steel posts ----------
function zgDir(v){const K=zgK(v),o=v.o||{},R=[['SURGERY','#5a9af0','<'],['PATIENT CARE','#4ac070','>'],['EMERGENCY','#f05a48','>'],['RADIOLOGY','#c078f0','>'],['LAB - PHARMACY','#f0c040','>'],['CAFETERIA','#f09040','<'],['CHAPEL','#e8e4d8','<']],fc=zgTx('dir|'+(o.tx||''),92,84,q=>{spR(q,'#0e1c2a',0,0,92,84);spR(q,'#17324a',1.4,1.4,89,81);spR(q,'#1f6f9c',1.4,1.4,89,15);kpText(q,cmTxt(o.tx,12)||'DIRECTORY',46,9.6,80,13,'#fff');R.forEach(([t,c,a],i)=>{const y=20.5+i*9;spR(q,'rgba(255,255,255,.06)',3,y-1.4,86,8);spR(q,c,5,y,5,5.4);kpText(q,t,45,y+3.2,58,7.6,'#eaf0f4');q.fillStyle=c;q.beginPath();if(a=='<'){q.moveTo(82,y);q.lineTo(82,y+5.4);q.lineTo(77,y+2.7)}else{q.moveTo(79,y);q.lineTo(79,y+5.4);q.lineTo(84,y+2.7)}q.fill()})}),bk=zgTx('dirb',92,84,q=>{spR(q,'#39424b',0,0,92,84);spR(q,'#4a545e',3,3,86,78);for(const x of[20,70])spR(q,'#2c343b',x,3,3,78)});
 zgB(K,-30,30,-6,6,0,2.4,'#4c555d');for(const s of[-24,24])K.rod([s,0,2],[s,0,18],3,ZGSD);K.layer();zgB(K,-47,47,-2.4,2.4,17,103,'#7c868e',{pt:fc,nt:bk});K.layer();zgB(K,-48,48,-3,4,103,106,ZGST);return zgLitOn(tpLit(K.done(106),K,[[0,3,60,'#8ac0f0',46]]),K,[[-47,47,2.6,17,103,fc]])}
// ---------- the self check-in post: a foot, a slim post, a screen that leans back ----------
function zgKiosk(v){const K=zgK(v),sc=zgTx('kio',20,20,q=>{spR(q,'#0f2438',0,0,20,20);spR(q,'#e9f1f6',1,1,18,18);spR(q,'#2f78b8',1,1,18,4);spR(q,'#2f9e74',2.6,7,6.6,4.6);spR(q,'#2f78b8',10.8,7,6.6,4.6);spR(q,'#c9d3da',2.6,13.4,14.8,3.6)});zgB(K,-10,10,-7,7,0,2.4,'#59626b');K.layer();zgB(K,-6.5,6.5,-4,3,2.4,36,ZGWH);zgB(K,-4,4,3,3.8,24,27,'#23272e');zgB(K,-4,4,3,3.8,16,20,'#2f78b8');K.layer();
 zgPlate(K,[-13,-6,57],[13,-6,57],[13,5,36],[-13,5,36],[0,.88,.47],null,ZGWH,'#c9d0d6');zgPlate(K,[-13,-8,56],[13,-8,56],[13,2.4,35],[-13,2.4,35],[0,-.88,-.47],null,'#b9c1c8');for(const[e,g]of[[-13,-1],[13,1]])K.F.push({P:[[e,-6,57],[e,-8,56],[e,2.4,35],[e,5,36]].map(p=>K.Fr.W3(...p)),n:K.Fr.V3(g,0,0),col:'#b4bcc3'});
 K.layer();zgPlate(K,[-10.4,-4.6,55],[10.4,-4.6,55],[10.4,4.5,38.4],[-10.4,4.5,38.4],[0,.88,.47],sc,'#0f2438');const f=K.F[K.F.length-1],M=tpLit(K.done(58),K,[[0,0,47,'#9acbf4',24]]);M.lit=[()=>({...f,bare:1,col:'rgba(0,0,0,0)'})];return M}
// ---------- the coffee bar: boards in front, a stone top, the machine, a glass case with what was baked that day, its name on a board over it ----------
function zgCbar(v){const K=zgK(v),t=cmTxt((v.o||{}).tx,14)||'COFFEE',BR='#5f3e25',fr=zgTx('cbf',154,26,q=>{spR(q,BR,0,0,154,26);for(let x=0;x<154;x+=9){const u=zgH(x,1,310);spR(q,u<.33?'#6d482c':u<.66?'#583922':'#644128',x,0,8.4,26);spR(q,'rgba(20,10,4,.55)',x+8.2,0,.9,26);spR(q,'rgba(255,220,170,.10)',x+1,0,1,26)}spR(q,'#b8913e',0,3,154,1.4)});
 zgB(K,-75,75,-11,11,0,4,'#1e1a18');K.layer();zgB(K,-77,77,-13,13,4,30,BR,{pt:fr});K.layer();K.box(-79,79,-15,15,30,33,'#38332f','#211d1a',{top:zgTop('cbt',158,30,(q,w,h)=>{spR(q,'#3a3531',0,0,w,h);for(let i=0;i<120;i++)spR(q,i%3?'rgba(255,255,255,.07)':'rgba(0,0,0,.22)',zgH(i,1,311)*w,zgH(i,2,311)*h,2,1)})});
 // the machine: steel, two groups, a rail of cups on top
 K.layer();const mf=zgTx('cbm',40,17,q=>{spR(q,'#a9b1b8',0,0,40,17);spR(q,'#c0392b',0,0,40,5);spR(q,'#fff',14,1.6,12,1.6);for(const x of[9,25]){spR(q,'#22262c',x,6,7,3);spR(q,'#22262c',x+2.6,9,2,3)}spR(q,'#2c3138',2,13.6,36,2.6);for(let i=0;i<4;i++)spR(q,i?'#e8c850':'#5ae07a',4+i*2.6,2,1.6,1.6)});zgB(K,-68,-28,-11,5,33,50,'#aeb6bd',{pt:mf});K.layer();for(let i=0;i<6;i++)K.cylAt(-64+i*6.4,-7,2.2,50,54,'#3c2a1c','#f2efe8',8);for(let i=0;i<5;i++)K.cylAt(-61+i*6.4,-1.4,2.2,50,54,'#3c2a1c','#e6e2d8',8);zgCup(K,-55,8,33,'#f2efe8');
 // the till, a jar, paper cups
 K.layer();zgB(K,-20,-6,-6,6,33,36,'#2c3138');zgMon(K,-13,-3,35,13,10,'ui',-1);K.layer();K.cylAt(2,4,3,33,40,'#cfe6ee','#a8cbd8',9);K.cylAt(2,4,3.2,40,41,'#b8913e','#8a6a2c',9);for(let i=0;i<3;i++)K.cylAt(9+i*5.4,-6,2,33,45-i*2,'#e8e2d4','#cfc7b4',8);
 // the case
 K.layer();zgB(K,26,74,-10,9,33,35,'#b8913e');K.box(27,73,-9,8,42.4,43,'#dfe8ec','#b8c4ca');K.layer();const bun=(s,t,h,c)=>K.cylAt(s,t,2.7,h,h+3,pcSh(c,1.15),c,7);for(let i=0;i<7;i++){bun(31+i*6.4,2+(i%2)*1.4,35,['#c98a4a','#e0b060','#8a5230'][i%3]);if(i!=4)bun(31+i*6.4,-4,35,['#e0b060','#a86a3a'][i%2])}K.layer();for(let i=0;i<6;i++)if(i!=2)bun(32+i*7,0,43,['#d8a050','#7a4628','#e8c890'][i%3]);
 K.layer();sfPane(K,27,8.6,73,8.6,35,53,0,1);sfPane(K,73,8.6,73,-9.6,35,53,1,0);sfPane(K,27,-9.6,27,8.6,35,53,-1,0);K.layer();for(const s of[26.6,73.4])for(const t_ of[-9.6,8.6])K.rod([s,t_,35],[s,t_,53],1.2,'#b8913e');K.box(26,74,-10.4,9.4,53,54.6,'#d8e4ea','#b8913e');K.box(28,72,6.8,8,51.4,52.8,'#fff2cc','#ffe9b0');
 // the board over it, on two posts, lamps under it
 K.layer();for(const s of[-76,76])K.rod([s,-13,33],[s,-13,82],2.2,'#2b2420');K.layer();const bd=zgTx('cbb|'+t,158,20,q=>{spR(q,'#1f1510',0,0,158,20);spR(q,'#3a2718',1.6,1.6,154.8,16.8);kpText(q,t,79,10.8,100,18,'#f6e2b4',null,'rgba(0,0,0,.5)');for(const x of[18,140]){spR(q,'#f6e2b4',x-6,7,11,7);spR(q,'#f6e2b4',x+5,8,3,4);spR(q,'#3a2718',x+5,9,1.6,2);for(const d of[-3,1])spR(q,'rgba(246,226,180,.6)',x+d,2.6,1.2,3)}});zgB(K,-79,79,-15,-11,79,98,'#3a2718',{pt:bd,nt:bd});for(const s of[-50,0,50]){K.rod([s,-10,79],[s,-10,72],.9,'#1b1512');K.layer();whCone(K,s,-10,5,1.6,67,72,[[67,'#2f8a6a']],10);K.layer();K.cylAt(s,-10,2.6,66,67.4,'#fff2cc','#ffe2a0',8)}
 return zgLitOn(tpLit(K.done(98),K,[[-50,-10,66,'#ffd890',26],[0,-10,66,'#ffd890',26],[50,-10,66,'#ffd890',26],[50,0,50,'#ffe6b0',22]]),K,[[-79,79,-10.8,79,98,bd]])}
// ---------- a velvet rope between two brass posts ----------
function zgStanch(v){const K=zgK(v),B='#d8b040',D='#9a7a24';for(const s of[-26,26]){K.cylAt(s,0,5.6,0,1.6,'#c8a038',D,12);K.layer().rod([s,0,1.6],[s,0,29],2.2,B).layer();K.cylAt(s,0,2,29,31.4,'#f0d078',B,8)}K.layer();const n=9,P=i=>{const u=i/n;return[-25+50*u,0,26-10*Math.sin(u*Math.PI)]};for(let i=0;i<n;i++)K.rod(P(i),P(i+1),3.4,i%2?'#a3222c':'#b52a34');for(const s of[-25,25])K.box(s-1.2,s+1.2,-1.2,1.2,24.6,27.4,'#f0d078',D);return K.done(32)}
// ---------- the army's barrier board: two posts on feet, a yellow board, hazard bars, a warning lamp on each post ----------
function zgQsign(v){const K=zgK(v),t=String(cmTxt((v.o||{}).tx,20)||'QUARANTINE').toUpperCase(),fc=zgTx('qs|'+t,70,44,q=>{spR(q,'#14141a',0,0,70,44);spR(q,'#f0c01c',1.4,1.4,67.2,41.2);spR(q,'#ffdc50',1.4,1.4,67.2,1.6);q.save();q.beginPath();q.rect(1.4,33,67.2,9.6);q.clip();q.fillStyle='#14141a';for(let x=-10;x<80;x+=12){q.beginPath();q.moveTo(x,43);q.lineTo(x+6,33);q.lineTo(x+12,33);q.lineTo(x+6,43);q.fill()}q.restore();spR(q,'#14141a',1.4,32,67.2,1.2);
  q.fillStyle='#14141a';q.beginPath();q.arc(35,11.4,8.6,0,7);q.fill();q.fillStyle='#f0c01c';for(let i=0;i<3;i++){const a=i*2.094-1.571;q.beginPath();q.arc(35+Math.cos(a)*4.2,11.4+Math.sin(a)*4.2,3,0,7);q.fill()}q.fillStyle='#14141a';q.beginPath();q.arc(35,11.4,2,0,7);q.fill();const L=t.split(' ');if(t.length>13&&L.length>1){kpText(q,L[0],35,24,64,8,'#14141a');kpText(q,L.slice(1).join(' '),35,30.4,64,7,'#14141a')}else kpText(q,t,35,26.6,64,10,'#14141a')}),bk=zgTx('qsb',70,44,q=>{spR(q,'#6a727a',0,0,70,44);spR(q,'#8a929a',2,2,66,40);spR(q,'#5a626a',2,20,66,3)});
 for(const s of[-24,24]){zgB(K,s-2,s+2,-9,9,0,2.4,'#3a3f38');K.rod([s,0,2],[s,0,80],2.6,'#4a5046')}zgB(K,-24,24,-1,1,12,15,'#4a5046');K.layer();zgB(K,-35,35,1,3.6,34,78,'#d8ac18',{pt:fc,nt:bk});K.layer();for(const s of[-24,24]){K.cylAt(s,1,3.4,80,82,'#2c3138','#1a1d22',8);K.cylAt(s,1,3,82,87,'#ffb830','#d88418',8)}
 return tpLit(K.done(87),K,[[-24,2,85,'#ffb030',20],[24,2,85,'#ffb030',20]])}
// ---------- a wet-floor board: two plates that lean on each other ----------
function zgWet(v){const K=zgK(v),fc=zgTx('wet',22,32,q=>{q.fillStyle='#17171b';q.beginPath();q.moveTo(4,0);q.lineTo(18,0);q.lineTo(22,32);q.lineTo(0,32);q.fill();q.fillStyle='#f2c81e';q.beginPath();q.moveTo(5,1.2);q.lineTo(17,1.2);q.lineTo(20.8,30.8);q.lineTo(1.2,30.8);q.fill();q.fillStyle='#17171b';q.beginPath();q.moveTo(11,6);q.lineTo(17.4,18);q.lineTo(4.6,18);q.fill();q.fillStyle='#f2c81e';q.fillRect(10.2,9.4,1.8,4.6);q.fillRect(10.2,15,1.8,1.6);spR(q,'#17171b',5,21,12,1.8);spR(q,'#17171b',6,24,10,1.6)});
 zgPlate(K,[-6,-1,31],[6,-1,31],[10,-9,0],[-10,-9,0],[0,-.97,.24],null,'#d0a818','#a88410');K.layer();zgPlate(K,[-11,.6,32],[11,.6,32],[11,8.6,0],[-11,8.6,0],[0,.97,.24],fc,'rgba(0,0,0,0)');K.rod([-5,0,31],[5,0,31],1.8,'#17171b');return K.done(32)}
// ---------- a bin with a swing lid ----------
function zgBin(v){const K=zgK(v),c='#c03a30';mnLoft(K,[[0,8.6,7],[1,9,7.4],[25,10.6,8.8],[26,10.6,8.8]],16,c,{p:5,cap:'#241210'});K.layer();mnLoft(K,[[26,11.4,9.4],[29,11.4,9.4],[33,9,7],[35.4,4,3]],16,'#8f2a24',{p:4});K.layer();const l=zgTx('binl',11,11,q=>{spR(q,'#fff',0,0,11,11);spR(q,'#c03a30',2,2,7,7);spR(q,'#fff',4,4,3,3)});K.box(-5.5,5.5,9.2,9.9,10,21,'#fff','#ddd',{pt:l});return K.done(36)}
// ---------- the atrium's columns: a square foot, a fluted shaft, a capital up under the roof ----------
function zgColumn(v){const K=zgK(v),c='#ece8de',tx=(k,h)=>zgTx('colm|'+k,28,h,q=>{spR(q,'#e6e1d5',0,0,28,h);for(let i=0;i<6;i++)spR(q,'rgba(120,110,92,.22)',zgH(i,k,312)*24,zgH(i,k,313)*h,9,1);spR(q,'#fbf9f3',0,0,28,1.2);spR(q,'#a8a292',0,h-1.2,28,1.2)}),T=(k,h)=>({pt:tx(k,h),nt:tx(k,h),s0:tx(k,h),s1:tx(k,h)});zgB(K,-14,14,-14,14,0,7,c,T(1,7));K.layer();mnLoft(K,[[7,12.6,12.6],[9.5,12.6,12.6],[11,10.6,10.6],[13,10.4,10.4],[86,9.4,9.4],[88,11,11],[90,11,11]],24,c,{f:(a,j)=>j>2&&j<5?1-.055*(1+Math.cos(a*12)):1,sp:.06});K.layer();zgB(K,-12.6,12.6,-12.6,12.6,90,94,c);K.layer();zgB(K,-15,15,-15,15,94,100,c,T(2,6));K.layer();K.ring(10.8,11.6,11.4,13,'#d8b250','#b8913e',0,Math.PI*2,20);return K.done(100)}
s3Own('hospital',{infodesk:[zgInfo,15,{b:[-76,-38,76,1],s:1,so:1}],admdesk:[zgAdm,15,{b:[-130,-30,130,0],s:1,so:1}],wseat:[zgSeats(4),8,{b:[-56,-20,56,2],s:1,so:1}],wseat2:[zgSeats(2),8,{b:[-28,-20,28,2],s:1,so:1}],lounge:[zgLounge,14,{b:[-45,-28,45,0],s:1,so:1}],hctab:[zgHctab,10,{b:[-27,-21,27,1],s:1,so:1}],
 planterb:[zgPlanterB,13,{b:[-51,-26,51,0],s:1,so:1}],dirboard:[zgDir,6,{b:[-30,-12,30,0],s:1}],hkiosk:[zgKiosk,7,{b:[-10,-14,10,0],s:1,so:1}],cbar:[zgCbar,15,{b:[-79,-30,79,0],s:1}],stanch:[zgStanch,5,{bs:[[-32,-10,-20,1],[-20,-7,20,-3],[20,-10,32,1]],s:1,so:1}],
 qsign:[zgQsign,8,{b:[-35,-17,35,1],s:1}],wetsign:[zgWet,9,{b:[-10,-18,10,0],s:1,so:1}],htrash:[zgBin,9,{b:[-11,-18,11,0],s:1,so:1}],column:[zgColumn,14,{b:[-15,-29,15,1],s:1}]});
//@/lobby

//@wards
// ================= surgery and the wards =================
const zgVar=v=>{const r=(v.o||{}).vr;return r==null?.2:+r};
// a rail along the side of a bed: two bars on three posts
const zgRail=(K,s,t0,t1,h0,h1,c)=>{c=c||'#aeb7be';for(const t of[t0,(t0+t1)/2,t1])K.rod([s,t,h0],[s,t,h1],1.3,c);K.rod([s,t0,h1],[s,t1,h1],2,pcSh(c,1.15));return K.rod([s,t0,(h0+h1)/2],[s,t1,(h0+h1)/2],1.3,c)};
// a stain on something flat at height h
const zgStain=(K,s,t,r,h,sd,c)=>{K.F.push({P:Array.from({length:10},(_,i)=>{const a=i*.6283,k=r*(.62+zgH(i,sd,321)*.6);return K.Fr.W3(s+Math.cos(a)*k,t+Math.sin(a)*k*.86,h)}),n:[0,0,1],nl:1,col:c||'#8a1a1e'});return K};
// someone under a sheet, on a bed or a stretcher: from t0 (the head) to t1 (the feet), lying at height h
function zgBody(K,t0,t1,h,w,sd){const c='#eceae2',m=(t0+t1)/2,l=(t1-t0)/2;K.layer();mnLoft(K,[[h,w,l],[h+3,w*.97,l*.98],[h+6,w*.72,l*.9],[h+7.6,w*.34,l*.72]],18,c,{p:2.6});K.layer();mnLoft(K,[[h+1,7,7.4,0,t0+7],[h+6,6.6,7,0,t0+7],[h+9.6,4.4,4.8,0,t0+7],[h+11,1.4,1.6,0,t0+7]],12,c);mnLoft(K,[[h+1,6.6,4,0,t1-5],[h+7,5.4,3,0,t1-5],[h+9.4,2,1.4,0,t1-5]],10,c);
 K.layer();zgStain(K,2,m-l*.25,w*.42,h+7.8,sd,'#8d1c20');zgStain(K,-w*.3,m+l*.22,w*.24,h+7.7,sd+3,'#a02a2c');return K}
// drapes, blankets: cloth with soft folds
const zgCloth=(k,c,w,h,vt)=>zgTx('cl|'+k+'|'+c+'|'+w+'|'+h,w,h,q=>{spR(q,c,0,0,w,h);const n=vt?w:h;for(let i=0;i<n;i+=6){const u=zgH(i,w,322);spR(q,u<.5?pcSh(c,.88):pcSh(c,1.1),vt?i:0,vt?0:i,vt?2:w,vt?h:1.6)}for(let i=0;i<w*h/160;i++)spR(q,i%2?pcSh(c,.93):pcSh(c,1.06),zgH(i,1,323)*w,zgH(i,2,323)*h,vt?1.4:9,vt?9:1.4)});

// ---------- a hospital bed: head to the north. A frame on castors, a raised back, pillow, blanket; made (var under .33), thrown back with blood (under .66), or someone under the sheet ----------
function zgBed(v){const K=zgK(v),r=zgVar(v),c=cmCol((v.o||{}).c,'#8ab4e8'),WD='#c9a67a',P='#d5dade',sd=((v.x+v.y*3)|0)%17,hb=(w,h)=>zgTx('hb|'+w+'|'+h,w,h,q=>{spR(q,'#a8adb2',0,0,w,h);spR(q,'#e9edf0',1,1,w-2,h-2);spR(q,WD,3,3,w-6,h-9);for(let i=0;i<8;i++)spR(q,'rgba(110,70,30,.20)',4+zgH(i,1,324)*(w-20),4+zgH(i,2,324)*(h-12),12,.8);spR(q,'#fff',2,1.4,w-4,1)});
 zgWheels(K,-19,19,-40,40,2.6,7);zgB(K,-20,20,-42,42,6,9,'#8d979f');K.rod([-14,-24,9],[-14,16,15],2.4,'#6d7880').rod([14,-24,9],[14,16,15],2.4,'#6d7880').rod([-14,20,9],[-14,-16,15],2.4,'#6d7880').rod([14,20,9],[14,-16,15],2.4,'#6d7880');K.layer();zgB(K,-24,24,-46,46,14,17,'#b9c1c8');K.layer();
 // headboard and footboard, the chart on the foot
 zgB(K,-25,25,-50,-46.6,9,42,P,{pt:hb(50,33),nt:hb(50,33)});K.layer();
 // the mattress: its back raised
 const M_='#dfe5ea';twExtr(K,[[-45,17],[-8,17],[-8,22.5],[-45,33]],-22.5,22.5,['#aeb6bd','#c9d0d6','#f0f3f5','#b9c1c8'],'#c3cad1');zgB(K,-22.5,22.5,-8,46,17,22.5,M_);K.layer();
 // pillow, lying on the slope
 mnLoft(K,[[30.6,14,6.6,0,-36.6],[33.2,15.4,7.6,0,-36.8],[36,14.4,6.8,0,-37],[37.6,9,3.6,0,-37]],16,'#f7f7f3',{p:3.6});K.layer();
 if(r<.66){const t0=r<.33?-4:14,tx=zgCloth('bed',c,46,30,0);
  // the blanket: over the mattress and down both sides
  K.box(-23.6,23.6,t0,45,22.5,24.4,pcSh(c,1.08),pcSh(c,.86),{top:zgTop('bl|'+c+'|'+(r<.33?1:0),47,45-t0|0,(q,w,h)=>{spR(q,c,0,0,w,h);for(let i=0;i<h;i+=7)spR(q,i%2?pcSh(c,.9):pcSh(c,1.1),0,i+zgH(i,3,325)*3,w,1.6);for(let i=0;i<22;i++)spR(q,i%2?pcSh(c,.94):pcSh(c,1.07),zgH(i,1,325)*w,zgH(i,2,325)*h,8,2)})});for(const s of[-1,1])K.box(s<0?-24.6:23.4,s<0?-23.4:24.6,t0+1,44,14.6,24,pcSh(c,1.02),pcSh(c,.78),{end:tx});
  K.layer();if(r<.33)K.box(-23.9,23.9,-9,-3,22.6,25,'#fafaf6','#dcdcd4');else{twExtr(K,[[11,22.6],[19,22.6],[19,26.4],[15,28],[11.6,26]],-24,20,['#d8d8d0','#e6e6de','#fbfbf7','#f2f2ea','#d0d0c8'],pcSh(c,.9));zgStain(K,3,-1,9,22.7,sd);zgStain(K,-9,6,5,22.7,sd+5,'#a02a2c')}}
 else{zgBody(K,-40,42,23,19,sd)}
 K.layer();zgB(K,-25,25,47,50,9,33,P,{pt:hb(50,24),nt:hb(50,24)});K.layer();zgPlate(K,[-7,50.6,29],[7,50.6,29],[7,50.8,14],[-7,50.8,14],[0,1,0],zgTx('chart',14,15,q=>{spR(q,'#8a5a30',0,0,14,15);spR(q,'#f4f3ec',1,2,12,12);spR(q,'#8d979f',4,0,6,2.4);for(let i=0;i<4;i++)spR(q,i==1?'#c0392b':'#9aa0a4',2.4,5+i*2.1,6+zgH(i,1,326)*4,.9)}),'#8a5a30');
 K.layer();const up=sd%3;zgRail(K,-26,-34,-10,up==0?12:20,up==0?22:35);zgRail(K,26,-34,-10,20,35);if(up)zgRail(K,-26,-2,20,20,33);if(up==2)zgRail(K,26,-2,20,20,33);
 K.layer();zgB(K,26.6,28.6,-26,-18,28,35,'#f0f3f5');return K.done(42)}
// ---------- a screen on wheels round a bed: three panels that fold, cloth in steel frames ----------
function zgScreen(v){const K=zgK(v),c=cmCol((v.o||{}).c,'#4a7fc0'),A=[[-37.5,3.4],[-12.6,-3.4],[12.6,3.4],[37.5,-3.4]],H=60,W3=K.Fr.W3,S_='#c6ced6';for(const[s,t]of A){K.rod([s,t,3],[s,t,H+1.6],2,S_);K.rod([s,t-6,2.4],[s,t+6,2.4],1.6,'#7c868e');for(const d of[-6,6])K.cylAt(s,t+d,1.5,0,2.6,'#3a3f46','#1a1c21',6)}
 K.layer();for(let i=0;i<3;i++){const[a,b]=A[i],[d,e]=A[i+1],L=Math.hypot(d-a,e-b),nx=-(e-b)/L,ny=(d-a)/L,tx=zgTx('scr3|'+c+'|'+i,26,52,q=>{spR(q,c,0,0,26,52);for(let x=0;x<26;x+=4.4){spR(q,pcSh(c,.80),x,0,1.5,52);spR(q,pcSh(c,1.16),x+2.2,0,1.2,52)}spR(q,pcSh(c,.7),0,0,26,1.6);spR(q,pcSh(c,.74),0,49,26,3);if(i==1){}});
  for(const g of[1,-1]){const o=g*.4,p=[[a+nx*o,b+ny*o],[d+nx*o,e+ny*o]],q=g>0?p:[p[1],p[0]],Q=[W3(q[0][0],q[0][1],8),W3(q[1][0],q[1][1],8),W3(q[1][0],q[1][1],H),W3(q[0][0],q[0][1],H)];K.F.push({P:Q,n:K.Fr.V3(nx*g,ny*g,0),col:c,tex:tx,O:Q[3],Ua:[0,1,2].map(j=>(Q[2][j]-Q[3][j])/26),Va:[0,0,-(H-8)/52]})}
  K.S.push({P:[W3(a,b,H),W3(d,e,H),W3(d,e,8),W3(a,b,8)]});K.hide([[a,b-.8],[d,e-.8],[d,e+.8],[a,b+.8]].map(p=>W3(p[0],p[1],0)),8,H,[W3(a,b,8),W3(d,e,8),W3(d,e,H),W3(a,b,H)])}
 K.layer();for(let i=0;i<3;i++){const[a,b]=A[i],[d,e]=A[i+1];K.rod([a,b,H+.8],[d,e,H+.8],1.8,S_).rod([a,b,7.4],[d,e,7.4],1.6,S_)}return K.done(H+2)}
// ---------- an armchair that leans back, its footrest folded in ----------
function zgRecl(v){const K=zgK(v),c=cmCol((v.o||{}).c,'#7a7f88'),d=pcSh(c,.66),sd=((v.x+v.y)|0)%5,cs=(w,h)=>zgTx('rc|'+c+'|'+w+'|'+h,w,h,q=>{spR(q,pcSh(c,.72),0,0,w,h);spR(q,c,1,1,w-2,h-2);spR(q,pcSh(c,1.2),2,1.6,w-4,1.4);for(let y=h*.36;y<h-2;y+=h*.3)spR(q,pcSh(c,.78),2,y,w-4,1.2)});
 zgB(K,-20,20,-11,11,0,3,'#26282d');zgB(K,-21,21,-12,12,3,9,d);K.layer();K.box(-13.5,13.5,-6,14,9,15.5,pcSh(c,1.1),pcSh(c,.76),{pt:cs(27,7),top:zgTop('rct|'+c,27,20,(q,w,h)=>{spR(q,pcSh(c,.84),0,0,w,h);spR(q,pcSh(c,1.08),1.4,1.4,w-2.8,h-2.8);spR(q,pcSh(c,.95),5,4,w-10,h-9)})});K.layer();
 twExtr(K,[[-6,14],[-13,14],[-16,41],[-9.6,42]],-14,14,[d,pcSh(c,.7),pcSh(c,1.2),pcSh(c,.98)],pcSh(c,.74));K.layer();zgPlate(K,[-13,-9.2,41],[13,-9.2,41],[13,-5.6,15],[-13,-5.6,15],[0,.99,.13],cs(26,26),c);K.layer();for(const s of[-20.5,14]){zgB(K,s,s+6.5,-12,13,3,21,c,{pt:cs(6,18)});zgB(K,s-.6,s+7.1,-11,13.6,21,23,'#4a3524')}
 if(sd==1){K.layer();mnLoft(K,[[16,9,5,0,-1],[19,10,6,0,-1],[22,6,3,0,-1]],12,'#ece8dc',{p:3})}else if(sd==3){K.layer();K.box(-13,8,-3,14.6,15.6,17,'#5f9ab8','#46788f');K.box(-13,8,14.2,15,4,16.6,'#5f9ab8','#46788f')}return K.done(42)}
// ---------- the vitals monitor on its stand ----------
function zgVitals(v){const K=zgK(v),dead=zgH(v.x|0,v.y|0,327)<.3,sc=dead?zgTx('flat',24,15,q=>{spR(q,'#071410',0,0,24,15);spR(q,'#4ae07a',1,7,17,1.2);spR(q,'#e84030',19,2,4,4);spR(q,'#e84030',19,9,4,4)}):zgScr('vit',24,15);zgStar(K,0,0,8,'#7c868e');K.layer().rod([0,0,3],[0,0,46],2.2,'#aeb7be');
 // the basket with its leads
 K.layer();zgB(K,-6,6,1,8,24,25,'#7c868e');for(const[a,b,c,d]of[[-6,1,-6,8],[-6,8,6,8],[6,8,6,1]])K.rod([a,b,30],[c,d,30],1.1,'#aeb7be');for(const[a,b]of[[-6,8],[6,8],[0,8]])K.rod([a,b,25],[a,b,30],1,'#aeb7be');K.rod([-3,4,26],[3,6,28],2,'#2f6fae').rod([3,3,27],[-2,5,29],2,'#c0392b');K.layer();
 zgB(K,-14.5,14.5,-4,4,44,64,'#e4e9ed',{pt:zgTx('vf',29,20,q=>{spR(q,'#cdd4da',0,0,29,20);spR(q,'#20252b',1.6,1.4,25.8,16);for(let i=0;i<4;i++)spR(q,['#4ae07a','#e8c850','#8d979f','#8d979f'][i],4+i*4,18,2.4,1.4)})});K.layer();K.box(-12,12,4,4.4,47,62,'#0a1410','#0a1410',{pt:sc});K.rod([-5,-1,64],[-5,-1,67],1.4,'#59626b').rod([5,-1,64],[5,-1,67],1.4,'#59626b').rod([-5,-1,67],[5,-1,67],1.8,'#59626b');
 return zgLitOn(tpLit(K.done(67),K,[[0,5,55,dead?'#e05848':'#5ae08a',20]]),K,[[-12,12,4.6,47,62,sc]])}
// ---------- a drip: five feet, a pole with two hooks, a bag, its line down to the pump ----------
function zgDrip(v){const K=zgK(v),b=zgH(v.x|0,v.y|0,328),red=b<.25,mt=b>.72,bg=zgTx('bag|'+(red?1:mt?2:0),9,14,q=>{q.fillStyle=red?'#a01c22':mt?'#dfe9ee':'#cfe6f2';q.fillRect(0,0,9,14);spR(q,'rgba(255,255,255,.55)',1,1,1.4,11);if(!mt){spR(q,red?'#7a1016':'#9cc6de',0,5,9,9)}spR(q,'#f6f6f2',2.4,5,5,5);spR(q,red?'#c0392b':'#2f78b8',3,6,3.8,1.2)});
 zgStar(K,0,0,8,'#8d979f');K.layer().rod([0,0,3],[0,0,74],1.8,'#c6ced6').rod([-7,0,73],[7,0,73],1.4,'#c6ced6').rod([-7,0,73],[-7,0,70],1.2,'#c6ced6').rod([7,0,73],[7,0,70],1.2,'#c6ced6');K.layer();K.box(-11.4,-2.6,-1,1.2,55,69.6,red?'#a01c22':'#d8ecf6',red?'#7a1016':'#a8cadc',{pt:bg,nt:bg});K.rod([-7,.6,55],[-6,1.4,50],1,'#cfe0ea').rod([-6,1.4,50],[-3,3,42],.9,red?'#a01c22':'#cfe0ea').rod([3,3,34],[9,5,20],.9,red?'#a01c22':'#cfe0ea').rod([9,5,20],[6,9,8],.9,red?'#a01c22':'#cfe0ea');
 K.layer();zgB(K,-4.6,4.6,.6,5,34,45,'#e4e9ed',{pt:zgTx('pump',9,11,q=>{spR(q,'#dfe5ea',0,0,9,11);spR(q,'#12304a',1,1.4,7,4);spR(q,'#7ad0f0',2,2.6,4,1.4);spR(q,'#4ae07a',1.4,7,2,1.6);spR(q,'#e84030',5,7,2,1.6)})});return tpLit(K.done(75),K,[[0,5,42,'#7ad0f0',10]])}
// ---------- the table that rolls over a bed ----------
function zgOverbed(v){const K=zgK(v);zgB(K,-15,-11,-8,8,0,3,'#7c868e');zgB(K,-15,12,-8,-5.4,0,2.6,'#7c868e').box(-15,12,5.4,8,0,2.6,'#8d979f','#6a747c');K.layer().rod([-13,0,3],[-13,0,30],3.4,'#aeb7be').layer();K.box(-21,21,-9,9,30,32,'#d9c49c','#a78c62',{top:zgTop('ovb',42,18,(q,w,h)=>{spR(q,'#d6bf94',0,0,w,h);for(let i=0;i<9;i++)spR(q,'rgba(130,96,50,.22)',zgH(i,1,329)*w*.6,zgH(i,2,329)*h,18,.8);spR(q,'#efe0bf',0,0,w,1);spR(q,'#a78c62',0,h-1,w,1)})});K.layer();
 K.box(-8,12,-6,6,32,33.2,'#c9503f','#8f3428');K.layer();K.cylAt(0,0,4.6,33.2,34,'#f6f4ee','#d8d4c8',12);K.layer();K.cylAt(0,0,2.8,34,35.2,'#c9a04a','#a07a30',8);K.box(6,10,-3,1,33.2,35.4,'#efe9dc','#cfc7b4');zgCup(K,8.4,4,33.2,'#7ab8e8');return K.done(38)}
// ---------- a steel cabinet of drawers ----------
const zgDrw=(k,w,h,n,c)=>zgTx('drw|'+k+'|'+w+'|'+h+'|'+c,w,h,q=>{spR(q,pcSh(c,.6),0,0,w,h);const d=h/n;for(let i=0;i<n;i++){spR(q,c,1,i*d+1,w-2,d-1.6);spR(q,pcSh(c,1.18),1,i*d+1,w-2,1);spR(q,pcSh(c,.5),w/2-3.6,i*d+d*.5,7.2,2);spR(q,'#e8ecef',w/2-3.6,i*d+d*.5-.4,7.2,1);spR(q,'#f2f0e6',w/2-3,i*d+d*.22,6,2)}});
function zgCab(v){const K=zgK(v),c='#a6afb7',sd=((v.x*3+v.y)|0)%3;zgB(K,-10.4,10.4,-6.4,6.4,0,2,'#3a4048');zgB(K,-11,11,-7,7,2,37,c,{pt:zgDrw('c',22,35,3,c)});K.layer();if(sd==1){zgB(K,-11,11,7,12,26,36,pcSh(c,.95),{pt:zgDrw('c1',22,10,1,c)});for(let i=0;i<5;i++)K.box(-9,9,7.6+i*.8,8+i*.8,36,37,'#f0eee4','#d8d4c4')}
 K.layer();if(sd!=2)zgPaper(K,-3,0,37,5,5,2);else{K.cylAt(0,0,3.6,37,42,'#a8553a','#84402a',9);K.layer();zgBush3(K,0,0,42,6,8,9,2.4,'#3f9a48',3)}zgCup(K,7,2,37,'#c9d6dd');return K.done(38)}
// ---------- the linen cart: clean sheets on wire shelves, or the blue hamper for the dirty ones (var .5 and up) ----------
function zgLinen(v){const K=zgK(v),r=zgVar(v),W_=19,D=8;zgWheels(K,-W_,W_,-D,D,2.2,5);if(r<.5){for(const s of[-W_,W_])for(const t of[-D,D])K.rod([s,t,4],[s,t,58],1.5,'#c6ced6');for(const h of[5,22,39]){zgB(K,-W_,W_,-D,D,h,h+1.2,'#aeb7be');K.layer();for(let i=0;i<4;i++)for(let j=0;j<3;j++){const c=(i*3+h)%5==0?'#8ab4e8':j%2?'#f6f5ef':'#eae9e1';K.box(-17.6+i*8.9,-9.4+i*8.9,-6.6,6.8,h+1.2+j*3.6,h+4.4+j*3.6,c,pcSh(c,.86))}K.layer()}return K.done(60)}
 const c='#3f73ae';for(const s of[-W_,W_])for(const t of[-D,D])K.rod([s,t,4],[s,t,54],1.7,'#c6ced6');zgB(K,-W_,W_,-D,D,4,6,'#8d979f');K.layer();mnLoft(K,[[6,16,6.4],[16,17.8,8],[34,18.6,8.4],[50,18.4,8],[52,19.2,8.8],[54,19.2,8.8]],20,c,{p:5,cap:'#1f3c60',f:(a,j)=>j>0&&j<4?1+.03*Math.sin(a*9+j):1});K.layer();
 mnLoft(K,[[52,14,6.4],[57,12.6,6],[61,8,4],[63,2.4,1.6]],14,'#efeee6',{f:(a,j)=>1+.12*Math.sin(a*5+j*2)});K.layer();zgStain(K,-3,1,4,62.6,3);twExtr(K,[[8.2,53],[10,54],[10.4,36],[9.2,34]],4,13,['#dcdbd2','#f0efe8','#fbfaf4','#d2d1c8'],'#e0dfd6');return K.done(64)}
// ---------- a stretcher (var under .4 made up, under .7 bloodied, else someone under the sheet) ----------
function zgGurney(v){const K=zgK(v),r=zgVar(v),S_='#b4bdc4',sd=((v.x+v.y)|0)%13;zgWheels(K,-10,10,-26,26,2.8,0);for(const s of[-10,10]){K.rod([s,-26,5],[s,14,20],2,'#7c868e').rod([s,26,5],[s,-14,20],2,'#7c868e')}K.rod([-10,-26,5],[10,-26,5],1.6,'#7c868e').rod([-10,26,5],[10,26,5],1.6,'#7c868e');K.layer();zgB(K,-13,13,-31,31,20,22.6,S_);K.layer();
 zgB(K,-11.6,11.6,-10,30,22.6,26.6,'#30363e');twExtr(K,[[-30,22.6],[-10,22.6],[-10,26.6],[-30,31]],-11.6,11.6,['#22262c','#2a3038','#454d57','#30363e'],'#2a3038');K.layer();
 if(r<.7){K.box(-12,12,-10,30.6,26.6,27.6,'#f3f3ee','#d6d6ce');twExtr(K,[[-30.4,31.2],[-10,26.8],[-10,27.8],[-30.4,32.2]],-12,12,['#d6d6ce','#d6d6ce','#f6f6f1','#e4e4dc'],'#dadad2');K.layer();mnLoft(K,[[31,9,4,0,-25],[33.4,9.6,4.6,0,-25],[35,6,2.6,0,-25]],12,'#fbfbf8',{p:3});if(r>=.4){zgStain(K,1,2,7,27.7,sd);zgStain(K,-4,14,4,27.7,sd+4,'#a02a2c')}}else zgBody(K,-29,30,27,10.4,sd);
 K.layer();for(const s of[-13.4,13.4])zgRail(K,s,-12,14,s<0&&sd%2?15:22,s<0&&sd%2?20:31);K.rod([-9,-31,22],[-9,-35,29],1.7,S_).rod([9,-31,22],[9,-35,29],1.7,S_).rod([-9,-35,29],[9,-35,29],2.2,'#2b3037');K.rod([12,-27,22],[12,-27,58],1.4,S_).rod([12,-27,58],[7,-27,58],1.2,S_);K.layer();K.box(4.4,9,-27.8,-26.4,47,57,'#d8ecf6','#a8cadc');return K.done(60)}
// ---------- a wheelchair (var .5 and up: tipped on its side) ----------
function zgWheelchair(v){const r=zgVar(v),dn=(v.o||{}).vr!=null&&r>=.5,V_={x:v.x,y:v.y,a:v.a+(dn?.7:Math.PI/2+(zgH(v.x|0,v.y|0,331)-.5)*.5),o:v.o},K=pvpKit(V_,0),B='#23272e',S_='#aeb7be',ch='#2f3d52';
 const wh=t=>{whWheel(K,-3,t-.7,t+.7,10,10,t<0?-1:1,'#1d1f24','#aeb7be',16);const k=t<0?-1:1;for(let i=0;i<6;i++){const a=i*1.047;K.rod([-3,t+k*.9,10],[-3+Math.cos(a)*9,t+k*.9,10+Math.sin(a)*9],.7,'#d8dde2')}};
 wh(-10);K.layer();for(const t of[-8,8]){K.rod([-8,t,9],[-8,t,33],1.6,S_).rod([-8,t,33],[-13,t,33],1.8,S_).rod([-13,t,33],[-16,t,33],2.6,B).rod([-8,t,14],[9,t,14],1.6,S_).rod([9,t,14],[14,t,4],1.5,S_).rod([-7,t,22],[5,t,22],1.4,S_).rod([5,t,22],[7,t,14],1.4,S_);whWheel(K,9,t-1,t+1,2.6,2.6,t<0?-1:1,'#1d1f24','#8d979f',9)}
 K.layer();zgB(K,-8,8,-7.4,7.4,13.6,15.4,ch);zgB(K,-9,-7.4,-7.4,7.4,16,33,ch);K.layer();for(const t of[-8,8])zgB(K,-6,5,t-1.6,t+1.6,22,24,B);for(const t of[-4.6,4.6])zgB(K,12.4,18,t-3,t+3,3,4,'#59626b');K.layer();wh(10);if(dn)mnTurn(K,V_,'s',86,11,0,true);return K.done(dn?26:36)}
// ---------- the hand gel: a white case with a window, a tray under it; on its wall, else on a post ----------
function zgGel(v){const f=v.flat?null:hpWallSide(v,26),V_=f?{x:v.x,y:v.y,a:f.a,o:v.o}:v,K=pvpKit(V_,0),t=f?-f.b:-2,fr=zgTx('gel',12,17,q=>{spR(q,'#dfe5ea',0,0,12,17);spR(q,'#fff',1,1,10,2);spR(q,'#2f78b8',2,4,8,8);spR(q,'#9fd6f2',3,6.4,6,5);spR(q,'#fff',5.2,4.8,1.6,1.4);spR(q,'#8d979f',3.4,13.4,5.2,2)});
 if(!f){zgB(K,-7,7,-6,6,0,2,'#59626b');K.rod([0,t,2],[0,t,60],2.2,'#aeb7be');K.layer()}zgB(K,-6,6,t,t+5.6,44,61,'#eef2f5',{pt:fr});K.layer();zgB(K,-6.4,6.4,t,t+8,37,38.4,'#8d979f');const M=K.done(61);if(f){M.wq=f.q;M.wm=1;M.shadow=()=>{}}return M}
// ---------- the ventilator: a column on castors, a big screen that leans back, two ribbed hoses over an arm ----------
function zgVent(v){const K=zgK(v),sc=zgScr('vit',26,18);zgWheels(K,-10,10,-7,7,2.2,4);zgB(K,-12,12,-8.5,8.5,4,8,'#59626b');K.layer();zgB(K,-9.6,9.6,-7,7,8,40,'#e6ebee',{pt:zgTx('hv',19,32,q=>{spR(q,'#dfe5ea',0,0,19,32);spR(q,'#fff',1,1,17,1.4);spR(q,'#2f78b8',1,8,17,3);spR(q,'#b9c1c8',3,14,13,1);spR(q,'#b9c1c8',3,23,13,1);for(const x of[5,12]){q.fillStyle='#59626b';q.beginPath();q.arc(x,28,2.2,0,7);q.fill()}})});K.layer();
 zgPlate(K,[-14,-5,62],[14,-5,62],[14,3.6,42],[-14,3.6,42],[0,.92,.39],null,'#cdd4da','#aeb7be');K.layer();zgPlate(K,[-13,-3.8,61],[13,-3.8,61],[13,3.9,43.4],[-13,3.9,43.4],[0,.92,.39],sc,'#0a1410');const f=K.F[K.F.length-1];
 K.layer().rod([9,-2,38],[16,0,54],1.7,'#8d979f').rod([16,0,54],[21,5,50],1.7,'#8d979f');K.layer();const H_=(o,c)=>{const P=u=>[9+16*Math.sin(u*2.2)+o,5+u*6,24+26*Math.sin(u*Math.PI)*(1-.2*u)-u*12];for(let i=0;i<9;i++)K.rod(P(i/9),P((i+1)/9),2.8,i%2?c:pcSh(c,.84))};H_(0,'#a8d0ec');H_(3,'#dce9f2');K.cylAt(-13,3,3,14,24,'#d8ecf6','#9cc6de',9);
 const M=tpLit(K.done(63),K,[[0,2,53,'#5ae08a',22]]);M.lit=[()=>({...f,bare:1,col:'rgba(0,0,0,0)'})];return M}
// ---------- a basin on the wall with a mirror over it ----------
function zgBasin(v){const K=zgK(v),b=v.flat?null:spWallBack(v,26),t0=b!=null?-b:-9,W_='#eef1f3',D=t0+17,M_=zgTx('mir',24,30,q=>{spR(q,'#8d979f',0,0,24,30);spR(q,'#a9c2cd',1.4,1.4,21.2,27.2);q.fillStyle='rgba(255,255,255,.35)';q.beginPath();q.moveTo(4,28);q.lineTo(14,2);q.lineTo(19,2);q.lineTo(9,28);q.fill();spR(q,'rgba(40,60,70,.35)',1.4,24,21.2,4.6)});
 K.rod([0,t0+7,0],[0,t0+7,20],3.4,'#c9d0d6');K.layer();mnLoft(K,[[18,5,5,0,t0+8],[22,9.6,7.4,0,t0+8.6],[27,13,8.8,0,t0+9]],18,W_,{p:3.4,cap:null});K.layer();zgEll(K,0,t0+9,9.4,5.8,13.4,9,27,28.6,'#fbfcfc','#d6dce0','#c2cbd1',22,24);K.layer();K.F.push({P:Array.from({length:18},(_,i)=>K.Fr.W3(Math.cos(i*.349)*9.4,t0+9+Math.sin(i*.349)*5.8,25)),n:[0,0,1],col:'#c9d6dc'});K.cylAt(0,t0+9,1.2,25,25.3,'#59626b','#59626b',7);
 K.layer();K.rod([0,t0+2,28],[0,t0+2,33],2,'#aeb7be').rod([0,t0+2,33],[0,t0+8,33],1.8,'#c6ced6').rod([0,t0+8,33],[0,t0+8,31],1.4,'#c6ced6');for(const s of[-4.6,4.6])K.rod([s,t0+2,28.6],[s,t0+2,31],1.8,s<0?'#c0584a':'#4a7fc0');if(b!=null){K.layer();K.box(-12,12,t0,t0+1.4,44,74,'#c6ced6','#8d979f',{pt:M_});zgB(K,14.6,23,t0,t0+4.6,46,58,'#dfe5ea',{pt:zgTx('towel',8,12,q=>{spR(q,'#cfd6dc',0,0,8,12);spR(q,'#fff',1,1,6,1);spR(q,'#59626b',1.4,8,5,1.4);spR(q,'#f8f8f4',2,9.4,4,2.6)})})}
 const M=K.done(74);return M}
// ---------- the nurses' station: a long desk with a raised ledge in front, wings at its ends, four screens, charts, the call lights ----------
function zgNurse(v){const K=zgK(v),t=cmTxt((v.o||{}).tx,14)||'NURSES STATION',B='#4d7f90',fr=zgTx('nsf',192,34,q=>{spR(q,'#e6ebee',0,0,192,34);for(let x=0;x<192;x+=32){spR(q,'rgba(60,80,92,.35)',x,0,1,34);spR(q,'rgba(255,255,255,.6)',x+1,0,1,34)}spR(q,B,0,20,192,9);spR(q,pcSh(B,1.25),0,20,192,1.2);spR(q,'#c9a67a',0,2,192,3)});
 zgB(K,-94,94,-6,14,0,4,'#2b3037');K.layer();zgB(K,-97,97,6,17,4,40,'#dfe5e8',{pt:fr});for(const s of[-97,87])zgB(K,s,s+10,-17,6,4,29,'#dfe5e8');zgB(K,-87,87,-10,6,24,27,'#c9d0d6');K.layer();K.box(-99,99,4,19,40,43,'#f7f7f4','#cfd2d0');K.box(-88,88,-12,6,27,29,'#d9c49c','#a78c62');for(const s of[-98.6,86])K.box(s,s+12.6,-18.4,5,29,31.4,'#f7f7f4','#cfd2d0');
 const pl=zgPlateTx(86,13,t.toUpperCase(),'#1f4a5a','#dff4ff');zgB(K,-43,43,17,19,20,33,'#1f4a5a',{pt:pl});K.layer();[-66,-24,24,66].forEach((s,i)=>{zgMon(K,s,-3,29,20,14,i==2?'off':'ui',-1);K.layer();zgKeys(K,s,-9,29,7)});zgPhone(K,-45,-4,29);zgPaper(K,45,-5,29,4,5,1.6);
 K.layer();for(let i=0;i<7;i++){const c=['#c0392b','#2f78b8','#3f9a48','#e0a030'][i%4];K.box(1-9+i*2.6,3-9+i*2.6,-11,-3,29,39,c,pcSh(c,.8))}zgPaper(K,-60,12,43,5,4);zgCup(K,-50,12,43);K.cylAt(62,12,3,43,50,'#e8f0f2','#bcd0d8',9);K.cylAt(62,12,3.2,50,51.4,'#2f78b8','#1f5a8a',9);for(let i=0;i<6;i++)K.box(70+i*3.6,72+i*3.6,18.8,19.4,37,39,i==1||i==4?'#ff4a3a':'#4a6a5a','#333333');
 return zgLitOn(tpLit(K.done(52),K,[[0,20,27,'#9ad8f0',30],[-66,-5,40,'#8ac0ff',14],[24,-5,40,'#8ac0ff',10],[66,-5,40,'#8ac0ff',14],[74.6,20,38,'#ff4030',8]]),K,[[-43,43,19.2,20,33,pl]])}
// ---------- the crash cart: red drawers, a lock bar, the defibrillator on top, an oxygen bottle at its side ----------
function zgCrash(v){const K=zgK(v),c='#c4302a',fr=zgTx('crash',28,28,q=>{spR(q,'#5a1210',0,0,28,28);[4,4,5,6,6].reduce((y,h,i)=>{spR(q,c,1,y,26,h);spR(q,pcSh(c,1.25),1,y,26,1);spR(q,'#e8ecef',9,y+h/2-.4,10,1.2);spR(q,'#f6e27a',2.4,y+1.6,4,1.8);return y+h+.6},.8);spR(q,'#cfd6dc',23.6,0,1.6,28)}),sc=zgScr('vit',11,7);zgWheels(K,-12,12,-6,6,2.4,5);zgB(K,-14,14,-8,8,5,33,c,{pt:fr});K.layer();zgB(K,-15.4,15.4,-9.4,9.4,33,35,'#30363e');K.layer();zgB(K,-12,4,-6,5,35,45,'#e8b820',{pt:zgTx('defi',16,10,q=>{spR(q,'#e0ae18',0,0,16,10);spR(q,'#20252b',1,1,11,7);spR(q,'#20252b',13,1.4,2,2);spR(q,'#e84030',13,5,2,2)})});K.layer();K.box(-11,0,5,5.3,37,44,'#0a1410','#0a1410',{pt:sc});
 K.box(-10,-5,-4,1,45,47.4,'#30363e','#1d2126').box(-3,2,-4,1,45,47.4,'#30363e','#1d2126');zgPaper(K,10,0,35,3.4,5,1);K.layer();K.cylAt(17.6,-3,2.6,8,30,'#3f9a58','#2f7a44',9);K.cylAt(17.6,-3,1.2,30,34,'#d8b040','#a8842a',7);for(const s of[-15.4])K.rod([s,-6,33],[s-3,-6,38],1.4,'#aeb7be').rod([s-3,-6,38],[s-3,6,38],1.8,'#aeb7be').rod([s-3,6,38],[s,6,33],1.4,'#aeb7be');
 return zgLitOn(tpLit(K.done(47),K,[[-5,6,40,'#5ae08a',12]]),K,[[-11,0,5.5,37,44,sc]])}

// ---------- the operating table: a column on a heavy foot, dark pads in four parts, arm boards, blood (var .5 and up) ----------
function zgOpTable(v){const K=zgK(v),r=zgVar(v),S_='#aeb7be',P='#2f4560',pad=(s0,s1,t0,t1,h0,h1)=>K.box(s0,s1,t0,t1,h0,h1,pcSh(P,1.2),pcSh(P,.78),{top:zgTop('pad|'+(s1-s0)+'|'+(t1-t0),s1-s0,t1-t0,(q,w,h)=>{spR(q,pcSh(P,.85),0,0,w,h);spR(q,pcSh(P,1.12),1,1,w-2,h-2);spR(q,pcSh(P,1.3),2,1.4,w-4,1.2);spR(q,P,2,h*.5,w-4,1)})});
 zgB(K,-15,15,-14,18,0,4,'#7c868e');zgB(K,-11,11,-10,14,4,6,'#59626b');K.layer();zgB(K,-7,7,-7,8,6,20,S_);zgB(K,-8.4,8.4,-8.4,9.4,20,26,'#8d979f');K.layer();zgB(K,-14,14,-21,31,26,28,'#c6ced6');zgB(K,-7,7,-31,-21,26.4,28,'#c6ced6');for(const s of[-16,16])K.rod([s,-20,27],[s,30,27],1.7,'#d8dde2');K.layer();pad(-8.5,8.5,-32,-22,28,32);pad(-14.5,14.5,-21,3,28,32.4);pad(-14.5,14.5,4,17,28,32.4);pad(-14.5,-.6,18,32,28,32);pad(.6,14.5,18,32,28,32);
 K.layer();for(const s of[-1,1]){const a=s<0?-37:16,b=s<0?-16:37;K.rod([s*16,-10,27],[s*30,-10,27],1.8,S_);pad(a,b,-14,-6,28.4,31.4);zgB(K,s*28-1.4,s*28+1.4,-14.6,-5.4,31.4,32,'#e8e4da')}K.layer();
 if(r>=.5){zgStain(K,-2,-9,9,32.6,4);zgStain(K,5,6,7,32.6,9,'#a02a2c');zgStain(K,6,24,4,32.2,12);K.box(-15.4,2,8,30,32.6,33.4,'#6ea8b4','#4a7f8a');K.box(-16,-15,9,29,18,33.2,'#5f98a4','#477a86')}else K.box(-15,15,6,31,32.6,33.6,'#7ab4c0','#558e9a',{top:zgTop('drp',30,25,(q,w,h)=>{spR(q,'#74aebb',0,0,w,h);for(let i=0;i<h;i+=5)spR(q,i%2?'#6aa2af':'#84bcc8',0,i,w,1.4)})});return K.done(34)}
// ---------- the lamp over the table: a mount in the ceiling, two arms, two heads of six lights ----------
function zgOpLamp(v){const K=zgK(v),W_='#eaeff2',S_='#b4bdc4',H=100,HD=[[-42,6,74],[38,-8,78]];K.cylAt(0,0,10,95,100,'#cdd4da','#9aa4ac',14);K.rod([0,0,95],[0,0,88],4.4,S_);K.layer();
 HD.forEach(([s,t,h],i)=>{const m=[s*.5,t+(i?-16:18)];K.rod([0,0,90-i*2],[m[0],m[1],90-i*2],3.6,W_).rod([m[0],m[1],90-i*2],[m[0],m[1],h+8],2.8,S_).rod([m[0],m[1],h+8],[s,t,h+7],2.8,W_)});K.layer();
 HD.forEach(([s,t,h],i)=>{K.layer();const n=6,R=i?11:12.4;K.cylAt(s,t,6.4,h,h+6,W_,'#b9c1c8',12);for(let j=0;j<n;j++){const a=j*Math.PI*2/n+.3;K.cylAt(s+Math.cos(a)*R,t+Math.sin(a)*R,5.6,h,h+4.4,'#f4f7f9','#b9c1c8',11)}K.layer();for(let j=0;j<n;j++){const a=j*Math.PI*2/n+.3;K.cylAt(s+Math.cos(a)*R,t+Math.sin(a)*R,2.4,h+4.4,h+5,'#8fb8d8','#8fb8d8',8)}K.cylAt(s,t,2.2,h+6,h+8,'#59626b','#3a4048',8);K.rod([s-4,t+3,h],[s-4,t+3,h-5],1.8,'#3a4048')});
 const M=biOver(K.done(H),72,{mn:.22,mz:.4});return tpLit(M,K,HD.map(([s,t,h])=>[s,t+1,h-1,'#f0f8ff',58]))}
// ---------- the anaesthesia machine: drawers, gas tubes, vaporisers, the bellows, a screen on top, its hoses ----------
function zgAnesth(v){const K=zgK(v),b=v.flat?null:spWallBack(v,28),sc=zgScr('vit',28,16);zgWheels(K,-18,18,-9,9,2.6,5);zgB(K,-22,22,-11,11,5,30,'#e4e9ed',{pt:zgDrw('an',44,25,3,'#d5dbe0')});K.layer();zgB(K,-23,23,-12,13,30,32,'#b4bdc4');K.layer();
 zgB(K,-22,22,-11,-2,32,54,'#d5dbe0',{pt:zgTx('anf',44,22,q=>{spR(q,'#c9d0d6',0,0,44,22);spR(q,'#e9eef1',1,1,42,1.4);for(let i=0;i<3;i++){spR(q,'#20252b',3+i*5,3,4,15);spR(q,'#f2f6f8',3.8+i*5,4,2.4,13);spR(q,['#4aa868','#3f86d0','#e0c030'][i],3.8+i*5,8+i*2,2.4,9-i*2)}for(let i=0;i<3;i++){q.fillStyle=['#2f8a4a','#2f6fae','#c0a020'][i];q.beginPath();q.arc(5+i*5,20,1.7,0,7);q.fill()}for(let i=0;i<2;i++){q.fillStyle='#59626b';q.beginPath();q.arc(37,6+i*9,3.4,0,7);q.fill();q.fillStyle='#f4f6f8';q.beginPath();q.arc(37,6+i*9,2.5,0,7);q.fill();spR(q,'#c0392b',36.6,4.4+i*9,.9,2)}})});K.layer();
 for(const[s,c]of[[-1,'#7a4fa0'],[6,'#e0b030']]){K.cylAt(s,2,3.2,32,41,c,pcSh(c,.72),10);K.cylAt(s,2,2.2,41,44,'#30363e','#1d2126',8)}K.cylAt(16,5,5.4,32,34,'#59626b','#3a4048',12);K.layer();for(let i=0;i<4;i++)K.cylAt(16,5,4,34+i*3,36.4+i*3,'#3a4048','#20242a',10);K.layer();K.cylAt(16,5,5,46,47.4,'#dcebf2','#a8c4d2',12);
 zgPaper(K,-13,6,32,4,4);K.layer();zgB(K,-16,14,-9,-4.6,54,58,'#8d979f');zgB(K,-17,15,-9,-5,57,75,'#30363e',{pt:sc});K.layer();const P=(u,o)=>[-20-13*Math.sin(u*Math.PI)-o,2+u*13,34-22*u+15*Math.sin(u*Math.PI)];for(const o of[0,3.4])for(let i=0;i<8;i++)K.rod(P(i/8,o),P((i+1)/8,o),2.8,i%2?(o?'#dce9f2':'#8fc0e4'):(o?'#c3d3de':'#78aad0'));
 const M=zgLitOn(tpLit(K.done(75),K,[[-1,-3,66,'#5ae08a',26]]),K,[[-15.6,13.6,-4.8,58,74,sc]]);return M}
// ---------- the instrument stand beside the table, the back table with its blue drape ----------
const zgTools=(K,s0,s1,t,h,n,sd)=>{for(let i=0;i<n;i++){const s=s0+(s1-s0)*(i+.5)/n,a=(zgH(i,sd,332)-.5)*1.4,l=2.6+zgH(i,sd,333)*2.2;K.rod([s-a,t-l,h+.7],[s+a,t+l,h+.7],i%4==1?1.7:1.1,i%3?'#e4eaee':'#b4bdc4')}return K};
function zgMayo(v){const K=zgK(v);K.rod([-13,-6,2],[13,-6,2],2.4,'#7c868e').rod([-13,-6,2],[-13,7,2],2.4,'#7c868e').rod([13,-6,2],[13,7,2],2.4,'#7c868e');for(const s of[-13,13])for(const t of[-6,7])K.cylAt(s,t,1.5,0,3,'#3a3f46','#1a1c21',6);K.layer().rod([-10,-6,2],[-10,-6,33],2.4,'#aeb7be').rod([-10,-6,33],[2,0,33],2.2,'#aeb7be').layer();zgB(K,-18,18,-9,9,33,35,'#c6ced6');K.layer();K.box(-17,17,-8,8,35,35.6,'#4a8fb4','#33708f',{top:zgTop('mayo',34,16,(q,w,h)=>{spR(q,'#4a8fb4',0,0,w,h);spR(q,'#5fa2c6',0,0,w,1.4);spR(q,'#3f7f9f',w*.62,0,1,h)})});K.layer();zgTools(K,-15,4,0,35.6,7,2);K.cylAt(11,-2,4,35.6,38,'#c9d0d6','#8d979f',12);K.layer();K.cylAt(11,-2,3,38,38.2,'#8a1a1e','#8a1a1e',10);return K.done(39)}
function zgBackTab(v){const K=zgK(v),c='#2f5fae',fd=zgCloth('bt',c,88,20,1);zgWheels(K,-40,40,-8,8,2,8);K.rod([-40,-8,6],[40,-8,6],1.6,'#8d979f').rod([-40,8,6],[40,8,6],1.6,'#8d979f');K.layer();zgB(K,-44,44,-11,11,10,29,c,{pt:fd,nt:fd,s0:zgCloth('bt',c,22,20,1),s1:zgCloth('bt',c,22,20,1)});K.layer();K.box(-45,45,-11.6,11.6,29,31,pcSh(c,1.2),pcSh(c,.9),{top:zgTop('btt',90,23,(q,w,h)=>{spR(q,'#3a6cbc',0,0,w,h);spR(q,'#4f82d2',0,0,w,1.4);for(const x of[30,60])spR(q,'#2f5fae',x,0,1.2,h);spR(q,'#9fc4d8',5,3,34,16);spR(q,'#b4d4e4',5,3,34,1.4)})});K.layer();zgTools(K,-38,-8,-1,31,10,5);zgTools(K,-4,14,1,31,5,8);K.cylAt(29,0,8,31,37,'#d5dbe0','#8d979f',16);K.layer();K.cylAt(29,0,6.4,37,37.3,'#7a1a1e','#7a1a1e',14);K.layer();K.box(16,20,-8,-3,31,34,'#f4f4ee','#d2d2ca').box(-42,-39,5,9,31,35,'#c0392b','#8a2822');return K.done(38)}
// ---------- the scrub sink: a steel trough with three taps, its splash back and name ----------
function zgScrub(v){const K=zgK(v),b=v.flat?null:spWallBack(v,26),t0=b!=null?-b:-7,t1=t0+20,pl=zgTx('scrub',96,12,q=>{spR(q,'#aeb7be',0,0,96,12);spR(q,'#eef3f6',1,1,94,10);kpText(q,'SURGICAL SCRUB',48,6.6,84,9,'#1f5a8a')});for(const s of[-34,0,34])zgB(K,s-4,s+4,t0+3,t0+9,0,16,'#7c868e');K.layer();zgB(K,-53,53,t0,t1,15,30,'#c6ced6',{pt:zgTx('scf',106,15,q=>{spR(q,'#b4bdc4',0,0,106,15);spR(q,'#e4eaee',0,1,106,1.6);spR(q,'#8d979f',0,12,106,1.2);for(const x of[18,53,88]){q.fillStyle='#59626b';q.beginPath();q.arc(x,8,2.6,0,7);q.fill();q.fillStyle='#8d979f';q.beginPath();q.arc(x,8,1.4,0,7);q.fill()}})});K.layer();
 K.box(-53,53,t0+4,t1,30,31.4,'#dfe5e9','#9aa4ac',{top:zgTop('sct',106,16,(q,w,h)=>{spR(q,'#dfe5e9',0,0,w,h);for(const x of[3,37,71]){spR(q,'#59646c',x,2,32,h-5);spR(q,'#8d9aa2',x+1.4,3.4,29.2,h-7.8);spR(q,'#a9b5bc',x+1.4,h-6,29.2,1.6);spR(q,'#3a4248',x+15,h/2-1,2.6,2)}})});zgB(K,-54,54,t0,t0+4,30,56,'#d5dce1',{pt:zgTx('scb',108,26,q=>{spR(q,'#cdd5da',0,0,108,26);spR(q,'#eef3f6',0,0,108,1.4);for(let i=0;i<14;i++)spR(q,'rgba(255,255,255,.35)',zgH(i,1,334)*100,zgH(i,2,334)*24,9,1)})});K.layer();K.box(-48,48,t0+4,t0+4.6,42.6,54.6,'#eef3f6','#b4bdc4',{pt:pl});
 for(const s of[-34,0,34]){K.rod([s,t0+5,31],[s,t0+5,38],2,'#aeb7be').rod([s,t0+5,38],[s,t0+11,40],2,'#d8dde2').rod([s,t0+11,40],[s,t0+13,35],1.8,'#d8dde2');zgB(K,s+7,s+11,t0+4,t0+7,33,40,'#f2f4f5')}return K.done(56)}
// ---------- wire shelves with sterile packs ----------
function zgPacks(v){const K=zgK(v),b=v.flat?null:spWallBack(v,22),t0=b!=null&&b<16?-b+.6:-7,t1=t0+14,S_='#c6ced6',sd=(v.x+v.y*7)|0;for(const s of[-38,38])for(const t of[t0+1,t1-1])K.rod([s,t,0],[s,t,78],1.5,S_);[6,28,50,72].forEach((h,i)=>{K.layer();K.box(-39,39,t0,t1,h,h+1.4,'#aeb7be','#7c868e',{top:zgTop('wire',78,14,(q,w,d)=>{spR(q,'#8b959d',0,0,w,d);for(let x=0;x<w;x+=3)spR(q,'#c6ced6',x,0,1.2,d)})});K.layer();if(i==3){for(const s of[-26,-4,20])zgB(K,s-9,s+9,t0+2,t1-2,h+1.4,h+9,s<0?'#dfe5ea':'#7ab4c0');return}
  for(let j=0;j<5;j++){if(zgH(j,i,sd%97)<.16)continue;const s=-30+j*15,hh=11+zgH(j,i,335)*4,c=zgH(i,j,336)<.75?'#3f78c8':'#58a89a';K.box(s-6.4,s+6.4,t0+2.4,t1-1.6,h+1.4,h+1.4+hh,pcSh(c,1.12),pcSh(c,.76),{pt:zgTx('pk|'+c,13,13,q=>{spR(q,pcSh(c,.7),0,0,13,13);spR(q,c,.8,.8,11.4,11.4);spR(q,pcSh(c,1.2),.8,.8,11.4,1.2);spR(q,'#f4f3ec',3,4,7,4);spR(q,'#8a8f94',4,5.4,5,1)})})}});return K.done(82)}
// ---------- oxygen bottles in a rack ----------
function zgO2(v){const K=zgK(v);zgB(K,-17,17,-6,6,0,4,'#4c555d');K.layer();for(let i=0;i<4;i++){const s=-12.4+i*8.3;mnLoft(K,[[4,3.7,3.7,s,0],[33,3.7,3.7,s,0],[37,2.4,2.4,s,0],[38,1.5,1.5,s,0]],11,'#3f9a58');K.layer();K.cylAt(s,0,1.5,38,42,'#e0c060','#a8842a',7).rod([s-1.8,0,42.6],[s+1.8,0,42.6],1.5,'#8d979f')}K.layer();for(const h of[14,28])K.rod([-17,5,h],[17,5,h],1.6,'#aeb7be').rod([-17,-5,h],[17,-5,h],1.6,'#aeb7be').rod([-17,-5,h],[-17,5,h],1.6,'#aeb7be').rod([17,-5,h],[17,5,h],1.6,'#aeb7be');for(const s of[-17,17])for(const t of[-5,5])K.rod([s,t,4],[s,t,29],1.6,'#8d979f');return K.done(44)}
// ---------- the red bin for what must be burnt ----------
function zgBio(v){const K=zgK(v),c='#c8302c',l=zgTx('bioh',13,13,q=>{spR(q,'#f2c81e',0,0,13,13);q.fillStyle='#17171b';for(let i=0;i<3;i++){const a=i*2.094-1.571;q.beginPath();q.arc(6.5+Math.cos(a)*2.9,7+Math.sin(a)*2.9,2.5,0,7);q.fill()}q.fillStyle='#f2c81e';q.beginPath();q.arc(6.5,7,1.1,0,7);q.fill()});mnLoft(K,[[0,8.6,6.4],[1.4,9,6.8],[22,10.6,7.8],[23,10.6,7.8]],16,c,{p:6,cap:'#5a1210'});K.layer();mnLoft(K,[[23,11.8,8.8],[26,11.8,8.8],[28.4,10.4,7.4],[29.4,6,4]],16,pcSh(c,.9),{p:6});K.layer();K.box(-6,6,7.7,8.3,6,18,'#f2c81e','#c09a10',{pt:l});zgB(K,-4,4,7,10.4,.6,2,'#30363e');return K.done(30)}
s3Own('hospital',{pbed:[zgBed,50,{b:[-26,-100,26,1],s:1,so:1}],privscr:[zgScreen,6,{b:[-38,-9,38,-2],s:1}],recl:[zgRecl,15,{b:[-21,-29,21,0],s:1,so:1}],vitals:[zgVitals,7,{b:[-9,-14,9,1],s:1,so:1}],ivp:[zgDrip,8,{c:[0,-8,7],s:1,so:1}],obtable:[zgOverbed,10,{b:[-20,-19,20,-1],s:1,so:1}],cabinet:[zgCab,8,{b:[-11,-15,11,-1],s:1,so:1}],
 linen:[zgLinen,10,{b:[-20,-19,20,-1],s:1,so:1}],gurney:[zgGurney,33,{b:[-14,-68,14,-2],s:1,so:1}],wchair:[zgWheelchair,11,{b:[-12,-24,12,2],s:1,so:1}],sanit:[zgGel,2,{b:[-6,-6,6,2]}],hvent:[zgVent,10,{b:[-12,-19,12,-1],s:1,so:1}],msink:[zgBasin,9,{b:[-13,-18,13,0],s:1,so:1}],
 nstation:[zgNurse,18,{b:[-99,-36,99,1],s:1,so:1}],medcart:[zgCrash,10,{b:[-18,-19,20,0],s:1,so:1}],ortable:[zgOpTable,34,{b:[-17,-66,17,-2],s:1,so:1}],orlight:[zgOpLamp,30],anesth:[zgAnesth,13,{b:[-24,-25,24,1],s:1,so:1}],mayo:[zgMayo,9,{b:[-18,-18,18,0],s:1,so:1}],backtab:[zgBackTab,12,{b:[-45,-24,45,0],s:1,so:1}],
 scrubsink:[zgScrub,8,{b:[-53,-15,53,5],s:1,so:1}],stershelf:[zgPacks,8,{b:[-39,-15,39,0],s:1}],o2rack:[zgO2,7,{b:[-18,-13,18,-1],s:1,so:1}],biobin:[zgBio,9,{b:[-12,-18,12,0],s:1,so:1}]});
//@/wards

// ================= what the view changes when this map is built =================
function zgView(V,d){HS._zgd=d;if(!zgCan())return V;const W=V.W;
 for(const f of V.FD||[])if(f.dr===sdDoorDraw){const k0=f.ak;f.dr=zgDoorDraw;f.ak=function(){return k0.call(this)+(hdLock(this.w.w)?'L':'')};try{mnDoorSide(f,d)}catch(e){}f._old=zgOld(f.mx,f.my);f._red=f.mx>2540&&f.my>2670}
 const roofAt=(x,y,m)=>V.R.find(r=>!r.op&&r.F.in(x,y,m));for(const w of W)if(w.s=='autodoor')V.FD.push(zgAutoItem(w,roofAt));
 zgLamps(V,d);zgLights(d);V.ZS=ZGPIT;const ft=(d.areas||[]).find(a=>a.a=='hfount');if(ft)V.ZW=[ft.x+ft.w/2,ft.y+ft.h/2,ft.w/2,ft.h/2];if(HS.CX)for(const it of HS.CX.A)if(it.o&&it.o.a=='hfount')it.o.pvh=1;return V}
{const pm=pvMake;pvMake=d=>{const V=pm(d);if(V&&d&&d.id==ZGID)zgView(V,d);return V}}
