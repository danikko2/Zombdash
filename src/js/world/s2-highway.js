//# world/s2-highway.js — Deadway Highway in the 2.5D view: its own models, wall looks, collision bases and lights (Dec 22, 2026)
//# The interstate's own things as real models: guard rails, the concrete median and its broken ends, sandbags and razor wire (paths that stand up: hwPath), the
//# median lights, the sign gantries, exit signs and billboards (overhead parts that go see-through over anyone they hide: hwOver), the roadblock's gear, the army's
//# and the ice cream truck, the school bus, the taxi, and the wrecks (smashed fronts, broken glass, burnt out, on their roof: hwWreck). Everything here is on this map
//# only, but the vehicles that had no model at all (s2Veh: the five maps of Section 2). Its map script: tools/gen/section2-highway.js.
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
  for(const[i,d]of[[0,-1],[S.length-1,1]]){if(i<i0||i>i1||hwEdge(...S[i])||j[i?1:0])continue;const q=at(i,-1.6,0),w=pvpKit({x:q[0],y:q[1],a:0},0);whCone(w,0,0,4.7,4.7,lo,hi,[[lo,'#8d939c'],[lo+2,'#bcc2ca'],[lo+6,'#5f656e'],[lo+10,'#b0b6bf'],[hi-2.4,'#e2e6ec']],10);K.F.push(...w.F);K.HX.push(...w.HX)}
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
function hwMile(v){const o=v.o||{},K=pvpKit(v,0),t=String(o.tx||'13').toUpperCase().slice(0,3),h0=50,h1=100,tx=whTx('hw|mm|'+t,18,36,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,'#f4f1e6',1,1,w-2,h-2);spR(q,'#1d7a3e',2,2,w-4,h-4);spR(q,'#2a9150',2,2,w-4,1);tpWords(q,'MILE',w/2+.4,4,'#f4f1e6',1,1);[...t].forEach((c,i)=>tpWords(q,c,w/2,11+i*(t.length>2?8:12),'#f4f1e6',t.length>2?2:3,t.length>2?1:2))});
 K.box(-3,3,-3,3,0,1.6,'#6a6e78','#4a4e58');tpPost(K,h1-3);twPlate(K,tx,-10,10,.4,h0,h1,'#8a9098');return tpPostB(K,h0,h1-4).done(h1)}
