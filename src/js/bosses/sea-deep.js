//# bosses/sea-deep.js — the ocean fight (bosses/sea.js): he vanishes. No sail, no shadow, no echo, the music gone; the sea goes on as it was and gives nothing away. Then a trail of bubbles from somewhere, and he comes straight up out of the water beside the boat and falls across her: whoever is not holding on goes overboard (Dec 24, 2026)
// ---------- he vanishes, and then one great blow ----------
// The owner: "all of a sudden Gil goes under the water and then the water gets still for a minute … it's still the ocean, so the ocean's rough, but like there's no movement for like where he is. So now players don't
// know where it is. And they got to just kind of look around, and then all of a sudden he'll kind of come up and do one big attack and try to knock everybody off the boat."
// A.s 0 he goes down head first, all of him in an arch, the fluke last; 1 nothing (SEAC.dpQ seconds at least); 2 bubbles come from the edge of the picture toward her (dpB); 3 the place is fixed, the water darkens and
// boils there, and now the warning (dpW); 4 up; 5 he towers over them; 6 he falls; 7 he lies across her (or, if she is not there any more, flat on the water: dazed); 8 back into the sea.
// Steered clear of: nothing, and he is open for long (dpS). In the wheelhouse: shaken (dpH). On deck: overboard, all of them (dpD). SEA.qt: how quiet it is (0 … 1): sound and picture follow it (sea-scene.js, sea-show.js)
const SEADPU=-120,SEADPR=330,SEADPH=260,SEADPT=[.40,.36,.42];   // (where along her he means to come up; how much of him stands out of the water; so near the place she must be to be struck; seconds up, towering, falling)
const seaGoneQ=()=>{const A=SEA&&SEA.G&&SEA.G.A;return!!(A&&A.k=='deep'&&(A.s==1||A.s==2))};
// his body along a curve from the nape to a place at the water, and from there straight down (G.tw: B that place, on the sea)
function seaTower(G,S){const B=G.tw.B,H=G.hd,f=seaFrame(H.yaw,H.pit,H.rol||0),a=S[0],l=Math.hypot(a[0]-B[0],a[1]-B[1],a[2]-B[2])*.95,P_=[a];for(let i=1;i<=26;i++)P_.push(seaHerm(a,[-f.F[0]*l,-f.F[1]*l,-f.F[2]*l],B,[0,0,-l],i/26)[0]);P_.push([B[0],B[1],B[2]-700]);let k=1,cur=a;for(let i=1;i<S.length;i++){let left=SEABL;while(k<P_.length){const d=svl(svd(P_[k],cur));if(d>=left){cur=svm(cur,P_[k],left/(d||1));break}left-=d;cur=P_[k++]}S[i]=[cur[0],cur[1],cur[2]]}}
SEAK.deep={b(G,A){G.dpA=G.t;A.sd=0;A.Q=SEAC.dpQ+Math.random()*SEAC.dpR;A.T0=0},
 u(G,A,dt){const E=SEA,C=SEAC,b=E.b,H=G.hd;
  if(A.s==0&&!A.dv){// (from far out he comes near first, so that everybody sees him go; then along her side and down)
   const f=seaFi(G),d=Math.hypot(G.x-E.sx,G.y-E.sy),r=seaExt(f)+170;A.T0+=dt;if(A.T0<2.6&&(d>r+130||G.h<SEACR-50)){const g=f+(seaTurn(f,G.a)>=0?1:-1)*.5,q=seaExt(g)+170;seaSwimBy(G,dt,{x:E.sx+Math.cos(g)*q,y:E.sy+Math.sin(g)*q,v:460,tr:4,h:SEACR+10,brow:1});A.t=0;return 0}A.dv=1;A.t=0;A.f0=f+(seaTurn(f,G.a)>=0?1:-1)*rnd(1.1,1.45)}
  if(A.s==0){// head first, in an arch
   A.a=A.a==null?G.a:A.a;const t=A.t,out=A.f0;A.a+=cl(seaTurn(A.a,out),-dt*2.4,dt*2.4);const h=t<.5?seaMix(SEACR,64,seaIO(t/.5)):seaMix(64,-640,Math.pow(Math.min(1,(t-.5)/1.5),1.35));G.air=t<2.2?1:0;seaSwimBy(G,dt,{a:A.a,v:Math.max(60,360-Math.max(0,t-.7)*190),k:.7,tr:4,ac:1200,br:700,h,wh:16,jaw:.1,brow:1,ear:.1});
   if(t>.62&&!A.a1){A.a1=1;const q=seaS(H.x,H.y);seaSplash(q[0],q[1],LMX?16:44,210,56);sfx('seadip',H.x,H.y)}
   const Z=G.S[SEANR-1],under=G.S.every(p=>p[2]<-SEAFB-95);if(t>1.1&&(t-(A.w_||0))>.09&&!under){A.w_=t;const p=G.S.find(q=>q[2]>-SEAFB-14&&q[2]<20)||Z;seaFoam(p[0]+rnd(-14,14),p[1]+rnd(-14,14),14,1.2,1)}
   if(t>1.4&&!A.a2&&(under||Z[2]<-SEAFB+6||t>3.1)){A.a2=1;const q=seaO(Z[0],Z[1]);seaSplash(Z[0],Z[1],LMX?14:36,240,46);sfx('seaslam',q[0],q[1],.35);sfx('seaglug',q[0],q[1],.5);music(null)}
   if(A.a2&&under||t>3.6){seaSt(A,1);G.air=0;A.h1=rnd(1.1,2);A.fi=Math.random()<.7?rnd(.35,.7)*A.Q:0;A.hb=.4}return 0}
  // nothing: he is far below her, wherever she goes
  const hide=()=>{G.x=E.sx;G.y=E.sy;G.h=-700;G.v=G.w=0;G._h=0;H.h=-700;const q=seaO(G.x,G.y);H.x=q[0];H.y=q[1];seaLay(G,G.a)};
  if(A.s==1){hide();E.crT=Math.max(E.crT,5);const at=(s,f)=>{if(A.t>=s&&A.t-dt<s)f()};at(.9,()=>seaCall('dp1',2));at(3.3,()=>seaCall('dp2',3));
   // (a heart beats; something small jumps out of the water, and it is only a fish; her timbers creak)
   if((A.hb-=dt)<=0){A.hb=1.25-.45*Math.min(1,A.t/A.Q);sfx('seaheart',null,null,.5+.4*Math.min(1,A.t/A.Q))}if(A.fi)at(A.fi,()=>{const f=Math.random()*6.283,r=Math.min(seaEdge(f,90),rnd(260,520)),x=E.sx+Math.cos(f)*r,y=E.sy+Math.sin(f)*r;seaSplash(x,y,LMX?5:11,120,14);sfx('seafish',...seaO(x,y),.8)});if(A.t>A.h1){A.h1+=rnd(1.8,3.2);if(Math.random()<.6)sfx('seacreak',...SEAC0,.45)}
   if(A.t>=A.Q){// from which side: one where it is to be seen
    A.sd=Math.random()<.5?-1:1;A.f=b.a+A.sd*rnd(.9,2.3);const r=Math.min(seaEdge(A.f,70),640);A.p={x:E.sx+Math.cos(A.f)*r,y:E.sy+Math.sin(A.f)*r};A.p0=r;seaSt(A,2);sfx('seabub',...seaO(A.p.x,A.p.y),.5)}return 0}
  const T3=SEADPT[0]+SEADPT[1]+SEADPT[2],aim=t=>{// (where the place beside her stern will be in t seconds, if she goes on as she does; how well he guesses)
   const k=E.helm?.92:1,a=b.a+b.r*t*.45,c=Math.cos(a),s=Math.sin(a),v=A.sd*(SEAHB2+122);return{x:E.sx+b.vx*t*k+c*SEADPU-s*v,y:E.sy+b.vy*t*k+s*SEADPU+c*v}};
  if(A.s==2){// a trail of bubbles, faint at first, that comes for her
   hide();E.crT=Math.max(E.crT,5);const u=Math.min(1,A.t/C.dpB),W_=C.dpW*seaWkH(G),to=aim(C.dpB-A.t+W_+T3),p=A.p,k=1-Math.pow(1-Math.min(1,dt/Math.max(dt,C.dpB-A.t)),1.15);p.x+=(to.x-p.x)*k;p.y+=(to.y-p.y)*k;
   if((A.b_=(A.b_||0)-dt)<=0){A.b_=LMX?.07:.045;for(let i=0;i<1+u*2;i++)seaFoam(p.x+rnd(-1,1)*(9+u*20),p.y+rnd(-1,1)*(9+u*20),4+Math.random()*4+u*4,.9+u*.9,1);for(let i=0;i<(LMX?1:2);i++)seaBub(p.x+rnd(-1,1)*(16+u*30),p.y+rnd(-1,1)*(14+u*26),rnd(4,9+u*7));seaSmooth(p.x,p.y,16+u*20,2.4)}
   if((A.n_=(A.n_||.55)-dt)<=0){A.n_=.62-.3*u;sfx('seabub',...seaO(p.x,p.y),.35+.4*u)}if(u>.42&&!A.c1){A.c1=1;seaCall('dp3',2)}for(const o of E.FL||[])if(Math.hypot(o.x-p.x,o.y-p.y)<130){o.rw+=rnd(-1,1)*dt*14;o.pw+=rnd(-1,1)*dt*14}
   if(u>=1){seaSt(A,3);A.W=W_;const o=seaO(p.x,p.y);A.fw=Math.atan2(o[1]-SEAC0[1],o[0]-SEAC0[0]);seaWarn(A.fw,'deep',W_+T3);seaCall('dpw');sfx('searumble',o[0],o[1],1)}return 0}
  const P=A.p,o=seaO(P.x,P.y);
  if(A.s==3){// right below: it gets dark there, the water boils and stands up
   hide();const u=Math.min(1,A.t/A.W);A.kk=u;shk=Math.max(shk,.05+.18*u);if((A.b_=(A.b_||0)-dt)<=0){A.b_=.04;for(let i=0;i<(LMX?2:4);i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*(34+74*u);seaFoam(P.x+Math.cos(a)*r,P.y+Math.sin(a)*r,9+u*9,.6+u*.8,1)}for(let i=0;i<(LMX?1:3);i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*(40+70*u);seaBub(P.x+Math.cos(a)*r,P.y+Math.sin(a)*r,rnd(5,13))}if(Math.random()<u)seaDrop(P.x+rnd(-60,60),P.y+rnd(-60,60),-SEAFB+4,rnd(-30,30),rnd(-30,30),rnd(60,170)*u,3,1)}
   {const f=Math.atan2(o[1]-SEAC0[1],o[0]-SEAC0[0]),q=seaDirD(Math.cos(f),Math.sin(f)),d=Math.hypot(o[0]-SEAC0[0],o[1]-SEAC0[1]);if(E.wn)E.wn.f=f;if(d<420)b.kr+=(q[1]*.06*u-b.kr)*dt*3}for(const z of E.FL||[])if(Math.hypot(z.x-P.x,z.y-P.y)<240){z.rw+=rnd(-1,1)*dt*20*u;z.pw+=rnd(-1,1)*dt*20*u}
   if(A.t>=A.W){seaSt(A,4);G.air=1;G.wet=4;G.pour=1;const to=seaFace(P);A.yw=to.f;G.x=P.x;G.y=P.y;G.h=-300;G.S=Array.from({length:SEANR},(_,i)=>[P.x,P.y,-300-i*SEABL]);H.pit=-1.45;H.yaw=A.yw;for(const c of SEAPK)H['_'+c]=0;H._yaw=0;seaSplash(P.x,P.y,LMX?80:210,480,150,{R:2.8});sfx('seaburst',o[0],o[1]);sfx('searoar',o[0],o[1]);sfx('gillbig',o[0],o[1]);seaFlash(E.wx>.3?1:.5);shk=1;music('seaboss');if(E.say&&E.say.k!='dpw')E.say=null}return 0}
  G.air=1;G.w=90;const R1=SEADPR,B=[P.x,P.y,-SEAFB];
  if(A.s==4||A.s==5){// up like a tower, looking down at them
   const up=A.s==4?1-Math.pow(1-Math.min(1,A.t/SEADPT[0]),2.2):1,to=seaFace(P);if(A.s==4)A.yw+=seaTurn(A.yw,to.f)*Math.min(1,dt*9);const k=A.s==5?seaIO(A.t/SEADPT[1]):0,ln=16*up+k*46;H.x=o[0]+Math.cos(A.yw)*ln;H.y=o[1]+Math.sin(A.yw)*ln;H.h=seaMix(-300,-SEAFB+R1+34,up)+k*12;H.yaw=A.yw+Math.sin(A.t*9)*.03;H.pit=-1.45+k*.62;H.jaw=A.s==4?1:.8+.2*Math.sin(A.t*30);H.ear=1;H.brow=1;H.lid=0;H.ex=0;H.rol=Math.sin(A.t*4)*.05;for(const c of SEAPK)H['_'+c]=0;H._yaw=0;seaSync(G);G.w=90;
   if(A.s==4&&A.t>=SEADPT[0]){seaSt(A,5)}else if(A.s==5&&A.t>=SEADPT[1]){seaSt(A,6);A.pt0=H.pit;A.ln0=ln;A.h0=H.h;sfx('swoosh',o[0],o[1])}return 0}
  // he falls. What of her lies in his way, looking from the place toward yw, T seconds from now if she goes on as she does (r: how far off, q: where on her; w: how wide he is)
  const un=(yw,T=0,w=26)=>{const a=b.a+b.r*T,c=Math.cos(a),s=Math.sin(a),x=o[0]-b.vx*T-SEAC0[0],y=o[1]-b.vy*T-SEAC0[1],f=Math.cos(yw),g=Math.sin(yw);for(let r=52;r<=R1+190;r+=8)for(const e of[-w,0,w]){const p=x+f*r-g*e,q=y+g*r+f*e,u=p*c+q*s,v=-p*s+q*c;if(seaIn(u,v,-6))return{r,q:[u,v]}}return{r:1e9}};
  // (as he begins to fall it is settled: she is near enough, or he comes down beside her or short of her, never through her: A.yT the way he falls then, A.R how far from the place his nape comes down)
  if(A.s==6&&A.hit==null){A.yT=A.yw;A.R=R1;A.hit=un(A.yw,SEADPT[2]).r<=SEADPH?1:0;if(!A.hit)find:for(const r of[R1,285,240,195,160])for(let i=0;i<15;i++){const y=A.yw+(i%2?-1:1)*Math.ceil(i/2)*.1;if(un(y,SEADPT[2],58).r>r+176){A.yT=y;A.R=r;break find}}A.y0=A.yw}
  if(A.s==6&&!A.hit)A.yw=A.y0+(A.yT-A.y0)*seaIO(A.t/SEADPT[2]);
  const dx=Math.cos(A.yw),dy=Math.sin(A.yw);
  if(A.s==6){const u=Math.min(1,A.t/SEADPT[2]),e=u*u,th=seaMix(1.42,.03,e),R=seaMix(R1,A.R,e),fl=A.hit?52:-SEAFB+4;H.x=o[0]+dx*Math.max(A.ln0*(1-e),Math.cos(th)*R);H.y=o[1]+dy*Math.max(A.ln0*(1-e),Math.cos(th)*R);H.h=Math.max(fl,-SEAFB+Math.sin(th)*(R1+34));H.yaw=A.yw;H.pit=seaMix(A.pt0,.08,Math.min(1,e*1.1));H.jaw=.9;H.ear=1;for(const c of SEAPK)H['_'+c]=0;G.tw={B};seaSync(G);G.w=90;
   if(u>=1){E.wn=null;const F=A.hit?un(A.yw):null,q=F&&F.r<=R1+30?F.q:null;A.got=q?1:0;shk=1;seaSt(A,7);G.pour=0;
    if(q){seaCrash(G,A,q,[dx*Math.cos(b.a)+dy*Math.sin(b.a),-dx*Math.sin(b.a)+dy*Math.cos(b.a)])}
    else{for(const r of[.35,.7,1]){const z=seaS(o[0]+dx*R*r,o[1]+dy*R*r);seaSplash(z[0],z[1],LMX?40:90,380,r<1?86:110,{R:2.4})}sfx('seaslam',o[0],o[1]);sfx('seawave',o[0],o[1]);sfx('gillyelp',o[0]+dx*R,o[1]+dy*R);E.dgD=(E.dgD||0)+1;FT.push({x:SEAC0[0],y:SEAC0[1]-110,t:'MISSED!',c:'#9be860',l:1.3});seaCall('dpm');seaOpen(G,'head',C.dpS,'BELLY FLOP!')}}return 0}
  if(A.s==7){const lie=A.got?.62:.95,t=A.t;G.tw={B};H.x=o[0]+dx*A.R;H.y=o[1]+dy*A.R;const h=A.got?52+Math.abs(Math.sin(t*9))*5:-SEAFB+2+Math.sin(E.t*3)*3;seaRun(H,'h',h,14,dt);H.yaw=A.yw+Math.sin(t*(A.got?13:3))*(A.got?.06:.03);H.pit=A.got?.10:.04;H.jaw=A.got?.3+.6*Math.abs(Math.sin(t*11)):.35;H.lid=A.got?0:.75;H.ear=A.got?1:.1;H.brow=A.got?1:-.1;seaSync(G);G.w=40;if(A.got&&(A.n_=(A.n_||.2)-dt)<=0){A.n_=.3;sfx('gillchomp',H.x,H.y,.7)}
   if(t>=lie){if(A.got){seaSt(A,8);A.r=R1;sfx('seacreak',...SEAC0,1)}else{G.tw=null;G.air=0;A.g=seaFi(G);A.s=9;A.t=lie}}return 0}
  if(A.s==8){// he slides back off her, tearing at what he can reach
   const u=Math.min(1,A.t/.85),e=u*u*(1.4-.4*u),r=seaMix(R1,40,e);H.x=o[0]+dx*r;H.y=o[1]+dy*r;H.h=seaMix(52,-190,seaIO((u-.45)/.55))+Math.sin(Math.min(1,u*2)*3.14)*26;H.yaw=A.yw;H.pit=seaMix(.1,-.25,Math.min(1,u*1.6));H.jaw=.4*(1-u);for(const c of SEAPK)H['_'+c]=0;G.tw=u<.8?{B:[B[0],B[1],B[2]-e*150]}:null;seaSync(G);if(!A.sp&&H.h<-20){A.sp=1;const q=seaS(H.x,H.y);seaSplash(q[0],q[1],LMX?24:60,260,90);sfx('seasplash',H.x,H.y)}if(u>=1){A.gp=1.25;return 1}return 0}
  // flat on his belly beside where she was: it takes him a while
  G.air=0;seaPant(G,A,dt,A.g);A.gp=1;return A.t>C.dpS},
 e(G){G.air=0;G.pour=0;G.tw=null;if(!SEA.G||SEA.G.dead)return;if(AU.trk==null&&SEA.ph=='fight')music('seaboss')}};
