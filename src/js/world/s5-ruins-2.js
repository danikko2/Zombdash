//# world/s5-ruins-2.js — Temple of Nobody (map 24), second part: what is carved in stone (the tool itself: world/carve.js): the pillars of the great court with their stumps and drums, the man whose face is gone in all his sizes,
//# the giant in the gorge (Dec 25, 2026). Its functions and constants start with rui / RUI.

// a kind of piece of this map: what it is called, its builder v → model, what of it is solid (x0, y0, x1, y1 from its middle, or several, or a circle [x, y, r]), more for spReg
if(typeof EDCAT!='undefined'&&!EDCAT.some(c=>c[0]=='temple'))EDCAT.splice(EDCAT.findIndex(c=>c[0]=='signs'),0,['temple','Jungle temple']);
const ruiReg=(k,n,m,b,o={})=>{spReg(k,Object.assign({n,cat:'temple',m:v=>{try{return m(v)}catch(e){ruiSay(k,e);return null}},d:0,w:60,h:60,c:0},o));if(b)CMFTB[k]=Array.isArray(b)?(Array.isArray(b[0])?{bs:b,s:1,...(o.so?{so:1}:{})}:b.length==3?{c:b,s:1,...(o.so?{so:1}:{})}:{b,s:1,...(o.so?{so:1}:{})}):b};

// ================= the great court =================
// The arena of wave 20: its middle, half its size (a platform in black water, an open causeway in the middle of each side), and its twelve pillars. The map's script (tools/gen/section5-ruins.js) puts them there; a copy in the Workshop may move them
// RUISLAB: its slabs lie on a straight grid (they jump when the guardian strikes the ground)
const RUICOURT={x:2048,y:1790,rx:550,ry:450,cw:80,m:140},RUISLAB={x:1504,y:1342,w:64,h:64},RUIPIL=[[-170,-150],[170,-150],[-170,150],[170,150],[-400,-180],[400,-180],[-400,180],[400,180],[-250,-340],[250,-340],[-250,340],[250,340]].map(([a,b])=>[RUICOURT.x+a,RUICOURT.y+b]);
const RUIPL={r:33,h:150};   // a pillar: how thick, how high
// what is carved into a band: how far round (0..1 of one picture), how high (0..1) → 1 the figure, 0 the ground behind it. k 0: a cup; 1: a little man who falls, 2: one who stands with his arms up (nobody has a face)
const RUIGLY=[(u,v)=>{const x=Math.abs(u-.5);return v>.42?x<.17+(v-.42)*.24&&v<.9:v>.2?x<.055:v>.08&&x<.17},(u,v)=>Math.hypot(u-.2,(v-.42)*.9)<.12||Math.abs(v-.36+Math.sin(u*6)*.05)<.1&&u>.3&&u<.86||u>.6&&u<.68&&v>.4&&v<.62,(u,v)=>{const x=Math.abs(u-.5);return Math.hypot(x,(v-.76)*.9)<.125||v>.26&&v<.64&&x<.1+(.64-v)*.1||v>.56&&v<.9&&Math.abs(x-.2-(v-.56)*.18)<.055||v>.08&&v<=.28&&Math.abs(x-.075)<.05}];
const RUIBAND={n:8,h:24,at:[30,96]};   // a pillar's two carved bands: how many pictures round it, how high, where they begin
function ruiBand(a,z,sd){for(let i=0;i<2;i++){const v=(z-RUIBAND.at[i])/RUIBAND.h;if(v<0||v>1)continue;if(v<.09||v>.91)return 2;const w=((a/6.28319*RUIBAND.n)%1+1)%1;return RUIGLY[(sd+i*2+(i?Math.floor((a/6.28319*RUIBAND.n+RUIBAND.n)%RUIBAND.n)%2:0))%3](w,v)?1:0}return-1}
// a pillar of granite: a square foot, a round shaft with two carved bands, a broad square head; sd: which of its four looks
function ruiPillarSpec(sd,o={}){const r=RUIPL.r-3,H_=RUIPL.h,B=RUIB,top=o.top||H_,shaft=(a,z)=>{const b=ruiBand(a,z,sd);return r-1.6*(z-14)/112+(b==2?1.8:b==1?1.4:b==0?-1.4:0)+(ruiN3(Math.cos(a)*3,Math.sin(a)*3,z/16,sd+31)-.5)*2.4-(Math.abs((z-14)%28)<1.1?1.3:0)},
  P=[B.block(0,0,5,38,38,5,1.6),B.col(0,0,9,17,35,{e:3}),B.col(0,0,14,Math.min(top,128),shaft,{m:r+4})];
 if(top>=H_-1)P.push(B.any([-38,-38,122,38,38,137],(x,y,z)=>{const u=ruiCl((z-122)/15,0,1),R=r-2+u*u*7;return Math.max(Math.hypot(x,y)-R,122-z,z-137)*.9},2),B.block(0,0,143,37,37,7,1.4));
 // knocked about: a corner of the head gone, a bite out of the foot, chips along the shaft
 const c=[[1,1],[-1,1],[1,-1],[-1,-1]][sd%4];if(top>=H_-1)P.push(B.ball(c[0]*41,c[1]*41,148,15+sd%3*3,14,12,0,1));P.push(B.ball(-c[0]*42,c[1]*40,6,12,11,10,0,1));for(let i=0;i<8;i++){const a=pvHash(i,sd,9321)*6.283,z=18+pvHash(i,sd,9322)*104,e=3+pvHash(i,sd,9323)*4;P.push(B.ball(Math.cos(a)*(r+1.4),Math.sin(a)*(r+1.4),z,e,e,e*1.3,0,1))}
 if(o.cut)P.push(...o.cut);return{w:40,d:40,z0:0,z1:o.z1||H_,st:2,q:1,P,sd,t0:1.5,moss:.34+sd%3*.08,mz:40,crack:[[8,28,64+sd*9,.7,.1,.5,40],[-14,20,92-sd*6,.5,-.2,-.6,34]],tone:(x,y,z,gx,gy,gz)=>{if(z<14||z>126||gz>.6)return 0;const b=ruiBand(Math.atan2(y,x),z,sd);return b==2?-.5:b==1?-1.1:b==0?1.3:0},...(o.more||{})}}
