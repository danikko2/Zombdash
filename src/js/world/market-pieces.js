//# world/market-pieces.js — Hometown Market in 2.5D (Dec 11, 2026; the owner: every map, everything standing up). On top of the
//# Warehouse pieces (world/warehouse-pieces.js; the opt-in furniture there stands up here too): the store fixtures as boxes built
//# from their own pictures (PVMB, perspective-models.js: gondolas, fridges, freezers, counters, cases, the checkout lanes, kiosks...),
//# signs on their walls (whWallPic: the store sign, department signs; restroom signs stick out from the wall as blade signs), shopping
//# carts, nested cart rows and cart corrals, street trees, SUVs, vans and the semi cab, and counters (counter areas) standing up.
//# Kinds that also stand on an approved 2.5D map (the School, Zombville General, Dave's House) stand up only on WHMAPS maps.
WHMAPS.add('builtin-market').add('builtin-mainst');if(typeof PVYARD!='undefined')PVYARD.add('builtin-market').add('builtin-mainst');   // the Market's bushes and rocks too

// ---- store fixtures from their own pictures (pvModel's boxes): [split (a fraction of the picture's height: the rows above it are the top,
// the rest the front), depth, height, back (from the prop's feet: its ground box)] ----
Object.assign(PVMB,{gshelf:[.06,16,56,-16],wineshelf:[.06,16,56,-16],fridge:[.04,16,66,-16],freezer:[.88,18,30,-18],display:[.5,14,30,-14],produce:[.6,16,28,-16],
 checkout:[.55,12,28,-12],icebox:[.03,16,44,-16],propane:[.04,16,48,-16],safe:[.04,14,34,-14],espresso:[.1,12,30,-12],atm:[.03,10,46,-10],selfco:[.02,14,46,-14],
 candy:[.03,12,44,-12],soilbags:[.5,16,18,-16],pumpkins:[.45,14,22,-14],dumpster:[.1,22,34,-22],newsb:[.12,6,26,-6],trash:[.12,8,22,-8],lane:[.999,100,28,-100],
 signboard:[.02,3,46,-6],rack:[.15,10,44,-10],
 counter:[.3,16,34,-16],cabinet:[.04,10,36,-10],flowers:[.55,14,22,-14],rxshelf:[.06,16,56,-16]});
for(const k of['gshelf','wineshelf','fridge','freezer','display','produce','checkout','icebox','propane','safe','espresso','atm','selfco','candy','soilbags','pumpkins','dumpster','newsb','trash','lane','signboard','rack','counter','cabinet','flowers','rxshelf'])PVMK.add(k);
for(const k of['counter','cabinet','flowers','rxshelf'])PVMOPT[k]=WHMAPS;   // also on Zombville General: unchanged there

// ---- a sign on a wall (its own picture on a thin board): the store sign over the glass front, the department signs over the doors.
// o: {h0 the board's bottom, m how far the wall may be, blade: a sign sticking out from the wall, both faces its picture} ----
function whWallPic(v,P){const o=v.o;if(!o||typeof pvMSprite!='function')return null;const s=pvMSprite(o);if(!s)return null;const[a0,a1,t0,b1]=pvOpq(s,0,s.height);if(a1<0)return null;
 const w=a1-a0+1,h=b1-t0+1,tex=pvvMk(w,h,q=>q.drawImage(s,a0,t0,w,h,0,0,w,h)),F=whWallFace(v.x,v.y,P.m||30);if(!F)return null;const K=pvpKit({x:v.x,y:v.y,a:F.a},0),h0=P.h0,bk=pcSh(pvMCol(tex),.6);
 if(P.blade){const L=Math.min(22,w);whBox(K,-1,1,-F.d,-F.d+L,h0,h0+h*L/w,bk,'#16111c',{s0:tex,s1:tex});K.rod([0,-F.d,h0+h*L/w+1],[0,-F.d+L,h0+h*L/w+1],1,'#5a5e66')}
 else whBox(K,-w/2,w/2,-F.d,-F.d+2,h0,h0+h,bk,'#16111c',{pt:tex});const M=K.done(h0+h);M.wm=1;return M}
