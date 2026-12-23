//# world/s4-junction.js — Last Stop Junction in the 2.5D view: its own models, wall looks, collision bases and lights (Dec 23, 2026)
//# Its functions and constants start with jnc / JNC (one global scope: two modules with the same name, and the later one silently wins).
//# This file: the ground (patches with ragged edges, forest roads, cinder paths), the track network with its switches and crossings, the rolling stock, ground that is lower or higher than
//# the rest (track trench, turntable pit, car floors) and how people stand on it. The buildings, towers, loading places and small pieces: world/s4-junction-2.js.
const JNCID='builtin-junction',jncOn=d=>{d=d||(typeof PVMD!='undefined'?PVMD:null);return !!(d&&d.id===JNCID)};
const jncErr=[];   // what went wrong while building (the suite wants none)
// a number from 0 to 1 that goes by the spot a thing stands on, and a prop's own var
const jncH=(v,k)=>pvHash(Math.round(v.x),Math.round(v.y),k+3901),jncV=v=>v.o&&v.o.vr!=null?+v.o.vr:jncH(v,1);
const jncTx=(key,w,h,fn)=>whTx('jnc|'+key,w,h,fn);

// ================= the ground =================
// What a patch or a road is made of: a painter of one 32 px tile, as the terrains have. Cinders (black yard dirt, ash and coal dust), packed gravel, trodden earth, and the terrains' own
const JNCG={
 cinder(g,x,y,tx,ty){dsrCells(g,x,y,['#38342f','#3f3a34','#46413a','#4d4740'],150,3921);for(let i=0;i<13;i++){const u=x+Math.floor(cmH(tx*3+i,ty,3925)*30),v=y+Math.floor(cmH(tx,ty*3+i,3926)*30),k=cmH(tx+i,ty+i,3927);g.fillStyle=k<.3?'#26231f':k<.55?'#5d564c':k<.8?'#544b41':'#6f675b';g.fillRect(u,v,k>.6?3:2,2)}},
 gravel(g,x,y,tx,ty){dsrCells(g,x,y,['#6b6252','#726957','#7a705d','#827864'],190,3931);for(let i=0;i<15;i++){const u=x+Math.floor(cmH(tx*3+i,ty,3935)*30),v=y+Math.floor(cmH(tx,ty*3+i,3936)*30),k=cmH(tx+i,ty+i,3937);g.fillStyle=k<.35?'#5a5143':k<.7?'#94896f':'#a59a82';g.fillRect(u,v,k>.8?3:2,k>.6?2:1)}},
 dirt(g,x,y,tx,ty){dsrCells(g,x,y,['#54432f','#5c4a34','#645139','#6d5940'],170,3941);for(let i=0;i<8;i++){const u=x+Math.floor(cmH(tx*3+i,ty,3945)*30),v=y+Math.floor(cmH(tx,ty*3+i,3946)*30),k=cmH(tx+i,ty+i,3947);g.fillStyle=k<.5?'#46371f':k<.85?'#7a6548':'#8f8064';g.fillRect(u,v,k>.7?3:2,1)}},
 mud(g,x,y,tx,ty){dsrCells(g,x,y,['#3f3224','#473929','#4f402e'],120,3951);for(let i=0;i<5;i++){const u=x+Math.floor(cmH(tx*3+i,ty,3955)*28),v=y+Math.floor(cmH(tx,ty*3+i,3956)*30);g.fillStyle=i%2?'#35291c':'#5c4b37';g.fillRect(u,v,4,1)}}};
