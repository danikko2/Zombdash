//# world/s1-farm-6.js — Jones Farm's ground, worked out in one go as the campground's is (cgpGround, s4-camp.js): grass that drifts from lush to dry, the yard's packed earth, the drive, wheel ruts, stubble, the corn's soil with its crumbled margin; what lies on it; the light of the evening (Dec 23, 2026)
// The map file's paths (jnfcorn, jnfmown, jnfclear, jnfground, jnfruts) say what is where; on the farm itself they are painted here, melting into each other. In the Workshop and in copies each draws itself (s1-farm-2.js, -4.js).
CMLTI.harvest={id:'harvest',n:'Harvest evening',d:'The last of the sun over the fields: copper light, long shade, every lamp and window on (Jones Farm).',mul:'#dd9468',scr:'255,150,72',sa:.15,lit:.66,def:.62};
if(typeof CST!='undefined')CST.harvest={L:1.3,a:.42};

// ================= wheel ruts and foot paths =================
// jnfruts: a line people or wheels have used. k: ruts (two wheels, grass between), drive (gravel and two ruts), foot (one trodden line). They thin out toward both ends (option f: how far from the end, px)
const jnfFade=(P,f)=>{const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const T=L[L.length-1]||1;return{L,T,at:s=>f?Math.min(1,s/f,(T-s)/f):1}};
// (x, y, a, k) along a line every st px: k 0 at a faded end … 1
function jnfAlong(P,st,f,fn){const F=jnfFade(P,f);let i=0;for(let s=0;s<=F.T;s+=st){while(i<P.length-2&&F.L[i+1]<s)i++;const a=P[i],b=P[i+1],l=F.L[i+1]-F.L[i]||1,u=(s-F.L[i])/l;fn(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,Math.atan2(b[1]-a[1],b[0]-a[0]),Math.max(0,F.at(s)),s)}}
const JNFRK=[['ruts','Wheel ruts, grass between'],['drive','Farm drive (gravel, two ruts)'],['foot','Foot path']];
function jnfRutsF(g,P,o){if(P.length<2||jnfOwnG())return;const k=po(o,'k','ruts'),w=o.w||(k=='foot'?26:88),f=+po(o,'f',120);if(!hwCan()){cmLine(g,P,k=='foot'?w:w+20,'#8f7050');return}
 const bl=(Q,r,al)=>jnfAlong(Q,5,f,(x,y,a,u)=>{const q=r*(.6+dsrN(x,y,34,9181)*.8)*Math.min(1,.35+u);if(u<=.02||dsrN(x,y,70,9182)<.2)return;g.fillStyle='rgba(143,112,80,'+(al*u).toFixed(2)+')';g.beginPath();g.ellipse(x,y,q,q*.8,0,0,7);g.fill()});
 if(k=='drive'){jnfRibbon(g,P,w+22,JNFGD.gravel,14,9183);for(const s of[-1,1])cmLine(g,cmOffset(P,s*w/2),15,'rgba(96,80,60,.35)','butt')}else if(k=='foot')bl(P,w*.55,.5);else for(const s of[-1,1])bl(cmOffset(P,s*w/2),13,.55)}
cmAddPath({id:'jnfruts',n:'Farm track: wheel ruts, a drive, a foot path',cat:'path',w:88,wr:[14,200],pri:-112,def:{o:{k:'ruts',f:120}},opts:[['k','Kind',JNFRK],['f','Fades out at its ends (px)',[0,400]]],f:jnfRutsF});

