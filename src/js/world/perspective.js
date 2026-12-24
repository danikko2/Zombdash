//# world/perspective.js — The 2.5D view (a map's "perspective": true): walls, roofs and trees stand up toward the camera
// ---------- the 2.5D view ----------
// The owner liked how Zombville General's level below gives the map depth and asked for Dave's House to stand up too (Nov 2026).
// The camera hangs over the middle of the screen: anything h px tall is drawn pushed out from the middle by 1/(1-h/PVZ), so the
// walls show the faces that look at the middle of the screen, roofs rise over the houses and trees lean out from their feet.
// Nothing changes for walking, shooting or zombies: this is only how the map is drawn.
//  - walls: every wall stands PVH px tall (the low stone and low concrete walls stay low): siding outside a house (its roof's siding), paint
//    inside (a touch of the room's floor colour) with a baseboard, framed windows, a lintel over each doorway, panelled garage doors
//  - roofs (the Roof special feature; one with the look 'none' draws nothing: it only makes its walls indoor walls, as over
//    Zombville General): a hip roof over the box, or an L when a corner is cut out of it, in pixel-art shingle tabs
//    with flat lines along the hips and ridges and a dark line in the valley. A roof fades away as a player comes within a few tiles and is gone
//    once they are inside, and the room lights under it only show while it is lifted. The Chimney feature stands on a roof.
//  - trees (forest oaks and pines, yard oaks) are left out of the painted map and drawn each frame, leaning out from their feet
//    (the forest ones over a shaded copy, for the lower boughs). Their shadows and the houses' are painted into the map instead,
//    falling east, away from a low western sun.
// The camera is tilted (the owner's mock-up, Nov 2026): the point everything rises away from sits PVK px below the middle of the screen,
// so walls and furniture show the faces looking south, as if seen from above and in front. Inside a house, its walls south of the player and
// near them are see-through, so the player stays in view behind them. Furniture, TVs, French doors and benches stand up after the walls
// (perspective-models.js, perspective-bench.js), so a wall never covers what stands in front of it.
// functions only: cmBuild calls pvMake during the first map build at boot (cmPaint calls pvBake); world-and-hud.js calls pvDraw
const PVSEE=.22,PVCUT=120;
// a wall going see-through or back eases there (Dec 12, the owner: they snapped): its alpha follows its target with this time constant (s)
const PVWF={t:.09};   // a see-through wall's alpha outside (behind a north wall)
const PVZ=1000,PVH=100,PVK=480,PVLOW={lowstone:22,lowconcrete:28,partition:60,fence:58,barricade:52,sglass:78,sgdoor:78},PVTREE=new Set(['foak','fpine','oak','oak_b','maple','birch','willow']),PVTREEO={},PVSK=[.95,-.12];
const pvOpt=(L,k,i)=>(L.find(q=>q[0]===k)||L[0])[i];
// a #rrggbb colour lighter or darker (f above 1 goes toward white), as rgb()
function pvSh(hex,f){const n=parseInt(String(hex).slice(1),16)||0;let r=n>>16,g=n>>8&255,b=n&255;const t=f>1?f-1:0;f=Math.min(f,1);r=r*f+(255-r*f)*t;g=g*f+(255-g*f)*t;b=b*f+(255-b*f)*t;return'rgb('+(r|0)+','+(g|0)+','+(b|0)+')'}
function pvMix(a,b,k){const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16),c=i=>Math.round(((A>>i)&255)*(1-k)+((B>>i)&255)*k);return'#'+((1<<24)+(c(16)<<16)+(c(8)<<8)+c(0)).toString(16).slice(1)}
// how a face is lit by the low western sun: faces looking west brightest, east darkest
function pvLit(nx,ny){return nx<-.5?1.08:ny>.5?.96:ny<-.5?.82:.74}
function pvHash(a,b,c){let x=(a*73856093)^(b*19349663)^(c*83492791);x=Math.imul(x^(x>>>13),1274126177);return((x^(x>>>16))>>>0)/4294967296}

// ----- roofs -----
// a roof's footprint (the walls' outer edges): its box, less the cut corner; in(x,y,m) with a margin
function pvFoot(f){const o=f.o||{},cut=['tl','tr','bl','br'].includes(o.cut)?o.cut:'',cw=cut?cl(+o.cw||0,0,f.w-24):0,ch=cut?cl(+o.ch||0,0,f.h-24):0;
const x0=f.x,y0=f.y,x1=f.x+f.w,y1=f.y+f.h,C=cut&&cw>0&&ch>0?[cut[1]=='l'?x0:x1-cw,cut[0]=='t'?y0:y1-ch,cut[1]=='l'?x0+cw:x1,cut[0]=='t'?y0+ch:y1]:null;
const RS=!C?[[x0,y0,x1,y1]]:C[1]==y0?[[x0,C[3],x1,y1],[C[0]==x0?C[2]:x0,y0,C[0]==x0?x1:C[0],C[3]]]:[[x0,y0,x1,C[1]],[C[0]==x0?C[2]:x0,C[1],C[0]==x0?x1:C[0],y1]];
return{x0,y0,x1,y1,C,RS,in(x,y,m=0){return x>x0-m&&x<x1+m&&y>y0-m&&y<y1+m&&!(C&&x>C[0]+m&&x<C[2]-m&&y>C[1]+m&&y<C[3]-m)},d(x,y){let d=1e9;for(const[a,b,c,e]of RS)d=Math.min(d,Math.hypot(Math.max(a-x,0,x-c),Math.max(b-y,0,y-e)));return d}}}
// the roof's faces: each an outline in plan (x,y) with its height at each corner, the way down its slope n (world), and its tabs
// (built in a frame where any cut corner is the bottom right, then mirrored into place)
function pvRoof(f){const o=f.o||{},OV=16,HE=+o.h>20?cl(+o.h,20,240):PVH,pitch=cl((+o.p||42)/100,.15,1),F=pvFoot(f),cut=F.C?o.cut:'',fx=cut&&cut[1]=='l',fy=cut&&cut[0]=='t';
// a flat roof (v 'flat'): a parapet, rooftop units, or an open canopy (perspective-flatroof.js)
if(o.v=='flat'&&typeof pvFlatRoof=='function')return pvFlatRoof(f,F,HE);
const X0=F.x0-OV,Y0=F.y0-OV,X1=F.x1+OV,Y1=F.y1+OV,mx=x=>fx?X0+X1-x:x,my=y=>fy?Y0+Y1-y:y,W_=X1-X0,H_=Y1-Y0;
// faces in the local frame: points [x,y], o = a point on the eave, u along the eave, n up the slope (local)
const FC=[],face=(pts,o,u,n)=>FC.push({pts,o,u,n}),A=[X0,Y0],B=[X1,Y0],C_=[X1,Y1],D=[X0,Y1];let VL=[];
if(F.C){const cw=F.C[2]-F.C[0],ch=F.C[3]-F.C[1],Cy=Y1-ch,Dx=X1-cw,hd=(Cy-Y0)/2,hw=(Dx-X0)/2,P1=[X1,Cy],P2=[Dx,Cy],P3=[Dx,Y1],P4=[X0,Y1];
 const Rw=[X0+hd,Y0+hd],Re=[X1-hd,Y0+hd],V=[Dx-hw,Cy-hw],Ws=[Dx-hw,Y1-hw];
 face([A,B,Re,Rw],A,[1,0],[0,1]);face([B,P1,Re],B,[0,1],[-1,0]);face([P1,P2,V,Rw,Re],P2,[1,0],[0,-1]);face([P2,P3,Ws,V],P2,[0,1],[-1,0]);face([P3,P4,Ws],P4,[1,0],[0,-1]);face([P4,Ws,V,Rw,A],A,[0,1],[1,0]);VL=[[P2,V]]}
else if(W_>=H_){const R1=[X0+H_/2,(Y0+Y1)/2],R2=[X1-H_/2,(Y0+Y1)/2];face([A,B,R2,R1],A,[1,0],[0,1]);face([C_,D,R1,R2],D,[1,0],[0,-1]);face([D,A,R1],A,[0,1],[1,0]);face([B,C_,R2],B,[0,1],[-1,0])}
else{const R1=[(X0+X1)/2,Y0+W_/2],R2=[(X0+X1)/2,Y1-W_/2];face([A,B,R1],A,[1,0],[0,1]);face([C_,D,R2],D,[1,0],[0,-1]);face([D,A,R1,R2],A,[0,1],[1,0]);face([B,C_,R2,R1],B,[0,1],[-1,0])}
const W3=(x,y,h)=>[mx(x),my(y),h],STEP=9,TAB=16,faces=[];
FC.forEach(q=>{const hAt=(x,y)=>HE+pitch*((x-q.o[0])*q.n[0]+(y-q.o[1])*q.n[1]),P=q.pts.map(p=>W3(p[0],p[1],hAt(p[0],p[1])));
 const du=q.pts.map(p=>(p[0]-q.o[0])*q.u[0]+(p[1]-q.o[1])*q.u[1]),dd=q.pts.map(p=>(p[0]-q.o[0])*q.n[0]+(p[1]-q.o[1])*q.n[1]),u0=Math.min(...du)-TAB,u1=Math.max(...du)+TAB,dm=Math.max(...dd);
 const n=[q.n[0]*(fx?-1:1),q.n[1]*(fy?-1:1)];faces.push({P,L:pvLit(n[0],n[1]),o:[mx(q.o[0]),my(q.o[1])],u:[q.u[0]*(fx?-1:1),q.u[1]*(fy?-1:1)],n,u0,u1,dm})});
// the eaves (both ends at the eave height), the hips and ridges, the valleys
const E=[],HP=[],seen=new Set(),VW=VL.map(v=>v.map(p=>[mx(p[0]),my(p[1])]));
for(const q of faces)q.P.forEach((p,i)=>{const r=q.P[(i+1)%q.P.length];if(Math.abs(p[2]-HE)<.01&&Math.abs(r[2]-HE)<.01){E.push([p,r,q.L]);return}const k=[p,r].map(v=>v[0].toFixed(1)+','+v[1].toFixed(1)).sort().join('|');if(seen.has(k))return;seen.add(k);
 const vl=VW.some(v=>Math.hypot(v[0][0]-p[0],v[0][1]-p[1])+Math.hypot(v[1][0]-r[0],v[1][1]-r[1])<1||Math.hypot(v[0][0]-r[0],v[0][1]-r[1])+Math.hypot(v[1][0]-p[0],v[1][1]-p[1])<1);HP.push([p,r,vl])});
return{f,F,faces,E,HP,nv:o.v=='none',col:pvOpt(PVRC,o.c,2),sid:pvOpt(PVSD,o.s,2),trim:pvOpt(PVSD,o.s,3),bk:o.s=='brick',rb:o.s=='metal',a:1,bb:[X0,Y0,X1,Y1],pitch,STEP,TAB,tex:null,he:HE,op:!!+o.open}}
// the roof seen straight down, painted once, in pixel art (the owner picked "pixel tabs", Nov 2026): rows of even tabs, each row
// half a tab along from the last, a light line along the top of each row and a dark one under it, dark gaps between tabs and only
// a few tabs a shade lighter or darker; three shades a face, in its light. The ridges and hips are flat lines with a light middle,
// the valleys dark lines. Each frame draws it course by course, raised, without smoothing (see pvFrame).
function pvRoofTex(r){if(r.tex)return r.tex;const[x0,y0,x1,y1]=r.bb,w=Math.ceil(x1-x0)+4,h=Math.ceil(y1-y0)+4,cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');
r.tex={cv,x0:x0-2,y0:y0-2,w,h};if(!g||!g.save)return r.tex;g.translate(2-x0,2-y0);const S=r.STEP,T=r.TAB,R=Math.round;
for(const q of r.faces){const at=(u,d)=>[q.o[0]+q.u[0]*u+q.n[0]*d,q.o[1]+q.u[1]*u+q.n[1]*d],band=(ua,ub,da,db,c)=>{const A=at(ua,da),B=at(ub,da),C=at(ub,db),D=at(ua,db);g.fillStyle=c;g.beginPath();g.moveTo(R(A[0]),R(A[1]));g.lineTo(R(B[0]),R(B[1]));g.lineTo(R(C[0]),R(C[1]));g.lineTo(R(D[0]),R(D[1]));g.closePath();g.fill()};
 const L=q.L,dk=pvSh(r.col,L*.62),md=pvSh(r.col,L*.86),bs=pvSh(r.col,L),lt=pvSh(r.col,L*1.12);g.save();g.beginPath();g.moveTo(q.P[0][0],q.P[0][1]);for(const p of q.P)g.lineTo(p[0],p[1]);g.closePath();g.fillStyle=md;g.fill();g.clip();
 for(let k=0,d=0;d<q.dm;k++,d+=S){band(q.u0,q.u1,d,d+S,bs);band(q.u0,q.u1,d+S-2,d+S,dk);band(q.u0,q.u1,d,d+1,lt);
  for(let i=0,u=q.u0-(k%2)*T/2;u<q.u1;i++,u+=T){const v=pvHash(i,k,7);if(v<.12)band(u+2,u+T,d+1,d+S-2,md);else if(v>.9)band(u+2,u+T,d+1,d+S-2,lt);band(u,u+2,d,d+S-1,dk)}}
 g.restore()}
g.lineCap='square';for(const[p,s,vl]of r.HP){g.beginPath();g.moveTo(R(p[0]),R(p[1]));g.lineTo(R(s[0]),R(s[1]));if(vl){g.strokeStyle=pvSh(r.col,.45);g.lineWidth=3;g.stroke();continue}
 g.strokeStyle=pvSh(r.col,.42);g.lineWidth=6;g.stroke();g.strokeStyle=pvSh(r.col,1.05);g.lineWidth=3;g.stroke();g.strokeStyle=pvSh(r.col,1.25);g.lineWidth=1;g.stroke()}
return r.tex}

