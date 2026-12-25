//# bosses/clawdera.js — the fight with Clawdera, the crab in the lava lake (map 26, Cinder Crown, wave 20; game/stages.js): the shore she walks along, how she moves, where a shot counts, her three bars, what is drawn before and behind her, the picture's frame (Dec 25, 2026). Her moves one by one: bosses/clawdera-moves.js; how she wakes and how it ends: bosses/clawdera-scene.js; sounds, music, the screen: bosses/clawdera-show.js
// ---------- the idea ----------
// The brief (Dec 24, 2026): "something huge living in the lava … beaten, the lava drains and shows a steel door", on a map that teaches "reading marks on the ground while running out of room". She is a hermit crab the size
// of a house and wears the island as her shell. One rule runs through all of it: THE COLUMNS SAVE YOU. The claw sticks in them, what she drags stops at them, the wave parts behind them, her run ends at them; and each time that
// happens she is open for some seconds.
// CLW (= STG while it runs): {ph: 'come' | 'fight' | 'turn' a bar is gone | 'again' after a lost life | 'end' | …, bar 1–3, z: she herself in zs (type 15, clw 'face'; the bar's health is hers), Z: her other places in zs,
// b: {x, y, a, vx, vy} her middle and the way she faces, g: her pose (bosses/clawdera-draw.js), c: what her claws are asked to do, A: {k: her move, s: its step, t: seconds in it, …} or null}
var CLW=null;const CLWMAP=26,clwOn=()=>!!CLW&&STG===CLW,clwSaid=new Set(),clwErr=(k,e)=>{if(!clwSaid.has(k)){clwSaid.add(k);try{console.warn('clawdera: '+k,e&&(e.stack||e.message)||e)}catch(x){}}};
const clwFt=p=>[p.x,p.y+16],clwAlive=()=>PL.filter(alive),clwRnd=(a,b)=>a+Math.random()*(b-a),clwPick=L=>L[Math.random()*L.length|0];
// a number that runs after its aim (critically damped: quick, never over it); the same for an angle
const clwRun=(o,k,to,w,dt)=>{const q='_'+k,v=o[q]||0,x=(o[k]||0)-to,e=Math.exp(-w*dt),n=(v+w*x)*dt;o[q]=(v-w*n)*e;o[k]=to+(x+n)*e},clwRunA=(o,k,to,w,dt)=>clwRun(o,k,(o[k]||0)+clwTurn(o[k]||0,to),w,dt);
// ================= the place (the map's: world/s5-cinder*.js) =================
// Everything about the shore is asked by direction from the middle of the lake: CLWAR = {x, y, n, rs: how far off the shore is, ro: how far off the rim is, ok: 1 where there is ground, C: the columns}
let CLWAR=null;const clwLake=()=>typeof CDRLAKE!='undefined'&&CDRLAKE||{x:WW/2,y:WH/2,r:600},clwDry=(x,y)=>typeof cdrDry=='function'?!!cdrDry(x,y):true,clwLava=()=>typeof cdrLava=='function'?+cdrLava()||0:-6;
function clwArena(){const L=clwLake(),n=720,rs=new Float32Array(n),ro=new Float32Array(n),ok=new Uint8Array(n),mx=Math.max(WW,WH);for(let i=0;i<n;i++){const a=i/n*6.28319,c=Math.cos(a),s=Math.sin(a);let r=Math.max(80,(L.r||600)*.35),on=0,r0=0;for(;r<mx;r+=6){const x=L.x+c*r,y=L.y+s*r;if(x<8||y<8||x>WW-8||y>WH-8)break;if(clwDry(x,y)){if(!on){on=1;r0=r}else if(r-r0>90&&!ok[i]){ok[i]=1;rs[i]=r0}}else if(on){if(ok[i])break;on=0}}if(ok[i])ro[i]=r-6}
 // (where there is none, the gap: as its neighbours)
 for(let i=0;i<n;i++)if(!ok[i]){let a=1,b=1;while(a<n&&!ok[(i-a+n)%n])a++;while(b<n&&!ok[(i+b)%n])b++;const p=(i-a+n)%n,q=(i+b)%n,k=a/(a+b);rs[i]=(rs[p]||700)*(1-k)+(rs[q]||700)*k;ro[i]=(ro[p]||900)*(1-k)+(ro[q]||900)*k}
 // (smoothed: she walks along it)
 const sm=A=>{const B=A.slice();for(let i=0;i<n;i++){let t=0;for(let k=-4;k<=4;k++)t+=A[(i+k+n)%n];B[i]=t/9}return B};CLWAR={x:L.x,y:L.y,n,rs:sm(rs),ro:sm(ro),ok,C:[]};
 CLWAR.C=(typeof CDRCOL!='undefined'&&CDRCOL||[]).map(c=>{const q=clwIn(c.x,c.y);return{x:c.x,y:c.y,r:c.r||34,h:c.h||130,a:q.a,d:q.d}}).sort((a,b)=>a.a-b.a);return CLWAR}