// the nearest wall face around (x, y) within m: {a: the pvpKit angle that turns −t to it, d: how far}
// (doors: door walls count too. An awning hangs over its shop's doorway, and the wall there is the door itself: without them the
// bank's awning, centred on its door, found the end of the window wall beside it and hung sideways out over the lobby.)
function whWallFace(x,y,m,doors){const W=typeof PVMD!='undefined'&&PVMD&&PVMD.walls;if(!W)return null;let best=null;
 for(const[dx,dy,a]of[[-1,0,-Math.PI/2],[1,0,Math.PI/2],[0,-1,0],[0,1,Math.PI]])for(const w of W){if(!doors&&typeof CMWI!='undefined'&&CMWI[w.s]&&CMWI[w.s].walk)continue;let d;
  if(dx){if(y<w.y-2||y>w.y+w.h+2)continue;d=dx<0?x-(w.x+w.w):w.x-x}else{if(x<w.x-2||x>w.x+w.w+2)continue;d=dy<0?y-(w.y+w.h):w.y-y}if(d>=-3&&d<=m&&(!best||d<best.d))best={d:Math.max(0,d),a}}return best}

// ---- the shopping cart (cart): a wire basket on a frame and four castors, its red handle at the back (−s) ----
const whWire=()=>whTx('ct|w',20,12,(q,w,h)=>{q.strokeStyle='#c8ccd4';q.lineWidth=1;q.strokeRect(.5,.5,w-1,h-1);q.strokeStyle='rgba(200,204,212,.75)';for(let x=3;x<w;x+=3){q.beginPath();q.moveTo(x+.5,0);q.lineTo(x+.5,h);q.stroke()}for(let y=4;y<h;y+=4){q.beginPath();q.moveTo(0,y+.5);q.lineTo(w,y+.5);q.stroke()}});
function whCart(K,s,t,M='#9aa0a8',R='#d83a2e'){const wire=whWire(),Fr=K.Fr;for(const[ds,dt]of[[-8,-5],[-8,5],[8,-5],[8,5]]){K.cylAt(s+ds,t+dt,1.6,0,2.4,'#2a2a30','#16111c',6)}
 K.rod([s-9,t-5,3],[s+9,t-5,3],1.2,M).rod([s-9,t+5,3],[s+9,t+5,3],1.2,M).rod([s-9,t-5,3],[s-10,t-6,10],1.2,M).rod([s-9,t+5,3],[s-10,t+6,10],1.2,M).rod([s+9,t-5,3],[s+10,t-6,10],1.2,M).rod([s+9,t+5,3],[s+10,t+6,10],1.2,M);
 whBox(K,s-10,s+10,t-6,t+6,10,21,'rgba(150,156,166,.25)','rgba(150,156,166,.15)',{s0:wire,s1:wire,nt:wire,pt:wire});K.rod([s-12,t-6,22],[s-12,t+6,22],1.8,R).rod([s-10,t-6,21],[s-12,t-6,22],1,M).rod([s-10,t+6,21],[s-12,t+6,22],1,M);
 K.S.push({P:[[s-10,t-6],[s+10,t-6],[s+10,t+6],[s-10,t+6]].map(([a,b])=>Fr.W3(a,b,21))});return K}
function whCartP(v){const K=pvpKit(v,0);whCart(K,0,0);const M=K.done(23);M.over=1;return M}   // over: wire, seen through (depth-order.js)
// ---- a row of carts pushed together (cartrow), five nested ----
function whCartRow(v){const K=pvpKit(v,0);for(let i=0;i<5;i++){whCart(K,-28+i*13,0);K.layer()}const M=K.done(23);M.over=1;return M}
// ---- the cart corral (corral): two rails on posts, a red end panel with its sign, carts nested inside (front of the carts to +t) ----
function whCorral(v){const L=96,K=pvpKit({x:v.x,y:v.y,a:v.a+Math.PI/2},L),M='#9aa0a8',R='#c83a2e',H=30;
 for(const t of[-21,21]){for(const s of[2,L/2,L-2])K.rod([s,t,0],[s,t,H],2.2,M);K.rod([2,t,H],[L-2,t,H],2,M).rod([2,t,H*.55],[L-2,t,H*.55],1.6,M)}
 const sg=whTx('co|s',40,22,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,R,1,1,w-2,h-2);spPix(q,'CART',w/2,4,'#f4f0e4',1,'c');spPix(q,'RETURN',w/2,12,'#f4f0e4',1,'c')});
 whBox(K,L-3,L,-22,22,H-2,H+20,R,'#16111c',{s1:sg,s0:sg});for(const t of[-20,20])whBox(K,L-2.5,L-.5,t-1,t+1,0,H,R,R);
 const KC=pvpKit({x:v.x,y:v.y,a:v.a-Math.PI/2+Math.PI},0);for(let i=0;i<4;i++){whCart(KC,-36+i*13,0);KC.layer()}K.F.push(...KC.F);K.S.push(...KC.S);K.hide([[-48,-6],[16,-6],[16,6],[-48,6]].map(p=>KC.Fr.W3(p[0],p[1],0)),0,20);return K.done(H+20)}