// the siding a window or a door sits in: its wall was the colour the roof says, a pale panel in a dark house (Dec 21, FT maps). The nearest coloured wall in the same line that it touches, else null
function pvSideCol(WS,w){const hz=w.w>=w.h;let q=w;for(let k=0;k<3&&q;k++){let n=null;for(const e of WS){if(e===w||e===q||(e.w>=e.h)!==hz||Math.abs(hz?e.y-w.y:e.x-w.x)>1)continue;const g=hz?Math.max(e.x-(q.x+q.w),q.x-(e.x+e.w)):Math.max(e.y-(q.y+q.h),q.y-(e.y+e.h));if(g>7)continue;if(e.c&&/^(siding|wood|plank)$/.test(e.s))return e.c;n=n||e}q=n}return null}
// ----- building the view for a map -----
function pvMake(d){if(!d||!d.pv)return null;const F=d.feats||[],R=F.filter(f=>f.f=='roof'&&f.w>40&&f.h>40).map(pvRoof),RT=F.filter(f=>f.f=='rtu'&&f.w>0&&f.h>0),CH=F.filter(f=>f.f=='chimney'&&f.w>0&&f.h>0).map(f=>({x:f.x,y:f.y,w:f.w,h:f.h,R:R.find(r=>r.F.in(f.x+f.w/2,f.y+f.h/2))}));
for(const r of R)if(r.flat)r.RT=RT.filter(f=>r.F.in(f.x+f.w/2,f.y+f.h/2));   // a flat roof's rooftop units (perspective-flatroof.js)
const roofAt=(x,y,m)=>R.find(r=>!r.op&&r.F.in(x,y,m)),floors=(d.areas||[]).filter(a=>a.a=='floor');
// the walls that stand up, and their four sides: which look out of a house (siding) and which into a room (paint)
const W_=[];for(const w of d.walls||[]){const s=CMWI[w.s]||CMWI.wall;if(!(w.w>0&&w.h>0)||s.hid)continue;const H=PVLOW[w.s]||PVH,x0=w.x,y0=w.y,x1=w.x+w.w,y1=w.y+w.h,r=roofAt((x0+x1)/2,(y0+y1)/2,12),nbc=d.ft&&/^(window|sdoor|garage|rollup)/.test(w.s)?pvSideCol(d.walls,w):null;
 const S=[[x0,y0,x0,y1,-1,0],[x1,y0,x1,y1,1,0],[x0,y0,x1,y0,0,-1],[x0,y1,x1,y1,0,1]].map(([ax,ay,bx,by,nx,ny])=>{const mx=(ax+bx)/2+nx*10,my=(ay+by)/2+ny*10,out=!roofAt(mx,my,0);let room=null;if(!out)for(const a of floors)if(mx>=a.x&&mx<a.x+a.w&&my>=a.y&&my<a.y+a.h)room=a;
  return{ax,ay,bx,by,nx,ny,out,wc:w.c,col:out?(w.c&&/^(siding|wood|plank)$/.test(w.s)?w.c:nbc||(r?r.sid:PVLOW[w.s]?(/stone/.test(w.s)?'#8a867c':'#a9a59c'):'#c8beb0')):pvMix('#e9dfcc',room&&room.c?room.c:'#e9dfcc',.28),trim:r?r.trim:'#eeeeee',bk:!!(out&&r&&r.bk),rb:!!(out&&r&&r.rb)}});
 W_.push({w,s:w.s,walk:!!s.walk,H,x0,y0,x1,y1,S,c:w.c,rf:r||null,lg:PVWLONG.has(d.id)&&Math.max(w.w,w.h)>480})}
// the trees that lean: forest trees get a shaded lower copy
// in a fixed order (drawn in it every frame, so none pops over another as the camera moves): smaller crowns first, so a big
// tree's crown always covers a small one's; then from the top of the map down
const T=d.obj.filter(o=>!o.veh&&!o.dc&&!o.fx&&pvIsTree(o,d)).map(o=>({o,fr:pvFr(o.k),r:pvTreeR(o)})).sort((a,b)=>a.r-b.r||a.o.y-b.o.y||a.o.x-b.o.x);
// room lights under a roof show only as the roof lifts
const LT=HS.LT&&HS.LT.L?HS.LT.L.filter(q=>!q.face).map(q=>({q,i:q.i,r:roofAt(q.x,q.y,0)})).filter(q=>q.r&&q.r.nv!==true):[];if(pvNew()){for(const q of LT){q.q.rf=q.r;q.q.ri=q.i}if(LT.length&&HS.LT)HS.LT.K=null}   // rf, ri: its roof and its own strength (kit-lighting.js bakes it apart); face: a light on a standing wall, placed on the screen each frame (s2-graveyard.js gydFaceLt), is under no roof
// where two wall pieces meet (end to end, or one ending against another) the end face is hidden inside the other: it is not drawn
// (a doorway's sides, its jambs, stay; so do the long faces, even where another wall butts into their middle)
for(const w of W_)w.S=w.S.filter(s=>{if(Math.hypot(s.bx-s.ax,s.by-s.ay)>Math.min(w.x1-w.x0,w.y1-w.y0)+.01)return true;const mx=(s.ax+s.bx)/2+s.nx*.6,my=(s.ay+s.by)/2+s.ny*.6;return !W_.some(o=>o!==w&&!o.walk&&mx>o.x0-.01&&mx<o.x1+.01&&my>o.y0-.01&&my<o.y1+.01)});
// the raised furniture and cars (perspective-props.js, perspective-models.js), each with the roof over it; French doors; wood fences
const PP=typeof pvPropsTake=='function'?pvPropsTake(roofAt,W_):[],FD=typeof pvFrench=='function'?pvFrench(W_,roofAt):[],FN=typeof pvFenceTake=='function'?pvFenceTake():[];
// the elevators (kit-hospital.js 'elev' areas): fronts with their doors (perspective-models.js)
const EL=HS.CX&&HS.CX.A?HS.CX.A.filter(it=>it.o&&it.o.a=='elev').map(it=>({o:it.o})):[];
return{R,CH,W:W_,T,LT,PP,FD,FN,EL}}
// painted into the map while it is built (cmPaint, after the ground pieces): the trees' and the houses' shadows, falling east;
// not on the houses themselves
function pvBake(g,d){if(!d.pv||typeof document=='undefined'||!document.createElement)return;try{
const R=(d.feats||[]).filter(f=>f.f=='roof'&&f.w>40&&f.h>40&&!(f.o&&f.o.v=='none')).map(f=>Object.assign(pvFoot(f),{hh:+(f.o&&f.o.h)>20?+f.o.h:PVH,op:!!(f.o&&+f.o.open)})),WW_=d.w*d.tile,WH_=d.h*d.tile,cv=document.createElement('canvas');cv.width=WW_;cv.height=WH_;const q=cv.getContext('2d');if(!q||!q.getTransform)return;
const on=vRec.on;vRec.on=0;try{for(const o of d.obj){if(o.veh||o.dc||o.fx||!pvIsTree(o,d))continue;q.save();q.translate(o.x,o.y);q.transform(0,.9,-1.15,.14,0,0);q.translate(-o.x,-o.y);cmProp(q,o);q.restore()}}finally{vRec.on=on}
q.globalCompositeOperation='source-in';q.fillStyle='#160c1c';q.fillRect(0,0,WW_,WH_);q.globalCompositeOperation='source-over';
// the houses: their footprint pushed east by the shadow, soft at the edge (as high as the roof's eaves); an open roof (a canopy, a
// pavilion) only its own slab's shadow, moved east, and a little shade under it
q.fillStyle='#160c1c';for(const F of R)for(const[x0,y0,x1,y1]of F.RS)for(let k=0;k<4;k++){const hh=F.hh-4+k*10,ex=PVSK[0]*hh,ey=PVSK[1]*hh;q.globalAlpha=k?.18:.5;q.beginPath();
 if(F.op){q.rect(x0+ex,y0+ey,x1-x0,y1-y0);q.fill();continue}
 q.moveTo(x0,y0);q.lineTo(x1,y0);q.lineTo(x1+ex,y0+ey);q.lineTo(x1+ex,y1+ey);q.lineTo(x0+ex,y1+ey);q.lineTo(x0,y1);q.closePath();q.fill()}q.globalAlpha=1;
g.save();g.beginPath();g.rect(0,0,WW_,WH_);for(const F of R)if(!F.op)for(const[x0,y0,x1,y1]of F.RS)g.rect(x0,y0,x1-x0,y1-y0);g.clip('evenodd');g.globalAlpha=.36;g.drawImage(cv,0,0);
if(R.some(F=>F.op)){g.fillStyle='#160c1c';g.globalAlpha=.12;for(const F of R)if(F.op)for(const[x0,y0,x1,y1]of F.RS)g.fillRect(x0,y0,x1-x0,y1-y0)}g.restore();cv.width=cv.height=0}catch(e){}}

