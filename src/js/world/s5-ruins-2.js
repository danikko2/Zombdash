//# world/s5-ruins-2.js — Temple of Nobody (map 24), second part: what is carved in stone. A sculptor's tool that needs no pictures: a figure is described by simple bodies that melt into each other (ball, limb, block, column, any
//# formula), cut into level slices a hand thick, every cell of every slice lit by the way the stone looks there, with grain, courses of blocks, moss and cracks; the game draws the slices from the bottom up, each as large as its height
//# makes it, so a statue turns with the camera as a real one would (Dec 25, 2026). With it: the pillars of the great court, the man whose face is gone in all his sizes, the giant in the gorge, blocks and walls
//# Its functions and constants start with rui / RUI. To make a figure: ruiCarve(key, () => ({w, d, z0, z1, st, q, P: [bodies], …})) → a carving; ruiFig(v, carving, {…}) → a model for ruiReg / s5Own.

// ================= bodies =================
// Each: {b: [x0, y0, z0, x1, y1, z1] the box it lies in, k: how softly it melts into what is there, sub: 1 takes away, f(x, y, z) → how far outside it a point is (px, − inside)}. x to the east, y to the south (towards us), z up; the figure's middle is 0, 0
const RUIB={
 ball:(x,y,z,rx,ry,rz,k=0,sub)=>({b:[x-rx,y-ry,z-rz,x+rx,y+ry,z+rz],k,sub,f:(a,b,c)=>{const u=(a-x)/rx,v=(b-y)/ry,w=(c-z)/rz,k0=Math.sqrt(u*u+v*v+w*w),p=u/rx,q=v/ry,r=w/rz,k1=Math.sqrt(p*p+q*q+r*r);return k1<1e-9?-Math.min(rx,ry,rz):k0*(k0-1)/k1}}),
 // a limb from a to b, ra and rb thick
 limb:(a,b,ra,rb=ra,k=0,sub)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=dx*dx+dy*dy+dz*dz||1,r=Math.max(ra,rb);return{b:[Math.min(a[0],b[0])-r,Math.min(a[1],b[1])-r,Math.min(a[2],b[2])-r,Math.max(a[0],b[0])+r,Math.max(a[1],b[1])+r,Math.max(a[2],b[2])+r],k,sub,f:(x,y,z)=>{const p=x-a[0],q=y-a[1],s=z-a[2];let t=(p*dx+q*dy+s*dz)/l;t=t<0?0:t>1?1:t;const u=p-dx*t,v=q-dy*t,w=s-dz*t;return Math.sqrt(u*u+v*v+w*w)-(ra+(rb-ra)*t)}}},
 // a block: its middle, half its sizes, r how round its edges are, a how far it is turned (radians), t: how much narrower it is at its top (0..1)
 block:(x,y,z,hx,hy,hz,r=0,o={})=>{const c=Math.cos(o.a||0),s=Math.sin(o.a||0),R=Math.abs(c)*hx+Math.abs(s)*hy,Q=Math.abs(s)*hx+Math.abs(c)*hy,tp=o.t||0;return{b:[x-R,y-Q,z-hz,x+R,y+Q,z+hz],k:o.k||0,sub:o.sub,f:(a,b,e)=>{const p=a-x,q=b-y,w=e-z,n=tp?1-tp*(w/hz*.5+.5):1,u=Math.abs(p*c+q*s)-(hx*n-r),v=Math.abs(-p*s+q*c)-(hy*n-r),t=Math.abs(w)-(hz-r),A=u>0?u:0,B=v>0?v:0,C=t>0?t:0;return Math.sqrt(A*A+B*B+C*C)+Math.min(0,Math.max(u,v,t))-r}}},
 // a column from z0 to z1; r a number or a formula (angle, z) → radius
 col:(x,y,z0,z1,r,o={})=>{const fn=typeof r=='function',m=o.m||(fn?r(0,(z0+z1)/2)+4:r),e=o.e||0;return{b:[x-m,y-m,z0,x+m,y+m,z1],k:o.k||0,sub:o.sub,f:(a,b,z)=>{const p=a-x,q=b-y,l=Math.sqrt(p*p+q*q);if(fn&&(l>m+3||l<m-(o.in||14)))return Math.max(l-m+(l>m?0:7),z0-z,z-z1);const R=fn?r(Math.atan2(q,p),z):r,u=l-R+e,v=Math.max(z0-z,z-z1)+e;return u>0&&v>0?Math.sqrt(u*u+v*v)-e:Math.max(u,v)-e}}},
 any:(b,f,k=0,sub)=>({b,k,sub,f})};

