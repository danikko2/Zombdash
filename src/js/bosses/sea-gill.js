//# bosses/sea-gill.js — Gill at sea, five times as big and no baby any more: his figure (skull, jaw, teeth, eyes, frills, a long body with a torn sail and a fluke, arms with claws) as meshes on bones, how it follows his head, how it is drawn before, behind and under the boat (version 2, Dec 24, 2026)
// ---------- the figure ----------
// Drawn by bosses/sea-draw.js. His skull and jaw are the meshes of tools/gen/bosses/gill-sea.js (src/assets/bosses/gillsea.json); everything else is made here from tubes, balls, cones and sheets.
// One unit of a mesh is SEAGZ px (a pixel of the small one). Every point hangs on one bone; a bone is 12 numbers, three rows [.., place]: right-hand columns x forward, y to his left, z up.
// The owner (Dec 24): "he looks too friendly and cartoon … shrink him to 5 times as big … his back's way crest above the water and he's moving … zipping around". So: small eyes deep under horned brows, a
// long toothy snout, dark hide, and most of him only seen as a back with a sail that cuts through the water.
const SEAGZ=3.3,SEAGH=1.95;   // head and body; the hands
const SEAHB=9;   // a hand's bones; its arm's rings come after them
const SEAGL={skull:0,jaw:1,earL:2,earR:3,eyeL:4,eyeR:5,lidL:6,lidR:7,n:8},SEANR=22,SEABL=25,SEAAR=7;   // the head's bones; rings of the body from the nape to the tip of the tail, px between two of them; rings of an arm
const SEAGA={{json:assets/bosses/gillsea.json}};
// the body's half width and half height at each ring, in units
const SEABW=[12.4,13.2,14.8,16.2,16.6,16.2,15.4,14.4,13.2,11.8,10.4,9,7.8,6.8,5.9,5.1,4.5,3.9,3.3,2.8,2.3,1.9],SEABH=[10.6,11.6,12.8,13.8,14,13.8,13.2,12.6,11.8,10.8,9.8,8.8,7.8,6.9,6.1,5.4,4.7,4.1,3.5,2.9,2.4,1.9];
const sv3=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],svd=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],svl=a=>Math.hypot(a[0],a[1],a[2]),svn=a=>{const l=svl(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},svx=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],svo=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],svm=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
// ---- shapes ----
const SEATE=.5;   // texture cells per px
// a tube through rings, each on its own bone: R [{a, b: half widths forward and sideways, s: shade}], n points round it, l the px between two rings, bl: half the belly's width (radians; 0: none)
function seaTube(K,R,n,b0,o){const id=[],m=o.m,z=o.z,l=o.l;for(let i=0;i<R.length;i++){const r=R[i],q=R[Math.min(R.length-1,i+1)],p=R[Math.max(0,i-1)],sl=((p.a+p.b)-(q.a+q.b))/2*z/Math.max(1,l*(i&&i<R.length-1?2:1));id.push(Array.from({length:n},(_,j)=>{const t=j/n*SEATAU,c=Math.cos(t),s=Math.sin(t),w=Math.abs(seaTurn(0,t)),k=o.bl?cl((o.bl-w)*2.4+.5,0,1):0;return K.v(c*r.a,s*r.b,0,c/r.a,s/r.b,sl/((r.a+r.b)/2),(r.s||0)+(w>2.2?-.10:0)+(o.sh?o.sh(i,t):0),k,b0+i)}))}
 const te=SEATE;for(let i=0;i<R.length-1;i++){const u=k=>k/n*SEATAU*((R[i].a+R[i].b+R[i+1].a+R[i+1].b)/4)*z*te,v0=i*l*te,v1=(i+1)*l*te;for(let j=0;j<n;j++){const e=(j+1)%n,a=id[i][j],b=id[i][e],c=id[i+1][e],d=id[i+1][j],w=Math.abs(seaTurn(0,(j+.5)/n*SEATAU)),mt=o.bl&&w<o.bl*.72?SEAM.belly:m;K.t(a,b,c,mt,o.id,[u(j),v0,u(j+1),v0,u(j+1),v1]);K.t(a,c,d,mt,o.id,[u(j),v0,u(j+1),v1,u(j),v1])}}return id}
// a ball (an egg): middle c, radii r, on bone b
function seaBall(K,c,r,b,m,id,nu=8,nv=5,o={}){const G=[];for(let i=0;i<=nv;i++){const f=i/nv*Math.PI,z=Math.cos(f),q=Math.sin(f);G.push(Array.from({length:nu},(_,j)=>{const t=j/nu*SEATAU,x=q*Math.cos(t),y=q*Math.sin(t);return K.v(c[0]+x*r[0],c[1]+y*r[1],c[2]+z*r[2],x/r[0],y/r[1],z/r[2],o.sh?o.sh(x,y,z):0,o.k?o.k(x,y,z):0,b)}))}
 const te=SEATE*(o.z||SEAGZ),w=(r[0]+r[1])/2*te;for(let i=0;i<nv;i++)for(let j=0;j<nu;j++){const e=(j+1)%nu,u0=j/nu*6.28*w,u1=(j+1)/nu*6.28*w,v0=i/nv*3.14*r[2]*te,v1=(i+1)/nv*3.14*r[2]*te;if(o.cut&&o.cut(i,j))continue;if(i>0)K.t(G[i][j],G[i+1][j],G[i][e],m,id,[u0,v0,u0,v1,u1,v0]);if(i<nv-1)K.t(G[i][e],G[i+1][j],G[i+1][e],m,id,[u1,v0,u0,v1,u1,v1])}return G}
