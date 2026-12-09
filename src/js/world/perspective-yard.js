//# world/perspective-yard.js — yard pieces in the 2.5D view as 3D models: the playground (swing set, slide, climbing frame, basketball
// hoops), picnic tables, and the outdoor lights (lamp posts, the parking lot's double lights, floodlights)
// Each piece is bars (pvvRod) and boxes (pvvBox, pvvExtrude) drawn by the vehicles' painter (perspective-vehicles.js), handed over by
// pvVehAdd through PVVP like the school buses. Its shadow is its bars' and boxes' own, cast east by the low western sun (PVSK) and
// painted into the map. Tests and places without real canvases keep the flat pictures.
// To add a piece: a builder v → pvpKit(...).done() below and a PVVP line at the end (d: how far its middle stands north of its base).

// a piece's parts in its own frame (s along it, from 0 to L; t across, + to its right; h up), its middle at (v.x, v.y)
function pvpKit(v,L){const Fr=pvvFrame(v.x,v.y,[Math.cos(v.a),Math.sin(v.a)],L),F=[],S=[];
 const K={Fr,F,
  rod:(a,b,w,col,w2)=>{const A=Fr.W3(...a),B=Fr.W3(...b);F.push(...pvvRod(A,B,w,col,w2));S.push({A,B,w:Math.max(w,w2||0)});return K},
  box:(s0,s1,t0,t1,h0,h1,top,side)=>{F.push(...pvvBox(Fr,s0,s1,t0,t1,h0,h1,top,side));S.push({P:[[s0,t0],[s1,t0],[s1,t1],[s0,t1]].map(([s,t])=>Fr.W3(s,t,h1))});return K},
  slab:(P,t0,t1,col,body)=>{F.push(...pvvExtrude(Fr,P,t0,t1,{col,body},{}));for(let i=0;i<P.length-1;i++)S.push({A:Fr.W3(P[i][0],(t0+t1)/2,P[i][1]),B:Fr.W3(P[i+1][0],(t0+t1)/2,P[i+1][1]),w:t1-t0});return K},
  done:H=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const f of F)for(const p of f.P){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}
   return{L,W:y1-y0,H,bb:[x0,y0,x1,y1],shadow:g=>pvpShadow(g,S),draw:(g,c,Z,pr)=>{const D=pvvPainter(g,c,Z,pr);D.list(F)}}}};
 return K}
// the shadows of a piece's parts on the ground, all in one go (no darker spots where they cross)
function pvpShadow(g,S){const sh=p=>[p[0]+PVSK[0]*p[2],p[1]+PVSK[1]*p[2]];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 for(const q of S)for(const p of q.P||[q.A,q.B])for(const r of[p,sh(p)]){x0=Math.min(x0,r[0]-4);y0=Math.min(y0,r[1]-4);x1=Math.max(x1,r[0]+4);y1=Math.max(y1,r[1]+4)}
 if(!(x1>x0))return;const c=pvvMk(x1-x0,y1-y0,()=>{}),q=c.getContext('2d');q.translate(-x0,-y0);q.fillStyle=q.strokeStyle='#160c1c';q.lineCap='round';
 for(const s of S){if(s.P){q.beginPath();s.P.map(sh).forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.closePath();q.fill()}else{const a=sh(s.A),b=sh(s.B);q.lineWidth=Math.max(1,s.w);q.beginPath();q.moveTo(...a);q.lineTo(...b);q.stroke()}}
 g.save();g.globalAlpha=.3;g.drawImage(c,Math.floor(x0),Math.floor(y0));g.restore();c.width=c.height=0}

// ---- the swing set (prop 'swing'): two A-frames and a top beam, a swing on two chains and one hanging by a single chain ----
function pvpSwing(v){const K=pvpKit(v,112),RD='#a8443a',CH='#9aa0aa',SB='#2a2630',H=64;
 for(const s of[6,106]){K.rod([s,-16,0],[s,0,H],3.5,RD).rod([s,16,0],[s,0,H],3.5,RD).rod([s,-9,26],[s,9,26],2,RD)}
 K.rod([3,0,H],[109,0,H],4,RD);
 K.rod([31,0,H-1],[31,0,15],1,CH).rod([47,0,H-1],[47,0,15],1,CH).box(29,49,-4,4,12.5,15,SB,'#16111c');
 // the broken one: one chain snapped short, the seat hanging down from the other
 K.rod([71,0,H-1],[71,0,42],1,CH).rod([87,0,H-1],[87,0,16],1,CH).rod([88,0,15],[76,0,5],7,SB,2);
 return K.done(H+2)}
