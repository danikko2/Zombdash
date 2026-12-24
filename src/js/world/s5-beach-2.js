//# world/s5-beach-2.js — Landfall, second part: what moves on the water. The surf that runs up the sand and back, swell, light on the lagoon's floor, breakers on the reef, fish; the stream, the pool under the waterfall, the flooded gardens; wading (people stand in it to their knees and walk slower), footprints in the sand (Dec 23, 2026)
//# The water lies at the ground's own height (its colours are part of the ground's picture: lflGround), so nothing here has to follow the camera; what moves is drawn over it every frame, under the people (lowDraw).
// ================= what is solid in the sea =================
// Out to sh px from the shore one can wade; beyond that it is deep: solid, shots pass. Worked out row by row from the same field the colours come from
const LFLWS={row:16};
let LFLCD=null;{const c0=cmColl;cmColl=function(d){const k=LFLCD;LFLCD=d;try{return c0(d)}finally{LFLCD=k}}}
function lflSeaBoxes(S,out){const R=LFLWS.row,q=S.q,n=R/q,open=new Map();for(let y=0;y<S.h*q;y+=R){const j=Math.min(S.h-1,(y/q|0)+(n>>1)),o=j*S.w,now=new Map();let a=-1;for(let i=0;i<=S.w;i++){const wet=i<S.w&&S.D[o+i]>S.sh;if(wet&&a<0)a=i;else if(!wet&&a>=0){const x0=Math.round(a*q/8)*8,x1=Math.round(i*q/8)*8,k=x0+','+x1;a=-1;if(x1<=x0)continue;if(open.has(k)){const b=open.get(k);b[3]+=R;now.set(k,b)}else{const b=[x0,y,x1-x0,R,2];out.push(b);now.set(k,b)}}}open.clear();for(const[k,b]of now)open.set(k,b)}}
cmAddPath({id:'lflsea',n:'Lagoon (surf, shallows one can wade, a reef, the deep)',cat:'shape',closed:1,fl:2,pri:-121,def:{o:{sh:128,rf:430}},opts:[['sh','How far out one can wade',[0,400]],['rf','How far out the reef lies',[200,900]]],f(g,P,o){if(lflDone())return;cmFillPoly(g,P,'#3da3a6')},
 coll(P,o,out){const S=LFLCD&&(LFLCD.paths||[]).find(p=>p.p=='lflsea')===o?lflSea(LFLCD):null;if(S)lflSeaBoxes(S,out);else cmPolyBoxes(P,16,2,out)}});
cmAddPath({id:'lflcay',n:'Sandbank or islet in the lagoon',cat:'shape',closed:1,pri:-120,def:{o:{}},opts:[],f(g,P){if(lflDone())return;cmFillPoly(g,P,LFLFLAT.sand)}});
LFLXG.push((put,d)=>{for(const o of d.paths||[])if(o.p=='lflcay')put(cmPathSm(o),1,0,10,'sand',.4)});

// ================= the shore as a line =================
// its points every 16 px from west to east (an islet's all round), n: the way out to sea
const LFLSF={st:16,T:7.2,gap:3.6,far:300,up:30,rip:192,rf:12};
function lflShoreMake(d){const S=lflSea(d);if(!S)return null;const line=(P,ring)=>{const Q=[];cmAlong(ring?P.concat([P[0]]):P,LFLSF.st,(x,y)=>Q.push([x,y]));const n=Q.length,at=i=>ring?Q[(i+n)%n]:Q[Math.max(0,Math.min(n-1,i))],N=Q.map((p,i)=>{const a=at(i-3),b=at(i+3),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;let nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l;const D=lflShore(S,p[0]+nx*24,p[1]+ny*24)-lflShore(S,p[0]-nx*24,p[1]-ny*24);if(D<0){nx=-nx;ny=-ny}return[nx,ny]});
  return{P:Q,N,ring,ph:Q.map((p,i)=>.55*Math.sin(p[0]/410+p[1]/530)+.34*Math.sin(p[0]/163+1.7)+.2*Math.sin(p[0]/71+p[1]/97)),am:Q.map(p=>.72+.42*pvHash(Math.round(p[0]/90),Math.round(p[1]/90),6501)+.12*Math.sin(p[0]/37))}};
 const L=[];let run=[];for(const p of S.P.concat([S.P[0]])){const on=p[0]>-70&&p[0]<WW+70&&p[1]>-70&&p[1]<WH+10;if(on)run.push(p);else{if(run.length>3)L.push(line(run,0));run=[]}}if(run.length>3)L.push(line(run,0));for(const c of S.isl)L.push(line(c.slice(0,-1),1));
 // the reef: a line as far out as it lies, by the field, not by the normals (they would cross in the bay)
 const R=[];for(let i=0;i<L[0].P.length;i+=1){const p=L[0].P[i],n=L[0].N[i];let x=p[0],y=p[1],k=0;for(;k<140;k++){const D=lflShore(S,x,y);if(D>=S.rf-4)break;x+=n[0]*6;y+=n[1]*6}if(x>-30&&x<WW+30&&y<WH+20&&k<140)R.push([x,y,n[0],n[1]])}
 const out=[];let lx=-1e9,ly=-1e9;for(const r of R)if(Math.hypot(r[0]-lx,r[1]-ly)>22){out.push(r);lx=r[0];ly=r[1]}
 return{S,L,R:out}}
