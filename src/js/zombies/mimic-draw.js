//# zombies/mimic-draw.js — how the Helpful Stranger (type 54) looks: head and body are a survivor's own picture (chars/rig.js), left as it is; arms and legs are painted live, short while it pretends, twice as long when it hunts, its feet planted on the ground; a smile that never moves; a shadow that comes late and has the wrong arms (Dec 25, 2026)
// mimLook(ci): what a survivor is made of, read out of his own sheet: the row of his hips, colours of trousers, shoes, sleeves and skin, where his mouth is.
// mimPose(z, T): where everything is (feet's middle = 0, 0): from its state; mimBuild(z, pose, buffer) paints it; mimPaint(g, z, x, y) puts it into a picture (the game's, or the Cold Case's ice).
const MIMW=236,MIMH=204,MIMX=118,MIMY=156,MIMO=[36,24,26],MIML={},MIMHD=new Map();
// where the mouth is, by survivor: rows above the chin, and a step to the side when he looks at us (found by eye: tools/film/horrors.js, 'faces'); who is not in it is never copied: helmets, moustaches, the alien, the robot, Kirk
const MIMM={0:[4,0],3:[4,0],8:[4,0],9:[4,0],10:[4,0],13:[4,0],15:[4,0],20:[4,0],21:[4,0],22:[4,0],23:[4,0],24:[4,0],25:[4,0],26:[4,0],27:[4,0],28:[4,0]};
const mimLum=c=>.3*c[0]+.59*c[1]+.11*c[2],mimMix=(a,b,t)=>[0,1,2].map(i=>Math.round(a[i]+(b[i]-a[i])*t));
function mimLook(ci){const O=MIML[ci];if(O)return O;const D=crDef({ci}),img=D&&crImg(D,0);if(!img)return null;const J=D.j,[cw,ch]=J.cell,[ax,ay]=J.anchor,hip=ay-13,cx=Math.round(J.dir[2].cx);
 // the colours one sees most in a part of the front view, dark to light
 const pick=(x0,y0,x1,y1,n)=>{const M=new Map();for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=((2*ch+y)*img.w+x)*4;if(!img.d[i+3])continue;const c=[img.d[i],img.d[i+1],img.d[i+2]];if(mimLum(c)<34)continue;const k=c.join();M.set(k,[(M.get(k)||[0])[0]+1,c])}const L=[...M.values()].sort((a,b)=>b[0]-a[0]).slice(0,n).map(q=>q[1]).sort((a,b)=>mimLum(a)-mimLum(b));return L.length?L:[[70,70,76]]};
 const sh=(L,k)=>({m:L[L.length>>1],l:L.length>1?L[L.length-1]:mimMix(L[0],[255,255,255],.2),d:L.length>2?L[0]:mimMix(L[L.length>>1],[0,0,0],.3),o:MIMO}),A=D.arm,H=D.hand;
 return MIML[ci]={D,J,img,cw,ch,ax,ay,hip,pants:sh(pick(cx-6,ay-11,cx+6,ay-6,5)),shoe:sh(pick(cx-7,ay-4,cx+7,ay-1,4)),slv:{m:A.m,l:A.l,d:A.fm,o:MIMO},skin:{m:H,l:mimMix(H,[255,255,255],.25),d:D.handD,o:MIMO},
  // what has grown is paler than what was there before
  grow:{m:mimMix(H,[176,182,170],.45),l:mimMix(H,[222,224,208],.5),d:mimMix(D.handD,[96,98,100],.45),o:MIMO}}}