// ---- the street tree (stree): a trunk in its grate, a lumpy crown of leaves high up ----
function whStree(v){const K=pvpKit(v,0),sd=1+(((v.x*7+v.y*3)|0)%9),G=['#2f6b34','#3a7d3e','#46914a','#53a356'];whBox(K,-7,7,-7,7,0,.8,'#4a4e56','#3a3e46');
 K.rod([0,0,0],[0,0,34],4.4,'#5a3e24').rod([0,0,24],[6,-2,34],2,'#5a3e24').rod([0,0,26],[-6,2,36],2,'#5a3e24');
 const C=pvpKit(v,0);spLump(C,0,0,24,30,sd,(i,j)=>G[Math.min(3,i+(j%3==0?1:0))],[[0,.5],[.25,1],[.62,.96],[1,.42]]);for(const f of C.F)for(const p of f.P)p[2]+=24;for(const q of C.S)for(const p of q.P)p[2]+=24;
 K.layer();K.F.push(...C.F);K.S.push(...C.S);return K.done(56)}

// ================= vehicles: SUVs, vans and the semi cab, as the hatchback (a body profile pushed out, a cabin on it) =================
// cfg: L, W, R (wheel radius), hb (body bottom), Pb (the body's side profile from the back, s = 0), E (its edges: rear, hood, front),
// Pc (the cabin's), win (the side windows' breaks as fractions: pillars), rails (roof rails)
function whWagon(v,C){const{L,W,R,hb,Pb,Pc}=C,col=cmCol(v.c,C.col||'#8a8f96'),dk=pvvHx(col,.78),GLS='#a6d4ee',CH='#b8bcc2',Fr=pvvFrame(v.x,v.y,[Math.cos(v.a),Math.sin(v.a)],L),{W3,V3}=Fr;
 const HT=Math.max(...Pb.map(p=>p[1])),side=pvvMk(L,HT,(q,w,h)=>{const u=hh=>HT-hh;q.fillStyle=col;q.fillRect(0,0,w,h);q.fillStyle=dk;q.fillRect(0,u(hb+3),w,3);q.fillStyle=PVVO;for(const x of C.doors||[])q.fillRect(x,u(HT-.5),1,HT-hb-2);
  q.fillStyle=dk;for(const x of C.doors||[])q.fillRect(x+4,u(HT-6),4,1);if(C.stripe){q.fillStyle=C.stripe;q.fillRect(0,u(hb+12),w,4)}if(C.panel){q.fillStyle=C.panel[0];q.fillRect(C.panel[1],u(HT-1.5),C.panel[2]-C.panel[1],HT-hb-5)}q.fillStyle='#d8403a';q.fillRect(0,u(HT-4),2,4);q.fillStyle='#ffa040';q.fillRect(w-2,u(HT-8),2,2)});
 const rh=Pb[C.E.rear+1][1]-hb,rear=pvvMk(W,rh,(q,w,h)=>{q.fillStyle=col;q.fillRect(0,0,w,h);q.fillStyle='#d8403a';q.fillRect(1,0,5,6);q.fillRect(w-6,0,5,6);q.fillStyle='#e8e2d0';q.fillRect(w/2-5,h-7,10,4);q.fillStyle=PVVO;q.fillRect(w/2-3,h-6,6,1);q.fillStyle=dk;q.fillRect(0,h-2,w,2);if(C.barn){q.fillStyle=PVVO;q.fillRect(w/2,0,1,h-3)}});
 const fh=Pb[C.E.front][1]-hb,front=pvvMk(W,fh,(q,w,h)=>{q.fillStyle=col;q.fillRect(0,0,w,h);q.fillStyle=PVVO;q.fillRect(10,2,w-20,h-4);q.fillStyle='#45474e';for(let y=3;y<h-2;y+=2)q.fillRect(11,y,w-22,1);
  q.fillStyle='#f2e6b0';q.fillRect(2,1,6,4);q.fillRect(w-8,1,6,4);q.fillStyle='#fffbe0';q.fillRect(3,2,2,2);q.fillRect(w-7,2,2,2)});
 const hood=pvvMk(W,14,(q,w,h)=>{q.fillStyle=col;q.fillRect(0,0,w,h);q.fillStyle='rgba(0,0,0,.14)';q.fillRect(6,0,1,h);q.fillRect(w-7,0,1,h)});
 const ET={[C.E.rear]:{tex:rear,vert:1},[C.E.front]:{tex:front,vert:1}};for(const i of C.E.hood)ET[i]={tex:hood};
 const WH=[C.wh[0],L-C.wh[1]],body=pvvExtrude(Fr,Pb,-W/2,W/2,{tex:side,body:col},ET);for(const F of body)if(F.side){F.O=W3(0,F.side*W/2,HT);F.holes=pvvArches(Fr,WH,R,hb,F.side*W/2)}
 const c0=Pc[0][0],c1=Pc[Pc.length-1][0],CT=Math.max(...Pc.map(p=>p[1])),CB=Pc[0][1],CW=W/2-2.5;
 const cabSide=pvvMk(c1-c0,CT-CB,(q,w,h)=>{q.fillStyle=col;q.fillRect(0,0,w,h);const mx=Pc.reduce((a,p)=>a+p[0],0)/Pc.length-c0,my=CT-Pc.reduce((a,p)=>a+p[1],0)/Pc.length;
  q.fillStyle=GLS;q.beginPath();Pc.forEach((p,i)=>{const x=p[0]-c0,y=CT-p[1],X_=x+(mx-x)*.15,Y_=y+(my-y)*.3;i?q.lineTo(X_,Y_):q.moveTo(X_,Y_)});q.closePath();q.fill();
  q.fillStyle=col;for(const[f,wd]of C.win)q.fillRect(w*f-wd/2,0,wd,h);if(C.tint){q.fillStyle='rgba(20,24,34,.45)';q.fillRect(0,0,w*C.tint,h)}});
 const glass=pvvMk(W-5,12,(q,w,h)=>{q.fillStyle=PVVO;q.fillRect(0,0,w,h);q.fillStyle=GLS;q.fillRect(1.5,1,w-3,h-2);q.fillStyle='rgba(255,255,255,.3)';q.fillRect(4,3,w/3,1)});
 const roofT=pvvMk(W-5,60,(q,w,h)=>{q.fillStyle=col;q.fillRect(0,0,w,h);q.fillStyle='rgba(255,255,255,.12)';q.fillRect(3,2,w-6,h-4);if(C.rails){q.fillStyle='#2a2a30';q.fillRect(2,4,2,h-8);q.fillRect(w-4,4,2,h-8)}});
 const cab=pvvExtrude(Fr,Pc,-CW,CW,{tex:cabSide,body:col},{0:{tex:C.rearGlass===false?roofT:glass},[C.cE.roof]:{tex:roofT},[C.cE.ws]:{tex:glass}});for(const F of cab)if(F.side)F.O=W3(c0,F.side*CW,CT);
 const B_=pvvBox,Gx=[[W3(0,0,hb),V3(-1,0,0),B_(Fr,-1.5,.8,-W/2+1,W/2-1,hb-2,hb+4,'#2a2a30','#2a2a30')],[W3(L,0,hb),V3(1,0,0),B_(Fr,L-.8,L+1.5,-W/2+1,W/2-1,hb-2,hb+4,C.chrome?CH:'#2a2a30',pvvHx(CH,.8))],
  ...[1,-1].map(sg=>[W3(c1-3,sg*W/2,CB),V3(0,sg,0),[...B_(Fr,c1-4,c1-2.5,sg>0?W/2-2:-W/2-2,sg>0?W/2+2:-W/2+2,CB+1,CB+2,'#2a2a30','#2a2a30'),...B_(Fr,c1-4.5,c1-2,sg>0?W/2+1:-W/2-3,sg>0?W/2+3:-W/2-1,CB+1.5,CB+5,col,dk)]])];
 const bs=c0+(c1-c0)*.45,EX=C.bar?[...B_(Fr,bs-3,bs+3,-CW+3,0,CT,CT+3,'#e83a2e','#a82a22'),...B_(Fr,bs-3,bs+3,0,CW-3,CT,CT+3,C.bar==2?'#e83a2e':'#3a7ae0',C.bar==2?'#a82a22':'#2a5ab0')]:[];
 // (vl: where its lamps are, vehicle-lights.js: hf, hr the front and rear lamps' height, bar the light bar's [along, half width, height])
 return{L,W,H:CT+1,vl:{Fr,L,W,hf:Pb[C.E.front][1]-3,hr:Pb[C.E.rear+1][1]-3,bar:C.bar?[bs,CW-3,CT+2]:null},draw:(g,c,Z,pr)=>{const D=pvvPainter(g,c,Z,pr),sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
  D.wheels(Fr,W,WH,R,hb);D.fixed(Gx.map(([p,n,F])=>[p,n,()=>D.list(F)]),false);D.list(body);D.list(cab);D.list(EX);D.fixed(Gx.map(([p,n,F])=>[p,n,()=>D.list(F)]),true);g.imageSmoothingEnabled=sm}}}
