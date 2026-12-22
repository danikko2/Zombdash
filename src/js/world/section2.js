//# world/section2.js — Section 2's maps (Deadway Highway, Graveyard, Haunted Mansion, Enchanted Forest, Black Iron Foundry) on the 2.5D view: which of the per-map systems they use, and what more than one of them needs (each map's own pieces: world/s2-<map>.js)
//# (The owner, Dec 22, 2026: Section 2 at the level of the first five maps.) The first five are the quality benchmark; nothing here changes them.
// The lists other modules keep per map, with these five added: the newer drawing (PVNEW), pictures sized to the piece (PVTIGHT), and the piece sets that are
// opt-in per map: the yard's (PVYARD), the warehouse's (WHMAPS), the town's (TWN) and the store's (STN)
const S2MAPS=['builtin-highway','builtin-graveyard','builtin-mansion','builtin-forest','builtin-foundry'],S2SET=new Set(S2MAPS);
for(const m of S2MAPS)for(const L of[PVNEW,PVTIGHT,PVYARD,WHMAPS,TWN,STN,PVWLONG])L.add(m);
// models for one of these maps, or several: s2Own('graveyard', {kind: [builder v → pvpKit(…).done(H), d (how far the model's middle stands north of the prop's
// base), base (what is solid at its foot, as in CMFTB; left out: as the kind has it)]}). The other maps keep what they had.
function s2Own(maps,T){for(const n of[].concat(maps)){const id='builtin-'+n,P=PVVPM[id]||(PVVPM[id]={}),B=CMFTBM[id]||(CMFTBM[id]={});for(const k in T){const[m,d,b]=T[k];if(m)P[k]={m,d:d||0};if(b!==undefined)B[k]=b}}}
// a vehicle's 3D model on these five maps only (kinds that had none): s2Veh('hmv', v => …done(H))
function s2Veh(k,m){m.opt=S2SET;PVVK[k]=m}

// ---------- walls ----------
// what a wall is made of: its own style, or for a window, a door or an opening the wall it sits in (the nearest solid one in the same line). → the wall of V.W
const WMBODY=/^(stone|manor|logs|metal|brick|wall|siding|wood|plank|concrete|hwall)$/;
function wmOf(w){if(w._wm)return w._wm;let r=null;if(WMBODY.test(w.s))r=w;else{const hz=w.x1-w.x0>=w.y1-w.y0,m=hz?(w.y0+w.y1)/2:(w.x0+w.x1)/2;let bd=170;
  for(const e of HS.PV&&HS.PV.W||[]){if(e===w||!WMBODY.test(e.s)||(e.x1-e.x0>=e.y1-e.y0)!==hz||m<(hz?e.y0:e.x0)-2||m>(hz?e.y1:e.x1)+2)continue;const d=hz?Math.max(e.x0-w.x1,w.x0-e.x1):Math.max(e.y0-w.y1,w.y0-e.y1);if(d<bd){bd=d;r=e}}
  if(!HS.PV)return{s:w.s,c:w.c}}return w._wm=r||{s:w.s,c:w.c}}
// a face's own ruler: lo..hi along the wall in map px, U: such a place as 0..1 of the face, P: the point there at a height
function wmRule(s,pr){const{ax,ay,bx,by}=s,hz=Math.abs(bx-ax)>=Math.abs(by-ay),c0=hz?ax:ay,c1=hz?bx:by,U=x=>(x-c0)/(c1-c0);return{hz,lo:Math.min(c0,c1),hi:Math.max(c0,c1),U,P:(x,t)=>{const u=U(x);return pr(ax+(bx-ax)*u,ay+(by-ay)*u,t)}}}
// Painters of a wall's surface, for PVWMAT (perspective.js): each is made once with its colours and used for every face.
// Stone blocks in courses (c the stone, ch a course's height, bw a block's width, moss 0..1 along the foot of outside faces, over: what goes on the finished
// wall). Blocks are counted along the wall in map px, so they stay put as the camera moves
function wmStone(o){o=Object.assign({c:'#8b8792',ch:12,bw:27,moss:0,line:'rgba(24,20,32,.5)',over:null},o);
 const f=(g,s,t0,t1,L,pr,Q)=>{Q(0,1,t0,t1,pvSh(o.c,L));const{lo,hi,U,P}=wmRule(s,pr);if(hi-lo<2)return;const h=(a,b)=>pvHash(a,b,911),jt=(j,r)=>j*o.bw+(r%2)*o.bw/2+(h(j,r)-.5)*o.bw*.42,V=[];
  g.strokeStyle='rgba(255,255,255,.10)';g.lineWidth=1;g.beginPath();const r0=Math.floor(t0/o.ch),r1=Math.ceil(t1/o.ch);
  for(let r=r0;r<r1;r++){const a=Math.max(t0,r*o.ch),b=Math.min(t1,(r+1)*o.ch);if(b-a<1)continue;
   for(let j=Math.floor((lo-o.bw*1.3)/o.bw);;j++){const x0=jt(j,r),x1=jt(j+1,r);if(x0>=hi)break;if(x1<=lo)continue;const k=h(j*3+1,r*5+2),p=Math.max(lo,x0),q=Math.min(hi,x1);if(q-p>1){if(k<.3)Q(U(p),U(q),a,b,'rgba(18,14,28,'+(.1+k*.3).toFixed(2)+')');else if(k>.72)Q(U(p),U(q),a,b,'rgba(232,232,248,'+((k-.72)*.4+.04).toFixed(2)+')')}
    if(x0>lo+.7&&x0<hi-.7)V.push([x0,a,b])}
   if(r*o.ch+o.ch<=t1){const A=P(lo,b-1.2),B=P(hi,b-1.2);g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1])}}g.stroke();
  g.strokeStyle=o.line;g.lineWidth=1;g.beginPath();for(let r=Math.max(r0,1);r<r1;r++){if(r*o.ch<=t0)continue;const A=P(lo,r*o.ch),B=P(hi,r*o.ch);g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1])}for(const[x,a,b]of V){const A=P(x,a),B=P(x,b);g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1])}g.stroke();
  if(o.moss&&s.out&&t0<4)for(let x=Math.floor(lo/9);x*9<hi;x++){const k=h(x,71);if(k>o.moss)continue;Q(U(Math.max(lo,x*9)),U(Math.min(hi,x*9+9)),0,2+k*22,'rgba(66,104,58,.34)')}};
 if(o.over)f.over=o.over;return f}