// a cone (a tooth, a claw, a barnacle) from a to b, radius r0 to r1; bend: how far its middle is pushed
function seaCone(K,a,b,r0,r1,n,bn,m,id,bend,sh){const d=svn(svd(b,a)),u=svn(Math.abs(d[2])>.8?svx(d,[1,0,0]):svx(d,[0,0,1])),w=svx(d,u),S=bend?3:2,G=[];for(let i=0;i<S;i++){const t=i/(S-1),c=sv3(svm(a,b,t),bend||[0,0,0],bend?Math.sin(t*Math.PI):0),r=r0+(r1-r0)*(bend?Math.pow(t,1.3):t);G.push(Array.from({length:n},(_,j)=>{const q=j/n*SEATAU,x=Math.cos(q),y=Math.sin(q),N=[0,1,2].map(k=>u[k]*x+w[k]*y+d[k]*.25);return K.v(...sv3(sv3(c,u,x*r),w,y*r),...N,(sh||0)+(t-.6)*.18,0,bn)}))}
 const tip=K.v(...sv3(b,d,r1*.9),...d,.06,0,bn);for(let i=0;i<S-1;i++)for(let j=0;j<n;j++){const e=(j+1)%n;K.t(G[i][j],G[i][e],G[i+1][e],m,id);K.t(G[i][j],G[i+1][e],G[i+1][j],m,id)}for(let j=0;j<n;j++)K.t(G[S-1][j],G[S-1][(j+1)%n],tip,m,id)}
