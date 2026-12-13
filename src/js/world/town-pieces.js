//# world/town-pieces.js — Main Street's town pieces as real models (the owner's Main Street overhaul, Phase 3, Dec 13 2026: "do not
//# simply raise flat pictures"). On the maps in TWN the signs, signals, poles, banners, graves, yard and festival pieces that stood
//# up as flat boards (street-pieces.js standees) or as boxes with their picture on top are built from parts with the yard kit
//# (pvpKit: posts with thickness, plates, boxes, round parts, their own shadows). Other maps keep what they had. Power lines and
//# bunting on those maps hang in the 2.5D view from their poles' tops (twOver) instead of floating a fixed step up the screen.
//# To add a piece: a builder v → model below and a line in TWP at the end ([builder, d]: d is how far the model's middle stands
//# north of the prop's base). Nothing here changes what blocks movement.
const TWN=new Set(['builtin-mainst']);
function twOn(d){d=d||(typeof PVMD!='undefined'?PVMD:null);return !!(d&&d.pv&&TWN.has(d.id))}
const twC=(o,def)=>cmCol(o&&o.c,def),twH=(x,y)=>Math.abs(Math.round(x*13+y*7))|0;
// a picture's solid part row by row: [first, last] column or null
function twRows(s){const w=s.width,h=s.height,D=s.getContext('2d').getImageData(0,0,w,h).data,R=[];for(let y=0;y<h;y++){let a=w,b=-1;for(let x=0;x<w;x++)if(D[(y*w+x)*4+3]>=170){if(x<a)a=x;b=x}R.push(b<0?null:[a,b])}return R}
// a thin plate with a picture on its front (+t) and, on its back, the same picture (rd: readable from behind too) or its outline in bk
function twPlate(K,tex,s0,s1,t,h0,h1,bk,rd){const{W3,V3}=K.Fr,w=tex.width,h=tex.height,bt=rd||!bk?tex:pvvMk(w,h,q=>{q.drawImage(tex,0,0);q.globalCompositeOperation='source-in';q.fillStyle=bk;q.fillRect(0,0,w,h)});
 K.F.push({P:[W3(s0,t+.5,h0),W3(s1,t+.5,h0),W3(s1,t+.5,h1),W3(s0,t+.5,h1)],n:V3(0,1,0),col:'rgba(0,0,0,0)',bare:1,tex,O:W3(s0,t+.5,h1),Ua:V3((s1-s0)/w,0,0),Va:[0,0,-(h1-h0)/h]});
 K.F.push({P:[W3(s1,t-.5,h0),W3(s0,t-.5,h0),W3(s0,t-.5,h1),W3(s1,t-.5,h1)],n:V3(0,-1,0),col:'rgba(0,0,0,0)',bare:1,tex:bt,O:rd?W3(s1,t-.5,h1):W3(s0,t-.5,h1),Ua:V3((rd?-1:1)*(s1-s0)/w,0,0),Va:[0,0,-(h1-h0)/h]});
 K.S.push({P:[W3(s0,t,h0),W3(s1,t,h0),W3(s1,t,h1),W3(s0,t,h1)]});return K}
// a cone or a tapered round part about (cs, ct): r0 at h0 to r1 at h1 (r1 0: a point), n sides in the colours of C in turn
function twCone(K,cs,ct,r0,h0,r1,h1,n,C,a0=0){const{W3,V3}=K.Fr,P=(r,i,h)=>{const a=a0+i/n*Math.PI*2;return W3(cs+r*Math.cos(a),ct+r*Math.sin(a),h)},sl=Math.atan2(r0-r1,h1-h0),nx=Math.cos(sl),nz=Math.sin(sl);
 for(let i=0;i<n;i++){const m=a0+(i+.5)/n*Math.PI*2;K.F.push({P:r1>0?[P(r0,i,h0),P(r0,i+1,h0),P(r1,i+1,h1),P(r1,i,h1)]:[P(r0,i,h0),P(r0,i+1,h0),W3(cs,ct,h1)],n:V3(Math.cos(m)*nx,Math.sin(m)*nx,nz),col:C[i%C.length]})}
 if(r1>0)K.F.push({P:Array.from({length:n},(_,i)=>P(r1,i,h1)),n:[0,0,1],col:C[0]});K.S.push({P:Array.from({length:n},(_,i)=>P(r0,i,h0))});return K}
const twFoot=(K,r,h)=>K.box(-r,r,-r,r,0,h||3,'#5a5e68','#4a4e58');

// ---- signs on a post: the sign's own picture cut from the prop's (its words and colours kept) on a plate, on a real post.
// P: {d: the sign is a box this deep (a lit price sign), pc: the post's colour, pw: the widest a post row can be} ----
function twSign(v,P){P=P||{};const s=pvMSprite(v.o);if(!s)return null;const w=s.width,h=s.height,R=twRows(s),top=R.findIndex(r=>r);if(top<0)return null;
 let y1=h-1;while(y1>top&&(!R[y1]||R[y1][1]-R[y1][0]<(P.pw||8)))y1--;let a=w,b=-1;for(let y=top;y<=y1;y++)if(R[y]){a=Math.min(a,R[y][0]);b=Math.max(b,R[y][1])}
 const pr_=R[h-3]||R[h-1]||[w/2-1,w/2],ps=(pr_[0]+pr_[1]+1)/2-w/2,pw=b-a+1,ph=y1-top+1,h0=h-1-y1,H=h-top,K=pvpKit(v,0),tex=pvvMk(pw,ph,q=>q.drawImage(s,a,top,pw,ph,0,0,pw,ph)),pc=P.pc||'#8a9096';
 twFoot(K,2.5,1.5).rod([ps,-1.2,0],[ps,-1.2,H-(P.d?ph:2)],2.4,pc);
 if(P.d)K.box(a-w/2,b+1-w/2,-P.d/2-1.2,P.d/2-1.2,h0,H,'#22242c','#16161c',{pt:tex,nt:tex});else twPlate(K,tex,a-w/2,b+1-w/2,.4,h0,H,'#9aa0a8');
 return K.done(H)}
// a board on two legs (signboard: parking signs): raised so parked cars do not hide it, its words on both sides
function twBoard(v){const s=pvMSprite(v.o);if(!s)return null;const w=s.width,h=s.height,R=twRows(s),top=R.findIndex(r=>r);if(top<0)return null;let y1=top;while(y1<h-1&&R[y1+1]&&R[y1+1][1]-R[y1+1][0]>w*.5)y1++;
 const a=R[top][0],b=R[top][1],pw=b-a+1,ph=y1-top+1,K=pvpKit(v,0),tex=pvvMk(pw,ph,q=>q.drawImage(s,a,top,pw,ph,0,0,pw,ph)),up=30,WD='#5a3a22';
 for(const sg of[-1,1])K.rod([sg*(pw/2-12),-1,0],[sg*(pw/2-12),-1,up+ph-2],3,WD);K.box(-pw/2,pw/2,-.4,2.2,up,up+ph,'#4a3020','#3a2416',{pt:tex,nt:tex});return K.done(up+ph)}

