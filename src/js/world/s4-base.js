//# world/s4-base.js — The Military Base in the 2.5D view, part 1: the ground (evening sky behind the hills, apron, taxiway, tracks, the furrow), the double security fence with everything outside it shut, the guard towers and their searchlights, walls, doors and roofs of its buildings, Steve's saucer and his hangar (Dec 23, 2026)
//# Its functions and constants start with glk / GLK (one global scope: two modules with the same name, and the later one silently wins). Part 2 (s4-base-2.js): what stands outdoors. Part 3 (s4-base-3.js): what stands in the rooms, and the registrations.
//# (The owner, Dec 23, 2026: "basically think like Area 51 military base in the desert … have the whole map contained inside of a fenced in area. So the player cannot get out of that fenced in area.")
const GLKID='builtin-base',glkOn=d=>{d=d||(typeof PVMD!='undefined'?PVMD:null);return !!(d&&d.id===GLKID)};
const glkErr=[];   // what went wrong while building (the suite wants none)
// a number from 0 to 1 that goes by the spot a thing stands on, and a prop's own var
const glkH=(v,k)=>pvHash(Math.round(v.x),Math.round(v.y),k+3501),glkV=v=>v.o&&v.o.vr!=null?+v.o.vr:glkH(v,1);
const GLKO='#16111c',glkTx=(k,w,h,fn)=>whTx('glk|'+k,w,h,fn),glkNow=()=>(typeof performance!='undefined'?performance.now():0)/1000;
function glkCan(){if(typeof document=='undefined'||!document.createElement)return false;const q=document.createElement('canvas').getContext('2d');return !!(q&&q.getImageData)}
// words on a sheet: painted big and drawn smooth, so they can be read on a face that is seen at half its height. L: [[text, y (0..1), size (of the height), colour, font, widest (0..1)] …]
const GLKF='Impact, "Arial Narrow", Arial Black, sans-serif',GLKS='"Arial Narrow", Arial, Helvetica, sans-serif';
function glkWords(q,w,h,L){for(const[t,y,z,c,f,m]of L){q.save();q.translate(w/2,h*y);q.scale(1,1.18);kpText(q,t,0,0,w*(m||.88),Math.round(h*z),c,f||GLKF);q.restore()}}

// this base's own evening (not in the editor's list of times, only on the maps that name it): the sun just gone, violet in the shadows, sand still warm, every lamp on
CMLTI.desertdusk={id:'desertdusk',n:'Desert evening',d:'Just after sunset in the desert: violet shadows, warm sand, every lamp on (the Military Base).',mul:'#a07894',scr:'255,130,70',sa:.05,lit:.71,def:.7};
// ================= 1. the ground =================
// ---------- the sky at the north edge (area glksky): the last light, stars coming out, long thin clouds. Only a strip of it shows, behind the hills that stand before it (glkridge, s4-base-2.js) ----------
function glkSky(g,o){const{x,y,w,h}=o,R=(c,a,b,d,e)=>{g.fillStyle=c;g.fillRect(Math.round(a),Math.round(b),Math.ceil(d),Math.ceil(e))},N=(i,k)=>cmH(i,k,611),sun=x+w*.30;
 const S=['#573f76','#6d4a80','#875585','#a5607f','#c06d76','#d97d6a','#ef9565','#fdb267','#ffcd7c','#ffe09a'],n=S.length;for(let i=0;i<n;i++)R(S[i],x,y+h*i/n,w,h/n+1);
 for(let i=1;i<n;i++){const yb=y+h*(i/n);for(let u=0;u<w;u+=8){const d=(dsrN(x+u,i*50,150,613)-.5)*9;R(S[d>0?i-1:i],x+u,d>0?yb:yb+d,8,Math.abs(d))}}
 {const G=g.createRadialGradient(sun,y+h,10,sun,y+h,w*.24);if(G&&G.addColorStop){G.addColorStop(0,'rgba(255,244,190,.85)');G.addColorStop(.22,'rgba(255,214,130,.42)');G.addColorStop(1,'rgba(255,170,90,0)');g.fillStyle=G;g.fillRect(x,y,w,h)}}
 for(let i=0;i<w/15;i++){const u=x+N(i,1)*w,v=y+N(i,2)*h*.5;if(Math.abs(u-sun)<w*.12)continue;const b=N(i,4)>.86?2:1;R('rgba(255,250,236,'+(.28+N(i,3)*.6).toFixed(2)+')',u,v,b,b)}
 for(let i=0;i<w/170;i++){const u=x+N(i,5)*w,v=y+h*(.16+N(i,6)*.6),l=70+N(i,7)*230;for(let k=0;k<4;k++){const a=l*(1-k*.17),b=u+(N(i*5+k,8)-.5)*40+k*l*.08;R(k<2?'rgba(92,58,104,.42)':'rgba(255,190,130,.5)',b,v+k*2.2,a,2.2)}}}
cmAddArea({id:'glksky',n:'Evening sky (a strip behind hills)',cat:'struct',fl:2,min:[200,40],pri:-111,f:glkSky});

// ---------- a patch of another ground (path glkground, a closed shape): the terrain's own tiles, its edge broken up in blocks of 4 so that no tile's corner shows ----------
function glkGround(g,P,o){if(P.length<3)return;const T=CMTI[po(o,'t','playa')];if(!T)return;const e=+po(o,'e',34),b=cmPolyBB(P),n=P.length,D=(x,y)=>{let d=1e9,I=0;for(let i=0,j=n-1;i<n;j=i++){const a=P[i],c=P[j],ex=c[0]-a[0],ey=c[1]-a[1],u=Math.max(0,Math.min(1,((x-a[0])*ex+(y-a[1])*ey)/(ex*ex+ey*ey||1)));d=Math.min(d,Math.hypot(x-a[0]-ex*u,y-a[1]-ey*u));if((a[1]>y)!=(c[1]>y)&&x<(c[0]-a[0])*(y-a[1])/(c[1]-a[1])+a[0])I^=1}return I?d:-d};
 for(let ty=Math.floor((b.y0-e)/32);ty*32<b.y1+e;ty++)for(let tx=Math.floor((b.x0-e)/32);tx*32<b.x1+e;tx++){const x=tx*32,y=ty*32,d=D(x+16,y+16);if(d<-e-24)continue;if(d>e+24){T.f(g,x,y,tx,ty);continue}
  let any=0;g.save();g.beginPath();for(let j=0;j<8;j++)for(let i=0;i<8;i++){const X_=x+i*4+2,Y_=y+j*4+2,q=D(X_,Y_)+(dsrN(X_,Y_,70,691)-.5)*e*2+(dsrN(X_,Y_,22,692)-.5)*e*.9+(cmH(X_,Y_,693)-.5)*e*.5;if(q>0){g.rect(x+i*4,y+j*4,4,4);any=1}}if(any){g.clip();T.f(g,x,y,tx,ty)}g.restore()}}
cmAddPath({id:'glkground',n:'Patch of another ground (ragged edge)',cat:'shape',closed:1,sharp:1,def:{o:{t:'playa',e:34}},opts:[['t','Ground',[['playa','Dry lake bed'],['desert','Sand'],['desert_red','Red sand'],['desert_hard','Hardpan'],['gravel','Gravel']]],['e','How ragged its edge is (px)',[0,80]]],pri:-116,f:glkGround});
// ---------- blown sand along an edge: from the polyline P inward (sd +1: to the right of its way), up to dp px deep, in blocks of 4 ----------
const GLKSN=['#c3b394','#bba988','#cdbd9e','#b4a17f'];
function glkSand(g,P,sd,dp,k,al){let i=0;cmAlong(P,4,(x,y,a)=>{i++;const n=dsrN(x,y,120,k)*.62+dsrN(x,y,37,k+1)*.38,e=Math.max(0,(n-.34)*1.7)*dp;if(e<2)return;const nx=-Math.sin(a)*sd,ny=Math.cos(a)*sd;for(let d=-3;d<e;d+=4){const u=cmH(Math.round(x)+d,Math.round(y),k+2);if(d>e*.5&&u<(d/e-.5)*1.5)continue;g.globalAlpha=(al||.92)*(d>e*.72?.55:1);g.fillStyle=GLKSN[Math.floor(u*4)%4];g.fillRect(Math.round(x+nx*d-2),Math.round(y+ny*d-2),5,5)}});g.globalAlpha=1}
// drifting tones over a box, in blocks of 16 (inside a clip)
function glkTones(g,b,D,L,k,c){for(let y=Math.floor(b.y0/16)*16;y<b.y1;y+=16)for(let x=Math.floor(b.x0/16)*16;x<b.x1;x+=16){const n=dsrN(x,y,c||150,k)*.7+cmH(x/16,y/16,k+5)*.3;if(n<.40){g.fillStyle=D;g.globalAlpha=Math.min(1,(.40-n)*5);g.fillRect(x,y,16,16)}else if(n>.60){g.fillStyle=L;g.globalAlpha=Math.min(1,(n-.60)*5);g.fillRect(x,y,16,16)}}g.globalAlpha=1}
// a crack sealed with tar: a wandering dark line with a dull shine
function glkTar(g,x,y,a,n,R,i0){const P=[[x,y]];let w=a;for(let i=0;i<n;i++){w=a+(R(i0*31+i,71)-.5)*1.5;x+=Math.cos(w)*12;y+=Math.sin(w)*12;P.push([x,y])}cmLine(g,P,3.4,'rgba(24,24,28,.78)');cmLine(g,P.map(p=>[p[0]-.6,p[1]-.8]),1,'rgba(150,152,158,.28)')}
// ---------- a way (path glkway): the taxiway, a road, a sand track ----------
function glkWay(g,P,o){const w=+o.w||120,k=po(o,'k','road'),R=(i,j)=>cmR(o,i,j+210),B=cmPolyBB(P);
 if(k=='track'){cmLine(g,P,w+16,'rgba(146,124,92,.22)');cmLine(g,P,w,'rgba(156,134,102,.55)');cmLine(g,P,w*.7,'rgba(188,168,134,.55)');for(const s of[-1,1])for(const[u,c]of[[13,'rgba(108,88,62,.30)'],[7,'rgba(92,74,52,.30)']])cmLine(g,cmOffset(P,s*w*.22),u,c);pthSpeck(g,P,o,w,6,['rgba(110,92,66,.45)','rgba(222,206,176,.5)','rgba(92,76,54,.35)'],3,44);
  let i=0;cmAlong(P,9,(x,y,a)=>{i++;for(const s of[-1,1]){const u=s*w*.22+(R(i,1)-.5)*3;g.save();g.translate(x-Math.sin(a)*u,y+Math.cos(a)*u);g.rotate(a);g.fillStyle='rgba(84,68,48,.26)';g.fillRect(-1.5,-4,2.4,8);g.restore()}});return}
 const tx=k=='taxi',L=cmOffset(P,-w/2),Q=cmOffset(P,w/2),poly=L.concat(Q.slice().reverse()),A=tx?'#64676a':'#595c5f';
 cmLine(g,P,w+18,'#a3957a','butt');pthSpeck(g,P,o,w+22,4,['#8b7d64','#bcae92','#766a55'],3,45);
 pthClip(g,poly,()=>{g.fillStyle=A;g.fillRect(B.x0-w,B.y0-w,B.x1-B.x0+w*2,B.y1-B.y0+w*2);const b={x0:B.x0-w/2,y0:B.y0-w/2,x1:B.x1+w/2,y1:B.y1+w/2};glkTones(g,b,pcSh(A,.88),pcSh(A,1.09),641);pthSpeck(g,P,o,w-4,3,['rgba(0,0,0,.14)','rgba(255,250,236,.08)','rgba(0,0,0,.10)'],2,46);
  // new patches, tar over the cracks, rubber where the wheels go
  let i=0;cmAlong(P,150,(x,y,a)=>{i++;if(R(i,2)<.62){const u=(R(i,3)-.5)*w*.66,l=26+R(i,4)*54,h=18+R(i,5)*26;g.save();g.translate(x-Math.sin(a)*u,y+Math.cos(a)*u);g.rotate(a);g.fillStyle='rgba(20,20,24,.5)';g.fillRect(-l/2-1.5,-h/2-1.5,l+3,h+3);g.fillStyle=pcSh(A,R(i,6)<.5?.82:1.13);g.fillRect(-l/2,-h/2,l,h);g.fillStyle='rgba(255,250,236,.10)';g.fillRect(-l/2,-h/2,l,1.4);g.restore()}});
  i=0;cmAlong(P,64,(x,y,a)=>{i++;const u=(R(i,7)-.5)*w*.8;glkTar(g,x-Math.sin(a)*u,y+Math.cos(a)*u,a+(R(i,8)<.45?1.57:R(i,8)<.7?.5:0),4+Math.floor(R(i,9)*7),R,i)});
  for(const s of tx?[-.16,.16]:[-.27,-.12,.12,.27])cmLine(g,cmOffset(P,s*w),tx?15:11,'rgba(20,20,24,.13)','butt');
  if(tx){for(const s of[-1,1]){cmLine(g,cmOffset(P,s*(w/2-9)),2.6,'rgba(226,186,58,.72)','butt');cmLine(g,cmOffset(P,s*(w/2-14)),2.6,'rgba(226,186,58,.72)','butt')}cmLine(g,P,9,'rgba(18,18,22,.72)','butt');cmLine(g,P,4.6,'#e2bc3c','butt')}
  else{for(const s of[-1,1])cmLine(g,cmOffset(P,s*(w/2-8)),3,'rgba(232,230,220,.50)','butt');if(po(o,'cl',1))cmDash(g,P,4,'rgba(222,184,62,.74)',26,24)}
  // paint worn through
  i=0;cmAlong(P,13,(x,y,a)=>{i++;for(const u of tx?[0,w/2-9,w/2-14,9-w/2,14-w/2]:[0,w/2-8,8-w/2]){if(R(i*7+Math.round(u),10)>.30)continue;g.save();g.translate(x-Math.sin(a)*u,y+Math.cos(a)*u);g.rotate(a);g.fillStyle=pcSh(A,.9+R(i,11)*.2);g.fillRect(-5,-2.6,5+R(i,12)*9,2+R(i,13)*3);g.restore()}})});
 glkSand(g,L,1,w*.24,651);glkSand(g,Q,-1,w*.24,661)}