// The windows of these maps, drawn on the finished wall (a surface painter's .over): whole (window), broken (window_x) and boarded (window_b). One window to a piece
// of wall up to 80 px, more side by side in a longer one. o: trim (its frame), lit(w, s) → a colour when there is light behind the glass (else the night outside),
// w (how wide), h0, h1 (from and to heights), arch: 1 for a round top
function wmWindow(o){o=Object.assign({trim:'#6a6472',lit:null,w:34,h0:30,h1:80,glass:'#1b2440',arch:0},o);
 return(g,s,H,L,pr,Q,ln,w)=>{if(!/^window/.test(w.s))return;const{lo,hi,U,P}=wmRule(s,pr),n=Math.max(1,Math.round((hi-lo)/72)),st=(hi-lo)/n,tr=pvSh(o.trim,L),dk='rgba(14,10,20,.55)',lt=w.s=='window'||w.s=='window_x'?o.lit&&o.lit(w,s):null;
  const poly=(L_,c)=>{g.fillStyle=c;g.beginPath();L_.forEach((p,i)=>{const q=P(p[0],p[1]);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();g.fill()};
  for(let i=0;i<n;i++){const m=lo+st*(i+.5),a=Math.max(lo+1.5,m-Math.min(o.w/2,st*.4)),b=m*2-a,h0=o.h0,h1=o.h1,sd=Math.round(m)+(s.nx+s.ny*2)*7,h=k=>pvHash(sd,k,313),box=(x0,x1,t0,t1,c)=>Q(U(x0),U(x1),t0,t1,c),
    shape=(d,c)=>{if(!o.arch)return box(a-d,b+d,h0-d,h1+d,c);const r=(b-a)/2+d,T=[[a-d,h0-d]];for(let k=0;k<=8;k++){const q=Math.PI*(1-k/8);T.push([m+Math.cos(q)*r,h1-r*.8+Math.sin(q)*r*1.1])}T.push([b+d,h0-d]);poly(T,c)};
   shape(4,dk);shape(3,tr);shape(0,lt?lt:o.glass);
   // the pane: a cold sheen on dark glass, a warm middle on a lit one
   if(lt)box(a+2,b-2,h0+3,(h0+h1)/2+6,'rgba(255,240,190,.28)');else poly([[a+1,h1-8],[a+(b-a)*.45,h1-8],[a+(b-a)*.2,h0+4],[a+1,h0+14]],'rgba(150,180,230,.16)');
   if(w.s=='window_x'){// a hole with sharp edges, the glass left in the corners
    const cx=m+(h(1)-.5)*8,cy=(h0+h1)/2+(h(2)-.5)*8,N=9,R_=[];for(let k=0;k<N;k++){const q=k/N*Math.PI*2,r=k%2?.55+h(k+3)*.25:.85+h(k+9)*.3;R_.push([Math.max(a+1,Math.min(b-1,cx+Math.cos(q)*r*(b-a)*.44)),Math.max(h0+1,Math.min(h1-1,cy+Math.sin(q)*r*(h1-h0)*.44))])}
    poly(R_,lt?'rgba(30,18,20,.75)':'#07080f');g.strokeStyle='rgba(200,220,250,.55)';g.lineWidth=.8;g.beginPath();R_.forEach((p,k)=>{const q=P(p[0],p[1]);k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();for(let k=0;k<N;k+=2){const p=R_[k],q=P(p[0],p[1]),e=P(p[0]<cx?a+1:b-1,p[1]+(h(k+20)-.5)*16);g.moveTo(q[0],q[1]);g.lineTo(e[0],e[1])}g.stroke()}
   else{box(m-1,m+1,h0,o.arch?h1+(b-a)*.12:h1,tr);for(const t of[h0+(h1-h0)*.36,h0+(h1-h0)*.7])box(a,b,t-.9,t+.9,tr)}
   if(w.s=='window_b')for(let k=0;k<4;k++){const y=h0+4+k*(h1-h0-8)/3.4,e=(h(k+30)-.5)*9,c=pvSh(['#7a5636','#6a4a2e','#84603c'][Math.floor(h(k+40)*3)],L);poly([[a-5,y-e],[b+5,y+e],[b+5,y+e+9],[a-5,y-e+9]],c);g.strokeStyle='rgba(20,12,8,.5)';g.lineWidth=.8;g.beginPath();for(const t of[0,9]){const p=P(a-5,y-e+t),q=P(b+5,y+e+t);g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1])}g.stroke();box(a-3,a-1.6,y-e+3.5,y-e+5.5,'#c8c4bc');box(b+1.6,b+3,y+e+3.5,y+e+5.5,'#c8c4bc')}
   // the sill, standing out a little
   box(a-6,b+6,h0-7,h0-3.4,pvSh(o.trim,L*1.16));box(a-6,b+6,h0-8.4,h0-7,dk)}}}
// The wrought-iron fence (wall style ironfence): square posts with a ball on top, two rails, pickets with spear points; see-through (PVTHRU), 60 high
PVLOW.ironfence=60;PVTHRU.add('ironfence');
PVWP.ironfence=(g,s,H,L,pr,Q)=>{const{lo,hi,U,P,hz}=wmRule(s,pr),c=hz?cam.x:cam.y,e=hz?W:H_(),a=Math.max(lo,c-160),b=Math.min(hi,c+e+160);if(b<=a)return;const ir=pvSh('#4a4f5e',L),hi_=pvSh('#7d8496',L),D=(x,t0,t1)=>{const p=P(x,t0),q=P(x,t1);g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1])},R_=t=>{const p=P(a,t),q=P(b,t);g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1])};
 g.strokeStyle='rgba(12,10,18,.85)';g.lineWidth=3;g.beginPath();for(const t of[9,H-13])R_(t);g.stroke();g.lineWidth=2.6;g.beginPath();for(let x=Math.ceil(a/9)*9;x<b;x+=9)D(x,2,H-2);g.stroke();
 g.strokeStyle=ir;g.lineWidth=1.6;g.beginPath();for(const t of[9,H-13])R_(t);g.stroke();g.lineWidth=1.3;g.beginPath();for(let x=Math.ceil(a/9)*9;x<b;x+=9)D(x,2,H-2);g.stroke();
 g.strokeStyle=hi_;g.lineWidth=2;g.beginPath();for(let x=Math.ceil(a/9)*9;x<b;x+=9)D(x,H-5,H+1);g.stroke();
 for(let x=Math.ceil(a/63)*63;x<=b+1;x+=63){const u=U(Math.min(hi-1,Math.max(lo+1,x))),d=2.3/(hi-lo);Q(u-d*1.4,u+d*1.4,0,H+4,'rgba(12,10,18,.85)');Q(u-d,u+d,0,H+3,ir);Q(u-d,u-d*.2,0,H+3,hi_);const q=P(Math.min(hi-1,Math.max(lo+1,x)),H+6);g.fillStyle='rgba(12,10,18,.85)';g.beginPath();g.arc(q[0],q[1],3.4,0,7);g.fill();g.fillStyle=hi_;g.beginPath();g.arc(q[0]-.4,q[1]-.4,2.4,0,7);g.fill()}};
function H_(){return typeof H=='number'?H:800}
// the looks the Graveyard and the Mansion start from (their own modules may set others)
const WMSTONE=wmStone({c:'#8a8693',moss:.34,over:wmWindow({})});
for(const n of['graveyard','mansion']){PVWMAT['builtin-'+n]=w=>wmOf(w).s=='stone'?WMSTONE:null;PVWPM['builtin-'+n]={cap:{stone:'#9d99a8',window:'#9d99a8',window_x:'#9d99a8',window_b:'#9d99a8',door:'#9d99a8'}}}