// ---- a railroad crossing (rrxing; rrxing2: its arm to the other side): a striped post, the crossbuck, two red lamps, the gate's
// housing and its striped arm across the road ----
function twRR(v,dir){const K=pvpKit(v,0),Wt='#f0f0ec',B='#1c1c22',R='#d8322a';twFoot(K,4,3);for(let i=0;i<7;i++)K.rod([0,0,3+i*6],[0,0,9+i*6],2.8,i%2?B:Wt);
 K.rod([-11,1.8,38],[11,1.8,54],3.2,Wt,1.2).rod([-11,1.8,54],[11,1.8,38],3.2,Wt,1.2).rod([-8,1.4,32],[8,1.4,32],1.6,B);
 for(const s of[-8,8])K.box(s-3.2,s+3.2,.4,3.2,28.5,35.5,B,B).box(s-2,s+2,3.2,3.6,30,34,R,R);
 K.box(-3.5,3.5,-7,-1.6,12,25,'#6a6e78','#4a4e58');const L=90,n=9;for(let i=0;i<n;i++)K.rod([dir*(2+i*L/n),-4.3,20],[dir*(2+(i+1)*L/n),-4.3,20],2.4,i%2?Wt:R,3.4);
 K.rod([-dir*2,-4.3,20],[-dir*13,-4.3,20],3.6,'#3a3d46',4.4);return K.done(56)}

// ---- a traffic signal on a mast arm (tlight): a pole on the corner, an arm out over the far side of the junction (along the
// prop's turn), the signal heads hanging from it facing the traffic that comes toward them (lamps on the −t side). The arms over
// Main Street (the prop turned 90 or 270) are longer, carry two heads and show green; the cross street's show red ----
function twLamps(lit){return pvvMk(7,21,q=>{q.fillStyle='#16181c';q.fillRect(0,0,7,21);[['#ff3b30','#4a1512'],['#ffb020','#4a3610'],['#35e06a','#0f3a1c']].forEach((c,i)=>{q.fillStyle=c[i==lit?0:1];q.fillRect(1.5,1.5+i*6.5,4,4.5);if(i==lit){q.fillStyle='rgba(255,255,255,.45)';q.fillRect(2.5,2.2+i*6.5,1.5,1.5)}})})}
function twSignal(v){const K=pvpKit(v,0),PL='#3a3d46',HD='#22242a',YL='#e0b020',main=Math.abs(Math.round((+(v.o&&v.o.r)||0)/90))%2==1,L=main?70:48,H=86,tx=twLamps(main?2:0);
 twFoot(K,4.5,4).rod([0,0,4],[0,0,H+5],4,PL).box(-2.6,2.6,-2.6,2.6,H+5,H+7,PL,PL).rod([0,0,H],[L,0,H-1.5],2.8,PL).rod([0,0,H-20],[L*.42,0,H-1.5],1.4,PL);
 for(const s of main?[L-7,L-37]:[L-7]){K.rod([s,0,H-1.5],[s,0,H-5],1.2,PL);K.box(s-3.6,s+3.6,-2.8,2.8,H-27,H-5,YL,YL,{nt:tx}).box(s-4.2,s+4.2,-2.8,3.2,H-27.8,H-27,HD,HD)}
 K.box(-2.2,2.2,2,4.4,34,48,YL,YL,{pt:tx});   // the near side's head on the pole itself
 const M=K.done(H+7);M.ov=1;M.ovm=.5;return M}

// ---- a telephone pole (tpole): a wooden pole, its crossarm across the wires it carries (the nearest power line path through its
// foot gives the way; a pole on no line is a plain pole: the festival banners hang from those), insulators, a brace; some carry a
// transformer can. Drawn over the roofs (it stands in front of the houses it leans over), never see-through ----
function twLines(d){if(!d)return[];if(d._twl)return d._twl;const L=[];for(const o of d.paths||[]){if(o.p!='powerline'&&o.p!='bunting')continue;let P;try{P=cmPathSm(o)}catch(e){P=null}if(!P||P.length<2)continue;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}
  // at each point: the way across the line (the crossarm's), from the directions of the stretches meeting there
  const N=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[-dy/l,dx/l]});
  L.push({k:o.p,P,N,o,n3:o.o&&o.o.n=='3',bb:[x0-40,y0-40,x1+40,y1+40]})}return d._twl=L}
function twArm(x,y){for(const l of twLines(typeof PVMD!='undefined'?PVMD:null)){if(l.k!='powerline')continue;for(let i=0;i<l.P.length;i++)if(Math.abs(l.P[i][0]-x)<8&&Math.abs(l.P[i][1]-y)<8)return l.N[i]}return null}
const TWPOLE={h:108,arm:15};
function twPole(v){const n=twArm(v.o.x,v.o.y),K=pvpKit({x:v.x,y:v.y,a:n?Math.atan2(n[1],n[0]):v.a},0),WD='#5e4432',H=TWPOLE.h;K.rod([0,0,0],[0,0,H+4],4.2,WD);
 if(n){K.rod([-19,0,H-3],[19,0,H-3],2.6,'#4a3426',3.2).rod([0,0,H-16],[10,0,H-4],1.4,'#4a3426').rod([0,0,H-16],[-10,0,H-4],1.4,'#4a3426');for(const s of[-TWPOLE.arm,0,TWPOLE.arm])K.box(s-1.3,s+1.3,-1.3,1.3,H-1.4,H+2,'#c8d0d8','#8a9098');
  if(twH(v.o.x,v.o.y)%3==0){K.cylAt(0,6.5,4.6,H-34,H-18,'#7a7e88','#5a5e68',8);K.rod([0,2,H-22],[0,5,H-22],1.6,'#3a3d46')}}
 else K.box(-2.6,2.6,-2.6,2.6,H+4,H+5.5,'#4a3426','#4a3426');
 const M=K.done(H+6);M.ov=1;M.ovm=1;return M}