const clwTab=(T,a)=>{const n=CLWAR.n,u=((a/6.28319%1)+1)%1*n,i=u|0,f=u-i;return T[i%n]*(1-f)+T[(i+1)%n]*f},clwShore=a=>clwTab(CLWAR.rs,a),clwRim=a=>clwTab(CLWAR.ro,a);
// where a place lies: a the direction from the lake's middle, r how far off, d how far in from the shore (under 0: in the lava), w how wide the ground is there
const clwIn=(x,y)=>{const a=Math.atan2(y-CLWAR.y,x-CLWAR.x),r=Math.hypot(x-CLWAR.x,y-CLWAR.y),s=clwShore(a);return{a,r,d:r-s,w:clwRim(a)-s}};
const clwPos=(a,d)=>{const r=clwShore(a)+d;return[CLWAR.x+Math.cos(a)*r,CLWAR.y+Math.sin(a)*r]},clwArc=(a,b)=>clwTurn(a,b)*clwShore((a+clwTurn(a,b)/2));
// the column a place is at (within m px of its edge), or null; the first one in the way along the shore from direction a, dir 1 or −1, that stands no further in than dmax, at most l px on
const clwColAt=(x,y,m)=>{let b=null,bd=m;for(const c of CLWAR.C){const d=Math.hypot(c.x-x,c.y-y)-c.r;if(d<bd){bd=d;b=c}}return b};
function clwColOn(a,dir,dmax,l,m0=0){let b=null,bd=l;for(const c of CLWAR.C){if(c.d-c.r>dmax||c.gone)continue;const e=clwArc(a,c.a)*dir;if(e>m0&&e<bd){bd=e;b=c}}return b?{c:b,l:bd}:null}
// behind a column, seen from the lake: safe from what comes in over the shore
const clwLee=(x,y)=>{const q=clwIn(x,y);for(const c of CLWAR.C){if(c.gone)continue;const s=Math.abs(clwArc(c.a,q.a));if(s<c.r*CLWE.waK+4&&q.d>c.d-2)return c}return null};
// ================= damage to the players =================
const clwHurt=(p,dm,a)=>{if(p.inv>0)return 0;CLW&&(CLW.hits=(CLW.hits||0)+1);hitP(p,Math.round(dm*Math.pow(Math.max(1,(p.mx||5)/5),CLWE.mxK)*2)/2,a);return 1};
const clwPush=(p,a,d)=>{for(let i=0;i<d;i+=6){const x=p.x,y=p.y;p.x=cl(p.x+Math.cos(a)*6,10,WW-10);p.y=cl(p.y+Math.sin(a)*6,10,WH-10);push(p,9);if(!clwDry(p.x,p.y+16)){p.x=x;p.y=y;break}}};
// everybody whose feet are within r of x, y (the ground seen at a slant)
function clwHit(x,y,r,dm,o={}){let n=0;for(const p of PL){if(!alive(p)||o.not&&o.not.has(p))continue;const f=clwFt(p),d=Math.hypot(f[0]-x,(f[1]-y)*1.15);if(d>=r+(o.m||0))continue;if(o.not)o.not.add(p);const a=o.a==null?Math.atan2(f[1]-y,f[0]-x):o.a;n+=clwHurt(p,dm,a);if(o.push)clwPush(p,a,o.push)}for(const q of zs)if(q.kid&&q.hp>0&&!(q.ri>0)&&Math.hypot(q.x-x,q.y+6-y)<r){q.hp=0;clwKidPop(q,1)}return n}
// how long a warning is: shorter with every bar; longer for whoever walks slower than Dave
const clwFoot=p=>115*(p&&p.sp||1.15),clwSlow=p=>cl(CLWE.fT/clwFoot(p),1,1.65),clwWarn=(k,Q)=>CLWE[k]*Math.pow(CLWE.wk,(CLW&&CLW.bar||1)-1)*(Q?clwSlow(Q):1);
// where somebody will be in s seconds if he goes on as he goes now (k: how much of that she believes)
const clwLead=(Q,s,k=.8)=>{const f=clwFt(Q),v=Q.clv||[0,0];return[f[0]+v[0]*s*k,f[1]+v[1]*s*k]};
// a place kept on the ground: m px in from the shore at least, e px before the rim
const clwKeep=(x,y,m=10,e=14)=>{const q=clwIn(x,y),d=cl(q.d,m,Math.max(m,q.w-e));return d===q.d?[x,y]:clwPos(q.a,d)};
// ================= what flies about: drops of lava, stones, sparks (E.SP: each with a height) =================
function clwBit(x,y,h,vx,vy,vh,s,k,l){const L=CLW&&CLW.SP;if(L&&L.length<(LMX?140:460))L.push({x,y,h,vx,vy,vh,s,k,l:l||2.4,t:0,r:Math.random()})}   // k: 0 lava, 1 stone, 2 ash, 3 crust with fire in it, else a colour
function clwSplash(x,y,n,v,r){if(LMX)n=n>>1;for(let i=0;i<n;i++){const a=Math.random()*6.283,q=Math.random(),w=v*(.2+q*.8);clwBit(x+Math.cos(a)*r*q,y+Math.sin(a)*r*q*.8,clwLava()+4,Math.cos(a)*w*.75,Math.sin(a)*w*.6,v*(.5+Math.random()),clwRnd(3,7),0)}clwRing(x,y,r*.5,r*2.3,v*.55)}
const clwRing=(x,y,r,R,v)=>{const L=CLW&&CLW.RG;if(L&&L.length<40)L.push({x,y,r,R,v,t:0})};
function clwRubble(x,y,n,v,r,k=1){if(LMX)n=n>>1;for(let i=0;i<n;i++){const a=Math.random()*6.283,w=v*(.25+Math.random()*.75);clwBit(x+Math.cos(a)*r*Math.random(),y+Math.sin(a)*r*Math.random()*.8,4,Math.cos(a)*w,Math.sin(a)*w*.8,v*(.5+Math.random()*.9),clwRnd(2.5,7),Math.random()<.25?3:k)}for(let i=0;i<(LMX?2:5);i++)sk.push({x:x+rnd(-r*.6,r*.6),y:y+rnd(-r*.4,r*.4),vx:rnd(-24,24),vy:-14-Math.random()*22,l:1.3,m:1.3})}
function clwBitsUpd(E,dt){const hl=clwLava();for(const p of E.SP){p.t+=dt;p.vh-=(p.k===2?60:560)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.h+=p.vh*dt;if(p.k===2){p.vx*=1-dt*1.5;p.vy*=1-dt*1.5}if(p.h<=0&&p.vh<0){const dry=clwDry(p.x,p.y);if(!dry){if(p.h<hl){if(Math.random()<.3)clwRing(p.x,p.y,2,12+p.s*2,30);p.l=0}}else if(p.k===0){p.l=0;if(Math.random()<.5)E.EM.push({x:p.x,y:p.y,r:p.s*.8,t:0,T:clwRnd(.7,1.8)})}else if(p.vh<-90){p.h=0;p.vh*=-.35;p.vx*=.5;p.vy*=.5}else{p.h=0;p.vx=p.vy=p.vh=0;if(!p.rest){p.rest=1;p.l=Math.min(p.l,1.4)}}}p.l-=dt}E.SP=E.SP.filter(p=>p.l>0);for(const q of E.RG){q.t+=dt;q.r+=q.v*dt;q.v*=Math.exp(-dt*1.1)}E.RG=E.RG.filter(q=>q.r<q.R&&q.t<2);for(const e of E.EM)e.t+=dt;E.EM=E.EM.filter(e=>e.t<e.T);if(E.EM.length>120)E.EM.splice(0,E.EM.length-120);for(const d of E.D)d.t+=dt;E.D=E.D.filter(d=>d.t<d.T);if(E.D.length>22)E.D.splice(0,E.D.length-22)}
// a blow on the ground: noise, a jolt, stones, a star of cracks that stays for a while
function clwBang(x,y,r,o={}){const E=CLW;shk=Math.max(shk,o.shk||.6);sfx(o.s||'clwslam',x,y,1);rg.push({x,y,l:.4,m:.4,r:r*1.25,c:'#ffb038'});clwRubble(x,y,o.n||26,o.v||270,r*.7);if(E)E.D.push({x,y,r:r*.92,sd:Math.random()*1e4|0,t:0,T:o.T||26,a:o.a})}
// ================= her in the fight =================
function clwMake(){const k=(S.df?CLWE.hH:1)*BMP(),L=clwLake(),E=stgNew('clawdera',{ph:'come',bar:1,lost:0,lives:0,k0:k,z:null,Z:{},b:{x:L.x,y:L.y,a:Math.PI/2,vx:0,vy:0,va:0},g:clwPose(),ft:null,cT:[null,null],w:{},A:null,gp:1,qi:0,nx:null,SP:[],RG:[],EM:[],D:[],PO:[],GB:[],WV:[],TH:[],LN:[],KT:6,am:0,hpT:0,v:{z:1,cam:null},ld:[0,0],say:null,fb:0,nm:0,hl:-6});E.g.x=E.b.x;E.g.y=E.b.y;CLW=E;STG=E;return E}
// her health in a bar; less of it when a life was lost in it
function clwBar(E,b){const z=E.z;E.bar=b;z.mh=z.h2=CLWE.hp*CLWEK('h',b)*E.k0;z.hp=z.mh*Math.max(.5,1-CLWE.lK*E.lost)}
// a place of hers that can be hit, in zs. Shots fly in the picture's plane; what stands h high is seen about .53 h further up, whatever the camera (every player has his own)
const CLWH=.53,clwSpZ=(E,k)=>{let z=E.Z[k];if(!z||!zs.includes(z)){z=E.Z[k]={x:0,y:0,t:15,ci:29,clw:k,hp:k=='face'?1:1e9,mh:1e9,k:0,kx:0,ky:0,spm:1,ph:2,h2:1,bn:'CLAWDERA',fa:0,cd:1,ab:1,tr:[],npay:1,scn:1,hr:40};zs.push(z);if(k=='face')E.z=z}return z};
function clwSpot(E,k,p,r,on=1){const z=clwSpZ(E,k);z.x=p[0];z.y=p[1]-p[2]*CLWH;z.hr=r;z.alt=on?0:99;z.kx=z.ky=0;return z}
function clwSpots(E){const g=E.g,J=g.J,up=g.out>.5&&g.h>10&&!E.gone,o=E.op;if(!J||!J.ho){clwSpot(E,'face',[g.x,g.y,0],50,0);return}
 const hd=clwAt(J.hf,J.ho,[66,0,16]);clwSpot(E,'face',hd,66,up);const C=(i,k,l,r)=>{const q=g.C[i],f=J.cf&&J.cf[i],w=J.wr&&J.wr[i];if(!q||q.gone||!f||!w){clwSpot(E,k,[g.x,g.y,0],10,0);return}const p=clwAt(f,w,[l,0,0]);clwSpot(E,k,p,r,up&&p[2]<250)};
 C(0,'claw',66,54);C(0,'tip',165,40);C(1,'small',50,36);C(1,'nip',112,27);
 // the open elbow (or wrist) of the claw that is stuck; her soft side
 const e=o&&(o.k=='claw'||o.k=='small')&&J.el?J.el[o.k=='claw'?0:1]:null;clwSpot(E,'elbow',e||[g.x,g.y,0],40,!!e&&up);const s=o&&o.k=='soft'?clwAt(J.sf||J.bf,J.so_||J.O,[96,0,-26]):null;clwSpot(E,'soft',s||[g.x,g.y,0],64,!!s&&up);
 const m=clwAt(J.sf||J.bf,J.so_||J.O,[-10,0,30]);clwSpot(E,'shell',m,118,up&&!s)}
