//# world/perspective-yard.js — yard pieces in the 2.5D view as 3D models: the playground (swing set, slide, climbing frame, basketball
// hoops), picnic tables, and the outdoor lights (lamp posts, the parking lot's double lights, floodlights)
// Each piece is bars (pvvRod) and boxes (pvvBox, pvvExtrude) drawn by the vehicles' painter (perspective-vehicles.js), handed over by
// pvVehAdd through PVVP like the school buses. Its shadow is its bars' and boxes' own, cast east by the low western sun (PVSK) and
// painted into the map. Tests and places without real canvases keep the flat pictures.
// To add a piece: a builder v → pvpKit(...).done() below and a PVVP line at the end (d: how far its middle stands north of its base).

// a piece's parts in its own frame (s along it, from 0 to L; t across, + to its right; h up), its middle at (v.x, v.y). Round parts
// (ring, cyl, disc) centre on s = t = 0 (use L = 0). Parts go in layers drawn one after another (layer() starts the next; hook(fn)
// draws something of the piece's own between them, fn(g, pr, c, Z): the fountain's water), each layer's faces back to front.
// What a model is made of, by height, for correcting its cached picture when the camera has moved (perspective-models.js pvCacheFix):
// fl: the share of its faces' area that floats (a face whose lowest point is well off the ground: a tree's crown, an awning, a lamp's
// head); hf: the mean height of that floating part; rr: what is left wrong, as a share of the top's full error, when the whole
// picture is moved as one at hf; rb: the same when it is corrected as a box of its full height (its sides exactly, its top as one).
// z0, z1: its lowest and highest points. The cache's rule uses only these two now (Dec 15, pvHonest): fl, hf, rr and rb are
// averages over a model's faces, and an average hid what slid (a pole's foot under its big head).
function pvpProfile(LY,H){let A=0,Af=0,Zf=0,zl=1e9,zh=-1e9;const F=[];if(!(H>0))return null;const t=h=>h/Math.max(50,1000-h);
 for(const L_ of LY)if(Array.isArray(L_))for(const f of L_){const P=f.P;if(!P||P.length<3)continue;let nx=0,ny=0,nz=0,z0=1e9,z1=-1e9,zc=0;
  for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];nx+=(a[1]-b[1])*(a[2]+b[2]);ny+=(a[2]-b[2])*(a[0]+b[0]);nz+=(a[0]-b[0])*(a[1]+b[1]);z0=Math.min(z0,a[2]);z1=Math.max(z1,a[2]);zc+=a[2]}
  const ar=Math.hypot(nx,ny,nz)/2;if(!(ar>0))continue;zc/=P.length;A+=ar;if(z0<zl)zl=z0;if(z1>zh)zh=z1;const fl=z0>Math.max(6,.25*H);if(fl){Af+=ar;Zf+=ar*zc}F.push([ar,zc,z0,z1,fl])}
 if(!(A>0))return null;const hf=Af>0?Zf/Af:H;let rr=0,rb=0;
 for(const[ar,zc,z0,z1,fl]of F){rr+=ar*Math.abs(t(zc)-t(hf));rb+=ar*(z1-z0>4&&!fl?0:Math.abs(t(H)-t(zc)))}
 return{fl:Af/A,hf,rr:rr/(A*t(H)),rb:rb/(A*t(H)),z0:zl,z1:zh}}
