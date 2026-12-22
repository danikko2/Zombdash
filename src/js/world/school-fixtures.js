//# world/school-fixtures.js — The School's second polish pass (Dec 21): the furniture, fixtures and fittings that were still flat pictures, or flat pictures pulled up into a block, as real 3D pieces
//# On the School only (PVVPM: a model for one map), unless a kind is registered for every map below (flagstand). The Warehouse's and Market's models of
//# desks, chairs, toilets, counters, SUVs... now stand here too (WHMAPS). (The restrooms' toilets back onto the south wall behind them, never the side wall of the end stall.)
WHMAPS.add('builtin-school');
// glass: a pane's picture, a little blue with two streaks; drawn bare (no shading over what shows through it)
const sfGlass=(w,h)=>whTx('sf|gl|'+w+'|'+h,w,h,(q,W_,H_)=>{spR(q,'rgba(176,216,236,.2)',0,0,W_,H_);q.fillStyle='rgba(255,255,255,.28)';for(let y=0;y<H_;y+=1){q.fillRect(W_*.18-y*.4+H_*.4,y,3,1);q.fillRect(W_*.62-y*.4+H_*.4,y,1.5,1)}});
function sfPane(K,s0,t0,s1,t1,h0,h1,nx,ny){const{W3,V3}=K.Fr,L=Math.hypot(s1-s0,t1-t0),tx=sfGlass(Math.round(L),Math.round(h1-h0)),A=W3(s0,t0,h0),B=W3(s1,t1,h0);
 K.F.push({P:[A,B,W3(s1,t1,h1),W3(s0,t0,h1)],n:V3(nx,ny,0),col:'rgba(0,0,0,0)',bare:1,tex:tx,O:W3(s0,t0,h1),Ua:pvvMul([B[0]-A[0],B[1]-A[1],0],1/tx.width),Va:[0,0,-(h1-h0)/tx.height]})}
// ---- the trophy case (trophy): a wooden cabinet with panelled doors and a brass plate, a glass case on it with two shelves of cups, a wooden top frame. The
// cups show through the glass from every side and from above ----
function sfCup(K,s,t,h,k,c,d){K.cylAt(s,t,2.6*k,h,h+2*k,'#3a2a20','#241810',8).layer().rod([s,t,h+2*k],[s,t,h+6*k],1.3*k,d).layer().cylAt(s,t,3.3*k,h+6*k,h+12*k,'#fff0b0',c,8).rod([s-3.2*k,t,h+10.5*k],[s-5*k,t,h+9*k],.9,d).rod([s-5*k,t,h+9*k],[s-3*k,t,h+7*k],.9,d).rod([s+3.2*k,t,h+10.5*k],[s+5*k,t,h+9*k],.9,d).rod([s+5*k,t,h+9*k],[s+3*k,t,h+7*k],.9,d)}
function sfTrophy(v){const K=pvpKit(v,0),WD='#7a4a26',WL='#a06a3a',WK='#4a2c14',GO='#f0c030',GD='#b8861a',SI='#d8dce4',SD='#9aa0aa',BZ='#d08a4a',BD='#9a5a2a',H=62,B=16,M_=38,
 fr=whTx('sf|tr|f',58,B,(q,w,h)=>{spR(q,WK,0,0,w,h);spR(q,WD,1,1,w-2,h-2);for(const x of[3,w/2+1]){spR(q,WK,x,4,w/2-4,h-7);spR(q,WL,x+1,5,w/2-6,h-9)}spR(q,GO,w/2-8,1.5,16,3);spR(q,GD,w/2-8,3.5,16,1)}),en=whTx('sf|tr|e',17,B,(q,w,h)=>{spR(q,WK,0,0,w,h);spR(q,WD,1,1,w-2,h-2);spR(q,WK,3,4,w-6,h-7);spR(q,WL,4,5,w-8,h-9)});
 K.box(-29,29,-8.5,8.5,0,B,'#8a2434',WK,{long:fr,end:en}).layer();for(const s of[-28,28])K.box(s-1.2,s+1.2,-8.5,-6.1,B,H-4,WD,WK);sfPane(K,27,-7.6,-27,-7.6,B,H-4,0,-1);
 for(const s of[-28,28])sfPane(K,s,s<0?-6:6,s,s<0?6:-6,B,H-4,s<0?-1:1,0);K.layer();
 [[-19,BZ,BD,.85],[-6.5,SI,SD,1.05],[6.5,GO,GD,1.05],[19,BZ,BD,.85]].forEach(([s,c,d,k])=>sfCup(K,s,0,B,k,c,d));K.layer();
 K.F.push({P:[K.Fr.W3(-27,-7,M_),K.Fr.W3(27,-7,M_),K.Fr.W3(27,7,M_),K.Fr.W3(-27,7,M_)],n:[0,0,1],col:'rgba(186,220,238,.34)'});K.rod([-27,7,M_],[27,7,M_],1.2,SI).layer();
 [[-20,SI,SD,.9],[-7,GO,GD,.95],[7,GO,GD,1.15],[20,SI,SD,.9]].forEach(([s,c,d,k])=>sfCup(K,s,0,M_+.5,k,c,d));K.layer();
 sfPane(K,-27,7.6,27,7.6,B,H-4,0,1);for(const s of[-28,28])K.box(s-1.2,s+1.2,6.1,8.5,B,H-4,WD,WK);K.layer();
 for(const t of[-8.5,6])K.box(-29,29,t,t+2.5,H-4,H,WL,WK);for(const s of[-29,26.5])K.box(s,s+2.5,-6,6,H-4,H,WL,WK);
 K.F.push({P:[K.Fr.W3(-26.5,-6,H-1),K.Fr.W3(26.5,-6,H-1),K.Fr.W3(26.5,6,H-1),K.Fr.W3(-26.5,6,H-1)],n:[0,0,1],col:'rgba(200,228,242,.22)'});return K.done(H)}