// ---------- trees ----------
// The Enchanted Forest's oaks and pines and the Mansion's black pines and round trees lean as Dave's House's forest trees do (PVTK, perspective.js): the crown's picture
// without its trunk, hung from the tree's foot. The enchanted ones come from the forest's own shared pictures (efSpr), the others are cut from the prop's
const s2TV=o=>o.vr!=null?+o.vr:cmH(o.x,o.y,3),S2TC=new Map();
{const ef=(k,pine)=>{const R=o=>{const i=Math.round(cl(s2TV(o)||0,0,1)*100);return(pine?14:18)+Math.floor(i/3)%(pine?6:10)};return{pine,tc:'#2e2420',r:R,q:o=>{const i=Math.round(cl(s2TV(o)||0,0,1)*100),r=R(o),sp=efSpr(k,r,(i%3+.5)/3);return{sp,sx:Math.round(-sp.width/2),sy:pine?Math.round(-14-sp.height):Math.round(-6-r*.7-sp.height/2)}}}},
 // cut from a prop's picture: the rows above cut (from its top), one picture per step of size and colour
 cutT=(k,cut,pine,tc,r)=>({pine,tc,r:()=>r,q:o=>{const B=OB[k],v=Math.round(s2TV(o)*3)/3,key=k+'|'+v+'|'+(o.c||''),h=cut(v);let sp=S2TC.get(key);if(!sp){sp=document.createElement('canvas');sp.width=B.w;sp.height=h;const g=sp.getContext('2d');if(g&&g.drawImage){const a=pvvMk(B.w,B.h,q=>B.f(q,B.w/2,B.h,v,o.c,o.tx));g.drawImage(a,0,0)}S2TC.set(key,sp)}return{sp,sx:-Math.round(B.w/2),sy:-B.h}}});
 Object.assign(PVTK,{eoak:ef(0,0),eoakv:ef(1,0),epine:ef(2,1),blackpine:cutT('blackpine',()=>71,1,'#2e2420',22),canopytree:cutT('canopytree',v=>34+28+Math.round(v*3)+2,0,'#4a3224',30)});
 for(const k of['eoak','eoakv','epine','blackpine','canopytree'])PVTREEO[k]=S2SET}

// ---------- pieces more than one of the maps has ----------
// a flat shape (its corners on the floor in the piece's frame, [s, t]) standing up from h0 to h1; tex: a picture laid over its top (over the shape's box)
function s2Prism(K,P,h0,h1,top,side,tex){const{W3,V3}=K.Fr,n=P.length;let A=0,s0=1e9,t0=1e9,s1=-1e9,t1=-1e9;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1];s0=Math.min(s0,a[0]);s1=Math.max(s1,a[0]);t0=Math.min(t0,a[1]);t1=Math.max(t1,a[1])}const sg=A>0?1:-1;
 for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;K.F.push({P:[W3(a[0],a[1],h0),W3(b[0],b[1],h0),W3(b[0],b[1],h1),W3(a[0],a[1],h1)],n:V3(sg*dy/l,-sg*dx/l,0),col:Array.isArray(side)?side[i%side.length]:side})}
 const f={P:P.map(p=>W3(p[0],p[1],h1)),n:[0,0,1],col:top};if(tex){f.tex=tex;f.O=W3(s0,t0,h1);f.Ua=V3((s1-s0)/tex.width,0,0);f.Va=V3(0,(t1-t0)/tex.height,0)}K.F.push(f);
 K.S.push({P:P.map(p=>W3(p[0],p[1],h1)),lo:h0});K.hide(P.map(p=>W3(p[0],p[1],0)),h0,h1);return K}
// a front view cut out of a slab: its outline ([s, h] corners) from the back t0 to the front t1, a picture on its front (over the box a0..a1 × h0..h1)
function s2Slab(K,P,t0,t1,edge,face,tex,B){const{W3,V3}=K.Fr,n=P.length;let A=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1]}const sg=A>0?1:-1,E=[].concat(edge);
 for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],ds=b[0]-a[0],dh=b[1]-a[1],l=Math.hypot(ds,dh)||1;K.F.push({P:[W3(a[0],t0,a[1]),W3(b[0],t0,b[1]),W3(b[0],t1,b[1]),W3(a[0],t1,a[1])],n:V3(sg*dh/l,0,-sg*ds/l),col:E[i%E.length]})}
 for(const[t,d]of[[t0,-1],[t1,1]])K.F.push({P:P.map(p=>W3(p[0],t,p[1])),n:V3(0,d,0),col:face});
 if(tex){const[a0,a1,h0,h1]=B;K.F.push({P:P.map(p=>W3(p[0],t1+.15,p[1])),n:V3(0,1,0),col:'rgba(0,0,0,0)',bare:1,tex,O:W3(a0,t1+.15,h1),Ua:V3((a1-a0)/tex.width,0,0),Va:[0,0,-(h1-h0)/tex.height]})}
 const b=P.reduce((q,p)=>[Math.min(q[0],p[0]),Math.max(q[1],p[0]),Math.min(q[2],p[1]),Math.max(q[3],p[1])],[1e9,-1e9,1e9,-1e9]),G=[[b[0],t0],[b[1],t0],[b[1],t1],[b[0],t1]];K.S.push({P:G.map(p=>W3(p[0],p[1],b[3])),lo:b[2]});K.hide(G.map(p=>W3(p[0],p[1],0)),b[2],b[3],P.flatMap(p=>[W3(p[0],t0,p[1]),W3(p[0],t1,p[1])]));return K}
// what stands on the faces so far leans: every point moves by lx, ly map px for each px of height (old stones, crooked posts)
function s2Lean(K,lx,ly){for(const f of K.F){f.P=f.P.map(p=>[p[0]+p[2]*lx,p[1]+p[2]*ly,p[2]]);if(f.O)f.O=[f.O[0]+f.O[2]*lx,f.O[1]+f.O[2]*ly,f.O[2]];if(f.Va)f.Va=[f.Va[0]+f.Va[2]*lx,f.Va[1]+f.Va[2]*ly,f.Va[2]]}return K}
const s2H=(v,k)=>pvHash(Math.round(v.x),Math.round(v.y),k+401);

// ---- gravestones: three greys, taller than the town's (a stone reaches a person's waist), letters cut in, cracks and moss, most of them a little crooked ----
const S2ST=[['#a3a2ac','#84838f','#5c5b67'],['#9a9a9f','#7b7b83','#55555e'],['#a8a59f','#87847f','#5e5b58']];
function s2StTex(key,w,h,v,words,fn){const n=Math.floor(s2H(v,3)*3),m=Math.floor(s2H(v,9)*4),C=S2ST[n];return whTx('s2|gr|'+key+'|'+n+'|'+m+'|'+(words||''),w,h,(q,W_,H_)=>{q.clearRect(0,0,W_,H_);if(fn)fn(q,W_,H_,C);if(words)spPix(q,words,W_/2+.5,H_*.3,C[2],1,'c');
   // cracks and moss, by the spot
   if(m==1||m==3){q.strokeStyle='rgba(40,36,50,.55)';q.lineWidth=.8;q.beginPath();q.moveTo(W_*.7,0);q.lineTo(W_*.58,H_*.2);q.lineTo(W_*.72,H_*.38);q.lineTo(W_*.62,H_*.55);q.stroke()}
   if(m>=2){for(let i=0;i<9;i++)spR(q,'rgba(72,112,60,'+(.35+(i%3)*.12)+')',(i*7+m*3)%(W_-2),H_-2-(i*5)%Math.round(H_*.42),2,2)}})}
