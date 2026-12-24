//# world/tall-pieces.js — Street furniture at its real height and lamps that shine from their own lens, on maps with collision at the feet: lamp posts, lot lights, floodlights, road signs, hoops, gates, poles
//# (The owner's second polish pass, Dec 21.) The first models of these were as high as their old flat pictures: a lamp post stood 57 units, less than
//# a person (about 80), and a stop sign was squashed into an oval, as upright things are drawn at about half their height. Here a lamp stands
//# 1.5 times a person, a sign's face hangs above their heads and is drawn as tall as it is wide. Maps without "feetCollision" keep the first models.
//# To add one: a builder v → model below and a line in tpSet at the end.
function tpOn(d){d=d||(typeof PVMD!='undefined'?PVMD:null);return !!(d&&d.pv&&d.ft)}
// lamps: [the lens's middle in the piece's frame: s, t, h, colour, how far its glow reaches px] → M.lamps in map points (dpGlow draws them)
function tpLit(M,K,L){M.lamps=L.map(([s,t,h,c,r])=>{const p=K.Fr.W3(s,t,h);return[p[0],p[1],p[2],c,r]});return M}
const TPD='#1f2127',TPM='#454a55',TPP='#30333b';

// ---- a street lamp (lamp): a fluted iron base, the pole with its ladder bar, a lantern with a pane on each side and a pointed cap ----
function tpLamp(v){const K=pvpKit(v,0),H=112,pane=whTx('tp|pane',9,13,(q,w,h)=>{spR(q,TPD,0,0,w,h);spR(q,'#ffdc8a',1,1,w-2,h-2);spR(q,'#fff4cc',2,3,w-4,h-5);spR(q,'rgba(120,80,20,.35)',1,h-3,w-2,2);spR(q,TPD,w/2-.4,0,.8,h)});
 K.box(-5,5,-5,5,0,3,'#5a5e68','#43464f').layer().cyl(3.8,3,12,TPM,TPP,8).cyl(4.4,12,14,TPM,TPD,8).layer().rod([0,0,14],[0,0,H-13],2.7,TPP).rod([-6.5,0,H-20],[6.5,0,H-20],1.4,TPP)
  .layer().cyl(3.6,H-15,H-12,TPM,TPD,8).layer().box(-4.6,4.6,-4.6,4.6,H-12,H+2,TPP,TPD,{long:pane,end:pane}).layer().box(-6,6,-6,6,H+2,H+4,TPM,TPD).layer();
 twCone(K,0,0,6.4,H+4,0,H+11,4,[TPP,TPD,TPP,TPM],Math.PI/4);return tpLit(K.done(H+11),K,[[0,0,H-5,'#ffdf9a',30]])}

// ---- a parking lot's double light (plight): a concrete footing, a tall tapered pole, a head out on each side with its lens below ----
function tpLot(v){const K=pvpKit(v,0),PL='#7c818c',HD='#8a909c',LN='#fff2b0',H=136;
 K.cyl(6.4,0,9,'#b0aca0','#928e82',10).layer().box(-4,4,-4,4,9,10.6,'#5a5e66','#3a3d44').layer().rod([0,0,10],[0,0,H*.55],4.6,PL).layer().rod([0,0,H*.55],[0,0,H+2],3.8,PL).layer().rod([-30,0,H],[30,0,H],3,'#4a4e58').layer();
 for(const s of[-25,25])K.box(s-10,s+10,-5.5,5.5,H-4,H-2.6,LN,LN).box(s-11,s+11,-6.5,6.5,H-2.6,H+4,HD,'#4a4e58');
 K.layer().box(-2.6,2.6,-2.6,2.6,H+2,H+5,HD,TPD);return tpLit(K.done(H+5),K,[[-25,4,H-5,'#f4f0ff',24],[25,4,H-5,'#f4f0ff',24]])}

