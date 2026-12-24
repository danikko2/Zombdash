//# bosses/sea-draw.js — a small software renderer for one huge figure (Gill at sea, bosses/sea-gill.js): meshes on bones, drawn into a picture of 2 px cells with a depth for each, a few colours per material, dither, dark outlines, and the water he stands in (Dec 23, 2026)
// ---------- meshes into pixels ----------
// A figure this big as ready pictures would be hundreds of megabytes, or a blown-up small one. So he is a real model, turned into pixels for every frame: no pictures to keep, any direction, any pose, and each
// cell knows how high above the deck it is, which says by itself what stands before what (the 2.5D view's camera looks straight down from PVZ: on one ray the higher thing is the nearer one).
//   seaMk()                    a builder: v(x, y, z, nx, ny, nz, shade, blend, bone[, second bone, how much on the first, 1: on a thin sheet, lit from whichever side is seen]) → its number; t(a, b, c, material, part, [u, v] × 3); done() → the mesh
//   seaRasOpen(q)              a clean picture for this frame: cells of q px over the window
//   seaRasMesh(m, B, o)        draws mesh m, each point moved by its bone (B: 12 numbers a bone, rows [right, …, place]); o: lights
//   seaRasDone(o)              colours, water, outlines → an ImageData of the part he covers; o.front: only the cells nearer to us than the boat
// A material (SEAMT_): a its ramp, b the ramp it goes over into where a point's blend is over .5, tx its texture, am how strong, two: seen from both sides, lit: shines by itself.
// Depth: kept as k = 1 / (1 − h / PVZ): even across a flat face on the screen, bigger = higher = nearer.
const SEARS={w:0,h:0,q:2,x0:0,y0:0,Z:null,C:null,I:null,A:null,E:null,bx0:0,by0:0,bx1:-1,by1:-1,tri:0};   // (A, E: from where to where each row of cells was drawn on)
function seaMk(){const P=[],N=[],S=[],K=[],B=[],C=[],G=[],D=[],T=[],M=[],U=[],I=[];let two=0,thin=0;return{get n(){return S.length},get m(){return M.length},
 v(x,y,z,nx,ny,nz,s=0,k=0,b=0,c=b,g=1,d=0){D.push(d);if(d)thin=1;const l=Math.hypot(nx,ny,nz)||1;P.push(x,y,z);N.push(nx/l,ny/l,nz/l);S.push(s);K.push(k);B.push(b);C.push(c);G.push(g);if(c!==b&&g<1)two=1;return S.length-1},
 t(a,b,c,m,i,u){T.push(a,b,c);M.push(m);I.push(i);if(u)U.push(...u);else U.push(0,0,0,0,0,0)},
 done(){return{n:S.length,m:M.length,P:Float32Array.from(P),N:Float32Array.from(N),S:Float32Array.from(S),K:Float32Array.from(K),B:Uint8Array.from(B),C:two?Uint8Array.from(C):null,G:two?Float32Array.from(G):null,D:thin?Uint8Array.from(D):null,T:Uint16Array.from(T),M:Uint8Array.from(M),U:Float32Array.from(U),I:Uint8Array.from(I)}}}}
// ---- colours: ramps from dark to light, spread over 64 steps; his own light is added per frame (seaLut) ----
const SEARA={skin:['#070f12','#0c191c','#122628','#1a3633','#25493e','#345f4a','#4b7a5a','#7f9f86'],belly:['#1d211c','#33382c','#525642','#757860','#9c9b78','#c2bd94','#ded7b2'],fin:['#0a1518','#102227','#173237','#20464a','#2d5e5c','#437c72','#6a9d8c'],edge:['#2c0a10','#4e1118','#7a1c1e','#a83026','#cf5232','#ea8650'],
 ray:['#0a1214','#14221f','#23382f','#3c5644','#667d5e'],claw:['#17140f','#2d271c','#4e4630','#7f7350','#b6a87c'],tooth:['#4a4230','#7d7050','#b3a478','#e2d4a4','#fbf3d2'],mouth:['#120408','#290a11','#4a121a','#741f26','#9a3532'],tong:['#33101c','#551b2a','#7a2c3a','#9c4a50'],eye:['#c86a08','#f09a14','#ffc62e','#ffe873','#fffbd4'],pup:['#0c070a','#140a0e'],
 barn:['#4a4840','#7e7a6a','#b2ac94','#dcd6bc','#f4f0dc'],weed:['#141f0f','#273818','#44591f','#6d802a','#98a43e'],glow:['#1c8a80','#3fd0b4','#8cf6d2','#e6fff2'],duck:['#a86a08','#e09c12','#ffc928','#ffe25a','#fff4a8'],beak:['#a83c10','#e0601c','#ff8c3a'],iron:['#1c1e24','#34383f','#565c64','#828a92','#b4bcc2'],water:['#14323c','#1f4a55','#2f6b74','#5c9a9c','#a8ccc4','#ecf4ea'],foam:['#8fb4b8','#c4dcd8','#eef6ee','#ffffff']};
