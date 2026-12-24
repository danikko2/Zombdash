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
// an outline pushed out: along s (its corners [t, h]; twExtr) or along t (its corners [s, h]: twExtr's faces look inward there)
function biX(K,poly,a0,a1,col,cap,ax){if(ax!='t')return twExtr(K,poly,a0,a1,col,cap,'s');const{W3,V3}=K.Fr,n=poly.length,C=i=>Array.isArray(col)?col[i%col.length]:col;let A=0;for(let i=0;i<n;i++){const p=poly[i],q=poly[(i+1)%n];A+=p[0]*q[1]-q[0]*p[1]}const sg=A>0?1:-1;
 for(let i=0;i<n;i++){const p=poly[i],q=poly[(i+1)%n],ds=q[0]-p[0],dh=q[1]-p[1],l=Math.hypot(ds,dh)||1;K.F.push({P:[W3(p[0],a0,p[1]),W3(p[0],a1,p[1]),W3(q[0],a1,q[1]),W3(q[0],a0,q[1])],n:V3(sg*dh/l,0,-sg*ds/l),col:C(i)})}
 for(const[a,d]of[[a0,-1],[a1,1]])K.F.push({P:poly.map(q=>W3(q[0],a,q[1])),n:V3(0,d,0),col:cap||C(0)});
 const H=poly.map(q=>q[1]),U=poly.map(q=>q[0]),h1=Math.max(...H),u0=Math.min(...U),u1=Math.max(...U),G=[[u0,a0],[u1,a0],[u1,a1],[u0,a1]];K.S.push({P:G.map(q=>W3(q[0],q[1],h1)),lo:Math.min(...H)});K.hide(G.map(q=>W3(q[0],q[1],0)),Math.min(...H),h1,[a0,a1].flatMap(a=>poly.map(q=>W3(q[0],a,q[1]))));return K}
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
 // two steel bands round the lot (over the pyramid of pipes: up one side and down the other), a tag wired on
 K.layer();const Y='#c8901a';for(const s of[-34,34]){if(k==1){const P=[[-14.6,11],[-3.4,32.4],[4,32.4],[14.8,11],[14.8,5]];for(let i=0;i<4;i++)K.F.push(...pvvRod(K.Fr.W3(s,...P[i]),K.Fr.W3(s,...P[i+1]),1.8,Y,.9))}
  else{const t=k==0?24.2:23.4;biBit(K,s-1,s+1,-13.8,14,t,t+.6,Y,'#8a6010');biBit(K,s-1,s+1,13.6,14.4,5,t,Y,'#a8740f')}}biBit(K,-52,-46,14.4,15,14,20,'#e4dfd2','#e4dfd2');return K.done(k==1?34:33.4)}
// ---- steel plates stacked on two timbers, slid a little over each other; the top one has a corner cut out and chalk on it ----
function biPlates(v){const o=v.o||{},K=pvpKit(v,0),A=['#6a6e76','#777c85','#70757e'];for(const s of[-24,24])biTimber(K,s,-14,14,10,5);
 for(let i=0;i<6;i++){K.layer();const ds=(biR(o,i)-.5)*6,dt=(biR(o,i+9)-.5)*3,h=5+i*2.7,rs=i==2||i==4,c=rs?'#7d6656':A[i%3],T=i==5?biTx('pl|t',28,76,(q,w,h_)=>{spR(q,'#8a909a',0,0,w,h_);spR(q,'#9aa1ab',0,0,w,2);for(let k=0;k<26;k++)spR(q,k%3?'rgba(60,64,72,.25)':'rgba(138,74,42,.45)',(k*17)%w,(k*31)%h_,2+k%3,1+k%2);spR(q,'#e8e6da',7,16,1,14);spR(q,'#e8e6da',7,16,8,1);spR(q,'#e8e6da',18,40,1,10);spR(q,'#e8e6da',14,44,9,1)}):null;
  whBox(K,-37+ds,37+ds,-13+dt,13+dt,h,h+2.4,pcSh(c,1.15),pcSh(c,.86),{top:T})}
 return K.done(22)}
// ---- a coil of sheet steel standing on its edge in a timber cradle, its turns showing on the round face, two bands round it ----
function biCoilAt(K,s,t0,t1,R,h,n=22){const{W3,V3}=K.Fr,P=(a,t,r)=>W3(s+Math.cos(a)*r,t,h+Math.sin(a)*r),c='#8a9098';
 const f=biTx('co|f|'+R,R*2,R*2,(q,w)=>{const m=w/2;q.fillStyle='#737983';q.fillRect(0,0,w,w);for(let r=m-1;r>m*.36;r-=2.1){q.strokeStyle=(r|0)%3?'#979da6':'#5c626b';q.lineWidth=1;q.beginPath();q.arc(m,m,r,0,7);q.stroke()}q.fillStyle='#16141a';q.beginPath();q.arc(m,m,m*.36,0,7);q.fill();q.fillStyle='#34373e';q.beginPath();q.arc(m,m-1.4,m*.3,3.4,6);q.fill();q.strokeStyle='#c4cad2';q.lineWidth=1.6;q.beginPath();q.arc(m,m,m*.86,3.5,4.7);q.stroke()});
 for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,m=(a+b)/2,z=Math.sin(m);K.F.push({P:[P(a,t0,R),P(b,t0,R),P(b,t1,R),P(a,t1,R)],n:V3(Math.cos(m),0,z),col:pcSh(c,.72+.34*Math.max(0,z)+(m>1.7&&m<2.2?.2:0))})}
 for(const[t,sg]of[[t0,-1],[t1,1]]){const Q=[];for(let i=0;i<n;i++)Q.push(P(i/n*Math.PI*2,t,R));K.F.push({P:Q,n:V3(0,sg,0),col:'#7d838c',tex:f,O:W3(s-R,t,h+R),Ua:V3(1,0,0),Va:[0,0,-1]})}
 K.S.push({P:[[s-R,t0],[s+R,t0],[s+R,t1],[s-R,t1]].map(p=>W3(p[0],p[1],h+R*.7)),lo:0});K.hide([[s-R*.9,t0],[s+R*.9,t0],[s+R*.9,t1],[s-R*.9,t1]].map(p=>W3(p[0],p[1],0)),Math.max(0,h-R),h+R,[t0,t1].flatMap(t=>[0,.8,1.57,2.35,3.14,3.93,4.71,5.5].map(a=>P(a,t,R))));return K}
// steel straps through a coil's eye: along its outside from the back to the front, then down its face to the hole (at these angles)
function biStraps(K,s,t0,t1,R,h,A,col='#c8901a'){const{W3,V3}=K.Fr;for(const a of A){const c=Math.cos(a),z=Math.sin(a),w=1.5,P=(r,t,k)=>W3(s+c*r-z*k,t,h+z*r+c*k);K.F.push({P:[P(R+.5,t0,-w),P(R+.5,t0,w),P(R+.5,t1+.4,w),P(R+.5,t1+.4,-w)],n:V3(c,0,z),col});K.F.push({P:[P(R+.5,t1+.4,-w),P(R+.5,t1+.4,w),P(R*.36,t1+.4,w),P(R*.36,t1+.4,-w)],n:V3(0,1,0),col:pcSh(col,.86)})}return K}
function biCoil(v){const K=pvpKit(v,0),R=25,h=R+4;for(const s of[-14,14])biX(K,s<0?[[s-8,0],[s+8,0],[s-1,13],[s-8,13]]:[[s-8,0],[s+8,0],[s+8,13],[s+1,13]],-15,15,s<0?['#5e4527','#a8865a','#94744a','#6a4e2e']:['#5e4527','#6a4e2e','#94744a','#a8865a'],BIK.wood,'t');
 K.layer();biCoilAt(K,0,-15,15,R,h);K.layer();biStraps(K,0,-15,15,R,h,[.5,1.57,2.64]);return K.done(h+R)}
s2Own('foundry',{beams:[biBeams,14,{b:[-76,-28,76,0]}],plates:[biPlates,14,{b:[-39,-28,39,0]}],coil:[biCoil,15,{b:[-24,-30,24,0]}]});

// ================= the welding bays =================
// ---- a heavy welding table: a slotted plate top on square legs, a shelf below, clamps, and the part on it (var: a frame of beams, a box of plate, a pipe) ----
function biWeldtable(v){const o=v.o||{},K=pvpKit(v,0),p=Math.min(2,Math.floor((o.vr||0)*3)),G='#5e636c',Gd='#3f434b',H=33;
 const top=biTx('wt|t',32,98,(q,w,h)=>{spR(q,'#747a84',0,0,w,h);spR(q,'#8b919b',0,0,w,1.5);spR(q,'#8b919b',0,0,1.5,h);for(let y=8;y<h-6;y+=10)for(let x=5;x<w-3;x+=7){spR(q,'#2a2c32',x,y,3,3)}for(let i=0;i<16;i++)spR(q,i%2?'rgba(40,30,26,.35)':'rgba(200,205,212,.35)',(i*13)%w,(i*29)%h,3+i%4,1)}),
  sd=biTx('wt|s',98,5,(q,w,h)=>{spR(q,G,0,0,w,h);spR(q,'#878d97',0,0,w,1);spR(q,'#30333a',0,h-1,w,1)});
 for(const s of[-43,43])for(const t of[-12,12])K.box(s-3,s+3,t-3,t+3,0,H-5,G,Gd);K.box(-44,44,-13,13,8,10,'#50545c',Gd);
 biBit(K,-30,-12,-6,8,10,16,'#8a3028','#5e1f1a');biBit(K,8,34,-7,2,10,14,'#7b6a4a','#55482f');   // a tool case and offcuts on the shelf
 K.layer();whBox(K,-49,49,-16,16,H-5,H,'#747a84',Gd,{top,pt:sd,nt:sd});K.layer();
 if(p==0){biBeam(K,-32,26,-1,H,7,7,'#8a9098');K.layer();biBeam(K,-25,-17,-1,H+7,8,8,'#7d838c');biBeam(K,12,20,-1,H+7,8,8,'#7d838c');biBit(K,-17,-15.5,-5,3,H+7,H+8,'#ff7a2a','#ff9a3a')}
 else if(p==1){for(const t of[-9,6])K.box(-29,11,t,t+2,H,H+14,'#9aa0a8','#727882');K.box(-29,-27,-7,6,H,H+14,'#9aa0a8','#6a707a').box(9,11,-7,6,H,H+14,'#9aa0a8','#6a707a');biBit(K,-29,11,7.6,8.4,H+6.4,H+7.4,'#3a3d46','#3a3d46')}
 else{biPipe(K,-34,26,-1,H+5,4.6,'#7a7f88');K.layer();K.cylAt(-6,-1,4,H+8,H+18,'#2a2c32','#7a7f88',10);biBit(K,-11,-1,3.4,4.4,H+5,H+7,'#ff7a2a','#ff9a3a')}
 // the clamps, red, and the welding lead running off the back
 K.layer();for(const s of[-40,33]){K.rod([s,9,H],[s,9,H+13],2.4,'#3a3d46').rod([s,9,H+12],[s+(s<0?9:-9),4,H+12],2.6,BIK.red).rod([s+(s<0?9:-9),4,H+12],[s+(s<0?9:-9),4,H+(p==1?14:7)],1.8,'#a8aeb6')}
 K.rod([30,-4,H+1],[41,-9,H+1.4],1.8,'#1e1c22').rod([41,-9,H+1.4],[46,-16,H+1.2],1.8,'#1e1c22').rod([46,-16,H+1.2],[45,-17,10],1.8,'#1e1c22').rod([24,-1,H+2],[30,-4,H+1],2.6,'#c86a1a');
 return K.done(H+16)}
// ---- a welding machine on its trolley: the panel with its display and knob to the front, louvres on its sides, the leads coiled on top ----
function biWelder(v){const K=pvpKit(v,0),B='#2f62b8',Bl='#4a80d8',Bd='#1e4180',W=13,D=11,
 fr=biTx('we|f',26,26,(q,w,h)=>{spR(q,B,0,0,w,h);spR(q,Bl,0,0,w,3);spR(q,'#101420',3,5,12,7);spR(q,'#3aff6a',5,7,2,3);spR(q,'#3aff6a',8,7,2,3);spR(q,'#e8e4d8',18,5,5,5);spR(q,'#16111c',20,5,1,3);spR(q,'#16111c',3,15,w-6,1);for(const x of[5,12,19]){spR(q,'#16111c',x-1,18,5,5);spR(q,x==5?'#c8322a':'#c8ccd4',x,19,3,3)}}),
 sd=biTx('we|s',22,26,(q,w,h)=>{spR(q,B,0,0,w,h);spR(q,Bl,0,0,w,3);for(let y=7;y<h-5;y+=3)spR(q,'#142c5a',4,y,w-8,1.4);spR(q,Bd,0,h-3,w,3)});
 for(const s of[-10,10])for(const[t,r]of[[-9,4.6],[9,3.4]])whWheel(K,s,t-1.6,t+1.6,r,r,t>0?1:-1,'#26262c','#8a8f98',10);
 K.layer().box(-W-1,W+1,-D-1,D+2,5.5,8,'#3a3d46','#26282e').layer();whBox(K,-W,W,-D,D,8,34,Bl,Bd,{pt:fr,nt:sd,s0:sd,s1:sd});
 K.layer();K.rod([-11,-D,34],[-11,-D-3,42],1.8,'#3a3d46').rod([11,-D,34],[11,-D-3,42],1.8,'#3a3d46').rod([-12,-D-3,42],[12,-D-3,42],2.2,'#26282e');
 for(let i=0;i<3;i++){const c=pvpKit({x:v.x,y:v.y,a:v.a},0);c.ring(5.4-i*.5,8.4-i*.4,34+i*2,36+i*2,i%2?'#34343c':'#26242a','#1a181e',0,Math.PI*2,12);K.F.push(...c.F)}
 K.rod([6,4,37],[13,10,36],2,'#c0392b').rod([13,10,36],[15,12,18],2,'#c0392b');return K.done(42)}
// ---- a rack of welding gas: four bottles chained in a frame, their shoulders and valves ----
function biGas(v){const K=pvpKit(v,0),D=8,FR='#5a5e66',FB='#34373e',C=['#2f8a4a','#8a2430','#7d838c','#2f8a4a'];
 K.box(-29,29,-D,D,0,4,'#6a6e76',FB);for(const s of[-28,28])K.box(s-1.6,s+1.6,-D+.5,-D+3.5,4,60,FR,FB);K.box(-29,29,-D+.5,-D+3,56,59,FR,FB).box(-29,29,-D+.5,-D+3,28,31,FR,FB);K.layer();
 C.forEach((c,i)=>{const s=-20.2+i*13.4,p=K.Fr.W3(s,1,0),Q=pvpKit({x:p[0],y:p[1],a:v.a},0);Q.cyl(5.9,4,48,c,c,12);twCone(Q,0,0,5.9,48,2.6,54,10,[pcSh(c,1.18),pcSh(c,1.05),c]);Q.cyl(2,54,57,'#c8a040','#8a6a1c',7);K.F.push(...Q.F);K.S.push(...Q.S);
  // the label band round its front
  const q=pvpKit({x:p[0],y:p[1],a:v.a},0);q.ring(5.9,6.2,34,41,'#e8e4d8','#e8e4d8',Math.PI*.18,Math.PI*.82,4);K.F.push(...q.F);K.hide([[s-5,-5],[s+5,-5],[s+5,6],[s-5,6]].map(a=>K.Fr.W3(a[0],a[1],0)),4,56)});
 K.layer();K.rod([-19,-1,58],[-19,2,59],3,'#c8ccd4').rod([-6,-1,58],[-6,2,59],3,'#c8ccd4');
 // the chain across the front, sagging between its hooks
 const P=[[-28,7.4,30],[-14,8,26.5],[0,8,29],[14,8,26.5],[28,7.4,30]];for(let i=0;i<4;i++)K.rod(P[i],P[i+1],1.5,i%2?'#d8d8d0':'#a8a8a2');for(const s of[-28,28])K.box(s-1.4,s+1.4,D-3,D,4,32,FR,FB);return K.done(60)}
s2Own('foundry',{weldtable:[biWeldtable,16,{b:[-49,-32,49,0]}],welder:[biWelder,12,{b:[-14,-24,14,0]}],gascyl:[biGas,8,{b:[-30,-16,30,0]}]});

// ================= machines =================
// a round part lying along s (a chuck, a motor, a roller) or along t: n sides, its ends capped
function biRound(K,ax,c,h,r,a0,a1,col,cap,n=12){const P=[];for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI*2;P.push([c+Math.cos(a)*r,h+Math.sin(a)*r])}return biX(K,P,a0,a1,col,cap||(Array.isArray(col)?col[0]:col),ax)}
// a tapered box: its foot and its top each [s0,s1,t0,t1]
function biTaper(K,A,B,h0,h1,top,side,o){o=o||{};const q=(R,i,h)=>[[R[0],R[2],h],[R[1],R[2],h],[R[1],R[3],h],[R[0],R[3],h]][i],dh=h1-h0;
 for(const[i,j,ds,dt,k]of[[0,1,0,-1,A[2]-B[2]],[1,2,1,0,B[1]-A[1]],[2,3,0,1,B[3]-A[3]],[3,0,-1,0,A[0]-B[0]]])biFace(K,[q(A,i,h0),q(A,j,h0),q(B,j,h1),q(B,i,h1)],[ds*dh,dt*dh,-k],Array.isArray(side)?side[i]:side);
 if(top)biFace(K,[0,1,2,3].map(i=>q(B,i,h1)),[0,0,1],top);const G=R=>[[R[0],R[2]],[R[1],R[2]],[R[1],R[3]],[R[0],R[3]]].map(p=>K.Fr.W3(p[0],p[1],0)),M=[Math.min(A[0],B[0]),Math.max(A[1],B[1]),Math.min(A[2],B[2]),Math.max(A[3],B[3])];
 K.S.push({P:[0,1,2,3].map(i=>K.Fr.W3(...q(B,i,h1))),lo:h0});if(!o.nh)K.hide(G(M),h0,h1,[0,1,2,3].flatMap(i=>[K.Fr.W3(...q(A,i,h0)),K.Fr.W3(...q(B,i,h1))]));return K}
// ---- a cantilever rack of steel stock: three yellow columns on feet, arms on four levels, beams at the bottom, then pipe, tube and light bar ----
function biSteelrack(v){const o=v.o||{},K=pvpKit(v,0),Y='#c8901a',Yd='#8f6512',S3=[-66,0,66],tg=biTx('sr|c',8,104,(q,w,h)=>{spR(q,Y,0,0,w,h);spR(q,'#e8b02a',0,0,2,h);for(let y=5;y<h;y+=8)spR(q,'#3a2a0a',w/2-1,y,2,3)});
 for(const s of S3)K.box(s-5,s+5,-14,13,0,6,Y,Yd);K.layer();for(const s of S3)whBox(K,s-4,s+4,-14,-7,6,104,'#e8b02a',Yd,{pt:tg,nt:tg});
 for(const[a,b]of[[-66,0],[0,66]])K.rod([a,-10.5,14],[b,-10.5,92],1.6,Yd).rod([a,-10.5,92],[b,-10.5,14],1.6,Yd);K.rod([-66,-10.5,98],[66,-10.5,98],3,Yd);
 const arm=h=>{for(const s of S3){K.box(s-2.6,s+2.6,-7,12,h,h+4,'#e8b02a',Yd);K.box(s-2.6,s+2.6,11,13,h+4,h+8,'#e8b02a',Yd)}},C=['#7d838c','#747a84','#868c95'];
 K.layer();for(let i=0;i<2;i++)biBeam(K,-80+biR(o,i)*5,78+biR(o,i+4)*4,-2+i*10,6,8.4,10,C[i]);K.layer();arm(28);K.layer();for(let i=0;i<3;i++)biPipe(K,-79+biR(o,i+2)*7,74+biR(o,i+6)*8,-4+i*6,35,2.9,i==1?'#8a7568':'#7a7f88');
 K.layer();arm(54);K.layer();for(let i=0;i<3;i++)biTube(K,-76+biR(o,i+8)*8,70+biR(o,i+11)*9,-4+i*6,58,5,['#6e737b','#7d6a5a','#777d86'][i]);
 K.layer();arm(80);K.layer();biBeam(K,-81,80,-1,84,9,9,C[2]);biBeam(K,-70,62,8,84,6,6,'#84705f');return K.done(104)}
