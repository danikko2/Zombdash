//# world/s5-ruins-3.js — Temple of Nobody (map 24), third part: the ways over the water and what comes out of it. Rope bridges that sag and sway under whoever is on them and can be cut loose, the hollow fallen tree one walks through, stepping stones,
//# how high the ground is where somebody stands; the dead that rise from the water with rings round them and climb over its rim (Dec 25, 2026)
//# Names start with rui / RUI, as in world/s5-ruins.js.

// ================= how high one stands =================
// People, bodies, shots and shadows are drawn as high as the ground is (City Park's pkmUp and the rest ask pkmLift). Here: zones [x0, y0, x1, y1, f(x, y) → height or null]
const RUIZN=[];   // f(V, d) → zones, asked once when the map is made
RUIMK.push((V,d)=>{V.RUZ=[];for(const f of RUIZN)V.RUZ.push(...f(V,d)||[])});
function ruiLift(x,y){const L=HS.PV.RUZ;if(L)for(const q of L)if(x>=q[0]&&x<=q[2]&&y>=q[1]&&y<=q[3]){const z=q[4](x,y);if(z)return{z}}return null}
{const l0=pkmLift;pkmLift=function(x,y){return ruiIs()?ruiLift(x,y+(HS.FT?CMFTY:0)):l0.apply(this,arguments)}}
{const f0=cmFxData;cmFxData=function(d){const R=f0.apply(this,arguments);if(!ruiOn(d))return R;const O=R||{A:[],T:[],E:[],O:[]};if(!O.pkm)O.pkm={B:[],T:[{x:-1e5,y:-1e5,a:0}],D:[],U:[]};return O}}