// ---------- the smile: put over his own mouth, the same in every picture ----------
const MIMSM=['o.......o','owWwWwWwo','.ooooooo.'],MIMSS=['o.....o','owWwWwo','.ooooo.'],MIMSE=['....o','wWwo.','ooo..'],MIMSC={o:[58,18,24],w:[250,248,238],W:[214,208,190]};
function mimSmile(b,L,ci,d,ox,oy){const M=MIMM[ci]||[4,0],Dg=L.J.dir[d];if(d>4)return;const S=d==2?MIMSM:d==1||d==3?MIMSS:MIMSE,w=S[0].length,fl=d>2,cx=Dg.cx-.5+(d==2?M[1]:d==1?2:d==3?-2:d==0?4:-4),x0=Math.round(cx-(w-1)/2),y0=L.D.head-M[0];
 for(let j=0;j<S.length;j++)for(let i=0;i<w;i++){const c=MIMSC[S[j][fl?w-1-i:i]];if(c)pxSet(b,ox+x0+i,oy+y0+j,c)}}
// his head, turned by q × 10 degrees about the neck (kept: turning a picture is dear)
function mimHead(L,ci,d,q){const k=ci+'|'+d+'|'+q;let E=MIMHD.get(k);if(E)return E;const h=L.D.head+2,s=pxNew(L.cw,h),px=Math.round(L.J.dir[d].cx-.5);pxBlit(s,L.img,0,d*L.ch,L.cw,h,0,0);mimSmile(s,L,ci,d,0,0);E=q?{b:pxRot(s,q*Math.PI/18,px,h-3,34),r:34}:{b:s,r:0};E.px=px;E.h=h;if(MIMHD.size>120)MIMHD.clear();MIMHD.set(k,E);return E}
// ---------- where everything is ----------
// two bones from S to H (screen px): the joint above (up 1) or below the straight line, outwards by side
function mimIK(S,H,u,l,up,side){let dx=H[0]-S[0],dy=H[1]-S[1],d=Math.hypot(dx,dy)||1e-6;if(d>=u+l-.2)return[S[0]+dx*u/(u+l),S[1]+dy*u/(u+l)];if(d<Math.abs(u-l)+.5)d=Math.abs(u-l)+.5;const a=(u*u-l*l+d*d)/(2*d),h=Math.sqrt(Math.max(0,u*u-a*a)),mx=S[0]+dx*a/d,my=S[1]+dy*a/d,n=[-dy/d,dx/d],E1=[mx+n[0]*h,my+n[1]*h],E2=[mx-n[0]*h,my-n[1]*h],sc=E=>(up?-1:1)*E[1]+.7*side*E[0];return sc(E1)>=sc(E2)?E1:E2}
const mimE=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
// it does not grow evenly: in jerks, one joint after the other
const mimJerk=(u,n)=>{const q=u*n,i=Math.floor(q),f=q-i;return Math.min(1,(i+mimE(Math.min(1,f*2.6)))/n)};
function mimPose(z,late){const A=z.mi,N=HRRN.mim,now=performance.now()/1000,ha=late?late.ha:z.ha||0,d=((Math.round(ha/(Math.PI/4))%8)+8)%8,th=d*Math.PI/4,R=[-Math.sin(th),Math.cos(th)*.5],F=[Math.cos(th),Math.sin(th)],p={d,R,F,g:0,hip:13,tilt:0,arms:[],legs:[],own:1,lx:0,ly:0},wv=late?late.wv:A.wv,st=A.st,L=mimLook(A.ci);if(!L)return null;
 const sh=s=>{const Dg=L.J.dir[d];return[Dg.cx-L.ax+s*Dg.half*R[0]+p.lx,-p.hip-(L.hip-Dg.shoulderY)+s*Dg.half*R[1]*.5+1+p.ly]};
 if(st=='sit'||st=='hello'){const sit=A.sit,k=st=='hello'?mimE(A.t/N.hold):0;p.tilt=st=='hello'?Math.round(k*3)*(A.sd||1):0;
  if(sit){p.hip=2;p.own=0;for(const s of[1,-1]){const hurt=s==(A.sd||1);p.legs.push({s,H:[s*3*R[0],-p.hip-1+s*2*R[1]],T:[F[0]*(hurt?16:12)+s*4*R[0],F[1]*(hurt?9:6)+s*4*R[1]+1],K:hurt?null:[F[0]*8+s*5*R[0],F[1]*3+s*4*R[1]-8],g:0,shoe:1})}}
  // one arm waves, the same three beats every time; the other hand lies on the leg that hurts
  const w=(now*2.2)%1,sw=w<.5?1:-1;for(const s of[1,-1]){const S=sh(s),u=wv>0&&s==-(A.sd||1);p.arms.push({s,S,T:u?[S[0]+s*7*R[0]+(Math.abs(R[0])>.4?s:1)*2+sw*3.4,S[1]-11]:sit?[F[0]*8+s*3*R[0],-4+F[1]*3+s*3*R[1]]:[S[0]+s*1.6,S[1]+9.6],g:late?.55:0,up:u})}return p}
 if(st=='dead'){const u=Math.min(1,A.t/.5),e=u*u,g=Math.max(A.g0||0,.5*Math.min(1,A.t*3)),bo=A.t>.5&&A.t<.75?Math.sin((A.t-.5)/.25*Math.PI)*2.5:0,h0=A.h0||13;p.g=g;p.own=0;p.hip=h0+(1.5-h0)*e+bo;p.tilt=Math.round((A.sd||1)*(1+3*e));p.lx=F[0]*3*e;const tw=A.t>.9&&A.t<2.2?Math.sin(A.t*31)*Math.max(0,1-(A.t-.9)/1.3):0;
  for(const s of[1,-1]){const x=s*(R[0]||.35),T=[x*(8+17*e*g)+F[0]*6,s*R[1]*8+(s>0?5:1)*e+F[1]*5*e];p.legs.push({s,H:[s*3.4*R[0],-p.hip+s*3*R[1]],T,K:[T[0]*.55+s*2,(T[1]-p.hip)*.5-10*g*(1-e*.75)],g,shoe:1});const S=sh(s);p.arms.push({s,S,T:[S[0]+x*(12+22*g*e)+tw*(s==(A.ar||1)?2:0),S[1]+(9+20*g)*(1-e)+(6-S[1]+s*4)*e+tw],g,grab:0})}return p}
 // unfolded: how far (0 … 1), the hips high, the body bent forward over long legs
 const u=st=='unf'?A.t/N.unf:1,gl=st=='unf'?mimJerk((u-.08)/.6,4):1,ga=st=='unf'?mimJerk((u-.3)/.7,5):1,h0=A.sit?2:13,mv=Math.min(1,(z.hv_||0)/150),bob=Math.sin((z.hwp||0)/15)*2*mv;
 p.g=Math.max(gl,ga);p.own=0;p.hip=h0+(35-h0)*gl+bob+(st=='rest'?-4:0)+(st=='unf'?0:Math.sin(now*2.1+(z.ph||0))*.8);p.lx=F[0]*(3+6*mv)*gl;p.ly=(2+3*mv)*gl+F[1]*2*gl;p.tilt=st=='unf'?Math.round((A.sd||1)*(3-5*u)):st=='hold'?0:Math.round(Math.sin(now*1.7+(z.ph||0))*2.2);
 const G=A.feet;for(const s of[1,-1]){const f=G&&G[s>0?0:1],T=f?[f.x-z.x,f.y-z.y-(f.l||0)]:[s*7*R[0],s*7*R[1]];p.legs.push({s,H:[s*3.4*R[0]+p.lx*.35,-p.hip+s*3*R[1]],T:st=='unf'?[T[0]*gl+(1-gl)*F[0]*10,T[1]*gl]:T,g:gl,shoe:1})}
 for(const s of[1,-1]){const S=sh(s),sw=Math.sin((z.hwp||0)/15+(s>0?0:Math.PI))*mv,main=s==(A.ar||1);let T=[S[0]*1.35+F[0]*(12+10*sw)+s*13*R[0],S[1]+34-5*mv+F[1]*(7+6*sw)+s*3*R[1]-4*Math.abs(sw)],w=0;
  if(st=='unf')T=[S[0]+(T[0]-S[0])*ga+s*(1-ga),S[1]+9+(T[1]-S[1]-9)*ga];
  if(st=='reach'){const k=A.t/N.wind;if(!A.hit){const b=mimE(k*1.3);T=main?[S[0]-F[0]*16*b+s*9*R[0]*b+F[0]*8*(1-b),S[1]+16*(1-b)-24*b-F[1]*6*b]:[S[0]+F[0]*16,S[1]+20+F[1]*10]}else{const e=Math.min(1,(A.t-N.wind)/.07)*(A.t>N.wind+.2?Math.max(0,1-(A.t-N.wind-.2)/.25):1);T=main?[S[0]+(F0(z)[0]*N.arm-S[0])*e,S[1]+(F0(z)[1]*N.arm-8-S[1])*e]:[S[0]-F[0]*8,S[1]+18];w=main?e:0}}
  if(st=='hold'&&A.p){const q=[A.p.x-z.x,A.p.y-z.y-6];T=[q[0]+s*7*Math.abs(R[0])+(Math.abs(R[0])<.4?s*2:0),q[1]-4+s*4*R[1]];w=.3}
  if(st=='rest')T=[S[0]*1.8+s*14*R[0],S[1]+26];p.arms.push({s,S,T,g:ga,grab:st=='reach'||st=='hold',w})}
 return p}