// ---- the festival banner over the street (stbanner): hung high between the two poles beside it (telephone poles within 90 px each
// side; its own two posts where there are none), its own picture's banner on both sides, readable from both ----
function twBanner(v){const o=v.o,B=cmOB(o.k);if(!B)return null;const s=pvvMk(B.w,B.h,q=>B.f(q,B.w/2,B.h,o.vr!=null?o.vr:.5,o.c,o.tx)),R=twRows(s);let top=R.findIndex(r=>r&&r[1]-r[0]>B.w*.5);if(top<0)return null;let y1=top;while(y1<B.h-1&&R[y1+1]&&R[y1+1][1]-R[y1+1][0]>B.w*.5)y1++;
 const a=R[top][0],b=R[top][1],pw=b-a+1,ph=y1-top+1,tex=pvvMk(pw,ph,q=>q.drawImage(s,a,top,pw,ph,0,0,pw,ph)),K=pvpKit(v,0),H=TWPOLE.h-4,h0=H-ph*.8-4;
 const PO=(typeof PVMD!='undefined'&&PVMD?PVMD.obj:[]).filter(p=>p.k=='tpole'&&Math.abs(p.y-o.y)<10&&Math.abs(p.x-o.x)<90),L=PO.filter(p=>p.x<o.x).sort((p,q)=>q.x-p.x)[0],Rt=PO.filter(p=>p.x>o.x).sort((p,q)=>p.x-q.x)[0];
 const sL=L?L.x-o.x:-pw/2-8,sR=Rt?Rt.x-o.x:pw/2+8,hw=Math.min(pw/2,(sR-sL)/2-8),mid=(sL+sR)/2;
 if(!L)K.rod([sL,0,0],[sL,0,H+6],4,'#5e4432');if(!Rt)K.rod([sR,0,0],[sR,0,H+6],4,'#5e4432');
 for(const[sp,se]of[[sL,mid-hw],[sR,mid+hw]])K.rod([sp,0,H+2],[se,0,H],.9,'#2a2a2e').rod([sp,0,h0+6],[se,0,h0],.9,'#2a2a2e');
 twPlate(K,tex,mid-hw,mid+hw,0,h0,H,null,1);const M=K.done(H+6);M.ov=1;M.ovm=.55;return M}

// ---- the park's gazebo: an eight-sided deck with a step, posts, a low rail open to the south, a slate roof to a point ----
function twGazebo(v){const K=pvpKit(v,0),WH='#f1ede2',WS='#cfc8b8',R=52,a8=Math.PI/8;K.cyl(R+4,0,3,'#b8ad98','#9a8f7c',8).layer().cyl(R,3,8,'#d8ccb4','#b0a48e',8).layer();
 for(let i=0;i<8;i++){const a=a8+i*Math.PI/4;K.rod([Math.cos(a)*(R-4),Math.sin(a)*(R-4),8],[Math.cos(a)*(R-4),Math.sin(a)*(R-4),52],3.2,WH)}
 K.ring(R-5.4,R-3,10,19,WH,'rgba(241,237,226,.6)',Math.PI/2+a8,Math.PI*2.5-a8,14).layer();K.ring(R-6,R+2,50,53,WH,WS,0,Math.PI*2,8);K.layer();
 twCone(K,0,0,R+8,52,0,90,8,['#4f6f9e','#456391','#3d5884','#456391'],a8);K.rod([0,0,89],[0,0,97],1.8,'#d8c070');const M=K.done(97);M.ov=1;M.ovm=.3;return M}
// ---- a trampoline: a round mat in a padded ring on six legs ----
function twTramp(v){const K=pvpKit(v,0),R=40;for(let i=0;i<6;i++){const a=i*Math.PI/3+.3;K.rod([Math.cos(a)*(R-1),Math.sin(a)*(R-1),0],[Math.cos(a)*(R-1),Math.sin(a)*(R-1),14],2,'#8a9096')}
 K.layer().ring(R-6,R,13,16.5,'#2f66d8','#2450aa',0,Math.PI*2,18).disc(R-6,15,'#1e2026',18);return K.done(17)}
// ---- a patio table under an umbrella: a white table, two seats, the pole and an eight-panel umbrella in the prop's colour ----
function twUmb(v){const K=pvpKit(v,0),C=twC(v.o,'#3f9a4c'),L='#eef2e6';for(const s of[-12,12])for(const t of[-4,4])K.rod([s,t,0],[s,t,13],1.6,'#b8bcc4');K.box(-15,15,-6,6,13,15,'#f4f4f0','#c8c8c0');
 for(const s of[-25,25])K.box(s-4,s+4,-4,4,0,8,'#4a4e58','#3a3d46');K.rod([0,0,15],[0,0,50],1.6,'#8a9096').layer();twCone(K,0,0,31,40,0,53,8,[C,L]);return K.done(54)}
// ---- the watchtower: four braced legs, a sandbagged deck, a roof on posts, a searchlight ----
function twTower(v){const K=pvpKit(v,0),ST='#4a5046',B=30,T=23,HP=86;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])K.rod([a*B,b*B,0],[a*T,b*T,HP],3.2,ST);
 for(const[a,b,c,d]of[[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]]){K.rod([a*B,b*B,4],[c*T,d*T,HP-4],1.6,ST).rod([c*B,d*B,4],[a*T,b*T,HP-4],1.6,ST)}
 K.layer().box(-T-4,T+4,-T-4,T+4,HP,HP+4,'#8a7a5a','#6a5a40').layer();for(const[s0,s1,t0,t1]of[[-T-4,T+4,-T-4,-T],[-T-4,T+4,T,T+4],[-T-4,-T,-T,T],[T,T+4,-T,T]])K.box(s0,s1,t0,t1,HP+4,HP+15,'#c0b080','#a09060');
 for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])K.rod([a*(T+1),b*(T+1),HP+15],[a*(T+1),b*(T+1),HP+38],2,ST);K.box(8,16,-4,4,HP+15,HP+23,'#e8ecf0','#5a5e68');
 K.layer().box(-T-7,T+7,-T-7,T+7,HP+38,HP+42,'#3c4434','#2c3226');const M=K.done(HP+42);M.ov=1;M.ovm=.4;return M}
// ---- a scarecrow: a post and a cross arm, a stuffed shirt and trousers, a sack head with a face, a hat, straw at the cuffs ----
function twScare(v){const K=pvpKit(v,0),WD='#5a3a22',SH=twC(v.o,'#7a4a9a'),ST='#e8d070',fc=pvvMk(9,9,q=>{q.fillStyle='#e8b878';q.fillRect(0,0,9,9);q.fillStyle='#2a1a12';q.fillRect(2,3,1.5,1.5);q.fillRect(5.5,3,1.5,1.5);q.fillRect(2.5,6,4,1)});
 K.rod([0,-1,0],[0,-1,40],2.4,WD).rod([-15,-1,33],[15,-1,33],2,WD).box(-5,5,-2.6,2,12,22,'#4a5a7a','#3a4a66').box(-7,7,-3.2,2.6,22,37,SH,pcSh(SH,.75));
 for(const s of[-1,1])K.box(s*8-(s<0?7:0),s*8+(s>0?7:0),-2.6,1.6,31,35.5,SH,pcSh(SH,.75)).box(s*15-(s<0?3:0),s*15+(s>0?3:0),-2,1,31.5,35,ST,'#c8b050').box(s*3-2,s*3+2,-2,1.4,8,12,ST,'#c8b050');
 K.box(-4.5,4.5,-4,4,37,46,'#e8b878','#d0a068',{pt:fc}).box(-8,8,-7,7,46,47.2,'#4a3020','#3a2416').box(-4.5,4.5,-4,4,47.2,51.5,'#5a3a26','#4a3020');return K.done(52)}
