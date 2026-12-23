//# world/s2-graveyard.js — The Graveyard in the 2.5D view: its own models, wall looks, collision bases and lights (Dec 22, 2026)
//# Evergreen Rest's buildings (the great mausoleum, the family mausoleums, the shed, the bell tower), its gate, the chapel's and the crypt's furniture, the funeral, the
//# statues, the open graves and the open hearse, each built from parts in the look of its flat picture; stained glass in the walls; the light of its windows and fires.
//# Everything here is this map's only (s2Own, PVWMAT, TPLTM by map id): the other maps keep their pieces.
const GYDID='builtin-graveyard',gydOn=()=>typeof HS!='undefined'&&!!HS&&HS.CM===GYDID;
// ---------- building blocks ----------
// the cemetery's stone (light, middle, dark, darkest), its slate, old bronze and gold
const GYDC={sh:'#c9c8d2',sl:'#aeadb8',st:'#8f8e99',sd:'#6d6c77',dk:'#45444f',ink:'#1d1b24',sl1:'#5d616e',sl2:'#4b4f5b',sl3:'#3c4049',au:'#d8b040',aud:'#a8842c',br:'#6a4a2c',brd:'#4a321c'};
// a four-cornered face with a picture, given by its top left, top right and bottom left corners [s, t, h] and the way it looks (in the piece's frame)
function gydQ(K,TL,TR,BL,n,tex,o){const{W3,V3}=K.Fr,A=W3(...TL),B=W3(...TR),C=W3(...BL),w=tex.width,h=tex.height,D=[B[0]+C[0]-A[0],B[1]+C[1]-A[1],B[2]+C[2]-A[2]];
 K.F.push(Object.assign({P:[A,B,D,C],n:V3(n[0],n[1],n[2]),col:'#888',tex,O:A,Ua:[(B[0]-A[0])/w,(B[1]-A[1])/w,(B[2]-A[2])/w],Va:[(C[0]-A[0])/h,(C[1]-A[1])/h,(C[2]-A[2])/h]},o));return K}
// a plain face through any corners, turned the way n looks
function gydF(K,P,n,col,o){K.F.push(Object.assign({P:P.map(p=>K.Fr.W3(p[0],p[1],p[2])),n:K.Fr.V3(n[0],n[1],n[2]),col},o));return K}
// blocks of stone laid in courses from the ground up, for a picture: c the stone, ch a course, bw a block, sd which wall, moss 0..1 along the foot
function gydBl(q,w,h,o){o=Object.assign({c:GYDC.st,ch:12,bw:26,sd:1,jn:'rgba(24,20,32,.42)',moss:0},o);const H=(a,b)=>pvHash(a,b,o.sd*97+13);spR(q,o.c,0,0,w,h);
 for(let r=0;r*o.ch<h;r++){const y1=h-r*o.ch,y0=Math.max(0,y1-o.ch),jt=j=>Math.round(j*o.bw+(r%2)*o.bw/2+(H(j,r)-.5)*o.bw*.4);
  for(let j=-2;;j++){const a=jt(j),b=jt(j+1);if(a>=w)break;if(b<=0)continue;const k=H(j*3+1,r*5+2),x=Math.max(0,a),x1=Math.min(w,b);
   if(k<.3)spR(q,'rgba(18,14,28,'+(.08+k*.28).toFixed(2)+')',x,y0,x1-x,y1-y0);else if(k>.74)spR(q,'rgba(238,238,250,'+((k-.74)*.4+.04).toFixed(2)+')',x,y0,x1-x,y1-y0);spR(q,o.jn,x1-1,y0,1,y1-y0)}
  spR(q,'rgba(255,255,255,.12)',0,y0+1,w,1);spR(q,o.jn,0,y0,w,1)}
 if(o.moss)for(let x=0;x<w;x+=3){const k=H(x,71);if(k<o.moss){const m=2+k*16;spR(q,'rgba(66,104,58,.4)',x,h-m,3,m)}}}
const gydBlTx=(key,w,h,o,fn)=>whTx('gyd|bl|'+key+'|'+Math.round(w)+'x'+Math.round(h),w,h,(q,W_,H_)=>{gydBl(q,W_,H_,o);if(fn)fn(q,W_,H_)});
// slates or stone tiles in rows down a slope (w along the ridge, h down it)
const gydTiles=(key,w,h,c,st=9,tb=15)=>whTx('gyd|ti|'+key+'|'+Math.round(w)+'x'+Math.round(h),w,h,(q,W_,H_)=>{const lt=pcSh(c,1.1),dk=pcSh(c,.74),md=pcSh(c,.92);spR(q,c,0,0,W_,H_);
 for(let r=0,y=0;y<H_;r++,y+=st){spR(q,lt,0,y,W_,1);spR(q,dk,0,y+st-2,W_,2);for(let x=-(r%2)*tb/2,i=0;x<W_;x+=tb,i++){const k=pvHash(i,r,77);if(k<.2)spR(q,md,x+1,y+1,tb-1,st-3);else if(k>.88)spR(q,pcSh(c,1.06),x+1,y+1,tb-1,st-3);spR(q,dk,x,y,1,st-1)}}});
// a gable roof over s −w..w, t t0..t1, eaves at he, its ridge (at hr, along t) in the middle: two slopes of tiles, a cornice up both front edges, a ridge cap
function gydGable(K,w,t0,t1,he,hr,key,c,tr){const l=Math.hypot(w,hr-he),n=hr-he,D=t1-t0,W=gydTiles(key+'w',D,l,pcSh(c,1.1)),E=gydTiles(key+'e',D,l,pcSh(c,.84));
 gydQ(K,[0,t0,hr],[0,t1,hr],[-w,t0,he],[-n/l,0,w/l],W);gydQ(K,[0,t0,hr],[0,t1,hr],[w,t0,he],[n/l,0,w/l],E);
 const{W3}=K.Fr;K.S.push({P:[W3(-w,t0,he),W3(w,t0,he),W3(w,t1,he),W3(-w,t1,he)],lo:0},{P:[W3(-w*.4,t0,hr-3),W3(w*.4,t0,hr-3),W3(w*.4,t1,hr-3),W3(-w*.4,t1,hr-3)],lo:he});
 K.hide([[-w,t0],[w,t0],[w,t1],[-w,t1]].map(p=>W3(p[0],p[1],0)),he-2,hr,[[-w,t0,he],[w,t0,he],[w,t1,he],[-w,t1,he],[0,t0,hr],[0,t1,hr]].map(p=>W3(...p)));
 K.layer();if(tr)K.rod([-w-1,t1,he],[0,t1,hr],tr[1],tr[0]).rod([w+1,t1,he],[0,t1,hr],tr[1],tr[0]).rod([-w,t0,he],[-w,t1,he],tr[1]*.8,tr[0]).rod([w,t0,he],[w,t1,he],tr[1]*.8,tr[0]);
 K.rod([0,t0,hr+.6],[0,t1+1,hr+.6],tr?tr[1]:3,tr?tr[0]:pcSh(c,1.3));return K}
// a body built from cross-sections: R = [[h, rs, rt, ds, dt] …] from the bottom up (half widths along s and t, the middle's shift), n corners; col(i, j) the colour of
// the face over ring i at corner j; a flat cap on top. The robes of statues, bells, urns
function gydLoft(K,R,n,col,o){o=o||{};const{W3}=K.Fr,a0=o.a0!=null?o.a0:Math.PI/2-Math.PI/n,pt=(r,j)=>{const a=a0+j/n*6.28319;return W3((r[3]||0)+Math.cos(a)*r[1],(r[4]||0)+Math.sin(a)*r[2],r[0])},G=R.map(r=>Array.from({length:n},(_,j)=>pt(r,j))),cf=typeof col=='function'?col:()=>col;
 for(let i=0;i+1<R.length;i++){const C=W3(((R[i][3]||0)+(R[i+1][3]||0))/2,((R[i][4]||0)+(R[i+1][4]||0))/2,0);for(let j=0;j<n;j++){const A=G[i][j],B=G[i][(j+1)%n],D=G[i+1][(j+1)%n],E=G[i+1][j],u=[D[0]-A[0],D[1]-A[1],D[2]-A[2]],v=[E[0]-B[0],E[1]-B[1],E[2]-B[2]];
   let nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0];const mx=(A[0]+B[0]+D[0]+E[0])/4-C[0],my=(A[1]+B[1]+D[1]+E[1])/4-C[1];if(nx*mx+ny*my<0){nx=-nx;ny=-ny;nz=-nz}const l=Math.hypot(nx,ny,nz)||1;K.F.push({P:[A,B,D,E],n:[nx/l,ny/l,nz/l],col:cf(i,j)})}}
 const T=G[G.length-1],h0=R[0][0],h1=R[R.length-1][0];if(!o.open)K.F.push({P:T.slice(),n:[0,0,1],col:cf(R.length-1,0)});K.S.push({P:G[Math.max(0,G.length-2)].map(p=>[p[0],p[1],h1]),lo:h0});
 const wd=G.reduce((a,g,i)=>R[i][1]*R[i][2]>R[a][1]*R[a][2]?i:a,0);if(!o.nohide)K.hide(G[wd].map(p=>[p[0],p[1],0]),h0,h1,G[0].concat(G[wd],T));return K}
// a round shaft with flutes: n narrow faces, every other one a shade darker
function gydShaft(K,s,t,r,h0,h1,n,c,d,top){const K2=pvpKit({x:K.Fr.W3(s,t,0)[0],y:K.Fr.W3(s,t,0)[1],a:0},0);K2.cyl(r,h0,h1,top||c,c,n);let i=0;for(const f of K2.F)if(!f.n[2]&&i++%2)f.col=d;K.F.push(...K2.F);K.S.push(...K2.S);K.RX.push(...K2.RX);return K}
// letters cut into stone or painted on a board, two rows of the picture to a row of the font (upright faces are drawn at about half their height)
const gydWords=(q,t,x,y,c,kx=1,ky=2,lt)=>{if(lt)tpWords(q,t,x,y+1,lt,kx,ky);tpWords(q,t,x,y,c,kx,ky)};

// does the picture of something high up cover a player? L: at a few heights [height, half its width, from, to (t)]; for the pieces drawn over everyone (the belfry, the canopy)
const gydCov=(v,L)=>{const pr=gydPr();return(PL&&PL.length?PL:[P]).some(p=>p&&!p.dead&&L.some(([h,w,t0,t1])=>{const a=pr(v.x-w,v.y+t0,h),b=pr(v.x+w,v.y+t1,h);return p.x>a[0]-6&&p.x<b[0]+6&&p.y+9>a[1]&&p.y-28<b[1]}))};   // (from the shins up: someone's picture reaches from 28 px above their middle to 16 below it)
// ================= the buildings =================
// a pane lit from behind: gold, brighter toward its middle
const gydGlow=(q,x,y,w,h)=>{spR(q,'#e8a92e',x,y,w,h);spR(q,'#ffd24a',x+1,y+1,w-2,h-2);spR(q,'#ffe88e',x+w*.18,y+h*.1,w*.64,h*.84);spR(q,'#fff8d6',x+w*.32,y+h*.22,w*.36,h*.68)};
// ---- the great mausoleum (gmausol): three steps, a platform, a hall of stone blocks behind four fluted columns, the entablature with IN MEMORIAM, a pediment with a
// carved relief and a roof of stone slabs. Its barred door and its two windows glow; what crosses behind the bars is a piece of its own (gydShade), drawn over the door
// and under everyone. Footprint: 256 × 150, the steps in front of it ----
function gydGMaus(v){const K=pvpKit(v,0),C=GYDC,X=122,
  front=gydBlTx('gmf',X*2,91,{sd:3,ch:13,bw:27,moss:.2},(q,w,h)=>{const m=X;spR(q,'rgba(12,10,20,.30)',0,0,w,9);spR(q,'rgba(12,10,20,.16)',0,9,w,8);spR(q,C.sl,0,h-6,w,1);spR(q,'rgba(12,10,20,.22)',0,h-5,w,5);
   for(const x of[-76,76]){spR(q,C.ink,m+x-14,25,28,40);gydGlow(q,m+x-12,27,24,36)}spR(q,C.ink,m-22,12,44,79);gydGlow(q,m-20,14,40,77)}),
  side=gydBlTx('gms',120,91,{sd:5,ch:13,bw:27,moss:.36},(q,w,h)=>{spR(q,'rgba(12,10,20,.24)',0,0,w,7);spR(q,C.sl,0,h-6,w,1);
   // a blind niche with an urn between the pilasters
   for(const x of[29,83]){spR(q,'rgba(16,12,26,.5)',x-1,30,12,34);q.fillStyle='rgba(16,12,26,.5)';q.beginPath();q.arc(x+5,30,6,Math.PI,0);q.fill();spR(q,C.sl,x+2,46,6,12);spR(q,C.sh,x+1,44,8,2);spR(q,C.sd,x+3,58,4,4);spR(q,C.sl,x+4,40,2,4)}}),
  band=whTx('gyd|gmb',262,22,(q,w,h)=>{spR(q,C.sl,0,0,w,h);spR(q,'rgba(20,16,30,.16)',0,0,w,6);spR(q,C.sh,0,h-2.4,w,1.2);spR(q,'rgba(20,16,30,.35)',0,h-1.2,w,1.2);for(let x=8;x<w;x+=54)spR(q,'rgba(20,16,30,.18)',x,2,1,h-3);gydWords(q,'IN MEMORIAM',w/2,8,'#3d3c47',2,2,'#d5d4de')}),
  bandS=whTx('gyd|gmb2',139,22,(q,w,h)=>{spR(q,C.sl,0,0,w,h);spR(q,'rgba(20,16,30,.16)',0,0,w,6);spR(q,C.sh,0,h-2.4,w,1.2);spR(q,'rgba(20,16,30,.35)',0,h-1.2,w,1.2);for(let x=8;x<w;x+=44)spR(q,'rgba(20,16,30,.18)',x,2,1,h-3)});
 // the steps, the platform
 for(let i=0;i<3;i++)K.box(-80+i*10,80-i*10,-4*(i+1),-4*i,0,3*(i+1),i%2?C.sl:pcSh(C.sl,1.06),C.st);
 K.box(-128,128,-150,-12,0,9,C.st,C.sd);K.layer();
 whBox(K,-X,X,-146,-26,9,100,C.sd,C.st,{pt:front,s0:side,s1:side});K.layer();
 for(const sg of[-1,1])for(const t of[-141,-86,-31])K.box(sg>0?X:-X-3,sg>0?X+3:-X,t-6,t+6,9,96,C.sl,C.st).box(sg>0?X:-X-4,sg>0?X+4:-X,t-7,t+7,96,100,C.sh,C.sl);
 // the door's frame and its bars, the windows' frames and sills
 K.box(-29,-21,-26,-23,9,87,C.dk,'#34333d').box(21,29,-26,-23,9,87,C.dk,'#34333d').box(-32,32,-26,-22,87,93,C.sl,C.sd);
 for(const x of[-76,76])K.box(x-17,x+17,-26,-22,33,37,C.sh,C.sl).box(x-16,x+16,-26,-23,74,78,C.sl,C.st).box(x-16,x-12,-26,-23.6,37,74,C.st,C.sd).box(x+12,x+16,-26,-23.6,37,74,C.st,C.sd).rod([x,-25,37],[x,-25,74],2,'#2b2933').rod([x-12,-25,54],[x+12,-25,54],2,'#2b2933');
 K.layer();for(let i=0;i<5;i++)K.rod([-16+i*8,-24.2,9],[-16+i*8,-24.2,87],2,'#24222c');for(const h of[33,61])K.rod([-21,-23.6,h],[21,-23.6,h],2.4,'#2e2c37');
 // the columns
 const CS=[-106,-41,41,106];K.layer();for(const s of CS)K.box(s-10,s+10,-29,-12.4,9,14,C.sh,C.sl);K.layer();for(const s of CS)gydShaft(K,s,-20.6,7.2,14,94,14,C.sh,C.sl);
 K.layer();for(const s of CS)K.box(s-10.5,s+10.5,-29.5,-11.6,94,100,C.sh,C.sl);
 K.layer();whBox(K,-131,131,-150,-10.6,100,122,C.sl,C.sl,{pt:band,s0:bandS,s1:bandS});K.layer().box(-135,135,-153,-8.2,122,125.4,C.sh,C.sl);K.layer();
 // the pediment: a winged hourglass in a wreath cut into it
 {const w=131,tx=whTx('gyd|gmp',262,43,(q,W_,H_)=>{gydBl(q,W_,H_,{sd:9,ch:11,bw:30,c:'#84838e'});const m=w;spR(q,'rgba(16,12,26,.35)',0,H_-2,W_,2);q.fillStyle='rgba(16,12,26,.45)';q.beginPath();q.arc(m,26,13.5,0,7);q.fill();q.fillStyle=C.sl;q.beginPath();q.arc(m,26,12,0,7);q.fill();q.fillStyle='#77767f';q.beginPath();q.arc(m,26,9.5,0,7);q.fill();
    q.fillStyle=C.sh;q.beginPath();q.moveTo(m-6,18);q.lineTo(m+6,18);q.lineTo(m+1,26);q.lineTo(m+6,34);q.lineTo(m-6,34);q.lineTo(m-1,26);q.closePath();q.fill();spR(q,C.sd,m-7,17,14,1.6);spR(q,C.sd,m-7,33.6,14,1.6);
    for(const s of[-1,1])for(let i=0;i<4;i++){spR(q,'rgba(16,12,26,.4)',s>0?m+13:m-13-(34-i*7),20+i*4,34-i*7,3.4);spR(q,i%2?C.sl:C.sh,s>0?m+13:m-13-(34-i*7),19+i*4,34-i*7,3)}});
  gydF(K,[[-w,-10,125.4],[w,-10,125.4],[0,-10,167]],[0,1,0],C.st,{tex:tx,O:K.Fr.W3(-w,-10,168.4),Ua:K.Fr.V3(1,0,0),Va:[0,0,-1]})}
 K.layer();gydGable(K,137,-154,-8,125.4,169,'gm','#5a5b66',[C.sl,4.2]);
 // the ornaments at the corners and on the peak
 K.layer();for(const s of[-131,131])K.box(s-5,s+5,-13,-7,125,130,C.sl,C.st).box(s-3,s+3,-12,-8,130,137,C.sh,C.sl);s2Slab(K,[[-5,169],[5,169],[8.5,176],[4,181],[0,187],[-4,181],[-8.5,176]],-10.5,-7,[C.sl,C.st,C.sh,C.sh,C.sh,C.sh,C.sl],C.sh);
 const M=K.done(187);
 const fo=typeof PVMD!='undefined'&&PVMD&&PVMD.obj.find(q=>q.fx=='doorshade'&&Math.hypot(q.x-v.x,q.y-v.y)<60);M.see=1;if(fo){fo.pvh=1;M.also=[gydShade(v,fo)]}return M}