const ruiPillarC=sd=>ruiCarve('pillar'+sd,()=>ruiPillarSpec(sd));
const RUIPLHD=[[-37,-37,37,37,0,10],[-31,-31,31,31,10,136],[-37,-37,37,37,136,150]],RUIPLSH=[[-34,-34,34,34,0,150]];
// (var under .5: one of its four looks; .5 and up: broken off, the guardian has run into it. What is left then is hers: bosses/petra.js ptrStump, or the plain stump below)
ruiReg('ruipillar','Great pillar of granite (var 0 to .49: its looks, .5 and up: broken off)',v=>{const k=v.o&&+v.o.vr||0;if(k>=.5)return typeof ptrStump=='function'?ptrStump(v):ruiStump(v);return ruiFig(v,ruiPillarC(Math.floor(ruiCl(v.o&&v.o.vr!=null?k*2:ruiH(v,1),0,.999)*4)),{hide:RUIPLHD,sh:RUIPLSH})},[0,0,33],{w:80,h:150});
// what is left of one: its foot and a jagged piece of the shaft (ruistump); a drum of a fallen one lying on its side (ruidrum: rot 0 lies east to west, 90 north to south)
const ruiStumpC=sd=>ruiCarve('stump'+sd,()=>{const S=ruiPillarSpec(sd,{top:64,z1:62}),B=RUIB;S.P.push(B.any([-40,-40,22,40,40,70],(x,y,z)=>{const a=Math.atan2(y,x),h=26+13*Math.sin(a*2+sd)+9*Math.sin(a*5+sd*2)+(ruiN3(x/7,y/7,1,sd+41)-.5)*22;return h-z},0,1));S.crack=[];return S});
const ruiStump=v=>ruiFig(v,ruiStumpC(Math.floor(ruiH(v,2)*3.999)),{hide:[[-37,-37,37,37,0,10],[-29,-29,29,29,10,38]],sh:[[-32,-32,32,32,0,36]]});
ruiReg('ruistump','Stump of a great pillar',ruiStump,[0,0,33],{w:80,h:62,so:1});
// one drum of the pillar as a piece built of faces (a carving cannot be turned over in the air, this can: world/wreck.js wrkPose): h high, i which of its drums (its bands, its cracks), v where it stands. For the guardian, who sends them tumbling
const ruiDrumTx=(h,i)=>ruiTx('drumside|'+h+'|'+i,216,h*2,(q,W_,H_)=>{const T=RUIRMP.stone;for(let y=0;y<H_;y+=2)for(let x=0;x<W_;x+=2){const a=x/W_*6.28319,z=h-y/2,b=i%2?ruiBand(a,RUIBAND.at[0]+z/h*RUIBAND.h,i):-1,n=ruiN(x/16,y/14,W_/16|0,9,i+9331)*1.7+pvHash(x>>1,y>>1,i+9332)*1.2,t=2.1+n+(b==2?-.6:b==1?-1.1:b==0?1.2:0)+(y<3?-.8:y>H_-5?1.4:0);spR(q,T[ruiCl(Math.round(t),0,7)],x,y,2,2)}for(let k=0;k<2;k++){let u=pvHash(k,i,9333)*W_,y=0;while(y<H_){spR(q,T[6],u,y,1.4,2);u+=(pvHash(y,k+i,9334)-.5)*5;y+=2}}});
const ruiDrumEnd=()=>ruiTx('drumend',64,64,q=>{const T=RUIRMP.stone;for(let y=0;y<64;y+=2)for(let x=0;x<64;x+=2){const d=Math.hypot(x-32,y-32);spR(q,T[ruiCl(Math.round(2.4+pvHash(x>>1,y>>1,9335)*1.8+(d>27?1:0)+(Math.abs(d-14)<1.4?1:0)+(d<4?3:0)),0,7)],x,y,2,2)}});
function ruiDrum(v,h=26,i=0){const K=pvpKit(v,0),{W3,V3}=K.Fr,r=RUIPL.r-3,n=16,T=ruiDrumTx(Math.round(h),i),E=ruiDrumEnd(),p=(a,z)=>W3(Math.cos(a)*r,Math.sin(a)*r,z);
 for(let k=0;k<n;k++){const a=k/n*6.28319,b=(k+1)/n*6.28319,m=(a+b)/2,A=p(a,h),B=p(b,h),l=Math.hypot(B[0]-A[0],B[1]-A[1]),u=T.width/n;K.F.push({P:[p(a,0),p(b,0),B,A],n:V3(Math.cos(m),Math.sin(m),0),col:RUIRMP.stone[3],tex:T,O:[A[0]-(B[0]-A[0])*k,A[1]-(B[1]-A[1])*k,h],Ua:[(B[0]-A[0])/u,(B[1]-A[1])/u,0],Va:[0,0,-h/T.height]});void l}
 for(const z of[0,h])K.F.push({P:Array.from({length:n},(_,k)=>p(k/n*6.28319,z)),n:[0,0,z?1:-1],col:RUIRMP.stone[2],tex:E,O:W3(-r,-r,z),Ua:V3(r*2/64,0,0),Va:V3(0,r*2/64,0)});
 const O=Array.from({length:12},(_,k)=>{const q=p(k/12*6.28319,0);return[q[0],q[1],0]});K.S.push({P:O.map(q=>[q[0],q[1],h]),lo:0});K.hide(O,0,h);return K.done(h)}