function pvpKit(v,L){const Fr=pvvFrame(v.x,v.y,[Math.cos(v.a),Math.sin(v.a)],L),S=[],LY=[[]],BX=[],RX=[],HX=[];let F=LY[0];   // BX: its boxes (ground corners, from and to heights), for cutting people behind it part by part (perspective-models.js, PVTIGHT maps)
 const RP=(r,a,h)=>Fr.W3(r*Math.cos(a),r*Math.sin(a),h),RN=(a,k)=>Fr.V3(k*Math.cos(a),k*Math.sin(a),0);
 // RX: its round parts and rods, the same way (maps with collision at the feet: pvHideParts, perspective-models.js)
 // HX: what else of it hides people, for parts made of faces of their own (a sign's plate, a cone, a drum): hide(P its outline on the ground, from
 // and to heights, Q its points when it is not straight up)
 const K={Fr,get F(){return F},get S(){return S},get BX(){return BX},get RX(){return RX},get HX(){return HX},hide:(P,h0,h1,Q)=>{HX.push({P,h0,h1,a:99,Q});return K},
  layer:()=>{F=[];LY.push(F);return K},hook:fn=>{LY.push(fn);F=[];LY.push(F);return K},
  // a round wall r0..r1 (r0 = 0: solid) from angle a0 to a1 (radians, 0 = along s), n pieces; ends closed when it is not a full turn
  ring:(r0,r1,h0,h1,top,side,a0=0,a1=Math.PI*2,n=24,ins)=>{const full=a1-a0>6.28,O=[],I=[];
   for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n,m=(a+b)/2;F.push({P:[RP(r1,a,h0),RP(r1,b,h0),RP(r1,b,h1),RP(r1,a,h1)],n:RN(m,1),col:side});
    if(r0>0)F.push({P:[RP(r0,b,h0),RP(r0,a,h0),RP(r0,a,h1),RP(r0,b,h1)],n:RN(m,-1),col:ins||side});F.push({P:[RP(r0,a,h1),RP(r1,a,h1),RP(r1,b,h1),RP(r0,b,h1)],n:[0,0,1],col:top})}
   if(!full)for(const[a,k]of[[a0,-1],[a1,1]])F.push({P:[RP(r0,a,h0),RP(r1,a,h0),RP(r1,a,h1),RP(r0,a,h1)],n:Fr.V3(-Math.sin(a)*k,Math.cos(a)*k,0),col:side});
   for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;O.push(RP(r1,a,h1));I.unshift(RP(r0,a,h1))}S.push({P:O.concat(I)});RX.push({P:full?O:O.concat(I),h0,h1,a:(r1*r1-(full?0:r0*r0))*(a1-a0)/2});return K},
  cyl:(r,h0,h1,top,side,n=12)=>K.ring(0,r,h0,h1,top,side,0,Math.PI*2,n),
  // a round part centred anywhere on the piece (rocks, bushes, shrubs)
  cylAt:(s,t,r,h0,h1,top,side,n=10)=>{const p=Fr.W3(s,t,0),K2=pvpKit({x:p[0],y:p[1],a:v.a},0);K2.cyl(r,h0,h1,top,side,n);F.push(...K2.F);S.push(...K2.S);RX.push(...K2.RX);return K},
  disc:(r,h,col,n=24)=>{const P=[];for(let i=0;i<n;i++)P.push(RP(r,i/n*Math.PI*2,h));F.push({P,n:[0,0,1],col});return K},
  rod:(a,b,w,col,w2)=>{const A=Fr.W3(...a),B=Fr.W3(...b);F.push(...pvvRod(A,B,w,col,w2));S.push({A,B,w:Math.max(w,w2||0)});RX.push({A,B,w:Math.max(w,w2||0)});return K},
  // a box; tx (optional): pictures {top, long, end, nt, pt} — long: its two sides along s (nt: only the −t one, pt: only the +t one,
  // e.g. a front and a back), end: the two across (each picture spans its side)
  box:(s0,s1,t0,t1,h0,h1,top,side,tx)=>{const B=pvvBox(Fr,s0,s1,t0,t1,h0,h1,top,side,tx&&tx.top?{top:tx.top}:null);
   if(tx)B.forEach((fc,i)=>{const st=i==1||i==2?tx.end:i==3?(tx.nt||tx.long):i==4?(tx.pt||tx.long):null;if(!st||i==0)return;const a=fc.P[0],b=fc.P[1];fc.tex=st;fc.O=[a[0],a[1],h1];fc.Ua=pvvMul([b[0]-a[0],b[1]-a[1],0],1/st.width);fc.Va=[0,0,-(h1-h0)/st.height]});
   F.push(...B);S.push({P:[[s0,t0],[s1,t0],[s1,t1],[s0,t1]].map(([s,t])=>Fr.W3(s,t,h1)),lo:h0});BX.push({P:[[s0,t0],[s1,t0],[s1,t1],[s0,t1]].map(([s,t])=>Fr.W3(s,t,0)),h0,h1,a:Math.abs((s1-s0)*(t1-t0))});return K},
  slab:(P,t0,t1,col,body)=>{F.push(...pvvExtrude(Fr,P,t0,t1,{col,body},{}));for(let i=0;i<P.length-1;i++)S.push({A:Fr.W3(P[i][0],(t0+t1)/2,P[i][1]),B:Fr.W3(P[i+1][0],(t0+t1)/2,P[i+1][1]),w:t1-t0});return K},
  done:H=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,zt=0;for(const L_ of LY)if(Array.isArray(L_))for(const f of L_)for(const p of f.P){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1]);if(p[2]>zt)zt=p[2]}
   const shD=g=>pvpShadow(g,S);return{L,W:y1-y0,H,zt,S,BX,RX,HX,bb:[x0,y0,x1,y1],pf:pvpProfile(LY,H),live:LY.some(L_=>typeof L_=='function'),shadow:shD,shD,draw:(g,c,Z,pr)=>{const D=pvvPainter(g,c,Z,pr);for(const L_ of LY)if(Array.isArray(L_)){if(L_.length)D.list(L_)}else L_(g,pr,c,Z)}}}};
 return K}
// a model made here (not from a prop) into the 2.5D queue, its shadow into the map (the plaza's flower beds)
function pvpQueue(g,M){if(!PVPQ||!M)return 0;const[x0,y0,x1,y1]=M.bb,mx=(x0+x1)/2,my=(y0+y1)/2;
 // (FT maps: under a roof, the short soft shadow of a ceiling light. The hall's lockers threw the sun's across the classroom doorways, indoors)
 if(PVMD&&PVMD.ft&&M.S&&typeof whUnder=='function'&&whUnder(mx,my)&&!M.wm)pvpShadow(g,M.S,.25,.26);else M.shadow(g);PVPQ.push({v3:M,x:x0,y:y0,w:x1-x0,h:y1-y0,y2:y1,cx:mx,cy:my,fp:[[x0,y0,x1,y1]],fy:y1,mx,my});return 1}
