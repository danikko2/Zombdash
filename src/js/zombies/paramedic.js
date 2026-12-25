//# zombies/paramedic.js — the Paramedic (type 53): keeps behind the others, runs to whoever fell and gets them up again with the paddles; hit in the pack from behind, it goes off (Dec 25, 2026)
// z.md = {st, t, cd, tg: [who fell …], F, ax, ay (where he works), pk (what the pack still takes), a}
//   st: 'keep' behind the others, away from players · 'go' to somebody who fell · 'chg' charging (a line of light to each) · 'zap' · 'hurt' knocked out of it for a moment
// MDCD: who fell in the last seconds: {x, y (follow the body while it still slides), lx, ly (the middle of the body as it lies), t (type), m0 (health it had), spm, T (when, ZLDEAD.now), n (times it was got up), cl (the paramedic who is
//   charging for it: nobody else takes it), dead (its body; one of the base's own leaves his a moment later: w), lk, hw, hvv (how it looked), hb (a sleeper's bed)}; filled by every kill while a paramedic is about.
hrrRow('mdc','Paramedic','#d8dce0','mwheeze');
let MDCD=[];
const mdcNow=()=>ZLDEAD.now;
HRRM.mdc={
 init(z){z.md={st:'keep',t:0,cd:rnd(.6,1.4),tg:[],pk:HRRN.mdc.pk*z.hp/ZT[z.t].hp,w:rnd(0,1.5),sd:Math.random()<.5?-1:1}},
 upd(z,T,dt){const A=z.md,N=HRRN.mdc,q=P,d=Math.hypot(q.x-z.x,q.y-z.y);A.t+=dt;A.cd-=dt;
  A.w-=dt;if(A.w<=0){A.w=A.st=='keep'?rnd(1.7,2.3):1.15;sfx('mwheeze',z.x,z.y,A.st=='keep'?.6:.9,.2)}
  if(A.st=='hurt'){hrrStep(z,T,0,0,dt,null,null,{free:1});if(A.t>.45){A.st='keep';A.t=0}return}
  if(A.st=='zap'){hrrStep(z,T,0,0,dt,null,null,{free:1});if(A.t>.4){A.st='keep';A.t=0;A.cd=N.cd}return}
  if(A.st=='chg'){hrrStep(z,T,0,0,dt,null,null,{free:1});A.tg=A.tg.filter(b=>MDCD.includes(b));if(!A.tg.length){A.st='keep';A.t=0;return}z.ha=hrrTurn(z.ha,Math.atan2(A.tg[0].y-z.y,A.tg[0].x-z.x),dt*8);
   if(A.t>=N.chg){mdcZap(z,A);A.st='zap';A.t=0}return}
  const B=A.cd<=0?mdcPick(z):null;
  if(B){A.st='go';A.b=B;if(!A.F||A.bx!==B.x||A.by!==B.y){A.bx=B.x;A.by=B.y;A.F=hrrField(B.x,B.y)}
   if(Math.hypot(B.x-z.x,B.y-z.y)<N.rad*.62&&los(z,B)){A.tg=mdcAll(z).slice(0,N.n);if(A.tg.length){for(const b of A.tg)b.cl=z;A.st='chg';A.t=0;sfx('mcharge',z.x,z.y,1);return}}
   const a=hrrWay(z,B.x,B.y,A.F);hrrStep(z,T,a,hrrV(z,N.run),dt,{x:B.x,y:B.y},A.F);z.ha=hrrTurn(z.ha,a,dt*9);return}
  // nobody down: behind the others, as far from the players as N.keep
  A.st='keep';A.F=null;let a,v;const sees=los(z,q);
  if(d<N.keep*.8&&(sees||d<140)){a=mdcFlee(z,q);v=hrrV(z,N.run)}
  else{const w=mdcFriend(z,q);if(w&&Math.hypot(w[0]-z.x,w[1]-z.y)>26){a=los(z,{x:w[0],y:w[1]})?Math.atan2(w[1]-z.y,w[0]-z.x):dirTo(z);v=hrrV(z,N.sp)}else if(d>N.keep*1.35||!sees){a=dirTo(z);v=hrrV(z,N.sp)*.9}else{a=Math.atan2(q.y-z.y,q.x-z.x)+A.sd*1.6;v=hrrV(z,N.sp)*.4;if(Math.random()<dt*.3)A.sd=-A.sd}}
  hrrStep(z,T,a,v,dt);z.ha=hrrTurn(z.ha,v>hrrV(z,N.sp)*.5?a:Math.atan2(q.y-z.y,q.x-z.x),dt*7)},
 hurt(z,d,kx,ky){const A=z.md,N=HRRN.mdc,f=hrrFrom(z,kx,ky);if(A.pk>0&&hrrGun()=='arc'){A.pk-=d*(A.st=='chg'?9:3);if(A.pk<=0){mdcBurst(z,A);return z.hp+1}return d}   // an arc overloads the pack, from whichever side
  if(A.pk>0&&f!=null&&MBDK!='boom'&&hrrGun()!='cold'&&Math.abs(hrrA(f+Math.PI-z.ha))<N.arc*Math.PI/360){A.pk-=d;sfx('clank',z.x,z.y,.5,.05);for(let i=0;i<4;i++)pt.push({x:z.x-Math.cos(z.ha)*8,y:z.y-12,vx:rnd(-90,90),vy:rnd(-120,0),l:.25,c:i%2?'#8fe6ff':'#ffffff'});
   if(A.pk<=0){mdcBurst(z,A);return z.hp+1}}return d},
 hit(z,d){const A=z.md;if((A.st=='chg'||A.st=='go')&&d>=z.mh*.16){if(A.st=='chg')sfx('mfizz',z.x,z.y,1);A.st='hurt';A.t=0;A.cd=Math.max(A.cd,.5)}},
 die(z){sfx('mfizz',z.x,z.y,.8)}
};
// nobody else is charging for it
const mdcFree=(b,z)=>!(b.cl&&b.cl!==z&&b.cl.hp>0&&b.cl.md&&b.cl.md.st=='chg'&&b.cl.md.tg.includes(b));
// where somebody who fell lies now: a body flies and slides before it comes to rest (the bodies of chars/zombie-deaths.js, or one of the base's own)
function mdcLie(b){if(!b.dead.length&&b.w&&b.w.bod){b.dead.push([b.w.bod,b.w.bod.seed]);b.w=null}const e=b.dead[0];if(!e||b.rest)return;const c=e[0];if(c.gone||c.seed!==e[1]){b.dead=[];b.rest=1;return}
 if(c.I){const o=zdPose(c,c.t);b.x=o.x;b.y=o.y-16;b.lx=o.x+(c.sd||0)*9*Math.min(1,o.p*1.3);b.ly=o.y-5;if(c.fin)b.rest=1}else{b.x=c.x;b.y=c.y-(c.k?15:16);b.lx=b.x;b.ly=c.y-6;if(c.k&&c.t>.8&&!c.vx&&!c.vy)b.rest=1}}
