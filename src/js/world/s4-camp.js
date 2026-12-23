//# world/s4-camp.js — Campground in the 2.5D view: its ground (woodland floor, trodden trails, sand, gravel), log and board walls, roofs, doors and porches, the woods with their trees and their edge, the light of the evening on all of it (Dec 23, 2026)
//# Its functions and constants start with cgp / CGP (one global scope: two modules with the same name, and the later one silently wins). The lake, the docks, the creek and the boats: s4-camp-2.js; the pieces: s4-camp-3.js.
//# In this order: helpers · the ground (cgpGround, painted once into the map in place of the tiles, the trails and the patches) · trees and the edge of the woods · walls (a picture for each face, cgpFace) · doors ·
//# porches and rails · roofs (cgpRoof…, each painted into a picture that is kept) · smoke and owls · the light on walls, roofs and halos · putting it together (cgpMake).
const CGPID='builtin-camp',cgpOn=d=>{d=d||(typeof PVMD!='undefined'?PVMD:null);return !!(d&&d.id===CGPID)};
const cgpErr=[];   // what went wrong while building (the suite wants none)
// a number from 0 to 1 that goes by the spot a thing stands on, and a prop's own var
const cgpH=(v,k)=>pvHash(Math.round(v.x),Math.round(v.y),k+3101),cgpV=v=>v.o&&v.o.vr!=null?+v.o.vr:cgpH(v,1);
const cgpTx=(k,w,h,f)=>whTx('cgp|'+k,w,h,f),cgpR=(a,b,c=0)=>pvHash(Math.round(a),Math.round(b),c+3107);
const cgpMk=()=>typeof PVMD!='undefined'&&!!PVMD&&PVMD.id===CGPID&&!!PVMD.pv&&!!PVPQ,cgpIs=()=>typeof HS!='undefined'&&!!HS&&HS.CM===CGPID&&!!HS.PV;
const cgpEye=()=>({x:cam.x+W/2,y:cam.y+pvViewH()/2+(HS.PV&&HS.PV.z?0:PVK)}),cgpT=()=>(typeof performance!='undefined'&&performance.now?performance.now():0)/1000;
// a picture of planks or anything else, drawn once and then reused: a filled outline on a canvas
const cgpMix=(a,b,k)=>{const A=cmLtRGB(a),B=cmLtRGB(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')};   // one colour between two
const cgpPoly=(q,P,c)=>{q.fillStyle=c;q.beginPath();P.forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));q.closePath();q.fill()};

// ================= the ground =================
// The tiles of the map file (meadow, needles) are only what the editor and a copy show. Here the whole ground is worked out in one go in cells of CGPGD.q px: what lies there (needles under the
// trees, meadow, trodden earth, gravel, sand …) by soft fields round the things of the map, frayed by noise, and laid pixel by pixel from one picture a kind. Trails, patches, the lot, the
// woods' floor and the beach are part of it, so that they melt into each other.
const CGPGD={q:4,n:256,fray:[.52,.38]};
function cgpNoise(c,k){const n=Math.ceil(WW/c)+3,m=Math.ceil(WH/c)+3,G=new Float32Array(n*m);for(let j=0;j<m;j++)for(let i=0;i<n;i++)G[j*n+i]=pvHash(i,j,k);
 return(x,y)=>{const u=x/c,v=y/c,i0=u|0,j0=v|0,a=u-i0,b=v-j0,s=a*a*(3-2*a),t=b*b*(3-2*b),i=i0%n,j=j0%m,i1=i+1<n?i+1:0,p=j*n,q=(j+1<m?j+1:0)*n;return(G[p+i]*(1-s)+G[p+i1]*s)*(1-t)+(G[q+i]*(1-s)+G[q+i1]*s)*t}}
function cgpBlur(A,w,h,r){const B=new Float32Array(w*h),C=new Float32Array(w*h),n=r*2+1;for(let y=0;y<h;y++){const o=y*w;let s=0;for(let x=-r;x<=r;x++)s+=A[o+Math.max(0,x)];for(let x=0;x<w;x++){B[o+x]=s/n;s+=A[o+Math.min(w-1,x+r+1)]-A[o+Math.max(0,x-r)]}}
 for(let x=0;x<w;x++){let s=0;for(let y=-r;y<=r;y++)s+=B[Math.max(0,y)*w+x];for(let y=0;y<h;y++){C[y*w+x]=s/n;s+=B[Math.min(h-1,y+r+1)*w+x]-B[Math.max(0,y-r)*w+x]}}return C}
// what fn paints white on black, as numbers 0..1 a cell, its edges made soft over r cells
function cgpField(fn,r,k=2){const w=WW/CGPGD.q|0,h=WH/CGPGD.q|0,c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');q.fillStyle='#000';q.fillRect(0,0,w,h);q.setTransform(1/CGPGD.q,0,0,1/CGPGD.q,0,0);q.fillStyle=q.strokeStyle='#fff';q.lineCap=q.lineJoin='round';
 fn(q,(P,wd)=>{q.lineWidth=wd;q.beginPath();P.forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));q.stroke()},P=>{q.beginPath();P.forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));q.closePath();q.fill()},(x,y,R,a=1)=>{q.fillStyle='rgba(255,255,255,'+a+')';q.beginPath();q.arc(x,y,R,0,7);q.fill();q.fillStyle='#fff'});
 const D=q.getImageData(0,0,w,h).data;let A=new Float32Array(w*h);for(let i=0;i<A.length;i++)A[i]=D[i*4]/255;c.width=c.height=0;for(let i=0;i<k&&r>0;i++)A=cgpBlur(A,w,h,r);return A}
// the kinds of ground: the tones it drifts between, and what lies on it. n of a thing: at(n, k, (x, y, r, r2) => …) puts it n times on the tile, round its edges too
const CGPMAT={
 meadow:[['#465e30','#4d6634','#546f39','#5b773e','#638045'],(q,at)=>{at(1500,1,(x,y,r,s)=>spR(q,['#3b5228','#73905a','#688749','#46622f'][Math.floor(s*4)],x,y,1,2+Math.floor(r*4)));at(60,2,(x,y,r)=>{for(const[a,b]of[[0,0],[3,1],[1,3]])spR(q,r<.5?'#40633a':'#4a7040',x+a,y+b,3,2)});at(9,3,(x,y,r)=>{const c=['#ece6cc','#e6cf68','#b392cc'][Math.floor(r*3)];for(const[a,b]of[[0,0],[4,2],[1,5]]){spR(q,c,x+a,y+b,2,2);spR(q,'#3b5228',x+a,y+b+2,1,2)}})}],
 needles:[['#40352a','#493c2d','#524432','#5b4c38','#64543e'],(q,at)=>{at(1300,1,(x,y,r,s)=>{const c=['#7a6344','#33281d','#8a7250','#6b5539'][Math.floor(s*4)],l=3+Math.floor(r*4);if(r<.4)spR(q,c,x,y,l,1);else for(let i=0;i<l;i++)spR(q,c,x+i,y+(r<.7?i:-i)*.6|0,1,1)});at(170,2,(x,y,r)=>spR(q,r<.5?'#4a5a34':'#56673c',x,y,3+r*4,2));at(26,3,(x,y,r)=>{spR(q,'#2e2318',x,y+1,5,3);spR(q,'#755233',x,y,4,3);spR(q,'#8f6a44',x+1,y,2,1)});at(14,4,(x,y,r)=>{spR(q,'#2b2118',x,y+1,13,1);spR(q,'#6b5236',x,y,12,1);spR(q,'#6b5236',x+4,y-2,1,2)})}],
 edge:[['#46402a','#50472e','#5a5034','#64593b'],(q,at)=>{at(700,1,(x,y,r,s)=>spR(q,['#5d7038','#3a3322','#76643f','#4d5e30'][Math.floor(s*4)],x,y,s<.5?1:3,s<.5?3:1));at(60,2,(x,y,r)=>{spR(q,'#3a3222',x,y+1,3,2);spR(q,'#8b7d64',x,y,3,2)})}],
 earth:[['#6b5538','#745d3d','#7d6543','#866d49'],(q,at)=>{at(420,1,(x,y,r,s)=>spR(q,['#5a462c','#957a54','#6a5334'][Math.floor(s*3)],x,y,2+Math.floor(r*3),1));at(70,2,(x,y,r)=>{spR(q,'#4d3c26',x,y+1,3,2);spR(q,r<.5?'#a29272':'#8d8066',x,y,3,2)});at(22,3,(x,y,r)=>{spR(q,'#574226',x,y,14,1);spR(q,'#9a7d52',x,y-1,13,1)})}],
 pale:[['#836b48','#8c734e','#957b55','#9e845d'],(q,at)=>{at(360,1,(x,y,r,s)=>spR(q,['#75603f','#ae946b','#806845'][Math.floor(s*3)],x,y,2+Math.floor(r*3),1));at(50,2,(x,y,r)=>{spR(q,'#66523a',x,y+1,3,2);spR(q,'#b8a888',x,y,3,2)})}],
 gravel:[['#6b665b','#746f63','#7d776b','#868073'],(q,at)=>{at(2600,1,(x,y,r,s)=>{const c=['#97917f','#aca592','#5a554b','#8b8475','#4f4a42','#bdb6a4'][Math.floor(s*6)];spR(q,c,x,y,r<.6?2:3,r<.8?1:2)});at(60,2,(x,y)=>{spR(q,'#4b463e',x,y+2,5,2);spR(q,'#a49d8c',x,y,4,3);spR(q,'#c2bba9',x,y,3,1)})}],
 rough:[['#5e5b49','#66634f','#6f6b56','#77735e'],(q,at)=>{at(1300,1,(x,y,r,s)=>spR(q,['#8f8976','#4f4c3e','#a49d88','#5d6b3a'][Math.floor(s*4)],x,y,2,s>.75?3:1));at(240,2,(x,y,r)=>spR(q,r<.5?'#58703a':'#6b8248',x,y-2,1,4))}],
 sand:[['#bfa57a','#c7ae83','#cfb78c','#d7c096'],(q,at)=>{at(700,1,(x,y,r,s)=>spR(q,['#b0966a','#e4d2ae','#bda276'][Math.floor(s*3)],x,y,2+Math.floor(r*5),1));at(34,2,(x,y,r)=>{spR(q,'#a48a60',x,y+1,3,1);spR(q,r<.6?'#efe4cc':'#c79a86',x,y,3,1)});at(12,3,(x,y,r)=>{spR(q,'#8d7650',x,y,9,1);spR(q,'#a68e66',x+2,y-1,5,1)})}],
 wet:[['#7a6849','#836f4f','#8c7755','#957f5c'],(q,at)=>{at(380,1,(x,y,r,s)=>spR(q,['#6c5b3f','#a28c68','#8b98a0'][Math.floor(s*2.2)],x,y,3+Math.floor(r*6),1));at(18,2,(x,y)=>{spR(q,'#5d4e36',x,y+1,4,2);spR(q,'#a7a294',x,y,4,2)})}],
 mud:[['#3f3726','#494030','#534838','#5c5040'],(q,at)=>{at(420,1,(x,y,r,s)=>spR(q,['#342c1e','#6b5f4a','#50603a'][Math.floor(s*3)],x,y,3+Math.floor(r*4),1));at(46,2,(x,y,r)=>{spR(q,'#2c261a',x,y+2,6,2);spR(q,'#7d7c74',x,y,5,3);spR(q,'#9a9990',x+1,y,3,1)})}],
 moss:[['#3f5a30','#476535','#50703c','#587a43'],(q,at)=>{at(900,1,(x,y,r,s)=>spR(q,['#36502a','#6b8f4e','#7a9a58'][Math.floor(s*3)],x,y,2,2))}],
 deep:[['#1f2419','#252b1e','#2b3223','#323929'],(q,at)=>{at(460,1,(x,y,r,s)=>{const c=s<.5?'#2c4a2e':'#375837';spR(q,c,x,y,1,6);for(const[a,b,w]of[[-3,1,3],[1,2,3],[-3,3,3],[1,4,3]])spR(q,c,x+a,y+b,w,1)});at(420,2,(x,y,r,s)=>spR(q,['#5b482c','#6a5231','#3e4a2a','#181b13'][Math.floor(s*4)],x,y,3+r*3,2));at(40,3,(x,y,r)=>{spR(q,'#12140e',x,y+2,18,2);spR(q,'#4a3a26',x,y,17,2);spR(q,'#5f7a42',x+3,y-1,7,1)});at(12,4,(x,y,r)=>{spR(q,'#d8cdb0',x+1,y+2,1,3);spR(q,r<.5?'#a8522e':'#c2a46a',x-1,y,5,2)})}],
 water:[['#2f4a5e','#345167','#3a596f','#406177'],(q,at)=>{at(160,1,(x,y,r)=>spR(q,r<.6?'#5b7d92':'#27404f',x,y,5+r*9,1))}]};
const CGPMN=Object.keys(CGPMAT),CGPML=Object.fromEntries(CGPMN.map((k,i)=>[k,i*3]));
const CGPGT={},CGPGK=new Set(['sand','wet','earth','mud']);   // (the grounds that the banks of the lake and the creek are laid with as well: s4-camp-2.js)
function cgpTiles(){const N=CGPGD.n,L=[];CGPMN.forEach((k,m)=>{const[C,fn]=CGPMAT[k],G=(c,s)=>{const n=N/c,g=(i,j)=>pvHash((i+n)%n,(j+n)%n,s+m*11);return(x,y)=>{const u=x/c,v=y/c,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,p=a*a*(3-2*a),t=b*b*(3-2*b);return(g(i,j)*(1-p)+g(i+1,j)*p)*(1-t)+(g(i,j+1)*(1-p)+g(i+1,j+1)*p)*t}},A=G(64,1),B=G(16,2),
   T=pvvMk(N,N,q=>{for(let y=0;y<N;y+=4)for(let x=0;x<N;x+=4){const v=A(x,y)*.5+B(x,y)*.36+pvHash(x,y,m+5)*.14;spR(q,C[Math.max(0,Math.min(C.length-1,Math.floor((v-.2)/.6*C.length)))],x,y,4,4)}
    fn(q,(n,s,f)=>{for(let i=0;i<n;i++){const x=Math.floor(pvHash(i,s,m+21)*N),y=Math.floor(pvHash(i,s,m+22)*N),r=pvHash(i,s,m+23),r2=pvHash(i,s,m+24);f(x,y,r,r2);if(x>N-20)f(x-N,y,r,r2);if(y>N-20)f(x,y-N,r,r2)}})});
  for(const s of[-.13,0,.09]){const c=pvvMk(N,N,q=>{q.drawImage(T,0,0);if(s){q.fillStyle=s<0?'rgba(16,18,30,'+(-s)+')':'rgba(255,246,206,'+s+')';q.fillRect(0,0,N,N)}});L.push(new Uint32Array(c.getContext('2d').getImageData(0,0,N,N).data.buffer.slice(0)));c.width=c.height=0}if(CGPGK.has(k))CGPGT[k]=T;else T.width=T.height=0});return L}