// what moves behind the bars (the map's doorshade effect, kit-graveyard.js: when it comes and which way it goes are the same): a person's shape crossing the lit door,
// red eyes now and then, the bars over it. Painted live only while it crosses (three seconds in ten)
const gydShadeU=(o,t)=>{const ph=cmR(o,0,40),P=8+ph*6,a=t+ph*20,u=a%P;return u>3.2?null:[u/3.2,Math.floor(a/P)%2?1:-1,Math.floor(a/P),ph]};
function gydShade(v,o){const now=()=>performance.now()/1000,Y=v.y-25,hb=[v.x-22,v.y+1,v.x+22,v.y+3];
 return{L:0,W:2,H:87,zt:87,S:[],BX:[],RX:[],HX:[],bb:hb,pf:null,low:1,shadow:()=>{},get live(){return !!gydShadeU(o,now())},draw:(g,c,Z,pr)=>{const S=gydShadeU(o,now());if(!S)return;const[k,dir,n,ph]=S,P=(s,h)=>pr(v.x+s,Y,h),sx=dir*(-34+k*68),step=Math.sin(k*22)*1.4,poly=(L,c_)=>{g.fillStyle=c_;g.beginPath();L.forEach((p,i)=>{const q=P(p[0],p[1]);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();g.fill()};
  g.save();try{const yb=pr(v.x,v.y-10.6,100)[1];g.beginPath();g.rect(v.x-400,yb,800,600);g.clip();   // (under the entablature, which hangs out over the door)
   g.beginPath();[[-20,9],[20,9],[20,86],[-20,86]].forEach((p,i)=>{const q=P(p[0],p[1]);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();g.clip();
   const L=[[-9,9],[-11,34],[-13,56],[-9,64],[-5,66],[-6,72],[-5,79],[0,82],[5,79],[6,72],[5,66],[9,64],[13,56],[11,34],[9,9]];poly(L.map(p=>[sx+p[0]+(p[1]>60?step:0),p[1]]),'rgba(18,10,14,.9)');
   if(k>.3&&k<.7&&cmH(n,ph,41)<.6){g.fillStyle='#ff2a1a';for(const e of[-3.4,1.6]){const q=P(sx+step+e,74);g.fillRect(Math.round(q[0]),Math.round(q[1]),2,2)}}
   for(let i=0;i<5;i++)poly([[-17+i*8,9],[-15+i*8,9],[-15+i*8,86],[-17+i*8,86]],'#24222c');for(const h of[33,61])poly([[-20,h-1.2],[20,h-1.2],[20,h+1.2],[-20,h+1.2]],'#2e2c37')}finally{g.restore()}}}}
// ---- a family mausoleum (mausol): a plinth, a small hall of stone blocks with a pillar on each side of its bronze doors, the word over them, a pitched stone roof with a
// cross at its front. Footprint 100 × 46 ----
function gydMaus(v){const K=pvpKit(v,0),C=GYDC,o=v.o||{},wd=['REST','FAMILY','MORTE'][Math.min(2,Math.floor((+o.vr||0)*3))],
  front=gydBlTx('mf',84,75,{sd:21,ch:12,bw:23,moss:.3},(q,w,h)=>{spR(q,'rgba(12,10,20,.28)',0,0,w,8);const m=w/2;spR(q,C.sd,m-17,9,34,66);spR(q,C.ink,m-15,11,30,64);
   for(const s of[-1,1]){const x=s<0?m-14:m+.6;spR(q,'#5d4a30',x,12,13.4,63);spR(q,'#7b6440',x,12,13.4,1.4);spR(q,'#4a3a26',x+2,16,9.4,24);spR(q,'#4a3a26',x+2,44,9.4,27);spR(q,'#6d5838',x+3,17,7.4,22);spR(q,'#6d5838',x+3,45,7.4,25);spR(q,'#8f7750',x+5.8,20,1.8,16);spR(q,'#8f7750',x+3.6,25,6.2,1.8);spR(q,'#d8b040',s<0?m-3.4:m+1.8,41,1.8,5)}
   spR(q,'rgba(70,130,110,.35)',m-12,58,5,12);spR(q,'rgba(70,130,110,.3)',m+6,20,3,16)}),
  side=gydBlTx('ms',34,75,{sd:23,ch:12,bw:23,moss:.42},(q,w)=>{spR(q,'rgba(12,10,20,.22)',0,0,w,6)}),
  band=whTx('gyd|mb|'+wd,96,17,(q,w,h)=>{spR(q,C.sl,0,0,w,h);spR(q,'rgba(20,16,30,.16)',0,0,w,4);spR(q,'rgba(20,16,30,.4)',0,h-1,w,1);const W=wd.length*8+8;spR(q,C.sd,w/2-W/2,3,W,h-3);spR(q,C.sh,w/2-W/2+1,3,W-2,h-4);tpWords(q,wd,w/2+.5,5,'#34333d',2,2)});
 K.box(-50,50,-46,0,0,5,C.st,C.sd);K.layer();whBox(K,-42,42,-42,-9,5,80,C.sd,C.st,{pt:front,s0:side,s1:side});K.layer();
 for(const s of[-32,32])K.box(s-6.4,s+6.4,-12,-2,5,9,C.sh,C.sl);K.layer();for(const s of[-32,32])gydShaft(K,s,-7,4.8,9,76,10,C.sh,C.sl);K.layer();for(const s of[-32,32])K.box(s-6.6,s+6.6,-12.4,-1.6,76,80,C.sh,C.sl);
 K.layer();whBox(K,-48,48,-44,-1,80,97,C.sl,C.sl,{pt:band});K.layer().box(-51,51,-46,.4,97,99.4,C.sh,C.sl);K.layer();
 gydF(K,[[-47,-1,99.4],[47,-1,99.4],[0,-1,122]],[0,1,0],'#84838e',{tex:whTx('gyd|mp',94,24,(q,w,h)=>{gydBl(q,w,h,{sd:27,ch:8,bw:20,c:'#84838e'});spR(q,C.sh,w/2-1.4,8,2.8,13);spR(q,C.sh,w/2-5,11.4,10,2.6);spR(q,'rgba(16,12,26,.4)',w/2+1.4,9,1,12)}),O:K.Fr.W3(-47,-1,123.4),Ua:K.Fr.V3(1,0,0),Va:[0,0,-1]});
 K.layer();gydGable(K,52,-47,1,99.4,124,'ms','#5a5b66',[C.sl,3]);K.layer().box(-3,3,-3.4,1,123,127,C.sl,C.st).box(-1.6,1.6,-2.4,0,127,142,C.sh,C.sl).box(-5.4,5.4,-2.4,0,134,137.4,C.sh,C.sl);const M=K.done(142);M.see=1;return M}
// ---- the groundskeeper's shed (gshed): plank walls, double doors with braces, one lit window and a dark one, a hipped shingle roof that overhangs, the name board on
// the edge of the roof (under the eaves it could not be read from above), a rake and a spade leaning on the corners. Footprint 120 × 54 ----
function gydShed(v){const K=pvpKit(v,0),WD='#6a4a2c',WL='#7d5a38',WK='#4a321e',I=GYDC.ink,
  pl=(q,w,h,sd)=>{spR(q,WD,0,0,w,h);for(let x=0,i=0;x<w;x+=10,i++){const k=pvHash(i,sd,5);spR(q,k<.35?'#61432a':k>.7?'#735132':WD,x,0,10,h);spR(q,WK,x+9,0,1,h);spR(q,'rgba(255,230,190,.10)',x,0,1,h);for(let j=0;j<3;j++)spR(q,'rgba(30,18,10,.28)',x+2+(pvHash(i,j,sd)*5|0),6+pvHash(j,i,sd+3)*(h-20),1,7+pvHash(i,j,9)*9);for(const y of[9,h-9])spR(q,'rgba(20,14,10,.6)',x+4,y,1.4,1.4)}for(let x=0;x<w;x+=2){const k=pvHash(x,sd,41);if(k<.5)spR(q,'rgba(70,100,56,.4)',x,h-1-k*12,2,1+k*12)}},
  win=(q,x,y,lit)=>{spR(q,I,x-2,y-2,26,28);if(lit){gydGlow(q,x,y,22,24)}else{spR(q,'#24414e',x,y,22,24);spR(q,'#35606f',x+1,y+1,20,9);spR(q,'rgba(200,230,240,.25)',x+3,y+2,3,8)}spR(q,'#3d2a1a',x+10,y,2.4,24);spR(q,'#3d2a1a',x,y+11,22,2.4)},
  front=whTx('gyd|shf',114,85,(q,w,h)=>{pl(q,w,h,1);const m=w/2;win(q,m-52,25,1);win(q,m+30,25,0);
   spR(q,I,m-23,17,46,68);for(const s of[-1,1]){const x=s<0?m-21:m+1;spR(q,'#54391f',x,19,20,66);for(let i=1;i<4;i++)spR(q,'#3c2816',x+i*5,19,1,66);for(const y of[26,50,74])spR(q,'#6b4a2a',x,y,20,4),spR(q,'#3c2816',x,y+4,20,1);q.strokeStyle='#6b4a2a';q.lineWidth=3;for(const[a,b]of[[30,50],[54,74]]){q.beginPath();q.moveTo(s<0?x+2:x+18,b);q.lineTo(s<0?x+18:x+2,a);q.stroke()}
    spR(q,'#2a2a30',s<0?x:x+12,27,8,2);spR(q,'#2a2a30',s<0?x:x+12,75,8,2);spR(q,GYDC.au,s<0?x+16:x+1.4,45,2.6,7)}spR(q,'#2a2a30',m-1,48,2,8);
   spR(q,'rgba(14,8,8,.34)',0,0,w,8);spR(q,'rgba(14,8,8,.18)',0,8,w,6)}),
  side=whTx('gyd|shs',46,85,(q,w,h)=>{pl(q,w,h,2);spR(q,'rgba(14,8,8,.34)',0,0,w,8)}),sh='#4d525e';
 K.box(-60,60,-54,-1,0,3,'#7d7a84','#5e5c66');K.layer();whBox(K,-57,57,-50,-4,3,88,WL,WD,{pt:front,s0:side,s1:side});K.layer();
 for(const s of[-57,57])K.box(s-2.4,s+2.4,-6,-1.8,3,88,WL,'#5a3f26');K.box(-54,-28,-4,-1.6,36,38.4,WL,WD).box(28,54,-4,-1.6,36,38.4,WL,WD).box(-25,25,-4,-2,70,74,WL,WD);
 // the roof: a hip, its rows of shingles, the ridge and hips capped
 K.layer();const e=86,r=126,S=66,R=44,t0=-59,t1=5,tm=-27,sl=Math.hypot(t1-tm,r-e),W3=K.Fr.W3,tS=gydTiles('shs',132,sl,sh,8,13),tE=gydTiles('she',64,46,pcSh(sh,.86),8,13),nl=Math.hypot(S-R,r-e);
 gydQ(K,[-S,tm,r],[S,tm,r],[-S,t1,e],[0,(r-e)/sl,(t1-tm)/sl],tS,{P:[[-R,tm,r],[R,tm,r],[S,t1,e],[-S,t1,e]].map(p=>W3(...p))});gydF(K,[[-R,tm,r],[R,tm,r],[S,t0,e],[-S,t0,e]],[0,-(r-e)/sl,(t1-tm)/sl],sh);
 for(const g of[-1,1])gydQ(K,[g*R,t0,r],[g*R,t1,r],[g*S,t0,e],[g*(r-e)/nl,0,(S-R)/nl],tE,{P:[[g*R,tm,r],[g*S,t0,e],[g*S,t1,e]].map(p=>W3(...p))});
 K.S.push({P:[[-S,t0,e],[S,t0,e],[S,t1,e],[-S,t1,e]].map(p=>W3(...p)),lo:0},{P:[[-R,tm-6,r],[R,tm-6,r],[R,tm+6,r],[-R,tm+6,r]].map(p=>W3(...p)),lo:e});K.hide([[-S,t0],[S,t0],[S,t1],[-S,t1]].map(p=>W3(p[0],p[1],0)),e-3,r,[[-S,t0,e],[S,t0,e],[S,t1,e],[-S,t1,e],[-R,tm,r],[R,tm,r]].map(p=>W3(...p)));
 K.layer();const cp='#6a7080';K.box(-S,S,t1-1,t1+.8,e-4,e,'#5a3f26','#4a321e').rod([-R-1,tm,r+.8],[R+1,tm,r+.8],3,cp);for(const g of[-1,1])K.rod([g*R,tm,r+.5],[g*S,t1,e+.5],2.4,cp).rod([g*R,tm,r+.5],[g*S,t0,e+.5],2.4,cp);
 // the name board nailed on the roof's slope (upright under the eaves nobody could read it from above)
 K.layer();{const n=[0,(r-e)/sl,(t1-tm)/sl],at=(k,u)=>[t1+(tm-t1)*k+n[1]*u,e+(r-e)*k+n[2]*u],a=at(.10,2.2),b=at(.58,2.2),a0=at(.10,.2),w=44,P=(x,p)=>[x,p[0],p[1]];
  gydF(K,[P(-w,a0),P(w,a0),P(w,a),P(-w,a)],[0,.6,-.3],'#4a321e');for(const g of[-1,1])gydF(K,[P(g*w,a0),P(g*w,at(.58,.2)),P(g*w,b),P(g*w,a)],[g,0,0],'#5a3f26');
  gydQ(K,P(-w,b),P(w,b),P(-w,a),n,whTx('gyd|shn',88,24,(q,w_,h)=>{spR(q,'#4a321e',0,0,w_,h);spR(q,'#cdbd95',1.6,1.6,w_-3.2,h-3.2);spR(q,'#b9a77d',1.6,h/2-.6,w_-3.2,1.2);for(let x=9;x<w_;x+=17)spR(q,'rgba(120,96,60,.35)',x,2,5,1);gydWords(q,'GROUNDSKEEPER',w_/2+.6,7,'#33220f',1.5,2);for(const x of[4,w_-6])spR(q,'#4a4a52',x,h/2-1,2,2)}))}
 // the rake on the east corner, the spade on the west one
 K.layer().rod([61.6,3,0],[60.6,-3.4,63],1.9,'#8a5f38').rod([52,-3,65],[69,-3,65],2,'#8d939e');for(let i=0;i<6;i++)K.rod([53+i*3,-2.6,65],[53+i*3,-.4,58.6],1,'#a6acb8');
 K.rod([-62,3.4,11],[-60.4,-3,50],1.9,'#8a5f38').rod([-64,-3.2,50.6],[-57,-3.2,50.6],2,'#6a4a2a').box(-65.6,-58.4,2.6,4,0,12.5,'#c2c8d2','#8d939e');
 const M=K.done(127);M.see=1;return M}
// ---- the bell tower (steeple) of the chapel: a square tower of the chapel's stone, an open belfry with its bell, a slate spire, a gold cross. A little over twice a wall's height. In two pieces: the foot
// sorts among people like any wall; from 80 up it hangs over everyone and over the chapel's roof beside it. Footprint 64 × 62 ----
function gydTower(v){const C=GYDC,K=pvpKit(v,0),Kt=pvpKit(v,0),X=29,t0=-60,t1=-2,tm=-31,o={c:'#8a8693',ch:12,bw:25},quoin=(q,w,h)=>{for(let r=0,y=h;y>0;r++,y-=12){const k=r%2?9:14;for(const x of[0,w-k]){spR(q,'#a5a2ae',x,y-11,k,10);spR(q,'rgba(24,20,32,.4)',x,y-1,k,1);spR(q,'rgba(24,20,32,.4)',x?x-1:k,y-11,1,10)}}},
  eye=(q,m,y)=>{for(const[c,k]of[['rgba(24,20,32,.5)',8.4],['#a9a6b3',7.8],['#807d8b',6],['#15131b',5]]){q.fillStyle=c;q.beginPath();q.arc(m,y,k,0,7);q.fill()}spR(q,'#55535f',m-.8,y-5,1.6,10);spR(q,'#55535f',m-5,y-.8,10,1.6)},
  lo=[31,32,33].map((sd,i)=>gydBlTx('tw'+i,X*2,72,{...o,sd,moss:.34},(q,w,h)=>{quoin(q,w,h)})),up=[34,35,36].map((sd,i)=>gydBlTx('tu'+i,X*2,20,{...o,sd},(q,w,h)=>{quoin(q,w,h);if(!i)eye(q,w/2,10)})),bn=gydBlTx('tb',62,10,{...o,sd:37,ch:11});
 K.box(-32,32,t0-3,t1+2,0,8,C.sl,C.st);K.layer();whBox(K,-X,X,t0,t1,8,80,C.sd,C.st,{pt:lo[0],s0:lo[1],s1:lo[2]});
 whBox(Kt,-X,X,t0,t1,80,100,C.sd,C.st,{pt:up[0],s0:up[1],s1:up[2]});Kt.layer().box(-X-2.6,X+2.6,t0-2.6,t1+2.6,100,104,C.sh,C.sl);Kt.layer().box(-X+1,X-1,t0+1,t1-1,104,104.4,'#17151d','#17151d');
 // the belfry: a pier at each corner, the bell between them (the back piers before it, the front ones after), pointed openings
 const pier=(s,t)=>whBox(Kt,s-6.5,s+6.5,t-6.5,t+6.5,104,133,C.sd,C.st,{pt:gydBlTx('tp',13,29,{...o,sd:41,bw:13,c:'#9a96a3'}),s0:gydBlTx('tp',13,29,{...o,sd:41,bw:13,c:'#9a96a3'}),s1:gydBlTx('tp',13,29,{...o,sd:41,bw:13,c:'#9a96a3'})}),
  fil=(t,n)=>{for(const g of[-1,1])gydF(Kt,[[g*16,t,133],[g*16,t,119],[g*11,t,126],[g*3,t,133]],[0,n,0],'#9a96a3')},fils=(s,n)=>{for(const g of[-1,1])gydF(Kt,[[s,tm+g*16,133],[s,tm+g*16,119],[s,tm+g*11,126],[s,tm+g*3,133]],[n,0,0],'#8a8693')};
 Kt.layer();for(const s of[-22.5,22.5])pier(s,t0+6.5);
 Kt.layer();gydLoft(Kt,[[106,9.4,8.2,0,-10.4],[108,9.8,8.6,0,-10.4],[111,7.4,6.8,0,-10.4],[118,6,5.6,0,-10.4],[122.6,4.6,4.4,0,-10.4],[125,2.2,2.2,0,-10.4]],12,(i,j)=>['#c79a3c','#a87e2c','#8a6622'][(j>>1)%3],{nohide:1});Kt.rod([-16,-10.4,128],[16,-10.4,128],3.4,'#4a321e').rod([0,-10.4,125],[0,-10.4,128],2,'#3a3640');
 Kt.layer();fils(-X,-1);fils(X,1);Kt.layer();for(const s of[-22.5,22.5])pier(s,t1-6.5);fil(t1,1);
 Kt.layer();whBox(Kt,-X-1,X+1,t0-1,t1+1,132,142,C.st,C.st,{pt:bn,s0:bn,s1:bn});Kt.layer().box(-X-5,X+5,t0-5,t1+5,142,145.6,C.sh,C.sl);Kt.layer();
 // the spire
 const b=X+5,H0=145.6,H1=192,sl=Math.hypot(b,H1-H0),W3=K.Fr.W3,sc='#4b4f5b';for(const[ax,g,c]of[['t',1,sc],['s',-1,pcSh(sc,1.14)],['s',1,pcSh(sc,.8)],['t',-1,pcSh(sc,.8)]]){const T=gydTiles('sp'+ax+g,b*2,sl,c,8,11),n=[(H1-H0)/sl*g,b/sl];
  if(ax=='t')gydQ(Kt,[-b,tm,H1],[b,tm,H1],[-b,tm+g*b,H0],[0,n[0],n[1]],T,{P:[[-b,tm+g*b,H0],[b,tm+g*b,H0],[0,tm,H1]].map(p=>W3(...p))});else gydQ(Kt,[0,tm-b,H1],[0,tm+b,H1],[g*b,tm-b,H0],[n[0],0,n[1]],T,{P:[[g*b,tm-b,H0],[g*b,tm+b,H0],[0,tm,H1]].map(p=>W3(...p))})}
 Kt.S.push({P:[[-b,tm-b],[b,tm-b],[b,tm+b],[-b,tm+b]].map(p=>W3(p[0],p[1],H0)),lo:80},{P:[[-9,tm-9],[9,tm-9],[9,tm+9],[-9,tm+9]].map(p=>W3(p[0],p[1],H1-14)),lo:H0});
 Kt.layer();for(const g of[-1,1])for(const e of[-1,1])Kt.rod([g*b,tm+e*b,H0],[0,tm,H1],1.8,'#6d7180');Kt.box(-3,3,tm-3,tm+3,190,193.5,C.au,C.aud).box(-1.5,1.5,tm-1.5,tm+1.5,193.5,213,C.au,C.aud).box(-7.5,7.5,tm-1.5,tm+1.5,203,206.4,C.au,C.aud);
 K.S.push(...Kt.S);const M=K.done(80),U=Kt.done(213);M.H=88;M.see=1;   // (H 88: counted among the tall pieces, V.TL, where gydHid looks)
 U.ov=1;U.h0=78;U.tw=1;
 // solid, but see-through while its picture covers a player who stands behind it
 U.ovf=()=>gydCov(v,[[78,34],[100,34],[122,34],[145,35],[165,22],[185,9]].map(([h,w])=>[h,w,tm-w,tm+w]))?.36:1;M.also=[U];return M}

// ================= the gate =================
// the cemetery arch (cemarch) that stands on this post, if any: its feet rest on the caps, so those posts have no ball on top
const gydArchOf=v=>typeof PVMD!='undefined'&&PVMD&&PVMD.obj.find(q=>q.k=='cemarch'&&Math.abs(Math.abs(q.x-v.x)-76)<8&&v.y-q.y>40&&v.y-q.y<120);
// ---- a gate post (cempost): a pillar of stone blocks on a plinth, a lamp behind glass in its face (lit), a cap, a ball on top. Footprint 46 × 24 ----
function gydPost(v){const K=pvpKit(v,0),C=GYDC,sd=1+Math.floor(s2H(v,1)*5),o={sd:50+sd,ch:10.6,bw:22,c:'#96959f'},
  fr=gydBlTx('po'+sd,34,74,o,(q,w,h)=>{spR(q,'rgba(255,255,255,.10)',0,0,5,h);spR(q,'rgba(16,12,26,.16)',w-6,0,6,h)}),sdT=gydBlTx('ps'+sd,18,74,{...o,sd:58+sd}),
  lamp=whTx('gyd|lp',16,24,(q,w,h)=>{spR(q,GYDC.ink,0,0,w,h);gydGlow(q,2,2,12,20);spR(q,GYDC.ink,7.2,2,1.6,20);spR(q,GYDC.ink,2,11,12,1.4)});
 K.box(-23,23,-24,1,0,10,C.sl,C.sd);K.layer();whBox(K,-17,17,-20,-2,10,84,C.sl,C.st,{pt:fr,nt:fr,s0:sdT,s1:sdT});
 K.layer().box(-11,11,-2,-.2,40,43.4,C.sh,C.sl);whBox(K,-8,8,-2,1,43.4,67,'#2a2833','#1d1b24',{pt:lamp});K.box(-10.5,10.5,-2,2.6,67,70,'#34323e','#24222c');
 K.layer().box(-21,21,-23.5,1.5,84,88,C.sl,C.st).layer().box(-23,23,-25,3,88,94,C.sh,C.sl);
 if(gydArchOf(v))return K.done(94);
 K.layer().box(-15,15,-20,-2,94,97.5,C.sl,C.st).layer();gydLoft(K,[[97.5,4.6,4.6,0,-11],[100,5.4,5.4,0,-11],[101,8,8,0,-11],[105.5,9.6,9.6,0,-11],[110,8.4,8.4,0,-11],[113,4.6,4.6,0,-11]],10,(i,j)=>i<1?C.sd:[C.sh,C.sl,C.sl][(i+j)%3]);
 return K.done(113)}
// ---- the arch over the south gate (cemarch): voussoirs of stone from cap to cap and the name board. The gate is at the bottom edge of the map, always seen from almost
// straight above (the camera stops at the edge), so the board leans back on the arch's crown to be read from there. Over people; see-through while somebody is under it.
// Its picture hangs 79 px north of the posts it stands on: the model stands on the posts ----
function gydArch(v){const K=pvpKit(v,0),C=GYDC,h0=94,n=13,ai=55,bi=40,ao=97,bo=62,D=10.5,{W3,V3}=K.Fr,T=String((v.o||{}).tx||'EVERGREEN REST').toUpperCase().slice(0,18),pt=(k,a,b,t)=>{const q=Math.PI*(1-k/n);return[Math.cos(q)*a,t,h0+Math.sin(q)*b]};
 for(let k=0;k<n;k++){const c=k%2?C.sl:'#9f9ea9',A=pt(k,ai,bi,D),B=pt(k+1,ai,bi,D),E=pt(k+1,ao,bo,D),F=pt(k,ao,bo,D),bk=p=>[p[0],-D,p[2]],q=Math.PI*(1-(k+.5)/n),nx=Math.cos(q)/ao,nz=Math.sin(q)/bo,l=Math.hypot(nx,nz);
  gydF(K,[A,B,E,F],[0,1,0],c);gydF(K,[bk(B),bk(A),bk(F),bk(E)],[0,-1,0],pcSh(c,.86));gydF(K,[bk(F),F,E,bk(E)],[nx/l,0,nz/l],pcSh(c,nz/l>.6?1.08:.96));gydF(K,[bk(B),B,A,bk(A)],[-Math.cos(q),0,-Math.sin(q)],pcSh(c,.6));
  K.S.push({A:W3((A[0]+F[0])/2,0,(A[2]+F[2])/2),B:W3((B[0]+E[0])/2,0,(B[2]+E[2])/2),w:20});K.hide([bk(F),F,E,bk(E)].map(p=>W3(p[0],p[1],0)),Math.min(A[2],B[2]),Math.max(E[2],F[2]),[A,B,E,F].flatMap(p=>[W3(...p),W3(...bk(p))]))}
 K.layer().box(-9,9,-D-2,D+2,130,159,C.sh,C.sl).box(-7,7,-8,2,159,178,C.sl,C.st).box(-9,9,-10,4,178,181.5,C.sh,C.sl).layer();
 // the board: its edge, its face with gold lines and the name, two iron straps down to the arch
 {const a=[21,150],b=[-2,171],w=74,ny=(b[1]-a[1]),nh=(a[0]-b[0]),l=Math.hypot(ny,nh),dn=[ny/l*2.4,nh/l*2.4],P=(s,p,k)=>[s,p[0]+dn[0]*k,p[1]+dn[1]*k];
  for(const s of[-50,50])K.rod([s,8,h0+bo*.82],[s,14,157],2.4,'#2a2a32').rod([s,2,h0+bo*.84],[s,4,166],2.4,'#2a2a32');K.layer();
  gydF(K,[P(-w,a,0),P(w,a,0),P(w,a,1),P(-w,a,1)],[0,nh/l,-ny/l],'#17161d');for(const g of[-1,1])gydF(K,[P(g*w,a,0),P(g*w,b,0),P(g*w,b,1),P(g*w,a,1)],[g,0,0],'#17161d');
  gydQ(K,P(-w,b,1),P(w,b,1),P(-w,a,1),[0,ny/l,nh/l],whTx('gyd|arch|'+T,148,31,(q,W_,H_)=>{spR(q,'#121118',0,0,W_,H_);spR(q,'#2c2b35',1.4,1.4,W_-2.8,H_-2.8);spR(q,GYDC.au,3.4,3.4,W_-6.8,1.8);spR(q,GYDC.au,3.4,H_-5.2,W_-6.8,1.8);spR(q,GYDC.aud,3.4,3.4,1.6,H_-6.8);spR(q,GYDC.aud,W_-5,3.4,1.6,H_-6.8);const k=Math.min(2,(W_-16)/(T.length*4-1));tpWords(q,T,W_/2+1,9,'#0f0e14',k,3);tpWords(q,T,W_/2,8,'#f0deA4',k,3);for(const x of[8,W_-10])spR(q,GYDC.au,x,H_/2-1,2.4,2.4)}));
  K.hide([[-w,a[0]],[w,a[0]],[w,b[0]],[-w,b[0]]].map(p=>W3(p[0],p[1],0)),a[1],b[1]+2,[P(-w,a,1),P(w,a,1),P(w,b,1),P(-w,b,1)].map(p=>W3(...p)));K.S.push({P:[P(-w,a,1),P(w,a,1),P(w,b,1),P(-w,b,1)].map(p=>W3(...p))})}
 const M=K.done(182);M.ov=1;M.ovm=.34;M.h0=88;return M}
// ---- a leaf of the iron gate (irongate; var under 0.5 the left one): hung on its post, swung wide open into the cemetery, the right one sagging from a broken hinge.
// Its bars are drawn again over whoever stands behind it, so people show between them ----
const gydLeaf=o=>{const L=(o.vr!=null?+o.vr:0)<.5,a=(L?80:85)*Math.PI/180,g=L?-1:1;return{g,h:[g*24.6,-13],d:[-g*Math.cos(a),-Math.sin(a)],n:52,drop:L?0:5}};
function gydGate(v){const K=pvpKit(v,0),o=v.o||{},{g,h,d,n,drop}=gydLeaf(o),I='#474754',D='#2e2e38',Lt='#62626f',P=(u,z)=>[h[0]+d[0]*u,h[1]+d[1]*u,Math.max(0,z-drop*u/n)];
 K.rod(P(0,2),P(0,86),3.2,I).rod(P(n,3),P(n,80),3,I);for(const z of[7,34,66])K.rod(P(0,z),P(n,z),2.4,D);
 for(let i=1;i<7;i++){const u=i*n/7;K.rod(P(u,7),P(u,76+(i%2)*3),1.7,I)}K.layer();
 for(let i=0;i<=7;i++){const u=i*n/7,p=P(u,i==0?86:i==7?80:76+(i%2)*3);K.rod([p[0],p[1],p[2]],[p[0],p[1],p[2]+5],3.4,Lt,1.2)}
 for(const[u,z]of[[n*.32,50],[n*.68,50],[n*.32,20.5],[n*.68,20.5]])for(let i=0;i<8;i++){const a=i*.7854,b=a+.7854,q=c=>{const p=P(u+Math.cos(c)*6.4,z+Math.sin(c)*6.4);return p};K.rod(q(a),q(b),1.4,Lt)}
 K.box(h[0]+d[0]*n-2,h[0]+d[0]*n+2,h[1]+d[1]*n-2,h[1]+d[1]*n+2,30-drop,40-drop,'#8a7434','#5e4e22');for(const z of[14,72])K.rod([h[0]+g*4,h[1],z],P(1,z),3,D);
 const M=K.done(88);M.over=1;return M}
const gydGateBase=o=>{const{h,d,n}=gydLeaf(o),x0=Math.min(h[0],h[0]+d[0]*n)-3,x1=Math.max(h[0],h[0]+d[0]*n)+3;return{b:[x0,h[1]+d[1]*n-3,x1,h[1]+3],s:1,so:1}};

// ================= the chapel =================
// ---- stained glass: a pointed window in a wall (wall style stainglass), four pictures in lead: a saint in blue, a dove with rays, a gold cross with a vine, a rose.
// Drawn on the finished stone by the wall's painter; a dark night outside makes them glow (gydLights below) ----
const GYDGC=['#c0392b','#2e86c1','#f1c40f','#27ae60','#8e44ad'];
function gydGlass(i){return whTx('gyd|sg|'+i,26,72,(q,W_,H_)=>{const m=13,arch=(d,top)=>{q.beginPath();q.moveTo(m-d,H_-6);q.lineTo(m-d,22);q.quadraticCurveTo(m-d,top+8,m,top);q.quadraticCurveTo(m+d,top+8,m+d,22);q.lineTo(m+d,H_-6);q.closePath()},ld='#14121b',R=(c,x,y,w,h)=>spR(q,c,x,y,w,h),P=(c,L)=>{q.fillStyle=c;q.beginPath();L.forEach((p,k)=>k?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));q.closePath();q.fill()},C=(c,x,y,r)=>{q.fillStyle=c;q.beginPath();q.arc(x,y,r,0,7);q.fill()};
  q.fillStyle='rgba(16,12,24,.6)';arch(12.6,0);q.fill();q.fillStyle='#bdb9c6';arch(11.8,1);q.fill();q.fillStyle='#8b8794';arch(10.4,3);q.fill();q.fillStyle=ld;arch(9.6,4);q.fill();q.save();arch(9,5);q.clip();
  // the ground: small panes, each a little different
  const bg=[['#2456a8','#2e6cc4','#1d468c'],['#3a78c8','#4a90d8','#2c62ac'],['#a02a34','#b83640','#861f2a'],['#6a2f94','#7c3fa8','#54237a']][i%4];for(let y=4,r=0;y<H_;y+=6,r++)for(let x=3+(r%2)*-3,k=0;x<24;x+=6,k++)R(bg[(r*2+k*3)%3],x,y,5.2,5.2);
  if(i%4==0){// a saint: halo, face, a blue and white robe, hands folded over a red book
   C('#f1c40f',m,20,6);C('#ffe88a',m,20,4.4);P('#8a4a2a',[[m-3,15],[m+3,15],[m+3.4,22],[m-3.4,22]]);R('#f0c8a0',m-2,17,4,5.6);P('#eef2f8',[[m-4,24],[m+4,24],[m+7,64],[m-7,64]]);P('#2a5fc0',[[m-6,26],[m-1.4,25],[m-3.4,64],[m-8,64]]);P('#2a5fc0',[[m+6,26],[m+1.4,25],[m+3.4,64],[m+8,64]]);P('#1d468c',[[m-6,26],[m-4.4,26],[m-6,64],[m-8,64]]);R('#c0392b',m-3,34,6,5);R('#f1c40f',m-.6,34,1.2,5);R('#27ae60',4,60,18,6);R('#1f8a4a',4,63,18,3)}
  else if(i%4==1){// a dove, rays from above, hills below
   P('#f8dc6a',[[m,4],[4,40],[8,42]]);P('#f8dc6a',[[m,4],[22,40],[18,42]]);P('#fff0b0',[[m-1,4],[m+1,4],[m+3,42],[m-3,42]]);P('#ffffff',[[m-8,24],[m-1,28],[m,34],[m+1,28],[m+8,24],[m+4,33],[m+1.6,38],[m+3,44],[m-3,44],[m-1.6,38],[m-4,33]]);R('#e0a020',m-.6,26,1.4,2);P('#27ae60',[[3,54],[10,49],[23,55],[23,68],[3,68]]);P('#1f8a4a',[[3,60],[14,55],[23,61],[23,68],[3,68]]);R('#8e44ad',5,63,16,3)}
  else if(i%4==2){// a gold cross, a vine climbing it
   R('#7a5a10',m-2.4,13,4.8,50);R('#7a5a10',m-7.6,24,15.2,4.8);R('#f1c40f',m-1.6,13.8,3.2,48.4);R('#f1c40f',m-6.8,24.8,13.6,3.2);R('#fff0a0',m-1.6,13.8,1,48.4);for(let k=0;k<5;k++){const y=34+k*6,s=k%2?1:-1;P('#27ae60',[[m+s*1.6,y],[m+s*7,y-4],[m+s*6,y+2]]);C('#8e44ad',m+s*5,y+4,1.6)}R('#2456a8',4,62,18,5)}
  else{// a rose window over two lights
   C('#f1c40f',m,20,8);C(ld,m,20,7);for(let k=0;k<6;k++){const a=k*1.0472;C(k%2?'#c0392b':'#2e86c1',m+Math.cos(a)*4,20+Math.sin(a)*4,2.5)}C('#fff0b0',m,20,1.8);for(const[x,c,d]of[[5,'#c0392b','#e05a4a'],[14.4,'#27ae60','#52c47e']]){R(c,x,34,6.6,30);for(let y=36;y<62;y+=7)P(d,[[x+3.3,y],[x+6,y+3],[x+3.3,y+6],[x+.6,y+3]])}}
  // the lead: a grid of thin lines and the frame's bars
  q.strokeStyle='rgba(18,16,26,.8)';q.lineWidth=.8;for(const y of[13,30,46,58]){q.beginPath();q.moveTo(3,y);q.lineTo(23,y);q.stroke()}for(const x of[m-4.6,m+4.6]){q.beginPath();q.moveTo(x,8);q.lineTo(x,H_);q.stroke()}
  q.fillStyle='rgba(255,255,255,.16)';for(let k=0;k<5;k++)q.fillRect(5+k*1.4,12+k*8,2,6);q.restore();
  // the sill
  spR(q,'#c9c5d2',0,H_-7,26,3.4);spR(q,'#77747f',0,H_-3.6,26,2);spR(q,'rgba(16,12,24,.5)',0,H_-1.6,26,1.6)})}
const gydWinNo=w=>Math.abs(Math.round((w.x0*3+w.y0*7)/13))%4;
function gydWinDraw(g,s,L,pr,w){const T=gydGlass(gydWinNo(w)),sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;pvFaceH(g,T,[0,0,26,72],[s.ax,s.ay],[s.bx,s.by],16,88,pr);g.imageSmoothingEnabled=sm}
// a doorway's head: stone brought down to a pointed arch on both sides of the lintel (over the opening's corners, above everyone's shoulders)
function gydHead(g,s,L,pr){const{lo,hi,U,P}=wmRule(s,pr);if(hi-lo<30)return;const m=(lo+hi)/2,h=(hi-lo)/2,cv=[[1,52],[.94,61],[.8,69],[.58,75],[.3,79],[0,81]],poly=(A,c)=>{g.fillStyle=c;g.beginPath();A.forEach((p,i)=>{const q=P(p[0],p[1]);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();g.fill()};
 for(const e of[-1,1]){const C=cv.map(([k,t])=>[m+e*h*k,t]);poly([[m+e*h,81],...C],pvSh('#a19daa',L));g.strokeStyle=pvSh('#c6c2cf',L);g.lineWidth=2.2;g.beginPath();C.forEach((p,i)=>{const q=P(p[0],p[1]);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.stroke();g.strokeStyle='rgba(18,14,26,.6)';g.lineWidth=1;g.beginPath();C.forEach((p,i)=>{const q=P(p[0],p[1]-1.4);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});
  for(const[k,t]of[[.94,61],[.7,72.4],[.4,77.6]]){const a=P(m+e*h*k,t),b=P(m+e*h*Math.min(1,k+.12),81);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}g.stroke()}}
{const O={c:'#8a8693',moss:.34},ST=wmStone(Object.assign({over:(g,s,H,L,pr,Q,ln,w)=>{if(w.s=='stainglass')gydWinDraw(g,s,L,pr,w)}},O)),DR=(g,s,t0,t1,L,pr,Q,w)=>{ST(g,s,t0,t1,L,pr,Q,w);s._gyL=L;gydHead(g,s,L,pr)};
 PVWMAT[GYDID]=w=>wmOf(w).s!='stone'?null:w.walk?DR:ST;const cap=PVWPM[GYDID].cap;cap.stainglass=cap.sdoor2=cap.sdoor='#9d99a8'}
// ---- the chapel's doors (wall style sdoor2 on this map): two leaves of oak planks with iron straps and ring handles, their tops cut to the pointed arch, folded back
// flat against the wall outside; no post in the middle of the way in ----
function gydLeafTx(hl){return whTx('gyd|dl|'+hl,34,80,(q,W_,H_)=>{const X=x=>hl?x:W_-x,R=(c,x,y,w,h)=>spR(q,c,hl?x:W_-x-w,y,w,h),path=d=>{q.beginPath();q.moveTo(X(d),H_-d*.6);q.lineTo(X(d),27+d);q.quadraticCurveTo(X(W_*.42),6+d,X(W_-d),1+d);q.lineTo(X(W_-d),H_-d*.6);q.closePath()};
  q.fillStyle='#1a1210';path(0);q.fill();q.save();path(1.3);q.clip();R('#6b4526',0,0,W_,H_);for(let x=0,i=0;x<W_;x+=6.6,i++){R(i%2?'#74502f':'#64401f',x,0,5.8,H_);R('rgba(24,12,6,.75)',x+5.8,0,.9,H_);for(let j=0;j<4;j++)R('rgba(30,16,8,.28)',x+1.4+(i*j)%3,10+j*18+(i*5)%9,1,9)}
  for(const y of[34,62]){R('#2b2b33',1,y,26,3.6);R('#45454f',1,y,26,1);R('#2b2b33',25,y-3,3.4,9.6);R('#2b2b33',27,y+.6,4,2.4);for(const x of[5,12,19])R('#5a5a66',x,y+1.2,1.6,1.6)}
  R('#2b2b33',W_-8,46,3,3);q.strokeStyle='#4d4d58';q.lineWidth=1.6;q.beginPath();q.arc(X(W_-6.5),51,3.4,0,7);q.stroke();R('rgba(20,10,6,.35)',0,H_-6,W_,6);q.restore()})}
function gydDoorDraw(f,g,c,pr){const W_=(u,off)=>f.hz?[u,f.pl+off*f.sd]:[f.pl+off*f.sd,u],lf=f.hz?-f.sd:f.sd,ga=g.globalAlpha,bk=f.hz&&f.sd<0&&c.y>f.pl;
 for(const[hx,ex]of f.lv){const side=ex<hx?f.lo:f.hi;g.globalAlpha=ga*(bk?1:(side&&side.al)||1);const d=Math.sign(ex-hx),H0=W_(hx,1.4),F0=W_(ex-d*1.2,1.4),hl=(d<0)==(lf>0),L=hl?H0:F0,R=hl?F0:H0;pvFaceH(g,gydLeafTx(hl?1:0),[0,0,34,80],L,R,0,80,pr);
  const e0=W_(ex-d*1.2,4);pvPoly(g,[pr(F0[0],F0[1],0),pr(e0[0],e0[1],0),pr(e0[0],e0[1],79),pr(F0[0],F0[1],79)],'#4a2e18')}g.globalAlpha=ga}
// (the flat picture of a stone wall, which lies under the standing one, paints its last block past the wall's end: cut to the wall here)
for(const k of['stone','stainglass']){const F=CMWI[k],f0=F.f;F.f=function(g,x,y,w,h,c){if(!(typeof PVMD!='undefined'&&PVMD&&PVMD.id===GYDID&&typeof CMGP!='undefined'&&CMGP))return f0.apply(this,arguments);g.save();try{g.beginPath();g.rect(x,y,w,h);g.clip();f0.call(this,g,x,y,w,h,c)}finally{g.restore()}}}
// under them a worn stone sill; the flat picture of a door on the floor (white leaves, a plank) is left out
for(const k of['sdoor','sdoor2']){const F=CMWI[k],f0=F.f;F.f=function(g,x,y,w,h,c){if(!(typeof PVMD!='undefined'&&PVMD&&PVMD.id===GYDID&&typeof CMGP!='undefined'&&CMGP))return f0.apply(this,arguments);const hz=w>=h,L=hz?w:h,R=(c,a,b,l,d)=>{g.fillStyle=c;hz?g.fillRect(x+a,y+b,l,d):g.fillRect(x+b,y+a,d,l)};R('#3a3843',0,-1.6,L,(hz?h:w)+3.2);for(let i=0;i<L;i+=17)R(['#8b8894','#807d89','#94919d'][Math.floor(i/17)%3],i+.6,-.8,Math.min(16,L-i-1.2),(hz?h:w)+1.6);R('rgba(214,210,224,.28)',L*.28,.6,L*.44,(hz?h:w)*.5)}}
{const d0=sdDoorItem;sdDoorItem=function(w,W,roofAt){const f=d0(w,W,roofAt);if(f&&gydOn()){f.dr=gydDoorDraw;
 // (leaves folded back against the outside are out in the open: they show with the roof down too)
 if(!roofAt(f.hz?f.m:f.pl+12*f.sd,f.hz?f.pl+12*f.sd:f.m,0))f.r=null}return f}}
// flames: a pointed yellow flame with an orange foot; where they are is given to tpLit, so they glow at the wick
const gydFlame=(K,s,t,h,k=1)=>{twCone(K,s,t,1.5*k,h,.2,h+6*k,4,['#ffd24a','#ff9a2a','#ffe27a','#ffb03a']);K.box(s-.7*k,s+.7*k,t-.7*k,t+.7*k,h,h+2.6*k,'#fff6c8','#fff0b0')};
// ---- a candle (candle): a fat one in a dish, wax run down its side ----
function gydCandle(v){const K=pvpKit(v,0),r=s2H(v,2),h=8.5+r*4;K.cyl(3.3,0,1.1,'#8a6a34','#5e4822',9).layer().cyl(2.5,1.1,h,'#f6efda','#ddd3b6',8);K.box(1.2,2.9,-.8,1,1.1,h*.7,'#ece3c8','#d2c7a8').box(-2.8,-1.4,.6,2.2,1.1,h*.5,'#ece3c8','#d2c7a8').layer().box(-.4,.4,-.4,.4,h,h+1.4,'#2a2018','#2a2018');K.layer();gydFlame(K,0,0,h+.8);return tpLit(K.done(h+7),K,[[0,0,h+3.4,'#ffb648',15]])}
// ---- a standing candelabrum (cdl): a brass foot, a turned stem, five branches with their candles ----
function gydCdl(v){const K=pvpKit(v,0),G='#d0a63e',D='#96762a',L=[];for(let i=0;i<3;i++){const a=i*2.094+.52;K.rod([0,0,6],[Math.cos(a)*8,Math.sin(a)*7,.8],2.4,D)}K.cyl(4.4,3,6,G,D,8).layer().rod([0,0,6],[0,0,50],2.2,G).layer();gydLoft(K,[[24,2,2],[27,3.6,3.6],[30,2,2]],8,(i,j)=>j%2?G:D,{nohide:1});
 for(const[s,h]of[[-14,54],[-7.4,58],[7.4,58],[14,54]]){const m=s*.55;K.rod([0,0,42],[m,0,44],1.7,G).rod([m,0,44],[s,0,h-4],1.7,G)}for(const[s,h]of[[-14,54],[-7.4,58],[0,62],[7.4,58],[14,54]]){K.box(s-2.2,s+2.2,-2.2,2.2,h-4,h-2.8,G,D).box(s-1.2,s+1.2,-1.2,1.2,h-2.8,h+5,'#f6efda','#ddd3b6');gydFlame(K,s,0,h+5.2,.85);L.push([s,0,h+8,'#ffb648',12])}return tpLit(K.done(74),K,L)}
// ---- the altar (altar): a stone step, a table under a white cloth with gold hems and a red front, a gold cross, two candlesticks, a chalice, an open book. Footprint 88 × 22 ----
function gydAltar(v){const K=pvpKit(v,0),G='#d8b040',Gd='#9a7a2c',Wt='#f3efe4',
  fr=whTx('gyd|al|f',80,27,(q,w,h)=>{spR(q,Wt,0,0,w,h);for(let x=5;x<w;x+=9){spR(q,'rgba(120,112,120,.22)',x,4,1.2,h-4);spR(q,'rgba(255,255,255,.5)',x+1.4,4,1,h-4)}spR(q,G,0,0,w,3);spR(q,'#fff0b0',0,0,w,1);for(let x=0;x<w;x+=3)spR(q,x%2?G:Gd,x,h-3.4,1.8,3.4);
    spR(q,'#8a1c2a',w/2-11,3,22,h-3);spR(q,'#a82a38',w/2-11,3,4,h-3);spR(q,G,w/2-11,3,1.6,h-3);spR(q,G,w/2+9.4,3,1.6,h-3);spR(q,G,w/2-1.3,7,2.6,15);spR(q,G,w/2-5,11,10,2.6)}),
  sd=whTx('gyd|al|s',18,27,(q,w,h)=>{spR(q,Wt,0,0,w,h);for(let x=4;x<w;x+=6)spR(q,'rgba(120,112,120,.25)',x,4,1.2,h-4);spR(q,G,0,0,w,3);for(let x=0;x<w;x+=3)spR(q,Gd,x,h-3.4,1.8,3.4)}),
  tp=whTx('gyd|al|t',20,84,(q,w,h)=>{spR(q,'#fbf8ef',0,0,w,h);spR(q,G,0,0,w,1.6);spR(q,G,0,h-1.6,w,1.6);spR(q,G,w-1.8,0,1.8,h);spR(q,'#8a1c2a',0,h/2-9,w,18);spR(q,G,0,h/2-9,w,1.2);spR(q,G,0,h/2+7.8,w,1.2);spR(q,'rgba(120,112,120,.18)',3,8,1,h-16)});
 K.box(-45,45,-21,2,0,3.4,'#aaa7b4','#7f7c88');K.layer();whBox(K,-40,40,-18,0,3.4,30,Wt,Wt,{pt:fr,s0:sd,s1:sd});K.layer();whBox(K,-42,42,-19,1,30,32.4,Wt,G,{top:tp});K.layer();
 K.box(-5,5,-14.5,-8.5,32.4,35,G,Gd).box(-3,3,-13.4,-9.6,35,37.4,G,Gd).box(-1.5,1.5,-12.6,-10.4,37.4,63,G,Gd).box(-8.5,8.5,-12.6,-10.4,50,53.4,G,Gd).box(-1.9,1.9,-12.9,-10.1,49.6,53.8,'#ffe88a',G);
 for(const s of[-31,31]){K.cylAt(s,-11,3.4,32.4,33.8,G,Gd,8).cylAt(s,-11,1.2,33.8,42,G,Gd,6).cylAt(s,-11,2.4,42,43.2,G,Gd,8).cylAt(s,-11,1.5,43.2,53,'#f6efda','#ddd3b6',7)}K.cylAt(16,-8,2.2,32.4,33.4,G,Gd,8).cylAt(16,-8,.9,33.4,37,G,Gd,6);gydLoft(K,[[37,1.4,1.4,16,-8],[39,3,3,16,-8],[43,3.4,3.4,16,-8]],8,(i,j)=>j%2?G:Gd,{nohide:1});
 // the book, open on its stand
 K.box(-23,-9,-7,3-2,32.4,34.6,'#5a2a1e','#3e1c14').box(-22,-16.4,-6.2,.2,34.6,36,'#f4eedc','#d8d0b8').box(-15.6,-10,-6.2,.2,34.6,36,'#f4eedc','#d8d0b8');K.layer();const L=[];for(const s of[-31,31]){gydFlame(K,s,-11,53);L.push([s,-11,56,'#ffb648',18])}return tpLit(K.done(63),K,L)}
// ---- a pew (pew): an unturned one faces north, to the altar: carved ends, a seat, a back with a shelf of hymn books behind it. Footprint 118 × 15 ----
function gydPew(v){const K=pvpKit(v,0),W_='#7c5230',D='#573618',L='#93653e',hw=59,end=[[-7,0],[7,0],[7,28],[5.8,33],[3.4,35.4],[1.6,33],[.8,27],[-2,20],[-7,17]];
 K.box(-hw+3,hw-3,3.4,6.4,2,31,W_,D,{pt:whTx('gyd|pw|b',112,29,(q,w,h)=>{spR(q,W_,0,0,w,h);for(let x=0;x<w;x+=28){spR(q,'rgba(30,16,8,.55)',x+1,5,1,h-9);spR(q,L,x+2,5,1,h-9)}spR(q,L,0,0,w,1.6);spR(q,D,0,h-4,w,1.4)}),nt:whTx('gyd|pw|f',112,29,(q,w,h)=>{spR(q,pcSh(W_,.92),0,0,w,h);for(let x=0;x<w;x+=28)spR(q,'rgba(30,16,8,.5)',x+1,3,1,h);spR(q,L,0,0,w,1.6)})});
 K.box(-hw+3,hw-3,-6,3.4,11.6,14,L,D).box(-hw+3,hw-3,-4.6,-3.4,2,11.6,D,D);K.layer().box(-hw+3,hw-3,3,7,31,33,L,D).box(-hw+4,hw-4,6.4,10,17,18.4,W_,D).box(-hw+4,hw-4,9.2,10,18.4,20.4,W_,D);
 for(let i=0;i<6;i++){const s=-46+i*17+s2H(v,i)*7,c=['#7a1f28','#2a3f6a','#3a2a20','#24503a'][Math.floor(s2H(v,i+9)*4)];if(s2H(v,i+3)>.3)K.box(s-2.6,s+2.6,6.8,9,18.4,24.5,c,pcSh(c,.7))}K.layer();
 for(const g of[-1,1]){twExtr(K,end,g*hw-(g>0?3.4:0),g*hw+(g<0?3.4:0),[D,L,L,L,L,L,W_,L,W_],W_,'s');const s=g*(hw+.3);gydF(K,[[s,-3,9],[s,3.6,9],[s,3.6,15],[s,-3,15]],[g,0,0],D);gydF(K,[[s+g*.2,-.4,17],[s+g*.2,1.4,17],[s+g*.2,4,28],[s+g*.2,2.2,28]],[g,0,0],L)}return K.done(35.4)}
// ---- an open coffin (coffin whose var, or its place, says so): no lid, white satin inside and whoever was in it ----
function gydCoffin(v){const o=v.o||{},r=o.vr!=null?+o.vr:cmH(o.x,o.y,3);if(!(r>.6))return s2Coffin(v);const K=pvpKit(v,0),c=twC(o,'#5a3a22'),lt=pcSh(c,1.2),dk=pcSh(c,.66),P=[[-6.5,-31],[6.5,-31],[14,-16],[8,31],[-8,31],[-14,-16]],I=P.map(p=>[p[0]*.8,p[1]*.93]),n=6,{W3,V3}=K.Fr;
 s2Prism(K,P,0,14,c,[c,dk,c,dk,c,dk]);K.F.splice(K.F.length-1,1);K.layer();K.F.push({P:I.map(p=>W3(p[0],p[1],3)),n:[0,0,1],col:'#d9d2c2',tex:whTx('gyd|cfin',24,58,(q,W_,H_)=>{spR(q,'#e4ddce',0,0,W_,H_);for(let y=0;y<H_;y+=7){spR(q,'#cbc3b2',0,y,W_,1.4);spR(q,'#f4efe4',0,y+1.6,W_,1)}spR(q,'rgba(70,40,30,.35)',7,18,11,26);
   const B='#f1ead6',S='#8d8470';spR(q,S,8,4,9,9);spR(q,B,8,3,8,8);spR(q,'#2a2420',9.4,6,2,2.4);spR(q,'#2a2420',12.8,6,2,2.4);spR(q,B,10,11,4,2.4);spR(q,B,11.4,14,1.8,20);for(let i=0;i<5;i++)spR(q,i%2?B:'#ddd5be',7.4+(i>3?1:0),16+i*3,9.6-(i>3?2:0),1.6);spR(q,B,8,33,8.6,3);for(const x of[8,14])spR(q,B,x,36,2,15);for(const x of[5,17.4])spR(q,B,x,16,1.8,12);spR(q,B,7,27,9,1.8)}),O:W3(-12,-29,3),Ua:V3(1,0,0),Va:V3(0,1,0)});
 for(let i=0;i<n;i++){const a=I[i],b=I[(i+1)%n],A=P[i],B=P[(i+1)%n],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,g=nx*mx+ny*my>0?-1:1;gydF(K,[[a[0],a[1],3],[b[0],b[1],3],[b[0],b[1],14],[a[0],a[1],14]],[nx*g,ny*g,0],i%2?'#b9ad98':'#cfc5b0');gydF(K,[[A[0],A[1],14],[B[0],B[1],14],[b[0],b[1],14],[a[0],a[1],14]],[0,0,1],i%2?lt:pcSh(c,1.1))}
 K.layer();for(const s of[-1,1])for(const t of[-18,2,20])K.box(s*(t<-10?13.6:t<10?12:10)-1,s*(t<-10?13.6:t<10?12:10)+1,t-3,t+3,6,8.4,'#d8c070','#a08a3c');gydLoft(K,[[3,2.6,3,0,-23],[6,4.2,4.4,0,-23],[9,3.6,3.8,0,-23],[10.6,1.6,1.8,0,-23]],8,()=>'#f1ead6',{nohide:1});for(const s of[-1.8,1.8])K.box(s-.9,s+.9,-20,-18.4,6,8.4,'#241e1a','#241e1a');return K.done(14)}
// ---- a stone figure on a post (statue under the chapel's roof: two of them by the altar); outside it is the cemetery's stone post (section2.js) ----
function gydStatue(v){if(!(typeof whUnder=='function'&&whUnder(v.x,v.y)))return s2Post(v);const K=pvpKit(v,0),C=['#c4c1cc','#a5a2ae','#85828f'];K.box(-9,9,-9,9,0,5,C[0],C[1]).layer().box(-6.6,6.6,-6.6,6.6,5,30,C[0],C[1]).layer().box(-8.4,8.4,-8.4,8.4,30,34,C[0],C[1]).layer();
 gydRobe(K,34,{C,h:44,w:7,d:5.6});return K.done(82)}
// ================= the crypt =================
// ---- a sarcophagus (sarco): a stone chest with carved panels; var under 0.34 its lid is on, under 0.67 it is slid half off, above that it is broken: one half still on
// the chest, the other fallen against it. The open ones are hollow, with bones in them. Footprint 68 × 30 ----
function gydSarco(v){const K=pvpKit(v,0),C=GYDC,o=v.o||{},r=o.vr!=null?+o.vr:0,k=r<.34?0:r<.67?1:2,sd=Math.floor(s2H(v,4)*3),
  pan=(q,x,y,w,h)=>{spR(q,C.sd,x,y,w,h);spR(q,'rgba(16,12,26,.45)',x,y,w,1.4);spR(q,'rgba(16,12,26,.45)',x,y,1.4,h);spR(q,'#7d7c87',x+2,y+2,w-3,h-3);const m=x+w/2+.5,n=y+h/2+.5;q.fillStyle=C.sl;for(const[a,b]of[[0,-2.4],[0,2.4],[-2.4,0],[2.4,0]]){q.beginPath();q.arc(m+a,n+b,2.3,0,7);q.fill()}q.fillStyle=C.sd;q.beginPath();q.arc(m,n,1.5,0,7);q.fill()},
  cr=(q,w,h)=>{if(sd!=1){q.strokeStyle='rgba(20,16,30,.55)';q.lineWidth=.9;q.beginPath();q.moveTo(w*.74,0);q.lineTo(w*.7,h*.35);q.lineTo(w*.78,h*.6);q.lineTo(w*.73,h);q.stroke()}for(let i=0;i<12;i++)spR(q,'rgba(66,104,58,.35)',(i*13+sd*5)%w,h-1-(i*5)%6,3,2)},
  long=whTx('gyd|sa|l'+sd,62,24,(q,w,h)=>{spR(q,C.st,0,0,w,h);spR(q,C.sh,0,0,w,1.2);spR(q,C.sd,0,h-3,w,3);for(const x of[4,24,44])pan(q,x,4,14,14);cr(q,w,h)}),end=whTx('gyd|sa|e'+sd,24,24,(q,w,h)=>{spR(q,C.st,0,0,w,h);spR(q,C.sh,0,0,w,1.2);spR(q,C.sd,0,h-3,w,3);pan(q,5,4,14,14);cr(q,w,h)}),dk=whTx('gyd|sa|d',8,8,q=>spR(q,'#24222d',0,0,8,8));
 // a lid, or a part of one from p to q along it, turned by an angle a: a slab, a raised panel, a cross cut in relief
 const part=(s,t,a,f)=>{const L=sgSub(K,v,s,t,a,0);f(L);sgJoin(K,L);K.layer()},lid=(s,t,a,h,p,q_)=>{K.layer();part(s,t,a,L=>L.box(p,q_,-15,15,h,h+5,C.sh,C.sl));part(s,t,a,L=>L.box(Math.max(p,-30),Math.min(q_,30),-10.5,10.5,h+5,h+8.4,C.sl,C.st));
  part(s,t,a,L=>{if(p<-6&&q_>6)L.box(-2,2,-7.4,7.4,h+8.4,h+9.6,C.sh,C.sl);L.box(Math.max(p+4,-13),Math.min(q_-6,13),-1.9,1.9,h+8.4,h+9.6,C.sh,C.sl)})};
 K.box(-34,34,-15,15,0,4,C.sl,C.sd);K.layer();
 if(!k){whBox(K,-31,31,-12,12,4,28,C.st,C.st,{pt:long,nt:long,s0:end,s1:end});lid(0,0,0,28,-34,34);return K.done(38)}
 // hollow: the far walls and the floor first, then the near wall
 whBox(K,-31,31,-12,-8.6,4,28,C.sl,C.st,{pt:dk,nt:long});whBox(K,-31,-27.6,-8.6,8.6,4,28,C.sl,C.st,{s0:end,s1:dk});whBox(K,27.6,31,-8.6,8.6,4,28,C.sl,C.st,{s0:dk,s1:end});K.box(-27.6,27.6,-8.6,8.6,7,8,'#1b1922','#1b1922');K.layer();
 gydLoft(K,[[8,2.8,2.6,-19,-2],[11,4.2,4,-19,-2],[14,3.6,3.4,-19,-2],[15.6,1.6,1.6,-19,-2]],8,()=>'#e9e4d2',{nohide:1});K.box(-20.6,-19.4,1,2.2,10.6,12.8,'#2a2420','#2a2420').box(-18.4,-17.2,1,2.2,10.6,12.8,'#2a2420','#2a2420');for(let i=0;i<4;i++)K.rod([-12+i*3.4,-5,8.6],[-12+i*3.4,4,8.6],1.5,i%2?'#d8d2bc':'#e9e4d2');K.rod([-14,-.6,9.8],[2,-.6,9.8],1.7,'#e9e4d2').rod([4,-4,8.8],[20,-2,8.8],2,'#e9e4d2').rod([5,3,8.8],[19,4.6,8.8],2,'#d8d2bc');
 K.layer();whBox(K,-31,31,8.6,12,4,28,C.sl,C.st,{pt:long,nt:dk});K.layer();
 if(k==1)lid(15,-4,.2,28,-34,34);
 else{lid(14,-1,-.08,28,-6,22);twExtr(K,[[13,17],[27.5,0],[31.5,3.4],[17,20.6]],-31,-5,[C.st,C.sl,C.sl,C.sd],C.st,'s');gydQ(K,[-31,17.1,20.7],[-5,17.1,20.7],[-31,31.6,3.5],[0,.77,.64],whTx('gyd|sa|bl',26,23,(q,w,h)=>{spR(q,C.sl,0,0,w,h);spR(q,C.sh,0,0,w,1.4);spR(q,C.sh,0,0,1.4,h);spR(q,C.sd,4,4,w-4,1.2);spR(q,C.sd,4,4,1.2,h-8);spR(q,C.sd,4,h-5,w-4,1.2);spR(q,C.sh,9,9,w-9,3.6);spR(q,C.sd,9,12.6,w-9,1.2);q.fillStyle='rgba(16,12,26,.75)';q.beginPath();q.moveTo(w,0);q.lineTo(w-3,4);q.lineTo(w-1,9);q.lineTo(w-5,14);q.lineTo(w-2,19);q.lineTo(w-4,h);q.lineTo(w,h);q.fill();for(let i=0;i<8;i++)spR(q,'rgba(66,104,58,.4)',(i*7)%20,h-2-(i*3)%7,3,2)}));K.box(1,6,17,22,0,3.6,C.sl,C.st).box(-1,2.4,24,27,0,2.4,C.sl,C.sd)}
 return K.done(38)}
// ---- a column of the crypt (column): a square base, a fluted shaft, a capital with scrolls; under the open sky it carries nothing any more ----
function gydCol(v){const K=pvpKit(v,0),C=GYDC;K.box(-10,10,-20,0,0,5,C.sl,C.sd).layer().box(-8.4,8.4,-18.4,-1.6,5,9,C.sh,C.sl).layer();gydShaft(K,0,-10,7.4,9,89,16,C.sh,C.sl);K.layer().cylAt(0,-10,8.2,87,90,C.sh,C.sl,12).layer().box(-9,9,-19,-1,90,95,C.sl,C.st,{long:whTx('gyd|cap',20,6,(q,w,h)=>{spR(q,C.sl,0,0,w,h);for(const x of[3.4,w-3.4]){q.fillStyle=C.sd;q.beginPath();q.arc(x,3,2.6,0,7);q.fill();q.fillStyle=C.sh;q.beginPath();q.arc(x,3,1.3,0,7);q.fill()}})}).layer().box(-9.8,9.8,-19.8,-.2,95,98,C.sh,C.sl,{top:whTx('gyd|ctop|'+Math.floor(s2H(v,3)*3),20,20,(q,w,h)=>{const k=Math.floor(s2H(v,3)*3);spR(q,C.sh,0,0,w,h);q.strokeStyle=C.sl;q.lineWidth=1.4;q.strokeRect(2.7,2.7,w-5.4,h-5.4);spR(q,'#a09fab',5,5,w-10,h-10);spR(q,C.sd,w/2-1.5,h/2-1.5,3,3);spR(q,C.dk,w/2-1,h/2-1,2,2);
   // a crack, a chipped corner, lichen
   q.strokeStyle=C.sd;q.lineWidth=.8;q.beginPath();q.moveTo(k?1:w-1,6+k*3);q.lineTo(k?6:w-6,8+k);q.lineTo(k?9:w-8,5+k*4);q.stroke();q.fillStyle=C.st;q.beginPath();k==1?(q.moveTo(w,0),q.lineTo(w-5,0),q.lineTo(w,4)):(q.moveTo(0,h),q.lineTo(5,h),q.lineTo(0,h-4));q.closePath();q.fill();spR(q,'rgba(86,110,70,.5)',k*5+3,h-6,3,2);spR(q,'rgba(86,110,70,.4)',w-7,k*4+3,2,3)})});return K.done(98)}
// ---- the fire bowl (brazier): a stone foot, a short column, an iron bowl of coals at a person's waist. The fire the map puts on it burns in the bowl ----
function gydBrazier(v){const K=pvpKit(v,0),C=GYDC,fo=typeof PVMD!='undefined'&&PVMD?PVMD.obj.find(q=>q.fx=='fire'&&Math.hypot(q.x-v.x,q.y-v.y)<44):null;if(fo)fo.pvh=1;K.cyl(13,0,4,C.sl,C.sd,10).layer().cyl(10,4,7,C.sh,C.sl,10).layer();gydLoft(K,[[7,6.6,6.6],[10,5.2,5.2],[20,4.8,4.8],[25,6.4,6.4],[28,8,8]],10,(i,j)=>j%2?C.sl:C.st);K.layer();
 whCone(K,0,0,8,20,27,39,[[27,'#3a3a44'],[33,'#4a4a56']],14);K.layer().ring(17.4,21,38.4,41.4,'#5c5c6a','#2f2f38',0,Math.PI*2,14,'#7a2a14').layer().disc(17.4,38.6,'#8a2a12',14).disc(12,38.8,'#e0561c',12).disc(6.4,39,'#ffc04a',10);for(let i=0;i<7;i++){const a=i*.898,r=8+(i%3)*3;K.box(Math.cos(a)*r-2.2,Math.cos(a)*r+2.2,Math.sin(a)*r-1.8,Math.sin(a)*r+1.8,38.8,41.6+(i%2),i%2?'#ff8a2a':'#5a2016',i%2?'#c8401a':'#2c1512')}
 if(fo){const e={fx:'fire',x:fo.x,y:fo.y,sc:1,o:{glow:1}},c0=K.Fr.W3(0,0,40);K.hook((g,pr)=>{const p=pr(c0[0],c0[1],c0[2]);fxPixFire(g,e,performance.now()/1000,p[0],p[1]+3,cl(+fo.sc||1,.25,4)*.62)})}return K.done(42)}
// ================= the statues =================
// a robed figure from z up: {C: [light, middle, dark], h its height, w, d half its width and depth at the hem, hd: its head's colour, bow: how far it bends forward,
// hands: folded in front of it, veil: a hood over the hair}
function gydRobe(K,z,o){const{C,h,w,d}=o,b=o.bow||0,f=(i,j)=>{const m=j%10;return i==0?(m%3==1?C[2]:C[1]):m%3==0?C[0]:m%3==1?C[1]:i<2?C[2]:C[1]};
 gydLoft(K,[[z,w*1.08,d*1.1],[z+h*.06,w,d],[z+h*.44,w*.7,d*.78,0,b*.2],[z+h*.6,w*.76,d*.82,0,b*.45],[z+h*.72,w*.9,d*.74,0,b*.7],[z+h*.785,w*.62,d*.6,0,b*.85],[z+h*.82,w*.3,d*.36,0,b]],10,f);K.layer();
 if(o.hands!==0){for(const g of[-1,1])K.rod([g*w*.82,b*.7,z+h*.71],[g*w*.74,d*.72+b*.5,z+h*.53],w*.34,C[g<0?0:1]).rod([g*w*.74,d*.72+b*.5,z+h*.53],[g*.6,d*1.06+b*.6,z+h*.62],w*.3,C[0]);K.layer().box(-1.1,1.1,d*1.02+b*.6,d*1.02+b*.6+1.8,z+h*.6,z+h*.7,C[0],C[1]);K.layer()}
 const H=o.hd||C[0],r=w*.42;gydLoft(K,[[z+h*.8,r*.5,r*.5,0,b+.4],[z+h*.835,r*.86,r*.9,0,b+.6],[z+h*.89,r,r*1.05,0,b+.6],[z+h*.95,r*.86,r*.9,0,b+.2],[z+h*.985,r*.4,r*.45,0,b]],10,(i,j)=>j==0||j==9||j==1?H:C[1]);
 // the hair or veil round the back of the head, the eyes' shadow
 K.layer();K.box(-r*.62,-r*.2,b+r*1.02+.5,b+r*1.02+.9,z+h*.885,z+h*.9,C[2],C[2]).box(r*.2,r*.62,b+r*1.02+.5,b+r*1.02+.9,z+h*.885,z+h*.9,C[2],C[2]);return K}
// a wing: three rows of feathers on a frame turned back from the shoulder (g −1 left, 1 right), its foot at (s, t), from h0 up, k its size
function gydWing(K,v,g,s,t,h0,k,C,an=.26){const L=sgSub(K,v,s,t,-g*an,0),O=[[-1,12],[2,24],[7,34],[13.4,40],[19.6,41],[24.6,36],[27,27],[26.6,14],[24,1],[19.4,-11],[14,-20],[11.6,-13],[8,-8],[4,-2],[0,2]].map(p=>[g*p[0]*k,h0+p[1]*k]),x0=Math.min(...O.map(p=>p[0])),x1=Math.max(...O.map(p=>p[0])),y1=h0+41*k,y0=h0-20*k,
  tx=whTx('gyd|wg2|'+g+'|'+k.toFixed(2)+C[0],(x1-x0),(y1-y0),(q,w,h)=>{spR(q,C[1],0,0,w,h);const X=u=>g>0?u*w:(1-u)*w;
   // six long feathers fanning down from the wing's bend, a row of short ones over their roots, the smooth leading edge
   for(let i=0;i<6;i++){const u=.96-i*.155,y=h*(.18+i*.055),l=h*(.62-i*.045);q.save();q.translate(X(u),y);q.rotate(g*(.1+i*.09));spR(q,C[2],-3.1*k,0,6.2*k,l);spR(q,i%2?C[0]:pcSh(C[0],1.08),-2.3*k,0,4.6*k,l-1.6*k);spR(q,pcSh(C[0],1.22),-2.3*k,0,1.1*k,l-1.6*k);q.restore()}
   for(let i=0;i<5;i++){const u=.9-i*.18,y=h*(.05+i*.05);q.save();q.translate(X(u),y);q.rotate(g*(.1+i*.12));spR(q,C[2],-3.4*k,0,6.8*k,15*k);spR(q,pcSh(C[0],1.12),-2.6*k,0,5.2*k,13.4*k);q.restore()}
   q.strokeStyle=pcSh(C[0],1.24);q.lineWidth=2.6*k;q.beginPath();q.moveTo(X(.02),h*.5);q.quadraticCurveTo(X(.2),h*.06,X(.7),1);q.lineTo(X(1),h*.16);q.stroke()});
 s2Slab(L,O,-1.3*k,1.3*k,[C[0],C[1]],C[1],tx,[x0,x1,y0,y1]);sgJoin(K,L);return K}
// ---- the big angel (bigang): a plinth with a carved plate, a praying figure with her head bowed, tall wings. Footprint 34 × 24 ----
function gydAngel(v){const K=pvpKit(v,0),n=Math.floor(s2H(v,3)*3),C=[['#bdbcc7','#9a99a5','#73727e'],['#b6b8bd','#94969d','#6e7078'],['#c0bcb5','#9d9992','#77736c']][n],pl=whTx('gyd|an|'+n,28,16,(q,w,h)=>{spR(q,C[1],0,0,w,h);spR(q,C[2],3,2,w-6,h-5);spR(q,C[0],4,3,w-8,h-7);spR(q,C[2],7,5,w-14,1.4);spR(q,C[2],9,8,w-18,1.4);for(let i=0;i<8;i++)spR(q,'rgba(72,112,60,.4)',(i*7+n*3)%(w-3),h-1-(i*3)%5,3,2)});
 K.box(-17,17,-12,12,0,5,C[0],C[2]);K.layer();whBox(K,-14,14,-9.4,9.4,5,21,C[0],C[1],{pt:pl});K.layer().box(-15.6,15.6,-11,11,21,24.4,C[0],C[1]);K.layer();
 for(const g of[-1,1])gydWing(K,v,g,g*3,-5.4,62,1.04,C);K.layer();gydRobe(K,24.4,{C,h:64,w:10,d:8,bow:1.6});return K.done(107)}
// ---- the hooded one (reaper): a plinth, a dark robe in folds, an empty hood with two pale eyes, bony hands on a scythe whose blade hangs over its head. Footprint 36 × 24 ----
function gydReaper(v){const K=pvpKit(v,0),C=GYDC,R=['#5a5a67','#464652','#32323c'],pl=whTx('gyd|rp',30,15,(q,w,h)=>{gydBl(q,w,h,{sd:71,ch:7.5,bw:15,c:C.st});spR(q,C.sd,5,2.4,w-10,h-5);spR(q,C.sh,6,3.4,w-12,h-7);tpWords(q,'MORS',w/2+.5,4.6,'#33323c',1,1.4)});
 K.box(-18,18,-12,12,0,4,C.sl,C.sd);K.layer();whBox(K,-15,15,-9.6,9.6,4,19,C.sl,C.st,{pt:pl});K.layer().box(-16.6,16.6,-11,11,19,22,C.sh,C.sl);K.layer();
 const z=22,f=(i,j)=>{const m=j%12;return i==0?R[m%2?2:1]:m%4==0?R[0]:m%4==2?R[2]:R[1]};
 gydLoft(K,[[z,13.4,9],[z+3,12.4,8.4],[z+24,9.4,6.6],[z+38,9.8,6.8],[z+47,11,6.8],[z+51,8.6,6.2,0,.4]],12,f);K.layer();
 // the hood: deep, pointed back; the dark in it, the eyes
 gydLoft(K,[[z+48,7,6.4,0,.2],[z+54,7.8,7.4,0,.6],[z+62,7.2,7.2,0,.2],[z+68,4.6,5,0,-1.4],[z+72,1.2,1.4,0,-4]],10,(i,j)=>j==0?'#121118':R[j%3?1:0]);
 gydF(K,[[-3.6,7.9,z+52],[3.6,7.9,z+52],[4.6,8.1,z+57],[3.4,7.5,z+63],[0,7,z+66],[-3.4,7.5,z+63],[-4.6,8.1,z+57]],[0,1,.05],'#0c0b10');K.layer();for(const s of[-1.9,1.9])K.box(s-.85,s+.85,8.1,8.7,z+57.6,z+59.6,'#d6e4f4','#d6e4f4');
 // the scythe: its shaft in both hands, the blade out over the hood
 K.layer().rod([16,5.4,z],[13.4,4.2,z+78],2.1,'#74603f').rod([15.2,5,z+27],[12,7.4,z+28],1.6,'#74603f');s2Slab(K,[[13,z+75],[13.6,z+79.6],[4,z+82],[-8,z+79],[-18,z+71],[-22.6,z+62.6],[-15,z+69.4],[-5,z+74.4],[4,z+76]],3.4,4.8,['#9aa0ae','#d8dce6','#d8dce6','#d8dce6','#c2c8d4','#767c8a'],'#aab0bd');
 K.layer().rod([9.4,1,z+45],[12,7,z+38],5,R[1]).rod([12,7,z+38],[14.6,5.6,z+44],3.6,R[0]).rod([-9.4,1,z+45],[-6,8.4,z+35],5,R[0]).rod([-6,8.4,z+35],[12.6,7,z+29.6],3.8,R[1]);for(const[s,t,h]of[[14.4,5.2,45],[13.6,5.8,29.4]])K.box(s-2.2,s+2.2,t-1.8,t+2.6,z+h-1.8,z+h+1.8,'#d8d4c4','#b0ab98');return K.done(z+82)}
// ================= graves dug up from below =================
const GYDE=['#6b4c2f','#5e4329','#775737','#49331f'];   // turned earth
// a heap of earth at (s, t): a big lump, two smaller ones against it, clods round its foot
function gydHeap(K,s,t,R,H,sd){const c=(i,j)=>GYDE[(i*2+j+(sd|0))%3];spLump(K,s,t,R,H,sd,c,[[0,1],[.32,.92],[.66,.66],[.9,.36],[1,.16]]);K.layer();spLump(K,s-R*.55,t+R*.42,R*.5,H*.5,sd+2.3,(i,j)=>GYDE[(i+j)%2],[[0,1],[.55,.82],[1,.34]]);spLump(K,s+R*.62,t+R*.3,R*.42,H*.42,sd+4.1,(i,j)=>GYDE[(i+j+1)%3],[[0,1],[.55,.8],[1,.34]]);
 K.layer();for(let i=0;i<7;i++){const a=i*.9+sd,r=R*(1.02+(pvHash(i,sd*10|0,3)-.3)*.22),x=s+Math.cos(a)*r,y=t+Math.sin(a)*r*.86,k=1.4+pvHash(i,sd*10|0,9)*1.6;K.box(x-k,x+k,y-k*.8,y+k*.8,0,k*1.3,GYDE[i%3],GYDE[3])}return K}
// a spade standing in the ground (or, turned, leaning back on what is behind it): lean how far its top is back
function gydSpade(K,s,t,h0,l,ln,ls=0){const at=u=>[s+ls*u,t-ln*u,h0+l*u];K.box(s-3.8,s+3.8,t-.8,t+.8,h0,h0+9.6,'#aab2be','#7e8692');K.layer().rod(at(.18),at(.96),1.9,'#8a5f38');const a=at(1);K.rod([a[0]-3.6,a[1],a[2]],[a[0]+3.6,a[1],a[2]],2.2,'#6a4a2a').rod([a[0]-3,a[1],a[2]-4],[a[0]-3.4,a[1],a[2]],1.5,'#6a4a2a').rod([a[0]+3,a[1],a[2]-4],[a[0]+3.4,a[1],a[2]],1.5,'#6a4a2a');return K}
// a hole in the ground, s0..s1 × t0..t1, dp deep: its earth walls and floor, seen only through the opening (drawn into a model's picture before its other parts)
function gydPit(K,M,s0,s1,t0,t1,dp){const d0=M.draw,{W3}=K.Fr,wall=whTx('gyd|pit',50,34,(q,w,h)=>{spR(q,'#4a3420',0,0,w,h);spR(q,'#2f3a20',0,0,w,2);spR(q,'#3c2a1a',0,2,w,5);spR(q,'#5c4229',0,9,w,4);spR(q,'#3a2818',0,16,w,3);for(let i=0;i<26;i++)spR(q,i%3?'#6e4e30':'#8a8578',(i*17)%w,4+(i*11)%22,2+(i%3),1.4);const g=q.createLinearGradient&&q.createLinearGradient(0,0,0,h);if(g&&g.addColorStop){g.addColorStop(0,'rgba(8,5,6,0)');g.addColorStop(1,'rgba(8,5,6,.86)');q.fillStyle=g;q.fillRect(0,0,w,h)}});
 M.draw=(g,c,Z,pr)=>{const P=(s,t,h)=>{const p=W3(s,t,h);return pr(p[0],p[1],p[2])},path=L=>{g.beginPath();L.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()},sm=g.imageSmoothingEnabled;g.save();try{path([P(s0,t0,0),P(s1,t0,0),P(s1,t1,0),P(s0,t1,0)]);g.fillStyle='#0c0809';g.fill();g.clip();g.imageSmoothingEnabled=false;
   path([P(s0,t0,-dp),P(s1,t0,-dp),P(s1,t1,-dp),P(s0,t1,-dp)]);g.fillStyle='#120c0b';g.fill();g.fillStyle='rgba(92,66,41,.34)';for(let i=0;i<9;i++){const q=P(s0+3+(i*11)%(s1-s0-6),t0+4+(i*17)%(t1-t0-8),-dp);g.fillRect(q[0],q[1],3,2)}
   // the walls that can be seen: whichever face looks toward the point things rise away from
   for(const[a,b]of[[[s0,t0],[s1,t0]],[[s0,t1],[s0,t0]],[[s1,t0],[s1,t1]],[[s1,t1],[s0,t1]]]){const A=W3(a[0],a[1],0),B=W3(b[0],b[1],0),n=[-(B[1]-A[1]),B[0]-A[0]];if((c.x-A[0])*n[0]+(c.y-A[1])*n[1]<=0)continue;const A0=P(a[0],a[1],0),B0=P(b[0],b[1],0),A1=P(a[0],a[1],-dp),B1=P(b[0],b[1],-dp);
    g.save();path([A0,B0,B1,A1]);g.clip();const w=wall.width,h=wall.height;for(let i=0;i<4;i++){const u=i/4,v=(i+1)/4,m=(p,q,k)=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k],a0=m(A0,A1,u),b0=m(B0,B1,u),a1=m(A0,A1,v);g.save();g.transform((b0[0]-a0[0])/w,(b0[1]-a0[1])/w,(a1[0]-a0[0])/(h/4),(a1[1]-a0[1])/(h/4),a0[0],a0[1]);g.drawImage(wall,0,h*u,w,h/4,0,-.3,w,h/4+.6);g.restore()}g.restore()}
  }finally{g.restore();g.imageSmoothingEnabled=sm}d0(g,c,Z,pr)};return M}
// an arm reaching up, claw first (bend 0 spread .. 1 clenched): drawn pixel by pixel on a grid, its outline worked out last. 17 × 25, m: the left hand
const gydHandPic=(bend,m)=>whTx('gyd|hand|'+bend+(m?'|m':''),17,25,(q,w,h)=>{const G={},P=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>0&&y>0&&x<16&&y<25)G[x+','+y]=c},ln=(x0,y0,x1,y1,t,c)=>{const n=Math.ceil(Math.hypot(x1-x0,y1-y0)*2)||1;for(let i=0;i<=n;i++)for(let a=0;a<t;a++)for(let b=0;b<t;b++)P(x0+(x1-x0)*i/n+a-(t-1)/2,y0+(y1-y0)*i/n+b-(t-1)/2,c)},S='#8d9b7b',Lt='#aab694',D='#66735a';
 // a torn sleeve, the thin forearm, the palm
 for(let y=18;y<25;y++)for(let x=5;x<13;x++)if(y>18+(x*7%3)||x%3==1)P(x,y,x<7?'#5a4840':x<10?'#46372f':'#32272a');ln(8.6,18,8.4,12,4,S);ln(7,18,7,12,1,Lt);ln(10,18,10,12,1,D);P(8,16,'#7c2420');P(9,15,'#7c2420');for(let y=8;y<13;y++)for(let x=5;x<13;x++)if((x-8.6)**2/15+(y-10)**2/7.4<1)P(x,y,x<7?Lt:x<11?S:D);
 // four fingers of two bones and a thumb, nails at their ends
 [[5.4,8.4,-.42,3.6],[7.4,7.4,-.14,4.4],[9.6,7.4,.1,4.2],[11.6,8.6,.36,3.2]].forEach(([x,y,a,l],i)=>{const a2=a+(i<2?-1:1)*bend*1.9,x1=x+Math.sin(a)*l,y1=y-Math.cos(a)*l*(1-bend*.35),x2=x1+Math.sin(a2)*l*.75,y2=y1-Math.cos(a2)*l*.75;ln(x,y,x1,y1,1.6,i<3?S:D);ln(x1,y1,x2,y2,1,i%2?Lt:S);P(x2+Math.sin(a2),y2-Math.cos(a2),'#e2dec8')});ln(5,11,2.6-bend*-1.4,8.6+bend,1.6,S);P(2.2+bend*1.6,7.4+bend,'#e2dec8');
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=G[x+','+y]||(['1,0','-1,0','0,1','0,-1'].some(d=>{const[a,b]=d.split(',');return G[(x+ +a)+','+(y+ +b)]})?'#16111c':0);if(c)spR(q,c,m?w-1-x:x,y,1,1)}});
// the hands the map puts here (effect hands, kit-graveyard.js: when they rise and sink is the same), out of the pit or the heap: A where the arms stand
// [x, y, height of their foot (below 0: down in a pit, whose edge hides it)]
function gydHands(o,A){o.pvh=1;return A.map(([x,y,h0],i)=>({L:0,W:2,H:26,zt:26,S:[],BX:[],RX:[],HX:[],bb:[x-8,y,x+8,y+1.5],pf:null,low:1,live:true,shadow:()=>{},draw:(g,c,Z,pr)=>{if(g!==X)return;const t=performance.now()/1000,ph=cmR(o,i,42),U=4.5+ph*3,u=(t+ph*9)%U,k=u<1.1?u/1.1:u<3.1?1:u<3.9?1-(u-3.1)/.8:0,p=pr(x,y,h0),pt=h0<0;
  if(!pt){g.fillStyle='#2f2014';g.beginPath();g.ellipse(p[0],p[1],7,2.8,0,0,7);g.fill()}if(k<=0)return;const T=gydHandPic(u>1.1&&u<3.1?(Math.sin(t*9+i*2)>0?1:0):.4,i%2),z=1.16,n=Math.round(25*k),ln=(i?.16:-.2)+Math.sin(t*2.3+i)*.09,sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
  for(let y0=0;y0<n;y0+=4){const m=Math.min(4,n-y0),e=n-y0-m/2;g.drawImage(T,0,y0,17,m,Math.round(p[0]-8.5*z+Math.sin(ln)*e*z),p[1]-(n-y0)*z,17*z,m*z+.4)}
  // earth in front of its foot (on a heap), or the dark it comes out of
  if(pt){for(let j=0;j<4;j++){g.fillStyle='rgba(14,9,8,'+(.75-j*.18)+')';g.fillRect(p[0]-6.5,p[1]-2.4*(j+1),13,2.5)}}else{g.fillStyle='#5b4028';for(let d=0;d<5;d++)g.fillRect(Math.round(p[0]-7+d*3),Math.round(p[1]-((t*3+d+i)%1)*1.6-.5),3,2.4)}g.imageSmoothingEnabled=sm}}))}
const gydHandsAt=(x0,y0,x1,y1)=>(typeof PVMD!='undefined'&&PVMD?PVMD.obj:[]).filter(q=>q.fx=='hands'&&q.x>x0&&q.x<x1&&q.y>y0&&q.y<y1);
// ---- a dug-up grave (opengrave): a hole with earth walls, crumbs along its edge, the heap beside it with a spade in it. Hands reach out of it. Footprint 74 × 54 ----
function gydGrave(v){const K=pvpKit(v,0),r=s2H(v,3),n=40,j=i=>pvHash(i,Math.floor(r*97),7),R=(f)=>{const O=[];for(let i=0;i<n;i++){const a=i/n*6.2832,c=Math.cos(a),d=Math.sin(a),k=1/Math.max(Math.abs(c)/16,Math.abs(d)/25.5),e=f(i);O.push([-18+c*(k+e),-26.5+d*(k+e*.86)])}return O},
  // a ring as one face: round the outside and back round the inside
  ring=(A,B,ha,hb,col)=>gydF(K,[...A.map(p=>[p[0],p[1],ha]),[A[0][0],A[0][1],ha],[B[0][0],B[0][1],hb],...B.slice(1).reverse().map(p=>[p[0],p[1],hb]),[B[0][0],B[0][1],hb]],[0,0,1],col),I=R(()=>0),M1=R(i=>2.2+j(i)*1.8),O=R(i=>4.6+j(i+50)*4+j(Math.floor(i/3)+90)*2);
 // the lip: earth trodden down round the hole, lighter along its inner edge, grass hanging over in places
 ring(O,I,.2,.6,'#4f3823');K.layer();ring(M1,I,1,1.6,'#6b4c2f');K.layer();
 for(let i=0;i<8;i++){const p=O[Math.floor(j(i+120)*n)],z=1+j(i+140)*1.5;K.box(p[0]-z,p[0]+z,p[1]-z*.8,p[1]+z*.8,0,z*1.1,GYDE[i%3],GYDE[3])}for(const i of[4,5,14,15,16,27,36,37])K.rod([I[i][0],I[i][1],1.4],[I[i][0]*.94-1,I[i][1]*.94-1.4,2.6],1.4,'#3f5a30');
 K.layer();gydHeap(K,21,-25,16,14,1+r*5);K.layer();gydSpade(K,25,-29,8,42,3,.5+3*r);
 const M=gydPit(K,K.done(52),-34,-2,-52,-1,34),H=gydHandsAt(v.x-36,v.y-54,v.x+2,v.y+4);if(H.length){for(const o of H)o.pvh=1;M.also=gydHands(H[0],[[v.x-26,v.y+1.2,-15],[v.x-12.5,v.y+1.4,-20]].map(p=>[p[0],p[1]-13,p[2]]))
  // (they stand in the pit, but sort as if at its front edge, so the pit's own picture never covers them)
  ;M.also.forEach((A,i)=>{A.bb=[v.x-34+i*16,v.y+.4,v.x-18+i*16,v.y+2]})}return M}
// ---- a heap of fresh earth (dirtpile), a shovel (shovel), bones (bones: a skull and two long bones) ----
function gydDirt(v){const K=pvpKit(v,0);gydHeap(K,0,0,19,15,1+s2H(v,3)*5);const M=K.done(15),H=gydHandsAt(v.x-24,v.y-20,v.x+24,v.y+22);if(H.length){for(const o of H)o.pvh=1;M.also=gydHands(H[0],[[v.x-9,v.y+3,9],[v.x+9,v.y+6,7]]);M.also.forEach((A,i)=>{A.bb=[v.x-18+i*18,M.bb[3]+.4,v.x+i*18,M.bb[3]+2]})}return M}
function gydShovel(v){const K=pvpKit(v,0),r=v.o&&+v.o.r;gydSpade(K,0,0,r?0:-3,46,r?8:2,r?0:3);return K.done(46)}
function gydBones(v){const K=pvpKit(v,0),B='#ece6d2',D='#c9c1a8',a=s2H(v,2)*6.28,R=(x,y)=>[x*Math.cos(a)-y*Math.sin(a),(x*Math.sin(a)+y*Math.cos(a))*.8],bn=(x0,y0,x1,y1,c)=>{const p=R(x0,y0),q=R(x1,y1);K.rod([p[0],p[1],1.4],[q[0],q[1],1.4],1.8,c);for(const e of[p,q])K.box(e[0]-1.5,e[0]+1.5,e[1]-1.3,e[1]+1.3,0,2.6,B,D)};
 bn(-1,-4,10,2,B);bn(0,3,9,-5,D);bn(2,7,8,6,B);K.layer();const k=R(-7,0);gydLoft(K,[[0,2.4,2.4,...k],[2.4,3.8,3.8,...k],[5,3.7,3.7,...k],[7,1.8,1.9,...k]],8,(i,j)=>j%3?B:D,{nohide:1});for(const s of[-1.6,1.2])K.box(k[0]+s-.7,k[0]+s+.7,k[1]+3.3,k[1]+4,2.4,4.2,'#241d18','#241d18');const M=K.done(7);M.low=1;return M}
// ================= the funeral nobody finished =================
// ---- the canopy (ftent; its colour): a hipped cloth roof with seams and a gold hem, a scalloped valance all round, over people (see-through for whoever is under it),
// on four steel poles that stand for themselves; a lantern on each front pole ----
function gydTent(v){const o=v.o||{},c=pcCol?cmCol(o.c,'#2f4a36'):'#2f4a36',c1=pcSh(c,1.16),c2=pcSh(c,.8),c3=pcSh(c,.62),K=pvpKit(v,0),X0=112,t0=-97,t1=5,tm=-46,e=86,r=112,R=62,{W3}=K.Fr,seam=(k,cc,w,h)=>whTx('gyd|ft|'+k+cc,w,h,(q,W_,H_)=>{spR(q,cc,0,0,W_,H_);for(let x=13;x<W_;x+=26){spR(q,pcSh(cc,.78),x,0,2,H_);spR(q,pcSh(cc,1.14),x+2,0,1,H_)}for(let i=0;i<9;i++)spR(q,'rgba(0,0,0,.08)',(i*37)%W_,(i*13)%H_,16,3);spR(q,pcSh(cc,1.2),0,0,W_,1.4)});
 const nl=(a,b)=>{const l=Math.hypot(a,b);return[a/l,b/l]},n1=nl(r-e,t1-tm),n2=nl(r-e,X0-R),l1=Math.hypot(t1-tm,r-e),l2=Math.hypot(X0-R,r-e);
 gydQ(K,[-X0,tm,r],[X0,tm,r],[-X0,t0,e],[0,-n1[0],n1[1]],seam('n',c2,X0*2,l1),{P:[[-R,tm,r],[R,tm,r],[X0,t0,e],[-X0,t0,e]].map(p=>W3(...p))});for(const g of[-1,1])gydQ(K,[g*R,t0,r],[g*R,t1,r],[g*X0,t0,e],[g*n2[0],0,n2[1]],seam('s'+g,g<0?c1:c2,t1-t0,l2),{P:[[g*R,tm,r],[g*X0,t0,e],[g*X0,t1,e]].map(p=>W3(...p))});
 gydQ(K,[-X0,tm,r],[X0,tm,r],[-X0,t1,e],[0,n1[0],n1[1]],seam('f',c,X0*2,l1),{P:[[-R,tm,r],[R,tm,r],[X0,t1,e],[-X0,t1,e]].map(p=>W3(...p))});K.rod([-R,tm,r+.4],[R,tm,r+.4],2.2,c1);for(const g of[-1,1])K.rod([g*R,tm,r],[g*X0,t1,e],1.8,c1).rod([g*R,tm,r],[g*X0,t0,e],1.8,c1);
 // the valance: a strip cut to scallops along each side
 K.layer();const sc=(n,w)=>whTx('gyd|fv|'+n+'|'+c,w,13,(q,W_,H_)=>{for(let x=0;x<W_;x+=16){q.fillStyle=c3;q.beginPath();q.arc(x+8,4,8.4,0,Math.PI);q.fill();q.fillStyle=c2;q.beginPath();q.arc(x+8,4,7,0,Math.PI);q.fill();spR(q,pcSh(c2,.8),x+7.4,3,1.2,8)}spR(q,c,0,0,W_,5);spR(q,GYDC.au,0,4.4,W_,1.6)});
 const E=(s,t,a,L_,k)=>{const S_=sgSub(K,v,s,t,a,0);hpCard(S_,-L_/2,L_/2,0,e-12.5,e+.6,sc(k,L_));sgJoin(K,S_)};E(0,t0,0,X0*2,'n');E(-X0,tm,Math.PI/2,t1-t0,'s');E(X0,tm,-Math.PI/2,t1-t0,'s');K.layer();E(0,t1,0,X0*2,'n');
 K.S.push({P:[[-X0,t0],[X0,t0],[X0,t1],[-X0,t1]].map(p=>W3(p[0],p[1],e)),lo:e-10});
 const poles=[[-105,-2,1],[105,-2,1],[-105,-90,0],[105,-90,0]].map(([s,t,L])=>{const P=sgSub(K,v,s,t,0,0),St='#a7adb8',Sd='#6d7480';P.box(-5.5,5.5,-4.5,4.5,0,2,'#4a4e58','#2f323a').layer().rod([0,0,2],[0,0,e+2],3.2,St).box(-2.4,2.4,-2.4,2.4,40,43,Sd,Sd);
  if(L){const pn=whTx('s2|ln',8,11,q=>{spR(q,'#1e2027',0,0,8,11);spR(q,'#ffb84a',1,1,6,9);spR(q,'#fff0b8',2.4,3,3.2,6);spR(q,'#1e2027',3.7,0,.7,11)});P.rod([0,0,72],[0,6.4,72],1.6,'#33353f').rod([0,6.4,72],[0,6.4,68],1,'#33353f').layer();P.box(-4.4,4.4,2,10.8,53,55,'#33353f','#1e2027').layer();const Z=sgSub(P,{x:P.Fr.W3(0,0,0)[0],y:P.Fr.W3(0,0,0)[1],a:v.a},0,6.4,0,0);whBox(Z,-3.7,3.7,-3.7,3.7,55,65,'#ffcf70','#1e2027',{pt:pn,nt:pn,s0:pn,s1:pn});sgJoin(P,Z);P.layer();const Y=sgSub(P,{x:P.Fr.W3(0,0,0)[0],y:P.Fr.W3(0,0,0)[1],a:v.a},0,6.4,0,0);twCone(Y,0,0,5.4,65,1.2,69,4,['#33353f','#1e2027'],Math.PI/4);sgJoin(P,Y)}
  K.S.push({A:W3(s,t,0),B:W3(s,t,e),w:3.4});const M=P.done(e+2);return L?tpLit(M,P,[[0,6.4,60,'#ffcf80',24]]):M});
 const M=K.done(r+1);M.ov=1;M.ovm=.26;M.h0=e-14;M.also=poles;
 // see-through for whoever is under it (the usual rule of overhead pieces, pvOverDraw), and while it covers a player who stands behind it
 M.ovf=()=>{const b=M.bb;let d=1e9;for(const L of[PL&&PL.length?PL:[P],zs])for(const q of L)if(q&&!q.dead&&!(q.hp<=0))d=Math.min(d,Math.hypot(Math.max(b[0]-q.x,0,q.x-b[2]),Math.max(b[1]-q.y,0,q.y-b[3])));const al=M.ovm+(1-M.ovm)*cl(d/PVOV.d,0,1);return al>.42&&gydCov(v,[[e,X0,t0,t1],[(e+r)/2,(X0+R)/2,(t0+tm)/2,(t1+tm)/2],[r,R,tm-1,tm+1]])?.42:al};return M}
// ---- the casket (casket; var 0.5 and up: its lid stands open and it is empty) on the brass frame over its grave: a pit, turf mats round it, the rails and their straps ----
function gydCasket(v){const o=v.o||{},op=(+o.vr||0)>=.5,K=pvpKit(v,0),W_='#5e3a22',L='#7d5030',D='#3e2414',G='#d2a640',Gd='#94742a',Gr=['#3d6b38','#2f552c'];
 for(const[s0,s1,t0,t1]of[[-52,52,-37,-30],[-52,52,1,8],[-52,-44,-30,1],[44,52,-30,1]])K.box(s0,s1,t0,t1,0,1.6,Gr[0],Gr[1],{top:whTx('gyd|turf'+(s1-s0)+(t1-t0),t1-t0,s1-s0,(q,w,h)=>{spR(q,Gr[0],0,0,w,h);for(let i=0;i<w*h/9;i++)spR(q,i%3?'#4a7d44':'#2f552c',(i*7)%w,(i*13)%h,1.4,1.4)})});K.layer();
 const post=(s,t)=>K.box(s-3,s+3,t-3,t+3,0,3,Gd,'#6a5220').rod([s,t,3],[s,t,17],3,G).box(s-2.6,s+2.6,t-2.6,t+2.6,17,20,G,Gd);for(const s of[-45,45])post(s,-29);K.rod([-45,-29,15],[45,-29,15],2.6,G);K.layer();for(const s of[-22,22])K.box(s-3,s+3,-29,1,14,14.8,'#2f6a3a','#24522d');K.layer();
 // the casket: a moulded foot, its body with gold handles, the lid
 const sd=whTx('gyd|ck|s',74,15,(q,w,h)=>{spR(q,W_,0,0,w,h);spR(q,L,0,0,w,2);spR(q,D,0,h-3,w,3);for(const x of[6,28,50]){spR(q,D,x,4,18,7);spR(q,L,x+1,5,16,5);spR(q,Gd,x+3,6.4,12,2.4);spR(q,G,x+3,6,12,1.2)}}),en=whTx('gyd|ck|e',24,15,(q,w,h)=>{spR(q,W_,0,0,w,h);spR(q,L,0,0,w,2);spR(q,D,0,h-3,w,3);spR(q,G,8,5,8,2)});
 K.box(-39,39,-27,-1,14.8,17.4,L,D);K.layer();
 if(op){const wh='#ece6da',ws='#cfc7b8';whBox(K,-37,37,-26,-24,17.4,32,L,W_,{nt:sd,pt:whTx('gyd|ck|w',8,8,q=>spR(q,ws,0,0,8,8))});whBox(K,-37,-35,-24,-4,17.4,32,L,W_,{s0:en,s1:whTx('gyd|ck|w',8,8,q=>spR(q,ws,0,0,8,8))});whBox(K,35,37,-24,-4,17.4,32,L,W_,{s1:en,s0:whTx('gyd|ck|w',8,8,q=>spR(q,ws,0,0,8,8))});
  K.box(-35,35,-24,-4,22,24,wh,ws,{top:whTx('gyd|ck|in',20,70,(q,w,h)=>{spR(q,wh,0,0,w,h);for(let y=4;y<h;y+=8){spR(q,ws,1,y,w-2,1.4);spR(q,'#faf7f0',1,y+1.6,w-2,1)}spR(q,'#fbf9f4',2,3,w-4,13);spR(q,ws,2,16,w-4,1);spR(q,'rgba(90,30,24,.35)',6,22,8,20);spR(q,'rgba(70,52,34,.5)',4,44,12,3)})});K.layer();whBox(K,-37,37,-4,-2,17.4,32,L,W_,{pt:sd});K.layer();
  // the lid, thrown back on its hinges: quilted white inside
  const a=[-26,32],b=[-35,56],n=[.936,.35],q=(p,k)=>[p[0]-n[0]*k*3,p[1]-n[1]*k*3],P=(s,p)=>[s,p[0],p[1]];gydQ(K,P(-37,b),P(37,b),P(-37,a),[0,n[0],n[1]],whTx('gyd|ck|l',74,26,(g,w,h)=>{spR(g,W_,0,0,w,h);spR(g,L,0,0,w,1.6);spR(g,wh,3,3,w-6,h-6);for(let x=9;x<w-6;x+=10)spR(g,ws,x,3,1.4,h-6);for(const y of[9,16])spR(g,ws,3,y,w-6,1.2);spR(g,'#faf7f0',3,3,w-6,1.2)}));
  gydF(K,[P(-37,b),P(37,b),P(37,q(b,1)),P(-37,q(b,1))],[0,.35,.93],L);gydF(K,[P(37,q(a,1)),P(-37,q(a,1)),P(-37,q(b,1)),P(37,q(b,1))],[0,-n[0],-n[1]],D);for(const g of[-1,1])gydF(K,[P(g*37,a),P(g*37,b),P(g*37,q(b,1)),P(g*37,q(a,1))],[g,0,0],W_);K.hide([[-37,-38],[37,-38],[37,-26],[-37,-26]].map(p=>K.Fr.W3(p[0],p[1],0)),32,57,[a,b,q(b,1)].flatMap(p=>[K.Fr.W3(-37,p[0],p[1]),K.Fr.W3(37,p[0],p[1])]))}
 else{whBox(K,-37,37,-26,-2,17.4,32,W_,W_,{pt:sd,nt:sd,s0:en,s1:en});K.layer();twExtr(K,[[-27,32],[-1,32],[-5,38],[-14,40.4],[-23,38]],-38.4,38.4,[D,W_,L,L,W_],W_,'s');K.box(-8,8,-15.4,-12.6,40,41.6,G,Gd).box(-1.4,1.4,-19,-9,40,41.6,G,Gd)}
 K.layer();for(const s of[-45,45])post(s,1);K.rod([-45,1,15],[45,1,15],2.6,G);const M=gydPit(K,K.done(op?57:42),-44,44,-30,1,34);return M}
// ---- a folding chair (fchair): white slats on a crossed frame, facing south unturned; var 0.5 and up: knocked over on its back. ----
function gydChair(v){const o=v.o||{},K=pvpKit(v,0),W_='#f0ede4',S='#bdb8ac',F='#d8d4c8';if((+o.vr||0)<.5){for(const s of[-6,6])K.rod([s,-6,0],[s,4.6,15],1.6,F).rod([s,5.4,0],[s,-5.4,15],1.6,F).rod([s,-5.2,15],[s,-7.4,33],1.7,F);K.rod([-6,-6,.8],[6,-6,.8],1.2,S).rod([-6,5.4,.8],[6,5.4,.8],1.2,S);
  K.layer();for(let i=0;i<4;i++)K.box(-7,7,-5.4+i*2.9,-3+i*2.9,14.6,16.2,i%2?W_:'#e4e0d5',S);K.layer();for(const[h,t]of[[22,-6.1],[26.4,-6.6],[30.8,-7.2]])K.box(-7,7,t-.7,t+.7,h,h+3.4,W_,S);return K.done(34.4)}
 // on its back: the slats of the back flat on the grass, the seat standing up, the legs in the air
 for(const h of[-16,-11.4,-6.8])K.box(-7,7,h,h+3.4,.8,2.2,W_,S);for(const s of[-6,6])K.rod([s,-17,1],[s,1,2.4],1.7,F);K.layer();for(let i=0;i<4;i++)K.box(-7,7,1+i*.35,2.4+i*.35,2.2+i*3,4.7+i*3,i%2?W_:'#e4e0d5',S);for(const s of[-6,6])K.rod([s,1.4,3],[s,14.5,11],1.6,F).rod([s,2.8,13.4],[s,15,4],1.6,F);K.rod([-6,14.5,11],[6,14.5,11],1.2,S).rod([-6,15,4],[6,15,4],1.2,S);return K.done(14.5)}
// ---- an open umbrella on the grass (brolly): eight black panels on their ribs, tipped on its edge, the crook of its handle out in front ----
function gydBrolly(v){const K=pvpKit(v,0),u=[-.52,-.44,.73],R=17.5,nz=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],e1=nz([-u[1],u[0],0]),e2=cr(u,e1),hz=R*Math.hypot(u[0],u[1])+.6,at=(r,a,k)=>[0,1,2].map(i=>(i==2?hz:0)+(e1[i]*Math.cos(a)+e2[i]*Math.sin(a))*r+u[i]*k),n=8,A=at(0,0,11);
 // the inside first (the ribs), the handle, then the cloth's outer side
 for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=at(R,a,0),q=at(R,b,0),m=(a+b)/2,ip=at(R*.62,a,6.4),iq=at(R*.62,b,6.4),N=nz([0,1,2].map(j=>(e1[j]*Math.cos(m)+e2[j]*Math.sin(m))*.55+u[j]*.84));for(const[P,k]of[[[p,q,iq,ip],1],[[ip,iq,A],1.18]]){gydF(K,P,N.map(x=>-x),i%2?'#1a1a20':'#202028');gydF(K,P,N,pcSh(i%2?'#33333e':'#292932',k))}}
 const S=K.F.splice(0);K.rod(at(0,0,10),at(0,0,-22),1.4,'#8a909c').rod(at(0,0,-22),at(3,.4,-27),2.4,'#8a5a2c');for(let i=0;i<n;i+=1)K.rod(at(R*.96,i/n*6.2832,.2),at(1,i/n*6.2832,8.6),.8,'#6a6f7a');const I=K.F.splice(0);K.F.push(...S.filter((f,i)=>i%2==0));K.layer();K.F.push(...I);K.layer();K.F.push(...S.filter((f,i)=>i%2));K.rod(at(0,0,10.6),at(0,0,14),1.6,'#c2c8d2');
 K.S.push({P:Array.from({length:n},(_,i)=>K.Fr.W3(...at(R,i/n*6.2832,0)))});K.hide(Array.from({length:n},(_,i)=>{const p=at(R,i/n*6.2832,0);return K.Fr.W3(p[0],p[1],0)}),0,hz+12,Array.from({length:n},(_,i)=>K.Fr.W3(...at(R,i/n*6.2832,0))).concat([K.Fr.W3(...A)]));return K.done(hz*2)}
// ================= who stands behind a building =================
// The mausoleums and the shed are models, not walls and a roof that lifts: a player walking behind one was gone (the great mausoleum hides a strip 130 px deep). While a
// player is behind one of them, whoever is behind it shows through it: drawn whole, then the building's own picture over them at GYDSV of its strength (M.see) ----
const GYDSV=.52,GYDSA=[];   // GYDSA: how solid it is now, for each part of a split screen its own
// the building (its entry among the tall pieces of this frame) between someone at (x, y) and the camera
function gydHid(x,y,who){const V=HS&&HS.PV;if(!V||!V.TL||!V.TL.length)return null;const o=dpWho(who),F=y+o[0],cx=cam.x+W/2,hw=o[1]>60?o[1]*.7:20;for(const t of V.TL){const f=t.fp[0];if(!t.ck.v3||!t.ck.v3.see||t.B[0]>x+hw||t.B[2]<x-hw||t.B[1]>F+4||t.B[3]<F-o[1]-5||!ftFront(f[0],f[1],f[2],f[3],x,F,cx))continue;return t}return null}
function gydSee(){const S=GYDSA[PVCN.v]||(GYDSA[PVCN.v]={a:1,n:-1,t:0}),n=PVPHF_.n;if(S.n===n)return S.a;S.n=n;const now=performance.now()/1000,dt=Math.min(.1,Math.max(0,now-S.t)),to=(typeof PL!='undefined'&&PL.length?PL:[P]).some(p=>p&&!p.dead&&gydHid(p.x,p.y))?GYDSV:1;S.t=now;S.a+=(to-S.a)*Math.min(1,dt*9);if(Math.abs(S.a-to)<.01)S.a=to;return S.a}
{const a0=pvActClipV2,d0=dpOverDraw,f=(L,t)=>{const b=t.fp[0];return L.filter(e=>!(e.x0>=b[0]-1&&e.x1<=b[2]+1&&e.y0>=b[1]-1&&e.y1<=b[3]+1))};
 pvActClipV2=function(x,y,big,who){const V=HS&&HS.PV,t=gydOn()&&V&&V.PH&&(who||P&&x===P.x&&y===P.y)&&gydSee()<.99?gydHid(x,y,who):null;if(!t)return a0(x,y,big,who);const A=V.PH,B=V.OH;V.PH=f(A,t);if(B)V.OH=f(B,t);try{return a0(x,y,big,who)}finally{V.PH=A;V.OH=B}};
 dpOverDraw=function(x,y,who){d0(x,y,who);const t=gydOn()&&X&&gydSee()<.99?gydHid(x,y,who):null;if(!t)return;const o=dpWho(who),F=y+o[0],k=o[1]>60?1.6:1,hw=o[1]>60?o[1]*1.5:26;X.save();try{X.globalAlpha*=gydSee();X.beginPath();X.rect(x-hw,F-o[1]*k-10,hw*2,o[1]*k+18);X.clip();t.no();t.dr()}finally{X.restore()}}}

// The strip west of the chapel: the camera stops at the map's edge, so the chapel's west wall leans out over it (at 1920 px wide it covers nearly all of it). A building's north
// wall goes see-through for a player just behind it (perspective.js); so does this one, all its pieces together, while its picture covers the player of this part of the screen
// (the front wall's west end leans over the corner by the bell tower in the same way)
{const f0=pvFlatNorth,on=(me,Q)=>pvHitBox(Q.map(p=>gydPr()(...p)),me.x-9,me.y-26,me.x+9,me.y+14);pvFlatNorth=function(V,me){let L=f0(V,me);if(!gydOn()||!me||me.x>=127||me.y<90||me.y>500)return L;
 if(on(me,[[127,127,0],[127,463,0],[127,463,100],[127,127,100]]))L=L.concat(V.W.filter(w=>w.x0>126&&w.x1<134&&w.y0>126&&w.y1<464&&w.y1-w.y0>w.x1-w.x0));
 if(me.y<460&&on(me,[[127,463,0],[553,463,0],[553,463,100],[127,463,100]]))L=L.concat(V.W.filter(w=>w.y0>455&&w.y1<465&&w.x0>126&&w.x1<554&&w.x1-w.x0>w.y1-w.y0));return L}}

// ================= signs, the plots' fence, the shed's yard =================
// ---- the wooden arrow sign (postsign; its words: line 1|line 2): two weathered planks and an arrow on two posts, the arrow pointing up the map. Footprint 112 × 7 ----
function gydPostsign(v){const K=pvpKit(v,0),[a,b]=String((v.o||{}).tx||'MANSION|THIS WAY').toUpperCase().split('|'),WD='#8a6a3e',D='#54391f',plank=(t,i)=>whTx('gyd|ps|'+t+i,108,16,(q,w,h)=>{spR(q,D,0,0,w,h);spR(q,i?'#80613a':WD,1,1,w-2,h-2);for(let k=0;k<7;k++)spR(q,'rgba(50,32,16,.35)',6+(k*31+i*9)%(w-24),3+(k*5)%(h-6),10+k%5*3,1);spR(q,'rgba(255,236,190,.22)',1,1,w-2,1);for(const x of[5,w-7])spR(q,'#2c2620',x,h/2-1,2,2);if(t)gydWords(q,t,w/2-8,3.4,'#f2e4b4',2,2,'#4a321a');
   // the arrow, over both planks at the right end
   q.save();q.translate(w-15,i?-16:0);q.fillStyle='#4a321a';q.beginPath();q.moveTo(0,3);q.lineTo(9,17);q.lineTo(3.4,17);q.lineTo(3.4,29);q.lineTo(-3.4,29);q.lineTo(-3.4,17);q.lineTo(-9,17);q.closePath();q.fill();q.fillStyle='#f2e4b4';q.beginPath();q.moveTo(0,4.6);q.lineTo(7.2,15.8);q.lineTo(2.2,15.8);q.lineTo(2.2,27.6);q.lineTo(-2.2,27.6);q.lineTo(-2.2,15.8);q.lineTo(-7.2,15.8);q.closePath();q.fill();q.restore()});
 for(const s of[-49,47])K.box(s-3.4,s+3.4,-3.4,2.4,0,s<0?74:70,D,'#46301a').box(s-4.4,s+4.4,-4.4,3.4,0,2.4,'#6a4e30','#4a3420');K.layer();
 whBox(K,-55,53,2.4,4.8,51,67,WD,D,{pt:plank(a||'',0)});whBox(K,-53,54,2.4,4.6,34,50,WD,D,{pt:plank(b||'',1)});s2Lean(K,.012,0);return K.done(74)}
// ---- a name board on two legs (signboard; its words and colour): tall letters, so it can be read, a little roof over it ----
function gydSignboard(v){const o=v.o||{},K=pvpKit(v,0),T=String(o.tx||'SIGN').toUpperCase().slice(0,22),C=twC(o,'#5a3a22'),D=pcSh(C,.62),W_=Math.max(60,T.length*8+22),
  tx=whTx('gyd|sb|'+C+'|'+T,W_,31,(q,w,h)=>{spR(q,D,0,0,w,h);spR(q,C,2,2,w-4,h-4);for(let i=0;i<9;i++)spR(q,'rgba(20,12,6,.3)',4+(i*37)%(w-20),4+(i*7)%(h-8),13,1);spR(q,'#d8c48a',4,4,w-8,1.2);spR(q,'#d8c48a',4,h-5.2,w-8,1.2);gydWords(q,T,w/2+.5,8.4,'#f4e8c0',2,3,'#2a180c')});
 for(const s of[-W_/2+10,W_/2-10])K.box(s-2.6,s+2.6,-3.6,1.4,0,64,pcSh(C,.86),D);K.layer();whBox(K,-W_/2,W_/2,1.4,3.8,26,57,D,'#1f130b',{pt:tx});K.layer();twExtr(K,[[-8,62],[0,67.6],[5.4,63],[5.4,64.8],[0,69.6],[-8,64]],-W_/2-4,W_/2+4,[D,C,C,pcSh(C,1.2),C,D],D,'s');return K.done(69.6)}
// ---- a length of a family plot's fence (fence): low wrought iron on a stone kerb, spear points, a scroll in the middle; 40 px each, joined end to end ----
function gydFence(v){const K=pvpKit(v,0),I='#4b4b5a',D='#31313c',Lt='#74748a';K.box(-20,20,-3,3,0,3.4,'#8f8d99','#615f6b');K.layer();for(const h of[8,25])K.rod([-20,0,h],[20,0,h],1.9,D);for(const s of[-20,20])K.box(s-1.7,s+1.7,-1.7,1.7,3.4,33,I,D).box(s-2.4,s+2.4,-2.4,2.4,33,35.6,Lt,I);
 for(let i=0;i<7;i++){const s=-15+i*5;K.rod([s,0,4],[s,0,29],1.35,I)}K.layer();for(let i=0;i<7;i++){const s=-15+i*5;K.rod([s,0,28.6],[s,0,32.4],2.5,Lt,1.1)}const M=K.done(36);M.over=1;return M}
// ---- the wheelbarrow on its side (wheelbx), the earth it carried spilled in front of it ----
function gydBarrow(v){const K=pvpKit(v,0),G='#3d7d49',Gd='#29583a',Gi='#1f4530',H_='#8a5f38',tray=[[-17,-3],[13,-3],[17,9],[-21,9]];
 // the tray lies on its side: its floor stands up (at the back), its open top looks south
 K.box(-17,13,-10,-8.2,3,21,G,Gd);K.box(-19,15,-8.2,3,.4,2.4,G,Gi);K.layer();gydF(K,[[-17,-8.2,3],[-21,4,1],[-21,4,24],[-17,-8.2,21]],[.95,.3,0],Gi);gydF(K,[[-17,-8.2,3],[-21,4,1],[-21,4,24],[-17,-8.2,21]],[-.95,-.3,0],Gd);gydF(K,[[13,-8.2,3],[17,4,1],[17,4,24],[13,-8.2,21]],[-.95,.3,0],Gi);gydF(K,[[13,-8.2,3],[17,4,1],[17,4,24],[13,-8.2,21]],[.95,-.3,0],G);
 gydF(K,[[-17,-8,3],[13,-8,3],[13,-8,21],[-17,-8,21]],[0,1,0],Gi);gydF(K,[[-17,-8.2,21],[13,-8.2,21],[17,4,24],[-21,4,24]],[0,-.24,.97],G);K.rod([-21,4,24],[17,4,24],1.8,pcSh(G,1.25)).rod([-21,4,1.4],[-21,4,24],1.6,pcSh(G,1.2)).rod([17,4,1.4],[17,4,24],1.6,pcSh(G,1.2));
 // its handles, its legs and the wheel, all on the far side
 K.layer().rod([-14,-9.4,6],[-38,-7,7],2.2,H_).rod([-14,-9.4,18],[-38,-7,20],2.2,H_).rod([-39,-7,7],[-44,-6.6,7.2],2.8,'#2e2a2c').rod([-39,-7,20],[-44,-6.6,20.2],2.8,'#2e2a2c');K.rod([-6,-10,6],[-9,-19,6],1.6,'#4a4e58').rod([-6,-10,18],[-9,-19,18],1.6,'#4a4e58').rod([-9,-19,6],[-9,-19,18],1.6,'#4a4e58');
 K.rod([13,-9.6,6],[25,-12,9],1.6,'#4a4e58').rod([13,-9.6,18],[25,-12,15],1.6,'#4a4e58');{const W_=[];for(let i=0;i<12;i++){const a=i*.5236;W_.push([25+Math.cos(a)*9,-12+Math.sin(a)*9])}s2Prism(K,W_,10,14,'#2c2c34','#1c1c22');s2Prism(K,W_.map(p=>[25+(p[0]-25)*.5,-12+(p[1]+12)*.5]),14,14.6,'#8a909c','#6a7080')}
 K.layer();gydHeap(K,-5,9,13,8,2.4);return K.done(25)}
// ================= the fence round the cemetery =================
// The iron fence along the map's edges was never solid: everything that doesn't crawl out of the ground walks in through it. So it is broken open here and there
// (GYDGAP: the middles of the gaps along each edge; one of them where the path to the mansion leaves), bars missing, the ones beside them bent apart, the rails' ends
// hanging, mud trodden in below; and whoever comes from outside comes through a gap or an open gate (gydEdge)
const GYDGAP={N:[92,372,900,1236,1532,1776],S:[150,430,668,1190,1452,1700],W:[112,440,772,1050,1272,1560],E:[128,388,820,1010,1160,1430,1590]},GYDGW=30;
const gydGaps=(hz,x,y)=>hz?(y<WH/2?GYDGAP.N:GYDGAP.S):(x<WW/2?GYDGAP.W:GYDGAP.E);
PVWPM[GYDID].ironfence=(g,s,H,L,pr)=>{const{lo,hi,hz}=wmRule(s,pr);if(hi-lo<24)return;const G=gydGaps(hz,s.ax,s.ay),c=hz?cam.x:cam.y,e=hz?W:H_(),a=Math.max(lo,c-160),b=Math.min(hi,c+e+160);if(b<=a)return;
 const ir=pvSh('#4a4f5e',L),lt=pvSh('#7d8496',L),bk='rgba(12,10,18,.85)',q=(x,t,al,o)=>hz?pr(x+(al||0),s.ay+s.ny*(o||0),t):pr(s.ax+s.nx*(o||0),x+(al||0),t),gd=x=>{let d=1e9;for(const m of G)if(Math.abs(x-m)<Math.abs(d))d=x-m;return d},
  // where the rails run: a..b without the gaps
  RS=[];{let x=a;for(const m of G){if(m+GYDGW<=a||m-GYDGW>=b)continue;if(m-GYDGW>x)RS.push([x,m-GYDGW,0]);x=Math.max(x,m+GYDGW)}if(x<b)RS.push([x,b])}
 const bars=()=>{g.beginPath();for(let x=Math.ceil(a/9)*9;x<b;x+=9){const d=gd(x),k=Math.abs(d),r=pvHash(Math.round(x),hz?1:2,61),sg=d<0?-1:1;if(k<GYDGW-10){if(r<.55)continue;const h=6+r*12;const p=q(x,2),e_=q(x,h,sg*2,3);g.moveTo(p[0],p[1]);g.lineTo(e_[0],e_[1]);continue}
   if(k<GYDGW+8){const w=1-(k-GYDGW+10)/18,p=q(x,2),m1=q(x,24,sg*3*w,5*w),m2=q(x,42,sg*13*w,11*w),t1=q(x,H-6-8*w,sg*21*w,12*w);g.moveTo(p[0],p[1]);g.lineTo(m1[0],m1[1]);g.lineTo(m2[0],m2[1]);g.lineTo(t1[0],t1[1]);continue}
   const p=q(x,2),t1=q(x,H-2);g.moveTo(p[0],p[1]);g.lineTo(t1[0],t1[1])}g.stroke()},
  rails=()=>{g.beginPath();for(const t of[9,H-13])for(const[x0,x1]of RS){const l=G.some(m=>Math.abs(x0-m-GYDGW)<1),r=G.some(m=>Math.abs(x1-m+GYDGW)<1),k=t>20?1:.3;if(l){const p=q(x0-8,t-15*k,0,7*k);g.moveTo(p[0],p[1])}{const p=q(x0,t);l?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}{const p=q(x1,t);g.lineTo(p[0],p[1])}if(r){const p=q(x1+8,t-15*k,0,7*k);g.lineTo(p[0],p[1])}}g.stroke()};
 g.save();g.lineJoin='round';g.strokeStyle=bk;g.lineWidth=3;rails();g.lineWidth=2.6;bars();g.strokeStyle=ir;g.lineWidth=1.6;rails();g.lineWidth=1.3;bars();
 // the spear points, then the posts with a ball on each
 g.strokeStyle=lt;g.lineWidth=2;g.beginPath();for(let x=Math.ceil(a/9)*9;x<b;x+=9)if(Math.abs(gd(x))>=GYDGW+8){const p=q(x,H-5),r=q(x,H+1);g.moveTo(p[0],p[1]);g.lineTo(r[0],r[1])}g.stroke();
 for(let x=Math.ceil(a/63)*63;x<=b+1;x+=63){const X_=Math.min(hi-1,Math.max(lo+1,x)),d=gd(X_);if(Math.abs(d)<GYDGW-6)continue;const tl=Math.abs(d)<GYDGW+12?(d<0?-1:1)*5:0,f=q(X_,0),t1=q(X_,H+3,tl,Math.abs(tl)*.8),b1=q(X_,H+6,tl,Math.abs(tl)*.8);g.strokeStyle=bk;g.lineWidth=5.6;g.beginPath();g.moveTo(f[0],f[1]);g.lineTo(t1[0],t1[1]);g.stroke();g.strokeStyle=ir;g.lineWidth=3.8;g.stroke();g.strokeStyle=lt;g.lineWidth=1.2;g.beginPath();g.moveTo(f[0]-1,f[1]);g.lineTo(t1[0]-1,t1[1]);g.stroke();
  g.fillStyle=bk;g.beginPath();g.arc(b1[0],b1[1],3.4,0,7);g.fill();g.fillStyle=lt;g.beginPath();g.arc(b1[0]-.4,b1[1]-.4,2.4,0,7);g.fill()}
 g.restore()};
// what lies on the ground along it, painted into the map's picture in place of the fence's flat one: a stone kerb; at the gaps the mud and the bars that fell
function gydKerb(g,x,y,w,h){const hz=w>=h,L=hz?w:h,x0=hz?x:y,G=gydGaps(hz,x,y),cr=hz?y+h/2:x+w/2,s_=hz?(y<WH/2?1:-1):(x<WW/2?1:-1),R=(c,a,b,l,d)=>{g.fillStyle=c;hz?g.fillRect(a,b,l,d):g.fillRect(b,a,d,l)},hs=(i,k)=>pvHash(Math.round(i),Math.round(cr)+k,83);
 for(const m of G){if(m<x0-40||m>x0+L+40)continue;for(let i=0;i<26;i++){const u=(hs(m+i,1)-.5)*66,t=hs(m+i,2)*52,k=6+hs(m+i,3)*9;if(Math.abs(u)>34-t*.2)continue;g.globalAlpha=.3;g.fillStyle=i%3?'#3c3424':'#2f291d';g.beginPath();const px=m+u,py=cr+s_*(t+2);hz?g.ellipse(px,py,k,k*.62,0,0,7):g.ellipse(py,px,k*.8,k*.7,0,0,7);g.fill()}g.globalAlpha=1}
 for(let i=0;i<L;i+=21){const a=x0+i,l=Math.min(20.4,L-i),d=Math.min(...G.map(m=>Math.abs(a+10-m)));if(d<GYDGW-8&&hs(a,4)<.6)continue;const o=d<GYDGW?(hs(a,5)-.5)*5:0,c=['#5c5a66','#65636f','#535160'][Math.floor(hs(a,6)*3)];R('rgba(14,11,20,.6)',a,cr-5+o,l+.6,10.4);R(c,a+.6,cr-4+o,l-1,8);R('rgba(190,190,206,.2)',a+.6,cr-4+o,l-1,1.4);if(hs(a,7)<.3)R('rgba(70,92,60,.5)',a+3,cr+1+o,8,2.6)}
 // fallen bars inside, lying in the grass
 for(const m of G){if(m<x0||m>x0+L)continue;for(let i=0;i<4;i++){const u=m+(hs(m+i,11)-.5)*46,t=cr+s_*(12+hs(m+i,12)*24),a=(hs(m+i,13)-.5)*2.2,l=17+hs(m+i,14)*10,dx=Math.cos(a)*l,dy=Math.sin(a)*l,p=hz?[u-dx/2,t-dy/2,u+dx/2,t+dy/2]:[t-dx/2,u-dy/2,t+dx/2,u+dy/2];for(const[c,k]of[['rgba(10,8,16,.8)',3.4],['#4c4f5e',1.7]]){g.strokeStyle=c;g.lineWidth=k;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(p[2],p[3]);g.stroke()}}}}
{const F=CMWI.ironfence,f0=F.f;F.f=function(g,x,y,w,h,c){if(typeof PVMD!='undefined'&&PVMD&&PVMD.id===GYDID&&typeof CMGP!='undefined'&&CMGP)return gydKerb(g,x,y,w,h);return f0.apply(this,arguments)}}
// whoever appears outside the fence comes to the nearest gap in it, not one a player is standing at
function gydEdge(z){const o=[-z.x,z.x-WW,-z.y,z.y-WH],k=o.indexOf(Math.max(...o));if(!(o[k]>=0))return z;const v=k<2,at=v?z.y:z.x,G=k==0?GYDGAP.W:k==1?GYDGAP.E:k==2?GYDGAP.N.concat(692):GYDGAP.S.concat(900);let b=null,bd=1e9;
 for(const m of G){const x=v?z.x:m,y=v?m:z.y,near=(typeof PL!='undefined'&&PL.length?PL:[P]).some(p=>p&&!p.dead&&Math.hypot(p.x-x,p.y-y)<230),d=Math.abs(m-at)+(near?600:0);if(d<bd){bd=d;b=m}}
 if(b!=null){const p=b+(Math.random()-.5)*22;if(v)z.y=p;else z.x=p}return z}
{const f0=spawnZ;spawnZ=function(tf){const z=f0(tf);if(z&&gydOn())gydEdge(z);return z}}

// ================= the crows =================
// The map's crows (effect crows: when they leave and come back, and their caw, are as before) as birds that sit on the headstones and crosses near them, or peck on the ground,
// and fly up and away over everything
const GYDCP={h:'#1b1926',w:'#1f1d2b',v:'#34324a',t:'#141220',e:'#f0d060',b:'#c09a3a',l:'#4a4252'},gydCrPic=(k,m)=>{const R={sit:['..........hh....','.........hhhh...','.........hehbb..','.......hhhhhb...','.....wwwhhhh....','...wwvvwwhhh....','..wvvvvvwwh.....','.ttwvvvwwww.....','tttt.wwwww......','tt.....l.l......','......ll.ll.....'],
  pk:['................','................','......www.......','....wwvvwww.....','...wvvvvvwhh....','..twvvvvwwhhh...','.tttwwwwwwheh...','ttt..wwww..hbb..','tt.....l.l..b...','.......l.l......','......ll.ll.....'],
  up:['....v.....v.......','....vv....vv......','....wvv...vvv.....','.....wvvv.wvvv....','.....wwvvvwwvv....','......wwwwwwwwhhh.','.tttwwwwwwwwwwhehb','ttttwwwwwwwwwhhbb.','..tt..wwwwww......'],
  dn:['..................','.............hhh..','.tttwwwwwwwwwwhehb','ttttwwwwwwwwwhhbb.','..tt..wvvwwvvw....','.......wvvvwvvv...','........wvv.vvv...','.........vv..vv...','..........v...v...']}[k];
 return whTx('gyd|crow|'+k+(m?'|m':''),R[0].length,R.length,(q,w)=>{R.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(GYDCP[r[x]])spR(q,GYDCP[r[x]],m?w-1-x:x,y,1,1)})})};
