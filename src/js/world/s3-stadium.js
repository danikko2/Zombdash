//# world/s3-stadium.js — Zombville Stadium in the 2.5D view: its own models, wall looks, collision bases and lights (Dec 22, 2026)
//# Its functions and constants start with sm (one global scope: two modules with the same name, and the later one silently wins).
//# In this order: pictures kept between frames (smPic); the stands (the bowl area as a real slope of seats: rows, aisles, entry portals, the padded wall, the three tunnels, the
//# press box, the video board, the light banks); the walk-in tents (canvas walls and roofs made from the tent areas); the camp's pieces; what hangs and what stands along paths;
//# the light on what stands (CMLWALL). All of it on this map only (smOn). The map script: tools/gen/section3-stadium.js. The checks: tests/suites/stadium.js.
const SMID='builtin-stadium',smOn=d=>{d=d||(typeof PVMD!='undefined'?PVMD:null);return !!(d&&d.id===SMID&&d.pv)};
// is there a real canvas to draw on (else the flat pictures stay)
function smCan(){if(typeof document=='undefined'||!document.createElement)return false;const q=document.createElement('canvas').getContext('2d');return !!(q&&q.getImageData)}
const smU=(x,y,k)=>pvHash(Math.round(x),Math.round(y),k+1201);   // a steady random number 0..1 for a spot
const smTx=(key,w,h,fn)=>whTx('sm|'+key,w,h,fn);
const smEye=V=>({x:cam.x+W/2,y:cam.y+pvViewH()/2+(V&&V.z?0:PVK)});

// ================= pictures kept between frames =================
// A part of the stands or a tent's roof is painted once into a picture, which then moves with the camera as one sheet at the middle of its heights: exact for what lies
// flat there, off by half its own height's lean for the rest. It is painted again once that is SMK.e px, at most SMK.n of them a frame (SMK.hard px: at once), so a walk
// past the stands costs a few small paintings a frame and nothing slides or snaps. Pictures not seen for a while give their canvas back.
const SMK={e:.8,hard:2.4,n:7,left:7,fr:0,live:[],pool:[]};
const smLean=h=>h/Math.max(50,PVZ-h);
function smFrame(){SMK.fr++;SMK.left=SMK.n;if(SMK.fr%180==0){const L=[];for(const q of SMK.live){if(SMK.fr-q.f>240){if(SMK.pool.length<40)SMK.pool.push(q.cv);else q.cv.width=q.cv.height=0;q.cv=null}else L.push(q)}SMK.live=L}}
// it: who keeps the picture; B: the box on the screen it covers now; z0, z1: its lowest and highest points; paint(g): how it is painted
function smPic(it,g,c,B,z0,z1,paint,al=1){const v=PVCN.v,S=it._sq||(it._sq=[]);let q=S[v];const a=smLean(z0),b=smLean(z1),e=q&&q.cv?Math.max(Math.abs(c.x-q.cx),Math.abs(c.y-q.cy))*(b-a)/2:1e9;
 if(e>=SMK.hard||e>=SMK.e&&SMK.left>0||it._new){SMK.left--;it._new=0;const x0=Math.floor(B[0])-2,y0=Math.floor(B[1])-2,w=Math.ceil(B[2])+2-x0,h=Math.ceil(B[3])+2-y0;if(!(w>0&&h>0&&w<4000&&h<4000))return;
  if(!q||!q.cv){q=S[v]={cv:SMK.pool.pop()||document.createElement('canvas')};SMK.live.push(q)}
  if(q.cv.width<w||q.cv.height<h){q.cv.width=Math.max(q.cv.width,w);q.cv.height=Math.max(q.cv.height,h)}const qq=q.cv.getContext('2d');if(!qq)return;
  qq.setTransform(1,0,0,1,0,0);qq.globalAlpha=1;qq.globalCompositeOperation='source-over';qq.clearRect(0,0,q.cv.width,q.cv.height);qq.setTransform(1,0,0,1,-x0,-y0);qq.imageSmoothingEnabled=false;paint(qq);qq.setTransform(1,0,0,1,0,0);
  q.x=x0;q.y=y0;q.w=w;q.h=h;q.cx=c.x;q.cy=c.y}
 q.f=SMK.fr;const m=(a+b)/2,a0=g.globalAlpha;if(al<1)g.globalAlpha=a0*al;g.drawImage(q.cv,0,0,q.w,q.h,Math.round(q.x-(c.x-q.cx)*m),Math.round(q.y-(c.y-q.cy)*m),q.w,q.h);if(al<1)g.globalAlpha=a0}
// a picture on a face of four corners on the screen (A, B its foot from left to right, C, D its top), in n bands up the face so that it follows the view
function smFace(g,tx,P,n=4){const w=tx.width,h=tx.height,a=P(0,0),b=P(1,0),c_=P(1,1),d=P(0,1);g.save();g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c_[0],c_[1]);g.lineTo(d[0],d[1]);g.closePath();g.clip();
 for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,D=P(0,1-u),C=P(1,1-u),A=P(0,1-v),B=P(1,1-v),k=h/n;g.save();g.transform((C[0]-D[0])/w,(C[1]-D[1])/w,((A[0]+B[0])-(D[0]+C[0]))/2/k,((A[1]+B[1])-(D[1]+C[1]))/2/k,D[0],D[1]);g.drawImage(tx,0,h*u,w,k,-1,-.25,w+2,k+.5);g.restore()}g.restore()}

// ================= the stands =================
// The bowl area (kit-stadium.js) as it stands: the padded wall round the field, then row after row of seats rising away from it on all four sides and round the corners, aisles
// with steps and a rail, entry portals cut into the slope, the tunnels at field level. Plan and seats are the flat piece's own (stBowl); this gives it height. A place in it:
// a along the side (map px; an angle round a corner), d out from the field's edge (map px), h up. The north, west and east sides and their corners are drawn before everything
// else, the south side and its corners after the people, for it is nearer to the camera than anything on the field.
const SMB={w:16,hw:46,h0:36,r:12,t0:24,t:22,kc:20,pk:6,tk:6};   // the wall's depth and height; the first row's height, how much each row rises, where it starts, how deep it is; rows round a corner; rows under the press box; the first row over a tunnel
const smH=k=>SMB.h0+SMB.r*k,smD=k=>k>0?SMB.t0+SMB.t*k:SMB.w;
const SMC={cn:'#666a73',cn2:'#5d616a',ri:'#474a53',ed:'#868b95',dk:'#2a2c33',ye:'#d8b430',rl:'#aab0ba',cnl:'#7a7e86'};
// a stretch of a side: P(a, d) → map point; a0..a1; N: outward; arc: its radius at d = 0
function smStretch(L,s,P,a0,a1,arc,n){const m=(a0+a1)/2,p=P(m,0),q=P(m,100),N=[(q[0]-p[0])/100,(q[1]-p[1])/100];return{L,s,P,a0,a1,arc,n:arc?n:1,N,p,rows:[],wall:[],gap:null,lit:pvLit(-N[0],-N[1]),bak:pvLit(N[0],N[1])}}
// the line along a stretch from a to b at d, h, on the screen
function smLine(S,a,b,d,h,pr){const L=[];for(let i=0;i<=S.n;i++){const p=S.P(a+(b-a)*i/S.n,d);L.push(pr(p[0],p[1],h))}return L}
function smBand(g,S,a,b,d0,h0,d1,h1,pr,col){const A=smLine(S,a,b,d0,h0,pr),B=smLine(S,a,b,d1,h1,pr);g.beginPath();g.moveTo(A[0][0],A[0][1]);for(let i=1;i<A.length;i++)g.lineTo(A[i][0],A[i][1]);for(let i=B.length-1;i>=0;i--)g.lineTo(B[i][0],B[i][1]);g.closePath();g.fillStyle=col;g.fill()}
function smEdge(g,S,a,b,d,h,pr,col,w){const A=smLine(S,a,b,d,h,pr);g.strokeStyle=col;g.lineWidth=w;g.beginPath();A.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}
// is the camera on the field's side of a stretch (it sees the front of the seats), or behind it?
const smInn=(S,c,d)=>(c.x-S.p[0]-S.N[0]*d)*S.N[0]+(c.y-S.p[1]-S.N[1]*d)*S.N[1]<0;
// the box on the screen round a part of a stretch
function smBB(S,a,b,d0,d1,h0,h1,pr){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const n=S.n;for(let i=0;i<=n;i++)for(const d of[d0,d1]){const p=S.P(a+(b-a)*i/n,d);for(const h of[h0,h1]){const q=pr(p[0],p[1],h);if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1]}}return[x0,y0,x1,y1]}

function smBowlMake(o){const L=stBowl(o),{x0,x1,y0,y1,r}=L,ST=[],K=pcK(cmCol(o.c,'#b83a32')),K2=pcK(cmCol(o.c2,'#1f3a6a')),R=cmR,B={o,L,ST,K,K2,T:[],lit:[]};
 // the straight sides, aisle to aisle, and the corners in steps of 15 degrees (an aisle at each third)
 for(const s of'nsew'){const A=s=='n'||s=='s'?L.AX:L.AY;for(let i=0;i+1<A.length;i++){const S=smStretch(L,s,L.W[s],A[i],A[i+1],0,1);S.ai=i==A.length-2?[A[i],A[i+1]]:[A[i]];S.km=Math.floor((L.dep[s]-SMB.t0)/SMB.t);ST.push(S)}}
 for(const[cx,cy,a0,s]of[[x1-r,y0+r,-Math.PI/2,'ne'],[x1-r,y1-r,0,'se'],[x0+r,y1-r,Math.PI/2,'sw'],[x0+r,y0+r,Math.PI,'nw']])for(let i=0;i<6;i++){const q=Math.PI/12,S=smStretch(L,s,(a,d)=>[cx+Math.cos(a)*(r+d),cy+Math.sin(a)*(r+d)],a0+q*i,a0+q*(i+1),r,3);S.c=[cx,cy];S.ai=i==2||i==4?[a0+q*i]:[];S.km=SMB.kc;ST.push(S)}
 // the press box takes the place of the upper rows in the middle of the north side
 if(ao(o,'pb',0))for(const S of ST)if(S.s=='n'&&Math.abs((S.a0+S.a1)/2-L.cx)<Math.min(o.w*.6,1600)/2){S.km=SMB.pk;S.pb=1}
 // what is cut out of a stretch: a portal (rows k0..k1; under the press box its door is in that wall) or a tunnel (rows 0..tk-1)
 for(const v of L.V){const S=ST.find(q=>q.s==v.s&&v.a>q.a0&&v.a<q.a1);if(!S)continue;let k0=Math.round((v.d0-SMB.t0)/SMB.t),k1=Math.round((v.d1-SMB.t0)/SMB.t)-1;if(S.pb){k0-=k1-SMB.pk;k1=SMB.pk}S.gap={v,a0:v.a-v.w/2,a1:v.a+v.w/2,k0,k1,h:smH(k0)};v.sm=S}
 for(const s in L.TB){const t=L.TB[s],n_=s=='n'||s=='s',c=n_?L.cx:L.cy,hw=L.T[s]/2,S=ST.find(q=>q.s==s&&c>q.a0&&c<q.a1);if(!S)continue;const T={s,S,t,a0:c-hw,a1:c+hw,al:1,fs:1,k:SMB.tk,d:smD(SMB.tk)};S.tun=T;B.T.push(T)}
 // the seats: where the flat piece has them, with its worn and missing ones
 const sc=(i,k)=>{const h=R(o,i*7.1+k,31);return h<.012?2:h<.04?1:0};
 for(const S of ST){const st=S.s.length==1,al=(S.a0+S.a1)/2;
  for(let k=0;k<=S.km;k++){const d=SMB.t0+k*SMB.t+10,Q=[[],[],[]];
   if(st){const n_=S.s=='n'||S.s=='s',e0=n_?x0+r:y0+r,e1=n_?x1-r:y1-r,ac=(e0+e1)/2;for(let a=ac-Math.floor((ac-e0)/20)*20;a<=e1;a+=20){if(a<S.a0||a>=S.a1||S.ai.some(q=>Math.abs(a-q)<21)||Math.abs(a-S.a1)<21)continue;const G=S.gap,T=S.tun;if(G&&k>=G.k0&&k<=G.k1&&a>G.a0-15&&a<G.a1+15)continue;if(T&&k<T.k&&a>T.a0-20&&a<T.a1+20)continue;Q[sc(a,k)].push(a)}}
   else{const Rr=r+d,n=Math.floor(Rr*Math.PI/2/20),q0=S.s=='ne'?-Math.PI/2:S.s=='se'?0:S.s=='sw'?Math.PI/2:Math.PI;for(let i=0;i<n;i++){const u=(i+.5)/n,a=q0+u*Math.PI/2;if(a<S.a0||a>=S.a1||Math.min(Math.abs(u-1/3),Math.abs(u-2/3))*Rr*Math.PI/2<21)continue;Q[sc(i+q0*50,k)].push(a)}}
   S.rows.push({S,k,Q,lit:[],z0:k?smH(k-1):SMB.h0-4,z1:smH(k)+24})}
  // the wall in front of it
  smWallMake(B,S)}
 return B}