// ---- a CNC plasma table: the slatted bed with a sheet half cut to parts, the gantry on its rails with the torch, the operator's desk at its end ----
function biPlasma(v){const K=pvpKit(v,0),G='#454a53',Gd='#2c2f36',L0=-78,L1=60,D=26,
 bed=biTx('pt|bed',D*2,L1-L0,(q,w,h)=>{spR(q,'#1b1c21',0,0,w,h);for(let y=2;y<h;y+=5){spR(q,'#565c66',0,y,w,1.6);spR(q,'#83898f',0,y,w,.6)}spR(q,'#5b616b',0,0,2,h);spR(q,'#5b616b',w-2,0,2,h)}),
 sht=biTx('pt|sht',40,104,(q,w,h)=>{spR(q,'#959ca6',0,0,w,h);for(let i=0;i<30;i++)spR(q,i%2?'rgba(70,74,84,.25)':'rgba(255,255,255,.2)',(i*11)%w,(i*23)%h,4,1);const cut=(x,y,a,b)=>{spR(q,'#1b1c21',x,y,a,b);for(let k=y+1;k<y+b;k+=5)spR(q,'#565c66',x,k,a,1.4);spR(q,'#c86a2a',x,y,a,.8)};cut(6,8,12,17);cut(22,8,12,17);cut(6,31,28,9);cut(6,46,10,22);cut(20,46,14,8);q.fillStyle='#1b1c21';q.beginPath();q.arc(28,63,6,0,7);q.fill();q.strokeStyle='#ffb060';q.lineWidth=1.2;q.beginPath();q.moveTo(7,76);q.lineTo(33,76);q.lineTo(33,90);q.stroke()}),
 sd=biTx('pt|sd',L1-L0,24,(q,w,h)=>{spR(q,G,0,0,w,h);spR(q,'#6a7079',0,0,w,2);for(let x=6;x<w;x+=11)spR(q,Gd,x,4,2,h-7);spR(q,'#1c1d22',0,h-3,w,3);spR(q,'#e8b02a',w-30,7,20,8);spPix(q,'PLASMA',w-20,8,'#16111c',1,'c')}),en=biTx('pt|en',D*2,24,(q,w,h)=>{spR(q,G,0,0,w,h);spR(q,'#6a7079',0,0,w,2);spR(q,Gd,6,6,w-12,h-12)}),
 scr=biTx('pt|scr',22,16,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,'#1c4a78',1,1,w-2,h-2);spR(q,'#3aa8ff',2,2,w-4,3);q.strokeStyle='#bfe4ff';q.lineWidth=.8;q.strokeRect(4,7,6,6);q.strokeRect(12,7,6,3);spR(q,'#3aff6a',12,12,3,2);spR(q,'#ff4a3a',16,12,2,2)});
 whBox(K,L0,L1,-D,D,0,24,'#5b616b',Gd,{top:bed,pt:sd,nt:sd,s0:en,s1:en});K.layer();whBox(K,-68,36,-20,20,24.4,26,'#959ca6','#5b616b',{top:sht});K.layer();
 for(const t of[-D-2,D-1])K.box(L0,L1,t,t+3,22,28,'#a8aeb6','#5b616b');K.layer();
 // the gantry: a carriage on each rail, the beam across, the torch on its slide
 for(const t of[-D-5,D-1])K.box(2,24,t,t+6,20,46,'#3a3d46','#26282e');K.layer();const bm=biTx('pt|bm',66,12,(q,w,h)=>{spR(q,'#c8901a',0,0,w,h);spR(q,'#f0c040',0,0,w,2);for(let x=4;x<w;x+=9)spR(q,'#8f6512',x,4,4,h-7)});
 whBox(K,7,19,-D-5,D+5,42,55,'#e8b02a','#a8740f',{s0:bm,s1:bm});K.layer();K.box(17,26,0,13,34,58,'#33363e','#1e2026').rod([21.5,6.5,35],[21.5,6.5,29],3,'#c8ccd0').box(18.5,24.5,3,10,58,61,'#e8b02a','#a8740f');biBit(K,20,23,5.2,7.8,26.4,28.4,'#cfeaff','#9ad0ff');
 K.rod([21,-6,58],[21,-22,60],2.4,'#1c1b20').rod([21,-22,60],[14,-31,40],2.4,'#1c1b20');
 // the desk: a pedestal, the keyboard shelf, the screen
 K.layer().box(66,84,-12,8,0,36,'#5a5f69','#33363e').layer().box(64,86,-13,14,36,38.5,'#7a8089','#3a3d46').layer();biBit(K,67,83,3,11,38.5,39.6,'#26282e','#16171b');K.box(72,78,-8,-5,38.5,44,'#3a3d46','#26282e');whBox(K,63.5,86.5,-8,-4,43,61,'#2c2f36','#1c1d22',{pt:scr});K.cylAt(83,-10,1.6,61,70,'#3aff6a','#2a8a44',6);return K.done(70)}
// ---- a press brake: two C-shaped side frames, the bed with its die, the ram above on two cylinders, a sheet bent to a V between them ----
function biPress(v){const K=pvpKit(v,0),B='#3f649c',Bl='#5f84bd',Bd='#263f66',S_='#9aa0a8',C=[[-20,0],[18,0],[18,34],[3,38],[3,60],[18,64],[18,100],[-20,100]];
 const bf=biTx('pb|bed',116,36,(q,w,h)=>{spR(q,B,0,0,w,h);spR(q,Bl,0,0,w,2);spR(q,Bd,0,5,w,1.4);biHaz(q,0,h-9,w,9,6);for(let x=8;x<w;x+=20)spR(q,Bd,x,12,2,2)}),rf=biTx('pb|ram',116,30,(q,w,h)=>{spR(q,B,0,0,w,h);spR(q,Bl,0,0,w,3);spR(q,Bd,0,h-3,w,3);spR(q,'#e4dfd2',w/2-19,9,38,11);spPix(q,'IRON 200T',w/2,12,'#263f66',1,'c')});
 K.box(-60,60,-18,-14,0,96,B,Bd);K.layer();for(const s of[-72,58])twExtr(K,C,s,s+14,[Bd,B,Bl,B,Bd,Bd,Bl,Bd],B,'s');K.layer();
 whBox(K,-58,58,2,14,0,36,Bl,Bd,{pt:bf});K.box(-60,60,5,11,36,40,S_,'#5e636c').layer();
 // the sheet, bent along the die
 {const P=[[-52,34,53],[52,34,53],[52,8,41],[-52,8,41]],Q=[[-52,8,41],[52,8,41],[52,-13,51],[-52,-13,51]];biFace(K,P.slice().reverse(),[0,-.42,.9],'#b4bac2');biFace(K,Q.slice().reverse(),[0,.43,.9],'#9aa0a8');biFace(K,[[-52,34,51.6],[52,34,51.6],[52,34,53],[-52,34,53]],[0,1,0],'#6e737b');K.S.push({P:[[-52,-13,45],[52,-13,45],[52,34,45],[-52,34,45]].map(p=>K.Fr.W3(...p)),lo:41})}
 K.layer().box(-60,60,6.6,9.4,43,64,'#c4cad2','#7b818a').layer();whBox(K,-58,58,1,15,64,94,Bl,Bd,{pt:rf});K.layer();
 for(const s of[-38,38]){K.cylAt(s,8,7.4,94,108,'#c8ccd0','#8a9098',12).cylAt(s,8,4.2,108,112,'#5e636c','#3a3d46',10)}for(const s of[-65,65])K.box(s-7,s+7,-18,16,100,103,Bl,Bd);K.rod([-38,2,104],[38,2,104],2.4,'#26282e');
 // the operator's pendant on its arm at the right
 K.rod([65,16,97],[65,27,97],2.6,'#3a3d46').rod([65,27,97],[65,27,74],2.6,'#3a3d46').layer();whBox(K,57,73,24,30,54,75,'#33363e','#1c1d22',{pt:biTx('pb|pd',16,21,(q,w,h)=>{spR(q,'#26282e',0,0,w,h);spR(q,'#3aa8ff',2,2,12,8);spR(q,'#1c4a78',2,7,12,3);spR(q,'#3aff6a',3,13,3,3);spR(q,'#e8b02a',7,13,3,3);spR(q,'#ff4a3a',11,13,3,5)})});return K.done(112)}
// ---- a horizontal bandsaw: the yellow cabinet, the tray, a bar held in the vise, the saw's bow lowered onto it ----
function biBandsaw(v){const K=pvpKit(v,0),Y='#c8901a',Yl='#e8b02a',Yd='#8f6512',fr=biTx('bw|f',64,28,(q,w,h)=>{spR(q,Y,0,0,w,h);spR(q,Yl,0,0,w,2);spR(q,Yd,30,3,1,h-6);spR(q,'#26282e',6,7,18,11);for(let y=9;y<17;y+=2.6)spR(q,'#4a4e56',7,y,16,1);spR(q,'#16111c',52,8,6,8);spR(q,'#3aff6a',53,9,2,2);spR(q,'#ff4a3a',53,13,2,2);spR(q,Yd,0,h-3,w,3)});
 whBox(K,-32,32,-11,11,0,28,Yl,Yd,{pt:fr});K.layer().box(-40,40,-14,14,28,31,'#4a4e56','#2c2f36').layer();biPipe(K,-46,46,1,36,4.4,'#a8aeb6');K.box(-3,9,-13,-5,31,42,'#5a5e66','#3a3d46').box(-3,9,7,13,31,42,'#6a6f79','#3a3d46').rod([3,13,36],[3,18,36],1.8,'#c8ccd0');K.layer();
 // the blade between the wheel cases, then the bow over them
 K.box(-26,26,.4,1.6,40,45,'#dfe3e8','#aab0b8');K.slab([[-37,47],[-29,66],[29,66],[37,47],[31,42],[18,48],[-18,48],[-31,42]],-6,5,Yl,Y);for(const s of[-25,25]){biRound(K,'t',s,54,11.4,5,8,[Y,Yl,Yl,Yl,Y,Yd],Y,14);const{W3,V3}=K.Fr,P=[];for(let i=0;i<8;i++){const a=i/8*6.283;P.push(W3(s+Math.cos(a)*3,8.1,54+Math.sin(a)*3))}K.F.push({P,n:V3(0,1,0),col:'#26282e'})}
 K.rod([37,0,56],[46,3,60],2.2,'#26282e').rod([-10,-6,64],[-14,-15,50],3,'#8a9098');return K.done(67)}
s2Own('foundry',{steelrack:[biSteelrack,13,{b:[-82,-27,82,0]}],plasmatbl:[biPlasma,31,{b:[-79,-62,87,0]}],pressbrake:[biPress,34,{b:[-75,-54,75,0]}],bandsaw:[biBandsaw,16,{b:[-42,-30,42,0]}]});
// ---- a metal lathe: two pedestals, the bed with its bright ways, the headstock and chuck, a bar being turned, the carriage with its handwheel, the tailstock ----
function biLathe(v){const K=pvpKit(v,0),G='#45715a',Gl='#5f9075',Gd='#2c4a3b',S_='#a8aeb6',disc=(s,t,h,r,col,n=10)=>{const{W3,V3}=K.Fr,P=[];for(let i=0;i<n;i++){const a=i/n*6.283;P.push(W3(s+Math.cos(a)*r,t,h+Math.sin(a)*r))}K.F.push({P,n:V3(0,1,0),col})};
 const hd=biTx('la|hd',34,28,(q,w,h)=>{spR(q,G,0,0,w,h);spR(q,Gl,0,0,w,3);for(const[x,y]of[[8,10],[19,10],[8,20]]){q.fillStyle='#16111c';q.beginPath();q.arc(x,y,3.6,0,7);q.fill();q.fillStyle='#d8dce2';q.beginPath();q.arc(x,y,2.4,0,7);q.fill();spR(q,'#16111c',x-.4,y-2,.9,2)}spR(q,'#e4dfd2',16,17,14,7);spR(q,Gd,17,18.5,11,1);spR(q,Gd,17,21,8,1)}),
  bd=biTx('la|bed',22,134,(q,w,h)=>{spR(q,'#5e636c',0,0,w,h);for(const x of[3,8,14,18]){spR(q,'#c4cad2',x,0,2,h);spR(q,'#3a3d46',x+2,0,1,h)}});
 for(const[a,b]of[[-67,-40],[38,62]])K.box(a,b,-10,10,0,22,G,Gd);K.box(-68,68,-12,12,20,23,'#3a3d46','#26282e').layer();K.box(-60,60,-13,-11.6,23,56,Gl,Gd);K.layer();whBox(K,-67,67,-11,11,23,31,'#5e636c',Gd,{top:bd});K.rod([-34,12,27],[60,12,27],2,S_).layer();
 whBox(K,-69,-35,-11,12,31,59,Gl,Gd,{pt:hd});K.box(-66,-38,-9,10,59,61,Gd,'#20362a').layer();biRound(K,'s',0,45,10,-35,-27,'#8a9098','#6e737b',12);biRound(K,'s',0,45,5.6,-27,-25.6,'#5e636c','#3a3d46',8);
 biRound(K,'s',0,45,4.2,-26,8,'#c4cad2','#a8aeb6',8);biRound(K,'s',0,45,3,8,34,'#d8dde4','#a8aeb6',8);K.layer();
 // the carriage: saddle, apron with its handwheel, cross slide, tool post
 K.box(-6,16,-13,13,31,35,'#5e636c',Gd).box(-6,16,11,15,16,33,G,Gd).layer().box(-1,11,-2,13,35,40,'#7d838c','#4a4e56').box(1,9,6,12,40,48,'#8a9098','#4a4e56').rod([4,7,46],[4,2,45.5],1.8,'#ffcf6a');disc(1,15.4,24,4.6,'#26282e');disc(1,15.8,24,3,'#c8ccd0');disc(11,15.4,26,2.6,'#26282e');
 K.layer();K.box(34,56,-8,8,31,38,Gl,Gd).box(37,55,-6,6,38,53,Gl,Gd);biRound(K,'s',0,45,2.4,29,38,'#c4cad2','#c4cad2',8);biRound(K,'s',0,45,6,56,58,'#26282e','#a8aeb6',10);return K.done(61)}
// ---- a floor drill press: its foot, the column, the slotted table, the head with its pulley cover, the spindle and the three-armed feed ----
function biDrill(v){const K=pvpKit(v,0),G='#45715a',Gl='#5f9075',Gd='#2c4a3b',fr=biTx('dr|f',18,22,(q,w,h)=>{spR(q,G,0,0,w,h);spR(q,Gl,0,0,w,2);spR(q,'#e4dfd2',3,5,12,5);spR(q,Gd,4,6.5,10,1);spR(q,'#3aff6a',4,14,3,3);spR(q,'#ff4a3a',10,14,3,3)});
 K.box(-12,12,-14,12,0,4,G,Gd);biBit(K,-8,8,-2,0,4,4.3,'#20362a','#20362a');biBit(K,-8,8,5,7,4,4.3,'#20362a','#20362a');K.layer().cylAt(0,-8,3.4,4,84,'#c4cad2','#8a9098',10).layer().cylAt(0,-8,5.2,32,40,'#5e636c','#3a3d46',10).box(-11,11,-5,11,36,39,'#8a9098','#4a4e56');biBit(K,-7,7,2,3.6,39,39.3,'#26282e','#26282e');biBit(K,-5,5,-1,8,39,42,'#a8aeb6','#6e737b');
 K.layer().cylAt(0,3,1.1,42,54,'#dfe3e8','#aab0b8',6).cylAt(0,3,2.8,54,64,'#8a9098','#5e636c',8).layer();whBox(K,-9,9,-13,10,62,82,Gl,Gd,{pt:fr});K.box(-10,10,-18,11,82,90,Gl,Gd);
 for(const a of[.5,2.6,4.7])K.rod([9.5,1,70],[11.5,1+Math.cos(a)*8,70+Math.sin(a)*8],1.6,'#26282e');return K.done(90)}