// ----- trees -----
// how big a tree's crown is (forest trees as kit-props.js kpFTree sizes them; yard oaks are big)
// PVTK: more kinds of forest tree drawn from shared pictures, as foak and fpine are: kind → {r(o): how big its crown is, q(o): {sp its crown's picture, sx, sy where
// it hangs from the tree's foot}, pine: 1 for a pointed one, tc: its trunk's colour}. A kind also needs its maps in PVTREEO (or PVTREE: every map)
const PVTK={},pvFr=k=>k=='foak'||k=='fpine'||!!PVTK[k],pvPine=k=>k=='fpine'||!!(PVTK[k]&&PVTK[k].pine);
// a tree that leans (PVTREE), or one opt-in on this map (PVTREEO: kind → Set of map ids; Main Street's young trees and maples, Dec 11)
function pvIsTree(o,d){return PVTREE.has(o.k)||!!(PVTREEO[o.k]&&d&&PVTREEO[o.k].has(d.id))}
function pvTreeR(o){if(PVTK[o.k])return PVTK[o.k].r(o);if(o.k!='foak'&&o.k!='fpine')return o.k=='oak_b'?70:50;const pine=o.k=='fpine',v=o.vr!=null?o.vr:cmH(o.x,o.y,3),i=Math.round(cl(+v||0,0,1)*100);return(pine?13:16)+Math.floor(i/3)%(pine?12:13)}
const PVDK=new WeakMap();
function pvDark(sp){let d=PVDK.get(sp);if(d)return d;d=document.createElement('canvas');d.width=sp.width;d.height=sp.height;const q=d.getContext('2d');if(q&&q.drawImage){q.drawImage(sp,0,0);q.globalCompositeOperation='source-atop';q.globalAlpha=.42;q.fillStyle='#0c0810';q.fillRect(0,0,d.width,d.height)}PVDK.set(sp,d);return d}
function pvTree(t){if(t.sp!==undefined)return t.sp;const o=t.o;t.sp=null;if(t.fr&&PVTK[o.k]){const q=PVTK[o.k].q(o);return t.sp=q&&q.sp&&q.sp.width?{sp:q.sp,dk:pvDark(q.sp),sx:q.sx,sy:q.sy,tc:PVTK[o.k].tc}:null}if(!t.fr||typeof subSpr!='function')return null;const pine=o.k=='fpine',b=pine?13:16,n=pine?12:13,v=o.vr!=null?o.vr:cmH(o.x,o.y,3),i=Math.round(cl(+v||0,0,1)*100),r=b+Math.floor(i/3)%n,sp=subSpr(pine,r,(i%3+.5)/3,o.c);
if(!sp||!sp.width)return null;return t.sp={sp,dk:pvDark(sp),sx:Math.round(-sp.width/2),sy:pine?Math.round(-16-sp.height+2):Math.round(-6-r*.7-sp.height/2)}}

// a yard oak's picture, painted once (painting it every frame cost a few ms: its outline is worked out pixel by pixel); drawn sheared
function pvYard(t){if(t.yd!==undefined)return t.yd;t.yd=null;try{const o=t.o,B=cmOB(o.k);if(!B||typeof document=='undefined')return null;const N=Math.ceil(Math.max(B.w,B.h)*2+80),cv=document.createElement('canvas');cv.width=cv.height=N;
 const q=cv.getContext('2d');if(!q||!q.drawImage)return null;const ox=N/2,oy=N-40;cmProp(q,Object.assign({},o,{x:ox,y:oy,vr:o.vr!=null?o.vr:cmH(o.x,o.y,3)}));t.yd={cv,ox,oy}}catch(e){t.yd=null}return t.yd}
// ----- each frame -----
// how far each roof is lifted: by the players (or, behind the menus, the camera), and the room lights under it
function pvFade(V){const vw=mode=='menu'||mode=='lobby'||!P?[{x:cam.x+W/2,y:cam.y+H/2}]:PL.filter(p=>!p.dead);
for(const r of V.R){let dm=1e9;for(const p of vw)dm=Math.min(dm,r.F.d(p.x,p.y));
 if(r.op&&typeof zs!='undefined')for(const z of zs)if(z.hp>0&&r.F.in(z.x,z.y,30))dm=Math.min(dm,r.F.d(z.x,z.y));
 r.a=Math.max(r.ma||0,cl((dm-40)/140,0,1))}
// an open roof (a canopy, a pavilion) lifts for anyone under it, zombies too, so none is ever hidden under one
// a boss's hideout (world/hideout.js) keeps its roof down until its doors open
if(typeof hdFade=='function')hdFade(V);for(const r of V.R)if(r.nv)r.a=0;for(const q of V.LT)q.q.i=q.i*(1-q.r.a)}
// two parts: pvDrawLo, the walls, under the players and zombies (so nobody seems to sink into a wall they walk up to; one walking
// behind a wall shows over it, as on a flat map); pvDraw, the trees, roofs and chimneys, over everyone
// someone behind a wall (on its far side from the camera) is drawn without the parts of them that the wall's face or top covers on the
// screen: clipped to everything but each such face's outline, one clip per face (clips intersect, so faces overlapping at a corner still
// hide them). Whatever their size (big zombies, bosses, feet below their middle) and whatever stands in front of the wall (lockers,
// posters) is left alone. A doorway hides them only under its lintel, a glass wall only under its top band, a faded wall not at all.
// (Until Dec 11 the walls were drawn again over everyone behind them, clipped to a box guessed from their size: feet and big zombies
// showed past the box, and the redrawn wall covered the lockers in front of it.) pvActClip(x, y) → true when it clipped X (the caller
// restores it); it uses the faces pvFrame's low pass drew this frame (V.FS, V.PR)
// Protected maps (the owner, Dec 12): changes made for one map's polish must not change how other polished maps look. The School's
// 2.5D changes of Dec 11 (people clipped at the wall faces in front of them, corners fading with a see-through north wall) apply only
// to the maps in PVNEW; every other 2.5D map (Dave's House, the hospital, Workshop maps) draws exactly as before them: walls drawn
// again over people behind them (pvOcclude), the old clip at a wall's line (pvActClipV1), no corner fade. tests/suites/protected-maps.js
// checks it. To give another map the newer drawing, add its id here (and check it, as the owner signs off each polished map).
// (Dec 20, warehouse-25d merged: the Warehouse, Hometown Market and Main Street use it too)
const PVNEW=new Set(['builtin-school','builtin-hospital','builtin-warehouse','builtin-market','builtin-mainst']);
function pvNew(){return typeof HS!='undefined'&&!!HS&&PVNEW.has(HS.CM)}
// Walls that ease in and out of see-through (the Hospital pass, Dec 12; maps in PVSMOOTH): each wall's alpha (and a corner's cut)
// moves toward what pvFrame wants at a rate set in seconds, not frames; a wall going back to solid waits PVHOLD s first, so walking
// back and forth over the line that decides it never makes it flicker. A wall counts as see-through for clipping people and things
// behind it (pvActClipV2, pvAfter) once it is under PVSEET. Each part of a split screen keeps its own.
const PVSMOOTH=new Set(['builtin-hospital']),PVHOLD=.25,PVRATE=9,PVSEET=.6;
function pvSmooth(){return typeof HS!='undefined'&&!!HS&&PVSMOOTH.has(HS.CM)}
function pvSeeT(){return pvSmooth()?PVSEET:.999}
function pvSmoothWalls(V){const vi=Math.max(0,typeof PL!='undefined'&&P?PL.indexOf(P):0),now=typeof performance!='undefined'?performance.now():Date.now(),T=V._st||(V._st=[]);
 const dt=T[vi]==null?1:Math.min(.1,Math.max(0,(now-T[vi])/1000));T[vi]=now;const k=1-Math.exp(-dt*PVRATE);
 for(const w of V.W){const S=w._sm||(w._sm=[]),tc=w.cut?1:0;let st=S[vi];if(!st)st=S[vi]={a:w.al,ta:w.al,ha:0,c:tc,tc,hc:0,lc:w.cut};
  // going see-through (or a corner starting to fade) at once; going back solid only after the hold
  if(w.al>st.ta+1e-3){st.ha+=dt;if(st.ha>=PVHOLD){st.ta=w.al;st.ha=0}}else{st.ta=w.al;st.ha=0}
  if(tc<st.tc){st.hc+=dt;if(st.hc>=PVHOLD){st.tc=tc;st.hc=0}}else{st.tc=tc;st.hc=0}
  st.a+=(st.ta-st.a)*k;if(Math.abs(st.a-st.ta)<.004)st.a=st.ta;st.c+=(st.tc-st.c)*k;if(Math.abs(st.c-st.tc)<.004)st.c=st.tc;
  if(w.cut)st.lc=w.cut;else if(st.c>0&&st.lc)w.cut=st.lc;
  w.al=st.a;w.cal=w.cut?1-st.c*(1-PVSEE):null}}
