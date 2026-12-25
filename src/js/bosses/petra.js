//# bosses/petra.js — the temple guardian's fight (map 24, Temple of Nobody, wave 20; survivor 31): three layers of stone armor, what she does when, how she moves, what can be hit, pillars that break, a life lost (Dec 25, 2026). Her moves one by one: bosses/petra-moves.js; how she comes, talks and ends: bosses/petra-scene.js; her figure: bosses/petra-draw.js; the numbers: PTRE (bosses/petra-numbers.js)
// ---------- The owner, Dec 24, 2026: "I also want you to do the other map ideas you spelled out they all sound great so the jungle ruins (night) … For the bosses you mentioned for each map build those two." What he said yes to:
// "a temple guardian in stone armor; bullets bounce off until you make him smash into a pillar." ----------
// A stage (game/stages.js): STG = {id 'petra', ph: 'wait' it is quiet until everybody is in the court | 'come' | 'fight' | 'again' after a lost life | 'end' | 'out' she is out of it, bar 1-3, z: she, …}
// She (in zs, type 15, ci 31, ptr 1): z.gx, z.gy the ground between her feet, z.fa the way she faces; z.A = {k: her move, s: its step, t: seconds in it, n: how many of it are done …}, null between two; z.stn: seconds she still sits there;
// z.op 0 closed stone, 1 a joint shows light, 2 stunned: shots count; z.off: the parts that are gone; z.ps her pose (petra-draw.js), z.po the one she is on the way to, z.pr how fast
// The court (world/s5-ruins-2.js RUICOURT, RUIPIL): E.P its pillars {x, y, st: 0 whole, 1 a stump, 2 gone, t: the piece}. Each breaks once in a run. E.D drums that lie about, E.K the jumping slabs, E.R what rolls, E.G small guards, E.F plates in the air, E.H roots
const PTRMAP=24,ptrE=()=>typeof STG!='undefined'&&STG&&STG.id=='petra'?STG:null,ptrT=()=>performance.now()/1000,ptrFeet=p=>[p.x,p.y+16],ptrEs=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)},ptrAlive=()=>PL.filter(alive),ptrPick=L=>L[Math.random()*L.length|0],ptrAng=a=>Math.atan2(Math.sin(a),Math.cos(a)),ptrTurn=(a,b,k)=>a+cl(ptrAng(b-a),-k,k);
const ptrSaid=new Set(),ptrErr=(k,e)=>{if(!ptrSaid.has(k)){ptrSaid.add(k);try{console.warn('petra: '+k,e&&(e.stack||e.message)||e)}catch(x){}}};
const ptrC=()=>typeof RUICOURT!='undefined'?RUICOURT:{x:2048,y:1790,rx:550,ry:450,cw:80,m:140},PTRKG=.8,PTRSC=.88;   // PTRSC: how big she is (.88: 180 px from her feet to the top of her helmet; a survivor is 44); PTRKG: a circle on the ground is drawn (and counted) this much flatter from north to south
if(typeof WRKMAP!='undefined'&&!WRKMAP['builtin-ruins'])WRKMAP['builtin-ruins']={hard:new Set(['ruipillar','ruigiant','ruiman','ruipics','ptrstand','ptrguard','ptrstatue','craftbench']),hardW:new Set()};
// ================= warnings, damage =================
const ptrFoot=p=>115*(p&&p.sp||1.15),ptrSlow=p=>cl(PTRE.fT/ptrFoot(p),1,1.65),ptrWarn=(k,Q)=>PTRE[k]*Math.pow(PTRE.wk,(ptrE()?ptrE().bar:1)-1)*(Q?ptrSlow(Q):1);
const ptrHurt=(p,dm,a)=>{const E=ptrE();if(!(p.inv>0)&&E)E.hits=(E.hits||0)+1;hitP(p,Math.round(dm*Math.pow(Math.max(1,(p.mx||5)/5),PTRE.mxK)*2)/2,a)};
// everybody whose feet are within r of x, y: dm, pushed away; o: {not: a Set of who had it, a: which way, push, dead: 0 leaves the dead alone}
function ptrHit(x,y,r,dm,o={}){let n=0;for(const p of PL){if(!alive(p)||o.not&&o.not.has(p))continue;const f=ptrFeet(p),d=Math.hypot(f[0]-x,(f[1]-y)/PTRKG);if(d>=r)continue;if(o.not)o.not.add(p);const a=o.a==null?Math.atan2(f[1]-y,f[0]-x):o.a;if(dm>0&&!(p.inv>0)){ptrHurt(p,dm,a);n++}geoPush(p,a,o.push==null?40:o.push)}if(o.dead!==0)ptrCrush(x,y,r,o.a);return n}
// the dead (and her own small guards) in a circle: gone
function ptrCrush(x,y,r,a){let n=0;for(const q of zs.slice())if(!q.ptr&&q.hp>0&&!(q.ri>0)&&Math.hypot(q.x-x,(q.y+14-y)/PTRKG)<r){if(q.ptg){ptrGuardGone(q);n++;continue}if(ZT[q.t].boss)continue;const P0=P;P=PL[0];q.npay=1;hurt(q,60,Math.cos(a==null?Math.atan2(q.y-y,q.x-x):a)*760,Math.sin(a==null?Math.atan2(q.y-y,q.x-x):a)*760);P=P0;n++}return n}
// ================= the court =================
// inside the platform by at least m px (its corners are cut)
const ptrInside=(x,y,m=0)=>{const C=ptrC(),a=Math.abs(x-C.x),b=Math.abs(y-C.y);return a<C.rx-m&&b<C.ry-m&&a+b<C.rx+C.ry-58-m*1.2};
function ptrKeepIn(x,y,m=0){const C=ptrC();let a=cl(x-C.x,-(C.rx-m),C.rx-m),b=cl(y-C.y,-(C.ry-m),C.ry-m);const o=Math.abs(a)+Math.abs(b)-(C.rx+C.ry-58-m*1.2);if(o>0){a-=Math.sign(a)*o/2;b-=Math.sign(b)*o/2}return[C.x+a,C.y+b]}
// what stands in her way: circles [x, y, r, what, i]
function ptrObst(E){const L=[];E.P.forEach((p,i)=>{if(p.st<2)L.push([p.x,p.y,p.st?35:38,p.st?'stump':'pillar',i])});E.D.forEach((d,i)=>{if(d.st==1)L.push([d.x,d.y,32,'drum',i])});if(E.B)L.push([E.B.x,E.B.y,30,'drum',-1]);for(const s of E.S||[])L.push([s[0],s[1],38,'stand',0]);for(const g of E.S8)if(g.st==0)L.push([g.x,g.y,16,'guard',0]);return L}
const ptrFree=(E,x,y,m=42)=>ptrInside(x,y,m)&&!ptrObst(E).some(o=>Math.hypot(o[0]-x,o[1]-y)<o[2]+m);
const ptrSee=(E,x0,y0,x1,y1,m)=>{const l=Math.hypot(x1-x0,y1-y0)||1,O=ptrObst(E);for(const o of O){const u=cl(((o[0]-x0)*(x1-x0)+(o[1]-y0)*(y1-y0))/l,0,l),d=Math.hypot(o[0]-x0-(x1-x0)*u/l,o[1]-y0-(y1-y0)*u/l);if(d<o[2]+m)return 0}return 1};
// her way to x, y round whatever stands there: the next point to walk to. A grid over the court, worked out again a few times a second
const PTRGR=22;
function ptrWay(z,x,y){const E=ptrE();if(!E)return[x,y];if(ptrSee(E,z.gx,z.gy,x,y,40))return[x,y];const C=ptrC(),nx=Math.ceil(C.rx*2/PTRGR),ny=Math.ceil(C.ry*2/PTRGR),n=nx*ny,X0=C.x-C.rx+PTRGR/2,Y0=C.y-C.ry+PTRGR/2,W_=z.wy;
 const i0=cl(Math.round((x-X0)/PTRGR),0,nx-1),j0=cl(Math.round((y-Y0)/PTRGR),0,ny-1);let F=W_&&W_.F;
 if(!W_||W_.i!==i0||W_.j!==j0||ptrT()-W_.t>.35){const O=ptrObst(E),bl_=new Uint8Array(n);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const u=X0+i*PTRGR,v=Y0+j*PTRGR;if(!ptrInside(u,v,34)||O.some(o=>Math.hypot(o[0]-u,o[1]-v)<o[2]+39))bl_[j*nx+i]=1}F=new Float32Array(n).fill(1e9);const q=[j0*nx+i0];F[q[0]]=0;for(let h=0;h<q.length;h++){const c=q[h],i=c%nx,j=c/nx|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const u=i+a,v=j+b;if(u<0||v<0||u>=nx||v>=ny)continue;const k=v*nx+u,l=F[c]+(a&&b?1.41:1)+(bl_[k]?40:0);if(l<F[k]-.01){const f=F[k]>1e8;F[k]=l;if(f||q.length<n*6)q.push(k)}}}z.wy={i:i0,j:j0,t:ptrT(),F}}
 // down the slope of it, some steps ahead as long as the way there is straight
 let i=cl(Math.round((z.gx-X0)/PTRGR),0,nx-1),j=cl(Math.round((z.gy-Y0)/PTRGR),0,ny-1),b=[x,y];for(let s=0;s<7;s++){let k=j*nx+i,m=F[k],I=i,J=j;for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const u=i+a,v=j+c;if(u<0||v<0||u>=nx||v>=ny)continue;if(F[v*nx+u]<m){m=F[v*nx+u];I=u;J=v}}if(I==i&&J==j)break;i=I;j=J;const p=[X0+i*PTRGR,Y0+j*PTRGR];if(s>0&&!ptrSee(E,z.gx,z.gy,p[0],p[1],38))break;b=p}return b}
