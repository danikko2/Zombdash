//# world/feet-collision.js — Collision at people's feet (a map's "feetCollision" switch): how the solid boxes move so feet stop at a piece's edge, and what hides whom, judged at the feet
// ---------- collision at the feet ----------
// Everyone's position is the middle of their body; their feet are drawn 16 to 18 px lower (crFeet, ZCR.fy). A solid box that matches a
// piece's base therefore lets the feet walk 9 px onto the piece from the north and stops them 27 px short of it from the south. The owner
// fixed that by hand on Dave's House: every piece's box slid up, its top edge 11 px and its bottom edge about 20 (CMFT). A map with
// the switch on (d.ft, "feetCollision": true) gets the same for every box the game works out by itself: props, vehicles, fences,
// counters, water. A wall's south side only moves 7 px (wh): the middle of a body must not come inside the wall's own strip
// (roofs lift and walls fade by where that is); a north-south wall's south end moves 16. A box drawn by hand on an object (its shape) is
// the owner's own and stays as it is. In the map file every number stays the base of the piece: only the game's boxes move.
const CMFT={n:11,s:20,all:15,line:14,min:4,wv:16,wh:7,slot:20,fit:18,keep:48};
function cmFtOne(b){let t=b[1]-CMFT.n,e=b[1]+b[3]-CMFT.s;if(e-t<CMFT.min){const m=b[1]+b[3]/2-(CMFT.n+CMFT.s)/2;t=m-CMFT.min/2;e=m+CMFT.min/2}b[1]=t;b[3]=e-t}
// one object's boxes (B, in place): a box slides and gets 9 px thinner, a stack of thin rows (a turned car, a round base) just slides
function cmFtObj(B){if(B.length==1||B.some(b=>b[3]>12))B.forEach(cmFtOne);else for(const b of B)b[1]-=CMFT.all;return B}
// a box's place before it moved: what looks a wall up by its size compares this
function cmBox0(b){return b.b0||b}
function cmSameBox(b,w){const q=cmBox0(b);return q[0]===w.x&&q[1]===w.y&&q[2]===w.w&&q[3]===w.h}
// L = the map's solid boxes as {b, k: 'w' wall | 'o' prop or vehicle | 'l' path | 'a' area | 't' water, g: whose, h: hand-made}, moved in
// place. Then: no slit opens where two things stood too close to pass between (a counter against a wall: closer than fit, or than slot
// when they run side by side for 60 px or more, two parked trailers, where nobody could follow), and no doorway in a
// north-south wall gets narrower than it was (or than CMFT.keep). Returns the extra boxes that close slits.
function cmFtMove(L){const F=CMFT,add=[],by=new Map();
 for(const e of L){const b=e.b;b.b0=[b[0],b[1],b[2],b[3]];if(e.h||e.k=='x')continue;if(e.k=='o'||e.k=='a'){if(!by.has(e.g))by.set(e.g,[]);by.get(e.g).push(b)}
  else if(e.k=='w'){const hz=b[2]>=b[3],t=b[1]-F.n,z=b[1]+b[3]-(hz?F.wh:F.wv);b[1]=t;b[3]=Math.max(F.min,z-t)}else b[1]-=e.k=='t'?F.all:F.line}
 for(const B of by.values())cmFtObj(B);
 // what stands just south of what: S sorted by where its north edge was
 const S=L.slice().sort((p,q)=>p.b.b0[1]-q.b.b0[1]),Y=S.map(e=>e.b.b0[1]),at=y=>{let a=0,z=Y.length;while(a<z){const m=(a+z)>>1;if(Y[m]<y)a=m+1;else z=m}return a};
 // doorways first: a wall's north end south of an opening
 for(const e of L){if(e.k!='w')continue;const b=e.b,q=b.b0,e0=q[1]+q[3];for(let i=at(e0+F.slot);i<S.length&&Y[i]<e0+F.keep+F.n;i++){const c=S[i].b;if(S[i].k!='w'||c.b0[0]>=q[0]+q[2]||c.b0[0]+c.b0[2]<=q[0])continue;
   const g0=c.b0[1]-e0,want=b[1]+b[3]+Math.min(g0,F.keep);if(c[1]<want){const z=c[1]+c[3],t=Math.min(c.b0[1],want);c[1]=t;c[3]=Math.max(F.min,z-t)}}}
 for(const e of L){const b=e.b,q=b.b0,e0=q[1]+q[3];if(b[1]+b[3]>=e0)continue;
  for(let i=at(e0-Math.min(8,q[3]));i<S.length&&Y[i]<e0+F.slot;i++){const s=S[i],c=s.b,d=c.b0;if(s.g===e.g||c===b)continue;const x0=Math.max(q[0],d[0]),x1=Math.min(q[0]+q[2],d[0]+d[2]);if(x1-x0<3||d[1]-e0>=F.fit&&x1-x0<60)continue;const z=b[1]+b[3];if(c[1]<=z||c[1]+c[3]<=z)continue;
   if(x1-x0>=q[2]-1)b[3]=c[1]-b[1];else{const f=[x0,z,x1-x0,c[1]-z,b[4]==2||c[4]==2?2:b[4]];if(b.po||c.po)f.po=b.po||c.po;f.b0=[x0,e0,x1-x0,Math.max(0,d[1]-e0)];add.push(f)}}}
 return add}