// points of a shore line out at D (+: over the sea, −: up the sand)
const lflOut=(l,i,D)=>[l.P[i][0]+l.N[i][0]*D,l.P[i][1]+l.N[i][1]*D];
// ---- moving light: tiles of a few frames that run into each other. The ripples of the open lagoon; the net of light on the sand under shallow water; lace of foam ----
let LFLRP=null;
function lflRips(){if(LFLRP)return LFLRP;const N=LFLSF.rip,F=LFLSF.rf,T=6.28319,mk=()=>{const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),I=g.createImageData(N,N);return{cv,g,I,U:new Uint32Array(I.data.buffer)}},C=(r,g,b,a)=>(a<<24|b<<16|g<<8|r)>>>0,W1=[[2,9,1,1],[-3,13,1,.9],[4,17,-1,.8],[-5,8,1,.66],[1,22,2,.7],[7,19,-1,.5],[-1,5,1,.8]],
  // the light's net: the borders of drifting cells
  CP=[];for(let i=0;CP.length<84&&i<4000;i++){const x=pvHash(i,1,6511)*N,y=pvHash(i,2,6511)*N;if(CP.every(p=>{let a=Math.abs(p[0]-x),b=Math.abs(p[1]-y);if(a>N/2)a=N-a;if(b>N/2)b=N-b;return a*a+b*b>210}))CP.push([x,y,pvHash(i,3,6511)*T,pvHash(i,4,6511)*T,3+pvHash(i,5,6511)*3.4])}LFLRP={rip:[],net:[]};
 for(let f=0;f<F;f++){const a=mk(),b=mk(),ph=f/F*T,Q=CP.map(p=>[p[0]+Math.cos(ph+p[2])*p[4],p[1]+Math.sin(ph+p[3])*p[4]]);
  for(let y=0;y<N;y++)for(let x=0;x<N;x+=2){let v=0;for(const[m,n,c,k]of W1)v+=Math.sin((x*m+y*n)/N*T+c*ph+m*n)*k;v/=2.7;let c=0;if(v>1.14)c=C(250,250,226,118);else if(v>.86)c=C(206,240,224,54);else if(v<-1.1)c=C(8,60,76,58);if(c)a.U[y*N+x]=a.U[y*N+x+1]=c}
  for(let y=0;y<N;y+=2)for(let x=0;x<N;x+=2){let d1=1e9,d2=1e9;for(const p of Q){let dx=Math.abs(x-((p[0]%N)+N)%N),dy=Math.abs(y-((p[1]%N)+N)%N);if(dx>N/2)dx=N-dx;if(dy>N/2)dy=N-dy;const e=dx*dx+dy*dy*1.5;if(e<d1){d2=d1;d1=e}else if(e<d2)d2=e}const e=Math.sqrt(d2)-Math.sqrt(d1);let c=0;if(e<1.1)c=C(255,255,236,140);else if(e<2.3)c=C(244,255,232,56);if(c)b.U[y*N+x]=b.U[y*N+x+1]=b.U[(y+1)*N+x]=b.U[(y+1)*N+x+1]=c}
  a.g.putImageData(a.I,0,0);b.g.putImageData(b.I,0,0);LFLRP.rip.push(a.cv);LFLRP.net.push(b.cv)}
 {const N2=160,cv=document.createElement('canvas');cv.width=cv.height=N2;const g=cv.getContext('2d'),I=g.createImageData(N2,N2),U=new Uint32Array(I.data.buffer),Q=Array.from({length:60},(_,i)=>[pvHash(i,6,6511)*N2,pvHash(i,7,6511)*N2]);for(let y=0;y<N2;y+=2)for(let x=0;x<N2;x+=2){let d1=1e9,d2=1e9;for(const p of Q){let dx=Math.abs(x-p[0]),dy=Math.abs(y-p[1]);if(dx>N2/2)dx=N2-dx;if(dy>N2/2)dy=N2-dy;const e=dx*dx+dy*dy*1.7;if(e<d1){d2=d1;d1=e}else if(e<d2)d2=e}const e=Math.sqrt(d2)-Math.sqrt(d1),k=pvHash(x,y,6513);if(e<3.4&&k<.82||e<5.4&&k<.4){const c=C(255,255,250,e<2?235:170);U[y*N2+x]=U[y*N2+x+1]=U[(y+1)*N2+x]=U[(y+1)*N2+x+1]=c}}g.putImageData(I,0,0);LFLRP.lace=cv}
 return LFLRP}