// ================= cutting =================
// Its light is the one all pieces of the 2.5D view are lit by (MNLD). Colours: from the light to the dark, a ramp for the stone, one for what grows on it
const RUIRMP={stone:['#d5dac8','#bcc2b0','#a2a897','#888f80','#6e7569','#555c54','#3d443f','#2a302d'],moss:['#a3b96a','#86a154','#6c8947','#54713c','#405a34','#30462c','#243524','#1a271c'],dark:['#aeb6aa','#959d92','#7c847a','#646c64','#4e564f','#3a413c','#282e2b','#1b201e'],warm:['#e0d6b6','#c9bf9f','#afa687','#968d71','#7b735d','#5f594a','#464238','#2f2d27']};
const RUICV=new Map();   // key → carving
const RUI3=(x,y,z,k)=>pvHash(x+z*157,y-z*61,k+9301);
const ruiN3=(x,y,z,k)=>{const i=Math.floor(x),j=Math.floor(y),l=Math.floor(z),a=x-i,b=y-j,c=z-l,u=a*a*(3-2*a),v=b*b*(3-2*b),w=c*c*(3-2*c),g=(p,q,r)=>RUI3(i+p,j+q,l+r,k),m=r=>(g(0,0,r)*(1-u)+g(1,0,r)*u)*(1-v)+(g(0,1,r)*(1-u)+g(1,1,r)*u)*v;return m(0)*(1-w)+m(1)*w};
// spec: w, d: half its width and depth (px); z0, z1: from which height to which; st: how thick a slice is; q: how large a cell is (px); P: its bodies; rmp: its colours; course: [how high a row of blocks is, how wide a block] or none;
// moss: how green it is (0..1), mz: up to which height it is green from the ground; crack: [[x, y, z, nx, ny, nz, reach] …] cracks: planes through a point; tone(x, y, z, n) → more or less dark (+ dark); wet: below this height it is wet
function ruiCut(S){const q=S.q||1,st=S.st||2,nx=Math.ceil(S.w*2/q)+4,ny=Math.ceil(S.d*2/q)+4,ox=-S.w-2*q,oy=-S.d-2*q,ns=Math.ceil((S.z1-S.z0)/st),N=nx*ny,P=S.P,R=RUIRMP[S.rmp||'stone'].map(cmLtRGB),M=RUIRMP.moss.map(cmLtRGB),L_=MNLD,cs=S.course,ms=S.moss==null?.4:S.moss,sd=S.sd||0,TS=(S.noise||9),T0=S.t0==null?.7:S.t0;
 const lay=(z,D)=>{D.fill(99);for(const p of P){const b=p.b,k=p.k||0,pad=k+2*q;if(z<b[2]-pad||z>b[5]+pad)continue;const i0=Math.max(0,Math.floor((b[0]-pad-ox)/q)),i1=Math.min(nx-1,Math.ceil((b[3]+pad-ox)/q)),j0=Math.max(0,Math.floor((b[1]-pad-oy)/q)),j1=Math.min(ny-1,Math.ceil((b[4]+pad-oy)/q)),f=p.f,sb=p.sub;
   for(let j=j0;j<=j1;j++){const y=oy+(j+.5)*q;let o=j*nx+i0;for(let i=i0;i<=i1;i++,o++){const e=D[o];if(sb){if(e>4)continue;const d=-f(ox+(i+.5)*q,y,z);if(k>0){const h=k-Math.abs(e-d);D[o]=Math.max(e,d)+(h>0?h*h/(4*k):0)}else if(d>e)D[o]=d}else{const d=f(ox+(i+.5)*q,y,z);if(k>0){const h=k-Math.abs(e-d);D[o]=Math.min(e,d)-(h>0?h*h/(4*k):0)}else if(d<e)D[o]=d}}}}return D};
 let A=lay(S.z0-st*.5,new Float32Array(N)),B=lay(S.z0+st*.5,new Float32Array(N)),C=new Float32Array(N);const out=[],U=new Uint32Array(N);let Y1=-1e9,area=0;
 for(let s=0;s<ns;s++){const z=S.z0+(s+.5)*st;C=lay(z+st,C);U.fill(0);let x0=nx,y0=ny,x1=-1,y1=-1;const last=s==ns-1;
  for(let j=1;j<ny-1;j++){let o=j*nx+1;for(let i=1;i<nx-1;i++,o++){const d=B[o];if(d>=0)continue;
    // covered for good by the slice over it, however the camera stands: left out
    if(!last&&C[o]<0&&C[o+1]<0&&C[o-1]<0&&(j+3<ny?C[o+3*nx]<0&&C[o+2*nx+1]<0&&C[o+2*nx-1]<0:0)&&C[o+nx]<0)continue;
    const x=ox+(i+.5)*q,y=oy+(j+.5)*q;let gx=B[o+1]-B[o-1],gy=B[o+nx]-B[o-nx],gz=(C[o]-A[o])*q/st;const l=Math.sqrt(gx*gx+gy*gy+gz*gz)||1;gx/=l;gy/=l;gz/=l;
    let t=(1-Math.max(0,gx*L_[0]+gy*L_[1]+gz*L_[2]))*5.2+T0;
    // in a hollow it is darker: how soon one meets stone again on the way out
    {const a=5/q,i2=Math.round(i+gx*a),j2=Math.round(j+gy*a);if(i2>0&&j2>0&&i2<nx&&j2<ny){const e=B[j2*nx+i2]-d;if(e<3.6)t+=(3.6-e)*.55}}
    const n1=ruiN3(x/TS,y/TS,z/TS,sd),n2=RUI3(x/q>>1,y/q>>1,z>>1,sd+1);t+=(n1-.5)*1.5+(n2-.5)*1.05;
    let g=0;if(cs){const c=Math.floor((z-S.z0)/cs[0]),v=(z-S.z0)-c*cs[0];if(v<st*.9)t+=1.7;else if(v>cs[0]-st*1.1)t-=.5;const w=cs[1],side=Math.abs(gx)>Math.abs(gy)*1.2,h=((side?y:x)+c*w*.5+pvHash(c,sd,9311)*w*.3+4000)%w;if(h<q*1.3&&gz<.7)t+=1.6}
    if(S.crack)for(const k of S.crack){const e=(x-k[0])*k[3]+(y-k[1])*k[4]+(z-k[2])*k[5]+(ruiN3(x/7,y/7,z/7,sd+5)-.5)*9;if(Math.abs(e)<q*.9&&Math.hypot(x-k[0],y-k[1],z-k[2])<k[6]){t+=2.4;break}}
    if(S.tone)t+=S.tone(x,y,z,gx,gy,gz)||0;
    // what grows on it: where it is level, near the ground, in the hollows
    const gr=ruiN3(x/11,y/11,z/11,sd+2)*.7+n2*.3,up=gz>.45?gz:0,lo=S.mz?ruiCl(1-(z-S.z0)/S.mz,0,1):0;if(ms>0&&gr<ms*(up*.95+lo*.75+.1)+(up>.6?.08:0)){g=1;t=t*.8+1.1+(n2-.5)*1.4}
    if(S.wet!=null&&z<S.wet)t+=ruiCl((S.wet-z)/14,0,1.4);
    const c=(g?M:R)[t<0?0:t>7?7:Math.round(t)];U[o]=(255<<24|c[2]<<16|c[1]<<8|c[0])>>>0;if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}}
  if(x1>=0){const w=x1-x0+1,h=y1-y0+1,D=new Uint32Array(w*h);for(let j=0;j<h;j++)D.set(U.subarray((y0+j)*nx+x0,(y0+j)*nx+x0+w),j*w);out.push({z,x:ox+x0*q,y:oy+y0*q,w,h,D,sx:0,sy:0});Y1=Math.max(Y1,oy+(y1+1)*q);area+=w*h}
  const e=A;A=B;B=C;C=e}
 // all slices on one sheet
 const W_=Math.max(256,Math.min(1024,Math.ceil(Math.sqrt(area)/64)*64));let x=0,y=0,rh=0;for(const s of out.slice().sort((a,b)=>b.h-a.h)){if(x+s.w>W_){x=0;y+=rh+1;rh=0}s.sx=x;s.sy=y;x+=s.w+1;rh=Math.max(rh,s.h)}
 const cv=document.createElement('canvas');cv.width=W_;cv.height=Math.max(1,y+rh);const g=cv.getContext('2d');for(const s of out){const I=g.createImageData(s.w,s.h);new Uint32Array(I.data.buffer).set(s.D);g.putImageData(I,s.sx,s.sy);s.D=null}
 let bx0=1e9,by0=1e9,bx1=-1e9,by1=-1e9;for(const s of out){bx0=Math.min(bx0,s.x);by0=Math.min(by0,s.y);bx1=Math.max(bx1,s.x+s.w*q);by1=Math.max(by1,s.y+s.h*q)}
 return{q,st,L:out,cv,z0:S.z0,z1:S.z1,bb:[bx0,by0,bx1,by1],S:null}}
