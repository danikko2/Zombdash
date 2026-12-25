//# zombies/mimic.js — the Helpful Stranger (type 54): looks like a survivor nobody here plays, sits hurt in a corner, waves, calls for help; near enough, its arms and legs grow to twice their length (Dec 25, 2026)
// z.mi = {st, t, ci (who it looks like), sit, say (its lines), …}
//   st: 'sit' (its disguise) · 'hello' (somebody is near: a last friendly line) · 'unf' (it unfolds) · 'hunt' · 'reach' (wind-up, then an arm shoots out) · 'hold' (it has somebody) · 'rest'
// It is a zombie like any other to the game (never in PL): no name over it, no arrow at the edge, no reviving, no help with aiming. Shot before it unfolds it takes HRRN.mim.frail × the damage.
hrrRow('mim','Helpful Stranger','#c9a46a','mimhm');
const MIMSAY=[['HELP.'],['OVER HERE.','I AM HURT IN THE','USUAL PLACES.'],['HELLO,','FELLOW PERSON.'],['WE ARE BOTH ALIVE.','HOW NICE.'],['PLEASE COME','CLOSER.'],['I ALSO ENJOY','BREATHING.'],['MY LEG IS','THE PROBLEM.'],['ONE OF US SHOULD','CARRY ME.']],
 MIMHI=[['THANK YOU.'],['THERE YOU ARE.'],['HOW HELPFUL.'],['CLOSER.','GOOD.']];