// ---- a floodlight (floodlight; its colour is the light's): two lamp heads on a cross bar, tilted down over what they light. In the dark their beams
// show from the lenses down to the ground, so the light on the ground reads as theirs (the pool itself: TPLT below) ----
function tpFlood(v){const o=v.o||{},K=pvpKit(v,0),PL='#6a6e78',HD='#3a3d46',H=132,LC=typeof pcCol=='function'&&typeof PKLT!='undefined'?pcCol(o.c,PKLT):'#fff2c8',{W3,V3}=K.Fr;
 K.box(-6,6,-6,6,0,6,'#b0aca0','#928e82').layer().box(-3.6,3.6,-3.6,3.6,6,7.6,'#5a5e66','#3a3d44').layer().rod([0,0,7],[0,0,H],4,PL).layer().rod([-23,0,H],[23,0,H],3,'#4a4e58').layer();
 // a head: a box leaning out over +t, its lens on the leaning front
 const n=(()=>{const a=.5;return V3(0,Math.cos(a),-Math.sin(a))})();
 for(const s of[-14,14]){K.rod([s,0,H],[s,2,H+4],2.2,TPD);const a=s-11,b=s+11,Q=(t,h)=>[t,h],bk=[Q(-1,H+6),Q(3,H+17)],fr=[Q(7,H+3),Q(11,H+14)],q=(p,x)=>W3(x,p[0],p[1]);
  const face=(P,nn,col)=>K.F.push({P,n:nn,col});
  face([q(bk[1],a),q(bk[1],b),q(fr[1],b),q(fr[1],a)],V3(0,.3,.95),'#565b66');face([q(bk[0],b),q(bk[0],a),q(bk[1],a),q(bk[1],b)],V3(0,-.94,.34),'#2c2f37');face([q(bk[0],a),q(bk[0],b),q(fr[0],b),q(fr[0],a)],V3(0,-.3,-.95),'#22242b');
  for(const[x,d]of[[a,-1],[b,1]])face([q(bk[0],x),q(fr[0],x),q(fr[1],x),q(bk[1],x)],V3(d,0,0),HD);
  face([q(fr[0],a),q(fr[0],b),q(fr[1],b),q(fr[1],a)],n,HD);const I=(k,x)=>W3(x,7.1+(11.1-7.1)*k,H+3+11*k);K.F.push({P:[I(.12,a+1.5),I(.12,b-1.5),I(.88,b-1.5),I(.88,a+1.5)],n,col:LC,lens:1});
  K.S.push({P:[q(bk[1],a),q(bk[1],b),q(fr[0],b),q(fr[0],a)]});K.hide([[a,-1],[b,-1],[b,11],[a,11]].map(p=>W3(p[0],p[1],0)),H+3,H+17,[bk[0],bk[1],fr[0],fr[1]].flatMap(p=>[q(p,a),q(p,b)]))}
 // the beams
 const LT=!v.flat&&typeof PVMD!='undefined'&&PVMD&&PVMD.lt,P_=LT&&typeof cmLtP=='function'?cmLtP(LT.t):null,k=P_?P_.lit*Math.max(0,Math.min(1,+LT.a||0)):0;
 if(k>.02){const al=Math.min(.34,.1+k*.3);K.layer();for(const s of[-14,14])K.F.push({P:[W3(s-9,9,H+5),W3(s+9,9,H+5),W3(s*1.5+46,150,0),W3(s*1.5-46,150,0)],n:[0,0,1],gl:cmLtRGB(LC).concat(al)})}
 return tpLit(K.done(H+17),K,[[-14,9,H+8,LC,34],[14,9,H+8,LC,34]])}
