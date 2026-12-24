//# world/s1-farm-3.js — What the corn does (world/s1-farm-2.js grows it): who is held at its edge, how fast one walks in it, shots that thin out, the dead that shake it, the view from inside, its shade, cutting it (Dec 23, 2026)
// ================= shaking and bending =================
// Units that move by more than the wind are in F.live until they are still again. add: how hard (0 to 1 and more); bx, by: px their tops are pushed away
function jnfStir(F,i,add,bx,by){F.A[i]=Math.min(1.7,Math.max(F.A[i],add));if(bx!=null){F.B[i]+=(bx-F.B[i])*.35;F.D[i]+=(by-F.D[i])*.35}F.live.add(i);const s=F.S[i]%10;if(s)F.Q[i-s+1]=1}
function jnfCalm(F,dt){const ka=Math.exp(-dt/JNFC.sd),k1=Math.exp(-dt/.55),k2=Math.exp(-dt/JNFC.bd),four=new Set();for(const i of F.live){const k=F.K[i]==2?k2:k1;F.A[i]*=ka;F.B[i]*=k;F.D[i]*=k;if(F.A[i]<.02&&Math.abs(F.B[i])<.4&&Math.abs(F.D[i])<.4){F.A[i]=F.B[i]=F.D[i]=0;F.live.delete(i);const s=F.S[i]%10;if(s)four.add(i-s+1)}}
 for(const a of four){let q=0;for(let k=0;k<JNFGN&&!q;k++)if(F.live.has(a+k)||F.G[a+k])q=1;F.Q[a]=q}}
// somebody of radius r walks through at (x, y: their feet) with the speed (vx, vy): the plants round them shake and lean away (those that hide them, up to ov px behind their feet, only a little), those they walk over go down in thin corn
function jnfPush(F,x,y,r,vx,vy,k,ov=0){const R=r+22,v=Math.hypot(vx,vy),a=Math.min(1,v/70)*k;if(a<.05)return;for(let q=jnfRow(F,y-R*.8);q<F.L.length&&F.L[q][0]<y+R*.8;q++){const[s,e]=jnfSpan(F,q,x-R,x+R);for(let i=s;i<e;i++){if(F.G[i])continue;const dx=F.X[i]-x,dy=F.Y[i]-y,d=Math.hypot(dx,dy*1.1),w=Math.max(0,1-d/R),thin=F.K[i]==2,B=JNFC.bend*Math.min(1,a+.4)*Math.sqrt(w)*(dy>-ov?.38:1.25);jnfStir(F,i,a*(.45+w),(dx>=0?1:-1)*B*(1-Math.abs(dy)/R*.5),thin?w*w*26*a:w*8*Math.min(1,a+.3))}}}

