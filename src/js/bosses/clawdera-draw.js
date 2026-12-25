//# bosses/clawdera-draw.js — Clawdera's figure: which mesh hangs on which joint, how legs, arms and eyes are bent to where they should be, how she stands before and behind people and columns, her light in the dark, the little ones (Dec 25, 2026)
// ---------- her pose ----------
// Everything about how she looks is one object g; what she does (bosses/clawdera.js) only changes numbers in it. Places x, y are the map's, h is above the ground of the crown (the lava: g.hl, a little under 0).
//   x, y, a      her middle and the way she faces;  h  how far she stands up out of the lava (0: the island sleeps, 78: she stands);  pit, rol  how she leans
//   out          0 … 1 how far her head has come out from under the rock
//   sh           {a, pit, rol, h} the shell on her back, against her body: it sways after her;  off 1 no shell any more
//   F            her six feet [x, y, h], left front, middle, back, then right;  null: legs folded away under the rock
//   C            her claws [right (the big one), left (the small one)]: {x, y, h the wrist; yaw, pit, rol; op how far open (radians); ht, cw heat and width of its cracks; cold 0 … 1; gone 1; q how quickly it came (a stretch)}
//   E            her eyes [left, right]: {up 0 … 1 how far the stalk stands out; sy, sp which way the stalk leans; ly, lp where the eye looks (against the way she faces; −.55: up at us); lid 0 open … 1 shut; pu the pupil: 0 a slit … 1 round and big}
//   jaw          0 … 1 the mouth's feelers spread;  ht, cw  heat and width of the cracks all over her;  wh  a white flash
//   dm           {a} the dome's turn, tel {a, p} the telescope's;  has  what still stands on the shell {shed: 1 …};  flag  how hard the wind blows
const CLWA={{json:assets/bosses/clawdera.json}},CLWM={};
const clwM=k=>CLWM[k]||(CLWA.p[k]?CLWM[k]=clwMesh(CLWA.p[k]):null);
// ---- small sums ----
const cv3=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],cvs=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cvl=a=>Math.hypot(a[0],a[1],a[2]),cvn=a=>{const l=cvl(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},cvx=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],cvo=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cvm=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const clwMix=(a,b,u)=>a+(b-a)*u,clwIO=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)},clwTurn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
// a frame {F forward, L left, U up} out of yaw (the map's angle), pitch (+ looks down), roll; one turned about its own left axis (pitch), up axis (yaw), forward axis (roll)
const clwPit=(f,a)=>{const c=Math.cos(a),s=Math.sin(a);return{F:[0,1,2].map(i=>f.F[i]*c-f.U[i]*s),L:f.L,U:[0,1,2].map(i=>f.F[i]*s+f.U[i]*c)}},clwYaw=(f,a)=>{const c=Math.cos(a),s=Math.sin(a);return{F:[0,1,2].map(i=>f.F[i]*c+f.L[i]*s),L:[0,1,2].map(i=>f.L[i]*c-f.F[i]*s),U:f.U}},clwRol=(f,a)=>{const c=Math.cos(a),s=Math.sin(a);return{F:f.F,L:[0,1,2].map(i=>f.L[i]*c+f.U[i]*s),U:[0,1,2].map(i=>f.U[i]*c-f.L[i]*s)}};
const clwFrame=(yaw,pit=0,rol=0)=>{let f={F:[Math.cos(yaw),Math.sin(yaw),0],L:[Math.sin(yaw),-Math.cos(yaw),0],U:[0,0,1]};if(pit)f=clwPit(f,pit);if(rol)f=clwRol(f,rol);return f};
const clwAt=(f,o,p,z=1)=>[0,1,2].map(i=>o[i]+(f.F[i]*p[0]+f.L[i]*p[1]+f.U[i]*p[2])*z);
// a limb's frame: along F, its back turned as far up as it goes (or toward up_)
const clwLimb=(F,up=[0,0,1])=>{F=cvn(F);let U=cv3(up,F,-cvo(up,F));if(cvl(U)<.05)U=cv3([1,0,0],F,-F[0]);U=cvn(U);return{F,L:cvx(F,U),U}};
// the 12 numbers a mesh is moved by; z its size, or [along, across, up]
const CLWBN=new Float64Array(12);
const clwBn=(f,o,z=1)=>{const B=CLWBN,a=Array.isArray(z)?z:[z,z,z];for(let r=0;r<3;r++){B[r*4]=f.F[r]*a[0];B[r*4+1]=f.L[r]*a[1];B[r*4+2]=f.U[r]*a[2];B[r*4+3]=o[r]}return B};
// two bones l1, l2 from a to b, the joint between them pushed toward up: → [the joint, b (nearer, when it is out of reach)]
function clwBend(a,b,l1,l2,up){const v=cvs(b,a);let d=cvl(v)||1;const n=cvn(v),mx=(l1+l2)*.996;if(d>mx){b=cv3(a,n,mx);d=mx}d=Math.max(d,Math.abs(l1-l2)+2);const x=(l1*l1-l2*l2+d*d)/(2*d),y=Math.sqrt(Math.max(0,l1*l1-x*x));let u=cv3(up,n,-cvo(up,n));u=cvl(u)<.03?[0,0,1]:cvn(u);return[cv3(cv3(a,n,x),u,y),b]}
// ---------- where everything hangs ----------
// lengths of the bones; hips [forward, to the side, up] of the front, middle and back leg on her body, and where their feet stand when she stands still; the head's joint asleep and out; shoulders on the head
const CLWB={fem:160,tib:130,toe:92,arm:126,fore:78,hip:[[74,92,-36],[8,118,-40],[-62,108,-40]],home:[[176,262],[14,336],[-168,272]],hd0:[4,0,-52],hd1:[92,0,-24],sho:[74,66,-10],eye:[96,31,26],eyz:[1.24,1.45],mouth:[118,0,-12],up:78,bed:-84};
const CLWTH=['shed','tank','dish','mast','chair','sign'];   // what stands on the shell and can be thrown, in this order
const clwPose=()=>({x:0,y:0,a:Math.PI/2,h:0,pit:0,rol:0,out:0,hl:-6,sh:{a:0,pit:0,rol:0,h:0,off:0},F:null,C:[null,null],E:[0,1].map(i=>({up:0,sy:0,sp:0,ly:0,lp:-.55,lid:1,pu:0})),jaw:0,ht:.5,cw:16,wh:0,dm:{a:0,tel:{a:0,p:-.35}},has:Object.fromEntries(CLWTH.map(k=>[k,1])),flag:.5,t:0,crack:0});
// a claw at rest beside her head: where its wrist is and how it lies. i 0 the big one (right), 1 the small one (left)
function clwClawRest(g,i,t){const s=i?1:-1,f=clwFrame(g.a,g.pit),o=[g.x,g.y,g.hl+g.h],w=clwAt(f,o,[i?212:196,s*(i?128:150),(i?30:16)+Math.sin(t*1.7+i*2)*6]);return{x:w[0],y:w[1],h:w[2],yaw:g.a+s*(i?.86:.98)+Math.sin(t*1.1+i)*.05,pit:.06+Math.sin(t*1.7+i*2)*.05,rol:s*-.22,op:.26+.14*Math.sin(t*1.3+i*4)}}
// ---------- her joints ----------
// Out of the pose, once a step of the game (clwRig), whether anything is drawn or not: J = {O, bf her body; so_, sf the shell; dm, df the dome; fl the tip of the flag's pole; ho, hf the head; L[6] legs {H, kn, ak, T, dx, dy}; so, el, wr, cf shoulders, elbows, wrists, how the claws lie [big, small]; ey[2] eyes {o, sf, k, c, f}}.
// The picture, the places that can be hit, sparks and glows all ask here
function clwBones(g){const O=[g.x,g.y,g.hl+g.h],bf=clwFrame(g.a,g.pit,g.rol),J=g.J={O,bf,L:[],so:[],el:[],wr:[],cf:[],ey:[]},T=CLWA.at,S_=g.sh;
 {const f=J.sf=clwRol(clwPit(clwYaw(bf,S_.a),S_.pit),S_.rol),o=J.so_=cv3([O[0]+(S_.tx||0),O[1]+(S_.ty||0),O[2]+(S_.th||0)],bf.U,S_.h);J.dm=clwAt(f,o,[T.obs[0],T.obs[1],T.obs[2]+T.obh]);J.df=clwYaw(f,g.dm.a);J.fl=cv3(J.dm,J.df.U,110)}
 // the head slides out from under the rock
 const u=clwIO(g.out),ho=J.ho=clwAt(bf,O,cvm(CLWB.hd0,CLWB.hd1,u)),hf=J.hf=clwRol(clwPit(clwYaw(bf,g.hy||0),(g.hp||0)+(1-u)*.12),g.hr||0);
 {const P_=CLWB.eye,Z=CLWB.eyz;for(let i=0;i<2;i++){const e=g.E[i],s=i?-1:1,k=.30+.70*clwIO(e.up),o=clwAt(hf,ho,[P_[0],s*P_[1],P_[2]-30*(1-k)]),sf=clwRol(clwPit(hf,.30+e.sp),-s*(.24+e.sy));J.ey[i]={o,sf,k,c:cv3(o,sf.U,52*k*Z[1]+8*Z[0]),f:clwPit(clwYaw(hf,s*.05+e.ly),e.lp)}}}
 if(g.F)for(let i=0;i<6;i++){const F=g.F[i];if(!F)continue;const s=i<3?1:-1,k=i%3,hp=CLWB.hip[k],H_=clwAt(bf,O,[hp[0],s*hp[1],hp[2]]),dx=F[0]-H_[0],dy=F[1]-H_[1],dl=Math.hypot(dx,dy)||1,an=[F[0]-dx/dl*14,F[1]-dy/dl*14,F[2]+CLWB.toe*.95],[kn,ak]=clwBend(H_,an,CLWB.fem,CLWB.tib,[dx/dl*.25,dy/dl*.25,1]);J.L[i]={H:H_,kn,ak,T:F,dx:dx/dl,dy:dy/dl}}
 for(let i=0;i<2;i++){const q=g.C[i],s=i?1:-1,S0=J.so[i]=clwAt(hf,ho,[CLWB.sho[0],s*CLWB.sho[1],CLWB.sho[2]]);if(!q)continue;const el=[bf.L[0]*s*.8,bf.L[1]*s*.8,.75],[E_,w]=clwBend(S0,[q.x,q.y,q.h],CLWB.arm,CLWB.fore,el);J.el[i]=E_;J.wr[i]=w;if(!q.gone)J.cf[i]=clwFrame(q.yaw,q.pit,q.rol)}return J}