// the shadows of a piece's parts on the ground, all in one go (no darker spots where they cross); k: how far they reach (1: the sun's,
// less: indoors, under a ceiling), al: how dark
function pvpShadow(g,S,k=1,al=.3){const sh=p=>[p[0]+PVSK[0]*p[2]*k,p[1]+PVSK[1]*p[2]*k];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 for(const q of S)for(const p of q.P||[q.A,q.B])for(const r of[p,sh(p)]){x0=Math.min(x0,r[0]-4);y0=Math.min(y0,r[1]-4);x1=Math.max(x1,r[0]+4);y1=Math.max(y1,r[1]+4)}
 if(!(x1>x0))return;const c=pvvMk(x1-x0,y1-y0,()=>{}),q=c.getContext('2d');q.translate(-x0,-y0);q.fillStyle=q.strokeStyle='#160c1c';q.lineCap='round';
 // (lo, FT maps: a box's shadow is swept from its underside to its top. Only the top's was drawn: a tall thin box, an entrance pillar, had a square of shadow lying on its own beside it)
 const ft=typeof PVMD!='undefined'&&PVMD&&PVMD.ft;
 for(const s of S){if(s.P){let Q=s.P.map(sh);if(ft&&s.lo!=null&&s.P[0][2]-s.lo>8)Q=pvPtsHull(Q.concat(s.P.map(p=>sh([p[0],p[1],s.lo]))));q.beginPath();Q.forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.closePath();q.fill()}else{const a=sh(s.A),b=sh(s.B);q.lineWidth=Math.max(1,s.w);q.beginPath();q.moveTo(...a);q.lineTo(...b);q.stroke()}}
 if(ft&&k==1)pvpShadowOut(q,S,x0,y0,x1,y1);
 g.save();g.globalAlpha=al;g.drawImage(c,Math.floor(x0),Math.floor(y0));g.restore();c.width=c.height=0}
// (FT maps: a piece standing outside throws its shadow as far as a building's wall, not through it onto the floor inside: a lamp's and a sign's lay across the shop)
function pvpShadowOut(q,S,x0,y0,x1,y1){const P0=S[0]&&(S[0].P||[S[0].A,S[0].B]);if(!P0||!PVMD.feats)return;let mx=0,my=0;for(const p of P0){mx+=p[0]/P0.length;my+=p[1]/P0.length}
 for(const f of PVMD.feats){if(f.f!='roof'||!(f.w>40&&f.h>40)||f.o&&(+f.o.open||0))continue;const pi=f.o&&f.o.v=='flat'?+f.o.pi||0:0;if(f.x+f.w-pi<x0||f.x+pi>x1||f.y+f.h-pi<y0||f.y+pi>y1)continue;const F=pvFoot(f);if(F.in(mx,my))continue;
  q.save();q.globalCompositeOperation='destination-out';q.beginPath();q.rect(F.x0+pi,F.y0+pi,F.x1-F.x0-pi*2,F.y1-F.y0-pi*2);if(F.C)q.rect(F.C[0],F.C[1],F.C[2]-F.C[0],F.C[3]-F.C[1]);q.fillStyle='#000';q.fill('evenodd');q.restore()}}

// ---- the swing set (prop 'swing'): two A-frames and a top beam, a swing on two chains and one hanging by a single chain ----
function pvpSwing(v){const K=pvpKit(v,112),RD='#a8443a',CH='#9aa0aa',SB='#2a2630',H=64;
 for(const s of[6,106]){K.rod([s,-16,0],[s,0,H],3.5,RD).rod([s,16,0],[s,0,H],3.5,RD).rod([s,-9,26],[s,9,26],2,RD)}
 K.rod([3,0,H],[109,0,H],4,RD);
 K.rod([31,0,H-1],[31,0,15],1,CH).rod([47,0,H-1],[47,0,15],1,CH).box(29,49,-4,4,12.5,15,SB,'#16111c');
 // the broken one: one chain snapped short, the seat hanging down from the other
 K.rod([71,0,H-1],[71,0,42],1,CH).rod([87,0,H-1],[87,0,16],1,CH).rod([88,0,15],[76,0,5],7,SB,2);
 return K.done(H+2)}
// ---- the slide (prop 'slide'): a ladder up to a platform with side rails, the yellow chute down to the east ----
function pvpSlide(v){const K=pvpKit(v,84),GY='#8a909c',RG='#c8ccd4',BL='#3a6fb5',YL='#e0a82e',YD='#c08a24',P=40;
 for(const t of[-7,7])K.rod([4,t,0],[14,t,P+2],2.5,GY);for(let i=1;i<5;i++){const s=4+10*i/5.25,h=(P+2)*i/5.25;K.rod([s,-7,h],[s,7,h],1.5,RG)}
 K.box(14,29,-9,9,P-3,P,BL,'#2a5090');for(const t of[-8,8])K.rod([28,t,0],[28,t,P-3],2.5,GY);
 for(const t of[-9,9])K.rod([14,t,P],[14,t,P+11],1.6,GY).rod([14,t,P+11],[28,t,P+11],1.6,GY).rod([28,t,P+11],[28,t,P],1.6,GY);
 K.slab([[29,P-2],[29,P],[72,8],[84,5],[84,2.5],[72,5.5]],-7,7,YL,'#f0bc40');
 for(const t of[[-8.5,-6.5],[6.5,8.5]])K.slab([[29,P],[29,P+5],[72,13],[84,9],[84,5],[72,8]],t[0],t[1],YD,'#d8a030');
 for(const t of[-6,6])K.rod([80,t,0],[80,t,4],2,GY);
 return K.done(P+12)}
