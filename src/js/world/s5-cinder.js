//# world/s5-cinder.js — Cinder Crown (map 26, the Island): a living crater at dusk, first part: helpers, numbers, the crater as a field of heights made of basalt columns (every terrace a plane at a real height), what is solid (Dec 25, 2026)
//# Its functions and constants start with cdr / CDR (one global scope: two modules with the same name, and the later one silently wins). The map file is written by tools/gen/section5-volcano.js, which uses the part between #GEO and #END below as it stands here.
//# The further parts: s5-cinder-2.js the crater on the screen (walls of columns, ways up, crest) · -3 the lake and the lava that rises (cdrLevel) · -4 the ground's picture, the world outside the rim, light, ash · -5 the pieces (station, columns, bridges …) · -6 what happens (stones, the burning dead, gusts, sounds, numbers).
//# The heights themselves (every terrace a plane of its own, people, shots, aiming on them): world/levels.js, which knows nothing of a volcano. The crown lies at height 0 like the floor of every other map.
// (CDRCD: the map whose solid places are being worked out just now: at the first start of a session PVMD is still the one before it)
let CDRCD=null;
const CDRID='builtin-volcano',cdrOn=d=>{d=d||CDRCD||(typeof PVMD!='undefined'?PVMD:null);return !!(d&&d.id===CDRID)},cdrIs=()=>typeof HS!='undefined'&&!!HS&&HS.CM===CDRID&&!!HS.CDR;
const cdrErr=[];   // what went wrong while building or drawing (the suite wants none)
const cdrSay=(w,e)=>{if(cdrErr.length<20)cdrErr.push(w+': '+(e&&(e.stack||e.message)||e))};
const cdrT=()=>(typeof performance!='undefined'&&performance.now?performance.now():0)/1000,cdrSm=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
//#GEO
// ================= the crater as a field of heights =================
// CDRZ: how high each level lies (the crown 0). 0 the bottom of the lake, 1 its upper bed, 2 the shore, 3 the low terrace, 4 the high terrace, 5 the brink (the crown's inner band, one step lower), 6 the crown
const CDRZ=[-350,-285,-215,-150,-80,-14,0],CDRLN=['bottom','bed','shore','low','high','brink','crown'],CDRTOP=6;
// the columns: a their side, dx and dy from one to the next (every second row half a column further), step: up to so many units one simply walks up
const CDRHX={a:14,dx:21,dy:14*Math.sqrt(3),step:15,q:8};
// kinds of columns: a plane's own floor, a step of a way up, a broken column at a wall's foot, the rim's crest and the low stones along an edge, the lava stream, a natural bridge, the gap, the rope bridge over it
const CDRK={floor:0,ramp:1,broken:2,crest:3,flow:4,arch:5,gap:6,rope:7,sunk:8};
const cdrH=(a,b,c)=>{let x=(a*73856093)^(b*19349663)^(c*83492791);x=Math.imul(x^(x>>>13),1274126177);return((x^(x>>>16))>>>0)/4294967296};
const cdrIn=(P,x,y)=>{let on=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])on=!on}return on};
const cdrSeg=(P,x,y,closed)=>{let best=1e9,s=0,run=0,side=1;for(let i=closed?0:1;i<P.length;i++){const a=P[i?i-1:P.length-1],b=P[i],dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy||1;let t=((x-a[0])*dx+(y-a[1])*dy)/L;t=t<0?0:t>1?1:t;const ex=x-a[0]-dx*t,ey=y-a[1]-dy*t,e=ex*ex+ey*ey,l=Math.sqrt(L);if(e<best){best=e;s=run+t*l;side=dx*ey-dy*ex>0?1:-1}run+=l}return{d:Math.sqrt(best),s,side}};
// how high the rim's crest stands at an angle (0 east, a quarter turn south): the great organ of columns in the north, low stones in the south, so that nobody is hidden and the sea shows
const cdrCrestW=h=>15+h*.42,cdrCrest=a=>{const n=Math.max(0,-Math.sin(a)),s=Math.max(0,Math.sin(a));return 40+92*Math.pow(n,.8)*(.72+.28*Math.sin(a*7+1.3))+20*Math.max(0,Math.cos(a*2))-27*Math.pow(s,.5)};
// L: the map's shapes [{k: kind, P: points, w: width, o: options}] → the columns: for each its middle x, y, its level lv (-1: outside), its height z, its kind k; ramps, streams, gaps, bridges as they were given
function cdrGeo(L,W_,H_){const HX=CDRHX,nx=Math.ceil(W_/HX.dx)+2,ny=Math.ceil(H_/HX.dy)+2,n=nx*ny,lv=new Int8Array(n).fill(-1),z=new Float32Array(n),k=new Uint8Array(n),st=new Int16Array(n).fill(-1);
 const ring={};for(const q of L)if(q.k=='cdrring')ring[q.o.n]=q.P;const RN=['rim','crown','brink','high','low','shore','bed'],R=RN.map(m=>ring[m]),B=R.map(P=>{if(!P)return null;let a=1e9,b=1e9,c=-1e9,e=-1e9;for(const p of P){a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);e=Math.max(e,p[1])}return[a,b,c,e]});
 const at=(i,j)=>[(i-.5)*HX.dx,(j-.5+(i&1)*.5)*HX.dy],level=(x,y)=>{let l=-1;for(let r=0;r<7;r++){if(!R[r])break;const b=B[r];if(x<b[0]||y<b[1]||x>b[2]||y>b[3]||!cdrIn(R[r],x,y))break;l=6-r}return l};
 const rb=B[0]||[0,0,W_,H_],C=[(rb[0]+rb[2])/2,(rb[1]+rb[3])/2],G={a:HX.a,dx:HX.dx,dy:HX.dy,nx,ny,n,lv,z,k,st,at,C,ring,W:W_,H:H_,ramps:[],flows:[],gaps:[],bridges:[],level};
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const p=at(i,j),o=j*nx+i;lv[o]=level(p[0],p[1]);z[o]=lv[o]<0?-400:CDRZ[lv[o]]}
 // the neighbours of a column: north, north-east, south-east, south, south-west, north-west (the sides of a flat-topped hexagon in turn)
 const nb=G.nb=(o,s)=>{const i=o%nx,j=(o/nx)|0,e=i&1;let a=i,b=j;if(s==0)b--;else if(s==3)b++;else if(s==1){a++;b+=e?0:-1}else if(s==2){a++;b+=e?1:0}else if(s==4){a--;b+=e?1:0}else{a--;b+=e?0:-1}return a<0||b<0||a>=nx||b>=ny?-1:b*nx+a};
 // the column at a point
 const hex=G.hex=(x,y)=>{const i0=Math.round(x/HX.dx+.5);let best=-1,bd=1e9;for(let i=i0-1;i<=i0+1;i++){if(i<0||i>=nx)continue;const j=Math.round(y/HX.dy+.5-(i&1)*.5);for(let e=j-1;e<=j+1;e++){if(e<0||e>=ny)continue;const p=at(i,e),d=(p[0]-x)*(p[0]-x)+(p[1]-y)*(p[1]-y);if(d<bd){bd=d;best=e*nx+i}}}return best};
 // ---- the ways up ----
 for(const q of L)if(q.k=='cdrramp'){const[f,h]=q.P,dx=h[0]-f[0],dy=h[1]-f[1],l=Math.hypot(dx,dy)||1,u=[dx/l,dy/l],a=+q.o.n,b=a+1,N=Math.max(6,Math.round(l/15)),id=G.ramps.length,r={id,f,h,l,u,w:q.w,a,b,n:N,z0:CDRZ[a],z1:b==5?-7:CDRZ[b]};G.ramps.push(r);   // (to the brink: a little higher than it, so that where the brink is thin the last step leads onto the crown as well)
 
  for(let o=0;o<n;o++){if(lv[o]!==a&&lv[o]!==b)continue;const p=at(o%nx,(o/nx)|0),t=((p[0]-f[0])*u[0]+(p[1]-f[1])*u[1])/l;if(t<0||t>1)continue;const s=(p[1]-f[1])*u[0]-(p[0]-f[0])*u[1];if(Math.abs(s)>r.w/2+(cdrH(o,1,501)-.5)*18)continue;k[o]=CDRK.ramp;const e=Math.min(N-1,Math.floor(t*N));st[o]=id*64+e;z[o]=r.z0+(r.z1-r.z0)*(e+.5)/N}}
 // ---- the lava stream, the gap, what crosses them ----
 for(const q of L){if(q.k=='cdrgap'){G.gaps.push(q.P);for(let o=0;o<n;o++)if(lv[o]>=0&&k[o]==0){const p=at(o%nx,(o/nx)|0);if(cdrIn(q.P,p[0],p[1])){k[o]=CDRK.gap;z[o]=CDRZ[1]}}}
  else if(q.k=='cdrflow'){G.flows.push({P:q.P,w:q.w});for(let o=0;o<n;o++)if(lv[o]>=2&&k[o]==0){const p=at(o%nx,(o/nx)|0),e=cdrSeg(q.P,p[0],p[1]);if(e.d<q.w/2+(cdrH(o,2,501)-.5)*9){k[o]=CDRK.flow;z[o]=CDRZ[lv[o]]-9}}}}
 for(const q of L)if(q.k=='cdrbridge'){const[f,h]=q.P,dx=h[0]-f[0],dy=h[1]-f[1],l=Math.hypot(dx,dy)||1,u=[dx/l,dy/l],rope=q.o.t=='rope',b={f,h,l,u,w:q.w,rope,z:0};G.bridges.push(b);let zz=-1e9;
  for(let o=0;o<n;o++){if(k[o]!==CDRK.flow&&k[o]!==CDRK.gap)continue;const p=at(o%nx,(o/nx)|0),t=((p[0]-f[0])*u[0]+(p[1]-f[1])*u[1])/l,s=(p[1]-f[1])*u[0]-(p[0]-f[0])*u[1];if(t<0||t>1||Math.abs(s)>q.w/2+(rope?0:(cdrH(o,3,501)-.5)*12))continue;k[o]=rope?CDRK.rope:CDRK.arch;z[o]=CDRZ[lv[o]]+(rope?0:Math.round(5*Math.sin(Math.PI*t)));zz=Math.max(zz,CDRZ[lv[o]])}b.z=zz}
 // ---- the crest round the crown, higher toward the outside ----
 const rim=ring.rim;if(rim)for(let o=0;o<n;o++){if(lv[o]!==6||k[o])continue;const p=at(o%nx,(o/nx)|0),a=Math.atan2((p[1]-C[1]),(p[0]-C[0])),h=cdrCrest(a),wd=cdrCrestW(h);const e=cdrSeg(rim,p[0],p[1],1).d;if(e>wd+(cdrH(o,4,501)-.5)*18)continue;const u=1-Math.max(0,e-8)/wd;k[o]=CDRK.crest;z[o]=Math.round(h*(.34+.66*Math.pow(Math.max(0,Math.min(1,u)),.75))*(.74+.42*cdrH(o,5,501)))}
 // ---- broken columns at the foot of the walls, a second row of stumps before them; loose stones along the edges above ----
 const near=(x,y,m)=>G.ramps.some(r=>{const t=((x-r.f[0])*r.u[0]+(y-r.f[1])*r.u[1]),s=(y-r.f[1])*r.u[0]-(x-r.f[0])*r.u[1];return t>-m-26&&t<r.l+m&&Math.abs(s)<r.w/2+m})||G.flows.some(f=>cdrSeg(f.P,x,y).d<f.w/2+m)||G.bridges.some(b=>{const t=((x-b.f[0])*b.u[0]+(y-b.f[1])*b.u[1]),s=(y-b.f[1])*b.u[0]-(x-b.f[0])*b.u[1];return t>-m&&t<b.l+m&&Math.abs(s)<b.w/2+m});G.near=near;
 const first=[];for(let o=0;o<n;o++){if(k[o]||lv[o]<0||lv[o]>4)continue;let up=0;for(let s=0;s<6;s++){const m=nb(o,s);if(m>=0&&!k[m]&&lv[m]>lv[o]&&lv[m]>0)up=Math.max(up,lv[m])}if(!up)continue;const p=at(o%nx,(o/nx)|0),r=cdrH(o,6,501);if(r>.52||near(p[0],p[1],24))continue;first.push([o,CDRZ[lv[o]]+(CDRZ[up]-CDRZ[lv[o]])*(.22+.62*cdrH(o,7,501))])}
 for(const[o,h]of first){k[o]=CDRK.broken;z[o]=Math.round(h)}
 for(const[o]of first)for(let s=0;s<6;s++){const m=nb(o,s);if(m<0||k[m]||lv[m]!==lv[o]||cdrH(m,8,501)>.2)continue;let up=0;for(let e=0;e<6;e++){const q=nb(m,e);if(q>=0&&!k[q]&&lv[q]>lv[m])up=1}if(up)continue;const p=at(m%nx,(m/nx)|0);if(near(p[0],p[1],30))continue;k[m]=CDRK.broken;z[m]=Math.round(CDRZ[lv[m]]+14+18*cdrH(m,9,501))}
 return G}