// where the light of a lamp falls on the ground on these maps, for the kinds whose old light started at their flat picture's lamp, high above the base
// (the court's floodlights lit from 106 px north of their poles). As OB[k].lt, turned with the prop; an empty list: no pool on the ground
// (TPLTM[map id][kind]: the same for one map only)
const TPLTM={},tpLt=(d,k)=>TPLTM[d.id]&&TPLTM[d.id][k]||TPLT[k];
const TPLT={floodlight:[{dx:-34,dy:92,r:165,i:.9},{dx:34,dy:92,r:165,i:.9},{dx:0,dy:205,r:215,i:.9}],tlight:[],cdl:[{dx:0,dy:-4,r:76,c:'#ffb040',f:'flk'}]};

// ---- road signs: stopsign, schoolx (the school crossing), streetsign (a street's name on two blades that cross) ----
// words for a sign: a font pixel kx wide and ky high (an upright face is drawn at about half its height, so some of its rows are lost: two rows to a
// font row keep the letters whole)
function tpWords(q,t,x,y,col,kx,ky){q.fillStyle=col;const x0=Math.round(x-(t.length*4-1)*kx/2);for(let i=0;i<t.length;i++){const b=SPFONT[t[i]];if(!b)continue;for(let j=0;j<15;j++)if(b>>(14-j)&1)q.fillRect(x0+(i*4+j%3)*kx,y+(j/3|0)*ky,kx,ky)}}
const TPOCT=(q,c,x,y,w,h,k)=>{const a=w*k,b=h*k;q.fillStyle=c;q.beginPath();[[a,0],[w-a,0],[w,b],[w,h-b],[w-a,h],[a,h],[0,h-b],[0,b]].forEach((p,i)=>i?q.lineTo(x+p[0],y+p[1]):q.moveTo(x+p[0],y+p[1]));q.closePath();q.fill()};
function tpPost(K,H,col){K.box(-2.6,2.6,-2.6,2.6,0,1.5,'#6a6e78','#4a4e58').rod([0,-1.4,0],[0,-1.4,H],2.4,col||'#9aa0a8');return K}
// the post again over the back of the plate, with its two clamps: drawn only from behind the sign, where the post is nearer than the plate
function tpPostB(K,h0,H){const F=K.layer().F;K.rod([0,-1.6,h0-3],[0,-1.6,H],2.4,'#9aa0a8').box(-4,4,-1.8,-.4,h0+6,h0+9,'#7a808a','#6a6e78').box(-4,4,-1.8,-.4,H-9,H-6,'#7a808a','#6a6e78');for(const f of F){f.cn=K.Fr.V3(0,-1,0);f.cp=K.Fr.W3(0,.4,0)}return K}
function tpStop(v){const K=pvpKit(v,0),h0=86,h1=130,tx=whTx('tp|stop',26,26,(q,w,h)=>{TPOCT(q,'#16111c',0,0,w,h,.29);TPOCT(q,'#f4f1ec',1,1,w-2,h-2,.29);TPOCT(q,'#d02a22',2.4,2.4,w-4.8,h-4.8,.29);tpWords(q,'STOP',w/2,h/2-5,'#ffffff',1,2)});
 tpPost(K,h1-4);twPlate(K,tx,-13,13,.4,h0,h1,'#8a9098');return tpPostB(K,h0,h1-4).done(h1)}
function tpSchool(v){const K=pvpKit(v,0),h0=86,h1=132,tx=whTx('tp|sx',26,26,(q,w,h)=>{const pent=(c,k)=>{q.fillStyle=c;q.beginPath();q.moveTo(w/2,k);q.lineTo(w-k,h*.42);q.lineTo(w-k,h-k);q.lineTo(k,h-k);q.lineTo(k,h*.42);q.closePath();q.fill()};pent('#16111c',0);pent('#d8e020',1.4);pent('#16111c',2.6);pent('#d8e020',3.4);
   // two children walking
   for(const x of[8,15]){spR(q,'#16111c',x,8,3,3);spR(q,'#16111c',x-1,12,5,5);spR(q,'#16111c',x-1,17,2,5);spR(q,'#16111c',x+2,17,2,5)}spR(q,'#16111c',12,13,2,2)});
 tpPost(K,h1-6);twPlate(K,tx,-13,13,.4,h0,h1,'#8a9098');return tpPostB(K,h0,h1-4).done(h1)}
