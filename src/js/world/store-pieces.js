//# world/store-pieces.js — Hometown Market's real models (the Warehouse and Market polish pass, Dec 13): everything in the store that
//# was a top-view or front-view picture stood on a box (market-pieces.js PVMB) is built from its parts here, on the maps in STN.
//# Also: the hanging department and aisle signs (overhead pieces hung from a ceiling rail), signs over doorways, the lot's
//# entrance sign, the semi's tractor, the forklift in layers, the boarded-up doorway (wall style boards: real boards with gaps).
//# Models are kit models (perspective-yard.js pvpKit); a kind is added with a builder and a line in STKP, as town-pieces.js TWP.
// The shelving (gshelf, wineshelf, rxshelf) has two designs waiting for the owner's pick: A, a block with its shelves painted on
// (the established 2.5D way), and B, built in 3D (base deck, spine, stepped shelves, rows of products). STSH says which stands:
// 0 the old picture boxes, 1 A, 2 B (test switches Market shelving A / B, dev/test-switches.js; the map is laid out the same).
const STN=new Set(['builtin-market']);
function stOn(d){d=d||(typeof PVMD!='undefined'?PVMD:null);return !!(d&&d.pv&&STN.has(d.id))}
function stShelf(){return typeof DT=='function'?(DT('shB')?2:DT('shA')?1:0):0}
const stRnd=(v,k=1)=>{let s=(Math.abs((v.x*13+v.y*7+k*31)|0)%9973)||7;return()=>{s=(s*4099+71)%9973;return s/9973}};
const stC=(o,def)=>cmCol(o&&o.c,def);
// the prop's collision box [along, deep] (its kind's), so a model stands on what stops people
const stBox=(v,def)=>{const B=typeof cmOB=='function'&&v.o?cmOB(v.o.k):null;return B&&Array.isArray(B.c)?B.c:def};

// ---------- signs ----------
// words on a board (w × h, colour c): a dark edge, a lighter line under the top, the words in white (dark on a pale board)
function stWords(key,w,h,c,t,px){return whTx('st|w|'+key+'|'+w+'|'+h+'|'+c+'|'+t,w,h,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,c,1,1,W_-2,H_-2);spR(q,pcSh(c,1.2),1,1,W_-2,1.5);spR(q,pcSh(c,.78),1,H_-3,W_-2,2);
  const pale=/^#(e|f|d)/i.test(c);if(typeof kpText=='function')kpText(q,String(t).toUpperCase(),W_/2,H_/2+.5,W_-10,px||Math.round(H_*.55),pale?'#26262c':'#f6f4ee',null,pale?null:'rgba(0,0,0,.35)')})}
// A board hung from the ceiling, leaning back (its top away from the shopper) so it is read from the floor and from above alike:
// a rail under the ceiling, two drop rods to the board's top edge, a grey back. W_ wide, BH along its slope, its low edge h0 up.
function stHung(v,W_,BH,h0,face,edge){const K=pvpKit(v,0),Fr=K.Fr,RL='#8a9098',th=42*Math.PI/180,dt=-Math.sin(th)*BH,dh=Math.cos(th)*BH,T0=6,n=Fr.V3(0,Math.cos(th),Math.sin(th));
 whBox(K,-W_/2+8,W_/2-8,T0+dt-1.2,T0+dt+1.2,98,100.5,RL,'#5a5e66');for(const s of[-W_/2+W_*.16,W_/2-W_*.16])K.rod([s,T0+dt,h0+dh],[s,T0+dt,98],1.4,RL);
 K.layer();const A=Fr.W3(-W_/2,T0,h0),B=Fr.W3(W_/2,T0,h0),C=Fr.W3(W_/2,T0+dt,h0+dh),D=Fr.W3(-W_/2,T0+dt,h0+dh),tk=Fr.V3(0,-Math.cos(th)*2,-Math.sin(th)*2),sh=p=>[p[0]+tk[0],p[1]+tk[1],p[2]+tk[2]];
 K.F.push({P:[sh(D),sh(C),sh(B),sh(A)],n:n.map(x=>-x),col:'#6a7078'},{P:[A,B,sh(B),sh(A)],n:Fr.V3(0,Math.sin(th),-Math.cos(th)),col:edge},{P:[D,C,sh(C),sh(D)],n:Fr.V3(0,-Math.sin(th),Math.cos(th)),col:edge},
  {P:[A,B,C,D],n,col:edge,tex:face,O:D,Ua:pvvMul(Fr.V3(1,0,0),W_/face.width),Va:pvvMul([A[0]-D[0],A[1]-D[1],A[2]-D[2]],1/face.height)});
 const M=K.done(101);M.ov=1;M.ovm=.3;M.ur=1;M.h0=h0-2;M.shadow=()=>{};return M}
// a department sign (hsign): its words on its colour
function stHang(v){const o=v.o||{},c=cmCol(o.c,'#c0392b'),t=cmTxt(o.tx,18)||'PRODUCE';return stHung(v,150,30,58,stWords('h',150,30,c,t,17),pcSh(c,.7))}
// an aisle marker (haisle): the aisle's number over two lines of what is in it
function stAisle(v){const o=v.o||{},c=cmCol(o.c,'#2f6fd0'),L=String(cmTxt(o.tx,30)||'1|CEREAL|SNACKS').toUpperCase().split('|'),W_=84,BH=44;
 const face=whTx('st|a|'+c+'|'+L.join('|'),W_,BH,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,'#f4f1e6',1,1,w-2,h-2);spR(q,c,1,1,w-2,15);if(typeof kpText=='function'){kpText(q,'AISLE '+(L[0]||''),w/2,9,w-8,12,'#f6f4ee');kpText(q,L[1]||'',w/2,23.5,w-8,10,'#26262c');kpText(q,L[2]||'',w/2,35,w-8,10,'#26262c')}});
 return stHung(v,W_,BH,54,face,'#b8b4a8')}
// a sign on the wall over a doorway or on a wall (deptsign): its own picture on a board, on the lintel when the wall there is a door
function stDept(v){const o=v.o;if(!o||typeof pvMSprite!='function')return null;const s=pvMSprite(o);if(!s)return null;const[a0,a1,t0,b1]=pvOpq(s,0,s.height);if(a1<0)return null;
 const w=a1-a0+1,h=b1-t0+1,tex=pvvMk(w,h,q=>q.drawImage(s,a0,t0,w,h,0,0,w,h)),F=whWallFace(v.x,v.y,34,1);if(!F)return null;const K=pvpKit({x:v.x,y:v.y,a:F.a},0),h0=78;
 whBox(K,-w/2,w/2,-F.d,-F.d+2,h0,h0+22,pcSh(pvMCol(tex),.6),'#16111c',{pt:tex});const M=K.done(h0+22);M.wm=1;M.shadow=()=>{};return M}
// the lot's entrance sign (entrysign; its words, colour): a small panel on two posts beside the driveway, an arrow under the words
function stEntry(v){const o=v.o||{},c=cmCol(o.c,'#2f6a3a'),t=cmTxt(o.tx,10)||'ENTER',K=pvpKit(v,0),PO='#5a5e66',W_=40,BH=20,h0=20;
 const face=whTx('st|e|'+c+'|'+t,W_,BH,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,'#f4f1e6',1,1,w-2,h-2);spR(q,c,2,2,w-4,h-4);if(typeof kpText=='function')kpText(q,t.toUpperCase(),w/2,7.5,w-8,9,'#f6f4ee');
   q.fillStyle='#f6f4ee';q.fillRect(w/2-8,13,12,2);q.beginPath();q.moveTo(w/2+4,10.5);q.lineTo(w/2+10,14);q.lineTo(w/2+4,17.5);q.closePath();q.fill()});
 for(const s of[-W_/2+3,W_/2-3]){whBox(K,s-2.5,s+2.5,-2.5,2.5,0,1.5,'#8a867c','#6a665c');K.rod([s,0,1.5],[s,0,h0+BH+2],2.2,PO)}K.layer();
 whBox(K,-W_/2,W_/2,-1.3,1.3,h0,h0+BH,pcSh(c,.7),'#16111c',{pt:face,nt:face});return K.done(h0+BH+2)}

