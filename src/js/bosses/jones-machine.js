//# bosses/jones-machine.js — Betsy, Farmer Jones's combine harvester: her model (built once, drawn every frame where she stands, turned her way), and how she drives: a heavy machine that turns with its back wheels, cuts the corn, and never drives through anything solid (Dec 23, 2026)
// Her own space: s forward from the middle of her front axle, t to her right, h up. She is 100 long before and behind it; the header is 184 wide, the body 92. She is painted with what was left of the barn's paint.
// The parts are models of their own, put in order each time by where they are seen from (jnfBetsy): the header before or behind the body, the wheels on the near side over it, the cab over the tank or under it.
const JNFMC={r:'#a63f2f',rd:'#7d2d23',rl:'#c0604a',cr:'#ece2c8',cd:'#c6ba9a',st:'#9298a0',sd:'#5d626b',dk:'#34323b',ye:'#dcae3e',yd:'#a57f2a',wd:'#201d22'};
const JNFMP=6;   // how many pictures of the reel make one bat's way to the next
let JNFMM=null;   // her parts: {U: under, B: body, T: tank, E: engine, C: cab, F: feeder, S: header's pan, G: its back, D: [left, right] dividers, R: the reel's pictures, W: [left, right] front wheels, w: a back wheel, A: the auger, L: ladder}
const jnfMRust=(q,w,h,n,sd)=>{for(let i=0;i<n;i++){const x=cmH(i,sd,9601)*w,y=cmH(i,sd,9602)*h,r=cmH(i,sd,9603);spR(q,r<.5?'rgba(92,40,20,.5)':'rgba(150,86,48,.45)',x,y,2+r*7,1.4+r*3);if(r>.7)spR(q,'rgba(92,40,20,.35)',x+1,y+2,1.4,5+r*7)}};
// the long sides: red with the barn's white trim, her name, panel lines, louvres, rust
const jnfMSide=fl=>jnfTx('mside'+fl,104,40,(q,w,h)=>{const C=JNFMC;spR(q,C.r,0,0,w,h);spR(q,C.rl,0,0,w,4);spR(q,'rgba(20,8,8,.3)',0,h-7,w,7);for(const x of[30,31+38,w-1])spR(q,'rgba(30,8,8,.45)',x,0,1.4,h);const T=C.cr,X0=fl?w-29:1,X1=X0+28;q.strokeStyle=T;q.lineWidth=3.4;q.beginPath();q.moveTo(X0+3,5);q.lineTo(X1-3,h-6);q.moveTo(X1-3,5);q.lineTo(X0+3,h-6);q.stroke();for(const[a,b,c,d]of[[X0,2,28,3],[X0,h-6,28,3],[X0,2,3,h-5],[X1-3,2,3,h-5]])spR(q,T,a,b,c,d);cgpAbc(q,'BETSY',fl?37:67,11,T,{k:2,ky:2.4,b:1,sh:'rgba(40,10,10,.6)'});jnfMRust(q,w,h,26,fl+3)});
// the cab's panes: evening light on them, and him in there
const jnfMPane=(k,w,h)=>jnfTx('mpane'+k,w,h,(q,W_,H_)=>{const C=JNFMC;spR(q,'#5d7c84',0,0,W_,H_);spR(q,'#7d9c9e',0,0,W_,H_*.4);spR(q,'#e0b48a',0,0,W_,H_*.16);const m=W_/2+(k=='l'?4:k=='r'?-4:0),y=H_*.34;// straw hat, face, whiskers, checked shirt
 spR(q,'#7c2f2a',m-11,y+17,22,H_);for(let i=0;i<4;i++)spR(q,'rgba(240,210,170,.35)',m-10+i*6,y+17,1.6,H_);if(k!='b'){spR(q,'#d8a47c',m-6.5,y+3,13,13);spR(q,'#b9b2a6',m-7,y+10,14,7);spR(q,'#d8a47c',m-3,y+10,6,2);if(k=='f'){spR(q,'#1c1512',m-4.5,y+6,2.4,2.4);spR(q,'#1c1512',m+2.1,y+6,2.4,2.4)}}else spR(q,'#a9a298',m-6,y+4,12,11);spR(q,'#c79b4a',m-12,y+.4,24,3.4);spR(q,'#dbb463',m-7,y-5.6,14,6.4);spR(q,'#7c2f2a',m-7,y-1,14,1.8);
 q.fillStyle='rgba(255,240,210,.2)';q.beginPath();q.moveTo(W_*.12,0);q.lineTo(W_*.34,0);q.lineTo(W_*.1,H_);q.lineTo(0,H_);q.lineTo(0,H_*.4);q.fill();for(const[a,b,c,d]of[[0,0,W_,3],[0,H_-6,W_,6],[0,0,3,H_],[W_-3,0,3,H_]])spR(q,C.cr,a,b,c,d);if(k=='f')spR(q,'#2a2a30',W_*.62,H_*.5,1.2,H_*.4)});
