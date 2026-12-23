//# world/section3.js — Section 3's maps (Urban Outskirts, City Park, Downtown Zombville, Zombville Stadium, Zombville General with its roof and its garage) on the 2.5D view: which of the per-map systems they use, and what more than one of them needs (each map's own pieces: world/s3-<map>.js)
//# (The owner, Dec 22, 2026: "everything you did basically to update 2 goes into 3".) The first five maps are the quality benchmark; nothing here changes them or Section 2.
// The lists other modules keep per map, with these added: the newer drawing (PVNEW), pictures sized to the piece (PVTIGHT), and the piece sets that are
// opt-in per map: the yard's (PVYARD), the warehouse's (WHMAPS), the town's (TWN) and the store's (STN); long walls painted only where they are seen (PVWLONG)
const S3MAPS=['builtin-urban','builtin-park','builtin-downtown','builtin-stadium','builtin-hospital'],S3LEV=['builtin-hospital-roof','builtin-hospital-garage'],S3SET=new Set([...S3MAPS,...S3LEV]);
for(const m of S3SET)for(const L of[PVNEW,PVTIGHT,PVYARD,WHMAPS,TWN,STN,PVWLONG])L.add(m);
// models for one of these maps, or several, as s2Own: s3Own('urban', {kind: [builder v → pvpKit(…).done(H), d, base]}). Names: urban, park, downtown, stadium, hospital, hospital-roof, hospital-garage
const S3ALL=[...S3SET].map(m=>m.slice(8)),s3Own=s2Own;
// a vehicle's 3D model on these maps only (kinds that had none): s3Veh('citybus', v => …done(H))
function s3Veh(k,m){m.opt=S3SET;PVVK[k]=m}
// ---------- what Section 2 made that these maps have too ----------
// its vehicles (army trucks, semis, flatbeds, the taxi …) and its covered bodies
{const S23=new Set([...S2SET,...S3SET]);for(const k in PVVK)if(PVVK[k]&&PVVK[k].opt===S2SET)PVVK[k].opt=S23;for(const m of S3SET)S2BSET.add(m)}
// its pieces
s3Own(S3ALL,Object.fromEntries(['statue','lantern','log','rubble','rtable','fuel','dead','baretree','deadtree','broom'].map(k=>[k,S2SHARE[k]])));
PVTREEO.deadtree=new Set([...PVTREEO.deadtree||[]].filter(m=>!S3SET.has(m)));   // (a real tree of limbs, as in Section 2)
for(const n of S3ALL){const T=TPLTM['builtin-'+n]||(TPLTM['builtin-'+n]={});T.lantern=TPLTM['builtin-highway'].lantern}

// ---------- lit faces: signs, boards and screens that give their own light ----------
// M.lit = [() => a face {P, n, tex, O, Ua, Va, bare: 1} or null, …] on a model (or on one of its .also): drawn once more after the night is laid over the world (dpGlow), so that lit
// letters stay bright in the dark. Only the lit part belongs on the picture, the rest see-through. People who stand in front of it are left out
{const g0=dpGlow;dpGlow=function(){g0();const V=HS&&HS.PV;if(!V||!S3SET.has(HS.CM)||!HS.LT||!X||!X.save)return;const Z=V.z||PVZ,c={x:cam.x+W/2,y:cam.y+pvViewH()/2+(V.z?0:PVK)},pr=dpPr(c,Z),x0=cam.x-60,y0=cam.y-60,x1=cam.x+W+60,y1=cam.y+pvViewH()+60;
 for(const m of V.PP||[]){const L=m.v3&&m.v3.lit;if(!L||m.x>x1+200||m.x+m.w<x0-200||m.y>y1+300||m.y+m.h<y0-40||m.r&&m.r.a>.5)continue;const F=L.map(f=>f()).filter(Boolean);if(!F.length)continue;
  // (only where the faces are on the screen, and one cut for each person whose outline lies over them: a cut as large as the view cost half the frame in a crowded hall)
  let u0=1e9,v0=1e9,u1=-1e9,v1=-1e9;for(const f of F)for(const p of f.P){const s=pr(p[0],p[1],p[2]);u0=Math.min(u0,s[0]);v0=Math.min(v0,s[1]);u1=Math.max(u1,s[0]);v1=Math.max(v1,s[1])}u0-=3;v0-=3;u1+=3;v1+=3;if(u1<cam.x||u0>cam.x+W||v1<cam.y||v0>cam.y+pvViewH())continue;
  X.save();try{for(const p of PL.concat(zs))if(p&&!p.dead&&(p.hp==null||p.hp>0)&&p.y>m.y2-6&&p.y<m.y2+130&&p.x>m.x-60&&p.x<m.x+m.w+60){const r=p.t!=null&&ZT[p.t]?Math.max(1,(ZT[p.t].r||12)/12):1;if(p.x+10*r<u0||p.x-10*r>u1||p.y+13*r<v0||p.y-27*r>v1)continue;X.beginPath();X.rect(u0,v0,u1-u0,v1-v0);X.rect(p.x-10*r,p.y-27*r,20*r,40*r);X.clip('evenodd')}
   X.globalAlpha=m._oa==null?1:m._oa;const sm=X.imageSmoothingEnabled;X.imageSmoothingEnabled=true;pvvPainter(X,c,Z,pr).list(F);X.imageSmoothingEnabled=sm}catch(e){}finally{X.restore()}}}}