// is one stopped between two columns? By the kinds that are solid, and by the height between them
const cdrSolidK=k=>k==CDRK.broken||k==CDRK.crest||k==CDRK.flow||k==CDRK.gap||k==CDRK.sunk,cdrStop=(G,o,m)=>{if(m<0)return 1;const a=cdrSolidK(G.k[o])||G.lv[o]<0,b=cdrSolidK(G.k[m])||G.lv[m]<0;if(a||b)return a!==b?1:0;return Math.abs(G.z[o]-G.z[m])>CDRHX.step?1:0};
// the solid places as boxes [x, y, w, h]: cells of 8 px that lie in a solid column or within e px of a side nobody gets over, put together
function cdrBoxes(G,e=7){const q=CDRHX.q,w=Math.ceil(G.W/q),h=Math.ceil(G.H/q),M=new Uint8Array(w*h),a=G.a,V=[[-.5,-.866],[.5,-.866],[1,0],[.5,.866],[-.5,.866],[-1,0]];   // (V: the corners; side s runs from corner s to corner s + 1)
 for(let o=0;o<G.n;o++){const p=G.at(o%G.nx,(o/G.nx)|0);if(p[0]<-20||p[1]<-20||p[0]>G.W+20||p[1]>G.H+20)continue;const out=G.lv[o]<0;
  if(cdrSolidK(G.k[o])){for(let j=Math.max(0,Math.floor((p[1]-12)/q));j<=Math.min(h-1,(p[1]+12)/q|0);j++)for(let i=Math.max(0,Math.floor((p[0]-14)/q));i<=Math.min(w-1,(p[0]+14)/q|0);i++){const x=Math.abs(i*q+4-p[0])/a,y=Math.abs(j*q+4-p[1])/a;if(y<.88&&x+y/1.732<1.02)M[j*w+i]=1}}
  for(let s=0;s<6;s++){const m=G.nb(o,s);if(m<0||m<o&&!out)continue;if(out&&G.lv[m]<0)continue;if(out&&m<o){}if(!cdrStop(G,o,m)||cdrSolidK(G.k[o])&&cdrSolidK(G.k[m]))continue;const A=[p[0]+V[s][0]*a,p[1]+V[s][1]*a],B=[p[0]+V[(s+1)%6][0]*a,p[1]+V[(s+1)%6][1]*a],dx=B[0]-A[0],dy=B[1]-A[1],L=dx*dx+dy*dy;
   for(let j=Math.max(0,Math.floor((Math.min(A[1],B[1])-e)/q));j<=Math.min(h-1,(Math.max(A[1],B[1])+e)/q|0);j++)for(let i=Math.max(0,Math.floor((Math.min(A[0],B[0])-e)/q));i<=Math.min(w-1,(Math.max(A[0],B[0])+e)/q|0);i++){const x=i*q+4,y=j*q+4;let t=((x-A[0])*dx+(y-A[1])*dy)/L;t=t<0?0:t>1?1:t;const ex=x-A[0]-dx*t,ey=y-A[1]-dy*t;if(ex*ex+ey*ey<e*e)M[j*w+i]=1}}}
 G.solid={M,w,h,q};
 // (all that lies outside, in cells of the path grid: nothing may ever look for a place there)
 const Q=16,W2=Math.ceil(G.W/Q),H2=Math.ceil(G.H/Q),O=new Uint8Array(W2*H2);for(let j=0;j<H2;j++)for(let i=0;i<W2;i++){let n=0;for(const[u,v]of[[8,8],[1,1],[15,1],[1,15],[15,15]])if(!(G.lv[G.hex(Math.min(G.W-1,i*Q+u),Math.min(G.H-1,j*Q+v))]<0)){n=1;break}if(!n)O[j*W2+i]=1}
 return cdrPack(M,w,h,q).concat(cdrPack(O,W2,H2,Q))}