// where a flock's five birds are: on the tops of headstones within reach (at most three), the rest on the ground clear of what stands there
function gydFlock(o,Q){const s=cl(+o.sc||1,.25,4),r=40*s,B=[],T=[];for(const m of Q){const M=m.v3;if(!M||!m.crw||Math.hypot(m.mx-o.x,m.my-o.y)>r+46||m.tk)continue;T.push(m)}
 T.sort((a,b)=>Math.hypot(a.mx-o.x,a.my-o.y)-Math.hypot(b.mx-o.x,b.my-o.y));const n=Math.min(3,T.length);
 for(let i=0;i<GYCN;i++){if(i<n){const m=T[i];m.tk=1;const p=m.crw;B.push({x:p[0],y:p[1],h:p[2],fy:m.y2+.6,i});continue}
  const a=cmR(o,i,43)*6.283,d=(.3+.7*cmR(o,i,44))*r;let x=o.x+Math.cos(a)*d,y=o.y+Math.sin(a)*d*.6;for(let k=0;k<8;k++){const b=Q.find(m=>m.v3&&!m.v3.ov&&x>m.x-9&&x<m.x+m.w+9&&y>m.y-3&&y<m.y+m.h+4);if(!b)break;y=b.y+b.h+5+k;x+=(cmR(o,i+k,44)-.5)*8}B.push({x,y,h:0,fy:y,i})}return B}