const RUICT={n:0,ms:0,px:0};   // how many figures were cut, how long that took, how many pixels they keep (the suite and the memory check look here)
function ruiCarve(key,mk){let c=RUICV.get(key);if(!c||!c.cv){const t=ruiT();c=ruiCut(mk());RUICV.set(key,c);RUICT.n++;RUICT.ms+=(ruiT()-t)*1000;RUICT.px+=c.cv.width*c.cv.height;if(typeof pvMemReg=='function'){const q=pvMemReg({cv:c.cv},()=>{c.cv=null;RUICT.px-=1});c.mq=q}}if(c.mq)c.mq.u=performance.now();return c}
// a carving on the canvas: its middle on the ground at (x, y), its lowest point h0 up; o: al how solid, z0, z1: only its slices between these heights, mx: 1 mirrored, lift(z) → a shift [dx, dy] of a slice
function ruiCarveDraw(g,c,C,x,y,h0,o={}){const q=C.q,sm=g.imageSmoothingEnabled,cv=C.cv;if(!cv)return;g.imageSmoothingEnabled=false;const a0=g.globalAlpha;if(o.al!=null)g.globalAlpha=a0*o.al;for(const s of C.L){if(o.z0!=null&&s.z<o.z0||o.z1!=null&&s.z>o.z1)continue;const k=1/(1-(h0+s.z)/PVZ),e=o.lift?o.lift(s.z):null,X_=x+(o.mx?-s.x-s.w*q:s.x)+(e?e[0]:0),Y_=y+s.y+(e?e[1]:0),dx=c.x+(X_-c.x)*k,dy=c.y+(Y_-c.y)*k,w=s.w*q*k,h=s.h*q*k;if(o.mx){g.save();g.transform(-1,0,0,1,dx*2+w,0);g.drawImage(cv,s.sx,s.sy,s.w,s.h,dx,dy,w+.5,h+.5);g.restore()}else g.drawImage(cv,s.sx,s.sy,s.w,s.h,dx,dy,w+.5,h+.5)}g.globalAlpha=a0;g.imageSmoothingEnabled=sm}
// how it looks in still water that lies at height hw: its lower part upside down, darker the deeper
function ruiMirror(g,c,C,x,y,h0,hw,o={}){const q=C.q,cv=C.cv,n=o.n||26,top=o.top||90,sm=g.imageSmoothingEnabled;if(!cv)return;g.imageSmoothingEnabled=false;const a0=g.globalAlpha,t=o.t||0,st=Math.max(1,Math.round(C.L.length*Math.min(1,top/(C.z1-C.z0))/n));for(let i=Math.min(C.L.length-1,st*n);i>=0;i-=st){const s=C.L[i],h=h0+s.z-hw;if(h<0)continue;const k=1/(1-(hw-h)/PVZ),wv=Math.sin(t*1.7+h*.16+x*.01)*(1+h*.02);g.globalAlpha=a0*(o.al||.34)*(1-h/(top+30));const X_=x+(o.mx?-s.x-s.w*q:s.x)+wv;g.drawImage(cv,s.sx,s.sy,s.w,s.h,c.x+(X_-c.x)*k,c.y+(y+s.y-c.y)*k,s.w*q*k,s.h*q*k+st)}g.globalAlpha=a0;g.imageSmoothingEnabled=sm}