// ================= everybody in it, every frame =================
const jnfAcross=(F,z)=>{const k=z._jk||0,n=jnfIn(z);z._jk=n;return k&&!n?1:!k&&n?-1:0};
// leaves in the air
const jnfLeaf=(x,y,n,thin,v=1)=>{const C=JNFCOL[thin?2:1].L;for(let i=0;i<n;i++)pt.push({x:x+rnd(-12,12),y:y-rnd(4,34),vx:rnd(-70,70)*v,vy:-rnd(10,80)*v,l:.35+Math.random()*.35,c:C[1+Math.random()*4|0]})};
function jnfTick(F,dt,Z){const seen=(x,y,m)=>PL.some(p=>!p.dead&&Math.abs(p.x-x)<m&&Math.abs(p.y-y)<m*.75);let near=null,nd=1e9;
 for(const z of zs){if(!(z.hp>0)||z.ri>0)continue;const o=Z.get(z),T=ZT[z.t];if(z.alt>40||T.gh){z._jk=0;continue}const fy=z.y+dpWho(z)[0];
  if(!jnfAt(z.x,fy)){z._je=0;if(z._jk){z._jk=0;// it steps out of the corn
     if(seen(z.x,z.y,620)){jnfLeaf(z.x,z.y,LMX?3:6,0,1.2);sfx('jnfout',z.x,z.y,.55,.09)}}continue}
  z._jk=1;if(!o)continue;let dx=z.x-o[0],dy=z.y-o[1];if(Math.abs(dx)+Math.abs(dy)>34)continue;
  // slower than on open ground (not a survivor boss: his own fight says how fast he is)
  if(!T.sv){const k=1-(z.mbo||T.boss?JNFC.vb:JNFC.vz);z.x-=dx*k;z.y-=dy*k;
   // a big one that stands still in there (some fight from a distance) comes on until it is out: nobody could get at it
   if(z.mbo||T.boss){z._js=Math.max(0,Math.min(1.4,(z._js||0)+(Math.hypot(dx,dy)<30*dt?dt:-dt*.5)));if(z._js>.9){const P0=P;P=tgt(z)||P;const a=dirTo(z),s=dt*70;P=P0;if(isFinite(a)){z.x+=Math.cos(a)*s;z.y+=Math.sin(a)*s;push(z,Math.min(30,T.r||16));dx+=Math.cos(a)*s;dy+=Math.sin(a)*s}}}}
  if(!seen(z.x,z.y,900)){z._je=0;continue}
  // how near it is to stepping out toward the one it is after: 0 … 1
  {let q=null,qd=1e9;for(const p of PL)if(!p.dead){const d=Math.hypot(p.x-z.x,p.y-z.y);if(d<qd){qd=d;q=p}}let e=0;if(q&&qd<JNFC.eye*7){const ux=(q.x-z.x)/(qd||1),uy=(q.y-z.y)/(qd||1);for(let s=10;s<=JNFC.eye;s+=10)if(!jnfAt(z.x+ux*s,fy+uy*s)){e=1-Math.max(0,s-20)/(JNFC.eye-10);break}}z._je=(z._je||0)+cl(e-(z._je||0),-dt*4,dt*4)}
  const v=Math.hypot(dx,dy)/Math.max(.004,dt);if(v<5)continue;
  // the last steps before the edge shake it hardest
  const a=Math.atan2(dy,dx),out=!jnfAt(z.x+Math.cos(a)*44,fy+Math.sin(a)*44);jnfPush(F,z.x,fy,Math.min(46,T.r||12),dx/dt,dy/dt,(out?1.5:.85)*(z.mbo?1.5:1),z._ju||0);if(Math.random()<dt*(out?9:2.4))jnfLeaf(z.x,z.y,1,F.K[0]==2,.7);
  for(const p of PL){if(p.dead)continue;const d=Math.hypot(p.x-z.x,p.y-z.y)*(out?.7:1);if(d<nd){nd=d;near=z}}}
 // one hears the nearest of them
 F.rs=(F.rs||0)-dt;if(near&&nd<460&&F.rs<=0){F.rs=.16+nd/900+Math.random()*.12;sfx('jnfrustle',near.x,near.y,.75*(1-nd/620)*(near.mbo?1.6:1))}
 for(const p of PL){if(p.dead)continue;const o=Z.get(p),k=jnfIn(p);p.jcv=cl((p.jcv||0)+(k==2?dt*3.4:-dt*4.2),0,1);if(k&&o){const dx=p.x-o[0],dy=p.y-o[1];if(Math.abs(dx)+Math.abs(dy)<30)jnfPush(F,p.x,p.y+16,8,dx/dt,dy/dt,.8)}}
 // shots
 for(const b of bs){if(!(b.l>0))continue;const k=jnfAt(b.x,b.y+14);if(!k)continue;if(b.jm==null)b.jm=b.rk?JNFC.brk:(JNFC.b0+Math.random()*(JNFC.b1-JNFC.b0))*(b.lz?1.5:1);const d=Math.hypot(b.vx,b.vy)*dt;b.jc=(b.jc||0)+d/(k==2?JNFC.bt:1);
  if(Math.random()<d/60){const q=jnfRow(F,b.y+4),s=q<F.L.length?jnfSpan(F,q,b.x-16,b.x+16):[0,0];if(s[1]>s[0]&&!F.G[s[0]])jnfStir(F,s[0],.7)}
  if(b.jc>b.jm){if(b.rk||b.ab)b.l=Math.min(b.l,.001);else b.l=0;jnfLeaf(b.x,b.y,LMX?2:4,k==2)}}
 bs=bs.filter(b=>b.l>0);
 for(const p of ep){if(!(p.l>0)||p.k==5&&p.o&&p.o.mac)continue;const k=jnfAt(p.x,p.y+14);if(!k)continue;p.jc=(p.jc||0)+Math.hypot(p.vx,p.vy)*dt/(k==2?JNFC.bt:1);if(p.jc>JNFC.b1*.6){p.l=Math.min(p.l,.001);jnfLeaf(p.x,p.y,3,k==2)}}
 // what falls out of the dead in there comes out to where one can pick it up
 for(const d of DR){if(d.jt){const x=d.jt[0]-d.x,y=d.jt[1]-d.y,l=Math.hypot(x,y),m=Math.min(l,260*dt);if(l<2)d.jt=null;else{d.x+=x/l*m;d.y+=y/l*m}}else if(!d.jx){const k=jnfAt(d.x,d.y+8);if(k&1){const q=jnfOut(F,d.x,d.y+8);d.jx=1;if(q)d.jt=[q[0],q[1]-8]}}}
 jnfCalm(F,dt);jnfFalls(F,dt)}
{const u0=upd;upd=function(dt){const F=jnfCorn();if(!F)return u0(dt);const Z=F.zz||(F.zz=new Map());Z.clear();for(const z of zs)Z.set(z,[z.x,z.y]);for(const p of PL)Z.set(p,[p.x,p.y]);const r=u0(dt);if(jnfCorn()===F&&mode=='play')try{jnfTick(F,dt,Z)}catch(e){jnfSay('tick',e)}return r}}
// ----- players: slower in thin corn, held at the edge of deep corn -----
// the nearest open ground to a spot: [x, y] (feet), or null
function jnfOut(F,x,y){const c=JNFC.c,ci=x/c|0,cj=y/c|0;for(let r=1;r<90;r++){let b=null,bd=1e9;for(let j=cj-r;j<=cj+r;j++)for(let i=ci-r;i<=ci+r;i++){if(Math.max(Math.abs(i-ci),Math.abs(j-cj))!=r||i<1||j<1||i>=F.gw-1||j>=F.gh-1)continue;const v=F.C[j*F.gw+i];if(v&1&&v<4)continue;const px=i*c+c/2,py=j*c+c/2,d=Math.hypot(px-x,py-y);if(d<bd&&!wlAt(px,py-16).some(w=>px>w[0]-9&&px<w[0]+w[2]+9&&py-16>w[1]-9&&py-16<w[1]+w[3]+9)){bd=d;b=[px+Math.sign(px-x)*8,py+Math.sign(py-y)*5]}}if(b)return b}return null}
function jnfHold(F,p,dt){const c=JNFC.c,hard=v=>v===1||v===3;let x=p.x,y=p.y+16;const at=(i,j)=>i>=0&&j>=0&&i<F.gw&&j<F.gh&&hard(F.C[j*F.gw+i]);
 if(at(x/c|0,y/c|0)){const q=p.jo&&!at(p.jo[0]/c|0,p.jo[1]/c|0)?p.jo:p.jo=jnfOut(F,x,y);if(q){const l=Math.hypot(q[0]-x,q[1]-y)||1,m=Math.min(l,JNFC.out*dt);p.x+=(q[0]-x)/l*m;p.y+=(q[1]-y)/l*m}return 1}p.jo=null;
 const rx=JNFC.rx,ry=JNFC.ry,k=rx/ry;let hit=0;for(let n=0;n<2;n++){const i0=(x-rx)/c|0,i1=(x+rx)/c|0,j0=(y-ry)/c|0,j1=(y+ry)/c|0;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(!at(i,j))continue;const dx=x-cl(x,i*c,i*c+c),dy=(y-cl(y,j*c,j*c+c))*k,d=Math.hypot(dx,dy);if(d<rx&&d>.01){x+=dx/d*(rx-d);y+=dy/d*(rx-d)/k;hit=1}}}
 if(hit){p.x=x;p.y=y-16}return hit}
