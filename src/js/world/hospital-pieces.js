//# world/hospital-pieces.js — the Hospital 2.5D pass (Dec 12): its furniture, equipment, wall fixtures and hanging things as real 3D
//# pieces (world/perspective-yard.js pvpKit), built from each prop's own picture: the picture's front rows become the piece's upright
//# front, so drawers, screens, controls and signs stand up facing out, never lying on top. Before this most of them were their flat
//# picture stacked up (perspective-props.js PVPH), which read as raised flat sprites.
//# Kinds only the Hospital uses among the 2.5D maps go in PVVP (any 2.5D map that uses them gets the piece); kinds a protected 2.5D
//# map also uses (Dave's House, the School, the test room) go in PVVPM['builtin-hospital'] so those maps draw as before.
//# Tests and places without real canvases keep the old pictures. Flat maps never use any of this.
// ---- a piece from its picture ----
// P: {D (depth; default the ground box's), base (the picture's row at the floor; default its last), kz (height per picture row, 1),
//     wb (if a wall stands behind within wb px, the back reaches it), sh ('in' soft indoor shadow, 'wall' none), parts}
// Parts, s in the picture's columns (null: the solid columns of the rows used), t from the back (0) to the front (D), h up:
//  ['fb',s0,s1,t0,t1,y0,y1,top,side,tex] a box whose front is the picture's rows y0..y1 (its height those rows' place above base);
//     top: rows [r0,r1] of the picture, a colour, or null (the picture's colour, lighter); side: a colour or null (darker)
//  ['b',s0,s1,t0,t1,h0,h1,front,top,side] a box at heights h0..h1; front: rows [r0,r1], a colour or null
//  ['k',s0,s1,t,y0,y1,dh] a card: the picture's rows standing upright at t, seen from both sides, cut to the picture's outline
//     (monitors on a desk, a sign's board); dh lifts it
//  ['r',[s,t,h],[s,t,h],w,col] a bar     ['c',s,t,r,h0,h1,top,side,n] a round part     ['L'] the next layer (drawn after)
const HPSP=new Map();
function hpPic(o){const t=o.t!=null?o.t:o.tx!=null?o.tx:'',key=o.k+'|'+(o.c||'')+'|'+(o.vr!=null?o.vr:'')+'|'+t;if(HPSP.has(key))return HPSP.get(key);let s=null;
 // a prop drawn over everyone (B.ov: hanging signs, the pot rack) isn't painted into the map by cmProp: its own drawing, feet at the bottom middle
 try{const B=cmOB(o.k);if(B&&B.ov){s=pvMkC(B.w,B.h);const on=vRec.on;vRec.on=0;try{B.f(s.getContext('2d'),B.w/2,B.h,o.vr!=null?o.vr:.5,o.c,o.tx)}finally{vRec.on=on}}else s=pvMSprite(Object.assign({},o,{x:0,y:0,r:0}))}catch(e){s=null}HPSP.set(key,s);return s}
function hpCut(s,x,y,w,h){x=Math.max(0,Math.floor(x));y=Math.max(0,Math.floor(y));w=Math.max(1,Math.min(Math.ceil(w),s.width-x));h=Math.max(1,Math.min(Math.ceil(h),s.height-y));
 const C=s._hc||(s._hc={}),k=x+','+y+','+w+','+h;if(C[k])return C[k];const c=pvMkC(w,h);c.getContext('2d').drawImage(s,x,y,w,h,0,0,w,h);return C[k]=c}
// a box's top takes its picture across: its columns along the depth (pvvBox, made for cars seen from above), so a crop of a picture
// (columns along the piece, rows from back to front) is laid on a top turned over its diagonal
function hpCutT(s,x,y,w,h){const c0=hpCut(s,x,y,w,h);if(c0._t)return c0._t;const c=pvMkC(c0.height,c0.width),q=c.getContext('2d');q.setTransform(0,1,1,0,0,0);q.drawImage(c0,0,0);return c0._t=c}
function hpTone(hex,k){const n=parseInt(String(hex).slice(1),16);if(isNaN(n))return hex;return'#'+[n>>16,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(k>1?v+(255-v)*(k-1):v*k))).toString(16).padStart(2,'0')).join('')}
// the solid columns of rows y0..y1: [x0, x1+1] (null: none)
function hpCols(s,y0,y1){const q=pvOpq(s,Math.max(0,y0),Math.min(s.height,y1));return q[1]<q[0]?null:[q[0],q[1]+1]}
// a card's faces: front (+t) and back (−t), the picture cut to its outline (F.ak: no outline, its shading on the picture's own pixels)
function hpCard(K,s0,s1,t,h0,h1,tex){const W3=K.Fr.W3;for(const k of[1,-1]){const a=k>0?s0:s1,b=k>0?s1:s0;
 K.F.push({P:[W3(a,t,h1),W3(b,t,h1),W3(b,t,h0),W3(a,t,h0)],n:K.Fr.V3(0,k,0),tex,ak:1,O:W3(a,t,h1),Ua:pvvMul(K.Fr.V3(b-a,0,0),1/tex.width),Va:[0,0,-(h1-h0)/tex.height]})}return K}