function tpStreet(v){const o=v.o||{},K=pvpKit(v,0),t=String(o.tx||'MAIN ST').toUpperCase().slice(0,14),L=Math.max(34,t.length*8+8),h0=98,h1=128,G='#1e6a3a',tx=whTx('tp|st|'+t,L,18,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,'#f0f0ea',1,1,w-2,h-2);spR(q,G,2,2,w-4,h-4);tpWords(q,t,w/2,4,'#ffffff',2,2)});
 tpPost(K,h1+3,'#8a9096');K.box(-2,2,-3,1,h1+3,h1+5.5,'#d8dce2','#8a9096');
 // the cross street's blade, end on, behind the name
 K.box(-.7,.7,-17,-2.4,h0+3,h1-3,G,'#175a30');twPlate(K,tx,-L/2,L/2,.6,h0,h1,null,1);return K.done(h1+5.5)}
// ---- a small parking sign on a post (parksign; its words, a second line after |) ----
function tpPark(v){const o=v.o||{},K=pvpKit(v,0),T=String(o.tx||'RESERVED').toUpperCase().split('|').slice(0,2),W=Math.max(...T.map(s=>s.length*4+7),22),H=T.length>1?19:13,C=cmCol(o.c,'#24508c'),h0=62,h1=h0+H*1.75,
  tx=whTx('tp|pk|'+C+'|'+T.join('|'),W,H,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,'#f4f4f0',1,1,w-2,h-2);spR(q,C,2,2,w-4,h-4);T.forEach((s,i)=>spPix(q,s,w/2+.5,4+i*7,'#ffffff',1,'c'))});
 tpPost(K,h1-3);twPlate(K,tx,-W/2,W/2,.4,h0,h1,'#8a9098');return tpPostB(K,h0,h1-3).done(h1)}