let CGPG=null;   // the last ground: {M: its kinds a cell, w, h, d: whose} (what is laid on it afterwards asks it)
const cgpMat=(x,y)=>{if(!CGPG)return'meadow';const i=Math.max(0,Math.min(CGPG.w-1,x/CGPGD.q|0)),j=Math.max(0,Math.min(CGPG.h-1,y/CGPGD.q|0));return CGPMN[CGPG.M[j*CGPG.w+i]/3|0]};
function cgpGround(g,d){const Q=CGPGD.q,w=WW/Q|0,h=WH/Q|0,P=k=>(d.paths||[]).filter(p=>p.p==k),A=k=>(d.areas||[]).filter(a=>a.a==k),O=d.obj||[],K=k=>O.filter(o=>o.k==k);
 const woods=P('woods').map(cmPathSm),lake=P('pond').map(cmPathSm),
  // where people walk: the trails, the earth of the tent sites and the amphitheater, worn places round what is used
  TR=cgpField((q,ln,po,ci)=>{for(const p of P('trail'))ln(cmPathSm(p),p.w||34);for(const p of P('dirtpatch'))po(cmPathSm(p));for(const[k,r,a,dy]of[['campring',58,1,-22],['tether',44,.8,0],['craftbench',46,.8,14],['campbell',40,.8,8],['noticeb',34,.8,12],['cpicnic',44,.7,-14],['bearbox',26,.7,6],['lampost',13,.8,0],['lampostd',13,.8,0],['archtgt',20,.7,4],['outhouse',28,.8,10],['flagpole',17,.8,0],['vending',20,.7,8],['icebox',24,.7,8]])for(const o of K(k))ci(o.x,o.y+dy,r,a);
    for(const s of d.walls||[])if(/door/.test(s.s)){const hz=s.w>s.h;for(const e of[-26,26])ci(s.x+s.w/2+(hz?0:e),s.y+s.h/2+(hz?e:0),30,.85)}for(const a of A('porch'))q.fillRect(a.x-6,a.y-4,a.w+12,a.h+16);for(const a of A('steps'))ci(a.x+a.w/2,a.y+a.h+8,34,1)},2),
  WD=cgpField((q,ln,po)=>{for(const p of woods)po(p)},2),LK=cgpField((q,ln,po)=>{for(const p of lake)po(p)},2),LW=cgpBlur(cgpBlur(LK,w,h,4),w,h,4),BE=cgpField((q,ln,po)=>{for(const p of P('beach'))po(cmPathSm(p))},2),
  GV=cgpField((q,ln)=>{for(const a of A('paving'))q.fillRect(a.x,a.y,a.w,a.h);for(const p of P('road'))ln(cmPathSm(p),p.w||96)},2),ST=cgpField((q,ln)=>{for(const p of P('stream'))ln(cmPathSm(p),(p.w||56)+22)},2),
  ND=cgpField((q,ln,po,ci)=>{for(const o of O)if(/^(spruce|pine|pine_g|fpine)$/.test(o.k))ci(o.x,o.y-4,o.k=='pine_g'?64:o.k=='spruce'?46:o.k=='pine'?40:28);for(const p of woods)ln(p.concat([p[0]]),150)},7),
  a=cgpNoise(46,31),b=cgpNoise(13,32),c=cgpNoise(210,33),e=cgpNoise(70,34),f=cgpNoise(120,35),M=new Uint8Array(w*h),[f0,f1]=CGPGD.fray,L=CGPML;
 for(let j=0,i=0;j<h;j++)for(let k=0;k<w;k++,i++){const x=k*Q+2,y=j*Q+2,z=(a(x,y)-.5)*f0+(b(x,y)-.5)*f1,big=c(x,y);let m;
  if(LK[i]+z*.12>.5)m=L.water;else if(ST[i]+z*.3>.5)m=L.mud;else if(BE[i]+z*.34>.5)m=LW[i]>.24+z*.16?L.wet:L.sand;else if(LW[i]+z*.3>.3)m=L.mud;else if(WD[i]+z*.22>.5)m=L.deep;
  else{const gv=GV[i]+z*.3,t=TR[i]+z*.6;if(gv>.62)m=L.gravel;else if(gv>.36)m=L.rough;else if(t>.86)m=L.pale;else if(t>.58)m=L.earth;else if(t>.38)m=L.edge;else m=ND[i]*1.12+(big-.5)*.8+z*.95>.56?L.needles:f(x,y)+z*.3>.80?L.moss:L.meadow}
  const s=big*.55+e(x,y)*.33+pvHash(k,j,37)*.12;M[i]=m+(s<.36?0:s<.66?1:2)}
 CGPG={M,w,h,d};
 // pixel by pixel, the cells' edges frayed a little more
 const T=cgpTiles(),N=CGPGD.n,JX=new Int8Array(256),JY=new Int8Array(256);for(let i=0;i<256;i++){JX[i]=Math.floor(pvHash(i,1,41)*7)-3;JY[i]=Math.floor(pvHash(i,2,41)*7)-3}
 for(let y0=0;y0<WH;y0+=256){const hh=Math.min(256,WH-y0),I=g.createImageData(WW,hh),D=new Uint32Array(I.data.buffer);for(let y=0;y<hh;y++){const Y=y+y0,r=(Y&N-1)*N,o=y*WW,jr=(Y>>1&15)<<4;for(let x=0;x<WW;x++){const j=jr|x>>1&15;let u=x+JX[j]>>2,v=Y+JY[j]>>2;if(u<0)u=0;else if(u>=w)u=w-1;if(v<0)v=0;else if(v>=h)v=h-1;D[o+x]=T[M[v*w+u]][r|x&N-1]}}g.putImageData(I,0,y0)}
 cgpLitter(g,d);return 1}
// what lies and grows on it, by the kind of ground: tufts, ferns, flowers, stones, roots, cones, twigs (all of it low)
function cgpLitter(g,d){const n=Math.round(WW*WH/2300),R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 for(let i=0;i<n;i++){const x=Math.floor(pvHash(i,1,51)*WW),y=Math.floor(pvHash(i,2,51)*WH),r=pvHash(i,3,51),s=pvHash(i,4,51),m=cgpMat(x,y);
  if(m=='meadow'||m=='moss'){if(r<.52){const C=s<.5?['#6f8f4e','#86a262','#425b2c']:['#5e7f45','#7b9858','#3b5429'];for(let k=0;k<5;k++){const h=4+Math.floor(pvHash(i,k,52)*5);R(C[k%3],x-4+k*2,y-h,1,h)}R('rgba(20,28,14,.3)',x-5,y,11,1)}
    else if(r<.66){const c=['#f0ead2','#e8d06a','#b896d2','#e59a86'][Math.floor(s*4)];for(let k=0;k<4;k++){const u=x+Math.floor(pvHash(i,k,53)*16)-8,v=y+Math.floor(pvHash(i,k,54)*10)-5;R('#41592c',u,v,1,3);R(c,u-1,v-2,3,2);R('#fbf4dc',u,v-2,1,1)}}
    else if(r<.72){R('rgba(20,24,16,.35)',x-1,y+3,9,2);R('#77766c',x,y,7,4);R('#9b9a8f',x,y,6,2);R('#5e7a44',x+1,y,3,1)}else if(r<.76){for(let k=0;k<3;k++){R('#e3d9c0',x+k*4,y+(k%2),1,3);R(s<.5?'#b05a3a':'#c9a35e',x-1+k*4,y-1+(k%2),3,2)}}}
  else if(m=='needles'){if(r<.24){const C=s<.5?'#4b6c3c':'#3d5c36';for(let k=0;k<7;k++){const A_=-2.8+k*.42,l=5+(k*3)%4;for(let z=1;z<l;z++)R(z%2?C:pcSh(C,1.25),Math.round(x+Math.cos(A_)*z),Math.round(y+Math.sin(A_)*z*.8),1,1)}}
    else if(r<.36){R('#2a2118',x,y+1,16,1);R('#76603f',x,y,15,1);R('#76603f',x+5,y-3,1,3);R('#76603f',x+10,y+1,1,3)}else if(r<.44){R('rgba(16,14,10,.4)',x-1,y+3,8,2);R('#6d6b62',x,y,6,4);R('#8f8d82',x,y,5,1)}else if(r<.5)for(let k=0;k<3;k++){R('#2c2117',x+k*6,y+(k%2)*3+1,4,3);R('#8a6440',x+k*6,y+(k%2)*3,3,3)}}
  else if(m=='edge'&&r<.4){for(let k=0;k<4;k++){const h=3+Math.floor(pvHash(i,k,55)*4);R(k%2?'#6b8646':'#4d6533',x-3+k*2,y-h,1,h)}}
  else if((m=='earth'||m=='pale')&&r<.16){R('rgba(40,28,16,.4)',x,y+2,5,2);R(s<.5?'#a59778':'#8b8069',x,y,5,3);R('#c4b794',x,y,4,1)}
  else if(m=='rough'&&r<.6){for(let k=0;k<5;k++){const h=4+Math.floor(pvHash(i,k,56)*5);R(k%2?'#7a8f4c':'#5a7038',x-4+k*2,y-h,1,h)}}
  else if(m=='sand'&&r<.05){R('#a48a60',x-2,y+2,12,1);R('#8a7a5e',x-2,y,11,2);R('#b8a884',x-2,y,11,1)}
  else if(m=='mud'&&r<.7){for(let k=0;k<3;k++){const u=x+Math.floor(pvHash(i,k,57)*14),v=y+Math.floor(pvHash(i,k,58)*8);R('#262018',u-1,v+3,8,2);R(k%2?'#6f7069':'#84847b',u,v,6,4);R('#a5a59b',u,v,5,1)}}}}
{const f0=cmGround;cmGround=function(g,d,...a){if(typeof CMGP!='undefined'&&CMGP&&d&&d.id===CGPID&&d.pv&&hwCan()&&g.createImageData){try{if(cgpGround(g,d))return}catch(e){cgpErr.push('ground: '+e.message)}}CGPG=null;return f0(g,d,...a)}}
// what is part of the ground is not drawn a second time; the paths that stand up are models (filled in further on and in the other two modules)
const CGPPATH={};for(const k of['trail','dirtpatch','woods','forest','beach','road','ruts'])CGPPATH[k]=()=>CGPG&&CGPG.d===PVMD?1:0;
CGPPATH.ruts=(g,o)=>{const P=cmPathSm(o),w=o.w||56;for(const s of[-1,1]){const Q=cmOffset(P,s*w/2),q=Q.map((p,i)=>[p[0]+(pvHash(i,s+3,61)-.5)*3,p[1]+(pvHash(i,s+5,61)-.5)*3]);cmLine(g,q,13,'rgba(48,40,28,.16)');cmLine(g,q,9,'rgba(42,34,24,.2)');cmLine(g,q,4,'rgba(34,27,20,.2)');let i=0;cmAlong(Q,6,(x,y,a)=>{const k=i++,r=pvHash(k,s+7,61);if(r>.5)return;const e=(pvHash(k,s+9,61)-.5)*13;g.fillStyle=r<.2?'rgba(206,194,164,.32)':r<.34?'rgba(26,20,14,.34)':'rgba(120,106,78,.4)';g.fillRect(Math.round(x-Math.sin(a)*e),Math.round(y+Math.cos(a)*e),r<.2?3:4,2)})}return 1};
{const p0=pvFenceAdd;pvFenceAdd=function(g,o){if(o&&o.p=='woodfence'&&cgpMk()&&hwCan()){try{if(CGPPATH.woodfence(g,o))return 1}catch(e){cgpErr.push('rail: '+e.message)}}return p0(g,o)}}
{const add=twFenceAdd;twFenceAdd=function(g,o){if(o&&CGPPATH[o.p]&&cgpMk()&&hwCan()){try{if(CGPPATH[o.p](g,o))return 1}catch(e){cgpErr.push(o.p+': '+e.message)}}return add(g,o)}}
// under the standing walls lies their sill (the flat map's walls would show through a wall that is see-through, their window panes as light blue bars)
{const w0=cmWallDraw;cmWallDraw=function(g,w){if(!(cgpMk()&&hwCan()))return w0(g,w);if(/door/.test(w.s)){g.fillStyle='#4a3626';g.fillRect(w.x,w.y,w.w,w.h);g.fillStyle='#8a6a48';w.w>w.h?g.fillRect(w.x,w.y+2,w.w,w.h-4):g.fillRect(w.x+2,w.y,w.w-4,w.h);return}g.fillStyle='#2a1d14';g.fillRect(w.x,w.y,w.w,w.h);g.fillStyle='#46321f';w.w>w.h?g.fillRect(w.x,w.y+2,w.w,w.h-5):g.fillRect(w.x+2,w.y,w.w-5,w.h)}}
// areas of the flat map that the view has in another way: the gravel lot and the mown grass are ground, the houses throw their own long shadows (pvBake), so the painted ones stay away
for(const k of['paving','mowed','sunshadow']){const A=CMAI[k],f0=A.f;A.f=(g,o)=>{if(cgpMk()&&CGPG&&CGPG.d===PVMD)return;f0(g,o)}}

// ================= the trees and the woods =================
// The conifers of this map get pictures of their own (as the park's round trees did): boughs in tiers that hang a little, lit warm from the west where the sun went down, dark blue-green in the east. Deep in the
// woods they are darker, so that the edge stands out before the dark behind it. sp its crown, sx, sy where it hangs from the tree's foot (pvTree)
const CGPFIR={spruce:{w:58,h:108,t:12,n:8},pine:{w:62,h:82,t:18,n:5},pine_g:{w:90,h:150,t:16,n:9},fpine:{w:44,h:62,t:12,n:5}},CGPFC=[['#23402f','#2f5239','#3f6846','#5b7f4e','#8f9a58'],['#2a4430','#38583a','#4b6e45','#6a864e','#9a9c58'],['#1f3b33','#2a4c3f','#3a614c','#567857','#8a945a']];
function cgpFirTx(w,h,n,sd,dp){return cgpTx('fir|'+[w,h,n,sd,dp].join(),w+8,h+6,(q,W_,H_)=>{const C=CGPFC[sd%3],cx=W_/2,r=(i,k)=>pvHash(i,k,sd*17+w),x0=4,dk=[1,.8,.62,.46][dp],col=c=>pcSh(c,dk);
  // one tier: its outline, a skirt of hanging tips
  const tier=i=>{const f=i/(n-1),yb=h+2-i*(h*.84/n)-(i?r(i,1)*3:0),th=h*.84/n*(1.95-f*.2)+3,hw=(w/2)*(1-Math.pow(f,1.12)*.86)*(.93+r(i,2)*.12),yt=Math.max(1,yb-th),m=Math.max(5,Math.round(hw/3.6)),B=[];for(let j=0;j<=m;j++){const u=j/m*2-1,tip=j%2;B.push([cx+u*hw,yb-(1-u*u)*-2.4-Math.abs(u)*3.4-(tip?0:4.2)-r(i*13+j,3)*2])}return{yt,yb,hw,B,f}};
  const T=Array.from({length:n},(_,i)=>tier(i)),out=t=>{q.beginPath();q.moveTo(cx-1.5,t.yt);for(const p of t.B)q.lineTo(p[0],p[1]);q.lineTo(cx+1.5,t.yt);q.closePath()};
  q.lineJoin='round';q.strokeStyle='#0d1712';q.lineWidth=2.6;for(const t of T){out(t);q.stroke()}
  T.forEach((t,i)=>{out(t);q.fillStyle=col(C[0]);q.fill();q.save();out(t);q.clip();const H1=t.yb-t.yt;
   // the west half lit, the light falling off toward the middle; the shade under the tier above
   cgpPoly(q,[[cx-t.hw-2,t.yb+4],[cx-1,t.yt-2],[cx+t.hw*.34,t.yb+4]],col(C[1]));cgpPoly(q,[[cx-t.hw-2,t.yb+4],[cx-2,t.yt+1],[cx-t.hw*.12,t.yb+4]],col(C[2]));
   for(let k=0;k<t.hw*H1/7;k++){const u=r(k+i*97,4),v=r(k+i*97,5),x=cx+(u*2-1)*t.hw*(.15+v*.85),y=t.yt+v*H1,e=(x-cx)/t.hw,s=r(k+i*97,6),c=e<-.28?(s<.36?C[3]:s<.5&&dp<2?C[4]:s<.8?C[2]:C[1]):e<.12?(s<.4?C[2]:s<.7?C[1]:C[0]):(s<.3?C[1]:'#172a21');spR(q,col(c),Math.round(x),Math.round(y),s<.5?3:2,1);if(s<.4)spR(q,col(c),Math.round(x)+(e<0?-1:2),Math.round(y)+1,2,1)}
   if(i<n-1){q.fillStyle='rgba(6,12,12,.34)';q.beginPath();q.ellipse(cx,t.yt+H1*.34,t.hw*.52,H1*.2,0,0,7);q.fill()}
   // the tips: a light edge along the lowest needles in the west, dark in the east
   for(let j=0;j<t.B.length;j++){const p=t.B[j],e=(p[0]-cx)/t.hw;spR(q,col(e<-.1?C[4]:e<.3?C[2]:C[1]),Math.round(p[0])-1,Math.round(p[1])-2,2,1)}q.restore()});
  spR(q,col(C[3]),cx-1,1,1,5);if(dp){q.globalCompositeOperation='source-atop';q.fillStyle='rgba(22,26,48,'+[0,.12,.24,.36][dp]+')';q.fillRect(0,0,W_,H_)}})}
{const t0=pvTree,r0=pvTreeR,on=o=>CGPFIR[o.k]&&typeof HS!='undefined'&&HS&&HS.CM===CGPID&&hwCan();
 pvTree=function(t){if(t.sp!==undefined||!on(t.o))return t0(t);const o=t.o,F=CGPFIR[o.k],v=o.vr!=null?+o.vr:cmH(o.x,o.y,3),z=o.k=='fpine'?.72+v*.62:.9+v*.24,sd=Math.floor(pvHash(Math.round(o.x),Math.round(o.y),67)*6),sp=cgpFirTx(Math.round(F.w*z/2)*2,Math.round(F.h*z/4)*4,F.n,sd,t.cgd||0);return t.sp={sp,dk:pvDark(sp),sx:-Math.round(sp.width/2),sy:-sp.height-Math.round(F.t*z)+6,tc:t.cgd>1?'#2c2117':'#54402c'}};
 pvTreeR=function(o){return on(o)?CGPFIR[o.k].h*.24*(o.k=='fpine'?.72+(o.vr!=null?+o.vr:.5)*.62:1):r0(o)}}