// maps where a piece's cached picture is only as tall as the piece (the Warehouse and Market polish pass, Dec 13: every picture was
// sized for a thing 110 px tall, so a pallet's or a cone's was several times the size it needed, drawn every frame; perspective-models.js)
const PVTIGHT=new Set(['builtin-warehouse','builtin-market']);
function pvTight(){return typeof HS!='undefined'&&!!HS&&PVTIGHT.has(HS.CM)}
// On the maps in PVWNEAR a wall inside goes see-through by how near the player is to what it hides, not for every wall within 420 px
// south of them (the owner, Dec 13: the Market's office wall faded from across the stockroom). PVWN: a wall across (east-west) is fully
// see-through with the player within PVWN[0] px north of it and solid from PVWN[1]; off its ends, from PVWN[2] to PVWN[3] px.
// A wall running north-south counts from its north end, and sideways by how far the player is from it.
const PVWNEAR=new Set(['builtin-market']),PVWN=[105,190,70,150];
function pvNearAl(w,me,hr){if(w.rf!==hr||PVLOW[w.s])return 1;const hz=w.x1-w.x0>=w.y1-w.y0;let dy,dx;
 if(hz){dy=w.y0-me.y;if(dy<=2)return 1;dx=Math.max(0,w.x0-me.x,me.x-w.x1)}else{if((w.y0+w.y1)/2<=me.y+2)return 1;dy=Math.max(0,w.y0-me.y);dx=Math.abs((w.x0+w.x1)/2-me.x)}
 return .32+.68*cl(Math.max((dy-PVWN[0])/(PVWN[1]-PVWN[0]),(dx-PVWN[2])/(PVWN[3]-PVWN[2])),0,1)}
// Looks of walls that belong to one map (Section 2, Dec 22). PVWMAT[map id] = (w, s) => a painter of the wall's surface, called as
// (g, s, t0, t1, L, pr, Q, w) for the face between two heights (the whole wall, or the strip over a doorway or a garage door), or null for the plain
// look; its .over(g, s, H, L, pr, Q, ln, w), if it has one, draws on the finished face (windows). PVWPM[map id][wall style] = a painter of the whole face, called
// as PVWP's are; PVWPM[map id].cap[wall style] = the colour of the wall's top (0: none). Painters to use: world/section2.js.
const PVWMAT={},PVWPM={};
// maps where a very long wall is drawn while any of it is in view (it was left out once its middle was far off the screen)
const PVWLONG=new Set();
// wall styles that are bars or mesh: people behind them are only cut by the rail along their top
const PVTHRU=new Set(['fence']);
let PVZW=0;
function pvActClip(x,y,big,who){return pvNew()?pvActClipV2(x,y,big,who):pvActClipV1(x,y)}
// the drawing before Dec 11 (kept for the protected maps): a zombie or a body just behind a wall (on its far side from the camera) is
// drawn clipped at that wall's line, so no feet or arms show through on the near side. Only along a wall piece itself
function pvActClipV1(x,y){const V=HS&&HS.PV;if(!V||!V.W||!X||!X.save||V.z)return false;const cx=cam.x+W/2,cy=cam.y+H/2+PVK;let x0=cam.x-500,x1=cam.x+W+500,y0=cam.y-500,y1=cam.y+H+500,k=0;
 for(const w of V.W){if(PVLOW[w.s])continue;if(w.y1-w.y0>w.x1-w.x0){if(y<w.y0||y>w.y1+4)continue;
   if(cx<w.x0&&x>=w.x0-1&&x<w.x1+16){x0=Math.max(x0,w.x1);k=1}else if(cx>w.x1&&x<=w.x1+1&&x>w.x0-16){x1=Math.min(x1,w.x0);k=1}}
  else{if(x<w.x0||x>w.x1)continue;if(cy>w.y1&&y<=w.y1+1&&y>w.y0-14){y1=Math.min(y1,w.y0);k=1}}}
 if(!k)return false;X.save();X.beginPath();X.rect(x0,y0,x1-x0,y1-y0);X.clip();return true}
// does an outline (its corners in order, bulging outward all round) really meet a box? A leaning pole's own box is mostly air: no use cutting for it
function pvHitBox(P,x0,y0,x1,y1){let A=0;const n=P.length;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1]}const o=A<0?-1:1;
 for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],dx=(b[0]-a[0])*o,dy=(b[1]-a[1])*o;if(!dx&&!dy)continue;const f=(x,y)=>dx*(y-a[1])-dy*(x-a[0]);if(f(x0,y0)<0&&f(x1,y0)<0&&f(x1,y1)<0&&f(x0,y1)<0)return false}return true}
