//# world/school-pieces.js — the School polish pass (Dec 11): furniture, fixtures and wall decorations built as real 3D pieces for the 2.5D
//# view (world/perspective-yard.js pvpKit), each one a library prop for any map. spReg makes a piece a prop: its 2.5D model (PVVP), its
//# flat picture drawn from the same model seen from above and the south (the map editor, flat maps), its ground box and its name.
//# Also 2.5D models for existing props that looked like raised flat pictures (the knocked-over desk, the wall lamp, the exit sign, the
//# wall clock): flat maps keep their old pictures.
// ---- making a piece a prop ----
// P: {n name, cat category, m builder (v → pvpKit(…).done()), d (the model's middle north of the prop's base), w, h (its flat picture's
// size), c (ground box [w, d], 0: nothing), cf (2: bullets fly over), lt (lamps), like (a wall piece: its flat picture, size and lamps
// copied from this old prop, as a picture seen from above can't show what hangs on a wall)}
const SPFL=new Map();
function spFlatPic(k,P,col,tx){const key=k+'|'+(col||'')+'|'+(tx||'');if(SPFL.has(key))return SPFL.get(key);let cv=null;
 try{if(typeof document!='undefined'&&document.createElement){const W_=P.w,H_=P.h,M=P.m({k,x:0,y:-(P.d||0),a:0,o:{k,c:col,tx},flat:1});
  cv=document.createElement('canvas');cv.width=W_;cv.height=H_;const g=cv.getContext('2d');
  // seen from above and the south: x as it is, height lifts it up the picture; the eye far to the south and up, so the top and the south faces show
  if(g&&g.save&&M){const pr=(x,y,h)=>[x+W_/2,y+H_-2-h*.78];M.draw(g,{x:0,y:4000},4000,pr)}else cv=null}}catch(e){cv=null}
 SPFL.set(key,cv);return cv}
// sh: the shadow — 'in' indoors (short and soft, under a ceiling), 'wall' none (on a wall), else the sun's
// sh 'wall': a piece on a wall (no shadow; wm: it fades with its wall, pvWallOf)
function spReg(k,P){const m=P.sh?v=>{const M=P.m(v);if(M){M.shadow=P.sh=='wall'?()=>{}:g=>pvpShadow(g,M.S,.25,.26);if(P.sh=='wall')M.wm=1}return M}:P.m;PVVP[k]={m,d:P.d||0};if(P.like&&OB[P.like])OB[k]=Object.assign({},OB[P.like],P.lt?{lt:P.lt}:{});else OB[k]=Object.assign({w:P.w,h:P.h,c:P.c||0,f:(g,x,y,v,col,t)=>{const c=spFlatPic(k,P,col,t);if(c)g.drawImage(c,Math.round(x-c.width/2),Math.round(y-c.height))}},P.cf?{cf:P.cf}:{},P.lt?{lt:P.lt}:{},P.pc?{pc:P.pc}:{},P.txt?{txt:P.txt,dt:P.dt}:{},P.amb?{amb:P.amb}:{});
 if(P.n&&typeof EDPN!='undefined')EDPN[k]=[P.n,P.cat||'office']}
// a picture for a face, drawn by fn(q, w, h)
const spTx=(w,h,fn)=>pvvMk(w,h,fn);
// a 3×5 pixel font for signs, posters and menus (capitals, digits, a little punctuation): spPix(q, text, x, y, colour, scale, align)
const SPFONT={'A':0b010101111101101,'B':0b110101110101110,'C':0b011100100100011,'D':0b110101101101110,'E':0b111100110100111,'F':0b111100110100100,'G':0b011100101101011,'H':0b101101111101101,'I':0b111010010010111,'J':0b001001001101010,'K':0b101101110101101,'L':0b100100100100111,'M':0b101111111101101,'N':0b110101101101101,'O':0b010101101101010,'P':0b110101110100100,'Q':0b010101101110011,'R':0b110101110101101,'S':0b011100010001110,'T':0b111010010010010,'U':0b101101101101111,'V':0b101101101101010,'W':0b101101111111101,'X':0b101101010101101,'Y':0b101101010010010,'Z':0b111001010100111,'0':0b111101101101111,'1':0b010110010010111,'2':0b110001010100111,'3':0b110001010001110,'4':0b101101111001001,'5':0b111100110001110,'6':0b011100111101111,'7':0b111001010010010,'8':0b111101111101111,'9':0b111101111001110,'-':0b000000111000000,'.':0b000000000000010,'!':0b010010010000010,':':0b000010000010000,'/':0b001001010100100,'?':0b110001010000010,'+':0b000010111010000,'$':0b011110010011110,'%':0b101001010100101,"'":0b010010000000000,',':0b000000000010100,'#':0b101111101111101,'&':0b010101010101011,'*':0b101010101000000,'(':0b010100100100010,')':0b010001001001010};
function spPix(q,s,x,y,col,k=1,align){s=String(s).toUpperCase();const w=s.length*4*k-k,x0=Math.round(align=='c'?x-w/2:align=='r'?x-w:x);q.fillStyle=col;
 for(let i=0;i<s.length;i++){const b=SPFONT[s[i]];if(!b)continue;for(let j=0;j<15;j++)if(b>>(14-j)&1)q.fillRect(x0+i*4*k+(j%3)*k,y+(j/3|0)*k,k,k)}return w}
const spText=(q,s,x,y,px,col,align)=>spPix(q,s,x,y,col,Math.max(1,Math.round(px/6)),align);
const spR=(q,c,x,y,w,h)=>{q.fillStyle=c;q.fillRect(x,y,w,h)};
// a disc standing upright, facing +t (a wall clock's face, a wheel): n corners round (s, h) at t
function spDisc(K,s,t,h,r,col,tex,n=16,dt=0){const P=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;P.push(K.Fr.W3(s+Math.cos(a)*r,t+dt,h+Math.sin(a)*r))}
 const F={P,n:K.Fr.V3(0,1,0),col};if(tex){F.tex=tex;F.O=K.Fr.W3(s-r,t+dt,h+r);F.Ua=pvvMul(K.Fr.V3(2*r,0,0),1/tex.width);F.Va=[0,0,-2*r/tex.height]}K.F.push(F);return K}

