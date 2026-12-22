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
// how many of each row's pixels are solid
function twSolid(s){const w=s.width,h=s.height,D=s.getContext('2d').getImageData(0,0,w,h).data,R=[];for(let y=0;y<h;y++){let n=0;for(let x=0;x<w;x++)if(D[(y*w+x)*4+3]>=170)n++;R.push(n)}return R}
// a thin plate with a picture on its front (+t) and, on its back, the same picture (rd: readable from behind too) or its outline in bk
function twPlate(K,tex,s0,s1,t,h0,h1,bk,rd){const{W3,V3}=K.Fr,w=tex.width,h=tex.height,bt=rd||!bk?tex:pvvMk(w,h,q=>{q.drawImage(tex,0,0);q.globalCompositeOperation='source-in';q.fillStyle=bk;q.fillRect(0,0,w,h)});
 K.F.push({P:[W3(s0,t+.5,h0),W3(s1,t+.5,h0),W3(s1,t+.5,h1),W3(s0,t+.5,h1)],n:V3(0,1,0),col:'rgba(0,0,0,0)',bare:1,tex,O:W3(s0,t+.5,h1),Ua:V3((s1-s0)/w,0,0),Va:[0,0,-(h1-h0)/h]});
 K.F.push({P:[W3(s1,t-.5,h0),W3(s0,t-.5,h0),W3(s0,t-.5,h1),W3(s1,t-.5,h1)],n:V3(0,-1,0),col:'rgba(0,0,0,0)',bare:1,tex:bt,O:rd?W3(s1,t-.5,h1):W3(s0,t-.5,h1),Ua:V3((rd?-1:1)*(s1-s0)/w,0,0),Va:[0,0,-(h1-h0)/h]});
 K.S.push({P:[W3(s0,t,h0),W3(s1,t,h0),W3(s1,t,h1),W3(s0,t,h1)]});K.hide([[s0,t-.5],[s1,t-.5],[s1,t+.5],[s0,t+.5]].map(p=>W3(p[0],p[1],0)),h0,h1);return K}
// a cone or a tapered round part about (cs, ct): r0 at h0 to r1 at h1 (r1 0: a point), n sides in the colours of C in turn
function twCone(K,cs,ct,r0,h0,r1,h1,n,C,a0=0){const{W3,V3}=K.Fr,P=(r,i,h)=>{const a=a0+i/n*Math.PI*2;return W3(cs+r*Math.cos(a),ct+r*Math.sin(a),h)},sl=Math.atan2(r0-r1,h1-h0),nx=Math.cos(sl),nz=Math.sin(sl);
 for(let i=0;i<n;i++){const m=a0+(i+.5)/n*Math.PI*2;K.F.push({P:r1>0?[P(r0,i,h0),P(r0,i+1,h0),P(r1,i+1,h1),P(r1,i,h1)]:[P(r0,i,h0),P(r0,i+1,h0),W3(cs,ct,h1)],n:V3(Math.cos(m)*nx,Math.sin(m)*nx,nz),col:C[i%C.length]})}
 if(r1>0)K.F.push({P:Array.from({length:n},(_,i)=>P(r1,i,h1)),n:[0,0,1],col:C[0]});K.S.push({P:Array.from({length:n},(_,i)=>P(r0,i,h0))});{const R=(r,h)=>Array.from({length:n},(_,i)=>P(r,i,h));K.hide(R(Math.max(r0,r1),0),h0,h1,R(r0,h0).concat(r1>0?R(r1,h1):[W3(cs,ct,h1)]))}return K}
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
function twBoard(v){const s=pvMSprite(v.o);if(!s)return null;const w=s.width,h=s.height,R=twRows(s),top=R.findIndex(r=>r);if(top<0)return null;let y1=top;const SL=twSolid(s);while(y1<h-1&&R[y1+1]&&SL[y1+1]>w*.5)y1++;   // (by how much of a row is solid: the row of the two legs is as wide as the board, and mostly air)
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
function twSignal(v){const K=pvpKit(v,0),PL='#3a3d46',HD='#22242a',YL='#e0b020',main=Math.abs(Math.round((+(v.o&&v.o.r)||0)/90))%2==1,L=main?70:48,H=128,tx=twLamps(main?2:0);
 twFoot(K,4.5,4).rod([0,0,4],[0,0,H+5],4,PL).box(-2.6,2.6,-2.6,2.6,H+5,H+7,PL,PL).rod([0,0,H],[L,0,H-1.5],2.8,PL).rod([0,0,H-20],[L*.42,0,H-1.5],1.4,PL);
 for(const s of main?[L-7,L-37]:[L-7]){K.rod([s,0,H-1.5],[s,0,H-5],1.2,PL);K.box(s-3.6,s+3.6,-2.8,2.8,H-27,H-5,YL,YL,{nt:tx}).box(s-4.2,s+4.2,-2.8,3.2,H-27.8,H-27,HD,HD)}
 K.box(-2.2,2.2,2,4.4,60,74,YL,YL,{pt:tx});   // the near side's head on the pole itself
 const M=K.done(H+7);M.ov=1;M.ovm=.5;return tpLit(M,K,(main?[L-7,L-37]:[L-7]).map(s=>[s,-3,H-(main?23:9),main?'#4af07a':'#ff4a3a',15]))}

// ---- a telephone pole (tpole): a wooden pole, its crossarm across the wires it carries (the nearest power line path through its
// foot gives the way; a pole on no line is a plain pole: the festival banners hang from those), insulators, a brace; some carry a
// transformer can. Drawn over the roofs (it stands in front of the houses it leans over), never see-through ----
function twLines(d){if(!d)return[];if(d._twl)return d._twl;const L=[];for(const o of d.paths||[]){if(o.p!='powerline'&&o.p!='bunting')continue;let P;try{P=cmPathSm(o)}catch(e){P=null}if(!P||P.length<2)continue;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}
  // at each point: the way across the line (the crossarm's), from the directions of the stretches meeting there
  const N=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[-dy/l,dx/l]});
  L.push({k:o.p,P,N,o,n3:o.o&&o.o.n=='3',bb:[x0-40,y0-40,x1+40,y1+40]})}return d._twl=L}
