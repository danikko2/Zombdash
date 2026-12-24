//# bosses/sea-water.js — the open sea of the ocean fight (bosses/sea.js): water without an edge, worked out cell by cell for every frame (swell, wind waves, light, foam that dissolves in lace, wakes, a shadow in the deep, a whirlpool), and the swell that rocks the boat (Dec 23, 2026)
// ---------- the sea ----------
// The water is not a picture: every frame each cell (SEAQ px wide, a third or a quarter of the screen's resolution) asks for its height and slope at its place on the sea and takes a colour out of a
// ramp of 64, in a few steps with a 4 × 4 dither, as the game's pixel art does. So it has no edge and no seam, she can go anywhere, and the weather only turns a few numbers. Everything is integers and
// tables: a 1600 × 900 window takes 2 to 3 ms on one core.
//   seaSwell(x, y, t)          how high the big waves lift the water there (px): the boat asks at her bow, stern and sides (seaRock)
//   seaWaterInto(U, w, h, o)   paints w × h cells into U (Uint32, one colour a cell); o: x0, y0 the sea place of the first cell, d how many sea px a cell is, t the time, wx the weather 0 (calm) … 1 (storm),
//                              pal the 64 colours (seaPalette), dk what lies dark in the deep, wh a whirlpool, hu the boat's shade
//   seaFoam(x, y, r, s, k)     foam on the water at a place, r px wide, for s seconds, k how thick: every wake, splash and ring is made of these. They stay where they are on the sea
const SEATAU=Math.PI*2;
// the big waves: length (px), which way they run (radians), share of the height
const SEASW=[[640,2.30,.50],[410,1.86,.30],[262,2.78,.20]].map(([l,a,k])=>{const c=6.1*Math.sqrt(l)*.62;return{l,k,kx:Math.cos(a)*SEATAU/l,ky:Math.sin(a)*SEATAU/l,w:SEATAU*c/l}});
const seaSwH=wx=>5.5+wx*15;   // how high they are (px), by the weather
function seaSwell(x,y,t){let h=0;for(const w of SEASW)h+=w.k*Math.sin(w.kx*x+w.ky*y-w.w*t);return h*seaSwH(SEA?SEA.wx||0:0)}
// the wind's waves, only to be seen: length, direction, height share
const SEAWV=[[186,2.05,.34],[121,2.62,.26],[77,1.72,.20],[47,2.36,.14],[29,2.95,.10]].map(([l,a,k])=>{const c=6.1*Math.sqrt(l)*.8;return{l,k,kx:Math.cos(a)/l,ky:Math.sin(a)*1.22/l,w:c/l}});
let SEATB=null;
const seaHs=(a,b,c=0)=>{const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v)};
// the tables: a sine of 1024 steps, foam's lace (cells whose borders are white: 256 × 256, runs on at its edges), soft noise that bends the wave lines and gathers the foam in fields (128 × 128)
function seaTables(){if(SEATB)return SEATB;const SN=new Float32Array(1280);for(let i=0;i<1280;i++)SN[i]=Math.sin(i/1024*SEATAU);
 const N=256,LC=new Uint8Array(N*N),cells=(m,sd)=>Array.from({length:m*m},(_,i)=>[seaHs(i%m,i/m|0,sd),seaHs(i%m,i/m|0,sd+1)]),A=[[13,cells(13,3),1],[29,cells(29,9),.62]];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0;for(const[m,C,k]of A){const u=x/N*m,w=y/N*m,i=u|0,j=w|0;let a=9,b=9;for(let q=-1;q<=1;q++)for(let p=-1;p<=1;p++){const ci=(i+p+m)%m,cj=(j+q+m)%m,c=C[cj*m+ci],dx=i+p+c[0]-u,dy=j+q+c[1]-w,d=dx*dx+dy*dy;if(d<a){b=a;a=d}else if(d<b)b=d}const e=Math.sqrt(b)-Math.sqrt(a);v=Math.max(v,k*Math.max(0,1-e*2.1))}LC[y*N+x]=Math.min(255,v*255)}
 const M=128,soft=(sd,o)=>{const G=new Float32Array(M*M);let am=1,su=0;for(const m of o){for(let y=0;y<M;y++)for(let x=0;x<M;x++){const u=x/M*m,w=y/M*m,i=u|0,j=w|0,s=t=>t*t*(3-2*t),a=s(u-i),b=s(w-j),h=(p,q)=>seaHs((p+m)%m,(q+m)%m,sd+m);G[y*M+x]+=am*((h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b)}su+=am;am*=.55}for(let i=0;i<M*M;i++)G[i]/=su;return G};
 const w1=soft(11,[5,11,23]),w2=soft(29,[5,11,23]),fd=soft(47,[4,9,20]),WA=new Int16Array(M*M),WB=new Int16Array(M*M),FD=new Float32Array(M*M);for(let i=0;i<M*M;i++){WA[i]=Math.round((w1[i]-.5)*1150);WB[i]=Math.round((w2[i]-.5)*1150);FD[i]=fd[i]}
 const BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5);
 return SEATB={SN,LC,WA,WB,FD,BY:Float32Array.from(BY)}}