// ----- who stands behind what, judged at the feet -----
// does a box on the ground (x0,y0,x1,y1), or a turned one (P, its corners), stand in front of someone whose feet are at x,F, seen from the
// point on the ground the camera looks from (cx)? North of it: yes. South of it: no. Beside it: when the camera is on its other side.
const CMFTY=16,CMFTW=6;
function ftFront(x0,y0,x1,y1,x,F,cx){if(x+CMFTW>x0&&x-CMFTW<x1)return F<(y0+y1)/2;if(F>=y1)return false;if(F<=y0)return true;return x>x0?cx<x1:cx>x0}
function ftFrontP(P,x,F,cx){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,a=1e9,z=-1e9;const xa=x-CMFTW,xb=x+CMFTW,n=P.length;
 for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n];x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1]);
  let u0=0,u1=1;const dx=q[0]-p[0];if(Math.abs(dx)<1e-6){if(p[0]<xa||p[0]>xb)continue}else{const s=(xa-p[0])/dx,t=(xb-p[0])/dx;u0=Math.max(0,Math.min(s,t));u1=Math.min(1,Math.max(s,t));if(u0>u1)continue}
  for(const u of[u0,u1]){const y=p[1]+(q[1]-p[1])*u;a=Math.min(a,y);z=Math.max(z,y)}}
 if(a<1e8)return F<(a+z)/2;if(F>=y1)return false;if(F<=y0)return true;return x>x0?cx<x1:cx>x0}
