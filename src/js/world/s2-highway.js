//# world/s2-highway.js — Deadway Highway in the 2.5D view: its own models, wall looks, collision bases and lights (Dec 22, 2026)
//# In this order: paths that stand up (guard rails with torn ends, the concrete median and its broken ends, sandbags, razor wire: HWPATH); the median's lights; posts by the
//# road; overhead signs and billboards (hwOver: what is above people's heads, see-through over anyone it hides); the roadblock's gear; vehicles (the army's, the ice cream
//# truck, the school bus, the taxi, the fire engine) and every wreck (hwCar: smashed or burnt out; hwFlipped, hwTrailer, hwCab), with where their lamps are (HWVL); the
//# covered bodies; smoke and steam; Officer Ray's slide over what stands in his way (HWSL). All of it on this map only (hwOn), but for the vehicles that had no model at
//# all (s2Veh: the five maps of Section 2). Its map script: tools/gen/section2-highway.js. Its checks: tests/suites/highway.js.
const HWID='builtin-highway',hwOn=d=>{d=d||(typeof PVMD!='undefined'?PVMD:null);return !!(d&&d.id===HWID)};
// is there a real canvas to draw on (else the flat pictures stay)
function hwCan(){if(typeof document=='undefined'||!document.createElement)return false;const q=document.createElement('canvas').getContext('2d');return !!(q&&q.getImageData)}
const hwH=(x,y,k)=>pvHash(Math.round(x),Math.round(y),k+733);
// a face of four corners in map points (A, B its foot from left to right, C, D its top above B and A) with a picture across it
function hwQuad(K,A,B,C,D,n,col,tex,o){const f={P:[A,B,C,D],n,col};if(tex){f.tex=tex;f.O=D;f.Ua=pvvMul([C[0]-D[0],C[1]-D[1],C[2]-D[2]],1/tex.width);f.Va=pvvMul([A[0]-D[0],A[1]-D[1],A[2]-D[2]],1/tex.height)}K.F.push(o?Object.assign(f,o):f);return K}
// a model made here into the 2.5D queue: ob its outline on the ground when it stands at an angle (what sorts it among the rest, depth-order.js)
function hwQueue(g,M,ob){const n=PVPQ.length;if(!pvpQueue(g,M))return 0;if(ob)PVPQ[n].ob=ob;return 1}

// ================= paths that stand up =================
// A path of this map goes in as models of a few posts' length each, so people, cars and posts sort against the part they stand by.
const HWST='#8a9098',HWSD='#6e737b',HWCN=['#b3aea2','#a39e92','#8b867b','#c6c1b5'];   // steel; concrete: side, foot, dark, top
// the points of a path every st px (a last bit shorter than 40% of that joins the one before)
function hwStep(P,st){const S=[];let L=cmPolyLen(P);const n=Math.max(1,Math.floor(L/st+.6)),e=L/n;cmAlong(P,e,(x,y)=>S.push([x,y]));const q=P[P.length-1];while(S.length>n)S.pop();S.push([q[0],q[1]]);return S}
// the way from a point beside a road to that road (a unit vector), by the nearest edge of the lanes
function hwRoad(x,y){let b=null,bd=1e9;for(const p of PVMD&&PVMD.paths||[]){if(p.p!='highway')continue;const q=cmPolyNear(cmPathSm(p),x,y);if(!q)continue;const d=Math.abs(q.d-(p.w||200)/2);if(d<bd){bd=d;b=q.at}}if(!b)return[0,1];const l=Math.hypot(b[0]-x,b[1]-y)||1;return[(b[0]-x)/l,(b[1]-y)/l]}
// ends of the other paths of a kind near a point
function hwEnds(k,o,x,y,r){for(const p of PVMD&&PVMD.paths||[]){if(p===o||p.p!=k)continue;const P=cmPathSm(p);for(const q of[P[0],P[P.length-1]])if(Math.hypot(q[0]-x,q[1]-y)<r)return p}return null}
const hwEdge=(x,y)=>{const w=PVMD?PVMD.w*PVMD.tile:1e9,h=PVMD?PVMD.h*PVMD.tile:1e9;return x<4||y<4||x>w-4||y>h-4};

// ---- the guard rail: a W-shaped steel beam on posts, its face to the road; round ends where it stops; torn stretches bent down to the ground where a car went through ----
const HWGR={st:32,per:3,lo:14,hi:31};
function hwRailTx(k,back){return whTx('hw|gr'+(back?'b':'')+k,32,17,(q,w,h)=>{const F=back?['#9aa0a8','#868c95','#767c85','#666b74','#7d838c','#8b919a','#7a8089','#6a6f78','#5b6068','#454950']:['#eef1f5','#ccd1d8','#b4bac3','#9299a2','#666c75','#5b6169','#a3a9b2','#c0c6ce','#a1a7b0','#555a63'],R=[1,2,3,1,2,1,1,3,2,1];let y=0;R.forEach((n,i)=>{spR(q,F[i],0,y,w,n);y+=n});
  spR(q,back?'#4c5058':'#767c86',0,1,1,h-2);if(!back){spR(q,'rgba(255,255,255,.5)',1,1,1,h-3);for(const y of[4,12]){spR(q,'#565b64',3,y,2,2);spR(q,'#e4e8ee',3,y,1,1)}}
  if(k==1){spR(q,'rgba(120,72,40,.5)',0,7,5,2);spR(q,'rgba(120,72,40,.35)',2,10,2,5);spR(q,'rgba(120,72,40,.3)',18,13,6,2)}
  if(k==2){spR(q,'rgba(30,28,34,.32)',6,3,17,2);spR(q,'rgba(30,28,34,.26)',10,11,20,2);spR(q,'rgba(250,250,255,.35)',8,5,12,1)}
  if(k==3){spR(q,'rgba(30,28,34,.2)',12,1,9,14);spR(q,'rgba(255,255,255,.28)',11,2,1,12);spR(q,'rgba(120,72,40,.4)',21,8,4,2)}
  if(k==4&&!back){spR(q,'#3a3226',14,6,6,4);spR(q,'#ffb43a',15,7,4,2);spR(q,'#fff0b8',15,7,1,1)}})}
// a post behind the beam (n: to the road): it is drawn before the beam seen from the road, after it seen from the far side
function hwRailPost(K,x,y,n,h=29){const u=[-n[1],n[0]],at=(a,b,z)=>[x+u[0]*a+n[0]*b,y+u[1]*a+n[1]*b,z],F=[],C=[[-2.4,-4.6],[2.4,-4.6],[2.4,-.2],[-2.4,-.2]];
 for(let i=0;i<4;i++){const a=C[i],b=C[(i+1)%4],m=[[0,-1],[1,0],[0,1],[-1,0]][i];F.push({P:[at(...a,0),at(...b,0),at(...b,h),at(...a,h)],n:[u[0]*m[0]+n[0]*m[1],u[1]*m[0]+n[1]*m[1],0],col:i%2?'#6a6f78':'#7a808a'})}
 F.push({P:C.map(c=>at(...c,h)),n:[0,0,1],col:'#a2a8b1'});K.S.push({P:C.map(c=>at(...c,h)),lo:0});return F}