// ---- a pedestal grinder: the motor with a stone on each side in its guard, tool rests, a water pot ----
function biGrinder(v){const K=pvpKit(v,0),G='#45715a',Gd='#2c4a3b',S_='#5a5e66';K.box(-9,9,-8,8,0,3,S_,'#3a3d46').box(-4.5,4.5,-4,4,3,36,'#6a6f79','#3a3d46').layer().box(-7,7,4,10,18,25,'#7d838c','#4a4e56');K.layer();
 biRound(K,'s',0,43,6.4,-8,8,[G,'#5f9075',G,Gd],Gd,10);for(const sg of[-1,1]){const a=sg>0?8.5:-14.5;biRound(K,'s',0,43,8.2,a,a+6,['#a8a294','#b6b0a2','#8e897c'],'#9a968c',12);
  // the guard over the back and top of the stone
  const P=[];for(let i=0;i<=6;i++){const q=Math.PI*(.28+i/6*.92);P.push([Math.cos(q)*9.6,43+Math.sin(q)*9.6])}for(let i=0;i<6;i++)biFace(K,[[a-1,P[i][0],P[i][1]],[a+7,P[i][0],P[i][1]],[a+7,P[i+1][0],P[i+1][1]],[a-1,P[i+1][0],P[i+1][1]]],[0,(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2-43],i%2?'#3e6450':G);
  K.box(a,a+6,8.6,13,38,39.6,'#a8aeb6','#5e636c');biFace(K,[[a,9.5,47],[a+6,9.5,47],[a+6,6,54],[a,6,54]],[0,.9,.45],'rgba(190,220,235,.45)')}return K.done(54)}
// ---- a power hammer: a tall cast frame, the ram in its guide over the anvil block with a hot bar on it, the flywheel and its belt, the treadle ----
function biHammer(v){const K=pvpKit(v,0),C='#3c4b42',Cl='#53655a',Cd='#26302a',S_='#8a9098';K.box(-34,34,-19,17,0,7,'#565b64','#33363e').layer();
 K.box(-29,-3,-10,10,7,30,'#5e636c','#33363e').layer().box(-25,-7,-7,7,30,36,'#a8aeb6','#6e737b');biBit(K,-30,-2,-2,2,36,39,'#ffb03a','#ff7a1a');biBit(K,-30,-14,-2.2,2.2,36,39.2,'#5e4a44','#3a2c2a');K.layer();
 biX(K,[[2,7],[32,7],[27,62],[27,108],[-6,108],[-6,92],[4,84],[6,52]],-11,9,[Cd,C,C,Cl,Cd,Cd,Cd,Cd],C,'t');biBit(K,10,22,9,9.8,60,72,'#e4dfd2','#e4dfd2');K.layer();
 K.box(-20,-10,-6,6,38,72,'#c4cad2','#7d838c').layer().box(-25,-4,-10,10,64,98,Cl,Cd).box(-22,-8,10,11,68,94,'#2c3630','#2c3630');for(const h of[68,92])for(const s of[-23,-7])biBit(K,s-1,s+1,10,11.6,h-1,h+1,S_,S_);
 K.layer();biRound(K,'t',17,88,14.5,9.5,15,['#4a4e58','#565b66','#4a4e58','#3a3d46'],'#3a3d46',16);{const{W3,V3}=K.Fr,D=(r,t,c,n=12)=>{const P=[];for(let i=0;i<n;i++){const a=i/n*6.283;P.push(W3(17+Math.cos(a)*r,t,88+Math.sin(a)*r))}K.F.push({P,n:V3(0,1,0),col:c})};D(10.5,15.2,'#26282e',16);D(3.4,15.6,S_)}for(let i=0;i<5;i++){const a=i/5*6.283+.3;K.rod([17,15.4,88],[17+Math.cos(a)*11,15.4,88+Math.sin(a)*11],2.4,'#565b66')}
 K.layer().box(12,30,10,18,7,20,'#5e636c','#33363e').rod([4,12.4,84],[14,14,18],2.2,'#1c1b20').rod([31,12.4,86],[28,14,18],2.2,'#1c1b20');K.rod([-32,19,3],[0,19,3],2.2,'#c8901a').rod([-32,19,3],[-32,8,5],2.2,'#c8901a');return K.done(108)}
s2Own('foundry',{lathe:[biLathe,16,{b:[-70,-30,70,0]}],drillpress:[biDrill,13,{b:[-13,-31,13,0]}],grinder:[biGrinder,13,{b:[-16,-23,16,0]}],phammer:[biHammer,20,{b:[-34,-39,34,0]}]});

// ================= the forge corner and the small pieces of the shop floor =================
const biBrick=(key,w,h,c='#6a5650')=>biTx('bk|'+key+'|'+w+'|'+h+'|'+c,w,h,(q,a,b)=>{spR(q,pcSh(c,.62),0,0,a,b);for(let y=0,r=0;y<b;y+=6,r++)for(let x=(r%2)*-6;x<a;x+=12){const k=((x*7+r*13)%9+9)%9;spR(q,pcSh(c,k==0?.84:k==4?1.16:1),x+1,y+1,11,5)}});
// a pipe going straight up to the roof, a collar where it starts
function biFlue(K,s,t,r,h0,h1,col='#7d838c'){K.cylAt(s,t,r+1.6,h0,h0+4,pcSh(col,.8),pcSh(col,.66),10).layer().cylAt(s,t,r,h0+4,h1,pcSh(col,.7),col,10);const n=Math.floor((h1-h0-12)/24);for(let i=1;i<=n;i++)K.cylAt(s,t,r+.6,h0+i*24,h0+i*24+1.6,pcSh(col,1.2),pcSh(col,1.1),10);return K}
// smoke out of a flue: round puffs that rise, spread and drift east, worked out from the clock (nothing to keep)
function biPuffs(g,pr,p,seed,o){o=o||{};const t=performance.now()/1000,n=o.n||8,up=o.up||60,a0=g.globalAlpha;g.fillStyle=o.c||'#8d8a88';for(let i=0;i<n;i++){const u=(t*(o.v||.34)+i/n+seed)%1,w=Math.sin(t*.8+i*2.3+seed*9)*3,q=pr(p[0]+u*(o.dx||22)+w,p[1]-u*3,p[2]+u*up);g.globalAlpha=a0*(o.a||.42)*(1-u)*Math.min(1,u*8);g.beginPath();g.arc(q[0],q[1],(o.r||4)+u*(o.gr||11),0,7);g.fill()}g.globalAlpha=a0}
// ---- a smith's forge: a brick hearth with a bed of coals, a sheet hood over it, its flue up to the roof, the blower at its side ----
function biForge(v){const K=pvpKit(v,0),br=biBrick('fo',50,30),be=biBrick('fe',34,30),S_='#5a5e66',top=biTx('fo|top',34,50,(q,w,h)=>{spR(q,'#4a4440',0,0,w,h);spR(q,'#1c181a',4,6,w-8,h-12);for(let i=0;i<60;i++){const x=5+(i*13)%(w-11),y=8+(i*29)%(h-17),d=Math.hypot(x-w/2,(y-h/2)*.7);spR(q,d<5?BIK.hw:d<8?BIK.hy:d<12?BIK.hot:i%3?'#3a2c2a':'#a8381a',x,y,2.4,2.4)}});
 whBox(K,-25,25,-17,17,0,30,'#6a5650','#463834',{top,pt:br,nt:br,s0:be,s1:be});K.layer();for(const[a,b,c,d]of[[-26,26,-18,-15],[-26,26,15,18],[-26,-23,-15,15],[23,26,-15,15]])K.box(a,b,c,d,29,33,S_,'#33363e');
 K.rod([-5,4,33],[-22,20,35],1.8,'#26282e').rod([2,5,33],[10,22,36],1.8,'#3a3d46');K.box(26,38,-10,2,4,18,'#45715a','#2c4a3b').rod([32,-4,18],[24,-4,24],4,'#33363e');
 K.layer();for(const s of[-24,24])K.rod([s,-16,33],[s,-16,64],2.4,'#3a3d46');K.box(-24,24,-18,-16,33,66,'#5e6269','#3a3d44').layer();biTaper(K,[-25,25,-18,8],[-8,8,-15,-1],62,86,null,['#33363e','#565a62','#6a6e76','#7a7f87']);K.box(-25.5,25.5,-18.5,8.5,59,62,'#7a7f87','#4a4d55');
 K.layer();biFlue(K,0,-8,6,86,BIH);const M=K.done(BIH);M.flue=[...K.Fr.W3(0,-8,0).slice(0,2),6];M.also=[biSmoke([M.flue[0],M.flue[1],BIH],v.y*.017,{st:34,ur:0,up:52,n:7,r:3.4,gr:10,a:.5,c:'#c4bfba'})];return tpLit(M,K,[[0,2,34,'#ff8a2a',26]])}
// ---- a quench tank: a steel trough on skids, dark oil in it, a rack hanging in from a bar; var .5 and up: it steams, a hot piece just went in ----
function biQuench(v){const K=pvpKit(v,0),G='#5a5f69',Gd='#363a42',D=15,L=43,rb=(w)=>biTx('qu|'+w,w,30,(q,a,b)=>{spR(q,G,0,0,a,b);spR(q,'#747a84',0,0,a,2);for(let x=8;x<a-4;x+=18){spR(q,Gd,x,3,3,b-5);spR(q,'#6d737d',x,3,1,b-5)}spR(q,'#8a4a2a',a*.6,b-9,7,3);spR(q,'#24262c',0,b-3,a,3)}),
 oil=biTx('qu|oil',D*2-4,L*2-4,(q,w,h)=>{spR(q,'#121016',0,0,w,h);q.fillStyle='rgba(150,165,190,.34)';for(const[x,y,a,b]of[[4,8,3,26],[9,14,2,12],[17,44,2,24],[6,60,2,10],[21,20,1.4,14]])q.fillRect(x,y,a,b);q.strokeStyle='rgba(120,110,150,.35)';q.lineWidth=1;for(const[x,y,r]of[[13,30,7],[13,30,11],[15,62,6]]){q.beginPath();q.ellipse(x,y,r*.6,r,0,0,7);q.stroke()}});
 for(const s of[-32,32])K.box(s-4,s+4,-D,D,0,4,Gd,'#24262c');K.layer();
 for(const[a,b,c,d]of[[-L,L,-D,-D+2],[-L,-L+2,-D+2,D-2],[L-2,L,-D+2,D-2]])whBox(K,a,b,c,d,4,34,'#8a9098',Gd,{nt:rb(L*2),s0:rb(D*2),s1:rb(D*2)});K.layer();dkFlat(K,-L+2,L-2,-D+2,D-2,28,'#121016',oil);K.layer();
 K.rod([10,-D,36],[10,D,36],2.4,'#7d838c').rod([10,-5,36],[10,-5,27],1.4,'#26282e').rod([10,5,36],[10,5,27],1.4,'#26282e');K.layer();whBox(K,-L,L,D-2,D,4,34,'#8a9098',Gd,{pt:rb(L*2)});K.box(-L-1,L+1,-D-1,-D+3,33,35.5,'#a2a8b0','#5a5f69').box(-L-1,L+1,D-3,D+1,33,35.5,'#a2a8b0','#5a5f69').box(-L-1,-L+3,-D+3,D-3,33,35.5,'#a2a8b0','#5a5f69').box(L-3,L+1,-D+3,D-3,33,35.5,'#a2a8b0','#5a5f69');
 const M=K.done(37);if(v.o&&v.o.vr>=.5)M.also=[biSmoke([v.x+10,v.y,34],.45,{up:52,n:7,r:5,gr:13,a:.34,c:'#e4e8ec',dx:10})];return M}
// ---- an anvil on its block: the base, the waist, the bright face with its heel, the horn; a hammer left on it ----
function biAnvil(v){const K=pvpKit(v,0),A='#5e636c',Al='#9aa0a8',Ad='#33363e';K.cylAt(0,0,11,0,17,'#a8865a','#6a4e2e',10).ring(11,11.8,12,15,'#5a5e66','#3a3d46',0,Math.PI*2,10).layer();K.box(-9,9,-5.5,5.5,17,20,A,Ad).box(-5,5,-3.4,3.4,20,25,A,Ad).layer().box(-8,12,-4.6,4.6,25,31.5,Al,Ad);
 // the horn, to a point in the west
 biFace(K,[[-8,-4,31.5],[-8,4,31.5],[-19,0,30.5]],[0,0,1],'#8a9098');biFace(K,[[-8,4,31.5],[-8,3,25.5],[-19,0,30.5]],[-.4,1,-.2],'#4a4e56');biFace(K,[[-8,-3,25.5],[-8,-4,31.5],[-19,0,30.5]],[-.4,-1,-.2],Ad);K.hide([[-19,-2],[-8,-4],[-8,4],[-19,2]].map(p=>K.Fr.W3(p[0],p[1],0)),25,31.5);
 K.layer();biBit(K,7,9,-1.2,1.2,31.5,31.8,'#16111c','#16111c');K.box(-3,3,-3.4,.4,31.5,35.5,'#6e737b','#3a3d46').rod([0,.4,33.5],[4,14,33],1.8,'#8a5f36');return K.done(36)}
// the four inner sides of an open box (a trough, a hopper), seen over its rim
function biInner(K,s0,s1,t0,t1,h0,h1,C){const c=i=>Array.isArray(C)?C[i%C.length]:C;biFace(K,[[s0,t0,h0],[s1,t0,h0],[s1,t0,h1],[s0,t0,h1]],[0,1,0],c(0));biFace(K,[[s1,t0,h0],[s1,t1,h0],[s1,t1,h1],[s1,t0,h1]],[-1,0,0],c(1));biFace(K,[[s1,t1,h0],[s0,t1,h0],[s0,t1,h1],[s1,t1,h1]],[0,-1,0],c(2));biFace(K,[[s0,t1,h0],[s0,t0,h0],[s0,t0,h1],[s0,t1,h1]],[1,0,0],c(3));return K}
// ---- a steel hopper of offcuts: sloping sides with a rolled rim, fork pockets below, scrap heaped in it ----
function biScrap(v){const o=v.o||{},K=pvpKit(v,0),B='#4a6a8a',Bl='#6488ad',Bd='#2e445c',A=[-27,27,-13,13],T=[-35,35,-18,18];for(const s of[-18,18])K.box(s-6,s+6,-13,13,0,6,Bd,'#1c2a3a');K.layer();
 biInner(K,-34,34,-17,17,22,36,['#1f2f40','#24364a','#1a2836','#24364a']);K.box(-33,33,-16,16,28,30,'#1c1a1e','#1c1a1e').layer();biTaper(K,A,T,6,36,null,[Bd,pcSh(B,.86),B,pcSh(B,1.06)]);for(const s of[-18,0,18])biFace(K,[[s*.78-1.4,13.2,7],[s*.78+1.4,13.2,7],[s+1.4,18.2,35],[s-1.4,18.2,35]],[0,1,-.16],Bl);biFace(K,[[-10,15,17],[2,15,17],[2,16.4,25],[-10,16.4,25]],[0,1,-.16],'#7a4a2c');
 K.layer();const C=['#8a9098','#6e737b','#a8aeb6','#8a4a2a','#7a7f88','#b4bac2'];K.layer();
 for(let i=0;i<16;i++){const a=biR(o,i+20),b=biR(o,i+40),c=biR(o,i+60),s=-26+a*52,t=-11+b*22,w=4+c*9,d=2+a*5,h=31+biR(o,i+80)*7;if(i%4==3)K.F.push(...pvvRod(K.Fr.W3(s-8+c*4,t,h),K.Fr.W3(s+8,t+(a-.5)*14,h+8+b*7),2.2,C[i%6]));else biBit(K,s-w/2,s+w/2,t-d/2,t+d/2,30,h,C[i%6],pcSh(C[i%6],.7))}
 K.layer();for(const[a,b,c,d]of[[-36,36,-19,-16.5],[-36,36,16.5,19],[-36,-33.5,-16.5,16.5],[33.5,36,-16.5,16.5]])K.box(a,b,c,d,34.5,37.5,Bl,Bd);return K.done(46)}
// ---- a mechanic's tool chest: a red cabinet of drawers on castors, a smaller chest on it, a rag and a wrench on top ----
function biChest(v){const K=pvpKit(v,0),R='#b8332a',Rl='#d8503f',Rd='#7a1f19',dr=(w,h,n,key)=>biTx('tc|'+key,w,h,(q,a,b)=>{spR(q,Rd,0,0,a,b);const s=b/n;for(let i=0;i<n;i++){spR(q,R,1,i*s+1,a-2,s-1.6);spR(q,Rl,1,i*s+1,a-2,1);spR(q,'#c8ccd4',5,i*s+s*.45,a-10,1.6);spR(q,'#6e737b',5,i*s+s*.45+1.6,a-10,.7)}}),
 sd=biTx('tc|sd',20,26,(q,w,h)=>{spR(q,R,0,0,w,h);spR(q,Rl,0,0,w,1.4);spR(q,Rd,3,5,w-6,1);spR(q,Rd,3,h-6,w-6,1)});for(const s of[-20,20])for(const t of[-7,7])K.cylAt(s,t,2.8,0,5,'#3a3d46','#26282e',7);
 K.layer();whBox(K,-25,25,-10,10,5,31,Rl,Rd,{pt:dr(50,26,3,'lo'),nt:sd,s0:sd,s1:sd});K.layer();whBox(K,-23,23,-9,8,31,46,Rl,Rd,{pt:dr(46,15,3,'hi'),nt:sd,s0:sd,s1:sd});K.layer().box(-23.6,23.6,-9.6,8.6,46,48,Rl,R);biBit(K,-15,-4,-5,3,48,48.8,'#8a7f6a','#6a604e');K.rod([4,-3,48.8],[16,2,48.8],2,'#c8ccd4').rod([25,-7,28],[29,-7,30],1.8,'#26282e').rod([25,7,28],[29,7,30],1.8,'#26282e').rod([29,-7,30],[29,7,30],2,'#26282e');return K.done(50)}
// ---- a yellow pipe barrier: two posts bolted down, two rails with black bands ----
function biRail(v){const K=pvpKit(v,0),Y='#e8b02a',Yd='#a8740f';for(const s of[-26,26]){K.box(s-6,s+6,-5,5,0,1.6,'#5a5e66','#33363e').layer();biBit(K,s-5,s-3.4,-4,-2.4,1.6,2.6,'#c8ccd0','#8a9098');biBit(K,s+3.4,s+5,2.4,4,1.6,2.6,'#c8ccd0','#8a9098');K.rod([s,0,1.6],[s,0,36],4.6,Y);K.box(s-3,s+3,-3,3,36,37.4,'#f0c040',Yd)}
 for(const h of[16,30]){for(let i=0;i<8;i++){const a=-31+i*7.75;K.rod([a,0,h],[a+7.75,0,h],3.8,i%2?'#26232b':Y)}}return K.done(38)}
// ---- a column of the hall: a riveted H of steel on a concrete foot, up to the roof; cream with its red band, a striped guard against forklifts ----
function biPillar(v){const K=pvpKit(v,0),C=BIK.cr,Cd=BIK.cs,W=9,fl=(h0,h1)=>biTx('pi|'+h0+'|'+h1,W*2,h1-h0,(q,w,h)=>{spR(q,C,0,0,w,h);spR(q,'#f4f0e6',0,0,2,h);spR(q,Cd,w-3,0,3,h);for(let y=6;y<h;y+=9){spR(q,Cd,3,y,1.6,1.6);spR(q,Cd,w-6,y,1.6,1.6)}if(h0<54&&h1>62){spR(q,'#b8332a',0,h1-62,w,10);spR(q,'#8a231c',w-3,h1-62,3,10)}spR(q,'rgba(120,70,40,.3)',4,h-14,2,14)}),
 gd=biTx('pi|g',22,26,(q,w,h)=>biHaz(q,0,0,w,h,7));K.box(-13,13,-13,13,0,6,'#a8a498','#7a766c').layer();K.box(-11,11,-11,11,6,8,'#5a5e66','#33363e').layer();
 const seg=(h0,h1)=>{const T=fl(h0,h1);K.box(-1.6,1.6,-7,7,h0,h1,Cd,'#8f897c');whBox(K,-W,W,-9.4,-6.8,h0,h1,C,Cd,{nt:T,pt:T});whBox(K,-W,W,6.8,9.4,h0,h1,C,Cd,{nt:T,pt:T})};
 whBox(K,-11,11,-11,11,8,34,'#e8b02a','#a8740f',{pt:gd,nt:gd,s0:gd,s1:gd});K.layer();seg(34,78);K.layer();seg(78,BIH-4);K.layer().box(-12,12,-12,12,BIH-4,BIH,'#6a6f79','#4a4e56');return K.done(BIH)}
// ---- a welder's helmet dropped on the floor: the shell, its dark window, the strap ----
function biHelm(v){const K=pvpKit(v,0);spLump(K,0,-1,7.4,8.4,3,(i,j)=>['#3a3d46','#4a4e58','#5a5e68','#6a6f79'][Math.min(3,i)],[[0,1],[.45,.98],[.8,.74],[1,.4]]);K.layer().box(-5,5,4.4,7.4,1,7,'#26282e','#16171b',{pt:biTx('he',10,6,(q,w,h)=>{spR(q,'#16171b',0,0,w,h);spR(q,'#2a6a4a',1,1.5,8,2.6);spR(q,'#6ad09a',1.6,1.8,3,.8)})});K.rod([-8,-4,1],[-9,5,1],1.6,'#c8901a').rod([8,-4,1],[9,4,1],1.6,'#c8901a');return K.done(9)}
s2Own('foundry',{forge:[biForge,19,{b:[-27,-37,38,0]}],quench:[biQuench,16,{b:[-44,-32,44,0]}],anvil:[biAnvil,12,{b:[-13,-23,13,0]}],scrapbin:[biScrap,19,{b:[-34,-37,34,0]}],toolbox:[biChest,10,{b:[-26,-20,26,0]}],
 saferail:[biRail,5,{b:[-32,-10,32,0]}],pillar:[biPillar,13,{b:[-13,-26,13,0]}],weldhelm:[biHelm,8,{b:[-8,-15,8,-2],s:1,so:1}]});

// ================= the furnaces =================
// What moves on a big piece (its fire, its melt, its arc, its smoke) is a small piece of its own, drawn each frame right after it (M.also), so the
// piece itself keeps its picture. bb: the strip of ground it sorts by; fn(g, pr, c, Z) draws it. It hides nobody (wm) and casts nothing
function biLive(bb,H,fn){return{L:0,W:bb[3]-bb[1],H,zt:H,S:[],BX:[],RX:[],HX:[],bb,pf:null,live:true,wm:1,shadow:()=>{},draw:(g,c,Z,pr)=>fn(g,pr,c,Z)}}
// the map's effects that are drawn by the piece they belong to: the arc in the arc furnace, the melt in the ladle, smoke out of the flues. The effect stays
// on the map (its light, its sound's rhythm); its own flat drawing is left out while a piece has it (_bi)
const BIFX={};for(const k of['molten','weldarc']){const f=CMFXI[k];BIFX[k]=f.top;f.top=(o,t)=>{if(!o._bi)BIFX[k](o,t)}}
function biTake(k,x,y,r){let b=null,bd=r;if(typeof PVMD!='undefined'&&PVMD)for(const o of PVMD.obj)if(o.fx==k){const d=Math.hypot(o.x-x,o.y-y);if(d<bd){bd=d;b=o}}
 if(b){b._bi=1;if(k=='smoke'&&typeof SM!='undefined')SM=SM.filter(s=>s.x!==b.x||s.y!==b.y)}return b}
const biClip=(g,pr,P)=>{g.beginPath();P.forEach((p,i)=>{const q=pr(p[0],p[1],p[2]);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();g.clip()};
// ---- a forging furnace: firebrick in a steel frame on a striped skid, its mouth open on the fire, the door hauled up on chains over it, the control box, a
// flue at the back up to the roof ----
function biFurnace(v){const K=pvpKit(v,0),{W3,V3}=K.Fr,S_='#5e636c',Sd='#363a42',W=70,B0=6,B1=96,m0=22,m1=62,mw=34,
 fr=biTx('fu|f',W*2,B1-B0,(q,w,h)=>{q.drawImage(biBrick('fu',w,h),0,0);const gr=q.createRadialGradient(w/2,h-36,20,w/2,h-36,64);gr.addColorStop(0,'rgba(255,120,40,.5)');gr.addColorStop(1,'rgba(255,90,20,0)');q.fillStyle=gr;q.fillRect(0,0,w,h);
   for(const x of[0,w-8]){spR(q,Sd,x,0,8,h);spR(q,S_,x+1,0,2,h);for(let y=6;y<h;y+=10)spR(q,'#8a9098',x+4,y,2,2)}spR(q,Sd,0,0,w,8);spR(q,S_,0,0,w,2);for(let x=12;x<w;x+=12)spR(q,'#8a9098',x,4,2,2);spR(q,Sd,w/2-mw-5,h-m1+B0-7,mw*2+10,m1-m0+13);spR(q,'#7a4630',w/2-mw-2,h-m1+B0-3,mw*2+4,m1-m0+6);
   // soot over the mouth
   for(let i=0;i<9;i++)spR(q,'rgba(16,12,14,.16)',w/2-mw+i*3,h-m1+B0-8-i*2,mw*2-i*6,3)}),
 sd=biTx('fu|s',64,B1-B0,(q,w,h)=>{q.drawImage(biBrick('fs',w,h),0,0);for(const x of[0,w/2-3,w-7]){spR(q,Sd,x,0,7,h);spR(q,S_,x,0,2,h)}spR(q,Sd,0,0,w,7);spR(q,Sd,0,h-6,w,6)}),
 tp=biTx('fu|t',64,W*2,(q,w,h)=>{spR(q,'#6a6f79',0,0,w,h);for(let y=0;y<h;y+=35){spR(q,'#4a4e56',0,y,w,1.4);for(let x=5;x<w;x+=9)spR(q,'#8f959e',x,y+4,1.6,1.6)}spR(q,'#4a4e56',w/2,0,1.4,h);for(let i=0;i<20;i++)spR(q,i%2?'rgba(20,16,18,.22)':'rgba(138,74,42,.35)',(i*17)%w,(i*31)%h,5,3)}),
 hz=biTx('fu|hz',W*2+4,B0,(q,w,h)=>biHaz(q,0,0,w,h,6)),fl=biTx('fu|fl',mw*2,36,(q,w,h)=>{const gr=q.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#fff2b0');gr.addColorStop(.5,'#ffc83a');gr.addColorStop(1,'#d8501a');q.fillStyle=gr;q.fillRect(0,0,w,h);for(let i=0;i<26;i++)spR(q,i%3?'rgba(190,60,20,.5)':'rgba(255,250,220,.6)',(i*13)%w,(i*7)%h,5,2)}),
 bk=biTx('fu|bk',mw*2,m1-m0,(q,w,h)=>{const gr=q.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#7a2410');gr.addColorStop(.4,'#e85a1a');gr.addColorStop(1,'#ffd84a');q.fillStyle=gr;q.fillRect(0,0,w,h);for(let y=0,r=0;y<h;y+=6,r++)for(let x=(r%2)*-6;x<w;x+=12)spR(q,'rgba(90,24,10,.3)',x,y,1,6)});
 whBox(K,-W-2,W+2,-34,34,0,B0,'#4a4e56','#26282e',{pt:hz,nt:hz});K.layer();
 // inside the mouth: its glowing floor, the back and the two sides
 const T1=32,T0=-4;K.F.push({P:[W3(-mw,T0,m0),W3(mw,T0,m0),W3(mw,T1,m0),W3(-mw,T1,m0)],n:[0,0,1],col:'#ffb02e',tex:fl,bare:1,O:W3(-mw,T0,m0),Ua:V3(1,0,0),Va:V3(0,(T1-T0)/36,0)},{P:[W3(-mw,T0,m0),W3(mw,T0,m0),W3(mw,T0,m1),W3(-mw,T0,m1)],n:V3(0,1,0),col:'#e85a1a',tex:bk,bare:1,O:W3(-mw,T0,m1),Ua:V3(1,0,0),Va:[0,0,-1]});
 biFace(K,[[-mw,T1,m0],[-mw,T0,m0],[-mw,T0,m1],[-mw,T1,m1]],[1,0,0],'#ff9a3a');biFace(K,[[mw,T0,m0],[mw,T1,m0],[mw,T1,m1],[mw,T0,m1]],[-1,0,0],'#f0762a');K.layer();
 // the body: its front has the mouth cut out
 {const n0=K.F.length;whBox(K,-W,W,-T1,T1,B0,B1,'#6a6f79',Sd,{top:tp,pt:fr,nt:sd,s0:sd,s1:sd});const f=K.F[n0+4];f.holes=[[W3(-mw,T1,m0),W3(mw,T1,m0),W3(mw,T1,m1),W3(-mw,T1,m1)]]}
 K.layer();K.box(-mw-5,mw+5,T1,T1+7,m0-7,m0-1,'#8a6a5a','#3a2c28');biBit(K,-mw,mw,T1,T1+6.4,m0-1,m0-.6,'#ff8a2a','#ff8a2a');
 // the control box on the left, its lamps and dial; pipes up from it
 whBox(K,-65,-44,T1,T1+6,30,64,'#7a7f88','#33363e',{pt:biTx('fu|c',21,34,(q,w,h)=>{spR(q,'#5a5e66',0,0,w,h);spR(q,'#7a7f88',0,0,w,2);spR(q,'#16111c',3,4,6,6);spR(q,'#3aff6a',4,5,4,4);spR(q,'#16111c',12,4,6,6);spR(q,'#ff3a3a',13,5,4,4);q.fillStyle='#16111c';q.beginPath();q.arc(w/2,20,6.4,0,7);q.fill();q.fillStyle='#e8e4d8';q.beginPath();q.arc(w/2,20,5.2,0,7);q.fill();spR(q,'#c8322a',w/2-.6,16,1.4,5);spR(q,'#33363e',4,29,w-8,2)})});K.rod([-60,T1+2,64],[-60,T1+2,B1],2,'#8a9098').rod([-50,T1+2,64],[-50,T1+2,B1],2,'#b87a3a');
 // the door, up: a brick-lined slab in its frame, hung on two chains from the bar over it
 K.layer();whBox(K,-mw-5,mw+5,T1+1,T1+6,m1+4,m1+26,'#5e636c','#26282e',{pt:biTx('fu|d',mw*2+10,22,(q,w,h)=>{spR(q,'#33363e',0,0,w,h);q.drawImage(biBrick('fd',w-8,h-7,'#5a4640'),4,4);spR(q,'#7a7f88',0,0,w,1.6);spR(q,'#c86a2a',2,h-3,w-4,1.6)})});K.layer();
 for(const s of[-46,46])K.box(s-3,s+3,T1-6,T1,B1,124,S_,Sd);K.box(-50,50,T1-5,T1+5,124,129,'#7a7f88',Sd).layer();for(const s of[-28,28])for(let h=m1+26;h<124;h+=5)K.rod([s,T1+3.4,h],[s,T1+3.4,h+3.6],h%10<5?1.4:2.4,'#b4b8be');biRound(K,'t',50,120,8,T1+1,T1+4,'#4a4e56','#6e737b',12);K.rod([50,T1+5,112],[50,T1+5,92],1.4,'#b4b8be').box(45,55,T1+1,T1+8,80,92,'#33363e','#1c1d22');
 K.layer();K.box(28,58,-30,-2,B1,102,'#5a5e66',Sd).layer();biFlue(K,43,-16,11,102,BIH,'#868b94');
 const M=K.done(BIH),sm=biTake('smoke',v.x,v.y+40,60),at=(s,t,h)=>W3(s,t,h),mouth=[at(-mw,T1+.4,m0-1),at(mw,T1+.4,m0-1),at(mw,T1+.4,m1),at(-mw,T1+.4,m1)],FK=[{x:v.x,y:v.y,o:{glow:0}},{x:v.x+7,y:v.y+3,o:{glow:0}}],p0=at(0,T1,0),top=at(43,-16,BIH);
 M.also=[biLive([v.x-mw,p0[1]+.5,v.x+mw,p0[1]+2],m1,(g,pr)=>{const t=performance.now()/1000;g.save();try{biClip(g,pr,mouth);for(const[i,s,u]of[[0,-15,10],[1,16,14]]){const q=pr(...at(s,u,m0));fxPixFire(g,FK[i],t+i*3.7,q[0],q[1]+4,.62)}}finally{g.restore()}})];
 M.flue=[top[0],top[1],11];if(sm)M.also.push(biSmoke(top,v.x*.013,{st:46,ur:0,up:78,n:10,r:6,gr:18,a:.56,c:'#cdc7c1'}));return tpLit(M,K,[[0,T1+2,m0+16,'#ff8a2a',62]])}
// smoke rising from a point: over everything that stands there. st: how high its stack goes on over the roof (biRoofTop) — with the roof on it starts up there,
// with the roof lifted at the flue's own top. ur 0: seen with the roof on too
function biSmoke(p,seed,o){o=o||{};const h1=o.st||0,M=biLive([p[0]-6,p[1]-6,p[0]+6,p[1]+6],p[2]+h1+(o.up||60),(g,pr)=>biPuffs(g,pr,[p[0],p[1],p[2]+h1*(M.rf?M.rf.a:0)],seed%1,o));M.smk=1;M.ur=o.ur===0?0:1;return M}   // (smk: painted every frame after the overhead pieces, biView)
s2Own('foundry',{furnace:[biFurnace,38,{b:[-72,-72,72,0]}]});
// a part beside another along s: drawn in a layer of its own, only when the camera is on this side (k) of the line s = s0. Called before the other part with one
// side and after it with the other, it is always in the right order. (Its shadow and what it hides are counted once.)
function biAt(K,s0,k,fn,again){K.layer();const N=[K.S.length,K.BX.length,K.RX.length,K.HX.length],Y=[[K.F,K.F.length]],l0=K.layer,n=K.Fr.V3(k,0,0),p=K.Fr.W3(s0,0,0);K.layer=()=>{l0();Y.push([K.F,0]);return K};try{fn()}finally{K.layer=l0}
 for(const[F,i0]of Y)for(let i=i0;i<F.length;i++){F[i].cn=n;F[i].cp=p}if(again){K.S.length=N[0];K.BX.length=N[1];K.RX.length=N[2];K.HX.length=N[3]}K.layer();return K}
// a round wall with a picture wrapped round it (r0 at h0 to r1 at h1, n flat sides, the picture n sides wide, 0 = along s, turning toward the front)
function biWrap(K,s,t,r0,h0,r1,h1,n,tex,top){const{W3,V3}=K.Fr,P=(r,i,h)=>{const a=i/n*Math.PI*2;return W3(s+r*Math.cos(a),t+r*Math.sin(a),h)},w=tex.width/n,sl=(r0-r1)/(h1-h0),k=Math.hypot(1,sl);
 for(let i=0;i<n;i++){const m=(i+.5)/n*Math.PI*2,a=P(r1,i,h1),b=P(r1,i+1,h1),d=P(r0,i,h0),U=pvvMul([b[0]-a[0],b[1]-a[1],0],1/w);K.F.push({P:[d,P(r0,i+1,h0),b,a],n:V3(Math.cos(m)/k,Math.sin(m)/k,sl/k),col:'#4a4e56',tex,O:[a[0]-U[0]*w*i,a[1]-U[1]*w*i,h1],Ua:U,Va:[(d[0]-a[0])/tex.height,(d[1]-a[1])/tex.height,(h0-h1)/tex.height]})}
 if(top)K.F.push({P:Array.from({length:n},(_,i)=>P(r1,i,h1)),n:[0,0,1],col:top});const O=(r,h)=>Array.from({length:n},(_,i)=>P(r,i,h));K.S.push({P:O(Math.max(r0,r1),h1),lo:h0});K.hide(O(Math.max(r0,r1),0),h0,h1,O(r0,h0).concat(O(r1,h1)));return K}
// ---- the arc furnace: a round riveted shell on rockers, its domed lid with three graphite electrodes on arms from the mast, light leaking from under the lid, the
// slag door in front, the spout on its left, the control desk on its right; the arcs flash at the electrodes' feet ----
function biArc(v){const K=pvpKit(v,0),R=54,n=20,E=[[10,-17],[-17,0],[10,17]],S_='#6e737b',Sd='#34373e',wr=biTx('af|w',n*17,60,(q,w,h)=>{spR(q,'#4a4e56',0,0,w,h);for(let i=0;i<n*3;i++)spR(q,i%2?'rgba(110,70,44,.28)':'rgba(16,14,20,.3)',(i*37)%w,(i*23)%h,3+i%5,2+i%7);for(let i=0;i<n;i+=2){spR(q,Sd,i*17,0,1.4,h);for(let y=4;y<h;y+=8)spR(q,'#8a9098',i*17+3,y,2,2)}for(const y of[14,33]){spR(q,'#26282e',0,y+7,w,2);spR(q,S_,0,y,w,7);spR(q,'#9aa0a8',0,y,w,1.4);for(let x=4;x<w;x+=8)spR(q,'#34373e',x,y+3,2,2)}const g=q.createLinearGradient(0,0,0,16);g.addColorStop(0,'rgba(255,130,40,.55)');g.addColorStop(1,'rgba(255,90,20,0)');q.fillStyle=g;q.fillRect(0,0,w,16)}),
 hz=(w,h)=>biTx('af|h'+w+'|'+h,w,h,(q,a,b)=>biHaz(q,0,0,a,b,6));
 for(const t of[-30,30])whBox(K,-44,44,t-7,t+7,0,14,'#5a5e66',Sd,{pt:hz(88,14),nt:hz(88,14)});K.layer();
 const mast=()=>{K.box(60,84,-15,15,0,5,'#5a5e66',Sd);whBox(K,64,80,-9,9,5,136,'#6e737b',Sd,{pt:biTx('af|m',16,131,(q,w,h)=>{spR(q,'#3a3d46',0,0,w,h);spR(q,S_,0,0,3,h);spR(q,'#26282e',w-3,0,3,h);for(let y=5;y<h;y+=9)spR(q,'#22242a',5,y,6,4)}),s0:biTx('af|n',18,131,(q,w,h)=>{spR(q,'#454952',0,0,w,h);for(const x of[3,w-5])spR(q,'#8a9098',x,0,2,h);for(let y=6;y<h;y+=10)spR(q,'#2a2c32',7,y,4,3)}),s1:biTx('af|n2',18,131,(q,w,h)=>{spR(q,'#3a3d46',0,0,w,h);for(const x of[3,w-5])spR(q,S_,x,0,2,h);for(let y=6;y<h;y+=10)spR(q,'#22242a',7,y,4,3)})});K.box(62,82,-11,11,136,138,'#8a9098',Sd);K.box(58,66,-23,23,117,128,'#8a9098','#4a4e56')},
 lip=()=>{biX(K,[[-80,50],[-50,40],[-50,46],[-80,54]],-9,9,'#4a4e56','#3a3d46','t');biX(K,[[-80,54],[-50,46],[-50,56],[-80,60]],-9,-6,'#6e737b','#4a4e56','t');biX(K,[[-80,54],[-50,46],[-50,56],[-80,60]],6,9,'#6e737b','#4a4e56','t');biFace(K,[[-80,-6,54.4],[-50,-6,46.4],[-50,6,46.4],[-80,6,54.4]],[-.26,0,1],'#c8501a');biFace(K,[[-79,-2.4,54.8],[-50,-2.4,46.8],[-50,2.4,46.8],[-79,2.4,54.8]],[-.26,0,1],'#ffb02e')};
 biAt(K,58,-1,mast);biAt(K,-56,1,lip);
 biWrap(K,0,0,R-5,12,R,72,n,wr);K.layer();
 // the slag door in the shell's front, a glow round its edge
 K.box(-17,17,R-8,R+3,26,58,'#6e737b',Sd).layer();whBox(K,-13,13,R+3,R+5,29,55,'#5a5e66','#26282e',{pt:biTx('af|d',52,52,(q,w,h)=>{spR(q,'#ff8a2a',0,0,w,h);spR(q,'#ffd84a',0,0,w,2);spR(q,'#26282e',3,3,w-6,h-6);spR(q,'#565b64',4,4,w-8,h-8);spR(q,'#6e737b',4,4,w-8,3);for(const[x,y]of[[8,10],[w-12,10],[8,h-14],[w-12,h-14]])spR(q,'#26282e',x,y,4,4);spR(q,'#26282e',w/2-9,h/2-2,18,5);spR(q,'#8a9098',w/2-9,h/2-2,18,2)})});K.box(-15,15,R-2,R+9,22,26,'#5a5e66',Sd);
 // light under the lid, the lid, its cooling pipes, the ports
 K.layer().cyl(R-3,72,77,'#ffb02e','#ffc83a',n).layer().ring(0,R+3,77,83,'#7a7670','#55524e',0,Math.PI*2,n).layer();twCone(K,0,0,R-1,83,42,92,n,['#6e6a66','#76726d']);K.layer();twCone(K,0,0,42,92,18,98,n,['#7a7670','#827e78']);K.layer().ring(R-8,R-5.4,84,87,'#d8944a','#8a5428',0,Math.PI*2,n);
 for(const[s,t]of E){K.layer().cylAt(s,t,9,92,97,'#ff8a2a','#4a4642',10).cylAt(s,t,6.6,97,98,'#fff2b0','#ffd84a',10)}
 // the electrodes in their clamps, the arms, their cables: the far one first
 for(const[s,t]of E){K.layer().cylAt(s,t,5.2,98,119,'#3a3a42','#2a2a2e',10).layer();K.box(s-9,s+9,t-8,t+8,119,126,'#9aa0a8','#4a4e56').layer().cylAt(s,t,5.2,126,134,'#4a4a52','#2a2a2e',10);K.box(s+9,64,t-3,t+3,120,125,'#7d838c','#4a4e56');K.rod([62,t*.5,135],[s+13,t,126.5],1.6,'#1b191d')}
 biAt(K,58,1,mast,1);biAt(K,-56,-1,lip,1);
 // the control desk
 K.layer();whBox(K,56,82,24,40,0,40,'#e8b02a','#a8740f',{pt:biTx('af|c',52,80,(q,w,h)=>{spR(q,'#c8901a',0,0,w,h);spR(q,'#f0c04a',0,0,w,4);spR(q,'#8f6512',w-6,0,6,h);spR(q,'#16111c',7,16,w-18,14);for(let i=0;i<4;i++)spR(q,['#3aff6a','#ffb02e','#ff3a3a','#3aa8ff'][i],10+i*7,20,4,5);for(let y=40;y<h-12;y+=7)spR(q,'#8f6512',9,y,w-22,2)}),top:biTx('af|ct',32,52,(q,w,h)=>{spR(q,'#e8b02a',0,0,w,h);spR(q,'#26282e',5,7,w-12,h-14);for(let y=11;y<h-14;y+=7)for(let x=9;x<w-12;x+=6)spR(q,y%2?'#c8322a':'#e8e4d8',x,y,3,3)})});
 const M=K.done(138),W3=K.Fr.W3,o=biTake('weldarc',v.x,v.y-30,110);M.also=[biSmoke([v.x-17,v.y,100],.3,{up:56,n:7,r:4,gr:11,a:.4,c:'#cdbfb2'})];
 // the arcs: at the electrodes' feet, in the effect's own rhythm (its light flashes with them); a flicker under the lid all round
 if(o)M.also.push(biLive([v.x-20,M.bb[3]+.4,v.x+20,M.bb[3]+1.4],134,(g,pr)=>{const t=performance.now()/1000,ph=cmH(o.x,o.y,9)*6.283,b=fdWeld(ph,t);if(!b){BIFX.weldarc(o,t);return}const e=E[Math.floor(t*9+ph)%3],p=W3(e[0],e[1],99),q=pr(p[0],p[1],p[2]);g.save();g.translate(q[0]-o.x,q[1]-o.y);BIFX.weldarc(o,t);g.restore();g.save();g.globalAlpha=.5*b;g.strokeStyle='#d8ecff';g.lineWidth=2;g.beginPath();for(let i=0;i<=18;i++){const a=i/18*Math.PI,c=W3(Math.cos(a)*(R-2.6),Math.sin(a)*(R-2.6),75),z=pr(c[0],c[1],c[2]);i?g.lineTo(z[0],z[1]):g.moveTo(z[0],z[1])}g.stroke();g.restore()}));
 return tpLit(M,K,[[0,R-2,75,'#ffb060',50],[0,8,99,'#ff9a4a',34]])}
// ---- the ladle: a great bucket of molten steel hung by its trunnions between two posts on a striped stand; its melt fills the round mouth ----
function biLadle(v){const K=pvpKit(v,0),n=24,B='#4a454e',Bl='#6a646e',Bd='#2c2930',S_='#8a9098',Sd='#34373e',H1=86,wr=biTx('la|w',n*15,72,(q,w,h)=>{spR(q,B,0,0,w,h);for(let i=0;i<n*3;i++)spR(q,i%3?'rgba(16,12,18,.28)':'rgba(150,80,48,.25)',(i*41)%w,(i*29)%h,2+i%6,3+i%9);for(let i=0;i<n;i+=3){spR(q,Bd,i*15,0,1.4,h);for(let y=12;y<h;y+=8)spR(q,'#7a747e',i*15+3,y,1.8,1.8)}for(const y of[24,48]){spR(q,'#1c1a20',0,y+7,w,2);spR(q,'#6e6872',0,y,w,7);spR(q,'#8e8892',0,y,w,1.4);for(let x=3;x<w;x+=9)spR(q,Bd,x,y+3,2,2)}const g=q.createLinearGradient(0,0,0,20);g.addColorStop(0,'rgba(255,110,40,.6)');g.addColorStop(1,'rgba(255,80,20,0)');q.fillStyle=g;q.fillRect(0,0,w,20);
  // runs of metal down its side under the lip (the front: a quarter turn from s)
  const m=w/4;for(const[x,l]of[[-5,38],[1,52],[6,22]]){spR(q,'#8a3a1a',m+x-1,0,4,l);spR(q,'#ff8a2a',m+x,0,2,l-8);spR(q,'#ffd84a',m+x,0,1.4,l*.4)}}),
 hz=(w,h)=>biTx('la|h'+w+'|'+h,w,h,(q,a,b)=>biHaz(q,0,0,a,b,6));
 // the stand: a beam at the back and one in front, skids under the posts
 whBox(K,-68,68,-42,-32,0,8,'#5a5e66',Sd,{pt:hz(136,8),nt:hz(136,8)});whBox(K,-66,66,32,42,0,8,'#5a5e66',Sd,{pt:hz(132,8),nt:hz(132,8)});
 const post=(s,k)=>()=>{whBox(K,s-8,s+8,-46,46,0,8,'#5a5e66',Sd,{s0:hz(92,8),s1:hz(92,8),pt:hz(16,8),nt:hz(16,8)});for(const t of[-34,34])K.rod([s,t,8],[s,t*.28,60],5,'#4a4e56',4.4);whBox(K,s-6,s+6,-10,10,8,96,'#6e737b',Sd,{pt:biTx('la|p',12,88,(q,w,h)=>{spR(q,'#454952',0,0,w,h);spR(q,'#6e737b',0,0,3,h);spR(q,Sd,w-2,0,2,h);for(let y=5;y<h;y+=9)spR(q,'#22242a',5,y,3,3)})});K.box(s-8,s+8,-12,12,54,72,'#e8b02a','#a8740f');if(k<0){const{W3,V3}=K.Fr,c=(a,r)=>W3(s-9,Math.cos(a)*r,63+Math.sin(a)*r),P=[];for(let i=0;i<20;i++)P.push(c(i/20*Math.PI*2,i%2?11:13));K.F.push({P,n:V3(-1,0,0),col:'#7d838c'},{P:Array.from({length:10},(_,i)=>c(i/10*Math.PI*2,4)),n:V3(-1,0,0),col:'#26282e'})}};
 const wheel=()=>{K.rod([-74,12,63],[-74,20,63],3,S_);const{W3,V3}=K.Fr,c=(a,r)=>W3(-74+Math.cos(a)*r,21,63+Math.sin(a)*r);for(let i=0;i<16;i++){const a=i/16*Math.PI*2,b=(i+1)/16*Math.PI*2;K.F.push(...pvvRod(c(a,11),c(b,11),2.2,'#c8322a'))}for(let i=0;i<3;i++)K.F.push(...pvvRod(c(i*2.094+.5,0),c(i*2.094+.5,11),1.6,'#8a231c'))};
 biAt(K,62,-1,post(74,1));biAt(K,-62,1,post(-74,-1));biAt(K,-62,1,wheel);
 K.layer().cyl(40,12,15,Bd,Bd,n).layer();
 // the trunnions, the bucket, its lip in front
 biRound(K,'s',0,63,6,-68,-50,S_,Sd,10);biRound(K,'s',0,63,6,50,68,S_,Sd,10);K.layer();biWrap(K,0,0,41,14,56,H1-6,n,wr);K.layer();
 // the mouth: the far inside of the rim, the melt, the rim, the lip
 K.ring(52,60,H1-6,H1,'#a29ca6','#6a646e',0,Math.PI*2,n,'#a84a22');K.layer();
 {const{W3,V3}=K.Fr,R=53,P=Array.from({length:n},(_,i)=>W3(R*Math.cos(i/n*6.2832),R*Math.sin(i/n*6.2832),H1-4)),tx=biTx('la|m',106,106,(q,w)=>{const m=w/2,g=q.createRadialGradient(m,m,4,m,m,m);g.addColorStop(0,'#fff2b0');g.addColorStop(.34,'#ffd84a');g.addColorStop(.72,'#ff9a2a');g.addColorStop(.92,'#e0601a');g.addColorStop(1,'#a83a16');q.fillStyle=g;q.fillRect(0,0,w,w);for(let i=0;i<34;i++){const a=i*2.4,r=m*(.35+.6*((i*7)%11)/11);spR(q,i%3?'rgba(150,50,20,.4)':'rgba(255,240,190,.5)',m+Math.cos(a)*r-4,m+Math.sin(a)*r,5+i%4*2,2)}});
  K.F.push({P,n:[0,0,1],col:'#ff9a2a',tex:tx,bare:1,O:W3(-R,-R,H1-4),Ua:V3(1,0,0),Va:V3(0,1,0)})}
 K.layer();K.ring(53,60,H1-6,H1,'#a29ca6','#6a646e',.36,Math.PI-.36,16,'#6a646e');K.layer();
 biX(K,[[-13,H1-14],[13,H1-14],[15,H1],[-15,H1]],54,72,['#3a353e','#5a545e','#5a545e','#5a545e'],'#6a646e','t');K.layer();biFace(K,[[-9,50,H1+.3],[9,50,H1+.3],[7,71,H1+.3],[-7,71,H1+.3]],[0,0,1],'#c8501a');K.layer();biFace(K,[[-6,50,H1+.5],[6,50,H1+.5],[4,68,H1+.5],[-4,68,H1+.5]],[0,0,1],'#ffb02e');
 for(const s of[-1,1])biBit(K,s*12-2.6,s*12+2.6,55,72,H1,H1+4,'#8e8892','#5a545e');
 biAt(K,62,1,post(74,1),1);biAt(K,-62,-1,post(-74,-1),1);biAt(K,-62,-1,wheel,1);
 const M=K.done(96),W3=K.Fr.W3,o=biTake('molten',v.x,v.y-30,110),p=W3(0,0,H1-4);if(o)M.also=[biLive([v.x-50,M.bb[3]+.4,v.x+50,M.bb[3]+1.4],96,(g,pr)=>biMelt(g,pr,o,p[0],p[1],H1-4,51))];if(biTake('smoke',v.x,v.y+60,70))(M.also=M.also||[]).push(biSmoke([v.x,v.y-14,H1+8],.6,{up:74,n:7,r:8,gr:18,a:.26,c:'#e0c4a8',dx:14}));return tpLit(M,K,[[0,0,H1,'#ff8a3a',120]])}
// molten metal in a round mouth seen from above (radius R at h over the ground at x, y): bright patches drift over it, crusts of slag, bubbles that rise, swell and pop
// with a splash and a blub, embers going up. The `molten` effect's rhythm (its flat drawing lies on a flat picture's narrow ellipse)
function biMelt(g,pr,o,x,y,h,R){const t=performance.now()/1000,S=fdSt(o),k=1/(1-h/1000),at=(dx,dy,dh)=>pr(x+dx,y+dy,h+(dh||0)),el=(dx,dy,rx,ry,c,a,dh)=>{const q=at(dx,dy,dh);g.globalAlpha=a;g.fillStyle=c;g.beginPath();g.ellipse(q[0],q[1],rx*k,ry*k,0,0,7);g.fill()},F=[];g.save();
 g.save();g.beginPath();{const q=pr(x,y,h+4);g.arc(q[0],q[1],(R+1)*k,0,7)}g.clip();
 for(let i=0;i<6;i++)el(Math.sin(t*.4+i*1.7)*R*.62,Math.cos(t*.33+i*2.3)*R*.62,8+i%3*4,5+i%3*2,'#fff2b0',.26+.12*Math.sin(t*2+i));
 for(let i=0;i<5;i++)el(Math.sin(t*.21+i*2.1+1)*R*.7,Math.cos(t*.17+i*1.3)*R*.7,6+i*1.6,2.6+i%2,'#9a3a1a',.42);
 for(let i=0;i<8;i++){const big=i==0,T=big?5.5+cmR(o,i,70)*3:1.5+cmR(o,i,70)*2.2,u=(t+cmR(o,i,71)*T)/T,m=Math.floor(u),f=u-m,a=cmH(m,i+o.x,81)*6.283,d=Math.sqrt(cmH(m,i+o.y,82))*(big?.4:.82)*R,bx=Math.cos(a)*d,by=Math.sin(a)*d,br=big?10+cmH(m,i,83)*4:3+cmH(m,i,83)*4.5;
  if(f<.78){const r=br*f/.78;if(r<.8)continue;el(bx,by,r+1.2,r+1.2,'#e0601a',1);el(bx,by,r,r,'#ffd84a',1,r*.4);el(bx-r*.3,by-r*.3,r*.34,r*.26,'#fff6d0',1,r*.6)}
  else{const q=(f-.78)/.22;if(S.b[i]!==m){S.b[i]=m;if(mode=='play'&&(big||br>5)&&typeof sfx=='function')sfx('blub',x+bx,y+by,big?.8:.45,.12)}const c=at(bx,by);g.globalAlpha=1-q;g.strokeStyle='#fff2b0';g.lineWidth=1.4;g.beginPath();g.arc(c[0],c[1],br*(1+q*1.5)*k,0,7);g.stroke();F.push([bx,by,br,q,m,i,big])}}
 g.restore();
 for(const[bx,by,br,q,m,i,big]of F){const n=big?9:4,H=big?46:br*3.4;for(let j=0;j<n;j++){const a=cmH(m,j+i*10,84)*6.283,sp=(.4+cmH(m,j,85))*(big?26:br*2.4)*q,c=at(bx+Math.cos(a)*sp,by+Math.sin(a)*sp,Math.max(0,Math.sin(Math.PI*Math.min(1,q*1.05))*H*(.5+cmH(m,j,86)*.5)));g.globalAlpha=1-q*q;g.fillStyle=j%3?'#ffb02e':'#fff2b0';g.fillRect(Math.round(c[0]),Math.round(c[1]),big?3:2,big?3:2)}}
 for(let i=0;i<14;i++){const f=(t*(.25+cmR(o,i,90)*.2)+cmR(o,i,91))%1,a=cmR(o,i,92)*6.283,d=Math.sqrt(cmR(o,i,93))*R*.85,c=at(Math.cos(a)*d+Math.sin(t*2+i)*4,Math.sin(a)*d,f*88);g.globalAlpha=(1-f)*.9;g.fillStyle=i%3?'#ff8a2a':'#ffd84a';g.fillRect(Math.round(c[0]),Math.round(c[1]),i%4?1.4:2.4,i%4?1.4:2.4)}g.restore()}
s2Own('foundry',{arcfurn:[biArc,60,{bs:[[-56,-84,56,-36],[-42,-103,42,-17],[-24,-115,24,0],[58,-76,85,-18]]}],ladle:[biLadle,72,{bs:[[-82,-118,82,-26],[-38,-126,38,-118],[-20,-132,20,-126],[-26,-26,26,-2]],s:1}]});
// ---- the heavy forklift, half again the size of the warehouse's: its forks to the west (var: empty, a bundle of beams across them, a coil), the mast with its
// chains, a guard over the driver, the engine, a striped counterweight ----
function biFork(v){const o=v.o||{},vr=o.vr!=null?o.vr:.1,ld=vr<.34?0:vr<.67?1:2,K=pvpKit(v,160),Y='#e8b02a',Yl='#f4c650',Yd='#a8740f',G='#3a3d46',Bk='#1d1b20',S_='#5a5e66',W=20,
 side=k=>biTx('bf|s'+k,168,56,(q,w,h)=>{spR(q,Y,0,0,w,h);spR(q,Yl,0,0,w,4);spR(q,Yd,0,h-8,w,8);spR(q,'#c8901a',118,0,50,h);spR(q,'#8f6512',118,0,2,h);for(const x of[18,124]){q.fillStyle='#16131a';q.beginPath();q.arc(x,h-2,37,0,7);q.fill()}spR(q,'#26282e',60,h-18,34,14);for(let x=62;x<92;x+=6)spR(q,'#5a5e66',x,h-17,2,12);spPix(q,'IRON 16',58,14,'#26232b',2);for(let x=134;x<164;x+=7)spR(q,'#8f6512',x,6,3,10);spR(q,'#e8e4d8',58,28,22,2)});
 // the forks with their load, the carriage, the mast: two orders, from the west and from the east
 const forks=()=>{for(const t of[-10,10])K.box(3,62,t-2.6,t+2.6,2.4,5,'#8a9098',G)},load=()=>{if(ld==1){for(let r=0,i=0;r<2;r++){K.layer();for(let j=0;j<4;j++,i++){const s=16+j*10.4,l=48+(biR(o,i)-.5)*8,h=5+r*11,c=i%5==1?'#84705f':['#7d838c','#747a84','#868c95'][i%3];
    const sd=biTx('bfb|'+c,96,22,(q,a,b)=>{spR(q,pcSh(c,.6),0,0,a,b);spR(q,c,0,0,a,4);spR(q,pcSh(c,1.2),0,0,a,1);spR(q,c,0,b-4,a,4)}),en=biTx('bfe|'+c,20,22,(q,a,b)=>{spR(q,'#24262c',0,0,a,b);spR(q,pcSh(c,1.12),0,0,a,4);spR(q,pcSh(c,1.12),0,b-4,a,4);spR(q,pcSh(c,1.12),a/2-2,0,4,b)});whBox(K,s-4.7,s+4.7,-l,l,h,h+11,pcSh(c,1.16),c,{s0:sd,s1:sd,nt:en,pt:en})}}
   K.layer();for(const t of[-30,30])K.box(10.6,52.4,t-1.2,t+1.2,27,27.8,'#c8901a','#8a6010').box(10,10.8,t-1.2,t+1.2,5,27.6,'#c8901a','#8a6010')}
  else if(ld==2){for(const s of[14,46])K.box(s-3,s+3,-15,15,5,11,BIK.wood,BIK.wd);K.layer();biCoilAt(K,30,-15,15,24,30);K.layer();biStraps(K,30,-15,15,24,30,[.5,1.57,2.64])}},
  car=()=>{K.box(61,65,-19,19,2.4,30,S_,G);K.layer();for(const t of[-17,-8.5,0,8.5,17])K.rod([63,t,30],[63,t,64],2,'#4a4e56');K.rod([63,-18,64],[63,18,64],2.6,S_)},
  mast=()=>{for(const t of[-13.5,13.5])K.box(67,75,t-2.6,t+2.6,0,108,'#6e737b',G);K.layer();for(const t of[-8.4,8.4])K.box(66,72,t-1.8,t+1.8,3,103,'#8a9098','#4a4e56');for(const t of[-4,4])K.rod([70,t,4],[70,t,66],3.4,G).rod([70,t,66],[70,t,98],2,'#c8ccd0');for(const t of[-6,6])K.rod([66,t,30],[66,t,98],1.2,'#26282e');K.layer();K.box(66,75,-16,16,104,109,'#6e737b',G);K.box(67,74,-13,13,52,56,S_,G)};
 biAt(K,70,1,()=>{forks();K.layer();load();K.layer();car();K.layer();mast()});
 // far wheels, the body with its wells, what stands on it, the near wheels
 for(const[s,R]of[[85,17],[138,15]])whWheel(K,s,-W-4.4,-W,R,R,-1,Bk,'#8a8f98',16);K.layer();
 whBox(K,76,160,-W,W,9,40,Y,Yd,{nt:side(1),pt:side(1),s1:biTx('bf|r',40,62,(q,w,h)=>biHaz(q,0,0,w,h,8)),top:biTx('bf|t',40,84,(q,w,h)=>{spR(q,Y,0,0,w,h);spR(q,'#26282e',5,3,30,34);for(let y=6;y<36;y+=5)spR(q,'#3a3d46',6,y,28,2);spR(q,'#c8901a',0,58,w,h)})});K.layer();
 whBox(K,137,160,-W,W,40,57,'#c8901a','#8f6512',{s1:biTx('bf|r2',40,34,(q,w,h)=>{spR(q,'#8f6512',0,0,w,h);for(let y=8;y<28;y+=5)spR(q,'#26282e',9,y,22,3);spR(q,'#e8322a',2,6,5,6);spR(q,'#e8322a',w-7,6,5,6)})});K.box(76,82,-W+1,W-1,40,54,G,Bk);
 whBox(K,116,138,-15,15,40,58,Y,Yd,{top:biTx('bf|h',30,22,(q,w,h)=>{spR(q,Y,0,0,w,h);spR(q,Yl,0,0,w,2);for(let y=6;y<h-3;y+=4)spR(q,'#8f6512',6,y,18,2)})});K.box(100,114,-9,9,40,46,'#2a262e',Bk);K.layer();K.box(111,115,-9,9,46,64,'#34303a',Bk);
 K.rod([83,0,50],[92,0,58],2.4,G);{const{W3}=K.Fr,c=a=>W3(92+Math.sin(a)*2.6,Math.cos(a)*6,58+Math.sin(a)*4.6);for(let i=0;i<10;i++)K.F.push(...pvvRod(c(i/10*6.2832),c((i+1)/10*6.2832),1.8,Bk))}for(const t of[4,8])K.rod([84,t,50],[88,t,60],1.4,'#8a9098').box(87,89.4,t-1.2,t+1.2,60,62.4,'#c8322a','#7a1f19');
 // the guard over the driver, its two lamps, the beacon
 K.layer();for(const t of[-17,17]){K.rod([80,t,52],[86,t,92],2.8,G).rod([134,t,57],[128,t,92],2.8,G)}K.layer();for(let s=90;s<128;s+=7.4)K.box(s-1.4,s+1.4,-17,17,92,94,S_,G);for(const t of[-17,17])K.box(84,130,t-1.8,t+1.8,92,95,S_,G);for(const s of[84,128])K.box(s-1.6,s+2,-17,17,92,95,S_,G);
 K.layer();for(const t of[-13,13])K.box(82,86,t-3,t+3,86,91,G,Bk);K.cylAt(124,0,3,95,96.4,G,Bk,8).cylAt(124,0,2.4,96.4,101,'#ffb84a','#e07a1a',8);
 K.layer();for(const[s,R]of[[85,17],[138,15]])whWheel(K,s,W,W+4.4,R,R,1,Bk,'#8a8f98',16);
 biAt(K,70,-1,()=>{mast();K.layer();car();K.layer();forks();K.layer();load()},1);
 return K.done(109)}
s2Own('foundry',{bigfork:[biFork,26,o=>{const v=o.vr!=null?o.vr:.5;return v>=.34&&v<.67?{bs:[[-80,-51,80,-1],[-70,-76,-26,24]],s:1}:{b:[-80,-51,80,-1],s:1}}]});

// ================= over people's heads: cranes, lamps, signs =================
// Drawn over everyone (ov), gone with the roof over it (ur), solid until somebody's picture is behind it on the screen, then see-through. (The engine's own
// fade asks who stands under the piece on the ground; a thing hung this high is drawn 40 to 100 px north of that.) B: the boxes [x0,y0,x1,y1,h0,h1] to ask about
function biOver(M,h0,o){o=o||{};M.ov=1;M.oz=o.z;M.ur=o.ur===0?0:1;M.h0=h0;M.shadow=()=>{};const[a,b,e,f]=M.bb,B=o.B||[[a,b,e,f,h0,M.H]],mn=o.mn||.3,mz=o.mz||.45,pd=o.pd||6;M.oB=B;
 M.ovf=()=>{const cx=cam.x+W/2,cy=cam.y+H/2+PVK;let r=1;for(const q of B){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const h of[q[4],q[5]]){const s=1/(1-h/PVZ);x0=Math.min(x0,cx+(q[0]-cx)*s);x1=Math.max(x1,cx+(q[2]-cx)*s);y0=Math.min(y0,cy+(q[1]-cy)*s);y1=Math.max(y1,cy+(q[3]-cy)*s)}
   const at=(e,k)=>e.x+11*k+pd>x0&&e.x-11*k-pd<x1&&e.y+20*k+pd>y0&&e.y-26*k-pd<y1;for(const p of PL)if(p&&!p.dead&&at(p,1))return mn;if(r>mz)for(const z of zs)if(z.hp>0&&at(z,Math.max(1,(ZT[z.t]&&ZT[z.t].r||12)/12))){r=mz;break}}return r};return M}
// a plate with a picture on it that is see-through where the picture is (lattice): upright along s at t, or lying at a height (flat)
function biLattice(K,tx,s0,s1,t,h0,h1){const{W3,V3}=K.Fr,w=tex=>(s1-s0)/tex.width;for(const n of[1,-1])K.F.push({P:n>0?[W3(s0,t,h0),W3(s1,t,h0),W3(s1,t,h1),W3(s0,t,h1)]:[W3(s1,t,h0),W3(s0,t,h0),W3(s0,t,h1),W3(s1,t,h1)],n:V3(0,n,0),col:'rgba(0,0,0,0)',bare:1,tex:tx,O:W3(s0,t,h1),Ua:V3(w(tx),0,0),Va:[0,0,-(h1-h0)/tx.height]});return K}
function biLatticeH(K,tx,s0,s1,t0,t1,h){const{W3,V3}=K.Fr;K.F.push({P:[W3(s0,t0,h),W3(s1,t0,h),W3(s1,t1,h),W3(s0,t1,h)],n:[0,0,1],col:'rgba(0,0,0,0)',bare:1,tex:tx,O:W3(s0,t0,h),Ua:V3((s1-s0)/tx.width,0,0),Va:V3(0,(t1-t0)/tx.height,0)});return K}
// a hook block on its cables: from h1 (the hoist) down to its hook at h0
function biHook(K,s,t,h0,h1){for(const[a,b]of[[-4,-2.4],[4,-2.4],[-4,2.4],[4,2.4]])K.rod([s+a,t+b,h0+17],[s+a*.8,t+b,h1],1,'#1b191d');K.layer();whBox(K,s-7,s+7,t-5,t+5,h0+7,h0+18,'#e8b02a','#a8740f',{pt:biTx('hk',28,22,(q,w,h)=>biHaz(q,0,0,w,h,5)),nt:biTx('hk',28,22,(q,w,h)=>biHaz(q,0,0,w,h,5))});K.rod([s,t,h0+7],[s,t,h0+3],3,'#5a5e66').rod([s,t,h0+3],[s+3.4,t,h0],2.6,'#8a9098').rod([s+3.4,t,h0],[s-2,t,h0-2],2.4,'#8a9098');return K}
// a bundle of beams hanging in two slings from a hook at (s, t, hk): n side by side, rows high, along s (ax 's') or along t
function biHung(v,ax,L,h,n,rows,hk,seed){const K=pvpKit(ax=='t'?{...v,a:v.a+Math.PI/2}:v,0),C=['#7d838c','#747a84','#868c95'],W2=n*8/2;for(let r=0,i=0;r<rows;r++){K.layer();for(let j=0;j<n;j++,i++){const j0=(cmH(seed,i,7)-.5)*8;biBeam(K,-L+j0,L+j0,-W2+4+j*8,h+r*9,7.4,9,i%4==2?'#84705f':C[i%3])}}
 const top=h+rows*9;K.layer();for(const s of[-L*.62,L*.62]){biBit(K,s-1.2,s+1.2,-W2-.6,W2+.6,top,top+.8,'#1f2f4a','#16111c');biBit(K,s-1.2,s+1.2,W2+.2,W2+1,h-1,top,'#2f5a9a','#24467a');for(const t of[-W2,W2])K.rod([s,t,top],[0,0,hk],1.6,t<0?'#24467a':'#2f5a9a')}return K.done(hk)}
// ---- the bridge crane (bcrane): two box girders across the truck bay on end trucks, the hoist's trolley on top of them, the hook, a work light; var 0.5 and up:
// beams in slings over the flatbed below. It runs on two runway beams along the whole bay, on brackets from the pillars and from the wall ----
function biBcrane(v){const o=v.o||{},K=pvpKit(v,0),Y='#e8b02a',Yl='#f4c650',Yd='#a8740f',G='#3a3d46',S_='#6e737b',L=271,H0=110,H1=129,
 sd=biTx('bc|s',L*4-40,38,(q,w,h)=>{spR(q,Y,0,0,w,h);spR(q,Yl,0,0,w,3);spR(q,Yd,0,h-7,w,7);for(let x=80;x<w-60;x+=80)spR(q,'#c8901a',x,3,3,h-10);biHaz(q,0,4,72,h-12,9);biHaz(q,w-72,4,72,h-12,9);for(const x of[Math.round(w*.2),Math.round(w*.7)]){spR(q,Y,x-10,3,130,h-11);spPix(q,'10 TON',x,5,'#26232b',5)}}),
 tp=biTx('bc|t',12,L*2-20,(q,w,h)=>{spR(q,'#f0c04a',0,0,w,h);spR(q,Yl,0,0,2,h);spR(q,'#c8901a',w-2,0,2,h);spR(q,'#5a5e66',w/2-1.6,0,3.2,h);for(let y=20;y<h;y+=40)spR(q,'#c8901a',0,y,w,1.6)});
 for(const s of[-L,L]){for(const t of[-31,31])biRound(K,'s',t,108,5,s-3,s+3,'#26282e','#3a3d44',10);K.layer();whBox(K,s-8,s+8,-42,42,110,122,S_,G,{pt:biTx('bc|e',16,12,(q,w,h)=>biHaz(q,0,0,w,h,4)),nt:biTx('bc|e',16,12,(q,w,h)=>biHaz(q,0,0,w,h,4))})}
 K.layer();biHook(K,0,0,94,H1-2);K.layer();for(const t of[-17,17])whBox(K,-L+10,L-10,t-6,t+6,H0,H1,Y,Yd,{pt:sd,nt:sd,top:tp});
 K.layer();for(const s of[-L+16,L-16])K.box(s-5,s+5,-11,11,H0+4,H1-2,Y,Yd);
 // the trolley: its frame, the drum with its cable, motor and gearbox
 K.layer().box(-27,27,-25,25,H1+.6,H1+3,'#4a4e56',G);K.layer();biRound(K,'s',-6,H1+6.6,4.2,-18,10,'#8a9098','#5a5e66',10);K.box(12,24,-13,3,H1+3,H1+10,'#2f62b8','#1e4180');K.box(-25,-19,-12,2,H1+3,H1+10,'#5a5e66',G);K.box(-20,20,8,20,H1+3,H1+7.5,'#6e737b',G);K.layer();for(const t of[-22,22])for(const s of[-22,22])K.box(s-4,s+4,t-2,t+2,H1,H1+4,'#26282e','#1b191d');
 const M=biOver(K.done(139),92,{B:[[v.x-L,v.y-24,v.x+L,v.y+24,H0,138]]});M.also=[];
 if((o.vr!=null?o.vr:.5)>=.5){const A=biHung(v,'t',66,64,3,1,94,o.x||7);M.also.push(biOver(A,62,{z:0}))}
 // the runways, in lengths (each fades for itself); they end short of the south wall, which would hide the rest of them
 for(const sg of[-1,1]){const x=v.x+sg*L,y0=566,y1=1692,n=5,l=(y1-y0)/n;for(let i=0;i<n;i++){const cy=y0+l*(i+.5),R=pvpKit({x,y:cy,a:Math.PI/2},0);
   for(const q of (sg<0?[687,967,1287,1587]:[620,840,1060,1280,1500,1690]))if(q>=cy-l/2&&q<cy+l/2)R.box(q-cy-5,q-cy+5,sg<0?3:-16,sg<0?12:-3,88,95,'#5a5e66','#3a3d46');R.layer();biBeam(R,-l/2,l/2,0,94,11,9,'#8a7a4a');R.layer().box(-l/2,l/2,-1.8,1.8,103,104.4,'#b4bac2','#5a5e66');if(i==n-1)R.layer().box(l/2-5,l/2,-6,6,94,110,'#c8322a','#7a1f19');M.also.push(biOver(R.done(105),88,{z:1}))}}
 return tpLit(M,K,[[-20,22,H0,'#fff2c8',30],[20,22,H0,'#fff2c8',30]])}
// ---- the yard crane (ycrane): a lattice girder between the two legs (cranefoot, on the rails), the hoist on top, its hook, beams in slings over the gravel ----
function biYcrane(v){const o=v.o||{},K=pvpKit(v,0),Y='#e8b02a',Yl='#f4c650',Yd='#a8740f',G='#3a3d46',L=290,H0=134,H1=156,T=13,c=-28,
 lt=biTx('yc|l',L*2,40,(q,w,h)=>{q.strokeStyle='#8f6512';q.lineWidth=6;const Z=()=>{q.beginPath();for(let x=0,i=0;x<=w+20;x+=20,i++)i?q.lineTo(x,i%2?2:h-2):q.moveTo(x,i%2?2:h-2);q.stroke()};Z();q.strokeStyle='#d8a02a';q.lineWidth=3.6;Z()}),
 lh=biTx('yc|h',L*2,30,(q,w,h)=>{q.strokeStyle='#8f6512';q.lineWidth=5;const Z=()=>{q.beginPath();for(let x=0,i=0;x<=w+29;x+=29,i++)i?q.lineTo(x,i%2?0:h):q.moveTo(x,i%2?0:h);q.stroke()};Z();q.strokeStyle='#e8b02a';q.lineWidth=3;Z();for(let x=0;x<w;x+=58)spR(q,'#c8901a',x,0,3,h)});
 // the hook (it hangs under everything), the far side, the bottom, the near side, the top
 biHook(K,c,0,112,H0);K.layer();
 for(const t of[-T,T])K.box(-L,L,t-2.4,t+2.4,H0,H0+5,Y,Yd);biLatticeH(K,lh,-L,L,-T,T,H0+2);K.layer();biLattice(K,lt,-L,L,-T,H0+4,H1-3);K.layer();biLattice(K,lt,-L,L,T,H0+4,H1-3);K.layer();biLatticeH(K,lh,-L,L,-T,T,H1);
 for(const t of[-T,T])K.box(-L,L,t-2.4,t+2.4,H1-4,H1+1,Yl,Yd);for(const s of[-L,L])K.box(s-4,s+4,-T-3,T+3,H0,H1+1,'#3a3d46','#26282e');K.layer();
 // name boards on the near side, the walkway's rail on the far one
 whBox(K,60,196,T+2.6,T+3.6,H0+4,H1-1,'#26232b','#16111c',{pt:biTx('yc|n',272,34,(q,w,h)=>{spR(q,'#26232b',0,0,w,h);spR(q,Y,2,2,w-4,2);spR(q,Y,2,h-4,w-4,2);spPix(q,'BLACK IRON',38,9,'#f4c650',5)})});
 K.layer().box(c-32,c+32,-T-6,T+6,H1+1,H1+4,'#4a4e56',G);K.layer();whBox(K,c-30,c+30,-T-3,T+3,H1+4,H1+17,'#6e737b','#3a3d46',{pt:biTx('yc|t',120,26,(q,w,h)=>{spR(q,'#4a4e56',0,0,w,h);spR(q,'#8a9098',0,0,w,2);for(let x=8;x<w-40;x+=8)spR(q,'#26282e',x,7,4,12);biHaz(q,w-32,4,28,h-8,5)})});K.layer().box(c-20,c+4,-8,8,H1+17,H1+20,'#2a2c32','#1b191d');
 const M=biOver(K.done(H1+20),110,{ur:0,B:[[v.x-L,v.y-T-3,v.x+L,v.y+T+3,H0,H1+1],[v.x+c-32,v.y-T-6,v.x+c+32,v.y+T+6,112,H1+20]]});M.shadow=M.shD;M.also=[];
 if((o.vr!=null?o.vr:.5)>=.5){const A=biOver(biHung({...v,x:v.x+c},'s',78,86,3,2,112,o.x||9),84,{ur:0});M.also.push(A);const f=M.shadow;M.shadow=g=>{f(g);A.shD(g)}}return tpLit(M,K,[[c-24,T+4,H0+4,'#fff2c8',34],[c+24,T+4,H0+4,'#fff2c8',34]])}
// ---- a leg of the yard crane (cranefoot): two wheeled bogies on the rail, joined, and an A of box legs up to the girder; a ladder on it ----
function biLeg(v){const K=pvpKit(v,0),Y='#e8b02a',Yl='#f4c650',Yd='#a8740f',G='#3a3d46',Bk='#26282e',hz=biTx('cl|h',56,24,(q,w,h)=>biHaz(q,0,0,w,h,6)),e=biTx('cl|e',36,24,(q,w,h)=>{biHaz(q,0,0,w,h,6)});
 for(const t of[-44,44])for(const u of[-8.5,8.5])biRound(K,'s',t+u,6,6,-6,6,Bk,'#5a5e66',12);K.layer();for(const t of[-44,44])whBox(K,-9,9,t-16,t+16,7,19,Y,Yd,{s0:hz,s1:hz,pt:e,nt:e});K.layer().box(-6,6,-52,52,19,25,Y,Yd).layer();
 const leg=(t0,t1)=>K.rod([0,t0,24],[0,t1,130],9.5,Y,8);leg(-42,-12);K.layer();for(const[h,t]of[[52,34],[84,25]])K.rod([0,-t,h],[0,t,h],4.4,'#c8901a');K.rod([0,-34,52],[0,25,84],3,'#c8901a').rod([0,34,52],[0,-25,84],3,'#c8901a');K.layer();leg(42,12);K.layer();
 // the ladder up the near leg's outside
 for(const s of[7,13])K.rod([s,44,22],[s,15,128],1.4,'#8a9098');for(let i=1;i<12;i++){const f=i/12;K.rod([7,44-29*f,22+106*f],[13,44-29*f,22+106*f],1.2,'#8a9098')}
 K.layer().box(-11,11,-19,19,128,134,Yl,Yd);return K.done(135)}
// ---- a high-bay lamp (highbay): a spun reflector under its ballast, hung from the roof on a rod; the failing one (highbayf) hangs crooked, half dark ----
function biBay(bad){return v=>{const o=v.o||{},K=pvpKit(v,0),h=112,LC=pcCol(o.c,PKLT),A=bad?['#8a8f96','#6e737b','#9aa0a8']:['#b4b9c0','#8f959d','#c8ccd2'],dx=bad?3:0;
 K.rod([0,0,h+22],[0,0,BIH-2],1.6,'#26282e').box(-7,7,-7,7,BIH-3,BIH-1.4,'#5a5e66','#3a3d46');K.layer().cylAt(dx,bad?1:0,14.6,h,h+1.8,bad?'#7a7468':LC,bad?'#5a564e':LC,16).layer();
 {const{W3,V3}=K.Fr,n=16,P=(r,i,hh,x)=>{const a=i/n*Math.PI*2;return W3(x+r*Math.cos(a),r*Math.sin(a)+(bad?x*.3:0),hh)};for(const[r0,h0,x0,r1,h1,x1]of[[14.6,h+1.8,dx,8,h+10,dx*.5],[8,h+10,dx*.5,5.4,h+13,0]])for(let i=0;i<n;i++){const m=(i+.5)/n*Math.PI*2;K.F.push({P:[P(r0,i,h0,x0),P(r0,i+1,h0,x0),P(r1,i+1,h1,x1),P(r1,i,h1,x1)],n:V3(Math.cos(m)*.75,Math.sin(m)*.75,.66),col:A[i%3]})}}
 K.layer().cylAt(0,0,5.6,h+12.6,h+21,bad?'#5a5e66':'#7a8088','#3a3d46',10).layer().cylAt(0,0,2.4,h+21,h+23,'#8a9098','#5a5e66',8);const M=biOver(K.done(BIH-1.4),h,{pd:3});return bad?M:tpLit(M,K,[[0,2,h,LC,40]])}}
// ---- a round ceiling light in the offices (ceillight; ceilflk: a failing one) ----
function biCeil(bad){return v=>{const o=v.o||{},K=pvpKit(v,0),LC=pcCol(o.c,PKLT);K.cylAt(0,0,9.4,96,99,'#d8dce2','#8a9098',14).layer().cylAt(0,0,7.4,92.6,96,bad?'#a8a294':LC,bad?'#8a8478':LC,14).layer().cylAt(0,0,3,99,99.8,'#a8aeb6','#6e737b',8);const M=biOver(K.done(100),92,{pd:2});return bad?M:tpLit(M,K,[[0,1,93,LC,30]])}}
// ---- a department's sign (hsign: its words on its colour): a steel board on two chains from the roof, hanging straight down ----
function biSign(v){const o=v.o||{},c=cmCol(o.c,'#c0392b'),t=(cmTxt(o.tx,18)||'FORGE').toUpperCase(),K=pvpKit(v,0),W_=158,h0=92,BH=38,fc=biTx('sg|'+c+'|'+t,W_*2,BH*2,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);biHaz(q,3,3,w-6,h-6,9);spR(q,'#16111c',20,3,w-40,h-6);spR(q,c,23,6,w-46,h-12);spR(q,pcSh(c,1.22),23,6,w-46,3);spR(q,pcSh(c,.76),23,h-10,w-46,4);kpText(q,t,w/2,h/2+1,w-62,42,'#f6f4ee',null,'rgba(0,0,0,.4)');for(const x of[9,w-13])for(const y of[8,h-12])spR(q,'#c8ccd2',x,y,4,4)}),
 bk=biTx('sg|b|'+c,W_,BH,(q,w,h)=>{spR(q,'#4a4e56',0,0,w,h);for(const x of[24,w-28])spR(q,'#5e636c',x,0,4,h)});for(const s of[-W_/2+20,W_/2-20])for(let h=h0+BH;h<BIH-3;h+=3.6)K.rod([s,0,h],[s,0,h+2.6],h%7<3.5?1.3:2.2,'#9aa0a8');K.box(-W_/2+10,W_/2-10,-1.6,1.6,BIH-3,BIH-1,'#5a5e66','#3a3d46');K.layer();
 whBox(K,-W_/2,W_/2,-1.6,1.6,h0,h0+BH,'#6e737b','#26282e',{pt:fc,nt:bk});return biOver(K.done(BIH-1),h0-2)}
s2Own('foundry',{bcrane:[biBcrane,30],ycrane:[biYcrane,20],cranefoot:[biLeg,34,{b:[-11,-95,11,27],s:1}],highbay:[biBay(0),15],highbayf:[biBay(1),15],ceillight:[biCeil(0),9],ceilflk:[biCeil(1),9],hsign:[biSign,0]});
for(const k of['bcrane','ycrane','hsign'])PVVPM[BIM][k].hung=1;   // (their flat overlay picture is left out: kit-effects.js, cmFxData)

// ================= the hall: how high it is, what hangs over what =================
// after the engine has put the view together (pvMake): the hall's own walls stand BIH high (its people doors stay 80: w.dh), and what hangs overhead is drawn
// from the lowest to the highest (the crane's load, its runways, the crane, the lamps, smoke), not by how far south each is
const biHall=w=>w.x0>=950&&w.x1<=3090&&w.y0>=550&&w.y1<=1730;
// a skylight over the hall: steel glazing bars, panes lit by the lamps below, some of them grimy or painted over
function biSky(f,he){const w=f.w,d=f.h,K=pvpKit({x:f.x+w/2,y:f.y+d/2,a:0},0),n=Math.max(2,Math.round(d/20)),m=Math.max(2,Math.round(w/20)),C=['#ffeec2','#fbe4ae','#ffeec2','#f0d59a','#c9b07a','#ffeec2','#5a5f66'];K.box(-w/2,w/2,-d/2,d/2,he,he+5,'#7a7f87','#5a5e66').layer();
 for(let i=0;i<m;i++)for(let j=0;j<n;j++){const s0=-w/2+3+(w-6)*i/m,s1=-w/2+3+(w-6)*(i+1)/m,t0=-d/2+3+(d-6)*j/n,t1=-d/2+3+(d-6)*(j+1)/n;K.box(s0+.9,s1-.9,t0+.9,t1-.9,he+5,he+7,C[Math.floor(cmH(f.x+i*7,f.y+j*11,31)*C.length)],'#8a8f96')}return K.done(he+7)}
// the hall's rooftop: its units (the map's rtu boxes: perspective-flatroof.js), each a model of its own so that only those near the screen are painted, and a
// stack with a rain cap over every flue below
function biRoofTop(r,FL){const L=[];for(const f of r.RT||[])L.push(f.o&&f.o.k=='sky'?biSky(f,r.he):pvFlatModel({box:r.box,f:r.f,he:r.he,RT:[f],ph:r.ph}));
 for(const[x,y,q]of FL){const K=pvpKit({x,y,a:0},0),h=r.he,H=h+(q>8?40:28);K.cyl(q+7,h,h+3,'#5a5e66','#3a3d46',14).layer();twCone(K,0,0,q+5,h+3,q+.8,h+9,14,['#6e737b','#5e636c']);K.layer().cyl(q,h+9,H,'#4a4e56','#868b94',14);for(const u of[.3,.7]){const z=h+9+(H-h-9)*u;K.ring(q,q+.9,z,z+2.2,'#a8aeb6','#6e737b',0,Math.PI*2,14)}K.layer().ring(q-2.4,q+1.4,H-3,H,'#5a5e66','#3a3d46',0,Math.PI*2,14,'#17151b').disc(q-2.2,H-2.4,'#17151b',14);for(let i=0;i<3;i++){const a=i*2.094+.5;K.rod([Math.cos(a)*(q+22),Math.sin(a)*(q+22),h],[Math.cos(a)*q,Math.sin(a)*q,H-9],.9,'#4a4e56')}L.push(K.done(H))}
 r.M={H:46,draw:(g,c,Z,pr)=>{const k=Z>PVZ?0:PVK,x0=c.x-W/2-60,x1=c.x+W/2+60,y0=c.y-k-H/2-40,y1=c.y-k+H/2+190;for(const M of L){const b=M.bb;if(b[2]<x0||b[0]>x1||b[3]<y0||b[1]>y1)continue;M.draw(g,c,Z,pr)}}}}
function biView(V){for(const f of V.FD)if(f.bar)f.r=null;   // (an outside door lies open against the outside of its wall: there with the roof on too)
 const hl=V.R.find(r=>r.flat&&r.he==BIH);if(hl)biRoofTop(hl,V.PP.filter(m=>m.v3&&m.v3.flue).map(m=>m.v3.flue));
 V.SMK=V.PP.filter(m=>m.v3&&m.v3.smk);for(const m of V.SMK)m.v3.rf=m.r;V.PP=V.PP.filter(m=>!(m.v3&&m.v3.smk));
 for(const w of V.W)if(biHall(w)&&w.H==PVH){w.H=BIH;if(w.walk&&w.s!='rollup')w.dh=80}
 const ov=V.PP.filter(m=>m.v3&&m.v3.ov),z=m=>m.v3.oz!=null?m.v3.oz:m.v3.h0||0;if(ov.length)V.PP=V.PP.filter(m=>!(m.v3&&m.v3.ov)).concat(ov.sort((a,b)=>z(a)-z(b)||a.y2-b.y2))}
// smoke moves: painted anew each frame (the overhead pieces are kept as pictures between frames), over them and over the roofs
{const f0=pvOverDraw;pvOverDraw=function(V,g,c,Z,pr,v0,v1,v2,v3){f0(V,g,c,Z,pr,v0,v1,v2,v3);if(V.SMK)for(const m of V.SMK){if(m.x>v2||m.x+m.w<v0||m.y>v3||m.y+m.h<v1)continue;const al=m.v3.ur&&m.r?1-m.r.a:1;if(al<.02)continue;g.globalAlpha=al;try{m.v3.draw(g,c,Z,pr)}catch(e){}g.globalAlpha=1}}}
{const m0=pvMake;pvMake=function(d){const V=m0(d);if(V&&d.id==BIM)try{biView(V)}catch(e){}return V}}

// ================= the yard and the lot =================
// ---- a flood tower (floodtower): four lattice legs on footings, a ladder, a platform with four lamps leaning out over what they light, their beams to the ground ----
function biTower(v){const o=v.o||{},K=pvpKit(v,0),G='#8a8f96',Gd='#666b74',HD='#2a2c32',LC=pcCol(o.c,PKLT),{W3,V3}=K.Fr,H=150,R0=17,R1=6.5,r=h=>R0+(R1-R0)*h/H,C=[[-1,-1],[1,-1],[1,1],[-1,1]],N=7;
 for(const[a,b]of C)K.box(a*R0-5,a*R0+5,b*R0-5,b*R0+5,0,4,'#a8a498','#7a766c');K.layer();
 for(const[a,b]of C)K.rod([a*R0,b*R0,4],[a*R1,b*R1,H],3.2,G,2.4);
 for(let i=0;i<N;i++){const h0=4+(H-4)*i/N,h1=4+(H-4)*(i+1)/N,p=r(h0),q=r(h1);for(let k=0;k<4;k++){const A=C[k],B=C[(k+1)%4];K.rod([A[0]*p,A[1]*p,h0],[B[0]*q,B[1]*q,h1],1.3,Gd).rod([B[0]*p,B[1]*p,h0],[A[0]*q,A[1]*q,h1],1.3,Gd).rod([A[0]*q,A[1]*q,h1],[B[0]*q,B[1]*q,h1],1.7,G)}}
 for(const s of[-2.6,2.6])K.rod([s,-R0-2,4],[s,-R1-2,H],1.2,'#b4b8be');for(let i=1;i<18;i++){const h=4+146*i/18,t=-r(h)-2;K.F.push(...pvvRod(W3(-2.6,t,h),W3(2.6,t,h),1,'#b4b8be'))}
 K.layer().box(-22,22,-10,9,H,H+3,'#6a6f79','#3a3d46');K.layer();for(const s of[-21,21])for(const t of[-9])K.rod([s,t,H+3],[s,t,H+14],1.4,'#e8b02a');K.rod([-21,-9,H+14],[21,-9,H+14],1.4,'#e8b02a');for(const s of[-15,15])K.box(s-1.6,s+1.6,-2,2,H+3,H+31,'#5a5e66','#3a3d46');
 for(let j=0;j<2;j++){K.layer();const h=H+5+j*14;for(const s of[-11.5,11.5]){biX(K,[[-3,h+2],[4,h],[9,h+11],[0,h+12]],s-10,s+10,['#22242b','#3a3d46','#565b66','#3a3d46'],'#3a3d46','s');const I=(k,x)=>W3(x,4.1+5*k,h+11*k);K.F.push({P:[I(.14,s-8),I(.14,s+8),I(.88,s+8),I(.88,s-8)],n:V3(0,.91,-.41),col:LC,lens:1})}}
 const LT=!v.flat&&PVMD&&PVMD.lt,P_=LT?cmLtP(LT.t):null,k=P_?P_.lit*Math.max(0,Math.min(1,+LT.a||0)):0;if(k>.02){const al=Math.min(.3,.08+k*.26);K.layer();for(const s of[-11,11])K.F.push({P:[W3(s-9,8,H+10),W3(s+9,8,H+10),W3(s*2+62,190,0),W3(s*2-62,190,0)],n:[0,0,1],gl:cmLtRGB(LC).concat(al)})}
 return tpLit(K.done(H+32),K,[[-11.5,7,H+10,LC,32],[11.5,7,H+10,LC,32],[-11.5,7,H+24,LC,32],[11.5,7,H+24,LC,32]])}
// ---- a long shipping container (container): corrugated sides, corner castings, its two doors with their bars at the east end ----
function biCont(v){const o=v.o||{},C=pcCol(o.c,PKCONT),L=124,T=22,H=62,K=pvpKit(v,L),dk=pcSh(C,.7),lt=pcSh(C,1.14),dd=pcSh(C,.55),key='ct|'+C+'|',id='BLKU '+(4000+((v.x*7+v.y*3)|0)%5000),n=biR(o,3),
 rib=(q,w,h)=>{spR(q,C,0,0,w,h);for(let x=6;x<w-6;x+=8){spR(q,lt,x,6,2,h-12);spR(q,dk,x+4,6,3,h-12)}spR(q,dd,0,0,w,5);spR(q,dk,0,0,w,1.6);spR(q,dd,0,h-6,w,6);spR(q,dd,0,0,5,h);spR(q,dd,w-5,0,5,h);for(const x of[0,w-8])for(const y of[0,h-8]){spR(q,'#26282e',x,y,8,8);spR(q,'#6e737b',x+2,y+2,4,4)}},
 rust=(q,w,h)=>{for(let i=0;i<9;i++)spR(q,'rgba(74,40,24,'+(.18+cmH(v.x,i,3)*.22)+')',cmH(v.x,i,1)*(w-20)+8,h-10-cmH(v.y,i,2)*h*.5,3+cmH(i,v.x,4)*8,4+cmH(i,v.y,5)*14)},
 side=biTx(key+'s'+id,L*2,H*2,(q,w,h)=>{rib(q,w,h);rust(q,w,h);spR(q,'rgba(20,14,12,.28)',14,16,84,20);spPix(q,id,18,18,'#f0ece0',2);spPix(q,'45G1',18,42,'#f0ece0',2)}),end=biTx(key+'e',T*4,H*2,rib),
 door=biTx(key+'d',T*4,H*2,(q,w,h)=>{spR(q,dd,0,0,w,h);for(const x of[4,w/2+1]){spR(q,C,x,5,w/2-5,h-10);spR(q,lt,x,5,w/2-5,2);for(let y=12;y<h-12;y+=9)spR(q,dk,x+3,y,w/2-11,2.4)}for(const x of[12,w/2-9,w/2+7,w-14]){spR(q,'#c0c4ca',x,7,2.4,h-14);spR(q,'#4a4e56',x-2,h*.52,7,5);for(const y of[10,h-14])spR(q,'#4a4e56',x-1,y,4,4)}spR(q,'#e8e4d8',w/2+16,18,16,9)}),
 top=biTx(key+'t'+id,T*2,L,(q,w,h)=>{spR(q,lt,0,0,w,h);for(let y=3;y<h-3;y+=4)spR(q,C,2,y,w-4,1.6);spR(q,dk,0,0,w,2);spR(q,dk,0,h-2,w,2);spR(q,dk,0,0,1.4,h);spR(q,dk,w-1.4,0,1.4,h);for(let i=0;i<7;i++)spR(q,'rgba(80,44,26,.3)',cmH(i,v.x,6)*w*.8,cmH(i,v.y,7)*h*.9,4+cmH(i,3,8)*7,2+cmH(i,5,9)*4)});
 whBox(K,0,L,-T,T,0,H,lt,dk,{top,s0:end,s1:door,nt:side,pt:side});return K.done(H)}
// ---- a water tank on its side (wtank): riveted plate gone to rust, two bands, timber cradles, a hatch on top, a valve in front ----
function biTank(v){const K=pvpKit(v,0),R=19,h=R+10,B='#84614c',col=[];const n=18;for(let i=0;i<n;i++){const z=Math.sin((i+1)/n*Math.PI*2);col.push(pcSh(B,.66+.42*Math.max(0,z)+(i%5==2?.06:0)))}
 for(const t of[-14,14])biX(K,[[-17,0],[17,0],[18,18],[11,12.6],[0,9.6],[-11,12.6],[-18,18]],t-3.5,t+3.5,['#4a3420','#7a5a38','#94744a','#94744a','#94744a','#94744a','#7a5a38'],BIK.wood,'t');K.layer();
 const cap=biTx('wt|c',R*4,R*4,(q,w)=>{const m=w/2;q.fillStyle='#6f4e3c';q.fillRect(0,0,w,w);q.fillStyle='#8a6650';q.beginPath();q.arc(m,m,m*.94,0,7);q.fill();q.fillStyle='#775542';q.beginPath();q.arc(m,m,m*.66,0,7);q.fill();for(const[r,k]of[[.86,22],[.56,14]])for(let a=0;a<k;a++){const z=a/k*6.2832;q.fillStyle='#4a2c18';q.fillRect(m+Math.cos(z)*m*r-1.6,m+Math.sin(z)*m*r-1.6,3.6,3.6);q.fillStyle='#b8855a';q.fillRect(m+Math.cos(z)*m*r-1.6,m+Math.sin(z)*m*r-1.6,2,1.6)}q.fillStyle='#5a3820';q.beginPath();q.arc(m,m,m*.3,0,7);q.fill();q.fillStyle='#a8764a';q.beginPath();q.arc(m,m-1,m*.24,3.3,6.1);q.fill();for(let i=0;i<8;i++)q.fillRect(m-m*.6+i*m*.17,m*1.2+i%3*5,3,8)});
 biRound(K,'t',0,h,R,-23,23,col,'#6f4e3c',n);const{W3,V3}=K.Fr;K.F.push({P:Array.from({length:n},(_,i)=>{const a=(i+.5)/n*Math.PI*2;return W3(Math.cos(a)*R,23.2,h+Math.sin(a)*R)}),n:V3(0,1,0),col:'#7a4c2a',tex:cap,O:W3(-R,23.2,h+R),Ua:V3(.5,0,0),Va:[0,0,-.5]});K.layer();for(const t of[-13,13])for(let i=0;i<n;i++){const a=(i-.5)/n*Math.PI*2,b=(i+.5)/n*Math.PI*2,P=(z,q)=>W3(Math.cos(z)*(R+.7),q,h+Math.sin(z)*(R+.7));K.F.push({P:[P(a,t-1.8),P(b,t-1.8),P(b,t+1.8),P(a,t+1.8)],n:V3(Math.cos(a+.17),0,Math.sin(a+.17)),col:pcSh('#5a5e66',.8+.4*Math.max(0,Math.sin(a+.17)))})}
 K.layer().cylAt(0,-2,6,h+R-1.4,h+R+3,'#7a7f88','#4a4e56',12).rod([0,23,h-12],[0,29,h-12],3,'#6e737b').rod([0,29,h-12],[0,29,h-17],3,'#6e737b');K.box(-4,4,28,30,h-9.4,h-8,'#c8322a','#8a231c');return K.done(h+R+3)}
// ---- the big sign (billboard: its two lines, its colour): a riveted panel in a steel frame on two braced columns, a catwalk under it, four lamps on arms over it ----
function biBoard(v){const o=v.o||{},K=pvpKit(v,0),{W3,V3}=K.Fr,c=pcCol(o.c,PKBOARD),[a,b]=kpLines(cmTxt(o.tx,40)||'BLACK IRON|FOUNDRY'),W_=152,h0=92,h1=178,G='#5e636c',Gd='#33363e',pale=c=='#e8e4d8'||c=='#e0b030',fg=pale?'#26262c':'#f4f1e6',sh=pale?null:'#0c0a10',
 fc=biTx('bb|'+c+'|'+a+'|'+b,W_*3,258,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,'#e8e4d8',5,5,w-10,h-10);spR(q,c,11,11,w-22,h-22);spR(q,'rgba(255,255,255,.09)',11,11,w-22,60);for(let x=11;x<w-20;x+=72)spR(q,'rgba(0,0,0,.28)',x,11,2,h-22);for(let x=20;x<w-16;x+=18)for(const y of[17,h-22])spR(q,'rgba(190,196,206,.45)',x,y,3,3);if(b){kpText(q,a.toUpperCase(),w/2,78,w-70,72,fg,0,sh);kpText(q,b.toUpperCase(),w/2,176,w-60,104,fg,0,sh)}else kpText(q,a.toUpperCase(),w/2,h/2,w-60,110,fg,0,sh);for(let i=0;i<12;i++)spR(q,'rgba(110,60,34,.35)',30+i*37,h-26-(i*13)%30,3,12)}),
 bk=biTx('bb|b',W_*2,172,(q,w,h)=>{spR(q,'#4a4e56',0,0,w,h);for(let x=0;x<w;x+=38)spR(q,'#3a3d46',x,0,3,h);for(let y=0;y<h;y+=42)spR(q,'#5e636c',0,y,w,3)}),col=biTx('bb|p',12,160,(q,w,h)=>{spR(q,'#6e737b',0,0,w,h);spR(q,'#9aa0aa',0,0,3,h);for(let y=8;y<h;y+=14)spR(q,'#4a4e56',4,y,5,2)});
 // (the panel with all that hangs on it is a piece of its own, over people's heads: see-through with someone behind it)
 const B_=pvpKit(v,0);for(const s of[-94,94]){B_.box(s-11,s+11,-30,2,0,5,'#a8a498','#7a766c');B_.layer();whBox(B_,s-6,s+6,-12,-3,5,h1-6,'#8a9098','#4a4e56',{pt:col,nt:col});B_.rod([s,-27,5],[s,-11,92],4.4,'#5a5e66');B_.layer()}
 for(const h of[h0+10,h0+44,h1-12])K.box(-W_+8,W_-8,-3,-.5,h,h+4,G,Gd);K.layer();whBox(K,-W_,W_,-.5,3,h0,h1,G,Gd,{pt:fc,nt:bk});K.layer().box(-W_-2.5,W_+2.5,-1.4,4,h1,h1+3,'#7a7f88',Gd).box(-W_-2.5,-W_,-1.4,4,h0,h1,'#7a7f88',Gd).box(W_,W_+2.5,-1.4,4,h0,h1,'#7a7f88',Gd);
 // the catwalk, its rail
 K.layer();const gr=biTx('bb|g',12,(W_-8)*2,(q,w,h)=>{spR(q,'#4a4e56',0,0,w,h);for(let y=0;y<h;y+=5)spR(q,'#2a2c32',1,y,w-2,2.4);spR(q,'#8a9098',0,0,1.4,h);spR(q,'#8a9098',w-1.4,0,1.4,h)});for(let s=-126;s<=126;s+=63)K.rod([s,2,h0-10],[s,16,h0-4],1.8,G);whBox(K,-W_+8,W_-8,3.4,17,h0-4,h0-2,'#5a5e66',Gd,{top:gr});K.layer();for(let s=-W_+9;s<=W_-9;s+=47.6)K.rod([s,16.4,h0-2],[s,16.4,h0+10],1.2,'#c8901a');K.rod([-W_+9,16.4,h0+10],[W_-9,16.4,h0+10],1.3,'#e8b02a');
 // the lamps, out on arms from the catwalk, turned up and back at the panel
 K.layer();for(const s of[-114,-38,38,114]){K.rod([s,15,h0-3],[s,29,h0-7],2,G);K.layer();biX(K,[[25,h0-8],[34,h0-7],[35,h0-1],[26,h0-3.6]],s-10,s+10,['#22242b','#3a3d46','#565b66','#3a3d46'],'#33363e','s');K.F.push({P:[W3(s-8,27,h0-3),W3(s+8,27,h0-3),W3(s+8,34,h0-1),W3(s-8,34,h0-1)],n:V3(0,-.28,.96),col:'#fff2c8'});K.layer()}
 B_.S.push(...K.S);const M=B_.done(h1-6);M.also=[tpLit(biOver(K.done(h1+3),h0-11,{ur:0}),K,[-114,-38,38,114].map(s=>[s,29,h0-1,'#fff2c8',34]))];return M}
// ---- an air conditioner's outside unit (acunit): louvred sides, the fan under its grille, its two pipes into the wall ----
function biAc(v){const K=pvpKit(v,0),lv=w=>biTx('ac|'+w,w*2,56,(q,a,b)=>{spR(q,'#9aa0aa',0,0,a,b);spR(q,'#b8bec8',0,0,a,3);spR(q,'#6e747e',0,b-5,a,5);for(let y=8;y<b-8;y+=5){spR(q,'#5a606a',5,y,a-10,2.4);spR(q,'#c0c6d0',5,y+2.4,a-10,1)}spR(q,'#7a808a',0,0,3,b);spR(q,'#7a808a',a-3,0,3,b)}),
 tp=biTx('ac|t',52,68,(q,w,h)=>{spR(q,'#a8aeb8',0,0,w,h);spR(q,'#c0c6d0',0,0,w,2);const x=w/2,y=h/2;q.fillStyle='#16131a';q.beginPath();q.arc(x,y,21,0,7);q.fill();q.fillStyle='#5a606a';for(let i=0;i<4;i++){q.beginPath();q.moveTo(x,y);q.arc(x,y,19,i*1.571+.2,i*1.571+.95);q.fill()}q.strokeStyle='#b8bec8';q.lineWidth=1.3;for(const r of[7,13,20]){q.beginPath();q.arc(x,y,r,0,7);q.stroke()}for(let i=0;i<4;i++){const c=Math.cos(i*.785)*20,s=Math.sin(i*.785)*20;q.beginPath();q.moveTo(x-c,y-s);q.lineTo(x+c,y+s);q.stroke()}q.fillStyle='#7a808a';q.beginPath();q.arc(x,y,4,0,7);q.fill()});
 for(const s of[-12,12])K.box(s-3,s+3,-11,11,0,3,'#5a5e66','#33363e');K.layer();whBox(K,-17,17,-13,13,3,31,'#a8aeb8','#6e747e',{pt:lv(34),nt:lv(34),s0:lv(26),s1:lv(26),top:tp});return K.done(31)}
// ---- a wide clump of tall grass (tgrass_w): blades of two lengths, bent each its own way ----
function biGrass(v){const o=v.o||{},K=pvpKit(v,0),k=pcK(pcCol(o.c,PGRS)),C=[k.b,k.d,k.l,k.b,k.dd||k.d];for(let i=0;i<34;i++){const a=biR(o,i),b=biR(o,i+40),c=biR(o,i+80),s=-29+58*(i+.5)/34+(a-.5)*5,t=(b-.5)*12,h=(i%3?9:15)*(1-Math.abs(s)/70)+c*9;K.rod([s,t,0],[s+(a-.5)*8,t+(c-.5)*3,h],1.7,C[i%5],.5)}return K.done(24)}
s2Own('foundry',{floodtower:[biTower,18,o=>{const a=(o.r||0)*Math.PI/180,x=Math.round(18*Math.sin(a)),y=Math.round(-18*Math.cos(a));return{b:[x-21,y-21,x+21,y+21],s:1,so:1}}],container:[biCont,22,{b:[-62,-44,62,0],s:1}],wtank:[biTank,24,{b:[-19,-48,19,0],s:1}],
 billboard:[biBoard,2,{bs:[[-105,-32,-83,1],[83,-32,105,1]],s:1,so:1}],acunit:[biAc,14,{b:[-17,-27,17,0],s:1}],tgrass_w:[biGrass,4]});

// ================= the trucks with steel on =================
// a flatbed trailer: planked deck, stake pockets, a bulkhead in front, its load strapped down (beams, plates or coils: which one comes from where it stands, as in
// its flat picture, maps/highway.js hwFlat)
function biFlatbed(v){const L=v.L||222,W=Math.min(v.W||48,46),K=pvpKit(v,L),k=v.ld!=null?v.ld:Math.floor(((v.x||0)*7+(v.y||0)*3)/11)%3,h0=26,D=30,w=W/2,
 dk=biTx('fb|d'+L,W,L,(q,a,b)=>{spR(q,'#6a4a32',0,0,a,b);for(let x=4;x<a;x+=6)spR(q,'#54392a',x,0,1.2,b);for(let y=20;y<b;y+=46)spR(q,'#54392a',0,y,a,1.2);for(let i=0;i<26;i++)spR(q,i%2?'rgba(140,100,66,.5)':'rgba(40,26,20,.35)',(i*13)%a,(i*47)%b,2,9);spR(q,'#3a3d46',0,0,3,b);spR(q,'#3a3d46',a-3,0,3,b);spR(q,'#26282e',0,0,a,3)}),
 sd=biTx('fb|s'+L,L*2,8,(q,a,b)=>{spR(q,'#4a4e56',0,0,a,b);spR(q,'#6e737b',0,0,a,2);for(let x=10;x<a;x+=24)spR(q,'#26282e',x,2,8,5);for(let x=4;x<a;x+=36)spR(q,x%72==4?'#c8302a':'#f4f0e8',x,5,14,2.4)}),
 hb=biTx('fb|h',W*2-8,72,(q,a,b)=>{spR(q,'#5a5e66',0,0,a,b);for(let x=6;x<a;x+=14)spR(q,'#454952',x,3,3,b-6);spR(q,'#8a9098',0,0,a,4);spR(q,'#33363e',0,b-6,a,6);spR(q,'#33363e',0,0,4,b);spR(q,'#33363e',a-4,0,4,b)});
 whTrUnder(K,L,W,h0);K.layer();whBox(K,0,L,-w,w,h0,D,'#6a4a32','#33363e',{top:dk,nt:sd,pt:sd});K.layer();
 // the bulkhead is the far end from one side, the near one from the other
 const head=()=>whBox(K,L-6,L-2,-w+2,w-2,D,D+36,'#8a9098','#33363e',{s0:hb,s1:hb});biAt(K,L-8,-1,head);
 const over=(s,t0,t1,h)=>{biBit(K,s-1.3,s+1.3,t0,t1,h,h+.7,'#f0b030','#a8740f');for(const sg of[-1,1]){const t=sg<0?t0:t1;K.F.push(...pvvRod(K.Fr.W3(s,t,h+.3),K.Fr.W3(s,sg*(w+.3),D-1),2,'#e8a020',1))}};
 if(k==0){for(const s of[26,L*.36,L*.66,L-32])biTimber2(K,s,-18,18,D);for(let r=0,i=0;r<3;r++){K.layer();const n=4-(r==2?2:r);for(let j=0;j<n;j++,i++){const j0=(cmH(v.x,i,5)-.5)*8,c=i%5==3?'#84705f':['#7d838c','#747a84','#868c95'][i%3];biBeam(K,12+j0,L-16+j0,-(n-1)*4.6+j*9.2,D+4+r*9,8,9,c)}}K.layer();for(let s=30;s<L-20;s+=38)over(s,-10,10,D+31.4)}
 else if(k==1){for(let i=0;i<3;i++){const x=12+i*(L-28)/3,l=(L-28)/3-7;for(const s of[x+10,x+l-10])biTimber2(K,s,-18,18,D);const n=4+(i*2+1)%4;for(let j=0;j<n;j++){K.layer();const c=(i+j)%4==2?'#7d6656':['#6a6e76','#777c85','#70757e'][(i+j)%3],d=(cmH(i,j,v.x)-.5)*4;whBox(K,x+d,x+l+d,-17,17,D+4+j*2.8,D+6.4+j*2.8,pcSh(c,1.15),pcSh(c,.86))}K.layer();for(const s of[x+12,x+l-12])over(s,-17.4,17.4,D+4.4+n*2.8)}}
 else for(let i=0;i<3;i++){const s=40+i*62;for(const d of[-13,13])biTimber2(K,s+d,-18,18,D,6);K.layer();biCoilAt(K,s,-16,16,21,D+23);K.layer();biStraps(K,s,-16,16,21,D+23,[1.57]);for(const sg of[-1,1])K.F.push(...pvvRod(K.Fr.W3(s+sg*9,16.6,D+40),K.Fr.W3(s+sg*24,w+.3,D-1),1.8,'#e8a020',1));K.layer()}
 biAt(K,L-8,1,head,1);return K.done(k==2?D+45:D+37)}
const biTimber2=(K,s,t0,t1,h,w=9)=>K.box(s-w/2,s+w/2,t0,t1,h,h+4,'#9a7a50',BIK.wd);
s2Veh('flatbed',biFlatbed);
// the flatbed with its cab (semif): built as the semi is (world/section2.js), each part sorting for itself
s2Veh('semif',v=>{const at=(d,L,W_,o)=>({...v,...o,x:v.x+Math.cos(v.a)*d,y:v.y+Math.sin(v.a)*d,L,W:W_}),T=biFlatbed(at(-35,222,48,{k:'flatbed',ld:Math.floor(((v.x||0)*7+(v.y||0)*3)/11)%3})),C=PVVK.cab(at(113,66,46,{k:'cab',c:v.cc||['#c0392b','#2f6fd0','#d8d8d4','#26262c','#2f8a4a'][Math.floor((v.x*3)%5)]}));T.also=[C];return T});

// ================= the offices =================
// ---- a blackboard on the wall behind it (chalkb): its frame, the chalk tray with chalk and a rag, the shift's plan on it ----
function biChalk(v){const F=whWallFace(v.x,v.y,40);if(!F)return null;const K=pvpKit({x:v.x,y:v.y,a:F.a},0),W_=57,h0=38,h1=78,tx=biTx('cb',W_*4,80,(q,w,h)=>{spR(q,'#5f3f22',0,0,w,h);spR(q,'#8a5f36',2,2,w-4,h-4);spR(q,'#a8764a',2,2,w-4,2);spR(q,'#26402e',8,8,w-16,h-16);spR(q,'#2e4a36',8,8,w-16,h-24);q.fillStyle='rgba(230,230,220,.8)';spPix(q,'ORDERS',18,14,'#d8dcd0',2);for(let i=0;i<4;i++){q.fillRect(18,34+i*8,44-(i*11)%22,2);q.fillRect(74,34+i*8,14,2)}
  q.strokeStyle='rgba(230,230,220,.75)';q.lineWidth=2;q.strokeRect(112,18,46,30);q.beginPath();q.moveTo(112,33);q.lineTo(158,33);q.moveTo(135,18);q.lineTo(135,48);q.moveTo(170,48);q.lineTo(184,22);q.lineTo(198,48);q.moveTo(174,40);q.lineTo(194,40);q.stroke();spPix(q,'LADLE 2 DOWN',112,56,'#e8b0a0',1)});
 whBox(K,-W_,W_,-F.d,-F.d+2.4,h0,h1,'#a8764a','#5f3f22',{pt:tx});K.layer();K.box(-W_+8,W_-8,-F.d+2.4,-F.d+5.4,h0-1.6,h0,'#a8764a','#5f3f22').box(-30,-22,-F.d+3,-F.d+4.6,h0,h0+1.2,'#f4f1e6','#c8c4b8').box(20,31,-F.d+2.8,-F.d+5,h0,h0+2.4,'#5a6a8a','#3a4660');const M=K.done(h1);M.wm=1;M.shadow=()=>{};return M}
// ---- the break room's counter (kc_long): cupboards and drawers in wood, a speckled top with a sink, a splash board on the wall side ----
function biCounter(v){const o=v.o||{},k=pcK(pcCol(o.c,PCAB)),K=pvpKit(v,0),H=30,L=33,D=11,ft=biTx('kc|f|'+k.b,L*4,H*2,(q,w,h)=>{spR(q,k.dd,0,0,w,h);spR(q,'#2a221c',0,h-7,w,7);for(let i=0;i<4;i++){const x=2+i*w/4;spR(q,k.b,x,3,w/4-4,14);spR(q,k.l,x,3,w/4-4,2);spR(q,'#c8ccd2',x+w/8-7,9,10,2.4);spR(q,k.b,x,20,w/4-4,h-30);spR(q,k.l,x,20,w/4-4,2);spR(q,k.d,x+4,26,w/4-12,h-42);spR(q,'#c8ccd2',x+(i%2?3:w/4-10),28,2.4,8)}}),
 tp=biTx('kc|t',D*4+4,L*4+4,(q,w,h)=>{spR(q,'#cfc8ba',0,0,w,h);for(let i=0;i<90;i++)spR(q,i%2?'#b4ac9c':'#e4dfd2',(i*17)%w,(i*29)%h,2,2);spR(q,'#a8a090',w-2,0,2,h)});
 whBox(K,-L,L,-D,D-1.6,0,H-3,k.b,k.dd,{pt:ft});K.layer();whBox(K,-L-1,L+1,-D,D,H-3,H,'#cfc8ba','#9a9282',{top:tp});K.layer();K.box(-L-1,L+1,-D,-D+1.6,H,H+9,'#ded8ca','#b4ac9c');
 K.box(-24,-6,-7,7,H,H+.8,'#b4b8be','#7a7f88');biBit(K,-22.6,-7.4,-5.6,5.6,H+.8,H+1,'#565b64','#565b64');K.layer().rod([-15,-8,H],[-15,-8,H+9],1.6,'#c8ccd2').rod([-15,-8,H+9],[-15,-2.6,H+8],1.6,'#c8ccd2');K.cylAt(8,0,4,H,H+8,'#2a2a30','#3a3a42',9).cylAt(19,2,2,H,H+3.6,'#e8e4d8','#c8322a',8).cylAt(24,-2,2,H,H+3.6,'#e8e4d8','#e8e4d8',8);return K.done(H+9)}
// ---- the break room's table (ktable) with its four chairs; var over .4: plates and a plant left on it ----
function biBreak(v){const o=v.o||{},k=pcK(pcCol(o.c,PCAB)),K=pvpKit(v,0),wd=(w,h,n)=>biTx('kt|'+k.b+w+'|'+h,w,h,(q,a,b)=>{spR(q,k.b,0,0,a,b);for(let y=6;y<b;y+=8)spR(q,k.d,0,y,a,1);spR(q,k.l,0,0,a,1.4)}),
 chair=(s,t,a)=>{const c=Math.cos(a),n=Math.sin(a),P=(x,y)=>[s+x*c-y*n,t+x*n+y*c],bx=(x0,x1,y0,y1,h0,h1,A,B)=>{const p=P(x0,y0),q=P(x1,y1);K.box(Math.min(p[0],q[0]),Math.max(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[1],q[1]),h0,h1,A,B)};for(const x of[-5,5])for(const y of[-5,5])bx(x-1,x+1,y-1,y+1,0,13,k.d,k.dd);bx(-6.4,6.4,-6.4,6.4,13,15.4,k.l,k.d);for(const x of[-5,5])bx(x-1,x+1,-6.4,-4.6,15.4,31,k.b,k.dd);for(const h of[21,27])bx(-5,5,-6.2,-4.8,h,h+3.4,k.l,k.d)};
 // the far chair, the table, the side chairs, the near one
 chair(0,-22,0);chair(-25,0,-Math.PI/2);chair(25,0,Math.PI/2);K.layer();for(const s of[-15,15])for(const t of[-11,11])K.box(s-1.6,s+1.6,t-1.6,t+1.6,0,25,k.d,k.dd);K.layer();whBox(K,-18,18,-14,14,25,28,k.b,k.dd,{top:wd(28,36,4)});K.layer();
 if((o.vr!=null?o.vr:.5)>.4){for(const[s,t]of[[-10,-5],[10,6]])K.cylAt(s,t,4,28,28.8,'#f0ece2','#c8c4ba',12);K.cylAt(0,0,2.6,28,32,'#b8562e','#8a3a1c',8);K.layer();for(let i=0;i<6;i++)K.rod([0,0,32],[Math.cos(i)*4,Math.sin(i)*4,38],1.6,'#3f8a42',.6)}else K.cylAt(8,3,2,28,31.6,'#e8e4d8','#2f6fd0',8);
 K.layer();chair(0,22,Math.PI);return K.done(38)}
// ---- the washroom's basin (msink): a steel trough on the wall, its tap, the drain pipe, a towel box over it ----
function biBasin(v){const K=pvpKit(v,0),S_='#a8b0ba',Sd='#6a7480';K.rod([0,-3,0],[0,-3,18],2.4,'#8a9098');K.layer();whBox(K,-12,12,-8,8,18,29,S_,Sd);K.layer();K.box(-10,10,-5.4,6,28.9,29.1,'#5a6470','#5a6470');K.box(-1.4,1.4,-1,1,29.1,29.4,'#26282e','#26282e');K.layer().rod([0,-7,29],[0,-7,36],1.6,'#d8dce2').rod([0,-7,36],[0,-1,34.6],1.6,'#d8dce2');for(const s of[-5,5])K.box(s-1.4,s+1.4,-8,-6,30,32,s<0?'#c8322a':'#2f6fd0','#7a7f88');whBox(K,-6,6,-8,-3.6,52,64,'#d8dce2','#8a9098');K.box(-3,3,-3.8,-3.2,50,53,'#f4f4f0','#d8d8d0');return K.done(64)}
s2Own('foundry',{chalkb:[biChalk,0],kc_long:[biCounter,11,{b:[-34,-22,34,0],s:1}],ktable:[biBreak,29,{bs:[[-18,-43,18,-15],[-7,-58,7,0],[-32,-36,32,-22]],s:1}],msink:[biBasin,8,{b:[-12,-16,12,0],s:1}]});

// ================= walls =================
// Whose side a face is on: 'out' the open air, 'hall' the shop floor, 'off' the offices (the hall's west wall has the offices behind it: painted like them up to
// their ceiling, and steel again over their roof)
function biSide(s){if(s.out)return'out';const x=(s.ax+s.bx)/2+s.nx*10,y=(s.ay+s.by)/2+s.ny*10;return x>614&&x<958&&y>856&&y<1424?'off':'hall'}
// along a face from a to b (map px), only what is near the screen: a long wall is worked out for the stretch in view
function biSpan(R){const c=R.hz?cam.x:cam.y,e=R.hz?W:H;return[Math.max(R.lo,c-200),Math.min(R.hi,c+e+200)]}
// lines at these places from height t0 to t1, in one go
function biLines(g,R,X_,t0,t1,col,w){g.strokeStyle=col;g.lineWidth=w||1;g.beginPath();for(const x of X_){const p=R.P(x,t0),q=R.P(x,t1);g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1])}g.stroke()}
function biLevel(g,R,a,b,T,col,w){g.strokeStyle=col;g.lineWidth=w||1;g.beginPath();for(const t of T){const p=R.P(a,t),q=R.P(b,t);g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1])}g.stroke()}
const biStep=(a,b,d,o=0)=>{const L=[];for(let x=Math.ceil((a-o)/d)*d+o;x<b;x+=d)L.push(x);return L};
// ribbed steel. Outside: dark sheets on a concrete plinth, a seam every 48 px, rust run down from the seams, a flashing along the top. Inside: the same sheets'
// backs, lighter, on girts, with the frame's columns every 144 px, a concrete kick wall and a yellow line along it
function biSteel(g,s,t0,t1,L,pr,Q,w){const R=wmRule(s,pr),[a,b]=biSpan(R);if(b-a<1)return Q(0,1,t0,t1,pvSh('#6a717b',L));const S=biSide(s),U=R.U,q=(x0,x1,h0,h1,c)=>Q(U(Math.max(R.lo,x0)),U(Math.min(R.hi,x1)),h0,h1,c),top=w.H-5;
 if(S=='off'){biPaint(g,s,t0,Math.min(t1,PVH),L,pr,Q,w);if(t1<=PVH)return;t0=Math.max(t0,PVH)}
 if(S!='hall'){const k=Math.max(t0,14);Q(0,1,k,t1,pvSh('#68707b',L));biLines(g,R,biStep(a,b,8),k,Math.min(t1,top),'rgba(205,215,228,.2)',1.2);biLines(g,R,biStep(a,b,8,2),k,Math.min(t1,top),'rgba(16,14,22,.26)',1.4);biLines(g,R,biStep(a,b,48),k,Math.min(t1,top),'rgba(16,14,22,.5)',1.2);
  for(const x of biStep(a,b,48))for(let i=0;i<2;i++){const h=pvHash(x,i,77),x0=x+4+h*36;if(h<.62&&x0<b-5)q(x0,x0+2+h*4,k,Math.min(t1,k+10+pvHash(x,i,78)*46),'rgba(122,66,38,'+(.16+h*.22).toFixed(2)+')')}
  if(t0<14){q(a,b,t0,Math.min(14,t1),pvSh('#8d8a82',L));biLevel(g,R,a,b,[14],'rgba(20,16,22,.5)')}if(t1>top){Q(0,1,top,t1,pvSh('#8a929c',L));biLevel(g,R,a,b,[top],'rgba(16,14,22,.4)')}return}
 const k=Math.max(t0,22);Q(0,1,k,t1,pvSh('#858b93',L));biLines(g,R,biStep(a,b,12),k,t1,'rgba(235,240,246,.13)',1.4);biLines(g,R,biStep(a,b,12,3),k,t1,'rgba(20,18,26,.13)',1.4);
 for(const h of[58,98,132])if(h>k&&h+4<=t1){Q(0,1,h,h+4,pvSh('#5e646d',L));biLevel(g,R,a,b,[h+4],'rgba(230,236,242,.32)');biLevel(g,R,a,b,[h],'rgba(16,14,22,.34)')}
 if(t0<22){q(a,b,t0,Math.min(20,t1),pvSh('#9a968c',L));q(a,b,Math.max(t0,20),Math.min(23,t1),pvSh('#c8982a',L));biLines(g,R,biStep(a,b,64),0,20,'rgba(30,26,30,.28)')}
 for(const x of biStep(a,b,144,72)){if(x<R.lo+10||x>R.hi-10)continue;q(x-5,x+5,t0,t1,pvSh('#6b717a',L));biLines(g,R,[x-5,x+5],t0,t1,'rgba(16,14,22,.42)');biLines(g,R,[x-1.6],t0,t1,'rgba(232,238,244,.3)',1.6)}}