function twArm(x,y){for(const l of twLines(typeof PVMD!='undefined'?PVMD:null)){if(l.k!='powerline')continue;for(let i=0;i<l.P.length;i++)if(Math.abs(l.P[i][0]-x)<8&&Math.abs(l.P[i][1]-y)<8)return l.N[i]}return null}
const TWPOLE={h:140,arm:15};   // (Dec 21: 108 → 140, taller than the street lamps)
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
 for(const sg of[-1,1])for(const n of[1,-1]){const P=[W3(sg*3,-3.6,46),W3(sg*4,-3.6,61),W3(sg*19,-7,79),W3(sg*17,-6,50)];K.F.push({P:n>0?P:P.slice().reverse(),n:V3(sg*.2,n,0),col:n>0?'#b0b0ba':'#84848e'});if(n>0){K.S.push({P});K.hide([[3,-3.6],[19,-7],[17,-6]].map(p=>W3(sg*p[0],p[1],0)),46,79,P)}}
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

// ================= Phase 6 (Dec 13): the last pieces that were a picture stacked upward or a top view on a box =================
// a shape drawn in (u, height) pushed along the other ground axis from a0 to a1 (ax 's': u runs across, the shape runs along; ax 't':
// the other way): barriers, wedges, logs, gable roofs. col: its sides (a list goes round in turn), cap: its two ends
function twExtr(K,poly,a0,a1,col,cap,ax){const{W3,V3}=K.Fr,S=ax!='t',P=(a,q)=>S?W3(a,q[0],q[1]):W3(q[0],a,q[1]),n=poly.length;let A=0;for(let i=0;i<n;i++){const p=poly[i],q=poly[(i+1)%n];A+=p[0]*q[1]-q[0]*p[1]}const sg=A>0?1:-1;
 for(let i=0;i<n;i++){const p=poly[i],q=poly[(i+1)%n],du=q[0]-p[0],dh=q[1]-p[1],l=Math.hypot(du,dh)||1,nu=dh/l*sg*(S?1:-1),nh=-du/l*sg*(S?1:-1);K.F.push({P:[P(a0,p),P(a1,p),P(a1,q),P(a0,q)],n:S?V3(0,nu,nh):V3(nu,0,nh),col:Array.isArray(col)?col[i%col.length]:col})}
 for(const[a,d]of[[a0,-1],[a1,1]])K.F.push({P:poly.map(q=>P(a,q)),n:S?V3(d,0,0):V3(0,d,0),col:cap||(Array.isArray(col)?col[0]:col)});
 const hm=Math.max(...poly.map(q=>q[1])),u0=Math.min(...poly.map(q=>q[0])),u1=Math.max(...poly.map(q=>q[0]));K.S.push({P:[P(a0,[u0,hm]),P(a1,[u0,hm]),P(a1,[u1,hm]),P(a0,[u1,hm])]});K.hide([P(a0,[u0,0]),P(a1,[u0,0]),P(a1,[u1,0]),P(a0,[u1,0])],Math.min(...poly.map(q=>q[1])),hm,[a0,a1].flatMap(a=>poly.map(q=>P(a,q))));return K}
const twOct=(c,h,r)=>Array.from({length:8},(_,i)=>[c+Math.cos(i*Math.PI/4+Math.PI/8)*r,h+Math.sin(i*Math.PI/4+Math.PI/8)*r]);
// the solid part of a prop's own picture as a texture (from `top` rows down), with its main colour
function twFront(v,top){const s=pvMSprite(v.o);if(!s)return null;const[a0,a1,t0,b1]=pvOpq(s,0,s.height);if(a1<0)return null;const y0=t0+(top||0),w=a1-a0+1,h=b1+1-y0;if(h<2)return null;return{w,h,tex:pvvMk(w,h,q=>q.drawImage(s,a0,y0,w,h,0,0,w,h)),col:pvMCol(s)}}
// a cabinet-like piece: a case as wide as its picture, D deep and H high on its footprint, the picture on its front (and back with `both`)
function twCase(v,D,H,top,side,both){const f=twFront(v);if(!f)return null;const K=pvpKit(v,0);K.box(-f.w/2,f.w/2,-D,0,0,H,top||pcSh(f.col,.9),side||pcSh(f.col,.72),both?{pt:f.tex,nt:f.tex}:{pt:f.tex});return K.done(H)}
function twAltar(v){const K=pvpKit(v,0),G='#d8b040',tx=pvvMk(78,22,q=>{q.fillStyle='#f4f1e6';q.fillRect(0,0,78,22);q.fillStyle=G;q.fillRect(0,0,78,3);q.fillStyle='#8a1a2a';q.fillRect(33,3,12,19);q.fillStyle=G;q.fillRect(33,3,2,19);q.fillRect(43,3,2,19)});
 K.box(-39,39,-16,0,0,22,'#f4f1e6','#d8d4c8',{pt:tx}).box(-40,40,-17,1,22,23.5,G,'#b89030').box(-1.6,1.6,-9.5,-6.5,23.5,42,G,'#b89030').box(-6,6,-9.5,-6.5,33,36,G,'#b89030');
 for(const s of[-30,30])K.box(s-2,s+2,-10,-6,23.5,34,'#f4f1e6','#d8d4c8').box(s-.8,s+.8,-8.8,-7.2,34,37,'#ffd84a','#ff9a2a');return K.done(42)}
function twColumn(v){const K=pvpKit(v,0);K.box(-10,10,-10,0,0,6,'#e8e4d8','#c8c2b4').layer();K.cylAt(0,-5,6.5,6,80,'#f4f1e6','#d8d4c8',10).layer().box(-9,9,-10,0,80,86,'#f1ede2','#cfc8b8');return K.done(86)}
function twFount(v){const K=pvpKit(v,0);K.box(-5,5,-8,-1,0,14,'#9aa0a8','#7a8088').box(-7.5,7.5,-8,1,14,18,'#c8ccd4','#9aa0a8').box(-5,5,-6,-1,18,18.4,'#8ac8e8','#8ac8e8').rod([0,-6,18],[0,-3,21],1.2,'#8a9096');return K.done(21)}
function twHBed(v){const K=pvpKit(v,0),CH='#b8bcc4',tx=pvvMk(28,44,q=>{q.fillStyle='#9ad4e8';q.fillRect(0,0,28,44);q.fillStyle='#f4f6f8';q.fillRect(0,0,28,14);q.fillStyle='#e0e6ee';q.fillRect(4,3,20,8);q.fillStyle='#7ac0d8';q.fillRect(0,14,28,2)});
 for(const s of[-13,13])for(const t of[-42,-2])K.rod([s,t,0],[s,t,13],1.8,CH);K.box(-14,14,-44,0,13,19,'#9ad4e8','#d8dce4',{top:tx});
 for(const t of[-44.6,0])K.rod([-14,t,19],[-14,t,32],1.6,CH).rod([14,t,19],[14,t,32],1.6,CH).rod([-14,t,31],[14,t,31],1.6,CH);for(const s of[-14.6,14.6])K.rod([s,-36,25],[s,-12,25],1.2,CH);return K.done(32)}