function jnfBetsyParts(){const C=JNFMC,kit=()=>pvpKit({x:0,y:0,a:0},0),M={};
 {const K=kit();K.box(-94,34,-21,21,13,25,C.dk,'#2a2830');K.layer();K.rod([-74,-28,15],[-74,28,15],6,'#2a2a30').rod([2,-38,27],[2,38,27],9,'#2a2a30');M.U=K.done(26)}
 // the front wheels: big, with lugs
 M.W=[-1,1].map(sg=>{const K=kit(),t0=sg<0?-54:33;whWheel(K,2,t0,t0+21,27,27,sg,C.wd,C.cr,18);const{W3,V3}=K.Fr;for(let i=0;i<18;i++){const a=i/18*6.2832,c=Math.cos(a)*27.6,s=Math.sin(a)*27.6;K.F.push({P:[W3(2+c-1.5*Math.sin(a),t0+1,27+s+1.5*Math.cos(a)),W3(2+c-1.5*Math.sin(a),t0+20,27+s+1.5*Math.cos(a)),W3(2+c+1.5*Math.sin(a),t0+20,27+s-1.5*Math.cos(a)),W3(2+c+1.5*Math.sin(a),t0+1,27+s-1.5*Math.cos(a))],n:V3(Math.cos(a),0,Math.sin(a)),col:'#3a363d'})}K.F.push({P:Array.from({length:12},(_,i)=>W3(2+Math.cos(i*.5236)*7,sg<0?t0-1:t0+22,27+Math.sin(i*.5236)*7)),n:V3(0,sg,0),col:C.rd});return K.done(54)});
 {const K=kit();whWheel(K,0,-6,6,15,15,1,C.wd,C.cr,14);whWheel(K,0,-6,6,15,15,-1,C.wd,C.cr,14);M.w=K.done(30)}
 // the body: the long box with her name, the hood at the back, straw hanging out under it
 {const K=kit();const s0=jnfMSide(0),s1=jnfMSide(1),bk=jnfTx('mback',66,30,(q,w,h)=>{spR(q,C.r,0,0,w,h);spR(q,C.dk,8,6,w-16,16);for(let y=8;y<21;y+=3)spR(q,'#17151b',8,y,w-16,1.2);spR(q,C.cr,0,h-4,w,4);q.fillStyle='#e8782a';q.beginPath();q.moveTo(w/2,1);q.lineTo(w/2+8,14);q.lineTo(w/2-8,14);q.fill();q.fillStyle='#b23424';q.beginPath();q.moveTo(w/2,5);q.lineTo(w/2+4,12);q.lineTo(w/2-4,12);q.fill();jnfMRust(q,w,h,9,8)});
  K.box(-86,18,-33,33,23,62,C.rl,C.r,{pt:s1,nt:s0,end:bk});K.layer();K.slab([[-104,26],[-86,23],[-86,62],[-98,54]],-30,30,C.rl,C.r);K.layer();for(let i=0;i<13;i++)K.rod([-103,-26+i*4.3,27],[-108-(i*7%5),-26+i*4.3+(i%3-1)*2,10+(i*5%7)],1.6,i%2?'#d9b85f':'#b8953f');K.layer();
  for(const t of[-33.6,33.6])for(const[a,b]of[[-60,30],[-22,30]])K.box(a,a+16,t-.6,t+.6,30,40,C.sd,C.sd);M.B=K.done(62)}
 // the grain tank: boards that lean outward, full of corn
 {const K=kit(),{W3,V3}=K.Fr,q=(P,n,c)=>K.F.push({P,n,col:c}),a0=-46,a1=4,b=30,A0=-52,A1=8,B=37,h0=62,h1=82;K.box(a0,a1,-b,b,60,63,C.rd,C.rd);K.layer();
  q([W3(a0,b,h0),W3(a1,b,h0),W3(A1,B,h1),W3(A0,B,h1)],V3(0,.94,-.3),C.r);q([W3(a1,-b,h0),W3(a0,-b,h0),W3(A0,-B,h1),W3(A1,-B,h1)],V3(0,-.94,-.3),C.r);q([W3(a1,b,h0),W3(a1,-b,h0),W3(A1,-B,h1),W3(A1,B,h1)],V3(.95,0,-.28),C.r);q([W3(a0,-b,h0),W3(a0,b,h0),W3(A0,B,h1),W3(A0,-B,h1)],V3(-.95,0,-.28),C.r);K.layer();
  // inside, and the heap
  q([W3(a0,b,h0+4),W3(a1,b,h0+4),W3(A1,B,h1),W3(A0,B,h1)].reverse(),V3(0,-.94,.3),C.rd);q([W3(a1,-b,h0+4),W3(a0,-b,h0+4),W3(A0,-B,h1),W3(A1,-B,h1)].reverse(),V3(0,.94,.3),C.rl);q([W3(a1,b,h0+4),W3(a1,-b,h0+4),W3(A1,-B,h1),W3(A1,B,h1)].reverse(),V3(-.95,0,.28),C.rd);q([W3(a0,-b,h0+4),W3(a0,b,h0+4),W3(A0,B,h1),W3(A0,-B,h1)].reverse(),V3(.95,0,.28),C.rl);K.layer();
  const gr=jnfTx('mgrain',60,72,(g,w,h)=>{spR(g,'#c9962e',0,0,w,h);for(let i=0;i<900;i++){const u=cmH(i,1,9611);spR(g,u<.3?'#a87820':u<.7?'#e2b440':'#f4d06a',cmH(i,2,9611)*w,cmH(i,3,9611)*h,2,1.4)}});
  const P=[[-49,-33.5],[5,-33.5],[5,33.5],[-49,33.5]],top=[[-34,-15],[-8,-15],[-8,15],[-34,15]];K.F.push({P:P.map(p=>W3(p[0],p[1],77)),n:[0,0,1],col:'#d0a038',tex:gr,O:W3(-49,-33.5,77),Ua:V3(54/60,0,0),Va:V3(0,67/72,0)});K.layer();for(let i=0;i<4;i++){const j=(i+1)%4;q([W3(P[i][0]*.82-4,P[i][1]*.82,77),W3(P[j][0]*.82-4,P[j][1]*.82,77),W3(top[j][0],top[j][1],87),W3(top[i][0],top[i][1],87)],V3([0,.5,0,-.5][i],[-.5,0,.5,0][i],.86),['#b98a2a','#d9a93a','#e8bd52','#cf9f34'][i])}q(top.map(p=>W3(p[0],p[1],87)),[0,0,1],'#f0c95c');K.layer();
  // the rim of the boards
  for(const[x0,y0,x1,y1]of[[A0,-B,A1,-B],[A1,-B,A1,B],[A1,B,A0,B],[A0,B,A0,-B]])K.rod([x0,y0,h1],[x1,y1,h1],2.6,C.cr);M.T=K.done(88)}
 {const K=kit(),gt=jnfTx('mgrill',40,48,(q,w,h)=>{spR(q,C.rd,0,0,w,h);spR(q,'#1c1a20',4,4,w-8,h-8);for(let x=6;x<w-5;x+=4)spR(q,'#4a4750',x,4,1.4,h-8);for(let y=8;y<h-5;y+=8)spR(q,'#4a4750',4,y,w-8,1)});K.box(-85,-50,-24,24,62,71,C.rd,C.r,{top:gt});K.layer();K.cylAt(-76,15,3.4,71,100,'#2a262c','#5a5058',9);K.layer();K.cylAt(-76,15,4.6,78,90,'#5f5860','#6a626a',9);K.layer();K.cylAt(-60,-14,6,71,79,C.sd,'#6c7079',10);M.E=K.done(100)}
 // the cab: glass all round, him behind it, a cream roof with four lamps and a beacon
 {const K=kit();K.box(8,40,-21,21,44,50,C.crd||C.cd,C.r);K.layer();K.box(9,39,-20,20,50,86,C.cr,'#7d9c9e',{end:jnfMPane('f',40,36),pt:jnfMPane('r',30,36),nt:jnfMPane('l',30,36)});{const B=K.F.slice(-5).find(f=>f.n&&f.n[0]<-.9);if(B&&B.tex)B.tex=jnfMPane('b',40,36)}K.layer();K.box(5,45,-24,24,86,91,'#f2e9d2',C.cd);K.layer();K.cylAt(14,0,5,91,97,'#e8862a','#c66a1c',10);K.layer();for(const t of[-18,-7,7,18])K.box(43,47,t-4,t+4,80,86.5,'#3a3840','#fff0c0');M.C=K.done(97)}
 // the ladder on her left, the platform before the cab's door
 {const K=kit();K.box(8,34,-42,-33,40,43,C.sd,C.sd);K.layer();for(const s of[12,24])K.rod([s,-44,8],[s,-42,41],2.2,'#d9c79a');for(let i=0;i<4;i++)K.rod([12,-44+i*.6,12+i*8],[24,-44+i*.6,12+i*8],2,'#d9c79a');for(const s of[9,33])K.rod([s,-42,43],[s,-42,62],1.8,'#d9c79a');K.rod([9,-42,62],[33,-42,62],1.8,'#d9c79a');M.L=K.done(62)}
 // the feeder between body and header
 {const K=kit();K.slab([[18,30],[58,10],[58,27],[22,50]],-15,15,C.rl,C.r);M.F=K.done(50)}
 // the header: a pan with the big screw, knives along its edge
 {const K=kit(),{W3,V3}=K.Fr;K.slab([[55,3],[94,1.5],[94,4],[56,12]],-91,91,C.st,C.sd);K.layer();for(let i=0;i<30;i++){const t=-88+i*6.1;K.F.push({P:[W3(93,t-2.6,3.4),W3(93,t+2.6,3.4),W3(101,t,2.6)],n:[0,0,1],col:i%2?'#d9dde2':'#b4bac2'})}K.layer();K.rod([67,-89,16],[67,89,16],10,'#70757e');for(let i=0;i<20;i++){const t=-86+i*9.05;K.rod([62,t-3,18],[72,t+3,18],3.2,i%2?'#a6acb4':'#8b9199')}M.S=K.done(22)}
 {const K=kit(),bt=jnfTx('mhead',184,34,(q,w,h)=>{spR(q,C.r,0,0,w,h);spR(q,C.cr,0,0,w,5);spR(q,C.cr,0,h-4,w,4);for(let x=0;x<w;x+=23)spR(q,'rgba(30,8,8,.4)',x,5,1.4,h-9);jnfMRust(q,w,h,26,12)});K.box(51,56,-92,92,5,39,C.cr,C.r,{end:bt});K.layer();for(const t of[-70,70])K.rod([52,t,38],[78,t*1.24,35],3.6,C.sd);M.G=K.done(40)}
 M.D=[-1,1].map(sg=>{const K=kit(),t=sg*92.5;K.slab([[52,3],[108,1],[111,5],[84,30],[70,38],[52,39]],Math.min(t,t-sg*5),Math.max(t,t-sg*5),C.rl,C.r);K.layer();K.box(96,102,t-sg*2.5-2,t-sg*2.5+2,10,16,'#3a3840','#fff0c0');return K.done(39)});
 // the reel: six bats with their fingers, going round
 M.R=Array.from({length:JNFMP},(_,ph)=>{const K=kit(),cs=83,ch=31,R=16.5,n=6;K.rod([cs,-86,ch],[cs,86,ch],4,C.yd);const A=[];for(let i=0;i<n;i++){const a=(i-ph/JNFMP)/n*6.2832,x=cs+Math.cos(a)*R,h=ch+Math.sin(a)*R;A.push([x,h,a])}A.sort((p,q)=>p[1]-q[1]);for(const[x,h]of A){K.layer();for(const t of[-84,-28,28,84])K.rod([cs,t,ch],[x,t,h],2.2,C.yd);for(let t=-80;t<=80;t+=16)K.rod([x,t,h],[x-2,t,h-8],1.3,'#8d939b');K.rod([x,-87,h],[x,87,h],3.8,h>ch?'#eac256':C.ye)}return K.done(50)});
 // the auger the grain comes out of: it lies along her left side; turned out it blows
 {const K=kit();K.cylAt(0,0,6,60,84,C.sd,'#6c7079',10);K.layer();K.rod([0,0,84],[102,0,87],11,C.st);for(const s of[26,54,82])K.rod([s,0,84.8],[s+3,0,84.9],12.4,C.sd);K.layer();K.rod([102,0,87],[112,0,76],11,C.dk);M.A=K.done(92)}
 return M}