const s2Tilt=(v,k=.09)=>[(s2H(v,21)-.5)*2*k,(s2H(v,22)-.5)*k];
function s2Stone(v,o){const K=pvpKit(v,0),C=S2ST[Math.floor(s2H(v,3)*3)],[lx,ly]=s2Tilt(v,o.k);K.box(-o.bw/2,o.bw/2,-o.bd/2,o.bd/2,0,o.bh,C[0],C[1]);K.layer();
 s2Slab(K,o.P,-o.d/2,o.d/2,[C[1],C[2],C[1],C[0]],C[0],s2StTex(o.key,o.tw,o.th,v,o.words,o.cut),o.B);s2Lean(K,lx,ly);return K.done(o.H)}
const s2Arc=(w,h0,h1,r,n=7)=>{const P=[[-w,h0]];for(let i=0;i<=n;i++){const a=Math.PI*(1-i/n);P.push([Math.cos(a)*w,h1-r+Math.sin(a)*r])}P.push([w,h0]);return P},S2EP=['RIP','','RIP','1887','','R.I.P'];
function s2GRound(v){const w=S2EP[Math.floor(s2H(v,5)*6)];return s2Stone(v,{key:'rd',bw:27,bd:13,bh:5,d:7,P:s2Arc(10.5,5,45,10.5),B:[-10.5,10.5,5,45],tw:21,th:40,words:w,H:45,cut:(q,W_,H_,C)=>{q.strokeStyle=C[2];q.lineWidth=1;q.globalAlpha=.6;q.beginPath();q.arc(W_/2,W_/2,W_/2-2,Math.PI,0);q.lineTo(W_-2,H_-6);q.lineTo(2,H_-6);q.closePath();q.stroke();q.globalAlpha=1;for(const y of[.56,.66,.76])spR(q,C[2],W_*.22,H_*y,W_*.56,1);if(!w){spR(q,C[2],W_/2-1,H_*.16,2.4,H_*.28);spR(q,C[2],W_/2-4,H_*.23,8.4,2.2)}}})}
function s2GSmall(v){return s2Stone(v,{key:'sm',bw:21,bd:11,bh:4,d:6,P:[[-8.5,4],[-8.5,24],[-6,28],[6,28],[8.5,24],[8.5,4]],B:[-8.5,8.5,4,28],tw:17,th:24,H:28,k:.13,cut:(q,W_,H_,C)=>{spR(q,C[2],W_/2-1.3,4,2.6,14);spR(q,C[2],W_/2-5,8,10,2.6)}})}
function s2GWide(v){const w=['REST','FAMILY','BELOVED'][Math.floor(s2H(v,6)*3)];return s2Stone(v,{key:'wd',bw:43,bd:14,bh:5,d:8,k:.04,P:[[-18,5],[-18,26],[-13.5,31],[-9,35],[9,35],[13.5,31],[18,26],[18,5]],B:[-18,18,5,35],tw:36,th:30,words:w,H:35,cut:(q,W_,H_,C)=>{for(const[y,k]of[[.58,.6],[.7,.44],[.82,.52]])spR(q,C[2],W_*(1-k)/2,H_*y,W_*k,1.2)}})}
function s2GCross(v){const K=pvpKit(v,0),C=S2ST[Math.floor(s2H(v,3)*3)],[lx,ly]=s2Tilt(v,.07);K.box(-12,12,-7,7,0,5,C[0],C[1]).box(-8.5,8.5,-5,5,5,9.5,C[0],C[1]).layer();
 // the shaft, its arms with flared ends and the ring behind them
 K.box(-3.4,3.4,-2.8,2.8,9.5,56,C[0],C[1]).box(-12.5,12.5,-2.8,2.8,36,43,C[0],C[1]).box(-14.5,-11.5,-3.2,3.2,34.6,44.4,C[0],C[1]).box(11.5,14.5,-3.2,3.2,34.6,44.4,C[0],C[1]).box(-4.8,4.8,-3.2,3.2,54,58,C[0],C[1]);
 for(let i=0;i<8;i++){const a=i/8*6.283+.39,b=a+.785,r=8.2;K.rod([Math.cos(a)*r,-.4,39.5+Math.sin(a)*r],[Math.cos(b)*r,-.4,39.5+Math.sin(b)*r],2.2,C[1])}
 twPlate(K,whTx('s2|gc|'+C[0],11,11,q=>{spR(q,C[2],4.6,1,2,9);spR(q,C[2],1,4.6,9,2)}),-3.4,3.4,2.9,35,44,null,1);s2Lean(K,lx,ly);return K.done(58)}
function s2GObelisk(v){const K=pvpKit(v,0),C=S2ST[Math.floor(s2H(v,3)*3)],S=[C[0],C[1],C[2],C[1]],pl=s2StTex('ob',14,11,v,'',(q,W_,H_,c)=>{spR(q,c[2],2,2,W_-4,1.2);spR(q,c[2],4,5,W_-8,1.2);spR(q,c[2],3,8,W_-6,1.2)});
 K.box(-11,11,-11,11,0,5,C[0],C[1]).layer().box(-8.5,8.5,-8.5,8.5,5,19,C[0],C[1],{long:pl,end:pl}).box(-10,10,-10,10,19,22,C[0],C[1]).layer();twCone(K,0,0,8.6,22,5.2,72,4,S,Math.PI/4);K.layer();twCone(K,0,0,5.2,72,0,80,4,S,Math.PI/4);return K.done(80)}
function s2GAngel(v){const K=pvpKit(v,0),C=S2ST[Math.floor(s2H(v,3)*3)],[lx,ly]=s2Tilt(v,.05);K.box(-12,12,-8.5,8.5,0,5,C[0],C[1]).box(-9,9,-6.5,6.5,5,17,C[0],C[1],{pt:s2StTex('an',18,12,v,'',(q,W_,H_,c)=>{spR(q,c[2],3,3,W_-6,1.2);spR(q,c[2],5,6.5,W_-10,1.2)})}).box(-10.5,10.5,-7.5,7.5,17,19.5,C[0],C[1]).layer();
 K.box(-4.5,4.5,-3.6,3.6,19.5,66,C[0],C[1]).box(-14,14,-3.6,3.6,42,54,C[0],C[1]).box(-10,-8,-3.9,3.9,40,56,C[0],C[1]).box(8,10,-3.9,3.9,40,56,C[0],C[1]).box(-6.5,6.5,-4.4,4.4,64,69,C[0],C[1]);twPlate(K,whTx('s2|ga|'+C[0],9,9,q=>{q.strokeStyle=C[2];q.lineWidth=1.2;q.strokeRect(1,1,7,7);spR(q,C[2],4,2.5,1.2,4)}),-4,4,3.8,43.5,52.5,null,1);s2Lean(K,lx,ly);return K.done(69)}
