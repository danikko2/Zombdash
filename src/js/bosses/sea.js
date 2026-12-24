//# bosses/sea.js — the ocean fight, the end of Port Mortem: out at sea in George's fishing boat, Gill comes up again, five times as big (Dec 23, 2026; version 2, Dec 24): the level, the wheel, everybody on her deck, the camera, the order things are drawn in
// ---------- the ocean fight (campaign, after George and Gill in the port, bosses/george.js) ----------
// The owner: "you actually go out into open water and what you don't realize is that Gil went into the water and got a lot bigger … 10 times as big … a big fight in the water when you're in the fishing
// boat. And you can actually control the boat and you can walk around on the back of it … it's just an ocean battle area with the sea monster fighting you … then that's how you end up beating it."
// And a day later, having seen it: half that size, no cartoon, like the lake monster of a certain other game: he swims round the boat, warns from which side he comes, one runs to the wheel and drives her out of
// the way; the tail over the deck, the snatch over the rail, over the side and quickly back (version 2; the first one is on the branch section5-port).
// A scene with its own ground, not a map: open water has no layout to keep in a file, and the port's pictures (200 MB) are let go when it is built. mapId stays 21 and GEO stays alive (ph 'sea').
var SEA=null;const SEAID='sea-open',seaErr=[],seaSay=(w,e)=>{if(seaErr.length<20)seaErr.push(w+': '+(e&&e.stack?e.stack.split('\n').slice(0,2).join(' '):e))};
const seaOn=()=>!!SEA&&!!HS&&HS.CM===SEAID;
function seaDoc(){const n=SEAWW/32,r=cmRead(JSON.stringify({format:'zombdash-map',version:3,id:SEAID,name:'Open water',description:'',tileSize:32,width:n,height:n,ground:'concrete',playerStart:{x:SEAC0[0],y:SEAC0[1]}}));if(!r.doc)throw new Error('sea: '+(r.errors||[]).join('; '));return r.doc}
// ----- the level: built in place of the one being played; GEO lives on -----
function seaBuild(){const G=GEO;escLevel(seaDoc());GEO=G;G.R=null;G.b=null;WL=[];SURF=null;try{BG.width=BG.height=1;if(BGL){BGL.width=BGL.height=1}}catch(e){}HS.px=SEAC0[0];HS.py=SEAC0[1];DR=[];ckClear();
 SEA={ph:'calm',t:0,pt:0,sx:5200,sy:4100,b:seaBoat(-.3),wx:.08,wT:.1,W:{calm:1},dn:0,sho:0,rain:0,fl:0,z:1,zk:1,cam:{x:SEAC0[0],y:SEAC0[1]-60},FL:[],helm:null,gdir:1,see:1,SP:[],WK:[],RG:[],CT:[],SC:[],X3:[seaWaveMesh],WT:[],G:null,say:null,in:null,rk:1};seaFoamNew();seaAmb();seaFloats();const b=SEA.b;b.vx=Math.cos(b.a)*SEAC.gv;b.vy=Math.sin(b.a)*SEAC.gv;b.th=.4;
 PL.forEach((p,i)=>{const s=seaW(...[[-34,-34],[-34,34],[-90,-20],[-90,20]][i%4]);seaBack0(p);p.wf=0;p.wl=null;p.x=s[0];p.y=s[1]-SEAF;p.eat=null;p.fd=null;p.root=0;p.slk=1;p.ab=0});P=PL[0];
 return SEA}