// ---------- the boarded-up doorway (wall style boards) ----------
// Solid, like a wall. In the 2.5D view: the doorway's posts and lintel, and four boards nailed across it at slants with gaps
// between them; what is behind shows in the gaps, people too (perspective.js pvActClipV2 cuts them only where a board, a post or
// the lintel is: stBoardPolys). STBD: each board's height at its two ends and how wide it is (px up the wall).
cmAddWall({id:'boards',n:'Boarded-up doorway (boards with gaps)',fl:0,f(g,x,y,w,h){if(typeof CMWI!='undefined'&&CMWI.barricade)CMWI.barricade.f(g,x,y,w,h)}});
const STBD=[[9,15,9],[31,25,10],[44,51,9],[68,62,9]],STBP=.07;
// the parts of a boarded doorway's face on the screen: [points, kind] (kind: 0 a board, 1 a post, 2 the lintel)
function stBoardParts(s,H,pr){const P=(u,t)=>pr(s.ax+(s.bx-s.ax)*u,s.ay+(s.by-s.ay)*u,t),R=[];
 for(const[u0,u1]of[[0,STBP],[1-STBP,1]])R.push([[P(u0,0),P(u1,0),P(u1,.8*H),P(u0,.8*H)],1]);R.push([[P(0,.8*H),P(1,.8*H),P(1,H),P(0,H)],2]);
 for(const[a,b,w]of STBD)R.push([[P(-.03,a),P(1.03,b),P(1.03,b+w),P(-.03,a+w)],0]);return R}
function stBoardPolys(s,H,pr){return stBoardParts(s,H,pr).map(p=>p[0])}
PVWP.boards=function(g,s,H,L,pr,Q,ln){const len=Math.hypot(s.bx-s.ax,s.by-s.ay)||1,wl=pvSh(s.col,L);if(len<12){Q(0,1,0,H,wl);return}
 const poly=(P,c)=>{g.fillStyle=c;g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()},WD=['#8a6238','#7a5530','#94693c','#80592f'];let i=0;
 for(const[P,k]of stBoardParts(s,H,pr)){if(k==2){poly(P,wl);if(s.out)Q(0,1,H-5,H,pvSh(s.trim,L));continue}if(k==1){poly(P,pvSh('#6a4a2a',L));continue}
  const c=pvSh(WD[i++%4],L);poly(P,c);
  // its lower edge (the board's thickness), the grain, a nail at each end
  const e=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],lo=[P[0],P[1],e(P[1],P[2],.16),e(P[0],P[3],.16)];poly(lo,'rgba(30,18,8,.42)');
  g.strokeStyle='rgba(40,24,10,.3)';g.lineWidth=.6;g.beginPath();for(const t of[.45,.72]){const A=e(P[0],P[3],t),B=e(P[1],P[2],t);g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1])}g.stroke();
  g.fillStyle='#2a2a30';for(const t of[.08,.92]){const A=e(e(P[0],P[1],t),e(P[3],P[2],t),.5);g.fillRect(A[0]-.8,A[1]-.8,1.6,1.6)}}};

// ---------- the wooden chair (chair) ----------
function stChair(v){const K=pvpKit(v,0),WD='#9a6a3e',WK=pcSh(WD,.72);for(const[s,t]of[[-5,-5],[5,-5],[-5,5],[5,5]])K.rod([s,t,0],[s,t,t<0?25:11],1.6,WK);
 K.layer();whBox(K,-6.5,6.5,-6.5,6.5,10,12,WD,WK);whBox(K,-6,6,-6,-4.6,17,25,WD,WK);return K.done(25)}

// ---------- the semi's tractor (vehicle cab): frame, tanks, duals behind and steers ahead, the fifth wheel, the sleeper cab with
// its windows, a long hood, grille, bumper with headlights, stacks, mirrors, steps, a roof fairing. In layers from the ground up,
// so no wheel or frame part shows over the body. ----------
function stCab(v){const L=v.L||66,W=Math.min(v.W||46,44),w2=W/2,col=cmCol(v.c,'#c0392b'),dk=pcSh(col,.72),lt=pcSh(col,1.1),K=pvpKit(v,L),G='#2a2a30',CH='#c8ccd4',S_='#5a5e66',GLS='#9ac8de',hb=14,key='stc|'+col+'|';
 whBox(K,0,L-5,-8,8,8,hb,G,G);for(const[s,dual]of[[10,1],[53,0]])for(const sg of[1,-1]){const o=sg*(w2-1),i=sg*(w2-(dual?12:7));whWheel(K,s,Math.min(o,i),Math.max(o,i),10.5,10.5,sg,'#1b191d','#b0b6be')}
 for(const sg of[1,-1]){const a=sg*(w2-13),b=sg*(w2-2);whBox(K,24,38,Math.min(a,b),Math.max(a,b),5,hb-1,CH,'#8a9098')}
 K.layer();whBox(K,1,21,-13,13,hb,hb+1.6,'#4a4e56',G);K.cylAt(10,0,7,hb+1.6,hb+3.4,'#3c4048','#1e2026',12);whBox(K,3,10,-1.3,1.3,hb+3.4,hb+3.7,'#0e0c10','#0e0c10');
 for(const sg of[1,-1]){const a=sg*(w2-12.5),b=sg*(w2-.5);whBox(K,1,20,Math.min(a,b),Math.max(a,b),21,22.4,dk,G)}
 K.layer();
 const CB0=21,CB1=47,CT=hb+50,side=whTx(key+'s',CB1-CB0,CT-hb,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,lt,0,0,w,1.5);spR(q,dk,10.5,2,1,h-8);spR(q,'#16111c',w-13,5,11,14);spR(q,GLS,w-12,6,9,12);spR(q,'rgba(255,255,255,.35)',w-11,7,3,1.5);
   spR(q,'#16111c',2.5,7,6,9);spR(q,GLS,3.5,8,4,7);spR(q,dk,w-13,23,4,1.5);spR(q,dk,0,h-6,w,6);for(let x=2;x<w-2;x+=6)spR(q,'#f0a020',x,h-4,3,1.5)}),
  back=whTx(key+'b',W-6,CT-hb,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,lt,0,0,w,1.5);spR(q,dk,2,4,w-4,h-12);spR(q,col,3,5,w-6,h-14);spR(q,dk,0,h-6,w,6)}),
  wind=whTx(key+'w',W-6,CT-hb-24,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,'#16111c',2,2,w-4,h-5);spR(q,GLS,3,3,w/2-4,h-7);spR(q,GLS,w/2+1,3,w/2-4,h-7);spR(q,'rgba(255,255,255,.4)',5,4,4,1.5);spR(q,'#26232b',6,h-6,7,1);spR(q,'#26232b',w-13,h-6,7,1)}),
  rooft=whTx(key+'r',W-6,CB1-CB0,(q,w,h)=>{spR(q,lt,0,0,w,h);spR(q,dk,0,0,w,1);spR(q,dk,0,h-1,w,1);for(const x of[5,w/2-1.5,w-8]){spR(q,'#f0a020',x,h-3,3,1.5)}spR(q,'rgba(0,0,0,.08)',4,4,w-8,h-10)});
 whBox(K,CB0,CB1,-w2+3,w2-3,hb,CT,lt,WHO,{top:rooft,nt:side,pt:side,s0:back,s1:whTx(key+'f',W-6,CT-hb,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,dk,0,h-6,w,6)})});
 whBox(K,CB1-1,CB1+2,-w2+4,w2-4,hb+24,CT-1,GLS,WHO,{s1:wind});
 // the hood, the grille, the fenders over the steers
 const hood=whTx(key+'h',W-12,L-CB1-3,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,dk,w/2-.5,0,1,h);spR(q,lt,3,0,1.2,h);spR(q,lt,w-4.2,0,1.2,h);spR(q,dk,0,0,w,1)}),
  gr=whTx('stc|g',W-12,21,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,CH,2,1,w-4,h-3);for(let x=4;x<w-4;x+=2.5)spR(q,'#6a6e76',x,2.5,1,h-6);spR(q,'#8a9098',w/2-.6,1,1.2,h-3)}),
  hs=whTx(key+'hs',L-CB1-3,23,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,lt,0,0,w,1.5);spR(q,dk,0,h-4,w,4);for(let x=3;x<w-3;x+=3)spR(q,dk,x,6,1.2,7)});
 whBox(K,CB1,L-3,-w2+6,w2-6,hb,hb+23,col,WHO,{top:hood,s1:gr,nt:hs,pt:hs});
 for(const sg of[1,-1]){const a=sg*(w2-6),b=sg*(w2-.5);whBox(K,44,62,Math.min(a,b),Math.max(a,b),hb+7,hb+9,col,dk)}
 whBox(K,L-3,L+1.5,-w2+1,w2-1,hb-6,hb+4,CH,'#8a9098',{s1:whTx('stc|bp',W-2,10,(q,w,h)=>{spR(q,CH,0,0,w,h);spR(q,'#8a9098',0,h-2,w,2);for(const x of[2,w-9]){spR(q,'#16111c',x,1.5,7,5);spR(q,'#fff2b0',x+1,2.5,3.5,3);spR(q,'#f0a020',x+5,2.5,1.5,3)}})});
 for(const sg of[1,-1]){const a=sg*(w2-3),b=sg*(w2+.5);whBox(K,24,40,Math.min(a,b),Math.max(a,b),hb-6,hb-4,S_,G);whBox(K,26,38,Math.min(a,b),Math.max(a,b),hb,hb+1.6,S_,G)}
 K.layer();
 // the stacks behind the cab, the mirrors, the roof fairing and its marker lights
 for(const sg of[1,-1]){K.rod([CB0-2,sg*(w2-5),hb+2],[CB0-2,sg*(w2-5),CT+8],2.6,CH).rod([CB0-2,sg*(w2-5),hb+18],[CB0-2,sg*(w2-5),CT-6],3.6,'#8a9098');
  K.rod([CB1-2,sg*(w2-3),hb+34],[CB1,sg*(w2+3.5),hb+35],1.1,G);const a=sg*(w2+3),b=sg*(w2+5);whBox(K,CB1-1,CB1+1,Math.min(a,b),Math.max(a,b),hb+28,hb+41,G,G,{s1:whTx('stc|m',2,13,(q,w,h)=>{spR(q,G,0,0,w,h);spR(q,'#b8d8e8',0,1,w,h-2)})})}
 K.slab([[CB0+1,CT],[CB0+1,CT+7],[CB1-9,CT+7],[CB1-1,CT]],-w2+5,w2-5,lt,col);
 return K.done(CT+9)}