// how deep in the woods each tree stands (0: outside or at the edge … 3)
function cgpDeep(V,d){const L=(d.paths||[]).filter(p=>p.p=='woods').map(o=>{const P=cmPathSm(o);return{P,B:P.concat([P[0]])}});for(const t of V.T){if(!CGPFIR[t.o.k])continue;t.cgd=0;const x=cl(t.o.x,3,WW-3),y=cl(t.o.y,3,WH-3);for(const w of L)if(cmPolyIn(w.P,x,y)){const e=cmPolyDist(w.B.filter(p=>p[0]>-40&&p[0]<WW+40&&p[1]>-40&&p[1]<WH+40),t.o.x,t.o.y);t.cgd=e>112?3:e>70?2:e>34?1:0;break}}}
// ---- the edge of the woods: rows of what grows there, standing, a stride inside the line that stops people: ferns and grass first, bushes behind them, young firs and brambles in the third row. They go the
// fences' way (V.FN, perspective-props.js): stretches of a few, each a cached picture, drawn again over the feet of whoever stands behind them ----
const CGPSH={rows:[[15,7,0],[21,26,1],[30,54,2]],fr:[22,26,34],n:7,H:34},CGPSP=new Map(),cgpPic1=(k,w,h,f)=>{let c=CGPSP.get(k);if(!c)CGPSP.set(k,c=pvvMk(w,h,f));return c};
function cgpBushPic(k,r,sd){return cgpPic1('b'+[k,r,sd].join(),r*2+10,r*2+4,(q,w,h)=>{const C=[['#1f3324','#34512f','#52733c','#7f8f4c'],['#24331f','#3f5530','#617a40','#93954e'],['#2a2c1e','#4a4a2c','#6c6538','#948448']][k],p=i=>pvHash(i,sd,r*7+k+71),L=[[0,-.24,.78],[-.62,.12,.64],[.6,.1,.66],[.06,.3,.7]].slice(0,sd%3?4:3).map(([x,y,z],i)=>[w/2+(x+(p(i)-.5)*.2)*r,h/2+y*r,z*r]),disc=(x,y,z,c)=>{q.fillStyle=c;q.beginPath();q.arc(x,y,z,0,7);q.fill()};
  for(const[x,y,z]of L)disc(x,y,z+1.2,'#0c130e');for(const[x,y,z]of L)disc(x,y,z,C[0]);for(const[x,y,z]of L)disc(x-z*.16,y-z*.2,z*.74,C[1]);
  for(let i=0;i<r*4;i++){const l=L[i%L.length],a=p(i+9)*6.283,z=Math.sqrt(p(i+160))*l[2]*.92,x=l[0]+Math.cos(a)*z,y=l[1]+Math.sin(a)*z,e=x-l[0]-(y-l[1]);spR(q,x<l[0]-l[2]*.1&&y<l[1]+l[2]*.3?(p(i+80)<.4?C[3]:C[2]):p(i+80)<.5?'#121c13':C[1],Math.floor(x),Math.floor(y),2,1);if(p(i+90)<.3)spR(q,C[1],Math.floor(x),Math.floor(y)+1,1,1)}
  if(k==2||sd%4==1)for(let i=0;i<4;i++){const l=L[i%L.length];spR(q,k==2?'#b5553a':'#d8c9e0',Math.round(l[0]+(p(i+30)-.5)*l[2]*1.3),Math.round(l[1]+(p(i+40)-.6)*l[2]),2,2)}})}
function cgpFernPic(sd){return cgpPic1('f'+sd,34,24,q=>{for(let i=0;i<9;i++){const a=-2.95+i*.35+pvHash(i,sd,72)*.12,l=11+((i*5+sd*3)%5);for(let k=1;k<l;k++){const x=17+Math.cos(a)*k,y=22+Math.sin(a)*k*1.05+k*k*.052,c=i%3==0?'#33502c':i%3==1?'#4a6e39':'#64873f';spR(q,'#101c12',Math.round(x)-1,Math.round(y),3,2);spR(q,Math.cos(a)<0?c:pcSh(c,.78),Math.round(x),Math.round(y),k%2?3:1,1);if(k%2)spR(q,pcSh(c,.8),Math.round(x)-1,Math.round(y)+1,1,1)}}})}
function cgpGrassPic(sd){return cgpPic1('g'+sd,26,22,q=>{for(let i=0;i<15;i++){const x=4+pvHash(i,sd,73)*18,h=8+pvHash(i,sd,74)*12,b=(pvHash(i,sd,75)-.5)*7,c=['#4d6a34','#6d8a45','#8c9a54','#3b5429'][i%4];for(let k=0;k<h;k++)spR(q,k>h*.7&&i%5==0?'#b8a868':c,Math.round(x+b*(k/h)*(k/h)),21-k,1,1)}})}
function cgpEdge(d){const F=[];for(const o of d.paths||[]){if(o.p!='woods')continue;const P=cmPathSm(o);if(P.length<3)continue;let A=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];A+=a[0]*b[1]-b[0]*a[1]}const sg=A>0?1:-1;
  CGPSH.rows.forEach(([step,inn,row])=>{const S=[];let i=0;cmAlong(P.concat([P[0]]),step,(x,y,a)=>{const k=i++,r=pvHash(Math.round(x),Math.round(y),row+81),fr=CGPSH.fr[row],in_=inn+(r-.5)*fr+(row?0:Math.max(0,Math.sin(k*.9))*5),al=(pvHash(k,row,82)-.5)*step*.9,X_=x-Math.sin(a)*sg*in_+Math.cos(a)*al,Y_=y+Math.cos(a)*sg*in_+Math.sin(a)*al;
    if(X_<-16||X_>WW+16||Y_<-12||Y_>WH+20||pvHash(k,Math.round(y),83)<(row?.2:.24)){S.push(null);return}const z=pvHash(k,Math.round(x),84),sd=Math.floor(pvHash(k,9,85)*6);
    S.push(row==2?(z<.42?{x:X_,y:Y_,k:'fir',sd,z:.44+r*.5}:{x:X_,y:Y_,k:'b',c:z<.72?0:1,r:Math.round(10+r*7),sd}):row==1?{x:X_,y:Y_,k:'b',c:z<.5?0:z<.82?1:2,r:Math.round(8+r*7),sd}:z<.34?{x:X_,y:Y_,k:'f',sd}:z<.62?{x:X_,y:Y_,k:'g',sd}:{x:X_,y:Y_,k:'b',c:z<.8?0:1,r:Math.round(5+r*5),sd})});
   const ch=[],n=CGPSH.n;for(let j=0;j<S.length;j+=n){const L=S.slice(j,j+n).filter(Boolean);if(!L.length)continue;const Q=L.map(q=>[q.x,q.y]),N=S[j+n];if(N)Q.push([N.x,N.y]);if(Q.length<2)Q.push([Q[0][0]+1,Q[0][1]]);const X_=Q.map(q=>q[0]),Y_=Q.map(q=>q[1]);ch.push({P:Q,S:L.sort((a,b)=>a.y-b.y),posts:[],bb:[Math.min(...X_)-24,Math.min(...Y_)-20,Math.max(...X_)+24,Math.max(...Y_)+14]})}
   if(ch.length)F.push({P,K:{},posts:[],bb:[-99,-99,WW+99,WH+99],tw:'cgpsh',H:row?CGPSH.H:16,o,ch,row})})}
 return F.sort((a,b)=>b.row-a.row)}
function cgpShrubBit(h,g,pr){for(const b of h.S){const lo=pr(b.x,b.y,0);if(b.k=='f'||b.k=='g'){const c=b.k=='f'?cgpFernPic(b.sd):cgpGrassPic(b.sd),q=pr(b.x,b.y,9);g.drawImage(c,Math.round(q[0]-c.width/2),Math.round(Math.max(q[1]+c.height*.42,lo[1]-3)-c.height+3));continue}
  if(b.k=='fir'){const c=cgpFirTx(Math.round(40*b.z/2)*2,Math.round(62*b.z/4)*4,4,b.sd,1),q=pr(b.x,b.y,24*b.z);g.fillStyle='#2c2117';g.fillRect(Math.round(lo[0])-1,Math.round(lo[1])-7,3,8);g.drawImage(c,Math.round((q[0]+lo[0])/2-c.width/2),Math.round(lo[1]-c.height-1));continue}
  const c=cgpBushPic(b.c,b.r,b.sd),l1=pr(b.x,b.y,b.r*.3),up=pr(b.x,b.y,b.r*1.1);g.drawImage(pvDark(c),Math.round(l1[0]-c.width/2),Math.round(l1[1]-c.height/2));g.drawImage(c,Math.round(up[0]-c.width/2),Math.round(up[1]-c.height/2))}}
{const b0=twFenceBit;twFenceBit=function(f,h,g,c,pr){return f.tw==='cgpsh'?cgpShrubBit(h,g,pr):b0(f,h,g,c,pr)}}

// ================= the buildings =================
// where each stands (its walls' outer edges), what it is made of, how its roof goes: v 'ns' the ridge runs north-south (a gable to the front), 'ew' along the building; p its pitch, c its covering and tone;
// por: the porch before its door (its box, and the side it lies on)
const CGPB={
 lodge:{b:[1454,374,2166,806],m:'log',c:'#6d4b2e',sh:'#3f5c48',rf:{v:'ew',p:.42,k:'shake',c:'#6a5442',he:103}},
 bear:{b:[2454,234,2686,406],m:'log',c:'#66462b',sh:'#8a3b30',rf:{v:'ns',p:.56,k:'shake',c:'#6b5647',he:102,em:'bear',por:'s'}},
 owl:{b:[2754,264,2986,436],m:'log',c:'#5f422a',sh:'#3f5f86',rf:{v:'ns',p:.56,k:'shake',c:'#62544a',he:102,em:'owl',por:'s'}},
 moose:{b:[2454,694,2686,866],m:'log',c:'#6a4a2e',sh:'#4a6b42',rf:{v:'ns',p:.56,k:'shake',c:'#6e5a45',he:102,em:'moose',por:'n'}},
 eagle:{b:[2754,674,2986,846],m:'log',c:'#64442a',sh:'#b0852f',rf:{v:'ns',p:.56,k:'shake',c:'#665349',he:102,em:'eagle',por:'n'}},
 fox:{b:[2454,994,2686,1166],m:'log',c:'#6b4a2d',sh:'#b5642c',rf:{v:'ns',p:.56,k:'shake',c:'#6b584a',he:102,em:'fox',por:'s'}},
 wolf:{b:[2754,1024,2986,1196],m:'log',c:'#5d4129',sh:'#5a6472',rf:{v:'ns',p:.56,k:'shake',c:'#5f5349',he:102,em:'wolf',por:'s'}},
 health:{b:[894,214,1126,386],m:'log',c:'#75543a',sh:'#e2ddcc',rf:{v:'ns',p:.52,k:'shake',c:'#6a5a50',he:102,em:'cross',por:'s'}},
 shower:{b:[2414,1294,2666,1466],m:'bat',c:'#5b7566',sh:'#d9d4c2',rf:{v:'ew',p:.36,k:'tin',c:'#7d8a86',he:102}},
 boat:{b:[755,924,937,1076],m:'bat',c:'#8a4538',sh:'#e4dfcf',rf:{v:'ew',p:.5,k:'shake',c:'#5b6169',he:102,say:'BOATHOUSE'}},
 trade:{b:[2034,1894,2286,2066],m:'log',c:'#62452c',sh:'#7a5a2c',rf:{v:'ew',p:.46,k:'tin',c:'#8f4f3b',he:102}}};
const CGPBN=Object.keys(CGPB),cgpBAt=(x,y,m=0)=>{for(const k of CGPBN){const b=CGPB[k].b;if(x>b[0]-m&&x<b[2]+m&&y>b[1]-m&&y<b[3]+m)return k}return null};
// the rooms and how they look inside
const CGPRM=[['dining',1454,374,1900,806],['kitchen',1900,374,2166,620],['store',1900,620,2166,806],...['bear','owl','moose','eagle','fox','wolf'].map(k=>['cabin',...CGPB[k].b]),['health',894,214,1126,386],['shower',2414,1294,2666,1466],['boat',755,924,937,1076],['trade',2034,1894,2286,2066]],cgpRoom=(x,y)=>{for(const r of CGPRM)if(x>r[1]-1&&x<r[3]+1&&y>r[2]-1&&y<r[4]+1)return r[0];return null};
// ---------- pictures of wood and stone (rows from the top; x0: where the picture starts on the map, so that grain and joints run on from one piece of wall to the next) ----------
// round logs lying on each other, clay between them. n logs over rows r0..r1
function cgpLogs(q,L,x0,r0,r1,n,c,ck,sd){const lh=(r1-r0)/n,S=[[0,.1,.5],[.1,.2,.86],[.2,.34,1.12],[.34,.5,1.04],[.5,.66,.9],[.66,.8,.74],[.8,.9,.58]];
 for(let j=0;j<n;j++){const y=r0+j*lh,k=.9+cgpR(j,sd,1)*.2,C=pcSh(c,k);for(const[a,b,m]of S)spR(q,pcSh(C,m),0,y+a*lh,L,(b-a)*lh+.7);
  spR(q,ck,0,y+.88*lh,L,lh*.12+.8);spR(q,'rgba(12,8,8,.55)',0,y+lh-.9,L,1);
  // grain, cracks, knots, bits of bark: counted along the wall in map px
  for(let i=Math.floor(x0/13)-2;i*13<x0+L;i++){const r=cgpR(i,j,sd+2),x=i*13+cgpR(i,j,sd+3)*13-x0,l=6+cgpR(i,j,sd+4)*22,v=y+(.14+cgpR(i,j,sd+5)*.62)*lh;spR(q,r<.62?'rgba(18,10,6,.28)':'rgba(255,222,170,.13)',x,Math.floor(v),l,1);if(r>.955){spR(q,'rgba(22,12,8,.75)',x,v-1,6,4);spR(q,pcSh(C,.66),x+1,v,4,2)}if(r<.035)spR(q,'rgba(24,14,8,.6)',x,v,l*2,1.5)}
  if(cgpR(j,sd,6)<.55){const x=((cgpR(j,sd,7)*640+sd*97)%640)-(x0%640+640)%640;for(const e of[0,640])if(x+e>-4&&x+e<L+4){spR(q,'rgba(12,7,5,.8)',x+e,y+1,1.6,lh*.86);spR(q,'rgba(255,225,180,.2)',x+e+1.8,y+2,1,lh*.6)}}}}
// boards standing side by side with a batten over each joint
function cgpBatten(q,L,x0,r0,r1,c,sd,bw=17){for(let i=Math.floor(x0/bw)-1;i*bw<x0+L;i++){const x=i*bw-x0,k=.9+cgpR(i,sd,11)*.18,C=pcSh(c,k);spR(q,C,x,r0,bw,r1-r0);for(let j=0;j<4;j++)spR(q,cgpR(i,j,sd+12)<.6?'rgba(16,14,16,.14)':'rgba(255,246,226,.1)',x+4+cgpR(i,j,13)*(bw-6),r0+cgpR(i,j,14)*(r1-r0)*.6,1,12+cgpR(i,j,15)*30);if(cgpR(i,sd,16)<.3)spR(q,'rgba(226,214,190,.16)',x+4,r1-18-cgpR(i,sd,17)*22,bw-6,10+cgpR(i,sd,18)*10);
  spR(q,pcSh(c,1.16),x,r0,3.4,r1-r0);spR(q,pcSh(c,.62),x+3.4,r0,1.2,r1-r0);spR(q,'rgba(18,14,18,.35)',x-1,r0,1,r1-r0);for(const y of[r0+16,r1-14])spR(q,'rgba(20,16,18,.6)',x+1,y,1.2,1.2)}}