// what a hit there counts
function clwMul(z){const E=CLW,C=CLWE,o=E.op,k=z.clw,b=E.bar;if(k=='shell')return 0;if(o&&(k=='elbow'||k=='soft'||(o.k=='soft'?k=='face':o.k=='claw'?k=='claw'||k=='tip':k=='small'||k=='nip')))return C.sx;if(k=='elbow'||k=='soft')return C.sx;const lim=b==1?k=='claw'||k=='tip':b==2?k=='small'||k=='nip':k=='face';return lim?C.sm:C.so}
// she is open: which part, for how long
function clwOpen(E,k,t,w){E.op={k,t:0,T:t,n:0};const p=E.Z[k=='soft'?'soft':'elbow'];if(p)FT.push({x:E.g.x,y:E.g.y-190,t:w||'NOW!',c:'#ffe27a',l:1.1});E.opN=(E.opN||0)+1}
{const h0=hurt;hurt=function(z,d,kx,ky){if(!z||!z.clw||!(z.hp>0))return h0.apply(this,arguments);const E=CLW,F=E&&E.z;if(!E||STG!==E||!F||z.alt>4||E.ph!='fight'||E.iv>0){return}const m=clwMul(z);if(m<=0){if(Math.random()<.4)sfx('clwtok',z.x,z.y,.5,.06);if(Math.random()<.5)pt.push({x:z.x+rnd(-90,90),y:z.y+rnd(-50,50),vx:rnd(-60,60),vy:-rnd(20,90),l:.3,c:'#b6afad'});return}
  if(E.bm){E.bm.push([z.clw,d]);return}const hp=F.hp,x=F.x,y=F.y,al=F.alt;F.x=z.x;F.y=z.y;F.alt=0;const r=h0.call(this,F,d*m,0,0);F.x=x;F.y=y;F.alt=al;F.kx=F.ky=0;if(F.hp<hp){E.wh=.07;E.whk=z.clw;if(E.op)E.op.n+=hp-F.hp;if(Math.random()<.45&&pt.length<240){const a=Math.random()*6.283,q=Math.random()*z.hr*.6,v=50+Math.random()*130;pt.push({x:z.x+Math.cos(a)*q,y:z.y+Math.sin(a)*q,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6-60,l:.3+Math.random()*.25,c:['#ff8a1e','#ffe88c','#4b3c40','#e14e0e'][Math.random()*4|0]})}if(m>=CLWE.sx&&Math.random()<.10)FT.push({x:z.x+rnd(-20,20),y:z.y-26,t:'×'+(+CLWE.sx).toFixed(1).replace('.0',''),c:'#ffe27a',l:.5})}return r}}
{const p0=svPh;svPh=function(z){if(z.kid){clwKidPop(z);return 1}if(!z.clw)return p0(z);const E=CLW;if(z.clw!='face'){z.hp=1e9;return 1}z.hp=1;if(E&&STG===E&&E.ph=='fight'&&!(E.iv>0))clwBarOut(E);return 1}}
{const u0=svUpd;svUpd=function(z,T,dt){if(z.kid){clwKidUpd(z,dt);return}if(z.clw){z.kx=z.ky=0;if(!clwOn())z.hp=0;return}return u0(z,T,dt)}}
{const d0=svDraw;svDraw=function(z){if(z.kid){try{clwKidDraw(z)}catch(e){clwErr('little one',e)}return}if(z.clw)return;return d0(z)}}
// (a shot that goes through: not twice through her)
{const h0=bHitOrd;bHitOrd=function(b){const L=h0.apply(this,arguments);return b.hz&&b.hz.clw?L.filter(z=>!z.clw):L}}
// ================= how she moves =================
// her middle toward a place in the lake, her face toward fa, at most v px a second. → how far it still is
function clwWalk(E,dt,x,y,fa,v){const b=E.b,dx=x-b.x,dy=y-b.y,d=Math.hypot(dx,dy)||1,w=Math.min(v,d*3.4),k=Math.min(1,dt*4.6);b.vx+=(dx/d*w-b.vx)*k;b.vy+=(dy/d*w-b.vy)*k;b.x+=b.vx*dt;b.y+=b.vy*dt;const t=clwTurn(b.a,fa),r=cl(t*3.6,-1.9,1.9);b.va+=(r-b.va)*Math.min(1,dt*5);b.a+=b.va*dt;return d}
// where her middle stands to face the direction a from the lake's middle, p px off the shore
const clwStand=(a,p)=>clwPos(a,-p);
// between two moves: along the shore after the one she has picked, facing him, never quite still
function clwStalk(E,dt,Q){const f=clwFt(Q),q=clwIn(f[0],f[1]),b=E.b,t=E.t,sw=Math.sin(t*.55)*.05,to=clwStand(q.a+sw,CLWE.nr+Math.sin(t*.8)*22);clwWalk(E,dt,to[0],to[1],Math.atan2(f[1]-b.y,f[0]-b.x),CLWEK('v',E.bar)*DSP())}
// six feet: each stands where it stands until she has gone too far for it; then it takes a step. Three and three
function clwFeet(E,dt){const g=E.g,b=E.b,f=clwFrame(b.a),hl=clwLava(),bed=hl+CLWB.bed,up=E.up||0;if(!E.ft)E.ft=[0,1,2,3,4,5].map(()=>null);let air=[0,0];for(let i=0;i<6;i++)if(E.ft[i]&&E.ft[i].u<1)air[i%2]=1;
 for(let i=0;i<6;i++){const s=i<3?1:-1,[u,v]=CLWB.home[i%3],sp=E.spread||1;let hx=b.x+f.F[0]*u*sp+f.L[0]*s*v*sp,hy=b.y+f.F[1]*u*sp+f.L[1]*s*v*sp,hh=bed;const q=clwIn(hx,hy);if(!up){if(q.d>-24){const p=clwPos(q.a,-24);hx=p[0];hy=p[1]}}else if(q.d>8){const d=Math.min(q.d,q.w-12),p=clwPos(q.a,d);hx=p[0];hy=p[1];hh=2}else if(q.d>-14){const p=clwPos(q.a,-20);hx=p[0];hy=p[1]}
  let F=E.ft[i];if(!F){E.ft[i]=F={x:hx,y:hy,h:hh,u:1,wet:1};continue}if(F.u<1){F.u=Math.min(1,F.u+dt/F.T);const k=clwIO(F.u);F.x=clwMix(F.x0,F.x1,k);F.y=clwMix(F.y0,F.y1,k);F.h=clwMix(F.h0,F.h1,k)+Math.sin(Math.PI*F.u)*F.H;if(F.h>hl+8)F.wet=Math.max(0,F.wet-dt*.9);if(F.u>=1){if(F.h1>-20){shk=Math.max(shk,.10);sfx('clwstep',F.x,F.y,.7,.05);clwRubble(F.x,F.y,4,90,12);E.EM.push({x:F.x,y:F.y,r:9,t:0,T:1.2})}else{F.wet=1;clwRing(F.x,F.y,8,54,70);if(Math.random()<.6)sfx('clwstep',F.x,F.y,.32,.09);for(let k=0;k<3;k++)clwBit(F.x+rnd(-8,8),F.y+rnd(-6,6),hl+3,rnd(-40,40),rnd(-30,30),rnd(60,140),clwRnd(3,5),0)}}continue}
  F.wet=Math.max(F.h<hl?1:0,F.wet-dt*.5);const d=Math.hypot(F.x-hx,F.y-hy),lim=46+Math.min(26,Math.hypot(b.vx,b.vy)*.08);if(d>lim&&!air[1-i%2]||d>140||E.rest&&d>12&&!air[1-i%2]&&Math.random()<dt*2){F.u=0;const sv=Math.hypot(b.vx,b.vy);F.T=cl(.30-sv*.00045,.15,.30);F.x0=F.x;F.y0=F.y;F.h0=F.h;const ld=Math.min(34,sv*.12);let x1=hx+(sv>10?b.vx/sv*ld:0),y1=hy+(sv>10?b.vy/sv*ld:0);if(!up){const e=clwIn(x1,y1);if(e.d>-20)[x1,y1]=clwPos(e.a,-20)}F.x1=x1;F.y1=y1;F.h1=hh;F.H=up?64:104;air[i%2]=1}}
 g.F=E.ft.map(F=>[F.x,F.y,F.h]);g.lh=E.ft.map(F=>F.wet)}