// ---------- the forklift in layers (forklift on these maps and the Warehouse): the same truck as warehouse-pieces.js whForklift,
// its parts drawn from the ground up and from the back forward so none shows through another as the camera moves ----------
function stForklift(v){const L=100,K=pvpKit(v,L),Y=cmCol(v.o&&v.o.c,'#e3a82a'),Yd=pcSh(Y,.75),Yl=pcSh(Y,1.1),Bk='#26232b',G='#3a3d44',S_='#5a5e66',W=15;
 // wheels, then the chassis and counterweight, then the seat and hood, then the overhead guard, then the mast and forks at the front
 for(const sg of[1,-1]){const a=sg*(W-6),b=sg*W;whWheel(K,24,Math.min(a,b),Math.max(a,b),8,8,sg,'#1b191d','#c8ccd2');whWheel(K,58,Math.min(a,b)-sg*0,Math.max(a,b),9.5,9.5,sg,'#1b191d','#c8ccd2')}
 K.layer();whBox(K,12,66,-W+2,W-2,7,20,Y,Yd,{nt:whTx('fk|s|'+Y,54,13,(q,w,h)=>{spR(q,Y,0,0,w,h);spR(q,Yl,0,0,w,1.5);spR(q,Yd,0,h-3,w,3);spR(q,Bk,6,3,16,5);spPix(q,'ZF-20',8,3.5,'#f4f0e8',1);for(let x=30;x<w-3;x+=3)spR(q,Yd,x,3,1.2,6)}),pt:whTx('fk|s|'+Y,54,13,()=>{})});
 whBox(K,8,22,-W+1,W-1,7,30,Yd,pcSh(Y,.6),{s0:whTx('fk|b|'+Y,2*W-2,23,(q,w,h)=>{spR(q,Yd,0,0,w,h);spR(q,pcSh(Y,.6),0,h-4,w,4);for(const x of[2,w-6]){spR(q,'#c8302a',x,3,4,3)}spR(q,Bk,w/2-5,9,10,6)})});
 K.layer();whBox(K,24,36,-7,7,20,25,Bk,'#16111c');whBox(K,22,25,-7,7,25,38,Bk,'#16111c');whBox(K,44,62,-W+3,W-3,20,27,Yl,Yd);K.rod([50,0,27],[45,0,37],1.6,G);whBox(K,43.5,46.5,-4,4,36,39,Bk,Bk);
 K.layer();for(const[s,t]of[[22,-W+3],[22,W-3],[60,-W+3],[60,W-3]])K.rod([s,t,20],[s,t,58],2,Bk);
 K.layer();whBox(K,20,62,-W+2,W-2,58,60,Bk,'#16111c',{top:whTx('fk|g',2*W-4,42,(q,w,h)=>{q.clearRect(0,0,w,h);spR(q,Bk,0,0,w,2);spR(q,Bk,0,h-2,w,2);spR(q,Bk,0,0,2,h);spR(q,Bk,w-2,0,2,h);for(let y=6;y<h-3;y+=5)spR(q,Bk,1,y,w-2,1.3)})});
 // the mast: two channels and their cross bars, the carriage, the forks
 K.layer();for(const t of[-9,9])whBox(K,66,69.5,t-2,t+2,2,72,G,Bk);for(const h of[20,46,70])whBox(K,66.5,69,-9,9,h,h+2.4,G,Bk);
 K.layer();whBox(K,69.5,72,-12,12,5,22,Bk,'#16111c');for(const t of[-7,7]){whBox(K,71.5,73.5,t-2,t+2,3,20,S_,G);whBox(K,72,L,t-2,t+2,2.2,4,'#8a9098',S_)}
 return K.done(72)}

// ---------- store fixtures ----------
// a kit turned a quarter: its s runs across the fixture (front = +s), its t along it (for parts with a profile across their depth)
const stX=v=>pvpKit({x:v.x,y:v.y,a:v.a+Math.PI/2},0);
// a profile [[across, up]...] pushed along the fixture (−w/2..w/2): its two ends in col (or a picture), each edge its own colour or picture (E[i])
function stProf(K,P,w,col,body,E,endTex){K.F.push(...pvvExtrude(K.Fr,P,-w/2,w/2,{col,body,tex:endTex||null},E||{}));const top=Math.max(...P.map(p=>p[1])),s0=Math.min(...P.map(p=>p[0])),s1=Math.max(...P.map(p=>p[0]));
 K.S.push({P:[[s0,-w/2],[s1,-w/2],[s1,w/2],[s0,w/2]].map(([s,t])=>K.Fr.W3(s,t,top))});K.BX&&0;return K}
const STPAL=['#d8382e','#f0b020','#2f6fd0','#3aa04a','#f4f0e6','#e0782a','#8a4ab0','#28a8a8','#d05a8a','#f2e04a','#7a5232','#c8ccd2'],
 STWINE=['#3a5a2a','#5a1a22','#2a3a22','#6a2a2a','#c8b060','#3a4a2a','#7a1a2a','#d8c890'],STRX=['#f4f0e6','#2f6fd0','#28a8a8','#e8ecf0','#d8382e','#f4f0e6','#3aa04a','#c8d8e8'];
// rows of products on shelves (w × h, rows of them): each row a shelf edge with price tags and a line of packets, cans or bottles
function stProd(key,w,h,rows,seed,pal,o){o=o||{};return whTx('st|p|'+key+'|'+w+'|'+h+'|'+rows+'|'+seed,w,h,(q,W_,H_)=>{let sd=seed*37+11;const R=()=>{sd=(sd*4099+71)%9973;return sd/9973},rh=H_/rows;
  spR(q,o.bg||'#2a2c34',0,0,W_,H_);for(let r=0;r<rows;r++){const y0=r*rh,y1=y0+rh-2.2;spR(q,'rgba(0,0,0,.28)',0,y0,W_,2);
   for(let x=1;x<W_-1;){const n=2+Math.floor(R()*4),c=pal[Math.floor(R()*pal.length)],pw=o.bottle?3:3+Math.floor(R()*3),ph=Math.max(3,(y1-y0)*(.66+R()*.3)),c2=pal[Math.floor(R()*pal.length)];
    for(let i=0;i<n&&x+pw<W_-1;i++){spR(q,c,x,y1-ph,pw-.6,ph);if(o.bottle){spR(q,c,x+.8,y1-ph-1.8,pw-2.2,2);spR(q,'#e8e0c8',x,y1-ph*.55,pw-.6,ph*.3)}else{spR(q,c2,x,y1-ph*.6,pw-.6,ph*.26);spR(q,'rgba(255,255,255,.25)',x,y1-ph,.8,ph)}x+=pw}x+=1}
   spR(q,o.edge||'#e8e8e4',0,y1,W_,2.2);for(let x=2;x<W_-4;x+=5+Math.floor(R()*4))spR(q,R()<.3?'#f2e04a':R()<.5?'#d8382e':'#f4f4f0',x,y1+.4,3,1.4)}})}