const lflPat=(g,c)=>c._pt&&c._pg===g?c._pt:(c._pg=g,c._pt=g.createPattern(c,'repeat'));
// the part of a line in view, as [first, last] point
function lflVis(l,m){let a=-1,b=-1;for(let i=0;i<l.P.length;i++)if(lflOnS(l.P[i],m)){if(a<0)a=i;b=i}return a<0?null:[Math.max(0,a-1),Math.min(l.P.length-1,b+1)]}
// a band of water along a line, from D0 to D1 px out
function lflBand(g,l,a,b,D0,D1){g.beginPath();const f=typeof D0=='function'?D0:()=>D0,h=typeof D1=='function'?D1:()=>D1;for(let i=a;i<=b;i++){const p=lflOut(l,i,f(i));i>a?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}for(let i=b;i>=a;i--){const p=lflOut(l,i,h(i));g.lineTo(p[0],p[1])}g.closePath()}
// how far up the sand the last wave stands at point i: [px, how long ago it came in 0..1, how far it got]
function lflSwash(l,i,t){const u=(t/LFLSF.gap+l.ph[i]*.62)%1,v=u<0?u+1:u,A=LFLSF.up*l.am[i],k=v<.34?Math.sin(v/.34*1.5708):Math.cos((v-.34)/.66*1.5708)**1.25;return[A*k,v,A]}
function lflSeaDraw(G,t){const g=X,R=lflRips(),fr=Math.floor(t*7)%LFLSF.rf,S=G.S,x0=cam.x-4,y0=cam.y-4,x1=cam.x+W+4,y1=cam.y+H+4;
 // is there any sea in view?
 let any=0;for(let j=0;j<=6&&!any;j++)for(let i=0;i<=8;i++)if(lflShore(S,x0+(x1-x0)*i/8,y0+(y1-y0)*j/6)>-60){any=1;break}if(!any)return;
 g.save();try{
  // the open water: ripples, two sheets of them that slide over each other
  g.save();g.beginPath();pkmTrace(g,S.P);if(S.isl.length){for(const c of S.isl)pkmTrace(g,c);g.clip('evenodd')}else g.clip();
  const f2=(fr+5)%LFLSF.rf,dx=Math.floor(t*5),dy=Math.floor(t*2);g.translate(dx,dy);g.fillStyle=lflPat(g,R.rip[fr]);g.globalAlpha=.8;g.fillRect(x0-dx,y0-dy,x1-x0,y1-y0);g.translate(-dx*2-61,-dy+37);g.globalAlpha=.42;g.fillStyle=lflPat(g,R.rip[f2]);g.fillRect(x0+dx+61,y0-37,x1-x0,y1-y0);g.restore();
  for(const l of G.L){const v=lflVis(l,340);if(!v)continue;const[a,b]=v,cl_=l.ring;
   // light on the lagoon's floor
   g.fillStyle=lflPat(g,R.net[fr]);for(const[D1,al]of cl_?[[60,.13],[104,.13]]:[[70,.13],[118,.13],[170,.13],[225,.11]]){g.globalAlpha=al;lflBand(g,l,a,b,4,D1);g.fill()}
   // swell: crests that come in from the lagoon, stand up over the shallows and break
   // (a crest belongs to the shore that is nearest to it: where another one lies closer, round a sandbank or behind it, it ends)
   for(let w=0;w<3;w++){const us=i=>{let u=(t/LFLSF.T+w/3+l.ph[i]*.31)%1;return u<0?u+1:u},Ds=u=>LFLSF.far*Math.pow(1-u,1.15)+4,own=[];if(S.isl.length)for(let i=a;i<=b;i++){const D=Ds(us(i)),p=lflOut(l,i,D);own[i]=D<26||lflShore(S,p[0],p[1])>D-9?0:1}const run=f=>{let on=0;g.beginPath();for(let i=a;i<=b;i++){const u=us(i);if(u<.05||u>.975||own[i]){on=0;continue}const p=lflOut(l,i,f(Ds(u),u,i));on?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);on=1}};let A_=0,n=0;for(let i=a;i<=b;i+=4){A_+=us(i);n++}const u=A_/Math.max(1,n),k=Math.sin(Math.min(1,u*1.05)*Math.PI*.5);
     g.globalAlpha=1;g.lineJoin='round';g.lineCap='round';run((D,v)=>D+9+7*v);g.strokeStyle='rgba(8,84,98,'+(.05+.13*k).toFixed(3)+')';g.lineWidth=9;g.stroke();run((D,v)=>D+4);g.strokeStyle='rgba(206,248,232,'+(.05+.17*k).toFixed(3)+')';g.lineWidth=8;g.stroke();run(D=>D);g.lineCap='butt';g.strokeStyle='rgba(250,255,248,'+(.10+.4*k*k).toFixed(3)+')';g.lineWidth=1.6+u;g.setLineDash&&g.setLineDash([64,13,120,21,38,9]);g.lineDashOffset=-w*47;g.stroke();
     // where it breaks: white water, torn
     let on=0;g.beginPath();for(let i=a;i<=b;i++){const v=us(i),D=Ds(v);if(v<.6||v>.975||own[i]){on=0;continue}const p=lflOut(l,i,D-3);on?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);on=1}g.setLineDash&&g.setLineDash([22,5,9,4,31,7,14,6]);g.strokeStyle='rgba(255,255,255,.86)';g.lineWidth=3.4;g.stroke();g.setLineDash&&g.setLineDash([7,9,3,11,12,8]);g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=3;g.translate(0,5);g.stroke();g.translate(0,-5);g.setLineDash&&g.setLineDash([])}
   // foam it leaves over the shallows, drawn out and torn
   {const u=(t/LFLSF.gap)%1;g.save();g.beginPath();lflBand(g,l,a,b,-2,58);g.clip();const ox=Math.sin(t*.4)*8,oy=Math.sin(t*1.745)*7;g.translate(ox,oy);g.globalAlpha=.17+.12*Math.sin(u*6.283+1);g.fillStyle=lflPat(g,R.lace);g.fillRect(x0-ox,y0-oy,x1-x0,y1-y0);g.restore()}
   // the last wave on the sand: the wet it leaves, its thin water, its edge of foam
   g.globalAlpha=1;const Z=[];for(let i=a;i<=b;i++)Z[i]=lflSwash(l,i,t);
   for(const[k,al]of[[1,.13],[.82,.1]]){lflBand(g,l,a,b,i=>-Z[i][2]*k-3,4);g.fillStyle='rgba(96,72,40,'+al+')';g.fill()}
   lflBand(g,l,a,b,i=>-Z[i][0],7);g.fillStyle='rgba(188,232,216,.5)';g.fill();lflBand(g,l,a,b,i=>-Z[i][0]*.6,7);g.fillStyle='rgba(132,214,200,.4)';g.fill();
   for(let i=a;i<b;i++){const p=l.P[i],q=l.P[i+1];if(!lflOnS(p,50)&&!lflOnS(q,50))continue;const A=lflOut(l,i,-Z[i][0]),B=lflOut(l,i+1,-Z[i+1][0]),v=Z[i][1],n=5;for(let k=0;k<n;k++){const u=(k+.5)/n,r=pvHash(i,k,6521),x=A[0]+(B[0]-A[0])*u,y=A[1]+(B[1]-A[1])*u,nx=l.N[i][0],ny=l.N[i][1];if(r<(v<.34?.08:.2+v*.5))continue;g.fillStyle=v<.34||r>.7?'#ffffff':'rgba(255,255,255,'+(.95-v*.75).toFixed(2)+')';g.fillRect(Math.round(x-2),Math.round(y-1),4,v<.34?3:2);if(r>.45){const e=4+r*9;g.fillStyle='rgba(255,255,255,'+(.6-v*.42).toFixed(2)+')';g.fillRect(Math.round(x+nx*e-1),Math.round(y+ny*e),3,1)}if(r>.72){const e=10+r*16;g.fillStyle='rgba(255,255,255,'+(.42-v*.32).toFixed(2)+')';g.fillRect(Math.round(x+nx*e),Math.round(y+ny*e),2,1)}}}
   void cl_}
  // breakers on the reef
  g.globalAlpha=1;for(let i=0;i<G.R.length;i++){const r=G.R[i];if(!lflOnS(r,60))continue;const h=pvHash(i,1,6531),u=(t*(.16+h*.06)+h*7)%1,al=Math.sin(Math.min(1,u*1.25)*Math.PI);if(al<=.04)continue;const mv=30*u,x=r[0]-r[2]*mv,y=r[1]-r[3]*mv,wd=12+26*Math.min(1,u*2.2);
   for(let k=0;k<6;k++){const a=pvHash(i,k+10,6531),b=pvHash(i,k+20,6531),c=pvHash(i,k+30,6531);g.fillStyle='rgba(255,255,255,'+(al*(.34+c*.6)).toFixed(2)+')';const X_=x+(a-.5)*wd*1.7,Y_=y+(b-.5)*9+(a-.5)*wd*(r[2]*-.8);g.fillRect(Math.round(X_),Math.round(Y_),Math.round(4+c*11),c>.6?3:2)}
   g.fillStyle='rgba(6,58,84,'+(al*.3).toFixed(2)+')';g.fillRect(Math.round(x-wd*.5),Math.round(y+7+r[3]*3),Math.round(wd),2)}
  for(const f of LFLSEAF)f(G,g,t)
 }finally{g.restore()}}