function twLockers(v){const K=pvpKit(v,0),tx=pvvMk(40,58,q=>{q.fillStyle='#3f6a9a';q.fillRect(0,0,40,58);for(let i=0;i<4;i++){q.fillStyle='#2f5580';q.fillRect(i*10,0,1,58);q.fillStyle='#22405f';for(let k=0;k<3;k++)q.fillRect(i*10+3,5+k*3,5,1);q.fillStyle='#c8ccd4';q.fillRect(i*10+7,30,1.5,4)}});
 K.box(-20,20,-10,0,0,58,'#4a78a8','#2f5580',{pt:tx});return K.done(58)}
function twTDesk(v){const K=pvpKit(v,0),WD='#8a5a34',WK='#6a4426';for(const s of[-18,18])K.box(s-5,s+5,-11,-1,0,20,WD,WK);K.box(-12,12,-11,-9.5,6,20,WK,WK).layer().box(-23,23,-12,0,20,23,'#9a6a40',WK).box(-14,-4,-9,-3,23,23.6,'#f4f1e6','#d8d4c8').box(9,12.6,-7.5,-4,23,26.5,'#c8322a','#9a2620');return K.done(27)}
function twTires(v){const K=pvpKit(v,0);for(let i=0;i<4;i++){K.cylAt(0,-7,12.5,i*8.5,i*8.5+7.5,'#2a2c32','#1e2026',10);K.cylAt(0,-7,11,i*8.5+7.5,i*8.5+8.5,'#3a3d46','#16181c',10);K.layer()}K.cylAt(0,-7,5.5,34,34.3,'#0e0e12','#0e0e12',8);return K.done(35)}
function twTrophy(v){const f=twFront(v);if(!f)return null;const K=pvpKit(v,0),hw=f.w/2,k=Math.round(f.h*.72),gl=pvvMk(f.w,k,q=>{q.drawImage(f.tex,0,0,f.w,k,0,0,f.w,k)}),bs=pvvMk(f.w,f.h-k,q=>q.drawImage(f.tex,0,k,f.w,f.h-k,0,0,f.w,f.h-k));
 K.box(-hw,hw,-12,0,0,16,'#7a4a26','#5f3a1e',{pt:bs}).box(-hw,hw,-12,0,16,46,'rgba(200,228,240,.55)','rgba(170,205,222,.5)',{pt:gl}).box(-hw-1,hw+1,-13,1,46,48,'#7a4a26','#5f3a1e');return K.done(48)}
// the open grave: the pit (flat: it is a hole), boards along its sides, the heap of earth beside it with the shovel stuck in
function twGrave(v){const K=pvpKit(v,0);K.box(-34,-2,-50,-2,0,.4,'#16110c','#16110c');for(const[s0,s1,t0,t1]of[[-36,-34,-51,-1],[-2,0,-51,-1],[-36,0,-52,-50],[-36,0,-2,0]])K.box(s0,s1,t0,t1,0,2.2,'#5a4026','#4a3420');
 K.layer().cylAt(20,-26,17,0,5,'#6a4a2a','#5a3e24',9).layer().cylAt(19,-27,11.5,5,10,'#74522e','#5e4226',8).layer().cylAt(18,-28,6.5,10,14,'#7e5a34','#66482a',7).rod([22,-30,10],[26,-34,36],1.7,'#8a5f36').box(23.5,28.5,-35,-33.4,34,38,'#6a4a2a','#5a3e24');return K.done(38)}
// a booth: two bench seats with backs facing each other across a table (its colour from the prop's picture)
function twBooth(v){const f=twFront(v),C=twC(v.o,f?f.col:'#2a62c8'),D=pcSh(C,.7),K=pvpKit(v,0);for(const[t0,t1,bk]of[[-44,-32,-44],[-12,0,-2.5]]){K.box(-32,32,t0,t1,0,9,C,D).box(-32,32,bk,bk+2.5,9,25,pcSh(C,1.08),D)}
 K.rod([0,-22,0],[0,-22,15],3,'#6a6e78').layer().box(-22,22,-30,-14,15,17,'#f1ede2','#c8c2b4').box(-12,-7,-25,-20,17,19,'#c8322a','#9a2620').box(6,11,-24,-19,17,18.6,'#f2c83a','#c8a020');return K.done(25)}
function twBunk(v){const K=pvpKit(v,0),PL='#3a3d46',OL='#6a7450',OD='#4f5a3c';for(const s of[-19,19])for(const t of[-51,-1])K.rod([s,t,0],[s,t,48],2.4,PL);
 for(const h of[10,34]){K.box(-19,19,-51,-1,h,h+5,OL,OD).box(-15,15,-49,-39,h+5,h+7.5,'#eeeae0','#d0ccc0');K.layer()}K.rod([20.4,-20,0],[20.4,-20,39],1.4,PL).rod([20.4,-10,0],[20.4,-10,39],1.4,PL);for(const h of[8,18,28])K.rod([20.4,-20,h],[20.4,-10,h],1.2,PL);return K.done(48)}
// a planter bed: a wooden frame of soil with flowers standing in it
function twPlanterBed(v){const K=pvpKit(v,0),WD='#8a5f36',WK='#6a4426',C=['#f06a9a','#f2c83a','#b06ad8','#f4f1e6','#e8503a','#6aa8e8'];for(const[s0,s1,t0,t1]of[[-40,40,-14,-12.5],[-40,40,-1.5,0],[-40,-38.5,-12.5,-1.5],[38.5,40,-12.5,-1.5]])K.box(s0,s1,t0,t1,0,7,WD,WK);
 K.box(-38.5,38.5,-12.5,-1.5,0,5,'#3a2a1a','#3a2a1a');for(let i=0;i<10;i++){const s=-34+i*7.5,t=-7+(i%2?2.5:-2.5),hh=10+(i*7%4);K.rod([s,t,5],[s,t,hh],1,'#2f7d32').box(s-1.7,s+1.7,t-1.7,t+1.7,hh,hh+2.3,C[i%6],pcSh(C[i%6],.75))}return K.done(16)}