// ================= she herself =================
const PTRHD_=52,ptrAt_=z=>{const h=z.stn>0?30:PTRHD_;z.x=z.gx;z.y=z.gy-h-(z.h||0)*PTRKZ;z.wf=[h,190,124];return z};   // z.x, z.y: the middle of what one can hit
function ptrMake(x,y,fa=Math.PI/2){const k=(S.df?PTRE.hH:1)*BMP(),z={x,y,gx:x,gy:y,h:0,t:15,ci:31,ptr:1,hp:1,k:0,kx:0,ky:0,spm:1,ph:2,h2:1,bn:'THE GUARDIAN',fa,cd:1,ab:1,tr:[],hr:PTRE.hr,q:0,gp:1.2,stn:0,op:0,wh:0,scn:1,k0:k,ps:ptrMixP(PTRPS.stand,PTRPS.stand,0),po:'stand',pr:5,off:new Set(),od:0,crk:0,core:0,slit:0,orn:0,key:0};ptrBar(z,1);ptrAt_(z);zs.push(z);return z}
// a layer's health; less of it when a life was lost in it. What the layers before it were made of is gone
function ptrBar(z,b,lost=0){z.mh=z.h2=PTRE.hp*PTRB_('h',b)*z.k0;z.hp=z.mh*Math.max(.5,1-PTRE.lK*lost);z.bar=b;z.pl=0;const T=PTRPT;z.off=new Set();if(b>1)for(const p of PTRPLO[1].flat())z.off.add(p);if(b>2){for(const p of PTRPLO[2].flat())z.off.add(p);for(const p of[T.block,T.cord,T.tag])z.off.add(p)}}
// what falls off when, layer by layer: a group for every pillar she runs into; what is left goes with the layer
const PTRPLO=[null,[[52],[50,59],[53,55],[54,61,62],[51,60,56,57,58]],[[32,34],[30],[33,35],[39],[36,37,38]],[]];
// ----- walking: towards x, y at v px a second, round what stands there; she turns slowly. → how far it still is -----
function ptrGo(z,x,y,v,dt,o={}){const E=ptrE(),d0=Math.hypot(x-z.gx,y-z.gy);if(d0<1.5){z.sp=0;return d0}const q=ptrWay(z,x,y),a=Math.atan2(q[1]-z.gy,q[0]-z.gx);if(!o.look)z.fa=ptrTurn(z.fa,a,dt*(o.turn||2.6));const c=o.look?1:cl(.25+.75*Math.cos(ptrAng(a-z.fa)),.12,1),l=Math.min(d0,v*c*dt);z.gx+=Math.cos(a)*l;z.gy+=Math.sin(a)*l;z.sp=l/Math.max(dt,.001);ptrStride(z,l);if(E)ptrOut(z,E);return Math.hypot(x-z.gx,y-z.gy)}
// never in anything, never off the platform
function ptrOut(z,E){for(let n=0;n<2;n++){for(const o of ptrObst(E)){const dx=z.gx-o[0],dy=z.gy-o[1],d=Math.hypot(dx,dy)||.01,m=o[2]+(o[3]=='drum'?26:34);if(d<m){z.gx+=dx/d*(m-d);z.gy+=dy/d*(m-d)}}[z.gx,z.gy]=ptrKeepIn(z.gx,z.gy,36)}}
// how far she has come: her feet go by that; every footfall is heard
function ptrStride(z,l){const u=z.od;z.od+=l/(z.run?150:88);const a=Math.floor(u*2),b=Math.floor(z.od*2);if(a!=b)ptrStep(z,b%2)}
function ptrStep(z,s){const r=z.run?1:.7;sfx('ptrstep',z.gx,z.gy,r,.05);sfx('ptrkeys',z.gx,z.gy,z.run?.5:.36,.12);shk=Math.max(shk,z.run?.16:.07);const a=z.fa+Math.PI/2*(s?1:-1),x=z.gx+Math.cos(a)*24,y=z.gy+Math.sin(a)*18;for(let i=0;i<(z.run?7:4);i++)pt.push({x:x+rnd(-14,14),y:y+rnd(-5,7),vx:rnd(-50,50),vy:-rnd(8,46),l:.4,c:i%2?'#8b9183':'#5b6357'});if(HS.WRK)wrkDust(x,y,1,z.run?26:16,'#a9b0a0',6,26)}
// nobody walks through her, and nobody stands in her
function ptrBody(z){const r=z.stn>0?46:36;for(const p of PL)if(alive(p)){const f=ptrFeet(p),dx=f[0]-z.gx,dy=(f[1]-z.gy)/PTRKG,d=Math.hypot(dx,dy);if(d<r){const a=d<.5?Math.random()*6.28:Math.atan2(dy,dx),m=Math.min(r-d,7);p.x=cl(p.x+Math.cos(a)*m,10,WW-10);p.y=cl(p.y+Math.sin(a)*m*PTRKG,10,WH-10);push(p,9)}}for(const q of zs)if(!q.ptr&&!q.ptg&&q.hp>0&&!(q.ri>0)&&!(q.alt>4)){const dx=q.x-z.gx,dy=(q.y+14-z.gy)/PTRKG,d=Math.hypot(dx,dy);if(d<r&&d>.5){q.x+=dx/d*(r-d)*.5;q.y+=dy/d*(r-d)*.5}}}
// ================= every frame =================
function ptrUpd(z,Q,dt){const E=ptrE();z.wh=Math.max(0,(z.wh||0)-dt);z.kx=z.ky=0;z.hr=PTRE.hr;z.sp=0;if(z.sl&&(z.sl.l-=dt)<=0)z.sl=null;z.iv=Math.max(0,(z.iv||0)-dt);if(!E){ptrAt_(z);return}
 const b=E.bar;
 if(E.ph=='fight'){
  if(z.stn>0)ptrSit(z,E,dt);
  else if(z.A){const A=z.A;A.t+=dt;const F=PTRA[A.k];try{F?F(z,A,dt,Q,b,E):ptrGap(z)}catch(e){ptrErr('move '+A.k,e);ptrGap(z)}}
  else ptrBetween(z,Q,dt,b,E);
  ptrBody(z)}
 // her pose goes where it is told to; light in the cracks and joints
 {const T=typeof z.po=='string'?PTRPS[z.po]||PTRPS.stand:z.po,k=1-Math.exp(-(z.pr||5)*dt);z.ps=ptrMixP(z.ps,T,k);const e=(a,to,r)=>a+(to-a)*Math.min(1,dt*r),sit=z.stn>0;z.core=e(z.core,sit?1:z.op>0?.85:b>2?.42:0,sit?9:6);z.crk=e(z.crk,ptrCrk(z)+(sit?.34:0),7);z.orn=e(z.orn,b>1&&E.ph!='end'?(z.A&&z.A.k=='gaze'?1:.5+.12*Math.sin(ptrT()*2.1)):0,2.4);if(z.slT!=null)z.slit=e(z.slit,z.slT,6);z.gk=e(z.gk||0,Math.min(1,(z.sp||0)/36),9);const w=(z.sp||0)*.004;z.key+=dt*(4+w*20);z.kyA=Math.sin(z.key)*(.06+w)}
 ptrAt_(z)}