// ================= pieces more than one of these maps has =================
// Each after its flat picture (maps/props/kit-downtown.js, kit-stadium.js, kit-graveyard.js, military-camp-shared.js, houses.js), its words and colours kept.
const S3O='#16111c',s3R=(v,i)=>cmH(v.x,v.y,70+i),s3Tx=(key,w,h,fn)=>whTx('s3|'+key,w,h,fn);
// a box as whBox, its top's picture read from the front (whBox lays it along the piece: made for trucks)
function s3Box(K,s0,s1,t0,t1,h0,h1,top,side,T){const{top:tx,...R}=T||{};whBox(K,s0,s1,t0,t1,h0,h1,top,side,R);if(tx){const f=K.F[K.F.length-5],{W3,V3}=K.Fr;f.tex=tx;f.O=W3(s0,t0,h1);f.Ua=V3((s1-s0)/tx.width,0,0);f.Va=V3(0,(t1-t0)/tx.height,0)}return K}
// a thin plate turned by ang in its own plane (a crooked sign): its middle at (s, h), t0..t1 thick, its picture on the front and, with bk, on the back too
function s3Plate(K,tex,s,h,w,hh,ang,t0,t1,edge,bk){const{W3,V3}=K.Fr,c=Math.cos(ang),n=Math.sin(ang),at=(a,b,t)=>W3(s+a*c-b*n,t,h+a*n+b*c),C=[[-w/2,-hh/2],[w/2,-hh/2],[w/2,hh/2],[-w/2,hh/2]];
 for(let i=0;i<4;i++){const a=C[i],b=C[(i+1)%4],nx=(b[1]-a[1]),nh=-(b[0]-a[0]),l=Math.hypot(nx,nh);K.F.push({P:[at(...a,t0),at(...b,t0),at(...b,t1),at(...a,t1)],n:V3((nx*c-nh*n)/l,0,(nx*n+nh*c)/l),col:edge})}
 const u=[...V3(w/tex.width*c,0,0).slice(0,2),w/tex.width*n],d=[...V3(hh/tex.height*n,0,0).slice(0,2),-hh/tex.height*c];K.F.push({P:C.map(p=>at(...p,t1)),n:V3(0,1,0),col:edge,tex,O:at(-w/2,hh/2,t1),Ua:u,Va:d});
 K.F.push(bk?{P:C.map(p=>at(...p,t0)),n:V3(0,-1,0),col:edge,tex,O:at(w/2,hh/2,t0),Ua:u.map(x=>-x),Va:d}:{P:C.map(p=>at(...p,t0)),n:V3(0,-1,0),col:edge});
 const G=C.map(p=>s+p[0]*c-p[1]*n),H=C.map(p=>h+p[0]*n+p[1]*c),a=Math.min(...G),b=Math.max(...G),lo=Math.min(...H),hi=Math.max(...H),P=[[a,t0],[b,t0],[b,t1],[a,t1]].map(q=>W3(q[0],q[1],0));K.hide(P,lo,hi,C.flatMap(p=>[at(...p,t0),at(...p,t1)]));K.S.push({P:P.map(q=>[q[0],q[1],hi]),lo});return K}

// a part beside another across the piece (t), as biAt does along it: drawn only while the camera is on the k side of t = t0. Called before the other part for one side and
// after it for the other, it is always in the right order; again: its shadow and what it hides are counted already
function s3At(K,t0,k,fn,again){K.layer();const N=[K.S.length,K.BX.length,K.RX.length,K.HX.length],F=K.F;fn();const n=K.Fr.V3(0,k,0),p=K.Fr.W3(0,t0,0);for(const f of F){f.cn=n;f.cp=p}if(again){K.S.length=N[0];K.BX.length=N[1];K.RX.length=N[2];K.HX.length=N[3]}K.layer();return K}
// ---- a white folding chair (var .5 and up: tipped over on its back) ----
function s3FChair(v){const K=pvpKit(v,0),o=v.o||{},W='#efede7',G='#bebbb3',M='#8d939d',MD='#6c727c',tip=(+(o.vr??o.var)||0)>=.5,T=p=>tip?[p[0],12-p[2],p[1]+8.2]:p,rod=(a,b,w,c)=>K.rod(T(a),T(b),w,c),box=(s0,s1,t0,t1,h0,h1,top,side)=>tip?K.box(s0,s1,12-h1,12-h0,t0+8.2,t1+8.2,pcSh(side,1.08),side):K.box(s0,s1,t0,t1,h0,h1,top,side);
 for(const s of[-6.8,6.8]){rod([s,-6.6,.6],[s,5,14],1.5,MD);rod([s,6.6,.6],[s*.95,-7.4,30.5],1.5,M)}rod([-6.8,-4.6,3],[6.8,-4.6,3],1.1,MD);rod([-6.8,5,4],[6.8,5,4],1.1,M);K.layer();
 box(-7.4,7.4,-5.4,6.4,13.4,15,W,G);K.layer();box(-7.2,7.2,-8.1,-6.7,20.5,31,W,G);box(-5.6,5.6,-6.7,-6.5,22.5,29,W,'#dedbd3');return K.done(tip?16:31)}