cmAddPath({id:'glkway',n:'Taxiway, base road or sand track',cat:'road',w:120,wr:[40,220],def:{o:{k:'road',cl:1}},opts:[['k','What it is',[['taxi','Taxiway'],['road','Base road'],['track','Sand track']]],['cl','Centre line (road)','chk']],pri:-108,f:glkWay});
// ---------- an apron (path glkapron, a closed shape): concrete cast in big slabs, the joints run with tar, some slabs newer than others, oil, cracks, sand blown over its edges ----------
function glkApron(g,P,o){if(P.length<3)return;const cw=+po(o,'cw',112)||112,ch=+po(o,'ch',112)||112,C=cmCol(o.c,'#9c9da0'),b=cmPolyBB(P),R=(i,j)=>cmR(o,i,j+260),E=P.concat([P[0]]),dirt=+po(o,'d',1);cmLine(g,E,14,'#a3957a');
 pthClip(g,P,()=>{g.fillStyle=C;g.fillRect(b.x0,b.y0,b.x1-b.x0,b.y1-b.y0);const X0=Math.floor(b.x0/cw)*cw,Y0=Math.floor(b.y0/ch)*ch;
  for(let y=Y0;y<b.y1;y+=ch)for(let x=X0;x<b.x1;x+=cw){const n=cmH(x,y,671),m=cmH(x,y,672);g.fillStyle=n<.26?pcSh(C,.93):n>.80?pcSh(C,1.05):n>.55?pcSh(C,.97):C;g.fillRect(x,y,cw,ch);if(m<.045){g.fillStyle=pcSh(C,1.13);g.fillRect(x,y,cw,ch)}else if(m>.955){g.fillStyle=pcSh(C,.82);g.fillRect(x,y,cw,ch)}}
  glkTones(g,b,'rgba(70,62,52,.12)','rgba(255,250,232,.10)',673,210);
  const ar=(b.x1-b.x0)*(b.y1-b.y0);for(let i=0;i<ar/70;i++){g.fillStyle=i%3?'rgba(40,34,28,.10)':'rgba(255,252,240,.12)';g.fillRect(Math.round(b.x0+R(i,1)*(b.x1-b.x0)),Math.round(b.y0+R(i,2)*(b.y1-b.y0)),2,i%4?1:2)}
  // cracked slabs, tar on the cracks; oil and rust
  for(let y=Y0,j=0;y<b.y1;y+=ch,j++)for(let x=X0,i=0;x<b.x1;x+=cw,i++){const u=cmH(x,y,674);if(u<.13*dirt)glkTar(g,x+cw*(u*7%1),y+4,1.2+u*5,7,(a,c)=>cmH(x+a*3,y+c,675),1);if(u>.86){const px=x+cw*cmH(x,y,676),py=y+ch*cmH(x,y,677),r=8+cmH(x,y,678)*22;for(const[k,a]of[[1,.10],[.72,.12],[.4,.16]]){g.fillStyle='rgba(34,28,26,'+a+')';g.beginPath();g.ellipse(px,py,r*k,r*k*.62,u*9,0,7);g.fill()}for(let q=0;q<5;q++){g.fillStyle='rgba(34,28,26,.22)';g.fillRect(px+(cmH(x+q,y,679)-.5)*r*3,py+(cmH(x,y+q,680)-.5)*r*2,2,2)}}}
  g.strokeStyle='rgba(44,40,38,.62)';g.lineWidth=2.2;g.beginPath();for(let x=X0+cw;x<b.x1;x+=cw){g.moveTo(x,b.y0);g.lineTo(x,b.y1)}for(let y=Y0+ch;y<b.y1;y+=ch){g.moveTo(b.x0,y);g.lineTo(b.x1,y)}g.stroke();g.strokeStyle='rgba(255,252,240,.20)';g.lineWidth=1;g.beginPath();for(let x=X0+cw;x<b.x1;x+=cw){g.moveTo(x+1.8,b.y0);g.lineTo(x+1.8,b.y1)}for(let y=Y0+ch;y<b.y1;y+=ch){g.moveTo(b.x0,y+1.8);g.lineTo(b.x1,y+1.8)}g.stroke();
  // the joints swell and split here and there; sand lies in them
  for(let i=0;i<ar/9000*dirt;i++){const v=R(i,3)<.5,x=v?X0+Math.round(R(i,4)*(b.x1-X0)/cw)*cw:b.x0+R(i,4)*(b.x1-b.x0),y=v?b.y0+R(i,5)*(b.y1-b.y0):Y0+Math.round(R(i,5)*(b.y1-Y0)/ch)*ch,l=8+R(i,6)*26;g.fillStyle=R(i,7)<.5?'rgba(196,180,148,.75)':'rgba(30,27,27,.6)';if(v)g.fillRect(x-1.5,y,3.6,l);else g.fillRect(x,y-1.5,l,3.6)}});
 let A=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];A+=p[0]*q[1]-q[0]*p[1]}if(dirt)glkSand(g,E,A>0?1:-1,30*dirt,681)}
cmAddPath({id:'glkapron',n:'Apron (big concrete slabs, tarred joints)',cat:'shape',closed:1,sharp:1,pal:[['#9c9da0','Grey'],['#b1a893','Sandy'],['#86847e','Dark']],def:{c:'#9c9da0',o:{cw:112,ch:112,d:1}},opts:[['cw','Slab width',[24,300]],['ch','Slab length',[24,300]],['d','Sand and cracks',[0,2]]],pri:-114,f:glkApron});
// ---------- the furrow (path glkgouge): where something came down out of the sky and did not stop: burnt earth thrown to both sides, glass in the ground ----------
function glkGouge(g,P,o){const w=+o.w||90,R=(i,j)=>cmR(o,i,j+290),wd=t=>.55+.45*Math.sin(Math.min(1,t*1.6)*1.57);let L=cmPolyLen(P);
 const band=(k,c)=>{const A=[],B=[];let i=0;cmAlong(P,12,(x,y,a,d)=>{i++;const e=w*.5*k*wd(d/L)*(.86+R(i,Math.round(k*10))*.28);A.push([x-Math.sin(a)*-e,y+Math.cos(a)*-e]);B.push([x-Math.sin(a)*e,y+Math.cos(a)*e])});if(A.length>1)cmFillPoly(g,A.concat(B.reverse()),c)};
 band(1.75,'rgba(58,42,30,.16)');band(1.42,'rgba(58,42,30,.24)');band(1.16,'#a48c68');band(1.02,'#7d664a');band(.82,'#54422f');band(.6,'#3a2d23');band(.34,'#28201b');
 let i=0;cmAlong(P,7,(x,y,a,d)=>{i++;for(const s of[-1,1]){const u=s*w*(.42+R(i*2+(s+1),4)*.5)*wd(d/L),q=2+R(i*2+(s+1),5)*5,X_=x-Math.sin(a)*u,Y_=y+Math.cos(a)*u;g.fillStyle='rgba(30,22,16,.35)';g.fillRect(X_,Y_+q*.7,q+1,2);g.fillStyle=['#8a7150','#6a543c','#a88f69','#4a3a2b'][Math.floor(R(i*2+(s+1),6)*4)];g.fillRect(X_,Y_,q,q*.8)}
   if(R(i,7)<.34){const u=(R(i,8)-.5)*w*.6*wd(d/L);g.fillStyle=R(i,9)<.5?'#5fe0a0':'#a8ffd4';g.globalAlpha=.75;g.fillRect(x-Math.sin(a)*u,y+Math.cos(a)*u,2,2);g.globalAlpha=1}if(R(i,10)<.2){const u=(R(i,11)-.5)*w*.5;g.save();g.translate(x-Math.sin(a)*u,y+Math.cos(a)*u);g.rotate(a);g.fillStyle='rgba(16,12,12,.5)';g.fillRect(-9,-1,18+R(i,12)*20,1.6);g.restore()}})}
cmAddPath({id:'glkgouge',n:'Burnt furrow (where something came down)',cat:'path',w:90,wr:[30,200],pri:-104,f:glkGouge});

// ================= 2. the fence =================
// Path glkfence, a closed line (clockwise): the inner fence stands on it, the outer one w px further out, a raked track nobody walks on between them. Everything outside the inner line, to the
// map's edge and beyond, is one solid block for walkers (shots pass over it): however hard anybody is pushed or thrown, there is no ground out there to land on. Where something tore through it
// (options tx, ty, tr) the panels are gone and the ones beside them bent, and still the block stands: what lies in the gap is what is seen to hold it.
// each corner moved out by d (inward: minus) along the two sides that meet there
function glkOff(P,d){const n=P.length;return P.map((p,i)=>{const a=P[(i+n-1)%n],b=P[(i+1)%n],u=[p[0]-a[0],p[1]-a[1]],v=[b[0]-p[0],b[1]-p[1]],l=Math.hypot(...u)||1,m=Math.hypot(...v)||1,A=[u[1]/l,-u[0]/l],B=[v[1]/m,-v[0]/m],k=1+A[0]*B[0]+A[1]*B[1];return[p[0]+(A[0]+B[0])/k*d,p[1]+(A[1]+B[1])/k*d]})}
const glkRing=P=>{const n=P.length,a=P[0],b=P[n-1];return n>3&&Math.abs(a[0]-b[0])<.5&&Math.abs(a[1]-b[1])<.5?P.slice(0,n-1):P};
function glkFenceF(g,P0,o){const P=glkRing(P0),w=+o.w||80,Q=glkOff(P,w),tr=+po(o,'tr',0),st=(L,k,c)=>{g.strokeStyle=c;g.lineWidth=k;g.beginPath();L.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.stroke()};
 g.save();try{if(tr>0){g.beginPath();g.rect(-1e4,-1e4,3e4,3e4);g.arc(+po(o,'tx',0),+po(o,'ty',0),tr*.92,0,7);g.clip('evenodd')}
 g.fillStyle='#b9a782';g.beginPath();for(const L of[P,Q]){L.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()}g.fill('evenodd');
 // the rake's lines, all the way round, so that every footprint shows
 for(let d=9,i=0;d<w-7;d+=5,i++){st(glkOff(P,d),2,i%2?'rgba(112,90,60,.30)':'rgba(238,222,188,.34)');st(glkOff(P,d+2),1,'rgba(96,76,50,.20)')}
 for(const L of[P,Q]){st(L,13,'rgba(60,48,34,.22)');st(L,9,'#8f8a7e');st(glkOff(L,1.6),1.6,'rgba(255,252,240,.35)')}}finally{g.restore()}
 if(!(PVPQ&&glkCan()))for(const L of[P,Q])pthWire(g,L.concat([L[0]]),o)}
// the walkers' block: the rows of the whole map less what lies inside the line
function glkFenceColl(P0,o,out){const P=glkRing(P0),fl=cmPFl(o),W_=Math.max(typeof WW=='number'?WW:0,64),H__=Math.max(typeof WH=='number'?WH:0,64),h=8;let y0=1e9,y1=-1e9,X0=1e9,X1=-1e9;for(const p of P){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);X0=Math.min(X0,p[0]);X1=Math.max(X1,p[0])}
 const E=Math.max(W_,X1)+64,F=Math.max(H__,y1)+64;out.push([-64,-64,E+64,y0+64,fl],[-64,y1,E+64,F-y1,fl]);let run=null;const put=()=>{if(run){const[a,b,ya,yb]=run;out.push([-64,ya,a+64,yb-ya,fl],[b,ya,E-b,yb-ya,fl])}};
 for(let y=y0;y<y1;y+=h){const yc=Math.min(y1-.5,y+h/2),X_=[];for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>yc)!=(b[1]>yc))X_.push(a[0]+(yc-a[1])*(b[0]-a[0])/(b[1]-a[1]))}if(X_.length<2)continue;const a=Math.min(...X_),b=Math.max(...X_),e=Math.min(y1,y+h);if(run&&Math.abs(run[0]-a)<.01&&Math.abs(run[1]-b)<.01)run[3]=e;else{put();run=[a,b,y,e]}}put()}
// The block is solid, but the game lifts whoever is deep inside something solid straight up (push, map-list-and-pathfinding.js): a hard shove into the northern fence would carry a player off
// the map, step by step. So on a map with this fence whoever has got past its line is set back to the nearest place before it (HS.GF: the line as the middle of a body sees it)
function glkKeep(o,r){const L=HS&&HS.GF;if(!L||!o)return;for(let q=0;q<3;q++){let I=0,bd=1e9,bx=0,by=0,nx=0,ny=0;for(let i=0,j=L.length-1;i<L.length;j=i++){const a=L[j],b=L[i],ex=b[0]-a[0],ey=b[1]-a[1],l=Math.hypot(ex,ey)||1,t=Math.max(0,Math.min(1,((o.x-a[0])*ex+(o.y-a[1])*ey)/(l*l))),px=a[0]+ex*t,py=a[1]+ey*t,d=Math.hypot(o.x-px,o.y-py);if((a[1]>o.y)!=(b[1]>o.y)&&o.x<ex*(o.y-a[1])/ey+a[0])I^=1;if(d<bd-1e-6){bd=d;bx=px;by=py;nx=-ey/l;ny=ex/l}}if(I)return;o.x=bx+nx*(r+.5);o.y=by+ny*(r+.5)}}
{const f0=push;push=function(o,r){f0(o,r);if(HS&&HS.GF)glkKeep(o,r)}}
{const f0=cmFeatHS;cmFeatHS=function(d){const R=f0.apply(this,arguments),p=d&&(d.paths||[]).find(q=>q.p=='glkfence');if(HS&&p){let L=glkRing(cmPathSm(p)).map(q=>[q[0],q[1]-(d.ft?CMFT.line:0)]),A=0;for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length];A+=a[0]*b[1]-b[0]*a[1]}if(A<0)L=L.reverse();HS.GF=L.length>2?L:null}return R}}
cmAddPath({id:'glkfence',n:'Security fence (double; everything outside it is shut)',cat:'barrier',closed:1,sharp:1,w:80,wr:[40,140],fl:2,def:{o:{gate:0,tx:0,ty:0,tr:0}},opts:[['gate','Gate at (px from the left, on the south side; 0: none)',[0,4096]],['gy','Aircraft gate at (px from the top, on the east side; 0: none)',[0,4096]],['t2x','Second hole at x',[0,4096]],['t2y','Second hole at y',[0,4096]],['t2r','How far round there',[0,300]],['tx','Torn open at x',[0,4096]],['ty','Torn open at y',[0,4096]],['tr','How far round there (0: whole)',[0,300]]],pri:-60,f:glkFenceF,coll:glkFenceColl});

