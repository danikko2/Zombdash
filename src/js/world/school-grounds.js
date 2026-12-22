//# world/school-grounds.js — the School's grounds, polish pass V2 (Dec 12): 3D pieces for the entrance portico, the playground, the
//# pavilion and the field, each a library prop through spReg (school-pieces.js): the brick portico pillar (bpillar3), the big play
//# structure (pgym3), the seesaw (seesaw3), the small soccer goal (sgoal3), the pavilion post (ppost3); and the playground sand's
//# timber border (the sandlot area's 'edge' option). The portico's canopy and the pavilion's roof are roof features
//# (perspective-flatroof.js, perspective.js): they lift for anyone under them.

// a child kit turned by a (radians) and set at (s, t) on K's frame: its parts join K's current layer (slides, ladders at an angle)
function sgSub(K,v,s,t,a,L){const p=K.Fr.W3(s,t,0);return pvpKit({x:p[0],y:p[1],a:v.a+a},L)}
function sgJoin(K,C){K.F.push(...C.F);K.S.push(...C.S);K.BX.push(...C.BX);K.RX.push(...C.RX);K.HX.push(...C.HX);return K}
const SGBK='#9a5038',sgBrick=(w,h)=>spTx(w,h,(q,W_,H_)=>{spR(q,SGBK,0,0,W_,H_);q.fillStyle='rgba(226,212,196,.32)';for(let y=3,r=0;y<H_;y+=3,r++){q.fillRect(0,y,W_,.6);for(let x=(r%2)*4;x<W_;x+=8)q.fillRect(x,y-3,.6,3)}
 for(let i=0;i<W_*H_/40;i++){const x=(i*37)%W_,y=(i*53)%H_;q.fillStyle=i%3?'rgba(60,24,14,.12)':'rgba(255,220,200,.08)';q.fillRect(x,y,3,2)}});

// ---- the entrance portico's brick pillar (bpillar3): a stone plinth, brick up to the canopy's underside (64), a stone cap ----
function sgPillar(v){const K=pvpKit(v,0),H=64;
 K.box(-15,15,-15,15,0,6,'#c8c2b6','#a8a296').layer().box(-13,13,-13,13,6,H-5,SGBK,SGBK,{long:sgBrick(26,H-11),end:sgBrick(26,H-11)})
  .layer().box(-15,15,-15,15,H-5,H,'#d8cfc4','#b8b0a4');return K.done(H)}

