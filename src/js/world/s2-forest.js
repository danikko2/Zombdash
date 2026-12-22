//# world/s2-forest.js — The Enchanted Forest in the 2.5D view: its own models, wall looks, collision bases and lights (Dec 22, 2026)
//# Models (s2Own at the end of each part): the lamps along the road and the trail, the standing stones, the cauldron, tents, the covered wagon, the crossroads
//# sign, the fallen oak, the rotten log, glowing mushrooms, the witch's cabin and all that is in it. The cabin's walls are round logs (PVWMAT). The woods' edge is
//# a row of standing shrubs (V.FN, the fences' way: cached stretches that cover whoever stands behind them). Smoke, fire and the owls' eyes are drawn where the
//# chimney, the kettle, the camp fire and the trees' crowns are on the screen. Nothing here changes another map (foOn: this map is played; foMk: it is painted).
const FOID='builtin-forest',foOn=()=>typeof HS!='undefined'&&!!HS&&HS.CM===FOID&&!!HS.PV,foMk=()=>typeof PVMD!='undefined'&&!!PVMD&&PVMD.id===FOID;
// the moon is high: things throw a short soft shadow here, not the long one of a low sun
{const p0=pvpShadow;pvpShadow=function(g,S,k=1,al=.3){return k==1&&foMk()?p0(g,S,.42,.26):p0(g,S,k,al)}}
const foH=(v,k)=>pvHash(Math.round(v.x)*3+k,Math.round(v.y)*5-k,k+733);   // a number 0..1 from where a thing stands

// ---------- building blocks ----------
// a wood picture: grain and knots along its length (up: 1 upright, 0 lying), a light and a dark edge; sd: another piece of wood
function foWood(w,h,c,sd=0,up=1){return whTx('fo|wd|'+[w,h,c,sd,up].join(),w,h,(q,W_,H_)=>{const d=pcSh(c,.74),l=pcSh(c,1.15),r=i=>pvHash(i,sd+7,w*31+h),n=Math.round(W_*H_/30);spR(q,c,0,0,W_,H_);
 for(let i=0;i<n;i++){const a=r(i*3),b=r(i*3+1),k=4+r(i*3+2)*15;up?spR(q,i%3?d:l,Math.floor(a*W_),Math.floor(b*(H_+k)-k),1,k):spR(q,i%3?d:l,Math.floor(a*(W_+k)-k),Math.floor(b*H_),k,1)}
 for(let i=0;i<W_*H_/700;i++){const x=Math.floor(r(i+90)*(W_-3)),y=Math.floor(r(i+120)*(H_-3));spR(q,pcSh(c,.52),x,y,2,2);spR(q,l,x+(up?2:0),y+(up?0:2),up?1:2,up?2:1)}
 up?(spR(q,l,0,0,1,H_),spR(q,d,W_-1,0,1,H_)):(spR(q,l,0,0,W_,1),spR(q,d,0,H_-1,W_,1))})}
// boards side by side (n of them, lying or up), each its own shade, gaps between, nail heads
function foBoards(w,h,c,n,up=0,sd=0){return whTx('fo|bd|'+[w,h,c,n,up,sd].join(),w,h,(q,W_,H_)=>{for(let i=0;i<n;i++){const a=(up?W_:H_)*i/n,b=(up?W_:H_)/n,k=.88+pvHash(i,sd,61)*.26;const im=foWood(Math.ceil(up?b:W_),Math.ceil(up?H_:b),pcSh(c,k),i*3+sd,up);up?q.drawImage(im,a,0):q.drawImage(im,0,a);spR(q,'rgba(16,10,10,.6)',up?a:0,up?0:a,up?1:W_,up?H_:1);
  for(const e of[.06,.94])up?spR(q,'rgba(20,16,16,.7)',a+b*.5,H_*e,1,1):spR(q,'rgba(20,16,16,.7)',W_*e,a+b*.5,1,1)}})}
// weathered stone: specks, a crack or two, moss (m 0..1) creeping up from the foot and down from the top
function foStoneTx(w,h,c,m,sd=0){return whTx('fo|st|'+[w,h,c,m,sd].join(),w,h,(q,W_,H_)=>{const r=i=>pvHash(i,sd*13+3,w*17+h),d=pcSh(c,.8),l=pcSh(c,1.13);spR(q,c,0,0,W_,H_);for(let i=0;i<W_*H_/11;i++)spR(q,i%2?d:l,Math.floor(r(i)*W_),Math.floor(r(i+500)*H_),r(i+900)<.3?2:1,1);
  for(let k=0;k<1+sd%2;k++){let x=W_*(.25+r(k+40)*.5),y=H_*r(k+50)*.4;q.fillStyle=pcSh(c,.5);for(let i=0;i<H_*.45;i++){q.fillRect(Math.floor(x),Math.floor(y),1,1);y+=1;x+=(r(i+k*70+200)-.5)*1.7}}
  const G=['#3f6a3a','#4f7e44','#35592f'];for(let i=0;i<W_*H_*m/7;i++){const u=r(i+1300),y=r(i+1700)<.72?H_-1-Math.floor(u*u*H_*.62):Math.floor(u*u*H_*.3);spR(q,G[i%3],Math.floor(r(i+2100)*W_),y,2,r(i+2500)<.5?2:1)}
  spR(q,l,0,0,1,H_);spR(q,d,W_-1,0,1,H_)})}
// a face seen from outside: its corners bottom left, bottom right, top right, top left; tx: a picture over it
function foFace(K,A,B,C,D,n,col,tx){K.F.push({P:[A,B,C,D],n,col});if(tx){const w=tx.width,h=tx.height,lt=Math.hypot(C[0]-D[0],C[1]-D[1],C[2]-D[2]),lb=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]);const[O,E,Q]=lb>lt?[pvvAdd(D,pvvMul(pvvAdd(pvvAdd(D,pvvMul(C,-1)),pvvAdd(B,pvvMul(A,-1))),-.5)),pvvAdd(B,pvvMul(A,-1)),A]:[D,pvvAdd(C,pvvMul(D,-1)),null];
  const mid=pvvMul(pvvAdd(A,B),.5),top=pvvMul(pvvAdd(C,D),.5);K.F.push({P:[A,B,C,D],n,col:'rgba(0,0,0,0)',bare:0,tex:tx,O,Ua:pvvMul(E,1/w),Va:pvvMul(pvvAdd(mid,pvvMul(top,-1)),1/h)})}return K}
const foX=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],foSub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],foUn=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)};
// a skin over rings of points [s, t, h], as many in each: the faces between one ring and the next. col(i, j): their colours; o: open 1 (arches, not closed rings), a, b: the
// colours that close the first and the last ring
function foLoft(K,R,col,o={}){const V=R.map(r=>r.map(p=>K.Fr.W3(...p))),n=R[0].length,m=o.open?n-1:n,mid=r=>r.reduce((a,p)=>pvvAdd(a,pvvMul(p,1/r.length)),[0,0,0]),C_=V.map(mid);
 for(let i=0;i+1<V.length;i++)for(let j=0;j<m;j++){const A=V[i][j],B=V[i+1][j],C=V[i+1][(j+1)%n],D=V[i][(j+1)%n];let k=foX(foSub(C,A),foSub(D,B));if(!(Math.hypot(...k)>1e-6))continue;const c=pvvMul(pvvAdd(C_[i],C_[i+1]),.5),q=mid([A,B,C,D]),out=foSub(q,o.open?[c[0],c[1],c[2]-(o.dn||0)]:c);if(k[0]*out[0]+k[1]*out[1]+k[2]*out[2]<0)k=pvvMul(k,-1);
  K.F.push({P:[A,B,C,D],n:foUn(k),col:typeof col=='function'?col(i,j):col});K.S.push({P:[A,B,C,D]})}
 for(const[e,c,g]of[[0,o.a,1],[V.length-1,o.b,V.length-2]])if(c)K.F.push({P:V[e],n:foUn(foSub(C_[e],C_[g])),col:c});
 if(!o.nh){const Q=V.flat(),h=Q.map(p=>p[2]);K.hide(pvPtsHull(Q.map(p=>[p[0],p[1]])),Math.max(0,Math.min(...h)),Math.max(...h),Q)}return K}