// ---- the vending machine (vend3): standing, its front (+t) a glass window of drinks, a column of buttons and the slot they drop into ----
function spVend(v){const K=pvpKit(v,30),o=v.o||{},R=cmCol(o.c,'#b8262a'),Rd=pcSh(R,.72),H=68;
 const front=spTx(30,H,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,R,1,1,W_-2,H_-2);spR(q,pcSh(R,1.15),1,1,W_-2,1);
  spR(q,Rd,2,2,W_-4,7);spR(q,'#f4f0e8',4,4,W_-8,2);spR(q,pcSh(R,1.3),4,6,10,1);   // the name band
  spR(q,'#16111c',2,10,19,42);spR(q,'#24323e',3,11,17,40);const C=['#e83a2e','#3a7ae0','#3fd25a','#f0a030','#f4f4f0','#a04ad0'];
  for(let r=0;r<4;r++){const y=13+r*10;for(let i=0;i<5;i++){const c=C[(r*2+i)%C.length];spR(q,c,4+i*3,y,2,6);spR(q,pcSh(c,1.3),4+i*3,y,1,2)}spR(q,'#8a96a2',3,y+7,17,1)}
  q.fillStyle='rgba(255,255,255,.22)';for(let k=0;k<7;k++)q.fillRect(5+k,12+k*2,2,2);   // glare
  spR(q,'#2a2a30',22,10,6,42);spR(q,'#3fd25a',23,12,4,3);for(let i=0;i<6;i++){spR(q,'#c8ccd4',23,17+i*4,2,2);spR(q,'#c8ccd4',25,17+i*4,1,2)}spR(q,'#0e0c12',24,42,2,5);spR(q,'#e8c040',23,48,4,1);
  spR(q,'#16111c',3,54,18,9);spR(q,'#0e0c12',4,55,16,7);spR(q,'#4a4a52',4,55,16,2);spR(q,Rd,1,H_-4,W_-2,3)});
 const side=spTx(22,H,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,pcSh(R,.86),1,1,W_-2,H_-2);spR(q,pcSh(R,1.1),1,1,2,H_-2);spR(q,Rd,1,H_-4,W_-2,3);
  q.fillStyle='#f4f0e8';q.beginPath();q.moveTo(1,H_*.62);q.bezierCurveTo(W_*.4,H_*.5,W_*.6,H_*.72,W_-1,H_*.6);q.lineTo(W_-1,H_*.66);q.bezierCurveTo(W_*.6,H_*.78,W_*.4,H_*.56,1,H_*.68);q.closePath();q.fill();   // the brand's wave
  q.fillStyle='#f4f0e8';q.beginPath();q.ellipse(W_/2,H_*.32,6,8,0,0,7);q.fill();q.fillStyle=R;q.beginPath();q.ellipse(W_/2,H_*.32,4,6,0,0,7);q.fill();q.fillStyle='#f4f0e8';q.fillRect(W_/2-1,H_*.32-4,2,6);   // a bottle cap
  spR(q,'rgba(255,255,255,.12)',3,4,1,H_-10)});
 const back=spTx(30,H,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,'#5a5e66',1,1,W_-2,H_-2);for(let i=0;i<5;i++)spR(q,'#3a3d44',6,8+i*3,18,1);spR(q,'#2a2a30',12,H_-14,6,4)});
 K.box(0,30,-11,11,0,H,Rd,'#16111c',{pt:front,nt:back,end:side,top:spTx(11*2,30,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,Rd,1,1,W_-2,H_-2)})});
 return K.done(H)}
// ---- the filing cabinet (fcab3): four drawers on its front (+t), handles and label holders ----
function spFcab(v){const K=pvpKit(v,22),o=v.o||{},G=cmCol(o.c,'#8a9098'),H=52;
 const front=spTx(22,H,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,G,1,1,W_-2,H_-2);for(let i=0;i<4;i++){const y=2+i*12;spR(q,pcSh(G,.7),1,y+11,W_-2,1);spR(q,pcSh(G,1.12),2,y,W_-4,1);
  spR(q,'#e8e4d8',8,y+3,6,2);spR(q,pcSh(G,.6),8,y+3,6,0.5);spR(q,'#d8dce4',7,y+7,8,2);spR(q,'#4a4e56',7,y+9,8,1)}spR(q,pcSh(G,.6),1,H_-3,W_-2,2)});
 const side=spTx(26,H,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,pcSh(G,.84),1,1,W_-2,H_-2);spR(q,pcSh(G,.6),1,H_-3,W_-2,2)});
 K.box(0,22,-13,13,0,H,pcSh(G,1.08),'#16111c',{pt:front,nt:side,end:side});return K.done(H)}
// ---- the teacher's desk (tdesk3): a wooden top, a pedestal of drawers (to the teacher, behind), a panel to the class (+t), papers and an apple ----
function spTdesk(v){const K=pvpKit(v,56),o=v.o||{},Wd=cmCol(o.c,'#9a6238'),Wl=pcSh(Wd,1.16),Wdk=pcSh(Wd,.7),H=29;
 const panel=spTx(52,H-3,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,Wd,1,0,W_-2,H_-1);q.fillStyle=Wdk;for(let x=6;x<W_;x+=11)q.fillRect(x,2,1,H_-5);spR(q,pcSh(Wd,1.08),1,0,W_-2,1)});
 const drawers=spTx(18,H-3,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,Wd,1,0,W_-2,H_-1);for(let i=0;i<3;i++){const y=1+i*8;spR(q,Wdk,1,y+7,W_-2,1);spR(q,'#d8c070',7,y+3,4,1)}});
 K.box(2,20,-13,13,0,H-3,Wdk,'#16111c',{pt:panel,nt:drawers,end:spTx(26,H-3,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,pcSh(Wd,.86),1,0,W_-2,H_-1)})});   // the pedestal
 K.box(52,54,-13,13,0,H-3,Wdk,'#16111c');K.box(20,52,11,13,6,H-3,Wd,'#16111c',{pt:panel});   // the other end, the panel in front
 K.layer().box(0,56,-15,15,H-3,H,Wl,'#16111c',{top:spTx(30,56,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,Wl,1,1,W_-2,H_-2);q.fillStyle=pcSh(Wl,.9);for(let y=6;y<H_;y+=7)q.fillRect(1,y,W_-2,1)})});
 K.layer().box(8,20,-9,0,H,H+2,'#f4f0e4','#c8c2b0').box(26,34,-6,2,H,H+1,'#e8e2d0','#c8c2b0').cylAt(44,-4,2.2,H,H+4,'#e83a2e','#b8262a',8).rod([44,-4,H+4],[44.5,-4,H+6],0.8,'#5a3a22');
 return K.done(H+6)}
// ---- the lobby table (ltable3): a top with a thick edge on four dark metal legs ----
function spLtable(v){const K=pvpKit(v,34),o=v.o||{},T=cmCol(o.c,'#b08458'),H=25;
 for(const s of[3,31])for(const t of[-11,11])K.rod([s,t,0],[s,t,H-2],2.2,'#2e2a30');K.box(3,31,-10,10,H-6,H-4,'#3a363c','#2e2a30');
 K.layer().box(0,34,-14,14,H-3,H,pcSh(T,1.12),'#16111c',{top:spTx(28,34,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,pcSh(T,1.12),1,1,W_-2,H_-2);spR(q,pcSh(T,1.22),2,2,W_-4,1)}),long:spTx(34,3,(q,W_,H_)=>{spR(q,pcSh(T,.8),0,0,W_,H_);spR(q,'#16111c',0,H_-1,W_,1)})});
 return K.done(H)}