// ================= a carving as a piece of the map =================
// v the prop, C the carving; o: h0 its foot over (or under) the ground, hide: [[outline on the ground …, from, to height] …] what of it hides people (else one box from its lowest slices), sh: outlines that throw its shadow, mx mirrored, over: h → an overhead piece
function ruiFig(v,C,o={}){const h0=o.h0||0,H_=h0+C.z1,mx=o.mx,bb=C.bb,X0=v.x+(mx?-bb[2]:bb[0]),X1=v.x+(mx?-bb[0]:bb[2]),K=pvpKit({x:v.x,y:v.y,a:0},0),box=(x0,y0,x1,y1)=>[[v.x+(mx?-x1:x0),v.y+y0],[v.x+(mx?-x0:x1),v.y+y0],[v.x+(mx?-x0:x1),v.y+y1],[v.x+(mx?-x1:x0),v.y+y1]];
 K.F.push({P:[[X0,v.y+bb[1],h0],[X1,v.y+bb[1],h0],[X1,v.y+bb[3],H_]],n:[0,0,1],col:'#000000'});const HD=o.hide||[[bb[0]*.8,bb[1]*.8,bb[2]*.8,bb[3]*.8,h0,H_]],M=K.done(H_);
 M.HX=HD.map(q=>({P:box(q[0],q[1],q[2],q[3]).map(p=>[p[0],p[1],0]),h0:q[4],h1:q[5]}));M.BX=[];M.RX=[];M.few=1;M.bb=[X0,v.y+(o.fy0!=null?o.fy0:bb[1]),X1,v.y+(o.fy1!=null?o.fy1:bb[3])];M.pf={fl:0,hf:H_/2,rr:1,rb:1,z0:Math.min(0,h0),z1:H_};M.zt=H_;M.H=H_;M.live=false;if(h0<0)M.h0=h0;
 const S=(o.sh||[[bb[0]*.7,bb[1]*.7,bb[2]*.7,bb[3]*.7,0,H_]]).map(q=>({P:box(q[0],q[1],q[2],q[3]).map(p=>[p[0],p[1],q[5]]),lo:Math.max(0,q[4])}));M.S=S;M.shadow=M.shD=o.nosh?()=>{}:g=>pvpShadow(g,S,.34,.3);M.fig={C,x:v.x,y:v.y,h0,mx};
 M.draw=(g,c)=>{ruiCarveDraw(g,c,C,v.x,v.y,h0,{mx,...(o.dr||{})});if(o.also)o.also(g,c)};return M}