// a sheet over a grid of points [[ [x, y, z], bone, blend, shade ] …]; seen from both sides
function seaSheet(K,G,m,id,z=SEAGZ){const te=SEATE*z,I=G.map((r,i)=>r.map((p,j)=>{const a=(G[i+1]||G[i])[j][0],b=(G[i-1]||G[i])[j][0],c=(r[j+1]||r[j])[0],d=(r[j-1]||r[j])[0],N=svx(svd(a,b),svd(c,d));return K.v(...p[0],...N,(p[3]||0)+.10,p[2]||0,p[1],p[1],1,1)}));for(let i=0;i<G.length-1;i++)for(let j=0;j<G[i].length-1;j++){const u=k=>k*10*te/3.3,v=k=>k*9*te/3.3;K.t(I[i][j],I[i+1][j],I[i+1][j+1],m,id,[u(j),v(i),u(j),v(i+1),u(j+1),v(i+1)]);K.t(I[i][j],I[i+1][j+1],I[i][j+1],m,id,[u(j),v(i),u(j+1),v(i+1),u(j+1),v(i)])}}
const seaB64=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
// ---- the head: skull and jaw out of the file, all else on them ----
let SEAGM=null;
// the sail's ribs: [ring, height, how far its tip leans back, how high the skin goes on it]
const SEASL=[[1.6,15,.42,.9],[3,27,.34,.9],[4.6,36,.32,.88],[6.4,25,.52,.96],[8,33,.46,.86],[9.8,24,.6,.88],[11.6,15,.75,.88]];
function seaGillMake(){if(SEAGM)return SEAGM;const M={},R=(a,b=0)=>seaHs(a,b,17),both=f=>{f(1);f(-1)};
 {const K=seaMk(),te=SEATE*SEAGZ,put=(G,bn,id)=>{const P=seaB64(G.P,Int16Array),N=seaB64(G.N,Int8Array),S=seaB64(G.S,Int8Array),Q=seaB64(G.K,Int8Array),T=seaB64(G.T,Uint16Array),I=[];for(let i=0;i<G.n;i++)I.push(K.v(P[i*3]/256,P[i*3+1]/256,P[i*3+2]/256,N[i*3],N[i*3+1],N[i*3+2],S[i]/127,Math.min(1,Q[i]/60),bn));
   for(let t=0;t<G.m;t++){const q=[T[t*3],T[t*3+1],T[t*3+2]],inn=q.some(v=>Q[v]>=100),n=[0,1,2].map(k=>Math.abs(N[q[0]*3+k]+N[q[1]*3+k]+N[q[2]*3+k])),ax=n[0]>n[1]&&n[0]>n[2]?[1,2]:n[1]>n[2]?[0,2]:[1,0],u=[];for(const v of q)u.push(P[v*3+ax[0]]/256*te,P[v*3+ax[1]]/256*te);K.t(I[q[0]],I[q[1]],I[q[2]],inn?SEAM.gum:q.every(v=>Q[v]>36&&Q[v]<100)?SEAM.belly:SEAM.skin,id,u)}return{P,N,I,G}};
  const sk=put(SEAGA.skull,0,1);put(SEAGA.jaw,1,2);
  // teeth, long and crooked, no two alike; they stand outward, so one sees them from above when his mouth is shut
  const up=[[49.4,4.6,6.4],[45.6,7.2,10.4],[40.4,8,5],[35.4,8.9,7.4],[30.4,10,10],[25,11,5.4],[19.8,12,7.6],[14.4,13.4,5.4],[9,14.8,4]],lo=[[51.6,4.4,9.4],[47.8,8,14],[42,8.8,6.4],[36.4,9.6,11.6],[30.6,10.9,7],[24.6,12.3,10],[18.2,13.5,6.4],[12.2,14.8,8]];
  both(s=>{up.forEach(([x,y,h],i)=>{const q=h*(.86+R(i,s+3)*.3);seaCone(K,[x,s*(y-.6),-2.6],[x-.8-R(i,s+5)*1.6,s*(y+1.5),-3.2-q],1+h*.12,.18,5,0,SEAM.tooth,22,[.3,s*.7,0])});
   lo.forEach(([x,y,h],i)=>{const br=s<0&&i==3?.46:1,q=h*(.86+R(i,s+7)*.3)*br;seaCone(K,[x,s*(y-.2),-3.9],[x-.4-R(i,s+9)*1.8,s*(y+2.5),-3.2+q],1.1+h*.115,br<1?.8:.18,5,1,SEAM.tooth,20,br<1?null:[.4,s*.8,0])})});
  // the hole of his throat, a narrow tongue
  seaBall(K,[6,0,-3.4],[9,7,2.6],0,SEAM.pup,4,9,5,{});seaSheet(K,[[4,4,-2.6],[14,4.6,-1],[24,4.2,-.2],[33,3,-.4],[40,1.2,-1]].map(([x,w,z],i)=>[-1,-.5,0,.5,1].map(t=>[[x,t*w,z+(1-t*t)*1.1-1.2],1,0,-.12*i+(t==0?-.14:0)])),SEAM.tong,3);
  // nostrils: slits
  both(s=>seaBall(K,[46.2,s*3.5,6.2],[1.7,.7,.7],0,SEAM.pup,4,6,4,{}));
  // frills behind the jaw: a fan of six spines a side, the skin between them torn; they lie back along his neck and stand out when he strikes (their own bones)
  both(s=>{const b=s>0?2:3,T=[[-5,11,15],[-12,16.4,12],[-17.4,19,4.4],[-18.6,17.6,-3.4],[-15.4,13.6,-10],[-9,8,-13]],rib=T.map(t=>[t[0],s*t[1],t[2]]);for(const r of rib)seaCone(K,[0,0,0],r.map(v=>v*1.14),1.5,.22,5,b,SEAM.ray,8);const G=[];for(let i=0;i<rib.length;i++){const row=(p,e)=>[0,.36,.7,1].map((t,k)=>[[p[0]*t*e+(k&1?.5:0),p[1]*t*e,p[2]*t*e],b,t*.92,-.05+t*.10]);G.push(row(rib[i],.96));if(i<rib.length-1)G.push(row(svm(rib[i],rib[i+1],.5),[.70,.80,.58,.82,.68][i]))}seaSheet(K,G,SEAM.fin,9)});
  // spines down the middle of his crown, the first of the sail
  for(const[b,u,r]of[[[15,0,8.6],[11,0,14.4],1.5],[[7,0,11.6],[.4,0,20],1.9],[[-2,0,13.4],[-11,0,24],2.1],[[-10,0,12.6],[-21,0,24.6],2.2]])seaCone(K,b,u,r,.2,5,0,SEAM.ray,10,[-.9,0,.4]);
  {const G=[[[7,0,11],[1,0,18.6]],[[-1,0,13.6],[-6.6,0,17.6]],[[-2,0,13],[-10,0,22.4]],[[-8,0,13],[-15,0,18.6]],[[-10,0,12],[-20,0,23]]].map(([b,u],i)=>[0,.5,1].map((t,k)=>[sv3(svm(b,u,t),[0,k==1?.4:-.1,0]),0,t*.9,-.04]));seaSheet(K,G,SEAM.fin,11)}
  // a few barnacles where the brow is oldest
  {const n=SEAGA.skull.n,{P,N}=sk;let c=0;for(let k=0;k<700&&c<9;k++){const i=Math.floor(R(k,1)*n),p=[P[i*3]/256,P[i*3+1]/256,P[i*3+2]/256],q=svn([N[i*3],N[i*3+1],N[i*3+2]]);if(q[2]<.2||p[0]>8||p[1]>0&&R(k,2)>.3||Math.hypot(p[0]-12,Math.abs(p[1])-9)<7)continue;seaBarn(K,p,q,.5+R(k,3)*.8,0);c++}}
  M.head=K.done()}
 // the eyes: small, a slit; the lids are half shells that turn over them
 {const K=seaMk(),r=SEAEY[3];both(s=>{const b=s>0?4:5;seaBall(K,[0,0,0],[r,r,r],b,SEAM.eye,6,11,7,{sh:(x,y,z)=>x>.8?.10:x>.42?-.06:-.2});const G=[];for(const x of[-1,0,1])G.push([-1,-.5,0,.5,1].map(t=>{const w=.15*Math.sqrt(Math.max(0,1-t*t))+.02,p=svn([1,x*w,t*.95]);return[p.map(v=>v*r*1.05),b,1,0]}));seaSheet(K,G,SEAM.eye,7)});M.eyes=K.done()}
 {const K=seaMk(),r=SEAEY[3]*1.17;both(s=>{const b=s>0?6:7;seaBall(K,[0,0,0],[r,r,r],b,SEAM.skin,12,10,7,{cut:i=>i>2,sh:(x,y,z)=>-.12+(z<.25?.12:0)})});M.lids=K.done()}
 // the body: rings from the nape to the tip of the tail, belly plates below, the sail, two rows of plates either side of it, spines down the tail, the fluke
 {const K=seaMk(),n=SEANR,A=SEABW.map((b,i)=>({a:SEABH[i],b,s:0})),q_=i=>{const k=Math.min(n-2,Math.floor(i)),f=i-k;return{k,f,a:seaMix(A[k].a,A[k+1].a,f),b:seaMix(A[k].b,A[k+1].b,f),z:f*SEABL/SEAGZ}};
  seaTube(K,A,14,0,{m:SEAM.hide,z:SEAGZ,l:SEABL,bl:1.05,id:30,sh:(i,t)=>(R(i*7+Math.round(t*5),4)-.5)*.16+(Math.abs(seaTurn(0,t))>2.5?-.10:0)});
  // the sail (−x is up; +z is toward the tail)
  const top=(i,h,ln)=>{const q=q_(i);return[[-q.a*.86-h,0,q.z+ln*h],q.k]};const G=[];SEASL.forEach(([i,h,ln,sk],j)=>{const q=q_(i),c=.6*Math.sin(j*2.1);seaCone(K,[-q.a*.7,0,q.z],[-q.a*.86-h*1.12,c*1.6,q.z+ln*h*1.12],2.1-j*.14,.2,5,q.k,SEAM.ray,32,[0,0,.8]);
   const row=(p,e,c_)=>[0,.36,.7,1].map((t,k)=>[[-p.q.a*.8-p.h*t*e,(k&1?.7:-.3)+c_*t,p.q.z+p.ln*p.h*t*e],p.q.k,t*.78,-.05]);G.push(row({q,h,ln},sk,c));if(j<SEASL.length-1){const B=SEASL[j+1],m=(i+B[0])/2,e=[.72,.80,.60,.76,.64,.70][j];G.push(row({q:q_(m),h:(h+B[1])/2,ln:(ln+B[2])/2},e,c*.5))}});
  {const q=q_(13);G.push([0,.36,.7,1].map(t=>[[-q.a*.8-1.6*t,0,q.z+t],q.k,t*.8,-.04]))}seaSheet(K,G,SEAM.fin,31);
  // plates: two rows either side of the ridge, one more along each flank
  for(let i=1;i<18;i++)both(s=>{const q=A[i],w=(t,h,r,ln)=>{const c=Math.cos(t),d=Math.sin(t)*s;seaCone(K,[c*q.a*.9,d*q.b*.9,-1],[c*(q.a+h),d*(q.b+h),ln],r,.3,4,i,SEAM.skin,33,null,.10)},k=Math.min(1,q.b/12);w(Math.PI-.42,3*k+R(i,s)*1.2,2.6*k,3.4);if(i<15)w(Math.PI-.92,2.4*k+R(i,s+2),2.3*k,3)});
  for(let i=13;i<21;i++)for(const f of[.1,.6]){const q=q_(Math.min(20.9,i+f)),h=(5.6-(i-13)*.42)*(f>.5?.7:1);seaCone(K,[-q.a*.7,0,q.z],[-q.a-h,0,q.z+h*.8],1.7-(i-13)*.1,.2,4,q.k,SEAM.ray,34)}
  // gills: three dark slits a side behind the head
  both(s=>{for(let k=0;k<3;k++){const q=A[1],pt=(t,o)=>[Math.cos(t)*q.a*o,Math.sin(t)*q.b*o*s,-2+k*4.4+(t-1.6)*1.6];seaSheet(K,[0,1].map(e=>[1.05,1.35,1.65,1.95,2.2].map((t,j)=>[sv3(pt(t,1.02+(e?.04:0)),[0,0,(e?1.5:-.9)*Math.sin((t-1.05)/1.15*Math.PI)]),1,0,e?-.25:.1])),SEAM.mouth,35)}});
  // the fluke, torn
  {const e=n-1,T=[[-13,0,12],[-15,0,24],[-6,0,24],[4,0,20],[11,0,20],[10,0,9]],row=(p,k)=>[0,.36,.7,1].map((q,j)=>[[p[0]*q*k,(j&1?.6:-.3),p[2]*q*k],e,q*.9,-.03]),F=[];T.forEach((t,i)=>{F.push(row(t,.95));if(i<T.length-1)F.push(row(svm(t,T[i+1],.5),[.80,.66,.74,.62,.8][i]));seaCone(K,[0,0,-1],t.map(v=>v*1.12),1.5,.2,4,e,SEAM.ray,36)});seaSheet(K,F,SEAM.fin,37)}
  for(let k=0;k<16;k++){const i=1+Math.floor(R(k,5)*9),t=2+R(k,6)*2.3,c=Math.cos(t),s=Math.sin(t),q=A[i];if(Math.abs(t-Math.PI)<.3)continue;seaBarn(K,[c*q.a*.98,s*q.b*.98,(R(k,7)-.5)*5],[c,s,.1],.55+R(k,8)*.8,i)}
  M.body=K.done();
  // cold lights down both flanks: one sees them glide by under the water (they breathe: their own mesh)
  const L=seaMk();both(s=>{for(let i=1;i<17;i++)for(let k=0;k<(i<11?2:1);k++){const q=A[i],t=s*(1.95+(i%2)*.12),r=(k?.62:.92)*(.8+R(i,k+9)*.4);seaBead(L,[Math.cos(t)*q.a*1.03,Math.sin(t)*q.b*1.03,(k?3.6:0)+(R(i,k+11)-.5)*2],r,i,SEAM.glow,38)}});M.spots=L.done()}
 // a hand on its arm. The hand is one skin out of the file, on nine bones (0 the palm, then two a finger); the arm rings from the elbow up into the wrist (bones SEAHB and on), a fin along it, claws
 for(const s of[1,-1]){const K=seaMk(),z=SEAGH,G=SEAGA.hand,te=SEATE*z,P=seaB64(G.P,Int16Array),N=seaB64(G.N,Int8Array),S=seaB64(G.S,Int8Array),Q=seaB64(G.K,Int8Array),T=seaB64(G.T,Uint16Array),b0=seaB64(G.B,Int8Array),b1=seaB64(G.C,Int8Array),wt=seaB64(G.W,Int8Array),X_=seaB64(G.X,Int8Array),V=new Map(),pt=(i,fin)=>{const k=i*2+(fin?1:0);let r=V.get(k);if(r==null)V.set(k,r=K.v(P[i*3]/256,P[i*3+1]/256*s,P[i*3+2]/256,N[i*3],N[i*3+1]*s,N[i*3+2],S[i]/127+(fin?.12:0),fin?cl((X_[i]-60)/60,0,1)*.9:Math.min(1,Q[i]/60),b0[i],b1[i],wt[i]/127));return r};
  for(let t=0;t<G.m;t++){const q=[T[t*3],T[t*3+1],T[t*3+2]];if(s<0)q.reverse();const fin=q.filter(v=>X_[v]>=60).length>1,n=[0,1,2].map(k=>Math.abs(N[q[0]*3+k]+N[q[1]*3+k]+N[q[2]*3+k])),ax=n[0]>n[1]&&n[0]>n[2]?[1,2]:n[1]>n[2]?[0,2]:[1,0],u=[];for(const v of q)u.push(P[v*3+ax[0]]/256*te,P[v*3+ax[1]]/256*te);K.t(pt(q[0],fin),pt(q[1],fin),pt(q[2],fin),fin?SEAM.fin:SEAM.skin,fin?41:40,u)}
  const D=G.j.dip;G.j.f.forEach((f,i)=>{const w=f.w*s,o=[f.o[0]+Math.cos(w)*(f.l0+f.l1*Math.cos(D)),f.o[1]*s+Math.sin(w)*(f.l0+f.l1*Math.cos(D)),f.o[2]-Math.sin(D)*f.l1],d=[Math.cos(w)*Math.cos(D),Math.sin(w)*Math.cos(D),-Math.sin(D)];seaCone(K,sv3(o,d,-2),sv3(sv3(o,d,16),[0,0,-1],4),3.2,.3,7,2+2*i,SEAM.claw,46,[0,0,2.4])});
  const A=Array.from({length:SEAAR},(_,i)=>{const t=i/(SEAAR-1),w=14.6-t*4.4+Math.sin(t*3.1)*1.6;return{a:w*(.98-t*.04),b:w*1.03,s:0}});seaTube(K,A,10,SEAHB,{m:SEAM.skin,z,l:24,id:40,bl:0,sh:(i,t)=>(Math.cos(t)>.4?.05:-.05)+(R(i*3+Math.round(t*4),21)-.5)*.16});
  {const F=[];for(let i=1;i<SEAAR;i++){const r=A[i].b,h=16*Math.sin(i/SEAAR*2.7+.2);F.push([0,.5,1].map((q,k)=>[[-r*.2,s*(r*.94+h*q*(i%2?1:.66)),-q*h*.4],SEAHB+i,q*.92,-.03]))}seaSheet(K,F,SEAM.fin,48,z);for(let i=1;i<SEAAR;i+=2){const h=17*Math.sin(i/SEAAR*2.7+.2);seaCone(K,[-A[i].b*.2,s*A[i].b*.92,0],[-A[i].b*.2,s*(A[i].b*.94+h),-h*.4],1.8,.3,4,SEAHB+i,SEAM.ray,49)}}
  M[s>0?'handL':'handR']=K.done()}
 return SEAGM=M}
