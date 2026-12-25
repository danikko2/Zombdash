//# zombies/horror-numbers.js — HRRN: every number of the secret base's own zombies (types 51 to 55), how they are put on a map (HRRSP), and what the five share: walking, hearing, hitting, falling (Dec 25, 2026)
// The five (each in a module of its own, loaded after the mini-bosses, because the numbers 21 to 50 are theirs):
//   51 Night Shift      zombies/night-shift.js     asleep on their feet; blind, they hear everything and run to the PLACE of a noise
//   52 Riot Guard       zombies/riot-line.js       shields side by side, in step; nothing gets through from the front
//   53 Paramedic        zombies/paramedic.js       gets the dead up again; the pack on his back is his weak side
//   54 Helpful Stranger zombies/mimic.js           looks like a survivor who needs help; unfolds
//   55 Thin Air         zombies/ghost-soldier.js   a soldier one hardly sees; strikes from behind
// Every number of HRRN is in Game Balance, tab "Secret base zombies" (zombies/horror-balance.js).
// They live in the secret base only (campaign maps 27 and 28): no entry in ZC, so no wave anywhere ever picks one. The raid's plans, Free Play on those two maps (zombies/horror-free.js), the Test Room and the Spawning Lab (F9) make them.
//
// HOW TO PUT THEM ON A MAP:  HRRSP[type](x, y, n, o) → [zombies], ready to push into zs (or nq). Works for all five. o (all optional): a the way they look (radians); more per type:
//   51: {sl: 0} awake from the start (else asleep), {home: [x, y]}            n of them stand in loose rows round (x, y)
//   52: {sg: 0} no sergeant                                                   n (2 to 7, the sergeant is one more behind them) in one line, looking along a
//   53: nothing                                                               54: {ci: who it looks like, sit: 0 | 1, say: [lines]}      55: never more than HRRN.gsd.max alive on the map
// A single mk(51…55, x, y) works too (the Test Room does that): a sleeper, a guard on his own, …
// (z.sl is not theirs: 1 makes a baby spider of a zombie, miniboss/draw.js.)
//
// Their state is in one field each: z.ns, z.ri_, z.md, z.mi, z.gd. z.hrr = 1 marks them. They walk through hrrZ (hung into garZ, the game's own hook for zombies that have not noticed anybody:
// z.gz), so nothing in game/update.js knows about them; hits, freezing, fire, stuns, chickens, bubbles, knock-back and bosses' effects reach them like any other zombie.
const HRRN={
 // what all five share: × their speed on Hard; the most the waves may add to it (×); × what they pay on Hard is the game's own. gone: seconds a body lies there
 all:{vH:1.12,vW:1.15,gone:26,xp:4},
 // ----- Night Shift ----- (giants: a third taller than any survivor, twice as broad)
 nsh:{hp:30,sp:44,r:16,v:45,
  // running to a noise, walking back to bed (px a second)
  run:238,bed:38,
  // a blow: hearts, the wind-up, how far before him it lands and how far round there it reaches (px), how far it throws you, seconds until the next one; × another zombie's health, × their own kind's (they hardly hurt each other), how near somebody has to stand to the place of the noise to be felt (px)
  dm:3,dmH:4,wind:.42,at:24,reach:60,kb:150,cd:.55,zd:2.2,zs:.08,feel:46,
  // how many of ten wear a nightcap, hold a teddy bear; how far one of them running shakes the ground (px)
  cap:5,ted:3,shake:240,
  // waking up (s), listening after the noise turned out to be nobody (s, from, to), hearing better while awake (×)
  wake:.55,ls0:3.4,ls1:5.2,ear:1.35,
  // steps at full speed are heard from here (px); below this share of the full speed not at all; seconds of steps close by that wake one (right beside it; at the edge three times as long); touching one: seconds
  step:75,slow:.42,stir:.55,touch:.35,
  // × damage to one that is asleep, how far its scream is heard, × how far a noise carries through a wall, how far one hears an ice figure of him break
  sx:3,yell:460,wall:.62,shat:200,
  // how far each gun is heard (px), by its number in WP; any other gun (loudO), any other quiet one (loudQ)
  loudO:300,loudQ:110,loud:{0:210,1:240,2:430,3:330,4:260,5:470,6:360,7:240,8:300,9:340,10:250,11:52,12:190,13:60,14:380,15:62,16:90,17:120,18:200,19:640,20:120,21:170,22:340},
  // a shot that hits a wall is heard there too (so one can send them to the far wall): bullets, bolts
  boom:900,slam:700,wallb:190,wallx:230},
 // ----- Riot Guard -----
 rio:{hp:13,sp:62,r:10,v:28,
  // the line: how far apart they stand, how fast it walks and turns (px, degrees a second), faster when it has seen nobody for a while (×)
  gap:28,line:58,turn:40,
  // a shield: what it takes before it breaks (× health a wave adds, as theirs), what an explosion does to it and to him (×), how wide it covers (degrees), × while he is cold (Cold Case)
  sh:42,bx:.35,bz:.12,arc:128,cold:3,
  // the sergeant: × health; without him: speed of the ones on their own, × again without a shield
  sgh:1.6,solo:104,bare:1.18,
  // pushing: from how near, the wind-up, how far it reaches, hearts, how far it throws; the baton after it: wind-up, reach, hearts; seconds between
  pr:52,pw:.55,pl:62,pd:1,pk:105,bw:.42,bl:46,bd:2,cd:1.5},
 // ----- Paramedic -----
 mdc:{hp:13,sp:96,r:9,v:50,
  // keeps this far from you, runs that fast from you or to one who fell (px a second)
  keep:300,run:150,
  // one who fell: how long he can still be got up (s), how far the paddles reach, how many at a time, charging (s), seconds until the next; the one got up: × health, × speed, how often one can be got up
  win:12,rad:120,n:3,chg:1.5,cd:2.6,hx:1.35,vx:1.12,again:1,
  // hit in the pack from behind: how wide "behind" is (degrees), what the pack takes, how far it goes off (it is the end of him), seconds everybody there stands still
  arc:120,pk:9,br:165,stun:2,
  pay:.4},
 // ----- Helpful Stranger -----
 mim:{hp:40,sp:62,r:10,v:65,
  // before it unfolds: × damage it takes, near enough to unfold (px), seconds of its last friendly line, seconds of the unfolding
  frail:6,near:118,hold:.75,unf:1.15,
  // unfolded: speed, how far the arms reach, the wind-up of a grab, hearts, seconds it holds you, how far it throws you, seconds until the next
  run:196,arm:112,wind:.5,dm:1,hold2:1.1,td:1,tk:190,cd:1.9,say:7},
 // ----- Thin Air -----
 gsd:{hp:12,sp:88,r:9,v:55,max:3,
  // how far off he goes round you, how fast (px a second), how close he comes from behind before the knife is out, wind-up (the glint), hearts, seconds until the next, seconds he is seen after a hit, after an arc
  round:230,run:148,near:44,wind:.55,dm:2,cd:3.2,seen:2,seenA:4,
  // how much of him one sees: the shimmer standing, walking; on a phone more (×)
  a0:.05,a1:.11,ph:1.7,
  // how far to the side of the way you look he counts as behind you (degrees)
  back:75},
 // ----- Free Play on the base's own two maps (zombies/horror-free.js) -----
 // how likely one of them comes in place of an ordinary one: p0 + pw for every wave, at most pm; f51 … f55: from which wave each may come; m51 … m55: so many at once (52: lines); al: seconds until the alarm clock goes off when only sleepers are left
 free:{p0:.05,pw:.012,pm:.2,f51:3,f52:7,f53:5,f54:6,f55:4,m51:6,m52:1,m53:2,m54:1,m55:3,al:4}};
