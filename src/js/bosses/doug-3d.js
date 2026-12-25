//# bosses/doug-3d.js — a small renderer with depth for every pixel, for machines that bend: parts that turn on parts that turn (the foreman's excavator; any other one: dugMesh, dug3Draw) (Dec 24, 2026)
// The map's own models are painted face by face, the farthest first. That is right for a box and wrong for an arm with three joints that reaches over its own cab and down to the ground on the other
// side. Here every pixel knows how near it is to the camera, so nothing of it can ever be in the wrong order, at any angle. What comes with that:
//   light      from the map's sun (the way its shadows fall, PVSK), however the part is turned; the machine throws its own shadow on itself (the arm's over the cab) and on the ground
//   lines      round it, where one part stands before another, along its edges: drawn from the depth itself
//   two layers what is low (0) and what reaches over other things (1), so that the map's pieces can come between them (dug3Layer)
//   people     cut to the pixel where a part of it is nearer to the camera than they are (dugMask), under the arm, behind the house, before the tracks
// It paints at the canvas' own pixels. A machine of 600 x 400 px takes 3 to 5 ms on a slow computer without a graphics card.
//
// The camera is the map's (world/perspective.js): from (c.x, c.y) on the ground, Z up, straight down. A point h up is drawn at c + (p - c) · s with s = 1 / (1 - h / Z). s is also the depth: along a ray from
// the camera it grows towards it, and on any flat face it is linear on the screen.
// A matrix is [a b c  d e f  g h i  x y z]: a point (s, t, h) of a part, s forward, t to the right, h up → the map (x east, y south, h up)
const DUGI=[1,0,0,0,1,0,0,0,1,0,0,0];
const dugMul=(A,B)=>[A[0]*B[0]+A[1]*B[3]+A[2]*B[6],A[0]*B[1]+A[1]*B[4]+A[2]*B[7],A[0]*B[2]+A[1]*B[5]+A[2]*B[8],
 A[3]*B[0]+A[4]*B[3]+A[5]*B[6],A[3]*B[1]+A[4]*B[4]+A[5]*B[7],A[3]*B[2]+A[4]*B[5]+A[5]*B[8],
 A[6]*B[0]+A[7]*B[3]+A[8]*B[6],A[6]*B[1]+A[7]*B[4]+A[8]*B[7],A[6]*B[2]+A[7]*B[5]+A[8]*B[8],
 A[0]*B[9]+A[1]*B[10]+A[2]*B[11]+A[9],A[3]*B[9]+A[4]*B[10]+A[5]*B[11]+A[10],A[6]*B[9]+A[7]*B[10]+A[8]*B[11]+A[11]];
const dugMove=(x,y,z)=>[1,0,0,0,1,0,0,0,1,x,y,z];
const dugYaw=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,-s,0,s,c,0,0,0,1,0,0,0]};   // turned about the upright axis, as headings are
const dugPit=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,1,0,s,0,c,0,0,0]};   // its nose goes up
const dugRol=a=>{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,c,-s,0,s,c,0,0,0]};   // its right side goes up
const dugPt=(M,s,t,h)=>[M[0]*s+M[1]*t+M[2]*h+M[9],M[3]*s+M[4]*t+M[5]*h+M[10],M[6]*s+M[7]*t+M[8]*h+M[11]];
const dugChain=(...L)=>L.reduce(dugMul);
// a part whose own s axis runs from A to B (both on the map): hydraulic rams, chains
const dugFrom=(A,B)=>{const u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=Math.hypot(...u)||1,a=u[0]/l,b=u[1]/l,c=u[2]/l,d=Math.hypot(a,b),p=d<1e-4?1:a/d,q=d<1e-4?0:b/d;return[a,-q,-p*c,b,p,-q*c,c,0,d,A[0],A[1],A[2]]};

// ================= pictures on faces =================
const DUGTX={};const dugRGB=c=>{const n=parseInt(String(c).slice(1),16)||0;return(0xff000000|(n&255)<<16|(n>>8&255)<<8|n>>16&255)>>>0};
// a picture painted once: {w, h, P: its pixels, S: the same in each shade of light}
function dugTx(key,w,h,fn){let T=DUGTX[key];if(T)return T;const c=pvvMk(w,h,fn),q=c.getContext('2d');let D=null;try{D=q.getImageData(0,0,c.width,c.height)}catch(e){}if(!D||!D.data||!D.data.length)return DUGTX[key]={w:1,h:1,P:new Uint32Array([0xff808080]),S:[]};
 const P=new Uint32Array(D.data.buffer.slice(0));T={w:c.width,h:c.height,P,S:[]};c.width=c.height=0;return DUGTX[key]=T}
// shades: DUGLV is the picture as painted; below it darker (a little towards blue), above it lighter
const DUGLV=20,DUGSH=(()=>{const L=[];for(let i=0;i<=28;i++){const k=i/DUGLV,T=[new Uint8Array(256),new Uint8Array(256),new Uint8Array(256)];for(let v=0;v<256;v++)for(let c=0;c<3;c++){const d=k<1?v*k+[14,13,26][c]*(1-k)*(1-k)*.9:v+(255-v)*(k-1)*.8;T[c][v]=Math.max(0,Math.min(255,Math.round(d)))}L.push(T)}return L})();
const dugShade=(p,l)=>{const T=DUGSH[l];return(p&0xff000000|T[2][p>>>16&255]<<16|T[1][p>>>8&255]<<8|T[0][p&255])>>>0};
const dugTxAt=(T,l)=>{let S=T.S[l];if(!S){S=T.S[l]=new Uint32Array(T.P.length);for(let i=0;i<S.length;i++)S[i]=dugShade(T.P[i],l)}return S};

