//# world/s5-port-4.js — Port Mortem (map 21), fourth part: containers that move: knocked off their blocks they turn over in the air, land, and shut people in; the ring round the yard's middle, the wall to the small harbour that breaks, the footbridge (for the boss of wave 20, bosses/george.js) (Dec 23, 2026)
//# Names start with prt / PRT, as in world/s5-port.js.
// A box that moves is not a prop. While it stands in a block it is one figure of that block's words ('22/33'); knocked off, the block is built again one lower and a box with the same pictures
// takes its place in the air (prtFly). It goes from one pose to another in T seconds, in an arc, turning as it goes; where it lands it becomes a piece of the view like any other and, on the
// ground, a wall for everybody. A pose: x, y the middle, f the height of its underside, a which way its long side points (radians), r how far it is rolled about its long side, p its east end raised.
// Nothing here is random where it matters: where every box comes to rest is written below, so that the ring is always shut and the way out always open (tests/suites/george.js walks it).
// Logic and pictures are apart: without a view (a headless run) the walls still come and go.

// ================= one box =================
const PRTBH={l:PRTC.L/2,w:PRTC.W/2,e:PRTC.H/2};
// how high its middle is over its underside, the way it is turned
const prtBxUp=q=>{const cr=Math.abs(Math.cos(q.r||0)),sr=Math.abs(Math.sin(q.r||0)),cp=Math.abs(Math.cos(q.p||0)),sp=Math.abs(Math.sin(q.p||0));return PRTBH.l*sp+(PRTBH.e*cr+PRTBH.w*sr)*cp};
// a point of it (s along, t across, u up, from its middle) on the map
function prtBxPt(q,h,s,t,u){const cr=Math.cos(q.r||0),sr=Math.sin(q.r||0),cp=Math.cos(q.p||0),sp=Math.sin(q.p||0),ca=Math.cos(q.a),sa=Math.sin(q.a),t1=t*cr-u*sr,u1=t*sr+u*cr,s1=s*cp-u1*sp;return[q.x+s1*ca-t1*sa,q.y+s1*sa+t1*ca,h+s*sp+u1*cp]}
const prtBxCor=q=>{const h=q.f+prtBxUp(q),C=[];for(const s of[-1,1])for(const t of[-1,1])for(const u of[-1,1])C.push(prtBxPt(q,h,s*PRTBH.l,t*PRTBH.w,u*PRTBH.e));return C};
// its underside: the beams of its floor
const prtBxBot=()=>prtTx('bx|bot',PRTC.L,PRTC.W,(q,w,h)=>{spR(q,'#3b3432',0,0,w,h);for(let x=8;x<w-6;x+=12){spR(q,'#544a44',x,3,4,h-6);spR(q,'#26211f',x+4,3,1.6,h-6)}for(const y of[0,h-4])spR(q,'#4a413c',0,y,w,4);for(const x of[w*.36,w*.58])spR(q,'#1c1816',x,0,9,h);for(let i=0;i<14;i++)spR(q,'rgba(150,84,48,.35)',prtR(i,1,130)*w*.9,prtR(i,2,130)*h*.8,6+prtR(i,3,130)*14,3)});
// its six sides at a pose, for the painter; B its pictures (prtBoxTx), dr 1: its doors at the east end
function prtBxFaces(q,B,dr){const{l,w,e}=PRTBH,h=q.f+prtBxUp(q),P=(s,t,u)=>prtBxPt(q,h,s,t,u),o=prtBxPt(q,h,0,0,0),V=(s,t,u)=>{const a=P(s,t,u);return[a[0]-o[0],a[1]-o[1],a[2]-o[2]]},F=[],f=(A,n,tx,O,U,Wd,D,Ht)=>F.push({P:A.map(p=>P(...p)),n:V(...n),col:B.dk,tex:tx,O:P(...O),Ua:pvvMul(V(...U),Wd/tx.width),Va:pvvMul(V(...D),Ht/tx.height)});
 f([[-l,-w,-e],[l,-w,-e],[l,w,-e],[-l,w,-e]],[0,0,-1],prtBxBot(),[-l,-w,-e],[1,0,0],2*l,[0,1,0],2*w);f([[-l,-w,e],[l,-w,e],[l,w,e],[-l,w,e]],[0,0,1],B.top,[-l,-w,e],[1,0,0],2*l,[0,1,0],2*w);
 f([[-l,w,-e],[l,w,-e],[l,w,e],[-l,w,e]],[0,1,0],B.side,[-l,w,e],[1,0,0],2*l,[0,0,-1],2*e);f([[l,-w,-e],[-l,-w,-e],[-l,-w,e],[l,-w,e]],[0,-1,0],B.side,[l,-w,e],[-1,0,0],2*l,[0,0,-1],2*e);
 f([[-l,-w,-e],[-l,w,-e],[-l,w,e],[-l,-w,e]],[-1,0,0],dr?B.back:B.end,[-l,-w,e],[0,1,0],2*w,[0,0,-1],2*e);f([[l,w,-e],[l,-w,-e],[l,-w,e],[l,w,e]],[1,0,0],dr?B.end:B.back,[l,w,e],[0,-1,0],2*w,[0,0,-1],2*e);return F}