const ruiDrumC=(sd,ns)=>ruiCarve('drum'+sd+ns,()=>{const B=RUIB,r=29,l=34,f=(a,z,b)=>{const R=Math.hypot(a,z-r)-r-(ruiN3(a/6,b/9,z/6,sd+51)-.5)*3+(Math.abs(b)>l-9&&Math.abs(b)<l-6?1.4:0),e=l+(ruiN3(a/8,z/8,3,sd+52)-.5)*9*(b>0?1:.3)-Math.abs(b);return Math.max(R,-e)*.96};return{w:ns?32:42,d:ns?42:32,z0:0,z1:60,st:2,q:1,P:[B.any(ns?[-32,-42,0,32,42,60]:[-42,-32,0,42,32,60],ns?(x,y,z)=>f(x,z,y):(x,y,z)=>f(y,z,x))],sd,moss:.5,mz:26}});
ruiReg('ruidrum','Drum of a fallen pillar (rot 0: lies east to west, 90: north to south)',v=>{const ns=Math.round((((+(v.o&&v.o.r)||0)%180)+180)%180/90)%2;return ruiFig(v,ruiDrumC(Math.floor(ruiV(v)*2.999),ns),{hide:[ns?[-26,-34,26,34,0,54]:[-34,-24,34,26,0,54]],sh:[ns?[-24,-34,24,34,0,50]:[-34,-24,34,24,0,50]]})},{b:[-36,-26,36,28],s:1},{w:90,h:84});