// the tops of a row of products, seen from above (w along the shelf, d deep)
function stTops(key,w,d,seed,pal){return whTx('st|t|'+key+'|'+w+'|'+d+'|'+seed,d,w,(q,W_,H_)=>{let sd=seed*53+7;const R=()=>{sd=(sd*4099+71)%9973;return sd/9973};spR(q,'#2a2c34',0,0,W_,H_);
  for(let y=.5;y<H_-1;){const n=2+Math.floor(R()*4),ph=3+Math.floor(R()*3),c=pal[Math.floor(R()*pal.length)];for(let i=0;i<n&&y<H_-1;i++){spR(q,c,.5,y,W_-1,ph-.7);spR(q,'rgba(255,255,255,.2)',.5,y,W_-1,.8);y+=ph}y+=1}})}

// ---- the gondola (gshelf, wineshelf, rxshelf), design A: one block, its shelves and products painted on its long sides ----
function stGondolaA(v,pal,o){o=o||{};const B=stBox(v,[110,16]),L=B[0]+4,D=20,H=60,K=pvpKit(v,L),sd=((v.x*7+v.y*3)|0)%7,fr=o.frame||'#d8dce2';
 const face=k=>whTx('st|ga|'+(o.key||'g')+'|'+L+'|'+k,L,H,(q,w,h)=>{q.drawImage(stProd((o.key||'g')+'A',w-6,h-9,4,sd*3+k,pal,o),3,1);spR(q,fr,0,0,3,h);spR(q,fr,w-3,0,3,h);spR(q,pcSh(fr,.8),w/2-1,0,2,h-8);spR(q,'#3a3d46',0,h-8,w,8);spR(q,'#5a5e68',0,h-8,w,1.5);spR(q,fr,0,0,w,1.5)}),
  end=whTx('st|ge|'+(o.key||'g')+'|'+sd,D,H,(q,w,h)=>{spR(q,fr,0,0,w,h);spR(q,pcSh(fr,.86),1,1,w-2,h-9);for(let y=5;y<h-12;y+=4)for(let x=3;x<w-2;x+=3)spR(q,pcSh(fr,.7),x,y,1,1);spR(q,pal[sd%pal.length],3,8,w-6,14);spR(q,'#f4f4f0',4.5,10,w-9,3);spR(q,'#3a3d46',0,h-8,w,8)}),
  top=whTx('st|gt|'+(o.key||'g'),D,L,(q,w,h)=>{spR(q,pcSh(fr,.92),0,0,w,h);spR(q,pcSh(fr,.7),w/2-1.5,0,3,h);spR(q,pcSh(fr,.8),0,0,w,2);spR(q,pcSh(fr,.8),0,h-2,w,2);for(let y=28;y<h;y+=29)spR(q,pcSh(fr,.8),0,y,w,1)});
 whBox(K,0,L,-D/2,D/2,0,H,fr,WHO,{top,nt:face(1),pt:face(2),s0:end,s1:end});return K.done(H)}
// ---- design B: built in 3D. A base deck with a kick plate, a spine panel down the middle, end frames, and on each side three
// shelves stepping back toward the top; on the deck and each shelf a row of products (its front and its tops), a price strip on
// every shelf's edge. From above the lower rows show under the upper ones, as on a real gondola. ----
function stGondolaB(v,pal,o){o=o||{};const B=stBox(v,[110,16]),L=B[0]+4,H=60,K=pvpKit(v,L),sd=((v.x*7+v.y*3)|0)%7,fr=o.frame||'#d8dce2',fd=pcSh(fr,.78),far=K.Fr.l[1]>0?-1:1,key=(o.key||'g')+'B';
 // [shelf height, how far out the shelf reaches, how far out its products reach, how tall they stand]
 const TR=[[7,10,9.4,12.5],[22.5,8.6,8,11],[36.5,7.4,6.8,10.5],[49.5,6.2,5.6,9]];
 whBox(K,1.5,L-1.5,-10,10,0,7,'#5a5e68','#3a3d46',{nt:whTx('st|kick',40,7,(q,w,h)=>{spR(q,'#3a3d46',0,0,w,h);spR(q,'#5a5e68',0,0,w,1.5);spR(q,'#26282e',0,h-1.5,w,1.5)}),pt:whTx('st|kick',40,7,()=>{})});
 const side=sg=>{TR.forEach(([h0,sr,pr_,ph],i)=>{const a=sg*1,b=sg*sr,p=sg*pr_;if(i)whBox(K,2,L-2,Math.min(a,b),Math.max(a,b),h0-1.6,h0,fr,'#f0f0ec',sg>0?{pt:stStrip(L-4,sd+i)}:{nt:stStrip(L-4,sd+i+3)});
   const f=stProd(key,L-6,Math.round(ph),1,sd*5+i*2+(sg>0?1:0),pal,Object.assign({bg:'rgba(0,0,0,0)'},o));whBox(K,3,L-3,Math.min(a,p),Math.max(a,p),h0,h0+ph,pal[(sd+i)%pal.length],'#2a2c34',Object.assign({top:stTops(key,L-6,Math.round(pr_-1),sd+i+(sg>0?9:0),pal)},sg>0?{pt:f}:{nt:f}));K.layer()})};
 K.layer();side(far);
 whBox(K,1.5,L-1.5,-1,1,7,H,pcSh(fr,.9),fd,{top:null});K.layer();side(-far);
 // the end frames: each drawn before the shelves from the side it is behind them, after them from the side it is in front
 const end=whTx('st|ge|'+key+'|'+sd,20,H,(q,w,h)=>{spR(q,fr,0,0,w,h);spR(q,pcSh(fr,.88),1.5,1.5,w-3,h-10);for(let y=5;y<h-12;y+=4)for(let x=3;x<w-2;x+=3)spR(q,pcSh(fr,.72),x,y,1,1);spR(q,pal[sd%pal.length],3,9,w-6,13);spR(q,'#f4f4f0',4.5,11,w-9,3);spR(q,'#3a3d46',0,h-7,w,7)});
 for(const[s0,s1,nx]of[[0,1.6,-1],[L-1.6,L,1]]){whBox(K,s0,s1,-10,10,0,H+1.5,fr,fd,{s0:end,s1:end});const cn=K.Fr.V3(nx,0,0),cp=K.Fr.W3(nx<0?0:L,0,0);for(const f of K.F.slice(K.F.length-5)){f.cn=cn;f.cp=cp}}
 const M=K.done(H+1.5);
 // (the same end frames first, for the views they stand behind the shelves in)
 return M}
const stStrip=(w,seed)=>whTx('st|strip|'+w+'|'+seed%6,w,2,(q,W_,H_)=>{let sd=seed*17+3;const R=()=>{sd=(sd*4099+71)%9973;return sd/9973};spR(q,'#f0f0ec',0,0,W_,H_);for(let x=2;x<W_-4;x+=5+Math.floor(R()*4))spR(q,R()<.3?'#f2e04a':R()<.5?'#d8382e':'#c8ccd2',x,.3,3,1.3)});
function stGondola(pal,o){return v=>{const k=stShelf();return k==2?stGondolaB(v,pal,o):k==1?stGondolaA(v,pal,o):null}}