function hwRail(g,o){const P=cmPathSm(o),len=cmPolyLen(P),{lo,hi}=HWGR,pc=[P[0],P[P.length-1]],j=pc.map(q=>hwEnds('guardrail',o,q[0],q[1],5));
 if(len<80&&(j[0]||j[1]))return hwRailTorn(g,j[0]?P[0]:P[P.length-1],j[0]?P[P.length-1]:P[0]);
 const S=hwStep(P,HWGR.st),N=[];for(let i=0;i<S.length;i++){const a=S[Math.max(0,i-1)],b=S[Math.min(S.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,r=hwRoad(S[i][0],S[i][1]);let n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];if(n[0]*r[0]+n[1]*r[1]<0)n=[-n[0],-n[1]];N.push(n)}
 const at=(i,b,h)=>[S[i][0]+N[i][0]*b,S[i][1]+N[i][1]*b,h];
 for(let i0=0;i0<S.length-1;i0+=HWGR.per){const i1=Math.min(S.length-1,i0+HWGR.per),A=S[i0],B=S[i1],K=pvpKit({x:(A[0]+B[0])/2,y:(A[1]+B[1])/2,a:Math.atan2(B[1]-A[1],B[0]-A[0])},0),PF=[],mid=N[(i0+i1)>>1],cp=[(A[0]+B[0])/2,(A[1]+B[1])/2,0];
  for(let i=i0;i<(i1==S.length-1?i1+1:i1);i++)if(!(hwEdge(...S[i])))PF.push(...hwRailPost(K,S[i][0],S[i][1],N[i]));
  // the posts, the beam, the posts again for the views from behind
  K.F.push(...PF.map(f=>({...f,cn:[mid[0],mid[1],0],cp})));K.layer();
  for(let i=i0;i<i1;i++){const n=[(N[i][0]+N[i+1][0])/2,(N[i][1]+N[i+1][1])/2,0],k=Math.floor(hwH(S[i][0],S[i][1],i)*9),t=k<4?0:k-3,v=(i%6==2)?4:t>3?0:t;
   hwQuad(K,at(i,3,lo),at(i+1,3,lo),at(i+1,3,hi),at(i,3,hi),n,'#a8adb5',hwRailTx(v,0));hwQuad(K,at(i+1,.4,lo),at(i,.4,lo),at(i,.4,hi),at(i+1,.4,hi),n.map(x=>-x),'#7a808a',hwRailTx(v%4,1));
   hwQuad(K,at(i,.4,hi),at(i+1,.4,hi),at(i+1,3,hi),at(i,3,hi),[0,0,1],'#dfe3e9');K.S.push({P:[at(i,2,lo),at(i+1,2,lo),at(i+1,2,hi),at(i,2,hi)]});
   K.hide([at(i,0,0),at(i+1,0,0),at(i+1,3,0),at(i,3,0)],lo,hi)}
  // a free end: the beam rolled round into a bull nose
  for(const[i,d]of[[0,-1],[S.length-1,1]]){if(i<i0||i>i1||hwEdge(...S[i])||j[i?1:0])continue;const q=at(i,-1.6,0),w=pvpKit({x:q[0],y:q[1],a:0},0);whCone(w,0,0,4.7,4.7,lo,hi,[[lo,'#8d939c'],[lo+2,'#bcc2ca'],[lo+6,'#5f656e'],[lo+10,'#a3a9b2'],[hi-2.4,'#b9bfc8']],10);K.F.push(...w.F);K.HX.push(...w.HX)}
  K.layer();K.F.push(...PF.map(f=>({...f,cn:[-mid[0],-mid[1],0],cp})));
  hwQueue(g,K.done(hi),[at(i0,3.4,0),at(i1,3.4,0),at(i1,-4.8,0),at(i0,-4.8,0)].map(p=>[p[0],p[1]]))}return 1}
// a torn end: from the last good post (a) the beam is bent away and down until its ragged end (b) is on the ground, a post pulled half out beside it
function hwRailTorn(g,a,b){const K=pvpKit({x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,a:Math.atan2(b[1]-a[1],b[0]-a[0])},0),L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=[(b[0]-a[0])/L,(b[1]-a[1])/L];let n=[-u[1],u[0]];if(n[1]<0)n=[-n[0],-n[1]];   // (n: the side people see)
 const X=[[0,14,31,0],[.34,12,28.5,1],[.68,5,20.5,3.4],[1,0,11,7]],at=(k,w,z,o_)=>[a[0]+u[0]*L*k+n[0]*o_,a[1]+u[1]*L*k+n[1]*o_,z];
 K.F.push(...hwRailPost(K,a[0]-u[0]*2,a[1]-u[1]*2,n));K.rod([-L/2+L*.45,-5,0],[-L/2+L*.45+7,-9,17],4.2,'#6f757f').layer();
 for(let i=0;i<3;i++){const p=X[i],q=X[i+1],A=at(p[0],0,p[1],p[3]),B=at(q[0],0,q[1],q[3]),C=at(q[0],0,q[2],q[3]-(i==2?5:1.6*i)),D=at(p[0],0,p[2],p[3]-(i?1.6*(i-1):0)),tx=hwRailTx(i==1?3:2,0),bk=hwRailTx(1,1);
  if(i<2){hwQuad(K,A,B,C,D,[n[0],n[1],.25],'#a8adb5',tx);hwQuad(K,B,A,D,C,[-n[0],-n[1],-.2],'#7a808a',bk)}
  else{// the ragged end: three teeth
   const m=(k,z,o_)=>at(k,0,z,o_),T=[A,B,m(.93,4,5.4),m(1.03,6.5,5),m(.9,8.4,3.6),C,D];K.F.push({P:T,n:[n[0],n[1],.35],col:'#9aa0a9'},{P:T.slice().reverse(),n:[-n[0],-n[1],-.2],col:'#6e747d'});
   K.F.push({P:[m(.7,16,2.2),m(.96,8.6,3.4),m(.96,10.4,2.8),m(.7,18,1.9)],n:[n[0],n[1],.36],col:'#d5dae1'},{P:[m(.7,10,3.4),m(.95,3.6,5.6),m(.95,5.4,5),m(.7,12.4,3)],n:[n[0],n[1],.36],col:'#5f656e'})}
  K.S.push({P:[A,B,C,D]})}
 K.hide([at(0,0,0,-2),at(1,0,0,2),at(1,0,0,7),at(0,0,0,2)],0,30,[at(0,0,14,0),at(0,0,31,0),at(.5,0,25,2),at(1,0,11,2),at(1,0,0,7),at(.6,0,6,3)]);
 return hwQueue(g,K.done(31),[at(0,0,0,-5),at(1,0,0,-3),at(1,0,0,8),at(0,0,0,3)].map(p=>[p[0],p[1]]))}

// ---- the concrete median: a road barrier with its wide foot, cast in lengths of 40, marker reflectors on top; broken off with its steel showing at the gaps ----
const HWMD={L:40,per:3,H:33,P:[[-10,0],[-10,3.5],[-6.2,11],[-4,33],[4,33],[6.2,11],[10,3.5],[10,0]]};
// the barrier's faces from a0 to a1 along the frame, cut off at height H; pictures by the part: k which look, x0 where in its cast length it starts
function hwBar(K,a0,a1,H,k,cap){const{W3,V3}=K.Fr,at=h=>{const Q=HWMD.P;for(let i=4;i<7;i++){const a=Q[i],b=Q[i+1];if(h<=a[1]&&h>=b[1])return a[0]+(b[0]-a[0])*(a[1]-h)/((a[1]-b[1])||1)}return 4},w=at(H),R=HWMD.P.filter(p=>p[0]>0&&p[1]<H).map(p=>[p[0],p[1]]),L=a1-a0,
  tx=(part,h)=>L>30?whTx('hw|md|'+part+k+'|'+L+'|'+Math.round(h),L,h,(q,W_,H_)=>{const c=part=='u'?HWCN[0]:part=='l'?HWCN[1]:HWCN[2];spR(q,c,0,0,W_,H_);const r=i=>pvHash(i,k*7+(part=='u'?1:part=='l'?2:3),977);
    for(let i=0;i<W_*H_/26;i++)spR(q,r(i)<.5?'rgba(40,36,34,.13)':'rgba(255,252,240,.13)',Math.floor(r(i+500)*W_),Math.floor(r(i+900)*H_),1+Math.floor(r(i+300)*3),1);
    if(part=='u'){spR(q,'rgba(255,253,244,.3)',0,0,W_,1);for(let i=0;i<4;i++){const x=Math.floor(r(i+40)*W_),l=5+Math.floor(r(i+60)*13);spR(q,i%2?'rgba(116,74,44,.22)':'rgba(44,40,40,.18)',x,0,1+i%2,l)}if(k==1){q.strokeStyle='rgba(50,46,44,.6)';q.lineWidth=1;q.beginPath();q.moveTo(57,0);q.lineTo(54,7);q.lineTo(60,13);q.lineTo(56,H_);q.stroke()}
     if(k==2){spR(q,'rgba(150,42,36,.4)',16,9,34,2);spR(q,'rgba(150,42,36,.3)',22,12,40,1)}if(k==3){q.fillStyle='#8b867b';q.beginPath();q.moveTo(84,0);q.lineTo(98,0);q.lineTo(93,4);q.lineTo(88,5);q.fill()}}
    if(part=='l'){spR(q,'rgba(26,24,28,.32)',6+k*9,2,46,2);spR(q,'rgba(26,24,28,.24)',30+k*11,4,40,2);spR(q,'rgba(26,24,28,.16)',0,H_-2,W_,2)}
    if(part=='f')for(let x=20;x<W_;x+=40)spR(q,'#2a2828',x-5,1,10,3);
    for(let x=0;x<=W_;x+=40){spR(q,'rgba(36,33,33,.72)',Math.min(W_-1,x),0,1,H_);spR(q,'rgba(255,253,244,.28)',x+1,0,1,H_)}}):null;
 for(const sg of[1,-1]){const Q=[[w,H]].concat(R.slice().sort((a,b)=>b[1]-a[1]));for(let i=0;i+1<Q.length;i++){const p=Q[i],q=Q[i+1],dt=q[0]-p[0],dh=p[1]-q[1],l=Math.hypot(dt,dh)||1,part=p[1]>11?'u':p[1]>3.5?'l':'f',A=W3(sg>0?a0:a1,sg*q[0],q[1]),B=W3(sg>0?a1:a0,sg*q[0],q[1]),C=W3(sg>0?a1:a0,sg*p[0],p[1]),D=W3(sg>0?a0:a1,sg*p[0],p[1]);
   hwQuad(K,A,B,C,D,V3(0,sg*dh/l,dt/l),part=='u'?HWCN[0]:part=='l'?HWCN[1]:HWCN[2],tx(part,Math.max(3,l)))}}
 K.F.push({P:[W3(a0,-w,H),W3(a1,-w,H),W3(a1,w,H),W3(a0,w,H)],n:[0,0,1],col:cap?HWCN[1]:HWCN[3]});
 const E=[[-w,H],[w,H]].concat(R.slice().sort((a,b)=>b[1]-a[1])).concat(R.slice().sort((a,b)=>a[1]-b[1]).map(p=>[-p[0],p[1]]));
 for(const[a,d]of[[a0,-1],[a1,1]])if(!cap||cap[d>0?1:0])K.F.push({P:E.map(p=>W3(a,p[0],p[1])),n:V3(d,0,0),col:cap?'#8f897e':HWCN[1]});
 K.S.push({P:[[a0,-w],[a1,-w],[a1,w],[a0,w]].map(p=>W3(p[0],p[1],H)),lo:0});K.hide([[a0,-10],[a1,-10],[a1,10],[a0,10]].map(p=>W3(p[0],p[1],0)),0,H,[a0,a1].flatMap(a=>E.map(p=>W3(a,p[0],p[1]))));return K}
// a broken end from the last whole cast length (at a) out d px (d < 0: the other way): steps down to rubble, bent reinforcing steel
function hwBroken(K,a,d,sd){const s=Math.sign(d),T=[[0,8,27],[8,15,17],[15,21,8]];for(const[p,q,h]of T){const x=a+s*p,y=a+s*q;hwBar(K,Math.min(x,y),Math.max(x,y),h,0,[1,1]);K.layer()}
 [[-3.4,24,30,21],[.6,15,23,28],[4,20,26,17],[-6,8,19,12]].forEach(([t,h,e,z],i)=>{const r=hwH(sd,i,5)*5;K.rod([a+s*(h>20?7:h>12?13:18),t,h],[a+s*(e-6),t+r*.4,h+2],1.3,'#7a4a2c').rod([a+s*(e-6),t+r*.4,h+2],[a+s*e,t+r-1.5,z],1.2,'#8a5836')});
 for(const[x,t,r,h]of[[24,-5,3.4,4],[27,4,2.8,3],[21,8.6,2.4,2.6],[31,-1,1.9,2]]){const k=hwH(sd,x,7);s2Prism(K,[[-r,-r*.7],[r*.6,-r],[r,r*.5],[-r*.3,r]].map(p=>[a+s*(x+k*3)+p[0],t+k*2+p[1]]),0,h,'#a8a398',['#8b867b','#97928a'])}return K}
function hwMedian(g,o){const P=cmPathSm(o),A=P[0],B=P[P.length-1],len=cmPolyLen(P),a=Math.atan2(B[1]-A[1],B[0]-A[0]),u=[Math.cos(a),Math.sin(a)],e0=hwEdge(...A)?0:21,e1=hwEdge(...B)?0:21,n=Math.max(1,Math.round((len-e0-e1)/HWMD.L)),step=(len-e0-e1)/n;
 for(let i=0;i<n;i+=HWMD.per){const m=Math.min(n,i+HWMD.per),s0=e0+i*step,s1=e0+m*step,L=s1-s0,cx=(s0+s1)/2,K=pvpKit({x:A[0]+u[0]*cx,y:A[1]+u[1]*cx,a},0),k=Math.floor(hwH(A[0]+cx,A[1],3)*4),f0=i==0&&e0,f1=m==n&&e1;
  hwBar(K,-L/2,L/2,HWMD.H,k);K.layer().box(-1.8,1.8,-1.3,1.3,HWMD.H,HWMD.H+3.4,'#ffc04a','#a86a1c');K.layer();if(f0)hwBroken(K,-L/2,-21,A[0]);if(f1)hwBroken(K,L/2,21,B[0]);
  const x0=-L/2-(f0?21:0),x1=L/2+(f1?21:0);hwQueue(g,K.done(HWMD.H+3),[[x0,-10],[x1,-10],[x1,10],[x0,10]].map(p=>{const q=K.Fr.W3(p[0],p[1],0);return[q[0],q[1]]}))}return 1}
// one cast length knocked out of the line (jersey)
function hwJersey(v){const K=pvpKit(v,0),{W3,V3}=K.Fr;hwBar(K,-29,29,HWMD.H,2);K.layer();for(const s of[-29.2,29.2])K.F.push({P:[[-1.6,6],[1.6,6],[1.2,29],[-1.2,29]].map(p=>W3(s,p[0],p[1])),n:V3(Math.sign(s),0,0),col:'#5a564e'});K.box(-1.8,1.8,-1.3,1.3,HWMD.H,HWMD.H+3,'#ffc04a','#a86a1c');return K.done(HWMD.H+3)}

const HWPATH={guardrail:hwRail,median:hwMedian};
{const add=twFenceAdd;twFenceAdd=function(g,o){if(o&&HWPATH[o.p]&&PVPQ&&hwOn()&&hwCan()){try{if(HWPATH[o.p](g,o))return 1}catch(e){if(typeof hwErr!='undefined')hwErr.push(o.p+': '+e.message)}}return add(g,o)}}
const hwErr=[];   // what went wrong building this map's paths (the suite looks)

// ================= the median's lights =================
// A pole on a widened foot of the barrier, two curved arms along it, a long lamp at the end of each. st 0: lit; 1: its right lamp fails; 2: dead, that arm broken
const HWL={H:206,arm:44};
function hwPole(st){return v=>{const o=v.o||{},K=pvpKit(v,0),LC=cmCol(o.c,PKHWL[0][0]),{H}=HWL,HD='#626771',ft=whTx('hw|pf',26,34,(q,w,h)=>{spR(q,HWCN[0],0,0,w,h);spR(q,'rgba(255,253,244,.35)',0,0,w,1);for(let i=0;i<26;i++)spR(q,i%2?'rgba(40,36,34,.15)':'rgba(255,252,240,.14)',(i*11)%24,(i*17)%32,2,1);spR(q,'rgba(116,74,44,.3)',17,0,2,12);spR(q,'rgba(30,28,30,.3)',2,h-9,w-4,2)});
 twCone(K,0,0,19,0,16,36,4,[HWCN[0],HWCN[0],HWCN[1],HWCN[2]],Math.PI/4);{const F=K.F,n=F.length;for(let i=0;i<4;i++){const f=F[n-5+i],P=f.P;f.tex=ft;f.O=P[3];f.Ua=pvvMul([P[2][0]-P[3][0],P[2][1]-P[3][1],0],1/26);f.Va=pvvMul([P[0][0]-P[3][0],P[0][1]-P[3][1],P[0][2]-P[3][2]],1/34)}F[n-1].col=HWCN[3]}
 K.layer().box(-6,6,-6,6,36,38,'#8a9098','#5a5e66');for(const s of[-4.6,4.6])for(const t of[-4.6,4.6])K.box(s-.9,s+.9,t-.9,t+.9,38,40,'#c8ccd4','#7a7f88');
 // the breakaway foot with its hatch, the band, the pole in two lengths
 K.layer().box(-4.4,4.4,-4.4,4.4,38,51,'#a2a8b1','#7a808a',{pt:whTx('hw|ph',9,13,(q,w,h)=>{spR(q,'#868c96',0,0,w,h);spR(q,'#5a5e66',2,3,5,8);spR(q,'#9aa0a8',2.6,3.6,3.8,6.8);spR(q,'#3a3d44',4,8,1,1)})}).layer();
 K.rod([0,0,51],[0,0,120],5.4,HWST).rod([0,0,120],[0,0,H-17],4.3,HWST).box(-3.4,3.4,-3.4,3.4,66,70.5,'#d8b03a','#b08a24').box(-3,3,-3,3,118,121,'#aab0b8',HWSD).layer();
 const lamps=[],arm=(sg,Q)=>{for(let i=0;i+1<Q.length;i++)K.rod([sg*Q[i][0],0,Q[i][1]],[sg*Q[i+1][0],0,Q[i+1][1]],3.2-i*.25,i%2?'#949aa3':HWST)},
  // a lamp: a long flat head, its lens below, lit along its edge
  head=(sg,on)=>{const a=sg*30,b=sg*60,x0=Math.min(a,b),x1=Math.max(a,b);K.box(x0+3,x1-3,-3.8,3.8,H-4.4,H-1.6,on?LC:'#3a3d46',on?LC:'#2a2c34').box(x0,x1,-5,5,H-1.6,H+3,'#a9afb8',HD).box(x0+5,x1-9,-3.4,3.4,H+3,H+4.8,'#b8bec6',HD);if(on)lamps.push([sg*45,3,H-3,LC,40])};
 const bow=[[0,H-17],[7,H-7],[17,H-1.5],[32,H]];arm(-1,bow);head(-1,st<2);
 if(st<2){arm(1,bow);head(1,1)}else{arm(1,[[0,H-17],[8,H-9],[19,H-11],[29,H-21]]);
  // the lamp hanging off its broken arm, a wire below it
  const c=Math.cos(-1.02),s=Math.sin(-1.02),R=(x,y)=>[30+x*c-y*s,H-22+x*s+y*c];s2Slab(K,[R(0,-3),R(29,-3),R(29,3),R(0,3)],-5,5,['#7d838c','#6a6f78','#a9afb8','#6a6f78'],HD);s2Slab(K,[R(3,-5),R(26,-5),R(26,-3),R(3,-3)],-3.8,3.8,'#2a2c34','#2a2c34');
  K.rod([46,0,H-50],[48,1,H-66],1,'#1c1d22').rod([48,1,H-66],[45,1,H-80],1,'#1c1d22').box(43.8,46.2,0,2.2,H-83,H-80,'#d8a83a','#a87a1c')}
 K.layer().box(-3,3,-3,3,H-19,H-15,'#b4bac2',HWSD);const M=tpLit(K.done(H+5),K,lamps);if(st==1)hwFault(M,v.o);return M}}
// a lamp that fails now and then: its glow goes with its light on the road (kit-lighting.js, 'fault')
function hwFault(M,o){const L=M.lamps,s={f:'fault',ph:o?cmH(o.x,o.y,9)*6.283:0},one=L.slice(0,1);Object.defineProperty(M,'lamps',{get(){return cmLtNow(s,performance.now()/1000)<.5?one:L}})}
// one of them knocked flat: the snapped foot, the pole along the road (dented where it hit), its arms and lamps at the far end. Low: people step over it
function hwPoleDown(v){const K=pvpKit(v,0),C=['#7d838c','#8a9098','#aeb4bc','#bcc2ca','#a2a8b1','#7a8089','#666b74','#5d626b'];twExtr(K,twOct(0,3.6,3.6),-100,-18,C,'#3a3d44','s');twExtr(K,twOct(1.6,3.2,3.2),-19,81,C,'#5a5e66','s');K.layer();
 K.box(-21,-15,-3.4,4.6,1,6.6,'#6e747d','#565b64').box(-112,-109,-6.5,6.5,0,9.5,'#9aa0a8','#5a5e66');for(const t of[-4.6,4.6])K.rod([-112,t,3],[-117,t+1,2.2],1.5,'#8a5836');K.rod([-109,0,4],[-99,0,3.6],6.2,HWSD).box(-42,-37,-4.2,4.2,.4,7.4,'#d8b03a','#b08a24');
 for(const sg of[-1,1]){K.rod([80,0,3],[87,sg*9,3],3.2,HWST).rod([87,sg*9,3],[93,sg*19,2.6],3,HWST);const t0=sg*15.5,t1=sg*25.5;K.box(90,118,Math.min(t0,t1),Math.max(t0,t1),0,sg<0?5.4:3.2,'#8f959e','#5a5e66').box(94,114,Math.min(t0,t1)+1.6,Math.max(t0,t1)-1.6,sg<0?5.4:3.2,sg<0?6.4:3.8,'#cfd8dc','#8aa0a8')}
 const M=K.done(9);M.low=1;return M}

// ================= posts by the road =================
// ---- a reflector post: a white marker with its black band and an amber reflector ----
function hwRefl(v){const K=pvpKit(v,0),f=whTx('hw|rp',5,44,(q,w,h)=>{spR(q,'#f2f2ec',0,0,w,h);spR(q,'#cfcfc6',w-1,0,1,h);spR(q,'#1c1a20',0,3,w,13);spR(q,'#ffae2a',1,4,3,8);spR(q,'#ffe9a8',1,4,1,3);spR(q,'#a89f90',0,h-5,w,5)});
 K.box(-2.4,2.4,-1.5,1.5,0,43,'#f8f8f4','#dcdcd4',{pt:f,nt:f,end:whTx('hw|rpe',3,44,(q,w,h)=>{spR(q,'#dcdcd4',0,0,w,h);spR(q,'#1c1a20',0,3,w,13)})}).box(-1.7,1.7,-1.1,1.1,43,45,'#e8e8e2','#c8c8c0');return K.done(45)}
// ---- a mile marker: a narrow green board, MILE and its number one under the other ----
function hwMile(v){const o=v.o||{},K=pvpKit(v,0),t=String(o.tx||'13').toUpperCase().slice(0,3),h0=48,h1=102,tx=whTx('hw|mm|'+t,88,216,(q,w,h)=>{q.scale(4,4);w/=4;h/=4;spR(q,'#16111c',0,0,w,h);spR(q,'#f4f1e6',.8,.8,w-1.6,h-1.6);spR(q,'#1d7a3e',1.8,1.8,w-3.6,h-3.6);spR(q,'#2a9150',1.8,1.8,w-3.6,1);const T=(s,y,k,m,f)=>{q.save();q.translate(w/2,y);q.scale(1,k);kpText(q,s,0,0,m,f,'#f4f1e6','Arial Black, Arial, sans-serif');q.restore()};T('MILE',8.4,1.3,w-5,7);
   if(t.length>2)T(t,31,1.9,w-5,13);else[...t].forEach((c,i)=>T(c,t.length>1?21.6+i*17.4:30,1.2,w-6,16))});
 K.box(-3,3,-3,3,0,1.6,'#6a6e78','#4a4e58');tpPost(K,h1-3);twPlate(K,tx,-11,11,.4,h0,h1,'#8a9098');return hwSoft(tpPostB(K,h0,h1-4).done(h1))}
// ---- an emergency call box: a yellow cabinet on a post, its handset behind a little door, a solar panel on top ----
function hwCall(v){const K=pvpKit(v,0),Y='#e8c040',YD='#b8922a',sos=(q,y)=>{q.save();q.translate(9,y);q.scale(1,1.25);kpText(q,'SOS',0,0,11.4,7,'#ffffff','Arial Black, Arial, sans-serif');q.restore()},f=whTx('hw|cb',72,120,(q,w,h)=>{q.scale(4,4);w=18;h=30;spR(q,'#16111c',0,0,w,h);spR(q,Y,1,1,w-2,h-2);spR(q,'#f6dc78',1,1,w-2,1);spR(q,'#2f5fa8',2.4,3,13.2,9.4);sos(q,8);spR(q,'#16111c',3,14,12,12);spR(q,'#3a3d46',4,15,10,10);spR(q,'#16111c',6,16,3,8);spR(q,'#c83a2e',6.6,17,1.8,6);spR(q,'#9aa0a8',11,16,2,1);spR(q,'#9aa0a8',11,18,2,1);spR(q,'#ff5a4a',11,22,2,2)});
 K.box(-4,4,-4,4,0,2.4,'#8a8f98','#5a5e66').rod([0,-1,2],[0,-1,104],3.4,HWST).layer().box(-9,9,-4.6,4.6,52,88,'#f0cc58',YD,{pt:f,nt:whTx('hw|cbb',72,120,(q,w,h)=>{q.scale(4,4);w=18;h=30;spR(q,YD,0,0,w,h);spR(q,Y,1,1,w-2,h-2);spR(q,'#2f5fa8',2.4,5,13.2,9.4);sos(q,10)})}).box(-10,10,-5.4,5.6,88,90.5,'#f6dc78',YD).layer();
 // the panel, tilted to the south
 const{W3,V3}=K.Fr,q=(s,k)=>W3(s,-7+k*13,113-k*7),pv=whTx('hw|pv',22,14,(q,w,h)=>{spR(q,'#c8ccd4',0,0,w,h);spR(q,'#1a2a4e',1,1,w-2,h-2);q.fillStyle='#4a6aa8';for(let x=5;x<w-1;x+=5)q.fillRect(x,1,1,h-2);q.fillRect(1,h/2,w-2,1);spR(q,'rgba(200,220,255,.4)',2,2,5,2)});
 hwQuad(K,q(-11,1),q(11,1),q(11,0),q(-11,0),V3(0,.47,.88),'#1a2a4e',pv);for(const[a,b]of[[[-11,1],[11,1]]])K.F.push({P:[W3(a[0],6,106),W3(b[0],6,106),W3(b[0],6,104.6),W3(a[0],6,104.6)],n:V3(0,1,0),col:'#8a9098'});K.S.push({P:[q(-11,1),q(11,1),q(11,0),q(-11,0)]});K.hide([[-11,-7],[11,-7],[11,6],[-11,6]].map(p=>W3(p[0],p[1],0)),104,113);
 return hwSoft(K.done(113))}

s2Own('highway',{hwlight:[hwPole(0),8,{b:[-14,-22,14,6],s:1}],hwlightf:[hwPole(1),8,{b:[-14,-22,14,6],s:1}],hwlightx:[hwPole(2),8,{b:[-14,-22,14,6],s:1}],hwpoledown:[hwPoleDown,14],jersey:[hwJersey,8,{b:[-29,-18,29,2],s:1,so:1}],
 reflpost:[hwRefl,7,{b:[-3,-9,3,-5],s:1,so:1}],milemkr:[hwMile,2,{b:[-3,-6,3,1],s:1,so:1}],callbox:[hwCall,3,{b:[-5,-8,5,2],s:1,so:1}]});

// ================= overhead: gantries, exit signs, billboards =================
// What of a tall thing is above a person's head (K) is drawn after the people and the cars, and goes see-through over anyone one of its boards hides (B: each board's
// four corners in map points); its feet (F: [kit, height]) are pieces of their own that sort among everything else
const HWHEAD=74;
function hwHides(B){if(typeof X=='undefined'||!X||!HS||!HS.PV)return 0;const c={x:cam.x+W/2,y:cam.y+pvViewH()/2+PVK},pr=dpPr(c,PVZ),R=B.map(q=>{let a=1e9,b=1e9,e=-1e9,f=-1e9;for(const p of q){const s=pr(p[0],p[1],p[2]);a=Math.min(a,s[0]);b=Math.min(b,s[1]);e=Math.max(e,s[0]);f=Math.max(f,s[1])}return[a,b,e,f]}),
  hit=(x0,y0,x1,y1)=>R.some(r=>(Math.min(x1,r[2])-Math.max(x0,r[0]))*(Math.min(y1,r[3])-Math.max(y0,r[1]))>.3*(x1-x0)*(y1-y0)&&x1>r[0]&&x0<r[2]&&y1>r[1]&&y0<r[3]);
 for(const p of typeof PL!='undefined'?PL:[])if(p&&!p.dead&&hit(p.x-9,p.y-26,p.x+9,p.y+14))return 1;
 for(const z of typeof zs!='undefined'?zs:[])if(z.hp>0){const r=(ZT[z.t]||{}).r||12;if(hit(z.x-r*.8,z.y-r*2.2,z.x+r*.8,z.y+r))return 1}return 0}
function pvViewH(){return typeof H=='number'?H:800}
function hwOver(K,h,F,B,o){const M=K.done(h),s0=M.shadow;o=o||{};M.ov=1;M.h0=o.h0||0;M.also=F.map(([k,z])=>k.done(z));M.shadow=g=>{s0(g);for(const A of M.also)A.shadow(g)};if(B&&B.length)M.ovf=()=>hwHides(B)?(o.min||.4):1;else M.ovm=1;if(o.lum)M.lum=o.lum;return M}
// a kit's faces with pictures drawn smooth (words on boards, seen smaller than they are painted)
function hwSoft(M){const d=M.draw;M.draw=(g,c,Z,pr)=>{const s=g.imageSmoothingEnabled;g.imageSmoothingEnabled=true;try{d(g,c,Z,pr)}finally{g.imageSmoothingEnabled=s}};return M}
// the light on a lit board: after the evening's dark is laid over the world (dpGlow), a wash of light over its face, as see-through as the board is now
{const g0=dpGlow;dpGlow=function(){g0();const V=HS&&HS.PV;if(!V||HS.CM!==HWID||V.z||!X||!X.save)return;const c={x:cam.x+W/2,y:cam.y+pvViewH()/2+PVK},pr=dpPr(c,PVZ);let on=0;
 for(const m of V.PP||[]){const L=m.v3&&m.v3.lum;if(!L||m.x>cam.x+W+200||m.x+m.w<cam.x-200||m.y>cam.y+pvViewH()+260||m.y+m.h<cam.y-40)continue;const al=m._oa==null?1:m._oa;
  for(const q of L){const P=q.P.map(p=>pr(p[0],p[1],p[2]));if(!on){on=1;X.save();X.globalCompositeOperation='lighter'}X.globalAlpha=al*(q.f?q.f():1);X.beginPath();P.forEach((p,i)=>i?X.lineTo(p[0],p[1]):X.moveTo(p[0],p[1]));X.closePath();
   const a=[(P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2],b=[(P[2][0]+P[3][0])/2,(P[2][1]+P[3][1])/2],gr=X.createLinearGradient(a[0],a[1],b[0],b[1]);gr.addColorStop(0,'rgba('+q.c+','+q.a+')');gr.addColorStop(1,'rgba('+q.c+','+(q.b!=null?q.b:q.a*.35)+')');X.fillStyle=gr;X.fill()}}
 if(on)X.restore()}}

// ---- the faces of the road signs: words in white on green with a white line round, or amber lamps on black (a message board, *) ----
const HWGN='#1d7a3e';
function hwSignTx(s,W_,H_){const led=s.charAt(0)=='*',L=s.replace(/^\*/,'').toUpperCase().split('|').slice(0,3).filter(z=>z.trim()!=='');return whTx('hw|sg|'+s+'|'+W_+'x'+H_,W_*2,H_*2,(q,w,h)=>{q.scale(2,2);w/=2;h/=2;const n=L.length||1;
  // (words a quarter taller than they are wide: an upright board is seen from above and looks lower than it is)
  const word=(t,y,px,col,font)=>{q.save();q.translate(w/2,y);q.scale(1,1.32);kpText(q,t,0,0,w-18,px,col,font);q.restore()};
  spR(q,'#16111c',0,0,w,h);
  if(led){spR(q,'#4a4e57',1,1,w-2,h-2);spR(q,'#2c2f36',2.5,2.5,w-5,h-5);spR(q,'#0e0c10',6,6,w-12,h-12);const hh=(h-20)/n;L.forEach((z,i)=>word(z,10+hh*(i+.5),Math.min(16,hh/1.4),'#ffc040','ui-monospace,monospace'));
   q.fillStyle='rgba(12,10,14,.42)';for(let y=6;y<h-6;y+=2)q.fillRect(6,y,w-12,.8);for(let x=6;x<w-6;x+=2.5)q.fillRect(x,6,.8,h-12);for(const[x,y]of[[3.5,3.5],[w-5,3.5],[3.5,h-5],[w-5,h-5]])spR(q,'#8a9098',x,y,1.5,1.5);return}
  spR(q,HWGN,1.5,1.5,w-3,h-3);spR(q,'rgba(255,255,255,.1)',1.5,1.5,w-3,h*.22);q.strokeStyle='#f4f1e6';q.lineWidth=2.2;const r=7;q.beginPath();q.moveTo(5+r,5);q.lineTo(w-5-r,5);q.quadraticCurveTo(w-5,5,w-5,5+r);q.lineTo(w-5,h-5-r);q.quadraticCurveTo(w-5,h-5,w-5-r,h-5);q.lineTo(5+r,h-5);q.quadraticCurveTo(5,h-5,5,h-5-r);q.lineTo(5,5+r);q.quadraticCurveTo(5,5,5+r,5);q.stroke();
  L.forEach((z,i)=>{const big=n==1||i==1||(n==2&&i==0&&!/\d/.test(z)),px=n==1?24:big?21:13,y=n==1?h/2:n==2?h*(i?.66:.3):h*[.23,.51,.79][i];word(z,y,px,'#f8f5ea')});
  // weather: a few dull streaks, grime along the foot
  for(let i=0;i<5;i++){const x=12+pvHash(i,s.length,51)*(w-24);spR(q,'rgba(20,40,28,.16)',x,6,1.4,h-12)}spR(q,'rgba(20,24,22,.16)',2,h-10,w-4,8)})}
// a board with a sign's face: s0..s1 across, its foot at h0, its top at h1, its front at t (a little deep, ribs on its back). k: how crooked it hangs (radians about its middle)
function hwBoard(K,tx,s0,s1,t,h0,h1,k){const{W3,V3}=K.Fr,cs=(s0+s1)/2,ch=(h0+h1)/2,c=Math.cos(k||0),s=Math.sin(k||0),R=(x,z)=>[cs+(x-cs)*c-(z-ch)*s,ch+(x-cs)*s+(z-ch)*c],P=[R(s0,h0),R(s1,h0),R(s1,h1),R(s0,h1)],D=3.2,at=(p,d)=>W3(p[0],t-d,p[1]);
 for(const f of[.2,.5,.8]){const a=R(s0+4,h0+(h1-h0)*f),b=R(s1-4,h0+(h1-h0)*f);K.rod([a[0],t-D-1.4,a[1]],[b[0],t-D-1.4,b[1]],2.6,'#7a808a')}K.layer();
 for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;K.F.push({P:[at(a,0),at(b,0),at(b,D),at(a,D)],n:V3(dz/l,0,-dx/l),col:i==2?'#d5dae1':'#8a9098'})}
 hwQuad(K,at(P[1],D),at(P[0],D),at(P[3],D),at(P[2],D),V3(0,-1,0),'#8f959e');hwQuad(K,at(P[0],0),at(P[1],0),at(P[2],0),at(P[3],0),V3(0,1,0),HWGN,tx);
 const X0=Math.min(...P.map(p=>p[0])),X1=Math.max(...P.map(p=>p[0])),Z0=Math.min(...P.map(p=>p[1])),Z1=Math.max(...P.map(p=>p[1]));K.S.push({P:P.map(p=>at(p,1))});K.hide([[X0,t-D],[X1,t-D],[X1,t],[X0,t]].map(p=>W3(p[0],p[1],0)),Z0,Z1,P.flatMap(p=>[at(p,0),at(p,D)]));return P.map(p=>at(p,-.2))}
// a square steel post in its concrete footing, up to a height (its foot: what stands on the ground)
function hwLeg(K,s,t,h,w,c){K.box(s-w*1.35,s+w*1.35,t-w*1.35,t+w*1.35,0,4,HWCN[3],HWCN[1]).layer().box(s-w*.8,s+w*.8,t-w*.8,t+w*.8,4,5.6,'#9aa0a8','#5a5e66').rod([s,t,5],[s,t,h],w,c||HWST);return K}

// ---- the sign gantry: a frame right across a carriageway: two lattice beams on two posts at each edge, and between them two boards hung straight down from cross bars,
// each facing the south, with their lamps; a low look (var under .3) leaves the second hanging by one strap. (The beams run beside the boards: one beam over their middle
// crossed out the words.) The near posts stand behind the guard rail or on the median, whichever is there ----
const HWGA={lo:172,hi:189,x:86,w:4.6,b0:90,b1:180,bw:77};
function hwGantry(v){const o=v.o||{},K=pvpKit(v,0),{W3,V3}=K.Fr,{lo,hi,x:SX,w,b0,b1,bw}=HWGA,md=(PVMD&&PVMD.paths||[]).some(p=>p.p=='median'&&cmPolyDist(cmPathSm(p),v.x,v.y)<16),T0=md?-10:11,T1=T0-(md?391:395),L=T0-T1,ST='#8f959e',SD='#6a6f78',HI='#b4bac2',DV=(a,b,k)=>pvvMul([a[0]-b[0],a[1]-b[1],a[2]-b[2]],k);
 // the lattice of a beam: a picture of its bars, as long as the beam (rail: a walkway of grating along its top)
 const lat=(h,st,rail)=>whTx('hw|la'+h+'|'+Math.round(L)+rail,Math.round(L),h,(q,W_,H_)=>{q.clearRect(0,0,W_,H_);if(rail){spR(q,'#23252b',0,0,W_,H_);for(let x=0;x<W_;x+=3)spR(q,x%36?'#5a5f69':'#8a9098',x,1,1.2,H_-2);return}
   const ln=(c,lw,d)=>{q.strokeStyle=c;q.lineWidth=lw;q.beginPath();for(let x=0,i=0;x<W_;x+=st,i++){q.moveTo(x,(i%2?H_-1:1)+d);q.lineTo(x+st,(i%2?1:H_-1)+d);q.moveTo(x+.8,1);q.lineTo(x+.8,H_-1)}q.stroke()};ln('#16111c',3.6,0);ln(SD,2.1,0);ln('#aab0b8',.8,-.7)}),
  flat=(s,z,tx,hw)=>K.F.push({P:[W3(s-hw,T1,z),W3(s+hw,T1,z),W3(s+hw,T0,z),W3(s-hw,T0,z)],n:[0,0,1],col:'rgba(0,0,0,0)',bare:1,tex:tx,O:W3(s-hw,T1,z),Ua:DV(W3(0,T0,0),W3(0,T1,0),1/tx.width),Va:DV(W3(s+hw,0,0),W3(s-hw,0,0),1/tx.height)}),
  side=(s,sg)=>{const tx=lat(hi-lo,20,'');K.F.push({P:[W3(s,T1,lo),W3(s,T0,lo),W3(s,T0,hi),W3(s,T1,hi)],n:V3(sg,0,0),col:'rgba(0,0,0,0)',bare:1,tex:tx,O:W3(s,T1,hi),Ua:DV(W3(0,T0,0),W3(0,T1,0),1/tx.width),Va:[0,0,-1]})};
 const feet=[],F=(s,t)=>{const f=pvpKit(v,0),m=(t==T0)==md;if(m){twCone(f,s,t,18.5,0,15.5,36,4,[HWCN[0],HWCN[0],HWCN[1],HWCN[2]],Math.PI/4);f.layer().box(s-6,s+6,t-6,t+6,36,38,HI,'#5a5e66').rod([s,t,38],[s,t,HWHEAD+1],7,ST)}else hwLeg(f,s,t,HWHEAD+1,7,ST);feet.push([f,HWHEAD+1])},
  // a portal at one edge: its two posts above head height, the bar across them, braces
  portal=(t,inn)=>{for(const s of[-SX,SX]){K.rod([s,t,HWHEAD],[s,t,lo+4],7,ST);K.box(s-5,s+5,t-5,t+5,lo+4,hi+3,HI,SD);K.rod([s,t+inn*2,lo-34],[s,t+inn*34,lo+1],3,SD);F(s,t)}K.rod([-SX,t,hi-2],[SX,t,hi-2],5,ST).rod([-SX,t,lo-30],[-SX+30,t,hi-4],3,SD).rod([SX,t,lo-30],[SX-30,t,hi-4],3,SD)};
 portal(T1,1);K.layer();
 for(const s of[-SX,SX])for(const d of[-w,w])K.rod([s+d,T1,lo],[s+d,T0,lo],2.8,SD);
 // the boards on their cross bars
 const P=String(cmTxt(o.tx,60)||OB.gantry.dt).split(/\s+\/\s+/).slice(0,2),bad=(o.vr!=null?+o.vr:.5)<.3,B=[],lum=[],lamps=[];
 P.forEach((s,i)=>{const t=(T0+T1)/2+(i?88:-88),k=i&&bad?-.13:0,led=s.charAt(0)=='*',m=(b0+b1)/2,at=(x,z)=>{const c=Math.cos(k),n=Math.sin(k);return[x*c-(z-m)*n,m+x*n+(z-m)*c]};
  K.layer().box(-SX,SX,t-6.6,t-2,hi-1,hi+4,HI,SD);for(const x of[-52,52]){const p=at(x,b1-3);if(k&&x<0){K.rod([x,t-4,hi-1],[x-4,t-2.4,hi-14],1.8,'#3a3d44');continue}K.box(p[0]-2.4,p[0]+2.4,t-5,t-3.4,p[1],hi-1,ST,SD)}
  const q=hwBoard(K,hwSignTx(s,bw*2,b1-b0),-bw,bw,t,b0,b1,k);B.push(q);lum.push(led?{P:q,c:'255,186,70',a:.12,b:.12}:{P:q,c:'255,238,196',a:.2,b:.08});
  // two lamps on arms below the board, shining up its face
  if(!led)for(const x of[-38,38]){const p=at(x,b0);if(k&&x<0)continue;K.rod([p[0],t-1,p[1]+1],[p[0],t+13,p[1]-4],1.6,'#3a3d44').box(p[0]-8,p[0]+8,t+11,t+16,p[1]-6,p[1]-1.6,'#fff0c0','#3a3d44');lamps.push([p[0],t+12,p[1]-1,'#ffe9b0',20])}});
 K.layer();for(const s of[-SX,SX]){side(s-w,-1);side(s+w,1)}K.layer();flat(-SX,hi,lat(Math.round(w*2),20,''),w);flat(SX,hi+.4,lat(Math.round(w*2),20,'w'),w);for(const s of[-SX,SX])for(const d of[-w,w])K.rod([s+d,T1,hi],[s+d,T0,hi],2.8,HI);
 K.layer();portal(T0,-1);for(const s of[-SX,SX])K.S.push({P:[[s-w,T1],[s+w,T1],[s+w,T0],[s-w,T0]].map(p=>W3(p[0],p[1],lo+8)),lo:lo+4});return hwSoft(tpLit(hwOver(K,hi+4,feet,B,{lum}),K,lamps))}

// ---- an exit sign: its board on two tall steel posts, high enough to walk under ----
function hwExit(v){const o=v.o||{},K=pvpKit(v,0),h0=88,h1=186,w=88,s=String(cmTxt(o.tx,30)||'EXIT 13|GRAVEYARD'),X_=[-70,70];for(const x of X_)K.rod([x,-5.6,HWHEAD],[x,-5.6,h1-6],5,HWST);K.layer();const q=hwBoard(K,hwSignTx(s,w*2,h1-h0),-w,w,0,h0,h1,0);
 return hwSoft(hwOver(K,h1,X_.map(x=>{const f=pvpKit(v,0);hwLeg(f,x,-5.6,HWHEAD+1,5);return[f,HWHEAD+1]}),[q],{h0:HWHEAD-4,lum:[{P:q,c:'255,240,206',a:.08,b:.06}]}))}

// ---- a billboard: a painted panel in its frame on two columns, ribs behind, a catwalk along its foot with four lamps ----
function hwPoster(k){return v=>{const K=pvpKit(v,0),h0=84,h1=236,w=150,C='#747a84',t=-6;
 const face=whTx('hw|bb|'+k,600,248,q=>{q.scale(2,2);q.translate(-10,-20);kpBill(q,160,214,k)}),fr=whTx('hw|bbf',306,8,(q,W_,H_)=>{spR(q,'#e8e4d8',0,0,W_,H_);spR(q,'#c8c2b4',0,H_-2,W_,2);for(let x=5;x<W_;x+=18)spR(q,'#8a867c',x,3,1.4,1.4)});
 for(const s of[-90,90]){K.rod([s,t-7,HWHEAD],[s,t-7,h1-14],11,C);K.rod([s,t-7,120],[s,t-3,160],3,HWSD)}for(const h of[h0+10,(h0+h1)/2,h1-10])K.box(-w+4,w-4,t-6,t-3.4,h-2.4,h+2.4,'#8a9098',HWSD);
 // braces between the columns, above head height
 K.rod([-90,t-7,HWHEAD+4],[90,t-7,h0+34],2.6,HWSD).rod([90,t-7,HWHEAD+4],[-90,t-7,h0+34],2.6,HWSD);
 K.layer().box(-w-3,w+3,t-3,t,h0-3,h1+3,'#f4f0e4','#6a6f78',{pt:fr,nt:whTx('hw|bbk',306,60,(q,W_,H_)=>{spR(q,'#6a6f78',0,0,W_,H_);for(let x=0;x<W_;x+=10)spR(q,'#5a5e66',x,0,1.4,H_)})});
 const q=[[-w,h0],[w,h0],[w,h1],[-w,h1]].map(p=>K.Fr.W3(p[0],t+.3,p[1]));K.layer();hwQuad(K,q[0],q[1],q[2],q[3],K.Fr.V3(0,1,0),'#4f5a3a',face);
 // the catwalk: a grating on brackets, its kick plate
 K.layer();for(let s=-w+8;s<=w-8;s+=47)K.rod([s,t,h0-12],[s,t+13,h0-5],2,HWSD);K.box(-w-4,w+4,t+1,t+14,h0-5,h0-2.6,'#8a9098','#5a5e66',{top:whTx('hw|cw',13,308,(q,W_,H_)=>{spR(q,'#4a4e57',0,0,W_,H_);for(let y=0;y<H_;y+=4)spR(q,'#8a9098',0,y,W_,1.4);spR(q,'#a8aeb6',0,0,1,H_);spR(q,'#a8aeb6',W_-1,0,1,H_)})}).box(-w-4,w+4,t+13.2,t+14.4,h0-5,h0+.6,'#c8ccd4','#7a808a');
 // four lamps out on arms from the catwalk, shining up the panel (one of them dead)
 const lamps=[],lum=[];[-112,-37,37,112].forEach((s,i)=>{const dead=k=='west'?i==2:i==0;K.rod([s,t+13,h0-5],[s,t+34,h0-3],2.2,'#3a3d44').box(s-9,s+9,t+31,t+39,h0-5,h0+2,dead?'#4a4e57':'#fff4c8','#33363e');
  if(!dead)lamps.push([s,t+33,h0+3,'#ffeab8',26])});lum.push({P:q,c:'255,226,166',a:.3,b:.04});
 const A=[-90,90].map(s=>{const f=pvpKit(v,0);f.box(s-15,s+15,t-18,t+6,0,6,HWCN[3],HWCN[1]).layer().box(s-9,s+9,t-15,t+1,6,8,'#9aa0a8','#5a5e66').rod([s,t-7,8],[s,t-7,HWHEAD+1],11,C).box(s-6,s+6,t-1.4,t-1,20,34,'#e8c040','#b8922a');return[f,HWHEAD+1]});
 return hwSoft(tpLit(hwOver(K,h1+3,A,[q],{h0:HWHEAD-4,lum}),K,lamps))}}

// (the gantry's near posts: the far ones stand on the median or behind the far rail, where nobody walks into them)
function hwGaBase(o){return{bs:o.y>900?[[-97,1,-75,21],[75,1,97,21]]:[[-97,-409,-75,-389],[75,-409,97,-389]],s:1}}
s2Own('highway',{gantry:[hwGantry,0,hwGaBase],hwsign:[hwExit,2,{bs:[[-77,-12,-63,1],[63,-12,77,1]],s:1}],bbwest:[hwPoster('west'),4,{bs:[[-105,-28,-75,-4],[75,-28,105,-4]],s:1}],bbarmy:[hwPoster('army'),4,{bs:[[-105,-28,-75,-4],[75,-28,105,-4]],s:1}]});
for(const k of['gantry','hwsign','bbwest','bbarmy'])PVVPM[HWID][k].hung=1;   // (their flat overhead pictures are left out)

// ================= the roadblock and the road crews' gear =================
// ---- sandbags: filled bags laid in courses, each a little different, some gone from the top; along a path (sandbags) or as a prop (sbagw) ----
const HWBG=[['#c3b283','#a3925f'],['#b7a676','#968657'],['#cdbd90','#ab9b69'],['#ae9e70','#8d7e52']];
// one bag: s0..s1 along, its middle at t, d deep, from h up z; its long edges rounded off
function hwBag(K,s0,s1,t,d,h,z,c){const{W3,V3}=K.Fr,a=t-d/2,b=t+d/2,r=Math.min(2.6,d*.22),k=z*.52,[lt,dk]=c,P=[[a,h],[a,h+k],[a+r,h+z],[b-r,h+z],[b,h+k],[b,h]],n=[[-1,0],[-.72,.69],[0,1],[.72,.69],[1,0]];
 for(let i=0;i<5;i++){const p=P[i],q=P[i+1],e=i==0||i==4?0:1;K.F.push({P:[W3(s0+e,p[0],p[1]),W3(s1-e,p[0],p[1]),W3(s1-e*(i==1||i==3?1.6:1),q[0],q[1]),W3(s0+e*(i==1||i==3?1.6:1),q[0],q[1])],n:V3(0,n[i][0],n[i][1]),col:i==2?pcSh(lt,1.07):i==1||i==3?lt:dk})}
 for(const[s,g]of[[s0,-1],[s1,1]])K.F.push({P:P.map(p=>W3(s+(p[1]>h+k?-g*1.4:0),p[0],p[1])),n:V3(g*.95,0,.3),col:dk});
 // the tied end
 K.F.push({P:[W3(s0+2.6,a+r+.4,h+z+.05),W3(s0+3.8,a+r+.4,h+z+.05),W3(s0+3.8,b-r-.4,h+z+.05),W3(s0+2.6,b-r-.4,h+z+.05)],n:[0,0,1],col:pcSh(dk,.8)});return K}
function hwBags(K,a0,a1,sd,rows=4){const L=a1-a0,n=Math.max(1,Math.round(L/17)),bl=L/n,D=[17,15.6,14.2,13],z=8.4;for(let r=0;r<rows;r++){const off=r%2?bl/2:0,h=r*z;for(let i=0;i<=n;i++){const x0=Math.max(a0,a0+i*bl-off),x1=Math.min(a1,a0+(i+1)*bl-off);if(x1-x0<4)continue;const q=k=>hwH(sd+i*31,r*17+k,5);if(r==rows-1&&q(1)<.24)continue;hwBag(K,x0+.25,x1-.25,(q(2)-.5)*1.8,D[r]+(q(3)-.5)*1.4,h,z+(r==rows-1?q(4)*1.2:0),HWBG[Math.floor(q(5)*4)])}K.layer()}
 K.S.push({P:[[a0,-7],[a1,-7],[a1,7],[a0,7]].map(p=>K.Fr.W3(p[0],p[1],rows*z-2)),lo:0});K.hide([[a0,-8],[a1,-8],[a1,8],[a0,8]].map(p=>K.Fr.W3(p[0],p[1],0)),0,rows*z,[[-8.5,0],[8.5,0],[7,rows*z],[-7,rows*z]].flatMap(p=>[K.Fr.W3(a0,p[0],p[1]),K.Fr.W3(a1,p[0],p[1])]));return K}
function hwSandbags(g,o){const P=cmPathSm(o);for(let i=1;i<P.length;i++){const A=P[i-1],B=P[i],len=Math.hypot(B[0]-A[0],B[1]-A[1]),a=Math.atan2(B[1]-A[1],B[0]-A[0]),n=Math.max(1,Math.round(len/52));for(let k=0;k<n;k++){const L=len/n,cx=(k+.5)*L,K=pvpKit({x:A[0]+Math.cos(a)*cx,y:A[1]+Math.sin(a)*cx,a},0);hwBags(K,-L/2,L/2,A[1]+k*53);
   hwQueue(g,K.done(35),[[-L/2,-8],[L/2,-8],[L/2,8],[-L/2,8]].map(p=>{const q=K.Fr.W3(p[0],p[1],0);return[q[0],q[1]]}))}}return 1}
function hwBagWall(v){return hwBags(pvpKit(v,0),-46,46,v.x+v.y).done(35)}
// ---- razor wire: a coil of tape with its blades on steel pickets; seen through, so it is laid again over whoever is behind it (over) ----
function hwWire(g,o){const P=cmPathSm(o);for(let i=1;i<P.length;i++){const A=P[i-1],B=P[i],L=Math.hypot(B[0]-A[0],B[1]-A[1]),a=Math.atan2(B[1]-A[1],B[0]-A[0]),K=pvpKit({x:(A[0]+B[0])/2,y:(A[1]+B[1])/2,a},0),n=Math.max(1,Math.round(L/40)),R=12.5,W3=K.Fr.W3;
  for(let k=0;k<=n;k++)K.rod([-L/2+2+(L-4)*k/n,0,0],[-L/2+2+(L-4)*k/n,0,33],1.8,'#5a4a3c');const M=K.done(33),d=M.draw,m=Math.max(3,Math.round(L/8.5)),st=(L-4)/m,N=16,pt=(j,q)=>{const t=q/N*Math.PI*2;return W3(-L/2+2+st*(j+q/N),Math.cos(t)*R,R+1+Math.sin(t)*R)};
  M.draw=(g_,c,Z,pr)=>{const S=[];for(let j=0;j<m;j++)for(let q=0;q<=N;q++)S.push(pr(...pt(j,q)));const path=()=>{g_.beginPath();S.forEach((p,k)=>k?g_.lineTo(p[0],p[1]):g_.moveTo(p[0],p[1]))};g_.lineJoin='round';
   g_.strokeStyle='rgba(18,16,22,.62)';g_.lineWidth=2.6;path();g_.stroke();d(g_,c,Z,pr);
   for(const h of[17,31]){const p=pr(...W3(-L/2+2,0,h)),q=pr(...W3(L/2-2,0,h));g_.strokeStyle='rgba(18,16,22,.5)';g_.lineWidth=1.8;g_.beginPath();g_.moveTo(p[0],p[1]);g_.lineTo(q[0],q[1]);g_.stroke();g_.strokeStyle='#8f959e';g_.lineWidth=.9;g_.stroke()}
   g_.strokeStyle='#aeb4bd';g_.lineWidth=1.3;path();g_.stroke();g_.fillStyle='#eef2f7';for(let k=1;k<S.length;k+=3)g_.fillRect(S[k][0]-.9,S[k][1]-.9,1.9,1.9);g_.lineJoin='miter'};
  const C=[[-L/2,-R],[L/2,-R],[L/2,R],[-L/2,R]].map(p=>W3(p[0],p[1],0)),X_=C.map(p=>p[0]),Y_=C.map(p=>p[1]);M.bb=[Math.min(...X_)-2,Math.min(...Y_)-2,Math.max(...X_)+2,Math.max(...Y_)+2];M.over=1;hwQueue(g,M,[[-L/2,-7],[L/2,-7],[L/2,7],[-L/2,7]].map(p=>{const q=W3(p[0],p[1],0);return[q[0],q[1]]}))}return 1}
Object.assign(HWPATH,{sandbags:hwSandbags,wire:hwWire});

// lamps that blink in step with their light on the road (f, ph as kit-lighting.js has them)
function hwBlink(M,f,o){const L=M.lamps,s={f,ph:o?cmH(o.x,o.y,9)*6.283:0};Object.defineProperty(M,'lamps',{get(){return cmLtNow(s,performance.now()/1000)<.5?[]:L}});return M}
// ---- ROAD CLOSED: three striped boards on two steel uprights with long feet, sandbags holding them down, the notice on top, an amber lamp blinking on one corner ----
function hwClosed(v){const o=v.o||{},K=pvpKit(v,0),t=String(cmTxt(o.tx,16)||'ROAD CLOSED').toUpperCase(),St='#c9c6ba',Sd='#96938a',
  st=whTx('hw|rcs',122,11,(q,w,h)=>{spR(q,'#f4f1e6',0,0,w,h);q.fillStyle='#e8642a';for(let x=-14;x<w;x+=18){q.beginPath();q.moveTo(x,h);q.lineTo(x+9,h);q.lineTo(x+9+h,0);q.lineTo(x+h,0);q.fill()}spR(q,'rgba(255,255,255,.3)',0,0,w,1);spR(q,'rgba(40,30,26,.25)',0,h-1,w,1);for(let i=0;i<9;i++)spR(q,'rgba(60,44,36,.22)',(i*37)%w,(i*5)%h,5,1)}),
  pl=whTx('hw|rcp|'+t,160,44,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,'#f4f1e6',2,2,w-4,h-4);q.save();q.translate(w/2,h/2+1);q.scale(1,1.4);kpText(q,t,0,0,w-14,21,'#16111c');q.restore()});
 for(const s of[-46,46]){K.box(s-2.4,s+2.4,-15,15,0,3,St,Sd);for(const d of[-1,1])K.rod([s,d*12,3],[s,d*1.4,22],1.8,Sd);K.box(s-2.2,s+2.2,-1.6,1.6,3,s<0?82:76,St,Sd)}K.layer();
 for(const[h0,h1]of[[13,23.5],[31,41.5],[49,59.5]])K.box(-61,61,1.6,3.8,h0,h1,'#fbf8ee','#cfc8b6',{pt:st,nt:whTx('hw|rcb',122,11,(q,w,h)=>{spR(q,'#c8b894',0,0,w,h);for(let x=0;x<w;x+=17)spR(q,'#b3a27c',x,0,1,h)})});
 K.box(-40,40,2,4,60.5,81,'#e8e4d8','#9a958a',{pt:pl});for(const[s,d]of[[-46,-10],[-46,9],[46,10]])hwBag(K,s-9,s+9,d,10,3,7,HWBG[(s+d)&3]);
 // the lamp: its battery box, a round amber lens to the south
 K.layer().box(-50,-42,-2.4,2.6,82,88,'#e8a22a','#b8741a');spDisc(K,-46,2.8,93,6.4,'#8a4a14',null,14);spDisc(K,-46,3,93,5.4,'#ffb43a',null,14);spDisc(K,-47.4,3.2,94.6,1.8,'#fff0c0',null,8);K.F.push(...pvvRod(K.Fr.W3(-46,-1.6,93),K.Fr.W3(-46,2.4,93),11,'#c88a24'));K.hide([[-52,-2],[-40,-2],[-40,3],[-52,3]].map(p=>K.Fr.W3(p[0],p[1],0)),82,99);
 return hwSoft(hwBlink(tpLit(K.done(99),K,[[-46,4,93,'#ffa62a',26]]),'blink',v.o))}