// ---- small street and yard things ----
function twMail(v){const K=pvpKit(v,0),C=twC(v.o,'#2a5fb0');K.rod([0,0,0],[0,0,13],2.4,'#5a3a22').box(-3.6,3.6,-6,6,13,18,C,pcSh(C,.75)).box(-3,3,-6,6,18,20,pcSh(C,1.12),pcSh(C,.75)).box(3.6,4.4,-1,1,16,22.5,'#d8322a','#b02820');return K.done(23)}
function twHydrant(v){const K=pvpKit(v,0),R='#d8322a',D='#a82620';K.cyl(4.2,0,1.6,D,'#7a1a16',8).cyl(3.1,1.6,11,R,D,8).cyl(3.8,10,11.4,D,D,8).cyl(2.2,11.4,14,R,D,8).box(-5.4,5.4,-1.4,1.4,6.2,9,R,D).box(-1.5,1.5,2.4,5,5.2,8.2,R,D);return K.done(14)}
function twFlagpole(v){const K=pvpKit(v,0),fl=pvvMk(18,11,q=>{for(let i=0;i<6;i++){q.fillStyle=i%2?'#f4f1e6':'#c8322a';q.fillRect(0,i*2-.5,18,2)}q.fillStyle='#2a3f8a';q.fillRect(0,0,8,6)});
 K.cyl(4.5,0,3,'#8a8f98','#6a6e78',8).rod([0,0,3],[0,0,118],2,'#c8ccd4').box(-1.6,1.6,-1.6,1.6,118,121,'#d8c070','#b8a050');twPlate(K,fl,1.4,19.4,0,104,115,null,1);return K.done(121)}
function twBarrow(v){const K=pvpKit(v,0),G=twC(v.o,'#3f8a4c');for(const t of[-6,6])K.rod([-10,t,0],[-8,t,9],1.6,'#3a3d46').rod([-10,t,12],[-25,t,15],1.6,'#8a5f36');K.box(13,18,-1.4,1.4,0,10,'#2a2c34','#1e2026');
 K.rod([10,-4,8],[15,-1.6,5],1.4,'#3a3d46').rod([10,4,8],[15,1.6,5],1.4,'#3a3d46').box(-11,11,-7.5,7.5,9,10.2,pcSh(G,.6),pcSh(G,.7));for(const[s0,s1,t0,t1]of[[-11,11,-7.5,-6.5],[-11,11,6.5,7.5],[-11,-10,-6.5,6.5],[10,11,-6.5,6.5]])K.box(s0,s1,t0,t1,10.2,17,G,pcSh(G,.78));
 K.box(-9,9,-5.5,5.5,10.2,13.5,'#6a4a2a','#5a3e24');return K.done(17)}
function twShovel(v){const K=pvpKit(v,0);K.box(-3.6,3.6,-.7,.7,0,9,'#b8c0c8','#8a9098').rod([0,0,8],[0,1.5,35],1.7,'#8a5f36').box(-2.8,2.8,.6,2.2,35,37,'#6a4a2a','#5a3e24');return K.done(37)}
function twBucket(v){const K=pvpKit(v,0);K.ring(3.6,5,0,9,'#a8aeb6','#8a9098',0,Math.PI*2,10,'#5a5e68').disc(3.8,6.5,'#4a6a8a',10);return K.done(9)}
function twDirt(v){const K=pvpKit(v,0);K.cyl(20,0,4,'#6a4a2a','#5a3e24',9).layer().cylAt(-2,-1,14,4,9,'#74522e','#5e4226',8).layer().cylAt(-3,-2,8,9,13,'#7e5a34','#66482a',7);return K.done(13)}
function twFlamp(v){const K=pvpKit(v,0);K.cyl(4.5,0,1.5,'#3a3d46','#2a2c34',8).rod([0,0,1.5],[0,0,40],1.4,'#8a7a4a').layer();twCone(K,0,0,7.5,38,4.5,49,8,['#f2dca4','#e6cc90']);return K.done(49)}
// the fire pit (campring): a ring of stones round the ash, two charred logs
function twPit(v){const K=pvpKit(v,0),G=['#9a9aa4','#86868f','#a6a6ae'];K.disc(17,.4,'#2a221c',14);for(let i=0;i<11;i++){const a=i/11*Math.PI*2;K.cylAt(Math.cos(a)*21,Math.sin(a)*21,5.2,0,i%3?5:6.5,G[i%3],'#6a6a74',6)}
 K.layer().rod([-11,-4,2.4],[11,4,2.4],4.4,'#4a3020').rod([-9,6,3],[9,-6,6.4],3.8,'#3a2618');return K.done(8)}
// flowers: three stems with leaves and blossoms (the colours go by the spot)
function twFlower(v){const K=pvpKit(v,0),C=['#b06ad8','#f06a9a','#f2c83a','#f4f1e6','#e8503a','#6aa8e8'],h0=twH(v.o.x,v.o.y);
 for(let i=0;i<3;i++){const s=-5+i*5,t=i%2?-1.6:1.2,hh=6+((h0>>i)&1)*2+(i==1?1.5:0),c=C[(h0+i*2)%C.length];K.box(s-2.6,s+2.6,t-.9,t+.9,1.2,1.9,'#3f9a3f','#2f7d32').rod([s,t,0],[s,t,hh],1,'#2f7d32').box(s-1.8,s+1.8,t-1.8,t+1.8,hh,hh+2.4,c,pcSh(c,.75)).box(s-.7,s+.7,t-.7,t+.7,hh+2.4,hh+2.9,'#f2c83a','#d0a020')}return K.done(12)}