const prtBxLook=b=>b.B||(b.B=prtBoxTx(b.k,b.n));
// its shadow on the ground while it is in the air: smaller and fainter the higher it is
function prtBxShade(g,q){const C=prtBxCor(q),lo=q.f,k=Math.max(.35,1-lo/520),cx=q.x,cy=q.y,H_=pvPtsHull(C.map(p=>[p[0],p[1]]));if(H_.length<3)return;g.fillStyle='rgba(12,8,16,'+(.42*k).toFixed(3)+')';g.beginPath();H_.forEach((p,i)=>{const x=cx+(p[0]-cx)*k+PVSK[0]*lo*.35,y=cy+(p[1]-cy)*k+PVSK[1]*lo*.35;i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();g.fill()}

// ================= the blocks they come off =================
// a block's standing piece, by its middle; its figures as they are now
const prtBlkAt=(R,k)=>{const c=PRTRG.B[k];return R.d.obj.find(o=>o.k=='prtstk'&&Math.hypot(o.x-c[0],o.y-c[1])<60)||null};
// the blocks of a map that cannot do their part: gone, too far off, or without the boxes that shall fall
const prtRgBad=d=>Object.keys(PRTRG.B).filter(k=>{const o=prtBlkAt({d},k);if(!o)return 1;const H=prtBlk(cmTxt(o.tx,60)),n={};for(const f of PRTRG.F)if(f[0]==k){const q=f[1]+' '+f[2];n[q]=(n[q]||0)+1}return Object.keys(n).some(q=>{const[j,b]=q.split(' ');return!(H[j]&&H[j][b]>=n[q])})});
// which box stands at row j, bay i, level z of a block, as prtStack paints it; and where its middle is
function prtBlkBox(o,j,i,z){const R=prtBlk(cmTxt(o.tx,60)||'1'),Z=prtBlkSz(R),a=(o.r||0)*Math.PI/180,sd=Math.round(o.x*1.3+o.y*.7),c=prtR(sd+j*3,i*5+z*11,60),k=c<.42?Math.floor(prtR(sd,Math.floor((j*5+i*3+z)/3),61)*PRTLN.length):Math.floor(prtR(sd+z,j*7+i,62)*PRTLN.length),s=-Z.w/2+i*(PRTC.L+PRTC.g)+PRTC.L/2,t=-Z.d/2+PRTC.W/2+j*(PRTC.W+PRTC.gw);
 return{k,n:Math.floor(prtR(sd+j,i+z*7,64)*3),dr:prtR(sd+i,j+z*3,63)<.5?1:0,x:o.x+s*Math.cos(a)-t*Math.sin(a),y:o.y+s*Math.sin(a)+t*Math.cos(a),f:z*(PRTC.H+.6),a}}
// take the top box off row j, bay i: the block's words, its piece (built again), the walls when nothing is left there. → the box
function prtBlkTake(R,k,j,i,quiet){const e=R.S[k];if(!e)return null;const L=e.H[j];if(!L||!(L[i]>0))return null;const z=--L[i],b=prtBlkBox(e.o,j,i,z);e.dirty=1;if(!z)e.gone=1;if(!quiet)prtBlkShow(R);return b}
function prtBlkShow(R){for(const k in R.S){const e=R.S[k];if(!e.dirty)continue;e.dirty=0;const tx=e.H.map(r=>r.join('')).join('/'),V=HS.PV;
  if(e.gone){e.gone=0;const Z=prtBlkSz(e.H),a=(e.o.r||0)*Math.PI/180;WL=WL.filter(w=>!(w._rg===k));for(const q of JNCBS.prtstk({tx})){const P=[[q[0],q[1]],[q[2],q[1]],[q[2],q[3]],[q[0],q[3]]].map(([s,t])=>[e.o.x+s*Math.cos(a)-t*Math.sin(a),e.o.y+s*Math.sin(a)+t*Math.cos(a)]),x0=Math.min(...P.map(p=>p[0])),x1=Math.max(...P.map(p=>p[0])),y0=Math.min(...P.map(p=>p[1])),y1=Math.max(...P.map(p=>p[1]));prtWall([[x0,y0,x1-x0,y1-y0]],k)}void Z;R.grid=1}
  if(!V||!V.PP||!hwCan())continue;const m=e.m||(e.m=V.PP.find(q=>q.v3&&q.v3.mk&&q.v3.mk.o&&q.v3.mk.o.k=='prtstk'&&Math.hypot(q.cx-e.o.x,q.cy-e.o.y)<4));if(!m)continue;
  if(!/[1-9]/.test(tx)){const i=V.PP.indexOf(m);if(i>=0)V.PP.splice(i,1);continue}const mk=m.v3.mk,M=prtStack(Object.assign({},mk,{o:Object.assign({},e.o,{tx})}));foFew(M);M.mk=mk;m.v3=M;prtPcNew(m)}}
const prtPcNew=m=>{m._pcs=null;m._phF=null;m._do=null;m._sol=null;m._dim=null};
// solid boxes [x, y, w, h] on the ground (at people's feet, as every piece's: cmFtOne); k: whose
function prtWall(B,k){for(const b of B){b.b0=[b[0],b[1],b[2],b[3]];if(HS.FT)cmFtOne(b);b._rg=k;WL.push(b)}return B}
// a box at rest on the ground: squares along its middle
function prtBxWall(q,k){const c=Math.cos(q.a),s=Math.sin(q.a),side=Math.abs(Math.sin(q.r||0))>.7,hw=side?PRTBH.e:PRTBH.w,L=PRTBH.l,B=[],flat=Math.abs(Math.sin(2*q.a));if(flat<.07){const w=Math.abs(c)>.7?L:hw,h=Math.abs(c)>.7?hw:L;B.push([q.x-w,q.y-h,w*2,h*2])}else{const n=Math.ceil(L*2/(hw*.62)),e=hw*(.98-.2*flat);for(let i=0;i<=n;i++){const u=(L-e)*(i/n*2-1);B.push([q.x+c*u-e,q.y+s*u-e,e*2,e*2])}}return prtWall(B,k)}

// ================= in the air, and down =================
// b: {k, n its line and wear, dr its doors, q its pose}; o: {to: where it comes to rest, T: seconds, arc: how high over the straight line, roll: quarter turns about its long side, spin: whole
// turns end over end, wob, dl: seconds until it starts, solid: a wall once it lies there, on: called when it lands, sink: it goes under (water h deep)}
function prtFly(R,b,o){const q=b.q,to=Object.assign({r:0,p:0},o.to);let da=to.a-q.a;while(da>Math.PI/2)da-=Math.PI;while(da<-Math.PI/2)da+=Math.PI;to.a=q.a+da;to.r=(o.roll||0)*Math.PI/2;R.F.push(Object.assign(b,{q0:Object.assign({r:0,p:0},q),q1:to,o,t:-(o.dl||0),T:o.T||.9,st:0}));return b}
function prtFlyPose(b){const u=Math.max(0,Math.min(1,b.t/b.T)),A=b.q0,B=b.q1,m=(x,y)=>x+(y-x)*u,e=u<.12?0:(u-.12)/.88,o=b.o;return{x:m(A.x,B.x),y:m(A.y,B.y),f:m(A.f,B.f)+(o.arc==null?60:o.arc)*4*u*(1-u),a:m(A.a,B.a),r:m(A.r||0,B.r)*1*(e/Math.max(u,1e-6)),p:(B.p||0)*u+Math.sin(Math.PI*u)*(o.wob==null?.22:o.wob)+(o.spin||0)*Math.PI*2*e}}
function prtBxLand(R,b){const q=b.q=Object.assign({},b.q1),o=b.o;b.st=1;b.bt=0;if(!o.quiet){sfx(o.sink?'prtsplash':'prtbang',q.x,q.y,1,.02);shk=Math.max(shk,o.sink?.15:.34);const C=prtBxCor(q),col=o.sink?['#cfe6ea','#8fb8c4','#5d8d9c']:['#8a8478','#a59e90','#6a655c'];for(let i=0;i<(LMX?10:22);i++){const a=Math.random()*6.283,v=40+Math.random()*130,p=C[i%8];pt.push({x:q.x+(p[0]-q.x)*Math.random(),y:q.y+(p[1]-q.y)*Math.random(),vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6-(o.sink?70:20),l:.4+Math.random()*.35,c:col[i%3]})}rg.push({x:q.x,y:q.y,l:.5,m:.5,r:o.sink?90:74,c:o.sink?'#bfe0e6':'#b8ae9c'});if(!o.sink)for(let i=0;i<4;i++)sk.push({x:q.x+rnd(-80,80)*Math.cos(q.a),y:q.y+rnd(-80,80)*Math.sin(q.a)+10,vx:rnd(-8,8),vy:-10-Math.random()*10,l:1.1,m:1.1})}
 if(o.sink){b.st=2;b.t=0;return}if(o.solid!==0&&q.f<20){prtBxWall(q,b.id||(b.id='box'+(++PRTBXN)));R.grid=1;prtShove(q)}R.L.push(b);prtBxStand(b);if(o.on)o.on(b)}
let PRTBXN=0;
// nobody is left standing in it
function prtShove(q){for(const p of PL.concat(zs)){if(!p||p.dead||p.hp!=null&&p.hp<=0||p.gil)continue;for(let i=0;i<4;i++)push(p,10)}}
// its place among the standing pieces (a picture that is kept, like the others'); a box on top of others: sorted by a line in front of them, so that it is painted after them
function prtBxModel(b){const q=b.q,K=pvpKit({x:q.x,y:q.y,a:0},0),C=prtBxCor(q),H_=pvPtsHull(C.map(p=>[p[0],p[1]])).map(p=>[p[0],p[1],0]),hi=Math.max(...C.map(p=>p[2]));K.F.push(...prtBxFaces(q,prtBxLook(b),b.dr));K.S.push({P:H_.map(p=>[p[0],p[1],hi]),lo:q.f});K.hide(H_,q.f,hi);return K.done(hi)}
function prtBxStand(b){const V=HS&&HS.PV;if(!V||!V.PP||!hwCan())return;const M=prtBxModel(b),[x0,y0,x1,y1]=M.bb,q=b.q;b.m={v3:M,ol:null,r:null,src:{k:'prtbox',x:q.x,y:q.y},x:x0,y:y0,w:x1-x0,h:y1-y0,y2:y1,cx:q.x,cy:q.y,fp:[[x0,y0,x1,y1]],fy:y1,mx:q.x,my:q.y};
 if(q.f>20){const y=y1+q.f*.4;b.m.ob=[[x0,y-2],[x1,y-2],[x1,y],[x0,y]];b.m.fy=y}else{const c=Math.cos(q.a),s=Math.sin(q.a),hw=Math.abs(Math.sin(q.r||0))>.7?PRTBH.e:PRTBH.w;b.m.ob=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[q.x+u*PRTBH.l*c-v*hw*s,q.y+u*PRTBH.l*s+v*hw*c])}
 let i=V.PP.findIndex(m=>m.v3&&m.v3.ov);if(i<0)i=V.PP.length;V.PP.splice(i,0,b.m);if(q.f<20)prtOnGround(g=>pvpShadow(g,M.S))}
function prtBxGone(R,b){const V=HS&&HS.PV,i=R.L.indexOf(b);if(i>=0)R.L.splice(i,1);if(V&&V.PP&&b.m){const j=V.PP.indexOf(b.m);if(j>=0)V.PP.splice(j,1)}if(b.id){WL=WL.filter(w=>w._rg!==b.id);R.grid=1}}
// painted onto the ground's picture for the rest of the run
function prtOnGround(f){try{const c=typeof BGL!='undefined'&&BGL?BGL:BG,g=c&&c.getContext&&c.getContext('2d');if(!g||!g.save)return;g.save();if(c!==BG)g.scale(BGL.k,BGL.k);try{f(g)}finally{g.restore()}}catch(e){prtSay('ground',e)}}

// ================= the ring round the yard's middle =================
// mid: the middle. per: where a player has to stand for it to begin [x0, y0, x1, y1]. in: the floor inside once it is shut, by where a big one's feet can go (corners, clockwise; no corner may point inward: geoSides takes each side as a line). B: the blocks round
// it, by their middles on the map (tools/gen/section5-port.js). F: what falls [block, row (from the north; the east wall's: from the east), bay, x, y, underside (0 ground, 56 on a box), direction
// in degrees, quarter turns, after which blow]. OUT: the wall's middle bay flying apart, the same way; a last figure of −1: into the water. gap: the hole it leaves
const PRTRG={id:'builtin-port',mid:[2300,1662],per:[1926,1396,2690,1930],in:[[1858,1470],[1986,1348],[2492,1348],[2652,1408],[2738,1572],[2752,1600],[2752,1725],[2738,1752],[2652,1916],[2492,1978],[2180,1982],[1986,1978],[1858,1854]],
 B:{WA:[1718,1302],WB:[1621,1662],WC:[1718,2022],NB:[2331,1248],SB:[2331,2076],NC:[2750,1281],SC:[2750,2043],EN:[2869,1468],EM:[2869,1662],ES:[2869,1856]},
 F:[['NB',1,0,2084,1327,0,-2,0,0],['WA',1,2,2041,1335,57,6,0,0],['NC',1,0,2580,1362,0,24,1,1],['NB',1,1,2588,1369,57,16,0,1],['EN',2,0,2726,1482,0,64,-1,2],['ES',2,0,2726,1842,0,-64,1,3],['SC',1,0,2580,1962,0,-24,0,4],['SC',2,0,2587,1955,57,-15,1,4],['SB',0,0,2084,1992,0,2,-1,5],['WC',2,2,2034,1998,57,-13,0,5],
  ['WC',1,1,1901,1938,0,45,0,6],['WB',2,1,1842,1760,0,91,1,7],['WB',0,1,1839,1565,0,88,0,7],['WB',3,1,1848,1668,57,84,0,7],['WA',3,1,1904,1388,0,-45,-1,8]],
 J:[[1974,1316,24,34],[1826,1432,34,42],[1822,1648,38,26],[1824,1836,36,34],[1968,1964,30,40],[2640,1376,30,34],[2640,1910,30,34],[2486,1300,40,34],[2486,1990,40,36],[2764,1540,26,26],[2764,1756,26,30],[1990,1996,190,34],[1990,1296,188,34]],   // (where two of them meet: nobody squeezes through)
 OUT:[[2,0,3106,1566,0,3,1],[2,0,3108,1786,0,-6,-1],[2,0,3404,1592,0,12,2,-1],[1,0,3132,1558,50,-14,0],[1,0,3414,1742,0,-14,-1,-1],[0,0,2868,1862,169,82,0],[0,0,3606,1586,0,13,3,-1]],gap:[2790,1562,158,200],water:44,
 // the police barriers on the two gangways between the piers and the moles and across the strip south of the slip, by their places on the map: they bar the way into the harbour until it is open,
 // then lie flat
 GT:[[3820,1430],[3772,1928],[3269,2158]]};
const prtRg=()=>typeof HS!='undefined'&&HS&&HS.PRG||null,prtRgOn=()=>!!prtRg();
// (HS.PRG, not HS.RG: that is the road map the Mayor and the two trucks drive by)
// made with the map (cmBuild): st 0 open, 1 shut, 2 the wall broken. In Free Play the way to the boats stands open from the start, as the campaign leaves it, and the yard's middle is free
function prtRgMake(d){if(!HS)return;HS.PRG=null;if(!d||d.id!==PRTRG.id)return;const R={d,st:0,out:0,S:{},F:[],L:[],T:[],grid:0,t:0};Object.defineProperty(HS,'PRG',{value:R,writable:true,configurable:true,enumerable:false});
 if(prtRgBad(d).length){HS.PRG=null;return}
 for(const k in PRTRG.B){const o=prtBlkAt(R,k);R.S[k]={o,H:prtBlk(cmTxt(o.tx,60)).map(r=>r.slice())};if(k=='EM')prtMine(o,k)}
 for(const[x,y]of PRTRG.GT){const o=d.obj.find(o=>o.k=='pbarr'&&Math.hypot(o.x-x,o.y-y)<40);if(!o)continue;(R.gt=R.gt||[]).push(o);const up=(o.r||0)%180!=0;for(const e of WL){const b=cmBox0(e),u=Math.abs(b[0]+b[2]/2-o.x),v=Math.abs(b[1]+b[3]/2-o.y);if((up?u<30&&v<48&&b[2]<50:u<48&&v<30&&b[3]<30)&&!e._rg)e._gt=1}}
 if(GMD!='c'){R.free=1}}
// the Workshop's list of problems says so when a block the ring needs is gone or has been moved too far
{const l0=cmLint;cmLint=function(d){const L=l0.apply(this,arguments);if(d&&d.id===PRTRG.id)for(const k of prtRgBad(d)){const[x,y]=PRTRG.B[k];L.push({lv:'warn',m:'A block of containers of the boss fight is missing here (or was moved more than 60 px, or has too few boxes): the ring can\'t shut, so George comes on foot without his monster.',x,y})}return L};cmLint.base=l0.base||l0}
// the harbour is open: the barriers fall over
function prtGates(R){if(!R.gt)return;WL=WL.filter(w=>!w._gt);R.grid=1;const V=HS.PV;if(V&&V.PP&&hwCan())for(const o of R.gt){const m=V.PP.find(q=>q.v3&&q.v3.mk&&q.v3.mk.o&&q.v3.mk.o.k=='pbarr'&&Math.hypot(q.cx-o.x,q.cy-o.y)<30);if(!m)continue;try{const mk=m.v3.mk,M=prtPv('pbarrx').m(Object.assign({},mk,{k:'pbarrx'}));if(M){M.mk=mk;m.v3=M;prtPcNew(m)}}catch(e){prtSay('gate',e)}}R.gt=null}
// the walls of a block that are in the game's list already: known by their place
function prtMine(o,k){const Z=prtBlkSz(prtBlk(cmTxt(o.tx,60))),up=(o.r||0)%180!=0,w=(up?Z.d:Z.w)/2+2,h=(up?Z.w:Z.d)/2+2;for(const e of WL){const b=cmBox0(e);if(b[0]>o.x-w&&b[1]>o.y-h&&b[0]+b[2]<o.x+w&&b[1]+b[3]<o.y+h)e._rg=k}}
// the boxes that fall after blow n (all of them, at once and in place: n null, quiet)
function prtRgFall(R,n,quiet){PRTRG.F.forEach((f,i)=>{const[k,j,b,x,y,fl,a,roll,w]=f;if(n!=null&&w!==n||R.dn&&R.dn[i])return;(R.dn=R.dn||{})[i]=1;const q=prtBlkTake(R,k,j,b,1);if(!q)return;const bx={k:q.k,n:q.n,dr:q.dr,q:{x:q.x,y:q.y,f:q.f,a:q.a,r:0,p:0}},to={x,y,f:fl,a:a*Math.PI/180};
  if(quiet){bx.q1=Object.assign({r:(roll||0)*Math.PI/2,p:0},to);bx.o={quiet:1};prtBxLand(R,bx)}else prtFly(R,bx,{to,T:.78+(fl?.12:0)+i%3*.06,arc:38+fl*.9,roll,dl:(fl?.22:0)+i%2*.05})});prtBlkShow(R)}
function prtRgShut(quiet){const R=prtRg();if(!R||R.st)return;R.st=1;if(quiet){prtRgFall(R,null,1);prtRgSeal(R);prtRgGrid(R)}}
function prtRgSeal(R){if(R.sl)return;R.sl=1;prtWall(PRTRG.J.map(b=>b.slice()),'seal');R.grid=1}
// the wall's middle bay flies apart: x, y the blow
function prtRgBreak(quiet){const R=prtRg();if(!R||R.out)return;R.out=1;prtGates(R);const e=R.S.EM,L=[];for(let j=2;j>=0;j--)while(e.H[j][0]>0){const q=prtBlkTake(R,'EM',j,0,1);if(!q)break;L.push(q)}PRTRG.OUT.forEach((f,i)=>{const q=L.shift();if(!q)return;const[,,x,y,fl,a,roll,sink]=f,w=sink===-1,bx={k:q.k,n:q.n,dr:q.dr,q:{x:q.x,y:q.y,f:q.f,a:q.a,r:0,p:0}},to={x,y,f:w?-PRTRG.water-30:fl,a:a*Math.PI/180};
  if(quiet){if(w)return;bx.q1=Object.assign({r:(roll||0)*Math.PI/2,p:0},to);bx.o={quiet:1};prtBxLand(R,bx)}else prtFly(R,bx,{to,T:w?1.15+i*.05:.95+i*.04,arc:w?170:120,roll,spin:w?.5:0,sink:w?1:0,dl:i*.03})});e.gone=1;e.dirty=1;prtBlkShow(R);prtRgGrid(R)}
function prtRgGrid(R){R.grid=0;if(typeof grid=='function'&&bl)grid()}
// ---- every frame (svTick) ----
function prtRgTick(dt){const R=prtRg();if(!R)return;R.t+=dt;if(R.free){R.free=0;prtRgBreak(1)}
 for(const b of R.F){b.t+=dt;if(b.st==0){if(b.t<0)continue;b.q=prtFlyPose(b);if(b.t>=b.T)prtBxLand(R,b)}else if(b.st==2){b.q.f-=dt*34;b.q.p=(b.q.p||0)+dt*.12;if(Math.random()<dt*16)pt.push({x:b.q.x+rnd(-60,60),y:b.q.y+rnd(-20,20),vx:rnd(-8,8),vy:-rnd(10,34),l:.5,c:Math.random()<.5?'#cfe6ea':'#9cc4ce'});if(b.t>2.6)b.st=3}}
 if(R.F.length)R.F=R.F.filter(b=>b.st==0||b.st==2);for(const b of R.T)if(b.rk>0)b.rk-=dt;if(R.grid)prtRgGrid(R)}

// ================= the footbridge over the way out =================
function prtBridge(){const V=HS&&HS.PV,R=prtRg();if(!R||R.br)return;R.br=1;const a=(R.d.areas||[]).find(q=>q.a=='prtdock'&&q.x>3700);if(!a)return;for(const S of V&&V.PRT||[]){const i=S.D.findIndex(q=>q.a===a);if(i>=0)S.D.splice(i,1)}WL.push(...[[a.x,a.y+14,a.w,a.h-28,2,'brk']]);R.grid=1;const cx=a.x+a.w/2,cy=a.y+a.h/2;R.pl=Array.from({length:26},(_,i)=>{const u=prtR(i,1,131),v=prtR(i,2,131);return{x:a.x+u*a.w,y:a.y+v*a.h,h:4,vx:20+prtR(i,3,131)*150,vy:(v-.5)*170,vh:90+prtR(i,4,131)*170,a:prtR(i,5,131)*6.28,w:(prtR(i,6,131)-.5)*14,l:26+prtR(i,7,131)*44,t:0,c:prtR(i,8,131)}});
 sfx('prtcrack',cx,cy,1);sfx('prtsplash',cx,cy,.9);shk=Math.max(shk,.4);for(let i=0;i<40;i++){const q=Math.random()*6.283,v=60+Math.random()*200;pt.push({x:cx+rnd(-40,40),y:cy+rnd(-90,90),vx:Math.cos(q)*v+40,vy:Math.sin(q)*v*.6-60,l:.5+Math.random()*.4,c:i%3?'#cfe6ea':'#8b7050'})}}
// its planks: thrown up, then afloat for a while
function prtPlanks(g,dt,pr){const R=prtRg();if(!R||!R.pl)return;for(const p of R.pl){p.t+=dt;if(p.h>-PRTRG.water||p.vh>0){p.vh-=420*dt;p.h+=p.vh*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.w*dt;if(p.h<=-PRTRG.water&&p.vh<0){p.h=-PRTRG.water;p.vh=0;p.vx*=.12;p.vy*=.12;p.w*=.06}}else{p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.w*dt}if(p.t>14)continue;const c=pr(p.x,p.y,p.h),k=1/(1-p.h/PVZ);g.save();g.globalAlpha=Math.min(1,(14-p.t)/2);g.translate(c[0],c[1]);g.rotate(p.a);g.scale(k,k);g.fillStyle='#2a1c14';g.fillRect(-p.l/2-1,-4.5,p.l+2,9);g.fillStyle=p.c<.5?'#8b7050':'#a3855c';g.fillRect(-p.l/2,-3.5,p.l,7);g.fillStyle='rgba(255,236,206,.3)';g.fillRect(-p.l/2,-3.5,p.l,1.4);g.restore()}}

PRTSEAF.push((S,g,c,t)=>{const R=prtRg();if(!R||!R.pl||S.o.id!='bay')return;const d=Math.min(.05,Math.max(0,t-(R.pt||t)));R.pt=t;prtPlanks(g,d,c.pr)});

// ================= drawing what moves =================
// the boxes in the air stand in the queue of the view's pieces (encItems, bosses/encounters.js: things drawn afresh every frame), sorted by where they are now
{const i0=encItems;encItems=function(V,g,c,Z,pr,v0,v1,v2,v3){const L=i0(V,g,c,Z,pr,v0,v1,v2,v3),R=prtRg();if(!R||!R.F.length||!hwCan())return L;
 for(const b of R.F){if(b.st==3||b.q.x<v0-200||b.q.x>v2+200||b.q.y<v1-200||b.q.y>v3+200)continue;const q=b.q,C=prtBxCor(q);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of C){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}const y=y1+Math.max(0,q.f)*.5;
  L.push({ck:{},k:'pbx',live:1,nph:1,fp:[[x0,y-3,x1,y]],fy:y,mx:q.x,my:q.y,d:G=>{const D=pvvPainter(G,c,Z,pr),W_=b.st==2;if(W_){G.save();G.globalAlpha*=Math.max(0,1-b.t/2.4)}else if(b.t>=0)prtBxShade(G,q);D.list(prtBxFaces(q,prtBxLook(b),b.dr));if(W_)G.restore()}})}return L}}
{const m0=encMake;encMake=function(d){const r=m0(d);try{prtRgMake(d)}catch(e){prtSay('ring',e);if(HS)HS.PRG=null}return r}}
{const t0=svTick;svTick=function(dt){t0(dt);try{prtRgTick(dt)}catch(e){prtSay('ring tick',e)}}}
// where a box is built the block has to say how it was made (prtBlkShow makes it again)
const prtPv=k=>(PVVPM[PRTRG.id]||{})[k]||PVVP[k];
for(const k of['prtstk','pbarr']){const E=prtPv(k),m0=E.m;E.m=v=>{const M=m0(v);if(M)M.mk=v;return M}}
// ================= sounds =================
Object.assign(SF,{
 prtbang:(t,d)=>{osc('sine',92,30,t,.55,.75,d);osc('square',146,133,t,.4,.09,d);osc('triangle',231,216,t,.7,.16,d);osc('triangle',397,374,t,.55,.1,d);noise(t,.3,.55,d,'lowpass',1500,160);noise(t+.02,.14,.2,d,'highpass',2600);return .7},
 prtsplash:(t,d)=>{noise(t,.9,.6,d,'lowpass',2600,260,.7,.02);noise(t+.05,.7,.3,d,'highpass',1800,3200,.7,.05);osc('sine',120,34,t,.4,.4,d);for(let i=0;i<5;i++)osc('sine',rnd(260,520),rnd(700,1100),t+.2+i*.09,.05,.07,d);return 1},
 prtcrack:(t,d)=>{for(let i=0;i<7;i++)noise(t+i*.05+Math.random()*.03,.05,.4,d,'bandpass',rnd(700,1900),0,2.4);osc('sine',150,50,t,.25,.4,d);noise(t+.1,.4,.25,d,'lowpass',900,200);return .6}});
