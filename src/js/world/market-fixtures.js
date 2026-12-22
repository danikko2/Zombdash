//# world/market-fixtures.js — Hometown Market's second polish pass (Dec 21): three more designs for the produce department (a round stand in tiers, a farm cart,
//# a melon bin), a monument sign solid along its whole base, and a tiled wall that stands out from a pale shop floor (wall style tilewall)
//# Library pieces: any map can use them. The slanted stand (produce) is store-pieces.js stProduce.
// fruit seen from above, piled up: w × h px of round ones in the colours c (each [light, dark]), r their size
function mfPile(key,w,h,c,r,sd,o={}){return whTx('mf|'+key+'|'+w+'|'+h+'|'+c.map(q=>q[0]).join('')+'|'+sd,w,h,(q,W_,H_)=>{let s=sd*31+7;const R=()=>{s=(s*4099+71)%9973;return s/9973};spR(q,o.bg||'#3a2614',0,0,W_,H_);let row=0;
 for(let y=r*.6;y<H_+r;y+=r*1.62,row++)for(let x=(row%2)*r*.95;x<W_+r;x+=r*1.9){const k=c[Math.min(c.length-1,(o.mix?R()*c.length:x/W_*c.length)|0)],jx=x+(R()-.5)*r*.4,jy=y+(R()-.5)*r*.4;q.fillStyle=k[1];q.beginPath();q.arc(jx,jy+r*.22,r,0,7);q.fill();q.fillStyle=k[0];q.beginPath();q.arc(jx,jy,r*.92,0,7);q.fill();
  if(o.st){q.strokeStyle=o.st;q.lineWidth=.8;q.beginPath();for(const d of[-.45,0,.45]){q.moveTo(jx+d*r*1.5,jy-r*.75);q.quadraticCurveTo(jx+d*r*2.1,jy,jx+d*r*1.5,jy+r*.75)}q.stroke()}
  q.fillStyle='rgba(255,255,255,.42)';q.fillRect(jx-r*.5,jy-r*.55,Math.max(1,r*.42),Math.max(1,r*.36))}})}
// a flat round top with a picture on it
function mfDisc(K,s,t,r,h,tex,n=14){const P=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;P.push(K.Fr.W3(s+Math.cos(a)*r,t+Math.sin(a)*r,h))}K.F.push({P,n:[0,0,1],col:'#8a5a32',tex,O:K.Fr.W3(s-r,t-r,h),Ua:pvvMul(K.Fr.V3(2*r,0,0),1/tex.width),Va:pvvMul(K.Fr.V3(0,2*r,0),1/tex.height)});return K}
const MFF={orange:['#f0912a','#c0661a'],apple:['#d83a2e','#a02420'],lime:['#7ac04a','#4a8a2c'],lemon:['#f6dc4a','#c8a82a'],plum:['#8a4ab0','#5e2f80'],tomato:['#e0503a','#aa3424'],pear:['#b8cc4a','#869a2c'],melon:['#3f8a44','#285c2e'],pumpkin:['#e8862a','#b05c18'],canta:['#d8b478','#a8844c'],leaf:['#4aa04a','#2c6e30'],carrot:['#ee8a30','#b86018'],corn:['#f2d050','#c09c2c'],egg:['#5a3a78','#3a2450']};
const MFSET={'#e0782a':['orange','lemon','lime'],'#c8302a':['apple','pear','plum'],'#5a9a3a':['lime','lemon','tomato'],'#8a4ab0':['plum','orange','pear']};
// ---- the round stand (prodround): a barrel foot, three round trays one above the other, a price card on top; its colour: the fruit below ----
function mfRound(v){const K=pvpKit(v,0),c=String(v.o&&v.o.c||'#e0782a').toLowerCase(),S=MFSET[c]||MFSET['#e0782a'],WD='#8a5a32',WK='#5e3a1e',G='#2a7a38',sd=((v.x*3+v.y)|0)%11;
 K.cyl(14,0,9,WD,WK,12).layer();[[23,9,14],[16,14,24],[9,24,33]].forEach(([r,h0,h1],i)=>{const f=MFF[S[i%3]],tx=mfPile('r'+i,Math.round(r*2),Math.round(r*2),[f],2.7,sd+i);if(i)K.cyl(r-3,h0,h1-4,WD,WK,12).layer();K.cyl(r,h1-4,h1,i?WD:G,i?WK:pcSh(G,.72),14).layer();mfDisc(K,0,0,r-1.1,h1+.4,tx);K.layer()});
 K.rod([0,0,33],[0,0,48],1.1,'#9aa0a8').layer().box(-6,6,-.7,.7,42,56,'#f4f1e6','#b8b4a8',{long:whTx('mf|pc',12,9,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,'#f8f4e4',1,1,w-2,h-2);spR(q,'#d83a2e',2,2,w-4,2);spR(q,'#3a3d46',3,5.5,2,2);spR(q,'#3a3d46',6,5.5,3,2)})});return K.done(56)}
