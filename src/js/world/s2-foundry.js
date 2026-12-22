//# world/s2-foundry.js — The Black Iron Foundry in the 2.5D view: its own models, wall looks, collision bases and lights (Dec 22, 2026)
//# Every machine, stack of steel, furnace, crane and lamp of the map is built from parts here (pvpKit, world/perspective-yard.js), after its flat
//# picture (maps/props/kit-foundry.js: FD, its colours). Only this map uses them: s2Own('foundry', …) at the end of each part, with what is solid at
//# its foot. A model's frame: s to the east, t to the south (the front), h up; its middle stands d north of the prop's place (half its depth).
//# The hall is BIH high, 40 more than other walls: a truck 90 high fits through its roll-up doors, the cranes run over people's heads (80).
const BIM='builtin-foundry',BIH=140;
const BIK={red:'#b8332a',rd:'#7e211b',cr:'#e4dfd2',cs:'#b0aa9c',rust:'#8a4a2a',wood:'#8a6a42',wd:'#5e4527',hot:'#ff8a2a',hy:'#ffd84a',hw:'#fff2b0'};
const biTx=(key,w,h,fn)=>whTx('bi|'+key,w,h,fn);
const biR=(o,i)=>cmH((o&&o.x)||0,(o&&o.y)||0,40+i);   // the piece's own random numbers, the same every time
// yellow and black slanted stripes on a strip
function biHaz(q,x,y,w,h,st=7){spR(q,'#16111c',x,y,w,h);q.save();q.beginPath();q.rect(x,y,w,h);q.clip();q.fillStyle=FD.yl;for(let k=x-h;k<x+w+h;k+=st*2){q.beginPath();q.moveTo(k,y+h);q.lineTo(k+st,y+h);q.lineTo(k+st+h,y);q.lineTo(k+h,y);q.closePath();q.fill()}q.restore()}
// a face of its own: the points (s,t,h) in order, turned n (ds,dt,dh), in a colour
function biFace(K,P,n,col){const l=Math.hypot(...n)||1;K.F.push({P:P.map(p=>K.Fr.W3(p[0],p[1],p[2])),n:K.Fr.V3(n[0]/l,n[1]/l,n[2]/l),col});return K}
// boxes that are only drawn (small parts: not counted for hiding people or for the shadow)
function biBit(K,s0,s1,t0,t1,h0,h1,top,side,tx){K.F.push(...pvvBox(K.Fr,s0,s1,t0,t1,h0,h1,top,side,tx));return K}

// ================= steel stock =================
// an I-beam lying along s, w wide and d high, standing on h: flanges light, the web in their shade, the I itself on both ends
function biBeam(K,s0,s1,t,h,w,d,c){const L=Math.round(s1-s0),sd=biTx('bs|'+L+'|'+d+'|'+c,L,d*2,(q,a,b)=>{spR(q,pcSh(c,.6),0,0,a,b);spR(q,c,0,0,a,4);spR(q,pcSh(c,1.2),0,0,a,1);spR(q,c,0,b-4,a,4);spR(q,'rgba(0,0,0,.35)',0,4,a,2)}),
 en=biTx('be|'+w+'|'+d+'|'+c,w*2,d*2,(q,a,b)=>{spR(q,'#24262c',0,0,a,b);spR(q,pcSh(c,1.12),0,0,a,4);spR(q,pcSh(c,1.12),0,b-4,a,4);spR(q,pcSh(c,1.12),a/2-2,0,4,b)}),
 tp=biTx('bt|'+w+'|'+c,w*2,24,(q,a,b)=>{spR(q,pcSh(c,1.16),0,0,a,b);spR(q,pcSh(c,1.3),0,0,1,b);spR(q,pcSh(c,.95),a-1,0,1,b)});
 whBox(K,s0,s1,t-w/2,t+w/2,h,h+d,pcSh(c,1.16),c,{top:tp,s0:en,s1:en,nt:sd,pt:sd});return K}
