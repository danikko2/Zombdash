//# bosses/sea-fight.js — Gill at sea: his mind in the ocean fight (bosses/sea.js), version 2: how he swims round the boat with his back and sail out of the water, dives and comes up elsewhere, warns from which side he will come, and what he does (rush, tail over the deck, snatch over the rail, leap across her, up from below, a wave, after somebody in the water); where a shot hurts him, his three moods (Dec 24, 2026)
// ---------- how he moves ----------
// The owner: "like Resident Evil 4 when you fight the lake monster … the game's giving you warnings that you're about to be attacked from this side, and so you have to quickly run to get to the controls and
// move the boat out of the way … it throws its tail over the parts of the boat … his back's way crest above the water … zipping around … when he gets close he can try to snatch you off the side".
// SEA.G is Gill. He lives on the SEA: x, y are sea places (his nape), h how high it lies over her deck (the water: −SEAFB), a the way he heads as seen from the boat, v how fast; ya the way he really goes. His
// body follows his head along the way it came (S: seaSpine), so whatever the head does (turns, dives, leaps) runs down him. G.hd is the pose of his head in the world of the boat (bosses/sea-boat.js).
// One thing at a time (G.A = {k, s: its stage, t: seconds in it}; SEAK[k]: b begins it, u is every frame of it and says 1 when it is over, e ends it, however it ends). In between he roams (seaRoam).
// What he aims at the BOAT (rush, under, wave) one answers at the wheel; what he aims at the DECK (tail, snatch, leap) one answers on foot. Everything warns first: from which side (seaWarn), and where (seaMarks).
const SEAK={},SEAQ=[null,['rush','snatch','tail','deep','leap','rush','snatch','tail'],['rush','tail','under','deep','snatch','leap','wave','rush','snatch','tail','under'],['rush','leap','snatch','deep','wave','tail','under','rush','snatch','leap','tail']];
// a number that runs after its aim (critically damped: quick, never over it): o[k] toward `to`, w how stiff
const seaRun=(o,k,to,w,dt)=>{const q='_'+k,v=o[q]||0,x=(o[k]||0)-to,e=Math.exp(-w*dt),n=(v+w*x)*dt;o[q]=(v-w*n)*e;o[k]=to+(x+n)*e},seaRunA=(o,k,to,w,dt)=>seaRun(o,k,(o[k]||0)+seaTurn(o[k]||0,to),w,dt);
const seaMix=(a,b,u)=>a+(b-a)*u,seaIO=u=>{u=cl(u,0,1);return u*u*(3-2*u)};
// how far the boat reaches from her middle in a direction of the world; how far the picture does (px, less a margin); how far off he keeps there
const seaExt=f=>{const a=f-SEA.b.a;return Math.abs(Math.cos(a))*SEAL/2*.96+Math.abs(Math.sin(a))*SEAB/2};
const seaEdge=(f,m=0)=>{const z=SEA.z||1,w=(drawW.z?drawW.W0:W)/z/2-m,h=(drawW.z?drawW.H0:H)/z/2-m;return Math.min(w/(Math.abs(Math.cos(f))||1e-6),h/(Math.abs(Math.sin(f))||1e-6))};
const seaRing=f=>{const e=seaExt(f);return Math.max(e+108,Math.min(e+SEAC.swG,seaEdge(f,70)))};
const SEACR=-60;   // how high his nape lies when he cruises: brow, back and sail stand out of the water
const seaFi=G=>Math.atan2(G.y-SEA.sy,G.x-SEA.sx);                                                        // where he is, seen from her
const seaSd=G=>{const b=SEA.b;return(G.x-SEA.sx)*-Math.sin(b.a)+(G.y-SEA.sy)*Math.cos(b.a)>0?1:-1};         // … to starboard (1) or to port (−1)
const seaUpon=p=>alive(p)&&!p.ov&&!p.thr&&!p.grb;                                                       // somebody who stands on her deck
function seaGill(fi=-1.57,R=760){const C=SEAC,k=(S.df?1.8:1)*DBH()*(1+C.hpP*Math.max(0,MPn-1))*Math.max(.3,1-C.lK*(SEA.ll||0)),hp=C.hp*k,x=SEA.sx+Math.cos(fi)*R,y=SEA.sy+Math.sin(fi)*R,a=fi+Math.PI,G={hp,mh:hp,md:1,on:1,x,y,h:-220,a,ya:a,v:80,w:80,lx:SEA.sx,ly:SEA.sy,mx:0,my:0,t:0,gp:1.6,qi:0,A:null,op:null,H:[null,null],S:[],Z:{},tl:null,air:0,glow:1,lit:0,wet:0,dmg:0,ph:0,wa:1,dir:1,rm:null,
  hd:{x:0,y:0,h:-220,yaw:a,pit:0,rol:0,jaw:.05,lid:.15,ear:0,brow:.6,ex:0,ey:0}};const p=seaO(x,y);G.hd.x=p[0];G.hd.y=p[1];seaLay(G,a);return SEA.G=G}
// all of him in a line behind his head
function seaLay(G,a){G.S=Array.from({length:SEANR},(_,i)=>[G.x-Math.cos(a)*(36+i*SEABL),G.y-Math.sin(a)*(36+i*SEABL),G.h])}
const seaMood=G=>{const k=G.hp/G.mh;return k>SEAC.p2?1:k>SEAC.p3?2:3};
const SEAPK=['x','y','h','rol','pit','jaw','lid','ear','brow','ex','ey'];
function seaPoseTo(H,P,dt){const w=P.w||4.4;for(const k of SEAPK)if(P[k]!=null)seaRun(H,k,P[k],k=='jaw'||k=='lid'||k=='ear'?(P.wj||Math.max(w,11)):w,dt);if(P.yaw!=null)seaRunA(H,'yaw',P.yaw,P.wy||w,dt)}
// a strike: from the pose it has now to another, u from 0 to 1
const seaFrom=H=>{const o={};for(const k of SEAPK)o[k]=H[k];o.yaw=H.yaw;return o},seaBlend=(H,a,b,u)=>{for(const k of SEAPK)if(b[k]!=null)H[k]=seaMix(a[k],b[k],u);if(b.yaw!=null)H.yaw=a.yaw+seaTurn(a.yaw,b.yaw)*u;for(const k of SEAPK)H['_'+k]=0;H._yaw=0};
// the head was put somewhere by its pose: he is there now
const seaSync=G=>{const H=G.hd,q=seaS(H.x,H.y);G.x=q[0];G.y=q[1];G.h=H.h;G._h=0;G.ya=G.a=H.yaw;G._ya=0;G.v=G.w=0};
const seaNigh=(x,y)=>{let b=null,d=1e9;for(const p of PL)if(alive(p)){const e=Math.hypot(p.x-x,p.y-y);if(e<d){d=e;b=p}}return b};
// ----- one frame of swimming: toward the sea place (o.x, o.y), or on a heading (o.a). v: speed (px a second), k: 1 he keeps up with the boat (v is seen from her), 0 over the water; tr: how fast he turns, ac, br: gathers
// way, loses it; h: where his nape is to lie, wh: how stiffly; and his face -----
function seaSwimBy(G,dt,o){const k=o.k==null?1:o.k,want=o.a==null?Math.atan2(o.y-G.y,o.x-G.x):o.a,tr=(o.tr||2.6)*dt,v=o.v==null?300:o.v,ox=G.x,oy=G.y;G.a+=cl(seaTurn(G.a,want),-tr,tr);G.v+=cl(v-G.v,-(o.br||900)*dt,(o.ac||640)*dt);G.x+=Math.cos(G.a)*G.v*dt+G.mx*k;G.y+=Math.sin(G.a)*G.v*dt+G.my*k;seaRun(G,'h',o.h==null?SEACR:o.h,o.wh||3.4,dt);
 const dx=(G.x-ox)/dt,dy=(G.y-oy)/dt;G.w=Math.hypot(dx,dy);if(o.a!=null||G.w<50||G.v<0)seaRunA(G,'ya',G.a,o.wy||8,dt);else seaRunA(G,'ya',Math.atan2(dy,dx),o.wy||9,dt);
 const H=G.hd,p=seaO(G.x,G.y),t=SEA.t,sl=cl((G._h||0)/Math.max(170,G.w),-1.2,1.2);H.x=p[0];H.y=p[1];H.h=G.h;H.yaw=G.ya+Math.sin(G.ph)*.05;seaRun(H,'pit',-Math.atan(sl)*.95+(o.pit||0),10,dt);seaRun(H,'rol',(o.rol||0)+Math.sin(t*1.7)*.05-cl(seaTurn(G.ya,want),-.5,.5)*.35,6,dt);seaRun(H,'jaw',o.jaw==null?.06+.03*Math.sin(t*2):o.jaw,12,dt);seaRun(H,'ear',o.ear||0,9,dt);seaRun(H,'brow',o.brow==null?.6:o.brow,6,dt);seaRun(H,'lid',o.lid==null?(t%5.1<.12?1:.12):o.lid,20,dt);
 const Q=seaNigh(H.x,H.y);seaRun(H,'ex',Q?cl(seaTurn(H.yaw,Math.atan2(Q.y-H.y,Q.x-H.x)),-.42,.42):0,6,dt);H.ey=0;H._x=H._y=H._yaw=0;H._h=0}
// ----- his body. Swimming on, every ring goes the way the one before it went, up and down too; when he backs off, he is pushed together like a rope. What stands out of the water without a reason sinks -----
// G.air: he flies (nothing sinks, and he goes along with the boat); G.tl {k, B, T, d0, d1}: his tail is somewhere of its own: from ring SEAT0 at B (world) along a curve to T; k how much of that is so already
const SEAT0=8;
function seaSpine(G,dt){const H=G.hd,f=seaFrame(H.yaw,H.pit,H.rol||0),n0=seaAt(f,[H.x,H.y,H.h],SEANK,SEAGZ),q=seaS(n0[0],n0[1]),N0=[q[0],q[1],n0[2]],n=SEANR,L=SEABL;let S=G.S;if(G.air)for(const p of S){p[0]+=G.mx;p[1]+=G.my}
 if(Math.hypot(N0[0]-S[0][0],N0[1]-S[0][1],N0[2]-S[0][2])>700)for(const p of S){p[0]+=N0[0]-S[0][0];p[1]+=N0[1]-S[0][1]}   // (he was put somewhere else)
 const O=S.map(p=>p.slice());if(svl(svd(S[1],N0))>L){const P_=[N0];for(const p of S)P_.push(p);const R=[N0];let cur=N0,i=1;for(let k=1;k<n;k++){let left=L;while(i<P_.length){const d=svl(svd(P_[i],cur));if(d>=left){cur=svm(cur,P_[i],left/(d||1));left=0;break}left-=d;cur=P_[i++]}if(left>0){const a=R[k-1],b=k>1?R[k-2]:sv3(a,f.F);cur=sv3(a,svn(svd(a,b)),L)}R.push([cur[0],cur[1],cur[2]])}S=G.S=R}
 else{S[0]=N0;for(let i=1;i<n;i++){const a=S[i-1],d=svd(S[i],a),l=svl(d)||1;S[i]=[a[0]+d[0]/l*L,a[1]+d[1]/l*L,a[2]+d[2]/l*L]}}
 if(!G.air)for(let i=1;i<n;i++){const p=S[i];if(p[2]>SEACR-4){const a=S[i-1],h=cl(Math.max(p[2]+(SEACR-8-p[2])*(1-Math.exp(-dt*(2+i*.25))),p[2]-560*dt),a[2]-L*.96,a[2]+L*.96),dh=h-a[2],l=Math.hypot(p[0]-a[0],p[1]-a[1])||1,r=Math.sqrt(Math.max(60,L*L-dh*dh));p[2]=h;const x=a[0]+(p[0]-a[0])/l*r-p[0],y=a[1]+(p[1]-a[1])/l*r-p[1],k=Math.min(1,14/(Math.hypot(x,y)||1));p[0]+=x*k;p[1]+=y*k}}
 // (folded up after a blow with the tail, he stretches out again bit by bit)
 if(!G.air){const lim=15+G.w*dt*1.5;for(let i=2;i<n;i++){const d=svl(svd(S[i],O[i]));if(d>lim&&d<500)S[i]=svm(O[i],S[i],lim/d)}}
 const T=G.tl;if(T&&T.k>0){const B=seaS(T.B[0],T.B[1]),E_=seaS(T.T[0],T.T[1]),b=[B[0],B[1],T.B[2]],e=[E_[0],E_[1],T.T[2]],k=seaIO(T.k);for(let i=1;i<n;i++){const p=i<=SEAT0?svm(S[0],b,i/SEAT0):seaHerm(b,T.d0,e,T.d1,(i-SEAT0)/(n-1-SEAT0))[0];S[i]=svm(S[i],p,k)}}
 if(G.tw)seaTower(G,S)}