// cells of a raster (1: in) as few boxes [x, y, w, h]
function cdrPack(M0,w,h,q){const M=M0.slice(),out=[];for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(!M[j*w+i])continue;let a=i;while(a<w&&M[j*w+a])a++;let b=j+1;for(;b<h;b++){let ok=1;for(let c=i;c<a;c++)if(!M[b*w+c]){ok=0;break}if(!ok)break}
  // (a tall thin one rather than a flat wide one, when that takes more in)
  let b2=j;while(b2<h&&M[b2*w+i])b2++;if((b2-j)>(a-i)*(b-j)*1.5){for(let y=j;y<b2;y++)M[y*w+i]=0;out.push([i*q,j*q,q,(b2-j)*q]);i--;continue}
  for(let y=j;y<b;y++)for(let c=i;c<a;c++)M[y*w+c]=0;out.push([i*q,j*q,(a-i)*q,(b-j)*q]);i=a-1}return out}
//#END

// ================= the crater of the map that is being built or played =================
let CDRG=null;   // the last one worked out: {key, G, boxes, cells}
const cdrShapes=d=>(d.paths||[]).filter(p=>/^cdr(ring|ramp|flow|gap|bridge)$/.test(p.p)).map(p=>({k:p.p,P:cmPathSm(p),w:+p.w||60,o:p.o||{}}));
function cdrGeoOf(d){const L=cdrShapes(d),key=JSON.stringify([d.w,d.h,L]);if(CDRG&&CDRG.key===key&&!CDRG.G.changed)return CDRG;const G=cdrGeo(L,d.w*d.tile,d.h*d.tile);return CDRG={key,G,boxes:cdrBoxes(G),cells:cdrCells(G)}}
// which column each cell of 8 px lies in
function cdrCells(G){const q=CDRHX.q,w=Math.ceil(G.W/q),h=Math.ceil(G.H/q),C=new Int32Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++)C[j*w+i]=G.hex(i*q+4,j*q+4);return{C,w,h,q}}
const cdrAt=(c,x,y)=>c.C[Math.max(0,Math.min(c.h-1,y/c.q|0))*c.w+Math.max(0,Math.min(c.w-1,x/c.q|0))];
// how high the ground is at a spot: a way up as an even slope; what is only seen (crest, broken columns) counts as the floor it stands on
function cdrZAt(G,c,x,y){const o=cdrAt(c,x,y);if(o<0)return 0;const k=G.k[o];if(k==CDRK.ramp){const r=G.ramps[G.st[o]>>6];let t=((x-r.f[0])*r.u[0]+(y-r.f[1])*r.u[1])/r.l;t=t<0?0:t>1?1:t;return r.z0+(r.z1-r.z0)*t}if(k==CDRK.gap||k==CDRK.sunk)return G.z[o];const l=G.lv[o];return l<0?0:CDRZ[l]}
const cdrHexAt=(x,y)=>{const K=HS.CDR;return K?cdrAt(K.cells,x,y):-1};
// the level a spot belongs to (of a way up: the lower one)
const cdrLv=(x,y)=>{const o=cdrHexAt(x,y);if(o<0)return CDRTOP;const G=HS.CDR.G,l=G.k[o]==CDRK.ramp?G.ramps[G.st[o]>>6].a:G.lv[o];return l<0?CDRTOP:l};
const CDRMKS=[];   // what the other parts add when the crater is built: f(K, d)
{const b0=cmBuild;cmBuild=function(d){const r=b0.apply(this,arguments);HS.CDR=null;if(cdrOn(d)&&HS.LVL&&HS.LVL.K)try{const K=HS.CDR=HS.LVL.K;K.d=d;for(const f of CDRMKS)try{f(K,d)}catch(e){cdrSay('make+',e)}}catch(e){cdrSay('make',e)}return r}}
// the shapes themselves: in the game they are drawn by s5-cinder-2.js; in the editor, and on a copy of the map (which has no heights), as flat ground
const CDRFL={rim:'#5b5257',crown:'#544a50',brink:'#4a4147',high:'#403740',low:'#382e33',shore:'#d8581c',bed:'#e8782a'},cdrFlat=()=>!cdrOn()||!PVMD.pv;
cmAddPath({id:'cdrring',n:'Crater ring (what lies inside it)',cat:'shape',closed:1,sharp:1,pri:-130,def:{o:{n:'brink'}},opts:[['n','Ring',[['rim','Rim: the crown inside it'],['crown','Crown: the brink inside it'],['brink','Brink: the high terrace inside'],['high','High terrace: the low one inside'],['low','Low terrace: the shore inside'],['shore','Shore: the lake inside'],['bed','The lake’s bottom']]]],fl:2,
 f(g,P,o){if(!cdrFlat())return;cmFillPoly(g,P,CDRFL[po(o,'n','brink')]||'#444');if(po(o,'n','')!='bed')cmLine(g,P.concat([P[0]]),po(o,'n','')=='shore'?7:9,po(o,'n','')=='shore'?'#ffb24a':'#1d181b')},
 // (a copy of the map: only its rim and its lake are solid; its terraces lie on one level)
 coll(P,o,out){const n=po(o,'n','');if(cdrOn())return;if(n=='shore')cmPolyBoxes(P,16,2,out);else if(n=='rim')for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.round(l/12));for(let e=0;e<k;e++)out.push([a[0]+(b[0]-a[0])*e/k-8,a[1]+(b[1]-a[1])*e/k-8,16,16,2])}}});
