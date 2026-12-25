//# bosses/doug-machine.js — TINY, the foreman's excavator: her parts, how her joints hang together, what her arm can reach, and how she drives (Dec 24, 2026)
// Her own space: s forward, t to the right, h up; the middle of the ring her house turns on is s 0, t 0. Tracks 270 x 172, the house 194 x 150, the cab's roof 150 up, the arm to about 300.
// The state m of her pose:  x, y  h the way her tracks point  yaw the way her house points  oL, oR how far each track has run
//   ar, ah  where the pin of her tool is: so far out from the ring, so high over the ground   ab the way the tool points (−90°: straight down)   tool 'bucket' | 'hammer' | 'block' | null
//   roll, pit, up  leaning and lifted (roll about the edge of a track: rs −1 | 1)   sag 0 … 1 her cab hangs forward   ld the boulder in her bucket (0 … 1)   bk where the block on its chain is [x, y, h]
//   lt  lamps: 0 off, 1 on, 2 flaring   bl the beacon runs   hz 0 … 1 heat (her engine burns)   lv Doug's levers   dor 0 … 1 the cab's door is open   nd no Doug in there
const DUGC={y:'#e9a627',yd:'#bd7f1a',yl:'#f7c750',d:'#35313b',dd:'#211e27',g:'#74717d',gl:'#a8a6b1',gd:'#524f5b',w:'#efe7d4',wd:'#c9bea6',r:'#c4402f',o:'#ef7d22',sk:'#dd8258',st:'#8d8a96'};
// joints: the foot of the boom on the house, boom, stick, bucket to its teeth, hammer to its point; the chain
const DUGJ={fs:32,ft:5,fh:90,b:214,s:144,bu:70,ha:132,ch:92};
const DUGTK={hl:112,r:21,n:42,t:64,w:44};DUGTK.L=DUGTK.hl*4+DUGTK.r*6.28318;   // a track: half its straight part, its rounding, shoes, how far out, how wide; once round
// ---------- paint ----------
const dugRust=(q,w,h,n,sd,k=1)=>{for(let i=0;i<n;i++){const x=cmH(i,sd,9801)*w,y=cmH(i,sd,9802)*h,r=cmH(i,sd,9803);spR(q,r<.5?'rgba(110,52,22,'+(.42*k)+')':'rgba(158,92,40,'+(.4*k)+')',x|0,y|0,2+r*5|0,1+r*2.4|0);if(r>.66)spR(q,'rgba(110,52,22,'+(.3*k)+')',(x|0)+1,(y|0)+2,1,3+r*9|0)}};
const dugScr=(q,w,h,n,sd,c='rgba(255,240,200,.5)')=>{for(let i=0;i<n;i++){const x=cmH(i,sd,9811)*w,y=cmH(i,sd,9812)*h,l=4+cmH(i,sd,9813)*16,a=(cmH(i,sd,9814)-.5)*1.1;q.fillStyle=c;for(let j=0;j<l;j++)q.fillRect(x+Math.cos(a)*j|0,y+Math.sin(a)*j|0,1,1)}};
const dugDust=(q,w,h,k,sd)=>{for(let y=0;y<h*k;y++)for(let x=0;x<w;x+=2)if(cmH(x,y,sd)<(1-y/(h*k))*.75)spR(q,cmH(y,x,sd)<.5?'rgba(222,212,190,.42)':'rgba(196,184,160,.4)',x,h-1-y,2,1)};
const dugSoot=(q,w,h,n,sd)=>{for(let i=0;i<n;i++){const x=cmH(i,sd,9821)*w,y=cmH(i,sd,9822)*h,r=5+cmH(i,sd,9823)*15,G=q.createRadialGradient(x,y,1,x,y,r);if(!G)return;G.addColorStop(0,'rgba(22,16,20,.62)');G.addColorStop(1,'rgba(22,16,20,0)');q.fillStyle=G;q.fillRect(x-r,y-r,r*2,r*2)}};
const dugHz=(q,x,y,w,h,s=9,a='#241f28',b='#f0b52e')=>{q.save();q.beginPath();q.rect(x,y,w,h);q.clip();spR(q,b,x,y,w,h);q.fillStyle=a;for(let i=-h;i<w+h;i+=s*2){q.beginPath();q.moveTo(x+i,y+h);q.lineTo(x+i+h,y);q.lineTo(x+i+h+s,y);q.lineTo(x+i+s,y+h);q.fill()}q.restore()};
const dugRiv=(q,L,c='rgba(60,36,10,.55)')=>{for(const[x,y]of L){spR(q,c,x,y,2,2);spR(q,'rgba(255,236,180,.5)',x,y,1,1)}};
// one picture for each mood: 0 used, 1 battered, 2 burnt
const dugTx3=(k,w,h,fn)=>[0,1,2].map(m=>dugTx('dug|'+k+m,w,h,(q,W_,H_)=>{q.imageSmoothingEnabled=false;fn(q,W_,H_,m);if(m){dugScr(q,W_,H_,W_*H_/420*m|0,m*7+3);dugScr(q,W_,H_,W_*H_/500*m|0,m*7+4,'rgba(40,24,14,.5)')}if(m>1)dugSoot(q,W_,H_,Math.max(3,W_*H_/900|0),k.length+5)}));
// a bathtub, his tally
const dugTub=(q,x,y,c)=>{spR(q,c,x,y+2,9,3);spR(q,c,x+1,y+5,7,1);spR(q,c,x+8,y,1,2);spR(q,c,x+1,y+6,1,1);spR(q,c,x+7,y+6,1,1)};
function dugPics(){const C=DUGC,T={};
 // the long sides of the engine house, 92 x 50: louvres, a door with its latch, the sticker
 for(const f of[0,1])T['side'+f]=dugTx3('side'+f,92,50,(q,w,h,m)=>{spR(q,C.y,0,0,w,h);spR(q,C.yl,0,0,w,2);spR(q,C.yd,0,h-6,w,6);const X=f?w-40:4;spR(q,C.dd,X,8,36,24);for(let y=10;y<31;y+=4){spR(q,'#5b5662',X+1,y,34,2);spR(q,'#17141c',X+1,y+2,34,1)}spR(q,'rgba(80,44,8,.5)',f?51:41,2,1,h-8);const S=f?1:42;spR(q,'#f4f0e4',S,9,49,20);spR(q,'#c4402f',S,9,49,2);cgpAbc(q,"HOW'S MY",S+25,12,'#35313b',{k:1,ky:1,b:0});cgpAbc(q,'DIGGING?',S+25,20,'#35313b',{k:1,ky:1,b:0});spR(q,'#35313b',f?30:62,35,6,2);dugRiv(q,[[2,4],[42,4],[48,4],[w-4,4],[2,h-10],[42,h-10],[48,h-10],[w-4,h-10]]);if(m>0){/* a dent, the sticker torn */spR(q,'rgba(60,34,8,.45)',S+22,18,12,9);spR(q,C.yd,S+27,20,9,9)}dugRust(q,w,h,16+m*16,f+3);dugDust(q,w,h,.4,f+5)});
 // on top: two fans under a mesh, hatches, gravel that never came off
 T.top=dugTx3('top',92,150,(q,w,h,m)=>{spR(q,C.y,0,0,w,h);for(let i=0;i<w;i+=2)if(i%22==0)spR(q,'rgba(90,50,8,.35)',i,0,1,h);for(const y of[37,h-37]){q.fillStyle=C.dd;q.beginPath();q.arc(48,y,24,0,7);q.fill();q.strokeStyle='#7a7682';q.lineWidth=2;for(const r of[23,16,9]){q.beginPath();q.arc(48,y,r,0,7);q.stroke()}for(let i=0;i<6;i++){const a=i*1.047;q.beginPath();q.moveTo(48,y);q.lineTo(48+Math.cos(a)*23,y+Math.sin(a)*23);q.stroke()}spR(q,'#9a96a2',45,y-3,6,6)}spR(q,C.yd,6,64,34,22);spR(q,C.yl,6,64,34,2);spR(q,C.d,20,74,8,3);spR(q,C.yd,56,66,28,18);spR(q,C.yl,56,66,28,2);dugRiv(q,[[3,3],[w-5,3],[3,h-5],[w-5,h-5],[3,73],[w-5,73]]);dugRust(q,w,h,26+m*24,17);for(let i=0;i<90;i++)spR(q,['#cfc5ae','#b3a88f','#e4dcc8'][i%3],cmH(i,1,9831)*w|0,cmH(i,2,9831)*h|0,1+cmH(i,3,9831)*2.4|0,1+cmH(i,4,9831)*2|0)});
 // the weight at her back: TINY
 T.back=dugTx3('back',124,58,(q,w,h,m)=>{spR(q,C.d,0,0,w,h);spR(q,'#4b4653',0,0,w,3);dugHz(q,0,6,w,30,14);spR(q,'#241f28',0,40,w,3);for(const x of[4,w-16]){spR(q,'#c4402f',x,12,12,9);spR(q,'#ff8a70',x,12,12,2);spR(q,'#efe7d4',x,23,12,5)}dugRust(q,w,h,12+m*12,29);dugScr(q,w,h,8,5,'rgba(190,184,196,.5)')});
 T.bktop=dugTx3('bktop',34,152,(q,w,h,m)=>{spR(q,'#45404d',0,0,w,h);spR(q,'#5a5563',0,0,2,h);spR(q,'#2c2833',w-2,0,2,h);for(const y of[10,h-20]){spR(q,C.dd,11,y,12,10);spR(q,'#8a8694',13,y+3,8,3)}q.save();q.translate(w/2,h/2);q.rotate(Math.PI/2);cgpAbc(q,'TINY',0,-11,'#f7c750',{k:3,ky:3,b:1,g:5,sh:'rgba(12,8,16,.8)'});q.restore();dugRust(q,w,h,14,31);dugScr(q,w,h,10,15,'rgba(190,184,196,.4)')});
 // the cab: walls under the glass, roof with its skylight, door
 T.cabl=dugTx3('cabl',62,14,(q,w,h)=>{spR(q,C.y,0,0,w,h);spR(q,C.yl,0,0,w,1);spR(q,C.yd,0,h-3,w,3);cgpAbc(q,'HARD HATS ONLY',w/2+1,3,C.dd,{k:.72,ky:.9,b:.35});dugDust(q,w,h,.5,3)});
 T.roof=dugTx3('roof',68,56,(q,w,h,m)=>{spR(q,C.w,0,0,w,h);spR(q,'#ffffff',0,0,w,2);spR(q,C.wd,0,h-3,w,3);spR(q,C.wd,0,0,2,h);q.clearRect(27,9,34,h-18);spR(q,C.d,25,7,38,2);spR(q,C.d,25,h-9,38,2);spR(q,C.d,25,7,2,h-14);spR(q,C.d,61,7,2,h-14);dugRiv(q,[[4,4],[4,h-7],[16,4],[16,h-7]]);dugRust(q,24,h,6+m*8,41,.8);if(m)dugScr(q,24,h,10,8,'rgba(90,70,50,.6)')});
 const pane=(k,w,h,m,o)=>dugTx('dug|pn'+k+m,w,h,(q)=>{q.clearRect(0,0,w,h);q.fillStyle=o&&o.d?'rgba(44,66,76,.42)':'rgba(126,176,190,.26)';q.fillRect(0,0,w,h);q.fillStyle='rgba(236,250,252,.42)';q.beginPath();q.moveTo(w*.14,0);q.lineTo(w*.36,0);q.lineTo(w*.12,h);q.lineTo(0,h);q.lineTo(0,h*.55);q.fill();q.fillStyle='rgba(236,250,252,.24)';q.beginPath();q.moveTo(w*.46,0);q.lineTo(w*.54,0);q.lineTo(w*.3,h);q.lineTo(w*.22,h);q.fill();if(m){q.strokeStyle='rgba(248,252,252,.85)';q.lineWidth=1;const cx=w*.62,cy=h*.42;for(let i=0;i<5+m*3;i++){const a=i*2.4+m,l=5+cmH(i,m,9841)*h*.5;q.beginPath();q.moveTo(cx,cy);q.lineTo(cx+Math.cos(a)*l*.6+2,cy+Math.sin(a)*l*.6);q.lineTo(cx+Math.cos(a+.2)*l,cy+Math.sin(a+.2)*l);q.stroke()}}});
 T.pane=(k,w,h,o)=>[0,1,2].map(m=>pane(k,w,h,m,o));
 // the boom: OVERTIME, his tally of bathrooms (seven done, thirty-three to go), stripes at the end; the stick
 T.boom=dugTx3('boom',236,74,(q,w,h,m)=>{spR(q,C.y,0,0,w,h);for(let x=0;x<w;x+=2){const y=10+Math.abs(x-116)*.2;spR(q,'rgba(255,226,140,.3)',x,y|0,2,2)}cgpAbc(q,'OVERTIME',120,20,C.dd,{k:2,ky:2,b:1});for(let i=0;i<7;i++)dugTub(q,72+i*13,38,'#f4f0e4');dugHz(q,w-26,0,12,h,6);for(const x of[24,58,176])spR(q,'rgba(90,50,8,.35)',x,0,1,h);dugRust(q,w,h,40+m*40,51);dugScr(q,w,h,18,6)});
 T.stick=dugTx3('stick',206,46,(q,w,h,m)=>{spR(q,C.y,0,0,w,h);spR(q,'rgba(255,226,140,.35)',0,6,w,2);dugHz(q,w-44,0,34,h,7);cgpAbc(q,'NOT A SWING',104,18,C.dd,{k:1,ky:1,b:.6});for(const x of[46,150])spR(q,'rgba(90,50,8,.35)',x,0,1,h);dugRust(q,w,h,34+m*30,61);dugScr(q,w,h,22,9)});
 T.plate=dugTx3('plate',64,32,(q,w,h,m)=>{spR(q,C.yd,0,0,w,h);spR(q,C.y,0,0,w,3);dugRust(q,w,h,20,71);dugScr(q,w,h,18,11);dugDust(q,w,h,.6,7)});
 // worn steel
 T.steel=dugTx3('steel',60,60,(q,w,h,m)=>{spR(q,'#67636f',0,0,w,h);for(let i=0;i<120;i++)spR(q,i%2?'rgba(160,156,170,.4)':'rgba(40,36,46,.4)',cmH(i,3,9851)*w|0,cmH(i,4,9851)*h|0,2+cmH(i,5,9851)*8|0,1);dugRust(q,w,h,26,81);dugScr(q,w,h,20,13,'rgba(226,222,232,.6)')});
 T.shell=dugTx3('shell',92,40,(q,w,h,m)=>{spR(q,'#5a5663',0,0,w,h);for(const x of[18,44,70])spR(q,'#7d7986',x,0,5,h);for(let i=0;i<160;i++)spR(q,i%3?'rgba(170,166,180,.35)':'rgba(34,30,40,.4)',cmH(i,3,9861)*w|0,cmH(i,4,9861)*h|0,1,2+cmH(i,5,9861)*9|0);dugRust(q,w,h,30,91);dugDust(q,w,h,.5,13)});
 T.vest=dugTx('dug|vest',14,20,q=>{spR(q,C.o,0,0,14,20);for(const y of[6,12])spR(q,'#f6f0c0',0,y,14,2);spR(q,'#f6f0c0',3,0,2,20);spR(q,'#f6f0c0',9,0,2,20)});
 T.hamr=dugTx3('hamr',80,30,(q,w,h,m)=>{spR(q,C.d,0,0,w,h);spR(q,'#4f4a58',0,0,w,3);dugHz(q,6,8,24,14,6);cgpAbc(q,'KNOCK',56,11,'#f7c750',{k:1.2,ky:1.2,b:.6});dugRust(q,w,h,10,97)});
 // granite, cut; a strap round it
 T.gran=dugTx('dug|gran',64,64,q=>{spR(q,'#c9c3b8',0,0,64,64);for(let i=0;i<420;i++)spR(q,['#aca598','#e4dfd4','#8f897e','#d8b9a4'][i%4],cmH(i,1,9871)*64|0,cmH(i,2,9871)*64|0,1+cmH(i,3,9871)*2|0,1);for(let x=6;x<64;x+=11)spR(q,'rgba(90,84,76,.55)',x,0,2,9);spR(q,'#4c4854',0,28,64,8);spR(q,'#7a7684',0,28,64,2);for(let x=6;x<64;x+=12)spR(q,'#a8a4b2',x,31,2,2)});
 T.box=dugTx('dug|lunch',22,10,q=>{spR(q,C.r,0,0,22,10);spR(q,'#e2705e',0,0,22,2);spR(q,'#efe7d4',7,3,8,5);spR(q,'#35313b',10,5,2,2)});
 return T}