// ---- the slide (prop 'slide'): a ladder up to a platform with side rails, the yellow chute down to the east ----
function pvpSlide(v){const K=pvpKit(v,84),GY='#8a909c',RG='#c8ccd4',BL='#3a6fb5',YL='#e0a82e',YD='#c08a24',P=40;
 for(const t of[-7,7])K.rod([4,t,0],[14,t,P+2],2.5,GY);for(let i=1;i<5;i++){const s=4+10*i/5.25,h=(P+2)*i/5.25;K.rod([s,-7,h],[s,7,h],1.5,RG)}
 K.box(14,29,-9,9,P-3,P,BL,'#2a5090');for(const t of[-8,8])K.rod([28,t,0],[28,t,P-3],2.5,GY);
 for(const t of[-9,9])K.rod([14,t,P],[14,t,P+11],1.6,GY).rod([14,t,P+11],[28,t,P+11],1.6,GY).rod([28,t,P+11],[28,t,P],1.6,GY);
 K.slab([[29,P-2],[29,P],[72,8],[84,5],[84,2.5],[72,5.5]],-7,7,YL,'#f0bc40');
 for(const t of[[-8.5,-6.5],[6.5,8.5]])K.slab([[29,P],[29,P+5],[72,13],[84,9],[84,5],[72,8]],t[0],t[1],YD,'#d8a030');
 for(const t of[-6,6])K.rod([80,t,0],[80,t,4],2,GY);
 return K.done(P+12)}
// ---- the climbing frame (prop 'jgym'): blue posts and yellow rails, monkey bars, a ladder end, a red deck and a rope net ----
function pvpJgym(v){const K=pvpKit(v,108),BL='#3a6fb5',YL='#e0a82e',BR='#c8ccd4',RD='#d83a3a',RP='#c87a2a',H=62,T=9;
 for(const s of[6,38,70,102])for(const t of[-T,T])K.rod([s,t,0],[s,t,H+2],3.5,BL);
 for(const t of[-T,T])K.rod([4,t,H],[104,t,H],3,YL).rod([38,t,32],[70,t,32],2.5,YL);for(const s of[6,102])K.rod([s,-T-1,H],[s,T+1,H],3,YL);
 for(let s=12;s<38;s+=6)K.rod([s,-T,H],[s,T,H],1.6,BR);for(let h=12;h<H;h+=12)K.rod([6,-T,h],[6,T,h],1.6,BR);
 K.box(38,70,-T,T,28,32,RD,'#a82a2a');
 for(const t of[-T,T])for(let h=6;h<H-8;h+=14){K.rod([70,t,h],[102,t,h+14],1,RP).rod([70,t,h+14],[102,t,h],1,RP)}
 return K.done(H+3)}
// ---- a basketball hoop (prop 'hoop'): the pole, its arm, the backboard and the rim with its net. It faces the nearest other hoop
// (a court between them), else the way the prop is turned (south when unturned) ----
function pvpHoop(v){const o=v.o||{};let a=v.a+Math.PI/2,bd=1e9;
 if(PVMD&&!(+o.r))for(const q of PVMD.obj){if(q===o||q.k!='hoop')continue;const d=Math.hypot(q.x-o.x,q.y-o.y);if(d<bd&&d<1500){bd=d;a=Math.atan2(q.y-o.y,q.x-o.x)}}
 const K=pvpKit({x:v.x,y:v.y,a},0),GY='#6a6f7a',WB='#e8e8e4',OR='#e07a2a',NT='#f4f2ea';
 K.rod([0,0,0],[0,0,58],4,GY).rod([0,0,54],[9,0,58],3,GY).box(9,11,-14,14,52,70,WB,'#d0d0cc').box(11,11.6,-6,6,54,62,'#c0392b','#c0392b').box(11.6,12,-4,4,55,59.5,WB,WB);
 const ring=[];for(let i=0;i<=8;i++){const b=i/8*Math.PI*2;ring.push([17+Math.cos(b)*5,Math.sin(b)*5,54])}
 for(let i=0;i<8;i++)K.rod(ring[i],ring[i+1],1.4,OR);K.rod([12,0,54],[13,0,54],1.4,OR);
 for(let i=0;i<8;i+=2){const p=ring[i];K.rod(p,[17+(p[0]-17)*.55,p[1]*.55,46],.8,NT)}
 return K.done(72)}