// ---- a suitcase (var: its colour; .6 and up: covered in stickers): standing on its wheels, or lying flat ----
const S3CASE=['#2a4a7a','#8a2a2a','#33333c','#5a6a3a','#c8a040'];
function s3Case(v){const o=v.o||{},vr=+(o.vr??o.var)||0,C=S3CASE[Math.floor(vr*5)%5],D=pcSh(C,.66),L=pcSh(C,1.24),st=vr>=.6,flat=s3R(v,1)<.42,K=pvpKit(v,0),
 fr=s3Tx('case|'+C+'|'+(st?1:0),60,40,(q,w,h)=>{spR(q,C,0,0,w,h);spR(q,D,0,0,w,2);spR(q,D,0,h-2,w,2);spR(q,D,0,0,2,h);spR(q,D,w-2,0,2,h);spR(q,L,3,3,w-6,1.4);spR(q,'rgba(0,0,0,.22)',4,h/2-1,w-8,1.6);for(const x of[9,w-13]){spR(q,'#c9ccd2',x,h/2-4,4,7);spR(q,'#8a8e96',x,h/2+2,4,1.4)}
  if(st){spR(q,'#efece2',8,5,15,11);spR(q,'#c0392b',10,8,11,2);spR(q,'#5a5a5a',10,12,8,1);spR(q,'#d8432f',34,25,16,9);spR(q,'#fff',36,28,12,2);spR(q,'#7fa9cc',12,26,14,8);q.fillStyle='#e8c040';q.beginPath();q.arc(45,11,5,0,7);q.fill()}}),
 tp=s3Tx('caset|'+C,60,18,(q,w,h)=>{spR(q,L,0,0,w,h);spR(q,C,0,h/2-1.4,w,2.8);spR(q,'#23252b',w/2-9,h/2-2,18,4);spR(q,'#4a4e57',w/2-8,h/2-1.4,16,1.2)});
 if(flat){s3Box(K,-15,15,-10,10,1.4,10.4,C,D,{top:fr,pt:tp,nt:tp});K.box(-5,5,10,12.4,4.6,6.6,'#3a3d46','#23252b');for(const s of[-12,12])K.box(s-1.6,s+1.6,-12,-10,3,8.4,'#3a3d46','#23252b');return K.done(10.4)}
 for(const s of[-11.5,11.5])for(const t of[-3,3])K.box(s-1.4,s+1.4,t-1.4,t+1.4,0,2,'#3a3d46','#1c1d22');s3Box(K,-15,15,-5,5,2,22,L,C,{pt:fr,nt:fr,top:tp});for(const s of[-4.6,4.6])K.rod([s,0,22],[s,0,25],1.3,'#8a8e96');K.rod([-4.6,0,25],[4.6,0,25],1.7,'#2a2c33');return K.done(26)}

// ---- a police barricade: a blue POLICE board and a striped rail on two A-frames (pbarr), or knocked over (pbarrx) ----
const s3PolTx=()=>s3Tx('pol',124,24,(q,w,h)=>{spR(q,'#2546a4',0,0,w,h);spR(q,'#3a62c8',0,0,w,3);spR(q,'#1b3480',0,h-3,w,3);kpText(q,'POLICE LINE',w/2,h/2+.5,110,14,'#f4f4f0')}),
 s3StrTx=()=>s3Tx('str',124,14,(q,w,h)=>{spR(q,'#f0efe9',0,0,w,h);q.save();q.beginPath();q.rect(0,0,w,h);q.clip();q.fillStyle='#e07a1a';for(let x=-14;x<w;x+=22){q.beginPath();q.moveTo(x,h);q.lineTo(x+11,h);q.lineTo(x+11+h*.8,0);q.lineTo(x+h*.8,0);q.fill()}q.restore();spR(q,'rgba(0,0,0,.2)',0,h-2,w,2)});
function s3Barr(v){const K=pvpKit(v,0),W='#e9e8e2',D='#b4b2aa';for(const s of[-25,25]){for(const t of[-1,1])K.rod([s,t*9.5,0],[s,t*.8,37],2.6,W);K.rod([s,-5.6,15],[s,5.6,15],2,D)}K.layer();
 whBox(K,-31,31,3.4,5,23,35,'#3a62c8','#1b3480',{pt:s3PolTx(),nt:s3PolTx()});whBox(K,-31,31,6.4,7.9,9,15.6,'#f0efe9','#c9c7bf',{pt:s3StrTx(),nt:s3StrTx()});return K.done(37)}
function s3BarrX(v){const K=pvpKit({...v,a:v.a-.18},0),W='#e9e8e2',D='#b4b2aa';for(const s of[-25,25]){K.rod([s,8,3],[s,-26,1.4],2.6,W);K.rod([s,8,3],[s,-20,13],2.6,W);K.rod([s,-13,2],[s,-10,8.4],1.8,D)}K.layer();s3Box(K,-31,31,-1,10.6,3,4.6,'#2546a4','#1b3480',{top:s3PolTx()});s3Box(K,-31,31,-15,-8.6,2.2,3.7,'#f0efe9','#c9c7bf',{top:s3StrTx()});return K.done(14)}

// ---- a cardboard sign on a stick (its words), a little crooked ----
function s3Card(v){const o=v.o||{},[a,b]=kpLines(cmTxt(o.tx,30)||'HOSPITAL|THIS WAY →'),K=pvpKit(v,0),ang=((+(o.vr??o.var)||0)-.5)*-.2,F="'Comic Sans MS', cursive",
 tx=s3Tx('card|'+a+'|'+b,140,64,(q,w,h)=>{spR(q,'#c9a878',0,0,w,h);for(let x=5;x<w;x+=9)spR(q,'rgba(120,86,46,.13)',x,0,1.6,h);spR(q,'#b5935f',0,h-8,w,8);spR(q,'#d9bd92',0,0,w,2.4);q.fillStyle='rgba(120,80,40,.25)';q.beginPath();q.moveTo(w,0);q.lineTo(w-16,0);q.lineTo(w,13);q.fill();kpText(q,a.toUpperCase(),w/2,h*(b?.33:.5),w-14,22,'#1a1418',F);if(b)kpText(q,b.toUpperCase(),w/2,h*.7,w-14,19,'#961414',F);for(const x of[w/2-9,w/2+9])spR(q,'#8a8e96',x-1,4,2,3)});
 K.rod([0,-.6,0],[0,-.6,60],2.4,'#8a6a3a');s3Plate(K,tx,0,49,72,33,ang,.7,2.1,'#a07c4c',0);return K.done(68)}