// ---- a basketball hoop (hoop): a padded pole behind the line, an arm out over the court, a full-size backboard with its square and the rim with its net.
// It faces the nearest other hoop (a court between them), else the way the prop is turned (south when unturned) ----
function tpHoop(v){const o=v.o||{};let a=v.a+Math.PI/2,bd=1e9;
 if(typeof PVMD!='undefined'&&PVMD&&!(+o.r))for(const q of PVMD.obj){if(q===o||q.k!='hoop')continue;const d=Math.hypot(q.x-o.x,q.y-o.y);if(d<bd&&d<1500){bd=d;a=Math.atan2(q.y-o.y,q.x-o.x)}}
 const K=pvpKit({x:v.x,y:v.y,a},0),GY='#5a5f6a',OR='#e8702a',NT='#f4f2ea',B0=112,B1=168,BW=25,X=20,RH=121;
 const bd_=whTx('tp|hoop',50,36,(q,w,h)=>{spR(q,'#16111c',0,0,w,h);spR(q,'#c0392b',1,1,w-2,h-2);spR(q,'#eef0f2',2.5,2.5,w-5,h-5);spR(q,'rgba(120,150,190,.18)',2.5,2.5,w-5,(h-5)*.45);q.strokeStyle='#c0392b';q.lineWidth=2;q.strokeRect(w/2-8,h-19,16,12)}),
  // the back of the board: clear panel in its steel frame, so the rim shows through it from behind
  bk=whTx('tp|hoopf',50,36,(q,w,h)=>{q.strokeStyle='#8f3a30';q.lineWidth=2;q.strokeRect(1.5,1.5,w-3,h-3);q.strokeRect(w/2-8,h-19,16,12);for(const y of[h*.3,h*.7])spR(q,'#7a808a',2,y,w-4,1.6);for(const x of[w/2-12,w/2+10])spR(q,'#7a808a',x,2,2,h-4)});
 // from behind the board (the court side away from the camera) its rim comes first, then the board, then the arms and the pole; from the front the other way round
 const cp=K.Fr.W3(X-.5,0,B0),nF=K.Fr.V3(1,0,0),nB=K.Fr.V3(-1,0,0),of=(L,n)=>{K.layer().F.push(...L.map(f=>({...f,cn:n,cp})))};
 K.box(-6,6,-6,6,0,3,'#6a6e78','#4a4e58').layer().box(-3.6,3.6,-3.6,3.6,3,58,'#2f5fa0','#234a80').layer();
 K.rod([0,0,58],[0,0,132],4,GY).rod([0,0,130],[X-1,0,144],3,GY).rod([0,0,112],[X-1,0,126],2.4,GY);const A=K.F.splice(0),R=8,cx=X+R+3,ring=[];
 for(let i=0;i<=10;i++){const b=i/10*Math.PI*2;ring.push([cx+Math.cos(b)*R,Math.sin(b)*R,RH])}
 K.box(X+.6,X+3,-3,3,RH-3,RH+2,OR,'#b8541c');for(let i=0;i<10;i++)K.rod(ring[i],ring[i+1],1.8,OR);
 for(let i=0;i<10;i++){const p=ring[i],q=ring[(i+1)%10],lo=k=>[cx+(k[0]-cx)*.55,k[1]*.55,RH-20];K.rod(p,lo(q),.8,NT).rod(q,lo(p),.8,NT)}
 const N=K.F.splice(0);of(N,nB);of(A,nF);
 K.layer().box(X-1.4,X+.4,-BW,BW,B1-2,B1,'#e8eaee','#8a9098').box(X-1.4,X+.4,-BW,BW,B0,B0+2,'#e8eaee','#8a9098').box(X-1.4,X+.4,-BW,-BW+2,B0,B1,'#e8eaee','#8a9098').box(X-1.4,X+.4,BW-2,BW,B0,B1,'#e8eaee','#8a9098').layer();
 // the board's faces: across the pole's direction (s), so its pictures go on its two ends
 {const B=K.Fr,f=(s,sg,tx,o)=>K.F.push({P:[B.W3(s,sg*BW,B0),B.W3(s,-sg*BW,B0),B.W3(s,-sg*BW,B1),B.W3(s,sg*BW,B1)],n:B.V3(sg,0,0),col:'#eef0f2',tex:tx,O:B.W3(s,sg*BW,B1),Ua:B.V3(0,-sg*2*BW/tx.width,0),Va:[0,0,-(B1-B0)/tx.height],...o});f(X+.6,1,bd_);f(X-1.5,-1,bk,{tex:null,col:'rgba(222,234,244,.5)'});f(X-1.6,-1,bk,{bare:1})}
 K.hide([[X-1.4,-BW],[X+.4,-BW],[X+.4,BW],[X-1.4,BW]].map(([s,t])=>K.Fr.W3(s,t,0)),B0,B1);
 of(A,nB);of(N,nF);
 return K.done(B1)}