// the padded wall: a piece for each ad board on the straight runs, the padding between and round the corners
const SMAD=[['HOMETOWN MARKET','#2f8a4a'],['ZOMBVILLE GENERAL','#2a4a9a'],['BLACK IRON FOUNDRY','#3a3d46'],['GAS & GO','#c0392b'],['TACO LOCO','#e07a1a'],['CITY PARK','#3f8a42'],['DEADWAY MOTORS','#5a3a8a']];
function smWallMake(B,S){const{o,L}=B,s=S.s,T=S.tun;if(s.length>1){S.wall.push({S,a0:S.a0,a1:S.a1});return}
 const n_=s=='n'||s=='s',e0=n_?L.x0+L.r:L.y0+L.r,e1=n_?L.x1-L.r:L.y1-L.r,ac=(e0+e1)/2,pw=n_?220:180,n=Math.floor((e1-e0)/(pw+20)),nm=(cmTxt(o.tx,24)||'').toUpperCase(),C=[e0];for(let i=0;i<=n;i++)C.push(ac+(i-n/2)*(pw+20));C.push(e1);
 for(let i=0;i+1<C.length;i++){let a=C[i],b=C[i+1];const m=(a+b)/2;if(m<S.a0||m>=S.a1)continue;const j=i-1,ad=j>=0&&j<n?(()=>{const t=T||B.L.T[s]&&{a0:ac-L.T[s]/2,a1:ac+L.T[s]/2};if(t&&m+pw/2+4>t.a0&&m-pw/2-4<t.a1)return null;const mid=nm&&n_&&Math.abs(m-ac)<(pw+20)/2,q=SMAD[(j+(s=='s'?3:s=='w'?5:s=='e'?1:0))%SMAD.length];return{t:mid?nm:q[0],c:mid?B.K.b:q[1],a0:m-pw/2,a1:m+pw/2}})():null;
  const t=L.T[s]?[ac-L.T[s]/2,ac+L.T[s]/2]:null;if(t&&b>t[0]&&a<t[1]){if(a<t[0]-2)S.wall.push({S,a0:a,a1:t[0]});if(b>t[1]+2)S.wall.push({S,a0:t[1],a1:b})}else S.wall.push({S,a0:a,a1:b,ad})}}
function smAdTx(ad,B,w){return smTx('ad|'+ad.t+'|'+ad.c+'|'+w,w*2,66,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,pcSh(ad.c,1.12),3,3,W_-6,H_-6);spR(q,ad.c,3,10,W_-6,H_-13);spR(q,pcSh(ad.c,.78),3,H_-10,W_-6,7);spR(q,'rgba(255,255,255,.75)',9,9,W_-18,2);spR(q,'rgba(255,255,255,.75)',9,H_-12,W_-18,2);kpText(q,ad.t,W_/2,H_/2+2,W_-34,38,'#f6f5ee',0,'rgba(0,0,0,.45)');
  // scuffs along the foot, a tear or two
  for(let i=0;i<9;i++){const x=smU(i,w,3)*W_;spR(q,'rgba(20,14,16,.22)',x,H_-9-smU(i,w,4)*12,6+smU(i,w,5)*26,2)}})}
function smWallPaint(g,it,c,pr,B){const S=it.S,{K2}=B,inn=smInn(S,c,8),h=SMB.hw,w=SMB.w,a=it.a0,b=it.a1,L=S.lit;
 if(inn){smBand(g,S,a,b,0,0,0,h,pr,pvSh(K2.b,L));smBand(g,S,a,b,0,0,0,4,pr,pvSh(K2.dd,L));smBand(g,S,a,b,0,h-5,0,h,pr,pvSh(K2.l,L));
  // seams of the pads
  g.strokeStyle='rgba(8,10,22,.5)';g.lineWidth=1;g.beginPath();const len=S.arc?(b-a)*S.arc:b-a,n=Math.max(1,Math.round(len/40));for(let i=0;i<=n;i++){const p=S.P(a+(b-a)*i/n,0),u=pr(p[0],p[1],3),v=pr(p[0],p[1],h);g.moveTo(u[0],u[1]);g.lineTo(v[0],v[1])}g.stroke();
  if(it.ad){const flip=S.s=='n'||S.s=='e'?0:1,tx=smAdTx(it.ad,B,Math.round(it.ad.a1-it.ad.a0));   // (left to right as seen from the field)
   smFace(g,tx,(u,v)=>{const p=S.P(flip?it.ad.a1+(it.ad.a0-it.ad.a1)*u:it.ad.a0+(it.ad.a1-it.ad.a0)*u,0);return pr(p[0],p[1],5+v*37)},4);if(L<1){smBand(g,S,it.ad.a0,it.ad.a1,0,5,0,42,pr,'rgba(16,14,26,'+((1-L)*.8).toFixed(2)+')')}}}
 else smBand(g,S,a,b,w,SMB.h0,w,h,pr,pvSh('#6a6e78',S.bak));
 // its top: the padding wrapped over, a steel edge behind; the ad's colour runs over it, and its words where only the top is seen
 smBand(g,S,a,b,0,h,w,h,pr,K2.b);if(it.ad){smBand(g,S,it.ad.a0,it.ad.a1,1,h,w-3,h,pr,inn?pcSh(it.ad.c,.92):it.ad.c);
  if(!inn){const tx=smTx('at|'+it.ad.t+'|'+it.ad.c,Math.round(it.ad.a1-it.ad.a0)*2,24,(q,W_,H_)=>{spR(q,it.ad.c,0,0,W_,H_);kpText(q,it.ad.t,W_/2,H_/2+1,W_-30,20,'#f4f4f0')});smFace(g,tx,(u,v)=>{const p=S.P(it.ad.a0+(it.ad.a1-it.ad.a0)*u,1.5+(1-v)*11);return pr(p[0],p[1],h)},1)}}
 smBand(g,S,a,b,w-3,h,w,h,pr,'#9aa0a8');smEdge(g,S,a,b,0,h,pr,'rgba(10,10,20,.7)',1);smEdge(g,S,a,b,w,h,pr,'rgba(20,18,26,.6)',1)}
// one row: its riser, its tread, the steps of the aisle, the seats, what lies on them
function smRowPaint(g,it,c,pr,B){const{S,k,Q}=it,d0=smD(k),d1=smD(k+1),h=smH(k),hp=k?smH(k-1):h-6,inn=smInn(S,c,d0),{K}=B,G=S.gap,T=S.tun,L=S.lit,ds=SMB.t0+k*SMB.t;
 // the stretch without what is cut out of it
 const cut=G&&k>=G.k0&&k<=G.k1?[G.a0-5,G.a1+5]:T&&k<T.k?[T.a0-8,T.a1+8]:null,sp=cut?[[S.a0,cut[0]],[cut[1],S.a1]]:[[S.a0,S.a1]];
 if(G&&k>=G.k0&&k<=G.k1)smCutPaint(g,it,c,pr,B,inn);
 for(const[a,b]of sp){if(inn){smBand(g,S,a,b,d0,hp,d0,h,pr,pvSh(SMC.ri,L*1.02));}
  smBand(g,S,a,b,d0,h,d1,h,pr,k%2?SMC.cn:SMC.cn2);smBand(g,S,a,b,ds+8,h,ds+19,h,pr,'rgba(14,12,20,.34)');smEdge(g,S,a,b,d0+.6,h,pr,SMC.ed,1.3)}
 if(G&&k==G.k1+1&&inn)smDoorPaint(g,S,G,c,pr,B,d0);
 // aisles: two steps to a row, a bright strip on the edge of each
 for(const a of S.ai){const q=S.arc?12/(S.arc+d0):12,A=a==S.a0?[a-q,a+q]:[a-q,a+q],m=(d0+d1)/2+(k?0:3);if(inn&&k)smBand(g,S,A[0],A[1],d0,hp+SMB.r/2,d0,h,pr,pvSh(SMC.ri,L*1.25));smBand(g,S,A[0],A[1],d0,h,d1,h,pr,SMC.cnl);if(inn)smBand(g,S,A[0],A[1],m,h,m,h+6,pr,pvSh(SMC.ri,L*1.3));smBand(g,S,A[0],A[1],m,h+6,d1,h+6,pr,'#868a93');
  if(!inn)smBand(g,S,A[0],A[1],d1,h,d1,h+6,pr,pvSh(SMC.ri,S.bak));for(const[d,z]of[[d0,h],[m,h+6]])smBand(g,S,A[0]+q*.12,A[1]-q*.12,d+.4,z,d+2.4,z,pr,SMC.ye)}
 smSeats(g,it,c,pr,B,inn);
 for(const t of it.lit)smLitter(g,t,pr,h)}
// the seats of a row: a back and a pan each, all faces of one kind in one go
function smSeats(g,it,c,pr,B,inn){const{S,k,Q}=it,h=smH(k),d=SMB.t0+k*SMB.t,{K}=B,up=k>13,L=inn?S.lit:S.bak,sh=x=>pvSh(x,Math.min(1.12,L*1.04));
 for(let j=0;j<2;j++){const A=Q[j];if(!A.length)continue;const C=j?[K.dd,K.x,K.d,K.x]:up?[K.d,K.dd,K.b,K.x]:[K.b,K.d,K.l,K.dd],w=S.arc?7/(S.arc+d+12):7;
  const quad=(dA,hA,dB,hB,col,k_=1)=>{g.beginPath();for(const a of A){const p=S.P(a-w*k_,dA),q=S.P(a+w*k_,dA),r=dB==dA?q:S.P(a+w*k_,dB),s=dB==dA?p:S.P(a-w*k_,dB),P=pr(p[0],p[1],hA),Q_=pr(q[0],q[1],hA),R_=pr(r[0],r[1],hB),S_=pr(s[0],s[1],hB);g.moveTo(P[0],P[1]);g.lineTo(Q_[0],Q_[1]);g.lineTo(R_[0],R_[1]);g.lineTo(S_[0],S_[1]);g.closePath()}g.fillStyle=col;g.fill()},
   side=(dA,dB,hA,hB,col)=>{g.beginPath();for(const a of A){const m=S.P(a,dA),e=S.P(a+w,dA),sg=(c.x-m[0])*(e[0]-m[0])+(c.y-m[1])*(e[1]-m[1])>0?1:-1,p=S.P(a+w*sg,dA),q=S.P(a+w*sg,dB),P=pr(p[0],p[1],hA),Q_=pr(q[0],q[1],hA),R_=pr(q[0],q[1],hB),S_=pr(p[0],p[1],hB);g.moveTo(P[0],P[1]);g.lineTo(Q_[0],Q_[1]);g.lineTo(R_[0],R_[1]);g.lineTo(S_[0],S_[1]);g.closePath()}g.fillStyle=col;g.fill()};
  if(inn){quad(d+12,h+3,d+12,h+24.6,'rgba(18,10,16,.85)',1.13);side(d+12,d+15,h+8,h+24,sh(C[3]));quad(d+12,h+9,d+12,h+24,sh(C[0]));quad(d+12,h+9,d+12,h+12,sh(C[1]));quad(d+12,h+24,d+15,h+24,C[2]);side(d+4,d+12,h+8,h+10.5,sh(C[3]));quad(d+4,h+10.5,d+12,h+10.5,C[2]);quad(d+6.4,h+10.5,d+12,h+10.5,C[0]);quad(d+4,h+7.6,d+4,h+10.5,sh(C[1]))}
  else{quad(d+4,h+10.5,d+12,h+10.5,C[0]);side(d+4,d+12,h+8,h+10.5,sh(C[3]));side(d+12,d+15,h+8,h+24,sh(C[1]));quad(d+15,h+5,d+15,h+24.6,'rgba(18,10,16,.85)',1.13);quad(d+15,h+6,d+15,h+24,sh(C[1]));quad(d+15,h+9,d+15,h+11,sh(C[3]));quad(d+12,h+24,d+15,h+24,C[2])}}
 // a seat torn out: its two bolts and a stump
 if(Q[2].length){g.fillStyle='#22242a';for(const a of Q[2])for(const e of[-3,3]){const p=S.P(a+(S.arc?e/(S.arc+d):e),d+11),q=pr(p[0],p[1],h+1);g.fillRect(q[0]-1.2,q[1]-1.2,2.4,2.4)}}}