// ---- a monument sign: a stone slab with a cap in a flower bed, its words on both faces ----
function s3Mon(v){const o=v.o||{},[a,b]=kpLines(cmTxt(o.tx,40)||'ZOMBVILLE GENERAL|HOSPITAL'),K=pvpKit(v,0),
 fc=s3Tx('mon|'+a+'|'+b,416,96,(q,w,h)=>{spR(q,'#c8c2b4',0,0,w,h);for(let y=0;y<h;y+=24)for(let x=(y/24%2)*-26;x<w;x+=52){const k=pvHash(x,y,5);spR(q,k<.5?'rgba(120,110,96,'+(.05+k*.16)+')':'rgba(255,255,250,'+((k-.5)*.22)+')',x,y,51,23);spR(q,'rgba(90,82,70,.28)',x+51,y,1.4,24)}for(let y=23;y<h;y+=24)spR(q,'rgba(90,82,70,.28)',0,y,w,1.4);
  spR(q,'#dcd6c8',20,12,w-40,h-24);spR(q,'#a29c8e',20,h-14,w-40,2.4);spR(q,'#f0ebde',20,12,w-40,2.4);kpText(q,a.toUpperCase(),w/2,h*(b?.38:.52),w-70,34,'#2a3a5a');if(b)kpText(q,b.toUpperCase(),w/2,h*.68,w-70,26,'#b8362a')}),
 bed=s3Tx('monb',230,30,(q,w,h)=>{spR(q,'#4a3b2c',0,0,w,h);for(let i=0;i<150;i++){const x=pvHash(i,1,9)*w,y=pvHash(i,2,9)*h;spR(q,['#4f8a3e','#3c7030','#62a04c'][i%3],x,y,5,4)}});
const fl=f=>{for(let i=f>0?1:0;i<30;i+=2){const s=-108+i*7.45,t=f*(9.5+s3R(v,i)*4),h=10.4+s3R(v,i+40)*3,c=['#f0c83a','#e8543a','#f4efe4','#d86aa8'][(i>>1)%4];K.rod([s,t,6],[s+1,t+f*.6,h+.6],1.2,'#3c7030');K.box(s-.6,s+2.6,t-1.4,t+1.6,h,h+2.4,c,pcSh(c,.78))}};
 s3Box(K,-114,114,-15,15,0,6,'#4f8a3e','#8b8578',{top:bed});s3At(K,0,1,()=>fl(-1));s3At(K,0,-1,()=>fl(1));K.box(-105,105,-8,8,6,12,'#b5afa1','#938d80');whBox(K,-101,101,-6,6,12,58,'#dcd6c8','#a8a294',{pt:fc,nt:fc});K.box(-105,105,-8.5,8.5,58,63,'#e6e1d4','#aba596');
 s3At(K,0,1,()=>fl(1),1);s3At(K,0,-1,()=>fl(-1),1);return K.done(63)}

