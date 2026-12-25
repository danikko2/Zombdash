//# world/s5-throat-6.js — Iron Throat (map 27), sixth part: what lives in it: power and machines as the raid wants them, the light on walls and doors, the guide lines that glow, soldiers in uniform (Dec 25, 2026)
// ================= power and machines =================
// how far a machine runs (0 … 1). Without a raid (Free Play, the Workshop) everything runs. IRTRUN: set by hand for pictures and tests ({r1: .5})
let IRTRUN=null;
function irtRun(k){if(IRTRUN&&IRTRUN[k]!=null)return IRTRUN[k];const R=typeof raidE=='function'?raidE():null;if(!R)return 1;if(k=='pump')return raidHas('pumps')?1:0;const r=typeof raidReactor=='function'?raidReactor(k):null;return r?r.st=='on'?1:r.st=='run'?.25+.75*r.k:0:1}
// has a lamp at this place light? (a room nobody has looked into has none: the raid turns the light itself off, this is the lamp one sees)
const irtPw=(x,y)=>{const R=typeof raidE=='function'?raidE():null;if(!R||typeof raidZoneAt!='function')return 1;const z=raidZoneAt(x,y)||raidZoneAt(x,y,16);return !z||z.on==null||z.on?1:0};
// (irtr2: the light out of the shaft; irtred: emergency lamps, out once the reactor runs)
// lights that go with a machine: the reactor's blue, the Lung's chopped glow
{const n0=cmLtNow;cmLtNow=function(s,t,st){if(s.f=='irtr1')return st?1:irtRun('r1')*(.82+.18*Math.sin(t*9)*Math.sin(t*5.3));if(s.f=='irtr2')return st?1:(.46+.54*irtRun('r2'))*(.95+.05*Math.sin(t*3.1));if(s.f=='irton2')return st?1:Math.max(0,irtRun('r2')*1.4-.4)*(.96+.04*Math.sin(t*2.1+s.ph));{const m=/^irt([gx])([12])$/.exec(s.f||'');if(m){const o=st?0:irtRun('r'+m[2])>=1?1:0;return m[1]=='g'?o:(1-o)*(.7+.3*Math.sin(t*1.7+(+m[2])*2))}}if(s.f=='irtred')return st?0:Math.max(0,1-irtRun(s.rk2||'r2')*1.4)*(.75+.25*Math.sin(t*2.2+s.ph));if(s.f=='irtfan')return .72+.28*Math.sin(t*1.9*7+s.ph);return n0.apply(this,arguments)}}

// ================= the light on what stands =================
// Every side of a wall shows the light on the floor at its foot. What each lamp gives to each side is worked out once; how bright the lamps are now is asked every frame, for in a raid they go on room by room.
// Doors in the walls (raid's) are lit the same way: shut, they show the light of the room they are seen from, and not of the dark one behind them
const IRTWLN=22;   // px between two places at which a side asks for its light
function irtProf(s,L){if(s._iz&&s._izL===L)return s._iz;s._izL=L;const hz=Math.abs(s.bx-s.ax)>=Math.abs(s.by-s.ay),lo=hz?s.ax:s.ay,hi=hz?s.bx:s.by,n=Math.max(2,Math.min(30,Math.ceil((hi-lo)/IRTWLN)+1)),W_=[];
 for(const l of L){if(l.pl||l.cw)continue;const w=new Float32Array(n);let any=0;for(let i=0;i<n;i++){const u=lo+(hi-lo)*cl(i/(n-1),.02,.98),x=(hz?u:s.ax)+s.nx*5,y=(hz?s.ay:u)+s.ny*5;let g=0;if(l.rect){const[a,b,c,d]=l.rect;g=x>a-14&&x<a+c+14&&y>b-14&&y<b+d+14?1:0}else{const d=Math.hypot(l.x-x,l.y-y);if(d<l.r&&((l.x-s.ax)*s.nx+(l.y-s.ay)*s.ny>.5)){g=zgFall(d/l.r);if(g>0&&l.vis&&l.vis.length&&d>6&&!mnInPoly(l.vis,x+(l.x-x)*Math.min(.4,8/d),y+(l.y-y)*Math.min(.4,8/d)))g=0}}if(g>0){w[i]=g;any=1}}if(any)W_.push({l,w,C:cmLtRGB(l.c).map(x=>x+(255-x)*.45)})}
 return s._iz={hz,lo,hi,n,W:W_,sg:null,st:null,mx:(s.ax+s.bx)/2+s.nx*12,my:(s.ay+s.by)/2+s.ny*12}}