// the cracks one sees all the time: the more of the layer is gone, the more of them
const ptrCrk=z=>z.bar>0?(ptrWorn(ptrE())?.24:.05)+.42*Math.pow(1-cl(z.hp/z.mh,0,1),1.2):0;
// between two moves: after somebody, not too near. Too many of the dead round her: they go first
function ptrBetween(z,Q,dt,b,E){const C=PTRE,f=ptrFeet(Q),d=Math.hypot(f[0]-z.gx,f[1]-z.gy);z.po='stand';z.pr=5;z.op=0;if(d>C.nr)ptrGo(z,f[0],f[1],PTRB_('v',b)*DSP(),dt);else z.fa=ptrTurn(z.fa,Math.atan2(f[1]-z.gy,f[0]-z.gx),dt*2.2);z.gp-=dt;if(z.gp>0||!alive(Q))return;const k=E.nx&&PTRA[E.nx]?E.nx:ptrNext(z,ptrTarget(z,E,Q),b,E);E.nx=null;ptrDo(z,k)}
// whom she goes for: with several players each in his turn, the nearest more often
function ptrTarget(z,E,Q){const L=ptrAlive();if(L.length<2)return Q;E.tq=(E.tq||0)+1;const N=L.slice().sort((a,b)=>Math.hypot(a.x-z.gx,a.y-z.gy)-Math.hypot(b.x-z.gx,b.y-z.gy));z.tg=E.tq%2?N[0]:L[(E.tq>>1)%L.length];z.tw=600;return z.tg}
// what comes after what in the three layers; a move that cannot work now is passed over
const PTRR=[null,['run','swing','run','slam','roll','run','swing','roll','slam'],['run','slam','wake','run','swing','roll','gaze','run','slam','swing','run','roll'],['broom','run','roots','slam','run','gaze','roll','run','broom','dark','run','wake','slam']];
function ptrNext(z,Q,b,E){if(PTRE.zQ>0&&zs.filter(q=>!q.ptr&&!q.ptg&&q.hp>0&&!(q.ri>0)&&!ZT[q.t].boss&&Math.hypot(q.x-z.gx,q.y-z.gy)<190).length>=PTRE.zQ&&(E.qC||0)<=0)return'queue';const L=PTRR[b];for(let i=0;i<L.length;i++){const k=L[(z.q+i)%L.length];if(!ptrCan(z,k,Q,E))continue;z.q=(z.q+i+1)%L.length;return k}return'run'}
function ptrCan(z,k,Q,E){if(k=='roll')return!!ptrDrumFor(z,Q,E);if(k=='gaze')return(E.gzC||0)<=0;if(k=='wake')return(E.wkC||0)<=0&&E.S8.some(g=>g.st==0);if(k=='roots')return(E.rtC||0)<=0;if(k=='dark')return(E.ctC||0)<=0;return!!PTRA[k]}
function ptrDo(z,k,o){const E=ptrE();z.A=Object.assign({k,s:0,t:0,n:0},o||{});z.op=0;z.run=0;E.done=(E.done||0)+1;E.last=k;if(E.log)E.log.push(k)}
const ptrTo=(A,s)=>{A.s=s;A.t=0};
function ptrGap(z){const E=ptrE(),b=E?E.bar:1;z.A=null;z.op=0;z.run=0;z.slT=b>1?.75:.5;z.gp=PTRB_('g',b)*(.85+Math.random()*.3)/Math.max(.5,DSP())/(1+.14*Math.max(0,MPn-1))}
// ================= the run, and what ends it =================
// how far she gets from x, y along a, and what is there: {l, k: 'pillar' | 'stump' | 'edge', i}
function ptrRay(E,x,y,a){const c=Math.cos(a),s=Math.sin(a);let l=0;while(l<1500&&ptrInside(x+c*l,y+s*l,34))l+=8;let R={l:Math.max(0,l-8),k:'edge',i:-1};E.P.forEach((p,i)=>{if(p.st>1)return;const dx=p.x-x,dy=p.y-y,u=dx*c+dy*s,v=Math.abs(-dx*s+dy*c),r=p.st?52:64;if(u<=0||v>(p.st?44:58))return;const d=Math.max(0,u-Math.sqrt(Math.max(0,r*r-v*v)));if(d<R.l)R={l:d,k:p.st?'stump':'pillar',i}});for(const p of E.S||[]){const dx=p[0]-x,dy=p[1]-y,u=dx*c+dy*s,v=Math.abs(-dx*s+dy*c);if(u<=0||v>62)continue;const d=Math.max(0,u-Math.sqrt(Math.max(0,72*72-v*v)));if(d<R.l)R={l:d,k:'edge',i:-1}}return R}
// into a pillar: it bursts, she sits down, a plate comes off
function ptrCrash(z,E,i,a,more){const p=E.P[i];ptrPillarGo(E,i,a);z.run=0;E.crash=(E.crash||0)+1;sfx('ptrcrash',p.x,p.y,1);sfx('slam',p.x,p.y,.8);shk=Math.max(shk,.95);rg.push({x:p.x,y:p.y,l:.5,m:.5,r:120,c:'#d5dac8'});ptrPlate(z,a);ptrCost(z,PTRE.cP);if(E.ph!='fight'||z.A&&z.A.k=='turn')return;if(more){z.po='reel';z.pr=16;z.op=1;z.ps=ptrMixP(z.ps,PTRPS.reel,.6);return 1}ptrStun(z,PTRE.cS,'stun');FT.push({x:z.gx,y:z.gy+46,t:'SHE IS OPEN!',c:'#fff3c4',l:1.7});ptrSay(z,E.crash==1?PTRLN.pil1:E.crash==2?PTRLN.pil2:ptrPick(PTRLN.pil),2.2)}
// health that a blow costs her whatever anybody shoots (a share of the layer)
function ptrCost(z,k){const P0=P;P=PL.find(alive)||PL[0];z.raw=1;try{hurt(z,z.mh*k,0,0)}finally{z.raw=0;P=P0}}
function ptrStun(z,s,po){const E=ptrE();z.A=null;z.run=0;z.stn=z.stM=s;z.op=2;z.po=po||'stun';z.pr=11;z.stP=z.po;z.slT=.16;sfx('ptrdaze',z.gx,z.gy,.9);if(E)E.stuns=(E.stuns||0)+1}
// she sits (or lies) there: light comes out of her; at the end she gets up and whoever stands on her is put aside
function ptrSit(z,E,dt){z.stn-=dt;z.po=z.stn<.55?'stand':z.stP;z.pr=z.stn<.55?7:11;if(z.stn>.55){const w=Math.sin(ptrT()*3.1);z.po=Object.assign({},PTRPS[z.stP]||PTRPS.stun);z.po.hy=w*16;z.po.rl=w*3;if(Math.random()<dt*16)pt.push({x:z.gx+rnd(-34,34),y:z.gy-rnd(20,90),vx:rnd(-16,16),vy:-rnd(20,70),l:.6,c:Math.random()<.5?'#fff7d6':'#ffe08c'})}else z.op=1;
 if(z.stn<=0){z.stn=0;z.op=0;z.A=null;z.gp=.55;z.slT=E.bar>1?.75:.5;sfx('ptrgrind',z.gx,z.gy,.8);for(const p of ptrAlive()){const f=ptrFeet(p),d=Math.hypot(f[0]-z.gx,f[1]-z.gy);if(d<92)geoPush(p,Math.atan2(f[1]-z.gy,f[0]-z.gx),96-d*.7)}if(HS.WRK)wrkDust(z.gx,z.gy,5,50,'#a9b0a0',20,80)}}