const LFLSEAF=[];   // more to draw on the sea: f(G, g, t)
// ---- what swims in the lagoon: small shoals that turn all at once, two turtles on their rounds, a ray's dark wings ----
LFLSEAF.push((G,g,t)=>{const S=G.S;for(let i=0;i<14;i++){const h=k=>pvHash(i,k,6541),cx=h(1)*WW,cy=WH*.8+h(2)*WH*.2,D=lflShore(S,cx,cy);if(D<130||D>380||!lflOnS([cx,cy],160))continue;const a=t*(.12+h(3)*.1)*(h(4)<.5?1:-1)+h(5)*6.28,rx=60+h(6)*60,ry=28+h(7)*26,x=cx+Math.cos(a)*rx,y=cy+Math.sin(a)*ry,dir=h(4)<.5?1:-1,vx=-Math.sin(a)*rx*dir,vy=Math.cos(a)*ry*dir,l=Math.hypot(vx,vy)||1,ux=vx/l,uy=vy/l;for(let k=0;k<11;k++){const p=pvHash(i,k+20,6541)-.5,q=pvHash(i,k+40,6541)-.5,w=Math.sin(t*7+k)*1.2,X_=x+ux*p*44-uy*(q*24+w),Y_=y+uy*p*44+ux*(q*24+w)*.8;g.fillStyle='rgba(14,64,78,.55)';g.fillRect(Math.round(X_),Math.round(Y_),3,2);if(k%4==0){g.fillStyle='rgba(232,248,220,.7)';g.fillRect(Math.round(X_),Math.round(Y_)-1,2,1)}}}
 for(let i=0;i<3;i++){const h=k=>pvHash(i,k,6543),a=t*.05*(i%2?1:-1)+h(1)*6.28,cx=[1760,2900,3440][i],cy=[3700,3420,3060][i],x=cx+Math.cos(a)*190,y=cy+Math.sin(a)*70;if(!lflOnS([x,y],40)||lflShore(S,x,y)<110)continue;const dir=(i%2?1:-1)*(-Math.sin(a))>0?1:-1,fl=Math.sin(t*1.8+i)*3;if(i<2){const R=(c,u,v,w,z)=>{g.fillStyle=c;g.fillRect(Math.round(x+(dir>0?u:-u-w)),Math.round(y+v),w,z)};R('rgba(10,52,66,.34)',-9,8,20,9);R('#4f6b3c',-9,-6-fl,5,4);R('#4f6b3c',4,-8-fl,6,4);R('#4f6b3c',-9,4+fl,5,4);R('#4f6b3c',4,5+fl,6,4);R('#2f3f26',-9,-5,17,11);R('#6d7a3e',-8,-4,15,8);R('#8b9450',-6,-4,9,3);R('#46572e',-3,-4,1,8);R('#46572e',2,-4,1,8);R('#6d8a4c',8,-2,6,4)}
  else{g.fillStyle='rgba(10,44,62,.5)';g.beginPath();g.moveTo(x+dir*20,y);g.lineTo(x-dir*4,y-20+fl*2);g.lineTo(x-dir*13,y);g.lineTo(x-dir*4,y+20-fl*2);g.closePath();g.fill();g.fillRect(Math.round(x-dir*13-(dir>0?20:0)),Math.round(y),20,1)}}});