// the nearest place of her from a place of the sea, toward her stern rather than her bow: where he falls
function seaFace(P){const o=seaO(P.x,P.y),q=seaD(o[0],o[1]),u=cl(q[0],-190,40),w=seaW(u,cl(q[1],-60,60));return{f:Math.atan2(w[1]-o[1],w[0]-o[0]),u}}
// all of him comes down on her: q where he strikes her first (deck), du the way he falls there. She goes down by the stern and throws off whatever does not hold on
function seaCrash(G,A,q,du){const E=SEA,C=SEAC,b=E.b,L=PL.filter(seaUpon),x=seaW(cl(q[0],-190,150),0);sfx('seaslam',...SEAC0);sfx('seacrunch',...SEAC0);sfx('seawave',...SEAC0);seaFlash(E.wx>.3?1:.4);
 b.pw+=(q[0]<40?1:-1)*1.9;b.rw+=Math.sign(q[1]||1)*-1.5;b.hw-=330;b.kr+=du[1]*.10;const P_=E.pull||{x:0,y:0};P_.x+=Math.cos(A.yw)*210;P_.y+=Math.sin(A.yw)*210;E.pull=P_;seaSplinter(x[0],x[1],LMX?18:50);for(const v of[-44,-14,18,46])seaScar(cl(q[0],-180,30)+rnd(-16,16),v,1.57+rnd(-.2,.2),1);
 for(let i=0;i<(LMX?50:140);i++){const s=seaS(...seaW(rnd(-205,205),rnd(-78,78)));seaDrop(s[0],s[1],rnd(0,60),Math.cos(A.yw)*rnd(40,300)+rnd(-90,90),Math.sin(A.yw)*rnd(40,300)+rnd(-90,90),rnd(120,360),Math.random()<.45?5:3,2.6)}E.wash={t:0,T:1.2,a:A.yw};FT.push({x:SEAC0[0],y:SEAC0[1]-120,t:'EVERYBODY OFF!',c:'#ff7a5c',l:1.5});let n=0;
 for(const p of L){const out=seaOut(p),f=seaFeet(p);if(p.inv<=0)hitP(p,out?C.dpD:C.dpH,null);if(!alive(p))continue;if(out&&+C.ov===1){// (the deck comes up under them like a springboard)
   const a=Math.atan2(du[1],du[0])+rnd(-.45,.45),c=Math.cos(a),s=Math.sin(a);let r=0;while(r<520&&seaIn(f[0]+c*r,f[1]+s*r,0))r+=8;const d=r+C.ovX*rnd(.95,1.25);seaHurl(p,seaW(f[0]+c*d,f[1]+s*d),.98,150,'sea');n++}else{if(E.helm===p&&out)E.helm=null;seaFling(p,du[0],du[1],out?88:22)}}
 for(const z of zs)if(z.brd&&z.hp>0&&!(z.ri>0)){z.hp=0;const f=seaD(z.x,z.y+SEAF),s=seaS(...seaW(f[0]+rnd(-30,30),du[1]*120));seaSplash(s[0],s[1],8,130,30);try{svPop(z)}catch(e){}}
 seaCall(n?'dpo':'ram')}