cmAddPath({id:'cdrramp',n:'Way up between two terraces (its foot, its head)',cat:'path',w:190,wr:[90,320],sharp:1,pri:-118,def:{o:{n:4}},opts:[['n','From',[[0,'The lake’s bottom'],[1,'The lake’s bed'],[2,'The shore'],[3,'The low terrace'],[4,'The high terrace']]]],f(g,P,o){if(!cdrFlat())return;cmLine(g,P,o.w||190,'#6b6064','butt')}});
cmAddPath({id:'cdrflow',n:'Stream of lava down the terraces',cat:'path',w:68,wr:[30,160],sharp:1,pri:-117,def:{o:{}},opts:[],f(g,P,o){if(!cdrFlat())return;cmLine(g,P,(o.w||68)+10,'#2a1c1c','round');cmLine(g,P,o.w||68,'#e8641e','round');cmLine(g,P,(o.w||68)*.4,'#ffc04a','round')}});
cmAddPath({id:'cdrgap',n:'Gap in the ground',cat:'shape',closed:1,sharp:1,pri:-116,def:{o:{}},opts:[],f(g,P){if(!cdrFlat())return;cmFillPoly(g,P,'#120b0d')}});
cmAddPath({id:'cdrbridge',n:'Bridge over a stream or a gap (natural rock, or ropes)',cat:'path',w:110,wr:[60,260],sharp:1,pri:-115,def:{o:{t:'rock'}},opts:[['t','Kind',[['rock','Natural rock'],['rope','Ropes and planks']]]],f(g,P,o){if(!cdrFlat())return;cmLine(g,P,o.w||110,po(o,'t','rock')=='rope'?'#8a6238':'#6f6468','butt')}});
{const c0=cmColl;cmColl=function(d){const o=CDRCD;CDRCD=d;try{return c0.apply(this,arguments)}finally{CDRCD=o}}}
