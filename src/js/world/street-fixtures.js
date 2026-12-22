//# world/street-fixtures.js — Main Street's second polish pass (Dec 21): a gate sign (an arch over a way in), a freshly filled grave (decal), and fire that
//# burns like Downtown Zombville's in big pixels, on the car it belongs to, with its black smoke; the reception desk; Main Street's toilets (maps with collision at the feet)
// ---- a gate sign (gatesign; its words: | starts a second line): two iron posts on stone feet, the board between them over people's heads, an arch with
// spear points above it. 78 px between the posts: only they are solid ----
function sfGatesign(v){const o=v.o||{},T=String(o.tx||'WELCOME').toUpperCase().split('|').slice(0,2),X=39,W=74,C=cmCol(o.c,'#26262c'),K=pvpKit(v,0),h0=86,h1=h0+(T.length>1?34:22),I='#2e2e36',D='#1c1c22',TH=T.length>1?27:16,
  tx=whTx('sf|gs|'+C+'|'+T.join('|'),W,TH,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,'#d8c48a',1,1,w-2,h-2);spR(q,C,2,2,w-4,h-4);T.forEach((s,i)=>tpWords(q,s,w/2,3.5+i*11,'#f2e8cc',Math.min(2,(w-6)/(s.length*4-1)),1.8))});
 for(const s of[-X,X])K.box(s-4.5,s+4.5,-4.5,4.5,0,9,'#a09c90','#7a766a').layer().rod([s,0,9],[s,0,h1+3],3.4,I).layer();
 whBox(K,-W/2,W/2,-1.3,1.3,h0,h1,D,'#16111c',{pt:tx,nt:tx});for(const s of[-X,X])K.box(s-2.4,s+2.4,-2.4,2.4,h1+3,h1+8,'#4a4a54',I);K.layer();
 const P=i=>[-X+i*X/4,0,h1+4+Math.sin(i/8*Math.PI)*13];for(let i=0;i<8;i++)K.rod(P(i),P(i+1),1.7,I);for(let i=1;i<8;i++){const p=P(i);K.rod([p[0],0,h1],[p[0],0,p[2]+4],1.1,I)}return K.done(h1+22)}
// ---- a name board on a wall (wallsign; its words): a framed board flat on the nearest wall, at reading height ----
function sfWallsign(v){const o=v.o||{},t=String(o.tx||'STATION').toUpperCase().slice(0,18),F=whWallFace(v.x,v.y,30);if(!F)return null;const W=t.length*8+12,C=cmCol(o.c,'#26262c'),K=pvpKit({x:v.x,y:v.y,a:F.a},0),h0=40,h1=84,
  tx=whTx('sf|ws|'+C+'|'+t,W,24,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,'#c8a878',1,1,w-2,h-2);spR(q,C,3,4,w-6,h-8);tpWords(q,t,w/2+.5,7,'#f4ecd4',2,2)});
 whBox(K,-W/2,W/2,-F.d,-F.d+2.2,h0,h1,'#a88858','#16111c',{pt:tx});const M=K.done(h1);M.wm=1;M.shadow=()=>{};return M}
spReg('wallsign',{sh:'wall',n:'Name board on a wall (your words)',cat:'signs',m:sfWallsign,d:0,w:84,h:52,c:0,pc:[['#26262c','Black'],['#2a6a3a','Green'],['#6a1a1a','Red'],['#24508c','Blue']],txt:18,dt:'STATION'});
spReg('gatesign',{n:'Gate sign (an arch over a way in; your words, | starts a second line)',cat:'signs',m:sfGatesign,d:0,w:92,h:84,c:0,pc:[['#26262c','Black'],['#2a6a3a','Green'],['#6a1a1a','Red'],['#5a3a22','Brown']],txt:24,dt:'WELCOME'});

