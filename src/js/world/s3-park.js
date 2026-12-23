//# world/s3-park.js — City Park in the 2.5D view: its own models, wall looks, collision bases and lights (Dec 22, 2026)
//# Its functions and constants start with pkm / PKM (one global scope: two modules with the same name, and the later one silently wins; pk…, PK… also belong to
//# the park's flat pictures in maps/props/kit-park.js and world/kit-park.js).
const PKMID='builtin-park',pkmOn=d=>{d=d||(typeof PVMD!='undefined'?PVMD:null);return !!(d&&d.id===PKMID)};
const pkmErr=[];   // what went wrong while building (the suite wants none)
// a number from 0 to 1 that goes by the spot a thing stands on, and a prop's own var
const pkmH=(v,k)=>pvHash(Math.round(v.x),Math.round(v.y),k+1201),pkmV=v=>v.o&&v.o.vr!=null?+v.o.vr:pkmH(v,1);

// ================= shapes more than one piece here uses =================
// one part of a piece of several (a tower, a bridge): fn fills its kit, H its height; its pushed-out bodies stay with it. The parts sort for themselves among everything
// else (pkmJoin: the first carries the others and throws the shadow of all). o: fields of the part's model (ov: hangs over people, …)
function pkmPart(v,L,H,fn,o){const n0=typeof PVVX!='undefined'&&PVVX?PVVX.length:-1,K=pvpKit(v,0);fn(K);const M=K.done(H);if(n0>=0)M.EX=PVVX.splice(n0);if(o)Object.assign(M,o);L.push(M);return M}
function pkmJoin(L){const M=L[0];M.also=L.slice(1);M.shadow=g=>pvpShadow(g,L.flatMap(p=>p.S));return M}
// how light a rounded face is that looks along n (map axes)
const pkmLt=n=>.56+.58*Math.max(0,n[0]*MNLD[0]+n[1]*MNLD[1]+n[2]*MNLD[2]);
// a ring as round as a tyre about c [s, t, h]: R to the middle of its tube, r the tube's; ax 't': it stands and faces south, 's': it stands and faces along, 'h': it lies.
// cf: its colour, or (i, j) → the colour of a piece round the ring and round the tube; o.k: the tube flatter or fatter along the axis
function pkmTorus(K,c,R,r,ax,n,m,cf,o){o=o||{};const{W3,V3}=K.Fr,T=6.28319,at=(a,b)=>{const q=R+r*Math.cos(b),z=r*Math.sin(b)*(o.k||1),u=q*Math.cos(a),w=q*Math.sin(a);return ax=='t'?[c[0]+u,c[1]+z,c[2]+w]:ax=='s'?[c[0]+z,c[1]+u,c[2]+w]:[c[0]+u,c[1]+w,c[2]+z]},G=Array.from({length:n},(_,i)=>Array.from({length:m},(_,j)=>W3(...at(i/n*T,j/m*T))));
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=(i+.5)/n*T,b=(j+.5)/m*T,cb=Math.cos(b),sb=Math.sin(b),N=ax=='t'?V3(cb*Math.cos(a),sb,cb*Math.sin(a)):ax=='s'?V3(sb,cb*Math.cos(a),cb*Math.sin(a)):V3(cb*Math.cos(a),cb*Math.sin(a),sb),I=(i+1)%n,J=(j+1)%m;
  K.F.push({P:[G[i][j],G[I][j],G[I][J],G[i][J]],n:N,nl:1,col:pcSh(typeof cf=='function'?cf(i,j):cf,pkmLt(N))})}
 const M_=Array.from({length:n},(_,i)=>W3(...at(i/n*T,Math.PI/2).map((x,q)=>q==(ax=='t'?1:ax=='s'?0:2)?c[q]:x)));for(let i=0;i<n;i++)K.S.push({A:M_[i],B:M_[(i+1)%n],w:r*1.6});
 const e=R+r,Q=ax=='h'?[[-e,-e],[e,-e],[e,e],[-e,e]].map(p=>W3(c[0]+p[0],c[1]+p[1],0)):ax=='t'?[[-e,-r],[e,-r],[e,r],[-e,r]].map(p=>W3(c[0]+p[0],c[1]+p[1],0)):[[-r,-e],[r,-e],[r,e],[-r,e]].map(p=>W3(c[0]+p[0],c[1]+p[1],0));
 if(!o.nh)K.hide(Q,Math.max(0,c[2]-(ax=='h'?r:e)),c[2]+(ax=='h'?r:e),G.flat());return K}
// a face of four corners [s, t, h] (A, B its foot from left to right as it is seen, C, D its top above B and A) with a picture over it
function pkmQ(K,A,B,C,D,n,col,tex,o){const W=K.Fr.W3;return hwQuad(K,W(...A),W(...B),W(...C),W(...D),K.Fr.V3(...n),col,tex,o)}
// a hip roof from eaves E to ridge R over s0..s1 × t0..t1 (its ridge along the longer way), its fascia f high under the eaves; C [south, west, north, east] colours;
// tx(w, h, colour) → the picture of a slope (its top at the ridge)
function pkmHip(K,s0,s1,t0,t1,E,R,C,tx,f=4,fc){const{W3,V3}=K.Fr,w=s1-s0,d=t1-t0,k=Math.min(w,d)/2,sm=(s0+s1)/2,tm=(t0+t1)/2,a=w>=d?[s0+k,tm]:[sm,t0+k],b=w>=d?[s1-k,tm]:[sm,t1-k],dh=R-E,l=Math.hypot(k,dh);
 K.box(s0,s1,t0,t1,E-f,E,fc||pcSh(C[2],.8),fc||pcSh(C[2],.8));K.layer();
 const put=(P,n,c,o,u,v_)=>{const h=Math.max(4,Math.round(l)),W=Math.max(4,Math.round(Math.hypot(u[0],u[1]))),T=tx?tx(W,h,c):null,F={P:P.map(p=>W3(...p)),n:V3(n[0]*dh/l,n[1]*dh/l,k/l),col:c};if(T){F.tex=T;F.O=W3(...o);F.Ua=pvvMul(V3(u[0],u[1],0),1/T.width);F.Va=pvvMul([...V3(v_[0],v_[1],0).slice(0,2),-dh],1/T.height)}K.F.push(F)};
 put([[s0,t1,E],[s1,t1,E],[b[0],b[1],R],[a[0],a[1],R]].filter((p,i,L)=>i<3||p[0]!=L[2][0]||p[1]!=L[2][1]),[0,1],C[0],[s0,t1-k,R],[w,0],[0,k]);
 put([[s1,t0,E],[s0,t0,E],[a[0],w>=d?a[1]:t0+k,R],[b[0],w>=d?b[1]:t0+k,R]].filter((p,i,L)=>i<3||p[0]!=L[2][0]||p[1]!=L[2][1]),[0,-1],C[2],[s1,t0+k,R],[-w,0],[0,-k]);
 put([[s0,t0,E],[s0,t1,E],[a[0],w>=d?a[1]:t1-k,R],[a[0],w>=d?a[1]:t0+k,R]].filter((p,i,L)=>i<3||p[0]!=L[2][0]||p[1]!=L[2][1]),[-1,0],C[1],[s0+k,t0,R],[0,d],[-k,0]);
 put([[s1,t1,E],[s1,t0,E],[b[0],w>=d?b[1]:t0+k,R],[b[0],w>=d?b[1]:t1-k,R]].filter((p,i,L)=>i<3||p[0]!=L[2][0]||p[1]!=L[2][1]),[1,0],C[3],[s1-k,t1,R],[0,-d],[k,0]);
 // the hips and the ridge
 K.layer();const rc=pcSh(C[0],1.16);for(const[p,q]of w>=d?[[[s0,t0],a],[[s0,t1],a],[[s1,t0],b],[[s1,t1],b]]:[[[s0,t0],a],[[s1,t0],a],[[s0,t1],b],[[s1,t1],b]])K.rod([p[0],p[1],E+.6],[q[0],q[1],R+.6],2.2,rc,1.4);if(Math.hypot(b[0]-a[0],b[1]-a[1])>1)K.rod([a[0],a[1],R+.6],[b[0],b[1],R+.6],2.8,rc,1.8);
 const Q=[[s0,t0],[s1,t0],[s1,t1],[s0,t1]];K.S.push({P:Q.map(p=>W3(p[0],p[1],E+dh*.35)),lo:E-f});K.hide(Q.map(p=>W3(p[0],p[1],0)),E-f,R,Q.map(p=>W3(p[0],p[1],E-f)).concat(Q.map(p=>W3(p[0],p[1],E)),[W3(a[0],a[1],R),W3(b[0],b[1],R)]));return K}
// a trough that slides down a line of points [s, t, h] (a slide): w wide, its sides wh high and leaning out a little; c its colour, ci its inside
function pkmChute(K,P,w,wh,c,ci){const W=K.Fr.W3,N=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]}),at=(i,k,o,h)=>W(P[i][0]+N[i][0]*(k*w/2+o),P[i][1]+N[i][1]*(k*w/2+o),P[i][2]+h),lip=pcSh(c,1.2);
 for(let i=0;i+1<P.length;i++){const d=[P[i+1][0]-P[i][0],P[i+1][1]-P[i][1],P[i+1][2]-P[i][2]],l=Math.hypot(...d)||1,g=Math.hypot(d[0],d[1])||1,n=[(N[i][0]+N[i+1][0])/2,(N[i][1]+N[i+1][1])/2],up=K.Fr.V3(-d[0]/g*d[2]/l,-d[1]/g*d[2]/l,g/l);
  K.F.push({P:[at(i,-1,0,0),at(i,1,0,0),at(i+1,1,0,0),at(i+1,-1,0,0)],n:up,col:i%2?ci:pcSh(ci,1.05)});
  for(const k of[-1,1]){const O=K.Fr.V3(n[0]*k,n[1]*k,0),I=O.map(x=>-x);
   K.F.push({P:[at(i,k,0,-3),at(i+1,k,0,-3),at(i+1,k,k*2.4,wh),at(i,k,k*2.4,wh)],n:O,col:c},{P:[at(i,k,0,0),at(i+1,k,0,0),at(i+1,k,k*2.4,wh),at(i,k,k*2.4,wh)],n:I,col:pcSh(c,.9)},{P:[at(i,k,k*2.4-1,wh),at(i+1,k,k*2.4-1,wh),at(i+1,k,k*2.4+1,wh+.6),at(i,k,k*2.4+1,wh+.6)],n:[0,0,1],col:lip})}
  const G=[at(i,-1,-2,0),at(i,1,2,0),at(i+1,1,2,0),at(i+1,-1,-2,0)],z=[P[i][2],P[i+1][2]],Q=[[i,-1],[i,1],[i+1,1],[i+1,-1]].flatMap(([j,k])=>[at(j,k,k*2,-3),at(j,k,k*2,wh)]);K.S.push({P:G});K.hide(G.map(p=>[p[0],p[1],0]),Math.max(0,Math.min(...z)-3),Math.max(...z)+wh,Q)}
 return K}

// ================= the playground =================
const PKMP={post:'#98a0ac',postd:'#747c88',red:'#cf3d34',yel:'#e8ac2c',blu:'#2f86c8',grn:'#3f9a4a',pnk:'#e0609a',tan:'#b8803c',chn:'#aeb4be',seat:'#26232b'};
// ---- the swing set (swing): two splayed A-frames under a beam higher than anybody, a belt seat on its chains and one that hangs from a single chain ----
function pkmSwing(v){const K=pvpKit(v,0),RD='#a8443a',RL='#c2584a',CH=PKMP.chn,SB=PKMP.seat,H=108,X=50,T=24;
 for(const s of[-X,X]){const e=Math.sign(s)*3;for(const t of[-T,T])K.box(s+e-3.4,s+e+3.4,t-3.4,t+3.4,0,1.6,'#6a6e78','#4a4e58').rod([s+e,t,1],[s,t*.06,H-1],4.2,RD);K.rod([s+e*.7,-T*.64,38],[s+e*.7,T*.64,38],2.8,RD)}
 K.layer().rod([-X-5,0,H+1],[X+5,0,H+1],5.4,RL);for(const s of[-X,X])K.box(s-4,s+4,-4,4,H-4,H+5,RL,RD);for(const s of[-33,-13,11,31])K.box(s-1.6,s+1.6,-2,2,H-4.4,H-1.6,'#5a5e68','#3a3d46');
 K.layer().rod([-33,0,H-3],[-32,1,21],1.3,CH).rod([-13,0,H-3],[-14,1,21],1.3,CH);
 K.box(-32.6,-27,-3,5,19,21.4,SB,'#16131a').box(-27.4,-18.6,-3.4,5.4,17.4,19.8,'#322e38','#16131a').box(-19,-13.4,-3,5,19,21.4,SB,'#16131a');
 // the broken one: a stub of chain left on its hook, the seat hanging straight down from the other
 K.rod([11,0,H-3],[12.6,1,H-26],1.3,CH).rod([31,0,H-3],[31,0,31],1.3,CH).rod([31,0,31],[29.6,.8,11],8,SB,2.4).rod([29.6,.8,11],[26.4,1.6,4],1.2,CH);
 return K.done(H+4)}
// ---- the slide (slide): a ladder up to a deck above people's heads, a hood over the top, the yellow chute down to the east ----
function pkmSlide(v){const K=pvpKit(v,0),GY=PKMP.post,RG='#cfd4dc',BL='#3a6fb5',BD='#274f86',YL='#e8b034',P=86,c=(q,w,h,f)=>{spR(q,f,0,0,w,h);spR(q,pcSh(f,1.16),0,0,w,1.6);spR(q,pcSh(f,.8),0,h-2,w,2)};
 for(const s of[-59,-41])for(const t of[-9,9])K.box(s-2.6,s+2.6,t-2.6,t+2.6,0,1.4,'#6a6e78','#4a4e58').rod([s,t,1],[s,t,P-3],3,GY);
 K.rod([-59,-9,34],[-41,-9,34],1.8,GY).rod([-59,9,34],[-41,9,34],1.8,GY).rod([14,-7,0],[14,-7,37],2.8,GY).rod([14,7,0],[14,7,37],2.8,GY).rod([14,-8,36],[14,8,36],2.6,GY);
 for(const t of[-8,8])K.rod([-75,t,0],[-61,t,P+3],2.8,GY);for(let i=1;i<9;i++){const h=i*10,s=-75+14*h/(P+3);K.rod([s,-8,h],[s,8,h],2,RG)}
 K.layer().box(-62,-39,-11,11,P-3,P,BL,BD).layer();
 for(const t of[-10.6,10.6]){const tx=whTx('pkm|slp',22,22,(q,w,h)=>{c(q,w,h,'#3f86d0');q.fillStyle='#16324e';q.beginPath();q.arc(11,11,6,0,7);q.fill();q.fillStyle='#8cc4ea';q.beginPath();q.arc(11,11,4.8,0,7);q.fill();spR(q,'rgba(255,255,255,.6)',8,8,3,1.4)});K.box(-61.5,-39.5,t-.8,t+.8,P,P+22,BL,BD,{long:tx})}
 for(const t of[-9,9])K.rod([-61,t,P],[-61,t,P+38],2.4,GY).rod([-61,t,P+38],[-52,t,P+45],2.4,GY);K.rod([-39.5,-10,P+22],[-39.5,-10,P+33],2.6,YL).rod([-39.5,10,P+22],[-39.5,10,P+33],2.6,YL).rod([-39.5,-10,P+33],[-39.5,10,P+33],2.8,YL);
 K.layer();pkmChute(K,[[-40,0,P],[-30,0,P-3],[-14,0,P-20],[4,0,P-41],[22,0,P-62],[38,0,16],[50,0,10],[60,0,8.6],[70,0,8.6]],17,8,YL,'#f2c65a');for(const t of[-6,6])K.rod([64,t,0],[64,t,6],2.2,GY);
 return K.done(P+46)}
// a picture for a panel of coloured plastic: a rim, screws in its corners, then fn
const pkmPl=(k,w,h,c,fn)=>whTx('pkm|pl|'+k,w,h,(q,W_,H_)=>{spR(q,pcSh(c,.62),0,0,W_,H_);spR(q,c,1.4,1.4,W_-2.8,H_-2.8);spR(q,pcSh(c,1.18),1.4,1.4,W_-2.8,1.6);spR(q,pcSh(c,.84),1.4,H_-3.4,W_-2.8,2);if(fn)fn(q,W_,H_);for(const x of[3.4,W_-4.6])for(const y of[4,H_-5.6])spR(q,'#c8ccd4',x,y,1.4,1.4)});
const pkmDot=(q,c,x,y,r)=>{q.fillStyle=c;q.beginPath();q.arc(x,y,r,0,7);q.fill()};
// ribbed metal or shingles on a play tower's roof
const pkmRoofTx=(w,h,c)=>whTx('pkm|rt|'+w+'|'+h+'|'+c,w,h,(q,W_,H_)=>{spR(q,c,0,0,W_,H_);for(let y=0;y<H_;y+=7){spR(q,pcSh(c,.84),0,y,W_,1.2);spR(q,pcSh(c,1.12),0,y+1.2,W_,1)}for(let r=0;r*7<H_;r++)for(let x=(r%2)*5;x<W_;x+=10)spR(q,pcSh(c,.86),x,r*7,1,7)});
// one play tower: a playhouse of panels up to 64 on its foot (B: pictures south, north, west, east), a deck at P, a guard on the sides in G (s, n, w, e → its colour), four posts, a hip roof
const PKMT={P:86,E:140,R:168};
function pkmTower(v,L,s0,s1,T,c,B,G,o){o=o||{};const{P,E,R}=PKMT,rc=[c,pcSh(c,1.1),pcSh(c,.72),pcSh(c,.82)],post=PKMP.post;return pkmPart(v,L,R,K=>{
  if(B)whBox(K,s0,s1,-T,T,0,64,'#33363f','#33363f',{pt:B[0],nt:B[1],s0:B[2],s1:B[3]});K.layer();
  for(const s of[s0+2.4,s1-2.4])for(const t of[-T+2.4,T-2.4])K.rod([s,t,B?60:0],[s,t,P-3],4.6,post);
  K.layer().box(s0-1,s1+1,-T-1,T+1,P-4,P,o.deck||PKMP.yel,pcSh(o.deck||PKMP.yel,.74)).layer();
  const pn=(k,w,col)=>pkmPl('g'+k+w+col,w,27,col,(q,W_,H_)=>{if(k%2){for(let x=7;x<W_-6;x+=6)spR(q,'#e8ecf2',x,5,2.4,H_-9)}else{pkmDot(q,pcSh(col,.6),W_/2,H_/2,8);pkmDot(q,'#a9d8f0',W_/2,H_/2,6.6);spR(q,'rgba(255,255,255,.7)',W_/2-4,H_/2-4,3,1.6)}});
  if(G.s)K.box(s0+4.6,s1-4.6,T-2.8,T-1,P+1,P+28,G.s,pcSh(G.s,.7),{long:pn(1,Math.round(s1-s0-9),G.s)});if(G.n)K.box(s0+4.6,s1-4.6,-T+1,-T+2.8,P+1,P+28,G.n,pcSh(G.n,.7),{long:pn(2,Math.round(s1-s0-9),G.n)});
  if(G.w)K.box(s0+1,s0+2.8,-T+4.6,T-4.6,P+1,P+28,G.w,pcSh(G.w,.7),{end:pn(2,Math.round(T*2-9),G.w)});if(G.e)K.box(s1-2.8,s1-1,-T+4.6,T-4.6,P+1,P+28,G.e,pcSh(G.e,.7),{end:pn(2,Math.round(T*2-9),G.e)});
  for(const s of[s0+2.4,s1-2.4])for(const t of[-T+2.4,T-2.4])K.rod([s,t,P],[s,t,E-3],4.6,post);
  if(o.sign){K.layer();K.box(s0-1,s1+1,T-1,T+1.6,P+2,P+25,'#f0c02c','#8a6a14',{pt:whTx('pkm|fz'+o.sign,Math.round(s1-s0+2)*2,46,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,'#f2c430',2.4,2.4,w-4.8,h-4.8);spR(q,'#ffe07a',2.4,2.4,w-4.8,3);const W=o.sign.split(' ');W.forEach((t,i)=>{q.save();q.translate(w/2,h*(i+.5)/W.length+1.5);q.scale(1,1.5);kpText(q,t,0,0,w-14,14,'#1c1a22','Arial Black, Arial, sans-serif');q.restore()})})})}
  K.layer();pkmHip(K,s0-6,s1+6,-T-6,T+6,E,R,rc,pkmRoofTx,4,pcSh(c,.6));K.box((s0+s1)/2-2,(s0+s1)/2+2,-2,2,R,R+4,'#f0c02c','#b88a18')},o.m)}
// ---- the big climber (bigjg): three play towers in a row, their decks above people's heads: under the plank bridge and the monkey bars between them there is room to run. A cargo net
// up its west end, a roller slide off the east one ----
const PKMB={T:25,X:[[-166,-118],[-24,24],[118,166]]};
function pkmBigJg(v){const L=[],{T,X}=PKMB,{P}=PKMT,{red,yel,blu,grn,pnk,chn,tan}=PKMP,w=48,d=T*2,pl=(k,c,fn,W)=>pkmPl('bj'+k,W||w,64,c,fn),hole=(q,x,y,r,c)=>{pkmDot(q,pcSh(c,.5),x,y,r+1.6);pkmDot(q,'#241f2a',x,y,r)};
 // the red tower: a pink crawl-through dome in its foot, holes to look out of
 pkmTower(v,L,X[0][0],X[0][1],T,red,[pl('r0',yel,(q,W,H)=>{pkmDot(q,'#8a2c56',W/2,H-10,18);pkmDot(q,pnk,W/2,H-10,16.4);pkmDot(q,'#2a1a26',W/2,H-10,12);spR(q,yel,2,H-10,W-4,7);spR(q,pcSh(yel,.84),2,H-4,W-4,2);for(const[x,c]of[[9,red],[24,blu],[39,grn]])pkmDot(q,c,x,14,4)}),pl('r1',yel,(q,W,H)=>hole(q,W/2,26,11,yel)),pl('r2',red,(q,W,H)=>{for(let i=0;i<9;i++)pkmDot(q,[yel,'#f4f1e6',blu,grn][i%4],8+(i*13)%(W-14),9+i*5.6,2.6)},d),pl('r3',red,(q,W,H)=>hole(q,W/2,30,12,red),d)],{s:blu,n:yel,w:0,e:0});
 // the blue tower: FUN ZONE over a play shop with its counter and awning
 pkmTower(v,L,X[1][0],X[1][1],T,blu,[pl('b0','#3f9ad8',(q,W,H)=>{spR(q,'#1c2a3a',7,16,W-14,22);spR(q,'#35506a',8,17,W-16,8);for(let i=0;i<4;i++)spR(q,[red,yel,grn,pnk][i],10+i*7.4,27,5,7);spR(q,'#f4f1e6',4,38,W-8,4);spR(q,'#c8c2b4',4,42,W-8,1.6);for(let x=5,i=0;x<W-6;x+=6,i++)spR(q,i%2?'#f4f1e6':red,x,8,6,8);for(let i=0;i<3;i++)pkmDot(q,yel,12+i*12,53,3.6)}),pl('b1','#3f9ad8',(q,W,H)=>hole(q,W/2,30,12,'#3f9ad8')),pl('b2',blu,(q,W,H)=>hole(q,W/2,30,11,blu),d),pl('b3',blu,(q,W,H)=>hole(q,W/2,30,11,blu),d)],{s:yel,n:yel,w:0,e:0},{sign:'FUN ZONE',deck:blu});
 // the green tower: noughts and crosses to turn in its foot
 pkmTower(v,L,X[2][0],X[2][1],T,grn,[pl('g0',yel,(q,W,H)=>{for(let r=0;r<3;r++)for(let c=0;c<3;c++){const x=7+c*12,y=9+r*14;spR(q,'#1c2a3a',x,y,10.4,11.4);spR(q,(r+c)%2?red:'#f4f1e6',x+1,y+1,8.4,9.4);q.strokeStyle=(r+c)%2?'#f4f1e6':blu;q.lineWidth=1.8;q.beginPath();if((r+c)%2){q.moveTo(x+3,y+3);q.lineTo(x+7.6,y+8.4);q.moveTo(x+7.6,y+3);q.lineTo(x+3,y+8.4)}else q.arc(x+5.2,y+5.7,2.8,0,7);q.stroke()}}),pl('g1',grn,(q,W,H)=>hole(q,W/2,30,12,grn)),pl('g2',grn,(q,W,H)=>hole(q,W/2,30,11,grn),d),pl('g3',grn,(q,W,H)=>{for(let i=0;i<5;i++)spR(q,'#f4f1e6',8,12+i*9,W-16,3)},d)],{s:yel,n:red,w:0,e:0});
 // the plank bridge, sagging a little, chains along both sides
 pkmPart(v,L,P+30,K=>{const x0=X[0][1]+1,x1=X[1][0]-1,n=11,q=(x1-x0)/n,bh=i=>P-1-Math.sin(i/n*Math.PI)*6;for(let i=0;i<n;i++)K.box(x0+i*q,x0+(i+1)*q-1,-14,14,bh(i+.5)-3,bh(i+.5),i%2?'#efb63c':yel,pcSh(yel,.7));K.layer();
   for(const t of[-15,15])for(let i=0;i<n;i++){K.rod([x0+i*q,t,bh(i)+24-Math.sin(i/n*Math.PI)*2],[x0+(i+1)*q,t,bh(i+1)+24-Math.sin((i+1)/n*Math.PI)*2],1.6,chn);if(i)K.rod([x0+i*q,t,bh(i)-1],[x0+i*q,t,bh(i)+23],1,chn)}},{ov:1,ovm:.34,h0:P-10});
 // monkey bars across the other gap: two rails up at the roofs' foot, rungs, a handle here and there
 pkmPart(v,L,PKMT.E-8,K=>{const x0=X[1][1]-1,x1=X[2][0]+1,h=PKMT.E-14;for(let i=0;i<8;i++){const s=x0+6+i*(x1-x0-12)/7;K.rod([s,-15,h],[s,15,h],2.2,i%2?'#d8dce4':red)}K.layer();for(const t of[-15,15])K.rod([x0,t,h+1],[x1,t,h+1],3.6,blu);for(const s of[x0+22,x0+58])K.rod([s,0,h-1],[s,0,h-13],1,chn).rod([s-5,0,h-14],[s+5,0,h-14],1.8,yel)},{ov:1,ovm:.4,h0:P+10});
 // the cargo net leaning on the west end
 pkmPart(v,L,P+2,K=>{const s0=X[0][0]-30,s1=X[0][0]-2,h=P-1,RP=tan;for(const t of[-T+3,T-3])K.rod([s0,t,0],[s1,t,h],3.2,PKMP.postd);K.layer();for(let i=1;i<6;i++){const t=-T+3+i*(T*2-6)/6;K.rod([s0,t,0],[s1,t,h],1.5,RP)}for(let i=1;i<9;i++){const k=i/9;K.rod([s0+(s1-s0)*k,-T+3,h*k],[s0+(s1-s0)*k,T-3,h*k],1.5,i%3?RP:'#e0a24c')}});
 // the roller slide off the east end
 pkmPart(v,L,P+10,K=>{pkmChute(K,[[X[2][1]-1,0,P],[X[2][1]+10,0,P-6],[X[2][1]+34,0,P-34],[X[2][1]+56,0,P-60],[X[2][1]+70,0,14],[X[2][1]+84,0,10],[X[2][1]+92,0,10]],20,8,yel,'#c98a24');K.layer();for(let i=0;i<21;i++){const k=(i+.5)/21,s=X[2][1]+4+k*84,PT=[[X[2][1]-1,P],[X[2][1]+10,P-6],[X[2][1]+34,P-34],[X[2][1]+56,P-60],[X[2][1]+70,14],[X[2][1]+84,10],[X[2][1]+92,10]];let h=10;for(let j=0;j+1<PT.length;j++)if(s>=PT[j][0]&&s<=PT[j+1][0])h=PT[j][1]+(PT[j+1][1]-PT[j][1])*(s-PT[j][0])/(PT[j+1][0]-PT[j][0]);K.rod([s,-9,h+1],[s,9,h+1],2,'#5a4420')}for(const t of[-7,7])K.rod([X[2][1]+84,t,0],[X[2][1]+84,t,8],2.6,PKMP.postd);K.rod([X[2][1]+34,-8,0],[X[2][1]+34,-8,P-37],2.8,PKMP.postd).rod([X[2][1]+34,8,0],[X[2][1]+34,8,P-37],2.8,PKMP.postd)});
 return pkmJoin(L)}