// red brick in courses 6 high, bricks 16 long; a stone band under the roof
function biBrickW(g,s,t0,t1,L,pr,Q,w){if(biSide(s)!='out')return biPaint(g,s,t0,t1,L,pr,Q,w);const R=wmRule(s,pr),{lo,hi,U}=R,top=w.H-6;Q(0,1,t0,t1,pvSh('#8a4c3c',L));const e=Math.min(t1,top),r0=Math.floor(t0/6),r1=Math.ceil(e/6),V=[];
 for(let r=r0;r<r1;r++)for(let j=Math.floor((lo-8)/16);j*16<hi;j++){const x=j*16+(r%2)*8,p=Math.max(lo,x),q=Math.min(hi,x+16),k=pvHash(j,r,41);if(q-p>1&&(k<.16||k>.86))Q(U(p),U(q),Math.max(t0,r*6),Math.min(e,r*6+6),k<.16?'rgba(38,16,14,.22)':'rgba(255,214,190,.13)');if(x>lo+1&&x<hi-1)V.push([x,Math.max(t0,r*6),Math.min(e,r*6+6)])}
 g.strokeStyle='rgba(222,206,190,.3)';g.lineWidth=.8;g.beginPath();for(let r=Math.max(1,r0);r<r1;r++){if(r*6<=t0)continue;const p=R.P(lo,r*6),q=R.P(hi,r*6);g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1])}for(const[x,a,b]of V){const p=R.P(x,a),q=R.P(x,b);g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1])}g.stroke();
 if(t0<8)Q(0,1,t0,Math.min(8,t1),pvSh('#6f6a64',L));if(t1>top)Q(0,1,Math.max(t0,top),t1,pvSh('#b4aca0',L))}