// ---- the climbing frame (prop 'jgym'): blue posts and yellow rails, monkey bars, a ladder end, a red deck and a rope net ----
function pvpJgym(v){const K=pvpKit(v,108),BL='#3a6fb5',YL='#e0a82e',BR='#c8ccd4',RD='#d83a3a',RP='#c87a2a',H=62,T=9;
 for(const s of[6,38,70,102])for(const t of[-T,T])K.rod([s,t,0],[s,t,H+2],3.5,BL);
 for(const t of[-T,T])K.rod([4,t,H],[104,t,H],3,YL).rod([38,t,32],[70,t,32],2.5,YL);for(const s of[6,102])K.rod([s,-T-1,H],[s,T+1,H],3,YL);
 for(let s=12;s<38;s+=6)K.rod([s,-T,H],[s,T,H],1.6,BR);for(let h=12;h<H;h+=12)K.rod([6,-T,h],[6,T,h],1.6,BR);
 K.box(38,70,-T,T,28,32,RD,'#a82a2a');
 for(const t of[-T,T])for(let h=6;h<H-8;h+=14){K.rod([70,t,h],[102,t,h+14],1,RP).rod([70,t,h+14],[102,t,h],1,RP)}
 return K.done(H+3)}
// ---- a basketball hoop (prop 'hoop'): the pole, its arm, the backboard and the rim with its net. It faces the nearest other hoop
// (a court between them), else the way the prop is turned (south when unturned) ----
function pvpHoop(v){const o=v.o||{};let a=v.a+Math.PI/2,bd=1e9;
 if(PVMD&&!(+o.r))for(const q of PVMD.obj){if(q===o||q.k!='hoop')continue;const d=Math.hypot(q.x-o.x,q.y-o.y);if(d<bd&&d<1500){bd=d;a=Math.atan2(q.y-o.y,q.x-o.x)}}
 const K=pvpKit({x:v.x,y:v.y,a},0),GY='#6a6f7a',WB='#e8e8e4',OR='#e07a2a',NT='#f4f2ea';
 K.rod([0,0,0],[0,0,58],4,GY).rod([0,0,54],[9,0,58],3,GY).box(9,11,-14,14,52,70,WB,'#d0d0cc').box(11,11.6,-6,6,54,62,'#c0392b','#c0392b').box(11.6,12,-4,4,55,59.5,WB,WB);
 const ring=[];for(let i=0;i<=8;i++){const b=i/8*Math.PI*2;ring.push([17+Math.cos(b)*5,Math.sin(b)*5,54])}
 for(let i=0;i<8;i++)K.rod(ring[i],ring[i+1],1.4,OR);K.rod([12,0,54],[13,0,54],1.4,OR);
 for(let i=0;i<8;i+=2){const p=ring[i];K.rod(p,[17+(p[0]-17)*.55,p[1]*.55,46],.8,NT)}
 return K.done(72)}
// ---- a picnic table (prop 'picnic'): a plank top on two A-frame legs, a bench along each side on the legs' cross bar ----
function pvpPicnic(v){const K=pvpKit(v,66),WD='#8a5f36',WT='#9a6f46',WK='#7a5232',LG='#5a3a22',TH=18,BH=11;
 for(let i=0;i<4;i++){const t0=-10+i*5;K.box(2,64,t0,t0+4.6,TH-2,TH,i%2?WT:pvvHx(WT,1.05),WK)}
 for(const t of[-1,1])for(let i=0;i<2;i++){const t0=t*(15+i*4)-(t<0?4:0);K.box(4,62,Math.min(t0,t0+4)-.2,Math.max(t0,t0+4)-.2+.4,BH-2,BH,i?WD:WT,WK)}
 for(const s of[12,54]){for(const t of[-1,1])K.rod([s,t*17,0],[s,t*4,TH-2],2.5,LG);K.rod([s,-23,BH-3],[s,23,BH-3],2.5,LG,2.5)}
 K.rod([12,0,BH-3],[54,0,TH-3],2,LG);
 return K.done(TH)}
// ---- the outdoor lights. A lit lamp's glass shows in its light's colour; the light on the ground is the map's own (kit-lighting.js) ----
// a lamp post (prop 'lamp'): a footing, the pole, a lantern on top with glass on every side and a cap
function pvpLamp(v){const K=pvpKit(v,0),PL='#3a3d46',GL='#ffe9a0';
 K.box(-3.5,3.5,-3.5,3.5,0,3,'#4a4e58',PL).rod([0,0,3],[0,0,47],2.6,PL).box(-4,4,-4,4,45,47,PL,PL).box(-3.2,3.2,-3.2,3.2,47,53,GL,GL).box(-4.5,4.5,-4.5,4.5,53,55,PL,PL).box(-1.5,1.5,-1.5,1.5,55,57,PL,PL);
 return K.done(57)}