// ================= the man whose face is gone =================
// Always the same one: broad, a mane of hair, a cloak with two round clasps, a belt, a club on his left shoulder, his right hand held out with a cup. Written down 100 units high, k makes him as large as one likes.
// o: face: 0 struck off (a hollow full of chisel marks), 1 whole but for the nose; cup, club: 0 broken off; arm: 1 the hand with the cup reaches further out; foot: a plinth so high; sd
function ruiManP(k,o={}){const B=RUIB,P=[],sd=o.sd||0,f0=o.foot||0,Z=z=>f0+z*k,ball=(x,y,z,a,b,c,m=0,s)=>P.push(B.ball(x*k,y*k,Z(z),a*k,b*k,c*k,m*k,s)),limb=(a,b,r,q,m=0,s)=>P.push(B.limb([a[0]*k,a[1]*k,Z(a[2])],[b[0]*k,b[1]*k,Z(b[2])],r*k,q*k,m*k,s));
 if(f0){P.push(B.block(0,0,f0*.3,27*k,23*k,f0*.3,1.2),B.block(0,0,f0*.78,24*k,20*k,f0*.24,1.2))}
 // cloak: a heavy sheet behind him, in folds
 P.push(B.any([-27*k,-21*k,Z(3),27*k,-4*k,Z(74)],(x,y,z)=>{const u=x/k,v=y/k,w=(z-f0)/k,hw=24-(w-3)*.04+(w>58?-(w-58)*.42:0),c=-12.6+u*u*.011+Math.sin(u*.62+sd)*1.1*(1-w/90);return Math.max(Math.abs(v-c)-2.6,Math.abs(u)-hw,3-w,w-73)*k*.9},2*k));
 // boots, legs, the skirt of his tunic, belt
 for(const s of[-1,1]){ball(s*9,6.5,3.6,6.2,9.4,4.6,1.5);limb([s*8.6,1,5],[s*7.6,0,36],6.4,7.6,2);ball(s*8.4,1,16,7.6,7.4,2.2,.6)}
 P.push(B.any([-20*k,-16*k,Z(24),20*k,17*k,Z(50)],(x,y,z)=>{const w=(z-f0)/k,a=Math.atan2(y,x),t=(50-w)/26,r=1+t*.12+Math.sin(a*11+sd)*.035*t;return Math.max((Math.hypot(x/(15.6*k),y/(12.6*k))-r)*12.6*k,Z(25)-z,z-Z(49))*.9},2.5*k));
 ball(0,0,47,17.2,13.6,3.4,.5);ball(0,13.2,47,4.6,2.4,4.2,.4);
 // body, shoulders, clasps, neck
 ball(0,0,58,16.6,12.4,15,4);ball(0,1.4,65,20.4,13,10.4,5);for(const s of[-1,1]){ball(s*20.4,0,69,8.6,8.4,8,3);ball(s*12,10.8,73,3.1,2.4,3.1,.4)}limb([0,0,70],[0,.6,78],7,6.4,3);
 // the round cross on his chest, worn
 P.push(B.any([-7.4*k,9*k,Z(56),7.4*k,17*k,Z(71)],(x,y,z)=>{const u=x/k,v=(z-f0)/k-63.6,r=Math.hypot(u,v),d=Math.min(Math.abs(r-4.4)-1.1,Math.max(Math.abs(u)-1,Math.abs(v)-7),Math.max(Math.abs(v)-1,Math.abs(u)-7));return Math.max(d,Math.abs(y/k-13.4)-1.5)*k},.5*k));
 // head
 ball(0,1,87,10.6,10.8,12.4,2);
 if(o.face){limb([-7,9.6,91],[7,9.6,91],2,2,1.2);for(const s of[-1,1]){ball(s*4.4,12,87.6,2.5,2.6,1.7,.5,1);ball(s*4.4,10.6,87.6,1.7,1.4,1.2,.2);ball(s*6,8.4,83.6,3.6,3.4,3,1.5)}ball(0,9.4,79.6,7,4.6,4.8,2);ball(0,11.8,83.4,4.6,1.9,1.5,.8);limb([-3.2,13.6,81.2],[3.2,13.6,81.2],.9,.9,.2,1);limb([-4.6,13,82.4],[-3.2,13.6,81.2],.7,.8,.2,1);limb([4.6,13,82.4],[3.2,13.6,81.2],.7,.8,.2,1);ball(0,12.6,86.6,1.8,1.8,2.6,.6,1)}
 // his mane: locks all round, open in front
 ball(0,-1.6,97,13.4,11.6,6.4,2);ball(0,-7.4,84,14.4,7.4,17,3);for(const s of[-1,1]){ball(s*11.6,1.4,91,5,8,8.4,2);ball(s*13.2,1.8,82,4.8,6.6,9,2);ball(s*14.6,1,73.4,4.4,5.8,7,2);ball(s*9.4,5.6,97.4,5,5,4.4,2);for(let i=0;i<4;i++){const a=.5+i*.55;limb([s*Math.cos(a)*9,-2+i*-1.6,98-i*2],[s*(13+i*1.5),-1-i*1.8,80-i*7],1.8,1.1,1)}}
 // the arm that holds the club: up to his shoulder; the club over it
 limb([20.6,0,68],[27.4,3,54],7,5.8,2);limb([27.4,3,54],[19.4,12,62],5.8,4.8,1.5);ball(18.4,12.8,63.4,5.2,4.8,4.8,1);
 if(o.club!==0){limb([15.4,15,55],[25.4,-6.4,92],2.3,2.3,.3);P.push(B.any([15*k,-24*k,Z(88),41*k,4*k,Z(112)],(x,y,z)=>{const p=x/k-28,q=y/k+10.6,w=(z-f0)/k-100,l=Math.sqrt(p*p+q*q+w*w);if(l>14||l<5)return(l-9)*k;const a=Math.atan2(q,p),e=Math.asin(ruiCl(w/l,-1,1));return(l-8.6-1.9*Math.max(0,Math.cos(a*7))*Math.cos(e))*k*.85},.4*k))}else ball(17,14,59,3.4,3.4,3.4,0,1);
 // the arm with the cup
 const r=o.arm||0,H=[-19-r*9,20+r*7,57+r*2];limb([-20.6,0,68],[-27-r*2,5+r*3,54+r*2],7,5.8,2);if(o.cup!==0){limb([-27-r*2,5+r*3,54+r*2],H,5.8,4.6,1.5);ball(H[0],H[1]+1,H[2]+1,5.4,5.2,4.6,1);const c=[H[0]+.6,H[1]+4,H[2]+3];P.push(B.col(c[0]*k,c[1]*k,Z(c[2]),Z(c[2]+3),3.4*k,{e:.4*k}),B.col(c[0]*k,c[1]*k,Z(c[2]+2),Z(c[2]+13),(a,z)=>(4.6+((z-f0)/k-c[2]-2)*.36)*k,{m:9.4*k}),B.col(c[0]*k,c[1]*k,Z(c[2]+5),Z(c[2]+14),(a,z)=>(2.8+((z-f0)/k-c[2]-2)*.36)*k,{m:7.8*k,sub:1}));P.cup=[c[0]*k,c[1]*k,Z(c[2]+12)]}else ball(-27,9,51,5.4,6,5.6,0,1);
 // his face: somebody stood on a ladder
 if(!o.face){ball(0,14.4,87,10,7.6,12,.6,1);for(let i=0;i<9;i++){const a=pvHash(i,sd,9341)-.5,b=pvHash(i,sd,9342)-.5,c=.5+pvHash(i,sd,9343)*.7,x=a*13,z=87+b*17,l=3+pvHash(i,sd,9344)*3;limb([x-Math.cos(c)*l,8.8,z+Math.sin(c)*l],[x+Math.cos(c)*l,8.2,z-Math.sin(c)*l],.9,1.3,0,1)}}
 return P}