// the offices' painted walls: grey-green below, cream over it, a dark skirting
function biPaint(g,s,t0,t1,L,pr,Q){const a=(h0,h1,c)=>{const p=Math.max(t0,h0),q=Math.min(t1,h1);if(q>p)Q(0,1,p,q,pvSh(c,L))};a(0,6,'#3f3a38');a(6,36,'#7f9186');a(36,38.4,'#4c5a52');a(38.4,200,'#d5ccb9')}
const BIWIN=wmWindow({trim:'#4e545d',w:44,h0:36,h1:78,lit:(w,s)=>s.out?'#ffd68a':w.x0>950?(biSide(s)=='hall'?'#ffd68a':'#7d8078'):null});
for(const f of[biSteel,biBrickW,biPaint])f.over=BIWIN;
PVWMAT[BIM]=(w,s)=>{const k=wmOf(w).s;return k=='metal'?biSteel:k=='brick'?biBrickW:k=='wall'?biPaint:null};
// a roll-up door, up: striped posts, the curtain's end hanging under the lintel with its rubber edge, the wall over it
PVWPM[BIM]={cap:{metal:'#7d848e',brick:'#a89f94',wall:'#c2b9a8',window:'#a89f94',door:'#8d8a88',sdoor:'#8d8a88',rollup:'#7d848e'},
 rollup(g,s,H,L,pr,Q,ln,w){const len=Math.hypot(s.bx-s.ax,s.by-s.ay)||1,rc=w.c||'#c8ccd2',h1=.8*H,h0=.7*H;if(len<20)return biSteel(g,s,0,H,L,pr,Q,w);const j=6/len;for(const[a,b]of[[0,j],[1-j,1]]){Q(a,b,0,h1,pvSh('#5e646d',L));for(let k=0;k<6;k++)Q(a,b,k*9,k*9+9,pvSh(k%2?'#1b181f':'#e0a828',L))}
  Q(j,1-j,h0,h1,pvSh(rc,L*.95));g.strokeStyle='rgba(16,14,22,.34)';g.lineWidth=1;g.beginPath();for(let t=h0+3.4;t<h1;t+=3.4)ln(t);g.stroke();Q(j,1-j,h0-2,h0,'#16141a');biSteel(g,s,h1,H,L,pr,Q,w);Q(0,1,h1,h1+3,pvSh('#4a4e56',L))}};