// everything about her pose that follows by itself: she breathes, leans into her walk, the shell sways after her, her eyes find somebody
function clwRig(E,dt){const g=E.g,b=E.b,w=E.w,t=E.t,sp=Math.hypot(b.vx,b.vy);g.t=t;g.hl=clwLava();const c=Math.cos(b.a),s=Math.sin(b.a),ax=(b.vx-(b.ox||0))/Math.max(dt,.004),ay=(b.vy-(b.oy||0))/Math.max(dt,.004);b.ox=b.vx;b.oy=b.vy;const fw=cl((ax*c+ay*s)*.0005,-.2,.2),sd=cl((ax*s-ay*c)*.0005,-.2,.2);
 clwRun(g,'h',(w.h==null?CLWB.up:w.h)+Math.sin(t*1.9)*3.4+Math.abs(Math.sin(t*7))*Math.min(4,sp*.02),w.hw||7,dt);clwRun(g,'pit',(w.pit||0)-fw*.35+Math.sin(t*1.3)*.012,w.pw||8,dt);clwRun(g,'rol',(w.rol||0)+sd*.4+Math.sin(t*.9)*.012,8,dt);clwRun(g,'out',w.out==null?1:w.out,w.ow||6,dt);clwRun(g,'hy',w.hy||0,8,dt);clwRun(g,'hp',w.hp||0,9,dt);clwRun(g,'jaw',w.jaw||0,12,dt);clwRun(g,'ht',w.ht==null?.52+.12*E.bar:w.ht,3,dt);clwRun(g,'cw',w.cw==null?11+E.bar*2.5+(1-(E.z?E.z.hp/E.z.mh:1))*7:w.cw,3,dt);
 g.x=b.x+(w.dx||0);g.y=b.y+(w.dy||0);g.a=b.a;
 // the shell: a heavy thing on a soft back
 const S_=g.sh,k=dt*42,d=Math.exp(-dt*3.4);for(const[n,to]of[['a',cl(-b.va*-.10,-.16,.16)+(w.sa||0)],['pit',cl(fw*1.1,-.2,.2)+(w.sp||0)],['rol',cl(sd*1.1,-.2,.2)+(w.sr||0)]]){const q='_'+n;S_[q]=((S_[q]||0)+(to-S_[n])*k)*d;S_[n]+=S_[q]*dt*2.2}clwRun(S_,'h',(w.sh||0)+Math.sin(t*1.9+.8)*1.6,9,dt);g.crack=w.crack||0;g.wh=E.wh>0?.30:0;
 // claws: what the move asks for, or at rest
 for(let i=0;i<2;i++){const T=E.cT[i]||clwClawRest(g,i,t),q=g.C[i]||(g.C[i]={...T}),W_=T.w||(E.cT[i]?14:8);if(E.gc&&E.gc[i])q.gone=1;if(T.now){for(const n of['x','y','h','pit','rol','op'])if(T[n]!=null){q[n]=T[n];q['_'+n]=0}q.yaw=T.yaw;q._yaw=0}else{for(const n of['x','y','h'])clwRun(q,n,T[n],W_,dt);for(const n of['pit','rol','op'])clwRun(q,n,T[n]||0,T.wa||W_,dt);clwRunA(q,'yaw',T.yaw,T.wa||W_,dt)}clwRun(q,'ht',T.ht||0,6,dt);clwRun(q,'cw',T.cw||0,5,dt);clwRun(q,'cold',T.cold||0,T.cold?2.6:6,dt)}
 // eyes: one finds him first, the other follows; they blink one after the other
 const J=g.J;for(let i=0;i<2;i++){const e=g.E[i],q=E.ey||(E.ey=[{},{}]),y=q[i],L=clwAlive();y.t=(y.t||0)-dt;if(y.t<=0||!y.p||!alive(y.p)){y.t=clwRnd(.7,2.4);y.p=i&&L.length>1?clwPick(L):E.Q&&alive(E.Q)?E.Q:clwPick(L)}y.b=(y.b==null?clwRnd(1,4):y.b)-dt;if(y.b<-.16)y.b=clwRnd(2,5.5);const P_=y.p,o=J&&J.ey&&J.ey[i]?J.ey[i].c:[g.x,g.y,100],a=P_?clwTurn(g.a,Math.atan2(P_.y+10-o[1],P_.x-o[0])):0,ds=P_?Math.hypot(P_.y-o[1],P_.x-o[0]):300;const M=w.eye;clwRun(e,'up',w.eu==null?1:w.eu,8,dt);clwRun(e,'ly',M&&M.ly!=null?M.ly:cl(-a,-1.15,1.15),i?5:9,dt);clwRun(e,'lp',M&&M.lp!=null?M.lp:cl(-.75+(ds-200)*-.0004,-.95,-.4),7,dt);clwRun(e,'lid',y.b<0?1:M&&M.lid!=null?M.lid:.30+(E.op?-.12:.06*E.bar),y.b<0?40:16,dt);clwRun(e,'pu',M&&M.pu!=null?M.pu:E.op?.55:0,8,dt);clwRun(e,'sy',(M&&M.sy||0)+Math.sin(t*1.4+i*2.4)*.10,6,dt);clwRun(e,'sp',(M&&M.sp||0)+Math.sin(t*1.1+i*1.7)*.07-fw*.5,6,dt)}
 // the telescope is an eye of its own
 {const P_=E.Q&&alive(E.Q)?E.Q:clwAlive()[0];if(P_){const a=-clwTurn(g.a,Math.atan2(P_.y-g.y,P_.x-g.x));clwRunA(g.dm,'a',a,1.6,dt)}clwRun(g.dm.tel,'p',-.30+Math.sin(t*.6)*.08,3,dt)}}