const HRRSP={},HRRK=['nsh','rio','mdc','mim','gsd'],HRRF={nsh:'ns',rio:'ri_',mdc:'md',mim:'mi',gsd:'gd'};
// type → its key ('nsh' …) or undefined; how the modules hang themselves in: HRRM[key]={init(z), upd(z,T,dt), draw(z,T,d0), hurt(z,d,kx,ky,h0), die(z)}
const HRRM={},hrrKey=t=>ZT[t]&&ZT[t].hrr,hrrT={},HRRE=new Set();
function hrrSay(k,e){if(HRRE.has(k))return;HRRE.add(k);try{console.warn('base zombies: '+k,e&&(e.stack||e.message)||e)}catch(x){}}
// one row of ZT (called by the five modules, in their order, once the mini-bosses have theirs)
function hrrRow(k,n,c,voice,o){const N=HRRN[k],t=ZT.length;ZT.push(Object.assign({hp:N.hp,sp:N.sp,r:N.r,c,v:N.v,n,hrr:k},o||{}));hrrT[k]=t;ZV[t]=voice;ZS[t]=ZS[{nsh:2,rio:6,mdc:19,mim:0,gsd:9}[k]];
 DROPT[t]={am:16,at:'rand',am2:0,cash:6,dd:2.4,hp:4.5};return t}