// ================= parts =================
// dugMesh(K => { … }) → a part: {V: its corners, F: its faces, …}. The kit K:
//   K.box(s0, s1, t0, t1, h0, h1, colour | {t top, b under, s sides, f front, k back, l left (−t), r right (+t); 0: open there}, {T: {the same letters: pictures; x both sides, y both ends}, em: shines by itself})
//   K.prism('t' | 'h' | 's', outline, from, to, colour, {rim, T: a picture over the outline's box, on both ends, Tr: along the rim, sm: rounded, no lines on the rim})   an outline pushed along that axis
//   K.cyl(A, B, r0, r1, n, colour, {cap})   K.ball(c, r, colour, {n, m, half: only the upper half, sq: how flat})   K.face(corners, normal, colour, o)   K.at(M, fn): what fn adds, moved by a matrix
function dugMesh(fn){const V=[],F=[];let gid=1,MX=null;const put=p=>{if(MX)p=dugPt(MX,p[0],p[1],p[2]);V.push(p[0],p[1],p[2])},nrm=n=>{const l=Math.hypot(n[0],n[1],n[2])||1;return[n[0]/l,n[1]/l,n[2]/l]},rot=n=>MX?[MX[0]*n[0]+MX[1]*n[1]+MX[2]*n[2],MX[3]*n[0]+MX[4]*n[1]+MX[5]*n[2],MX[6]*n[0]+MX[7]*n[1]+MX[8]*n[2]]:n;
 // o: {T picture (or [one for each mood]), O, U, V: where its top left corner is, how it runs right and down over its whole width and height; g: faces with the same g have no line between them; em, gl: a pane, two: seen from both sides (bk: the colour behind), lv: always this bright (DUGLV: as painted)}
 const face=(P,n,c,o={})=>{n=nrm(rot(n));const i=V.length/3;for(const p of P)put(p);const f={i,k:P.length,a:n[0],b:n[1],c:n[2],col:typeof c=='string'?dugRGB(c):c,T:null,g:o.g||gid++,em:o.em||0,gl:o.gl||0,two:o.two||0,lv:o.lv||0,bk:o.bk==null?null:dugRGB(o.bk)};
  if(o.T){const T=Array.isArray(o.T)?o.T:[o.T],O=MX?dugPt(MX,...o.O):o.O,u=rot(o.U),v=rot(o.V),a=u[0]*u[0]+u[1]*u[1]+u[2]*u[2]||1,b=v[0]*v[0]+v[1]*v[1]+v[2]*v[2]||1,w=T[0].w,h=T[0].h;f.T=T;f.u=[u[0]*w/a,u[1]*w/a,u[2]*w/a];f.v=[v[0]*h/b,v[1]*h/b,v[2]*h/b];f.u.push(-(O[0]*f.u[0]+O[1]*f.u[1]+O[2]*f.u[2]));f.v.push(-(O[0]*f.v[0]+O[1]*f.v[1]+O[2]*f.v[2]))}F.push(f);return K};
 const K={face,grp:()=>gid++,
  at(M,f){const m0=MX;MX=m0?dugMul(m0,M):M;f(K);MX=m0;return K},
  box(s0,s1,t0,t1,h0,h1,c,o={}){const C=typeof c=='string'?{s:c}:c,T=o.T||{},q=(k,d)=>C[k]||C[d]||C.s,e={em:o.em,gl:o.gl},f=(k,d,P,n,O,U,W_)=>{const t=T[k]||(d&&T[d]);face(P,n,q(k,d),t?{T:t,O,U,V:W_,...e}:e)},a=s1-s0,b=t1-t0,h=h1-h0;
   if(C.t!==0)f('t',0,[[s0,t0,h1],[s1,t0,h1],[s1,t1,h1],[s0,t1,h1]],[0,0,1],[s0,t0,h1],[a,0,0],[0,b,0]);if(C.b!==0)f('b',0,[[s0,t0,h0],[s1,t0,h0],[s1,t1,h0],[s0,t1,h0]],[0,0,-1],[s0,t1,h0],[a,0,0],[0,-b,0]);
   if(C.r!==0)f('r','x',[[s0,t1,h0],[s1,t1,h0],[s1,t1,h1],[s0,t1,h1]],[0,1,0],[s0,t1,h1],[a,0,0],[0,0,-h]);if(C.l!==0)f('l','x',[[s0,t0,h0],[s1,t0,h0],[s1,t0,h1],[s0,t0,h1]],[0,-1,0],[s1,t0,h1],[-a,0,0],[0,0,-h]);
   if(C.f!==0)f('f','y',[[s1,t0,h0],[s1,t1,h0],[s1,t1,h1],[s1,t0,h1]],[1,0,0],[s1,t1,h1],[0,-b,0],[0,0,-h]);if(C.k!==0)f('k','y',[[s0,t0,h0],[s0,t1,h0],[s0,t1,h1],[s0,t0,h1]],[-1,0,0],[s0,t0,h1],[0,b,0],[0,0,-h]);return K},
  prism(ax,P,a,b,c,o={}){const at=ax=='t'?(p,w)=>[p[0],w,p[1]]:ax=='h'?(p,w)=>[p[0],p[1],w]:(p,w)=>[w,p[0],p[1]],nn=(x,y,w)=>ax=='t'?[x,w,y]:ax=='h'?[x,y,w]:[w,x,y];let A=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];A+=p[0]*q[1]-q[0]*p[1]});const sg=A>0?1:-1;
   let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
   for(const[w,s]of[[a,-1],[b,1]]){if(o.cap===0||s<0&&o.capA===0||s>0&&o.capB===0)continue;const g=gid++,T=s<0?o.Ta||o.T:o.Tb||o.T,fl=ax=='t'&&s<0&&!o.nofl,down=ax=='h'?1:-1;/* (upright pictures: their top is where the second number is greatest) */const e={g,em:o.em};if(T){e.T=T;const d=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]];e.O=at([fl?x1:x0,down>0?y0:y1],w);e.U=d(at([fl?x0:x1,down>0?y0:y1],w),e.O);e.V=d(at([fl?x1:x0,down>0?y1:y0],w),e.O)}for(const t of dugEars(P,sg))face(t.map(p=>at(p,w)),nn(0,0,s),o.capc||c,e)}
   const g=o.sm?gid++:0;if(o.rim!==0)P.forEach((p,i)=>{const q=P[(i+1)%P.length],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy);if(l<.01||o.skip&&o.skip.includes(i))return;const e={g:g||gid++,em:o.em};if(o.Tr){const d=(p_,q_)=>[p_[0]-q_[0],p_[1]-q_[1],p_[2]-q_[2]];e.T=o.Tr;e.O=at(p,a);e.U=d(at(p,b),e.O);e.V=d(at(q,a),e.O)}face([at(p,a),at(q,a),at(q,b),at(p,b)],nn(dy*sg/l,-dx*sg/l,0),Array.isArray(o.rim)?o.rim[i%o.rim.length]||c:o.rim||c,e)});return K},
  cyl(A,B,r0,r1,n,c,o={}){const M=dugFrom(A,B),L=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]),g=o.lines?0:gid++,k=(r0-r1)/(L||1),e=o.cap||c,P=(r,s,i)=>dugPt(M,s,Math.cos(i/n*6.2832)*r,Math.sin(i/n*6.2832)*r),N=(x,y,z)=>[M[0]*x+M[1]*y+M[2]*z,M[3]*x+M[4]*y+M[5]*z,M[6]*x+M[7]*y+M[8]*z];
   for(let i=0;i<n;i++){const m=(i+.5)/n*6.2832;face([P(r0,0,i),P(r0,0,i+1),P(r1,L,i+1),P(r1,L,i)],N(k,Math.cos(m),Math.sin(m)),Array.isArray(c)?c[i%c.length]:c,{g:g||gid++,em:o.em})}
   if(r0>.4&&o.capA!==0)face(Array.from({length:n},(_,i)=>P(r0,0,i)),N(-1,0,0),Array.isArray(e)?e[0]:e,{em:o.em});if(r1>.4&&o.capB!==0)face(Array.from({length:n},(_,i)=>P(r1,L,i)),N(1,0,0),o.capb||(Array.isArray(e)?e[0]:e),{em:o.em});return K},
  ball(c,r,col,o={}){const n=o.n||10,m=o.m||6,q=o.sq||1,g=gid++,a0=o.half?0:-Math.PI/2,a1=Math.PI/2,P=(i,j)=>{const a=i/n*6.2832,b=a0+(a1-a0)*j/m;return[c[0]+Math.cos(a)*Math.cos(b)*r*(o.lx||1),c[1]+Math.sin(a)*Math.cos(b)*r,c[2]+Math.sin(b)*r*q]};for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=(i+.5)/n*6.2832,b=a0+(a1-a0)*(j+.5)/m;face([P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)],[Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b)/q],Array.isArray(col)?col[i%col.length]:col,{g,em:o.em})}return K}};
 fn(K);const n=V.length/3,M={V:new Float32Array(V),n,F,ng:gid+1,r:0,c:[0,0,0]};let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(let i=0;i<n;i++)for(let j=0;j<3;j++){a[j]=Math.min(a[j],V[i*3+j]);b[j]=Math.max(b[j],V[i*3+j])}M.c=a.map((v,j)=>(v+b[j])/2);for(let i=0;i<n;i++)M.r=Math.max(M.r,Math.hypot(V[i*3]-M.c[0],V[i*3+1]-M.c[1],V[i*3+2]-M.c[2]));return M}