// ---------- her parts ----------
let DUGM=null;
function dugParts(){const C=DUGC,T=dugPics(),J=DUGJ,M={T};
 // under her: two long frames with their wheels, the cross between them, the ring
 M.und=dugMesh(K=>{K.box(-60,60,-44,44,16,40,{s:C.yd,t:C.y},{T:{t:T.plate,y:T.plate}});K.cyl([0,0,38],[0,0,56],40,40,18,C.gd,{cap:C.g});K.box(-30,30,-30,30,36,46,C.d);
  for(const e of[-1,1]){const t0=e*DUGTK.t,Q=[];for(let i=0;i<=8;i++){const a=-Math.PI/2+i/8*Math.PI;Q.push([DUGTK.hl+Math.cos(a)*19,DUGTK.r+2+Math.sin(a)*20])}for(let i=0;i<=8;i++){const a=Math.PI/2+i/8*Math.PI;Q.push([-DUGTK.hl+Math.cos(a)*19,DUGTK.r+2+Math.sin(a)*20])}K.prism('t',Q,t0-9,t0+9,'#2a2731',{rim:'#2a2731',sm:1});K.box(-DUGTK.hl,DUGTK.hl,t0-20,t0+20,.6,4.6,{s:'#3a3642',t:'#2a2731',b:0});K.prism('t',[[-104,9],[104,9],[114,19],[104,33],[-104,33],[-114,19]],t0-13,t0+13,C.yd,{rim:C.gd,T:T.plate});for(let i=0;i<8;i++){const s=-91+i*26;K.cyl([s,t0-17,9],[s,t0+17,9],7,7,8,C.gd,{cap:C.gl})}
   for(const s of[-DUGTK.hl,DUGTK.hl]){K.cyl([s,t0-18,DUGTK.r+2],[s,t0+18,DUGTK.r+2],16,16,12,C.g,{cap:C.gd});K.cyl([s,t0-20,DUGTK.r+2],[s,t0+20,DUGTK.r+2],6,6,8,C.gl,{cap:C.yl})}
   /* a step to climb up by */K.box(-20,20,t0+e*15-3,t0+e*15+3,24,27,C.gl)}});
 // a shoe of the tracks: a plate with a worn bar across it
 M.shoe=dugMesh(K=>{K.box(-6.2,6.2,-22,22,-2,1.6,{s:'#4a4652',t:'#55515d',b:0});K.box(-2.4,1.2,-22,22,1.6,4.4,{s:'#6d6976',t:'#a19dab',b:0})});
 // the house: deck, engine, weight, tank, rails, exhaust
 M.house=dugMesh(K=>{K.box(-110,64,-74,74,54,62,{s:C.d,t:'#4b4754'});K.box(-104,60,-75,75,58,62,{s:C.yd,t:0,b:0});
  K.box(-98,-6,-74,74,62,112,C.y,{T:{t:T.top,r:T.side1,l:T.side0}});K.box(-88,-20,-20,20,112,119,{s:C.yd,t:C.yl});
  K.prism('h',[[-97,-76],[-112,-76],[-124,-70],[-130,-60],[-130,60],[-124,70],[-112,76],[-97,76]],56,114,C.d,{T:T.bktop,rim:['#4b4754','#4b4754','#45404d',0,'#45404d','#4b4754','#4b4754',C.d],skip:[3]});K.face([[-130,-60,56],[-130,60,56],[-130,60,114],[-130,-60,114]],[-1,0,0],C.d,{T:T.back,O:[-130,-60,114],U:[0,120,0],V:[0,0,-58]});
  // right of the arm: tank, toolbox, steps with a rail
  K.box(-6,40,32,74,62,98,{s:C.y,t:C.yl},{T:{r:T.plate,f:T.plate}});K.box(2,30,38,68,98,100,{s:C.g,t:C.gd});K.cyl([16,53,100],[16,53,104],6,6,8,C.r,{cap:'#e2705e'});K.box(40,60,36,74,62,78,{s:C.d,t:C.gl});K.box(60,68,42,72,56,66,{s:C.gd,t:C.gl});
  // the foot of the boom
  for(const t of[-15,25])K.prism('t',[[10,60],[58,60],[46,88],[38,102],[26,102],[16,84]],t-3,t+3,C.yd,{rim:C.y});K.cyl([J.fs,-19,J.fh],[J.fs,29,J.fh],7,7,10,C.gl,{cap:C.g});K.box(52,64,-16,26,58,72,{s:C.yd,t:C.y});
  // exhaust, air
  K.cyl([-72,50,112],[-72,50,144],5,5,8,C.dd,{cap:'#4a4652'});K.cyl([-72,50,122],[-72,50,136],7,7,8,C.gd,{cap:C.g});K.cyl([-52,-50,112],[-52,-50,130],9,9,10,C.w,{cap:C.wd});K.cyl([-52,-50,130],[-52,-50,134],11,11,10,C.gd,{cap:C.g});
 });
 // rails round the engine deck
 M.rail=dugMesh(K=>{const R=(a,b)=>K.cyl(a,b,1.3,1.3,4,C.d,{lines:1});for(const t of[-72,72]){for(const s of[-94,-64,-34,-8])R([s,t,112],[s,t,132]);R([-94,t,132],[-8,t,132]);R([-94,t,122],[-8,t,122])}for(const t of[-36,0,36])R([-94,t,112],[-94,t,132]);R([-94,-72,132],[-94,72,132]);R([-94,-72,122],[-94,72,122])});
 // the cab: its own part (it hangs forward when she has hit something). Round its back lower edge
 M.cab=dugMesh(K=>{const a=4,b=66,l=-74,r=-24,h0=62,h1=76,h2=144;K.box(a,b,l,r,h0,h1,C.y,{T:{l:T.cabl,r:T.cabl}});for(const[s,t]of[[a,l],[a,r-3],[b-3,l],[b-3,r-3],[34,l],[34,r-3]])K.box(s,s+3,t,t+3,h1,h2,C.d);K.box(a,b,l,l+2,h2-3,h2,C.d);K.box(a,b,r-2,r,h2-3,h2,C.d);
  // inside: floor, seat, two consoles
  K.box(8,30,-58,-40,h1,h1+9,'#3f3a47');K.box(8,14,-58,-40,h1+9,h1+34,'#4d4756');for(const t of[-63,-39])K.box(20,46,t-3,t+3,h1,h1+18,'#4d4756');
  // the roof with the hole for its skylight, four lamps, the beacon's foot, his lunch
  K.face([[2,-76,150],[70,-76,150],[70,-22,150],[2,-22,150]],[0,0,1],C.w,{T:T.roof,O:[2,-76,150],U:[68,0,0],V:[0,54,0]});for(const[p,q,n]of[[[2,-22],[70,-22],[0,1,0]],[[70,-76],[2,-76],[0,-1,0]],[[70,-22],[70,-76],[1,0,0]],[[2,-76],[2,-22],[-1,0,0]]])K.face([[...p,h2],[...q,h2],[...q,150],[...p,150]],n,C.wd);
  for(const t of[-70,-56,-42,-28])K.box(67,73,t-4,t+4,146,154,{s:C.d,t:C.gd});K.cyl([12,-66,150],[12,-66,153],7,7,10,C.d,{cap:C.g});
  K.box(8,22,-46,-24,150,160,C.r,{T:{r:T.box,l:T.box}});K.cyl([15,-41,160],[15,-29,160],2,2,5,C.d,{lines:1});K.box(26,28,-90,-76,120,136,{s:C.d,f:C.gl});K.cyl([27,-76,128],[27,-88,128],1.2,1.2,4,C.d,{lines:1})});
 M.glass=dugMesh(K=>{const a=4,b=66,l=-74,r=-24,h1=76,h2=142,P=(p,q,n,k,w,o)=>K.face([[...p,h1],[...q,h1],[...q,h2],[...p,h2]],n,C.w,{gl:1,T:T.pane(k,w,50,o),O:[...p,h2],U:[q[0]-p[0],q[1]-p[1],0],V:[0,0,h1-h2]});P([b,r],[b,l],[1,0,0],'f',50);P([a,l],[a,r],[-1,0,0],'b',50);P([a,r],[b,r],[0,1,0],'r',60);P([37,l],[b,l],[0,-1,0],'l',30);
  K.face([[28,-67,150.4],[62,-67,150.4],[62,-31,150.4],[28,-31,150.4]],[0,0,1],C.w,{gl:1,T:T.pane('t',34,36),O:[28,-67,150.4],U:[34,0,0],V:[0,36,0]})});
 // the door, hinged at its back edge
 M.door=dugMesh(K=>{K.box(0,30,-2,0,14,82,{s:C.d});K.face([[3,-2.4,18],[27,-2.4,18],[27,-2.4,78],[3,-2.4,78]],[0,-1,0],C.w,{T:[dugTx('dug|door',24,60,q=>{spR(q,'#7fa2ac',0,0,24,60);spR(q,'#c4dde2',0,0,24,22);q.fillStyle='rgba(255,255,255,.5)';q.beginPath();q.moveTo(4,0);q.lineTo(11,0);q.lineTo(3,40);q.lineTo(0,40);q.lineTo(0,18);q.fill();spR(q,'#e9a627',0,46,24,14);spR(q,'#35313b',17,49,5,2)})],O:[27,-2.4,78],U:[-24,0,0],V:[0,0,-60]})});
 M.lamp=dugMesh(K=>{for(const t of[-70,-56,-42,-28])K.box(73,74.5,t-3.2,t+3.2,147,153,{s:'#fff2c0',f:'#fffbe6'},{em:1})});M.lamp0=dugMesh(K=>{for(const t of[-70,-56,-42,-28])K.box(73,74.5,t-3.2,t+3.2,147,153,{s:'#b9b39c',f:'#d8d2ba'})});
 M.bcn=dugMesh(K=>K.cyl([12,-66,153],[12,-66,163],5,4,9,'#e8701c',{cap:'#ff9a3c'}));M.bcn1=dugMesh(K=>K.cyl([12,-66,153],[12,-66,163],5,4,9,'#ffb040',{cap:'#fff0b8',em:1}));
 // Doug: vest over a belly, sunburnt, moustache, a white helmet; his arms go to the levers (dugRig)
 M.doug=dugMesh(K=>{K.box(17,29,-57,-41,85,106,{s:C.o},{T:{t:T.vest,x:T.vest,y:T.vest}});K.ball([29,-49,92],8,C.o,{n:8,m:4,sq:.9});K.cyl([23,-49,105],[23,-49,110],4,4,6,C.sk);K.ball([24,-49,115],7,C.sk,{n:8,m:5});K.box(29,32,-54,-44,110.5,113.5,'#5c3a22');K.box(30,33,-50.5,-47.5,113,116,'#e8946c');for(const t of[-52.6,-46.6])K.box(30,31.2,t,t+1.6,116,118,'#231a1c');
  K.ball([24,-49,118],8.4,['#f6f2e8','#e8e2d4'],{n:10,m:3,half:1,sq:.82});K.prism('h',Array.from({length:10},(_,i)=>[24+Math.cos(i*.6283)*(Math.cos(i*.6283)>0?12.6:9.6),-49+Math.sin(i*.6283)*9.8]),117.4,119,'#f6f2e8',{rim:'#cfc7b4'});K.box(16,32,-50,-48,123.6,126,'#ef7d22')});
 // the arm: boom, stick
 M.boom=dugMesh(K=>{const P=[[-12,-9],[10,-15],[60,6],[104,18],[150,8],[204,-13],[222,-10],[224,8],[212,14],[158,38],[106,52],[78,48],[28,26],[-10,11]];K.prism('t',P,-15,15,C.y,{T:T.boom,rim:[C.yd,C.yd,C.yd,C.yd,C.yd,C.yd,C.y,C.yl,C.yl,C.yl,C.yl,C.yl,C.yl,C.y]});for(const x of[0,J.b])K.cyl([x,-19,0],[x,19,0],8,8,10,C.gl,{cap:C.g});K.cyl([108,-27,24],[108,27,24],6,6,8,C.gl,{cap:C.g});for(const t of[-8,8])K.box(92,106,t-2,t+2,48,62,{s:C.yd,t:C.y});K.cyl([100,-13,58],[100,13,58],4,4,8,C.gl,{cap:C.g});
  /* a work lamp under the bend */K.box(120,130,-20,-15,8,17,C.d);K.box(120,130,15,20,8,17,C.d)});
 M.stick=dugMesh(K=>{const P=[[-48,2],[-46,16],[-34,22],[0,25],[70,16],[138,9],[152,4],[152,-6],[140,-9],[60,-13],[8,-17],[-12,-12],[-40,-6]];K.prism('t',P,-12,12,C.y,{T:T.stick,rim:[C.y,C.yl,C.yl,C.yl,C.yl,C.yl,C.y,C.yd,C.yd,C.yd,C.yd,C.yd,C.yd]});K.cyl([-40,-16,9],[-40,16,9],5,5,8,C.gl,{cap:C.g});K.cyl([J.s,-20,0],[J.s,20,0],7,7,10,C.gl,{cap:C.g});for(const t of[-7,7])K.box(-4,10,t-2,t+2,22,34,{s:C.yd,t:C.y})});
 // hydraulic rams: a barrel from one end, a bright rod from the other
 for(const[k,l,r]of[['b',84,7.5],['s',88,7],['u',74,6]]){M['r'+k]=dugMesh(K=>{K.cyl([0,0,0],[l,0,0],r,r,8,C.d,{cap:C.gd});K.cyl([l-6,0,0],[l,0,0],r+1.4,r+1.4,8,C.gd,{cap:C.g})});M['q'+k]=dugMesh(K=>{K.cyl([4,0,0],[l+4,0,0],r*.5,r*.5,6,'#d5d3dc',{cap:C.gl});K.cyl([-4,0,0],[7,0,0],r*.72,r*.72,7,C.gd,{cap:C.g})})}
 M.link=dugMesh(K=>{for(const t of[-15,15])K.box(-3,29,t-2,t+2,-4,4,{s:C.gd,t:C.g})});
 // the bucket: an open shell, teeth; the opening looks back at her
 M.bucket=dugMesh(K=>{const S_=[[-8,8],[3,24],[21,35],[41,34],[56,21],[66,2]],e=46,g=K.grp(),h=K.grp();for(let i=1;i<S_.length;i++){const a=S_[i-1],b=S_[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),n=[-dz/l,0,dx/l],in_=p=>[p[0]-n[0]*3,p[1]-n[2]*3];K.face([[a[0],-e,a[1]],[b[0],-e,b[1]],[b[0],e,b[1]],[a[0],e,a[1]]],n,C.g,{g,T:T.shell,O:[a[0],-e,a[1]],U:[0,e*2,0],V:[dx,0,dz]});const A=in_(a),B_=in_(b);K.face([[A[0],-e+3,A[1]],[B_[0],-e+3,B_[1]],[B_[0],e-3,B_[1]],[A[0],e-3,A[1]]],[-n[0],0,-n[2]],'#4a4653',{g:h})}
  for(const t of[-1,1]){const P=[[-8,-8],...S_,[60,-5]];K.prism('t',P,t>0?e-3:-e,t>0?e:-e+3,C.gd,{T:T.steel,rim:C.gl})}K.box(56,68,-e,e,-3,3,{s:C.gd,t:C.g});for(let i=0;i<5;i++){const t=-38+i*19;K.prism('t',[[64,-4],[82,-1],[84,1],[64,5]],t-5,t+5,C.gl,{rim:['#8d8a96','#c9c6d2','#c9c6d2','#8d8a96']})}
  for(const t of[-13,13])K.prism('t',[[-14,-6],[12,2],[10,26],[-4,24],[-16,8]],t-3,t+3,C.yd,{rim:C.y});K.box(-6,12,-18,18,14,20,{s:C.yd,t:C.y})});
 // the hammer
 M.hammer=dugMesh(K=>{for(const t of[-16,16])K.prism('t',[[-12,-12],[26,-14],[26,14],[-12,12]],t-3,t+3,C.yd,{rim:C.y});K.box(12,92,-14,14,-15,15,C.d,{T:{t:T.hamr,x:T.hamr}});K.box(88,98,-17,17,-18,18,{s:C.gd,t:C.g});K.cyl([-2,-19,16],[-2,19,16],5,5,8,C.gl)});
 M.chisel=dugMesh(K=>{K.cyl([90,0,0],[122,0,0],7,7,8,C.gl,{cap:C.g});K.cyl([122,0,0],[DUGJ.ha,0,0],7,1.4,8,'#d5d3dc')});
 // the granite block in its straps, a shackle on top: its middle is 0, 0, 0
 M.block=dugMesh(K=>{K.box(-32,32,-32,32,-30,30,'#c9c3b8',{T:{t:T.gran,x:T.gran,y:T.gran}});K.box(-34,34,-5,5,-31.4,31.4,{s:C.gd,t:C.g});K.box(-5,5,-34,34,-31.4,31.4,{s:C.gd,t:C.g});K.cyl([0,-8,34],[0,8,34],4,4,7,C.gl)});
 M.ball=dugMesh(K=>dugBoulderF(K,1,30));M.arm=dugMesh(K=>K.cyl([0,0,0],[17,0,0],3,2.4,6,C.o,{cap:C.sk}));M.lever=dugMesh(K=>{K.cyl([0,0,0],[12,0,0],1.2,1.2,4,C.dd,{lines:1});K.ball([12,0,0],2.6,C.r,{n:6,m:4})});
 return M}