// fences, hedges and sandbags are drawn under people; the stretches that stand in front of someone are drawn again over them, only
// where they are (pvFenceDraw keeps what it drew in V.FND: q = its box on the screen, dr = draws it again)
function ftFenceOver(x,y,who){const V=HS&&HS.PV;if(!V||!V.FND||!V.FND.length||!X||V.z)return;const o=dpWho(who),F=y+o[0],cx=cam.x+W/2,hw=o[1]>60?o[1]*.7:22,bx0=x-hw,bx1=x+hw,by0=Math.min(y-48,F-o[1]-6),by1=F+6;
 for(const f of V.FND){if(f.q[0]>bx1||f.q[2]<bx0||f.q[1]>by1||f.q[3]<by0)continue;let k=0;const P=f.h.P,pr=f.pr;
  for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if(Math.min(a[0],b[0])>bx1||Math.max(a[0],b[0])<bx0||!ftFrontP([a,b],x,F,cx))continue;const Q=[pr(a[0],a[1],0),pr(b[0],b[1],0),pr(b[0],b[1],f.H),pr(a[0],a[1],f.H)];
   let q0=1e9,q1=-1e9,r0=1e9,r1=-1e9;for(const p of Q){q0=Math.min(q0,p[0]);q1=Math.max(q1,p[0]);r0=Math.min(r0,p[1]);r1=Math.max(r1,p[1])}q0=Math.max(q0-4,bx0);q1=Math.min(q1+4,bx1);r0=Math.max(r0-3,by0);r1=Math.min(r1+3,by1);if(q1<=q0||r1<=r0)continue;
   if(!k){k=1;X.save();X.beginPath()}X.rect(q0,r0,q1-q0,r1-r0)}
  if(k){X.clip();
   // chain link is see-through: drawn twice it would show as a darker patch round them, so only about over their own outline
   if(f.soft){X.beginPath();X.arc(x,y-13,9.5,0,7);X.rect(x-7.5,y-9,15,F-y+11);X.clip()}try{f.dr()}finally{X.restore()}}}}