const F0=z=>[Math.cos(z.ha),Math.sin(z.ha)];
// ---------- painting ----------
// a limb: his own clothes as far as they reach, what has grown out of them below, a joint one sees
function mimLimb(b,ox,oy,S,J,T,g,cloth,skin,r,cl){const o=q=>[ox+q[0],oy+q[1]],a=o(S),k=o(J),t=o(T);if(g<.12){pxLimb(b,[a,k,t],r,cloth);return}
 pxLimb(b,[a,k,t],r-.35,skin);pxLimb(b,[k,[k[0]+.01,k[1]]],r,{m:skin.m,l:skin.l,d:skin.d});const e=[a[0]+(k[0]-a[0])*cl,a[1]+(k[1]-a[1])*cl];pxLimb(b,[a,e],r+.45,cloth)}
function mimShoe(b,ox,oy,T,F,C){const x=Math.round(ox+T[0]+F[0]*1.6-2.5),y=Math.round(oy+T[1]-3),t=pxNew(9,7);for(let j=0;j<3;j++)for(let i=0;i<5+(Math.abs(F[0])>.5?1:0);i++)pxSet(t,1+i,2+j,j==0?C.l:j==1?C.m:C.d);pxOutline(t,MIMO);pxBlit(b,t,0,0,9,7,x-1,y-1)}
// a hand: small and human while it pretends; later a palm and four long fingers that open towards what it wants
function mimHand(b,ox,oy,A,E,L){const x=ox+A.T[0],y=oy+A.T[1];if(A.g<.3){const hx=Math.floor(x-.5),hy=Math.floor(y-.5),t=pxNew(6,6);for(const[i,j,c]of[[0,0,L.skin.m],[1,0,L.skin.m],[0,1,L.skin.d],[1,1,L.skin.m]])pxSet(t,2+i,2+j,c);if(A.up){pxSet(t,2,1,L.skin.m);pxSet(t,3,1,L.skin.m)}pxOutline(t,MIMO);pxBlit(b,t,0,0,6,6,hx-2,hy-2);return}
 const a=Math.atan2(A.T[1]-E[1],A.T[0]-E[0]),op=A.grab?.5:.2,l=(A.grab?8:7)*A.g,C=L.grow;for(let i=0;i<4;i++){const q=a+(i-1.5)*op,k=[x+Math.cos(q)*l*.55,y+Math.sin(q)*l*.55],t=[x+Math.cos(q+(i-1.5)*(A.grab?-.32:-.1))*l,y+Math.sin(q+(i-1.5)*(A.grab?-.32:-.1))*l+(A.grab?0:1.6)];pxLimb(b,[[x,y],k,t],.62,{m:C.m,l:C.l,d:C.d,o:MIMO});pxSet(b,Math.floor(t[0]),Math.floor(t[1]),[40,30,34])}pxLimb(b,[[x-Math.cos(a),y-Math.sin(a)],[x+Math.cos(a)*1.4,y+Math.sin(a)*1.4]],1.9,{m:C.m,l:C.l,d:C.d,o:MIMO})}