// ---- a picnic table (prop 'picnic'): a plank top on two A-frame legs, a bench along each side on the legs' cross bar ----
function pvpPicnic(v){const K=pvpKit(v,66),WD='#8a5f36',WT='#9a6f46',WK='#7a5232',LG='#5a3a22',TH=18,BH=11;
 for(let i=0;i<4;i++){const t0=-10+i*5;K.box(2,64,t0,t0+4.6,TH-2,TH,i%2?WT:pvvHx(WT,1.05),WK)}
 for(const t of[-1,1])for(let i=0;i<2;i++){const t0=t*(15+i*4)-(t<0?4:0);K.box(4,62,Math.min(t0,t0+4)-.2,Math.max(t0,t0+4)-.2+.4,BH-2,BH,i?WD:WT,WK)}
 for(const s of[12,54]){for(const t of[-1,1])K.rod([s,t*17,0],[s,t*4,TH-2],2.5,LG);K.rod([s,-23,BH-3],[s,23,BH-3],2.5,LG,2.5)}
 K.rod([12,0,BH-3],[54,0,TH-3],2,LG);
 return K.done(TH)}
// ---- the outdoor lights. A lit lamp's glass shows in its light's colour; the light on the ground is the map's own (kit-lighting.js) ----
// a lamp post (prop 'lamp'): a footing, the pole, a lantern on top with glass on every side and a cap
function pvpLamp(v){const K=pvpKit(v,0),PL='#3a3d46',GL='#ffe9a0';
 K.box(-3.5,3.5,-3.5,3.5,0,3,'#4a4e58',PL).rod([0,0,3],[0,0,47],2.6,PL).box(-4,4,-4,4,45,47,PL,PL).box(-3.2,3.2,-3.2,3.2,47,53,GL,GL).box(-4.5,4.5,-4.5,4.5,53,55,PL,PL).box(-1.5,1.5,-1.5,1.5,55,57,PL,PL);
 return K.done(57)}
// the parking lot's double light (prop 'plight'): a concrete footing, a tall pole, the arm across it with a head at each end, their
// lenses on the bottom and lit along the edges
function pvpPLight(v){const K=pvpKit(v,0),PL='#6a6e78',HD='#3a3d46',LN='#fff2b0',H=108;
 K.box(-7,7,-7,7,0,5,'#5a5e68','#4a4e58').rod([0,0,5],[0,0,H+2],4.5,PL).rod([-31,0,H+1],[31,0,H+1],3.5,'#4a4e58');
 for(const s of[-24,24]){K.box(s-10,s+10,-5,5,H-2,H+5,HD,HD).box(s-9,s+9,-4,4,H-3,H-2,LN,LN)}
 return K.done(H+6)}
// a floodlight (prop 'floodlight'; its colour is the light's): the pole, a cross bar and two lamp heads aimed out the way the prop
// faces (south when unturned), their lenses in the light's colour
function pvpFlood(v){const o=v.o||{},K=pvpKit(v,0),PL='#6a6e78',HD='#3a3d46',H=100,LC=typeof pcCol=='function'&&typeof PKLT!='undefined'?pcCol(o.col,PKLT):'#fff2c8';
 K.box(-5,5,-5,5,0,4,'#4a4e58','#3a3d46').rod([0,0,4],[0,0,H],3.5,PL).rod([-23,0,H],[23,0,H],3,'#4a4e58');
 for(const s of[-13,13]){K.rod([s,0,H],[s,0,H+3],2,HD).box(s-10,s+10,-4,4,H+3,H+14,HD,HD).box(s-8,s+8,4,5,H+5,H+12,LC,LC)}
 return K.done(H+14)}

Object.assign(PVVP,{swing:{m:pvpSwing,d:4},slide:{m:pvpSlide,d:8},jgym:{m:pvpJgym,d:5},hoop:{m:pvpHoop,d:3},picnic:{m:pvpPicnic,d:20},
 lamp:{m:pvpLamp,d:3},plight:{m:pvpPLight,d:4},floodlight:{m:pvpFlood,d:4}});