const jncGr=k=>JNCG[k]||(CMTI[k]&&CMTI[k].f)||JNCG.dirt;
const JNCGK=[['ballast','Track ballast'],['cinder','Cinders'],['gravel','Gravel'],['dirt','Trodden earth'],['mud','Mud'],['needles','Pine needles'],['meadow_dark','Dark meadow'],['meadow','Meadow'],['meadow_dry','Dry meadow']];
// draws tile painter f over every 32 px tile of a box where inside(x, y, amount) says so: whole tiles far from the edge, 4 px cells along it. dist(x, y): how far a point is from the edge
function jncCells(g,bb,f,inside,dist,amp){const x0=Math.max(0,Math.floor((bb.x0-amp-8)/32)),y0=Math.max(0,Math.floor((bb.y0-amp-8)/32)),x1=Math.ceil((bb.x1+amp+8)/32),y1=Math.ceil((bb.y1+amp+8)/32);
 for(let ty=y0;ty<y1;ty++)for(let tx=x0;tx<x1;tx++){const x=tx*32,y=ty*32,d=dist(x+16,y+16);if(d>24+amp*1.6){if(inside(x+16,y+16))f(g,x,y,tx,ty);continue}
  let n=0;g.save();g.beginPath();for(let j=0;j<8;j++){let r=-1;for(let i=0;i<=8;i++){const on=i<8&&inside(x+i*4+2,y+j*4+2,1);if(on&&r<0)r=i;else if(!on&&r>=0){g.rect(x+r*4,y+j*4,(i-r)*4,4);n+=i-r;r=-1}}}
  if(n){if(n<64)g.clip();f(g,x,y,tx,ty)}g.restore()}}
// how far an edge wanders at a place: slow waves and a fine crumble
const jncWob=(x,y,k)=>(dsrN(x,y,58,k)-.5)*2+(dsrN(x,y,19,k+3)-.5)*.9+(cmH(Math.floor(x/4),Math.floor(y/4),k+5)-.5)*.62;
function jncPatch(g,P,o){if(P.length<3)return;const B=P[0][0]===P[P.length-1][0]&&P[0][1]===P[P.length-1][1]?P:P.concat([P[0]]),amp=+po(o,'e',14),f=jncGr(po(o,'s','cinder')),k=3960+Math.round(cmR(o,1,1)*20);
 if(!hwCan()){g.fillStyle='#5a5348';if(g.fill)cmFillPoly(g,P,'#5a5348');return}
 jncCells(g,cmPolyBB(P),f,(x,y,e)=>e?cmPolyIn(P,x+jncWob(x,y,k)*amp,y+jncWob(x+900,y+300,k)*amp):cmPolyIn(P,x,y),(x,y)=>cmPolyDist(B,x,y),amp*1.7)}
cmAddPath({id:'jncpatch',n:'Ground patch (ragged edge)',cat:'shape',closed:1,pri:-116,def:{o:{s:'cinder',e:14}},opts:[['s','Ground',JNCGK],['e','Raggedness of its edge',[0,40]]],f:jncPatch});

// ---------- a line's own ruler: the nearest place on it to any point near it ----------
// points every 4 px with their headings, in squares of 64 px. at(x, y): {i, d (how far off, + to the right of its way), s}
function jncRib(P,step=4,sq=64){const Q=[];let run=0,want=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!(l>0))continue;while(want<=run+l){const t=(want-run)/l;Q.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);want+=step}run+=l}
 const n=Q.length,H_=Q.map((p,i)=>{const a=Q[Math.max(0,i-3)],b=Q[Math.min(n-1,i+3)];return Math.atan2(b[1]-a[1],b[0]-a[0])}),G=new Map(),key=(x,y)=>Math.floor(x/sq)*4096+Math.floor(y/sq);Q.forEach((p,i)=>{const k=key(p[0],p[1]);let L=G.get(k);if(!L)G.set(k,L=[]);L.push(i)});
 return{P:Q,H:H_,n,L:run,step,at(x,y,m=64){let b=-1,bd=m*m;const r=Math.ceil(m/sq);for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const L=G.get(key(x+i*sq,y+j*sq));if(L)for(const q of L){const e=(Q[q][0]-x)**2+(Q[q][1]-y)**2;if(e<bd){bd=e;b=q}}}
   if(b<0)return null;const h=H_[b],dx=x-Q[b][0],dy=y-Q[b][1];return{i:b,d:-Math.sin(h)*dx+Math.cos(h)*dy,s:b*step+Math.cos(h)*dx+Math.sin(h)*dy,e:Math.sqrt(bd)}},
  off:(i,d)=>[Q[i][0]-Math.sin(H_[i])*d,Q[i][1]+Math.cos(H_[i])*d]}}
