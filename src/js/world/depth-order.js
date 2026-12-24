//# world/depth-order.js — Depth by height, on maps with collision at the feet: which piece is drawn over which, and what of a tall piece hangs over people
// Two rules, both for maps with "feetCollision" on (HS.FT); the other maps draw as before. (The owner's second polish pass, Dec 21.)
// ---------- pieces among each other ----------
// Pieces used to be drawn by how far south their front edge is. Two cars side by side have the same front edge give or take a pixel, so
// which one was drawn last was chance: seen from the side, the far car came out over the near one's roof, as if one sat on the other,
// and a car stood on the light pole beside it. dpOrder draws them by where the camera is: two pieces with a gap between them
// (north-south, east-west, or along a turned one's side) can only hide each other one way round, the one on the camera's side in
// front. Only pieces whose pictures can meet on the screen are compared; the rest keep the old order.
const DPO={eps:8,lean:400};   // eps: outlines that overlap by up to this still count as side by side (bumpers, mirrors, a turned car's corners)
// a piece's outline on the ground: a vehicle's body turned as it stands, else the box round its parts
function dpOut(it){const k=it.ck;if(k._do)return k._do;let P=k.v3&&k.ob||null;if(!P){let a=1e9,b=1e9,e=-1e9,f=-1e9;for(const r of it.fp){a=Math.min(a,r[0]);b=Math.min(b,r[1]);e=Math.max(e,r[2]);f=Math.max(f,r[3])}P=[[a,b],[e,b],[e,f],[a,f]]}
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}
 // its own sides' directions, when it is turned
 const ax=[];if(P.length==4){const dx=P[1][0]-P[0][0],dy=P[1][1]-P[0][1],n=Math.hypot(dx,dy)||1;if(Math.abs(dx*dy)/(n*n)>.004)ax.push([dx/n,dy/n],[-dy/n,dx/n])}
 return k._do={P,x0,y0,x1,y1,ax}}
// A before B (1: B is in front), after it (-1), or it does not matter (0), seen from the point c on the ground
function dpRel(A,B,cx,cy){let best=-DPO.eps,r=0,a=0;const at=(a0,a1,b0,b1,c)=>{const g=b0-a1>a0-b1?b0-a1:a0-b1,s=b0-a1>a0-b1?(c>=b0?1:c<=a1?-1:0):(c>=a0?-1:c<=b1?1:0);   // g: the gap; s: who is on the camera's side
  if(g>=0){if(s){if(r&&best>=0&&r!=s)a=1;r=s}else if(best<0)r=0;best=Math.max(best,g)}else if(best<0&&g>best){best=g;r=s||0}};
 at(A.x0,A.x1,B.x0,B.x1,cx);at(A.y0,A.y1,B.y0,B.y1,cy);
 for(const Q of[A,B])for(const n of Q.ax){let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const p of A.P){const v=p[0]*n[0]+p[1]*n[1];a0=Math.min(a0,v);a1=Math.max(a1,v)}for(const p of B.P){const v=p[0]*n[0]+p[1]*n[1];b0=Math.min(b0,v);b1=Math.max(b1,v)}at(a0,a1,b0,b1,cx*n[0]+cy*n[1])}
 return a?0:r}   // (two gaps that say different things: neither can hide the other)
// ---------- walls among each other ----------
// Walls used to be drawn by how far the middle of a face is from the camera. The middle of a long wall can be farther away than the end of a short one behind it, so
// partitions and house sides came out through the front wall, as slits and missing pieces of it (56 views of Main Street: 631 pairs of walls the wrong way
// round). dpWalls keeps that order where it makes no difference, and draws what stands behind a wall before that wall
const dpWBox=w=>w._dw||(w._dw={P:[[w.x0,w.y0],[w.x1,w.y0],[w.x1,w.y1],[w.x0,w.y1]],x0:w.x0,y0:w.y0,x1:w.x1,y1:w.y1,ax:[]}),DPWN=150;   // DPWN: how near two walls must be for one to reach over the other on the screen
// (two walls whose ends run into each other at a corner: the one that reaches further toward the camera is in front, of two that reach as far the one along it)
const dpWRel=(A,B,c)=>{const x=Math.max(B.x0-A.x1,A.x0-B.x1),y=Math.max(B.y0-A.y1,A.y0-B.y1);if(x>=0||y>=0||Math.min(x,y)<=-DPO.eps||c.y<Math.max(A.y1,B.y1))return dpRel(A,B,c.x,c.y);
 const d=B.y1-A.y1;return Math.abs(d)>.5?Math.sign(d):Math.sign((B.x1-B.x0)-(A.x1-A.x0))};