// ---- the upright cooler (fridge): a steel cabinet, two glass doors with handles over lit shelves of cartons and bottles, a header ----
function stCooler(v){const B=stBox(v,[64,16]),L=B[0]+4,D=B[1],H=64,K=pvpKit(v,L),sd=((v.x*3+v.y)|0)%5,ST='#d8dce2',SD=pcSh(ST,.72);
 const fr=whTx('st|co|'+L+'|'+sd,L,H,(q,w,h)=>{spR(q,ST,0,0,w,h);spR(q,'#16111c',2,8,w-4,h-15);q.drawImage(stProd('co',w-8,h-19,4,sd+2,['#f4f0e6','#2f6fd0','#f0b020','#d8382e','#e8ecf0','#3aa04a','#f4f0e6'],{bg:'#1c2a36',edge:'#b8c0c8'}),4,10);
   spR(q,'rgba(150,200,230,.16)',3,9,w-6,h-17);spR(q,'#8a9098',w/2-1.2,8,2.4,h-15);for(const x of[w/2-4.5,w/2+3])spR(q,'#3a3d46',x,h*.42,1.5,12);spR(q,'#2f6fd0',0,0,w,7);spR(q,'#f4f4f0',w/2-11,2,22,3);spR(q,'#3a3d46',0,h-7,w,7);for(let x=4;x<w-4;x+=3)spR(q,'#26282e',x,h-5,1.5,3);spR(q,'rgba(255,255,255,.22)',5,11,2,h-24)}),
  sdT=whTx('st|cos',D,H,(q,w,h)=>{spR(q,ST,0,0,w,h);spR(q,SD,0,h-7,w,7);spR(q,pcSh(ST,.9),2,10,w-4,h-22)}),top=whTx('st|cot',D,L,(q,w,h)=>{spR(q,pcSh(ST,.9),0,0,w,h);spR(q,SD,2,3,w-6,h-6);for(let y=5;y<h-5;y+=3)spR(q,'#3a3d46',3,y,w-8,1)});
 whBox(K,0,L,-D/2,D/2,0,H,ST,WHO,{top,pt:fr,nt:sdT,s0:sdT,s1:sdT});K.layer();whBox(K,0,L,D/2,D/2+1.6,H-8,H,'#2f6fd0','#1e4a90');return K.done(H)}
// ---- the island freezer (freezer): a white tub on a plinth, a dark well of frozen packs under two sliding glass lids, a bumper rail ----
function stFreezer(v){const B=stBox(v,[118,18]),L=B[0]+4,D=B[1]+2,H=30,K=pvpKit(v,L),sd=((v.x+v.y*3)|0)%5,W_='#eef0f0',Wd=pcSh(W_,.74),d2=D/2;
 const wall=whTx('st|fz|'+L,L,H-4,(q,w,h)=>{spR(q,W_,0,0,w,h);spR(q,'#2f6fd0',0,3,w,3);spR(q,pcSh(W_,.9),0,h-6,w,6);for(let x=8;x<w;x+=30)spR(q,Wd,x,8,1,h-14)}),
  well=whTx('st|fzw|'+L+'|'+sd,D-5,L-5,(q,w,h)=>{let s=sd*31+5;const R=()=>{s=(s*4099+71)%9973;return s/9973};spR(q,'#1c2a36',0,0,w,h);for(let y=1;y<h-2;){const ph=5+Math.floor(R()*5);for(let x=1;x<w-2;){const pw=4+Math.floor(R()*4),c=STPAL[Math.floor(R()*STPAL.length)];spR(q,c,x,y,pw-.6,ph-.6);spR(q,'rgba(255,255,255,.3)',x,y,pw-.6,1);x+=pw}y+=ph}
   spR(q,'rgba(170,215,240,.3)',0,0,w,h);spR(q,'#c8ccd2',0,h/2-1,w,2);spR(q,'rgba(255,255,255,.4)',1,3,1.5,h*.4);for(const y of[h*.25,h*.75])spR(q,'#8a9098',w/2-2,y-.8,4,1.6)});
 whBox(K,1,L-1,-d2+1,d2-1,0,4,'#3a3d46','#26282e');K.layer();
 for(const[s0,s1,t0,t1]of[[0,L,-d2,-d2+2.5],[0,L,d2-2.5,d2],[0,2.5,-d2+2.5,d2-2.5],[L-2.5,L,-d2+2.5,d2-2.5]])whBox(K,s0,s1,t0,t1,4,H,W_,Wd,s1-s0>10?{nt:wall,pt:wall}:null);
 dkFlat(K,2.5,L-2.5,-d2+2.5,d2-2.5,H-6,'#1c2a36',well);K.layer();for(const sg of[1,-1])whBox(K,0,L,sg>0?d2:-d2-1.2,sg>0?d2+1.2:-d2,13,15.5,'#8a9098','#5a5e66');return K.done(H)}
// ---- the service case (display, counter): a cabinet with a sloped glass front over trays, a steel top; the meat case is red,
// with a scale and a ticket dispenser on top ----
function stCase(v,o){o=o||{};const B=stBox(v,o.box||[84,14]),L=B[0]+4,D=B[1]+2,H=o.h||31,d2=D/2,K=stX(v),sd=((v.x+v.y)|0)%5,C=o.c||'#eef0f0',Cd=pcSh(C,.74),
  glass=whTx('st|cg|'+(o.key||'d')+'|'+L+'|'+sd,L,14,(q,w,h)=>{let s=sd*13+o.seed|0||sd*13+3;const R=()=>{s=(s*4099+71)%9973;return s/9973};spR(q,'#26282e',0,0,w,h);for(let x=2;x<w-3;){const tw=9+Math.floor(R()*8),c=(o.pal||['#b85a3a','#e8c890','#d8a060','#c84a3a','#f0d8a0','#8a5a3a','#e0b878'])[Math.floor(R()*7)%(o.pal||[1,1,1,1,1,1,1]).length];spR(q,'#d8dce2',x,2,tw,h-4);for(let i=0;i<tw-2;i+=3)spR(q,c,x+1+i,3+((i/3)%2),2.4,h-7);x+=tw+2}
   spR(q,'rgba(170,215,240,.34)',0,0,w,h);spR(q,'rgba(255,255,255,.5)',0,1,w,1);spR(q,'#8a9098',0,0,w,1);for(let x=0;x<w;x+=42)spR(q,'#8a9098',x,0,1.2,h)}),
  front=whTx('st|cf|'+(o.key||'d')+'|'+L,L,H-15,(q,w,h)=>{spR(q,C,0,0,w,h);spR(q,pcSh(C,1.1),0,0,w,1.5);spR(q,o.band||'#2f6fd0',0,3,w,3.5);spR(q,Cd,0,h-5,w,5);for(let x=6;x<w-4;x+=5)spR(q,pcSh(Cd,.8),x,h-4,2.5,2.5)}),
  topT=whTx('st|ct|'+(o.key||'d')+'|'+L,L,6,(q,w,h)=>{spR(q,'#c8ccd2',0,0,w,h);spR(q,'#e8ecf0',0,0,w,1.5);spR(q,'#8a9098',0,h-1,w,1)}),
  back=whTx('st|cb|'+(o.key||'d'),40,H,(q,w,h)=>{spR(q,C,0,0,w,h);spR(q,Cd,0,h-5,w,5);spR(q,'#3a3d46',4,6,w-8,h-16);spR(q,'#5a5e66',5,7,w-10,1.5)}),
  P=[[-d2,0],[d2,0],[d2,H-15],[d2-9,H-1.5],[-d2+3,H-1.5],[-d2+3,H],[-d2,H]],   // (the glass slopes back over most of the case: its goods show from above and from behind too)
  endT=whTx('st|ce|'+(o.key||'d')+'|'+D,D,H,(q,w,h)=>{q.clearRect(0,0,w,h);q.fillStyle=C;q.beginPath();q.moveTo(0,0);q.lineTo(3,0);q.lineTo(3,1.5);q.lineTo(w-9,1.5);q.lineTo(w,15);q.lineTo(w,h);q.lineTo(0,h);q.closePath();q.fill();q.fillStyle=Cd;q.fillRect(0,h-5,w,5);q.fillStyle='rgba(170,215,240,.5)';q.beginPath();q.moveTo(4,3);q.lineTo(w-10,3);q.lineTo(w-1.5,14);q.lineTo(4,14);q.closePath();q.fill()});
 stProf(K,P,L,C,Cd,{1:{tex:front,vert:1},2:{tex:glass},3:{tex:topT},5:{col:'#c8ccd2'},6:{tex:back,vert:1}},endT);
 if(o.scale){K.layer();const s=((v.x|0)%2?1:-1)*(L/2-16);whBox(K,-d2+4,-d2+11,s-5,s+5,H,H+3,'#c8ccd2','#8a9098');whBox(K,-d2+5,-d2+7,s-4,s+4,H+3,H+11,'#26282e','#16111c',{s1:whTx('st|scale',8,8,(q,w,h)=>{spR(q,'#26282e',0,0,w,h);spR(q,'#3fd25a',1,1.5,w-2,3);spR(q,'#c8ccd2',1,5.5,w-2,1.5)})});
  whBox(K,-d2+4,-d2+8,-s-3,-s+3,H,H+7,'#d8382e','#8a2a22')}
 const M=K.done(H+(o.scale?11:0));return M}