// ---- its colours: 48 steps of water from the darkest trough to the light on a crest, then 16 of foam ----
const SEAPL={calm:['#0b1c2a','#102838','#163648','#1d4658','#275868','#356d7a','#4d8890','#79a9a8','#b2cdc2','#eee6cc'],storm:['#081318','#0c1c22','#12272e','#19343b','#22434a','#2e555b','#42696d','#628688','#93aeac','#cfdcd6'],dawn:['#16263a','#1f3850','#2b4c64','#3c6478','#58808c','#7f9c9c','#b0b4a2','#dcc79c','#f4dca6','#fff4d6'],shoal:['#1f5a66','#27707a','#34888c','#47a09c','#62b6aa','#84c9b4','#a8d8bc','#cbe4c2','#e6eccb','#fff8e2']};
const SEAFM={calm:['#86aeb4','#b9d2d0','#e2ece4','#fbfaf0'],storm:['#6f8f94','#a0b8b8','#cfdcd8','#f0f4ee'],dawn:['#b9b4a6','#e0cfb4','#f8e8cc','#fffaf0'],shoal:['#a8dccc','#d0ecdc','#eef8ec','#ffffff']};
const seaHex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)],seaU32=(r,g,b,a=255)=>(a<<24|b<<16|g<<8|r)>>>0;
const seaRamp=(L,n)=>{const C=L.map(seaHex),o=[];for(let i=0;i<n;i++){const u=i/(n-1)*(C.length-1),k=Math.min(C.length-2,u|0),f=u-k;o.push([0,1,2].map(q=>C[k][q]*(1-f)+C[k+1][q]*f))}return o};
const SEARP={};for(const k in SEAPL)SEARP[k]=seaRamp(SEAPL[k],48).concat(seaRamp(SEAFM[k],16));
// the 64 colours of now: W {calm, storm, dawn, shoal: how much of each}, fl a flash of lightning, mu [r, g, b] what the light leaves of them. (the water's steps are coarse, five colours to a step of light: bands, as painted)
function seaPalette(W_,fl,out,mu){const U=out||new Uint32Array(64),K=Object.keys(SEARP);let s=0;for(const k of K)s+=W_[k]||0;for(let i=0;i<64;i++){const j=i<48?Math.round(Math.floor(i/3)*3+1):i;let r=0,g=0,b=0;for(const k of K){const w=(W_[k]||0)/(s||1);if(!w)continue;const c=SEARP[k][j];r+=c[0]*w;g+=c[1]*w;b+=c[2]*w}if(mu){r*=mu[0];g*=mu[1];b*=mu[2]}if(fl>0){r+=(214-r)*fl*.7;g+=(226-g)*fl*.7;b+=(236-b)*fl*.7}U[i]=seaU32(r|0,g|0,b|0)}return U}
// ---- foam: a map of the sea in cells of 8 px that runs on at its edges (4096 px): until when there is foam in each, so nothing has to fade it ----
const SEAFN=512,SEAFC=8;let SEAFO=null;   // E: foam; S: water laid smooth (behind her stern, over him), darker and without ripples
const seaFoamNew=()=>{SEAFO={E:new Float32Array(SEAFN*SEAFN),S:new Float32Array(SEAFN*SEAFN)};return SEAFO};
function seaFoam(x,y,r,s,k=1,M){const F=SEAFO;if(!F||!SEA)return;const E_=M==='S'?F.S:F.E,t=SEA.t,n=SEAFN-1,x0=Math.floor((x-r)/SEAFC),x1=Math.floor((x+r)/SEAFC),y0=Math.floor((y-r)/SEAFC),y1=Math.floor((y+r)/SEAFC),R2=r*r;for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const dx=(i+.5)*SEAFC-x,dy=(j+.5)*SEAFC-y,d=dx*dx+dy*dy;if(d>R2+20)continue;const e=t+s*k*(1-.55*d/(R2+20)),q=(j&n)*SEAFN+(i&n);if(e>E_[q])E_[q]=e}}
const seaSmooth=(x,y,r,s)=>seaFoam(x,y,r,s,1,'S');
// a ring of it, w wide
function seaFoamRing(x,y,r,w,s,k){const n=Math.max(8,Math.round(r*SEATAU/Math.max(6,w)));for(let i=0;i<n;i++){const a=i/n*SEATAU;seaFoam(x+Math.cos(a)*r,y+Math.sin(a)*r/1.12,w*.6,s,k)}}
// ---- a frame of water ----
// The big waves, what bends the lines of the small ones and where the wind gathers foam change slowly: they are worked out for every fourth cell and drawn out between. The rest is one pass over the cells.
let SEAWL=null;
function seaWaterInto(U,w,h,o){const T=seaTables(),SN=T.SN,LC=T.LC,BY=T.BY,d=o.d,t=o.t,wx=o.wx||0,P=o.pal,E=SEAFO?SEAFO.E:null,ES=SEAFO?SEAFO.S:null,fn=SEAFN-1,big=1024/SEATAU,x0=o.x0,y0=o.y0,lw=(w>>2)+2,lh=(h>>2)+2,n4=lw*lh;
 if(!SEAWL||SEAWL.n<n4)SEAWL={n:n4,V:new Float32Array(n4),A:new Float32Array(n4),B:new Float32Array(n4),C:new Float32Array(n4)};const LV=SEAWL.V,LA=SEAWL.A,LB=SEAWL.B,LQ=SEAWL.C;
 {const WA=T.WA,WB=T.WB,FD=T.FD,D=d*4,sh=(.9+wx*.9)*9.5,q=SEASW.map((s,i)=>[s.kx*big*D,s.ky*big*D,(s.kx*x0+s.ky*y0-s.w*t)*big,s.k*[.62,.66,.7][i]*sh]),capK=.86-wx*.38,fldK=.60-wx*.2,bk=o.bk==null?10:o.bk,b7=v=>v&127;
  const a0=q[0][0],a1=q[1][0],a2=q[2][0],g0=q[0][3],g1=q[1][3],g2=q[2][3];for(let j=0;j<lh;j++){const y=y0+j*D,r8=((y>>3)&127)<<7,r4=(((y+9000)>>4)&127)<<7,by=(y+5000)*.027,byi=Math.floor(by),byf=by-byi,B0=b7(byi)<<7,B1=b7(byi+1)<<7;let p0=q[0][2]+q[0][1]*j,p1=q[1][2]+q[1][1]*j,p2=q[2][2]+q[2][1]*j,x=x0,k=j*lw;for(let i=0;i<lw;i++,k++,x+=D,p0+=a0,p1+=a1,p2+=a2){const m=r8|((x>>3)&127),A=WA[m],B=WB[m],c0=(p0+A*.35)&1023,c1=(p1+B*.4)&1023,c2=(p2+A*.6)&1023,fd=FD[r4|((x>>4)&127)];
   // (banks and deeps: wide stretches a little lighter or darker, so that she comes from somewhere and goes somewhere)
   const bx=(x+2000)*.027,bi=Math.floor(bx),bf=bx-bi,i0=b7(bi),i1=b7(bi+1),bnk=((FD[B0|i0]*(1-bf)+FD[B0|i1]*bf)*(1-byf)+(FD[B1|i0]*(1-bf)+FD[B1|i1]*bf)*byf-.5)*bk;
   LV[k]=15.5+bnk+(SN[c0]*.55+SN[c0+256])*g0+(SN[c1]*.5+SN[c1+256])*g1+(SN[c2]*.45+SN[c2+256])*g2;LA[k]=A;LB[k]=B;LQ[k]=capK-SN[c1]*.2-SN[c0]*.28+(fd<fldK?(fldK-fd)*2.4:0)}}}
 const wh=.75+wx*.75,V=SEAWV.map(q=>[q.kx*1024*d,q.ky*1024*d,(q.kx*x0+q.ky*y0-q.w*t)*1024,q.k*wh]),b0=V[0][0],b1=V[1][0],b2=V[2][0],b3=V[3][0],b4=V[4][0],w0=V[0][3]*6.6,w1=V[1][3]*6.4,w2=V[2][3]*6.4,w3=V[3][3]*6,w4=V[4][3]*5.4,wk=wh*1.6,lx=t*9,ly=t*4.4,gl=7+wx*2,dl=d*.62,dm=d*.31,sk=wx>.25?Math.min(1,(wx-.25)*1.6):0,cW=Math.cos(2.2),sW=Math.sin(2.2),fmx=.50-wx*.10,zw=63-Math.round(wx*9);
 for(let j=0;j<h;j++){const y=y0+j*d,lr=((y*.62+ly)&255)<<8,lr2=((y*.31-ly*.5)&255)<<8,by=(j&3)<<2,jl=(j>>2)*lw,fj=(j&3)*.25,ju=jl+lw;
  let q0=V[0][2]+V[0][1]*j,q1=V[1][2]+V[1][1]*j,q2=V[2][2]+V[2][1]*j,q3=V[3][2]+V[3][1]*j,q4=V[4][2]+V[4][1]*j,x=x0,k=j*w,u1=x0*.62+lx,u2=x0*.31+lx*.4,vv=0,dv=0,A=0,dA=0,B=0,dB=0,cq=0,dc=0,xa=(x0*cW+y*sW)*.085-t*6,ya=(-x0*sW+y*cW)*.62;const dxa=d*cW*.085,dya=-d*sW*.62;
  for(let i=0;i<w;i++,k++,x+=d,u1+=dl,u2+=dm,q0+=b0,q1+=b1,q2+=b2,q3+=b3,q4+=b4,vv+=dv,A+=dA,B+=dB,cq+=dc,xa+=dxa,ya+=dya){
   if(!(i&3)){const e=i>>2,a=jl+e,b=ju+e,v0=LV[a]+(LV[b]-LV[a])*fj,v1=LV[a+1]+(LV[b+1]-LV[a+1])*fj;vv=v0;dv=(v1-v0)*.25;A=LA[a]+(LA[b]-LA[a])*fj;dA=(LA[a+1]+(LA[b+1]-LA[a+1])*fj-A)*.25;B=LB[a]+(LB[b]-LB[a])*fj;dB=(LB[a+1]+(LB[b+1]-LB[a+1])*fj-B)*.25;cq=LQ[a]+(LQ[b]-LQ[a])*fj;dc=(LQ[a+1]+(LQ[b+1]-LQ[a+1])*fj-cq)*.25}
   const d0=(q0+B)&1023,d1=(q1+A)&1023,d2=(q2+B*1.3)&1023,d3=(q3+A*1.2)&1023,d4=(q4+B)&1023,s0=SN[d0],s1=SN[d1],by_=BY[by|(i&3)];
   let v=vv+SN[d0+256]*w0+SN[d1+256]*w1+SN[d2+256]*w2+SN[d3+256]*w3+SN[d4+256]*w4+(s0+s1)*wk,f=(s0*.5+s1*.32-cq)*2.3;
   // (a white cap is thick only at its front; behind it the foam is a net that thins out)
   {const c=fmx-SN[d0+256]*.62;if(f>c)f=c+(f-c)*.12}
   // foam: what a wake or a splash left there (its edge frayed by the ripples), and the wind's own on the steepest crests, in fields
   if(f<0)f=0;else f+=.08;let zt=zw;
   const la=LC[lr|(u1&255)],lb=LC[lr2|(u2&255)];
   let gm=gl;if(E){const q_=(((y+s1*5+lb*.05-5)>>3)&fn)*SEAFN|(((x+s0*5+la*.045-5)>>3)&fn),e=E[q_]-t,z=ES[q_]-t;if(z>0){const q=z>3?1:z*.333;v+=(15.5-v)*q*.72-q*2.6;f*=1-q;gm=gl*(1-q)}if(e>0){f+=e>3.4?.9:e*.265;zt=63}}
   if(sk>0){const e=LC[((ya&255)<<8)|(xa&255)];if(e>196)v+=(e-196)*.10*sk}
   if(f>.02){const g=la*.0030+lb*.0017,e=g-1+f+by_*.12;if(e>0){const z=48.5+(f*3.2+e*17);U[k]=P[z>zt?zt:z|0];continue}v+=f*4}
   // small glints where the ripples stand up
   if(d4>690&&d3>560&&d3<800&&la>150)v+=gm;
   const n=(v+by_*2.6)|0;U[k]=P[n<0?0:n>47?47:n]}}
 if(o.wh)seaPool(U,w,h,o,o.wh);if(o.dk&&o.dk.length)seaDeep(U,w,h,o,o.dk);if(o.hu)seaLee(U,w,h,o,o.hu)}