// DPWM: maps without "feetCollision" that get this order of walls and nothing else of this file (Dave's House, the owner's OK, Dec 22)
const DPWM=new Set(['builtin-suburb']);
function dpWalls(V,Fs,c){const G=new Map(),K=[],out=[],st=new Map();for(const f of Fs){let g=G.get(f.w);if(!g){G.set(f.w,g=[]);K.push([f.w,0])}g.push(f)}
 // (where each one's picture is on the screen: only walls whose pictures meet have to be in order)
 const px=w=>{const k=1/(1-w.H/PVZ),X_=x=>c.x+(x-c.x)*k,Y_=y=>c.y+(y-c.y)*k;return[Math.min(w.x0,X_(w.x0)),Math.min(w.y0,Y_(w.y0)),Math.max(w.x1,X_(w.x1)),Math.max(w.y1,Y_(w.y1))]};
 for(const k of K){let d=1e9;for(const f of G.get(k[0]))d=Math.min(d,f.dd);k[1]=d;k[0]._db=px(k[0])}K.sort((a,b)=>b[1]-a[1]);
 // (two pieces of one straight wall, end to end, never cover each other)
 const near=w=>w._dn||(w._dn=V.W.filter(b=>b!==w&&b.x0-w.x1<DPWN&&w.x0-b.x1<DPWN&&b.y0-w.y1<DPWN&&w.y0-b.y1<DPWN&&!(b.y0===w.y0&&b.y1===w.y1&&(b.x0>=w.x1||b.x1<=w.x0))&&!(b.x0===w.x0&&b.x1===w.x1&&(b.y0>=w.y1||b.y1<=w.y0)))),
  emit=w=>{st.set(w,1);const A=dpWBox(w),q=w._db;for(const b of near(w)){if(st.has(b)||!G.has(b))continue;const r=b._db;if(r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1]&&dpWRel(A,dpWBox(b),c)<0)emit(b)}for(const f of G.get(w))out.push(f)};
 for(const[w]of K)if(!st.has(w))emit(w);return out}
// ---------- trees among everything else ----------
// Tree crowns are drawn last, over the people. A lamp, a sign or a pole that stands in front of a tree (V.TL: the tall pieces of this frame) goes over its
// crown again, where the two meet: the Elm St sign was lost in the tree behind it. The crowns of trees in front of the piece and people in front of it stay over it
const dpBut=(g,f)=>{g.beginPath();g.rect(cam.x-2000,cam.y-2000,W+4000,H+4000);f();g.clip('evenodd')},dpPoly=(g,P)=>{P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()};   // clip: all but the shape f draws
// is B (an outline on the ground) in front of a tree (1), behind it (-1) or neither (0)? By the trunk, but the crown reaches out on all sides: north-south for what lies
// across its width, east-west for what lies beside it; where both apply, the one with the wider gap
function dpTreeRel(t,B,c){const x=t.o.x,y=t.o.y,k=t._do||(t._do=(r=>({a:{x0:x-r,y0:y-5,x1:x+r,y1:y+1},b:{x0:x-3,y0:y-r,x1:x+3,y1:y+r}}))(Math.max(8,pvTree(t).sp.width/2-3)));for(const q of[k.a,k.b])if(!q.P){q.P=[[q.x0,q.y0],[q.x1,q.y0],[q.x1,q.y1],[q.x0,q.y1]];q.ax=[]}
 const u=dpRel(k.a,B,c.x,c.y),v=dpRel(k.b,B,c.x,c.y);return u&&v&&u!=v?(Math.max(B.y0-y-1,y-5-B.y1)>=Math.max(B.x0-x-3,x-3-B.x1)?u:v):u||v}
