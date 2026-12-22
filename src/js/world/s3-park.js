//# world/s3-park.js — City Park in the 2.5D view: its own models, wall looks, collision bases and lights (Dec 22, 2026)
//# Its functions and constants start with pkm / PKM (one global scope: two modules with the same name, and the later one silently wins; pk…, PK… also belong to
//# the park's flat pictures in maps/props/kit-park.js and world/kit-park.js).
const PKMID='builtin-park',pkmOn=d=>{d=d||(typeof PVMD!='undefined'?PVMD:null);return !!(d&&d.id===PKMID)};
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


// ================= what stands where (kind: [builder, how far its middle stands north of the prop's point, what is solid at its foot]) =================
s3Own('park',{
 swing:[pkmSwing,0,{bs:[[-57,-28,-44,28],[44,-28,57,28],[-44,-8,44,8]],s:1,so:1}],
 slide:[pkmSlide,0,{bs:[[-79,-12,-37,12],[-37,-11,72,11]],s:1,so:1}],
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
 bleach:[pkmBleach,0,{b:[-84,-40,84,38],s:1,so:1}],
 umpchair:[pkmUmp,0,{b:[-17,-17,17,17],s:1}],
 ballcart:[pkmBallCart,0,{b:[-13,-10,13,10],s:1,so:1}],
 qpipe:[pkmQPipe,0,{b:[-60,-36,60,33],s:1}],
 funbox:[pkmFunbox,0,{b:[-80,-46,80,46],s:1,so:1}],
 grindrail:[pkmRail,0,{b:[-70,-5,70,5],s:1,so:1}],
 skledge:[pkmLedge,0,{b:[-65,-13,65,13],s:1,so:1}],
 kicker:[pkmKicker,0,{b:[-26,-20,26,18],s:1,so:1}],
 minirmp:[pkmMini,0,{bs:[[-132,-55,-66,55],[66,-55,132,55]],s:1}],
 aframe:[pkmAFrame,0,{b:[-60,-20,60,20],s:1,so:1}],
 dtunnel:[pkmTunnel,0,{bs:[[-64,-22,0,14],[0,-14,64,22]],s:1,so:1}],
 weave:[pkmWeave,0,{b:[-78,-5,78,5],s:1,so:1}],
 dhurdle:[pkmHurdle,0,{b:[-44,-9,44,9],s:1,so:1}],
 tirejump:[pkmTireJump,0,{b:[-36,-13,36,13],s:1,so:1}],
 dogfount:[pkmDogFount,0,{b:[-10,-10,21,11],s:1,so:1}],
 bagdisp:[pkmBagDisp,0,{b:[-9,-3,9,13],s:1,so:1}],
});
for(const k of['shadesail','pavil'])if(PVVPM[PKMID][k])PVVPM[PKMID][k].hung=1;   // (their flat overhead pictures stay away: they are models here)