// an outline cut into triangles (left whole when it bulges outward all round)
function dugEars(P,sg){const n=P.length,cr=(a,b,c)=>((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))*sg;let cv=1;for(let i=0;i<n;i++)if(cr(P[i],P[(i+1)%n],P[(i+2)%n])<-1e-6)cv=0;if(cv)return[P];
 const L=P.slice(),out=[];let g=400;while(L.length>3&&g-->0){let ok=0;for(let i=0;i<L.length;i++){const a=L[(i+L.length-1)%L.length],b=L[i],c=L[(i+1)%L.length];if(cr(a,b,c)<=1e-9)continue;if(L.some(p=>p!==a&&p!==b&&p!==c&&cr(a,b,p)>=0&&cr(b,c,p)>=0&&cr(c,a,p)>=0))continue;out.push([a,b,c]);L.splice(i,1);ok=1;break}if(!ok)break}out.push(L);return out}

// ================= the picture =================
// DUG3: the buffers. zb depth, cb colour, fb which face, lb the layer and what kind of pixel it is (1 the layer, 4 shines, 8 behind glass); x0, y0 where they are on the canvas, w, h how much of them is used, W their row
const DUG3={x0:0,y0:0,w:0,h:0,W:0,H:0,zb:null,cb:null,fb:null,lb:null,im:[null,null],pb:[null,null],cv:[null,null],vis:0,ms:0,gls:[],used:[0,0],LB:[null,null],XL:new Float32Array(3000),XR:new Float32Array(3000),RA:new Int32Array(3000),RB:new Int32Array(3000),PX:new Float32Array(9000),PY:new Float32Array(9000),WX:new Float32Array(9000),WY:new Float32Array(9000),WZ:new Float32Array(9000),
 // the sun's view of it: how high the highest thing is over every cell of k px along the light
 S:{k:3,x0:0,y0:0,w:0,h:0,b:null,cv:null},sun:[.95,-.12],v:null};