// ================= rope bridges =================
// An area (kind ruirope) that runs north to south over deep water: its boards are drawn one by one, each as low as the ropes hang there. sag: how far its middle hangs; sway: px to either side with a crowd on it; fall: seconds it takes to swing down once
// it is cut, rise: until it is back up at the next break; reach: how near a post one has to be to cut it; bite: what it costs a big one (a share of its health) to go down with it, hearts: what it costs one of us
const RUIBR={sag:16,sway:1.2,crowd:4.2,fall:1.15,rise:1.6,reach:54,bite:.22,hearts:1,plank:12.6,rail:38};
const ruiPlankTx=i=>ruiTx('plank|'+i,84,12,(q,w,h)=>{const C=['#7a5c3c','#8a6a46','#6b4f33','#957450','#5f4a34'],c=C[i%5],r=k=>pvHash(k,i,9501);const x0=2+r(1)*4,x1=w-2-r(2)*5;spR(q,'#15100b',x0,1,x1-x0,h-1);spR(q,c,x0+1,1,x1-x0-2,h-3);spR(q,pcSh(c,1.25),x0+1,1,x1-x0-2,1.4);spR(q,pcSh(c,.66),x0+1,h-4,x1-x0-2,2);for(let k=0;k<9;k++)spR(q,k%2?pcSh(c,.8):pcSh(c,1.12),x0+3+r(k+3)*(x1-x0-20),3+r(k+13)*(h-8),6+r(k+23)*14,1);if(r(4)<.3)spR(q,'#4c6a3c',x0+r(5)*(x1-x0-16),2,8+r(6)*10,2);if(r(7)<.22){const u=x0+10+r(8)*(x1-x0-30);q.clearRect(u,h-6,7+r(9)*7,6)}for(const x of[7,w-10]){spR(q,'#c9b07c',x,0,3,h);spR(q,'#8d7748',x,h/2,3,2)}});
RUIMK.push((V,d)=>{V.RUB=(d.areas||[]).filter(a=>a.a=='ruirope').map((o,i)=>({o,i,x:o.x+o.w/2,w:o.w,y0:o.y,y1:o.y+o.h,L:o.h,k:0,dn:0,from:1,W:[],sw:RUIBR.sway,F:[],R:[],box:[o.x-2,o.y+10,o.w+4,o.h-20,2]}))});
// how low its boards hang at u (0 at its north end … 1): the ropes' own curve and a dip under everybody on it
function ruiBrH(b,u){let h=-RUIBR.sag*4*u*(1-u);for(const w of b.W){const e=(u-w[0])*b.L/46;if(e>-2.4&&e<2.4)h-=w[1]*Math.exp(-e*e)}return h}
// a spot of it: s px from its north end, across px from its middle, up px over its boards → where that is now (up, or swinging down from the end that still holds)
function ruiBrAt(b,s,across,up,t){const u=ruiCl(s/b.L,0,1),sy=b.sw*Math.sin(t*1.9+b.i*2+u*1.4)*4*u*(1-u);if(b.k<=0)return[b.x+across+sy,b.y0+s,ruiBrH(b,u)+up];const hold=b.from>0?b.y0:b.y1,dir=b.from>0?1:-1,q=b.from>0?s:b.L-s,a=b.k*b.k*1.5708,ca=Math.cos(a),sa=Math.sin(a),wob=b.k>=1?Math.sin(t*1.3+q*.02)*2.2*Math.min(1,q/120):0;return[b.x+across+sy*(1-b.k)+wob,hold+dir*(q*ca+(9+q*.2)*sa)+dir*up*sa*.5,-q*sa*.98+ruiBrH(b,u)*(1-b.k)+up*ca]}
function ruiBrDraw(g,c,b,t,near){const x0=cam.x-60;if(b.x+b.w<x0||b.x-b.w>cam.x+W+60||b.y0>cam.y+H+40||b.y1<cam.y-120)return;const P=(s,a,h)=>{const p=ruiBrAt(b,s,a,h,t);return c.pr(p[0],p[1],p[2])},hw=b.w/2-3,low=-(b.d||160)-4,rope=(a,hf,w,col,from=0,to=b.L)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();const n=18;let on=0;for(let i=0;i<=n;i++){const s=from+(to-from)*i/n,q=ruiBrAt(b,s,a,hf(s/b.L),t);if(q[2]<low){on=0;continue}const p=c.pr(q[0],q[1],q[2]);on?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);on=1}g.stroke()},rail=u=>RUIBR.rail+16*(2*u-1)**2,
  side=a=>{for(let s=14;s<b.L-6;s+=26){const u=s/b.L,p0=ruiBrAt(b,s,a,0,t);if(p0[2]<low)continue;const p=c.pr(...p0),q=P(s,a,rail(u));g.strokeStyle='#1c150d';g.lineWidth=2.6;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke();g.strokeStyle='#a48c5a';g.lineWidth=1.3;g.stroke()}rope(a,rail,5,'#17110a');rope(a,rail,3,'#b59a62');rope(a,u=>rail(u)+1,1,'#dcc58c')};
 if(near){if(b.k>0)return;side(c.x>b.x?hw:-hw);return}
 const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 // (swinging down it is under the bank's edge: only what is over the gorge shows)
 if(b.k>.02&&b.S){g.save();g.beginPath();const P_=b.S.P,far=b.from>0?b.y0:b.y1;pkmTrace(g,P_);g.rect(b.x-70,b.from>0?far-90:far-4,140,94);g.clip()}
 // the ropes under the boards, the boards from the far end to the near
 for(const a of[-hw+5,hw-7])rope(a,()=>-3,4,'#241a10');const n=Math.floor(b.L/RUIBR.plank);for(let j=0;j<n;j++){const i=b.k>0&&b.from>0?n-1-j:j,gone=pvHash(i,b.i,9503)<.055&&i>3&&i<n-3;if(gone)continue;const s=(i+.1)*RUIBR.plank,A=ruiBrAt(b,s,-hw,0,t);if(A[2]<low)continue;const B=ruiBrAt(b,s,hw,0,t),D=ruiBrAt(b,s+RUIBR.plank*.86,-hw,0,t),tl=(pvHash(i,b.i,9504)-.5)*2.4,a=c.pr(A[0],A[1]+tl,A[2]),q=c.pr(B[0],B[1]-tl,B[2]),e=c.pr(D[0],D[1]+tl,D[2]),T=ruiPlankTx(Math.floor(pvHash(i,b.i,9505)*10));g.save();g.transform((q[0]-a[0])/84,(q[1]-a[1])/84,(e[0]-a[0])/12,(e[1]-a[1])/12,a[0],a[1]);g.drawImage(T,0,0);g.restore()}
 side(-hw);side(hw);if(b.k>.02&&b.S)g.restore();
 // where its loose end was tied: a frayed stub at each post
 if(b.k>0){const y=b.from>0?b.y1:b.y0;for(const s of[-1,1]){const p=c.pr(b.x+s*44,y,44);g.strokeStyle='#b59a62';g.lineWidth=2.4;g.beginPath();g.moveTo(p[0],p[1]);g.quadraticCurveTo(p[0]-s*6,p[1]+8,p[0]-s*4+Math.sin(t*2)*2,p[1]+18);g.stroke()}}g.imageSmoothingEnabled=sm}