function hpBuild(v,P){const o=v.o||{},s=v.flat?null:hpPic(o);if(!s)return null;const w=s.width,base=P.base!=null?P.base:s.height,kz=P.kz||1,D=P.D;
 const mc=pvMCol(s),sideC=hpTone(mc,.72),topC=hpTone(mc,1.12),K=pvpKit(v,w);let ext=0;
 if(P.wb){const b=spWallBack(v,D/2+P.wb+2);if(b!=null&&b>D/2&&b-D/2<=P.wb)ext=b-D/2}
 const T=t=>t-D/2,T0=t=>t<=.01?T(t)-ext:T(t),hz=y=>(base-y)*kz,rows=(r,s0,s1)=>Array.isArray(r)?hpCut(s,s0,r[0],s1-s0,r[1]-r[0]):null;
 const face=(f,s0,s1)=>typeof f=='string'?f:null;
 for(const p of P.parts){const ty=p[0];
  if(ty=='L'){K.layer();continue}
  if(ty=='r'){K.rod([p[1][0],T(p[1][1]),p[1][2]],[p[2][0],T(p[2][1]),p[2][2]],p[3],p[4]);continue}
  if(ty=='c'){K.cylAt(p[1],T(p[2]),p[3],p[4],p[5],p[6]||topC,p[7]||sideC,p[8]||10);continue}
  if(ty=='k'){const[,a,b,t,y0,y1,dh]=p,cs=a==null||b==null?hpCols(s,y0,y1):[a,b];if(!cs)continue;const tx=hpCut(s,cs[0],y0,cs[1]-cs[0],y1-y0);
   hpCard(K,cs[0],cs[1],T(t),hz(y1)+(dh||0),hz(y0)+(dh||0),tx);continue}
  let s0,s1,t0,t1,h0,h1,fr,tp,sd;
  if(ty=='fb'){let y0,y1;[,s0,s1,t0,t1,y0,y1,tp,sd]=p;if(s0==null||s1==null){const cs=hpCols(s,y0,y1);if(!cs)continue;s0=s0==null?cs[0]:s0;s1=s1==null?cs[1]:s1}h0=hz(y1);h1=hz(y0);fr=[y0,y1]}
  else{[,s0,s1,t0,t1,h0,h1,fr,tp,sd]=p;if(s0==null||s1==null){const r=Array.isArray(fr)?fr:Array.isArray(tp)?tp:null,cs=r?hpCols(s,r[0],r[1]):[0,w];if(!cs)continue;s0=s0==null?cs[0]:s0;s1=s1==null?cs[1]:s1}}
  const tx={};if(Array.isArray(fr))tx.pt=rows(fr,s0,s1);if(Array.isArray(tp))tx.top=hpCutT(s,s0,tp[0],s1-s0,tp[1]-tp[0]);
  const top=typeof tp=='string'?tp:topC,side=sd||sideC;
  if(typeof fr=='string'){const c=pvMkC(4,4),q=c.getContext('2d');q.fillStyle=fr;q.fillRect(0,0,4,4);tx.pt=c}
  K.box(s0,s1,T0(t0),T(t1),h0,h1,top,side,tx.pt||tx.top?tx:null)}
 if(P.fin)P.fin(K,T,hz,s,o);
 return K.done(P.H||hz(0))}
// a piece hung on the wall it stands against: P {h0 (its lower edge above the floor), kz, dz (how far it stands out), rows}
// The wall is looked for behind it first, then to its sides and in front (a door plate on a corridor's side wall); none: it stands
// on a short post (as it was on the floor, now upright).
// the wall behind (−t) within m px: {b: how far its face is, q: the wall} (as spWallBack, which gives only b)
function hpWallHit(v,m){const WS=PVMD&&PVMD.walls;if(!WS)return null;const dx=Math.sin(v.a),dy=-Math.cos(v.a);let best=null;
 for(const q of WS){const S_=CMWI[q.s];if(S_&&(S_.walk||S_.hid))continue;let t0=-1e9,t1=1e9;
  for(const[o,d,lo,hi]of[[v.x,dx,q.x,q.x+q.w],[v.y,dy,q.y,q.y+q.h]]){if(Math.abs(d)<1e-6){if(o<lo-.5||o>hi+.5){t0=1e9;break}}else{let a=(lo-o)/d,b=(hi-o)/d;if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b)}}
  if(t0<=t1&&t1>=0&&t0<=m&&t0>=-m&&(!best||t0<best.b))best={b:t0,q}}return best}
function hpWallSide(v,m){const tries=[0,Math.PI/2,-Math.PI/2,Math.PI];let best=null;for(const da of tries){const a=v.a+da,h=hpWallHit({x:v.x,y:v.y,a},m);if(h&&(!best||Math.abs(h.b)<Math.abs(best.b)-4))best={a,b:h.b,q:h.q}}return best}
function hpWallPiece(v,P){const o=v.o||{},s=v.flat?null:hpPic(o);if(!s)return null;const r=P.rows||[0,s.height],cs=hpCols(s,r[0],r[1]);if(!cs)return null;
 const kz=P.kz||1,H=(r[1]-r[0])*kz,h0=P.h0,dz=P.dz||1.5,W_=cs[1]-cs[0],f=hpWallSide(v,P.m||26),V=f?{x:v.x,y:v.y,a:f.a,o}:v,K=pvpKit(V,0),tb=f?-f.b:-dz/2;
 const tex=hpCut(s,cs[0],r[0],W_,r[1]-r[0]),side=P.side||hpTone(pvMCol(s),.6);
 K.box(-W_/2,W_/2,tb,tb+dz,h0,h0+H,side,side,{pt:tex});if(!f)K.rod([0,tb+dz/2,0],[0,tb+dz/2,h0],1.4,'#4a4e56');
 const M=K.done(h0+H);if(f)M.wq=f.q;return M}