// ================= what comes after what =================
const CLWK={},CLWQ=[null,['slam','spit','sweep','slam','wave','slam','sweep','spit','brood'],['jab','toss','dive','jab','wave','toss','spit','jab','dive','brood'],['ram','stamp','ram','spit','ram','stamp','ram','brood']];
function clwNext(E,Q){const L=CLWQ[E.bar];for(let i=0;i<L.length;i++){const k=L[(E.qi+i)%L.length],m=CLWK[k];if(!m||m.can&&!m.can(E,Q))continue;E.qi=(E.qi+i+1)%L.length;return k}return L.find(k=>CLWK[k])||null}
function clwDo(E,k,Q,o){E.A=Object.assign({k,s:0,t:0,n:0,Q},o||{});E.op=null;E.done=(E.done||0)+1;if(E.log)E.log.push(k);const m=CLWK[k];if(m.b)m.b(E,E.A,Q)}
const clwStep=(A,s)=>{A.s=s;A.t=0};
function clwEnd(E){const A=E.A;E.A=null;E.op=null;E.gp=CLWEK('g',E.bar)*clwRnd(.85,1.2)/Math.max(.5,DSP())*(A&&A.gx||1)}
// whom she goes for next: everybody in turn, whoever is near more often
function clwWhom(E){const L=clwAlive();if(!L.length)return P;if(L.length==1)return L[0];const b=E.b;return L.map(p=>[p,Math.hypot(p.x-b.x,p.y-b.y)*(p===E.Q?1.5:1)*clwRnd(.7,1.3)]).sort((a,c)=>a[1]-c[1])[0][0]}
function clwFight(E,dt){const w=E.w={};E.cT=[null,null];E.rest=0;E.iv=Math.max(0,(E.iv||0)-dt);E.wh=Math.max(0,(E.wh||0)-dt);let A=E.A;if(!E.Q||!alive(E.Q))E.Q=clwWhom(E);if(E.op&&(E.op.t+=dt)>E.op.T)E.op=null;
 if(A){if(!alive(A.Q)){const n=clwAlive()[0];if(n)A.Q=n}A.t+=dt;let r=1;try{r=CLWK[A.k].u(E,A,dt,A.Q)}catch(e){clwErr('move '+A.k,e)}if(r&&E.A===A)clwEnd(E)}
 else{clwStalk(E,dt,E.Q);E.gp-=dt;if(E.gp<=0){E.Q=clwWhom(E);const k=E.nx&&CLWK[E.nx]?E.nx:clwNext(E,E.Q);E.nx=null;if(k)clwDo(E,k,E.Q)}}}