RUILOW.push((V,t)=>{const c=pkmEye();for(const b of V.RUB||[]){if(!b.d){const S=(V.RUD||[]).find(S=>cmPolyIn(S.P,b.x,(b.y0+b.y1)/2));b.S=S;b.d=S?S.d:160}ruiBrDraw(X,c,b,t,0);ruiFallers(X,c,b,t)}});
RUIAIR.push((V,t)=>{if(!ruiReal())return;const c=pkmEye();for(const b of V.RUB||[])ruiBrDraw(X,c,b,t,1)});
// (its shade far down on the river)
RUIDW.push((S,g,c,t)=>{const V=HS.PV;for(const b of V.RUB||[]){if(b.k>.5||b.x+90<cam.x-60||b.x-90>cam.x+W+60||b.d&&b.S!==S)continue;const p=c.pr(b.x-b.w/2+26,b.y0,S.hw),q=c.pr(b.x+b.w/2+26,b.y1,S.hw);g.fillStyle='rgba(2,8,12,.36)';g.fillRect(p[0],p[1],q[0]-p[0],q[1]-p[1])}for(const o of V.RULG||(V.RULG=(HS.MD||{}).obj?(HS.MD.obj||[]).filter(o=>o.k=='ruilog'):[])){const p=c.pr(o.x-50,o.y-RUILG.L,S.hw),q=c.pr(o.x+96,o.y+RUILG.L,S.hw);g.fillStyle='rgba(2,8,12,.42)';g.fillRect(p[0],p[1],q[0]-p[0],q[1]-p[1])}void t});
RUIZN.push(V=>(V.RUB||[]).map(b=>[b.x-b.w/2,b.y0,b.x+b.w/2,b.y1,(x,y)=>b.k>0?0:ruiBrH(b,(y-b.y0)/b.L)]));
cmAddArea({id:'ruirope',n:'Rope bridge over deep water (runs north to south; can be cut at its posts)',cat:'build',fl:null,walk:1,def:{w:76,h:380,o:{}},opts:[],min:[56,120],pri:-40,f(g,o){if(ruiOn()&&lflMk())return;for(let y=o.y;y<o.y+o.h-8;y+=12){g.fillStyle='#2a1e12';g.fillRect(o.x+2,y,o.w-4,11);g.fillStyle=y/12%2<1?'#8a6a46':'#7a5c3c';g.fillRect(o.x+3,y+1,o.w-6,9)}for(const x of[o.x+3,o.x+o.w-5]){g.fillStyle='#b59a62';g.fillRect(x,o.y,2,o.h)}}});
// a post at its end: a trunk as thick as a leg, bark still on it, the ropes tied round
ruiReg('ruipost','Post of a rope bridge',v=>{const K=pvpKit(v,0),h=60;K.cylAt(0,0,8,0,3,'#5b5f50','#3d4238',10).layer();K.cylAt(0,0,6,0,h,'#8a6a46','#5c4227',10).layer();K.cylAt(0,0,4.4,h,h+.3,'#a5834f','#a5834f',9);for(let i=0;i<5;i++)K.cylAt(0,0,7.2,38+i*2.7,40.4+i*2.7,i%2?'#d0b67c':'#b89c64',i%2?'#a88e58':'#947b4a',10);K.layer();for(let i=0;i<3;i++)K.cylAt(0,0,6.6,6+i*2.6,8.4+i*2.6,'#c2a872','#9c8450',10);K.rod([0,6,48],[3,10,34],1.6,'#c9b07c');return K.done(h+1)},[-7,-8,7,7],{w:22,h:66,so:1});