// ---- a freshly filled grave (decal): a low heap of turned earth, darker where it is damp, clods and spade cuts, crumbs on the grass round it. Walked over like any ground ----
cmAddDec({id:'freshgrave',n:'Freshly filled grave',cat:'nature',w:48,h:72,f(g,v){const W_=16,H_=27,row=(y,k)=>W_-Math.max(0,Math.abs(y)-(H_-6))*1.5+(dcH(v,y+40,k)-.5)*4;
 for(let i=0;i<34;i++){const a=dcH(v,i,201)*6.283,r=1.02+dcH(v,i,202)*.3;g.fillStyle=i%3?'rgba(74,52,32,.8)':'rgba(104,78,50,.8)';g.fillRect(Math.round(Math.cos(a)*W_*r*1.05),Math.round(Math.sin(a)*H_*r),1+(i%2),1+(i%3==0?1:0))}
 for(let y=-H_;y<=H_;y+=2){const w=row(y,203);g.fillStyle='#3c2a1a';g.fillRect(-w-1,y,2*w+2,2)}
 for(let y=-H_+2;y<=H_-4;y+=2){const w=row(y,203)-2;g.fillStyle='#5c4229';g.fillRect(-w,y,2*w,2)}
 for(let y=-H_+4;y<=H_-10;y+=2){const w=row(y,203)-6;g.fillStyle='#6e5033';g.fillRect(-w-1,y,2*w,2)}
 for(let i=0;i<70;i++){const x=(dcH(v,i,204)-.5)*2*(W_-3),y=(dcH(v,i,205)-.5)*2*(H_-3);g.fillStyle=['#4a3320','#7e5e3d','#8d6b47','#3f2c1b','#67492f'][i%5];g.fillRect(Math.round(x),Math.round(y),2+(i%3==0?2:i%2),1+(i%4==0?1:0))}
 for(let i=0;i<5;i++){const x=(dcH(v,i,206)-.5)*20,y=-H_+8+i*10;g.fillStyle='rgba(38,25,15,.7)';g.fillRect(Math.round(x-5),Math.round(y),9,1);g.fillStyle='rgba(150,118,80,.55)';g.fillRect(Math.round(x-5),Math.round(y)-1,9,1)}}});

// ---- fire in big pixels: the tongues, licks and sparks of the big fire (kit-effects.js fxBlaze), 15 pictures a second, five colours and no soft edges ----
// s: 1 = 56 px wide, 72 tall. The picture is made again only when its step comes, so a fire on screen costs one small drawImage in most frames
const FXPF=new WeakMap(),FXPP=[[106,20,16],[176,36,24],[232,84,20],[255,132,30],[255,190,52],[255,232,140],[255,250,224]];
function fxPixFire(G,o,t,x,y,s){const P=1.5,W=56*s,Hm=72*s,w=Math.ceil((W*2+26)/P),h=Math.ceil((Hm*1.95+18)/P),tq=Math.floor(t*15);let K=FXPF.get(o);if(!K||K.w!==w||K.h!==h){K={c:pvvMk(w,h,()=>{}),t:-9,w,h};FXPF.set(o,K)}
 if(K.t!==tq){K.t=tq;const T=tq/15,q=K.c.getContext('2d',{willReadFrequently:true});q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,w,h);q.setTransform(1/P,0,0,1/P,w/2,h-8/P);const n=8,L=[];
  for(let i=0;i<n;i++){const u=i/(n-1)-.5;L.push(fxTk(o,i,T,u*W+(cmR(o,i,71)-.5)*W*.14,-Math.abs(u)*3*s,W*.33*(.8+.5*cmR(o,i,72)),Hm*(1-u*u*2.5)*(.8+.32*cmR(o,i,70))))}fxBurn(q,L);fxLicks(q,o,T,0,0,W,Hm,s,6);
  try{const I=q.getImageData(0,0,w,h),D=I.data;for(let i=0;i<D.length;i+=4){if(D[i+3]<120){D[i+3]=0;continue}let b=FXPP[0],bd=1e9;for(const c of FXPP){const d=(c[0]-D[i])**2+(c[1]-D[i+1])**2+(c[2]-D[i+2])**2;if(d<bd){bd=d;b=c}}D[i]=b[0];D[i+1]=b[1];D[i+2]=b[2];D[i+3]=255}q.putImageData(I,0,0)}catch(e){}}
 if(po(o,'glow',1)){G.save();G.globalCompositeOperation='lighter';G.fillStyle='#ff7a2a';for(const[k,a]of[[1.25,.07],[.7,.1]]){G.globalAlpha=a*(.85+.15*Math.sin(t*11+x));G.beginPath();G.ellipse(x,y-Hm*.35,W*k,Hm*.8*k,0,0,7);G.fill()}G.restore()}
 const sm=G.imageSmoothingEnabled;G.imageSmoothingEnabled=false;G.drawImage(K.c,0,0,w,h,Math.round(x-w*P/2),Math.round(y-h*P+8),Math.round(w*P),Math.round(h*P));G.imageSmoothingEnabled=sm}