// who of those that fell can still be got up from where z stands
function mdcAll(z){const N=HRRN.mdc,t=mdcNow();return MDCD.filter(b=>t-b.T<N.win&&b.n<N.again&&mdcFree(b,z)&&Math.hypot(b.x-z.x,b.y-z.y)<N.rad&&los(z,b)).sort((a,b)=>b.m0-a.m0)}
// the best place to go to: where the most lie together, not too far off, and no player standing on it
function mdcPick(z){const N=HRRN.mdc,t=mdcNow();let b=null,bs=0;for(const e of MDCD){const left=N.win-(t-e.T);if(left<1.6||e.n>=N.again||!mdcFree(e,z)||e.wm&&e.wm!==z&&e.wm.hp>0&&zs.includes(e.wm)&&t-e.wT<2.5)continue;const d=Math.hypot(e.x-z.x,e.y-z.y);if(d/HRRN.mdc.run>left-N.chg*.6||d>720)continue;
  let n=0;for(const g of MDCD)if(g.n<N.again&&t-g.T<N.win-1&&Math.hypot(g.x-e.x,g.y-e.y)<N.rad*.8)n+=g.m0>40?1.5:1;const p=hrrNear(e.x,e.y),s=Math.min(n,N.n+.5)*120-d*.6-(p&&hrrD(p,e)<90?120:0);if(s>bs||!b&&s>-60){bs=s;b=e}}
 if(b){b.wm=z;b.wT=t}return b}