// ---- wooden benches: slats on cast-iron ends; bench3 has a backrest (its back to −t, the seat facing +t), bench3b none ----
function spBench(back){return v=>{const K=pvpKit(v,46),o=v.o||{},Wd=cmCol(o.c,'#9a6238'),Ir='#2a2628',SH=13;
 for(const s of[4,42]){K.rod([s,5,0],[s,4,SH-1],2.4,Ir).rod([s,-5,0],[s,-4,SH-1],2.4,Ir).rod([s,-6,SH-1],[s,6,SH-1],2,Ir);if(back)K.rod([s,-5,SH-1],[s,-8,SH+15],2.2,Ir)}
 K.layer();for(const t of[-5,-1.5,2,5.5])K.box(1,45,t-1.5,t+1.5,SH-1,SH+.8,pcSh(Wd,1.12),pcSh(Wd,.72));
 if(back){K.layer();for(const h of[SH+6,SH+11])K.box(1,45,-9.2,-6.8,h,h+3.4,pcSh(Wd,1.08),pcSh(Wd,.8))}
 return K.done(back?SH+16:SH+2)}}
// ---- trash cans: can3 an outdoor slatted steel can, open on top (dark inside); can3i a grey wastebasket ----
function spCan(r,H,col,slat){return v=>{const K=pvpKit(v,0),o=v.o||{},C=cmCol(o.c,col),n=16;
 K.disc(r-1,2,'#0e0c12',n);for(let i=0;i<n;i++){const a0=i/n*Math.PI*2,a1=(i+1)/n*Math.PI*2;K.ring(r-1,r,0,H,pcSh(C,1.1),slat&&i%2?pcSh(C,.78):C,a0,a1,1,'#1a1a1e')}
 K.layer().ring(r-1.2,r+.8,H-2,H,pcSh(C,1.25),pcSh(C,.9),0,Math.PI*2,n,'#1a1a1e');if(slat)K.ring(r,r+.6,3,5,pcSh(C,1.05),pcSh(C,.85),0,Math.PI*2,n);
 K.S.push({P:Array.from({length:n},(_,i)=>K.Fr.W3(Math.cos(i/n*6.283)*r,Math.sin(i/n*6.283)*r,H))});return K.done(H)}}   // a solid shadow, not the rim's ring
// ---- the microwave on a little cart (micro3): the cart's top and shelf, the microwave's door window and buttons to the front (+t) ----
function spMicro(v){const K=pvpKit(v,30),o=v.o||{},M=cmCol(o.c,'#e8e4dc'),Ct='#8a909a',H=30;
 for(const s of[2,28])for(const t of[-7,7])K.rod([s,t,0],[s,t,H],1.8,'#5a5e66');K.box(1,29,-9,9,10,12,Ct,'#4a4e56');K.box(1,29,-9,9,H-2,H,pcSh(Ct,1.15),'#4a4e56');
 const fr=spTx(22,12,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,M,1,1,W_-2,H_-2);spR(q,'#16111c',2,2,13,8);spR(q,'#2e3a44',3,3,11,6);spR(q,'rgba(255,255,255,.18)',4,3,3,2);spR(q,'#8a8e96',14,3,1,6);
  spR(q,'#2a2a30',17,2,4,3);spR(q,'#7aff8a',18,3,2,1);for(let i=0;i<2;i++)for(let j=0;j<2;j++)spR(q,'#8a8e96',17+j*2,6+i*2,1,1)});
 K.layer().box(4,26,-7,7,H,H+12,pcSh(M,1.08),'#16111c',{pt:fr,end:spTx(14,12,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,pcSh(M,.88),1,1,W_-2,H_-2)})});
 return K.done(H+12)}

// ---- pieces on a wall: the wall behind them found on the map, so they sit flat on it wherever the prop was dropped ----
// how far back (−t) the nearest wall face is from the piece's middle, within m px (negative: the middle is inside the wall); null: none.
// Over a doorway there is no wall straight behind: the walls each side of the gap (within 40 px) stand in for it.
function spWallBack(v,m=26){const WS=!v.flat&&typeof PVMD!='undefined'&&PVMD&&PVMD.walls;if(!WS)return null;const dx=Math.sin(v.a),dy=-Math.cos(v.a);
 const hit=e=>{let best=null,bt=1e9;for(const q of WS){const ex=Math.abs(dx)<.3?e:0,ey=Math.abs(dy)<.3?e:0;let t0=-1e9,t1=1e9;
  for(const[o,d,lo,hi]of[[v.x,dx,q.x-ex,q.x+q.w+ex],[v.y,dy,q.y-ey,q.y+q.h+ey]]){if(Math.abs(d)<1e-6){if(o<lo-.5||o>hi+.5){t0=1e9;break}}else{let a=(lo-o)/d,b=(hi-o)/d;if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b)}}
  if(t0<=t1&&t1>=0&&t0<=m&&t0>=-m&&t1<bt){bt=t1;best=t0}}return best};
 const b=hit(0);return b!=null?b:hit(40)}
// the knocked-over desk (sdeskx, the School's own): on its side, its top standing up, its legs sticking out behind
function spDeskx(v){const K=pvpKit(v,22),Wd='#a8743e',M='#6a6f7a';for(const s of[3,19])for(const h of[2.5,10.5])K.rod([s,-1,h],[s,-16,h],1.6,M);K.rod([3,-16,2.5],[3,-16,10.5],1.4,M).rod([19,-16,2.5],[19,-16,10.5],1.4,M);
 K.layer().box(0,22,-1,1.5,0,14,pcSh(Wd,1.1),'#16111c',{pt:spTx(22,14,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,Wd,1,1,W_-2,H_-2);spR(q,pcSh(Wd,.8),1,5,W_-2,1);spR(q,pcSh(Wd,.8),1,10,W_-2,1)})});return K.done(14)}
