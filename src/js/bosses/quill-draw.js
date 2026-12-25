//# bosses/quill-draw.js — the sculptor Dr. Quill is drawn with, live: solids and needles in space, their light, shadow and ink line, painted as pixel art into one small picture (Dec 25, 2026)
//# No sheet: a figure is a list of solids made anew for every picture, so it can turn any way, reach anywhere, open, curl up, grow and freeze. Used by bosses/quill-figure.js; any other creature could use it.
//#   qllStart(yaw, pitch, x, y)   an empty picture (QLLB.w × QLLB.h) looked at from pitch degrees above, the figure's foot at x, y in it; yaw is the game's angle (0 east, π/2 toward us)
//#   qllE(c, r, m, o)  an egg: middle, radii, material; o.ax its three axes · qllC(a, b, ra, rb, m, o)  a limb from a to b · qllT(a, b, c, m, o)  a piece of cloth · qllN(a, b, w, m, o)  a needle from root to tip
//#       o: {g: group and k: how softly parts of one group run into each other (px), ly: 1 for the upper picture, nl: 1 throws no ink line, v: a number for the material}
//#   qllEnd(o)  light and line; o: {fr: 0..1 frost, wh: 0..1 a white flash, tn: a tone added}. → {x, y, w, h}: the part of the picture that is painted (QLLB.px the lower picture, QLLB.p2 the upper: 32-bit colours)
//# Space: f forward, l to her left, z up, one unit is one pixel. A material: {r: ramp (qllRamp(dark … light)), f(a, b, c, o) → tone −1…1, may set QLLB.q = another ramp; NaN: a hole, fl: 1 not lit}
const QLLB={w:660,h:560,z:null,q:0,V:new Float64Array(9),L:[0,0,1],ox:0,oy:0,x0:1e9,y0:1e9,x1:-1,y1:-1},QLLR=[];
const qllRamp=(...L)=>{const c=L.map(h=>{const v=parseInt(h.slice(1),16);return(255<<24|(v&255)<<16|(v>>8&255)<<8|v>>16)>>>0});QLLR.push({c:Uint32Array.from(c),n:c.length,dk:qllMixC(c[0],0xff140a12,.45)});return QLLR.length-1};
function qllMixC(a,b,k){const f=s=>Math.round((a>>>s&255)*(1-k)+(b>>>s&255)*k);return(255<<24|f(16)<<16|f(8)<<8|f(0))>>>0}
const QLLINK=0xff1a0c12,QLLICE=qllRamp('#28527e','#4479a8','#6aa2cb','#94c6e2','#bfe2f2','#e2f4fb','#ffffff'),QLLICEQ=qllRamp('#5f93bf','#8fbfde','#c2e2f2','#eaf8fd','#ffffff');
function qllBuf(){const B=QLLB;if(!B.z){const n=B.w*B.h;for(const k of['z','a','b','c','t'])B[k]=new Float32Array(n);for(const k of['m','g','f'])B[k]=new Uint8Array(n);B.px=new Uint32Array(n);B.p2=new Uint32Array(n);B.z.fill(-1e9)}return B}
function qllStart(yaw,pitch,x,y){const B=qllBuf(),c=Math.cos(yaw),s=Math.sin(yaw),e=pitch*Math.PI/180,ce=Math.cos(e),se=Math.sin(e),V=B.V;
 // rows: right, down, toward us
 V[0]=c;V[1]=s;V[2]=0;V[3]=s*se;V[4]=-c*se;V[5]=-ce;V[6]=s*ce;V[7]=-c*ce;V[8]=se;B.ox=x;B.oy=y;B.ce=ce;B.se=se;
 {const q=[-.5,.55*se-.85*ce,.55*ce+.85*se],l=Math.hypot(...q);B.L=q.map(v=>v/l)}
 // the last picture is wiped where it was
 for(let j=Math.max(0,B.y0-1),J=Math.min(B.h-1,B.y1+1);j<=J;j++){const a=j*B.w+Math.max(0,B.x0-1),b=j*B.w+Math.min(B.w-1,B.x1+1)+1;B.z.fill(-1e9,a,b);B.g.fill(0,a,b);B.px.fill(0,a,b);B.p2.fill(0,a,b)}
 B.x0=B.y0=1e9;B.x1=B.y1=-1;B.up=0}