// a hanging piece: the picture's rows as a card hung from the ceiling (PVH) on two wires, at h0
function hpHung(v,P){const o=v.o||{},s=v.flat?null:hpPic(o);if(!s)return null;const r=P.rows||[0,s.height],cs=hpCols(s,r[0],r[1]);if(!cs)return null;
 const kz=P.kz||1,H=(r[1]-r[0])*kz,K=pvpKit(v,0),W_=cs[1]-cs[0],x0=cs[0]-s.width/2,tex=hpCut(s,cs[0],r[0],W_,r[1]-r[0]);
 hpCard(K,x0,x0+W_,0,P.h0,P.h0+H,tex);if(P.wire!==0)for(const x of[x0+W_*.15,x0+W_*.85])K.rod([x,0,P.h0+H],[x,0,PVH-2],.7,'#3a3a40');
 return K.done(PVH)}
// registering: kinds others protected maps use go to the Hospital's own list
const HPMAP='builtin-hospital',HPOWN=new Set(['ivp','deskpc','exitsign','wcsign','hvent','ochair','plant','hplant','planter','tile','wc','bookshelf','chair','ctable','stall','plight','flagpole','bush','flower']);
// (This module loads after the other maps' piece modules, modules.txt, so none of them wraps or replaces what it registers.)
// (Dec 20, the merge with the Warehouse, Market and Main Street passes: the Hospital always keeps its own copy; a kind that already
// has a shared model keeps it (those maps' own modules give crate, fcab, sinkrow, stanch... models); and a shared model from here
// does not stand on the three maps polished without it (HPNOT: their counters and cabinets stay as the owner approved them))
const HPNOT=new Set(['builtin-warehouse','builtin-market','builtin-mainst']);
function hpSet(k,E){(PVVPM[HPMAP]||(PVVPM[HPMAP]={}))[k]=E;if(!HPOWN.has(k)&&!PVVP[k]){E.not=HPNOT;PVVP[k]=E}}
function hpReg(k,P){const m=v=>{const M=hpBuild(v,P);if(M&&P.sh!='sun')M.shadow=P.sh=='wall'?()=>{}:g=>pvpShadow(g,M.S,.25,.26);return M};hpSet(k,{m,d:P.D/2})}
function hpRegW(k,P){hpSet(k,{m:v=>{const M=hpWallPiece(v,P);if(M)M.shadow=()=>{};return M},d:0})}
function hpRegH(k,P){hpSet(k,{m:v=>{const M=hpHung(v,P);if(M)M.shadow=()=>{};return M},d:P.d||0,hung:1})}
// a model made by hand for a kind (m: v → pvpKit(…).done()), with the soft indoor shadow
function hpRegM(k,d,m,sh){hpSet(k,{m:v=>{const M=m(v);if(M&&sh!='sun')M.shadow=sh=='wall'?()=>{}:g=>pvpShadow(g,M.S,.25,.26);return M},d})}
// is this hanging (ceiling) prop drawn as a piece on this map? Then its flat overlay picture is left out (kit-effects.js cmFxData)
function hpHungOn(d,k){if(!d||!d.pv||typeof document=='undefined'||!document.createElement)return false;const m=PVVPM[d.id],E=(m&&m[k])||PVVP[k];return!!(E&&E.hung)}

