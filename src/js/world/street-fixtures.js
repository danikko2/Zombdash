//# world/street-fixtures.js — Main Street's second polish pass (Dec 21): a gate sign (an arch over a way in), a freshly filled grave (decal), and fire that
//# burns like Downtown Zombville's in big pixels, on the car it belongs to (maps with collision at the feet)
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