// planks lying, painted or bare
function cgpPlanks(q,L,x0,r0,r1,c,sd,ph=11){for(let y=r0,j=0;y<r1;y+=ph,j++){const e=Math.min(r1,y+ph),C=pcSh(c,.93+cgpR(j,sd,21)*.12);spR(q,C,0,y,L,e-y);spR(q,pcSh(C,1.12),0,y,L,1);spR(q,'rgba(20,14,12,.4)',0,e-1,L,1);for(let i=Math.floor(x0/70)-1;i*70<x0+L;i++){const x=i*70+cgpR(i,j,sd+22)*66-x0;spR(q,'rgba(20,14,12,.42)',x,y,1.2,e-y);spR(q,'rgba(20,14,12,.13)',x+8+cgpR(i,j,23)*30,y+2+cgpR(i,j,24)*5,14+cgpR(i,j,25)*20,1)}}}
// the stones the houses stand on
function cgpFoot(q,L,x0,r0,r1,sd,moss){spR(q,'#3c3833',0,r0,L,r1-r0);const C=['#7c776c','#6b665c','#8a8578','#5f5b53'];const h=(r1-r0)/2;for(let r=0;r<2;r++)for(let i=Math.floor(x0/15)-1;i*15<x0+L;i++){const x=i*15+(r?7:0)+cgpR(i,r,sd+31)*5-x0,w=12+cgpR(i,r,sd+32)*5,c=C[Math.floor(cgpR(i,r,sd+33)*4)];spR(q,c,x,r0+r*h+1,w-1,h-1.4);spR(q,pcSh(c,1.22),x,r0+r*h+1,w-2,1);if(moss&&cgpR(i,r,sd+34)<.34)spR(q,'#5b7440',x+1,r0+r*h+1,w*.6,2)}spR(q,'rgba(14,10,10,.5)',0,r0,L,1)}
const CGPW={hw:15,h0:32,h1:80};   // a window: half its width, from and to heights
// the evening behind the panes, seen from inside
function cgpDuskPane(q,x,y,w,h,sd){for(let i=0;i<8;i++)spR(q,['#6b5a86','#7e6288','#966a85','#b07680','#c98578','#dd9a72','#e8ad74','#d79a6c'][i],x,y+i*h/8,w,h/8+.6);for(let i=0;i<4;i++){const u=x+cgpR(i,sd,41)*w,z=h*(.3+cgpR(i,sd,42)*.4);for(let k=0;k<5;k++)spR(q,'#1f2c2c',u-(k+1)*1.4,y+h-z+k*z/5,(k+1)*2.8,z/5+.8)}}
// a window on a wall picture, its middle at m: out (seen from outside: a frame, shutters in the house's colour, a sill; lit or dark), or from inside; bd: boarded up
function cgpWin(q,m,o){const{hw,h0,h1}=CGPW,a=m-hw,y=100-h1,w=hw*2,h=h1-h0,T=o.out?o.t:'#7a5634',Tl=pcSh(T,1.26),Td=pcSh(T,.6),sd=o.sd;
 if(o.out&&!o.bd)for(const s of[-1,1]){const x=s<0?a-15:a+w+5;spR(q,'rgba(12,8,10,.55)',x-1,y-4,12,h+9);spR(q,pcSh(o.sh,.72),x,y-3,10,h+7);spR(q,o.sh,x+1,y-2,8,h+5);for(let i=0;i<h-4;i+=5){spR(q,pcSh(o.sh,.7),x+2,y+i+1,6,2);spR(q,pcSh(o.sh,1.18),x+2,y+i+3,6,1)}for(const e of[y,y+h-6])spR(q,'#2a2624',s<0?x+9:x-1,e,2,4)}
 spR(q,'rgba(10,7,9,.6)',a-5,y-6,w+10,h+11);spR(q,T,a-4,y-5,w+8,h+9);spR(q,Tl,a-4,y-5,w+8,2);spR(q,Td,a-4,y+h+2,w+8,2);
 if(o.out){if(o.lit){const G=['#ffcf7a','#ffc062','#f3a94c'];for(let i=0;i<3;i++)spR(q,G[i],a,y+i*h/3,w,h/3+.5);spR(q,'#ffe6a8',a+5,y+h*.24,w-10,h*.34);for(const x of[a,a+w-6]){spR(q,o.cu||'#a8583c',x,y,6,h);spR(q,'rgba(255,236,190,.35)',x+2,y,1,h)}}else{spR(q,'#2a3444',a,y,w,h);cgpPoly(q,[[a,y],[a+w*.8,y],[a+w*.3,y+h],[a,y+h]],'rgba(214,150,132,.42)');cgpPoly(q,[[a+w*.4,y],[a+w*.62,y],[a+w*.2,y+h],[a,y+h]],'rgba(250,206,170,.35)');spR(q,'#4c4650',a,y,3,h);spR(q,'#4c4650',a+w-3,y,3,h)}}
 else{cgpDuskPane(q,a,y,w,h,sd);if(o.cu)for(const s of[-1,1]){const x=s<0?a-5:a+w-3;spR(q,pcSh(o.cu,.7),x,y-6,8,h+4);spR(q,o.cu,x+1,y-6,5,h+3);spR(q,pcSh(o.cu,1.3),x+2,y-6,1,h+3)}if(o.cu)spR(q,'#5b4a34',a-8,y-8,w+16,2)}
 spR(q,T,m-1.2,y,2.4,h);spR(q,T,a,y+h*.47,w,2.4);spR(q,Tl,m-1.2,y,.8,h);spR(q,Tl,a-7,y+h+4,w+14,3);spR(q,Td,a-7,y+h+7,w+14,2);
 // a flower box under some of the windows
 if(o.out&&!o.bd&&o.fl){spR(q,'#3a2718',a-3,y+h+7,w+6,9);spR(q,'#7a5636',a-2,y+h+8,w+4,7);for(let i=0;i<9;i++){const x=a-2+i*(w+2)/9;spR(q,i%2?'#4d7a3c':'#3c6432',x,y+h+3+(i%3),4,5);spR(q,['#e2574a','#f0c85a','#f4efe2'][i%3],x+1,y+h+2+(i%2)*2,2,2)}}
 if(o.bd)for(let i=0;i<4;i++){const e=(cgpR(i,sd,43)-.5)*9,yy=y-1+i*(h+2)/4,c=['#9a7146','#80592f','#8e6638'][Math.floor(cgpR(i,sd,44)*3)],d=8+cgpR(i,sd,45)*5;cgpPoly(q,[[a-9,yy-e+2],[a+w+d,yy+e+2],[a+w+d,yy+e+13],[a-9,yy-e+13]],'rgba(8,5,6,.6)');cgpPoly(q,[[a-9,yy-e],[a+w+d,yy+e],[a+w+d,yy+e+10.6],[a-9,yy-e+10.6]],c);cgpPoly(q,[[a-9,yy-e],[a+w+d,yy+e],[a+w+d,yy+e+1.4],[a-9,yy-e+1.4]],pcSh(c,1.25));spR(q,'rgba(40,22,10,.4)',a-2,yy+5,w*.7,1);for(const x of[a-6,a+w+3]){const k=yy+(x<m?-e:e);spR(q,'#d8d4ca',x,k+3,2,2);spR(q,'#d8d4ca',x,k+7,2,2)}}}
// what a wall line (all pieces of one straight wall) has in it: windows and doorways, their middles along it
function cgpLine(V,w){if(w._cgl)return w._cgl;const hz=w.x1-w.x0>=w.y1-w.y0,L=[];for(const e of V.W)if((e.x1-e.x0>=e.y1-e.y0)==hz&&(hz?Math.abs(e.y0-w.y0)<1:Math.abs(e.x0-w.x0)<1)&&(/^window/.test(e.s)||e.walk)){const a=hz?e.x0:e.y0,b=hz?e.x1:e.y1;L.push({k:e.walk?'door':e.s=='window_b'?'bd':'win',a,b,m:(a+b)/2})}return w._cgl=L}
const cgpLitIn=(x,y)=>typeof mnLitAt=='function'&&mnLitAt(x,y)>.16;
// the picture of one face of a wall: L px long, 100 rows (from the top of the wall down). A face out of doors: the house's logs or boards on their foot of stones, trim round its openings, the shade of the eaves; one
// in a room: how that room looks. It is made when it is first seen
function cgpFace(w,s){if(s._cg)return s._cg;const V=HS.PV,hz=Math.abs(s.bx-s.ax)>=Math.abs(s.by-s.ay),lo=Math.round(Math.min(hz?s.ax:s.ay,hz?s.bx:s.by)),hi=Math.round(Math.max(hz?s.ax:s.ay,hz?s.bx:s.by)),L=Math.max(2,hi-lo),mx=(s.ax+s.bx)/2,my=(s.ay+s.by)/2,B=CGPB[cgpBAt(mx-s.nx*3,my-s.ny*3,3)]||CGPB.lodge,room=cgpRoom(mx+s.nx*9,my+s.ny*9),out=!room,sd=(lo*7+(s.nx+s.ny*2)*31)%997,E={},
  F=cgpLine(V,w).filter(f=>f.b>lo-40&&f.a<hi+40),lt=Math.min(1,pvLit(s.nx,s.ny)+.04);
 E.tx=pvvMk(L,100,q=>{
  if(L<=14&&!w.walk){// an end or a jamb: a hewn post
   const c=B.m=='log'?pcSh(B.c,1.12):pcSh(B.sh,.92);spR(q,c,0,0,L,100);spR(q,pcSh(c,1.3),0,0,1.4,100);spR(q,pcSh(c,.6),L-1.6,0,1.6,100);for(let i=0;i<5;i++)spR(q,'rgba(20,12,8,.3)',2+i*2,cgpR(i,sd,51)*60,1,20+cgpR(i,sd,52)*24);if(out)cgpFoot(q,L,lo,88,100,3,0)}
  else if(out){const tr=B.m=='log'?'#3c5a43':B.sh;
   if(B.m=='log'){cgpLogs(q,L,lo,0,88,6,B.c,'#a39274',B.b[0]%50);cgpFoot(q,L,lo,87,100,B.b[1]%40,1)}else{cgpBatten(q,L,lo,0,90,B.c,B.b[0]%30);spR(q,pcSh(B.sh,.86),0,88,L,3);cgpFoot(q,L,lo,91,100,B.b[1]%40,1)}
   // the crossed ends of the logs of the wall round the corner
   const cn=B.b[hz?0:1],cf=B.b[hz?2:3];for(const[c,d]of[[cn,1],[cf,-1]]){if(c<lo-2||c>hi+2)continue;const x=d>0?c-lo:c-lo-12;if(B.m=='log')for(let j=0;j<6;j++){const y=j*88/6;if((j+(hz?0:1))%2){spR(q,'rgba(10,7,6,.6)',x+(d>0?11:-1),y,2,14);kpCirc(q,'#5a3d24',x+6,y+7.2,6.6);kpCirc(q,'#b48a56',x+6,y+7,5.6);kpCirc(q,'#94693c',x+6,y+7,3.6);kpCirc(q,'#6f4a28',x+6,y+7,1.6)}}else{spR(q,pcSh(B.sh,.95),d>0?x:x+4,0,8,88);spR(q,pcSh(B.sh,.6),d>0?x+8:x+3,0,1.4,88)}}
   for(const f of F){const m=f.m-lo;if(f.k=='door'){const a=f.a-lo,b=f.b-lo;for(const[x,e]of[[a-6,1],[b,0]]){spR(q,'rgba(12,8,8,.5)',x-1,14,8,86);spR(q,tr,x,14,6,86);spR(q,pcSh(tr,1.3),x,14,1.4,86);spR(q,pcSh(tr,.62),x+4.8,14,1.2,86)}spR(q,'rgba(12,8,8,.5)',a-9,8,b-a+18,14);spR(q,pcSh(tr,1.06),a-8,9,b-a+16,11);spR(q,pcSh(tr,1.36),a-8,9,b-a+16,1.6);spR(q,pcSh(tr,.6),a-8,18.4,b-a+16,1.6)}
    else{const ins=cgpLitIn(hz?f.m:mx-s.nx*46,hz?my-s.ny*46:f.m);if(ins&&f.a<hi&&f.b>lo)E.lit=(E.lit||[]).concat([{m:f.m,bd:f.k=='bd'}]);cgpWin(q,m,{out:1,lit:ins,bd:f.k=='bd',t:tr,sh:B.sh,sd:Math.round(f.m),fl:B.m=='log'&&s.ny>0&&f.k!='bd'&&cgpR(f.m,3)<.6,cu:pcSh(B.sh=='#e2ddcc'?'#9a5a4a':B.sh,1.1)})}}
   // rain streaks, the eaves' shade
   for(let i=Math.floor(lo/24);i*24<hi;i++)if(cgpR(i,sd,53)<.3)spR(q,'rgba(18,14,16,.12)',i*24-lo+cgpR(i,5)*18,16,3,40+cgpR(i,6)*30);for(let i=0;i<5;i++)spR(q,'rgba(14,10,16,'+(.42-i*.075).toFixed(3)+')',0,i*4,L,4)}
  else cgpInside(q,room,L,lo,F,sd,s,hz,B,mx,my,E);
  if(lt<1)spR(q,'rgba(16,10,22,'+((1-lt)*.92).toFixed(3)+')',0,0,L,100)});
 return s._cg=E}