// a kind of piece of this map: what it is called, its builder v → model, what of it is solid (x0, y0, x1, y1 from its middle, or several, or a circle [x, y, r]), more for spReg
if(typeof EDCAT!='undefined'&&!EDCAT.some(c=>c[0]=='temple'))EDCAT.splice(EDCAT.findIndex(c=>c[0]=='signs'),0,['temple','Jungle temple']);
const ruiReg=(k,n,m,b,o={})=>{spReg(k,Object.assign({n,cat:'temple',m:v=>{try{return m(v)}catch(e){ruiSay(k,e);return null}},d:0,w:60,h:60,c:0},o));if(b)CMFTB[k]=Array.isArray(b)?(Array.isArray(b[0])?{bs:b,s:1,...(o.so?{so:1}:{})}:b.length==3?{c:b,s:1,...(o.so?{so:1}:{})}:{b,s:1,...(o.so?{so:1}:{})}):b};

// ================= the great court =================
// The arena of wave 20: its middle, half its size (a platform in black water, an open causeway in the middle of each side), and its twelve pillars. The map's script (tools/gen/section5-ruins.js) puts them there; a copy in the Workshop may move them
// RUISLAB: its slabs lie on a straight grid (they jump when the guardian strikes the ground)
const RUICOURT={x:2048,y:1790,rx:550,ry:450,cw:80,m:140},RUISLAB={x:1504,y:1342,w:64,h:64},RUIPIL=[[-170,-150],[170,-150],[-170,150],[170,150],[-400,-180],[400,-180],[-400,180],[400,180],[-250,-340],[250,-340],[-250,340],[250,340]].map(([a,b])=>[RUICOURT.x+a,RUICOURT.y+b]);
const RUIPL={r:33,h:150};   // a pillar: how thick, how high
// what is carved into a band: how far round (0..1 of one picture), how high (0..1) → 1 the figure, 0 the ground behind it. k 0: a cup; 1: a little man who falls, 2: one who stands with his arms up (nobody has a face)
const RUIGLY=[(u,v)=>{const x=Math.abs(u-.5);return v>.42?x<.17+(v-.42)*.24&&v<.9:v>.2?x<.055:v>.08&&x<.17},(u,v)=>Math.hypot(u-.2,(v-.42)*.9)<.12||Math.abs(v-.36+Math.sin(u*6)*.05)<.1&&u>.3&&u<.86||u>.6&&u<.68&&v>.4&&v<.62,(u,v)=>{const x=Math.abs(u-.5);return Math.hypot(x,(v-.76)*.9)<.125||v>.26&&v<.64&&x<.1+(.64-v)*.1||v>.56&&v<.9&&Math.abs(x-.2-(v-.56)*.18)<.055||v>.08&&v<=.28&&Math.abs(x-.075)<.05}];
const RUIBAND={n:8,h:24,at:[30,96]};   // a pillar's two carved bands: how many pictures round it, how high, where they begin
function ruiBand(a,z,sd){for(let i=0;i<2;i++){const v=(z-RUIBAND.at[i])/RUIBAND.h;if(v<0||v>1)continue;if(v<.09||v>.91)return 2;const w=((a/6.28319*RUIBAND.n)%1+1)%1;return RUIGLY[(sd+i*2+(i?Math.floor((a/6.28319*RUIBAND.n+RUIBAND.n)%RUIBAND.n)%2:0))%3](w,v)?1:0}return-1}
// a pillar of granite: a square foot, a round shaft with two carved bands, a broad square head; sd: which of its four looks
function ruiPillarSpec(sd,o={}){const r=RUIPL.r-3,H_=RUIPL.h,B=RUIB,top=o.top||H_,shaft=(a,z)=>{const b=ruiBand(a,z,sd);return r-1.6*(z-14)/112+(b==2?1.8:b==1?1.4:b==0?-1.4:0)+(ruiN3(Math.cos(a)*3,Math.sin(a)*3,z/16,sd+31)-.5)*2.4-(Math.abs((z-14)%28)<1.1?1.3:0)},
  P=[B.block(0,0,5,38,38,5,1.6),B.col(0,0,9,17,35,{e:3}),B.col(0,0,14,Math.min(top,128),shaft,{m:r+4})];
 if(top>=H_-1)P.push(B.any([-38,-38,122,38,38,137],(x,y,z)=>{const u=ruiCl((z-122)/15,0,1),R=r-2+u*u*7;return Math.max(Math.hypot(x,y)-R,122-z,z-137)*.9},2),B.block(0,0,143,37,37,7,1.4));
 // knocked about: a corner of the head gone, a bite out of the foot, chips along the shaft
 const c=[[1,1],[-1,1],[1,-1],[-1,-1]][sd%4];if(top>=H_-1)P.push(B.ball(c[0]*41,c[1]*41,148,15+sd%3*3,14,12,0,1));P.push(B.ball(-c[0]*42,c[1]*40,6,12,11,10,0,1));for(let i=0;i<8;i++){const a=pvHash(i,sd,9321)*6.283,z=18+pvHash(i,sd,9322)*104,e=3+pvHash(i,sd,9323)*4;P.push(B.ball(Math.cos(a)*(r+1.4),Math.sin(a)*(r+1.4),z,e,e,e*1.3,0,1))}
 if(o.cut)P.push(...o.cut);return{w:40,d:40,z0:0,z1:o.z1||H_,st:2,q:1,P,sd,t0:1.5,moss:.34+sd%3*.08,mz:40,crack:[[8,28,64+sd*9,.7,.1,.5,40],[-14,20,92-sd*6,.5,-.2,-.6,34]],tone:(x,y,z,gx,gy,gz)=>{if(z<14||z>126||gz>.6)return 0;const b=ruiBand(Math.atan2(y,x),z,sd);return b==2?-.5:b==1?-1.1:b==0?1.3:0},...(o.more||{})}}
