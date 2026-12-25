//# world/s5-quarry-5.js — Overtime Quarry (map 25): the pit. Its levels for world/levels.js (tables QRYLV, QRYRP), the cut walls of granite between them, stairs and ramps, and what is painted on its ground: lips, shadows, saw cuts, numbers (Dec 25, 2026)
const QRYTR=lvlTerr(4096,4096,QRYLV,QRYRP);
LVLMAP[QRYID]=d=>qryOf(d)?lvlTerrSpec(QRYTR,{face:qryCut,step:qryStep,riser:qryRiser,walls:qryRails,under:g=>{g.fillStyle='#7d7568';g.fillRect(cam.x-4,cam.y-4,W+8,H+8)},over:(g,i)=>{for(const f of QRYOVR)try{f(g,QRYTR.z[i])}catch(e){qrySay('over',e)}}}):null;
const QRYOVR=[];   // what other parts draw on a level's ground, right after it: f(g, height)
// ================= the cut walls =================
// One picture for each height, 1024 px long, that runs along every wall: three beds of blocks, each split off along a row of drill holes; where it broke by itself it is rough; rust and black where water ran; a dark foot with crumbs
const QRYWL=1024;
function qryWallTx(h,k){h=Math.max(8,Math.round(h));return qryTx(['wall',h,k].join(),QRYWL,h+2,(q,w,H_)=>{const sd=61+k*17,R=(a,b)=>pvHash(a,b,sd+8310),n1=cgpNoise(64,8311+k),n2=cgpNoise(11,8312+k),bd=Math.max(1,Math.round(h/36)),B=[0];for(let j=1;j<bd;j++)B.push(Math.round(h*j/bd+(R(j,1)-.5)*7));B.push(H_);
 for(let j=0;j<bd;j++){const y0=B[j],y1=B[j+1];let x=-Math.floor(R(j,2)*60);for(let i=0;x<w;i++){const l=Math.round(58+R(i*3+j,3)*R(i,j+4)*150),e=Math.min(w,x+l),t=2.4+R(i+j*31,5)*2.1+(R(i+j*31,6)<.12?1.1:0),dr=R(i+j*31,7)<.62,fr=R(i+j*31,8)<.16;
   for(let y=y0;y<y1;y+=2)for(let u=Math.max(0,x);u<e;u+=2){const v=t+(n1(u,y*2.2+j*90)-.5)*1.9+(n2(u,y)-.5)*(dr?1:2.2)+(pvHash(u,y,sd+8313)-.5)*1.05-(y-y0<2?-.9:0);spR(q,(fr?QRYGS:QRYGT)[Math.max(0,Math.min(6,Math.round(v)))],u,y,2,2)}
   if(dr){const st=9+Math.round(R(i,j+9)*3);for(let u=x+4;u<e-3;u+=st){if(u<0)continue;const m=y1-y0-3-Math.round(R(u,j+10)*R(u,11)*(y1-y0)*.5);spR(q,'rgba(78,68,60,.5)',u,y0+2,1,m);spR(q,'rgba(96,86,76,.3)',u+1,y0+2,1,m);spR(q,'rgba(255,250,238,.6)',u+2,y0+2,1,m);spR(q,'rgba(52,44,40,.6)',u,y0+1+m,3,1)}}
   else for(let c=0;c<l/16;c++){let a=x+R(c,i+12)*l,b=y0+3+R(c,i+13)*(y1-y0-6);if(a<0)continue;for(let z=0;z<5+R(c,i+14)*12;z++){spR(q,'rgba(70,60,54,.5)',Math.round(a),Math.round(b),2,1);spR(q,'rgba(255,250,238,.32)',Math.round(a),Math.round(b)+1,2,1);a+=2;b+=Math.floor(pvHash(z,c+i*7,sd+8314)*3)-1}}
   if(x>0){spR(q,'rgba(58,50,46,.75)',x,y0+1,1,y1-y0-1);spR(q,'rgba(255,250,238,.45)',x+1,y0+1,1,y1-y0-2)}x=e}
  if(j)for(let u=0;u<w;u+=2){const d=Math.floor(pvHash(u>>4,j,sd+8315)*3)-1;spR(q,'rgba(50,42,40,.78)',u,y0+d,2,2);spR(q,'rgba(255,250,238,.5)',u,y0+d+2,2,1)}}
 for(let i=0;i<w/19;i++){const x=Math.floor(R(i,21)*w),a=2+Math.floor(R(i,22)*R(i,25)*13),l=h*(.2+R(i,23)*.8),y=R(i,26)<.7?0:B[1+Math.floor(R(i,27)*(bd-1))]||0,c=R(i,24)<.5?'158,94,48':'52,48,48';for(let u=0;u<a;u++)for(let z=0;z<l&&y+z<H_;z+=2)if(pvHash(x+u,z,sd+8316)<.66)spR(q,'rgba('+c+','+(.34*(1-z/l)).toFixed(3)+')',(x+u)%w,y+z,1,2)}
 // lip and foot
 for(let x=0;x<w;x+=2){spR(q,'rgba(255,252,242,'+(pvHash(x>>2,1,sd+8317)<.8?.8:.3)+')',x,0,2,1);if(pvHash(x>>1,2,sd+8317)<.34)spR(q,'rgba(255,252,242,.55)',x,1,2,1+(pvHash(x,3,sd)<.4?1:0))}
 if(h>40){for(let z=0;z<15;z++)spR(q,'rgba(44,36,40,'+(.038*z).toFixed(3)+')',0,H_-15+z,w,1);for(let i=0;i<w/6;i++){const x=Math.floor(R(i,31)*w),s=2+Math.floor(R(i,32)*R(i,33)*7),y=H_-s*.7;spR(q,'rgba(48,40,40,.5)',x-1,y+s*.4,s+2,s*.5);spR(q,QRYGT[2+Math.floor(R(i,34)*4)],x,y,s,s*.7);spR(q,QRYGT[6],x,y,s-1,1)}}})}