const hrrHard=()=>S.df?1:0,hrrPh=()=>typeof W=='number'&&Math.min(W,H)<520;
// their speeds are px a second as written in HRRN; the waves and Hard only add a little (the ordinary × 1.5 of Hard would make them unfair)
const hrrV=(z,v)=>v*(S.df?HRRN.all.vH:1)*DSP()*Math.min(HRRN.all.vW,Math.max(1,z.spm||1));
const hrrA=a=>Math.atan2(Math.sin(a),Math.cos(a)),hrrD=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const hrrTurn=(a,b,m)=>{const d=hrrA(b-a);return a+Math.max(-m,Math.min(m,d))};
// the player nearest to (x, y), or null
function hrrNear(x,y,f){let b=null,bd=1e9;for(const p of PL){if(!alive(p)||f&&!f(p))continue;const d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;b=p}}return b}
// ---------- ways: to a player by the game's own map of distances, to a place by one made for it ----------
// (bfs takes 1 to 3 ms on the biggest maps: the last few places are kept. F0: a player's own map, taken over when the place is where he stands)
const HRRW={L:[],bl:null};
function hrrField(x,y,F0){if(!bl||!gw)return null;const i=cl(x/gs|0,0,gw-1),j=cl(y/gs|0,0,gh-1);if(HRRW.bl!==bl){HRRW.bl=bl;HRRW.L=[]}
 for(const e of HRRW.L)if(Math.abs(e.i-i)<2&&Math.abs(e.j-j)<2){e.u=performance.now();return e.F}
 const ok=F0&&F0.length===gw*gh&&F0[j*gw+i]>=0&&F0[j*gw+i]<4,F=ok?F0.slice():new Int16Array(gw*gh);if(!ok)bfs(F,x,y);HRRW.L.push({i,j,F,u:performance.now()});if(HRRW.L.length>8){HRRW.L.sort((a,b)=>b.u-a.u);HRRW.L.length=6}return F}