// bubbles that come up, stand on the water for a moment and burst (SEA.BB)
function seaBub(x,y,r){const L=SEA.BB||(SEA.BB=[]);if(L.length<(LMX?50:120))L.push({x,y,r,t:0,T:rnd(.35,.8)})}
function seaBubDraw(g){const L=SEA.BB;if(!L||!L.length)return;g.save();for(const b of L){const u=b.t/b.T,o=seaO(b.x,b.y),p=seaPr(o[0],o[1],-SEAFB),r=b.r*(.35+.65*Math.min(1,u*2.4));g.globalAlpha=u>.8?(1-u)*5:.95;g.lineWidth=1.7;g.strokeStyle='#eaf6f0';g.beginPath();g.ellipse(p[0],p[1],r,r*.86,0,0,7);g.stroke();g.globalAlpha*=.30;g.fillStyle='#bfe0e0';g.fill();g.globalAlpha*=2.6;g.fillStyle='#ffffff';g.fillRect(p[0]-r*.45,p[1]-r*.5,Math.max(1.4,r*.28),Math.max(1.4,r*.28))}g.restore()}
function seaBubUpd(dt){const L=SEA.BB;if(!L)return;for(const b of L)b.t+=dt;SEA.BB=L.filter(b=>b.t<b.T)}
// while he is gone the picture darkens toward its edges
function seaHushDraw(g){const k=SEA.qt||0;if(k<.03)return;const x=cam.x+W/2,y=cam.y+H/2,r=Math.hypot(W,H)/2,gr=g.createRadialGradient(x,y,r*.42,x,y,r);gr.addColorStop(0,'rgba(4,10,18,0)');gr.addColorStop(1,'rgba(4,10,18,'+(.62*k).toFixed(3)+')');g.fillStyle=gr;g.fillRect(cam.x,cam.y,W,H)}