const ruiPillarC=sd=>ruiCarve('pillar'+sd,()=>ruiPillarSpec(sd));
const RUIPLHD=[[-37,-37,37,37,0,10],[-31,-31,31,31,10,136],[-37,-37,37,37,136,150]],RUIPLSH=[[-34,-34,34,34,0,150]];
// (var under .5: one of its four looks; .5 and up: broken off, the guardian has run into it. What is left then is hers: bosses/petra.js ptrStump, or the plain stump below)
ruiReg('ruipillar','Great pillar of granite (var 0 to .49: its looks, .5 and up: broken off)',v=>{const k=v.o&&+v.o.vr||0;if(k>=.5)return typeof ptrStump=='function'?ptrStump(v):ruiStump(v);return ruiFig(v,ruiPillarC(Math.floor(ruiCl(v.o&&v.o.vr!=null?k*2:ruiH(v,1),0,.999)*4)),{hide:RUIPLHD,sh:RUIPLSH})},[0,0,33],{w:80,h:150});
// what is left of one: its foot and a jagged piece of the shaft (ruistump); a drum of a fallen one lying on its side (ruidrum: rot 0 lies east to west, 90 north to south)
const ruiStumpC=sd=>ruiCarve('stump'+sd,()=>{const S=ruiPillarSpec(sd,{top:64,z1:62}),B=RUIB;S.P.push(B.any([-40,-40,22,40,40,70],(x,y,z)=>{const a=Math.atan2(y,x),h=26+13*Math.sin(a*2+sd)+9*Math.sin(a*5+sd*2)+(ruiN3(x/7,y/7,1,sd+41)-.5)*22;return h-z},0,1));S.crack=[];return S});
const ruiStump=v=>ruiFig(v,ruiStumpC(Math.floor(ruiH(v,2)*3.999)),{hide:[[-37,-37,37,37,0,10],[-29,-29,29,29,10,38]],sh:[[-32,-32,32,32,0,36]]});
ruiReg('ruistump','Stump of a great pillar',ruiStump,[0,0,33],{w:80,h:62,so:1});
// one drum of the pillar as a piece built of faces (a carving cannot be turned over in the air, this can: world/wreck.js wrkPose): h high, i which of its drums (its bands, its cracks), v where it stands. For the guardian, who sends them tumbling
const ruiDrumTx=(h,i)=>ruiTx('drumside|'+h+'|'+i,216,h*2,(q,W_,H_)=>{const T=RUIRMP.stone;for(let y=0;y<H_;y+=2)for(let x=0;x<W_;x+=2){const a=x/W_*6.28319,z=h-y/2,b=i%2?ruiBand(a,RUIBAND.at[0]+z/h*RUIBAND.h,i):-1,n=ruiN(x/16,y/14,W_/16|0,9,i+9331)*1.7+pvHash(x>>1,y>>1,i+9332)*1.2,t=2.1+n+(b==2?-.6:b==1?-1.1:b==0?1.2:0)+(y<3?-.8:y>H_-5?1.4:0);spR(q,T[ruiCl(Math.round(t),0,7)],x,y,2,2)}for(let k=0;k<2;k++){let u=pvHash(k,i,9333)*W_,y=0;while(y<H_){spR(q,T[6],u,y,1.4,2);u+=(pvHash(y,k+i,9334)-.5)*5;y+=2}}});
const ruiDrumEnd=()=>ruiTx('drumend',64,64,q=>{const T=RUIRMP.stone;for(let y=0;y<64;y+=2)for(let x=0;x<64;x+=2){const d=Math.hypot(x-32,y-32);spR(q,T[ruiCl(Math.round(2.4+pvHash(x>>1,y>>1,9335)*1.8+(d>27?1:0)+(Math.abs(d-14)<1.4?1:0)+(d<4?3:0)),0,7)],x,y,2,2)}});
function ruiDrum(v,h=26,i=0){const K=pvpKit(v,0),{W3,V3}=K.Fr,r=RUIPL.r-3,n=16,T=ruiDrumTx(Math.round(h),i),E=ruiDrumEnd(),p=(a,z)=>W3(Math.cos(a)*r,Math.sin(a)*r,z);
 for(let k=0;k<n;k++){const a=k/n*6.28319,b=(k+1)/n*6.28319,m=(a+b)/2,A=p(a,h),B=p(b,h),l=Math.hypot(B[0]-A[0],B[1]-A[1]),u=T.width/n;K.F.push({P:[p(a,0),p(b,0),B,A],n:V3(Math.cos(m),Math.sin(m),0),col:RUIRMP.stone[3],tex:T,O:[A[0]-(B[0]-A[0])*k,A[1]-(B[1]-A[1])*k,h],Ua:[(B[0]-A[0])/u,(B[1]-A[1])/u,0],Va:[0,0,-h/T.height]});void l}
 for(const z of[0,h])K.F.push({P:Array.from({length:n},(_,k)=>p(k/n*6.28319,z)),n:[0,0,z?1:-1],col:RUIRMP.stone[2],tex:E,O:W3(-r,-r,z),Ua:V3(r*2/64,0,0),Va:V3(0,r*2/64,0)});
 const O=Array.from({length:12},(_,k)=>{const q=p(k/12*6.28319,0);return[q[0],q[1],0]});K.S.push({P:O.map(q=>[q[0],q[1],h]),lo:0});K.hide(O,0,h);return K.done(h)}