// a wall floodlight (wlamp3): a plate on the wall behind it, an arm, a lamp head tilted down over the doorway; its colour is the light's
function spWlamp(v){const b=spWallBack(v),tb=b==null?-10:-b,K=pvpKit(v,0),o=v.o||{},D='#2a2a30',Lc=cmCol(o.c,'#fff2c8'),H=82;
 K.box(-4,4,tb,tb+1.5,H-6,H+6,'#3a3a40',D).rod([0,tb+1.5,H+2],[0,tb+7,H+2],1.8,D);
 K.layer().box(-6,6,tb+5,tb+12,H-1,H+5,'#4a4e58',D,{pt:spTx(12,6,(q,W_,H_)=>{spR(q,D,0,0,W_,H_);spR(q,'#4a4e58',1,0,W_-2,2);spR(q,Lc,1,2,W_-2,H_-3);spR(q,'#fff',2,3,3,1)})});
 K.layer().box(-5,5,tb+6,tb+11,H-1.6,H-1,Lc,Lc);
 // in the dark, its beam: a faint cone from the lamp head down to where its light lands, so the light on the ground reads as this lamp's
 const LT=!v.flat&&typeof PVMD!='undefined'&&PVMD&&PVMD.lt,P_=LT&&typeof cmLtP=='function'?cmLtP(LT.t):null,k=P_?P_.lit*Math.max(0,Math.min(1,+LT.a||0)):0;
 if(k>.02){const W3=K.Fr.W3,h=H-1.6,T1=tb+11,G1=tb+50,a=Math.min(.55,.24+k*.36);K.layer();
  K.F.push({P:[W3(-5,T1,h),W3(5,T1,h),W3(28,G1,0),W3(-28,G1,0)],n:[0,.94,.34],gl:cmLtRGB(Lc).concat(a)})}
 return K.done(H+6)}
// the exit sign (exit3): flat on a wall behind it, EXIT to the front; with no wall behind, a two-faced sign hung from the ceiling
function spExit(v){const b=spWallBack(v),side=b!=null&&Math.abs(Math.sin(v.a))>.7,K=pvpKit(side?{x:v.x,y:v.y,a:v.a+Math.PI/2,o:v.o}:v,side?0:22),tx=spTx(22,9,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,'#e8e4dc',1,1,W_-2,H_-2);spR(q,'#1a1a1e',2,2,W_-4,H_-4);spPix(q,'EXIT',W_/2,2,'#3fe25a',1,'c')}),
 bk=spTx(22,9,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,'#c8c4bc',1,1,W_-2,H_-2)});
 if(side){K.box(-b,-b+1.5,-3,3,93,97,'#3a3a40','#16111c').box(-b+3,-b+25,-1.2,1.2,82,91,'#d8d4cc','#16111c',{long:tx}).rod([-b+1,0,95],[-b+24,0,95],1.2,'#3a3a40').rod([-b+8,0,91],[-b+8,0,95],.8,'#3a3a40').rod([-b+20,0,91],[-b+20,0,95],.8,'#3a3a40')}
 else if(b!=null){const tb=-b;K.box(0,22,tb,tb+2.4,82,91,'#d8d4cc','#16111c',{pt:tx,nt:bk})}else K.box(0,22,-1.2,1.2,82,91,'#d8d4cc','#16111c',{long:tx}).rod([7,0,91],[7,0,97],.8,'#3a3a40').rod([15,0,91],[15,0,97],.8,'#3a3a40');
 const M=K.done(97);M.oh=1;return M}   // oh: hangs over whoever walks under it (depth-order.js)
// the wall clock (clock3): a round face flat on the wall behind it
function spClock(v){const b=spWallBack(v),tb=b==null?-2:-b,K=pvpKit(v,0),r=7.5,h=74,face=spTx(26,26,(q,W_,H_)=>{q.fillStyle='#f6f2e8';q.fillRect(0,0,W_,H_);q.fillStyle='#2a2a30';for(let i=0;i<12;i++){const a=i/12*Math.PI*2;q.fillRect(Math.round(13+Math.cos(a)*10)-1,Math.round(13+Math.sin(a)*10)-1,i%3?1:2,i%3?1:2)}
  q.strokeStyle='#16111c';q.lineWidth=1.6;q.beginPath();q.moveTo(13,13);q.lineTo(13,6);q.moveTo(13,13);q.lineTo(18,15);q.stroke();q.strokeStyle='#c0392b';q.lineWidth=.8;q.beginPath();q.moveTo(13,13);q.lineTo(8,18);q.stroke()});
 spDisc(K,0,tb+.6,h,r+1,'#2a2a30',null,16);spDisc(K,0,tb+1.2,h,r,'#f6f2e8',face,16);return K.done(h+r)}