function twCafeTable(v){const K=pvpKit(v,0),WD=twC(v.o,'#b0763c'),WK=pcSh(WD,.7);K.cylAt(0,-10,5,0,1.2,'#3a3d46','#2a2c34',8);K.rod([0,-10,1],[0,-10,14],2,'#3a3d46');for(const s of[-18,18]){K.box(s-4,s+4,-14,-6,0,8,WD,WK);K.box(s+(s<0?-4:2.5),s+(s<0?-2.5:4),-14,-6,8,17,WD,WK)}K.layer().cylAt(0,-10,11,14,16,pcSh(WD,1.08),WK,10);return K.done(17)}
// a canoe: a pointed hull with a rim, two thwarts
function twCanoe(v){const K=pvpKit(v,0),{W3,V3}=K.Fr,C=twC(v.o,'#2a62c8'),D=pcSh(C,.7),L=52,N=8,hw=u=>6.5*Math.sqrt(Math.max(0,1-u*u)),pts=sg=>Array.from({length:N+1},(_,i)=>{const u=-1+2*i/N;return[u*L,-7+sg*hw(u)]});
 for(const sg of[-1,1]){const P=pts(sg);for(let i=0;i<N;i++)K.F.push({P:[W3(P[i][0],P[i][1],0),W3(P[i+1][0],P[i+1][1],0),W3(P[i+1][0],P[i+1][1],8),W3(P[i][0],P[i][1],8)],n:V3(0,sg,0),col:sg>0?C:D})}
 const top=pts(1).concat(pts(-1).reverse());K.F.push({P:top.map(q=>W3(q[0],q[1],2.2)),n:[0,0,1],col:'#2a1e16'});K.S.push({P:top.map(q=>W3(q[0],q[1],8))});K.layer().rod([-18,-12.5,7],[-18,-1.5,7],2,'#8a5f36',1).rod([18,-12.5,7],[18,-1.5,7],2,'#8a5f36',1);return K.done(8)}
// the merry-go-round: a low round deck in four colours, a hub, four handle rails
function twMerry(v){const K=pvpKit(v,0),{W3}=K.Fr,R=30,C=['#2a62c8','#3f9a4c','#d8322a','#f2c83a'];K.cyl(4,0,6,'#6a6e78','#4a4e58',8).layer();K.ring(0,R,6,8.5,'#8a8f98','#5a5e68',0,Math.PI*2,16);
 for(let q=0;q<4;q++)K.F.push({P:[W3(0,0,8.6)].concat(Array.from({length:5},(_,i)=>{const a=q*Math.PI/2+i*Math.PI/8;return W3(Math.cos(a)*(R-1),Math.sin(a)*(R-1),8.6)})),n:[0,0,1],col:C[q]});
 K.layer();K.rod([0,0,8.6],[0,0,24],2.2,'#c8ccd4');for(let q=0;q<4;q++){const a=q*Math.PI/2+Math.PI/4,x=Math.cos(a)*(R-5),y=Math.sin(a)*(R-5);K.rod([x,y,8.6],[x,y,22],1.4,'#c8ccd4').rod([x,y,22],[0,0,22],1.4,'#c8ccd4')}return K.done(24)}
// the church's steeple: a white tower with an arched louvre on each face, a slate spire, a gold cross
function twSteeple(v){const K=pvpKit(v,0),w=22,tx=pvvMk(44,96,q=>{q.fillStyle='#f1ede2';q.fillRect(0,0,44,96);q.fillStyle='#d8d2c4';q.fillRect(0,0,44,4);q.fillRect(0,60,44,3);q.fillStyle='#3a3d46';q.fillRect(15,22,14,32);q.beginPath();q.arc(22,22,7,Math.PI,0);q.fill();q.fillStyle='#5a5e68';for(let y=26;y<52;y+=4)q.fillRect(16,y,12,1.5);q.fillStyle='#e4dfd2';q.fillRect(0,92,44,4)});
 K.box(-w,w,-53,-9,0,96,'#e8e4d8','#d8d2c4',{pt:tx,nt:tx,end:tx}).box(-w-2,w+2,-55,-7,96,99,'#f1ede2','#cfc8b8').layer();twCone(K,0,-31,w+2,99,0,150,4,['#4a4e5a','#3c404c','#30343e','#3c404c'],Math.PI/4);
 K.box(-1.4,1.4,-32.4,-29.6,149,168,'#d8b040','#b89030').box(-6,6,-32.4,-29.6,158,161,'#d8b040','#b89030');return K.done(168)}
// railway stock: wheel trucks under a body (bc: its own colours and side picture)
function twTrucks(K,L,W){for(const s of[-L/2+26,L/2-26])K.box(s-18,s+18,-W/2+2,W/2-2,0,9,'#22242a','#16181c');K.box(-L/2+4,L/2-4,-W/2+6,W/2-6,6,10,'#2a2c34','#1e2026');return K.layer()}
function twBoxcar(v){const o=v.o,f=twFront(v),C=twC(o,f?f.col:'#7a3a2a'),D=pcSh(C,.72),L=196,W=36,K=pvpKit({x:v.x,y:v.y,a:v.a},0),{W3}=K.Fr,T=-20,side=pvvMk(L,46,q=>{q.fillStyle=D;q.fillRect(0,0,L,46);q.fillStyle=pcSh(C,.6);for(let x=6;x<L;x+=12)q.fillRect(x,0,1.5,46);q.fillStyle=C;q.fillRect(L/2-22,3,44,40);q.fillStyle=pcSh(C,.5);q.fillRect(L/2-22,3,44,1.5);q.fillRect(L/2-.8,3,1.6,40);q.fillStyle='#d8322a';q.fillRect(0,30,L,4)}),
  roof=pvvMk(W,L,q=>{q.fillStyle=pcSh(C,1.12);q.fillRect(0,0,W,L);q.fillStyle=pcSh(C,.9);for(let y=8;y<L;y+=14)q.fillRect(0,y,W,1.5);q.fillStyle='#8a8f98';q.fillRect(W/2-4,0,8,L)});
 const K2=pvpKit({x:K.Fr.W3(0,T,0)[0],y:K.Fr.W3(0,T,0)[1],a:v.a},0);twTrucks(K2,L,W);K2.box(-L/2,L/2,-W/2,W/2,10,56,C,D,{top:roof,pt:side,nt:side});K2.box(-L/2-5,-L/2,-2,2,12,16,'#3a3d46','#2a2c34').box(L/2,L/2+5,-2,2,12,16,'#3a3d46','#2a2c34');return K2.done(56)}