// what the camera sees through the context g just now: canvas px = a · map px + e, f
function dug3View(g){const m=g.getTransform?g.getTransform():null,a=m?m.a||1:1;return{a,e:m?m.e:0,f:m?m.f:0,cx:cam.x+W/2,cy:cam.y+H/2+PVK,Z:PVZ,W:g.canvas?g.canvas.width:W,H:g.canvas?g.canvas.height:H}}
const dug3Can=()=>typeof document!='undefined'&&typeof hwCan=='function'&&hwCan();
// where the parts L ([mesh, matrix, layer]) lie on the canvas: the box round their balls; room for them in the buffers
function dug3Room(L,v,ropes){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const ball=(x,y,h,r)=>{for(const q of[h-r,h+r]){const s=1/(1-Math.min(q,v.Z*.8)/v.Z),X_=(v.cx+(x-v.cx)*s)*v.a+v.e,Y_=(v.cy+(y-v.cy)*s)*v.a+v.f,R=r*s*v.a;x0=Math.min(x0,X_-R);x1=Math.max(x1,X_+R);y0=Math.min(y0,Y_-R);y1=Math.max(y1,Y_+R)}};
 for(const[m,M]of L){const p=dugPt(M,m.c[0],m.c[1],m.c[2]);ball(p[0],p[1],p[2],m.r+2)}for(const r of ropes||[])for(const p of r.P)ball(p[0],p[1],p[2],r.r+2);
 const D=DUG3,vx=v.vx||0,vy=v.vy||0,vw=v.vw||v.W,vh=v.vh||v.H;x0=Math.max(vx,Math.floor(x0)-2);y0=Math.max(vy,Math.floor(y0)-2);x1=Math.min(vx+vw,Math.ceil(x1)+2);y1=Math.min(vy+vh,Math.ceil(y1)+2);if(!(x1-x0>4&&y1-y0>4)){D.w=D.h=0;return 0}
 D.x0=x0;D.y0=y0;D.w=x1-x0;D.h=y1-y0;if(D.w>D.W||D.h>D.H){D.W=Math.max(D.W,Math.ceil(D.w/64)*64);D.H=Math.max(D.H,Math.ceil(D.h/64)*64);const n=D.W*D.H;D.zb=new Float32Array(n);D.cb=new Uint32Array(n);D.fb=new Uint16Array(n);D.lb=new Uint8Array(n);for(const i of[0,1]){D.im[i]=new ImageData(D.W,D.H);D.pb[i]=new Uint32Array(D.im[i].data.buffer);const c=D.cv[i]||(D.cv[i]=document.createElement('canvas'));c.width=D.W;c.height=D.H}}
 const n=D.W*D.h;D.zb.fill(0,0,n);D.pb[0].fill(0,0,n);D.pb[1].fill(0,0,n);D.RA.fill(1e6,0,D.h);D.RB.fill(-1,0,D.h);D.LB=[[1e6,1e6,-1,-1],[1e6,1e6,-1,-1]];return 1}