const SEARK=Object.keys(SEARA),SEARN={};SEARK.forEach((k,i)=>SEARN[k]=i);let SEALT=null;
// the ramps as colours of now: am [r, g, b] what the light makes of them, fl a flash of lightning, li how much of the ramp's bright end is used at all
function seaLut(am,fl){const U=SEALT||(SEALT=new Uint32Array(SEARK.length*64));for(let r=0;r<SEARK.length;r++){const R=SEARA[SEARK[r]].map(seaHex),n=R.length,own=SEARK[r]=='glow'||SEARK[r]=='eye';for(let i=0;i<64;i++){const c=R[Math.min(n-1,Math.floor(i/64*n))],m=own?[1,1,1]:am;U[r*64+i]=seaU32(...[0,1,2].map(q=>{let v=c[q]*m[q];if(fl>0)v+=(Math.min(255,c[q]*1.25+36)-v)*fl;return Math.min(255,v)|0}))}}return U}
// ---- textures: 64 × 64, a step darker or lighter: scales (rows of cells, dark where they meet, each its own tone), belly plates, wrinkled hide, a fin's fine rays ----
let SEATX=null;
function seaTex(){if(SEATX)return SEATX;const N=64,mk=f=>{const A=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++)A[y*N+x]=f(x,y);return A},h=(a,b,c)=>seaHs(a,b,c);
 const cell=(sx,sy)=>(x,y)=>{const v=y/sy,r=Math.floor(v),ro=((r%(N/sy))+N/sy)%(N/sy),u=x/sx+(r&1?.5:0),c=Math.floor(u),n=N/sx,co=((c%n)+n)%n,fx=u-c-.5,fy=v-r-.5,e=Math.hypot(fx*1.06,fy),t=h(co,ro,3);return(e>.50?-.9:e>.40?-.25:fy<-.12&&e<.36?.42:0)+(t-.5)*.8};
 return SEATX=[mk(()=>0),mk(cell(8,8)),mk((x,y)=>{const r=y%16;return(r<2?-1.1:r<4?.55:r>13?-.35:0)+(h(x>>2,y>>4,5)-.5)*.35}),mk((x,y)=>(h(x>>1,y>>1,7)-.5)*.9+(h(x>>3,y>>3,8)-.5)*.7),mk((x,y)=>(x%16<2?-.75:x%16<4?.4:0)+(h(x>>1,y>>2,9)-.5)*.4),mk(cell(16,16))]}