// ---------- cut loose ----------
const ruiOnBr=(b,p,m=0)=>Math.abs(p.x-b.x)<b.w/2+m&&p.y+(HS.FT?CMFTY:0)>b.y0+16-m&&p.y+(HS.FT?CMFTY:0)<b.y1-16+m;
// the bridge a player could cut from where he stands: at one of its ends, on firm ground, a wave on, nobody of us on it
function ruiCutAt(p){const V=ruiIs()?HS.PV:null;if(!V||!V.RUB||!alive(p)||BRK||mode!='play'||p.dn)return null;for(const b of V.RUB){if(b.dn||b.k>0||Math.abs(p.x-b.x)>b.w/2+36)continue;const f=p.y+(HS.FT?CMFTY:0),e=Math.abs(f-b.y1)<RUIBR.reach&&f>b.y1-14?1:Math.abs(f-b.y0)<RUIBR.reach&&f<b.y0+14?-1:0;if(!e||PL.some(q=>q!==p&&!q.dead&&ruiOnBr(b,q,6)))continue;return{b,e}}return null}
function ruiSever(b,e,p){const P0=P;P=p||P;b.dn=1;b.from=e;b.k=.001;b.t=0;wrkAdd([b.box]);sfx('jnsnap',b.x,e>0?b.y1:b.y0,1);sfx('ruicrk',b.x,(b.y0+b.y1)/2,1);shk=Math.max(shk,.12);
 // whoever is on it goes down with it
 let n=0;for(const z of zs){if(!(z.hp>0)||z.alt>4||!ruiOnBr(b,z,4))continue;const T=ZT[z.t];if(T.boss||T.sv||typeof mbIs=='function'&&mbIs(z.t)){const y=z.y>(b.y0+b.y1)/2?b.y1+34:b.y0-40;z.y=y;hurt(z,(z.mh||z.m0||z.hp)*RUIBR.bite,0,0);continue}
  b.F.push({z,x:z.x,y:z.y+(HS.FT?CMFTY:0),h:ruiBrH(b,(z.y-b.y0)/b.L),v:-20-Math.random()*60,a:0,w:(Math.random()-.5)*7,vx:(Math.random()-.5)*30});z.hp=0;z.gone=1;kills++;P.k=(P.k||0)+1;try{pKill(z,T);zCash(T);gainXP(T.v>20?3:1)}catch(q){}n++}
 zs=zs.filter(z=>!z.gone);if(n)FT.push({x:b.x,y:(b.y0+b.y1)/2-30,t:n+(n>1?' WENT DOWN WITH IT':' WENT DOWN WITH IT'),c:'#a6ffe6',l:1.8});
 for(const q of PL)if(!q.dead&&q!==p&&ruiOnBr(b,q,2))ruiWash(q);P=P0}
// one of us in the river: out again at the ford, a heart poorer
function ruiWash(p){const f=RUIFORD;p.hp=Math.max(1,p.hp-RUIBR.hearts);p.inv=Math.max(p.inv||0,2.5);p.x=f[0]+(Math.random()-.5)*50;p.y=f[1];push(p,9);FT.push({x:p.x,y:p.y-40,t:'WASHED OUT AT THE FORD',c:'#9ad8ff',l:2});sfx('lflplop',p.x,p.y,1)}
const RUIFORD=[520,2500];
RUITK.push(dt=>{const V=HS.PV;for(const b of V.RUB||[]){const W_=[];let n=0;const f=HS.FT?CMFTY:0;for(const p of PL)if(!p.dead&&ruiOnBr(b,p,8)){W_.push([(p.y+f-b.y0)/b.L,4]);if(p.mv)n+=1.5}for(const z of zs)if(z.hp>0&&!(z.alt>4)&&ruiOnBr(b,z,8)){if(W_.length<14)W_.push([(z.y+f-b.y0)/b.L,ZT[z.t].r>18?8:3.4]);n++}b.W=W_;b.sw+=(RUIBR.sway+Math.min(1,n/9)*RUIBR.crowd-b.sw)*Math.min(1,dt*2);
  // it creaks under them
  if(n>0&&mode=='play'){b.ck=(b.ck||0)-dt*(1+n*.3);if(b.ck<=0){b.ck=.9+Math.random()*1.4;sfx('ruicreak',b.x,(b.y0+b.y1)/2,.5+Math.min(.5,n*.06))}}
  if(b.dn==1){b.k=Math.min(1,b.k+dt/RUIBR.fall);if(b.k>=1&&!b.hit){b.hit=1;sfx('jncrash',b.x,b.from>0?b.y0:b.y1,.7)}if(BRK&&b.k>=1){b.dn=2;b.hit=0;sfx('ruicreak',b.x,b.y0,1)}}
  else if(b.dn==2){b.k=Math.max(0,b.k-dt/RUIBR.rise);if(b.k<=0){b.dn=0;wrkRm([b.box])}}
  for(const q of b.F){q.v-=900*dt;q.h+=q.v*dt;q.a+=q.w*dt;q.x+=q.vx*dt;if(q.h<-(b.d||160)){q.done=1;b.R.push({x:q.x,y:q.y,t:0});sfx('lflplop',q.x,q.y,.9)}}if(b.F.length)b.F=b.F.filter(q=>!q.done);for(const r of b.R)r.t+=dt;if(b.R.length)b.R=b.R.filter(r=>r.t<1.6)}});