// ---- the graveyard ----
const TWST='#9c9ca6',TWSD='#74747e';
function twGCross(v,wood){const K=pvpKit(v,0),A=wood?'#6a4a2a':TWST,D=wood?'#553a20':TWSD;if(wood){K.box(-7,7,-3.4,3.4,0,1.6,'#5a4026','#4a3420').box(-1.6,1.6,-1.4,1.4,1.6,24,A,D).box(-6,6,-1.4,1.4,14.5,17.5,A,D);return K.done(24)}
 K.box(-9,9,-4.5,4.5,0,4,TWST,TWSD).box(-2.6,2.6,-2.2,2.2,4,33,A,D).box(-9,9,-2.2,2.2,20.5,25.5,A,D);return K.done(33)}
function twObelisk(v){const K=pvpKit(v,0),C=[TWST,TWSD,'#66666f',TWSD];K.box(-8.5,8.5,-8.5,8.5,0,5,TWST,TWSD).box(-6.5,6.5,-6.5,6.5,5,9,'#a8a8b2',TWSD).layer();twCone(K,0,0,7,9,4.4,41,4,C,Math.PI/4);K.layer();twCone(K,0,0,4.4,41,0,47,4,C,Math.PI/4);return K.done(47)}
function twGWide(v){const K=pvpKit(v,0),tx=pvvMk(30,14,q=>{q.fillStyle=TWST;q.fillRect(0,0,30,14);q.fillStyle='#5e5e68';q.fillRect(7,4,16,1.4);q.fillRect(10,7.5,10,1.2);q.fillRect(11,10.5,8,1)});
 K.box(-18,18,-5.5,5.5,0,3,'#8a8a94',TWSD).box(-15,15,-3.6,3.6,3,17,TWST,TWSD,{pt:tx}).box(-11,11,-3.6,3.6,17,20.5,'#a8a8b2',TWSD);return K.done(21)}
function twAngel(v){const K=pvpKit(v,0),{W3,V3}=K.Fr,C=['#a4a4ae',TWSD,'#6c6c76',TWSD,'#8e8e98',TWSD],pl=pvvMk(18,12,q=>{q.fillStyle=TWST;q.fillRect(0,0,18,12);q.fillStyle='#5e5e68';q.fillRect(3,3,12,1.4);q.fillRect(5,6.5,8,1.2)});
 K.box(-13,13,-10,10,0,3,'#8a8a94',TWSD).box(-11,11,-8,8,3,22,TWST,TWSD,{pt:pl}).box(-12.5,12.5,-9.5,9.5,22,24.5,'#a8a8b2',TWSD).layer();
 for(const sg of[-1,1])for(const n of[1,-1]){const P=[W3(sg*3,-3.6,46),W3(sg*4,-3.6,61),W3(sg*19,-7,79),W3(sg*17,-6,50)];K.F.push({P:n>0?P:P.slice().reverse(),n:V3(sg*.2,n,0),col:n>0?'#b0b0ba':'#84848e'});if(n>0)K.S.push({P})}
 K.layer();twCone(K,0,0,7.5,24.5,4.2,53,6,C);K.box(-6,6,-3.4,3.4,52,59,'#a8a8b2',TWSD).box(-3,3,-3,3,59,66,'#b4b4be','#84848e');return K.done(80)}

// ---- festival pieces ----
// a hay bale: bound straw, two strings round it
function twHay(v){const K=pvpKit(v,0),tx=(w,h,sd)=>pvvMk(w,h,q=>{q.fillStyle='#d8b248';q.fillRect(0,0,w,h);for(let i=0;i<w*h/5;i++){const x=(i*37+sd*11)%w,y=(i*53+sd*7)%h;q.fillStyle=i%3?'#c09a34':'#ecd070';q.fillRect(x,y,i%2?3:2,1)}});
 K.box(-16,16,-7.5,7.5,0,14,'#dcb850','#b89238',{top:tx(15,32,1),long:tx(32,14,2),end:tx(15,14,3)});for(const s of[-8,8])K.box(s-.8,s+.8,-7.8,7.8,0,14.3,'#8a6a2a','#7a5c24');return K.done(14.3)}
// a crate of pumpkins: an open slatted crate heaped with pumpkins
function twPumpkins(v){const K=pvpKit(v,0),WD='#9a6a3a',WK='#7a5230',O=['#f08a1c','#e87a14','#f49a2c'];K.box(-29,29,-9,9,0,1,'#5a3e24','#5a3e24');for(const[s0,s1,t0,t1]of[[-29,29,-9,-7.6],[-29,29,7.6,9],[-29,-27.6,-7.6,7.6],[27.6,29,-7.6,7.6]])K.box(s0,s1,t0,t1,0,11,WD,WK);
 K.layer();[[-21,-2,6.2],[-10,2.5,6.6],[1,-2.5,6.4],[12,2,6.8],[22,-1.5,6],[-15.5,-.5,5],[6,0,5.2],[17,-.5,4.8]].forEach(([s,t,r],i)=>{const b=i<5?3:11;K.cylAt(s,t,r,b,b+r*1.25,O[i%3],pcSh(O[i%3],.72),8).cylAt(s,t,r*.62,b+r*1.25,b+r*1.5,pcSh(O[i%3],1.1),O[i%3],8);const p=K.Fr.W3(s,t,0),K2=pvpKit({x:p[0],y:p[1],a:v.a},0);K2.box(-.8,.8,-.8,.8,b+r*1.5,b+r*1.5+2.2,'#4a6a2a','#3a5420');K.F.push(...K2.F)});return K.done(22)}
// a market stall (fbooth): a counter with its goods, four posts, a striped canopy sloping to the front with a scalloped edge, its
// sign (the prop's words) hung under the front edge
function twStall(v){const o=v.o,K=pvpKit(v,0),C=twC(o,'#c8322a'),Wt='#f4f1e6',WD='#b88a5a',WK='#8a5f36',t=String(o.tx||'CIDER').split('|')[0].toUpperCase().slice(0,18);
 const st=(w,h)=>pvvMk(w,h,q=>{for(let i=0;i<w/8;i++){q.fillStyle=i%2?Wt:C;q.fillRect(i*8,0,8,h)}}),sg=pvvMk(60,10,q=>{q.fillStyle='#f4f1e6';q.fillRect(0,0,60,10);q.strokeStyle='#3a2a1a';q.lineWidth=1;q.strokeRect(.5,.5,59,9);if(typeof kpText=='function')kpText(q,t,30,5.5,56,8,'#3a2a1a')});
 K.box(-36,36,-7,7,0,17,WD,WK).box(-37,37,-8,8,17,18.5,'#c89a66',WK);const G=['#f2c83a','#7ab648','#f08a1c','#c8322a','#f2c83a','#7ab648','#f08a1c'];G.forEach((c,i)=>K.cylAt(-27+i*9,1.5,3.4,18.5,23,c,pcSh(c,.72),7));
 for(const s of[-35,35])K.rod([s,-9,0],[s,-9,58],2.2,'#e8e4d8').rod([s,9,0],[s,9,46],2.2,'#e8e4d8');K.layer();
 const{W3,V3}=K.Fr,tx=st(76,30);K.F.push({P:[W3(-38,-12,60),W3(38,-12,60),W3(38,13,46),W3(-38,13,46)],n:V3(0,.48,.88),col:C,tex:tx,O:W3(-38,-12,60),Ua:V3(1,0,0),Va:pvvMul([0,25,-14],1/30)});
 K.F.push({P:[W3(38,-12,60),W3(-38,-12,60),W3(-38,-12,54),W3(38,-12,54)],n:V3(0,-1,0),col:pcSh(C,.7)});for(const s of[-1,1])K.F.push({P:[W3(s*38,-12,60),W3(s*38,13,46),W3(s*38,13,41),W3(s*38,-12,54)],n:V3(s,0,0),col:pcSh(C,.8)});
 K.box(-38,38,12.4,13.4,41,46,C,C,{pt:st(76,5)});K.S.push({P:[W3(-38,-12,60),W3(38,-12,60),W3(38,13,46),W3(-38,13,46)]});K.layer();twPlate(K,sg,-30,30,13.6,30,40,null,1);
 const M=K.done(60);M.ov=1;M.ovm=.4;return M}