// ---------- all of her into the cells ----------
// what each part passes on to the renderer: heat, cracks, cold, how much of the lava's light. id: parts with the same number are not outlined against each other
function clwRas(g){const t=g.t,li=CLWLI;li.hl=g.hl;const J=g.J||clwBones(g),bf=J.bf,gk=g.gk==null?1:g.gk,ht=g.ht+.10*Math.sin(t*2.1),A={ht,cw:g.cw,gk};
 // ----- the shell and what stands on it -----
 if(!g.sh.off)clwRasShell(g);
 if(g.out<=0&&!g.F)return;
 // ----- the head -----
 const ho=J.ho,hf=J.hf;
 if(g.out>0){clwRasMesh(clwM('head'),clwBn(hf,ho),{...A,id:20});const jw=g.jaw+.10+.10*Math.sin(t*7.3);for(const s of[1,-1]){const q=clwAt(hf,ho,[112,s*20,-20]),f=clwYaw(clwPit(hf,.25+.15*Math.sin(t*6+s)),s*(.15+jw*.8));clwRasMesh(s>0?clwM('chew'):clwFlip('chew'),clwBn(f,q),{...A,id:21,turn:0})}clwRasEyes(g,A)}
 // ----- legs -----
 for(let i=0;i<6;i++){const q=J.L[i];if(!q)continue;const a1=clwLimb(cvs(q.kn,q.H)),a2=clwLimb(cvs(q.ak,q.kn),[q.dx,q.dy,.6]),a3=clwLimb(cvs(q.T,q.ak),[q.dx,q.dy,.2]),lg=g.lh?g.lh[i]:0;clwRasMesh(clwM('leg1'),clwBn(a1,q.H),{...A,id:2+i*2});clwRasMesh(clwM('leg2'),clwBn(a2,q.kn),{...A,id:3+i*2,ht:Math.min(1,ht+lg*.3),cw:g.cw+lg*22});clwRasMesh(clwM('leg3'),clwBn(a3,q.ak),{...A,id:2+i*2,ht:Math.min(1,ht+lg*.5),cw:g.cw+lg*46})}
 // ----- arms and claws -----
 for(let i=0;i<2;i++){const q=g.C[i],th=i?.72:1;if(!q||g.out<.3)continue;const S0=J.so[i],E_=J.el[i],w=J.wr[i],a1=clwLimb(cvs(E_,S0)),a2=clwLimb(cvs(w,E_)),co=q.cold||0,Q={...A,ht:Math.max(ht,(q.ht||0)),cw:g.cw+(q.cw||0),cold:co*.6,gk:gk*(q.gk==null?1:q.gk)};
  clwRasMesh(clwM('arm1'),clwBn(a1,S0,[CLWB.arm/110,th*1.04,th*1.04]),{...Q,id:24+i*4,cold:0});clwRasMesh(clwM('arm2'),clwBn(a2,E_,[CLWB.fore/66,th*1.06,th*1.06]),{...Q,id:25+i*4});if(q.gone){clwRasMesh(clwM('stump'),clwBn(a2,w,th),{...Q,id:26+i*4,ht:.9});continue}
  const f=J.cf[i]||clwFrame(q.yaw,q.pit,q.rol),o={...Q,id:26+i*4,cold:co};if(i==0){clwRasMesh(clwM('palm'),clwBn(f,w),o);const hg=clwAt(f,w,CLWA.at.hinge);clwRasMesh(clwM('thumb'),clwBn(clwYaw(f,q.op),hg),{...o,id:27})}else{clwRasMesh(clwM('spalm'),clwBn(f,w),o);const hg=clwAt(f,w,CLWA.at.hinge2);clwRasMesh(clwM('sthumb'),clwBn(clwYaw(f,-q.op),hg),{...o,id:31})}}}