// ---- the second climber (jg2): one wide deck under a purple roof with room to run beneath it, a teal slide that swings round to the south, a trapeze and a chain ladder on its open
// side, a slatted drum with a red rim to climb up by ----
function pkmJg2(v){const L=[],{P,E,R}=PKMT,X=52,T=26,PU='#6b44b0',{post,yel,chn,red}=PKMP;
 // the four posts, down to the ground
 pkmPart(v,L,P-3,K=>{for(const s of[-X,X])for(const t of[-T,T])K.box(s-4,s+4,t-4,t+4,0,1.6,'#6a6e78','#4a4e58').rod([s,t,1],[s,t,P-3],5,post)});
 // the deck with its guards and roof, over people
 pkmPart(v,L,R,K=>{K.box(-X-3,X+3,-T-3,T+3,P-4,P,yel,pcSh(yel,.72)).layer();const g=(w,k)=>whTx('pkm|j2'+w+k,w,27,(q,W,H)=>{const c=['#8a5fd0','#e8ac2c'][k];spR(q,pcSh(c,.62),0,0,W,H);spR(q,c,1.4,1.4,W-2.8,H-2.8);if(k){for(let x=6;x<W-5;x+=6)spR(q,'#f4f1e6',x,5,2.4,H-9)}else for(const x of[W*.25,W*.75]){pkmDot(q,pcSh(c,.6),x,H/2,8.4);pkmDot(q,'#a9d8f0',x,H/2,7);spR(q,'rgba(255,255,255,.7)',x-4,H/2-4,3,1.6)}spR(q,pcSh(c,1.2),1.4,1.4,W-2.8,1.4)});
   K.box(-X+3,X-3,-T+.4,-T+2.4,P+1,P+28,'#8a5fd0',pcSh('#8a5fd0',.7),{long:g(X*2-6,0)}).box(-X+3,18,T-2.4,T-.4,P+1,P+28,yel,pcSh(yel,.7),{long:g(X+15,1)}).box(-X+.4,-X+2.4,-T+3,T-3,P+1,P+28,'#8a5fd0',pcSh('#8a5fd0',.7),{end:g(T*2-6,1)});
   for(const s of[-X,X])for(const t of[-T,T])K.rod([s,t,P],[s,t,E-3],5,post);K.layer();pkmHip(K,-X-8,X+8,-T-8,T+8,E,R,[PU,pcSh(PU,1.12),pcSh(PU,.72),pcSh(PU,.82)],pkmRoofTx,4,pcSh(PU,.6))},{ov:1,ovm:.3,h0:P-6});
 // the slide: from the deck's east side, down and round to the south
 pkmPart(v,L,P+10,K=>{const TE='#2fb0a4';pkmChute(K,[[X+2,6,P],[X+13,6,P-4],[X+26,8.5,P-15],[X+37,16,P-29],[X+43,28,P-43],[X+44,42,P-57],[X+43,56,18],[X+43,70,11],[X+43,82,10]],19,9,TE,'#48c8ba');K.rod([X+37,16,0],[X+37,16,P-32],3,post).rod([X+43,54,0],[X+43,54,17],3,post).rod([X+36,80,0],[X+36,80,8],2.4,post).rod([X+50,80,0],[X+50,80,8],2.4,post)});
 // the drum at the west end: white slats under a red rim, a pole out of it to the deck
 pkmPart(v,L,62,K=>{K.cyl;for(let i=0;i<14;i++){const a=i/14*6.28319,s=-X-19+Math.cos(a)*14,t=-6+Math.sin(a)*14;K.rod([s,t,0],[s,t,56],3.2,i%2?'#e8ecf0':'#c8ccd4')}K.layer();const p=K.Fr.W3(-X-19,-6,0),K2=pvpKit({x:p[0],y:p[1],a:v.a},0);K2.ring(11,17,55,60,red,pcSh(red,.74),0,6.28319,16);K.F.push(...K2.F);K.S.push(...K2.S);K.HX.push({P:Array.from({length:10},(_,i)=>K.Fr.W3(-X-19+Math.cos(i/10*6.28319)*16,-6+Math.sin(i/10*6.28319)*16,0)),h0:0,h1:60,a:99})});
 // the trapeze and the chain hanging from the open side
 pkmPart(v,L,P-4,K=>{K.rod([28,T-2,P-5],[28,T-2,46],1.2,chn).rod([42,T-2,P-5],[42,T-2,46],1.2,chn).rod([25,T-2,45],[45,T-2,45],3,yel)},{ov:1,ovm:.3,h0:40});
 return pkmJoin(L)}
// ---- the climbing dome (climbdome; its colour): hoops of bars joined in triangles, taller than a child, open to look through ----
function pkmDome(v){const K=pvpKit(v,0),C=twC(v.o,'#d8403a'),D=pcSh(C,.74),L_=pcSh(C,1.16),n=10,R=[[0,48],[27,42],[48,26],[61,0]],at=(j,i)=>{const[h,r]=R[j],a=(i+(j%2)*.5)/n*6.28319;return[Math.cos(a)*r,Math.sin(a)*r,h]};
 for(let i=0;i<n;i++){const p=at(0,i);K.box(p[0]-2.6,p[0]+2.6,p[1]-2.6,p[1]+2.6,0,1.4,'#6a6e78','#4a4e58')}
 for(let j=0;j<3;j++)for(let i=0;i<n;i++){const a=at(j,i),b=at(j+1,i),c=at(j+1,j%2?i+1:i-1+(j==2?1:0)),d=at(j,i+1);if(j==2){K.rod(a,at(3,0),2.4,i%2?C:L_)}else K.rod(a,b,2.4,i%2?C:L_).rod(a,j%2?at(j+1,i+1):at(j+1,i-1+n),2.4,C);K.rod(a,d,j?2.6:3,j?L_:D);if(j==1)K.box(a[0]-2,a[0]+2,a[1]-2,a[1]+2,a[2]-2,a[2]+2,'#c8ccd4','#9aa0a8')}
 K.box(-3,3,-3,3,59,63.5,'#c8ccd4','#9aa0a8');const M=K.done(64);M.over=1;return M}
// ---- the tyre swing (tireswing): four green legs up to a hub, a tyre lying in three chains ----
function pkmTireSwing(v){const K=pvpKit(v,0),G='#3f7a46',D='#2e5e36',CH=PKMP.chn,H=106;
 for(const s of[-1,1])for(const t of[-1,1])K.box(s*40-3.4,s*40+3.4,t*30-3.4,t*30+3.4,0,1.6,'#6a6e78','#4a4e58').rod([s*40,t*30,1],[s*3,t*3,H],4.6,t>0?G:D);
 K.rod([-30,-22,28],[-30,22,28],2.6,D).rod([30,-22,28],[30,22,28],2.6,D);
 K.layer();pkmTorus(K,[0,0,24],15,6,'h',16,6,(i,j)=>j%3?'#33323a':'#4a4954');K.layer();for(let i=0;i<3;i++){const a=i*2.0944+.5;K.rod([Math.cos(a)*15,Math.sin(a)*15,29],[0,0,H-10],1.3,CH)}
 K.layer().box(-6,6,-6,6,H-8,H+3,'#5a5e68','#3a3d46').box(-4,4,-4,4,H+3,H+5,'#7a7e88','#5a5e68');return K.done(H+5)}
// ---- the spring riders (springr; var: a horse, a duck, a bee, a car): a shape cut from thick boards on both sides of a seat, on a big coil spring ----
const PKMSR=[
 {c:'#c8783a',e:'#a8622c',g:[3,37],s:[-9,2,33.6],t:['#c8783a','#8a4a20','#d8884a','#d8884a','#6a3014','#6a3014','#d8884a','#d8884a','#c8783a'],P:[[-15,22],[-17,31],[-13,34.5],[1,33],[5,38],[7,47],[10,50],[12,48],[18,43],[20.5,39.5],[17.5,36.5],[14,38],[12,30],[11,21]],f(q,X,Y){spR(q,'#e0985a',X(-13),Y(34),14,2);spR(q,'#6a3014',X(4),Y(48),3.4,14);spR(q,'#6a3014',X(-17),Y(32),3,10);pkmDot(q,'#16111c',X(13.6),Y(43.6),1.2);spR(q,'#16111c',X(18),Y(40.6),1.6,1);spR(q,'#d8403a',X(-7),Y(34),8,9);spR(q,'#f2c430',X(-7),Y(27),8,1.4);spR(q,'#5a3018',X(-1),Y(24),2,3)}},
 {c:'#f0c419',e:'#d8ac14',g:[4,37],s:[-7,2,31.6],t:['#f0c419','#ffd84a','#ffd84a','#ffd84a','#ffe07a','#ffe07a','#ffe07a','#f0c419','#e8781e','#e8781e','#f0c419'],P:[[-15,21],[-19,31],[-15,33],[-8,31],[3,32],[5,40],[8,47],[14,48],[18,44],[23,41],[23,38.4],[18,37.6],[15,31],[12,21]],f(q,X,Y){spR(q,'#ffe07a',X(-13),Y(31),14,2);pkmDot(q,'#16111c',X(14),Y(43.4),1.4);spR(q,'#e8781e',X(17.6),Y(42),6,4);spR(q,'#d99f12',X(-10),Y(29),10,5);spR(q,'#ffe07a',X(-10),Y(29),10,1);spR(q,'#2f6fd0',X(-2),Y(32.4),4,8)}},
 {c:'#f0c419',e:'#d8ac14',g:[7,39],s:[-5,3,36],t:['#26232b','#f0c419','#26232b','#f0c419','#26232b','#26232b','#26232b','#26232b','#26232b'],P:[[-17,24],[-20,28],[-16,33],[-6,36],[6,35.6],[10,40],[15,41],[20,37],[20,31],[15,27],[10,22],[-8,21]],f(q,X,Y){for(const x of[-14,-6,2])spR(q,'#26232b',X(x),Y(37),4,18);pkmDot(q,'#26232b',X(15),Y(34),5.8);pkmDot(q,'#f4f4f0',X(16.4),Y(35.6),1.6);spR(q,'#ffe07a',X(-14),Y(33),22,1.2);spR(q,'#d8403a',X(12),Y(31),6,1)}},
 {c:'#d8403a',e:'#b8362f',g:[7,37],s:[-7,3,40.6],t:['#d8403a','#e8645a','#a9d8f0','#e8645a','#a9d8f0','#e8645a','#d8403a'],P:[[-20,22],[-20,31],[-14,33],[-9,41],[5,41],[10,33],[19,31],[21,28],[21,22]],f(q,X,Y){q.fillStyle='#a9d8f0';q.beginPath();q.moveTo(X(-10.6),Y(33.4));q.lineTo(X(-7),Y(39.4));q.lineTo(X(3.6),Y(39.4));q.lineTo(X(7),Y(33.4));q.fill();spR(q,'#d8403a',X(-2.4),Y(40),1.8,7);spR(q,'#f07a6a',X(-18),Y(31.6),36,1.4);for(const x of[-12,12]){pkmDot(q,'#16111c',X(x),Y(23.4),5);pkmDot(q,'#c8ccd4',X(x),Y(23.4),2)}spR(q,'#fff0b0',X(18.4),Y(29),2.6,3);spR(q,'#ffd84a',X(-20),Y(29),2,3)}}];
function pkmSpringr(v){const K=pvpKit(v,0),A=PKMSR[Math.min(3,Math.floor(pkmV(v)*4))],x0=Math.min(...A.P.map(p=>p[0])),x1=Math.max(...A.P.map(p=>p[0])),h0=Math.min(...A.P.map(p=>p[1])),h1=Math.max(...A.P.map(p=>p[1])),k=2,
  tx=whTx('pkm|sr'+PKMSR.indexOf(A),(x1-x0)*k,(h1-h0)*k,(q,w,h)=>{q.scale(k,k);spR(q,A.c,0,0,w,h);A.f(q,s=>s-x0,z=>h1-z)});
 K.cyl(9,0,2.4,'#8a909c','#5f646e',10).layer();for(let i=0;i<5;i++)K.cyl(i%2?6.4:7.2,2.4+i*3.2,5+i*3.2,i%2?'#aab0ba':'#d4d8e0',i%2?'#7a808a':'#a0a6b0',10);K.layer().box(-6,6,-3.4,3.4,18,21,'#6a6e78','#4a4e58').layer();
 // the shape: rounded a little toward its edges (two thinner boards outside the thick one), its picture on both sides; the pegs for hands and feet go through it
 const O=A.P.map(p=>[p[0]*.93+(x0+x1)*.035,p[1]*.94+(h0+h1)*.03]),E=A.t||[pcSh(A.c,1.08)];K.rod([A.g[0],-11,A.g[1]],[A.g[0],11,A.g[1]],2.6,'#e8ecf0').rod([A.g[0]-3,-10,23],[A.g[0]-3,10,23],2.6,'#e8ecf0').layer();
 s2Slab(K,O,-6.6,6.6,[A.e],A.c);K.layer();s2Slab(K,A.P,-4.6,4.6,E,A.c);K.layer();
 for(const d of[-1,1])K.F.push({P:O.map(p=>K.Fr.W3(p[0],d*6.75,p[1])),n:K.Fr.V3(0,d,0),col:'rgba(0,0,0,0)',bare:1,tex:tx,O:K.Fr.W3(x0,d*6.75,h1),Ua:K.Fr.V3(1/k,0,0),Va:[0,0,-1/k]});
 if(A.s)K.box(A.s[0],A.s[1],-5,5,A.s[2]-1,A.s[2]+1.6,'#26232b','#16131a');return K.done(h1)}
// ---- the seesaw (seesaw; its colour): a steel stand, the board tipped one way, seats with handles, half tyres to land on ----
function pkmSeesaw(v){const K=pvpKit(v,0),C=twC(v.o,'#2f6fd0'),D=pcSh(C,.7),up=pkmH(v,3)<.5?1:-1,h=s=>21+up*s*.27,G='#8a909c';
 for(const s of[-52,52])pkmTorus(K,[s,0,0],8,3.4,'t',12,5,'#33323a',{nh:1});K.layer().box(-9,9,-10,10,0,2.4,'#7a7e88','#565a64');for(const t of[-6,6])K.rod([-7,t,2],[0,t,21],3,G).rod([7,t,2],[0,t,21],3,G);K.layer().rod([0,-9,21],[0,9,21],5,'#c8ccd4').layer();
 K.slab([[-60,h(-60)],[60,h(60)],[60,h(60)+4],[-60,h(-60)+4]],-5,5,C,D);K.layer();for(const s of[-51,51]){const z=h(s)+4;K.box(s-7,s+7,-6.4,6.4,z-1.4,z+2,'#2a2830','#17151b');const q=s-Math.sign(s)*13,y=h(q)+4;K.rod([q,-4.6,y],[q,-4.6,y+13],2,G).rod([q,4.6,y],[q,4.6,y+13],2,G).rod([q,-6.4,y+13],[q,6.4,y+13],2.6,'#e0b020')}
 K.rod([-24,-4.4,h(-24)+4.4],[24,-4.4,h(24)+4.4],.9,pcSh(C,1.24)).rod([-24,4.4,h(-24)+4.4],[24,4.4,h(24)+4.4],.9,pcSh(C,1.24));return K.done(48)}
// ---- the merry-go-round (merry): a round deck in four colours just off the ground, a hub, handrails as high as a waist ----
function pkmMerry(v){const K=pvpKit(v,0),{W3}=K.Fr,R=34,C=['#2f6fd0','#3f9a4a','#d8403a','#f2c430'],GY='#d0d4dc';K.cyl(26,0,5,'#2a2830','#1c1a20',14).layer();K.ring(0,R,5,9,'#8a909c','#5f646e',0,6.28319,20);K.layer();
 for(let q=0;q<4;q++){K.F.push({P:[W3(0,0,9.1)].concat(Array.from({length:6},(_,i)=>{const a=q*1.5708+i*.31416;return W3(Math.cos(a)*(R-1.6),Math.sin(a)*(R-1.6),9.1)})),n:[0,0,1],col:C[q]});for(const r of[12,20,28])for(let i=1;i<6;i++){const a=q*1.5708+i*.2618,x=Math.cos(a)*r,y=Math.sin(a)*r;K.F.push({P:[W3(x-1.2,y-1.2,9.2),W3(x+1.2,y-1.2,9.2),W3(x+1.2,y+1.2,9.2),W3(x-1.2,y+1.2,9.2)],n:[0,0,1],col:pcSh(C[q],1.24)})}}
 K.layer().cyl(4,9,30,'#e0b020','#b88a14',10).layer();for(let q=0;q<4;q++){const a=q*1.5708+.7854,c=Math.cos(a),s=Math.sin(a),o=R-5;K.rod([c*o,s*o,9],[c*o,s*o,38],2.4,GY).rod([c*o,s*o,38],[c*(o-6),s*(o-6),43],2.4,GY).rod([c*(o-6),s*(o-6),43],[c*4,s*4,29],2.4,GY)}K.layer().cyl(5.4,29,33,'#f2c430','#c09a20',10);return K.done(44)}
// ---- a shade sail (shadesail; its colour): a triangle of cloth pulled tight between three leaning posts, high over everyone ----
function pkmSail(v){const L=[],C=twC(v.o,'#e8783a'),A=[[-92,-66,134],[92,-50,110],[-30,70,124]],c=A.reduce((q,p)=>[q[0]+p[0]/3,q[1]+p[1]/3,q[2]+p[2]/3],[0,0,0]);
 const post=(p,first)=>pkmPart(v,L,p[2]+4,K=>{const l=Math.hypot(p[0]-c[0],p[1]-c[1])||1,o=[(p[0]-c[0])/l,(p[1]-c[1])/l],f=[p[0]+o[0]*5,p[1]+o[1]*5],t=[p[0]+o[0]*15,p[1]+o[1]*15];K.box(f[0]-6,f[0]+6,f[1]-6,f[1]+6,0,2.4,'#b0aca0','#8a867a').layer().rod([f[0],f[1],2],[t[0],t[1],p[2]+4],5,'#8a909c').layer().rod([t[0],t[1],p[2]],[p[0]+o[0]*2,p[1]+o[1]*2,p[2]],1.4,'#c8ccd4').box(t[0]-3,t[0]+3,t[1]-3,t[1]+3,p[2]+4,p[2]+6,'#c8ccd4','#8a909c')});
 A.forEach(post);
 pkmPart(v,L,134,K=>{// the cloth: rows between the corners, its edges drawn in, its middle hanging a little; seams run to the first corner
   const N=9,W=(i,j)=>{const a=i/N,b=j/N,e=1-a-b;let p=[0,1,2].map(k=>A[0][k]*e+A[1][k]*a+A[2][k]*b);const m=27*a*b*e,ed=1.05*(a*b*(1-e)+b*e*(1-a)+e*a*(1-b));for(const k of[0,1])p[k]+=(c[k]-p[k])*ed*.62;p[2]-=m*7+ed*3;return p},G=[];
   for(let i=0;i<=N;i++){G.push([]);for(let j=0;j<=N-i;j++)G[i].push(W(i,j))}const S3=[],tri=(p,q,r,k)=>{const P=[p,q,r].map(z=>K.Fr.W3(...z)),u=foSub(P[1],P[0]),w=foSub(P[2],P[0]);let n=foUn(foX(u,w));if(n[2]<0)n=n.map(x=>-x);const s=.80+.34*Math.max(0,n[0]*MNLD[0]+n[1]*MNLD[1]+n[2]*MNLD[2]);K.F.push({P,n,nl:1,col:pcSh(k?pcSh(C,1.08):C,s)})};
   for(let i=0;i<N;i++)for(let j=0;j<N-i;j++){tri(G[i][j],G[i+1][j],G[i][j+1],(i+j)%2);if(j<N-i-1)tri(G[i+1][j],G[i+1][j+1],G[i][j+1],(i+j)%2)}
   K.layer();const E=[Array.from({length:N+1},(_,i)=>G[i][0]),Array.from({length:N+1},(_,j)=>G[0][j]),Array.from({length:N+1},(_,i)=>G[i][N-i])];for(const e of E)for(let i=0;i<N;i++)K.rod(e[i],e[i+1],2.2,pcSh(C,.66));for(const p of A)K.box(p[0]-2.4,p[0]+2.4,p[1]-2.4,p[1]+2.4,p[2]-1.4,p[2]+1.4,'#d8dce4','#8a909c');
   const O=E[0].concat(E[2].slice().reverse().slice(1),E[1].slice().reverse().slice(1));K.S.push({P:O.map(p=>K.Fr.W3(...p))})},{ov:1,ovm:.3,h0:100});
 return pkmJoin(L)}
// ---- the splash tower (sptow): a blue mast with a yellow arm, a pink bucket that fills and tips, a cyan ball at the other end (its water: pkmWater) ----
function pkmSplashT(v){const K=pvpKit(v,0),B='#2f78d0',Y='#ffd040',P='#e05a9a',CY='#3fc0e0',H=138;K.cyl(11,0,3,'#c8ccd4','#8a909c',12).layer().cyl(7,3,9,B,pcSh(B,.7),10).layer().rod([0,0,9],[0,0,H-14],6,B).rod([-2,2.2,12],[-2,2.2,H-18],1.2,pcSh(B,1.3)).layer();
 K.cyl(5.4,44,49,Y,pcSh(Y,.74),10).cyl(5.4,84,89,Y,pcSh(Y,.74),10).layer().rod([-32,0,H-12],[32,0,H-12],5.4,Y).rod([-14,0,H-12],[0,0,H-28],2.4,pcSh(Y,.8)).rod([14,0,H-12],[0,0,H-28],2.4,pcSh(Y,.8)).layer();
 // the bucket hangs in a fork, tipped a little
 K.rod([-32,-10,H-12],[-32,10,H-12],2.4,'#c8ccd4').rod([-32,-10,H-12],[-32,-10,H-24],2,'#c8ccd4').rod([-32,10,H-12],[-32,10,H-24],2,'#c8ccd4').layer();twCone(K,-33,0,6.4,H-40,10,H-18,12,[P,pcSh(P,.86),pcSh(P,.76),pcSh(P,.8)]);K.layer();{const p=K.Fr.W3(-33,0,0),K2=pvpKit({x:p[0],y:p[1],a:v.a},0);K2.disc(8.6,H-17.9,'#8fd8f0',12);K.F.push(...K2.F)}
 mnLoft(K,[[H-30,1,1,33],[H-27,6,6,33],[H-21,9.4,9.4,33],[H-14,9.8,9.8,33],[H-7,7,7,33],[H-3.6,.1,.1,33]],12,CY,{sp:.3});K.layer().box(-3.4,3.4,-3.4,3.4,H-15,H-8,'#c8ccd4','#8a909c');return K.done(H)}

// ================= the courts =================
// ---- the park's basketball hoop (bhoop): the town's (tall-pieces.js tpHoop), its rim to the north when it is not turned ----
const pkmBHoop=v=>tpHoop({k:'bhoop',x:v.x,y:v.y,a:v.a+Math.PI,o:{r:1}});
// ---- the bleachers (bleach): five rows of aluminium planks rising to the back on steel frames you can see through, a rail along the top row and down the ends ----
function pkmBleach(v){const K=pvpKit(v,0),AL='#d3d8df',AD='#8f96a0',ST='#6f7682',n=5,X=84,tr=i=>30-i*14.5,hr=i=>17+i*12.5;
 const pl=whTx('pkm|blp',168,4,(q,w,h)=>{spR(q,'#a8aeb8',0,0,w,h);spR(q,'#eef1f5',0,0,w,1.2);spR(q,'#6e747e',0,h-1,w,1)}),tp=whTx('pkm|blt',10,168,(q,w,h)=>{spR(q,AL,0,0,w,h);for(const x of[2.4,5,7.6])spR(q,'#b4bac4',x,0,.8,h);spR(q,'#f2f4f7',0,0,1,h);for(let i=0;i<9;i++)spR(q,'rgba(90,96,108,.25)',2+(i*3)%6,(i*37)%h,2,5)});
 for(const s of[-X+4,-X/2+2,0,X/2-2,X-4]){K.rod([s,-36,0],[s,-36,hr(4)],3,ST).rod([s,36,0],[s,-36,hr(4)-8],2.6,ST).rod([s,36,0],[s,-36,0],2.4,ST).rod([s,-6,0],[s,-6,hr(2)-6],2.4,ST);for(let i=0;i<n;i++)K.rod([s,tr(i),hr(i)-9-(i?0:2)],[s,tr(i),hr(i)-2],2.2,ST)}
 K.rod([-X+4,-36,3],[-X/2+2,-36,hr(4)-6],1.6,ST).rod([X/2-2,-36,hr(4)-6],[X-4,-36,3],1.6,ST);
 for(let i=0;i<n;i++){if(i)K.box(-X,X,tr(i)+6,tr(i)+13,hr(i)-11,hr(i)-9,'#aeb4be',AD);K.box(-X,X,tr(i)-5,tr(i)+5,hr(i)-3,hr(i),AL,AD,{long:pl,top:tp})}
 K.layer();const top=hr(4)+34;for(const s of[-X+1,-X/2,0,X/2,X-1])K.rod([s,-37.6,hr(4)-6],[s,-37.6,top],2.2,ST);for(const h of[top,top-13,top-25])K.rod([-X+1,-37.6,h],[X-1,-37.6,h],h==top?2.6:1.8,'#8a919c');
 for(const s of[-X+1,X-1]){K.rod([s,-37.6,top],[s,8,hr(1)+34],2.4,'#8a919c').rod([s,8,hr(1)+34],[s,8,hr(1)-6],2.2,ST).rod([s,-37.6,top-14],[s,8,hr(1)+20],1.6,'#8a919c')}
 return K.done(top)}
// ---- the umpire's chair (umpchair): four splayed legs, a ladder up the front, a seat with arms and a back above everyone ----
function pkmUmp(v){const K=pvpKit(v,0),G='#2f6c40',L_='#46895a',D='#225032',H=66;
 for(const s of[-1,1])for(const t of[-1,1])K.box(s*15-2.6,s*15+2.6,t*15-2.6,t*15+2.6,0,1.4,'#26232b','#16131a').rod([s*15,t*15,1],[s*9,t*9,H],3.4,t>0?G:D);for(let i=1;i<6;i++){const k=i/6;K.rod([-15+k*6,15-k*6,H*k],[15-k*6,15-k*6,H*k],2.4,L_)}for(const s of[-1,1])K.rod([s*12.6,-12.6,26],[s*12.6,12.6,26],2,D);K.rod([-12.6,-12.6,26],[12.6,-12.6,26],2,D);
 K.layer().box(-12,12,-11,12,H-1,H+2,L_,D).layer().box(-10,10,-9,7,H+2,H+12,G,D).box(-10,10,-9,8,H+12,H+15,'#f4f4f0','#c8ccd0').layer().box(-11,11,-12,-9,H+4,H+36,G,D,{pt:pkmPl('um',22,32,G,(q,w,h)=>{spR(q,'#f4f4f0',4,5,w-8,7);spPix(q,'UMP',w/2+.5,6,'#1f3a28',1,'c');for(let y=16;y<h-4;y+=4)spR(q,pcSh(G,.8),4,y,w-8,1.4)})});
 for(const s of[-12,12])K.rod([s,-8,H+24],[s,8,H+24],2.6,L_).rod([s,8,H+24],[s,8,H+2],2.2,G);K.box(12,18,-2,8,H+20,H+21.4,'#8a5f36','#6a4426');return K.done(H+36)}
// ---- the cart of tennis balls (ballcart): a wire basket on castors, heaped, its handle up ----
function pkmBallCart(v){const K=pvpKit(v,0),ST='#9aa1ac',D='#5f6570',W=13,T=9;for(const s of[-W+2,W-2])for(const t of[-T+1,T-1])K.box(s-1.6,s+1.6,t-1.6,t+1.6,0,4,'#26232b','#16131a').rod([s,t,4],[s,t,24],1.8,D);K.box(-W+1,W-1,-T+1,T-1,9,10.4,'#7a808a',D);
 K.layer();const net=whTx('pkm|bcn',26,18,(q,w,h)=>{spR(q,'rgba(200,216,60,.62)',0,4,w,h-4);for(let i=0;i<16;i++)pkmDot(q,i%3?'#d8f040':'#c0d834',2+(i*7)%w,7+(i*5)%(h-7),2.6);q.strokeStyle='#8a919c';q.lineWidth=.9;q.beginPath();for(let x=1;x<w;x+=4){q.moveTo(x,0);q.lineTo(x,h)}for(let y=1;y<h;y+=4){q.moveTo(0,y);q.lineTo(w,y)}q.stroke()});
 K.box(-W,W,-T,T,22,38,'#c8dc3c','#8a919c',{long:net,end:net,top:whTx('pkm|bct',18,26,(q,w,h)=>{spR(q,'#8a9a28',0,0,w,h);for(let i=0;i<26;i++){const x=2+(i*5)%(w-3),y=2+(i*11)%(h-3);pkmDot(q,'#7a8a20',x+.6,y+.8,2.7);pkmDot(q,i%4?'#d8f040':'#e6f870',x,y,2.4);spR(q,'#f8fcd8',x-1,y-1.2,1.4,.8)}})});
 K.layer();for(const[a,b]of[[[-W,-T],[W,-T]],[[-W,T],[W,T]],[[-W,-T],[-W,T]],[[W,-T],[W,T]]])K.rod([a[0],a[1],38.6],[b[0],b[1],38.6],1.8,ST);for(const s of[-W+2,W-2])K.rod([s,-T,38],[s,-T-5,54],1.8,ST);K.rod([-W+1,-T-5,54],[W-1,-T-5,54],2.4,'#26232b');return K.done(55)}

// ================= the skate park =================
const PKMC=['#b9b5a9','#a9a599','#cfcbc0','#8f8b80'],PKMTG=['#d8403a','#2f6fd0','#e0b020','#3aa06a','#8a5ab8'];
// poured concrete: specks, wax and wheel marks, a joint, sometimes a tag; sd: which
const pkmCn=(w,h,sd,c)=>{c=c||PKMC[0];w=Math.max(4,Math.round(w));h=Math.max(4,Math.round(h));return whTx('pkm|cn|'+[w,h,sd,c].join(),w,h,(q,W,H)=>{const r=i=>pvHash(i,sd*17+3,811);spR(q,c,0,0,W,H);for(let i=0;i<W*H/22;i++)spR(q,r(i)<.5?'rgba(60,54,44,.10)':'rgba(255,253,244,.13)',Math.floor(r(i+400)*W),Math.floor(r(i+800)*H),1+Math.floor(r(i+90)*3),1);
  for(let i=0;i<W*H/900;i++){q.strokeStyle='rgba(44,40,34,'+(.10+r(i+30)*.14).toFixed(2)+')';q.lineWidth=1+r(i+31);const x=r(i+32)*W,y=r(i+33)*H,l=10+r(i+34)*30;q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+l*.5,y+(r(i+35)-.5)*8,x+l,y+(r(i+36)-.5)*12);q.stroke()}})};