// ---- the produce stand (produce): a wooden stand, its top sloping down to the shopper, four bins of fruit and vegetables, each
// piece its own round, a price card on each bin's lip ----
function stProduce(v){const B=stBox(v,[70,16]),L=B[0]+4,D=B[1]+4,d2=D/2,K=stX(v),sd=((v.x*5+v.y)|0)%7,WD='#8a5a32',WK=pcSh(WD,.72),th=Math.hypot(D-2,13),
  FR=[['#d8382e','#a82a22'],['#f0b020','#c88a14'],['#3aa04a','#2a7a38'],['#e0782a','#b85a1c'],['#8a4ab0','#6a3490'],['#f2e04a','#c8b430'],['#7ab04a','#5a8a34'],['#c8402a','#98301e']],
  bins=whTx('st|pr|'+L+'|'+sd,L,Math.round(th),(q,w,h)=>{let s=sd*29+3;const R=()=>{s=(s*4099+71)%9973;return s/9973};spR(q,WK,0,0,w,h);const n=4,bw=(w-2)/n;for(let i=0;i<n;i++){const[c,cd]=FR[(sd+i*3)%FR.length],x0=1+i*bw;spR(q,'#3a2614',x0+.5,1,bw-1,h-2);
    for(let y=2.5;y<h-2;y+=3.4)for(let x=x0+2.2+((y|0)%2)*1.6;x<x0+bw-2;x+=3.6){const jx=(R()-.5)*.8,jy=(R()-.5)*.8;q.fillStyle=cd;q.beginPath();q.arc(x+jx,y+jy+.4,1.9,0,7);q.fill();q.fillStyle=c;q.beginPath();q.arc(x+jx,y+jy,1.7,0,7);q.fill();q.fillStyle='rgba(255,255,255,.4)';q.fillRect(x+jx-.9,y+jy-.9,.9,.9)}
    spR(q,WD,x0,0,.8,h);spR(q,'#f4f1e6',x0+bw/2-3,h-3.2,6,2.6);spR(q,'#d8382e',x0+bw/2-2,h-2.6,4,.9)}spR(q,WD,0,0,w,1.2);spR(q,WD,0,h-1,w,1)}),
  front=whTx('st|prf|'+L,L,13,(q,w,h)=>{spR(q,WD,0,0,w,h);for(let y=0;y<h;y+=4.4)spR(q,WK,0,y,w,.8);for(let x=14;x<w;x+=18)spR(q,WK,x,0,1,h);spR(q,'#2a7a38',0,0,w,2)}),
  back=whTx('st|prb',30,28,(q,w,h)=>{spR(q,WD,0,0,w,h);for(let y=0;y<h;y+=4.6)spR(q,WK,0,y,w,.8)}),
  endT=whTx('st|pre|'+D,D,28,(q,w,h)=>{q.clearRect(0,0,w,h);q.fillStyle=WD;q.beginPath();q.moveTo(0,0);q.lineTo(2,0);q.lineTo(w,13);q.lineTo(w,h);q.lineTo(0,h);q.closePath();q.fill();q.fillStyle=WK;for(let y=4;y<h;y+=4.6)q.fillRect(0,y,w,.8)});
 stProf(K,[[-d2,0],[d2,0],[d2,13],[-d2+2,26],[-d2,26]],L,WD,WK,{1:{tex:front,vert:1},2:{tex:bins},4:{tex:back,vert:1}},endT);return K.done(26)}
// ---- a checkout lane (lane; its colour: the lane's; its text: the number): the belt counter with its scanner, the cashier's
// screen on a post, the card reader on a stem, the bagging stand with its rack of bags, the numbered lane light on a pole ----
function stLane(v){const o=v.o||{},c=cmCol(o.c,'#3a3d46'),cd=pcSh(c,.72),n=String(cmTxt(o.tx,2)||'1'),K=pvpKit(v,0),G='#c0c4cc',Gd=pcSh(G,.72),S_='#5a5e66',T0=-50,
  top=whTx('st|lt',56,18,(q,w,h)=>{spR(q,G,0,0,w,h);spR(q,'#1c1c20',1.5,2,36,h-4);for(let x=4;x<36;x+=3)spR(q,'#2c2c32',x,2,.8,h-4);spR(q,'#3aa04a',33,2,1.5,h-4);spR(q,'#e0b830',0,0,1.2,h);
    spR(q,'#16111c',40,3,12,h-6);spR(q,'#2a4a5a',41,4,10,h-8);spR(q,'#d8382e',41,h/2-.4,10,.8);spR(q,'rgba(255,255,255,.3)',41,4,2.5,2.5);spR(q,'#8a9098',38,0,1,h)}),
  cs=whTx('st|ln|'+c,56,23,(q,w,h)=>{spR(q,G,0,0,w,h);spR(q,c,0,4,w,7);spR(q,pcSh(c,1.2),0,4,w,1);spR(q,Gd,0,h-4,w,4);for(let x=8;x<w;x+=16)spR(q,Gd,x,12,1,h-16)}),
  ce=whTx('st|lne|'+c,18,23,(q,w,h)=>{spR(q,G,0,0,w,h);spR(q,c,0,4,w,7);spR(q,Gd,0,h-4,w,4)});
 // the cashier's mat on the floor (west), then the counter: the belt and the scanner; lower, the bagging stand with its rack of bags
 whBox(K,-23,-9,T0+30,T0+58,0,.8,'#26282e','#16111c');K.layer();
 whBox(K,-9,9,T0,T0+56,0,23,G,Gd,{top,nt:ce,pt:ce,s0:cs,s1:cs});
 whBox(K,-9,9,T0+58,T0+96,0,15,'#d8dce2',Gd,{top:whTx('st|bag',38,18,(q,w,h)=>{spR(q,'#d8dce2',0,0,w,h);spR(q,'#b8bcc4',1,1,w-2,h-2);for(const x of[4,21]){spR(q,'#f4f4f0',x,3,13,h-6);spR(q,'#e0e0dc',x+6,3,1,h-6);spR(q,'#d8382e',x+2,h/2-2,2,4)}}),pt:ce,s0:whTx('st|lnb|'+c,38,15,(q,w,h)=>{spR(q,'#d8dce2',0,0,w,h);spR(q,c,0,3,w,4);spR(q,Gd,0,h-3,w,3)}),s1:whTx('st|lnb|'+c,38,15,()=>{})});
 K.layer();for(const t of[T0+64,T0+82]){K.rod([-6,t,15],[-6,t,28],1,S_).rod([6,t,15],[6,t,28],1,S_).rod([-6,t,28],[6,t,28],1,S_)}
 // the cashier's side: the till drawer, the screen on its post; the card reader on the shopper's side (east)
 whBox(K,-13,-9,T0+38,T0+54,13,23,Gd,S_);K.rod([-11,T0+46,23],[-11,T0+46,35],1.6,S_);
 whBox(K,-14,-9.5,T0+40,T0+52,33,43,'#26282e','#16111c',{s0:whTx('st|till',12,10,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,'#2a6a8a',1,1,w-2,h-2);spR(q,'#8ad0e8',2,2,5,2);spR(q,'#3fd25a',2,5.5,3,2);spR(q,'#f0b020',6.5,5.5,3,2)}),s1:whTx('st|tillb',12,10,(q,w,h)=>{spR(q,'#26282e',0,0,w,h);spR(q,'#3a3d46',2,2,w-4,h-4)})});
 K.rod([10.5,T0+50,23],[10.5,T0+50,30],1.2,S_);whBox(K,8.5,12.5,T0+48,T0+52,29,33,'#26282e','#16111c',{top:whTx('st|pin',4,4,(q,w,h)=>{spR(q,'#26282e',0,0,w,h);spR(q,'#8ad0e8',.6,.5,w-1.2,1.4);spR(q,'#c8ccd2',.6,2.3,w-1.2,1.3)})});
 // the lane light: its number on every side
 K.layer();K.rod([7,T0+3,23],[7,T0+3,62],1.6,'#8a9098');const lit=whTx('st|ll|'+c+'|'+n,10,10,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,c=='#3a3d46'?'#3fd25a':'#f0b020',1,1,w-2,h-2);if(typeof kpText=='function')kpText(q,n,w/2,h/2+.5,w-2,9,'#16111c')});
 whBox(K,2,12,T0,T0+6,62,72,cd,'#16111c',{pt:lit,nt:lit,s0:lit,s1:lit,top:lit});return K.done(72)}