// a mesh turned over left to right (made once)
function clwFlip(k){const n=k+'~';if(CLWM[n])return CLWM[n];const m=clwM(k),P=m.P.slice(),N=m.N.slice(),T=m.T.slice(),U=m.U.slice();for(let i=0;i<m.n;i++){P[i*3+1]*=-1;N[i*3+1]*=-1}for(let t=0;t<m.m;t++){T[t*3+1]=m.T[t*3+2];T[t*3+2]=m.T[t*3+1];for(const e of[0,1]){U[t*6+2+e]=m.U[t*6+4+e];U[t*6+4+e]=m.U[t*6+2+e]}}return CLWM[n]={...m,P,N,T,U}}
// the shell: rock, observatory, dome, telescope, what still stands about, the flag. (asleep it is all one sees of her, in the waves before: clwIsleDraw)
function clwRasShell(g){const J=g.J||clwBones(g),S_=g.sh,f=J.sf,o=J.so_,A={ht:g.ht*.8,cw:(q=>q<5?0:q)((g.cw-18)*.5+(g.crack||0)),gk:g.gk==null?1:g.gk},at=p=>clwAt(f,o,p),T=CLWA.at;
 clwRasMesh(clwM('isle'),clwBn(f,o),{...A,id:40});if(!S_.bare)clwRasMesh(clwM('station'),clwBn(f,o),{...A,id:41});
 if(!S_.nodome)clwRasDome(g,J.dm,J.df,A,!S_.bare);
 if(!S_.bare&&g.sol!==0){const q=T.sol,v=g.solf||0;clwRasMesh(clwM('sol'),clwBn(clwPit(clwYaw(f,-.7),v),at([q[0],q[1],q[2]+v*3])),{...A,id:51})}
 for(const k of CLWTH)if(g.has[k]){const q=T.things[k],h=k=='mast'?0:0;clwRasMesh(clwM(k),clwBn(clwYaw(f,q[3]+h),at([q[0],q[1],q[2]])),{...A,id:44+CLWTH.indexOf(k)})}}
