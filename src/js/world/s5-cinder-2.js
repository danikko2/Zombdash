//# world/s5-cinder-2.js — Cinder Crown (map 26), second part: the crater on the screen: what world/levels.js asks a map for (heights, planes, steps, solid edges), the walls of basalt columns between the terraces, the broken columns at their feet, the crest round the crown (Dec 25, 2026)
const CDRHV=[[-.5,-.8660254],[.5,-.8660254],[1,0],[.5,.8660254],[-.5,.8660254],[-1,0]],CDRHN=[[0,-1],[.8660254,-.5],[.8660254,.5],[0,1],[-.8660254,.5],[-.8660254,-.5]];
const cdrHexTo=(g,x,y,a)=>{g.moveTo(x-a*.5,y-a*.8660254);g.lineTo(x+a*.5,y-a*.8660254);g.lineTo(x+a,y);g.lineTo(x+a*.5,y+a*.8660254);g.lineTo(x-a*.5,y+a*.8660254);g.lineTo(x-a,y);g.closePath()};
const cdrP=(G,o)=>G.at(o%G.nx,(o/G.nx)|0);
// what is not part of a level's own floor: everything lower, a way up that ends on it, gaps; outside the rim only the crown is cut
const cdrOff=(G,o,l)=>{const k=G.k[o],v=G.lv[o];if(k==CDRK.gap||k==CDRK.rope||k==CDRK.sunk)return 1;if(v<0)return l==CDRTOP;if(v<l)return 1;return k==CDRK.ramp&&G.ramps[G.st[o]>>6].b==l};
LVLMAP[CDRID]=d=>{if(!(d.paths||[]).some(p=>p.p=='cdrring'))return null;const Q=cdrGeoOf(d),G=Q.G,K={G,cells:Q.cells,d,C:{x:G.C[0],y:G.C[1]}};cdrSides(K);
 const bb=l=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let o=0;o<G.n;o++)if(G.lv[o]===l){const p=cdrP(G,o);x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}return[x0-44,y0-44,x1+44,y1+44]};
 const planes=CDRZ.map((z,l)=>({z,l,bb:bb(l),main:l==CDRTOP?1:0,hole:l?g=>{for(let o=0;o<G.n;o++)if(cdrOff(G,o,l)){const p=cdrP(G,o);cdrHexTo(g,p[0],p[1],G.a+.35)}}:null})),parts=[];
 for(const r of G.ramps){r.P=null;const S=new Map();for(let o=0;o<G.n;o++)if(G.k[o]==CDRK.ramp&&G.st[o]>>6===r.id){const e=G.st[o]&63;if(!S.has(e))S.set(e,[]);S.get(e).push(o)}
  for(const[e,O]of S){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const o of O){const p=cdrP(G,o);x0=Math.min(x0,p[0]-15);y0=Math.min(y0,p[1]-13.5);x1=Math.max(x1,p[0]+15);y1=Math.max(y1,p[1]+13.5)}const F=(K.RS.get(r.id*64+e)||[]);
   (r.P||(r.P=[])).push({z:r.z0+(r.z1-r.z0)*(e+.5)/r.n,mx:(x0+x1)/2,my:(y0+y1)/2,bb:[x0,y0,x1,y1],path:g=>{for(const o of O){const p=cdrP(G,o);cdrHexTo(g,p[0],p[1],G.a+.3)}},F})}
  if(r.P)r.bb=[Math.min(...r.P.map(p=>p.bb[0])),Math.min(...r.P.map(p=>p.bb[1])),Math.max(...r.P.map(p=>p.bb[2])),Math.max(...r.P.map(p=>p.bb[3]))]}
 return{z:(x,y)=>cdrZAt(G,Q.cells,x,y),planes,parts,edges:Q.boxes,mark:'cde',K,top:0,bot:CDRZ[0],low:()=>cdrLow(),walls:(g,i)=>i<=CDRTOP?cdrWalls(g,K,i,cdrLow()):cdrCrestDraw(g,K),under:g=>{for(const f of CDRUND)try{f(g,K)}catch(e){cdrSay('under',e)}},over:(g,i)=>{for(const f of CDROVR)try{f(g,K,i)}catch(e){cdrSay('over',e)}},cut:k=>{cdrTops(K,k);for(const r of G.ramps)for(const p of r.P||[])p.pic=lvlBit(p.bb,k,p.path)},minis:(q,sx,sy)=>{for(const f of CDRMINI)f(q,sx,sy,K)}}};