// away from the player q: the open direction that leads furthest from him
function mdcFlee(z,q){const a0=Math.atan2(z.y-q.y,z.x-q.x);let b=a0,bs=-1e9;for(let i=0;i<9;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*.42;let r=0;for(;r<150;r+=15){const x=z.x+Math.cos(a)*(r+15),y=z.y+Math.sin(a)*(r+15);if(x<30||y<30||x>WW-30||y>WH-30||zsWall(x,y,12))break}const s=r*1.1-Math.abs(hrrA(a-a0))*38+(Math.abs(hrrA(a-(z.mva??a)))<.5?16:0);if(s>bs){bs=s;b=a}}return b}
// a place behind the nearest other zombie, seen from the player
function mdcFriend(z,q){let b=null,bd=520;for(const w of zs){if(w===z||w.md||!(w.hp>0)||w.ri>0||w.ns&&(w.ns.st=='s'||w.ns.st=='q')||w.mi)continue;const d=Math.hypot(w.x-z.x,w.y-z.y)+Math.hypot(w.x-q.x,w.y-q.y)*.25;if(d<bd){bd=d;b=w}}
 if(!b)return null;const a=Math.atan2(b.y-q.y,b.x-q.x),D=70;const x=b.x+Math.cos(a)*D,y=b.y+Math.sin(a)*D;return zsWall(x,y,10)?[b.x,b.y]:[x,y]}
// the bang: everybody on his list gets up
function mdcZap(z,A){const N=HRRN.mdc;sfx('mzap',z.x,z.y,1.2);shk=Math.max(shk,.16);for(const b of A.tg){const i=MDCD.indexOf(b);if(i>=0)MDCD.splice(i,1);mdcUp(b,z)}A.tg=[];rg.push({x:z.x,y:z.y+10,l:.5,m:.5,r:N.rad,c:'#6ad8ff'})}
function mdcUp(b,by){const N=HRRN.mdc,w=mk(b.t,b.x,b.y),k=N.hx;w.hp=b.m0*k;w.m0=w.hp;if(w.mh!=null)w.mh=w.hp;w.spm=(b.spm||w.spm||1)*N.vx;w.mdn=(b.n||0)+1;w.mdp=N.pay;w.gup=.7;push(w,ZT[b.t].r);nq.push(w);mdcLie(b);hrrBodyGone(b);
 // the same one again: its face, its clothes; a guard without his shield, a sleeper wide awake
 if(b.lk!=null&&w.lk!=null)w.lk=b.lk;if(b.hw){w.hw=b.hw;w.hvv=b.hvv}if(w.ri_){w.ri_.sh=0;w.ri_.cr=3}if(w.ns){w.ns.st='l';w.ns.t=0;w.ns.lt=rnd(.8,1.6);w.ns.la=w.ha=Math.atan2((by?by.y:b.y+1)-b.y,(by?by.x:b.x)-b.x);if(b.hb){w.ns.hx=b.hb[0];w.ns.hy=b.hb[1]}}
 for(let i=0;i<16;i++){const a=Math.random()*6.283,v=40+Math.random()*150;pt.push({x:b.x,y:b.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,l:.4,c:i%2?'#8fe6ff':'#ffffff'})}return w}
// the body somebody got up from is not left lying there
function hrrBodyGone(b){for(const[c,sd]of b.dead||[])if(c.seed===sd)c.gone=1}
// the pack goes off
function mdcBurst(z,A){const N=HRRN.mdc;A.pk=0;sfx('mburst',z.x,z.y,1.2);shk=Math.max(shk,.3);rg.push({x:z.x,y:z.y+8,l:.6,m:.6,r:N.br,c:'#8fe6ff'});rg.push({x:z.x,y:z.y+8,l:.4,m:.4,r:N.br*.6,c:'#ffffff'});let n=0;
 for(const w of zs){if(w===z||!(w.hp>0)||ZT[w.t].sv||ZT[w.t].gh||w.alt>4||Math.hypot(w.x-z.x,w.y-z.y)>N.br)continue;hrrShock(w,w.mbo?N.stun*.5:N.stun);n++}
 FT.push({x:z.x,y:z.y-46,t:n>1?'STUNNED '+n:'BANG!',c:'#8fe6ff',l:1.1});for(let i=0;i<30;i++){const a=Math.random()*6.283,v=70+Math.random()*230;pt.push({x:z.x,y:z.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.45,c:i%3?'#8fe6ff':'#ffffff'})}return n}