// ---- the farm cart (prodcart): a wooden bed on two spoked wheels and two legs, a front row of three crates and a higher row behind, FRESH on a board over them ----
function mfCart(v){const K=pvpKit(v,0),WD='#a8743c',WK='#6e4622',WL='#c08a4e',G='#2f7a3a',sd=((v.x+v.y*3)|0)%7,rows=[['tomato','leaf','corn'],['carrot','egg','lemon']],
  bd=whTx('mf|cb',66,8,(q,w,h)=>{spR(q,WK,0,0,w,h);spR(q,WD,0,1,w,h-2);for(let x=11;x<w;x+=11)spR(q,WK,x,0,1,h)}),en=whTx('mf|ce',28,8,(q,w,h)=>{spR(q,WK,0,0,w,h);spR(q,WD,0,1,w,h-2)}),
  cr=whTx('mf|cr',19,9,(q,w,h)=>{spR(q,'#4a3018',0,0,w,h);spR(q,WL,.6,.8,w-1.2,3.2);spR(q,WL,.6,5,w-1.2,3.2)});
 for(const s of[-26,-22])K.box(s-1,s+1,-10,-8,0,12,WK,WK).box(s-1,s+1,8,10,0,12,WK,WK);
 for(const sg of[-1,1])whWheel(K,12,sg*12,sg*15,11,11,sg,'#5a3a1e','#c08a4e',14);K.rod([12,-13,11],[12,13,11],2,WK);K.layer();
 K.box(-33,33,-14,14,12,19,WD,WK,{long:bd,end:en}).layer();
 rows.forEach((L,j)=>{const t0=j?0:-13,h0=19,h1=j?25:33;if(!j)K.box(-31,31,-13,-.5,19,24,WK,WK);L.forEach((f,i)=>{const s=-20.5+i*20.5;whBox(K,s-9.8,s+9.8,t0+.2,t0+12.4,j?h0:24,h1,WL,'#4a3018',{top:mfPile('c'+j,12,20,[MFF[f]],f=='leaf'?3.4:2.4,sd+i+j*3),nt:cr,pt:cr,s0:cr,s1:cr})});K.layer()});
 for(const s of[-28,28])K.rod([s,-13.6,19],[s,-13.6,68],2,WK);K.layer().box(-31,31,-14.6,-12.8,48,72,G,'#16111c',{long:whTx('mf|fr',62,15,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,G,1,1,w-2,h-2);spR(q,'#f4e8b8',2,2,w-4,1);spR(q,'#f4e8b8',2,h-3,w-4,1);tpWords(q,'FRESH',w/2+.5,4,'#f8f2d8',2,1.4)})});return K.done(72)}