// a ledger: a low slanting block, its words on the slope
function s2GSlab(v){const K=pvpKit(v,0),C=S2ST[Math.floor(s2H(v,3)*3)],{W3,V3}=K.Fr,tx=s2StTex('sl',26,14,v,'',(q,W_,H_,c)=>{q.strokeStyle=c[2];q.globalAlpha=.6;q.strokeRect(1.5,1.5,W_-3,H_-3);q.globalAlpha=1;spR(q,c[2],6,4,W_-12,1.3);spR(q,c[2],8,7,W_-16,1.3);spR(q,c[2],7,10,W_-14,1.3)});
 K.box(-16,16,-9,7,0,3.5,C[1],C[2]).layer();twExtr(K,[[-7.5,3.5],[6,3.5],[6,8.5],[-7.5,21]],-14,14,[C[2],C[1],C[0],C[2]],C[1],'s');K.F.push({P:[W3(-13,5.4,9.3),W3(13,5.4,9.3),W3(13,-7,20.8),W3(-13,-7,20.8)],n:V3(0,.68,.73),col:'rgba(0,0,0,0)',bare:1,tex:tx,O:W3(-13,-7,20.9),Ua:V3(26/tx.width,0,0),Va:[...V3(0,12.4/tx.height,0).slice(0,2),-11.5/tx.height]});
 K.hide([[-14,-7.5],[14,-7.5],[14,6],[-14,6]].map(p=>W3(p[0],p[1],0)),3.5,21);K.S.push({P:[[-14,-7.5],[14,-7.5],[14,-4],[-14,-4]].map(p=>W3(p[0],p[1],21)),lo:0});return K.done(21)}
// a wooden cross: two boards nailed together, weathered, crooked
function s2WCross(v){const K=pvpKit(v,0),W_=['#6e4d2e','#543a22'],[lx,ly]=s2Tilt(v,.1),bd=(w,h,sd)=>whTx('s2|wc|'+w+h+sd,w,h,q=>{spR(q,W_[0],0,0,w,h);for(let i=0;i<(w+h)/5;i++)spR(q,i%2?'#7f5c3a':'#5c3f26',(i*5+sd)%w,(i*7+sd*3)%h,w>h?5:1,w>h?1:5)});
 K.rod([-5,1,1.5],[5,-1,2],3,'#4a3826').layer().box(-2.6,2.6,-1.6,1.6,0,40,W_[0],W_[1],{pt:bd(5,40,1),nt:bd(5,40,2)}).box(-10.5,10.5,1.6,3.6,25,30.5,W_[0],W_[1],{pt:bd(21,6,3)});for(const s of[-1,1.2])K.box(s-.6,s+.6,3.6,4.2,27,28.4,'#b8b4ac','#8a8680');s2Lean(K,lx,ly*.6);return K.done(40)}

// ---- a stone post (statue): plinth, panelled shaft, a cap with a ball ----
function s2Post(v){const K=pvpKit(v,0),C=S2ST[0],pn=whTx('s2|sp',14,34,q=>{spR(q,C[1],0,0,14,34);q.strokeStyle=C[2];q.lineWidth=1;q.strokeRect(2.5,2.5,9,29);spR(q,C[0],3,3,1,28)});K.box(-9.5,9.5,-9.5,9.5,0,5,C[0],C[1]).layer().box(-7,7,-7,7,5,41,C[0],C[1],{long:pn,end:pn}).layer().box(-9,9,-9,9,41,46,C[0],C[1]).box(-5,5,-5,5,46,48.5,C[0],C[1]).layer().cyl(3.6,48.5,51,C[0],C[1],8).cyl(5,51,56,C[0],C[1],10).cyl(3.4,56,59,'#b6b5bf',C[1],8);return K.done(59)}
// ---- a wreath: a ring of fir twigs with berries and a red bow, lying propped up ----
function s2Wreath(v){const K=pvpKit(v,0),G=['#2f6d3a','#25562e','#387d44'],n=12;for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283,r=7.4,q=c=>[Math.cos(c)*r,Math.sin(c)*r*.94,3.2-Math.sin(c)*2.4];K.rod(q(a),q(b),4.6,G[i%3])}K.layer();for(let i=0;i<6;i++){const a=i/6*6.283+.3,s=Math.cos(a)*7.4,t=Math.sin(a)*7,h=5.4-Math.sin(a)*2.4;K.box(s-1,s+1,t-1,t+1,h,h+1.6,i%3?'#e0342c':'#f2c83a',i%3?'#a8221c':'#c09a20')}
 K.box(-3.6,-.6,5.6,8.4,2.4,5,'#d8322a','#9c1f1a').box(.6,3.6,5.6,8.4,2.4,5,'#d8322a','#9c1f1a').box(-.9,.9,5.8,8.6,2.6,5.6,'#f0564a','#b02820');return K.done(8)}
// ---- a coffin on the ground: six-sided, its lid with a cross ----
function s2Coffin(v){const K=pvpKit(v,0),c=twC(v.o,'#5a3a22'),lt=pcSh(c,1.22),dk=pcSh(c,.68),P=[[-6.5,-31],[6.5,-31],[14,-16],[8,31],[-8,31],[-14,-16]],gr=k=>P.map(p=>[p[0]*k,p[1]*(k*.985)]),lid=whTx('s2|cf|'+c,28,62,q=>{spR(q,c,0,0,28,62);for(let i=0;i<4;i++)spR(q,dk,3+i*7,0,1,62);for(let i=0;i<14;i++)spR(q,i%2?lt:dk,(i*11)%26,(i*17)%58,1,5);spR(q,'#d8c070',12.6,12,2.8,20);spR(q,'#d8c070',8,17,12,2.8);spR(q,'#8a7434',12.6,31,2.8,1)});
 s2Prism(K,P,0,13,dk,[c,dk,c,dk,c,dk]);K.layer();s2Prism(K,gr(1.08),13,16.5,lt,[lt,c,lt,c,lt,c]);K.layer();s2Prism(K,gr(.86),16.5,18.5,c,[c,dk,c,dk,c,dk],lid);for(const s of[-1,1])for(const t of[-18,2,20])K.box(s*(t<-10?13.6:t<10?12:10)-1,s*(t<-10?13.6:t<10?12:10)+1,t-3,t+3,6,8.4,'#d8c070','#a08a3c');return K.done(18.5)}