const pkmTag=(q,x,y,c,k)=>{q.strokeStyle='rgba(20,16,24,.55)';q.lineCap='round';for(const[w,col,d]of[[3.4,'rgba(20,16,24,.5)',.8],[2,c,0]]){q.strokeStyle=col;q.lineWidth=w;q.beginPath();q.moveTo(x+d,y+d);for(let i=1;i<7;i++)q.lineTo(x+d+i*4.4,y+d+(i%2?-6:4)*(.5+pvHash(i,k,77)*.8));q.stroke()}q.lineCap='butt'};
const PKMST='#cdd2d9',PKMSD='#868d98';
// a quarter pipe of width s0..s1: its deck to −t, the curve down to +t; R its height and radius, dk the deck's depth, T the toe's t; sd: its marks
function pkmQuarter(K,s0,s1,T,R,dk,sd){const n=9,t0=T-R,P=[[t0-dk,0],[t0-dk,R],[t0,R]],w=s1-s0;for(let i=1;i<=n;i++){const a=i/n*1.5708;P.push([T-R*Math.cos(a),R-R*Math.sin(a)])}
 const side=['#8f8b80','#c9c5ba'];for(let i=1;i<=n;i++){const k=i/n;side.push(pvMix('#8b877b','#bdb9ad',Math.pow(k,.8)))}side.push('#6e6a60');twExtr(K,P,s0,s1,side,'#9d998d','s');
 K.layer();
 // the seams of its sheets, wheel marks up the curve, a tag
 for(const i of[3,6])K.rod([s0,P[2+i][0],P[2+i][1]+.4],[s1,P[2+i][0],P[2+i][1]+.4],.9,'rgba(50,46,40,.5)');for(let k=0;k<5;k++){const u=s0+8+pvHash(k,sd,51)*(w-16),i=3+Math.floor(pvHash(k,sd,52)*5),p=P[i],q=P[i+2];K.F.push({P:[[u,p],[u+2,p],[u+7,q],[u+5,q]].map(([a,b])=>K.Fr.W3(a,b[0]+.2,b[1]+.4)),n:K.Fr.V3(0,.6,.8),nl:1,col:'rgba(48,44,38,.26)'})}
 {const i=4,p=P[i],q=P[i+4],tx=whTx('pkm|qt'+sd,60,26,(g,W,H)=>{g.clearRect(0,0,W,H);pkmTag(g,14,14,PKMTG[sd%5],sd)}),A=[s0+w*.3-20,p[0]+.4,p[1]+.6],l=[q[0]-p[0],q[1]-p[1]],u=40/tx.width;K.F.push({P:[[A[0],A[1],A[2]],[A[0]+40,A[1],A[2]],[A[0]+40,A[1]+l[0],A[2]+l[1]],[A[0],A[1]+l[0],A[2]+l[1]]].map(z=>K.Fr.W3(...z)),n:K.Fr.V3(0,.6,.8),col:'rgba(0,0,0,0)',bare:1,tex:tx,O:K.Fr.W3(...A),Ua:K.Fr.V3(u,0,0),Va:[...K.Fr.V3(0,l[0]/tx.height,0).slice(0,2),l[1]/tx.height]})}
 K.layer().rod([s0,t0,R+.8],[s1,t0,R+.8],4,PKMST);return P}
// ---- the quarter pipe (qpipe): concrete, steel coping, a guard rail along the back of its deck ----
function pkmQPipe(v){const K=pvpKit(v,0),R=54,sd=Math.floor(pkmH(v,4)*9);pkmQuarter(K,-60,60,36,R,18,sd);const t=-34;for(const s of[-58,-20,20,58])K.rod([s,t,R],[s,t,R+36],2.4,PKMSD);for(const h of[R+36,R+20])K.rod([-59,t,h],[59,t,h],h>R+30?2.8:2,'#a4abb6');return K.done(R+37)}
// ---- the fun box (funbox): two banks up to a flat top, steel along its edges, a flat rail over the top ----
function pkmFunbox(v){const K=pvpKit(v,0),X=85,x=36,T=46,H=28,{W3,V3}=K.Fr,l=Math.hypot(X-x,H),tb=pkmCn(92,60,3,'#b3afa3'),tt=pkmCn(92,72,5,'#c9c5ba');
 for(const d of[-1,1]){const P=[[-X,0],[X,0],[x,H],[-x,H]];K.F.push({P:P.map(p=>W3(p[0],d*T,p[1])),n:V3(0,d,0),col:'#9a968a'})}
 for(const d of[-1,1])K.F.push({P:[W3(d*X,-T,0),W3(d*X,T,0),W3(d*x,T,H),W3(d*x,-T,H)],n:V3(d*H/l,0,(X-x)/l),col:'#b3afa3',tex:tb,O:W3(d*x,-T,H),Ua:V3(0,2*T/tb.width,0),Va:[...V3(d*(X-x)/tb.height,0,0).slice(0,2),-H/tb.height]});
 K.F.push({P:[W3(-x,-T,H),W3(x,-T,H),W3(x,T,H),W3(-x,T,H)],n:[0,0,1],col:'#c9c5ba',tex:tt,O:W3(-x,-T,H),Ua:V3(0,2*T/tt.width,0),Va:V3(2*x/tt.height,0,0)});
 const Q=[[-X,-T],[X,-T],[X,T],[-X,T]];K.S.push({P:[[-x,-T],[x,-T],[x,T],[-x,T]].map(p=>W3(p[0],p[1],H)),lo:0});K.hide(Q.map(p=>W3(p[0],p[1],0)),0,H,Q.map(p=>W3(p[0],p[1],0)).concat([[-x,-T],[x,-T],[x,T],[-x,T]].map(p=>W3(p[0],p[1],H))));
 K.layer();for(const d of[-1,1]){K.rod([d*x,-T,H+.4],[d*x,T,H+.4],2.6,PKMST);K.rod([-x,d*T,H+.4],[x,d*T,H+.4],2.6,PKMSD).rod([-X,d*T,.6],[-x,d*T,H+.4],1.8,PKMSD).rod([X,d*T,.6],[x,d*T,H+.4],1.8,PKMSD);K.box(d*X-(d<0?0:7),d*X+(d<0?7:0),-T,T,0,1.4,'#aab0ba','#7a808a')}
 {const g=whTx('pkm|fbt',70,30,(q,W,H_)=>{q.clearRect(0,0,W,H_);pkmTag(q,16,16,'#8a5ab8',7)});pkmQ(K,[-28,T+.3,4],[28,T+.3,4],[28,T+.3,25],[-28,T+.3,25],[0,1,0],'rgba(0,0,0,0)',g,{bare:1})}
 K.layer();for(const s of[-28,0,28])K.box(s-2.4,s+2.4,-2.4,2.4,H,H+13,PKMSD,'#5f6570');K.layer().box(-33,33,-3,3,H+13,H+15.4,PKMST,PKMSD);return K.done(H+16)}
// ---- the grind rail (grindrail): a round bar on three feet ----
function pkmRail(v){const K=pvpKit(v,0),H=22;for(const s of[-62,0,62])K.box(s-6,s+6,-5,5,0,1.4,'#7a808a','#565b65').rod([s,0,1],[s,0,H-2],3,PKMSD);K.layer().rod([-70,0,H-1],[70,0,H-1],4.6,'#b9bfc8').rod([-69,0,H+1.5],[69,0,H+1.5],1.4,'#f2f5f8');K.rod([-30,0,H+1.9],[24,0,H+1.9],1.6,'rgba(240,200,60,.75)');return K.done(H+3)}
// ---- the ledge (skledge): a long concrete block, steel along its top edges, waxed dark ----
function pkmLedge(v){const K=pvpKit(v,0),X=65,T=13,H=19,sd=Math.floor(pkmH(v,4)*9);K.box(-X,X,-T,T,0,H,PKMC[2],PKMC[1],{long:pkmCn(130,19,sd,'#a5a195'),end:pkmCn(26,19,sd,'#a5a195'),top:whTx('pkm|lgt'+sd,26,130,(q,w,h)=>{q.drawImage(pkmCn(26,130,sd,'#cfcbc0'),0,0);for(const y of[43,87])spR(q,'rgba(60,54,46,.4)',0,y,w,1);spR(q,'rgba(52,46,36,.34)',18,20,6,46);spR(q,'rgba(52,46,36,.26)',2,70,5,38)})});
 K.layer();for(const t of[-T,T])K.rod([-X,t,H],[X,t,H],2.4,PKMST);for(const s of[-X,X])K.rod([s,-T,H],[s,T,H],2,PKMSD);return K.done(H+1)}
// ---- the kicker (kicker): a plywood wedge with a curved run up to its steel lip in the north, a steel plate at its foot ----
function pkmKicker(v){const K=pvpKit(v,0),X=26,P=[[-20,0],[-20,26],[-16,26]],n=5;for(let i=1;i<=n;i++){const k=i/n;P.push([-16+k*38,26*Math.pow(1-k,1.45)])}const W=['#b98a50','#c0935a','#c89d64','#cfa56c','#d6ad74'];twExtr(K,P,-X,X,['#8a6236','#cfa56c',...W,'#6a4a28'],'#9c6f3e','s');
 K.layer();for(let i=1;i<4;i++)K.rod([-X+i*13,-16,26.3],[-X+i*13,20,1],.8,'rgba(70,44,20,.5)');for(const s of[-X,X])K.F.push({P:[[-20,0],[-20,26],[-16,26],[0,11.6],[21,0]].map(p=>K.Fr.W3(s+Math.sign(s)*.2,p[0],p[1])),n:K.Fr.V3(Math.sign(s),0,0),col:'#a87a46'});K.layer();for(const s of[-X,X])for(const t of[-14,-2])K.rod([s+Math.sign(s)*.4,t,2],[s+Math.sign(s)*.4,t,t<-8?24:12],1.8,'#7a5228');
 K.rod([-X,-17,26.8],[X,-17,26.8],3,PKMST).box(-X,X,18,26,0,1.2,'#b4bac4','#7a808a');return K.done(28)}
// ---- the mini ramp (minirmp): two quarter pipes facing each other across a flat wide enough to run through, a deck with a rail on each ----
const PKMR={X:132,T:55,R:50,dk:24};
function pkmMini(v){const L=[],{X,T,R,dk}=PKMR;for(const d of[-1,1])pkmPart({...v,a:v.a+d*Math.PI/2},L,R+36,K=>{   // (each in its own frame, turned: its deck to the west or the east end)
   pkmQuarter(K,-T,T,-(X-R-dk),R,dk,d>0?4:6);const t=-X+2;K.layer();for(const s of[-T+2,-T/3,T/3,T-2])K.rod([s,t,R],[s,t,R+34],2.4,PKMSD);for(const h of[R+34,R+18])K.rod([-T+1,t,h],[T-1,t,h],h>R+30?2.8:2,'#a4abb6')});return pkmJoin(L)}

// ================= the dog park =================
const PKMD={blu:'#2f6fd0',grn:'#3f7a46',grl:'#55935c',grd:'#2c5833'};
// ---- the A-frame (aframe): two slatted planks up to a ridge, yellow where the paws must touch, a chain between them ----
function pkmAFrame(v){const K=pvpKit(v,0),X=60,T=20,H=64,l=Math.hypot(X,H),tx=whTx('pkm|af',40,88,(q,w,h)=>{spR(q,'#9aa1ab',0,0,w,h);for(let y=0;y<h;y+=2)spR(q,y%4?'rgba(255,255,255,.05)':'rgba(30,30,40,.06)',0,y,w,1);spR(q,'#e8b81c',0,h-30,w,30);spR(q,'#c89a10',0,h-30,w,1.4);for(let y=7;y<h;y+=9){spR(q,'#5d6470',2,y,w-4,2);spR(q,'#d8dde4',2,y-1,w-4,1)}spR(q,'#6a717c',0,0,2,h);spR(q,'#6a717c',w-2,0,2,h)}),{W3,V3}=K.Fr;
 for(const d of[-1,1])for(const t of[-T+4,T-4])K.rod([d*30,t,0],[d*26,t,H*.52],2.6,'#6a717c');for(const t of[-T+4,T-4])K.rod([-34,t,24],[34,t,24],1.3,PKMP.chn);K.layer();
 for(const d of[-1,1]){const A=[d*X,0],B=[d*1,H];// the plank's sides, its underside, then its top
   for(const t of[-T,T])K.F.push({P:[W3(A[0],t,0),W3(A[0],t,3),W3(B[0],t,B[1]+3),W3(B[0],t,B[1]-1)],n:V3(0,Math.sign(t),0),col:'#737a86'});K.F.push({P:[W3(A[0],-T,3),W3(A[0],T,3),W3(B[0],T,H+3),W3(B[0],-T,H+3)],n:V3(d*H/l,0,X/l),col:'#9aa1ab',tex:tx,O:W3(B[0],-T,H+3),Ua:V3(0,2*T/tx.width,0),Va:[...V3((A[0]-B[0])/tx.height,0,0).slice(0,2),-H/tx.height]});
   K.F.push({P:[W3(A[0],-T,0),W3(A[0],T,0),W3(B[0],T,H-1),W3(B[0],-T,H-1)],n:V3(-d*H/l,0,-X/l),col:'#5d6470'});const Q=[[Math.min(A[0],B[0]),-T],[Math.max(A[0],B[0]),-T],[Math.max(A[0],B[0]),T],[Math.min(A[0],B[0]),T]];K.S.push({P:[W3(A[0],-T,3),W3(A[0],T,3),W3(B[0],T,H+3),W3(B[0],-T,H+3)]});K.hide(Q.map(p=>W3(p[0],p[1],0)),0,H+3,[W3(A[0],-T,0),W3(A[0],T,0),W3(B[0],T,H+3),W3(B[0],-T,H+3),W3(B[0],T,H-4),W3(B[0],-T,H-4)])}
 K.layer().rod([0,-T-1,H+3.6],[0,T+1,H+3.6],4,'#d8dde4');return K.done(H+6)}
// a tube of cloth along points [s, t, r], ribs round it, both ends open and dark
function pkmTube(K,P,n,cf){const{W3,V3}=K.Fr,N=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l]}),pt=(i,j,k=1)=>{const a=j/n*6.28319,r=P[i][2]*k,c=Math.cos(a)*r;return W3(P[i][0]-N[i][1]*c,P[i][1]+N[i][0]*c,P[i][2]+Math.sin(a)*r)};
 for(let i=0;i+1<P.length;i++)for(let j=0;j<n;j++){const a=(j+.5)/n*6.28319,c=Math.cos(a),nn=V3(-N[i][1]*c,N[i][0]*c,Math.sin(a));K.F.push({P:[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)],n:nn,nl:1,col:pcSh(cf(i),pkmLt(nn))})}
 for(const[i,d]of[[0,-1],[P.length-1,1]]){const f=V3(N[i][0]*d,N[i][1]*d,0),o=p=>[p[0]+f[0]*.4,p[1]+f[1]*.4,p[2]];K.F.push({P:Array.from({length:n},(_,j)=>pt(i,j)),n:f,col:pcSh(cf(i),.7)},{P:Array.from({length:n},(_,j)=>o(pt(i,j,.84))),n:f,nl:1,col:'#0e0c12'})}
 for(let i=0;i+1<P.length;i+=3){const e=Math.min(P.length-1,i+3),Q=[];for(const k of[i,e])for(let j=0;j<n;j++)Q.push(pt(k,j));const G=pvPtsHull(Q.map(p=>[p[0],p[1]]));K.hide(G,0,P[i][2]*2,Q);K.S.push({P:[pt(i,0),pt(e,0),pt(e,n/2),pt(i,n/2)].map(p=>[p[0],p[1],P[i][2]*1.5]),lo:0})}return K}
// ---- the tunnel (dtunnel; its colour): a ribbed cloth tube lying in an S, pegged down with straps ----
function pkmTunnel(v){const K=pvpKit(v,0),C=twC(v.o,PKMD.blu),P=[];for(let i=0;i<=22;i++){const u=i/22*2-1;P.push([u*62,Math.sin(u*3.1416)*11,(i%2?16.4:17.6)])}pkmTube(K,P,12,i=>i%2?C:pcSh(C,.84));K.layer();for(const i of[5,16]){const[s,t]=P[i];for(const d of[-1,1])K.rod([s,t+d*17,17],[s,t+d*24,.6],2.4,'#e8b81c',1);K.rod([s,t-17,18],[s,t,36],2.4,'#e8b81c',1).rod([s,t,36],[s,t+17,18],2.4,'#e8b81c',1)}return K.done(37)}
// ---- the weave poles (weave): twelve banded poles on a flat steel base ----
function pkmWeave(v){const K=pvpKit(v,0);K.box(-78,78,-3.4,3.4,0,1.6,'#8a919c','#5f6570');for(const s of[-64,0,64])K.box(s-3,s+3,-11,11,0,1.4,'#7a808a','#565b65');K.layer();for(let i=0;i<12;i++){const s=-71.5+i*13,a=i%2;K.rod([s,0,1.4],[s,0,44],3.2,a?'#f4f4f0':PKMD.blu).rod([s,0,14],[s,0,20],3.5,a?'#d8403a':'#f4f4f0').rod([s,0,32],[s,0,38],3.5,a?'#d8403a':'#f4f4f0')}const M=K.done(44);return M}
// ---- the bar jump (dhurdle): two uprights with blue wings, a striped bar on its cups ----
function pkmHurdle(v){const K=pvpKit(v,0);for(const d of[-1,1]){const s=d*27;K.box(s-2.4,s+2.4,-13,13,0,2,'#e4e7ea','#a8aeb8').layer().rod([s,0,2],[s,0,44],3.8,'#f4f4f0').box(s-3,s+3,-3,3,44,46,PKMD.blu,pcSh(PKMD.blu,.7)).rod([s,-12,1],[s,0,26],2.2,'#d8dce2').rod([s,12,1],[s,0,26],2.2,'#d8dce2');for(const h of[8,18,28,38])K.rod([s,0,h],[s+d*13,0,h],2,PKMD.blu);K.rod([s+d*13,0,0],[s+d*13,0,42],2.8,'#f4f4f0').box(s+d*13-2,s+d*13+2,-6,6,0,1.6,'#e4e7ea','#a8aeb8')}
 K.layer();for(let i=0;i<9;i++)K.rod([-25+i*5.55,2,24],[-25+(i+1)*5.55,2,24],3.4,i%2?'#f4f4f0':'#d8403a');return K.done(46)}
// ---- the tyre jump (tirejump): a blue frame, a tyre wrapped in tape hanging in it on four chains ----
function pkmTireJump(v){const K=pvpKit(v,0),B=PKMD.blu,H=88,X=32;for(const s of[-X,X]){K.box(s-4,s+4,-15,15,0,2.4,'#5f6570','#3a3d46').layer().rod([s,0,2],[s,0,H],4.4,B).rod([s,-13,2],[s,0,30],2.4,pcSh(B,.8)).rod([s,13,2],[s,0,30],2.4,pcSh(B,.8))}K.layer().rod([-X-2,0,H],[X+2,0,H],4.6,pcSh(B,1.12)).layer();
 for(const[a,b]of[[[-X,H-3],[-11,59]],[[X,H-3],[11,59]],[[-X,16],[-11,34]],[[X,16],[11,34]]])K.rod([a[0],0,a[1]],[b[0],0,b[1]],1.3,PKMP.chn);K.layer();pkmTorus(K,[0,0,46],15.5,5.6,'t',20,7,i=>i%5==0?'#e8b81c':'#34323b');return K.done(H+3)}
// ---- a drinking fountain with a bowl for dogs (dogfount) ----
function pkmDogFount(v){const K=pvpKit(v,0),{grn,grl,grd}=PKMD;K.box(-10,12,-9,9,0,2,'#a8a498','#7d796e').layer().cyl(5,2,30,grl,grn,10).cyl(5.8,2,6,grl,grd,10).cyl(5.8,24,27,grl,grd,10).layer().cyl(10.5,30,35,grn,grd,12).layer().disc(8.4,35.1,'#c8ccd4',12).disc(6.4,35.2,'#8fc8e8',12).rod([-4,-7,35],[-4,-7,41],2,'#d8dce4').rod([-4,-7,41],[-1,-3,40],1.8,'#d8dce4');
 K.rod([3,2,9],[13,4,9],3,grd).layer().cylAt(15,5,6.6,5,9,'#c8ccd4','#8a909c',10).cylAt(15,5,5,9,9.3,'#8fc8e8','#8fc8e8',10);K.box(5,7.6,3.4,5.8,16,19,'#c8ccd4','#8a909c');return K.done(42)}
// ---- bags and a bin for what dogs leave (bagdisp): a post, the dispenser with its paw, a small bin below ----
function pkmBagDisp(v){const K=pvpKit(v,0),{grn,grl,grd}=PKMD,pn=whTx('pkm|bgd',18,24,(q,w,h)=>{spR(q,grd,0,0,w,h);spR(q,grn,1,1,w-2,h-2);spR(q,'#f4f4f0',3,3,w-6,10);pkmDot(q,'#2a2a30',w/2,9.6,2.2);for(const[x,y]of[[-3,6.4],[-1,5],[1.4,5],[3.4,6.4]])pkmDot(q,'#2a2a30',w/2+x,y,1);spR(q,'#16111c',4,17,w-8,3);spR(q,'#e8e8e4',6,18,w-12,4)});
 K.rod([0,0,0],[0,0,78],3.6,grn).layer().box(-8,8,1.6,12,20,40,'#33323a','#24232a').box(-9,9,.8,13,40,43,'#45434d','#2a2830').box(-5,5,12,13.2,34,37,'#0e0c12','#0e0c12').layer();whBox(K,-9,9,1.6,8,52,74,grl,grd,{pt:pn});K.box(-10,10,.8,9,74,76,grl,grd);return K.done(78)}


// ================= the park's furniture =================
// ---- a litter bin (ptrash; var 0.6 and up: blue, recycling; 0.85 and up: overflowing): steel slats round a can, a black hood with its slot ----
function pkmBin(v){const K=pvpKit(v,0),q_=pkmV(v),rc=q_>=.6,C=rc?'#3a70c4':'#457a46',D=pcSh(C,.66),n=14,r=10.4;K.cyl(9.6,0,3,'#4a4e58','#2a2c33',12).cyl(8.6,3,29,'#1c1a20',pcSh(C,.44),12).layer();for(let i=0;i<n;i++){const a=(i+.5)/n*6.28319;K.rod([Math.cos(a)*r,Math.sin(a)*r,2],[Math.cos(a)*r,Math.sin(a)*r,29],3.2,i%2?C:pcSh(C,1.12),1.4)}
 K.layer().ring(r-.6,r+1.2,6,8,D,D,0,6.28319,14).ring(r-.6,r+1.2,23,25.4,D,D,0,6.28319,14);for(const d of[1,-1])K.box(-6,6,Math.min(d*(r+.6),d*(r+1.8)),Math.max(d*(r+.6),d*(r+1.8)),11,20,'#f4f4f0','#f4f4f0',{long:whTx('pkm|bnl'+rc,12,9,(q,w,h)=>{spR(q,'#f4f4f0',0,0,w,h);if(rc){q.strokeStyle='#2f9a4a';q.lineWidth=1.8;q.beginPath();q.arc(w/2,h/2,2.6,0,5.2);q.stroke()}else{spR(q,'#3a3a42',2,3,8,1.4);spR(q,'#3a3a42',3,5.6,6,1.2)}})});
 // open on top: the bag's rim, what is in it, a lid ring in the bin's colour
 K.layer().disc(8,29.4,'#121014',12).layer();const h=(i,k)=>pkmH(v,i*7+k);for(let i=0;i<4;i++){const a=h(i,1)*6.28,d=h(i,2)*3.4,x=Math.cos(a)*d,y=Math.sin(a)*d;K.box(x-2.2,x+2,y-1.8,y+1.8,28.6,30.4+i*.4,['#e8e4d8','#c8a86a','#d8dce2','#a8453a'][i],'#8a8478')}
 K.layer().ring(7,11.8,29,33.4,pcSh(C,1.16),D,0,6.28319,16,pcSh(C,.5)).layer().ring(8.4,10.2,33.4,34,pcSh(C,.86),pcSh(C,.86),0,6.28319,16);
 if(q_>=.85){K.layer();mnLoft(K,[[30,6,6],[36,9.4,8.8,1],[41,7,6.4,1],[44,1.4,1.4,1]],10,'#4a4852',{sp:.24});K.box(-8,-3,1,6,33,40,'#f4f4f0','#c8ccd0').box(5,9,-6,-2,33,39,'#d8403a','#a02c28');K.layer();{const p=K.Fr.W3(14,7,0),B=pvpKit({x:p[0],y:p[1],a:v.a},0);mnLoft(B,[[0,5,4.4],[4,6.2,5.4],[9,3.8,3.4],[11.4,1.2,1.2]],9,'#3a3842',{sp:.2});K.F.push(...B.F);K.S.push(...B.S);K.HX.push(...B.HX)}K.box(-20,-15,7,10,0,2,'#f0ece0','#c8c4b8')}
 return K.done(q_>=.85?44:35)}
// ---- a food truck's chalkboard (menuboard; its words LINE|LINE): two boards hinged at the top ----
const pkmLines=(t,n)=>t.split('|').map(q=>{const L=[];for(const w of q.trim().split(/\s+/)){const e=L[L.length-1];if(e!=null&&(e+' '+w).length<=n)L[L.length-1]=e+' '+w;else L.push(w)}return L});
function pkmMenu(v){const K=pvpKit(v,0),t=String(v.o&&v.o.tx||'TACOS|$3 TODAY').toUpperCase(),w=18,H=54,L=pkmLines(t,8),n=L.reduce((a,l)=>a+l.length,0),tx=whTx('pkm|mn|'+t,72,100,(q,a,b)=>{spR(q,'#5a3a1e',0,0,a,b);spR(q,'#a8743e',2,2,a-4,b-4);spR(q,'#16241c',6,6,a-12,b-14);spR(q,'rgba(255,255,255,.07)',6,6,a-12,20);const st=Math.min(19,(b-26)/n);let y=b/2-4-n*st/2+(st-10)/2;L.forEach((g,i)=>g.forEach(s=>{tpWords(q,s,a/2+1,Math.round(y),i?'#ffd860':'#fbfaf2',2,2);y+=st}))});
 for(const d of[-1,1]){for(const s of[-w,w])K.rod([s,d*12,0],[s,d*1.4,H],2.4,'#7a5428');pkmQ(K,d>0?[-w,11.2,4]:[w,-11.2,4],d>0?[w,11.2,4]:[-w,-11.2,4],d>0?[w,2.4,H-1]:[-w,-2.4,H-1],d>0?[-w,2.4,H-1]:[w,-2.4,H-1],[0,d*.98,.18],'#6a4524',tx);K.S.push({P:[[-w,d*11,4],[w,d*11,4],[w,d*2,H],[-w,d*2,H]].map(p=>K.Fr.W3(...p))})}
 K.hide([[-w,-12],[w,-12],[w,12],[-w,12]].map(p=>K.Fr.W3(p[0],p[1],0)),4,H,[-w,w].flatMap(s=>[K.Fr.W3(s,-12,2),K.Fr.W3(s,12,2),K.Fr.W3(s,0,H)]));K.layer().rod([-w-1,0,H+.6],[w+1,0,H+.6],3.4,'#8a5f30');return K.done(H+2)}
// ---- the ice cream cart (icart): a white box on two big wheels, ICE CREAM on both sides, a cone on the lid, a pink and white umbrella ----
function pkmICart(v){const K=pvpKit(v,0),X=27,T=15,PK='#ee84a6',sd=whTx('pkm|ic',108,64,(q,w,h)=>{spR(q,'#e4e0d6',0,0,w,h);spR(q,'#fbf8f0',2,2,w-4,h-4);spR(q,'#8fd0ee',2,2,w-4,7);for(let i=0;i<9;i++)spR(q,i%2?PK:'#8fd0ee',i*12,h-15,12,13);q.save();q.translate(w/2,h*.44);q.scale(1,1.35);kpText(q,'ICE CREAM',0,0,w-12,17,'#d84068','Arial Black, Arial, sans-serif','#ffd0dc');q.restore()}),en=whTx('pkm|ice',30,32,(q,w,h)=>{spR(q,'#e4e0d6',0,0,w,h);spR(q,'#fbf8f0',1,1,w-2,h-2);for(let i=0;i<3;i++)spR(q,i%2?PK:'#8fd0ee',i*10,h-8,10,7);spR(q,'#c8c2b4',6,6,w-12,10)});
 for(const s of[-15,15])for(const d of[-1,1])whWheel(K,s,d>0?T+.4:-T-3.4,d>0?T+3.4:-T-.4,12,12,d,'#2a2830','#c8ccd4',14);K.rod([-15,-T,12],[-15,T,12],2.4,'#5a5e68').rod([15,-T,12],[15,T,12],2.4,'#5a5e68').layer();
 whBox(K,-X,X,-T,T,14,46,'#fbf8f0','#c8c2b4',{pt:sd,nt:sd,s0:en,s1:en});K.layer().box(-X-1,X+1,-T-1,T+1,46,49,'#d8dce2','#9aa0a8').layer();for(const s of[-12,4])K.box(s-7,s+7,-8,8,49,50.6,'#b8bec8','#8a909c').box(s-1.6,s+1.6,-1.6,1.6,50.6,53,'#5a5e68','#3a3d46');
 K.rod([X,-10,42],[X+15,-10,47],2.4,'#3a3a42').rod([X,10,42],[X+15,10,47],2.4,'#3a3a42').rod([X+15,-11,47],[X+15,11,47],3,'#26232b');K.layer();twCone(K,18,3,1.6,49,5,61,8,['#d8a050','#c08a3c','#b07c34','#c08a3c']);mnLoft(K,[[60,5.4,5.4,18,3],[64,6.2,6.2,18,3],[69,3.4,3.4,18,3],[71,.1,.1,18,3]],10,'#f7b8cc',{sp:.2});
 K.layer().rod([-2,0,48],[-2,0,104],2.4,'#8a909c').layer();twCone(K,-2,0,38,88,0,104,10,[PK,'#fbf8f0']);{const p=K.Fr.W3(-2,0,0),B=pvpKit({x:p[0],y:p[1],a:v.a},0);B.ring(36.6,38.6,84,88.4,PK,'#d8688c',0,6.28319,20,'#c85a7c');K.F.push(...B.F)}K.box(-3.2,-.8,-1.2,1.2,103,107,'#f0c02c','#b88a14');return K.done(107)}