const dugM=()=>{if(!DUGM)DUGM=dugParts();return DUGM};
// a boulder: what is left of a block of granite when fourteen planes have cut it, r across; the same shape for the same seed (also as a piece of the map, bosses/doug.js)
// dugBoulder(seed) → its faces for r = 1: [corners, normal, colour]
const DUGRC=['#cbc5b9','#bdb6a9','#d6d0c4','#b0a99c','#c8bcae','#c3bcaf'],DUGBO=new Map();
function dugBoulder(sd){let F=DUGBO.get(sd);if(F)return F;const C=[],n=14;for(let i=0;i<n;i++){const z=1-2*(i+.5)/n,a=i*2.39996+sd*1.7,q=Math.sqrt(1-z*z),j=k=>(cmH(i,sd,9900+k)-.5)*.62,v=[Math.cos(a)*q+j(1),Math.sin(a)*q+j(2),z+j(3)],l=Math.hypot(...v);C.push([v[0]/l,v[1]/l,v[2]/l,.74+cmH(i,sd,9905)*.26])}
 F=[];C.forEach((c,i)=>{const u=Math.abs(c[2])<.9?[-c[1],c[0],0]:[0,-c[2],c[1]],lu=Math.hypot(...u),U=u.map(v=>v/lu),V=[c[1]*U[2]-c[2]*U[1],c[2]*U[0]-c[0]*U[2],c[0]*U[1]-c[1]*U[0]];let P=[[-3,-3],[3,-3],[3,3],[-3,3]].map(([p,q])=>[0,1,2].map(k=>c[k]*c[3]+U[k]*p+V[k]*q));
  C.forEach((d,j)=>{if(j==i||!P.length)return;const e=p=>p[0]*d[0]+p[1]*d[1]+p[2]*d[2]-d[3],O=[];P.forEach((p,k)=>{const q=P[(k+1)%P.length],a=e(p),b=e(q);if(a<=0)O.push(p);if(a<0&&b>0||a>0&&b<0){const t=a/(a-b);O.push([0,1,2].map(m=>p[m]+(q[m]-p[m])*t))}});P=O});if(P.length>2)F.push([P.map(p=>[p[0]*1.1,p[1],p[2]*.88]),[c[0]/1.1,c[1],c[2]/.88],DUGRC[(i+sd*3)%DUGRC.length]])});DUGBO.set(sd,F);return F}