PVWNEAR.add(BIM);
// behind the hall's north wall the player shows through it from farther off: the wall is 40 higher, so it covers more of the ground behind it
{const f0=pvFlatNorth;pvFlatNorth=function(V,me){if(typeof HS=='undefined'||!HS||HS.CM!=BIM)return f0(V,me);const r=PVFN.r;PVFN.r=112;try{return f0(V,me)}finally{PVFN.r=r}}}

// ================= lamps on the walls; where light falls =================
// ---- a floodlight on the outside of a wall (walllight): over the roll-up doors on the hall (its walls are higher), over a people door on the offices ----
function biWlamp(v){const F=whWallFace(v.x,v.y,34,1);if(!F)return null;const o=v.o||{},K=pvpKit({x:v.x,y:v.y,a:F.a},0),tb=-F.d,D='#2a2a30',Lc=cmCol(o.c,'#fff2c8'),h=v.x>930?119:87;K.box(-5,5,tb,tb+1.6,h-7,h+7,'#4a4e56',D).rod([0,tb+1.6,h+2],[0,tb+8,h+3],2,D);K.layer();biX(K,[[tb+6,h-2],[tb+15,h+1.6],[tb+14,h+7],[tb+6,h+6]],-8,8,['#26262c','#33363e','#565b66','#3a3d46'],'#33363e','s');
 K.F.push({P:[[-6.6,tb+7.4,h-1.7],[6.6,tb+7.4,h-1.7],[6.6,tb+14.2,h+1],[-6.6,tb+14.2,h+1]].map(p=>K.Fr.W3(...p)),n:K.Fr.V3(0,.36,-.93),col:Lc});
 const LT=!v.flat&&PVMD&&PVMD.lt,P_=LT?cmLtP(LT.t):null,k=P_?P_.lit*Math.max(0,Math.min(1,+LT.a||0)):0;if(k>.02){const W3=K.Fr.W3;K.layer();K.F.push({P:[W3(-7,tb+13,h),W3(7,tb+13,h),W3(40,tb+74,0),W3(-40,tb+74,0)],n:K.Fr.V3(0,.94,.34),gl:cmLtRGB(Lc).concat(Math.min(.46,.2+k*.3))})}
 const M=K.done(h+7);M.wm=1;M.shadow=()=>{};return Math.cos(F.a)<-.5?M:tpLit(M,K,[[0,tb+13,h,Lc,28]])}   // (on a north wall it shines away from us, behind the building: only its light on the ground shows)