// where a point of the figure is in the picture: [x, y, how near]
const qllAt=v=>{const V=QLLB.V;return[V[0]*v[0]+V[1]*v[1]+QLLB.ox,V[3]*v[0]+V[4]*v[1]+V[5]*v[2]+QLLB.oy,V[6]*v[0]+V[7]*v[1]+V[8]*v[2]]};
const qllGrow=(x0,y0,x1,y1)=>{const B=QLLB;if(x0<B.x0)B.x0=x0;if(y0<B.y0)B.y0=y0;if(x1>B.x1)B.x1=x1;if(y1>B.y1)B.y1=y1};
// one dot of a solid: the nearest wins; two of one group that are nearly as near run into each other
function qllPut(i,z,x,y,c,t,q,fl,g,k){const B=QLLB,zo=B.z[i];if(k>0&&B.g[i]===g){const d=z-zo;if(d<=-k)return;if(d<k){const h=.5+.5*d/k,e=1-h;z=zo*e+z*h+k*h*e;x=B.a[i]*e+x*h;y=B.b[i]*e+y*h;c=B.c[i]*e+c*h;const l=1/Math.sqrt(x*x+y*y+c*c||1);x*=l;y*=l;c*=l;t=B.t[i]*e+t*h;if(h<.5){q=B.m[i];fl=B.f[i]}}}else if(z<=zo)return;
 B.z[i]=z;B.a[i]=x;B.b[i]=y;B.c[i]=c;B.t[i]=t;B.m[i]=q;B.f[i]=fl;B.g[i]=g}
const QLLO={},qllFl=(m,o)=>(m.fl?1:0)|(o.nl||m.nl?2:0)|(o.ly?4:0)|(m.qu?8:0);
function qllE(c,r,m,o=QLLO){const B=QLLB,V=B.V,w=B.w,A=o.ax,g=o.g||0,k=o.k||0,fl=qllFl(m,o),R=qllE.R,p=qllAt(c);let ex=0,ey=0;if(o.ly)B.up=1;
 for(let i=0;i<3;i++){const a=A?A[i][0]:i==0?1:0,b=A?A[i][1]:i==1?1:0,d=A?A[i][2]:i==2?1:0,x=V[0]*a+V[1]*b,y=V[3]*a+V[4]*b+V[5]*d,z=V[6]*a+V[7]*b+V[8]*d,q=r[i];ex+=q*q*x*x;ey+=q*q*y*y;R[i*3]=x/q;R[i*3+1]=y/q;R[i*3+2]=z/q}
 ex=Math.sqrt(ex);ey=Math.sqrt(ey);const x0=Math.max(1,Math.floor(p[0]-ex)),x1=Math.min(w-2,Math.ceil(p[0]+ex)),y0=Math.max(1,Math.floor(p[1]-ey)),y1=Math.min(B.h-2,Math.ceil(p[1]+ey));if(x1<x0||y1<y0)return;qllGrow(x0,y0,x1,y1);
 const[a0,b0,c0,a1,b1,c1,a2,b2,c2]=R,al=c0*c0+c1*c1+c2*c2,f=m.f,zb=B.z;
 for(let y=y0;y<=y1;y++){const py=y+.5-p[1];for(let x=x0;x<=x1;x++){const px=x+.5-p[0],u0=a0*px+b0*py,u1=a1*px+b1*py,u2=a2*px+b2*py,be=c0*u0+c1*u1+c2*u2,di=be*be-al*(u0*u0+u1*u1+u2*u2-1);if(di<0)continue;const t=(Math.sqrt(di)-be)/al,z=p[2]+t,i=y*w+x;if(z<=zb[i]-k)continue;
   const q0=u0+c0*t,q1=u1+c1*t,q2=u2+c2*t;let tn=0;B.q=m.r;if(f){tn=f(q0,q1,q2,o);if(tn!==tn)continue}let nx=q0*a0+q1*a1+q2*a2,ny=q0*b0+q1*b1+q2*b2,nz=q0*c0+q1*c1+q2*c2;const l=1/Math.sqrt(nx*nx+ny*ny+nz*nz||1);qllPut(i,z,nx*l,ny*l,nz*l,tn,B.q,fl,g,k)}}}