// a whirlpool: q {x, y: its middle, r how wide it is now, k 0 … 1, t, s which way round}. A funnel lit from one side, arms of foam winding into it, black at the bottom
function seaPool(U,w,h,o,q){const d=o.d,R=q.r*1.1,cx=(q.x-o.x0)/d,cy=(q.y-o.y0)/d,n=R/d,i0=Math.max(0,cx-n|0),i1=Math.min(w-1,cx+n+1|0),j0=Math.max(0,cy-n|0),j1=Math.min(h-1,cy+n+1|0),T=seaTables(),SN=T.SN,LC=T.LC,BY=T.BY,P=o.pal,t=q.t,K=1024/SEATAU,s=q.s||1,kk=q.k,iR=1/R;
 for(let j=j0;j<=j1;j++){const Y_=(j-cy)*d,by=(j&3)<<2;for(let i=i0,k=j*w+i0;i<=i1;i++,k++){const X_=(i-cx)*d,D=Math.sqrt(X_*X_+Y_*Y_),e=D*iR;if(e>=1)continue;const b=BY[by|(i&3)];if(e>.84&&(1-e)*6.25+b*.9<.5)continue;const a=Math.atan2(Y_,X_)*s,l=Math.log(e+.05),p1=(a*3+l*6.5+t*5.2)*K,p2=(a*5+l*10+t*7.4)*K,s1=SN[p1&1023],s2=SN[p2&1023],dp=(1-e)*(1-e)*kk,la=LC[((D*.9+t*60&255)<<8)|(a*70+l*40&255)];
   let v=15-dp*17+s1*(1.5+4.5*(1-e))+s2*1.8+(X_*.55-Y_*.5)/(D+1)*(1-e)*8*kk;const f=s1*.62+s2*.42-.44-.16*e+(e<.2?-.6:0)+kk*.12;if(f>0){const g=la*.0042+f*1.5-.62+b*.2;if(g>0){const z=49+g*22;U[k]=P[z>63?63:z|0];continue}v+=4}
   const m=v+b*2.6|0;U[k]=P[m<0?0:m>47?47:m]}}}