// ---- a work light: a tripod with two lamps in yellow cages on a cross bar, aimed the way the prop is turned; in the dark their beams reach down to the road ----
function hwWork(v){const o=v.o||{},K=pvpKit(v,0),{W3,V3}=K.Fr,Gr='#5a5f69',Y='#e8b830',YD='#a87a1a',HB=86,LC=typeof pcCol=='function'?pcCol(o.c,PKLT):'#fff2c8';
 for(const a of[1.571,3.665,5.76]){const s=Math.cos(a)*17,t=Math.sin(a)*15;K.rod([s,t,0],[s*.12,t*.12,40],2.2,Gr).rod([s*.52,t*.52,18],[0,0,16],1.4,'#4a4e57')}K.rod([0,0,12],[0,0,52],3,'#7a808a').rod([0,0,50],[0,0,HB],2.2,'#9aa0a8').box(-2.4,2.4,-2.4,2.4,49,53,Y,YD).rod([2,1,48],[13,14,1],1,'#1c1d22').rod([13,14,1],[24,17,.6],1,'#1c1d22').rod([-20,0,HB],[20,0,HB],2.6,'#3a3d46').layer();
 // a lamp: a yellow housing leaning down over what it lights, its lens and guard on the front
 const lens=whTx('hw|wl|'+LC,16,12,(q,w,h)=>{spR(q,YD,0,0,w,h);spR(q,'#16111c',1,1,w-2,h-2);spR(q,LC,2,2,w-4,h-4);spR(q,'#ffffff',3,3,w-6,(h-6)*.55);for(const x of[5,10])spR(q,'rgba(40,36,30,.65)',x,1,.9,h-2);spR(q,'rgba(40,36,30,.65)',1,h/2-.4,w-2,.9)}),q=(p,x)=>W3(x,p[0],p[1]),A=[[-3,HB+2],[1,HB+15],[9.5,HB+12],[6,HB-1]];
 for(const s of[-13,13]){const a=s-9,b=s+9,f=(P,n,c)=>K.F.push({P,n,col:c});K.rod([s,0,HB],[s,2,HB+4],2,'#3a3d46');f([q(A[1],a),q(A[1],b),q(A[2],b),q(A[2],a)],V3(0,.33,.94),'#f4cc58');f([q(A[0],b),q(A[0],a),q(A[1],a),q(A[1],b)],V3(0,-.95,.3),YD);f([q(A[0],a),q(A[0],b),q(A[3],b),q(A[3],a)],V3(0,-.3,-.95),'#7a5812');
  for(const[x,d]of[[a,-1],[b,1]])f([q(A[0],x),q(A[3],x),q(A[2],x),q(A[1],x)],V3(d,0,0),'#cf9c26');hwQuad(K,q(A[3],a),q(A[3],b),q(A[2],b),q(A[2],a),V3(0,.965,-.26),Y,lens);
  K.S.push({P:[q(A[1],a),q(A[1],b),q(A[3],b),q(A[3],a)]});K.hide([[a,-3],[b,-3],[b,10],[a,10]].map(p=>W3(p[0],p[1],0)),HB-1,HB+15,A.flatMap(p=>[q(p,a),q(p,b)]))}
 // the beams: a piece of their own (they come down where the stand goes up: in one picture with it the lamps slid while the camera moved), light in the air over all that is in them
 const LT=PVMD&&PVMD.lt,P_=LT&&typeof cmLtP=='function'?cmLtP(LT.t):null,k=P_?P_.lit*Math.max(0,Math.min(1,+LT.a||0)):0,M=tpLit(K.done(HB+15),K,[[-13,9,HB+5,LC,28],[13,9,HB+5,LC,28]]);if(k>.02){const B=pvpKit(v,0);for(const s of[-13,13])B.F.push({P:[W3(s-7,8,HB+2),W3(s+7,8,HB+2),W3(s*1.3+30,112,0),W3(s*1.3-30,112,0)],n:[0,0,1],gl:cmLtRGB(LC).concat(Math.min(.3,.08+k*.26))});const b=B.done(HB+2);b.ov=1;b.ovm=1;b.shadow=()=>{};M.also=[b]}
 return M}

// ---- the searchlight: a big drum in its yoke on a turntable, sweeping to and fro with its beam (kit-lighting.js, 'sweep'); it turns, so it is drawn live ----
function hwSweep(v){const o=v.o||{},K=pvpKit(v,0),Fr=K.Fr,G='#5a6048',GD='#3f4434',S_='#7a808a',LC=typeof pcCol=='function'?pcCol(o.c,PKLT):'#fff2c8',HC=56,ph=cmH(o.x||0,o.y||0,9)*6.283,p0=[v.x,v.y];
 K.box(-15,15,-15,15,0,8,G,GD).layer().box(-11,11,-11,11,8,26,pcSh(G,1.08),GD,{long:whTx('hw|swb',22,18,(q,w,h)=>{spR(q,G,0,0,w,h);spR(q,GD,2,3,8,11);spR(q,'#7d8468',2,3,8,1);for(let y=5;y<13;y+=2)spR(q,'#2a2d22',12,y,8,1);spR(q,'#e0b830',3,h-2,16,1)})}).cyl(10,26,29,'#8a9098',S_,14).layer();
 // its frame for a heading: the yoke, the drum (an eight-sided barrel lying along the beam), the glass
 const parts=a=>{const Q=pvpKit({x:p0[0],y:p0[1],a},0),{W3,V3}=Q.Fr,n=10,R=13.5,ring=(s,r)=>Array.from({length:n},(_,i)=>{const b=(i+.5)/n*6.2832;return[s,Math.cos(b)*r,HC+Math.sin(b)*r]});
  Q.box(-4,4,-17,17,29,32,'#8a9098',S_).box(-3,3,-17.5,-14.5,32,HC+3,'#8a9098',S_).box(-3,3,14.5,17.5,32,HC+3,'#8a9098',S_).layer();
  const R0=ring(-11,9.5),R1=ring(-7,R),R2=ring(8,R),R3=ring(10,R+1.2);for(const[A,B,c]of[[R0,R1,['#6a7056','#4c5240']],[R1,R2,['#737a5e','#565c47']],[R2,R3,['#9aa0a8','#6a6f78']]])for(let i=0;i<n;i++){const j=(i+1)%n,m=(i+1)/n*6.2832;Q.F.push({P:[W3(...A[i]),W3(...B[i]),W3(...B[j]),W3(...A[j])],n:V3(A===R0?-.55:0,Math.cos(m),Math.sin(m)),col:c[i%2]})}
  Q.F.push({P:R0.map(p=>W3(...p)),n:V3(-1,0,0),col:'#3f4434'});for(const s of[-4,1,5])Q.F.push({P:[W3(s,-4,HC+R-.4),W3(s+2,-4,HC+R-.4),W3(s+2,4,HC+R-.4),W3(s,4,HC+R-.4)],n:[0,0,1],col:'#2a2d22'});
  Q.F.push({P:R3.map(p=>W3(...p)),n:V3(1,0,0),col:'#2a2c34'},{P:ring(10.3,R-1).map(p=>W3(...p)),n:V3(1,0,0),col:LC},{P:ring(10.5,R*.55).map(p=>W3(...p)),n:V3(1,0,0),col:'#ffffff'});return Q};
 const now=()=>(v.a+Math.PI/2)+Math.sin((typeof performance!='undefined'?performance.now():0)/2000+ph)*Math.PI/6;
 K.hook((g,pr,c,Z)=>{const a=now(),D=pvvPainter(g,c,Z,pr),sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;D.list(parts(a).F);g.imageSmoothingEnabled=sm;
  // the beam in the air, from the glass down to the road
  const at=(r,w,h)=>pr(p0[0]+Math.cos(a)*r-Math.sin(a)*w,p0[1]+Math.sin(a)*r+Math.cos(a)*w,h),A=at(11,-10,HC+4),B=at(11,10,HC+4),C_=at(330,42,0),D_=at(330,-42,0),e=at(330,0,0),b=at(11,0,HC),gr=g.createLinearGradient(b[0],b[1],e[0],e[1]);gr.addColorStop(0,'rgba(255,248,220,.34)');gr.addColorStop(1,'rgba(255,248,220,0)');g.save();g.globalCompositeOperation='lighter';g.fillStyle=gr;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.lineTo(C_[0],C_[1]);g.lineTo(D_[0],D_[1]);g.closePath();g.fill();g.restore()});
 K.hide(Array.from({length:10},(_,i)=>Fr.W3(Math.cos(i*.6283)*12,Math.sin(i*.6283)*12,0)),29,HC+11);K.S.push({P:[[-11,-14],[11,-14],[11,14],[-11,14]].map(p=>Fr.W3(p[0],p[1],HC+12)),lo:30});const M=K.done(HC+15);M.bb=[v.x-26,v.y-26,v.x+26,v.y+26];
 Object.defineProperty(M,'lamps',{get(){const a=now();return[[p0[0]+Math.cos(a)*11,p0[1]+Math.sin(a)*11,HC,LC,46]]}});return M}