// ================= the kinds of ground =================
// the tones each drifts between, what lies on it (at(n, k, (x, y, r, s) => …): n times on the tile, round its edges too), the size of its tile
const JNFMAT={
 lawn:[['#4a9a41','#4fa045','#55a749','#5bad4d','#63b352'],(q,at)=>{at(1500,1,(x,y,r,s)=>spR(q,['#3d8f39','#6ac45c','#459c40','#79cc67'][Math.floor(s*4)],x,y,1,2+Math.floor(r*4)));at(64,2,(x,y,r)=>{for(const[a,h]of[[0,4],[2,6],[4,5],[6,3]])spR(q,r<.5?'#378533':'#3f9039',x+a,y-h,1,h)});at(30,3,(x,y,r)=>{for(const[a,b]of[[0,0],[3,1],[1,3]])spR(q,'#3a8c40',x+a,y+b,3,2)});at(5,4,(x,y,r)=>{for(const[a,b]of[[0,0],[5,3],[1,6]].slice(0,1+r*3|0)){spR(q,'#348030',x+a,y+b+2,1,3);spR(q,'#f4efe0',x+a-1,y+b,3,2);spR(q,'#e8c23a',x+a,y+b,1,1)}})}],
 lush:[['#3d863a','#428e3e','#479641','#4d9d46'],(q,at)=>{at(1700,1,(x,y,r,s)=>spR(q,['#317a33','#5bb450','#3a8a39','#68bf58'][Math.floor(s*4)],x,y,1,3+Math.floor(r*5)));at(90,2,(x,y,r)=>{for(const[a,h]of[[0,5],[2,8],[4,6],[6,4]])spR(q,r<.5?'#2f7630':'#3a8638',x+a,y-h,1,h)});at(16,3,(x,y,r)=>{for(const[a,b]of[[0,0],[4,2],[1,4]]){spR(q,'#2f7630',x+a,y+b+2,1,3);spR(q,r<.5?'#e9c63e':'#b48ed0',x+a-1,y+b,3,2)}})}],
 dry:[['#7e9c45','#8aa54c','#96ae53','#a2b75b'],(q,at)=>{at(1500,1,(x,y,r,s)=>spR(q,['#6a8a3b','#c0c46c','#7a9442','#d2cc7c'][Math.floor(s*4)],x,y,1,2+Math.floor(r*5)));at(80,2,(x,y,r)=>{for(const[a,h]of[[0,5],[2,7],[4,6],[6,4]])spR(q,r<.5?'#bcae5c':'#7f8c40',x+a,y-h,1,h)});at(30,3,(x,y,r)=>spR(q,'#9a8450',x,y,4+r*4,2))}],
 edge:[['#7c7a42','#87804a','#918652','#8d7650'],(q,at)=>{at(800,1,(x,y,r,s)=>spR(q,['#5f7f39','#b8a868','#6d6238','#87a04c'][Math.floor(s*4)],x,y,s<.5?1:3,s<.5?3:1));at(70,2,(x,y,r)=>{for(const[a,h]of[[0,4],[2,6],[4,4]])spR(q,r<.5?'#5d8a3c':'#a3a350',x+a,y-h,1,h)});at(30,3,(x,y)=>{spR(q,'#574a30',x,y+1,3,2);spR(q,'#a89a7c',x,y,3,2)})}],
 earth:[['#84664a','#8c6d50','#947658','#9b7e60'],(q,at)=>{at(480,1,(x,y,r,s)=>spR(q,['#6e543c','#ac8e6c','#7b5f45'][Math.floor(s*3)],x,y,2+Math.floor(r*4),1));at(60,2,(x,y,r)=>{spR(q,'#5c4632',x,y+1,3,2);spR(q,r<.5?'#b3a289':'#9c8b72',x,y,3,2)});at(54,3,(x,y,r,s)=>{const c=['#d2b468','#e2c882','#b89a50'][Math.floor(s*3)];r<.5?spR(q,c,x,y,6,1):spR(q,c,x,y,1,5)});at(16,4,(x,y)=>{spR(q,'rgba(70,48,30,.5)',x,y,4,3);spR(q,'rgba(70,48,30,.5)',x+5,y,4,3)})}],
 pale:[['#9c7f61','#a48868','#ac9070','#b49978'],(q,at)=>{at(420,1,(x,y,r,s)=>spR(q,['#8a6e52','#c4aa88','#967a5c'][Math.floor(s*3)],x,y,2+Math.floor(r*4),1));at(50,2,(x,y,r)=>{spR(q,'#7a6148',x,y+1,3,2);spR(q,'#c6b69c',x,y,3,2)});at(40,3,(x,y,r)=>r<.5?spR(q,'#dcc07a',x,y,6,1):spR(q,'#c8aa62',x,y,1,5))}],
 gravel:[['#867a68','#8f8371','#988c7a','#a19584'],(q,at)=>{at(2400,1,(x,y,r,s)=>spR(q,['#b0a490','#c2b7a2','#74695a','#a59a86','#665c4e','#d0c6b2'][Math.floor(s*6)],x,y,r<.6?2:3,r<.8?1:2));at(60,2,(x,y)=>{spR(q,'#5c5244',x,y+2,5,2);spR(q,'#b9ae9a',x,y,4,3);spR(q,'#d6ccb8',x,y,3,1)})}],
 rough:[['#7c7452','#867c5a','#908562','#988c6a'],(q,at)=>{at(1200,1,(x,y,r,s)=>spR(q,['#a89c80','#625a42','#bcb094','#6f8644'][Math.floor(s*4)],x,y,2,s>.75?3:1));at(200,2,(x,y,r)=>spR(q,r<.5?'#5f8f3e':'#7ea24c',x,y-3,1,5))}],
 soil:[['#36271a','#3d2c1e','#443223','#4c3929'],(q,at)=>{at(700,1,(x,y,r,s)=>spR(q,['#2a1d13','#5b4631','#32241a'][Math.floor(s*3)],x,y,3+r*4,2));at(130,2,(x,y,r,s)=>{const c=['#8a7040','#a48850','#6e5a34'][Math.floor(s*3)];for(let i=0;i<7;i++)spR(q,c,x+i,y+(r<.5?i*.4:-i*.4),1.4,1.4)})}],
 soilm:[['#6a4d33','#74563a','#7e6042','#88694a'],(q,at)=>{at(620,1,(x,y,r,s)=>spR(q,['#533b26','#9b7b58','#5f4530'][Math.floor(s*3)],x,y,3+r*3,2));at(90,2,(x,y,r)=>{spR(q,'#4c3522',x,y+2,6,2);spR(q,'#8f7150',x,y,5,3);spR(q,'#a68862',x+1,y,3,1)});at(70,3,(x,y,r,s)=>{const c=['#c0a25a','#d6ba72'][Math.floor(s*2)];for(let i=0;i<8;i++)spR(q,c,x+i,y+(r<.5?i*.35:-i*.35),1.4,1.4)});at(34,4,(x,y,r)=>{for(const[a,h]of[[0,4],[2,7],[4,5],[6,3]])spR(q,r<.5?'#4f8a3a':'#6a9c46',x+a,y-h,1,h)})}],
 tilled:[['#4e3828','#573f2d','#604734','#694f3b'],(q,at)=>{at(600,1,(x,y,r,s)=>spR(q,['#3d2b1d','#7c6049','#463223'][Math.floor(s*3)],x,y,3+r*4,2));at(60,2,(x,y,r)=>{spR(q,'#38281b',x,y+2,6,2);spR(q,'#74593f',x,y,5,3)});at(26,3,(x,y)=>{spR(q,'#5a8f3e',x,y,2,2);spR(q,'#6ca64a',x+2,y-1,2,2)})}],
 mud:[['#46341f','#503c29','#5a4632','#64503b'],(q,at)=>{at(420,1,(x,y,r,s)=>spR(q,['#3a2b1c','#76614a','#8d9aa2'][Math.floor(s*2.3)],x,y,3+Math.floor(r*5),1));at(60,2,(x,y)=>{spR(q,'#33261a',x,y,5,3);spR(q,'#33261a',x+6,y+1,4,3)});at(20,3,(x,y,r)=>{spR(q,'rgba(150,164,176,.35)',x,y,8+r*8,3)})}],
 flat:[['#756031','#7e6838','#87713f'],(q,at)=>{at(500,1,(x,y,r,s)=>spR(q,['#5e4c26','#a08a4e','#6a562c'][Math.floor(s*3)],x,y,3+r*4,1))}],
 stub:[null,null,448]};