// the faces from the i-th of this layer on, moved by f (a point on the map → a point); their pictures go with them
function foMove(K,i0,f){const dv=(o,v)=>foSub(f(pvvAdd(o,v)),f(o));for(let i=i0;i<K.F.length;i++){const q=K.F[i];q.n=dv(q.P[0],q.n);if(q.O){q.Ua=dv(q.O,q.Ua);q.Va=dv(q.O,q.Va);q.O=f(q.O)}q.P=q.P.map(f)}return K}
// … turned by a round the point c [s, t, h]: ax 't' in the upright plane along the piece, 's' in the one across it, 'h' on the ground
function foTilt(K,i0,c,a,ax){const o=K.Fr.W3(...c),f=K.Fr.f,l=K.Fr.l,C=Math.cos(a),S_=Math.sin(a);return foMove(K,i0,p=>{const dx=p[0]-o[0],dy=p[1]-o[1];let h=p[2]-o[2],s=dx*f[0]+dy*f[1],t=dx*l[0]+dy*l[1];if(ax=='t')[s,h]=[s*C-h*S_,s*S_+h*C];else if(ax=='s')[t,h]=[t*C-h*S_,t*S_+h*C];else[s,t]=[s*C-t*S_,s*S_+t*C];return[o[0]+s*f[0]+t*l[0],o[1]+s*f[1]+t*l[1],o[2]+h]})}
// a stone with an uneven top: its corners on the ground ([s, t], in order), the height of each one's top, how much smaller it is up there (k), its greys C, a picture for its sides
function foStone(K,P,h0,T,k,C,tx,o={}){const n=P.length,cs=P.reduce((a,p)=>a+p[0],0)/n,ct=P.reduce((a,p)=>a+p[1],0)/n,W3=K.Fr.W3,B=P.map(p=>W3(p[0],p[1],h0)),U=P.map((p,i)=>W3(cs+(p[0]-cs)*k+(o.ds||0),ct+(p[1]-ct)*k+(o.dt||0),T[i]));
 let A=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1]}const sg=A>0?1:-1;
 for(let i=0;i<n;i++){const j=(i+1)%n,a=P[i],b=P[j],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,N=K.Fr.V3(sg*(b[1]-a[1])/l,-sg*(b[0]-a[0])/l,.12);sg>0?foFace(K,B[j],B[i],U[i],U[j],N,C[i%C.length],tx):foFace(K,B[i],B[j],U[j],U[i],N,C[i%C.length],tx)}
 {const x0=Math.min(...U.map(p=>p[0])),y0=Math.min(...U.map(p=>p[1])),x1=Math.max(...U.map(p=>p[0])),y1=Math.max(...U.map(p=>p[1])),hm=T.reduce((a,b)=>a+b,0)/n,top=o.top||pcSh(C[0],1.1);K.F.push({P:U,n:[0,0,1],col:top});if(o.tt)K.F.push({P:U,n:[0,0,1],col:top,tex:o.tt,O:[x0,y0,hm],Ua:[(x1-x0)/o.tt.width,0,0],Va:[0,(y1-y0)/o.tt.height,0]})}
 K.S.push({P:U,lo:h0});const h1=Math.max(...T);K.hide(P.map(p=>W3(p[0],p[1],0)),h0,h1,B.concat(U));return K}
// a round of leaves (the forest's own tree tops, efSpr) as balls: [s, t, h, radius, kind, shade]; a darker one a little lower gives each its underside
function foBalls(K,L){const B=L.map(([s,t,h,r,k,sh])=>({p:K.Fr.W3(s,t,h),r,k:k||0,sh:sh==null?.5:sh}));K.hook((g,pr,c)=>{const O=B.slice().sort((a,b)=>a.p[2]-b.p[2]||a.p[1]-b.p[1]);
  for(const b of O){const sp=efSpr(b.k,b.r,b.sh);if(!sp||!sp.width)continue;for(const[dh,im]of[[-b.r*.34,pvDark(sp)],[0,sp]]){const q=pr(b.p[0],b.p[1],Math.max(2,b.p[2]+dh)),s=1/(1-b.p[2]/PVZ);g.drawImage(im,Math.round(q[0]-sp.width*s/2),Math.round(q[1]-sp.height*s/2),Math.round(sp.width*s),Math.round(sp.height*s))}}});
 for(const b of B){const Q=[],G=[];for(let i=0;i<10;i++){const a=i/10*6.283;G.push([b.p[0]+Math.cos(a)*b.r*.8,b.p[1]+Math.sin(a)*b.r*.5,0]);Q.push([b.p[0]+Math.cos(a)*b.r,b.p[1],b.p[2]+Math.sin(a)*b.r],[b.p[0]+Math.cos(a)*b.r*.7,b.p[1]+Math.sin(a)*b.r*.7,b.p[2]+b.r*.6])}K.hide(G,Math.max(0,b.p[2]-b.r),b.p[2]+b.r,Q);K.S.push({P:G.map(p=>[p[0],p[1],b.p[2]])});K.F.push({P:[[-1,-.7],[1,-.7],[1,.7],[-1,.7]].map(e=>[b.p[0]+e[0]*b.r,b.p[1]+e[1]*b.r,0]),n:[0,0,-1],col:'#000'})}return K}   // (the last: a face turned to the ground, never seen: it only makes room for the ball in the piece's picture)
const foStill=M=>{M.live=false;return M};   // (a model with hooks that draw no movement: painted into its picture like the others)
// four leaning panes round (s0, 0): half as wide as a at h0 and as b at h1, each with the picture tx
function foPanes(K,s0,a,b,h0,h1,tx){const{W3,V3}=K.Fr,k=(b-a)/(h1-h0);for(const[dx,dy]of[[0,1],[0,-1],[1,0],[-1,0]]){const p=(u,r,h)=>dy?W3(s0+u*dy,r*dy,h):W3(s0+r*dx,-u*dx,h);foFace(K,p(-a,a,h0),p(a,a,h0),p(b,b,h1),p(-b,b,h1),V3(dx,dy,-k),'#1c1d25',tx)}K.hide([[-1,-1],[1,-1],[1,1],[-1,1]].map(q=>W3(s0+q[0]*Math.max(a,b),q[1]*Math.max(a,b),0)),h0,h1);return K}

// ---------- the lamps ----------
const FOI={d:'#17181f',m:'#2f313b',l:'#4a4d5a'},FOWD='#6a472a',foPane=(w,h,on)=>whTx('fo|pn|'+[w,h,on].join(),w,h,(q,W_,H_)=>{const[a,b,c]=on==1?['#ffc768','#ffeeb6','#fffbe6']:on==2?['#7c6238','#a28452','#c0a068']:['#15161c','#1f222b','#2c313d'];spR(q,FOI.d,0,0,W_,H_);spR(q,a,1,1,W_-2,H_-2);spR(q,b,2,H_*.2,W_-4,H_*.62);if(on)spR(q,c,W_/2-1.5,H_*.36,3,H_*.32);spR(q,'rgba(60,30,6,.28)',1,H_-4,W_-2,3);spR(q,FOI.d,W_/2-.6,0,1.2,H_);if(H_>14)spR(q,FOI.d,0,H_*.3,W_,1)});
// an iron street lamp (gaslamp; gaslampf: the failing one): a stepped foot, a fluted shaft with two collars and a ladder bar, a lantern of four panes that widens to the
// top, a hood and a finial. The failing one's glow goes out when its light on the ground does (kit-lighting.js 'fault')
function foGas(on){return v=>{const K=pvpKit(v,0),H=138;K.cyl(8.4,0,3,FOI.l,FOI.m,8).layer().cyl(6.4,3,8,FOI.m,FOI.d,8).layer();twCone(K,0,0,5.8,8,3.2,26,8,[FOI.m,FOI.d]);K.layer().cyl(4.6,26,29,FOI.l,FOI.m,8).layer().rod([0,0,29],[0,0,102],4.6,FOI.m).rod([-1.6,1.9,29],[-1.6,1.9,102],1,FOI.l);
  for(const h of[52,80])K.layer().cyl(4,h,h+4,FOI.l,FOI.d,8);K.layer().rod([-10,0,94],[10,0,94],1.7,FOI.l).box(-11.2,-9.4,-1,1,93,95.4,FOI.l,FOI.d).box(9.4,11.2,-1,1,93,95.4,FOI.l,FOI.d);
  K.layer().cyl(4.2,99,102,FOI.l,FOI.d,8).layer().box(-5.6,5.6,-5.6,5.6,102,104.4,FOI.l,FOI.d).layer();foPanes(K,0,5,7.6,104.4,125,foPane(13,20,on?1:2));for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])K.rod([a*5.1,b*5.1,104],[a*7.7,b*7.7,125],1.3,FOI.d);
  K.layer().box(-8.8,8.8,-8.8,8.8,125,127,FOI.l,FOI.d).layer();twCone(K,0,0,8.4,127,2.6,134,4,[FOI.m,FOI.d,FOI.d,FOI.l],Math.PI/4);K.layer().cyl(2.2,134,136,FOI.l,FOI.m,6).rod([0,0,136],[0,0,H+2],1.4,FOI.l);
  const M=tpLit(K.done(H),K,[[0,0,115,on?'#ffdc94':'#e8b870',on?34:26]]);if(!on&&v.o){const L=M.lamps,ph=cmH(v.o.x,v.o.y,9)*6.283;Object.defineProperty(M,'lamps',{get:()=>cmLtNow({f:'fault',ph},performance.now()/1000)>.5?L:[]})}return M}}