qllE.R=new Float64Array(9);
// (the material of a limb gets: how far along it 0..1, the side it looks to −1..1 (toward o.sd, else to her left), and how far round to the front; o)
function qllC(a,b,ra,rb,m,o=QLLO){const B=QLLB,w=B.w,g=o.g||0,k=o.k||0,fl=qllFl(m,o),A=qllAt(a),E=qllAt(b),dx=E[0]-A[0],dy=E[1]-A[1],dz=E[2]-A[2],L=Math.hypot(dx,dy,dz);if(o.ly)B.up=1;if(L<.02){qllE(a,[ra,ra,ra],m,o);return}
 const wx=dx/L,wy=dy/L,wz=dz/L,a2=1-wz*wz,R=Math.max(ra,rb),x0=Math.max(1,Math.floor(Math.min(A[0]-ra,E[0]-rb))),x1=Math.min(w-2,Math.ceil(Math.max(A[0]+ra,E[0]+rb))),y0=Math.max(1,Math.floor(Math.min(A[1]-ra,E[1]-rb))),y1=Math.min(B.h-2,Math.ceil(Math.max(A[1]+ra,E[1]+rb)));void R;if(x1<x0||y1<y0)return;qllGrow(x0,y0,x1,y1);
 const f=m.f,zb=B.z,sl=(rb-ra)/L;let S=null,T=null;if(f){// two directions round the limb: S to the side, T to the front
  const W=[b[0]-a[0],b[1]-a[1],b[2]-a[2]].map(v=>v/L),q=o.sd||[0,1,0],d=q[0]*W[0]+q[1]*W[1]+q[2]*W[2];let s=[q[0]-W[0]*d,q[1]-W[1]*d,q[2]-W[2]*d],l=Math.hypot(...s);if(l<.05){s=[1-W[0]*W[0],-W[0]*W[1],-W[0]*W[2]];l=Math.hypot(...s)||1}s=s.map(v=>v/l);let t=[s[1]*W[2]-s[2]*W[1],s[2]*W[0]-s[0]*W[2],s[0]*W[1]-s[1]*W[0]];if(Math.abs(t[0])>.02?t[0]<0:t[2]<0)t=t.map(v=>-v);const V=B.V,vw=v=>[V[0]*v[0]+V[1]*v[1],V[3]*v[0]+V[4]*v[1]+V[5]*v[2],V[6]*v[0]+V[7]*v[1]+V[8]*v[2]];S=vw(s);T=vw(t)}
 for(let y=y0;y<=y1;y++){const qy=y+.5-A[1];for(let x=x0;x<=x1;x++){const qx=x+.5-A[0],i=y*w+x,s0=qx*wx+qy*wy,q2=qx*qx+qy*qy;let z=-1e9,s=0,r=0;
   if(a2>.004){let sg=s0/a2;sg=sg<0?0:sg>L?L:sg;r=ra+sl*sg;for(let n=0;n<2;n++){const b2=-wz*s0,d=b2*b2-a2*(q2-s0*s0-r*r);if(d<0){z=-1e9;break}z=(Math.sqrt(d)-b2)/a2;s=s0+z*wz;if(n==0){const c=s<0?0:s>L?L:s;r=ra+sl*c}}if(z>-1e8&&(s<0||s>L))z=-1e9}
   {const d=ra*ra-q2;if(d>0){const c=Math.sqrt(d);if(c>z){z=c;s=0;r=ra}}const ux=qx-dx,uy=qy-dy,e=rb*rb-ux*ux-uy*uy;if(e>0){const c=dz+Math.sqrt(e);if(c>z){z=c;s=L;r=rb}}}
   if(z<-1e8||A[2]+z<=zb[i]-k)continue;let nx=(qx-wx*s)/r-wx*sl,ny=(qy-wy*s)/r-wy*sl,nz=(z-wz*s)/r-wz*sl;const l=1/Math.sqrt(nx*nx+ny*ny+nz*nz||1);nx*=l;ny*=l;nz*=l;let tn=0;B.q=m.r;if(f){tn=f(s/L,nx*S[0]+ny*S[1]+nz*S[2],nx*T[0]+ny*T[1]+nz*T[2],o);if(tn!==tn)continue}qllPut(i,A[2]+z,nx,ny,nz,tn,B.q,fl,g,k)}}}