if(typeof updP=='function'){const u0=updP;updP=function(dt){const F=jnfCorn(),p=P;if(!F||!p||p.dead)return u0(dt);const x=p.x,y=p.y,k=jnfIn(p),r=u0(dt);if(r||p.dead||jnfCorn()!==F)return r;try{if(k==2){p.x=x+(p.x-x)*JNFC.vp;p.y=y+(p.y-y)*JNFC.vp}const h=jnfHold(F,p,dt);if(h&&p.mv){const q=jnfRow(F,p.y+8);for(let n=q;n<F.L.length&&F.L[n][0]<p.y+36;n++){const s=jnfSpan(F,n,p.x-22,p.x+22);for(let i=s[0];i<s[1];i++)if(!F.G[i])jnfStir(F,i,.35)}p.jh=(p.jh||0)+dt;if(p.jh>.7&&!F.tl){F.tl=1;FT.push({x:p.x,y:p.y-46,t:'TOO THICK TO GET THROUGH. NOT FOR THEM.',c:'#c8e08a',l:3.2})}}else p.jh=0}catch(e){jnfSay('hold',e)}return r}}
// ----- nobody sees or aims through it -----
{const f0=los;los=function(a,b){return f0(a,b)&&!(jnfCorn()&&jnfBetween(a.x,a.y+14,b.x,b.y+14)>JNFC.los)?1:0}}
if(typeof mbLosB=='function'){const f0=mbLosB;mbLosB=function(a,b,...r){const v=f0(a,b,...r);return v&&jnfCorn()&&jnfBetween(a.x,a.y+14,b.x,b.y+14)>JNFC.los?0:v}}
// the dead lose somebody who hides in thin corn a little: far off, they walk beside the way
{const f0=dirTo;dirTo=function(z){const a=f0(z);if(!jnfCorn()||!P||jnfIn(P)!=2)return a;const d=Math.hypot(P.x-z.x,P.y-z.y);if(d<JNFC.lose)return a;const s=z.jw||(z.jw=Math.random()*50+1);return a+JNFC.err*Math.sin(jnfT()*.55+s)*Math.min(1,(d-JNFC.lose)/160)}}
{const f0=surf;surf=function(){return jnfCorn()&&P&&jnfIn(P)?'jnfstep':f0()}}