// ----- the wheel -----
const seaFeet=p=>seaD(p.x,p.y+SEAF),seaPut=(p,u,v)=>{const q=seaW(u,v);p.x=q[0];p.y=q[1]-SEAF};
const seaAtWheel=p=>{const[u,v]=seaFeet(p);return Math.hypot(u-SEAWH.at[0],v-SEAWH.at[1])<SEAWH.r};
function seaUse(p){if(!seaOn()||!p||!alive(p)||mode!='play'||SCENE)return 0;const E=SEA;if(E.helm===p){E.helm=null;p.wl=E.t;sfx('click');return 1}if(E.helm&&alive(E.helm)||!seaAtWheel(p)||p.fl_||!seaUpon(p))return 0;E.helm=p;E.hT=0;p.mv=0;sfx('clank',p.x,p.y,.4);return 1}
// Both hands are on the wheel: who steers does not shoot (SEAC.wg 1: he does, as in the first version). Pressing fire lets go of it, as does the use button. While something comes that one answers at the wheel,
// stepping up to it is enough to take it (SEAC.wa), also with the finger still on the trigger; who has let go of it during this warning is not made to take it again. In the water the stick swims; in Gill's jaws
// one can still shoot
{const i0=inp;inp=function(p){const I=i0.apply(this,arguments);if(!seaOn())return I;const E=SEA,fr=I.fire&&!p.wf;p.wf=I.fire;if(p.ov||p.thr||p.grb){if(p.ov)p.ov.in=[cl(I.mx/50,-1,1),cl(I.my/50,-1,1)];return{mx:0,my:0,fire:!!p.grb&&I.fire}}
 if(E.helm===p){if(+SEAC.wg!==1&&fr&&E.hT>.3){E.helm=null;p.wl=E.t;return I}E.in={x:cl(I.mx/50,-1,1),y:cl(I.my/50,-1,1)};return{mx:0,my:0,fire:+SEAC.wg===1&&I.fire}}return I}}
function seaGrabWheel(){const E=SEA,w=E.wn||(seaGoneQ()?{k:'deep',t:E.G.A.s==1?E.G.A.t:E.G.A.t+9}:null);if(+SEAC.wa!==1||E.helm||!w||!SEAWH_[w.k]||SCENE)return;for(const p of PL)if(seaUpon(p)&&!p.fl_&&(p.wl==null||p.wl<E.t-w.t)&&Math.hypot(seaFeet(p)[0]-SEAWH.at[0],seaFeet(p)[1]-SEAWH.at[1])<20){seaUse(p);return}}
{const u0=bnUse;bnUse=function(p){return seaOn()?seaUse(p):u0.apply(this,arguments)}}
{const s0=surf;surf=function(){return seaOn()?'wood':s0.apply(this,arguments)}}
// ----- every frame (game/update.js calls geoUpd last of all: everybody has moved) -----
// 1. who is aboard: their feet in deck coordinates, kept off the rails and the furniture; 2. the boat; 3. everybody back into the world where she has taken them
const seaAboard=()=>zs.filter(z=>z.hp>0&&z.brd);
function seaCarry(dt){const E=SEA,b=E.b,L=[];for(const p of PL){if(p.dead||p.ov||p.thr||p.grb)continue;let[u,v]=seaFeet(p);const q=p.fl_;if(E.helm===p){const k=Math.min(1,dt*12);u+=(SEAWH.at[0]-u)*k;v+=(SEAWH.at[1]-v)*k}
  // (thrown: over the planks in a hop; the deck turns on under them)
  if(q){q.t+=dt;const s=q.s*dt*(1.45-.9*Math.min(1,q.t/q.T));for(let r=s;r>0;r-=6)[u,v]=seaKeep(u+q.u*Math.min(6,r),v+q.v*Math.min(6,r),9);p.hop=Math.sin(Math.min(1,q.t/q.T)*3.1416)*q.h;if(q.t>=q.T){p.fl_=null;p.hop=0}}[u,v]=seaKeep(u,v,9);L.push([p,u,v,SEAF])}
 for(const z of zs){if(!z.brd||z.hp<=0)continue;const f=z.ff||(z.ff=SEAF),[a,c]=seaD(z.x,z.y+f),[u,v]=seaKeep(a,c,Math.min(ZT[z.t].r||9,10));L.push([z,u,v,f])}
 for(const A of[DR,pd,fr,CKS])for(const q of A){const[u,v]=seaD(q.x,q.y);L.push([q,u,v,0])}
 seaDrive(dt,E.helm?E.in||{x:0,y:0}:null);seaRock(dt);for(const[o,u,v,f]of L){const q=seaW(u,v);o.x=q[0];o.y=q[1]-f}}
{const u0=geoUpd;geoUpd=function(dt){if(seaOn()){try{seaUpd(dt)}catch(e){seaSay('upd',e)}return}return u0.apply(this,arguments)}}
{const f0=flow;flow=function(){return seaOn()?.5:f0.apply(this,arguments)}}
function seaUpd(dt){const E=SEA;E.t+=dt;E.pt+=dt;toSp=0;bossQ=-1;spT=1;if(E.helm&&!seaUpon(E.helm))E.helm=null;if(E.say&&(E.say.t+=dt)>E.say.l)E.say=null;if(E.wash&&(E.wash.t+=dt)>E.wash.T)E.wash=null;for(const q of E.WT)q.t+=dt;if(E.WT.length&&E.WT[0].t>E.WT[0].l)E.WT.shift();
 seaCarry(dt);seaMan(dt);seaTick(dt);if(SEA!==E)return;seaGrabWheel();seaOverUpd(dt);seaGillUpd(dt);seaWaveUpd(dt);seaWaveFoam(dt);seaSwim(dt);E.qt=(E.qt||0)+((seaGoneQ()?1:0)-(E.qt||0))*Math.min(1,dt*(seaGoneQ()?1.1:5));seaCrates(dt);seaFloUpd(dt);seaBubUpd(dt);seaDuck(dt);seaGullUpd(dt);seaWeather(dt);seaWake(dt);seaDrops(dt);seaRipples(dt);seaSee(dt);seaCam(dt)}