// ---------- the fence standing: concrete posts, chain link between rails, three strands on each arm and a roll of razor wire along the top ----------
const GLKFN={H:100,top:119,L:112,CN:['#b9b3a4','#8d877a','#cfc9ba'],ST:'#aab0b6',SD:'#767c84'};
// what the notices say: [heading, its colours, lines …]
const GLKSG=[['WARNING',['#c8281e','#fff'],'RESTRICTED AREA','USE OF DEADLY FORCE','AUTHORIZED'],['NOTICE',['#1f4fa0','#fff'],'PHOTOGRAPHY','PROHIBITED','SO IS LOOKING'],['DANGER',['#16161a','#f2c230'],'MINE FIELD','OR NOT','WE FORGOT WHICH'],['WARNING',['#c8281e','#fff'],'NO TRESPASSING','TRESPASSERS WILL BE','FILED'],['NOTICE',['#1f4fa0','#fff'],'YOU DID NOT','SEE THIS','SIGN'],['CAUTION',['#e2a818','#16161a'],'LOW FLYING','AIRCRAFT.','OFFICIALLY.']];
function glkNotice(i){const[t,[bg,fg],...L]=GLKSG[((i%GLKSG.length)+GLKSG.length)%GLKSG.length];return glkTx('nt|'+i,132,150,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,'#f3f0e6',3,3,w-6,h-6);spR(q,bg,7,7,w-14,40);glkWords(q,w,h,[[t,.185,.21,fg,GLKF,.84],[L[0],.45,.15,'#1b1b20',GLKF],[L[1],.64,.15,'#1b1b20',GLKF],[L[2]||'',.83,.15,'#1b1b20',GLKF]]);for(const[x,y]of[[10,52],[w-13,52],[10,h-12],[w-13,h-12]])spR(q,'#8a8f96',x,y,3,3);for(let k=0;k<7;k++)spR(q,'rgba(110,70,36,.28)',(k*29+i*13)%w,h-30-(k*17)%50,2,12)})}
const glkMesh=(L,h)=>glkTx('ms|'+L+'|'+h,L*2,h*2,(q,w,H_)=>{q.clearRect(0,0,w,H_);q.fillStyle='rgba(176,184,192,.10)';q.fillRect(0,0,w,H_);q.lineWidth=1.5;for(const[c,o]of[['rgba(38,36,44,.42)',1.4],['rgba(206,212,218,.80)',0]]){q.strokeStyle=c;q.beginPath();for(let x=-H_;x<w+H_;x+=15){q.moveTo(x+o,0);q.lineTo(x+H_+o,H_);q.moveTo(x+o,H_);q.lineTo(x+H_+o,0)}q.stroke()}});
// a run of the line A→B as one model: its post at A, rails and mesh to B, wire on top. k: {gate: a gate leaf, sign: notice number (inside: on the +t side), end: a post at B too, ln: [x, y] how far its top leans for each px of height (beside the hole)}
function glkPanel(g,A,B,k){const L=Math.hypot(B[0]-A[0],B[1]-A[1]),a=Math.atan2(B[1]-A[1],B[0]-A[0]),K=mnKit({x:(A[0]+B[0])/2,y:(A[1]+B[1])/2,a}),{W3,V3}=K.Fr,F=GLKFN,{H}=F,[c0,c1,c2]=F.CN,h2=L/2,Lm=Math.round(L),ln=k.ln||[0,0],W=(s,t,h)=>{const p=W3(s,t,h);return[p[0]+h*ln[0],p[1]+h*ln[1],h]};
 const post=s=>{if(k.gate){K.box(s-6,s+6,-6,6,0,122,'#d8d4c8','#a8a498',{long:glkTx('gp',12,122,(q,w,h)=>{for(let y=0,i=0;y<h;y+=14,i++)spR(q,i%2?'#c8302a':'#ecebe4',0,y,w,14);spR(q,'rgba(20,16,22,.25)',w-3,0,3,h)}),end:glkTx('gp',12,122,()=>{})}).box(s-7.4,s+7.4,-7.4,7.4,122,126,'#8a8f96','#5a5e66');return}
   K.box(s-3.6,s+3.6,-3.6,3.6,0,H+2,c2,c1,{long:glkTx('po',7,102,(q,w,h)=>{spR(q,c0,0,0,w,h);spR(q,c2,0,0,1.6,h);for(let i=0;i<9;i++)spR(q,'rgba(70,58,46,.22)',(i*3)%6,(i*23)%h,2,5);spR(q,'rgba(60,50,40,.35)',0,h-7,w,7)})});for(const d of[-1,1])K.rod([s,0,H-1],[s,d*13,F.top],2.6,d>0?c0:c1)};
 post(-h2);if(k.end)post(h2);
 if(k.lamp){K.rod([-h2,0,H],[-h2,0,136],3,F.ST).rod([-h2,0,136],[-h2,13,141],2.6,F.ST).box(-h2-5,-h2+5,11,27,137,142,'#6a7276','#434a4e').box(-h2-4,-h2+4,12,26,135.6,137,'#fff2c8','#ffe2a8')}
 if(k.cam){K.rod([-h2,0,H],[-h2,6,109],2.2,F.ST).box(-h2-3.4,-h2+3.4,5,20,106,112.6,'#e4e6e2','#a8aeae').box(-h2-4.2,-h2+4.2,4.4,22,112.6,114.2,'#c9ccc8','#8a9092').box(-h2-2.4,-h2+2.4,20,21.4,107,111.6,'#16181a','#16181a').box(-h2+1.2,-h2+2.6,21.4,22,107.4,108.8,'#ff5a40','#ff5a40')}
 K.layer();
 if(k.gate){// a leaf: a frame of tube with a brace, mesh, chained in the middle
  const R=k.gate>0?[-h2+7,h2-1]:[-h2+1,h2-7];for(const h of[6,54,100])K.rod([R[0],0,h],[R[1],0,h],3.4,F.ST);for(const s of R)K.rod([s,0,6],[s,0,100],3.4,F.ST);K.rod([R[0],0,k.gate>0?100:6],[R[1],0,k.gate>0?6:100],2.2,F.SD)}
 else for(const[h,w]of[[H-2,2.6],[51,1.6],[4,2]])K.rod([-h2+3,0,h],[h2-3,0,h],w,h>60?F.ST:F.SD);
 const mt=glkMesh(Lm,H-6);for(const d of[1,-1])K.F.push({P:[W3(-h2,d*.3,4),W3(h2,d*.3,4),W3(h2,d*.3,H-2),W3(-h2,d*.3,H-2)],n:V3(0,d,0),col:'rgba(0,0,0,0)',bare:1,tex:mt,O:W3(-h2*d,d*.3,H-2),Ua:V3(d*L/mt.width,0,0),Va:[0,0,-(H-6)/mt.height]});
 if(k.sign!=null){K.layer();const d=k.out?-1:1,tx=glkNotice(k.sign);K.box(-17,17,d>0?1:-2.4,d>0?2.4:-1,46,84,'#c8ccd0','#8a8f96');const t=d*2.6;K.F.push({P:[W3(-17,t,46),W3(17,t,46),W3(17,t,84),W3(-17,t,84)],n:V3(0,d,0),col:'#f3f0e6',tex:tx,O:W3(-17*d,t,84),Ua:V3(d*34/tx.width,0,0),Va:[0,0,-38/tx.height]})}
 if(k.gate==1){K.layer();const s=h2;for(let i=0;i<7;i++)K.rod([s-9+i*3,2+(i%2)*1.6,52-(i>3?6-i:i)*3],[s-6+i*3,3.6-(i%2)*1.6,52-(i>2?5-i:i+1)*3],2,'#6a6f78');K.box(s-4,s+4,2.6,6,38,47,'#c8a03a','#8a6a1c')}
 // (all its layers lean together)
 const M=K.done(k.lamp?144:F.top+6);if(k.lamp)M.lamps=[[...W3(-h2,20,136),'#ffe2b0',26]];if(k.ln)glkLeanAll(K,...ln);
 // (the middle of its box is what says whether somebody stands before the fence or behind it, and people stand on its +t side only: the box is as deep on both sides, though a lamp
 // reaches in over one, and on a slanting length it goes on to where all of that side falls on the right half)
 // the wire: strands on both arms and the coil lying between them (drawn with the piece's picture, seen through)
 const d0=M.draw,m=Math.max(3,Math.round(L/9)),st=L/m,N=9,R_=9.6,hc=F.top-4,sd=Math.round(A[0]+A[1]),un=k.ln?.55:1;   // (un: beside the hole the coil has sprung off its last stretch)
 M.draw=(g_,c,Z,pr)=>{d0(g_,c,Z,pr);const line=(p,q,w,cl)=>{const u=pr(...W(...p)),v=pr(...W(...q));g_.strokeStyle=cl;g_.lineWidth=w;g_.beginPath();g_.moveTo(u[0],u[1]);g_.lineTo(v[0],v[1]);g_.stroke()};
  for(const e of[-1,1])for(let i=1;i<=3;i++)line([-h2,e*13*i/3,H-1+(F.top-H+1)*i/3],[h2,e*13*i/3,H-1+(F.top-H+1)*i/3],1,'rgba(58,56,64,.85)');
  const S=[];for(let j=0;j<m*un;j++)for(let q=0;q<N;q++){const t=q/N*6.283,r=R_*(.9+pvHash(sd,j,7)*.2);S.push(pr(...W(-h2+st*(j+q/N),Math.cos(t)*r,hc+Math.sin(t)*r)))}const path=()=>{g_.beginPath();S.forEach((p,i)=>i?g_.lineTo(p[0],p[1]):g_.moveTo(p[0],p[1]))};g_.lineJoin='round';g_.strokeStyle='rgba(24,22,30,.60)';g_.lineWidth=2.4;path();g_.stroke();g_.strokeStyle='#c2c8ce';g_.lineWidth=1.2;path();g_.stroke();g_.fillStyle='#f4f7fa';for(let i=1;i<S.length;i+=4)g_.fillRect(S[i][0]-.9,S[i][1]-.9,1.8,1.8);g_.lineJoin='miter'};
 const ti=k.lamp||k.cam?28:13,C=[[-h2-5,-ti],[h2+5,-ti],[h2+5,ti],[-h2-5,ti]].map(p=>W3(p[0],p[1],0)),X_=C.map(p=>p[0]),Y_=C.map(p=>p[1]);if(k.ln)for(const p of C){X_.push(p[0]+ln[0]*142);Y_.push(p[1]+ln[1]*142)}M.bb=[Math.min(...X_),Math.min(...Y_),Math.max(...X_),Math.max(...Y_)];M.over=1;M.glkF=1;
 {const n=V3(0,1,0)[1],dx=B[0]-A[0];if(Math.abs(n)>.2&&Math.abs(dx)>1){const at=x=>A[1]+(x-A[0])*(B[1]-A[1])/dx,a=at(M.bb[0]-6),b=at(M.bb[2]+6);if(n>0)M.bb[1]=Math.min(M.bb[1],2*Math.min(a,b)-M.bb[3]);else M.bb[3]=Math.max(M.bb[3],2*Math.max(a,b)-M.bb[1])}}
 hwQueue(g,M,[[-h2,-3],[h2,-3],[h2,3],[-h2,3]].map(p=>{const q=W3(p[0],p[1],0);return[q[0],q[1]]}))}
