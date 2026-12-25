//# world/s5-ruins-6.js — Temple of Nobody (map 24), sixth part: what else is left of the same man. The sleeper (a head as large as a hut on its back in the river, only the chin and the smile are whole), the colossus that tipped over and was
//# caught by a heap of blocks (the trail runs under him), a hand that still holds up its cup, the little ones people set up for him, and the light that pours from the giant's cup into the gorge (Dec 25, 2026)
//# Names start with rui / RUI, as in world/s5-ruins.js; the tool: world/carve.js.

// ================= the sleeper =================
// On his back, two thirds under water, his chin to the south. Whoever struck off his face had to swim, and stopped half way
const ruiSleepY=x=>64-20*(x/50)**2,ruiSleepC=()=>ruiCarve('sleep',()=>{const B=RUIB,N=(x,y,k)=>ruiN3(x/15,y/15,k,71)-.5,P=[B.ball(0,2,-8,100,128,66),B.ball(0,72,12,76,56,46,18),B.ball(0,110,26,37,29,32,14),B.ball(0,56,46,52,30,18,12)];
 for(const s of[-1,1]){P.push(B.ball(s*56,20,36,30,36,24,12));P.push(B.limb([s*24,2,64],[s*62,44,42],4.4,3.6,4,1))}
 // the smile: a wide one, closed, very pleased with itself
 const L=(r,dy,dz,x0,x1,k,sub)=>{const n=12;for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,b=x0+(x1-x0)*(i+1)/n,z=x=>65-15*(x/50)**2+dz,q=x=>r*(1-.45*(x/52)**2);P.push(B.limb([a,ruiSleepY(a)+dy,z(a)],[b,ruiSleepY(b)+dy,z(b)],q(a),q(b),k,sub))}};
 L(7,-9,-1,-46,46,4);L(9,9,-3,-38,38,5);L(3.2,0,5,-54,54,1.5,1);for(const s of[-1,1])P.push(B.ball(s*56,ruiSleepY(54)-2,54,9,8,12,3,1));P.push(B.ball(0,116,58,5,14,11,4,1),B.ball(0,84,60,26,6,8,5,1));
 // everything over it is struck off, down to a rough floor that slopes a little
 P.push(B.any([-92,-112,6,92,14,90],(x,y,z)=>Math.max(y+2+N(x,3,1)*22-Math.abs(x)*.1,(Math.hypot(x/88,(y+8)/104)-1)*84,28+N(x,y,2)*7+(Math.abs(((x*.8+y*.6)%19+19)%19-9)<2?-3:0)-z),0,1));
 // his mane: locks that lie round him in the water
 for(let i=0;i<25;i++){const a=(-206+i*9.7)*Math.PI/180,h=k=>pvHash(i,k,9701),c=Math.cos(a),s=Math.sin(a),l=34+h(1)*34,t=(h(2)-.5)*.9;let p=[c*86,s*112,20+h(3)*8],r=14+h(4)*4;for(let j=1;j<=4;j++){const u=j/4,b=a+t*u*u,q=[c*86+Math.cos(b)*l*u,s*112+Math.sin(b)*l*u*1.05,(20+h(3)*8)*(1-u*u)-9*u*u];P.push(B.limb(p,q,r,r*.82,4));p=q;r*=.82}}
 return{w:168,d:182,z0:-6,z1:72,st:2,q:2,P,sd:23,t0:.9,noise:20,moss:.24,mn:22,wet:9,tone:(x,y,z,gx,gy,gz)=>{const e=Math.hypot(x/88,(y+8)/104);if(y<6&&e<.99&&z<48)return-1.3+(pvHash(Math.round((x+y*.7)/6),Math.round((y-x*.5)/16),9702)-.5)*1.7+(Math.abs(((x*.8+y*.6)%19+19)%19-9)<2?1.5:0);if(Math.hypot(x/100,(y-2)/128)>.94&&y<96){const a=Math.atan2(y/112,x/86);return Math.sin(a*52+Math.hypot(x,y)*.09)>.35?1.5:0}const d=y-ruiSleepY(x);if(Math.abs(x)<56&&Math.abs(d)<3.4&&z>34)return 2.6;return 0}}});