// the light: how bright a face is that points along x, y, z. West and top bright, south a little less, north and east dark: as the map's own models are (pvLit)
const dugLit=(x,y,z)=>{const D=DUG3.sun,l=Math.hypot(D[0],D[1],1),d=(-x*D[0]-y*D[1]+z)/l;return Math.max(8,Math.min(25,Math.round((.84+.25*d+.055*y+(z<-.3?.16*z:0))*DUGLV)))};
let DUGN=0,DUGMD=0;   // which ids are taken; the mood the pictures are in
const dugMix=(p,q,k)=>{const m=(a,b)=>a+(b-a)*k|0;return(p&0xff000000|m(p>>>16&255,q>>>16&255)<<16|m(p>>>8&255,q>>>8&255)<<8|m(p&255,q&255))>>>0};
// the rows an outline covers (corners i0 … i0 + n of PX, PY), into XL, XR
function dug3Rows(i0,n,j0,j1){const{PX,PY,XL,XR}=DUG3;for(let j=j0;j<=j1;j++){XL[j]=1e9;XR[j]=-1e9}for(let i=0;i<n;i++){let xa=PX[i0+i],ya=PY[i0+i],xb=PX[i0+(i+1)%n],yb=PY[i0+(i+1)%n];if(ya>yb){let t=xa;xa=xb;xb=t;t=ya;ya=yb;yb=t}if(yb-ya<1e-6)continue;const js=Math.max(j0,Math.ceil(ya-.5)),je=Math.min(j1,Math.ceil(yb-.5)-1),dx=(xb-xa)/(yb-ya);let x=xa+(js+.5-ya)*dx;for(let j=js;j<=je;j++,x+=dx){if(x<XL[j])XL[j]=x;if(x>XR[j])XR[j]=x}}}
// one part into the buffers
function dug3Part(m,M,lay,v,o){const D=DUG3,W_=D.W,bw=D.w,bh=D.h,{zb,cb,fb,lb,PX,PY,WX,WY,WZ,XL,XR,RA,RB}=D,a=v.a,ox=v.e-D.x0,oy=v.f-D.y0,cx=v.cx,cy=v.cy,Z=v.Z,V=m.V,n=m.n,base=DUGN;DUGN=(DUGN+m.ng)%65000;const lt=o&&o.lt||0,tint=o&&o.tint;
 let bx0=1e9,bx1=-1e9,by0=1e9,by1=-1e9;for(let i=0,j=0;i<n;i++,j+=3){const s=V[j],t=V[j+1],h=V[j+2],x=M[0]*s+M[1]*t+M[2]*h+M[9],y=M[3]*s+M[4]*t+M[5]*h+M[10];let z=M[6]*s+M[7]*t+M[8]*h+M[11];if(z>Z*.8)z=Z*.8;const k=1/(1-z/Z),X_=(cx+(x-cx)*k)*a+ox,Y_=(cy+(y-cy)*k)*a+oy;WX[i]=x;WY[i]=y;WZ[i]=z;PX[i]=X_;PY[i]=Y_;if(X_<bx0)bx0=X_;if(X_>bx1)bx1=X_;if(Y_<by0)by0=Y_;if(Y_>by1)by1=Y_}
 if(bx1<0||by1<0||bx0>bw||by0>bh)return;{const e=D.LB[lay];if(bx0<e[0])e[0]=bx0;if(by0<e[1])e[1]=by0;if(bx1>e[2])e[2]=bx1;if(by1>e[3])e[3]=by1}const X0=(D.x0+.5-v.e)/a-cx,Y0=(D.y0+.5-v.f)/a-cy;
 for(const f of m.F){let nx=M[0]*f.a+M[1]*f.b+M[2]*f.c,ny=M[3]*f.a+M[4]*f.b+M[5]*f.c,nz=M[6]*f.a+M[7]*f.b+M[8]*f.c;const i0=f.i;let dd=nx*(WX[i0]-cx)+ny*(WY[i0]-cy)+nz*(WZ[i0]-Z),col=f.col;if(dd>=-1e-3){if(!f.two)continue;nx=-nx;ny=-ny;nz=-nz;dd=-dd;if(dd>=-1e-3)continue;if(f.bk!=null)col=f.bk}
  if(f.gl){D.gls.push([f,nx,ny,nz,dd,PX.slice(i0,i0+f.k),PY.slice(i0,i0+f.k),M,lay]);continue}const e=f.k;let ya=1e9,yb=-1e9;for(let i=i0;i<i0+e;i++){const y=PY[i];if(y<ya)ya=y;if(y>yb)yb=y}const j0=Math.max(0,Math.ceil(ya-.5)),j1=Math.min(bh-1,Math.ceil(yb-.5)-1);if(j1<j0)continue;
  dug3Rows(i0,e,j0,j1);
  // the face's depth on the screen
  const sA=nx/(dd*a),sB=ny/(dd*a),sC=(nx*X0+ny*Y0-nz*Z)/dd,g=base+f.g,lv=Math.max(4,Math.min(28,(f.lv||(f.em?DUGLV:dugLit(nx,ny,nz)))+lt)),kind=lay|(f.em?4:0),T=f.T;
  if(T){const t=T[Math.min(DUGMD,T.length-1)],Q=f.em?t.P:dugTxAt(t,lv),tw=t.w,th=t.h,u=f.u,w=f.v,ua=M[0]*u[0]+M[1]*u[1]+M[2]*u[2],ub=M[3]*u[0]+M[4]*u[1]+M[5]*u[2],uc=M[6]*u[0]+M[7]*u[1]+M[8]*u[2],ud=u[3]-(ua*M[9]+ub*M[10]+uc*M[11]),va=M[0]*w[0]+M[1]*w[1]+M[2]*w[2],vb=M[3]*w[0]+M[4]*w[1]+M[5]*w[2],vc=M[6]*w[0]+M[7]*w[1]+M[8]*w[2],vd=w[3]-(va*M[9]+vb*M[10]+vc*M[11]),
   U0=ua*cx+ub*cy+uc*Z+ud,V0=va*cx+vb*cy+vc*Z+vd,uA=ua/a,uB=ub/a,uC=ua*X0+ub*Y0-uc*Z,vA=va/a,vB=vb/a,vC=va*X0+vb*Y0-vc*Z;
   for(let j=j0;j<=j1;j++){const xs=Math.max(0,Math.ceil(XL[j]-.5)),xe=Math.min(bw-1,Math.ceil(XR[j]-.5)-1);if(xs<RA[j])RA[j]=xs;if(xe>RB[j])RB[j]=xe;let s=sC+sA*xs+sB*j,un=uC+uA*xs+uB*j,vn=vC+vA*xs+vB*j,i=j*W_+xs;for(let x=xs;x<=xe;x++,i++,s+=sA,un+=uA,vn+=vA)if(s>zb[i]){const q=1/s;let tu=U0+un*q|0,tv=V0+vn*q|0;if(tu<0)tu=0;else if(tu>=tw)tu=tw-1;if(tv<0)tv=0;else if(tv>=th)tv=th-1;const p=Q[tv*tw+tu];if(p>>>24<128)continue;zb[i]=s;cb[i]=p;fb[i]=g;lb[i]=kind}}}
  else{const c=f.em?col:dugShade(tint?dugMix(col,tint[0],tint[1]):col,lv);for(let j=j0;j<=j1;j++){const xs=Math.max(0,Math.ceil(XL[j]-.5)),xe=Math.min(bw-1,Math.ceil(XR[j]-.5)-1);if(xs<RA[j])RA[j]=xs;if(xe>RB[j])RB[j]=xe;let s=sC+sA*xs+sB*j;for(let i=j*W_+xs,e_=j*W_+xe;i<=e_;i++,s+=sA)if(s>zb[i]){zb[i]=s;cb[i]=c;fb[i]=g;lb[i]=kind}}}}}