// ================= cutting =================
// everything within the box (hx, hy, turned a, half as long la as it is deep lb) falls: cells, plants, the ground under them becomes stubble. Returns how many units fell
let JNFST=null;
function jnfStubTile(){if(JNFST)return JNFST;const c=document.createElement('canvas');c.width=c.height=448;const g=c.getContext('2d');jnfStub(g,0,0,448,448);return JNFST=c}
function jnfCut(hx,hy,a,la,lb,dir){const F=jnfCorn();if(!F)return 0;const c=JNFC.c,ca=Math.cos(a),sa=Math.sin(a),R=Math.hypot(la,lb),i0=Math.max(0,(hx-R)/c|0),i1=Math.min(F.gw-1,(hx+R)/c|0),j0=Math.max(0,(hy-R)/c|0),j1=Math.min(F.gh-1,(hy+R)/c|0),in_=(x,y,m)=>{const dx=x-hx,dy=y-hy;return Math.abs(dx*ca+dy*sa)<la+m&&Math.abs(-dx*sa+dy*ca)<lb+m};let n=0;const cut=[],hard=(i,j)=>{const v=i>=0&&j>=0&&i<F.gw&&j<F.gh?F.C[j*F.gw+i]:0;return v>0&&v<4};
 // the edge of what falls is ragged, as the fields' own edges are: tufts of two cells stay or go up to 13 px to either side of the line
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const v=F.C[j*F.gw+i],x=i*c+c/2,y=j*c+c/2;if(v!=1&&v!=2||!in_(x,y,12)||!in_(x,y,-13)&&!in_(x,y,(jnfN(i>>1,j>>1,88)*.7+jnfN(i,j,89)*.3)*27-14))continue;F.C[j*F.gw+i]=9;F.cut++;cut.push(i,j);F.sd=1;F.sx=[Math.min(F.sx?F.sx[0]:1e9,i),Math.min(F.sx?F.sx[1]:1e9,j),Math.max(F.sx?F.sx[2]:0,i),Math.max(F.sx?F.sx[3]:0,j)]}
 if(cut.length&&typeof document!='undefined'){const B=typeof BGL!='undefined'&&BGL?BGL:BG,g=B.getContext('2d');if(g&&g.drawImage){g.save();if(B.k)g.scale(B.k,B.k);g.beginPath();for(let q=0;q<cut.length;q+=2){const i=cut[q],j=cut[q+1],x=i*c,y=j*c;g.rect(x-.5,y-.5,c+1,c+1);if(hard(i-1,j)||hard(i+1,j)||hard(i,j-1)||hard(i,j+1)){const u=x+jnfN(i,j,90)*c,v=y+jnfN(i,j,91)*c,r=5+jnfN(i,j,92)*6;g.moveTo(u+r,v);g.arc(u,v,r,0,6.2832)}}g.fillStyle=g.createPattern(jnfStubTile(),'repeat')||'#8a6238';g.fill();g.restore()}}
 for(let q=jnfRow(F,hy-R-8);q<F.L.length&&F.L[q][0]<hy+R+8;q++){const[s,e]=jnfSpan(F,q,hx-R-8,hx+R+8);for(let i=s;i<e;i++){if(F.G[i]||F.K[i]==3||(F.Z[i]?!in_(F.X[i],F.Y[i],10):jnfAtF(F,F.X[i],F.Y[i])))continue;F.G[i]=1;n++;const f=F.S[i]%10;if(f)F.Q[i-f+1]=1;F.live.delete(i);if(F.fall.length<(LMX?40:120))F.fall.push({i,t:0,d:dir??a,k:.8+Math.random()*.5})}}
 // what stands behind them now shows down to the ground
 if(n)for(let q=jnfRow(F,hy-R-64);q<F.L.length&&F.L[q][0]<hy+R+20;q++){const[s,e]=jnfSpan(F,q,hx-R-40,hx+R+40);for(let i=s;i<e;i++)if(!F.G[i])F.E[i]=jnfBare(F,i)}
 return n}