// ---- a stroller (stroller; its colour; var 0.5 and up: tipped over): a hooded seat on four wheels, a handle, a basket under it ----
function pkmStroller(v){const K=pvpKit(v,0),C=twC(v.o,'#2f6fd0'),D=pcSh(C,.68),F='#8a909c';for(const s of[-10,10])for(const d of[-1,1])whWheel(K,s,d>0?8:-10,d>0?10:-8,5,5,d,'#26232b','#9aa0aa',10);
 for(const d of[-9,9])K.rod([-10,d,5],[8,d,26],1.8,F).rod([10,d,5],[-6,d,26],1.8,F).rod([8,d,24],[19,d,42],2,F);K.rod([19,-10,42],[19,10,42],2.8,'#26232b').box(-8,8,-6,6,8,12,'#4a4e58','#33353d').layer();
 K.box(-14,9,-8,8,22,26,pcSh(C,1.12),D).box(-15,-12,-8,8,22,31,C,D).layer().box(3,8,-8,8,26,40,C,D);for(const d of[-1,1])K.box(-12,6,d*8-1,d*8+1,26,31,C,D);K.layer();
 // the hood: three hoops of cloth over the back
 const{W3,V3}=K.Fr,hp=(k,t)=>{const a=k*.62;return W3(6-Math.sin(a)*17,t,29+Math.cos(a)*16)};for(let k=0;k<3;k++){const a=(k+.5)*.62,n=V3(-Math.sin(a),0,Math.cos(a));K.F.push({P:[hp(k,-9),hp(k,9),hp(k+1,9),hp(k+1,-9)],n,col:k%2?C:pcSh(C,1.14)})}for(const d of[-9,9])K.F.push({P:[W3(6,d,29),hp(0,d),hp(1,d),hp(2,d),hp(3,d)],n:V3(0,Math.sign(d),0),col:C});K.S.push({P:[hp(0,-9),hp(0,9),hp(3,9),hp(3,-9)]});K.hide([[-12,-9],[8,-9],[8,9],[-12,9]].map(p=>W3(p[0],p[1],0)),26,45);
 if(pkmV(v)>=.5)mnTurn(K,v,'t',96,10,5,1);return K.done(45)}
// ---- a fishing rod (rod) resting in a forked stick, its line down to the water ----
function pkmRod(v){const K=pvpKit(v,0),W='#7a5432';K.rod([-16,0,3],[-2,0,19],2.8,'#c89a5a').rod([-2,0,19],[22,0,46],1.6,W).rod([22,0,46],[42,0,64],1.1,'#4a3420').cylAt(-7,2.4,2.8,10,14,'#c8ccd4','#5a5e68',8).rod([4,-1,0],[4,-1,22],2,'#6a4a2a').rod([4,-1,22],[1.6,-3,27],1.5,'#6a4a2a').rod([4,-1,22],[1.6,2,27],1.5,'#6a4a2a').rod([42,0,64],[50,1,0],.6,'rgba(236,240,246,.8)').cylAt(50,1,2,-.4,2.6,'#d8403a','#f4f4f0',7);return K.done(65)}
// ---- a tackle box (tackle), its lid and trays open ----
function pkmTackle(v){const K=pvpKit(v,0),G='#2f8a4a',D='#1f6234';K.box(-10,10,-5,5,0,7,'#26332a',D).box(-10.6,10.6,-5.6,-4.4,7,14,'#3fa85a',D).layer().box(-9,9,-4,0,7,8.6,'#d8dce2','#8a909c').box(-9,9,1,5,5.6,7.2,'#c8ccd4','#8a909c');for(let i=0;i<5;i++)K.box(-8+i*3.6,-6.4+i*3.6,-3,-1.4,8.6,9.8,['#d8403a','#f0c02c','#3fc0e0','#e8781e','#f4f4f0'][i],'#5a5e68');K.rod([-4,-5,14.6],[4,-5,14.6],1.6,'#c8ccd4');return K.done(16)}
// ---- a small sign on a wooden post (psign; var above 0.5: NO SWIMMING, else CATCH & RELEASE) ----
function pkmPSign(v){const K=pvpKit(v,0),no=pkmV(v)>.5,t=no?['NO','SWIMMING']:['CATCH &','RELEASE'],W=46,H=44,tx=whTx('pkm|ps'+no,W,H,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,'#efeade',1.4,1.4,w-2.8,h-2.8);q.strokeStyle='#b8322a';q.lineWidth=1.4;q.strokeRect(3.4,3.4,w-6.8,h-6.8);t.forEach((s,i)=>tpWords(q,s,w/2+.5,8+i*16,'#b8322a',1,2))});
 K.box(-3,3,-4.4,1.4,0,2,'#7a6a52','#5a4c38').rod([0,-1.5,0],[0,-1.5,88],4,'#6a4524').layer();K.box(-W/2,W/2,.4,2.2,52,86,'#c8c2b4','#8a7a5a',{pt:tx});K.layer();const F0=K.F.length;K.rod([0,-1.6,50],[0,-1.6,88],4,'#6a4524');for(let i=F0;i<K.F.length;i++){K.F[i].cn=K.Fr.V3(0,-1,0);K.F[i].cp=K.Fr.W3(0,.4,0)}K.box(-2.6,2.6,-4,1,88,90,'#8a5f36','#5a3a22');return K.done(90)}
// ---- a life ring on its post (lifering), a coil of yellow line beneath it ----
function pkmRing(v){const K=pvpKit(v,0),W='#7a5432';K.box(-3.4,3.4,-3.4,3.4,0,72,W,'#5f4026').box(-6,6,-5,6,72,76,'#8a5f36','#5f4026').layer().rod([0,3,60],[0,8,60],2.4,'#5a5e68').layer();pkmTorus(K,[0,7.6,50],11.5,3.6,'t',16,7,i=>Math.floor(i/2)%2?'#f4f4f0':'#e8601c');K.layer();for(const r of[6,4.4])pkmTorus(K,[0,6.4,27],r,1.1,'t',12,4,'#e8c83a',{nh:1});K.box(-7,7,3.4,4.4,30,37,'#f4f4f0','#c8ccd0',{pt:whTx('pkm|lr',28,14,(q,w,h)=>{spR(q,'#d8403a',0,0,w,h);tpWords(q,'RESCUE',w/2+.5,2,'#ffffff',1,2)})});return K.done(76)}
// ---- a bicycle: two wheels, a frame, bars and saddle; along t, its middle at s0 ----
function pkmBike(K,s0,c){const D='#26232b',M='#b8bec8';for(const t of[-15,15])pkmTorus(K,[s0,t,11],9.6,1.4,'s',14,4,D,{nh:1});for(const t of[-15,15])for(let i=0;i<4;i++){const a=i*.7854;K.rod([s0,t-Math.cos(a)*9,11-Math.sin(a)*9],[s0,t+Math.cos(a)*9,11+Math.sin(a)*9],.5,'#9aa0aa')}
 const j=[s0,-2,9],h=[s0,-10,26],e=[s0,6,26];K.rod(j,[s0,15,11],2,c).rod([s0,15,11],e,2,c).rod(j,e,2.2,c).rod(j,[s0,-10.6,24],2.4,c).rod(e,h,2.4,c).rod(h,[s0,-15,11],2.2,M).rod(h,[s0,-9.4,31],1.8,M).rod([s0-8,-9.4,32],[s0+8,-9.4,32],2,D).rod(e,[s0,7,31],1.8,M).box(s0-2.6,s0+2.6,3,11,30.6,33,D,'#16131a')}
// ---- the bicycle stand (bike): hoops of steel, three bikes left in them ----
function pkmBikes(v){const K=pvpKit(v,0),M='#9aa2ae';for(const s of[-30,-10,10,30]){for(const t of[-15,-3])K.rod([s-3,t,0],[s-3,t,24],2,M);K.rod([s-3,-15,24],[s-3,-3,24],2,M)}K.rod([-36,-15,1],[30,-15,1],2.4,M).rod([-36,-3,1],[30,-3,1],2.4,M);
 for(const[s,a,c]of[[-22,-.98,'#c0392b'],[-2,-.9,'#3a6fb5'],[24,-1.04,'#3f8a42']]){const p=K.Fr.W3(s,-6,0),B=pvpKit({x:p[0],y:p[1],a:v.a-Math.PI/2-a},0);B.layer();pkmBike(B,0,c);K.layer();const L0=K.F.length;K.F.push(...B.F);for(let i=L0;i<K.F.length;i++)K.F[i].L=K.F[L0].L;K.S.push(...B.S);K.HX.push(...B.HX)}const M_=K.done(34);M_.over=1;return M_}
// ---- the park's map board (kiosk): two timber posts, the map behind glass on both sides, notices beside it, a shingled roof ----
function pkmKiosk(v){const K=pvpKit(v,0),W='#6f4a28',WD='#523519',tx=whTx('pkm|kio',144,120,(q,w,h)=>{spR(q,'#4a2f18',0,0,w,h);spR(q,'#2e5e36',4,4,w-8,h-8);spR(q,'#ece6d2',8,8,w-16,20);kpText(q,'CITY PARK',w/2,18.6,w-30,17,'#2e5e36','Arial Black, Arial, sans-serif');
   // the park as it is: the drive, the lots, the plaza, the playground, the courts, the ponds, the skate park, the dog park
   const X=x=>10+x/4096*(w-44),Y=y=>32+y/3072*(h-40),b=(c,x0,y0,x1,y1)=>spR(q,c,X(x0),Y(y0),X(x1)-X(x0),Y(y1)-Y(y0)),o=(c,x,y,a,e)=>{q.fillStyle=c;q.beginPath();q.ellipse(X(x),Y(y),a/4096*(w-44),e/3072*(h-40),0,0,7);q.fill()};spR(q,'#7fb552',8,30,w-40,h-38);b('#5f9a44',60,2860,4040,3060);
   q.strokeStyle='#8d939b';q.lineWidth=4;q.strokeRect(X(310),Y(370),X(3786)-X(310),Y(2250)-Y(370));q.beginPath();q.moveTo(X(0),Y(1360));q.lineTo(X(4096),Y(1360));q.moveTo(X(1560),Y(2250));q.lineTo(X(1560),Y(3072));q.stroke();
   b('#8d939b',430,500,890,890);b('#d8b070',930,500,1550,910);o('#cfc6b2',1820,960,250,220);b('#4a7ad0',2150,520,3190,1200);b('#c86a50',3320,530,3620,1080);b('#b8b4a8',2740,1500,3650,2110);b('#b08a58',270,2430,1400,2790);b('#3f9a5a',2110,2410,2760,2790);b('#8d939b',2850,2400,3530,2790);o('#4aa0d8',800,1800,290,210);o('#4aa0d8',1990,1800,410,240);
   pkmDot(q,'#ffffff',X(2080),Y(1230),4.4);pkmDot(q,'#d8322a',X(2080),Y(1230),3.2);
   // notices pinned beside the map
   for(const[x,y,a,c,k]of[[w-30,33,20,24,'#f6f0a8'],[w-30,60,20,18,'#f4c8d8'],[w-30,81,20,28,'#f4f4f0']]){spR(q,'rgba(0,0,0,.25)',x+1.4,y+1.4,a,c);spR(q,k,x,y,a,c);for(let i=0;i<4;i++)spR(q,'#6a6458',x+3,y+6+i*4,a-6-(i%2)*4,1.2);pkmDot(q,'#d8322a',x+a/2,y+2.4,1.4)}});
 for(const s of[-37,37])K.box(s-5,s+5,-5,5,0,3,'#a8a498','#7d796e').layer().box(s-3.4,s+3.4,-3.4,3.4,3,96,W,WD);K.layer();whBox(K,-33.6,33.6,-2.4,2.4,34,86,'#4a2f18',WD,{pt:tx,nt:tx});K.box(-35,35,-3,3,31,34,W,WD).box(-35,35,-3,3,86,89,W,WD).layer();
 for(const s of[-37,37])K.rod([s,0,88],[s,-13,99],2.6,WD).rod([s,0,88],[s,13,99],2.6,WD);K.layer();const rt=whTx('pkm|kr',92,24,(q,w,h)=>{spR(q,'#8a3a2a',0,0,w,h);for(let r=0;r*6<h;r++){spR(q,'#6a2a1e',0,r*6+5,w,1.2);for(let x=(r%2)*4;x<w;x+=8)spR(q,'rgba(40,14,10,.45)',x,r*6,1,6);spR(q,'rgba(255,190,160,.14)',0,r*6,w,1)}}),{W3,V3}=K.Fr,l=Math.hypot(19,14);
 for(const d of[-1,1]){K.F.push({P:[W3(-46,d*19,97),W3(46,d*19,97),W3(46,0,111),W3(-46,0,111)],n:V3(0,d*14/l,19/l),col:'#8a3a2a',tex:rt,O:W3(-46,0,111),Ua:V3(1,0,0),Va:[...V3(0,d*19/24,0).slice(0,2),-14/24]});K.F.push({P:[W3(-46,d*19,94),W3(46,d*19,94),W3(46,d*19,97),W3(-46,d*19,97)],n:V3(0,d,0),col:'#5a2418'})}for(const d of[-46,46])K.F.push({P:[W3(d,-19,94),W3(d,19,94),W3(d,19,97),W3(d,0,111),W3(d,-19,97)],n:V3(Math.sign(d),0,0),col:'#6f4a28'});
 K.layer().rod([-46,0,111.6],[46,0,111.6],3,'#a84a36');const Q=[[-46,-19],[46,-19],[46,19],[-46,19]];K.S.push({P:Q.map(p=>W3(p[0],p[1],100)),lo:94});K.hide(Q.map(p=>W3(p[0],p[1],0)),94,111,Q.map(p=>W3(p[0],p[1],95)).concat([W3(-46,0,111),W3(46,0,111)]));return K.done(113)}
// ---- the founder (pstatue): in bronze gone green in the folds, in a long coat and hat, showing the way, a roll of plans under the other arm, a pigeon on the hat; a stepped stone plinth ----
function pkmFounder(v){const K=pvpKit(v,0),B='#8d7646',BD='#6e5a34',G='#6a9a84',S1='#a39f95',S2_='#7c786e',pl=whTx('pkm|fp',44,30,(q,w,h)=>{q.drawImage(pkmCn(44,30,2,'#8f8b80'),0,0);spR(q,'#5e4c22',8,7,w-16,16);spR(q,'#c09a48',9,8,w-18,14);spR(q,'#e0c070',9,8,w-18,1.4);tpWords(q,'1887',w/2+.5,9,'#4a3a18',1,1);spR(q,'#4a3a18',13,17,w-26,1);spR(q,'#4a3a18',15,19.4,w-30,1)}),sd=pkmCn(40,30,2,'#8f8b80');
 K.box(-29,29,-24,24,0,5,'#b4b0a5',S2_).layer().box(-25,25,-20,20,5,10,'#aba79c',S2_).layer();whBox(K,-22,22,-17,17,10,38,S1,S2_,{pt:pl,nt:pl,s0:sd,s1:sd});K.layer().box(-25,25,-20,20,38,43,'#b4b0a5',S2_).layer().box(-16,16,-11,11,43,46,B,BD).layer();
 // boots and trousers, the coat falling open over them, the waistcoat
 for(const d of[-1,1])mnLoft(K,[[46,4.6,6.6,d*5.4,d*1.4+1],[49,4.4,5.2,d*5.4,d*1.4],[56,3.8,4,d*5,d],[70,4.6,4.8,d*4.4,0]],9,BD);K.layer();
 mnLoft(K,[[60,13.4,10.4,0,-1],[66,12.4,9.6,0,-.6],[78,10.4,7.6,0,0],[86,9.4,6.8],[95,11.4,7],[101,11,6.4],[104,5.6,4.4],[106,4.4,4]],14,B,{c:(m,j)=>j<2&&Math.sin(m)>.72?.74:Math.sin(m*3+j)>.86?1.08:1,sp:.16});K.layer();
 K.box(-1.6,1.6,6.4,8,62,98,BD,pcSh(BD,.8)).box(-6.6,-4.4,5.6,7.4,84,98,G,pcSh(G,.8)).box(4,6,5.2,7,64,80,G,pcSh(G,.8));for(const h of[72,80,88])K.box(1.8,3.2,7,8.2,h,h+1.6,'#c8ac64','#9a8248');
 // the arm that points east and up, the arm with the plans
 K.layer();K.rod([10,0,98],[22,2,106],6.4,B).rod([22,2,106],[35,4,119],5.2,B).rod([35,4,119],[39,4.6,123],3.6,'#a08852').rod([39,4.6,123],[45,5.4,128],1.9,'#a08852');K.rod([-10,0,98],[-15,1,84],6.2,B).rod([-15,1,84],[-9,7,76],5.2,B).rod([-19,8,70],[-2,8,84],5,'#a89258').rod([-18.6,8.2,70.4],[-19.4,8,69.6],5.6,'#c8b078');
 // the head: face, whiskers, hat
 K.layer();mnLoft(K,[[104,4,4],[107,5.4,5.6,0,.4],[112,6,6.2,0,.3],[117,5.6,5.8],[120,3,3]],12,'#97804e',{sp:.14});K.layer().box(-1.2,1.2,5.8,7.6,110,113,'#a89258',BD).box(-3.6,3.6,5.2,7,106,109.4,BD,pcSh(BD,.8));for(const d of[-2.6,2.6])K.box(d-.8,d+.8,5.8,6.6,113,114.2,'#4a3c22','#4a3c22');
 K.layer();mnLoft(K,[[117.4,9.4,9.4],[118.8,9.6,9.6],[119.4,6.6,6.6]],14,BD);K.layer();mnLoft(K,[[119,6.2,6.2],[127,6,6],[130,5.6,5.6]],14,B,{sp:.14});K.layer().cyl(6.5,119.4,121.4,G,pcSh(G,.7),12);
 // the pigeon
 K.layer();mnLoft(K,[[130,1.4,1.2,-1],[132,3.4,2.6,-1.4],[134.6,3,2.4,-1],[136,1.6,1.6,1]],9,'#a4abb8',{sp:.2});mnLoft(K,[[135,1.4,1.4,2.4],[138,1.9,1.8,2.8],[140,.6,.6,2.8]],8,'#6f7a8c');K.box(4.4,6.4,-.5,.5,137,137.9,'#e8a030','#c07c1c').box(-7,-3,-1.4,1.4,132.4,133.4,'#7c8494','#5f6676');return K.done(140)}
// ---- the picnic pavilion (pavil; its colour is the roof's): six timber posts on footings, beams, a shingled hip roof higher than anybody, a little ventilator on its ridge ----
const PKMPV={X:172,T:84,E:106,R:158};
const pkmShg=(w,h,c)=>whTx('pkm|shg|'+[w,h,c].join(),w,h,(q,W_,H_)=>{spR(q,c,0,0,W_,H_);for(let r=0;r*8<H_;r++){for(let x=(r%2)*6-6,i=0;x<W_;x+=12,i++){const k=pvHash(i,r,w);if(k<.3)spR(q,'rgba(20,8,6,.14)',x,r*8,12,8);else if(k>.76)spR(q,'rgba(255,220,200,.12)',x,r*8,12,8);spR(q,'rgba(24,10,8,.42)',x,r*8,1,8)}spR(q,'rgba(24,10,8,.5)',0,r*8+7,W_,1.2)}});
function pkmPavil(v){const L=[],{X,T,E,R}=PKMPV,C=twC(v.o,'#8a3a2a'),W='#7a5636',WD='#5a3e26',rc=[C,pcSh(C,1.12),pcSh(C,.74),pcSh(C,.84)];
 for(const s of[-X+14,0,X-14])for(const t of[-T+12,T-12])pkmPart(v,L,E,K=>{K.box(s-8,s+8,t-8,t+8,0,9,'#b4b0a5','#86827a').layer().box(s-5,s+5,t-5,t+5,9,E-6,W,WD);for(const d of[-1,1])if(Math.abs(s+d*30)<X-10)K.rod([s,t,E-30],[s+d*24,t,E-6],4,WD)});
 pkmPart(v,L,R+18,K=>{for(const t of[-T+12,T-12])K.box(-X+4,X-4,t-4,t+4,E-10,E-3,W,WD);for(const s of[-X+14,0,X-14])K.box(s-4,s+4,-T+4,T-4,E-10,E-3,W,WD);K.layer();
   pkmHip(K,-X,X,-T,T,E,R,rc,pkmShg,5,'#5a3e26');K.layer().box(-15,15,-10,10,R-6,R+6,'#e4dccb','#b8ae98',{long:whTx('pkm|vn',30,12,(q,w,h)=>{spR(q,'#c8bea8',0,0,w,h);for(let y=2;y<h-1;y+=3)spR(q,'#6a604e',3,y,w-6,1.4)})});K.layer();pkmHip(K,-19,19,-14,14,R+6,R+16,rc,null,2,'#5a3e26')},{ov:1,ovm:.24,h0:E-12});
 return pkmJoin(L)}
// ---- the gazebo: a square with its corners cut off, wide open to the four paths, a rail with a bench inside on each short side, a slate roof to a point ----
const PKMGZ={a:52,b:94,E:102,R:160};
function pkmGazebo(v){const L=[],{a,b,E,R}=PKMGZ,WH='#f1ede2',WS='#cbc4b4',O=[[-a,-b],[a,-b],[b,-a],[b,a],[a,b],[-a,b],[-b,a],[-b,-a]],gr=k=>O.map(p=>[p[0]*k,p[1]*k]);
 // the deck: boards, a step round it (low: walked over)
 pkmPart(v,L,5,K=>{s2Prism(K,gr(1.13),0,2.4,'#b8ae9a','#978d7a');K.layer();const tx=whTx('pkm|gzd',200,200,(q,w,h)=>{spR(q,'#d9cdb4',0,0,w,h);for(let y=0;y<h;y+=10){spR(q,'rgba(90,72,44,.42)',0,y,w,1);for(let x=(y/10%3)*31;x<w;x+=93)spR(q,'rgba(90,72,44,.42)',x,y,1,10)}for(let i=0;i<260;i++)spR(q,i%2?'rgba(110,88,54,.14)':'rgba(255,248,228,.2)',(i*37)%w,(i*53)%h,8,1)});s2Prism(K,gr(1.05),2.4,5,'#d9cdb4','#a89c84',tx)},{low:1});
 for(let i=0;i<8;i++){const p=O[i],q=O[(i+1)%8];pkmPart(v,L,E,K=>{K.box(p[0]-4.6,p[0]+4.6,p[1]-4.6,p[1]+4.6,5,12,WH,WS).layer().box(p[0]-3,p[0]+3,p[1]-3,p[1]+3,12,E-5,WH,WS).layer().box(p[0]-4.6,p[0]+4.6,p[1]-4.6,p[1]+4.6,E-11,E-4,WH,WS)});
  if(i%2)pkmPart(v,L,38,K=>{const d=[q[0]-p[0],q[1]-p[1]],l=Math.hypot(...d),n=[-d[1]/l,d[0]/l],s=n[0]*(p[0]+q[0])+n[1]*(p[1]+q[1])>0?-1:1,at=(k,o,h)=>[p[0]+d[0]*k+n[0]*s*o,p[1]+d[1]*k+n[1]*s*o,h];K.rod(at(.04,0,14),at(.96,0,14),2.2,WS).rod(at(.04,0,36),at(.96,0,36),3.4,WH);for(let k=1;k<9;k++)K.rod(at(k/9,0,13),at(k/9,0,36),2,WH);K.layer();for(const o of[8,12.6,17])K.rod(at(.10+o*.006,o,20),at(.90-o*.006,o,20),4.4,'#a8783e',2);for(const k of[.2,.8])K.rod(at(k,12,5),at(k,12,19),2.6,WS)})}
 pkmPart(v,L,R+16,K=>{const Q=gr(1.16),{W3,V3}=K.Fr,C='#4f6f93';s2Prism(K,Q,E-4,E,'#2e4056',['#e4ddcc','#cfc7b4']);K.layer();for(let i=0;i<8;i++){const p=Q[i],q=Q[(i+1)%8],m=[(p[0]+q[0])/2,(p[1]+q[1])/2],r=Math.hypot(...m),l=Math.hypot(r,R-E),w=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(p[0]-q[0])/w,(p[1]-q[1])/w],tx=whTx('pkm|gzr|'+i%2,Math.round(w),Math.round(l),(g,W_,H_)=>{const c=i%2?'#466585':C;spR(g,c,0,0,W_,H_);for(let y=0;y<H_;y+=8){spR(g,'rgba(16,24,38,.4)',0,y,W_,1.2);for(let x=((y/8)%2)*6;x<W_;x+=12)spR(g,'rgba(16,24,38,.3)',x,y,1,8);spR(g,'rgba(210,230,255,.12)',0,y+1.2,W_,1)}});
    K.F.push({P:[W3(q[0],q[1],E),W3(p[0],p[1],E),W3(0,0,R)],n:V3(m[0]/r*(R-E)/l,m[1]/r*(R-E)/l,r/l),col:C,tex:tx,O:W3(q[0]-m[0],q[1]-m[1],R),Ua:V3(u[0]*w/tx.width,u[1]*w/tx.width,0),Va:[...V3(m[0]/tx.height,m[1]/tx.height,0).slice(0,2),-(R-E)/tx.height]})}
   K.layer();for(const p of Q)K.rod([p[0],p[1],E+.6],[0,0,R+.6],2.2,'#6f90b4',1.4);K.layer().box(-5,5,-5,5,R-3,R+4,WH,WS);twCone(K,0,0,8,R+4,0,R+14,4,[C,'#3a5470'],Math.PI/4);K.S.push({P:gr(.8).map(p=>W3(p[0],p[1],E+14)),lo:E-4});K.hide(Q.map(p=>W3(p[0],p[1],0)),E-4,R,Q.map(p=>W3(p[0],p[1],E-4)).concat([W3(0,0,R)]))},{ov:1,ovm:.24,h0:E-6});
 return pkmJoin(L)}
// ---- the restrooms' stalls (stalls): three cubicles against the wall behind them, partitions on feet, doors that stand ajar, a toilet in each ----
function pkmStalls(v){const K=pvpKit(v,0),PN='#b9c8d2',PD='#8fa1ae',X=58,D=50,H=66,wd=2*X/3,dr=whTx('pkm|std',30,54,(q,w,h)=>{spR(q,'#8fa1ae',0,0,w,h);spR(q,'#c6d4dc',1,1,w-2,h-2);spR(q,'#dbe5ea',1,1,w-2,2);spR(q,'#5a6872',w-7,h/2-3,3,6);spR(q,'#d8403a',w-6.4,h/2-2,1.8,1.8)});
 for(let i=0;i<3;i++){const s=-X+wd*(i+.5);K.box(s-8,s+8,-D+1,-D+7,16,34,'#f4f6f8','#c8d0d6').box(s-1.6,s+1.6,-D+3,-D+5,34,35.4,'#b8bec8','#8a909c').layer();mnLoft(K,[[0,5,7,s,-D+17],[7,5,7,s,-D+17],[14,8,10.4,s,-D+17],[16.4,8.4,10.8,s,-D+17]],12,'#eef1f4',{cap:'#f8fafc'});K.layer();mnLoft(K,[[16.4,5.4,7.4,s,-D+17],[16.6,5.4,7.4,s,-D+17]],12,'#7a8a96',{cap:'#5a7080'});K.layer()}
 for(let i=0;i<=3;i++){const s=-X+wd*i;K.box(s-1.2,s+1.2,-D,0,8,H,'#dbe5ea',PD);K.rod([s,-2,0],[s,-2,8],2.4,'#8a909c')}K.layer();
 for(let i=0;i<3;i++){const s=-X+wd*i;for(const[a,b]of[[s+1,s+5],[s+wd-5,s+wd-1]])K.box(a,b,-1.2,1.2,8,H,'#dbe5ea',PD);const an=[.5,.12,.9][i],h=[s+5,0],e=[s+5+Math.cos(an)*28,-Math.sin(an)*28];pkmQ(K,[h[0],h[1],9],[e[0],e[1],9],[e[0],e[1],H-3],[h[0],h[1],H-3],[Math.sin(an),Math.cos(an),0],PN,dr);pkmQ(K,[e[0],e[1],9],[h[0],h[1],9],[h[0],h[1],H-3],[e[0],e[1],H-3],[-Math.sin(an),-Math.cos(an),0],PD,dr);K.F.push({P:[[h[0],h[1],H-3],[e[0],e[1],H-3],[e[0]+Math.sin(an)*1.4,e[1]+Math.cos(an)*1.4,H-3],[h[0],h[1]+1.4,H-3]].map(p=>K.Fr.W3(...p)),n:[0,0,1],col:'#eef4f7'})}
 K.layer().rod([-X,0,H],[X,0,H],2.4,'#c8d0d6');for(let i=0;i<3;i++){const s=-X+wd*i,an=[.5,.12,.9][i];K.hide([[s+1,-1.2],[s+5+Math.cos(an)*28,-Math.sin(an)*28-1],[s+wd-1,1.2],[s+1,1.2]].map(p=>K.Fr.W3(p[0],p[1],0)),9,H-3)}return K.done(H+1)}
// ---- a restroom basin (msink): white china on the wall, its tap, a mirror over it ----
function pkmSink(v){const b=spWallBack(v,40),B=b==null?-10:-b,K=pvpKit(v,0);K.box(-13,13,B,B+18,26,33,'#eef2f5','#c2ccd4').layer().box(-10,10,B+4,B+15,33,33.3,'#a9bac6','#a9bac6').box(-8,8,B+5.4,B+13.6,33.3,33.5,'#8ea3b2','#8ea3b2').rod([0,B+2.4,33],[0,B+2.4,39],2,'#d8dce4').rod([0,B+2.4,39],[0,B+8,38],2,'#d8dce4').rod([0,B+9,26],[0,B+7,10],2.6,'#b8bec8').rod([0,B+7,10],[0,B,10],2.6,'#b8bec8');for(const s of[-5,5])K.box(s-1.2,s+1.2,B+1.4,B+3.6,33,35.6,s<0?'#d8403a':'#3a6fb5','#8a909c');
 if(b!=null)K.box(-12,12,B,B+1.4,48,78,'#8a94a0','#6a7480',{pt:whTx('pkm|mir',24,30,(q,w,h)=>{spR(q,'#8a94a0',0,0,w,h);spR(q,'#a8c4d4',1.4,1.4,w-2.8,h-2.8);q.fillStyle='rgba(255,255,255,.4)';q.beginPath();q.moveTo(4,h-4);q.lineTo(14,3);q.lineTo(18,3);q.lineTo(8,h-4);q.fill()})});return K.done(78)}