// ---- a lantern on a stake: an iron cage with a flame, a hook over it ----
function s2Lantern(v){const K=pvpKit(v,0),I='#33353f',D='#1e2027',pane=whTx('s2|ln',8,11,q=>{spR(q,D,0,0,8,11);spR(q,'#ffb84a',1,1,6,9);spR(q,'#fff0b8',2.4,3,3.2,6);spR(q,D,3.7,0,.7,11)});K.box(-3,3,-3,3,0,1.6,'#4a3a28','#3a2c1e').rod([0,0,1],[0,0,29],2.6,'#5a4028').layer().box(-5,5,-5,5,29,31,I,D).box(-4,4,-4,4,31,42,'#ffcf70',D,{long:pane,end:pane}).layer().box(-5.2,5.2,-5.2,5.2,42,43.6,I,D);twCone(K,0,0,5.6,43.6,1.4,48.5,4,[I,D],Math.PI/4);K.rod([-2,0,48.5],[0,0,51.5],.9,I).rod([2,0,48.5],[0,0,51.5],.9,I);return tpLit(K.done(51.5),K,[[0,0,36.5,'#ffcf80',24]])}
// ---- a log to sit on: bark, sawn ends with rings ----
function s2Log(v){const K=pvpKit(v,0),B=['#6e4d2e','#5d4026','#7a5634','#4e3620'],r=6.4;twExtr(K,twOct(0,r,r),-15,15,B,'#c89a62','s');const{W3,V3}=K.Fr;for(const sg of[-1,1])for(const[k,c]of[[.7,'#b38250'],[.36,'#8f6438']])K.F.push({P:twOct(0,r,r*k).map(q=>W3(sg*15.1,q[0],q[1])),n:V3(sg,0,0),col:c});K.rod([4,2,r*1.6],[7,4,r*2.3],2,B[1]);K.S.push({P:[[-15,-r],[15,-r],[15,r],[-15,r]].map(p=>W3(p[0],p[1],r*2)),lo:0});K.hide([[-15,-r],[15,-r],[15,r],[-15,r]].map(p=>W3(p[0],p[1],0)),0,r*2);return K.done(r*2.3)}
// ---- a broom, leaning back on whatever is behind it ----
function s2Broom(v){const K=pvpKit(v,0);K.rod([0,.5,12],[0,-5,62],1.9,'#7a5232');for(let i=-2;i<=2;i++)K.rod([i*.6,.4,13],[i*2.2,2.6,0],2.3,i%2?'#c89a3a':'#e0b856');K.box(-2.4,2.4,-.9,1.9,10.6,14,'#6a3a7a','#4e2a5a');return K.done(62)}
// ---- broken stones ----
function s2Rubble(v){const K=pvpKit(v,0),C=[['#a8a294','#7e786c'],['#8f897d','#68635a'],['#b4aea0','#89837a']];[[-10,-2,8,5,8],[5,-4,7,5,12],[13,1,5,4,6],[-2,3,6,3.4,5.5],[-15,3,3,2.4,3.6],[8,4,3,2.2,3.4],[0,-5,4,3,9]].forEach(([s,t,a,b,h],i)=>{const c=C[Math.floor(s2H(v,i)*3)],k=(s2H(v,i+9)-.5)*3;s2Prism(K,[[s-a,t-b+k],[s+a*.7,t-b],[s+a,t+b*.6],[s+a*.2,t+b],[s-a*.9,t+b*.7]],0,h,c[0],[c[1],c[0],c[1],pcSh(c[1],.86),c[1]])});return K.done(12)}
// ---- a well: a round stone wall, dark water, two posts with a little shingled roof, the crank, rope and bucket ----
function s2Well(v){const K=pvpKit(v,0),C=S2ST[2],WD='#6a4a2c',WL='#8a6440',DK='#4c3420';K.disc(13.5,7,'#0e1a26',16).disc(8,7.2,'#1c3850',12);for(let r=0;r<3;r++){for(let i=0;i<12;i++){const a=(i+(r%2)*.5)/12*6.283,b=a+.5236,c=C[(i+r)%3==0?1:(i*5+r)%4==0?2:0];K.ring(14,19,r*8,r*8+7.6,r==2?pcSh(c,1.1):c,c==C[2]?C[1]:c,a+.03,b-.03,2)}}K.layer().ring(13,20.5,23.6,27,C[0],C[1],0,Math.PI*2,14);
 K.layer();for(const s of[-17,17])K.box(s-2,s+2,-2,2,20,70,WL,WD);K.rod([-17,0,50],[22,0,50],3,DK).rod([22,0,50],[22,0,42],1.6,'#3a3d46').rod([22,0,42],[26,0,42],1.6,'#3a3d46').rod([0,0,50],[0,0,36],1,'#c8b48a').ring(3.4,4.6,28,36,'#8a6440','#6a4a2c',0,Math.PI*2,8);
 K.layer();twExtr(K,[[-17,66],[-15.5,68.5],[0,84],[15.5,68.5],[17,66],[0,81]],-24,24,[DK,WL,WD,DK,DK,DK],WD,'s');for(const s of[-12,0,12])K.rod([s,-16,68],[s,0,83.6],.8,DK).rod([s,16,68],[s,0,83.6],.8,DK);K.S.push({P:[[-24,-17],[24,-17],[24,17],[-24,17]].map(p=>K.Fr.W3(p[0],p[1],75)),lo:66});return K.done(84)}
// ---- a round table: a turned foot, a bottle, a sheet of paper, a candle end ----
function s2RTable(v){const K=pvpKit(v,0),T='#8a5f36',D='#5e3f24';for(let i=0;i<4;i++){const a=i*1.571+.78;K.rod([0,0,6],[Math.cos(a)*11,Math.sin(a)*10,1.4],2.6,D)}K.cyl(2.8,4,23,D,D,8).layer().cyl(17,23,26,T,'#6c4828',14).disc(14.6,26.2,'#966a3e',14);K.layer().box(-10,-3,-6,2,26.3,26.7,'#ece6d2','#cfc8b4').cylAt(6,-4,2,26.2,33,'#2f6a42','#24543a',7).cylAt(6,-4,.9,33,37,'#2f6a42','#24543a',6).cylAt(4,6,1.4,26.2,29.5,'#f2eede','#d8d2c0',6);return K.done(37)}
// ---- two jerry cans side by side ----
function s2Fuel(v){const K=pvpKit(v,0),c=twC(v.o,'#56613e'),dk=pcSh(c,.7),lt=pcSh(c,1.2),sd=whTx('s2|fu|'+c,16,22,q=>{spR(q,c,0,0,16,22);q.strokeStyle=dk;q.lineWidth=1.4;q.strokeRect(2,2,12,18);q.beginPath();q.moveTo(3,4);q.lineTo(13,18);q.moveTo(13,4);q.lineTo(3,18);q.stroke();spR(q,lt,1,0,1,22)});
 for(const s of[-9.5,9.5]){K.box(s-8,s+8,-5,5,0,23,lt,dk,{long:sd}).layer();K.rod([s-6,0,23],[s-6,0,27],1.6,dk).rod([s+3,0,23],[s+3,0,27],1.6,dk);for(const t of[-2.6,0,2.6])K.rod([s-6,t,27],[s+3,t,27],1.5,c);K.cylAt(s+5.8,0,2.2,23,26.4,'#8a8f9a','#5a5e68',8).layer()}return K.done(28)}