// his size round him at k: [half across, half deep, how high]
const ruiManS=(k,o={})=>({w:46*k+2,d:(32+(o.arm?9:0))*k+4,z0:0,z1:(o.foot||0)+111*k});
// what of him is in the chisel marks is pale and rough (the stone there never had time to weather)
// (his mane: strands that fall from the crown of his head)
const ruiManTone=(k,o)=>(x,y,z,gx,gy,gz)=>{const u=x/k,v=y/k,w=(z-(o.foot||0))/k;if(w>67&&w<106&&(Math.abs(u)>8.6||v<1.5||w>94.5)&&Math.hypot(u,v+1.6)<21&&!(w<76&&v>6&&Math.abs(u)<16)){const a=Math.atan2(v+1.6,u),q=Math.sin(a*(k>2?34:20)+Math.sin(w*.22+a*2)*1.3+(o.sd||0));return q>.5?1.7:q<-.45?-.7:.2}
 // folds of the cloak, a hem on the tunic
 if(v<-8&&w<72&&w>3)return Math.sin(u*(k>2?1.5:1.1)+(o.sd||0))>.62?1.2:0;if(w>25&&w<27.6&&v>-10)return 1.1;if(!o.face&&w>73&&w<101&&v>4.5&&Math.abs(u)<10.5&&gy>.3)return-1.5+(pvHash(Math.round(u*2+w*2),Math.round(w*1.4-u),9345)-.5)*2.4;return 0};