// a barnacle: a stub of a cone with a dark mouth
function seaBarn(K,p,n,r,b){const h=r*1.05,t=sv3(p,n,h),u=svn(Math.abs(n[2])>.8?svx(n,[1,0,0]):svx(n,[0,0,1])),w=svx(n,u),k=5,A=[],B=[];for(let j=0;j<k;j++){const q=j/k*SEATAU+p[0],c=Math.cos(q),s=Math.sin(q),d=[0,1,2].map(i=>u[i]*c+w[i]*s);A.push(K.v(...sv3(sv3(p,n,-.6),d,r*1.25),...sv3(d,n,.5),-.2,0,b));B.push(K.v(...sv3(t,d,r*.7),...sv3(d,n,1.2),.05,0,b))}const m=K.v(...sv3(t,n,-h*.25),...n,-1.3,0,b);for(let j=0;j<k;j++){const e=(j+1)%k,U=[0,j*3,6,j*3,6,j*3+3];K.t(A[j],A[e],B[e],SEAM.barn,60,U);K.t(A[j],B[e],B[j],SEAM.barn,60,U);K.t(B[j],B[e],m,SEAM.barn,60,U)}}
// a bead: eight faces
function seaBead(K,c,r,b,m,id,s){const I=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].map(d=>K.v(...sv3(c,d,r),...d,s||0,0,b));for(const[a,q,w]of[[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]])K.t(I[a],I[q],I[w],m,id)}
// ---------- bones ----------
// a frame [right-hand columns F, L, U and the place o], z px a unit → 12 numbers at place i of B
const seaBn=(B,i,F,L,U,o,z)=>{const b=i*12;for(let r=0;r<3;r++){B[b+r*4]=F[r]*z;B[b+r*4+1]=L[r]*z;B[b+r*4+2]=U[r]*z;B[b+r*4+3]=o[r]}};
// a head's frame out of yaw (the world's angle), pitch (+ looks down) and roll
function seaFrame(yaw,pit,rol){const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit);let F=[cy*cp,sy*cp,-sp],L=[sy,-cy,0],U=[cy*sp,sy*sp,cp];if(rol){const c=Math.cos(rol),s=Math.sin(rol),L2=svm([0,0,0],L,c),U2=svm([0,0,0],U,c);L=sv3(L2,U,s);U=sv3(U2,[sy,-cy,0],-s)}return{F,L,U}}
const seaAt=(f,o,p,z)=>[0,1,2].map(i=>o[i]+(f.F[i]*p[0]+f.L[i]*p[1]+f.U[i]*p[2])*z);
// one frame turned by a about its own left axis (pitch), up axis (yaw)
const seaPit=(f,a)=>{const c=Math.cos(a),s=Math.sin(a);return{F:[0,1,2].map(i=>f.F[i]*c-f.U[i]*s),L:f.L,U:[0,1,2].map(i=>f.F[i]*s+f.U[i]*c)}},seaYaw=(f,a)=>{const c=Math.cos(a),s=Math.sin(a);return{F:[0,1,2].map(i=>f.F[i]*c+f.L[i]*s),L:[0,1,2].map(i=>f.L[i]*c-f.F[i]*s),U:f.U}},seaRol=(f,a)=>{const c=Math.cos(a),s=Math.sin(a);return{F:f.F,L:[0,1,2].map(i=>f.L[i]*c+f.U[i]*s),U:[0,1,2].map(i=>f.U[i]*c-f.L[i]*s)}};
// a curve from p0 (leaving along d0) to p1 (arriving along d1): place and direction at t
const seaHerm=(p0,d0,p1,d1,t)=>{const a=t*t,b=a*t,h0=2*b-3*a+1,h1=b-2*a+t,h2=-2*b+3*a,h3=b-a,g0=6*a-6*t,g1=3*a-4*t+1,g2=-6*a+6*t,g3=3*a-2*t;return[[0,1,2].map(i=>h0*p0[i]+h1*d0[i]+h2*p1[i]+h3*d1[i]),svn([0,1,2].map(i=>g0*p0[i]+g1*d0[i]+g2*p1[i]+g3*d1[i]))]};
// rings along such a curve into B from bone b0: x of each ring looks toward X0 at the start and X1 at the end
function seaRings(B,b0,n,p0,d0,p1,d1,X0,X1,z,tw){for(let i=0;i<n;i++){const t=i/(n-1),[c,T]=seaHerm(p0,d0,p1,d1,t),X_=svm(X0,X1,t);let x=svn(sv3(X_,T,-svo(X_,T)));if(tw){const a=tw(t),y0=svx(T,x);x=svn(sv3(svm([0,0,0],x,Math.cos(a)),y0,Math.sin(a)))}const y=svx(x,T);seaBn(B,b0+i,x,y,T,c,z)}}