// ---- boards and posters on a wall (kit-school.js arBoard, an area along a wall) standing up in 2.5D ----
// a chalkboard or whiteboard: an aluminium frame and a chalk tray with chalk and an eraser; a cork board: a wooden frame, notes pinned on it;
// any other colour: a poster. The wall is found on the map (the side of the area a wall touches); none: a board on legs (a rolling board).
function pvpBoard(g,o){if(!PVPQ||typeof document=='undefined'||!document.createElement||!document.createElement('canvas').getContext('2d').getImageData)return 0;
 const{x,y,w,h}=o,vert=h>w,L=vert?h:w,c=cmCol(o.c,'#2f5a3a'),WS=PVMD&&PVMD.walls||[],marks=ao(o,'marks',1);
 const near=b=>WS.some(q=>vert?(q.y<y+h-2&&q.y+q.h>y+2&&Math.abs((b?q.x:q.x+q.w)-(b?x+w:x))<7):(q.x<x+w-2&&q.x+q.w>x+2&&Math.abs((b?q.y:q.y+q.h)-(b?y+h:y))<7));
 const lo=near(0),hi=near(1),wall=lo||hi;
 // the frame: +t away from the wall; the wall's side of the area is t = 0
 const a=vert?(lo?-Math.PI/2:Math.PI/2):(lo?0:Math.PI),cx=vert?(lo?x:x+w):x+w/2,cy=vert?y+h/2:(lo?y:y+h);
 const pic=ao(o,'pic',''),chalk=!pic&&c=='#2f5a3a',white=!pic&&c=='#e8ece8',cork=!pic&&c=='#b8864a',poster=!chalk&&!white&&!cork,R=(i,k)=>cmR(o,i,k);
 const PP_=pic?SPPH[pic]||[46,70]:null,H0=PP_?PP_[0]:poster?44:cork?38:34,H1=PP_?PP_[1]:poster?Math.min(70,44+L*1.1):cork?66:70,PH=H1-H0;
 try{const K=pvpKit(wall?{x:cx,y:cy,a}:{x:x+w/2,y:y+h/2,a:vert?Math.PI/2:0},L);
  const face=pvvMk(L,PH,(q,W_,H_)=>{if(pic){spPoster(q,W_,H_,pic,c,R);return}q.fillStyle=c;q.fillRect(0,0,W_,H_);
   if(chalk||white){q.fillStyle=chalk?'rgba(255,255,255,.05)':'rgba(0,0,0,.04)';for(let i=0;i<6;i++)q.fillRect(R(i,7)*W_,0,6+R(i,8)*20,H_);   // smudges
    if(marks){q.fillStyle=chalk?'rgba(235,235,225,.72)':'rgba(40,60,140,.6)';const n=Math.max(1,Math.floor(W_/34));for(let i=0;i<n;i++){const lx=4+i*(W_-8)/n,ly=4+R(i,3)*4;
     for(let r=0;r<3;r++){const ln=8+R(i*3+r,4)*Math.min(22,(W_-8)/n-6);for(let k=0;k<ln;k+=3)if(R(i*9+r*3+k,5)>.25)q.fillRect(lx+k,ly+r*6,2+(R(k,6)>.6?1:0),1)}}
     if(chalk&&W_>60){q.fillStyle='rgba(255,230,140,.6)';q.fillRect(W_*.62,H_-12,10,1);q.fillRect(W_*.62+4,H_-15,1,7)}}}
   else if(cork){q.fillStyle='rgba(0,0,0,.12)';for(let i=0;i<40;i++)q.fillRect(R(i,9)*W_,R(i,10)*H_,1,1);const P_=['#f4f0e4','#ffe27a','#ffb0c0','#bde4ff','#c8f0b0'];
    for(let i=0;i<Math.max(2,W_/9|0);i++){const pw=6+R(i,11)*5,ph=7+R(i,12)*6,px=2+R(i,13)*(W_-pw-4),py=2+R(i,14)*(H_-ph-4);q.fillStyle=P_[i%5];q.fillRect(px,py,pw,ph);q.fillStyle='rgba(0,0,0,.25)';for(let r=2;r<ph-1;r+=2)q.fillRect(px+1,py+r,pw-2,.6);q.fillStyle=['#e83a2e','#3a7ae0','#3fd25a'][i%3];q.fillRect(px+pw/2-.5,py,1.5,1.5)}}
   else{const Lt=pcSh(c,1.35),Dk=pcSh(c,.6);q.fillStyle='#f4f0e4';q.fillRect(0,0,W_,H_);q.fillStyle=c;q.fillRect(1,1,W_-2,H_-2);q.fillStyle=Dk;q.fillRect(1,H_*.62,W_-2,H_*.38-1);
    q.fillStyle=Lt;q.beginPath();q.arc(W_/2,H_*.4,Math.min(W_,H_)*.22,0,7);q.fill();q.fillStyle='#f4f0e4';for(let r=0;r<2;r++)q.fillRect(3,H_*.7+r*3,(W_-6)*(r?.6:1),1.2)}});
  if(!wall){for(const s of[4,L-4]){K.rod([s,-8,1],[s,8,1],2,'#5a5e66').rod([s,0,1],[s,0,H0],2,'#8a8e96')}}
  const t0=wall?0:-.8,t1=wall?1.2:.8;
  if(poster){K.box(0,L,t0,t1*.5,H0,H1,'#f4f0e4','#c8c2b0',{pt:face,nt:wall?null:face});const M=K.done(H1);M.shadow=()=>{};M.wm=wall?1:0;return pvpQueue(g,M)}
  const F=cork?'#8a5a34':'#b8bcc4',Fd=pcSh(F,.7);
  K.box(1.5,L-1.5,t0,t1,H0,H1,F,Fd,{pt:face,nt:wall?null:face});
  K.layer().box(0,L,t0,t1+1,H1,H1+2,pcSh(F,1.1),Fd).box(0,L,t0,t1+1,H0-2,H0,pcSh(F,1.1),Fd).box(0,1.5,t0,t1+1,H0,H1,F,Fd).box(L-1.5,L,t0,t1+1,H0,H1,F,Fd);
  if(!cork){K.layer().box(0,L,t1,t1+4.5,H0-3.5,H0-2,'#c8ccd4',Fd).box(L-1.5,L,t1+3,t1+4.5,H0-2,H0-1,'#c8ccd4',Fd).box(0,1.5,t1+3,t1+4.5,H0-2,H0-1,'#c8ccd4',Fd);
   K.layer();const n=Math.max(1,Math.floor(L/40));for(let i=0;i<n;i++){const s=8+R(i,15)*(L-30);K.box(s,s+4,t1+1.5,t1+2.6,H0-2,H0-1,chalk?['#f8f6f0','#ffd0e0','#ffe890'][i%3]:['#2a4ab0','#c0392b','#2a2a30'][i%3],'#a8a498')}
   if(L>50){const s=L*.68;K.box(s,s+7,t1+.8,t1+3.6,H0-2,H0,'#2a2a30','#8a6a3a')}}
  const M=K.done(H1+2);M.shadow=wall?()=>{}:g_=>pvpShadow(g_,M.S,.25,.26);M.wm=wall?1:0;return pvpQueue(g,M)}catch(e){return 0}}