// ================= every frame =================
function clwUpd(dt){const E=CLW;if(!E)return;for(const p of PL){const v=p.clv||(p.clv=[0,0]),k=Math.min(1,dt*6);if(p.clx!=null){v[0]+=((p.x-p.clx)/Math.max(dt,.004)-v[0])*k;v[1]+=((p.y-p.cly)/Math.max(dt,.004)-v[1])*k;if(Math.hypot(v[0],v[1])>400)v[0]=v[1]=0}p.clx=p.x;p.cly=p.y}
 if(E.say&&(E.say.t+=dt)>E.say.T)E.say=null;if(E.nm>0)E.nm-=dt;if(E.fb>0&&!E.fd)E.fb=Math.max(0,E.fb-dt/.8);
 const F={come:clwCome,fight:clwFight,turn:clwTurnUpd,again:clwAgain,end:clwEndUpd}[E.ph];if(F)F(E,dt);if(CLW!==E||STG!==E)return;
 clwFeet(E,dt);clwRig(E,dt);clwHaz(E,dt);clwBitsUpd(E,dt);clwKids(E,dt);if(E.ph=='fight')clwSupply(E,dt);clwSpots(E);clwCam(E,dt)}
// ================= the picture =================
// how much of the place one sees; it leans towards her. Split screen: every picture shows more than elsewhere (VL)
const clwSee=()=>{const h=drawW.z?drawW.H0:H,w=drawW.z?drawW.W0:W,to=h<520?CLWE.vp:h<900?CLWE.vp+(CLWE.vw-CLWE.vp)*(h-520)/380:CLWE.vw;return cl(Math.min(h/to,w/(to*1.25)),.38,1.6)};
function clwCam(E,dt){const v=E.v,on=/fight|again|turn/.test(E.ph)&&!SCENE,to=E.zt||(on?clwSee():1);v.z+=(to-v.z)*Math.min(1,dt*1.7);if(Math.abs(v.z-to)<.0015)v.z=to;if(SCENE){v.cam=null;return}if(MPn||!P){v.cam=null;return}const w=(drawW.z?drawW.W0:W)/v.z,h=(drawW.z?drawW.H0:H)/v.z,g=E.g,k=on?CLWE.cam:0,dx=cl((g.x-P.x)*k,-w*.24,w*.24),dy=cl((g.y-60-P.y)*k,-h*.25,h*.19),u=Math.min(1,dt*1.5),L=E.ld,T=E.ldT||(E.ldT=[0,0]);if(Math.hypot(dx-T[0],dy-T[1])>18){T[0]=dx;T[1]=dy}L[0]+=(T[0]-L[0])*u;L[1]+=(T[1]-L[1])*u;v.cam=Math.hypot(L[0],L[1])>.6?{x:P.x+L[0],y:P.y+L[1]}:null}
{const v0=VL;VL=function(n){const L=v0.apply(this,arguments);if(MPn&&clwOn()&&/fight|again|turn/.test(CLW.ph))for(const v of L)v.z=cl(Math.min(v.h/760,v.w/980),.34,1);return L}}
// ================= drawing =================
const clwPr=(x,y,h)=>{const cx=cam.x+W/2,cy=cam.y+H/2+PVK,k=1/(1-Math.min(h,860)/PVZ);return[cx+(x-cx)*k,cy+(y-cy)*k,k]};
// (what of the evening falls on her; on a phone her cells are coarser, and on a machine that cannot keep up)
const clwMood=()=>typeof cdrMood=='function'?cdrMood():{am:[1,.94,.98],gl:[255,120,34]},clwQ=()=>(LMX?3:2)+(CLW&&CLW.ql||0);
function clwPace(E){const n=performance.now(),d=n-(E.pn||n);E.pn=n;if(d<=0||d>200||SCENE)return;E.pa=(E.pa||16)+(d-(E.pa||16))*.04;E.pb=E.pa>30?(E.pb||0)+d:0;if(E.pb>2500&&(E.ql||0)<2){E.ql=(E.ql||0)+1;E.pb=0;E.pa=16}}
// the columns near her: what stands before her there hides her
const clwHides=E=>{const g=E.g,L=[];for(const c of CLWAR.C)if(!c.gone&&Math.hypot(c.x-g.x,c.y-g.y)<900)L.push([c.x,c.y,c.r,c.h,6,0]);return L};
// before people are drawn: all of her that nothing hides, her shadow under her
function clwDrawA(){const E=CLW;E.F=null;if(E.gone||!hwCan())return;if(!MPn||P===PL[0])clwPace(E);const m=clwMood();clwLut(m.am,m.gl,E.g.wh||0);clwRasOpen(clwQ());clwRas(E.g);if(E.more)for(const f of E.more)try{f(E)}catch(e){clwErr('more',e)}
 const J=E.g.J;if(J&&J.cf)for(const[i,L]of[[0,['palm','thumb']],[1,['spalm','sthumb']]]){const q=E.g.C[i],f=J.cf[i],w=J.wr[i];if(!q||q.gone||!f||clwIn(w[0]+f.F[0]*110,w[1]+f.F[1]*110).d<-30)continue;const dk=Math.round(cl(120-q.h*.28,54,120));clwRasShadow(clwM(L[0]),clwBn(f,w),dk);clwRasShadow(clwM(L[1]),clwBn(clwYaw(f,i?-q.op:q.op),clwAt(f,w,i?CLWA.at.hinge2:CLWA.at.hinge)),dk)}
 if(E.up)clwRasShadow(clwM('isle'),clwBn(J.sf||J.bf,J.so_||J.O),90);
 clwRasHide(clwHides(E));const F=clwRasDone({hl:clwLava(),land:clwDry,t:E.t});E.F=F;if(!F)return;if(F.sh)clwBlit(X,clwPut('s',F.sh),F.sh);E.cv=clwPut('a',F);clwBlit(X,E.cv,F)}
