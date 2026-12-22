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
function dpWho(o){if(!o)return[CMFTY,42];if(o.mbo&&o.mbo.D)return[o.mbo.D.fy||CMFTY,(o.mbo.D.h||60)+(+o.alt||0)];const T=typeof ZT!='undefined'&&o.t!=null&&o.hp!=null&&o.pi==null?ZT[o.t]:null;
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