// the ones that just fell, going down
function jnfFalls(F,dt){if(!F.fall.length)return;for(const f of F.fall)f.t+=dt*f.k;F.fall=F.fall.filter(f=>f.t<.42)}
{const i0=encItems;encItems=function(V,g,c,Z,pr,...v){const L=i0(V,g,c,Z,pr,...v),F=jnfCorn();if(F&&F.fall.length&&!V.z)for(const f of F.fall){const i=f.i,x=F.X[i],y=F.Y[i];if(x<cam.x-60||x>cam.x+W+60||y<cam.y-30||y>cam.y+H+140)continue;L.push({ck:{},k:'jnff',live:1,nph:1,fp:[[x-14,y-2,x+14,y+2]],fy:y+2,mx:x,my:y,d:q=>{const M=q.getTransform(),u=f.t/.42,b=F.B[i],d=F.D[i],a=q.globalAlpha,sm=q.imageSmoothingEnabled;F.B[i]=Math.cos(f.d)*u*u*95;F.D[i]=u*u*82;q.globalAlpha=a*(1-u*u*.8);q.imageSmoothingEnabled=true;try{if((c.y-y)*JNFS0>JNFLO)jnfUnit(q,F,i,c,M,jnfT(),1,0,0)}finally{F.B[i]=b;F.D[i]=d;q.globalAlpha=a;q.imageSmoothingEnabled=sm;q.setTransform(M)}}})}return L}}