function ruiFallers(g,c,b,t){for(const r of b.R)for(let i=0;i<3;i++){const u=r.t*.9-i*.2;if(u<0||u>1)continue;const p=c.pr(r.x,r.y,-(b.d||160));g.strokeStyle='rgba(224,246,246,'+(.8*(1-u)).toFixed(2)+')';g.lineWidth=2.4;g.beginPath();g.ellipse(p[0],p[1],6+u*46,3+u*22,0,0,7);g.stroke();if(!i&&u<.4)for(let k=0;k<8;k++){const a=k*.8;g.fillStyle='rgba(236,252,252,.8)';g.fillRect(Math.round(p[0]+Math.cos(a)*u*50),Math.round(p[1]-Math.sin(u*7.8)*26*(1-k%3*.2)+Math.sin(a)*8),3,3)}}
 for(const q of b.F){const p=c.pr(q.x,q.y,q.h),s=1/(1-q.h/PVZ),z=q.z;g.save();try{g.translate(p[0],p[1]-20*s);g.rotate(q.a);g.scale(s,s);g.translate(-z.x,-z.y);z._rd=1;zDr(z)}catch(e){ruiSay('faller',e)}finally{z._rd=0;g.restore()}}}
// E on the keyboard, A on a controller, a button on a touch screen, as at a garage door
{const u0=gbUse;gbUse=function(p){if(ruiIs()){const u=ruiUseAt(p);if(u){u.go();return 1}}return u0.apply(this,arguments)}}
{const n0=gbNear;gbNear=function(p){const g=n0.apply(this,arguments);if(g||!ruiIs())return g;const u=ruiUseAt(p);return u?{open:0,t:u.t}:g}}
const RUIUSE=[];   // what one can use on this map: f(p) → {t what the button says, x, y where it says so, go()} or null
RUIUSE.push(p=>{const q=ruiCutAt(p);return q?{t:'CUT THE BRIDGE',x:q.b.x,y:(q.e>0?q.b.y1+4:q.b.y0-4)-62,go:()=>ruiSever(q.b,q.e,p)}:null});
function ruiUseAt(p){if(mode!='play'||!p||!alive(p)||p.dn)return null;for(const f of RUIUSE){const u=f(p);if(u)return u}return null}
{const t0=gbTop;gbTop=function(){t0.apply(this,arguments);if(!ruiIs()||mode!='play')return;for(const p of PL){const u=ruiUseAt(p);if(!u)continue;const k=(bnTch()&&!MPn?'':bnPad(p)?'A · ':'E · ')+u.t;X.save();X.font='9px "Press Start 2P", ui-monospace, monospace';X.textAlign='center';X.lineWidth=3;X.strokeStyle='#070a08';X.fillStyle='#ffcf40';X.strokeText(k,u.x,u.y);X.fillText(k,u.x,u.y);X.restore()}}}