function mimBuild(z,p,b){const L=mimLook(z.mi.ci),ci=z.mi.ci,ox=MIMX,oy=MIMY,d=p.d;pxClear(b);
 const leg=q=>{const g=q.g,l=7+15.5*g,K=q.K||mimIK(q.H,q.T,l,l-.6,g>.5||z.mi.sit&&g<.2,q.s*Math.sign(p.R[0]||1));mimLimb(b,ox,oy,q.H,K,q.T,g,L.pants,L.grow,2.1,.72);mimShoe(b,ox,oy,q.T,p.F,L.shoe)},
  arm=q=>{const u=L.D.arm.up+(19-L.D.arm.up)*q.g,l=L.D.arm.lo+(20-L.D.arm.lo)*q.g,D=Math.hypot(q.T[0]-q.S[0],q.T[1]-q.S[1]),k=D>u+l?D/(u+l):1,E=k>1?[q.S[0]+(q.T[0]-q.S[0])*.5,q.S[1]+(q.T[1]-q.S[1])*.5+3]:mimIK(q.S,q.T,u,l,q.up,q.s*Math.sign(p.R[0]||1));mimLimb(b,ox,oy,q.S,E,q.T,q.g,L.slv,L.grow,1.55,k>1?.4:.62);mimHand(b,ox,oy,q,E,L)},
  far=(a,c)=>a.s*p.R[1]-c.s*p.R[1]||a.s-c.s,back=d>4;
 p.legs.sort(far);p.arms.sort(far);const X0=ox-L.ax+Math.round(p.lx),Y0=oy-Math.round(p.hip)-L.hip+Math.round(p.ly);
 if(p.own){}else for(const q of p.legs)leg(q);
 const behind=q=>back||q.s*p.R[1]<-.2;for(const q of p.arms)if(behind(q)&&!(q.grab&&!back))arm(q);
 // his own picture: the body down to the hips (all of it while he stands as he was), then the head, turned a little
 pxBlit(b,L.img,0,d*L.ch+L.D.head+1,L.cw,(p.own?L.ch:L.hip+1)-L.D.head-1,X0,Y0+L.D.head+1);
 if(!p.own&&p.g>.2){const t=L.J.dir[d],w=Math.round(t.half);for(let i=-w+1;i<w;i++)pxSet(b,X0+Math.round(t.cx-.5)+i,Y0+L.hip+1,MIMO)}
 const H=mimHead(L,ci,d,p.tilt);if(H.r)pxBlit(b,H.b,0,0,H.b.w,H.b.h,X0+H.px-H.r,Y0+H.h-3-H.r);else pxBlit(b,H.b,0,0,H.b.w,H.b.h,X0,Y0);
 for(const q of p.arms)if(!behind(q)||q.grab&&!back)arm(q);return b}