// ---- the big play structure (pgym3): two towers with peaked roofs (the east one higher), steps up to the west one, a chain bridge
// between them, monkey bars off the east tower to an end frame, a rope net up the east tower's north side, a blue climbing wall up the
// west tower's side and a red one with holds up its north, a long yellow slide off the east one to the south; rails round the decks, play panels
// on them. (Dec 21: it was one model whose faces were sorted all together, so the bridge, the bars and the red wall came out through the roofs. Now each
// part is its own piece, side by side with a plane between them, so depth-order.js dpOrder puts them in the right order from every side; inside
// a tower the layers go up: legs, deck, rails, roof.) ----
function sgGym(v){const BL='#3a6fb5',RD='#d83a3a',RDk='#a82a2a',YL='#e8b030',YD='#c08a24',GR='#3f9a48',GRd='#2f6a32',RG='#d0d4dc',RP='#c87a2a',WP='#9a6a3e',WD='#6a4a2a',HO=['#f0c02e','#3fae4a','#e8e4d8','#3a7ae0'],TW=24,parts=[];
 // one part: fn fills its kit; H its height. Its pushed-out bodies (slabs) are kept with it, for who is hidden behind it
 const part=(H,fn)=>{const n0=typeof PVVX!='undefined'&&PVVX?PVVX.length:-1,K=pvpKit(v,240);fn(K);const M=K.done(H);if(n0>=0)M.EX=PVVX.splice(n0);parts.push(M);return M};
 // a tower s0..s1: legs, a deck at h, short rails, a peaked roof from top up
 const tower=(s0,s1,h,top,col,cd,rails)=>part(top+16,K=>{for(const s of[s0,s1])for(const t of[-TW,TW])K.rod([s,t,0],[s,t,h],4.4,BL);
  K.layer().box(s0-1,s1+1,-TW-1,TW+1,h-4,h,RD,RDk).layer();
  for(const[a,b]of rails){K.rod([...a,h+13],[...b,h+13],2,RG).rod([...b,h],[...b,h+13],1.6,RG);const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/4));for(let i=1;i<n;i++){const k=i/n,p=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];K.rod([...p,h],[...p,h+13],1,RG)}}
  for(const s of[s0,s1])for(const t of[-TW,TW])K.rod([s,t,h],[s,t,top],4.4,BL);K.layer();
  // the roof: two slopes, its ridge along the towers' line, and its two gable ends
  const {W3,V3}=K.Fr,e=TW+5,a=s0-2,b=s1+2,rh=top+16,hyp=Math.hypot(e,16),q=(s,t,z)=>W3(s,t,z);
  K.F.push({P:[q(a,-e,top-2.5),q(b,-e,top-2.5),q(b,-e,top),q(a,-e,top)],n:V3(0,-1,0),col:cd},{P:[q(a,e,top-2.5),q(b,e,top-2.5),q(b,e,top),q(a,e,top)],n:V3(0,1,0),col:cd});
  for(const[s,d]of[[a,-1],[b,1]])K.F.push({P:[q(s,-e,top-2.5),q(s,e,top-2.5),q(s,e,top),q(s,0,rh),q(s,-e,top)],n:V3(d,0,0),col:pvvHx(cd,.92)});
  K.layer();const sh=spTx(56,34,(g,W_,H_)=>{spR(g,col,0,0,W_,H_);for(let y=0;y<H_;y+=6)spR(g,pvvHx(col,.86),0,y,W_,1);spR(g,pvvHx(col,1.14),0,0,W_,2)});
  for(const d of[-1,1])K.F.push({P:[q(a,d*e,top),q(b,d*e,top),q(b,0,rh),q(a,0,rh)],n:V3(0,d*16/hyp,e/hyp),col,tex:sh,O:q(a,0,rh),Ua:pvvMul(V3(b-a,0,0),1/56),Va:pvvMul([q(a,d*e,top)[0]-q(a,0,rh)[0],q(a,d*e,top)[1]-q(a,0,rh)[1],-16],1/34)});
  K.S.push({P:[q(a,-e,top),q(b,-e,top),q(b,e,top),q(a,e,top)]});K.hide([W3(a,-e,0),W3(b,-e,0),W3(b,e,0),W3(a,e,0)],top-2.5,rh,[q(a,-e,top-2.5),q(b,-e,top-2.5),q(b,e,top-2.5),q(a,e,top-2.5),q(a,0,rh),q(b,0,rh)])});
 // (rails: from each leg to what is joined on that side)
 const TWR=tower(8,58,34,80,YL,YD,[[[8,TW],[17,TW]],[[58,TW],[49,TW]],[[58,-TW],[58,-15]],[[58,TW],[58,15]]]);tower(108,160,46,94,GR,GRd,[[[108,TW],[122,TW]],[[160,TW],[146,TW]],[[108,-TW],[108,-15]],[[108,TW],[108,15]],[[160,-TW],[160,-16]],[[160,TW],[160,16]]]);
 // the red climbing wall up the west tower's north side: a leaning board with coloured holds
 const wall=(K,s0,s1,t0,t1,h1,col,body)=>{const{W3,V3}=K.Fr,l=Math.hypot(t1-t0,h1),n=V3(0,-h1/l,Math.abs(t1-t0)/l);return{P:[W3(s0,t0,0),W3(s1,t0,0),W3(s1,t1,h1),W3(s0,t1,h1)],n,col}};
 part(36,K=>{const{W3,V3}=K.Fr,t0=-TW-42,t1=-TW-1,h1=34,l=Math.hypot(t1-t0,h1),n=V3(0,-h1/l,(t1-t0)/l),tx=spTx(38,54,(g,W_,H_)=>{spR(g,'#7a1e1e',0,0,W_,H_);spR(g,RD,1,1,W_-2,H_-2);for(let x=13;x<W_;x+=12)spR(g,'#b82e2e',x,1,1,H_-2);for(let y=18;y<H_;y+=18)spR(g,'#b82e2e',1,y,W_-2,1);
    for(let i=0;i<13;i++){const x=3+(i*11)%31,y=3+i*3.9;spR(g,'#3a1414',x,y+1,5,4);spR(g,HO[i%4],x,y,5,4);spR(g,'rgba(255,255,255,.5)',x,y,3,1)}});
  for(const s of[15,51])K.rod([s,t1,0],[s,t1,h1],2.6,BL).rod([s,t0+14,0],[s,t0+14,11],2.2,BL);K.layer();
  const A=W3(14,t0,0),B=W3(52,t0,0),C=W3(52,t1,h1),D=W3(14,t1,h1);K.F.push({P:[A,B,C,D],n,col:RD,tex:tx,O:D,Ua:pvvMul(V3(38,0,0),1/38),Va:pvvMul([A[0]-D[0],A[1]-D[1],-h1],1/54)});
  for(const[s,d]of[[14,-1],[52,1]])K.F.push({P:[W3(s,t0,0),W3(s,t1,h1),W3(s,t1,h1-3.5),W3(s,t0+4,0)],n:V3(d,0,0),col:RDk});K.S.push({P:[A,B,C,D]});K.hide([[14,t0],[52,t0],[52,t1],[14,t1]].map(p=>W3(p[0],p[1],0)),0,h1,[A,B,C,D])});
 // the blue climbing wall up its west side
 part(35,K=>{const{W3,V3}=K.Fr,s0=-11,s1=7,h1=34,l=Math.hypot(s1-s0,h1),n=V3(-h1/l,0,(s1-s0)/l),tx=spTx(44,42,(g,W_,H_)=>{spR(g,'#1e3a66',0,0,W_,H_);spR(g,'#4a82c8',1,1,W_-2,H_-2);for(let i=0;i<12;i++){const x=3+(i*13)%36,y=2+i*3.2;spR(g,'#16253a',x,y+1,5,4);spR(g,['#e05a2a','#3fae4a','#f0c02e','#e8e4d8'][i%4],x,y,5,4)}});
  const A=W3(s0,-TW+2,0),B=W3(s0,TW-2,0),C=W3(s1,TW-2,h1),D=W3(s1,-TW+2,h1);K.F.push({P:[B,A,D,C],n,col:'#4a82c8',tex:tx,O:D,Ua:pvvMul(V3(0,2*TW-4,0),1/44),Va:pvvMul([A[0]-D[0],A[1]-D[1],-h1],1/42)});
  for(const[t,d]of[[-TW+2,-1],[TW-2,1]])K.F.push({P:[W3(s0,t,0),W3(s1,t,h1),W3(s1,t,h1-3.5),W3(s0+4,t,0)],n:V3(0,d,0),col:BL});K.S.push({P:[A,B,C,D]});K.hide([A,B,C,D].map(p=>[p[0],p[1],0]),0,h1,[A,B,C,D])});
 // the chain bridge: planks dipping between the decks, rope rails, their droppers
 part(61,K=>{const x0=60,x1=106,n=9,w=(x1-x0)/n,bh=i=>34+12*i/n-Math.sin(i/n*Math.PI)*5;for(let i=0;i<n;i++)K.box(x0+i*w,x0+(i+1)*w-.7,-13,13,bh(i+.5)-1.8,bh(i+.5),WP,WD);K.layer();
  for(const t of[-14,14])for(let i=0;i<n;i++){K.rod([x0+i*w,t,bh(i)+13],[x0+(i+1)*w,t,bh(i+1)+13],1.2,RP);if(i%2)K.rod([x0+i*w,t,bh(i)],[x0+i*w,t,bh(i)+13],.8,RP)}});
 // steps up to the west tower from the south, their two hand rails
 part(48,K=>{for(let i=4;i>=0;i--){const h=(i+1)*34/6,t=TW+41-i*8;K.box(18,48,t-8,t,h-2.4,h,WP,WD)}for(const s of[17,49])K.rod([s,TW+40,0],[s,TW+3,33],2.4,WD);K.layer();for(const s of[17,49])K.rod([s,TW+40,0],[s,TW+40,14],2.4,BL).rod([s,TW+40,14],[s,TW+3,47],2,RG)});
 // the rope net up the east tower's north side
 part(46,K=>{const T0=-TW-28,T1=-TW-1;for(let k=0;k<=6;k++){const s=109+k*50/6;K.rod([s,T0,0],[s,T1,45],1.2,RP)}for(let k=1;k<6;k++){const f=k/6;K.rod([109,T0+27*f,45*f],[159,T0+27*f,45*f],1.2,RP)}K.rod([109,T0,1],[159,T0,1],2,WD)});
 // the long open slide off the east tower to the south
 part(54,K=>{const S1=sgSub(K,v,134,TW+1,Math.PI/2,0);S1.slab([[0,44],[0,46.5],[62,10],[80,5],[80,2],[62,7]],-9,9,YL,'#f4c450');sgJoin(K,S1);K.layer();const S2=sgSub(K,v,134,TW+1,Math.PI/2,0);for(const t of[-10.5,8.5])S2.slab([[0,46.5],[0,52],[62,15.5],[80,10],[80,5],[62,10]],t,t+2,YD,'#d8a030');sgJoin(K,S2)});
 // the monkey bars off the east tower to their end frame, a ladder up it
 part(70,K=>{for(const t of[-15,15])K.rod([228,t,0],[228,t,67],4.2,BL);for(let h=10;h<62;h+=11)K.rod([228,-15,h],[228,15,h],1.6,RG);K.rod([228,-15,66],[228,15,66],2.6,BL);K.layer();for(let s=170;s<226;s+=8)K.rod([s,-15,66.5],[s,15,66.5],1.7,RG);K.layer();for(const t of[-15,15])K.rod([163,t,67],[230,t,67],3,YL)});
 TWR.also=parts.filter(p=>p!==TWR);TWR.H=96;return TWR}