// after people and high pieces: her once more wherever she stands nearer than they do. Whom she hides shows through a little
function clwDrawB(){const E=CLW,F=E.F;if(!F)return;const R=CLWR,q=R.q,U=F.U,V=F.em?CLWIM.e.U:null,vw=CLWIM.e?CLWIM.e.w:0,g=E.cv.getContext('2d'),hid=[],box=(x0,y0,x1,y1)=>{const a=Math.max(0,Math.floor((x0-F.x)/q)),b=Math.max(0,Math.floor((y0-F.y)/q)),c=Math.min(F.w,Math.ceil((x1-F.x)/q)),d=Math.min(F.h,Math.ceil((y1-F.y)/q));return c>a&&d>b?[a,b,c,d]:null},put=r=>{g.putImageData(F.im,0,0,r[0],r[1],r[2]-r[0],r[3]-r[1]);const sm=X.imageSmoothingEnabled;X.imageSmoothingEnabled=false;X.drawImage(E.cv,r[0],r[1],r[2]-r[0],r[3]-r[1],F.x+r[0]*q,F.y+r[1]*q,(r[2]-r[0])*q,(r[3]-r[1])*q);X.imageSmoothingEnabled=sm},L=[];
 // who is before her, cell by cell: a person is about twice as high as he looks
 const who=(x,fy,w,h,p)=>{const r=box(x-w,fy-h,x+w,fy+4);if(!r)return;let n=0,m=0;for(let j=r[1];j<r[3];j++){const o=(j+F.cy)*R.w,wy=F.y+j*q+q/2,hp=(fy-wy)*2+7;for(let i=r[0];i<r[2];i++){const c=U[j*F.iw+i];if(!c)continue;const k=R.Z[o+i+F.cx];const hh=k>0?PVZ*(1-1/k):0;if(k===0||hh<=hp){U[j*F.iw+i]=0;if(V)V[j*vw+i]=0;m++}else n++}}if(n)L.push(r);if(p&&n>m&&n>(r[2]-r[0])*(r[3]-r[1])*.3)hid.push(p)};
 for(const c of CLWAR.C){const a=clwPr(c.x,c.y,c.h),r=box(Math.min(a[0],c.x)-c.r*a[2]-6,a[1]-c.r*a[2]-6,Math.max(a[0],c.x)+c.r*a[2]+6,c.y+c.r+4);if(r)L.push(r)}
 for(const z of zs)if(!z.clw&&z.hp>0)who(z.x,z.y+(z.kid?8:15),z.kid?20:17,z.kid?26:46);for(const d of DR)who(d.x,d.y+8,12,24);for(const p of PL)if(!p.dead)who(p.x,p.y+17,18,48,p);
 for(const r of L)put(r);for(const p of hid){const V_=P;P=p;X.save();X.globalAlpha=.5;try{if(p.dn)drawDown();else{drawP()}}catch(e){}finally{X.restore();P=V_}}}
{const d0=pvDrawLo;pvDrawLo=function(){d0.apply(this,arguments);if(clwOn()&&X&&X.save&&mode!='menu')try{clwDrawA()}catch(e){clwErr('figure',e)}}}
{const d0=pvDraw;pvDraw=function(){d0.apply(this,arguments);if(clwOn()&&X&&X.save&&mode!='menu'){try{clwDrawB();clwOver()}catch(e){clwErr('figure over people',e)}}}}
{const d0=wtDrawS;wtDrawS=function(){d0.apply(this,arguments);if(clwOn()&&X&&X.ellipse)try{clwGround()}catch(e){clwErr('ground',e)}}}
{const t0=svTalk;svTalk=function(){if(clwOn()&&X&&X.save)try{clwLight()}catch(e){clwErr('light',e)}return t0.apply(this,arguments)}}
// ----- the ground: rings on the lava, embers, cracks, marks -----
function clwPath(){const E=CLW;if(E.pth||typeof Path2D=='undefined')return E.pth;const p=new Path2D();for(let i=0;i<=240;i++){const a=i/240*6.28319,q=clwPos(a,1);i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1])}return E.pth=p}
const CLWST=(x,y,r,sd,g)=>{for(let i=0;i<9;i++){const a=i/9*6.283+clwHs(i,sd,2)*.5;let X_=x+Math.cos(a)*r*.22,Y_=y+Math.sin(a)*r*.18,b=a;g.moveTo(X_,Y_);for(let j=0;j<4;j++){b=a+(clwHs(i*5+j,sd,3)-.5)*1.1;const l=r*(.14+clwHs(i*5+j,sd,4)*.2);X_+=Math.cos(b)*l;Y_+=Math.sin(b)*l*.78;g.lineTo(X_,Y_)}}};
function clwGround(){const E=CLW,g=X,t=E.t,pu=.5+.5*Math.sin(t*12),on=(x,y,r)=>x>cam.x-r&&x<cam.x+W+r&&y>cam.y-r&&y<cam.y+H+r;
 // on the lava
 if(E.RG.length){g.save();const p=clwPath();if(p)g.clip(p);for(const q of E.RG){if(!on(q.x,q.y,q.r+20))continue;const k=1-Math.max(q.r/q.R,q.t/2);g.globalAlpha=cl(k,0,1)*.9;g.strokeStyle='#ffe88c';g.lineWidth=1.5+k*4;g.beginPath();g.ellipse(q.x,q.y,q.r,q.r*.84,0,0,7);g.stroke();g.globalAlpha*=.5;g.strokeStyle='#3a100a';g.lineWidth=2+k*3;g.beginPath();g.ellipse(q.x,q.y,q.r*.86,q.r*.72,0,0,7);g.stroke()}g.restore()}
 // scars, embers
 for(const d of E.D){if(!on(d.x,d.y,d.r+20))continue;const k=Math.min(1,(d.T-d.t)*.5),h=cl(1-d.t/3.2,0,1);g.save();g.lineCap=g.lineJoin='round';g.globalAlpha=.42*k;g.fillStyle='#120a0c';g.beginPath();g.ellipse(d.x,d.y,d.r*.62,d.r*.48,0,0,7);g.fill();for(const[w,c,a]of[[5,'#0c0708',.7],[2.6,'#ff7a1a',h],[1.2,'#ffe88c',h]]){if(a<=0)continue;g.globalAlpha=a*k;g.strokeStyle=c;g.lineWidth=w;g.beginPath();CLWST(d.x,d.y,d.r,d.sd,g);g.stroke()}g.restore()}
 for(const e of E.EM){if(!on(e.x,e.y,20))continue;const k=1-e.t/e.T;g.globalAlpha=k;g.fillStyle=k>.6?'#ffd060':k>.3?'#e8641a':'#6a1c0c';g.fillRect(Math.round(e.x-e.r/2),Math.round(e.y-e.r*.35),Math.max(2,e.r),Math.max(2,e.r*.7))}g.globalAlpha=1;
 clwHazGround(E,g,t,pu,on);const A=E.A,m=A&&CLWK[A.k];if(CLWE.mk>0&&m&&m.g&&E.ph=='fight')m.g(E,A,g,t,pu)}