// one picture for each, painted once a frame (its feet are planted, so that a hunting one needs every frame; the sitting one 20, a shadow 15 a second); late: the one for the shadow
let MIMB=null;
function mimCanvas(z,late){const A=z.mi,k=late?'cs':'cv',now=performance.now();if(!A[k]){if(typeof document=='undefined')return null;const c=document.createElement('canvas');c.width=MIMW;c.height=MIMH;A[k]=c;A[k+'g']=c.getContext('2d')}const g=A[k+'g'];if(!g||!g.createImageData)return null;if(A[k+'t']===now||A[k+'z']===A.st&&now-A[k+'t']<(late?66:A.st=='sit'||A.st=='hello'?50:0)||A.st=='dead'&&A.t>2.4&&A.dn==k)return A[k];A[k+'z']=A.st;if(A.st=='dead'&&A.t>2.4)A.dn=k;A[k+'t']=now;
 const p=mimPose(z,late);if(!p)return null;if(!late)z._mtop=p.hip+(mimLook(A.ci).hip||30)-p.ly-12;if(!MIMB)MIMB=pxNew(MIMW,MIMH);mimBuild(z,p,MIMB);const im=A.im||(A.im=g.createImageData(MIMW,MIMH));im.data.set(MIMB.d);if(late){const e=im.data;for(let i=0;i<e.length;i+=4)if(e[i+3]){e[i]=10;e[i+1]=7;e[i+2]=16}}g.putImageData(im,0,0);return A[k]}