// ---- a towable diesel generator (gen, running: its panel lit, exhaust out of the stack; genx: run dry, soot, a red lamp blinking) on its trailer ----
function s3Gen(v,on){const o=v.o||{};o.pvh=1;/* (its flat picture's own smoke and lamp are left out: drawn on the model) */const C=pcK(pcCol(o.c,PKGEN)),K=pvpKit(v,0),{W3}=K.Fr,O=S3O,key='gen|'+C.b+(on?1:0),L=80,x0=-33,x1=47,
 front=s3Tx(key+'f',160,62,(q,w,h)=>{spR(q,C.b,0,0,w,h);spR(q,C.ll,0,0,w,3);spR(q,C.d,0,h-7,w,7);for(const x of[54,56,104])spR(q,C.d,x,3,1.2,h-10);spR(q,C.d,6,14,44,34);for(let i=0;i<9;i++){spR(q,'#1c1d22',8+i*4.6,16,2.6,30);spR(q,C.l,8+i*4.6,16,.9,30)}
   spR(q,O,62,10,38,30);spR(q,'#2a2c32',63,11,36,28);for(const x of[69,83]){q.fillStyle='#d5d9df';q.beginPath();q.arc(x,21,5.2,0,7);q.fill();q.fillStyle='#c0392b';q.fillRect(x-.5,17,1.2,4.6)}for(let i=0;i<4;i++)spR(q,['#3a3d46','#3a3d46','#c0392b','#3a3d46'][i],66+i*7,31,4.6,4.6);spR(q,on?'#6aff7a':'#3a1a1a',92,15,4,4);spR(q,on?'#ffb030':'#2a2a2a',92,22,4,4);
   spR(q,'#8a8e96',62,43,38,1.4);q.fillStyle='#f0c020';q.beginPath();q.moveTo(113,28);q.lineTo(125,28);q.lineTo(119,17);q.fill();spR(q,O,118.4,20.4,1.4,4);spR(q,O,118.4,25.4,1.4,1.4);spR(q,'#efeee8',110,33,42,9);kpText(q,'DIESEL 60 kW',131,38,40,7,'#23252b');spR(q,'#8a8e96',146,12,4,12);
   if(!on){const g=q.createLinearGradient(110,0,160,0);g.addColorStop(0,'rgba(12,10,12,0)');g.addColorStop(1,'rgba(12,10,12,.72)');q.fillStyle=g;q.fillRect(100,0,60,h)}for(let i=0;i<16;i++)spR(q,'rgba(60,44,30,'+(.08+(i%3)*.06)+')',(i*37)%w,h-12-(i*7)%9,3+i%4,1.4)}),
 back=s3Tx(key+'b',160,62,(q,w,h)=>{spR(q,C.d,0,0,w,h);spR(q,C.l,0,0,w,3);spR(q,C.dd,0,h-7,w,7);for(const x of[10,88]){spR(q,C.dd,x,12,62,36);for(let i=0;i<13;i++){spR(q,'#1c1d22',x+2+i*4.6,14,2.6,32);spR(q,C.b,x+2+i*4.6,14,.9,32)}}}),
 end=s3Tx(key+'e',66,62,(q,w,h)=>{spR(q,C.d,0,0,w,h);spR(q,C.l,0,0,w,3);spR(q,'#1a1b20',8,10,w-16,40);for(let y=12;y<48;y+=4)spR(q,'#565a62',9,y,w-18,1.4);for(let x=12;x<w-12;x+=5)spR(q,'#3a3d44',x,11,1,38)}),
 top=s3Tx(key+'t',154,60,(q,w,h)=>{spR(q,C.ll,0,0,w,h);spR(q,C.l,2,2,w-4,h-4);spR(q,C.b,30,4,1.4,h-8);spR(q,C.b,104,4,1.4,h-8);spR(q,'#3a3d46',62,h/2-4,20,8);spR(q,'#8a8e96',64,h/2-1.4,16,2.8);q.fillStyle='#23252b';q.beginPath();q.arc(16,h/2,6,0,7);q.fill();if(!on){q.fillStyle='rgba(14,12,14,.5)';q.beginPath();q.arc(130,h/2,24,0,7);q.fill()}});
 // the frame, its axle, the tongue on its jack, two legs
 K.box(x0-2,x1+1,-13,13,6,9,'#3a3d46','#23252b');for(const t of[-9,9])K.rod([x0,t,7.4],[x0-20,0,7.4],2.6,'#4a4e57');K.rod([x0-20,0,7.4],[x0-26,0,8],3.4,'#3a3d46').rod([x0-15,0,0],[x0-15,0,14],2,'#8a8e96').box(x0-18,x0-12,-3,3,0,1.4,'#6a6e76','#3a3d46');for(const t of[-12,12])K.rod([x1-3,t,0],[x1-3,t,8],2,'#4a4e57');
 for(const sg of[-1,1]){whWheel(K,9,sg>0?16.6:-21.2,sg>0?21.2:-16.6,8.6,8.6,sg,'#1b191d','#9aa0a8')}K.layer();
 whBox(K,x0,x1,-16.5,16.5,9,40,C.l,C.d,{pt:front,nt:back,s0:end,s1:end});K.box(x0+2,x1-2,-14.5,14.5,40,43.4,C.ll,C.b);s3Box(K,x0+3,x1-3,-13.4,13.4,43.4,44,C.ll,C.b,{top});for(const sg of[-1,1])K.box(0,18,sg>0?16.5:-22,sg>0?22:-16.5,17.6,19.2,C.b,C.d);
 K.layer();K.rod([39,5,44],[39,5,58],3.4,'#4a4e57').rod([39,5,57],[43.5,5,61],3.2,'#33363e');for(const s of[x0+8,x1-22])K.rod([s,0,44],[s,0,47],1.4,'#8a8e96');const M=K.done(61),p=W3(44,5,62),lp=W3(13.6,16.8,31.6);
 if(on)M.also=[biSmoke(p,s3R(v,3),{up:34,n:4,r:2,gr:7,a:.34,c:'#8a8e96',dx:18,v:.62})];
 M.also=(M.also||[]).concat(biLive([M.bb[0],M.bb[3]+.4,M.bb[2],M.bb[3]+1.4],44,(g,pr)=>{const t=performance.now()/1000+s3R(v,4)*7;if((t*(on?1.6:.9))%1>(on?.5:.35))return;if(cam.y+H/2+PVK<lp[1])return;const q=pr(...lp);g.fillStyle=on?'#b8ffb0':'#ff3a2a';g.fillRect(q[0]-1.5,q[1]-1.5,3,3)}));
 return on?tpLit(M,K,[[13.6,17,31,'#8aff7a',22]]):M}

// ---- dropped riot gear: a clear shield, a helmet with its visor, a baton ----
function s3Riot(v){const K=pvpKit(v,0),tx=s3Tx('riot',60,38,(q,w,h)=>{spR(q,'#8fb2c8',0,0,w,h);spR(q,'#c4dcea',2,2,w-4,h-4);for(let i=0;i<5;i++)spR(q,'rgba(255,255,255,.4)',6+i*9,3+i*2,3,h-10);spR(q,'#16202c',10,12,w-20,14);kpText(q,'POLICE',w/2,19.4,w-24,11,'#f4f4f0');for(const[x,y]of[[4,4],[w-7,4],[4,h-7],[w-7,h-7]])spR(q,'#5a6a76',x,y,3,3)});
 const k2=pvpKit({x:K.Fr.W3(-12,-3,0)[0],y:K.Fr.W3(-12,-3,0)[1],a:v.a-.4},0);k2.box(-5,5,-2.4,2.4,0,2.4,'#2a2c33','#16181d');s3Box(k2,-15,15,-9.6,9.6,2.4,4,'#c4dcea','#7f9fb4',{top:tx});K.F.push(...k2.F);K.S.push(...k2.S);K.BX.push(...k2.BX);
 K.layer();K.cylAt(16,-2,7.4,0,4.6,'#2a2c33','#1b1d22',14);K.layer();twCone(K,16,-2,7.4,4.6,5.8,8.6,14,['#2e3038','#24262c','#1f2126','#2a2c32']);twCone(K,16,-2,5.8,8.6,2.4,11,14,['#3a3d46','#2e3038','#26282e','#33363e']);K.box(11.4,20.6,4.4,6.2,2,7.4,'#cfe4f0','#8fb2c8');K.layer();K.rod([3,9,1.4],[27,11,1.4],2.4,'#1f2126').rod([20,10.4,1.4],[20.5,14,1.4],1.8,'#1f2126');return K.done(11)}