const ruiDrumC=(sd,ns)=>ruiCarve('drum'+sd+ns,()=>{const B=RUIB,r=29,l=34,f=(a,z,b)=>{const R=Math.hypot(a,z-r)-r-(ruiN3(a/6,b/9,z/6,sd+51)-.5)*3+(Math.abs(b)>l-9&&Math.abs(b)<l-6?1.4:0),e=l+(ruiN3(a/8,z/8,3,sd+52)-.5)*9*(b>0?1:.3)-Math.abs(b);return Math.max(R,-e)*.96};return{w:ns?32:42,d:ns?42:32,z0:0,z1:60,st:2,q:1,P:[B.any(ns?[-32,-42,0,32,42,60]:[-42,-32,0,42,32,60],ns?(x,y,z)=>f(x,z,y):(x,y,z)=>f(y,z,x))],sd,moss:.5,mz:26}});
ruiReg('ruidrum','Drum of a fallen pillar (rot 0: lies east to west, 90: north to south)',v=>{const ns=Math.round((((+(v.o&&v.o.r)||0)%180)+180)%180/90)%2;return ruiFig(v,ruiDrumC(Math.floor(ruiV(v)*2.999),ns),{hide:[ns?[-26,-34,26,34,0,54]:[-34,-24,34,26,0,54]],sh:[ns?[-24,-34,24,34,0,50]:[-34,-24,34,24,0,50]]})},{b:[-36,-26,36,28],s:1},{w:90,h:84});