// ================= its shade on the ground, the map in the corner =================
// F.sh: the shade the fields throw to the east (a low sun in the west), half the map's size, laid on the ground every frame; worked out again where corn was cut. Under a field and close beside it, it is whole; its
// outline is the shade of the plants that stand there (jnfPlantShade: a stalk with its leaves, lying on the ground), so it ends as raggedly as the field does
const JNFSHL=.52,JNFSHK=2;
function jnfPlantShade(g,x,y,ex,ey,r,s){const L=Math.hypot(ex,ey)||1,ux=ex/L,uy=ey/L,nx=-uy,ny=ux,at=(t,w)=>[x+ux*L*t+nx*w,y+uy*L*t+ny*w],P=(a)=>{a.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()},b=(r-.5)*5*s;
 P([at(-.1,-5.5*s),at(.42,b-3.4*s),at(.8,b-1.5*s),at(1,b),at(.8,b+1.5*s),at(.42,b+3.4*s),at(-.1,5.5*s)]);
 // two leaves to either side, out and over
 for(let i=0;i<4;i++){const q=jnfN(x*3+i,y*3,93+i),d=i%2?1:-1,t=.3+(i>>1)*.27+q*.16,w=(5.5+q*4.5)*s*d;P([at(t-.09,b*.8),at(t+.07,b*.8+w*.82),at(t+.2+q*.07,b*.8+w),at(t+.08,b*.8+w*.35),at(t+.05,b*.8)])}}
function jnfShade(F,box){const k=JNFSHK,w=Math.ceil(WW/k),h=Math.ceil(WH/k),c=JNFC.c,s=c/k,gw=F.gw;if(!F.sh){F.sh=document.createElement('canvas');F.sh.width=w;F.sh.height=h;box=null}const g=F.sh.getContext('2d'),ox=PVSK[0]*JNFC.H[1]*JNFSHL/k,oy=PVSK[1]*JNFC.H[1]*JNFSHL/k,m=Math.ceil(ox*1.3/s)+1,[i0,j0,i1,j1]=box?[Math.max(0,box[0]-2),Math.max(0,box[1]-3),Math.min(gw-1,box[2]+m),Math.min(F.gh-1,box[3]+3)]:[0,0,gw-1,F.gh-1];
 g.save();g.beginPath();g.rect(i0*s,j0*s,(i1-i0+1)*s,(j1-j0+1)*s);g.clip();g.clearRect(i0*s,j0*s,(i1-i0+1)*s,(j1-j0+1)*s);g.fillStyle='#0c0a14';const is=i=>i>0&&i<4;
 for(let j=Math.max(0,j0-3);j<=Math.min(F.gh-1,j1+3);j++){let i=Math.max(0,i0-m);while(i<=i1){if(!is(F.C[j*gw+i])){i++;continue}let e=i;while(e<gw&&e<=i1+1&&is(F.C[j*gw+e]))e++;g.fillRect(i*s,j*s,(e-i)*s+1,s+.6);
   // (where a run of corn really ends, not where the box does)
   if(e<gw&&!is(F.C[j*gw+e])){const r=jnfN(e,j,86),q=.52+r*.62;g.beginPath();jnfPlantShade(g,e*s-1,j*s+s*jnfN(j,e,85),ox*q,oy*q,jnfN(e,j,87),2/k);g.fill()}i=e}}
 g.restore();F.sd=0;F.sx=null}
{const l0=lowDraw;lowDraw=function(){const F=jnfCorn();if(F&&X&&X.drawImage&&HS.PV&&!HS.PV.z)try{const t=jnfT();if(!F.sh||F.sd&&t-(F.st||0)>.12){F.st=t;jnfShade(F,F.sh?F.sx:null)}const k=JNFSHK,x0=Math.max(0,Math.floor(cam.x/k)),y0=Math.max(0,Math.floor(cam.y/k)),x1=Math.min(F.sh.width,Math.ceil((cam.x+W)/k)+1),y1=Math.min(F.sh.height,Math.ceil((cam.y+(typeof pvViewH=='function'?pvViewH():H))/k)+1),sm=X.imageSmoothingEnabled;if(x1>x0&&y1>y0){X.imageSmoothingEnabled=false;X.globalAlpha=.36;X.drawImage(F.sh,x0,y0,x1-x0,y1-y0,x0*k,y0*k,(x1-x0)*k,(y1-y0)*k);X.globalAlpha=1;X.imageSmoothingEnabled=sm}}catch(e){jnfSay('shade',e)}return l0.apply(this,arguments)}}
{const m0=pvMini;pvMini=function(q,w,h){const F=jnfCorn();if(F)try{const c=JNFC.c,sx=c*w/WW,sy=c*h/WH;for(let j=0;j<F.gh;j+=2){let i=0;while(i<F.gw){const v=F.C[j*F.gw+i];if(!v){i++;continue}let e=i;while(e<F.gw&&F.C[j*F.gw+e]===v)e++;q.fillStyle=v==2?'#b3a24a':v>3?'#a8854a':'#3f7a2c';q.fillRect(i*sx,j*sy,(e-i)*sx+.3,sy*2+.3);i=e}}}catch(e){jnfSay('mini',e)}return m0.apply(this,arguments)}}
{const b0=bnMini;bnMini=function(...a){const F=jnfCorn();if(F&&F.cut!==(F.mc||0)&&jnfT()-(F.mt||0)>1){F.mc=F.cut;F.mt=jnfT();BNMC=null}return b0.apply(this,a)}}