// a bus stop shelter (bstop): four posts, a flat roof, a glass back with a timetable panel, a bench
function twBusStop(v){const K=pvpKit(v,0),PL='#3a3d46',{W3,V3}=K.Fr,pt=pvvMk(12,22,q=>{q.fillStyle='#f2c83a';q.fillRect(0,0,12,22);q.fillStyle='#2a2a2e';q.fillRect(2,3,8,2);q.fillRect(2,8,8,1);q.fillRect(2,11,6,1);q.fillRect(2,14,8,1)});
 for(const s of[-42,42])K.rod([s,-9,0],[s,-9,46],2.2,PL).rod([s,5,0],[s,5,46],2.2,PL);K.box(-33,22,-6,0,8,10,'#9a6a3a','#7a5230');for(const s of[-30,19])K.rod([s,-3,0],[s,-3,8],1.8,PL);
 for(const n of[1,-1])K.F.push({P:n>0?[W3(-41,-9,5),W3(41,-9,5),W3(41,-9,44),W3(-41,-9,44)]:[W3(41,-9.4,5),W3(-41,-9.4,5),W3(-41,-9.4,44),W3(41,-9.4,44)],n:V3(0,n,0),col:'rgba(150,205,215,.38)'});
 K.box(26,39,-8.6,-7.8,14,38,'#f2c83a','#f2c83a',{pt});K.layer().box(-45,45,-11,7,46,49,'#4a4e58','#2e3038');const M=K.done(49);M.ov=1;M.ovm=.4;return M}

// ---- furniture: a slatted bench with a back, a table on four legs, a stool, a church pew, the barber's chair ----
function twBench(v){const K=pvpKit(v,0),WD=twC(v.o,'#b0763c'),WK=pcSh(WD,.72),PL='#3a3d46';for(const s of[-16,16]){K.rod([s,-4,0],[s,-4,19],1.8,PL).rod([s,3,0],[s,3,9],1.8,PL).rod([s,-4,8],[s,3,8],1.4,PL)}
 for(let i=0;i<3;i++)K.box(-19,19,-4+i*2.7,-4+i*2.7+2.3,9,10.2,i%2?WD:pcSh(WD,1.08),WK);for(let i=0;i<2;i++)K.box(-19,19,-5,-3.9,12+i*4,15+i*4,WD,WK);return K.done(19)}
function twTable(v){const K=pvpKit(v,0),WD=twC(v.o,'#b8824a'),WK=pcSh(WD,.7);for(const s of[-17,17])for(const t of[-5,5])K.rod([s,t,0],[s,t,14],2.2,WK);K.rod([-17,0,5],[17,0,5],1.6,WK).layer().box(-20,20,-7.5,7.5,14,16.2,WD,WK);return K.done(16.2)}
function twStool(v){const K=pvpKit(v,0),WD=twC(v.o,'#8a5a2c');for(let i=0;i<3;i++){const a=i*2.094+.5;K.rod([Math.cos(a)*4,Math.sin(a)*4,0],[Math.cos(a)*2.6,Math.sin(a)*2.6,11],1.4,'#3a3d46')}K.layer().cyl(5,11,13,WD,pcSh(WD,.7),8);return K.done(13)}
function twPew(v){const K=pvpKit(v,0),WD='#8a5a34',WK='#6a4426',L=62;for(const s of[-1,1])K.box(s*L-(s>0?2.4:0),s*L+(s<0?2.4:0),-6,6,0,17,WD,WK);K.box(-L+2.4,L-2.4,-3,5.5,8,10,pcSh(WD,1.06),WK).box(-L+2.4,L-2.4,-5.6,-3.6,10,23,WD,WK).box(-L+2.4,L-2.4,-3.6,5,0,2,WK,WK);return K.done(23)}
function twBChair(v){const K=pvpKit(v,0),R=twC(v.o,'#c8322a'),D=pcSh(R,.68),CH='#b8bcc4';K.cyl(7,0,2,CH,'#8a8f98',10).rod([0,0,2],[0,0,9],3,CH).layer().box(-3,3,7,12,3,5,CH,'#8a8f98').box(-8,8,-7,7,9,13,R,D);
 for(const s of[-1,1])K.box(s*8-(s<0?1.6:0),s*8+(s>0?1.6:0),-6,5,13,18.5,'#2a2c34','#1e2026');K.box(-8,8,-9,-6.4,13,31,R,D).box(-4,4,-9.2,-6.6,31,36,R,D);return K.done(36)}
// a bookshelf: a tall case on its footprint (the map's box, at the prop's point: the old piece stood a picture's height north of it),
// the prop's own shelves of books on its front, wood sides and top
function twShelf(v){const s=pvMSprite(v.o);if(!s)return null;const[a0,a1,t0,b1]=pvOpq(s,0,s.height);if(a1<0)return null;const w=a1-a0+1,sp=t0+5,fr=pvvMk(w,b1+1-sp,q=>q.drawImage(s,a0,sp,w,b1+1-sp,0,0,w,b1+1-sp)),K=pvpKit(v,0);
 K.box(-w/2,w/2,-10,0,0,64,'#7a5232','#5a3a22',{pt:fr});return K.done(64)}