// a room's wall: what it is made of, what hangs on it
function cgpInside(q,room,L,lo,F,sd,s,hz,B,mx,my,E){const wd='#9b7044',ck='#c4b087';
 if(room=='kitchen'){cgpPlanks(q,L,lo,0,58,'#d6cdb4',7);cgpPlanks(q,L,lo,58,94,'#7f9a88',9);spR(q,'#e6decb',0,56,L,3);spR(q,'#51695a',0,59,L,1);spR(q,'#4b3a28',0,94,L,6)}
 else if(room=='store'||room=='boat'){cgpPlanks(q,L,lo,0,96,room=='boat'?'#8a6a48':'#93724d',room=='boat'?11:12,14);for(let i=Math.floor(lo/44);i*44<lo+L;i++){spR(q,'#6b4d30',i*44-lo,0,6,100);spR(q,'#8f6b45',i*44-lo,0,1.6,100);spR(q,'rgba(12,8,8,.4)',i*44-lo+6,0,2,100)}spR(q,'#6b4d30',0,47,L,5);spR(q,'#8f6b45',0,47,L,1.2)}
 else if(room=='shower'){cgpPlanks(q,L,lo,0,36,'#cfd6cf',13);spR(q,'#e8ecec',0,34,L,66);for(let y=34;y<100;y+=9)spR(q,'rgba(84,106,116,.34)',0,y,L,1);for(let i=Math.floor(lo/9);i*9<lo+L;i++)spR(q,'rgba(84,106,116,.34)',i*9-lo,34,1,66);spR(q,'#5f8f92',0,32,L,4);spR(q,'#7faeb0',0,32,L,1);for(let i=Math.floor(lo/9);i*9<lo+L;i++)for(let j=0;j<7;j++)if(cgpR(i,j,61)<.07)spR(q,cgpR(i,j,62)<.6?'#cfdada':'#8a7f72',i*9-lo+1,35+j*9,8,8);spR(q,'#7d8c8e',0,96,L,4)}
 else if(room=='health'){cgpLogs(q,L,lo,0,94,6,'#cbc3ae','#e6dfcd',5);spR(q,'#8fb0a2',0,52,L,5);spR(q,'#a9c6ba',0,52,L,1);spR(q,'#8a7a62',0,94,L,6)}
 else{cgpLogs(q,L,lo,0,94,6,room=='trade'?'#8e6640':room=='dining'?'#9d7146':'#a0764a',ck,room=='dining'?3:8);spR(q,'#5b3f26',0,94,L,6);spR(q,'#7d5a38',0,94,L,1.4)}
 const T=room=='kitchen'||room=='shower'||room=='health'?'#dcd4c0':'#6b4a2c';
 for(const f of F){const m=f.m-lo;if(f.k=='door'){const a=f.a-lo,b=f.b-lo;for(const x of[a-6,b]){spR(q,'rgba(12,8,8,.4)',x-1,13,8,87);spR(q,T,x,14,6,86);spR(q,pcSh(T,1.25),x,14,1.2,86)}spR(q,'rgba(12,8,8,.4)',a-9,9,b-a+18,13);spR(q,pcSh(T,1.05),a-8,10,b-a+16,10);spR(q,pcSh(T,1.32),a-8,10,b-a+16,1.4);spR(q,pcSh(T,.62),a-8,18.6,b-a+16,1.4)}
  else cgpWin(q,m,{out:0,bd:f.k=='bd',sd:Math.round(f.m),cu:room=='cabin'?B.sh:room=='dining'?'#a5483c':room=='trade'?'#6f7d4a':room=='health'?'#b9d0c6':null})}
 // things on the walls, on free stretches: pennants, photographs, hooks, a first-aid cross … (counted by the place, so that they stay)
 const free=[];let a=lo;for(const f of F.concat([{a:lo+L+9,b:lo+L+9}]).sort((p,z)=>p.a-z.a)){const e=Math.min(lo+L,f.a-(f.k=='door'?8:16));if(e-a>26)free.push([a+3-lo,e-3-lo]);a=Math.max(a,f.b+(f.k=='door'?8:16))}
 if(s.ny>0||s.nx)for(const[x0,x1]of free){const n=Math.floor((x1-x0)/46);for(let i=0;i<n;i++){const x=x0+(x1-x0)*(i+.5)/n,r=cgpR(x+lo,sd,63);if(room=='dining'){if(r<.34){const c=['#a5483c','#3f6a4e','#3f5f86','#c08a34'][Math.floor(r*60)%4];spR(q,'#4a3420',x-20,18,40,2);cgpPoly(q,[[x-17,20],[x+17,28],[x-17,37]],c);cgpPoly(q,[[x-15,22],[x-4,25],[x-15,32]],pcSh(c,1.3));spPix(q,'CZ',x-12,26,'#f2e8cc',1)}else if(r<.72){for(const[u,v,e,h]of[[-17,16,15,12],[1,20,17,13],[-12,32,13,10]]){spR(q,'#2f2014',x+u-1,v-1,e+2,h+2);spR(q,'#8a6a42',x+u,v,e,h);spR(q,'#c9bfa2',x+u+2,v+2,e-4,h-4);spR(q,'#5c6e4e',x+u+2,v+h-5,e-4,3);for(let k=0;k<3;k++)spR(q,'#5a4636',x+u+3+k*3,v+h-7,2,3)}}else{spR(q,'#5a3c22',x-19,36,38,4);for(let k=0;k<4;k++){spR(q,'#c9ccd2',x-15+k*9,39,2,4);if(cgpR(k,x,64)<.6)spR(q,['#7a3a2e','#4a6a4c','#5c6a86','#b99a54'][k],x-18+k*9,43,7,20)}}}
   else if(room=='cabin'){if(r<.42){spR(q,'#5a3c22',x-16,44,32,3);for(let k=0;k<3;k++){spR(q,'#c9ccd2',x-12+k*11,46,2,3);if(cgpR(k,x,64)<.7){const c=['#b8453a','#3f6fa8','#d8b84a','#5a8a56'][Math.floor(cgpR(k,x,65)*4)];spR(q,c,x-16+k*11,49,8,17);spR(q,pcSh(c,1.3),x-16+k*11,49,2,17);if(k%2)spR(q,'#efe8d6',x-16+k*11,56,8,3)}}}else if(r<.7){for(const[u,v,c]of[[-14,24,'#e8e0c8'],[0,20,'#a8c8dc'],[-6,36,'#efd8a0'],[8,34,'#e6c4c4']]){spR(q,'rgba(20,14,10,.3)',x+u+1,v+1,11,9);spR(q,c,x+u,v,11,9);spR(q,'#c0392b',x+u+5,v,1.4,1.4);spR(q,'rgba(60,50,60,.45)',x+u+2,v+3,7,1);spR(q,'rgba(60,50,60,.45)',x+u+2,v+5,5,1)}}}
   else if(room=='kitchen'){if(r<.6){spR(q,'#6a4a2c',x-20,28,40,3);for(let k=0;k<4;k++){const c=['#8b919b','#5f646d','#b0763c','#a3a9b2'][k];spR(q,'#c9ccd2',x-16+k*10,30,1.4,4);spR(q,c,x-19+k*10,34,8,7+(k%2)*3);spR(q,pcSh(c,1.3),x-19+k*10,34,2,7)}}else{spR(q,'#f1ecdc',x-12,24,24,28);spR(q,'#a5483c',x-12,24,24,6);for(let k=0;k<6;k++)spR(q,'rgba(60,60,70,.5)',x-9,33+k*3,18-(k*5)%7,1)}}
   else if(room=='health'){if(r<.5){spR(q,'#f4f1e6',x-9,22,18,18);spR(q,'#c8322a',x-2.4,25,4.8,12);spR(q,'#c8322a',x-6,28.6,12,4.8)}else{spR(q,'#efe9d6',x-10,20,20,26);spR(q,'#8a6a5a',x-1.4,24,3,16);spR(q,'#8a6a5a',x-5,28,10,2);spR(q,'#c98a78',x-3,22,6,4)}}
   else if(room=='boat'){if(r<.8){for(const[u,c]of[[-9,'#b98c56'],[4,'#a87a46']]){spR(q,'rgba(12,8,8,.35)',x+u+2,16,3,62);spR(q,c,x+u,18,3,46);spR(q,c,x+u-3,60,9,24);spR(q,pcSh(c,1.25),x+u-3,60,2,24);spR(q,'#a5483c',x+u-3,76,9,4)}}}
   else if(room=='trade'){if(r<.7){for(let k=0;k<3;k++){const c=['#3f6a4e','#a5483c','#c08a34'][k];spR(q,'#2a2624',x-17+k*13,20,1,3);spR(q,c,x-22+k*13,23,11,14);spR(q,c,x-24+k*13,23,3,6);spR(q,c,x-11+k*13,23,3,6);spR(q,'#f0e8d2',x-20+k*13,28,7,3)}}}
   else if(room=='store'&&r<.6){spR(q,'#7a5a36',x-20,30,40,3);for(let k=0;k<4;k++)spR(q,['#8f9aa0','#b8894e','#a14a3a','#6f8a58'][k],x-18+k*10,20+(k%2)*2,7,10-(k%2)*2)}}}}
function cgpWall(g,s,t0,t1,L,pr,Q,w){mnTexFace(g,cgpFace(w,s).tx,s,0,1,t0,t1,pr)}cgpWall.over=()=>{};
PVWMAT[CGPID]=w=>PVLOW[w.s]?null:cgpWall;PVWPM[CGPID]={cap:Object.fromEntries(['logs','wood','window','window_b','window_x','door','sdoor'].map(k=>[k,'#4f3823']))};
PVWNEAR.add(CGPID);   // the walls between the player and the camera go see-through by how near they are, as in the Market

// ---------- the doors: screen doors on their hinges, swung open against the wall ----------
const cgpDoorTx=(c,hl,bk)=>cgpTx('door|'+c+(hl?1:0)+(bk?1:0),30,80,(q,w,h)=>{const X_=(x,l)=>hl?x:30-x-l,R=(k,x,y,l,z)=>spR(q,k,X_(x,l),y,l,z),D=pcSh(c,.62),Lt=pcSh(c,1.28);R('#17120f',0,0,30,80);R(c,1,1,28,78);R(Lt,1,1,28,1.4);R(Lt,1,1,1.4,78);R(D,27.6,1,1.4,78);
  // the mesh above, a cross-braced panel below
  R('#23262a',5,6,20,36);for(let i=0;i<20;i+=2)R('rgba(170,178,184,.20)',5+i,6,1,36);for(let i=0;i<36;i+=2)R('rgba(170,178,184,.16)',5,6+i,20,1);R('rgba(255,220,180,.13)',6,7,6,30);R(D,5,50,20,24);R(pcSh(c,.86),6,51,18,22);q.strokeStyle=Lt;q.lineWidth=2.6;q.beginPath();q.moveTo(6,51);q.lineTo(24,73);q.moveTo(24,51);q.lineTo(6,73);q.stroke();q.strokeStyle=D;q.lineWidth=1;q.stroke();
  for(const y of[8,40,70])R('#26282c',0,y,4,4);R('#2a2624',22,43,4,6);R('#d2b566',23,44,2,3);if(bk)R('rgba(12,8,10,.3)',1,1,28,78)});
function cgpDoorDraw(f,g,c,pr){const W_=(u,o)=>f.hz?[u,f.pl+o*f.sd]:[f.pl+o*f.sd,u],lf=f.hz?-f.sd:f.sd,ga=g.globalAlpha,B=CGPB[cgpBAt(f.w.x0+6,f.w.y0+6,3)]||CGPB.lodge,C=B.m=='log'?(B.sh=='#e2ddcc'?'#d8d2be':B===CGPB.lodge?'#3f5c48':B.sh):'#d8d2be',bk=HS.FT&&f.hz&&f.sd<0&&c.y>f.pl;
 if(!f.hz&&(c.x-f.pl)*f.sd<=0)return;   // (it hangs on the side turned away)
 for(const[hx,ex]of f.lv){const side=ex<hx?f.lo:f.hi;g.globalAlpha=ga*(bk?1:(side&&side.al)||1);const H0=W_(hx,.2),F0=W_(ex,1.6),hl=(ex<hx)==(lf>0),L=hl?H0:F0,R=hl?F0:H0;pvFaceH(g,cgpDoorTx(C,hl),[0,0,30,80],L,R,0,SDH,pr);const e0=W_(ex,3.6),h0=W_(hx,2.2);pvPoly(g,[pr(F0[0],F0[1],0),pr(e0[0],e0[1],0),pr(e0[0],e0[1],SDH),pr(F0[0],F0[1],SDH)],pcSh(C,.6));pvPoly(g,[pr(H0[0],H0[1],SDH),pr(F0[0],F0[1],SDH),pr(e0[0],e0[1],SDH),pr(h0[0],h0[1],SDH)],pcSh(C,1.2))}
 g.globalAlpha=ga}

// ---------- porches, steps, rails ----------
const CGPLG=['#7a5636','#63452a','#8c6641'],CGPRL=['#c69d66','#a37c4c','#8a673d'];   // peeled poles; the paler ones of the rails, so that they stand out from the decks
const cgpWd=(w,h,c,sd,up=0)=>foWood(Math.max(2,Math.round(w)),Math.max(2,Math.round(h)),c,sd,up);
// a deck of planks a step off the ground with its edge boards; people walk over it (low: drawn under them). lg: its planks run across the shorter way
function cgpDeck(g,x,y,w,h,c,H=6){const K=pvpKit({x:x+w/2,y:y+h/2,a:0},0),lg=w>=h,n=Math.max(2,Math.round((lg?w:h)/9)),{W3}=K.Fr;K.box(-w/2,w/2,-h/2,h/2,0,H,pcSh(c,.6),pcSh(c,.5),{pt:cgpWd(w,H,pcSh(c,.72),2),nt:cgpWd(w,H,pcSh(c,.72),3),end:cgpWd(h,H,pcSh(c,.66),4)});K.layer();
 const tx=cgpTx('deck|'+[w,h,c,Math.round(x)].join(),w,h,(q,W_,H_)=>{spR(q,pcSh(c,.4),0,0,W_,H_);for(let i=0;i<n;i++){const a=(lg?W_:H_)*i/n,b=(lg?W_:H_)/n,k=pcSh(c,.86+cgpR(i,x,71)*.3),im=lg?cgpWd(b-1,H_,k,i,1):cgpWd(W_,b-1,k,i,0);lg?q.drawImage(im,a+.5,0):q.drawImage(im,0,a+.5);for(const e of[.12,.88])lg?spR(q,'rgba(20,14,12,.55)',a+b/2,H_*e,1.3,1.3):spR(q,'rgba(20,14,12,.55)',W_*e,a+b/2,1.3,1.3)}});
 K.F.push({P:[W3(-w/2,-h/2,H+.1),W3(w/2,-h/2,H+.1),W3(w/2,h/2,H+.1),W3(-w/2,h/2,H+.1)],n:[0,0,1],col:c,tex:tx,O:W3(-w/2,-h/2,H+.1),Ua:[w/tx.width,0,0],Va:[0,h/tx.height,0]});const M=K.done(H);M.low=1;M.shadow=q=>{q.fillStyle='rgba(12,8,14,.34)';q.fillRect(x+2,y+3,w+3,h+3)};pvpQueue(g,M);return M}
{const A=CMAI.porch,f0=A.f;A.f=(g,o)=>{if(!(cgpMk()&&hwCan()))return f0(g,o);const c=cmCol(o.c,'#9a6a3e');cgpDeck(g,o.x,o.y,o.w,o.h,c);
  // the posts that carry the porch's roof
  if(!ao(o,'posts',1))return;const N=o.w>300?8:2,lg=o.w>=o.h,st=lg?1:0,B=cgpBAt(o.x+o.w/2,o.y+o.h/2,50),b=B&&CGPB[B].b,s=b?(lg?(o.y>b[1]?1:-1):(o.x>b[0]?1:-1)):1;
  for(let i=0;i<N;i++){const u=i/(N-1),x=lg?o.x+5+(o.w-10)*u:s>0?o.x+o.w-5:o.x+5,y=lg?(s>0?o.y+o.h-5:o.y+5):o.y+5+(o.h-10)*u;if(N>2&&Math.abs(x-1720)<40)continue;const K=pvpKit({x,y,a:0},0),H=N>2?86:84;K.rod([0,0,5],[0,0,H],7,CGPLG[0]).cylAt(0,0,5.4,5,9,CGPLG[2],CGPLG[1],8);foRod(K,[-2,2.4,9],[-2,2.4,H-4],1.2,CGPLG[2]);const M=K.done(H);pvpQueue(g,M)}}}
{const A=CMAI.steps,f0=A.f;A.f=(g,o)=>{if(!(cgpMk()&&hwCan()))return f0(g,o);const dir=ao(o,'dir','n'),hz=dir=='n'||dir=='s',n=2,L=hz?o.h:o.w;for(let i=0;i<n;i++){const k=dir=='n'||dir=='w'?i:n-1-i,H=2+(1-i)*2,a=k*L/n;hz?cgpDeck(g,o.x,o.y+a,o.w,L/n,'#8a6340',H):cgpDeck(g,o.x+a,o.y,L/n,o.h,'#8a6340',H)}}}
// a rail of peeled poles (the woodfence path): posts, a top rail and a cross of thinner ones between them. Solid; shots pass; whoever stands behind it shows through
CGPPATH.woodfence=(g,o)=>{const P=cmPathSm(o),n=P.length;for(let i=1;i<n;i++){const a=P[i-1],b=P[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<8)continue;const m=Math.max(1,Math.round(L/42)),l=L/m,ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L;for(let k=0;k<m;k++){const K=pvpKit({x:a[0]+ux*l*(k+.5),y:a[1]+uy*l*(k+.5),a:Math.atan2(uy,ux)},l);K.rod([0,0,29],[l,0,29.6],3.6,CGPRL[0]).rod([0,0,11],[l,0,11],2.8,CGPRL[1]);foRod(K,[2,0,12],[l-2,0,28],2,CGPRL[1]);foRod(K,[2,0,28],[l-2,0,12],2,CGPRL[2]);K.layer();K.rod([0,0,0],[0,0,33],5,CGPRL[2]).cylAt(0,0,3.2,33,34.6,'#dcb981',CGPRL[2],7);if(k==m-1&&i==n-1)K.rod([l,0,0],[l,0,33],5,CGPRL[2]).cylAt(l,0,3.2,33,34.6,'#dcb981',CGPRL[2],7);const M=K.done(35);M.over=1;pvpQueue(g,M)}}return 1};