// a piece of cloth (seen from both sides); the material gets the three corners' shares of the point
function qllT(a,b,c,m,o=QLLO){const B=QLLB,w=B.w,g=o.g||0,k=o.k||0,fl=qllFl(m,o),P=qllAt(a),Q=qllAt(b),R=qllAt(c),D=(Q[0]-P[0])*(R[1]-P[1])-(R[0]-P[0])*(Q[1]-P[1]);if(o.ly)B.up=1;if(Math.abs(D)<.05)return;const x0=Math.max(1,Math.floor(Math.min(P[0],Q[0],R[0]))),x1=Math.min(w-2,Math.ceil(Math.max(P[0],Q[0],R[0]))),y0=Math.max(1,Math.floor(Math.min(P[1],Q[1],R[1]))),y1=Math.min(B.h-2,Math.ceil(Math.max(P[1],Q[1],R[1])));if(x1<x0||y1<y0)return;qllGrow(x0,y0,x1,y1);
 const ax=Q[0]-P[0],ay=Q[1]-P[1],az=Q[2]-P[2],bx=R[0]-P[0],by=R[1]-P[1],bz=R[2]-P[2];let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const l=(nz<0?-1:1)/Math.hypot(nx,ny,nz);nx*=l;ny*=l;nz*=l;const f=m.f,zb=B.z,e=o.e==null?.012:o.e;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const px=x+.5-P[0],py=y+.5-P[1],v=(px*by-py*bx)/D,u=(ax*py-ay*px)/D;/* v: share of b, u: share of c */if(v<-e||u<-e||u+v>1+e)continue;const z=P[2]+az*v+bz*u,i=y*w+x;if(z<=zb[i]-k)continue;let tn=0;B.q=m.r;if(f){tn=f(1-u-v,v,u,o);if(tn!==tn)continue}qllPut(i,z,nx,ny,nz,tn,B.q,fl,g,k)}}