// ---- posters on a wall (board areas with a picture, option 'pic'): menus, calendars, sports, reading, a world map, an alphabet strip,
// a food plate, a spirit banner; c is the poster's colour, R the area's own random numbers (cmR) so each looks a little different ----
const SPPH={menu:[40,72],cal:[46,70],abc:[76,86],banner:[74,90],map:[44,72]};   // each picture's height on the wall (default 46–70)
function spPoster(q,W_,H_,pic,c,R){const Lt=pcSh(c,1.3),Dk=pcSh(c,.62),Wh='#f4f0e4';
 if(pic=='menu'){spR(q,'#1e2a24',0,0,W_,H_);spPix(q,"TODAY'S MENU",W_/2,2,'#ffd84a',1,'c');const it=[['PIZZA','2.50'],['TACOS','2.25'],['SALAD','1.75'],['FRIES','1.00'],['MILK','.50']];
  for(let i=0;i<it.length&&10+i*6+5<=H_;i++){spPix(q,it[i][0],3,10+i*6,'#e8ece4',1);spPix(q,it[i][1],W_-3,10+i*6,'#9ae08a',1,'r')}return}
 if(pic=='cal'){spR(q,Wh,0,0,W_,H_);spR(q,'#c0392b',0,0,W_,7);spPix(q,'DEC',W_/2,1,Wh,1,'c');const cw=(W_-2)/7,rh=(H_-9)/4;q.fillStyle='rgba(40,40,50,.45)';
  for(let i=0;i<=7;i++)q.fillRect(1+i*cw,8,.6,H_-9);for(let j=0;j<=4;j++)q.fillRect(1,8+j*rh,W_-2,.6);q.fillStyle='#c0392b';for(let k=0;k<9;k++){const i=k%7,j=k/7|0;q.fillRect(1+i*cw+cw*.3,8+j*rh+rh*.3,cw*.4,.8)}return}
 if(pic=='sport'){spR(q,c,0,0,W_,H_);q.fillStyle=Lt;q.beginPath();q.moveTo(0,H_*.7);q.lineTo(W_,H_*.25);q.lineTo(W_,H_*.45);q.lineTo(0,H_*.9);q.fill();
  q.fillStyle='#e07a2a';q.beginPath();q.arc(W_*.3,H_*.42,Math.min(W_,H_)*.2,0,7);q.fill();q.strokeStyle='#16111c';q.lineWidth=.8;q.beginPath();q.arc(W_*.3,H_*.42,Math.min(W_,H_)*.2,0,7);q.moveTo(W_*.3,H_*.42-Math.min(W_,H_)*.2);q.lineTo(W_*.3,H_*.42+Math.min(W_,H_)*.2);q.stroke();
  spPix(q,'GO',W_*.72,3,Wh,1,'c');spPix(q,'TEAM',W_*.72,H_-8,Wh,1,'c');return}
 if(pic=='read'){spR(q,c,0,0,W_,H_);spPix(q,'READ!',W_/2,2,Wh,1,'c');q.fillStyle=Wh;q.beginPath();q.moveTo(W_*.18,H_*.45);q.lineTo(W_*.5,H_*.55);q.lineTo(W_*.82,H_*.45);q.lineTo(W_*.82,H_*.85);q.lineTo(W_*.5,H_*.95);q.lineTo(W_*.18,H_*.85);q.fill();
  q.fillStyle=Dk;q.fillRect(W_*.5-.5,H_*.55,1,H_*.4);for(let i=0;i<3;i++){q.fillRect(W_*.24,H_*(.58+i*.08),W_*.2,.6);q.fillRect(W_*.56,H_*(.58+i*.08),W_*.2,.6)}return}
 if(pic=='map'){spR(q,Wh,0,0,W_,H_);spR(q,'#3a78b8',1,1,W_-2,H_-2);q.fillStyle='#5aa04a';for(const[x,y,rx,ry]of[[.22,.35,.12,.16],[.28,.68,.07,.14],[.52,.3,.08,.1],[.55,.6,.09,.17],[.75,.35,.16,.14],[.82,.72,.07,.07]]){q.beginPath();q.ellipse(W_*x,H_*y,W_*rx,H_*ry,(x*7)%1,0,7);q.fill()}
  q.fillStyle='rgba(255,255,255,.35)';q.fillRect(1,H_/2,W_-2,.6);return}
 if(pic=='abc'){const C=['#c84a3a','#3a6fb5','#3f8a42','#d8b92e','#7a4a8a','#e07a2a'];for(let i=0,x=0;x<W_;i++,x+=8){spR(q,C[i%6],x,0,7,H_);spPix(q,String.fromCharCode(65+i%26),x+2,Math.max(0,(H_-5)/2|0),Wh,1)}return}
 if(pic=='food'){spR(q,Wh,0,0,W_,H_);spPix(q,'EAT WELL',W_/2,2,'#3f8a42',1,'c');const r=Math.min(W_*.35,H_*.32),cx=W_/2,cy=H_*.6;const Q=[['#c84a3a',0],['#3f8a42',1],['#d8a84a',2],['#7a4a8a',3]];
  for(const[col,i]of Q){q.fillStyle=col;q.beginPath();q.moveTo(cx,cy);q.arc(cx,cy,r,i*Math.PI/2,(i+1)*Math.PI/2);q.fill()}return}
 if(pic=='banner'){spR(q,c,0,0,W_,H_);spR(q,Lt,0,0,W_,1.5);spR(q,Dk,0,H_-1.5,W_,1.5);const t='GO ZOMBIES!',k=W_>=t.length*8+8&&H_>=13?2:1;spPix(q,t,W_/2,Math.round((H_-5*k)/2),Wh,k,'c');return}
 spR(q,Wh,0,0,W_,H_);spR(q,c,1,1,W_-2,H_-2);spR(q,Dk,1,H_*.62,W_-2,H_*.38-1);q.fillStyle=Lt;q.beginPath();q.arc(W_/2,H_*.4,Math.min(W_,H_)*.22,0,7);q.fill();q.fillStyle=Wh;for(let r=0;r<2;r++)q.fillRect(3,H_*.7+r*3,(W_-6)*(r?.6:1),1.2)}

// ---- the standby generator (gen3): a housing with louvred grilles on a concrete pad, a control panel at one end, the conduit and the gas
// line into the wall behind it; it hums (audio/ambient.js: the hum fades in as a player comes near and out as they go) ----
function spGen(v){const b=spWallBack(v,40),tb=b==null?-15:-b,K=pvpKit(v,50),o=v.o||{},C=cmCol(o.c,'#d8d4c8'),Cd=pcSh(C,.78),H=30,t0=tb+7,t1=t0+24;
 const louv=(w,h,end)=>spTx(w,h,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,C,1,1,W_-2,H_-2);spR(q,pcSh(C,1.08),1,1,W_-2,2);const x0=end?3:4,x1=end?W_-3:W_*.62;
  spR(q,'#2a2a30',x0,6,x1-x0,H_-12);for(let y=7;y<H_-7;y+=2.5){spR(q,pcSh(C,.9),x0,y,x1-x0,1.2)}
  if(!end){spR(q,Cd,W_*.68,5,W_*.26,H_-10);spR(q,'#16111c',W_*.7,7,W_*.22,9);spR(q,'#2e3a44',W_*.71,8,W_*.2,7);spR(q,'#3fd25a',W_*.73,10,2,1.5);spR(q,'#e8c040',W_*.78,10,2,1.5);spR(q,'#3a3a40',W_*.8,H_-12,4,3)}
  spR(q,'rgba(0,0,0,.25)',1,H_-3,W_-2,2)});
 K.box(-3,53,t0-3,t1+3,0,2,'#b8b4aa','#8a867c');   // the pad
 K.layer().box(0,50,t0,t1,2,H,C,'#16111c',{pt:louv(50,H-2,0),nt:louv(50,H-2,0),end:louv(24,H-2,1),top:spTx(24,50,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,pcSh(C,1.12),1,1,W_-2,H_-2);spR(q,pcSh(C,.95),2,H_*.5,W_-4,1)})});
 K.layer().box(-1,51,t0-1,t1+1,H,H+1.5,pcSh(C,1.15),Cd);   // the lid's lip
 K.rod([8,t0,8],[8,tb,8],2.2,'#5a5e66').rod([16,t0,5],[16,tb,5],1.6,'#e8c040').rod([8,tb+.5,8],[8,tb+.5,40],2.2,'#5a5e66');   // conduit up the wall, the gas line
 return K.done(H+2)}