// ---- the pieces ----
// cabinets, shelves and fridges: their picture is their front
hpReg('cabinet',{D:14,wb:12,parts:[['fb',null,null,0,14,1,36,'#a8aeb6']]});
hpReg('rxshelf',{D:16,wb:12,parts:[['fb',null,null,0,16,1,46,'#c8ccd4']]});
hpReg('giftshelf',{D:16,wb:12,parts:[['fb',null,null,0,16,2,72,'#e8dcc0']]});
hpReg('labfrz',{D:20,wb:16,parts:[['fb',null,null,0,20,1,91,'#e4e8ee']]});
hpReg('linen',{D:18,parts:[['fb',null,null,0,18,0,58,'#e8ecf0']]});
hpReg('trayrack',{D:18,parts:[['fb',null,null,0,18,0,80,'#c8ccd4']]});
hpReg('mtrolley',{D:18,parts:[['fb',null,null,0,18,0,70,'#d8dce4']]});
hpReg('kpantry',{D:16,wb:12,parts:[['fb',null,null,0,16,0,40]]});
hpReg('biobin',{D:16,parts:[['fb',null,null,0,16,0,30,'#c82a2a']]});
hpReg('htrash',{D:16,parts:[['fb',null,null,0,16,0,34,'#4a4e56']]});
hpReg('suppal',{D:18,parts:[['fb',null,null,0,18,0,48,'#c89a5a']]});
hpReg('fumehood',{D:30,wb:16,parts:[['fb',null,null,0,30,0,94,'#c8ccd4']]});
hpReg('mdrawers',{D:34,wb:20,kz:.85,parts:[['fb',null,null,0,34,0,112,'#b8bec8']]});
hpReg('xray',{D:18,parts:[['fb',null,null,0,18,4,40,'#c8ccd4']]});
hpReg('lockrow',{D:16,wb:12,kz:2,parts:[['fb',null,null,0,16,0,34,'#4a5a72']]});
hpReg('sbagw',{D:18,sh:'sun',kz:1.3,parts:[['fb',null,null,0,18,0,26,'#b8a070']]});
hpReg('crate',{D:20,sh:'sun',parts:[['fb',null,null,0,20,0,28]]});
hpReg('ammo',{D:14,sh:'sun',parts:[['fb',null,null,0,14,0,22]]});
hpReg('jersey',{D:16,sh:'sun',kz:1.4,parts:[['fb',null,null,0,16,0,20,'#c8c4bc']]});
hpReg('stershelf',{D:14,wb:12,parts:[['r',[3,1,0],[3,1,80],1.6,'#c8ccd4'],['r',[77,1,0],[77,1,80],1.6,'#c8ccd4'],
 ['fb',3,77,1,13,76,80,'#c8ccd4'],['fb',3,77,2,12,59,77,'#3a3d46'],['fb',3,77,1,13,56,60,'#c8ccd4'],['fb',3,77,2,12,40,57,'#3a6ad0'],['fb',3,77,1,13,36,40,'#c8ccd4'],
 ['fb',3,77,2,12,20,37,'#3a6ad0'],['fb',3,77,1,13,16,20,'#c8ccd4'],['fb',3,77,2,12,2,17,'#3a6ad0'],['L'],['r',[3,13,0],[3,13,80],1.6,'#c8ccd4'],['r',[77,13,0],[77,13,80],1.6,'#c8ccd4']]});
// counters and desks: the front panel below, a top, what stands on it as cards at the back
hpReg('counter',{D:16,parts:[['fb',null,null,0,16,8,40,[0,9]]]});
hpReg('nstation',{D:34,parts:[['fb',null,null,0,34,30,82,'#eef0f2'],['L'],['k',null,null,12,0,32]]});
hpReg('admdesk',{D:30,parts:[['fb',null,null,0,30,24,76,'#eef0f2'],['L'],['k',null,null,10,0,26]]});
hpReg('infodesk',{D:30,parts:[['fb',null,null,0,30,30,74,'#f0ece4'],['L'],['k',null,null,12,0,32]]});
hpReg('rxcounter',{D:26,parts:[['fb',null,null,4,26,34,70,[24,34]],['r',[20,2,36],[20,2,70],1.6,'#3a3d46'],['r',[164,2,36],[164,2,70],1.6,'#3a3d46'],['L'],['k',null,null,2,14,25],['k',null,null,1,0,14]]});
hpReg('servline',{D:30,parts:[['fb',null,null,0,30,30,70,[18,32]],['L'],['k',null,null,10,0,19]]});
hpReg('cbar',{D:28,parts:[['fb',null,null,0,28,32,66,'#4a3426'],['fb',null,null,0,12,9,32,'#5a5e66'],['L'],['k',null,null,1,0,9]]});
hpReg('drinkst',{D:20,wb:12,parts:[['fb',null,null,0,20,30,70,'#c8ccd4'],['fb',null,null,0,10,0,31,'#2a2a30']]});
hpReg('labbench',{D:28,wb:12,parts:[['fb',null,null,0,28,24,60,'#3a4048'],['r',[8,2,36],[8,2,60],1.4,'#8a9098'],['r',[136,2,36],[136,2,60],1.4,'#8a9098'],['fb',null,null,0,5,0,8,'#d8dce4'],['L'],['k',null,null,12,8,25]]});
hpReg('dishmach',{D:30,wb:12,parts:[['fb',0,34,0,30,52,80,'#c8ccd4'],['fb',34,77,0,30,0,80,'#b8bec8'],['fb',77,116,0,30,44,80,'#c8ccd4']]});
hpReg('anesth',{D:24,wb:16,parts:[['fb',null,null,0,24,22,70,'#e8ecf0'],['fb',null,null,2,12,0,23,'#2a2e38']]});
hpReg('medcart',{D:18,parts:[['fb',null,null,0,18,9,42,'#d02a2a'],['L'],['k',null,null,6,0,10]]});
hpReg('altar',{D:18,parts:[['fb',null,null,0,18,9,44,'#f0ece0'],['L'],['k',null,null,8,0,10]]});
// tables: a top (its picture seen from above), legs or a pedestal
hpReg('kprep',{D:26,parts:[['b',null,null,0,26,30,33,[30,34],[3,30],'#9aa0a8'],['r',[12,2,0],[12,2,30],1.6,'#8a9098'],['r',[116,2,0],[116,2,30],1.6,'#8a9098'],
 ['r',[12,24,0],[12,24,30],1.6,'#8a9098'],['r',[116,24,0],[116,24,30],1.6,'#8a9098'],['b',10,118,2,24,7,9,'#b8bec8','#c8ccd4'],['L'],['c',99,12,10,33,46,'#3a3d44','#a8aeb6',12]]});