// how dark a wall is by the way it looks: at noon the sun still stands a little to the west
const qryWallSh=(nx,ny)=>nx>.5?.36:nx<-.5?0:ny>.5?.05:.3;
// a cut, in stretches of about 240 px, each kept as a picture (lvlKeep) until the view has moved so far that it would be a pixel off
function qryCut(g,e){const a=e.hi;if(a&&a.ramp&&(a.k=='iron'||a.k=='belt')){qryStringer(g,e,a);return}
 const l=e.q1-e.q0,n=Math.max(1,Math.round(l/240)),K=e.ks||(e.ks=Array.from({length:n},()=>({}))),zt=q=>e.zt[0]+(e.zt[1]-e.zt[0])*(q-e.q0)/(l||1),zf=q=>e.zf[0]+(e.zf[1]-e.zf[0])*(q-e.q0)/(l||1);
 for(let i=0;i<n;i++){const A=e.q0+l*i/n,B=e.q0+l*(i+1)/n,hi=Math.max(zt(A),zt(B)),lo=Math.min(zf(A),zf(B));lvlKeep(g,K[i],e.v?[e.p-1,A,e.p+1,B]:[A,e.p-1,B,e.p+1],lo,hi,'c',k=>qryCutPart(k,e,A,B,zt,zf))}}