// a survivor nobody in the team plays (the ones with the game's newer figures)
function mimWho(){const L=Object.keys(MIMM).map(Number).filter(c=>!PL.some(p=>(p.ci||0)===c)&&!zs.some(z=>z.mi&&z.mi.ci===c));return L.length?L[Math.random()*L.length|0]:3}
HRRM.mim={
 init(z){z.mi={st:'sit',t:rnd(0,3),ci:null,sit:1,sc:rnd(1,4),i:Math.random()*MIMSAY.length|0,cd:0,sd:Math.random()<.5?-1:1};z.hp0=z.hp},
 upd(z,T,dt){const A=z.mi,N=HRRN.mim,q=P,d=Math.hypot(q.x-z.x,q.y-z.y),sees=d<900&&los(z,q),aim=Math.atan2(q.y-z.y,q.x-z.x);A.t+=dt;A.cd-=dt;if(A.ci==null)A.ci=mimWho();
  if(A.st=='sit'||A.st=='hello')mimLate(z,dt);else mimGait(z,dt);
  if(A.say&&(A.say.l-=dt)<=0)A.say=null;
  if(A.st=='sit'){hrrStep(z,T,0,0,dt,null,null,{free:1});z.vt=9;if(sees&&d<520){z.ha=hrrTurn(z.ha,aim,dt*2.5);A.sc-=dt;if(A.sc<=0){A.sc=N.say*rnd(.7,1.3);const L=A.lines||MIMSAY;A.say={L:L[A.i++%L.length],l:2.8,m:2.8};A.wv=2.4;sfx('mimhm',z.x,z.y,.8)}}if(A.wv>0)A.wv-=dt;
   if(alive(q)&&d<N.near&&sees){A.st='hello';A.t=0;A.wv=0;A.say={L:MIMHI[Math.random()*MIMHI.length|0],l:1.4,m:1.4};sfx('mimhm',z.x,z.y,1);z.ha=aim}return}
  if(A.st=='hello'){hrrStep(z,T,0,0,dt,null,null,{free:1});z.ha=hrrTurn(z.ha,aim,dt*6);if(A.t>=N.hold)mimUnfold(z);return}
  if(A.st=='unf'){hrrStep(z,T,0,0,dt,null,null,{free:1});z.ha=hrrTurn(z.ha,aim,dt*4);if(A.t>=N.unf){A.st='hunt';A.t=0;A.cd=.35}return}
  if(A.st=='hold'){const p=A.p;hrrStep(z,T,z.ha,0,dt,null,null,{free:1});if(!p||!alive(p)||A.t>=N.hold2){if(p&&alive(p)&&A.t>=N.hold2){const a=z.ha+rnd(-.4,.4);p.inv=0;hrrHit(z,p,N.td,a,N.tk)}mimDrop(z);A.st='rest';A.t=0;A.cd=N.cd;return}
   const r=26,x=z.x+Math.cos(z.ha)*r,y=z.y+Math.sin(z.ha)*r;p.x+=(x-p.x)*Math.min(1,dt*9);p.y+=(y-p.y)*Math.min(1,dt*9);push(p,9);p.slk=.0001;p.mimz=z;return}
  if(A.st=='rest'){hrrStep(z,T,aim+Math.PI,hrrV(z,N.run)*.35,dt);z.ha=hrrTurn(z.ha,aim,dt*6);if(A.t>.7){A.st='hunt';A.t=0}return}
  if(A.st=='reach'){hrrStep(z,T,0,0,dt,null,null,{free:1});if(A.t<N.wind*.7)z.ha=hrrTurn(z.ha,aim,dt*3);
   if(!A.hit&&A.t>=N.wind){A.hit=1;sfx('swoosh',z.x,z.y,1);const ex=z.x+Math.cos(z.ha)*N.arm,ey=z.y+Math.sin(z.ha)*N.arm;let g=null;for(const p of PL)if(alive(p)&&!(p.inv>0)&&svSegD(p.x,p.y,z.x,z.y,ex,ey)<17&&los(z,p)&&(!g||hrrD(p,z)<hrrD(g,z)))g=p;
    if(g&&hrrHit(z,g,N.dm,z.ha,0)&&alive(g)){A.st='hold';A.t=0;A.p=g;g.mimz=z;A.hp1=z.hp;sfx('chomp',z.x,z.y,1);return}}
   if(A.t>=N.wind+.45){A.st='hunt';A.t=0;A.cd=N.cd*.7}return}
  // hunting: fast, straight on, reaching from far off
  z.ha=hrrTurn(z.ha,aim,dt*7);if(!alive(q)){hrrStep(z,T,0,0,dt,null,null,{free:1});return}
  if(sees&&d<N.arm*.92&&A.cd<=0){A.st='reach';A.t=0;A.hit=0;A.ar=-(A.ar||1);sfx('mimcrk',z.x,z.y,1);return}
  const a=dirTo(z);hrrStep(z,T,sees&&d<70?a+A.sd*1.4:a,hrrV(z,N.run)*(d<60&&A.cd>0?.4:1),dt)},
 hurt(z,d){const s=z.mi.st;return s=='sit'||s=='hello'?d*HRRN.mim.frail:s=='unf'?d*1.6:d},
 hit(z,d){const A=z.mi;if(A.st=='sit'||A.st=='hello')mimUnfold(z);else if(A.st=='hold'&&A.hp1-z.hp>z.mh*.16){const p=A.p;mimDrop(z);if(p)p.inv=Math.max(p.inv||0,.8);A.st='rest';A.t=0;A.cd=HRRN.mim.cd}},
 die(z){const A=z.mi,s=A.st;mimDrop(z);A.g0=s=='sit'||s=='hello'?0:s=='unf'?Math.min(1,A.t/HRRN.mim.unf):1;A.h0=A.g0>.5?35:A.sit?3:13;A.st='dead';A.t=0;sfx('mimdie',z.x,z.y,1)}
};
function mimDrop(z){const p=z.mi.p;z.mi.p=null;if(p&&p.mimz===z){p.mimz=null;p.slk=0}}
function mimUnfold(z){const A=z.mi;A.st='unf';A.t=0;A.wv=0;sfx('mimunf',z.x,z.y,1.2);shk=Math.max(shk,.12)}
HRRSP[54]=(x,y,n,o)=>{const L=[],O=o||{};for(let i=0;i<(n||1);i++){const z=mk(hrrT.mim,x+i*34,y);push(z,ZT[z.t].r+1);if(O.ci!=null)z.mi.ci=O.ci;if(O.sit===0)z.mi.sit=0;if(O.say)z.mi.lines=O.say;z.ha=O.a??Math.PI/2;L.push(z)}return L};
Object.assign(SF,{
 // a voice that has learned speaking from a book: three even syllables
 mimhm:(t,d)=>{for(let i=0;i<3;i++){vox('triangle',[196,220,196][i],[196,220,196][i]*1.005,t+i*.21,.17,.24,d,1100,5,1,.03);vox('sawtooth',[98,110,98][i],[98,110,98][i],t+i*.21,.17,.05,d,700,5,1,.03)}return .7},
 mimdie:(t,d)=>{vox('triangle',330,98,t,.8,.2,d,1300,5,3,.02);for(let i=0;i<9;i++){const u=t+.12+i*.05+Math.random()*.03;noise(u,.03,.4,d,'bandpass',rnd(700,2200),0,4);osc('sine',rnd(90,150),50,u,.05,.2,d)}return 1},
 mimcrk:(t,d)=>{for(let i=0;i<5;i++){noise(t+i*.07+Math.random()*.02,.025,.4,d,'bandpass',rnd(1400,2600),0,4);osc('square',rnd(180,260),90,t+i*.07,.03,.1,d,.001)}return .4},
 mimunf:(t,d)=>{for(let i=0;i<14;i++){const u=t+i*.07+Math.random()*.03;noise(u,.03,.45,d,'bandpass',rnd(900,2800),0,4);osc('square',rnd(140,300),70,u,.035,.12,d,.001)}vox('sawtooth',90,340,t+.1,1.0,.2,d,900,11,30,.4);vox('triangle',196,392,t+.1,1.0,.12,d,1400,5,2,.5);return 1.2}});