const jnfBetsyM=()=>{if(JNFMM)return JNFMM;try{JNFMM=jnfBetsyParts()}catch(e){jnfSay('betsy',e);JNFMM=null}return JNFMM};
// her parts in the order they are seen, from (ex, ey) in her own space: fn(part, dh: how much higher it is drawn, [s, t, turn] for the back wheels and the auger)
function jnfBetsyOrder(M,m,ex,ey,fn){const hh=m.hh||0,front=ex>44,L_=ey<-33,R_=ey>33,wh=sg=>{fn(M.w,0,[-74,sg*31,-(m.st||0)*.62]);fn(M.W[sg<0?0:1],0)},head=()=>{const D=sg=>fn(M.D[sg<0?0:1],hh),far=ey<0?1:-1;if(ex>54)fn(M.G,hh);fn(M.S,hh);D(far);fn(M.R[((m.rp||0)%JNFMP+JNFMP)%JNFMP|0],hh+(m.ru||0));D(-far);if(!(ex>54))fn(M.G,hh)};
 if(!front){head();fn(M.F,0)}fn(M.U,0);if(!L_)wh(-1);if(!R_)wh(1);fn(M.B,0);if(L_)wh(-1);if(R_)wh(1);if(!L_)fn(M.L,0);const T=ex<-48?[M.C,M.T,M.E]:ex<6?[M.E,M.C,M.T]:[M.E,M.T,M.C];for(const p of T)fn(p,0);if(L_)fn(M.L,0);fn(M.A,0,[-4,-37,Math.PI+(m.au||0)*Math.PI/2]);if(front){fn(M.F,0);head()}}