// ================= the view from inside =================
// Whoever is in thin corn sees a few steps: beyond JNFC.v0 px big leaves close in, from JNFC.v1 on they are all there is. The leaves are one tile, nearer than the ground (it slides past faster), a hole cut in it round the player
let JNFVT=null,JNFVC=null;
function jnfVeilTile(){if(JNFVT)return JNFVT;const n=640,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.fillStyle='#14150a';g.fillRect(0,0,n,n);const C=['#1f220e','#292c12','#363a17','#474a1d','#5a5a24','#716a2e'],every=(x,y,m,f)=>{for(const ox of[-n,0,n])for(const oy of[-n,0,n])if(x+ox>-m&&x+ox<n+m&&y+oy>-m&&y+oy<n+m)f(x+ox,y+oy)};g.lineJoin='round';
 // stalks, then leaves from behind to the front: long, folded along the middle, hanging over at their tips
 for(let i=0;i<34;i++){const x=(i+jnfN(i,1,87)*.8)/34*n,k=jnfN(i,2,87),w=5+k*5,d=(jnfN(i,3,87)-.5)*60,col=C[1+(k*2|0)];for(const ox of[-n,0,n]){g.strokeStyle='rgba(8,8,3,.8)';g.lineWidth=w+3;g.beginPath();g.moveTo(x+ox,-4);g.lineTo(x+ox+d,n/2);g.lineTo(x+ox,n+4);g.stroke();g.strokeStyle=col;g.lineWidth=w;g.stroke();g.strokeStyle='rgba(255,238,170,.07)';g.lineWidth=w*.3;g.stroke()}}
 for(let i=0;i<250;i++){const k=i/250,x=jnfN(i,1,81)*n,y=jnfN(i,2,82)*n,sd=jnfN(i,3,83)<.5?-1:1,a=-Math.PI/2+sd*(.45+jnfN(i,7,83)*.75),L=100+jnfN(i,4,84)*130,w=9+jnfN(i,5,85)*9,dr=.35+jnfN(i,6,86)*.75,col=C[Math.min(5,k*4.4+jnfN(i,7,87)*1.6|0)];
  every(x,y,L+30,(X0,Y0)=>{const A=[],B=[],M=[];for(let s=0;s<=10;s++){const t=s/10,px=X0+Math.cos(a)*L*t,py=Y0+Math.sin(a)*L*t+dr*L*t*t,dx=Math.cos(a),dy=Math.sin(a)+2*dr*t,q=Math.hypot(dx,dy)||1,h=w*Math.min(1,.3+t*3.4)*Math.pow(1-t,.62)*.5+.4;A.push([px-dy/q*h,py+dx/q*h]);B.push([px+dy/q*h,py-dx/q*h]);M.push([px,py])}
   const path=P=>{g.beginPath();P.forEach((p,j)=>j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()},rb=()=>{g.beginPath();M.forEach((p,j)=>j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]))};path(A.concat(B.slice().reverse()));g.strokeStyle='rgba(8,8,3,.75)';g.lineWidth=3;g.stroke();g.fillStyle=col;g.fill();path((sd>0?A:B).concat(M.slice().reverse()));g.fillStyle='rgba(255,240,170,.1)';g.fill();rb();g.strokeStyle='rgba(255,244,190,.16)';g.lineWidth=1.6;g.stroke()})}
 return JNFVT=c}