// a finished piece leaning over: every point of all its layers moves by lx, ly map px for each px of height (s2Lean does it for one layer)
function glkLeanAll(K,lx,ly){const V=p=>[p[0]+p[2]*lx,p[1]+p[2]*ly,p[2]],seen=new Set();for(const q of K._all||[])if(Array.isArray(q))for(const f of q){if(seen.has(f))continue;seen.add(f);f.P=f.P.map(V);if(f.O)f.O=V(f.O);if(f.Va)f.Va=[f.Va[0]+f.Va[2]*lx,f.Va[1]+f.Va[2]*ly,f.Va[2]]}return K}
// every panel of both fences, in order: [from, to, what it carries]. On the inner fence every sixth post has a lamp that shines on the track inside, and between those a camera that watches it
function glkFenceRuns(o){const P=glkRing(cmPathSm(o)),w=+o.w||80,gx=+po(o,'gate',0)||0,gy=+po(o,'gy',0)||0,HO=[['tx','ty','tr'],['t2x','t2y','t2r']].map(k=>k.map(q=>+po(o,q,0)||0)).filter(q=>q[2]>0),R=[],put=(A,B,k)=>R.push([A,B,k]);
 for(const[io,Q]of[[1,glkOff(P,w)],[0,P]]){let no=0;for(let i=0;i<Q.length;i++){const A=Q[i],B=Q[(i+1)%Q.length],L=Math.hypot(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/L,(B[1]-A[1])/L],at=d=>[A[0]+u[0]*d,A[1]+u[1]*d],run=(a,b,t0,t1)=>{const n=Math.max(1,Math.round((b-a)/GLKFN.L));if(b-a<6)return;for(let k=0;k<n;k++){no++;const s=(k+2+i)%4==0&&n>3,ln=t0&&k==0?[.34,.20]:t1&&k==n-1?[.20,.36]:null;put(at(a+(b-a)*k/n),at(a+(b-a)*(k+1)/n),{sign:s&&!ln?(k+i*3+io*2)>>2:null,out:io,end:t1&&k==n-1,ln,lamp:!io&&!ln&&no%6==2?1:0,cam:!io&&!ln&&no%6==5?1:0})}};
   // torn open: how far along this side the hole lies
   const h=HO.map(T=>{const d=(T[0]-A[0])*u[0]+(T[1]-A[1])*u[1],e=Math.abs((T[0]-A[0])*u[1]-(T[1]-A[1])*u[0]);if(e<T[2]&&d>-T[2]&&d<L+T[2]){const q=Math.sqrt(T[2]*T[2]-e*e);return[Math.max(0,d-q),Math.min(L,d+q)]}return null}).filter(Boolean).sort((a,b)=>a[0]-b[0]);
   const cut=h.map(q=>({a:q[0],b:q[1],t:1}));
   // the taxiway's gate on the east side (north to south): two wide leaves in two lengths each; the south side runs from east to west: its gate, two chained leaves
   if(gy&&u[1]>.9&&A[1]<gy-190&&B[1]>gy+190){const d=gy-A[1];cut.push({a:d-174,b:d+174,g:[[d-174,d-87,1],[d-87,d,1],[d,d+87,-1],[d+87,d+174,-1,1]]})}
   if(gx&&u[0]<-.9&&A[0]>gx+90&&B[0]<gx-90){const d=A[0]-gx;cut.push({a:d-84,b:d+84,g:[[d-84,d,1],[d,d+84,-1,1]]})}
   cut.sort((p,q)=>p.a-q.a);let a=0,k=0;for(const q of cut){run(a,q.a,k,q.t);for(const e of q.g||[])put(at(e[0]),at(e[1]),{gate:e[2],end:e[3]});a=q.b;k=q.t||0}run(a,L,k,0)}}
 return R}
function glkFenceUp(g,o){const R=glkFenceRuns(o);for(const[A,B,k]of R)glkPanel(g,A,B,k);return R.length}
{const add=twFenceAdd;twFenceAdd=function(g,o){if(o&&o.p=='glkfence'&&PVPQ&&glkCan()){try{glkFenceF(g,cmPathSm(o),o);if(glkFenceUp(g,o))return 1}catch(e){glkErr.push('fence: '+e.message)}}return add(g,o)}}

// ================= 3. the buildings: how high, which roof, what their walls are made of =================
// A roof feature's option gl names its line here. k: the roof's shape (arch: a round vault from the west wall to the east one; gable; none: the engine's flat roof), e: how high the side walls are,
// r: how far the roof rises over them, n: pieces round the vault, door: how high the wide openings are, c, tc: the roof's colour and its trim's, out / inn: what the walls are made of outside and in
const GLKRF={
 h9:{k:'arch',e:98,r:96,n:22,ov:7,oy:12,door:122,c:'#b4bab6',tc:'#6d7a74',rib:12,out:'steel',oc:'#b9beb8',inn:'hall',ic:'#c3c6bd',ib:'#64756a',top:'9'},
 h2:{k:'gable',e:112,r:50,n:2,ov:8,oy:12,door:112,c:'#6f7a7c',tc:'#3d474a',rib:12,out:'steel',oc:'#7f8b8b',inn:'hall',ic:'#a9aea9',ib:'#3f4a4c',top:'2'},
 h0:{k:'arch',e:66,r:62,n:16,ov:6,oy:10,door:100,c:'#59625c',tc:'#2f3733',rib:10,out:'steel',oc:'#656f68',inn:'hall',ic:'#7d857f',ib:'#39423d'},
 hut:{k:'arch',e:40,r:82,n:14,ov:4,oy:9,door:80,c:'#8d9177',tc:'#5c6150',rib:7,out:'hutw',oc:'#a49d84',inn:'hutw',ic:'#b7ab8b'},
 lab:{out:'lab',inn:'clean'},ops:{out:'conc',oc:'#b9ad92',inn:'two',ic:'#cfc8b2',ib:'#6f7a63'},pow:{out:'conc',oc:'#a59d8a',inn:'two',ic:'#bfb8a6',ib:'#6c7470'},arm:{out:'conc',oc:'#a69c86',inn:'conc',ic:'#a39b8a'},
 mes:{out:'board',oc:'#c9bfa3',inn:'two',ic:'#d8cfb4',ib:'#8c9a86'},mot:{out:'steel',oc:'#8f9688',inn:'hall',ic:'#aaaea2',ib:'#5c665c'}};
cmAddWall({id:'glkway',n:'Hangar doorway (wide open)',fl:0,walk:1,f(g,x,y,w,h){const hz=w>=h;g.fillStyle='#55585a';g.fillRect(x,y,w,h);g.fillStyle='#d8b43a';for(let k=0;k<(hz?w:h);k+=12)hz?g.fillRect(x+k,y,6,h):g.fillRect(x,y+k,w,6)}});
cmAddWall({id:'glkshut',n:'Steel roller door (shut)',fl:0,pal:[['#8a8f84','Olive grey'],['#c8ccd0','Grey'],['#6a7478','Dark']],f(g,x,y,w,h,c){kwOut(g,x,y,w,h);g.fillStyle=c||'#8a8f84';g.fillRect(x+1,y+1,Math.max(0,w-2),Math.max(0,h-2))}});
cmAddWall({id:'glkblast',n:'Blast wall (thick concrete, 78 high)',fl:0,pal:[['#b4ad9c','Concrete'],['#8f8f8a','Grey']],f(g,x,y,w,h,c){kwOut(g,x,y,w,h);g.fillStyle=c||'#b4ad9c';g.fillRect(x+1,y+1,Math.max(0,w-2),Math.max(0,h-2))}});
const GLKBH=78;
const glkB=w=>w.gb||(w.rf&&w.rf.gk)||'',glkT=w=>GLKRF[glkB(w)];
// the roof's height over a place x of its plan
function glkProf(r,x,dn){const T=r.gt,F=r.F,cx=(F.x0+F.x1)/2,hw=(F.x1-F.x0)/2+T.ov,u=cl((x-cx)/hw,-1,1);return T.e+T.r*(T.k=='gable'?1-Math.abs(u):Math.sqrt(Math.max(0,1-u*u)))-(dn||0)}
// a picture on a wall's face: along it from a to b (map px), from h0 to h1, in thin bands so that it follows the view
function glkFaceTx(g,tx,s,a,b,h0,h1,pr){const hz=Math.abs(s.bx-s.ax)>=Math.abs(s.by-s.ay),P=(u,h)=>hz?pr(u,s.ay,h):pr(s.ax,u,h),fl=hz?s.ny<0:s.nx>0,p=fl?b:a,q=fl?a:b,tw=tx.width,th=tx.height,N=Math.max(1,Math.ceil(th/6)),sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=true;
 for(let i=0;i<N;i++){const v0=th*i/N,v1=th*(i+1)/N,ha=h1-(h1-h0)*i/N,hb=h1-(h1-h0)*(i+1)/N,A=P(p,ha),B=P(q,ha),C=P(p,hb);g.save();g.transform((B[0]-A[0])/tw,(B[1]-A[1])/tw,(C[0]-A[0])/(v1-v0),(C[1]-A[1])/(v1-v0),A[0],A[1]);g.drawImage(tx,0,v0,tw,v1-v0,0,-.2,tw,v1-v0+.4);g.restore()}g.imageSmoothingEnabled=sm}