// a needle: thickest a quarter of the way up, a point at the end; its material gets how far up a dot is (0 root … 1 tip) and o
function qllN(a,b,hw,m,o=QLLO){const B=QLLB,w=B.w,g=o.g||0,fl=qllFl(m,o),A=qllAt(a),E=qllAt(b),dx=E[0]-A[0],dy=E[1]-A[1],dz=E[2]-A[2],l2=Math.hypot(dx,dy),n=Math.max(Math.abs(dx),Math.abs(dy)),f=m.f;if(o.ly)B.up=1;
 const put=(x,y,u,s,h,tx,ty)=>{if(x<1||y<1||x>w-2||y>B.h-2)return;const e=Math.sqrt(Math.max(0,1-s*s)),z=A[2]+dz*u+h*e*.9+.4,i=y*w+x;if(z<=B.z[i])return;B.q=m.r;let tn=0;if(f){tn=f(u,s,0,o);if(tn!==tn)return}qllPut(i,z,tx*s,ty*s,Math.max(.15,e),tn,B.q,fl,g,0)};
 if(n<1.2){const X_=Math.floor(E[0]),Y_=Math.floor(E[1]),h=Math.max(.6,hw);qllGrow(X_-2,Y_-2,X_+2,Y_+2);for(let j=-Math.floor(h);j<=h;j++)for(let i=-Math.floor(h);i<=h;i++)if(i*i+j*j<=h*h+.3)put(X_+i,Y_+j,i||j?.3:1,Math.min(1,Math.hypot(i,j)/h),h,i/h,j/h);return}
 qllGrow(Math.max(1,Math.floor(Math.min(A[0],E[0])-hw-1)),Math.max(1,Math.floor(Math.min(A[1],E[1])-hw-1)),Math.min(w-2,Math.ceil(Math.max(A[0],E[0])+hw+1)),Math.min(B.h-2,Math.ceil(Math.max(A[1],E[1])+hw+1)));
 const hz=Math.abs(dx)>=Math.abs(dy),M0=hz?A[0]:A[1],M=hz?dx:dy,N0=hz?A[1]:A[0],N=hz?dy:dx,sg=M>0?1:-1,co=Math.abs(M)/l2,tx=-dy/l2,ty=dx/l2,sgn=hz?(ty>0?1:-1):(tx>0?1:-1),u0=o.u0||0,ku=1-u0;
 for(let t=Math.floor(M0),T=Math.floor(M0+M),j=0;j<=n+1;j++,t+=sg){let u=(t+.5-M0)/M;if(u<0)u=0;if(u>1){if(j>n)break;u=1}const v=u0+u*ku,h=Math.max(.42,hw*(v<.22?.62+v*1.73:1.06*(1-v)/.78+.05)),c=N0+N*u,e=h/co;let p=Math.round(c-e),q=Math.round(c+e)-1;if(q<p)p=q=Math.floor(c);for(let s=p;s<=q;s++){const k=cl((s+.5-c)/e,-1,1)*sgn;hz?put(t,s,v,k,h,tx,ty):put(s,t,v,k,h,tx,ty)}if(t===T)break}}