// ---- an entry portal: a landing sunk into the slope, its floor going dark toward the door under the rows above it, walls and a rail round it ----
const SMDR=84;   // how high a portal's door stands
// one row's share of the cut: its strip of floor, the two walls along it, the kerb and rail on them; at the first row the parapet in front
function smCutPaint(g,it,c,pr,B,inn){const{S,k}=it,G=S.gap,d0=smD(k),d1=smD(k+1),h=smH(k),f=G.h,n=G.k1-G.k0+1,j=k-G.k0,sh=u=>{const v=Math.round(66-u*56);return'rgb('+v+','+(v+2)+','+(v+7)+')'};
 for(let i=0;i<2;i++)smBand(g,S,G.a0,G.a1,d0+(d1-d0)*i/2,f,d0+(d1-d0)*(i+1)/2,f,pr,sh((j+i/2)/n));
 const wall=(a,sg)=>{const m=S.P(a,d0),e=S.P(a+1,d0),ux=e[0]-m[0],uy=e[1]-m[1],see=((c.x-m[0])*ux+(c.y-m[1])*uy)*sg>0,p=S.P(a,d1),L=pvLit(ux*sg,uy*sg),at=(q,z)=>pr(q[0],q[1],z),poly=(P,col)=>{g.fillStyle=col;g.beginPath();P.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill()};
  if(see){poly([at(m,f),at(p,f),at(p,h+9),at(m,h+9)],pvSh('#6d717a',L*(.98-j/n*.42)));poly([at(m,f),at(p,f),at(p,f+5),at(m,f+5)],'rgba(10,8,14,.35)')}return see};
 const far=wall(G.a0,1),fr2=wall(G.a1,-1);
 // the kerbs, their rails
 for(const[a,b]of[[G.a0-5,G.a0],[G.a1,G.a1+5]]){if(inn)smBand(g,S,a,b,d0,j?h-3:smH(k-1),d0,h+9,pr,pvSh('#666a73',S.lit));smBand(g,S,a,b,d0,h+9,d1,h+9,pr,'#8b909a');const m=(a+b)/2,p=S.P(m,d0+2),q=S.P(m,d1+2),A=pr(p[0],p[1],h+9),T_=pr(p[0],p[1],h+32),E=pr(q[0],q[1],h+32+SMB.r);g.strokeStyle='rgba(18,16,24,.8)';g.lineWidth=2.6;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(T_[0],T_[1]);g.lineTo(E[0],E[1]);g.stroke();g.strokeStyle=SMC.rl;g.lineWidth=1.3;g.stroke()}
 if(k==G.k0){const a=G.a0-5,b=G.a1+5,t=smH(k)+9,lo=smH(k-1);if(inn){smBand(g,S,a,b,d0,lo,d0,t,pr,pvSh('#6d717a',S.lit));smBand(g,S,a,b,d0,lo,d0,lo+3,pr,'rgba(10,8,14,.3)')}else smBand(g,S,G.a0,G.a1,d0+4,f,d0+4,t,pr,pvSh('#6d717a',S.bak));smBand(g,S,a,b,d0,t,d0+4,t,pr,'#8b909a');
  // the rail across the front
  const L=[],N=4;for(let i=0;i<=N;i++){const p=S.P(a+2+(b-a-4)*i/N,d0+2);L.push([pr(p[0],p[1],t),pr(p[0],p[1],t+23)])}for(const[w,cl_]of[[2.6,'rgba(18,16,24,.8)'],[1.3,SMC.rl]]){g.strokeStyle=cl_;g.lineWidth=w;g.beginPath();L.forEach(([p,q])=>{g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1])});g.moveTo(L[0][1][0],L[0][1][1]);g.lineTo(L[N][1][0],L[N][1][1]);g.stroke()}}}
// the wall at the back of a portal: the way in, its frame, the section's number beside it
function smDoorPaint(g,S,G,c,pr,B,d){const f=G.h,t=f+SMDR,a=G.a0,b=G.a1,m=(a+b)/2,w=(b-a)/2,L=S.lit;smBand(g,S,a-5,b+5,d,f,d,t+9,pr,pvSh('#5a5e67',L));
 smBand(g,S,a+6,b-6,d,f,d,t-10,pr,'#16161c');smBand(g,S,a+9,b-9,d,f,d,t-13,pr,'#07070b');smBand(g,S,a+9,b-9,d,f,d,f+16,pr,'rgba(70,74,90,.28)');smBand(g,S,a+9,b-9,d,f,d,f+7,pr,'rgba(90,94,112,.3)');smBand(g,S,a,b,d,t-8,d,t-5,pr,pvSh(SMC.ye,L*.8));smBand(g,S,a-5,b+5,d,t+9,d+5,t+9,pr,'#8b909a')}
// the lit sign over it, seen from both sides
function smExitPaint(g,S,G,c,pr,B,d,inn){const h=G.h+SMDR+9,m=(G.a0+G.a1)/2,tx=smTx('exit|'+G.v.sec,60,34,(q,w,h_)=>{spR(q,'#16111c',0,0,w,h_);spR(q,'#0f7a34',2,2,w-4,18);spR(q,'#2fd060',3,3,w-6,16);spPix(q,'EXIT',w/2+1,5,'#f2fff4',2.4,'c');spR(q,'#22252c',2,21,w-4,h_-23);spPix(q,String(G.v.sec),w/2+1,22.6,'#e8e8e0',2,'c')}),fl=S.s=='n'||S.s=='e';
 for(const e of[-9,9]){const p=S.P(m+e,d+2),A=pr(p[0],p[1],h),T_=pr(p[0],p[1],h+5);g.strokeStyle='#3a3d46';g.lineWidth=2;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(T_[0],T_[1]);g.stroke()}
 smBand(g,S,m-15,m+15,d,h+22,d+4,h+22,pr,'#3a3d46');smFace(g,tx,(u,v)=>{const p=S.P(m+(inn==!!fl?-15+u*30:15-u*30),inn?d:d+4);return pr(p[0],p[1],h+4+v*18)},2)}
// ---- litter, blankets, blood and the dead in the stands: each cut row by row, lying on the seats ----
function smLitter(g,t,pr,h){const z=h+t.z,A=pr(t.x,t.y,z),s=1/(1-z/PVZ);g.drawImage(t.cv,t.sx,t.sy,t.w,t.h,A[0],A[1],t.w*s,t.h*s)}
function smLitterMake(B,d){const{L,ST}=B,by=(s,a)=>ST.find(q=>q.s==s&&a>=q.a0&&a<q.a1),T=Object.values(L.TB);
 for(const o of d.obj){if(!o.dc||o.x>L.x0&&o.x<L.x1&&o.y>L.y0&&o.y<L.y1)continue;if(T.some(t=>o.x>t[0]-6&&o.x<t[0]+t[2]+6&&o.y>t[1]-6&&o.y<t[1]+t[3]+6))continue;const D=cmDec(o.dc);if(!D)continue;const sc=cl(+o.sc||1,.25,4),R=Math.ceil(Math.hypot(D.w||60,D.h||60)*sc/2)+4,cv=pvvMk(R*2,R*2,q=>{q.translate(R-o.x,R-o.y);cmDecDraw(q,o)});
  const cx=o.x<L.x0+L.r?L.x0+L.r:o.x>L.x1-L.r?L.x1-L.r:null,cy=o.y<L.y0+L.r?L.y0+L.r:o.y>L.y1-L.r?L.y1-L.r:null,put=(S,k,x,y,sx,sy,w,h)=>{const r=S&&S.rows[k];if(r&&w>0&&h>0)r.lit.push({cv,x,y,sx,sy,w,h,z:S.s=='s'||S.s=='se'||S.s=='sw'?25:12})};
  if(cx!=null&&cy!=null&&(o.x<L.x0+L.r||o.x>L.x1-L.r)&&(o.y<L.y0+L.r||o.y>L.y1-L.r)){const s=(cy<L.cy?'n':'s')+(cx<L.cx?'w':'e'),q0=s=='ne'?-Math.PI/2:s=='se'?0:s=='sw'?Math.PI/2:Math.PI;let a=Math.atan2(o.y-cy,o.x-cx);while(a<q0-.01)a+=Math.PI*2;const S=ST.find(q=>q.s==s&&a>=q.a0-.01&&a<=q.a1+.01),k=Math.floor((Math.hypot(o.x-cx,o.y-cy)-L.r-SMB.t0)/SMB.t);put(S,k,o.x-R,o.y-R,0,0,R*2,R*2);continue}
  const s=o.y<L.y0?'n':o.y>L.y1?'s':o.x<L.x0?'w':'e',n_=s=='n'||s=='s',S=by(s,n_?o.x:o.y);if(!S)continue;const e=s=='n'?L.y0-o.y:s=='s'?o.y-L.y1:s=='w'?L.x0-o.x:o.x-L.x1;
  for(let k=Math.max(0,Math.floor((e-R-SMB.t0)/SMB.t));k<=Math.floor((e+R-SMB.t0)/SMB.t);k++){const a=Math.max(e-R,SMB.t0+k*SMB.t),b=Math.min(e+R,SMB.t0+(k+1)*SMB.t);if(b-a<1)continue;   // (this row's share: from a to b out from the field)
   if(s=='n')put(S,k,o.x-R,L.y0-b,0,R+(e-b),R*2,b-a);else if(s=='s')put(S,k,o.x-R,L.y1+a,0,R-(e-a),R*2,b-a);else if(s=='w')put(S,k,L.x0-b,o.y-R,R+(e-b),0,b-a,R*2);else put(S,k,L.x1+a,o.y-R,R-(e-a),0,b-a,R*2)}}}

// ---- the tunnels: concrete walls down both sides, a header with its sign where the stands close over it; inside it the cover goes see-through ----
const SMTN={w:{t:'EMERGENCY VEHICLES',c:'#c8322a'},e:{t:'HOME TEAM',c:'#1f3a6a'},s:{t:'SERVICE',c:'#c89a1e'},n:{t:'TUNNEL',c:'#3a3d46'}},SMTC=92;   // SMTC: the ceiling
const smTop=k=>smH(k)+10;
// the two walls (which: the side at a0 or at a1), as far as the camera sees their faces; kerb: only the tops
function smTunWall(g,T,c,pr,kerb){const S=T.S,km=S.km;for(const[a,sg]of[[T.a0,1],[T.a1,-1]]){const m=S.P(a,0),e=S.P(a+1,0),ux=e[0]-m[0],uy=e[1]-m[1],see=((c.x-m[0])*ux+(c.y-m[1])*uy)*sg>0,L=pvLit(ux*sg,uy*sg);
  const at=(d,z,o=0)=>{const p=S.P(a-sg*o,d);return pr(p[0],p[1],z)},poly=(P,col)=>{g.fillStyle=col;g.beginPath();P.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill()};
  const seg=[[0,SMB.w,SMB.hw]];for(let k=0;k<=km;k++)seg.push([k?smD(k):SMB.w,smD(k+1),smTop(k)]);
  if(!kerb&&see){for(const[d0,d1,t]of seg){const z=d0>=T.d-1?SMTC:t,u=d0/smD(km),dk=d0>=T.d-1?.5-u*.3:1-u*.55;poly([at(d0,0),at(d1,0),at(d1,z),at(d0,z)],pvSh('#767a83',L*dk));poly([at(d0,0),at(d1,0),at(d1,7),at(d0,7)],pvSh('#3a3c44',L*dk));poly([at(d0,30),at(d1,30),at(d1,37),at(d0,37)],pvSh(SMTN[T.s].c,L*dk*1.05))}
   // piers and the joints between the panels
   for(let d=30;d<smD(km);d+=46){const z=d>=T.d?SMTC:(seg.find(q=>d>=q[0]&&d<q[1])||[0,0,60])[2],dk=d>=T.d?.42-d/smD(km)*.25:.92-d/smD(km)*.5;poly([at(d,0),at(d+5,0),at(d+5,z),at(d,z)],pvSh('#8b8f98',L*dk));poly([at(d+5,0),at(d+6.4,0),at(d+6.4,z),at(d+5,z)],'rgba(12,10,16,.4)')}}
  if(kerb)for(const[d0,d1,t]of seg){if(d0>=T.d-1)break;poly([at(d0,t),at(d1,t),at(d1,t,8),at(d0,t,8)],'#8b909a')}
  if(kerb)for(let i=0;i+1<seg.length&&seg[i+1][0]<T.d-1;i++){const[,d1,t]=seg[i],t2=seg[i+1][2];if(smInn(S,c,d1))poly([at(d1,t),at(d1,t,8),at(d1,t2,8),at(d1,t2)],pvSh('#666a73',S.lit))}
  // the ends at the field: a striped post on each side of the way in
  if(kerb==(T.s=='s'?1:0)||T.s!='s'&&kerb){const p=S.P(a-sg*6,6),K=T['K'+(sg>0?0:1)]||(T['K'+(sg>0?0:1)]=(()=>{const K=pvpKit({x:p[0],y:p[1],a:0},0),tx=smTx('post',14,62,(q,w,h)=>{spR(q,'#d8b430',0,0,w,h);for(let y=-w;y<h;y+=12){q.fillStyle='#1a1a20';q.beginPath();q.moveTo(0,y);q.lineTo(w,y+w);q.lineTo(w,y+w+6);q.lineTo(0,y+6);q.fill()}spR(q,'#3a3d46',0,h-5,w,5)});whBox(K,-7,7,-7,7,0,62,'#e0c040','#b8941e',{pt:tx,nt:tx,s0:tx,s1:tx});K.layer().box(-8,8,-8,8,62,65,'#4a4e58','#2a2c33');return K.done(65)})());K.draw(g,c,PVZ,pr)}}}
// the header over the way in and the slab behind it
function smTunHead(g,T,c,pr){const S=T.S,h0=SMTC,h1=smTop(T.k)+4,d=T.d,a=T.a0-8,b=T.a1+8,inn=smInn(S,c,d);if(inn){smBand(g,S,a,b,d,h0,d,h1,pr,pvSh('#767a83',S.lit));smBand(g,S,a,b,d,h0,d,h0+4,pr,pvSh('#d8b430',S.lit));
  const N=SMTN[T.s],w=Math.min(T.a1-T.a0-16,170),m=(T.a0+T.a1)/2,fl=S.s=='n'||S.s=='e',tx=smTx('hd|'+T.s,w*2,44,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,N.c,3,3,W_-6,H_-6);spR(q,'rgba(255,255,255,.8)',7,7,W_-14,2);spR(q,'rgba(255,255,255,.8)',7,H_-9,W_-14,2);kpText(q,N.t,W_/2,H_/2+1,W_-28,27,'#f6f5ee',0,'rgba(0,0,0,.4)')});
  smFace(g,tx,(u,v)=>{const p=S.P(fl?m-w/2+u*w:m+w/2-u*w,d);return pr(p[0],p[1],h0+6+v*20)},3)}
 smBand(g,S,a,b,d,h1,d+8,h1,pr,'#8b909a')}