function gydCrow(o,b){const pk=2+cmR(o,b.i,45)*2;return{L:0,W:2,H:b.h+12,zt:b.h+12,S:[],BX:[],RX:[],HX:[],bb:[b.x-8,b.fy-1,b.x+8,b.fy],pf:null,low:1,live:true,shadow:()=>{},draw:(g,c,Z,pr)=>{if(g!==X||gySt(o).m!='sit')return;const t=performance.now()/1000,dn=!b.h&&Math.sin(t*pk+b.i*3)>.62,T=gydCrPic(dn?'pk':'sit',Math.sin(t*.3+b.i*2)<=0),p=pr(b.x,b.y,b.h),sm=g.imageSmoothingEnabled;
  if(!b.h){g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(p[0]+1,p[1],6,2,0,0,7);g.fill()}g.imageSmoothingEnabled=false;g.drawImage(T,Math.round(p[0]-8),Math.round(p[1]-10-(b.h&&Math.sin(t*1.1+b.i*5)>.9?1:0)),16,11);g.imageSmoothingEnabled=sm}}}
function gydCrowTop(B){return(o,t)=>{const S=gySt(o),s=cl(+o.sc||1,.25,4),n=gyNear(o.x,o.y);if(S.m=='sit'&&n&&n.d<130*s){S.m='fly';S.t=t;S.ax=o.x-n.p.x;S.ay=o.y-n.p.y;const l=Math.hypot(S.ax,S.ay)||1;S.ax/=l;S.ay/=l;if(typeof sfx=='function')sfx('caw',o.x,o.y,.6,.6)}
  else if(S.m=='gone'&&t-S.t>9&&(!n||n.d>320*s))S.m='sit';if(S.m!='fly')return;const u=t-S.t;if(u>2.6){S.m='gone';S.t=t;return}
  const pr=gydPr(),sm=X.imageSmoothingEnabled,a0=X.globalAlpha;X.imageSmoothingEnabled=false;for(const b of B){const w=Math.max(0,u-b.i*.09),sp=(110+cmR(o,b.i,46)*80)*s,sw=(cmR(o,b.i,47)-.5)*1.2,dx=S.ax*Math.cos(sw)-S.ay*Math.sin(sw),dy=S.ax*Math.sin(sw)+S.ay*Math.cos(sw),h=Math.min(420,b.h+w*46+w*w*42),p=pr(b.x+dx*sp*w,b.y+dy*sp*w,h),z=1.1/(1-h/1000);
   if(!fxOn(p[0],p[1],40))continue;X.globalAlpha=Math.max(0,Math.min(1,(2.6-u)*1.4));const T=gydCrPic((t*8+b.i*.37)%1<.5?'up':'dn',dx<0);X.drawImage(T,p[0]-9*z,p[1]-6*z,18*z,9*z)}X.globalAlpha=a0;X.imageSmoothingEnabled=sm}}