function twLoco(v){const Y='#e8b820',YD='#b89018',BK='#22242a',L=210,W=38,K0=pvpKit(v,0),p=K0.Fr.W3(0,-21,0),K=pvpKit({x:p[0],y:p[1],a:v.a},0),hood=pvvMk(128,24,q=>{q.fillStyle=YD;q.fillRect(0,0,128,24);q.fillStyle='#8a6a10';for(let x=6;x<128;x+=10)q.fillRect(x,4,6,14);q.fillStyle=BK;q.fillRect(0,20,128,4)}),
  cab=pvvMk(40,34,q=>{q.fillStyle=YD;q.fillRect(0,0,40,34);q.fillStyle='#1c2a3a';q.fillRect(5,4,30,11);q.fillStyle='#8ab8d8';q.fillRect(6,5,13,9);q.fillRect(21,5,13,9);q.fillStyle=BK;q.fillRect(0,30,40,4)});
 twTrucks(K,L,W);K.box(-L/2,L/2,-W/2,W/2,10,15,BK,'#16181c').layer().box(-L/2+8,L/2-70,-13,13,15,39,Y,YD,{pt:hood,nt:hood}).box(L/2-70,L/2-30,-W/2+1,W/2-1,15,49,Y,YD,{pt:cab,nt:cab}).box(L/2-30,L/2-6,-12,12,15,34,Y,YD);
 for(const t of[-W/2+.6,W/2-.6])K.rod([-L/2+6,t,24],[L/2-72,t,24],1,'#c8ccd4');K.layer();for(const s of[-60,-30,0])K.cylAt(s,0,4,39,43,'#3a3d46','#2a2c34',8);K.box(L/2-72,L/2-28,-W/2,W/2,49,51,'#f1ede2','#c8c2b4').box(L/2-4,L/2+4,-6,6,10,16,'#3a3d46','#2a2c34');return K.done(51)}
function twPump(v){const f=twFront(v);if(!f)return null;const K=pvpKit(v,0),C=twC(v.o,f.col||'#d8322a'),hw=f.w/2-2;K.box(-hw-1,hw+1,-12,0,0,5,'#4a4e58','#3a3d46').box(-hw,hw,-10.5,-1.5,5,46,C,pcSh(C,.72),{pt:f.tex,nt:f.tex}).box(-hw-.5,hw+.5,-11,-1,46,50,'#f4f4f0','#c8c8c0');
 K.rod([hw+1,-6,34],[hw+3.5,-6,14],1.3,'#16181c').box(hw+.6,hw+3.4,-7.4,-4.6,30,37,'#2a2c34','#1e2026');return K.done(50)}
function twDoghouse(v){const K=pvpKit(v,0),TN='#d8c098',TD='#b8a078',RF='#a8402a',dr=pvvMk(28,16,q=>{q.fillStyle=TN;q.fillRect(0,0,28,16);q.fillStyle='#2a1e16';q.fillRect(9,5,10,11);q.beginPath();q.arc(14,6,5,Math.PI,0);q.fill()});
 K.box(-14,14,-22,0,0,16,TN,TD,{pt:dr}).layer();twExtr(K,[[-16,15],[16,15],[0,29]],-25,3,[pcSh(RF,.8),RF,pcSh(RF,1.1)],TN,'t');return K.done(29)}
function twJack(v){const K=pvpKit(v,0),O='#f08a1c',D='#c86a10';K.cylAt(0,-4,7.5,0,10.5,O,D,8).cylAt(0,-4,4.6,10.5,12,'#f49a2c',O,8).box(-.9,.9,-4.9,-3.1,12,14.6,'#4a6a2a','#3a5420');
 for(const s of[-3.4,1.2])K.box(s,s+2.2,2.9,3.6,5.8,8.6,'#ffd84a','#ffd84a');K.box(-3.2,3.2,2.9,3.6,2.4,4.2,'#ffd84a','#ffd84a');return K.done(15)}
function twLogs(v){const K=pvpKit(v,0),B=['#8a5a34','#7a4e2c','#6a4426'],E='#d8a868';[[-16,7],[0,7],[16,7],[-8,19.5],[8,19.5],[0,32]].forEach(([c,h],i)=>{twExtr(K,twOct(c,h,7.4),-20,0,B,E,'t');const{W3,V3}=K.Fr;K.F.push({P:twOct(c,h,3.6).map(q=>W3(q[0],.15,q[1])),n:V3(0,1,0),col:'#b88448'});if(i==2||i==4)K.layer()});return K.done(40)}
function twTub(v){const K=pvpKit(v,0),Wt='#f4f6f8',WS='#c8ccd4';for(const s of[-22,22])for(const t of[-22,-3])K.box(s-2,s+2,t-2,t+2,0,3,'#d8b040','#b89030');for(const[s0,s1,t0,t1]of[[-26,26,-25,-22.5],[-26,26,-2.5,0],[-26,-23.5,-22.5,-2.5],[23.5,26,-22.5,-2.5]])K.box(s0,s1,t0,t1,3,18,Wt,WS);
 K.box(-23.5,23.5,-22.5,-2.5,3,13,'#7ab8b0','#7ab8b0').rod([21,-12.5,18],[21,-12.5,24],1.6,'#c8ccd4').rod([21,-12.5,24],[17,-12.5,23],1.6,'#c8ccd4');return K.done(24)}
function twJersey(v){const K=pvpKit(v,0),C='#b8b4a8';twExtr(K,[[-10,0],[0,0],[-1,5],[-3.2,9],[-3.6,19],[-6.4,19],[-6.8,9],[-9,5]],-29,29,['#8a867c',pcSh(C,1.02),C,C,'#d0ccc0',pcSh(C,.74),pcSh(C,.74),pcSh(C,.7)],'#a8a498','s');return K.done(19)}
function twTrash(v){const K=pvpKit(v,0),G=twC(v.o,'#3f8a4c');K.cylAt(0,-4,6,0,16.5,pcSh(G,.6),G,8).layer().cylAt(0,-4,6.9,16.5,18.5,'#2a2c34','#1e2026',8);return K.done(18.5)}
function twPiano(v){const K=pvpKit(v,0),WD='#4a2e1e',WK='#38220f',keys=pvvMk(54,6,q=>{q.fillStyle='#f4f1e6';q.fillRect(0,0,54,6);q.fillStyle='#16110c';for(let x=2;x<54;x+=4)if((x/4|0)%7!=2&&(x/4|0)%7!=6)q.fillRect(x,0,2,3.6)});
 for(const s of[-27,27])K.box(s-2,s+2,-8,0,0,20,WK,WK);K.box(-29,29,-17,-7,0,42,WD,WK).box(-29,29,-7,0,20,22.5,'#f4f1e6',WK,{top:keys}).box(-29,29,-18,-6,42,44,pcSh(WD,1.15),WK);return K.done(44)}