// ---- the camp's flag on its pole: cloth in five folds, the unit's yellow patch ----
function hwFlag(v){const K=pvpKit(v,0),{W3,V3}=K.Fr,H_=132,n=6,FW=38,FH=25,A=['#5a6b3c','#4c5b32'];K.box(-6,6,-6,6,0,4,HWCN[3],HWCN[1]).layer().rod([0,0,4],[0,0,H_*.55],3.4,'#8a9098').rod([0,0,H_*.55],[0,0,H_],2.6,'#9aa0a8').box(-2,2,-2,2,H_,H_+3.4,'#e8c040','#b8922a').rod([1.8,0,20],[1.8,0,H_-3],.7,'#c8c4b8').layer();
 const y=i=>Math.sin(i*1.25)*3.4,z=i=>-i*i*.32;for(let i=0;i<n;i++){const s0=2+i*FW/n,s1=2+(i+1)*FW/n,t0=y(i),t1=y(i+1),d=Math.hypot(s1-s0,t1-t0),nx=-(t1-t0)/d,nt=(s1-s0)/d,q=(s,t,k,h)=>W3(s,t,H_-3+z(k)-h),c=t1>t0?A[1]:A[0];
  for(const sg of[1,-1])K.F.push({P:[q(s0,t0,i,FH),q(s1,t1,i+1,FH),q(s1,t1,i+1,0),q(s0,t0,i,0)],n:V3(nx*sg,nt*sg,0),col:sg>0?c:pcSh(c,.8)});
  if(i>=2&&i<=3)for(const sg of[1,-1])K.F.push({P:[q(s0,t0+.2*sg,i,FH*.68),q(s1,t1+.2*sg,i+1,FH*.68),q(s1,t1+.2*sg,i+1,FH*.32),q(s0,t0+.2*sg,i,FH*.32)],n:V3(nx*sg,nt*sg,0),col:'#e8d070'});
  K.S.push({P:[q(s0,t0,i,FH),q(s1,t1,i+1,FH),q(s1,t1,i+1,0),q(s0,t0,i,0)]});K.hide([W3(s0,t0-.3,0),W3(s1,t1-.3,0),W3(s1,t1+.3,0),W3(s0,t0+.3,0)],H_-FH-2+z(i),H_-4+z(i))}return K.done(H_+4)}

// ---- a cool box: blue, a white lid with a handle, half a sandwich's worth of room for the crew's drinks ----
function hwCooler(v){const K=pvpKit(v,0),B='#2f7ad0',f=whTx('hw|co',28,13,(q,w,h)=>{spR(q,B,0,0,w,h);spR(q,'#4a92e4',0,0,w,2);spR(q,'#1f5aa0',0,h-2,w,2);spR(q,'#e8e8e4',w/2-6,4,12,5);spR(q,'#c83a2e',w/2-4,5.4,8,2);spR(q,'#1f5aa0',2,2,1,h-3);spR(q,'#1f5aa0',w-3,2,1,h-3)});
 K.box(-14,14,-8,8,0,13,B,'#1f5aa0',{long:f,end:whTx('hw|coe',16,13,(q,w,h)=>{spR(q,B,0,0,w,h);spR(q,'#1f5aa0',0,h-2,w,2);spR(q,'#16111c',4,4,8,2)})}).layer().box(-15,15,-9,9,13,17.5,'#f4f4f0','#c8ccd4').layer().box(-7,7,-1.4,1.4,17.5,19,'#c8ccd4','#8a9098');return K.done(19)}
// ---- an ammunition crate: planks with steel corners, rope handles, a stencil on its side, the lid's latches ----
function hwAmmo(v){const K=pvpKit(v,0),G='#5f6640',GD='#454b2e',GL='#737b50',f=whTx('hw|am',34,17,(q,w,h)=>{spR(q,G,0,0,w,h);for(const y of[5.4,11])spR(q,GD,0,y,w,1);spR(q,GL,0,0,w,1);spPix(q,'7.62 MM',w/2+.5,6,'#d8c87a',1,'c');for(const x of[0,w-3])spR(q,'#2c2f22',x,0,3,h);for(const x of[7,w-10]){spR(q,'#8a9098',x,0,3,4);spR(q,'#4a4e57',x+1,2,1,3)}});
 K.box(-17,17,-9,9,0,17,GL,GD,{long:f,end:whTx('hw|ame',18,17,(q,w,h)=>{spR(q,G,0,0,w,h);spR(q,GD,0,5.4,w,1);spR(q,GD,0,11,w,1);for(const x of[0,w-2])spR(q,'#2c2f22',x,0,2,h)})}).layer().box(-17.6,17.6,-9.6,9.6,17,20,'#7f8759',GD,{top:whTx('hw|amt',19,35,(q,w,h)=>{spR(q,'#7a8254',0,0,w,h);for(let x=0;x<w;x+=6.3)spR(q,GD,x,0,.8,h);for(const y of[3,h-6])spR(q,'#666d46',0,y,w,3);spPix(q,'US',w/2,h/2-3,'#4a5032',1,'c')})});
 for(const s of[-18.4,18.4])K.rod([s,-4,11],[s,-2,8],1.4,'#b89a62').rod([s,-2,8],[s,2,8],1.4,'#b89a62').rod([s,2,8],[s,4,11],1.4,'#b89a62');return K.done(20)}
// ---- the army's warning: a red board on two timber posts, its words in white, the sign of a sickness beside them (signboard) ----
function hwQuar(v){const o=v.o||{},K=pvpKit(v,0),C=cmCol(o.c,'#6a1a1a'),t=String(cmTxt(o.tx,30)||'QUARANTINE  TURN BACK').toUpperCase().split(/\s{2,}|\|/).slice(0,2),h0=44,h1=96,W_=134,tx=whTx('hw|qb|'+C+t.join('|'),W_*2,(h1-h0)*2,(q,w,h)=>{q.scale(2,2);w/=2;h/=2;spR(q,'#16111c',0,0,w,h);spR(q,pcSh(C,1.12),1.5,1.5,w-3,h-3);for(const y of[h*.36,h*.68])spR(q,pcSh(C,.7),1.5,y,w-3,1.2);spR(q,pcSh(C,1.4),1.5,1.5,w-3,1.2);
   const b=(x,s)=>{q.save();q.translate(x,h/2+1);q.scale(s,s*1.3);q.fillStyle='#f4d23a';for(let i=0;i<3;i++){q.save();q.rotate(i*2.094);q.beginPath();q.arc(0,-6.2,6,0,7);q.arc(0,-7.6,4.4,0,7,true);q.fill('evenodd');q.restore()}q.fillStyle=pcSh(C,1.12);q.beginPath();q.arc(0,0,2,0,7);q.fill();q.restore()};b(17,1);b(w-17,1);
   t.forEach((s,i)=>{q.save();q.translate(w/2,t.length>1?h*(i?.7:.3):h/2);q.scale(1,1.35);kpText(q,s,0,0,w-66,14,'#f6f2e4','Impact, Arial Black, Arial, sans-serif');q.restore()});for(const[x,l]of[[31,9],[70,6],[98,11]])spR(q,'rgba(246,242,228,.5)',x,h*.42,1.1,l)});
 for(const s of[-52,52])K.box(s-2.8,s+2.8,-4,-.4,0,h1+4,'#7a5636','#4e3620').box(s-5,s+5,-6,3,0,2,'#6a5a44','#4e4232');K.layer().box(-W_/2,W_/2,-.4,2.4,h0,h1,'#8a3a34','#3a1412',{pt:tx,nt:whTx('hw|qbb',W_,52,(q,w,h)=>{spR(q,'#8a6844',0,0,w,h);for(const y of[17,34])spR(q,'#5a4028',0,y,w,1.4)})});for(const s of[-52,52])for(const h of[h0+9,h1-9])K.box(s-1,s+1,2.4,3,h-1,h+1,'#c8ccd4','#8a9098');return hwSoft(K.done(h1+4))}

s2Own('highway',{sbagw:[hwBagWall,8,{b:[-46,-16,46,0],s:1,so:1}],rcbarr:[hwClosed,5,{bs:[[-61,-9,61,1]],s:1,so:1}],worklight:[hwWork,6,{c:[0,-6,9],s:1,so:1}],sweeplight:[hwSweep,14,{b:[-15,-29,15,1],s:1}],mflag:[hwFlag,5,{b:[-6,-11,6,1],s:1}],
 cooler:[hwCooler,8,{b:[-14,-16,14,0],s:1,so:1}],ammo:[hwAmmo,9,{b:[-17,-18,17,0],s:1,so:1}],signboard:[hwQuar,2,{b:[-67,-7,67,2],s:1}]});
// where these lamps' light falls on the road (as OB[k].lt, turned with the prop)
TPLTM[HWID]=Object.assign(TPLTM[HWID]||{},{worklight:[{dx:-9,dy:4,r:270,w:30,a:-6},{dx:9,dy:4,r:270,w:30,a:6}],sweeplight:[{dx:0,dy:0,r:520,w:7,sw:30}],rcbarr:[{dx:-46,dy:2,r:46,i:.9,f:'blink',c:'#ffa62a'}],gantry:[{dx:0,dy:-262,r:104,i:.6},{dx:0,dy:-86,r:104,i:.6}],bbwest:[{dx:0,dy:14,r:150,i:.5,c:'#ffe2a8'}],bbarmy:[{dx:0,dy:14,r:150,i:.5,c:'#ffe2a8'}]});

// ================= vehicles =================
// Cars as whWagon and pvvCar build them (a body profile pushed out, a narrower cabin on it), with what those leave out: smashed fronts, broken glass, burnt out, on their
// roof. C: L, W, R (wheel radius), hb (the body's bottom), Pb (the body's side from the back), E (its edges: rear, hood, front), Pc (the cabin's), cE (its roof and
// windscreen), win (its pillars [share of its length, width]), wh (axles from each end), doors, bed (a pickup's load bed: its edge), tint, rails, deco(q, u, side): paint on the sides
const HWCAR={sedan:{L:80,W:36,R:8,hb:9,Pb:[[0,9],[0,21],[1.5,24],[4,25.5],[18,26],[60,26.5],[74,25],[78.5,23],[80,20],[80,9]],E:{rear:0,hood:[3,5],front:8},Pc:[[21,26],[30,36.5],[33,38],[51,38],[54,36.5],[63,26.5]],cE:{roof:2,ws:4},win:[[.5,2.2]],wh:[15,15],doors:[42],chrome:1},
 pickup:{L:94,W:40,R:9.5,hb:11,Pb:[[0,11],[0,30],[1,31],[44,31],[46,31.5],[48,32],[72,32],[84,30.5],[92,29],[94,26],[94,11]],E:{rear:0,hood:[6,7],front:9},Pc:[[48,32],[50.5,44],[53,45.5],[62,45.5],[64.5,44],[72,32]],cE:{roof:2,ws:4},win:[[.3,2.2]],wh:[17,18],doors:[71],bed:2,chrome:1},
 suv:Object.assign({},WHSUV),van:Object.assign({},WHVAN,{win:[[.72,2.4],[.32,40]]})};
const HWGL='#a6d4ee';
// a cracked windscreen: a web of lines from where a head or a stone hit it; k: more broken (a hole)
function hwCrack(w,h,k,sd,bl){return whTx('hw|ck|'+w+'|'+h+'|'+k+'|'+sd+(bl?'b':''),w,h,(q,W_,H_)=>{spR(q,PVVO,0,0,W_,H_);spR(q,bl?'#120f11':HWGL,1.5,1,W_-3,H_-2);if(bl){spR(q,'rgba(120,104,92,.35)',2,H_-3,W_-4,1);return}spR(q,'rgba(255,255,255,.3)',4,2,W_/3,1);const r=i=>pvHash(i,sd,881),cx=W_*(.3+r(1)*.4),cy=H_*(.35+r(2)*.3);
  if(k){q.fillStyle='#16131a';q.beginPath();for(let i=0;i<9;i++){const a=i/9*6.283,l=(i%2?.55:1)*(H_*.44)*(.8+r(i+30)*.5);i?q.lineTo(cx+Math.cos(a)*l*1.7,cy+Math.sin(a)*l):q.moveTo(cx+Math.cos(a)*l*1.7,cy+Math.sin(a)*l)}q.closePath();q.fill()}
  q.strokeStyle='rgba(255,255,255,.85)';q.lineWidth=.9;q.beginPath();for(let i=0;i<9;i++){const a=i/9*6.283+r(i+3)*.5,l=W_*(.22+r(i+12)*.34);q.moveTo(cx,cy);q.lineTo(cx+Math.cos(a)*l*.5+(r(i+50)-.5)*2,cy+Math.sin(a)*l*.3);q.lineTo(cx+Math.cos(a)*l,cy+Math.sin(a)*l*.55)}q.stroke();q.strokeStyle='rgba(255,255,255,.45)';q.lineWidth=.7;for(const m of[3,6]){q.beginPath();q.ellipse(cx,cy,m*1.6,m*.8,0,0,7);q.stroke()}})}
// soot, rust and ash over a burnt-out body's picture
function hwChar(q,w,h,sd){for(let i=0;i<w*h/16;i++){const r=k=>pvHash(i,sd+k,663);spR(q,['rgba(12,10,10,.5)','rgba(128,82,54,.55)','rgba(170,160,150,.3)','rgba(70,46,34,.6)'][Math.floor(r(1)*4)],Math.floor(r(2)*w),Math.floor(r(3)*h),1+Math.floor(r(4)*4),1+Math.floor(r(5)*2))}}
function hwCar(v,C){const{L,W,R:R0,hb:HB}=C,burn=!!v.burn,dmg=!!v.dmg||burn,lw=burn?3:0,R=burn?R0-2.6:R0,hb=HB-lw,sd=Math.abs(Math.round(v.x*3+v.y))%997,rr=k=>pvHash(sd,k,517),col=burn?'#4a423e':cmCol(v.c,C.col||'#8a8f96'),dk=pvvHx(col,.78),Fr=pvvFrame(v.x,v.y,[Math.cos(v.a),Math.sin(v.a)],L),{W3,V3}=Fr,CH=burn?'#5a4a40':'#b8bcc2';
 const Pc=C.Pc.map(p=>[p[0],p[1]-lw]),c0=Pc[0][0],c1=Pc[Pc.length-1][0],CT=Math.max(...Pc.map(p=>p[1])),CB=Pc[0][1],CW=W/2-2.5;let Pb=C.Pb.map(p=>[p[0],p[1]-lw]),E=C.E;
 // the smashed front: the bonnet buckled up behind the bumper, the grille pushed in
 const h0=Pb[C.E.hood[C.E.hood.length-1]][1],x0=Math.max(c1-1,L-24),ln=L-x0;if(dmg&&!burn){const k=Pb.findIndex(p=>p[0]>x0+.01);Pb=Pb.slice(0,k).concat([[x0,h0],[x0+ln*.4,h0+3.4],[x0+ln*.62,h0-1],[L-6.6,h0-2.4],[L-3.6,h0-8],[L-6.8,hb+4.5],[L-4,hb]]);E={rear:C.E.rear,hood:C.E.hood.filter(i=>i<k-1).concat([k,k+1,k+2]),front:k+4}}
 const HT=Math.max(...Pb.map(p=>p[1])),key=['hw|car',C.L,C.bed||0,C.id||'',col,burn?1:0,dmg?sd:0].join('|');
 const side=sg=>whTx(key+'s'+sg,L,HT,(q,w,h)=>{const u=z=>HT-z;spR(q,col,0,0,w,h);spR(q,'rgba(255,255,255,.12)',0,u(h0+.2),w,1);spR(q,dk,0,u(hb+3),w,3);q.fillStyle=PVVO;for(const x of C.doors||[]){q.fillRect(x,u(h0-.5),1,h0-hb-2);}q.fillStyle=dk;for(const x of C.doors||[])q.fillRect(x+4,u(h0-6),4,1);if(C.bed){q.fillStyle=dk;q.fillRect(2,u(29),40,1)}if(C.deco)C.deco(q,u,sg);
   if(!burn){spR(q,'#d8403a',0,u(h0-4),2,4);spR(q,'#ffa040',w-2,u(h0-8),2,2)}
   if(burn)hwChar(q,w,h,sd+sg);else if(dmg){// dents, scraped paint, bare metal at the front wing
    for(let i=0;i<4;i++){const x=L-34+rr(i+sg)*24;spR(q,'rgba(20,16,20,.34)',x,u(h0-3-rr(i+9)*8),6+rr(i+4)*7,2);spR(q,'rgba(222,226,232,.5)',x+1,u(h0-4-rr(i+9)*8),4+rr(i+5)*5,1)}spR(q,'rgba(20,16,20,.3)',L-20,u(h0),18,5);spR(q,'rgba(226,230,236,.45)',8+rr(20)*18,u(h0-7),16,1)}});
 const rh=Pb[E.rear+1][1]-hb,rear=whTx(key+'r',W,rh,(q,w,h)=>{spR(q,col,0,0,w,h);if(!burn){spR(q,'#d8403a',1,0,5,Math.min(6,h-4));spR(q,'#d8403a',w-6,0,5,Math.min(6,h-4));spR(q,'#ff8a78',2,1,2,2);spR(q,'#ff8a78',w-5,1,2,2);spR(q,'#e8e2d0',w/2-5,h-7,10,4);spR(q,PVVO,w/2-3,h-6,6,1)}spR(q,dk,0,h-2,w,2);if(C.barn)spR(q,PVVO,w/2,0,1,h-3);if(burn)hwChar(q,w,h,sd+5)});
 const front=whTx(key+'f',W,14,(q,w,h)=>{spR(q,dmg&&!burn?dk:col,0,0,w,h);spR(q,PVVO,9,1,w-18,h-3);for(let y=2;y<h-3;y+=2)spR(q,burn?'#2a2422':'#55585f',10,y,w-20,1);for(const x of[2,w-8]){spR(q,'#16131a',x,1,6,5);if(!burn&&!(dmg&&x>9)){spR(q,'#f2e6b0',x,1,6,4);spR(q,'#fffbe0',x+1,2,2,2)}else if(!burn){spR(q,'#9aa8b4',x+1,2,2,1);spR(q,'#c8d4dc',x+4,4,1,1)}}if(burn)hwChar(q,w,h,sd+6);else if(dmg){spR(q,'rgba(16,13,18,.6)',w*.4,0,w*.34,h);spR(q,'#8a9098',w*.45,3,8,1);spR(q,'#8a9098',w*.5,7,6,1)}});
 const lid=k=>whTx(key+'h'+k,W,14,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,'rgba(0,0,0,.14)',6,0,1,h);spR(q,'rgba(0,0,0,.14)',w-7,0,1,h);spR(q,'rgba(255,255,255,.12)',9,2,w-18,1);if(burn)hwChar(q,w,h,sd+7);else if(k){spR(q,'rgba(18,14,20,.4)',5,h-4,w-10,4);spR(q,'rgba(230,234,240,.4)',10,5,9,1)}});
 const bed=C.bed!=null&&whTx(key+'b',W,43,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,'#2a2a30',2,2,w-4,h-3);for(let x=5;x<w-4;x+=6)spR(q,'#3a3a42',x,3,2,h-5);spR(q,'rgba(0,0,0,.35)',2,h-4,w-4,2);if(burn)hwChar(q,w,h,sd+8)});
 const ET={[E.rear]:{tex:rear,vert:1},[E.front]:{tex:front,vert:1}};for(const i of E.hood)ET[i]={tex:lid(dmg&&!burn&&Pb[i][0]>=x0-1?1:0)};if(dmg&&!burn)ET[E.front-1]={col:dk};if(bed)ET[C.bed]={tex:bed};
 const WH=[C.wh[0],L-C.wh[1]],body=pvvExtrude(Fr,Pb,-W/2,W/2,{tex:side(1),body:col},ET);for(const F of body)if(F.side){F.tex=side(F.side);F.O=W3(0,F.side*W/2,HT);F.holes=pvvArches(Fr,WH,R,hb,F.side*W/2)}
 // the cabin: which of its side windows are broken in
 const cabSide=sg=>whTx(key+'c'+sg,c1-c0,CT-CB,(q,w,h)=>{spR(q,col,0,0,w,h);const mx=Pc.reduce((a,p)=>a+p[0],0)/Pc.length-c0,my=CT-Pc.reduce((a,p)=>a+p[1],0)/Pc.length,path=()=>{q.beginPath();Pc.forEach((p,i)=>{const x=p[0]-c0,y=CT-p[1],X_=x+(mx-x)*.17,Y_=y+(my-y)*.28;i?q.lineTo(X_,Y_):q.moveTo(X_,Y_)});q.closePath()};
   q.fillStyle=burn?'#120f11':HWGL;path();q.fill();if(!burn&&dmg){const b=rr(40+sg)<.5?0:1,cut=(C.win[0]||[.5])[0]*w,a=b?cut:0,e=b?w:cut;q.save();path();q.clip();spR(q,'#1a171d',a,0,e-a,h);q.fillStyle='#d4ecf8';for(let i=0;i<5;i++){const x=a+(e-a)*(i+.5)/5;q.beginPath();q.moveTo(x-2.4,h);q.lineTo(x+rr(i)*2-1,h-3-rr(i+7)*3);q.lineTo(x+2.4,h);q.fill()}q.restore()}
   q.fillStyle=col;for(const[f,wd]of C.win||[])q.fillRect(w*f-wd/2,0,wd,h);if(C.tint&&!burn){q.fillStyle='rgba(20,24,34,.45)';q.fillRect(0,0,w*C.tint,h)}if(burn)hwChar(q,w,h*.4,sd+11)});
 const pane=whTx('hw|pane'+(burn?'b':'')+W,W-5,12,(q,w,h)=>{spR(q,PVVO,0,0,w,h);spR(q,burn?'#120f11':HWGL,1.5,1,w-3,h-2);if(!burn)spR(q,'rgba(255,255,255,.3)',4,3,w/3,1)});
 const roofT=whTx(key+'t',W-5,60,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,'rgba(255,255,255,.12)',3,2,w-6,h-4);if(C.rails){spR(q,'#2a2a30',2,4,2,h-8);spR(q,'#2a2a30',w-4,4,2,h-8)}if(burn)hwChar(q,w,h,sd+12)});
 const cab=pvvExtrude(Fr,Pc,-CW,CW,{tex:cabSide(1),body:col},{0:{tex:C.rearGlass===false?roofT:pane},[C.cE.roof]:{tex:roofT},[C.cE.ws]:{tex:dmg?hwCrack(W-5,12,burn||rr(3)<.4,sd%7,burn):pane}});for(const F of cab)if(F.side){F.tex=cabSide(F.side);F.O=W3(c0,F.side*CW,CT)}
 const EX=[],rod=(a,b,w,c)=>EX.push(...pvvRod(W3(...a),W3(...b),w,c));
 if(dmg&&!burn){// the bonnet itself, folded and sprung open, the dark engine under it; what is left of the bumper
  const m=x0+ln*(.42+rr(50)*.1),k0=6+rr(51)*5,k1=6+rr(52)*5,e=x0+ln*.86,w=W/2-4.5,A=[[x0+1,-w,h0+.8],[x0+1,w,h0+.8]],B=[[m,-w+1,h0+k0],[m,w-1,h0+k1]],D=[[e,-w-1,h0+1.4],[e,w,h0+2.2]],f=(P,n,c)=>EX.push({P:P.map(p=>W3(...p)),n:V3(...n),col:c});
  f([[x0+3,-w+2,h0],[m,-w+2,h0+k0-1.4],[e-1,-w+2,h0]],[0,-1,0],'#16131a');f([[x0+3,w-2,h0],[m,w-2,h0+k1-1.4],[e-1,w-2,h0]],[0,1,0],'#16131a');f([A[0],A[1],B[1],B[0]],[-.42,0,.9],pvvHx(col,1.06));f([B[0],B[1],D[1],D[0]],[.5,0,.86],col);f([B[0],B[1],[m+.4,w-1,h0+k1-1.2],[m+.4,-w+1,h0+k0-1.2]],[1,0,0],'#c8ccd4');
  const b=rr(53)<.5?-1:1;rod([L-5,-b*(W/2-1),hb+3],[L-1.4,b*3,hb+1.6],4.4,'#33343b');rod([L-1.4,b*3,hb+1.6],[L+3,b*(W/2+2),2.2],4.2,'#3f4048')}
 const B_=pvvBox,G=[[W3(0,0,hb),V3(-1,0,0),B_(Fr,-1.5,.8,-W/2+1,W/2-1,hb-2,hb+4,C.chrome?CH:'#2a2a30',pvvHx(CH,.8))]];if(!dmg)G.push([W3(L,0,hb),V3(1,0,0),B_(Fr,L-.8,L+1.5,-W/2+1,W/2-1,hb-2,hb+4,C.chrome?CH:'#2a2a30',pvvHx(CH,.8))]);
 for(const sg of[1,-1])if(!burn&&!(dmg&&sg==(rr(60)<.5?1:-1)))G.push([W3(c1-3,sg*W/2,CB),V3(0,sg,0),[...B_(Fr,c1-4,c1-2.5,sg>0?W/2-2:-W/2-2,sg>0?W/2+2:-W/2+2,CB+1,CB+2,'#2a2a30','#2a2a30'),...B_(Fr,c1-4.5,c1-2,sg>0?W/2+1:-W/2-3,sg>0?W/2+3:-W/2-1,CB+1.5,CB+5,col,dk)]]);
 const TP=C.top?C.top(v,Fr,CT):null,back=dmg?6:0;
 return{L,W,H:CT+1+(TP?TP.h:0),vl:burn?null:{Fr,L:L-back,W,hf:Pb[C.E.rear+1][1]-4,hr:h0-4},draw:(g,c,Z,pr)=>{const D=pvvPainter(g,c,Z,pr),sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
  if(burn)hwRims(D,g,Fr,W,WH,R,hb,c);else D.wheels(Fr,W,WH,R,hb);D.fixed(G.map(([p,n,F])=>[p,n,()=>D.list(F)]),false);D.list(body);D.list(cab);if(EX.length)D.list(EX);if(TP)D.list(TP.F);D.fixed(G.map(([p,n,F])=>[p,n,()=>D.list(F)]),true);g.imageSmoothingEnabled=sm}}}