// ---- the candy rack by a lane (candy): three stepped shelves of sweets on a wire frame ----
function stCandy(v){const B=stBox(v,[16,12]),L=B[0]+2,d2=B[1]/2+1,K=stX(v),sd=((v.x+v.y*3)|0)%5,pal=['#d8382e','#f0b020','#8a4ab0','#3aa04a','#2f6fd0','#f2e04a','#d05a8a','#e0782a'];
 const row=k=>stProd('cd',L,9,1,sd+k,pal,{bg:'#3a3d46',edge:'#d8382e'}),P=[[-d2,0],[d2,0],[d2,12],[d2-3,12],[d2-3,24],[d2-6.5,24],[d2-6.5,36],[-d2,36]];
 stProf(K,P,L,'#5a5e66','#3a3d46',{1:{tex:row(1),vert:1},2:{tex:stTops('cd',L,3,sd,pal)},3:{tex:row(2),vert:1},4:{tex:stTops('cd',L,4,sd+1,pal)},5:{tex:row(3),vert:1},6:{tex:stTops('cd',L,5,sd+2,pal)}});
 K.layer();K.F.push(...pvvBox(K.Fr,-d2,-d2+1.2,-L/2,L/2,36,42,'#d8382e','#a82a22'));return K.done(42)}
// ---- a self-checkout (selfco): the bagging stand with its scale, the scanner cabinet, a tilted touch screen, a card reader, a light on a pole ----
function stSelfCo(v){const B=stBox(v,[28,14]),L=B[0]+2,d2=B[1]/2+1,K=pvpKit(v,L),G='#d8dce2',Gd=pcSh(G,.72),sd=((v.x+v.y)|0)%2;
 whBox(K,0,L*.45,-d2,d2,0,13,G,Gd,{top:whTx('st|sb',14,14,(q,w,h)=>{spR(q,'#c8ccd2',0,0,w,h);spR(q,'#8a9098',1,1,w-2,h-2);spR(q,'#f4f4f0',3,3,w-6,h-6);spR(q,'#e0e0dc',3,h/2,w-6,1)}),pt:whTx('st|sbf',14,13,(q,w,h)=>{spR(q,G,0,0,w,h);spR(q,'#3aa04a',0,2,w,3);spR(q,Gd,0,h-3,w,3)})});
 whBox(K,L*.45,L,-d2,d2,0,24,G,Gd,{top:whTx('st|ss',14,16,(q,w,h)=>{spR(q,'#c8ccd2',0,0,w,h);spR(q,'#16111c',2,3,w-4,h-7);spR(q,'#2a4a5a',3,4,w-6,h-9);spR(q,'#d8382e',3,h/2-.4,w-6,.8)}),pt:whTx('st|ssf',16,24,(q,w,h)=>{spR(q,G,0,0,w,h);spR(q,'#3aa04a',0,3,w,4);spR(q,'#16111c',3,10,w-6,5);spR(q,'#26282e',4,17,5,4);spR(q,Gd,0,h-3,w,3)})});
 K.layer();const s=L*.72,Fr=K.Fr,A=Fr.W3(s-6,-d2+5,24),B_=Fr.W3(s+6,-d2+5,24),C=Fr.W3(s+6,-d2+.5,35),D=Fr.W3(s-6,-d2+.5,35),scr=whTx('st|scr|'+sd,12,12,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,'#2a6a8a',1,1,w-2,h-2);spR(q,'#8ad0e8',2,2,w-4,2.5);spR(q,'#3fd25a',2,6,3.5,3.5);spR(q,'#f0b020',6.5,6,3.5,3.5)});
 whBox(K,s-6,s+6,-d2,-d2+2,24,35,'#26282e','#16111c');K.F.push({P:[A,B_,C,D],n:Fr.V3(0,.92,.39),col:'#26282e',tex:scr,O:D,Ua:pvvMul(Fr.V3(1,0,0),1),Va:pvvMul([A[0]-D[0],A[1]-D[1],A[2]-D[2]],1/12)});
 whBox(K,L-4,L-1,d2-4,d2-1,24,29,'#26282e','#16111c');K.rod([L-2,-d2+1.5,24],[L-2,-d2+1.5,52],1.3,'#8a9098');whBox(K,L-4.5,L+.5,-d2-1,-d2+4,52,57,sd?'#3fd25a':'#f0b020','#16111c');return K.done(57)}
// ---- small pieces: the cash machine (atm), the safe, the ice merchandiser (icebox), the coffee bar (espresso), the bread rack
// (rack), a steel cabinet (cabinet), the till counter (checkout), a washroom stall's partition (stall) ----
function stBoxy(v,def,H,o){const B=stBox(v,def),L=B[0]+(o.grow||2),D=B[1],K=pvpKit(v,L);whBox(K,0,L,-D/2,D/2,0,H,o.top||o.c,o.sd||pcSh(o.c,.72),{top:o.topT?o.topT(D,L):null,pt:o.front(L,H),nt:o.side?o.side(L,H):null,s0:o.side?o.side(D,H):null,s1:o.side?o.side(D,H):null});return{K,L,D}}
const stPlain=(c,k)=>(w,h)=>whTx('st|pl|'+c+'|'+w+'|'+h+'|'+(k||0),w,h,(q,W_,H_)=>{spR(q,c,0,0,W_,H_);spR(q,pcSh(c,1.1),0,0,W_,1.2);spR(q,pcSh(c,.72),0,H_-3,W_,3);if(k)for(let y=6;y<H_-6;y+=k)spR(q,pcSh(c,.82),2,y,W_-4,.8)});
function stAtm(v){const c='#3a4a6a',{K,L,D}=stBoxy(v,[24,10],46,{c,side:stPlain(c),front:(w,h)=>whTx('st|atm|'+w,w,h,(q,W_,H_)=>{spR(q,c,0,0,W_,H_);spR(q,'#2f6fd0',0,0,W_,8);if(typeof kpText=='function')kpText(q,'ATM',W_/2,4.5,W_-4,7,'#f4f4f0');spR(q,'#16111c',3,11,W_-6,13);spR(q,'#2a6a8a',4,12,W_-8,11);spR(q,'#8ad0e8',5,13,W_-12,2);spR(q,'#c8ccd2',4,27,W_-8,6);for(let x=5;x<W_-5;x+=3)spR(q,'#5a5e66',x,28.5,1.6,1.2);spR(q,'#16111c',5,36,W_-10,2);spR(q,pcSh(c,.72),0,H_-4,W_,4)})});
 K.layer();whBox(K,2,L-2,D/2,D/2+3,24,26,'#c8ccd2','#8a9098');return K.done(46)}
function stSafe(v){const c='#4a4e56',{K,L,D}=stBoxy(v,[28,12],34,{c,side:stPlain(c),front:(w,h)=>whTx('st|safe|'+w,w,h,(q,W_,H_)=>{spR(q,c,0,0,W_,H_);spR(q,pcSh(c,.7),2,2,W_-4,H_-4);spR(q,pcSh(c,1.12),3,3,W_-6,H_-6);q.fillStyle='#c8ccd2';q.beginPath();q.arc(W_*.42,H_*.5,4,0,7);q.fill();q.fillStyle='#26282e';q.beginPath();q.arc(W_*.42,H_*.5,2.4,0,7);q.fill();spR(q,'#c8ccd2',W_*.7,H_*.36,2,H_*.3);for(const y of[6,H_-9])spR(q,'#26282e',W_-5,y,2,3)})});return K.done(34)}
function stIce(v){const c='#eef0f0',B=stBox(v,[60,16]),L=B[0]+4,D=B[1],K=stX(v),d2=D/2,H=46,
  fr=whTx('st|ice|'+L,L,H-8,(q,w,h)=>{spR(q,c,0,0,w,h);for(const x of[3,w/2+1]){spR(q,'#8a9098',x,3,w/2-4,h-9);spR(q,'#d8e8f0',x+1.5,4.5,w/2-7,h-12);spR(q,'#a8c8d8',x+3,8,w/2-10,h-20);spR(q,'#5a5e66',x+(x<10?w/2-8:2),h*.45,1.5,7)}spR(q,pcSh(c,.72),0,h-4,w,4)}),
  hd=whTx('st|iceh|'+L,L,9,(q,w,h)=>{spR(q,'#2f6fd0',0,0,w,h);spR(q,'#f4f4f0',0,0,w,1);if(typeof kpText=='function'){q.save();q.translate(w,0);q.scale(-1,1);kpText(q,'ICE',w/2,h/2+.5,w-8,8,'#f4f4f0');q.restore()}})   // an edge's picture runs right to left seen from the front: the word is drawn mirrored to read true;
 stProf(K,[[-d2,0],[d2,0],[d2,H-8],[d2-2,H],[-d2,H]],L,c,pcSh(c,.74),{1:{tex:fr,vert:1},2:{tex:hd}});return K.done(H)}