// ---------- the forest road, a service lane, a cinder path ----------
const JNCRD={road:{t:'gravel',rut:[14,40],e:7},lane:{t:'cinder',rut:[15],e:9},path:{t:'cinder',rut:[],e:6}};
function jncRoad(g,P,o){const w=o.w||112,kd=po(o,'s','road'),T=JNCRD[kd]||JNCRD.road,f=jncGr(T.t);if(!hwCan()){cmLine(g,P,w,'#6e6455','butt');return}
 const R=jncRib(P),bb=cmPolyBB(P),h=w/2,off=(x,y)=>{const q=R.at(x,y,h+40);return q?q.e:1e3};
 // a dark damp edge where the road meets the forest floor, then the road itself, its wheel tracks, its crown and what lies on it
 if(kd!='path')jncCells(g,{x0:bb.x0-h,y0:bb.y0-h,x1:bb.x1+h,y1:bb.y1+h},JNCG.dirt,(x,y,e)=>off(x,y)<h+9+(e?jncWob(x,y,3981)*11:0),(x,y)=>Math.abs(off(x,y)-h-9),14);
 jncCells(g,{x0:bb.x0-h,y0:bb.y0-h,x1:bb.x1+h,y1:bb.y1+h},f,(x,y,e)=>off(x,y)<h-T.e*.6+(e?jncWob(x,y,3983)*T.e:0),(x,y)=>Math.abs(off(x,y)-h),T.e*1.6);
 g.save();for(const r of T.rut)for(const s of[-1,1])for(let i=2;i<R.n-1;i++){const k=dsrN(R.P[i][0],R.P[i][1],70,3985+r);if(k<.22)continue;const p=R.off(i,s*r+(dsrN(i*4,r*50,90,3986)-.5)*5);g.fillStyle='rgba(40,32,22,'+(.09+k*.16).toFixed(3)+')';g.save();g.translate(p[0],p[1]);g.rotate(R.H[i]);g.fillRect(-2.6,-4.5,5.2,9);if(i%3==0){g.fillStyle='rgba(210,196,160,.13)';g.fillRect(-2,-6,4,1.4)}g.restore()}
 if(kd=='road')for(let i=4;i<R.n-4;i+=3){const u=cmH(i,w,3987);if(u<.5){const p=R.off(i,(cmH(i,w,3988)-.5)*w*.92);g.fillStyle=u<.2?'#a89d86':u<.35?'#4e4536':'#8d826b';g.fillRect(p[0],p[1],3,2)}if(u>.93){const s=u>.965?1:-1,p=R.off(i,s*(h+3+cmH(i,w,3989)*8));g.fillStyle='#4f6238';for(const[a,b]of[[0,4],[2,6],[4,5],[6,3]])g.fillRect(p[0]+a,p[1]-b,1,b)}}
 g.restore()}
cmAddPath({id:'jncroad',n:'Forest road, service lane or cinder path',cat:'path',w:112,wr:[30,200],pri:-110,def:{o:{s:'road'}},opts:[['s','Kind',[['road','Forest road (gravel, wheel tracks)'],['lane','Service lane (cinders)'],['path','Foot path (cinders)']]]],f:jncRoad});

// ================= the tracks =================
// Every track is a path (kind jnctrack). While a 2.5D map is painted, the first of them paints all of them together: beds, then ties, then rails, so that tracks run into each other as real
// ones do. A track whose end lies on another one and points the same way is a switch: long ties under both, two points that taper to a blade against the stock rails, a frog where the rails
// cross, guard rails beside it, the rod to the switch stand. Where a road or a path crosses, planks lie between the rails.
const JNCT={g:13,tie:25,sp:15,bed:39};   // half the gauge, half a tie, a tie every so many px, half the bed
const JNCTS=[['main','Main line (bright rails)'],['yard','Yard track (worn)'],['rust','Rusty'],['weeds','Overgrown']];
const JNCTC={main:{h:'#b7bec8',s:'rgba(244,248,252,.95)',bed:['#8a857a','#969085','#7d786e','#a19b90'],tie:['#4b3b2d','#54432f','#433528','#5b4935']},yard:{h:'#9d978f',s:'rgba(236,232,224,.55)',bed:['#6f6a61','#7a746a','#645f57','#857f74'],tie:['#4a3b2e','#403328','#564636','#5f4e3d']},
 rust:{h:'#8a5c3e',s:'rgba(214,150,104,.35)',bed:['#6c655a','#756d61','#5f594f','#7e766a'],tie:['#5d4f40','#51453a','#69594a','#463b31']},weeds:{h:'#7c5238',s:'rgba(190,130,92,.25)',bed:['#625d4e','#6a6453','#585343','#72694f'],tie:['#5a4d3f','#4c4236','#655745','#40372d']}};