// Her marks on the water. Foam stays on the sea where it was made: behind the stern a broad churn, most of it gone in a second, some of it after five, and under it water laid smooth; from the bow two
// lines that run outward (E.WK); round the waterline a thin edge, always.
function seaWake(dt){const E=SEA,b=E.b,[c,s]=seaCS(),v=Math.hypot(b.vx,b.vy),k=cl(v/SEAC.bv,0,1.3);for(const w of E.WK){w.l-=dt;w.x+=w.vx*dt;w.y+=w.vy*dt;w.n-=dt;if(w.n<=0){w.n=.09;seaFoam(w.x,w.y,5+w.k*4,.55+w.l*.75,1)}}E.WK=E.WK.filter(w=>w.l>0);E.wk=(E.wk||0)+dt;if(E.wk<.045)return;E.wk=0;const at=(u,w)=>[E.sx+u*c-w*s,E.sy+u*s+w*c],f=(u,w,r,l,q)=>seaFoam(...at(u,w),r,l,q),L=-SEAL/2;
 if(k>.1){for(let i=0;i<5;i++){const w=rnd(-58,58),q=Math.random();f(L-6-Math.random()*8,w,8+k*7,.7+k*1.1+q*q*q*(1.2+k*3.4),1)}f(L-4,-30,13,.9+k,1);f(L-4,30,13,.9+k,1);seaSmooth(...at(L-26,0),30+k*24,3+k*5);
  E.wq=(E.wq||0)-1;if(E.wq<=0){E.wq=2;for(const q of[-1,1]){const p=at(128,q*70),o=34+k*30;E.WK.push({x:p[0],y:p[1],vx:-s*q*o+b.vx*.12,vy:c*q*o+b.vy*.12,l:.7+k*1.5,k,n:0})}}
  for(const q of[-1,1]){f(176,q*34,7+k*6,.5+k*.9,1);f(196,q*16,6+k*5,.4+k*.7,1)}if(Math.abs(b.l||0)>14)for(const u of[-150,-80,-10,60]){const q=(b.l||0)>0?1:-1;f(u,q*84,8+k*4,1.1,1)}
  // spray off the bow
  if(k>.45&&Math.random()<k*.8)for(const q of[-1,1])seaDrop(...at(178,q*30),-14,b.vx*.5-s*q*rnd(30,90),b.vy*.5+c*q*rnd(30,90),rnd(50,130)*k)}
 for(let i=0;i<7;i++){const t=.02+Math.random()*.9,q=Math.random()<.5?-1:1;f(seaU(t),q*(seaHw(t)*seaKw(t)+5),6,.55+Math.random()*.5,1)}}