// what follows runs with P and fd standing for the place (tx, ty): the game's own way-finding, unsticking and spreading out then lead there
function hrrAs(q,F,fn){const P0=P,f0=fd;P=q;if(F)fd=F;try{return fn()}finally{P=P0;if(F)fd=f0}}
// the way from z to a place (F: hrrField's map to it): straight on once it is in sight and near
function hrrWay(z,x,y,F){const d=Math.hypot(x-z.x,y-z.y);if(d<24||d<340&&los(z,{x,y})&&zWide(z,{x,y},ZT[z.t].r+4))return Math.atan2(y-z.y,x-z.x);return hrrAs({x,y},F,()=>dirTo(z))}
// ---------- one step: towards a at v px a second, with all that moves any zombie (knock-back, freezing, bosses' effects, walls, getting unstuck) ----------
// q, F: where it is going (for getting unstuck); o.free: not held up by "stuck" checks (it stands or lunges on purpose)
function hrrStep(z,T,a,v,dt,q,F,o){let m=1;if(z.fz>0){z.fz-=dt;m*=.5}if(z.fx)m*=mbFxZ(z,dt);v*=m;if(z.spm===0&&z._spm!=null)v=0;const base=T.sp*(S.df?1.5:1)*DSP()*(z.spm||1);
 if(v>1&&!(o&&o.free))a=hrrAs(q||P,F,()=>zUnst(z,T,a,Math.max(.26,v/base),dt));else{z.sc=0;z.uw=0;z.lx=null;if(z.un>0)z.un=Math.max(0,z.un-dt)}
 const ox=z.x,oy=z.y,kb=Math.hypot(z.kx,z.ky);z.x+=Math.cos(a)*v*dt+z.kx*dt;z.y+=Math.sin(a)*v*dt+z.ky*dt;z.kx*=.85;z.ky*=.85;if(!(z.alt>4))push(z,z.un>0?6:Math.min(T.r,22));if(kb>40)zKbGuard(z,ox,oy);z.hv_=v;z.mva=v>4?a:z.mva;return Math.hypot(z.x-ox,z.y-oy)}
// a blow that reaches a player (hearts dm, dmH on Hard; thrown kb px along a). Whoever is whole lives through one blow, with half a heart at the least
function hrrHit(z,q,dm,a,kb,dmH){if(!alive(q)||q.inv>0)return 0;const P0=P;P=q;let d=S.df?dmH||dm*2:dm;if(d>=q.mx&&q.hp>=q.mx)d=q.mx-1;P.hp-=arm(d);P.inv=.9;P.hrk=z.t;if(kb>40)hrrThrow(P,a,kb);else if(kb>0&&!P.dn)mbPush(P,Math.cos(a)*kb,Math.sin(a)*kb);sfx('hurt',null,null,.7);shk=Math.max(shk,.22);if(P.hp<=0&&ded())pend=1;P=P0;return 1}
// a player thrown d px along a: he flies there in a low curve (nothing steers him), walls stop him, he lands in a little dust. (Anybody may use it. p.hfly = {a, d, t, T, s: how far he has come, h: how high})
function hrrThrow(p,a,d){if(!alive(p)||p.dn)return;p.hfly={a,d,t:0,T:.2+d*.0012,s:0,h:5+d*.075}}
function hrrFly(p,dt){const f=p.hfly;if(!alive(p)||p.dn){p.hfly=null;return}f.t+=dt;const u=Math.min(1,f.t/f.T),s=f.d*(1-(1-u)*(1-u)),m=s-f.s,x=p.x,y=p.y;f.s=s;if(m>.01){mbPush(p,Math.cos(f.a)*m,Math.sin(f.a)*m);if(f.t<f.T*.8&&Math.hypot(p.x-x,p.y-y)<m*.3){f.t=Math.max(f.t,f.T*.8);f.s=f.d*.96}}
 if(u>=1){p.hfly=null;push(p,9);sfx('clomp',p.x,p.y,.5);for(let i=0;i<7;i++){const q=Math.random()*6.283;pt.push({x:p.x+Math.cos(q)*5,y:p.y+15,vx:Math.cos(q)*rnd(20,70),vy:Math.sin(q)*rnd(8,24)-8,l:rnd(.2,.4),c:i%2?'#8d8a86':'#b0aaa0'})}}}
{const u0=upd;upd=function(dt){for(const p of PL)if(p.hfly)hrrFly(p,dt||0);return u0.apply(this,arguments)}}
{const i0=inp;inp=function(p){const r=i0.apply(this,arguments);if(p&&p.hfly&&r){r.mx=0;r.my=0}return r};for(const k in i0)inp[k]=i0[k]}
{const d0=drawP;drawP=function(){const f=P&&P.hfly;if(!f)return d0.apply(this,arguments);const u=Math.min(1,f.t/f.T);X.save();X.translate(0,-4*f.h*u*(1-u));try{return d0.apply(this,arguments)}finally{X.restore()}}}
// somebody else's zombie, or one of theirs, is hit by one of the five
function hrrZHit(z,w,d,a,k,by){if(w===z||!(w.hp>0))return;const P0=P;P=by&&PL.includes(by)?by:P;try{hurt(w,d,Math.cos(a)*k,Math.sin(a)*k)}finally{P=P0}}
// a word over somebody's head for l seconds, seen in the dark too ('!', '?!')
const hrrMk=(z,t,c,l)=>{z.hmk={t,c,l}};
// ---------- drawing help ----------
// sprite sheets of their own (made by tools/gen/zombies/horrors.js): HRRI[key] = {im, J}; until one is there the plain figures stand in
const hrrFrames={};
// ---------- hung into the game ----------
{const m0=mk;mk=function(t,x,y){const z=m0.apply(this,arguments),k=hrrKey(t);if(k){z.hrr=1;z.gz='hrr';z.mh=z.hp;z.ha=Math.PI/2;z.ph=Math.random()*9;z.vt=rnd(1,6);try{if(HRRM[k]&&HRRM[k].init)HRRM[k].init(z)}catch(e){hrrSay(k+' init',e)}}return z}}
function hrrZ(z,T,dt){const M=HRRM[T.hrr];if(!M||z.hp<=0)return 1;if(z.alt>4||z.mbt){return 1}
 if(z.hst>0){hrrStun(z,T,dt);return 1}
 try{M.upd(z,T,dt)}catch(e){hrrSay(T.hrr,e)}return 1}