const JNFMN=Object.keys(JNFMAT),JNFML=Object.fromEntries(JNFMN.map((k,i)=>[k,i*3]));
// three pictures a kind (in shade, as it is, in the light), as pixels: {n: size, D}
function jnfTiles(){const L=[];JNFMN.forEach((k,m)=>{const[C,fn,N=256]=JNFMAT[k];let T;if(!C)T=jnfStubTile();else{const G=(c,s)=>{const n=N/c,g=(i,j)=>pvHash((i+n)%n,(j+n)%n,s+m*11+400);return(x,y)=>{const u=x/c,v=y/c,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,p=a*a*(3-2*a),t=b*b*(3-2*b);return(g(i,j)*(1-p)+g(i+1,j)*p)*(1-t)+(g(i,j+1)*(1-p)+g(i+1,j+1)*p)*t}},A=G(64,1),B=G(16,2);
   T=pvvMk(N,N,q=>{for(let y=0;y<N;y+=4)for(let x=0;x<N;x+=4){const v=A(x,y)*.46+B(x,y)*.38+pvHash(x,y,m+405)*.16;spR(q,C[Math.max(0,Math.min(C.length-1,Math.floor((v-.2)/.6*C.length)))],x,y,4,4)}
    fn(q,(n,s,f)=>{for(let i=0;i<n;i++){const x=Math.floor(pvHash(i,s,m+421)*N),y=Math.floor(pvHash(i,s,m+422)*N),r=pvHash(i,s,m+423),r2=pvHash(i,s,m+424);f(x,y,r,r2);if(x>N-20)f(x-N,y,r,r2);if(y>N-20)f(x,y-N,r,r2);if(y<10)f(x,y+N,r,r2)}})})}
  for(const s of[-.12,0,.08]){const c=pvvMk(N,N,q=>{q.drawImage(T,0,0);if(s){q.fillStyle=s<0?'rgba(20,16,34,'+(-s)+')':'rgba(255,240,190,'+s+')';q.fillRect(0,0,N,N)}});L.push({n:N,D:new Uint32Array(c.getContext('2d').getImageData(0,0,N,N).data.buffer.slice(0))});c.width=c.height=0}if(C)T.width=T.height=0});return L}