// bare rims where the tyres burnt off
function hwRims(D,g,Fr,W,WH,R,hb,c){const near=(c.x-Fr.W3(0,0,0)[0])*Fr.l[0]+(c.y-Fr.W3(0,0,0)[1])*Fr.l[1]>0?1:-1,disc=(s,t,r,z,col)=>{g.fillStyle=col;g.beginPath();for(let i=0;i<=18;i++){const a=i/18*6.2832,p=D.P3(Fr.W3(s+Math.cos(a)*r,t,z+Math.sin(a)*r));i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.closePath();g.fill()};
 for(const s of WH){const t=near*(W/2-.4),r=R+2;g.fillStyle='rgba(10,8,9,.95)';g.beginPath();for(let i=0;i<=14;i++){const a=i/14*Math.PI,p=D.P3(Fr.W3(s+Math.cos(a)*r,t,R+Math.sin(a)*r));i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}const a=D.P3(Fr.W3(s-r,t,Math.min(hb,R))),b=D.P3(Fr.W3(s+r,t,Math.min(hb,R)));g.lineTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.closePath();g.fill();
  disc(s,near*(W/2-1.4),R,R,'#4a3e38');disc(s,near*(W/2-1),R*.72,R,'#6a564a');disc(s,near*(W/2-.8),R*.4,R,'#241e1c')}}

// ---- a pickup on its roof: wheels in the air, the frame, axles, exhaust and drive shaft where the sky should be, the cab crushed under it ----
function hwFlipped(v){const L=94,W=40,col=cmCol(v.c,'#8a8f96'),dk=pvvHx(col,.72),K=pvpKit(v,L),{W3,V3}=K.Fr,H0=17,H1=33,G='#2a2a30',S_='#55585f',key='hw|fl|'+col;
 // the crushed cab on the ground, broken glass round it
 twExtr(K,[[46,0],[49,H0],[74,H0],[70,0]],-W/2+4,W/2-4,[dk,G,dk,dk],dk,'t');for(const sg of[-1,1])K.F.push({P:[[49.6,2],[51.6,13],[71,13],[68.4,2]].map(p=>W3(p[0],sg*(W/2-3.8),p[1])),n:V3(0,sg,0),col:'#17141a'},{P:[[58.6,1],[60.6,1],[61.2,14],[59.4,14]].map(p=>W3(p[0],sg*(W/2-3.6),p[1])),n:V3(0,sg,0),col:dk},{P:[[62,2],[64,2],[63,7]].map(p=>W3(p[0],sg*(W/2-3.5),p[1])),n:V3(0,sg,0),col:HWGL});
 K.layer();
 // the body, upside down: its sides, the bed's rim down, and its belly
 const sd=sg=>whTx(key+'s'+sg,L,H1-6,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,dk,0,0,w,3);spR(q,'rgba(0,0,0,.18)',0,h-4,w,4);spR(q,PVVO,48,2,1,h-3);spR(q,PVVO,72,2,1,h-3);spR(q,dk,58,h-10,5,1);spR(q,'#d8403a',0,h-10,2,6);spR(q,'#ffa040',w-2,h-9,2,3);for(const[x,l]of[[8,18],[30,12],[78,10]]){spR(q,'rgba(226,230,236,.5)',x,7,l,1);spR(q,'rgba(20,16,20,.35)',x+3,9,l,1)}
   for(const s of[17,L-18]){q.fillStyle='#141118';q.beginPath();q.arc(sg>0?s:w-s,-1,11.5,0,Math.PI);q.fill()}}),
  belly=whTx(key+'u',W,L,(q,w,h)=>{spR(q,G,0,0,w,h);spR(q,'#1c1a20',2,2,w-4,h-4);spR(q,S_,8,0,3,h);spR(q,S_,w-11,0,3,h);for(const y of[4,26,52,74,90])spR(q,'#44474e',8,y,w-16,2.6);for(let i=0;i<30;i++)spR(q,i%3?'rgba(120,78,48,.45)':'rgba(150,146,140,.25)',(i*13)%(w-3),(i*29)%(h-3),2+i%3,1+i%2)});
 const T=[[0,-W/2],[L,-W/2],[L,W/2],[0,W/2]];hwQuad(K,W3(0,W/2,6),W3(L,W/2,6),W3(L,W/2,H1),W3(0,W/2,H1),V3(0,1,0),col,sd(1));hwQuad(K,W3(L,-W/2,6),W3(0,-W/2,6),W3(0,-W/2,H1),W3(L,-W/2,H1),V3(0,-1,0),col,sd(-1));
 K.F.push({P:[W3(0,-W/2,6),W3(0,W/2,6),W3(0,W/2,H1),W3(0,-W/2,H1)],n:V3(-1,0,0),col:dk},(f=>{const t=whTx(key+'n',W,H1-8,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,'#b8bcc2',6,9,w-12,9);for(let y=10;y<17;y+=2)spR(q,'#4a4e57',7,y,w-14,1);for(const x of[1,w-7]){spR(q,'#16131a',x,9,6,8);spR(q,x<9?'#f2e6b0':'#2a2830',x+.8,10,4.4,6)}spR(q,dk,0,0,w,3)});return Object.assign(f,{tex:t,O:W3(L,W/2,H1),Ua:V3(0,-1,0),Va:[0,0,-1]})})({P:[W3(L,W/2,8),W3(L,-W/2,8),W3(L,-W/2,H1),W3(L,W/2,H1)],n:V3(1,0,0),col:'#3a3d44'}),{P:T.map(p=>W3(p[0],p[1],H1)),n:[0,0,1],col:G,tex:belly,O:W3(0,-W/2,H1),Ua:V3(0,1,0),Va:V3(1,0,0)});
 K.box(-2,.6,-W/2+1,W/2-1,25,31,'#b8bcc2','#8a9098').box(L-.6,L+2,-W/2+1,W/2-1,25,31,'#b8bcc2','#8a9098');K.hide(T.map(p=>W3(p[0],p[1],0)),4,H1);K.S.push({P:T.map(p=>W3(p[0],p[1],H1)),lo:0});
 // under it, now on top: axles, springs, the drive shaft, gearbox, tank and exhaust
 K.layer();for(const s of[17,L-18]){K.rod([s,-W/2+4,H1+2.4],[s,W/2-4,H1+2.4],3.2,'#6a6e76');K.box(s-4.5,s+4.5,-4.5+(s>40?0:1),4.5,H1,H1+5.4,'#7a7f88','#4a4e57')}K.box(56,70,-6,6,H1,H1+5,'#6a6e76','#4a4e57').rod([21,.5,H1+2.6],[57,.5,H1+2.6],2.4,'#9aa0a8').box(30,48,6,15,H1,H1+4.4,'#4a4640','#33302c').rod([62,-9,H1+1.6],[34,-10,H1+1.6],2,'#8a6a50').box(20,34,-14.5,-7.5,H1,H1+4,'#8d8f94','#5a5e66').rod([20,-11,H1+2],[4,-13,H1+1.6],2,'#8a6a50');
 for(const sg of[-1,1])K.rod([8,sg*10.5,H1+1],[27,sg*10.5,H1+1.2],2,'#5a4a40');
 // its four wheels in the air
 K.layer();for(const s of[17,L-18])for(const sg of[-1,1]){const a=sg*(W/2-7),b=sg*(W/2+.5);whWheel(K,s,Math.min(a,b),Math.max(a,b),9.5,H1+3,sg,'#1b191d','#9aa0a8',16)}
 return K.done(H1+13)}

// ---- the army's off-roader (hmv): wide and low, a slanted back, a flat bonnet with its air intake, seven slots in its grille, a gun on a ring in the roof, packs and cans
// tied on behind ----
function hwHmv(v){const L=98,W=48,R=11.5,hb=14,col=cmCol(v.c,'#6a7056'),dk=pcSh(col,.74),lt=pcSh(col,1.14),Fr=pvvFrame(v.x,v.y,[Math.cos(v.a),Math.sin(v.a)],L),{W3,V3}=Fr,key='hw|hmv|'+col,BK='#1d1e1a',GL='#7f9aa2',WH=[19,L-19],
  Pb=[[0,14],[0,36],[1.4,38],[58,38],[64,38],[92,34],[97,31],[98,28],[98,15]],HT=38;
 const side=sg=>whTx(key+'s'+sg,L,HT,(q,w,h)=>{const u=z=>HT-z;spR(q,col,0,0,w,h);spR(q,lt,0,0,60,1);spR(q,dk,0,u(18),w,4);
   // two doors with their pressed cross ribs, handles and hinges; the wing's louvre, the unit's number, the marker lamps
   for(const x of[31,47]){spR(q,BK,x,u(37.4),1,21);spR(q,BK,x+15,u(37.4),1,21);spR(q,BK,x,u(17),16,1);q.strokeStyle=dk;q.lineWidth=1.3;q.beginPath();q.moveTo(x+3,u(34));q.lineTo(x+13,u(20));q.moveTo(x+13,u(34));q.lineTo(x+3,u(20));q.stroke();spR(q,BK,x+3,u(35.6),4,1.4);spR(q,'#8a9098',x+3,u(35.6),3,.7)}
   for(let i=0;i<4;i++)spR(q,BK,66+i*2.4,u(33),1.3,6);spR(q,'#ffa040',w-3,u(29),2.4,2.4);spR(q,'#d8403a',.4,u(33),2,4);if(sg>0)spPix(q,'A13',10,u(34),'#d9d6bd',1);else{q.save();q.translate(L,0);q.scale(-1,1);spPix(q,'A13',L-22,u(34),'#d9d6bd',1);q.restore()}
   // dust thrown up behind the wheels
   for(let i=0;i<46;i++)spR(q,'rgba(168,140,98,'+(.16+(i%3)*.1)+')',(i*37)%w,u(15+((i*13)%9)),1+i%3,1)}),
  front=whTx(key+'f',W,14,(q,w,h)=>{spR(q,dk,0,0,w,h);spR(q,col,1,1,w-2,h-3);for(let i=0;i<7;i++)spR(q,BK,14.5+i*2.8,1.6,1.7,8.6);for(const x of[4,w-11]){q.fillStyle=BK;q.beginPath();q.arc(x+3.5,5.4,4,0,7);q.fill();q.fillStyle='#f2e6b0';q.beginPath();q.arc(x+3.5,5.4,2.9,0,7);q.fill();spR(q,'#fffbe0',x+2,4,2,1.4)}spR(q,'#ffa040',1,10,3,2);spR(q,'#ffa040',w-4,10,3,2)}),
  hood=whTx(key+'h',W,29,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,lt,0,0,1.4,h);spR(q,lt,w-1.4,0,1.4,h);spR(q,BK,11,3,w-22,8);for(let y=4;y<10;y+=2)spR(q,'#4a4d42',12,y,w-24,1);spR(q,dk,9,14,1,h-16);spR(q,dk,w-10,14,1,h-16);spR(q,dk,w/2-.5,13,1,h-14);for(const x of[5,w-8])spR(q,BK,x,h-7,3,4)}),
  rear=whTx(key+'r',W,24,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,dk,2,2,w-4,h-4);spR(q,col,3,3,w-6,h-6);for(const x of[2,w-7]){spR(q,BK,x,8,5,7);spR(q,'#d8403a',x+1,9,3,3);spR(q,'#ffa040',x+1,12.4,3,1.8)}spR(q,BK,w/2-4,h-5,8,3)}),
  body=pvvExtrude(Fr,Pb,-W/2,W/2,{tex:side(1),body:col},{0:{tex:rear,vert:1},4:{tex:hood},5:{tex:hood},7:{tex:front,vert:1},3:{col:lt}});for(const F of body)if(F.side){F.tex=side(F.side);F.O=W3(0,F.side*W/2,HT);F.holes=pvvArches(Fr,WH,R,hb,F.side*W/2)}
 // the cabin
 const Pc=[[4,38],[24,54],[58,54],[65.5,38]],CW=20.5,cs=sg=>whTx(key+'c'+sg,62,16,(q,w,h)=>{spR(q,col,0,0,w,h);const X_=x=>x-4;for(const[a,b,c,d]of[[29,43.6,43.6,27.6],[46.4,57,61,46.4]]){q.fillStyle=BK;q.beginPath();q.moveTo(X_(a)-1,2.4);q.lineTo(X_(b)+1,2.4);q.lineTo(X_(c)+1,13.6);q.lineTo(X_(d)-1,13.6);q.closePath();q.fill();q.fillStyle=GL;q.beginPath();q.moveTo(X_(a)+.2,3.6);q.lineTo(X_(b)-.2,3.6);q.lineTo(X_(c)-.4,12.6);q.lineTo(X_(d)+.4,12.6);q.closePath();q.fill();spR(q,'rgba(255,255,255,.32)',X_(a)+1.4,4.4,5,1.2)}spR(q,dk,0,h-1.6,w,1.6)}),
  ws=whTx(key+'w',CW*2,17,(q,w,h)=>{spR(q,col,0,0,w,h);for(const x of[2,w/2+1]){spR(q,BK,x,2,w/2-3,h-5);spR(q,GL,x+1,3,w/2-5,h-7);spR(q,'rgba(255,255,255,.35)',x+3,4,5,1.4);spR(q,BK,x+5,h-6,9,1)}}),
  bk=whTx(key+'b',CW*2,26,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,dk,3,2,w-6,h-4);spR(q,col,4,3,w-8,h-6);for(const x of[10,w-11])spR(q,dk,x,3,1,h-6)}),rf=whTx(key+'t',CW*2,34,(q,w,h)=>{spR(q,lt,0,0,w,h);spR(q,dk,0,0,w,1);spR(q,dk,0,h-1,w,1);for(const x of[7,w-8])spR(q,col,x,1,1,h-2)}),
  cab=pvvExtrude(Fr,Pc,-CW,CW,{tex:cs(1),body:col},{0:{tex:bk},1:{tex:rf},2:{tex:ws}});for(const F of cab)if(F.side){F.tex=cs(F.side);F.O=W3(4,F.side*CW,54)}
 // on the roof: the ring, the gunner's shields, the heavy gun looking ahead, its ammunition box
 const p=W3(41,0,0),T=pvpKit({x:p[0],y:p[1],a:v.a},0);T.ring(8.4,11.6,54,57,'#565b48','#3c4033',0,Math.PI*2,16,'#23261d').layer();T.disc(8.4,54.3,'#14150f',16);T.layer().box(-9,-5,-6,6,54,60,'#3c4033','#2c2f26').rod([0,0,56],[0,0,63],3,'#3a3d38').box(-8,9,-2.2,2.2,62,66.4,'#33363a','#22242a').rod([9,0,64.4],[33,0,64.4],1.9,'#2a2c32').rod([13,0,64.4],[24,0,64.4],3,'#3a3d44').rod([-8,-2.4,65],[-12,-2.4,64],1.4,'#22242a').rod([-8,2.4,65],[-12,2.4,64],1.4,'#22242a').box(-3,4,2.6,7,60,65,'#5f6640','#454b2e');
 T.layer();for(const sg of[-1,1])T.box(9.4,10.8,sg>0?3:-13,sg>0?13:-3,57,70,lt,dk);
 // behind: a spare can on the tail, packs strapped on the sloping back, the whip aerial, the bumper with its hooks
 const E=pvpKit(v,L),Cn=pvpKit(v,L);Cn.box(-5.4,-.6,-19,-8,21,37,'#5f6640','#454b2e',{end:whTx('hw|can',11,16,(q,w,h)=>{spR(q,'#565d3a',0,0,w,h);q.strokeStyle='#3c4128';q.lineWidth=1.2;q.strokeRect(1.5,2,w-3,h-4);q.beginPath();q.moveTo(2,3);q.lineTo(w-2,h-3);q.moveTo(w-2,3);q.lineTo(2,h-3);q.stroke()})}).box(-3.8,-.4,-3,17,16,20,'#2a2c26','#1d1e1a');
 E.box(6,16,-15.5,-1.5,42,51,'#8a7a52','#65593a').box(5,15,2,16,41,49.4,'#6c6248','#4e4634').rod([5,-8.4,51.2],[17,-8.4,52],1,'#3a3224').rod([4,9,49.6],[16,9,50.4],1,'#3a3224').rod([2,19.6,38],[-9,22,104],.9,'#2a2c26');const EM=E.done(104),TM=T.done(71);
 const B_=pvvBox,G=[[W3(0,0,15),V3(-1,0,0),[...B_(Fr,-1.6,.6,-W/2+2,W/2-2,14,18,BK,BK),...Cn.F]],[W3(L,0,15),V3(1,0,0),[...B_(Fr,L-.6,L+3,-W/2+1,W/2-1,14,20,'#3a3d33','#2a2c24'),...B_(Fr,L+3,L+5,-13,-9,15,18,'#8a9098','#5a5e66'),...B_(Fr,L+3,L+5,9,13,15,18,'#8a9098','#5a5e66')]],
  ...[1,-1].map(sg=>[W3(64,sg*W/2,42),V3(0,sg,0),[...B_(Fr,63,64.4,sg>0?CW:-W/2-3,sg>0?W/2+3:-CW,42,43.4,BK,BK),...B_(Fr,62.4,65,sg>0?W/2:-W/2-5,sg>0?W/2+5:-W/2,41,50,dk,BK)]])];
 return{L,W,H:71,zt:104,BX:T.BX.concat(E.BX),RX:T.RX.concat(E.RX),vl:{Fr,L,W,hf:25,hr:28},draw:(g,c,Z,pr)=>{const D=pvvPainter(g,c,Z,pr),sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;D.wheels(Fr,W,WH,R,hb);D.fixed(G.map(([a,n,F])=>[a,n,()=>D.list(F)]),false);D.list(body);D.list(cab);EM.draw(g,c,Z,pr);TM.draw(g,c,Z,pr);D.fixed(G.map(([a,n,F])=>[a,n,()=>D.list(F)]),true);g.imageSmoothingEnabled=sm}}}

// ---- the army's lorry (mtruck): a long bonnet between flat wings, a square cab, the load bed under its canvas on five bows, twin axles behind ----
function hwLorry(v){const L=170,W=50,col=cmCol(v.c,'#5f6650'),dk=pcSh(col,.72),lt=pcSh(col,1.16),cv=pcSh(pvMix(col,'#7a7350',.45),1.04),K=pvpKit(v,L),{W3,V3}=K.Fr,key='hw|mt|'+col,BK='#1d1e1a',GL='#7f9aa2',R=13;
 // the frame and what hangs under it; the wheels
 K.box(4,164,-9,9,17,25,'#2c2e28','#1f201c').box(92,112,-24,-12,14,25,dk,'#33362a').box(94,112,12,24,13,25,'#4a4d42','#33362a');for(const s of[25,53])K.rod([s,-20,R],[s,20,R],3,'#33362a');K.rod([143,-20,R],[143,20,R],3,'#33362a');
 for(const[s,dual]of[[25,1],[53,1],[143,0]])for(const sg of[1,-1]){const a=sg*(W/2-.6),b=sg*(W/2-(dual?14:8));whWheel(K,s,Math.min(a,b),Math.max(a,b),R,R,sg,'#1b1a1c','#565b48',16)}
 K.layer();
 // the bed: steel sides with their stakes, the tailgate, mudflaps
 const bed=whTx(key+'b',114,18,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,lt,0,0,w,1.4);spR(q,dk,0,h-3,w,3);for(let x=5;x<w;x+=17.6){spR(q,dk,x,0,4,h);spR(q,lt,x,0,1,h)}spR(q,BK,0,8.6,w,.8);spR(q,'#ffa040',w-5,h-6,3,2);for(let i=0;i<40;i++)spR(q,'rgba(168,140,98,.22)',(i*29)%w,h-1-((i*7)%6),2+i%3,1)}),
  tail=whTx(key+'tg',W,18,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,dk,3,3,w-6,h-7);spR(q,col,4,4,w-8,h-9);spPix(q,'US ARMY',w/2+.5,6,'#d9d6bd',1,'c');for(const x of[1,w-6]){spR(q,'#d8403a',x,h-5,5,3);spR(q,'#ffa040',x+(x<9?5:-2),h-5,2,3)}});
 whBox(K,1,115,-W/2,W/2,27,45,'#3a3c33',BK,{pt:bed,nt:bed,s0:tail,s1:tail});for(const sg of[-1,1])K.box(6,7.2,sg*18-6,sg*18+6,4,26,'#1b1a1c','#1b1a1c');
 // the canvas: its rounded top on bows, the cloth hollow between them, lashings along its hem; the back flap rolled up, dark inside
 const P=[[-24,45],[-24.4,62],[-21,71],[-11.5,76.4],[11.5,76.4],[21,71],[24.4,62],[24,45]],s0=2,s1=114,n=5,cloth=(i,h)=>whTx(key+'c'+i,112,h,(q,w,H_)=>{const c=i==0||i==6?pcSh(cv,.9):i==1||i==5?pcSh(cv,1.02):pcSh(cv,1.12);spR(q,c,0,0,w,H_);for(let k=0;k<n;k++){const x=k*w/n;spR(q,'rgba(20,20,12,.12)',x+w/n*.3,0,w/n*.4,H_);spR(q,'rgba(20,20,12,.1)',x+w/n*.42,0,w/n*.16,H_)}for(let k=0;k<=n;k++){const x=Math.min(w-2.4,k*w/n);spR(q,'rgba(255,250,220,.24)',x,0,1.2,H_);spR(q,'rgba(20,20,12,.34)',x+1.4,0,1.2,H_)}
   if(i==0||i==6){spR(q,'rgba(20,20,12,.3)',0,H_-2.4,w,1);for(let x=4;x<w;x+=9){spR(q,'#d9cfa8',x,H_-3.4,1.4,3.4)}spR(q,pcSh(cv,.74),70,5,9,6);q.strokeStyle='rgba(20,20,12,.4)';q.lineWidth=.8;q.strokeRect(70.5,5.5,8,5)}for(let k=0;k<20;k++)spR(q,'rgba(90,74,48,.16)',(k*47)%w,(k*17)%H_,4,1)});
 for(let i=0;i<7;i++){const a=P[i],b=P[i+1],dt=b[0]-a[0],dh=b[1]-a[1],l=Math.hypot(dt,dh),nm=V3(0,-dh/l,dt/l),up=a[1]<=b[1],p=up?a:b,q=up?b:a,fl=i<3,T=cloth(i==3?3:i,Math.max(3,l));if(i==3)hwQuad(K,W3(s0,b[0],b[1]),W3(s1,b[0],b[1]),W3(s1,a[0],a[1]),W3(s0,a[0],a[1]),[0,0,1],cv,T);else if(fl)hwQuad(K,W3(s1,p[0],p[1]),W3(s0,p[0],p[1]),W3(s0,q[0],q[1]),W3(s1,q[0],q[1]),nm,cv,T);else hwQuad(K,W3(s0,p[0],p[1]),W3(s1,p[0],p[1]),W3(s1,q[0],q[1]),W3(s0,q[0],q[1]),nm,cv,T)}
 K.F.push({P:P.map(p=>W3(s0,p[0],p[1])),n:V3(-1,0,0),col:'#15150f'},{P:P.map(p=>W3(s1,p[0],p[1])),n:V3(1,0,0),col:pcSh(cv,.86)});K.F.push({P:[P[1],P[2],P[3],P[4],P[5],P[6]].map(p=>W3(s0-.3,p[0],p[1])),n:V3(-1,0,0),col:pcSh(cv,.84)});K.rod([s0-1.6,-21,62],[s0-1.6,21,62],3,pcSh(cv,1.05));
 K.hide([[s0,-24],[s1,-24],[s1,24],[s0,24]].map(p=>W3(p[0],p[1],0)),45,76,[s0,s1].flatMap(s=>P.map(p=>W3(s,p[0],p[1]))));K.S.push({P:[[s0,-22],[s1,-22],[s1,22],[s0,22]].map(p=>W3(p[0],p[1],74)),lo:27});
 // the cab: doors with a star, windows, the windscreen in two panes, a canvas roof
 const door=sg=>whTx(key+'d'+sg,24,24,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,BK,1,1,1,h-3);spR(q,BK,w-3,1,1,h-3);spR(q,BK,1,h-3,w-3,1);spR(q,'#8a9098',sg>0?4:w-8,7,4,1.4);q.fillStyle='#2b2d25';q.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?2.6:6.2;q.lineTo(w/2+Math.cos(a)*r,13.4+Math.sin(a)*r)}q.fill()}),
  win=whTx(key+'w',24,21,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,BK,3,2,w-6,h-6);spR(q,GL,4,3,w-8,h-8);spR(q,'rgba(255,255,255,.34)',5.4,4,5,1.4);spR(q,BK,w*.62,3,1,h-8)}),
  scr=whTx(key+'sc',46,21,(q,w,h)=>{spR(q,col,0,0,w,h);for(const x of[2,w/2+1]){spR(q,BK,x,2,w/2-3,h-6);spR(q,GL,x+1,3,w/2-5,h-8);spR(q,'rgba(255,255,255,.36)',x+3,4.4,6,1.4);spR(q,BK,x+6,h-7,9,1)}});
 whBox(K,117,141,-23,23,24,48,col,BK,{pt:door(1),nt:door(-1)});whBox(K,117,140,-23,23,48,69,col,BK,{pt:win,nt:win,s1:scr,s0:whTx(key+'bk',46,21,(q,w,h)=>{spR(q,dk,0,0,w,h);spR(q,BK,14,4,18,9);spR(q,'#5d7278',15,5,16,7)})});K.box(115.6,141.6,-24,24,69,73,pcSh(cv,1.1),pcSh(cv,.8),{top:whTx(key+'rt',48,26,(q,w,h)=>{spR(q,pcSh(cv,1.1),0,0,w,h);spR(q,'rgba(20,20,12,.2)',0,h/2,w,1);spR(q,'rgba(20,20,12,.12)',w*.3,0,1,h);spR(q,'rgba(20,20,12,.12)',w*.7,0,1,h)})});
 // the bonnet, sloping down to the grille, louvres in its sides; flat wings over the front wheels with a lamp on each; the winch in the bumper
 const lv=whTx(key+'lv',26,20,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,lt,0,0,w,1);for(let x=4;x<w-4;x+=3.4)spR(q,BK,x,5,1.4,9)}),gr=whTx(key+'gr',28,20,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,BK,2,2,w-4,h-4);for(let x=4;x<w-3;x+=3)spR(q,col,x,2,1.2,h-4);spR(q,lt,1,1,w-2,1)}),hd=whTx(key+'hd',28,26,(q,w,h)=>{spR(q,lt,0,0,w,h);spR(q,dk,w/2-.5,0,1,h);spR(q,col,0,0,2,h);spR(q,col,w-2,0,2,h);spR(q,dk,0,h-2,w,1)});
 {const A=[[141,27],[141,47],[167,43.6],[167,27]];hwQuad(K,W3(141,14,27),W3(167,14,27),W3(167,14,43.6),W3(141,14,47),V3(0,1,0),col,lv);hwQuad(K,W3(167,-14,27),W3(141,-14,27),W3(141,-14,47),W3(167,-14,43.6),V3(0,-1,0),col,lv);hwQuad(K,W3(167,14,27),W3(167,-14,27),W3(167,-14,43.6),W3(167,14,43.6),V3(1,0,0),col,gr);
  K.F.push({P:[W3(141,-14,47),W3(167,-14,43.6),W3(167,14,43.6),W3(141,14,47)],n:V3(.13,0,.99),col:lt,tex:hd,O:W3(141,-14,47),Ua:V3(0,1,0),Va:[...V3(1,0,0).slice(0,2),-.13]});K.hide([[141,-14],[167,-14],[167,14],[141,14]].map(p=>W3(p[0],p[1],0)),27,47);K.S.push({P:[[141,-14],[167,-14],[167,14],[141,14]].map(p=>W3(p[0],p[1],45)),lo:27})}
 for(const sg of[-1,1]){const a=sg*14,b=sg*24.6;K.box(126,166,Math.min(a,b),Math.max(a,b),29,31.6,lt,dk).box(164.6,167,Math.min(a,b),Math.max(a,b),18,29,col,dk);K.layer();const t=sg*19.6;K.box(164,168,t-3.6,t+3.6,31.6,38.6,dk,BK);spHwLamp(K,168.2,t,35.2,3);for(const d of[-3,0,3])K.rod([169,t+d,31.6],[169,t+d,39],.7,BK);K.rod([139,sg*23,56],[141.5,sg*29,57],1.2,BK).box(140.6,142.4,sg*30-2.4,sg*30+2.4,50,62,BK,BK)}
 K.box(167,173,-25,25,17,25,dk,BK,{end:whTx(key+'bu',50,8,(q,w,h)=>{spR(q,'#33362a',0,0,w,h);spPix(q,'4B-27',5,1.6,'#d9d6bd',1);for(let x=w-17;x<w-3;x+=5)spR(q,'#8a9098',x,2,3,4)})}).rod([173.6,-6,21],[173.6,6,21],5,'#8a9098').rod([113,-25,30],[113,-25,88],3.4,'#4a4640').rod([113,-25,86],[111,-25,92],3.4,'#33302c');
 const M=K.done(92);M.vl={Fr:K.Fr,L:168,W:46,hf:35,hr:32};return M}