// ---- the bike rack (rack3): a steel rail of inverted-U hoops, bikes locked along it on both sides (wheels with spokes, frames, seats,
// pedals, handlebars), each its own colour ----
function spBike(K,s0,t,dir,col,R){const r=8.5,wb=26,sa=s0,sb=s0+wb*dir,hb=r,TY='#1a1a1e';
 for(const sc of[sa,sb]){let p=null;for(let i=0;i<=14;i++){const a=i/14*Math.PI*2,q=[sc+Math.cos(a)*r,t,hb+Math.sin(a)*r];if(p)K.rod(p,q,1.6,TY);p=q}for(let i=0;i<4;i++){const a=i/4*Math.PI+R*2;K.rod([sc+Math.cos(a)*r*.9,t,hb+Math.sin(a)*r*.9],[sc-Math.cos(a)*r*.9,t,hb-Math.sin(a)*r*.9],.4,'#a8acb4')}}
 const bb=[s0+wb*.42*dir,t,hb-1],st=[s0+wb*.3*dir,t,hb+12],hd=[sb-3*dir,t,hb+13];
 K.rod([sa,t,hb],bb,1.4,col).rod([sa,t,hb],st,1.4,col).rod(bb,st,1.6,col).rod(st,hd,1.6,col).rod(bb,hd,1.8,col).rod(hd,[sb,t,hb],1.5,col);   // stays, seat tube, top tube, down tube, fork
 K.rod(st,[st[0]-1*dir,t,hb+15],1.2,'#5a5e66').box(Math.min(st[0]-4*dir,st[0]+2*dir),Math.max(st[0]-4*dir,st[0]+2*dir),t-1.4,t+1.4,hb+15,hb+16.5,'#2a2a30','#16111c');   // seat
 K.rod(hd,[hd[0]-1*dir,t,hb+16],1.2,'#5a5e66').rod([hd[0]-1*dir,t-4,hb+16],[hd[0]-1*dir,t+4,hb+16],1.2,'#3a3a40');   // stem, handlebars
 K.rod([bb[0]-2,t-2.5,hb-3],[bb[0]+2,t+2.5,hb+1],1,'#3a3a40')}   // the cranks and pedals
function spRack(v){const K=pvpKit(v,120),o=v.o||{},M='#8a9098',n=4;K.rod([4,0,0],[116,0,0],1.6,'#6a7078');
 for(let i=0;i<n;i++){const s=12+i*32;
  K.rod([s,0,0],[s,0,16],1.8,M).rod([s+16,0,0],[s+16,0,16],1.8,M);for(let j=0;j<8;j++){const a0=Math.PI*j/8,a1=Math.PI*(j+1)/8;K.rod([s+8-Math.cos(a0)*8,0,16+Math.sin(a0)*4],[s+8-Math.cos(a1)*8,0,16+Math.sin(a1)*4],1.8,M)}}
 const C=['#c0392b','#2a5ab0','#3f8a42','#e8c040','#7a4a8a'],sd=Math.floor(cmR(o,0,7)*5);
 K.layer();spBike(K,18,-5,1,C[(sd+1)%5],.3);spBike(K,82,-5,1,C[(sd+3)%5],.7);   // two behind the rail
 K.layer();spBike(K,44,5,1,C[sd%5],.1);spBike(K,108,5,-1,C[(sd+2)%5],.5);   // two in front
 const M_=K.done(30);M_.over=1;return M_}   // over: seen through its bars (depth-order.js)
// ---- the school's sign (sign3): a brick base and pillars, the board between them with the name (its text, a second line after |) ----
function spSign(v){const K=pvpKit(v,156),o=v.o||{},tx=String(o.tx||'ZOMBDASH SCHOOL').toUpperCase().split('|'),Bk='#9a5038';
 const brick=(w,h)=>spTx(w,h,(q,W_,H_)=>{spR(q,Bk,0,0,W_,H_);q.fillStyle='rgba(226,212,196,.35)';for(let y=3,r=0;y<H_;y+=3,r++){q.fillRect(0,y,W_,.6);for(let x=(r%2)*4;x<W_;x+=8)q.fillRect(x,y-3,.6,3)}spR(q,'rgba(0,0,0,.15)',0,H_-2,W_,2)});
 K.box(4,152,-6,6,0,12,'#b8b4aa','#16111c',{long:brick(148,12),end:brick(12,12)});
 for(const s0 of[0,138]){K.layer().box(s0,s0+18,-8,8,0,52,'#a85c4a','#16111c',{long:brick(18,52),end:brick(16,52)}).box(s0-1,s0+19,-9,9,52,55,'#c8c2b6','#8a867c')}
 const face=spTx(120,34,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,'#24402e',1,1,W_-2,H_-2);spR(q,'#c8a040',2,2,W_-4,1);spR(q,'#c8a040',2,H_-3,W_-4,1);
  const k=tx[0].length*8<=W_-6?2:1;spPix(q,tx[0],W_/2,tx[1]?6:Math.round((H_-5*k)/2),'#f4ecd0',k,'c');if(tx[1])spPix(q,tx[1],W_/2,22,'#e8c040',1,'c')});
 K.layer().box(18,138,-3,3,14,48,'#3a3a40','#16111c',{long:face});return K.done(55)}
// ---- rocks: a lumpy mesh (rings of points, each point pushed in or out a little, joined by faces, a cap on top), so a rock reads as a
// rock, not a stack of polygons; the big boulder (boulder3), rocks in three shapes by their var (rounded, a flat slab, a tall jagged
// one with a pebble), and the stump in 3D (on the maps whose yard pieces stand up) ----
function spLump(K,s0,t0,R,H,sd,col,prof){const n=9,P_=prof||[[0,1],[.4,1.02],[.75,.82],[1,.42]],jit=[];for(let j=0;j<n;j++)jit.push(.8+SGH(sd*13+j,sd*7-j)*.38);
 const rings=P_.map(([fh,fr],i)=>jit.map((jj,j)=>{const a=j/n*Math.PI*2+sd,r=R*fr*(jj*(1-i*.08)+i*.08*.95);return K.Fr.W3(s0+Math.cos(a)*r,t0+Math.sin(a)*r*.9,H*fh*(i==P_.length-1?(.9+jit[(j+2)%n]*.12):1))}));
 const C=K.Fr.W3(s0,t0,0);
 for(let i=0;i+1<rings.length;i++)for(let j=0;j<n;j++){const A=rings[i][j],B=rings[i][(j+1)%n],D=rings[i+1][(j+1)%n],E=rings[i+1][j];
  const u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],v=[E[0]-A[0],E[1]-A[1],E[2]-A[2]];let nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0];const m=(A[0]+B[0])/2-C[0],q=(A[1]+B[1])/2-C[1];if(nx*m+ny*q<0){nx=-nx;ny=-ny;nz=-nz}
  const l=Math.hypot(nx,ny,nz)||1;K.F.push({P:[A,B,D,E],n:[nx/l,ny/l,nz/l],col:typeof col=='function'?col(i,j):col})}
 const top=rings[rings.length-1];K.F.push({P:top.slice(),n:[0,0,1],col:typeof col=='function'?col(rings.length,0):col});K.S.push({P:rings[0].slice()});K.hide(rings[0].map(p=>[p[0],p[1],0]),0,H,rings[0].concat(rings[Math.min(1,rings.length-1)],top));return K}