// ================= the food trucks (vehicle ftruck, this map only): what is painted on them and stands on the roof goes by their words =================
// P: the body's outline from the rear along the roof to the bumper [along, up]; rf, sc, hd, fr: which edge is the roof, the windscreen, the hood, the front; win, dr: the
// cab's side window [along, up, long, high] and its door [from, to]; ic: what is painted beside the hatch; aw: the awning's stripes
const PKMFT={
 taco:{c:'#e8a030',P:[[0,12],[0,69],[1.4,71.4],[4,72],[103,72],[107,70.6],[117,50],[121,46.5],[136,43],[139,40],[140,37],[140,12]],rf:3,sc:5,hd:7,fr:10,win:[95,47,11,17],dr:[92,108],ic:['taco','chili'],aw:['#1f8a80','#f7ecd6'],top:'#f7ecd6',ed:'#d0382c',nb:['#1f8a80','#f7ecd6','#0f4a44']},
 burger:{c:'#c0392b',P:[[0,12],[0,75],[1.6,77],[99,77],[101,75.4],[102,64],[117,63],[120,60.4],[127,45.6],[137,41.4],[140,38],[140,12]],rf:2,sc:7,hd:8,fr:10,win:[105,45,11,14],dr:[102.6,119],ic:['burger','fries'],aw:['#f0b428','#fbf6ea'],top:'#e9e3d5',ed:'#f0b428',nb:['#f0b428','#7a1c14','#fff2c0']},
 pizza:{c:'#3f8a4a',P:[[0,12],[0,58],[1.6,64],[6,68.4],[13,70],[115,70],[122,67.4],[132,47],[137,39],[140,31],[140,12]],rf:4,sc:6,hd:7,fr:9,win:[106,44,14,17],dr:[103,122],ic:['slice','tomato'],aw:['#d0382c','#fbf6ea','#3f8a4a'],top:'#f6f0e0',ed:'#3f8a4a',nb:['#fbf6ea','#c0281c','#3f8a4a']}};
// a little painted picture of food about (x, y), k times 24 px high
function pkmFood(q,f,x,y,k){q.save();q.translate(x,y);q.scale(k,k);const E=(c,a,b,r,s)=>{q.fillStyle=c;q.beginPath();q.ellipse(a,b,r,s==null?r:s,0,0,7);q.fill()},H=(c,a,b,r,s)=>{q.fillStyle=c;q.beginPath();q.ellipse(a,b,r,s==null?r:s,0,Math.PI,0);q.fill()},P=(c,p)=>{q.fillStyle=c;q.beginPath();p.forEach((e,i)=>i?q.lineTo(...e):q.moveTo(...e));q.closePath();q.fill()};
 if(f=='taco'){H('#7a4c18',0,7,13);for(let i=0;i<8;i++){const a=Math.PI*(1+(i+.5)/8);E(['#5aa83a','#d8402c','#f4d85a','#5aa83a'][i%4],Math.cos(a)*11,7+Math.sin(a)*11,3)}H('#dc9a36',0,8,11);H('#f2bc58',-.6,8,9);for(const[a,b]of[[-4,4],[2,1],[5,5],[-1,6]])E('#c8842a',a,b,1)}
 if(f=='chili'){q.lineCap='round';for(const[c,w,o]of[['#8a1c14',6.6,0],['#d8382a',5,0],['#f4786a',1.3,-1.4]]){q.strokeStyle=c;q.lineWidth=w;q.beginPath();q.moveTo(5+o,-7);q.quadraticCurveTo(9+o,5,-7,10+o*.4);q.stroke()}q.strokeStyle='#4f9a3a';q.lineWidth=2.6;q.beginPath();q.moveTo(5,-9);q.quadraticCurveTo(4,-12,1,-13);q.stroke()}
 if(f=='burger'){H('#6a3c14',0,-1,13,11.6);H('#d8924a',0,-1,12,10.4);H('#eab070',-1,-2,9.4,7.4);for(const[a,b]of[[-6,-6],[-1,-9],[4,-7],[7,-4],[-3,-4],[2,-4]])E('#fff2d0',a,b,1.1,.8);for(let i=0;i<7;i++)E('#5aa83a',-10.6+i*3.5,.6,2.4,1.8);P('#4a2816',[[-12,2],[12,2],[12,6.4],[-12,6.4]]);P('#f4c030',[[-11,1.4],[11,1.4],[8,4.4],[5,1.9],[0,5],[-4,1.9],[-8,4.4]]);P('#d8924a',[[-12,6.6],[12,6.6],[11,11],[-11,11]]);P('#b87434',[[-11.6,9],[11.6,9],[11,11],[-11,11]])}
 if(f=='fries'){for(let i=0;i<7;i++)P(i%2?'#f4d060':'#e8b83c',[[-7+i*2.1,-3],[-5.2+i*2.1,-3],[-5+i*2.2,-12-(i*5)%4],[-7+i*2.2,-12-(i*5)%4]]);P('#8a1c14',[[-9,-4.6],[9,-4.6],[7,11.6],[-7,11.6]]);P('#d8382a',[[-8.2,-4],[8.2,-4],[6.4,11],[-6.4,11]]);H('#fff2d0',0,5,4);P('#f4c030',[[-2,3],[2,3],[1.6,6],[-1.6,6]])}
 if(f=='slice'){P('#7a4414',[[-12.4,-10],[12.4,-10],[0,13.4]]);P('#f0b840',[[-10.4,-7],[10.4,-7],[0,11.6]]);P('#c8803a',[[-12,-11.4],[12,-11.4],[11,-6.6],[-11,-6.6]]);P('#e0a05a',[[-11.6,-11],[11.6,-11],[11.2,-9],[-11.2,-9]]);for(const[a,b,r]of[[-4,-2.6,2.8],[4.4,-3.4,2.6],[.4,4,2.4]]){E('#8a1c14',a,b,r+.5);E('#d0382c',a,b,r)}E('#4f9a3a',-.4,-4.6,1.8,1);E('#4f9a3a',3,1,1.4,.9)}
 if(f=='tomato'){E('#8a1c14',0,2,9.6,8.8);E('#d8382a',0,2,8.6,7.8);E('#f4786a',-3,-1,2.6,1.8);for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*.62;P('#4f9a3a',[[-1.4,-5],[1.4,-5],[Math.cos(a)*7,-5+Math.sin(a)*5]])}P('#3a7a2a',[[-.8,-5],[.8,-5],[1.2,-10],[-.2,-10]])}
 q.restore()}
// what a side is painted with, under its door, hatch and pictures: B(colour, along, up, long, high)
function pkmLivery(ty,B,C,L,H){const D=pcSh(C,.72),U=pcSh(C,1.2);
 if(ty=='taco'){B('#f7ecd6',0,0,L,H);B(C,0,0,L,30);B(D,0,0,L,18);B('#1f8a80',0,29,L,10);for(let i=0;i<14;i++)for(let k=0;k<5;k++){B(['#f7ecd6','#f4c838','#f7ecd6','#e0523c'][i%4],i*10+k,29+k,10-2*k,1);B('#155f58',i*10+5-10+k,38-k,10-2*k,1)}B('#d0382c',0,28,L,1.4);B('#d0382c',0,39,L,1.4);B('#d0382c',0,H-6,L,3.4)}
 else if(ty=='burger'){B(C,0,0,L,H);B(D,0,0,L,18);for(let i=0;i<35;i++)for(let r=0;r<2;r++)B((i+r)%2?'#1c1520':'#f7f2e6',i*4,29+r*4,4,4);B('#f0b428',0,27,L,2);B('#f0b428',0,37,L,1.6);B('#f0b428',0,H-7,L,3.4);B(U,0,H-2,L,1.2)}
 else{B('#f6f0e0',0,0,L,H);B(C,0,0,L,32);B(D,0,0,L,18);B('#fbf6ea',0,32,L,3);B('#d0382c',0,35,L,4);B('#d0382c',0,H-9,L,2);B(C,0,H-5,L,2)}}
// one kind of roof piece in a plane that leans back from the people: at(right, up, out) → map point; Z its foot's height
function pkmTilt(U,s0,h0,be,sv){const cb=Math.cos(be),sb=Math.sin(be),{W3,V3}=U.Fr,at=(s,u,w)=>W3(s0+s*sv,sv*(w*cb-u*sb),h0+u*cb+w*sb),dir=(s,u,w)=>V3(s*sv,sv*(w*cb-u*sb),u*cb+w*sb);
 // an outline [right, up] from depth w0 to w1: its face (tex: a picture w × h whose middle is at the outline's 0, 0) and its rim
 return{at,dir,plate(P,w0,w1,col,rim,tex,k){const n=P.length;let A=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1]}const sg=A>0?1:-1;
  for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;U.F.push({P:[at(a[0],a[1],w0),at(b[0],b[1],w0),at(b[0],b[1],w1),at(a[0],a[1],w1)],n:dir((b[1]-a[1])/l*sg,-(b[0]-a[0])/l*sg,0),col:rim})}
  const f={P:P.map(p=>at(p[0],p[1],w1)),n:dir(0,0,1),col};if(tex){f.tex=tex;f.O=at(-tex.width/2*k,tex.height/2*k,w1);f.Ua=dir(k,0,0);f.Va=dir(0,-k,0)}U.F.push(f);U.S.push({P:P.map(p=>at(p[0],p[1],w1))})}}}
const pkmArc=(r,a0,a1,n,cx=0,cy=0)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return[cx+Math.cos(a)*r,cy+Math.sin(a)*r]});
const PKMTOP={
 // a taco as long as a man is tall, standing in a cradle: back shell, what is in it, front shell
 taco(U,v,sv,h){U.box(4,44,-9,9,h,h+4,'#8a9098','#5a5e68').layer();const T=pkmTilt(U,24,h+5,.62,sv),sh=whTx('pkm|tshell',52,30,(q,w,H)=>{spR(q,'#e8ac44',0,0,w,H);for(let i=0;i<70;i++)spR(q,i%3?'rgba(190,120,34,.35)':'rgba(255,226,150,.5)',(i*37)%w,(i*23)%H,2,2);for(const[x,y]of[[10,12],[22,18],[33,9],[41,20],[16,24]])spR(q,'#c4822c',x,y,3,2)});
  T.plate(pkmArc(25,0,Math.PI,16,2,2),-6,-3.4,'#d8983a','#b87828',sh,1);U.layer();const C=['#5aa83a','#d8382a','#f4d85a','#4a8f30','#7a4a26','#e85a44'];for(let r=0;r<2;r++)for(let i=0;i<13;i++){const a=Math.PI*(i+.5)/13,R=r?21:24,p=[Math.cos(a)*R+1,Math.sin(a)*R+1.5];T.plate(pkmArc(3.4+(i*7%3)*.5,0,5.6,6,...p),-3,1+r*1.4+(i%2),C[(i*5+r)%6],pcSh(C[(i*5+r)%6],.72))}
  U.layer();T.plate(pkmArc(22,0,Math.PI,16,0,0),3,6,'#eab04c','#c08030',sh,1)},
 // a burger with everything
 burger(U,v,sv,h){const L=(a,b,r,c,o)=>{U.layer();mnLoft(U,[[a,r,r,24,0],[b,r,r,24,0]],18,c,{sp:.12,...o})};U.cylAt(24,0,15,h,h+3,'#8a9098','#5a5e68',14).layer();mnLoft(U,[[h+3,15,15,24,0],[h+5,18.6,18.6,24,0],[h+9,18.6,18.6,24,0]],18,'#d08a42',{sp:.16});
  L(h+9,h+11.6,20.6,'#5fae3c',{f:(a,j)=>.94+.07*Math.sin(a*9)});L(h+11.6,h+17,18.4,'#5a3420');U.layer();{const p=U.Fr.W3(24,0,0),B=pvpKit({x:p[0],y:p[1],a:v.a+.4},0);B.box(-15.4,15.4,-15.4,15.4,h+17,h+18.6,'#f8cc3c','#d8a424');U.F.push(...B.F)}L(h+18.6,h+21.4,17.6,'#d8402e');
  U.layer();mnLoft(U,[[h+21.4,18.8,18.8,24,0],[h+25,18.8,18.8,24,0],[h+31,15.4,15.4,24,0],[h+35,9.6,9.6,24,0],[h+36.4,.1,.1,24,0]],18,'#dc9a50',{sp:.24});U.layer();for(let i=0;i<20;i++){const r=3+(i*7)%13,a=i*2.4,z=h+36.4-r*r*.05;U.box(24+Math.cos(a)*r-1,24+Math.cos(a)*r+1,Math.sin(a)*r-.7,Math.sin(a)*r+.7,z,z+1,'#fff4d4','#e0c898')}},
 // a whole pizza on a stand, one slice pulled out of it
 pizza(U,v,sv,h){for(const s of[12,36])U.rod([s,-sv*8,h],[s,-sv*12,h+14],2.6,'#6a6e78').rod([s,sv*4,h],[s,sv*4,h+7],2.6,'#6a6e78');U.layer();const T=pkmTilt(U,24,h+18,.92,sv),R=24,pz=whTx('pkm|pizza',52,52,(q,w,H)=>{q.fillStyle='#b8702c';q.beginPath();q.arc(26,26,25.6,0,7);q.fill();q.fillStyle='#dc9c50';q.beginPath();q.arc(26,26,24.4,0,7);q.fill();q.fillStyle='#c0381f';q.beginPath();q.arc(26,26,20.6,0,7);q.fill();q.fillStyle='#f4c44c';q.beginPath();q.arc(26,26,19.6,0,7);q.fill();
   for(let i=0;i<60;i++){const a=i*2.4,r=(i*11)%19;spR(q,i%3?'rgba(255,238,170,.6)':'rgba(214,140,40,.5)',26+Math.cos(a)*r-1,26+Math.sin(a)*r-1,3,2)}for(let i=0;i<8;i++){const a=.39+i*.785,r=12.6;q.fillStyle='#8a1c14';q.beginPath();q.arc(26+Math.cos(a)*r,26+Math.sin(a)*r,3.7,0,7);q.fill();q.fillStyle='#d0402e';q.beginPath();q.arc(26+Math.cos(a)*r-.3,26+Math.sin(a)*r-.3,3,0,7);q.fill();spR(q,'#4f9a3a',26+Math.cos(a+.4)*6.4-1,26+Math.sin(a+.4)*6.4-1,3,2)}
   q.strokeStyle='rgba(120,60,20,.6)';q.lineWidth=1;for(let i=0;i<4;i++){const a=i*.785;q.beginPath();q.moveTo(26-Math.cos(a)*24,26-Math.sin(a)*24);q.lineTo(26+Math.cos(a)*24,26+Math.sin(a)*24);q.stroke()}});
  T.plate([[0,0],...pkmArc(R,-Math.PI/4-.0,-Math.PI/4-Math.PI*1.75,24)],-1.6,1.8,'#f4c44c','#b8702c',pz,1);
  // the slice, slid out of its place to the lower right
  const g=5.4,dx=Math.cos(-Math.PI/8)*g,dy=Math.sin(-Math.PI/8)*g,sl=whTx('pkm|pzs',52,52,(q,w,H)=>q.drawImage(pz,dx,-dy));U.layer();T.plate([[dx,dy],...pkmArc(R,0,-Math.PI/4,6,dx,dy)],-.6,2.8,'#f4c44c','#b8702c',sl,1)}};
function pkmFTruck(v){const tx=String(v.tx||'TACO LOCO').toUpperCase().slice(0,14),ty=/PIZ/.test(tx)?'pizza':/BURG|GRILL|DOG/.test(tx)?'burger':'taco',T=PKMFT[ty],L=140,W=50,R=10.5,hb=12,C=cmCol(v.c,T.c),CD=pcSh(C,.72),CL=pcSh(C,1.2),HT=Math.max(...T.P.map(p=>p[1])),Fr=pvvFrame(v.x,v.y,[Math.cos(v.a),Math.sin(v.a)],L),{W3,V3}=Fr,sv=Fr.l[1]>=0?1:-1,key='pkm|ft|'+[ty,C,tx,sv].join()+'|',BK='#1c1520',GL='#9fd0ea',WH=[25,L-24],F1='Arial Black, Arial, sans-serif';
 // a side (sg) painted as it is read: rd(x, l) where a place x along the truck, l long, comes in that picture
 const side=sg=>whTx(key+'s'+sg,L,HT,(q,w,h)=>{const u=z=>HT-z,rd=(s,l)=>sg>0?s:L-s-l,B=(c,s,z,l,k)=>spR(q,c,rd(s,l),u(z+k),l,k);pkmLivery(ty,B,C,L,HT);
   const[ws,wz,wl,wh]=T.win,[d0,d1]=T.dr;B(BK,d0,14,.9,wz+wh-10);B(BK,d1,14,.9,wz+wh-16);B(BK,d0,14,d1-d0,.9);B(BK,ws-1,wz-1,wl+2,wh+2);B(GL,ws,wz,wl,wh);B('rgba(255,255,255,.5)',ws+1.4,wz+wh-5,4,2.4);B('rgba(255,255,255,.3)',ws+3,wz+wh-9,5,1.4);B('#c8ccd4',d0+2,40,4,1.6);B('#ffa040',135,27,3.4,3.4);B('#d8403a',.6,32,2.6,7);
   if(sg==sv){pkmFood(q,T.ic[0],rd(21,0),u(52),.98);
     // the hatch: a lit kitchen with nobody in it: shelves, pans on hooks, an extractor
     B(BK,36,36,54,31);B('#5a3a30',37,37,52,29);B('#ffd98a',38,61.6,50,3.4);B('rgba(255,214,140,.34)',37,42,52,20);B('#b8bec8',42,54,18,7);B('#8a909c',42,54,18,1.4);for(let i=0;i<5;i++)B('#3a3d46',64+i*4.6,56-(i%2)*2,3,4+(i%2)*2);B('#8a5a44',37,45.4,52,1.8);for(let i=0;i<9;i++)B(T.aw.concat(['#e8c060','#c8ccd4'])[i%(T.aw.length+2)],40+i*5.4,47,3.4,4+(i%3));B('#2e1d18',37,37,52,3)}
   else{const x=rd(8,82)+41;q.save();q.translate(x,u(54));q.scale(1,1.25);kpText(q,tx,0,0,78,15,ty=='burger'?'#fbf6ea':'#c0281c',F1,ty=='burger'?'#6a140e':'#f4d080');q.restore();pkmFood(q,T.ic[1],rd(18,0),u(24),.62);pkmFood(q,T.ic[0],rd(80,0),u(24),.62)}
   for(let i=0;i<34;i++)spR(q,'rgba(60,46,40,'+(.1+(i%3)*.06)+')',(i*37)%w,h-2-((i*13)%10),2+i%3,1)}),
  FH=T.P[T.fr][1]-T.P[T.fr+1][1],RH=T.P[1][1]-T.P[0][1],RL=Math.round(T.P[T.rf+1][0]-T.P[T.rf][0]),SL=Math.round(Math.hypot(T.P[T.sc+1][0]-T.P[T.sc][0],T.P[T.sc+1][1]-T.P[T.sc][1])),HL=Math.round(Math.hypot(T.P[T.hd+1][0]-T.P[T.hd][0],T.P[T.hd+1][1]-T.P[T.hd][1])),
  front=whTx(key+'f',W,FH,(q,w,h)=>{spR(q,C,0,0,w,h);if(ty=='pizza'){spR(q,'#fbf6ea',0,0,w,2);spR(q,'#d0382c',0,2,w,2.6);spR(q,CD,0,h-5,w,5);for(const x of[9,w-9]){q.fillStyle='#c8ccd4';q.beginPath();q.arc(x,9.6,4.8,0,7);q.fill();q.fillStyle='#fffbe0';q.beginPath();q.arc(x,9.6,3.4,0,7);q.fill()}spR(q,'#e8e2d0',w/2-8,11,16,5)}
    else{spR(q,ty=='taco'?'#d0382c':'#f0b428',0,0,w,2.6);spR(q,BK,12,7,w-24,11);for(let y=8;y<17;y+=2)spR(q,'#8a8f98',13,y,w-26,1);for(const x of[2,w-10]){spR(q,'#e8e2d0',x,7,8,8);spR(q,'#fffbe0',x+1,8,4,4);spR(q,'#ffa040',x+1,16,6,2.6)}spR(q,'#e8e2d0',w/2-7,20,14,4)}}),
  rear=whTx(key+'r',W,RH,(q,w,h)=>{pkmLivery(ty,(c,s,z,l,k)=>{if(l>=L)spR(q,c,0,T.P[1][1]-z-k,w,k);else if(s<w)spR(q,c,s,T.P[1][1]-z-k,l,k)},C,L,HT);spR(q,BK,w/2-.5,5,1,h-12);for(const x of[5,w/2+4]){spR(q,BK,x,8,w/2-9,14);spR(q,GL,x+1,9,w/2-11,12);spR(q,'rgba(255,255,255,.4)',x+3,11,5,1.6)}spR(q,'#8a9098',w/2-4,28,2,6);spR(q,'#8a9098',w/2+2,28,2,6);for(const x of[1,w-6]){spR(q,'#d8403a',x,h-17,5,7);spR(q,'#ffa040',x,h-9,5,3)}}),
  roof=whTx(key+'t',W,RL,(q,w,h)=>{spR(q,T.top,0,0,w,h);spR(q,T.ed,0,0,3,h);spR(q,T.ed,w-3,0,3,h);for(let y=11;y<h;y+=19)spR(q,'rgba(90,80,70,.16)',3,y,w-6,1);spR(q,'rgba(90,80,70,.12)',w/2-.5,0,1,h)}),
  scr=whTx(key+'w',W,SL,(q,w,h)=>{spR(q,BK,0,0,w,h);spR(q,GL,2,2,w/2-3,h-4);spR(q,GL,w/2+1,2,w/2-3,h-4);q.fillStyle='rgba(255,255,255,.45)';for(let i=0;i<6;i++){q.fillRect(6+i,4+i*2.2,3,2);q.fillRect(w/2+8+i,3+i*2.2,2,2)}}),
  hood=whTx(key+'h',W,HL,(q,w,h)=>{spR(q,C,0,0,w,h);spR(q,CL,6,0,1.4,h);spR(q,CL,w-7.4,0,1.4,h);spR(q,CD,w/2-.5,0,1,h)}),
  body=pvvExtrude(Fr,T.P,-W/2,W/2,{tex:side(1),body:C},{0:{tex:rear,vert:1},[T.rf]:{tex:roof},[T.sc]:{tex:scr},[T.hd]:{tex:hood},[T.fr]:{tex:front,vert:1}});
 for(const F of body)if(F.side){F.tex=side(F.side);if(F.side<0){F.O=W3(L,-W/2,HT);F.Ua=V3(-1,0,0)}else F.O=W3(0,W/2,HT);F.holes=pvvArches(Fr,WH,R,hb,F.side*W/2)}
 // the counter with what was being served, the awning over it, on the serving side
 const Q=pvpKit(v,L),e=sv*W/2,o=x=>e+sv*x,bx=(s0,s1,a,b,h0,h1,t,s,X_)=>Q.box(s0,s1,Math.min(o(a),o(b)),Math.max(o(a),o(b)),h0,h1,t,s,X_);bx(35,91,0,9.4,33,35.4,'#d8dce2','#8a9098');for(const s of[40,86])Q.rod([s,o(.4),25],[s,o(8),32.6],1.8,'#8a9098');Q.layer();
 const bot=(s,c)=>{Q.cylAt(s,o(3),1.5,35.4,40,pcSh(c,1.1),c,7);Q.cylAt(s,o(3),.7,40,42,'#f4f1e6','#d8d4c8',6)};bot(84,'#d8382a');bot(80,ty=='burger'?'#f0b428':ty=='taco'?'#5aa83a':'#e8e2d0');bx(44,51,2,7,35.4,39,'#f7f4ea','#c8c4b8');
 if(ty=='pizza')for(let i=0;i<3;i++)bx(58-i,73-i,1.4,8.4,35.4+i*2.6,37.8+i*2.6,'#f2ead6','#c8a878',{top:whTx('pkm|pbox',8,16,(q,w,h)=>{spR(q,'#f2ead6',0,0,w,h);spR(q,'#d0382c',2,4,4,8)})});else{bx(57,72,1.6,8,35.4,36.4,'#8a5a34','#6a4224');for(const s of[60,64.6,69])ty=='taco'?bx(s-2,s+2,3,6.4,36.4,39.6,'#6aa83a','#e2a63e'):Q.cylAt(s,o(4.8),2.2,36.4,40,'#dc9a50','#8a4a24',8)}Q.layer();
 {const n0=8,S0=33,SW=60,st=whTx(key+'aw',SW,20,(q,w,h)=>{for(let x=0,i=0;x<w;x+=w/n0,i++)spR(q,T.aw[i%T.aw.length],x,0,w/n0+.5,h);spR(q,'rgba(60,30,20,.18)',0,h-3,w,3)}),A1=68.4,n=V3(0,sv*.42,.9),a=(s,k)=>W3(s,o(.2+k*18),A1-k*9.8);
  hwQuad(Q,sv>0?a(S0,1):a(S0+SW,1),sv>0?a(S0+SW,1):a(S0,1),sv>0?a(S0+SW,0):a(S0,0),sv>0?a(S0,0):a(S0+SW,0),n,T.aw[1],st);Q.F.push({P:[a(S0,1),a(S0+SW,1),a(S0+SW,0),a(S0,0)].reverse(),n:n.map(x=>-x),col:pcSh(T.aw[0],.6)});
  for(let i=0;i<n0;i++){const k=sv>0?i:n0-1-i,s0=S0+k*SW/n0,s1=s0+SW/n0,z=(s,d)=>W3(s,o(18.4),A1-9.8-d);Q.F.push({P:[z(s0,0),z(s1,0),z(s1,3.6),z((s0+s1)/2,5.8),z(s0,3.6)],n:V3(0,sv,0),col:T.aw[i%T.aw.length]})}
  for(const s of[S0+2,S0+SW-2])Q.rod([s,o(.4),51],[s,o(17.6),58.6],1.3,'#8a9098');Q.S.push({P:[a(S0,1),a(S0+SW,1),a(S0+SW,0),a(S0,0)]});Q.hide([[S0,e],[S0+SW,e],[S0+SW,o(18)],[S0,o(18)]].map(p=>W3(p[0],p[1],0)),53,69)}
 // on the roof: what it sells, big; its name between bulbs; the kitchen's chimney
 const U=pvpKit(v,L),RT=T.P[T.rf][1];PKMTOP[ty](U,v,sv,RT);U.layer();U.box(52-4,52+4,-sv*17-4,-sv*17+4,RT,RT+3,'#9aa0a8','#6a6e78').cylAt(52,-sv*17,2.6,RT+3,RT+11,'#8a9098','#6a6e78',8).cylAt(52,-sv*17,4.4,RT+12,RT+14,'#b8bec8','#7a808a',8).layer();
 {const nb=whTx(key+'nb',88,34,(q,w,h)=>{const[a,b,c]=T.nb;spR(q,pcSh(a,.62),0,0,w,h);spR(q,a,2,2,w-4,h-4);spR(q,pcSh(a,1.16),2,2,w-4,2);q.save();q.translate(w/2,h/2+1);q.scale(1,1.4);kpText(q,tx,0,0,w-12,17,b,F1,c);q.restore();for(let x=5;x<w;x+=11){spR(q,'#ffe9a0',x,.5,2.6,2);spR(q,'#ffe9a0',x,h-2.5,2.6,2)}}),N0=54,N1=T.P[T.rf+1][0]-1,zb=RT+5,zt=RT+27,y0=sv*9;
  for(const s of[N0+6,N1-6]){U.rod([s,y0-1.6,RT],[s,y0-1.6,zb+4],2.6,'#6a6e78');U.rod([s,y0-14*sv,RT],[s,y0-2*sv,zt-5],1.8,'#6a6e78')}U.layer().box(N0,N1,y0-1.5,y0+1.5,zb,zt,pcSh(T.nb[0],1.14),pcSh(T.nb[0],.62));const f=(s0,s1,t,n)=>hwQuad(U,W3(s0,t,zb),W3(s1,t,zb),W3(s1,t,zt),W3(s0,t,zt),n,T.nb[0],nb);f(N0,N1,y0+1.6,V3(0,1,0));f(N1,N0,y0-1.6,V3(0,-1,0))}
 const QM=Q.done(70),UM=U.done(RT+44),B_=pvvBox,G=[[W3(0,0,hb),V3(-1,0,0),B_(Fr,-2,.6,-W/2+1,W/2-1,hb-3,hb+3,'#c8ccd4','#8a9098')],[W3(L,0,hb),V3(1,0,0),B_(Fr,L-.6,L+2,-W/2+1,W/2-1,hb-3,hb+4,'#c8ccd4','#8a9098')],...[1,-1].map(sg=>[W3(T.dr[1],sg*W/2,50),V3(0,sg,0),[...B_(Fr,T.dr[1]+2,T.dr[1]+3.4,sg>0?W/2:-W/2-4,sg>0?W/2+4:-W/2,55,56.4,BK,BK),...B_(Fr,T.dr[1]+1.4,T.dr[1]+4,sg>0?W/2+2.4:-W/2-5,sg>0?W/2+5:-W/2-2.4,45,57,C,BK)]])];
 const X_=[],Y_=[];for(const[s,t]of[[-3,-31],[143,-31],[143,31],[-3,31]]){const p=W3(s,t*sv<0?t:sv*44,0);X_.push(p[0]);Y_.push(p[1])}
 return{L,W,H:RT+45,zt:RT+45,bb:[Math.min(...X_),Math.min(...Y_),Math.max(...X_),Math.max(...Y_)],BX:QM.BX.concat(UM.BX),RX:UM.RX,HX:QM.HX.concat(UM.HX),vl:{Fr,L,W,hf:29,hr:26},
  shadow:g=>{const Cn=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>W3(L/2+a*(L/2+3),b*(W/2+4),0));g.fillStyle='rgba(0,0,0,.28)';g.beginPath();Cn.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill();const bd=(a,b,z)=>({P:[[a,-W/2],[b,-W/2],[b,W/2],[a,W/2]].map(p=>W3(p[0],p[1],z)),lo:0});pvpShadow(g,[bd(0,T.P[T.rf+1][0],RT),bd(T.P[T.rf+1][0],L-2,44)].concat(UM.S,QM.S))},
  draw:(g,c,Z,pr)=>{const D=pvvPainter(g,c,Z,pr),sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;D.wheels(Fr,W,WH,R,hb);const near=(c.x-W3(L/2,e,0)[0])*Fr.l[0]*sv+(c.y-W3(L/2,e,0)[1])*Fr.l[1]*sv>0;D.fixed(G.map(([a,n,F])=>[a,n,()=>D.list(F)]),false);if(!near)QM.draw(g,c,Z,pr);D.list(body);if(near)QM.draw(g,c,Z,pr);D.fixed(G.map(([a,n,F])=>[a,n,()=>D.list(F)]),true);g.imageSmoothingEnabled=true;UM.draw(g,c,Z,pr);g.imageSmoothingEnabled=sm}}}
{const f0=PVVK.ftruck,m=v=>pkmOn()?pkmFTruck(v):f0(v);m.opt=f0&&f0.opt;PVVK.ftruck=m}