// the dome with its flag on top (and its telescope): in its place, or on a small pink back
function clwRasDome(g,p,d,A,scope){clwRasMesh(clwM('dome'),clwBn(d,p),{...A,id:42});if(scope)clwRasMesh(clwM('scope'),clwBn(clwPit(d,g.dm.tel.p),cv3(p,d.U,26)),{...A,id:43});const a=cv3(p,d.U,64),b=cv3(p,d.U,110);clwRasFlag(g,a,b)}
// the flag: a pole, a pennant of six pieces that waves (made anew for every frame)
let CLWFL=null;
function clwRasFlag(g,p,q){if(!CLWFL){const n=7,P=new Float32Array(3*(n*2)),N=new Float32Array(P.length),S=new Float32Array(n*2),K=new Float32Array(n*2),T=[],M=[];for(let i=0;i<n-1;i++){const a=i*2,b=a+1,c=a+2,d=a+3;T.push(a,c,b,b,c,d,a,b,c,b,d,c);M.push(9,9,9,9)}CLWFL={n:n*2,m:M.length,P,N,S,K,T:Uint16Array.from(T),M:Uint8Array.from(M),U:new Float32Array(M.length*6),R:60}}const F=CLWFL,n=7,t=g.t,w=g.flag,wd=[.94,.30,0];let c=q;for(let i=0;i<n;i++){const u=i/(n-1),h=19*(1-u*.86),b=Math.sin(t*(4+w*5)-i*1.15)*(1.5+u*6)*(.5+w*.6);if(i){const dr=(1-w)*3.2*u;c=[c[0]+wd[0]*7.2,c[1]+wd[1]*7.2,c[2]-dr]}const e=[c[0]-wd[1]*b,c[1]+wd[0]*b,c[2]+b*.3];for(const s of[0,1]){const j=(i*2+s)*3;F.P[j]=e[0]-q[0];F.P[j+1]=e[1]-q[1];F.P[j+2]=e[2]-q[2]-h*.5+(s?-h*.5:h*.5);F.N[j]=-.35+Math.cos(t*(4+w*5)-i*1.15)*.4;F.N[j+1]=.6;F.N[j+2]=.65;F.S[i*2+s]=.02+Math.cos(t*(4+w*5)-i*1.15)*.14}}clwRasMesh(F,CLWID(q),{id:52,gk:g.gk==null?1:g.gk});
 clwRod(p,q,3,7,53,g)}