// is anything of him to be seen? (then he may not be put somewhere else)
const seaSeen=G=>G.S.some(p=>{const w=seaO(p[0],p[1]),f=Math.atan2(w[1]-cam_y(),w[0]-cam_x());return p[2]>-170&&Math.hypot(w[0]-cam_x(),w[1]-cam_y())<seaEdge(f,-60)}),cam_x=()=>SEA.cam.x,cam_y=()=>SEA.cam.y;
// what of him is drawn, in the world of the boat: the spine with his swimming in it (a wave that runs down him, wider toward the tail; his back goes up and down)
function seaGillLook(G){const g=G._||(G._={}),n=SEANR,S=G.S,W_=g.S||(g.S=S.map(()=>[0,0,0])),wa=G.wa*cl(.35+G.w/330,0,1.25)*(G.air?.15:1),ph=G.ph,tk=G.tl?1-G.tl.k:1;for(let i=0;i<n;i++){const p=S[i],a=S[Math.max(0,i-1)],b=S[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,u=i/(n-1),am=(i<SEAT0?1:tk)*wa*Math.min(1,l/40),s=Math.sin(ph-i*.40)*(2+u*8+u*u*30)*am*Math.min(1,i*.4),hu=i?(Math.sin(ph*.62-i*.52)*8+3)*am*Math.min(1,i*.3)*(1-u*.35):0,w=seaO(p[0]-dy/l*s,p[1]+dx/l*s);W_[i][0]=w[0];W_[i][1]=w[1];W_[i][2]=p[2]+(p[2]>SEACR-50&&!G.air?hu:0)}
 g.hd=G.hd;g.H=G.H.map(h=>h&&h.on?h:null);g.glow=G.glow;g.lit=G.lit;g.tw=null;g.rl=G.rl||0;g.bi=G.tl?G.tl.k:0;let top=G.hd.h;for(const p of W_)if(p[2]>top)top=p[2];if(top<-SEAFB-150&&!g.H[0]&&!g.H[1])return null;return g}

// ================= warnings =================
// SEA.wn {f: the direction it comes from (the world's angle, from her middle), k: the attack, T: seconds until it lands, t}: an arrow and a red glow at that edge of the picture, her rail on that side flashes, the
// fish finder pings faster and faster, George calls out the side, and who should run where stands at the bottom (bosses/sea-show.js)
const SEAWH_={rush:1,under:1,wave:1,deep:1};   // (what one answers at the wheel)
function seaWarn(f,k,T,o){const E=SEA;E.wn=Object.assign({f,k,T,t:0,p:0,A:E.G&&E.G.A},o);E.wnN=(E.wnN||0)+1;return E.wn}
// the side in a word, as one sees it on the screen: L, R, U, D
const seaSay4=f=>{const c=Math.cos(f),s=Math.sin(f);return Math.abs(c)*.8>Math.abs(s)?(c>0?'R':'L'):s>0?'D':'U'};
function seaWarnUpd(dt){const E=SEA,w=E.wn;if(!w)return;w.t+=dt;const G=E.G;if(w.t>w.T+.35||!G||G.dead||w.A&&G.A!==w.A){E.wn=null;return}w.p-=dt;if(w.p<=0){const u=cl(w.t/w.T,0,1);w.p=.62-.46*u;sfx('seaping',SEAC0[0]+Math.cos(w.f)*300,SEAC0[1]+Math.sin(w.f)*300,.45+.45*u)}}

// ================= who is hit =================
const seaOut=p=>{const[u,v]=seaFeet(p);return!seaHouse(u,v,-1)};
// thrown across her deck: a hop of T seconds over d px (sea.js carries it out: she turns under them meanwhile)
function seaFling(p,du,dv,d){if(p.ov||p.thr||p.grb)return;const l=Math.hypot(du,dv)||1,T=.2+d*.0016;p.fl_={u:du/l,v:dv/l,s:d/T,t:0,T,h:8+d*.16};if(SEA.helm===p&&d>40)SEA.helm=null}
// everybody within r px of a place of the deck (test: or whom it says yes to): damage, thrown away from it. o: d how far, in: damage in the wheelhouse, dir: [du, dv] all of them that way
function seaSmite(u,v,r,dm,o={}){let n=0;for(const p of PL){if(!seaUpon(p))continue;const f=seaFeet(p);if(o.test?!o.test(f[0],f[1],p):Math.hypot(f[0]-u,f[1]-v)>r+2)continue;const out=seaOut(p),k=out?dm:o.in==null?dm:o.in;if(k>0&&p.inv<=0){n++;hitP(p,k,null)}if((out||o.all)&&o.d!==0){const q=o.dir||[f[0]-u||.1,f[1]-v];seaFling(p,q[0],q[1],out?o.d||44:Math.min(30,o.d||44))}}
 for(const z of zs)if(z.brd&&z.hp>0&&!(z.ri>0)){const f=seaD(z.x,z.y+(z.ff||SEAF));if(o.test?o.test(f[0],f[1],z):Math.hypot(f[0]-u,f[1]-v)<=r+5)hurt(z,60,0,0)}return n}
// planks and splinters
function seaSplinter(x,y,n){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=70+Math.random()*230;pt.push({x:x+rnd(-20,20),y:y+rnd(-14,14),vx:Math.cos(a)*v,vy:Math.sin(a)*v*.8-40,l:.4+Math.random()*.5,c:['#b98a52','#8f6d4b','#5e4430','#e6e0cc'][i%4]})}}
function seaScar(u,v,a,k){const L=SEA.SC||(SEA.SC=[]);L.push({u,v,a,k,s:Math.random()});if(L.length>16)L.shift()}

// ================= where he can be hit =================
// Shots fly in the picture's plane, so his places are where one sees them: round spots that lie over his snout, his crown, his back, his tail and his hands as they are drawn. They stand in zs as things of type 15
// like every boss. The snout is he himself (its bar, its health); the others pass on what hits them (seaMul: how much of it counts). What is under water cannot be hit.
function seaSpot(G,k,x,y,r,o){let z=G.Z[k];if(!z||z.hp<=0||!zs.includes(z)){z=G.Z[k]={x,y,t:15,ci:29,sea:1,part:k,hp:k=='face'?G.hp:1e9,k:0,kx:0,ky:0,spm:1,ph:2,h2:1,bn:'GILL',fa:0,cd:1,ab:1,tr:[],npay:1,scn:1};z.mh=k=='face'?G.mh:1e9;zs.push(z)}z.x=x;z.y=y;z.hr=r;z.alt=o&&o.no?99:0;z.kx=z.ky=0;return z}
const seaGone=(G,k)=>{const z=G.Z[k];if(z){z.hp=0;delete G.Z[k]}},SEABK=[[2,46],[5,46],[8,40],[11,32],[14,27],[17,27],[20,30]];   // (rings of the body that have a spot, how wide)
function seaSpots(G){const H=G.hd,C=SEAC,f=seaFrame(H.yaw,H.pit,H.rol||0),at=(a,b)=>{const p=seaAt(f,[H.x,H.y,H.h],[a,0,b],SEAGZ);return[seaPr(p[0],p[1],Math.min(p[2],700)),p[2]]},up=G.on&&!G.dead,low=h=>h<-SEAFB-20;
 const[a,ha]=at(30,1),[c,hc]=at(4,5);seaSpot(G,'face',a[0],a[1],46*C.hr*Math.min(1.3,a[2]),{no:!up||low(ha)});G.Z.face.dvd=low(ha);if(up&&!low(hc))seaSpot(G,'crown',c[0],c[1],50*C.hr*Math.min(1.3,c[2]));else seaGone(G,'crown');
 const S=G._&&G._.S;for(const[i,r]of SEABK){const k='b'+i,p=S&&S[i];if(up&&p&&p[2]+SEABH[i]*SEAGZ*.9>-SEAFB){const q=seaPr(p[0],p[1],p[2]+SEABH[i]*SEAGZ*.6);seaSpot(G,k,q[0],q[1],r*C.hb*Math.min(1.3,q[2]))}else seaGone(G,k)}
 for(let i=0;i<2;i++){const h=G.H[i],k='hand'+i;if(up&&h&&h.on&&h.h>-30){const p=seaPr(h.x,h.y,Math.max(0,h.h));seaSpot(G,k,p[0],p[1],30*C.hb)}else seaGone(G,k)}}
// what a hit there counts: more where he is open, less on hide, hand and tail
const seaMul=z=>{const G=SEA.G,C=SEAC,o=G.op,q=z.part,h=q=='face'||q=='crown'?'head':q[0]=='b'&&+q.slice(1)>SEAT0?'tail':q;return o&&o.k==h?C.sx:h=='head'?1:C.sb};
const seaOpen=(G,k,t,w)=>{G.op={k,t,T:t,n:0,w};const z=G.Z[k=='head'?'face':'b17'];if(z)FT.push({x:z.x,y:z.y-60,t:w||'NOW!',c:'#ffe27a',l:1.2});if(!G.op1||SEA.t-G.op1>14){G.op1=SEA.t;seaCall('open')}};
{const h0=hurt;hurt=function(z,d,kx,ky){if(!z||!z.sea||!(z.hp>0))return h0.apply(this,arguments);const E=SEA,G=E&&E.G;if(!G||!G.on)return;const F=G.Z.face;if(!F||z.alt>4&&z.part=='face')return;if(E.bm_){E.bm_.push([z,d]);return}d*=seaMul(z);if(E.ph=='fight'&&E.pt>SEAC.tT)d*=1+SEAC.tK*(E.pt-SEAC.tT)/60;{const lim=E.ph=='fight'&&(G.na||0)<SEAC.nA&&d<1e8?G.mh*(G.md==1?SEAC.p2:G.md==2?SEAC.p3:.02)+1:0;if(lim>0&&F.hp-d<lim)d=Math.max(0,F.hp-lim)}const x=F.x,y=F.y,op=G.op&&seaMul(z)==SEAC.sx&&SEAC.sx!=1;if(F.iv>0&&!(z.iv>0)){z.iv=F.iv}
  F.x=z.x;F.y=z.y;const al=F.alt;F.alt=0;const h=F.hp,r=h0.call(this,F,d,0,0);F.x=x;F.y=y;F.alt=al;F.kx=F.ky=0;if(F.hp<h){G.hp=Math.max(0,F.hp);G.wh=.09;if(Math.random()<.5&&pt.length<240){const a=Math.random()*6.283,q=Math.random()*z.hr*.6,v=50+Math.random()*120;pt.push({x:z.x+Math.cos(a)*q,y:z.y+Math.sin(a)*q,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6-60,l:.35+Math.random()*.25,c:['#7a1c1e','#a83026','#cfe6ea','#4b7a5a'][Math.random()*4|0]})}G.dmg+=h-F.hp;if(op&&G.op){G.op.n+=h-F.hp;if(Math.random()<.10)FT.push({x:z.x+rnd(-20,20),y:z.y-26,t:'×'+(+SEAC.sx).toFixed(1).replace('.0',''),c:'#ffe27a',l:.5})}}return r}}