s2Own('foundry',{walllight:[biWlamp,0]});
// (as OB[k].lt: from the prop's place, turned with it)
TPLTM[BIM]={furnace:[{dx:0,dy:-8,r:240,i:1,c:'#ff8a3a',f:'fire'}],arcfurn:[{dx:0,dy:-24,r:230,i:.9,c:'#ffb060'}],forge:[{dx:0,dy:2,r:92,i:.7,c:'#ff8a3a',f:'flk'}],bcrane:[{dx:0,dy:-28,r:190,i:.75}],ycrane:[{dx:-28,dy:-18,r:210,i:.8}],
 floodtower:[{dx:-10,dy:8,r:540,w:40,a:-12},{dx:10,dy:8,r:540,w:40,a:12},{dx:0,dy:34,r:110,i:.6}],billboard:[{dx:-78,dy:-66,r:130,i:.9,c:'#fff2c8'},{dx:78,dy:-66,r:130,i:.9,c:'#fff2c8'}],walllight:[{dx:0,dy:-4,r:180,w:52}]};

// ================= light on the walls =================
// The light map lies on the ground: a wall stops a light at its foot. But a wall seen from the south is drawn north of its foot, over what is behind it, so the inside
// of the hall's north wall, and the furnaces' tops against it, stayed as dark as the night outside. On this map a light south of a wall reaches as far north as
// that wall is drawn well up the screen (104 px for the hall's, 70 for the offices'); a light north of it still stops at its foot. (The rectangle is turned
// inside out for that: its far line from the south is north of its near line from the north; world/kit-lighting.js cmLtVis asks for no more than those two lines.)
// the yard's floodlights don't shine on the roofs that stand before them on the screen; the hall's lamps glow in its skylights
CMLWALL[BIM]=(q,k,amb)=>s2RoofNight(q,amb,k>.3?'#ffffff':null);
{const f0=cmLtBlk;cmLtBlk=function(d){const O=f0(d);if(!d||d.id!=BIM||!d.pv)return O;O.R.forEach((r,i)=>{if(r[2]<=r[3])return;const k=biHall({x0:r[0],y0:r[1],x1:r[0]+r[2],y1:r[1]+r[3]})?104:70,y1=r[1]+r[3]-k;
  for(let j=Math.floor(y1/O.C);j<=Math.floor(r[1]/O.C);j++)for(let c=Math.floor(r[0]/O.C);c<=Math.floor((r[0]+r[2])/O.C);c++){const q=c+','+j,a=O.G.get(q);if(!a)O.G.set(q,[i]);else if(!a.includes(i))a.push(i)}r[3]=y1-r[1]});return O}}