// ================= damage =================
// what a shot is worth now
const ptrWorn=E=>!!E&&!E.P.some(p=>p.st<2),ptrWorth=(z,ex)=>{const w=ptrWorn(ptrE())?PTRE.dW:0;return Math.max(w,z.op>1?PTRE.dO:z.op>0?Math.max(PTRE.dJ,ex?PTRE.dB:0):ex?PTRE.dB:PTRE.dC)},ptrBoomy=()=>{const w=typeof KG!='undefined'&&KG>=0&&WP[KG];return!!(w&&(w.rk||w.bb||w.ck))};
let PTRNOT=0;
{const h0=hurt;hurt=function(z,d,kx,ky){if(!z||!(z.hp>0)||!(z.ptr||z.ptg))return h0.apply(this,arguments);if(z.ptg)return ptrGuardHit(z,d,kx,ky);const E=ptrE();if(!E||E.ph!='fight'&&!z.raw)return;if(z.iv>0&&!z.raw){ptrRing(z,kx,ky,.4);return}
  const w=z.raw?1:ptrWorth(z,ptrBoomy()),hp=z.hp;if(w<PTRE.dJ&&!z.raw)ptrRing(z,kx,ky,1);z.quiet=1;const r=h0.call(this,z,d*w,kx,ky);z.kx=z.ky=0;if(z.hp<hp&&w>=PTRE.dJ&&!z.raw){z.wh=.07;if(Math.random()<.5)pt.push({x:z.x+rnd(-26,26),y:z.y+rnd(-40,20),vx:rnd(-90,90),vy:-rnd(20,120),l:.4,c:Math.random()<.5?'#fff7d6':'#ffe08c'})}return r}}