// a drop of water in the air: at a place of the sea, h over the deck's height, on its way
function seaDrop(x,y,h,vx,vy,vh,s,l){const E=SEA;if(E.SP.length<(LMX?160:420))E.SP.push({x,y,h,vx,vy,vh,s:s||(Math.random()<.4?3:2),l:l||2,c:Math.random()<.55?1:0})}
function seaDrops(dt){const E=SEA;for(const p of E.SP){p.l-=dt;p.vh-=420*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.h+=p.vh*dt;if(p.h<-SEAFB){p.l=0;if(Math.random()<.35)seaFoam(p.x,p.y,4,.5,1)}}E.SP=E.SP.filter(p=>p.l>0)}
// a splash: n drops thrown up round a place, a ring of foam that runs out (E.RG)
function seaSplash(x,y,n,v,r,o={}){if(r>=90)seaShove(x,y,r*3.2,v*.75);for(let i=0;i<n;i++){const a=Math.random()*6.283,q=Math.random(),w=v*(.25+q*.75);seaDrop(x+Math.cos(a)*r*Math.random()*.7,y+Math.sin(a)*r*Math.random()*.7,-SEAFB+4,Math.cos(a)*w*.7,Math.sin(a)*w*.7,v*(.55+Math.random()*.9),Math.random()<.3?5:Math.random()<.5?4:3)}SEA.RG.push({x,y,r:r*.4,R:r*(o.R||2.2),v:o.v||v*.55,w:o.w||r*.22});seaFoam(x,y,r,o.s||1.8,1)}
function seaRipples(dt){for(const q of SEA.RG){q.t=(q.t||0)+dt;q.r+=q.v*dt;q.v*=Math.exp(-dt*.9);q.n=(q.n||0)-dt;const k=1-Math.max(q.r/q.R,q.t/1.9);if(q.n<=0&&k>0){q.n=.05;seaFoamRing(q.x,q.y,q.r,q.w*(.5+.5*k),.25+1.2*k,1)}}SEA.RG=SEA.RG.filter(q=>q.r<q.R&&q.t<1.9)}
// ----- the camera: over the boat, a little toward what matters; further off while he takes his run -----
const seaZoom=()=>{const w=drawW.z?drawW.W0:W,h=drawW.z?drawW.H0:H,to=h<520?SEAC.vp:h<900?SEAC.vp+(SEAC.vw-SEAC.vp)*(h-520)/380:SEAC.vw;return cl(Math.min(h/to,w/(to*1.2)),w<h?.40:.34,1.6)};
// how many px of the sea a cell of water is: as many cells from top to bottom however far off one looks (so it costs the same, and looks as coarse), and no change while the picture closes in for a moment
const seaWaterQ=()=>{const h=(drawW.z?drawW.H0:H)/seaZoom();return Math.max(LMX?4:3,Math.round(h/(LMX?185:320)))+(SEA.ql||0)};
// (what matters: where the wave comes from, who is in the water, where he comes at her from; while he only swims round her, hardly at all, or the picture would swim with him)
function seaCam(dt){const E=SEA;if(!SCENE&&E.ph=='fight'){const a=E.G&&E.G.A,to=a&&a.k=='rush'&&(a.s==1||a.s==2)?.90:a&&a.k=='under'&&a.s&&a.s<4?.94:a&&a.k=='deep'?(a.s==1||a.s==2?.82:a.s>2&&a.s<7?.90:1):1;E.zk=(E.zk||1)+(to-(E.zk||1))*Math.min(1,dt*1.8)}else if(!E.zk)E.zk=1;else{const to=SCENE&&(E.ph=='rise'||E.ph=='end')?1.22:1;E.zk+=(to-E.zk)*Math.min(1,dt*1.1)}const z=seaZoom()*(E.zk||1),G=E.G,A=G&&G.A,sm=(drawW.z?drawW.H0:H)<520;E.z=z;const vh=(drawW.z?drawW.H0:H)/z,vw=(drawW.z?drawW.W0:W)/z,k=Math.min(1,dt*2.2);let f=null;
 let kx=.32,ky=sm?.5:.45;const sw=MPn?null:PL.find(p=>p.ov&&!p.dead);if(E.wv&&!E.wv.hit)f=[Math.cos(E.wv.w)*320,Math.sin(E.wv.w)*320];else if(sw){f=[sw.x-SEAC0[0],sw.y-SEAC0[1]];kx=.45;ky=.5}else if(A&&A.k=='deep'){if(A.s>2&&A.s<9&&A.p){const q=seaO(A.p.x,A.p.y);f=[q[0]-SEAC0[0],q[1]-SEAC0[1]];kx=.3;ky=.34}else if(!A.s&&G.hd.h>-SEAFB-60){f=[G.hd.x-SEAC0[0],G.hd.y-SEAC0[1]];kx=ky=.14}}else if(A&&A.k=='rush'&&A.s&&A.s<3&&!A.pass){f=[G.x-E.sx,G.y-E.sy];kx=.24;ky=sm?.3:.26}else if(G&&G.on&&!G.dead&&G.hd.h>-SEAFB-60){f=[G.hd.x-SEAC0[0],G.hd.y-SEAC0[1]];const q=A&&(A.k=='roar'||G.op)?.26:.12;kx=q;ky=q}
 const to=E.look||(f?{x:cl(f[0]*kx,-vw*.15,vw*.15),y:cl(f[1]*ky,-vh*(sm?.2:.135),vh*.12)}:{x:E.b.vx*.25,y:E.b.vy*.2-vh*.03});E.cam.x+=(SEAC0[0]+to.x-E.cam.x)*k;E.cam.y+=(SEAC0[1]+to.y-E.cam.y)*k;GEO.v={z};if(SCENE){SCENE.z=z;SCENE.cam.x=E.cam.x;SCENE.cam.y=E.cam.y}}