// draw her (or only the body or the header: what 'b', 'h') into g; m: {x, y: the middle of her front axle, h: where she points, hh, rp, st, au}
function jnfBetsy(g,m,c,Z,pr,what){const M=jnfBetsyM();if(!M)return 0;const ca=Math.cos(m.h),sa=Math.sin(m.h),bx=m.bx||0,by=m.by||0,dx=c.x-m.x,dy=c.y-m.y,ex=dx*ca+dy*sa,ey=-dx*sa+dy*ca,sm=g.imageSmoothingEnabled,HD=new Set([M.G,M.S,...M.D,...M.R]);
 try{jnfBetsyOrder(M,m,ex,ey,(P,dh,q)=>{if(what&&(what=='h')!==HD.has(P))return;let e={x:ex,y:ey},w=(a,b)=>[a,b];if(q){const cq=Math.cos(q[2]),sq=Math.sin(q[2]),u=ex-q[0],v=ey-q[1];e={x:u*cq+v*sq,y:-u*sq+v*cq};w=(a,b)=>[q[0]+a*cq-b*sq,q[1]+a*sq+b*cq]}P.draw(g,e,Z,(a,b,h)=>{const[s,t]=w(a,b);return pr(m.x+s*ca-t*sa+bx,m.y+s*sa+t*ca+by,h+dh)})})}finally{g.imageSmoothingEnabled=sm}return 1}
// a point of hers on the map
const jnfAtM=(m,s,t)=>[m.x+s*Math.cos(m.h)-t*Math.sin(m.h),m.y+s*Math.sin(m.h)+t*Math.cos(m.h)];
// what she covers on the ground: the header [s 50 to 106, t ±95] and the body [s −104 to 46, t ±52]
const JNFMB={h:[50,106,95],b:[-104,46,50]},jnfMPoly=(m,k)=>{const[a,b,w]=JNFMB[k];return[[a,-w],[b,-w],[b,w],[a,w]].map(p=>jnfAtM(m,p[0],p[1]))};
const jnfMIn=(m,x,y,k,p=0)=>{const dx=x-m.x,dy=y-m.y,c=Math.cos(m.h),s=Math.sin(m.h),u=dx*c+dy*s,v=-dx*s+dy*c,[a,b,w]=JNFMB[k];return u>a-p&&u<b+p&&Math.abs(v)<w+p?[u,v]:null};