// ================= the rig =================
// What he does with himself is a few numbers, and everything else follows from them. Places x, y are the world's (the boat's middle stands at SEAC0: bosses/sea-boat.js), h over the deck (the water: −SEAFB).
//   hd  the head: x, y, h the joint in his neck; yaw, pit (+ looks down), rol; jaw 0 … 1; lid 0 open … 1 shut; ear 0 frills laid back … 1 spread; brow (+ angry); ex, ey where his eyes look (yaw, pitch)
//   S   his spine: SEANR places [x, y, h] from the nape to the tip of the tail, SEABL px apart (seaSpine, bosses/sea-fight.js); tw how far it is twisted along its length (t 0 … 1 → radians)
//   H   his hands [left, right]: null (the arm lies along his body) or {ex, ey, eh the shoulder's end of the arm; x, y, h the palm; yaw, pit, rol; cu how far the fingers curl (0 flat … 1 a fist), sp how far they spread}
const SEAEY=[12.8,9.2,7.6,3.5];   // where an eye sits in his head (x, to the side, z), its radius
const SEANK=[-11,0,.4];         // where the spine starts, in the head
const SEAGB={hd:new Float32Array(12*SEAGL.n),bd:new Float32Array(12*SEANR),hn:new Float32Array(12*(SEAHB+SEAAR))};
function seaPoseHead(g){const B=SEAGB.hd,d=g.hd,z=SEAGZ,f=seaFrame(d.yaw,d.pit,d.rol||0),O=[d.x,d.y,d.h],o=(p)=>seaAt(f,O,p,z);seaBn(B,0,f.F,f.L,f.U,O,z);const jf=seaPit(f,d.jaw*.92);seaBn(B,1,jf.F,jf.L,jf.U,o([-2,0,-4]),z);
 for(const s of[1,-1]){const e=d.ear+Math.sin(SEA.t*2.3+s)*.04;let q=seaYaw(f,s*(.62-e*1.0));q=seaRol(q,s*(.10-e*.16));seaBn(B,s>0?2:3,q.F,q.L,q.U,o([-5,s*13.6,.6]),z);const c=o([SEAEY[0],s*SEAEY[1],SEAEY[2]]),ey=seaPit(seaYaw(f,s*.52+cl(d.ex||0,-.5,.5)),-.28+cl(d.ey||0,-.4,.5));seaBn(B,s>0?4:5,ey.F,ey.L,ey.U,c,z);const ld=seaRol(seaPit(seaYaw(f,s*.5),-1.0+d.lid*1.5),s*(d.brow==null?.25:d.brow));seaBn(B,s>0?6:7,ld.F,ld.L,ld.U,c,z)}g.f=f;return f}