// ---- a message trailer: its board on a mast over a striped trailer; the amber words change page by page, in dots of light on the board's own face ----
function s3LedTx(a,b){return s3Tx('led|'+a+'|'+b,212,88,(q,w,h)=>{spR(q,'#0b0b0f',0,0,w,h);q.fillStyle='rgba(255,170,40,.07)';for(let y=2;y<h;y+=4)for(let x=2;x<w;x+=4)q.fillRect(x,y,2,2);if(!a&&!b)return;q.fillStyle='#ffb02a';q.textAlign='center';q.textBaseline='middle';for(const[s,y]of b?[[a,24],[b,64]]:[[a,h/2]]){kpFit(q,s,w-14,30,'ui-monospace, Menlo, Consolas, monospace');q.fillText(s,w/2,y)}q.textAlign='left';q.textBaseline='alphabetic';
  q.fillStyle='rgba(8,8,12,.55)';for(let y=0;y<h;y+=4)q.fillRect(0,y,w,1.2);for(let x=0;x<w;x+=4)q.fillRect(x,0,1.2,h)})}
function s3Led(v){const o=v.o||{};o.pvh=1;const K=pvpKit(v,0),{W3,V3}=K.Fr,L_=dtLines(o.tx||OB.ledsign.dt,8).map(s=>s.toUpperCase()),n=Math.max(1,Math.ceil(L_.length/2)),P=2.6,ph=s3R(v,81)*9,
 str=s3Tx('ledst',188,20,(q,w,h)=>{spR(q,'#efeee8',0,0,w,h);q.save();q.beginPath();q.rect(0,0,w,h);q.clip();q.fillStyle='#e07a1a';for(let x=-20;x<w+10;x+=26){q.beginPath();q.moveTo(x,h);q.lineTo(x+13,h);q.lineTo(x+13+h*.7,0);q.lineTo(x+h*.7,0);q.fill()}q.restore();spR(q,'rgba(0,0,0,.25)',0,h-2.4,w,2.4)}),
 bk=s3Tx('ledbk',228,106,(q,w,h)=>{spR(q,'#2c2e35',0,0,w,h);for(const x of[2,w/3,w*2/3,w-5])spR(q,'#3f424b',x,0,3,h);spR(q,'#3f424b',0,h/2-1.5,w,3);spR(q,'#1c1d22',w/2-22,h/2-16,44,32);spR(q,'#8a8e96',w/2-18,h/2-2,10,4)});
 for(const sg of[-1,1])whWheel(K,20,sg>0?10:-14,sg>0?14:-10,7,7,sg,'#1b191d','#9aa0a8');for(const s of[-42,42])for(const t of[-8,8])K.rod([s,t,0],[s,t,9],1.8,'#6a6e76');for(const t of[-6,6])K.rod([-46,t,10],[-62,0,10],2.4,'#4a4e57');K.rod([-62,0,10],[-68,0,10],3,'#3a3d46');K.layer();
 whBox(K,-47,47,-9,9,8,18,'#4a4e57','#2a2c33',{pt:str,nt:str});K.box(-24,24,-7,7,18,26,'#e8a020','#b87a14');K.box(-22,22,-7.2,7.2,20,24,'#c8881a','#8a5c10');K.layer();K.box(-4,4,-3.4,3.4,26,46,'#9aa0a8','#6a6e76');K.layer();
 whBox(K,-57,57,-4.4,4.4,42,95,'#3a3d46','#26272d',{nt:bk});const pg=i=>s3LedTx(L_[i*2]||'',L_[i*2+1]||''),fc=tex=>({P:[W3(-53,4.6,46.5),W3(53,4.6,46.5),W3(53,4.6,90.5),W3(-53,4.6,90.5)],n:V3(0,1,0),col:'#0b0b0f',bare:1,tex,O:W3(-53,4.6,90.5),Ua:V3(106/212,0,0),Va:[0,0,-.5]});K.F.push(fc(s3LedTx('','')));
 K.box(-57,57,4.4,8,95,96.6,'#4a4e57','#2a2c33');for(const s of[-52,52])K.rod([s,0,96],[s,0,99.5],2.6,'#ffb02a');const M=K.done(97);
 const now=()=>{const u=(performance.now()/1000+ph)%(P*n);return(u%P)<=.25?null:fc(pg(Math.floor(u/P)))};M.lit=[now];M.also=[biLive([M.bb[0],M.bb[3]+.4,M.bb[2],M.bb[3]+1.4],97,(g,pr,c,Z)=>{const f=now();if(f)pvvPainter(g,c,Z,pr).list([f])})];
 return tpLit(M,K,[[0,5,68,'#ffb02a',46]])}