// what the map's tracks are, once worked out: T each with its ruler, state, and its ends that are switches
const JNCNC=new WeakMap();
function jncNet(d){let N=JNCNC.get(d);if(N)return N;N={T:[],S:[]};JNCNC.set(d,N);for(const o of d.paths||[])if(o.p=='jnctrack'){const P=cmPathSm(o);if(P.length<2)continue;const R=jncRib(P);if(R.n<8)continue;N.T.push({o,R,st:String(po(o,'st','yard')),ext:[new Float32Array(R.n+1),new Float32Array(R.n+1)],skip:new Uint8Array(R.n+1)})}
 for(const B of N.T)for(const e of[0,1]){const R=B.R,n=R.n,ix=j=>e?n-1-j:j,p=R.P[ix(0)],hb=R.H[ix(2)]+(e?Math.PI:0);let bst=null;
  for(const K of N.T){if(K===B)continue;const q=K.R.at(p[0],p[1],24);if(!q||q.e>5)continue;let da=hb-K.R.H[q.i];da=Math.atan2(Math.sin(da),Math.cos(da));const sg=Math.abs(da)<Math.PI/2?1:-1,a=sg>0?da:Math.atan2(Math.sin(da-Math.PI),Math.cos(da-Math.PI));if(Math.abs(a)>.13)continue;
   // (not where one track simply goes on as the next: the other one must run on beside it)
   const room=sg>0?K.R.n-1-q.i:q.i;if(room<30)continue;if(!bst||q.e<bst.q.e)bst={K,q,sg}}
  if(!bst)continue;const{K,sg}=bst,S={B,K,e,sg,J:[],toe:-1,heel:-1,frog:-1,end:-1,side:0};
  for(let j=0;j<n&&j<160;j++){const b=R.P[ix(j)],q=K.R.at(b[0],b[1],80);if(!q)break;const off=q.d*sg,a=Math.abs(off);S.J.push([q.i,off]);if(!S.side&&a>2)S.side=Math.sign(off);if(S.toe<0&&a>.9)S.toe=j;if(S.heel<0&&a>8)S.heel=j;if(S.frog<0&&a>=JNCT.g*2)S.frog=j;if(a>JNCT.tie*2+5){S.end=j;break}}
  if(S.frog<0||!S.side)continue;if(S.end<0)S.end=S.J.length-1;N.S.push(S);
  // the ties of the main track grow out under the branch as far as the two run close together; the branch has none of its own there
  const w=K.ext[sg*S.side>0?1:0];for(let j=0;j<=S.end;j++){const[i,off]=S.J[j],u=Math.abs(off)+JNCT.tie;for(let k=Math.max(0,i-3);k<=Math.min(K.R.n-1,i+3);k++)if(u>w[k])w[k]=u;B.skip[ix(j)]=1}for(let j=S.end;j<Math.min(n,S.end+3);j++)B.skip[ix(j)]=1}
 return N}