// who: the player, zombie or boss (their feet and height, depth-order.js dpWho); left out: someone a player's size
function pvActClipV2(x,y,big,who){const V=HS&&HS.PV;if(!V||!V.FS||!V.PR||!X||!X.save||V.z)return false;const Fs=V.FS,pr=V.PR;
 if(V.SFk!==Fs){V.SFk=Fs;V.SF=new Map();for(const f of Fs)if(!f.cap){if(!V.SF.has(f.w))V.SF.set(f.w,[]);V.SF.get(f.w).push(f.s)}}
 const FT=HS.FT,WH_=FT?dpWho(who):null,yf=FT?y+WH_[0]:y,ccx=cam.x+W/2;   // (FT: a map with collision at the feet: who stands behind what is judged at the feet, world/feet-collision.js)
 const bh=(s,w)=>FT?ftFront(w.x0,w.y0,w.x1,w.y1,x,yf,ccx):(x-(s.ax+s.bx)/2)*s.nx+(y-(s.ay+s.by)/2)*s.ny<-1,sm=FT&&!big,bx0=sm?x-34:x-160,bx1=sm?x+34:x+160,by0=sm?y-62:y-230,by1=sm?y+34:y+40,mg=sm?100:400;let k=0;V.ACW=[];   // (mg: how far past them the cut reaches; the smaller the picture it is cut in, the cheaper)
    // ACW: the walls it was clipped at (tests)
 // close behind a wall (feet and arms reach past their middle): also cut at that wall's far line, along the wall piece itself
 {const cx=cam.x+W/2,cy=cam.y+H/2+PVK;let x0=bx0-400,x1=bx1+400,y0=by0-400,y1=by1+400,c=0;
  for(const w of V.W){if(w.walk||w.s=='glass'||PVTHRU.has(w.s)||w.s=='boards')continue;if(w.y1-w.y0>w.x1-w.x0){if(yf<w.y0||yf>w.y1+(FT?0:4))continue;
    if(cx<w.x0&&x>=w.x0-1&&x<w.x1+16){x0=Math.max(x0,w.x1);c=1}else if(cx>w.x1&&x<=w.x1+1&&x>w.x0-16){x1=Math.min(x1,w.x0);c=1}}
   else{if(x<w.x0||x>w.x1)continue;if(cy>w.y1&&yf<=w.y1+1&&yf>w.y0-14){y1=Math.min(y1,w.y0);c=1}}}
  if(c){X.save();k=1;X.beginPath();X.rect(x0,y0,x1-x0,y1-y0);X.clip()}}
 const TGc=typeof pvTight=='function'&&pvTight();   // (PVTIGHT maps: a wall hides people until it is two thirds faded, not from its first step)
 for(const f of Fs){const w=f.w;if((w.al||1)<(TGc?.66:pvSeeT()))continue;
  // a boarded-up doorway (wall style boards, world/store-pieces.js): only its boards, its posts and its lintel hide them
  if(w.s=='boards'&&!f.cap&&typeof stBoardPolys=='function'){if(!bh(f.s,w))continue;for(const pts of stBoardPolys(f.s,w.H,pr)){let q0=1e9,q1=-1e9,r0=1e9,r1=-1e9;for(const p of pts){q0=Math.min(q0,p[0]);q1=Math.max(q1,p[0]);r0=Math.min(r0,p[1]);r1=Math.max(r1,p[1])}if(q1<bx0||q0>bx1||r1<by0||r0>by1||FT&&!pvHitBox(pts,bx0,by0,bx1,by1))continue;
    if(!k){X.save();k=1}X.beginPath();X.rect(bx0-mg,by0-mg,bx1-bx0+mg*2,by1-by0+mg*2);X.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)X.lineTo(pts[i][0],pts[i][1]);X.closePath();X.clip('evenodd')}V.ACW.push(w);continue}
  if(f.cap){const S=V.SF.get(w);if(!S||!S.some(s=>bh(s,w)))continue}else if(!bh(f.s,w))continue;
  let pts;if(f.cap)pts=[pr(w.x0,w.y0,w.H),pr(w.x1,w.y0,w.H),pr(w.x1,w.y1,w.H),pr(w.x0,w.y1,w.H)];
  else{const t0=w.walk&&w.s!='garage'?w.dh||.8*w.H:w.s=='glass'?.85*w.H:PVTHRU.has(w.s)?w.H-2:0,{ax,ay,bx,by}=f.s;pts=[pr(ax,ay,t0),pr(bx,by,t0),pr(bx,by,w.H),pr(ax,ay,w.H)]}
  let q0=1e9,q1=-1e9,r0=1e9,r1=-1e9;for(const p of pts){q0=Math.min(q0,p[0]);q1=Math.max(q1,p[0]);r0=Math.min(r0,p[1]);r1=Math.max(r1,p[1])}
  if(q1<bx0||q0>bx1||r1<by0||r0>by1||FT&&!pvHitBox(pts,bx0,by0,bx1,by1))continue;
  V.ACW.push(w);if(!k){X.save();k=1}X.beginPath();X.rect(bx0-mg,by0-mg,bx1-bx0+mg*2,by1-by0+mg*2);X.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)X.lineTo(pts[i][0],pts[i][1]);X.closePath();X.clip('evenodd')}
 // 3D pieces in front of them (Dec 12, the owner: people walked over the lobby's signs): cut where the piece's box covers them
 // only a piece in the same place as them (both under one roof, or both outdoors): one inside a house never cuts someone outside it
 const rf0=V.PH&&V.PH.length?V.R.find(r=>!r.op&&r.F.in(x,y))||null:null;
 for(const q of V.PH||[]){if(x<q.x0-60||x>q.x1+60||y<q.y0-260||q.rf!==rf0||(FT?y>q.y1+60||!(q.P?ftFrontP(q.P,x,yf,ccx):ftFront(q.x0,q.y0,q.x1,q.y1,x,yf,ccx)):y>=q.y0-1))continue;const pts=q.hull();if(!pts)continue;
  let q0=1e9,q1=-1e9,r0=1e9,r1=-1e9;for(const p of pts){q0=Math.min(q0,p[0]);q1=Math.max(q1,p[0]);r0=Math.min(r0,p[1]);r1=Math.max(r1,p[1])}if(q1<bx0||q0>bx1||r1<by0||r0>by1||FT&&!pvHitBox(pts,bx0,by0,bx1,by1))continue;
  if(!k){X.save();k=1}X.beginPath();X.rect(bx0-mg,by0-mg,bx1-bx0+mg*2,by1-by0+mg*2);X.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)X.lineTo(pts[i][0],pts[i][1]);X.closePath();X.clip('evenodd')}
 // what hangs over them, whichever side of it they stand on (FT maps, depth-order.js): a lamp's head, a sign's face, a backboard, an exit sign
 if(FT&&V.OH&&V.OH.length){const Hc=dpHead(WH_[1]),rfS=V.R.find(r=>!r.op&&r.F.in(x,yf+8))||null;for(const e of V.OH){if(e.rf!==rf0&&e.rf!==rfS)continue;const b=dpBox(e);if(b[2]<bx0||b[0]>bx1||b[3]<by0||b[1]>by1)continue;const pts=dpOver(e,Hc);if(!pts||pts.length<3||!pvHitBox(pts,bx0,by0,bx1,by1))continue;
  if(!k){X.save();k=1}X.beginPath();X.rect(bx0-mg,by0-mg,bx1-bx0+mg*2,by1-by0+mg*2);X.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)X.lineTo(pts[i][0],pts[i][1]);X.closePath();X.clip('evenodd')}}
 return!!k}
function pvDrawLo(){const V=HS&&HS.PV;if(!V||!X||!X.save)return;
 if(!PVZW&&typeof zDr=='function'){const z0=zDr;zDr=function(z){const T=ZT[z.t],k=pvActClip(z.x,z.y,T&&(T.boss||T.sv||T.r>16||z.mbo),z);try{z0(z)}finally{if(k)X.restore()}if(HS.FT){ftFenceOver(z.x,z.y,z);dpOverDraw(z.x,z.y,z)}};
  // the players the same way (standing, or down)
  if(typeof drawP=='function'){const d0=drawP;drawP=function(){const k=pvNew()&&HS.PV&&P&&pvActClipV2(P.x,P.y);try{d0()}finally{if(k)X.restore()}if(HS.FT&&P){ftFenceOver(P.x,P.y);dpOverDraw(P.x,P.y)}}}
  if(typeof drawDown=='function'){const d1=drawDown;drawDown=function(){const k=pvNew()&&HS.PV&&P&&pvActClipV2(P.x,P.y);try{d1()}finally{if(k)X.restore()}if(HS.FT&&P){ftFenceOver(P.x,P.y);dpOverDraw(P.x,P.y)}}}PVZW=1}
 try{pvFrame(V,'lo')}catch(e){}}
function pvDraw(){const V=HS&&HS.PV;if(!V||!X||!X.save)return;try{pvFade(V);pvFrame(V,'hi')}catch(e){}}
// V.z, when set, is a higher camera (a flatter view: the whole map at once, for its picture), not tilted
// one wall face (or a wall's top, cap) as pvFrame draws it: the wall's colour lit by the way the face looks, its windows, doors,
// garage door and trim; at the wall's see-through alpha (w.al)
// a wall piece see-through only down to y = w.cut (a corner with a see-through north wall): drawn twice, each half clipped to its side of
// the line where the plane y = w.cut crosses it on the screen
function pvFaceCut(g,f,pr,poly){const w=f.w;if(!w.cut)return pvFace_(g,f,pr,poly);const xm=(w.x0+w.x1)/2,A0=pr(xm,w.cut,0),A1=pr(xm,w.cut,w.H),N_=pr(xm,w.y0,0);
 let dx=A1[0]-A0[0],dy=A1[1]-A0[1];const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;let nx=-dy,ny=dx;if((N_[0]-A0[0])*nx+(N_[1]-A0[1])*ny<0){nx=-nx;ny=-ny}
 const half=s=>{g.beginPath();g.moveTo(A0[0]-dx*3000,A0[1]-dy*3000);g.lineTo(A0[0]+dx*3000,A0[1]+dy*3000);g.lineTo(A0[0]+dx*3000+s*nx*3000,A0[1]+dy*3000+s*ny*3000);g.lineTo(A0[0]-dx*3000+s*nx*3000,A0[1]-dy*3000+s*ny*3000);g.closePath();g.clip()};
 const a0=w.al;g.save();try{half(1);w.al=w.cal!=null?w.cal:PVSEE;pvFace_(g,f,pr,poly)}finally{g.restore()}g.save();try{half(-1);w.al=1;pvFace_(g,f,pr,poly)}finally{g.restore();w.al=pvSmooth()?a0:1}}