// a shot rings off the stone: a spark, a chip, a note (one after the other they are nearly a tune)
function ptrRing(z,kx,ky,v){PTRNOT++;sfx('ptrring',z.x,z.y,.5*v,.045);const a=Math.hypot(kx||0,ky||0)>.01?Math.atan2(-ky,-kx):Math.random()*6.283,x=z.x+Math.cos(a)*36,y=z.y+Math.sin(a)*34+rnd(-26,12);for(let i=0;i<3;i++){const b=a+rnd(-1,1),s=60+Math.random()*150;pt.push({x,y,vx:Math.cos(b)*s,vy:Math.sin(b)*s-20,l:.14+Math.random()*.16,c:i==2?'#a2a897':i?'#ffe9a0':'#ffffff'})}}
{const p0=svPh;svPh=function(z){if(z.ptg){z.hp=0;return 1}if(!z.ptr)return p0(z);z.hp=1;const E=ptrE();if(E&&E.ph=='fight'&&!(z.iv>8))ptrLayerOut(z,E);return 1}}
{const u0=svUpd;svUpd=function(z,T,dt){if(z.ptr){ptrUpd(z,z.tg&&alive(z.tg)?z.tg:P,dt);return}if(z.ptg){ptrGuardUpd(z,P,dt);return}return u0(z,T,dt)}}
// a layer gone: all that is left of it flies off her. She does not fall yet
function ptrLayerOut(z,E){if(z.A&&z.A.k=='turn')return;if(E.bar>=3){ptrBeaten(z,E);return}const b=E.bar;for(const g of PTRPLO[b])for(const p of g)if(!z.off.has(p))ptrLoose(z,p,null,1.5);E.bar=b+1;E.lost=0;E.K=[];for(const r of E.R)r.dn=1;E.gz=null;ptrLights(E,1);z.stn=0;z.run=0;const o=z.off;ptrBar(z,E.bar);for(const p of o)z.off.add(p);z.iv=99;z.q=0;z.A={k:'turn',s:0,t:0,n:0,b:E.bar};for(const q of zs)if(!q.ptr&&!q.ptg&&q.hp>0){q.npay=1;q.hp=0;try{svPop(q)}catch(e){}}
 /* whoever is out is back in: a layer is what a wave is elsewhere */{const L=ptrAlive();for(const p of PL)if(p.dead&&L.length){const q=L[0];p.dead=0;p.dn=0;p.rv=0;p.hp=p.mx;p.inv=3;p.eat=null;p.bn=0;p.x=q.x+24;p.y=q.y;push(p,9);FT.push({x:p.x,y:p.y-44,t:pnm(p)+' IS BACK',c:'#9be860',l:1.8})}}
 for(const p of PL)if(!p.dead){if(p.dn){p.dn=0;p.rv=0;p.inv=2}if(PTRE.hB>0&&p.hp<p.mx){p.hp=p.mx;FT.push({x:p.x,y:p.y-44,t:'ALL HEARTS BACK',c:'#ff8a9a',l:1.8})}}ptrGive(E,2,PTRE.hB>0?0:1);if(E.bar==3)music('ptr2')}