// the body's rings along the spine S; x0: which way his belly looks at the nape; further back it turns to look down by itself
function seaPoseBody(S,x0,tw,bi,rl){let x=x0;const n=SEANR,B=SEAGB.bd;for(let i=0;i<n;i++){const T=svn(svd(S[Math.min(n-1,i+1)],S[Math.max(0,i-1)]));if(i)x=svn(sv3(x,[0,0,-1],rl?0:.14*(i>SEAT0?1-(bi||0):1)));x=svn(sv3(x,T,-svo(x,T)));let X_=x;if(tw){const w=tw(i/(n-1)),y0=svx(T,x);X_=svn(sv3(svm([0,0,0],x,Math.cos(w)),y0,Math.sin(w)))}seaBn(B,i,X_,svx(X_,T),T,S[i],SEAGZ)}}
// a bone for points kept where they are at rest: the frame f it has now at o, the frame [d, l, u] and place p it had at rest
const seaBnR=(B,i,f,o,d,l,u,p,z)=>{const b=i*12;for(let r=0;r<3;r++){let t=o[r];for(let k=0;k<3;k++){const v=(f.F[r]*d[k]+f.L[r]*l[k]+f.U[r]*u[k])*z;B[b+r*4+k]=v;t-=v*p[k]}B[b+r*4+3]=t}};
// s: 1 his left, −1 his right; q.d0: which way the arm starts from its shoulder (none: straight up)
function seaPoseHand(q,s){const B=SEAGB.hn,z=SEAGH*(q.z||1),f=seaFrame(q.yaw,q.pit,q.rol||0),O=[q.x,q.y,q.h],W_=seaAt(f,O,[-7,0,0],z),E=[q.ex,q.ey,q.eh],l=svl(svd(W_,E)),J=SEAGA.hand.j,D=J.dip,cD=Math.cos(D),sD=Math.sin(D),d0=q.d0||[0,0,1.25];
 seaRings(B,SEAHB,SEAAR,E,d0.map(v=>v*l),W_,f.F.map(v=>v*l*.95),[f.F[0],f.F[1],.02],f.U.map(v=>-v),z);seaBnR(B,0,f,O,[1,0,0],[0,1,0],[0,0,1],[0,0,0],z);const c=q.cu||0,sp=q.sp==null?1:q.sp;
 J.f.forEach((j,i)=>{const w=j.w*s,cw=Math.cos(w),sw=Math.sin(w),p=[j.o[0],j.o[1]*s,j.o[2]],wv=Math.sin(SEA.t*3+i)*.03,b=seaPit(seaYaw(f,w*sp),c*.85+wv+Math.abs(w)*.1),o=seaAt(f,O,p,z);seaBnR(B,1+2*i,b,o,[cw,sw,0],[-sw,cw,0],[0,0,1],p,z);const p1=[p[0]+cw*j.l0,p[1]+sw*j.l0,p[2]],o1=seaAt(b,o,[j.l0,0,0],z);seaBnR(B,2+2*i,seaPit(b,c*1.1+D),o1,[cw*cD,sw*cD,-sD],[-sw,cw,0],[cw*sD,sw*sD,cD],p1,z)});return f}