// ---- an emergency call box: a yellow cabinet on a post, its handset behind a little door, a solar panel on top ----
function hwCall(v){const K=pvpKit(v,0),Y='#e8c040',YD='#b8922a',f=whTx('hw|cb',18,30,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,Y,1,1,w-2,h-2);spR(q,'#f6dc78',1,1,w-2,1);spR(q,'#2f5fa8',3,3,12,9);tpWords(q,'SOS',9.4,5,'#ffffff',1,1);spR(q,'#16111c',3,14,12,12);spR(q,'#3a3d46',4,15,10,10);spR(q,'#16111c',6,16,3,8);spR(q,'#c83a2e',6.6,17,1.8,6);spR(q,'#9aa0a8',11,16,2,1);spR(q,'#9aa0a8',11,18,2,1);spR(q,'#ff5a4a',11,22,2,2)});
 K.box(-4,4,-4,4,0,2.4,'#8a8f98','#5a5e66').rod([0,-1,2],[0,-1,104],3.4,HWST).layer().box(-9,9,-4.6,4.6,52,88,'#f0cc58',YD,{pt:f,nt:whTx('hw|cbb',18,30,(q,w,h)=>{spR(q,YD,0,0,w,h);spR(q,Y,1,1,w-2,h-2);spR(q,'#2f5fa8',3,5,12,9);tpWords(q,'SOS',9.4,7,'#ffffff',1,1)})}).box(-10,10,-5.4,5.6,88,90.5,'#f6dc78',YD).layer();
 // the panel, tilted to the south
 const{W3,V3}=K.Fr,q=(s,k)=>W3(s,-7+k*13,113-k*7),pv=whTx('hw|pv',22,14,(q,w,h)=>{spR(q,'#c8ccd4',0,0,w,h);spR(q,'#1a2a4e',1,1,w-2,h-2);q.fillStyle='#4a6aa8';for(let x=5;x<w-1;x+=5)q.fillRect(x,1,1,h-2);q.fillRect(1,h/2,w-2,1);spR(q,'rgba(200,220,255,.4)',2,2,5,2)});
 hwQuad(K,q(-11,1),q(11,1),q(11,0),q(-11,0),V3(0,.47,.88),'#1a2a4e',pv);for(const[a,b]of[[[-11,1],[11,1]]])K.F.push({P:[W3(a[0],6,106),W3(b[0],6,106),W3(b[0],6,104.6),W3(a[0],6,104.6)],n:V3(0,1,0),col:'#8a9098'});K.S.push({P:[q(-11,1),q(11,1),q(11,0),q(-11,0)]});K.hide([[-11,-7],[11,-7],[11,6],[-11,6]].map(p=>W3(p[0],p[1],0)),104,113);
 return K.done(113)}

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
function hwBill(k){return v=>{const K=pvpKit(v,0),h0=84,h1=236,w=150,C='#747a84',t=-6;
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
s2Own('highway',{gantry:[hwGantry,0,hwGaBase],hwsign:[hwExit,2,{bs:[[-77,-12,-63,1],[63,-12,77,1]],s:1}],bbwest:[hwBill('west'),4,{bs:[[-105,-28,-75,-4],[75,-28,105,-4]],s:1}],bbarmy:[hwBill('army'),4,{bs:[[-105,-28,-75,-4],[75,-28,105,-4]],s:1}]});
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
 // the beams
 const LT=PVMD&&PVMD.lt,P_=LT&&typeof cmLtP=='function'?cmLtP(LT.t):null,k=P_?P_.lit*Math.max(0,Math.min(1,+LT.a||0)):0;if(k>.02){K.layer();for(const s of[-13,13])K.F.push({P:[W3(s-7,8,HB+2),W3(s+7,8,HB+2),W3(s*1.3+30,112,0),W3(s*1.3-30,112,0)],n:[0,0,1],gl:cmLtRGB(LC).concat(Math.min(.3,.08+k*.26))})}
 return tpLit(K.done(HB+15),K,[[-13,9,HB+5,LC,28],[13,9,HB+5,LC,28]])}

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
 K.hide([[-17,-17],[17,-17],[17,17],[-17,17]].map(p=>Fr.W3(p[0],p[1],0)),29,HC+14);K.S.push({P:[[-11,-14],[11,-14],[11,14],[-11,14]].map(p=>Fr.W3(p[0],p[1],HC+12)),lo:30});const M=K.done(HC+15);M.bb=[v.x-26,v.y-26,v.x+26,v.y+26];
 Object.defineProperty(M,'lamps',{get(){const a=now();return[[p0[0]+Math.cos(a)*11,p0[1]+Math.sin(a)*11,HC,LC,46]]}});return M}

// ---- the camp's flag on its pole: cloth in five folds, the unit's yellow patch ----
function hwFlag(v){const K=pvpKit(v,0),{W3,V3}=K.Fr,H_=132,n=6,FW=38,FH=25,A=['#5a6b3c','#4c5b32'];K.box(-6,6,-6,6,0,4,HWCN[3],HWCN[1]).layer().rod([0,0,4],[0,0,H_*.55],3.4,'#8a9098').rod([0,0,H_*.55],[0,0,H_],2.6,'#9aa0a8').box(-2,2,-2,2,H_,H_+3.4,'#e8c040','#b8922a').rod([1.8,0,20],[1.8,0,H_-3],.7,'#c8c4b8').layer();
 const y=i=>Math.sin(i*1.25)*3.4,z=i=>-i*i*.32;for(let i=0;i<n;i++){const s0=2+i*FW/n,s1=2+(i+1)*FW/n,t0=y(i),t1=y(i+1),d=Math.hypot(s1-s0,t1-t0),nx=-(t1-t0)/d,nt=(s1-s0)/d,q=(s,t,k,h)=>W3(s,t,H_-3+z(k)-h),c=t1>t0?A[1]:A[0];
  for(const sg of[1,-1])K.F.push({P:[q(s0,t0,i,FH),q(s1,t1,i+1,FH),q(s1,t1,i+1,0),q(s0,t0,i,0)],n:V3(nx*sg,nt*sg,0),col:sg>0?c:pcSh(c,.8)});
  if(i>=2&&i<=3)for(const sg of[1,-1])K.F.push({P:[q(s0,t0+.2*sg,i,FH*.68),q(s1,t1+.2*sg,i+1,FH*.68),q(s1,t1+.2*sg,i+1,FH*.32),q(s0,t0+.2*sg,i,FH*.32)],n:V3(nx*sg,nt*sg,0),col:'#e8d070'});
  K.S.push({P:[q(s0,t0,i,FH),q(s1,t1,i+1,FH),q(s1,t1,i+1,0),q(s0,t0,i,0)]})}K.hide([[0,-4],[FW,-4],[FW,4],[0,4]].map(p=>W3(p[0],p[1],0)),H_-FH-12,H_-3);return K.done(H_+4)}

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