// a round lamp facing forward at (s, t, h)
function spHwLamp(K,s,t,h,r){const{W3,V3}=K.Fr;for(const[q,c,d]of[[r+.8,'#1d1e1a',0],[r,'#f2e6b0',.15],[r*.5,'#fffbe0',.3]])K.F.push({P:Array.from({length:12},(_,i)=>{const a=i/12*6.2832;return W3(s+d,t+Math.cos(a)*q,h+Math.sin(a)*q)}),n:V3(1,0,0),col:c})}

// ---- the ice cream truck (ftruck; its words): a tall white van with pink icing running down its sides, the serving hatch with its counter and striped awning on the side
// people see, treats painted beside it, its name on the roof, and a cone as big as a man ----
function hwTreats(v){const L=140,W=50,R=10.5,hb=12,PK=cmCol(v.c,'#e86aa0'),PD=pcSh(PK,.74),PL_=pcSh(PK,1.22),WT='#fbf3ea',WD='#d8cbbd',Fr=pvvFrame(v.x,v.y,[Math.cos(v.a),Math.sin(v.a)],L),{W3,V3}=Fr,name=String(v.tx||'ICE CREAM').toUpperCase().slice(0,14),sv=Fr.l[1]>=0?1:-1,key='hw|ft|'+PK+'|'+name+'|'+sv+'|',BK='#1c1520',GL='#9fd0ea',WH=[25,L-24],HT=72,
  Pb=[[0,12],[0,69],[1.4,71.4],[4,72],[103,72],[107,70.6],[117,50],[121,46.5],[136,43],[139,40],[140,37],[140,12]];
 // a side (sg), painted as it is read: rd(x) where a place s along the truck comes in that picture
 const side=sg=>whTx(key+'s'+sg,L,HT,(q,w,h)=>{const u=z=>HT-z,rd=(s,l)=>sg>0?s:L-s-l,B=(c,s,z,l,k)=>spR(q,c,rd(s,l),u(z+k),l,k);spR(q,WT,0,0,w,h);spR(q,'rgba(255,255,255,.8)',0,0,w,1.4);spR(q,PK,0,u(30),w,30);spR(q,PD,0,h-7,w,7);
   // the icing's edge
   for(let i=0,x=0;x<w;i++){const l=5+(i*7)%5,d=5+(i*11)%9;q.fillStyle=PK;q.beginPath();q.moveTo(x,u(30));q.lineTo(x+l,u(30));q.lineTo(x+l,u(30-0)+0);q.fill();spR(q,WT,x,u(30),l,0);q.fillStyle=PK;q.beginPath();q.arc(x+l/2,u(30)+0,l/2,Math.PI,0);q.fill();spR(q,PL_,x+1,u(30)-1,1,2);x+=l}
   spR(q,PL_,0,u(27),w,1.2);
   // the driver's door and window, the lamps
   B(BK,108,14,.9,48);B(BK,92,14,.9,54);B(BK,92.9,14,15.1,.9);B(BK,95,46,11,18);B(GL,96,47,9,16);B('rgba(255,255,255,.45)',97.4,58,4,2);B('#8a9098',94,40,4,1.4);B('#ffa040',136,30,3,3);B('#d8403a',.6,34,2.4,6);
   const wd=sg==sv?[8,34]:[8,84];
   // what is for sale, painted on: a cone, a lolly, a sundae
   const treat=(s,k)=>{const x=rd(s,14)+7;if(k==0){q.fillStyle='#d8954a';q.beginPath();q.moveTo(x-5,u(48));q.lineTo(x+5,u(48));q.lineTo(x,u(33));q.fill();q.strokeStyle='#a86a2c';q.lineWidth=.8;q.beginPath();q.moveTo(x-3,u(47));q.lineTo(x+1.6,u(38));q.moveTo(x+3,u(47));q.lineTo(x-1.6,u(38));q.stroke();for(const[c,dy,r]of[['#f7b5cc',52,5.4],['#fff2d8',58,4.6]]){q.fillStyle=c;q.beginPath();q.arc(x,u(dy),r,0,7);q.fill();q.fillStyle='rgba(255,255,255,.6)';q.fillRect(x-3,u(dy+2),2,1.4)}spR(q,'#d8322a',x-1.4,u(64.6),3,3)}
    if(k==1){for(const[c,z]of[['#d8322a',57],['#f4f1e6',50],['#2f6fd0',43]])spR(q,c,x-4,u(z+6),8,7);q.fillStyle='#d8322a';q.beginPath();q.arc(x,u(63),4,Math.PI,0);q.fill();spR(q,'#d8a868',x-1.2,u(43),2.4,8);spR(q,'rgba(255,255,255,.5)',x-2.6,u(62),1.2,16)}
    if(k==2){q.fillStyle='#bfe3f0';q.beginPath();q.moveTo(x-6,u(46));q.lineTo(x+6,u(46));q.lineTo(x+3,u(37));q.lineTo(x-3,u(37));q.fill();spR(q,'#8ac4d8',x-1,u(37),2,3);spR(q,'#8ac4d8',x-4,u(34.6),8,1.6);for(const[dx,c]of[[-3,'#fff2d8'],[3,'#8a5a3a'],[0,'#f7b5cc']]){q.fillStyle=c;q.beginPath();q.arc(x+dx,u(48+(dx?0:3)),3.6,0,7);q.fill()}spR(q,'#d8322a',x-1.2,u(57),2.6,2.6)}};
   if(sg==sv){treat(9,0);treat(23,1)}else{treat(12,0);treat(30,1);treat(48,2);treat(66,0)}
   // the hatch: dark inside, a shelf of cups and cones, a warm lamp
   if(sg==sv){B(BK,38,34,50,30);B('#5a3a34',39,35,48,28);B('#ffd98a',40,58,46,4);B('rgba(255,214,140,.35)',39,42,48,17);for(let i=0;i<9;i++)B(['#f7b5cc','#fff2d8','#bfe3f0','#d8954a'][i%4],42+i*5,46,3,5);B('#8a5a44',39,44.4,48,1.6);B('#3a2624',39,35,48,3)}
   else{q.save();q.translate(rd(8,80)+40,u(17));q.scale(1,1.2);kpText(q,name,0,0,76,13,WT,'Arial Black, Arial, sans-serif',PD);q.restore()}
   for(let i=0;i<34;i++)spR(q,'rgba(70,50,46,'+(.1+(i%3)*.06)+')',(i*37)%w,h-2-((i*13)%10),2+i%3,1)}),
  front=whTx(key+'f',W,25,(q,w,h)=>{spR(q,PK,0,0,w,h);spR(q,WT,0,0,w,4);spR(q,BK,12,7,w-24,11);for(let y=8;y<17;y+=2)spR(q,'#8a8f98',13,y,w-26,1);for(const x of[2,w-10]){spR(q,'#e8e2d0',x,7,8,8);spR(q,'#fffbe0',x+1,8,4,4);spR(q,'#ffa040',x+1,16,6,3)}spR(q,'#e8e2d0',w/2-7,20,14,4)}),
  rear=whTx(key+'r',W,58,(q,w,h)=>{spR(q,WT,0,0,w,h);spR(q,PK,0,h-20,w,20);spR(q,BK,w/2-.5,3,1,h-6);for(const x of[5,w/2+4]){spR(q,BK,x,8,w/2-9,15);spR(q,GL,x+1,9,w/2-11,13);spR(q,'rgba(255,255,255,.4)',x+3,11,5,1.6)}spR(q,'#8a9098',w/2-4,31,2,6);spR(q,'#8a9098',w/2+2,31,2,6);for(const x of[1,w-6]){spR(q,'#d8403a',x,h-17,5,7);spR(q,'#ffa040',x,h-9,5,3)}q.save();q.translate(w/2,h-12);kpText(q,'STOP',0,0,20,8,WT);q.restore()}),
  roof=whTx(key+'t',W,100,(q,w,h)=>{spR(q,WT,0,0,w,h);spR(q,PK,0,0,3,h);spR(q,PK,w-3,0,3,h);for(let y=9;y<h;y+=18)spR(q,'rgba(120,90,90,.13)',3,y,w-6,1);spR(q,WD,w/2-9,62,18,16);spR(q,'#efe4d8',w/2-8,63,16,14)}),
  scr=whTx(key+'w',W,23,(q,w,h)=>{spR(q,BK,0,0,w,h);spR(q,GL,2,2,w/2-3,h-4);spR(q,GL,w/2+1,2,w/2-3,h-4);q.fillStyle='rgba(255,255,255,.45)';for(let i=0;i<6;i++)q.fillRect(6+i,4+i*2.4,3,2)}),
  hood=whTx(key+'h',W,18,(q,w,h)=>{spR(q,PK,0,0,w,h);spR(q,PL_,6,0,1.4,h);spR(q,PL_,w-7.4,0,1.4,h);spR(q,PD,w/2-.5,0,1,h)}),
  body=pvvExtrude(Fr,Pb,-W/2,W/2,{tex:side(1),body:WT},{0:{tex:rear,vert:1},3:{tex:roof},5:{tex:scr},7:{tex:hood},10:{tex:front,vert:1},8:{col:PK},9:{col:PK}});
 for(const F of body)if(F.side){F.tex=side(F.side);if(F.side<0){F.O=W3(L,-W/2,HT);F.Ua=V3(-1,0,0)}else F.O=W3(0,W/2,HT);F.holes=pvvArches(Fr,WH,R,hb,F.side*W/2)}
 // the counter and the awning over it, on the serving side
 const Q=pvpKit(v,L),e=sv*W/2,o=x=>e+sv*x,bx=(s0,s1,a,b,h0,h1,t,s,T)=>Q.box(s0,s1,Math.min(o(a),o(b)),Math.max(o(a),o(b)),h0,h1,t,s,T);bx(37,89,0,8.6,32.6,34.8,'#f4efe6','#b8a89a');for(const s of[42,84])Q.rod([s,o(.4),26],[s,o(7),32.4],1.6,'#8a9098');bx(44,48,2,6,34.8,40,'#f7b5cc','#d88aa6');bx(76,84,1.6,6.6,34.8,37,'#c8ccd4','#8a9098');Q.layer();
 {const st=whTx(key+'aw',56,20,(q,w,h)=>{for(let x=0,i=0;x<w;x+=7,i++)spR(q,i%2?PK:WT,x,0,7,h);spR(q,'rgba(60,30,40,.16)',0,h-3,w,3)}),A=[36,o(.2),66.4],n=V3(0,sv*.42,.9),a=(s,k)=>W3(s,o(.2+k*17),67-k*9.6),va=(s,k,z)=>W3(s,o(17.2),57.4-z);
  hwQuad(Q,sv>0?a(34,1):a(92,1),sv>0?a(92,1):a(34,1),sv>0?a(92,0):a(34,0),sv>0?a(34,0):a(92,0),n,WT,st);Q.F.push({P:[a(34,1),a(92,1),a(92,0),a(34,0)].reverse(),n:n.map(x=>-x),col:PD});
  // its scalloped hem
  for(let i=0;i<8;i++){const s0=34+i*7.25,s1=s0+7.25,c=i%2?PK:WT,z=(s,k)=>W3(s,o(17.4),57.4-k);Q.F.push({P:[z(s0,0),z(s1,0),z(s1,3.6),z((s0+s1)/2,5.6),z(s0,3.6)],n:V3(0,sv,0),col:c})}
  for(const s of[36,90])Q.rod([s,o(.4),50],[s,o(16.6),57],1.3,'#8a9098');Q.S.push({P:[a(34,1),a(92,1),a(92,0),a(34,0)]});Q.hide([[34,e],[92,e],[92,o(17)],[34,o(17)]].map(p=>W3(p[0],p[1],0)),52,67)}
 // on the roof: the name board, the big cone
 const U=pvpKit(v,L);{const nb=whTx(key+'nb',120,34,(q,w,h)=>{q.fillStyle=PD;q.fillRect(0,0,w,h);spR(q,PK,2,2,w-4,h-4);spR(q,PL_,2,2,w-4,2);q.save();q.translate(w/2,h/2+1);q.scale(1,1.25);kpText(q,name,0,0,w-10,19,WT,'Arial Black, Arial, sans-serif',PD);q.restore();for(let x=5;x<w;x+=10){spR(q,'#ffe9a0',x,.4,2.4,2);spR(q,'#ffe9a0',x,h-2.4,2.4,2)}});
  for(const s of[50,96])U.rod([s,0,72],[s,0,78],2.4,'#8a9098');U.box(42,104,-1.6,1.6,76,97,PL_,PD);const f=(s0,s1,t,n)=>hwQuad(U,W3(s0,t,76),W3(s1,t,76),W3(s1,t,97),W3(s0,t,97),n,PK,nb);f(42,104,1.7,V3(0,1,0));f(104,42,-1.7,V3(0,-1,0));U.layer();
  const g=['#dd9c50','#c8863c','#b87632','#c8863c'];twCone(U,22,0,3,72,10.5,94,8,g);U.layer();for(const[r,z,c,d]of[[11.6,94,'#f59ac0','#d87aa2'],[10.6,99.4,'#f9b4d0','#e08cae'],[8,104.6,'#fbc6dc','#e79cbc'],[8.6,107,'#fff4de','#e0ccb0'],[7,112,'#fffaf0','#ead8c0'],[4,115.6,'#fffaf0','#ead8c0']])U.cylAt(22,0,r,z,z+(z>111?3:5),c,d,12);U.layer();U.cylAt(22,0,3,118.4,123,'#e8402f','#b8261e',10).rod([22,0,123],[24,-1,127],.9,'#3f7a3a')}
 const QM=Q.done(68),UM=U.done(127),B_=pvvBox,G=[[W3(0,0,hb),V3(-1,0,0),B_(Fr,-2,.6,-W/2+1,W/2-1,hb-3,hb+3,'#c8ccd4','#8a9098')],[W3(L,0,hb),V3(1,0,0),B_(Fr,L-.6,L+2,-W/2+1,W/2-1,hb-3,hb+4,'#c8ccd4','#8a9098')],...[1,-1].map(sg=>[W3(112,sg*W/2,50),V3(0,sg,0),[...B_(Fr,112,113.4,sg>0?W/2:-W/2-4,sg>0?W/2+4:-W/2,57,58.4,BK,BK),...B_(Fr,111.4,114,sg>0?W/2+2.4:-W/2-5,sg>0?W/2+5:-W/2-2.4,46,59,WT,BK)]])];
 const X_=[],Y_=[];for(const[s,t]of[[-3,-31],[143,-31],[143,31],[-3,31]]){if(t*sv<0&&Math.abs(t)>30){const p=W3(s,Math.sign(t)*31,0);X_.push(p[0]);Y_.push(p[1])}else{const p=W3(s,sv*43,0);X_.push(p[0]);Y_.push(p[1])}}
 const lum=[42,104].map(s=>W3(s,sv*1.9,76)).concat([104,42].map(s=>W3(s,sv*1.9,97)));
 return{L,W,H:128,zt:128,bb:[Math.min(...X_),Math.min(...Y_),Math.max(...X_),Math.max(...Y_)],BX:QM.BX.concat(UM.BX),RX:UM.RX,HX:QM.HX.concat(UM.HX),vl:{Fr,L,W,hf:29,hr:26},lum:[{P:sv>0?lum:[lum[1],lum[0],lum[3],lum[2]],c:'255,214,190',a:.16,b:.16}],
  shadow:g=>{const C=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>W3(L/2+a*(L/2+3),b*(W/2+4),0));g.fillStyle='rgba(0,0,0,.28)';g.beginPath();C.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill();pvpShadow(g,UM.S.concat(QM.S))},
  draw:(g,c,Z,pr)=>{const D=pvvPainter(g,c,Z,pr),sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;D.wheels(Fr,W,WH,R,hb);const near=(c.x-W3(L/2,e,0)[0])*Fr.l[0]*sv+(c.y-W3(L/2,e,0)[1])*Fr.l[1]*sv>0;D.fixed(G.map(([a,n,F])=>[a,n,()=>D.list(F)]),false);if(!near)QM.draw(g,c,Z,pr);D.list(body);if(near)QM.draw(g,c,Z,pr);D.fixed(G.map(([a,n,F])=>[a,n,()=>D.list(F)]),true);g.imageSmoothingEnabled=true;UM.draw(g,c,Z,pr);g.imageSmoothingEnabled=sm}}}

// ---- the school bus (vehicle bus): a row of windows, black rails along its sides, white hatches in the roof, the folding door on the right; wrecked: its nose crushed, the
// windscreen gone, windows out, the emergency door at the back hanging open ----
function hwBus(v){const L=206,W=46,HR=62,R=11.5,hb=11,dmg=!!v.dmg,Y=cmCol(v.c,'#e3b22a'),Yl=pvvHx(Y,1.12),Yd=pvvHx(Y,.8),BK='#16111c',GL='#3a4a5a',GL2='#7a9ab0',RED='#d83a3a',AMB='#f0a020',Fr=pvvFrame(v.x,v.y,[Math.cos(v.a),Math.sin(v.a)],L),{W3,V3}=Fr,key='hw|bus|'+Y+(dmg?1:0),WH=[38,L-46],F0=L-38;
 const win=(q,x,y,w,h,br)=>{spR(q,BK,x-1,y-1,w+2,h+2);spR(q,br?'#0f0d13':GL,x,y,w,h);if(br){q.fillStyle='#c4dcea';for(let i=0;i<4;i++){const a=x+w*(i+.5)/4;q.beginPath();q.moveTo(a-2.2,y+h);q.lineTo(a+(i%2?1:-1),y+h-3-((i*7+br)%4));q.lineTo(a+2.2,y+h);q.fill();if(i%2){q.beginPath();q.moveTo(a-2,y);q.lineTo(a,y+3);q.lineTo(a+2,y);q.fill()}}}else{spR(q,GL2,x+1,y+1,Math.max(1,w/3|0),2);spR(q,'rgba(255,255,255,.16)',x+1,y+h-3,w-2,1);spR(q,BK,x,y+h*.45,w,.8)}},
  side=sg=>whTx(key+'s'+sg,L,HR,(q,w,h)=>{const u=z=>HR-z,rd=(s,l)=>sg>0?s:L-s-l,B=(c,s,z,l,k)=>spR(q,c,rd(s,l),u(z+k),l,k);spR(q,Y,0,0,w,h);spR(q,Yl,0,0,w,3);B(Yd,0,hb,L,4);for(const z of[35,27,20])B(BK,0,z-1.5,L,1.5);
    for(let i=0;i<7;i++)win(q,rd(9+i*20,16),u(56),16,16,dmg&&(sg>0?[0,1,0,0,2,0,1]:[0,0,3,1,0,0,2])[i]);win(q,rd(F0-7,8),u(56),8,16,dmg?2:0);
    if(sg>0){// the folding door behind the front wheel, forced open in the wreck
     B(BK,F0-27,9,17,48);if(dmg){B('#0c0a10',F0-26,10,15,45);B('#3a3d46',F0-26,10,15,5);B(GL,F0-26,16,4,38);B(Y,F0-22.4,10,1.4,45)}else for(const s of[F0-26,F0-18]){B(GL,s,35,7,20);B(GL,s,12,7,20)}}
    else B(RED,F0-20,38,9,9);
    q.save();q.translate(rd(30,90)+45,u(31));q.scale(1,1);kpText(q,'SCHOOL BUS',0,0,88,8,BK,'Arial Black, Arial, sans-serif');q.restore();B('#f6e8a0',2,21,12,2);B(RED,0,46,2,6);B(AMB,L-3,28,2.4,3);
    if(dmg)for(const[s,z,l]of[[52,16,30],[120,23,24],[F0-2,14,26],[88,31,16]]){B('rgba(24,18,16,.4)',s,z,l,2);B('rgba(236,226,196,.5)',s+3,z+2.2,l*.7,.9)}for(let i=0;i<60;i++)B('rgba(110,80,44,'+(.14+(i%3)*.07)+')',(i*37)%(L-4),hb+((i*13)%9),2+i%4,1)}),
  rear=whTx(key+'r',W,58-hb,(q,w,h)=>{spR(q,Y,0,0,w,h);for(const x of[2,w-9]){spR(q,BK,x,1,7,3)}spR(q,BK,w/2-9,5,18,h-7);if(dmg)spR(q,'#0c0a10',w/2-8,6,16,h-9);else{spR(q,Y,w/2-8,6,16,h-9);win(q,w/2-6,9,12,12);spR(q,BK,w/2+3,26,3,2)}win(q,3,8,9,11);win(q,w-12,8,9,11,dmg?3:0);spR(q,RED,2,24,6,6);spR(q,RED,w-8,24,6,6);spR(q,'#ff8a78',3,25,2,2);spR(q,'#ff8a78',w-7,25,2,2);spR(q,AMB,2,31,6,3);spR(q,AMB,w-8,31,6,3);spR(q,'#f6e8a0',1,h-7,w-2,2);spR(q,BK,0,h-2,w,2)}),
  roof=whTx(key+'t',W,F0,(q,w,h)=>{spR(q,Y,0,0,w,h);spR(q,Yl,5,0,w-10,h);for(let y=10;y<h;y+=20)spR(q,'rgba(0,0,0,.1)',5,y,w-10,1);spR(q,Yd,0,0,2,h);spR(q,Yd,w-2,0,2,h);for(const y of[h*.26,h*.68]){spR(q,BK,w/2-8,y-1,16,18);spR(q,'#e4e0d0',w/2-7,y,14,16);spR(q,'#c8c2b0',w/2-7,y+12,14,4);spR(q,BK,w/2-2,y+6,4,1.4)}for(let i=0;i<26;i++)spR(q,'rgba(120,84,40,.16)',(i*19)%w,(i*43)%h,3,1)}),
  cap=whTx(key+'c',W,7,(q,w,h)=>{spR(q,Y,0,0,w,h);spR(q,BK,8,0,w-16,h-1);spR(q,'#f6e8a0',9,1,w-18,h-3)}),hood=whTx(key+'h',W,30,(q,w,h)=>{spR(q,Y,0,0,w,h);spR(q,Yd,w/2-1,0,2,h);spR(q,Yl,6,0,1.4,h);spR(q,Yl,w-7.4,0,1.4,h);if(dmg){spR(q,'rgba(20,16,18,.35)',3,h*.55,w-6,5);spR(q,'rgba(240,230,200,.4)',8,h*.4,13,1)}}),
  scr=dmg?hwCrack(W,23,1,3):whTx(key+'w',W,23,(q,w,h)=>{spR(q,BK,0,0,w,h);spR(q,'#8fc6e0',2,2,w/2-3,h-4);spR(q,'#8fc6e0',w/2+1,2,w/2-3,h-4);for(let i=0;i<5;i++)spR(q,'rgba(255,255,255,.45)',6+i,4+i*3,2,2)}),
  front=whTx(key+'f',W,20,(q,w,h)=>{spR(q,dmg?Yd:Y,0,0,w,h);spR(q,BK,11,1,w-22,h-5);for(let y=2;y<h-5;y+=2)spR(q,'#8a8f98',12,y,w-24,1);for(const x of[2,w-9]){spR(q,BK,x,2,7,8);if(!(dmg&&x>9)){spR(q,'#e8e8c0',x+.6,2.6,6,6);spR(q,'#fffbe0',x+1.4,3.4,3,3)}spR(q,AMB,x+1,11,5,2)}if(dmg)spR(q,'rgba(14,11,16,.6)',w*.5,0,w*.32,h)}),
  nose=dmg?[[F0+4,36],[F0+13,44],[F0+20,35.5],[L-9,32],[L-5,24],[L-9,17],[L-5,hb]]:[[F0+4,36],[F0+6,35],[L-6,33.5],[L-2,31.5],[L,28.5],[L,hb]],Pb=[[0,hb],[0,57],[1,60],[3,62],[F0-5,62],[F0-2,61],[F0,59]].concat(nose),
  body=pvvExtrude(Fr,Pb,-W/2,W/2,{tex:side(1),body:Y},dmg?{0:{tex:rear,vert:1},3:{tex:roof},5:{tex:cap},6:{tex:scr},7:{tex:hood},8:{tex:hood},9:{tex:hood},10:{col:Yd},11:{tex:front,vert:1},12:{col:'#33343b'}}:{0:{tex:rear,vert:1},3:{tex:roof},5:{tex:cap},6:{tex:scr},8:{tex:hood},11:{tex:front,vert:1}});
 for(const F of body)if(F.side){F.tex=side(F.side);if(F.side<0){F.O=W3(L,-W/2,HR);F.Ua=V3(-1,0,0)}else F.O=W3(0,W/2,HR);F.holes=pvvArches(Fr,WH,R,hb,F.side*W/2)}
 const B_=pvvBox,back=[...B_(Fr,-2.4,.6,-W/2,W/2,6,12,BK,BK)],ahead=[],K2=pvpKit(v,L);
 if(dmg){// the emergency door swung right open at the back, steam's way out of the bonnet, the bumper torn off at one side
  back.push(...B_(Fr,-17,-.4,8.6,10,16,54,Yl,Y));K2.rod([L-7,-W/2,12],[L-2,2,10],5,BK).rod([L-2,2,10],[L+5,W/2+3,3],4.6,BK);ahead.push(...K2.F)}else ahead.push(...B_(Fr,L-.5,L+2.6,-W/2,W/2,6,13,BK,BK));
 const G=[[W3(0,0,10),V3(-1,0,0),back],[W3(L-6,0,10),V3(1,0,0),ahead],...[1,-1].filter(sg=>!(dmg&&sg<0)).map(sg=>[W3(F0+20,sg*W/2,34),V3(0,sg,0),[...B_(Fr,F0+20,F0+21.5,sg>0?W/2:-W/2-6,sg>0?W/2+6:-W/2,41,42.4,BK,BK),...B_(Fr,F0+19,F0+22,sg>0?W/2+3:-W/2-7,sg>0?W/2+7:-W/2-3,34,46,'#2a2c34','#2a2c34')]]),...(dmg?[]:[[W3(F0-16,-W/2,42),V3(0,-1,0),B_(Fr,F0-20,F0-11,-W/2-2,-W/2-.5,37,47,RED,'#f0f0f0')]])],LT=[];
 for(const[s,c]of[[1.6,RED],[F0-4,RED],[4,AMB],[F0-6.4,AMB]])for(const t of[-W/2+4,W/2-9])LT.push(...B_(Fr,s-1,s+1,t,t+5,58,63.4,c,pvvHx(c,.8)));
 return{L,W,H:HR+2,vl:{Fr,L:dmg?L-6:L,W,hf:21,hr:33},draw:(g,c,Z,pr)=>{const D=pvvPainter(g,c,Z,pr),sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;D.wheels(Fr,W,WH,R,hb);D.fixed(G.map(([p,n,F])=>[p,n,()=>D.list(F)]),false);D.list(body);D.list(LT);D.fixed(G.map(([p,n,F])=>[p,n,()=>D.list(F)]),true);g.imageSmoothingEnabled=sm}}}