// the birds and the like that come from an effect, not from a prop: into the list of standing pieces as the map is built
const GYDPER=new Set(['g_cross','g_round','g_wide','g_angel','g_small','cross','statue','g_slab']);
function gydExtras(Q){const O=PVMD&&PVMD.obj||[],cx=HS.CX;
 // the top of each stone (the highest thing that throws a shadow)
 for(const o of O){if(!GYDPER.has(o.k))continue;const m=Q.find(q=>q.v3&&!q.crw&&Math.abs(q.cx-o.x)<1.5&&Math.abs(q.cy-o.y)<14);if(!m)continue;let b=null;for(const e of m.v3.S||[]){const L=e.P||[e.A,e.B];const z=Math.max(...L.map(p=>p[2]));if(!b||z>b[2]+.01){const T=L.filter(p=>p[2]>z-1.5);b=[T.reduce((a,p)=>a+p[0],0)/T.length,T.reduce((a,p)=>a+p[1],0)/T.length,z]}}if(b&&b[2]>14)m.crw=b}
 // the fades of the bell tower and the canopy (pvOverDraw keeps them in _oa): one for each part of a split screen
 for(const m of Q)if(m.v3&&m.v3.ovf){const A=[];if(m.v3.tw)GYDTW.m=m;Object.defineProperty(m,'_oa',{get:()=>A[PVCN.v],set:a=>{A[PVCN.v]=a},configurable:true})}
 for(const o of O){if(o.fx!='crows')continue;const B=gydFlock(o,Q);o.pvh=1;for(const b of B){const A=gydCrow(o,b),[x0,y0,x1,y1]=A.bb;Q.push({v3:A,ol:null,x:x0,y:y0,w:x1-x0,h:y1-y0,y2:y1,cx:b.x,cy:b.y,fp:[[x0,y0,x1,y1]],fy:y1,mx:b.x,my:(y0+y1)/2})}
  if(cx)for(const it of cx.T)if(it.o===o)it.f={...it.f,top:gydCrowTop(B)}}}