// ================= streams and pools =================
// (a stream's bed and banks are ground; what flows is drawn here) One can wade through all of it
cmAddPath({id:'lflstream',n:'Stream to wade through',cat:'path',w:58,wr:[24,140],pri:-119,def:{o:{}},opts:[],f(g,P,o){if(lflDone())return;cmLine(g,P,(o.w||58)+18,LFLFLAT.mud);cmLine(g,P,o.w||58,'#5a9c98')}});
cmAddPath({id:'lflpool',n:'Pool to wade through',cat:'shape',closed:1,pri:-118,def:{o:{k:'fresh'}},opts:[['k','Water',[['fresh','Clear'],['taro','Flooded garden'],['tide','Tide pool'],['hot','Hot spring']]]],f(g,P,o){if(lflDone())return;cmFillPoly(g,P,{taro:'#62815c',hot:'#7fc4c0'}[po(o,'k','fresh')]||'#5a9c98')}});
LFLXG.push((put,d)=>{const L=(d.paths||[]).filter(o=>o.p=='lflstream'),K=(d.paths||[]).filter(o=>o.p=='lflpool');for(const o of L)put(cmPathSm(o),0,(o.w||58)/2+11,10,'mud',.9);for(const o of K)put(cmPathSm(o),1,13,10,{tide:'black',hot:'ash'}[po(o,'k','fresh')]||'mud',.9);for(const o of L)put(cmPathSm(o),0,(o.w||58)/2,5,'bed',.45);for(const o of K)put(cmPathSm(o),1,0,5,po(o,'k','fresh')=='taro'?'mud':'bed',.45)});
function lflFreshMake(d){const L=[];for(const o of d.paths||[]){if(o.p=='lflstream'){const P=cmPathSm(o),Q=[];cmAlong(P,14,(x,y,a)=>Q.push([x,y,a]));L.push({k:'s',P,Q,w:(o.w||58)/2,len:cmPolyLen(P),bb:cmPolyBB(P)})}else if(o.p=='lflpool'){const P=cmPathSm(o);L.push({k:po(o,'k','fresh'),P,bb:cmPolyBB(P),w:0})}}return L}
// how deep someone at (x, y) stands in it: 0 dry … 1 to the knees (feet: where the feet are)
function lflWet(x,y){const V=lflIs()?HS.PV:null;if(!V||!V.LFW)return 0;const G=V.LFW;let k=0;if(G.sea){const D=lflShore(G.sea.S,x,y);if(D>4)k=Math.min(1,(D-4)/70)}if(k<1){const q=G.cell.get((x>>6)*4096+(y>>6));if(q)for(const f of q){let e=0;if(f.k=='s'){const D=cmPolyDist(f.P,x,y);e=(f.w-D)/16}else if(cmPolyIn(f.P,x,y))e=Math.min(1,(cmPolyDist(f.P.concat([f.P[0]]),x,y))/16)*(f.k=='taro'?.55:f.k=='tide'?.6:.9);if(e>k)k=Math.min(.85,e)}}if(k>0&&G.dry.length)for(const a of G.dry)if(x>a.x-2&&x<a.x+a.w+2&&y>a.y-4&&y<a.y+a.h+4)return 0;return k}
// the depth of a pool, painted once for its size: the basin under the falls, a hot spring
const lflBasinTx=(w,h)=>lflTx('basin|'+w+'|'+h,w,h,(q,W_,H_)=>{for(let y=0;y<H_;y+=3)for(let x=0;x<W_;x+=3){const u=(x/W_-.5)*2,v=(y/H_-.5)*2,r=Math.hypot(u,v)+(pvHash(x>>3,y>>3,6571)-.5)*.10+(pvHash(x,y,6572)-.5)*.05,k=Math.max(0,1-r);if(k<=0)continue;const s=Math.min(1,k*1.5);spR(q,'rgba('+Math.round(26-s*10)+','+Math.round(104-s*42)+','+Math.round(112-s*28)+','+(.14+.62*s).toFixed(2)+')',x,y,3,3)}for(let i=0;i<26;i++){const a=pvHash(i,1,6573)*6.28,r=.55+pvHash(i,2,6573)*.4,x=W_/2+Math.cos(a)*W_/2*r,y=H_/2+Math.sin(a)*H_/2*r,e=5+pvHash(i,3,6573)*8;spR(q,'rgba(20,54,56,.35)',x-1,y+2,e+2,e*.6);spR(q,['#5f7f74','#728f80','#4d6c64'][i%3],x,y,e,e*.55);spR(q,'rgba(214,240,220,.4)',x+1,y,e*.6,1)}});
const lflHotTx=(w,h)=>lflTx('hot|'+w+'|'+h,w,h,(q,W_,H_)=>{const C=[[0,'#1f8fa8'],[.34,'#38b4bd'],[.58,'#7fd8cf'],[.74,'#c8eeda'],[.84,'#f0dc9a'],[.92,'#e0a04a'],[1.02,'#b8692e'],[1.16,'#8a5a3a']];for(let y=0;y<H_;y+=2)for(let x=0;x<W_;x+=2){const u=(x/W_-.5)*2,v=(y/H_-.5)*2,r=Math.hypot(u,v)+(pvHash(x>>3,y>>3,6574)-.5)*.09+(pvHash(x>>1,y>>1,6575)-.5)*.05;let i=1;while(i<C.length-1&&C[i][0]<r)i++;const a=C[i-1],b=C[i],k=Math.max(0,Math.min(1,(r-a[0])/(b[0]-a[0])));spR(q,lflMix(a[1],b[1],k),x,y,2,2)}});
function lflFreshDraw(G,t){const g=X;for(const f of G.fresh){const b=f.bb,m=f.w+30;if(b.x1<cam.x-m||b.x0>cam.x+W+m||b.y1<cam.y-m||b.y0>cam.y+H+m)continue;g.save();try{
  if(f.k=='s'){
   // threads of current that run with it, a light line along each bank, white water where it narrows
   const n=f.Q.length,v=46;for(let i=0;i<n*1.5;i++){const h=pvHash(i,1,6551),s=(h*f.len+t*v*(.7+pvHash(i,2,6551)*.7))%f.len,j=Math.min(n-1,Math.floor(s/14)),q=f.Q[j];if(!lflOnS(q,20))continue;const o=(pvHash(i,3,6551)-.5)*2*(f.w-7)+Math.sin(s*.05+i)*3,c=Math.cos(q[2]),e=Math.sin(q[2]),x=q[0]-e*o+c*(s-j*14),y=q[1]+c*o+e*(s-j*14),l=5+pvHash(i,4,6551)*12,al=.2+pvHash(i,5,6551)*.42;g.strokeStyle='rgba(226,250,240,'+al.toFixed(2)+')';g.lineWidth=i%5==0?2:1.2;g.beginPath();g.moveTo(x,y);g.lineTo(x+c*l,y+e*l);g.stroke()}
   for(const s of[-1,1]){let on=0;g.beginPath();for(let j=0;j<n;j++){const q=f.Q[j];if(!lflOnS(q,60)){on=0;continue}const o=s*(f.w-2+Math.sin(j*.9+t*1.3)*1.4),x=q[0]-Math.sin(q[2])*o,y=q[1]+Math.cos(q[2])*o;on?g.lineTo(x,y):g.moveTo(x,y);on=1}g.strokeStyle='rgba(230,248,236,.4)';g.lineWidth=1.4;g.setLineDash&&g.setLineDash([16,7,30,11]);g.stroke();g.setLineDash&&g.setLineDash([])}}
  else{const c=[(b.x0+b.x1)/2,(b.y0+b.y1)/2];g.beginPath();pkmTrace(g,f.P);g.clip();if(f.k=='taro'){g.fillStyle='rgba(120,160,150,.42)';g.fillRect(b.x0,b.y0,b.x1-b.x0,b.y1-b.y0);
    // the sky in still water: soft gold patches
    for(let i=0;i<9;i++){const x=b.x0+pvHash(i,Math.round(b.x0),6553)*(b.x1-b.x0),y=b.y0+pvHash(i,Math.round(b.y0),6554)*(b.y1-b.y0),w=22+pvHash(i,3,6555)*46;g.fillStyle='rgba(250,220,164,'+(.10+.06*Math.sin(t*.7+i))+')';g.fillRect(Math.round(x-w/2),Math.round(y),Math.round(w),3);g.fillRect(Math.round(x-w*.3),Math.round(y)+4,Math.round(w*.5),1)}
    for(let i=0;i<4;i++){const u=(t*.23+i*.27)%1,x=b.x0+pvHash(i,Math.floor(t*.23+i*.27),6556)*(b.x1-b.x0),y=b.y0+pvHash(i,Math.floor(t*.23+i*.27)+9,6557)*(b.y1-b.y0);g.strokeStyle='rgba(236,250,240,'+(.4*(1-u)).toFixed(2)+')';g.lineWidth=1;g.beginPath();g.ellipse(x,y,2+u*13,1+u*7,0,0,7);g.stroke()}}
   else if(f.k=='hot'){// a hot spring: clear blue in its throat, paler outwards, a rim of ochre where the minerals settle; bubbles
    const T=lflHotTx(Math.round((b.x1-b.x0)/8)*8,Math.round((b.y1-b.y0)/8)*8);g.drawImage(T,b.x0,b.y0,b.x1-b.x0,b.y1-b.y0);for(let i=0;i<9;i++){const k=t*.5+i*.31,n=Math.floor(k),u=k-n,x=c[0]+(pvHash(i,n,6561)-.5)*(b.x1-b.x0)*.62,y=c[1]+(pvHash(i,n,6562)-.5)*(b.y1-b.y0)*.56;if(u<.5){g.fillStyle='rgba(236,255,250,.85)';g.fillRect(Math.round(x),Math.round(y-u*5),2+(i%2),2)}else{g.strokeStyle='rgba(236,255,250,'+(1.4*(1-u)).toFixed(2)+')';g.lineWidth=1.2;g.beginPath();g.ellipse(x,y-2,3+(u-.5)*22,2+(u-.5)*12,0,0,7);g.stroke()}}}
   else{const R=lflRips(),fr=Math.floor(t*7)%LFLSF.rf,W_=b.x1-b.x0,H_=b.y1-b.y0;if(f.k=='fresh')g.drawImage(lflBasinTx(Math.round(W_/8)*8,Math.round(H_/8)*8),b.x0,b.y0,W_,H_);g.fillStyle=lflPat(g,R.net[fr]);g.globalAlpha=f.k=='fresh'?.2:.42;g.fillRect(b.x0,b.y0,W_,H_);g.globalAlpha=1;
    if(f.k=='fresh'){// white where the falls come down, rings that run away from there, leaves that turn on it
     for(let i=0;i<30;i++){const k=t*(.7+pvHash(i,1,6563)*.5)+pvHash(i,2,6563)*7,u=k-Math.floor(k),n=Math.floor(k),a=pvHash(i,n,6564)*Math.PI,r=u*(26+pvHash(i,3,6563)*44);g.globalAlpha=(1-u)*.8;g.fillStyle=i%3?'#f2fffb':'#cdeee8';const e=2+(1-u)*4;g.fillRect(Math.round(c[0]+Math.cos(a)*r*1.5+(pvHash(i,4,6563)-.5)*W_*.3),Math.round(b.y0+16+Math.sin(a)*r*.7),Math.round(e*1.6),Math.round(e))}g.globalAlpha=1;for(let i=0;i<5;i++){const u=(t*.3+i/5)%1;g.strokeStyle='rgba(236,252,246,'+(.5*(1-u)).toFixed(2)+')';g.lineWidth=1.6;g.beginPath();g.ellipse(c[0],b.y0+18,20+u*110,8+u*52,0,0,7);g.stroke()}
     for(let i=0;i<9;i++){const a=t*.05*(i%2?1:-1)+i*.7,r=.34+pvHash(i,5,6563)*.42,x=Math.round(c[0]+Math.cos(a)*W_*.5*r),y=Math.round(c[1]+H_*.06+Math.sin(a)*H_*.46*r),k=['#6f9a3c','#a8a040','#4f7a34'][i%3];g.fillStyle='rgba(10,40,44,.4)';g.fillRect(x-2,y+2,8,3);g.fillStyle=k;g.fillRect(x-3,y-1,8,4);g.fillStyle='rgba(240,250,190,.5)';g.fillRect(x-2,y-1,5,1)}}}
   g.beginPath();pkmTrace(g,f.P);g.strokeStyle='rgba(232,250,240,.34)';g.lineWidth=2.4;g.stroke()}
 }finally{g.restore()}}}