// ================= drawing =================
const SEAC_={cv:null,g:null,im:null,U:null,w:0,h:0};
function seaWaterDraw(){const E=SEA,g=X;if(!hwCan())return;const Q=seaWaterQ(),w=Math.ceil(W/Q)+1,h=Math.ceil(H/Q)+1,B=SEAC_;if(!B.cv){B.cv=document.createElement('canvas');B.g=B.cv.getContext('2d')}if(B.w!==w||B.h!==h){B.cv.width=B.w=w;B.cv.height=B.h=h;B.im=B.g.createImageData(w,h);B.U=new Uint32Array(B.im.data.buffer)}
 const cx=cam.x+W/2,cy=cam.y+H/2+PVK,k=1+SEAFB/PVZ,x0=cx+(cam.x+Q/2-cx)*k,y0=cy+(cam.y+Q/2-cy)*k,[a,b]=seaS(x0,y0);E.pal=seaPalette(E.W,E.fl,E.pal,E.mu);
 seaWaterInto(B.U,w,h,{x0:a,y0:b,d:Q*k,t:E.t,wx:E.wx,pal:E.pal,dk:seaDarks(),wh:E.wh,hu:{a:E.b.a,x:E.sx,y:E.sy}});B.g.putImageData(B.im,0,0);const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;g.drawImage(B.cv,cam.x,cam.y,w*Q,h*Q);g.imageSmoothingEnabled=sm}