// ---- the press box: a band of dark windows where the rows stop in the middle of the north side, a few of them broken, its roof behind ----
const SMPB={h1:130,h2:176,h3:190,d2:150};
function smPressMake(B){const Q=B.ST.filter(q=>q.pb);if(!Q.length)return[];const a0=Math.min(...Q.map(q=>q.a0)),a1=Math.max(...Q.map(q=>q.a1)),n=6,L=[];for(let i=0;i<n;i++)L.push({S:Q[0],a0:a0+(a1-a0)*i/n,a1:a0+(a1-a0)*(i+1)/n,G:Q.map(q=>q.gap).filter(Boolean),e:i==0?-1:i==n-1?1:0});return L}
function smPressPaint(g,it,c,pr,B){const{S,a0:a,a1:b}=it,d=smD(SMB.pk+1),h=smH(SMB.pk+1),{h1,h2,h3,d2}=SMPB,L=S.lit,o=B.o;
 // the roof behind the front: a flat deck with seams, pipes, a rail along the edge
 smBand(g,S,a,b,d,h3,d+d2,h3,pr,'#3b3e47');g.strokeStyle='rgba(16,14,22,.5)';g.lineWidth=1;g.beginPath();for(let x=Math.ceil(a/66)*66;x<b;x+=66){const p=pr(...S.P(x,d),h3),q=pr(...S.P(x,d+d2),h3);g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1])}g.stroke();
 smBand(g,S,a,b,d,h-14,d,h1,pr,pvSh('#6d717a',L));smBand(g,S,a,b,d,h2,d,h3,pr,pvSh('#8d929c',L));smBand(g,S,a,b,d,h2,d,h2+3,pr,'rgba(14,12,20,.45)');smBand(g,S,a,b,d,h3-3,d,h3,pr,pvSh('#a8adb7',L));smBand(g,S,a,b,d,h1,d,h2,pr,'#191a20');
 for(let x=Math.ceil((a-4)/44)*44;x<b;x+=44){const i=Math.round(x/44),u=Math.max(a,x+2),v=Math.min(b,x+42);if(v-u<3)continue;const br=cmR(o,i,33)<.18;smBand(g,S,u,v,d,h1+3,d,h2-3,pr,br?'#08080b':'#22313f');
  if(br){g.fillStyle='#5a6a78';g.beginPath();[[3,2],[14,18],[8,34],[1,40]].forEach(([e,z],j)=>{const p=pr(...S.P(Math.min(v,x+2+e),d),h2-3-z);j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.fill()}
  else{g.fillStyle='rgba(160,200,230,.2)';g.beginPath();[[6,2],[16,2],[8,38],[3,38]].forEach(([e,z],j)=>{const p=pr(...S.P(Math.min(v,Math.max(u,x+e)),d),h2-3-z);j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.fill();if(cmR(o,i,35)<.1)smBand(g,S,u,v,d,h1+3,d,h1+20,pr,'rgba(230,226,214,.16)')}}
 for(const G of it.G)if(G.a1+5>a&&G.a0-5<b)smDoorPaint(g,S,G,c,pr,B,d);
 for(const x of[1548,2548])if(x>a&&x<b){const tx=smTx('press',120,24,(q,w,h_)=>{q.clearRect(0,0,w,h_);kpText(q,'PRESS',w/2,h_/2+1,w,22,'#24262d')});smFace(g,tx,(u,v)=>pr(...S.P(x-30+u*60,d),h2+3+v*11),1)}
 // its two ends
 if(it.e&&(it.e<0?c.x<a:c.x>b)){const x=it.e<0?a:b,at=(e,z)=>pr(...S.P(x,e),z);g.fillStyle=pvSh('#6d717a',pvLit(it.e,0));g.beginPath();[at(d,h-10),at(d+d2,h+30),at(d+d2,h3),at(d,h3)].forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.fill()}
 // the rail on the roof's edge
 const R_=[];for(let x=Math.ceil(a/33)*33;x<=b;x+=33)R_.push(x);for(const[w,cl_]of[[2.4,'rgba(14,12,20,.8)'],[1.2,SMC.rl]]){g.strokeStyle=cl_;g.lineWidth=w;g.beginPath();for(const x of R_){const p=pr(...S.P(x,d+3),h3),q=pr(...S.P(x,d+3),h3+22);g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1])}const p=pr(...S.P(a,d+3),h3+22),q=pr(...S.P(b,d+3),h3+22);g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()}}
// ---- the handrail down the middle of each aisle ----
function smRails(g,S,c,pr,al,ka=0,kb=99){for(const a of S.ai){const k1=Math.min(S.km,kb),P=(k,z)=>{const p=S.P(a,smD(k)+10);return pr(p[0],p[1],smH(k)+z)},L=[];for(let k=ka;k<=k1;k++)L.push(k);if(L.length<2)continue;g.globalAlpha=al;for(const[w,cl_]of[[2.8,'rgba(16,14,22,.75)'],[1.4,SMC.rl]]){g.strokeStyle=cl_;g.lineWidth=w;g.beginPath();for(const k of L)if(k%2==0){const p=P(k,4),q=P(k,36);g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1])}L.forEach((k,i)=>{const p=P(k,36);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.stroke()}g.globalAlpha=1}}

// ---------- drawing them ----------
const smVis=(b,m=4)=>b[2]>cam.x-m&&b[0]<cam.x+W+m&&b[3]>cam.y-m&&b[1]<cam.y+pvViewH()+m;
function smSeen(S,pr){const e=S.arc?.06:14,q=smD(S.km+1);return smVis(smBB(S,S.a0-e,S.a1+e,0,q,0,0,pr))||smVis(smBB(S,S.a0-e,S.a1+e,0,q,smH(S.km)+30,smH(S.km)+30,pr))||smVis(smBB(S,S.a0-e,S.a1+e,0,q,0,smH(S.km),pr))}
function smRowPut(g,V,it,c,pr,al){const S=it.S,k=it.k,e=S.arc?13/(S.arc+smD(k)):13,G=S.gap,g_=G&&k>=G.k0-1&&k<=G.k1+1,z0=g_?Math.min(it.z0,G.h):it.z0,z1=g_?smH(k)+(k==G.k1+1?34:46):it.z1,B_=smBB(S,S.a0-e,S.a1+e,smD(k)-1,smD(k+1)+1,z0,z1,pr);if(!smVis(B_))return;
 const pt=q=>{smRowPaint(q,it,c,pr,V.SM);if(G&&k==G.k1+1&&!S.pb)smExitPaint(q,S,G,c,pr,V.SM,smD(k),smInn(S,c,smD(k)))};if(V.z){pt(g);return}smPic(it,g,c,B_,z0,z1,pt,al)}
function smWallPut(g,V,it,c,pr){const B_=smBB(it.S,it.a0,it.a1,-1,SMB.w+1,0,SMB.hw+1,pr);if(!smVis(B_))return;const pt=q=>smWallPaint(q,it,c,pr,V.SM);V.z?pt(g):smPic(it,g,c,B_,0,SMB.hw,pt)}
// who is in a tunnel, and how solid its cover and the rows before it (seen from the camera) are
function smTunFade(V){const vw=mode=='menu'||mode=='lobby'||!P?[]:PL.filter(p=>!p.dead),now=typeof performance!='undefined'?performance.now():0,dt=V._smt==null?1e3:Math.min(.1,Math.max(0,(now-V._smt)/1000));V._smt=now;const k=1-Math.exp(-dt/.12);
 for(const T of V.SM.T){const[x,y,w,h]=T.t,ho=T.s=='w'||T.s=='e',ins=(p,m)=>p.x>x-m&&p.x<x+w+m&&p.y>y-m&&p.y<y+h+m;let dm=1e9,lo=0;const cx0=T.s=='e'?x+T.d:x,cx1=T.s=='w'?x+w-T.d:x+w,cy0=T.s=='s'?y+T.d:y,cy1=T.s=='n'?y+h-T.d:y+h;   // (the covered part)
  for(const p of vw){const dx=Math.max(cx0-p.x,0,p.x-cx1),dy=Math.max(cy0-p.y,0,p.y-cy1);dm=Math.min(dm,Math.hypot(dx,dy));if(ho&&ins(p,2)&&p.y>y+h*.3)lo=1}
  T.on=vw.some(p=>ins(p,30))||(typeof zs!='undefined'&&zs.some(z=>z.hp>0&&ins(z,30)));const ta=T.s=='s'?cl((dm-46)/70,.1,1):cl((dm-12)/60,.1,1),tf=lo?.34:1;T.al+=(ta-T.al)*k;T.fs+=(tf-T.fs)*k;if(Math.abs(T.al-ta)<.01)T.al=ta;if(Math.abs(T.fs-tf)<.01)T.fs=tf}}
// the rows between a tunnel at an end and the camera: the rest of its own stretch and the next one south of it
const smNear=(B,T)=>T.s=='w'||T.s=='e'?B.ST.filter(q=>q.s==T.s&&q.a0>=T.S.a1-1&&q.a0<T.S.a1+1):[];
function smStandsBack(V){const B=V.SM,g=X,c=smEye(V),pr=dpPr(c,V.z||PVZ),on=B.ST.filter(S=>S.s[0]!='s'&&smSeen(S,pr));smTunFade(V);const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 try{const hold=new Set();for(const T of B.T)if(T.fs<1)for(const S of smNear(B,T))hold.add(S);
  for(let k=SMB.kc;k>=0;k--){if(k==SMB.pk)for(const it of B.press){const B_=smBB(it.S,it.a0,it.a1,smD(SMB.pk+1),smD(SMB.pk+1)+SMPB.d2,it.G.length?36:100,SMPB.h3+24,pr);if(smVis(B_)){const pt=q=>smPressPaint(q,it,c,pr,B);V.z?pt(g):smPic(it,g,c,B_,100,SMPB.h3+24,pt)}}
   if(k==4)for(const S of on)if(!hold.has(S)&&!S.arc)smRails(g,S,c,pr,1,4);
   for(const E of B.ex)if(!E.front&&E.k==k)E.draw(g,c,V.z||PVZ,pr);
   for(const S of on){const it=S.rows[k];if(!it||S.tun&&k>=S.tun.k&&S.s!='s')continue;if(hold.has(S))continue;smRowPut(g,V,it,c,pr,1)}}
  for(const S of on)for(const it of S.wall)smWallPut(g,V,it,c,pr);
  for(const S of on)if(!hold.has(S))S.arc?smRails(g,S,c,pr,1):smRails(g,S,c,pr,1,0,4);
  if(B.sign)for(const S of on)if(S.pb&&S.gap){const d=smD(SMB.pk+1);smExitPaint(g,S,S.gap,c,pr,B,d,smInn(S,c,d))}
  for(const T of B.T){if(!smSeen(T.S,pr))continue;smTunWall(g,T,c,pr,0);if(T.s!='s')smTunWall(g,T,c,pr,1)}
 }finally{g.imageSmoothingEnabled=sm;g.globalAlpha=1}}
function smStandsFront(V){const B=V.SM,g=X,c=smEye(V),pr=dpPr(c,V.z||PVZ),on=B.ST.filter(S=>S.s[0]=='s'&&smSeen(S,pr)),sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 try{for(const T of B.T){if(T.s=='s'||!smSeen(T.S,pr))continue;const S=T.S;
   // someone is in there: what stands between them and the camera again over them; then the cover
   if(T.on||T.fs<1)for(const q of smNear(B,T)){for(let k=q.km;k>=0;k--)smRowPut(g,V,q.rows[k],c,pr,T.fs);for(const it of q.wall)if(T.fs>=1)smWallPut(g,V,it,c,pr);smRails(g,q,c,pr,T.fs)}
   for(let k=S.km;k>=T.k;k--)smRowPut(g,V,S.rows[k],c,pr,T.al);g.globalAlpha=T.al;smTunHead(g,T,c,pr);g.globalAlpha=1}
  const inn=on.filter(S=>smInn(S,c,60)),out=on.filter(S=>!smInn(S,c,60));
  for(let k=SMB.kc;k>=0;k--)for(const S of inn)if(S.rows[k])smRowPut(g,V,S.rows[k],c,pr,1);for(const S of inn)for(const it of S.wall)smWallPut(g,V,it,c,pr);
  for(const S of out)for(const it of S.wall)smWallPut(g,V,it,c,pr);for(const T of B.T)if(T.s=='s'&&smSeen(T.S,pr))smTunWall(g,T,c,pr,1);
  for(let k=0;k<=SMB.kc;k++){for(const S of out){const it=S.rows[k];if(!it)continue;const T=S.tun;if(T&&k==T.k){g.globalAlpha=T.al;smTunHead(g,T,c,pr);g.globalAlpha=1}smRowPut(g,V,it,c,pr,T&&k>=T.k?T.al:1)}for(const E of B.ex)if(E.front&&E.k==k)E.draw(g,c,V.z||PVZ,pr)}
  for(const S of on)smRails(g,S,c,pr,1)}finally{g.imageSmoothingEnabled=sm;g.globalAlpha=1}}
// ---- the tunnels' floors, painted into the ground (the flat piece's beams were drawn on it): concrete going dark, painted lines, wheel marks, words at the way in; dark under the stands beside them ----
function smFloor(g,o){const L=stBowl(o);for(const s in L.TB){if(s=='w'||s=='e'){const[x,y,w,h]=L.TB[s];for(let k=0,d=0;d<w;k++,d+=SMB.t)spR(g,k%2?'#3a3d45':'#33363d',s=='w'?x+w-d-SMB.t:x+d,y+h,SMB.t+.5,300)}
 const[x,y,w,h]=L.TB[s],n_=s=='n'||s=='s',len=n_?h:w,wd=n_?w:h;g.save();g.beginPath();g.rect(x-(n_?56:0),y-(n_?0:56),w+(n_?112:0),h+(n_?0:112));g.clip();g.fillStyle='#24262c';g.fillRect(x-(n_?56:0),y-(n_?0:56),w+(n_?112:0),h+(n_?0:112));
  // (its own frame: u out from the field, v across)
  if(s=='w'){g.translate(x+w,y);g.scale(-1,1)}else if(s=='e')g.translate(x,y);else if(s=='s'){g.translate(x,y);g.transform(0,1,1,0,0,0)}else{g.translate(x,y+h);g.transform(0,-1,1,0,0,0)}
  const N=24;for(let i=0;i<N;i++){const k=i/N,c=Math.round(k<.25?92-k*96:68-(k-.25)*70);spR(g,'rgb('+Math.max(12,c)+','+Math.max(12,c+1)+','+Math.max(17,c+6)+')',len*i/N,0,len/N+1,wd)}
  for(let i=0;i<150;i++)spR(g,i%2?'rgba(255,255,255,.035)':'rgba(0,0,0,.09)',smU(i,wd,31)*len,smU(i,wd,32)*wd,3+smU(i,wd,33)*16,1.5+smU(i,wd,34)*3);
  for(let u=64;u<len;u+=64)spR(g,'rgba(0,0,0,.3)',u,0,1.5,wd);
  for(const v of[12,wd-15])for(let u=6;u<len;u+=34)spR(g,'rgba(216,180,48,'+Math.max(.12,.8-u/len*.9).toFixed(2)+')',u,v,22,3);
  for(const v of[wd*.3,wd*.36,wd*.62,wd*.68])spR(g,'rgba(14,12,18,.28)',0,v,len,4);
  spR(g,'#16171b',0,wd/2-5,len,10);for(let u=2;u<len;u+=7)spR(g,'#3c3f47',u,wd/2-4,3,8);   // the drain
  g.restore();if(s=='w'||s=='s'){const t=s=='w'?'AMBULANCES':'SERVICE';g.save();if(s=='w'){g.translate(x+w-58,y+h/2);g.rotate(-Math.PI/2)}else g.translate(x+w/2,y+44);g.globalAlpha=.55;kpText(g,t,0,s=='w'?0:0,wd-46,22,'#e8e4d4');g.restore()}}}
{const f0=CMAI.bowl.f;CMAI.bowl.f=(g,o)=>{f0(g,o);if(smOn()&&PVPQ&&smCan())smFloor(g,o)}}

// ---- the video board (vboard) on its two steel legs in the rows before the press box: the emergency alert runs on it as before ----
const SMVB={w:220,h0:108,h1:236,d:-88};
let SMVT=null,SMVF=-1;
function smBoardPic(o,t){if(!SMVT)SMVT=pvvMk(416,140,()=>{});const n=Math.floor(t*14);if(n===SMVF)return SMVT;SMVF=n;const q=SMVT.getContext('2d'),w=416,h=140,ph=cmR(o,0,47)*20,u=(t+ph)%13;if(u>12.6&&u<12.8){spR(q,'#05070c',0,0,w,h);return SMVT}
 q.save();spR(q,'#0a1838',0,0,w,h);for(let j=0;j<h;j+=4)spR(q,'#11275a',0,j,w,2);spR(q,(t*1.5)%1<.65?'#d8322a':'#8a1a14',0,0,w,31);kpText(q,'⚠  EMERGENCY ALERT  ⚠',w/2,17,w-20,22,'#ffffff');
 const L=String(o.tx||OB.vboard.dt).toUpperCase().split('|').filter(Boolean),pg=Math.floor((t+ph)/4)%Math.max(1,Math.ceil(L.length/2));kpText(q,L[pg*2]||'',w/2,58,w-24,32,'#f6f6f2');kpText(q,L[pg*2+1]||'',w/2,92,w-24,28,'#ffd84a');
 spR(q,'#16111c',0,h-24,w,24);q.font='bold 16px Arial, Helvetica, sans-serif';q.textBaseline='middle';q.fillStyle='#ff9a3a';const tk='STAY AWAY FROM THE TUNNELS  •  DO NOT APPROACH THE INFECTED  •  EVACUATION CANCELLED  •  SHELTER IN PLACE  •  ',tw=q.measureText(tk).width||600,sx=w-((t*60+ph*40)%tw);q.fillText(tk,sx,h-12);q.fillText(tk,sx+tw,h-12);q.textBaseline='alphabetic';
 if(u>9.4&&u<10)for(let i=0;i<50;i++)spR(q,Math.random()<.5?'rgba(255,255,255,.5)':'rgba(0,0,0,.6)',Math.random()*w,Math.random()*h,8+Math.random()*60,2);
 q.restore();return SMVT}
function smBoard(v){const{w,h0,h1}=SMVB,K=pvpKit(v,0),G='#5a5e68',Gd='#3a3d46',b=smH(4),{W3}=K.Fr,o=v.o||{};
 for(const s of[-128,128]){for(const e of[-9,9])K.rod([s+e,-3,b],[s+e,-3,h0+6],3.4,G);for(const[p,q]of[[-9,9],[9,-9]])K.rod([s+p,-3,b],[s+q,-3,h0],1.8,Gd);K.box(s-15,s+15,-9,5,b-2,b+4,'#7a7e86',Gd)}
 // braces back to the slope behind
 for(const s of[-128,128])K.rod([s,-6,h0+70],[s,-60,b+34],2.6,Gd);K.layer();
 const bk=smTx('vb|b',220,64,(q,W_,H_)=>{spR(q,'#26282e',0,0,W_,H_);for(let x=0;x<W_;x+=22)spR(q,'#383b44',x,0,2,H_);spR(q,'#4a4e58',0,30,W_,3)});
 whBox(K,-w,w,-6,6,h0,h1,'#464a54','#26282e',{nt:bk});K.layer();
 K.box(-w-2,w+2,-7,7.4,h1,h1+3,'#6a6e78','#3a3d46');const M0=K,PT=[W3(-w+10,6.4,h0+9),W3(w-10,6.4,h0+9),W3(w-10,6.4,h1-7),W3(-w+10,6.4,h1-7)],tg=smTx('vb|t',300,30,(q,W_,H_)=>{q.clearRect(0,0,W_,H_);kpText(q,'ZOMBVILLE  STADIUM',W_/2,H_/2+1,W_-10,26,'#c8ccd4')});
 M0.F.push({P:[W3(-w+8,6.2,h0+7),W3(w-8,6.2,h0+7),W3(w-8,6.2,h1-5),W3(-w+8,6.2,h1-5)],n:K.Fr.V3(0,1,0),col:'#0a0a0e'});
 K.hook((g,pr,c,Z)=>{const t=typeof performance!='undefined'?performance.now()/1000:0,at=(u,z)=>{const p=PT[0],q=PT[1];return pr(p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,p[2]+(PT[2][2]-p[2])*z)};smFace(g,smBoardPic(o,t),at,7)});
 const M=K.done(h1+3);M.scr=PT;return M}
// ---- the light banks (ltbank burns on its own emergency power, ltbankx is dark): fifteen lamps in a steel frame on a lattice mast that stands among the seats ----
const SMBK={m:4,h0:148,h1:230,w:84};   // the row it stands in; from where to where the lamps are; half its width
function smBank(on){return v=>{const K=pvpKit(v,0),o=v.o||{},{h0,h1,w}=SMBK,b=smH(SMBK.m),G='#8a8f98',Gd='#5a5e68',HD='#23252b',LC=on?cmCol(o.c,'#fff2c8'):'#3a3d46',{W3,V3}=K.Fr,r=h=>9-(h-b)/(h0-b)*3.4,C=[[-1,-1],[1,-1],[1,1],[-1,1]],N=5,P=[];
 K.box(-15,15,-12,12,b-8,b+7,'#8b909a','#5d616a').layer();for(const[x,y]of C)K.rod([x*9,y*8,b+7],[x*5.6,y*5,h0+4],2.8,G);
 for(let i=0;i<N;i++){const a=b+7+(h0-b-7)*i/N,e=b+7+(h0-b-7)*(i+1)/N,p=r(a),q=r(e);for(let k=0;k<4;k++){const A=C[k],B=C[(k+1)%4];K.rod([A[0]*p,A[1]*p*.9,a],[B[0]*q,B[1]*q*.9,e],1.3,Gd).rod([A[0]*q,A[1]*q*.9,e],[B[0]*q,B[1]*q*.9,e],1.6,G)}}
 K.layer();for(const s of[-w+8,0,w-8])K.box(s-2,s+2,-7,-3,h0-6,h1+2,G,Gd);for(const h of[h0-3,h0+27,h0+55,h1-1])K.box(-w,w,-5.5,-2.6,h,h+3,G,Gd);K.box(-w-1,w+1,-16,-5,h0-8,h0-5,'#6a6e78',Gd);K.rod([-w,-15,h0+8],[w,-15,h0+8],1.4,'#d8b430');for(const s of[-w,-w/2,0,w/2,w])K.rod([s,-15,h0-5],[s,-15,h0+8],1.4,'#d8b430');K.layer();
 // the lamps, tilted down over the field: a deep case, its lens on the slanting front
 for(let j=2;j>=0;j--)for(let i=0;i<5;i++){const s=-w+17.6+i*(w*2-35)/4,h=h0+3+j*27,a=s-13,e=s+13,q=(t,z,x)=>W3(x,t,h+z),n=V3(0,.92,-.38);K.F.push({P:[q(-2.6,21,a),q(-2.6,21,e),q(9,23,e),q(9,23,a)],n:V3(0,-.12,.99),col:'#4a4e58'},{P:[q(-2.6,0,a),q(-2.6,21,a),q(9,23,a),q(2,2,a)],n:V3(-1,0,0),col:HD},{P:[q(-2.6,0,e),q(2,2,e),q(9,23,e),q(-2.6,21,e)],n:V3(1,0,0),col:HD},{P:[q(2,2,a),q(2,2,e),q(9,23,e),q(9,23,a)],n,col:HD},{P:[q(-2.7,0,e),q(-2.7,0,a),q(-2.7,21,a),q(-2.7,21,e)],n:V3(0,-1,0),col:'#34373f'});
   const I=(u,x)=>q(2.1+7*u,2+21*u,x);K.F.push({P:[I(.12,a+2.4),I(.12,e-2.4),I(.9,e-2.4),I(.9,a+2.4)],n,col:LC,lens:1});if(on)K.F.push({P:[I(.3,a+6),I(.3,e-6),I(.76,e-6),I(.76,a+6)],n,col:'#ffffff'});P.push([...W3(s,6,h+12),LC,22])}
 K.S.push({P:[[-w,-3],[w,-3],[w,6],[-w,6]].map(p=>W3(p[0],p[1],h1)),lo:h0});const M=K.done(h1+4);M.lens=on?P:[];return M}}
s3Own('stadium',{vboard:[smBoard,SMVB.d],ltbank:[smBank(1),0],ltbankx:[smBank(0),0]});
// these three stand in the stands: out of the engine's list of pieces (their place in the order is a row's), drawn with the rows
function smStandPieces(V,B){const L=B.L;V.PP=V.PP.filter(m=>{const k=m.src&&m.src.k;if(!/^(vboard|ltbankx?)$/.test(k||'')||!m.v3)return true;const M=m.v3,y=k=='vboard'?m.src.y-SMVB.d:m.src.y,front=y>L.cy,live=M.live,z0=smH(4)-10;
  B.ex.push({M,o:m.src,k:k=='vboard'?3:SMBK.m,front,x:m.src.x,y,draw(g,c,Z,pr){const b=M.bb,q=[1e9,1e9,-1e9,-1e9];for(const x of[b[0]-2,b[2]+2])for(const y_ of[b[1]-2,b[3]+2])for(const h of[z0,M.H+4]){const p=pr(x,y_,h);q[0]=Math.min(q[0],p[0]);q[1]=Math.min(q[1],p[1]);q[2]=Math.max(q[2],p[0]);q[3]=Math.max(q[3],p[1])}if(!smVis(q))return;if(live||V.z)M.draw(g,c,Z,pr);else smPic(this,g,c,q,z0,M.H,s=>M.draw(s,c,Z,pr))}});return false});
 // no seats where a mast or a leg stands
 for(const E of B.ex)for(const S of B.ST)for(const r of S.rows)if(r.k>=3&&r.k<=5)r.Q=r.Q.map(A=>A.filter(a=>{const p=S.P(a,smD(r.k)+10);return !(E.o.k=='vboard'?[-128,128].some(s=>Math.hypot(p[0]-E.x-s,p[1]-E.y)<24):Math.hypot(p[0]-E.x,p[1]-E.y)<26)}))}
// ================= the walk-in tents =================
// A tent area (kit-stadium.js) stands: its canvas walls and its doorways go to the engine as walls (so people, pieces and the fading of walls work with them as in a house), its pitched
// roof as a roof that draws itself (dr). The map file keeps the areas; what blocks walking is the area's own. The roof is gone while a player is in the tent or at its wall, half
// see-through while it hides someone who stands behind it or a zombie is in it. The light inside shows through the cloth (smTentLight).
const SMT={H:86,dh:77,ev:9,gb:6,pitch:.56,top:62,n:12,o:58,zin:.62,hid:.42,tc:.14};   // wall and doorway heights; the eaves' and gables' overhang; the roof's pitch, at most how high it rises; the player's distance where the roof is gone, where it is whole; how solid with a zombie inside, with someone hidden behind; easing (s)
CMWI.smcanvas={id:'smcanvas',n:'Canvas',fl:2,f(){}};CMWI.smflap={id:'smflap',n:'Tent door',fl:0,walk:1,f(){}};   // (only for the view: they are in no map file and in no list)
// a tent as it stands: b its walls' outer edges, D its doorways [side, middle, half width], K its cloth, the pitch and the ridge
function smTentMake(o){const{b,D}=stTent(o),K=pcK(cmCol(o.c,'#e8e6de')),hz=b.w>=b.h,sp=(hz?b.h:b.w)/2+SMT.ev,rise=Math.min(SMT.top,sp*SMT.pitch),lt=String(ao(o,'lt','on'));
 return{o,b,D,K,hz,he:SMT.H-2,hr:SMT.H-2+rise,lt,rip:+ao(o,'rip',0),cross:+ao(o,'cross',1),tx:(cmTxt(o.tx,16)||'').toUpperCase(),al:1,hid:0,nw:[],s0:Math.round(o.x+o.y*3)}}
function smTentDoc(d){const W_=[],F=[],TN=[];for(const o of d.areas||[]){if(o.a!='tent'||!(o.w>40&&o.h>40))continue;const T=smTentMake(o),{b,D}=T;TN.push(T);
  for(const s of'nsew'){const hz=s=='n'||s=='s',a0=hz?b.x:b.y+(6),a1=hz?b.x+b.w:b.y+b.h-6,p=s=='n'?b.y:s=='s'?b.y+b.h-6:s=='w'?b.x:b.x+b.w-6,put=(u,v,st)=>{if(v-u>1)W_.push(Object.assign(hz?{x:u,y:p,w:v-u,h:6}:{x:p,y:u,w:6,h:v-u},{s:st,c:T.K.b,tn:T,sd:s}))};let a=a0;
   for(const[u,v]of D.filter(q=>q[0]==s).map(q=>[q[1]-q[2],q[1]+q[2]]).sort((x,y)=>x[0]-y[0])){put(a,u,'smcanvas');put(u,v,'smflap');a=v}put(a,a1,'smcanvas')}
  // (its south edge a little inside the wall: someone standing right before the south wall is not inside)
  F.push({f:'roof',x:b.x,y:b.y,w:b.w,h:b.h-5,o:{v:'smtent',h:SMT.H},tn:T})}
 if(!TN.length)return d;const e=Object.assign({},d,{walls:(d.walls||[]).concat(W_),feats:(d.feats||[]).concat(F)});e.smTN=TN;return e}
function smTentView(V,d){V.TN=d.smTN||[];for(const w of V.W)if(w.w.tn){w.H=SMT.H;w.tn=w.w.tn;if(w.w.s=='smflap')w.dh=SMT.dh;if(w.w.sd=='n')w.tn.nw.push(w)}
 for(const r of V.R){const T=r.f.tn;if(!T)continue;T.r=r;r.tn=T;r.faces=[];r.E=[];r.HP=[];r.tex={cv:null};r.dr=smRoofDraw;const{b}=T,e=SMT.ev+2;r.bb=[b.x-e,b.y-e,b.x+b.w+e,b.y+b.h+e]}}

// ---- the cloth ----
// what the walls look like: outside a muddy skirt, the poles pressed into the cloth, seams, clear windows with a flap rolled over them, guy ropes; inside the frame's poles and a lamp here and there
const smWinAt=(w,s,lo,hi)=>{const L=[];if(!s.out)return L;const n=Math.floor((hi-lo-26)/84);for(let i=0;i<n;i++)L.push(lo+(hi-lo)*(i+.5)/n);return L};
function smLampAt(w,s,lo,hi){if(s.out||hi-lo<60)return[];const n=Math.max(1,Math.round((hi-lo)/150)),L=[];for(let i=0;i<n;i++)L.push(lo+(hi-lo)*(i+.5)/n);return L}
function smCanvas(g,s,H,L,pr,Q,ln,w){const T=w.tn,K=T.K,{lo,hi,U,P}=wmRule(s,pr),bx=(a,b,t0,t1,c)=>Q(U(a),U(b),t0,t1,c),sh=(c,k)=>pvSh(c,Math.min(1.2,L*k)),h=k=>pvHash(Math.round(lo),T.s0,k+51),line=(L_,c,lw)=>{g.strokeStyle=c;g.lineWidth=lw;g.beginPath();L_.forEach((p,i)=>{const q=P(p[0],p[1]);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.stroke()};
 if(s.out){Q(0,1,0,H,sh(K.b,1));Q(0,1,0,15,sh(K.d,.94));Q(0,1,0,6,sh(K.dd,.8));Q(0,1,H-9,H,sh(K.d,1));
  // folds hanging from the eave, the mud splashed up
  for(let x=Math.ceil(lo/17)*17;x<hi-2;x+=17){const k=pvHash(x,T.s0,5);if(k<.42)bx(x,Math.min(hi,x+2+k*8),14,H-9,'rgba(20,18,30,.07)');else if(k>.7)bx(x,Math.min(hi,x+4),14,H-9,'rgba(255,255,255,.13)');if(k<.3)bx(x,Math.min(hi,x+9),6,15+k*26,'rgba(82,62,40,.16)')}
  for(let x=lo+((48-(lo-(s.nx?T.b.y:T.b.x))%48)%48);x<hi;x+=48){bx(Math.max(lo,x-2),Math.min(hi,x+2),0,H,'rgba(18,16,26,.2)');bx(Math.max(lo,x-2),Math.min(hi,x-.6),0,H,'rgba(255,255,255,.3)')}
  line([[lo,46],[hi,46]],'rgba(20,18,30,.2)',1);line([[lo,15],[hi,15]],'rgba(20,18,30,.35)',1);
  for(const m of smWinAt(w,s,lo,hi)){const lit=T.lt!='off';bx(m-15,m+15,37,67,sh(K.dd,.9));bx(m-13,m+13,39,62,lit?'#ffe2a6':'#1c2028');if(lit)bx(m-13,m+13,39,47,'rgba(200,140,70,.35)');else bx(m-11,m-5,41,60,'rgba(160,180,210,.14)');for(const e of[-4.4,4.4])bx(m+e-.7,m+e+.7,39,62,sh(K.d,.9));bx(m-13,m+13,49.6,51,sh(K.d,.9));bx(m-15,m+15,61,67,sh(K.l,1));line([[m-15,61],[m+15,61]],'rgba(20,18,30,.4)',1)}
  // blood wiped along the cloth here and there
  if(h(1)<.3&&/WARD|SURG|ICU|ISOL/.test(T.tx)){const x=lo+(hi-lo)*(.2+h(2)*.6);for(let i=0;i<4;i++)line([[x+i*3,44-i*2],[x+14+i*3,30-i*3-h(3)*12]],'rgba(120,18,20,'+(.6-i*.1)+')',2.2)}
  // guy ropes to their stakes
  const o_=(x,t,d)=>pr(s.nx?s.ax+s.nx*d:x,s.ny?s.ay+s.ny*d:x,t);g.strokeStyle='rgba(16,14,22,.5)';g.lineWidth=1.8;g.beginPath();for(let x=lo+20;x<hi-8;x+=58){const a=o_(x,H-3,SMT.ev),b=o_(x,1,14);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}g.stroke();g.strokeStyle='#d8d2c0';g.lineWidth=.9;g.stroke();g.fillStyle='#2a2620';for(let x=lo+20;x<hi-8;x+=58){const b=o_(x,1,14);g.fillRect(b[0]-1.5,b[1]-2,3,4)}}
 else{Q(0,1,0,H,sh(K.l,.92));Q(0,1,0,8,sh(K.dd,.8));for(let x=Math.ceil(lo/21)*21;x<hi-2;x+=21)if(pvHash(x,T.s0,9)<.5)bx(x,Math.min(hi,x+5),8,H,'rgba(20,18,30,.07)');line([[lo,50],[hi,50]],'rgba(20,18,30,.16)',1);
  for(let x=lo+((48-(lo-(s.nx?T.b.y:T.b.x))%48)%48);x<hi;x+=48){bx(Math.max(lo,x-2.2),Math.min(hi,x+2.2),0,H,'#5e636d');bx(Math.max(lo,x-2.2),Math.min(hi,x-.8),0,H,'#9aa0aa')}bx(lo,hi,H-5,H-1,'#767c87');
  for(const m of smLampAt(w,s,lo,hi)){const on=T.lt!='off';bx(m-6,m+6,62,75,'#2a2c33');bx(m-4.6,m+4.6,63.4,73.6,on?'#ffeec0':'#4a4c50');for(const e of[-1.6,1.6])bx(m+e-.5,m+e+.5,62,75,'#2a2c33');bx(m-.8,m+.8,75,H-4,'#2a2c33')}}
 // the door flaps drawn back and tied beside a doorway
 for(const e of[lo,hi]){const D=T.D.find(q=>q[0]==w.w.sd&&(Math.abs(q[1]-q[2]-e)<1.5||Math.abs(q[1]+q[2]-e)<1.5));if(!D)continue;const g_=e<D[1]?1:-1,q=[[0,0],[0,H],[17,H],[13,64],[5,44],[9,24],[10,0]];g.fillStyle=sh(s.out?K.l:K.b,1.02);g.beginPath();q.forEach((p,i)=>{const z=P(e+g_*p[0],p[1]);i?g.lineTo(z[0],z[1]):g.moveTo(z[0],z[1])});g.closePath();g.fill();g.strokeStyle='rgba(20,18,30,.55)';g.lineWidth=1;g.stroke();
  line([[e+g_*11,H-2],[e+g_*3.4,45],[e+g_*6,4]],'rgba(20,18,30,.22)',1.4);line([[e-g_*1,45],[e+g_*6,43]],'#8a2a22',2.6)}}
// over a doorway: the header of the frame with its strip of cloth
function smFlap(g,s,H,L,pr,Q,ln,w){const K=w.tn.K,sh=(c,k)=>pvSh(c,Math.min(1.2,L*k)),t=w.dh;Q(0,1,t,H,sh(s.out?K.d:K.b,1));Q(0,1,t,t+2.4,'rgba(20,18,30,.35)');const{lo,hi,U,P}=wmRule(s,pr);for(let x=lo+4;x<hi-6;x+=10)Q(U(x),U(x+7),t-3,t,sh(K.b,.98));Q(0,1,H-3,H,'#767c87')}
PVWPM[SMID]=Object.assign(PVWPM[SMID]||{},{smcanvas:smCanvas,smflap:smFlap});PVWPM[SMID].cap=Object.assign(PVWPM[SMID].cap||{},{smcanvas:'#8d929c',smflap:'#8d929c'});
// the roof's two slopes, as pictures: seams between the lengths of cloth, the rafters under them, stains, patches, the crosses, the tent's name, holes
function smSlopeTx(T,far,w,h){const K=T.K,k=(far?'n':'s')+'|'+T.tx+'|'+K.b+'|'+w+'|'+h+'|'+T.rip+T.cross+'|'+T.s0;return smTx('slope|'+k,w,h,(q,W_,H_)=>{const r=i=>pvHash(i,T.s0,far?71:73),up=y=>far?H_-y:y;   // (up: from the ridge down)
  spR(q,far?K.l:K.b,0,0,W_,H_);for(let i=0;i<5;i++)spR(q,'rgba(20,18,32,'+(.016*i).toFixed(3)+')',0,far?0:H_*i/5,W_,far?H_*(1-i/5):H_*(1-i/5));
  for(let x=44;x<W_-8;x+=44){spR(q,'rgba(22,20,34,.22)',x,0,1.4,H_);spR(q,'rgba(255,255,255,.3)',x+1.4,0,1,H_)}
  for(let x=22;x<W_;x+=88){spR(q,'rgba(255,255,255,.13)',x-3,0,5,H_);spR(q,'rgba(20,18,34,.07)',x+2,0,6,H_)}
  // the sag of the cloth between the rafters, water stains, mud
  for(let i=0;i<W_/30;i++){const x=r(i)*W_,y=up(H_*(.35+r(i+40)*.6)),a=8+r(i+80)*22;q.fillStyle='rgba(96,78,48,'+(.05+r(i+20)*.07).toFixed(3)+')';q.beginPath();q.ellipse(x,y,a,a*.45,0,0,7);q.fill()}
  for(let i=0;i<W_/46;i++)spR(q,'rgba(70,60,50,.12)',r(i+130)*W_,up(H_*.1)+(far?-H_*.5*r(i+9):0),1.6,H_*(.2+r(i+150)*.5));
  // patches with their stitches
  for(let i=0;i<2;i++)if(r(i+200)<.6){const x=20+r(i+210)*(W_-60),y=H_*(.2+r(i+220)*.5),a=12+r(i+230)*9;spR(q,'rgba(20,18,30,.3)',x-1,y-1,a+2,a*.8+2);spR(q,i?K.d:pcSh(K.b,1.06),x,y,a,a*.8);for(let e=1;e<a;e+=3)spR(q,'rgba(20,18,30,.4)',x+e,y+1,1.4,.8)}
  if(/WARD|SURG|ICU|ISOL/.test(T.tx)&&!far)for(let i=0;i<2;i++)if(r(i+240)<.7){const x=W_*(.1+r(i+250)*.8),y=H_*(.55+r(i+260)*.3);q.fillStyle='rgba(116,16,18,.5)';q.beginPath();q.ellipse(x,y,5+r(i+270)*8,3+r(i+280)*3,r(i+3)*3,0,7);q.fill();for(let e=0;e<4;e++)spR(q,'rgba(116,16,18,.45)',x-6+e*4,y,1.6,6+r(i*5+e+290)*12)}
  const cross=(x,y,s)=>{spR(q,STK.o,x-s/2-1,y-s/2-1,s+2,s+2);spR(q,'#f6f6f2',x-s/2,y-s/2,s,s);const t=s*.28;spR(q,'#cc281e',x-t/2,y-s*.38,t,s*.76);spR(q,'#cc281e',x-s*.38,y-t/2,s*.76,t)};
  if(T.cross){const s=Math.min(34,H_*.38);if(far){cross(W_*.2,H_*.5,s*.8);cross(W_*.8,H_*.5,s*.8)}else cross(W_/2,H_*.34,s)}
  if(T.tx&&!far){q.fillStyle='#26262e';kpText(q,T.tx,W_/2,H_*.72,W_*.7,Math.min(22,H_*.2),'#26262e')}
  spR(q,'rgba(255,255,255,.35)',0,far?H_-2:0,W_,2);spR(q,'rgba(20,18,32,.3)',0,far?0:H_-3,W_,3);
  // holes torn in it
  if(T.rip){for(const m of['destination-out','source-over']){q.globalCompositeOperation=m;for(let i=0;i<3;i++){const x=W_*(.14+.7*r(i+300)),y=H_*(.25+.5*r(i+310)),a=9+r(i+320)*17,b=5+r(i+330)*8,z=r(i+340)*3;q.beginPath();for(let e=0;e<=9;e++){const t=e/9*6.283,m_=.75+.5*r(i*11+e%9+350);const X_=Math.cos(t)*a*m_,Y_=Math.sin(t)*b*m_;q.lineTo(x+X_*Math.cos(z)-Y_*Math.sin(z),y+X_*Math.sin(z)+Y_*Math.cos(z))}q.closePath();if(m=='destination-out')q.fill();else{q.strokeStyle=K.dd;q.lineWidth=2;q.stroke()}}}q.globalCompositeOperation='source-over'}})}
// a point of a tent's roof: u along the ridge 0..1, v from the eave 0 to the ridge 1, far: the slope away from the camera (north, or west)
function smRoofAt(T,u,v,far){const{b,hz}=T,e=SMT.ev,g=SMT.gb,h=T.he+(T.hr-T.he)*v;if(hz){const m=b.y+b.h/2,y=far?b.y-e:b.y+b.h+e;return[b.x-g+(b.w+2*g)*u,y+(m-y)*v,h]}const m=b.x+b.w/2,x=far?b.x-e:b.x+b.w+e;return[x+(m-x)*v,b.y-g+(b.h+2*g)*u,h]}
function smRoofPaint(q,T,c,pr){const{b,hz,K}=T,at=(u,v,f)=>pr(...smRoofAt(T,u,v,f)),L_=Math.round((hz?b.w:b.h)+SMT.gb*2),sl=Math.round(Math.hypot((hz?b.h:b.w)/2+SMT.ev,T.hr-T.he)),poly=(P,col)=>{q.fillStyle=col;q.beginPath();P.forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));q.closePath();q.fill()},ln=(A,B,col,w)=>{q.strokeStyle=col;q.lineWidth=w;q.beginPath();q.moveTo(A[0],A[1]);q.lineTo(B[0],B[1]);q.stroke()};
 // the gable ends, on the side the camera sees: a triangle of cloth over the wall with a vent
 for(const e of[0,1]){const see=hz?(e?c.x>b.x+b.w:c.x<b.x):e?1:0;if(!see)continue;const k=hz?pvLit(e?1:-1,0):.96,P=(v,f)=>{const p=smRoofAt(T,e,v,f);if(hz)p[0]=e?b.x+b.w:b.x;else p[1]=e?b.y+b.h:b.y;return p},A=P(0,1),B=P(0,0),M=P(1,0);poly([pr(A[0],A[1],SMT.H-4),pr(B[0],B[1],SMT.H-4),pr(B[0],B[1],T.he),pr(...M),pr(A[0],A[1],T.he)],pvSh(K.b,k));const V_=[M[0],M[1],T.he+(T.hr-T.he)*.52];poly([[-7,-5],[7,-5],[5,5],[-5,5]].map(([o,z])=>pr(V_[0]+(hz?0:o),V_[1]+(hz?o:0),V_[2]+z)),'#3a3c44')}
 // the slopes (one north and one south of the ridge; of a tent that runs north-south the west and the east one), the far one first
 if(hz){smFace(q,smSlopeTx(T,1,L_,sl),(u,v)=>at(u,1-v,1),14);smFace(q,smSlopeTx(T,0,L_,sl),(u,v)=>at(u,v,0),18)}
 else{const tw=smSlopeTx(T,1,L_,sl),te=smSlopeTx(T,0,L_,sl),o=c.x>b.x+b.w/2?[1,0]:[0,1];for(const f of o){q.save();smFace(q,f?tw:te,(u,v)=>at(f?1-u:u,v,f),18);q.restore();if(!f)poly([at(0,0,0),at(1,0,0),at(1,1,0),at(0,1,0)],'rgba(18,16,30,.1)')}}
 // the ridge, the hems, the strip of cloth hanging along the eaves
 ln(at(0,1,0),at(1,1,0),'rgba(20,18,32,.4)',4);ln(at(0,1,0),at(1,1,0),K.ll,2);for(const f of[0,1]){if(hz&&f)continue;const A=smRoofAt(T,0,0,f),B=smRoofAt(T,1,0,f);poly([pr(...A),pr(...B),pr(B[0],B[1],B[2]-7),pr(A[0],A[1],A[2]-7)],pvSh(K.d,hz?.96:f?1.05:.78));const n=Math.round(L_/12);q.fillStyle='rgba(20,18,30,.25)';for(let i=0;i<n;i+=2){const p=pr(A[0]+(B[0]-A[0])*i/n,A[1]+(B[1]-A[1])*i/n,A[2]-7),z=pr(A[0]+(B[0]-A[0])*(i+1)/n,A[1]+(B[1]-A[1])*(i+1)/n,A[2]);q.fillRect(Math.min(p[0],z[0]),Math.min(p[1],z[1]),Math.max(1,Math.abs(z[0]-p[0])),Math.max(1,Math.abs(p[1]-z[1])))}}
 q.strokeStyle='rgba(20,17,28,.75)';q.lineWidth=1.2;for(const f of[1,0]){smPath(q,[at(0,0,f),at(1,0,f),at(1,1,f),at(0,1,f)]);q.stroke()}}
function smRoofDraw(g,r,c,Z,sc,pr){const T=r.tn;if(HS.PV&&HS.PV.z){smRoofPaint(g,T,c,pr);return}const B=[1e9,1e9,-1e9,-1e9];for(const f of[0,1])for(const u of[0,1])for(const v of[0,1]){const q=smRoofAt(T,u,v,f);for(const h of[q[2],q[2]-9]){const p=pr(q[0],q[1],h);B[0]=Math.min(B[0],p[0]);B[1]=Math.min(B[1],p[1]);B[2]=Math.max(B[2],p[0]);B[3]=Math.max(B[3],p[1])}}if(smVis(B))smPic(T,g,c,B,T.he-8,T.hr,q=>smRoofPaint(q,T,c,pr))}
// ---- how solid each roof is ----
// does someone at x, y (h px tall on the screen) stand hidden behind the tent, seen from c?
function smBehind(T,x,y,h,c){const{b}=T;if(x<b.x-30||x>b.x+b.w+30||y>b.y-4||y<b.y-130)return 0;const s=1/(1-T.he/PVZ),X_=v=>c.x+(v-c.x)*s,ye=c.y+(b.y-SMT.ev-c.y)*s;return x>X_(b.x)-8&&x<X_(b.x+b.w)+8&&y+CMFTY>ye+6?1:0}
function smTentFade(V){const vw=mode=='menu'||mode=='lobby'||!P?[]:PL.filter(p=>!p.dead),c=smEye(V),now=typeof performance!='undefined'?performance.now():0,dt=V._tnt==null?1e3:Math.min(.1,Math.max(0,(now-V._tnt)/1000));V._tnt=now;const k=1-Math.exp(-dt/SMT.tc),zz=typeof zs!='undefined'&&mode!='menu'?zs:[];
 for(const T of V.TN){const{b}=T,r=T.r;if(!r)continue;let a=1,hid=0;for(const p of vw){const d=Math.hypot(Math.max(b.x-p.x,0,p.x-b.x-b.w),Math.max(b.y-p.y,0,p.y-b.y-b.h));a=Math.min(a,cl((d-SMT.n)/(SMT.o-SMT.n),0,1));if(smBehind(T,p.x,p.y,42,c)){hid=1;a=Math.min(a,.16)}}
  if(a>SMT.hid)for(const z of zz){if(!(z.hp>0)||z.x<b.x-60||z.x>b.x+b.w+60||z.y<b.y-130||z.y>b.y+b.h)continue;if(z.x>b.x&&z.x<b.x+b.w&&z.y>b.y&&z.y<b.y+b.h-4)a=Math.min(a,SMT.zin);else if(smBehind(T,z.x,z.y,42,c)){hid=1;a=Math.min(a,SMT.hid)}}
  T.hid=hid;T.al+=(a-T.al)*k;if(Math.abs(T.al-a)<.01)T.al=a;r.a=T.al}
 for(const q of V.LT)if(q.r.tn)q.q.i=q.i*(1-q.r.a)}
{const f0=pvFade;pvFade=function(V){f0(V);if(V.TN&&V.TN.length)smTentFade(V)}}
// the north wall of a tent that hides someone goes see-through with its roof
{const f0=pvFlatNorth;pvFlatNorth=function(V,me){const L=f0(V,me);if(V.TN)for(const T of V.TN)if(T.hid)for(const w of T.nw)if(!L.includes(w))L.push(w);return L}}
// ---- the ground in and round a tent: a floor of tarps, worn and stained; the shade of the walls; the flat piece's walls and ropes are left out ----
{const f0=CMAI.tent.f;CMAI.tent.f=(g,o)=>{if(!(smOn()&&PVPQ&&smCan()))return f0(g,o);const{b,D}=stTent(o),fc=cmCol(o.c2,'#4a5248'),r=k=>pvHash(Math.round(o.x),Math.round(o.y),k+91);
 for(let i=5;i>0;i--){g.fillStyle='rgba(8,8,14,.075)';g.fillRect(b.x-i*2.4,b.y-i*2,b.w+i*4.8,b.h+i*4.4)}spR(g,pcSh(fc,.62),b.x,b.y,b.w,b.h);spR(g,fc,b.x+2,b.y+2,b.w-4,b.h-4);
 g.save();g.beginPath();g.rect(b.x,b.y,b.w,b.h);g.clip();for(let x=b.x+64;x<b.x+b.w;x+=64){spR(g,'rgba(0,0,0,.2)',x,b.y,1.4,b.h);spR(g,'rgba(255,255,255,.07)',x+1.4,b.y,1,b.h)}for(let y=b.y+64;y<b.y+b.h;y+=64){spR(g,'rgba(0,0,0,.2)',b.x,y,b.w,1.4);spR(g,'rgba(255,255,255,.07)',b.x,y+1.4,b.w,1)}
 for(let i=0;i<b.w*b.h/900;i++)spR(g,i%3?'rgba(0,0,0,.08)':'rgba(255,255,255,.05)',b.x+r(i)*b.w,b.y+r(i+500)*b.h,2+r(i+900)*9,1.4+r(i+700)*2);
 // mud walked in at the doors
 for(const[s,m,w]of D){const x=s=='w'?b.x+16:s=='e'?b.x+b.w-16:m,y=s=='n'?b.y+16:s=='s'?b.y+b.h-16:m;for(let i=0;i<7;i++){g.fillStyle='rgba(70,54,34,.16)';g.beginPath();g.ellipse(x+(r(i+20)-.5)*w*1.5,y+(r(i+30)-.5)*w*1.1,5+r(i+40)*11,3+r(i+50)*6,r(i+60)*3,0,7);g.fill()}}g.restore();
 for(let i=0;i<4;i++){g.fillStyle='rgba(6,6,12,.08)';g.fillRect(b.x+6,b.y+6,b.w-12,4+i*4);g.fillRect(b.x+6,b.y+6,3+i*2,b.h-12);g.fillRect(b.x+b.w-9-i*2,b.y+6,3+i*2,b.h-12)}}}
// the flat roof that hung over people is not drawn here
{const t0=CMAI.tent.top;CMAI.tent.top=(o,t)=>{const V=HS&&HS.PV;if(V&&V.TN&&V.TN.length&&V.TN.some(T=>T.o===o))return;t0(o,t)}}
// ================= the light on what stands =================
// The map's light is worked out on the ground (kit-lighting.js). Here the stands get the light of the ground they stand over, laid on their slope (a copy of the light map, row by row, moved to
// where each row is on the screen), and the glow of the lit camp on their lower rows; signs, screens and lamps shine by themselves.
let SMLC=null;const SMLT={camp:[58,56,46],fall:3.4,wall:[46,45,40]};   // SMLT: the camp's glow on the first row (r g b), how many rows it takes to fade, and on the padded wall
function smLightCopy(){const C_=CMLC,w=C_.width,h=C_.height;if(!SMLC)SMLC=document.createElement('canvas');if(SMLC.width!=w)SMLC.width=w;if(SMLC.height!=h)SMLC.height=h;const s=SMLC.getContext('2d');s.setTransform(1,0,0,1,0,0);s.globalCompositeOperation='copy';s.drawImage(C_,0,0);s.globalCompositeOperation='source-over'}
const smPath=(q,P)=>{q.beginPath();P.forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));q.closePath()};
// the ground's light at height h onto a shape on the screen
function smLift(q,P,h,c,al=1){const s=1/(1-h/PVZ),x=cam.x,y=cam.y,H_=pvViewH();q.save();smPath(q,P);q.clip();if(al<1)q.globalAlpha=al;q.drawImage(SMLC,0,0,SMLC.width,SMLC.height,c.x+(x-c.x)*s,c.y+(y-c.y)*s,W*s,H_*s);q.restore()}
function smStandLight(q,V,c,pr,k,amb,t){const B=V.SM,on=B.ST.filter(S=>smSeen(S,pr)),G=new Map();for(const S of on){const id=S.s+(S.pb?'p':'')+(S.tun?'t':'');const e=G.get(id);if(!e)G.set(id,[S,S.a0,S.a1,S]);else{e[1]=Math.min(e[1],S.a0);e[2]=Math.max(e[2],S.a1)}}
 const poly=(S,a,b,d0,h0,d1,h1)=>{const n=S.arc?Math.max(3,Math.round((b-a)/.13)):1,A=[],Z=[];for(let i=0;i<=n;i++){const u=a+(b-a)*i/n,p=S.P(u,d0),r=S.P(u,d1);A.push(pr(p[0],p[1],h0));Z.unshift(pr(r[0],r[1],h1))}return A.concat(Z)},add=(P,C,m)=>{q.globalCompositeOperation='lighter';q.fillStyle='rgb('+C.map(v=>Math.round(v*m*k)).join(',')+')';smPath(q,P);q.fill();q.globalCompositeOperation='source-over'};
 for(const[id,[S,a0,a1]]of G){const e=S.arc?0:0,T=S.tun,km=S.km;
  // the wall's face and top
  const runs=T?[[a0,T.a0],[T.a1,a1]]:[[a0,a1]];for(const[a,b]of runs){const W_=poly(S,a-e,b+e,0,0,SMB.w,SMB.hw);smLift(q,W_,24,c);if(smInn(S,c,8))add(W_,SMLT.wall,1)}
  for(let j=0;j<=km;j+=2){const j1=Math.min(km+1,j+2),h=smH(j)+8,rn=T&&j<T.k?runs:[[a0,a1]];for(const[a,b]of rn){const P=poly(S,a-e,b+e,smD(j),smH(j),smD(j1),smH(j1)+(j1>km?14:0));
    if(T&&j>=T.k){if(T.al<.02)continue;q.globalAlpha=T.al;q.fillStyle=amb;smPath(q,P);q.fill();q.globalAlpha=1}else{smLift(q,P,h,c);const m=Math.exp(-j/SMLT.fall);if(m>.03)add(P,SMLT.camp,m)}}}}
 // the press box and its roof: only the night, and what the board throws on it
 for(const it of B.press){const S=it.S,d=smD(SMB.pk+1),P=poly(S,it.a0,it.a1,d,smH(SMB.pk+1)-6,d+SMPB.d2,SMPB.h3);q.fillStyle=amb;smPath(q,P);q.fill();add(P,SMLT.camp,.16)}
 // the walls of the tunnels take the light of their floor
 for(const T of B.T){const S=T.S;if(!smSeen(S,pr))continue;for(const[a,sg]of[[T.a0,1],[T.a1,-1]]){const m=S.P(a,0),e=S.P(a+1,0);if(((c.x-m[0])*(e[0]-m[0])+(c.y-m[1])*(e[1]-m[1]))*sg<=0)continue;for(let j=0;j<S.km;j+=3){const p=S.P(a,smD(j)),r=S.P(a,smD(j+3)),z=j>=T.k?SMTC:smTop(j);smLift(q,[pr(p[0],p[1],0),pr(r[0],r[1],0),pr(r[0],r[1],z),pr(p[0],p[1],z)],z*.45,c)}}}
 // what shines by itself: the exit signs with their green on the seats round them, the board, the lit bank
 q.globalCompositeOperation='lighter';const pool=(p,r,C,al)=>{const g=q.createRadialGradient(p[0],p[1],0,p[0],p[1],r);g.addColorStop(0,'rgba('+C+','+al+')');g.addColorStop(.4,'rgba('+C+','+al*.42+')');g.addColorStop(1,'rgba('+C+',0)');q.fillStyle=g;q.fillRect(p[0]-r,p[1]-r,r*2,r*2)};
 for(const S of on){const G_=S.gap;if(!G_)continue;const m=(G_.a0+G_.a1)/2,d=smD(G_.k1+1),h=G_.h+SMDR+9,p=S.P(m,d);pool(pr(p[0],p[1],h+8),64,'70,230,110',.55*k);smPath(q,[[-15,h+4],[15,h+4],[15,h+22],[-15,h+22]].map(([a,z])=>{const e=S.P(m+a,d);return pr(e[0],e[1],z)}));q.fillStyle='rgba(235,255,240,'+.9*k+')';q.fill()}
 for(const E of B.ex){const M=E.M;if(M.scr){const P=M.scr.map(p=>pr(...p));smPath(q,P);q.fillStyle='rgba(240,244,255,'+.95*k+')';q.fill();const m=pr(E.x,E.y,SMVB.h0-6),f=.8+.2*Math.sin(t*1.7);pool(m,300,'90,120,210',.42*k*f)}if(M.lens&&M.lens.length)for(const[x,y,h]of M.lens){pool(pr(x,y,h),26,'255,246,220',.9*k)}}
 q.globalCompositeOperation='source-over'}