// ================= laid over the whole map =================
let JNFGR=null;   // the ground that was laid last: {M: its kinds a cell of 4 px, w, h, d: whose, CF: how much corn (0 to 1), soft}
const jnfOwnG=()=>!!JNFGR&&typeof PVMD!='undefined'&&JNFGR.d===PVMD&&!!PVMD;
const jnfMatAt=(x,y)=>{const G=JNFGR;if(!G)return'';const i=cl(x/4|0,0,G.w-1),j=cl(y/4|0,0,G.h-1);return JNFMN[G.M[j*G.w+i]/3|0]};
// what a lane or a clearing left there that was corn once (JNFLG; 0: never was), its edge frayed
const jnfWas=(x,y)=>{const F=JNFGR&&JNFGR.F;if(!F)return 0;const u=x+jncWob(x,y,461)*7,v=y+jncWob(x+700,y+400,461)*7,i=u/JNFC.c|0,j=v/JNFC.c|0;return i>=0&&j>=0&&i<F.gw&&j<F.gh&&F.U[j*F.gw+i]?F.T[j*F.gw+i]:0};
const jnfCF=(x,y)=>{const G=JNFGR;if(!G)return 0;const i=cl(x/4|0,0,G.w-1),j=cl(y/4|0,0,G.h-1);return G.CF[j*G.w+i]};
// the cells (JNFC.c px) of the field where t(v, ground) holds, as a soft field of 4 px cells
function jnfSoft(F,t,r,k=2){const w=WW/4|0,h=WH/4|0,q=JNFC.c/4;let A=new Float32Array(w*h);for(let j=0;j<h;j++){const o=(j/q|0)*F.gw;for(let i=0;i<w;i++)if(t(F.C[o+(i/q|0)],F.T[o+(i/q|0)]))A[j*w+i]=1}for(let i=0;i<k;i++)A=cgpBlur(A,w,h,r);return A}
function jnfGround(g,d){const F=jnfField(d);if(!F)return 0;const w=WW/4|0,h=WH/4|0,Pp=k=>(d.paths||[]).filter(p=>p.p==k),GP=s=>Pp('jnfground').filter(p=>po(p,'s','earth')==s).map(cmPathSm),O=d.obj||[],RU=Pp('jnfruts').map(p=>({P:cmPathSm(p),k:po(p,'k','ruts'),w:p.w||(po(p,'k','ruts')=='foot'?26:88),f:+po(p,'f',120)}));
 const blobs=(ci,P,r,f,al)=>jnfAlong(P,7,f,(x,y,a,u)=>{if(u>.02)ci(x+(pvHash(x,y,431)-.5)*5,y+(pvHash(x,y,432)-.5)*5,r*(.55+.45*Math.min(1,u*1.4)),al*Math.min(1,u*1.2))});
 const CF=jnfSoft(F,v=>v&&v<4,2),TH=jnfSoft(F,v=>v==2,3),SF=jnfSoft(F,(v,t)=>!v&&t==1,2),FF=jnfSoft(F,(v,t)=>!v&&t==3,2),
  YD=cgpField((q,ln,po_)=>{for(const P of GP('earth'))po_(P)},5),TL=cgpField((q,ln,po_)=>{for(const P of GP('soil'))po_(P)},2),MD=cgpField((q,ln,po_)=>{for(const P of GP('mud'))po_(P)},4),LU=cgpField((q,ln,po_)=>{for(const P of GP('lush'))po_(P);for(const p of Pp('pond'))ln(cmPathSm(p).concat([cmPathSm(p)[0]]),90)},9),DY=cgpField((q,ln,po_)=>{for(const P of GP('dry'))po_(P)},9),
  DR=cgpField((q,ln,po_,ci)=>{for(const r of RU)if(r.k=='drive'){jnfAlong(r.P,8,r.f,(x,y,a,u)=>{if(u>.02)ci(x,y,(r.w/2+12)*(.2+.8*Math.min(1,u*1.2)),Math.min(1,u*2))})}},3),
  // where wheels and feet go: the ruts, the paths, the doorsteps, the benches
  TR=cgpField((q,ln,po_,ci)=>{for(const r of RU){if(r.k=='foot')blobs(ci,r.P,r.w*.62,r.f,.8);else for(const s of[-1,1])blobs(ci,cmOffset(r.P,s*r.w/2),r.k=='drive'?10:14,r.f,r.k=='drive'?1:.86)}
    for(const[k,R,a,dy]of[['craftbench',58,.8,20],['owpump',34,.8,10],['jnfmail',26,.7,4],['jnfsign',30,.6,8],['jnfstand',74,.8,34],['jnfbooth',56,.8,26],['jnfcoop',62,.8,52],['jnftrough',50,.9,18],['jnfprivy',34,.8,22],['jnfblock',44,.9,4],['jnfstack',70,.5,20],['owhay',50,.5,16],['jnfround',40,.5,14],['jnfladder',30,.6,6]])for(const o of O)if(o.k==k)ci(o.x,o.y+dy,R,a);
    for(const s of d.walls||[])if(/door|garage/.test(s.s)){const hz=s.w>s.h;for(const e of[-26,26])ci(s.x+s.w/2+(hz?0:e),s.y+s.h/2+(hz?e:0),Math.max(28,(hz?s.w:s.h)*.55),.85)}},2),
  a=cgpNoise(46,431),b=cgpNoise(13,432),c=cgpNoise(260,433),e=cgpNoise(70,434),f=cgpNoise(130,435),M=new Uint8Array(w*h),L=JNFML;
 for(let j=0,i=0;j<h;j++)for(let k=0;k<w;k++,i++){const x=k*4+2,y=j*4+2,z=(a(x,y)-.5)*.6+(b(x,y)-.5)*.46,big=c(x,y),cf=CF[i],cn=cf+z*.42;let m,s=big*.5+e(x,y)*.36+pvHash(k,j,437)*.14;
  const tr=TR[i]+z*.62,yd=YD[i]+z*.5,dr=DR[i]+z*.36;
  if(cn>.66){m=TH[i]>.5?L.tilled:L.soil;// dark between the rows, lighter where they stand
    const q=((y-20)%32+32)%32;s=q>8&&q<24?0:cf<.93?1:.6}
  else if(cn>.36)m=L.soilm;
  else if(FF[i]+z*.6>.5)m=L.flat;
  else if(SF[i]+z*.8>.5)m=L.stub;
  else if(MD[i]+z*.5>.5)m=L.mud;else if(TL[i]+z*.34>.5)m=L.tilled;
  else if(dr>.56)m=tr>.62?L.pale:L.gravel;else if(dr>.36&&yd<=.5)m=L.rough;
  else if(yd>.52)m=tr>.56||f(x,y)+z*.3>.7?L.pale:L.earth;
  else if(tr>.6)m=L.earth;else if(tr>.42||yd>.34||MD[i]+z*.5>.3)m=L.edge;
  else if(cf+z*.2>.10)m=big+z>.42?L.edge:L.dry;
  else{const dryN=(f(x,y)-.5)*.9+(big-.5)*.5+z*.5+DY[i]*.8;m=LU[i]+z*.5>.4?L.lush:dryN>.42?L.dry:dryN<-.36?L.lush:L.lawn}
  M[i]=m+(s<.36?0:s<.66?1:2)}
 JNFGR={M,w,h,d,CF,F};
 // pixel by pixel, the cells' edges frayed a little more
 const T=jnfTiles(),JX=new Int8Array(256),JY=new Int8Array(256);for(let i=0;i<256;i++){JX[i]=Math.floor(pvHash(i,1,441)*7)-3;JY[i]=Math.floor(pvHash(i,2,441)*7)-3}
 const N3=T.map(t=>t.n),D3=T.map(t=>t.D);for(let y0=0;y0<WH;y0+=256){const hh=Math.min(256,WH-y0),I=g.createImageData(WW,hh),D=new Uint32Array(I.data.buffer);for(let y=0;y<hh;y++){const Y=y+y0,o=y*WW,jr=(Y>>1&15)<<4,r1=(Y&255)<<8,r2=(Y%448)*448;for(let x=0;x<WW;x++){const j=jr|x>>1&15;let u=x+JX[j]>>2,v=Y+JY[j]>>2;if(u<0)u=0;else if(u>=w)u=w-1;if(v<0)v=0;else if(v>=h)v=h-1;const q=M[v*w+u];D[o+x]=N3[q]===256?D3[q][r1|x&255]:D3[q][r2+x%448]}}g.putImageData(I,0,y0)}
 jnfLitter(g,d,F);return 1}