// ================= paths that stand up: the iron fence, chain-link, police tape, hedges =================
// Each goes in as panels of a post and what hangs between it and the next, so people sort against the part they stand by. Where a path ends free it is a gate: a stouter post
// and the gate's leaf swung right back along the fence.
const PKMFE={iron:{H:52,per:92},chain:{H:58,per:80},tall:{H:112,per:80}};
// the panels of a path: [from, to, is it the first, is it the last] of each straight stretch cut into parts of about per px
function pkmPanels(P,per){const R=[];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<6)continue;const n=Math.max(1,Math.round(L/per));for(let k=0;k<n;k++)R.push([[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n],i==1&&!k,i==P.length-1&&k==n-1])}return R}
// is a path's end free (no other path of its kind goes on there)
const pkmFree=(o,p)=>!hwEnds(o.p,o,p[0],p[1],6);
// see-through pictures: the iron fence's pickets, chain-link
function pkmIronTx(L,H){L=Math.max(8,Math.round(L));return whTx('pkm|ir|'+L+'|'+H,L,H,(q,W,h)=>{const n=Math.max(1,Math.round(W/9)),C='#1b1e25',U='#4c5360';for(let i=0;i<n;i++){const x=Math.round((i+.5)*W/n*2)/2,lo=i%2?5:0;spR(q,C,x-1.1,5+lo,2.2,h-8-lo);spR(q,U,x-1.1,6+lo,.8,h-10-lo);spR(q,C,x-2.2,3+lo,4.4,2.4);spR(q,C,x-1.3,1.4+lo,2.6,2);spR(q,C,x-.6,lo,1.2,1.6);spR(q,U,x-1.4,3.4+lo,1,1)}})}
function pkmMeshTx(L,H){L=Math.max(8,Math.round(L));return whTx('pkm|ch|'+L+'|'+H,L,H,(q,W,h)=>{q.lineWidth=.9;for(const[c,d]of[['rgba(70,78,90,.5)',.7],['rgba(206,214,224,.78)',0]]){q.strokeStyle=c;q.beginPath();for(let k=-h;k<W+h;k+=9){q.moveTo(k+d,h);q.lineTo(k+h+d,0);q.moveTo(k+d,0);q.lineTo(k+h+d,h)}q.stroke()}})}
// a see-through picture standing between two points, seen from both sides
function pkmSheet(K,s0,s1,t,h0,h1,tx){const o={bare:1};pkmQ(K,[s0,t,h0],[s1,t,h0],[s1,t,h1],[s0,t,h1],[0,1,0],'#fff',tx,o);pkmQ(K,[s1,t,h0],[s0,t,h0],[s0,t,h1],[s1,t,h1],[0,-1,0],'#fff',tx,{bare:1})}
function pkmRun(g,o,per,H,fn){const P=cmPathSm(o),R=pkmPanels(P,per),fr=[pkmFree(o,P[0]),pkmFree(o,P[P.length-1])];for(const[a,b,first,last]of R){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),an=Math.atan2(b[1]-a[1],b[0]-a[0]),K=pvpKit({x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,a:an},0);fn(K,L,first&&fr[0]?1:0,last?(fr[1]?2:1):0,R.length);const M=K.done(H),n=[-Math.sin(an)*4,Math.cos(an)*4];M.over=1;hwQueue(g,M,[[a[0]-n[0],a[1]-n[1]],[b[0]-n[0],b[1]-n[1]],[b[0]+n[0],b[1]+n[1]],[a[0]+n[0],a[1]+n[1]]])}return 1}
// ---- the playground's iron fence ----
function pkmIron(g,o){const{H,per}=PKMFE.iron,C='#2b2f38',D='#1b1e25',T='#4c5360';return pkmRun(g,o,per,H+16,(K,L,g0,g1)=>{const h=L/2,tx=pkmIronTx(L-6,H-2),post=(s,big)=>{const r=big?4.6:3,z=big?H+8:H;K.layer().box(s-r,s+r,-r,r,0,z,T,C).layer().box(s-r-1.2,s+r+1.2,-r-1.2,r+1.2,z,z+2.4,T,D).layer();mnLoft(K,[[z+2.4,1.4,1.4,s],[z+4,3,3,s],[z+6.4,3.2,3.2,s],[z+8.4,1.8,1.8,s],[z+9,.1,.1,s]],8,big?'#c0a050':C,{sp:.3})};
  if(g0)post(-h,1);else post(-h,0);K.layer();K.box(-h+3,h-3,-1.5,1.5,6,8.4,T,D);pkmSheet(K,-h+3,h-3,0,1,H-1,tx);K.box(-h+3,h-3,-1.6,1.6,H-13,H-10.4,T,D);
  // the gate's leaf, back against the fence
  for(const[on,s,d]of[[g0,-h,1],[g1==2,h,-1]])if(on&&L>60){const w=46,a=s+d*5,b=s+d*(5+w),t=6.4,tx2=pkmIronTx(w-4,H-6);K.layer().box(Math.min(a,b),Math.max(a,b),t-1.1,t+1.1,7,9.2,T,D).box(Math.min(a,b),Math.max(a,b),t-1.1,t+1.1,H-14,H-11.8,T,D);for(const e of[a,b])K.rod([e,t,3],[e,t,H-7],2.8,D);pkmSheet(K,Math.min(a,b)+2,Math.max(a,b)-2,t,4,H-2,tx2)}
  if(g1)post(h,g1==2)})}
// ---- chain-link: the tennis court's (tall), the dog park's ----
const pkmTall=o=>{const P=cmPathSm(o),b=[Math.min(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[0])),Math.max(...P.map(p=>p[1]))];return(PVMD&&PVMD.areas||[]).some(a=>a.a=='tennis'&&a.x<b[2]+70&&a.x+a.w>b[0]-70&&a.y<b[3]+70&&a.y+a.h>b[1]-70)};
function pkmChain(g,o){const tall=pkmTall(o),{H,per}=tall?PKMFE.tall:PKMFE.chain,M='#a9b1bc',D='#7b838f',T='#d2d8df';return pkmRun(g,o,per,H+4,(K,L,g0,g1)=>{const h=L/2,post=(s,big)=>{const r=big?2.8:2.1;K.layer().cylAt(s,0,r,0,H+(big?3:0),T,M,7).cylAt(s,0,r+.7,H+(big?3:0),H+(big?5:2),T,D,7)};post(-h,g0);K.layer();K.rod([-h,0,2],[h,0,2],1,D);pkmSheet(K,-h+1,h-1,0,1,H,pkmMeshTx(L-2,H-1));K.rod([-h,0,H-1],[h,0,H-1],2.4,T);if(tall)K.rod([-h,0,H*.5],[h,0,H*.5],1.8,M);
  for(const[on,s,d]of[[g0,-h,1],[g1==2,h,-1]])if(on&&L>58){const w=48,a=s+d*4,b=s+d*(4+w),t=5,Z=tall?84:H-4,C='#c2c9d2';K.layer();for(const e of[a,b])K.rod([e,t,3],[e,t,Z],2.4,C);for(const z of[4,Z])K.rod([a,t,z],[b,t,z],2.4,C);K.rod([a,t,4],[b,t,Z],1.4,M);pkmSheet(K,Math.min(a,b),Math.max(a,b),t,4,Z,pkmMeshTx(w,Z-4))}
  if(g1)post(h,g1==2)})}
// ---- police tape from stake to stake, sagging, its words on both sides ----
function pkmTape(g,o){const C=cmCol(o.c,'#e8c820');return pkmRun(g,o,150,46,(K,L,g0,g1)=>{const h=L/2,tx=whTx('pkm|tape'+C,76,7,(q,W,H)=>{spR(q,C,0,0,W,H);spR(q,'rgba(255,255,255,.35)',0,0,W,1);tpWords(q,'POLICE LINE',W/2-5,1,'#16111c',1.25,1);for(let i=0;i<3;i++){q.fillStyle='#16111c';q.beginPath();q.moveTo(66+i*4,H);q.lineTo(68+i*4,H);q.lineTo(70+i*4,0);q.lineTo(68+i*4,0);q.fill()}}),st=s=>{K.box(s-1.8,s+1.8,-1.8,1.8,0,42,'#d8b070','#a87f44').box(s-2.4,s+2.4,-2.4,2.4,31,38,C,pcSh(C,.76))};st(-h);const n=Math.max(1,Math.round(L/30)),z=k=>-Math.sin(Math.PI*k)*Math.min(7,L*.05),t=k=>Math.sin(Math.PI*k*2)*1.4;
  for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,A=[-h+L*a,t(a),30+z(a)],B=[-h+L*b,t(b),30+z(b)],up=p=>[p[0],p[1],p[2]+7],cut=whTx('pkm|tpc'+C+(i%3)+Math.round(L/n),Math.round(L/n),7,(q,W,H)=>{for(let x=-(i%3)*26;x<W;x+=76)q.drawImage(tx,x,0)});pkmQ(K,A,B,up(B),up(A),[0,1,0],C,cut);pkmQ(K,B,A,up(A),up(B),[0,-1,0],C,cut)}
  K.S.push({A:K.Fr.W3(-h,0,33),B:K.Fr.W3(h,0,33),w:3});if(g1)st(h)})}
// ---- a clipped hedge: leaves on its sides, lighter on top, sprigs that have grown out of the line ----
const PKMHG={H:44,w:26};
function pkmLeaf(w,h,k,sd,top){w=Math.max(4,Math.round(w));h=Math.max(3,Math.round(h));return whTx('pkm|hl|'+[w,h,k,sd,top?1:0].join(),w,h,(q,W,H)=>{const C=['#3c7a38','#4a8f42','#2e612c','#5fa752'].map(c=>pcSh(c,k)),r=(i,j)=>pvHash(i,sd*13+j,907);spR(q,C[0],0,0,W,H);for(let i=0;i<W*H/9;i++){const x=Math.floor(r(i,1)*W),y=Math.floor(r(i,2)*H),a=r(i,3);spR(q,a<.32?C[2]:a<.7?C[1]:C[3],x,y,3,top?2:3);if(a>.94)spR(q,pcSh(C[3],1.22),x,y,1,1)}if(!top){spR(q,'rgba(10,26,10,.34)',0,H-6,W,6);spR(q,'rgba(10,26,10,.18)',0,H-12,W,6);spR(q,'rgba(200,240,170,.18)',0,0,W,2)}})}
function pkmHedgeAt(g,x,y,an,L,sd,H=PKMHG.H,w=PKMHG.w){const K=pvpKit({x,y,a:an},0),h=L/2,b=w/2,G='#3c7a38',{W3}=K.Fr;K.box(-h,h,-b,b,0,H-4,G,'#2e612c',{pt:pkmLeaf(L,H-4,.96,sd),nt:pkmLeaf(L,H-4,.74,sd+1),end:pkmLeaf(w,H-4,.84,sd+2)});K.layer().box(-h+1.4,h-1.4,-b+1.6,b-1.6,H-4,H,G,'#3f8038',{top:pkmLeaf(w-3,L-3,1.12,sd+3,1),pt:pkmLeaf(L-3,4,1.05,sd+4,1),nt:pkmLeaf(L-3,4,.8,sd+5,1),end:pkmLeaf(w-3,4,.92,sd+6,1)}).layer();
 for(let i=0;i<L/11;i++){const e=pvHash(i,sd,911),s=-h+4+e*(L-8),t=(i%2?-b+2:b-2)*.94,z=H-1+pvHash(i,sd,912)*3,r=2.2+pvHash(i,sd,913)*2.2;K.F.push({P:Array.from({length:6},(_,j)=>W3(s+Math.cos(j*1.047)*r,t+Math.sin(j*1.047)*r*.9,z)),n:[0,0,1],nl:1,col:['#5fa752','#4a8f42','#74bb62'][i%3]})}
 const n=[-Math.sin(an)*b,Math.cos(an)*b],u=[Math.cos(an)*h,Math.sin(an)*h];return hwQueue(g,K.done(H+2),[[x-u[0]-n[0],y-u[1]-n[1]],[x+u[0]-n[0],y+u[1]-n[1]],[x+u[0]+n[0],y+u[1]+n[1]],[x-u[0]+n[0],y-u[1]+n[1]]])}
function pkmHedge(g,o){pkmPanels(cmPathSm(o),150).forEach(([a,b],i)=>pkmHedgeAt(g,(a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[1]-a[1],b[0]-a[0]),Math.hypot(b[0]-a[0],b[1]-a[1]),i*7+3,PKMHG.H,o.w||PKMHG.w));return 1}
const PKMPATH={iron:pkmIron,chain:pkmChain,tape:pkmTape,hedge:pkmHedge};
{const add=twFenceAdd;twFenceAdd=function(g,o){if(o&&PKMPATH[o.p]&&PVPQ&&pkmOn()&&hwCan()){try{if(PKMPATH[o.p](g,o))return 1}catch(e){pkmErr.push(o.p+': '+e.message)}}return add(g,o)}}

// ================= below the ground: the ponds, the skate bowl; and up on the stairs =================
// What lies lower than the ground is drawn every frame, under the people (HS.CX.A, with the map's effects), because it shifts against its rim as the camera moves. The flat
// pond and bowl stay in the ground picture beneath (the menu's view has no effects). Everything level, the lawns and the decks, is the ground picture itself.
const PKMPN={lip:4,a:10,b:24,ha:-7,hw:-15,st:27},PKMBL={D:34,R:46,n:44,u:[0,.1,.24,.4,.58,.78,1]},PKMSS={x:45,t:[42,-8,-25,-60],h:30};
// where people see from now, and the projection (as pvFrame's)
function pkmEye(){const V=typeof HS!='undefined'&&HS&&HS.PV||{},Z=V.z||PVZ,c={x:cam.x+W/2,y:cam.y+H/2+(V.z?0:PVK)};c.pr=(x,y,h)=>{const s=1/(1-h/Z);return[c.x+(x-c.x)*s,c.y+(y-c.y)*s]};return c}
const pkmTrace=(g,Q)=>{Q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()};
// a closed outline as points about st apart, clockwise as seen; the same outline d further in
function pkmLoop(P,st){const L=P.slice();while(L.length>3&&Math.hypot(L[0][0]-L[L.length-1][0],L[0][1]-L[L.length-1][1])<2)L.pop();let A=0,len=0;const N=L.length,sg=[];for(let i=0;i<N;i++){const a=L[i],b=L[(i+1)%N],l=Math.hypot(b[0]-a[0],b[1]-a[1]);A+=a[0]*b[1]-b[0]*a[1];sg.push(l);len+=l}
 const n=Math.max(12,Math.round(len/st)),R=[];let i=0,at=0;for(let k=0;k<n;k++){const d=k*len/n;while(i<N-1&&at+sg[i]<d){at+=sg[i];i++}const a=L[i],b=L[(i+1)%N],u=sg[i]?Math.min(1,(d-at)/sg[i]):0;R.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u])}return A>0?R:R.reverse()}
const pkmIn=(R,i)=>{const n=R.length,a=R[(i+n-1)%n],b=R[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]};
const pkmInset=(R,d)=>R.map((p,i)=>{const n=pkmIn(R,i);return[p[0]+n[0]*d,p[1]+n[1]*d]});
const pkmInside=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
// ---- a pond: how it lies, worked out once: its rim, the foot of its bank, the water's edge; the decks over it; lily pads, tufts and stones on the bank, glints ----
function pkmPond(o,d){const G=PKMPN,R=pkmLoop(cmPathSm(o),G.st),r=(i,k)=>pvHash(Math.round(R[0][0])+i,Math.round(R[0][1])+k,1777),B=cmPolyBB(R),D={o,R,lip:pkmInset(R,-G.lip),mid:pkmInset(R,G.a),wat:pkmInset(R,G.b),bb:[B.x0-10,B.y0-10,B.x1+10,B.y1+10],pads:[],bits:[],gl:[],col:[]};
 D.decks=(d.areas||[]).filter(a=>a.a=='dock'&&a.x<D.bb[2]&&a.x+a.w>D.bb[0]&&a.y<D.bb[3]&&a.y+a.h>D.bb[1]).map(a=>({x0:a.x,y0:a.y,x1:a.x+a.w,y1:a.y+a.h,c:cmCol(a.c,'#8a5f36')}));
 const deck=(x,y,m)=>D.decks.some(q=>x>q.x0-m&&x<q.x1+m&&y>q.y0-m&&y<q.y1+m),inner=pkmInset(R,G.b+13);
 // how light each stretch of the bank is: by which way it slopes
 R.forEach((p,i)=>{const n=pkmIn(R,i),k=[.42,.5].map(s=>pkmLt([n[0]*s,n[1]*s,Math.sqrt(1-s*s)]));D.col.push([pcSh('#917d4b',k[0]),pcSh('#c4ad78',k[1])])});
 if(po(o,'lily',1)){const W_=B.x1-B.x0,H_=B.y1-B.y0,n=Math.round(W_*H_/9500);for(let i=0,t=0;i<n&&t<400;t++){const x=B.x0+r(t,1)*W_,y=B.y0+r(t,2)*H_;if(!pkmInside(inner,x,y)||deck(x,y,16))continue;
   // (in loose groups, nearer the bank than the middle)
   const mid=Math.hypot((x-(B.x0+B.x1)/2)/W_,(y-(B.y0+B.y1)/2)/H_);if(mid<.24&&r(t,3)<.8)continue;for(let k=0;k<1+Math.floor(r(t,4)*4);k++){const a=r(t+k*7,5)*6.283,q=k?9+r(t+k,6)*8:0,X_=x+Math.cos(a)*q,Y_=y+Math.sin(a)*q;if(pkmInside(inner,X_,Y_)&&!deck(X_,Y_,12)&&!D.pads.some(p=>Math.hypot(p.x-X_,p.y-Y_)<10))D.pads.push({x:X_,y:Y_,k:Math.floor(r(t+k,7)*6),p:r(t+k,8)*6.283})}i++}}
 for(let i=0;i<R.length*3;i++){const k=Math.floor(r(i,9)*R.length),u=r(i,10),a=D.lip[k],b=D.mid[k],e=D.wat[k],q=u<.42?[a,b,u/.42,0,G.ha]:[b,e,(u-.42)/.58,G.ha,G.hw];D.bits.push([q[0][0]+(q[1][0]-q[0][0])*q[2],q[0][1]+(q[1][1]-q[0][1])*q[2],q[3]+(q[4]-q[3])*q[2],u<.46?(i%2?'#6f8f42':'#5d7d38'):['#a5926a','#d8c594','#8f8b80','#b9a068'][i%4],2+(i%3)])}
 for(let i=0,t=0;i<Math.round((B.x1-B.x0)/16)&&t<300;t++){const x=B.x0+r(t,11)*(B.x1-B.x0),y=B.y0+r(t,12)*(B.y1-B.y0);if(pkmInside(inner,x,y)){D.gl.push([x,y,r(t,13)*9,4+Math.floor(r(t,14)*7)]);i++}}return D}
// a lily pad seen from above: a notched leaf, some with a flower
const pkmPad=k=>whTx('pkm|pad'+k,17,17,(q,w,h)=>{const r=[5.6,7,6.2,7.4,5,6.6][k],a=k*1.1;for(const[c,R]of[['#1d4a26',r+.9],['#3f8f46',r],['#57a958',r*.62]]){q.fillStyle=c;q.beginPath();q.moveTo(8.5,8.5);q.arc(8.5,8.5,R,a+.28,a+6);q.fill()}q.strokeStyle='rgba(200,236,170,.4)';q.lineWidth=.7;for(let i=1;i<6;i++){const b=a+i*1.05;q.beginPath();q.moveTo(8.5,8.5);q.lineTo(8.5+Math.cos(b)*r*.85,8.5+Math.sin(b)*r*.85);q.stroke()}
 if(k==1||k==4){for(let i=0;i<6;i++){const b=i*1.047;q.fillStyle=k==1?'#f6b8d2':'#fbf6ea';q.beginPath();q.ellipse(8.5+Math.cos(b)*2.3,8.5+Math.sin(b)*2.3,1.9,1.1,b,0,7);q.fill()}spR(q,'#f4c838',7.7,7.7,1.7,1.7)}});
function pkmPondDraw(D,t){const G=PKMPN,c=pkmEye(),pr=c.pr,g=X,x0=cam.x-30,y0=cam.y-30,x1=cam.x+W+30,y1=cam.y+H+30,n=D.R.length,hw=G.hw,at=(P,h)=>P.map(p=>pr(p[0],p[1],h)),L=D.lip,M=at(D.mid,G.ha),E=at(D.wat,hw),bb=D.bb,on=(p,m)=>p[0]>x0-m&&p[0]<x1+m&&p[1]>y0-m&&p[1]<y1+m;
 g.save();try{g.beginPath();pkmTrace(g,L);g.clip();for(const q of D.decks){g.beginPath();g.rect(bb[0]-40,bb[1]-40,bb[2]-bb[0]+80,bb[3]-bb[1]+80);g.rect(q.x0,q.y0,q.x1-q.x0,q.y1-q.y0);g.clip('evenodd')}
  // the water: deeper, darker to the middle
  g.beginPath();pkmTrace(g,E);g.fillStyle='#245e8c';g.fill();g.save();try{g.clip();g.lineJoin='round';for(const[w,col]of[[96,'#29689a'],[50,'#2f78aa'],[20,'#3c88b6'],[7,'#5aa2c4']]){g.beginPath();pkmTrace(g,E);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
   // glints, the decks' shadows on the water
   g.fillStyle='#cfe8f6';for(const q of D.gl){const p=(t*.32+q[2])%3;if(p>1)continue;const e=pr(q[0],q[1],hw);if(!on(e,0))continue;g.globalAlpha=Math.sin(p*Math.PI)*.75;g.fillRect(Math.round(e[0]),Math.round(e[1]),q[3],1)}g.globalAlpha=1;
   g.fillStyle='rgba(8,20,40,.3)';for(const q of D.decks){const s=-hw,P=[[q.x0,q.y0],[q.x1,q.y0],[q.x1,q.y1],[q.x0,q.y1]].map(p=>pr(p[0]+PVSK[0]*s,p[1]+PVSK[1]*s,hw));g.beginPath();pkmTrace(g,P);g.fill()}
   for(const q of D.pads){const e=pr(q.x,q.y,hw);if(on(e,9))g.drawImage(pkmPad(q.k),Math.round(e[0]-8.5),Math.round(e[1]-8.5+Math.sin(t*1.1+q.p)*.6))}}finally{g.restore()}
  // the bank: earth under the grass, sand down to the water
  for(let i=0;i<n;i++){const j=(i+1)%n,a=L[i],b=L[j];if(!on(a,60)&&!on(b,60))continue;for(const[A,Q,k]of[[L,M,0],[M,E,1]]){g.beginPath();g.moveTo(A[i][0],A[i][1]);g.lineTo(A[j][0],A[j][1]);g.lineTo(Q[j][0],Q[j][1]);g.lineTo(Q[i][0],Q[i][1]);g.closePath();g.fillStyle=g.strokeStyle=D.col[i][k];g.lineWidth=1;g.fill();g.stroke()}}
  g.beginPath();pkmTrace(g,E);g.strokeStyle='rgba(96,74,44,.55)';g.lineWidth=4;g.stroke();g.strokeStyle='rgba(214,236,244,.6)';g.lineWidth=1.2;g.stroke();
  for(const q of D.bits){const e=pr(q[0],q[1],q[2]);if(!on(e,4))continue;g.fillStyle=q[3];g.fillRect(Math.round(e[0]),Math.round(e[1]),q[4],q[4]>2?1:2)}
  g.beginPath();pkmTrace(g,L);g.strokeStyle='rgba(40,60,24,.65)';g.lineWidth=3;g.stroke();
  for(const q of D.decks)pkmDeckSide(g,c,q,D.decks)}finally{g.restore()}}
// what shows of a deck's side: its edge boards, the piles under them down into the water
function pkmDeckSide(g,c,q,all){const pr=c.pr,hw=PKMPN.hw,S=[];if(c.y>q.y1)S.push([[q.x0,q.y1],[q.x1,q.y1],0,1]);if(c.y<q.y0)S.push([[q.x1,q.y0],[q.x0,q.y0],0,-1]);if(c.x<q.x0)S.push([[q.x0,q.y0],[q.x0,q.y1],-1,0]);if(c.x>q.x1)S.push([[q.x1,q.y1],[q.x1,q.y0],1,0]);
 for(const[a,b,nx,ny]of S){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],in_=s=>all.some(k=>k!==q&&a[0]+u[0]*s+nx*3>k.x0&&a[0]+u[0]*s+nx*3<k.x1&&a[1]+u[1]*s+ny*3>k.y0&&a[1]+u[1]*s+ny*3<k.y1),at=(s,h)=>pr(a[0]+u[0]*s,a[1]+u[1]*s,h),box=(s0,s1,h0,h1,col)=>{g.fillStyle=col;g.beginPath();pkmTrace(g,[at(s0,h1),at(s1,h1),at(s1,h0),at(s0,h0)]);g.fill()},lt=pkmLt([nx,ny,0]);
  for(let s=0;s<l;s+=24){const e=Math.min(l,s+24);if(in_((s+e)/2))continue;box(s,e,hw,-7,'#16262e');box(s,e,-8,0,pcSh(q.c,.62*lt+.1));box(s,e,-1.4,0,pcSh(q.c,.98*lt+.1));box(s+.2,s+1.2,-8,0,'rgba(20,12,8,.5)')}
  for(let s=10;s<l;s+=58)if(!in_(s)){box(s-3.4,s+3.4,hw,-.4,pcSh(q.c,.5));box(s-3.4,s-1.6,hw,-.4,pcSh(q.c,.74))}}}
// ---- ducks: a small model of one, pictured from sixteen sides, swimming in file round their spot, a ripple about each ----
const PKMDK=[['#2f7a4a','#b9b4a8','#6e4a30','#2a2620'],['#8a6a44','#a5835a','#7a5a38','#5e452c'],['#fbf8ee','#f4f0e4','#e8e2d2','#d8d2c0']];
function pkmDuckPic(k,i){return whTx('pkm|dk'+k+'|'+i,46,44,(q,w,h)=>{const[hd,bd,ch,tl]=PKMDK[k],K=pvpKit({x:0,y:0,a:i/16*6.28319},0);mnLoft(K,[[0,9,4.8,-1],[2.4,12,6.2],[6,11.4,6,-.8],[8.6,7.6,4.2,-2.4],[9.8,2.6,1.8,-4]],12,bd,{sp:.2});K.layer();mnLoft(K,[[1.6,3.6,4.6,7.4],[5,4.2,4.6,7.8],[8,2.6,3,7.8]],9,ch,{sp:.16});K.box(-15,-9,-2.2,2.2,6,8.4,tl,pcSh(tl,.8)).layer();for(const d of[-1,1])mnLoft(K,[[4,6.4,1.6,-2.4,d*4.8],[7.4,6,1.4,-3,d*4.2],[8.6,3,.8,-4,d*3.6]],8,pcSh(bd,.84),{sp:.14});K.layer();
  mnLoft(K,[[6.4,3,2.8,8.4],[9.6,2.8,2.6,9.6],[12,3.7,3.4,10.4],[15,3.8,3.5,10.8],[17.4,2.4,2.3,10.8],[18.2,.3,.3,10.8]],10,hd,{sp:.2});if(!k){const p=K.Fr.W3(8.8,0,0),R_=pvpKit({x:p[0],y:p[1],a:0},0);R_.ring(2,3.4,8,9.2,'#fbf8ee','#d8d4c8',0,6.28319,10);K.F.push(...R_.F)}K.layer().box(13.6,18,-1.5,1.5,12.2,13.6,'#f0b030','#c8861c');for(const d of[-1,1])K.box(12.2,13.4,d>0?3:-3.6,d>0?3.6:-3,14,15.2,'#16111c','#16111c');
  const M=K.done(19),c={x:0,y:420};q.translate(23,28);M.draw(q,c,1000,(x,y,z)=>{const s=1/(1-z/1000);return[c.x+(x-c.x)*s,c.y+(y-c.y)*s]})})}
function pkmDucks(o,t,hw){const c=pkmEye(),r=fxR(o,60),dr=pvHash(Math.round(o.x),Math.round(o.y),5)<.5?-1:1;for(let i=0;i<3;i++){const a=dr*(t*.075+cmR(o,0,68)*6.283-i*(30/(r*.8))),wb=Math.sin(t*.7+i*2)*2,X_=o.x+Math.cos(a)*(r*.95+wb),Y_=o.y+Math.sin(a)*(r*.62+wb);if(!fxOn(X_,Y_,40))continue;const hd=Math.atan2(Math.cos(a)*.62*dr,-Math.sin(a)*.95*dr),p=c.pr(X_,Y_,hw),k=(Math.floor(cmR(o,1,70)*3)+(i?1:0))%3;
  X.strokeStyle='rgba(220,240,250,.42)';X.lineWidth=1;for(const u of[0,.5]){const e=(t*.55+i*.3+u)%1;X.globalAlpha=1-e;X.beginPath();X.arc(p[0]-Math.cos(hd)*4,p[1]-Math.sin(hd)*4,9+e*11,0,7);X.stroke()}X.globalAlpha=.5;X.beginPath();for(const d of[-.42,.42]){X.moveTo(p[0]-Math.cos(hd)*6,p[1]-Math.sin(hd)*6);X.lineTo(p[0]-Math.cos(hd+d)*26,p[1]-Math.sin(hd+d)*26)}X.stroke();X.globalAlpha=1;
  X.drawImage(pkmDuckPic(k,((Math.round(hd/6.28319*16)%16)+16)%16),Math.round(p[0]-23),Math.round(p[1]-28+Math.sin(t*2.2+i)*.8))}}