ruiReg('ruisleep','The sleeper: a great head on its back in the water, only chin and smile are left',v=>ruiFig(v,ruiSleepC(),{nosh:1,hide:[[-88,-96,88,126,0,40]],fy0:-184,fy1:176}),{bs:[[-104,-76,104,82],[-74,-120,74,-76],[-76,82,76,128]],s:1},{w:340,h:380});
RUIMK.push((V,d)=>{const o=(d.obj||[]).find(o=>o.k=='ruisleep');V.RSL=o?{x:o.x,y:o.y}:null});
// (the water parts round him)
RUIWA.push((f,g,t)=>{const S=HS.PV.RSL;if(!S||f.kd!='river'||!ruiOnS(S.x,S.y,240))return;for(let i=0;i<3;i++){const u=(t*.16+i/3)%1;g.strokeStyle='rgba(190,224,226,'+(.5*Math.sin(u*3.14)*(1-u*.5)).toFixed(3)+')';g.lineWidth=2;g.beginPath();for(let k=0;k<=48;k++){const a=k/48*6.28319,r=1+u*.2+Math.sin(a*9+i*2+t*.5)*.022,x=S.x+Math.cos(a)*138*r,y=S.y-4+Math.sin(a)*(a<3.14159?128:158)*r;k?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}});

// ================= the colossus that tipped over =================
// He fell on his back towards the east, and a heap of blocks caught him: his face to the sky (what there was of it), the trail under his shoulders. In two pieces like the hollow tree: what stands on the ground, and what is over people's heads
const RUICL={k:3.05,lean:32,roll:12,o:[-176,0,10],cut:56};   // how large, how steep he lies (degrees), how far he rolled to the south, where his feet are, from which height on he is over people's heads
const ruiColoC=()=>ruiCarve('colo',()=>{const k=RUICL.k,a=RUICL.lean*Math.PI/180,r=RUICL.roll*Math.PI/180,W=[Math.cos(a),0,Math.sin(a)],F=[-Math.sin(a)*Math.cos(r),Math.sin(r),Math.cos(a)*Math.cos(r)],M=ruiAxes(W,F),o=RUICL.o,mo={sd:8,arm:0},B=RUIB,Q=ruiManP(k,mo);
 Q.push(B.block(0,0,-15,28*k,24*k,16,2));const P=ruiTurn(Q,o,M),into=ruiInto(o,M),tn=ruiManTone(k,mo);
 // what caught him, and the pit his feet tore
 for(const[x,y,z,p,q,s,t]of[[136,8,22,46,64,24,.1],[128,-14,66,37,46,21,-.16],[139,20,98,30,34,13,.3],[104,56,15,20,18,16,.4],[172,-50,14,24,20,15,-.3],[90,-58,9,17,15,10,.7]])P.push(B.block(x,y,z,p,q,s,2.4,{a:t}));
 P.push(B.ball(150,40,112,18,16,14,0,1),B.ball(100,-40,84,13,12,13,0,1));
 return{w:226,d:122,z0:0,z1:206,st:2,q:2,P,sd:31,t0:.95,noise:20,mn:24,moss:.42,mz:46,course:null,crack:[[-20,0,110,.7,.1,.3,150],[30,20,140,-.4,.5,.4,90]],tone:(x,y,z,gx,gy,gz)=>{if(x>86&&z<(x>104?114:26))return 0;const q=into(x,y,z);return tn(q[0],q[1],q[2],gx,gy,gz)}}});
const RUICLH=[[-226,-64,-88,64,0,30],[-120,-58,-62,58,20,60],[88,-62,190,70,0,60],[96,-54,168,52,60,112]];
ruiReg('ruicolo','Fallen colossus, lower part: his feet and the blocks that caught him',v=>ruiFig(v,ruiColoC(),{dr:{z1:RUICL.cut},hide:RUICLH,sh:[[-210,-60,-90,60,0,40],[88,-60,186,66,0,100]],fy0:-90,fy1:90}),{bs:[[-226,-70,-62,72],[84,-74,196,76]],s:1},{w:460,h:380});
ruiReg('ruicolotop','Fallen colossus, upper part, over people',v=>{const M=ruiFig(v,ruiColoC(),{nosh:1,dr:{z0:RUICL.cut}});M.ov=1;M.h0=RUICL.cut-4;M.ovm=.24;M.HX=[];M.pf={fl:1,hf:120,rr:.6,rb:1,z0:RUICL.cut,z1:206};return M},null,{w:460,h:420});
// (his shade on the trail)
RUILOW.push(V=>{for(const o of V.RCO||[]){if(!ruiOnS(o.x,o.y,260))continue;const T=ruiTx('shade',64,64,q=>{const G=q.createRadialGradient(32,32,0,32,32,32);for(const[u,a]of[[0,.62],[.5,.5],[.8,.2],[1,0]])G.addColorStop(u,'rgba(4,8,12,'+a+')');q.fillStyle=G;q.fillRect(0,0,64,64)}),sm=X.imageSmoothingEnabled;X.imageSmoothingEnabled=true;X.drawImage(T,o.x-150,o.y-120,340,290);X.imageSmoothingEnabled=sm}});
RUIMK.push((V,d)=>{V.RCO=(d.obj||[]).filter(o=>o.k=='ruicolo').map(o=>({x:o.x,y:o.y}))});

// ================= a hand, and the little ones =================
// out of the water (var under .5) or on the ground where it broke off: it still holds its cup, and something shines in it
const ruiHandC=i=>ruiCarve('hand'+i,()=>{const B=RUIB;let P=[B.limb([-3,2,-24],[0,0,34],15,12.6),B.ball(0,2,46,17,13,15,6),B.limb([13,4,44],[20,14,60],5.6,4.6,3),B.col(1,9,40,46,9,{e:1}),B.col(1,9,44,56,4.4,{k:3}),B.col(1,9,54,86,(a,z)=>9+(z-54)*.3+(Math.sin(a*8)>.6?.6:0),{m:19.4}),B.col(1,9,60,88,(a,z)=>5.6+(z-54)*.3,{m:16,sub:1})];
 for(let j=0;j<4;j++){const z=40+j*6.4;P.push(B.limb([-15,6-j*.4,z+1],[-11,17,z],4.4,4.2,2),B.limb([-11,17,z],[2,20.4,z-.6],4.2,3.6,1.6))}P.push(B.ball(17,16,84,8,9,10,0,1));const S={w:34,d:34,z0:0,z1:90,st:2,q:1,sd:i*9+140,t0:1.1,moss:.3,mz:20,wet:10,P};if(!i)return S;
 const M=ruiAxes([.94,.1,.24],[-.2,.62,.76]);S.P=ruiTurn(P,[-34,0,15],M);S.w=76;S.d=42;S.z1=58;S.wet=0;return S});
ruiReg('ruihand','A stone hand that still holds its cup (var under .5: out of the water, else on the ground)',v=>{const i=ruiV(v)<.5?0:1;return ruiFig(v,ruiHandC(i),i?{hide:[[-58,-20,56,24,0,40]],sh:[[-56,-18,54,22,0,30]]}:{hide:[[-16,-14,16,20,0,90]],nosh:1})},null,{w:120,h:120});
CMFTB.ruihand=o=>({b:(o&&o.vr!=null?+o.vr:0)<.5?[-17,-15,17,20]:[-60,-22,58,26],s:1});
// the little ones, knee-high: people set them up for him, and somebody went round to every one of them with a hammer
const ruiVotC=i=>ruiCarve('vot'+i,()=>{const k=.46,o=[{sd:21,foot:7},{sd:22,foot:7,cup:0,club:0},{sd:23,foot:7,club:0}][i],P=ruiManP(k,o);if(i==1)P.push(RUIB.any([-20,-20,44,20,24,70],(x,y,z)=>52+x*.3+ruiN3(x/4,y/4,1,73)*4-z,0,1));return{...ruiManS(k,o),st:1,q:1,P,sd:i*5+160,t0:1,noise:6,moss:.5,mz:20,mn:8,tone:ruiManTone(k,o)}});
ruiReg('ruivot','Votive figure without a face (var: one of three)',v=>ruiFig(v,ruiVotC(Math.floor(ruiV(v)*2.999)),{hide:[[-11,-9,11,9,0,40]],sh:[[-10,-8,10,8,0,40]]}),[-13,-11,13,11],{w:46,h:70});
for(const k of['ruivot','ruihand'])DPV.k.add(k);

// ================= the giant's cup =================
// What runs out of it shines, nobody knows why; it falls past his knees into the gorge, and the river carries the light away to the east
const RUIPR={w:19,light:270,run:900};   // how wide the stream is, how far its light reaches, how far the river still shines (px)
const ruiPourTx=()=>ruiTx('pour',32,256,(q,W_,H_)=>{for(let x=0;x<W_;x+=2){const e=Math.sin((x+1)/W_*Math.PI);for(let y=0;y<H_;y+=2){const v=pvHash(x>>1,(y>>3)+(x*7&31),9711)*.6+pvHash(x>>1,y>>1,9712)*.4;if(v>e*1.05)continue;q.globalAlpha=.25+.75*e;q.fillStyle=v<.2?'#eafff8':v<.42?'#aef4df':v<.7?'#6fd8c2':'#3fa79c';q.fillRect(x,y,2,2)}}q.globalAlpha=1});
const ruiCupAt=()=>{const G=RUIGI.on,C=RUIGI.cup;return G&&C?[G.x+C[0],G.y+C[1]+5,RUIGI.h0+C[2]-2]:null};
const ruiCupEye=(x,c)=>{c=Object.assign({},c,dpEye(RUIGI.on.x,c));c.pr=dpPr(c,PVZ);return c};   // (the same eye as the giant himself: he leans only so far)
RUISH.push((V,c0,t)=>{const p=ruiCupAt();if(!p||!ruiOnS(p[0],p[1],360))return;const c=ruiCupEye(p[0],c0),hw=RUIGI.hw,n=9,T=ruiPourTx(),H_=RUIPR.w,q=u=>{const h=p[2]+(hw-p[2])*u*u;return c.pr(p[0]+Math.sin(t*1.3+u*3)*1.6*u,p[1]+16*Math.sqrt(u),h)};X.save();X.imageSmoothingEnabled=false;{const S=(V.RUD||[]).find(S=>S.k=='cliff');if(S){X.beginPath();pkmTrace(X,S.P);X.clip()}}   // (what is under the ground is seen only through the gorge's opening)
 // the stream, wider as it falls
 for(let i=0;i<n;i++){const a=q(i/n),b=q((i+1)/n),w=H_*(.62+.5*i/n),y=(t*210+i*0)%256,sh=256/n,sy=((i*sh-y)%256+256)%256;for(const[u,l]of sy+sh>256?[[0,256-sy],[256-sy,sh-(256-sy)]]:[[0,sh]]){const y0=a[1]+(b[1]-a[1])*u/sh,y1=a[1]+(b[1]-a[1])*(u+l)/sh,x0=a[0]+(b[0]-a[0])*u/sh;X.globalAlpha=.86;X.drawImage(T,0,u?0:sy,32,l,x0-w/2,Math.min(y0,y1),w,Math.abs(y1-y0)+.8)}}
 // where it meets the river: foam, rings of light
 const b=q(1);for(let i=0;i<4;i++){const u=(t*.45+i/4)%1;X.globalAlpha=.7*(1-u);X.strokeStyle='#8ff0d8';X.lineWidth=2;X.beginPath();X.ellipse(b[0]+u*14,b[1],8+u*58,4+u*24,0,0,7);X.stroke()}for(let i=0;i<16;i++){const u=(t*1.6+i*.37)%1,a=i*2.4;X.globalAlpha=.9*(1-u);X.fillStyle=i%3?'#c8fff0':'#6fd8c2';X.fillRect(Math.round(b[0]+Math.cos(a)*u*26),Math.round(b[1]+Math.sin(a)*u*9-Math.sin(u*3.14)*18),2,2)}
 X.imageSmoothingEnabled=true;X.globalAlpha=.5+.05*Math.sin(t*2);X.drawImage(ruiHalo(0,1),b[0]-120,b[1]-70,240,140);const a=q(0);X.globalAlpha=.6;X.drawImage(ruiHalo(0,1),a[0]-60,a[1]-50,120,100);X.restore()});
// on the water: the light drifts off with the river
RUIDW.push((S,g,c,t)=>{const p=ruiCupAt();if(!p||S.k!='cliff')return;const G=RUIPR,b=c.pr(p[0],p[1]+16,S.hw);g.save();g.globalCompositeOperation='lighter';g.imageSmoothingEnabled=true;for(let i=0;i<9;i++){const u=(i+(t*.12)%1)/9,x=b[0]+u*G.run*.86,r=80+u*130;if(x<cam.x-r||x>cam.x+W+r)continue;g.globalAlpha=.34*Math.sin(Math.min(1,u*5+.3)*1.57)*(1-u);g.drawImage(ruiHalo(0,1),x-r,b[1]-r*.34+Math.sin(i*2.1)*14*u,r*2,r*.72)}g.imageSmoothingEnabled=false;
 for(let i=0;i<70;i++){const u=(ruiR(i,1,71)+t*(.028+ruiR(i,2,71)*.02))%1,x=b[0]+u*G.run,y=b[1]+(ruiR(i,3,71)-.5)*(20+110*Math.sqrt(u));if(x>cam.x+W||x<cam.x-20)continue;g.globalAlpha=(1-u)*(.35+.5*Math.sin(t*2.2+i*1.7)**2);g.fillStyle=i%4?'#6fd8c2':'#d6fff2';g.fillRect(Math.round(x),Math.round(y),4+Math.round(ruiR(i,4,71)*12),i%3?1:2)}g.restore()});
RUILT.push((q,k,t)=>{const p=ruiCupAt();if(!p||!ruiOnS(p[0],p[1],RUIPR.light+300))return;const c=ruiCupEye(p[0],pkmEye()),a=c.pr(p[0],p[1],p[2]),b=c.pr(p[0],p[1]+16,RUIGI.hw),r=RUIPR.light*(1+.02*Math.sin(t*2.1)),H_=ruiHalo(0,0);q.globalAlpha=Math.min(1,.72*k);q.drawImage(H_,a[0]-r*.8,a[1]-r*.8,r*1.6,r*1.6);q.globalAlpha=Math.min(1,.8*k);q.drawImage(H_,b[0]-r,b[1]-r*.62,r*2,r*1.24);for(let i=1;i<6;i++){const u=i/6;q.globalAlpha=Math.min(1,.5*(1-u)*k);q.drawImage(H_,b[0]+u*RUIPR.run*.86-170,b[1]-90,340,180)}});
// the slim falls beside him and the channels that feed them shine a little too
RUILT.push((q,k,t)=>{const V=HS.PV,c=pkmEye(),H_=ruiHalo(0,0);for(const S of V.RUD||[])for(const f of S.F||[]){if(f.k!='glow')continue;const x=(f.a[0]+f.b[0])/2,y=(f.a[1]+f.b[1])/2;if(!ruiOnS(x,y,260))continue;for(let i=0;i<4;i++){const u=i/3,p=c.pr(x,y+34*u,S.hw*u),r=60+u*70;q.globalAlpha=Math.min(1,(.42+.2*u+.05*Math.sin(t*2+i))*k);q.drawImage(H_,p[0]-r,p[1]-r*.8,r*2,r*1.6)}}
 for(const f of V.RUW||[])if(f.kd=='light'){const b=f.bb,v=b.y1-b.y0>=b.x1-b.x0,L=v?b.y1-b.y0:b.x1-b.x0;for(let u=30;u<L;u+=78){const x=v?(b.x0+b.x1)/2:b.x0+u,y=v?b.y0+u:(b.y0+b.y1)/2;if(!ruiOnS(x,y,90))continue;q.globalAlpha=Math.min(1,(.3+.05*Math.sin(t*1.4+u))*k);q.drawImage(H_,x-74,y-66,148,132)}}});
RUISH.push((V,c,t)=>{for(const S of V.RUD||[])for(const f of S.F||[]){if(f.k!='glow')continue;const x=(f.a[0]+f.b[0])/2,y=(f.a[1]+f.b[1])/2,p=c.pr(x,y+34,S.hw);if(!ruiOnS(x,y,260))continue;X.globalAlpha=.4+.05*Math.sin(t*2.2+x);X.drawImage(ruiHalo(0,1),p[0]-62,p[1]-44,124,88)}});