function twSeats(v){const f=twFront(v),C=twC(v.o,f?f.col:'#a82a2a'),D=pcSh(C,.68),K=pvpKit(v,0);for(let i=0;i<6;i++){const s=-55+i*22;K.box(s-9,s+9,-12,0,6,10,C,D).box(s-9,s+9,-14,-11,10,25,pcSh(C,1.08),D).box(s-11,s-9,-13,0,0,15,'#2a2c34','#1e2026');if(i==5)K.box(s+9,s+11,-13,0,0,15,'#2a2c34','#1e2026')}return K.done(25)}
function twDumpster(v){const K=pvpKit(v,0),G=twC(v.o,'#2f6a3a'),D=pcSh(G,.72),sd=pvvMk(58,24,q=>{q.fillStyle=D;q.fillRect(0,0,58,24);q.fillStyle=pcSh(G,.55);for(const x of[10,28,46])q.fillRect(x,2,2,20);q.fillStyle='#8a5a34';q.fillRect(8,8,9,6);q.fillRect(38,13,9,5)});
 for(const s of[-24,24])K.box(s-3,s+3,-20,-2,0,4,'#16181c','#16181c');K.box(-29,29,-22,0,4,28,G,D,{pt:sd,nt:sd}).box(-32,-29,-14,-8,14,19,D,D).box(29,32,-14,-8,14,19,D,D).layer();twExtr(K,[[-23,28],[1,28],[1,29.5],[-23,33]],-30,30,['#16181c','#2a2c34','#3a3d46','#2a2c34'],'#22242a','s');return K.done(33)}
function twNewsbox(v){const K=pvpKit(v,0),C=twC(v.o,'#c8322a'),D=pcSh(C,.72),fr=pvvMk(12,16,q=>{q.fillStyle=C;q.fillRect(0,0,12,16);q.fillStyle='#f4f1e6';q.fillRect(2,2,8,8);q.fillStyle='#3a3d46';q.fillRect(3,4,6,1);q.fillRect(3,6.5,4,1);q.fillStyle='#16181c';q.fillRect(4,12,4,1.5)});
 K.box(-2,2,-5,-1,0,6,'#3a3d46','#2a2c34').box(-6,6,-7,1,6,24,C,D,{pt:fr});return K.done(24)}
function twCooler(v){const K=pvpKit(v,0),fr=pvvMk(20,24,q=>{q.fillStyle='#9aa0a8';q.fillRect(0,0,20,24);q.fillStyle='#3a6ab0';q.fillRect(3,3,14,5);q.fillStyle='#7a8088';q.fillRect(3,12,14,9)});K.box(-10,10,-10,0,0,26,'#b8bcc4','#8a9098',{pt:fr}).box(-11,11,-11,1,26,29,'#c8ccd4','#9aa0a8').box(-7,7,-8,-2,29,29.4,'#8ac8e8','#8ac8e8').rod([5,-5,29],[2,-5,32],1.2,'#8a9096');return K.done(32)}
// the florist's stand: two steps of buckets, a row of blooms in each
function twFlowerStand(v){const K=pvpKit(v,0),C=['#f06a9a','#f2c83a','#f4f1e6','#b06ad8','#f08a1c','#d8322a','#f06a9a','#b06ad8','#f08a1c','#d8322a','#f06a9a','#f2c83a','#f4f1e6','#b06ad8'];K.box(-32,32,-14,-7,0,18,'#3a5a44','#2c4634').box(-32,32,-7,0,0,9,'#3a5a44','#2c4634');
 for(let r=0;r<2;r++)for(let i=0;i<7;i++){const s=-27+i*9,t=r?-3.5:-10.5,b=r?9:18,c=C[r*7+i];K.cylAt(s,t,3.6,b,b+4,'#8a9098','#6a7078',6);K.cylAt(s,t,4.2,b+6,b+10,c,pcSh(c,.74),7)}return K.done(28)}
function twBags(v){const K=pvpKit(v,0),G='#4a4e58',D='#34373f';K.cylAt(-5,-4,7,0,5.5,G,D,7).cylAt(6,-4,6.5,0,5,pcSh(G,1.1),D,7).layer().cylAt(0,-5,6,5,10,pcSh(G,1.2),D,7).box(-1.4,1.4,-6.4,-3.6,10,12,D,D);return K.done(12)}
function twSoil(v){const K=pvpKit(v,0),C=['#3f7a3a','#7a5230'];for(let l=0;l<3;l++){for(let i=0;i<2;i++){const s=-13.5+i*27+(l%2?0:0),c=C[(l+i)%2];K.box(s-13,s+13,-16+(l%2?1:0),(l%2?1:0)-0,l*7,l*7+6.5,c,pcSh(c,.72)).box(s-7,s+7,-10,-6,l*7+6.5,l*7+6.9,'#f1e8c8','#f1e8c8')}K.layer()}return K.done(21)}
function twGRound(v){const K=pvpKit(v,0),tx=pvvMk(14,22,q=>{q.fillStyle=TWST;q.fillRect(0,0,14,22);q.fillStyle='#5e5e68';q.fillRect(5.5,5,3,7);q.fillRect(4,7,6,2)});K.box(-9,9,-7,0,0,3,'#8a8a94',TWSD).box(-7,7,-5.5,-1.5,3,25,TWST,TWSD,{pt:tx}).box(-5.5,5.5,-5.5,-1.5,25,28,TWST,TWSD).box(-3.5,3.5,-5.5,-1.5,28,30,'#a8a8b2',TWSD);return K.done(30)}
function twGSlab(v){const K=pvpKit(v,0),{W3,V3}=K.Fr;twExtr(K,[[-8,0],[0,0],[0,5],[-8,12]],-12,12,['#74747e','#8a8a94','#a4a4ae',TWSD],TWSD,'s');for(const[h,l]of[[9.6,8],[7.6,6]])K.F.push({P:[W3(-l,-4.6+(9.6-h)*.4,h+.1),W3(l,-4.6+(9.6-h)*.4,h+.1),W3(l,-4+(9.6-h)*.4,h-.4),W3(-l,-4+(9.6-h)*.4,h-.4)],n:V3(0,.5,.86),col:'#5e5e68'});return K.done(12)}