// The walls that stand in front of a tree hide what of it is behind them: with the roof open, the crown of a tree behind a shop hung over the inside of its
// back wall. Outlines on the screen of the ones that its crown meets (of a doorway or a glass wall the solid strip along the top; a wall hides nothing once it is two thirds faded, as with people)
function dpTreeWalls(V,c,pr,t){const x=t.o.x,y=t.o.y,L=t._wl||(t._wl=V.W.filter(w=>!PVLOW[w.s]&&w.y1>y-24&&w.y0<y+150&&w.x1>x-120&&w.x0<x+120));if(!L.length)return null;
 const q=pvTree(t),a=t.cx,b=t.cy,e=a+q.sp.width,f=b+q.sp.height;let O=null;for(const w of L){if(w.al!=null&&w.al<.66)continue;const o=dpWBox(w);if(dpTreeRel(t,o,c)<=0)continue;
  const h=w.H||PVH,P=pvPtsHull(o.P.flatMap(p=>[pr(p[0],p[1],w.walk?w.dh||h*.8:/glass|bars/.test(w.s)?h*.84:0),pr(p[0],p[1],h)]));let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}if(x0<e&&x1>a&&y0<f&&y1>b)(O=O||[]).push(P)}
 return O}
function dpTrees(V,g,c,TV,EN){const L=V.TL;if(!L||!L.length)return;const C=[];for(const t of TV){const q=t.fr&&pvTree(t);if(!q)continue;C.push({x0:t.cx,y0:t.cy,x1:t.cx+q.sp.width,y1:t.cy+q.sp.height,pine:pvPine(t.o.k),t,wh:t.wh})}
 const shape=q=>{const mx=(q.x0+q.x1)/2,my=(q.y0+q.y1)/2;if(q.pine){g.moveTo(mx,q.y0);g.lineTo(q.x1,q.y1);g.lineTo(q.x0,q.y1);g.closePath()}else{const r=(q.x1-q.x0)/2;g.moveTo(mx+r,my);g.arc(mx,my,r,0,Math.PI*2)}};
 for(const p of L){const B=p.B;let bk=null,fr=null;for(const q of C){if(B[0]>=q.x1||B[2]<=q.x0||B[1]>=q.y1||B[3]<=q.y0)continue;if(dpTreeRel(q.t,dpOut(p),c)>0)(bk=bk||[]).push(q);else(fr=fr||[]).push(q)}
  if(!bk)continue;const y1=dpOut(p).y1;g.save();try{g.beginPath();for(const q of bk)shape(q);g.clip();for(const q of bk)if(q.wh)for(const f of q.wh)dpBut(g,()=>dpPoly(g,f));if(fr)for(const q of fr)dpBut(g,()=>shape(q));
   for(const e of EN)if(e.y>y1&&e.x+16>B[0]&&e.x-16<B[2]&&e.y>B[1]&&e.y-48<B[3])dpBut(g,()=>g.rect(e.x-16,e.y-48,32,52));p.dr()}finally{g.restore()}}}
// the frame's pieces L in drawing order (in place), seen from c
function dpOrder(L,c){L.sort((a,b)=>a.fy-b.fy||Math.abs(b.mx-c.x)-Math.abs(a.mx-c.x));const n=L.length;if(n<2)return L;const B=[];
 for(let i=0;i<n;i++){const it=L[i],o=dpOut(it),h=Math.min(DPO.lean,Math.max(20,pvItH(it))),s=1/(1-h/1000),X=x=>c.x+(x-c.x)*s,Y=y=>c.y+(y-c.y)*s;
  B.push({i,o,a:Math.min(o.x0,X(o.x0)),b:Math.min(o.y0,Y(o.y0)),e:Math.max(o.x1,X(o.x1)),f:Math.max(o.y1,Y(o.y1)),p:null,d:0})}
 const S=B.slice().sort((p,q)=>p.a-q.a);
 for(let i=0;i<n;i++){const p=S[i];for(let j=i+1;j<n&&S[j].a<p.e;j++){const q=S[j];if(q.b>=p.f||q.f<=p.b)continue;const r=dpRel(p.o,q.o,c.x,c.y);if(r>0)(q.p||(q.p=[])).push(p);else if(r<0)(p.p||(p.p=[])).push(q)}}
 // the old order, but whatever must be under a piece goes first
 const R=[],put=p=>{if(p.d)return;p.d=1;if(p.p){if(p.p.length>1)p.p.sort((a,b)=>a.i-b.i);for(const q of p.p)put(q)}R.push(L[p.i])};for(const p of B)put(p);
 for(let i=0;i<n;i++)L[i]=R[i];return L}