// ---- a dry shrub: a few bare twigs ----
function s2Shrub(v){const K=pvpKit(v,0),C=['#5a4634','#46362a','#6b553f'];for(let i=0;i<6;i++){const a=i/6*6.283+s2H(v,i)*.8,l=7+s2H(v,i+7)*5,h=11+s2H(v,i+14)*10,p=[Math.cos(a)*l*.45,Math.sin(a)*l*.35,h*.55],q=[Math.cos(a)*l,Math.sin(a)*l*.8,h];K.rod([0,0,0],p,1.9,C[i%3]).rod(p,q,1.3,C[(i+1)%3]).rod(p,[p[0]*1.5+(s2H(v,i+3)-.5)*6,p[1]*1.4-2,h*.95],1.1,C[(i+2)%3])}return K.done(21)}
// (of its forty limbs only the largest hide people, and the upright trunk was not among them: whoever stood behind it was drawn over its foot. The trunk and the limb that carries on
// from it hide them, here)
function s2Bole(M){if(!M||!M.RX)return M;const A=M.RX.filter(b=>b.A&&Math.min(b.A[2],b.B[2])<1).sort((a,b)=>b.w-a.w)[0];if(!A)return M;const nx=M.RX.find(b=>b!==A&&b.A&&Math.hypot(b.A[0]-A.B[0],b.A[1]-A.B[1],b.A[2]-A.B[2])<.1&&b.w>A.w*.7),H_=typeof M.HX=='function'?M.HX():M.HX||[];
 M.HX=H_.concat([A,nx].filter(Boolean).map(b=>{const w=b.w/2,x0=Math.min(b.A[0],b.B[0])-w,x1=Math.max(b.A[0],b.B[0])+w,y0=Math.min(b.A[1],b.B[1])-w,y1=Math.max(b.A[1],b.B[1])+w,Q=[];for(const p of[b.A,b.B])for(const[i,j]of[[-w,-w],[w,-w],[w,w],[-w,w]])Q.push([p[0]+i,p[1]+j,p[2]]);return{P:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],h0:Math.min(b.A[2],b.B[2]),h1:Math.max(b.A[2],b.B[2]),Q}}));return M}
// ---- a bare tree: roots, a bent trunk, limbs that fork (H how tall, w the trunk's width, n how many times it forks, sp how wide it spreads) ----
function s2Bare(v,o){const K=pvpKit(v,0),R=i=>s2H(v,i+(o.sd||0)),C=o.c||['#4c3e36','#3c312b','#584840'],nz=d=>{const l=Math.hypot(...d)||1;return d.map(x=>x/l)},
  // a limb; twigs are four thin faces that hide nobody
  rod=(a,b,w,c)=>{if(w>=2.4)return K.rod(a,b,w,c);const A=K.Fr.W3(...a),B=K.Fr.W3(...b);K.F.push(...pvvRod(A,B,w,c).slice(0,4));if(w>1.4)K.S.push({A,B,w})};let id=0;
 for(let i=0;i<4;i++){const a=i*1.571+R(i)*1.1;K.rod([0,0,o.w*1.1],[Math.cos(a)*o.w*1.7,Math.sin(a)*o.w*1.4,0],o.w*.5,C[1])}
 const br=(p,d,L_,w,k)=>{const m=[p[0]+d[0]*L_*.55,p[1]+d[1]*L_*.55,p[2]+d[2]*L_*.55],j=++id,d2=nz([d[0]+(R(j*3)-.5)*.35,d[1]+(R(j*3+1)-.5)*.3,d[2]]),q=[m[0]+d2[0]*L_*.45,m[1]+d2[1]*L_*.45,m[2]+d2[2]*L_*.45];if(k>2)rod(p,q,w*.92,C[k%3]);else{rod(p,m,w,C[k%3]);rod(m,q,w*.84,C[(k+(d[0]>0?1:0))%3])}
  if(k>=o.n)return;const nb=k==0?3:R(j*5)<.72?2:3,a0=R(j*7)*6.283;for(let i=0;i<nb;i++){const a=a0+i/nb*6.283+(R(j*11+i)-.5)*.7,e=o.sp*(.75+R(j*13+i)*.5);br(q,nz([d2[0]+Math.cos(a)*e,d2[1]+Math.sin(a)*e*.8,d2[2]*(.75+R(j*17+i)*.3)]),L_*(.62+R(j*19+i)*.16),w*(k==0?.6:.64),k+1)}
  // a limb from the trunk's side, lower down
  if(k==0){const a=a0+1.2;br([p[0]+d[0]*L_*.6,p[1]+d[1]*L_*.6,p[2]+d[2]*L_*.6],nz([Math.cos(a)*1.1,Math.sin(a)*.8,.7]),L_*.5,w*.42,Math.max(1,o.n-1))}};
 br([0,0,0],nz([(R(31)-.5)*.26,(R(32)-.5)*.2,1]),o.H*.36,o.w,0);let z=0;for(const f of K.F)for(const p of f.P)z=Math.max(z,p[2]);return s2Bole(K.done(z))}
const S2ALL=['highway','graveyard','mansion','forest','foundry'],S2POST=(r=4)=>({b:[-r,-r*2,r,1],s:1});
const S2SHARE={g_round:[s2GRound,4],g_small:[s2GSmall,4],g_wide:[s2GWide,5],g_cross:[s2GCross,6],g_obelisk:[s2GObelisk,10],g_angel:[s2GAngel,7],g_slab:[s2GSlab,6],cross:[s2WCross,2,{b:[-4,-4,4,2]}],
 statue:[s2Post,9],wreath:[s2Wreath,8],coffin:[s2Coffin,34,{b:[-14,-64,14,-3]}],lantern:[s2Lantern,3,S2POST(3)],log:[s2Log,6,{b:[-15,-12,15,0]}],broom:[s2Broom,3],rubble:[s2Rubble,6,{b:[-17,-12,16,0],so:1}],
 well:[s2Well,20,{c:[0,-20,20]}],rtable:[s2RTable,14,{c:[0,-14,16],so:1}],fuel:[s2Fuel,6,{b:[-18,-11,18,0],so:1}],dead:[s2Shrub,3],
 baretree:[v=>s2Bare(v,{H:104,w:6.4,n:3,sp:.62}),3,S2POST(4)],deadtree:[v=>s2Bare(v,{H:150,w:8.6,n:3,sp:.66,c:['#5e4634','#4a3626','#6c523c']}),4,S2POST(5)],deadtwist:[v=>s2Bare(v,{H:196,w:12,n:4,sp:.6}),5,S2POST(7)]};