const CLWIB=new Float64Array(12),CLWID=o=>{const B=CLWIB;B.fill(0);B[0]=1;B[5]=1;B[10]=1;B[3]=o[0];B[7]=o[1];B[11]=o[2];return B};
// a plain rod from a to b, w thick, of material m (one mesh, stretched)
let CLWRD={};
function clwRod(a,b,w,m,id,g){let R=CLWRD[m];if(!R){const P=[],N=[],T=[],M=[];for(const x of[0,1])for(let j=0;j<5;j++){const q=j/5*6.28319;P.push(x,Math.cos(q)*.5,Math.sin(q)*.5);N.push(0,Math.cos(q),Math.sin(q))}for(let j=0;j<5;j++){const e=(j+1)%5;T.push(j,j+5,e+5,j,e+5,e);M.push(m,m)}T.push(5,7,6,5,8,7,5,9,8);M.push(m,m,m);R=CLWRD[m]={n:10,m:M.length,P:Float32Array.from(P),N:Float32Array.from(N),S:new Float32Array(10),K:new Float32Array(10),T:Uint16Array.from(T),M:Uint8Array.from(M),U:new Float32Array(M.length*6),R:1}}const v=cvs(b,a),l=cvl(v);clwRasMesh(R,clwBn(clwLimb(v),a,[l,w,w]),{id,gk:g.gk==null?1:g.gk,sz:l})}
// her eyes: a stalk that leans, on it the ball, the pupil on the ball, a lid like a visor
function clwRasEyes(g,A){const J=g.J,Z=CLWB.eyz;for(let i=0;i<2;i++){const e=g.E[i],q=J.ey[i],s=i?-1:1;if(e.up<=0)continue;const c=q.c,lf=q.f;clwRasMesh(clwM('stalk'),clwBn(q.sf,q.o,[1.1,1.1,q.k*Z[1]]),{...A,id:32+i});clwRasMesh(clwM('ball'),clwBn(lf,c,Z[0]),{...A,id:34+i,ex:0});const pu=e.pu;clwRasMesh(clwM('pupil'),clwBn(lf,c,[Z[0],Z[0]*clwMix(.42,1.15,pu),Z[0]*clwMix(1.42,1.20,pu)]),{id:34+i,gk:0});
  // (the lid: a cap that turns about the eye's own left-right axis; half shut it looks angry, its inner end lower)
  clwRasMesh(clwM('lid'),clwBn(clwRol(clwPit(lf,-1.30+e.lid*2.5),s*(e.an==null?.30:e.an)),c,Z[0]),{...A,id:36+i,cw:0})}}