// an arm he does not use lies back along his side and sculls a little: from the shoulder (ring 2) to beside ring 6
function seaArmRest(g,s){const S=g.S,B=SEAGB.bd,z=SEAGZ,at=(i,c,d)=>{const b=i*12;return[0,1,2].map(r=>B[b+r*4+3]+B[b+r*4]*c+B[b+r*4+1]*d)},w=Math.sin(SEA.t*2.6+(s>0?0:2.4))*.5+.5,E=at(2,SEABH[2]*.35,-s*SEABW[2]*.8),W_=at(6,SEABH[6]*(.5+w*.3),-s*(SEABW[6]*1.02+3+w*7)),D=svn(svd(S[7],S[5])),a=Math.atan2(D[1],D[0]);void z;return{ex:E[0],ey:E[1],eh:E[2],x:W_[0],y:W_[1],h:W_[2],yaw:a-s*(-.22-w*.35)*-1,pit:-Math.asin(cl(D[2],-1,1))+.15,rol:s*.5,cu:.35-w*.2,sp:.72,d0:[D[0]*.6,D[1]*.6,D[2]*.6]}}
// ----- all of him into this frame's cells. lo: the lights -----
function seaGillRas(g,lo){const M=seaGillMake(),b=SEAGB,gl=g.glow==null?1:g.glow,f=seaPoseHead(g);seaPoseBody(g.S,f.U.map(v=>-v),g.tw,g.bi,g.rl);if(!g.hd.off){seaRasMesh(M.head,b.hd,lo);seaRasMesh(M.eyes,b.hd,Object.assign({},lo,{am:.46+(g.lit||0)*.3,kd:.16,sky:.1,lamp:null}));seaRasMesh(M.lids,b.hd,lo)}seaRasMesh(M.body,b.bd,lo);if(gl>0)seaRasMesh(M.spots,b.bd,Object.assign({},lo,{am:.16+gl*.26*(.75+.25*Math.sin(SEA.t*2.1)),kd:.16,sky:.06,ex:0}));
 for(let i=0;i<2;i++){const s=i?-1:1,q=g.H&&g.H[i]||(g.noArm?null:seaArmRest(g,s));if(q){seaPoseHand(q,s);seaRasMesh(i?M.handR:M.handL,b.hn,lo)}}}
// where his eyes are now: [x, y, h] of the left and the right one
const seaEyesAt=g=>[1,-1].map(s=>seaAt(g.f||seaFrame(g.hd.yaw,g.hd.pit,g.hd.rol||0),[g.hd.x,g.hd.y,g.hd.h],[SEAEY[0]+2.4,s*(SEAEY[1]+1.2),SEAEY[2]+.6],SEAGZ));

// ================= him in the picture =================
// Three layers. Under the boat: all of him, what is below the water seen through it. Then the boat and everybody on her. Then once more those cells of his that stand higher than the boat does on the
// same ray (seaTop), and over them whoever stands before him.
const SEAPX={},SEAGX={b:null,f:null,cov:new Map()};
function seaBlit(key,R){if(!R)return;let B=SEAPX[key];if(!B||B.width<R.iw||B.height<R.ih){B=SEAPX[key]=document.createElement('canvas');B.width=R.iw;B.height=R.ih}const g=B.getContext('2d'),q=SEARS.q,sm=X.imageSmoothingEnabled;g.putImageData(R.im,0,0,0,0,R.w,R.h);X.imageSmoothingEnabled=false;X.drawImage(B,0,0,R.w,R.h,R.x,R.y,R.w*q,R.h*q);X.imageSmoothingEnabled=sm}
const seaMkIm=(w,h)=>SEAC_.g.createImageData(w,h);
// how high the boat stands on the ray through a place of the picture: [wx, wy] → px over the deck, or null beside her
let SEAHT=null;
function seaTop(){if(!SEAHT)SEAHT=Float32Array.from({length:131},(_,i)=>i>129?0:seaHw(Math.min(1,i/128)));const HT=SEAHT,cx=cam.x+W/2,cy=cam.y+H/2+PVK,[c,s]=seaCS(),X0=SEAC0[0],Y0=SEAC0[1],roof=SEA.see==null||SEA.see>.5,m=SEAHS,b=SEA.b,hv=b.hv;
 const at=(dx,dy,h)=>{const f=1-(h+hv)/PVZ,x=cx+dx*f-X0,y=cy+dy*f-Y0;at.u=x*c+y*s;at.v=-x*s+y*c},wd=()=>{const t=(at.u+SEAL/2)/SEAL*128;return t<0||t>128?-1:HT[t|0]};
 return(wx,wy)=>{const dx=wx-cx,dy=wy-cy;if(roof)for(const h of[97,62]){at(dx,dy,h);if(at.u>m.u0-6&&at.u<m.u1+6&&at.v>-m.v-6&&at.v<m.v+6)return h==97?98:78}
  at(dx,dy,64);if(at.u>-208&&at.u<-192&&at.v>-60&&at.v<60)return 66;at(dx,dy,25);let w=wd(),a=at.v<0?-at.v:at.v;if(w>0&&a<w+2&&(a>w-6||at.u<-SEAL/2+4))return 27;at(dx,dy,0);w=wd();a=at.v<0?-at.v:at.v;if(w>0&&a<w)return 0;at(dx,dy,-24);w=wd();a=at.v<0?-at.v:at.v;if(w>0&&a<w)return-26;return null}}