// ---- the seesaw (seesaw3): a blue pivot stand, the red board tipped one way (which way: by where it stands), seats and handles ----
function sgSeesaw(v){const K=pvpKit(v,120),o=v.o||{},up=((Math.round((o.x||v.x)/7+(o.y||v.y)/11))%2)?1:-1,BL='#3a6fb5',BD='#2a5090',RD='#c0392b',RDk='#8a2a22',YL='#e0c02e';
 K.box(52,68,-9,9,0,3,'#8a8f96','#6a6e78').box(56,64,-7,7,3,13,BL,BD);const p=sgSub(K,v,60,0,Math.PI/2,0);p.cyl(3,12,16,'#c8ccd4','#8a909c',8);sgJoin(K,p);
 const hA=up>0?3:24,hB=up>0?24:3,hAt=s=>hA+(hB-hA)*(s-2)/116;
 K.layer().slab([[2,hA],[118,hB],[118,hB+3],[2,hA+3]],-5,5,RD,RDk);
 for(const s of[8,112]){const h=hAt(s)+3;K.box(s-5,s+5,-6,6,h,h+2,'#2a2a30','#1a1a20')}
 for(const s of[20,100]){const h=hAt(s)+3;K.rod([s,-5,h],[s,-5,h+9],1.6,YL).rod([s,5,h],[s,5,h+9],1.6,YL).rod([s,-5,h+9],[s,5,h+9],1.6,YL)}
 return K.done(28)}