// ================= the fallen tree =================
// A giant that fell across the gorge long ago and is hollow: one walks through it. Two pieces of one carving: its floor and sides under the people, its upper half over them (it thins while somebody is inside)
const RUILG={L:216,r:66,in:47,cut:44};   // half its length, how thick, how wide it is inside, from which height on it is over people
const ruiLogC=()=>ruiCarve('log',()=>{const{L,r}=RUILG,ri=RUILG.in,cz=44,bark=(x,y,z)=>{const a=Math.atan2(z-cz,x),n=ruiN3(Math.cos(a)*4.2+9,y/46,Math.sin(a)*4.2+9,61),f=Math.abs((n*7)%1-.5)*2;return r-3+f*5+(ruiN3(x/14,y/20,z/14,62)-.5)*5+Math.max(0,(y-L*.55)/(L*.45))**2*13},P=[RUIB.any([-r-22,-L,cz-r-18,r+22,L,cz+r+22],(x,y,z)=>{const d=Math.hypot(x,z-cz),e=(ruiN3(x/9,3,z/9,63)-.5)*34*(y<0?1:.2);return Math.max(d-bark(x,y,z),-L+18+e-y,y-L+2)*.8})];
 // its roots, a fan at the south end, bent and broken
 for(let i=0;i<13;i++){const a=-.55+i/12*4.25,q=pvHash(i,1,9511),l=30+q*44,c=Math.cos(a),s=Math.sin(a),x0=c*(r+3),z0=cz+s*(r+3);if(z0<-6)continue;const p=[x0+c*l*.55,L-6+q*12,z0+s*l*.55],e=[x0+c*l+(q-.5)*24,L-20+pvHash(i,2,9511)*30,z0+s*l*.9-8];P.push(RUIB.limb([x0-c*16,L-26,z0-s*16],p,12,7.5,6),RUIB.limb(p,e,7.5,2.6,3),RUIB.limb(p,[p[0]+(pvHash(i,3,9511)-.5)*30,p[1]+10,p[2]+s*18-4],4.6,1.6,2))}
 // branches that broke off, shelves of fungus
 for(const[y,a,l]of[[-120,.9,26],[-40,2.4,20],[60,1.2,30]])P.push(RUIB.limb([Math.cos(a)*r*.8,y,cz+Math.sin(a)*r*.8],[Math.cos(a)*(r+l),y-14,cz+Math.sin(a)*(r+l)],13,8,5));
 // hollow from end to end, a hole in its roof
 P.push(RUIB.any([-ri-4,-L-20,-4,ri+4,L+20,cz+ri+8],(x,y,z)=>Math.hypot(x,(z-cz-2)*1.02)-ri-(ruiN3(x/16,y/24,z/16,64)-.5)*7,2,1),RUIB.ball(14,-70,cz+r,40,52,44,2,1),RUIB.ball(-20,96,cz+r+4,22,30,34,2,1));
 for(const p of P)if(p.b[2]<-24)p.b[2]=-24;return{w:r+66,d:L+34,z0:-22,z1:cz+r+48,st:2,q:2,P,sd:61,rmp:'wood',t0:.1,noise:16,moss:.34,mn:28,mz:0,tone:(x,y,z,gx,gy,gz)=>{const d=Math.hypot(x,z-cz);if(d<ri+5&&y>-L+10&&y<L-6)return 3+(gz>.5?-1:0)+(Math.sin(y*.42)>.8?.9:0);const a=Math.atan2(z-cz,x);return Math.sin(a*34+ruiN3(x/20,y/30,z/20,65)*9)>.55?1.5:0}}});

ruiReg('ruilog','Hollow fallen giant over the gorge: floor and sides (runs north to south)',v=>{const C=ruiLogC(),M=ruiFig(v,C,{hide:[[-60,-200,-44,200,0,44],[44,-200,60,200,0,44]],sh:[],dr:{z1:RUILG.cut},nosh:0});M.low=1;M.S=[];M.shadow=g=>{g.fillStyle='rgba(8,10,14,.34)';for(const s of[-1,1])g.fillRect(v.x-RUILG.r-6,v.y+(s<0?-RUILG.L:RUILG.L-70),RUILG.r*2+26,70)};M.H=RUILG.cut;M.zt=RUILG.cut;M.pf.z1=RUILG.cut;return M},null,{w:200,h:460});
CMFTB.ruilog={bs:[[-62,-216,-43,-168],[43,-216,62,-168],[-62,150,-43,216],[43,150,62,216]],s:1};
ruiReg('ruilogtop','Hollow fallen giant: its upper half, over people',v=>{const C=ruiLogC(),M=ruiFig(v,C,{nosh:1,dr:{z0:RUILG.cut}});M.ov=1;M.h0=RUILG.cut-10;M.ovm=.2;M.HX=[];M.pf={fl:1,hf:78,rr:.5,rb:1,z0:RUILG.cut,z1:C.z1};return M},null,{w:200,h:460});
cmAddArea({id:'ruiway',n:'Way over deep water (what one sees of it is another piece)',cat:'build',fl:null,walk:1,def:{w:84,h:380,o:{}},opts:[],min:[40,40],pri:-41,f(g,o){if(ruiOn()&&lflMk())return;g.fillStyle='#5c4630';g.fillRect(o.x,o.y,o.w,o.h)}});
RUIZN.push((V,d)=>(d.obj||[]).filter(o=>o.k=='ruilog').map(o=>[o.x-44,o.y-RUILG.L-6,o.x+44,o.y+RUILG.L+6,(x,y)=>{const e=Math.min(1,(y-(o.y-RUILG.L-6))/26,(o.y+RUILG.L+6-y)/26),q=(x-o.x)/46;return(3+Math.min(13,q*q*15))*ruiSm(e)}]));