// ---- fences, hedges and sandbag lines standing up (Phase 6): on a town map these paths go the way of the wood rail fence
// (perspective-props.js pvFenceAdd queues them, pvFenceDraw draws them in cached stretches; here is what each stretch looks like).
// TWF: kind → {H: its height, st: post spacing, w: default thickness for the solid ones} ----
const TWF={picket:{H:24,st:36},chain:{H:42,st:48},iron:{H:38,st:40},hedge:{H:22,w:18,solid:1},sandbags:{H:17,w:14,solid:1}};
function twFenceAdd(g,o){if(!PVPQ||!o||!TWF[o.p]||!twOn())return 0;let P=null;try{P=cmPathSm(o)}catch(e){}if(!P||P.length<2)return 0;const T=TWF[o.p];try{cmLine(g,cmOffset(P,3),T.solid?(o.w||T.w):3,'rgba(0,0,0,.2)','butt')}catch(e){}
 const posts=[];if(T.st)cmAlong(P,T.st,(x,y)=>posts.push([x,y]),0);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of P){x0=Math.min(x0,q[0]);y0=Math.min(y0,q[1]);x1=Math.max(x1,q[0]);y1=Math.max(y1,q[1])}const m=T.solid?(o.w||T.w)/2+2:2;
 (PVFQ=PVFQ||[]).push({P,K:pcK(cmCol(o.c,'#7a5232')),posts,bb:[x0-m,y0-m,x1+m,y1+m],tw:o.p,H:T.H,o});return 1}
function twFenceBit(f,h,g,c,pr){const T=TWF[f.tw],P=h.P,H=T.H,o=f.o,poly=(Q,col)=>{g.fillStyle=col;g.beginPath();Q.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill()},ln=(A,B,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.stroke()};
 for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L;let nx=-uy,ny=ux;if((c.x-a[0])*nx+(c.y-a[1])*ny<0){nx=-nx;ny=-ny}const lit=pvLit(nx,ny),at=(s,hh,off)=>pr(a[0]+ux*s+nx*(off||0),a[1]+uy*s+ny*(off||0),hh);
  if(f.tw=='picket'){const C=cmCol(o.c,'#f8f6ee'),D=pvSh(pcSh(C,.86),lit),F=pvSh(C,lit);for(const hh of[7,17])poly([at(0,hh),at(L,hh),at(L,hh+2.4),at(0,hh+2.4)],D);
   for(let s=1.5;s<L-1;s+=6){poly([at(s,2),at(s+4,2),at(s+4,H-4),at(s+2,H-1),at(s,H-4)],'#16111c');poly([at(s+.5,2.5),at(s+3.5,2.5),at(s+3.5,H-4.3),at(s+2,H-2),at(s+.5,H-4.3)],F)}}
  else if(f.tw=='chain'){poly([at(0,0),at(L,0),at(L,H-2),at(0,H-2)],'rgba(150,160,172,.2)');g.save();g.beginPath();const Q=[at(0,0),at(L,0),at(L,H-2),at(0,H-2)];Q.forEach((q,k)=>k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.clip();
   for(let s=-H;s<L+H;s+=7){ln(at(s,0),at(s+H,H),.6,'rgba(190,198,208,.55)');ln(at(s,0),at(s-H,H),.6,'rgba(190,198,208,.55)')}g.restore();ln(at(0,H-2),at(L,H-2),1.6,'#9aa2ac');ln(at(0,1),at(L,1),1,'#7a828c')}
  else if(f.tw=='iron'){const C='#1e1e24';for(let s=3;s<L-1;s+=6){ln(at(s,2),at(s,H-6),1.4,C);const t=at(s,H-3);g.fillStyle=C;g.fillRect(t[0]-1.2,t[1]-1.2,2.4,2.4)}ln(at(0,5),at(L,5),2,C);ln(at(0,H-8),at(L,H-8),2,C)}
  else{const w=(o.w||T.w)/2,hedge=f.tw=='hedge',C=hedge?cmCol(o.c,'#3f8a3a'):'#c0ab7c',q=(s,hh,sg)=>pr(a[0]+ux*s+nx*w*sg,a[1]+uy*s+ny*w*sg,hh),ends=[[0,-1],[L,1]];
   for(const[s,d]of ends)if((c.x-(a[0]+ux*s))*ux*d+(c.y-(a[1]+uy*s))*uy*d>0)poly([q(s,0,1),q(s,0,-1),q(s,H,-1),q(s,H,1)],pvSh(pcSh(C,.7),pvLit(ux*d,uy*d)));
   if(hedge){poly([q(0,0,1),q(L,0,1),q(L,H,1),q(0,H,1)],pvSh(pcSh(C,.78),lit));poly([q(0,H,1),q(L,H,1),q(L,H,-1),q(0,H,-1)],C);g.fillStyle=pcSh(C,1.18);for(let s=3;s<L-2;s+=5){const t=q(s,H,((s*7)%9-4)/5);g.fillRect(t[0]-1,t[1]-1,2.2,2.2)}
    g.fillStyle=pcSh(C,.6);for(let s=5;s<L-2;s+=7){const t=q(s,4+(s*5)%(H-8),1);g.fillRect(t[0]-1,t[1]-1,2,2)}}
   else{const B=['#c8b488','#b8a070','#d0bc90'];for(let l=0;l<3;l++){const h0=l*H/3,h1=(l+1)*H/3;for(let s=(l%2?-9:0);s<L;s+=18){const s0=Math.max(0,s),s1=Math.min(L,s+18);if(s1-s0<2)continue;poly([q(s0,h0,1),q(s1,h0,1),q(s1,h1,1),q(s0,h1,1)],'#5a4a30');poly([q(s0+.6,h0+.5,1),q(s1-.6,h0+.5,1),q(s1-.6,h1-.3,1),q(s0+.6,h1-.3,1)],pvSh(B[(l+Math.floor(s/18)+9)%3],lit))}}
    poly([q(0,H,1),q(L,H,1),q(L,H,-1),q(0,H,-1)],'#5a4a30');for(let s=0;s<L;s+=18){const s1=Math.min(L,s+18);poly([q(s+.7,H,.86),q(s1-.7,H,.86),q(s1-.7,H,-.86),q(s+.7,H,-.86)],B[(Math.floor(s/18))%3])}}}}
 if(T.st)for(const[x,y]of h.posts){const C=f.tw=='picket'?cmCol(o.c,'#f8f6ee'):f.tw=='chain'?'#8a929c':'#1e1e24',w=f.tw=='iron'?1.6:f.tw=='chain'?1.5:2.4,hh=f.tw=='chain'?H:H+2,d0=c.x-x,d1=c.y-y,l=Math.hypot(d0,d1)||1,px=-d1/l*w,py=d0/l*w;
   poly([pr(x-px,y-py,0),pr(x+px,y+py,0),pr(x+px,y+py,hh),pr(x-px,y-py,hh)],'#16111c');poly([pr(x-px*.7,y-py*.7,.5),pr(x+px*.7,y+py*.7,.5),pr(x+px*.7,y+py*.7,hh-.5),pr(x-px*.7,y-py*.7,hh-.5)],C);if(f.tw=='iron'){const t=pr(x,y,hh+2);g.fillStyle=C;g.fillRect(t[0]-2,t[1]-2,4,4)}}}

