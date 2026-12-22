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


// ================= the park's furniture =================
// ---- a litter bin (ptrash; var 0.6 and up: blue, recycling; 0.85 and up: overflowing): steel slats round a can, a black hood with its slot ----
function pkmBin(v){const K=pvpKit(v,0),q_=pkmV(v),rc=q_>=.6,C=rc?'#3468b4':'#3f7040',D=pcSh(C,.68),n=14,r=10.4;K.cyl(9.6,0,3,'#4a4e58','#2a2c33',12).cyl(8.6,3,29,'#1c1a20',pcSh(C,.44),12).layer();for(let i=0;i<n;i++){const a=(i+.5)/n*6.28319;K.rod([Math.cos(a)*r,Math.sin(a)*r,2],[Math.cos(a)*r,Math.sin(a)*r,29],3.2,i%2?C:pcSh(C,1.12),1.4)}
 K.layer().ring(r-.6,r+1.2,6,8,D,D,0,6.28319,14).ring(r-.6,r+1.2,23,25.4,D,D,0,6.28319,14);for(const d of[1,-1])K.box(-6,6,Math.min(d*(r+.6),d*(r+1.8)),Math.max(d*(r+.6),d*(r+1.8)),11,20,'#f4f4f0','#f4f4f0',{long:whTx('pkm|bnl'+rc,12,9,(q,w,h)=>{spR(q,'#f4f4f0',0,0,w,h);if(rc){q.strokeStyle='#2f9a4a';q.lineWidth=1.8;q.beginPath();q.arc(w/2,h/2,2.6,0,5.2);q.stroke()}else{spR(q,'#3a3a42',2,3,8,1.4);spR(q,'#3a3a42',3,5.6,6,1.2)}})});
 K.layer().cyl(11.6,29,32,'#3a3a42','#26232b',14).layer();mnLoft(K,[[32,11,11],[36,9.6,9.6],[39,6,6],[40.4,.1,.1]],14,'#34333b',{sp:.2});K.layer();for(const d of[1,-1])K.F.push({P:[[-5.4,33],[5.4,33],[4.6,36.6],[-4.6,36.6]].map(p=>K.Fr.W3(p[0],d*(11.2-(p[1]-33)*.34),p[1])),n:K.Fr.V3(0,d*.9,.3),nl:1,col:'#08070a'});
 if(q_>=.85){K.layer();mnLoft(K,[[33,4,4,-9,4],[37,7,6,-9,4],[43,5,5,-9,4],[46,1,1,-9,4]],8,'#45434d');K.box(5,9,3,7,36,43,'#f4f4f0','#c8ccd0').box(5.6,8.4,3.6,6.4,43,44,'#d8403a','#a02c28');const p=K.Fr.W3(17,5,0),B=pvpKit({x:p[0],y:p[1],a:v.a},0);mnLoft(B,[[0,7,6],[5,8.4,7],[11,5,4.6],[14,1.4,1.4]],9,'#3a3842',{sp:.2});K.F.push(...B.F);K.S.push(...B.S);K.HX.push(...B.HX);K.box(-20,-15,7,10,0,2,'#f0ece0','#c8c4b8')}
 return K.done(41)}
// ---- a food truck's chalkboard (menuboard; its words LINE|LINE): two boards hinged at the top ----
function pkmMenu(v){const K=pvpKit(v,0),t=String(v.o&&v.o.tx||'TACOS|$3 TODAY').toUpperCase().split('|'),W=Math.max(...t.map(x=>x.length*4+5),30),w=17,H=50,tx=whTx('pkm|mn|'+t.join('|'),W+6,60,(q,a,b)=>{spR(q,'#6a4524',0,0,a,b);spR(q,'#9a6a3a',1,1,a-2,b-2);spR(q,'#1e2a22',4,4,a-8,b-10);spR(q,'rgba(255,255,255,.06)',4,4,a-8,12);t.slice(0,2).forEach((s,i)=>tpWords(q,s,a/2+.5,9+i*17,i?'#f0d070':'#f4f4f0',1,2));spR(q,'#f4c8d8',8,45,7,3);spR(q,'#9ad0f0',a-18,45,9,3);spR(q,'#d8f0a0',a/2-4,43,8,1.4)});
 for(const d of[-1,1]){for(const s of[-w,w])K.rod([s,d*12,0],[s,d*1.4,H],2.4,'#7a5428');pkmQ(K,d>0?[-w,11.2,5]:[w,-11.2,5],d>0?[w,11.2,5]:[-w,-11.2,5],d>0?[w,2.4,H-1]:[-w,-2.4,H-1],d>0?[-w,2.4,H-1]:[w,-2.4,H-1],[0,d*.98,.18],'#6a4524',tx);K.S.push({P:[[-w,d*11,5],[w,d*11,5],[w,d*2,H],[-w,d*2,H]].map(p=>K.Fr.W3(...p))})}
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
   const X=x=>10+x/4096*(w-44),Y=y=>32+y/2880*(h-40);spR(q,'#7fb552',8,30,w-40,h-38);q.strokeStyle='#8d939b';q.lineWidth=4;q.strokeRect(X(310),Y(370),X(3786)-X(310),Y(2250)-Y(370));q.beginPath();q.moveTo(X(0),Y(1310));q.lineTo(X(4096),Y(1310));q.moveTo(X(1560),Y(2250));q.lineTo(X(1560),Y(2880));q.stroke();
   const b=(c,x0,y0,x1,y1)=>spR(q,c,X(x0),Y(y0),X(x1)-X(x0),Y(y1)-Y(y0));b('#8d939b',430,480,880,880);b('#d8b070',960,480,1530,880);b('#cfc6b2',1640,700,2040,1150);b('#4a7ad0',2110,500,2880,1200);b('#c86a50',3060,520,3360,1060);b('#3f9a5a',3420,520,3690,1080);b('#b8b4a8',2760,1440,3690,2140);b('#b08a58',420,2420,1420,2820);b('#8d939b',2800,2420,3560,2800);q.fillStyle='#4aa0d8';for(const[x,y,a,c]of[[790,1780,300,180],[1990,1780,400,230]]){q.beginPath();q.ellipse(X(x),Y(y),a/4096*(w-44),c/2880*(h-40),0,0,7);q.fill()}
   pkmDot(q,'#ffffff',X(1830),Y(1190),4.4);pkmDot(q,'#d8322a',X(1830),Y(1190),3.2);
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
 K.layer().rod([-X,0,H],[X,0,H],2.4,'#c8d0d6');K.hide([[-X,-D],[X,-D],[X,1],[-X,1]].map(p=>K.Fr.W3(p[0],p[1],0)),8,H);return K.done(H+1)}