// ================= stepping stones =================
const ruiStoneC=i=>ruiCarve('step'+i,()=>{const P=[RUIB.any([-25,-19,-8,25,19,11],(x,y,z)=>{const a=Math.atan2(y,x),r=1+.11*Math.sin(a*3+i*2)+.07*Math.sin(a*5+i);return Math.max((Math.hypot(x/22,y/16)-r)*15,z-9-(ruiN3(x/7,y/7,1,i+71)-.5)*2.4,(Math.hypot(x/22,y/16)-r+z*.02)*14)*.8})];return{w:26,d:20,z0:-6,z1:11,st:1,q:1,P,sd:i+70,t0:1,moss:.5,wet:3}});
ruiReg('ruistone','Stepping stone (one walks over it)',v=>{const M=ruiFig(v,ruiStoneC(Math.floor(ruiV(v)*3.99)),{nosh:1});M.low=1;M.S=[];M.HX=[];return M},null,{w:56,h:44});
RUIDRY.push(d=>(d.obj||[]).filter(o=>o.k=='ruistone').map(o=>({x:o.x-19,y:o.y-11,w:38,h:22})));
RUIZN.push((V,d)=>(d.obj||[]).filter(o=>o.k=='ruistone').map(o=>[o.x-22,o.y-16,o.x+22,o.y+16,(x,y)=>{const e=1-Math.hypot((x-o.x)/22,(y-o.y)/16);return e>0?9*ruiSm(Math.min(1,e*4)):0}]));