// ---------- how far a parked vehicle leans ----------
// A thing's top moves away from the middle of the view, the more the farther off to the side it stands. In a row of cars 50 px apart that
// put every roof over the next car's side once the player was far enough to the left or right: the row looked tilted into itself. A road vehicle
// therefore leans sideways only as much as one DPV.r px from the middle does; from there on it looks the same however far away the
// player goes, so neighbours keep their distance. Forward and back, and everything else, lean as before. (Semi-trailers are left out: they
// stand against the dock walls and must move with them.)
const DPV={r:190,k:new Set(['sedan','hatch','suv','van','pickup','camper','police','taxi','limo','hearse','amb','fire','bus','bus2','cbus'])};
// a piece's middle, if it is such a vehicle; else null
function dpLim(m){if(m._dl!==undefined)return m._dl;const o=m.src,k=o&&(o.veh||o.k);return m._dl=m.v3&&k&&DPV.k.has(k)?m.cx:null}
// where such a vehicle at x is seen from when the view's point is c, and that point's projection
function dpEye(x,c){const d=c.x-x;return Math.abs(d)<=DPV.r?c:{x:x+(d>0?DPV.r:-DPV.r),y:c.y}}
function dpPr(c,Z){return(x,y,h)=>{const s=1/(1-h/Z);return[c.x+(x-c.x)*s,c.y+(y-c.y)*s]}}
// the projection for a part whose vehicle stands at lx (null: any other piece), this frame
function dpPart(lx){if(lx==null||!PVPHF_.c)return PVPHF_.pr;const e=dpEye(lx,PVPHF_.c);return e===PVPHF_.c?PVPHF_.pr:dpPr(e,PVPHF_.Z)}

// ---------- tall pieces and people ----------
// People are flat pictures as tall on the screen wherever they stand; a lamp post near the bottom of the screen is seen almost from
// above and rises only a few pixels there. So someone in front of it covered its lamp and looked taller than it. What hangs higher
// than someone's head is always nearer the camera than they are, whichever side of the pole they stand on: a lamp's head and arm, a
// sign's face, a backboard, an exit sign over a door, and the part of a thin pole above head height are always over them. Below that
// (the pole's foot, a cabinet, a car) it goes by where their feet are, as before.
// DPH.k: a part counts as hanging when its underside is at least this share of the person's height up; thin: a pole up to this wide (px) is cut at
// head height; hi: a part lower than this never hangs over anyone; grow: how much a boss's reach adds to where it looks
const DPH={k:.74,thin:9,hi:58};
// who (a player, a zombie, a boss; null: a player's size): how far their feet are below their middle and how tall they are drawn, px
function dpWho(o){if(!o)return[CMFTY,42];if(o.wf)return[o.wf[0],o.wf[1]+(+o.alt||0)];if(o.mbo&&o.mbo.D)return[o.mbo.D.fy||CMFTY,(o.mbo.D.h||60)+(+o.alt||0)];const T=typeof ZT!='undefined'&&o.t!=null&&o.hp!=null&&o.pi==null?ZT[o.t]:null;
 if(!T)return[CMFTY,42];if(T.sv){const h=64*(typeof SVK=='number'?SVK:1)*(o.ci==18&&typeof QBK=='number'?QBK:1)/1.6;return[h*.45,h+(+o.alt||0)]}
 if(typeof zFeet!='function')return[CMFTY,42];const F=zFeet(o),k=o.mbc?o.mbc.sz||1:o.mbk?o.mbk.sz||1:1;return[(F[0]-o.y-12)*k+12,F[1]*k+(+o.alt||0)]}
// how high up (in the map's height units) someone S px tall reaches, in the middle of the view
function dpHead(S){return 1000*S/(PVK+S)}
// can a part (pvHideParts, perspective-models.js) hang over someone?
function dpHangs(e){return e.hi>=DPH.hi&&(e.lo>=DPH.hi*.8||!!e.thin)}
// the outline on the screen of what of a part hangs over someone who reaches Hc up; null: nothing
function dpOver(e,Hc){if(e.lo>=Hc*DPH.k)return e.hull();if(!e.thin||e.hi<=Hc+3)return null;const k=Math.round(Hc/6);let m=e._ov;if(!m)m=e._ov=new Map();let q=m.get(k);if(!q){q={Q:e.cut(k*6),f:-1,h:null};m.set(k,q)}if(!q.Q)return null;
 if(q.f!==PVPHF_.n){q.f=PVPHF_.n;const pr=dpPart(e.lx);q.h=pvPtsHull(q.Q.map(p=>pr(p[0],p[1],p[2])))}return q.h}