const CDRUND=[],CDROVR=[],CDRMINI=[];   // what other parts draw: under all levels (the world outside, the lake); on a level's floor (g, K, level); on the little map
// nothing below this height shows: the lake (s5-cinder-3.js)
const cdrLow=()=>typeof CDRL!='undefined'?CDRL.low:-1e9;
// ================= the sides of the columns =================
// every side of a column whose neighbour is lower, once and for all. F[l]: the walls of level l; BR[l]: broken columns before that wall; CR: the crest; RS: the sides of a way up, a step each
function cdrSides(K){const G=K.G,a=G.a;K.F=CDRZ.map(()=>[]);K.BR=CDRZ.map(()=>[]);K.CR=[];K.sp=[];K.RS=new Map();
 const zt=o=>{const k=G.k[o];return k==CDRK.gap||k==CDRK.sunk?G.z[o]:G.lv[o]<0?-300:k==CDRK.floor||k==CDRK.flow||k==CDRK.arch||k==CDRK.rope?CDRZ[G.lv[o]]:G.z[o]};
 const face=(o,s,p,z1,z0)=>{const A=CDRHV[s],B=CDRHV[(s+1)%6];return{o,s,x0:p[0]+A[0]*a,y0:p[1]+A[1]*a,x1:p[0]+B[0]*a,y1:p[1]+B[1]*a,z1,z0,t:Math.floor(cdrH(o,3,511)*3),r:cdrH(o,s,512)}};
 for(let o=0;o<G.n;o++){const v=G.lv[o],k=G.k[o];if(v<0||k==CDRK.gap||k==CDRK.rope||k==CDRK.sunk)continue;const p=cdrP(G,o);
  if(k==CDRK.ramp){for(let s=0;s<6;s++){const m=G.nb(o,s);if(m<0)continue;const z=zt(m);if(z<G.z[o]-1){const id=G.st[o];if(!K.RS.has(id))K.RS.set(id,[]);K.RS.get(id).push(face(o,s,p,G.z[o],z))}}continue}
  if(k==CDRK.broken||k==CDRK.crest){const e={o,x:p[0],y:p[1],z:G.z[o],F:[]};for(let s=0;s<6;s++){const m=G.nb(o,s);if(m<0)continue;const z=zt(m);if(z<e.z-1)e.F.push(face(o,s,p,e.z,k==CDRK.crest?Math.max(0,z):z));if(k==CDRK.crest&&z<-2)K.F[CDRTOP].push(face(o,s,p,0,z))}K.sp.push(e);if(k==CDRK.crest)K.CR.push(e);else K.BR[v+1].push(e);continue}
  for(let s=0;s<6;s++){const m=G.nb(o,s);if(m<0)continue;const z=zt(m);if(z<CDRZ[v]-2){const f=face(o,s,p,CDRZ[v],z);if(k==CDRK.flow)f.fall=1;K.F[v].push(f)}}}
 for(const L of K.BR)L.sort((p,q)=>p.y-q.y)}