function jnfVeil(){const F=jnfCorn(),p=P;if(!F||!p||p.dead||!(p.jcv>.01)||mode!='play'||!X.drawImage)return;const k=2,w=Math.ceil(W/k),h=Math.ceil(H/k);if(!JNFVC)JNFVC=document.createElement('canvas');const c=JNFVC;if(c.width!==w||c.height!==h){c.width=w;c.height=h}const g=c.getContext('2d'),T=jnfVeilTile(),n=T.width/k,e=1-Math.pow(1-p.jcv,2);
 // (the tile's own size on the screen, moved 1.4 × as fast as the ground, swaying a little)
 const t=jnfT(),ox=-(((cam.x*1.4+Math.sin(t*.9)*5)/k)%n+n)%n,oy=-(((cam.y*1.4+Math.sin(t*.7+1)*3)/k)%n+n)%n;g.globalCompositeOperation='copy';g.fillStyle='#191a0c';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';for(let y=oy;y<h;y+=n)for(let x=ox;x<w;x+=n)g.drawImage(T,x,y,n,n);
 g.globalCompositeOperation='destination-out';const px=(p.x-cam.x)/k,py=(p.y-cam.y)/k,r1=JNFC.v1/k*(1+(1-e)*1.6),r0=JNFC.v0/k*(1+(1-e)*1.6),G=g.createRadialGradient(px,py,0,px,py,r1);if(G){const s=r0/r1;G.addColorStop(0,'rgba(0,0,0,1)');G.addColorStop(s,'rgba(0,0,0,.97)');G.addColorStop(s+(1-s)*.35,'rgba(0,0,0,.72)');G.addColorStop(s+(1-s)*.7,'rgba(0,0,0,.28)');G.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=G;g.fillRect(0,0,w,h)}g.globalCompositeOperation='source-over';
 const sm=X.imageSmoothingEnabled;X.save();X.imageSmoothingEnabled=true;X.globalAlpha=JNFC.vd*e;X.drawImage(c,Math.round(cam.x),Math.round(cam.y),w*k,h*k);X.restore();X.imageSmoothingEnabled=sm}
{const d0=pvDraw;pvDraw=function(){d0();if(jnfCorn()&&P&&HS.PV&&!HS.PV.z&&mode!='menu'&&mode!='lobby')try{jnfVeil()}catch(e){jnfSay('veil',e)}}}

// ================= sounds =================
Object.assign(SF,{
 jnfrustle:(t,d)=>{for(let i=0;i<4;i++){const u=t+i*.045+Math.random()*.05;noise(u,.07+Math.random()*.07,.1+Math.random()*.09,d,'bandpass',rnd(2300,5200),rnd(1500,2600),.9,.012)}noise(t,.2,.05,d,'highpass',5200);return .36},
 jnfout:(t,d)=>{noise(t,.2,.3,d,'bandpass',4200,1300,.7,.02);for(let i=0;i<4;i++)noise(t+.03+i*.05,.05,.13,d,'bandpass',rnd(2600,5600),0,1.6);noise(t+.02,.12,.12,d,'lowpass',620,240);return .36},
 jnfstep:(t,d)=>{noise(t,.09,.16,d,'bandpass',rnd(2200,3800),1300,.8,.01);noise(t+.05,.06,.09,d,'highpass',4200);noise(t,.05,.12,d,'lowpass',700,300);return .16}});