// (he is many round spots, but a blast that reaches them all, or a shot that goes through one into the next, hits him once)
{const b0=boom;boom=function(){if(!seaOn()||!SEA.G)return b0.apply(this,arguments);const E=SEA,L=E.bm_=[];try{b0.apply(this,arguments)}finally{E.bm_=null}if(SEA===E&&L.length){L.sort((a,b)=>b[1]*seaMul(b[0])-a[1]*seaMul(a[0]));hurt(L[0][0],L[0][1],0,0)}}}
{const h0=bHitOrd;bHitOrd=function(b){const L=h0.apply(this,arguments);return b.hz&&b.hz.sea?L.filter(z=>!z.sea):L}}
{const p0=svPh;svPh=function(z){if(!z.sea)return p0.apply(this,arguments);z.hp=1;z.iv=1e9;if(SEA&&SEA.G&&!SEA.G.dead)seaBeat();return 1}}
{const u0=svUpd;svUpd=function(z){if(z.sea)return;return u0.apply(this,arguments)}}
{const d0=svDraw;svDraw=function(z){if(z.sea)return;return d0.apply(this,arguments)}}
{const c0=csSv;csSv=function(S_,z){if(z&&z.sea)return;return c0.apply(this,arguments)}}

// ================= every frame of him =================
function seaGillUpd(dt){const E=SEA,G=E.G;if(!G)return;G.t+=dt;G.mx=E.sx-G.lx;G.my=E.sy-G.ly;G.lx=E.sx;G.ly=E.sy;G.ph+=dt*(2.4+cl(Math.max(G.v,G.w*.6),0,560)*.0125);
 if(G.op&&(G.op.t-=dt)<=0)G.op=null;G.wh=Math.max(0,(G.wh||0)-dt);G.lit=Math.max(0,(G.lit||0)-dt*2.5);
 if(E.ph=='fight'){const md=seaMood(G);if(md>G.md&&!G.nm)G.nm=md;
  if(!G.A){G.gp-=dt;const ov=PL.find(p=>p.ov&&alive(p)&&!p.ov.cl);if(ov&&SEAC.ovD>0)seaGo(G,'hunt',{q:ov});else if(G.nm){G.md=G.nm;G.nm=0;G.na=0;seaGo(G,'roar')}else if(G.gp<=0&&PL.some(alive)){G.na=(G.na||0)+1;seaGo(G,seaPick(G))}}}
 let A=G.A;if(A){A.t+=dt;let done=0;try{done=SEAK[A.k].u(G,A,dt)}catch(e){seaSay('attack '+A.k,e);done=1}if(done&&G.A===A)seaEnds(G,A)}else if(!G.dead)seaRoam(G,dt);
 seaSpine(G,dt);for(let i=0;i<2;i++){const h=G.H[i];if(h&&h.now!==E.t)seaHandOff(G,h,dt)}if(G.wet>0)G.wet-=dt;seaGillLook(G);seaSpots(G);seaDrip(G,dt);seaWarnUpd(dt)}
// (over, one way or the other: what it changed is put back, and a pause)
function seaEnds(G,A){const E=SEA;if(SEAK[A.k].e)try{SEAK[A.k].e(G,A)}catch(e){seaSay('end '+A.k,e)}G.A=null;G.air=0;if(G.tl)G.tl=null;G.rm=null;G.gp=(A.gp==null?1:A.gp)*[0,SEAC.g1,SEAC.g2,SEAC.g3][G.md]*(.85+Math.random()*.3)*(MPn>2?.6:MPn>1?.8:1)*(E.ph=='fight'?1+Math.min(1.2,Math.max(0,E.pt-SEAC.tT)/60*SEAC.tK*.67):1)}
function seaGo(G,k,o){if(G.A)seaEnds(G,G.A);const A=G.A=Object.assign({k,s:0,t:0},o);G.last=k;try{SEAK[k].b&&SEAK[k].b(G,A)}catch(e){seaSay('begin '+k,e);G.A=null}return A}
const seaSt=(A,s)=>{A.s=s;A.t=0};
// what comes next: along the list of the mood, but not twice the same, and nothing that cannot be done now
function seaPick(G){const L=SEAQ[G.md];if(SEA.nx&&SEAK[SEA.nx]){const k=SEA.nx;SEA.nx=null;return k}for(let i=0;i<L.length*2;i++){const k=L[G.qi++%L.length];if(k==G.last)continue;if((k=='snatch'||k=='leap')&&!PL.some(p=>seaUpon(p)&&seaOut(p)))continue;if(k=='wave'&&G.t-(G.wvA||-99)<30)continue;if(k=='deep'&&(!(SEAC.dpC>0)||G.t-(G.dpA==null?-999:G.dpA)<SEAC.dpC))continue;if(Math.random()<.14&&G.qi>5)continue;return k}return'rush'}
// ----- in between: round her with his back out of the water, close by or in a wide sweep to the edge of the picture, now this way round and now that; straight past her side; under her keel and up on the other side;
// gone for a breath -----
const seaWide=f=>{const e=seaExt(f);return Math.max(e+150,Math.min(e+SEAC.swF,seaEdge(f,115)))};
function seaRoam(G,dt){const E=SEA,C=SEAC;let R=G.rm;const f=seaFi(G);if(!R){const k=G.rk||'',L=[['round',30],['wide',k=='wide'?10:36],['by',k=='by'?0:15],['cross',k=='cross'?0:12],['gone',k=='gone'?0:7]];let q=Math.random()*L.reduce((a,b)=>a+b[1],0),n='round';for(const e of L)if((q-=e[1])<0){n=e[0];break}
  R=G.rm=n=='cross'?{k:n,t:0,T:2.3,f:f+Math.PI+rnd(-.5,.5)}:n=='gone'?{k:n,t:0,T:1.35,f:f+G.dir*rnd(1.2,2.2)}:n=='by'?{k:n,t:0,T:3.2,f:f+Math.PI,sd:Math.random()<.5?-1:1}:{k:n,t:0,T:n=='wide'?rnd(2.4,3.8):rnd(1.6,3),ph:Math.random()*6};G.rk=n;if((n=='round'||n=='wide')&&Math.random()<.3)G.dir=-G.dir}
 R.t+=dt;const v=C.swV*[1,1,1.12,1.25][G.md],br=.55+.25*Math.sin(E.t*1.3);if(R.k=='round'||R.k=='wide'){const w=R.k=='wide',g=f+G.dir*(w?.42:.55),r=w?seaWide(g):seaRing(g),dv=Math.max(0,Math.sin(R.t*1.9+R.ph)-.55)*(w?20:52);seaSwimBy(G,dt,{x:E.sx+Math.cos(g)*r,y:E.sy+Math.sin(g)*r,v:v*(w?1.4:1)*(.92+.16*Math.sin(R.t*1.3+R.ph)),tr:w?2.6:3,h:SEACR-dv+(w?10:6*br)})}
 else if(R.k=='by'){// (along her side at full speed, her bulwark within reach of his bow wave, and out on the other side)
  const c=Math.cos(R.f),s=Math.sin(R.f),gx=G.x-E.sx,gy=G.y-E.sy,al=gx*c+gy*s,o=seaExt(R.f+R.sd*1.571)+108,past=al>-30,x=E.sx+c*(past?seaWide(R.f):Math.min(60,al+330))-s*R.sd*(past?o*1.5:o),y=E.sy+s*(past?seaWide(R.f):Math.min(60,al+330))+c*R.sd*(past?o*1.5:o);seaSwimBy(G,dt,{x,y,v:v*1.65,tr:3.4,h:SEACR+14,brow:1,jaw:Math.abs(al)<200?.35:.08});
  if(!R.bp&&al>-60){R.bp=1;E.b.rw-=R.sd*(-s*-Math.sin(E.b.a)+c*Math.cos(E.b.a)>0?1:-1)*1.1;sfx('seasplash',G.hd.x,G.hd.y,.45);sfx('seagrowl',G.hd.x,G.hd.y,.5)}if(past&&al>seaWide(R.f)-120)R.t=9}
 else{const r=seaRing(R.f),x=E.sx+Math.cos(R.f)*r,y=E.sy+Math.sin(R.f)*r,d=Math.hypot(x-G.x,y-G.y);seaSwimBy(G,dt,{x,y,v:v*1.3,tr:3.6,h:d>210&&R.t<R.T?-168:SEACR,wh:4.2});if(d<90)R.t=9;
  // (close under her keel: she lifts a little, and creaks)
  if(R.k=='cross'&&!R.bp&&G.h<-110&&Math.hypot(G.x-E.sx,G.y-E.sy)<90){R.bp=1;E.b.hw+=95;E.b.rw+=(Math.random()<.5?-1:1)*.7;sfx('seacreak',...SEAC0,.8);sfx('seagrowl',...SEAC0,.5)}}
 if(R.t>=R.T)G.rm=null}