// the tops of the broken columns and of the crest, all in one picture
function cdrTops(K,k){const SP=K.sp,cw=34,ch=30,nc=32,at=K.atlas=lvlCv(nc*cw*k,Math.max(1,Math.ceil(SP.length/nc))*ch*k),q=at.getContext('2d'),B=BG;q.imageSmoothingEnabled=k<1;SP.forEach((e,i)=>{e.u=(i%nc)*cw*k;e.v=((i/nc)|0)*ch*k;q.save();q.setTransform(k,0,0,k,e.u-(Math.round(e.x)-17)*k,e.v-(Math.round(e.y)-15)*k);q.beginPath();cdrHexTo(q,e.x,e.y,K.G.a+.3);q.clip();q.drawImage(B,Math.round(e.x)-17,Math.round(e.y)-15,cw,ch,Math.round(e.x)-17,Math.round(e.y)-15,cw,ch);q.restore()});K.aw=cw*k;K.ah=ch*k}
// (the sides have been worked out anew: the tops keep their places in the picture)
function cdrTopsAgain(K){const k=K.aw/34;K.sp.forEach((e,i)=>{e.u=(i%32)*34*k;e.v=((i/32)|0)*30*k})}
// rock, by which way a side looks (N, NE, SE, S, SW, NW), in three tones
const CDRRC=[['#2c2833','#312c38','#27232d'],['#332d39','#393340','#2d2833'],['#38313c','#3f3743','#322b36'],['#4b4351','#534a59','#433b48'],['#5a515f','#635968','#50485a'],['#4d4555','#554c5d','#443d4c']];
// the sides F, down to zl at the lowest: fills by side and tone, then shade, the glow of the lake at their foot (gl 0..1), joints, cracks, a lit edge
function cdrFaces(g,F,zl,gl){if(!F.length)return;const c=LVLV.c,X0=cam.x-30,X1=cam.x+W+30,Y0=cam.y-30,Y1=cam.y+H+30,B=[],Q=[];
 for(const f of F){const mx=(f.x0+f.x1)/2,my=(f.y0+f.y1)/2,N=CDRHN[f.s];if((c.x-mx)*N[0]+(c.y-my)*N[1]<=0)continue;const z0=f.z0<zl?zl:f.z0;if(f.z1<=z0+.5)continue;const s1=lvlS(f.z1),s0=lvlS(z0),ax=c.x+(f.x0-c.x)*s1,ay=c.y+(f.y0-c.y)*s1,bx=c.x+(f.x1-c.x)*s1,by=c.y+(f.y1-c.y)*s1,ex=c.x+(f.x1-c.x)*s0,ey=c.y+(f.y1-c.y)*s0,dx=c.x+(f.x0-c.x)*s0,dy=c.y+(f.y0-c.y)*s0;
  if(Math.max(ax,bx,dx,ex)<X0||Math.min(ax,bx,dx,ex)>X1||Math.max(ay,by,dy,ey)<Y0||Math.min(ay,by,dy,ey)>Y1)continue;const i=f.s*3+f.t,q=[ax,ay,bx,by,ex,ey,dx,dy,f];(B[i]||(B[i]=[])).push(q);Q.push(q)}
 if(!Q.length)return;const quad=(q,k)=>{g.moveTo(q[0]+(q[6]-q[0])*k,q[1]+(q[7]-q[1])*k-.6);g.lineTo(q[2]+(q[4]-q[2])*k,q[3]+(q[5]-q[3])*k-.6);g.lineTo(q[4],q[5]+.8);g.lineTo(q[6],q[7]+.8);g.closePath()};
 for(let i=0;i<18;i++){if(!B[i])continue;g.fillStyle=CDRRC[i/3|0][i%3];g.beginPath();for(const q of B[i])quad(q,0);g.fill()}
 g.fillStyle='rgba(16,8,18,.28)';g.beginPath();for(const q of Q)quad(q,.52);g.fill();
 {const bz=HS&&HS.CDR&&HS.CDR.bz;if(bz>-1e8){let n=0;g.beginPath();for(const q of Q)if(q[8].z1<=bz+16){quad(q,0);n++}if(n){g.fillStyle='rgba(16,8,12,.46)';g.fill()}}}
 if(gl>0)for(const[k,al]of[[.42,.15],[.72,.24]]){g.fillStyle='rgba(255,104,34,'+(al*gl).toFixed(3)+')';g.beginPath();for(const q of Q)quad(q,k);g.fill()}
 g.lineWidth=1;g.strokeStyle='rgba(14,9,16,.62)';g.beginPath();for(const q of Q){g.moveTo(q[2],q[3]);g.lineTo(q[4],q[5]);const f=q[8],h=Math.abs(q[7]-q[1])+Math.abs(q[6]-q[0]);if(h>14&&f.r<.7){const k=.2+f.r*.9;g.moveTo(q[0]+(q[6]-q[0])*k,q[1]+(q[7]-q[1])*k);g.lineTo(q[2]+(q[4]-q[2])*k,q[3]+(q[5]-q[3])*k)}}g.stroke();
 g.strokeStyle='rgba(168,154,176,.5)';g.beginPath();for(const q of Q){g.moveTo(q[0],q[1]+.4);g.lineTo(q[2],q[3]+.4)}g.stroke()}