// ---- the break room's couch (couch): two seat cushions, a back with two cushions, rolled arms, a yellow throw pillow ----
function sfCouch(v){const K=pvpKit(v,0),C=cmCol(v.o&&v.o.c,'#7a5a9e'),D=pcSh(C,.66),L=pcSh(C,1.12),X=31;
 for(const s of[-27,27])for(const t of[-9,9])K.box(s-1.5,s+1.5,t-1.5,t+1.5,0,3,'#2a1e16','#1e1610');K.box(-X,X,-11,11,3,10,D,D).layer().box(-X,X,-11,-5.5,10,27,C,D).layer();
 for(const s of[-12.6,12.6])K.box(s-12,s+12,-6,-2.8,14,25.5,L,D);K.layer();for(const s of[-12.6,12.6])K.box(s-12.2,s+12.2,-3,10.5,10,15,L,D);K.layer();
 K.box(14,22,-2.8,1,15,22,'#e8c040','#b8922a').layer();for(const s of[-X,X-6])K.box(s,s+6,-11,11.5,3,19,C,D).box(s-.6,s+6.6,-11,12,19,20.5,L,D);return K.done(27)}
// ---- the ice chest (cooler): blue, a white lid with its lip, a handle at each end ----
function sfCooler(v){const K=pvpKit(v,0),C=cmCol(v.o&&v.o.c,'#2f7ad0'),D=pcSh(C,.7);K.box(-14,14,-7,7,0,13,C,D).layer().box(-14.6,14.6,-7.6,7.6,13,17,'#f2f4f4','#c4cad0').layer().box(-6,6,-1.5,1.5,17,18.2,'#d8dce0','#a8aeb6').box(-3,3,7.6,8.4,10,14.5,'#d8dce0','#a8aeb6');
 for(const s of[-15.4,14.4])K.box(s,s+1,-3,3,7,10,'#e8ecee','#a8aeb6');return K.done(18.2)}