// what lies dark under the water, L of {x, y, a, l, w, k, wv, pr, sf}: its middle, the way it points, half its length and width, how dark (0 … 1), how its tail swings, its outline, how soft its edge is. All of them
// into one sheet first (where two overlap it is no darker than the darker one), then onto the water, broken by the ripples; foam stays white over it
const SEADW=new Float32Array(97),SEADS_=new Float32Array(97);let SEACV=null;
function seaDeep(U,w,h,o,L){const d=o.d,t=o.t,T=seaTables(),SN=T.SN,BY=T.BY,W_=SEADW,S_=SEADS_,V=SEACV&&SEACV.length>=w*h?SEACV:SEACV=new Float32Array(w*h+2000);let I0=w,I1=-1,J0=h,J1=-1;const B=[];
 for(const q of L){const ca=Math.cos(q.a),sa=Math.sin(q.a),l=q.l,sf=q.sf||26,R=l*1.08,mw=q.w*1.05+sf+(q.wv?q.wv.a:0),ex=Math.abs(ca)*R+Math.abs(sa)*mw,ey=Math.abs(sa)*R+Math.abs(ca)*mw,cx=(q.x-o.x0)/d,cy=(q.y-o.y0)/d,i0=Math.max(0,cx-ex/d|0),i1=Math.min(w-1,cx+ex/d|0),j0=Math.max(0,cy-ey/d|0),j1=Math.min(h-1,cy+ey/d|0);if(i1<i0||j1<j0||!(q.k>.02))continue;B.push([q,ca,sa,l,sf,cx,cy,i0,i1,j0,j1]);if(i0<I0)I0=i0;if(i1>I1)I1=i1;if(j0<J0)J0=j0;if(j1>J1)J1=j1}
 if(I1<I0)return;for(let j=J0;j<=J1;j++)V.fill(0,j*w+I0,j*w+I1+1);
 for(const[q,ca,sa,l,sf,cx,cy,i0,i1,j0,j1]of B){const pr=q.pr||SEAGILLP,qk=q.k*6,ds=1/sf;
  // its width and how far it swings to one side, along its length; at both ends it runs out softly
  for(let i=0;i<=96;i++){const z=i/48-1,p=i/96*(pr.length-1),e=p|0;let g=(pr[e]+(pr[Math.min(pr.length-1,e+1)]-pr[e])*(p-e))*q.w;const y=(z<0?-z:z)-.80;if(y>0)g-=(g+sf)*y*y*25;W_[i]=g;S_[i]=q.wv&&z<.25?Math.sin(t*q.wv.f-z*2.2)*q.wv.a*(.25-z)*(.25-z)*.64:0}
  const il=48/l;for(let j=j0;j<=j1;j++){const wb=SN[(j*d*7+t*300)&1023]*4.5,Y_=(j-cy)*d;let X_=(i0-cx)*d+wb,k=j*w+i0;for(let i=i0;i<=i1;i++,X_+=d,k++){const u=(X_*ca+Y_*sa)*il+48;if(u<0||u>=96)continue;const e=u|0,v=-X_*sa+Y_*ca-S_[e],g=W_[e]-(v<0?-v:v);if(g<-sf)continue;const c=g>0?1:1+g*ds,n=c*c*qk;if(n>V[k])V[k]=n}}}
 const M=seaMulT(),fw=(o.pal[48]&255)-6;for(let j=J0;j<=J1;j++){const by=(j&3)<<2;for(let i=I0,k=j*w+I0;i<=I1;i++,k++){const c=V[k];if(c<=0)continue;const n=(c+BY[by|(i&3)]*.9+.5)|0;if(n>0){const m=M[n>6?6:n],a=U[k];if((a&255)>fw)continue;U[k]=(a&0xff000000|m[a>>>16&255]<<16|m[a>>>8&255]<<8|m[a&255])>>>0}}}}