const dugGrit=c=>dugTx('dug|grit'+c,48,48,q=>{spR(q,c,0,0,48,48);for(let i=0;i<240;i++)spR(q,['rgba(120,112,100,.5)','rgba(255,252,244,.6)','rgba(84,78,72,.45)','rgba(216,176,154,.5)'][i%4],cmH(i,1,9871)*48|0,cmH(i,2,9871)*48|0,1+(cmH(i,3,9871)*2|0),1)});
function dugBoulderF(K,sd,r){for(const[P,n,c]of dugBoulder(sd)){const u=Math.abs(n[2])<.9*Math.hypot(...n)?[-n[1],n[0],0]:[0,-n[2],n[1]],l=Math.hypot(...u),U=u.map(v=>v/l*48),m=Math.hypot(...n),V=[n[1]*U[2]-n[2]*U[1],n[2]*U[0]-n[0]*U[2],n[0]*U[1]-n[1]*U[0]].map(v=>v/m),Q=P.map(p=>p.map(v=>v*r)),C=[0,1,2].map(k=>Q.reduce((s,p)=>s+p[k],0)/Q.length);K.face(Q,n,c,{T:dugGrit(c),O:[0,1,2].map(k=>C[k]-U[k]/2-V[k]/2),U,V})}}

// ================= her arm =================
// boom and stick for a tool pin so far out (r) and so high (h): [boom's angle, stick's angle], both against the ground; as near to it as they reach
function dugIK(r,h){const J=DUGJ,x=r-J.fs,y=h-J.fh,mx=J.b+J.s-3,mn=J.b-J.s+16,d=Math.hypot(x,y)||1,D=cl(d,mn,mx),b=Math.atan2(y,x),A=Math.acos(cl((J.b*J.b+D*D-J.s*J.s)/(2*J.b*D),-1,1)),a1=b+A,px=J.b*Math.cos(a1),py=J.b*Math.sin(a1);return[a1,Math.atan2(Math.sin(b)*D-py,Math.cos(b)*D-px)]}
// how far out she can set her tool's end on the ground at all, at least and at most (from the ring)
const DUGRE=[118,374];
// ================= the whole pose: parts and ropes for the renderer =================
const DUGNS={nosh:1};
const DUGHO=['#17141c','#34303b','#6d6976'].map(dugRGB),DUGHT=['#5a1c10','#ff7a2a','#ffd070'].map(dugRGB),DUGL1=['#2c2833','#6d6976','#b8b5c2'].map(dugRGB),DUGL2=['#211d27','#524e5b','#8d8a96'].map(dugRGB);   // hoses, a torn one, links of a chain
function dugBase(m){let B=dugMul(dugMove(m.x+(m.jx||0),m.y+(m.jy||0),m.up||0),dugYaw(m.h));if(m.roll){const e=(m.rs||1)*(DUGTK.t+DUGTK.w/2);B=dugChain(B,dugMove(0,e,0),dugRol(m.roll),dugMove(0,-e,0))}if(m.pit){const e=m.pit>0?-DUGTK.hl:DUGTK.hl;B=dugChain(B,dugMove(e,0,0),dugPit(m.pit),dugMove(-e,0,0))}return B}
function dugRig(m){const M=dugM(),J=DUGJ,L=[],R=[],B=dugBase(m),H_=dugMul(B,dugYaw(m.yaw-m.h)),t=(typeof performance!='undefined'?performance.now():0)/1000,put=(p,X_,l,o)=>L.push([p,X_,l||0,o]);m.B_=B;m.H_=H_;
 put(M.und,B);// the shoes run round
 const T=DUGTK,p=T.L/T.n;for(const e of[-1,1]){const o=((e<0?m.oL:m.oR)||0)%p;for(let i=0;i<T.n;i++){let u=(i*p-o+T.L*2)%T.L,s,h,a;const l=T.hl*2,c=T.r*Math.PI;if(u<l){s=-T.hl+u;h=T.r*2+2;a=0}else if(u<l+c){const k=(u-l)/T.r;s=T.hl+Math.sin(k)*T.r;h=T.r+2+Math.cos(k)*T.r;a=-k}else if(u<l*2+c){s=T.hl-(u-l-c);h=2;a=Math.PI}else{const k=(u-l*2-c)/T.r;s=-T.hl-Math.sin(k)*T.r;h=T.r+2-Math.cos(k)*T.r;a=Math.PI-k}
   put(M.shoe,dugChain(B,dugMove(s,e*T.t,h),dugPit(a)))}}
 put(M.house,H_);put(M.rail,H_,0,DUGNS);
 // the cab, hanging forward when she has run into something
 const CB=m.sag?dugChain(H_,dugMove(4,0,62),dugPit(-.4*m.sag),dugRol((m.sagr||0)*m.sag),dugMove(-4,0,-62)):H_;m.CB_=CB;put(M.cab,CB);put(m.lt?M.lamp:M.lamp0,CB);put(m.bl&&Math.sin(t*9)>-.2?M.bcn1:M.bcn,CB);
 put(M.door,dugChain(CB,dugMove(7,-74,62),dugYaw(-(m.dor||0)*1.9)));if(!m.nd){const lv=m.lv||[0,0],hx=m.hx||0;put(M.doug,hx?dugChain(CB,dugMove(24,-49,0),dugYaw(hx),dugMove(-24,49,0)):CB);for(const[e,i]of[[-1,0],[1,1]]){const c=dugChain(CB,dugMove(39,-51+e*12,94),dugPit(1.57-lv[i]*.5));put(M.lever,c);put(M.arm,dugFrom(dugPt(CB,24,-49+e*9,102),dugPt(c,11,0,0)))}}put(M.glass,CB);
 // the arm
 const[a1,a2]=dugIK(m.ar,m.ah),F=dugChain(H_,dugMove(J.fs,J.ft,J.fh),dugPit(a1)),Q=dugChain(F,dugMove(J.b,0,0),dugPit(a2-a1)),ab=m.ab,U=dugChain(Q,dugMove(J.s,0,0),dugPit(ab-a2));m.F_=F;m.Q_=Q;m.U_=U;put(M.boom,F,1);put(M.stick,Q,1);
 const ram=(k,A,B_)=>{put(M['r'+k],dugFrom(A,B_),1);put(M['q'+k],dugFrom(B_,A),1)};for(const e of[-22,22])ram('b',dugPt(H_,60,J.ft+e,68),dugPt(F,108,e,24));ram('s',dugPt(F,100,0,58),dugPt(Q,-40,0,9));
 if(m.tool=='bucket'||m.tool=='hammer'){const k=cl((ab-a2+3.6)/3.6,0,1),G=dugPt(Q,120+k*18,0,30-Math.abs(k-.5)*10),E=m.tool=='bucket'?dugPt(U,3,0,18):dugPt(U,-2,0,16);ram('u',dugPt(Q,3,0,30),G);put(M.link,dugFrom(dugPt(Q,116,0,2),G),1);put(M.link,dugFrom(G,E),1)}
 if(m.tool=='bucket'){put(M.bucket,U,1);if(m.ld>0){const k=m.ld;put(M.ball,dugMul(U,[k,0,0,0,k,0,0,0,k,33,0,6-(1-k)*8]),1)}}
 else if(m.tool=='hammer'){put(M.hammer,U,1);put(M.chisel,dugMul(U,dugMove((m.hk||0)*-9,0,0)),1);if(m.ld>0){const k=m.ld;put(M.ball,dugMul(U,[k,0,0,0,k,0,0,0,k,J.ha+4,0,0]),1)}}
 else if(m.tool=='block'){const A=dugPt(Q,J.s,0,0);let b=m.bk;if(!b)b=m.bk=[A[0],A[1],Math.max(31,A[2]-J.ch-34)];const u=[A[0]-b[0],A[1]-b[1],A[2]-b[2]],l=Math.hypot(...u)||1,top=[b[0]+u[0]/l*36,b[1]+u[1]/l*36,b[2]+u[2]/l*36],d=Math.hypot(u[0],u[1])/l,az=Math.atan2(u[1],u[0]);put(M.block,dugChain(dugMove(b[0],b[1],b[2]),dugYaw(az),dugPit(-Math.asin(cl(d,0,1))*.9),dugYaw((m.bs||0)-az)),1);dugLinks(R,A,top)}
 // hoses: along the boom, a loose loop over every joint; torn when she is down
 const ho=(A,b,d,c,r)=>{const P_=[];for(let i=0;i<=8;i++){const k=i/8,q=4*k*(1-k);P_.push([A[0]+(b[0]-A[0])*k+d[0]*q,A[1]+(b[1]-A[1])*k+d[1]*q,A[2]+(b[2]-A[2])*k+d[2]*q])}R.push({P:P_,r:r||2.2,C:c||DUGHO,lay:1,nosh:1})},V=(X_,a,b,c)=>[X_[0]*a+X_[1]*b+X_[2]*c,X_[3]*a+X_[4]*b+X_[5]*c,X_[6]*a+X_[7]*b+X_[8]*c];
 for(const e of[-9,-4,6,11]){ho(dugPt(H_,16,J.ft+e,100),dugPt(F,40,e*.8,33),V(F,-14,0,14));ho(dugPt(F,40,e*.8,33),dugPt(F,100,e*.8,53),V(F,0,0,4));ho(dugPt(F,118,e*.8,50),dugPt(F,190,e*.8,25),V(F,0,0,4));ho(dugPt(F,190,e*.8,25),dugPt(Q,26,e*.8,24),V(F,24,0,22+Math.abs(e)))}
 const hot=m.sag>.3?DUGHT:null;for(const e of[-7,7])ho(dugPt(Q,26,e,24),m.sag>.4&&e>0?dugPt(Q,96+Math.sin(t*17)*9,30+Math.sin(t*23)*12,22+Math.sin(t*13)*9):dugPt(Q,112,e,16),V(Q,0,0,9),e>0?hot:null,e>0&&hot?2.7:2.4);
 return{L,R}}
