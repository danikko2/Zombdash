//# world/s3-downtown.js — Downtown Zombville in the 2.5D view: its own models, wall looks, collision bases and lights (Dec 22, 2026)
//# Its functions and constants start with dt (one global scope: two modules with the same name, and the later one silently wins).
const DTID='builtin-downtown',dtOn=()=>typeof HS!='undefined'&&!!HS&&HS.CM===DTID,DTO='#16111c';

// ================= a raised deck over the street (for any map: a railway, a freeway) =================
// (The owner, Dec 22: the elevated railway "is hard to tell you're even going by it"; it has to be noticed "when you go under it".) A straight deck from A to B at a
// height, drawn anew each frame with exact perspective, only what is on the screen. It is solid from outside. Under it, it opens round every player: its skin goes, its
// bones (girders, rails, the outline of what stands on it) stay over their heads; a zombie or a boss under it or behind it always shows through. On the ground it throws a
// deep shade with light falling through in stripes, over the people in it too.
//   dtDeck({a:[x,y], b:[x,y]   its middle line from A to B, any heading (u runs along it from A; v across it: + is to the right of the way from A to B, south for west → east)
//           h1                 the highest point of anything on it (for what is on the screen)
//           v0, v1, h0         how far across it reaches, and its lowest point
//           paint(F, q)        draws it, far side first, with the frame F below; F.near: +1 when the +v side faces the viewer, -1 when the -v side does
//           bones(F, q)        the lines that stay in a player's opening
//           live(F, q, t)      optional: what moves on it or hangs from it (sparks, birds, a loose cable), over it
//           shade: {v0, v1, a, over, tex}   the shade on the ground across it (a: how dark on the ground, over: on people too), tex(q, w, h): the light that falls through
//           key})              its name, for its pictures
// then V.DK.push(it) once the view is made (as dtView below does): world/s3-downtown.js draws every deck of the map in order with the other things overhead
const DTDK={hole:[186,132],zh:[31,36],cut:.9,zcut:.86,core:.5,zcore:.66,bone:.78};   // the openings: a player's (half width, half height, px) and a zombie's, how clear each is, how much of it is fully clear (core, zcore), how strong the bones are
function dtDeck(o){const dx=o.b[0]-o.a[0],dy=o.b[1]-o.a[1],L=Math.hypot(dx,dy)||1,f=[dx/L,dy/L],n=[-f[1],f[0]],D={...o,L,f,n,at:(u,v)=>[o.a[0]+f[0]*u+n[0]*v,o.a[1]+f[1]*u+n[1]*v]};
 const P=[[0,o.v0],[L,o.v0],[L,o.v1],[0,o.v1]].map(p=>D.at(...p)),X_=P.map(p=>p[0]),Y_=P.map(p=>p[1]);D.P=P;D.box=[Math.min(...X_),Math.min(...Y_),Math.max(...X_),Math.max(...Y_)];return D}