// stunned by a paramedic's pack: they stand where they are and jerk (any zombie: z.hst seconds left)
function hrrStun(z,T,dt){z.hst-=dt;z.x+=(z.kx||0)*dt;z.y+=(z.ky||0)*dt;z.kx=(z.kx||0)*.85;z.ky=(z.ky||0)*.85;push(z,Math.min(T.r,22));if(Math.random()<dt*9)pt.push({x:z.x+rnd(-9,9),y:z.y-rnd(0,26),vx:rnd(-40,40),vy:rnd(-50,10),l:.18,c:Math.random()<.5?'#bff0ff':'#5ad0ff'});if(z.hst<=0){z.hst=0;if(!z.hrr)z.gz=z.hgz||0}}
// (z.gz is also where the garage's sleepers and the Cold Case's ice figures say so: whatever is not theirs goes on to the others; what a stunned one had there waits in z.hgz)
{const g0=garZ;garZ=function(z,dt){if(z.gz=='hst'){if(z.hst>0&&z.hp>0){hrrStun(z,ZT[z.t],dt);return 1}z.gz=z.hgz||0;return z.gz?garZ(z,dt):0}if(z.hrr&&z.gz=='hrr')return hrrZ(z,ZT[z.t],dt);return g0.apply(this,arguments)}}
// which of the secret guns is hurting somebody at this moment ('rail', 'mace', 'cold', 'arc' or '': weapons/secret-2.js)
const hrrGun=()=>typeof ARSBY!='undefined'&&ARSBY||'';
// the direction a hit on z comes from (radians, from him to it), or null when it has none (burning, acid). Bullets and blasts push him away from where they came; the secret guns, a flame and the lightning come
// without a push: from where the player stands
function hrrFrom(z,kx,ky){if(Math.hypot(kx,ky)>1)return Math.atan2(-ky,-kx);if(!P||P.x==null||!(hrrGun()||z.fha>0))return null;return Math.atan2(P.y-z.y,P.x-z.x)}