const WHSUV={L:88,W:40,R:9.5,hb:12,col:'#4a5a6a',Pb:[[0,12],[0,28],[1.2,31],[3,32],[64,32.5],[76,31],[84,29],[87,26.5],[88,24],[88,12]],E:{rear:0,hood:[4,5],front:8},
 Pc:[[2.5,32],[4.5,48],[7,50],[60,50],[63,48.5],[70,32.5]],cE:{roof:2,ws:4},win:[[.26,2.4],[.58,2.4]],tint:.22,rails:1,wh:[16,18],doors:[34,60],chrome:1};
const WHVAN={L:92,W:42,R:9.5,hb:11,col:'#d8d8d4',Pb:[[0,11],[0,34],[.8,36],[2.5,37],[76,37],[84,34.5],[89,31],[91.5,27],[92,24],[92,11]],E:{rear:0,hood:[4,5],front:8},
 Pc:[[1.5,37],[2.2,56],[4,58],[66,58],[69,56.5],[80,37]],cE:{roof:2,ws:4},win:[[.72,2.4]],tint:0,barn:1,wh:[16,18],doors:[56,72],rearGlass:false};
// a cargo van: glass only up front (the back of its side a panel in the body colour)
function whVan(v){const M=whWagon(v,Object.assign({},WHVAN,{win:[[.72,2.4],[.32,40]]}));return M}
function whSuv(v){return pvOptOK(WHMAPS)?whWagon(v,WHSUV):null}   // SUVs also park at Zombville General: unchanged there
// ---- the semi cab (vehicle 'cab', front to +s): a long hood with its chrome grille, the tall cab with its sleeper, stacks behind it,
// fuel tanks, the fifth-wheel plate on the frame behind, dual wheels at the back ----
function whCab(v){const L=v.L||66,W=Math.min(v.W||46,44),col=cmCol(v.c,'#c0392b'),dk=pcSh(col,.72),K=pvpKit(v,L),Fr=K.Fr,G='#2a2a30',CH='#c8ccd4',hb=13;
 for(const[s,dual]of[[11,1],[54,0]])for(const sg of[1,-1]){const o=sg*(W/2-1),i=sg*(W/2-(dual?12:7));whWheel(K,s,Math.min(o,i),Math.max(o,i),10.5,10.5,sg,'#1b191d','#9aa0a8')}
 whBox(K,0,L-4,-W/2+8,W/2-8,8,hb,G,G);whBox(K,1,20,-13,13,hb,hb+2,'#4a4e56',G);K.cylAt(9,0,6,hb+2,hb+3,'#6a6e76','#3a3e46',10);
 for(const sg of[1,-1])K.rod([24,sg*(W/2-6),hb-2],[36,sg*(W/2-6),hb-2],8,CH);
 const side=whTx('cb|s|'+col,30,42,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,'#16111c',w-13,2,11,13);spR(q,'#9ac8de',w-12,3,9,11);spR(q,'rgba(255,255,255,.3)',w-11,4,3,1);spR(q,dk,0,h-5,w,5);spR(q,'#16111c',w-15,1,1,h-6);spR(q,dk,w-13,h*.55,4,1.5);spR(q,dk,2,8,1,h-14)});
 const fr=whTx('cb|f|'+col,W-6,14,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,'#16111c',2,1,w-4,12);spR(q,'#9ac8de',3,2,w/2-4,10);spR(q,'#9ac8de',w/2+1,2,w/2-4,10);spR(q,'rgba(255,255,255,.35)',5,3,3,1)});
 whBox(K,22,52,-W/2+3,W/2-3,hb,hb+42,pcSh(col,1.08),'#16111c',{nt:side,pt:side,s1:whTx('cb|p|'+col,W-6,42,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,dk,0,h-5,w,5)})});
 whBox(K,50,54,-W/2+4,W/2-4,hb+28,hb+42,'#9ac8de','#16111c',{s1:fr});K.layer();
 const hood=whTx('cb|h|'+col,W-10,14,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,dk,w/2-.5,0,1,h);spR(q,pcSh(col,1.15),4,0,1,h);spR(q,pcSh(col,1.15),w-5,0,1,h)});
 const gr=whTx('cb|g',W-10,20,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,CH,2,1,w-4,h-2);for(let y=3;y<h-2;y+=2)spR(q,'#6a6e76',4,y,w-8,1);spR(q,'#f2e6b0',0,2,3,5);spR(q,'#f2e6b0',w-3,2,3,5)});
 whBox(K,52,L,-W/2+5,W/2-5,hb,hb+22,col,'#16111c',{top:hood,s1:gr});whBox(K,L-1,L+1.5,-W/2+2,W/2-2,hb-3,hb+3,CH,'#8a9098');
 for(const sg of[1,-1]){K.rod([21,sg*(W/2-5),hb+10],[21,sg*(W/2-5),hb+56],2.4,CH);whBox(K,24,50,sg>0?W/2-3:-W/2+1,sg>0?W/2-1:-W/2+3,hb,hb+3,G,G)}
 for(const sg of[1,-1])whBox(K,50,52,sg>0?W/2-3:-W/2-3,sg>0?W/2+3:-W/2+3,hb+26,hb+34,G,'#16111c');return K.done(hb+56)}