// what lies and grows on it (all of it low): tufts, flowers in patches, stones, husks and leaves by the corn, chaff on the yard
function jnfLitter(g,d,F){const n=Math.round(WW*WH/1700),R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)},fl=cgpNoise(150,451),fk=cgpNoise(420,452);
 for(let i=0;i<n;i++){const x=Math.floor(pvHash(i,1,451)*WW),y=Math.floor(pvHash(i,2,451)*WH),r=pvHash(i,3,451),s=pvHash(i,4,451),m=jnfMatAt(x,y),cf=jnfCF(x,y);
  if(m=='lawn'||m=='lush'){if(fl(x,y)>.6&&r<.62){// flowers stand together, one kind a patch
     const c=fk(x,y)<.42?['#f6f1e2','#e8c23a']:fk(x,y)<.6?['#f0cb3c','#c98f22']:['#c79be0','#8a5aa8'];for(let k=0;k<4;k++){const u=x+Math.floor(pvHash(i,k,453)*20)-10,v=y+Math.floor(pvHash(i,k,454)*13)-6;R('#317a33',u,v,1,4);R(c[0],u-1,v-2,3,3);R(c[1],u,v-1,1,1)}}
   else if(r<.5){const C=s<.5?['#3b8c39','#6cc65c','#2f7830']:['#489a3e','#83cf6c','#357f33'];for(let k=0;k<6;k++){const l=4+Math.floor(pvHash(i,k,455)*7);R(C[k%3],x-5+k*2,y-l,1,l)}R('rgba(12,30,12,.25)',x-6,y,13,1)}
   else if(r<.54){R('rgba(20,26,16,.35)',x-1,y+4,10,2);R('#8d897e',x,y,8,5);R('#b4b0a4',x,y,7,2)}}
  else if(m=='dry'||m=='edge'){if(r<.7){const C=s<.5?['#c9bb68','#8f9a48','#ded283']:['#6b9440','#a7b154','#4f7c34'];for(let k=0;k<7;k++){const l=5+Math.floor(pvHash(i,k,456)*9);R(C[k%3],x-6+k*2,y-l+(k%2),1,l)}R('rgba(30,24,10,.28)',x-7,y+1,15,1)}else if(r<.78&&cf>.03){R('#5a3d1c',x,y,2,6);R('#d0b468',x+2,y+1,7,2);R('#a8873f',x+1,y+4,6,2)}}
  else if(m=='soilm'){if(r<.5){const C=s<.6?['#4c8a38','#74ab4c','#356e2c']:['#8f8a42','#b8ad5c','#6f6b34'];for(let k=0;k<6;k++){const l=4+Math.floor(pvHash(i,k,457)*8);R(C[k%3],x-5+k*2,y-l,1,l)}R('rgba(24,14,6,.3)',x-6,y,13,1)}else if(r<.66){for(let k=0;k<3;k++){const u=x+k*5;R('#c2a45c',u,y+(k%2)*2,6,1);R('#e0c67e',u+1,y-1+(k%2)*2,3,1)}}}
  else if((m=='earth'||m=='pale')&&r<.3){if(r<.1){R('rgba(50,34,20,.4)',x-1,y+4,9,2);R(s<.5?'#a8977c':'#8d7f68',x,y,7,5);R('#c9baa0',x,y,6,2)}else for(let k=0;k<5;k++){const u=x+Math.floor(pvHash(i,k,458)*18),v=y+Math.floor(pvHash(i,k,459)*10);pvHash(i,k,460)<.5?R('#dcc078',u,v,6,1):R('#c3a558',u,v,1,5)}}
  else if((m=='gravel'||m=='rough')&&r<.16){R('rgba(50,42,30,.4)',x-1,y+3,7,2);R('#b2a792',x,y,5,4);R('#d2c8b4',x,y,4,1)}}}
{const f0=cmGround;cmGround=function(g,d,...a){if(typeof CMGP!='undefined'&&CMGP&&d&&d.id===JNFID&&d.pv&&hwCan()&&g.createImageData){try{JNFGR=null;if(jnfGround(g,d))return}catch(e){jnfSay('ground',e)}}JNFGR=null;return f0(g,d,...a)}}