// small indoor things: a candle, the altar's candelabra, a rope stanchion, an IV pole, the drive-thru terminal
function twCandle(v){const K=pvpKit(v,0);K.cyl(2.4,0,1,'#d8c070','#b8a050',6).cyl(1.5,1,10,'#f4f1e6','#d8d4c8',6).box(-.7,.7,-.7,.7,10,12.6,'#ffd84a','#ff9a2a');return K.done(13)}
function twCandelabra(v){const K=pvpKit(v,0),G='#d8c070',D='#b8a050';K.cyl(4.5,0,1.6,G,D,8).rod([0,0,1.6],[0,0,30],1.6,G).rod([-8,0,30],[8,0,30],1.4,G);for(const s of[-8,0,8])K.box(s-1,s+1,-1,1,30.7,36,'#f4f1e6','#d8d4c8').box(s-.6,s+.6,-.6,.6,36,38.4,'#ffd84a','#ff9a2a');return K.done(38.4)}
function twStanch(v){const K=pvpKit(v,0),G='#d8c070',D='#b8a050';for(const s of[-14,14]){K.cylAt(s,0,3.2,0,1.4,G,D,8);K.rod([s,0,1.4],[s,0,20],1.5,G).box(s-1.4,s+1.4,-1.4,1.4,20,22,G,D)}K.rod([-14,0,19],[0,0,15],1.3,'#b02820').rod([0,0,15],[14,0,19],1.3,'#b02820');return K.done(22)}
function twIV(v){const K=pvpKit(v,0),CH='#b8bcc4';K.rod([-5,0,1],[5,0,1],1.4,CH).rod([0,-5,1],[0,5,1],1.4,CH).rod([0,0,1],[0,0,46],1.3,CH).rod([-4,0,46],[4,0,46],1.1,CH).box(2.4,6,-1,1,36,45,'rgba(200,225,240,.8)','rgba(170,200,220,.8)');return K.done(47)}
function twTerm(v){const K=pvpKit(v,0),sc=pvvMk(10,14,q=>{q.fillStyle='#2a2c34';q.fillRect(0,0,10,14);q.fillStyle='#8ad0e8';q.fillRect(1.5,1.5,7,6);q.fillStyle='#6a6e78';q.fillRect(2,9.5,6,1.2);q.fillRect(2,11.5,3,1)});
 K.box(-4,4,-3.5,3.5,0,16,'#6a6e78','#4a4e58').box(-6,6,-4.5,4.5,16,31,'#8a8f98','#5a5e68',{pt:sc,nt:sc}).box(-6.6,6.6,-5,5,31,32.4,'#4a4e58','#3a3d46');return K.done(32.4)}

// ---- a porch's railing (kit-areas.js arPorch calls this on a town map; the deck itself stays the flat floor people walk on): newel
// posts, a top and a bottom rail and balusters along every side with no house wall on it, in pieces so people sort against the part
// they stand by; a gap in the front rail in line with the house's door (the middle where there is none) ----
function twPorch(g,o){if(!PVPQ||!twOn()||typeof document=='undefined'||!document.createElement||!document.createElement('canvas').getContext('2d').getImageData)return 0;
 const{x,y,w,h}=o,W=PVMD.walls||[],on=(x0,y0,x1,y1)=>W.some(q=>q.x<x1&&q.x+q.w>x0&&q.y<y1&&q.y+q.h>y0),WH='#f1ede2',WS='#cfc8b8';
 const hs={n:on(x+4,y-12,x+w-4,y+2),s:on(x+4,y+h-2,x+w-4,y+h+12),w:on(x-12,y+4,x+2,y+h-4),e:on(x+w-2,y+4,x+w+12,y+h-4)},front=hs.n&&!hs.s?'s':hs.s&&!hs.n?'n':hs.w&&!hs.e?'e':hs.e&&!hs.w?'w':w>=h?'s':'e';
 // the door on the house side, for the gap
 const hz=front=='s'||front=='n',D=W.filter(q=>/door/.test(q.s||'')&&(hz?q.x<x+w&&q.x+q.w>x&&Math.abs((front=='s'?y:y+h)-(q.y+q.h/2))<16:q.y<y+h&&q.y+q.h>y&&Math.abs((front=='e'?x:x+w)-(q.x+q.w/2))<16))[0];
 const gc=D?(hz?D.x+D.w/2:D.y+D.h/2):hz?x+w/2:y+h/2,run=(ax,ay,bx,by)=>{const L=Math.hypot(bx-ax,by-ay);if(L<10)return;const n=Math.max(1,Math.round(L/56)),ux=(bx-ax)/L,uy=(by-ay)/L;
   for(let i=0;i<n;i++){const l=L/n,K=pvpKit({x:ax+ux*l*(i+.5),y:ay+uy*l*(i+.5),a:Math.atan2(uy,ux)},l);K.rod([0,0,3],[l,0,3],1.4,WS).rod([0,0,13.5],[l,0,13.5],2,WH);for(let s=4;s<l-2;s+=4.5)K.rod([s,0,3],[s,0,13],1,WH);
    K.rod([0,0,0],[0,0,17],3,WH);if(i==n-1)K.rod([l,0,0],[l,0,17],3,WH);pvpQueue(g,K.done(17))}};
 for(const sd of['n','s','w','e']){if(hs[sd])continue;const hzs=sd=='n'||sd=='s',c=hzs?(sd=='n'?y+2:y+h-2):(sd=='w'?x+2:x+w-2),a0=(hzs?x:y)+2,a1=(hzs?x+w:y+h)-2,P=(a,b)=>hzs?run(a,c,b,c):run(c,a,c,b);
  if(sd==front&&gc-16>a0+10&&gc+16<a1-10){P(a0,gc-16);P(gc+16,a1)}else if(sd==front)P(a0,a0+Math.max(0,gc-16-a0));else P(a0,a1)}return 1}