function pvFace_(g,f,pr,poly){const{w,s,cap}=f;g.globalAlpha=w.al||1;
const MW=PVWPM[HS.CM],MT=PVWMAT[HS.CM],mt=MT&&!cap?MT(w,s):null;
if(cap){if(PVTHRU.has(w.s)||w.s=='barricade')return;const mc=MW&&MW.cap?MW.cap[w.s]:null;if(mc===0)return;const a=pr(w.x0,w.y0,w.H),b=pr(w.x1,w.y1,w.H);if(w.s=='partition'){g.fillStyle='#d8dce2';g.fillRect(a[0]-.5,a[1]-.5,b[0]-a[0]+1,b[1]-a[1]+1);return}g.fillStyle='#2e2420';g.fillRect(a[0]-.5,a[1]-.5,b[0]-a[0]+1,b[1]-a[1]+1);g.fillStyle=mc||/stone/.test(w.s)&&'#a8a294'||(/concrete|^dock/.test(w.s)?'#c0bcb2':'#7a695c');g.fillRect(a[0]+.5,a[1]+.5,b[0]-a[0]-1,b[1]-a[1]-1);return}
 const{ax,ay,bx,by}=s,H=w.H,L=pvLit(s.nx,s.ny),Q=(u0,u1,t0,t1,col)=>{const A=[ax+(bx-ax)*u0,ay+(by-ay)*u0],B=[ax+(bx-ax)*u1,ay+(by-ay)*u1];poly([pr(A[0],A[1],t0),pr(B[0],B[1],t0),pr(B[0],B[1],t1),pr(A[0],A[1],t1)],col)},
 ln=t=>{const A=pr(ax,ay,t),B=pr(bx,by,t);g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1])},wl=pvSh(s.col,L);
 const WP=MW&&MW[w.s]||PVWP[w.s];if(WP)return WP(g,s,H,L,pr,Q,ln,w);
 const body=(t0,t1)=>mt?mt(g,s,t0,t1,L,pr,Q,w):Q(0,1,t0,t1,wl);   // the wall's own surface between two heights: the map's material (PVWMAT), else its plain colour
 if(PVLOW[w.s]){Q(0,1,0,H,wl);g.strokeStyle='rgba(40,30,25,.35)';g.lineWidth=1;g.beginPath();for(let k=1;k<3;k++)ln(H*k/3);g.stroke();return}
 // a doorway: just its lintel (from w.dh up, where a map's own module says how high the opening is in a taller wall), or, locked in a boss's hideout until wave 20 (world/hideout.js), a shut wooden door
 if(w.walk&&w.s!='garage'){if(typeof hdLock=='function'&&hdLock(w.w)){Q(.04,.96,0,.8*H,pvSh('#7a5a3a',L));g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=1;g.beginPath();for(const t of[.27*H,.53*H])ln(t);g.stroke();Q(.74,.82,.38*H,.44*H,pvSh('#d8c070',L))}if(w.s=='rollup'){const rc=w.c||'#c8ccd2';Q(0,.035,0,.8*H,pvSh('#6a7078',L));Q(.965,1,0,.8*H,pvSh('#6a7078',L));Q(.02,.98,.7*H,.8*H,pvSh(rc,L*.9));g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=.8;g.beginPath();for(const t of[.725,.75,.775])ln(t*H);g.stroke();Q(.02,.98,.7*H-1.5,.7*H,'rgba(20,16,22,.45)')}body(w.dh||.8*H,H);return}
 // a garage door: shut; or rolling up or up (a boss's hideout at wave 20, a garage door button): the dim garage showing under its bottom edge
 if(w.s=='garage'){const up=Math.max(typeof hdUp=='function'?hdUp(w.w):0,typeof gbUp=='function'?gbUp(w.w):0),b=.74*H*up;if(b>0)Q(0,1,0,b,'rgba(14,11,10,.45)');Q(0,1,b,.78*H,pvSh(w.c||'#e8e4d8',L));g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=1;g.beginPath();for(let t=12;t<.78*H;t+=15)if(t>b)ln(t);g.stroke();if(b>0){g.strokeStyle='rgba(0,0,0,.45)';g.beginPath();ln(b);g.stroke()}body(.78*H,H);return}
 if(w.s=='glass'){Q(0,1,0,H,'rgba(150,190,210,.55)');body(.85*H,H);return}
 body(0,H);if(mt){if(mt.over)mt.over(g,s,H,L,pr,Q,ln,w);return}   // (over: what the material draws on the finished wall, its windows)
 if(s.out){if(s.bk)pvBrick(g,s,H,L,pr,Q);else if(s.rb)pvRib(g,s,H,L,pr,Q);else{g.strokeStyle='rgba(60,40,30,.18)';g.lineWidth=1;g.beginPath();for(let t=8;t<H;t+=8)ln(t);g.stroke()}}else Q(0,1,0,5,pvSh('#5a4030',L));
 if(w.s=='window'){Q(.12,.88,.3*H,.82*H,pvSh(s.trim,L));Q(.18,.82,.35*H,.78*H,s.out?'rgba(226,150,96,.92)':'rgba(150,190,215,.85)');Q(.18,.82,.565*H-.6,.565*H+.6,'rgba(255,255,255,.55)');Q(.49,.51,.35*H,.78*H,'rgba(255,255,255,.55)')}
 if(s.out&&!PVLOW[w.s])Q(0,1,H-5,H,pvSh(s.trim,L))}
// wall styles with their own look in the 2.5D view (Dec 11, the Warehouse): the chain-link fence (posts every 40 px, a top rail, the
// mesh see-through: people behind it are only cut by its rail, pvActClip) and the toilet partition (a steel panel up off the floor)
const PVWP={
 fence(g,s,H,L,pr,Q,ln){const{ax,ay,bx,by}=s,len=Math.hypot(bx-ax,by-ay)||1,P=(u,t)=>pr(ax+(bx-ax)*u,ay+(by-ay)*u,t);
  Q(0,1,2,H,'rgba(150,158,166,.10)');g.strokeStyle='rgba(196,202,210,.42)';g.lineWidth=.6;g.beginPath();const st=7;
  for(let k=-H;k<len+H;k+=st){for(const sg of[1,-1]){let u0=k/len,t0=2,u1=(k+sg*(H-2))/len,t1=H;if(u0<0||u0>1||u1<0||u1>1){const du=u1-u0,dt=t1-t0;let a0=0,a1=1;
     for(const[p,d]of[[u0,du],[1-u0,-du]]){if(Math.abs(d)<1e-9){if(p<0)a1=-1;continue}const r=-p/d;if(d>0)a0=Math.max(a0,r);else a1=Math.min(a1,r)}if(a1<=a0)continue;[u0,t0,u1,t1]=[u0+du*a0,t0+dt*a0,u0+du*a1,t0+dt*a1]}
    const A=P(u0,t0),B=P(u1,t1);g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1])}}g.stroke();
  const pc=pvSh('#9aa0a8',L);for(let k=0;k<=len+1;k+=40){const u=Math.min(1,k/len),d=1.4/len;Q(Math.max(0,u-d),Math.min(1,u+d),0,H+2,pc)}Q(0,1,H-2,H,pvSh('#a8aeb6',L));g.strokeStyle='rgba(120,126,134,.7)';g.beginPath();ln(3);g.stroke()},
 // planks nailed across a doorway (the Market's east door): three boards at slants, the gaps between them dark
 barricade(g,s,H,L,pr,Q){Q(0,1,0,H,'rgba(14,11,10,.35)');for(const[t0,t1]of[[6,16],[22,32],[38,48]])Q(-.04,1.04,t0,t1,pvSh('#8a6238',L));for(const u of[.08,.92])Q(u-.03,u+.03,0,H,pvSh('#6a4a2a',L))},
 partition(g,s,H,L,pr,Q){Q(.02,.98,0,7,'rgba(20,16,22,.28)');Q(0,1,7,H,pvSh('#b8bcc4',L));Q(0,1,H-2,H,pvSh('#d8dce2',L));Q(0,.03,0,7,pvSh('#8a9098',L));Q(.97,1,0,7,pvSh('#8a9098',L))}};
// metal panels on a building's outside face (the roof's Metal siding; the Warehouse, Dec 11): ribs every 8 px, the panel seams every
// 48 px, a dark base course, counted from the wall's west / north end in world units so they stay put as the camera moves
function pvRib(g,s,H,L,pr,Q){const{ax,ay,bx,by}=s,hzF=Math.abs(bx-ax)>=Math.abs(by-ay),c0=hzF?ax:ay,c1=hzF?bx:by,lo=Math.min(c0,c1),hi=Math.max(c0,c1);if(hi-lo<1)return;
 const U=wc=>(wc-c0)/(c1-c0),top=H-5;Q(0,1,0,14,pvSh('#8a8a86',L));g.strokeStyle='rgba(40,30,30,.35)';g.lineWidth=1;g.beginPath();{const A=pr(ax,ay,14),B=pr(bx,by,14);g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1])}g.stroke();
 for(let k=Math.ceil(lo/8)*8;k<hi;k+=8){const u=U(k),d=.7/(hi-lo);Q(Math.max(0,u-d),Math.min(1,u+d),14,top,k%48==0?'rgba(30,26,32,.32)':'rgba(255,255,255,.13)');if(k%48)Q(Math.min(1,u+d),Math.min(1,u+3*d),14,top,'rgba(20,16,22,.12)')}}
// brick on a building's outside face (the roof's Brick siding; the School, Dec 11): courses 6 px high, bricks 16 long, every other
// course shifted half a brick; light mortar lines; one brick in nine a shade darker or lighter, so it reads as brick, not as noise.
// Bricks are counted from the wall's west / north end in world units, so they stay put as the camera moves.
function pvBrick(g,s,H,L,pr,Q){const{ax,ay,bx,by}=s,hzF=Math.abs(bx-ax)>=Math.abs(by-ay),c0=hzF?ax:ay,c1=hzF?bx:by,lo=Math.min(c0,c1),hi=Math.max(c0,c1);if(hi-lo<1)return;
 const CH=6,BW=16,top=H-5,U=wc=>(wc-c0)/(c1-c0),P=(wc,t)=>{const u=U(wc);return pr(ax+(bx-ax)*u,ay+(by-ay)*u,t)};
 for(let t=0,r=0;t<top;t+=CH,r++){const off=(r%2)*BW/2,t1=Math.min(top,t+CH);for(let j=Math.floor((lo-off)/BW);j*BW+off<hi;j++){const a=Math.max(lo,j*BW+off),b=Math.min(hi,(j+1)*BW+off);if(b-a<2)continue;
   const id=(((j*7+r*13)%9)+9)%9;if(id==0)Q(U(a),U(b),t,t1,'rgba(40,20,14,.10)');else if(id==4)Q(U(a),U(b),t,t1,'rgba(255,230,210,.07)')}}
 g.strokeStyle='rgba(226,212,196,.26)';g.lineWidth=.8;g.beginPath();
 for(let t=CH;t<top;t+=CH){const A=P(lo,t),B=P(hi,t);g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1])}
 for(let t=0,r=0;t<top;t+=CH,r++){const off=(r%2)*BW/2,t1=Math.min(top,t+CH);for(let j=Math.ceil((lo-off)/BW);j*BW+off<hi;j++){const wc=j*BW+off;if(wc-lo<1||hi-wc<1)continue;const A=P(wc,t),B=P(wc,t1);g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1])}}
 g.stroke()}