// ---- the tents: the lamps inside show through the cloth; what light falls on the ground there falls on the roof; the walls take the light before them ----
const SMTL={roof:[246,206,146],far:[214,176,122],wall:[196,158,106],in:[232,204,156],win:[255,230,180]};
function smTentNow(T,t){if(T.lt=='off')return 0;if(T.lt!='flk')return 1;const l=HS.LT&&HS.LT.L&&(T.ls||(T.ls=HS.LT.L.find(s=>s.rect&&s.rect[0]==T.b.x&&s.rect[1]==T.b.y)));return l?cmLtNow(l,t,0):1}
function smTentLight(q,V,c,pr,k,amb,t){const x0=cam.x-200,x1=cam.x+W+200,y0=cam.y-160,y1=cam.y+pvViewH()+260,add=(P,C,m)=>{q.globalCompositeOperation='lighter';q.globalAlpha=1;q.fillStyle='rgb('+C.map(v=>Math.round(Math.min(255,v*m*k))).join(',')+')';smPath(q,P);q.fill();q.globalCompositeOperation='source-over'};
 // the walls: far ones first, as they were drawn
 for(const f of V.FS||[]){const w=f.w,T=w.tn;if(!T||w.x1<x0||w.x0>x1||w.y1<y0||w.y0>y1)continue;const al=w.al==null?1:w.al,s=f.s,n=T.now=smTentNow(T,t);
  if(f.cap){const P=[pr(w.x0,w.y0,w.H),pr(w.x1,w.y0,w.H),pr(w.x1,w.y1,w.H),pr(w.x0,w.y1,w.H)];smLift(q,P,w.H,c,al);if(n>0)add(P,SMTL.in,.3*n*al*(1-T.al));continue}
  const t0=w.walk?w.dh:0,P=[pr(s.ax,s.ay,t0),pr(s.bx,s.by,t0),pr(s.bx,s.by,w.H),pr(s.ax,s.ay,w.H)];
  if(s.out){smLift(q,P,40,c,al);if(n>0){add(P,SMTL.wall,.34*n*al);const{lo,hi,P:at}=wmRule(s,pr);if(!w.walk)for(const m of smWinAt(w,s,lo,hi))add([at(m-13,39),at(m+13,39),at(m+13,62),at(m-13,62)],SMTL.win,.62*n*al)}}
  else{if(al<1)q.globalAlpha=al;q.fillStyle=amb;smPath(q,P);q.fill();q.globalAlpha=1;if(n>0)add(P,SMTL.in,.66*n*al)}}
 // the roofs
 for(const r of V.R){const T=r.tn;if(!T||!(r.a>.01)||r.bb[2]<x0||r.bb[0]>x1||r.bb[3]<y0||r.bb[1]>y1)continue;const n=T.now==null?smTentNow(T,t):T.now;
  for(const f of[1,0]){const at=(u,v)=>pr(...smRoofAt(T,u,v,f)),P=[at(0,0),at(1,0),at(1,1),at(0,1)];if(!f&&T.hz){const A=smRoofAt(T,0,0,0),B=smRoofAt(T,1,0,0);P[0]=pr(A[0],A[1],A[2]-7);P[1]=pr(B[0],B[1],B[2]-7)}smLift(q,P,(T.he+T.hr)/2,c,r.a);
   if(n>0){// the glow: strongest half way up, under the lamps, dim at the hems
    const M=T.hz?at(.5,.5):at(.5,.5),R=Math.max(T.b.w,T.b.h)*.62,gr=q.createRadialGradient(M[0],M[1],8,M[0],M[1],R),C=(f&&T.hz?SMTL.far:SMTL.roof).map(v=>Math.round(v*k*n*.62)),s=m=>'rgba('+C.join(',')+','+(m*r.a).toFixed(3)+')';gr.addColorStop(0,s(1));gr.addColorStop(.55,s(.72));gr.addColorStop(1,s(.34));q.globalCompositeOperation='lighter';q.fillStyle=gr;smPath(q,P);q.fill();q.globalCompositeOperation='source-over'}}
  // whoever moves about in a lit tent shows as a shadow on the cloth
  if(n>.5&&r.a>.3&&typeof zs!='undefined')for(const z of zs){const{b}=T;if(!(z.hp>0)||z.x<b.x+8||z.x>b.x+b.w-8||z.y<b.y+8||z.y>b.y+b.h-8)continue;const p=pr(z.x,z.y,96),big=(ZT[z.t]&&ZT[z.t].r||12)/12;q.fillStyle='rgba(20,16,18,'+(.42*r.a).toFixed(3)+')';q.beginPath();q.ellipse(p[0],p[1]-15*big,7*big,8*big,0,0,7);q.fill();q.beginPath();q.ellipse(p[0],p[1]+3*big,11*big,17*big,0,0,7);q.fill()}}
 q.globalAlpha=1}