function qryCutPart(g,e,A,B,zt,zf){const flat=e.zt[0]===e.zt[1]&&e.zf[0]===e.zf[1],dz=Math.max(e.zt[0]-e.zf[0],e.zt[1]-e.zf[1]),T=qryWallTx(dz,(e.i*5)%3),at=(e.i*137+A-e.q0)%QRYWL;
 if(e.v||!flat){const H1=[zt(A),zt(B)],H0=[zf(A),zf(B)];lvlFace(g,e.v?[[e.p,A],[e.p,B]]:[[A,e.p],[B,e.p]],e.v?-e.n:e.n,i=>H1[i],i=>H0[i],T,{step:24,at,sh:qryWallSh})}
 else{// a wall that looks south: row by row, each row as large as its height makes it
  const c=LVLV.c,s1=lvlS(e.zt[0]),s0=lvlS(e.zf[0]),yT=c.y+(e.p-c.y)*s1,yB=c.y+(e.p-c.y)*s0;if(yB-yT<.5)return;const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=true;
  const n=Math.max(1,Math.round((yB-yT)/2)),vz=s=>LVLV.zc+LVLV.Z*(1-1/s),h=e.zt[0]-e.zf[0];for(let i=0;i<n;i++){const y=yT+(yB-yT)*i/n,y2=yT+(yB-yT)*(i+1)/n,sa=(y-c.y)/(e.p-c.y),sb=(y2-c.y)/(e.p-c.y),sm_=(sa+sb)/2,v0=Math.max(0,Math.min(h,e.zt[0]-vz(sa))),v1=Math.max(v0+.5,Math.min(h+1,e.zt[0]-vz(sb)));
   let u=A;while(u<B-.01){const tx=(u-A+at)%QRYWL,l=Math.min(B-u,QRYWL-tx);g.drawImage(T,tx,v0,l,v1-v0,c.x+(u-c.x)*sm_,y-.3,l*sm_+.6,y2-y+.8);u+=l}}g.imageSmoothingEnabled=sm}}
// the open side of iron stairs, or of a belt's frame: a stringer along the steps, legs, braces
function qryStringer(g,e,a){const n=6,P=(u,z)=>e.v?lvlPr(e.p,e.q0+(e.q1-e.q0)*u,z):lvlPr(e.q0+(e.q1-e.q0)*u,e.p,z),zt=u=>e.zt[0]+(e.zt[1]-e.zt[0])*u,zf=u=>e.zf[0]+(e.zf[1]-e.zf[0])*u,C=a.k=='belt'?['#5f7684','#46596a']:['#c9982a','#8f6a18'];g.lineCap='butt';const ln=(p,q,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()};
 for(let i=0;i<=n;i++){const u=i/n,z=zt(u)-8;if(z-zf(u)<4)continue;ln(P(u,z),P(u,zf(u)),4,'#3a3a40');ln(P(u,z),P(u,zf(u)),2.4,C[1]);if(i<n){const v=(i+1)/n;ln(P(u,zt(u)-9),P(v,Math.max(zf(v),zt(v)-40)),1.6,C[1])}}
 const A=P(0,zt(0)+1),B=P(1,zt(1)+1),D=P(1,zt(1)-10),F=P(0,zt(0)-10);g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.lineTo(D[0],D[1]);g.lineTo(F[0],F[1]);g.closePath();g.fillStyle=C[0];g.fill();g.strokeStyle='rgba(30,24,20,.7)';g.lineWidth=1;g.stroke()}