// smoke rises from the mouth of what burns under it, wherever the view draws that (the barrel at the side of the screen leans outward by its own width)
const GYDMH={brazier:[12,46],firebarrel:[6,30]};
{const f0=smk;smk=function(dt){if(gydOn()&&HS.FT)for(const s of SM){if(s.gyd)continue;const x=s.x,y=s.y,b=CMOB.filter(q=>GYDMH[q.k]&&Math.hypot(q.x-x,q.y-30-y)<48).sort((p,q)=>Math.abs(p.x-x)-Math.abs(q.x-x))[0];s.gyd=1;if(!b)continue;const[d,h]=GYDMH[b.k];
 for(const k of[0,1])Object.defineProperty(s,k?'y':'x',{get:()=>gydPr()(b.x,b.y-d,h)[k]-k*6,enumerable:true,configurable:true})}return f0(dt)}}
// the pointed head of a doorway once more, in its place among the standing pieces: the corners of its arch hide what stands behind them (a pew's end showed through one)
function gydHeads(Q,W_){for(const w of W_){if(!w.walk||w.H<100||w.x1-w.x0<w.y1-w.y0)continue;const s=w.S.find(s=>s.ny>0);if(!s)continue;const A={L:0,W:2,H:100,zt:100,S:[],BX:[],RX:[],HX:[],bb:[w.x0,w.y1-1,w.x1,w.y1+.6],pf:{z0:50,z1:100,fl:0,hf:75,rr:.5,rb:.5},live:true,shadow:()=>{},draw:(g,c,Z,pr)=>{if(s._gyL!=null&&!(w.al<.95))gydHead(g,s,s._gyL,pr)}},[x0,y0,x1,y1]=A.bb;
 Q.push({v3:A,ol:null,x:x0,y:y0,w:x1-x0,h:y1-y0,y2:y1,cx:(x0+x1)/2,cy:(y0+y1)/2,fp:[[x0,y0,x1,y1]],fy:y1,mx:(x0+x1)/2,my:(y0+y1)/2})}}
{const t0=pvPropsTake;pvPropsTake=function(roofAt,W_){if(PVPQ&&gydOn()&&PVMD){gydExtras(PVPQ);gydHeads(PVPQ,W_)}return t0(roofAt,W_)}}
// ================= the hearse =================
// ---- the open hearse (vehicle hearseo): a long black body with chrome along its waist, curtains in its side windows, landau bars, a vinyl roof; its rear door stands
// open and the coffin has slid half out over the rollers, its far end on the ground. The hearse is the front 150 px of its box, the coffin the rest ----
function gydHearse(v){const L=150,W_=40,off=(v.L-L)/2,c=Math.cos(v.a),t_=Math.sin(v.a),b={...v,x:v.x+c*off,y:v.y+t_*off,L,W:W_,k:'hearse'},R=9,hb=9,col=cmCol(v.c,'#1b1a22'),Fr=pvvFrame(b.x,b.y,[c,t_],L),{W3,V3}=Fr,lt='#33323f',CH='#d6dae2',GL='#8fb8d0',
  Pb=[[0,hb],[0,26],[1.4,28.6],[4,30],[100,30.4],[126,29.4],[144,27],[148.6,24.6],[150,21],[150,hb]],HT=30.4,Pc=[[1,30],[4,47.6],[8,50],[88,50],[93,48.6],[110,30.4]],CT=50,CB=30,CW=W_/2-2.6,
  side=whTx('gyd|hs|s|'+col,L,HT,(q,w,h)=>{const u=z=>HT-z;spR(q,col,0,0,w,h);spR(q,lt,0,u(29),w,1.4);spR(q,'#0f0e14',0,u(hb+4),w,4);spR(q,CH,2,u(22),w-6,1.3);spR(q,'#8a909c',2,u(20.7),w-6,.8);for(const x of[66,96])spR(q,'#0b0a10',x,u(29),1,h-10);for(const x of[70,99])spR(q,CH,x,u(25),5,1.2);spR(q,'#c8302a',0,u(26),2.4,6);spR(q,'#ffb040',w-3,u(23),3,2.4);spR(q,'rgba(120,130,160,.25)',4,u(27.4),w-10,1)}),
  rear=whTx('gyd|hs|r',W_,21,(q,w,h)=>{spR(q,'#0d0c12',0,0,w,h);spR(q,'#4a2030',5,1,w-10,h-7);spR(q,'#c8302a',.6,2,4,7);spR(q,'#c8302a',w-4.6,2,4,7);spR(q,'#ff8a70',1.4,3,1.6,2);spR(q,'#ff8a70',w-3.8,3,1.6,2);spR(q,'#8a909c',5,h-6,w-10,1.6)}),
  front=whTx('gyd|hs|f',W_,12,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,'#0b0a10',9,1,w-18,h-2);for(let x=10;x<w-10;x+=2)spR(q,CH,x,1.4,1,h-3);for(const x of[1,w-8]){spR(q,CH,x,1,7,6);spR(q,'#fff4c8',x+1,2,5,4)}}),
  hood=whTx('gyd|hs|h|'+col,W_,30,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,lt,w/2-.6,0,1.2,h);spR(q,'rgba(150,160,190,.18)',6,0,3,h);spR(q,'#0f0e14',4,0,1,h);spR(q,'#0f0e14',w-5,0,1,h)}),
  body=pvvExtrude(Fr,Pb,-W_/2,W_/2,{tex:side,body:col},{0:{tex:rear,vert:1},4:{tex:hood},5:{tex:hood},8:{tex:front,vert:1}}),WH=[26,L-27];for(const F of body)if(F.side){F.O=W3(0,F.side*W_/2,HT);F.holes=pvvArches(Fr,WH,R,hb,F.side*W_/2)}
 // the cabin: a vinyl roof, two long windows with drawn curtains, the driver's window, a landau bar on the back pillar
 const cs=whTx('gyd|hs|c|'+col,109,20,(q,w,h)=>{const u=z=>CT-z;spR(q,col,0,0,w,h);spR(q,'#26252f',0,0,w,4);const wn=(x0,x1,sl,cu)=>{q.fillStyle='#07060b';q.beginPath();q.moveTo(x0-1,u(31.6));q.lineTo(x0-1,u(46.6));q.lineTo(x1-sl+1,u(46.6));q.lineTo(x1+1,u(31.6));q.closePath();q.fill();q.fillStyle=GL;q.beginPath();q.moveTo(x0,u(32.4));q.lineTo(x0,u(45.8));q.lineTo(x1-sl,u(45.8));q.lineTo(x1,u(32.4));q.closePath();q.fill();if(cu){spR(q,'#6a2438',x0,u(45.8),x1-x0,13.4);for(let x=x0;x<x1;x+=3)spR(q,x%2?'#7e3048':'#54192c',x,u(45.8),1.3,13.4);spR(q,'#d8b040',x0,u(45.8),x1-x0,1.2)}else spR(q,'rgba(255,255,255,.35)',x0+2,u(45),4,3)};
    wn(24,46,0,1);wn(49,68,0,1);wn(73,103,15,0);q.strokeStyle=CH;q.lineWidth=1.5;q.beginPath();q.moveTo(8,u(34));q.quadraticCurveTo(8,u(41),14,u(39.6));q.quadraticCurveTo(20,u(38),19,u(45));q.stroke();spR(q,CH,0,u(31),w,1.1)}),
  roof=whTx('gyd|hs|o',W_-5,84,(q,w,h)=>{spR(q,'#25242e',0,0,w,h);for(let y=0;y<h;y+=2)for(let x=y%4;x<w;x+=4)spR(q,'rgba(110,110,135,.16)',x,y,1,1);spR(q,'#16151c',2,0,1,h);spR(q,'#16151c',w-3,0,1,h);spR(q,CH,0,h-3,w,1.2);spR(q,'rgba(190,196,216,.16)',6,4,5,h-10)}),
  glass=whTx('gyd|hs|g',W_-5,24,(q,w,h)=>{spR(q,'#0b0a10',0,0,w,h);spR(q,GL,1.6,1.6,w-3.2,h-3);spR(q,'rgba(255,255,255,.35)',5,3,5,h-8);spR(q,'rgba(20,30,50,.35)',1.6,h-7,w-3.2,5)}),back=whTx('gyd|hs|b',W_-5,20,(q,w,h)=>{spR(q,'#0b0a10',0,0,w,h);spR(q,'#4a2030',2,2,w-4,h-3);spR(q,'#d8b040',2,2,w-4,1)}),
  cab=pvvExtrude(Fr,Pc,-CW,CW,{tex:cs,body:col},{0:{tex:back},2:{tex:roof},4:{tex:glass}});for(const F of cab)if(F.side)F.O=W3(Pc[0][0],F.side*CW,CT);
 // the coffin on its slope: from the rollers inside the back down to the ground behind
 const oak='#7d5232',od='#5a3820',CF=[[-34,.6],[-34,13],[3,29],[3,16.6]],cts=whTx('gyd|hs|cs',37,29,(q,w,h)=>{spR(q,od,0,0,w,h);q.save();q.transform(1,-16/37,0,1,0,16);spR(q,oak,0,0,w,3);spR(q,'#d8b040',5,5,9,2);spR(q,'#d8b040',22,5,9,2);q.restore()}),ctt=whTx('gyd|hs|ct',20,40,(q,w,h)=>{spR(q,oak,0,0,w,h);for(const x of[5,10,15])spR(q,od,x,0,1,h);spR(q,'#d8b040',w/2-1.4,6,2.8,18);spR(q,'#d8b040',w/2-5,17,10,2.8);spR(q,'#9a7a4c',0,0,1.4,h);spR(q,od,w-1.4,0,1.4,h)}),
  cof=pvvExtrude(Fr,CF,-10,10,{tex:cts,body:oak},{1:{tex:ctt},0:{col:od}});for(const F of cof)if(F.side)F.O=W3(-34,F.side*10,29);
 const B_=pvvBox,rl=[...B_(Fr,-1,1,-13,13,14,16,CH,'#8a909c')],G=[[W3(0,0,hb),V3(-1,0,0),B_(Fr,-1.8,.8,-W_/2+1,-11,hb-2,hb+4,CH,'#8a909c').concat(B_(Fr,-1.8,.8,11,W_/2-1,hb-2,hb+4,CH,'#8a909c'))],[W3(L,0,hb),V3(1,0,0),B_(Fr,L-.8,L+2.2,-W_/2+1,W_/2-1,hb-2,hb+4.4,CH,'#8a909c')],
  ...[1,-1].map(g=>[W3(102,g*W_/2,CB),V3(0,g,0),[...B_(Fr,101,102.6,g>0?W_/2-2:-W_/2-2,g>0?W_/2+2:-W_/2+2,CB+1,CB+2,'#2a2a30','#2a2a30'),...B_(Fr,100.4,103.2,g>0?W_/2+1:-W_/2-3.4,g>0?W_/2+3.4:-W_/2-1,CB+1.5,CB+6,CH,col)]])];
 // the rear door, swung out to the left
 const Dk=pvpKit({x:W3(0,-W_/2+1,0)[0],y:W3(0,-W_/2+1,0)[1],a:v.a+Math.PI+1.06},0);whBox(Dk,0,34,-1.4,1.4,hb+3,48,lt,col,{pt:whTx('gyd|hs|d',34,36,(q,w,h)=>{spR(q,col,0,0,w,h);spR(q,'#07060b',4,3,w-9,14);spR(q,'#54192c',5,4,w-11,12);for(let x=5;x<w-7;x+=3)spR(q,'#7e3048',x,4,1.3,12);spR(q,CH,0,20,w,1.2);spR(q,'#c8302a',w-4,22,3,6)}),nt:whTx('gyd|hs|d2',34,36,(q,w,h)=>{spR(q,'#26252f',0,0,w,h);spR(q,'#07060b',5,3,w-9,14);spR(q,GL,6,4,w-11,12);spR(q,'#4a2030',4,20,w-8,13)})});
 const M={L:v.L,W:W_,H:51,lamps:[[L+1.4,-14.6,19.6,'#fff2cc',19],[L+1.4,14.6,19.6,'#fff2cc',19],[-.6,-17.4,24.6,'#ff3a2a',12],[-.6,17.4,24.6,'#ff3a2a',12]].map(([a,b,h,c,r])=>[...W3(a,b,h),c,r]),vl:{Fr,L,W:W_,hf:20,hr:23},draw:(g,c_,Z,pr)=>{const D=pvvPainter(g,c_,Z,pr),sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;D.list(Dk.F);const rv=(c_.x-W3(0,0,0)[0])*-c+(c_.y-W3(0,0,0)[1])*-t_>0;if(!rv){D.list(cof);D.list(rl)}D.wheels(Fr,W_,WH,R,hb);D.fixed(G.map(([p,n,F])=>[p,n,()=>D.list(F)]),false);D.list(body);D.list(cab);D.fixed(G.map(([p,n,F])=>[p,n,()=>D.list(F)]),true);if(rv){D.list(rl);D.list(cof)}g.imageSmoothingEnabled=sm},
  // its shadow: the hearse's and the coffin's, and the door's
  shadow:g=>pvpShadow(g,[{P:[[2,-CW],[108,-CW],[108,CW],[2,CW]].map(p=>W3(p[0],p[1],46)),lo:0},{P:[[0,-W_/2],[L,-W_/2],[L,W_/2],[0,W_/2]].map(p=>W3(p[0],p[1],28)),lo:0},{P:[[-34,-10],[2,-10],[2,10],[-34,10]].map(p=>W3(p[0],p[1],14)),lo:0},...Dk.S])};
 // (one blinker effect lights all four corners: a second one near it would blink against it, gydLights keeps its light in step)
 if(typeof PVMD!='undefined'&&PVMD){const hz=PVMD.obj.filter(q=>q.fx=='hazard'&&Math.hypot(q.x-v.x,q.y-v.y)<130);const near=hz.filter(q=>Math.hypot(q.x-v.x,q.y-v.y)<VLR);for(const q of hz)if(q!==near[0]&&near.length)q.pvh=1}return M}