// ---- a portable toilet: ribbed blue walls, a white roof with its vent pipe, the door (var .6 and up: hanging open on the dark inside) ----
function s3Porta(v){const o=v.o||{},op=(+(o.vr??o.var)||0)>=.6,K=pvpKit(v,0),B='#2f6fd0',D='#2558ac',L='#5a93e8',H=68,
 wl=s3Tx('po|w',64,120,(q,w,h)=>{spR(q,B,0,0,w,h);spR(q,L,0,0,2,h);spR(q,D,w-2,0,2,h);for(let x=8;x<w-6;x+=10){spR(q,D,x,20,4,h-34);spR(q,L,x,20,1,h-34)}for(let y=7;y<16;y+=3)spR(q,'#16305e',10,y,w-20,1.4);spR(q,D,0,h-8,w,8);for(let i=0;i<12;i++)spR(q,'rgba(60,46,32,.22)',(i*23)%w,h-9-(i*5)%8,5,1.6)}),
 dr=s3Tx('po|d',50,108,(q,w,h)=>{spR(q,D,0,0,w,h);spR(q,B,2,2,w-4,h-4);for(let x=9;x<w-8;x+=9)spR(q,D,x,34,3.4,h-46);for(let y=8;y<18;y+=3)spR(q,'#16305e',9,y,w-18,1.4);spR(q,'#f0efe9',w/2-9,22,18,9);spR(q,'#23252b',w/2-6,24,3,5);spR(q,'#23252b',w/2+3,24,3,5);spR(q,S3O,w-11,54,7,9);spR(q,op?'#4ac05a':'#d8322a',w-9.6,55.4,4,3)});
 K.box(-18,18,-17,17,0,3,'#5a5e66','#3a3d44');
 if(op){// three walls and the inside: the bench with its lid, the paper
  const N='#1d4486';K.box(-17,17,-16,-14,3,H-6,D,'#173a76');whBox(K,-15,15,-14,-2,3,20,'#d9dade','#a4a8b0');K.cylAt(0,-8,5.4,20,21.6,'#efeee8','#c2c6cc',12);K.box(9,13,-13.8,-11,26,30,'#efeee8','#c9ccd2');K.layer();whBox(K,-17,-15,-16,16,3,H-6,L,B,{s0:wl});whBox(K,15,17,-16,16,3,H-6,L,B,{s1:wl});K.layer();
  // the door swung out on its hinge at the left
  const a=2.05,c=Math.cos(a),s=Math.sin(a),k2=pvpKit({x:K.Fr.W3(-15,16,0)[0],y:K.Fr.W3(-15,16,0)[1],a:v.a+a},0);whBox(k2,0,28,-1,1,4,H-8,L,B,{nt:dr,pt:dr});K.F.push(...k2.F);K.S.push(...k2.S);K.BX.push(...k2.BX);K.layer()}
 else{whBox(K,-17,17,-16,16,3,H-6,L,B,{nt:wl,s0:wl,s1:wl,pt:wl});whBox(K,-13,13,16,17.2,4,H-10,L,D,{pt:dr});K.layer()}
 K.box(-18.6,18.6,-17.6,17.6,H-6,H-2,'#f4f3ee','#c9ccd0');K.box(-14.6,14.6,-13.6,13.6,H-2,H+1.6,'#fbfaf6','#d9dbdf');K.rod([12,-11,H],[12,-11,H+9],2.6,'#8a8e96');return K.done(H+9)}

// ---- a worn couch with two seat cushions, a rip with the foam showing, a cushion of another colour ----
function s3Couch(v){const o=v.o||{},K=pvpKit(v,0),A='#6a4a8a',D='#4c3368',L='#8463a6',fb=(k,w,h,c)=>s3Tx('co|'+k+'|'+w,w,h,(q,W_,H_)=>{spR(q,c,0,0,W_,H_);for(let i=0;i<W_*H_/9;i++)spR(q,i%2?'rgba(255,240,255,.07)':'rgba(16,8,24,.09)',pvHash(i,k.length,3)*W_,pvHash(i,k.length,4)*H_,2,1.4);if(k=='s'){spR(q,'#d9c48a',W_*.62,H_*.3,9,5);spR(q,'#efe2b4',W_*.62+2,H_*.3+1,5,2.4)}});
 for(const s of[-27,27])for(const t of[-9,9])K.box(s-1.6,s+1.6,t-1.6,t+1.6,0,3,'#3a2a1c','#241a12');K.box(-31,31,-12,12,3,11,L,D);whBox(K,-31,31,-13,-6,3,31,L,A,{pt:fb('b',62,20,A)});K.box(-31,31,-13,-5.4,29,32.6,L,A);K.layer();
 for(const[a,b]of[[-23.6,-.5],[.5,23.6]])s3Box(K,a,b,-6,11.4,11,16.6,L,A,{top:fb('s',46,34,L)});K.layer();for(const sg of[-1,1]){const a=sg<0?-31:24,b=sg<0?-24:31;K.box(a,b,-12,12.4,3,21,A,D);K.box(a-.6,b+.6,-12.4,12.8,21,23.6,L,A)}K.layer();
 const k2=pvpKit({x:K.Fr.W3(-15,-1,0)[0],y:K.Fr.W3(-15,-1,0)[1],a:v.a+.3},0);k2.box(-6,6,-3,1.4,16.6,26.4,'#c8b070','#a08a4e');K.F.push(...k2.F);K.BX.push(...k2.BX);return K.done(33)}