// ----- over everybody: what flies -----
const CLWBC=[['#ffe88c','#ff8a1e'],['#4a3b3d','#2b2025'],['#b6afad','#787070'],['#ff8a1e','#2b2025']];
function clwOver(){const E=CLW,g=X;for(const p of E.SP){const q=clwPr(p.x,p.y,Math.max(clwLava(),p.h));if(q[0]<cam.x-20||q[0]>cam.x+W+20||q[1]<cam.y-20||q[1]>cam.y+H+20)continue;const C=typeof p.k=='number'?CLWBC[p.k]:[p.k,p.k],s=p.s*Math.min(1.7,q[2])*(p.k===0?Math.min(1,p.l*1.6):1),a=Math.round(q[0]-s/2),b=Math.round(q[1]-s/2);g.globalAlpha=Math.min(1,p.l*2.4);g.fillStyle=C[1];g.fillRect(a,b,Math.ceil(s),Math.ceil(s));g.fillStyle=C[0];g.fillRect(a,b,Math.ceil(s*.6),Math.ceil(s*.6))}g.globalAlpha=1;const A=E.A,m=A&&CLWK[A.k];if(m&&m.o)m.o(E,A,g,E.t);if(E.over)for(const f of E.over)f(E,g)}
// ----- after the dark: what shines by itself -----
function clwLight(){const E=CLW,F=E.F,J=E.g.J;if(E.gone||!F||!hwCan())return;if(F.em){const B=clwPut('e',F.em);clwBlit(X,B,F.em)}if(typeof krkGl!='function')return;const gl=(p,r,c,a)=>{const q=clwPr(p[0],p[1],p[2]);if(q[0]<cam.x-r||q[0]>cam.x+W+r||q[1]<cam.y-r||q[1]>cam.y+H+r)return;krkGl(X,q[0],q[1],r*q[2],c,a)},n=.8+.2*Math.sin(E.t*5);if(J&&J.ey)for(const e of J.ey)if(e)gl(e.c,46,'#ffb636',.30*n);if(E.op&&J&&J.el&&E.op.k!='soft')gl(J.el[E.op.k=='claw'?0:1],78,'#ffb038',.62*n);const m=E.g.jaw;if(m>.3&&J&&J.ho)gl(clwAt(J.hf,J.ho,CLWB.mouth),86,'#ff8a1e',.7*m*n);if(E.lit)for(const l of E.lit)gl(l[0],l[1],l[2],l[3])}