// ---- the theater's marquee (marquee; Phase 4): mounted on the wall over the entrance, not standing on the ground. A deep lit box
// out over the sidewalk, 52 px up (people pass under it), the prop's own title panel on its front and bulbs on its ends, tie rods
// back to the wall, and the name sign standing on top of it, readable from both sides ----
function twMarquee(v){const o=v.o,B=cmOB(o.k);if(!B)return null;const F=whWallFace(v.x,v.y,70,1);if(!F)return null;const s=pvvMk(B.w,B.h,q=>B.f(q,B.w/2,B.h,o.vr!=null?o.vr:.5,o.c,o.tx)),R=twRows(s),top=R.findIndex(r=>r);if(top<0)return null;
 let p0=top;while(p0<B.h-1&&(!R[p0]||R[p0][1]-R[p0][0]<B.w*.8))p0++;let p1=p0;while(p1<B.h-1&&R[p1+1]&&R[p1+1][1]-R[p1+1][0]>=B.w*.8)p1++;if(p1-p0<8)return null;
 let ha=B.w,hb=-1;for(let y=top;y<p0;y++)if(R[y]){ha=Math.min(ha,R[y][0]);hb=Math.max(hb,R[y][1])}const pa=R[p0][0],pb=R[p0][1],pw=pb-pa+1,ph=p1-p0+1,cut=(x,y,w,h)=>pvvMk(w,h,q=>q.drawImage(s,x,y,w,h,0,0,w,h));
 const K=pvpKit({x:v.x,y:v.y,a:F.a},0),{W3,V3}=K.Fr,C=twC(o,'#c0392b'),T0=-F.d,T1=T0+34,H0=52,H1=H0+ph*.8,hw=pw/2,pan=cut(pa,p0,pw,ph),end=cut(pa,p0,Math.min(40,pw),ph);
 K.box(-hw,hw,T0,T1,H0,H1,pcSh(C,.8),'#f4f1e6',{pt:pan,end});K.box(-hw-1.5,hw+1.5,T0,T1+1.5,H0-2,H0,'#ffe9a0',pcSh(C,.7));   // the lit soffit's edge
 for(const sg of[-1,1])K.rod([sg*(hw-6),T1-2,H1],[sg*(hw-6),T0,H1+26],1.2,'#3a3d46');
 if(hb>ha&&p0-top>6){const nw=hb-ha+1,nh=p0-top,nm=cut(ha,top,nw,nh),a0=ha-B.w/2;K.layer();twPlate(K,nm,a0,a0+nw,T1-6,H1,H1+nh*.9,null,1);K.box(a0-1,a0+nw+1,T1-8,T1-4,H1,H1+1.5,pcSh(C,.6),pcSh(C,.6))}
 const M=K.done(H1+30);M.wm=1;M.ov=1;M.ovm=.35;return M}

// ---- the table: kind → [builder, d]. A kind that already stands some other way elsewhere keeps that off these maps ----
const TWP={stopsign:[v=>twSign(v),0],streetsign:[v=>twSign(v),0],schoolx:[v=>twSign(v),0],pricesign:[v=>twSign(v,{d:8,pc:'#5a5e68'}),0],signboard:[twBoard,0],rrxing:[v=>twRR(v,1),0],rrxing2:[v=>twRR(v,-1),0],
 tlight:[twSignal,0],tpole:[twPole,0],stbanner:[twBanner,0],gazebo:[twGazebo,36],tramp:[twTramp,30],umb:[twUmb,8],wtower:[twTower,30],scare:[twScare,2],mail:[twMail,2],hydrant:[twHydrant,4],flagpole:[twFlagpole,3],
 wheelb:[twBarrow,8],shovel:[twShovel,1],bucket:[twBucket,5],dirtpile:[twDirt,16],flamp:[twFlamp,4],campring:[twPit,22],flower:[twFlower,3],cross:[v=>twGCross(v,1),3],g_cross:[v=>twGCross(v),4],g_obelisk:[twObelisk,8],
 g_wide:[twGWide,5],bigang:[twAngel,10],hay:[twHay,8],pumpkins:[twPumpkins,10],fbooth:[twStall,9],bstop:[twBusStop,6],bench:[twBench,5],table:[twTable,7],stool:[twStool,5],pew:[twPew,7],bchair:[twBChair,8],
 candle:[twCandle,2],cdl:[twCandelabra,3],stanch:[twStanch,2],ivp:[twIV,3],dtterm:[twTerm,4],marquee:[twMarquee,0],bookshelf:[twShelf,0]};
// is this prop one of the town models on this map (so its old flat or overhead drawing is left out)
function twTakes(o,d){return !!(o&&TWP[o.k]&&twOn(d))}
for(const k in TWP){const[fn,d]=TWP[k],old=PVVP[k];
 if(old){const m0=old.m;old.m=v=>{if(twOn()){let M=null;try{M=fn(d?Object.assign({},v,{x:v.x+d*Math.sin(v.a),y:v.y-d*Math.cos(v.a)}):v)}catch(e){M=null}if(M)return M}return m0(v)}}
 else PVVP[k]={m:v=>{let M=null;try{M=fn(v)}catch(e){M=null}return M},d,opt:TWN}}

// ---- the lines overhead: power lines between the poles' insulators and bunting between the lamp posts' tops, hanging in the view
// with a sag, drawn after the roofs and the overhead pieces. (The map's old drawing of them, a fixed step up the screen, is left
// out on these maps: kit-mainst.js kmTopItems.) ----
const TWBH=55;
function twOver(V,g,c,Z,pr,v0,v1,v2,v3){const d=typeof PVMD!='undefined'?PVMD:null;if(!twOn(d))return;const m=140;
 for(const l of twLines(d)){if(l.bb[0]>v2+m||l.bb[2]<v0-m||l.bb[1]>v3+m||l.bb[3]<v1-m)continue;const P=l.P;
  for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if(Math.min(a[0],b[0])>v2+m||Math.max(a[0],b[0])<v0-m||Math.min(a[1],b[1])>v3+m||Math.max(a[1],b[1])<v1-m)continue;const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
   if(l.k=='powerline'){const sag=Math.min(16,len*.035),n=Math.max(6,Math.ceil(len/36));g.strokeStyle=l.o.c||'#222226';g.lineWidth=1.2;
    for(const off of l.n3?[-TWPOLE.arm,0,TWPOLE.arm]:[-TWPOLE.arm,TWPOLE.arm]){g.beginPath();for(let k=0;k<=n;k++){const u=k/n,q=pr(a[0]+(b[0]-a[0])*u+(l.N[i-1][0]*(1-u)+l.N[i][0]*u)*off,a[1]+(b[1]-a[1])*u+(l.N[i-1][1]*(1-u)+l.N[i][1]*u)*off,TWPOLE.h+2-sag*4*u*(1-u));k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.stroke()}}
   else{const sag=Math.min(9,len*.035),n=Math.max(4,Math.floor(len/13)),ux=(b[0]-a[0])/len,uy=(b[1]-a[1])/len,at=u=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,TWBH-sag*4*u*(1-u)];
    g.strokeStyle='#3a3d46';g.lineWidth=1;g.beginPath();for(let k=0;k<=n;k++){const p=at(k/n),q=pr(p[0],p[1],p[2]);k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.stroke();
    for(let k=1;k<n;k++){const p=at(k/n),A=pr(p[0]-ux*4,p[1]-uy*4,p[2]),B=pr(p[0]+ux*4,p[1]+uy*4,p[2]),C=pr(p[0],p[1],p[2]-9);g.fillStyle=l.o.c&&k%2?l.o.c:KMFLAG[(k+i)%KMFLAG.length];g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.lineTo(C[0],C[1]);g.closePath();g.fill()}}}}}