// ================= supplies =================
function ptrBox(x,y,k){const T=[];if(k=='am')for(const p of PL)if(alive(p))for(const i of p.own||[]){if(amSt(p,i))continue;const t=AMT[i];if(t)T.push(t,...((p.am[t]||0)<AMI[t].max*.3?[t,t]:[]))}if(k=='am'&&!T.length)return;DR.push({x,y,k,a:T[Math.random()*T.length|0],l:18,ph:Math.random()*6});sfx('coin',x,y,.4)}
function ptrGive(E,am,hp){for(let i=0;i<am+hp;i++){const L=ptrAlive(),p=L[i%Math.max(1,L.length)];if(!p)return;for(let n=0;n<24;n++){const a=Math.random()*6.283,r=70+Math.random()*110,q=ptrKeepIn(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r,30);if(!ptrFree(E,q[0],q[1],12)&&n<23)continue;ptrBox(q[0],q[1]-16,i<am?'am':'hp');break}}}
function ptrSupply(E,dt){const C=PTRE;E.am=(E.am||0)+dt;E.hpT=(E.hpT||0)+dt;const n=DR.filter(d=>d.k=='am').length,low=ptrAlive().some(p=>(p.own||[]).some(i=>!amSt(p,i)&&AMT[i]&&(p.am[AMT[i]]||0)<AMI[AMT[i]].max*.35));if(E.am>C.amT&&low&&n<2){E.am=0;ptrGive(E,1,0)}if(E.hpT>C.hT&&ptrAlive().some(p=>p.hp<=Math.max(1,p.mx*.35))&&!DR.some(d=>d.k=='hp')){E.hpT=0;ptrGive(E,0,1)}}
// ================= the dead: few, up over the platform's rim out of the black water =================
function ptrDead(E,dt){for(const k of['gzC','wkC','rtC','ctC','qC'])if(E[k]>0)E[k]-=dt;E.zt=(E.zt==null?6:E.zt)-dt;if(E.zt>0)return;E.zt=PTRE.zG*(.8+Math.random()*.4)/(1+.25*Math.max(0,MPn-1));const M=PTRE.zM+(MPn>1?MPn:0);if(E.gz||E.z&&E.z.A&&/turn|dark/.test(E.z.A.k)||zs.filter(q=>!q.ptr&&!q.ptg&&q.hp>0).length+nq.length>=M)return;const L=ptrAlive(),C=ptrC();if(!L.length)return;for(let n=0;n<40;n++){const s=Math.random()*4|0,u=rnd(-.86,.86),x=s<2?C.x+u*C.rx:C.x+(s==2?-1:1)*(C.rx-26),y=s<2?C.y+(s?1:-1)*(C.ry-26):C.y+u*C.ry;if(!ptrFree(E,x,y,16)||L.some(p=>Math.hypot(p.x-x,p.y+16-y)<190)||Math.hypot(E.z.gx-x,E.z.gy-y)<130)continue;let t=0;try{t=zPick()}catch(e){}const T=t!=null&&ZT[t]&&!ZT[t].boss&&!ZT[t].sv&&!ZT[t].gh&&(ZT[t].r||12)<17?t:0,q=mk(T,x,y-16);q.ri=0;try{zRise(q)}catch(e){q.ri=q.rT=1.1}nq.push(q);for(let i=0;i<10;i++)pt.push({x:x+rnd(-12,12),y:y+rnd(-4,4),vx:rnd(-40,40),vy:-rnd(20,100),l:.5,c:i%2?'#8cc0c8':'#c6e8ea'});sfx('prtsplash',x,y,.4,.1);return}}