// ================= wading =================
// People, zombies and bodies in the water: sunk to the knees at the most, their feet cut off at its line, rings running away from their legs. Slower too (LFLC, Game Balance)
const LFLC={wadeP:.78,wadeZ:.74};   // players' and zombies' speed in the water at its deepest (1: as on land)
const LFLWD={sink:9,feet:15};
function lflWadeDraw(x,y,big,fn){const k=lflWet(x,y+LFLWD.feet);if(k<=.06)return fn();const s=LFLWD.sink*k*(big>18?1.35:1),L=y+LFLWD.feet+2-(1-k)*2;X.save();try{X.beginPath();X.rect(x-240,y-420,480,L-(y-420));X.clip();X.translate(0,s);fn()}finally{X.restore()}
 // the line where the legs go in
 const t=lflT(),r=big>18?big*.72:9;X.save();for(let i=0;i<2;i++){const u=(t*.9+i*.5+x*.013)%1;X.strokeStyle='rgba(244,255,250,'+(.55*(1-u)*k).toFixed(2)+')';X.lineWidth=1.3;X.beginPath();X.ellipse(x,L-1,r+u*r*1.5,(r+u*r*1.5)*.42,0,0,7);X.stroke()}X.fillStyle='rgba(232,252,244,.6)';X.fillRect(Math.round(x-r),Math.round(L-1),Math.round(r*2),1);X.restore()}
{const z0=zDr;zDr=function(z){if(!lflIs()||z._rd||z.alt>4)return z0(z);const T=ZT[z.t];return lflWadeDraw(z.x,z.y,T&&T.r||12,()=>z0(z))}}
if(typeof drawP=='function'){const d0=drawP;drawP=function(){return P&&lflIs()?lflWadeDraw(P.x,P.y,12,()=>d0()):d0()}}
if(typeof drawDown=='function'){const d1=drawDown;drawDown=function(){return P&&lflIs()?lflWadeDraw(P.x,P.y,12,()=>d1()):d1()}}

