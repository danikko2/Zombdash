// A simulated player for the ocean fight with Gill (bosses/sea-*.js): plays it with real lives and real ammunition and says how it went, for measuring how hard it is after numbers were changed.
// Not a person: a script with a reaction time (0.3 to 0.45 s) that overlooks one mark in four. Compare builds with it, don't take its word for how the fight feels.
//   node tools/bots/sea.js [STYLE] [PLAYERS] [GUN] [SEED] [MAX SECONDS]
//   STYLE: good (steers and walks as George says), circles (steers in circles all the time), nobody (never takes the wheel), stern (only stands at the stern); GUN: its number in WP (0 the pistol)
//   BOTHTML=other.html measures another build. One line a run: won or lost, lives, seconds, hearts lost, what hit him.
const H=require('../lib/headless');const [,,style='good',np='1',gun='3',seed='1',maxS='600']=process.argv;
let s=+seed*7919+17;Math.random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
const T=`
boot();S.lm='off';S.ac.un=[0];S.ac.tut=1;S.ac.cp=CORD.length;S.ac.bm=[0,1,2].map(()=>CORD.reduce((v,m)=>m==21?v:v|1<<m,0));
const NP=${+np},GUN=${+gun},STY='${style}';
mapId=21;S.mp=21;setGM('c');sel=0;if(NP>1){const G=n=>({name:'P'+n,xp:0,lv:1,sp:0,sk:{},pts:0,un:[0,2,3],cp:CORD.length});S.prof=[G(2),G(3),G(4)];LBY={s:[{inp:'km',ac:S.ac,ci:0,v:0,rdy:1},...S.prof.slice(0,NP-1).map((a,i)=>({inp:i,ac:a,ci:i+1,v:1,rdy:1}))]};startMP()}else start();
MSE.on=0;drawW=function(){};draw=function(){};wave=19;zs=[];toSp=0;BRK=null;nextWave();banner=0;tick(3);GEO.ph='sail';seaStart();
for(const p of PL){p.own=[p.cur,GUN];p.cur=GUN;p.am=p.am||{};for(const k in AMI)p.am[k]=AMI[k].max;p.mag=p.mag||{}}
const B=PL.map((p,i)=>({see:{},u:-60,v:0,r:.3+.15*Math.random()}));
const markOf=()=>{const A=SEA.G&&SEA.G.A,L=[];if(!A)return L;if(A.k=='claw')for(const c of A.L||[])if(c.s<=1)L.push({u:c.u,v:c.v,r:SEAC.clR,id:c});if(A.k=='bite'&&A.s<=1){const o=seaO(A.m.x,A.m.y),q=seaD(o[0],o[1]);L.push({u:q[0],v:q[1],r:A.R,id:A,sea:1})}if(A.k=='tail'&&A.s<=1)L.push({band:1,u:A.u,r:SEAC.tlB,id:A});return L};
const HR={};{const f=seaSmite;seaSmite=function(){const k=SEA.G&&SEA.G.A?SEA.G.A.k:'-',n=f.apply(this,arguments),h=HR[k]||(HR[k]=[0,0]);h[0]++;h[1]+=n;return n}}
let T0=0,dmg=PL.map(()=>0),die=0,by={},cnt={},opn=0,seen=null,tot=0,wst=0;const hp0=new Map();
const inp0=inp;inp=function(p){const i=PL.indexOf(p),b=B[i],E=SEA,G=E&&E.G,at=SEA&&SEA.helm===p;let mx=0,my=0,fire=false;if(!E||!alive(p))return{mx,my,fire};const f=seaFeet(p),t=E.t;
 // aim: what is open, else what is aboard near him, else his face
 let z=null;if(G){const o=G.op&&G.Z[G.op.k=='head'?'face':G.op.k];if(o&&!(o.alt>4))z=o;const n=zs.filter(q=>q.hp>0&&!q.sea&&Math.hypot(q.x-p.x,q.y-p.y)<(q.brd?120:170)).sort((a,c)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(c.x-p.x,c.y-p.y))[0];if(n)z=n;if(!z){z=G.Z.face&&!(G.Z.face.alt>4)?G.Z.face:G.Z.hand0||G.Z.hand1||zs.find(q=>q.hp>0&&!q.sea)||null}}
 if(z){p.a=Math.atan2(z.y-p.y,z.x-p.x)+(Math.random()-.5)*.10;fire=Math.hypot(z.x-p.x,z.y-p.y)<620}
 const go=(u,v)=>{const d=Math.hypot(u-f[0],v-f[1]);if(d<6)return;const w=seaWay(f[0],f[1],u,v),q=seaW(w[0],w[1]),a=Math.atan2(q[1]-p.y-SEAF,q[0]-p.x);mx=Math.cos(a)*50;my=Math.sin(a)*50};
 const helmWant=i==0&&(STY=='circles'||STY=='good');
 if(at){const A=G&&G.A;let a=null,m=1;if(STY=='circles'){a=t*.9}
  else{const lag=(id,d)=>{if(!id)return 1;if(b.see.id!==id){b.see={id,t:t}}return t-b.see.t>d};
   if(E.wv&&!E.wv.hit&&lag(E.wv,.4))a=E.wv.w;else if(E.wh&&lag(E.wh,.4))a=Math.atan2(E.sy-E.wh.y,E.sx-E.wh.x);
   else if(A&&A.k=='bite'&&A.s==0&&lag(A,.35)){a=E.b.a;m=1}
   else if(A&&A.k=='under'&&A.s&&A.s<3&&lag(A,.4)){a=A.p&&Math.hypot(E.sx-A.p.x,E.sy-A.p.y)>40?Math.atan2(E.sy-A.p.y,E.sx-A.p.x):E.b.a;if(Math.abs(seaTurn(E.b.a,a))>1.4)a=E.b.a}
   else if(A&&A.k=='charge'&&A.p&&(A.s==1||A.s==2)&&lag(A,.4)){a=E.b.a;m=1}
   else if(A&&A.k=='claw'){const c=(A.L||[]).find(c=>c.s==0&&c.ho);if(c&&lag(c,.4)){seaUse(p)}a=E.b.a+.3;m=.5}
   else{a=E.b.a+.35;m=.55}}
  if(a!=null){mx=Math.cos(a)*50*m;my=Math.sin(a)*50*m}return seaIn2(p,mx,my,fire)}
 if(helmWant&&E.helm!==p&&!E.helm){const A=G&&G.A,c=A&&A.k=='claw'&&(A.L||[]).find(c=>c.ho&&c.s<2);if(c)go(0,0);else if(seaAtWheel(p)){seaUse(p)}else go(84,0);if(!c||f[0]<20)return{mx,my,fire}}
 if(STY=='still'){go(-90+i*20,(i-1)*24);return{mx,my,fire}}
 // on the deck: out of the marks after a moment
 let bad=null,mk_=0;for(const m of markOf()){b.ms=b.ms||new Map();let e=b.ms.get(m.id);if(!e)b.ms.set(m.id,e={t,no:Math.random()<(STY=='good'?.05:.25)});if(e.no||t-e.t<b.r)continue;mk_=1;if(m.band?Math.abs(f[0]-m.u)<m.r+16:Math.hypot(f[0]-m.u,f[1]-m.v)<m.r+18)bad=m}
 if(bad){if(b.dk!==bad.id){b.dk=bad.id;const R=bad.r+40,L=[f[0]-R*1.1,f[0]+R*1.1].map(u=>[u,Math.min(Math.abs(cl(u,-162,26)-bad.u),R)+(Math.random()-.5)*14]);b.dd=L[0][1]>L[1][1]?-1:1}go(cl(bad.u+b.dd*(bad.r+44),-162,26),cl(f[1],-38,38))}
 else if(MPn>1&&PL.some(q=>q!==p&&q.dn&&!q.dead)){const q=PL.find(q=>q!==p&&q.dn&&!q.dead),w=seaFeet(q);go(w[0]+12,w[1])}else if(mk_){/* safe where he stands */}else if(p.hp<p.mx&&DR.some(d=>d.k=='hp')){const d=DR.find(d=>d.k=='hp'),q=seaD(d.x,d.y+16);go(q[0],q[1])}else{const A=G&&G.A;if(A&&A.k=='jet'&&A.s<2&&STY!='stern'){const s=seaD(G.x,G.y)[1]>0?-1:1;go(79,s*52)}else{if(!b.w||t>b.w){b.w=t+2+Math.random()*3;b.u=STY=='stern'?-140+Math.random()*60:-150+Math.random()*165;b.v=-36+Math.random()*72}go(b.u,b.v)}}
 return{mx,my,fire}};
const seaIn2=(p,mx,my,fire)=>{SEA.in={x:cl(mx/50,-1,1),y:cl(my/50,-1,1)};return{mx:0,my:0,fire}};
SEAC.ca0=.5;SEAC.ca1=1;let lastA=null,log=[];
let guard=0;while(SEA&&SEA.ph!='fight'&&guard++<4000)tick(1);T0=SEA?SEA.t:0;const hpS=SEA.G.hp;let tm=[0,0,0,0];
const KB={},tries=[];let lost=0,first=0,tf=0,out='time up',dry=0;const L0=LIVES;const fin=()=>SEA&&(SEA.ph=='end'||SEA.ph=='cross');
while(tf<1800){if(fin()){out='WON';break}if(mode=='lifeo'){tries.push((SEA.pt|0)+'s at '+(SEA.G?(SEA.G.hp/SEA.G.mh*100|0):'?')+'%');lost++;lifeCont();for(const p of PL)hp0.set(p,p.hp);continue}if(mode!='play'){out=CWIN?'WON':'LOST';break}if(!SEA){out='gone';break}
 if(SEA.ph=='fight'){tf+=.016;if(!lost)first+=.016;for(const p of PL){const k=PL.indexOf(p);if(!hp0.has(p))hp0.set(p,p.hp);if(p.hp<hp0.get(p)){const d_=hp0.get(p)-p.hp;dmg[k]+=d_;const c_=SEA.G&&SEA.G.A?SEA.G.A.k:'crew';KB[c_]=(KB[c_]||0)+d_}hp0.set(p,p.hp);if(!amSt(p,p.cur)&&(p.am[AMT[p.cur]]||0)<1)dry+=.016/PL.length}}tick(1)}
console.log('RES '+[STY,NP+'p',WP[GUN].n,out,'lives lost '+lost+' of '+L0,'fight '+tf.toFixed(0),'last try '+(SEA&&SEA.ph?(SEA.pt||0):0).toFixed(0),'hearts '+(dmg.reduce((a,b)=>a+b,0)/NP).toFixed(1),'no ammo '+dry.toFixed(0),'mx '+PL[0].mx,'by '+Object.entries(KB).sort((a,b)=>b[1]-a[1]).map(q=>q.join(' ')).join(', '),'died '+tries.join(' + ')+(out=='LOST'&&SEA&&SEA.G?' + '+(SEA.G.hp/SEA.G.mh*100|0)+'%':''),seaErr.join('|')].join(' ; '));
`;
const L=console.log;console.log=(...a)=>{const t=a.join(' ');if(t.startsWith('RES'))L(t)};
try{H.runSuite(T,{width:1600,height:900,html:process.env.BOTHTML||require('path').join(H.ROOT,'index.html')})}catch(e){L('CRASH '+e.stack.split('\n').slice(0,6).join('\n'))}
process.exit(0);