// ---------- the roofs ----------
// The Roof features of the file are plain shingle roofs (what a copy shows). Here each building gets its own, by what it stands over (CGPB): two slopes of cedar shakes or tin over the ridge, boards along the
// gables, rafter ends under the eaves, the logs of the gable with the cabin's animal carved on a round board, a little roof over the porch. The faces of a roof are lists that are painted one after another (far
// ones first), all of it into one picture that is kept while the camera hardly moves (smPic, s3-stadium.js); it fades as every roof does (pvFade).
// a slope's picture: w along the eave, len from the ridge down
const cgpShake=(w,len,c,sd,o={})=>cgpTx('sk|'+[w,len,c,sd,o.k||0,o.say||''].join(),w,len,(q,W_,H_)=>{const r=(i,k)=>pvHash(i,k,sd+101);
  if(o.k=='tin'){spR(q,c,0,0,W_,H_);for(let x=0;x<W_;x+=7){spR(q,pcSh(c,1.2),x,0,2,H_);spR(q,pcSh(c,.76),x+4,0,2,H_)}for(let y=52;y<H_;y+=52){spR(q,pcSh(c,.6),0,y,W_,1.4);spR(q,pcSh(c,1.28),0,y+1.4,W_,1);for(let x=3;x<W_;x+=14)spR(q,'#4a4a4c',x,y+4,1.6,1.6)}for(let i=0;i<W_/16;i++){const x=r(i,1)*W_,y=r(i,2)*H_*.8,h=10+r(i,3)*38;spR(q,'rgba(126,62,30,.34)',x,y,3,h);spR(q,'rgba(150,84,40,.3)',x-2,y,7,4)}for(let i=0;i<W_*H_/900;i++)spR(q,'rgba(84,66,40,.55)',r(i,4)*W_,r(i,5)*H_,3,1)}
  else if(o.k=='canvas'){spR(q,c,0,0,W_,H_);for(let x=0;x<W_;x+=43){spR(q,pcSh(c,.78),x,0,1.4,H_);spR(q,pcSh(c,1.24),x+1.4,0,1,H_)}for(let i=0;i<W_*H_/240;i++)spR(q,r(i,24)<.5?'rgba(70,52,28,.07)':'rgba(255,246,220,.1)',r(i,25)*W_,r(i,26)*H_,6+r(i,27)*22,1.4);for(let i=0;i<7;i++)spR(q,'rgba(90,76,44,.16)',r(i,28)*W_,r(i,29)*H_,14+r(i,30)*30,5+r(i,31)*9);spR(q,pcSh(c,1.3),0,0,W_,2);spR(q,pcSh(c,.72),0,H_-3,W_,3)}
  else{spR(q,pcSh(c,.5),0,0,W_,H_);const rh=9;for(let j=0;j*rh<H_;j++){const y=j*rh;let x=-r(j,6)*9,i=0;while(x<W_){const sw=6+r(j*41+i,7)*8,k=r(j*41+i,8),t=.88+k*.24,C=pcSh(c,t),e=(r(j*41+i,9)-.5)*2.4;if(k>.985){x+=sw;i++;continue}spR(q,C,x+.6,y,sw-1.2,rh-1.2+e);spR(q,pcSh(C,1.2),x+.6,y,sw-1.2,1.2);spR(q,'rgba(12,8,12,.34)',x+.6,y+rh-2+e,sw-1.2,1);if(k<.4)spR(q,'rgba(14,10,12,.2)',x+sw*.4,y+1,1,rh-3);x+=sw;i++}}
   // moss from the eave up, needles in drifts
   for(let i=0;i<W_/7;i++){const x=r(i,11)*W_,u=r(i,12),y=H_-u*u*H_*.8,n=4+r(i,13)*12;for(let k=0;k<n;k++)spR(q,k%3?'rgba(92,120,62,.62)':'rgba(120,148,78,.6)',x+(r(i*31+k,14)-.5)*24,y+(r(i*31+k,15)-.5)*11,3,2)}for(let i=0;i<W_*H_/420;i++)spR(q,r(i,16)<.6?'rgba(140,104,58,.7)':'rgba(70,52,34,.7)',r(i,17)*W_,r(i,18)*H_,3+r(i,19)*3,1)}
  if(o.say){const n=o.say.length,k=Math.max(1,Math.floor(Math.min(W_*.84/(n*4),H_*.4/5)));for(const[dx,c2]of o.k=='canvas'?[[1,'rgba(255,246,220,.5)'],[0,'#6a3a2c']]:[[1,'rgba(20,16,20,.5)'],[0,'#d6cfba']])spPix(q,o.say,W_/2+dx,H_*.4+dx,c2,k,'c');if(o.k!='canvas')for(let i=0;i<W_/3;i++)spR(q,'rgba(60,56,60,.35)',W_*.08+r(i,21)*W_*.84,H_*.4+r(i,22)*k*5,2+r(i,23)*4,1)}});
// the animals: a carved round board, its rim, the head of the cabin's animal in it
const cgpEmblem=k=>cgpTx('em|'+k,46,46,(q,w,h)=>{const D=(x,y,r,c)=>{q.fillStyle=c;q.beginPath();q.arc(x,y,r,0,7);q.fill()},P=(L,c)=>cgpPoly(q,L.map(p=>[p[0]+23,p[1]+23]),c);D(23,23.6,22.6,'#1b120c');D(23,23,21.6,'#6d4a2b');D(23,23,19,k=='cross'?'#efe9da':'#c79a60');for(let i=0;i<7;i++)spR(q,'rgba(90,56,28,.3)',6+cgpR(i,3)*4,8+i*5,30,1);
  if(k=='bear'){for(const s of[-1,1]){D(23+s*9,14,4.6,'#3b2718');D(23+s*9,14,2.4,'#7a5434')}D(23,23,11.6,'#3b2718');D(23,27,6.4,'#8c6440');D(23,25,2.4,'#1c120c');spR(q,'#1c120c',22.4,27,1.2,4);for(const s of[-1,1])D(23+s*4.6,19.4,1.5,'#120c08')}
  else if(k=='owl'){P([[-9,-12],[-5,-8],[5,-8],[9,-12],[10,2],[6,13],[-6,13],[-10,2]],'#54412f');for(const s of[-1,1]){D(23+s*4.4,19,4.8,'#e8dcbc');D(23+s*4.4,19,2.6,'#d08a2a');D(23+s*4.4,19,1.4,'#120c08')}P([[-1.6,-2],[1.6,-2],[0,3]],'#d89a3a');for(let i=0;i<3;i++)spR(q,'#8a7050',17+i*4,28+(i%2)*2,3,2)}
  else if(k=='moose'){for(const s of[-1,1])P([[s*3,-6],[s*8,-8],[s*17,-15],[s*18,-9],[s*15,-7],[s*17,-3],[s*12,-4],[s*7,-3]],'#5c432c');P([[-5,-8],[5,-8],[6,2],[4.6,13],[0,15.4],[-4.6,13],[-6,2]],'#3f2a1a');P([[-4.6,6],[4.6,6],[4,13],[0,15],[-4,13]],'#6a4a30');for(const s of[-1,1]){D(23+s*3.2,20,1.3,'#120c08');D(23+s*2,34,1.1,'#120c08')}}
  else if(k=='eagle'){P([[-11,3],[-7,-9],[1,-13],[9,-8],[10,0],[3,1],[5,13],[-9,14]],'#efe8d6');P([[9,-5],[17,-1],[14,6],[9,1]],'#e0a030');P([[-9,8],[5,8],[6,15],[-9,15.4]],'#4a3423');D(27,17,1.8,'#120c08');spR(q,'#8a6a3a',24,14,7,1.6)}
  else if(k=='fox'){for(const s of[-1,1])P([[s*4,-7],[s*12,-15],[s*12,0]],'#b5622a');P([[-12,-4],[0,-9],[12,-4],[7,7],[0,15],[-7,7]],'#c9732f');P([[-12,-2],[-3,4],[0,14],[-6,8]],'#efe4d0');P([[12,-2],[3,4],[0,14],[6,8]],'#efe4d0');D(23,36.4,2,'#1c120c');for(const s of[-1,1])D(23+s*4.6,21.4,1.5,'#120c08')}
  else if(k=='wolf'){for(const s of[-1,1])P([[s*3,-9],[s*10,-17],[s*11,-3]],'#4e5560');P([[-12,-5],[0,-11],[12,-5],[9,5],[4,15],[-4,15],[-9,5]],'#6a7280');P([[-11,-1],[-3,3],[-3,13],[-8,6]],'#c4c8cc');P([[11,-1],[3,3],[3,13],[8,6]],'#c4c8cc');P([[-3,2],[3,2],[3.6,14],[-3.6,14]],'#8b929e');D(23,36,2.2,'#15161a');for(const s of[-1,1])D(23+s*4.8,20.4,1.5,'#e0b83a')}
  else if(k=='cross'){spR(q,'#c8322a',19,10,8,26);spR(q,'#c8322a',10,19,26,8);spR(q,'#e0554a',19,10,2,26);spR(q,'#e0554a',10,19,26,2)}});
// a flat face in map points with a picture over it: O its top left corner as it is seen, U the way of its top edge, V_ the way down (whole lengths)
const cgpQ=(P,n,col,tex,O,U,V_,o)=>Object.assign({P,n,col},tex?{tex,O,Ua:pvvMul(U,1/tex.width),Va:pvvMul(V_,1/tex.height)}:null,o);
// two slopes over the box x0..x1, y0..y1 (the walls' edges), the ridge along ax ('ns' or 'ew'), eaves he high at the walls; o: ov, og how far eaves and gables stand out, the covering, wl: the wall's look in the gable,
// bk0: 1 when its far end runs into another roof. → lists of faces, far ones first
function cgpGable(x0,y0,x1,y1,ax,he,p,o){const ns=ax=='ns',ov=o.ov??14,og=o.og??12,m=ns?(x0+x1)/2:(y0+y1)/2,hs=ns?(x1-x0)/2:(y1-y0)/2,hr=he+hs*p,hE=he-ov*p,a0=(ns?y0:x0)-(o.og0??og),a1=(ns?y1:x1)+og,l=Math.hypot(hs+ov,hr-hE),W_=Math.round(a1-a0),L_=Math.round(l),nz=(hs+ov)/l,nx=(hr-hE)/l,G=[],
  at=(u,s,h)=>ns?[m+s,u,h]:[u,m+s,h],N=(a,b)=>ns?[b,a,0]:[a,b,0],tr=o.tr||'#4a3322',S=[],T=[];
 for(const s of[-1,1]){const k=ns?(s<0?1.12:.8):(s<0?.84:1),c=pcSh(o.c,k),tx=cgpShake(W_,L_,c,Math.round(x0+y0)+s,{k:o.k,say:s>0&&!ns?o.say:''}),nn=ns?[s*nx,0,nz]:[0,s*nx,nz],e=s*(hs+ov);
  // (the picture's top left as it is seen from its own side: the west slope read from the north, the south one from the west …)
  const f=ns?s<0:s>0,A=f?a0:a1,B=f?a1:a0;S.push(cgpQ([at(a0,e,hE),at(a1,e,hE),at(a1,0,hr),at(a0,0,hr)],nn,c,tx,at(A,0,hr),ns?[0,B-A,0]:[B-A,0,0],ns?[e,0,hE-hr]:[0,e,hE-hr],{bare:1}));
  // the eave: a board with the rafters' ends on it
  const ev=o.k=='canvas'?cgpTx('val|'+W_+o.c,W_,10,(q,w,h)=>{for(let x=0,i=0;x<w;x+=11,i++){q.fillStyle=i%2?pcSh(o.c,.96):'#a5483c';q.beginPath();q.moveTo(x,0);q.lineTo(x+11,0);q.lineTo(x+11,4);q.arc(x+5.5,4,5.5,0,Math.PI);q.closePath();q.fill()}spR(q,'rgba(30,20,12,.35)',0,0,w,1)}):cgpTx('ev|'+W_+tr,W_,8,(q,w,h)=>{spR(q,pcSh(tr,.7),0,0,w,h);spR(q,pcSh(tr,1.25),0,0,w,2);for(let x=8;x<w-6;x+=22){spR(q,'#1a120d',x-1,2,8,6);spR(q,'#8a6440',x,2,6,5);spR(q,'#b08a58',x,2,6,1)}});
  T.push(cgpQ([at(a0,e,hE-ev.height),at(a1,e,hE-ev.height),at(a1,e,hE),at(a0,e,hE)],ns?[s,0,0]:[0,s,0],o.k=='canvas'?'rgba(0,0,0,0)':tr,ev,at(A,e,hE),ns?[0,B-A,0]:[B-A,0,0],[0,0,-ev.height],{bare:1}))}
 // the gable ends: the wall in the triangle, then (over it) the boards along the rakes
 const RK=[],WL=[];for(const e of[0,1]){if(!e&&o.bk0)continue;const u=e?a1:a0,uw=e?(ns?y1:x1):(ns?y0:x0),n=N(e?1:-1,0),w=hs*2,h=hr-he,tx=o.wl?cgpTx('gw|'+[Math.round(w),Math.round(h),o.wl,o.em||'',o.emh||0,e,o.win||0].join(),w,h+4,(q,W1,H1)=>{const D=(x,y,r,c)=>{q.fillStyle=c;q.beginPath();q.arc(x,y,r,0,7);q.fill()};if(o.wl[0]=='l')cgpLogs(q,W1,x0,0,H1,Math.max(3,Math.round(H1/14.6)),o.wl.slice(1),'#a39274',9);else cgpBatten(q,W1,x0,0,H1,o.wl.slice(1),4);for(let i=0;i<4;i++)cgpPoly(q,[[0,H1],[W1/2,-H1*.12+i*3],[W1/2,i*6]],'rgba(14,10,16,.08)');
     if(e&&o.em){const k=o.emh?34:40;q.drawImage(cgpEmblem(o.em),W1/2-k/2,o.emh?11:H1*.36,k,k)}else if(e&&o.win){cgpPoly(q,[[W1/2-22,H1-8],[W1/2-22,H1*.44],[W1/2,H1*.26],[W1/2+22,H1*.44],[W1/2+22,H1-8]],'#3c5a43');cgpPoly(q,[[W1/2-18,H1-12],[W1/2-18,H1*.48],[W1/2,H1*.33],[W1/2+18,H1*.48],[W1/2+18,H1-12]],'#ffc062');spR(q,'#3c5a43',W1/2-1.4,H1*.3,2.8,H1*.7);spR(q,'#3c5a43',W1/2-18,H1*.62,36,2.6)}else{spR(q,'#1c1410',W1/2-9,H1*.5,18,14);for(let i=0;i<5;i++)spR(q,'#7d5a38',W1/2-8,H1*.5+1+i*2.8,16,1.6)}}):null;
  // (which way its picture reads: seen from outside, its left is …)
  const f=ns?(e?1:-1):(e?-1:1);WL.push({e,n,F:[cgpQ([at(uw,-hs,he-3),at(uw,hs,he-3),at(uw,0,hr)],n,o.wc||'#5a3f28',tx,at(uw,-hs*f,hr),ns?[f*w,0,0]:[0,f*w,0],[0,0,-(h+3)])]});
  for(const s of[-1,1]){const P_=(k,z)=>at(u,s*(hs+ov)*(1-k),hE+(hr-hE)*k+z);RK.push({e,n,F:[{P:[P_(0,-9),P_(1,-9),P_(1,.6),P_(0,.6)],n,col:tr},{P:[P_(0,-3),P_(1,-3),P_(1,.6),P_(0,.6)],n,col:pcSh(tr,1.5)}]})}}
 return{hr,m,ns,S,T,RK,WL,a0,a1,hE,hs,ov,at}}
// painting a gable roof: walls in the gables, eaves, slopes, rakes, the ridge
function cgpGableDraw(D,G,g,c,pr){const see=e=>{const p=e.F[0].P[0];return(c.x-p[0])*e.n[0]+(c.y-p[1])*e.n[1]>0};for(const w of G.WL)if(see(w))D.list(w.F);D.list(G.T);for(const f of G.S)D.list([f]);for(const w of G.RK)if(see(w))D.list(w.F);
 const a=pr(...G.at(G.a0,0,G.hr+1)),b=pr(...G.at(G.a1,0,G.hr+1));g.lineCap='butt';for(const[w,k]of[[6.4,'#1d1511'],[4.4,'#5d4430'],[1.6,'#9a7850']]){g.strokeStyle=k;g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}}