function mimPaint(g,z,x,y){const c=mimCanvas(z);if(!c)return 0;g.imageSmoothingEnabled=false;g.drawImage(c,Math.round(x)-MIMX,Math.round(y)-MIMY);return 1}
// ---------- its feet: planted where they are until the body has gone too far; then one after the other steps ahead of it ----------
function mimGait(z,dt){const A=z.mi,c=Math.cos(z.ha),s=Math.sin(z.ha),v=z.hv_||0,vx=v>4&&z.mva!=null?Math.cos(z.mva)*v:0,vy=v>4&&z.mva!=null?Math.sin(z.mva)*v:0;
 if(!A.feet)A.feet=[1,-1].map(q=>({s:q,x:z.x-s*7*q,y:z.y+c*5*q,l:0}));const [a,b]=A.feet;
 for(const f of A.feet){if(f.u!=null){f.u+=dt/.12;const u=Math.min(1,f.u),e=mimE(u);f.x=f.x0+(f.x1-f.x0)*e;f.y=f.y0+(f.y1-f.y0)*e;f.l=Math.sin(Math.PI*u)*9;if(u>=1){f.u=null;f.l=0;if(v>60&&Math.random()<.7)sfx('mimstep',f.x,f.y,.5,.04)}continue}
  const o=f===a?b:a,ix=z.x-s*8*f.s+vx*.1,iy=z.y+c*6*f.s+vy*.1,d=Math.hypot(f.x-ix,f.y-iy);if(d>90){f.x=ix;f.y=iy;continue}if(d>(v>30?19:7)&&(o.u==null||o.u>.55)){f.u=0;f.x0=f.x;f.y0=f.y;f.x1=ix+vx*.09;f.y1=iy+vy*.09}}}
Object.assign(SF,{mimstep:(t,d)=>{noise(t,.03,.16,d,'bandpass',1900,900,2);osc('sine',120,70,t,.04,.14,d);return .06}});
// ---------- into the game's drawing ----------
HRRP.mim=(z,d0)=>{const A=z.mi;if(A.ci==null)A.ci=mimWho();hrrWalked(z);const x=z.x+(z.hfl>0?z.hfx*2:0),y=z.y+15+(z.hfl>0?z.hfy*1.2:0),w=A.st=='sit'&&A.sit?13:9;X.fillStyle='rgba(0,0,0,.28)';X.beginPath();X.ellipse(z.x,z.y+15,w,3.6,0,0,7);X.fill();if(!mimPaint(X,z,x,y-(z.alt||0)))d0(z)};
// its shadow is late, by half a second, and its arms are too long
function mimLate(z,dt){const A=z.mi,L=A.lt_||(A.lt_=[]);A.lq=(A.lq||0)+dt;L.push([A.lq,z.ha,A.wv>0?1:0]);while(L.length>1&&L[1][0]<A.lq-.5)L.shift()}
{const c0=csZ;csZ=function(S,z,T){if(!z||!z.mi)return c0.apply(this,arguments);if(z.ri>0&&!z._rd)return;const A=z.mi,q=A.lt_&&A.lt_[0],c=mimCanvas(z,{ha:q?q[1]:z.ha,wv:q?q[2]:0});if(!c)return;const y=z.y+15;S=csAt(S,z.x,y,z);X.save();csOn(S,Math.round(z.x),Math.round(y));X.imageSmoothingEnabled=false;X.drawImage(c,-MIMX,-MIMY);X.restore()}}