// ---- a locker torn off the wall and thrown down on its back (lockerx): vents, a dent, its door sprung a little open ----
function sfLockerx(v){const K=pvpKit(v,0),C=cmCol(v.o&&v.o.c,'#4a6a8a'),D=pcSh(C,.6),{W3,V3}=K.Fr,top=whTx('sf|lx|'+C,16,44,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,'#26303c',1,1,w-2,h-2);spR(q,'#3a4654',2,2,w-4,12);spR(q,'#8a1a14',5,24,6,9)}),
 dr=whTx('sf|lxd|'+C,16,44,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,C,1,1,w-2,h-2);for(let y=4;y<14;y+=3)spR(q,D,4,y,w-8,1.2);spR(q,'#d8dce4',w-5,22,2,5);spR(q,pcSh(C,.8),3,28,8,9);spR(q,pcSh(C,1.15),4,29,3,3)});
 K.box(-22,22,-8,8,0,12,C,D,{top}).layer();
 // the door: hinged along its north edge, up a hand's breadth
 const A=W3(-22,-8,12.2),B=W3(22,-8,12.2),E=W3(22,7,21),G=W3(-22,7,21),n=V3(0,-.5,.86);K.F.push({P:[A,B,E,G],n,col:C,tex:dr,O:A,Ua:pvvMul([G[0]-A[0],G[1]-A[1],G[2]-A[2]],1/16),Va:pvvMul([B[0]-A[0],B[1]-A[1],0],1/44)},{P:[G,E,B,A],n:n.map(x=>-x),col:D});K.S.push({P:[A,B,E,G]});return K.done(21)}
// ---- the janitor's broom, leaning on the wall behind it ----
function sfBroom(v){const K=pvpKit(v,0);K.rod([0,1,8],[3,-3,52],1.7,'#8a5a34').layer();whCone(K,0,1,6,2.6,0,8,[[0,'#d8a850'],[6,'#7a3a8a']],8);return K.done(52)}
// ---- a pile of broken ceiling and block (rubble) ----
function sfRubble(v){const K=pvpKit(v,0),sd=((v.x*7+v.y*3)|0)%7,G=['#8f887c','#a39c90','#756f66'];[[-9,1,8,9],[7,-2,9,12],[1,5,7,6],[-15,5,4,4],[16,4,4,4]].forEach(([s,t,r,h],i)=>{spLump(K,s,t,r,h,sd+i*2,G[(i+sd)%3],[[0,1],[.6,.86],[1,.5]]);K.layer()});K.rod([-6,-4,3],[14,3,9],1.4,'#9a5a3a');return K.done(12)}
// ---- a long banner on a wall (banner): cloth on a rod with cords, its words in gold; set over the lockers in the hall ----
function sfBanner(v){const o=v.o||{},t=String(o.tx||'HOME OF THE ZOMBIES').toUpperCase().slice(0,26),F=whWallFace(v.x,v.y,30);if(!F)return null;const W=t.length*8+22,C=cmCol(o.c,'#7a2230'),K=pvpKit({x:v.x,y:v.y,a:F.a},0),h0=56,h1=88,
 tx=whTx('sf|bn|'+C+'|'+t,W,20,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,C,1,1,w-2,h-2);spR(q,'#e0b030',2,2,w-4,1.4);spR(q,'#e0b030',2,h-3.4,w-4,1.4);tpWords(q,t,w/2,5,'#f4cc50',2,2)});
 whBox(K,-W/2,W/2,-F.d,-F.d+1.4,h0,h1,C,'#16111c',{pt:tx});K.layer().rod([-W/2-3,-F.d+1.4,h1+.6],[W/2+3,-F.d+1.4,h1+.6],1.6,'#c8a040');const M=K.done(h1+2);M.wm=1;M.shadow=()=>{};return M}