// ================= the pond on the floor =================
// Landfall's still water (s5-beach-2.js), laid on the floor's own height; wading in it is Landfall's too
let QRYPOND=null;LFLMKS.push((V,d)=>{if(!qryOf(d))return;QRYPOND=null;if(V.LFW&&V.LFW.fresh&&V.LFW.fresh.length){QRYPOND={fresh:V.LFW.fresh};V.LFW.fresh=[]}});
QRYOVR.push((g,z)=>{if(z!==QRYTR.z[0]||!QRYPOND||!pkmReal())return;lflFreshDraw(QRYPOND,lflT())});
// ================= stairs and ramps =================
function qryStep(a){return a.k=='iron'?{n:12}:a.k=='stone'?{n:9}:a.k=='belt'?{n:20,live:(g,q,t)=>qryBeltStep(g,q,t)}:null}
const QRYRS={iron:'#33312f',stone:'#a79d8e',road:'#cdbd97',belt:'#26262c'};
function qryRiser(g,a,j,n,s){lvlFace(g,s.P,s.nn,s.z,s.zn-1,QRYRS[a.k]||'#cdbd97',{sh:a.k=='stone'?qryWallSh:null})}
// the hand rails of the iron stairs, on both sides; posts and wires along the rim's most used edges come with the map's pieces
function qryRails(g,i){if(i!==QRYTR.z.length)return;for(const a of QRYTR.A){if(!a.ramp||a.k!='iron')continue;const h=a.d=='e'||a.d=='w',z=(x,y)=>lvlTerrZa(a,x,y);if(!lvlVis([a.x-40,a.y-40,a.x+a.w+40,a.y+a.h+40],a.lo,80))continue;
  for(const sd of[6,(h?a.h:a.w)-6]){const n=5,at=(u,dz)=>{const x=h?a.x+a.w*u:a.x+sd,y=h?a.y+sd:a.y+a.h*u;return lvlPr(x,y,z(x,y)+dz)};for(const[w,c]of[[4,'#4a3a14'],[2.4,'#eab83a']]){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();for(let i=0;i<=n;i++){const p=at(i/n,0),q=at(i/n,32);g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1])}for(const dz of[32,17]){const p=at(0,dz),q=at(1,dz);g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1])}g.stroke()}g.lineCap='butt'}}}