function spBoulder(v){const K=pvpKit(v,0),o=v.o||{},r=+o.vr||.5,sd=1+r*7,G=['#6e727a','#7c8089','#8a8e96','#9aa0a8'];
 spLump(K,0,0,30,34,sd,(i,j)=>i>=3?((j+sd|0)%3?'#7a8a5a':'#9aa0a8'):G[Math.min(3,i+(j%3==0?1:0))]);
 K.layer();spLump(K,26,10,7,8,sd+3,'#8a8e96',[[0,1],[.5,.9],[1,.4]]);spLump(K,-24,14,5,5,sd+5,'#7c8089',[[0,1],[1,.5]]);return K.done(34)}
function spRock(v){const o=v.o||{},r=+(o.vr??o.var??.4),sc=.8+((r*10)%1)*.5,K=pvpKit(v,0),sd=1+r*9;
 if(r<.34)spLump(K,0,0,9*sc,9*sc,sd,(i)=>['#6a6e78','#7c8089','#8f949e','#a8adb7','#a8adb7'][i]);
 else if(r<.67)spLump(K,0,0,12*sc,4.5*sc,sd,(i)=>['#6a6e78','#7c8089','#959aa4','#a0a5ae'][i],[[0,1],[.6,.95],[1,.7]]);
 else{spLump(K,0,0,7*sc,12*sc,sd,(i)=>['#62666e','#7c8089','#9aa0aa','#aab0b8'][i],[[0,1],[.35,.9],[.75,.6],[1,.25]]);K.layer();spLump(K,10*sc,3,2.6,2.6,sd+2,'#8f949e',[[0,1],[1,.5]])}
 return K.done(12*sc)}
function spStump(v){const K=pvpKit(v,0),o=v.o||{},r=6+(+o.vr||.5)*3,B='#5a3e24',top=spTx(24,24,(q,W_,H_)=>{q.fillStyle='#c8a070';q.beginPath();q.arc(12,12,12,0,7);q.fill();q.strokeStyle='rgba(120,80,40,.55)';q.lineWidth=.8;for(let k=3;k<12;k+=2.5){q.beginPath();q.arc(12+k*.08,12,k,0,7);q.stroke()}q.fillStyle='#8a5a30';q.fillRect(11,11,2,2)});
 for(let i=0;i<5;i++){const a=i/5*Math.PI*2+.4;K.rod([Math.cos(a)*r*.7,Math.sin(a)*r*.7,3],[Math.cos(a)*(r+5),Math.sin(a)*(r+5),0],2.4,B,1.2)}
 K.layer().cyl(r,0,7+r*.3,'#c8a070',B,10);const n=10,hh=7+r*.3,P=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;P.push(K.Fr.W3(Math.cos(a)*r,Math.sin(a)*r,hh+.05))}
 K.F.push({P,n:[0,0,1],col:'#c8a070',tex:top,O:K.Fr.W3(-r,-r,hh+.05),Ua:pvvMul(K.Fr.V3(2*r,0,0),1/24),Va:pvvMul(K.Fr.V3(0,2*r,0),1/24)});return K.done(hh)}

// ---- the props ----
spReg('vend3',{sh:'in',n:'Vending machine (standing, front with buttons)',cat:'furniture',m:spVend,d:11,w:34,h:82,c:[28,20],pc:[['#b8262a','Red'],['#2a5ab0','Blue'],['#2e8a4a','Green'],['#2a2a30','Black']]});
spReg('fcab3',{sh:'in',n:'Filing cabinet (drawers to the front)',cat:'office',m:spFcab,d:13,w:26,h:72,c:[22,24],pc:[['#8a9098','Grey'],['#5a6a5a','Olive'],['#c8c4b8','Beige']]});
spReg('tdesk3',{sh:'in',n:"Teacher's desk",cat:'furniture',m:spTdesk,d:15,w:60,h:58,c:[54,28]});
spReg('ltable3',{sh:'in',n:'Table on metal legs',cat:'furniture',m:spLtable,d:14,w:38,h:52,c:[32,26],cf:2});
spReg('bench3',{n:'Wooden bench with a backrest',cat:'street',m:spBench(1),d:6,w:50,h:40,c:[44,12],cf:2});
spReg('bench3b',{n:'Wooden bench',cat:'street',m:spBench(0),d:6,w:50,h:30,c:[44,12],cf:2});
spReg('can3',{n:'Outdoor trash can (slatted, open top)',cat:'street',m:spCan(7,20,'#2e4a36',1),d:5,w:20,h:34,c:[13,9]});
spReg('can3i',{sh:'in',n:'Wastebasket',cat:'office',m:spCan(5,13,'#7c828c',0),d:4,w:14,h:24,c:[9,7]});
spReg('micro3',{sh:'in',n:'Microwave on a cart',cat:'kitchen',m:spMicro,d:9,w:34,h:58,c:[28,18]});
spReg('wlamp3',{sh:'wall',n:'Wall floodlight (on a wall, over a doorway)',cat:'lights',m:spWlamp,like:'walllight',pc:typeof PKLT!='undefined'?PKLT:0,lt:[{dx:0,dy:8,r:190,w:60,i:1.5}]});
spReg('exit3',{sh:'wall',n:'Exit sign (on a wall, or hung)',cat:'lights',m:spExit,like:'exitsign'});
spReg('clock3',{sh:'wall',n:'Wall clock',cat:'office',m:spClock,like:'sclock'});
for(const k of['wlamp3','exit3'])OB[k].dk=1;
PVVP.sdeskx={m:spDeskx,d:8};
spReg('gen3',{n:'Standby generator (hums)',cat:'industry',m:spGen,d:12,w:60,h:60,c:[52,26],amb:{s:'hum',r:380,v:.16},pc:[['#d8d4c8','Beige'],['#8a9098','Grey'],['#3a4a3a','Green']]});
spReg('rack3',{n:'Bike rack with bikes',cat:'street',m:spRack,d:0,w:124,h:44,c:[118,10]});
spReg('sign3',{n:"School sign (brick, your text; | starts a second line)",cat:'signs',m:spSign,d:0,w:160,h:66,c:[156,14],txt:40,dt:'ZOMBDASH SCHOOL'});
spReg('boulder3',{n:'Big boulder',cat:'nature',m:spBoulder,d:4,w:76,h:62,c:[62,30]});
Object.assign(PVVP,{stump:{m:spStump,d:4,opt:1},rock:{m:spRock,d:4,opt:1}});