const SEAMT_=[{a:'skin',b:'belly',tx:1,am:7},{a:'skin',b:'mouth',tx:1,am:7},{a:'belly',b:'belly',tx:2,am:8},{a:'fin',b:'edge',tx:4,am:6,two:1},{a:'ray',b:'edge',tx:0,am:0,two:1},{a:'claw',b:'claw',tx:0,am:0},{a:'tooth',b:'tooth',tx:0,am:0},{a:'mouth',b:'mouth',tx:3,am:6,two:1},{a:'tong',b:'tong',tx:3,am:5},{a:'eye',b:'pup',tx:0,am:0},{a:'barn',b:'barn',tx:3,am:9},{a:'weed',b:'weed',tx:3,am:14,two:1},{a:'glow',b:'glow',tx:0,am:0,two:1},{a:'duck',b:'duck',tx:0,am:0},{a:'beak',b:'beak',tx:0,am:0},{a:'iron',b:'iron',tx:3,am:4},{a:'pup',b:'pup',tx:0,am:0},{a:'water',b:'foam',tx:3,am:9,two:1},{a:'skin',b:'belly',tx:5,am:8}].map(m=>Object.assign(m,{ra:SEARN[m.a]<<6,rb:SEARN[m.b]<<6}));
const SEAMA=Int32Array.from(SEAMT_,m=>m.ra),SEAMB=Int32Array.from(SEAMT_,m=>m.rb),SEAMX=Int32Array.from(SEAMT_,m=>m.tx),SEAMP=Float64Array.from(SEAMT_,m=>m.am),SEAM2=Uint8Array.from(SEAMT_,m=>m.two?1:0);
const SEAM={skin:0,gum:1,belly:2,fin:3,ray:4,claw:5,tooth:6,mouth:7,tong:8,eye:9,barn:10,weed:11,glow:12,duck:13,beak:14,iron:15,pup:16,water:17,hide:18};
// ---- the picture ----
function seaRasOpen(q){const R=SEARS,w=Math.ceil(W/q)+2,h=Math.ceil(H/q)+2;if(R.w!==w||R.h!==h||!R.Z){R.w=w;R.h=h;R.Z=new Float32Array(w*h);R.C=new Uint16Array(w*h);R.I=new Uint8Array(w*h);R.A=new Int32Array(h).fill(w);R.E=new Int32Array(h).fill(-1);R.by0=0;R.by1=-1}
 // only what was drawn on last time has to be wiped
 for(let y=R.by0;y<=R.by1;y++){if(R.E[y]>=R.A[y])R.Z.fill(0,y*w+R.A[y],y*w+R.E[y]+1);R.A[y]=w;R.E[y]=-1}R.q=q;R.x0=Math.floor(cam.x/q)*q-q;R.y0=Math.floor(cam.y/q)*q-q;R.bx0=w;R.by0=h;R.bx1=-1;R.by1=-1;R.tri=0;return R}
let SEAVX=null;
// (points first: moved by their bones, put on the picture, lit; then the triangles between them)
function seaRasMesh(m,B,o){seaRasPts(m,B,o);seaRasTri(m,o)}
function seaRasPts(m,B,o){const R=SEARS,n=m.n,w=R.w,h=R.h,q=1/R.q,cx=cam.x+W/2,cy=cam.y+H/2+PVK,Zi=1/PVZ,x0=R.x0,y0=R.y0;if(!SEAVX||SEAVX.n<n)SEAVX={n:n+500,X:new Float32Array(n+500),Y:new Float32Array(n+500),K:new Float32Array(n+500),L:new Float32Array(n+500)};
 const VX=SEAVX.X,VY=SEAVX.Y,VK=SEAVX.K,VL=SEAVX.L,P=m.P,N=m.N,S=m.S,BI=m.B,L=o.L,lx=L[0],ly=L[1],lz=L[2],am=o.am==null?.13:o.am,ka=o.kd==null?.60:o.kd,sk=o.sky==null?.24:o.sky,lp=o.lamp,ex=o.ex||0;
 const M2=m.C,GW=m.G,TH=m.D;for(let i=0,j=0;i<n;i++,j+=3){const b=BI[i]*12,px=P[j],py=P[j+1],pz=P[j+2],a=N[j],c=N[j+1],d=N[j+2];let X_=B[b]*px+B[b+1]*py+B[b+2]*pz+B[b+3],Y_=B[b+4]*px+B[b+5]*py+B[b+6]*pz+B[b+7],H_=B[b+8]*px+B[b+9]*py+B[b+10]*pz+B[b+11],nx=B[b]*a+B[b+1]*c+B[b+2]*d,ny=B[b+4]*a+B[b+5]*c+B[b+6]*d,nz=B[b+8]*a+B[b+9]*c+B[b+10]*d;
  // (where two bones share it: between where the one and where the other would have it)
  if(GW!==null){const g=GW[i];if(g<1){const e=M2[i]*12,f=1-g;X_=X_*g+(B[e]*px+B[e+1]*py+B[e+2]*pz+B[e+3])*f;Y_=Y_*g+(B[e+4]*px+B[e+5]*py+B[e+6]*pz+B[e+7])*f;H_=H_*g+(B[e+8]*px+B[e+9]*py+B[e+10]*pz+B[e+11])*f;nx=nx*g+(B[e]*a+B[e+1]*c+B[e+2]*d)*f;ny=ny*g+(B[e+4]*a+B[e+5]*c+B[e+6]*d)*f;nz=nz*g+(B[e+8]*a+B[e+9]*c+B[e+10]*d)*f}}
  const s=1/Math.sqrt(nx*nx+ny*ny+nz*nz+1e-9);nx*=s;ny*=s;nz*=s;
  const k=1/(1-(H_>880?880:H_)*Zi);VK[i]=k;VX[i]=(cx+(X_-cx)*k-x0)*q;VY[i]=(cy+(Y_-cy)*k-y0)*q;
  // light: the sun or moon, the sky from above, a rim where he turns away from us, wet highlights, the boat's lamps
  const vx=cx-X_,vy=cy-Y_,vz=PVZ-H_,vl=1/Math.sqrt(vx*vx+vy*vy+vz*vz);let nv=(nx*vx+ny*vy+nz*vz)*vl;if(TH!==null&&TH[i]===1&&nv<0){nv=-nv;nx=-nx;ny=-ny;nz=-nz}const kd=nx*lx+ny*ly+nz*lz,up=nz*.5+.5;let l=am+(kd>0?kd*ka:kd*.07)+up*sk+S[i]+ex;const ri=1-(nv<0?-nv:nv);l+=ri*ri*ri*.16*up;
  {const hx=lx+vx*vl,hy=ly+vy*vl,hz=lz+vz*vl,hn=(nx*hx+ny*hy+nz*hz)/Math.sqrt(hx*hx+hy*hy+hz*hz);if(hn>.93){const g=(hn-.93)*14.3;l+=g*g*.34}}
  if(lp){const ax=lp[0]-X_,ay=lp[1]-Y_,az=lp[2]-H_,dd=ax*ax+ay*ay+az*az,g=(nx*ax+ny*ay+nz*az)/Math.sqrt(dd);if(g>0)l+=g*lp[3]/(1+dd*lp[4])}VL[i]=l*63} }