// ---- a flag on a stand (flagstand): an office's or a stage's: a gold pole on a round foot, the flag hanging in folds ----
function sfFlagstand(v){const K=pvpKit(v,0),{W3,V3}=K.Fr,G='#d8b040',GD='#a8842a';K.cyl(5,0,2,G,GD,10).layer().rod([0,0,2],[0,0,78],1.8,G).layer();
 const tx=whTx('sf|fs',12,34,(q,w,h)=>{for(let x=0;x<w;x++)spR(q,x%4<2?'#c8322a':'#f4f1e6',x,0,1,h);spR(q,'#2a3f8a',0,0,w,12);for(let i=0;i<6;i++)spR(q,'#f4f1e6',1+(i%3)*4,2+(i/3|0)*5,1.4,1.4);spR(q,'rgba(20,16,30,.28)',3,0,2,h);spR(q,'rgba(20,16,30,.28)',8,0,2,h)});
 for(const[a,b,d]of[[-1,9,1],[9,-1,-1]])K.F.push({P:[W3(a,d*.8,24),W3(b,d*.8,28),W3(b,d*.8,70),W3(a,d*.8,74)],n:V3(0,d,0),col:'#c8322a',tex:tx,O:W3(Math.min(a,b),d*.8,74),Ua:V3(10/12,0,0),Va:[0,0,-50/34]});
 K.hide([[-1,-1],[9,-1],[9,1],[-1,1]].map(p=>W3(p[0],p[1],0)),24,74);K.layer();twCone(K,0,0,2,78,0,84,6,[G,GD]);return K.done(84)}
// ---- a restroom sign (wcsign): a two-faced plate hung from the ceiling over its door, a man or a woman on it (a pink one: the women's) ----
function sfWcsign(v){const K=pvpKit(v,0),c=String(v.o&&v.o.c||''),C=cmCol(c,'#3a7fd8'),q3=/^#?[0-9a-f]{6}$/i.test(c)?parseInt(c.replace('#',''),16):0,W_=(q3>>16)>(q3&255)&&q3,tx=whTx('sf|wc|'+C+W_,15,13,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,'#f4f4ee',1,1,w-2,h-2);spR(q,C,2,2,w-4,h-4);
  spR(q,'#fff',6.5,2.5,2,2);if(W_){spR(q,'#fff',6.5,5,2,1);spR(q,'#fff',6,6,3,1);spR(q,'#fff',5.5,7,4,1);spR(q,'#fff',5,8,5,1)}else spR(q,'#fff',5.5,5,4,3);spR(q,'#fff',6,W_?9:8,1,2);spR(q,'#fff',8,W_?9:8,1,2)});
 K.box(-8,8,-1,1,74,96,'#d8d4cc','#16111c',{long:tx}).rod([-5,0,96],[-5,0,100],.9,'#3a3a40').rod([5,0,96],[5,0,100],.9,'#3a3a40');const M=K.done(100);M.oh=1;M.shadow=()=>{};return M}