// s seconds still, jerking (any zombie; bosses only slowed to a stop by their own effect system)
function hrrShock(w,s){if(w.ice>0)return;if(w.mbo){mbFxAdd(w,'web',0,s,'hrr');return}w.hst=Math.max(w.hst||0,s);if(!w.hrr&&w.gz!='hst'){w.hgz=w.gz;w.gz='hst'}if(w.ns)w.ns.m=0}
// everybody who dies while a paramedic could need him (his body, if he left one, goes when he gets up)
function mdcFell(z){const T=ZT[z.t];if(!T||z.icn||T.boss||T.sv||T.gh||z.mbr||z.cl||z.t==14||z.t==5||z.mi)return;const L=ZLDEAD.L,c=L.length?L[L.length-1]:null,D=[];if(c&&Math.hypot(c.x-z.x,c.y-(z.y+16))<24&&ZLDEAD.now-c.t0<.1)D.push([c,c.seed]);
 MDCD.push({x:z.x,y:z.y,t:z.t,m0:z.m0||z.mh||ZT[z.t].hp,spm:z.spm,T:mdcNow(),n:z.mdn||0,dead:D,w:z.hrr?z:null,lk:z.lk,hw:z.hw,hvv:z.hvv,hb:z.ns&&[z.ns.hx,z.ns.hy]});if(MDCD.length>40)MDCD.shift()}
{const u0=upd;upd=function(dt){if(MDCD.length){const t=mdcNow();if(t-MDCD[0].T>HRRN.mdc.win+1)MDCD=MDCD.filter(b=>t-b.T<=HRRN.mdc.win+1);for(const b of MDCD)mdcLie(b)}for(const z of zs)if(z.gup>0)z.gup=Math.max(0,z.gup-(dt||0));return u0.apply(this,arguments)}}
{const s0=start;start=function(){MDCD=[];return s0.apply(this,arguments)}}
HRRSP[53]=(x,y,n,o)=>{const L=[];for(let i=0;i<(n||1);i++){const a=i*2.4,r=i?26*Math.sqrt(i):0,z=mk(hrrT.mdc,x+Math.cos(a)*r,y+Math.sin(a)*r);push(z,ZT[z.t].r+2);z.ha=(o&&o.a)??Math.PI/2;L.push(z)}return L};
Object.assign(SF,{
 // a wheeze with a siren in it: two notes, up and down, through a tube
 mwheeze:(t,d)=>{for(let i=0;i<2;i++){vox('sawtooth',i?392:523,i?388:518,t+i*.3,.28,.05,d,1500,7,8,.05);noise(t+i*.3,.28,.09,d,'bandpass',i?900:1250,i?800:1150,5,.06)}return .65},
 mcharge:(t,d)=>{osc('sine',220,1760,t,1.35,.12,d,.1);osc('triangle',440,3300,t,1.35,.03,d,.2);noise(t,1.3,.05,d,'bandpass',900,5200,3,.4);return 1.4},
 mzap:(t,d)=>{noise(t,.22,.6,d,'highpass',1800,5200);osc('sawtooth',190,46,t,.26,.34,d,.002);osc('sine',96,34,t,.4,.6,d);for(let i=0;i<4;i++)noise(t+.1+i*.05,.03,.2,d,'highpass',4200);return .5},
 mfizz:(t,d)=>{for(let i=0;i<7;i++)noise(t+i*.055+Math.random()*.03,.03,.16,d,'highpass',rnd(2600,5200));osc('sine',900,120,t,.4,.1,d);return .5},
 mburst:(t,d)=>{noise(t,.7,.75,d,'highpass',900,4000);osc('sine',130,28,t,.7,.7,d);osc('sawtooth',1500,90,t,.45,.16,d,.002);for(let i=0;i<9;i++)noise(t+.12+i*.07,.03,.2,d,'highpass',rnd(3000,5600));return .9}});