// the lantern that hangs from a post's arm at s, its hook at height h: on 1 lit, 0 smashed (panes gone, crooked)
function foHang(K,s,h,on){const i0=K.F.length;K.rod([s,0,h],[s,0,h-4],1.1,FOI.l);K.box(s-3,s+3,-3,3,h-5.4,h-4,FOI.l,FOI.d);const i1=K.F.length;for(const a of[[-1,-1],[1,-1],[1,1],[-1,1]])K.rod([s+a[0]*4.6,a[1]*4.6,h-23],[s+a[0]*4.6,a[1]*4.6,h-7],1.1,FOI.d);K.box(s-5.6,s+5.6,-5.6,5.6,h-7.4,h-5.4,FOI.l,FOI.d).box(s-5.2,s+5.2,-5.2,5.2,h-25,h-23,FOI.l,FOI.d);
 if(on)foPanes(K,s,4.4,4.4,h-23,h-7.4,foPane(9,15,1));else{K.box(s-1.2,s+1.2,-1.2,1.2,h-23,h-20,'#cfc8b8','#a8a294');foPanes(K,s,4.3,4.3,h-23,h-17,whTx('fo|brk',9,6,(q,w,H_)=>{q.clearRect(0,0,w,H_);for(const[x,y]of[[0,1],[1,2.5],[2,4],[5,4],[6,2.6],[7,1.4],[8,.6]])spR(q,'rgba(150,186,206,.55)',x,y,1,H_-y)}))}return[i0,i1]}
// a wooden post with an arm and a lantern hanging from it (lampost), the same with its lantern smashed (lampostd). The arm points the way the prop is turned (east unturned)
function foPost(on){return v=>{const K=pvpKit(v,0),H=112,c=pcSh(FOWD,.92+foH(v,3)*.2),tx=foWood(7,56,c,Math.floor(foH(v,4)*3)),lean=on?0:(foH(v,5)-.5)*.1;
  for(let i=0;i<5;i++){const a=i*1.257+foH(v,6)*2;K.cylAt(Math.cos(a)*5.6,Math.sin(a)*5,2.6,0,2.4+foH(v,7+i)*1.8,'#77736d','#54514d',6)}K.layer();const i0=K.F.length;K.box(-3.4,3.4,-3.4,3.4,0,H*.5,pcSh(c,1.12),pcSh(c,.8),{long:tx,end:tx}).box(-3.2,3.2,-3.2,3.2,H*.5,H,pcSh(c,1.12),pcSh(c,.8),{long:tx,end:tx});
  K.box(-3.9,3.9,-3.9,3.9,H-16,H-13.4,FOI.l,FOI.d).box(-3.9,3.9,-3.9,3.9,24,26.4,FOI.l,FOI.d);K.box(-7,26,-2.2,2.2,H-9,H-4.6,pcSh(c,1.12),pcSh(c,.74),{long:foWood(33,5,c,2,0)}).rod([3,0,H-27],[17,0,H-9],3,pcSh(c,.86));twCone(K,0,0,4.6,H,0,H+4,4,[pcSh(c,1.1),pcSh(c,.8)],Math.PI/4);
  K.layer();const hk=foHang(K,21,H-9,on);if(!on)foTilt(K,hk[1],[21,0,H-13],.5,'t');if(lean)s2Lean(K,lean*.4,lean*.25);
  if(!on)for(let i=0;i<5;i++)K.F.push({P:[[0,0],[2.6,.6],[1.2,2.2]].map(p=>K.Fr.W3(10+i*4.2+p[0],3+(i*5%7)+p[1],.4)),n:[0,0,1],col:'#a9c4d4'});
  const M=K.done(H+4);return on?tpLit(M,K,[[21,0,H-24,'#ffcf80',28]]):M}}
// one knocked flat (lampostx): the post on the ground, broken off its stump, the lantern crushed at its end. People step over it
function foPostX(v){const K=pvpKit(v,0),c=FOWD;K.box(-37,-31,-3.2,3.2,0,9,pcSh(c,1.25),pcSh(c,.8),{long:foWood(6,9,c,1),end:foWood(6,9,c,2)});for(let i=0;i<4;i++)K.rod([-36+i*1.5,-2+i*1.3,8],[-36+i*1.6,-2+i*1.4,12+(i*7%5)],1.4,'#c49a62');K.layer();const i0=K.F.length;K.box(-28,30,-3.4,3.4,0,6.6,pcSh(c,1.1),pcSh(c,.76),{top:foWood(7,58,c,4),long:foWood(58,7,c,5,0)});for(const s of[-29.5,-27.4])K.rod([s+1,-1.5,3],[s-3,-1+(s>-28?2.4:0),3.4],1.5,'#c49a62');
 K.box(-8,-5.4,-3.9,3.9,0,7.1,FOI.l,FOI.d).box(24,28.4,-14,12,.5,5,pcSh(c,1.12),pcSh(c,.74)).rod([14,2,3],[25,9,3],3,pcSh(c,.86));K.layer();const i1=K.F.length;K.box(29,41,-15,-4,0,8,FOI.l,FOI.d,{pt:foPane(12,8,0),nt:foPane(12,8,0),end:foPane(11,8,0)}).box(27.6,29,-16,-3,-0,9,FOI.l,FOI.d);foTilt(K,i1,[34,-9,0],.3,'h');
 for(let i=0;i<8;i++){const a=i*2.4;K.F.push({P:[[0,0],[2.8,.4],[1,2.4]].map(p=>K.Fr.W3(38+Math.cos(a)*(5+i)+p[0],-6+Math.sin(a)*(4+i*.7)+p[1],.35)),n:[0,0,1],col:i%2?'#a9c4d4':'#dbe8ee'})}
 const M=K.done(9);M.low=1;return M}
s2Own('forest',{gaslamp:[foGas(1),4,{c:[0,-4,7.6],s:1}],gaslampf:[foGas(0),4,{c:[0,-4,7.6],s:1}],lampost:[foPost(1),3,{b:[-4,-7,4,1],s:1}],lampostd:[foPost(0),3,{b:[-4,-7,4,1],s:1}],lampostx:[foPostX,12]});
Object.assign(TPLTM[FOID],{gaslamp:[{dx:0,dy:0,r:158,i:1,c:'#ffd9a0'}],gaslampf:[{dx:0,dy:0,r:140,i:.95,c:'#ffd9a0',f:'fault'}],lampost:[{dx:16,dy:-2,r:124,i:.95,f:'flk',c:'#ffc870'}]});