hpReg('hctab',{D:14,parts:[['b',null,null,0,14,26,29,[22,26],[0,22]],['r',[8,7,0],[8,7,26],1.6,'#5a4030'],['r',[46,7,0],[46,7,26],1.6,'#5a4030']]});
hpReg('cmdtable',{D:30,sh:'sun',parts:[['b',null,null,0,30,26,29,null,[0,30]],['r',[6,3,0],[6,3,26],1.6,'#3a3a30'],['r',[74,3,0],[74,3,26],1.6,'#3a3a30'],['r',[6,27,0],[6,27,26],1.6,'#3a3a30'],['r',[74,27,0],[74,27,26],1.6,'#3a3a30']]});
hpReg('backtab',{D:22,parts:[['b',null,null,0,22,28,32,[24,28],[0,24]],['r',[8,2,0],[8,2,28],1.6,'#2a2a30'],['r',[82,2,0],[82,2,28],1.6,'#2a2a30'],['r',[8,20,0],[8,20,28],1.6,'#2a2a30'],['r',[82,20,0],[82,20,28],1.6,'#2a2a30']]});
hpReg('mayo',{D:16,parts:[['b',null,null,0,16,34,37,[12,15],[1,12]],['r',[20,8,3],[20,8,34],1.8,'#8a9098'],['b',8,32,4,12,0,3,'#2a2a30','#2a2a30']]});
hpReg('waterst',{D:14,parts:[['b',null,null,0,14,17,20,[24,28],'#d8dce4'],['r',[6,2,0],[6,2,17],1.6,'#5a5e66'],['r',[64,2,0],[64,2,17],1.6,'#5a5e66'],['r',[6,12,0],[6,12,17],1.6,'#5a5e66'],['r',[64,12,0],[64,12,17],1.6,'#5a5e66'],
 ['L'],['c',9,7,5.5,20,40,'#3a7ac8','#8ac0ec',10],['c',25,7,5.5,20,40,'#3a7ac8','#8ac0ec',10],['c',41,7,5.5,20,40,'#3a7ac8','#8ac0ec',10],['c',57,7,5.5,20,40,'#3a7ac8','#8ac0ec',10]]});
// equipment on stands
// the patient monitor: its trace keeps running on its screen (a hook: the piece is painted every frame; the flat one is hidden, o.pvh)
hpReg('vitals',{D:12,parts:[['b',6,24,0,12,0,3,'#2a2a30','#2a2a30'],['r',[15,6,3],[15,6,46],2,'#5a5e66'],['L'],['fb',null,null,3,8,0,24,'#2a2a30','#2a2a30']],
 fin:(K,T,hz,s,o)=>{if(!o||o.x==null)return;o.pvh=1;const W3=K.Fr.W3,tf=T(8)+.05,ph=cmR(o,0,71)*7;K.hook((g,pr)=>{const A=pr(...W3(3,tf,hz(3))),B=pr(...W3(27,tf,hz(3))),C=pr(...W3(3,tf,hz(20)));
  const u=(performance.now()/1000*.8+ph)%1;g.save();g.transform((B[0]-A[0])/24,(B[1]-A[1])/24,(C[0]-A[0])/17,(C[1]-A[1])/17,A[0],A[1]);g.beginPath();g.rect(0,0,24,17);g.clip();
  g.strokeStyle='#6aff9a';g.lineWidth=1;g.beginPath();for(let i=0;i<=24;i++){const k=((i/24)+1-u)%1,b=k>.42&&k<.5?(k<.45?-6:5):0;i?g.lineTo(i,9+b):g.moveTo(i,9+b)}g.stroke();
  g.fillStyle='rgba(0,0,0,.6)';g.fillRect(Math.round(u*24),0,3,17);g.restore()})}});
hpReg('o2rack',{D:12,parts:[['b',2,34,0,12,0,3,'#3a3a40','#2a2a30'],['c',5,6,3.4,3,40,'#e8ecf0','#3a9a5a',8],['c',13,6,3.4,3,40,'#e8ecf0','#3a9a5a',8],['c',20,6,3.4,3,40,'#e8ecf0','#3a9a5a',8],['c',28,6,3.4,3,40,'#e8ecf0','#3a9a5a',8],
 ['L'],['b',1,35,9,10.5,16,19,'#5a5e66','#4a4e56']]});