// ---- the jackknifed truck's trailer (vehicle trailer; its second colour the stripe down its sides and over its roof); wrecked: the front corner crushed in, its skin split
// open to the ribs beside it, long scrapes down that side ----
function hwTrailer(v){const L=v.L||222,W=Math.min(v.W||48,46),col=cmCol(v.c,'#e8e8e4'),sc=v.st?cmCol(v.st,'#c0392b'):null,dmg=!!v.dmg,hb=26,HT=90,BH=HT-hb,lt=pcSh(col,1.08),T=whTrTex(col,L,W,BH),key=['hw|tr',col,sc||'',dmg?1:0,L,''].join('|'),K=pvpKit(v,L),{W3,V3}=K.Fr;
 // a side as it is read from outside: rd(s, l) where a place s along it comes
 const side=sg=>whTx(key+'s'+sg,L,BH,(q,w,h)=>{q.drawImage(T.side,0,0,w,h);const rd=(s,l)=>sg>0?s:L-s-l,B=(c,s,y,l,k)=>spR(q,c,rd(s,l),y,l,k);
   if(sc){B(sc,8,19,L-16,17);B(pcSh(sc,1.25),8,19,L-16,1.2);B(pcSh(sc,.72),8,34.8,L-16,1.2);B('rgba(255,232,224,.55)',14,26,L-70,3);for(let s=21;s<L-12;s+=14)B('rgba(40,8,8,.16)',s,19,1,17)}
   for(let i=0;i<50;i++)B('rgba(96,78,58,'+(.1+(i%3)*.05)+')',(i*37)%(L-5),h-10-((i*13)%11),2+i%4,1);
   if(!dmg)return;const r=k=>pvHash(k,sg+5,419);
   for(let i=0;i<9;i++){const s=70+r(i)*110,y=8+r(i+20)*44,l=14+r(i+40)*34;B('rgba(38,34,38,.42)',s,y,l,1.2);B('rgba(255,255,252,.5)',s+2,y+1.2,l*.7,.8)}
   if(sg>0){// the skin split open: the plywood and two ribs in the dark
    q.fillStyle='#17141a';q.beginPath();[[L-62,12],[L-49,9],[L-40,14],[L-31,8],[L-31,46],[L-39,41],[L-46,45],[L-55,36],[L-51,28],[L-60,22]].forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.fill();spR(q,'#6b5236',L-54,16,2.6,20);spR(q,'#7d6242',L-44,13,2.6,28);spR(q,'#8a9098',L-36,12,1.6,30);q.strokeStyle='#fbfaf4';q.lineWidth=1.2;q.beginPath();[[L-31,8],[L-40,14],[L-49,9],[L-62,12],[L-60,22],[L-51,28]].forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.stroke();spR(q,'rgba(30,26,30,.35)',L-75,20,12,22)}else{spR(q,'rgba(30,26,30,.4)',4,14,12,34);spR(q,'rgba(255,255,250,.5)',3,16,1.2,30);spR(q,'rgba(30,26,30,.5)',18,38,16,3)}}),
  front=whTx(key+'f',W,BH,(q,w,h)=>{q.drawImage(T.front,0,0,w,h);if(dmg){spR(q,'rgba(26,22,28,.42)',w*.45,18,w*.55,30);for(const[x,y,l]of[[8,20,24],[14,27,20],[6,40,30]]){spR(q,'rgba(26,22,28,.6)',x,y,l,1.4);spR(q,'rgba(255,255,250,.5)',x,y+1.4,l*.8,.8)}}}),
  roof=whTx(key+'t',W,L,(q,w,h)=>{q.drawImage(T.roof,0,0,w,h);if(sc){spR(q,sc,w/2-7,10,14,L-56);spR(q,pcSh(sc,1.22),w/2-7,10,1.2,L-56);spR(q,'rgba(255,232,224,.5)',w/2-1.6,16,3.2,L-70);for(let y=21;y<L-48;y+=14)spR(q,'rgba(40,8,8,.16)',w/2-7,y,14,1)}for(let i=0;i<30;i++)spR(q,'rgba(90,80,70,.13)',(i*17)%w,(i*53)%h,4,1);if(dmg){spR(q,'rgba(26,22,28,.3)',w*.42,L-30,w*.5,2);spR(q,'rgba(255,255,250,.5)',w*.42,L-28,w*.4,1);spR(q,'rgba(26,22,28,.22)',w*.6,L-40,w*.4,1.6)}});
 whTrUnder(K,L,W,hb);K.layer();
 const h=W/2,face=(P,n,c,tex,O,Ua,Va)=>K.F.push(tex?{P,n,col:c,tex,O,Ua,Va}:{P,n,col:c}),nt=side(-1),pt=side(1),e=dmg?30:0,k=dmg?h*.36:h;
 face([W3(L,-h,hb),W3(0,-h,hb),W3(0,-h,HT),W3(L,-h,HT)],V3(0,-1,0),col,nt,W3(L,-h,HT),V3(-1,0,0),[0,0,-1]);
 face([W3(0,h,hb),W3(L-e,h,hb),W3(L-e,h,HT),W3(0,h,HT)],V3(0,1,0),col,pt,W3(0,h,HT),V3(1,0,0),[0,0,-1]);
 hwQuad(K,W3(0,-h,hb),W3(0,h,hb),W3(0,h,HT),W3(0,-h,HT),V3(-1,0,0),col,T.rear);
 face([W3(L,k,hb),W3(L,-h,hb),W3(L,-h,HT),W3(L,k,HT)],V3(1,0,0),col,front,W3(L,h,HT),V3(0,-1,0),[0,0,-1]);
 face(dmg?[[0,-h],[L,-h],[L,k],[L-e,h],[0,h]].map(p=>W3(p[0],p[1],HT)):[[0,-h],[L,-h],[L,h],[0,h]].map(p=>W3(p[0],p[1],HT)),[0,0,1],lt,roof,W3(0,-h,HT),V3(0,W/roof.width,0),V3(1,0,0));
 if(dmg){// the crushed corner: its skin in folds, each its own way, the roof's edge pulled down over them
  const Q=[[L,k,HT],[L-4,k+5.4,HT-5],[L-12,k+6.4,HT-2],[L-14.6,h*.86,HT-8],[L-22,h*.84,HT-3],[L-e,h,HT]],c=['#5d5a60','#a7a5a4','#6f6c70','#b9b7b3','#7d7a7c'];
  for(let i=0;i<5;i++){const a=Q[i],b=Q[i+1],ds=b[0]-a[0],dt=b[1]-a[1],l=Math.hypot(ds,dt)||1,sh=pvMix(col,c[i],.62),tx=whTx(key+'c'+i,14,BH,(q,w,H_)=>{spR(q,sh,0,0,w,H_);for(let j=0;j<7;j++){const y=4+j*9+pvHash(i,j,77)*5;spR(q,'rgba(24,20,26,.4)',pvHash(j,i,31)*4,y,5+pvHash(i,j,12)*8,1.4);spR(q,'rgba(255,255,250,.42)',pvHash(j,i,31)*4,y+1.4,4+pvHash(i,j,12)*6,.8)}if(sc)spR(q,pcSh(sc,i%2?.95:.7),0,19+(i%2)*3,w,15);spR(q,'rgba(20,16,20,.5)',0,H_-6,w,6)});
   hwQuad(K,W3(b[0],b[1],hb),W3(a[0],a[1],hb),W3(a[0],a[1],a[2]),W3(b[0],b[1],b[2]),V3(-dt/l*-1,ds/l*-1,0),sh,tx);
   K.F.push({P:[W3(L-e/2,(h+k)/2,HT),W3(...a),W3(...b)],n:V3(dt/l*.4,-ds/l*.4,.85),col:pvMix(lt,c[(i+1)%5],.38)})}
  // a strip of skin torn off and hanging
  K.F.push({P:[W3(L-31,h+.5,HT-9),W3(L-24,h+4,HT-12),W3(L-22,h+6,HT-40),W3(L-29,h+3,HT-45)],n:V3(-.4,.9,0),col:pcSh(col,.94)},{P:[W3(L-24,h+4,HT-12),W3(L-31,h+.5,HT-9),W3(L-29,h+3,HT-45),W3(L-22,h+6,HT-40)],n:V3(.4,-.9,0),col:pcSh(col,.6)})}
 const G=[[0,-h],[L,-h],[L,k],[L-e*.5,h*.8],[L-e,h],[0,h]];K.BX.push({P:G.map(p=>W3(p[0],p[1],0)),h0:hb,h1:HT,a:L*W});K.S.push({P:G.map(p=>W3(p[0],p[1],HT)),lo:hb});return K.done(HT)}

// ---- its cab (vehicle cab), wrecked: the bonnet buckled and sprung over a dark engine, the grille stove in, one lamp out, the windscreen crazed, a stack bent, the bumper off at one
// end (whole: the one every map has). The nose is drawn before the cab seen from behind it, after it seen from the front ----
function hwCab(v){if(!v.dmg)return null;const L=v.L||66,W=Math.min(v.W||46,44),col=cmCol(v.c,'#2f6fd0'),dk=pcSh(col,.72),K=pvpKit(v,L),N=pvpKit(v,L),{W3,V3}=K.Fr,G='#2a2a30',CH='#c8ccd4',BK='#16111c',hb=13,key='hw|cab|'+col+'|',NL=[],nl=()=>{NL.push(N.F);N.layer()};
 // the bonnet: its crumpled sides, the engine in the dark, its lid in two folds; the pushed-in grille with its bent bars; the bumper
 const w=W/2-5,z=hb+22,ds=whTx(key+'hs',14,24,(q,W_,H_)=>{spR(q,col,0,0,W_,H_);for(const[x,y,l]of[[1,6,10],[3,11,11],[0,16,8]]){spR(q,'rgba(18,14,20,.45)',x,y,l,1.6);spR(q,'rgba(230,236,244,.4)',x,y+1.6,l*.8,.8)}spR(q,dk,0,H_-4,W_,4)});
 for(const sg of[1,-1])N.F.push({P:[[52,hb],[52,z],[56,z+1.6],[60,z-4],[L-3.4,z-6],[L-6,hb+5],[L-3,hb]].map(p=>W3(p[0],sg*w,p[1])),n:V3(0,sg,0),col,tex:ds,O:W3(52,sg*w,z+2),Ua:V3(1,0,0),Va:[0,0,-1]});
 N.F.push({P:[W3(52,-w,z-2),W3(L-4,-w,z-7),W3(L-4,w,z-7),W3(52,w,z-2)],n:V3(.2,0,.98),col:'#17141a'});
 hwQuad(N,W3(L-3,w,hb),W3(L-3,-w,hb),W3(L-4,-w,z-6),W3(L-4,w,z-6),V3(1,0,0),'#6a6e76',whTx(key+'g',W-10,18,(q,W_,H_)=>{spR(q,BK,0,0,W_,H_);spR(q,'#8a9098',2,1,W_-4,H_-3);for(let y=3;y<H_-3;y+=2.4)spR(q,'#3a3d46',3,y,W_-6,1.2);q.fillStyle='#120f14';q.beginPath();q.moveTo(W_*.36,1);q.lineTo(W_*.7,2);q.lineTo(W_*.62,H_-2);q.lineTo(W_*.42,H_-5);q.fill();spR(q,'#f2e6b0',0,2,3,5);spR(q,'#fffbe0',.6,3,1.6,2.4);spR(q,'#4a4e56',W_-3,2,3,5);spR(q,'#b8c4cc',W_-2.4,5,1,1)}));nl();
 N.box(55,60,-7,7,z-7,z-3,'#4a4038','#2a2422').rod([53,6,z-3],[62,9,z-6],2.2,'#6a6e76');nl();
 {const A=[[52.4,-w,z+.4],[52.4,w,z+.4]],B=[[57.4,w-1,z+11],[57.4,-w+1,z+8]],D=[[L-3,w+1,z-3],[L-2,-w,z-5]],f=(P,n,c)=>N.F.push({P:P.map(p=>W3(...p)),n:V3(...n),col:c});f([A[0],A[1],B[0],B[1]],[-.8,0,.6],pcSh(col,1.12));f([B[1],B[0],D[0],D[1]],[.72,0,.7],col);f([B[0],B[1],D[1],D[0]].map(p=>[p[0]-.4,p[1],p[2]-.8]),[-.72,0,-.7],'#8a9098')}nl();
 N.rod([L-4,-W/2+3,hb-1],[L-1.4,3,hb-2],4.4,'#aeb4bc').rod([L-1.4,3,hb-2],[L+3,W/2-1,3],4.2,'#9298a1');nl();
 const cp=W3(52,0,0),nose=k=>{const n=V3(k,0,0);for(const F of NL){K.layer();K.F.push(...F.map(f=>({...f,cn:n,cp})))}K.layer()};
 // the frame and its wheels, the hoses to the trailer
 for(const[s,dual]of[[11,1],[54,0]])for(const sg of[1,-1]){const o=sg*(W/2-1),i=sg*(W/2-(dual?12:7));whWheel(K,s,Math.min(o,i),Math.max(o,i),10.5,s>20&&sg>0?9:10.5,sg,'#1b191d','#9aa0a8')}
 whBox(K,0,L-6,-W/2+8,W/2-8,8,hb,G,G);whBox(K,1,20,-13,13,hb,hb+2,'#4a4e56',G);K.cylAt(9,0,6,hb+2,hb+3,'#6a6e76','#3a3e46',10);for(const t of[-3,0,3])K.rod([20,t,hb+22],[8,t*1.6,hb+5],1.2,t?(t>0?'#3a6fd0':'#c8302a'):'#1c1a20');
 for(const sg of[1,-1])K.rod([24,sg*(W/2-6),hb-2],[36,sg*(W/2-6),hb-2],8,CH);nose(-1);
 // the cab: sleeper vents, doors, windows (the near one gone), paint scraped off
 const side=sg=>whTx(key+'s'+sg,30,42,(q,w,h)=>{const rd=(s,l)=>sg>0?s:w-s-l,B=(c,s,y,l,k)=>spR(q,c,rd(s,l),y,l,k);spR(q,col,0,0,w,h);B(pcSh(col,1.16),0,0,w,1.4);B(BK,17,2,11,13);B(sg>0?'#17141a':'#9ac8de',18,3,9,11);if(sg>0){q.fillStyle='#cfe6f2';for(let i=0;i<4;i++){const x=19+i*2.3;q.beginPath();q.moveTo(x-1.4,14);q.lineTo(x,10.4-(i*5)%3);q.lineTo(x+1.4,14);q.fill()}}else B('rgba(255,255,255,.4)',19,4,3,1.2);B(BK,15,1,1,h-6);B(BK,28,16,1,h-21);B(CH,17,23,4,1.4);for(let y=9;y<22;y+=3)B(dk,3,y,8,1.3);B('#ffa040',13,3,1.4,2);B(dk,0,h-6,w,6);B('#e8e8e4',0,h-9,w,1.4);
    for(const[s,y,l]of[[4,27,18],[9,30,16],[2,34,12]]){B('rgba(20,16,22,.4)',s,y,l,1.3);B('rgba(226,232,240,.5)',s+1,y+1.3,l*.7,.8)}});
 whBox(K,22,52,-W/2+3,W/2-3,hb,hb+42,pcSh(col,1.1),BK,{nt:side(-1),pt:side(1),top:whTx(key+'t',W-6,30,(q,w,h)=>{spR(q,pcSh(col,1.1),0,0,w,h);spR(q,pcSh(col,1.22),3,2,w-6,1.2);spR(q,dk,0,0,w,1.2);for(const x of[6,w/2-1,w-8])spR(q,'#ffa040',x,h-3,3,1.8);spR(q,'rgba(20,16,22,.16)',w*.3,8,w*.4,12)}),s1:whTx(key+'p',W-6,42,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,dk,0,h-5,w,5)}),s0:whTx(key+'b',W-6,42,(q,w,h)=>{spR(q,dk,0,0,w,h);for(const x of[7,w/2,w-8])spR(q,pcSh(col,.6),x,2,1.2,h-4);spR(q,'#8a9098',w/2-6,16,12,8);spR(q,'#c8302a',w/2-5,18,3,3);spR(q,'#3a6fd0',w/2+2,18,3,3)})});
 whBox(K,50,54,-W/2+4,W/2-4,hb+27,hb+42,dk,BK,{s1:hwCrack(W-8,15,1,3)});K.box(50,57.5,-W/2+3.4,W/2-3.4,hb+42,hb+43.6,'#2a2c34',BK);
 for(const sg of[1,-1])whBox(K,24,50,sg>0?W/2-3:-W/2+1,sg>0?W/2-1:-W/2+3,hb,hb+3,G,G);nose(1);
 // the stacks (one knocked over), the mirror that is left
 K.rod([21,-(W/2-5),hb+10],[21,-(W/2-5),hb+56],2.4,CH).rod([21,W/2-5,hb+10],[21,W/2-5,hb+34],2.4,CH).rod([21,W/2-5,hb+34],[15,W/2,hb+50],2.4,'#a2a8b1');whBox(K,50,52,-W/2-3,-W/2+3,hb+26,hb+34,G,BK);K.BX.push(...N.BX);K.S.push(...N.S,{P:[W3(52,-w,z),W3(L-3,-w,z-5),W3(L-3,w,z-5),W3(52,w,z)],lo:hb});K.hide([W3(52,-w,0),W3(L-3,-w,0),W3(L-3,w,0),W3(52,w,0)],hb,z);
 const M=K.done(hb+56);M.vl={Fr:K.Fr,L:L-4,W:40,hf:24,hr:12};return M}