// ---------- the pieces out of doors ----------
// a standing stone (stonec): eleven of them, the witch's circle and the ruins. No two alike: whole ones with a cap, broken ones with a jagged top and the rest of it lying
// at their foot, all weathered, mossy and a little crooked
const FOST=['#8b8a80','#7c7c74','#939087'];
function foStonec(v){const K=pvpKit(v,0),r=k=>foH(v,k),c=FOST[Math.floor(r(1)*3)],C=[c,pcSh(c,.9),pcSh(c,1.05),pcSh(c,.84)],n=Math.floor(r(2)*4),tx=foStoneTx(16,48,c,.34+r(3)*.4,n),jb=k=>(r(k)-.5)*2.4,sh=[[-8+jb(10),-6],[7.5+jb(11),-6.5],[9,0+jb(12)],[7+jb(13),6.4],[-7,6+jb(14)],[-9,jb(15)]],br=r(4)<.46;
 // its slab, sunk in the grass, tufts round it
 foStone(K,[[-12.5,-9.5],[12,-10],[13.5,1],[11,10],[-11.5,9.5],[-13.5,0]],0,[5,6,5.4,4.8,5.6,5],.94,[pcSh(c,.82),pcSh(c,.74)],foStoneTx(24,6,pcSh(c,.84),.9,1),{top:'#66705a'});K.layer();const i0=K.F.length;
 if(br){const T=[38+r(5)*16,46+r(6)*16,34+r(7)*10,30+r(5)*8,36,44].map(h=>h);foStone(K,sh,5,T,.9,C,tx,{ds:jb(16),tt:foStoneTx(16,13,pcSh(c,1.06),.22,n+4)});K.layer();const s=r(8)<.5?-19:19;foStone(K,[[s-6,-3],[s+5,-5],[s+7,3],[s+1,7],[s-6,5]],0,[7,9,6,5,8],.8,C,foStoneTx(12,9,c,.8,2),{tt:foStoneTx(12,10,pcSh(c,1.05),.3,n+7)})}
 else{foStone(K,sh,5,[64,65,64.4,64,63.6,64.6],.86,C,tx,{ds:jb(16)*.5});K.layer();foStone(K,[[-11,-8.4],[10,-9],[11.6,1],[9.4,8.6],[-9.6,8.2],[-11.6,0]],64,[73,71,70,72,73.4,72],.9,[pcSh(c,1.04),pcSh(c,.92)],foStoneTx(22,8,pcSh(c,1.05),.3,3),{tt:foStoneTx(23,17,pcSh(c,1.08),.9,n+1)})}
 K.layer();for(let i=0;i<6;i++){const a=i*1.05+r(9)*2;K.rod([Math.cos(a)*12,Math.sin(a)*9,0],[Math.cos(a)*15,Math.sin(a)*11,6+(i*5%4)],1.3,i%2?'#3f6a3a':'#2f5530',1.3)}
 s2Lean(K,0,0);const lx=(r(20)-.5)*.12,ly=(r(21)-.5)*.07,M=K.done(br?60:74);const mv=p=>[p[0]+p[2]*lx,p[1]+p[2]*ly,p[2]],D0=M.draw;M.draw=(g,cc,Z,pr)=>D0(g,cc,Z,(x,y,h)=>pr(x+h*lx,y+h*ly,h));for(const q of M.HX){if(q.Q)q.Q=q.Q.map(mv)}return M}
// glowing mushrooms (gshroom cyan, gshroomv violet): three or four on their stems, the caps round with pale spots. People walk over them
function foShroom(C){return v=>{const K=pvpKit(v,0),r=k=>foH(v,k),n=3+(r(1)<.45?1:0),L=[];for(let i=0;i<n;i++){const s=[-7,.5,7,-1.5][i]+(r(i+2)-.5)*2.4,t=[1,-2.4,1.6,4][i]+(r(i+6)-.5)*2,h=[6.5,10.5,7.5,4.2][i]*(.85+r(i+10)*.4),w=[3.7,4.9,4.1,2.7][i];L.push([s,t,h,w])}L.sort((a,b)=>a[1]-b[1]);
  for(const[s,t,h,w]of L){K.rod([s,t,0],[s+(r(3)-.5),t,h+.5],w*.42,'#e6dfca');twCone(K,s,t,w,h,w*.62,h+w*.42,7,[C[0],C[2],C[2],C[0]]);twCone(K,s,t,w*.62,h+w*.42,w*.16,h+w*.72,7,[C[1],C[0]]);K.box(s-w*.5,s-w*.5+1.2,t+w*.35,t+w*.35+1.2,h+w*.34,h+w*.34+1,'#ffffff',C[1]);K.layer()}
  const M=K.done(15);M.low=1;M.shadow=()=>{};return tpLit(M,K,[[L[0][0],L[0][1],L[0][2]+1,C[3],13],[L[n-1][0],L[n-1][1],L[n-1][2]+1,C[3],10]])}}
// a rotten hollow log (rotlog): bark in strips, moss along its back, the hole at its west end, a stub of a branch, toadstools
function foRotlog(v){const K=pvpKit(v,0),R=12.5,n=14,S_=[-37,-30,-22,-13,-4,5,14,22,30,37],rn=(i,j)=>pvHash(i,j,911),ring=(s,i)=>Array.from({length:n},(_,j)=>{const a=j/n*6.283+.22,b=(1.04-i*.02)*(1+(rn(i,j)-.5)*.09+(j%2)*.045);return[s+(i==0||i==9?(rn(i,j+40)-.5)*3:0),Math.cos(a)*R*b,R*.94+Math.sin(a)*R*b*.94]}),B=['#6b4a2c','#523820','#7a5836','#46301c'],G=['#46703a','#3a6032','#55803f'];
 foLoft(K,S_.map(ring),(i,j)=>{const u=Math.sin((j+.5)/n*6.283+.22),m=rn(Math.floor(i/2),Math.floor(j/2)+70);return u>.35&&m<.18+u*.55?G[Math.floor(rn(i,j+9)*3)]:B[(j%2?1:0)+(rn(i,j+30)<.3?2:0)]},{b:'#b98a54'});
 const{W3,V3}=K.Fr,cir=(s,r,h=R*.94)=>Array.from({length:12},(_,j)=>W3(s,Math.cos(j/12*6.283)*r,h+Math.sin(j/12*6.283)*r*.94));for(const[s,r,c,d]of[[-37.2,R*1.03,'#8a6440',-1],[-37.4,R*.74,'#1a100a',-1],[37.2,R*.62,'#a27644',1],[37.4,R*.3,'#7c5630',1]])K.F.push({P:cir(s,r),n:V3(d,0,0),col:c});
 K.layer().rod([9,6,17],[15,13,25],4.4,'#5a3d24').box(13.6,16.4,11.6,14.4,24,26.6,'#b98a54','#8a6440');for(const[s,t,h,w]of[[-14,3,23.4,3.4],[-9,6,21.6,2.6],[20,2,22,3]]){K.rod([s,t,h-1],[s,t,h+3],1.4,'#efe6d0');twCone(K,s,t,w,h+3,w*.25,h+5.6,7,['#c8402e','#9c2c20']);K.box(s-.6,s+.6,t+w*.4,t+w*.4+1,h+4.2,h+5.2,'#fff4e0','#fff4e0')}
 for(let i=0;i<7;i++)K.rod([-30+i*10,11+(i%2),0],[-29+i*10.4,14+(i%3),6+(i*3%4)],1.3,i%2?'#3f6a3a':'#2f5530',1.3);return K.done(28)}