// ---- the reception desk (rdesk; rdesk_s: the short one): the tall front that visitors stand at, on the other side the desk with two screens turned to
// whoever sits there. Its front to the south; turned round it shows the desk side ----
function sfRdesk(v,W){const K=pvpKit(v,0),w=W/2,Wd='#5a3c28',Wl='#7c5638',Wk='#2e1e15',Au='#c8a048',H=36,D=28,
  fr=whTx('sf|rd|f|'+W,W,H,(q,w_,h)=>{spR(q,WHO,0,0,w_,h);spR(q,Wd,1,0,w_-2,h-1);const n=Math.round(w_/21),pw=(w_-6)/n;for(let i=0;i<n;i++){const x=3+i*pw;spR(q,Wk,x+1,8,pw-3,h-15);spR(q,pcSh(Wd,1.16),x+2,9,pw-5,h-17)}spR(q,Au,1,4,w_-2,1.5);spR(q,Wk,0,h-4,w_,4)}),
  bk=whTx('sf|rd|b|'+W,W,H,(q,w_,h)=>{spR(q,WHO,0,0,w_,h);spR(q,pcSh(Wd,.8),1,0,w_-2,h-1);for(let x=20;x<w_-8;x+=20)spR(q,Wk,x,0,1,h)}),
  scr=whTx('dk|scr',20,13,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,'#4a8aa8',1,1,W_-2,H_-2);spR(q,'#6ab0c8',2,2,8,2);spR(q,'#dfe8ee',2,5,12,1);spR(q,'#dfe8ee',2,7,9,1);spR(q,'#dfe8ee',2,9,11,1)});
 for(const s of[-w,w-3])whBox(K,s,s+3,-9,3,0,D-2,Wd,Wk);whBox(K,-w,w,3,9,0,H,Wd,Wk,{pt:fr,nt:bk});K.layer();   // the ends, the front
 whBox(K,-w,w,-9,3,D-2,D,Wl,Wk);K.layer();
 for(const s of W>110?[-w*.52,w*.52]:[0]){whBox(K,s-5,s+5,-2,1,D,D+1,'#2a2a30','#2a2a30');K.rod([s,-.5,D+1],[s,-.5,D+4],1.4,'#2a2a30');whBox(K,s-10,s+10,-1.4,.6,D+3,D+15,'#2a2a30','#16111c',{nt:scr});whBox(K,s-8,s+6,-7.5,-4,D,D+1,'#3a3a42','#2a2a30')}
 for(const s of W>110?[-8,w-14]:[-w+14,w-14])whBox(K,s-5,s+5,-7,0,D,D+1.4,'#f4f0e8','#d8d4c8');K.layer();
 whBox(K,-w-1,w+1,2,10,H,H+2.4,Wl,Wk);K.layer();                                                                       // the ledge, a bell and leaflets on it
 K.cylAt(w*.2,6,2.6,H+2.4,H+4.6,'#e0c060','#a8842e',10);whBox(K,-w*.72,-w*.72+9,4,7,H+2.4,H+8,'#e8e4d8','#a8b4c0');return K.done(H+9)}