// ================= footprints =================
// the last prints of everybody's feet in the sand: they fade in a few seconds, the next wave takes them at once
const LFLFP={L:[],i:0,n:260,age:9,m:new WeakMap()};
function lflPrints(dt){const F=LFLFP,t=lflT(),one=(e,r)=>{let q=F.m.get(e);if(!q)F.m.set(e,q={x:e.x,y:e.y,s:1});const d=Math.hypot(e.x-q.x,e.y-q.y);if(d<13)return;if(d<60){const m=lflMat(e.x,e.y+LFLWD.feet);if(/^(sand|wet|green|blacksand|wetblack|ash)$/.test(m)){const a=Math.atan2(e.y-q.y,e.x-q.x);q.s=-q.s;F.L[F.i=(F.i+1)%F.n]={x:e.x-Math.sin(a)*4*q.s,y:e.y+LFLWD.feet+Math.cos(a)*3*q.s,a,t,b:r>18?1:0,k:/black/.test(m)?1:0}}}q.x=e.x;q.y=e.y};for(const p of PL)if(!p.dead)one(p,12);let n=0;for(const z of zs){if(z.hp>0&&!(z.alt>2)&&z.x>cam.x-60&&z.x<cam.x+W+60&&z.y>cam.y-60&&z.y<cam.y+H+60&&n++<70)one(z,ZT[z.t].r||12)}}
function lflPrintsDraw(t){for(const q of LFLFP.L){if(!q||!lflOnS([q.x,q.y],8))continue;const u=(t-q.t)/LFLFP.age;if(u>=1||u<0)continue;X.fillStyle=q.k?'rgba(16,13,14,'+(.42*(1-u)).toFixed(2)+')':'rgba(112,84,46,'+(.44*(1-u)).toFixed(2)+')';const e=q.b?2:1,c=Math.abs(Math.cos(q.a))>.7;X.fillRect(Math.round(q.x-(c?2:1)*e),Math.round(q.y-(c?1:1.5)*e),(c?5:3)*e,(c?2:4)*e)}}