// ================= what she goes through, what stops her =================
// JNFHAY: bales. They fill the header at once: she jams (that is the trick to beating him). JNFLOW: what she simply runs over, lamp posts too (they go dark). Everything else that is solid stops her: walls, silos, trees, tanks, fences, the pond, his workbenches
const JNFHAY=/^(jnfround|jnfstack|jnffork|hay|owhay)$/,JNFLOW=/^(lantern|jack|jnfsign|jnfpump|jnfveg|jnfscare|jnfmail|barrel|bucket|wheelb|jnfapples|jnfladder|jnfchurn|jnfsacks|jnfblock|logpile|clothesl|jnftrough|jnfreed|campring|shovel|owpump|jnflight|jnfpole|jnfgatep|jnfgate)$/;
// where the middle of her front axle may be at all (px from the map's edges; the road is behind its fence)
const JNFRM=[120,452,120,70];
// D: how far a cell of k px is from the nearest solid thing (at most f); L: what she goes through: {o: the map's object, w: its boxes in WL, hay}
function jnfDrvGrid(){const k=8,f=136,w=Math.ceil(WW/k),h=Math.ceil(WH/k),D=new Float32Array(w*h).fill(f),L=[],soft=new Set(),same=(a,b)=>Math.abs(a[0]-b[0])<.6&&Math.abs(a[1]-b[1])<.6&&Math.abs(a[2]-b[2])<.6&&Math.abs(a[3]-b[3])<.6;
 for(const o of typeof CMOB!='undefined'?CMOB:[]){if(HS.JNX&&HS.JNX.has(o)||jnfAway(o))continue;const hay=JNFHAY.test(o.k);if(!hay&&!JNFLOW.test(o.k)||typeof whUnder=='function'&&HS.PV&&HS.PV.R.some(r=>!r.op&&r.F.in(o.x,o.y)))continue;const B=[];try{for(const b of cmFtObjBoxes(o)){const q=WL.find(e=>!soft.has(e)&&same(cmBox0(e),b));if(q){soft.add(q);B.push(q)}}}catch(e){}L.push({o,w:B,hay:hay?1:0,x:o.x,y:o.y,r:hay?o.k=='jnfstack'?46:28:14})}
 // the slits the map closed between one of them and its neighbour (world/feet-collision.js cmFtMove) go with it
 for(const q of WL){if(soft.has(q)||!q.b0||!(q.b0[3]<20))continue;const[x,y,w_,h_]=q.b0;for(const e of L){const t=e.w.find(b=>{const c=cmBox0(b);return x>=c[0]-1&&x+w_<=c[0]+c[2]+1&&(Math.abs(y-c[1]-c[3])<1.2||Math.abs(y+h_-c[1])<1.2)});if(t){soft.add(q);(e.x_||(e.x_=[])).push(q);break}}}
 const put=b=>{const x0=Math.max(0,Math.floor((b[0]-f)/k)),x1=Math.min(w-1,Math.floor((b[0]+b[2]+f)/k)),y0=Math.max(0,Math.floor((b[1]-f)/k)),y1=Math.min(h-1,Math.floor((b[1]+b[3]+f)/k));
  for(let j=y0;j<=y1;j++){const cy=j*k+4,dy=Math.max(b[1]-cy,0,cy-b[1]-b[3]);for(let i=x0;i<=x1;i++){const cx=i*k+4,dx=Math.max(b[0]-cx,0,cx-b[0]-b[2]),d=dx&&dy?Math.sqrt(dx*dx+dy*dy):dx+dy,n=j*w+i;if(d<D[n])D[n]=d}}};for(const q of WL)if(!soft.has(q))put(cmBox0(q));
 // (doors and gateways are closed to her: she stays out of the buildings, her own bay too)
 for(const q of HS.PV?HS.PV.W:[])if(q.walk||q.s=='garage')put([q.x0,q.y0,Math.max(4,q.x1-q.x0),Math.max(4,q.y1-q.y0)]);
 // (the edges of the farm)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const d=Math.min(i*k+4-24,WW-24-i*k-4,j*k+4-340,WH-24-j*k-4),n=j*w+i;if(d<D[n])D[n]=d}
 return{k,w,h,D,L,wl:WL}}
// a thing she can run over as circles [x, y, r] (a long stack: several); whether her header ('h') or her body ('b') is on it
const jnfCirc=e=>{if(e.cs)return e.cs;const L=[];for(const w of e.w||[]){const b=cmBox0(w),n=Math.max(1,Math.round(Math.max(b[2],b[3])/46)),r=Math.min(b[2],b[3])/2+4;for(let i=0;i<n;i++){const k=(i+.5)/n;L.push(b[2]>=b[3]?[b[0]+b[2]*k,b[1]+b[3]/2,r]:[b[0]+b[2]/2,b[1]+b[3]*k,r])}}if(!L.length)L.push([e.x,e.y,e.r||22]);return e.w?e.cs=L:L};
const jnfTouch=(m,e,k)=>jnfCirc(e).some(q=>jnfMIn(m,q[0],q[1],k,q[2]-3));
const jnfDAt=(G,x,y)=>{const i=x/G.k|0,j=y/G.k|0;return x<0||y<0||i>=G.w||j>=G.h?-99:G.D[j*G.w+i]};
// she stands clear of everything solid: circles along the header and the body [s, t, r]
const JNFMC_=[[78,-70,27],[78,-35,27],[78,0,27],[78,35,27],[78,70,27],[20,-28,27],[20,28,27],[-14,0,46],[-50,0,42],[-82,0,34]];
function jnfFree(G,x,y,h,pad=0){const c=Math.cos(h),s=Math.sin(h);for(const[u,v,r]of JNFMC_)if(jnfDAt(G,x+u*c-v*s,y+u*s+v*c)<r+pad)return false;return true}
// how clear she really is (tests): the smallest gap between her circles and anything solid
const jnfGap=(G,m)=>{const c=Math.cos(m.h),s=Math.sin(m.h);let g=1e9;for(const[u,v,r]of JNFMC_)g=Math.min(g,jnfDAt(G,m.x+u*c-v*s,m.y+u*s+v*c)-r);return g};
// how far she can go straight on from a place before something solid (at most l)
function jnfRun(G,x,y,h,l){const c=Math.cos(h),s=Math.sin(h);for(let d=8;d<=l;d+=8)if(!jnfFree(G,x+c*d,y+s*d,h,1))return d-8;return l}
// ---- the way to somebody: how far it is from every cell of c px, over ground wide enough for her, round what stops her (Infinity: no way) ----
function jnfWayTo(G,tx,ty,shy,m){const c=24,w=Math.ceil(WW/c),h=Math.ceil(WH/c),n=w*h,F=G.F&&G.F.length==n?G.F:(G.F=new Float32Array(n)),K=G.K||(G.K=(()=>{const K=new Float32Array(n);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const d=jnfDAt(G,i*c+12,j*c+12);K[j*w+i]=d<62?0:d<96?1+(96-d)/34*2.4:d<118?1.25:1}return K})());F.fill(Infinity);G.fw=w;G.fh=h;G.fc=c;
 // C: which cells hang together; she only looks for places on her own piece of ground
 const C=G.C||(G.C=(()=>{const C=new Int16Array(n);let q=0;for(let s=0;s<n;s++){if(!K[s]||C[s])continue;C[s]=++q;const L=[s];while(L.length){const a=L.pop(),i=a%w,j=(a-i)/w;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const x=i+di,y=j+dj;if(x<0||y<0||x>=w||y>=h)continue;const b=y*w+x;if(!K[b]||C[b]||di&&dj&&(!K[j*w+x]||!K[y*w+i]))continue;C[b]=q;L.push(b)}}}return C})());let me=0;if(m)for(let R=0;R<=5&&!me;R++)for(let dj=-R;dj<=R&&!me;dj++)for(let di=-R;di<=R;di++){const x=(m.x/c|0)+di,y=(m.y/c|0)+dj;if(Math.max(Math.abs(di),Math.abs(dj))==R&&x>=0&&y>=0&&x<w&&y<h&&C[y*w+x]){me=C[y*w+x];break}}
 // round the bales, unless she is after somebody blindly
 const H_=new Float32Array(n);if(shy)for(const e of G.L.concat(G.B||[]))if((e.hay||e.rest)&&!e.gone){const r=112;for(let j=Math.max(0,(e.y-r)/c|0);j<=Math.min(h-1,(e.y+r)/c|0);j++)for(let i=Math.max(0,(e.x-r)/c|0);i<=Math.min(w-1,(e.x+r)/c|0);i++)if(Math.hypot(i*c+12-e.x,j*c+12-e.y)<r)H_[j*w+i]=shy}
 const ci=cl(tx/c|0,0,w-1),cj=cl(ty/c|0,0,h-1);let t=-1,bd=1e12;for(let R=0;R<=60&&(t<0||R*c<=bd);R++)for(let j=cj-R;j<=cj+R;j++)for(let i=ci-R;i<=ci+R;i++){if(Math.max(Math.abs(i-ci),Math.abs(j-cj))!=R||i<0||j<0||i>=w||j>=h||!K[j*w+i]||me&&C[j*w+i]!=me)continue;const d=Math.hypot(i*c+12-tx,j*c+12-ty);if(d<bd){bd=d;t=j*w+i}}
 G.off=bd;if(t<0)return F;const Q=[[0,t]];F[t]=0;const push=(f,q)=>{Q.push([f,q]);let i=Q.length-1;while(i>0){const p=(i-1)>>1;if(Q[p][0]<=Q[i][0])break;const o=Q[p];Q[p]=Q[i];Q[i]=o;i=p}},pop=()=>{const r=Q[0],l=Q.pop();if(Q.length){Q[0]=l;let i=0;for(;;){const a=i*2+1,b=a+1;let m=i;if(a<Q.length&&Q[a][0]<Q[m][0])m=a;if(b<Q.length&&Q[b][0]<Q[m][0])m=b;if(m==i)break;const o=Q[m];Q[m]=Q[i];Q[i]=o;i=m}}return r};
 while(Q.length){const[f,q]=pop();if(f>F[q]+.01)continue;const i=q%w,j=(q-i)/w;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const x=i+di,y=j+dj;if(x<0||y<0||x>=w||y>=h)continue;const m=y*w+x,k=K[m];if(!k||di&&dj&&(!K[j*w+x]||!K[y*w+i]))continue;const e=Math.fround(f+(di&&dj?33.9:24)*(k+H_[m]));/* (rounded as F keeps it: otherwise a cell could be better than itself for ever) */if(e<F[m]){F[m]=e;push(e,m)}}}
 return F}