// ---------- light and line ----------
const QLLAO=[[3,0],[-3,0],[0,3],[0,-3],[6,4],[-6,4],[5,-6],[-5,-6]],QLLSH=[2.4,4.6,7.4,11,16,23,32,44],qllHs=(a,b,c=0)=>{let h=Math.imul(a,374761393)+Math.imul(b,668265263)+Math.imul(c,2147483647)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
function qllEnd(o=QLLO){const B=QLLB,w=B.w,H=B.h,{z,a,b,c,t,m,f,px,p2,x0,y0,x1,y1}=B,[lx,ly,lz]=B.L,lh=Math.hypot(lx,ly)||1,ux=lx/lh,uy=ly/lh,rz=lz/lh,uy_=-B.ce,uz_=B.se,ns=QLLSH.length,SX=QLLSH.map(v=>v*ux),SY=QLLSH.map(v=>v*uy),SZ=QLLSH.map(v=>v*rz+1.1),fr=o.fr||0,wh=o.wh||0,T0=o.tn||0,fy=o.fy==null?B.oy:o.fy,low=o.lo?1:0;if(x1<x0)return{x:0,y:0,w:0,h:0};
 for(let y=y0;y<=y1;y++)for(let x=x0,i=y*w+x0;x<=x1;x++,i++){const zi=z[i];if(zi<-1e8)continue;const F=f[i];let R=QLLR[m[i]],l,C;
  if(F&1)l=t[i];
  else{const X_=a[i],Y_=b[i],Z_=c[i];let kd=X_*lx+Y_*ly+Z_*lz,s=1,ao=0;if(kd<0)kd=0;
   if(kd>0&&!low)for(let j=0;j<ns;j++){const xx=(x+.5+SX[j])|0,yy=(y+.5+SY[j])|0;if(xx<0||yy<0||xx>=w||yy>=H)break;const q=z[yy*w+xx],h=zi+SZ[j];if(q>h&&q<h+46){s=j<2?.35:j/ns*.5;break}}
   if(!(F&8)){const iz=Z_<.28?.28:Z_;for(let j=0;j<(low?4:8);j++){const e=QLLAO[j],xx=x+e[0],yy=y+e[1];if(xx<0||yy<0||xx>=w||yy>=H)continue;const d=z[yy*w+xx]-zi+(X_*e[0]+Y_*e[1])/iz;if(d>1.2&&d<40)ao+=d>7?1:(d-1.2)/5.8}ao*=low?.25:.125}
   const up=(Y_*uy_+Z_*uz_)*.5+.5,rm=1-(Z_<0?0:Z_);l=.10+.62*kd*(.28+.72*s)+.24*up+.1*rm*rm*rm*up-.46*ao+t[i]}
  l+=T0;if(fr>0){const n=qllHs(x>>1,y>>1,5)*.5+qllHs(x>>3,y>>3,9)*.5,k=(F&8)?fr*1.25:fr*1.12;if(n<k){const q=F&8?QLLICEQ:QLLICE;l=F&1?Math.min(1,l*.6+.4):l*.86+.16;if(qllHs(x,y,3)<.02*fr)l=1;R=QLLR[q]}}
  const n=R.n;let k=(l*n*1.06)|0;k=k<0?0:k>=n?n-1:k;C=R.c[k];
  // the ink line on whoever stands behind
  if(!(F&1&&F&2)){let g=0;for(let j=0;j<4;j++){const e=j==0?i-1:j==1?i+1:j==2?i-w:i+w,d=z[e]-zi;if(d>(F&8?2.6:4.2)&&!(f[e]&2)){g=1;break}}if(g)C=fr>.6?QLLR[QLLICE].c[0]:R.dk}
  if(wh>0)C=qllMixC(C,0xffffffff,wh);if(F&4)p2[i]=C;else px[i]=C}
 // … and round the whole of her
 const X0=Math.max(0,x0-1),Y0=Math.max(0,y0-1),X1=Math.min(w-1,x1+1),Y1=Math.min(H-1,y1+1),ik=fr>.6?0xff5a3216:QLLINK;for(let y=Y0;y<=Y1;y++)for(let x=X0,i=y*w+X0;x<=X1;x++,i++){if(z[i]>-1e8)continue;const e=x>0&&z[i-1]>-1e8?i-1:x<w-1&&z[i+1]>-1e8?i+1:y>0&&z[i-w]>-1e8?i-w:y<H-1&&z[i+w]>-1e8?i+w:-1;if(e>=0)(f[e]&4?p2:px)[i]=ik}
 B.x0=X0;B.y0=Y0;B.x1=X1;B.y1=Y1;return{x:X0,y:Y0,w:X1-X0+1,h:Y1-Y0+1}}
// ---------- bones ----------
const qllSub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],qllAdd=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],qllLen=a=>Math.hypot(a[0],a[1],a[2]),qllNm=a=>{const l=qllLen(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},qllDot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],qllCr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],qllLp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
// two bones from a to b (l1, l2 long), the joint pushed toward d; too far: they are drawn out
const qllBone=(a,b,l1,l2,d)=>{const v=qllSub(b,a),D=qllLen(v)||1,k=Math.max(1,D/(l1+l2-.4)),p=l1*k,q=l2*k,n=[v[0]/D,v[1]/D,v[2]/D],x=(p*p-q*q+D*D)/(2*D),h=Math.sqrt(Math.max(0,p*p-x*x)),c=qllDot(d,n);let e=qllAdd(d,n,-c);e=qllLen(e)<.01?[0,0,1]:qllNm(e);return qllAdd(qllAdd(a,n,x),e,h)};
// turning: about the axis to her left (a nod: + forward), about the upright (+ to her … the way the game's angles go), about forward (a tilt)
const qllRy=(v,a)=>{const c=Math.cos(a),s=Math.sin(a);return[v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c]},qllRz=(v,a)=>{const c=Math.cos(a),s=Math.sin(a);return[v[0]*c+v[1]*s,-v[0]*s+v[1]*c,v[2]]},qllRx=(v,a)=>{const c=Math.cos(a),s=Math.sin(a);return[v[0],v[1]*c-v[2]*s,v[1]*s+v[2]*c]};