hpReg('hkiosk',{D:12,parts:[['b',8,28,0,12,0,3,'#5a5e66','#4a4e56'],['fb',null,null,4,8,34,59,'#e8ecf0'],['L'],['fb',null,null,2,10,0,35,'#e8ecf0']]});
hpReg('cardrack',{D:8,parts:[['fb',null,null,2,6,52,66,'#2a2a30'],['fb',null,null,1,7,0,53,'#e8ecf0']]});
hpReg('dirboard',{D:14,parts:[['b',18,72,0,14,0,3,'#5a5e66','#4a4e56'],['fb',null,null,6,8,98,112,'#3a3d46'],['L'],['fb',null,null,5,9,0,99,'#1e4a6e']]});
hpReg('qsign',{D:10,parts:[['r',[16,5,0],[16,5,34],1.8,'#3a3a40'],['r',[52,5,0],[52,5,34],1.8,'#3a3a40'],['b',10,58,1,9,0,2,'#3a3a40','#3a3a40'],['L'],['fb',null,null,4,6,0,44,'#e8c020']]});
hpReg('stanch',{D:8,parts:[['k',null,null,4,0,28]]});
hpReg('wetsign',{D:10,parts:[['k',null,null,5,0,36]]});
hpReg('scrubsink',{D:14,wb:12,parts:[['b',null,null,0,14,22,32,[30,34],[9,30],'#c8ccd4'],['r',[20,7,0],[20,7,22],2,'#4a4e56'],['r',[55,7,0],[55,7,22],2,'#4a4e56'],['r',[90,7,0],[90,7,22],2,'#4a4e56'],['L'],['k',null,null,1,0,9,32]]});
hpReg('planterb',{D:24,sh:'sun',parts:[['fb',null,null,0,24,44,76,'#5a4030'],['L'],['k',null,null,12,0,46,30]]});
hpReg('bollard',{D:8,sh:'sun',parts:[['c',7,4,3.5,0,30,'#e8c020','#c8a018',8]]});
hpReg('column',{D:20,parts:[['c',13,10,9,0,100,'#e8e4dc','#d8d4cc',14],['c',13,10,11,0,5,'#c8c4bc','#b8b4ac',14],['c',13,10,11,92,100,'#c8c4bc','#b8b4ac',14]]});
// the IV stand: a pole on a five-legged base, a bag hung from the hook (the Hospital's own; the School keeps its picture)
hpRegM('ivp',3,v=>{const K=pvpKit(v,0),M='#a8aeb6';for(let i=0;i<5;i++){const a=i/5*Math.PI*2+.3;K.rod([0,0,1.5],[Math.cos(a)*7,Math.sin(a)*7,1],1.4,'#5a5e66')}
 K.rod([0,0,1],[0,0,62],1.3,M).rod([-6,0,62],[6,0,62],1,M);K.layer().box(-7,-2,-1.6,1.6,44,58,'#d8ecf8','#bfe0f4').rod([-4.5,0,44],[-1,0,20],.6,'#d8ecf8');return K.done(62)});
// the OR light: a mount in the ceiling, two arms, two round lamp heads facing down (its lights stay its own, cmLt)
hpRegH('orlight',{d:28});PVVPM[HPMAP].orlight.m=v=>{const K=pvpKit(v,0),M='#d8dce4',D='#8a9098';K.rod([0,0,PVH-1],[0,0,88],2.4,D);
 for(const k of[-1,1]){const x=k*41,y=k<0?-2:2;K.rod([0,0,88],[x*.55,y,84],1.8,M).rod([x*.55,y,84],[x,y,76],1.6,M)}
 K.layer();for(const k of[-1,1])K.cylAt(k*41,k<0?-2:2,13,68,74,'#eef2f6','#c8ccd4',16);const M_=K.done(PVH);M_.shadow=()=>{};return M_};
hpRegH('hsign',{h0:74,kz:.7,rows:null,d:0});PVVPM[HPMAP].hsign.m=v=>{const o=v.o||{},s=v.flat?null:hpPic(o);if(!s)return null;
 // the board: the picture's lowest solid rows (the wires drawn above it are made as bars)
 const q=pvOpq(s,0,s.height);let y1=q[3]+1,y0=y1;const D=s.getContext('2d').getImageData(0,0,s.width,s.height).data,full=y=>{let n=0;for(let x=0;x<s.width;x++)if(D[(y*s.width+x)*4+3]>170)n++;return n};
 const n1=full(y1-4);while(y0>0&&full(y0-1)>n1*.6)y0--;const M=hpHung(v,{rows:[y0,y1],h0:76,kz:.8});if(M)M.shadow=()=>{};return M};
hpRegH('potrack',{h0:70,kz:.8,d:0});
// on walls: TVs, door plates, dispensers, light boxes, exit signs
hpRegW('tv_flat',{h0:50,rows:[0,24],dz:2.5,side:'#2a2c32',m:40});
hpRegW('dplate',{h0:56,dz:1,m:44});
hpRegW('sanit',{h0:38,dz:4});
hpRegW('xbox',{h0:46,dz:3,side:'#c8ccd4'});
hpRegW('wcsign',{h0:60,dz:1});
if(typeof spExit=='function')hpSet('exitsign',{m:v=>{const M=spExit(v);if(M)M.shadow=()=>{};return M},d:0});
// beds, stretchers and tables (their pictures are seen from above: the picture is their top)
hpReg('pbed',{D:100,wb:14,parts:[['b',6,54,6,94,6,14,null,'#9aa0a8','#8a9098'],['b',null,null,8,96,14,22,'#e8ecf0',[8,96],'#c8ccd4'],['b',null,null,0,5,0,36,'#f0f2f4','#f0f2f4','#d8dce4'],
 ['b',null,null,95,100,0,26,'#f0f2f4','#f0f2f4','#d8dce4'],['L'],['b',2,5,30,70,18,26,'#c8ccd4','#b8bec8'],['b',55,58,30,70,18,26,'#c8ccd4','#b8bec8']]});