// the switches of a map as places: the middle of the points, which way they lie, the way to the branch's side (for the stands, the suite and the map script)
function jncSwitches(d){return jncNet(d).S.map(S=>{const R=S.K.R,i=S.J[Math.min(S.J.length-1,S.toe+3)][0],p=R.P[i],h=R.H[i]+(S.sg<0?Math.PI:0),f=S.B.R.P[S.e?S.B.R.n-1-S.frog:S.frog];return{x:p[0],y:p[1],a:h,side:S.side,frog:f,main:S.K.o.id,branch:S.B.o.id}})}
function jncTies(g,T,q){const R=T.R,C=JNCTC[T.st]||JNCTC.yard,sp=JNCT.sp/R.step,old=T.st=='rust'||T.st=='weeds';
 for(let u=1.2;u<R.n-1;u+=sp){const i=Math.round(u);if(T.skip[i])continue;const p=R.P[i],k=n=>cmH(p[0]*.31+n,p[1]*.17,4001+n),l=Math.max(JNCT.tie,T.ext[0][i]),r=Math.max(JNCT.tie,T.ext[1][i]),long=l+r>JNCT.tie*2+1;if(old&&!long&&k(1)<.05)continue;
  const c=C.tie[Math.floor(k(2)*4)%4],j0=-l+(k(3)-.5)*3,j1=r+(k(4)-.5)*3,w=long?8.6:7.6+k(5)*1.2;q.push([i,j0,j1]);g.save();g.translate(p[0],p[1]);g.rotate(R.H[i]+(old&&!long?(k(6)-.5)*.07:(k(6)-.5)*.02));
  // its shade on the stones, the timber with a light north edge, its grain and split ends
  g.fillStyle='rgba(18,14,12,.34)';g.fillRect(-w/2+1,j0+1,w+1.4,j1-j0+1);g.fillStyle=c;g.fillRect(-w/2,j0,w,j1-j0);g.fillStyle='rgba(255,236,206,.16)';g.fillRect(-w/2,j0,1.2,j1-j0);g.fillStyle='rgba(16,10,8,.34)';g.fillRect(w/2-1.2,j0,1.2,j1-j0);
  for(let m=0;m<3;m++){const x=-w/2+1.4+m*2.2+k(7+m),y=j0+k(10+m)*(j1-j0)*.7;g.fillStyle=m%2?'rgba(20,12,8,.32)':'rgba(214,188,150,.15)';g.fillRect(x,y,1,(j1-j0)*(.14+k(13+m)*.22))}
  g.fillStyle='rgba(20,12,8,.45)';g.fillRect(-1,j0,1,4+k(16)*4);g.fillRect(1,j1-4-k(17)*4,1,4+k(17)*4);if(old&&k(18)<.22){g.fillStyle='rgba(96,116,62,.5)';g.fillRect(-w/2,j0+k(19)*(j1-j0-10),w*.7,6+k(20)*8)}g.restore()}}
