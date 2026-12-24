// A simulated player for the ocean fight with Gill (bosses/sea-*.js, version 2): plays it with real lives and real ammunition and says how it went, for measuring how hard it is after numbers were changed.
// Not a person: a script with a reaction time (0.3 to 0.5 s) that overlooks a warning now and then. Compare builds with it, don't take its word for how the fight feels.
//   node tools/bots/sea.js [STYLE] [PLAYERS] [GUN] [SEED] [MAX SECONDS]
//   STYLE: good (shoots from the deck, runs to the wheel when he comes at the boat, out of the way of what lands on the deck), slow (the same, half a second later and overlooks one warning in four),
//   deck (never goes to the wheel), wheel (never leaves it), still (does nothing but shoot); GUN: its number in WP (0 the pistol)
//   BOTHTML=other.html measures another build; BOTLOG=1 says for every hit where he stood and what he had seen. One line a run: won or lost, lives, seconds, hearts lost, what hit him, how many of each attack were escaped.
const H=require('../lib/headless');const [,,style='good',np='1',gun='0',seed='1',maxS='900']=process.argv;
let s=+seed*7919+17;Math.random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
const T=`
boot();S.lm='off';S.ac.un=[0];S.ac.tut=1;S.ac.cp=CORD.length;S.ac.bm=[0,1,2].map(()=>CORD.reduce((v,m)=>m==21?v:v|1<<m,0));
const NP=${+np},GUN=${+gun},STY='${style}',SLOW=STY=='slow',MISS=SLOW?.25:.06;
mapId=21;S.mp=21;setGM('c');sel=0;if(NP>1){const G=n=>({name:'P'+n,xp:0,lv:1,sp:0,sk:{},pts:0,un:[0,2,3],cp:CORD.length});S.prof=[G(2),G(3),G(4)];LBY={s:[{inp:'km',ac:S.ac,ci:0,v:0,rdy:1},...S.prof.slice(0,NP-1).map((a,i)=>({inp:i,ac:a,ci:i+1,v:1,rdy:1}))]};startMP()}else start();
MSE.on=0;drawW=function(){};draw=function(){};wave=19;zs=[];toSp=0;BRK=null;nextWave();banner=0;tick(3);GEO.ph='sail';seaStart();
for(const p of PL){p.own=[p.cur,GUN];p.cur=GUN;p.am=p.am||{};for(const k in AMI)p.am[k]=AMI[k].max;p.mag=p.mag||{}}
const B=PL.map((p,i)=>({u:-60,v:0,r:(SLOW?.8:.3)+.2*Math.random(),w:0}));
let nA=0;const ID=A=>A.id_||(A.id_=++nA),note=(b,id)=>{let m=b.m||(b.m=new Map()),e=m.get(id);if(!e)m.set(id,e={t:SEA.t,no:Math.random()<MISS});return !e.no&&SEA.t-e.t>b.r};
const inp0=inp;inp=function(p){const i=PL.indexOf(p),b=B[i],E=SEA,G=E&&E.G;let mx=0,my=0,fire=false;if(!E)return{mx,my,fire};
 const I=()=>{if(!alive(p))return;const A=G&&G.A,t=E.t;if(p.ov){const q=seaSideOf(p.ov.x,p.ov.y),w=seaS(...seaW(q.u,q.s*(seaHw(seaT(q.u))))),a=Math.atan2(w[1]-p.ov.y,w[0]-p.ov.x);if(p.ov.t>b.r){mx=Math.cos(a)*50;my=Math.sin(a)*50}return}
  let z=null;if(G){const L=Object.values(G.Z).filter(q=>q.hp>0&&!(q.alt>4)),op=G.op;if(op)z=L.find(q=>seaMul(q)==SEAC.sx);const n=zs.filter(q=>q.hp>0&&!q.sea&&Math.hypot(q.x-p.x,q.y-p.y)<(q.brd?120:170)).sort((a,c)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(c.x-p.x,c.y-p.y))[0];if(n)z=n;if(!z)z=L.find(q=>q.part=='face')||L.sort((a,c)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(c.x-p.x,c.y-p.y))[0]}
  if(z){b.az=(b.az||0)+((Math.random()-.5)*.26-(b.az||0))*.12;p.a=Math.atan2(z.y-p.y,z.x-p.x)+b.az;fire=Math.hypot(z.x-p.x,z.y-p.y)<620}
  if(p.grb||p.thr)return;const f=seaFeet(p),at=E.helm===p;
  const go=(u,v)=>{const d=Math.hypot(u-f[0],v-f[1]);if(d<6)return;const w=seaWay(f[0],f[1],u,v),q=seaW(w[0],w[1]),a=Math.atan2(q[1]-p.y-SEAF,q[0]-p.x);mx=Math.cos(a)*50;my=Math.sin(a)*50};
  const w=E.wn||A&&A.k=='rush'&&A.s==2&&!A.pass&&{k:'rush',A}||E.wv&&!E.wv.hit&&{k:'wave',A:E.wv}||A&&A.k=='under'&&(A.s==1||A.s==2)&&{k:'under',A},hot=i==0&&w&&SEAWH_[w.k]&&STY!='deck'&&STY!='still'&&note(b,w.A&&w.k!='wave'?w.A.k+(w.A.i||0)+'#'+ID(w.A):w.k+'#'+ID(A||w));
  if(at){if(STY!='wheel'&&!hot&&!(NP>1)&&!(A&&A.k=='rush'&&A.s<3&&A.i+1<=A.n&&!A.sh&&G.md>1&&A.i<A.n)){fire=true;p.wf=0;return}fire=false;let a=E.b.a+.3,m=PL.some(q=>q.ov&&alive(q))?0:.5;if(E.wv&&!E.wv.hit)a=E.wv.w,m=1;else if(A&&A.k=='under'&&A.p&&A.s&&A.s<3){a=Math.hypot(E.sx-A.p.x,E.sy-A.p.y)>40?Math.atan2(E.sy-A.p.y,E.sx-A.p.x):E.b.a;if(Math.abs(seaTurn(E.b.a,a))>1.4)a=E.b.a;m=1}else if(A&&A.k=='rush'&&A.s&&A.s<3)a=E.b.a,m=1;mx=Math.cos(a)*50*m;my=Math.sin(a)*50*m;const T_=A&&A.k=='tail'&&A.s==1&&Math.abs(84-A.u)<SEAC.tlB+14&&note(b,'tail'+A.i+'#'+ID(A));if(T_){fire=true;p.wf=0}return}
  if((hot||STY=='wheel'||NP>1&&i==0&&STY!='deck'&&STY!='still')&&!E.helm){const T_=A&&A.k=='tail'&&A.s==1&&Math.abs(84-A.u)<SEAC.tlB+14;if(!T_){if(Math.hypot(f[0]-84,f[1])<12){fire=false;p.wf=0;seaUse(p)}else go(84,0);if(hot)fire=false;return}}
  if(STY=='still')return;
  // on the deck: out of what lands there
  if(A&&(A.k=='tail'&&(A.s==1||A.s==2)||A.k=='leap'&&A.s==1)&&note(b,A.k+(A.i||0)+'#'+ID(A))){const r=(A.k=='tail'?SEAC.tlB:SEAC.lpB)+20,d=f[0]-A.u;if(Math.abs(d)<r){if(b.dk!==A.k+A.i+'#'+ID(A)){b.dk=A.k+A.i+'#'+ID(A);b.dd=A.u-r<-162?1:A.u+r>28&&f[0]<34?-1:d<0?-1:1}if(A.s==2)return;go(cl(A.u+b.dd*(r+16),-165,f[0]>30?172:28),cl(f[1],-38,38));return}return}
  if(A&&A.k=='leap'&&A.s==2)return;
  if(A&&A.k=='snatch'&&(A.s==1||A.s==2)&&note(b,A.k+(A.i||0)+'#'+ID(A))){if(seaSnZ(A,f[0],f[1]+A.sd*16)){go(f[0],-A.sd*28);return}return}
  if(MPn>1&&PL.some(q=>q!==p&&q.dn&&!q.dead&&!q.ov)){const q=PL.find(q=>q!==p&&q.dn&&!q.dead&&!q.ov),w=seaFeet(q);go(w[0]+12,w[1]);return}
  {const c=zs.filter(q=>q.hp>0&&q.brd).map(q=>[q,Math.hypot(q.x-p.x,q.y-p.y)]).sort((a,d)=>a[1]-d[1])[0];if(c&&c[1]<78){const g=seaD(c[0].x,c[0].y+SEAF);let bw=-1,bp=null;for(const q of[[-150,-30],[-150,30],[-90,-34],[-90,34],[-30,-36],[-30,36],[22,-36],[22,36]]){const l=Math.hypot(q[0]-g[0],q[1]-g[1])-.5*Math.hypot(q[0]-f[0],q[1]-f[1]);if(l>bw){bw=l;bp=q}}go(bp[0],bp[1]);return}}
  if(p.hp<p.mx&&DR.some(d=>d.k=='hp')){const d=DR.find(d=>d.k=='hp'),q=seaD(d.x,d.y+16);go(q[0],q[1]);return}
  if(t>b.w){b.w=t+2+Math.random()*3;b.u=-140+Math.random()*160;b.v=-32+Math.random()*64}go(b.u,b.v)};
 I();if(p.ov){p.ov.in=[cl(mx/50,-1,1),cl(my/50,-1,1)];return{mx:0,my:0,fire:false}}if(p.grb||p.thr)return{mx:0,my:0,fire:!!p.grb&&fire};if(E.helm===p){if(fire&&!p.wf&&E.hT>.3){E.helm=null;p.wl=E.t}else E.in={x:cl(mx/50,-1,1),y:cl(my/50,-1,1)};p.wf=fire;return{mx:0,my:0,fire:false}}p.wf=fire;return{mx,my,fire}};
SEAC.ca0=.5;SEAC.ca1=1;let guard=0;while(SEA&&SEA.ph!='fight'&&guard++<4000)tick(1);
let CA=0;{const g0=seaGillUpd;seaGillUpd=function(){CA=1;try{return g0.apply(this,arguments)}finally{CA=0}};const w0=seaWaveUpd;seaWaveUpd=function(){CA=2;try{return w0.apply(this,arguments)}finally{CA=0}};const h0=hitP;hitP=function(q){const h=q.hp,r=h0.apply(this,arguments),d=h-q.hp;if(d>0&&SEA&&SEA.ph=='fight'&&PL.includes(q)){const A=SEA.G&&SEA.G.A,c=CA==2?'wave':CA&&A?A.k:'crew';KB[c]=(KB[c]||0)+d;dmg[PL.indexOf(q)]+=d;q._hd=(q._hd||0)+d;if(${process.env.BOTLOG?1:0})console.log('RES   '+SEA.pt.toFixed(0)+' s: '+c+' '+d+' (stage '+(A?A.s+' '+A.t.toFixed(2)+', at '+(A.u==null?'-':A.u.toFixed(0)):'-')+') he stood at '+seaFeet(q).map(v=>v.toFixed(0))+(SEA.helm===q?' at the wheel':'')+', '+[...(B[PL.indexOf(q)].m||new Map()).entries()].filter(e=>A&&e[0].endsWith('#'+A.id_)).map(e=>e[0]+' seen '+(SEA.t-e[1].t).toFixed(2)+' ago'+(e[1].no?', overlooked':'')).join('; '));if(CA&&A&&!A.cn){A.cn=1;(AT[A.k]=AT[A.k]||[1,0])[1]++}}return r}}
const hp0=new Map(),dmg=PL.map(()=>0),KB={},tries=[],AT={};let lost=0,tf=0,out='time up',dry=0,la=null,over=0,wheel=0;const L0=LIVES,fin=()=>SEA&&(SEA.ph=='end'||SEA.ph=='cross'),go0=seaGo;
while(tf<${+maxS}){if(fin()){out='WON';break}if(mode=='lifeo'){tries.push((SEA.pt|0)+'s at '+(SEA.G?(SEA.G.hp/SEA.G.mh*100|0):'?')+'%');lost++;lifeCont();for(const p of PL)hp0.set(p,p.hp);la=null;continue}if(mode!='play'){out=CWIN?'WON':'LOST';break}if(!SEA){out='gone';break}
 if(SEA.ph=='fight'){tf+=.016;if(SEA.helm)wheel+=.016;const A=SEA.G&&SEA.G.A;if(A!==la){if(A)(AT[A.k]=AT[A.k]||[0,0])[0]++;la=A}for(const p of PL){const k=PL.indexOf(p);if(!hp0.has(p))hp0.set(p,p.hp);{const d_=hp0.get(p)-p.hp-(p._hd||0);if(d_>.01){KB.crew=(KB.crew||0)+d_;dmg[k]+=d_}p._hd=0}hp0.set(p,p.hp);if(!amSt(p,p.cur)&&(p.am[AMT[p.cur]]||0)<1)dry+=.016/PL.length}}tick(1)}
console.log('RES '+[STY,NP+'p',WP[GUN].n,out,'lives lost '+lost+' of '+L0,'fight '+tf.toFixed(0),'hearts '+(dmg.reduce((a,b)=>a+b,0)/NP).toFixed(1),'wheel '+(wheel/Math.max(1,tf)*100).toFixed(0)+'%','overboard '+(SEA?SEA.ovN||0:0),'no ammo '+dry.toFixed(0),'hurt by '+Object.entries(KB).sort((a,b)=>b[1]-a[1]).map(q=>q[0]+' '+q[1].toFixed(0)).join(', '),'attacks/hits '+Object.entries(AT).map(q=>q[0]+' '+q[1].join('/')).join(', '),'died '+tries.join(' + ')+(out=='LOST'&&SEA&&SEA.G?' + '+(SEA.G.hp/SEA.G.mh*100|0)+'%':''),seaErr.join('|')].join(' ; '));
`;
const L=console.log;console.log=(...a)=>{const t=a.join(' ');if(t.startsWith('RES'))L(t)};
try{H.runSuite(T,{width:1600,height:900,html:process.env.BOTHTML||require('path').join(H.ROOT,'index.html')})}catch(e){L('CRASH '+e.stack.split('\n').slice(0,6).join('\n'))}
process.exit(0);