// ---- a cooler: a blue box, a white lid, its handle folded down ----
function s3Cooler(v){const K=pvpKit(v,0),fr=s3Tx('cool',56,24,(q,w,h)=>{spR(q,'#2f7ad0',0,0,w,h);spR(q,'#5a9ae6',0,0,w,2);spR(q,'#1f5aa6',0,h-4,w,4);spR(q,'#efeee8',w/2-10,7,20,8);spR(q,'#c0392b',w/2-7,9,14,4);spR(q,'#1f5aa6',4,6,6,5);spR(q,'#1f5aa6',w-10,6,6,5)});
 whBox(K,-14,14,-8,8,0,12,'#5a9ae6','#1f5aa6',{pt:fr,nt:fr});K.box(-14.6,14.6,-8.6,8.6,12,16,'#f4f3ee','#c9ccd0');K.box(-10,10,-5,5,16,16.8,'#ffffff','#d9dbdf');for(const s of[-15.4,15.4])K.rod([s,-5,9],[s,5,9],1.6,'#8a8e96');return K.done(17)}

// ---- a hospital's emergency entrance canopy: a deck on two columns out front and its beam to the building behind, EMERGENCY along the front and round the sides. It hangs over
// people (nothing solid under it but the columns) and goes see-through over them ----
function s3ErCanopy(v){const K=pvpKit(v,0),{W3}=K.Fr,A=130,T0=-75,T1=75,h0=104,h1=124,
 tp=s3Tx('er|t',260,150,(q,w,h)=>{spR(q,'#c9cdd5',0,0,w,h);spR(q,'#dfe3e9',0,0,w,6);for(let y=22;y<h-4;y+=22)spR(q,'#b3b8c1',2,y,w-4,1.6);for(let x=52;x<w;x+=52)spR(q,'#bcc1ca',x,2,1.2,h-4);for(const[x,y]of[[60,40],[190,84]]){spR(q,'#8d939d',x,y,20,20);spR(q,'#a9afb8',x+2,y+2,16,16)}spR(q,'rgba(80,70,60,.13)',30,96,70,24);for(const s of[0,w-3])spR(q,'#9aa0aa',s,0,3,h);spR(q,'#9aa0aa',0,h-3,w,3)}),
 fr=s3Tx('er|f',520,40,(q,w,h)=>{spR(q,'#b8281e',0,0,w,h);spR(q,'#d8433a',0,0,w,4);spR(q,'#7e1812',0,h-4,w,4);kpText(q,'EMERGENCY',w/2,h/2+1,300,28,'#f8f6f0')}),sd=s3Tx('er|s',300,40,(q,w,h)=>{spR(q,'#b8281e',0,0,w,h);spR(q,'#d8433a',0,0,w,4);spR(q,'#7e1812',0,h-4,w,4);kpText(q,'EMERGENCY',w/2,h/2+1,190,20,'#f8f6f0')}),
 un=s3Tx('er|u',260,150,(q,w,h)=>{spR(q,'#7d828c',0,0,w,h);for(let x=26;x<w;x+=52)for(let y=30;y<h;y+=45){spR(q,'#f8f3dc',x-9,y-3,18,6);spR(q,'#5c616a',x-10,y-4,20,1)}});
 const post=(s,t)=>{const k=pvpKit({x:W3(s,t,0)[0],y:W3(s,t,0)[1],a:v.a},0);k.box(-8,8,-8,8,0,5,'#6a6e76','#4a4d55');k.box(-5,5,-5,5,5,h0,'#c2c6cd','#8d929c');k.box(-5.4,5.4,-5.4,5.4,8,30,'#e8b830','#b88a1c');return k.done(h0)};
 K.box(-A,A,T0,T1,h0,h1,'#c9cdd5','#8d929c');const F=K.F;F.length=0;s3Box(K,-A,A,T0,T1,h0,h1,'#c9cdd5','#b8281e',{top:tp,pt:fr,nt:fr,s0:sd,s1:sd});const M=K.done(h1);biOver(M,h0,{B:[[...M.bb,h0,h1]],mn:.26,mz:.4});M.ovm=.26;
 M.also=[post(-112,58),post(112,58),post(-112,-58),post(112,-58)];return M}

// (so: shots go over it: low things and open frames only. Whatever is solid and over about 44 high stops them, as it did on the flat map: tools/solid-diff.js)
const S3SHARE={fchair:[s3FChair,2],suitcase:[s3Case,5],pbarr:[s3Barr,4,{b:[-31,-10,31,5],s:1,so:1}],pbarrx:[s3BarrX,6],cardsign:[s3Card,2,{b:[-3,-5,3,1],s:1}],monsign:[s3Mon,15,{b:[-113,-30,113,0],s:1}],
 gen:[v=>s3Gen(v,1),17,{b:[-36,-33,50,0],s:1}],genx:[v=>s3Gen(v,0),17,{b:[-36,-33,50,0],s:1}],riot:[s3Riot,8],ledsign:[s3Led,10,{b:[-48,-20,48,0],s:1}],porta:[s3Porta,17,{b:[-18,-34,18,0],s:1}],tent:[foTent,31,{b:[-40,-62,40,-4],s:1}],
 couch:[s3Couch,13,{b:[-31,-25,31,0],s:1,so:1}],cooler:[s3Cooler,8,{b:[-14,-16,14,0],s:1,so:1}],ercanopy:[s3ErCanopy,75,{bs:[[-119,-24,-105,-10],[105,-24,119,-10],[-119,-140,-105,-126],[105,-140,119,-126]],s:1}]};
s3Own(S3ALL,S3SHARE);
for(const m of S3SET)PVVPM[m].ercanopy.hung=1;   // (hangs over people: its flat picture is left out, hpHungOn)
PVTREEO.canopytree=new Set([...PVTREEO.canopytree||[],...S3SET]);