// ---- in the avenue: 118 high on a plinth of 20; three of them, each has lost something else ----
const RUIMEN=[{sd:1},{sd:2,cup:0},{sd:3,club:0},{sd:4,face:1}];
const ruiManC=i=>{const o=Object.assign({foot:20},RUIMEN[i]),k=1.06;return ruiCarve('man'+i,()=>({...ruiManS(k,o),st:2,q:1,P:ruiManP(k,o),sd:i*3,t0:1.1,moss:.42,mz:30,tone:ruiManTone(k,o),crack:i==1?[[-10,8,70,.5,.2,.8,60]]:i==2?[[12,6,96,-.6,.3,.7,50]]:[]}))};
const RUIMANH=k=>[[-26*k,-21*k,26*k,20*k,0,20],[-22*k,-15*k,22*k,13*k,20,20+74*k],[-15*k,-11*k,15*k,11*k,20+74*k,20+103*k]];
ruiReg('ruiman','Statue without a face (var: one of three)',v=>{const C=ruiManC(Math.floor(ruiV(v)*2.999));return ruiFig(v,C,{hide:RUIMANH(1.06),sh:[[-24,-18,24,16,0,96],[-14,-10,14,10,96,124]],fy0:-24,fy1:24})},{b:[-28,-24,28,24],s:1},{w:96,h:150});
// ---- the one they missed: a great fig has grown round him, he looks out between its roots, whole but for the nose ----
const ruiWholeC=()=>ruiCarve('whole',()=>{const k=1.5,o={foot:16,sd:4,face:1},B=RUIB,L=[],chain=(q,r0,r1)=>{for(let i=1;i<q.length;i++){const u=(i-1)/(q.length-1),v=i/(q.length-1);L.push(B.limb(q[i-1],q[i],r0+(r1-r0)*u,r0+(r1-r0)*v,3))}};
 L.push(B.limb([4,-50,0],[-2,-44,206],33,27,4));for(const s of[-1,1]){chain([[s*14,-34,196],[s*42,-14,166],[s*50,12,110],[s*43,30,46],[s*58,44,0]],9,13);chain([[s*22,-30,176],[s*60,-26,110],[s*70,-8,50],[s*84,10,0]],8,12);chain([[s*8,-26,204],[s*31,14,176],[s*32,30,128],[s*24,36,70],[s*12,44,26],[s*22,56,0]],5,7)}
 chain([[-44,24,84],[-16,38,66],[14,38,74],[44,24,96]],5,4.6);chain([[-46,26,40],[-6,42,30],[30,40,44],[46,28,36]],5.4,5);chain([[34,28,122],[10,36,108],[-12,37,92],[-34,30,60]],3.6,3);
 const at=(x,y,z)=>{for(const b of L)if(x>b.b[0]-2&&x<b.b[3]+2&&y>b.b[1]-2&&y<b.b[4]+2&&z>b.b[2]-2&&z<b.b[5]+2&&b.f(x,y,z)<1.6)return true;return false},P=ruiManP(k,o).concat(L),T=ruiManTone(k,o);
 return{w:98,d:88,z0:0,z1:208,st:2,q:1.5,P,sd:4,t0:1,moss:.36,mz:44,mn:16,rmp2:'wood',alt:at,tone:(x,y,z,gx,gy,gz)=>at(x,y,z)?.6+(Math.sin(z*.3+x*.16+ruiN3(x/9,y/9,z/18,66)*7)>.72?1:0):T(x,y,z,gx,gy,gz)}});