// somebody on the deck, lifted as the deck under them is; fx: what is drawn
function seaLift(o,f){const b=SEA.b,[u,v]=seaD(o.x,o.y+(o.ff||SEAF)),h=seaDh(u,v),k=1/(1-h/PVZ)-1,cx=cam.x+W/2,cy=cam.y+H/2+PVK,dx=(o.x-cx)*k,dy=(o.y+SEAF-cy)*k;let L=o.lf_||(o.lf_=[0,0]);if(Math.abs(L[0]-dx)>.75)L[0]=Math.round(dx);if(Math.abs(L[1]-dy)>.75)L[1]=Math.round(dy);X.save();X.translate(L[0],L[1]-Math.round(o.hop||0));try{f()}finally{X.restore()}void b}
function seaPlayer(p){const V=P,hi=p.hh!=null,ng=p.ng;P=p;if(hi&&!p.grb)p.ng=1;try{(hi?seaHigh:seaLift)(p,()=>{if(p.dn)drawDown();else{if(MPn){X.globalAlpha=.9;X.strokeStyle=PC[p.pi];X.lineWidth=2.6;X.beginPath();X.ellipse(p.x,p.y+16,13,5,0,0,7);X.stroke();X.globalAlpha=1}if(hi||p.inv<=0||Math.floor(p.inv*20)%2)drawP();if(p.bn>0)flames()}})}finally{P=V;p.ng=ng}}
// the boat and everybody on her, the hidden ones first
function seaBoatDraw(){const g=X,E=SEA,V=seaView(),pc=seaPieces(),L=[];seaSides(g,V,'out');seaTrimLow(g,V);seaSides(g,V,'in',true);seaDeck(g,V);
 for(const f of SEAFLOOR)try{f(g,V)}catch(e){seaSay('floor',e)}
 for(const p of pc)if(!p.r)L.push(Object.assign({pc:p},{f:p.f}));const act=(o,ff,d)=>{const[u,v]=seaD(o.x,o.y+ff);L.push({f:[[u-5,v-5],[u+5,v-5],[u+5,v+5],[u-5,v+5]],d})};
 for(const p of PL)if(!p.dead&&p.hh==null)act(p,SEAF,()=>seaPlayer(p));for(const z of zs)if(z.brd&&z.hp>0)act(z,z.ff||SEAF,()=>seaLift(z,()=>zDr(z)));for(const f of SEAACT)try{f(act)}catch(e){seaSay('act',e)}
 const see=cl(E.see==null?1:E.see,0,1),al=.2+.8*see;for(const o of seaOrder(L,V.e)){if(o.pc){const p=o.pc,near=p.w&&seaNear(p.f,V.e),a=p.w?(near||p.hd?al:1):1;if(p.in&&see>.97)continue;g.globalAlpha=a;seaFaces(g,p.L,V);g.globalAlpha=1;if(p.id=='tub')seaTubMan(V)}else try{o.d()}catch(e){seaSay('one aboard',e)}}
 seaSides(g,V,'in',false);seaTrim(g,V);for(const p of pc)if(p.r){g.globalAlpha=p.t==2?1:.16+.84*see;seaFaces(g,p.L,V)}g.globalAlpha=1;seaMarks(g,V,2);seaRail(g,V);seaLadders(g,V);seaDuckDraw(g,V,1)}