// faces of a rod only (twigs, spokes): it hides nobody and throws no shadow of its own
const foRod=(K,a,b,w,c,w2)=>{K.F.push(...pvvRod(K.Fr.W3(...a),K.Fr.W3(...b),w,c,w2));return K};
// a flame on a model: tongues of pixels standing at the points L ([x, y, h, how high]) on the map, licking with the time t
function foFlames(g,pr,L,t,k=1){for(let i=0;i<L.length;i++){const[x,y,h,H_]=L[i],f=H_*(.62+.24*Math.sin(t*9.7+i*2.3)+.14*Math.sin(t*17+i*4.1)),a=pr(x,y,h),b=pr(x+Math.sin(t*5+i)*1.6,y,h+f),dx=b[0]-a[0],dy=b[1]-a[1];for(const[w,u,c]of[[5,1,'#c83a14'],[3.6,.78,'#ff7a1a'],[2.2,.5,'#ffc23a']]){for(let j=0;j<4;j++){const v=j/4*u,ww=Math.max(1,w*k*(1-j*.2));g.fillStyle=c;g.fillRect(Math.round(a[0]+dx*v-ww/2),Math.round(a[1]+dy*v+dy*u/4),Math.ceil(ww),Math.max(1,Math.ceil(-dy*u/4)+1))}}}}
const foT=()=>(typeof performance!='undefined'&&performance.now?performance.now():0)/1000;
// a cauldron (cauld) on three legs over its fire: an iron belly, a rolled rim with two ring handles, green brew that bubbles
function foCauld(v){const K=pvpKit(v,0),I=['#2b2c35','#202128','#363843','#25262e'],r=k=>foH(v,k),W3=K.Fr.W3;for(let i=0;i<5;i++){const a=i*1.257+.3;K.rod([Math.cos(a)*15,Math.sin(a)*12,1.5],[Math.cos(a)*3,Math.sin(a)*2.4,4.6],3.6,i%2?'#4a3020':'#35241a');foRod(K,[Math.cos(a)*6,Math.sin(a)*5,4.2],[Math.cos(a)*3,Math.sin(a)*2.4,5],3.8,'#d8501c')}
 for(let i=0;i<9;i++){const a=i*.698;K.cylAt(Math.cos(a)*18,Math.sin(a)*15,3.4,0,3+r(i)*2,'#6c6964','#4c4a47',6)}K.F.push({P:Array.from({length:12},(_,i)=>W3(Math.cos(i*.5236)*14,Math.sin(i*.5236)*11.5,.4)),n:[0,0,1],col:'#3a1a0e'});
 const FL=[0,1,2,3,4,5,6].map(i=>{const a=i*.9+.35;return[...W3(Math.cos(a)*9.5,Math.sin(a)*8,2),9+r(i+20)*7]});
 K.layer();for(let i=0;i<3;i++){const a=i*2.094+.52;K.rod([Math.cos(a)*13.5,Math.sin(a)*12,0],[Math.cos(a)*10,Math.sin(a)*9,14],2.8,I[0])}
 K.hook((g,pr)=>foFlames(g,pr,FL.filter(p=>p[1]<=v.y+2),foT()));
 const Q=[[8,9.5],[13.4,13],[16.4,18.5],[17,24],[15.2,30],[13.2,33]];for(let i=0;i+1<Q.length;i++){K.layer();twCone(K,0,0,Q[i][0],Q[i][1],Q[i+1][0],Q[i+1][1],14,[I[i%2?2:0],I[1],I[i%2?0:2],I[3]])}
 K.layer().ring(12.2,16,33,36.4,'#4a4d5a',I[0],0,Math.PI*2,16,'#17181f').disc(12.6,34.4,'#3f9a2a',16).disc(9.4,34.6,'#5ccc38',14);for(const s of[-1,1]){K.layer();foRod(K,[s*16,-3,31],[s*20,-2.4,27],1.6,I[2]);foRod(K,[s*20,-2.4,27],[s*20,2.4,27],1.6,I[2]);foRod(K,[s*20,2.4,27],[s*16,3,31],1.6,I[2])}
 K.hook((g,pr)=>{const t=foT();for(let i=0;i<7;i++){const u=t*(.5+r(i+30)*.4)+r(i+40)*5,n=Math.floor(u),p=u-n,a=pvHash(n,i,77)*6.283,d=pvHash(n,i,78)*9,q=pr(...W3(Math.cos(a)*d,Math.sin(a)*d*.9,34.8)),z=1+p*3;g.fillStyle=p>.86?'#e6ffc8':'#93f060';if(p>.86){for(const[x,y]of[[-3,-3],[3,-3],[0,-5],[-4,0],[4,0]])g.fillRect(Math.round(q[0]+x),Math.round(q[1]+y),1,1)}else{g.fillRect(Math.round(q[0]-z/2),Math.round(q[1]-z/2),Math.ceil(z),Math.ceil(z));g.fillStyle='#d8ffb0';g.fillRect(Math.round(q[0]-z/2),Math.round(q[1]-z/2),1,1)}}foFlames(g,pr,FL.filter(p=>p[1]>v.y+2),t)});
 return tpLit(K.done(37),K,[[0,0,36,'#7aff6a',34]])}

// ---- a ridge tent (tent; orange or green by its var): canvas over two poles and a ridge rope, panels and a mended tear, the door flaps tied back on a dark inside
// with a sleeping bag, guy ropes to pegs. Its front to the south ----
function foTent(v){const o=v.o||{},K=pvpKit(v,0),{W3,V3}=K.Fr,c=(o.vr!=null?o.vr:cmH(o.x||0,o.y||0,3))>.5?'#cc6428':'#2f7d60',d=pcSh(c,.7),l=pcSh(c,1.16),A=41,H=62,T0=-33,T1=27,sag=3,
  cv=k=>whTx('fo|tn|'+c+k,32,60,(q,w,h)=>{spR(q,c,0,0,w,h);for(let x=0;x<w;x++){const f=Math.sin(x*.42+k*2)*.5+Math.sin(x*.17+1)*.5;spR(q,f>0?'rgba(255,240,210,'+(f*.1).toFixed(3)+')':'rgba(10,8,20,'+(-f*.16).toFixed(3)+')',x,0,1,h)}for(let i=0;i<9;i++)spR(q,'rgba(20,14,20,.12)',pvHash(i,k,8)*w|0,pvHash(i,k,9)*h|0,3+i%4,2+i%2);spR(q,d,k?0:w-1,0,1,h);spR(q,pcSh(c,.58),0,h-6,w,6);spR(q,d,0,h-7,w,1);spR(q,l,0,0,w,2);if(k){spR(q,'#b89a6a',9,25,11,9);for(let i=0;i<4;i++)spR(q,'#3a2818',8+i*3.6,24,1.4,1),spR(q,'#3a2818',8+i*3.6,34,1.4,1)}}),
  // a slope in two halves: the ridge rope sags in the middle
  slope=sg=>{const e=(t)=>W3(sg*A,t,0),m=(T0+T1)/2,r=t=>W3(0,t,H-(t==m?sag:0));for(const[a,b]of[[T0,m],[m,T1]]){const L=sg>0?[e(b),e(a),r(a),r(b)]:[e(a),e(b),r(b),r(a)],n=foUn(foX(foSub(L[1],L[0]),foSub(L[3],L[0])));foFace(K,...L,n[2]<0?pvvMul(n,-1):n,c,cv(b==T1?1:0))}};
 // the inside: a ground sheet, the bag
 K.F.push({P:[W3(-A+3,T0+2,.4),W3(A-3,T0+2,.4),W3(A-3,T1+2,.4),W3(-A+3,T1+2,.4)],n:[0,0,1],col:'#1a1613'});K.box(-10,8,-6,T1+9,.5,4.6,'#5a6a8a','#3c4860').box(-10,8,-10,-4,.5,6,'#8a94aa','#5a6478');
 K.layer();slope(1);slope(-1);for(const[t,dir]of[[T0,-1],[T1,1]]){const P=(s,h)=>W3(s,t,h);if(dir<0)K.F.push({P:[P(A,0),P(-A,0),P(0,H)],n:V3(0,-1,0),col:d});else{
   K.F.push({P:[P(-A+2,0),P(A-2,0),P(0,H-3)].map(p=>[p[0],p[1]-1.2,p[2]]),n:V3(0,1,0),col:'#120d0b'});K.layer();for(const s of[-1,1]){K.F.push({P:s<0?[P(-A,0),P(-15,0),P(-3.4,H-17),P(0,H)]:[P(15,0),P(A,0),P(0,H),P(3.4,H-17)],n:V3(0,1,0),col:c});
     // the flap, rolled back and tied
     K.rod([s*15.5,t+.6,1],[s*4.6,t+.6,H-20],3.6,l,2.6);K.box(s*10.6-2.4,s*10.6+2.4,t,t+2.6,21,23.4,'#d8cba8','#b0a484');foRod(K,[s*A,t+.4,.6],[0,t+.4,H],1.5,d)}}}
 K.layer().rod([0,T1+1.4,0],[0,T1+1.4,H+5],2.2,'#8a6440').rod([0,T0-1,H-1],[0,T0-1,H+4],2,'#8a6440');for(const[a,b]of[[[0,T1+1,H+3],[0,T1+27,0]],[[0,T0-1,H+3],[0,T0-22,0]],[[A-8,0,12],[A+13,2,0]],[[-A+8,0,12],[-A-13,2,0]]]){foRod(K,a,b,.8,'#d8cba8');K.rod([b[0],b[1]-1,0],[b[0],b[1]+1,4],1.8,'#7a5836')}
 K.hide([[-A,T0],[A,T0],[A,T1],[-A,T1]].map(p=>W3(p[0],p[1],0)),0,H,[W3(-A,T0,0),W3(A,T0,0),W3(A,T1,0),W3(-A,T1,0),W3(0,T0,H),W3(0,T1,H)]);K.S.push({P:[W3(-A,T0,0),W3(A,T0,0),W3(0,T0,H)]},{P:[W3(-A,T1,0),W3(A,T1,0),W3(0,T1,H)]},{P:[W3(A,T0,0),W3(A,T1,0),W3(0,T1,H),W3(0,T0,H)]});return K.done(H+5)}