// (darker by one to six eighths and a bit: tables, a byte in and a byte out)
let SEAMT=null;function seaMulT(){return SEAMT||(SEAMT=Array.from({length:7},(_,n)=>Uint8Array.from({length:256},(_,v)=>v*(1-n*.135))))}
// his outline from above, from the tail's tip (0) to the snout (1): half its width as a share of q.w
const SEAGILLP=[.02,.10,.16,.19,.22,.26,.32,.40,.50,.62,.76,.90,1,1.02,.94,.78,.66,.62,.70,.80,.82,.74,.52,.2];
// the boat's own shade on the water, moved the way the light falls: her outline at the waterline, three times, weaker further off. q {a, x, y}: her middle on the sea
let SEALW=null;const SEALE=[[40,21,2],[23,13,3],[8,5,4]];
function seaLee(U,w,h,o,q){if(!SEALW)SEALW=Float32Array.from({length:129},(_,i)=>i<1||i>127?0:seaHw(i/128)*seaKw(i/128)+3);const LW=SEALW,d=o.d,ca=Math.cos(q.a),sa=Math.sin(q.a),R=SEAL/2+4,mw=SEAB/2,ex=Math.abs(ca)*R+Math.abs(sa)*mw,ey=Math.abs(sa)*R+Math.abs(ca)*mw,M=seaMulT(),il=128/SEAL,cx=(q.x-o.x0)/d,cy=(q.y-o.y0)/d,i0=Math.max(0,cx-(ex-SEALE[0][0]*0)/d-2|0),i1=Math.min(w-1,cx+(ex+SEALE[0][0])/d+2|0),j0=Math.max(0,cy-ey/d-2|0),j1=Math.min(h-1,cy+(ey+SEALE[0][1])/d+2|0);
 for(let j=j0;j<=j1;j++){const Y0=(j-cy)*d;for(let i=i0,k=j*w+i0;i<=i1;i++,k++){const X0=(i-cx)*d;let n=0;for(let e=0;e<3;e++){const s=SEALE[e],X_=X0-s[0],Y_=Y0-s[1],u=(X_*ca+Y_*sa)*il+64;if(u<=0||u>=128)continue;const v=-X_*sa+Y_*ca;if((v<0?-v:v)<LW[u|0])n=s[2]}if(n){const m=M[n],a=U[k];U[k]=(a&0xff000000|m[a>>>16&255]<<16|m[a>>>8&255]<<8|m[a&255])>>>0}}}}