// the way's length from a place (between the cells; a place off the way counts as the nearest cell on it and a bit)
function jnfFAt(G,x,y){const c=G.fc,w=G.fw,h=G.fh,F=G.F,u=x/c-.5,v=y/c-.5,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;let s=0,k=0;for(const[di,dj,q]of[[0,0,(1-a)*(1-b)],[1,0,a*(1-b)],[0,1,(1-a)*b],[1,1,a*b]]){const X_=i+di,Y_=j+dj;if(X_<0||Y_<0||X_>=w||Y_>=h)continue;const f=F[Y_*w+X_];if(f<Infinity){s+=f*q;k+=q}}if(k>.2)return s/k;
 let m=Infinity;for(let R=1;R<=5&&m==Infinity;R++)for(let dj=-R;dj<=R;dj++)for(let di=-R;di<=R;di++){const X_=Math.round(u)+di,Y_=Math.round(v)+dj;if(X_<0||Y_<0||X_>=w||Y_>=h)continue;const f=F[Y_*w+X_]+c*1.6*Math.hypot(di,dj);if(f<m)m=f}return m}

// ================= driving =================
// m: {x, y, h, v: px/s (− backwards), st: the lock −1 … 1, …}. She turns as a harvester does: the front axle goes where she points, the back swings out
function jnfMotion(m,dt){const d=m.v*dt;m.h+=d*m.st/JNFE.rt;m.x+=Math.cos(m.h)*d;m.y+=Math.sin(m.h)*d}
// a move tried out: from here with lock s for l px (− backwards); what it is worth to whoever wants to get to (tx, ty) down the way field. Lower is better.
// (it asks for 2 px of room. m.lo: she stood wedged; the circles she is judged by are a little bigger than she is, and she may use so many px of that until she is clear again: jnfLoose)
function jnfTry(G,m,s,l,tx,ty,near,hay,l1){const R=JNFE.rt,st=12,n=Math.max(1,Math.round(Math.abs(l)/st)),d=l/n;let x=m.x,y=m.y,h=m.h,go=0,best=1e9,hq=null,q=m.st||0;for(let i=0;i<n;i++){q+=cl((l1&&go>=l1?0:s)-q,-.27,.27);/* (the wheels take a moment) */h+=d*q/R;x+=Math.cos(h)*d;y+=Math.sin(h)*d;if(!jnfFree(G,x,y,h,m.lo?-m.lo:2))break;go+=Math.abs(d);if(hay&&hq==null)for(const b of hay)if(jnfMIn({x,y,h},b[0],b[1],'h',b[2]+16)){hq=go;break}if(near){const u_=jnfMIn({x,y,h},tx,ty,'h',4);if(u_)best=Math.min(best,go)}}
 const hx=x+Math.cos(h)*70,hy=y+Math.sin(h)*70;let v;if(best<1e9)v=-500+best;else if(near)v=Math.hypot(hx-tx,hy-ty)+Math.abs(rgAng(Math.atan2(ty-y,tx-x)-h))*70;else{const e=70,g=(a)=>jnfFAt(G,x+Math.cos(a)*e,y+Math.sin(a)*e),f0=jnfFAt(G,x,y);if(f0==Infinity)v=1e7;else{// which way it goes on from there
   let b=1e9,wa=h;for(let i=0;i<12;i++){const a=i/12*6.2832,q=g(a);if(q<b){b=q;wa=a}}v=f0+Math.abs(rgAng(wa-h))*74}}
 return{v,go,x,y,h,st:q,hay:hq}}