hpReg('gurney',{D:64,parts:[['b',4,28,4,60,4,7,'#8a9098','#8a9098'],['r',[6,6,0],[6,6,20],1.4,'#8a9098'],['r',[26,6,0],[26,6,20],1.4,'#8a9098'],['r',[6,58,0],[6,58,20],1.4,'#8a9098'],['r',[26,58,0],[26,58,20],1.4,'#8a9098'],
 ['L'],['b',null,null,0,64,20,25,'#d8dce4',[2,66],'#a8aeb6']]});
for(const k of['cot','cotx'])hpReg(k,{D:56,parts:[['r',[4,3,0],[4,3,10],1.4,'#3a3a30'],['r',[26,3,0],[26,3,10],1.4,'#3a3a30'],['r',[4,53,0],[4,53,10],1.4,'#3a3a30'],['r',[26,53,0],[26,53,10],1.4,'#3a3a30'],['L'],['b',null,null,0,56,10,14,'#4a5a3a',[1,59],'#4a5a3a']]});
hpReg('ortable',{D:64,parts:[['b',26,46,22,42,0,3,'#3a3d46','#3a3d46'],['b',31,41,27,37,3,28,'#8a9098','#8a9098'],['L'],['b',16,56,0,64,28,33,'#3a4a60',[2,66],'#2a3040'],
 ['b',0,16,34,46,30,32,'#3a3d46',[38,50],'#2a2a30'],['b',56,72,34,46,30,32,'#3a3d46',[38,50],'#2a2a30']]});
hpReg('autopsy',{D:66,wb:14,parts:[['b',24,40,24,40,0,3,'#5a5e66','#5a5e66'],['b',27,37,27,37,3,30,'#9aa0a8','#9aa0a8'],['L'],['b',null,null,8,66,30,34,'#b8bec8',[8,72],'#8a9098'],
 ['b',null,null,0,8,30,42,[0,9],'#c8ccd4','#a8aeb6']]});
hpReg('obtable',{D:36,parts:[['b',null,null,0,36,0,24,null,[2,38]]]});
// seats: a back standing up (the picture's top rows its front), a seat (its middle rows from above)
hpReg('recl',{D:30,parts:[['b',null,null,8,30,0,14,[34,44],[14,34]],['b',null,null,0,8,0,36,[2,14],null],['L'],['b',2,8,6,30,0,20,null,null],['b',40,46,6,30,0,20,null,null]]});
hpReg('lounge',{D:24,parts:[['b',8,84,8,24,0,13,[40,50],[20,40]],['b',null,null,0,8,0,30,[6,20],[0,6]],['L'],['b',2,10,0,24,0,19,null,null],['b',82,90,0,24,0,19,null,null]]});
for(const[k,n]of[['wseat',118],['wseat2',66]])hpReg(k,{D:16,parts:[['b',6,n-6,6,12,7,10,'#5a5e66','#4a4e56'],['r',[18,9,0],[18,9,7],2,'#4a4e56'],['r',[n-18,9,0],[n-18,9,7],2,'#4a4e56'],
 ['L'],['b',null,null,2,16,10,13,[30,36],[16,32],'#2a4a9a'],['b',null,null,0,2,13,32,[2,17],'#2a4a9a','#2a4a9a']]});
hpReg('pew',{D:16,parts:[['b',3,9,0,16,0,14,'#4a2a16','#4a2a16'],['b',123,129,0,16,0,14,'#4a2a16','#4a2a16'],['L'],['b',null,null,3,16,12,15,[18,22],[11,19]],['b',null,null,0,3,14,32,[0,11],'#5a3a1e']]});
hpRegM('stool',4,v=>{const K=pvpKit(v,0);for(const[x,y]of[[-3,-3],[3,-3],[-3,3],[3,3]])K.rod([x,y,0],[x*.6,y*.6,18],1.2,'#5a3a1e');K.layer().cyl(5.5,18,20,'#9a6a3a','#7a4a26',12);return K.done(20)});
hpRegM('ochair',4,v=>{const K=pvpKit(v,0),D='#2a2c32',C='#3a3d46';for(let i=0;i<5;i++){const a=i/5*Math.PI*2;K.rod([0,0,1],[Math.cos(a)*6,Math.sin(a)*6,1],1.2,D)}K.rod([0,0,1],[0,0,11],1.6,D);
 K.layer().box(-7,7,-6,6,11,14,C,D).box(-7,7,-8,-6,14,30,C,D);return K.done(30)});
// the wheelchair (its picture is a side view): two big wheels, a seat, a back with handles, small wheels in front
hpRegM('wchair',5,v=>{const K=pvpKit(v,0),D='#2a2c32',M='#8a9098';K.box(-6,6,-5,5,12,14,'#3a3d46',D).box(4,6,-5,5,14,30,'#3a3d46',D).rod([6,-5,30],[9,-5,30],1.2,D).rod([6,5,30],[9,5,30],1.2,D).rod([-6,-5,2],[-6,5,2],1,M);
 K.layer();for(const t of[-7,7]){spDisc(K,0,t,10,10,D,null,16);spDisc(K,0,t+(t<0?-.4:.4),10,8,'#5a5e66',null,16)}for(const t of[-4,4])spDisc(K,-8,t,3,3,D,null,10);return K.done(30)});