// ---- the fire engine (vehicle fire): lockers with roller shutters, a stripe and its words down each side, the hose folded in its bed, the ladder on its rack over it, the crew cab
// with its light bar; chevrons on its tail ----
function hwEngine(v){const L=v.L||178,W=Math.min(v.W||48,46),h=W/2,R=cmCol(v.c,'#c8302a'),Rd=pcSh(R,.72),RL=pcSh(R,1.16),CH='#c8ccd4',BK='#16111c',GL='#9ac8de',hb=12,hB=48,F0=L-46,K=pvpKit(v,L),{W3,V3}=K.Fr,key='hw|fe|'+R+'|'+L+'|';
 whBox(K,2,L-4,-h+7,h-7,7,hb,'#2a2a30','#1f1f25');for(const[s,dual]of[[24,1],[50,1],[L-28,0]])for(const sg of[1,-1]){const o=sg*(h-1),i=sg*(h-(dual?12:7));whWheel(K,s,Math.min(o,i),Math.max(o,i),11,11,sg,'#1b191d','#9aa0a8')}K.layer();
 // the body's sides: four lockers a side, the pump's panel behind the cab, arches over the wheels
 const side=sg=>whTx(key+'s'+sg,F0,hB-hb,(q,w,H_)=>{const u=z=>hB-z,rd=(s,l)=>sg>0?s:w-s-l,B=(c,s,z,l,k)=>spR(q,c,rd(s,l),u(z+k),l,k);spR(q,R,0,0,w,H_);B(RL,0,hB-1.6,w,1.6);
   for(const[s,l,z]of[[3,17,15],[38.4,22,26],[63,24,15],[89,17,15]]){B(BK,s,z,l,45-z);B('#aeb4bc',s+1,z+1,l-2,43-z);for(let y=z+3;y<43;y+=3)B('#868c96',s+1,y,l-2,1);B('#5a5e66',s+l/2-3,z+2.4,6,1.6)}
   B(BK,109,15,20,30);B('#8a9098',110,16,18,28);for(const[x,y]of[[113,39],[119,39],[125,39],[113,33],[125,33]]){B('#f4f4ee',x-2,y-2,4,4);B('#c8302a',x-.4,y-.4,1.6,.9)}for(const x of[114,122]){q.fillStyle=BK;q.beginPath();q.arc(rd(x,0),u(22),3.4,0,7);q.fill();q.fillStyle='#d8b03a';q.beginPath();q.arc(rd(x,0),u(22),2.2,0,7);q.fill()}B('#c8302a',118,27,2,3);
   B('#fff6e0',0,19.4,109,3);B('#f0c040',0,18,109,1.2);for(const x of[24,50]){q.fillStyle='#120f14';q.beginPath();q.arc(rd(x,0),u(11),14,Math.PI,0);q.fill();q.strokeStyle=Rd;q.lineWidth=1.6;q.beginPath();q.arc(rd(x,0),u(11),14.4,Math.PI,0);q.stroke()}B('#ffa040',1,25,2,3);B(Rd,0,hb,w,2.4)}),
  rear=whTx(key+'r',W,hB-hb,(q,w,H_)=>{spR(q,R,0,0,w,H_);q.save();q.beginPath();q.rect(1,15,w-2,H_-17);q.clip();for(let i=-6;i<12;i++){q.fillStyle=i%2?'#e8b830':'#c8302a';for(const m of[1,-1]){q.beginPath();q.moveTo(w/2,15+i*6);q.lineTo(w/2+m*w/2,15+i*6+16);q.lineTo(w/2+m*w/2,21+i*6+16);q.lineTo(w/2,21+i*6);q.fill()}}q.restore();spR(q,BK,w/2-9,3,18,20);spR(q,'#aeb4bc',w/2-8,4,16,18);for(let y=6;y<21;y+=3)spR(q,'#868c96',w/2-8,y,16,1);for(const x of[2,w-7]){spR(q,'#ff4a3a',x,4,5,5);spR(q,'#ffb0a0',x+1,5,2,2);spR(q,'#ffa040',x,10,5,3)}}),
  top=whTx(key+'t',W,F0,(q,w,H_)=>{spR(q,RL,0,0,w,H_);spR(q,R,3,0,w-6,H_);for(const x of[4,w-13]){spR(q,'#8a9098',x,3,9,H_-10);for(let y=5;y<H_-10;y+=3)spR(q,'#767c86',x,y,9,1)}spR(q,'#201c22',14,3,w-28,86);
    // the hose, folded to and fro
    for(let i=0;i<6;i++)for(let y=4;y<88;y+=2)spR(q,(y>>1)%2?'#d9c884':'#b8a462',15+i*(w-30)/6,y,(w-30)/6-.8,2);spR(q,'#c8302a',16,80,3,4);spR(q,'#2f6fd0',26,82,3,4)});
 whBox(K,0,F0,-h,h,hb,hB,R,BK,{nt:side(-1),pt:side(1),s0:rear,top});for(const sg of[1,-1])K.rod([2,sg*(h-1.4),hB+3],[F0-22,sg*(h-1.4),hB+3],1.3,CH).rod([2,sg*(h-1.4),hB],[2,sg*(h-1.4),hB+3],1.3,CH).rod([F0/2-10,sg*(h-1.4),hB],[F0/2-10,sg*(h-1.4),hB+3],1.3,CH).rod([F0-22,sg*(h-1.4),hB],[F0-22,sg*(h-1.4),hB+3],1.3,CH);
 // the cab for six: two doors a side, its windows, the pump operator's grab rails
 const cb=46,cs=sg=>whTx(key+'c'+sg,cb,cb,(q,w,H_)=>{const u=z=>hb+cb-z,rd=(s,l)=>sg>0?s:w-s-l,B=(c,s,z,l,k)=>spR(q,c,rd(s,l),u(z+k),l,k);spR(q,R,0,0,w,H_);B('#fff6e0',0,hb+cb-4,w,4);for(const[s,l]of[[2,17],[21.6,15]]){B(BK,s,16,l,37);B(R,s+1,17,l-2,35);B(BK,s+1.6,35,l-3.2,16);B(GL,s+2.4,36,l-4.8,14);B('rgba(255,255,255,.45)',s+3.6,46,4,1.6);B(CH,s+l-5.4,31,3.6,1.4)}B('#fff6e0',0,19.4,w,3);B('#f0c040',0,18,w,1.2);spPix(q,'FIRE',rd(11,0),u(30.6),'#ffe48a',1,'c');
    q.fillStyle='#120f14';q.beginPath();q.arc(rd(cb-28,0),u(11),14,Math.PI,0);q.fill();q.strokeStyle=Rd;q.lineWidth=1.6;q.beginPath();q.arc(rd(cb-28,0),u(11),14.4,Math.PI,0);q.stroke();B('#ffa040',cb-3,26,2.4,3);B(Rd,0,hb,w,2.4)}),
  fr=whTx(key+'f',W-4,cb,(q,w,H_)=>{const u=z=>hb+cb-z;spR(q,R,0,0,w,H_);spR(q,'#fff6e0',0,0,w,4);spR(q,BK,2,u(53),w-4,19);for(const x of[3,w/2+.6]){spR(q,GL,x,u(52),w/2-3.6,17);spR(q,'rgba(255,255,255,.45)',x+2,u(50),6,1.6);spR(q,BK,x+8,u(37.4),9,1)}spR(q,'#fff6e0',0,u(31),w,2.4);spR(q,BK,10,u(28),w-20,11);for(let y=u(27);y<u(18);y+=2)spR(q,CH,11,y,w-22,1);for(const x of[1.4,w-8.4]){spR(q,CH,x,u(28),7,9);spR(q,'#f2e6b0',x+1,u(27),5,5);spR(q,'#fffbe0',x+1.6,u(26),3,2.4);spR(q,'#ff4a3a',x+1,u(21.6),5,2)}});
 whBox(K,F0,L,-h+2,h-2,hb,hb+cb,RL,BK,{nt:cs(-1),pt:cs(1),s1:fr,s0:whTx(key+'cb',W-4,cb,(q,w,H_)=>{spR(q,Rd,0,0,w,H_);spR(q,'#fff6e0',0,0,w,2)}),top:whTx(key+'ct',W-4,cb,(q,w,H_)=>{spR(q,'#fff6e0',0,0,w,H_);spR(q,'#e6dcc4',2,2,w-4,H_-4);spR(q,'#d6caae',w/2-7,8,14,10);for(let y=10;y<17;y+=2)spR(q,'#a89c80',w/2-6,y,12,1)})});
 K.box(L-.5,L+4,-h+1,h-1,hb-4,hb+4,CH,'#8a9098',{end:whTx(key+'bm',W-2,8,(q,w,H_)=>{for(let x=0,i=0;x<w;x+=5,i++)spR(q,i%2?'#e8e8e4':'#c8302a',x,0,5,H_);spR(q,'rgba(20,16,22,.4)',0,H_-2,w,2)})}).layer();
 // the light bar over the windscreen; the ladder on its rack from the tail to the cab, both rails and every rung
 K.box(L-20,L-10,-16,16,hb+cb,hb+cb+2,'#3a3d46',BK).box(L-19,L-11,-16,-4,hb+cb+2,hb+cb+7,'#ff6a5a','#e0362a').box(L-19,L-11,4,16,hb+cb+2,hb+cb+7,'#ff6a5a','#e0362a').box(L-19,L-11,-4,4,hb+cb+2,hb+cb+5.4,'#f4f1e6','#c8ccd4');
 for(const s of[14,F0-30]){K.rod([s,-11,hB],[s,-11,hB+9],1.8,'#6a6e76').rod([s,11,hB],[s,11,hB+9],1.8,'#6a6e76').rod([s,-12,hB+9],[s,12,hB+9],2,'#8a9098')}K.layer();
 for(let s=1;s<F0-4;s+=8.4)K.rod([s,-8.6,hB+12],[s,8.6,hB+12],1.5,'#b8bec6');for(const t of[-9,9])K.rod([-7,t,hB+12],[F0-3,t,hB+12],2.6,'#dfe3e9');K.layer();for(let s=9.2;s<F0-14;s+=8.4)K.rod([s,-6,hB+15],[s,6,hB+15],1.3,'#a2a8b1');for(const t of[-6.4,6.4])K.rod([2,t,hB+15],[F0-10,t,hB+15],2,'#c8ccd4');
 const M=K.done(hb+cb+7);M.vl={Fr:K.Fr,L,W,hf:24,hr:41,bar:[L-15,16,hb+cb+5]};return M}

// ---- the taxi: a yellow sedan with a chequered band and its lit sign on the roof ----
const HWTAXI=Object.assign({},HWCAR.sedan,{id:'taxi',col:'#e8b82e',deco:(q,u)=>{for(let i=0;i<24;i++)for(let j=0;j<2;j++)spR(q,(i+j)%2?'#1c1a20':'#f4f0e0',6+i*2.9,u(19.6-j*2.6),2.9,2.6)},
 top:(v,Fr,CT)=>{const p=Fr.W3(42,0,0),Q=pvpKit({x:p[0],y:p[1],a:v.a},0),tx=whTx('hw|txs',44,18,(q,w,h)=>{spR(q,'#1c1a20',0,0,w,h);spR(q,'#fff3c4',1.6,1.6,w-3.2,h-3.2);q.save();q.translate(w/2,h/2+.6);q.scale(1,1.25);kpText(q,'TAXI',0,0,w-6,12,'#1c1a20','Arial Black, Arial, sans-serif');q.restore()}),{W3,V3}=Q.Fr;
  // (across the roof, its words to both sides of the car, whichever way it stands)
  Q.box(-9,9,-2.4,2.4,CT,CT+9,'#fff6d6','#d8c080');const f=(a,b,t,n)=>hwQuad(Q,W3(a,t,CT+.4),W3(b,t,CT+.4),W3(b,t,CT+8.8),W3(a,t,CT+8.8),n,'#fff3c4',tx);f(-9,9,2.5,V3(0,1,0));f(9,-9,-2.5,V3(0,-1,0));return{F:Q.F,h:9,lamp:Q.Fr.W3(0,0,CT+5)}}});
function hwTaxi(v){const M=hwCar(v,HWTAXI),p=M.vl&&M.vl.Fr.W3(42,0,45);if(p)M.lamps=[[p[0],p[1],p[2],'#ffe9a8',20]];return M}

for(const[k,m]of[['hmv',hwHmv],['mtruck',hwLorry],['ftruck',hwTreats],['bus',hwBus],['taxi',hwTaxi]])s2Veh(k,m);
// ---------- what the shared vehicles leave out, on this map only ----------
// the kinds with looks of their own here: the smashed and the burnt-out cars, a pickup on its roof
const HWVEH={sedan:v=>v.dmg||v.burn?hwCar(v,HWCAR.sedan):null,suv:v=>v.dmg?hwCar(v,HWCAR.suv):null,van:v=>v.dmg?hwCar(v,HWCAR.van):null,pickup:v=>v.ov?hwFlipped(v):v.dmg?hwCar(v,HWCAR.pickup):null,
 trailer:hwTrailer,cab:hwCab,fire:hwEngine};
// where the lamps of the ones that have none told are (vehicle-lights.js): L how long it is, hf and hr how high the front and the rear lamps are, bar its light bar
const HWVL={hatch:{L:84,W:36,hf:16,hr:19},fire:{L:178,W:46,hf:24,hr:22,bar:[143,16,64]},semi:{L:292,W:44,hf:24,hr:22},cab:{L:66,W:40,hf:24,hr:12},trailer:{L:222,W:44,hf:30,hr:28},amb:{L:104,W:42,hf:21,hr:33,bar:[47,17,60]}};
{const add=pvVehAdd;pvVehAdd=function(g,o){if(!o||!o.veh||!PVPQ||!hwOn())return add(g,o);const k=o.veh,old=PVVK[k],own=HWVEH[k];if(!old)return add(g,o);
  const fn=v=>{let M=null;if(own){try{M=own(v)}catch(e){hwErr.push(k+': '+e.message)}}M=M||(typeof old=='function'?old(v):pvvCar(v));const l=HWVL[k];if(M&&l&&!M.vl)M.vl={Fr:pvvFrame(v.x,v.y,[Math.cos(v.a),Math.sin(v.a)],l.L),L:l.L,W:l.W,hf:l.hf,hr:l.hr,bar:l.bar||null};return M};
  if(old.opt)fn.opt=old.opt;const n=PVPQ.length;PVVK[k]=fn;let r=0;try{r=add(g,o)}finally{PVVK[k]=old}
  // a model of boxes at an angle is sorted by its body as it stands, not by the square round it
  if(r&&PVPQ[n]&&!PVPQ[n].ob){const v=cmVeh(o),c=Math.cos(v.a),s=Math.sin(v.a),a=k=='semi'?[-146,76]:[-v.L/2,v.L/2];PVPQ[n].ob=[[a[0],-1],[a[1],-1],[a[1],1],[a[0],1]].map(([x,t])=>[v.x+x*c-t*v.W/2*s,v.y+x*s+t*v.W/2*c]);if(k=='semi'&&PVPQ[n+1])PVPQ[n+1].ob=[[80,-1],[146,-1],[146,1],[80,1]].map(([x,t])=>[v.x+x*c-t*22*s,v.y+x*s+t*22*c])}return r}}

// ================= the dead by the ambulance =================
// Covered up they are flat pictures on the ground everywhere else; here a body under its sheet and a zipped bag have their shape. Low: people step over them.
// A soft long shape from its cross-sections S [place along it, half its width, how high]; tx: its picture from above, 72 by 28 (one px a unit, its middle on the piece's)
function hwLoft(K,S,tx,col){const{W3,V3}=K.Fr,Q=[[-1,0],[-.72,.78],[0,1],[.72,.78],[1,0]],at=(i,j)=>[S[i][0],Q[j][0]*S[i][1],Q[j][1]*S[i][2]];
 // (its outline in its own colour first, so that the road doesn't show in the seams between its faces)
 for(const[k,z]of[[1,0],[.72,.78]])K.F.push({P:S.map(p=>W3(p[0],-p[1]*k,p[2]*z)).concat(S.slice().reverse().map(p=>W3(p[0],p[1]*k,p[2]*z))),n:[0,0,1],col:pcSh(col,.93)});K.layer();
 for(let i=0;i+1<S.length;i++)for(let j=0;j+1<Q.length;j++){const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1),u=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],w=[d[0]-b[0],d[1]-b[1],d[2]-b[2]];let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)||1;n=n.map(x=>x/l);if(n[2]<0)n=n.map(x=>-x);if(n[2]<.12)n[2]=.12;
  const zs=-n[0]/n[2],zt=-n[1]/n[2],m=[(a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+b[2]+c[2]+d[2])/4],o=[-36,-14];
  // (its light baked into the picture: no outline round each face, it is cloth)
  const N=V3(...n),lit=(N[0]*-.5+N[1]*-.25+N[2]*.83),k=Math.max(0,Math.min(.48,Math.round((.96-lit)*.7/.06)*.06));K.F.push({P:[a,b,c,d].map(p=>W3(...p)),n:N,col,bare:1,tex:k?pvvShadeTex(tx,k):tx,O:W3(o[0],o[1],m[2]+(o[0]-m[0])*zs+(o[1]-m[1])*zt),Ua:[...V3(1,0,0).slice(0,2),zs],Va:[...V3(0,1,0).slice(0,2),zt]})}
 K.S.push({P:S.map(s=>W3(s[0],-s[1]*.8,s[2]*.6)).concat(S.slice().reverse().map(s=>W3(s[0],s[1]*.8,s[2]*.6))),lo:0});return K}
const HWBODY={sheetbody:v=>{const K=pvpKit(v,0),k=Math.floor(hwH(v.x,v.y,2)*3),tx=whTx('hw|sheet'+k,72,28,(q,w,h)=>{spR(q,'#ebe9e3',0,0,w,h);for(const[x,l]of[[17,14],[27,18],[38,16],[48,14],[57,12]]){spR(q,'#cbc9c2',x+(k*3)%4,h/2-l/2,1.4,l);spR(q,'#fbfaf6',x+1.6+(k*3)%4,h/2-l/2,1,l)}spR(q,'#d3d1ca',12,h-6,52,1.2);spR(q,'#d3d1ca',14,5,46,1);
   const b=(x,y,r,a)=>{for(const[e,c]of[[1,'rgba(150,34,38,'+a*.6+')'],[.66,'rgba(122,20,26,'+a+')']]){q.fillStyle=c;q.beginPath();for(let i=0;i<=11;i++){const t=i/11*6.2832,R=r*e*(.78+.42*pvHash(i%11,k+Math.round(x),57));q.lineTo(x+Math.cos(t)*R*1.25,y+Math.sin(t)*R)}q.fill()}};b(31+k*2,14,6,.75);b(12.5,13,3.4,.6)});
  return hwLoft(K,[[-32,2,.4],[-29,6.6,7.4],[-24,8.2,10.8],[-18.5,8,8.6],[-10,12.2,10.8],[3,12.2,11],[16,10,8],[26,9.4,8],[31,8.2,10.8],[34.6,4,.4]],tx,'#ebe9e3').done(11)},
 bodybag:v=>{const K=pvpKit(v,0),tx=whTx('hw|bbag',72,28,(q,w,h)=>{spR(q,'#2f3238',0,0,w,h);spR(q,'#3f434b',6,7,60,1.4);spR(q,'#1c1e22',5,20,62,1.2);for(const x of[20,33,47,58]){spR(q,'#23252a',x,5,1.4,18);spR(q,'#4a4e57',x+1.6,6,.9,8)}spR(q,'#15161a',7,12.6,58,2.8);spR(q,'#a2a8b0',7,13.5,58,1);spR(q,'#e0e4e8',62,12.4,3,3);spR(q,'#d8d4c4',24,16.6,9,4.6);spR(q,'#8a3a34',25,17.6,5,1)});
  hwLoft(K,[[-34,2.4,.4],[-30,8,7],[-22,10,9.6],[-6,11.6,10.6],[12,10.4,8.8],[27,8.8,7.8],[33.6,3,.4]],tx,'#2f3238').layer();for(const s of[-16,14])for(const t of[-1,1])K.rod([s-4,t*10.4,3],[s-3,t*13,1.6],1.3,'#8a3a34').rod([s-3,t*13,1.6],[s+3,t*13,1.6],1.3,'#8a3a34').rod([s+3,t*13,1.6],[s+4,t*10.4,3],1.3,'#8a3a34');return K.done(11)}};
{const dd=cmDecDraw;cmDecDraw=function(g,o){const f=PVPQ&&o&&HWBODY[o.dc];if(f&&hwOn()&&hwCan()){try{const M=f({x:o.x,y:o.y,a:(o.r||0)*Math.PI/180,o});M.low=1;if(pvpQueue(g,M))return}catch(e){hwErr.push(o.dc+': '+e.message)}}return dd(g,o)}}

// ================= smoke =================
// A smoke point of this map is drawn in pixel puffs over everyone, from what smokes at its own height: black off a burning wreck (the big fire's smoke), pale steam out of a
// smashed radiator. (The game's own smoke is see-through discs that lie on the ground under the cars.)
const HWSC=['#9a9fa5','#b9bec3','#dfe2e4'],HWSP=new Map();
function hwPuff(r,tone,k){const id=r*100+tone*10+k;let c=HWSP.get(id);if(c)return c;c=pvvMk(r*2+1,r*2+1,q=>{q.fillStyle=HWSC[tone];for(let y=-r;y<=r;y++){const w=Math.floor(Math.sqrt(r*r-y*y+r*.6));for(let x=-w;x<=w;x++)if(x>=-r&&x<=r&&!(k&&FXBY[(y+r&3)*4+(x+r&3)]<FXSD[k]*16))q.fillRect(x+r,y+r,1,1)}});HWSP.set(id,c);return c}
// steam: small round puffs that leave the height up, swell and thin out as they rise and drift east
function hwSteam(G,o,t){const P=2,T=Math.floor(t*12)/12,N=8,pr=dpPr({x:cam.x+W/2,y:cam.y+pvViewH()/2+PVK},PVZ),B=[];for(let k=0;k<N;k++){const p=(T*.17+k/N+cmR(o,k,78)*.05)%1,q=pr(o.x+(cmR(o,k,79)-.5)*13+p*p*46+Math.sin(T*.8+k*1.7)*4*p,o.y+(cmR(o,k,81)-.5)*7,o.up+p*92);B.push([p,Math.round(q[0]/P)*P,Math.round(q[1]/P)*P,Math.max(1,Math.round((4+p*15)*(.75+.5*cmR(o,k,80))/P)),0])}
 B.sort((a,b)=>a[0]-b[0]);const sm=G.imageSmoothingEnabled,a0=G.globalAlpha,put=(x,y,r,c)=>{const I=hwPuff(r,c,0);G.drawImage(I,x-r*P,y-r*P,I.width*P,I.height*P)};G.imageSmoothingEnabled=false;
 // (it thins out in clear steps, each puff whole: pale dots over the road looked like a chessboard)
 for(const[p,x,y,r]of B.reverse()){G.globalAlpha=a0*(p<.1?.35:p<.45?.62:p<.65?.44:p<.82?.26:.12);put(x,y,r,0);put(x-Math.round(r*.18)*P,y-Math.round(r*.22)*P,Math.max(1,Math.round(r*.74)),1);if(r>2)put(x-Math.round(r*.34)*P,y-Math.round(r*.4)*P,Math.max(1,Math.round(r*.42)),2)}G.globalAlpha=a0;G.imageSmoothingEnabled=sm}
// the map's smoke points out of the game's list, into the ones drawn over people (kit-effects.js, cmFxTop)
function hwSmokes(){for(const s of SM.splice(0)){const F=(CMOB||[]).find(q=>(q.fx=='fire'||q.fx=='blaze')&&Math.hypot(q.x-s.x,q.y-s.y)<60),o=F?{x:F.x,y:F.y,sc:.42,o:{up:18}}:{x:s.x,y:s.y,up:34};HS.CX.T.push({o:{x:s.x,y:s.y},a:1,f:{top(b,t){if(b.x<cam.x-160||b.x>cam.x+W+160||b.y<cam.y-60||b.y>cam.y+pvViewH()+320)return;(F?fxPixSmoke:hwSteam)(X,o,t)}}})}}
// the flames of a burnt-out car stand in its shell, not on the road under it
{const b0=vlBind;vlBind=function(V){b0(V);if(HS&&HS.CM===HWID)for(const e of V.FXF||[])if(e.m.src&&e.m.src.burn&&!po(e.o,'up',0))e.o=Object.assign({},e.o,{o:Object.assign({},e.o.o,{up:18})})}}
{const f=smk;smk=function(dt){if(SM.length&&HS&&HS.CX&&HS.CX.T&&HS.CM===HWID&&hwOn()&&HS.FT)hwSmokes();return f(dt)}}

// ================= Officer Ray's slide =================
// The highway's own boss slides over whatever is in his way (bosses/officer-ray.js). Seen flat that was a hop of 14 px across the picture; among pieces with a height he
// went through the cars. Here he gets over what a man can get over (a car, a rail, the median, sandbags: nothing higher than max), up on it, across it at the height it
// has there, and down on the other side, and what is lower than his feet does not hide him.
const HWSL={max:51,up:.3,down:.2,v:390,min:.42};   // up, down: their shares of the slide's time; v: px a second; min: the shortest slide, s
// how high the pieces are that stand at a point of the ground (m: that much round them); 0: none
function hwTopAt(x,y,m=14){const V=HS&&HS.PV;let H=0;for(const p of V&&V.PP||[]){const M=p.v3;if(!M||M.ov||M.low||x<p.x-m||x>p.x+p.w+m||y<p.y-m||y>p.y+p.h+m)continue;
  if(M.EX&&M.EX.length){// a car: its body's and its cabin's outline seen from the side
   for(const e of M.EX){const O=e.Fr.W3(0,0,0),a=e.Fr.V3(1,0,0),b=e.Fr.V3(0,1,0),s=(x-O[0])*a[0]+(y-O[1])*a[1],t=(x-O[0])*b[0]+(y-O[1])*b[1];if(t<e.t0-m||t>e.t1+m)continue;for(let i=0;i<e.P.length;i++){const p0=e.P[i],p1=e.P[(i+1)%e.P.length],s0=Math.min(p0[0],p1[0]),s1=Math.max(p0[0],p1[0]);if(s<s0-(i?0:m)||s>s1)continue;H=Math.max(H,s1-s0<.01?Math.max(p0[1],p1[1]):p0[1]+(p1[1]-p0[1])*cl((s-p0[0])/(p1[0]-p0[0]),0,1))}
    for(const p0 of e.P)if(Math.abs(p0[0]-s)<m)H=Math.max(H,Math.min(p0[1],30))}
   if(!M.BX||!M.BX.length)continue}
  if(M.over){H=Math.max(H,M.H);continue}
  for(const e of pvHideParts(V,{ck:p,mx:p.mx,my:p.my,fp:p.fp||[]}))if((!e.thin||Math.max(e.x1-e.x0,e.y1-e.y0)>20)&&x>e.x0-m&&x<e.x1+m&&y>e.y0-m&&y<e.y1+m)H=Math.max(H,e.hi)}return H}   // (a thin part counts when it is long: a rail, not a reflector post beside it)
{const v0=svVault;svVault=function(z,a0){if(!hwOn()||!HS.FT||!HS.PV)return v0(z,a0);const at=(x,y,m,f)=>wlAt(x,y).some(w=>f(w)&&x>w[0]-m&&x<w[0]+w[2]+m&&y>w[1]-m&&y<w[1]+w[3]+m);
  for(const da of[0,.45,-.45,.9,-.9]){const a=a0+da,c=Math.cos(a),s=Math.sin(a);let hit=-1,top=0;
   for(let d=8;d<300;d+=6){const x=z.x+c*d,y=z.y+s*d;if(x<30||y<30||x>WW-30||y>WH-30||at(x,y,2,w=>!w[4]))break;const b=at(x,y,6,()=>1);
    if(b){const h=hwTopAt(x,y+CMFTY);if(!h||h>HWSL.max||hit<0&&d>70)break;top=Math.max(top,h);if(hit<0)hit=d}
    if(hit>=0&&!b&&d-hit>14&&svOK(x+c*10,y+s*10)){const dx=x+c*10,dy=y+s*10,L=Math.hypot(dx-z.x,dy-z.y);return{sx:z.x,sy:z.y,dx,dy,t:0,T:Math.max(HWSL.min,L/HWSL.v),a:hit/L,b:(d-4)/L,top,h:0}}}}
  return null}}
// how far up someone's feet at the ground point y are on the screen when they stand h high there
const hwLift=(y,h)=>{const s=1/(1-h/PVZ);return(cam.y+pvViewH()/2+PVK-y)*(s-1)};
{const p0=svPolUpd;svPolUpd=function(z,...r){const q=p0(z,...r),J=z.vt;if(J&&J.top){const u=Math.min(1,J.t/J.T),{up,down}=HWSL,k=u<up?J.a*(u/up):u>1-down?J.b+(1-J.b)*(u-1+down)/down:J.a+(J.b-J.a)*(u-up)/(1-up-down);
   z.x=J.sx+(J.dx-J.sx)*k;z.y=J.sy+(J.dy-J.sy)*k;J.h=J.top*(u<up?Math.sin(u/up*1.5708):u>1-down?1-((u-1+down)/down)**2:1);z.alt=J.h<4?0:Math.max(5,hwLift(z.y+22,J.h))}return q}}   // (5: from 4 up he can't be hit, as before)
{const c0=pvActClipV2;pvActClipV2=function(x,y,big,who){const V=HS&&HS.PV,J=who&&who.vt;if(!J||!J.top||!V||!V.PH)return c0(x,y,big,who);const L=V.PH;V.PH=L.filter(q=>q.hi>J.h+3);try{return c0(x,y,big,who)}finally{V.PH=L}}}
{const o0=dpOverDraw;dpOverDraw=function(x,y,who){if(who&&who.vt&&who.vt.top)return;return o0(x,y,who)}}
// his own shadow goes up with him, onto what he slides over
{const d0=svDraw;svDraw=function(z){const J=z.vt;if(!J||!J.top||!(z.alt>4))return d0(z);const y=z.y,a=z.alt;z.y=y-a+4;z.alt=4;try{return d0(z)}finally{z.y=y;z.alt=a}}}