// the ways ahead she thinks through: one lock all along, or a turn first and then straight on (after so many px)
const JNFARC=[[0],[.35],[-.35],[.7],[-.7],[1],[-1],[1,70],[-1,70],[1,130],[-1,130],[.7,200],[-.7,200]];
// steer toward (tx, ty): sets m.w = {s: the lock, d: 1 or −1, t: seconds until it thinks again}. vis: she could go straight at them
function jnfSteer(G,m,tx,ty,dt){m.wt=(m.wt||0)-dt;m.blind=Math.max(0,(m.blind||0)-dt);m.nf=Math.max(0,(m.nf||0)-dt);const W_=m.w;if(W_&&W_.d<0){W_.l-=Math.abs(m.v)*dt;if(W_.l<=0||!jnfFree(G,m.x-Math.cos(m.h)*10,m.y-Math.sin(m.h)*10,m.h-10*W_.s/JNFE.rt,m.lo?-m.lo:1)){m.w=null;m.wt=0}else return}
 if(m.wt>0&&m.w)return;m.wt=.14;const D=Math.hypot(tx-m.x,ty-m.y),a=Math.abs(rgAng(Math.atan2(ty-m.y,tx-m.x)-m.h)),near=D<430&&jnfLine(G,m,tx,ty),L=cl(D*1.05,150,300);
 // bales: he drives round them, but not once he has got somebody right in front of him (JNFE.hB px): then he sees nothing else
 const hay=D<JNFE.hB?null:G.L.concat(G.B||[]).filter(e=>(e.hay||e.rest)&&!e.gone&&Math.hypot(e.x-m.x,e.y-m.y)<L+150).flatMap(e=>e.rest?[[e.x,e.y,24]]:jnfCirc(e));
 const F_=(o,l,st)=>{let b=null;for(const[s,l1]of JNFARC){const q=jnfTry(G,o,s,l,tx,ty,near,hay,l1),v=q.v+(q.hay!=null&&!(m.blind>0)?Math.max(80,460-q.hay):0)+(q.go<l-14?(q.v<-300?0:(l-q.go)*1.5+(q.go<54?420:0)):0)+Math.abs(s-st)*16+Math.abs(s)*4;if(!b||v<b.v)b={v,s,go:q.go}}return b},b=F_(m,L,m.st||0);
 // no room ahead, or they stand inside her turning circle: a turn in three moves. Back up with some lock first, whichever leaves her best placed to go on forwards
 // (also when every way forward leads further off, or when she has just run into something)
 const tight=D<JNFE.rt*1.35&&a>1.0&&b.v>-300||b.go<L*.55||a>2.3&&D<520||m.nf>0||!near&&b.v>jnfFAt(G,m.x,m.y)+50;if(m.nf>0)b.v+=500;if(tight&&(m.bk||0)<=0){let r=null;for(const s of[0,.6,-.6,1,-1])for(const l of[60,120,190]){const q=jnfTry(G,m,s,-l,tx,ty,0);if(q.go<Math.min(l*.8,50))continue;q.lo=m.lo;const f=F_(q,L,-s),v=f.v+q.go*.9+70;if(!r||v<r.v)r={v,s,d:-1,l:q.go}}
  if(r&&r.v<b.v-30){/* backing up for the second time on the same spot: she thinks it through to the end */if(m.ro!=null&&(m.odo||0)-m.ro<520&&(m.plan=jnfWayOut(G,m,LMX?900:1700))){m.pg=[tx,ty];m.ro=null;m.w=null;return}m.ro=m.odo||0;m.w=r;m.bk=1.3;return}}
 m.w={s:b.s,d:1,go:b.go}}
// wedged: on: she may use 8 px of her margin from now on; else, a while later, once there is room again, no longer
function jnfLoose(G,m,dt,on){if(on){m.lo=8;m.lot=1.6}else if(m.lo&&(m.lot-=dt)<=0&&jnfFree(G,m.x,m.y,m.h,2))m.lo=0}
// nothing solid on the straight line between her and a place (as wide as her body)
function jnfLine(G,m,tx,ty){const d=Math.hypot(tx-m.x,ty-m.y),n=Math.ceil(d/14);for(let i=1;i<n;i++)if(jnfDAt(G,m.x+(tx-m.x)*i/n,m.y+(ty-m.y)*i/n)<30)return 0;return 1}
// drive on by dt with the wish m.w at the speed v: gathers way, brakes, never into anything solid. Returns 1 when something solid stopped her
function jnfDrive(G,m,v,dt){const W_=m.w||{s:0,d:1};m.bk=Math.max(0,(m.bk||0)-dt);m.st+=cl(W_.s-m.st,-dt*2.6,dt*2.6);let to=(W_.d<0?-JNFE.rev:v)*(1-(1-JNFE.vt)*Math.abs(m.st));
 // slower when the room ahead gets short
 if(W_.d>0&&W_.go!=null&&W_.go<150)to=Math.min(to,Math.max(34,Math.sqrt(2*JNFE.brk*.55*Math.max(0,W_.go-26))));const k=to>m.v===m.v>=0&&Math.abs(to)>Math.abs(m.v)?JNFE.acc:JNFE.brk;m.v+=cl(to-m.v,-k*dt,k*dt);
 const x=m.x,y=m.y,h=m.h,n=Math.max(1,Math.ceil(Math.abs(m.v)*dt/6));for(let i=0;i<n;i++){const q=[m.x,m.y,m.h];jnfMotion(m,dt/n);if(!jnfFree(G,m.x,m.y,m.h,-(m.lo||0))&&jnfGap(G,m)<jnfGap(G,{x:q[0],y:q[1],h:q[2]})-.01){[m.x,m.y,m.h]=q;if(m.v>=0){m.nf=1.1;m.bk=0}m.v=0;m.w=null;m.wt=0;return 1}}
 m.odo=(m.odo||0)+Math.hypot(m.x-x,m.y-y);return 0}