// ----- where he cuts the water: foam along both flanks, two lines that run out from his chest, spray at the snout, a smooth lane behind him -----
function seaDrip(G,dt){const E=SEA,S=G._&&G._.S;if(!S||!G.on)return;G.fo=(G.fo||0)-dt;const go=G.fo<=0,v=G.w;if(go)G.fo=LMX?.07:.045;const sp=cl(v/420,0,1.3);
 if(go)for(let i=0;i<SEANR;i+=(i<12?1:2)){const p=S[i],top=p[2]+SEABH[i]*SEAGZ,bot=p[2]-SEABH[i]*SEAGZ;if(top<-SEAFB-4||bot>-SEAFB)continue;const a=S[Math.max(0,i-1)],b=S[Math.min(SEANR-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=SEABW[i]*SEAGZ*Math.sqrt(Math.max(.1,1-Math.pow((-SEAFB-p[2])/(SEABH[i]*SEAGZ),2)));for(const s of[-1,1]){if(Math.random()<.25)continue;const q=seaS(p[0]-dy/l*s*(w+3),p[1]+dx/l*s*(w+3));seaFoam(q[0],q[1],6+Math.random()*5,.35+sp*.8+Math.random()*.5,1)}if(sp>.3&&i>6&&i%2){const q=seaS(p[0],p[1]);seaSmooth(q[0],q[1],24,1.6)}}
 // (his bow wave)
 const H=G.hd,wet=H.h>-SEAFB-70&&H.h<20;if(go&&wet&&v>120){const c=Math.cos(H.yaw),s=Math.sin(H.yaw);for(const e of[-1,1]){const q=seaS(H.x+c*64-s*e*38,H.y+s*64+c*e*38),o=70+sp*70;E.WK.push({x:q[0],y:q[1],vx:-s*e*o+c*v*.25,vy:c*e*o+s*v*.25,l:.55+sp*1.1,k:.5+sp*.9,n:0})}}
 if(wet&&v>170){const n=(LMX?16:46)*sp*dt;for(let i=0;i<n||Math.random()<n-i;i++){if(i>6)break;const c=Math.cos(H.yaw),s=Math.sin(H.yaw),e=Math.random()<.5?-1:1,q=seaS(H.x+c*(60+Math.random()*90)-s*e*30,H.y+s*(60+Math.random()*90)+c*e*30);seaDrop(q[0],q[1],-SEAFB+4,-s*e*rnd(40,130)+c*v*.4,c*e*rnd(40,130)+s*v*.4,rnd(40,130)*(.6+sp),Math.random()<.3?4:3,1.4)}}
 // water runs off him while he is still wet from it
 const n=LMX?22:60;if(G.wet>0&&H.h>-60)for(let i=0,m=n*dt*Math.min(1.6,G.wet)*(1+(G.pour||0)*2);i<m;i++){const k=Math.random()*9|0,p=k?S[k]:[H.x+Math.cos(H.yaw)*70,H.y+Math.sin(H.yaw)*70,H.h];if(p[2]<-30)continue;const q=seaS(p[0]+rnd(-34,34),p[1]+rnd(-34,34));seaDrop(q[0],q[1],p[2]+rnd(-40,10),rnd(-14,14),rnd(-14,14),-rnd(10,70),(Math.random()<.4?4:3),2)}}

// ================= what he does =================
// how much shorter a warning is in his later moods; whom he means: somebody on the deck (out: outside the wheelhouse), others before the one he meant last
const seaWk=G=>Math.pow(SEAC.wk,G.md-1),seaWkH=G=>Math.sqrt(seaWk(G)),SEAHB2=SEAB/2;   // (H: what one answers at the wheel, where one has to get to first: shorter by half as much)
function seaWho(G,out){const L=PL.filter(p=>seaUpon(p)&&(!out||seaOut(p)));if(!L.length)return out?null:PL.find(alive)||null;const w=L.map(p=>(p===G.lq?.35:1)*(seaOut(p)?1:.55));let s=w.reduce((a,b)=>a+b,0)*Math.random();for(let i=0;i<L.length;i++)if((s-=w[i])<=0)return G.lq=L[i];return G.lq=L[0]}
// deck directions into the world's and back
const seaDirW=(u,v)=>{const[c,s]=seaCS();return[u*c-v*s,u*s+v*c]},seaDirD=(x,y)=>{const[c,s]=seaCS();return[x*c+y*s,-x*s+y*c]};
// ----- a hand on her rail (or wherever): the arm comes out of his shoulder -----
function seaShould(G,s){const H=G.hd,S=G._&&G._.S,p=S?S[2]:[H.x,H.y,H.h],r=SEABW[2]*.8*SEAGZ;return[p[0]+Math.sin(H.yaw)*s*r,p[1]-Math.cos(H.yaw)*s*r,p[2]-6]}
function seaHandOn(G,i,x,y,h,yaw,o,dt,w=12){const e=seaShould(G,i?-1:1);let q=G.H[i];if(!q)q=G.H[i]={i,x:e[0],y:e[1],h:Math.min(-90,e[2]),yaw,pit:-.9,rol:0,cu:.6,sp:.8,on:1};q.now=SEA.t;q.off=0;q.ex=e[0];q.ey=e[1];q.eh=e[2];q.d0=[(x-e[0])*.002,(y-e[1])*.002,1.1];seaRun(q,'x',x,w,dt);seaRun(q,'y',y,w,dt);seaRun(q,'h',h,w,dt);seaRunA(q,'yaw',yaw,w,dt);seaRun(q,'pit',o.pit||0,w,dt);seaRun(q,'cu',o.cu||0,w,dt);seaRun(q,'sp',o.sp==null?1:o.sp,w,dt);seaRun(q,'rol',o.rol||0,w,dt);return q}
// let go: back into the water beside him
function seaHandOff(G,q,dt){q.off=(q.off||0)+dt;const e=seaShould(G,q.i?-1:1),t=SEA.t;seaHandOn(G,q.i,e[0]+(q.x-e[0])*.6,e[1]+(q.y-e[1])*.6,q.off<.12?q.h+10:-170,q.yaw,{pit:-.7,cu:.7,sp:.8},dt,8);q.off+=0;q.now=t-1;if(q.h<-110||(q.of_=(q.of_||0)+dt)>.9)G.H[q.i]=null}
// tired, or with nothing in his jaws: he keeps beside her with his head out of the water, facing her, open to be shot
function seaPant(G,A,dt,f){const E=SEA,r=Math.max(seaExt(f)+150,Math.min(seaExt(f)+205,seaEdge(f,60))),x=SEAC0[0]+Math.cos(f)*r,y=SEAC0[1]+Math.sin(f)*r,t=A.t;seaPoseTo(G.hd,{x,y,h:-14+Math.sin(t*3.1)*8,yaw:f+Math.PI+Math.sin(t*1.3)*.16,pit:-.30+Math.sin(t*3.1)*.06,rol:Math.sin(t*1.9)*.10,jaw:.55+.28*Math.sin(t*6.2),lid:.36,ear:.25+.12*Math.sin(t*6.2),brow:.3,ex:0,ey:0,w:3.4,wj:14},dt);seaSync(G);G.w=70;if((A.pa=(A.pa||0)-dt)<=0){A.pa=.72;sfx('gillbreath',x,y,.55)}}

// ----- the rush: he swims out, his sail comes up at the edge of the picture, and then straight at her side. Drive her out of the way, or take him on the bow, or hurt his open mouth enough that he turns away -----
SEAK.rush={b(G,A){A.n=Math.max(1,Math.round(SEAC['rs'+G.md]));A.i=0;A.sd=seaSd(G)},
 u(G,A,dt){const E=SEA,C=SEAC,b=E.b;
  if(A.s==0){if(A.f==null){A.f=b.a+A.sd*(1.5708+rnd(-.3,.3));A.r=cl(seaEdge(A.f,-150),Math.min(560,C.rsX),C.rsX);if(!A.i)sfx('gillbreath',G.hd.x,G.hd.y,.7)}
   const x=E.sx+Math.cos(A.f)*A.r,y=E.sy+Math.sin(A.f)*A.r,d=Math.hypot(x-G.x,y-G.y);seaSwimBy(G,dt,{x,y,v:Math.min(C.swV*2,240+d*2.2),tr:4.6,h:d>170?-160:-100,wh:4});if(d<96||A.t>2.8){
    // (from the warning to the blow it is always the same time, however far off he starts)
    const T=(C.rsW+(E.rsN?0:1.2))*(A.i?.76:1)*seaWkH(G);E.rsN=(E.rsN||0)+1;A.f=seaFi(G);const go=Math.max(.2,(Math.hypot(G.x-E.sx,G.y-E.sy)-seaExt(A.f)-160)/C.rsV);A.W=Math.max(.8,T-go);seaSt(A,1);A.a=Math.atan2(E.sy-G.y,E.sx-G.x);seaWarn(A.f,'rush',A.W+go);seaCall('rush'+seaSay4(A.f))||seaCall('rush');sfx('seagrowl',G.hd.x,G.hd.y)}return 0}
  if(A.s==1){const to=seaAim({x:G.x,y:G.y},C.rsV,b,E.helm?.15:.5,E.helm?0:Math.max(0,A.W-A.t));const u=A.t/A.W,lk=A.t>=A.W-C.rsL;if(!lk){// (if she turns meanwhile he goes round with her: he always comes from abeam, so that full speed ahead is the way out, and never from where she is heading)
    const f0=seaFi(G),df=cl(seaTurn(f0,b.a+A.sd*1.66),-.55,.55)*Math.min(1,(A.W-C.rsL-A.t)/.5),f=f0+df*dt,r=Math.hypot(G.x-E.sx,G.y-E.sy),q=r+(A.r-r)*Math.min(1,dt*1.6);G.x=E.sx+Math.cos(f)*q;G.y=E.sy+Math.sin(f)*q;if(E.wn)E.wn.f=f;A.a+=cl(seaTurn(A.a,Math.atan2(to.y-G.y,to.x-G.x)),-dt*1.8,dt*1.8)+df*dt}
   // (until the lane lies still he keeps his distance; then he waits on the water, and she can drive out of it)
   seaSwimBy(G,dt,{a:A.a,v:0,k:lk?0:1,tr:4,h:-50+4*Math.sin(E.t*7),wh:4,jaw:.1+.3*u,ear:.3+.6*u,brow:1,lid:0});A.p={x:G.x,y:G.y};if(Math.random()<dt*26)seaFoam(G.x+rnd(-70,70),G.y+rnd(-70,70),12,1,1);if(A.t>=A.W){seaSt(A,2);A.d=0;A.d0=G.dmg;sfx('searoar',G.hd.x,G.hd.y,.8)}return 0}
  if(A.s==2){A.a+=cl(seaTurn(A.a,Math.atan2(E.sy-G.y,E.sx-G.x)),-C.rsT*Math.PI/180*dt,C.rsT*Math.PI/180*dt)*(A.by?0:1);if(A.dec==2)A.lo=Math.min(1,(A.lo||0)+dt*4);
   seaSwimBy(G,dt,{a:A.a,v:C.rsV,k:0,ac:1300,tr:9,h:-24-(A.lo||0)*134+6*Math.sin(E.t*9),wh:6,jaw:A.by||A.lo?.1:.86+.12*Math.sin(E.t*9),ear:1,brow:1,lid:0,pit:A.lo?.1:-.32});A.p={x:G.x,y:G.y};A.d+=G.v*dt;const o=seaO(G.x,G.y),c=Math.cos(A.a),s=Math.sin(A.a),q=seaD(o[0]+c*158,o[1]+s*158),nu=cl(q[0],-185,185),d=Math.hypot(q[0]-nu,q[1]);if(A.d<700&&!A.pass)shk=Math.max(shk,.10);
   // (hurt enough on his way: he shies off)
   if(!A.dec&&C.rsF>0&&G.dmg-A.d0>=C.rsF*G.mh){sfx('gillyelp',o[0],o[1]);FT.push({x:o[0],y:o[1]-60,t:'HE TURNS AWAY!',c:'#9be860',l:1.4});A.a+=(seaTurn(A.a,b.a)>0?-1:1)*1.2;A.dec=2;A.sh=1;E.wn=null}
   // (a good way off it is settled: does his way, as both go on, lead through her? if not: he goes down before he is there, and his bow wave shoves her on)
   if(!A.dec&&d<250){const r=A.a-b.a,w0=Math.cos(r)*C.rsV-(b.f||0),w1=Math.sin(r)*C.rsV-(b.l||0);let u=q[0],v=q[1],hit=0;for(let i=0;i<110&&!hit;i++){u+=w0*.016;v+=w1*.016;hit=seaIn(u,v,-10)}A.dec=hit?1:2;if(A.dec==2){const s_=q[0]+w0*(Math.abs(w1)>20?-q[1]/w1:0)<0?1:-1,P_=E.pull||{x:0,y:0};P_.x+=Math.cos(b.a)*95*s_;P_.y+=Math.sin(b.a)*95*s_;E.pull=P_;b.pw-=s_*.7}}
   if(!A.by&&A.dec==1&&(seaIn(q[0],q[1],-16)||A.d>1500)){A.by=1;const bow=nu>96&&Math.abs(seaTurn(A.a,b.a+Math.PI))<C.rsB*Math.PI/180;seaRam(G,A,[c*Math.cos(b.a)+s*Math.sin(b.a),-c*Math.sin(b.a)+s*Math.cos(b.a)],nu,bow);G.v=-210;seaSt(A,bow?6:5);return 0}
   if(!A.pass&&A.d>40&&(o[0]-SEAC0[0])*c+(o[1]-SEAC0[1])*s>40){A.pass=1;E.wn=null;A.dE=A.d+300;if(!A.sh){FT.push({x:SEAC0[0],y:SEAC0[1]-110,t:'MISSED!',c:'#9be860',l:1.2});E.dgR=(E.dgR||0)+1;seaCall('miss')}}
   if(A.d>(A.dE||2200)||A.sh&&A.t>1.6){A.i++;A.by=A.pass=A.dE=A.dec=A.lo=0;A.f=null;if(A.i<A.n&&!A.sh){A.sd=seaSd(G);seaSt(A,0);seaCall('again');FT.push({x:SEAC0[0],y:SEAC0[1]-130,t:'HE TURNS ROUND!',c:'#ffcf40',l:1.3})}else seaSt(A,4)}return 0}
  if(A.s==5||A.s==6){// she stops him dead: he is thrown back, shakes his head; on the bow it was he who got the worst of it
   seaSwimBy(G,dt,{a:A.a+Math.sin(A.t*20)*.12*Math.max(0,1-A.t),v:0,br:420,ac:420,k:.9,tr:12,h:A.s==6?-34:-46-Math.max(0,A.t-.6)*150,wh:6,jaw:.3,lid:.8,ear:.1,brow:-.1});if(A.s==6&&!A.o6){A.o6=1;seaOpen(G,'head',C.rsS,'DAZED!')}if(A.t>(A.s==6?C.rsS:1.05)){A.gp=.6;return 1}return 0}
  // out of breath: round to the side one sees him on, and he pants
  if(A.g==null){const f=seaFi(G);A.g=Math.sin(f)>.55?(Math.cos(f)>0?.32:2.82):f;A.gd=0}
  if(!A.gd){const r=seaExt(A.g)+200,x=E.sx+Math.cos(A.g)*r,y=E.sy+Math.sin(A.g)*r,d=Math.hypot(x-G.x,y-G.y);seaSwimBy(G,dt,{x,y,v:Math.min(C.swV*1.25,120+d*1.6),tr:5,h:-56,brow:.4});if(d<70||A.t>1.7){A.gd=1;A.t=0;seaOpen(G,'head',C.rsS,'OUT OF BREATH!')}return 0}
  seaPant(G,A,dt,A.g);return A.t>C.rsS}};
// he hits her: du the way of the blow on the deck, nu where; bow: she took it on the nose
function seaRam(G,A,du,nu,bow){const E=SEA,b=E.b,C=SEAC,c=Math.cos(A.a),s=Math.sin(A.a),P_=E.pull||{x:0,y:0},w=seaS(...seaW(nu,-du[1]*SEAHB2*.9));E.wn=null;seaSplash(w[0],w[1],LMX?50:120,330,100);sfx('seacrunch',...SEAC0);sfx('seaslam',...SEAC0);
 if(bow){shk=Math.max(shk,.7);P_.x+=c*180;P_.y+=s*180;E.pull=P_;b.pw+=1.7;b.hw+=70;FT.push({x:SEAC0[0],y:SEAC0[1]-110,t:'ON THE NOSE!',c:'#9be860',l:1.4});for(const p of PL)if(seaUpon(p)&&E.helm!==p)seaFling(p,-1,rnd(-.4,.4),26);seaCall('bow');sfx('gillyelp',G.hd.x,G.hd.y);return}
 A.got=1;shk=1;b.rw+=du[1]*2.9;b.hw+=60;b.r+=(nu>0?1:-1)*du[1]*.8;P_.x+=c*330;P_.y+=s*330;E.pull=P_;FT.push({x:SEAC0[0],y:SEAC0[1]-110,t:'RAMMED!',c:'#ff7a5c',l:1.3});seaSplinter(...seaW(nu,-du[1]*60),LMX?12:30);let n=0;
 // whoever has the wheel holds on to it; who stands on the deck goes over the side
 for(const p of PL){if(!seaUpon(p))continue;const at=E.helm===p,out=seaOut(p);if(p.inv<=0)hitP(p,at?C.rsH:C.rsD,null);if(!alive(p))continue;if(out&&+C.ov===1){seaOver(p,du);n++}else{if(at)E.helm=null;seaFling(p,du[0],du[1],out?88:26)}}
 for(const z of zs)if(z.brd&&z.hp>0&&!(z.ri>0)){z.hp=0;const f=seaD(z.x,z.y+SEAF),q=seaS(...seaW(f[0],du[1]*110));seaSplash(q[0],q[1],8,130,30);try{svPop(z)}catch(e){}}
 seaCall(n?'over':'ram')}
// where one has to head from p at speed v to meet her, if she goes on as she does (k: how well he guesses; t0: seconds before he sets out)
const seaAim=(p,v,b,k,t0=0)=>{let t=t0;for(let i=0;i<4;i++)t=t0+Math.hypot(SEA.sx+b.vx*t*k-p.x,SEA.sy+b.vy*t*k-p.y)/v;return{x:SEA.sx+b.vx*t*k,y:SEA.sy+b.vy*t*k}};

// ----- the tail: he lies alongside, it rises out of the water, and comes down flat across a part of the deck: once, twice, three times. The last time it lies there for a while -----
const seaTailTop=u=>u>SEAHS.u0-6-SEAC.tlB*.7&&u<SEAHS.u1+6+SEAC.tlB*.7?97:0;   // (over the wheelhouse it comes down on the roof)
SEAK.tail={b(G,A){A.n=Math.max(1,Math.round(SEAC['tl'+G.md]));A.i=0;A.sd=seaSd(G);A.q=seaWho(G);A.u=cl(A.q?seaFeet(A.q)[0]:0,-160,165);const h=seaDirD(Math.cos(G.a),Math.sin(G.a))[0];A.fw=A.u+(h>0?1:-1)*235>330?-1:A.u+(h>0?1:-1)*235<-330?1:h>0?1:-1;seaCall('tail')},
 u(G,A,dt){const C=SEAC,E=SEA,b=E.b,sd=A.sd;
  // his head: alongside, half under, looking at them out of one eye
  {const w=seaW(A.u+A.fw*(A.s?212:225),sd*(SEAHB2+132)),q=seaS(w[0],w[1]),d=Math.hypot(q[0]-G.x,q[1]-G.y);if(!A.s)seaSwimBy(G,dt,{x:q[0],y:q[1],v:Math.min(C.swV*1.7,80+d*2.4),tr:5.5,h:d>200?-120:-64,wh:4});else{G.x+=(q[0]-G.x)*Math.min(1,dt*4);G.y+=(q[1]-G.y)*Math.min(1,dt*4);seaSwimBy(G,dt,{a:b.a+(A.fw>0?0:Math.PI),v:0,br:2000,tr:4,h:-62,brow:1,lid:.1,ear:.3})}
   if(!A.s){if(d<84||A.t>2.1){seaSt(A,1);A.fr=1}return 0}}
  const W_=seaTailTop(A.u),T=A.T||(A.T={}),r=seaW(A.u,sd*(SEAHB2+112)),far=seaW(A.u,-sd*(SEAHB2+26)),sh=()=>{const l=Math.hypot(T.x-r[0],T.y-r[1],T.h+62)||1,dx=far[0]-r[0],dy=far[1]-r[1],m=Math.hypot(dx,dy)||1,ux=dx/m,uy=dy/m;G.tl={k:A.kb,B:[r[0],r[1],-62],T:[T.x,T.y,T.h],d0:[ux*l*.6,uy*l*.6,l*T.up],d1:[ux*l*T.fo,uy*l*T.fo,l*T.dn]}};
  if(A.fr){A.fr=0;A.kb=0;Object.assign(T,{x:r[0],y:r[1],h:-150,up:1.3,dn:.3,fo:.5});const s=seaS(r[0],r[1]);seaSplash(s[0],s[1],LMX?20:50,260,70);sfx('seaup',r[0],r[1]);seaWarn(Math.atan2(r[1]-SEAC0[1],r[0]-SEAC0[0]),'tail',C.tlW*seaWk(G))}
  A.kb=Math.min(1,A.kb+dt*1.25);
  if(A.s==1){// over the deck: its shadow follows somebody, then it swings back, and
   const W=(A.i?C.tlN:C.tlW)*seaWk(G),fix=A.t>W-.42;A.kk=A.t/W;if(!fix){if(!A.q||!seaUpon(A.q))A.q=seaWho(G);if(A.q&&seaUpon(A.q)){const u=cl(seaFeet(A.q)[0],-165,170);A.u+=cl(u-A.u,-C.tlF*dt,C.tlF*dt)*(A.i&&A.t<.3?3:1)}}const m=seaW(A.u,sd*(fix?142:66)),k=1-Math.exp(-dt*9);T.x+=(m[0]-T.x)*k;T.y+=(m[1]-T.y)*k;T.h+=((fix?262:214)+Math.sin(E.t*6)*8-T.h)*k;T.up+=(1.45-T.up)*k;T.dn+=((fix?.6:.1)-T.dn)*k;T.fo+=(.35-T.fo)*k;sh();if(A.t>=W){seaSt(A,2);A.f=Object.assign({},T);sfx('swoosh',m[0],m[1])}return 0}
  const on={x:far[0],y:far[1],h:W_?66:24,up:W_?1.9:.78,dn:W_?-.9:-.5,fo:.8};
  if(A.s==2){const u=Math.min(1,A.t/.13),e=u*u;for(const k of['x','y','h','up','dn','fo'])T[k]=seaMix(A.f[k],on[k],e);sh();if(u>=1){seaSt(A,3);A.i++;E.wn=null;seaSmite(A.u,0,0,C.tlD,{d:C.tlP,in:C.tlI,all:1,test:(u_,v_)=>Math.abs(u_-A.u)<C.tlB+5});seaKnock(A.u,-sd*40,46);shk=Math.max(shk,.75);const m=seaW(A.u,0);sfx('seaslam',m[0],m[1]);if(W_)sfx('seacrunch',m[0],m[1],.6);seaSplinter(m[0],m[1],LMX?12:32);if(!W_)seaScar(A.u,rnd(-30,30),1.57,1);for(let i=0;i<4;i++){const p=seaW(A.u,-60+i*40);for(let j=0;j<5;j++)pt.push({x:p[0],y:p[1],vx:rnd(-150,150),vy:rnd(-120,60),l:.4,c:j%2?'#cfe6ea':'#8f6d4b'})}if(A.i>=A.n)seaOpen(G,'tail',C.tlS,'HIT IT!')}return 0}
  if(A.s==3){const L=A.i>=A.n?C.tlS:.30;T.x=far[0];T.y=far[1]+Math.sin(A.t*20)*2;T.h=on.h+Math.max(0,.2-A.t)*60+(A.i>=A.n?Math.abs(Math.sin(A.t*5))*5:0);T.up=on.up;T.dn=on.dn;T.fo=on.fo;sh();if(A.t>L){seaSt(A,A.i<A.n?1:4);A.f=Object.assign({},T);A.q=null}return 0}
  // off the deck and into the water
  {const u=Math.min(1,A.t/.62),e=u*u,g=seaW(A.u,sd*(SEAHB2+150));T.x=seaMix(A.f.x,g[0],e);T.y=seaMix(A.f.y,g[1],e);T.h=seaMix(A.f.h,-150,e)+Math.sin(u*3.14)*90;T.up=seaMix(A.f.up,1,seaIO(u*2));T.dn=seaMix(A.f.dn,-.2,e);T.fo=seaMix(A.f.fo,.5,e);sh();A.kb=1-Math.max(0,u-.6)*2.5;G.tl.k=A.kb;if(u>=1){const s=seaS(g[0],g[1]);seaSplash(s[0],s[1],20,170,60);return 1}}return 0},
 e(G){G.tl=null}};

// ----- the snatch: he comes up to her side under water; two hands on the rail, his eyes over it; and then his jaws across. Step back from that side -----
const seaSnZ=(A,u,v)=>Math.abs(u-A.u)<SEAC.snL&&v*A.sd>SEAHB2-SEAC.snR;   // (is a place of the deck where he will snap?)
SEAK.snatch={b(G,A){A.n=Math.max(1,Math.round(SEAC['sn'+G.md]));A.i=0;A.q=seaWho(G,1);const f=A.q?seaFeet(A.q):[-60,30];A.sd=Math.abs(f[1])>10?Math.sign(f[1]):seaSd(G);A.u=cl(f[0],-150,150)},
 u(G,A,dt){const E=SEA,C=SEAC,b=E.b,H=G.hd,sd=A.sd,[ix,iy]=seaDirW(0,-sd),yw=Math.atan2(iy,ix),nk=(v,h,o)=>{const w=seaW(A.u,sd*(SEAHB2+v));return Object.assign({x:w[0],y:w[1],h,yaw:yw},o)},P_=()=>PL.filter(p=>seaUpon(p)&&seaOut(p)&&seaSnZ(A,...seaFeet(p)));
  if(A.s==0){const w=seaW(A.u,sd*(SEAHB2+175)),q=seaS(w[0],w[1]),d=Math.hypot(q[0]-G.x,q[1]-G.y);if(A.q&&seaUpon(A.q))A.u+=cl(cl(seaFeet(A.q)[0],-150,150)-A.u,-90*dt,90*dt);seaSwimBy(G,dt,{x:q[0],y:q[1],v:Math.min(C.swV*1.7,60+d*2.4),tr:6,h:-150,wh:5});if(d<54||A.t>2){seaSt(A,1);A.T=C.snW*(A.i?.85:1)*seaWk(G);seaWarn(Math.atan2(-iy,-ix),'snatch',A.T);seaCall('snatch');A.hd_=0}return 0}
  const rail=(i,g)=>{const w=seaW(A.u+(i?1:-1)*(sd>0?-1:1)*52,sd*(SEAHB2+30));seaHandOn(G,i,w[0],w[1],44,yw,{pit:.34,cu:g||.46,sp:1.05},dt,15)};
  if(A.s==1){A.kk=A.t/A.T;if(A.kk<1-.45/A.T&&A.q&&seaUpon(A.q))A.u+=cl(cl(seaFeet(A.q)[0],-150,150)-A.u,-C.snF*dt,C.snF*dt);const u=seaIO((A.t-.35)/(A.T*.7));if(A.t>.12)rail(0);if(A.t>.3)rail(1);for(const[i,t]of[[0,.3],[1,.48]])if(A.t>=t&&A.t-dt<t){const w=seaW(A.u+(i?1:-1)*(sd>0?-1:1)*46,sd*SEAHB2);sfx('seahook',w[0],w[1]);sfx('seaclimb',w[0],w[1],.7);seaKnock(A.u,sd*70,18);seaSplinter(w[0],w[1],5)}
   seaPoseTo(H,nk(172,seaMix(-130,8,u),{pit:-.05-u*.1,rol:0,jaw:.08+.18*u,lid:0,ear:u*.7,brow:1,ex:0,w:7}),dt);seaSync(G);b.kr+=(sd*.07*u-b.kr)*dt*3;if(Math.random()<dt*30)seaFoam(...seaS(H.x+rnd(-60,60),H.y+rnd(-60,60)),12,1,1);if(A.t>=A.T){seaSt(A,2);A.f=seaFrom(H);sfx('gillsnap',H.x,H.y);sfx('swoosh',H.x,H.y)}return 0}
  if(A.s==2){rail(0,.7);rail(1,.7);const u=Math.min(1,A.t/.17),e=u*u*(1.5-.5*u);seaBlend(H,A.f,nk(92,60+Math.sin(u*3.14)*18,{pit:.27,rol:0,jaw:u<.85?1:.2,ear:1,brow:1,lid:0}),e);seaSync(G);
   if(u>=1){E.wn=null;shk=Math.max(shk,.6);seaKnock(A.u,sd*50,40);const L=P_().sort((a,c)=>Math.abs(seaFeet(a)[0]-A.u)-Math.abs(seaFeet(c)[0]-A.u)),v=L.find(p=>p.inv<=0)||null,w=seaW(A.u,sd*22);for(const p of L)if(p!==v&&p.inv<=0){hitP(p,C.snD,null);seaFling(p,seaFeet(p)[0]-A.u||1,-sd*60,60)}for(const z of zs)if(z.brd&&z.hp>0&&!(z.ri>0)&&seaSnZ(A,...seaD(z.x,z.y+SEAF)))hurt(z,90,0,0);
    if(v){A.v=v;v.fl_=null;if(E.helm===v)E.helm=null;v.grb={t:0};A.d0=G.dmg;sfx('seacrunch',w[0],w[1],.7);v.inv=0;
     // (does this kill? then he may have him: over the side and down)
     A.kill=!MPn&&v.hp-arm_(v,C.snD+C.snE)<=0;if(!A.kill)hitP(v,C.snD,null);seaSt(A,3);seaCall('got')}
    else{seaSplinter(w[0],w[1],LMX?12:28);sfx('seaslam',w[0],w[1],.7);seaScar(A.u,sd*22,yw-b.a,2);seaSt(A,4);seaOpen(G,'head',C.snS,'MISSED YOU!');E.dgS=(E.dgS||0)+1}}return 0}
  if(A.s==3){const v=A.v,sk=Math.sin(A.t*17)*(A.t<.25?A.t*4:1),D=()=>{const f=seaFrame(H.yaw,H.pit,H.rol||0),m=seaAt(f,[H.x,H.y,H.h],[58,0,-3],SEAGZ);seaAir(v,m[0],m[1],m[2]-8);v.ga=H.yaw+Math.sin(A.t*17+1)*.5};if(!v||!v.grb){seaSt(A,5);return 0}v.grb.t=A.t;
   if(A.kill){// down with him
    rail(0);seaPoseTo(H,nk(150+A.t*40,A.t<.7?70:70-(A.t-.7)*420,{pit:A.t<.7?-.2:.5,rol:sk*.2,jaw:.16,ear:1,brow:1,lid:.1,w:9}),dt);H.yaw=yw+sk*.22;seaSync(G);D();if(v.hh<-SEAFB-10&&!A.un){A.un=1;const q=seaS(H.x,H.y);seaSplash(q[0],q[1],LMX?20:50,240,60);sfx('seadip',H.x,H.y)}v.hid=v.hh<-SEAFB-14?1:0;if(A.t>1.75){v.grb=null;v.hid=0;v.hh=null;v.inv=0;v.hp=Math.min(v.hp,.01);seaPut(v,0,0);hitP(v,9,null);seaSt(A,5)}return 0}
   rail(0);rail(1);seaPoseTo(H,nk(134,104+Math.sin(A.t*8)*10,{pit:-.16,rol:sk*.24,jaw:.18+.06*Math.sin(A.t*23),ear:1,brow:1,lid:.1,w:10}),dt);H.yaw=yw+sk*.34;H._yaw=0;seaSync(G);D();b.kr+=sk*.006;if((A.n_=(A.n_||0)-dt)<=0){A.n_=.42;sfx('gillchomp',H.x,H.y,.6)}
   const free=C.snK>0&&G.dmg-A.d0>=C.snK*G.mh,out=A.t>=C.snH;if(free||out){v.inv=0;if(!free&&C.snE>0)hitP(v,C.snE,null);else if(free){FT.push({x:v.x,y:v.y-40,t:'LET GO!',c:'#9be860',l:1.3});sfx('gillyelp',H.x,H.y)}v.grb=null;v.ga=null;const to=seaKeep(cl(A.u+rnd(-30,30),-160,free?20:26),-sd*(free?-8:32),10);seaHurl(v,seaW(to[0],to[1]),.72,free?60:120,'deck');A.f=seaFrom(H);seaSt(A,free?6:5);if(free)seaOpen(G,'head',1.1,'NOW!')}return 0}
  if(A.s==4||A.s==6){// teeth in the planks, chin on the rail: he snaps at whatever is near
   rail(0,.7);rail(1,.7);const t=A.t,L=A.s==6?1.1:C.snS;seaPoseTo(H,nk(94+Math.sin(t*2.3)*5,50+Math.abs(Math.sin(t*6.5))*9,{pit:.26-Math.abs(Math.sin(t*6.5))*.10,rol:Math.sin(t*4.3)*.12,jaw:.18+.62*Math.abs(Math.sin(t*6.5)),lid:.1,ear:.8,brow:1,w:12,wj:24}),dt);H.yaw+=Math.sin(t*5.1)*.010;seaSync(G);if((A.n_=(A.n_||0)-dt)<=0){A.n_=.48;sfx('gillchomp',H.x,H.y,.7)}if(t>=L){A.f=seaFrom(H);seaSt(A,5)}return 0}
  // back over the side and under
  if(A.t<.12){rail(0);rail(1)}seaPoseTo(H,nk(210,-170,{pit:.35,rol:0,jaw:.1,lid:.2,ear:.1,brow:.8,w:6}),dt);seaSync(G);if(!A.sp&&H.h<-30){A.sp=1;const q=seaS(H.x,H.y);seaSplash(q[0],q[1],LMX?16:40,210,64);sfx('seadip',H.x,H.y)}
  if(A.t>.72){A.sp=0;A.i++;if(A.i<A.n&&(A.q=seaWho(G,1))){const f=seaFeet(A.q);A.sd=Math.abs(f[1])>6?Math.sign(f[1]):-sd;A.u=cl(f[0],-150,150);seaSt(A,0);return 0}return 1}return 0},
 e(G,A){const v=A.v;if(v&&v.grb){v.grb=null;v.ga=null;v.hid=0;v.hh=null;seaPut(v,-60,0)}}};
const arm_=(p,d)=>{const P0=P;P=p;try{return arm(d*(S.df?2:1))}finally{P=P0}};

// ----- the leap: he takes a run under water and comes out of it on one side, over the rail, belly across the deck, and down the other side. All of him, one after another. Out of the band -----
// (his way in deck coordinates: how far from her keel on his side, how high his nape)
const SEALP=[[430,-190],[330,-120],[236,10],[146,112],[72,118],[0,74],[-66,60],[-140,8],[-220,-70],[-320,-150],[-420,-180]];
const SEALPT=(()=>{const P=SEALP,n=P.length,at=t=>{const i=Math.min(n-2,Math.max(0,Math.floor(t))),f=t-i,a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(n-1,i+2)];return[0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f))},T=[];let l=0,q=at(0);T.push([0,...q]);for(let i=1;i<=200;i++){const p=at(i/200*(n-1));l+=Math.hypot(p[0]-q[0],p[1]-q[1]);T.push([l,...p]);q=p}return T})();
const seaLpAt=s=>{const T=SEALPT;let i=1;while(i<T.length-1&&T[i][0]<s)i++;const a=T[i-1],b=T[i],f=cl((s-a[0])/(b[0]-a[0]||1),0,1);return[seaMix(a[1],b[1],f),seaMix(a[2],b[2],f)]};
const SEALPU=u=>u>79?172:cl(u,-150,-26);   // (where on her he can come down: behind the wheelhouse, or before it)
SEAK.leap={b(G,A){A.n=Math.max(1,Math.round(SEAC['lp'+G.md]));A.i=0;A.sd=seaSd(G);A.q=seaWho(G,1);A.u=SEALPU(A.q?seaFeet(A.q)[0]:-70)},
 u(G,A,dt){const E=SEA,C=SEAC,b=E.b,H=G.hd,sd=A.sd,lim=SEALPU;
  if(A.s==0){const w=seaW(A.u,sd*430),q=seaS(w[0],w[1]),d=Math.hypot(q[0]-G.x,q[1]-G.y);seaSwimBy(G,dt,{x:q[0],y:q[1],v:Math.min(C.swV*2,120+d*2.4),tr:5.2,h:-190,wh:4});if(d<80||A.t>2.3){seaSt(A,1);A.T=C.lpW*(A.i?.8:1)*seaWk(G);const o=seaDirW(0,sd);seaWarn(Math.atan2(o[1],o[0]),'leap',A.T+.42);seaCall('leap');sfx('searumble',w[0],w[1],.8)}return 0}
  if(A.s==1){A.kk=A.t/A.T;if(A.t<A.T-.5&&A.q&&seaUpon(A.q)){const u=lim(seaFeet(A.q)[0]);if(u>79!==A.u>79)A.u=u;else A.u+=cl(u-A.u,-C.lpF*dt,C.lpF*dt)}const w=seaW(A.u,sd*(430-A.kk*0)),q=seaS(w[0],w[1]),o=seaDirW(0,-sd);G.x+=(q[0]-G.x)*Math.min(1,dt*5);G.y+=(q[1]-G.y)*Math.min(1,dt*5);seaSwimBy(G,dt,{a:Math.atan2(o[1],o[0]),v:0,br:2000,tr:5,h:-190,ear:.2,brow:1});
   if((A.b_=(A.b_||0)-dt)<=0){A.b_=.05;const z=seaW(A.u+rnd(-60,60),sd*rnd(180,330)),q=seaS(z[0],z[1]);seaFoam(q[0],q[1],12+A.kk*16,.8+A.kk*.8,1)}if(A.t>=A.T){seaSt(A,2);A.d=0;G.air=1;G.wet=3;A.hit=new Set()}return 0}
  if(A.s==2){// (G.x, G.y follow from the pose)
   A.d+=C.lpV*dt;const p=seaLpAt(A.d),q=seaLpAt(A.d+14),w=seaW(A.u,sd*p[0]),z=seaW(A.u,sd*q[0]),l=Math.hypot(z[0]-w[0],z[1]-w[1])||1;H.x=w[0];H.y=w[1];H.h=p[1];H.yaw=Math.atan2(z[1]-w[1],z[0]-w[0]);H.pit=-Math.atan2(q[1]-p[1],l)*.9;H.rol=Math.sin(A.d*.006)*.12;H.jaw=cl(.35+(A.d-200)/300,.1,1)*(p[0]<-60?.4:1);H.ear=.8;H.brow=1;H.lid=0;H.ex=0;const dv=G.w;seaSync(G);G.w=dv*.5+C.lpV*.5;
   if(!A.a1&&p[1]>-60){A.a1=1;if(E.say&&E.say.k=='leap')E.say=null;const s=seaS(...seaW(A.u,sd*290));seaSplash(s[0],s[1],LMX?60:150,400,120);sfx('seaburst',w[0],w[1]);sfx('searoar',w[0],w[1],.7);shk=Math.max(shk,.4)}
   if(!A.a2&&p[0]<34){A.a2=1;E.wn=null;shk=1;b.hw-=300;b.rw-=sd*2.4;b.kr-=sd*.10;sfx('seaslam',...seaW(A.u,0));sfx('seacrunch',...seaW(A.u,0));seaSplinter(...seaW(A.u,0),LMX?16:44);for(const v of[-34,6,40])seaScar(A.u+rnd(-20,20),v,1.57,1);const P_=E.pull||{x:0,y:0},o=seaDirW(0,-sd);P_.x+=o[0]*70;P_.y+=o[1]*70;E.pull=P_}
   if(!A.a3&&p[0]<-190){A.a3=1;const s=seaS(...seaW(A.u,-sd*200));seaSplash(s[0],s[1],LMX?60:150,360,120);sfx('seasplash',w[0],w[1])}
   // whoever is under him while he goes over
   {const S=G._.S;let on=0;const r=[[H.x+Math.cos(H.yaw)*70,H.y+Math.sin(H.yaw)*70,H.h,44]];for(let i=0;i<16;i++)r.push([S[i][0],S[i][1],S[i][2],SEABW[i]*SEAGZ]);for(const k of r){const f=seaD(k[0],k[1]);if(Math.abs(f[1])<SEAHB2+26&&k[2]>-20&&k[2]<190){on=1;for(const p of PL)if(seaUpon(p)&&seaOut(p)&&!A.hit.has(p)){const g=seaFeet(p);if(Math.abs(g[0]-A.u)<C.lpB&&Math.abs(g[1]-f[1])<44&&p.inv<=0){A.hit.add(p);hitP(p,C.lpD,null);if(seaUpon(p))seaFling(p,(g[0]-A.u)||1,0,96)}}for(const z of zs)if(z.brd&&z.hp>0&&!(z.ri>0)){const g=seaD(z.x,z.y+SEAF);if(Math.abs(g[0]-A.u)<C.lpB&&Math.abs(g[1]-f[1])<44)hurt(z,200,0,0)}}}A.on=on;if(on){shk=Math.max(shk,.16);b.kr+=Math.sin(A.d*.05)*.004}}
   if(A.d>SEALPT[SEALPT.length-1][0]-20&&!A.on){G.air=0;G.v=C.lpV*.6;G.a=G.ya=H.yaw;A.i++;if(A.i<A.n&&(A.q=seaWho(G,1))){A.sd=-sd;A.u=lim(seaFeet(A.q)[0]);seaSt(A,0);A.a1=A.a2=A.a3=0;return 0}seaSt(A,3);A.g=null}
   return 0}
  // he comes up on that side, and it has knocked the wind out of him
  if(A.g==null){const f=seaFi(G);A.g=Math.sin(f)>.6?(Math.cos(f)>0?.3:2.84):f}if(!A.gd){const r=seaExt(A.g)+190,x=E.sx+Math.cos(A.g)*r,y=E.sy+Math.sin(A.g)*r,d=Math.hypot(x-G.x,y-G.y);seaSwimBy(G,dt,{x,y,v:Math.min(C.swV*1.3,110+d*1.6),tr:5,h:A.t<.5?-120:-54,wh:4});if(d<70&&A.t>.5||A.t>1.9){A.gd=1;A.t=0;G.wet=1.6;seaOpen(G,'head',C.lpS,'WINDED!')}return 0}
  seaPant(G,A,dt,A.g);return A.t>C.lpS},
 e(G){G.air=0}};