// ================= the pond, the sun through the barn's boards =================
// the farm's own pond: a trodden, muddy rim, green shallows, dark water with the evening sky lying on it, duckweed in the bays, lily pads
function jnfPond(g,P){const B=P.concat([P[0]]),bb=cmPolyBB(P),wob=(x,y)=>jncWob(x,y,471)*9,W_=['#5f7352','#4d6a58','#3f5f5c','#35545a','#2d4954'],cl4=(v)=>Math.floor(v/4)*4;for(let y=cl4(bb.y0-34);y<bb.y1+34;y+=4)for(let x=cl4(bb.x0-34);x<bb.x1+34;x+=4){const X_=x+2,Y_=y+2,d0=cmPolyDist(B,X_,Y_),d=(cmPolyIn(P,X_,Y_)?d0:-d0)+wob(X_,Y_);if(d<-22)continue;const n=pvHash(x/4,y/4,472);
  if(d<0){if(d<-12&&n<(-d-12)/12)continue;g.fillStyle=d<-9?(n<.5?'#7a6345':'#6d583d'):d<-3?(n<.5?'#5e4a33':'#67523a'):'#4a3b2a';g.fillRect(x,y,4,4);continue}
  const e=d+(dsrN(X_,Y_,40,473)-.5)*16;g.fillStyle=W_[e<6?0:e<15?1:e<30?2:e<52?3:4];g.fillRect(x,y,4,4);
  // the sky in the west lies on it as a warm band, broken into strokes
  const s=dsrN(X_*.35,Y_,14,474)+(dsrN(X_,Y_,90,475)-.5)*.7-(x-bb.x0)/(bb.x1-bb.x0)*.22;if(e>10&&s>.66){g.fillStyle=s>.82?'rgba(240,176,122,.42)':'rgba(222,150,104,.26)';g.fillRect(x,y+(n*3|0),4,2)}else if(e>8&&s<.24&&n<.5){g.fillStyle='rgba(16,30,40,.3)';g.fillRect(x,y,4,2)}
  if(e<26&&dsrN(X_,Y_,34,476)>.62&&n<.75){g.fillStyle=n<.3?'#7d9a45':n<.55?'#6a8a3e':'#92ab54';g.fillRect(x,y,n<.4?3:4,3)}}
 for(let i=0;i<34;i++){const x=bb.x0+pvHash(i,1,477)*(bb.x1-bb.x0),y=bb.y0+pvHash(i,2,477)*(bb.y1-bb.y0);if(!cmPolyIn(P,x,y))continue;const d=cmPolyDist(B,x,y);if(d<16||d>74)continue;const r=5+pvHash(i,3,477)*4,a=pvHash(i,4,477)*6.28;g.fillStyle='rgba(12,24,28,.4)';g.beginPath();g.ellipse(x+1,y+2,r+1,r*.62+1,0,0,7);g.fill();g.fillStyle=i%2?'#5f8f3c':'#6fa046';g.beginPath();g.moveTo(x,y);g.ellipse(x,y,r,r*.62,0,a,a+5.7);g.closePath();g.fill();g.fillStyle='rgba(226,240,170,.35)';g.fillRect(Math.round(x-r*.5),Math.round(y-r*.3),Math.round(r*.7),1);if(i%6==0){g.fillStyle='#f0c8d8';g.fillRect(x-2,y-3,5,3);g.fillStyle='#fff';g.fillRect(x-1,y-4,3,2);g.fillStyle='#e8c23a';g.fillRect(x,y-3,1,1)}}}
{const T=CMPAI.pond,f0=T.f;T.f=function(g,P,o){if(jnfOwnG())try{return jnfPond(g,P)}catch(e){jnfSay('pond',e)}return f0.apply(this,arguments)}}
// thin bars of sun on the barn's floor: it stands low in the west and comes in between the boards
function jnfSun(g,x0,y0,x1,y1){for(let i=0,y=y0+16;y<y1-8;i++){const k=pvHash(i,1,481),L=110+pvHash(i,2,481)*190,w=2+k*4,al=.15+pvHash(i,3,481)*.17;for(let s=0;s<8;s++){const a=x0+L*s/8,b=x0+L*(s+1)/8,f=y-(a-x0)*.126,e=y-(b-x0)*.126,q=s/8*2.4;g.fillStyle='rgba(255,212,138,'+(al*Math.pow(1-s/8,1.3)).toFixed(3)+')';g.beginPath();g.moveTo(a,f-w/2-q);g.lineTo(Math.min(x1,b),e-w/2-q);g.lineTo(Math.min(x1,b),e+w/2+q);g.lineTo(a,f+w/2+q);g.closePath();g.fill()}y+=13+pvHash(i,4,481)*26}}