// the parking lot's double light (prop 'plight'): a concrete footing, a tall pole, the arm across it with a head at each end, their
// lenses on the bottom and lit along the edges
function pvpPLight(v){const K=pvpKit(v,0),PL='#6a6e78',HD='#3a3d46',LN='#fff2b0',H=108;
 K.box(-7,7,-7,7,0,5,'#5a5e68','#4a4e58').rod([0,0,5],[0,0,H+2],4.5,PL).rod([-31,0,H+1],[31,0,H+1],3.5,'#4a4e58');
 for(const s of[-24,24]){K.box(s-10,s+10,-5,5,H-2,H+5,HD,HD).box(s-9,s+9,-4,4,H-3,H-2,LN,LN)}
 return K.done(H+6)}
// a floodlight (prop 'floodlight'; its colour is the light's): the pole, a cross bar and two lamp heads aimed out the way the prop
// faces (south when unturned), their lenses in the light's colour
function pvpFlood(v){const o=v.o||{},K=pvpKit(v,0),PL='#6a6e78',HD='#3a3d46',H=100,LC=typeof pcCol=='function'&&typeof PKLT!='undefined'?pcCol(o.col,PKLT):'#fff2c8';
 K.box(-5,5,-5,5,0,4,'#4a4e58','#3a3d46').rod([0,0,4],[0,0,H],3.5,PL).rod([-23,0,H],[23,0,H],3,'#4a4e58');
 for(const s of[-13,13]){K.rod([s,0,H],[s,0,H+3],2,HD).box(s-10,s+10,-4,4,H+3,H+14,HD,HD).box(s-8,s+8,4,5,H+5,H+12,LC,LC)}
 return K.done(H+14)}

// ---- the round plaza's flower beds (kit-school.js arPlaza, 'beds' on): raised beds with concrete sides and a rim, soil, flowering
// shrubs. Each bed goes in as three pieces, so people and props sort against the part they stand by ----
function pvpPlazaBeds(g,cx,cy,R){if(!PVPQ||typeof document=='undefined'||!document.createElement||!document.createElement('canvas').getContext('2d').getImageData)return 0;
 const CT='#c8c4b8',CS='#a8a49a',SO='#5a3a22',FL=['#ff6a8a','#ffd84a','#fff','#9a7aff','#ff8a3a'],r0=R-30,r1=R-4,HB=10,rim=2.6;let n=0;
 try{for(const[d0,d1]of[[20,70],[110,160],[200,250],[290,340]]){const A0=d0*Math.PI/180,A1=d1*Math.PI/180;
  for(let j=0;j<3;j++){const a0=A0+(A1-A0)*j/3,a1=A0+(A1-A0)*(j+1)/3,K=pvpKit({x:cx,y:cy,a:0},0),ea0=j==0?rim/(R-17):0,ea1=j==2?rim/(R-17):0;
   K.ring(r0,r1,0,HB,CT,CS,a0,a1,6);
   {const cap=K.F.splice(K.F.length-2,2);if(j==0)K.F.push(cap[0]);if(j==2)K.F.push(cap[1])}   // only a bed's two outer ends are closed
   K.layer().ring(r0+rim,r1-rim,HB,HB+.15,SO,SO,a0+ea0,a1-ea1,6).layer();
   for(let k=0;k<6;k++){const kk=j*6+k,t=A0+(A1-A0)*(kk+.5)/18,r=R-17+(kk%2?5:-5),s=Math.cos(t)*r,u=Math.sin(t)*r,K2=pvpKit({x:cx+s,y:cy+u,a:0},0);
    K2.cyl(4.6,HB,HB+5+(kk%3),kk%3?'#2f6d2e':'#3f8a3a','#25562a',8);const c=FL[(kk+d0)%5],hh=HB+5.2+(kk%3);
    for(const[ds,dt]of[[-1.5,-1],[1.5,.5],[0,2]]){const P=K2.Fr;K.F.push(...pvvBox(P,ds-.8,ds+.8,dt-.8,dt+.8,hh,hh+.8,c,c))}
    K.F.push(...K2.F)}
   n+=pvpQueue(g,K.done(HB+8))}}}catch(e){return 0}return n}