// how far outward the blade of a switch stands at its tip, and until where
const JNCPT={open:4.2,gap:3.4};
function jncTracks(g,d){const N=jncNet(d),G_=JNCT.g,all=N.T;if(!all.length)return;const roads=(d.paths||[]).filter(o=>o.p=='jncroad').map(o=>({R:jncRib(cmPathSm(o)),w:o.w||112,k:po(o,'s','road')}));
 const pts=(T,d_,a=0,b=T.R.n-1)=>{const L=[];for(let i=a;i<=b;i++)L.push(T.R.off(i,d_));return L};
 g.save();
 // ---- the beds: a stained shoulder, stones, the shade of its slopes, an oily strip between the rails
 for(const T of all){const m=T.st=='main';cmLine(g,T.R.P,JNCT.bed*2+13,m?'rgba(44,38,30,.34)':'rgba(34,30,25,.22)','butt')}
 for(const T of all){const C=JNCTC[T.st]||JNCTC.yard;cmLine(g,T.R.P,JNCT.bed*2-4,C.bed[0],'butt')}
 for(const T of all){const C=JNCTC[T.st]||JNCTC.yard,R=T.R,B=JNCT.bed;for(let i=0;i<R.n;i++)for(let m=0;m<7;m++){const u=cmH(i*1.7+m*11,R.P[i][0]*.13,4021),e=cmH(m*3.1+i,R.P[i][1]*.11,4022),of=(m-3+(u-.5)*1.5)/3.5*(B+2+(m==0||m==6?u*8:0)),p=R.off(i,of);g.fillStyle=e<.12?'#4e4a43':e>.93?'#b9b3a6':C.bed[Math.floor(e*37)%4];g.fillRect(p[0]-1.5+(e-.5)*3,p[1]-1.5,e<.6?3.4:2.4,e<.4?3.2:2.2)}}
 for(const T of all){for(const[of,c]of[[-JNCT.bed+7,'rgba(255,248,230,.07)'],[JNCT.bed-7,'rgba(14,12,14,.14)']])cmLine(g,pts(T,of),9,c,'butt');if(T.st!='weeds')cmLine(g,T.R.P,15,T.st=='main'?'rgba(26,20,16,.36)':'rgba(24,20,17,.24)','butt')}
 // ---- ties
 const TQ_=all.map(T=>{const q=[];jncTies(g,T,q);return q});
 // ---- planks where a road or a path crosses
 const cross=[];for(const T of all)for(const r of roads){let a=-1;for(let i=0;i<=T.R.n;i++){const q=i<T.R.n?r.R.at(T.R.P[i][0],T.R.P[i][1],r.w/2+8):null,on=!!q&&q.e<r.w/2-(r.k=='path'?2:6);if(on&&a<0)a=i;else if(!on&&a>=0){if(i-a>5)cross.push([T,Math.max(0,a-1),Math.min(T.R.n-1,i),r.k]);a=-1}}}
 for(const[T,a,b]of cross)for(const[of,w]of[[-27,6.6],[-20,6.2],[-6.6,6],[0,6],[6.6,6],[20,6.2],[27,6.6]]){const L=pts(T,of,a,b),k=Math.round(L[0][0]+of),c=['#5f4c38','#6a5540','#564432','#735d46'][Math.floor(cmH(k,of,4031)*4)];cmLine(g,L,w+1.4,'rgba(16,11,8,.72)','butt');cmLine(g,L,w-.4,c,'butt');cmLine(g,L.map(p=>[p[0],p[1]-w*.28]),1,'rgba(232,206,166,.16)','butt');for(let i=3;i<L.length-2;i+=7){g.fillStyle='rgba(18,14,12,.55)';g.fillRect(L[i][0]-1,L[i][1]-1,2,2)}}
 // ---- tie plates and spikes under each rail
 all.forEach((T,t)=>{for(const[i,j0,j1]of TQ_[t]){const R=T.R;g.save();g.translate(R.P[i][0],R.P[i][1]);g.rotate(R.H[i]);for(const s of[-1,1]){g.fillStyle='#332a26';g.fillRect(-3.4,s*G_-5.2,6.8,10.4);g.fillStyle='rgba(150,92,58,.5)';g.fillRect(-2.6,s*G_-4.6,5.2,1.2);g.fillRect(-2.6,s*G_+3.4,5.2,1.2)}g.restore();void j0;void j1}});
 // ---- under each switch: the slide plates at the points, the frog's bed plate
 for(const S of N.S){const R=S.B.R,ix=j=>S.e?R.n-1-j:j;for(let j=S.toe;j<S.heel+3;j+=4){const i=S.J[j][0],K=S.K.R;g.save();g.translate(K.P[i][0],K.P[i][1]);g.rotate(K.H[i]);for(const s of[-1,1]){g.fillStyle='#4a4644';g.fillRect(-3.2,s*G_-8,6.4,16);g.fillStyle='rgba(216,222,230,.34)';g.fillRect(-2.4,s*G_-(s>0?7:-1),4.8,6)}g.restore()}
  const f=ix(S.frog),bi=S.J[S.frog][0],kp=S.K.R.off(bi,S.side*S.sg*G_),a=(R.H[f]+(S.e?Math.PI:0)),b=S.K.R.H[bi]+(S.sg<0?Math.PI:0),h=Math.atan2(Math.sin(a)+Math.sin(b),Math.cos(a)+Math.cos(b));S.fp=kp;S.fh=h;g.save();g.translate(kp[0],kp[1]);g.rotate(h);g.fillStyle='rgba(14,10,10,.4)';g.fillRect(-27,-9,58,20);g.fillStyle='#454041';g.fillRect(-28,-10,58,18.5);g.fillStyle='rgba(224,228,236,.16)';g.fillRect(-28,-10,58,1.4);g.restore()}
 // ---- rails: the shadow, the foot, the web, the bright head. A branch's rails start at its points
 const RL=[];for(const T of all){let a=0,b=T.R.n-1;for(const S of N.S)if(S.B===T){if(S.e)b=Math.min(b,T.R.n-1-S.toe);else a=Math.max(a,S.toe)}for(const s of[-1,1])RL.push({T,s,L:pts(T,s*G_,a,b),a})}
 // (the blades: the inner rail of each way, moved off the stock rail at its tip on the side that is open)
 for(const S of N.S){const B=RL.find(r=>r.T===S.B&&r.s*(S.e?-1:1)===-S.side);if(B){const n=B.L.length,m=Math.max(4,S.heel-S.toe);for(let j=0;j<m&&j<n;j++){const q=S.e?n-1-j:j,i=B.a+q,k=JNCPT.open*(1-j/m);B.L[q]=S.B.R.off(i,B.s*(G_-k))}}}
 for(const r of RL)cmLine(g,r.L.map(p=>[p[0]+1.8,p[1]+2]),5.6,'rgba(12,8,10,.42)','butt');for(const r of RL)cmLine(g,r.L,6,'#3b2a22','butt');for(const r of RL)cmLine(g,r.L,4,'#231c1d','butt');
 for(const r of RL){const C=JNCTC[r.T.st]||JNCTC.yard;cmLine(g,r.L,2.7,C.h,'butt')}for(const r of RL){const C=JNCTC[r.T.st]||JNCTC.yard;cmLine(g,r.L.map(p=>[p[0]-.5,p[1]-.6]),1,C.s,'butt')}
 // joint bars now and then, rust and gleams along the head
 for(const T of all){const R=T.R;for(let i=20;i<R.n-20;i+=66)for(const s of[-1,1]){const j=i+(s>0?31:0);if(j>=R.n-8)continue;const p=R.off(j,s*G_);g.save();g.translate(p[0],p[1]);g.rotate(R.H[j]);g.fillStyle='#2a2322';g.fillRect(-7,-4.4,14,2);g.fillRect(-7,2.4,14,2);g.fillStyle='rgba(180,124,84,.55)';for(const x of[-5,-1.6,1.6,4.6])g.fillRect(x-.6,-4.2,1.2,1.4);g.fillStyle='#17131a';g.fillRect(-.5,-1.6,1,3.2);g.restore()}
  for(let i=4;i<R.n-4;i++){const u=cmH(i,R.P[i][0]*.07,4041);if(u<(T.st=='main'?.03:.12)){const s=u*97%1<.5?-1:1,p=R.off(i,s*G_);g.save();g.translate(p[0],p[1]);g.rotate(R.H[i]);g.fillStyle='rgba(134,78,48,.5)';g.fillRect(-4,-1.2,6+u*40,2.4);g.restore()}}}
 // ---- frogs, wing and guard rails, the throw rods
 for(const S of N.S){const F=S.fp,h=S.fh,K=S.K.R,B=S.B.R,ix=j=>S.e?B.n-1-j:j;g.save();g.translate(F[0],F[1]);g.rotate(h);
   // the point of the frog: polished steel, the flangeways black beside it
   const v=S.side;g.fillStyle='#8f959e';g.beginPath();g.moveTo(-9,0);g.lineTo(24,-5.4);g.lineTo(24,5.4);g.closePath();g.fill();g.fillStyle='#d9dee6';g.beginPath();g.moveTo(-8,0);g.lineTo(22,-3.4);g.lineTo(22,3.4);g.closePath();g.fill();g.strokeStyle='#17131a';g.lineWidth=2;for(const s of[-1,1]){g.beginPath();g.moveTo(-14,s*2.4);g.lineTo(24,s*7.6);g.stroke()}g.strokeStyle='#a9afb8';g.lineWidth=2.2;for(const s of[-1,1]){g.beginPath();g.moveTo(-24,s*1.2);g.lineTo(-9,s*4.2);g.lineTo(12,s*9);g.stroke()}void v;g.restore();
   // guard rails against the outer rails, opposite the frog
   const bar=L=>{cmLine(g,L.map(p=>[p[0]+1.4,p[1]+1.6]),4.6,'rgba(12,8,10,.38)','butt');cmLine(g,L,4.2,'#2c2324','butt');cmLine(g,L,2,'#9aa0a8','butt')},ki=S.J[S.frog][0],side=S.side*S.sg,A=[],C=[];for(let q=-7;q<=7;q++){const k=Math.max(0,Math.min(K.n-1,ki+q)),c=Math.abs(q)>5?2.4:0;A.push(K.off(k,-side*(G_-6-c)));const j=Math.max(0,Math.min(B.n-1,ix(S.frog)+q));C.push(B.off(j,S.side*(S.e?-1:1)*(G_-6-c)))}bar(A);bar(C);
   // the blades' bright tips and the rod between them, out to the stand
   const t=S.J[Math.min(S.J.length-1,S.toe+2)][0],a=K.H[t],p=K.P[t];g.save();g.translate(p[0],p[1]);g.rotate(a);g.fillStyle='rgba(12,8,10,.5)';g.fillRect(-1,-G_-2,4,G_*2+4);g.fillStyle='#8d939c';g.fillRect(-1.6,-G_-3,3,G_*2+6);g.fillStyle='#c9ced6';g.fillRect(-1.6,-G_-3,1,G_*2+6);const o=side*G_;g.fillStyle='#8d939c';g.fillRect(-1.6,Math.min(o,side*42),3,29);g.fillStyle='#5b6069';for(const y of[-G_+4,G_-4])g.fillRect(-3.4,y-2,7,4);g.restore();
   for(const w of[0,1]){const L=[];for(let j=S.toe;j<S.toe+11&&j<S.J.length;j++){if(w){const q=ix(j);L.push(B.off(q,-S.side*(S.e?-1:1)*(G_-JNCPT.open*(1-(j-S.toe)/Math.max(4,S.heel-S.toe)))))}else L.push(K.off(S.J[j][0],side*G_))}if(L.length>2)cmLine(g,L,1.5,'rgba(250,252,255,.95)','butt')}}
 // ---- weeds between the rails of the tracks nobody uses
 for(const T of all){if(T.st!='rust'&&T.st!='weeds')continue;const R=T.R,q=T.st=='weeds'?.62:.2;for(let i=2;i<R.n-2;i+=2){const u=cmH(i,R.P[i][1]*.09,4051);if(u>q)continue;const p=R.off(i,(cmH(i,R.P[i][0]*.05,4052)-.5)*66),c=u<q*.4?'#5d7040':u<q*.75?'#6f7a45':'#83804a';g.fillStyle='rgba(16,16,10,.25)';g.fillRect(p[0]-1,p[1],9,2);g.fillStyle=c;for(const[a,h]of[[0,4],[2,7],[4,6],[6,3]])g.fillRect(p[0]+a,p[1]-h,1.2,h)}}
 g.restore()}
// one track by itself (the editor, a flat map, a browser without a canvas)
function jncTrackF(g,P,o){if(typeof PVPQ!='undefined'&&PVPQ&&PVMD&&hwCan()){if(PVPQ._jncT)return;PVPQ._jncT=1;try{jncTracks(g,PVMD)}catch(e){jncErr.push('tracks: '+e.message)}return}
 const C=JNCTC[po(o,'st','yard')]||JNCTC.yard;cmLine(g,P,72,C.bed[0],'butt');pthSpeck(g,P,o,68,4,[C.bed[1],C.bed[2],'#4e4a43'],3,47);pthTies(g,P,15,50,8,C.tie[1]);for(const s of[-1,1]){cmLine(g,cmOffset(P,s*13),5,'#231c1d','butt');cmLine(g,cmOffset(P,s*13),2.4,C.h,'butt')}}
cmAddPath({id:'jnctrack',n:'Railroad track with real switches (end one on another)',cat:'path',w:78,wr:[60,100],pri:-106,def:{o:{st:'yard'}},opts:[['st','State',JNCTS]],f:jncTrackF});