// panes: laid over what is behind them, as strongly as their picture is there
function dug3Glass(v){const D=DUG3,W_=D.W,{zb,cb,lb,fb,XL,XR,PX,PY}=D,a=v.a,X0=(D.x0+.5-v.e)/a-v.cx,Y0=(D.y0+.5-v.f)/a-v.cy;for(const[f,nx,ny,nz,dd,X_,Y_,M,lay]of D.gls){PX.set(X_,0);PY.set(Y_,0);let ya=1e9,yb=-1e9;for(let i=0;i<f.k;i++){ya=Math.min(ya,Y_[i]);yb=Math.max(yb,Y_[i])}const j0=Math.max(0,Math.ceil(ya-.5)),j1=Math.min(D.h-1,Math.ceil(yb-.5)-1);if(j1<j0)continue;dug3Rows(0,f.k,j0,j1);
  const sA=nx/(dd*a),sB=ny/(dd*a),sC=(nx*X0+ny*Y0-nz*v.Z)/dd,t=f.T[Math.min(DUGMD,f.T.length-1)],Q=t.P,ro=u=>{const p=M[0]*u[0]+M[1]*u[1]+M[2]*u[2],q=M[3]*u[0]+M[4]*u[1]+M[5]*u[2],r=M[6]*u[0]+M[7]*u[1]+M[8]*u[2];return[p,q,r,u[3]-(p*M[9]+q*M[10]+r*M[11])]},A=ro(f.u),B=ro(f.v),U0=A[0]*v.cx+A[1]*v.cy+A[2]*v.Z+A[3],V0=B[0]*v.cx+B[1]*v.cy+B[2]*v.Z+B[3];
  for(let j=j0;j<=j1;j++){const xs=Math.max(0,Math.ceil(XL[j]-.5)),xe=Math.min(D.w-1,Math.ceil(XR[j]-.5)-1);for(let x=xs;x<=xe;x++){const i=j*W_+x,s=sC+sA*x+sB*j;if(s<=zb[i])continue;const gx=X0+x/a,gy=Y0+j/a,q=1/s,tu=Math.max(0,Math.min(t.w-1,U0+(A[0]*gx+A[1]*gy-A[2]*v.Z)*q|0)),tv=Math.max(0,Math.min(t.h-1,V0+(B[0]*gx+B[1]*gy-B[2]*v.Z)*q|0)),p=Q[tv*t.w+tu],al=p>>>24;if(!al)continue;if(!zb[i]){zb[i]=s;lb[i]=lay;fb[i]=0;cb[i]=0xff6a5c50}cb[i]=dugMix(cb[i],p,al/255);lb[i]|=8}}}}