// a pipe along s: eight sides, open dark ends
function biPipe(K,s0,s1,t,h,r,c){twExtr(K,twOct(t,h,r),s0,s1,[c,c,pcSh(c,1.12),pcSh(c,1.28),pcSh(c,1.12),c,pcSh(c,.8),pcSh(c,.7)],pcSh(c,.9),'s');const{W3,V3}=K.Fr;for(const[s,k]of[[s0-.15,-1],[s1+.15,1]])K.F.push({P:twOct(t,h,r*.66).map(q=>W3(s,q[0],q[1])),n:V3(k,0,0),col:'#17151b'});return K}
// a square tube along s: its ends open
function biTube(K,s0,s1,t,h,w,c){const en=biTx('te|'+w+'|'+c,w*2,w*2,(q,a,b)=>{spR(q,pcSh(c,1.1),0,0,a,b);spR(q,'#17151b',3,3,a-6,b-6)});whBox(K,s0,s1,t-w/2,t+w/2,h,h+w,pcSh(c,1.18),c,{s0:en,s1:en});return K}
const biTimber=(K,s,t0,t1,w=12,h=6)=>{const e=biTx('tm|'+w+'|'+h,w*2,h*2,(q,a,b)=>{spR(q,BIK.wd,0,0,a,b);spR(q,BIK.wood,1,1,a-2,b-2);for(let k=3;k<a;k+=5)spR(q,pcSh(BIK.wood,.8),k,1,1,b-2)});return whBox(K,s-w/2,s+w/2,t0,t1,0,h,'#9a7a50',BIK.wd,{pt:e,nt:e})};
// ---- a pile of steel on timbers (beams; var: I-beams, pipe, square tube), its loads never quite alike ----
function biBeams(v){const o=v.o||{},vr=o.vr!=null?o.vr:.1,k=Math.min(2,Math.floor(vr*3)),K=pvpKit(v,0),n0=biR(o,1),C=['#7d838c','#747a84','#868c95'],L=74;for(const s of[-56,0,56])biTimber(K,s,-14,14);
 K.layer();
 if(k==0){const col=i=>i%4==1&&n0>.35?'#84705f':C[i%3];for(let r=0,i=0;r<3;r++){const n=r==2?(n0>.6?1:2):3;K.layer();for(let j=0;j<n;j++,i++){const t=(r==2?(n==1?-3:-4.5+j*9):-9+j*9),j0=(biR(o,i+3)-.5)*9;biBeam(K,-L+j0,L+j0,t,6+r*9,7.4,9,col(i))}}}
 else if(k==1){for(let r=0,i=0;r<3;r++){K.layer();for(let j=0;j<3-r;j++,i++){const j0=(biR(o,i+3)-.5)*10;biPipe(K,-L+j0,L+j0,-9+r*4.7+j*9.4,10.6+r*8.2,4.7,i%3==1?'#8a7c70':'#7a7f88')}}}
 else{for(let r=0,i=0;r<3;r++){K.layer();const n=r==2?2:3;for(let j=0;j<n;j++,i++){const j0=(biR(o,i+3)-.5)*8;biTube(K,-L+j0,L+j0,-9+j*9+(r==2?3:0),6+r*8.6,8,i%4==2?'#7d6a5a':['#6e737b','#777d86'][i%2])}}}
 // two steel bands round the lot, a tag wired on
 K.layer();const top=k==1?34:33.4;for(const s of[-34,34]){biBit(K,s-1,s+1,-13.6,13.8,k==0?24.2:k==1?18:23.4,(k==0?24.7:k==1?18.5:23.9),'#c8901a','#8a6010');K.rod([s,14,6],[s,14,k==1?14:23],1.6,'#b8801a')}biBit(K,-52,-46,14,14.6,16,22,'#e4dfd2','#e4dfd2');return K.done(top)}
// ---- steel plates stacked on two timbers, slid a little over each other; the top one has a corner cut out and chalk on it ----
function biPlates(v){const o=v.o||{},K=pvpKit(v,0),A=['#6a6e76','#777c85','#70757e'];for(const s of[-24,24])biTimber(K,s,-14,14,10,5);
 for(let i=0;i<6;i++){K.layer();const ds=(biR(o,i)-.5)*6,dt=(biR(o,i+9)-.5)*3,h=5+i*2.7,rs=i==2||i==4,c=rs?'#7d6656':A[i%3],T=i==5?biTx('pl|t',28,76,(q,w,h_)=>{spR(q,'#8a909a',0,0,w,h_);spR(q,'#9aa1ab',0,0,w,2);for(let k=0;k<26;k++)spR(q,k%3?'rgba(60,64,72,.25)':'rgba(138,74,42,.45)',(k*17)%w,(k*31)%h_,2+k%3,1+k%2);spR(q,'#e8e6da',7,16,1,14);spR(q,'#e8e6da',7,16,8,1);spR(q,'#e8e6da',18,40,1,10);spR(q,'#e8e6da',14,44,9,1)}):null;
  whBox(K,-37+ds,37+ds,-13+dt,13+dt,h,h+2.4,pcSh(c,1.15),pcSh(c,.86),{top:T})}
 return K.done(22)}