let IRTSIG=0;
function irtLightAt(Z,k,t,now,A){if(Z.sg!==IRTSIG){Z.sg=IRTSIG;const st=Z.st||(Z.st=new Float32Array(Z.n*3));st.fill(0);Z.dy=[];for(const e of Z.W){if(e.l.f&&e.l.f!='look'){Z.dy.push(e);continue}const a=Math.min(1,k*e.l.i*1.15);if(a<=0)continue;for(let i=0;i<Z.n;i++)for(let j=0;j<3;j++)st[i*3+j]+=e.w[i]*a*e.C[j]}}
 const al=typeof raidAlarmOn=='function'&&raidAlarmOn(Z.mx,Z.my)?.34+.3*Math.sin(t*6.8+Z.mx*.013):0,C=[];for(let i=0;i<Z.n;i++){let r=A[0]+Z.st[i*3],g=A[1]+Z.st[i*3+1],b=A[2]+Z.st[i*3+2];for(const e of Z.dy){if(!(e.w[i]>0)||!(e.l.i>0))continue;let z=now.get(e.l);if(z==null)now.set(e.l,z=cmLtNow(e.l,t,0));if(z<=0)continue;const v=e.w[i]*Math.min(1,k*e.l.i*z*1.15);r+=v*e.C[0];g+=v*e.C[1];b+=v*e.C[2]}if(al>0){r+=230*al;g+=34*al;b+=24*al}C.push([r,g,b])}return C}
const irtCss=c=>'rgb('+Math.min(255,c[0]|0)+','+Math.min(255,c[1]|0)+','+Math.min(255,c[2]|0)+')';
function irtWallLight(q,k,amb,t){const V=HS.PV,pr=V&&V.PR,T=HS.LT;if(!V||!V.FS||!pr||!T||!hwCan())return;const A=(/(\d+),\s*(\d+),\s*(\d+)/.exec(amb)||[0,52,54,63]).slice(1).map(Number),now=new Map(),L=T.L;{let s=0;for(let i=0;i<L.length;i++)s+=(L[i].i||0)*(1+i%89);IRTSIG=Math.round(s*1000)}
 const poly=P=>{q.beginPath();q.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)q.lineTo(P[i][0],P[i][1]);q.closePath()},BM=typeof zgBeams=='function'?zgBeams():null;void BM;
 const face=(s,h0,h1,al)=>{const Z=irtProf(s,L),C=irtLightAt(Z,k,t,now,A),{hz,lo,hi,n}=Z,P=(u,h)=>hz?pr(u,s.ay,h):pr(s.ax,u,h),av=[0,0,0];for(const c of C)for(let j=0;j<3;j++)av[j]+=c[j]/n;poly([P(lo,h0),P(hi,h0),P(hi,h1),P(lo,h1)]);q.globalAlpha=al;let same=1;for(const c of C)for(let j=0;j<3;j++)if(Math.abs(c[j]-C[0][j])>6)same=0;if(same)q.fillStyle=irtCss(av);else{const a=P(lo,50),b=P(hi,50),G=q.createLinearGradient(a[0],a[1],b[0],b[1]);C.forEach((c,i)=>G.addColorStop(i/(n-1),irtCss(c)));q.fillStyle=G}q.fill();
  // a lamp in a shade lights downward: the wall grows darker toward its top
  if(h1-h0>50){const a=P((lo+hi)/2,h0+46),b=P((lo+hi)/2,h1),G=q.createLinearGradient(a[0],a[1],b[0],b[1]),c=A.map(v=>v*.8|0).join();G.addColorStop(0,'rgba('+c+',0)');G.addColorStop(1,'rgba('+c+',.42)');q.fillStyle=G;q.fill()}return av};
 let lw=null,la=[0,0,0];for(const f of V.FS){const w=f.w,al=w.al==null?1:w.al;if(f.cap){const z=lw===w?la:A,c=[0,1,2].map(j=>A[j]*.86+14+z[j]*.24);poly([pr(w.x0,w.y0,w.H),pr(w.x1,w.y0,w.H),pr(w.x1,w.y1,w.H),pr(w.x0,w.y1,w.H)]);q.globalAlpha=al;q.fillStyle=irtCss(c);q.fill();continue}if(w.s=='irtglass'||w.s=='irtbars'){lw=w;la=A;continue}const av=face(f.s,w.walk?80:0,w.H,al);if(lw!==w){lw=w;la=av}else la=la.map((v,j)=>Math.max(v,av[j]))}
 // the doors
 if(typeof raidDoors=='function'){const c={x:cam.x+W/2,y:cam.y+pvViewH()/2+PVK},x0=cam.x-160,x1=cam.x+W+160,y0=cam.y-160,y1=cam.y+pvViewH()+200;for(const D of raidDoors()){if(D.x<x0||D.x>x1||D.y<y0||D.y>y1||D.smash)continue;const h=D.w/2+8,t2=D.wt/2+8,S_=D._is||(D._is=D.hz?[{ax:D.x-h,ay:D.y+t2,bx:D.x+h,by:D.y+t2,nx:0,ny:1}]:[{ax:D.x-t2,ay:D.y-h,bx:D.x-t2,by:D.y+h,nx:-1,ny:0},{ax:D.x+t2,ay:D.y-h,bx:D.x+t2,by:D.y+h,nx:1,ny:0}]);for(const s of S_){if(s.nx<0&&!(c.x<s.ax)||s.nx>0&&!(c.x>s.ax))continue;face(s,D.k>.6?80:0,104,1)}}}
 q.globalAlpha=1}