// ---- the melon bin (prodbin): a big eight-sided cardboard bin on a pallet, heaped; green: watermelons, orange: pumpkins, tan: cantaloupes ----
function mfBin(v){const K=pvpKit(v,0),c=String(v.o&&v.o.c||'#3f8a44').toLowerCase(),f=c=='#e8862a'?'pumpkin':c=='#d8b478'?'canta':'melon',M=MFF[f],R_=18.5,H=27,CB='#c89a5e',CK='#94683a',Fr=K.Fr,sd=((v.x+v.y)|0)%9,
  sw=Math.round(2*R_*Math.sin(Math.PI/8)),face=whTx('mf|bn|'+f,sw,18,(q,w,h)=>{spR(q,CB,0,0,w,h);spR(q,pcSh(CB,1.12),0,0,w,1.4);spR(q,M[0],0,5,w,8);spR(q,'#f4f1e6',w/2-4,7,8,1.3);spR(q,'#f4f1e6',w/2-3,9.6,6,1.3);spR(q,CK,0,h-2,w,2)}),P=h=>Array.from({length:8},(_,i)=>{const a=(i+.5)*Math.PI/4;return Fr.W3(Math.cos(a)*R_,Math.sin(a)*R_,h)});
 for(const t of[-13,0,13])K.box(-17,17,t-2,t+2,0,4,'#a8804e','#7a5a32');K.layer();const A=P(4),B=P(H);
 for(let i=0;i<8;i++){const j=(i+1)%8,a=(i+1)*Math.PI/4;K.F.push({P:[A[i],A[j],B[j],B[i]],n:Fr.V3(Math.cos(a),Math.sin(a),0),col:CB,tex:face,O:B[i],Ua:pvvMul([B[j][0]-B[i][0],B[j][1]-B[i][1],0],1/face.width),Va:[0,0,-(H-4)/face.height]})}
 K.S.push({P:B.slice(),lo:0});K.hide(A.map(p=>[p[0],p[1],0]),0,H+5);K.layer();const big=f=='canta'?4:5.2,o=f=='melon'?{st:'rgba(170,214,120,.6)'}:f=='pumpkin'?{st:'rgba(150,70,10,.55)'}:{};
 mfDisc(K,0,0,R_-1.6,H-1,mfPile('b1',34,34,[M],big,sd,o),8);K.layer();mfDisc(K,0,0,R_*.6,H+4,mfPile('b2',22,22,[M],big,sd+2,Object.assign({bg:M[1]},o)),10);return K.done(H+5)}
// ---- a monument sign (monosign; its words: | starts a second line): a stone base its whole width, so nobody walks under it, the board on it with a cap. Words on both faces ----
const mfMonoT=o=>String(o&&o.tx||'WELCOME').toUpperCase().split('|').slice(0,2),mfMonoW=o=>Math.max(36,Math.min(74,Math.max(...mfMonoT(o).map(s=>s.length))*8+6));   // (its width goes by its words: feet-collision.js CMFTB asks too)
function mfMono(v){const o=v.o||{},K=pvpKit(v,0),T=mfMonoT(o),W=mfMonoW(o),C=cmCol(o.c,'#24508c'),h=W/2,
  st=whTx('mf|ms|'+W,W+4,16,(q,w,H_)=>{spR(q,'#8a867c',0,0,w,H_);for(let y=0,r=0;y<H_;y+=5.4,r++)for(let x=-(r%2)*5;x<w;x+=10){spR(q,['#a8a498','#9a968a','#b4b0a4'][(x*3+r*7+30)%3|0],x+.6,y+.6,8.8,4.2)}}),se=whTx('mf|me',14,16,(q,w,H_)=>{spR(q,'#8a867c',0,0,w,H_);for(let y=0;y<H_;y+=5.4)spR(q,'#a09c90',.6,y+.6,w-1.2,4.2)}),
  tx=whTx('mf|mt|'+C+'|'+T.join('|'),W,T.length>1?33:22,(q,w,H_)=>{spR(q,'#16111c',0,0,w,H_);spR(q,'#e8e4d8',1,1,w-2,H_-2);spR(q,C,2.4,2.4,w-4.8,H_-4.8);T.forEach((s,i)=>{const k=Math.min(2.6,(w-8)/(s.length*4-1));q.save();q.translate(w/2,5+i*13);q.scale(k,2);const m=s.length*4-1;q.fillStyle='#ffffff';for(let j=0;j<s.length;j++){const b=SPFONT[s[j]];if(!b)continue;for(let p=0;p<15;p++)if(b>>(14-p)&1)q.fillRect(-m/2+j*4+p%3,p/3|0,1.02,1.02)}q.restore()})}),h1=16+(T.length>1?60:42);
 K.box(-h-2,h+2,-7,7,0,16,'#b8b4a8','#8a867c',{long:st,end:se}).layer().box(-h,h,-3,3,16,h1,pcSh(C,.7),'#16111c',{long:tx}).layer().box(-h-1.5,h+1.5,-4.4,4.4,h1,h1+4,'#c8c4b8','#8a867c');return K.done(h1+4)}