// ================= without her shell =================
// The small pink crab: p {x, y, h, a the way she looks; mv 0 … 1 how much she walks, ph how far she has walked; pit, rol; sq how flat she makes herself; E her eyes as above (ex: how far the stalks stand out); cl [left, right] {u, v, w place before her body, yaw, pit, op}; tc how far her tail is curled; dome null or {u how far on her back 0 … 1, tilt, roll, a}}
function clwRasPink(p,t){const f=clwRol(clwPit(clwFrame(p.a),p.pit||0),p.rol||0),sq=p.sq||0,O=[p.x,p.y,p.h+(1-sq)*4+Math.abs(Math.sin(p.ph*.22))*2.2*(p.mv||0)],A={gk:.35,ex:.05+(p.ex||0)},at=q=>clwAt(f,O,q),z=[1,1+sq*.06,1-sq*.28],dm=p.dome?1:0,lk=1-.36*dm;p.O=O;p.f=f;clwRasMesh(clwM('pbody'),clwBn(f,O,z),{...A,id:70});
 // the tail: four pieces, curled to one side
 {let o=at([-32,0,17*(1-sq*.3)]),q=f;for(let i=1;i<5;i++){q=clwPit(clwYaw(q,-(p.tc==null?.55:p.tc)*(i==1?.5:1)+Math.sin(t*2.6+i)*.05*(1+(p.mv||0))),i>2?-.10:-.02);clwRasMesh(clwM('tail'+i),clwBn(q,o),{...A,id:71+i});o=cv3(o,q.F,-[22,20,17,15][i-1])}}
 for(let i=0;i<6;i++){const s=i<3?1:-1,k=i%3,w=p.ph*.22+(i%2?Math.PI:0),st=(p.mv||0),H_=at([14-k*17,s*25,15*(1-sq*.35)]),u=24-k*25+Math.sin(w)*13*st,l=Math.max(0,Math.cos(w))*13*st,T0=clwAt(clwFrame(p.a),[p.x,p.y,p.h],[u,s*(56+sq*10+dm*15),l]),[kn,an]=clwBend(H_,T0,43*lk,50*lk,[f.L[0]*s*.3,f.L[1]*s*.3,1]);clwRasMesh(clwM('pleg1'),clwBn(clwLimb(cvs(kn,H_)),H_,[lk,1,1]),{...A,id:78+i});clwRasMesh(clwM('pleg2'),clwBn(clwLimb(cvs(an,kn)),kn,[lk,1,1]),{...A,id:78+i})}
 for(let i=0;i<2;i++){const c=p.cl&&p.cl[i]||{},s=i?-1:1,q=at([c.u==null?42:c.u,s*(c.v==null?27:c.v),c.w==null?15:c.w]),cf=clwPit(clwYaw(f,-s*(c.yaw==null?.25:c.yaw)),c.pit||0),m=s>0?clwM('pclaw'):clwFlip('pclaw'),n=s>0?clwM('pthumb'):clwFlip('pthumb');clwRasMesh(m,clwBn(cf,q),{...A,id:86+i});clwRasMesh(n,clwBn(clwYaw(cf,-s*(c.op==null?.3:c.op)),clwAt(cf,q,[21,-s*4,1])),{...A,id:88+i})}
 for(let i=0;i<2;i++){const e=p.E[i],s=i?-1:1,k=.62*(e.ex==null?1:e.ex),o=at([32,s*13,27*(1-sq*.25)]),sf=clwRol(clwPit(f,.10+(e.sp||0)),-s*(.20+(e.sy||0))),c=cv3(o,sf.U,52*k+9),lf=clwPit(clwYaw(f,e.ly||0),e.lp==null?-.5:e.lp),z=.86;clwRasMesh(clwM('pstalk'),clwBn(sf,o,[.8,.8,k]),{...A,id:90+i});clwRasMesh(clwM('ball'),clwBn(lf,c,z),{...A,id:92+i,ex:.2});const pu=e.pu==null?1:e.pu;clwRasMesh(clwM('pupil'),clwBn(lf,c,[z,z*clwMix(.42,1.30,pu),z*clwMix(1.42,1.36,pu)]),{id:92+i,gk:0});if(e.lid>.02)clwRasMesh(clwM('plid'),clwBn(clwRol(clwPit(lf,-1.30+e.lid*2.5),s*(e.an||0)),c,z),{...A,id:94+i,cw:0});(p.ey||(p.ey=[]))[i]=c}
 const d=p.dome;if(d){const g={t,flag:.35},q=at([clwMix(-70,-20,d.u),0,clwMix(-4,13,d.u)+(d.h||0)]);clwRasDome(g,q,clwPit(clwRol(clwYaw(f,d.a||0),d.rol||0),-(d.tilt||0)),{gk:.3},0)}}