// ---- the covered wagon (wagon), its tongue to the east: spoked wheels, a plank body with a seat and a water barrel, canvas over hoops, sagging between them, open
// and dark at both ends, mended ----
function foWheel(K,s,t,R,out){const W=['#6a4a2c','#4a3220','#7d5a38'],n=14,P=(a,r,u=0)=>[s+Math.cos(a)*r,t+u,R+Math.sin(a)*r];for(let i=0;i<8;i++){const a=i*.785+.2;foRod(K,P(a,2),P(a,R-2),1.9,W[i%2?0:2])}for(let i=0;i<n;i++)foRod(K,P(i/n*6.283,R-1.4),P((i+1)/n*6.283,R-1.4),3.2,W[i%3==0?2:0],3.6);
 K.box(s-2.8,s+2.8,t-2.4,t+2.4,R-2.8,R+2.8,W[2],W[1]);const G=[[s-R,t-2],[s+R,t-2],[s+R,t+2],[s-R,t+2]].map(p=>K.Fr.W3(p[0],p[1],0)),Q=[];for(let i=0;i<n;i++)Q.push(K.Fr.W3(...P(i/n*6.283,R)));K.hide(G,0,R*2,Q);K.S.push({P:Q});return K}
function foWagon(v){const K=pvpKit(v,0),{W3,V3}=K.Fr,WD='#6f4c2c',CV=['#d6ccb0','#cbc0a2','#dfd6bc','#c0b494'],B0=22,B1=39,hw=22,H=88;
 K.rod([-38,-27,14],[-38,27,14],3,'#4a3220').rod([38,-27,13],[38,27,13],3,'#4a3220').layer();for(const t of[-1,1]){foWheel(K,-37,-26,16,-1);foWheel(K,38,-26,14,-1);break}
 K.layer().box(-52,52,-9,9,16,B0,'#4a3220','#3a2618').rod([50,-7,18],[76,-1,10],3,'#5a3d24').rod([50,7,18],[76,1,10],3,'#5a3d24').rod([74,0,10],[90,0,6],3,'#5a3d24');
 K.layer().box(-55,55,-hw,hw,B0,B1,'#3c2a1a',pcSh(WD,.8),{long:foBoards(110,17,WD,3,0,2),end:foBoards(44,17,WD,3,0,5)});for(const s of[-50,-18,18,50])for(const t of[-1,1])K.box(s-1.6,s+1.6,t>0?hw:-hw-2,t>0?hw+2:-hw,B0-2,B1+3,'#8a6440','#5a3d24');K.box(-56.5,56.5,-hw-1.4,hw+1.4,B1,B1+2,'#8a6440','#5a3d24');
 // the canvas over its hoops
 const N=9,arch=(s,k,dn)=>Array.from({length:N},(_,j)=>{const a=j/(N-1)*Math.PI,q=Math.cos(a),u=Math.sign(q)*Math.pow(Math.abs(q),.72);return[s,u*(hw+1.2)*k,B1+1+Math.sin(a)**.8*(H-B1-3)*k-dn*Math.sin(a)]}),hp=[-49,-24.5,0,24.5,49],R=[];hp.forEach((s,i)=>{R.push(arch(s,1,0));if(i<4)R.push(arch(s+12.2,.955,2.8))});
 K.layer();const rn=(i,j)=>pvHash(i,j,515);foLoft(K,R,(i,j)=>rn(i,j)<.07?'#b3a684':CV[j<1||j>6?3:j<2||j>5?1:j<3||j>4?0:2],{open:1,dn:20});for(const s of hp)foLoft(K,[arch(s-1,1.012,0),arch(s+1,1.012,0)],'#a0946f',{open:1,dn:20,nh:1});
 for(const d of[-1,1]){const s=d*49.6,E=arch(s,1,0).map(p=>W3(...p));K.F.push({P:E,n:V3(d,0,0),col:'#b8ac8a'});K.F.push({P:Array.from({length:12},(_,i)=>W3(s+d*.4,Math.cos(i*.5236)*(d>0?14:9),63+Math.sin(i*.5236)*(d>0?17:12))),n:V3(d,0,0),col:'#17100b'})}
 // a patch, stitched; the lashings along the side
 K.layer();for(const sd of[1]){const y=hw+1.6;K.F.push({P:[W3(-14,y,46),W3(-3,y,46.6),W3(-3.4,y-.8,56),W3(-13.6,y-.8,55.4)],n:V3(0,1,.1),col:'#a8885c'});for(let i=0;i<9;i++)foRod(K,[-48+i*12,y,B1+7],[-46+i*12,y+.6,B1+1],.9,'#6a5a40')}
 // the seat, a barrel lashed to the side, a bucket under the back
 K.layer().box(55,66,-16,16,40,42.6,'#8a6440','#5a3d24').rod([60,-14,30],[60,-14,40],2,'#5a3d24').rod([60,14,30],[60,14,40],2,'#5a3d24');K.cylAt(-2,hw+7.5,6,20,37,'#7a5836','#5d4026',10);for(const h of[24,32])K.cylAt(-2,hw+7.5,6.4,h,h+1.8,'#565a66','#3c3f4a',10);K.layer();foWheel(K,-37,27,16,1);foWheel(K,38,27,14,1);
 return K.done(H)}

// ---- the crossroads sign (xsign; its words: left|right): a crooked post in a heap of stones, two arrow boards nailed to it, one pointing each way ----
function foXsign(v){const o=v.o||{},K=pvpKit(v,0),[a,b]=kpLines(cmTxt(o.tx,24)||'MANSION|CITY'),c='#5d4026',H=126;for(let i=0;i<8;i++){const q=i*.785+.2,r=foH(v,i);K.cylAt(Math.cos(q)*8.4,Math.sin(q)*6.6,3.4+r*1.4,0,3.4+r*3,'#7c7870','#55524c',6)}
 K.layer().box(-4,4,-4,4,0,H*.5,pcSh(c,1.15),pcSh(c,.8),{long:foWood(8,63,c,4),end:foWood(8,63,c,5)}).box(-3.8,3.8,-3.8,3.8,H*.5,H,pcSh(c,1.15),pcSh(c,.8),{long:foWood(8,63,c,6),end:foWood(8,63,c,7)});twCone(K,0,0,5.4,H,0,H+6,4,[pcSh(c,1.15),pcSh(c,.8)],Math.PI/4);
 K.layer();for(const[dir,h0,w,tl]of[[-1,92,a,.045],[1,60,b,-.035]]){if(!w)continue;const T=w.toUpperCase(),L=Math.max(60,T.length*8+16),h1=h0+27,P=dir<0?[[5,h0],[-L,h0],[-L-13,h0+13.5],[-L,h1],[5,h1],[7,h0+15]]:[[-5,h0],[L,h0],[L+13,h0+13.5],[L,h1],[-5,h1],[-7,h0+15]],B=dir<0?[-L-13,7,h0,h1]:[-7,L+13,h0,h1];
  const tx=whTx('fo|xs|'+T+dir,L+20,27,(q,W_,H_)=>{q.drawImage(foBoards(W_,H_,'#8f6c40',2,0,dir+3),0,0);tpWords(q,T,(dir<0?13+L/2:7+L/2)+1,7,'rgba(20,12,6,.8)',2,3);tpWords(q,T,dir<0?13+L/2:7+L/2,6,'#f0e0b2',2,3)}),i0=K.F.length;s2Slab(K,P,4,7,['#6a4c2a','#5a3f22','#a07c4c'],'#8f6c40',tx,B);for(const[s,h]of[[-1.6,h0+7],[1.6,h0+20]])K.box(s-1,s+1,7,7.9,h-1,h+1,'#c8c4bc','#8a8680');foTilt(K,i0,[0,5,h0+13],tl,'t');K.layer()}
 return K.done(H+6)}