// ---- pigeons: the flock that goes up when someone comes near (kit-downtown.js: when, and where to), its birds pictured from a small model from sixteen sides; m 0 standing,
// 1 pecking, 2 and 3 on the wing ----
function pkmPigeonPic(i,m){return whTx('pkm|pg'+i+'|'+m,34,30,(q,w,h)=>{const K=pvpKit({x:0,y:0,a:i/16*6.28319},0),{W3}=K.Fr,pk=m==1,fl=m>1,z=fl?2:0,G=['#8f97a6','#a3aab8','#7c8494'][i%3];for(const d of[-1,1])if(!fl)K.rod([.4,d*1.1,0],[.4,d*1.1,2.6],.9,'#c8604a');mnLoft(K,[[1.8+z,2.6,1.7,.2],[3.4+z,5.6,3],[5.8+z,5.4,2.9,-.4],[7.4+z,2.6,1.6,-1.4]],10,G,{sp:.22});K.box(-10,-4.4,-1.7,1.7,4+z,5.2+z,'#5b6272','#474d5b').layer();
  const hx=pk?6.4:4.8,hz=pk?1.4:6.4+z;mnLoft(K,[[hz-1,1.8,1.7,hx-1.4],[hz+1.4,1.9,1.8,hx],[hz+3.4,1.7,1.6,hx+.3],[hz+4.6,.3,.3,hx+.3]],8,'#4d7a70',{sp:.24});K.box(hx+1.6,hx+3.8,-.5,.5,hz+1.4,hz+2.3,'#e8c8a0','#b8926a');
  if(fl)for(const d of[-1,1]){const t=m==2?14:1;K.F.push({P:[W3(-3.4,d*2.4,7.4),W3(3,d*2.4,7.4),W3(2,d*12,t),W3(-3,d*13,t),W3(-5,d*9,t*.7+2)],n:[0,0,1],nl:1,col:m==2?'#c2c8d4':'#aab1c0'});K.F.push({P:[W3(-3,d*13,t),W3(-5,d*9,t*.7+2),W3(-1.4,d*8,t*.7+2.4),W3(.6,d*12.4,t)],n:[0,0,1],nl:1,col:'#5b6272'})}else for(const d of[-1,1])K.box(-6,2,d>0?2.4:-3,d>0?3:-2.4,4,6.6,'#6d7484','#5b6272');
  const M=K.done(14),c={x:0,y:420};q.translate(17,20);M.draw(q,c,1000,(x,y,z_)=>{const s=1/(1-z_/1000);return[c.x+(x-c.x)*s,c.y+(y-c.y)*s]})})}
const pkmBird=(x,y,hd,m)=>X.drawImage(pkmPigeonPic(((Math.round(hd/6.28319*16)%16)+16)%16,m),Math.round(x-17),Math.round(y-20));
const pkmFlock=(o,f)=>{const s=cl(+o.sc||1,.25,4),r=46*s;for(let i=0;i<DTPN;i++){const a=cmR(o,i,86)*6.283,d=(.25+.75*cmR(o,i,87))*r;f(i,o.x+Math.cos(a)*d*1.2,o.y+Math.sin(a)*d*.8,s)}};
const PKMPG={sit(o,t){if(dtSt(o).m!='sit')return;pkmFlock(o,(i,x,y)=>{const u=t*.14+cmR(o,i,92)*9,k=Math.floor(u),f=u-k,w=cl((f-.72)/.28,0,1),hd=j=>pvHash(Math.round(o.x)+i,Math.round(o.y)+j,93)*6.283,h=hd(k)+(w>0?(hd(k+1)-hd(k))*w:0),px=x+Math.sin(u*1.7+i)*7,py=y+Math.cos(u*1.3+i*2)*5,pk=Math.sin(t*(3+cmR(o,i,88)*2)+i*3)>.45?1:0;X.fillStyle='rgba(22,12,28,.26)';X.beginPath();X.ellipse(px+4,py-.6,6.4,2.4,0,0,7);X.fill();pkmBird(px,py,h,pk)})},
 fly(o,t,top0){const S=dtSt(o),was=S.m;const b=dtBird;dtBird=()=>{};try{top0(o,t)}finally{dtBird=b}if(S.m!='fly')return;const u=t-S.t;if(u<0||u>2.2)return;const s0=cl(+o.sc||1,.25,4);X.globalAlpha=Math.min(1,Math.max(0,(2.2-u)*1.6));pkmFlock(o,(i,x0,y0)=>{const sp=(120+cmR(o,i,89)*90)*s0,sw=(cmR(o,i,90)-.5)*1.6,dx=S.ax*Math.cos(sw)-S.ay*Math.sin(sw),dy=S.ax*Math.sin(sw)+S.ay*Math.cos(sw),x=x0+dx*sp*u+Math.sin(u*6+i)*8*u,y=y0+dy*sp*u*.8,h=16+u*u*44+u*30,c=pkmEye(),p=c.pr(x,y,Math.min(h,320));X.fillStyle='rgba(22,12,28,'+(.2*Math.max(0,1-u/1.4)).toFixed(3)+')';X.beginPath();X.ellipse(x+h*.95,y-h*.12,6,2.2,0,0,7);X.fill();pkmBird(p[0],p[1],Math.atan2(dy,dx),(t*9+i*.29)%1<.5?2:3)});X.globalAlpha=1}};
// ---- water thrown up: n streams from (x, y, h0), h high, falling r away, rings where they land ----
function pkmJets(x,y,h0,h,r,n,t,sp,a0){const c=pkmEye(),g=X,at=(a,p)=>c.pr(x+Math.cos(a)*r*p,y+Math.sin(a)*r*p,h0+h*4*p*(1-p));if(!fxOn(x,y,h+r+30))return;g.save();g.lineCap='round';
 for(let i=0;i<n;i++){const a=a0+i/n*6.28319,e=(t*.8+i*.37)%1,p1=c.pr(x+Math.cos(a)*r,y+Math.sin(a)*r,h0);g.strokeStyle='rgba(228,244,252,'+(.6*(1-e)).toFixed(2)+')';g.lineWidth=1;g.beginPath();g.arc(p1[0],p1[1],1.5+e*6,0,7);g.stroke();for(const[w,col]of[[3,'rgba(150,206,238,.32)'],[1.2,'rgba(220,242,255,.7)']]){g.strokeStyle=col;g.lineWidth=w;g.beginPath();for(let k=0;k<=9;k++){const q=at(a,k/9);k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.stroke()}g.fillStyle='#f2fbff';for(let k=0;k<4;k++){const q=at(a,(t*sp+k/4+i*.13)%1);g.fillRect(Math.round(q[0])-1,Math.round(q[1])-1,2,2)}}g.restore()}
// ---- the skate bowl: poured concrete going down in a curve to a flat floor, steel coping and a band of tile round its lip ----
const pkmBwZ=d=>d<=0?0:d>=PKMBL.R?-PKMBL.D:-PKMBL.D*(1-(1-d/PKMBL.R)**2);
function pkmBowl(o){const L=arSkL(o),kd=String(ao(o,'sh','kidney'))=='kidney',px=o.x+o.w*(kd?.56:.5),py=o.y+o.h*(kd?.48:.5),n=PKMBL.n,ring=d=>{const R=[];for(let i=0;i<n;i++){const a=i/n*6.28319,ca=Math.cos(a),sa=Math.sin(a);let lo=0,hi=Math.max(o.w,o.h);for(let j=0;j<16;j++){const m=(lo+hi)/2;if(arSkD(L,px+ca*m,py+sa*m)>d)lo=m;else hi=m}R.push([px+ca*lo,py+sa*lo])}return R},B={o,L,P:PKMBL.u.map(u=>ring(u*PKMBL.R)),h:PKMBL.u.map(u=>pkmBwZ(u*PKMBL.R)),x0:o.x-10,y0:o.y-10,w:Math.ceil(o.w+20),d:Math.ceil(o.h+20)},R=B.P[0];
 // the outline people in it are cut by: all that is north of its near lip
 let W_=0,E_=0;R.forEach((p,i)=>{if(p[0]<R[W_][0])W_=i;if(p[0]>R[E_][0])E_=i});const C_=[];for(let i=E_;;i=(i+1)%n){C_.push(R[i]);if(i==W_)break}B.clip=[[R[E_][0]+90,o.y-400],[R[E_][0]+90,R[E_][1]],...C_,[R[W_][0]-90,R[W_][1]],[R[W_][0]-90,o.y-400]];return B}
function pkmBowlPaint(g,B,pr){const n=PKMBL.n,o=B.o,Q=B.P.map((R,k)=>R.map(p=>pr(p[0],p[1],B.h[k]))),m=B.P.length-1,r=(i,k)=>pvHash(Math.round(o.x)+i,Math.round(o.y)+k,1913);g.save();try{g.beginPath();pkmTrace(g,B.P[0]);g.fillStyle='#8c887c';g.fill();g.clip();
  g.beginPath();pkmTrace(g,Q[m]);g.fillStyle='#a9a498';g.fill();for(let k=m-1;k>=0;k--)for(let i=0;i<n;i++){const j=(i+1)%n,a=B.P[k][i],b=B.P[k+1][i],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,z=B.h[k]-B.h[k+1],s=Math.hypot(l,z),N=[dx/l*z/s,dy/l*z/s,l/s],lt=pkmLt(N);g.beginPath();pkmTrace(g,[Q[k][i],Q[k][j],Q[k+1][j],Q[k+1][i]]);g.fillStyle=g.strokeStyle=pcSh(k?['','#bfbaad','#bab5a8','#b5b0a3','#b0ab9e','#aca79a'][k]:i%2?'#3f88b8':'#4d98c6',lt);g.lineWidth=.8;g.fill();g.stroke()}
  // the lip's shadow on the side the sun comes from
  g.save();g.beginPath();g.rect(o.x-60,o.y-60,o.w+120,o.h+120);pkmTrace(g,B.P[0].map(p=>pr(p[0]+PVSK[0]*22,p[1]+PVSK[1]*22+6,-20)));g.fillStyle='rgba(30,26,40,.2)';g.fill('evenodd');g.restore();
  // specks, wheel marks round the walls, tags, the drain
  for(let i=0;i<150;i++){const e=B.L[i%B.L.length],a=r(i,1)*6.283,u=Math.sqrt(r(i,2))*.96,x=e.x+Math.cos(a)*e.rx*u,y=e.y+Math.sin(a)*e.ry*u,p=pr(x,y,pkmBwZ(arSkD(B.L,x,y)));g.fillStyle=i%2?'rgba(60,54,44,.16)':'rgba(255,253,244,.2)';g.fillRect(p[0],p[1],1+i%3,1)}
  const arc=(k,a0,a1,col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();const k0=Math.floor(k),k1=Math.min(m,k0+1),f=k-k0;for(let i=0;i<=8;i++){const v=(a0+(a1-a0)*i/8+n)%n,i0=Math.floor(v)%n,i1=(i0+1)%n,h=v-Math.floor(v),at=j=>[B.P[j][i0][0]+(B.P[j][i1][0]-B.P[j][i0][0])*h,B.P[j][i0][1]+(B.P[j][i1][1]-B.P[j][i0][1])*h],A=at(k0),C_=at(k1),q=pr(A[0]+(C_[0]-A[0])*f,A[1]+(C_[1]-A[1])*f,B.h[k0]+(B.h[k1]-B.h[k0])*f);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.stroke()};
  for(let i=0;i<18;i++){const a=r(i,3)*n;arc(1.4+r(i,4)*4.4,a,a+3+r(i,5)*6,'rgba(48,44,40,'+(.12+r(i,6)*.16).toFixed(2)+')',1+r(i,7)*1.4)}
  for(let i=0;i<4;i++){const e=B.L[i%B.L.length],x=e.x+(r(i,8)-.5)*e.rx*.9-14,y=e.y-e.ry*(.62-.5*(i>1?1:0))+r(i,9)*14,d=arSkD(B.L,x+13,y);if(d<14)continue;const p=pr(x,y,pkmBwZ(d));pkmTag(g,p[0],p[1],PKMTG[i],i+3)}
  {const e=B.L[0],p=pr(e.x,e.y+8,-PKMBL.D);kpCirc(g,'#16111c',p[0],p[1],7);kpCirc(g,'#6a6e78',p[0],p[1],6);g.fillStyle='#16111c';for(let k=-4;k<=4;k+=2)g.fillRect(p[0]+k,p[1]-4,1,8)}
  // under the coping it is dark
  g.beginPath();pkmTrace(g,B.P[0].map(p=>pr(p[0],p[1],-2)));g.strokeStyle='rgba(20,16,26,.42)';g.lineWidth=3;g.stroke()}finally{g.restore()}
 g.lineJoin='round';for(const[w,c,h]of[[6,'#4c5058',0],[4.2,'#8a9099',.6],[1.8,'#e9edf2',1.4]]){g.beginPath();pkmTrace(g,B.P[0].map(p=>pr(p[0],p[1],h)));g.strokeStyle=c;g.lineWidth=w;g.stroke()}}
function pkmBowlDraw(B){const c=pkmEye(),S=B.pic||(B.pic=[]),v=Math.max(0,typeof PL!='undefined'&&P?PL.indexOf(P):0);let q=S[v];if(!q||Math.max(Math.abs(c.x-q.cx),Math.abs(c.y-q.cy))>9){if(!q){q=S[v]=pvMemReg({cv:document.createElement('canvas')},()=>{S[v]=null});q.cv.width=B.w;q.cv.height=B.d}const g=q.cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,B.w,B.d);g.setTransform(1,0,0,1,-B.x0,-B.y0);pkmBowlPaint(g,B,c.pr);q.cx=c.x;q.cy=c.y}q.u=performance.now();X.drawImage(q.cv,Math.round(B.x0),Math.round(B.y0))}
// ---- all of it, with the map's effects ----
// (drawn on a real canvas only: the tests' fake browser would spend more time on ripples than on the game; PKMRL.on draws it there too, for the suite's own check)
const PKMRL={on:0},pkmReal=()=>PKMRL.on||typeof X.canvas=='object',pkmLive=f=>(o,t)=>{if(pkmReal())f(o,t)};
{const f0=cmFxData;cmFxData=function(d){const R=f0(d);if(!pkmOn(d)||!hwCan())return R;const O=R||{A:[],T:[],E:[],O:[]},A=[],pk={B:[],T:[],D:[],U:[]},hw=PKMPN.hw;
 try{for(const o of d.paths||[])if(o.p=='pond'){const D=pkmPond(o,d),b=D.bb;pk.D.push(D);pk.U.push({x:b[0],y:b[1],w:b[2]-b[0],h:b[3]-b[1],draw:t=>pkmPondDraw(D,t)})}
  const wet=(x,y)=>pk.D.some(D=>pkmInside(D.R,x,y));
  // what the map's effects do on the water, at the water's height: ducks, the pond's fountain; its glints are the pond's own
  O.A=O.A.filter(it=>{const o=it.o;if(it.a||!o.fx||!wet(o.x,o.y))return 1;if(o.fx=='ducks')A.push({o:{x:o.x,y:o.y},r:it.r+30,f:{anim:(_,t)=>pkmDucks(o,t,hw)}});else if(o.fx=='fountain')A.push({o:{x:o.x,y:o.y},r:130,f:{anim:(_,t)=>{const c=pkmEye(),p=c.pr(o.x,o.y,hw);X.fillStyle='#3a4450';X.beginPath();X.arc(p[0],p[1],7,0,7);X.fill();X.fillStyle='#8a94a0';X.beginPath();X.arc(p[0],p[1]-1,4,0,7);X.fill();pkmJets(o.x,o.y,hw,66,34,9,t,.9,.2);pkmJets(o.x,o.y,hw,88,15,6,t,1.1,.5)}}});else if(o.fx!='water')return 1;return 0});
  // the pigeons: the same flock and the same flight, other birds
  {const F=cmFx('pigeons'),f={anim:pkmLive(PKMPG.sit),top:(o,t)=>PKMPG.fly(o,t,F.top)};for(const it of O.A.concat(O.T))if(it.o.fx=='pigeons')it.f=f}
  for(const a of d.areas||[])if(a.a=='skbowl'){const B=pkmBowl(a);pk.B.push(B);pk.U.push({x:a.x,y:a.y,w:a.w,h:a.h,draw:()=>pkmBowlDraw(B)})}
  // the splash pad's jets
  O.A=O.A.filter(it=>{const o=it.o;if(!it.a||o.a!='splash')return 1;const J=arJets(o);A.push({o:{x:o.x,y:o.y,w:o.w,h:o.h},a:1,r:0,f:{anim:(_,t)=>J.forEach(([x,y],i)=>{const k=.5+.5*Math.sin(t*1.3+i*.9);if(k>.12)pkmJets(x,y,0,16+30*k,9+7*k,i>9?4:2,t,1.2,i>9?.4:Math.atan2(o.y+o.h/2-y,o.x+o.w/2-x))})}});return 0});
  for(const o of d.obj||[])if(o.k=='skstairs'&&!o.fx&&!o.dc)pk.T.push({x:o.x,y:o.y,a:(o.r||0)*Math.PI/180})}catch(e){pkmErr.push('fx: '+e.message)}
 for(const it of A)it.f={anim:pkmLive(it.f.anim)};O.A=A.concat(O.A);O.pkm=pk;return O}}
// how high or low the ground is under someone at (x, y), and what cuts them off when they stand down in it
function pkmLift(x,y){const G=typeof HS!='undefined'&&HS&&HS.CX&&HS.CX.pkm;if(!G)return null;const fy=y+(HS.FT?CMFTY:0);for(const B of G.B){const o=B.o;if(x<o.x||x>o.x+o.w||fy<o.y||fy>o.y+o.h)continue;const d=arSkD(B.L,x,fy);if(d>0)return{z:pkmBwZ(d),clip:B.clip}}
 for(const q of G.T){const dx=x-q.x,dy=fy-q.y,s=dx*Math.cos(q.a)+dy*Math.sin(q.a),t=-dx*Math.sin(q.a)+dy*Math.cos(q.a),{x:m,t:[a,b,c,e],h}=PKMSS;if(Math.abs(s)>m+2||t>a||t<e)continue;return{z:t>b?h*(a-t)/(a-b):t>c?h:h*(t-e)/(c-e)}}return null}
function pkmUp(x,y,fn){const q=pkmLift(x,y);if(!q||!q.z)return fn();const f=HS.FT?CMFTY:0,p=pkmEye().pr(x,y+f,q.z);X.save();try{if(q.clip&&X.clip){X.beginPath();pkmTrace(X,q.clip);X.clip()}X.translate(p[0]-x,p[1]-y-f);fn()}finally{X.restore()}}
{const z0=zDr;zDr=function(z){return z._rd?z0(z):pkmUp(z.x,z.y,()=>z0(z))}}   // (_rd: crawling out of the ground, drawn from inside its own drawing)
if(typeof drawP=='function'){const d0=drawP;drawP=function(){return P?pkmUp(P.x,P.y,()=>d0()):d0()}}
if(typeof drawDown=='function'){const d1=drawDown;drawDown=function(){return P?pkmUp(P.x,P.y,()=>d1()):d1()}}
// their shadows go down and up with them
if(typeof csDraw=='function'){const c0=csDraw;csDraw=function(){const G=HS&&HS.CX&&HS.CX.pkm,M=[];if(G&&(G.B.length||G.T.length)){const f=HS.FT?CMFTY:0,e=pkmEye();for(const z of zs.concat(typeof PL!='undefined'?PL:[])){const q=z&&pkmLift(z.x,z.y);if(!q||!q.z)continue;const p=e.pr(z.x,z.y+f,q.z);M.push([z,z.x,z.y]);z.x=p[0];z.y=p[1]-f}}try{return c0()}finally{for(const[z,x,y]of M){z.x=x;z.y=y}}}}

// ---- what lies on the ground: pools, scoops, bodies, blood, what was dropped, and the shots over it ----
// The water and the bowl go in first of all, right on the painted ground, then the low floors (the gazebo's deck, the skate stairs), so that all of it lies on them; and what lies
// in the bowl or on the stairs is moved, while it is drawn, to where the ground is there.
// L: [list, how far below its y a thing touches the ground, the names of its x and y] …; what was moved comes back, for pkmBack
function pkmLay(L){const G=typeof HS!='undefined'&&HS&&HS.CX&&HS.CX.pkm,M=[];if(!G||!(G.B.length||G.T.length))return M;const f=HS.FT?CMFTY:0,e=pkmEye();for(const[l,k,a,b]of L)if(l)for(const q of l){if(!q)continue;const z=pkmLift(q[a],q[b]+k-f);if(!z||!z.z)continue;const p=e.pr(q[a],q[b]+k,z.z);M.push([q,a,b,q[a],q[b]]);q[a]=p[0];q[b]=p[1]-k}return M}
function pkmBack(M){for(const[q,a,b,x,y]of M){q[a]=x;q[b]=y}M.length=0}
function pkmLaid(L,fn){const M=pkmLay(L);try{return fn()}finally{pkmBack(M)}}
{const l0=lowDraw,b0=bnDraw,h0=zHoles,p0=pvDrawLo,k0=tkGround,s0=svExtra,c0=ckDraw,G_=()=>typeof HS!='undefined'&&HS&&HS.CX&&HS.CX.pkm,pools=[],shots=[];let low=0,late=0;
 // bodies: those down in the bowl by themselves, cut by its near lip (their modules load after this one: wrapped when the park is first drawn)
 const hook=()=>{late=1;const d0=zlDeadDraw,r0=drawDrops;drawDrops=function(){return pkmLaid([[DR,2,'x','y'],[ZLBLOOD.D,0,'x','y']],r0)};
  zlDeadDraw=function(){const G=G_(),D=ZLDEAD,Bl=ZLBLOOD,L=D.L,f=HS&&HS.FT?CMFTY:0;if(!G)return d0();const dn=G.B.length?L.filter(c=>{const q=pkmLift(c.x,c.y-f);return q&&q.clip}):[],go=()=>pkmLaid([[D.L,0,'x','y'],[Bl.S,0,'x','y']],d0);if(!dn.length)return go();
   const m=D.max,I=new Set(dn),clip=pkmLift(dn[0].x,dn[0].y-f).clip;try{D.L=L.filter(c=>!I.has(c));D.max=Math.max(1,m-dn.length);const n=D.L.length;go();const S=Bl.S;D.L=dn;D.max=n?1e9:m;Bl.S=[];X.save();try{if(X.clip){X.beginPath();pkmTrace(X,clip);X.clip()}go()}finally{X.restore();Bl.S=S}}finally{D.max=m;D.L=L.filter(c=>!c.gone)}}};
 lowDraw=function(){l0();pkmBack(pools);low=0;const G=G_();if(!G)return;if(!late)hook();if(!pkmReal())return;const t=performance.now()/1000;for(const u of G.U)if(u.x<cam.x+W+30&&u.x+u.w>cam.x-30&&u.y<cam.y+H+30&&u.y+u.h>cam.y-30)u.draw(t);pools.push(...pkmLay([[pd,0,'x','y'],[fr,0,'x','y']]))};
 bnDraw=function(){pkmBack(pools);return b0()};
 tkGround=function(){return pkmLaid([[HS.ICP,0,'x','y']],k0)};
 zHoles=function(){if(!G_())return h0();if(HS.PV){p0();low=1}return pkmLaid([[ZHL,0,'x','y']],h0)};
 pvDrawLo=function(){if(low){low=0;return}return p0()};
 // the scoops' marks on the ground, and shots: as high over the bowl's floor as over the lawn
 svExtra=function(){pkmLaid([[ICB,0,'tx','ty']],s0);pkmBack(shots);if(G_())shots.push(...pkmLay([[bs,HS.FT?CMFTY:0,'x','y']]))};
 ckDraw=function(){pkmBack(shots);return c0()}}

// ================= what stands in and round them =================
// ---- reeds and cattails, their feet in the water ----
function pkmReeds(x,y,sd){const K=pvpKit({x,y,a:0},0),r=(i,k)=>pvHash(Math.round(x)+i,Math.round(y)+k,sd+1931),h0=PKMPN.hw;for(let i=0;i<11;i++){const s=(r(i,1)-.5)*22,t=(r(i,2)-.5)*9,h=16+r(i,3)*24,l=(r(i,4)-.5)*11;K.rod([s,t,h0],[s+l,t+(r(i,5)-.5)*3,h],1.8,['#5f8f3a','#4c7a30','#79a84a'][i%3],1)}
 K.layer();for(let i=0;i<3;i++){const s=-7+i*7+(r(i,6)-.5)*4,t=(r(i,7)-.5)*5,h=30+r(i,8)*12,l=(r(i,9)-.5)*5;K.rod([s,t,h0],[s+l,t,h],1.3,'#6f8a44').rod([s+l,t,h-1],[s+l*1.2,t,h+8],3.4,'#6a4022').rod([s+l*1.2,t,h+8],[s+l*1.24,t,h+11],1,'#a8905a')}const M=K.done(44);M.over=1;M.shadow=()=>{};return M}
function pkmReedsRound(g,o){const R=pkmLoop(cmPathSm(o),PKMPN.st),W_=pkmInset(R,PKMPN.b+5),dk=(PVMD.areas||[]).filter(a=>a.a=='dock'),n=R.length,h=i=>pvHash(Math.round(R[0][0])+i*3,Math.round(R[0][1]),2011);let k=0;for(let i=0;i<n;){const p=W_[i];if(!dk.some(a=>p[0]>a.x-46&&p[0]<a.x+a.w+46&&p[1]>a.y-40&&p[1]<a.y+a.h+40)&&!(PVMD.obj||[]).some(q=>q.fx=='fountain'&&Math.hypot(q.x-p[0],q.y-p[1])<70)){pvpQueue(g,pkmReeds(p[0],p[1],k++));if(h(i)<.5){const e=W_[(i+1)%n];pvpQueue(g,pkmReeds(e[0]*.55+p[0]*.45,e[1]*.55+p[1]*.45+3,k++))}}i+=3+Math.floor(h(i+50)*5)}}
PKMPATH.pond=(g,o)=>{const T=cmPath('pond');T.f(g,cmPathSm(o),{...o,o:{...(o.o||{}),lily:0,reeds:0}});if(po(o,'reeds',1))pkmReedsRound(g,o);return 1};
// ---- a deck over the water (dock): planks with their nails and grain, an edge beam along the water; low kerbs where it is over the pond ----
function pkmDeckTx(L,D,c){return whTx('pkm|dkt|'+[L,D,c].join(),L,D,(q,w,h)=>{spR(q,pcSh(c,.5),0,0,w,h);for(let x=0,i=0;x<w;x+=11,i++){const k=pvHash(i,w,41),b=pcSh(c,.92+k*.24);spR(q,b,x+.5,0,10,h);spR(q,pcSh(c,1.2),x+.5,0,1,h);spR(q,pcSh(c,.72),x+9.5,0,1,h);for(let j=0;j<h/18;j++)spR(q,'rgba(40,24,12,.16)',x+2+pvHash(i,j,43)*5,pvHash(i,j,44)*h,1,8+pvHash(i,j,45)*14);for(const y of[4,h-6])spR(q,'rgba(20,14,12,.6)',x+4.6,y,1.4,1.4)}})}
{const A=CMAI.dock,f0=A.f;A.f=(g,o)=>{if(!(PVPQ&&pkmOn()&&hwCan()))return f0(g,o);const c=cmCol(o.c,'#8a5f36'),lg=o.w>=o.h,T=pkmDeckTx(lg?o.w:o.h,lg?o.h:o.w,c);g.save();if(lg)g.drawImage(T,o.x,o.y);else{g.translate(o.x+o.w,o.y);g.rotate(Math.PI/2);g.drawImage(T,0,0)}g.restore();
 // kerbs along the sides that have water beside them, in parts
 const Q_=(PVMD.paths||[]).filter(p=>p.p=='pond').map(p=>cmPathSm(p)),wet=(x,y)=>Q_.some(p=>pkmInside(p,x,y)),dk=(x,y)=>(PVMD.areas||[]).some(a=>a!==o&&a.a=='dock'&&x>a.x&&x<a.x+a.w&&y>a.y&&y<a.y+a.h);
 for(const[ax,ay,bx,by,nx,ny]of[[o.x,o.y+2,o.x+o.w,o.y+2,0,-1],[o.x,o.y+o.h-2,o.x+o.w,o.y+o.h-2,0,1],[o.x+2,o.y,o.x+2,o.y+o.h,-1,0],[o.x+o.w-2,o.y,o.x+o.w-2,o.y+o.h,1,0]]){const l=Math.hypot(bx-ax,by-ay),u=[(bx-ax)/l,(by-ay)/l],ok=s=>{const x=ax+u[0]*s+nx*9,y=ay+u[1]*s+ny*9;return wet(x,y)&&!dk(x,y)};for(let s=0;s<l;){while(s<l&&!ok(s))s+=6;let e=s;while(e<l&&ok(e)&&e-s<132)e+=6;e=Math.min(e,l);if(e-s>20){const K=pvpKit({x:ax+u[0]*(s+e)/2,y:ay+u[1]*(s+e)/2,a:Math.atan2(u[1],u[0])},0),h=(e-s)/2;for(let x=-h+8;x<h;x+=40)K.box(x-3,x+3,-1.8,1.8,0,3,pcSh(c,.66),pcSh(c,.5));K.layer().box(-h,h,-2.2,2.2,3,7,pcSh(c,1.14),pcSh(c,.7));const M=K.done(7);M.low=1;pvpQueue(g,M);
     // a mooring post at each end of the stretch
     for(const z of[s,e])if(z==s||e>=l||!ok(e)){const Q=pvpKit({x:ax+u[0]*z,y:ay+u[1]*z,a:0},0);Q.cyl(4.2,0,20,pcSh(c,1.1),pcSh(c,.62),9).layer().cyl(4.8,17,19,'#d8cfb8','#a89e84',9).layer().cyl(3.4,20,21.4,pcSh(c,1.24),pcSh(c,.8),8);pvpQueue(g,Q.done(22))}}s=Math.max(e,s+6)}}}}
// (the flat bowl in the ground picture, seen in the menu's view only: cut to the lip, so that nothing of it shows round the sunk one)
{const A=CMAI.skbowl,f0=A.f;A.f=(g,o)=>{if(!(PVPQ&&pkmOn()&&hwCan()))return f0(g,o);g.save();try{g.beginPath();pkmTrace(g,pkmBowl(o).P[0]);g.clip();f0(g,o)}finally{g.restore()}}}
// ---- the stairs (skstairs): five steps up from the south, a top, a bank down to the north; a ledge with a rail along each side. People go up over it (pkmLift) ----
function pkmStairs(v){const K=pvpKit(v,0),{t:[a,b,c,e],h}=PKMSS,X_=56,n=5,st=(a-b)/n,{W3,V3}=K.Fr,l=Math.hypot(c-e,h),top=pkmCn(90,60,4,'#b9b5a9');
 K.F.push({P:[W3(-46,c,h),W3(46,c,h),W3(46,e,0),W3(-46,e,0)],n:V3(0,-h/l,(c-e)/l),col:'#a39f93',tex:top,O:W3(-46,e,0),Ua:V3(92/top.width,0,0),Va:[...V3(0,(c-e)/top.height,0).slice(0,2),h/top.height]});K.layer();
 for(let i=0;i<n;i++){const z=(i+1)*h/n,t1=a-i*st,t0=i==n-1?c:t1-st;K.box(-46,46,t0,t1,0,z,i%2?'#c3bfb3':'#cbc7bb','#8f8b80',{top:pkmCn(t1-t0,92,i+1,i%2?'#bfbbaf':'#c8c4b8'),pt:pkmCn(92,z,i+2,'#97938a')});K.layer().rod([-46,t1,z],[46,t1,z],1.6,'#e4e0d4');K.layer()}
 for(const d of[-1,1]){const s0=d>0?46:-X_,s1=d>0?X_:-46,P=[[a+2,0],[a+2,8],[b,h+8],[c,h+8],[e,5],[e,0]];twExtr(K,P,s0,s1,['#9a968a','#cfcbbf','#d4d0c4','#c0bcb0','#8f8b80','#8f8b80'],'#a29e92','s');K.layer();const m=(s0+s1)/2,q=[[a-2,9],[b,h+8],[c,h+8]];K.rod([m,q[0][0],q[0][1]],[m,q[0][0],q[0][1]+26],2.4,PKMSD).rod([m,q[1][0],q[1][1]],[m,q[1][0],q[1][1]+26],2.4,PKMSD).rod([m,q[2][0],q[2][1]],[m,q[2][0],q[2][1]+26],2.4,PKMSD);for(let i=0;i<2;i++)K.rod([m,q[i][0],q[i][1]+26],[m,q[i+1][0],q[i+1][1]+26],3,PKMST);K.layer()}
 const M=K.done(h+36);M.low=1;return M}
// ---- the tennis net: two posts, the mesh between them, a white band along its top and down its middle ----
function pkmNet(g,o){const T=arTennisL(o),np=T.cw/2+T.s*.914,N=4,HN=41,tx=w=>whTx('pkm|net'+Math.round(w),Math.round(w),HN-3,(q,W_,H_)=>{q.fillStyle='rgba(22,20,26,.72)';for(let x=0;x<W_;x+=4)q.fillRect(x,0,1,H_);for(let y=0;y<H_;y+=4)q.fillRect(0,y,W_,1);spR(q,'rgba(240,240,236,.8)',0,H_-2,W_,2)});for(let i=0;i<N;i++){const l=2*np/N,s=-np+l*(i+.5),K=pvpKit({x:T.cx+(T.v?s:0),y:T.cy+(T.v?0:s),a:T.v?0:Math.PI/2},0),h=l/2,sag=k=>HN-Math.sin(Math.PI*k)*3.4,z0=sag(i/N),z1=sag((i+1)/N);
  pkmSheet(K,-h,h,0,2,HN-2,tx(l));K.rod([-h,0,z0-1.6],[h,0,z1-1.6],3.4,'#f6f5ef',4.4);if(i==N/2)K.rod([-h,.4,1],[-h,.4,z0],3,'#f6f5ef');K.layer();for(const[on,x]of[[!i,-h],[i==N-1,h]])if(on)K.cylAt(x,0,3,0,HN+4,'#5f6a78','#3a4250',8).box(x-4.4,x+4.4,-4.4,4.4,0,2,'#6a6e78','#4a4e58').rod([x,0,HN+4],[x,0,HN+6],4.4,'#c8ccd4');const M=K.done(HN+6);M.over=1;pvpQueue(g,M)}}
{const A=CMAI.tennis,f0=A.f;A.f=(g,o)=>{if(!(PVPQ&&pkmOn()&&hwCan())||!ao(o,'net',1))return f0(g,o);f0(g,{...o,o:{...(o.o||{}),net:0}});pkmNet(g,o)}}
// ---- flower beds: turned earth, clumps of leaves and flowers standing in it ----
PKMPATH.flowerbed=(g,o)=>{const P=cmPathSm(o),B=cmPolyBB(P),cx=(B.x0+B.x1)/2,cy=(B.y0+B.y1)/2,K=pvpKit({x:cx,y:cy,a:0},0),R=pkmLoop(P,14),r=(i,k)=>pvHash(Math.round(cx)+i,Math.round(cy)+k,2203),FL=['#f0568a','#ffd23e','#fbf6ea','#8d6af0','#ff8a3a','#e23a3a'];cmLine(g,R.concat([R[0]]),7,'#8f8a7c');cmFillPoly(g,R,'#5a3b24');for(let i=0;i<60;i++){const x=B.x0+r(i,1)*(B.x1-B.x0),y=B.y0+r(i,2)*(B.y1-B.y0);if(pkmInside(R,x,y)){g.fillStyle=i%2?'#4a2f1c':'#6e4a2e';g.fillRect(x,y,3,2)}}
 for(const[i,p]of R.entries()){const q=R[(i+1)%R.length];K.rod([p[0]-cx,p[1]-cy,1.6],[q[0]-cx,q[1]-cy,1.6],4.4,i%2?'#b4aea0':'#a29c8e',3.4)}K.layer();const L=[];for(let y=B.y0+7;y<B.y1-3;y+=11)for(let x=B.x0+7+((y-B.y0)/11%2)*6;x<B.x1-3;x+=12)if(pkmInside(pkmInset(R,5),x,y))L.push([x-cx,y-cy]);const c0=Math.floor(r(0,3)*6);
 L.forEach(([s,t],i)=>{const z=5+r(i,4)*4,c=FL[(c0+(i%3?0:1+Math.floor(r(i,5)*2)))%6];mnLoft(K,[[0,2.4,2.2,s,t],[z*.6,5,4.6,s,t],[z,3.4,3,s,t],[z+1,.6,.6,s,t]],7,i%2?'#3f8a3c':'#357a34',{sp:.3});for(let k=0;k<3;k++){const a=k*2.1+i,x=s+Math.cos(a)*2.6,y=t+Math.sin(a)*2.2,h=z+1+k*.8;K.box(x-1.5,x+1.5,y-1.5,y+1.5,h,h+1.6,c,pcSh(c,.76)).box(x-.6,x+.6,y-.6,y+.6,h+1.6,h+2,'#ffe9a0','#ffe9a0')}});const M=K.done(13);M.low=1;pvpQueue(g,M);return 1};
// ---- string lights: a wire from lamp post to lamp post with a bulb every few steps, in the view over everything ----
const PKMSL={h:99,sag:13,gap:23};
{const f0=twOver;twOver=function(V,g,c,Z,pr,v0,v1,v2,v3){f0(V,g,c,Z,pr,v0,v1,v2,v3);const d=typeof PVMD!='undefined'?PVMD:null;if(!pkmOn(d))return;for(const o of d.paths||[])if(o.p=='bulbs'){const P=cmPathSm(o),C=cmCol(o.c,'#ffd88a');for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],m=150;if(Math.max(a[0],b[0])<v0-m||Math.min(a[0],b[0])>v2+m||Math.max(a[1],b[1])<v1-m||Math.min(a[1],b[1])>v3+m)continue;const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(3,Math.round(L/PKMSL.gap)),sg=Math.min(PKMSL.sag,L*.06),at=(u,e=0)=>pr(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,PKMSL.h-sg*4*u*(1-u)-e);
   g.strokeStyle='#2c2a30';g.lineWidth=1.2;g.beginPath();for(let k=0;k<=n;k++){const q=at(k/n);k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.stroke();for(let k=1;k<n;k++){const q=at(k/n),e=at(k/n,5),x=Math.round(e[0]),y=Math.round(e[1]),dead=pvHash(Math.round(a[0])+k,Math.round(b[1]),44)<.1;g.fillStyle='#2c2a30';g.fillRect(Math.round(q[0])-1,Math.round(q[1])-1,3,2);if(!dead){g.fillStyle='rgba(255,222,150,.26)';g.beginPath();g.arc(x,y,5.4,0,7);g.fill()}g.fillStyle=dead?'#6a665c':C;g.beginPath();g.arc(x,y,2.4,0,7);g.fill();if(!dead){g.fillStyle='#fff8e0';g.fillRect(x-1,y-1,1.4,1.4)}}}}}}