// a chain from A down to B: links in turn light and dark
function dugLinks(R,A,B){const l=Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]),n=Math.max(4,Math.round(l/9)),at=k=>[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k,A[2]+(B[2]-A[2])*k-Math.sin(Math.PI*k)*2];for(let i=0;i<n;i++)R.push({P:[at(i/n),at((i+.82)/n)],r:i%2?3.4:2.6,C:i%2?DUGL1:DUGL2,lay:1})}
// where the end of her tool is on the map: [x, y, h]
const dugTip=m=>{const J=DUGJ,l=m.tool=='bucket'?J.bu+8:m.tool=='hammer'?J.ha:0,r=m.ar+Math.cos(m.ab)*l,h=m.ah+Math.sin(m.ab)*l,c=Math.cos(m.yaw),s=Math.sin(m.yaw);return[m.x+c*r-s*J.ft,m.y+s*r+c*J.ft,h]};
// a point of hers (s forward, t right of the ring), by her tracks or by her house
const dugAt=(m,s,t,house)=>{const a=house?m.yaw:m.h,c=Math.cos(a),n=Math.sin(a);return[m.x+c*s-n*t,m.y+n*s+c*t]};
// a new one of her
const dugNew=(x,y,h)=>({x,y,h,yaw:h,oL:0,oR:0,ar:170,ah:120,ab:-1.9,tool:'bucket',roll:0,pit:0,up:0,sag:0,ld:0,lt:0,bl:0,hz:0,lv:[0,0],v:0,w:0});