// ---- the plaza fountain (prop 'fntn'): a round stone basin of water, a pedestal with a wide bowl, a slim column with a small top bowl
// and finial. Its water moves: a spray from the top falling into the bowl, streams from the bowl's lip into the basin, rings where they
// land. The map's flat spray effect beside it is hidden (o.pvh) ----
function pvpFountain(v){const K=pvpKit(v,0),ST='#e2dccc',SS='#8e887a',SD='#6e6a60',WA='#3f7fc0',WB='#4a8ac8',BR=45,HB=15,BW=10,LB=19,LH=40,TH=58;
 if(PVMD)for(const q of PVMD.obj)if(q.fx=='fountain'&&Math.hypot(q.x-v.x,q.y-v.y)<90)q.pvh=1;
 // the basin: its wall, a coping that overhangs it a little (a dark line beneath), the water; then the deeper water's edge
 K.ring(BR-4,BR,0,HB-2.5,SS,SS,0,Math.PI*2,28,SD).layer().ring(BR-5,BR+1.5,HB-2.5,HB,ST,'#6a665c',0,Math.PI*2,28,'#6a665c').layer().disc(BR-5,BW,WA,28).ring(BR-9,BR-5,BW,BW+.05,'#3a72ae','#3a72ae',0,Math.PI*2,28);
 const now=()=>(typeof performance!='undefined'&&performance.now?performance.now():Date.now())/1000;
 const streams=[];for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2;streams.push({a,P:p=>[LB+12*p,LH-1-(LH-1-BW)*p*p+2*Math.sin(Math.PI*p)]})}
 const spray=[];for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.3;spray.push({a,P:p=>[2+11*p,TH+3+5*Math.sin(Math.PI*p)-(TH+3-(LH-.5))*p*p]})}
 const water=(back,g,pr,c,Z)=>{const t=now(),ex=c.x,ey=c.y;g.save();
  for(const[L_,sp,n]of[[streams,1.1,5],[spray,1.4,4]])for(const q of L_){const mx=v.x+Math.cos(q.a)*20,my=v.y+Math.sin(q.a)*20;if((Math.hypot(mx-ex,my-ey)>Math.hypot(v.x-ex,v.y-ey))!=back)continue;
   const at=p=>{const[r,h]=q.P(p);return pr(v.x+Math.cos(q.a)*r,v.y+Math.sin(q.a)*r,h)};g.strokeStyle='rgba(170,215,245,.55)';g.lineWidth=1.2;g.beginPath();for(let k=0;k<=8;k++){const p=at(k/8);k?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.stroke();
   g.fillStyle='#e0f2ff';for(let j=0;j<n;j++){const p=at((t*sp+j/n+q.a)%1);g.fillRect(Math.round(p[0])-1,Math.round(p[1])-1,2,2)}
   if(L_==streams){const k=(t*.9+q.a)%1,[r0]=q.P(1);g.strokeStyle='rgba(225,242,255,'+(.7*(1-k)).toFixed(2)+')';g.lineWidth=1;g.beginPath();for(let m=0;m<=12;m++){const b=m/12*Math.PI*2,rr=1.5+5*k,p=pr(v.x+Math.cos(q.a)*r0+Math.cos(b)*rr,v.y+Math.sin(q.a)*r0+Math.sin(b)*rr,BW+.1);m?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.stroke()}}
  g.restore()};
 K.hook((g,pr,c,Z)=>water(true,g,pr,c,Z));
 K.cyl(6,0,LH-5,SS,SD,12).ring(LB-4,LB,LH-5,LH,ST,SS,0,Math.PI*2,20,SD).disc(LB-4,LH-1,WB,20).cyl(2.6,LH-1,TH,ST,SS,8).ring(3,5.5,TH,TH+3,ST,SS,0,Math.PI*2,12,SD).disc(3,TH+2.5,WB,12).cyl(1.4,TH+2.5,TH+8,ST,SS,6);
 K.hook((g,pr,c,Z)=>water(false,g,pr,c,Z));
 return K.done(TH+8)}

// ---- small nature: rocks (a faceted boulder in three tiers), long grass (standing blades), bushes (round clumps), hedges ----
function pvpRock(v){const o=v.o||{},sc=.8+(+o.var||.4)*.5,K=pvpKit(v,0);
 K.cylAt(0,0,9*sc,0,4.5*sc,'#7c8089','#6a6e78',7).cylAt(-1.5*sc,-1*sc,6.5*sc,4.5*sc,7.5*sc,'#8f949e','#7c8089',7).cylAt(2*sc,1*sc,3.8*sc,7.5*sc,9*sc,'#a8adb7','#8f949e',6);return K.done(9*sc)}
function pvpTuft(v){const o=v.o||{},r=+o.var||.5,K=pvpKit(v,0);
 for(let i=0;i<6;i++){const s=-5+i*2+((i*7+r*10)%3)-1,t=((i*5)%3)-1,h=7+((i*3+r*9)%5),ls=(i%2?1.5:-1.2)*(1+r),lt=(i%3-1)*.8;K.rod([s,t,0],[s+ls,t+lt,h],1.3,i%2?'#3f8a42':'#2f6b34',1.3)}
 return K.done(12)}
function pvpBush(v){const o=v.o||{},K=pvpKit(v,0),T='#3f8a42',Sd='#2f6b34';
 K.cylAt(-5,0,7,0,10,T,Sd,9).cylAt(4,-1,7.5,0,11,T,Sd,9).cylAt(0,2,6,3,13,'#4a9a4c',Sd,9);
 if((+o.var||0)<.5)for(const[s,t,h]of[[-6,-2,10],[3,3,11],[5,-3,11],[-1,1,13]])K.box(s-.8,s+.8,t-.8,t+.8,h,h+.8,'#e88aa8','#e88aa8');
 return K.done(13)}
function pvpHedge(v){const K=pvpKit(v,66);K.box(1,65,-6,6,0,12,'#3f8a42','#2f6b34');for(let s=6,i=0;s<62;s+=9,i++)K.cylAt(s,i%2?2.5:-2.5,4.2,11,14.5,'#4a9a4c','#2f6b34',7);return K.done(15)}
// ---- a brick planter (prop 'planter'): brick sides, a rim, soil and two shrubs ----
function pvpPlanter(v){const K=pvpKit(v,0);K.box(-17,17,-6,6,0,12,'#a85a44','#8a4a3a').layer().box(-15,15,-4,4,12,12.15,'#5a3a22','#5a3a22').layer();
 K.cylAt(-7,0,6,12,20,'#3f8a42','#2f6b34',8).cylAt(7,0,6,12,19,'#4a9a4c','#2f6b34',8);return K.done(20)}
// ---- a cafeteria table (prop 'ctable'): a top on two pedestals, a bench along each side on their cross bars; the floor shows between ----
function pvpCTable(v){const K=pvpKit(v,126),GY='#8a8f98',TP='#d8d2c0',BN='#4a5a7a';
 for(const s of[14,112]){K.rod([s,0,0],[s,0,15],2.5,GY).rod([s,-15,7.5],[s,15,7.5],2,GY);for(const t of[-14.5,14.5])K.rod([s,t,0],[s,t,9],2,GY)}
 K.box(3,123,-7,7,15,17,TP,'#b8b2a0');for(const t of[[-17,-12],[12,17]])K.box(5,121,t[0],t[1],9,10.5,BN,'#3a4a68');
 K.box(30,38,-3,2,17,17.8,'#9aa0aa','#7a808a').box(31.5,36.5,-1.8,.8,17.8,18.3,'#e0c060','#c0a040').box(80,86,-1,4,17,17.8,'#9aa0aa','#7a808a');
 return K.done(18)}
// ---- lockers (kit-school.js arLockers, an area along a wall): a row of lockers standing, doors on both long sides; in pieces of five
// lockers so people sort against the part they stand by ----
function pvpLockers(g,o){if(!PVPQ||typeof document=='undefined'||!document.createElement||!document.createElement('canvas').getContext('2d').getImageData)return 0;
 const{x,y,w,h}=o,vert=h>w,L=vert?h:w,D=vert?w:h,b=cmCol(o.c,'#4a6a8a'),C=b=='#4a6a8a'?['#2a3e54','#5a7a98']:[pcSh(b,.58),pcSh(b,1.06)],H=44;let n=0;
 const tex=(k0,len)=>pvvMk(len,H,(q,W_,H_)=>{for(let k=0;k<len;k+=14){const i=(k0+k)/14|0,s_=Math.min(14,len-k),c=(i*7)%5==0?C[0]:(i*3)%4==0?C[1]:b;
  q.fillStyle='#16111c';q.fillRect(k,0,s_,H_);q.fillStyle=c;q.fillRect(k+1,1,s_-2,H_-2);q.fillStyle=pcSh(c,1.18);q.fillRect(k+1,1,s_-2,1);q.fillStyle='rgba(0,0,0,.45)';for(let j=0;j<3;j++)q.fillRect(k+3,5+j*2.5,s_-6,1);
  q.fillStyle='#c8ccd4';q.fillRect(k+s_-4,H_/2-2,1.5,4);q.fillStyle='rgba(0,0,0,.25)';q.fillRect(k+1,H_-4,s_-2,3)}});
 // which way the doors face: away from the wall the row stands against (+t is south for a row along x, west for one along y); the other
 // side is the lockers' plain back (the owner: the south row of the hallway showed its doors to the camera, Dec 11)
 const WS=PVMD&&PVMD.walls||[],near=(a0,a1,b)=>WS.some(q=>vert?(q.y<y+h-2&&q.y+q.h>y+2&&Math.abs((b?q.x:q.x+q.w)-(b?x+w:x))<7):(q.x<x+w-2&&q.x+q.w>x+2&&Math.abs((b?q.y:q.y+q.h)-(b?y+h:y))<7));
 const lo=near(0,0,0),hi=near(0,0,1),opt=o.o&&o.o.face,fwdPos=opt?(vert?opt=='w':opt=='s'):vert?!(lo&&!hi):!(hi&&!lo);   // lo: a wall north (west) of it, hi: south (east)
 const back=len=>pvvMk(len,H,(q,W_,H_)=>{q.fillStyle='#16111c';q.fillRect(0,0,W_,H_);q.fillStyle=pcSh(b,.72);q.fillRect(1,1,W_-2,H_-2);q.fillStyle=pcSh(b,.84);q.fillRect(1,1,W_-2,1);
  q.fillStyle='rgba(0,0,0,.22)';for(const t of[H_*.3,H_*.62])q.fillRect(1,Math.round(t),W_-2,1);q.fillStyle='rgba(255,255,255,.06)';for(const t of[H_*.3,H_*.62])q.fillRect(1,Math.round(t)+1,W_-2,1);
  q.fillStyle='rgba(0,0,0,.35)';for(let k=0;k<W_;k+=35)q.fillRect(k,1,1,H_-2);q.fillStyle='rgba(0,0,0,.2)';q.fillRect(1,H_-3,W_-2,2)});
 try{for(let k0=0;k0<L;k0+=70){const len=Math.min(70,L-k0),cx=vert?x+w/2:x+k0+len/2,cy=vert?y+k0+len/2:y+h/2,K=pvpKit({x:cx,y:cy,a:vert?Math.PI/2:0},len),T=tex(k0,len),Bk=back(len);
   K.box(0,len,-D/2,D/2,0,H,'#3a4048','#16111c',{nt:fwdPos?Bk:T,pt:fwdPos?T:Bk,end:pvvMk(D,H,(q,W_,H_)=>{q.fillStyle='#16111c';q.fillRect(0,0,W_,H_);q.fillStyle=pcSh(b,.8);q.fillRect(1,1,W_-2,H_-2)})});
   n+=pvpQueue(g,K.done(H))}}catch(e){return 0}return n}
// ---- the kitchen line (kit-school.js arKline, an area along the kitchen wall): ovens and steam tables standing, the front to the south ----
function pvpKline(g,o){if(!PVPQ||typeof document=='undefined'||!document.createElement||!document.createElement('canvas').getContext('2d').getImageData)return 0;
 const{x,y,w,h}=o,H=24;let n=0;
 try{for(let k=0;k+36<=w;k+=60){const st=(k/60)%2==0,K=pvpKit({x:x+k+18,y:y+h/2,a:0},36);
   const front=pvvMk(36,H,(q,W_,H_)=>{q.fillStyle='#16111c';q.fillRect(0,0,W_,H_);q.fillStyle=st?'#c8ccd4':'#4a4e58';q.fillRect(1,1,W_-2,H_-2);q.fillStyle='rgba(255,255,255,.25)';q.fillRect(1,1,W_-2,1);
    if(st){q.fillStyle='#8a8f98';q.fillRect(3,5,W_-6,1);q.fillRect(3,12,W_-6,1);q.fillStyle='#16111c';q.fillRect(W_/2-4,7,8,2)}else{q.fillStyle='#16111c';q.fillRect(4,7,W_-8,13);q.fillStyle='#2a2c34';q.fillRect(5,8,W_-10,11);q.fillStyle='rgba(255,170,90,.35)';q.fillRect(6,13,W_-12,5);q.fillStyle='#c8ccd4';q.fillRect(6,4,W_-12,1.5);for(let i=0;i<4;i++){q.fillStyle='#16111c';q.fillRect(6+i*7,1.5,2,2)}}});
   const top=pvvMk(h,36,(q,W_,H_)=>{q.fillStyle='#3a3d46';q.fillRect(0,0,W_,H_);if(st){q.fillStyle='#d8d4c8';q.fillRect(2,6,Math.min(10,W_-4),24);q.fillStyle='#a8a498';q.fillRect(3,17,Math.min(8,W_-6),1)}else{q.fillStyle='#16111c';for(const[a,c]of[[8,9],[8,27],[20,9],[20,27]]){q.beginPath();q.arc(Math.min(a,W_-5),c,4,0,7);q.fill()}q.fillStyle='#5a5e66';q.fillRect(0,0,W_,2)}});
   K.box(0,36,-h/2,h/2,0,H,'#3a3d46','#2a2c34',{top,long:front});
   n+=pvpQueue(g,K.done(H))}
  // the steel hood over the line (option hood): from the wall behind it out past the front, a light strip under its front edge, a duct up
  if(ao(o,'hood',0)){const WS=PVMD&&PVMD.walls||[],q=WS.find(q=>q.x<x+w&&q.x+q.w>x&&y-(q.y+q.h)>=-1&&y-(q.y+q.h)<14),t0=q?-(y+h/2-(q.y+q.h)):-h/2,t1=h/2+5,K=pvpKit({x:x+w/2,y:y+h/2,a:0},w);
   const st=(W_,H_,lip)=>pvvMk(W_,H_,(q_,a,b)=>{q_.fillStyle='#16111c';q_.fillRect(0,0,a,b);q_.fillStyle='#c8ccd4';q_.fillRect(1,1,a-2,b-2);q_.fillStyle='rgba(255,255,255,.18)';for(let i=0;i<a;i+=5)q_.fillRect(i,1,1,b-2);if(lip){q_.fillStyle='#8a9098';q_.fillRect(1,b-4,a-2,3);q_.fillStyle='#fff2c8';q_.fillRect(3,b-2,a-6,1)}});
   K.box(0,w,t0,t1,60,74,'#d8dce4','#8a9098',{pt:st(w,14,1),end:st(t1-t0,14,0),top:st(t1-t0,w,0)});K.layer().box(w/2-14,w/2+14,t0,t0+12,74,100,'#c8ccd4','#8a9098');
   const M=K.done(100);M.shadow=g_=>pvpShadow(g_,M.S,.25,.2);M.wm=1;n+=pvpQueue(g,M)}   // the hood hangs on the wall: fades with it
 }catch(e){return 0}return n}

// rocks, long grass, bushes and hedges stand up only on the maps listed in PVYARD (opt: the owner's choice per map: the School, Dec 9;
// Dave's House keeps them flat)
const PVYARD=new Set(['builtin-school','builtin-warehouse']);   // the Warehouse (Dec 11): its two bushes
Object.assign(PVVP,{rock:{m:pvpRock,d:4,opt:1},tuft:{m:pvpTuft,d:2,opt:1},bush:{m:pvpBush,d:5,opt:1},hedge:{m:pvpHedge,d:6,opt:1},planter:{m:pvpPlanter,d:6},ctable:{m:pvpCTable,d:9}});
Object.assign(PVVP,{fntn:{m:pvpFountain,d:26},swing:{m:pvpSwing,d:4},slide:{m:pvpSlide,d:8},jgym:{m:pvpJgym,d:5},hoop:{m:pvpHoop,d:3},picnic:{m:pvpPicnic,d:20},
 lamp:{m:pvpLamp,d:3},plight:{m:pvpPLight,d:4},floodlight:{m:pvpFlood,d:4}});