tpSet('rdesk',v=>sfRdesk(v,128),9);
spReg('rdesk_s',{n:'Reception desk (short)',cat:'office',m:v=>sfRdesk(v,92),d:9,w:92,h:40,c:[92,18]});

// ---- the bank's strong room: its round steel door (vault; a thick slab, bolts along the edge that closes, the wheel on the outside) and the safes ----
function sfVault(v){const K=pvpKit(v,0),S='#8a919c',Sd='#5a606a',Sl='#b4bcc6',H=68,
  fr=whTx('sf|vlt|f',60,H,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,Sd,1,1,w-2,h-2);q.fillStyle='#16111c';q.beginPath();q.arc(w/2,h/2,28.5,0,7);q.fill();q.fillStyle=Sl;q.beginPath();q.arc(w/2,h/2,27.5,0,7);q.fill();q.fillStyle=S;q.beginPath();q.arc(w/2,h/2,24,0,7);q.fill();
   for(let i=0;i<12;i++){const a=i/12*6.283;spR(q,'#4a4f58',w/2+Math.cos(a)*25.8-1.2,h/2+Math.sin(a)*25.8-1.2,2.4,2.4)}q.strokeStyle='#d8a840';q.lineWidth=2;q.beginPath();q.arc(w/2,h/2,10,0,7);q.stroke();for(let i=0;i<5;i++){const a=i/5*6.283-1.57;q.beginPath();q.moveTo(w/2,h/2);q.lineTo(w/2+Math.cos(a)*13,h/2+Math.sin(a)*13);q.stroke()}q.fillStyle='#8a6a20';q.beginPath();q.arc(w/2,h/2,3,0,7);q.fill();spR(q,'#e8ecf0',w/2+14,h/2-14,5,5);spR(q,'#16111c',w/2+16,h/2-13,1,2)}),
  bk=whTx('sf|vlt|b',60,H,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,Sd,1,1,w-2,h-2);spR(q,S,5,5,w-10,h-10);for(let i=0;i<4;i++)spR(q,'#4a4f58',8,10+i*15,w-16,3);for(const y of[12,30,48])spR(q,'#d0d6de',w-8,y,7,4)}),
  ed=whTx('sf|vlt|e',10,H,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,Sl,1,1,w-2,h-2);for(let y=6;y<h-6;y+=11){spR(q,'#16111c',2,y,w-4,5);spR(q,'#e8ecf0',3,y+1,w-6,3)}});
 whBox(K,-30,30,-5,5,1.5,H,Sl,'#16111c',{pt:fr,nt:bk,s0:ed,s1:ed});return K.done(H)}
function sfSafe(v){const K=pvpKit(v,0),S='#5a626e',Sl='#7e8894',H=40,sd=whTx('sf|safe|s',14,H,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,pcSh(S,.82),1,1,w-2,h-2);spR(q,pcSh(S,.6),1,h-5,w-2,4)}),
  fr=whTx('sf|safe|f',30,H,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,S,1,1,w-2,h-2);spR(q,'#3a4048',4,4,w-8,h-12);spR(q,Sl,5,5,w-10,h-14);spR(q,S,7,7,w-14,h-18);q.fillStyle='#16111c';q.beginPath();q.arc(w/2-3,h/2-3,4.2,0,7);q.fill();q.fillStyle='#e8ecf0';q.beginPath();q.arc(w/2-3,h/2-3,2.8,0,7);q.fill();spR(q,'#16111c',w/2-3.4,h/2-6,1,2.6);spR(q,'#d8a840',w/2+4,h/2-6,2.4,8);spR(q,'#d8a840',3,9,2,4);spR(q,'#d8a840',3,h-16,2,4);spR(q,pcSh(S,.6),1,h-5,w-2,4)});
 whBox(K,-15,15,-7,7,0,H,Sl,'#16111c',{pt:fr,nt:sd,s0:sd,s1:sd});return K.done(H)}