// a face's outline up to the roof's line over an end wall (else straight): f(x) → its height there
const glkTop=(w,s,t1)=>w.gp&&s.ny?x=>w.gp(x):()=>t1;
function glkPoly(g,P,X_,lo,hi,c){g.fillStyle=c;g.beginPath();X_.forEach((x,i)=>{const p=P(x,lo(x));i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});for(let i=X_.length-1;i>=0;i--){const p=P(X_[i],hi(X_[i]));g.lineTo(p[0],p[1])}g.closePath();g.fill()}
const glkXs=(lo,hi,st)=>{const X_=[lo];for(let x=Math.ceil((lo+.5)/st)*st;x<hi-.5;x+=st)X_.push(x);X_.push(hi);return X_};
const glkDecks={h9:[['HANGAR 9','#3c4a46',150]],h2:[['HANGAR 2','#d6d9d2',118]],h0:[]};
// ---------- steel sheet: ribs every 8 px, laps, a dirty foot, rust under the laps ----------
function glkSteel(g,s,t0,t1,L,pr,Q,w){const T=glkT(w)||GLKRF.h9,R=wmRule(s,pr),{lo,hi,P}=R;if(hi-lo<.4)return Q(0,1,t0,t1,pvSh(T.oc,L));const top=glkTop(w,s,t1),X_=glkXs(lo,hi,w.gp&&s.ny?14:4e3),f0=()=>t0;
 glkPoly(g,P,X_,f0,top,pvSh(T.oc,L));if(t0<12)glkPoly(g,P,X_,f0,x=>Math.min(12,top(x)),pvSh('#8a8272',L*.86));
 const ln=(x,a,b)=>{const p=P(x,a),q=P(x,b);g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1])};g.lineWidth=1.1;g.strokeStyle='rgba(20,24,24,.26)';g.beginPath();for(let x=Math.ceil(lo/8)*8;x<hi;x+=8)ln(x,Math.max(t0,1),top(x));g.stroke();g.strokeStyle='rgba(255,255,250,.20)';g.beginPath();for(let x=Math.ceil((lo-3)/8)*8+3;x<hi;x+=8)ln(x,Math.max(t0,12),top(x));g.stroke();
 g.strokeStyle='rgba(20,24,24,.30)';g.beginPath();for(const h of[52,104,150])if(h>t0+3){let on=0;for(const x of glkXs(lo,hi,14)){if(top(x)<h+2){on=0;continue}const p=P(x,h);on?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);on=1}}g.stroke();
 for(let j=Math.floor(lo/17);j*17<hi;j++){const x=j*17+pvHash(j,3,41)*13,k=pvHash(j,5,42);if(k>.42||x<lo+1||x>hi-3)continue;const h=k<.16?50:k<.3?102:12,l=8+pvHash(j,7,43)*20;if(h-l<t0||h>top(x)-3)continue;Q(R.U(x),R.U(Math.min(hi,x+1.6+k*3)),Math.max(t0,h-l),h,'rgba(112,64,34,'+(.12+k*.4).toFixed(2)+')')}
 if(w.gp&&s.ny){g.strokeStyle=pvSh(T.tc,L);g.lineWidth=3;g.beginPath();X_.forEach((x,i)=>{const p=P(x,top(x)-1);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.stroke()}
 // over the wide door: its rail, the hangar's name
 if(w.s=='glkway'&&s.out&&s.ny>0){const a=lo-(T.k=='arch'&&T.door>110?150:100),b=hi+(T.k=='arch'&&T.door>110?150:100),q=(x,h)=>pr(x,s.ay+3,h);g.fillStyle='#3f4646';g.beginPath();for(const[x,h]of[[a,t0-1],[b,t0-1],[b,t0+6],[a,t0+6]]){const p=q(x,h);g.lineTo(p[0],p[1])}g.closePath();g.fill();g.fillStyle='rgba(255,255,250,.35)';g.beginPath();for(const[x,h]of[[a,t0+5],[b,t0+5],[b,t0+6.4],[a,t0+6.4]]){const p=q(x,h);g.lineTo(p[0],p[1])}g.closePath();g.fill();
  const D=glkDecks[glkB(w)];if(D&&D[0]){const[t,c,W_]=D[0],m=(lo+hi)/2,tx=glkTx('nm|'+t,W_*3,150,(z,W2,H2)=>{z.clearRect(0,0,W2,H2);kpText(z,t,W2/2,H2/2,W2-8,132,c,GLKF);z.globalCompositeOperation='destination-out';for(let i=0;i<90;i++){z.fillStyle='rgba(0,0,0,'+(.2+pvHash(i,1,9)*.6).toFixed(2)+')';z.fillRect(pvHash(i,2,9)*W2,pvHash(i,3,9)*H2,4+pvHash(i,4,9)*16,2+pvHash(i,5,9)*3)}z.globalCompositeOperation='source-over'}),h=Math.min(top(m)-t0-22,T.k=='arch'?44:30);glkFaceTx(g,tx,s,m-W_/2-20,m+W_/2+20,t0+12,t0+12+h,pr)}}}
// ---------- a hall's inside: insulation panels between steel columns, a painted band along the foot ----------
function glkHall(g,s,t0,t1,L,pr,Q,w){const T=glkT(w)||GLKRF.h9,R=wmRule(s,pr),{lo,hi,U,P}=R;if(hi-lo<.4)return Q(0,1,t0,t1,pvSh(T.ic,L));const top=glkTop(w,s,t1),X_=glkXs(lo,hi,w.gp&&s.ny?14:4e3),f0=()=>t0,q=(a,b,h0,h1,c)=>{a=Math.max(lo,a);b=Math.min(hi,b);if(b>a&&h1>h0)Q(U(a),U(b),h0,h1,c)};
 glkPoly(g,P,X_,f0,top,pvSh(T.ic,L));if(t0<40){Q(0,1,t0,40,pvSh(T.ib,L));Q(0,1,40,42.4,pvSh('#d8b43a',L));Q(0,1,t0,5,pvSh('#3a3d3c',L))}
 const ln=(x,a,b)=>{const p=P(x,a),z=P(x,b);g.moveTo(p[0],p[1]);g.lineTo(z[0],z[1])};g.lineWidth=1;g.strokeStyle='rgba(30,34,30,.16)';g.beginPath();for(let x=Math.ceil(lo/24)*24;x<hi;x+=24)if(x%96)ln(x,Math.max(42,t0),top(x));g.stroke();
 for(const h of[70,118,160])for(const x of glkXs(lo,hi,56).slice(0,-1)){const b=Math.min(hi,x+56);if(h>t0&&Math.min(top(x),top(b))>h+5){q(x,b,h,h+4,pvSh('#8a9490',L));q(x,b,h-1.4,h,'rgba(16,18,20,.25)')}}
 for(let x=Math.ceil((lo-4)/96)*96;x<hi+4;x+=96){const h=Math.min(top(Math.max(lo,x-4)),top(Math.min(hi,x+4)));q(x-4,x+4,t0,h,pvSh('#7c8783',L));q(x-4,x-2.4,t0,h,pvSh('#a4aeaa',L));q(x+2.6,x+4,t0,h,pvSh('#5a6461',L));if(t0<8)q(x-6,x+6,0,7,pvSh('#5a6461',L))}
 if(w.s=='glkway'){for(let x=Math.floor(lo/14)*14,i=0;x<hi;x+=14,i++)q(x,x+7,t0,t0+5,'#e0b830');for(let x=Math.floor(lo/14)*14;x<hi;x+=14)q(x+7,x+14,t0,t0+5,'#1c1b20')}
 if(w.gp&&s.ny){g.strokeStyle=pvSh('#6a746f',L);g.lineWidth=4;g.beginPath();X_.forEach((x,i)=>{const p=P(x,top(x)-2);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.stroke()}}
// ---------- a round hut's ends: plywood painted sand, battens; its sides inside the curved sheet ----------
function glkHutW(g,s,t0,t1,L,pr,Q,w){const T=GLKRF.hut,R=wmRule(s,pr),{lo,hi,U,P}=R,c=s.out?T.oc:T.ic;if(hi-lo<.4)return Q(0,1,t0,t1,pvSh(c,L));const top=glkTop(w,s,t1),X_=glkXs(lo,hi,w.gp&&s.ny?7:4e3),f0=()=>t0;
 if(!s.ny){// a long side: sheet steel, its ribs
  Q(0,1,t0,t1,pvSh(s.out?T.c:'#a7a78e',L));g.lineWidth=1;g.strokeStyle='rgba(24,26,20,.30)';g.beginPath();for(let x=Math.ceil(lo/7)*7;x<hi;x+=7){const p=P(x,Math.max(6,t0)),z=P(x,t1);g.moveTo(p[0],p[1]);g.lineTo(z[0],z[1])}g.stroke();if(t0<6)Q(0,1,t0,6,pvSh('#8a857a',L));return}
 glkPoly(g,P,X_,f0,top,pvSh(c,L));if(t0<8)Q(0,1,t0,8,pvSh('#7d7768',L));g.lineWidth=1.2;g.strokeStyle='rgba(40,32,24,.28)';g.beginPath();for(let x=Math.ceil(lo/22)*22;x<hi;x+=22){const p=P(x,Math.max(8,t0)),z=P(x,top(x));g.moveTo(p[0],p[1]);g.lineTo(z[0],z[1])}g.stroke();
 for(const h of[42,82])if(h>t0&&Math.min(top(lo),top(hi))>h+3)Q(0,1,h,h+2.6,pvSh(pcSh(c,.86),L));
 g.strokeStyle=pvSh(T.tc,L);g.lineWidth=3.4;g.beginPath();X_.forEach((x,i)=>{const p=P(x,top(x)-1.4);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.stroke()}
// ---------- the laboratory: white panels with their joints, a blue line, a grey foot; inside the same, brighter, a rounded skirting ----------
function glkLabW(g,s,t0,t1,L,pr,Q,w){const R=wmRule(s,pr),{lo,hi,U,P}=R,out=s.out,c=out?'#d9dedd':'#e3e8e7',q=(a,b,h0,h1,k)=>{a=Math.max(lo,a);b=Math.min(hi,b);if(b>a&&h1>h0&&h1>t0)Q(U(a),U(b),Math.max(h0,t0),h1,k)};if(hi-lo<.4)return Q(0,1,t0,t1,pvSh(c,L));
 Q(0,1,t0,t1,pvSh(c,L));if(out){q(lo,hi,0,16,pvSh('#8d9496',L));q(lo,hi,58,64,pvSh('#4f86a8',L));q(lo,hi,66,67.6,pvSh('#4f86a8',L))}else{q(lo,hi,0,6,pvSh('#6f7c82',L));q(lo,hi,34,41,pvSh('#7fb0b8',L));q(lo,hi,41,42.2,pvSh('#c8dcdc',L))}
 g.lineWidth=1;g.strokeStyle=out?'rgba(60,70,76,.42)':'rgba(70,88,96,.26)';g.beginPath();const st=out?54:46;for(let x=Math.ceil(lo/st)*st;x<hi;x+=st){const p=P(x,Math.max(t0,out?16:6)),z=P(x,t1);g.moveTo(p[0],p[1]);g.lineTo(z[0],z[1])}for(const h of out?[52,88]:[70])if(h>t0){const p=P(lo,h),z=P(hi,h);g.moveTo(p[0],p[1]);g.lineTo(z[0],z[1])}g.stroke();
 if(out)for(let j=Math.floor(lo/23);j*23<hi;j++){const k=pvHash(j,11,44),x=j*23+k*19;if(k>.5||x<lo||x>hi-2)continue;q(x,x+1.4+k*2,Math.max(16,88-20-k*60),88,'rgba(96,82,62,.16)')}
 q(lo,hi,t1-6,t1,pvSh(out?'#aeb6b6':'#c4cccb',L))}
// ---------- concrete: cast in boards, tie holes, streaks; inside painted in two tones ----------
function glkConc(g,s,t0,t1,L,pr,Q,w){const T=glkT(w)||GLKRF.pow,R=wmRule(s,pr),{lo,hi,U,P}=R,c=s.out?T.oc:T.ic||T.oc,q=(a,b,h0,h1,k)=>{a=Math.max(lo,a);b=Math.min(hi,b);if(b>a&&h1>t0)Q(U(a),U(b),Math.max(h0,t0),h1,k)};if(hi-lo<.4)return Q(0,1,t0,t1,pvSh(c,L));Q(0,1,t0,t1,pvSh(c,L));
 for(let j=Math.floor(lo/64);j*64<hi;j++)for(let i=0;i<4;i++){const k=pvHash(j,i,45);if(k<.35)q(j*64,j*64+64,i*27,i*27+27,'rgba(40,34,28,'+(.03+k*.12).toFixed(3)+')');else if(k>.75)q(j*64,j*64+64,i*27,i*27+27,'rgba(255,250,236,'+((k-.7)*.24).toFixed(3)+')')}
 g.lineWidth=1;g.strokeStyle='rgba(44,38,32,.34)';g.beginPath();for(let x=Math.ceil(lo/64)*64;x<hi;x+=64){const p=P(x,t0),z=P(x,t1);g.moveTo(p[0],p[1]);g.lineTo(z[0],z[1])}for(let h=27;h<t1;h+=27)if(h>t0){const p=P(lo,h),z=P(hi,h);g.moveTo(p[0],p[1]);g.lineTo(z[0],z[1])}g.stroke();
 for(let x=Math.floor(lo/32)*32+16;x<hi;x+=32)for(const h of[13,67])if(h>t0)q(x-1.2,x+1.2,h-1.2,h+1.2,'rgba(30,26,24,.45)');
 if(s.out){q(lo,hi,0,9,'rgba(96,74,48,.28)');for(let j=Math.floor(lo/19);j*19<hi;j++){const k=pvHash(j,13,46),x=j*19+k*15;if(k<.4)q(x,x+1.6+k*4,t1-14-k*90,t1-4,'rgba(52,44,38,.14)')}}q(lo,hi,t1-5,t1,pvSh(pcSh(c,1.12),L))}
function glkTwo(g,s,t0,t1,L,pr,Q,w){const T=glkT(w)||GLKRF.ops,R=wmRule(s,pr),{lo,hi,U,P}=R,q=(a,b,h0,h1,k)=>{if(h1>t0)Q(U(a),U(b),Math.max(h0,t0),h1,k)};Q(0,1,t0,t1,pvSh(T.ic,L));if(hi-lo<.4)return;q(lo,hi,0,38,pvSh(T.ib,L));q(lo,hi,38,40,pvSh(pcSh(T.ib,.7),L));q(lo,hi,0,5,pvSh('#3f3d38',L));g.lineWidth=1;g.strokeStyle='rgba(60,54,44,.14)';g.beginPath();for(let x=Math.ceil(lo/40)*40;x<hi;x+=40){const p=P(x,Math.max(40,t0)),z=P(x,t1);g.moveTo(p[0],p[1]);g.lineTo(z[0],z[1])}g.stroke()}
// ---------- weatherboard ----------
function glkBoard(g,s,t0,t1,L,pr,Q,w){const T=glkT(w)||GLKRF.mes,R=wmRule(s,pr),{lo,hi,U,P}=R;Q(0,1,t0,t1,pvSh(T.oc,L));if(hi-lo<.4)return;if(t0<10)Q(0,1,t0,10,pvSh('#8d8674',L));g.lineWidth=1;g.strokeStyle='rgba(70,58,40,.34)';g.beginPath();for(let h=10;h<t1;h+=8)if(h>t0){const p=P(lo,h),z=P(hi,h);g.moveTo(p[0],p[1]);g.lineTo(z[0],z[1])}g.stroke();for(let j=Math.floor(lo/31);j*31<hi;j++){const k=pvHash(j,17,47),x=j*31+k*27;if(k>.55||x<lo||x>hi-6)continue;Q(U(x),U(Math.min(hi,x+5+k*8)),Math.max(t0,18+Math.floor(k*9)*8),Math.max(t0,18+Math.floor(k*9)*8)+7,'rgba(255,250,232,.16)')}Q(0,1,t1-5,t1,pvSh('#e4dcc4',L))}
const GLKWM={steel:glkSteel,hall:glkHall,hutw:glkHutW,lab:glkLabW,clean:glkLabW,conc:glkConc,two:glkTwo,board:glkBoard};
// windows: steel frames, wired glass, a light behind some of them; in the laboratory a wide dark pane
const GLKWN=wmWindow({trim:'#5c6664',w:40,h0:44,h1:84,glass:'#24343c',lit:(w,s)=>pvHash(Math.round(w.x0),Math.round(w.y0),48)<.62?(s.out?'#ffd58a':null):null});
for(const k of['steel','hall','hutw','lab','clean','conc','two','board'])GLKWM[k].over=GLKWN;
// the paint of a wall: by the building it belongs to, outside or in
function glkMat(w,s){if(PVLOW[w.s])return null;const T=glkT(w);return T?GLKWM[s.out?T.out:T.inn]:GLKWM.conc}
PVWMAT[GLKID]=glkMat;
PVWPM[GLKID]={cap:{glkend:0,glkblast:'#cfc8b6',metal:'#8f9995',siding:'#c9cfce',concrete:'#c2b9a4',wall:'#c2c8c6',window:'#a9aea6',glass:'#9fb0b6',door:'#b3b8b2',sdoor:'#a7aca4',sdoor2:'#a7aca4',rollup:'#8d948c',glkshut:'#8d948c',glkway:0,garage:0,bars:'#6a7074'},
 glkend:(g,s,H_,L,pr,Q,ln,w)=>glkMat(w,s)(g,s,0,H_,L,pr,Q,w),
 // a blast wall: cast lengths 64 wide with a keyed joint and two lifting eyes each, a caution edge at its ends, scorched where the engines ran up against it
 glkblast(g,s,H_,L,pr,Q,ln,w){const R=wmRule(s,pr),{lo,hi,U}=R,c=cmCol(w.c,'#b4ad9c'),q=(a,b,h0,h1,k)=>{a=Math.max(lo,a);b=Math.min(hi,b);if(b>a)Q(U(a),U(b),h0,h1,k)};Q(0,1,0,H_,pvSh(c,L));if(hi-lo<.5)return;for(let i=Math.floor(lo/64);i*64<hi;i++){const z=pvHash(i,Math.round(s.ay+s.ax*.01),93),x=i*64;q(x,x+64,0,H_,z<.4?'rgba(40,34,28,'+(z*.2).toFixed(3)+')':'rgba(255,250,236,'+((z-.4)*.14).toFixed(3)+')');q(x+18,x+22,H_-12,H_-8,'rgba(30,26,24,.6)');q(x+42,x+46,H_-12,H_-8,'rgba(30,26,24,.6)');if(z>.55)q(x+8,x+50,14,58,'rgba(26,22,22,.16)');if(z>.55)q(x+16,x+42,20,50,'rgba(26,22,22,.18)')}for(let x=Math.ceil(lo/64)*64;x<hi;x+=64){q(x-1.6,x,0,H_,'rgba(40,34,30,.5)');q(x,x+1.4,0,H_,'rgba(255,250,236,.25)')}Q(0,1,0,7,'rgba(110,84,54,.35)');Q(0,1,H_-3,H_,pvSh(pcSh(c,1.12),L));if(s.ny)for(const[a,b]of[[lo,lo+14],[hi-14,hi]])for(let i=0;i<7;i++)q(a,b,i*11,i*11+11,i%2?'#1c1b20':'#d8ae2e')},
 // a roller door, shut: slats in its rails, a caution bar along its foot
 glkshut(g,s,H_,L,pr,Q,ln,w){const c=cmCol(w.c,'#8a8f84');glkMat(w,s)(g,s,92,H_,L,pr,Q,w);Q(0,1,0,92,pvSh(c,L*.94));g.strokeStyle='rgba(18,18,20,.34)';g.lineWidth=1;g.beginPath();for(let t=8;t<90;t+=6)ln(t);g.stroke();g.strokeStyle='rgba(255,255,248,.16)';g.beginPath();for(let t=10;t<90;t+=6)ln(t);g.stroke();for(const[a,b]of[[0,.045],[.955,1]])Q(a,b,0,94,pvSh('#5a615c',L));Q(.045,.955,86,92,pvSh('#6d746c',L));{const n=Math.max(4,Math.round((w.x1-w.x0+w.y1-w.y0)/16));for(let i=0;i<n;i++)Q(.045+.91*i/n,.045+.91*(i+.5)/n,0,6,i%1?'#1c1b20':'#dcb42e');for(let i=0;i<n;i++)Q(.045+.91*(i+.5)/n,.045+.91*(i+1)/n,0,6,'#1c1b20')}Q(.46,.54,14,18,pvSh('#c8ccd0',L))},
 // the doors that stay shut (the hideout's, a garage wall): two heavy leaves with a caution border, words that mean it; they roll up into the wall when it opens
 garage(g,s,H_,L,pr,Q,ln,w){const up=Math.max(typeof hdUp=='function'?hdUp(w.w):0,typeof gbUp=='function'?gbUp(w.w):0),D=Math.min(H_-8,96),b=D*up,T=glkT(w);if(b>0)Q(0,1,0,b,'rgba(10,14,12,.55)');
  const c=cmCol(w.c,'#5c6468');if(b<D-1){Q(0,1,b,D,pvSh(c,L));g.strokeStyle='rgba(12,14,16,.36)';g.lineWidth=1.2;g.beginPath();for(let t=D;t>b;t-=11)ln(t);g.stroke();g.strokeStyle='rgba(255,255,250,.12)';g.beginPath();for(let t=D-2;t>b;t-=11)ln(t);g.stroke();
   for(const u of[.02,.488,.965])Q(u,u+.016,b,D,pvSh('#2c3234',L));const n=Math.max(6,Math.round((w.x1-w.x0)/15));for(let i=0;i<n;i++){Q(i/n,(i+.5)/n,b,Math.min(D,b+8),'#dcb42e');Q((i+.5)/n,(i+1)/n,b,Math.min(D,b+8),'#1c1b20')}
   if(s.ny>0&&s.out&&up<.05){const m=(w.x0+w.x1)/2;glkFaceTx(g,glkTx('noent',480,150,(q,W_,h)=>{q.clearRect(0,0,W_,h);kpText(q,'NO ENTRY',W_/2,h*.36,W_-10,92,'#e8d9a0',GLKF);kpText(q,'NOT EVEN YOU',W_/2,h*.82,W_-120,40,'#e8d9a0',GLKF);q.globalCompositeOperation='destination-out';for(let i=0;i<70;i++){q.fillStyle='rgba(0,0,0,.45)';q.fillRect(pvHash(i,2,8)*W_,pvHash(i,3,8)*h,5+pvHash(i,4,8)*18,2)}}),s,m-78,m+78,34,82,pr)}}
  glkMat(w,s)(g,s,D,H_,L,pr,Q,w);Q(0,1,D-2,D+3,pvSh('#343b3a',L))}};

// ---------- the vaults and gables ----------
function glkVault(r){if(r.gv)return r.gv;const T=r.gt,F=r.F,cx=(F.x0+F.x1)/2,hw=(F.x1-F.x0)/2+T.ov,n=T.n,P=[];for(let i=0;i<=n;i++){if(T.k=='gable'){const u=i/n*2-1;P.push([cx+u*hw,T.e+T.r*(1-Math.abs(u))])}else{const t=Math.PI*(1-i/n);P.push([cx+Math.cos(t)*hw,T.e+Math.sin(t)*T.r])}}return r.gv={P,y0:F.y0-7,y1:F.y1+T.oy}}
function glkArchMk(g,r,c,Z,pr){const T=r.gt,{P,y0,y1}=glkVault(r),n=P.length-1,vh=typeof pvViewH=='function'?pvViewH():H,vis=[],st=T.rib;
 const poly=(L,col)=>{g.fillStyle=col;g.beginPath();L.forEach((p,i)=>{const q=pr(p[0],p[1],p[2]);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();g.fill()};
 // the front's edge under the sheets, first: it hangs out over the wall
 if(c.y>y1){const L=P.map(p=>[p[0],y1,p[1]]).concat(P.slice().reverse().map(p=>[p[0]+(p[0]<(P[0][0]+P[n][0])/2?3:-3),y1,p[1]-9]));poly(L,pvSh(T.tc,.96))}
 for(let i=0;i<n;i++){const A=P[i],B=P[i+1],dx=B[0]-A[0],dh=B[1]-A[1],l=Math.hypot(dx,dh)||1,nx=-dh/l,nz=dx/l;vis[i]=(c.x-A[0])*nx+(Z-A[1])*nz>0;if(!vis[i])continue;const k=.66+.36*nz+(nx<0?-nx*.30:-nx*.10);poly([[A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]]],pvSh(T.c,k));}
 // the sheets' ribs run over the vault: only the rows in view
 const row=(y,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();for(const yy of y){let on=0;for(let i=0;i<=n;i++){const ok=vis[i]||vis[i-1];if(!ok){on=0;continue}const q=pr(P[i][0],yy,P[i][1]);on&&vis[i-1]?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);on=1}}g.stroke()},Y=[],Y2=[],Y3=[];
 for(let y=y0+st;y<y1-2;y+=st){const a=pr(0,y,T.e)[1],b=pr(0,y,T.e+T.r)[1];if(a<cam.y-20||b>cam.y+vh+20)continue;Y.push(y);Y2.push(y+1.7);if(Math.round((y-y0)/st)%7==0)Y3.push(y)}row(Y,1.1,'rgba(18,22,22,.24)');row(Y2,1,'rgba(255,255,248,.20)');row(Y3,2,'rgba(18,22,22,.28)');
 g.strokeStyle='rgba(18,22,22,.16)';g.lineWidth=1;g.beginPath();for(let i=2;i<n-1;i+=3)if(vis[i]&&vis[i-1]){const a=pr(P[i][0],y0,P[i][1]),b=pr(P[i][0],y1,P[i][1]);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}g.stroke();
 // rust and dust down the sheets, sheets of roof light, some of them lit from below; the hangar's number for whoever flies over
 for(const e of r.gd||(r.gd=glkRoofBits(r)))if(vis[e.i])poly(e.P,e.c);
 if(T.top&&T.k)glkRoofNo(g,r,T.top,vis,pr);
 for(const M of r.gm||(r.gm=glkRoofTop(r)))M.draw(g,c,Z,pr);
 // the edge over the front, once more on top
 g.strokeStyle=pvSh(T.tc,1.1);g.lineWidth=2.4;g.beginPath();let on=0;for(let i=0;i<=n;i++){if(!(vis[i]||vis[i-1])){on=0;continue}const q=pr(P[i][0],y1,P[i][1]);on?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);on=1}g.stroke()}
function glkRoofBits(r){const T=r.gt,{P,y0,y1}=glkVault(r),n=P.length-1,L=[],Hs=(a,b)=>pvHash(Math.round(r.F.x0)+a,Math.round(r.F.y0)+b,52),len=y1-y0,at=(i,u)=>[P[i][0]+(P[i+1][0]-P[i][0])*u,P[i][1]+(P[i+1][1]-P[i][1])*u],q=(i,u0,u1,a,b,c)=>{const A=at(i,u0),B=at(i,u1);L.push({i,c,P:[[A[0],a,A[1]],[B[0],a,B[1]],[B[0],b,B[1]],[A[0],b,A[1]]]})};
 for(let k=0;k<len*n/420;k++){const i=Math.floor(Hs(k,1)*n),y=y0+Hs(k,2)*len,l=6+Hs(k,3)*26,z=Hs(k,4);q(i,0,1,y,Math.min(y1,y+l),z<.5?'rgba(120,70,38,'+(.10+z*.24).toFixed(2)+')':z<.8?'rgba(200,184,150,.22)':'rgba(30,32,32,.12)')}
 if(T.k&&T.e>60){const i0=T.k=='gable'?[0,1]:[Math.floor(n*.27),Math.ceil(n*.73)-1];for(const i of i0)for(let y=y0+44,j=0;y<y1-60;y+=88,j++){const lit=Hs(j+i*9,7)<.7;if(T.k=='gable'){q(i,.34,.60,y,y+44,'#3d4648');q(i,.36,.58,y+2,y+42,lit?'#ffe7ae':'#9fb2b4')}else{q(i,0,1,y,y+44,'#4c5654');q(i,.08,.92,y+2,y+42,lit?'#ffe7ae':'#9fb2b4')}}}
 return L}
// a big figure painted over the crown, sheet by sheet
function glkRoofNo(g,r,t,vis,pr){const{P,y0,y1}=glkVault(r),n=P.length-1,T=r.gt,gb=T.k=='gable',m=(y0+y1)/2+30,Hh=130,tx=glkTx('rn|'+t+T.c,200,200,(q,w,h)=>{q.clearRect(0,0,w,h);kpText(q,t,w/2,h/2+4,w,216,pcSh(T.c,.5),GLKF)}),sm=g.imageSmoothingEnabled,cx=(P[0][0]+P[n][0])/2,W_=130;g.imageSmoothingEnabled=true;const ga=g.globalAlpha;g.globalAlpha=ga*.8;
 for(let i=0;i<n;i++){if(!vis[i])continue;const xa=Math.max(P[i][0],gb?cx+24:cx-W_/2),xb=Math.min(P[i+1][0],gb?cx+24+W_:cx+W_/2);if(xb-xa<1)continue;const f=x=>P[i][1]+(P[i+1][1]-P[i][1])*(x-P[i][0])/(P[i+1][0]-P[i][0]),X0=gb?cx+24:cx-W_/2,ua=(xa-X0)/W_*200,ub=(xb-X0)/W_*200;for(let j=0;j<8;j++){const ya=m-Hh/2+Hh*j/8,yb=ya+Hh/8,A=pr(xa,ya,f(xa)),B=pr(xb,ya,f(xb)),C_=pr(xa,yb,f(xa)),du=ub-ua,dv=25;g.save();g.transform((B[0]-A[0])/du,(B[1]-A[1])/du,(C_[0]-A[0])/dv,(C_[1]-A[1])/dv,A[0],A[1]);g.drawImage(tx,ua,j*25,du,dv,0,0,du+.6,dv+.4);g.restore()}}
 g.globalAlpha=ga;g.imageSmoothingEnabled=sm}
// what stands along the ridge: round ventilators, a red lamp at the front
function glkRoofTop(r){const T=r.gt,{y0,y1}=glkVault(r),cx=(r.F.x0+r.F.x1)/2,h=T.e+T.r,L=[];if(T.e<60){const K=pvpKit({x:cx+34,y:y0+70,a:0},0),z=glkProf(r,cx+34);K.cyl(4,z-6,z+26,'#4a4e4a','#6d736c',8).layer();twCone(K,0,0,8,z+26,1,z+33,8,['#8a9088','#6d736c']);L.push(K.done(z+34));return L}
 const n=Math.max(2,Math.round((y1-y0)/150));for(let i=0;i<n;i++){const K=pvpKit({x:cx,y:y0+(y1-y0)*(i+.5)/n,a:0},0);K.box(-10,10,-10,10,h-5,h+4,pcSh(T.c,.8),pcSh(T.c,.62)).layer();mnLoft(K,[[h+4,6,6],[h+8,9.5,9.5],[h+14,10.5,10.5],[h+19,8,8],[h+22,3,3]],12,'#c4cac8',{c:m=>Math.cos(m*12)>0?1.1:.82});L.push(K.done(h+22))}return L}

// ================= 4. the view's walls, doors and roofs put right =================
function glkView(V,d){for(const w of V.W)if(w.s=='glkblast')w.H=GLKBH;const R=V.R.filter(r=>{const T=GLKRF[r.f.o&&r.f.o.gl];if(!T)return false;r.gk=r.f.o.gl;r.gt=T;if(T.k){r.dr=mnRoofDraw;r.mk=glkArchMk}return true});if(!R.length)return V;const O=[],cut=new Map();
 for(const w of V.W){const r=w.rf,T=r&&r.gt;if(!T||PVLOW[w.s]){O.push(w);continue}const hz=w.x1-w.x0>=w.y1-w.y0,F=r.F,edge=hz?Math.abs(w.y0-F.y0)<7||Math.abs(w.y1-F.y1)<7:Math.abs(w.x0-F.x0)<7||Math.abs(w.x1-F.x1)<7;
  if(!T.k){if(+r.he>100)w.H=r.he;if(w.walk&&w.s!='rollup')w.dh=80;O.push(w);continue}
  if(!edge){O.push(w);continue}if(!hz){w.H=T.e;if(w.walk)w.dh=Math.min(80,T.e-6);O.push(w);continue}
  // an end wall: up to the roof's line, in short pieces, so that each hides what is behind it as high as it is there
  const gp=x=>glkProf(r,x,3),max=(a,b)=>{let m=0;for(let k=0;k<=4;k++)m=Math.max(m,gp(a+(b-a)*k/4));return m};
  if(w.walk||w.x1-w.x0<70||w.s=='garage'||/^window/.test(w.s)){w.gp=gp;w.H=max(w.x0,w.x1);if(w.walk)w.dh=w.s=='glkway'?T.door:80;O.push(w);if(!w.walk&&w.s!='garage'&&!/^window/.test(w.s))w.s='glkend';continue}
  const n=Math.ceil((w.x1-w.x0)/54),L=[];for(let i=0;i<n;i++){const a=w.x0+(w.x1-w.x0)*i/n,b=w.x0+(w.x1-w.x0)*(i+1)/n,q=Object.assign({},w,{x0:a,x1:b,gp,H:max(a,b),s:'glkend'});q.S=w.S.filter(s=>s.ny||s.nx<0&&i==0||s.nx>0&&i==n-1).map(s=>s.ny?Object.assign({},s,{ax:a,bx:b}):s);L.push(q);O.push(q)}cut.set(w,L)}
 V.W=O;
 // the open doors: steel, by the building; what they lie against may be in pieces now
 for(const f of V.FD||[]){if(f.dr!==sdDoorDraw)continue;const a=f.w.x0,b=f.w.x1;if(cut.has(f.lo))f.lo=cut.get(f.lo).slice(-1)[0];if(cut.has(f.hi))f.hi=cut.get(f.hi)[0];void a;void b;f.gb=glkB(f.w);f.dr=glkDoorDraw}
 // big pieces: which walls can stand before them is asked round a point nearer their front (perspective-models.js looks 160 px south of a piece's middle)
 for(const m of V.PP||[])if(m.v3&&m.v3.glkMy)m.my+=m.v3.glkMy;
 return V}
// an end wall under a vault has no flat top of its own
{const f0=pvFace_;pvFace_=function(g,f,pr,poly){if(f.cap&&f.w.gp)return;return f0(g,f,pr,poly)}}
{const m0=pvMake;pvMake=function(d){const V=m0(d);if(V)try{glkView(V,d)}catch(e){glkErr.push('view: '+e.message)}return V}}
// a steel door's picture (30 × 80), its hinge on the left (hl) or the right
const GLKDR={lab:['#dfe5e4','#b8c2c3','#4f86a8'],h9:['#7f8d86','#66736d','#d8b43a'],h2:['#59666a','#475357','#d8b43a'],h0:['#4f5a54','#3f4843','#d8b43a'],hut:['#8d8a6c','#757257','#5c5a46'],ops:['#5f6f5a','#4c5a48','#c8ccc4'],pow:['#6f7a78','#5a6462','#d8b43a'],arm:['#5f6650','#4b5140','#c8302a'],mes:['#8aa0a4','#70868a','#e4dcc4'],mot:['#6d776a','#586155','#d8b43a']};
function glkDoorTx(k,hl){const C=GLKDR[k]||GLKDR.pow;return glkTx('dr|'+k+(hl?1:0),60,160,(q,w,h)=>{q.scale(2,2);const R=(c,x,y,a,b)=>spR(q,c,hl?x:30-x-a,y,a,b);R(GLKO,0,0,30,80);R('#8f989a',.8,.8,28.4,78.4);R(C[0],2.4,2.4,25.2,76);R(C[1],2.4,40,25.2,38.4);R('rgba(255,255,255,.18)',2.4,2.4,1.2,76);
  if(k=='lab'){q.fillStyle=GLKO;q.beginPath();q.arc(15,22,8.4,0,7);q.fill();q.fillStyle='#8fc3cc';q.beginPath();q.arc(15,22,6.8,0,7);q.fill();R('rgba(255,255,255,.5)',11,18,2,6);R(C[2],2.4,50,25.2,4);R('#c8302a',2.4,56,25.2,2)}
  else if(k=='hut'){R(GLKO,6,8,18,26);R('#c9c08c',7,9,16,24);for(let i=0;i<5;i++)R('rgba(60,56,40,.35)',7+i*3.4,9,.7,24)}
  else{R(GLKO,16,9,8,24);R('#a8b8a8',17,10,6,22);for(let i=0;i<4;i++)R('rgba(30,34,30,.4)',17,13+i*5,6,.7);R(C[2],2.4,66,25.2,1.4)}
  R('#b8bcbe',3,69,24,9);R('rgba(20,20,24,.4)',3,69,24,.8);for(const y of[8,38,70])R('#33363a',1,y,2,5);R('#26282c',22.6,42,3.4,8);R('#d0d4d6',19,44.4,7,2.2)})}
function glkDoorDraw(f,g,c,pr){const W_=(u,off)=>f.hz?[u,f.pl+off*f.sd]:[f.pl+off*f.sd,u],lf=f.hz?-f.sd:f.sd,ga=g.globalAlpha,bk=f.hz&&f.sd<0&&c.y>f.pl,C=GLKDR[f.gb]||GLKDR.pow,D=80;
 for(const[hx,ex]of f.lv){const side=ex<hx?f.lo:f.hi;g.globalAlpha=ga*(bk?1:(side&&side.al)||1);const d=Math.sign(ex-hx),H0=W_(hx,.8),F0=W_(ex,.8),hl=(d<0)==(lf>0),L=hl?H0:F0,Rr=hl?F0:H0;pvFaceH(g,glkDoorTx(f.gb,hl),[0,0,60,160],L,Rr,0,D,pr);
  const e0=W_(ex-d*.4,3.2);pvPoly(g,[pr(F0[0],F0[1],0),pr(e0[0],e0[1],0),pr(e0[0],e0[1],D),pr(F0[0],F0[1],D)],C[1]);const h0=W_(hx,3.2);pvPoly(g,[pr(H0[0],H0[1],D),pr(F0[0],F0[1],D),pr(e0[0],e0[1],D),pr(h0[0],h0[1],D)],'#a4acac')}
 g.globalAlpha=ga}

// ================= 5. the searchlights on the guard towers =================
// where a tower's lamp looks (radians, 0 east, turning toward the south): slowly from side to side over the base, each in its own time
function glkSweepA(x,y,t){const W_=(typeof WW=='number'&&WW||3776)/2,H_=(typeof WH=='number'&&WH||3136)/2,a0=Math.atan2(H_-y,W_-x),k=pvHash(Math.round(x),Math.round(y),91);return a0+Math.sin(t*(.20+k*.10)+k*6.28)*.85}
// how far off its pool of light lies, how wide it is (map px)
const GLKSW={d0:300,d1:470,r:150,h:197};
function glkSweepAt(s,t){const[x,y]=s.tw,a=glkSweepA(x,y,t),k=pvHash(Math.round(x),Math.round(y),92),d=GLKSW.d0+(GLKSW.d1-GLKSW.d0)*(.5+.5*Math.sin(t*(.13+k*.07)+k*9));s.x=x+Math.cos(a)*d;s.y=y+Math.sin(a)*d;s.an=a}
// the pool on the ground: longer away from the tower than across
function glkPool(q,s,k,n){const C=cmLtRGB(s.c),al=Math.min(1,k*s.i*1.25),r=s.r;q.save();q.translate(s.x,s.y);q.rotate(s.an||0);q.scale(1.22,.86);const g=q.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'rgba('+C[0]+','+C[1]+','+C[2]+','+al.toFixed(3)+')');g.addColorStop(.62,'rgba('+C[0]+','+C[1]+','+C[2]+','+(al*.78).toFixed(3)+')');g.addColorStop(.84,'rgba('+C[0]+','+C[1]+','+C[2]+','+(al*.22).toFixed(3)+')');g.addColorStop(1,'rgba('+C[0]+','+C[1]+','+C[2]+',0)');q.fillStyle=g;q.fillRect(-r,-r,r*2,r*2);q.restore();return null}
{const f0=cmLightSrc;cmLightSrc=function(d){const L=f0(d);if(!glkOn(d))return L;try{for(const o of d.obj){const v=o.vr!=null?+o.vr:0,at=(dx,dy,q)=>L.push(Object.assign({x:o.x+dx,y:o.y+dy,i:1,ph:cmH(o.x,o.y,9)*6.283},q));
  if(o.k=='glkguard'){const s={x:o.x,y:o.y,r:GLKSW.r,c:'#fff1cc',i:1,ph:0,f:'glksw',tw:[o.x,o.y],an:0,dr:glkPool,vis:0};glkSweepAt(s,0);L.push(s)}
  else if(o.k=='glkedge')at(0,0,{r:42,i:.95,c:v<.5?'#5a9cff':'#ffb040'});
  else if(o.k=='glkcrate'&&v>=.5&&v<.75)at(0,-4,{r:86,i:.8,c:'#58e8a8',f:'glow'})}
 for(const p of d.paths||[])if(p.p=='glkfence')for(const[A,B,k]of glkFenceRuns(p))if(k.lamp){const l=Math.hypot(B[0]-A[0],B[1]-A[1])||1;L.push({x:A[0]-(B[1]-A[1])/l*34,y:A[1]+(B[0]-A[0])/l*34,r:158,c:'#ffdca6',i:.72,ng:1})}
 for(const f of d.feats||[])if(f.f=='hideout'){L.push({x:f.x+f.w/2,y:f.y+f.h+6,r:150,c:'#58ff9a',i:.9,f:'glow',ph:1,vis:0},{x:f.x+f.w/2,y:f.y+f.h/2,r:190,c:'#58ff9a',i:.8,f:'glow',ph:2})}
 // the last of the sun over the hills in the north-west
 L.push({x:1130,y:40,r:760,c:'#ff9a5c',i:.62,ng:1,vis:0},{x:300,y:60,r:560,c:'#ff8a5c',i:.4,ng:1,vis:0},{x:2050,y:60,r:640,c:'#e87a78',i:.36,ng:1,vis:0})}catch(e){glkErr.push('lights: '+e.message)}return L}}
// a roof's outline on the screen, down to the ground (what it hides)
function glkRoofHull(r,pr){const F=r.F,T=r.gt,P=[];if(T&&T.k){const v=glkVault(r);for(const p of v.P)for(const y of[v.y0,v.y1])P.push(pr(p[0],y,p[1]))}else{const h=(r.he||100)+(r.ph||0),b=r.box||[F.x0,F.y0,F.x1,F.y1];for(const x of[b[0],b[2]])for(const y of[b[1],b[3]])P.push(pr(x,y,h))}for(const x of[F.x0,F.x1])for(const y of[F.y0,F.y1])P.push(pr(x,y,0));return pvPtsHull(P)}
// in the evening the roofs keep the evening's own light: a lamp on the ground behind a building does not shine on top of it
CMLWALL[GLKID]=function(q,k,amb,t,fl){const V=HS.PV;if(!V||!V.PR)return;const pr=V.PR,c={x:cam.x+W/2,y:cam.y+pvViewH()/2+PVK};q.fillStyle=amb;for(const r of V.R){if(!(r.a>.02)||r.nv)continue;const T=r.gt;q.globalAlpha=r.a*.86;q.beginPath();
  if(T&&T.k){const{P,y0,y1}=glkVault(r),n=P.length-1,L=[];for(const y of[y0,y1])for(const p of P)L.push(pr(p[0],y,p[1]));void n;const H_=pvPtsHull(L);H_.forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]))}
  else if(r.flat){const[x0,y0,x1,y1]=r.box,h=r.he,u=h+(r.ph||0);[[x0,y0,u],[x1,y0,u],[x1,y1,h],[x0,y1,h]].forEach((p,i)=>{const w=pr(...p);i?q.lineTo(w[0],w[1]):q.moveTo(w[0],w[1])})}else continue;q.closePath();q.fill()}
 q.globalAlpha=1;void c};