// ================= lamps =================
// An evening's lamps are warm and small: they lift the shade round them, they don't turn the grass back into noon. (dx, dy: where it falls, r: how far, i: how strong)
{const T=TPLTM[JNFID]||(TPLTM[JNFID]={}),w='#ff9430';Object.assign(T,{lantern:[{dx:0,dy:2,r:118,i:.2,c:w,f:'flk'}],jnflight:[{dx:0,dy:34,r:210,i:.18,c:w}],jnfstring:[{dx:0,dy:4,r:180,i:.17,c:w}],jnfhang:[{dx:0,dy:4,r:170,i:.4,c:w,f:'flk'}],jack:[{dx:0,dy:4,r:70,i:.24,c:'#ff7a1e',f:'flk'}]})}
// ----- lamplight over green -----
// Where a lamp takes the evening away from grass and corn, their own green comes out as in daylight, and looks neon beside the copper round it. So the lamps are weak in the light map, and a warm shine is laid over
// the ground instead, after the light (under a roof only while that is open, weaker in the house, and not where the porch hangs over it): JNFSH its strength. jnfGlowTx: that shine, white-yellow in the middle, soft at the rim
const JNFSH=1;let JNFGTX=null;
function jnfGlowTx(){if(JNFGTX)return JNFGTX;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),G=g.createRadialGradient(64,64,0,64,64,64);if(G){for(const[u,a]of[[0,1],[.12,.86],[.28,.56],[.46,.31],[.64,.14],[.82,.045],[1,0]])G.addColorStop(u,'rgba('+[255,Math.round(196-u*60),Math.round(112-u*70)].join(',')+','+a+')');g.fillStyle=G;g.fillRect(0,0,128,128)}return JNFGTX=c}
function jnfShine(){const T=HS.LT,V=HS.PV;if(!T||!T.L||!V||V.z||!X.drawImage)return;const tx=jnfGlowTx(),t=jnfT(),al=X.globalAlpha,sm=X.imageSmoothingEnabled,op=X.globalCompositeOperation,h=typeof pvViewH=='function'?pvViewH():H;X.globalCompositeOperation='lighter';X.imageSmoothingEnabled=true;
 for(const s of T.L){if(s.rect||s.cw||s.fd!=null||!(s.r>0)||s.x+s.r<cam.x||s.x-s.r>cam.x+W||s.y+s.r<cam.y||s.y-s.r>cam.y+h)continue;let k=s.i*1.15*JNFSH*cmLtNow(s,t,0)*(1-.8*(P&&P.jcv||0));/* (hardly to be seen from inside the corn) */for(const r of V.R)if(!r.op&&r.F.in(s.x,s.y,4))k*=s.y>r.F.y1-46?0:(1-(r.a==null?1:r.a))*(r.jg?1:.55);if(k<.02)continue;const R=s.r*.92;X.globalAlpha=Math.min(1,k);X.drawImage(tx,s.x-R,s.y-R,R*2,R*2)}
 X.globalCompositeOperation=op;X.globalAlpha=al;X.imageSmoothingEnabled=sm}
{const l0=cmLight;cmLight=function(){l0.apply(this,arguments);if(jnfIs()&&HS.LT)try{jnfShine()}catch(e){jnfSay('shine',e)}}}