s2Veh('hearseo',gydHearse);
// ================= light on standing walls =================
// The light map lies on the ground and walls stop light, so a standing wall's face, which is drawn north of its foot, stays dark beside the brightest candle. These lights
// belong to a face: each frame they are where the view draws their spot and are cut to the face's (or the window's) outline. They go out with the roof over them, with a wall
// that turned see-through, and where the camera sees the wall's other side. Flames near a wall find it by themselves; a stained-glass window is lit from behind ----
const GYDV={x:null,y:0,w:0,h:0,c:null,pr:null},GYDTW=[163,460,146];   // GYDTW: the bell tower's middle, its cornice's north edge and height; m: its upper part among the standing pieces
function gydPr(){const V=GYDV;if(V.x!==cam.x||V.y!==cam.y||V.w!==W||V.h!==H){V.x=cam.x;V.y=cam.y;V.w=W;V.h=H;V.c={x:cam.x+W/2,y:cam.y+H/2+PVK};V.pr=dpPr(V.c,PVZ)}return V.pr}
// one light on face F ({a, b: its foot's ends, n: the way it looks, rf: a point under the roof whose room it is}): P its outline [[along, height] …], o {u, h: its spot, r, c, i, f, ph, gs}
function gydFaceLt(F,P,o){const l=Math.hypot(F.b[0]-F.a[0],F.b[1]-F.a[1]),d=[(F.b[0]-F.a[0])/l,(F.b[1]-F.a[1])/l],at=(u,h)=>gydPr()(F.a[0]+d[0]*u,F.a[1]+d[1]*u,h),s={r:o.r,c:o.c,f:o.f||'gyd',ph:o.ph||0,gyd:1,face:1};if(o.gs!=null)s.gs=o.gs;if(o.ng)s.ng=1;let PV=null,rf=null,wl=null,sw=null,ev=null;
 const on=()=>{gydPr();if((GYDV.c.x-F.a[0])*F.n[0]+(GYDV.c.y-F.a[1])*F.n[1]<3)return 0;const V=HS&&HS.PV;if(!V)return 0;if(V!==PV){PV=V;rf=F.rf?V.R.find(r=>!r.op&&r.F.in(F.rf[0],F.rf[1])):null;ev=F.ev!=null?V.R.find(r=>!r.op&&!r.nv):null;const u=Math.max(2,Math.min(l-2,o.u)),x=F.a[0]+d[0]*u-F.n[0]*3,y=F.a[1]+d[1]*u-F.n[1]*3;wl=V.W.find(w=>x>=w.x0-.5&&x<=w.x1+.5&&y>=w.y0-.5&&y<=w.y1+.5)||null;sw=F.sy!=null?V.W.find(w=>w.x1-w.x0>30&&F.a[0]+F.n[0]*20>w.x0&&F.a[0]+F.n[0]*20<w.x1&&Math.abs(w.y0-F.sy)<1.5):null}return(rf?1-cl(+rf.a||0,0,1):1)*(wl&&wl.al!=null?Math.max(0,(wl.al-.32)/.68):1)};
 const G=(k,get)=>Object.defineProperty(s,k,{get,set(){},enumerable:false,configurable:true});/* (not listed among its fields: where it lies on the screen is the view's, the map is the same on every screen) */G('x',()=>at(o.u,o.h)[0]);G('y',()=>at(o.u,o.h)[1]);G('i',()=>o.i*on());G('vis',()=>{let Q=P.map(p=>at(p[0],p[1]));const pr=gydPr(),cut=f=>{const R=[];Q.forEach((p,i)=>{const q=Q[(i+1)%Q.length],a=f(p),b=f(q);if(a>=0)R.push(p);if(a>=0!==b>=0){const k=a/(a-b);R.push([p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k])}});Q=R};
  // only what of the face shows is lit. F.sy: a wall across its south end stands in front of its lower part; F.tw: so does the bell tower while it is solid (its cornice is the
  // highest it reaches on the screen); F.ev: the eaves of the chapel's roof hang out over it while the roof is down
  if(sw&&sw.al>=.66){const Y=pr(0,F.sy,100)[1];cut(p=>Y-p[1])}if(F.tw&&!(GYDTW.m&&GYDTW.m._oa<.8)){
   // two pieces: what is above its cornice, and what is below that but to the right of its edge
   const Y=pr(0,GYDTW[1],GYDTW[2])[1],a=pr(GYDTW[0]+34,GYDTW[1],0),b=pr(GYDTW[0]+34,GYDTW[1],GYDTW[2]),sd=p=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]),k=sd(pr(GYDTW[0]+140,GYDTW[1],0))<0?-1:1,Q0=Q;
   cut(p=>Y-p[1]);const A=Q;Q=Q0;cut(p=>p[1]-Y);cut(p=>k*sd(p));Q=A.length>2?(Q.length>2?[...A,A[0],...Q,Q[0]]:A):Q}
  if(F.ev!=null&&ev&&ev.a>.3){const k=F.ev,E=pr(ev.bb[2],ev.bb[3],ev.he||100)[k];cut(p=>p[k]-E)}return Q.length>2?Q.flat():[-9,-9,-9,-9,-9,-9]});return s}