ruiReg('ruiwhole','Statue that still has its face (but for the nose), held by a fig',v=>ruiFig(v,ruiWholeC(),{hide:[[-60,-78,60,-20,0,200],[-54,-20,54,44,0,120],[-30,-16,30,26,120,200]],sh:[[-50,-70,50,30,0,180]],fy0:-80,fy1:60}),{b:[-66,-80,66,50],s:1},{w:200,h:290});

// ---- the giant: he stands on the bottom of the gorge, his chest as high as its rim ----
const RUIGI={x:2048,y:3096,k:3.45,h0:-196,hw:-160,q:2,arm:1};   // where he stands, how large (100 units high × k), how deep his feet are, how high the water stands round his knees, how coarse his cells are
const ruiGiantC=()=>ruiCarve('giant',()=>{const k=RUIGI.k,o={sd:5,arm:RUIGI.arm},P=ruiManP(k,o);RUIGI.cup=P.cup;return{...ruiManS(k,o),st:2,q:RUIGI.q,P,sd:7,t0:1,noise:22,course:[46,74],moss:.4,mz:150,wet:34,tone:ruiManTone(k,o),crack:[[-40,20,200,.6,.2,.6,170],[60,10,120,-.5,.1,.8,130]]}});
// (seen from far to the side they lean only so far, as parked cars do: depth-order.js; the giant would lie down otherwise)
for(const k of['ruigiant','ruiman','ruiwhole'])DPV.k.add(k);
ruiReg('ruigiant','The giant without a face (stands in deep water)',v=>{const C=ruiGiantC(),k=RUIGI.k;return ruiFig(v,C,{h0:RUIGI.h0,nosh:1,dr:{z0:RUIGI.hw-RUIGI.h0+1},hide:[[-24*k,-16*k,24*k,16*k,-20,RUIGI.h0+76*k],[-15*k,-11*k,15*k,11*k,RUIGI.h0+74*k,RUIGI.h0+104*k]],fy0:-60,fy1:60})},null,{w:320,h:400});
// (in the water: his picture upside down, rings round his legs where the river parts)
RUIDW.push((S,g,c,t)=>{if(S.k!='cliff'||!RUIGI.on)return;const G=RUIGI.on,k=RUIGI.k;if(!ruiOnS(G.x,G.y,420))return;c=Object.assign({},c,dpEye(G.x,c));c.pr=dpPr(c,PVZ);ruiMirror(g,c,ruiGiantC(),G.x,G.y+6,RUIGI.h0,S.hw,{t,al:.4,top:230,n:27});for(const s of[-1,1]){const p=c.pr(G.x+s*8*k,G.y+8,S.hw);for(let i=0;i<4;i++){const u=(t*.34+i/4+(s>0?.13:0))%1;g.strokeStyle='rgba(206,236,238,'+(.62*(1-u)).toFixed(2)+')';g.lineWidth=2;g.beginPath();g.ellipse(p[0]+u*30,p[1],24+u*52,13+u*20,0,0,7);g.stroke()}g.fillStyle='rgba(226,246,246,.6)';for(let i=0;i<9;i++){const a=i*.7+Math.sin(t*2+i)*.2;g.fillRect(Math.round(p[0]+Math.cos(a)*(25+i%3*3)),Math.round(p[1]+Math.sin(a)*(13+i%3)),5+i%4,2)}}});
RUIMK.push((V,d)=>{const o=(d.obj||[]).find(o=>o.k=='ruigiant');RUIGI.on=o?{x:o.x,y:o.y}:null});