// ----- under: he goes down, his shadow winds below her, and he comes up mouth first. Drive! (He means her stern, where the open deck is: so the way out is ahead, and not all her length.) -----
const SEAUNU=-90;
SEAK.under={b(G,A){sfx('gillbreath',G.hd.x,G.hd.y);A.p=null},
 u(G,A,dt){const E=SEA,C=SEAC,b=E.b,H=G.hd;
  if(A.s==0){seaSwimBy(G,dt,{x:E.sx,y:E.sy,v:C.swV*1.5,tr:4.5,h:-190,wh:3.6});if(A.t>1){seaSt(A,1);const f=seaFi(G);A.p={x:E.sx+Math.cos(f)*230,y:E.sy+Math.sin(f)*230,k:0};A.T=C.unT*seaWkH(G);seaWarn(null,'under',A.T+C.unL);seaCall('under')}return 0}
  const p=A.p;
  if(A.s==1||A.s==2){const go=A.s==1,to=seaS(...seaW(SEAUNU,0)),dx=to[0]-p.x,dy=to[1]-p.y,d=Math.hypot(dx,dy)||1;p.k=Math.min(1,p.k+dt*(go?1.1:3));if(go){const v=Math.min(d,(C.unV+(A.t<.7?190:0))*dt);p.x+=dx/d*v;p.y+=dy/d*v}A.kk=go?Math.min(.75,A.t/A.T*.75):.75+A.t/C.unL*.25;const o=seaO(p.x,p.y);
   // (he winds round under there, tighter and tighter)
   const w=E.t*3.4*G.dir,r=go?112-A.kk*50:22;seaSwimBy(G,dt,{x:p.x+Math.cos(w)*r,y:p.y+Math.sin(w)*r,v:380,k:.2,tr:8,h:go?-168:-330,wh:4});if((A.b_=(A.b_||0)-dt)<=0){A.b_=go?.12:.04;const a=Math.random()*6.283,q=Math.random()*C.unR*.8;seaFoam(p.x+Math.cos(a)*q,p.y+Math.sin(a)*q,go?14:24,go?.8:1.2,1)}
   if(go&&A.t>=A.T){seaSt(A,2);sfx('searumble',o[0],o[1],.8)}else if(!go){shk=Math.max(shk,.16);if(A.t>=C.unL){seaSt(A,3);G.wet=3;const q=seaD(o[0],o[1]),nu=cl(q[0],-175,190),dd=Math.hypot(q[0]-nu,q[1]);A.got=dd<C.unR*.5;let x=p.x,y=p.y;if(dd<seaHw(seaT(nu))+66){// (right under her: he comes up along her side)
      const sg=q[1]>=0?1:-1,w=seaS(...seaW(nu,sg*(seaHw(seaT(nu))+74)));x=w[0];y=w[1]}A.a={x,y};A.f=seaD(...seaO(x,y));const l=Math.hypot(x-E.sx,y-E.sy)||1;A.o=Math.atan2((y-E.sy)/l,(x-E.sx)/l);A.p0=[G.x,G.y,Math.min(-250,G.h)];H.pit=-1.2;sfx('seaburst',o[0],o[1]);sfx('searoar',o[0],o[1],.9)}}return 0}
  // up like a tower, jaws first; he stands there and snaps, then falls back
  const T=A.got?1.2:C.unS,t=A.t,fall=seaIO((t-.34-T)/.55),up=1-Math.pow(1-Math.min(1,t/.34),2),lean=A.o+Math.sin(t*1.9)*.25,k0=seaIO(t/.26),o=seaO(seaMix(A.p0[0],A.a.x,k0),seaMix(A.p0[1],A.a.y,k0));G.air=1;H.x=o[0]+Math.cos(lean)*(10+fall*150)+Math.sin(t*1.7)*8;H.y=o[1]+Math.sin(lean)*(10+fall*150);H.h=seaMix(A.p0[2],104,up)+Math.sin(t*2.6)*8*(up>=1?1:0)-fall*250;H.yaw=lean+Math.PI*(1-fall)*(t>.34?1:0);H.yaw=t<.34?A.o+Math.PI:seaMix(A.o+Math.PI,A.o+Math.PI+Math.sin(t*2.1)*.5,1);H.pit=t<.34?-1.42:-.62+Math.sin(t*2.4)*.12+fall*1.1;H.jaw=t<.30?1:.35+.6*Math.abs(Math.sin(t*5.2));H.ear=1;H.brow=1;H.lid=0;H.rol=Math.sin(t*3)*.10;seaSync(G);G.w=60;
  if(A.s==3&&t>.12){seaSt(A,4);A.t=.12;const s=A.a;seaSplash(s.x,s.y,LMX?70:180,430,140,{R:2.6});shk=1;if(A.got){seaSmite(A.f[0],A.f[1],9999,C.unD,{d:92,in:C.unH});const k=cl(A.f[0]/150,-1,1);b.hw+=300;b.rw-=Math.sign(A.f[1]||1)*2.6;b.pw-=k*1.4;const P_=E.pull||{x:0,y:0};P_.x-=Math.cos(A.o)*380;P_.y-=Math.sin(A.o)*380;E.pull=P_;sfx('seacrunch',...SEAC0);if(+C.ov===1&&G.md>2)for(const q of PL)if(seaUpon(q)&&seaOut(q)&&alive(q)){q.fl_=null;seaOver(q,[-Math.sign(A.f[0])*.4,-Math.sign(A.f[1]||1)])}FT.push({x:SEAC0[0],y:SEAC0[1]-110,t:'FROM BELOW!',c:'#ff7a5c',l:1.3})}else{E.dgU=(E.dgU||0)+1}seaOpen(G,'head',T,A.got?'NOW!':'MISSED!')}
  // (he must not stay in her way: she pushes past him)
  {const x=A.a.x-E.sx,y=A.a.y-E.sy,l=Math.hypot(x,y)||1,ex=seaExt(Math.atan2(y,x))+66;if(l<ex){const v=Math.min(ex-l,260*dt);A.a.x+=x/l*v;A.a.y+=y/l*v}else if(l>ex+150&&t<T){A.a.x-=x/l*120*dt;A.a.y-=y/l*120*dt}}
  if((A.c_=(A.c_||.5)-dt)<=0){A.c_=.6;sfx('gillchomp',H.x,H.y,.8)}if(t>.34+T&&!A.sp&&H.h<-20){A.sp=1;const q=seaS(H.x,H.y);seaSplash(q[0],q[1],LMX?24:70,260,110);sfx('seasplash',H.x,H.y);G.op=null}return t>.34+T+.6},
 e(G){G.air=0;G.a=G.ya=G.hd.yaw;G.v=120}};