const MFPC=[['#e0782a','Oranges'],['#c8302a','Apples'],['#5a9a3a','Limes'],['#8a4ab0','Plums']];
spReg('prodround',{sh:'in',n:'Produce stand (round, three tiers)',cat:'store',m:mfRound,d:22,w:48,h:70,c:[42,40],pc:MFPC});
spReg('prodcart',{sh:'in',n:'Produce cart (farm cart with crates)',cat:'store',m:mfCart,d:15,w:68,h:76,c:[64,28]});
spReg('prodbin',{sh:'in',n:'Melon bin (cardboard, on a pallet)',cat:'store',m:mfBin,d:18,w:40,h:52,c:[34,34],pc:[['#3f8a44','Watermelons'],['#e8862a','Pumpkins'],['#d8b478','Cantaloupes']]});
spReg('monosign',{n:'Monument sign (stone base, solid; your words, | starts a second line)',cat:'signs',m:mfMono,d:7,w:78,h:64,c:[60,14],pc:[['#24508c','Blue'],['#2a6a3a','Green'],['#8a2a22','Red'],['#3a3d46','Charcoal']],txt:24,dt:'WELCOME'});

// ---- a tiled wall (wall style tilewall): square tiles to shoulder height with a trim band, plaster over it; takes a colour ----
cmAddWall({id:'tilewall',n:'Tiled wall (restrooms, kitchens)',fl:0,pal:[['#6f9fb0','Blue'],['#b48aa8','Rose'],['#7aa88c','Green'],['#8a929c','Grey']],f(g,x,y,w,h,c){kwOut(g,x,y,w,h);c=c||'#6f9fb0';g.fillStyle=c;g.fillRect(x+1,y+1,Math.max(0,w-2),Math.max(0,h-2));g.fillStyle=pcSh(c,1.3);const hz=kwH(w,h);hz?g.fillRect(x+1,y+1,Math.max(0,w-2),1):g.fillRect(x+1,y+1,1,Math.max(0,h-2))}});
PVWP.tilewall=(g,s,H,L,pr,Q,ln)=>{const c=s.wc||'#6f9fb0',{ax,ay,bx,by}=s,len=Math.hypot(bx-ax,by-ay)||1;Q(0,1,0,H,pvSh('#dfe8ea',L));Q(0,1,0,60,pvSh(c,L));Q(0,1,60,66,pvSh(pcSh(c,.62),L));Q(0,1,0,5,pvSh(pcSh(c,.45),L));Q(0,1,H-4,H,pvSh(pcSh(c,.8),L));
 if(len<8)return;g.strokeStyle='rgba(255,255,255,.34)';g.lineWidth=.8;g.beginPath();for(let t=17;t<60;t+=12)ln(t);for(let k=8;k<len-2;k+=8){const x=ax+(bx-ax)*k/len,y=ay+(by-ay)*k/len,A=pr(x,y,5),B=pr(x,y,60);g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1])}g.stroke()};