// ---- the table: kind → [builder, d]. A kind that already stands some other way elsewhere keeps that off these maps ----
const TWP={stopsign:[v=>twSign(v),0],streetsign:[v=>twSign(v),0],schoolx:[v=>twSign(v),0],pricesign:[v=>twSign(v,{d:8,pc:'#5a5e68',pw:24}),0],signboard:[twBoard,0],rrxing:[v=>twRR(v,1),0],rrxing2:[v=>twRR(v,-1),0],
 tlight:[twSignal,0],tpole:[twPole,0],stbanner:[twBanner,0],gazebo:[twGazebo,36],tramp:[twTramp,30],umb:[twUmb,8],wtower:[twTower,30],scare:[twScare,2],mail:[twMail,2],hydrant:[twHydrant,4],flagpole:[twFlagpole,3],
 wheelb:[twBarrow,8],shovel:[twShovel,1],bucket:[twBucket,5],dirtpile:[twDirt,16],flamp:[twFlamp,4],campring:[twPit,22],flower:[twFlower,3],cross:[v=>twGCross(v,1),3],g_cross:[v=>twGCross(v),4],g_obelisk:[twObelisk,8],
 g_wide:[twGWide,5],bigang:[twAngel,10],hay:[twHay,8],pumpkins:[twPumpkins,10],fbooth:[twStall,9],bstop:[twBusStop,6],bench:[twBench,5],table:[twTable,7],stool:[twStool,5],pew:[twPew,7],bchair:[twBChair,8],
 candle:[twCandle,2],cdl:[twCandelabra,3],stanch:[twStanch,2],ivp:[twIV,3],dtterm:[twTerm,4],marquee:[twMarquee,0],bookshelf:[twShelf,0],
 altar:[twAltar,0],column:[twColumn,0],fount:[twFount,0],hbed:[twHBed,0],kfridge2:[v=>twCase(v,28,62),0],kpantry:[v=>twCase(v,14,64),0],lockerx:[twLockers,0],tdesk:[twTDesk,0],tirestack:[twTires,0],trophy:[twTrophy,0],vending:[v=>twCase(v,12,56),0],
 opengrave:[twGrave,0],rbooth:[twBooth,0],bunk:[twBunk,0],fbed:[twPlanterBed,0],ktable_s:[twCafeTable,0],canoe:[twCanoe,0],merry:[twMerry,22],steeple:[twSteeple,0],boxcar:[twBoxcar,0],loco:[twLoco,0],pump:[twPump,0],doghouse:[twDoghouse,0],jack:[twJack,0],
 propane:[v=>twCase(v,16,48,null,null,1),0],logpile:[twLogs,0],tub:[twTub,0],jersey:[twJersey,0],trash:[twTrash,0],piano:[twPiano,0],tseats:[twSeats,0],dumpster:[twDumpster,0],newsb:[twNewsbox,0],fountd:[twCooler,0],flowers:[twFlowerStand,0],bags:[twBags,0],soilbags:[twSoil,0],g_round:[twGRound,0],g_slab:[twGSlab,0]};
// is this prop one of the town models on this map (so its old flat or overhead drawing is left out)
function twTakes(o,d){return !!(o&&TWP[o.k]&&twOn(d))}
for(const k in TWP){const[fn,d]=TWP[k],old=PVVP[k];
 if(old){const m0=old.m;old.m=v=>{if(twOn()){let M=null;try{M=fn(d?Object.assign({},v,{x:v.x+d*Math.sin(v.a),y:v.y-d*Math.cos(v.a)}):v)}catch(e){M=null}if(M)return M}return m0(v)}}
 else PVVP[k]={m:v=>{let M=null;try{M=fn(v)}catch(e){M=null}return M},d,opt:TWN}}

// ---- the lines overhead: power lines between the poles' insulators and bunting between the lamp posts' tops, hanging in the view
// with a sag, drawn after the roofs and the overhead pieces. (The map's old drawing of them, a fixed step up the screen, is left
// out on these maps: kit-mainst.js kmTopItems.) ----
const TWBH=97;   // (Dec 21: 55 → 97, under the street lamps' lanterns: world/tall-pieces.js)
function twOver(V,g,c,Z,pr,v0,v1,v2,v3){const d=typeof PVMD!='undefined'?PVMD:null;if(!twOn(d))return;const m=140;
 for(const l of twLines(d)){if(l.bb[0]>v2+m||l.bb[2]<v0-m||l.bb[1]>v3+m||l.bb[3]<v1-m)continue;const P=l.P;
  for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if(Math.min(a[0],b[0])>v2+m||Math.max(a[0],b[0])<v0-m||Math.min(a[1],b[1])>v3+m||Math.max(a[1],b[1])<v1-m)continue;const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
   if(l.k=='powerline'){const sag=Math.min(16,len*.035),n=Math.max(6,Math.ceil(len/36));g.strokeStyle=l.o.c||'#222226';g.lineWidth=1.2;
    for(const off of l.n3?[-TWPOLE.arm,0,TWPOLE.arm]:[-TWPOLE.arm,TWPOLE.arm]){g.beginPath();for(let k=0;k<=n;k++){const u=k/n,q=pr(a[0]+(b[0]-a[0])*u+(l.N[i-1][0]*(1-u)+l.N[i][0]*u)*off,a[1]+(b[1]-a[1])*u+(l.N[i-1][1]*(1-u)+l.N[i][1]*u)*off,TWPOLE.h+2-sag*4*u*(1-u));k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.stroke()}}
   else{const sag=Math.min(9,len*.035),n=Math.max(4,Math.floor(len/13)),ux=(b[0]-a[0])/len,uy=(b[1]-a[1])/len,at=u=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,TWBH-sag*4*u*(1-u)];
    g.strokeStyle='#3a3d46';g.lineWidth=1;g.beginPath();for(let k=0;k<=n;k++){const p=at(k/n),q=pr(p[0],p[1],p[2]);k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.stroke();
    for(let k=1;k<n;k++){const p=at(k/n),A=pr(p[0]-ux*4,p[1]-uy*4,p[2]),B=pr(p[0]+ux*4,p[1]+uy*4,p[2]),C=pr(p[0],p[1],p[2]-9);g.fillStyle=l.o.c&&k%2?l.o.c:KMFLAG[(k+i)%KMFLAG.length];g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.lineTo(C[0],C[1]);g.closePath();g.fill()}}}}}