// ================= out of the water =================
// Where one of the dead comes up on this map: in water one can wade through he rises where he stands; at the rim of deep still water he climbs over it. share: how many of those who crawl out do it here (Game Balance)
const RUIWT={share:.55,rise:1.7,min:230};
RUIMK.push((V,d)=>{const L=[];for(const f of V.RUW||[]){const b=f.bb,C=f.P.concat([f.P[0]]);for(let y=b.y0+30;y<b.y1;y+=62)for(let x=b.x0+30;x<b.x1;x+=74){const X_=x+(ruiR(x,y,51)-.5)*40,Y_=y+(ruiR(x,y,52)-.5)*34;if(X_>40&&Y_>40&&X_<WW-40&&Y_<WH-40&&cmPolyIn(f.P,X_,Y_)&&cmPolyDist(C,X_,Y_)>20)L.push({x:X_,y:Y_,k:0})}}
 // (the rim: a stride onto the stone, n points out over the water)
 for(const S of V.RUD||[])if(S.k=='block')for(const e of S.E){if(e.out||e.l<50)continue;for(let s=26;s<e.l-20;s+=70){const u=s/e.l,x=e.a[0]+(e.b[0]-e.a[0])*u-e.n[0]*20,y=e.a[1]+(e.b[1]-e.a[1])*u-e.n[1]*20;L.push({x,y:y-(HS.FT?CMFTY:0),k:1,n:e.n,d:S.d})}}V.RUWS=L});
{const z0=zsPick;zsPick=function(t){const r=z0.apply(this,arguments),V=ruiIs()?HS.PV:null;if(!V||!V.RUWS||!r||!r[2]||!(Math.random()<RUIWT.share)||ZT[t].r>22)return r;const F=zsF(),A=PL.filter(alive),nr=Math.max(RUIWT.min,(+ZSPN.near||0)*.7),fr=(+ZSPN.far||700)*1.15,L=[];for(const q of V.RUWS){if(A.some(p=>Math.hypot(p.x-q.x,p.y-q.y)<RUIWT.min))continue;const w=zsW(F,q.x,q.y);if(w>=nr&&w<=fr&&!ruiShut(q.x,q.y))L.push(q)}if(!L.length)return r;const q=L[Math.random()*L.length|0],x=q.x+rnd(-10,10),y=q.y+rnd(-8,8),m=!q.k&&!ruiShut(x,y);return[m?x:q.x,m?y:q.y,2,0,q]}}
const ruiShut=(x,y)=>!!bl[Math.floor(y/gs)*gw+Math.floor(x/gs)]||zsWall(x,y,10);   // nobody stands there
{const r0=zRise;zRise=function(z){if(!ruiIs())return r0.apply(this,arguments);const V=HS.PV,q=(V.RUWS||[]).find(q=>Math.abs(q.x-z.x)<14&&Math.abs(q.y-z.y)<12&&(q.k||lflWet(z.x,z.y+LFLWD.feet)>.2));if(!q)return r0.apply(this,arguments);z.ri=z.rT=RUIWT.rise;z.rw=q;z.sf=1;sfx('lflplop',z.x,z.y,.5,.7)}}
{const d0=zRiseDr;zRiseDr=function(z){return z.rw&&ruiIs()?ruiRiseDr(z):d0.apply(this,arguments)}}
function ruiRiseDr(z){const u=ruiCl(1-z.ri/z.rT,0,1),q=z.rw,t=ruiT(),f=HS.FT?CMFTY:0,g=X;if(q.k){// over the rim: a hand first, then he pulls himself up
  const c=pkmEye(),e=ruiSm(ruiCl((u-.18)/.82,0,1)),x=z.x+q.n[0]*30*(1-e),y=z.y+f+q.n[1]*30*(1-e),h=-(q.d+14)*(1-e)**1.4,p=c.pr(x,y,h),w=c.pr(z.x+q.n[0]*30,z.y+f+q.n[1]*30,-q.d),r=c.pr(z.x+q.n[0]*19,z.y+f+q.n[1]*19,0);for(let i=0;i<3;i++){const v=(t*.9+i/3)%1;g.strokeStyle='rgba(206,240,238,'+(.6*(1-v)*(1-u*.6)).toFixed(2)+')';g.lineWidth=1.8;g.beginPath();g.ellipse(w[0],w[1],6+v*26,3+v*12,0,0,7);g.stroke()}
  if(u<.5){const a=Math.min(1,u*6);g.fillStyle=ZT[z.t].c||'#7d9f5a';for(const s of[-1,1]){g.fillRect(Math.round(r[0]+s*8-2),Math.round(r[1]-3*a),5,Math.round(4*a));for(let k=-1;k<2;k++)g.fillRect(Math.round(r[0]+s*8+k*2),Math.round(r[1]-5*a),1,3)}}
  if(e>0){g.save();try{if(q.n[1]<-.5){g.beginPath();g.rect(z.x-120,r[1]-260,240,260);g.clip()}else{g.beginPath();g.rect(z.x-120,w[1]-300,240,300+(q.n[1]>.5?4:0));g.clip()}g.translate(p[0]-z.x,p[1]-z.y-f);z._rd=1;zDr(z)}finally{z._rd=0;g.restore()}}return}
 // in the water: rings, bubbles, his head, and he stands up in it
 const L=z.y+LFLWD.feet+2,e=u<.3?0:1-Math.pow(1-(u-.3)/.7,2);for(let i=0;i<4;i++){const v=(t*.7+i/4)%1;g.strokeStyle='rgba(206,240,238,'+(.66*(1-v)*Math.min(1,u*5)).toFixed(2)+')';g.lineWidth=2;g.beginPath();g.ellipse(z.x,L,5+v*38,2.4+v*17,0,0,7);g.stroke()}for(let i=0;i<7;i++){const v=(t*1.4+i*.31)%1;g.fillStyle='rgba(220,246,244,'+(.7*(1-v)).toFixed(2)+')';g.fillRect(Math.round(z.x+Math.sin(i*2.4)*13),Math.round(L-2-v*4+Math.cos(i*3)*5),2+i%2,2)}
 if(e>0){g.save();try{g.beginPath();g.rect(z.x-120,z.y-300,240,L-z.y+300);g.clip();g.translate(Math.sin(u*30)*(1-e)*1.6,(1-e)*60);z._rd=1;zDr(z)}finally{z._rd=0;g.restore()}g.fillStyle='rgba(222,248,246,.6)';g.fillRect(Math.round(z.x-10),Math.round(L-1),20,1)}}
// (up, he stands in it: the mark goes)
RUITK.push(()=>{for(const z of zs)if(z.rw&&!(z.ri>0))z.rw=null});