// the faces of the chapel and the crypt people can see
const GYDFC=[{a:[133,133],b:[547,133],n:[0,1],rf:[340,300]},{a:[133,133],b:[133,200],n:[1,0],rf:[340,300],sy:457},{a:[133,260],b:[133,457],n:[1,0],rf:[340,300],sy:457,tw:1},{a:[547,133],b:[547,457],n:[-1,0],rf:[340,300],sy:457},
 {a:[130,463],b:[306,463],n:[0,1],ev:1},{a:[374,463],b:[550,463],n:[0,1],ev:1},{a:[553,130],b:[553,460],n:[1,0],ev:0},
 {a:[753,793],b:[868,793],n:[0,1]},{a:[932,793],b:[1047,793],n:[0,1]},{a:[753,793],b:[753,868],n:[1,0],sy:1007},{a:[753,932],b:[753,1007],n:[1,0],sy:1007},{a:[1047,793],b:[1047,868],n:[-1,0],sy:1007},{a:[1047,932],b:[1047,1007],n:[-1,0],sy:1007}],
 GYDFLM={cdl:[52,112,.95,'flk','#ffb040'],candle:[14,56,.75,'flk','#ffb040'],lantern:[30,84,.85,'flk','#ffd27a'],fire:[40,236,1.05,'fire','#ff9a3a']},   // a flame's height, reach, strength, how it moves, colour
 GYDGL=['#8ab8ff','#ffe9a0','#ff9a80','#c8a0ff'],GYDARC=[[-10.4,6],[-10.4,49],[-8.6,56],[-5,62],[0,67],[5,62],[8.6,56],[10.4,49],[10.4,6]];
// lit panes in the buildings' fronts: [from, to along the front, how far south of the piece's foot, from, to in height, colour]. Each is lit just to its frame (a round glow
// over a window burned a white spot into its middle), with a little of it on the stone around
const GYDPN={gmausol:[[-20,20,-25.6,10,75,'#ffe08a'],[-88,-64,-25.6,37,73,'#ffdc80'],[64,88,-25.6,37,73,'#ffdc80']],gshed:[[-52,-30,-2,38,62,'#ffdc80']],cempost:[[-6,6,1.2,45,65,'#ffe08a']]};
function gydLights(d,L){const add=(F,P,o)=>L.push(gydFaceLt(F,P,o));
 for(const o of d.obj)for(const[s0,s1,t,h0,h1,c]of !o.r&&GYDPN[o.k]||[]){const w=s1-s0,F={a:[o.x+s0,o.y+t],b:[o.x+s1,o.y+t],n:[0,1]},ph=cmH(o.x,o.y,9)*6.283,f=o.k=='cempost'?'flk':'gyd';add(F,[[0,h0],[w,h0],[w,h1],[0,h1]],{u:w/2,h:(h0+h1)/2,r:Math.max(w,h1-h0)*2.2,c,i:1,f,ph,gs:.35});
  add(F,[[-22,h0-20],[w+22,h0-20],[w+22,h1+16],[-22,h1+16]],{u:w/2,h:(h0+h1)/2,r:Math.max(w,h1-h0)*.6+26,c,i:.42,f,ph,ng:1})}
 // the coloured light on the floor just inside the chapel's front wall: gone while that wall stands solid in front of it (it lay on the wall's outside)
 for(const s of L){if(s.f||s.cw||s.x<133||s.x>547||s.y<396||s.y>457)continue;const i0=s.i;let PV=null,rf=null,w=null;s.f='gyd';Object.defineProperty(s,'i',{get:()=>{const V=HS&&HS.PV;if(!V)return 0;if(V!==PV){PV=V;rf=V.R.find(r=>!r.op&&r.F.in(340,300));w=V.W.find(w=>w.y0>455&&w.y0<459&&s.x>w.x0&&s.x<w.x1)}return i0*(rf?1-cl(+rf.a||0,0,1):1)*(w&&w.al!=null?cl((1-w.al)/.68,0,1):1)},set(){},enumerable:true,configurable:true})}
 // the hearse's second set of blinkers is not drawn (gydHearse): nor does it flash on the ground, out of step with the first
 for(const o of d.obj)if(o.fx=='hazard'&&o.pvh){const s=cl(+o.sc||1,.25,4);for(const dx of[-10,10]){const p=cmLtTurn(o,dx*s,0),i=L.findIndex(q=>q.f=='blink'&&Math.abs(q.x-p[0])<.6&&Math.abs(q.y-p[1])<.6);if(i>=0)L.splice(i,1)}}
 for(const F of GYDFC){const l=Math.hypot(F.b[0]-F.a[0],F.b[1]-F.a[1]),e=[(F.b[0]-F.a[0])/l,(F.b[1]-F.a[1])/l],Q=[[0,0],[l,0],[l,100],[0,100]];
  for(const o of d.obj){const T=GYDFLM[o.fx||o.k];if(!T||o.dc||o.veh)continue;const dx=o.x-F.a[0],dy=o.y-F.a[1],t=dx*F.n[0]+dy*F.n[1],u=dx*e[0]+dy*e[1],[h,r,i,f,c]=T;if(t<0||t>r*.9||u<-r*.4||u>l+r*.4)continue;add(F,Q,{u,h,r:Math.sqrt(r*r-t*t),c,i:i*(1-.62*t/r),f,ph:cmH(o.x,o.y,9)*6.283,gs:.5})}
  // the stained glass in it: seen from inside by the moon outside, from outside by the candles inside
  for(const w of d.walls||[]){if(w.s!='stainglass')continue;const mx=w.x+w.w/2-F.a[0],my=w.y+w.h/2-F.a[1],t=mx*F.n[0]+my*F.n[1],u=mx*e[0]+my*e[1];if(t>0||t<-7||u<0||u>l)continue;const n=gydWinNo({x0:w.x,y0:w.y}),k=F.rf?1:.62;
   add(F,GYDARC.map(p=>[u+p[0],16+p[1]]),{u,h:54,r:120,c:F.rf?GYDGL[n]:'#ffd9a0',i:k,gs:.9});add(F,Q,{u,h:50,r:62,c:GYDGL[n],i:.34*k,ng:1})}}
 return L}
{const l0=cmLightData;cmLightData=function(d){const T=l0(d);if(T&&d.id===GYDID&&d.pv&&d.ft)gydLights(d,T.L);return T}}
s2Own('graveyard',{gmausol:[gydGMaus,0,{bs:[[-128,-150,128,-12],[-80,-12,80,0]],s:1}],mausol:[gydMaus,0,{b:[-50,-46,50,0],s:1}],gshed:[gydShed,0,{b:[-61,-54,62,0],s:1}],steeple:[gydTower,0,{b:[-32,-63,32,0],s:1}],
 // (a candle in the grass is walked round; the ring in the crypt is not solid, or a big boss could not get through to the fire's other side)
 candle:[gydCandle,2,o=>o.x>835&&o.x<965&&o.y>860&&o.y<950?null:{c:[0,-2,4],s:1,so:1}],cdl:[gydCdl,3,{b:[-8,-11,8,4],s:1,so:1}],altar:[gydAltar,0,{b:[-45,-21,45,2],s:1,so:1}],pew:[gydPew,7,{b:[-59,-14,59,1],s:1,so:1}],coffin:[gydCoffin,34],statue:[gydStatue,9,{b:[-8.4,-17.4,8.4,0],s:1}],
 sarco:[gydSarco,12,o=>+(o.vr||0)>=.67?{bs:[[-34,-27,34,3],[-31,3,-1,20]],s:1,so:1}:{b:[-34,-27,34,3],s:1,so:1}],column:[gydCol,0,{b:[-10,-20,10,0],s:1}],brazier:[gydBrazier,12,{c:[0,-12,14],s:1,so:1}],
 opengrave:[gydGrave,0,{bs:[[-37,-54,0,2],[0,-41,38,-9]],s:1,so:1}],dirtpile:[gydDirt,16,{c:[0,-16,18],s:1,so:1}],shovel:[gydShovel,1,{b:[-4,-5,4,2],s:1,so:1}],postsign:[gydPostsign,0,{b:[-54,-5,53,3],s:1}],signboard:[gydSignboard,0,o=>{const w=Math.max(60,String(o.tx||'SIGN').length*8+22)/2;return{b:[-w,-8,w,4],s:1}}],
 fence:[gydFence,3,{b:[-20,-6,20,0],s:1,so:1}],wheelbx:[gydBarrow,14,{bs:[[-22,-25,16,-7],[14,-35,34,-17],[-18,-7,10,4]],s:1,so:1}],bones:[gydBones,5],
 ftent:[gydTent,0,{bs:[[-109,-5,-101,2],[101,-5,109,2],[-109,-93,-101,-86],[101,-93,109,-86]],s:1,so:1}],casket:[gydCasket,0,{b:[-48,-34,48,5],s:1,so:1}],
 fchair:[gydChair,5,o=>+(o.vr||0)<.5?{b:[-7,-12,7,1],s:1,so:1}:{b:[-7,-20,7,10],s:1,so:1}],brolly:[gydBrolly,10,{c:[1,-9,15],s:1,so:1}],
 reaper:[gydReaper,12,{b:[-18,-24,18,0],s:1}],bigang:[gydAngel,12,{b:[-17,-24,17,0],s:1}],cempost:[gydPost,0,{b:[-23,-24,23,1],s:1}],cemarch:[gydArch,-79,null],irongate:[gydGate,0,gydGateBase]});
// where the light of the pieces above falls on the ground (their old lights lay where the lamps were in the flat pictures: up to 70 px north of their feet)
Object.assign(TPLTM[GYDID],{ftent:[{dx:-105,dy:4,r:88,i:.9,f:'flk',c:'#ffd27a'},{dx:105,dy:4,r:88,i:.9,f:'flk',c:'#ffd27a'}],cempost:[{dx:0,dy:4,r:112,i:.9,f:'flk',c:'#ffd27a'}]});
PVVPM[GYDID].cemarch.hung=PVVPM[GYDID].ftent.hung=1;   // (their flat pictures are not drawn over everyone any more, kit-effects.js cmFxData)