function seaRasTri(m,o){const R=SEARS,w=R.w,h=R.h,VX=SEAVX.X,VY=SEAVX.Y,VK=SEAVX.K,VL=SEAVX.L,T=m.T,M=m.M,U=m.U,I=m.I,K_=m.K,tx=seaTex(),BY=seaTables().BY,Z=R.Z,C=R.C,ID=R.I,RA=R.A,RE=R.E,fl=o.flip?-1:1,mt=m.m,kn=o.kmin||0;let bx0=R.bx0,by0=R.by0,bx1=R.bx1,by1=R.by1,tri=0;
 for(let t=0,j=0;t<mt;t++,j+=3){const a=T[j],b=T[j+1],c=T[j+2];if(VK[a]<kn&&VK[b]<kn&&VK[c]<kn)continue;const ax=VX[a],ay=VY[a],bx=VX[b],by=VY[b],cx=VX[c],cy=VY[c],det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay),mm=M[t];if(det*fl<1e-4&&(!SEAM2[mm]||det*fl>-1e-4))continue;
  // its corners from the top one to the bottom one; what is off the picture is left out
  let x0=ax,y0=ay,x1=bx,y1=by,x2=cx,y2=cy,q;if(y1<y0){q=x0;x0=x1;x1=q;q=y0;y0=y1;y1=q}if(y2<y1){q=x1;x1=x2;x2=q;q=y1;y1=y2;y2=q;if(y1<y0){q=x0;x0=x1;x1=q;q=y0;y0=y1;y1=q}}
  if(y2<0||y0>=h)continue;const mnx=ax<bx?(ax<cx?ax:cx):bx<cx?bx:cx,mxx=ax>bx?(ax>cx?ax:cx):bx>cx?bx:cx;if(mxx<0||mnx>=w)continue;let Y0=Math.ceil(y0-.5),Y1=Math.ceil(y2-.5)-1;if(Y0<0)Y0=0;if(Y1>h-1)Y1=h-1;if(Y1<Y0)continue;tri++;
  // each quantity is a plane over the picture: its step along x and y
  const dt=1/det,e1x=(cy-ay)*dt,e1y=(ax-cx)*dt,e2x=(ay-by)*dt,e2y=(bx-ax)*dt,ka=VK[a],kb=VK[b]-ka,kc=VK[c]-ka,la=VL[a],lb=VL[b]-la,lc=VL[c]-la,u6=t*6,ua=U[u6],va=U[u6+1],ub=U[u6+2]-ua,vb=U[u6+3]-va,uc=U[u6+4]-ua,vc=U[u6+5]-va,kx=kb*e1x+kc*e2x,ky=kb*e1y+kc*e2y,lx=lb*e1x+lc*e2x,ly=lb*e1y+lc*e2y,ux=ub*e1x+uc*e2x,uy=ub*e1y+uc*e2y,vx=vb*e1x+vc*e2x,vy=vb*e1y+vc*e2y,sl=(x2-x0)/(y2-y0),s1=y1>y0?(x1-x0)/(y1-y0):0,s2=y2>y1?(x2-x1)/(y2-y1):0;
  if(Y0<by0)by0=Y0;if(Y1>by1)by1=Y1;if(mnx<bx0)bx0=mnx<0?0:mnx|0;if(mxx>bx1)bx1=mxx>=w-1?w-1:mxx+1|0;const TX=tx[SEAMX[mm]],amp=SEAMP[mm],id=I[t],pa=K_[a],pb=K_[b],pc=K_[c],mix=!(pa<.42&&pb<.42&&pc<.42||pa>.58&&pb>.58&&pc>.58),rr=pa>.5?SEAMB[mm]:SEAMA[mm];
  for(let y=Y0;y<=Y1;y++){const yy=y+.5,xl=x0+(yy-y0)*sl,xs=yy<y1?x0+(yy-y0)*s1:x1+(yy-y1)*s2;let i0,i1;if(xl<xs){i0=Math.ceil(xl-.5);i1=Math.ceil(xs-.5)-1}else{i0=Math.ceil(xs-.5);i1=Math.ceil(xl-.5)-1}if(i0<0)i0=0;if(i1>w-1)i1=w-1;if(i1<i0)continue;if(i0<RA[y])RA[y]=i0;if(i1>RE[y])RE[y]=i1;
   const dx=i0+.5-ax,dy=yy-ay,br=(y&3)<<2,o1=y*w+i1;let k=ka+kx*dx+ky*dy,l=la+lx*dx+ly*dy,u=ua+ux*dx+uy*dy,v=va+vx*dx+vy*dy,oo=y*w+i0,i=i0;
   // (one ramp all over it, or the blend of two)
   if(!mix)for(;oo<=o1;oo++,i++,k+=kx,l+=lx,u+=ux,v+=vx){if(k<=Z[oo])continue;Z[oo]=k;const e=l+TX[((v&63)<<6)|(u&63)]*amp+BY[br|(i&3)]*7;C[oo]=rr|(e<0?0:e>63?63:e);ID[oo]=id}
   else{const px=(pb-pa)*e1x+(pc-pa)*e2x,py=(pb-pa)*e1y+(pc-pa)*e2y,ra=SEAMA[mm],rb=SEAMB[mm],tm=mm===17?.32:0;let p=pa+px*dx+py*dy;for(;oo<=o1;oo++,i++,k+=kx,l+=lx,p+=px,u+=ux,v+=vx){if(k<=Z[oo])continue;Z[oo]=k;const d=BY[br|(i&3)],q=TX[((v&63)<<6)|(u&63)],e=l+q*amp+d*7;C[oo]=(p+d*.16+q*tm>.5?rb:ra)|(e<0?0:e>63?63:e);ID[oo]=id}}}}
 R.tri+=tri;R.bx0=bx0;R.by0=by0;R.bx1=bx1;R.by1=by1}