// ----- bases that match what is drawn -----
// the base of a kind whose usual box (OB[k].c) is not what its 3D piece covers on the ground, only for maps with collision at the feet:
// [x0,y0,x1,y1] from its x,y, a few of them (bs), or a round one {c:[x,y,r]}. so: shots fly over it. s: solid here although it usually is not (a chair, a
// pallet: nobody walks over them); a function of the prop when its size goes by its words. Measured from the models: tools/feet-audit.js --bases lists what doesn't match
const CMFTB={
 // seats and other low things people used to walk over
 trophy:{b:[-29,-18,29,0],s:1},couch:{b:[-31,-23,31,0],s:1},cooler:{b:[-14,-16,14,0],s:1,so:1},lockerx:{b:[-22,-16,22,0],s:1,so:1},fount:{b:[-7,-8,7,1],s:1,so:1},hbed:{b:[-15,-45,15,0],s:1,so:1},rubble:{b:[-16,-14,16,3],s:1,so:1},flagstand:{b:[-5,-10,5,0],s:1,so:1},
 prodround:{c:[0,-22,22],s:1,so:1},prodcart:{b:[-33,-30,33,0],s:1},prodbin:{b:[-18,-36,18,0],s:1,so:1},
 // signs: solid as wide as their board
 signboard:{b:[-69,-6,69,2],s:1},monosign:o=>{const w=mfMonoW(o)/2+2;return{b:[-w,-14,w,0],s:1}},entrysign:{b:[-20,-4,20,3],s:1,so:1},gatesign:{bs:[[-44,-5,-34,5],[34,-5,44,5]],s:1},
 // posts and poles: only their feet
 stopsign:{b:[-3,-4,3,2],s:1,so:1},schoolx:{b:[-3,-4,3,2],s:1,so:1},streetsign:{b:[-3,-4,3,2],s:1,so:1},parksign:{b:[-3,-4,3,2],s:1,so:1},lamp:{b:[-5,-8,5,2],s:1},floodlight:{b:[-6,-10,6,2],s:1},hoop:{b:[-6,-10,6,2],s:1},lotgate:{b:[-7,-17,7,1],s:1},lotgateup:{b:[-7,-17,7,1],s:1},flagpole:{b:[-6,-10,6,2],s:1},
 chair:{b:[-7,-11,7,2],s:1,so:1},ochair:{b:[-7,-13,7,2],s:1,so:1},stool:{b:[-5,-10,5,0],s:1,so:1},wc:{b:[-8,-28,8,-4],s:1},hplant:{b:[-6,-10,6,2],s:1,so:1},flamp:{b:[-5,-8,5,0],s:1,so:1},
 pallet:{b:[-16,-19,16,3],s:1,so:1},tire:{b:[-9,-14,9,4],s:1,so:1},panel:{b:[-12,-12,12,0],s:1},
 // furniture
 mbed:{b:[-30,-64,30,0]},bed:{b:[-18,-54,18,0]},fbed:{b:[-40,-14,40,0]},dress_s:{b:[-18,-26,18,-10]},dress_w:{b:[-30,-26,30,-10]},nstand:{b:[-11,-24,11,-10]},nstand2:{b:[-11,-12,11,0]},officedesk:{b:[-30,-28,31,0]},rbooth:{b:[-32,-44,32,0]},
 coffeetable:{b:[-27,-28,27,0]},sofa2:{b:[-23,-24,23,0]},sofa3:{b:[-34,-24,34,0]},tub:{b:[-26,-25,26,0]},shower:{b:[-19,-40,19,0]},msink:{b:[-12,-18,12,0]},toilet:{b:[-8,-25,8,-4]},kfridge:{b:[-15,-36,15,-8]},ufrz:{b:[-34,-16,34,0]},
 kc_range:{b:[-15,-28,15,-6]},kc_sink:{b:[-25,-26,25,-4]},kc_base:{b:[-17,-26,17,-4]},kc_long:{b:[-33,-24,33,0]},kisland:{b:[-28,-36,28,-8]},ktable_l:{b:[-30,-28,30,0]},ktable_s:{b:[-22,-18,22,0]},sdesk:{b:[-10,-14,10,0]},sdeskx:{b:[-11,-24,11,-6]},
 bchair:{b:[-10,-17,10,4]},tseats:{b:[-66,-14,66,0]},rdesk:{b:[-64,-18,64,0]},rdesk_s:{b:[-46,-18,46,0]},vault:{b:[-30,-10,30,0],s:1},fcab:{b:[-11,-26,11,0]},fcab3:{b:[-11,-26,11,0]},safe:{b:[-15,-14,15,0]},plant:{b:[-7,-9,7,4]},ctable:{b:[-59,-26,59,8]},
 // shops
 gshelf:{b:[-57,-18,57,2]},rxshelf:{b:[-57,-18,57,2]},wineshelf:{b:[-57,-18,57,2]},shelf:{b:[-43,-14,43,2]},freezer:{b:[-61,-20,61,2]},fridge:{b:[-34,-16,34,0]},produce:{b:[-37,-18,37,2]},display:{b:[-44,-15,44,1]},counter:{b:[-69,-17,69,1]},
 candy:{b:[-9,-13,9,1]},rack:{b:[-27,-10,27,1]},rack3:{b:[-52,-8,65,8]},checkout:{b:[-37,-14,37,0]},cart:{b:[-10,-8,10,4]},cartrow:{b:[-38,-10,36,3]},corral:{b:[-22,-91,22,3]},icebox:{b:[-32,-16,32,0]},propane:{b:[-28,-16,28,0]},vend3:{b:[-15,-22,15,0]},
 // work and yard
 box:{b:[-8,-9,8,2]},pbox:{b:[-20,-20,20,6]},bags:{b:[-11,-11,12,3]},bucket:{b:[-5,-10,5,0]},can:{b:[-8,-12,8,4]},can3:{b:[-8,-13,8,3]},can3i:{b:[-6,-10,6,2]},trash:{b:[-7,-11,7,3]},firebarrel:{b:[-8,-14,8,2]},forklift:{b:[-48,-26,50,2]},
 cvtun3:{b:[-14,-24,14,0]},wcont:{b:[-46,-29,47,1]},garageshelf:{b:[-47,-14,48,0]},hoserack:{b:[-17,-8,17,0]},dropbox:{b:[-12,-12,12,0]},pump:{b:[-13,-12,13,0]},airpump:{b:[-13,-10,16,0]},pillar:{b:[-8,-10,10,0]},cone:{b:[-6,-9,6,3]},
 plight:{b:[-7,-11,7,3]},hydrant:{b:[-6,-8,6,1]},mail:{b:[-4,-8,4,4]},rrxing:{b:[-4,-7,4,2]},rrxing2:{b:[-4,-7,4,2]},pricesign:{b:[-43,-5,43,3]},boxcar:{b:[-103,-40,103,0]},loco:{b:[-105,-41,109,0]},bus:{b:[-121,-48,121,4]},bus2:{b:[-121,-48,121,4]},guardbooth:{b:[-51,-87,51,3]},opengrave:{b:[-16,-48,37,0]},tirestack:{b:[-12,-19,12,5]},wheelb:{b:[-14,-15,18,0]},
 // outdoors
 fntn:{c:[0,-26,48]},boulder3:{c:[0,-5,30]},dirtpile:{c:[0,-17,16]},campring:{c:[0,-22,26]},tramp:{c:[0,-30,40]},picnic:{b:[-29,-44,29,4]},umb:{b:[-29,-14,29,-2]},gbench:{b:[-30,-34,30,-10]},doghouse:{b:[-14,-22,14,0]},rock:{b:[-13,-14,13,8]},
 stump:{b:[-8,-12,8,4]},bush:{b:[-12,-13,12,3]},pumpkins:{b:[-29,-19,29,0]},jack:{b:[-7,-11,7,3]},hay:{b:[-16,-16,16,0]},grill:{b:[-8,-14,8,0]},bigang:{b:[-11,-18,11,0]},g_obelisk:{b:[-8,-16,8,0]},
 jgym:{b:[-50,-15,50,6]},slide:{b:[-39,-17,42,1]},swing:{b:[-52,-12,52,6]},seesaw3:{b:[-59,-7,59,7]},sgoal3:{b:[-33,-27,33,1]},pgym3:{bs:[[-131,-48,112,0],[-103,-20,-71,42],[4,-20,25,81],[-106,-90,-68,-46],[-12,-76,40,-46]]}};