// a building's north wall: a wall along the top edge of the roof it stands under (the owner: see-through with the player behind it)
// (Dec 21) pvNorthWall never found the north wall of a building with a flat roof: such a roof's box has 40 px to spare on every side, and the
// test is against that box. So behind the School or a shop the player was lost, and the School's open back doors, which lie against the outside of
// that wall, showed only in the 8 px where they stood in the doorway itself. On FT maps those walls count too: with the player up to PVFN.r px
// behind one; and near an outside double door in it from PVFN.o px before it to PVFN.i px inside, so the doors are there while you walk up to and
// through them.
const PVFN={r:72,o:130,i:52,dx:74};
function pvFlatNW(w){const r=w.rf;return !!(r&&r.flat&&r.bb&&!PVLOW[w.s]&&w.x1-w.x0>w.y1-w.y0&&w.y0<=r.bb[1]+64)}
function pvFlatNorth(V,me){const L=[];for(const w of V.W){if(!pvFlatNW(w)||w.x1<me.x-160||w.x0>me.x+160)continue;const d=w.y0-me.y;if(d<-PVFN.i||d>PVFN.o)continue;
  if(d>0&&d<PVFN.r||(V.FD||[]).some(f=>f.bar&&f.hz&&f.sd<0&&Math.abs(f.w.y0-w.y0)<3&&Math.abs(me.x-f.m)<PVFN.dx))L.push(w)}return L}
function pvNorthWall(w){const r=w.rf;return!!(r&&r.bb&&!PVLOW[w.s]&&w.x1-w.x0>w.y1-w.y0&&w.y0<=r.bb[1]+24)}
// pvFrame's high pass: each wall face (or top) drawn again over the players and zombies behind it, clipped to their pictures, so a
// wall nearer the camera hides who is behind it (the walls are drawn under everyone first, so nobody sinks into a wall they walk up
// to). Behind a face = on its far side from the camera; the faces in the order pvFrame drew them (V.FS, far ones first)
function pvOcclude(V,g,c,pr,poly){const Fs=V.FS;if(!Fs||!Fs.length)return;const EN=[];
 for(const p of PL)if(!p.dead)EN.push({e:p,r:12});for(const z of zs){if(!(z.x>cam.x-80&&z.x<cam.x+W+80&&z.y>cam.y-40&&z.y<cam.y+H+160))continue;const T=ZT[z.t];EN.push({e:z,r:T&&T.r||12})}
 if(!EN.length)return;for(const q of EN){const{e,r}=q;q.b=[e.x-r-8,e.y-r*3-12,e.x+r+8,e.y+8]}
 const behind=(e,s)=>(e.x-(s.ax+s.bx)/2)*s.nx+(e.y-(s.ay+s.by)/2)*s.ny<-1,SF=new Map();for(const f of Fs)if(!f.cap){if(!SF.has(f.w))SF.set(f.w,[]);SF.get(f.w).push(f.s)}
 for(const f of Fs){const w=f.w,S=f.cap?SF.get(w)||[]:[f.s];if(!S.length)continue;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const at=p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])};
  if(f.cap){at(pr(w.x0,w.y0,w.H));at(pr(w.x1,w.y1,w.H))}else for(const h of[0,w.H]){at(pr(f.s.ax,f.s.ay,h));at(pr(f.s.bx,f.s.by,h))}
  const hit=EN.filter(q=>q.b[2]>x0&&q.b[0]<x1&&q.b[3]>y0&&q.b[1]<y1&&S.some(s=>behind(q.e,s)));if(!hit.length)continue;
  g.save();g.beginPath();for(const q of hit)g.rect(q.b[0],q.b[1],q.b[2]-q.b[0],q.b[3]-q.b[1]);g.clip();pvFace_(g,f,pr,poly);g.restore()}
 g.globalAlpha=1}