// the frame a deck is painted in: places are (u along, v across, h up)
function dtDkFr(D,g,c,Z,pr,B){const{a,f,n,L}=D,near=(c.x-a[0])*n[0]+(c.y-a[1])*n[1]>=(D.v0+D.v1)/2?1:-1,at=(u,v,h)=>pr(a[0]+f[0]*u+n[0]*v,a[1]+f[1]*u+n[1]*v,h),sc=h=>1/(1-h/Z);
 // which stretch of it is on the screen (at the ground and at its top, whichever shows more)
 let u0=1e9,u1=-1e9;for(const h of[D.h0||0,D.h1])for(const[x,y]of[[B[0],B[1]],[B[2],B[1]],[B[2],B[3]],[B[0],B[3]]]){const k=1/sc(h),u=(c.x+(x-c.x)*k-a[0])*f[0]+(c.y+(y-c.y)*k-a[1])*f[1];u0=Math.min(u0,u);u1=Math.max(u1,u)}
 u0=Math.max(0,u0-8);u1=Math.min(L,u1+8);
 const F={D,g,c,Z,pr,near,at,sc,u0,u1,L,cu:(c.x-a[0])*f[0]+(c.y-a[1])*f[1],
  // the tiles of length l that are on the screen: fn(i, u)
  tiles:(l,fn)=>{for(let i=Math.floor(u0/l);i*l<u1;i++)if(i*l<L)fn(i,i*l)},
  poly:(P,col)=>{g.fillStyle=col;g.beginPath();P.forEach((p,i)=>{const q=at(p[0],p[1],p[2]);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();g.fill();return F},
  // several outlines in one go (one colour)
  polys:(LL,col)=>{g.fillStyle=col;g.beginPath();for(const P of LL){P.forEach((p,i)=>{const q=at(p[0],p[1],p[2]);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath()}g.fill();return F},
  line:(p,q,w,col)=>{const A=at(...p),B_=at(...q);g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B_[0],B_[1]);g.stroke();return F},
  // a level strip v0..v1 at a height, over the stretch on the screen (or s0..s1 of it); an upright strip along it at v
  strip:(v0,v1,h,col,s0=u0,s1=u1)=>{s0=Math.max(s0,u0);s1=Math.min(s1,u1);return s1>s0?F.poly([[s0,v0,h],[s1,v0,h],[s1,v1,h],[s0,v1,h]],col):F},
  wall:(v,h0,h1,col,s0=u0,s1=u1)=>{s0=Math.max(s0,u0);s1=Math.min(s1,u1);return s1>s0?F.poly([[s0,v,h0],[s1,v,h0],[s1,v,h1],[s0,v,h1]],col):F},
  // pictures lying level at a height: fn draws them in (u, v) units
  level:(h,fn)=>{const s=sc(h),A=pr(a[0],a[1],h);g.save();try{g.transform(f[0]*s,f[1]*s,n[0]*s,n[1]*s,A[0],A[1]);fn(g)}finally{g.restore()}return F},
  // a picture upright along the deck: from u, l long, at v, from h0 to h1; in slices so it follows the perspective. m: seen from behind (mirrored)
  side:(tex,u,l,v,h0,h1,n_)=>{if(u+l<u0||u>u1)return F;const N=n_||Math.max(1,Math.ceil((h1-h0)/9)),tw=tex.width,th=tex.height,um=u+l/2,e=l/2;let A=at(um,v,h0),sa=sc(h0);
   for(let i=0;i<N;i++){const hb=h0+(h1-h0)*(i+1)/N,E=at(um,v,hb),sb=sc(hb),k=(sa+sb)/2*e+.35,ex=f[0]*k,ey=f[1]*k,r1=th*(1-i/N),r0=th*(1-(i+1)/N),rh=r1-r0;
    g.save();g.transform(2*ex/tw,2*ey/tw,(A[0]-E[0])/rh,(A[1]-E[1])/rh,E[0]-ex,E[1]-ey);g.drawImage(tex,0,r0,tw,rh,0,-.35,tw,rh+.7);g.restore();A=E;sa=sb}return F},
  // a picture upright across it at u, from v0 to v1 (its left edge at v0)
  end:(tex,u,v0,v1,h0,h1,n_)=>{const N=n_||Math.max(1,Math.ceil((h1-h0)/9)),tw=tex.width,th=tex.height;for(let i=0;i<N;i++){const ha=h0+(h1-h0)*i/N,hb=h0+(h1-h0)*(i+1)/N,BL=at(u,v0,ha),BR=at(u,v1,ha),TL=at(u,v0,hb),r0=th*(1-(i+1)/N),rh=th/N;
    g.save();g.transform((BR[0]-BL[0])/tw,(BR[1]-BL[1])/tw,(BL[0]-TL[0])/rh,(BL[1]-TL[1])/rh,TL[0],TL[1]);g.drawImage(tex,0,r0,tw,rh,0,-.3,tw,rh+.6);g.restore()}return F},
  // a box standing on it: its top and the sides that face the viewer
  box:(s0,s1,v0,v1,h0,h1,top,side)=>{if(s1<u0||s0>u1)return F;const v=near>0?v1:v0;F.poly([[s0,v,h0],[s1,v,h0],[s1,v,h1],[s0,v,h1]],side);if(F.cu<s0||F.cu>s1){const u=F.cu<s0?s0:s1;F.poly([[u,v0,h0],[u,v1,h0],[u,v1,h1],[u,v0,h1]],F.cu<s0?dtMul(side,.86):dtMul(side,1.12))}
   return F.poly([[s0,v0,h1],[s1,v0,h1],[s1,v1,h1],[s0,v1,h1]],top)}};return F}
const DTML=new Map();   // colours a shade darker or lighter, worked out once
function dtMul(c,k){const key=c+k;let r=DTML.get(key);if(!r){r=c[0]=='#'?pcSh(c,k):c;DTML.set(key,r)}return r}
// ---- the openings ----
let DTOF=null;const DTHP=new Map();
function dtHolePic(core,al){const k=core+'|'+al;let p=DTHP.get(k);if(p)return p;p=pvvMk(128,128,q=>{const r=q.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(0,0,0,'+al+')');r.addColorStop(core,'rgba(0,0,0,'+al+')');r.addColorStop(core+(1-core)*.55,'rgba(0,0,0,'+(al*.52).toFixed(3)+')');r.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=r;q.fillRect(0,0,128,128)});DTHP.set(k,p);return p}
// everybody and everything that must be seen under or behind what hangs overhead: [x, y of the picture's middle, half width, half height of the opening, 1 for a player].
// People; a truck boss and the beam of water he shoots; what lies there to be picked up; a crafting bench
function dtPeople(v0,v1,v2,v3){const L=[],on=(x,y,m=0)=>x>v0-m&&x<v2+m&&y>v1-m&&y<v3+m;for(const p of typeof PL!='undefined'?PL:[])if(p&&!p.dead&&mode!='menu'&&mode!='lobby')L.push([p.x,p.y-2,DTDK.hole[0],DTDK.hole[1],1]);
 for(const z of typeof zs!='undefined'?zs:[])if(z.hp>0&&on(z.x,z.y,z.rd?200:0)){const T=ZT[z.t];if(z.rd&&z.L>100&&T&&T.sv){const c=Math.cos(z.hd||0),s=Math.sin(z.hd||0);for(const k of[-.34,0,.34])L.push([z.x+c*z.L*k,z.y+s*z.L*k-22,72,62,0]);
   if(z.wb&&z.wb.L)for(let k=26;k<z.wb.L;k+=44)L.push([z.x+c*20+Math.cos(z.wb.a)*k,z.y+s*20+Math.sin(z.wb.a)*k,34,28,0]);continue}
  const w=dpWho(z),k=Math.max(1,w[1]/42);L.push([z.x,z.y+w[0]-w[1]*.5,DTDK.zh[0]*k,DTDK.zh[1]*k,0])}
 for(const d of typeof DR!='undefined'?DR:[])if(on(d.x,d.y))L.push([d.x,d.y-12,27,27,0]);
 for(const b of typeof BN!='undefined'&&BN?BN:[])if(on(b.x,b.y,60))L.push([b.x,b.y-34,96,64,0]);return L}
// draws solid(g) with an opening for everyone in PE whose picture it covers (B: its box on the screen), then the bones in the players' openings. What is already drawn round each
// of them is kept in a small picture, faded out toward its edge, and laid back over the finished structure: the same as cutting a soft hole in it, without a layer as big as the
// screen. (a person's sixth number, if there is one: how open, 0 to 1)
function dtOpen(g,B,PE,solid,bones){const vx0=cam.x-2,vy0=cam.y-2,x0=Math.max(B[0],vx0),y0=Math.max(B[1],vy0),x1=Math.min(B[2],cam.x+W+2),y1=Math.min(B[3],cam.y+pvViewH()+2);if(x1<=x0||y1<=y0)return;
 const H_=HS.PV.z?[]:PE.filter(p=>p[0]+p[2]*.9>x0&&p[0]-p[2]*.9<x1&&p[1]+p[3]*.8>y0&&p[1]-p[3]*.8<y1);if(!H_.length){solid(g);return}
 const M=g.getTransform?g.getTransform():{a:1,d:1,e:-Math.round(cam.x),f:-Math.round(cam.y)},cv=g.canvas,AW=1024;let cx=0,cy=0,rh=0;const C_=[];for(const p of H_){const w=Math.ceil(p[2])*2,h=Math.ceil(p[3])*2;if(cx+w>AW){cx=0;cy+=rh+1;rh=0}C_.push([cx,cy,w,h]);cx+=w+1;rh=Math.max(rh,h)}
 const ah=cy+rh;if(!DTOF)DTOF=document.createElement('canvas');if(DTOF.width!=AW)DTOF.width=AW;if(DTOF.height<ah)DTOF.height=ah;const q=DTOF.getContext('2d');q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.globalCompositeOperation='source-over';q.clearRect(0,0,AW,ah);q.imageSmoothingEnabled=false;
 H_.forEach((p,i)=>{const[a,b,w,h]=C_[i],X0=Math.round(p[0]-w/2),Y0=Math.round(p[1]-h/2);q.save();try{q.beginPath();q.rect(a,b,w,h);q.clip();q.drawImage(cv,X0*M.a+M.e,Y0*M.d+M.f,w*M.a,h*M.d,a,b,w,h);q.globalCompositeOperation='destination-in';q.drawImage(dtHolePic(p[4]?DTDK.core:DTDK.zcore,p[4]?DTDK.cut:DTDK.zcut),a,b,w,h)}catch(e){}q.restore()});
 solid(g);const sm=g.imageSmoothingEnabled,al=g.globalAlpha;g.imageSmoothingEnabled=false;H_.forEach((p,i)=>{const[a,b,w,h]=C_[i],k=p[5]==null?1:p[5];if(k<=0)return;g.globalAlpha=al*k;g.drawImage(DTOF,a,b,w,h,Math.round(p[0]-w/2),Math.round(p[1]-h/2),w,h)});g.globalAlpha=al;g.imageSmoothingEnabled=sm;
 const pl=H_.filter(p=>p[4]&&(p[5]==null||p[5]>.3));if(!pl.length||!bones)return;
 g.save();try{g.beginPath();for(const p of pl){g.moveTo(p[0]+p[2]*.94,p[1]);g.ellipse(p[0],p[1],p[2]*.94,p[3]*.94,0,0,Math.PI*2)}g.clip();g.globalAlpha*=DTDK.bone*(pl[0][5]==null?1:pl[0][5]);bones(g)}finally{g.restore()}}
// a deck's box on the screen; its drawing; its shade on the ground (bake 1: painted once into the map, a; else over the people in it, over)
function dtDeckBB(D,pr){let a=1e9,b=1e9,e=-1e9,f=-1e9;for(const p of D.P)for(const h of[D.h0||0,D.h1]){const q=pr(p[0],p[1],h);a=Math.min(a,q[0]);b=Math.min(b,q[1]);e=Math.max(e,q[0]);f=Math.max(f,q[1])}return[a,b,e,f]}
function dtDeckDraw(D,g,c,Z,pr,PE){const B=dtDeckBB(D,pr),V_=[cam.x-20,cam.y-20,cam.x+W+20,cam.y+pvViewH()+20];if(B[0]>V_[2]||B[2]<V_[0]||B[1]>V_[3]||B[3]<V_[1])return;const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;
 try{dtOpen(g,B,PE,q=>{q.imageSmoothingEnabled=false;D.paint(dtDkFr(D,q,c,Z,pr,V_),q)},D.bones?q=>D.bones(dtDkFr(D,q,c,Z,pr,V_),q):null);if(D.live)D.live(dtDkFr(D,g,c,Z,pr,V_),g,performance.now()/1000)}finally{g.imageSmoothingEnabled=sm}}
function dtShadeTex(D){const S=D.shade;if(S.pic)return S.pic;return S.pic=pvvMk(S.len||240,S.v1-S.v0,(q,w,h)=>S.tex(q,w,h))}
function dtDeckShade(D,g,bake){const S=D.shade;if(!S||!(bake?S.a:S.over))return;const T=dtShadeTex(D),l=T.width;let u0=0,u1=D.L;if(!bake){const V_=[cam.x-20,cam.y-20,cam.x+W+20,cam.y+pvViewH()+20],at=(x,y)=>(x-D.a[0])*D.f[0]+(y-D.a[1])*D.f[1],U=[at(V_[0],V_[1]),at(V_[2],V_[1]),at(V_[2],V_[3]),at(V_[0],V_[3])];u0=Math.max(0,Math.min(...U));u1=Math.min(D.L,Math.max(...U));
  const A=D.at(u0,S.v0),E=D.at(u1,S.v1);if(u1<=u0||Math.max(A[1],E[1])<V_[1]||Math.min(A[1],E[1])>V_[3])return}
 g.save();try{g.imageSmoothingEnabled=false;g.transform(D.f[0],D.f[1],D.n[0],D.n[1],D.a[0],D.a[1]);g.globalAlpha=bake?S.a:S.over;for(let i=Math.floor(u0/l);i*l<u1;i++){const w=Math.min(l,D.L-i*l);if(w>0)g.drawImage(T,0,0,w,T.height,i*l,S.v0,w,T.height)}}finally{g.restore()}}

// ================= the elevated railway down El Street =================
// Riveted plate girders 52 deep on pairs of columns either side of the roadway, an open deck of ties between them (you see the street through it), rails, planked walks, a pipe
// railing; the stopped train (three cars, half its windows smashed, some still lit, a door hanging open), the station by the plaza. The map file's pieces place it: eldeck (200 px of
// track each; its var says whether a car of the train stands there), elpillar (a pair of columns)
const DTEL={h0:106,g0:124,g1:176,fl:150,gi:46,go:52,rail:196,tr0:160,tr1:214,tr2:222,tw:28};   // underside of the caps, bottom and top of the girders, the track, the girders' inner and outer faces, the railing, the train's floor, side and roof, half its width
const DTS={k:'#16262d',d:'#2a4a55',m:'#3d6c79',l:'#558795',h:'#8ab4bd',r:'#8c4a24',rd:'#5c3019',rl:'#b5652f'};
// the outside of a girder, 120 px of it (two px to the unit): flanges, angle irons, rows of rivets, the rust that runs from them. k: which of its looks
function dtGirdTx(k){return whTx('dt|gd'+k,240,104,(q,w,h)=>{const R=(i,j)=>pvHash(i+k*37,j,517);spR(q,DTS.m,0,0,w,h);
  for(let i=0;i<26;i++)spR(q,i%2?'rgba(18,34,42,.14)':'rgba(160,206,214,.08)',R(i,1)*w,12+R(i,2)*(h-28),20+R(i,3)*50,4+R(i,4)*14);
  // splice plates and stiffeners
  spR(q,DTS.d,0,12,3,h-24);spR(q,pcSh(DTS.m,1.08),3,14,16,h-28);spR(q,'rgba(10,20,26,.4)',19,14,2,h-28);for(let y=20;y<h-18;y+=9)for(const x of[6,13]){spR(q,DTS.k,x+1,y+1,3,3);spR(q,DTS.h,x,y,2,2)}
  for(const x of[78,138,198]){spR(q,'rgba(10,20,26,.45)',x+7,12,4,h-24);spR(q,DTS.l,x,12,7,h-24);spR(q,DTS.h,x,12,1.6,h-24);for(let y=18;y<h-16;y+=9){spR(q,DTS.k,x+4,y+1,2,2);spR(q,DTS.h,x+3,y,2,2)}}
  // rust: under the top flange, and running down from it
  for(let i=0;i<13;i++){const x=R(i,11)*w,l=8+R(i,12)*44,a=.2+R(i,13)*.42;for(let y=0;y<l;y+=4)spR(q,'rgba('+(R(i,14)<.5?'150,78,36':'104,54,28')+','+(a*(1-y/l)).toFixed(2)+')',x+Math.sin(y*.2+i)*1.4,14+y,2+R(i,15)*3.4,4)}
  for(let i=0;i<16;i++)spR(q,'rgba(98,50,26,'+(.25+R(i,21)*.4).toFixed(2)+')',R(i,22)*w,h-20+R(i,23)*8,5+R(i,24)*16,2+R(i,25)*5);
  // the flanges
  spR(q,DTS.l,0,0,w,12);spR(q,DTS.h,0,0,w,2.4);spR(q,'rgba(8,18,24,.55)',0,12,w,3);spR(q,DTS.d,0,h-12,w,12);spR(q,DTS.l,0,h-12,w,2);spR(q,DTS.k,0,h-3,w,3);
  for(let x=4;x<w;x+=10){spR(q,DTS.k,x+1,6,3,3);spR(q,DTS.h,x,5,2.4,2.4);spR(q,DTS.k,x+1,h-7,3,3);spR(q,DTS.l,x,h-8,2.4,2.4)}
  // what people left on it
  if(k==1){q.save();q.translate(108,64);q.rotate(-.05);kpText(q,'NO WAY OUT',0,0,56,17,'rgba(224,68,52,.85)','Impact, Arial Black, sans-serif');q.restore()}
  if(k==3){spR(q,'#e8e2d0',90,30,40,24);spR(q,'#24303a',92,32,36,20);spPix(q,'ZTA',99,34,'#f2c83a',3);spPix(q,'EL ST',98,47,'#e8e2d0',1)}
  if(k==4){q.save();q.translate(168,58);q.rotate(.04);kpText(q,'THEY CLIMB',0,0,54,13,'rgba(240,236,220,.7)','Impact, Arial Black, sans-serif');q.restore()}})}
// the deck from above, 120 px: ties with daylight between them, a planked walk along each side (v from -43 to 43)
function dtTiesTx(k){return whTx('dt|tie'+k,240,172,(q,w,h)=>{const R=(i,j)=>pvHash(i+k*53,j,611);
  // the walks: planks along the way
  for(const y0 of[0,146]){spR(q,'#3a2f28',0,y0,w,26);for(let r=0;r<3;r++)for(let x=-((r*37+k*20)%70);x<w;x+=70){const v=R(x+r*9,3),c=v<.3?'#75614d':v<.7?'#83705a':'#8f7c64';spR(q,c,x+1,y0+1+r*8.4,68,7.2);spR(q,'rgba(255,240,214,.14)',x+1,y0+1+r*8.4,68,1.4);spR(q,'rgba(30,20,14,.5)',x+4,y0+4+r*8.4,1.6,1.6);spR(q,'rgba(30,20,14,.5)',x+62,y0+4+r*8.4,1.6,1.6)}}
  // the ties: every 12 px, 7 wide; the stringers under the rails show in the gaps
  for(const y of[50,114])spR(q,'rgba(20,34,42,.8)',0,y,w,9);
  for(let i=0,x=1;x<w;x+=24,i++){const v=R(i,5),c=v<.25?'#54402f':v<.7?'#634a35':'#71563f',o=(R(i,6)-.5)*3;spR(q,'#1d1510',x,24+o,15,124);spR(q,c,x+1,25+o,13,121);spR(q,'rgba(255,232,200,.16)',x+1,25+o,2.4,121);spR(q,'rgba(20,12,8,.32)',x+11,25+o,3,121);for(let j=0;j<3;j++)spR(q,'rgba(26,16,10,.45)',x+4+R(i,j+8)*6,30+R(i,j+11)*100,1.6,10+R(i,j+14)*18);
   if(R(i,30)<.16)spR(q,'rgba(228,226,214,.65)',x+3,56+R(i,31)*50,5,3)}})}
const dtRivTx=()=>whTx('dt|riv',120,12,(q,w,h)=>{spR(q,DTS.l,0,0,w,h);spR(q,DTS.h,0,0,w,1.4);spR(q,DTS.d,0,h-1.4,w,1.4);for(let x=3;x<w;x+=6)for(const y of[3,8]){spR(q,DTS.k,x+.7,y+.7,1.6,1.6);spR(q,DTS.h,x,y,1.4,1.4)}for(let i=0;i<7;i++)spR(q,'rgba(140,74,36,.4)',pvHash(i,3,41)*w,pvHash(i,4,41)*h,5+pvHash(i,5,41)*9,2)});
const dtInTx=()=>whTx('dt|in',240,52,(q,w,h)=>{spR(q,'#2b4e59',0,0,w,h);for(const x of[0,60,120,180]){spR(q,DTS.m,x,0,6,h);spR(q,DTS.k,x+6,0,2,h)}spR(q,DTS.l,0,0,w,7);spR(q,'rgba(10,18,24,.5)',0,h-10,w,10);for(let x=4;x<w;x+=10)spR(q,DTS.h,x,3,2,2);for(let i=0;i<9;i++)spR(q,'rgba(130,68,34,.4)',pvHash(i,1,43)*w,8,3,10+pvHash(i,2,43)*24)});

// ---- the train: stainless steel cars with a blue band, as in the map's flat picture. A car's side, 194 × 54 units, two px to the unit. kind 0 the last car, 1 the middle one, 2 the first; sd: which side (1: the one facing south) ----
const DTCAR=194,DTDOOR=[[30,20],[87,20],[144,20]];
function dtCarTx(kind,sd){return whTx('dt|car'+kind+sd,DTCAR*2,108,(q,w,h)=>{const R=(i,j)=>pvHash(i+kind*71+sd*13,j,733),St='#b9bfc7',Sl='#dfe4ea',Sd='#868d97',BK='#15131a';
  spR(q,St,0,0,w,h);for(let y=4;y<14;y+=3)spR(q,'rgba(60,70,84,.28)',0,y,w,1);for(let y=74;y<98;y+=4){spR(q,Sd,0,y,w,1.4);spR(q,Sl,0,y+1.4,w,1)}spR(q,Sl,0,0,w,2);spR(q,'#2f62b8',0,16,w,7);spR(q,'#1f4690',0,22,w,2);spR(q,'#2f62b8',0,68,w,4);spR(q,'#3a3d46',0,h-9,w,9);spR(q,BK,0,h-2,w,2);
  // windows between the doors: lit, dark or smashed
  const win=(x,ww,i)=>{const v=R(i,1),lit=v<.34,sm=v>.56;spR(q,BK,x-2,26,ww+4,38);spR(q,'#7d848e',x-1,27,ww+2,36);spR(q,lit?'#ffd98a':'#20303f',x,28,ww,34);
   if(lit){spR(q,'#fff2c4',x,28,ww,8);spR(q,'rgba(90,50,20,.35)',x,54,ww,8);spR(q,'#4a3a34',x+4,48,ww-8,3)}else{q.fillStyle='rgba(150,190,220,.30)';q.beginPath();q.moveTo(x+2,28);q.lineTo(x+ww*.42,28);q.lineTo(x+ww*.18,62);q.lineTo(x+2,62);q.fill()}
   if(sm){const cx=x+ww*(.35+R(i,2)*.3),cy=44+R(i,3)*6;q.fillStyle='#090a10';q.beginPath();for(let k=0;k<11;k++){const a=k/11*6.283,r=(k%2?.62:1)*(.8+R(i,k+5)*.3);q.lineTo(Math.max(x+1,Math.min(x+ww-1,cx+Math.cos(a)*r*ww*.42)),Math.max(29,Math.min(61,cy+Math.sin(a)*r*15)))}q.fill();q.strokeStyle='rgba(214,232,244,.7)';q.lineWidth=1;q.beginPath();for(let k=0;k<7;k++){const a=k/7*6.283+R(i,20);q.moveTo(cx+Math.cos(a)*ww*.34,cy+Math.sin(a)*12);q.lineTo(Math.max(x,Math.min(x+ww,cx+Math.cos(a)*ww*.7)),Math.max(28,Math.min(62,cy+Math.sin(a)*24)))}q.stroke()}
   else if(R(i,30)<.45){// a hand print, or a smear
    const px=x+6+R(i,31)*(ww-16),py=40+R(i,32)*8;q.fillStyle='rgba(150,18,16,.85)';q.fillRect(px,py,6,6);for(let k=0;k<4;k++)q.fillRect(px-1+k*2.1,py-5+(k==0||k==3?2:0),1.4,5);if(R(i,33)<.6)for(let k=0;k<5;k++)q.fillRect(px+1+k,py+6,1,4+R(i,k+34)*14)}};
  let n=0;for(const[x,ww]of[[10,42],[108,28],[140,28],[222,28],[254,28],[336,42]])win(x,ww,++n);
  // the doors: two leaves with a window each; one pair stands open on the first car's side (the leaf that hangs out is drawn on its own)
  DTDOOR.forEach(([x,ww],i)=>{const X_=x*2,W_=ww*2,open=kind==2&&i==1;spR(q,BK,X_-2,24,W_+4,h-32);if(open){spR(q,'#0c0b10',X_,26,W_,h-36);spR(q,'#ffcf7a',X_+4,30,W_-8,6);spR(q,'rgba(255,196,110,.35)',X_+2,36,W_-4,26);spR(q,'#3a2f2c',X_+6,60,10,h-72);spR(q,'#8a6a2a',X_+W_-9,28,2,h-42);return}
   for(const k of[0,1]){const a=X_+k*W_/2+.5,b=W_/2-1.5;spR(q,'#a9b0ba',a,26,b,h-36);spR(q,Sl,a,26,1.6,h-36);spR(q,BK,a+3,31,b-6,28);spR(q,R(i,k+50)<.4?'#ffd98a':'#22303e',a+4,32,b-8,26)}spR(q,BK,X_+W_/2-.6,26,1.4,h-36);spR(q,R(i,55)<.5?'#ff5a3a':'#5a1c14',X_+W_/2-3,19,6,3)});
  // the line's number, the road's name, what somebody sprayed
  spR(q,'#1c2634',62,3,54,11);spPix(q,'EL ST',68,5,'#ffb43a',1.6);spR(q,'#1c2634',270,3,54,11);spPix(q,'LOOP 7',274,5,'#ffb43a',1.6);spPix(q,'ZTA '+(1407+kind*3),12,80,'#26303c',2);
  if(kind==0){q.save();q.translate(236,86);q.rotate(-.03);kpText(q,'DONT OPEN',0,0,120,24,'rgba(214,44,34,.9)','Impact, Arial Black, sans-serif');q.restore();for(let i=0;i<6;i++)spR(q,'rgba(214,44,34,.8)',186+i*19,92,2,5+R(i,60)*8)}
  if(kind==1){q.fillStyle='rgba(140,16,14,.8)';for(let i=0;i<16;i++)q.fillRect(200+R(i,61)*46,62+R(i,62)*26,2+R(i,63)*5,3+R(i,64)*9)}
  for(let i=0;i<18;i++)spR(q,'rgba(70,58,46,'+(.1+R(i,70)*.2).toFixed(2)+')',R(i,71)*w,60+R(i,72)*40,8+R(i,73)*30,3)})}
function dtCarTop(kind){return whTx('dt|ctop'+kind,DTCAR*2,88,(q,w,h)=>{const R=(i,j)=>pvHash(i+kind*19,j,739);spR(q,'#a3aab4',0,0,w,h);for(let y=3;y<h;y+=8){spR(q,'#8f96a1',0,y,w,1.4);spR(q,'#c4cad2',0,y+1.4,w,1)}for(let i=0;i<24;i++)spR(q,i%3?'rgba(60,50,44,.14)':'rgba(255,255,255,.08)',R(i,1)*w,R(i,2)*h,16+R(i,3)*50,4+R(i,4)*14);
  spR(q,'rgba(30,26,30,.5)',0,0,2,h);spR(q,'rgba(30,26,30,.5)',w-2,0,2,h);for(let i=0;i<6;i++)spR(q,'rgba(232,230,220,.7)',R(i,8)*w,R(i,9)*h,4,3);if(kind==0){q.save();q.translate(w*.5,h/2);kpText(q,'ALIVE INSIDE',0,1,w*.56,42,'rgba(240,238,226,.92)','Impact, Arial Black, sans-serif');q.restore()}})}
// the front of the first car (seen from the east), the back of the last one
function dtCarEnd(front){return whTx('dt|cend'+(front?1:0),112,124,(q,w,h)=>{const BK='#15131a';q.clearRect(0,0,w,h);q.fillStyle='#b4bac2';q.beginPath();q.moveTo(0,h);q.lineTo(0,18);q.lineTo(12,2);q.lineTo(w-12,2);q.lineTo(w,18);q.lineTo(w,h);q.fill();spR(q,'#2f62b8',0,78,w,9);spR(q,BK,36,30,40,h-40);spR(q,'#8d949e',38,32,36,h-44);spR(q,BK,43,38,26,34);spR(q,front?'#273a4c':'#ffd98a',44,39,24,32);
  for(const x of[8,80]){spR(q,BK,x,36,24,30);spR(q,front&&x>40?'#0b0c12':'#27394a',x+1,37,22,28);spR(q,'rgba(160,200,230,.3)',x+3,38,6,26)}spR(q,BK,26,8,60,15);spPix(q,front?'EL ST':'LOOP 7',32,11,'#ffb43a',2);
  for(const x of[6,w-20]){spR(q,BK,x,92,14,11);spR(q,front?'#fff0b8':'#d8322a',x+1.5,93.5,11,8)}spR(q,'#3a3d46',0,h-14,w,14);spR(q,'#54585f',34,h-10,44,10);if(front){q.fillStyle='rgba(150,18,16,.85)';for(let i=0;i<12;i++)q.fillRect(70+pvHash(i,1,9)*30,60+pvHash(i,2,9)*44,2+pvHash(i,3,9)*4,3+pvHash(i,4,9)*12)}})}
function dtTrain(F,T){const{tr0,tr1,tr2,tw}=DTEL,n=F.near,L=DTCAR,s0=T.u-L/2,s1=T.u+L/2,east=F.cu>s1,west=F.cu<s0;if(s1<F.u0-30||s0>F.u1+30)return;
 // its trucks and the dark under it
 F.poly([[s0+3,n*tw*.8,154],[s1-3,n*tw*.8,154],[s1-3,n*tw*.8,tr0+2],[s0+3,n*tw*.8,tr0+2]],'#1b1a20');for(const u of[s0+34,s1-34]){F.wall(n*(tw*.86),153,tr0+1,'#3a3d46',u-20,u+20);for(const d of[-12,12])F.wall(n*(tw*.88),153,160,'#0f0e13',u+d-5,u+d+5)}
 // the end that faces the viewer, the side, the curve of the roof, the roof with its fans
 const end=()=>{const u=east?s1:s0;F.end(dtCarEnd(T.kind==2&&east),u,east?tw:-tw,east?-tw:tw,tr0,tr2)};if((east||west)&&(east?T.kind==2:T.kind==0))end();else if(east||west)F.poly([[east?s1:s0,-tw,tr0],[east?s1:s0,tw,tr0],[east?s1:s0,tw,tr1],[east?s1:s0,-tw,tr1]],'#2a2c34');
 F.side(dtCarTx(T.kind,n),s0,L,n*tw,tr0,tr1);F.poly([[s0,n*tw,tr1],[s1,n*tw,tr1],[s1,n*(tw-6),tr2],[s0,n*(tw-6),tr2]],'#cdd3db').line([s0,n*tw,tr1],[s1,n*tw,tr1],1,'rgba(30,26,34,.55)');
 F.level(tr2,g=>g.drawImage(dtCarTop(T.kind),s0,-22,L,44));for(const u of[s0+24,s0+170]){F.box(u-15,u+15,-11,11,tr2,tr2+6,'#8d949f','#6c737e');F.level(tr2+6.2,g=>{g.fillStyle='#3b4049';for(let i=0;i<5;i++)g.fillRect(u-12+i*5.4,-8,2.6,16)})}
 // the door that hangs open: its leaf, out over the walk and askew
 if(T.kind==2){const[x,ww]=DTDOOR[1],u=s0+x,e=u-3;F.poly([[u,n*tw,tr0+4],[e,n*(tw+13),tr0-1],[e,n*(tw+13),tr1-9],[u,n*tw,tr1-4]],'#8f97a2').poly([[u-.5,n*(tw+3),tr0+24],[e+.6,n*(tw+10),tr0+20],[e+.6,n*(tw+10),tr1-15],[u-.5,n*(tw+3),tr1-12]],'#273646').line([e,n*(tw+13),tr0-1],[e,n*(tw+13),tr1-9],1.4,'#e4e9ef')}}
// its outline for the bones: the edges, the windows
function dtTrainBones(F,T){const{tr0,tr1,tr2,tw}=DTEL,n=F.near,L=DTCAR,s0=T.u-L/2,s1=T.u+L/2,g=F.g;if(s1<F.u0||s0>F.u1)return;const C='rgba(216,226,238,.9)';
 for(const h of[tr0,tr1])F.line([s0,n*tw,h],[s1,n*tw,h],1.6,C);F.line([s0,n*(tw-6),tr2],[s1,n*(tw-6),tr2],1.2,C).line([s0,-n*(tw-6),tr2],[s1,-n*(tw-6),tr2],1.2,C);for(const u of[s0,s1])F.line([u,n*tw,tr0],[u,n*tw,tr1],1.6,C).line([u,n*(tw-6),tr2],[u,-n*(tw-6),tr2],1.2,C);
 g.strokeStyle='rgba(150,190,220,.7)';g.lineWidth=1;g.beginPath();for(const[x,w_,a,b]of[[5,21,24,40],[54,14,24,40],[70,14,24,40],[111,14,24,40],[127,14,24,40],[168,21,24,40],...DTDOOR.map(([x,w_])=>[x,w_,5,42])]){const P=[[s0+x,a],[s0+x+w_,a],[s0+x+w_,b],[s0+x,b]].map(p=>F.at(p[0],n*tw,tr0+p[1]));P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()}g.stroke()}

// ---- the deck itself: what it is made of, far side first ----
function dtElPaint(F,q,E){const{g0,g1,fl,gi,go,rail}=DTEL,n=F.near,{u0,u1}=F;
 // the cross girders on the columns: their ends stick out past the girders
 for(const u of E.bents)F.box(u-7,u+7,-68,68,108,g0,DTS.l,DTS.d);for(const u of E.bents){if(u<u0-20||u>u1+20)continue;const L=[];for(const du of[-4.5,3])for(const h of[111,115,119])L.push([[u+du,n*68.1,h],[u+du+1.6,n*68.1,h],[u+du+1.6,n*68.1,h+1.6],[u+du,n*68.1,h+1.6]]);F.polys(L,DTS.h)}
 // under the floor it is dark at the far girder; the floor, the far girder's inside, its top and railing
 F.wall(-n*gi,g0+2,fl,'rgba(14,24,30,.72)');F.level(fl,g=>F.tiles(120,(i,u)=>{const t=dtTiesTx(Math.abs(i*7)%3),w=Math.min(120,F.L-u);g.drawImage(t,0,0,w*2,172,u,-43,w,86)}));
 F.tiles(120,(i,u)=>F.side(dtInTx(),u,Math.min(120,F.L-u),-n*gi,fl,g1));
 const top=v=>F.level(g1,g=>F.tiles(120,(i,u)=>{const w=Math.min(120,F.L-u);g.drawImage(dtRivTx(),0,0,w,12,u,v-6,w,12)})),
  // the pipe railing: a post every 40 px, two pipes
  rail_=(v,gap)=>{const P=[];for(let u=Math.ceil(u0/40)*40;u<=u1;u+=40)if(!gap||u<gap[0]||u>gap[1])P.push([[u-1,v,g1],[u+1,v,g1],[u+1,v,rail],[u-1,v,rail]]);F.polys(P,'#1d2b33');for(const[h,c]of[[rail-10,'#54727c'],[rail,'#7fa3ad']])for(const[a,b]of gap?[[u0,gap[0]],[gap[1],u1]]:[[u0,u1]])if(b>a){F.line([a,v,h-.8],[b,v,h-.8],2.4,'#1a262d').line([a,v,h],[b,v,h],1.5,c)}};
 top(-n*49);if(E.st&&n>0)dtStation(F,q,E.st,0);rail_(-n*49,E.st&&n>0?[E.st.u0,E.st.u1]:null);
 // the rails, and the live one under its board
 for(const v of[-16*n,16*n]){F.wall(v+n*1.4,fl,fl+5,'#4a3c34').strip(v-1.4,v+1.4,fl+5,'#b9b4ae')}F.wall(n*28,fl+1,fl+7,'#7a5a30').strip(n*28-3,n*28+3,fl+7,'#c39a4e');
 for(const T of E.trains)dtTrain(F,T);
 // the near girder with what hangs on it, its top, the near railing
 F.tiles(120,(i,u)=>F.side(dtGirdTx([0,2,5,1,0,5,2,3,0,5,4,2][((i%12)+12)%12]),u,Math.min(120,F.L-u),n*go,g0,g1));for(const s of E.signs)F.side(s.tx,s.u-s.l/2,s.l,n*(go+1.2),s.h0,s.h1);top(n*49);rail_(n*49,E.st&&n<0?[E.st.u0,E.st.u1]:null);if(E.st&&n<0)dtStation(F,q,E.st,0)}
// in a player's opening: the girders' edges and stiffeners, the rails, the train's outline
function dtElBones(F,q,E){const{g0,g1,fl,go,gi}=DTEL,n=F.near,{u0,u1}=F,C='rgba(156,204,216,.95)',L=[];for(let u=Math.ceil(u0/40)*40;u<u1;u+=40)L.push([[u-1,n*go,g0+5],[u+1,n*go,g0+5],[u+1,n*go,g1-5],[u-1,n*go,g1-5]]);F.polys(L,'rgba(120,170,184,.75)');
 F.wall(n*go,g0,g0+5,'rgba(70,116,130,.9)').wall(n*go,g1-5,g1,'rgba(96,146,160,.9)').line([u0,n*go,g1],[u1,n*go,g1],1.4,C).line([u0,n*go,g0],[u1,n*go,g0],1.4,'rgba(16,28,34,.9)');
 F.line([u0,-n*gi,g1],[u1,-n*gi,g1],1.4,C).line([u0,-n*gi,fl],[u1,-n*gi,fl],1.2,'rgba(70,110,122,.8)');for(const v of[-16,16])F.line([u0,v,fl+5],[u1,v,fl+5],2,'rgba(206,204,198,.95)');for(const u of E.bents)if(u>u0-10&&u<u1+10)F.line([u,-n*66,116],[u,n*66,116],3,'rgba(84,132,146,.85)');
 for(const T of E.trains)dtTrainBones(F,T);if(E.st)dtStation(F,q,E.st,1)}
// the light that falls between the ties: slanting bars in a deep shade, whole shade under each girder
function dtElShade(q,w,h){const D='#0a0d20';for(let y=0;y<h;y++){const e=Math.min(1,Math.min(y+1,h-y)/15),a=e*(y<26||y>h-26?1:.9);q.globalAlpha=a;spR(q,D,0,y,w,1)}q.globalAlpha=1;q.globalCompositeOperation='destination-out';
 for(let x=-60;x<w+20;x+=24){const k=.62+.3*pvHash(((x%w)+w)%w,3,71);for(const[o,a]of[[0,.4],[1.5,.5]]){q.fillStyle='rgba(0,0,0,'+(a*k).toFixed(2)+')';q.beginPath();q.moveTo(x+o,h-24);q.lineTo(x+9-o,h-24);q.lineTo(x+9-o+34,24);q.lineTo(x+o+34,24);q.closePath();q.fill()}}q.globalCompositeOperation='source-over'}
// what falls from it lies on the street: pigeon droppings under the girders, drips and puddles, oil, rust round the columns' feet
function dtElDirt(g,D,E){const R=(i,j)=>pvHash(i,j,877),[ax,ay]=D.a;g.save();try{for(let i=0;i<D.L/5.2;i++){const u=R(i,1)*D.L,sd=R(i,2)<.5?-1:1,v=sd*(49+(R(i,3)-.5)*13),k=R(i,4);if(R(Math.floor(u/150),40+sd)>.62)continue;g.fillStyle=k<.72?'rgba(226,224,212,'+(.28+k*.4).toFixed(2)+')':'rgba(122,124,112,.6)';g.fillRect(Math.round(ax+u),Math.round(ay+v),k<.3?3:2,k<.5?2:1.4)}
  for(let i=0;i<26;i++){const u=(i+.2+R(i,11)*.6)/26*D.L,v=(R(i,12)-.5)*78,r=13+R(i,13)*26,x=ax+u,y=ay+v;g.fillStyle='rgba(16,20,34,.42)';g.beginPath();g.ellipse(x,y,r,r*.46,0,0,7);g.ellipse(x+r*.7,y+r*.16,r*.55,r*.27,0,0,7);g.fill();g.fillStyle='rgba(150,180,206,.24)';g.beginPath();g.ellipse(x-r*.12,y-r*.1,r*.62,r*.2,0,0,7);g.fill();g.fillStyle='rgba(235,240,246,.4)';g.fillRect(x-r*.4,y-r*.2,r*.34,1.4)}
  for(let i=0;i<34;i++){const x=ax+R(i,21)*D.L,y=ay+(R(i,22)-.5)*60;g.fillStyle='rgba(12,10,14,.3)';for(let k=0;k<4;k++){g.beginPath();g.ellipse(x+(R(i,k+23)-.5)*22,y+(R(i,k+27)-.5)*9,4+R(i,k+31)*8,2+R(i,k+35)*3,0,0,7);g.fill()}}
  for(const u of E.bents)for(const v of[-58,58]){const x=ax+u,y=ay+v;for(let k=5;k>0;k--){g.fillStyle='rgba(126,66,34,.09)';g.beginPath();g.ellipse(x+3,y+4,10+k*4.4,6+k*2.6,0,0,7);g.fill()}for(let i=0;i<7;i++){g.fillStyle='rgba(112,58,30,.35)';g.fillRect(x-9+R(i+u,3)*18,y+6+R(i+u,4)*4,1.6,6+R(i+u,5)*12)}}}finally{g.restore()}}
// ---- life: pigeons on the girder that fly off, drips, the live rail spitting under the first car, a torn cable that swings and sparks ----
function dtElLive(F,g,t,E){const{g0,g1,fl,go}=DTEL,n=F.near,pr=(u,v,h)=>F.at(u,v,h),me=(typeof PL!='undefined'?PL:[]).filter(p=>p&&!p.dead);
 E.birds.forEach((b,i)=>{if(b.u<F.u0-40||b.u>F.u1+40)return;const x=F.D.a[0]+b.u,d=Math.min(1e9,...me.map(p=>Math.hypot(p.x-x,p.y-F.D.a[1])));if(!b.t&&d<150){b.t=t;b.s=me.length&&me[0].x>x?-1:1;if(typeof sfx=='function'&&i%3==0)sfx('flap',x,F.D.a[1],.4,.4)}else if(b.t&&t-b.t>9&&d>340)b.t=0;
  const k=b.t?t-b.t:0;if(k>2.4)return;const v=n*(b.v+(k?Math.sin(k*5+i)*8:0)),p=pr(b.u+(k?b.s*k*(90+i%4*26):0),v,(b.h||g1)+(k?k*k*34+k*20:0));g.globalAlpha=k?Math.max(0,1-k/2.4):1;dtBird(p[0],p[1]-2-(k?0:Math.sin(t*3.1+i*2.4)>.7?-1:0),1.15,k?(t*9+i*.31)%1:-1);g.globalAlpha=1});
 for(const d of E.drips){if(d.u<F.u0||d.u>F.u1)continue;const T=(t*.62+d.ph)%d.p;if(T<.42){const h=g0*(1-(T/.42)**2),p=pr(d.u,d.v,h);g.fillStyle='rgba(190,220,240,.85)';g.fillRect(p[0]-.6,p[1]-3,1.4,4)}else if(T<.8){const k=(T-.42)/.38,p=pr(d.u,d.v,0);g.strokeStyle='rgba(200,226,244,'+(.55*(1-k)).toFixed(2)+')';g.lineWidth=1;g.beginPath();g.ellipse(p[0],p[1],2+k*8,1+k*3.6,0,0,7);g.stroke()}}
 for(const s of E.sparks){if(s.u<F.u0-60||s.u>F.u1+60)continue;const T=(t+s.ph)%s.p,on=T<.75;let tip=[s.u,n*28,fl+4];
  if(s.cable){const a=Math.sin(t*1.25+s.ph)*.16+Math.sin(t*.53)*.07,l=s.l;tip=[s.u+Math.sin(a)*l,n*(go-3),g0-Math.cos(a)*l];g.strokeStyle='#14141a';g.lineWidth=2.2;g.beginPath();for(let i=0;i<=8;i++){const k=i/8,p=pr(s.u+Math.sin(a)*l*k*k,n*(go-3),g0-Math.cos(a)*l*k);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.stroke();const p=pr(...tip);g.fillStyle='#c87a3a';g.fillRect(p[0]-1,p[1]-2,2,3)}
  if(!on)continue;const p=pr(...tip),fl_=Math.sin(t*70)>-.2?1:.4;g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.75*fl_*(1-T/.75);const im=tpGlowPic('#8ac8ff');g.drawImage(im,p[0]-34,p[1]-34,68,68);g.globalCompositeOperation='source-over';g.globalAlpha=1;
  for(let i=0;i<14;i++){const r=k=>pvHash(i,Math.floor((t+s.ph)/s.p)*7+k,97),b=r(1)*.3,q=T-b;if(q<0||q>.62)continue;const h=Math.max(1,tip[2]+q*(30*r(2)+8)-q*q*330),z=pr(tip[0]+(r(3)-.5)*130*q,tip[1]+(r(4)-.5)*60*q,h);g.fillStyle=i%3?'#ffd98a':'#eaf6ff';g.fillRect(z[0]-1,z[1]-1,2,i%2?3:2)}g.restore()}}
// ---- boards on the girder: the street's name where a street passes under, how high a truck may be, the railway's own ----
const dtClearTx=()=>whTx('dt|clr',216,56,(q,w,h)=>{spR(q,'#15131a',0,0,w,h);spR(q,'#f0c020',3,3,w-6,h-6);q.save();q.beginPath();q.rect(3,3,w-6,h-6);q.clip();for(const x0 of[-10,w-38]){q.fillStyle='#15131a';for(let x=x0;x<x0+60;x+=16){q.beginPath();q.moveTo(x,h);q.lineTo(x+8,h);q.lineTo(x+8+h*.7,0);q.lineTo(x+h*.7,0);q.fill()}}q.restore();spR(q,'#f0c020',38,3,w-76,h-6);kpText(q,'CLEARANCE',w/2,17,w-84,20,'#15131a');kpText(q,'12 FT 6 IN',w/2,39,w-84,22,'#15131a')});
const dtBladeTx=s=>whTx('dt|bl|'+s,s.length*22+24,44,(q,w,h)=>{spR(q,'#15131a',0,0,w,h);spR(q,'#eef0ea',2,2,w-4,h-4);spR(q,'#1c6a40',4,4,w-8,h-8);kpText(q,s,w/2,h/2+1,w-16,30,'#ffffff')});
const dtLineTx=()=>whTx('dt|zta',420,68,(q,w,h)=>{spR(q,'#15131a',0,0,w,h);spR(q,'#e6e0cc',3,3,w-6,h-6);spR(q,'#23405c',6,6,w-12,h-12);kpText(q,'ZOMBVILLE TRANSIT',w/2+24,h/2-8,w-96,30,'#f2eedd');kpText(q,'EL ST  ·  LOOP 7',w/2+24,h/2+17,w-120,18,'#f2c83a');q.fillStyle='#f2c83a';q.beginPath();q.arc(36,h/2,20,0,7);q.fill();kpText(q,'7',36,h/2+1,30,30,'#23405c');for(let i=0;i<10;i++)spR(q,'rgba(120,64,32,.45)',pvHash(i,1,51)*w,pvHash(i,2,51)*h,3,6+pvHash(i,3,51)*18)});
// the railway of the map: from its eldeck pieces (each 200 px of track) and its elpillar ones
function dtElOf(d){const K=k=>d.obj.filter(o=>o.k==k),DK=K('eldeck').sort((a,b)=>a.x-b.x);if(DK.length<2)return[];const y=DK[0].y-42,x0=DK[0].x-100,xe=DK[DK.length-1].x+100,W1=d.w*d.tile,x1=xe>W1-420?W1-266:xe,ax=x0<=0?-40:x0,
  AV=(d.paths||[]).filter(p=>p.p=='road').map(p=>[cmPathSm(p),p.w]).filter(([P])=>Math.abs(P[0][0]-P[P.length-1][0])<20&&P[P.length-1][1]>y+200&&P[0][1]<y-200).map(([P,w])=>[P[0][0],w||112]).sort((a,b)=>a[0]-b[0]);
 const E={bents:K('elpillar').map(o=>o.x-ax).sort((a,b)=>a-b),trains:DK.filter(o=>o.vr>=.5).map((o,i)=>({u:o.x-ax,kind:o.vr>=.8?2:i?1:0})),signs:[],birds:[],drips:[],sparks:[],st:null};
 AV.forEach(([x,w],i)=>{const u=x-ax;E.signs.push({tx:dtClearTx(),u,l:100,h0:131,h1:157},{tx:dtBladeTx('EL ST'),u:u-w/2-34,l:52,h0:110,h1:125});if(i==1||i==4)E.signs.push({tx:dtLineTx(),u:u+w/2+130,l:190,h0:134,h1:165})});
 const H=(i,k)=>pvHash(i,k,443);for(let i=0;i<34;i++){const c=Math.floor(i/4),u=(c+.5+(H(c,1)-.5)*.6)/9*(x1-ax)+(H(i,2)-.5)*70;E.birds.push({u,v:49+(H(i,3)-.5)*5,h:H(i,4)<.2?DTEL.rail:0})}
 for(let i=0;i<22;i++)E.drips.push({u:(i+H(i,5))/22*(x1-ax),v:(H(i,6)-.5)*84,p:1.7+H(i,7)*2.6,ph:H(i,8)*9});
 {const o=K('elstairs')[0];if(o)E.st={u0:o.x-ax-196,u1:o.x-ax+122}}const fr=E.trains.find(t=>t.kind==2);if(fr)E.sparks.push({u:fr.u-62,p:6.4,ph:1.1},{u:fr.u+70,p:9.7,ph:4});E.sparks.push({u:1210-ax,p:5.2,ph:.4,cable:1,l:66},{u:3090-ax,p:7.9,ph:3,cable:1,l:58});
 return[dtDeck({key:'el',a:[ax,y],b:[x1,y],v0:E.st?-108:-68,v1:68,h0:DTEL.h0,h1:DTEL.tr2+8,E,paint:(F,q)=>dtElPaint(F,q,E),bones:(F,q)=>dtElBones(F,q,E),live:(F,q,t)=>dtElLive(F,q,t,E),shade:{v0:-82,v1:52,a:.62,over:.3,len:240,tex:dtElShade},dirt:(g,D)=>dtElDirt(g,D,E)})]}

// ---- the station beside the track, north of it over the plaza's edge: a platform on brackets from the girder, its windscreen with the station's name and old posters, a tin canopy at its
// west half, lamps, a bench. st: {u0, u1} along the deck. mode 1: its bones ----
const dtScreenTx=k=>whTx('dt|ws'+k,120,84,(q,w,h)=>{spR(q,DTS.k,0,0,w,h);spR(q,DTS.m,2,2,w-4,h-4);for(let x=10;x<w-6;x+=9)spR(q,'rgba(12,26,34,.28)',x,3,2,h-6);spR(q,DTS.l,0,0,w,4);spR(q,DTS.l,0,0,4,h);spR(q,DTS.d,0,h-14,w,14);
 if(k==0||k==3){spR(q,'#121118',10,16,w-20,34);spR(q,'#ece8da',12,18,w-24,30);spR(q,'#17161d',13,19,w-26,28);kpText(q,'EL STREET',w/2,33,w-34,20,'#f4f1e4')}
 if(k==1){spR(q,'#e9e2cc',14,12,40,54);spR(q,'#c8392c',14,12,40,15);kpText(q,'STAY',34,20,36,12,'#fff');kpText(q,'INSIDE',34,40,36,11,'#2a2420');spR(q,'#8d8576',20,50,28,2);spR(q,'#8d8576',20,55,22,2);spR(q,'#e4b23a',66,14,38,50);kpText(q,'GO',85,28,34,18,'#2a1c10');kpText(q,'BOBCATS',85,46,34,9,'#2a1c10')}
 if(k==2){spR(q,'#2a5a86',14,12,88,52);spR(q,'#f0d060',18,16,80,18);kpText(q,'GRAND HOTEL',58,25,74,13,'#26364a');spR(q,'#dfe7ec',18,38,80,22);for(let i=0;i<6;i++)spR(q,'#7d95a8',22+i*13,42,8,14);q.save();q.translate(60,44);q.rotate(-.12);kpText(q,'LIES',0,0,60,26,'rgba(210,40,30,.9)','Impact, Arial Black, sans-serif');q.restore()}
 for(let i=0;i<8;i++)spR(q,'rgba(140,72,34,.4)',pvHash(i,k,61)*w,h-16-pvHash(i,k,62)*20,3,14)});
const dtPlatTx=()=>whTx('dt|plat',240,96,(q,w,h)=>{spR(q,'#8d867a',0,0,w,h);for(let x=0;x<w;x+=40)spR(q,'#756e64',x,0,1.6,h);for(let y=0;y<h;y+=32)spR(q,'#756e64',0,y,w,1.4);for(let i=0;i<30;i++)spR(q,i%2?'rgba(40,34,30,.16)':'rgba(255,250,236,.10)',pvHash(i,1,63)*w,pvHash(i,2,63)*h,6+pvHash(i,3,63)*26,3+pvHash(i,4,63)*8);
 // the yellow edge along the track
 spR(q,'#d8ae2a',0,h-12,w,12);for(let x=3;x<w;x+=7)for(const y of[h-9,h-4])spR(q,'#f4d25c',x,y,3,2);for(let i=0;i<9;i++)spR(q,'#e8e4d6',pvHash(i,5,63)*w,pvHash(i,6,63)*(h-20),6,4)});
const dtTinTx=()=>whTx('dt|tin',240,104,(q,w,h)=>{spR(q,'#6b8f86',0,0,w,h);for(let x=0;x<w;x+=8){spR(q,'#83a89e',x,0,2.4,h);spR(q,'#54766e',x+4.6,0,2,h)}spR(q,'#4c6b64',0,h/2-2,w,4);for(let i=0;i<16;i++)spR(q,'rgba(150,80,40,'+(.18+pvHash(i,1,65)*.35).toFixed(2)+')',pvHash(i,2,65)*w,pvHash(i,3,65)*h,8+pvHash(i,4,65)*30,3+pvHash(i,5,65)*9);spR(q,'rgba(20,30,34,.35)',0,0,w,3)});
const dtFasTx=()=>whTx('dt|fas',420,44,(q,w,h)=>{spR(q,'#16242a',0,0,w,h);spR(q,'#24505c',3,3,w-6,h-6);spR(q,'#e9e4d2',40,7,w-80,h-14);spR(q,'#1c3f4a',42,9,w-84,h-18);kpText(q,'EL STREET STATION',w/2,h/2+1,w-110,24,'#f2ecd6');for(const x of[14,w-26])spR(q,'#ffd98a',x,14,12,14);for(let i=0;i<8;i++)spR(q,'rgba(150,80,40,.5)',pvHash(i,1,67)*w,h-12,3,10)});
function dtStation(F,q,st,mode){const u0=st.u0,u1=st.u1,c0=u0+14,c1=Math.min(u1-60,u0+196),n=1;if(u1<F.u0-30||u0>F.u1+30)return;
 if(mode){const C='rgba(156,204,216,.9)';F.line([u0,-104,158],[u1,-104,158],1.3,C).line([u0,-52,158],[u1,-52,158],1.3,'rgba(226,190,80,.85)').line([u0,-104,200],[u1,-104,200],1.3,C);for(const u of[u0,u1])F.line([u,-104,158],[u,-52,158],1.3,C).line([u,-104,158],[u,-104,200],1.3,C);
  F.line([c0,-52,216],[c1,-52,216],1.4,C).line([c0,-108,216],[c1,-108,216],1.4,C).line([c0,-52,216],[c0,-108,216],1.4,C).line([c1,-52,216],[c1,-108,216],1.4,C);return}
 // brackets, the edge beam, the floor
 for(let u=u0+18;u<u1;u+=62)F.box(u-3,u+3,-102,-50,134,150,DTS.l,DTS.d);F.box(u0,u1,-105,-51,149,157,DTS.l,DTS.d);
 F.level(158,g=>{for(let u=u0;u<u1;u+=120){const w=Math.min(120,u1-u);g.drawImage(dtPlatTx(),0,0,w*2,96,u,-101,w,48)}});
 // the windscreen along the back, open where the stairs come up; the railings at its ends
 for(let u=u0,i=0;u<u1-1;u+=60,i++){const w=Math.min(60,u1-u);if(u>u1-52)continue;F.side(dtScreenTx([0,1,3,2][i%4]),u,w,-103,158,200)}for(const u of[u0+1,u1-1])for(const h of[172,186,199])F.line([u,-103,h],[u,-54,h],1.8,'#5f93a0');for(const u of[u1-46,u1-2])F.line([u,-103,158],[u,-103,204],2.4,DTS.l);
 // a bench, a bin, suitcases somebody left, a lamp on its post at each side of the canopy
 F.box(u0+214,u0+250,-99,-91,166,169,'#9a6a3e','#5e3f24').box(u0+214,u0+250,-101,-99,169,182,'#9a6a3e','#6b482a');for(const[u,v,l,w,h,c]of[[u0+206,-72,15,8,12,'#2a4a7a'],[u0+190,-66,13,9,10,'#8a2a2a'],[u0+270,-76,14,8,11,'#5a6a3a']]){F.box(u,u+l,v,v+w,158,158+h,pcSh(c,1.2),c);F.line([u+l*.35,v+w,158+h+2.5],[u+l*.65,v+w,158+h+2.5],1.4,'#16131a')}
 for(const u of[c1+18,u1-20]){F.line([u,-99,158],[u,-99,214],2.6,'#22343c').line([u,-99,214],[u,-86,216],2.2,'#22343c');F.box(u-7,u+7,-88,-84,210,216,'#2c3a40','#ffe2a0')}
 // the canopy on its posts: a tin roof with a gutter down its middle, the name along its front
 for(let u=c0+16;u<c1;u+=56)F.line([u,-80,158],[u,-80,214],3,DTS.d).line([u,-80,196],[u-13,-80,213],1.8,DTS.d).line([u,-80,196],[u+13,-80,213],1.8,DTS.d);F.poly([[c0,-106,204],[c1,-106,204],[c1,-106,216],[c0,-106,216]],'#1a2c32');if(F.cu<c0||F.cu>c1){const u=F.cu<c0?c0:c1;F.poly([[u,-108,206],[u,-52,206],[u,-52,216],[u,-108,216]],F.cu<c0?'#20383f':'#2f5560')}
 F.side(dtFasTx(),c0,c1-c0,-52,205,217);F.level(217,g=>{for(let u=c0;u<c1;u+=120){const w=Math.min(120,c1-u);g.drawImage(dtTinTx(),0,0,w*2,104,u,-108,w,56)}})}

// ---- the stairs from the street up to the platform (elstairs): steel treads between two stringers, pipe railings with mesh, a landing on posts at the top (east), a shut folding gate at the
// foot (west) with its board. Its base line is its south edge, 14 px south of its middle. The station's platform hangs on its top end (dtElOf) ----
const DTST_={s0:-104,s1:92,h:158};
const dtGateTx=()=>whTx('dt|gate',72,120,(q,w,h)=>{q.clearRect(0,0,w,h);q.strokeStyle='#15131a';q.lineWidth=4;const X_=()=>{q.beginPath();for(let x=-20;x<w+20;x+=12){q.moveTo(x,4);q.lineTo(x+40,h-4);q.moveTo(x+40,4);q.lineTo(x,h-4)}q.stroke()};X_();q.strokeStyle='#8d97a0';q.lineWidth=2;X_();spR(q,'#4c565f',0,0,w,5);spR(q,'#4c565f',0,h-6,w,6);for(const x of[0,w-5])spR(q,'#4c565f',x,0,5,h);spR(q,'#15131a',7,34,w-14,40);spR(q,'#e6e0cc',9,36,w-18,36);spR(q,'#b8302a',9,36,w-18,12);kpText(q,'STATION',w/2,43,w-24,10,'#fff');kpText(q,'CLOSED',w/2,60,w-24,15,'#2a2420')});
const dtShutTx=()=>whTx('dt|shut',150,60,(q,w,h)=>{spR(q,'#15131a',0,0,w,h);spR(q,'#efe9d8',3,3,w-6,h-6);spR(q,'#b8302a',3,3,w-6,20);kpText(q,'STATION CLOSED',w/2,14,w-14,15,'#fff');kpText(q,'NO TRAINS',w/2,34,w-24,13,'#2a2420');kpText(q,'GO TO THE STADIUM',w/2,49,w-14,11,'#2a2420')});
const dtBladeS=()=>whTx('dt|elb',168,72,(q,w,h)=>{spR(q,'#10181c',0,0,w,h);spR(q,'#e9e4d2',3,3,w-6,h-6);spR(q,'#1c4f3c',6,6,w-12,h-12);kpText(q,'EL ST',w*.62,h*.36,w*.62,30,'#ffffff');kpText(q,'LOOP TRAINS',w*.62,h*.74,w*.62,14,'#f2c83a');q.fillStyle='#f2c83a';q.beginPath();q.arc(34,h/2,21,0,7);q.fill();kpText(q,'7',34,h/2+1,30,32,'#1c4f3c')});
function dtStairs(v){const K=pvpKit(v,0),{s0,s1,h:H}=DTST_,N=19,run=(s1-s0)/N,rise=H/N,at=s=>(s-s0)/(s1-s0)*H,St='#6f7f86';
 // the far stringer and railing, the treads, the near ones: each in front of the last, whichever side of the piece the viewer is
 const str=t=>{K.rod([s0+2,t,3],[s1+4,t,H-2],3,DTS.d,11);K.rod([s0+2,t,8],[s1+4,t,H+3],3.4,DTS.l,2)},rail=t=>{K.rod([s0+2,t,38],[s1,t,H+36],2.2,DTS.l).rod([s0+2,t,24],[s1,t,H+22],1.6,DTS.m);for(let i=0;i<=6;i++){const s=s0+2+(s1-s0-2)*i/6;K.rod([s,t,at(s)+4],[s,t,at(s)+37],1.8,DTS.m)}};
 for(const s of[60,s1+22])for(const t of[-11,11])K.rod([s,t,0],[s,t,s>90?H-6:at(s)-3],3.4,DTS.m);for(const t of[-11,11])K.rod([60,t,30],[s1+22,t,104],1.8,DTS.d).rod([s1+22,t,30],[60,t,104],1.8,DTS.d);
 for(const s of[60,s1+22])for(const t of[-11,11])K.box(s-6,s+6,t-5,t+5,0,5,'#a8a294','#827c70');K.layer();str(-12.5);rail(-12.5);K.layer();
 for(let i=0;i<N;i++){const s=s0+i*run,h=(i+1)*rise;K.box(s,s+run+1.4,-11.5,11.5,h-2,h,i%2?St:'#77878e',DTS.d).box(s,s+1.6,-11.5,11.5,h,h+.4,'#d2ab2e','#b89024')}
 K.layer();whBox(K,s1,s1+28,-14,14,H-6,H,'#8d867a',DTS.d);for(const t of[-13]){K.rod([s1,t,H+36],[s1+27,t,H+36],2.2,DTS.l).rod([s1,t,H+22],[s1+27,t,H+22],1.6,DTS.m);for(const s of[s1+1,s1+14,s1+27])K.rod([s,t,H],[s,t,H+36],1.8,DTS.m)}K.rod([s1+27,-13,H+36],[s1+27,13,H+36],2.2,DTS.l).rod([s1+27,-13,H+22],[s1+27,13,H+22],1.6,DTS.m);
 K.layer();str(12.5);rail(12.5);
 // the gate across the foot, its posts with green globes, the boards
 K.layer();for(const t of[-13.5,13.5])K.box(s0-5,s0-1,t-2.2,t+2.2,0,84,DTS.l,DTS.d);{const tx=dtGateTx(),{W3,V3}=K.Fr;for(const d of[-1,1])K.F.push({P:[W3(s0-3+d*.4,-12,2),W3(s0-3+d*.4,12,2),W3(s0-3+d*.4,12,58),W3(s0-3+d*.4,-12,58)],n:V3(d,0,0),col:'rgba(0,0,0,0)',bare:1,tex:tx,O:W3(s0-3+d*.4,-12,58),Ua:V3(0,24/72,0),Va:[0,0,-56/120]})}
 K.layer();for(const t of[-13.5,13.5]){K.cylAt(s0-3,t,3,84,87,DTS.d,DTS.k,8);spLump(K,s0-3,t,6.4,11,3,()=>'#7fe0a4',[[0,.5],[.3,1],[.7,1],[1,.5]])}
 const G=K.F.splice(0);for(const f of G)if(f.col==='#7fe0a4'&&!f._up){f._up=1;f.P=f.P.map(p=>[p[0],p[1],p[2]+86])}K.F.push(...G);
 K.layer();twPlate(K,dtShutTx(),s0+14,s0+64,14.2,14,38,'#8a9098');twPlate(K,dtBladeS(),s0-58,s0-6,13.5,60,82,null,1);K.rod([s0-58,13.5,83],[s0-3,13.5,83],1.8,DTS.m);
 const M=K.done(H+37);return tpLit(M,K,[[s0-3,-13.5,92,'#a8ffc8',20],[s0-3,13.5,92,'#a8ffc8',20]])}
spReg('elstairs',{n:'Stairs to an elevated station (shut)',cat:'street',m:dtStairs,d:14,w:236,h:170,c:[222,28]});
CMFTB.elstairs={bs:[[-109,-28,12,0],[54,-30,66,2],[108,-30,120,2]],s:1};

// ---- a pair of columns (elpillar: its base line is the foot of the south one, the other stands across the roadway): riveted steel on concrete, striped against trucks, knee braces up to the cross girder ----
const DTPIL=58;
const dtColTx=k=>whTx('dt|col'+k,28,206,(q,w,h)=>{const R=(i,j)=>pvHash(i+k*13,j,961);spR(q,DTS.m,0,0,w,h);spR(q,DTS.l,0,0,7,h);spR(q,DTS.h,0,0,1.6,h);spR(q,pcSh(DTS.d,.8),9,0,10,h);spR(q,DTS.l,21,0,7,h);spR(q,DTS.d,26,0,2,h);for(let y=5;y<h;y+=9)for(const x of[3,23]){spR(q,DTS.k,x+.8,y+.8,2,2);spR(q,DTS.h,x,y,1.8,1.8)}
 for(let y=16;y<h-60;y+=26){q.strokeStyle=DTS.l;q.lineWidth=2.4;q.beginPath();q.moveTo(8,y);q.lineTo(20,y+13);q.moveTo(20,y);q.lineTo(8,y+13);q.stroke()}
 // yellow and black to the height of a truck's bumper, scraped
 const y0=h-54;spR(q,'#e0b020',0,y0,w,54);q.save();q.beginPath();q.rect(0,y0,w,54);q.clip();q.fillStyle='#17151b';for(let y=y0-30;y<h+30;y+=20){q.beginPath();q.moveTo(0,y+22);q.lineTo(w,y);q.lineTo(w,y+10);q.lineTo(0,y+32);q.fill()}q.restore();for(let i=0;i<7;i++)spR(q,'rgba(120,62,30,.7)',R(i,1)*w,y0+R(i,2)*50,3+R(i,3)*8,2+R(i,4)*4);
 for(let i=0;i<9;i++){const x=R(i,5)*w,y=R(i,6)*(h-70),l=6+R(i,7)*22;for(let j=0;j<l;j+=3)spR(q,'rgba(140,72,34,'+(.5*(1-j/l)).toFixed(2)+')',x,y+j,2.4,3)}
 if(k==1){spR(q,'#efe9d6',3,96,21,27);spR(q,'#b8302a',5,98,17,5);spR(q,'#8a8478',5,106,17,8);spR(q,'#8a8478',5,116,12,2)}if(k==2){spR(q,'#e8d25a',2,104,24,17);spPix(q,'LOST',5,107,'#2a2420',1);spPix(q,'DOG',7,114,'#2a2420',1)}});
function dtColumn(v,side){const K=pvpKit(v,0),k=Math.abs(Math.round(v.x*7+side*3))%3,tx=dtColTx(k),tb=dtColTx(0);
 K.box(-11,11,-10,10,0,8,'#a8a294','#827c70').layer().box(-8.6,8.6,-8.6,8.6,8,10.4,DTS.d,DTS.k);for(const s of[-6.8,6.8])for(const t of[-6.8,6.8])K.cylAt(s,t,1.1,10.4,12,'#9ab0b6',DTS.k,6);K.layer();
 whBox(K,-7,7,-7,7,10,108,DTS.l,DTS.d,{nt:tb,pt:tx,s0:tb,s1:tb});K.layer();
 // the braces: in to the cross girder, and along to the girder overhead
 const i=side>0?-1:1;K.rod([0,i*7,80],[0,i*30,107],3.6,DTS.l).rod([-7,0,84],[-26,0,107],3.2,DTS.l).rod([7,0,84],[26,0,107],3.2,DTS.l);K.layer().box(-9,9,-9,9,104,108,DTS.l,DTS.d);return K.done(108)}
s3Own('downtown',{elpillar:[v=>{const at=t=>({...v,x:v.x-Math.sin(v.a)*t,y:v.y+Math.cos(v.a)*t}),M=dtColumn(at(DTPIL),1);M.also=[dtColumn(at(-DTPIL),-1)];return M},DTPIL+10,{bs:[[-10,-20,10,0],[-10,-20-DTPIL*2,10,-DTPIL*2]]}],
 // (the track itself is one long deck, below: the 200 px pieces only place it)
 eldeck:[v=>{const K=pvpKit(v,0),M=K.done(1);M.bb=[v.x-2,v.y-2,v.x+2,v.y+2];M.ov=1;M.shadow=()=>{};M.draw=()=>{};return M},42]});
PVVPM[DTID].eldeck.hung=1;   // (its flat picture overhead is left out: kit-effects.js, cmFxData)

// ================= what is overhead: the map's decks (and Downtown's tall buildings) in the view =================
// DTDECKS[map id] = d (the map) => its decks, made once a map
const DTDECKS={[DTID]:dtElOf};
function dtDecks(d){if(!d||!d.pv||!DTDECKS[d.id]||typeof document=='undefined')return null;try{return DTDECKS[d.id](d)}catch(e){return null}}
{const m0=pvMake;pvMake=function(d){const V=m0(d);if(V&&DTDECKS[d.id])V.DK=dtDecks(d);if(V&&d.id===DTID&&typeof document!='undefined'&&V.PP)try{dtView(V,d)}catch(e){V.TB=[]}return V}
const b0=pvBake;pvBake=function(g,d){b0(g,d);const L=d.pv&&DTDECKS[d.id]?dtDecks(d):null;for(const D of L||[])try{if(D.dirt)D.dirt(g,D);dtDeckShade(D,g,1)}catch(e){}}
// the shade, over the people in it, comes first of all that is drawn over them
const d0=pvDraw;pvDraw=function(){const V=HS&&HS.PV;if(V&&V.DK&&X&&X.save)for(const D of V.DK)try{dtDeckShade(D,X,0)}catch(e){}d0()}
}
// a lamp under a deck shines on the street, not through the deck: the glow at its lens (tall-pieces.js dpGlow), drawn last of all, is left out there
{const g0=dpGlow;dpGlow=function(){const V=HS&&HS.PV;if(!V||!V.DK||!V.DK.length||!V.PP)return g0();if(!V.PPg)V.PPg=V.PP.filter(m=>!(m.v3&&m.v3.lamps&&V.DK.some(D=>{const x=m.cx-D.a[0],y=m.cy-D.a[1],u=x*D.f[0]+y*D.f[1],v=x*D.n[0]+y*D.n[1];return u>0&&u<D.L&&v>D.v0-46&&v<D.v1+4})));const P0=V.PP;V.PP=V.PPg;try{g0()}finally{V.PP=P0}}}

// ================= the sun is up in the east =================
// (The models' sun stands low in the west: Dave's House, late afternoon. Downtown wakes at sunrise: its shadows fall west and its east walls are the bright ones)
const dtSun=()=>typeof PVMD!='undefined'&&!!PVMD&&PVMD.id===DTID;
{const c0=cmPaint;cmPaint=function(g,d){const k=PVSK[0];if(d&&d.id===DTID&&d.pv&&CMGP)PVSK[0]=-Math.abs(k);try{return c0(g,d)}finally{PVSK[0]=k}}
const l0=pvLit;pvLit=function(nx,ny){return l0(dtSun()?-nx:nx,ny)}
const n0=csNow,SC=new Map();csNow=function(){const S=n0();if(!S||S.dn||!dtOn())return S;let q=SC.get(S);if(!q){const u=S.u||CSU;SC.set(S,q={...S,u:[-Math.abs(u[0]),u[1]]})}return q}}

// ================= tall buildings =================
// The map's solid buildings (its 'roof' areas; smaller ones laid over a big one are its upper storeys, set back) stand as high as a city's: walls of windows that catch the low sun,
// ledges, roofs with what stands on them. Their street walls are drawn before the people (they only ever cover their own ground), the rest over everybody, with an opening for whoever is
// behind (dtOpen). Drawn from their geometry each frame, only what is on the screen.
// A face's pen: S (south), W, E. q its line on the ground, w runs along it. box(w0, w1, h0, h1) puts a rectangle into the path; fill(colour) paints them all
function dtPen(g,c,Z,ax,q){const V0=cam.x-4,V1=cam.x+W+4,U0=cam.y-4,U1=cam.y+pvViewH()+4,sc=h=>1/(1-h/Z),S=ax=='S'||ax=='N';let n=0;
 const P=(w,h)=>{const s=sc(h);return S?[c.x+(w-c.x)*s,c.y+(q-c.y)*s]:[c.x+(q-c.x)*s,c.y+(w-c.y)*s]};
 const pen={ax,q,P,sc,V:[V0,U0,V1,U1],
  // the stretch of it on the screen between two heights
  span:(w0,w1,h0,h1)=>{const a=sc(h0),b=sc(h1);if(S)return[Math.max(w0,Math.min(c.x+(V0-c.x)/a,c.x+(V0-c.x)/b)),Math.min(w1,Math.max(c.x+(V1-c.x)/a,c.x+(V1-c.x)/b))];return[Math.max(w0,Math.min(c.y+(U0-c.y)/a,c.y+(U0-c.y)/b)),Math.min(w1,Math.max(c.y+(U1-c.y)/a,c.y+(U1-c.y)/b))]},
  // is a height band of it on the screen at all
  seen:(h0,h1)=>{const a=P(0,h0),b=P(0,h1);return S?!(Math.max(a[1],b[1])<U0||Math.min(a[1],b[1])>U1):!(Math.max(a[0],b[0])<V0||Math.min(a[0],b[0])>V1)},
  begin:()=>{g.beginPath();n=0;return pen},box:(w0,w1,h0,h1)=>{const s0=sc(h0),s1=sc(h1);if(S){const y0=c.y+(q-c.y)*s0,y1=c.y+(q-c.y)*s1;g.moveTo(c.x+(w0-c.x)*s0,y0);g.lineTo(c.x+(w1-c.x)*s0,y0);g.lineTo(c.x+(w1-c.x)*s1,y1);g.lineTo(c.x+(w0-c.x)*s1,y1)}
   else{const x0=c.x+(q-c.x)*s0,x1=c.x+(q-c.x)*s1;g.moveTo(x0,c.y+(w0-c.y)*s0);g.lineTo(x0,c.y+(w1-c.y)*s0);g.lineTo(x1,c.y+(w1-c.y)*s1);g.lineTo(x1,c.y+(w0-c.y)*s1)}g.closePath();n++;return pen},
  fill:col=>{if(n){g.fillStyle=col;g.fill()}return pen},one:(w0,w1,h0,h1,col)=>pen.begin().box(w0,w1,h0,h1).fill(col),
  // a picture upright on it (tw px of it along l units from w0)
  pic:(tex,w0,l,h0,h1)=>{const N=Math.max(1,Math.ceil((h1-h0)/9)),tw=tex.width,th=tex.height,m=w0+l/2,sg=ax=='E'?-1:1;for(let i=0;i<N;i++){const a=h0+(h1-h0)*i/N,b=h0+(h1-h0)*(i+1)/N,A=P(m,a),B=P(m,b),k=(sc(a)+sc(b))/2*l/2+.3,r1=th*(1-i/N),rh=th/N,ex=S?k*sg:0,ey=S?0:k*sg;
   g.save();g.transform(2*ex/tw,2*ey/tw,(A[0]-B[0])/rh,(A[1]-B[1])/rh,B[0]-ex,B[1]-ey);g.drawImage(tex,0,r1-rh,tw,rh,0,-.35,tw,rh+.7);g.restore()}return pen}};return pen}
// a level picture at a height (px of the map); a box on a roof
function dtLevel(g,c,Z,h,fn){const s=1/(1-h/Z);g.save();try{g.transform(s,0,0,s,c.x*(1-s),c.y*(1-s));fn(g)}finally{g.restore()}}
function dtRBox(g,c,Z,x0,y0,x1,y1,h0,h1,top,side){const s0=1/(1-h0/Z),s1=1/(1-h1/Z),X=(x,s)=>c.x+(x-c.x)*s,Y=(y,s)=>c.y+(y-c.y)*s,q=(P,col)=>{g.fillStyle=col;g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()};
 if(X(x1,s1)<cam.x-20||X(x0,s1)>cam.x+W+20&&X(x0,s0)>cam.x+W+20||Y(y1,s0)<cam.y-20)return;
 const y=c.y>y1?y1:c.y<y0?y0:null,x=c.x<x0?x0:c.x>x1?x1:null;if(y!=null)q([[X(x0,s0),Y(y,s0)],[X(x1,s0),Y(y,s0)],[X(x1,s1),Y(y,s1)],[X(x0,s1),Y(y,s1)]],side);
 if(x!=null)q([[X(x,s0),Y(y0,s0)],[X(x,s0),Y(y1,s0)],[X(x,s1),Y(y1,s1)],[X(x,s1),Y(y0,s1)]],dtMul(side,x==x1?1.14:.78));q([[X(x0,s1),Y(y0,s1)],[X(x1,s1),Y(y0,s1)],[X(x1,s1),Y(y1,s1)],[X(x0,s1),Y(y1,s1)]],top)}
// how a window looks by which way it faces: how many are lit or dark, the glass from low to high, what the sun puts on it
const DTGL={S:{sky:['#1e3a58','#2c557c','#3f74a2','#5d95bf'],sun:'#ffd9a4',hot:'#fff3d6',wide:74},E:{sky:['#a85f2e','#d3853f','#f0ac5c','#ffd08a'],sun:'#fff0c8',hot:'#fffdf2',wide:120},W:{sky:['#142538','#1c344e','#284766','#36597a'],sun:null}};
// a wall of glass: floors of fh, panes of pw between thin bars, a heavier pier every so many; k: {frame, pier, slab, lit}
function dtGlassWall(pen,m,k,c){const{w0,w1,h0,h1}=m,ax=pen.ax,G=DTGL[ax]||DTGL.S,fh=k.fh||26,pw=k.pw||19.5,L=ax=='E'?1.1:ax=='W'?.7:.94,[a,b]=pen.span(w0,w1,h0,h1);if(b<=a)return;pen.one(a,b,h0,h1,dtMul(k.frame,L));
 const pa=k.pa||5.5,pb=k.pb||1,hw=k.hw||3.4,n=Math.round((w1-w0)/pw),pw_=(w1-w0)/n,i0=Math.max(0,Math.floor((a-w0)/pw_)),i1=Math.min(n,Math.ceil((b-w0)/pw_)),F=Math.max(1,Math.round((h1-h0-(k.base||0)-8)/fh)),fh_=(h1-h0-(k.base||0)-8)/F,b0=h0+(k.base||0);
 // which look each pane has, once
 const key=ax+n+'x'+F;if(!m.cls||m.clk!==key){m.clk=key;m.cls=new Uint8Array(n*F);for(let f=0;f<F;f++)for(let i=0;i<n;i++){const r=pvHash(i+Math.round(w0),f+Math.round(pen.q),k.seed||5),u=(f+.5)/F+(pvHash(i>>1,f,9)-.5)*.34;m.cls[f*n+i]=r<(k.lit||.05)?4:r>.965?5:Math.max(0,Math.min(3,Math.floor(u*4)))}}
 const vis=[];for(let f=0;f<F;f++){const h=b0+f*fh_;if(pen.seen(h,h+fh_))vis.push(f)}if(!vis.length)return;
 for(let q=0;q<6;q++){pen.begin();for(const f of vis){const h=b0+f*fh_;for(let i=i0;i<i1;i++)if(m.cls[f*n+i]==q)pen.box(w0+i*pw_+1.3,w0+(i+1)*pw_-1.3,h+pa,h+fh_-pb)}pen.fill(q<4?G.sky[q]:q==4?'#ffe2a0':'#0e141d')}
 // the sun on the glass: a slanting band that slides along as the viewer goes by
 if(G.sun){const at=ax=='S'?c.x+210:c.y-420;for(const[wd,col,al]of[[G.wide,G.sun,.72],[G.wide*.34,G.hot,.9]]){pen.begin();for(const f of vis){const h=b0+f*fh_,m0=at+(f-F/2)*15;for(let i=i0;i<i1;i++){const x=w0+(i+.5)*pw_;if(Math.abs(x-m0)<wd&&m.cls[f*n+i]!=5)pen.box(w0+i*pw_+1.3,w0+(i+1)*pw_-1.3,h+pa,h+fh_-pb)}}const g=k.g,g0=g.globalAlpha;g.globalAlpha=g0*al;pen.fill(col);g.globalAlpha=g0}}
 // the floors' edges, the piers, the top
 pen.begin();for(const f of vis){const h=b0+f*fh_;pen.box(a,b,h,h+1.6)}pen.fill(dtMul(k.slab,L*1.1));
 if(k.pier){const N=Math.max(1,Math.round((w1-w0)/k.bay)),st=(w1-w0)/N;pen.begin();for(let i=0;i<=N;i++){const x=w0+i*st;if(x<a-hw-4||x>b+hw+4)continue;pen.box(Math.max(w0,x-hw),Math.min(w1,x+hw),h0,h1)}pen.fill(dtMul(k.pier,L));pen.begin();for(let i=0;i<=N;i++){const x=w0+i*st;if(x<a-hw-4||x>b+hw+4)continue;pen.box(Math.max(w0,x-hw),Math.max(w0,x-hw*.45),h0,h1)}pen.fill(dtMul(k.pier,L*1.22))}
 if(k.base){pen.one(a,b,h0,b0,dtMul(k.pier||k.frame,L*.94));pen.begin();const N=Math.max(1,Math.round((w1-w0)/k.bay)),st=(w1-w0)/N;for(let i=0;i<N;i++){const x=w0+i*st;if(x+st<a||x>b)continue;pen.box(x+8,x+st-8,h0+4,b0-9)}pen.fill('#101a26');pen.one(a,b,b0-6,b0-3,dtMul(k.pier||k.frame,L*1.2))}
 pen.one(a,b,h1-8,h1,dtMul(k.pier||k.slab,L*1.05)).one(a,b,h1-9.5,h1-8,'rgba(10,14,22,.5)')}
// a wall of brick or stone with windows cut in it: k {col, trim, fh, pitch, ww, wh, sill (their height above the floor), base (a taller ground floor), lit, board (share boarded up), ac (share with an air conditioner), course (brick lines)}
function dtMason(pen,m,k,c){const{w0,w1,h0,h1}=m,ax=pen.ax,L=ax=='E'?1.12:ax=='W'?.74:.95,[a,b]=pen.span(w0,w1,h0,h1);if(b<=a)return;pen.one(a,b,h0,h1,dtMul(k.col,L));const g=k.g;
 if(k.course){pen.begin();for(let h=h0+k.course;h<h1-6;h+=k.course)if(pen.seen(h,h+1))pen.box(a,b,h,h+.8);pen.fill('rgba(236,214,190,.13)');pen.begin();for(let r=0,h=h0;h<h1-8;h+=k.course,r++){if(!pen.seen(h,h+k.course))continue;for(let j=Math.floor(a/22);j*22<b;j++)if(pvHash(j,r,k.seed||3)<.13)pen.box(Math.max(a,j*22+(r%2)*11),Math.min(b,j*22+(r%2)*11+11),h,h+k.course)}pen.fill('rgba(30,14,10,.16)')}
 const bs=k.base||0,F=Math.max(1,Math.round((h1-h0-bs-10)/k.fh)),fh=(h1-h0-bs-10)/F,N=Math.max(1,Math.round((w1-w0-10)/k.pitch)),st=(w1-w0)/N,cl_=(f,i)=>{const r=pvHash(i*3+Math.round(w0),f*7+Math.round(pen.q),k.seed||7);return r<(k.lit||.12)?3:r>1-(k.board||0)?4:r<.5?0:r<.8?1:2},vis=[];
 for(let f=0;f<F;f++){const h=h0+bs+f*fh;if(pen.seen(h,h+fh))vis.push(f)}const each=fn=>{for(const f of vis)for(let i=Math.max(0,Math.floor((a-w0)/st)-1);i<Math.min(N,Math.ceil((b-w0)/st)+1);i++)fn(w0+(i+.5)*st,h0+bs+f*fh+k.sill,f,i)};
 pen.begin();each((x,h)=>pen.box(x-k.ww/2-2.2,x+k.ww/2+2.2,h-1.6,h+k.wh+2.2));pen.fill(dtMul(k.trim,L));
 const GC=ax=='E'?['#7a4a30','#c97f3e','#f2b264']:ax=='W'?['#101a28','#182a40','#25405c']:['#14243a','#24435f','#3f6d92'];for(let q=0;q<5;q++){pen.begin();each((x,h,f,i)=>{if(cl_(f,i)==q)pen.box(x-k.ww/2,x+k.ww/2,h,h+k.wh)});pen.fill(q<3?GC[q]:q==3?'#ffd98c':'#6a5236')}
 pen.begin();each((x,h,f,i)=>{if(cl_(f,i)!=4)pen.box(x-.7,x+.7,h,h+k.wh).box(x-k.ww/2,x+k.ww/2,h+k.wh*.5,h+k.wh*.5+1.2)});pen.fill(dtMul(k.trim,L*.8));pen.begin();each((x,h)=>pen.box(x-k.ww/2-3.4,x+k.ww/2+3.4,h-3.6,h-1.4));pen.fill(dtMul(k.trim,L*1.16));
 if(k.board){pen.begin();each((x,h,f,i)=>{if(cl_(f,i)==4)for(let j=0;j<3;j++)pen.box(x-k.ww/2,x+k.ww/2,h+1+j*k.wh/3,h+(j+1)*k.wh/3-1)});pen.fill('#8d6d46')}
 if(k.ac){pen.begin();each((x,h,f,i)=>{if(pvHash(i,f,31)<k.ac)pen.box(x-k.ww*.4,x+k.ww*.4,h-1,h+7)});pen.fill('#c9cdd2');pen.begin();each((x,h,f,i)=>{if(pvHash(i,f,31)<k.ac)pen.box(x-k.ww*.32,x+k.ww*.32,h+1,h+5)});pen.fill('#7d848e')}
 // the cornice
 pen.one(a,b,h1-10,h1,dtMul(k.trim,L)).one(a,b,h1-11.6,h1-10,'rgba(16,10,10,.42)').one(a,b,h1-2.4,h1,dtMul(k.trim,L*1.2));if(k.dent){pen.begin();for(let x=Math.ceil(a/9)*9;x<b;x+=9)pen.box(x,x+4,h1-9,h1-5);pen.fill('rgba(30,18,14,.4)')}
 if(bs)pen.one(a,b,h0+bs-4,h0+bs,dtMul(k.trim,L*1.02)).one(a,b,h0+bs-5.4,h0+bs-4,'rgba(16,10,10,.4)')}

// ---- which building looks how (by the id of its base in the map file): h the tops of its storeys that are set back, wall(pen, m, tier, k) its walls, roof {c: the membrane, trim: its edge, ph: the parapet} ----
const dtSignTx=(t,w,h,bg,fg,o)=>whTx('dt|sg|'+t+w+bg,w,h,(q,W_,H_)=>{o=o||{};spR(q,'#14121a',0,0,W_,H_);spR(q,bg,3,3,W_-6,H_-6);if(o.edge){q.strokeStyle=o.edge;q.lineWidth=3;q.strokeRect(7,7,W_-14,H_-14)}kpText(q,t,W_/2,H_/2+1,W_-28,H_*(o.k||.7),fg,o.f||null,o.sh||null)});
const DTGW={frame:'#2a4058',pier:'#cfd8de',slab:'#7f97ad',bay:97.5,fh:26,pw:19.5,lit:.045,seed:5},DTBK={frame:'#33291f',pier:'#cdbf9f',slab:'#a3906d',bay:52,hw:11,fh:30,pw:13,lit:.06,seed:11,pa:6,pb:2},DTHS={frame:'#d3dbe1',pier:'#eef2f5',slab:'#aeb9c2',bay:120,hw:8,fh:33,pw:20,lit:.16,seed:17,pa:12,pb:4};
const DTB={
 a193:{h:[250,390,500],wall:(p,m,t,k)=>dtGlassWall(p,m,{...k,...DTGW,base:t?0:56},k.c),roof:{c:'#56687c',trim:'#cfd8de',ph:12},pad:2},
 a278:{h:[210,330,430,500],wall:(p,m,t,k)=>{dtGlassWall(p,m,{...k,...DTBK,base:t?0:62},k.c);if(t==0&&p.ax=='S')p.pic(dtSignTx('FIRST BANK OF ZOMBVILLE',620,64,'#3a3022','#e8cf8a',{edge:'#a8894a',k:.62}),705,310,66,92)},roof:{c:'#6f675a',trim:'#d6c8a8',ph:12}},
 a102:{h:[300],wall:(p,m,t,k)=>{m.hs=m.hs||{...m,h0:p.ax=='W'?100:130,cls:null};dtGlassWall(p,m.hs,{...k,...DTHS},k.c);if(p.ax=='W'){p.pic(dtSignTx('ZOMBVILLE GENERAL HOSPITAL',760,64,'#f1f4f6','#20407a',{k:.66}),880,420,214,250);p.pic(dtCrossTx(),1330,96,190,286);dtSheets(p,[[700,'HELP',150],[1420,'ALIVE 4TH FL',146],[1560,'SEND FOOD',182]])}},roof:{c:'#8a9097',trim:'#e6ebee',ph:12}},
 a103:{h:[130],wall:(p,m,t,k)=>{const[a,b]=p.span(m.w0,m.w1,100,130);if(b>a){p.one(a,b,p.ax=='W'?100:0,130,dtMul('#dfe3e4',p.ax=='W'?.8:.95)).one(a,b,104,112,dtMul('#c8322a',p.ax=='W'?.9:1));if(p.ax=='W')p.pic(dtSignTx('EMERGENCY',300,60,'#c8322a','#ffffff',{k:.78}),1900,150,101,129)}},roof:{c:'#b9b4a8',trim:'#e6e6e2',ph:9},cross:1},
 a104:{h:[230],wall:(p,m,t,k)=>{dtMason(p,{...m,h0:p.ax=='W'?100:0},{...k,col:'#aeb4b3',trim:'#7e8788',fh:32,pitch:44,ww:22,wh:16,sill:9,lit:.07,board:.34,seed:23},k.c);if(p.ax=='W'){p.pic(dtSignTx('QUARANTINE WING',520,60,'#e0b020','#17151b',{k:.72}),2330,280,118,146);p.pic(dtSignTx('KEEP OUT',300,60,'#e0b020','#17151b',{k:.74}),2960,150,118,146);dtPortal(p)}},roof:{c:'#a7a49b',trim:'#c4c8c8',ph:9}},
 a105:{h:[150],wall:(p,m,t,k)=>dtDecksWall(p,m,k),roof:{c:'#7d7f84',trim:'#a9aba9',ph:12},cars:1},
 a453:{h:[164],wall:(p,m,t,k)=>dtMason(p,m,{...k,col:'#7e3f33',trim:'#dfd2b2',fh:33,pitch:36,ww:15,wh:19,sill:7,base:58,lit:.22,course:7,dent:1,seed:31},k.c),roof:{c:'#5e4a45',trim:'#dfd2b2',ph:9}},
 a731:{h:[152],wall:(p,m,t,k)=>{dtMason(p,m,{...k,col:'#83492f',trim:'#c4ae88',fh:36,pitch:44,ww:16,wh:20,sill:8,lit:.1,board:.14,ac:.3,course:7,seed:37},k.c);dtEscape(p,m,k)},roof:{c:'#6b5344',trim:'#b9785c',ph:8}},
 a1069:{h:[160],wall:(p,m,t,k)=>{dtGlassWall(p,m,{...k,frame:'#8b939c',pier:'#aab2ba',slab:'#c8ced4',bay:96,hw:12,fh:36,pw:24,lit:.12,seed:41,pa:12,pb:6,base:p.ax=='S'?100:44},k.c);if(p.ax!='S')p.pic(dtSixTx(),(m.w0+m.w1)/2-36,72,96,160)},roof:{c:'#85868a',trim:'#c6ccd2',ph:9}}};
const DTROW=['#7a4636','#8a5a40','#6e5148','#84503c','#74564a'];
function dtCrossTx(){return whTx('dt|cross',96,96,(q,w,h)=>{spR(q,'#f4f6f7',0,0,w,h);spR(q,'#c8322a',36,10,24,76);spR(q,'#c8322a',10,36,76,24);spR(q,'#e8584e',36,10,5,76);q.strokeStyle='#b9c2c8';q.lineWidth=3;q.strokeRect(1.5,1.5,w-3,h-3)})}
function dtSixTx(){return whTx('dt|six',144,128,(q,w,h)=>{spR(q,'#10131c',0,0,w,h);spR(q,'#22407a',4,4,w-8,h-8);q.fillStyle='#f0f4f8';q.beginPath();q.arc(w/2,h*.44,42,0,7);q.fill();kpText(q,'6',w/2,h*.46,70,74,'#c8322a','Arial Black, Arial, sans-serif');spR(q,'#c8322a',4,h-30,w-8,26);kpText(q,'NEWS',w/2,h-16,w-20,22,'#fff')})}
// bed sheets hung from windows, words on them
function dtSheets(p,L){for(const[y,t,h]of L)p.pic(whTx('dt|sheet|'+t,t.length*15+30,56,(q,w,H_)=>{spR(q,'#e9e6da',0,2,w,H_-6);spR(q,'#cfcabb',0,H_-12,w,6);for(let x=0;x<w;x+=17)spR(q,'rgba(120,112,96,.18)',x,4,3,H_-10);kpText(q,t,w/2,H_/2,w-14,30,'#a8241c','Impact, Arial Black, sans-serif');q.fillStyle='#e9e6da';q.fillRect(6,0,4,4);q.fillRect(w-10,0,4,4)}),y,t.length*7.5+15,h-26,h)}
// where the railway runs into the hospital's wall: a square mouth with a concrete rim, striped, dark inside with two tail lights far in
function dtPortal(p){const D=HS.PV&&HS.PV.DK&&HS.PV.DK[0],y=D?D.a[1]:2800;p.one(y-70,y+70,112,236,dtMul('#8d8a80',.8)).one(y-62,y+62,118,230,'#14141a').one(y-62,y+62,222,230,'#e0b020');p.begin();for(let k=y-62;k<y+60;k+=16)p.box(k,k+8,222,230);p.fill('#17151b');p.one(y-30,y-24,176,182,'#d8322a').one(y+24,y+30,176,182,'#d8322a').one(y-56,y+56,150,152,'#3a3d44')}
// the parking garage: open decks one over the other, cars standing in the dark between them
function dtDecksWall(p,m,k){const L=p.ax=='W'?.78:.96,[a,b]=p.span(m.w0,m.w1,m.h0,m.h1);if(b<=a)return;const c='#a3a49f',h0=p.ax=='W'?100:0;p.one(a,b,h0,m.h1,dtMul(c,L));for(const h of p.ax=='W'?[110]:[8,60,110]){p.one(a,b,h,h+24,'#15151b');p.begin();for(let w=Math.floor(a/54)*54;w<b;w+=54)if(pvHash(w,h,3)<.62)p.box(w+8,w+44,h,h+13).box(w+16,w+36,h+13,h+20);p.fill('#33363f');p.begin();for(let w=Math.floor(a/54)*54;w<b;w+=54)if(pvHash(w,h,3)<.62)p.box(w+9,w+12,h+6,h+9).box(w+40,w+43,h+6,h+9);p.fill('#8a2a22');p.begin();for(let w=Math.floor(a/108)*108;w<b;w+=108)p.box(w-5,w+5,h,h+24);p.fill(dtMul(c,L*.86));p.one(a,b,h+24,h+27,dtMul(c,L*1.14))}p.pic(dtSignTx('P',64,64,'#1f56b0','#ffffff',{k:.86}),m.w0+60,34,112,146)}
// a fire escape down a wall: landings, their railings, a flight of steps from each to the next, the last ladder drawn up
function dtEscape(p,m,k){const{c}=k,g=k.g,Z=k.Z,S=p.ax=='S',sg=p.ax=='S'?1:p.ax=='E'?1:-1,q=p.q,pr=(w,o,h)=>{const s=1/(1-h/Z);return S?[c.x+(w-c.x)*s,c.y+(q+o*sg-c.y)*s]:[c.x+(q+o*sg-c.x)*s,c.y+(w-c.y)*s]},ln=(A,B,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(...pr(...A));g.lineTo(...pr(...B));g.stroke()},po=(P,col)=>{g.fillStyle=col;g.beginPath();P.forEach((r,i)=>{const z=pr(...r);i?g.lineTo(z[0],z[1]):g.moveTo(z[0],z[1])});g.closePath();g.fill()};
 for(const w0 of S?[m.w0+40,m.w1-104]:[m.w0+70,m.w1-150]){const w1=w0+64;for(let f=1;f<4;f++){const h=f*38+4;po([[w0,0,h],[w1,0,h],[w1,13,h],[w0,13,h]],'rgba(28,26,30,.85)');for(const o of[12.5])for(const t of[7,14])ln([w0,o,h+t],[w1,o,h+t],1.3,'#2c2b31');for(let w=w0;w<=w1+1;w+=16)ln([w,12.5,h],[w,12.5,h+14],1.2,'#2c2b31');ln([w0,0,h+14],[w0,12.5,h+14],1.2,'#2c2b31');ln([w1,0,h+14],[w1,12.5,h+14],1.2,'#2c2b31');if(f<3){const a=f%2?w0+8:w1-8,b=f%2?w1-14:w0+14;ln([a,6,h],[b,6,h+38],3.4,'#26252b');ln([a,6,h+1.6],[b,6,h+39.6],1.2,'#5a5860')}}ln([w0+10,11,42],[w0+10,11,20],1.6,'#2c2b31');ln([w0+17,11,42],[w0+17,11,20],1.6,'#2c2b31')}}

// ---- what stands on roofs: models of their own, lifted to the roof's height ----
const dtOnR=(x,y,fn)=>{const K=pvpKit({x,y,a:0},0);const H=fn(K);const M=K.done(H);M.x=x;M.y=y;return M};
const dtAcU=(x,y,k=0)=>dtOnR(x,y,K=>{const w=k?30:19,d=k?15:15,h=k?20:15;for(const s of[-w+5,w-5])K.box(s-3,s+3,-d,d,0,3,'#5a5e66','#3a3d44');K.layer().box(-w,w,-d,d,3,h,'#b9bec4','#8c939b').box(-w+3,w-3,d,d+.4,6,h-3,'#6d747d','#6d747d');K.layer();for(const s of k?[-w/2,w/2]:[0])K.cylAt(s,0,d*.66,h,h+1.6,'#2b2e36','#6a6f78',12).cylAt(s,0,d*.2,h+1.6,h+2.4,'#7d848d','#5a5e66',6);return h+3});
const dtVent=(x,y)=>dtOnR(x,y,K=>{K.box(-9,9,-9,9,0,5,'#6a6e76','#4a4e56').layer().cyl(6,5,12,'#8d949c','#6d747c',10).layer();twCone(K,0,0,9,12,0,18,10,['#a4abb3','#848b94']);return 18});
const dtHatch=(x,y,c)=>dtOnR(x,y,K=>{K.box(-17,17,-21,21,0,34,'#8d8a82',c||'#86604c');K.layer().box(-19,19,-23,23,34,37,'#a29f96','#6d6a62').box(-7,7,21,21.6,0,26,'#3a2f2a','#3f4a52').box(4,5.4,21.6,22.4,11,14,'#d8b040','#d8b040');return 37});
// a wooden water tank on its steel legs
const dtTankW=(x,y)=>dtOnR(x,y,K=>{for(const s of[-13,13])for(const t of[-13,13])K.rod([s*1.15,t*1.15,0],[s,t,30],3,'#4a4e56');K.rod([-14,14,2],[14,14,28],1.6,'#3a3d44').rod([14,14,2],[-14,14,28],1.6,'#3a3d44').box(-18,18,-18,18,30,33,'#5a5e66','#3a3d44');K.layer();for(const[r,a,b]of[[18.5,33,50],[18,50,66]])K.ring(0,r,a,b,'#8a5f3a','#7c5232',0,Math.PI*2,16);for(const h of[38,48,58])K.ring(18.4,19.2,h,h+1.6,'#3a3d44','#2c2e35',0,Math.PI*2,16);K.layer();twCone(K,0,0,20.5,66,0,80,16,['#5f4630','#6e523a','#543d2a']);return 80});
// a mast with a red light at its top (M.lamp: blinks, dtRoofs)
const dtMast=(x,y,H,dish)=>{const M=dtOnR(x,y,K=>{const n=Math.round(H/18);for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])K.rod([a*7,b*7,0],[a*1.6,b*1.6,H],2,'#b8402f');for(let i=0;i<n;i++){const h0=H*i/n,h1=H*(i+1)/n,r=h=>7+(1.6-7)*h/H;K.rod([-r(h0),r(h0),h0],[r(h1),r(h1),h1],1.2,i%2?'#e4e2da':'#b8402f').rod([r(h0),r(h0),h0],[-r(h1),r(h1),h1],1.2,i%2?'#e4e2da':'#b8402f')}
 if(dish)for(const[h,s]of[[H*.5,-1],[H*.66,1]]){K.layer().cylAt(s*9,5,8,h-6,h-3,'#e8e8e2','#bfc3c8',12).rod([s*2,2,h-2],[s*9,5,h-3],2,'#8a9098')}K.layer().box(-1.6,1.6,-1.6,1.6,H,H+4,'#ff4a34','#d8281a');return H+4});M.lamp=[x,y,H+3];return M};
const dtDish=(x,y,r)=>dtOnR(x,y,K=>{K.box(-8,8,-8,8,0,4,'#6a6e76','#4a4e56').rod([0,0,4],[0,0,r*.9],4,'#8a9098');K.layer();const{W3,V3}=K.Fr,n=14;for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283,P=(q,k)=>W3(Math.cos(q)*r*k,Math.sin(q)*r*k*.62+r*.5*(1-k)-r*.1,r*.9+Math.sin(q)*r*k*-.62+r*.25*k);K.F.push({P:[P(a,1),P(b,1),P(b,.2),P(a,.2)],n:V3(0,.5,.86),col:i%2?'#e4e6e4':'#d2d6d6'})}K.rod([0,r*.4,r*.9],[0,r*.75,r*1.3],1.6,'#5a5e66');return r*1.9});
// the hotel's name in letters on a scaffold, lit
const dtNeon=(x,y,t,c)=>dtOnR(x,y,K=>{const w=t.length*17+14,H=54,h0=18;for(let s=-w/2+8;s<=w/2-6;s+=26)K.rod([s,0,0],[s,0,H],2.2,'#2f2c33').rod([s,-20,0],[s,0,H-10],1.8,'#2f2c33');for(const h of[h0,H-3])K.rod([-w/2,0,h],[w/2,0,h],2,'#3c3840');K.layer();twPlate(K,whTx('dt|neon|'+t,w*3,108,(q,W_,H_)=>{q.clearRect(0,0,W_,H_);kpText(q,t,W_/2+4,H_/2+5,W_-10,96,'#1c0f12','Georgia, "Times New Roman", serif');kpText(q,t,W_/2,H_/2+1,W_-10,96,c,'Georgia, "Times New Roman", serif');q.globalCompositeOperation='source-atop';spR(q,'rgba(255,255,255,.35)',0,0,W_,H_*.4)}),-w/2,w/2,1.4,h0+2,H-4,'#3a2024');return H});
const dtSky=(x,y,w,d)=>dtOnR(x,y,K=>{K.box(-w/2,w/2,-d/2,d/2,0,6,'#8a8f96','#6a7078').layer();const n=Math.max(1,Math.round(w/18));for(let i=0;i<n;i++)K.box(-w/2+3+i*(w-6)/n+1,-w/2+3+(i+1)*(w-6)/n-1,-d/2+3,d/2-3,6,9,i%3==1?'#7ea4ba':'#5f8aa4','#4a6f86');return 9});
// what goes where: over the ring of roof between a storey's edge and the next one's wall (or all over the last), by chance but the same each time
function dtRoofKit(b,i){const t=b.tiers[i],n=b.tiers[i+1],L=[],H=(a,k)=>pvHash(a+Math.round(t.x0),k+Math.round(t.y0),i*7+77),id=b.id,w=t.x1-t.x0,h=t.y1-t.y0;
 if(id=='a193'&&i==2){for(const[a,c]of[[36,36],[w-36,36]])L.push(dtMast(t.x0+a,t.y0+c,74));L.push(dtHatch(t.x0+60,t.y1-52,'#93a5b4'));return L}
 if(id=='a278'&&i==3)return[dtMast((t.x0+t.x1)/2,(t.y0+t.y1)/2-20,120),dtAcU(t.x0+42,t.y1-40),dtAcU(t.x1-42,t.y1-40)];
 if(id=='a1069')return[dtMast(t.x0+w*.72,t.y0+h*.42,150,1),dtDish(t.x0+90,t.y0+100,34),dtDish(t.x0+190,t.y0+84,24),dtAcU(t.x0+80,t.y1-70,1),dtAcU(t.x0+180,t.y1-64,1),dtHatch(t.x1-60,t.y1-70,'#8b939c'),dtVent(t.x0+280,t.y1-60)];
 if(id=='a453')return[dtNeon((t.x0+t.x1)/2,t.y1-34,'GRAND HOTEL','#ffd36a'),dtTankW(t.x0+66,t.y0+74),dtAcU(t.x1-70,t.y0+66,1),dtHatch(t.x0+190,t.y0+70,'#7e3f33'),dtVent(t.x1-150,t.y0+58)];
 if(id=='a731')return[dtTankW(t.x1-58,t.y0+62),dtHatch(t.x0+52,t.y0+66,'#83492f'),dtAcU(t.x1-60,t.y1-56),dtVent(t.x0+150,t.y1-40),dtVent(t.x0+44,t.y1-120)];
 if(id=='a102'){for(const[y,k]of[[640,1],[760,0],[980,1],[1540,1],[1660,0]])L.push(dtAcU(t.x0+70,y,k));L.push(dtHatch(t.x0+60,870,'#d3dbe1'),dtSky(t.x0+150,1420,60,110),dtMast(t.x0+120,600,90));return L}
 if(id=='a105'){for(let k=0;k<5;k++)L.push(dtHatch(t.x0+44,t.y0+80+k*130*(k%2?1.02:1),'#8f908c'));return[L[0],dtAcU(t.x0+60,t.y0+260),dtAcU(t.x0+60,t.y1-90,1)]}
 if(!n){const N=Math.max(1,Math.round(w*h/26000));for(let a=0;a<N;a++){const x=t.x0+26+H(a,1)*(w-52),y=t.y0+26+H(a,2)*(h-56);if(L.some(q=>Math.hypot(q.x-x,q.y-y)<58))continue;L.push(a%4==1?dtVent(x,y):a%4==3?dtSky(x,y,44,28):dtAcU(x,y,H(a,3)<.4))}return L}
 for(let a=0;a<12;a++){const sd=a%4,u=.12+.76*((Math.floor(a/4)+H(a,4)*.6+.2)/3),x=sd==0?t.x0+u*w:sd==1?t.x0+u*w:sd==2?(t.x0+n.x0)/2:(t.x1+n.x1)/2,y=sd==0?(t.y0+n.y0)/2:sd==1?(t.y1+n.y1)/2:t.y0+u*h;L.push(H(a,5)<.3?dtVent(x,y):H(a,5)<.45?dtHatch(x,y,b.id=='a278'?'#b7a888':'#93a5b4'):dtAcU(x,y,H(a,6)<.35&&sd<2))}return L}
// a roof from above, painted once: sheets of membrane, patches, puddles, the soft shadows of what stands on it (west), pigeon marks; a helipad; a red cross; HELP
function dtRoofTx(b,i){const t=b.tiers[i];if(t.tex)return t.tex;const w=Math.round(t.x1-t.x0),h=Math.round(t.y1-t.y0),R=b.k.roof,c=R.c,n=b.tiers[i+1];return t.tex=pvvMk(w,h,q=>{const H=(a,k)=>pvHash(a+i*31,k+Math.round(t.x0),119);spR(q,c,0,0,w,h);for(let y=46;y<h;y+=46){spR(q,pcSh(c,.88),0,y,w,1);spR(q,pcSh(c,1.08),0,y+1,w,1)}
 for(let a=0;a<w*h/5200;a++)spR(q,H(a,5)<.5?'rgba(30,26,30,.07)':'rgba(255,246,226,.06)',H(a,1)*w,H(a,2)*h,20+H(a,3)*64,14+H(a,4)*34);for(let a=0;a<w*h/30000;a++){const x=H(a,6)*w,y=H(a,7)*h,r=12+H(a,8)*26;q.fillStyle='rgba(24,30,46,.2)';q.beginPath();q.ellipse(x,y,r,r*.55,0,0,7);q.fill();q.fillStyle='rgba(190,214,236,.12)';q.beginPath();q.ellipse(x-2,y-2,r*.6,r*.26,0,0,7);q.fill()}for(let a=0;a<w*h/700;a++)spR(q,H(a,9)<.5?pcSh(c,.82):pcSh(c,1.14),H(a,10)*w,H(a,11)*h,1.4,1.4);
 spR(q,'rgba(16,14,20,.24)',0,0,w,9);spR(q,'rgba(16,14,20,.16)',w-9,0,9,h);if(n){q.fillStyle='rgba(12,14,30,.34)';q.beginPath();const a=n.x0-t.x0,e=n.y0-t.y0,f=n.y1-t.y0,l=Math.min(a,(n.h1-t.h1)*.95);q.moveTo(a,e);q.lineTo(a-l,Math.max(0,e-l*.13));q.lineTo(a-l,f-l*.13);q.lineTo(a,f);q.fill()}
 for(const M of t.on||[]){const z=Math.min(60,(M.H||20)*.95),[x0,y0,x1,y1]=M.bb;q.fillStyle='rgba(12,12,24,.26)';q.beginPath();q.moveTo(x1-t.x0,y0-t.y0);q.lineTo(x0-t.x0-z,y0-t.y0-z*.13);q.lineTo(x0-t.x0-z,y1-t.y0-z*.13);q.lineTo(x1-t.x0,y1-t.y0);q.fill()}
 if(b.k.pad===i){const r=Math.min(w,h)*.31;q.save();q.translate(w/2,h/2);q.fillStyle='#3d4650';q.beginPath();q.arc(0,0,r,0,7);q.fill();q.strokeStyle='#e6dfc6';q.lineWidth=5;q.beginPath();q.arc(0,0,r*.9,0,7);q.stroke();q.strokeStyle='#e0b030';q.lineWidth=3;q.beginPath();q.arc(0,0,r*.72,0,7);q.stroke();spR(q,'#f0ead4',-r*.3,-r*.42,r*.13,r*.84);spR(q,'#f0ead4',r*.17,-r*.42,r*.13,r*.84);spR(q,'#f0ead4',-r*.3,-r*.07,r*.6,r*.14);q.restore();for(let a=0;a<12;a++){const z=a/12*6.283;spR(q,'#ffe7a0',w/2+Math.cos(z)*r*1.02-2,h/2+Math.sin(z)*r*1.02-2,4,4)}}
 if(b.k.cross){spR(q,'#c8322a',w/2-16,h/2-58,32,116);spR(q,'#c8322a',w/2-58,h/2-16,116,32)}
 if(b.k.cars)for(let y=60;y<h-50;y+=58){spR(q,'rgba(232,228,210,.6)',30,y,70,2);if(H(y,13)<.55){const C=['#5a6a7c','#7d3a32','#c9c6bc','#33363d','#486a4c'][Math.floor(H(y,14)*5)];spR(q,'rgba(10,10,18,.35)',24,y+14,74,34);spR(q,C,32,y+12,66,32);spR(q,'#26333f',48,y+15,12,26);spR(q,'#26333f',78,y+15,8,26);spR(q,pcSh(C,1.2),61,y+15,16,26)}}
 for(const o of b.paint||[]){const B=cmOB(o.k);if(B)B.f(q,o.x-t.x0,o.y-t.y0,.5,o.c,o.tx)}})}

// ---- the list of them, made with the view: their storeys, what stands on each roof (the map's own things too: the tent and the signal fire of the survivors on the Apartments) ----
function dtTall(d,V){const A=(d.areas||[]).filter(a=>a.a=='roof'&&a.w>0&&a.h>0).sort((a,b)=>(a.z||0)-(b.z||0)),L=[];
 for(const a of A){const q={x0:a.x,y0:a.y,x1:a.x+a.w,y1:a.y+a.h},b=L.find(e=>q.x0>=e.x0-1&&q.y0>=e.y0-1&&q.x1<=e.x1+1&&q.y1<=e.y1+1);if(b)b.tiers.push(q);else L.push({id:a.id,a,...q,tiers:[q]})}
 L.sort((a,b)=>a.y1-b.y1);let row=0;for(const b of L){b.k=DTB[b.id]||{h:[150],row:1,wall:(p,m,t,k)=>dtMason(p,m,{...k,col:b.rc,trim:'#b9a88c',fh:36,pitch:40,ww:15,wh:19,sill:8,lit:.08,board:.2,course:7,seed:53},k.c),roof:{c:'#5d504a',trim:'#a58a74',ph:9}};if(b.k.row)b.rc=DTROW[row++%5];
  b.tiers.forEach((t,i)=>{t.h0=i?b.tiers[i-1].h1:0;t.h1=b.k.h[Math.min(i,b.k.h.length-1)];t.F={}});b.paint=[];b.tiers.forEach((t,i)=>{t.on=dtRoofKit(b,i);if(i<b.tiers.length-1){const n=b.tiers[i+1];t.on=t.on.filter(M=>M.bb[2]<n.x0-2||M.bb[0]>n.x1+2||M.bb[3]<n.y0-2||M.bb[1]>n.y1+2)}})}
 // the map's things on these roofs
 for(const o of d.obj)if(o.k=='roofsos'){const b=L.find(b=>o.x>b.x0&&o.x<b.x1&&o.y>b.y0&&o.y<b.y1);if(b)b.paint.push(o)}
 if(V&&V.PP)V.PP=V.PP.filter(m=>{const o=m.src;if(!o||!m.v3||o.k=='roofsos')return true;const b=L.find(b=>m.mx>b.x0+4&&m.mx<b.x1-4&&m.my>b.y0+4&&m.my<b.y1-4);if(!b)return true;const t=b.tiers[b.tiers.length-1],M=Object.create(m.v3);M.x=m.mx;M.y=m.my;M.bb=m.v3.bb||[m.x,m.y,m.x+m.w,m.y+m.h];M.k=o.k;t.on=t.on.filter(q=>Math.hypot(q.x-M.x,q.y-M.y)>50).concat([M]);return false});
 for(const b of L)for(const t of b.tiers){t.on.sort((p,q)=>p.y-q.y);for(const o of b.paint)t.on=t.on.filter(M=>M.k||Math.abs(M.x-o.x)>150||M.y<o.y-120||M.y>o.y+20)}return L}
const dtMassOf=(t,ax)=>t.F[ax]||(t.F[ax]={w0:ax=='S'||ax=='N'?t.x0:t.y0,w1:ax=='S'||ax=='N'?t.x1:t.y1,h0:t.h0,h1:t.h1});
function dtWalls(b,i,g,c,Z){const t=b.tiers[i],k={c,g,Z};for(const[ax,q,on]of[['W',t.x0,c.x<t.x0],['E',t.x1,c.x>t.x1],['S',t.y1,c.y>t.y1]]){if(!on)continue;const p=dtPen(g,c,Z,ax,q);if(!p.seen(t.h0,t.h1))continue;try{b.k.wall(p,dtMassOf(t,ax),i,k);if(b.gl&&!i)dtGlintDraw(b,p,g)}catch(e){}const m=dtMassOf(t,ax),[a,z]=p.span(m.w0,m.w1,t.h0,t.h1);
  // the corner's edge
  g.strokeStyle='rgba(14,12,18,.55)';g.lineWidth=1.2;g.beginPath();for(const w of[m.w0,m.w1]){const A=p.P(w,t.h0),B=p.P(w,t.h1);g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1])}g.stroke()}}
// a storey's roof with its parapet and what stands on it
function dtRoofTop(b,i,g,c,Z){const t=b.tiers[i],{x0,y0,x1,y1,h1}=t,ph=b.k.roof.ph,w=6,s=1/(1-h1/Z),X=x=>c.x+(x-c.x)*s,Y=y=>c.y+(y-c.y)*s;if(X(x1)<cam.x-4||X(x0)>cam.x+W+4||Y(y1)<cam.y-4||Y(y0)>cam.y+pvViewH()+4)return;
 dtLevel(g,c,Z,h1,q=>q.drawImage(dtRoofTx(b,i),x0,y0,x1-x0,y1-y0));const T=b.k.roof.trim,H1=h1+ph,sT=1/(1-H1/Z),XT=x=>c.x+(x-c.x)*sT,YT=y=>c.y+(y-c.y)*sT,po=(P,col)=>{g.fillStyle=col;g.beginPath();P.forEach((p,j)=>j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()},cap=(a,e,f,z)=>po([[XT(a),YT(e)],[XT(f),YT(e)],[XT(f),YT(z)],[XT(a),YT(z)]],T);
 // the far sides: their insides, then their tops
 po([[X(x0+w),Y(y0+w)],[X(x1-w),Y(y0+w)],[XT(x1-w),YT(y0+w)],[XT(x0+w),YT(y0+w)]],dtMul(T,.7));if(c.x>x0+w)po([[X(x0+w),Y(y0+w)],[X(x0+w),Y(y1-w)],[XT(x0+w),YT(y1-w)],[XT(x0+w),YT(y0+w)]],dtMul(T,.82));if(c.x<x1-w)po([[X(x1-w),Y(y0+w)],[X(x1-w),Y(y1-w)],[XT(x1-w),YT(y1-w)],[XT(x1-w),YT(y0+w)]],dtMul(T,.6));
 cap(x0,y0,x1,y0+w);if(c.x>x0+w)cap(x0,y0,x0+w,y1);if(c.x<x1-w)cap(x1-w,y0,x1,y1);
 const pr=(x,y,h)=>{const z=1/(1-(h+h1)/Z);return[c.x+(x-c.x)*z,c.y+(y-c.y)*z]};for(const M of t.on){const q=pr(M.x,M.y,0);if(q[0]<cam.x-140||q[0]>cam.x+W+140||q[1]<cam.y-60||q[1]>cam.y+pvViewH()+200)continue;try{M.draw(g,c,Z-h1,pr)}catch(e){}if(M.k=='firebarrel')dtSignal(g,M,pr);if(M.lamp&&(performance.now()/1000+M.x*.01)%1.8<.5){const p=pr(M.lamp[0],M.lamp[1],M.lamp[2]),a=g.globalAlpha;g.save();g.globalCompositeOperation='lighter';g.drawImage(tpGlowPic('#ff4a34'),p[0]-22,p[1]-22,44,44);g.restore()}}
 // the near sides: outside and top
 if(c.y>y1)po([[X(x0),Y(y1)],[X(x1),Y(y1)],[XT(x1),YT(y1)],[XT(x0),YT(y1)]],dtMul(T,.86));if(c.x<x0)po([[X(x0),Y(y0)],[X(x0),Y(y1)],[XT(x0),YT(y1)],[XT(x0),YT(y0)]],dtMul(T,.7));if(c.x>x1)po([[X(x1),Y(y0)],[X(x1),Y(y1)],[XT(x1),YT(y1)],[XT(x1),YT(y0)]],dtMul(T,1.06));
 cap(x0,y1-w,x1,y1);if(!(c.x>x0+w))cap(x0,y0,x0+w,y1);if(!(c.x<x1-w))cap(x1-w,y0,x1,y1);g.strokeStyle='rgba(14,12,18,.45)';g.lineWidth=1;g.strokeRect(XT(x0),YT(y0),XT(x1)-XT(x0),YT(y1)-YT(y0))}
// the survivors' signal fire
const DTSF={x:0,y:0};function dtSignal(g,M,pr){const t=performance.now()/1000,p=pr(M.x,M.y,24);fxPixFire(g,DTSF,t,p[0],p[1]+3,.36);biPuffs(g,pr,[M.x,M.y,44],.3,{n:10,up:170,gr:20,dx:-46,v:.16,a:.5,c:'#77706c'})}
// how open a building is over somebody: 0 clear of it, 1 well under it (p: dtPeople's entry); in front of it nobody is under it
function dtUnder(b,p,c,Z){if(p[1]+16>=b.y1)return 0;let k=0;for(const t of b.tiers){const s=1/(1-(t.h1+b.k.roof.ph)/Z),d=Math.min(p[0]-(c.x+(t.x0-c.x)*s),c.x+(t.x1-c.x)*s-p[0],p[1]-(c.y+(t.y0-c.y)*s),c.y+(t.y1-c.y)*s-p[1]);k=Math.max(k,cl((d+58)/58,0,1))}return k}
function dtTallHi(b,g,c,Z,PE){const s=t=>1/(1-(t.h1+b.k.roof.ph+90)/Z);let B=[1e9,1e9,-1e9,-1e9];for(const t of b.tiers)for(const z of[1/(1-t.h1/Z),s(t)]){B[0]=Math.min(B[0],c.x+(t.x0-c.x)*z);B[1]=Math.min(B[1],c.y+(t.y0-c.y)*z);B[2]=Math.max(B[2],c.x+(t.x1-c.x)*z);B[3]=Math.max(B[3],c.y+(t.y1-c.y)*z)}
 if(B[0]>cam.x+W||B[2]<cam.x||B[1]>cam.y+pvViewH()||B[3]<cam.y)return;const L=[];for(const p of PE){const k=dtUnder(b,p,c,Z);if(k>0)L.push([p[0],p[1],p[2],p[3],p[4],k])}
 const ga=g.globalAlpha,al=b.r?.16+.84*b.r.a:1;dtOpen(g,B,L,q=>{q.globalAlpha=ga*al;b.tiers.forEach((t,i)=>{if(i)dtWalls(b,i,q,c,Z);dtRoofTop(b,i,q,c,Z)});q.globalAlpha=ga},q=>{q.strokeStyle='rgba(214,226,236,.75)';q.lineWidth=1.5;for(const t of b.tiers){const z=1/(1-t.h1/Z);q.strokeRect(c.x+(t.x0-c.x)*z,c.y+(t.y0-c.y)*z,(t.x1-t.x0)*z,(t.y1-t.y0)*z)}})}

// ================= the frame: what is drawn when =================
// the solid buildings are no blocks of their own (street-pieces.js whRoofArea) here: only their ground is painted, dark
{const r0=whRoofArea;whRoofArea=function(g,o){if(!PVPQ||!dtSun())return r0(g,o);spR(g,'#1c1a20',o.x,o.y,o.w,o.h);return 1}}
function dtView(V,d){V.TB=dtTall(d,V);dtUpper(V,d);dtGlints(V,d);V.AR=dtArenaOf(d)}
const dtEye=V=>({x:cam.x+W/2,y:cam.y+pvViewH()/2+(V.z?0:PVK)});
// the street walls of the tall buildings first of all that stands: they cover nothing but their own ground
{const d0=pvDrawLo;pvDrawLo=function(){const V=HS&&HS.PV;if(V&&V.TB&&X&&X.save){const c=dtEye(V),Z=V.z||PVZ;X.save();try{if(V.AR)dtArena(V.AR,X,c,Z);for(const b of V.TB)if(b.x1>cam.x-220&&b.x0<cam.x+W+220&&b.y0<cam.y+pvViewH()&&b.y1>cam.y-60)dtWalls(b,0,X,c,Z)}catch(e){}X.restore()}d0()}}
// then, over the people, from north to south: buildings, upper storeys, decks, and between them the engine's own overhead pieces (awnings, lamps' heads, signals) that stand there
function dtOrder(V){const I=[];for(const b of V.TB||[])I.push({y:b.y1,f:(g,c,Z,PE)=>dtTallHi(b,g,c,Z,PE)});for(const b of V.UP||[])I.push({y:b.y1,f:(g,c,Z,PE)=>dtUpHi(b,g,c,Z,PE)});for(const D of V.DK||[])I.push({y:D.box[3],f:(g,c,Z,PE,pr)=>dtDeckDraw(D,g,c,Z,pr,PE)});
 const OV=(V.PP||[]).filter(m=>m.v3&&m.v3.ov).map(m=>({y:m.y+m.h,m}));if(!I.length)return null;const L=I.concat(OV).sort((a,b)=>a.y-b.y||(a.m?1:0)-(b.m?1:0)),out=[];for(const q of L){if(!q.m){out.push(q);continue}const z=out[out.length-1];if(z&&z.G)z.G.push(q.m);else out.push({G:[q.m]})}
 for(const q of out)if(q.G){q.V=Object.create(V);q.V.PP=q.G}return out}
{const o0=pvOverDraw;pvOverDraw=function(V,g,c,Z,pr,v0,v1,v2,v3){if(!V.DK&&!V.TB)return o0(V,g,c,Z,pr,v0,v1,v2,v3);const L=V.OVI===undefined?V.OVI=dtOrder(V):V.OVI;if(!L)return o0(V,g,c,Z,pr,v0,v1,v2,v3);const PE=dtPeople(v0,v1,v2,v3),q0=g.globalAlpha;
 for(const q of L)try{if(q.G)o0(q.V,g,c,Z,pr,v0,v1,v2,v3);else q.f(g,c,Z,PE,pr)}catch(e){}g.globalAlpha=q0}}

// ================= the shops: walls of their own brick and stone, an upper floor under a flat roof =================
// by the id of the block's roof feature: h how high it stands (100: just the shop), col, trim, w: 1 brick, 2 stone blocks, 3 panels; win: windows upstairs; mc: its roof; sg: a board over its front
const DTUP={frtw:{h:108,col:'#c3ccd2',trim:'#e4eaee',w:3,mc:'#8996a1',sky:3},frbk:{h:108,col:'#c8ba9a',trim:'#e2d6b8',w:2,mc:'#81786a',sky:2},frpo:{h:140,col:'#8b919a',trim:'#d4d8dc',w:3,mc:'#757a80',win:1,band:'#24468a'},
 frfs:{h:150,col:'#94402f',trim:'#e4dac2',w:1,mc:'#6f625a',win:1,arch:1},frbd:{h:150,col:'#a2714a',trim:'#e2d2b0',w:1,mc:'#6c6258',win:1},frhl:{h:110,col:'#d6c7a4',trim:'#efe6cd',w:2,mc:'#77605a',sky:1},
 frph:{h:150,col:'#b08a5e',trim:'#efe2c4',w:1,mc:'#75695c',win:1},frdl:{h:150,col:'#7a3b32',trim:'#d9c8a4',w:1,mc:'#6a5a52',win:1},frdi:{h:150,col:'#8c4f3a',trim:'#e6d8ba',w:1,mc:'#6b5c52',win:1},frco:{h:150,col:'#6f5240',trim:'#d8c49c',w:1,mc:'#72665a',win:1},
 frap:{h:108,col:'#83492f',trim:'#c4ae88',w:1,mc:'#6b5344'},frgm:{h:112,col:'#d9d6cc',trim:'#e0b030',w:3,mc:'#8d8a82',band:'#e0b030'},frmm:{h:122,col:'#d3cfc4',trim:'#2f6fd0',w:3,mc:'#8f8c84',band:'#2f6fd0',big:1},
 frbo:{h:150,col:'#7d4436',trim:'#e4d6b6',w:1,mc:'#665850',win:1},frte:{h:150,col:'#5f6470',trim:'#cfd4da',w:1,mc:'#62666e',win:1},frcb:{h:150,col:'#b9ab8c',trim:'#efe6cc',w:2,mc:'#6f6759',win:1},frno:{h:150,col:'#8a3f34',trim:'#dfcfae',w:1,mc:'#695a52',win:1},
 frgy:{h:112,col:'#5a606b',trim:'#e07a2a',w:3,mc:'#6e7178',sky:2},frs1:{h:150,col:'#8a6244',trim:'#e0cfa8',w:1,mc:'#665a50',win:1,row:1},frs2:{h:150,col:'#7a4636',trim:'#d8c6a0',w:1,mc:'#5d504a',win:1,row:1},frs3:{h:150,col:'#6e5a4a',trim:'#e2d4b4',w:1,mc:'#625850',win:1,row:1},frs4:{h:150,col:'#8f4a38',trim:'#e0d0ac',w:1,mc:'#665650',win:1,row:1},frs5:{h:150,col:'#74665a',trim:'#dccba6',w:1,mc:'#5f5650',win:1,row:1}};
const DTHW={col:'#d2d8dc',trim:'#eef2f4',w:3},DTGR={col:'#a9aaa5',trim:'#c4c5c0',w:3};
const dtMat=w=>{const u=w.rf&&w.rf.f&&DTUP[w.rf.f.id];return u||(w.x0>3700?w.y0>3150?DTGR:DTHW:DTHW)};
// the face of a wall outside, between two heights: courses of brick with a few darker ones, blocks of stone, or panels with a joint every 48 px; dirt along its foot
function dtSkin(k){return k._p||(k._p=(g,s,t0,t1,L,pr,Q)=>{Q(0,1,t0,t1,dtMul(k.col,L));const{lo,hi,U,P}=wmRule(s,pr);if(hi-lo<2)return;const ln=(C,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();for(const[a,b]of C){g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}g.stroke()},C=[];
 if(k.w==1){for(let t=Math.ceil((t0+.5)/7)*7;t<t1-1;t+=7)C.push([P(lo,t),P(hi,t)]);ln(C,.8,'rgba(240,220,196,.17)');for(let r=Math.floor(t0/7);r*7<t1;r++)for(let j=Math.floor(lo/16);j*16<hi;j++){const h=pvHash(j,r,421);if(h>.16)continue;const a=Math.max(lo,j*16+(r%2)*8),b=Math.min(hi,j*16+(r%2)*8+16);if(b-a>2)Q(U(a),U(b),Math.max(t0,r*7),Math.min(t1,r*7+7),h<.08?'rgba(30,12,8,.17)':'rgba(255,226,196,.10)')}}
 else if(k.w==2){for(let t=Math.ceil((t0+1)/20)*20;t<t1-2;t+=20)C.push([P(lo,t),P(hi,t)]);for(let r=Math.floor(t0/20);r*20<t1;r++)for(let j=Math.floor(lo/44);j*44<hi;j++){const x=j*44+(r%2)*22;if(x>lo+1&&x<hi-1)C.push([P(x,Math.max(t0,r*20)),P(x,Math.min(t1,r*20+20))]);if(pvHash(j,r,423)<.25){const a=Math.max(lo,x),b=Math.min(hi,x+44);if(b-a>2)Q(U(a),U(b),Math.max(t0,r*20),Math.min(t1,r*20+20),'rgba(60,46,26,.08)')}}ln(C,1,'rgba(50,38,24,.32)')}
 else{for(let x=Math.ceil((lo+1)/48)*48;x<hi-1;x+=48)C.push([P(x,t0),P(x,t1)]);if(t0<50&&t1>52)C.push([P(lo,52),P(hi,52)]);ln(C,1,'rgba(30,34,42,.26)')}
 if(t0<2){Q(0,1,0,Math.min(t1,9),'rgba(24,18,18,.22)');for(let j=Math.floor(lo/26);j*26<hi;j++){const h=pvHash(j,5,425);if(h<.4){const a=Math.max(lo,j*26),b=Math.min(hi,j*26+9+h*24);if(b-a>2)Q(U(a),U(b),9,Math.min(t1,12+h*30),'rgba(24,18,18,.12)')}}}})}
PVWMAT[DTID]=(w,s)=>s.out?dtSkin(dtMat(w)):null;
// shop windows: a low wall under them, a painted frame, big panes; whole ones with the morning in them, smashed ones open but for the teeth of glass left in the frame. dtPane(x: broken)
const dtPane=x=>(g,s,H,L,pr,Q,ln,w)=>{const k=dtMat(w),{lo,hi,U,P}=wmRule(s,pr),ins=!s.out,b0=k===DTHW||k===DTGR?6:15,b1=80,fr=ins?'#5b5148':k.w==3?'#48525c':dtMul(k.trim,.62),n=Math.max(1,Math.round((hi-lo)/46)),st=(hi-lo)/n,po=(L_,c)=>{g.fillStyle=c;g.beginPath();L_.forEach((p,i)=>{const q=P(p[0],p[1]);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();g.fill()};
 // the wall under and over it
 if(ins){Q(0,1,0,b0,pvSh(s.col,L*.92));Q(0,1,b1+3,H,pvSh(s.col,L));Q(0,1,0,4,dtMul('#5a4030',L))}else{dtSkin(k)(g,s,0,b0,L,pr,Q);dtSkin(k)(g,s,b1+3,H,L,pr,Q);Q(0,1,H-5,H,dtMul(k.trim,L));Q(0,1,b1+3,b1+5,'rgba(14,10,12,.4)')}
 Q(0,1,b0,b0+3,dtMul(fr,L*1.2));Q(0,1,b1,b1+3,dtMul(fr,L));
 for(let i=0;i<n;i++){const a=lo+i*st+2,b=lo+(i+1)*st-2,h=j=>pvHash(Math.round(a)+j,Math.round(s.ay+s.ax),433);
  if(!x||h(1)<.16){Q(U(a),U(b),b0+3,b1,s.ny>.5?'rgba(120,164,190,.42)':s.nx>.5?'rgba(255,190,120,.40)':'rgba(104,140,168,.40)');po([[a+st*.12,b1],[a+st*.34,b1],[a+st*.16,b0+3],[a,b0+3],[a,b0+22]],'rgba(255,238,210,.26)');po([[a+st*.44,b1],[a+st*.52,b1],[a+st*.32,b0+3],[a+st*.24,b0+3]],'rgba(255,238,210,.18)');
   if(x){g.strokeStyle='rgba(230,240,250,.6)';g.lineWidth=.9;g.beginPath();const c=[a+st*(.3+h(2)*.4),b0+30+h(3)*20];for(let j=0;j<6;j++){const z=j/6*6.283+h(4),q=P(...c),e=P(Math.max(a,Math.min(b,c[0]+Math.cos(z)*st*.5)),Math.max(b0+3,Math.min(b1,c[1]+Math.sin(z)*26)));g.moveTo(q[0],q[1]);g.lineTo(e[0],e[1])}g.stroke()}continue}
  // smashed: dark, and what is left of the pane round the edge
  Q(U(a),U(b),b0+3,b1,'rgba(12,12,20,.30)');const G='rgba(176,208,226,.62)',T=[];for(let j=0;j<=6;j++)T.push([a+(b-a)*j/6,b0+3+(j%2?4+h(j+9)*17:1.5)]);po([[a,b0+3],...T,[b,b0+3]],G);const U_=[];for(let j=0;j<=6;j++)U_.push([a+(b-a)*j/6,b1-(j%2?3+h(j+19)*15:1.5)]);po([[a,b1],...U_,[b,b1]],G);
  po([[a,b0+3],[a+4+h(5)*8,b0+24],[a,b0+34+h(6)*18]],G);po([[b,b0+3],[b-4-h(7)*8,b0+30],[b,b0+46]],G)}
 for(let i=0;i<=n;i++){const x_=lo+i*st;Q(Math.max(0,U(x_)-2.2/(hi-lo)),Math.min(1,U(x_)+2.2/(hi-lo)),b0,b1+2,dtMul(fr,L))}};
PVWPM[DTID]={glass:dtPane(0),window_x:dtPane(1)};
// the walls' tops: the shop's trim (its roof is off when they are seen)
Object.defineProperty(PVWPM[DTID],'cap',{value:{brick:'#8d7a68',concrete:'#a9aeb2',glass:'#8d7a68',window_x:'#8d7a68',door:'#8d7a68',sdoor:'#8d7a68',sdoor2:'#8d7a68',autodoor:'#a9aeb2',rollup:'#8d7a68'}});

// ---- the upper floors ----
// each block's roof feature gets one here: it is drawn by dtOrder in its place among the rest, and goes with the engine's fade of roofs, only later: a shop opens up when somebody is at its
// door or in it, from the street it stands whole (DTFD: from how near and how far, px)
const DTFD=[26,84];
function dtUpper(V,d){V.UP=[];for(const r of V.R){const k=r.f&&DTUP[r.f.id];if(!k)continue;r.dr=()=>{};const{x0,y0,x1,y1}=r.F,b={id:r.f.id,x0,y0,x1,y1,r,k:{h:[k.h],wall:(p,m,t,q)=>dtUpWall(p,m,q,k),roof:{c:k.mc,trim:k.trim,ph:8}},tiers:[{x0,y0,x1,y1,h0:100,h1:k.h,F:{}}],paint:[]};const t=b.tiers[0],w=x1-x0,h=y1-y0,H=(a,j)=>pvHash(a+Math.round(x0),j+Math.round(y0),83),L=[];
  if(k.sky){const hz=w>h;for(let i=0;i<k.sky;i++)L.push(hz?dtSky(x0+w*(i+.5)/k.sky,y0+h*.42,Math.min(120,w/k.sky*.6),h*.38):dtSky(x0+w*.46,y0+h*(i+.5)/k.sky,w*.42,Math.min(120,h/k.sky*.5)))}
  else if(k.big)for(const[a,e,g]of[[.2,.3,1],[.5,.3,1],[.8,.3,1],[.32,.68,0],[.68,.68,1]])L.push(dtAcU(x0+w*a,y0+h*e,g));
  else{const n=Math.max(2,Math.round(w/130));for(let i=0;i<n;i++){const x=x0+w*(i+.3+H(i,1)*.4)/n,y=y0+44+H(i,2)*Math.max(0,h-100),v=H(i,3);L.push(v<.3?dtVent(x,y):v<.5&&h>150?dtHatch(x,y,k.col):v<.62&&h>150?dtTankW(x,y):dtAcU(x,y,v>.86))}}
  t.on=L.sort((a,e)=>a.y-e.y);if(k.row)b.south=1;r.dtb=b;V.UP.push(b)}
 // the solid backs of the south row fade with the shop in front of them
 for(const b of V.TB)if(b.k.row)b.r=(V.UP.find(u=>Math.abs(u.y1-b.y0)<14&&u.x0<b.x1&&u.x1>b.x0)||{}).r;for(const b of V.TB)if(b.r){const u=DTUP[b.r.f.id];b.rc=u.col;b.k={...b.k,roof:{...b.k.roof,c:u.mc,trim:u.trim}}}}
function dtUpWall(p,m,q,k){if(k.win){dtMason(p,m,{...q,col:k.col,trim:k.trim,fh:k.h-110,pitch:k.arch?50:39,ww:k.arch?22:15,wh:Math.min(24,k.h-124),sill:7,lit:.14,board:.12,ac:.12,course:k.w==1?7:0,dent:k.w==1?1:0,seed:59},q.c);if(k.band)p.one(...p.span(m.w0,m.w1,100,106),100,106,dtMul(k.band,p.ax=='W'?.8:1))}
 else{const L=p.ax=='E'?1.1:p.ax=='W'?.76:.96,[a,b]=p.span(m.w0,m.w1,m.h0,m.h1);if(b<=a)return;p.one(a,b,m.h0,m.h1,dtMul(k.band||k.col,L)).one(a,b,m.h1-3,m.h1,dtMul(k.trim,L*1.1)).one(a,b,m.h0,m.h0+1.6,'rgba(12,10,14,.35)')}}
{const f0=pvFade;pvFade=function(V){f0(V);if(!V.UP||!V.UP.length)return;const vw=mode=='menu'||mode=='lobby'||!P?[{x:cam.x+W/2,y:cam.y+pvViewH()/2}]:PL.filter(p=>!p.dead);for(const b of V.UP){let d=1e9;for(const p of vw)d=Math.min(d,b.r.F.d(p.x,p.y));b.r.a=cl((d-DTFD[0])/(DTFD[1]-DTFD[0]),0,1)}for(const q of V.LT)if(q.r.dtb)q.q.i=q.i*(1-q.r.a)}}
// one upper floor in its turn
function dtUpHi(b,g,c,Z,PE){const a=b.r.a;if(!(a>0))return;const g0=g.globalAlpha;const s=1/(1-(b.tiers[0].h1+90)/Z),z=1/(1-100/Z),B=[Math.min(c.x+(b.x0-c.x)*s,c.x+(b.x0-c.x)*z),c.y+(b.y0-c.y)*s,Math.max(c.x+(b.x1-c.x)*s,c.x+(b.x1-c.x)*z),c.y+(b.y1-c.y)*z+4];if(B[0]>cam.x+W||B[2]<cam.x||B[1]>cam.y+pvViewH()||B[3]<cam.y)return;
 const L=[];for(const p of PE){const k=dtUnder(b,p,c,Z);if(k>0)L.push([p[0],p[1],p[2],p[3],p[4],k])}dtOpen(g,B,L,q=>{q.globalAlpha=a;dtWalls(b,0,q,c,Z);dtRoofTop(b,0,q,c,Z);q.globalAlpha=g0},q=>{const t=b.tiers[0],e=1/(1-t.h1/Z);q.strokeStyle='rgba(226,216,200,.7)';q.lineWidth=1.4;q.strokeRect(c.x+(t.x0-c.x)*e,c.y+(t.y0-c.y)*e,(t.x1-t.x0)*e,(t.y1-t.y0)*e)})}

// ================= the ground: long shadows, street trees =================
// The street trees stand as the first maps' trees do (perspective.js: a trunk that leans, a crown that is a picture, see-through with somebody behind it). Four crowns; the light is on their
// right, the sun's side. Their iron grates lie on the ground
const dtTreeV=o=>Math.floor(pvHash(Math.round(o.x),Math.round(o.y),601)*4),dtCrown=k=>whTx('dt|cr'+k,68,64,(q,w,h)=>{q.clearRect(0,0,w,h);const C=[['#1f4526','#2f6533','#3f8040','#5aa050','#86c065'],['#234a22','#386b2c','#4c883a','#6aa648','#98c662'],['#1d4230','#2b603c','#397a49','#52985a','#7cba70'],['#2c4a20','#466b2a','#5f8634','#80a444','#aec45e']][k],B=[];
 const m=[34,33],R=(i,j)=>pvHash(i+k*19,j,607);for(let i=0;i<9;i++){const a=i/9*6.283+R(i,1)*.5,r=15+R(i,2)*4;B.push([m[0]+Math.cos(a)*r,m[1]+Math.sin(a)*r*.92,11+R(i,3)*4])}B.push([m[0],m[1],19]);
 const blob=(c,d,dx,dy)=>{q.fillStyle=c;for(const[x,y,r]of B){q.beginPath();q.arc(Math.round(x+dx),Math.round(y+dy),Math.max(1,r+d),0,7);q.fill()}};blob('#14121a',1.6,0,0);blob(C[0],0,0,0);q.save();q.beginPath();for(const[x,y,r]of B){q.moveTo(x+r,y);q.arc(x,y,r,0,7)}q.clip();blob(C[1],-2,2,-2);blob(C[2],-5.5,5,-5);
 // clumps of leaves: dark ones low on the left, bright ones up on the right
 for(let i=0;i<150;i++){const x=R(i,11)*w,y=R(i,12)*h,l=(x-m[0])/30-(y-m[1])/30+(R(i,13)-.5)*1.5,c=l>1.1?C[4]:l>.35?C[3]:l>-.4?C[2]:l>-1?C[1]:C[0];q.fillStyle=c;const s=R(i,14)<.5?2:3;q.fillRect(Math.round(x),Math.round(y),s,s-(i%2));q.fillRect(Math.round(x)+1,Math.round(y)-1,s-1,1)}q.restore()});
PVTK.stree={r:o=>24+dtTreeV(o),tc:'#5b3f28',q:o=>{const sp=dtCrown(dtTreeV(o));return{sp,sx:-34,sy:-88}}};PVTREEO.stree=new Set([...(PVTREEO.stree||[]),DTID]);
// what the low sun throws: every building's shadow to the west, as long as it is high; the crowns'; then the rest of the first maps' ground work is not needed here
function dtSunBake(g,d){const sk=[-.95,-.12],hull=(x0,y0,x1,y1,a,b)=>pvPtsHull([[x0,y0],[x1,y0],[x1,y1],[x0,y1]].flatMap(p=>[a,b].map(h=>[p[0]+sk[0]*h,p[1]+sk[1]*h]))),L=[];
 for(const b of dtTall(d,null))for(const t of b.tiers)L.push([t.x0,t.y0,t.x1,t.y1,t.h0,t.h1]);for(const f of d.feats||[])if(f.f=='roof'&&DTUP[f.id])L.push([f.x,f.y,f.x+f.w,f.y+f.h,0,DTUP[f.id].h]);const E=dtArenaOf(d),FQ=E?E.Q.slice(1).map((q,i)=>{const p=E.Q[i];return pvPtsHull([[p.x,p.y],[q.x,q.y]].flatMap(z=>[0,DTAR.rim].map(h=>[z[0]+sk[0]*h,z[1]+sk[1]*h])))}):[];
 g.save();try{g.beginPath();g.rect(0,0,d.w*d.tile,d.h*d.tile);g.clip();for(const[gr,al]of[[0,.3],[7,.1],[15,.07]]){g.fillStyle='rgba(16,16,44,'+al+')';g.beginPath();for(const[x0,y0,x1,y1,a,b]of L){const P=hull(x0-gr*.2,y0-gr*.5,x1,y1+gr*.5,a,b+gr);P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()}for(const P of FQ){P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()}g.fill('nonzero')}if(E)for(const[w,al]of[[8,.20],[18,.10],[34,.06]]){g.strokeStyle='rgba(16,16,34,'+al+')';g.lineWidth=w*2;g.beginPath();E.Q.forEach((q,i)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.stroke()}
  for(const o of d.obj){if(o.k!='stree')continue;const x=Math.round(o.x),y=Math.round(o.y)-2;g.fillStyle='#17151b';g.fillRect(x-15,y-13,30,26);g.fillStyle='#4a4d54';g.fillRect(x-14,y-12,28,24);g.fillStyle='#24262c';for(let i=-12;i<13;i+=4)g.fillRect(x+i,y-11,1.6,22);g.fillStyle='#3a2c20';g.beginPath();g.ellipse(x,y,6,5,0,0,7);g.fill();
   g.fillStyle='rgba(16,16,44,.32)';g.beginPath();g.moveTo(x-1,y-3);g.lineTo(x-54,y-11);g.lineTo(x-54,y-7);g.lineTo(x-1,y+2);g.fill();g.beginPath();g.ellipse(x-66,y-10,27,14,.12,0,7);g.fill()}}finally{g.restore()}}
{const b0=pvBake;pvBake=function(g,d){if(!(d.pv&&d.id===DTID&&typeof document!='undefined'&&document.createElement))return b0(g,d);try{dtSunBake(g,d);for(const D of dtDecks(d)||[]){if(D.dirt)D.dirt(g,D);dtDeckShade(D,g,1)}}catch(e){}}
// (the long shadows and the sun's glints of the flat map are not drawn here: the buildings throw their own, and the sun is on their windows: dtGlints)
const S=CMAI.sunshadow,f0=S.f;S.f=function(g,o){if(PVPQ&&dtSun())return;f0(g,o)};const G=CMFXI.glint,a0=G.anim;G.anim=function(o,t){if(dtOn()&&HS.PV&&HS.PV.TB)return;a0(o,t)}}
// a glint of the map (its place on a tower's edge, how long) as a sheen and a few stars on the windows of that wall
function dtGlints(V,d){for(const o of d.obj){if(o.fx!='glint')continue;for(const b of V.TB){const ax=Math.abs(o.y-b.y1)<14&&o.x>b.x0&&o.x<b.x1?'S':Math.abs(o.x-b.x1)<14&&o.y>b.y0&&o.y<b.y1?'E':Math.abs(o.x-b.x0)<14&&o.y>b.y0&&o.y<b.y1?'W':null;if(!ax)continue;(b.gl=b.gl||[]).push({ax,w:ax=='S'?o.x:o.y,o});break}}}
function dtGlintDraw(b,pen,g){const t=performance.now()/1000,t0=b.tiers[0];for(const q of b.gl||[]){if(q.ax!=pen.ax)continue;const s=cl(+q.o.sc||1,.25,4),L=200*s,ph=cmR(q.o,0,82),P=5+ph*4,u=((t+ph*11)%P)/P,h0=t0.h1*.35,h1=t0.h1*.82;g.save();g.globalCompositeOperation='lighter';if(u<.35){const w=q.w-L/2+u/.35*L;for(const[d,a]of[[26,.10],[9,.22]]){g.globalAlpha=a;pen.begin();const A=pen.P(w-d,h0),B=pen.P(w+d,h0),C=pen.P(w+d+30,h1),D=pen.P(w-d+30,h1);g.moveTo(...A);g.lineTo(...B);g.lineTo(...C);g.lineTo(...D);g.closePath();g.fillStyle='#ffe9c0';g.fill()}}
  g.globalCompositeOperation='source-over';g.fillStyle='#fffbe8';for(let i=0;i<4;i++){const v=Math.sin(t*(1.3+cmR(q.o,i,83))+i*2.3);if(v<.75)continue;const k=(v-.75)*4,p=pen.P(q.w-L/2+cmR(q.o,i,84)*L,h0+(h1-h0)*cmR(q.o,i,85)),x=Math.round(p[0]),y=Math.round(p[1]);g.globalAlpha=k;g.fillRect(x-5,y,11,1);g.fillRect(x,y-5,1,11);g.fillRect(x-1,y-1,3,3)}g.restore()}}

// ================= the stadium across the top of the map =================
// Its front follows the map's arena path: bays of concrete and glass between piers, the four gates, the main doors under the big red letters, team banners, the rim with its flags and light
// masts; behind the rim the stands fall away to the field, row after row. All of it stands on its own ground, where nobody gets in, so it is drawn first of all, before anybody.
// The map's pieces place it: the path (arena), stadgate (a gate, its name), stadsign (the letters)
const DTAR={bay:85.4,top:184,rim:192,wall:8,walk:30,row:20,drop:10,rows:16,s0:112,s1:172};
// a picture on any quarter of the view: A bottom left, B bottom right, C top right, D top left (affine: for pieces small enough)
let DTM=null;function dtQT(g,tex,sx,sy,sw,sh,A,B,C,D,e=.5){const ax=(B[0]-A[0]+C[0]-D[0])/2/sw,ay=(B[1]-A[1]+C[1]-D[1])/2/sw,bx=(A[0]-D[0]+B[0]-C[0])/2/sh,by=(A[1]-D[1]+B[1]-C[1])/2/sh,mx=(A[0]+B[0]+C[0]+D[0])/4,my=(A[1]+B[1]+C[1]+D[1])/4,ex=e/(Math.hypot(ax,ay)||1),ey=e/(Math.hypot(bx,by)||1);
 const ox=mx-ax*sw/2-bx*sh/2,oy=my-ay*sw/2-by*sh/2,M=DTM;if(M){g.setTransform(M.a*ax+M.c*ay,M.b*ax+M.d*ay,M.a*bx+M.c*by,M.b*bx+M.d*by,M.a*ox+M.c*oy+M.e,M.b*ox+M.d*oy+M.f);g.drawImage(tex,sx,sy,sw,sh,-ex,-ey,sw+2*ex,sh+2*ey);return}
 g.save();g.transform(ax,ay,bx,by,ox,oy);g.drawImage(tex,sx,sy,sw,sh,-ex,-ey,sw+2*ex,sh+2*ey);g.restore()}
// many of them in a row: fn() draws with the matrix kept
function dtQTs(g,fn){DTM=g.getTransform?g.getTransform():null;try{fn()}finally{if(DTM)g.setTransform(DTM);DTM=null}}
// one bay of the front, 2 px to the unit. kind: what is in its arch (d doors, x smashed doors, t ticket windows, p posters, w nothing, b:WORDS boarded up), ban: what hangs above the glass (Z the
// team's banner, s:WORDS a bed sheet, board: the back of the letters), wm 0..4: from the shady west end to the east end in the sun
const DTAW=['#8e94ae','#abaab8','#cfc6bc','#efdcc0','#ffecc9'];
function dtArTx(kind,ban,wm,sd){return whTx('dt|ar|'+[kind,ban,wm,sd].join('|'),170,384,(q,w,h)=>{const R=(i,j)=>pvHash(i+sd*31,j,709),bx=(c,x0,x1,h0,h1)=>spR(q,c,x0*2,(192-h1)*2,(x1-x0)*2,(h1-h0)*2),pa=(P,c)=>{q.fillStyle=c;q.beginPath();P.forEach((p,i)=>i?q.lineTo(p[0]*2,(192-p[1])*2):q.moveTo(p[0]*2,(192-p[1])*2));q.closePath();q.fill()};
 bx('#d6ccb9',0,85,0,192);bx('#c6bba7',0,85,0,66);for(let i=0;i<70;i++)spR(q,R(i,1)<.5?'rgba(90,76,58,.07)':'rgba(255,248,232,.10)',R(i,2)*w,R(i,3)*h,8+R(i,4)*40,3+R(i,5)*16);
 // the arch over the pavement
 if(kind!='w'){pa([[7,2],[7,48],[16,59],[69,59],[78,48],[78,2]],'#8d8270');pa([[9,2],[9,47],[17,56.5],[68,56.5],[76,47],[76,2]],'#14131a');bx('rgba(255,244,220,.25)',7,8,2,47);
  const k=kind[0];if(k=='d'||k=='x')for(let i=0;i<3;i++){const a=11.5+i*21,bad=k=='x'&&R(i,7)<.75;bx('#5d646e',a,a+20,2,45);bx('#7b838e',a,a+20,43.6,45);for(const o of[1.4,10.6]){bx(bad?'#0d0d13':'#233446',a+o,a+o+8,4,42);if(!bad){pa([[a+o+1,42],[a+o+4,42],[a+o+1.6,4],[a+o,4],[a+o,20]],'rgba(170,200,222,.28)');bx('rgba(255,220,170,.10)',a+o,a+o+8,4,16)}
     else{pa([[a+o,4],[a+o+2,13],[a+o+4,5.5],[a+o+6,11],[a+o+8,4]],'rgba(176,208,226,.6)');pa([[a+o,42],[a+o+3,35],[a+o+5,42]],'rgba(176,208,226,.5)')}bx('#c3c8d0',a+o,a+o+8,20,21.6)}bx('#2c3540',a,a+20,47,54);bx('rgba(150,186,212,.4)',a+1,a+8,48,53)}
  if(k=='d'){q.strokeStyle='#20222a';q.lineWidth=5;q.beginPath();q.moveTo(66,344);q.quadraticCurveTo(86,362,106,344);q.stroke();q.strokeStyle='#a9afb8';q.lineWidth=2.4;q.setLineDash([4,2]);q.stroke();q.setLineDash([]);spR(q,'#c8a040',82,348,9,9);if(R(1,8)<.6){spR(q,'#efece0',116,316,15,20);kpText(q,'NO',123.5,322,13,8,'#a8241c');kpText(q,'ENTRY',123.5,330,13,6,'#a8241c')}}
  if(k=='t'){bx('#b7ac98',9.5,75.5,2,26);bx('#a99d88',9.5,75.5,24,26);bx('#e8e0cd',9.5,75.5,26,28.4);for(const a of[13,46]){bx('#4a515b',a,a+26,28.4,45);bx('#1b2836',a+1.6,a+24.4,30,43.6);pa([[a+3,43.6],[a+9,43.6],[a+5,30],[a+1.6,30]],'rgba(170,200,222,.3)');for(let j=0;j<4;j++)bx('#79808a',a+1.6,a+24.4,36+j*2.1,37.4+j*2.1);bx('#0d1219',a+9,a+17,29,31)}bx('#b83a32',9.5,75.5,46.5,55.5);kpText(q,'TICKETS',85,(192-51)*2+1,110,15,'#fff4e0')}
  if(k=='p'){bx('#b3a894',9.5,75.5,2,56);bx('#c0b5a1',9.5,75.5,2,8);[['#23406e','#f0c83a','HOME','COMING'],['#8f2a26','#f4efe0','SEASON','TICKETS']].forEach(([c,f,s,u],i)=>{const a=13+i*32;bx('#2a2c33',a,a+27,11,50);bx(c,a+1.4,a+25.6,12.4,48.6);q.fillStyle='#8a4f2c';q.beginPath();q.ellipse((a+13.5)*2,(192-34)*2,15,9,-.5,0,7);q.fill();q.strokeStyle='#f4efe0';q.lineWidth=1.4;q.beginPath();q.moveTo((a+10.5)*2,(192-32.4)*2);q.lineTo((a+16.5)*2,(192-35.6)*2);q.stroke();kpText(q,s,(a+13.5)*2,(192-45)*2,44,10,f);kpText(q,u,(a+13.5)*2,(192-20)*2,44,10,f);if(R(i,9)<.6)pa([[a+18,12.4],[a+25.6,12.4],[a+25.6,24]],'#b3a894')})}
  if(k=='b'){for(let i=0;i<4;i++){const a=10+i*16.2;bx(['#a98458','#9a7549','#b28d60','#94703f'][(i+sd)%4],a,a+15.4,2,54);bx('rgba(60,38,16,.35)',a+15.4,a+16.2,2,54);for(let j=0;j<3;j++)bx('rgba(70,44,20,.25)',a+3+j*4,a+3.6+j*4,2,54);for(const e of[6,50])bx('#4a4e56',a+7,a+8,e,e+1)}bx('#8a673c',9,76,14,19);bx('#8a673c',9,76,40,45);const[s,u]=kpLines(kind.slice(2));q.save();q.translate(85,(192-29.5)*2);q.rotate(-.05);kpText(q,s,0,u?-13:0,120,30,'#b5231b','Impact, Arial Black, sans-serif');if(u)kpText(q,u,0,16,120,26,'#b5231b','Impact, Arial Black, sans-serif');q.restore();for(let i=0;i<5;i++)spR(q,'#b5231b',40+R(i,10)*90,(192-24)*2,1.6,6+R(i,11)*14)}}
 bx('#8f8676',0,85,0,4);bx('rgba(30,22,18,.22)',0,85,4,7);
 // a stripe in the team's red over the arches; the glass of the concourse; slats above it
 bx('#b83a32',0,85,65,70);bx('#d65a4c',0,85,69,70);bx('#ece3d0',0,85,70,74);bx('rgba(30,22,18,.3)',0,85,63.4,65);
 bx('#39424d',4,81,75,109);for(let i=112;i<176;i+=6){bx('#8b8172',4,81,i,i+3);bx('#3b3834',4,81,i+3,i+6)}bx('#e6dcc8',0,85,176,192);bx('#b83a32',0,85,180,184);bx('rgba(30,22,18,.35)',0,85,174,176);
 // rain has run down from the ledges
 for(let i=0;i<9;i++)bx('rgba(58,46,38,.13)',R(i,12)*82,R(i,12)*82+1.4,R(i,13)<.5?4:112,R(i,13)<.5?14+R(i,14)*44:122+R(i,14)*52);
 if(ban=='board'){bx('#17161d',0,85,110,176);bx('#2b2d35',0,85,112,174);bx('#3a3d47',0,85,170,174);for(let i=0;i<4;i++)bx('#1f2028',4+i*21,5+i*21,112,170)}
 q.save();q.globalCompositeOperation='multiply';q.fillStyle=DTAW[wm];q.fillRect(0,0,w,h);q.restore();
 // the sky or the sun in the glass
 const G=wm<2?['#1c3148','#294660','#3a5f80']:wm==2?['#2a4a68','#47718f','#8fb0bd']:['#a4643a','#dd9450','#ffcf86'];for(let i=0;i<4;i++){const a=5.4+i*18.7,r=R(i,15);if(r<.09){bx('#0c0d13',a,a+17.4,76.4,107.6);pa([[a,76.4],[a+5,86],[a+9,78],[a+14,90],[a+17.4,76.4]],'rgba(190,214,228,.55)');continue}bx(G[0],a,a+17.4,76.4,107.6);bx(G[1],a,a+17.4,84+r*8,107.6);bx(G[2],a,a+17.4,96+r*8,107.6);pa([[a+3,107.6],[a+8,107.6],[a+4,76.4],[a,76.4],[a,84]],'rgba(255,250,232,.20)');if(r>.8)bx('rgba(255,222,150,.7)',a+2,a+15,78,84)}bx('#55606c',4,81,91,92.4);
 if(ban=='Z'){const f=['#7d2430','#93302f','#b83a32','#cf4a3c','#dc5644'][wm];pa([[25,174],[60,174],[60,120],[42.5,112],[25,120]],'#2a1016');pa([[26,173],[59,173],[59,121],[42.5,113.4],[26,121]],f);for(const x of[31,41,51])bx('rgba(30,6,10,.16)',x,x+3,118,173);bx('#f2ead8',26,59,166,169);kpText(q,'Z',85,(192-146)*2,60,62,wm<2?'#c9c4cc':'#f7efdc','Georgia, "Times New Roman", serif');bx('#6a6e76',24,61,173,175.4)}
 if(ban[0]=='s'){const t=ban.slice(2),[s,u]=kpLines(t),lo=u?126:142,e=wm<2?'#b9bac6':'#ece7d8';pa([[8,177],[77,175],[76,lo+3],[60,lo],[44,lo+3.4],[26,lo-1],[9,lo+3]],'rgba(20,14,18,.4)');pa([[9,178],[76,176],[75,lo+4],[60,lo+1],[44,lo+4.4],[26,lo],[10,lo+4]],e);for(let i=0;i<5;i++)bx('rgba(90,84,96,.16)',14+i*13,17+i*13,lo+4,176);kpText(q,s,85,(192-(u?163:159))*2,124,u?36:40,'#a8241c','Impact, Arial Black, sans-serif');if(u)kpText(q,u,85,(192-143)*2,124,34,'#a8241c','Impact, Arial Black, sans-serif')}})}
// sixteen rows of the stands behind it, seen from behind and above: seats, the walkways across (v 1: with a flight of steps at its west side; v 2, 3: other seats missing)
const dtSeatTx=v=>whTx('dt|seat|'+v,170,384,(q,w,h)=>{const R=(i,j)=>pvHash(i+v*57,j,719);spR(q,'#3c3a42',0,0,w,h);for(let r=0;r<16;r++){const y=h-(r+1)*24;if(r==5||r==11){spR(q,'#6f6b70',0,y,w,24);spR(q,'#8b8583',0,y+3,w,9);spR(q,'#46434b',0,y+20,w,4);spR(q,'#cdc8bb',0,y+15,w,1.8);for(let x=6;x<w;x+=28)spR(q,'#aaa598',x,y+11,2,10);continue}
  spR(q,'#57535b',0,y,w,13);spR(q,'#726c72',0,y+2,w,5);spR(q,'rgba(10,8,14,.45)',0,y+9,w,5);for(let i=0;i<8;i++){const x=i*21.25+1.4,m=R(i+r*8,1);if(m<.05){spR(q,'#2a2830',x+4,y+15,10,7);continue}spR(q,'#711f1c',x,y+11,18.6,13);spR(q,m>.93?'#9a302a':r%2?'#b83a32':'#c4443a',x,y+12,18.6,9.6);spR(q,'#e2705f',x+1,y+12,16.6,2);spR(q,'rgba(60,10,10,.3)',x+8.6,y+14,1.4,7)}}
 for(let i=0;i<7;i++){const x=R(i,5)*w,y=R(i,6)*h;spR(q,R(i,7)<.6?'#e9e4d6':'#4a6a8a',x,y,3+R(i,8)*4,2+R(i,9)*3)}
 if(v==1)for(let r=0;r<32;r++){const y=h-(r+1)*12;spR(q,r%2?'#a59f95':'#8f8980',0,y,24,12);spR(q,'#c9a63a',0,y+10,24,1.4);spR(q,'rgba(12,10,16,.4)',24,y,3,12)}});
// a gate's shutter: slats pulled down, a chain and its lock, a plank, dents and hands
const dtStdTx=(v,wm)=>whTx('dt|stds|'+v+'|'+wm,248,196,(q,w,h)=>{const R=(i,j)=>pvHash(i+v*43,j,727);spR(q,'#8b9097',0,0,w,h);for(let y=0;y<h;y+=11){spR(q,'#a4a9b0',0,y,w,3);spR(q,'#666b73',0,y+8,w,3)}for(let i=0;i<14;i++){q.fillStyle='rgba(110,60,34,.22)';q.beginPath();q.ellipse(R(i,1)*w,R(i,2)*h,5+R(i,3)*16,3+R(i,4)*8,0,0,7);q.fill()}
 for(let i=0;i<3;i++){const x=30+R(i,5)*190,y=30+R(i,6)*110;q.fillStyle='rgba(20,20,28,.28)';q.beginPath();q.ellipse(x,y,16+R(i,7)*14,10+R(i,8)*8,0,0,7);q.fill();q.fillStyle='rgba(255,255,255,.14)';q.beginPath();q.ellipse(x+4,y+6,10,5,0,0,7);q.fill()}for(let i=0;i<4;i++){const x=20+R(i,9)*200,y=80+R(i,10)*70;q.fillStyle='rgba(120,16,14,.75)';q.beginPath();q.ellipse(x,y,5,6,0,0,7);q.fill();for(let k=0;k<4;k++)q.fillRect(x-5+k*3,y-13-(k%3),2,8);q.fillRect(x-1,y+5,2,14+R(i,11)*22)}
 if(v==2){q.fillStyle='#0b0b11';q.beginPath();q.moveTo(w,h);q.lineTo(w-74,h);q.lineTo(w-60,h-22);q.lineTo(w,h-46);q.fill();q.strokeStyle='#b9bec6';q.lineWidth=2.4;q.beginPath();q.moveTo(w-74,h);q.lineTo(w-60,h-22);q.lineTo(w,h-46);q.stroke()}
 q.save();q.globalCompositeOperation='multiply';q.fillStyle=DTAW[wm];q.fillRect(0,0,w,h);q.restore();q.strokeStyle='#17151c';q.lineWidth=9;q.beginPath();q.moveTo(0,104);q.quadraticCurveTo(w/2,150,w,104);q.stroke();q.strokeStyle='#c4c9d1';q.lineWidth=5;q.setLineDash([8,4]);q.stroke();q.setLineDash([]);spR(q,'#17151c',w/2-13,118,26,24);spR(q,'#cfa544',w/2-10,121,20,18);spR(q,'#6a4f18',w/2-2,127,4,7);
 q.save();q.translate(w/2,66);q.rotate(-.1);spR(q,'#17151c',-92,-18,184,36);spR(q,'#c9a878',-89,-15,178,30);for(let x=-80;x<80;x+=13)spR(q,'rgba(110,76,38,.25)',x,-15,1.6,30);for(const x of[-83,79])spR(q,'#5a5e66',x,-2,4,4);kpText(q,'CLOSED',0,1,150,26,'#9a1814');q.restore()});
const dtGateSg=(t,lit)=>whTx('dt|gsg|'+t+(lit?1:0),248,60,(q,w,h)=>{if(!lit){spR(q,'#17151c',0,0,w,h);spR(q,'#2a2c34',4,4,w-8,h-8);spR(q,'#3b3e48',4,4,w-8,5)}kpText(q,t,w/2,h/2+2,w-30,40,'#ffd84a')});
// the letters over the main doors; k: 0 their sides, 1 their faces, 2 what shines of them in the dark
const dtStTx=(t,k)=>whTx('dt|st|'+t+k,1024,120,(q,w,h)=>{q.clearRect(0,0,w,h);const F='"Arial Black", Impact, Arial, sans-serif',L=1.12;q.save();q.scale(1,L);if(k==0)kpText(q,t,w/2,h/2/L+3,w-36,84,'#3a0f10',F);else if(k==1){kpText(q,t,w/2,h/2/L+3,w-36,84,'#7d1b18',F);kpText(q,t,w/2-1.5,h/2/L+1.5,w-40,83,'#ee4a38',F);q.globalCompositeOperation='source-atop';spR(q,'rgba(255,214,190,.34)',0,18,w,20)}else kpText(q,t,w/2-1.5,h/2/L+1.5,w-40,83,'#ff5a44',F);q.restore()});
// the front made once from the map
function dtArenaOf(d){const o=(d.paths||[]).find(p=>p.p=='arena');if(!o)return null;let P=[];for(const p of cmPathSm(o).slice().sort((a,b)=>a[0]-b[0]))if(!P.length||p[0]-P[P.length-1][0]>1)P.push(p);if(P.length<8)return null;const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const L=S[S.length-1],bw=DTAR.bay,
 at=s=>{s=cl(s,0,L);let i=1;while(i<S.length-1&&S[i]<s)i++;const k=(s-S[i-1])/(S[i]-S[i-1]),a=P[i-1],b=P[i];return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]},nr=s=>{const a=at(s-30),b=at(s+30),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]},N=Math.floor(L/2/bw),Q=[];
 for(let k=-N-1;k<=N+1;k++){const s=cl(L/2+k*bw,0,L),p=at(s),n=nr(s);Q.push({k,x:p[0],y:p[1],nx:n[0],ny:n[1]})}
 const E={o,Q,B:[],gates:[],sign:null},near=(x,y)=>Q.reduce((b,q)=>Math.hypot(q.x-x,q.y-y)<Math.hypot(b.x-x,b.y-y)?q:b,Q[0]);
 for(const g of d.obj)if(g.k=='stadgate'){const q=near(g.x,g.y);q.gate=(cmTxt(g.tx,12)||'GATE A').toUpperCase();E.gates.push(q)}const sg=d.obj.find(q=>q.k=='stadsign');if(sg){const q=near(sg.x,sg.y+70);E.sign={k:q.k,t:(cmTxt(sg.tx,28)||'ZOMBVILLE STADIUM').toUpperCase()}}
 const wm=q=>cl(Math.round((q.nx+.42)/.84*4),0,4),W_={'-14':'b:NO|ROOM','-11':'b:GO|BACK','-7':'b:FULL','6':'b:THEY|LIED','11':'b:KEEP|OUT','14':'b:TURN|BACK'},SH={'-6':'s:HELP US','6':'s:SEND|MEDICS','11':'s:ALIVE|INSIDE'},seq='tpdxptdp';
 for(let i=0;i<Q.length-1;i++){const a=Q[i],b=Q[i+1],k=a.k,nx=(a.nx+b.nx)/2,g=a.gate||b.gate,sn=E.sign&&k>=E.sign.k-3&&k<E.sign.k+3,kd=g?'w':sn?(k==E.sign.k-2||k==E.sign.k+1?'x':'d'):W_[k]||seq[(k+32)%8],bn=sn?'board':g?'':SH[k]||((k%2+2)%2?'Z':'');E.B.push({a,b,i,k,nx,ny:(a.ny+b.ny)/2,tx:[kd,bn,wm({nx}),(k+40)%3],seat:((k%3)+3)%3==0?1:2+((k+40)%2)})}
 // light masts and flags on the rim
 E.masts=[-12,-6,6,12].map(k=>Q.find(q=>q.k==k)).filter(Boolean).map((q,i)=>({q,M:dtFloodM(q.x-q.nx*40,q.y-q.ny*40,i==2)}));E.flags=Q.filter(q=>((q.k%2)+2)%2==1&&!q.gate&&!(E.sign&&Math.abs(q.k-E.sign.k)<4));return E}
const dtFloodM=(x,y,bad)=>dtOnR(x,y,K=>{const H=74;for(const s of[-7,7])K.rod([s,0,0],[s*.6,0,H],3,'#7d848e');for(let i=0;i<5;i++)K.rod([-6.6+i*.5,0,i*H/5],[6.2-i*.5,0,(i+1)*H/5],1.5,'#646b75');K.box(-10,10,-6,6,0,4,'#8d8a82','#6a675f').layer();for(let r=0;r<3;r++)for(let i=0;i<5;i++)if(!(bad&&r==2&&i>2))K.box(-34+i*14,-23+i*14,-6,4,H-6+r*13,H+5+r*13,'#4a505a',(i+r)%2?'#343a44':'#3b424d');K.layer().box(-37,37,4,6,H-9,H-7,'#8a919b','#5f6670').box(-37,37,4,6,H+31,H+33,'#8a919b','#5f6670').box(-37,-35,4,6,H-9,H+33,'#8a919b','#5f6670').box(35,37,4,6,H-9,H+33,'#8a919b','#5f6670').box(-1.5,1.5,4,7,-4+H,H+33,'#8a919b','#5f6670');return H+34});
// everything of it that is on the screen
function dtArena(E,g,c,Z){const A=DTAR,X0=cam.x-6,X1=cam.x+W+6,Y0=cam.y-6,Y1=cam.y+pvViewH()+6,sc=h=>1/(1-h/Z),at=(q,d,h,w=0)=>{const s=sc(h),x=q.x-q.nx*d+q.ny*w,y=q.y-q.ny*d-q.nx*w;return[c.x+(x-c.x)*s,c.y+(y-c.y)*s]},pr=(x,y,h)=>{const s=sc(h);return[c.x+(x-c.x)*s,c.y+(y-c.y)*s]};
 const Q=E.Q,mid=Q[Q.length>>1];if(mid.y<cam.y-160)return;const N=A.rows,far=q=>at(q,A.walk+A.row*N,A.top-2-A.drop*N),B=E.B.filter(b=>{const L=[at(b.a,0,0),at(b.b,0,0),at(b.a,A.wall,A.rim),at(b.b,A.wall,A.rim),far(b.a),far(b.b)],x=L.map(p=>p[0]),y=L.map(p=>p[1]);return Math.max(...x)>X0&&Math.min(...x)<X1&&Math.max(...y)>Y0});if(!B.length)return;
 const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=true;const po=(P,col)=>{g.fillStyle=col;g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()},q0=B[0].a,L=[q0,...B.map(b=>b.b)],band=(d0,h0,d1,h1,col)=>po([...L.map(q=>at(q,d0,h0)),...L.slice().reverse().map(q=>at(q,d1,h1))],col),line=(d,h,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();L.forEach((q,i)=>{const p=at(q,d,h);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.stroke()};
 // the stands, then the rim's walk
 band(A.walk-14,A.top,A.walk+A.row*N,A.top-2-A.drop*N,'#3a2228');dtQTs(g,()=>{for(const b of B){const tx=dtSeatTx(b.seat);for(let r=0;r<N;r+=4){const d0=A.walk+A.row*r,h0=A.top-2-A.drop*r,d1=d0+A.row*4,h1=h0-A.drop*4,a=at(b.a,d0,h0),e=at(b.b,d0,h0),f=at(b.b,d1,h1),k=at(b.a,d1,h1);if(Math.max(a[1],e[1])<Y0)break;if(Math.min(f[1],k[1])>Y1)continue;dtQT(g,tx,0,384-(r+4)*24,170,96,a,e,f,k,.8)}}});
 band(12,A.top,A.walk,A.top,'#a59c8c');band(A.walk-2,A.top,A.walk,A.top,'#6f685e');for(const m of E.masts)if(m.q.x>X0-120&&m.q.x<X1+120)try{m.M.draw(g,c,Z-A.top,(x,y,h)=>pr(x,y,h+A.top))}catch(e){}
 // the front, bay by bay
 dtQTs(g,()=>{for(const b of B){const tx=dtArTx(...b.tx);for(let i=0;i<3;i++){const h0=A.rim*i/3,h1=A.rim*(i+1)/3,a=at(b.a,A.wall,h0),e=at(b.b,A.wall,h0),f=at(b.b,A.wall,h1),k=at(b.a,A.wall,h1);if(Math.max(a[1],e[1])<Y0)break;dtQT(g,tx,0,384*(1-(i+1)/3),170,128,a,e,f,k,.6)}}});
 for(const b of B){
  // the low sun in its windows as you go by
  const s=1-Math.abs((b.a.x+b.b.x)/2-(c.x+230))/150;if(s>0&&b.nx>-.3){g.globalAlpha=s*.5;po([at(b.a,7.6,77,5),at(b.b,7.6,77,-5),at(b.b,7.6,107,-5),at(b.a,7.6,107,5)],'#ffe6b4');g.globalAlpha=1}}
 // the coping and the rail along the rim
 band(1,A.rim-7,1,A.rim,'#cfc5b2');band(1,A.rim,14,A.rim,'#efe6d3');line(1,A.rim,1,'rgba(255,246,222,.8)');line(1,A.rim-7,1.2,'rgba(24,18,20,.45)');g.strokeStyle='#4a525c';g.lineWidth=1.6;g.beginPath();for(const b of B)for(let i=0;i<3;i++){const x=b.a.x+(b.b.x-b.a.x)*i/3,y=b.a.y+(b.b.y-b.a.y)*i/3,p=pr(x-b.nx*8,y-b.ny*8,A.rim),q=pr(x-b.nx*8,y-b.ny*8,A.rim+13);g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1])}g.stroke();line(8,A.rim+7,1.3,'#4a525c');line(8,A.rim+13,2.4,'#39414b');line(8,A.rim+14,1.1,'#9aa3ad');
 // the piers
 const wml=q=>.86+cl(q.nx,-.45,.45)*.42,PG=new Map();for(const q of L){if(q.gate)continue;const k=Math.round((q.nx+.45)*6);let G=PG.get(k);if(!G)PG.set(k,G=[]);G.push(q)}const sdOf=q=>(c.x-q.x)*q.ny-(c.y-q.y)*q.nx>0?1:-1,many=(G,fn,col)=>{g.fillStyle=col;g.beginPath();for(const q of G){const P=fn(q);P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()}g.fill()},fc=(q,w,d,h0,h1)=>[at(q,d,h0,-w),at(q,d,h0,w),at(q,d,h1,w),at(q,d,h1,-w)],sf=(q,w,d,h0,h1)=>[at(q,A.wall,h0,w),at(q,d,h0,w),at(q,d,h1,w),at(q,A.wall,h1,w)];
 for(const[k,G]of PG){const f=.86+(k/6-.45)*.42;for(const sd of[-1,1]){const H=G.filter(q=>sdOf(q)==sd);if(!H.length)continue;const D=f*(sd>0?1.12:.66);many(H,q=>sf(q,9*sd,-1.5,0,9),dtMul('#a89d8b',D));many(H,q=>sf(q,7*sd,0,9,A.rim-3),dtMul('#ddd3c0',D))}
  many(G,q=>fc(q,9,-1.5,0,9),dtMul('#a89d8b',f));many(G,q=>fc(q,7,0,9,A.rim-3),dtMul('#ddd3c0',f));many(G,q=>fc(q,7,0,65,70),dtMul('#b83a32',f));many(G,q=>fc(q,9,-2,A.rim-6,A.rim+4),dtMul('#f2e9d6',f*1.04));many(G,q=>[at(q,-2,A.rim+4,-9),at(q,-2,A.rim+4,9),at(q,16,A.rim+4,9),at(q,16,A.rim+4,-9)],dtMul('#fbf3e2',f*1.04))}
 g.strokeStyle='rgba(60,46,38,.30)';g.lineWidth=1;g.beginPath();for(const q of L)if(!q.gate)for(const w of[-2.6,2.6]){const a=at(q,0,12,w),b=at(q,0,A.rim-8,w);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}g.stroke();
 // the gates: pylons, the shutter in its deep frame, the lit board over it
 for(const q of E.gates){const m=at(q,0,60);if(m[0]<X0-140||m[0]>X1+140)continue;const f=wml(q),i=E.gates.indexOf(q),wm=cl(Math.round((q.nx+.42)/.84*4),0,4),sd=(c.x-q.x)*q.ny-(c.y-q.y)*q.nx>0?1:-1,face=(w0,w1,d,h0,h1,col)=>po([at(q,d,h0,w0),at(q,d,h0,w1),at(q,d,h1,w1),at(q,d,h1,w0)],col),side=(w,d0,d1,h0,h1,col)=>po([at(q,d0,h0,w),at(q,d1,h0,w),at(q,d1,h1,w),at(q,d0,h1,w)],col),top=(w0,w1,d0,d1,h,col)=>po([at(q,d0,h,w0),at(q,d0,h,w1),at(q,d1,h,w1),at(q,d1,h,w0)],col);
  face(-62,62,A.wall-.2,0,98,'#121118');const tx=dtStdTx(i%4,wm);for(let k=0;k<2;k++){const h0=k*49,h1=k*49+49;dtQT(g,tx,0,98*(1-k),248,98,at(q,7.6,h0,-62),at(q,7.6,h0,62),at(q,7.6,h1,62),at(q,7.6,h1,-62),.4)}
  g.globalAlpha=.34;face(-62,62,7.5,78,98,'#0c0a12');g.globalAlpha=1;side(-62*sd,0,A.wall,0,98,dtMul('#a79c8a',f*(sd>0?.74:1.02)));
  for(const s of[-1,1]){const a=Math.min(s*62,s*82),b=Math.max(s*62,s*82);side(sd>0?b:a,0,A.wall,0,140,dtMul('#cbbfa9',f*(sd>0?1.1:.7)));face(a,b,0,0,140,dtMul('#d9cfbb',f));face(a,a+4,0,0,140,dtMul('#ece3d0',f*1.04));face(a,b,-1,0,10,dtMul('#a2978a',f));face(a,b,-.4,58,64,dtMul('#b83a32',f));face(a-2,b+2,-3,136,144,dtMul('#efe6d3',f));top(a-2,b+2,-3,A.wall+2,144,dtMul('#fbf3e2',f*1.03))}
  face(-5,5,A.wall-1,129,A.rim-7,dtMul('#ddd3c0',f));
  face(-62,62,-6,97,129,dtMul('#8f8574',f));dtQT(g,dtGateSg(q.gate,0),0,0,248,60,at(q,-6.2,98,-60),at(q,-6.2,98,60),at(q,-6.2,128,60),at(q,-6.2,128,-60),0);top(-62,62,-6,A.wall,129,dtMul('#d5cab6',f*1.05));face(-62,62,-6.1,127.6,129.4,dtMul('#efe6d3',f))}
 // the letters
 if(E.sign){const l0=E.sign.k-3,BS=B.filter(b=>b.k>=l0&&b.k<l0+6);const hm=(A.s0+A.s1)/2;dtQTs(g,()=>{for(const[d,k]of[[.8,0],[-1.2,0],[-3.1,0],[-5,1]])for(const b of BS)for(const[y,l,h0,h1]of k?[[60,60,A.s0,hm],[0,60,hm,A.s1]]:[[0,120,A.s0,A.s1]])dtQT(g,dtStTx(E.sign.t,k),(b.k-l0)*1024/6,y,1024/6,l,at(b.a,d,h0),at(b.b,d,h0),at(b.b,d,h1),at(b.a,d,h1),.3)});for(const b of BS){const u=at(b.a,-8,A.s1+3,42);po([at(b.a,-10,A.s1,38),at(b.a,-10,A.s1,46),at(b.a,-10,A.s1+5,46),at(b.a,-10,A.s1+5,38)],'#ffe39a');g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.5;g.drawImage(tpGlowPic('#ffd27a'),u[0]-26,u[1]-14,52,40);g.restore()}}
 // the flags
 const t=performance.now()/1000;for(const q of E.flags){const b=at(q,8,A.rim),e=at(q,8,A.rim+48);if(b[0]<X0-50||b[0]>X1+50||b[1]<Y0)continue;g.strokeStyle='#d5d9de';g.lineWidth=2;g.beginPath();g.moveTo(b[0],b[1]);g.lineTo(e[0],e[1]);g.stroke();const wv=u=>Math.sin(t*3.4+q.k*1.7-u*4.2)*3.2*u,F=(u,v)=>{const p=at(q,8,A.rim+47-v*20+wv(u),-34*u);return p},cl_=((q.k%4)+4)%4==1?['#c9402f','#a83024']:['#efe9dc','#cbc4b4'];for(let i=0;i<4;i++){const u=i/4,w=(i+1)/4;po([F(u,1),F(w,1),F(w,0),F(u,0)],cl_[Math.sin(t*3.4+q.k*1.7-u*4.2)>0?0:1])}}
 g.imageSmoothingEnabled=sm}
// what of it shines in the dark
function dtArenaLit(E,g,c,Z){const A=DTAR,sc=h=>1/(1-h/Z),at=(q,d,h,w=0)=>{const s=sc(h),x=q.x-q.nx*d+q.ny*w,y=q.y-q.ny*d-q.nx*w;return[c.x+(x-c.x)*s,c.y+(y-c.y)*s]},on=p=>p[0]>cam.x-120&&p[0]<cam.x+W+120&&p[1]>cam.y-60&&p[1]<cam.y+pvViewH()+60;
 for(const q of E.gates)if(on(at(q,0,112)))dtQT(g,dtGateSg(q.gate,1),0,0,248,60,at(q,-6.2,98,-60),at(q,-6.2,98,60),at(q,-6.2,128,60),at(q,-6.2,128,-60),0);
 if(E.sign){const l0=E.sign.k-3,t=performance.now()/1000,a=g.globalAlpha;for(const b of E.B)if(b.k>=l0&&b.k<l0+6&&on(at(b.a,0,140))){g.globalAlpha=a*(b.k==l0+4&&Math.sin(t*23)*Math.sin(t*3.1)>.35?.15:.85);for(const[y,h0,h1]of[[60,A.s0,(A.s0+A.s1)/2],[0,(A.s0+A.s1)/2,A.s1]])dtQT(g,dtStTx(E.sign.t,2),(b.k-l0)*1024/6,y,1024/6,60,at(b.a,-5,h0),at(b.b,-5,h0),at(b.b,-5,h1),at(b.a,-5,h1),0)}g.globalAlpha=a}}
// its ground in the baked map: dark under the stands, the field beyond them (the top edge of the map just reaches it)
{const T=cmPath('arena'),f0=T.f;T.f=function(g,P,o){if(!PVPQ||!dtSun())return f0(g,P,o);pthClip(g,P,()=>{const bb=cmPolyBB(P);spR(g,'#26222a',bb.x0,bb.y0,bb.x1-bb.x0,bb.y1-bb.y0)});const E=dtArenaOf(PVMD);if(!E)return;const d=DTAR.walk+DTAR.row*DTAR.rows-16,R=E.Q.map(q=>[q.x-q.nx*d,q.y-q.ny*d]);g.save();try{g.beginPath();R.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.lineTo(R[R.length-1][0],-60);g.lineTo(R[0][0],-60);g.closePath();g.clip();
  spR(g,'#3f7a38',0,-60,4400,400);for(let x=0;x<4400;x+=120)spR(g,'#478640',x,-60,60,400);for(let x=1450;x<2660;x+=60)spR(g,'rgba(240,240,230,.75)',x,-60,2.4,94);spR(g,'#e9e6da',1380,30,1340,5);spR(g,'#8a5a3a',0,44,4400,300)}finally{g.restore()}}}
s3Own('downtown',Object.fromEntries(['stadgate','stadsign'].map(k=>[k,[v=>{const K=pvpKit(v,0),M=K.done(1);M.bb=[v.x-2,v.y-2,v.x+2,v.y+2];M.shadow=()=>{};M.draw=()=>{};return M},0]])));