// ---- the small soccer goal (sgoal3): white posts and crossbar along its mouth (its base line, facing south unturned), a lower frame at
// the back, the net see-through over the sides, top and back ----
function sgGoal(v){const K=pvpKit(v,66),W_='#f2f2ee',NT='rgba(236,236,230,.16)',NL='rgba(240,240,236,.55)',H=34,D=26,m=13,b=m-D;
 for(const s of[1,65])K.rod([s,m,0],[s,m,H],2.6,W_).rod([s,b,0],[s,b,14],1.6,W_).rod([s,m,H],[s,b,14],1.4,W_).rod([s,m,0],[s,b,0],1.4,W_);
 K.rod([1,m,H],[65,m,H],2.6,W_).rod([1,b,14],[65,b,14],1.6,W_).rod([1,b,0],[65,b,0],1.4,W_);
 // the net: panels (faint fill) and its strings
 K.layer();const net=(P,n)=>{const Q=P.map(p=>K.Fr.W3(...p));K.F.push({P:Q,n,col:NT},{P:Q.slice().reverse(),n:n.map(x=>-x),col:NT})};
 net([[1,m,H],[65,m,H],[65,b,14],[1,b,14]],K.Fr.V3(0,-.4,.9));net([[1,b,0],[65,b,0],[65,b,14],[1,b,14]],K.Fr.V3(0,-1,0));
 for(const s of[1,65])net([[s,m,0],[s,b,0],[s,b,14],[s,m,H]],K.Fr.V3(s<30?-1:1,0,0));
 for(let s=7;s<65;s+=6)K.rod([s,m,H],[s,b,14],.5,NL).rod([s,b,14],[s,b,0],.5,NL);
 for(let k=1;k<4;k++){const f=k/4;K.rod([1,m+(b-m)*f,H+(14-H)*f],[65,m+(b-m)*f,H+(14-H)*f],.5,NL).rod([1,b,14*f],[65,b,14*f],.5,NL)}
 const M=K.done(H);M.over=1;return M}