// CMFTBM[map id][kind]: the base of a kind on one map only (its model there differs, PVVPM, or the other maps stay as they are); CMFTM: the map whose boxes are being worked out (cmColl)
const CMFTBM={};let CMFTM='';
function cmFtBase(o){if(o.dc||o.fx||o.sh||o.sol===false)return null;
 // a vehicle: straight, its body and 1 px each side (hwCol has 4); at an angle, its body's own outline (hwCol lays a chain of squares
 // along it, short at the corners)
 if(o.veh){if(!cmSolid(o,'o'))return null;const v=cmVeh(o);if(!v)return null;const c=Math.cos(v.a),s=Math.sin(v.a);const L=v.L/2+2,W_=v.W/2,out=[];if(Math.abs(s)<.09||Math.abs(c)<.09){const a=Math.abs(s)<.09,w=a?v.L/2:W_+1,h=a?W_+1:v.L/2;return[[v.x-w,v.y-h,w*2,h*2,1]]}cmPolyBoxes([[-L,-W_],[L,-W_],[L,W_],[-L,W_]].map(p=>[v.x+p[0]*c-p[1]*s,v.y+p[0]*s+p[1]*c]),CMPOLYROW,1,out);return out}
 // the crafting bench: as wide as it is drawn at the best bench level among the players (crafting/benches.js), shots pass over it
 if(o.k=='craftbench'){let l=1;try{for(const p of typeof PL!='undefined'&&PL&&PL.length?PL:[S])l=Math.max(l,bpLv(p.ac)||1)}catch(e){}const w=BNW[Math.min(l,BNW.length-1)];return[[o.x-w/2,o.y-24,w,24,2]]}
 const T_=CMFTBM[CMFTM]&&CMFTBM[CMFTM][o.k]!==undefined?CMFTBM[CMFTM][o.k]:CMFTB[o.k],T=typeof T_=='function'?T_(o):T_;if(!T||!T.s&&!cmSolid(o,'o'))return null;const B=cmOB(o.k)||{},f=T.so?2:B.cf||1;let R;
 if(T.bs){R=[];for(const b of T.bs)R.push(...cmShapeBoxes(Object.assign({},o,{sh:cmTurnShape({t:'r',x:b[0],y:b[1],w:b[2]-b[0],h:b[3]-b[1]},o.r||0)}),f))}else if(T.c)R=cmShapeBoxes(Object.assign({},o,{sh:cmTurnShape({t:'c',x:T.c[0],y:T.c[1],r:T.c[2]},o.r||0)}),f);
 else{const q={t:'r',x:T.b[0],y:T.b[1],w:T.b[2]-T.b[0],h:T.b[3]-T.b[1]},r=((o.r||0)%360+360)%360;if(B.nr||!r)R=[[o.x+q.x,o.y+q.y,q.w,q.h,f]];else if(r%90==0)R=cmShapeBoxes(Object.assign({},o,{sh:cmTurnShape(q,r)}),f);
  else{R=[];const a=r*Math.PI/180,c=Math.cos(a),s=Math.sin(a);cmPolyBoxes([[T.b[0],T.b[1]],[T.b[2],T.b[1]],[T.b[2],T.b[3]],[T.b[0],T.b[3]]].map(p=>[o.x+p[0]*c-p[1]*s,o.y+p[0]*s+p[1]*c]),CMPOLYROW,f,R)}}
 return R}