// Lamps and lit faces are drawn once more after the night (tall-pieces.js, section3.js) without asking what stands before them: a tank's light shone through the wall in front of it. Here
// whatever solid wall stands between a lit piece and the eye is cut out first
function glkFront(V,m){if(m._gf)return m._gf;const y=m.y+m.h,L=[];for(const w of V.W){if(PVLOW[w.s]||/^(window|winb|glass|bars|glkway)/.test(w.s))continue;const hz=w.x1-w.x0>=w.y1-w.y0;if(hz?w.y0>=y-7&&w.y0<y+190&&w.x1>m.x-90&&w.x0<m.x+m.w+90:w.y1>m.y-20&&w.y0<y+150&&(w.x0>=m.x+m.w-7&&w.x0<m.x+m.w+190||w.x1<=m.x+7&&w.x1>m.x-190))L.push(w)}return m._gf=L}
{const g0=dpGlow;dpGlow=function(){const V=HS&&HS.PV;if(!V||V.z||HS.CM!==GLKID||!V.PP||!X||!X.save)return g0();if(V._gpo!==V.PP){V._gpo=V.PP;V._gp=V.PP.filter(m=>m.v3&&(m.v3.lamps||m.v3.lit))}const vh=pvViewH(),c={x:cam.x+W/2,y:cam.y+vh/2+PVK},pr=dpPr(c,PVZ),P0=V.PP,fr=[],cu=[];
 for(const m of V._gp){if(m.x>cam.x+W+260||m.x+m.w<cam.x-260||m.y>cam.y+vh+300||m.y+m.h<cam.y-60||m.r&&m.r.a>.5)continue;const h1=m.v3.H||90,L=[],a=pr(m.x,m.y+m.h,0),b=pr(m.x+m.w,m.y+m.h,0),e=pr(m.x,m.y,h1),f=pr(m.x+m.w,m.y,h1),x0=Math.min(a[0],e[0])-40,x1=Math.max(b[0],f[0])+40,y0=Math.min(e[1],f[1])-40,y1=Math.max(a[1],b[1])+40;
  for(const w of glkFront(V,m)){if(w.al!=null&&w.al<.6)continue;const hz=w.x1-w.x0>=w.y1-w.y0;if(!hz&&!(w.x0>=m.x+m.w-7?c.x>w.x1:c.x<w.x0))continue;const H_=pvWallHull(w,pr);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const p of H_){u0=Math.min(u0,p[0]);u1=Math.max(u1,p[0]);v0=Math.min(v0,p[1]);v1=Math.max(v1,p[1])}if(u0<x1&&u1>x0&&v0<y1&&v1>y0)L.push(H_)}
  for(const r of V.R){if(!(r.a>.5)||r===m.r||r.nv)continue;const F=r.F,by=m.y+m.h,sd=F.y0<by&&F.y1>m.y;if(sd?!(m.x+m.w<=F.x0+9&&m.x+m.w>F.x0-190&&c.x>F.x0||m.x>=F.x1-9&&m.x<F.x1+190&&c.x<F.x1):!(F.y0>=by-9&&F.y0<by+190&&F.x0<m.x+m.w+150&&F.x1>m.x-150))continue;const H_=glkRoofHull(r,pr);if(H_.some(p=>p[0]>x0)&&H_.some(p=>p[0]<x1)&&H_.some(p=>p[1]>y0)&&H_.some(p=>p[1]<y1))L.push(H_)}
  if(L.length)cu.push([m,L]);else fr.push(m)}
 try{V.PP=fr;V._gpo=V.PP;const q=V._gp;V._gp=fr;g0();for(const[m,L]of cu){V.PP=[m];X.save();try{for(const H_ of L){X.beginPath();X.rect(cam.x-9,cam.y-9,W+18,vh+18);H_.forEach((p,i)=>i?X.lineTo(p[0],p[1]):X.moveTo(p[0],p[1]));X.closePath();X.clip('evenodd')}g0()}finally{X.restore()}}V._gp=q}finally{V.PP=P0;V._gpo=P0}}}