// ---- the great oak fallen over the road (efall): its root plate torn up out of the ground at the north end, earth and roots, the trunk across the lane, its crown spread
// on the asphalt at the south end ----
function foFallen(v){const K=pvpKit(v,0),W3=K.Fr.W3,V3=K.Fr.V3,r=k=>foH(v,k),BK=['#4c382a','#3a2a20','#5c4636','#30231b'],n=12,rn=(i,j)=>pvHash(i,j,404);
 // (its own frame: the middle of the trunk; t from the roots at −84 to the crown at +100)
 // the hollow it left, and the plate standing on edge
 K.F.push({P:Array.from({length:14},(_,i)=>W3(Math.cos(i*.4488)*46,-104+Math.sin(i*.4488)*17,.5)),n:[0,0,1],col:'#15100c'});for(let i=0;i<9;i++)K.cylAt(-44+i*11,-88+(i%2)*4+r(i)*4,5+r(i+9)*4,0,4+r(i+18)*6,i%2?'#4a3826':'#3e2e20','#2e2218',7);
 K.layer();const pl=(t,R,k)=>Array.from({length:16},(_,j)=>{const a=j/16*6.283,q=R*(.86+rn(j,k)*.3);return[Math.cos(a)*q*1.12,t+(rn(j,k+3)-.5)*4,Math.max(0,33+Math.sin(a)*q)]});foLoft(K,[pl(-97,30,1),pl(-91,43,2),pl(-84,45,3),pl(-78,34,4),pl(-74,20,5)],(i,j)=>['#54402c','#43311f','#64503a','#382a1c'][(i*3+j*5)%4],{a:'#3e2e1e',b:'#6a5238'});
 for(let i=0;i<15;i++){const a=i/15*6.283+.2,q=24+rn(i,8)*16,l=20+rn(i,9)*24,p=[Math.cos(a)*q*1.1,-80+rn(i,10)*8,33+Math.sin(a)*q],m=[p[0]*1.32,p[1]+(rn(i,11)-.3)*12,33+(p[2]-33)*1.32],e=[p[0]*1.32+Math.cos(a+.5)*l*.5,m[1]+(rn(i,12)-.5)*14,Math.max(1,m[2]+Math.sin(a+.4)*l*.5)];if(m[2]<2)continue;K.rod(p,m,4.4,BK[i%3]);foRod(K,m,e,2.6,BK[(i+1)%3]);foRod(K,m,[m[0]+Math.cos(a-.6)*9,m[1]+6,Math.max(1,m[2]+Math.sin(a-.6)*9)],1.6,BK[2])}
 // the trunk, thick at the roots, bark in ridges, moss on its back, a knot hole
 K.layer();const TR=[[-76,24,27],[-68,19,24],[-54,16.5,20],[-38,15.6,17.6],[-20,15,16.2],[-2,14.2,15],[16,13.4,14],[34,12.4,13],[52,11,12.6]],ring=([t,R,h],i)=>Array.from({length:n},(_,j)=>{const a=j/n*6.283+.13,q=R*(1+(j%2)*.05+(rn(i,j)-.5)*.08);return[Math.cos(a)*q,t,Math.max(.2,h+Math.sin(a)*q)]});
 foLoft(K,TR.map(ring),(i,j)=>{const u=Math.sin((j+.5)/n*6.283+.13);return u>.55&&rn(i,j+60)<.34?(rn(i,j)<.5?'#46703a':'#3a6032'):BK[(j%2?1:0)+(rn(i,j+30)<.35?2:0)]});K.F.push({P:Array.from({length:9},(_,i)=>W3(3+Math.cos(i*.698)*3.4,-24+Math.sin(i*.698)*5,31.4)),n:[0,0,1],col:'#8a6a48'},{P:Array.from({length:9},(_,i)=>W3(3+Math.cos(i*.698)*2.2,-24+Math.sin(i*.698)*3.4,31.7)),n:[0,0,1],col:'#1c130d'});
 K.rod([10,-6,20],[27,2,33],5,BK[0]);foRod(K,[27,2,33],[34,12,36],3,BK[2]);K.rod([-10,18,18],[-30,24,30],5,BK[1]);
 // the limbs, then the crown on them, lower toward its edge
 K.layer();const TP=[[-34,58,20,22,0,.2],[34,60,20,22,0,.8],[-14,48,30,19,0,.5],[15,50,31,20,0,.1],[0,64,38,25,0,.6],[-46,76,14,18,0,.7],[45,79,14,18,0,.3],[-22,82,24,23,0,.3],[24,84,24,23,0,.6],[0,92,26,24,0,.1],[-37,96,10,18,0,.5],[37,98,10,18,0,.2],[-12,107,12,19,0,.8],[14,109,12,18,0,.4]];
 for(const[s,t,h]of TP)foRod(K,[s*.12,Math.min(t-8,50),14],[s*.86,t-3,h*.8],4.4,BK[Math.abs(Math.round(s))%3]);foBalls(K,TP);
 for(let i=0;i<9;i++){const a=i*2.2,s=Math.cos(a)*(52+i%3*4),t=80+Math.sin(a)*34;foRod(K,[s*.86,t,3],[s,t+3,9+i%4*2],1.5,BK[2]);foRod(K,[s*.93,t+1.4,6],[s*.9,t+7,10],1.2,BK[0])}
 return foStill(K.done(88))}
s2Own('forest',{cauld:[foCauld,7,{c:[0,-7,17],s:1,so:1}],tent:[foTent,31,{b:[-40,-62,40,-4],s:1,so:1}],wagon:[foWagon,28,{b:[-55,-56,56,2],s:1}],xsign:[foXsign,2,{b:[-6,-8,6,3],s:1,so:1}],efall:[foFallen,100,{bs:[[-15,-172,15,-44],[-46,-196,46,-172],[-44,-56,44,-2]],s:1,so:1}]});
s2Own('forest',{stonec:[foStonec,5,{b:[-13,-15,13,4],s:1}],gshroom:[foShroom(['#55dcc0','#c4fff2','#2a9088','#8ae8ff']),4],gshroomv:[foShroom(['#a87cf4','#ecdcff','#5f3fa8','#c89aff']),4],rotlog:[foRotlog,13,{b:[-38,-24,38,0],s:1,so:1}]});

// ---------- the woods' edge ----------
// The flat map draws a row of round shrubs along the edge of its woods (kit-forest.js pthWoods). Here they stand: bushes of three or four rounds of leaves, now and then a
// fern, a stride inside the line that stops people, so that whoever walks along the far side of a way has them over their feet. They go the fences' way (V.FN,
// perspective-props.js pvFenceDraw): stretches of FOSH.n, each a cached picture, drawn again over the feet of whoever stands behind it.
const FOSH={step:13.5,n:8,H:15,inn:6},FOSC=[['#17332c','#24493f','#3a6a5b'],['#1d2f25','#30493a','#4b6b51'],['#292044','#3d3160','#5b4b82']],FOSP=new Map();
function foBushPic(k,r,sd){const key=k*1000+r*10+sd;let c=FOSP.get(key);if(c)return c;const C=FOSC[k],w=r*2+10,h=r*2+4,h_=i=>pvHash(i,key,29),L=[[0,-.22,.8],[-.62,.16,.66],[.62,.12,.68],[.05,.3,.72]].slice(0,sd%2?4:3).map(([x,y,q],i)=>[w/2+(x+(h_(i)-.5)*.2)*r,h/2+y*r,q*r]);
 c=pvvMk(w,h,q=>{const disc=(x,y,z,col)=>{q.fillStyle=col;q.beginPath();q.arc(x,y,z,0,7);q.fill()};for(const[x,y,z]of L)disc(x,y,z+1,'#0a0d0c');for(const[x,y,z]of L)disc(x,y,z,C[0]);for(const[x,y,z]of L)disc(x-z*.16,y-z*.22,z*.72,C[1]);
  for(let i=0;i<r*2.4;i++){const l=L[i%L.length],a=h_(i+9)*6.283,z=Math.sqrt(h_(i+60))*l[2]*.8,x=l[0]+Math.cos(a)*z,y=l[1]+Math.sin(a)*z;spR(q,y<l[1]-l[2]*.1?C[2]:'#0f1a18',Math.floor(x),Math.floor(y),h_(i+80)<.4?2:1,1)}for(const[x,y,z]of L)spR(q,C[2],Math.round(x-z*.4),Math.round(y-z*.5),2,1)});FOSP.set(key,c);return c}