function stEspresso(v){const WD='#6a4a2a',{K,L,D}=stBoxy(v,[34,12],24,{c:WD,top:'#3a3d46',side:stPlain(WD,5),front:stPlain(WD,5)});K.layer();
 whBox(K,3,L*.62,-D/2+1,D/2-2,24,37,'#c8ccd2','#8a9098',{pt:whTx('st|esp',19,13,(q,w,h)=>{spR(q,'#c8ccd2',0,0,w,h);spR(q,'#26282e',1,1,w-2,4);spR(q,'#d8382e',2,2,2,2);spR(q,'#3fd25a',5,2,2,2);for(const x of[4,11]){spR(q,'#5a5e66',x,6,4,3);spR(q,'#26282e',x+1.2,9,1.6,2)}spR(q,'#8a9098',0,h-2,w,2)})});
 for(const s of[L*.72,L*.84]){K.cylAt(s,0,2.2,24,28.5,'#f4f1e6','#d8d4c8',8)}whBox(K,L*.7,L-2,-D/2+1,-D/2+4,24,33,'#f4f1e6','#d8d4c8');return K.done(37)}
function stBread(v){const B=stBox(v,[50,8]),L=B[0]+2,D=B[1]+4,d2=D/2,K=pvpKit(v,L),M='#8a9098',pal=['#c8904a','#d8a860','#b87a3a','#e0b878','#a86a30'],sd=((v.x+v.y)|0)%5;
 for(const s of[1,L-1])for(const t of[-d2+1,d2-1])K.rod([s,t,0],[s,t,44],1.4,M);K.layer();
 [8,19,30,41].forEach((h,i)=>{whBox(K,1,L-1,-d2+.6,d2-.6,h-1,h,'#c8ccd2',M);const f=stProd('br',L-4,7,1,sd+i,pal,{bg:'rgba(0,0,0,0)',edge:'rgba(0,0,0,0)'});whBox(K,2,L-2,-d2+1.5,d2-1.5,h,h+6,pal[(sd+i)%5],pcSh(pal[(sd+i)%5],.75),{top:stTops('br',L-4,Math.round(D-3),sd+i,pal),pt:f,nt:f});K.layer()});return K.done(48)}
function stCabinet(v){const c='#8a9098',{K}=stBoxy(v,[18,10],62,{c,side:stPlain(c),front:(w,h)=>whTx('st|cab|'+w,w,h,(q,W_,H_)=>{spR(q,c,0,0,W_,H_);spR(q,pcSh(c,.74),1,1,W_-2,H_-2);spR(q,pcSh(c,1.1),2,2,W_/2-2.5,H_-6);spR(q,pcSh(c,1.1),W_/2+.5,2,W_/2-2.5,H_-6);for(const x of[W_/2-2.4,W_/2+1.2])spR(q,'#3a3d46',x,H_*.42,1.2,6);for(let y=5;y<12;y+=2)spR(q,pcSh(c,.7),4,y,W_-8,.8)})});return K.done(62)}
function stTill(v){const WD='#8a5a32',{K,L,D}=stBoxy(v,[70,14],30,{c:WD,top:'#6a6e78',side:stPlain(WD,6),front:stPlain(WD,6)});K.layer();
 whBox(K,L*.6,L*.6+12,-D/2+2,D/2-3,30,36,'#3a3d46','#26282e');K.rod([L*.6+6,-D/2+3,36],[L*.6+6,-D/2+3,43],1.5,'#5a5e66');whBox(K,L*.6+1,L*.6+11,-D/2+2,-D/2+4,41,49,'#26282e','#16111c',{pt:whTx('st|till2',10,8,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,'#2a6a8a',1,1,w-2,h-2);spR(q,'#8ad0e8',2,2,5,2)})});
 whBox(K,L*.2,L*.2+5,D/2-5,D/2-1,30,35,'#26282e','#16111c');whBox(K,6,16,-D/2+2,D/2-3,30,31.5,'#f4f1e6','#d8d4c8');return K.done(49)}
function stStall(v){const K=pvpKit({x:v.x,y:v.y,a:v.a+Math.PI/2},0),c=stC(v.o,'#b8bcc4'),B=stBox(v,[4,56]),Ln=B[1];whBox(K,-Ln/2,Ln/2,-1.6,1.6,7,60,pcSh(c,1.1),pcSh(c,.8));for(const s of[-Ln/2+2,Ln/2-2])K.rod([s,0,0],[s,0,7],1.6,'#8a9098');return K.done(60)}

// ---------- the kinds ----------
const STKP={hsign:[stHang,0],haisle:[stAisle,0],deptsign:[stDept,0],chair:[stChair,5],forklift:[stForklift,12],
 gshelf:[stGondola(STPAL),8],wineshelf:[stGondola(STWINE,{key:'w',bottle:1,frame:'#8a5a32',edge:'#6a4424'}),8],rxshelf:[stGondola(STRX,{key:'r'}),8],
 fridge:[stCooler,8],freezer:[stFreezer,9],display:[v=>stCase(v),7],counter:[v=>stCase(v,{key:'m',box:[134,16],c:'#c8302a',band:'#f4f0e6',scale:1,h:33,pal:['#b83a32','#d8605a','#a82a2a','#e08a80','#c84a3a','#f0d8d0','#983028']}),8],
 produce:[stProduce,8],lane:[stLane,50],candy:[stCandy,6],selfco:[stSelfCo,7],atm:[stAtm,5],safe:[stSafe,6],icebox:[stIce,8],espresso:[stEspresso,6],rack:[stBread,4],cabinet:[stCabinet,5],checkout:[stTill,7],stall:[stStall,28]};
function stTakes(o,d){return !!(o&&STKP[o.k]&&stOn(d))}
// (after the fixtures below are added to STKP: the registration at the end of this file)
function stRegister(){for(const k in STKP){const[fn,d]=STKP[k],old=PVVP[k];
  // (under a roof a piece's shadow is the short soft indoor one, as the Warehouse's: warehouse-pieces.js whIn)
  const mk=v=>{let M=null;try{M=fn(v)}catch(e){M=null}if(M&&!M.ov&&!M.wm&&typeof whUnder=='function'&&whUnder(v.x,v.y)){const S=M.S;M.shadow=g=>pvpShadow(g,S,.25,.26)}return M};
  if(old){if(old._st)continue;const m0=old.m,d0=old.d||0;old._st=1;old.m=v=>{if(stOn()||k=='forklift'&&pvTightMap()){const dd=d-d0,M=mk(dd?Object.assign({},v,{x:v.x+dd*Math.sin(v.a),y:v.y-dd*Math.cos(v.a)}):v);if(M)return M}return m0(v)}}
  else PVVP[k]={m:mk,d,opt:STN,_st:1}}}
// is the map being painted one of the PVTIGHT maps (models are built while it is painted, before HS.CM is set)
function pvTightMap(){const d=typeof PVMD!='undefined'?PVMD:null;return !!(d&&typeof PVTIGHT!='undefined'&&PVTIGHT.has(d.id))}
spReg('entrysign',{n:'Lot entrance sign (small, on two posts; your words)',cat:'signs',m:stEntry,d:0,w:44,h:44,c:[38,6],pc:[['#2f6a3a','Green'],['#2a4a7a','Blue'],['#8a2a22','Red'],['#3a3d46','Charcoal']],txt:10,dt:'ENTER'});
TWN.add('builtin-market');   // the town models (town-pieces.js TWP: the bench, the dumpsters, the pumpkin bins, the sign boards...) stand on the Market too
{const c0=PVVK.cab;PVVK.cab=v=>pvTightMap()?stCab(v):c0(v)}
stRegister();
