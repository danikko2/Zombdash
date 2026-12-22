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
// between them, monkey bars off the east tower to an end frame, a rope net up the east tower's north side, a climbing wall up the
// west tower, a red tube slide off the west tower to the north and a long yellow slide off the east one to the south; rails round
// the decks, play panels on them ----
function sgGym(v){const K=pvpKit(v,240),BL='#3a6fb5',BD='#2a5090',RD='#d83a3a',RDk='#a82a2a',YL='#e8b030',YD='#c08a24',GR='#3f9a48',GRd='#2f6a32',RG='#d0d4dc',RP='#c87a2a',TW=24;
 const tower=(s0,s1,h,top,col,cd)=>{for(const s of[s0,s1])for(const t of[-TW,TW])K.rod([s,t,0],[s,t,top],4.4,BL);
  K.box(s0,s1,-TW,TW,h-4,h,RD,RDk);for(const t of[-TW,TW])K.rod([s0,t,h+13],[s1,t,h+13],2.2,RG);for(const s of[s0,s1])K.rod([s,-TW,h+13],[s,TW,h+13],2.2,RG);
  for(let s=s0+6;s<s1-2;s+=6)for(const t of[-TW,TW])K.rod([s,t,h],[s,t,h+13],1,RG);
  // the peaked roof, its ridge along the structure
  const R=sgSub(K,v,(s0+s1)/2,0,Math.PI/2,2*TW+8);R.slab([[0,top],[TW+4,top+16],[2*TW+8,top],[2*TW+8,top-2.5],[TW+4,top+13.5],[0,top-2.5]],-(s1-s0)/2-4,(s1-s0)/2+4,col,cd);K.layer();sgJoin(K,R);K.layer()};
 tower(8,58,34,80,YL,YD);tower(108,160,46,94,GR,GRd);
 // the end frame for the monkey bars, a ladder up it
 for(const t of[-15,15])K.rod([228,t,0],[228,t,68],4.2,BL);K.rod([228,-15,68],[228,15,68],2.6,BL);for(let h=10;h<64;h+=11)K.rod([228,-15,h],[228,15,h],1.6,RG);
 for(const t of[-15,15])K.rod([160,t,68],[228,t,68],3,YL);for(let s=166;s<226;s+=7)K.rod([s,-15,68],[s,15,68],1.5,RG);
 // the chain bridge: planks dipping between the decks, rope rails
 const bh=i=>34+12*i/9-Math.sin(i/9*Math.PI)*5;
 for(let i=0;i<9;i++){const s=59+i*5.5;K.box(s,s+4.6,-13,13,bh(i+.5)-1.6,bh(i+.5),'#9a6a3e','#6a4a2a')}
 for(const t of[-14,14])for(let i=0;i<9;i++)K.rod([58+i*5.6,t,bh(i)+13],[58+(i+1)*5.6,t,bh(i+1)+13],1.1,RP);
 // steps up to the west tower from the south
 for(let i=0;i<5;i++){const h=(i+1)*34/6,t=TW+40-i*8;K.box(18,48,t,t+8,h-2,h,'#9a6a3e','#6a4a2a')}for(const s of[18,48])K.rod([s,TW+40,0],[s,TW+40,12],2.6,BL).rod([s,TW+40,12],[s,TW,47],2,RG);
 // the climbing wall up the west tower's west side: a leaning panel with holds
 const CW=sgSub(K,v,8,0,0,0);CW.slab([[-16,0],[-13,0],[0,34],[-3,34]],-TW+2,TW-2,'#5a8ac8',BL);sgJoin(K,CW);
 for(let i=0;i<12;i++){const h=3+i*2.6,s=-14.5+h*.42,t=-18+((i*11)%36);K.box(s-1.6,s+.6,t-1.6,t+1.6,h,h+2.2,['#e05a2a','#3fae4a','#e0c02e','#d84ab0'][i%4],'#2a2a2a')}
 // the rope net up the east tower's north side
 for(let k=0;k<=6;k++){const s=108+k*52/6;K.rod([s,-TW-26,0],[s,-TW,46],1,RP)}for(let k=1;k<5;k++){const f=k/5;K.rod([108,-TW-26+26*f,46*f],[160,-TW-26+26*f,46*f],1,RP)}
 // the tube slide off the west tower to the north: a red tube in rings dropping away
 const S2=sgSub(K,v,33,-TW,-Math.PI/2,0);for(let i=0;i<9;i++){const s=i*7.4,h=32-i*3.4;const R=sgSub(S2,{a:v.a-Math.PI/2},s,0,0,0);R.ring(0,10,Math.max(1,h-10),h,RD,i%2?RD:RDk,0,Math.PI*2,12);sgJoin(S2,R)}
 S2.slab([[64,3],[74,1],[74,0],[64,2]],-10,10,RD,RDk);sgJoin(K,S2);
 // the long open slide off the east tower to the south
 const S1=sgSub(K,v,134,TW,Math.PI/2,0);S1.slab([[0,44],[0,46.5],[62,10],[80,5],[80,2],[62,7]],-9,9,YL,'#f4c450');
 for(const t of[-9.5,7.5])S1.slab([[0,46.5],[0,52],[62,15.5],[80,10],[80,5],[62,10]],t,t+2,YD,'#d8a030');for(const t of[-7,7])S1.rod([75,t,0],[75,t,5],2,'#8a909c');sgJoin(K,S1);
 // play panels on the rails: a wheel on the east tower's south rail, noughts and crosses on the west one's north rail
 K.box(114,154,TW-.6,TW+.6,46,58,'#e8b030','#c08a24').box(14,52,-TW-.6,-TW+.6,34,46,GR,GRd);
 return K.done(110)}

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
  if(pvpQueue(g,K.done(10)))return}catch(e){}}
 g.fillStyle=WK;g.fillRect(x0,y0,o.w,8);g.fillRect(x0,y1-8,o.w,8);g.fillRect(x0,y0,8,o.h);g.fillRect(x1-8,y0,8,o.h);g.fillStyle=WT;g.fillRect(x0+1,y0+1,o.w-2,5);g.fillRect(x0+1,y1-7,o.w-2,5);g.fillRect(x0+1,y0+1,5,o.h-2);g.fillRect(x1-7,y0+1,5,o.h-2)}

spReg('bpillar3',{n:'Brick pillar (holds up a canopy, 64 tall)',cat:'buildings',m:sgPillar,d:15,w:34,h:84,c:[30,30]});
spReg('pgym3',{n:'Big play structure (towers, bridge, monkey bars, net, steps, two slides)',cat:'play',m:sgGym,d:24,w:270,h:300,c:[226,48]});
spReg('seesaw3',{n:'Seesaw',cat:'play',m:sgSeesaw,d:0,w:124,h:44,c:[118,12]});
spReg('sgoal3',{n:'Soccer goal (small; its mouth faces south unturned)',cat:'sport',m:sgGoal,d:13,w:70,h:56,c:[66,26]});
spReg('ppost3',{n:'Pavilion post (timber, up to a 60-tall roof)',cat:'buildings',m:sgPost,d:5,w:36,h:70,c:[10,10]});