// ---- the hedge along the skyline's foot ----
{const A=CMAI.skyline,f0=A.f;A.f=(g,o)=>{f0(g,o);if(!(PVPQ&&pkmOn()&&hwCan())||ao(o,'wall','concrete')!='hedge')return;const n=Math.max(1,Math.round(o.w/150)),l=o.w/n;for(let i=0;i<n;i++)pkmHedgeAt(g,o.x+l*(i+.5),o.y+o.h-9,0,l,i*7+5)}}

// ================= the ground: trails and roads =================
// All the trails go in at once, just before the first road, so that they join each other without rims across them and stop at the kerb; the park's wide roads get a cycle
// lane along each kerb, with its sign now and then and a drain in the gutter.
const PKMRD={lane:27,line:'rgba(238,237,230,.82)',tint:'rgba(62,112,80,.46)',sign:560,drain:740};
// (an end at paving, a court or the playground's rubber is cut straight, flush with its edge; any other end is round)
const PKMHF=new Set(['paving','plaza','floor','court','tennis']);
function pkmHard(x,y){const d=PVMD;return/rubber/.test(d.ter&&d.pal?d.pal[d.ter[Math.floor(y/CMTILE)*d.w+Math.floor(x/CMTILE)]]||'':'')||(d.areas||[]).some(a=>PKMHF.has(a.a)&&x>a.x-5&&x<a.x+a.w+5&&y>a.y-5&&y<a.y+a.h+5)}
function pkmTrails(g){const L=(PVMD.paths||[]).filter(p=>p.p=='gravelpath').map(p=>[cmPathSm(p),p,p.w||34]),E=L.map(([P])=>[[P[0],P[1]],[P[P.length-1],P[P.length-2]]].filter(([a,b])=>{const l=Math.hypot(a[0]-b[0],a[1]-b[1])||1;return!pkmHard(a[0]+(a[0]-b[0])/l*8,a[1]+(a[1]-b[1])/l*8)}).map(q=>q[0]));
 for(const[k,c]of[[0,'#8a8270'],[1,'#b8ae96'],[2,'#c8bea4']])L.forEach(([P,p,w],i)=>{const u=k?k>1?w*.7:w:w+6;cmLine(g,P,u,c,'butt');g.fillStyle=c;for(const q of E[i]){g.beginPath();g.arc(q[0],q[1],u/2,0,7);g.fill()}});for(const[P,p,w]of L)pthSpeck(g,P,p,w,5,['rgba(120,110,90,.35)','#9a907a'],2,44)}
PKMPATH.gravelpath=()=>PVPQ._pkt?1:0;
// a lot's way in (a short asphalt patch without a curb between a road and a lot): open at both ends, the kerbs of the road and the lot lowered across it and brought round its corners
const pkmDrive=a=>a.a=='paving'&&ao(a,'s','asphalt')=='asphalt'&&!ao(a,'curb',0)&&Math.min(a.w,a.h)<80;
function pkmDrives(g,P,w){const near=(x,y)=>{let m=1e9;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],dx=b[0]-a[0],dy=b[1]-a[1],t=cl(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1);m=Math.min(m,Math.hypot(a[0]+dx*t-x,a[1]+dy*t-y))}return m-w/2};
 for(const a of PVMD.areas||[]){if(!pkmDrive(a))continue;const mx=a.x+a.w/2,my=a.y+a.h/2,S=[[a.x,my,0,a.w,a.h],[a.x+a.w,my,Math.PI,a.w,a.h],[mx,a.y,Math.PI/2,a.h,a.w],[mx,a.y+a.h,-Math.PI/2,a.h,a.w]].map(q=>[near(q[0],q[1]),q]).sort((p,q)=>Math.abs(p[0])-Math.abs(q[0]))[0];if(Math.abs(S[0])>12)continue;
  // u from the road's edge to the lot, v across; f how far its corners at the road are rounded
  const[,[x,y,an,D0,B]]=S,D=D0+S[0],b=B/2,f=16,side=k=>{g.moveTo(1,k*(b+f+2));g.quadraticCurveTo(2,k*(b+2),f+2,k*(b+2));g.lineTo(D,k*(b+2))};g.save();g.translate(x,y);g.rotate(an);g.translate(-S[0],0);
  g.fillStyle=APAVE.asphalt[0];g.beginPath();g.moveTo(-1,-b-f-2);g.quadraticCurveTo(2,-b-2,f+2,-b-2);g.lineTo(D+1,-b-2);g.lineTo(D+1,b+2);g.lineTo(f+2,b+2);g.quadraticCurveTo(2,b+2,-1,b+f+2);g.closePath();g.fill();arSpeck(g,a,2,-b,D-4,B,Math.round(D*B/200),[APAVE.asphalt[1],APAVE.asphalt[2]],14);
  g.strokeStyle='#8a8a84';g.lineWidth=4;g.beginPath();side(-1);side(1);g.stroke();g.fillStyle='rgba(150,150,142,.3)';g.fillRect(0,-b,2,B);g.restore()}}
PKMPATH.road=(g,o)=>{if(!PVPQ._pkt){PVPQ._pkt=1;pkmTrails(g)}const P=cmPathSm(o),w=o.w||128;cmPath('road').f(g,P,o);pkmDrives(g,P,w);if(w<150)return 1;const G=PKMRD,R=w/2,busy=(x,y)=>(PVMD.areas||[]).some(a=>(a.a=='zebra'||a.a=='junction'||pkmDrive(a))&&x>a.x-46&&x<a.x+a.w+46&&y>a.y-46&&y<a.y+a.h+46);
 for(const d of[-1,1]){const Q=cmOffset(P,d*(R-3-G.lane/2));cmLine(g,Q,G.lane,G.tint,'butt');cmLine(g,cmOffset(P,d*(R-4-G.lane)),2.6,G.line,'butt');
  // a bicycle painted in the lane, its way the traffic's
  cmAlong(Q,G.sign,(x,y,a)=>{if(busy(x,y))return;g.save();g.translate(x,y);g.rotate(d>0?a:a+Math.PI);g.strokeStyle=G.line;g.lineWidth=1.7;for(const s of[-7,7]){g.beginPath();g.arc(s,3,4.4,0,7);g.stroke()}g.beginPath();g.moveTo(-7,3);g.lineTo(-2,-4);g.lineTo(5,-4);g.lineTo(0,3);g.lineTo(-7,3);g.moveTo(-2,-4);g.lineTo(0,3);g.moveTo(5,-4);g.lineTo(7,3);g.moveTo(5,-4);g.lineTo(4,-8);g.lineTo(7,-8);g.moveTo(-4,-6);g.lineTo(0,-6);g.stroke();g.lineWidth=2.4;for(const s of[20,26]){g.beginPath();g.moveTo(s,-5);g.lineTo(s+5,0);g.lineTo(s,5);g.stroke()}g.restore()},180);
  cmAlong(cmOffset(P,d*(R-6)),G.drain,(x,y,a)=>{if(busy(x,y))return;g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#23252a';g.fillRect(-13,-4,26,8);g.fillStyle='#5a5e66';for(let k=-11;k<12;k+=4)g.fillRect(k,-3,2,6);g.restore()},410)}return 1};

// ================= trees =================
// The round trees and the small forest oaks have plain balls for crowns (fine in the dark woods they were made for, not at midday): here they get leafy crowns, in the park's
// greens. sp its crown, sx, sy where it hangs from the tree's foot, as pvTree's
const PKMTR={canopytree:{r:v=>31+Math.round(v*5),C:['#4f9a3e','#3f8f4a','#64a83c','#358246'],tc:'#6a4a2c',up:19},foak:{r:v=>25+Math.round(v*8),C:['#3a8544','#4a9640','#2f7a40','#5aa044'],tc:'#5f4228',up:15}};
function pkmCrown(r,c,sd){return whTx('pkm|cr|'+[r,c,sd].join(),r*2+10,r*2+8,(q,W_,H_)=>{const cx=W_/2,cy=H_/2,h=(i,k)=>pvHash(i,sd*31+k,2719),n=7,L=[];for(let i=0;i<n;i++){const a=i/n*6.283+h(i,1)*.5;L.push([cx+Math.cos(a)*r*.5,cy+Math.sin(a)*r*.48,r*(.46+h(i,2)*.08)])}L.push([cx,cy,r*.66]);const all=(k,f)=>{for(const[x,y,s]of L){q.beginPath();q.arc(x,y,s+k,0,7);f(x,y,s)}};
  q.fillStyle='#132a17';all(1.8,()=>q.fill());q.fillStyle=pcSh(c,.72);all(0,()=>q.fill());
  // each clump of leaves lit from the north-west, leaves along its edge
  L.sort((a,b)=>a[1]-b[1]).forEach(([x,y,s],i)=>{q.fillStyle=pcSh(c,.58);q.beginPath();q.arc(x+s*.1,y+s*.14,s*.94,0,7);q.fill();q.fillStyle=pcSh(c,.9);q.beginPath();q.arc(x-s*.08,y-s*.1,s*.86,0,7);q.fill();q.fillStyle=pcSh(c,1.06);q.beginPath();q.arc(x-s*.2,y-s*.24,s*.6,0,7);q.fill();q.fillStyle=pcSh(c,1.2);q.beginPath();q.arc(x-s*.3,y-s*.36,s*.3,0,7);q.fill()});
  for(let i=0;i<r*1.9;i++){const a=h(i,5)*6.283,d=Math.sqrt(h(i,6))*r*.92,x=Math.round(cx+Math.cos(a)*d),y=Math.round(cy+Math.sin(a)*d);if(!L.some(e=>Math.hypot(e[0]-x,e[1]-y)<e[2]-2))continue;q.fillStyle=pcSh(c,h(i,7)<.5?.68:h(i,7)<.8?1.1:1.24);q.fillRect(x,y,2+(i%2),1);q.fillRect(x,y+1,1,1)}})}
{const t0=pvTree,r0=pvTreeR,on=o=>PKMTR[o.k]&&!o.c&&pkmOn()&&hwCan();pvTree=function(t){if(t.sp!==undefined||!t.fr||!on(t.o))return t0(t);const o=t.o,T=PKMTR[o.k],v=o.vr!=null?+o.vr:cmH(o.x,o.y,3),r=T.r(v),i=Math.floor(pvHash(Math.round(o.x),Math.round(o.y),61)*T.C.length),sp=pkmCrown(r,T.C[i],Math.floor(v*5)+i*7);return t.sp={sp,dk:pvDark(sp),sx:-Math.round(sp.width/2),sy:-Math.round(r+T.up+sp.height/2),tc:T.tc}};pvTreeR=function(o){return on(o)?PKMTR[o.k].r(o.vr!=null?+o.vr:cmH(o.x,o.y,3)):r0(o)}}

// ================= the string lights' poles =================
// a bulbs path that is solid: its poles are, not its wire (no other map has one that is solid)
{const T=cmPath('bulbs');if(T&&!T.coll)T.coll=(P,o,out)=>{const S=new Set();for(const p of P){const k=Math.round(p[0])+','+Math.round(p[1]);if(S.has(k))continue;S.add(k);out.push([p[0]-5,p[1]-5,10,10,2])}}}
PKMPATH.bulbs=(g,o)=>{if(!po(o,'poles',1))return 1;const S=new Set();for(const p of cmPathSm(o)){const k=Math.round(p[0])+','+Math.round(p[1]);if(S.has(k))continue;S.add(k);const K=pvpKit({x:p[0],y:p[1],a:0},0),H_=PKMSL.h;K.box(-5,5,-5,5,0,4,'#6a6e78','#474b54').layer().rod([0,0,4],[0,0,H_+3],4,'#7a5636',4).box(-2.6,2.6,-2.6,2.6,14,17,'#3a3d46','#2a2c33').layer();mnLoft(K,[[H_+3,2.6,2.6],[H_+5,3.4,3.4],[H_+7,2,2],[H_+8,.1,.1]],8,'#3a3d46',{sp:.3});for(const a of[.6,2.2,3.8,5.4])K.rod([0,0,H_-1],[Math.cos(a)*5,Math.sin(a)*5,H_],1.4,'#3a3d46');pvpQueue(g,K.done(H_+8))}return 1};

// ================= the restrooms: brick outside, tiles inside, green steel doors =================
{const br=wmStone({c:'#a65a42',ch:7,bw:17,line:'rgba(66,28,18,.5)'}),tile=(g,s,t0,t1,L,pr,Q)=>{Q(0,1,t0,t1,pvSh('#e6edf0',L));const{lo,hi,P}=wmRule(s,pr);if(t1>62){Q(0,1,Math.max(t0,66),t1,pvSh('#c9d8dc',L));if(t0<66)Q(0,1,Math.max(t0,60),Math.min(t1,66),pvSh('#3f86b0',L))}g.strokeStyle='rgba(96,120,134,.34)';g.lineWidth=1;g.beginPath();for(let t=Math.ceil(Math.max(t0,1)/10)*10;t<=Math.min(t1,60);t+=10){const a=P(lo,t),b=P(hi,t);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}for(let x=Math.ceil(lo/10)*10;x<hi;x+=10){const a=P(x,t0),b=P(x,Math.min(t1,60));if(t0>=60)break;g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}g.stroke()},
 wall=(g,s,t0,t1,L,pr,Q,w)=>{if(!s.out)return tile(g,s,t0,t1,L,pr,Q);br(g,s,t0,t1,L,pr,Q,w);
  // a course of stone at its foot, another under the eaves
  if(t0<9)Q(0,1,t0,Math.min(t1,9),pvSh('#a9a294',L));if(t1>90)Q(0,1,Math.max(t0,90),t1,pvSh('#cfc6b2',L))};
 PVWMAT[PKMID]=w=>wmOf(w).s=='brick'?wall:null;PVWPM[PKMID]={cap:{brick:'#8a4a36',sdoor:'#8a4a36',door:'#8a4a36'}}}
const pkmDoorTx=(hl,bar)=>whTx('pkm|door'+(hl?1:0)+(bar?1:0),30,80,(q,w,h)=>{const R=(c,x,y,l,k)=>spR(q,c,hl?x:30-x-l,y,l,k);R('#16111c',0,0,30,80);R('#8a9098',1,1,28,78);R('#2f6e4c',3,3,24,74);R('#3a8059',3,3,24,1.4);R('#3a8059',3,3,1.4,74);R('#235539',25.6,3,1.4,74);R('#255a3d',6,8,18,26);R('#347a54',7,9,16,24);for(let y=52;y<66;y+=3){R('#1d4730',7,y,16,1.8);R('#3a8059',7,y+1.8,16,.6)}R('#b8bcc4',3,69,24,7);R('#8a9098',3,69,24,1);for(const y of[7,38,70])R('#2a2c33',1,y,2,4);R('#c8ccd4',21,38,5,10);R('#8a9098',22.4,40,2,6)});
{const f0=sdTex;sdTex=function(hl,bar){return pkmOn()&&hwCan()?pkmDoorTx(hl,bar):f0(hl,bar)}}

// what is on the outside of a building stays in sight while its roof is down: the open doors lie against the outer wall, the signs, planters and the fountain stand before it
const pkmOutside=(m,y)=>!!(PVMD&&(PVMD.feats||[]).some(f=>f.f=='roof'&&m>f.x-20&&m<f.x+f.w+20&&(y>f.y+f.h-16||y<f.y+4||m<f.x+10||m>f.x+f.w-10)));
{const d0=sdDoorItem;sdDoorItem=function(w,W_,r){const it=d0(w,W_,r);if(it&&it.r&&pkmOn()&&pkmOutside(it.mx,it.my))it.r=null;return it};const t0=pvPropsTake;pvPropsTake=function(r,W_){const L=t0(r,W_);if(pkmOn())for(const m of L)if(m.r&&pkmOutside(m.cx,m.y2))m.r=null;return L}}

// ================= what stands where (kind: [builder, how far its middle stands north of the prop's point, what is solid at its foot]) =================
// (so:1, shots go over it: low or open pieces only. What is solid and over about 44 high stops them, as it did on the flat map)
s3Own('park',{
 swing:[pkmSwing,0,{bs:[[-57,-28,-44,28],[44,-28,57,28],[-44,-8,44,8]],s:1,so:1}],
 slide:[pkmSlide,0,{bs:[[-79,-12,-37,12],[-37,-11,72,11]],s:1}],
 bigjg:[pkmBigJg,0,{bs:[[-168,-27,-116,27],[-26,-27,26,27],[116,-27,168,27],[-198,-24,-168,24],[168,-12,260,12]],s:1}],
 jg2:[pkmJg2,0,{bs:[[-57,-31,-47,-21],[47,-31,57,-21],[-57,21,-47,31],[47,21,57,31],[-88,-23,-55,11],[62,2,106,24],[84,20,106,92]],s:1}],
 climbdome:[pkmDome,0,{c:[0,0,49],s:1,so:1}],
 tireswing:[pkmTireSwing,0,{b:[-44,-34,44,34],s:1,so:1}],
 springr:[pkmSpringr,0,{b:[-17,-9,17,9],s:1,so:1}],
 seesaw:[pkmSeesaw,0,{b:[-64,-10,64,10],s:1,so:1}],
 merry:[pkmMerry,0,{c:[0,0,34],s:1,so:1}],
 shadesail:[pkmSail,0,{bs:[[-104,-82,-92,-70],[96,-68,108,-56],[-38,80,-26,92]],s:1}],
 sptow:[pkmSplashT,0,{c:[0,0,11],s:1}],
 bhoop:[pkmBHoop,0,{b:[-6,-8,6,8],s:1}],
 bleach:[pkmBleach,0,{b:[-84,-40,84,38],s:1}],
 umpchair:[pkmUmp,0,{b:[-17,-17,17,17],s:1}],
 ballcart:[pkmBallCart,0,{b:[-13,-10,13,10],s:1,so:1}],
 qpipe:[pkmQPipe,0,{b:[-60,-36,60,33],s:1}],
 funbox:[pkmFunbox,0,{b:[-80,-46,80,46],s:1}],
 grindrail:[pkmRail,0,{b:[-70,-5,70,5],s:1,so:1}],
 skstairs:[pkmStairs,0,{bs:[[-57,-60,-45,45],[45,-60,57,45]],s:1,so:1}],skledge:[pkmLedge,0,{b:[-65,-13,65,13],s:1,so:1}],
 kicker:[pkmKicker,0,{b:[-26,-20,26,18],s:1,so:1}],
 minirmp:[pkmMini,0,{bs:[[-132,-55,-66,55],[66,-55,132,55]],s:1}],
 aframe:[pkmAFrame,0,{b:[-60,-20,60,20],s:1}],
 dtunnel:[pkmTunnel,0,{bs:[[-64,-22,0,14],[0,-14,64,22]],s:1,so:1}],
 weave:[pkmWeave,0,{b:[-78,-5,78,5],s:1,so:1}],
 dhurdle:[pkmHurdle,0,{b:[-44,-9,44,9],s:1,so:1}],
 tirejump:[pkmTireJump,0,{b:[-36,-13,36,13],s:1,so:1}],
 dogfount:[pkmDogFount,0,{b:[-10,-10,21,11],s:1,so:1}],
 bagdisp:[pkmBagDisp,0,{b:[-9,-3,9,13],s:1}],
 ptrash:[pkmBin,0,{b:[-12,-12,14,12],s:1,so:1}],
 menuboard:[pkmMenu,0,{b:[-18,-12,18,12],s:1}],
 icart:[pkmICart,0,{b:[-28,-18,42,18],s:1}],
 stroller:[pkmStroller,0,{b:[-20,-12,18,11],s:1,so:1}],
 rod:[pkmRod,0],tackle:[pkmTackle,0,{b:[-10,-6,10,5],s:1,so:1}],
 psign:[pkmPSign,0,{b:[-3,-5,3,2],s:1}],lifering:[pkmRing,0,{b:[-5,-4,5,8],s:1}],
 bike:[pkmBikes,0,{b:[-34,-26,30,26],s:1,so:1}],
 kiosk:[pkmKiosk,0,{b:[-42,-6,42,6],s:1}],
 pstatue:[pkmFounder,0,{b:[-29,-24,29,24],s:1}],
 pavil:[pkmPavil,0,{bs:[-158,0,158].flatMap(x=>[-72,72].map(y=>[x-8,y-8,x+8,y+8])),s:1}],
 gazebo:[pkmGazebo,0,{bs:[[-57,-99,-47,-87],[47,-99,57,-87],[-57,87,-47,99],[47,87,57,99],[-99,-57,-87,-47],[87,-57,99,-47],[-99,47,-87,57],[87,47,99,57],...[-1,1].flatMap(a=>[-1,1].flatMap(b=>[[58,86],[69,75],[80,64]].map(([x,y])=>[a*x-8,b*y-8,a*x+8,b*y+8])))],s:1}],
 stalls:[pkmStalls,0,{b:[-59,-50,59,2],s:1}],msink:[pkmSink,0,{b:[-13,-12,13,8],s:1,so:1}],
 gaslamp:[foGas(1),4,{c:[0,-4,7.6],s:1}],brolly:[gydBrolly,10,{c:[1,-9,15],s:1,so:1}],
});
for(const k of['shadesail','pavil'])if(PVVPM[PKMID][k])PVVPM[PKMID][k].hung=1;   // (their flat overhead pictures stay away: they are models here)