// ---- a restroom basin (msink): white china on the wall, its tap, a mirror over it ----
function pkmSink(v){const b=spWallBack(v,40),B=b==null?-10:-b,K=pvpKit(v,0);K.box(-13,13,B,B+18,26,33,'#eef2f5','#c2ccd4').layer().box(-10,10,B+4,B+15,33,33.3,'#a9bac6','#a9bac6').box(-8,8,B+5.4,B+13.6,33.3,33.5,'#8ea3b2','#8ea3b2').rod([0,B+2.4,33],[0,B+2.4,39],2,'#d8dce4').rod([0,B+2.4,39],[0,B+8,38],2,'#d8dce4').rod([0,B+9,26],[0,B+7,10],2.6,'#b8bec8').rod([0,B+7,10],[0,B,10],2.6,'#b8bec8');for(const s of[-5,5])K.box(s-1.2,s+1.2,B+1.4,B+3.6,33,35.6,s<0?'#d8403a':'#3a6fb5','#8a909c');
 if(b!=null)K.box(-12,12,B,B+1.4,48,78,'#8a94a0','#6a7480',{pt:whTx('pkm|mir',24,30,(q,w,h)=>{spR(q,'#8a94a0',0,0,w,h);spR(q,'#a8c4d4',1.4,1.4,w-2.8,h-2.8);q.fillStyle='rgba(255,255,255,.4)';q.beginPath();q.moveTo(4,h-4);q.lineTo(14,3);q.lineTo(18,3);q.lineTo(8,h-4);q.fill()})});return K.done(78)}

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
 ptrash:[pkmBin,0,{b:[-12,-12,12,12],s:1,so:1}],
 menuboard:[pkmMenu,0,{b:[-18,-12,18,12],s:1,so:1}],
 icart:[pkmICart,0,{b:[-28,-18,42,18],s:1}],
 stroller:[pkmStroller,0,{b:[-14,-10,16,10],s:1,so:1}],
 rod:[pkmRod,0],tackle:[pkmTackle,0,{b:[-10,-6,10,5],s:1,so:1}],
 psign:[pkmPSign,0,{b:[-3,-5,3,2],s:1,so:1}],lifering:[pkmRing,0,{b:[-5,-4,5,8],s:1,so:1}],
 bike:[pkmBikes,0,{b:[-34,-26,30,26],s:1,so:1}],
 kiosk:[pkmKiosk,0,{b:[-42,-6,42,6],s:1}],
 pstatue:[pkmFounder,0,{b:[-29,-24,29,24],s:1}],
 pavil:[pkmPavil,0,{bs:[-158,0,158].flatMap(x=>[-72,72].map(y=>[x-8,y-8,x+8,y+8])),s:1}],
 gazebo:[pkmGazebo,0,{bs:[[-57,-99,-47,-87],[47,-99,57,-87],[-57,87,-47,99],[47,87,57,99],[-99,-57,-87,-47],[87,-57,99,-47],[-99,47,-87,57],[87,47,99,57],...[-1,1].flatMap(a=>[-1,1].flatMap(b=>[[58,86],[69,75],[80,64]].map(([x,y])=>[a*x-8,b*y-8,a*x+8,b*y+8])))],s:1,so:1}],
 stalls:[pkmStalls,0,{b:[-59,-50,59,2],s:1}],msink:[pkmSink,0,{b:[-13,-12,13,8],s:1,so:1}],
 gaslamp:[foGas(1),4,{c:[0,-4,7.6],s:1}],brolly:[gydBrolly,10,{c:[1,-9,15],s:1,so:1}],
});
for(const k of['shadesail','pavil'])if(PVVPM[PKMID][k])PVVPM[PKMID][k].hung=1;   // (their flat overhead pictures stay away: they are models here)