// ropes, hoses, chains: round, r thick, along points on the map; C: [dark, middle, light]
function dug3Rope(r,v){const D=DUG3,W_=D.W,{zb,cb,fb,lb}=D,C=r.C,g=DUGN=(DUGN+1)%65000,P=r.P,kind=r.lay||0;for(let e=1;e<P.length;e++){const A=P[e-1],B=P[e],n=Math.max(1,Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2])/(1.3/v.a)));for(let q=0;q<n;q++){const k=q/n,h=A[2]+(B[2]-A[2])*k,s=1/(1-h/v.Z),x=(v.cx+(A[0]+(B[0]-A[0])*k-v.cx)*s)*v.a+v.e-D.x0,y=(v.cy+(A[1]+(B[1]-A[1])*k-v.cy)*s)*v.a+v.f-D.y0,R=Math.max(.8,r.r*s*v.a),x0=Math.max(0,Math.ceil(x-R)),x1=Math.min(D.w-1,Math.floor(x+R)),y0=Math.max(0,Math.ceil(y-R)),y1=Math.min(D.h-1,Math.floor(y+R)),sd=s+r.r/v.Z*.8;for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const u=(i-x)/R,w=(j-y)/R,d=u*u+w*w;if(d>1)continue;const o=j*W_+i;if(sd-d*.004<=zb[o])continue;zb[o]=sd-d*.004;const l=-u*.7-w*.45;cb[o]=l>.38?C[2]:l>-.35?C[1]:C[0];fb[o]=g;lb[o]=kind}}}}
// what the sun sees: for every cell along the light the highest thing over it. From it come the shadows, hers on herself and on the ground
function dug3Sun(L,ropes){const D=DUG3,S=D.S,k=S.k,[kx,ky]=D.sun;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const[m,M]of L){const p=dugPt(M,m.c[0],m.c[1],m.c[2]),r=m.r*(1+Math.hypot(kx,ky))+4,x=p[0]+kx*p[2],y=p[1]+ky*p[2];x0=Math.min(x0,x-r);x1=Math.max(x1,x+r);y0=Math.min(y0,y-r);y1=Math.max(y1,y+r)}
 S.x0=Math.floor(x0/k)*k;S.y0=Math.floor(y0/k)*k;S.w=Math.min(460,Math.ceil((x1-S.x0)/k));S.h=Math.min(460,Math.ceil((y1-S.y0)/k));const n=S.w*S.h;if(!S.b||S.b.length<n)S.b=new Float32Array(Math.max(n,60000));S.b.fill(0,0,n);const{PX,PY,WX,WY,WZ,XL,XR}=D,b=S.b,w_=S.w;
 for(const[m,M,,o]of L){if(o&&o.nosh)continue;const V=m.V;for(let i=0,j=0;i<m.n;i++,j+=3){const s=V[j],t=V[j+1],h=V[j+2],x=M[0]*s+M[1]*t+M[2]*h+M[9],y=M[3]*s+M[4]*t+M[5]*h+M[10],z=M[6]*s+M[7]*t+M[8]*h+M[11];WX[i]=x;WY[i]=y;WZ[i]=z;PX[i]=(x+kx*z-S.x0)/k;PY[i]=(y+ky*z-S.y0)/k}
  for(const f of m.F){if(f.gl)continue;const nx=M[0]*f.a+M[1]*f.b+M[2]*f.c,ny=M[3]*f.a+M[4]*f.b+M[5]*f.c,nz=M[6]*f.a+M[7]*f.b+M[8]*f.c,q=nz-kx*nx-ky*ny;if(q<.02&&!(f.two&&q<-.02))continue;const i0=f.i;let ya=1e9,yb=-1e9;for(let i=i0;i<i0+f.k;i++){const y=PY[i];if(y<ya)ya=y;if(y>yb)yb=y}const j0=Math.max(0,Math.ceil(ya-.5)),j1=Math.min(S.h-1,Math.ceil(yb-.5)-1);if(j1<j0)continue;dug3Rows(i0,f.k,j0,j1);
   const d0=nx*WX[i0]+ny*WY[i0]+nz*WZ[i0],hA=-nx*k/q,hB=-ny*k/q,hC=(d0-nx*(S.x0+k/2)-ny*(S.y0+k/2))/q;for(let j=j0;j<=j1;j++){const xs=Math.max(0,Math.ceil(XL[j]-.5)),xe=Math.min(w_-1,Math.ceil(XR[j]-.5)-1);let h=hC+hA*xs+hB*j;for(let i=j*w_+xs,e=j*w_+xe;i<=e;i++,h+=hA)if(h>b[i])b[i]=h}}}
 for(const r of ropes||[]){if(r.nosh)continue;for(let e=1;e<r.P.length;e++){const A=r.P[e-1],B=r.P[e],n=Math.max(1,Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2])/k));for(let q=0;q<n;q++){const u=q/n,h=A[2]+(B[2]-A[2])*u,i=Math.round((A[0]+(B[0]-A[0])*u+kx*h-S.x0)/k-.5),j=Math.round((A[1]+(B[1]-A[1])*u+ky*h-S.y0)/k-.5);for(const[a,c]of r.r>3?[[0,0],[1,0],[0,1],[1,1]]:[[0,0]]){const X_=i+a,Y_=j+c;if(X_>=0&&Y_>=0&&X_<S.w&&Y_<S.h&&h>b[Y_*w_+X_])b[Y_*w_+X_]=h}}}}}
// the finished picture: her own shadow on her, lines, a flash; each pixel into its layer
function dug3Finish(v,o){const D=DUG3,W_=D.W,w=D.w,h=D.h,{zb,cb,fb,lb}=D,[A,B]=D.pb,S=D.S,b=S.b,[kx,ky]=D.sun,Z=v.Z,a=v.a,sk=1/S.k,X0=(D.x0+.5-v.e)/a-v.cx,Y0=(D.y0+.5-v.f)/a-v.cy,ia=1/a,fl=o&&o.flash||0,sh=!(o&&o.nosun),cut=o&&o.cut?1:0;
 const mul=(p,r,g,bl)=>(0xff000000|((p>>>16&255)*bl>>8)<<16|((p>>>8&255)*g>>8)<<8|(p&255)*r>>8)>>>0;
 for(let j=0;j<h;j++){const xa=Math.max(0,D.RA[j]-9),xb=Math.min(w-1,D.RB[j]+9);/* (ropes and panes keep no account: a little beyond) */let i=j*W_+xa;const Yr=Y0+j*ia;for(let x=xa;x<=xb;x++,i++){const s=zb[i];if(!s||s<cut)continue;/* (cut: what is under the ground is not seen) */let c=cb[i];const L=lb[i],l=x?zb[i-1]:0,r=x<w-1?zb[i+1]:0,u=j?zb[i-W_]:0,d=j<h-1?zb[i+W_]:0;
   if(!(L&4)){let k=256;
    if(!l||!r||!u||!d)k=(!l&&x||!u&&j)&&r&&d?104:66;/* (round it: darker below and to the right) */
    else{const m=l>r?l>u?l>d?l:d:u>d?u:d:r>u?r>d?r:d:u>d?u:d;if(m-s>.018)k=122;else if(fb[i]!==fb[i+1]||fb[i]!==fb[i+W_])k=s-r>.03||s-d>.03?256:212;else if(fb[i]!==fb[i-1]||fb[i]!==fb[i-W_])k=280}
    if(sh){const q=1/s,H_=Z*(1-q),gx=v.cx+(X0+x*ia)*q+kx*H_,gy=v.cy+Yr*q+ky*H_,ci=(gx-S.x0)*sk|0,cj=(gy-S.y0)*sk|0;if(ci>=0&&cj>=0&&ci<S.w&&cj<S.h&&b[cj*S.w+ci]>H_+9)c=mul(c,150,154,182)}
    if(k<256)c=mul(c,k,k,Math.min(256,k+12));else if(k>256)c=dugMix(c,0xffffffff,.13)}
   if(fl)c=dugMix(c,0xffffffff,fl);(L&1?B:A)[i]=c}}}