// ----- the wave: he is gone, and then the sea stands up at the edge of the picture: he comes on under it. Take it with the bow -----
SEAK.wave={b(G,A){A.n=Math.max(1,Math.round(SEAC['wv'+G.md]));A.i=0;G.wvA=G.t;sfx('gillbreath',G.hd.x,G.hd.y)},
 u(G,A,dt){const E=SEA,C=SEAC,b=E.b;
  if(A.s==0){const f=A.fo==null?(A.fo=seaFi(G)):A.fo;seaSwimBy(G,dt,{x:E.sx+Math.cos(f)*900,y:E.sy+Math.sin(f)*900,v:C.swV*1.8,tr:4,h:-200,wh:3.4});if(A.t<1.1||A.t<2.6&&seaSeen(G))return 0;
   // from which side: so that she has something to turn, and can. (55° to 110° off her bow, on the side that is more to the north if either will do)
   const off=(.95+Math.random()*.95)*(Math.sin(b.a-1.4)<Math.sin(b.a+1.4)?-1:1)*(A.i?-1:1),a=b.a+off;E.wv={a:a+Math.PI,w:a,t:0,D:C.wvV*C.wvW,v:C.wvV,hit:0,h:1,sd:Math.random()*99};G.x=E.sx+Math.cos(a)*(E.wv.D+260);G.y=E.sy+Math.sin(a)*(E.wv.D+260);G.a=G.ya=a+Math.PI;G.h=-200;seaLay(G,G.a);seaWarn(a,'wave',C.wvW);seaCall('wave');sfx('searumble',SEAC0[0]+Math.cos(a)*500,SEAC0[1]+Math.sin(a)*500,1);seaSt(A,1);A.i++;return 0}
  if(A.s==1){const q=E.wv,D=q?q.D:-300,w=q?q.w:G.a+Math.PI;seaSwimBy(G,dt,{x:E.sx+Math.cos(w)*(D+230)-Math.sin(w)*120,y:E.sy+Math.sin(w)*(D+230)+Math.cos(w)*120,v:q?q.v*1.1:C.swV,tr:4,h:D>240?-74:-190,wh:4});if(q&&!q.hit)return 0;if(A.i<A.n&&A.t>.8){seaSt(A,0);A.t=.5;A.fo=seaFi(G);return 0}if(A.i<A.n)return 0;return!q||q.t>99||q.D<-260}return 1}};