// one object's boxes at the base, for such a map (cmColl; cmFtMove slides them all together afterwards)
function cmFtObjBoxes(o){return cmObjBoxes(o,0,cmFtBase(o)||cmObjBoxes0(o))}
// areas that stand up but were never solid: lockers, cubby shelves and kitchen lines along a wall (their whole box), and a round plaza's
// raised flower beds (perspective-yard.js pvpPlazaBeds: four arcs, R-30 to R-4 from the middle). Low ones let shots over
const CMFTA={lockers:1,cubbies:2,kline:2};
function cmFtArea(a){if(a.dc||a.sol===false)return[];const f=CMFTA[a.a];if(f&&a.w>0&&a.h>0)return[[a.x,a.y,a.w,a.h,f]];const out=[];
 if(a.a=='plaza'&&!(a.o&&a.o.beds===0)&&a.w>0){const R=Math.min(a.w,a.h)/2-8,cx=a.x+a.w/2,cy=a.y+a.h/2;if(R<60)return out;
  for(const[d0,d1]of[[20,70],[110,160],[200,250],[290,340]]){const O=[],I=[];for(let i=0;i<=10;i++){const t=(d0+(d1-d0)*i/10)*Math.PI/180;O.push([cx+Math.cos(t)*(R-4),cy+Math.sin(t)*(R-4)]);I.unshift([cx+Math.cos(t)*(R-30),cy+Math.sin(t)*(R-30)])}cmPolyBoxes(O.concat(I),CMPOLYROW,2,out)}}
 return out}
// a cast shadow is laid on the floor before the walls stand over it, so one that falls across a wall came out on the floor on its far
// side (someone right behind a house: their shadow in its kitchen). It ends at the wall. True when it clipped (the caller restores)
function ftShClip(x,fy){const V=HS&&HS.FT&&HS.PV;if(!V||!V.W||V.z)return false;let x1=1e9,y1=1e9;
 for(const w of V.W){if(w.x0>x+60||w.x1<x-3||w.y0>fy+48||w.y1<fy-3||w.walk||PVLOW[w.s])continue;if(w.x1-w.x0>=w.y1-w.y0){if(x>=w.x0-3&&x<=w.x1+3&&fy<=w.y0+4)y1=Math.min(y1,w.y0+1)}else if(fy>=w.y0&&fy<=w.y1+4&&x<=w.x0)x1=Math.min(x1,w.x0+1)}
 if(x1>1e8&&y1>1e8)return false;const a=x-120,b=fy-120;X.save();X.beginPath();X.rect(a,b,Math.min(x1,x+160)-a,Math.min(y1,fy+120)-b);X.clip();return true}