CMLWALL[SMID]=(q,k,amb,t,fl)=>{const V=HS.PV;if(!V||!V.SM||typeof CMLC=='undefined'||!CMLC)return;const c=smEye(V),pr=dpPr(c,PVZ);q.imageSmoothingEnabled=true;smLightCopy();if(V.TN)smTentLight(q,V,c,pr,k,amb,t);smStandLight(q,V,c,pr,k,amb,t);q.globalAlpha=1;q.globalCompositeOperation='source-over'};
// where the lamps' light falls on the ground on this map (they stand at their real height: the pools lay at the flat pictures' lamps); no glow on the ground: the lenses have theirs
TPLTM[SMID]=Object.assign(TPLTM[SMID]||{},{ltbank:[{dx:0,dy:0,r:1500,w:24,a:0,ng:1}],vboard:[{dx:0,dy:180,r:430,c:'#9ab8ff',i:.6,f:'glow',ng:1}]});
// the exit lights are drawn at the signs (smStandLight), not on the ground under the stands
{const f0=CMAI.bowl.lts;CMAI.bowl.lts=(o,L)=>{const n=L.length;f0(o,L);if(smOn()&&smCan())for(let i=n;i<L.length;i++){L[i].i=0;L[i].ng=1}}}
// the glow at the signs and lamps themselves, after the light
{const g0=dpGlow;dpGlow=function(){g0();const V=HS&&HS.PV,T=HS&&HS.LT;if(!V||!V.SM||V.z||!T||!X||!X.drawImage)return;const P_=cmLtP(T.t),k=P_?P_.lit*cl(+T.a||0,0,1):0;if(k<=.02)return;const c=smEye(V),pr=dpPr(c,PVZ),B=V.SM,x0=cam.x-60,y0=cam.y-60,x1=cam.x+W+60,y1=cam.y+pvViewH()+60;X.save();X.globalCompositeOperation='lighter';
 const put=(p,r,col,al)=>{if(p[0]<x0||p[0]>x1||p[1]<y0||p[1]>y1)return;X.globalAlpha=al*k;X.drawImage(tpGlowPic(col),p[0]-r,p[1]-r,r*2,r*2)};
 for(const S of B.ST){const G=S.gap;if(!G)continue;const p=S.P((G.a0+G.a1)/2,smD(G.k1+1));if(p[0]<x0-200||p[0]>x1+200||p[1]<y0-200||p[1]>y1+200)continue;put(pr(p[0],p[1],G.h+SMDR+22),26,'#3fd25a',.5)}
 for(const E of B.ex)if(E.M.lens)for(const[x,y,h,col,r]of E.M.lens)put(pr(x,y,h),r,col,.8);X.restore()}}
// ================= the view put together =================
// after the engine has made the view (pvMake): the stands
function smView(V,d){const o=(d.areas||[]).find(a=>a.a=='bowl');if(o&&smCan()){const B=V.SM=smBowlMake(o);B.press=smPressMake(B);B.sign=1;B.ex=[];smLitterMake(B,d);smStandPieces(V,B)}}
{const m0=pvMake;pvMake=function(d){if(!d||d.id!==SMID||!d.pv||!smCan())return m0(d);const e=smTentDoc(d),V=m0(e);if(V)try{smTentView(V,e);smView(V,d)}catch(x){smErr.push('view: '+x.message)}return V}}
const smErr=[];   // what went wrong putting it together (the suite looks)
{const d0=pvDrawLo;pvDrawLo=function(){const V=HS&&HS.PV;if(V&&V.SM&&X&&X.save){smFrame();PVCN.v=Math.max(0,typeof PL!='undefined'&&P?PL.indexOf(P):0);smStandsBack(V)}d0()}}
{const d0=pvDraw;pvDraw=function(){d0();const V=HS&&HS.PV;if(V&&V.SM&&X&&X.save)smStandsFront(V)}}