// everything of his for this frame: into the cells, and the lower picture out of them. L: things besides him ([mesh, bones, lights]…: a wave)
function seaGillBack(){const E=SEA,G=E.G;SEAGX.f=0;if(!hwCan())return;const g=G&&G.on?seaGillLook(G):null,more=E.X3&&E.X3.length;if(!g&&!more)return;const q=(LMX?3:2)+(E.ql?1:0),wt=E.W||{calm:1},st=cl(wt.storm||0,0,1),fl=E.fl||0;seaRasOpen(q);{const m=E.mu||[1,1,1];seaLut([(1-st*.14)*m[0],(1-st*.07)*m[1],(1-st*.02)*m[2]],fl*.8)}{// (his eyes go from yellow to a red that shines, mood by mood)
  const a=G?G.ang=(G.ang||0)+(cl((G.md-1)*.5,0,1)-(G.ang||0))*.02:0;if(a>.02){const T=SEALT,e=SEARN.eye<<6;for(let i=0;i<64;i++){const c=T[e+i];T[e+i]=seaU32(Math.min(255,(c&255)*(1+a*.10)),(c>>>8&255)*(1-a*.46),(c>>>16&255)*(1-a*.5))}}}
 if(E.pal){const T=SEALT,w=SEARN.water<<6,f=SEARN.foam<<6,P_=E.pal;for(let i=0;i<64;i++){T[w+i]=P_[Math.min(47,6+i*.6|0)];T[f+i]=P_[Math.min(63,46+i*.27|0)]}}
 const lo={L:svn([-.55,.5,.85]),flip:1,kmin:1/(1+.17),am:.13-st*.02,kd:.60-st*.12,sky:.24+st*.02,ex:G&&G.wh>0?.07:0};if(g)seaGillRas(g,lo);if(more)for(const f of E.X3)try{f(lo)}catch(e){seaSay('mesh',e)}
 const P_=E.pal,wc=P_?P_[13]:seaU32(20,60,72),fo=P_?P_[62]:seaU32(226,238,232),R=seaRasDone('b',{kw:1/(1+SEAFB/PVZ),ln:seaU32(6,12,15),wa:[wc&255,wc>>>8&255,wc>>>16&255],foam:fo,t:E.t,mk:seaMkIm});seaBlit('b',R);SEAGX.f=R?1:0}
// the cells before the boat. (her picture's box first: most of him is not over her)
function seaGillFront(){if(!SEAGX.f||!hwCan())return;const R=SEARS,V=seaView(),q=R.q;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const[u,v]of[[-222,-84],[-222,84],[222,-84],[222,84]])for(const h of[-40,100]){const p=V.pr(u,v,h);x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
 const top=seaTop(),box=[Math.floor((x0-R.x0)/q)-1,Math.floor((y0-R.y0)/q)-1,Math.ceil((x1-R.x0)/q)+1,Math.ceil((y1-R.y0)/q)+1];if(box[2]<R.bx0||box[0]>R.bx1||box[3]<R.by0||box[1]>R.by1)return;
 const test=(i,j,k)=>{const h=top(i*q+R.x0+q/2,j*q+R.y0+q/2);return h!==null&&PVZ*(1-1/k)>h},F=seaRasDone('f',{kw:0,ln:seaU32(6,12,15),wa:[0,0,0],foam:0,t:SEA.t,mk:seaMkIm,box,test});seaBlit('f',F);
 // who stands before him there is drawn once more; whom he hides shows through faintly
 const C=SEAGX.cov;C.clear();for(const o of PL.filter(p=>!p.dead&&p.hh==null).concat(zs.filter(z=>z.brd&&z.hp>0))){const fy=o.y+(o.ff||SEAF);let n=0,m=0;for(let j=0;j<6;j++)for(let i=-1;i<2;i++){const X_=o.x+i*7,Y_=fy-3-j*6,h=seaRasAt(X_,Y_);if(h===null)continue;const t=top(X_,Y_);if(t===null||h<=t)continue;if(h>(fy-Y_)*2+6)n++;else m++}if(n+m<3)continue;const p=PL.includes(o);if(m>=n)p?seaPlayer(o):seaLift(o,()=>zDr(o));else if(p){C.set(o,1);X.save();X.globalAlpha=.42;try{seaPlayer(o)}finally{X.restore()}}}}
// the light of his eyes: seen through rain and dark, and dimly from under the water
function seaGlow(g){const E=SEA,G=E.G,q=G&&G._;if(!q||!G.on||!q.hd||!hwCan()||q.hd.lid>.8)return;const an=G.ang||0,dk=.30+.45*cl(E.wx||0,0,1)+(G.lit||0)*.4;g.save();g.globalCompositeOperation='lighter';for(const p of seaEyesAt(q)){const sc=seaPr(p[0],p[1],p[2]),un=p[2]<-SEAFB,d=un?-SEAFB-p[2]:0;if(d>130)continue;const h=seaRasAt(sc[0],sc[1]);if(!un&&h!==null&&h>p[2]+13)continue;const k=dk*(un?.55*(1-d/130):1)*(1-q.hd.lid*.7),r=(un?30:21)*sc[2],gr=g.createRadialGradient(sc[0],sc[1],1,sc[0],sc[1],r),c=[255,Math.round(196-an*120),Math.round(60-an*24)].join();gr.addColorStop(0,'rgba('+c+','+k.toFixed(2)+')');gr.addColorStop(.35,'rgba('+c+','+(k*.36).toFixed(2)+')');gr.addColorStop(1,'rgba('+c+',0)');g.fillStyle=gr;g.fillRect(sc[0]-r,sc[1]-r,r*2,r*2)}g.restore()}