// a stone chimney through the roof; a stove pipe with its hat
function cgpStack(x,y,w,d,h0,h1){const K=pvpKit({x,y,a:0},0),F=(a,b,s)=>foField(Math.round(a),Math.round(b),s);whBox(K,-w/2,w/2,-d/2,d/2,h0,h1,'#8d867a','#6a645c',{top:F(d,w,31),s0:F(d,h1-h0,32),s1:F(d,h1-h0,33),nt:F(w,h1-h0,34),pt:F(w,h1-h0,35)});K.layer();whBox(K,-w/2-3,w/2+3,-d/2-3,d/2+3,h1,h1+6,'#7c766b','#5e5a52',{pt:F(w+6,6,36),s0:F(d+6,6,37),s1:F(d+6,6,38)});K.layer();for(const s of[-w*.22,w*.22]){twCone(K,s,0,5.4,h1+6,4.4,h1+17,9,['#a0603f','#8a5032']);K.layer().cylAt(s,0,3.2,h1+17,h1+17.4,'#140d0b','#140d0b',8);K.layer()}return K.done(h1+18)}
function cgpPipe(x,y,h0,h1){const K=pvpKit({x,y,a:0},0);K.cylAt(0,0,8,h0,h0+3,'#4a4d55','#33353c',10).layer().cylAt(0,0,4.6,h0,h1,'#777c85','#5a5e67',9).cylAt(0,0,5.2,h0+(h1-h0)*.5,h0+(h1-h0)*.5+2,'#8a8f98','#5a5e67',9).layer();for(const s of[-3.4,3.4])K.rod([s,0,h1],[s,0,h1+4],1.2,'#4a4d55');K.layer();twCone(K,0,0,8.6,h1+4,1,h1+10,10,['#6a6e77','#565a63']);return K.done(h1+10)}
// a dormer with a lit window on a south slope: (x, y) the middle of its foot, h0 how high the slope is there, p the slope's pitch
function cgpDormer(x,y,h0,p,tc,lit){const w=17,H=30,hp=h0+H+13,bk=z=>y-(z-h0)/p,F=[],tr='#3c5a43',tx=cgpTx('dm|'+(lit?1:0),34,H,(q,W_,H_)=>{cgpBatten(q,W_,0,0,H_,'#6d4b2e',3,8);spR(q,tr,6,3,22,H_-5);spR(q,lit?'#ffc062':'#2a3444',9,6,16,H_-11);if(lit)spR(q,'#ffe6a8',12,9,10,9);spR(q,tr,16,6,2,H_-11);spR(q,tr,9,6+(H_-11)*.45,16,2)}),sk=k=>cgpShake(Math.round(y-bk(hp)+8),24,pcSh(tc,k),7);
 F.push(cgpQ([[x-w,y,h0],[x+w,y,h0],[x+w,y,h0+H],[x-w,y,h0+H]],[0,1,0],'#6d4b2e',tx,[x-w,y,h0+H],[w*2,0,0],[0,0,-H]),{P:[[x-w-3,y+.4,h0+H-1],[x+w+3,y+.4,h0+H-1],[x,y+.4,hp]],n:[0,1,0],col:'#4a3322'});
 for(const s of[-1,1]){F.push({P:[[x+s*w,y,h0],[x+s*w,y,h0+H],[x+s*w,bk(h0+H),h0+H]],n:[s,0,0],col:s<0?'#7d5a38':'#4a3322'});const l=Math.hypot(w+4,hp-h0-H+2),t=sk(s<0?1.1:.78);F.push(cgpQ([[x+s*(w+4),y+5,h0+H-2],[x,y+5,hp+1],[x,bk(hp),hp+1],[x+s*(w+4),bk(h0+H-2),h0+H-2]],[s*(hp-h0-H+3)/l,0,(w+4)/l],pcSh(tc,s<0?1.1:.78),t,s<0?[x,bk(hp),hp+1]:[x,y+5,hp+1],s<0?[0,y+5-bk(hp),0]:[0,bk(hp)-y-5,0],[s*(w+4),0,h0+H-3-hp],{bare:1}))}return F}
// ---- the parts of each building's roof, made once ----
function cgpRoofMake(r,k){const B=CGPB[k],[x0,y0,x1,y1]=B.b,f=B.rf,wl=(B.m=='log'?'l':'b')+B.c,R={k,L:[],hi:0},add=(o)=>R.L.push(o),top=h=>{R.hi=Math.max(R.hi,h)};
 const G=cgpGable(x0,y0,x1,y1,f.v,f.he,f.p,{c:f.c,k:f.k,wl,em:f.em,emh:f.por=='s'?1:0,tr:B.m=='log'?'#4a3322':pcSh(B.sh,.9),say:f.say,ov:k=='lodge'?16:14});top(G.hr);
 const porch=(P,n)=>add({g:P,n});
 if(f.por=='n')porch(cgpGable((x0+x1)/2-52,y0-38,(x0+x1)/2+52,y0+30,'ns',86,.5,{c:pcSh(f.c,1.04),k:f.k,tr:'#4a3322',ov:6,og:5}));
 add({g:G});if(f.por=='s')porch(cgpGable((x0+x1)/2-52,y1-4,(x0+x1)/2+52,y1+38,'ns',86,.5,{c:pcSh(f.c,1.04),k:f.k,tr:'#4a3322',ov:6,og:5,og0:0,bk0:1,wl:'b#7a5636'}));
 if(k=='lodge'){const hAt=y=>f.he+(y1-y)*f.p;
  // the porch's own low roof along the front, either side of the big gable over the steps
  const py0=y1-2,py1=y1+74,h0=99,h1=86,l=Math.hypot(py1-py0,h0-h1),c=pcSh(f.c,1.05);for(const[a,b]of[[x0-10,1612],[1828,x1+10]]){const tx=cgpShake(Math.round(b-a),Math.round(l),c,a&63,{}),ev=cgpTx('pe|'+Math.round(b-a),b-a,7,(q,w,h)=>{spR(q,'#4a3322',0,0,w,h);spR(q,'#7a5a3a',0,0,w,1.6);for(let x=9;x<w-6;x+=24){spR(q,'#1a120d',x-1,2,8,5);spR(q,'#96704a',x,2,6,4)}});
   add({f:[cgpQ([[a,py0,h0],[b,py0,h0],[b,py1,h1],[a,py1,h1]],[0,(h0-h1)/l,(py1-py0)/l],c,tx,[a,py0,h0],[b-a,0,0],[0,py1-py0,h1-h0],{bare:1})]});add({f:[cgpQ([[a,py1,h1-7],[b,py1,h1-7],[b,py1,h1],[a,py1,h1]],[0,1,0],'#4a3322',ev,[a,py1,h1],[b-a,0,0],[0,0,-7]),{P:[[a,py0,h0-7],[a,py1,h1-7],[a,py1,h1],[a,py0,h0]],n:[-1,0,0],col:'#5a3f2a'},{P:[[b,py1,h1-7],[b,py0,h0-7],[b,py0,h0],[b,py1,h1]],n:[1,0,0],col:'#3a281a'}]})}
  // dormers with light in them, the big gable with its truss, the camp's name and a pair of antlers
  for(const[x,lt]of[[1540,1],[1930,1],[2070,0]])add({f:cgpDormer(x,y1-64,hAt(y1-64),f.p,f.c,lt)});
  const gx=1720,gw=104,gy=y1+80,he=100,p=.62,hr=he+gw*p,bk=z=>y1-(z-f.he)/f.p,ov=12,hE=he-ov*p,ls=Math.hypot(gw+ov,hr-hE);top(hr);
  const tr=cgpTx('truss',gw*2,Math.round(hr-he)+16,(q,w,h)=>{const m=w/2,H1=h-16;cgpBatten(q,w,0,0,H1,'#7c5736',5,13);for(let i=0;i<3;i++)cgpPoly(q,[[0,H1],[m,0],[m,8+i*5],[14+i*9,H1]],'rgba(14,10,16,.13)');
    // king post, struts
    for(const[a,b,z]of[[[m,2],[m,H1],10],[[m,H1-6],[m*.42,H1*.56],7],[[m,H1-6],[m*1.58,H1*.56],7]]){q.lineCap='butt';q.strokeStyle='#1c130d';q.lineWidth=z+2.4;q.beginPath();q.moveTo(...a);q.lineTo(...b);q.stroke();q.strokeStyle='#6d4a2c';q.lineWidth=z;q.stroke();q.strokeStyle='#94704a';q.lineWidth=2;q.beginPath();q.moveTo(a[0]-2,a[1]);q.lineTo(b[0]-2,b[1]);q.stroke()}
    // the antlers on their board
    kpCirc(q,'#1c130d',m,H1*.52,12);kpCirc(q,'#8a5f38',m,H1*.52,10.6);kpCirc(q,'#5a3c22',m,H1*.52,7);q.lineCap='round';for(const s of[-1,1]){const A=(L,c,z)=>{q.strokeStyle=c;q.lineWidth=z;q.beginPath();L.forEach((p,i)=>i?q.lineTo(m+s*p[0],H1*.52+p[1]):q.moveTo(m+s*p[0],H1*.52+p[1]));q.stroke()};for(const[c,z]of[['#1c130d',5],['#e6d9b8',3]]){A([[3,-3],[11,-8],[20,-9],[29,-17],[33,-27]],c,z);A([[12,-8],[15,-20]],c,z);A([[20,-9],[24,-22]],c,z);A([[28,-16],[38,-18]],c,z)}}
    // the beam with the camp's name
    spR(q,'#1c130d',0,H1,w,16);spR(q,'#5d3f26',0,H1+1,w,14);spR(q,'#86613c',0,H1+1,w,2);for(const[d,c]of[[1,'#1c130d'],[0,'#f0dca8']])spPix(q,'CAMP ZOMBDASH',m+d,H1+3+d,c,2,'c')});
  add({f:[-1,1].map(s=>{const c=pcSh(f.c,s<0?1.14:.82),e=gx+s*(gw+ov),yb=bk(hr),ye=Math.min(y1+14,bk(hE)),t=cgpShake(Math.round(gy+10-yb),Math.round(ls),c,s+40,{});return cgpQ([[e,ye,hE],[e,gy+10,hE],[gx,gy+10,hr],[gx,yb,hr]],[s*(hr-hE)/ls,0,(gw+ov)/ls],c,t,s<0?[gx,yb,hr]:[gx,gy+10,hr],[0,(gy+10-yb)*(s<0?1:-1),0],[s*(gw+ov),0,hE-hr],{bare:1})})});
  add({f:[cgpQ([[gx-gw,gy,he-15],[gx+gw,gy,he-15],[gx+gw,gy,he],[gx,gy,hr],[gx-gw,gy,he]],[0,1,0],'#7c5736',tr,[gx-gw,gy,hr],[gw*2,0,0],[0,0,-(hr-he+16)])]});
  add({f:[-1,1].flatMap(s=>{const P_=(k,z)=>[gx+s*(gw+ov)*(1-k),gy+10,hE+(hr-hE)*k+z];return[{P:[P_(0,-10),P_(1,-10),P_(1,.8),P_(0,.8)],n:[0,1,0],col:'#3f5c48'},{P:[P_(0,-3),P_(1,-3),P_(1,.8),P_(0,.8)],n:[0,1,0],col:'#6b8a70'},{P:[[gx+s*(gw+ov),Math.min(y1+14,bk(hE)),hE-8],[gx+s*(gw+ov),gy+10,hE-8],[gx+s*(gw+ov),gy+10,hE],[gx+s*(gw+ov),Math.min(y1+14,bk(hE)),hE]],n:[s,0,0],col:'#3f5c48'}]}),ln:[[gx,bk(hr),hr+1],[gx,gy+11,hr+1]]});
  const S=cgpStack(1530,404,50,32,96,252);R.st={x:1530,y:400,h:272};add({m:S});top(272);add({m:cgpPipe(2064,428,hAt(806)-20+Math.min(428-374,806-428)*f.p,226)});top(238)}
 if(k=='bear'||k=='eagle'||k=='wolf'){const x=x0+58,h=f.he+58*f.p;add({m:cgpPipe(x,y0+52,h-3,h+40)});top(h+52)}
 if(k=='trade'){// the little roof over its door, west
  const c=pcSh(f.c,1.08),hx=x0-52,ya=1926,yb=2034,h0=100,h1=86,l=Math.hypot(54,h0-h1),tx=cgpShake(yb-ya,Math.round(l),c,9,{k:'tin'}),ev=cgpTx('te|',yb-ya,6,(q,w,h)=>{spR(q,'#4a3322',0,0,w,h);spR(q,'#7a5a3a',0,0,w,1.4)});add({f:[cgpQ([[hx,ya,h1],[hx,yb,h1],[x0+2,yb,h0],[x0+2,ya,h0]],[-(h0-h1)/l,0,54/l],c,tx,[x0+2,ya,h0],[0,yb-ya,0],[-54,0,h1-h0],{bare:1})]});add({f:[cgpQ([[hx,ya,h1-6],[hx,yb,h1-6],[hx,yb,h1],[hx,ya,h1]],[-1,0,0],'#4a3322',ev,[hx,ya,h1],[0,yb-ya,0],[0,0,-6]),{P:[[x0+2,yb,h0-6],[hx,yb,h1-6],[hx,yb,h1],[x0+2,yb,h0]],n:[0,1,0],col:'#5a3f2a'}]});
  add({m:cgpPipe(x1-58,y0+46,f.he+46*f.p-3,f.he+46*f.p+38)})}
 R.box=[x0-34,y0-60,x1+34,y1+(k=='lodge'?110:60)];return R}
function cgpRoofPaint(q,R,c,Z,pr){const D=pvvPainter(q,c,Z,pr);for(const o of R.L){if(o.g)cgpGableDraw(D,o.g,q,c,pr);else if(o.m)o.m.draw(q,c,Z,pr);else D.list(o.f);if(o.ln){const a=pr(...o.ln[0]),b=pr(...o.ln[1]);for(const[w,k]of[[6.4,'#1d1511'],[4.4,'#5d4430'],[1.6,'#9a7850']]){q.strokeStyle=k;q.lineWidth=w;q.beginPath();q.moveTo(a[0],a[1]);q.lineTo(b[0],b[1]);q.stroke()}}}}
function cgpRoofBox(R,pr){const b=R.box;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const x of[b[0],b[2]])for(const y of[b[1],b[3]])for(const h of[70,R.hi+4]){const p=pr(x,y,h);x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}return[x0,y0,x1,y1]}
function cgpRoofDraw(g,r,c,Z,sc,pr){const R=r.cg,B=cgpRoofBox(R,pr);if(B[2]<cam.x||B[0]>cam.x+W||B[3]<cam.y||B[1]>cam.y+pvViewH())return;if(HS.PV&&HS.PV.z||typeof smPic!='function'){cgpRoofPaint(g,R,c,Z,pr);return}smPic(R,g,c,B,84,Math.min(R.hi,210),q=>cgpRoofPaint(q,R,c,Z,pr))}

// A roof is there or it is not: it lifts as a player comes near (nearer than the first number) and comes down again behind them (beyond the second), in a third of a second; half see-through all the way up to the
// house, as the other maps' roofs go, rooms and shingles would lie over each other. North of a house its roof covers more ground: earlier there. Behind the menus they stay on.
const CGPFD={lodge:[84,112],near:[56,84],north:[92,120],sp:3.4};
{const f0=pvFade;pvFade=function(V){f0(V);if(!cgpIs()||V!==HS.PV)return;const mn=mode=='menu'||mode=='lobby'||!P,t=cgpT(),dt=V._cgf?Math.min(.1,Math.max(0,t-V._cgf)):9;V._cgf=t;let on=0;for(const r of V.R){if(!r.cg)continue;on=1;let up=0,dn=1;if(!mn)for(const p of PL){if(p.dead)continue;const d=r.F.d(p.x,p.y),L=p.y<r.F.y0?CGPFD.north:r.k=='lodge'?CGPFD.lodge:CGPFD.near;if(d<L[0])up=1;if(d<L[1])dn=0}if(up)r._up=1;else if(dn)r._up=0;const to=r._up?0:1;r.a=r._ca==null?to:r._ca+cl(to-r._ca,-dt*CGPFD.sp,dt*CGPFD.sp);r._ca=r.a}if(on)for(const q of V.LT)q.q.i=q.i*(1-q.r.a)}}