const SEAFLOOR=[],SEAACT=[];
// a wall of the house: does it stand between us and the middle of the house?
const seaNear=(f,e)=>{const m=[(SEAHS.u0+SEAHS.u1)/2,0],c=[0,0];for(const p of f){c[0]+=p[0]/f.length;c[1]+=p[1]/f.length}const hz=Math.abs(f[1][0]-f[0][0])>Math.abs(f[2][1]-f[1][1]);return hz?(c[1]-m[1])*(e[1]-c[1])>0:(c[0]-m[0])*(e[0]-c[0])>0};
function seaTrimLow(){}
// drops in the air
function seaSpray(){const g=X;for(const c of[0,1]){g.fillStyle=c?'#eaf4ee':'#9cc2c6';for(const p of SEA.SP){if(p.c!==c)continue;const o=seaO(p.x,p.y),q=seaPr(o[0],o[1],p.h),z=p.s*Math.min(1.6,q[2]);g.fillRect(Math.round(q[0]-z/2),Math.round(q[1]-z/2),z,z)}}}
function seaShots(){for(const b of bs){if(b.ab){xbDraw(b);continue}if(b.lz||b.lv){const k=(b.lz?18:13)/Math.hypot(b.vx,b.vy),L=b.lv;X.lineCap='round';X.globalAlpha=.45;X.strokeStyle=L?L.g:'#50dcff';X.lineWidth=b.lz?7:6;X.beginPath();X.moveTo(b.x,b.y);X.lineTo(b.x-b.vx*k,b.y-b.vy*k);X.stroke();X.globalAlpha=1;X.strokeStyle=b.dd?'#ffe9a8':L?L.c:'#dff9ff';X.lineWidth=b.lz?3:2.5;X.stroke();X.lineCap='butt';continue}X.fillStyle=b.rk?'#ff7a2e':'#ffe27a';const q=b.rk?4:b.dd?3:2;if(b.dd&&!b.rk)X.fillStyle='#ffb02e';X.fillRect(b.x-q,b.y-q,q*2,q*2)}}
// a device that cannot keep up gets coarser cells: the time between two pictures, smoothed; over 27 ms for two seconds: one step (at most two)
function seaPace(E){const n=performance.now(),d=n-(E.pn||n);E.pn=n;if(d<=0||d>200||SCENE)return;E.pa=(E.pa||16)+(d-(E.pa||16))*.04;E.pb=E.pa>27?(E.pb||0)+d:0;if(E.pb>2000&&(E.ql||0)<2){E.ql=(E.ql||0)+1;E.pb=0;E.pa=16}}
function seaDrawW(){const E=SEA,z=E.z||1;seaPace(E);drawW.W0=W;drawW.H0=H;W=W/z;H=H/z;X.save();X.scale(z,z);drawW.z=1;
 try{cam.x=Math.round(E.cam.x)-Math.floor(W/2);cam.y=Math.round(E.cam.y)-Math.floor(H/2);if(shk>0){cam.x+=(Math.random()-.5)*shk*16;cam.y+=(Math.random()-.5)*shk*16}for(const p of PL)p.cam={x:cam.x,y:cam.y};
  X.fillStyle='#16323e';X.fillRect(0,0,W,H);X.save();X.translate(-cam.x,-cam.y);
  try{seaWaterDraw();seaEyesDraw(X);seaMarks(X,seaView(),0);seaBubDraw(X);seaWaveFan(X);seaFloDraw(X,0);seaGillBack();seaCrateDraw(X,0);seaDuckDraw(X,null,0);for(const z of zs)if(z.swm&&!z.swm.s&&z.hp>0)seaSwimDr(z);seaOverDraw(seaView(),0);seaBoatDraw();seaFloDraw(X,1);seaCrateDraw(X,1);seaGillFront();seaOverDraw(seaView(),1);seaGlow(X);seaSpray();ckDrawS();seaShots();ckDraw();spDraw();lsDraw();bcDraw();fhDraw();drawDrops();for(const q of rg){const u=1-q.l/q.m;X.globalAlpha=(1-u)*.8;X.strokeStyle=q.c||'#cfe6ea';X.lineWidth=3;X.beginPath();X.arc(q.x,q.y,q.r*u,0,7);X.stroke()}X.globalAlpha=1;for(const p of pt){X.fillStyle=p.c;X.fillRect(p.x-2,p.y-2,4,4)}seaGullDraw(X);seaRain(X);hlDraw();seaHushDraw(X);seaFlashDraw(X);seaOpenDraw();aimRet()}catch(e){seaSay('draw',e)}X.restore()}finally{zmEnd()}if(!MPn){hud();tutHud();if(mode=='play'&&!(SCENE&&SCENE.bar>.25))seaBar()}escHud();try{seaHud()}catch(e){seaSay('hud',e)}}
{const d0=drawW;drawW=function(){if(seaOn()&&P&&mode!='menu'&&mode!='lobby')return seaDrawW();return d0.apply(this,arguments)};for(const k in d0)drawW[k]=d0[k];drawW.base=d0.base||d0}
{const m0=encMake;encMake=function(d){if(!d||d.id!==SEAID)SEA=null;return m0.apply(this,arguments)}}