// the wall of water itself (SEA.wv: a the way it runs, D how far off her middle it still is)
function seaWaveUpd(dt){const E=SEA,q=E.wv,b=E.b,C=SEAC;if(!q)return;q.t+=dt;const ca=Math.cos(q.a),sa=Math.sin(q.a);q.D-=(q.v-(b.vx*ca+b.vy*sa)*.35)*dt;q.near=cl(1-(q.D-40)/520,0,1);shk=Math.max(shk,q.near*.13);
 // her bow against it?
 const d=Math.abs(seaTurn(b.a,q.w)),ok=d<C.wvA*Math.PI/180;q.ok=ok;q.off=d;
 if(!q.hit&&q.D<=64){q.hit=1;E.wn=null;const du=[ca*Math.cos(b.a)+sa*Math.sin(b.a),-ca*Math.sin(b.a)+sa*Math.cos(b.a)];
  if(ok){// up and over it
   q.th=1;b.pw+=2.3;b.hw+=130;b.kp+=.12;shk=Math.max(shk,.4);sfx('seasplash',...SEAC0,1);for(let i=0;i<(LMX?40:110);i++){const v=rnd(-70,70),s=seaS(...seaW(190+rnd(-26,20),v*.6));seaDrop(s[0],s[1],rnd(-20,30),ca*rnd(60,260)+rnd(-40,40),sa*rnd(60,260)+rnd(-40,40),rnd(90,330),Math.random()<.4?5:3,2.4)}for(const p of PL)if(seaUpon(p)&&seaOut(p))seaFling(p,du[0],du[1],22);FT.push({x:SEAC0[0],y:SEAC0[1]-110,t:'BOW ON!',c:'#9be860',l:1.3});E.goodW=(E.goodW||0)+1;seaCall('waveok')}
  else{shk=Math.max(shk,.95);sfx('seawave',...SEAC0,1);const sg=du[1]>0?1:-1;b.rw+=sg*2.6*Math.abs(du[1]);b.pw-=du[0]*1.4;b.hw+=70;b.kr+=sg*.12;const P_=E.pull||{x:0,y:0};P_.x+=ca*230;P_.y+=sa*230;E.pull=P_;seaSmite(0,0,9999,C.wvD,{d:C.wvP,dir:du,in:C.wvI});E.wash={t:0,T:1.1,a:q.a};for(let i=0;i<(LMX?60:170);i++){const s=seaS(...seaW(rnd(-200,200),rnd(-76,76)));seaDrop(s[0],s[1],rnd(0,70),ca*rnd(60,360),sa*rnd(60,360),rnd(40,300),Math.random()<.45?5:3,2.6)}FT.push({x:SEAC0[0],y:SEAC0[1]-110,t:d<1.9?'BROADSIDE!':'FROM ASTERN!',c:'#ff7a5c',l:1.4});seaCall('wavebad')}}
 if(q.D<-760)E.wv=null}