// ---- the finished picture. kw: the water's depth number; ln: the outline's colour; wa: the water's colour (what is under it goes over into that and fades); test(x, y, k): only cells it says yes to (the front picture) ----
const SEAIM={};
function seaRasDone(key,o){const R=SEARS;let x0=Math.max(0,R.bx0-1),y0=Math.max(0,R.by0-1),x1=Math.min(R.w-1,R.bx1+1),y1=Math.min(R.h-1,R.by1+1);if(o.box){x0=Math.max(x0,o.box[0]);y0=Math.max(y0,o.box[1]);x1=Math.min(x1,o.box[2]);y1=Math.min(y1,o.box[3])}if(x1<x0||y1<y0)return null;const w=x1-x0+1,h=y1-y0+1;let I=SEAIM[key];
 if(!I||I.w<w||I.h<h){I=SEAIM[key]={w:Math.ceil(Math.max(w,I?I.w:0)/64)*64,h:Math.ceil(Math.max(h,I?I.h:0)/64)*64};I.im=o.mk(I.w,I.h);I.U=new Uint32Array(I.im.data.buffer)}
 const U=I.U,iw=I.w,rw=R.w,rh=R.h,Z=R.Z,C=R.C,ID=R.I,LT=SEALT,kw=o.kw,ln=o.ln,wr=o.wa[0],wg=o.wa[1],wb=o.wa[2],T=seaTables(),SN=T.SN,LC=T.LC,t=o.t||0,gap=.02,pvz=PVZ,fo=o.foam,q=R.q,te=o.test,dp=o.deep||105;
 const RA=R.A,RE=R.E,P0=I.P0||(I.P0=new Int32Array(I.h).fill(0)),P1=I.P1||(I.P1=new Int32Array(I.h).fill(I.w));
 for(let y=0;y<h;y++){const Y=y+y0,ro=Y*rw;
   // (this row and its neighbours say where there is anything; what the last picture had further out is wiped)
   let xa=Math.min(RA[Y],Y>0?RA[Y-1]:rw,Y<rh-1?RA[Y+1]:rw)-1-x0,xe=Math.max(RE[Y],Y>0?RE[Y-1]:-1,Y<rh-1?RE[Y+1]:-1)+1-x0;if(xa<0)xa=0;if(xe>w-1)xe=w-1;const d0=y*iw;if(P1[y]>=P0[y])U.fill(0,d0+P0[y],d0+Math.min(iw,P1[y]+1));P0[y]=xa;P1[y]=xe;if(xe<xa){P0[y]=0;P1[y]=-1;continue}
   let k_=ro+x0+xa,d=d0+xa;for(let x=xa;x<=xe;x++,k_++,d++){const k=Z[k_],X_=x+x0;
   if(k===0){let c=0;if(X_>0&&Z[k_-1]>kw||X_<rw-1&&Z[k_+1]>kw||Y>0&&Z[k_-rw]>kw||Y<rh-1&&Z[k_+rw]>kw){if(!te||te(X_,Y,Math.max(X_>0?Z[k_-1]:0,X_<rw-1?Z[k_+1]:0,Y>0?Z[k_-rw]:0,Y<rh-1?Z[k_+rw]:0)))c=ln}U[d]=c;continue}
   if(te&&!te(X_,Y,k)){U[d]=0;continue}
   // the water's edge moves a little up and down him
   const wx=X_*q+R.x0,wy=Y*q+R.y0,wv=SN[(wx*3.1+wy*1.7+t*210)&1023]*.0024+SN[(wx*1.3-wy*4.3-t*160)&1023]*.0016,kk=kw+wv;
   if(k<kk){if(ID[k_]===90){U[d]=0;continue}const de=(kk-k)*pvz/(k*kk);if(de>dp){U[d]=0;continue}const c=LT[C[k_]],f=de/dp,m=.42+f*.5,a=(1-f)*(1-f*.4)*235|0;U[d]=(a<<24|((c>>>16&255)*(1-m)+wb*m)<<16|((c>>>8&255)*(1-m)+wg*m)<<8|((c&255)*(1-m)+wr*m))>>>0;continue}
   if(k<kk+(ID[k_]===90?.0009:.0011)+LC[(((wy*.8+t*7)&255)<<8)|(wx*.8-t*9&255)]*.000060&&(X_<3||X_>rw-4||Y<3||Y>rh-4||Z[k_-3]<kk||Z[k_+3]<kk||Z[k_-3*rw]<kk||Z[k_+3*rw]<kk||Z[k_-1]<kk||Z[k_+1]<kk)){U[d]=fo;continue}
   const id=ID[k_];let e=0;if(X_>0){const z=Z[k_-1];if(z>k+gap||ID[k_-1]!==id&&z>k+.006)e=1}if(!e&&X_<rw-1){const z=Z[k_+1];if(z>k+gap||ID[k_+1]!==id&&z>k+.006)e=1}if(!e&&Y>0){const z=Z[k_-rw];if(z>k+gap||ID[k_-rw]!==id&&z>k+.006)e=1}if(!e&&Y<rh-1){const z=Z[k_+rw];if(z>k+gap||ID[k_+rw]!==id&&z>k+.006)e=1}
   U[d]=e?ln:LT[C[k_]]}}
 return{im:I.im,U,x:x0*q+R.x0,y:y0*q+R.y0,w,h,iw,ih:I.h}}
// how high the figure stands at a place of the world's picture (h over the deck, px), or null
function seaRasAt(x,y){const R=SEARS,i=Math.floor((x-R.x0)/R.q),j=Math.floor((y-R.y0)/R.q);if(!R.Z||i<0||j<0||i>=R.w||j>=R.h)return null;const k=R.Z[j*R.w+i];return k?PVZ*(1-1/k):null}