// everything: L parts [mesh, matrix, layer, {lt lighter or darker, tint, nosh}], R ropes; o {flash, nosun, view, sun, cut: nothing below the ground is seen}. → 1 when there is something of it on the screen
function dug3Draw(g,L,R,o={}){const D=DUG3,t0=performance.now();D.vis=0;if(!dug3Can())return 0;const v=D.v=o.view||dug3View(g);D.sun=o.sun||PVSK;D.gls=[];dug3Sun(L,R);if(!dug3Room(L,v,R))return 0;DUGN=1;for(const[m,M,lay,q]of L)dug3Part(m,M,lay||0,v,q);for(const r of R||[])dug3Rope(r,v);if(D.gls.length)dug3Glass(v);dug3Finish(v,o);const used=D.used=[0,0];for(const e of L)used[e[2]?1:0]=1;
 // (only what is painted goes over: ropes hang at most a few px beyond the parts)
 for(const i of[0,1])if(used[i]){const e=D.LB[i],x=Math.max(0,Math.floor(e[0])-14),y=Math.max(0,Math.floor(e[1])-14),w=Math.min(D.w,Math.ceil(e[2])+14)-x,h=Math.min(D.h,Math.ceil(e[3])+14)-y;if(w>0&&h>0){D.LB[i]=[x,y,w,h];D.cv[i].getContext('2d').putImageData(D.im[i],0,0,x,y,w,h)}else used[i]=0}D.vis=1;D.ms=D.ms*.9+(performance.now()-t0)*.1;return 1}
// lay a layer (0 low, 1 what reaches over things) onto the canvas, where it belongs
function dug3Layer(g,i,al){const D=DUG3;if(!D.vis||!D.used[i])return;g.save();const a=g.globalAlpha;g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;if(al!=null)g.globalAlpha=a*al;const[x,y,w,h]=D.LB[i];g.drawImage(D.cv[i],x,y,w,h,D.x0+x,D.y0+y,w,h);g.restore()}
// her shadow on the ground (map px, under everybody)
function dug3Ground(g,al=.3){const S=DUG3.S;if(!S.b||!S.w||!dug3Can())return;const w=S.w,h=S.h;if(!S.cv)S.cv=document.createElement('canvas');const c=S.cv;if(c.width<w||c.height<h){c.width=Math.max(c.width,w);c.height=Math.max(c.height,h);S.im=null}const q=c.getContext('2d');if(!S.im||S.im.width!==c.width||S.im.height!==c.height){S.im=new ImageData(c.width,c.height);S.px=new Uint32Array(S.im.data.buffer)}
 const px=S.px,W_=c.width,b=S.b;for(let j=0;j<h;j++)for(let i=0;i<w;i++)px[j*W_+i]=b[j*w+i]>1.5?0xff1c0c16:0;q.putImageData(S.im,0,0,0,0,w,h);const sm=g.imageSmoothingEnabled,a=g.globalAlpha;g.imageSmoothingEnabled=true;g.globalAlpha=a*al;g.drawImage(c,0,0,w,h,S.x0,S.y0,w*S.k,h*S.k);g.globalAlpha=a;g.imageSmoothingEnabled=sm}

// ================= people before it, behind it, under it =================
// Somebody is a flat picture standing upright on the ground at fy (their feet). The rectangles (map px) of the box x0 … x1, y0 … y1 in which the machine is nearer to the camera than they are; null: nowhere
function dugMask(fy,x0,y0,x1,y1){const D=DUG3,v=D.v;if(!D.vis||!v)return null;const a=v.a,i0=Math.max(0,Math.floor(x0*a+v.e-D.x0)),i1=Math.min(D.w-1,Math.ceil(x1*a+v.e-D.x0)),j0=Math.max(0,Math.floor(y0*a+v.f-D.y0)),j1=Math.min(D.h-1,Math.ceil(y1*a+v.f-D.y0));if(i1<i0||j1<j0)return null;
 const zb=D.zb,W_=D.W,q=v.cy-fy,R=[];if(q<20)return null;let open=[],n=0;const mx=p=>(p+D.x0-v.e)/a,my=p=>(p+D.y0-v.f)/a;
 for(let j=j0;j<=j1;j++){const s=(v.cy-(j+D.y0+.5-v.f)/a)/q+.004,now=[];let st=-1;for(let i=i0,o=j*W_+i0;i<=i1;i++,o++){if(zb[o]>s){n++;if(st<0)st=i}else if(st>=0){now.push([st,i,j]);st=-1}}if(st>=0)now.push([st,i1+1,j]);
  // rows with the same stretch grow into one rectangle
  const keep=now.map(r=>open.find(p=>p[0]===r[0]&&p[1]===r[1])||r);for(const p of open)if(!keep.includes(p))R.push([p[0],p[2],p[1],j]);open=keep}
 for(const p of open)R.push([p[0],p[2],p[1],j1+1]);if(!n)return null;const O=R.map(r=>[mx(r[0]),my(r[1]),(r[2]-r[0])/a,(r[3]-r[1])/a]);O.n=n/(Math.max(1,(x1-x0)*a)*Math.max(1,(y1-y0)*a));return O}
// where a point of the map h up is on the picture (map px), and whether something of the machine is before it: [x, y, hidden]
function dugSeen(x,y,h){const D=DUG3,v=D.v;if(!v)return null;const s=1/(1-h/v.Z),X_=v.cx+(x-v.cx)*s,Y_=v.cy+(y-v.cy)*s,i=Math.round(X_*v.a+v.e-D.x0),j=Math.round(Y_*v.a+v.f-D.y0);return[X_,Y_,D.vis&&i>=0&&j>=0&&i<D.w&&j<D.h&&D.zb[j*D.W+i]>s+.012?1:0]}