// ---- out of a tight spot: several moves, forwards and backwards, the wheels straight or full over. Looked for over places and headings (cells of 16 px and 11 degrees), the shortest first with few changes of
// direction, until she stands so that she can simply drive off along the way. [{s, d, l}, …], or null when there is none within n steps
function jnfWayOut(G,m,n=1700){const rt=JNFE.rt,P=m.lo?-m.lo:1,Q=[],K=new Map(),key=q=>((q.x/16|0)*1024+(q.y/16|0))*32+(((q.h%6.28318)+6.28318)%6.28318/.19635|0),
  arc=(q,s,d,l,pad)=>{let x=q.x,y=q.y,h=q.h;const k=Math.ceil(l/12),e=l/k*d;for(let i=0;i<k;i++){h+=e*s/rt;x+=Math.cos(h)*e;y+=Math.sin(h)*e;if(!jnfFree(G,x,y,h,pad)&&!(q.g<pad&&jnfGap(G,{x,y,h})>=q.g))return null}return{x,y,h}},
  // she can drive off from here
  out=q=>{if(!jnfFree(G,q.x,q.y,q.h,2))return 0;const f=jnfFAt(G,q.x,q.y),o={x:q.x,y:q.y,h:q.h,g:9};for(const s of[0,.35,-.35,.7,-.7,1,-1]){const e=arc(o,s,1,168,2);if(e&&(!(f<Infinity)||f<150||jnfFAt(G,e.x,e.y)<f-90))return 1}return 0},
  push=q=>{Q.push(q);let i=Q.length-1;while(i>0){const p=(i-1)>>1;if(Q[p].c<=Q[i].c)break;const o=Q[p];Q[p]=Q[i];Q[i]=o;i=p}},pop=()=>{const r=Q[0],l=Q.pop();if(Q.length){Q[0]=l;let i=0;for(;;){const a=i*2+1,b=a+1;let k=i;if(a<Q.length&&Q[a].c<Q[k].c)k=a;if(b<Q.length&&Q[b].c<Q[k].c)k=b;if(k==i)break;const o=Q[k];Q[k]=Q[i];Q[i]=o;i=k}}return r};
 const a={x:m.x,y:m.y,h:m.h,g:jnfFree(G,m.x,m.y,m.h,P)?99:jnfGap(G,m)-.01,c:0,s:0,d:0,p:null};push(a);K.set(key(a),0);
 while(Q.length&&n-->0){const q=pop();if(q.c>K.get(key(q)))continue;if(q.p&&out(q)){const L=[];for(let e=q;e.p;e=e.p){const t=L[0];if(t&&t.s==e.s&&t.d==e.d)t.l+=32;else L.unshift({s:e.s,d:e.d,l:32})}return L}
  for(const d of[-1,1])for(const s of[0,1,-1]){const e=arc(q,s,d,32,P);if(!e)continue;e.c=q.c+32+(q.d&&d!=q.d?46:0)+(q.d&&s!=q.s?10:0);const k=key(e);if(K.has(k)&&K.get(k)<=e.c)continue;K.set(k,e.c);e.g=jnfFree(G,e.x,e.y,e.h,P)?99:jnfGap(G,e)-.01;e.s=s;e.d=d;e.p=q;push(e)}}
 return null}
// toward (tx, ty) at the speed v: by the plan while she has one (dropped when they are somewhere else by now), else as she sees it from moment to moment
function jnfGo(G,m,tx,ty,v,dt){if(m.plan&&m.pg&&Math.hypot(m.pg[0]-tx,m.pg[1]-ty)>240)m.plan=null;if(!m.plan){jnfSteer(G,m,tx,ty,dt);if(!m.plan){jnfDrive(G,m,v,dt);return}}jnfByPlan(G,m,dt)}
// drives the next bit of m.plan: the wheels first, then as far as it says
function jnfByPlan(G,m,dt){const p=m.plan[0];m.w=null;m.wt=0;if(Math.abs(m.st-p.s)>.03){m.v=0;m.st+=cl(p.s-m.st,-dt*3,dt*3);return}const x=m.x,y=m.y;m.w={s:p.s,d:p.d,go:p.l+28};const hit=jnfDrive(G,m,90,dt);p.l-=Math.hypot(m.x-x,m.y-y);if(hit){m.plan=null;return}if(p.l<=1){m.plan.shift();m.v=0;m.w=null;if(!m.plan.length)m.plan=null}}
// a place near (x, y) where she fits, pointing at h or as near to that as may be (the opening, after a life lost; if she should ever be stuck)
function jnfPlace(G,x,y,h){for(let r=0;r<=360;r+=20)for(let i=0;i<(r?12:1);i++){const a=i/12*6.2832,u=x+Math.cos(a)*r,v=y+Math.sin(a)*r;for(const e of[0,.4,-.4,.8,-.8,1.2,-1.2,1.6,-1.6,2.4,-2.4,3.1])if(jnfFree(G,u,v,h+e,6))return[u,v,h+e]}return null}