tpSet('vault',sfVault,5);tpSet('safe',sfSafe,7);

// ---- black smoke in big pixels, for the big fire: puffs that merge into one plume (drawn solid, dark first, then the lit side), thinning out in dots as they
// rise. It leaves the tips of the flames, is over the map where it is (dpPr) and blows along the street to the east, so it never lies over the floor of a house whose roof is open ----
const FXSP=new Map(),FXSC=['#1a1614','#2e2824','#443c36'],FXSD=[0,.25,.5,.75],FXBY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function fxPuff(r,tone,k){const id=r*100+tone*10+k;let c=FXSP.get(id);if(c)return c;c=pvvMk(r*2+1,r*2+1,q=>{q.fillStyle=FXSC[tone];for(let y=-r;y<=r;y++){const w=Math.floor(Math.sqrt(r*r-y*y+r*.6));for(let x=-w;x<=w;x++){if(x<-r||x>r)continue;
   if(k&&FXBY[(y+r&3)*4+(x+r&3)]<FXSD[k]*16)continue;q.fillRect(x+r,y+r,1,1)}}});FXSP.set(id,c);return c}
function fxPixSmoke(G,o,t){const s=cl(+o.sc||1,.25,4),P=2,T=Math.floor(t*12)/12,N=13,c={x:cam.x+W/2,y:cam.y+H/2+PVK},pr=dpPr(c,PVZ),up=+po(o,'up',0)||0,B=[];
 for(let k=0;k<N;k++){const p=(T*.1+k/N+cmR(o,k,78)*.04)%1,h=up+(78+p*220)*s,q=pr(o.x+(cmR(o,k,79)-.5)*20*s+p*p*170*s+Math.sin(T*.6+k*1.3)*8*s*p,o.y+(cmR(o,k,81)-.5)*10*s,h);B.push([p,Math.round(q[0]/P)*P,Math.round(q[1]/P)*P,Math.max(2,Math.round((9+p*40)*s*(.8+.45*cmR(o,k,80))/P)),p<.05?2:p>.9?3:p>.76?2:p>.6?1:0])}
 B.sort((a,b)=>a[0]-b[0]);const sm=G.imageSmoothingEnabled;G.imageSmoothingEnabled=false;
 const put=(x,y,r,tone,k)=>{const I=fxPuff(r,tone,k);G.drawImage(I,x-r*P,y-r*P,I.width*P,I.height*P)};
 for(const[,x,y,r,k]of B)put(x,y,r,0,k);for(const[,x,y,r,k]of B)put(x-Math.round(r*.18)*P,y-Math.round(r*.2)*P,Math.max(1,Math.round(r*.76)),1,k);for(const[,x,y,r,k]of B)if(r>3)put(x-Math.round(r*.34)*P,y-Math.round(r*.38)*P,Math.max(1,Math.round(r*.4)),2,Math.min(3,k+1));
 G.imageSmoothingEnabled=sm}