function pvFrame(V,part){const g=X,Z=V.z||PVZ,c={x:cam.x+W/2,y:cam.y+H/2+(V.z?0:PVK)},sc=h=>1/(1-h/Z),pr=(x,y,h)=>{const s=sc(h);return[c.x+(x-c.x)*s,c.y+(y-c.y)*s]},P3=p=>pr(p[0],p[1],p[2]);
const M=260,v0=cam.x-M,v1=cam.y-M,v2=cam.x+W+M,v3=cam.y+H+M,vis=(x,y)=>x>v0&&x<v2&&y>v1&&y<v3,bbV=b=>b[2]>v0&&b[0]<v2&&b[3]>v1&&b[1]<v3;
const poly=(pts,fill)=>{g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.closePath();if(fill){g.fillStyle=fill;g.fill()}};
const on=vRec.on;vRec.on=0;g.save();try{
if(part!='lo'){
// trees: each leans out from its foot (a shear, so the trunk stays straight); trees above the middle of the screen a little taller.
// All the trunks first, then the shaded lower copies, then the crowns, so no trunk shows over another tree's leaves. A tree with a
// player or zombie behind it (their sprite under its crown, north of its trunk) is see-through, so they can be seen.
const TV=V.T.filter(t=>t.o.x>cam.x-120&&t.o.x<cam.x+W+120&&t.o.y>cam.y-60&&t.o.y<cam.y+H+200),HS_=.45,FT_=typeof HS!='undefined'&&HS&&HS.FT&&typeof dpTrees=='function';
const cutW=t=>{if(!t.wh)return;g.save();for(const f of t.wh)dpBut(g,()=>dpPoly(g,f))},cutE=t=>{if(t.wh)g.restore()};
const EN=[];for(const p of PL)if(!p.dead)EN.push(p);for(const z of zs)if(z.x>cam.x-80&&z.x<cam.x+W+80&&z.y>cam.y-40&&z.y<cam.y+H+160)EN.push(z);
const behind=(x0,y0,x1,y1,fy)=>EN.some(e=>e.y<fy-2&&e.x+9>x0&&e.x-9<x1&&e.y+4>y0&&e.y-26<y1);
const lean=(t,q,f)=>{const o=t.o,hc=-(q.sy+q.sp.height/2);return[(o.x-c.x)*HS_*f/Z,Math.max(0,-(o.y-c.y))*HS_*.5*f/Z,hc]};
for(const t of TV){const q=pvTree(t);if(!q){t.see=behind(t.o.x-55,t.o.y-125,t.o.x+55,t.o.y-10,t.o.y);continue}const[lx,ly,hc]=lean(t,q,1),x0=Math.round(t.o.x+q.sx+lx*hc),y0=Math.round(t.o.y+q.sy-ly*hc);
 t.cx=x0;t.cy=y0;t.see=behind(x0+4,y0+4,x0+q.sp.width-4,y0+q.sp.height-4,t.o.y);t.wh=FT_&&t.fr?dpTreeWalls(V,c,pr,t):null}   // (wh, FT maps: the outlines of the walls in front of it)
const M0=g.getTransform&&g.getTransform();
if(M0&&M0.a!=null){const set=(o,f)=>{const kx=-(o.x-c.x)*HS_*f/Z,ky=Math.max(0,-(o.y-c.y))*HS_*.5*f/Z,A=1,B=0,C=kx,D=1+ky,E=-kx*o.y,F=-ky*o.y;g.setTransform(M0.a*A+M0.c*B,M0.b*A+M0.d*B,M0.a*C+M0.c*D,M0.b*C+M0.d*D,M0.a*E+M0.c*F+M0.e,M0.b*E+M0.d*F+M0.f)};
 // forest trees are pictures: each crown is moved out by its lean at its middle (a plain copy, quick to draw), over a trunk that
 // slants from its foot; other trees are sheared whole
 for(const t of TV){const q=pvTree(t);if(!q)continue;const x=t.o.x,y=t.o.y,[lx,ly]=lean(t,q,1);cutW(t);
  // the trunk's top goes a few pixels up inside the crown's lowest edge, wherever the crown's lean moved it (it was 12 px high
  // whatever the lean, so a pine's crown floated over a gap for trees up the screen; Dave's House, Dec 9)
  const hc=-(q.sy+q.sp.height/2),bx=x+lx*hc,top=Math.min(y-12,y+q.sy+q.sp.height-ly*hc-(pvPine(t.o.k)?4:8));
  g.fillStyle='#16111c';g.beginPath();g.moveTo(x-4,y-3);g.lineTo(x+4,y-3);g.lineTo(bx+4,top-1);g.lineTo(bx-4,top-1);g.fill();
  g.fillStyle=q.tc||'#5a3a22';g.beginPath();g.moveTo(x-3,y-4);g.lineTo(x+3,y-4);g.lineTo(bx+3,top);g.lineTo(bx-3,top);g.fill();cutE(t)}
 for(const t of TV){if(!t.fr)continue;const q=pvTree(t);if(!q)continue;const[lx,ly,hc]=lean(t,q,.5);cutW(t);g.globalAlpha=t.see?.35:1;g.drawImage(q.dk,Math.round(t.o.x+q.sx+lx*hc),Math.round(t.o.y+q.sy-ly*hc));cutE(t)}
 for(const t of TV){const q=pvTree(t);cutW(t);g.globalAlpha=t.see?.4:1;if(q){g.drawImage(q.sp,t.cx,t.cy);cutE(t);continue}set(t.o,1);const k=pvYard(t);if(k)g.drawImage(k.cv,t.o.x-k.ox,t.o.y-k.oy);else cmProp(g,t.o);g.setTransform(M0)}
 g.globalAlpha=1;g.setTransform(M0);if(FT_)dpTrees(V,g,c,TV,EN)}
}
if(part!='hi'){
// the cars, plants and other stacked pieces stand up first, so the walls stand in front of what is behind them (perspective-props.js);
// the wood rail fences too
if(typeof pvPropsDraw=='function')pvPropsDraw(V,g,c,Z,pr,v0,v1,v2,v3);
if(typeof pvFenceDraw=='function')pvFenceDraw(V,g,c,pr,v0,v1,v2,v3);
// inside a house (under its roof; in split screen, the player of this part), that house's walls south of the player and within a
// few tiles of them are see-through (the owner, Nov 30); outside, every wall is solid but a building's north wall with the player
// just behind it (north of it), so they are not lost behind the house (the owner, Dec 2)
const me=mode!='menu'&&mode!='lobby'&&!V.z&&P&&!P.dead?P:null,hr=me?V.R.find(r=>!r.op&&r.F.in(me.x,me.y,0)):null;
const TGW=hr&&typeof HS!='undefined'&&!!HS&&PVWNEAR.has(HS.CM);   // (PVWNEAR maps: by how near the player is to what the wall hides, pvNearAl)
const FN=me&&HS.FT?pvFlatNorth(V,me):null;   // (FT maps: the north walls of flat-roofed buildings the player is just behind, or in a back door of)
for(const w of V.W)w.cut=null;for(const w of V.W)w.al=hr?(TGW?pvNearAl(w,me,hr):w.rf===hr&&!PVLOW[w.s]&&(w.y0+w.y1)/2>me.y+2&&w.y0<me.y+420&&w.x1>me.x-420&&w.x0<me.x+420?.32:1):me&&pvNorthWall(w)&&me.y<w.y0&&me.y>w.y0-150&&w.x1>me.x-160&&w.x0<me.x+160?.32:1;
if(FN)for(const w of FN)w.al=Math.min(w.al,.32);
// outside behind a north wall: the whole stretch of that wall (its pieces in one line, end to end) goes see-through together, not just
// the pieces near the player, so no faded box follows them along it (the owner, Dec 9)
if(me&&(!hr||FN&&FN.length)){const S_=(hr?FN:V.W.filter(w=>w.al<1)).slice();for(let k=0,more=S_.length>0;more&&k<40;k++){more=false;for(const w of V.W){if(w.al<1||!(pvNorthWall(w)||FN&&pvFlatNW(w)))continue;
 if(S_.some(q=>Math.abs(q.y0-w.y0)<3&&w.x0<=q.x1+2&&w.x1>=q.x0-2)){w.al=PVSEE;S_.push(w);more=true}}}for(const w of S_)w.al=PVSEE;
 // corners: the walls that meet a see-through north wall from below (the side walls, classroom dividers) go see-through for their first
 // PVCUT from it too, so they don't stand up through it at the corner (the owner, Dec 11); a longer piece is cut there on the screen
 if(pvNew())for(const q of S_)for(const v of V.W){if(v.al<1||PVLOW[v.s]||v.walk||v.y1-v.y0<=v.x1-v.x0||v.x1<q.x0-2||v.x0>q.x1+2||v.y0>q.y1+PVCUT||v.y1<q.y0-2)continue;
  const yb=q.y1+PVCUT;if(v.y1<=yb){v.al=PVSEE;v.cut=null}else v.cut=Math.max(v.cut||0,yb)}}
// (the Hospital, PVSMOOTH, eases its walls its own way, with a hold; the other newer-drawing maps by PVWF)
if(pvSmooth())pvSmoothWalls(V);else
// ease each wall's alpha toward the level just worked out (the first frame of a map, or PVWF.t 0: at once)
{const now=typeof performance!='undefined'?performance.now():0,dt=V._ft==null?1e3:Math.min(.1,Math.max(0,(now-V._ft)/1000));V._ft=now;const k=pvNew()&&PVWF.t>0?1-Math.exp(-dt/PVWF.t):1;   // the easing on the newer-drawing maps only (PVNEW); the others at once, as before
 for(const w of V.W){const t=w.al;w.ae=w.ae==null?t:w.ae+(t-w.ae)*k;if(Math.abs(w.ae-t)<.01)w.ae=t;w.al=w.ae}}
// walls: the faces that look toward the middle of the screen, far ones first; each wall's top right after its own faces, so a
// nearer wall covers the top of the one behind it
let Fs=[];for(const w of V.W){if(!vis((w.x0+w.x1)/2,(w.y0+w.y1)/2)&&!(w.lg&&bbV([w.x0,w.y0,w.x1,w.y1]))||typeof PVGLS!='undefined'&&PVGLS[w.s])continue;let m=1e9;   // safety glass: a piece in pvAfter (perspective-glass.js)

 for(const s of w.S){if(s.nx<0&&!(c.x<w.x0)||s.nx>0&&!(c.x>w.x1)||s.ny<0&&!(c.y<w.y0)||s.ny>0&&!(c.y>w.y1))continue;const dd=Math.hypot((s.ax+s.bx)/2-c.x,(s.ay+s.by)/2-c.y);m=Math.min(m,dd);Fs.push({w,s,dd})}
 Fs.push({w,cap:1,dd:(m<1e9?m:Math.hypot((w.x0+w.x1)/2-c.x,(w.y0+w.y1)/2-c.y))-.5})}
Fs.sort((a,b)=>b.dd-a.dd);if(!V.z&&typeof HS!='undefined'&&HS&&(HS.FT||typeof DPWM!='undefined'&&DPWM.has(HS.CM))&&typeof dpWalls=='function')Fs=dpWalls(V,Fs,c);   // (FT maps and DPWM's: what stands behind a wall before that wall, world/depth-order.js)
V.FS=Fs;V.PR=pr;for(const f of Fs)pvFaceCut(g,f,pr,poly);
g.globalAlpha=1;
// what stands in the rooms, after the walls (perspective-models.js)
if(typeof pvAfter=='function')pvAfter(V,g,c,Z,pr,v0,v1,v2,v3);
}
if(part!='lo'){
// the walls in front of the players and zombies behind them, drawn again over them (clipped to them): someone north of a wall is
// hidden by it, as the wall is nearer the camera (the owner, Dec 2); a see-through wall stays see-through
if(!pvNew())pvOcclude(V,g,c,pr,poly)}   // the School (PVNEW) doesn't draw walls again over people: pvActClipV2 leaves those parts out as they're drawn
if(part!='lo'){
// roofs: the painted roof (pvRoofTex), course by course, each course raised to its height; a fascia along the eaves; then the chimneys
for(const r of V.R){if(r.nv||!(r.a>0)||!bbV(r.bb))continue;g.globalAlpha=r.a;
 if(r.dr){r.dr(g,r,c,Z,sc,pr);g.globalAlpha=1;continue}   // (dr: a roof that draws itself, world/s2-mansion.js)
 if(r.flat){pvFlatDraw(g,r,c,Z,sc,pr);g.globalAlpha=1;continue}
 const tx=pvRoofTex(r),ov=r.a<1?0:.6,sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 for(const q of r.faces){g.save();poly(q.P.map(P3));g.clip();const at=(u,d)=>pr(q.o[0]+q.u[0]*u+q.n[0]*d,q.o[1]+q.u[1]*u+q.n[1]*d,r.he+r.pitch*d);
  for(let d0=0;d0<q.dm;d0+=r.STEP){const d1=Math.min(q.dm,d0+r.STEP),s_=sc(r.he+r.pitch*(d0+d1)/2),A=at(q.u0,d0-ov),B=at(q.u1,d0-ov),C=at(q.u1,d1+ov),D=at(q.u0,d1+ov);
   g.save();poly([A,B,C,D]);g.clip();g.transform(s_,0,0,s_,c.x*(1-s_),c.y*(1-s_));g.drawImage(tx.cv,tx.x0,tx.y0,tx.w,tx.h);g.restore()}
  g.restore()}
 for(const[p,s,L]of r.E){const a=P3(p),b=P3(s),c3=pr(s[0],s[1],r.he-7),d3=pr(p[0],p[1],r.he-7);poly([a,b,c3,d3],pvSh(r.trim,L*.95));g.strokeStyle='rgba(30,24,22,.6)';g.lineWidth=1.2;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}
 g.imageSmoothingEnabled=sm;g.globalAlpha=1}
for(const k of V.CH){const r=k.R;if(r&&!(r.a>0)||!vis(k.x,k.y))continue;g.globalAlpha=r?r.a:1;const bs=PVH+36,hh=bs+42,x=k.x,y=k.y,x1=k.x+k.w,y1=k.y+k.h,FS=[];
 if(c.x<x)FS.push([x,y,x,y1,1.1]);if(c.x>x1)FS.push([x1,y,x1,y1,.72]);if(c.y<y)FS.push([x,y,x1,y,.82]);if(c.y>y1)FS.push([x,y1,x1,y1,.96]);
 for(const[ax,ay,bx,by,L]of FS){poly([pr(ax,ay,bs),pr(bx,by,bs),pr(bx,by,hh),pr(ax,ay,hh)],pvSh('#9a5038',L));g.strokeStyle='rgba(40,16,10,.35)';g.lineWidth=1;g.beginPath();for(let t=bs+8;t<hh;t+=8){const A=pr(ax,ay,t),B=pr(bx,by,t);g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1])}g.stroke()}
 const a=pr(x-2,y-2,hh),b=pr(x1+2,y1+2,hh);g.fillStyle='#6a5a52';g.fillRect(a[0],a[1],b[0]-a[0],b[1]-a[1]);const m=pr(x+k.w/2,y+k.h/2,hh);g.fillStyle='#140e0c';g.fillRect(m[0]-6,m[1]-5,12,10);g.globalAlpha=1}
// overhead pieces (awnings): over the people and cars under them (perspective-models.js)
if(typeof pvOverDraw=='function')pvOverDraw(V,g,c,Z,pr,v0,v1,v2,v3);if(typeof twOver=='function')twOver(V,g,c,Z,pr,v0,v1,v2,v3);
}
}finally{g.restore();vRec.on=on}}
// the minimap shows the trees the painted map leaves out (benches.js calls this on its little copy)
function pvMini(q,w,h){const V=HS&&HS.PV;if(!V||!WW||!WH)return;const sx=w/WW,sy=h/WH;q.fillStyle='#1f4a24';for(const t of V.T){const r=t.fr?18:26;q.fillRect((t.o.x-r)*sx,(t.o.y-r*1.6)*sy,Math.max(1,r*2*sx),Math.max(1,r*2*sy))}}