s2Own(S2ALL,S2SHARE);
PVTREEO.deadtree=new Set([...PVTREEO.deadtree||[]].filter(m=>!S2SET.has(m)));   // (a real tree of limbs here, not its leaning picture)
for(const n of S2ALL){const T=TPLTM['builtin-'+n]||(TPLTM['builtin-'+n]={});T.lantern=[{dx:0,dy:-2,r:64,c:'#ffd27a',i:1,f:'flk'}]}
// (a real canvas, one that gives its pixels back: the tests' stand-in doesn't)
let S2PIC=null;function s2Pic(){if(S2PIC===null){try{const q=document.createElement('canvas').getContext('2d');S2PIC=!!(q&&q.getImageData)}catch(e){S2PIC=false}}return S2PIC}
// ================= covered bodies =================
// Covered up they are flat pictures on the ground on the other maps; on these five a body under its sheet and a zipped bag have their shape. Low: people step over them.
// A soft long shape from its cross-sections S [place along it, half its width, how high]; tx: its picture from above, 72 by 28 (one px a unit, its middle on the piece's)
function s2Loft(K,S,tx,col){const{W3,V3}=K.Fr,Q=[[-1,0],[-.72,.78],[0,1],[.72,.78],[1,0]],at=(i,j)=>[S[i][0],Q[j][0]*S[i][1],Q[j][1]*S[i][2]];
 // (its outline in its own colour first, so that the road doesn't show in the seams between its faces)
 for(const[k,z]of[[1,0],[.72,.78]])K.F.push({P:S.map(p=>W3(p[0],-p[1]*k,p[2]*z)).concat(S.slice().reverse().map(p=>W3(p[0],p[1]*k,p[2]*z))),n:[0,0,1],col:pcSh(col,.93)});K.layer();
 for(let i=0;i+1<S.length;i++)for(let j=0;j+1<Q.length;j++){const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1),u=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],w=[d[0]-b[0],d[1]-b[1],d[2]-b[2]];let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)||1;n=n.map(x=>x/l);if(n[2]<0)n=n.map(x=>-x);if(n[2]<.12)n[2]=.12;
  const zs=-n[0]/n[2],zt=-n[1]/n[2],m=[(a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+b[2]+c[2]+d[2])/4],o=[-36,-14];
  // (its light baked into the picture: no outline round each face, it is cloth)
  const N=V3(...n),lit=(N[0]*-.5+N[1]*-.25+N[2]*.83),k=Math.max(0,Math.min(.48,Math.round((.96-lit)*.7/.06)*.06));K.F.push({P:[a,b,c,d].map(p=>W3(...p)),n:N,col,bare:1,tex:k?pvvShadeTex(tx,k):tx,O:W3(o[0],o[1],m[2]+(o[0]-m[0])*zs+(o[1]-m[1])*zt),Ua:[...V3(1,0,0).slice(0,2),zs],Va:[...V3(0,1,0).slice(0,2),zt]})}
 K.S.push({P:S.map(s=>W3(s[0],-s[1]*.8,s[2]*.6)).concat(S.slice().reverse().map(s=>W3(s[0],s[1]*.8,s[2]*.6))),lo:0});return K}
const S2BODY={sheetbody:v=>{const K=pvpKit(v,0),k=Math.floor(s2H(v,2)*3),tx=whTx('s2|sheet'+k,72,28,(q,w,h)=>{spR(q,'#ebe9e3',0,0,w,h);for(const[x,l]of[[17,14],[27,18],[38,16],[48,14],[57,12]]){spR(q,'#cbc9c2',x+(k*3)%4,h/2-l/2,1.4,l);spR(q,'#fbfaf6',x+1.6+(k*3)%4,h/2-l/2,1,l)}spR(q,'#d3d1ca',12,h-6,52,1.2);spR(q,'#d3d1ca',14,5,46,1);
   const b=(x,y,r,a)=>{for(const[e,c]of[[1,'rgba(150,34,38,'+a*.6+')'],[.66,'rgba(122,20,26,'+a+')']]){q.fillStyle=c;q.beginPath();for(let i=0;i<=11;i++){const t=i/11*6.2832,R=r*e*(.78+.42*pvHash(i%11,k+Math.round(x),57));q.lineTo(x+Math.cos(t)*R*1.25,y+Math.sin(t)*R)}q.fill()}};b(31+k*2,14,6,.75);b(12.5,13,3.4,.6)});
  return s2Loft(K,[[-32,2,.4],[-29,6.6,7.4],[-24,8.2,10.8],[-18.5,8,8.6],[-10,12.2,10.8],[3,12.2,11],[16,10,8],[26,9.4,8],[31,8.2,10.8],[34.6,4,.4]],tx,'#ebe9e3').done(11)},
 bodybag:v=>{const K=pvpKit(v,0),tx=whTx('s2|bbag',72,28,(q,w,h)=>{spR(q,'#2f3238',0,0,w,h);spR(q,'#3f434b',6,7,60,1.4);spR(q,'#1c1e22',5,20,62,1.2);for(const x of[20,33,47,58]){spR(q,'#23252a',x,5,1.4,18);spR(q,'#4a4e57',x+1.6,6,.9,8)}spR(q,'#15161a',7,12.6,58,2.8);spR(q,'#a2a8b0',7,13.5,58,1);spR(q,'#e0e4e8',62,12.4,3,3);spR(q,'#d8d4c4',24,16.6,9,4.6);spR(q,'#8a3a34',25,17.6,5,1)});
  s2Loft(K,[[-34,2.4,.4],[-30,8,7],[-22,10,9.6],[-6,11.6,10.6],[12,10.4,8.8],[27,8.8,7.8],[33.6,3,.4]],tx,'#2f3238').layer();for(const s of[-16,14])for(const t of[-1,1])K.rod([s-4,t*10.4,3],[s-3,t*13,1.6],1.3,'#8a3a34').rod([s-3,t*13,1.6],[s+3,t*13,1.6],1.3,'#8a3a34').rod([s+3,t*13,1.6],[s+4,t*10.4,3],1.3,'#8a3a34');return K.done(11)}};
const S2BSET=new Set(S2MAPS);   // the maps that have them (Section 3 adds its own)
{const dd=cmDecDraw;cmDecDraw=function(g,o){const f=PVPQ&&o&&S2BODY[o.dc];if(f&&PVMD&&S2BSET.has(PVMD.id)&&s2Pic()){try{const M=f({x:o.x,y:o.y,a:(o.r||0)*Math.PI/180,o});M.low=1;if(pvpQueue(g,M))return}catch(e){}}return dd(g,o)}}
// ---- the night on top of a flat roof (for a map's CMLWALL, kit-lighting.js): the lamps in the yard shine on the ground that the roof is drawn over, not on the roof. It gets the
// night's own colour back, as much as the roof is there; sky: light from the rooms below in its skylights ----
function s2RoofNight(q,amb,sky){const V=HS.PV;if(!V||!V.PR)return;const pr=V.PR,P=L=>{q.beginPath();L.forEach((p,i)=>{const w=pr(p[0],p[1],p[2]);if(i)q.lineTo(w[0],w[1]);else q.moveTo(w[0],w[1])});q.closePath();q.fill()};
 for(const r of V.R){if(!r.flat||r.op||!(r.a>.01))continue;const[x0,y0,x1,y1]=r.box,h=r.he,t=h+(r.ph||0);q.globalAlpha=r.a;q.fillStyle=amb;P([[x0,y0,t],[x1,y0,t],[x1,y1,h],[x0,y1,h]]);
  if(sky)for(const f of r.RT||[])if(f.o&&f.o.k=='sky'){q.globalAlpha=r.a*.8;q.fillStyle=sky;P([[f.x+3,f.y+3,h+8],[f.x+f.w-3,f.y+3,h+8],[f.x+f.w-3,f.y+f.h-3,h+8],[f.x+3,f.y+f.h-3,h+8]])}}
 q.globalAlpha=1}
// ---- the semi (vehicle semi): a trailer and its cab in one, each sorting for itself ----
s2Veh('semi',v=>{const at=(d,L,W_,o)=>({...v,...o,x:v.x+Math.cos(v.a)*d,y:v.y+Math.sin(v.a)*d,L,W:W_}),T=whTrailer(at(-35,222,48,{k:'trailer'})),C=PVVK.cab(at(113,66,46,{k:'cab',c:v.cc||['#c0392b','#2f6fd0','#d8d8d4','#26262c','#2f8a4a'][Math.floor((v.x*3)%5)]}));T.also=[C];return T});