// ---- the pavilion's timber post (ppost3): a concrete footing, the post up to the roof's eaves (60), a cap under the beam ----
function sgPost(v){const K=pvpKit(v,0),H=60,WD='#6a4a2e',WT='#7a5636';
 K.box(-7,7,-7,7,0,3,'#b8b4aa','#8a867c').layer().box(-4.5,4.5,-4.5,4.5,3,H,WT,WD);
 K.box(-5.5,5.5,-5.5,5.5,H-4,H,WT,WD);return K.done(H)}

// ---- the playground sand's timber border (the sandlot area's 'edge' option): low sleepers round its edge, a post at each corner; in
// the 2.5D view a model (not solid: people step over it), on a flat map painted ----
function sgSandEdge(g,o){const x0=o.x,y0=o.y,x1=o.x+o.w,y1=o.y+o.h,WD='#7a5636',WT='#9a7448',WK='#5a3e24';
 if(typeof PVPQ!='undefined'&&PVPQ&&typeof pvpKit=='function'&&typeof document!='undefined'&&document.createElement){try{const K=pvpKit({x:(x0+x1)/2,y:(y0+y1)/2,a:0},0),cx=(x0+x1)/2,cy=(y0+y1)/2,S=x=>x-cx,T=y=>y-cy;
  for(const[a,b,c,d]of[[x0,x1,y0,y0+8],[x0,x1,y1-8,y1],[x0,x0+8,y0+8,y1-8],[x1-8,x1,y0+8,y1-8]])K.box(S(a),S(b),T(c),T(d),0,7,WT,WD);
  for(const[x,y]of[[x0,y0],[x1-10,y0],[x0,y1-10],[x1-10,y1-10]])K.box(S(x),S(x+10),T(y),T(y+10),0,10,WT,WK);
  // (Dec 21: low: it is part of the ground, stepped over, and hides nobody. Its long sides hid the feet of everyone walking over their northern half)
  const M=K.done(10);M.low=1;if(pvpQueue(g,M))return}catch(e){}}
 g.fillStyle=WK;g.fillRect(x0,y0,o.w,8);g.fillRect(x0,y1-8,o.w,8);g.fillRect(x0,y0,8,o.h);g.fillRect(x1-8,y0,8,o.h);g.fillStyle=WT;g.fillRect(x0+1,y0+1,o.w-2,5);g.fillRect(x0+1,y1-7,o.w-2,5);g.fillRect(x0+1,y0+1,5,o.h-2);g.fillRect(x1-7,y0+1,5,o.h-2)}

spReg('bpillar3',{n:'Brick pillar (holds up a canopy, 64 tall)',cat:'buildings',m:sgPillar,d:15,w:34,h:84,c:[30,30]});
spReg('pgym3',{n:'Big play structure (towers, bridge, monkey bars, net, steps, two slides)',cat:'play',m:sgGym,d:24,w:270,h:300,c:[226,48]});
spReg('seesaw3',{n:'Seesaw',cat:'play',m:sgSeesaw,d:0,w:124,h:44,c:[118,12]});
spReg('sgoal3',{n:'Soccer goal (small; its mouth faces south unturned)',cat:'sport',m:sgGoal,d:13,w:70,h:56,c:[66,26]});
spReg('ppost3',{n:'Pavilion post (timber, up to a 60-tall roof)',cat:'buildings',m:sgPost,d:5,w:36,h:70,c:[10,10]});