// every frame: the lamps turn; after the night is laid over the world, their beams in the air
{const f0=cmLight;cmLight=function(){if(glkOn()&&HS&&HS.LT&&HS.LT.L){const t=glkNow();for(const s of HS.LT.L)if(s.tw)glkSweepAt(s,t)}return f0()}}
{const g0=dpGlow;dpGlow=function(){g0();const V=HS&&HS.PV,T=HS&&HS.LT;if(!V||V.z||!T||HS.CM!==GLKID||!X||!X.save)return;const P_=cmLtP(T.t),k=P_?P_.lit*cl(+T.a||0,0,1):0;if(k<=.05)return;const vh=pvViewH(),c={x:cam.x+W/2,y:cam.y+vh/2+PVK},pr=dpPr(c,PVZ);let on=0;
 for(const s of T.L){if(!s.tw)continue;const[x,y]=s.tw,A=pr(x+Math.cos(s.an)*8,y+Math.sin(s.an)*8,GLKSW.h);if(Math.max(A[0],s.x+s.r)<cam.x||Math.min(A[0],s.x-s.r)>cam.x+W||Math.max(A[1],s.y+s.r)<cam.y||Math.min(A[1],s.y-s.r)>cam.y+vh)continue;if(!on){on=1;X.save();X.globalCompositeOperation='lighter'}
  const dx=s.x-A[0],dy=s.y-A[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,w=s.r*.84,g=X.createLinearGradient(A[0],A[1],s.x,s.y),al=Math.min(.30,.10+k*.20);g.addColorStop(0,'rgba(255,243,210,'+al.toFixed(3)+')');g.addColorStop(.45,'rgba(255,238,200,'+(al*.34).toFixed(3)+')');g.addColorStop(1,'rgba(255,238,200,'+(al*.10).toFixed(3)+')');X.fillStyle=g;X.beginPath();X.moveTo(A[0]-nx*5,A[1]-ny*5);X.lineTo(A[0]+nx*5,A[1]+ny*5);X.lineTo(s.x+nx*w,s.y+ny*w);X.lineTo(s.x-nx*w,s.y-ny*w);X.closePath();X.fill();
  const q=X.createRadialGradient(A[0],A[1],0,A[0],A[1],26);q.addColorStop(0,'rgba(255,250,230,.85)');q.addColorStop(.3,'rgba(255,240,200,.35)');q.addColorStop(1,'rgba(255,240,200,0)');X.fillStyle=q;X.fillRect(A[0]-26,A[1]-26,52,52)}if(on)X.restore()}}

// ================= 6. Steve =================
// He waits in the hangar that is locked (feature hideout): at wave 20 its doors roll up and he comes out of them in his ship. Bosses who fly start the usual way on every other map (hideout.js, hdBoss)
{const f0=hdBoss;hdBoss=function(ci){if(ci!==6||!HS||HS.CM!==GLKID)return f0(ci);const H=HS.HID;if(!H||!H.G.length)return null;const w=hdWay(H,H.G[0],14);if(!w)return null;H.wt=1;return w}}
// his ship as a real little saucer: a hull of panels, lamps that run round its rim, somebody green under the glass, a cone of light below
let GLKSH=null;
function glkShipM(){if(GLKSH)return GLKSH;const K=pvpKit({x:0,y:0,a:0},0),{W3}=K.Fr,n=20;glkRound(K,0,0,[[0,9],[3,20],[7,31],[10,36],[13,36.4]],n,(i,j)=>i==3?'#4c5866':pcSh('#8a96a6',.86+(j%2)*.08)).layer();glkRound(K,0,0,[[13,36.4],[17,27],[20.5,15]],n,(i,j)=>pcSh('#c8d2de',(j%2?1:.93)+(i?.04:0))).layer();K.cylAt(0,0,14,20.5,22,'#5f6a7c','#4c5866',14).layer();mnLoft(K,[[22,3.4,3],[25,6,5.4],[29,6.8,6],[33,4.6,4],[34.6,1,1]],10,'#70cc58',{});K.layer();for(const e of[-1,1])K.F.push({P:[[e*2.7-1.7,6.2,27.6],[e*2.7+1.7,6.2,28.2],[e*2.7+1.2,5.6,30.8],[e*2.7-1.2,5.6,30.6]].map(p=>W3(...p)),n:[0,.9,.3],nl:1,col:'#101418'});
 K.layer();glkRound(K,0,0,[[22,13],[27,12],[32,8.6],[36,4],[37,.2]],12,(i,j)=>j%6==3?'rgba(230,252,255,.55)':'rgba(170,240,255,.26)');const M=K.done(37);M.lp=Array.from({length:n},(_,j)=>{const a=(j+.5)/n*6.28319,c=Math.cos(a),s=Math.sin(a);return{n:[c,s,0],P:[[c*36.6+s*2.4,s*36.6-c*2.4,10.4],[c*36.6-s*2.4,s*36.6+c*2.4,10.4],[c*36.6-s*2.4,s*36.6+c*2.4,12.8],[c*36.6+s*2.4,s*36.6-c*2.4,12.8]]}});return GLKSH=M}
// He flies over the base, not through it: low over open ground, up and over whatever roof, aircraft or fence comes under him, and from there on he is drawn after the roofs. Where he is seen is where he
// is hit, high or low (the fight stays as it was): what changes with his height is the ground under him, where his shadow and his light fall. low: how high he hovers, over: from which height he
// is drawn over the roofs, gap: how far he keeps over them, up / dn: how fast he climbs and sinks (units a second), r: half the ship, see: how far ahead he looks (seconds)
const GLKFL={low:46,over:74,gap:13,up:430,dn:150,r:34,see:[0,.16,.34]};
const glkShipOn=z=>!!(z&&z.ci===6&&z.ph===1&&z.hp>0&&z.fly&&HS&&HS.CM===GLKID&&HS.PV&&!HS.PV.z&&glkCan());
// how high it reaches at a place (r: with this much round it): roofs, the big pieces outdoors, the two fences
function glkTopAt(V,x,y,r){let h=0;for(const q of V.R){if(q.nv)continue;const F=q.F;if(x<F.x0-r||x>F.x1+r||y<F.y0-r||y>F.y1+r)continue;const T=q.gt;h=Math.max(h,T&&T.k?Math.max(glkProf(q,x-r),glkProf(q,x),glkProf(q,x+r)):(q.he||100)+(q.ph||0))}
 if(!V._gt)V._gt=(V.PP||[]).filter(m=>m.v3&&m.v3.H>50&&!m.r&&!m.v3.glkF&&!m.v3.wm&&m.w>44&&m.h>40);const e=r*.55;for(const m of V._gt)if(x>m.x-e&&x<m.x+m.w+e&&y>m.y-e&&y<m.y+m.h+e)h=Math.max(h,m.v3.H);
 const L=HS.GF;if(L&&r>0){let I=0,d=1e9;for(let i=0,j=L.length-1;i<L.length;j=i++){const a=L[j],b=L[i],ex=b[0]-a[0],ey=b[1]-a[1],u=cl(((x-a[0])*ex+(y-a[1])*ey)/(ex*ex+ey*ey||1),0,1);d=Math.min(d,Math.hypot(x-a[0]-ex*u,y-a[1]-ey*u));if((a[1]>y)!=(b[1]>y)&&x<ex*(y-a[1])/ey+a[0])I^=1}if(d<r||!I&&d<112)h=Math.max(h,GLKFN.top+4)}return h}
// this view's idea of him: his height A, the point on the ground under him G, what his shadow falls on (null: nothing flat)
function glkShipAt(z){const V=HS.PV,i=Math.max(0,PL.indexOf(P)),t=glkNow(),L=z.glS||(z.glS=[]),S_=L[i]||(L[i]={A:GLKFL.low,t,x:z.x,y:z.y,vx:0,vy:0}),X_=z.x,Y_=z.y+64*SVK/1.6*.45-40-Math.sin(t*3)*4,c={x:cam.x+W/2,y:cam.y+pvViewH()/2+PVK},G=(A,dx,dy)=>{const k=1-(A+11)/PVZ;return[c.x+(X_+dx-c.x)*k,c.y+(Y_+dy-c.y)*k]},dt=Math.min(.1,Math.max(0,t-S_.t));
 if(dt>0){const k=Math.min(1,dt*7);S_.vx+=((z.x-S_.x)/dt-S_.vx)*k;S_.vy+=((z.y-S_.y)/dt-S_.vy)*k;S_.x=z.x;S_.y=z.y;S_.t=t;let T=GLKFL.low;if(!z.hx)for(const u of GLKFL.see){const g=G(GLKFL.low,S_.vx*u,S_.vy*u),h=glkTopAt(V,g[0],g[1],GLKFL.r);if(h+GLKFL.gap<=GLKFL.low)continue;const e=G(h+GLKFL.gap,S_.vx*u,S_.vy*u);T=Math.max(T,h+GLKFL.gap,glkTopAt(V,e[0],e[1],GLKFL.r)+GLKFL.gap)}S_.A+=cl(T-S_.A,-GLKFL.dn*dt,GLKFL.up*dt)}
 const A=S_.A,g=G(A,0,0);let f=0;if(A>GLKFL.over){f=null;const r=V.R.find(q=>!q.nv&&q.F.in(g[0],g[1]));if(r)f=r.a>.5?(r.gt&&r.gt.k?glkProf(r,g[0]):(r.he||100)):0;else if(!glkTopAt(V,g[0],g[1],0))f=0}return{A,G:g,f,c}}
function glkShipDraw(z){const t=glkNow(),M=glkShipM(),{A,G,f,c}=glkShipAt(z),p0=dpPr(c,PVZ),pr=(a,b,h)=>p0(G[0]+a,G[1]+b,h+A),e={x:c.x-G[0],y:c.y-G[1]};
 // his shadow and the light under him, on the ground or on the roof
 if(f!=null){const g=p0(G[0],G[1],f),k=1/(1-f/PVZ),a=pr(-14,0,2),b=pr(14,0,2),q=X.createLinearGradient(0,a[1],0,g[1]+4);X.fillStyle='rgba(0,0,0,.30)';X.beginPath();X.ellipse(g[0],g[1],32*k,11*k,0,0,7);X.fill();q.addColorStop(0,'rgba(154,255,138,.42)');q.addColorStop(1,'rgba(154,255,138,.05)');X.fillStyle=q;X.beginPath();X.moveTo(a[0],a[1]);X.lineTo(b[0],b[1]);X.lineTo(g[0]+34*k,g[1]);X.lineTo(g[0]-34*k,g[1]);X.closePath();X.fill();X.fillStyle='rgba(154,255,138,.16)';X.beginPath();X.ellipse(g[0],g[1],38*k,15*k,0,0,7);X.fill()}
 M.draw(X,e,PVZ-A,pr);pvvPainter(X,e,PVZ-A,pr).list(glkShipLp(M,t))}
const glkShipLp=(M,t)=>M.lp.map((q,j)=>({P:q.P,n:q.n,nl:1,col:(Math.floor(t*7)+j)%4==0?'#d8ffc8':'#3f7a48'}));
{const d0=svDraw;svDraw=function(z){if(!glkShipOn(z))return d0(z);if(z.hx||glkShipAt(z).A<=GLKFL.over)glkShipDraw(z)}}
{const f0=pvDraw;pvDraw=function(){f0();if(!HS||HS.CM!==GLKID||typeof zs=='undefined'||!X||!X.save)return;for(const z of zs)if(glkShipOn(z)&&!z.hx&&glkShipAt(z).A>GLKFL.over)try{glkShipDraw(z)}catch(e){glkErr.push('ship: '+e.message)}}}
// after the night: the lamps round his rim, the glow under him (not through the walls and roofs that hide him)
{const g0=dpGlow;dpGlow=function(){g0();const V=HS&&HS.PV;if(!V||V.z||HS.CM!==GLKID||!HS.LT||typeof zs=='undefined'||!X||!X.save)return;for(const z of zs){if(!glkShipOn(z))continue;const q=glkShipAt(z),{A,G,f,c}=q,p0=dpPr(c,PVZ),pr=(a,b,h)=>p0(G[0]+a,G[1]+b,h+A),m=pr(0,0,8),hi=!z.hx&&A>GLKFL.over;if(m[0]<cam.x-90||m[0]>cam.x+W+90||m[1]<cam.y-160||m[1]>cam.y+pvViewH()+90)continue;let k=0;X.save();try{if(!hi){k=pvActClip(z.x,z.y,1,z);for(const r of V.R){if(r.nv||!(r.a>.5)||!ftFront(r.F.x0,r.F.y0,r.F.x1,r.F.y1,z.x,z.y+20,c.x)&&!r.F.in(G[0],G[1]))continue;const H_=glkRoofHull(r,p0);X.beginPath();X.rect(cam.x-9,cam.y-9,W+18,pvViewH()+18);H_.forEach((p,i)=>i?X.lineTo(p[0],p[1]):X.moveTo(p[0],p[1]));X.closePath();X.clip('evenodd')}}
   X.globalCompositeOperation='lighter';const R_=(x,y,r,c0)=>{const g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c0);g.addColorStop(1,'rgba(120,255,140,0)');X.fillStyle=g;X.fillRect(x-r,y-r,r*2,r*2)};R_(m[0],m[1]+6,74,'rgba(120,255,140,.30)');if(f!=null){const g=p0(G[0],G[1],f);R_(g[0],g[1],64,'rgba(120,255,140,.26)')}X.globalCompositeOperation='source-over';const e={x:c.x-G[0],y:c.y-G[1]};pvvPainter(X,e,PVZ-A,pr).list(glkShipLp(glkShipM(),glkNow()))}catch(e){}finally{if(k)X.restore();X.restore()}}}}