Object.assign(PVVK,{suv:whSuv,van:whVan,cab:whCab});

// ---- a counter area (kit-school counter, seen from above) standing up 30 px: the area's own picture on top, its sides in its colour ----
function whCounterArea(g,o){if(!PVPQ||!pvOptOK(WHMAPS)||typeof document=='undefined'||!document.createElement||!document.createElement('canvas').getContext('2d').getImageData)return 0;
 const{x,y,w,h}=o,vt=h>w,Ln=vt?h:w,Dp=vt?w:h,top=pvvMk(w,h,q=>{q.translate(-x,-y);arCounter(q,Object.assign({},o,{_pv:1}))}),c=cmCol(o.c,'#8a909c'),H=30,K=pvpKit({x:x+w/2,y:y+h/2,a:vt?Math.PI/2:0},Ln);
 const T=pvvMk(Dp,Ln,q=>{if(vt)q.transform(-1,0,0,1,w,0);else q.transform(0,1,1,0,0,0);q.drawImage(top,0,0)});   // whBox's top: t across, s down   // whBox's top runs t across, s down
 whBox(K,0,Ln,-Dp/2,Dp/2,0,H,c,'#16111c',{top:T,s0:whTx('ca|'+c,8,H,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,pcSh(c,.82),0,1,W_,H_-1)}),s1:whTx('ca|'+c,8,H,()=>{}),
  nt:whTx('cl|'+c,40,H,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,pcSh(c,.82),0,1,W_,H_-1);spR(q,pcSh(c,.6),0,H_-4,W_,3)}),pt:whTx('cl|'+c,40,H,()=>{})});
 return pvpQueue(g,K.done(H))}

// the kinds and where each model's middle stands north of the prop's base; opt: only on WHMAPS maps
Object.assign(PVVP,{cart:{m:whIn(whCartP),d:2},cartrow:{m:whIn(whCartRow),d:3},corral:{m:whIn(whCorral),d:44},stree:{m:whStree,d:2},plant:{m:whIn(whPlant),d:3,opt:WHMAPS},
 storesign:{m:v=>whWallPic(v,{h0:58,m:50}),d:0},deptsign:{m:v=>whWallPic(v,{h0:68,m:30}),d:0},wcsign:{m:v=>whWallPic(v,{h0:62,m:12,blade:1}),d:0,opt:WHMAPS}});
// the School's 3D wall light, exit sign and filing cabinet for the old kinds where they stand (their flat pictures, lamps and counts kept)
for(const[k,n]of[['walllight','wlamp3'],['exitsign','exit3'],['fcab','fcab3']])if(PVVP[n])PVVP[k]={m:PVVP[n].m,d:PVVP[n].d,opt:WHMAPS};