// ================= every frame, under the people =================
const LFLMKS=[],LFLLOW=[],LFLTK=[];   // what the other parts do when the map is made: f(V, d); under the people every frame: f(V, t); every step of the game: f(dt)
{const m0=pvMake;pvMake=function(d){const V=m0(d);if(V&&lflOn(d)&&hwCan()){try{const fresh=lflFreshMake(d),cell=new Map();for(const f of fresh){const b=f.bb,m=f.w+8;for(let i=(b.x0-m)>>6;i<=(b.x1+m)>>6;i++)for(let j=(b.y0-m)>>6;j<=(b.y1+m)>>6;j++){const k=i*4096+j;if(!cell.has(k))cell.set(k,[]);cell.get(k).push(f)}}V.LFW={sea:lflShoreMake(d),fresh,cell,dry:(d.areas||[]).filter(a=>a.a=='lfldeck')}}catch(e){lflSay('water',e)}LFLFP.L=[];for(const f of LFLMKS)try{f(V,d)}catch(e){lflSay('make',e)}}return V}}
{const l0=lowDraw;lowDraw=function(){l0();const V=lflIs()?HS.PV:null;if(!V||!V.LFW||!X||!X.drawImage||!hwCan()||!pkmReal())return;const t=lflT();try{if(V.LFW.sea)lflSeaDraw(V.LFW.sea,t);lflFreshDraw(V.LFW,t);lflPrintsDraw(t)}catch(e){lflSay('water',e)}for(const f of LFLLOW)try{f(V,t)}catch(e){lflSay('low',e)}}}
// every step of the game: slower in the water; prints
function lflTick(dt){if(!lflIs()||!HS.PV.LFW)return;for(const p of PL){if(p.dead)continue;const k=lflWet(p.x,p.y+LFLWD.feet);p.slk=1-(1-LFLC.wadeP)*k}for(const z of zs){if(!(z.hp>0)||z.alt>4){z._lx=null;continue}if(z._lx!=null){const dx=z.x-z._lx,dy=z.y-z._ly,m=Math.hypot(dx,dy);if(m>0&&m<14){const k=lflWet(z.x,z.y+LFLWD.feet);if(k>.06){const f=(1-LFLC.wadeZ)*k;z.x-=dx*f;z.y-=dy*f}}}z._lx=z.x;z._ly=z.y}lflPrints(dt);for(const f of LFLTK)f(dt)}
{const t0=svTick;svTick=function(dt){t0(dt);if(lflIs())try{lflTick(dt)}catch(e){lflSay('tick',e)}}}