// ================= what is painted on the pit's ground =================
// (on the finished ground, as the map is built: each of these lies on its own level and moves with it)
LFLUN.push((g,d)=>{if(!qryOf(d))return;const T=QRYTR,R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},H_=(a,b,k)=>pvHash(Math.round(a),Math.round(b),k+8330);
 const deco=(f,w)=>{try{f()}catch(e){qrySay('pit '+w,e)}};
 // slabs: the bench in big broken plates, the floor sawn into rows
 deco(()=>{for(const a of T.A){if(a.rk==2){for(let y=a.y+58;y<a.y+a.h;y+=96+H_(a.x,y,1)*60){let v=y;for(let x=a.x;x<a.x+a.w;x+=2){if(H_(x>>5,y,2)<.2)continue;v+=(H_(x>>2,y,3)-.5)*1.1;if(lvlTerrAt(T,x,v)===a){R('rgba(74,66,58,.5)',x,v,2,1);R('rgba(255,252,244,.4)',x,v+1,2,1)}}}for(let x=a.x+70;x<a.x+a.w;x+=130+H_(x,a.y,4)*120){let u=x;const y0=a.y+H_(x,1,5)*a.h,l=60+H_(x,2,5)*220;for(let y=y0;y<Math.min(a.y+a.h,y0+l);y+=2){u+=(H_(x,y>>2,6)-.5)*1.1;if(lvlTerrAt(T,u,y)===a){R('rgba(74,66,58,.45)',u,y,1,2);R('rgba(255,252,244,.36)',u+1,y,1,2)}}}}
   if(a.s=='floor'){for(let y=a.y+46;y<a.y+a.h;y+=74)for(let x=a.x;x<a.x+a.w;x+=4)if(H_(x>>4,y,7)<.86&&lvlTerrAt(T,x,y)===a){R('rgba(92,82,72,.42)',x,y,4,1);R('rgba(255,254,248,.5)',x,y+1,4,1)}for(let r=0,y=a.y;y<a.y+a.h;y+=74,r++)for(let x=a.x+40+(r%3)*52;x<a.x+a.w;x+=156)if(H_(x,y,8)<.8)for(let v=y;v<Math.min(y+74,a.y+a.h);v+=4)if(lvlTerrAt(T,x,v)===a){R('rgba(92,82,72,.36)',x,v,1,4);R('rgba(255,254,248,.42)',x+1,v,1,4)}
    // which blocks go where: red chalk
    g.font='bold 17px monospace';g.textAlign='center';for(let i=0;i<26;i++){const x=a.x+70+H_(i,1,9)*(a.w-140),y=a.y+60+H_(i,2,9)*(a.h-110);if(lvlTerrAt(T,x,y)!==a)continue;const t=['7','7','B 40','C 14','X','OK','NO','7','LEFT','12','BIDET','STEP','X','POOL','7','SINK'][i%16];g.save();g.translate(x,y);g.rotate((H_(i,3,9)-.5)*.3);g.globalAlpha=.5;g.fillStyle='#b8402c';g.fillText(t,0,0);g.restore()}}}},'plates');
 // shadows: the high side throws them (a wall in the west to the east, one in the north a little to the south), all in one go
 deco(()=>{g.save();g.fillStyle='rgba(38,28,54,.34)';g.beginPath();for(const e of T.E){if(e.n<0)continue;const dz=[e.zt[0]-e.zf[0],e.zt[1]-e.zf[1]],sx=QRYSK[0],sy=QRYSK[1];if(e.v){g.moveTo(e.p,e.q0);g.lineTo(e.p+dz[0]*sx,e.q0+dz[0]*sy);g.lineTo(e.p+dz[1]*sx,e.q1+dz[1]*sy);g.lineTo(e.p,e.q1)}else{g.moveTo(e.q0,e.p);g.lineTo(e.q1,e.p);g.lineTo(e.q1+dz[1]*sx,e.p+dz[1]*sy);g.lineTo(e.q0+dz[0]*sx,e.p+dz[0]*sy)}g.closePath()}g.fill('nonzero');g.restore()},'shadows');
 // feet and lips of the cuts
 deco(()=>{for(const e of T.E){const up=e.n>0?-1:1,hill=e.hi&&e.hi.rk==1,D=[Math.abs(e.zt[0]-e.zf[0]),Math.abs(e.zt[1]-e.zf[1])],at=(q,o,l,w,c)=>e.v?R(c,e.p+(up>0?o:-o-w),q,w,l):R(c,q,e.p+(up>0?o:-o-w),l,w),dn=(q,o,l,w,c)=>e.v?R(c,e.p+(up>0?-o-w:o),q,w,l):R(c,q,e.p+(up>0?-o-w:o),l,w);
   for(let q=e.q0;q<e.q1;q+=2){const u=(q-e.q0)/(e.q1-e.q0||1),dz=D[0]+(D[1]-D[0])*u;if(dz<9)continue;const h=k=>H_(q>>1,e.p,k),b=H_(q>>4,e.p,11);
    // the lower side: dark where wall and ground meet, crumbs
    dn(q,0,2,5,'rgba(40,32,38,.34)');dn(q,5,2,5,'rgba(40,32,38,.16)');if(dz>30&&h(12)<.16){const s=2+Math.floor(h(13)*h(14)*9),o=3+h(15)*22*(1-h(16)*.6);dn(q,o,s+1,s+1,'rgba(48,40,42,.4)');dn(q,o+1,s,s*.8,QRYGT[2+Math.floor(h(17)*5)]);dn(q,o+s*.6,s-1,1,QRYGT[6])}
    // the upper side: a lit, crumbling edge, short cracks into the ground
    if(e.hi&&e.hi.ramp)continue;at(q,0,2,2,b<.72?'rgba(255,252,242,'+(.45+h(28)*.35).toFixed(2)+')':'rgba(255,252,242,.18)');at(q,2,2,1+Math.floor(h(18)*2.4),'rgba(120,108,94,.42)');if(!hill&&h(19)<.035){let o=3,v=q;const l=8+h(20)*22;for(let k=0;k<l;k++){at(v,o,1,1,'rgba(76,66,58,.55)');o++;v+=Math.floor(H_(k,q,21)*3)-1}}if(h(22)<.05)at(q,5+h(23)*16,3+h(24)*3,2,h(25)<.5?'#efe9dd':'#a59b8c')}}},'edges');
 // the rim is marked: a yellow line that nobody renewed
 deco(()=>{for(const e of T.E){if(e.lo&&(e.lo.ramp||e.lo.rk==4)&&e.lo.rk!=4||e.hi&&(e.hi.ramp||e.hi.rk==1||e.hi.rk==4)||e.hi&&e.hi.z<-120)continue;const o=e.hi?26:30,up=e.n>0?-1:1;for(let q=e.q0+8;q<e.q1-8;q+=2){if(H_(q>>6,e.p,26)<.24||H_(q>>1,e.p,27)<.2)continue;const x=e.v?e.p+up*o:q,y=e.v?q:e.p+up*o;if(lvlTerrZ(T,x,y)!==(e.hi?e.hi.z:0))continue;R(e.hi?'rgba(232,178,42,.62)':'rgba(222,160,30,.8)',x,y,e.v?4:2,e.v?2:4)}}},'line');
 // iron treads, stone steps, wheel ruts on the ramps, the belt's bed
 deco(()=>{for(const a of T.A){if(!a.ramp)continue;const h=a.d=='e'||a.d=='w';if(a.k=='iron'){R('#5b5d62',a.x,a.y,a.w,a.h);for(let y=a.y;y<a.y+a.h;y+=4)for(let x=a.x;x<a.x+a.w;x+=6)R((x/6+y/4&1)?'#7c7f86':'#3f4146',x,y,5,2);const n=12,l=(h?a.w:a.h)/n;for(let i=0;i<n;i++){const q=(a.d=='e'||a.d=='s')?i*l+l-3:i*l;h?R('#eab83a',a.x+q,a.y,3,a.h):R('#eab83a',a.x,a.y+q,a.w,3)}}
   else if(a.k=='stone'){const n=9,l=(h?a.w:a.h)/n;for(let i=0;i<n;i++){const q0=i*l,ed=(a.d=='e'||a.d=='s')?q0+l-3:q0,bk=(a.d=='e'||a.d=='s')?q0:q0+l-5;h?(R('rgba(70,60,54,.26)',a.x+bk,a.y,5,a.h),R('rgba(255,252,242,.8)',a.x+ed,a.y,3,a.h)):(R('rgba(70,60,54,.26)',a.x,a.y+bk,a.w,5),R('rgba(255,252,242,.8)',a.x,a.y+ed,a.w,3));for(let k=0;k<7;k++)R('rgba(110,98,86,.4)',a.x+(h?q0+H_(i,k,31)*l:H_(i,k,31)*a.w),a.y+(h?H_(i,k,32)*a.h:q0+H_(i,k,32)*l),3,1)}}
   else if(a.k=='belt'){R('#2b2b31',a.x,a.y,a.w,a.h);h?(R('#e8b22a',a.x,a.y,a.w,7),R('#e8b22a',a.x,a.y+a.h-7,a.w,7)):(R('#e8b22a',a.x,a.y,7,a.h),R('#e8b22a',a.x+a.w-7,a.y,7,a.h))}}
  // tyre tracks where the trucks go
  const trk=(P,w)=>{for(const o of[-w,-w+15,w-15,w])for(let i=1;i<P.length;i++){const p=P[i-1],q=P[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]),ux=(q[0]-p[0])/l,uy=(q[1]-p[1])/l;for(let s=0;s<l;s+=5){const x=p[0]+ux*s-uy*o,y=p[1]+uy*s+ux*o;if(H_(x>>3,y>>3,33)<.2)continue;R('rgba(112,94,66,.24)',x-3,y-3,6,3);R('rgba(255,250,236,.22)',x-3,y,6,1)}}};
  trk([[600,1990],[1120,1996],[1352,1996]],33);trk([[2990,1590],[2760,1576],[2360,1576],[1850,1580]],33)},'slopes');
 // where the truck that goes over the edge comes down: old scars; under the nose: cracks in a ring
 deco(()=>{const ring=(x,y,r,n)=>{for(let i=0;i<150;i++){const a=H_(i,x,42)*6.283,o=Math.sqrt(H_(i,x,43))*r*.34,s=2+H_(i,x,44)*5;R('rgba(70,60,54,.3)',x+Math.cos(a)*o,y+Math.sin(a)*o*.85+1,s,2);R(QRYGT[2+Math.floor(H_(i,x,45)*5)],x+Math.cos(a)*o,y+Math.sin(a)*o*.85,s,2)}
   const crack=(X_,Y_,a,l,w)=>{for(let k=0;k<l;k+=3){const m=w*(1-k/l*.7);if(k%18<3)a+=(H_(k,Math.round(X_),37)-.5)*1.1;R('rgba(74,64,58,'+(.62*(1-k/l*.75)).toFixed(2)+')',X_,Y_,3,Math.max(1,m));R('rgba(255,254,248,.45)',X_,Y_+Math.max(1,m),3,1);X_+=Math.cos(a)*3;Y_+=Math.sin(a)*2.7;if(w>2&&k>12&&H_(k,Math.round(Y_),46)<.05)crack(X_,Y_,a+(H_(k,1,47)<.5?.8:-.8),l*.4,w*.6)}};
   for(let i=0;i<n;i++){const a=i/n*6.283+(H_(i,x,34)-.5)*.5;crack(x+Math.cos(a)*r*.2,y+Math.sin(a)*r*.18,a,r*(.55+H_(i,x,36)*.7),3)}};ring(1490,1996,100,9);ring(QRYNOSE[0],QRYNOSE[1],110,11);
  for(const[x,y]of QRYCH.map(q=>[q.x,q.y]))for(let i=0;i<220;i++){const a=H_(i,x,38)*6.283,o=H_(i,x,39)*H_(i,y,40)*150;R(i%4?'rgba(44,38,38,'+(.34*(1-o/160)).toFixed(2)+')':'#cbc2b4',x+Math.cos(a)*o,y+Math.sin(a)*o*.85,2+H_(i,x,41)*3,2)}},'scars');
 // the charges: a cable from each plunger box to its sticks, a ring of paint as far as it reaches; hatched ground where the trucks come to rest
 deco(()=>{for(const[i,q]of QRYCH.entries()){const[sx,sy]=qryStick(i),n=Math.ceil(Math.hypot(sx-q.px,sy-q.py)/2.4),z0=lvlTerrZ(T,q.x,q.y);for(let k=0;k<=n;k++){const u=k/n,b=Math.sin(u*3.1416),x=q.px+(sx-q.px)*u+Math.sin(u*9+i)*9*b,y=q.py+9+(sy-q.py-6)*u+Math.sin(u*6+i*2)*11*b;R('rgba(40,30,34,.38)',x+1,y+2,3,2);R(k%16<2?'#e8b22a':'#a83826',x,y,3,2)}
   const step=2.2/q.r;for(let a=0;a<6.2832;a+=step){const g=Math.floor(a/.17);if(H_(g,i,51)<.1||H_(Math.round(a*99),i,52)<.22)continue;const x=q.x+Math.cos(a)*q.r,y=q.y+Math.sin(a)*q.r*.96;if(Math.abs(lvlTerrZ(T,x,y)-z0)>2)continue;R(g%2?'rgba(206,58,38,.62)':'rgba(255,252,242,.66)',x-2,y-2,5,4)}}
  for(const q of QRYTD){const x0=q.e-116,y0=q.y-58,z0=lvlTerrZ(T,q.e,q.y);for(let y=0;y<116;y+=2)for(let x=0;x<232;x+=2){const e=x<5||y<5||x>226||y>110,h=(x+y)%30<7;if(!e&&!h||H_(x0+x,y0+y,53)<.3||H_((x0+x)>>4,(y0+y)>>4,54)<.16)continue;if(lvlTerrZ(T,x0+x,y0+y)!==z0)continue;R(e?'rgba(226,166,34,.72)':'rgba(226,166,34,.4)',x0+x,y0+y,2,2)}}
  g.save();g.textAlign='center';g.fillStyle='rgba(206,58,38,.6)';g.font='bold 15px monospace';g.fillText('MIND THE NOSE',QRYNOSE[0],QRYNOSE[1]+88);g.restore()},'charges')});