// ---- a coil of sheet steel standing on its edge in a timber cradle, its turns showing on the round face, two bands round it ----
function biCoilAt(K,s,t0,t1,R,h,n=22){const{W3,V3}=K.Fr,P=(a,t,r)=>W3(s+Math.cos(a)*r,t,h+Math.sin(a)*r),c='#8a9098';
 const f=biTx('co|f|'+R,R*2,R*2,(q,w)=>{const m=w/2;q.fillStyle='#737983';q.fillRect(0,0,w,w);for(let r=m-1;r>m*.36;r-=2.1){q.strokeStyle=(r|0)%3?'#979da6':'#5c626b';q.lineWidth=1;q.beginPath();q.arc(m,m,r,0,7);q.stroke()}q.fillStyle='#16141a';q.beginPath();q.arc(m,m,m*.36,0,7);q.fill();q.fillStyle='#34373e';q.beginPath();q.arc(m,m-1.4,m*.3,3.4,6);q.fill();q.strokeStyle='#c4cad2';q.lineWidth=1.6;q.beginPath();q.arc(m,m,m*.86,3.5,4.7);q.stroke()});
 for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,m=(a+b)/2,z=Math.sin(m);K.F.push({P:[P(a,t0,R),P(b,t0,R),P(b,t1,R),P(a,t1,R)],n:V3(Math.cos(m),0,z),col:pcSh(c,.78+.34*Math.max(0,z)+(i%2?.03:0))})}
 for(const[t,sg]of[[t0,-1],[t1,1]]){const Q=[];for(let i=0;i<n;i++)Q.push(P(i/n*Math.PI*2,t,R));K.F.push({P:Q,n:V3(0,sg,0),col:'#7d838c',tex:f,O:W3(s-R,t,h+R),Ua:V3(1,0,0),Va:[0,0,-1]})}
 K.S.push({P:[[s-R,t0],[s+R,t0],[s+R,t1],[s-R,t1]].map(p=>W3(p[0],p[1],h+R*.7)),lo:0});K.hide([[s-R*.9,t0],[s+R*.9,t0],[s+R*.9,t1],[s-R*.9,t1]].map(p=>W3(p[0],p[1],0)),Math.max(0,h-R),h+R,[t0,t1].flatMap(t=>[0,.8,1.57,2.35,3.14,3.93,4.71,5.5].map(a=>P(a,t,R))));return K}
function biBand(K,s,t,R,h,w,col){const{W3,V3}=K.Fr,n=18;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,m=(a+b)/2,P=(x,y)=>W3(s+Math.cos(x)*(R+.4),y,h+Math.sin(x)*(R+.4));K.F.push({P:[P(a,t-w/2),P(b,t-w/2),P(b,t+w/2),P(a,t+w/2)],n:V3(Math.cos(m),0,Math.sin(m)),col})}return K}
function biCoil(v){const K=pvpKit(v,0),R=25,h=R+4;for(const s of[-14,14]){twExtr(K,[[s-8,0],[s+8,0],[s+(s<0?-8:8),12],[s+(s<0?-3:3),12]],-15,15,['#7a5c38','#6a4e2e','#94744a','#7a5c38'],BIK.wood,'t')}
 K.layer();biCoilAt(K,0,-15,15,R,h);K.layer();for(const t of[-8,8])biBand(K,0,t,R,h,2.2,'#c8901a');return K.done(h+R)}
s2Own('foundry',{beams:[biBeams,14,{b:[-76,-28,76,0]}],plates:[biPlates,14,{b:[-39,-28,39,0]}],coil:[biCoil,15,{b:[-24,-30,24,0]}]});