// ---- the lot gate (lotgate): its housing beside the road and the striped arm across it, lifted clear of its rest and of everyone's head: people pass
// under it. lotgateup: the arm straight up, the way open ----
function tpGate(up){return function(v){const K=pvpKit(v,0),Y='#e0b830',H=46,W_='#f4f0e8',R='#d83a2e',
 post=whTx('tp|lg',12,H,(q,w,h)=>{spR(q,Y,0,0,w,h);for(let y=-w;y<h;y+=9){q.fillStyle='#16111c';q.beginPath();q.moveTo(0,y);q.lineTo(w,y+w);q.lineTo(w,y+w+4);q.lineTo(0,y+4);q.fill()}spR(q,'#2a2a30',2,5,w-4,9);spR(q,up?'#3fd25a':'#1a4a22',3,7,2.4,3);spR(q,up?'#5a1a14':'#ff4a3a',7,7,2.4,3)});
 whBox(K,-7,7,-9,9,0,2.5,'#8e8a80','#7a766c');K.layer();whBox(K,-5.5,5.5,-7.5,7.5,2.5,H,Y,WHO,{s0:post,s1:post,nt:post,pt:post});whBox(K,-6.5,6.5,-8.5,8.5,H,H+3,'#2a2a30','#16111c');K.layer();
 if(up){// the arm upright on the housing's road side, leaning a touch; its counterweight below the pivot
  const L=118,n=9,at=k=>[-7-k*L*.05,0,H-6+k*L];for(let i=0;i<n;i++)K.rod(at(i/n),at((i+1)/n),3.4,i%2?W_:R,2.4);K.box(-10,-5.5,-3.4,3.4,H-14,H-4,'#3a3d46','#26282e');K.box(-15,-11,-1.6,1.6,H-6+L-1,H-6+L+3,'#c83a2e','#8a2a22');return K.done(H-6+L+3)}
 const P0=64,P1=104,at=k=>[-6-k*96,0,P0+(P1-P0)*k];K.box(-4,4,-5,5,H+3,P0-2,'#3a3d46','#26282e').box(-7,7,-4,4,P0-3,P0+4,'#2a2a30','#16111c').rod([6,0,P0-1],[16,0,P0-6],4.4,'#3a3d46').layer();
 for(let i=0;i<8;i++)K.rod(at(i/8),at((i+1)/8),3.2,i%2?W_:R,2.4);
 K.layer().rod([-98,-2,0],[-98,-2,36],1.8,'#9aa0a8').rod([-98,-2,36],[-101,-2,41],1.6,'#9aa0a8').rod([-98,-2,36],[-95,-2,41],1.6,'#9aa0a8');return K.done(P1+4)}}

// ---- a telephone pole and a traffic signal in two pieces: the part people can stand in front of goes among everything else (someone south of it
// covers it, someone north of it is behind it), what is overhead stays over the roofs and the people ----
const TPCUT=74;
function tpSplit(fn){return v=>{const M=fn(v);if(!M||!M.ov)return M;const r=(M.RX||[]).find(b=>b.A&&Math.min(b.A[2],b.B[2])<6&&Math.max(b.A[2],b.B[2])>TPCUT+6&&Math.hypot(b.A[0]-b.B[0],b.A[1]-b.B[1])<3);if(!r)return M;   // (r: the pole, the one rod from the ground up)
 const x=r.A[0],y=r.A[1],d0=M.draw,hw=Math.max(6,r.w/2+2.5),clip=(g,pr,inside)=>{const a=pr(x,y,TPCUT),b=pr(x,y,0),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,nx=-uy*hw,ny=ux*hw,e=[b[0]+ux*9,b[1]+uy*9];
  g.beginPath();if(!inside)g.rect(a[0]-3000,a[1]-3000,6000,6000);g.moveTo(a[0]+nx,a[1]+ny);g.lineTo(e[0]+nx,e[1]+ny);g.lineTo(e[0]-nx,e[1]-ny);g.lineTo(a[0]-nx,a[1]-ny);g.closePath();g.clip(inside?'nonzero':'evenodd')},
  part=inside=>(g,c,Z,pr)=>{g.save();try{clip(g,pr,inside);d0(g,c,Z,pr)}finally{g.restore()}};
 M.also=[{L:0,W:8,H:TPCUT,zt:TPCUT,S:[],BX:[],RX:[{A:[x,y,0],B:[x,y,TPCUT],w:r.w}],HX:[],bb:[x-4,y-4,x+4,y+4],pf:{z0:0,z1:TPCUT,fl:0,hf:TPCUT/2,rr:.5,rb:.5},live:false,shadow:()=>{},draw:part(true)}];M.draw=part(false);return M}}