// ---- a flagpole (flagpole, maps with collision at the feet): a round foot, a tall white pole with its gold ball and halyard, the flag blowing in three folds ----
function sfFlagpole(v){const K=pvpKit(v,0),{W3,V3}=K.Fr,H=142,fw=34,h0=104,h1=138,fl=whTx('sf|flag',34,20,(q,w,h)=>{for(let i=0;i<10;i++)spR(q,i%2?'#f4f1e6':'#c8322a',0,i*2,w,2);spR(q,'#2a3f8a',0,0,15,10);for(let j=0;j<3;j++)for(let i=0;i<5;i++)spR(q,'#f4f1e6',1.5+i*2.7+(j%2),1.5+j*3,1.1,1.1)});
 K.cyl(6,0,3,'#b0aca0','#8a867a',10).cyl(3.4,3,8,'#c8ccd4','#8a909a',8).layer().rod([0,0,8],[0,0,H],2.4,'#dfe3e8').layer().box(-1.8,1.8,-1.8,1.8,H,H+3.4,'#e0b840','#b08a28').layer();
 const N=6,wv=i=>Math.sin(i/N*Math.PI*1.9)*3.2*Math.min(1,i/2);for(let i=0;i<N;i++){const a=1.4+fw*i/N,b=1.4+fw*(i+1)/N,ta=wv(i),tb=wv(i+1),dn=i*.7,l=Math.hypot(b-a,tb-ta);
  for(const d of[1,-1]){const A=W3(a,ta,h0-dn),B=W3(b,tb,h0-dn-.7),C=W3(b,tb,h1-dn-.7),D=W3(a,ta,h1-dn),n=V3(-(tb-ta)/l*d,(b-a)/l*d,0);K.F.push({P:d>0?[A,B,C,D]:[B,A,D,C],n,col:'#c8322a',tex:fl,O:[D[0]-(B[0]-A[0])*i,D[1]-(B[1]-A[1])*i,D[2]],Ua:pvvMul([B[0]-A[0],B[1]-A[1],0],N/fw),Va:[0,0,-(h1-h0)/20]})}}
 K.S.push({P:[W3(1,0,h0),W3(fw,0,h0-4),W3(fw,0,h1-4),W3(1,0,h1)]});K.hide([[1,-3],[fw+1,-3],[fw+1,3],[1,3]].map(p=>W3(p[0],p[1],0)),h0-4,h1);return K.done(H+3.4)}

// ---- a fire hydrant (hydrant, maps with collision at the feet): knee-high as in the street (it was a red blob 14 units tall): foot flange with bolts, barrel, a flange,
// the domed bonnet with its nut, a hose cap on each side on its chain and the big one in front ----
function sfHydrant(v){const K=pvpKit(v,0),c=cmCol(v.o&&v.o.c,'#d8322a'),D=pcSh(c,.68),L=pcSh(c,1.18),G='#d6d2c4',GD='#9a968a';K.cyl(5.8,0,2.6,D,pcSh(c,.5),10);for(const[s,t]of[[-4,3],[4,3],[0,5]])K.box(s-.6,s+.6,t-.6,t+.6,2.6,3.6,G,GD);
 K.layer().cyl(3.9,2.6,23,L,c,10).layer().box(-7.4,-3.6,-2.1,2.1,13,20,G,GD).box(3.6,7.4,-2.1,2.1,13,20,G,GD).layer().box(-2.9,2.9,3.4,6.4,10.5,19.5,G,GD).box(-1,1,6.4,7.2,13.5,16.5,GD,'#6a665c').layer().cyl(5.2,23,26,L,D,10).layer();
 whCone(K,0,0,4.6,2.2,26,33,[[26,c],[30,L]],10);K.layer().cyl(1.5,33,36.5,G,GD,6);return K.done(36.5)}
spReg('flagstand',{sh:'in',n:'Flag on a stand (indoors)',cat:'office',m:sfFlagstand,d:5,w:28,h:80,c:[10,10]});
tpSet('flagpole',sfFlagpole,4);tpSet('hydrant',sfHydrant,4);tpSet('wcsign',sfWcsign,0);
// the School's own: kind → [builder, how far the model's middle stands north of the prop's base]
{const own={trophy:[sfTrophy,9],couch:[sfCouch,11.5],cooler:[sfCooler,8],lockerx:[sfLockerx,8],broom:[sfBroom,3],rubble:[sfRubble,6],banner:[sfBanner,0],fount:[twFount,0],hbed:[twHBed,0],ivp:[twIV,3],hydrant:[sfHydrant,4],bucket:[twBucket,5],wc:[v=>whToilet(v,34,'ns'),14],bookshelf:[twShelf,0],wcsign:[sfWcsign,0],flagpole:[sfFlagpole,4],stall:[stStall,28]},
  E=PVVPM['builtin-school']=Object.assign({},PVVPM['builtin-school']);for(const k in own)E[k]={m:k=='hydrant'||k=='flagpole'||k=='banner'?own[k][0]:whIn(own[k][0]),d:own[k][1]}}