function foFernPic(sd){const key='f'+sd;let c=FOSP.get(key);if(c)return c;c=pvvMk(22,15,q=>{for(let i=0;i<6;i++){const a=-2.75+i*.46+sd*.1,l=8+((i*3+sd)%3);for(let k=1;k<l;k++){const x=11+Math.cos(a)*k,y=13+Math.sin(a)*k*.95+k*k*.045;spR(q,'#0f1f18',Math.round(x)-1,Math.round(y),3,2);spR(q,i%2?'#2f6146':'#3d7555',Math.round(x),Math.round(y),k%2?2:1,1)}}});FOSP.set(key,c);return c}
function foEdge(d){const F=[];for(const o of d.paths||[]){if(o.p!='woods')continue;const P=cmPathSm(o);if(P.length<3)continue;const S_=[];let A=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];A+=a[0]*b[1]-b[0]*a[1]}const sg=A>0?1:-1;let i=0;
  cmAlong(P.concat([P[0]]),FOSH.step,(x,y,a)=>{const k=i++,nx=-Math.sin(a)*sg*FOSH.inn,ny=Math.cos(a)*sg*FOSH.inn,X_=x+nx,Y_=y+ny,r=pvHash(Math.round(x),Math.round(y),5);
   if(X_<-14||X_>WW+14||Y_<-10||Y_>WH+16||X_>2238&&X_<2575&&Y_<104||X_>2552&&X_<2572&&Y_<324){S_.push(null);return}   // (off the map; behind the cabin, where nobody sees them)
   const kd=pvHash(k,Math.round(x),6),c=kd<.42?0:kd<.76?1:2;S_.push({x:X_+(r-.5)*3,y:Y_+(pvHash(k,3,7)-.5)*3,r:Math.round(6+r*r*5),c,sd:Math.floor(pvHash(k,9,8)*4),f:pvHash(k,4,9)<.13})});
  const ch=[];for(let j=0;j<S_.length;j+=FOSH.n){const L=S_.slice(j,j+FOSH.n).filter(Boolean);if(!L.length)continue;const N=S_[j+FOSH.n],Q=L.map(q=>[q.x,q.y]);if(N)Q.push([N.x,N.y]);if(Q.length<2)Q.push([Q[0][0]+1,Q[0][1]]);const X_=Q.map(q=>q[0]),Y_=Q.map(q=>q[1]);ch.push({P:Q,S:L.sort((a,b)=>a.y-b.y),posts:[],bb:[Math.min(...X_)-17,Math.min(...Y_)-14,Math.max(...X_)+17,Math.max(...Y_)+12]})}
  if(ch.length)F.push({P,K:{},posts:[],bb:[-99,-99,WW+99,WH+99],tw:'shrubs',H:FOSH.H,o,ch})}return F}
function foShrubBit(h,g,pr){for(const b of h.S){if(b.f){const c=foFernPic(b.sd),q=pr(b.x,b.y,5);g.drawImage(c,Math.round(q[0]-c.width/2),Math.round(q[1]-c.height*.62));continue}const c=foBushPic(b.c,b.r,b.sd),lo=pr(b.x,b.y,b.r*.3),up=pr(b.x,b.y,b.r*1.15);g.drawImage(pvDark(c),Math.round(lo[0]-c.width/2),Math.round(lo[1]-c.height/2));g.drawImage(c,Math.round(up[0]-c.width/2),Math.round(up[1]-c.height/2))}}
{const b0=twFenceBit;twFenceBit=function(f,h,g,c,pr){return f.tw==='shrubs'?foShrubBit(h,g,pr):b0(f,h,g,c,pr)}}
// the ground under the trees: one tile of dark leaf mould, moss, ferns, twigs and toadstools, paler along the edge where some light gets in, dark round every trunk
let FOGR=null;
function foTile(){if(FOGR)return FOGR;const N=256,nz=(x,y,z,k)=>{const X_=x/z,Y_=y/z,m=N/z,i=Math.floor(X_),j=Math.floor(Y_),u=X_-i,v=Y_-j,s=t=>t*t*(3-2*t),q=(a,b)=>pvHash((a+m)%m,(b+m)%m,k);return(q(i,j)*(1-s(u))+q(i+1,j)*s(u))*(1-s(v))+(q(i,j+1)*(1-s(u))+q(i+1,j+1)*s(u))*s(v)};
 return FOGR=pvvMk(N,N,q=>{const C=['#0f140f','#131a12','#182016','#1e271a','#252418','#2b2419'];for(let y=0;y<N;y+=2)for(let x=0;x<N;x+=2){const a=nz(x,y,32,1)*.6+nz(x,y,16,2)*.4+(pvHash(x,y,3)-.5)*.16,b=nz(x,y,64,4);spR(q,b>.6&&a>.45?C[a>.6?5:4]:C[Math.max(0,Math.min(3,Math.floor(a*4.4-.3)))],x,y,2,2)}
  const h=(i,k)=>pvHash(i,k,55),at=(i,fn)=>{const x=Math.floor(h(i,1)*N),y=Math.floor(h(i,2)*N);for(const dx of[0,-N])for(const dy of[0,-N])fn(x+dx,y+dy)};
  for(let i=0;i<330;i++)at(i,(x,y)=>{const k=h(i,3);if(k<.46)spR(q,['#4a2a42','#5a3622','#34462a','#4a3a22','#3a2440'][i%5],x,y,3,2);else if(k<.62){spR(q,'#0a0c0a',x,y,10,1);spR(q,'#0a0c0a',x+6,y+1,6,1);spR(q,'#2c2218',x,y-1,9,1)}else if(k<.8){for(const[a,b,w]of[[0,0,1],[-3,1,3],[1,2,3],[-3,3,3],[1,4,3]])spR(q,i%2?'#24452f':'#1d3a2a',x+a,y+b,w,w==1?6:1)}else if(k<.86){spR(q,'#8d8672',x,y+2,1,3);spR(q,i%2?'#3f8f86':'#6a5490',x-1,y,3,2)}else{spR(q,'#2c4a2a',x,y,5,3);spR(q,'#3a5c34',x+1,y,3,1)}})})}
{const T=CMPAI.woods,f0=T.f;T.f=function(g,P,o){return foMk()?foGround(g,P):f0(g,P,o)}}
function foGround(g,P){if(P.length<3)return;const B=P.concat([P[0]]);cmLine(g,B,18,'rgba(8,10,8,.3)');pthClip(g,P,()=>{const bb=cmPolyBB(P),t=foTile(),pt=g.createPattern&&g.createPattern(t,'repeat');g.fillStyle=pt||'#141a13';g.fillRect(bb.x0,bb.y0,bb.x1-bb.x0,bb.y1-bb.y0);for(const[w,a]of[[110,.1],[66,.12],[30,.14]])cmLine(g,B,w,'rgba(84,112,74,'+a+')');
  g.fillStyle='rgba(2,3,5,.34)';for(const q of PVMD.obj)if(PVTK[q.k]&&q.x>bb.x0&&q.x<bb.x1&&q.y>bb.y0&&q.y<bb.y1){const r=PVTK[q.k].r(q);g.beginPath();g.ellipse(q.x+3,q.y-2,r*.8,r*.42,0,0,7);g.fill()}})}

// ---------- putting the map together ----------
{const m0=pvMake;pvMake=function(d){const V=m0(d);if(V&&d&&d.id===FOID)try{foMake(V,d)}catch(e){}return V}}
function foMake(V,d){V.FN=(V.FN||[]).concat(foEdge(d))}
