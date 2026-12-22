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