// a hanging part's box on the screen, worked out once a frame
function dpBox(e){if(e._bf!==PVPHF_.n){e._bf=PVPHF_.n;const P=e.hull();let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of P||[]){a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);d=Math.max(d,p[1])}e._bb=[a,b,c,d]}return e._bb}
// ---------- a tall piece's arms over the things below them ----------
// dpOrder puts a piece as a whole in front of another. A parking lot's light reaches out sideways: with a pickup in the stall next to it, between the pole and the
// camera, the pickup was drawn over the lamp that hangs above its bed (the owner, Dec 22). What is higher up is always nearer the camera: right after a
// piece is drawn (it; B: where its picture can be), the parts of the tall ones already drawn (V.TL) that are higher than all of it go over it again
function dpAbove(V,g,it,B){const h=it.k[0]=='b'?100:pvItH(it);for(const t of V.TL){if(t.ck===it.ck||t.B[0]>B[2]||t.B[2]<B[0]||t.B[1]>B[3]||t.B[3]<B[1]||pvItH(t.it)<=h+8)continue;
  let L=null;for(const e of pvHideParts(V,t.it)){if(e.hi<=h+3)continue;const q=dpBox(e);if(q[0]>B[2]||q[2]<B[0]||q[1]>B[3]||q[3]<B[1])continue;const o=dpOver(e,h);if(o&&o.length>2)(L=L||[]).push(o)}
  if(!L)continue;g.save();try{t.no();g.beginPath();g.rect(B[0]-1,B[1]-1,B[2]-B[0]+2,B[3]-B[1]+2);g.clip();g.beginPath();for(const o of L)dpPoly(g,o);g.clip();t.dr()}catch(e){}finally{g.restore()}}}
// the solid parts of an upright picture as a few boxes [x0,x1,row0,row1]: rows whose solid stretches line up go together
function dpRects(tex,max=14){const w=tex.width,h=tex.height;let D;try{D=tex.getContext('2d').getImageData(0,0,w,h).data}catch(e){return[[0,w,0,h]]}const G=[],out=[];let cur=[];
 for(let y=0;y<=h;y++){const R=[];if(y<h){let a=-1,l=-9;for(let x=0;x<w;x++)if(D[(y*w+x)*4+3]>90){if(a<0)a=x;else if(x-l>3){R.push([a,l+1]);a=x}l=x}if(a>=0)R.push([a,l+1])}
  if(cur.length==R.length&&R.length&&R.every((r,i)=>Math.abs(r[0]-cur[i][0])<4&&Math.abs(r[1]-cur[i][1])<4)){for(let i=0;i<R.length;i++){cur[i][0]=Math.min(cur[i][0],R[i][0]);cur[i][1]=Math.max(cur[i][1],R[i][1]);cur[i][3]=y+1}continue}
  G.push(...cur);cur=R.map(r=>[r[0],r[1],y,y+1])}
 for(const g of G)if((g[1]-g[0])*(g[3]-g[2])>=4)out.push(g);return out.sort((p,q)=>(q[1]-q[0])*(q[3]-q[2])-(p[1]-p[0])*(p[3]-p[2])).slice(0,max)}
// open frames (a model's over: a bike rack, a goal's net, a shopping cart): their bars are too many to cut people by one at a time. The piece's own
// picture is drawn again over whoever stands behind it, only where they are, so they show through every gap. (Called right after they are drawn.)
function dpOverDraw(x,y,who){const V=HS&&HS.PV;if(!V||!V.OVR||!V.OVR.length||!X||V.z)return;const o=dpWho(who),F=y+o[0],cx=cam.x+W/2,hw=o[1]>60?o[1]*.7:20,bx0=x-hw,bx1=x+hw,by0=F-o[1]-5,by1=F+4;let rf;
 for(const e of V.OVR){if(e.B[0]>bx1||e.B[2]<bx0||e.B[1]>by1||e.B[3]<by0||!ftFront(e.x0,e.y0,e.x1,e.y1,x,F,cx))continue;if(rf===undefined)rf=V.R.find(r=>!r.op&&r.F.in(x,y))||null;if(e.rf!==rf)continue;
  X.save();try{X.beginPath();X.rect(bx0,by0,bx1-bx0,by1-by0);X.clip();e.dr()}finally{X.restore()}}}