// ---------- the glow at the lamps themselves ----------
// The light on the ground is the map's lighting (kit-lighting.js); what shines is up on the pole. Each lit lens in view gets a soft glow where it is drawn, after
// the lighting (drawW), stronger the darker it is.
const TPGLOW=new Map();
function tpGlowPic(c){let q=TPGLOW.get(c);if(q)return q;q=pvvMk(64,64,(g)=>{const[r,b,l]=cmLtRGB(c),gr=g.createRadialGradient(32,32,1,32,32,32),m=x=>Math.round(x+(255-x)*.5);gr.addColorStop(0,'rgba('+m(r)+','+m(b)+','+m(l)+',.95)');gr.addColorStop(.16,'rgba('+m(r)+','+m(b)+','+m(l)+',.5)');gr.addColorStop(.45,'rgba('+r+','+b+','+l+',.16)');gr.addColorStop(1,'rgba('+r+','+b+','+l+',0)');g.fillStyle=gr;g.fillRect(0,0,64,64)});TPGLOW.set(c,q);return q}
function dpGlow(){const V=HS&&HS.FT&&HS.PV,T=HS&&HS.LT;if(!V||V.z||!T||!X||!X.drawImage)return;const P_=cmLtP(T.t),k=P_?P_.lit*cl(+T.a||0,0,1):0;if(k<=.02)return;const c={x:cam.x+W/2,y:cam.y+H/2+PVK},pr=dpPr(c,PVZ),al=Math.min(.9,.35+k*.6),x0=cam.x-60,y0=cam.y-60,x1=cam.x+W+60,y1=cam.y+H+60;let on=0;
 for(const m of V.PP||[]){const L=m.v3&&m.v3.lamps;if(!L||m.x>x1+260||m.x+m.w<x0-260||m.y>y1+300||m.y+m.h<y0-60||m.r&&m.r.a>.5)continue;
  for(const[x,y,h,col,r]of L){const p=pr(x,y,h);if(p[0]<x0||p[0]>x1||p[1]<y0||p[1]>y1)continue;if(!on){on=1;X.save();X.globalCompositeOperation='lighter'}X.globalAlpha=al;X.drawImage(tpGlowPic(col),p[0]-r,p[1]-r,r*2,r*2)}}
 if(on)X.restore()}

// ---------- the table ----------
// (old: the piece's usual model, for the other maps; d: how far the model's middle stands north of the prop's base)
function tpSet(k,fn,d=0){const old=PVVP[k],mk=v=>{try{return fn(v)}catch(e){return null}};if(!old){PVVP[k]={m:mk,d};return}
 const m0=old.m,d0=old.d||0,op=old.opt;old.m=v=>{if(tpOn()){const dd=d-d0,M=mk(dd?Object.assign({},v,{x:v.x+dd*Math.sin(v.a),y:v.y-dd*Math.cos(v.a)}):v);if(M)return M}return m0(v)}}
tpSet('lamp',tpLamp,3);tpSet('plight',tpLot,3);tpSet('floodlight',tpFlood,4);tpSet('hoop',tpHoop,4);
tpSet('stopsign',tpStop,1);tpSet('schoolx',tpSchool,1);tpSet('streetsign',tpStreet,1);tpSet('lotgate',tpGate(0),8);
for(const k of['tpole','tlight'])if(PVVP[k]){const m0=PVVP[k].m,sp=tpSplit(m0);PVVP[k].m=v=>tpOn()?sp(v):m0(v)}
if(typeof spReg=='function'){
 spReg('lotgateup',{n:'Lot gate (arm raised: the way is open)',cat:'street',m:tpGate(1),d:8,w:30,h:130,c:[12,16]});
 spReg('parksign',{n:'Parking sign (small, on a post; your words, | starts a second line)',cat:'signs',m:tpPark,d:1,w:60,h:76,c:[6,6],cf:2,pc:[['#24508c','Blue'],['#2a6a3a','Green'],['#b02a22','Red'],['#3a3d46','Charcoal']],txt:20,dt:'RESERVED'})}