// ================= smoke, owls =================
function cgpOwls(V,d){return d.obj.filter(o=>o.fx=='owl').map(o=>{let b=null,bd=1e9;V.T.forEach(t=>{if(!CGPFIR[t.o.k]||t.o.k=='fpine')return;const e=Math.hypot(t.o.x-o.x,t.o.y-o.y)+(t.cgd||0)*40;if(e<bd){bd=e;b=t}});return b&&{o,t:b,ph:cmR(o,0,75)}}).filter(Boolean)}
function cgpOwlDraw(g,V,t,glow){for(const w of V.CGO||[]){const T=w.t,q=T.cx!=null&&T.sp&&T.sp.sp;if(!q||T.o.x<cam.x-60||T.o.x>cam.x+W+60||T.o.y<cam.y-20||T.o.y>cam.y+H+140)continue;const x=Math.round(T.cx+q.width/2+4),y=Math.round(T.cy+q.height*.6),shut=((t+w.ph*9)%4.3)<.16;if(!glow){g.globalAlpha=T.see?.4:1;g.drawImage(foOwlPic(),x-7,y-8);g.globalAlpha=1}else if(!shut){g.drawImage(tpGlowPic('#ffb63a'),x-10,y-11,16,16);g.drawImage(tpGlowPic('#ffb63a'),x-5,y-11,16,16);g.fillStyle='#ffd257';g.fillRect(x-3,y-4,2,2);g.fillRect(x+2,y-4,2,2)}}}
{const T=CMFXI.owl,t0=T.top;T.top=(o,t)=>{if(!cgpIs()||typeof document=='undefined'||!hwCan())return t0(o,t);if(typeof mode=='undefined'||mode!='play')return;const S_=efSt(o);if(!S_.n)S_.n=t+3+cmR(o,0,75)*8;if(t>=S_.n){S_.n=t+10+cmR(o,Math.floor(t),76)*8;if(typeof sfx=='function')sfx('owl',o.x,o.y,.55)}}}   // (here only its hoot; it sits in its tree, cgpOwlDraw)

// ================= the light of the evening =================
// Dusk is a little cooler here than the game's own (whose rose turned the green of the woods brown), and over the lake in the west the last of the sun still glows: it lies on the ground, on the walls that
// look west and on the roofs, less and less toward the east. The lamps, fires and windows are warm in it, on the standing walls too (as on the Mansion's, mnFaceLamps).
const CGPDK={mul:'#9c8a9c',west:[255,142,74],wa:.36,wx:1900};
const cgpWest=x=>Math.max(0,1-Math.max(0,x)/CGPDK.wx)**1.3;
{const f0=cmLightPaint;cmLightPaint=function(G,lt,...a){const P_=lt&&lt.t=='dusk'&&typeof HS!='undefined'&&HS&&HS.CM===CGPID?CMLTI.dusk:null;if(!P_)return f0(G,lt,...a);const m=P_.mul;P_.mul=CGPDK.mul;try{return f0(G,lt,...a)}finally{P_.mul=m}}}
function cgpWallLight(q,k,amb,t){const V=HS.PV,pr=V.PR;if(!V.FS||!pr)return;const x0=cam.x-8,y0=cam.y-8,w=W+16,h=pvViewH()+16,[wr,wg,wb]=CGPDK.west,now=new Map();
 const poly=L=>{q.beginPath();q.moveTo(L[0][0],L[0][1]);for(let i=1;i<L.length;i++)q.lineTo(L[i][0],L[i][1]);q.closePath()},warm=a=>'rgba('+wr+','+wg+','+wb+','+a.toFixed(3)+')';
 // the glow in the west over the ground
 if(x0<CGPDK.wx){const gr=q.createLinearGradient(0,0,CGPDK.wx,0);for(const z of[0,.25,.5,.75,1])gr.addColorStop(z,warm(CGPDK.wa*(1-z)**1.3));q.globalCompositeOperation='lighter';q.globalAlpha=1;q.fillStyle=gr;q.fillRect(x0,y0,w,h);q.globalCompositeOperation='source-over'}
 const lit=(s,P,lo,hi,t0,H_,al)=>{q.globalCompositeOperation='lighter';for(const e of mnFaceLamps(V,s)){const l=e.l;if(l.i<=0||l._str)continue;let n=now.get(l);if(n==null)now.set(l,n=cmLtNow(l,t,0));if(n<=0)continue;const r=l.r*(l.f=='flk'||l.f=='fire'?.9+.1*n:1);if(e.d>=r)continue;const R=Math.sqrt(r*r-e.d*e.d),A=Math.min(1,k*l.i*n*1.3),C=l._rgb||(l._rgb=cmLtRGB(l.c).map(x=>Math.round(x+(255-x)*.45))),c='rgba('+C[0]+','+C[1]+','+C[2]+',';
    const u=cl(e.u,lo,hi),O=P(u,0),X1=P(u+1,Math.min(90,e.h)),X0=P(u,Math.min(90,e.h)),U=P(u,100),gr=q.createRadialGradient(e.u-u,e.h,0,e.u-u,e.h,R);for(const z of[0,.2,.4,.6,.8,1])gr.addColorStop(z,c+Math.max(0,A*(1-Math.sqrt(e.d*e.d+z*z*R*R)/r)).toFixed(3)+')');
    for(const[a,b]of e.iv){if(e.h-R>H_||e.h+R<t0)continue;poly([P(a,t0),P(b,t0),P(b,H_),P(a,H_)]);q.save();q.transform(X1[0]-X0[0],X1[1]-X0[1],(U[0]-O[0])/100,(U[1]-O[1])/100,O[0],O[1]);q.globalAlpha=al;q.fillStyle=gr;q.fill();q.restore()}}q.globalCompositeOperation='source-over'};
 const glow=(pts,a,al)=>{if(!(a>.004))return;poly(pts);q.globalCompositeOperation='lighter';q.globalAlpha=al;q.fillStyle=warm(a);q.fill();q.globalCompositeOperation='source-over'};
 // (faces of one see-through are laid in one path: the evening's own light under all of them, then the west's glow by which way they look and how far east they stand)
 const G0=new Map(),G1=new Map(),put=(M,k,Q)=>{const L=M.get(k);L?L.push(Q):M.set(k,[Q])},seen=Q=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of Q){if(p[0]<a)a=p[0];if(p[0]>c)c=p[0];if(p[1]<b)b=p[1];if(p[1]>d)d=p[1]}return c>x0&&a<x0+w&&d>y0&&b<y0+h},lamp=[];
 for(const f of V.FS){const w=f.w;if(PVTHRU.has(w.s))continue;const rf=w.rf,dn=rf&&!rf.nv?rf.a:0,s=f.s;if(dn>=.999&&!(s&&s.out))continue;const al=w.al==null?1:Math.round(w.al*20)/20;if(al<.05)continue;const we=cgpWest((w.x0+w.x1)/2);
  if(f.cap){const Q=[pr(w.x0,w.y0,w.H),pr(w.x1,w.y0,w.H),pr(w.x1,w.y1,w.H),pr(w.x0,w.y1,w.H)];if(!seen(Q))continue;put(G0,al,Q);const g_=Math.round(CGPDK.wa*we*40)/40;if(g_>0)put(G1,al+'|'+g_,Q);continue}
  const hz=Math.abs(s.bx-s.ax)>=Math.abs(s.by-s.ay),t0=w.walk?.8*w.H:0,P=(u,z)=>hz?pr(u,s.ay,z):pr(s.ax,u,z),lo=hz?s.ax:s.ay,hi=hz?s.bx:s.by,Q=[P(lo,t0),P(hi,t0),P(hi,w.H),P(lo,w.H)];if(!seen(Q))continue;put(G0,al,Q);
  if(s.out){const g_=Math.round((s.nx<0?.16+CGPDK.wa*1.5*we:s.ny>0?.05+CGPDK.wa*.7*we:CGPDK.wa*.3*we)*40)/40;if(g_>0)put(G1,al+'|'+g_,Q)}lamp.push([f,s,P,lo,hi,t0,w,al])}
 const run=L=>{q.beginPath();for(const Q of L){q.moveTo(Q[0][0],Q[0][1]);for(let i=1;i<Q.length;i++)q.lineTo(Q[i][0],Q[i][1]);q.closePath()}};for(const[al,L]of G0){run(L);q.globalAlpha=al;q.fillStyle=amb;q.fill()}q.globalCompositeOperation='lighter';for(const[k_,L]of G1){const[al,g_]=k_.split('|');run(L);q.globalAlpha=+al;q.fillStyle=warm(+g_);q.fill()}q.globalCompositeOperation='source-over';
 for(const[f,s,P,lo,hi,t0,w,al]of lamp){if(k>.02&&al>.2)lit(s,P,lo,hi,t0,w.H,al);
  if(s._cg&&s._cg.lit){q.globalAlpha=al;for(const e of s._cg.lit){const m=e.m,h0=CGPW.h0,h1=CGPW.h1;poly([P(m-CGPW.hw,h0),P(m+CGPW.hw,h0),P(m+CGPW.hw,h1),P(m-CGPW.hw,h1)]);q.fillStyle=e.bd?'#c9a274':'#fff0d2';q.fill()}}}
 // the roofs lie in the evening's own light, not in that of the rooms and lamps under their picture
 for(const r of V.R.concat(V.CGT||[])){const R=r.cg;if(!R||!(r.a>.01))continue;const b=cgpRoofBox(R,pr);if(b[2]<x0||b[0]>x0+w||b[3]<y0||b[1]>y0+h)continue;for(const o of R.L){const S=o.g?o.g.S.concat(o.g.WL.filter(e=>(cgpEye().y-e.F[0].P[0][1])*e.n[1]+(cgpEye().x-e.F[0].P[0][0])*e.n[0]>0).map(e=>e.F[0])):o.f||[];for(const f of S){const Q=f.P.map(p=>pr(p[0],p[1],p[2]));poly(Q);q.globalAlpha=r.a;q.fillStyle=amb;q.fill();const we=cgpWest(f.P[0][0]);glow(Q,f.n[0]<-.1?.13+CGPDK.wa*1.3*we:f.n[0]>.1?CGPDK.wa*.35*we:.04+CGPDK.wa*.9*we,r.a)}}}
 q.globalAlpha=1}
CMLWALL[CGPID]=cgpWallLight;
// what glows by itself once the evening is laid over the world: lamps (hidden by the walls before them, mnGlow), lit windows, lit faces, the owls' eyes, bulbs (CGPGL: the other modules put theirs in)
const CGPGL=[];
function cgpWinGlow(V,t){const pr=V.PR;if(!pr||!V.FS)return;X.save();X.globalCompositeOperation='lighter';for(const f of V.FS){const s=f.s;if(!s||!s.out||!s._cg||!s._cg.lit)continue;let al=f.w.al==null?1:f.w.al;if(al<.3)continue;const hz=Math.abs(s.bx-s.ax)>=Math.abs(s.by-s.ay);if(hz&&s.ny>0&&s.ay>790&&s.ay<820&&s.ax>1450&&s.bx<2170&&V.CGLO)al*=1-V.CGLO.a;   // (the lodge's front windows lie under its porch roof)
 if(al<.05)continue;for(const e of s._cg.lit){const p=hz?pr(e.m,s.ay,56):pr(s.ax,e.m,56);if(p[0]<cam.x-70||p[0]>cam.x+W+70||p[1]<cam.y-60||p[1]>cam.y+H+60)continue;const r=e.bd?26:44;X.globalAlpha=(e.bd?.16:.3)*al;X.drawImage(tpGlowPic('#ffb45a'),p[0]-r,p[1]-r*.9,r*2,r*1.8)}}X.restore()}
{const g0=dpGlow;dpGlow=function(){if(!cgpIs()||!hwCan())return g0();const V=HS.PV;if(V.z||!HS.LT||!X||!X.drawImage)return;try{mnGlow();const t=cgpT();cgpWinGlow(V,t);X.save();X.globalCompositeOperation='lighter';X.globalAlpha=.8;cgpOwlDraw(X,V,t,1);X.restore();{const pr=pkmEye().pr;for(const[a,L]of V.CGTL||[]){const T=(V.CGT||[]).find(e=>e.cg===a._cgr),k=.8*(1-.8*(T?T.a:0));X.save();X.globalCompositeOperation='lighter';X.globalAlpha=k;for(const[x,y,h,c,r]of L){const p=pr(x,y,h);X.drawImage(tpGlowPic(c),p[0]-r,p[1]-r,r*2,r*2)}X.restore()}}
  for(const f of CGPGL)f(V,t)}catch(e){cgpErr.length<20&&cgpErr.push('glow: '+e.message)}}}
// after the trees and the roofs: the smoke, the owls
{const d0=pvDraw;pvDraw=function(){d0();const V=cgpIs()?HS.PV:null;if(!V||V.z||!V.CGS||!X||!X.drawImage||!hwCan())return;const t=cgpT();X.save();try{cgpOwlDraw(X,V,t,0);cgpStrings(V);foSmoke(X,{FOS:V.CGS},t)}catch(e){cgpErr.length<20&&cgpErr.push('smoke: '+e.message)}finally{X.restore()}}}
{const d0=pvDrawLo;pvDrawLo=function(){if(cgpIs()&&typeof smFrame=='function'&&!(HS.PV.z)){smFrame();PVCN.v=Math.max(0,typeof PL!='undefined'&&P?PL.indexOf(P):0)}d0()}}

// ================= putting it together =================
const CGPMKS=[];   // what the other two modules do when the map is made: f(V, d)
{const m0=pvMake;pvMake=function(d){const V=m0(d);if(V&&d&&d.id===CGPID&&hwCan())try{cgpMake(V,d)}catch(e){cgpErr.push('make: '+e.message)}return V}}
function cgpMake(V,d){V.FN=(V.FN||[]).concat(cgpEdge(d));cgpDeep(V,d);V.CGO=cgpOwls(V,d);
 for(const r of V.R){const k=cgpBAt((r.F.x0+r.F.x1)/2,(r.F.y0+r.F.y1)/2);if(!k||r.op||r.nv)continue;r.cg=cgpRoofMake(r,k);r.k=k;r.faces=[];r.E=[];r.HP=[];r.tex={cv:null};r.dr=cgpRoofDraw;r.bb=[r.F.x0-30,r.F.y0-40,r.F.x1+30,r.F.y1+110]}
 for(const f of V.FD||[]){if(f.dr===sdDoorDraw)f.dr=cgpDoorDraw;if(f.bar&&f.r&&!f.r.F.in(f.mx,f.my,0))f.r=null}
 // smoke: out of the lodge's chimney (as long as its roof is there), up from the fires
 V.CGS=foSmokeAt(V,d).filter(s=>s.h>0);const L=V.CGLO=V.R.find(r=>r.k=='lodge');if(L)V.CGS.push({k:'ch',x:L.cg.st.x,y:L.cg.st.y,h:L.cg.st.h,s:5,r:{get a(){return 1-L.a}}});
 for(const f of CGPMKS)f(V,d);
 V.CGTL=[];for(const a of(d.areas||[]).filter(a=>a.a=='tent'))for(const m of V.PP)if(m.v3&&m.v3.lamps&&m.x+m.w/2>a.x&&m.x+m.w/2<a.x+a.w&&m.y+m.h/2>a.y&&m.y+m.h/2<a.y+a.h){V.CGTL.push([a,m.v3.lamps]);m.v3.lamps=null}
 for(const m of V.PP.slice()){foFew(m.v3);if(m.v3&&m.v3.fx)V.PP.push(foMover(m))}
 // how high each lamp's flame is, for its light on the walls (mnLampH)
 const H_={lampost:86,campring:16,bfplace:20,lantern:20,mtable:38};if(HS.LT)for(const l of HS.LT.L){l.ng=1;l._str=l.c=='#ffd88a'&&Math.round(l.r)==60;l._h=l.rect?74:14;for(const o of d.obj){const e=o.fx=='fire'?16:H_[o.k];if(e&&Math.hypot(o.x-l.x,o.y-l.y)<34){l._h=e;break}}}}