// shared pieces drawn by the School's makers: the vending machine and the filing cabinet
if(typeof spVend=='function')hpRegM('vending',11,spVend);
if(typeof spFcab=='function')hpRegM('fcab',13,spFcab);
// the desk with a computer (the Hospital's own: the School keeps its picture)
hpReg('deskpc',{D:28,parts:[['b',null,null,0,28,26,29,[16,19],[13,18]],['fb',null,null,2,26,18,42,'#7a5a3a'],['L'],['b',30,50,10,13,29,30,'#2a2a30','#2a2a30'],['fb',null,null,12,14,0,13,'#2a2a30','#2a2a30']]});
hpReg('kfridge2',{D:28,wb:12,parts:[['fb',null,null,0,28,0,36,'#eef0f2']]});
// the courtyard: the statue on its plinth, benches, lamp posts (the School's lamp post)
hpReg('pstatue',{D:26,sh:'sun',kz:.8,parts:[['fb',null,null,0,26,94,128,'#a8a49a'],['L'],['k',null,null,13,0,95]]});
hpReg('pbench',{D:16,sh:'sun',parts:[['r',[8,4,0],[8,4,12],1.8,'#2a2a30'],['r',[56,4,0],[56,4,12],1.8,'#2a2a30'],['r',[8,14,0],[8,14,12],1.8,'#2a2a30'],['r',[56,14,0],[56,14,12],1.8,'#2a2a30'],
 ['L'],['b',null,null,4,16,12,15,[30,34],[12,30]],['b',null,null,0,3,15,30,[0,12],'#6a4a2a']]});
if(typeof pvpLamp=='function')hpSet('lampost',{m:pvpLamp,d:3});
// the rest of the Hospital's rooms: the staff room's table and microwave (on the counter), the washroom's sinks, toilets and the
// hand-sanitiser stand, the tents out front
hpReg('table',{D:20,parts:[['r',[6,3,0],[6,3,22],1.8,'#5a3a1e'],['r',[40,3,0],[40,3,22],1.8,'#5a3a1e'],['r',[6,17,0],[6,17,22],1.8,'#5a3a1e'],['r',[40,17,0],[40,17,22],1.8,'#5a3a1e'],
 ['L'],['b',null,null,0,20,22,26,[0,6],'#a8743e','#7a4a26']]});
hpReg('micro',{D:18,parts:[['b',null,null,2,16,30,44,[0,22],'#3a3d46','#2a2c32']]});
hpReg('sinkrow',{D:72,wb:10,parts:[['b',0,22,0,72,0,30,'#b8bec8',null,'#a8aeb6'],['L'],['b',0,22,0,72,30,33,null,[0,72],'#c8ccd4'],['b',20,24,0,72,33,60,'#c8ccd4',null,'#9ac8ec']]});
hpReg('hvent',{D:16,wb:12,parts:[['fb',null,null,0,16,0,62,'#e8ecf0']]});
hpRegM('wc',8,v=>{const K=pvpKit(v,0);K.box(-5,5,-8,-3,0,30,'#e8ecf0','#c8ccd4').layer().cylAt(0,2,5,0,14,'#f4f6f8','#d8dce4',12);return K.done(30)});
// a tent: its front picture (the gable, cut to its outline) at the front and the back, the roof's slopes between them
function hpTent(v,P){const o=v.o||{},s=v.flat?null:hpPic(o);if(!s)return null;const q=pvOpq(s,0,s.height),y0=q[2],y1=q[3]+1,top=hpCols(s,y0,y0+2),bot=hpCols(s,y1-3,y1);if(!top||!bot)return null;
 const K=pvpKit(v,s.width),D=P.D,T=t=>t-D/2,H=(y1-y0)*(P.kz||1),side=hpTone(pvMCol(s),.8),tex=hpCut(s,bot[0],y0,bot[1]-bot[0],y1-y0),W3=K.Fr.W3;
 K.F.push({P:[W3(top[0],T(0),H),W3(top[1],T(0),H),W3(top[1],T(D),H),W3(top[0],T(D),H)],n:[0,0,1],col:hpTone(side,1.1)});
 for(const[a,b,k]of[[top[0],bot[0],-1],[top[1],bot[1],1]]){const n=K.Fr.V3(k*H,0,Math.abs(a-b));const L_=Math.hypot(n[0],n[1],n[2])||1;K.F.push({P:k<0?[W3(b,T(0),0),W3(b,T(D),0),W3(a,T(D),H),W3(a,T(0),H)]:[W3(b,T(D),0),W3(b,T(0),0),W3(a,T(0),H),W3(a,T(D),H)],n:n.map(x=>x/L_),col:side})}
 hpCard(K,bot[0],bot[1],T(D),0,H,tex);K.S.push({P:[W3(bot[0],T(0),0),W3(bot[1],T(0),0),W3(bot[1],T(D),0),W3(bot[0],T(D),0)].map(p=>[p[0],p[1],H*.6])});return K.done(H)}
hpSet('medtent',{m:v=>hpTent(v,{D:90}),d:45});hpSet('mtent',{m:v=>hpTent(v,{D:70}),d:35});