CMLWALL[IRTID]=function(q,k,amb,t){irtWallLight(q,k,amb,t);for(const f of IRTWLT)try{f(q,k,amb,t)}catch(e){irtSay('wall light',e)}};

// ================= the guide lines glow =================
// phosphorus in the paint: drawn once more over the dark, faint; the colour of the task a little stronger (irtTask: r y g b)
let IRTGC=null;
const irtTask=()=>{const R=typeof raidE=='function'?raidE():null;if(!R)return null;return !raidHas('r1')?'r':!raidHas('motor')?'y':!raidHas('r2')?'r':'b'};
IRTMKS.push((V,d)=>{V.IGL=(d.paths||[]).filter(p=>p.p=='irtline').map(o=>{const P=cmPathSm(o);return{P,w:o.w||8,c:po(o,'c','r'),bb:cmPolyBB(P)}})});
{const g0=dpGlow;dpGlow=function(){g0.apply(this,arguments);const V=HS&&HS.PV;if(!V||!V.IGL||V.z||!HS.LT||!X||!X.save||mode=='menu')return;const x0=cam.x,y0=cam.y,x1=x0+W,y1=y0+pvViewH(),k=irtTask(),t=irtT();X.save();try{X.globalCompositeOperation='lighter';X.lineJoin='round';for(const l of V.IGL){const b=l.bb;if(b.x1<x0||b.x0>x1||b.y1<y0||b.y0>y1)continue;const on=l.c===k;X.strokeStyle=IRTLC[l.c]||'#fff';
   for(let i=1;i<l.P.length;i++){const p=l.P[i-1],q=l.P[i];if(Math.max(p[0],q[0])<x0||Math.min(p[0],q[0])>x1||Math.max(p[1],q[1])<y0||Math.min(p[1],q[1])>y1)continue;if(typeof raidZoneAt=='function'&&raidE()){const z=raidZoneAt((p[0]+q[0])/2,(p[1]+q[1])/2);if(z&&!z.sn)continue}X.globalAlpha=on?.30:.13;X.lineWidth=l.w;X.beginPath();X.moveTo(p[0],p[1]);X.lineTo(q[0],q[1]);X.stroke();
    if(on){const L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(L/170));X.globalAlpha=.5;for(let j=0;j<n;j++){const u=((t*.5+j)/n)%1,x=p[0]+(q[0]-p[0])*u,y=p[1]+(q[1]-p[1])*u;X.beginPath();X.arc(x,y,l.w*.62,0,7);X.fillStyle=X.strokeStyle;X.fill()}}}}}catch(e){irtSay('lines',e)}finally{X.restore()}}}