// a column's own top, at its height
function cdrTop(g,K,e){const s=lvlS(e.z),c=LVLV.c,sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=true;g.drawImage(K.atlas,e.u,e.v,K.aw,K.ah,c.x+(Math.round(e.x)-17-c.x)*s,c.y+(Math.round(e.y)-15-c.y)*s,34*s,30*s);g.imageSmoothingEnabled=sm}
const cdrSeen=(x,y,z,m)=>{const p=lvlPr(x,y,z);return p[0]>cam.x-m&&p[0]<cam.x+W+m&&p[1]>cam.y-m&&p[1]<cam.y+H+m};
// Walls, ways up and crest are kept as pictures by stretches (lvlKeep): cells of CDRCH px
const CDRCH=208;
function cdrStretch(L,far,z0,z1){const B=new Map();for(const e of L){const x=e.x!=null?e.x:e.x0,y=e.y!=null?e.y:e.y0,k=Math.floor(x/CDRCH)+','+Math.floor(y/CDRCH);if(!B.has(k))B.set(k,[]);B.get(k).push(e)}return[...B.values()].map(E=>{let a=1e9,b=1e9,c=-1e9,d=-1e9,h=-1e9,l=1e9;for(const e of E){const xs=e.x!=null?[e.x-15,e.x+15]:[e.x0,e.x1],ys=e.y!=null?[e.y-14,e.y+14]:[e.y0,e.y1];a=Math.min(a,xs[0],xs[1]);c=Math.max(c,xs[0],xs[1]);b=Math.min(b,ys[0],ys[1]);d=Math.max(d,ys[0],ys[1]);h=Math.max(h,z1!=null?z1:e.z);l=Math.min(l,z0!=null?z0:e.z)}return{E,bb:[a-1,b-1,c+1,d+1],z1:h,z0:l,mx:(a+c)/2,my:(b+d)/2}})}
// all that stands between the level below l and l (zl: the lake's surface)
function cdrWalls(g,K,l,zl){const gl=typeof cdrFoot=='function'?cdrFoot(l,zl):0,c=LVLV.c,D=q=>(q.mx-c.x)*(q.mx-c.x)+(q.my-c.y)*(q.my-c.y),W_=K.ws||(K.ws=[]),key=Math.round(Math.max(zl,-400)*2)+'|'+gl+'|'+(K.bk||0);
 if(!W_[l])W_[l]={f:cdrStretch(K.F[l].filter(f=>!f.fall),0,l==CDRTOP?-300:Math.min(...K.F[l].map(f=>f.z0),CDRZ[l]-1),CDRZ[l]),b:cdrStretch(K.BR[l],0,CDRZ[Math.max(0,l-1)])};
 for(const q of W_[l].f){const z0=Math.max(zl,q.z0);if(CDRZ[l]<=z0+.5)continue;lvlKeep(g,q,q.bb,z0,CDRZ[l],key,k=>cdrFaces(k,q.E,zl,gl))}
 if(typeof cdrFalls=='function')cdrFalls(g,K,l,zl);
 for(const r of K.G.ramps){if(r.b!==l||!r.P||r.z1<=zl)continue;const far=(r.h[0]-c.x)**2+(r.h[1]-c.y)**2>(r.f[0]-c.x)**2+(r.f[1]-c.y)**2;lvlKeep(g,r,r.bb,Math.max(r.z0,zl),r.z1,key+(far?'f':'n'),k=>{const L=r.P.filter(p=>p.z>zl-1).sort((a,b)=>far?b.z-a.z:a.z-b.z);for(const p of L){cdrFaces(k,p.F,zl,gl*.5);lvlPut(k,p.pic,p.z)}})}
 if(K.atlas)for(const q of W_[l].b){if(q.z1<=zl)continue;lvlKeep(g,q,q.bb,Math.max(zl,q.z0),q.z1,key,k=>{for(const e of q.E){if(e.z<=zl)continue;cdrFaces(k,e.F,zl,gl);cdrTop(k,K,e)}})}}
// the crest, from the far columns to the near ones
function cdrCrestDraw(g,K){if(!K.atlas)return;const c=LVLV.c,L=K.cs||(K.cs=cdrStretch(K.CR,0,0));for(const q of L)q._d=(q.mx-c.x)**2+(q.my-c.y)**2;L.sort((a,b)=>b._d-a._d);for(const q of L)lvlKeep(g,q,q.bb,0,q.z1,'c',k=>{const E=q.E;for(const e of E)e._d=(e.x-c.x)*(e.x-c.x)+(e.y-c.y)*(e.y-c.y);E.sort((a,b)=>b._d-a._d);
 // (columns that lie far enough apart to the side cannot cover each other: they go together)
 for(let i=0;i<E.length;){const B=[E[i]];let j=i+1;for(;j<E.length&&B.length<16;j++){const e=E[j];if(B.some(b=>Math.abs(b.x-e.x)<26&&Math.abs(b.y-e.y)<150))break;B.push(e)}const F=[];for(const e of B)for(const f of e.F)F.push(f);cdrFaces(k,F,-1e9,0);for(const e of B)cdrTop(k,K,e);i=j}})}