// ----- somebody is in the water: he comes for him. Back on board before he is there, or the others hurt him enough -----
SEAK.hunt={b(G,A){A.f=seaFi(G);A.d0=G.dmg;A.W=SEAC.ovT*seaWk(G);seaCall('swim')},
 u(G,A,dt){const E=SEA,C=SEAC;let p=A.q;if(!p||!p.ov||!alive(p)||p.ov.cl)p=A.q=PL.find(q=>q.ov&&alive(q)&&!q.ov.cl)||null;
  if(p&&C.ovF>0&&G.dmg-A.d0>C.ovF*G.mh){sfx('gillyelp',G.hd.x,G.hd.y);FT.push({x:G.hd.x,y:G.hd.y-60,t:'HE TURNS AWAY!',c:'#9be860',l:1.3});A.off=1;A.t=0;A.d0=1e18;p.ov.t=0}
  if(A.off){const f=seaFi(G);seaSwimBy(G,dt,{x:E.sx+Math.cos(f)*820,y:E.sy+Math.sin(f)*820,v:C.swV*1.5,tr:4,h:-150});if(A.t>1.5){if(PL.some(q=>q.ov&&alive(q))){A.off=0;A.s=0;A.t=0;A.W=2.6;A.d0=G.dmg;return 0}A.gp=.7;return 1}return 0}
  if(!p){// too late for him: he shoots past and turns away
   seaSwimBy(G,dt,{a:G.a,v:C.swV*1.25,k:.3,h:-54,jaw:.5+.4*Math.sin(A.t*20),ear:.6,brow:1});if(!A.ms){A.ms=1;A.t=0;E.wn=null;E.dgO=(E.dgO||0)+1}if(A.t>.9){A.gp=.5;return 1}return 0}
  const d=Math.hypot(p.ov.x-G.x,p.ov.y-G.y),vh=430;
  if(A.s==0){// first a wide turn, so that he comes from where one sees him, and no sooner than he may
   if(!A.w){A.w=1;seaWarn(seaFi(G),'swim',A.W)}if(E.wn)E.wn.f=seaFi(G);const lf=A.W-A.t,f=Math.atan2(G.y-p.ov.y,G.x-p.ov.x)+G.dir*.5,r=Math.max(190,Math.min(vh*lf*.8+130,520));seaSwimBy(G,dt,{x:p.ov.x+Math.cos(f)*r,y:p.ov.y+Math.sin(f)*r,v:C.swV*1.45,k:.4,tr:4.4,h:-56,ear:.3,brow:1});if(d-150>=vh*lf||lf<.35){seaSt(A,1);sfx('seagrowl',G.hd.x,G.hd.y)}return 0}
  if(E.wn)E.wn.f=seaFi(G);const w=Math.atan2(p.ov.y-G.y,p.ov.x-G.x);seaSwimBy(G,dt,{a:w,v:vh,k:0,ac:900,tr:3.8,h:d<240?-34:-52,wh:5,jaw:d<300?.95:.2,ear:d<360?1:.4,brow:1,lid:0,pit:d<240?-.12:0});G.a=G.a;
  if(d<150||A.t>4){// got him
   E.wn=null;shk=Math.max(shk,.6);const q=seaO(p.ov.x,p.ov.y);sfx('gillsnap',q[0],q[1]);sfx('seasplash',q[0],q[1]);seaSplash(p.ov.x,p.ov.y,LMX?30:70,260,60);p.inv=0;const kill=!MPn&&p.hp-arm_(p,C.ovD)<=0;p.ov=null;if(kill){// (that was his last)
     p.hid=1;p.hp=Math.min(p.hp,.01);seaFoam(q[0],q[1],20,3,1);A.q=null;A.dr=p;A.off=0;seaPut(p,0,0);p.inv=0;hitP(p,9,null);p.hid=0;return 1}
   hitP(p,C.ovD,null);const o=seaD(q[0],q[1]),to=seaKeep(cl(o[0],-150,20),-Math.sign(o[1]||1)*18,10);seaHurl(p,seaW(to[0],to[1]),.95,150,'deck',[q[0],q[1],-SEAFB]);A.gp=1.1;A.q=null;if(PL.some(z=>z.ov&&alive(z))){A.s=0;A.t=0;A.w=0;A.W=2.4;return 0}return 1}return 0},
 e(G,A){}};

// ----- between two moods: he stands up out of the water and bellows, and the weather listens -----
SEAK.roar={b(G,A){seaFish();const f=seaFi(G);A.g=Math.sin(f)>.45?(Math.cos(f)>0?.25:2.9):f;SEA.wT=G.md==2?.55:1;if(G.Z.face)G.Z.face.iv=0;A.gp=.7},
 u(G,A,dt){const E=SEA,H=G.hd;if(!A.s){const r=seaExt(A.g)+215,x=E.sx+Math.cos(A.g)*r,y=E.sy+Math.sin(A.g)*r,d=Math.hypot(x-G.x,y-G.y);seaSwimBy(G,dt,{x,y,v:Math.min(SEAC.swV*1.6,120+d*2),tr:5,h:d>120?-140:-60});if(d<70||A.t>1.8){seaSt(A,1);G.wet=2.6;sfx('seaburst',H.x,H.y,.7)}return 0}
  const u=A.t,r=seaExt(A.g)+205,w=[SEAC0[0]+Math.cos(A.g)*r,SEAC0[1]+Math.sin(A.g)*r],y=u>.5&&u<1.9;G.air=1;seaPoseTo(H,{x:w[0],y:w[1],h:u<2?118:-60,yaw:A.g+Math.PI,pit:y?-.62:-.1,rol:Math.sin(u*26)*.05*(y?1:0),jaw:y?1:.2,ear:u>.3?1:.3,brow:1,lid:0,ex:0,w:u<2?6:4},dt);seaSync(G);G.w=50;if(y){shk=Math.max(shk,.3);if(!A.fl){A.fl=1;seaFlash(1);sfx('searoar',H.x,H.y);sfx('gillbig',H.x,H.y);seaCall(G.md==2?'m2':'m3')}if(Math.random()<dt*60){const c=Math.cos(H.yaw),s=Math.sin(H.yaw),q=seaS(H.x+c*150,H.y+s*150);seaDrop(q[0],q[1],H.h+30,c*rnd(80,300)+rnd(-90,90),s*rnd(80,300)+rnd(-90,90),rnd(-20,120),4,2)}}return u>2.5},e(G){G.air=0}};
// (split screen: who was out is hauled aboard again now: there is no next wave out here to wait for)
function seaFish(){let n=0;for(const p of PL)if(p.dead){p.dead=0;p.dn=0;p.rv=0;p.rt=0;p.hp=Math.max(1,Math.ceil(p.mx*.5));p.inv=3;p.bn=0;p.eat=null;p.fl_=null;seaPut(p,-120+24*n++,-18+12*n);FT.push({x:p.x,y:p.y-40,t:'FISHED OUT!',c:'#9be860',l:1.8});sfx('seahook',p.x,p.y)}}