// A big zombie or a boss beside a north-south wall, on its far side from the camera: the engine cuts away what of them would hang over the wall only when their middle
// is within 16 px of it, and theirs never is (a mini-boss is 32 to 38 round, its picture twice as wide): an arm showed in the next room. Cut at the wall by their size
{const f0=pvActClip;pvActClip=function(x,y,big,who){let k=f0(x,y,big,who);const V=HS&&HS.PV;if(!V||HS.CM!=BIM||!big||!who||!X||V.z)return k;const T=ZT[who.t],R=(T&&T.r||16)*2.2,cx=cam.x+W/2,yf=y+(dpWho(who)||[16])[0];let a=-1e9,b=1e9;
  for(const w of V.W){if(w.walk||PVLOW[w.s]||(w.al||1)<.66||w.y1-w.y0<=w.x1-w.x0||yf<w.y0||yf>w.y1)continue;if(cx<w.x0&&x>=w.x1&&x<w.x1+R)a=Math.max(a,w.x1);else if(cx>w.x1&&x<=w.x0&&x>w.x0-R)b=Math.min(b,w.x0)}
  if(a<-1e8&&b>1e8)return k;if(!k){X.save();k=true}X.beginPath();X.rect(Math.max(a,x-900),y-900,Math.min(b,x+900)-Math.max(a,x-900),1800);X.clip();return k}}