// ---- Main Street only: the shops use the Market's fixtures (store-pieces.js STN) except where a small town's shop differs. A lunch counter (red panels,
// chrome, a till, napkins and sauces) instead of the butcher's case; pastries and sweets in the glass case; a chair given a colour is a plastic one on steel
// legs (waiting rooms), else the wooden one; the houses' toilets as real pieces (the picture pulled up stays on the other maps); the Hospital's vitals monitor in the clinic ----
function msCounter(v){const K=pvpKit(v,0),R='#c23a30',Rd='#8a2620',CH='#c8ccd4',W=138,
  fr=whTx('sf|lc|f',W,26,(q,w,h)=>{spR(q,R,0,0,w,h);for(let x=3;x<w-4;x+=12){spR(q,pcSh(R,1.18),x,3,6,h-7);spR(q,Rd,x+6,3,1,h-7)}spR(q,CH,0,0,w,1.6);spR(q,CH,0,h-4,w,1.6);spR(q,Rd,0,h-2,w,2)}),
  bk=whTx('sf|lc|b',W,26,(q,w,h)=>{spR(q,'#6a4a32',0,0,w,h);for(let x=2;x<w-6;x+=34){spR(q,'#4a3222',x,3,32,h-6);spR(q,'#8a6444',x+1,4,30,h-9)}}),
  tp=whTx('sf|lc|t',18,W+2,(q,w,h)=>{spR(q,CH,0,0,w,h);spR(q,'#a83028',1.2,1.2,w-2.4,h-2.4);spR(q,'#c8463c',1.2,1.2,5,h-2.4)});
 whBox(K,-67,67,-7,7,0,4,'#2a2a30','#16111c');whBox(K,-69,69,-8,8,4,30,R,Rd,{pt:fr,nt:bk});K.layer();whBox(K,-70,70,-9,9,30,33,'#c8463c',CH,{top:tp});K.layer();
 whBox(K,-46,-32,-5,5,33,38,'#3a3d46','#26282e');whBox(K,-44,-34,0,4,38,39,'#c8ccd2','#8a9098');K.rod([-39,-3,38],[-39,-3,43],1.5,'#5a5e66');whBox(K,-45,-33,-4,-2.4,41,49,'#26282e','#16111c',{pt:whTx('st|till2',10,8,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,'#2a6a8a',1,1,w-2,h-2);spR(q,'#8ad0e8',2,2,5,2)}),nt:whTx('sf|lc|n',10,8,(q,w,h)=>{spR(q,'#26282e',0,0,w,h);spR(q,'#3fd25a',2,2.5,w-4,3)})});
 for(const s of[-8,34]){whBox(K,s-3,s+3,-2,2,33,39,'#e8ecf0','#8a9098');K.cylAt(s+7,0,1.7,33,40,'#d83a2e','#8a2018',8);K.cylAt(s+11,0,1.7,33,40,'#e8b830','#a87a18',8)}
 K.cylAt(58,0,7,33,34.2,'#e8e4dc','#b8b4ac',14);K.cylAt(58,0,5.4,34.2,38.5,'#c87a42','#8a4a2a',14);return K.done(49)}
function msChair(v){const o=v.o||{};if(!o.c)return stChair(v);const K=pvpKit(v,0),C=cmCol(o.c,'#3a6fb5'),Cd=pcSh(C,.7),M='#8a9098';for(const[s,t]of[[-5,-5],[5,-5],[-5,5],[5,5]])K.rod([s,t,0],[s,t,t<0?20:10],1.4,M);
 K.layer();whBox(K,-6.5,6.5,-6,6.5,10,12,C,Cd);whBox(K,-6.5,6.5,-6.6,-5,15,26,pcSh(C,1.12),Cd);return K.done(26)}
if(typeof whToilet=='function'&&typeof stCase=='function')PVVPM['builtin-mainst']=Object.assign({},PVVPM['builtin-mainst'],{toilet:{m:whIn(v=>whToilet(v,-9)),d:11},vitals:Object.assign({},PVVPM['builtin-hospital']&&PVVPM['builtin-hospital'].vitals,{not:undefined}),counter:{m:whIn(msCounter),d:8},chair:{m:whIn(msChair),d:5},
 display:{m:whIn(v=>stCase(v,{key:'pc',seed:5,band:'#b8bec6',pal:['#8a5430','#e8b85a','#d8783a','#f0e4c8','#d8607a','#a86a3a','#f4d890']})),d:7}});
