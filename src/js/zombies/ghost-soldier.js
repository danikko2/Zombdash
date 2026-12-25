//# zombies/ghost-soldier.js — Thin Air (type 55): a soldier in a suit that hides him: a shimmer, dust at his feet, a glint of the knife before he strikes from behind; hit, he is seen for two seconds (Dec 25, 2026)
// z.gd = {st, t, cd, see (seconds he is seen), sd (the way round he goes), …}
//   st: 'round' (goes round you, out of the way you look) · 'in' (comes from behind) · 'knife' (the glint: the blow is coming) · 'stab' · 'away'
hrrRow('gsd','Thin Air','#7f8c93','gbreath');
HRRM.gsd={
 init(z){z.gd={st:'round',t:0,cd:rnd(.8,2),see:0,sd:Math.random()<.5?-1:1,fs:0,br:rnd(1,3)}},
 upd(z,T,dt){const A=z.gd,N=HRRN.gsd,q=P,dx=z.x-q.x,dy=z.y-q.y,d=Math.hypot(dx,dy),sees=d<900&&los(z,q),aim=Math.atan2(-dy,-dx),of=Math.abs(hrrA(Math.atan2(dy,dx)-(q.a||0))),hid=of>N.back*Math.PI/180;A.t+=dt;A.cd-=dt;z.vt=9;
  if(A.see>0){A.see-=dt;if(A.see<=0)sfx('gcloak',z.x,z.y,.8)}
  A.br-=dt;if(A.br<=0){A.br=rnd(2.2,3.6);if(d<420)sfx('gbreath',z.x,z.y,.8)}
  let a=aim,v=0;
  if(A.st=='knife'){z.ha=aim;hrrStep(z,T,aim,d>26?hrrV(z,N.run)*.35:0,dt,null,null,{free:1});if(A.t>=N.wind){A.st='stab';A.t=0;sfx('gstab',z.x,z.y,1);for(const p of PL)if(alive(p)&&Math.hypot(p.x-z.x,p.y-z.y)<N.near+8&&Math.abs(hrrA(Math.atan2(p.y-z.y,p.x-z.x)-z.ha))<1.1&&los(z,p))hrrHit(z,p,N.dm,z.ha,30)}return}
  if(A.st=='stab'){hrrStep(z,T,0,0,dt,null,null,{free:1});if(A.t>.3){A.st='away';A.t=0;A.cd=N.cd;A.sd=-A.sd}return}
  if(!alive(q)){hrrStep(z,T,0,0,dt,null,null,{free:1});return}
  if(A.st=='away'){a=aim+Math.PI+A.sd*.5;v=hrrV(z,N.run);if(A.t>1.3||d>N.round*1.3){A.st='round';A.t=0}}
  else if(!sees){a=dirTo(z);v=hrrV(z,N.sp)}
  else if(A.st=='in'){a=dirTo(z);v=hrrV(z,N.run)*(d<90?.75:1);if(!hid&&d<N.round*1.1&&d>52){A.st='round';A.t=0;A.cd=Math.max(A.cd,.7)}else if(d<N.near){A.st='knife';A.t=0;z.ha=aim;sfx('gknife',z.x,z.y,1);return}}
  else{// round him at a distance, towards his back
   const w=Math.atan2(dy,dx),b=(q.a||0)+Math.PI,to=hrrA(b-w),s=Math.abs(to)>.5?Math.sign(to):A.sd,r=N.round;a=w+s*(Math.PI/2)+(d>r+30?s*.6:d<r-30?-s*.6:0);v=hrrV(z,N.sp)*(hid?.8:1.1);if(zsWall(z.x+Math.cos(a)*26,z.y+Math.sin(a)*26,8)){A.sd=-A.sd;a=dirTo(z);v*=.7}
   if(hid&&A.cd<=0&&of>1.7){A.st='in';A.t=0}}
  const m=hrrStep(z,T,a,v,dt);if(v>4)z.ha=hrrTurn(z.ha,a,dt*9);A.fs+=m;if(A.fs>20){A.fs=0;A.ft=-(A.ft||1);gsdFoot(z,A)}},
 hit(z){const A=z.gd;if(A.see<=0)sfx('gcloak',z.x,z.y,1);A.see=Math.max(A.see,hrrGun()=='arc'?HRRN.gsd.seenA:HRRN.gsd.seen);if(A.st=='in'||A.st=='knife'){A.st='away';A.t=0;A.cd=Math.max(A.cd,1.2)}},
 die(z){sfx('gcloak',z.x,z.y,.8)}
};
let GSDF=[];
function gsdFoot(z,A){const c=Math.cos(z.ha),s=Math.sin(z.ha);GSDF.push({x:z.x-s*4*A.ft,y:z.y+15+c*2.4*A.ft,a:z.ha,t:0,T:1.5});if(GSDF.length>150)GSDF.splice(0,20);for(let i=0;i<3;i++)GSDF.push({x:z.x+rnd(-4,4),y:z.y+14+rnd(-1,2),vx:rnd(-16,16)-c*8,vy:rnd(-14,-3),d:rnd(3,6),t:-i*.03,T:rnd(.4,.7)});sfx('gstep',z.x,z.y,.5,.05)}
{const u0=upd;upd=function(dt){if(GSDF.length){for(const f of GSDF)f.t+=dt||0;GSDF=GSDF.filter(f=>f.t<f.T)}return u0.apply(this,arguments)}}
{const s0=start;start=function(){GSDF=[];return s0.apply(this,arguments)}}
HRRSP[55]=(x,y,n,o)=>{const L=[],h=zs.concat(nq).filter(z=>z.gd&&z.hp>0).length,m=Math.max(0,Math.min(n||1,HRRN.gsd.max-h));for(let i=0;i<m;i++){const z=mk(hrrT.gsd,x+rnd(-20,20),y+rnd(-20,20));push(z,ZT[z.t].r+1);if(o&&o.a!=null)z.ha=o.a;L.push(z)}return L};
Object.assign(SF,{
 gbreath:(t,d)=>{noise(t,.34,.09,d,'bandpass',1500,900,4,.12);noise(t+.48,.4,.07,d,'bandpass',800,1300,4,.16);return .95},
 gstep:(t,d)=>{noise(t,.035,.14,d,'bandpass',1700,900,1.4);return .05},
 gknife:(t,d)=>{osc('sine',2100,4300,t,.42,.13,d,.02);osc('triangle',3150,6200,t,.4,.05,d,.03);noise(t,.3,.1,d,'highpass',4200,7000,1,.05);return .5},
 gstab:(t,d)=>{noise(t,.12,.4,d,'bandpass',900,3200,2,.01);osc('sine',210,70,t+.04,.12,.32,d);return .2},
 gcloak:(t,d)=>{for(let i=0;i<5;i++)osc('square',rnd(700,2600),rnd(300,900),t+i*.045,.04,.05,d,.002);noise(t,.3,.12,d,'bandpass',2600,700,3,.02);return .35}});
// ================= hung into the game (all five are there now) =================
{const h0=hurt;hurt=function(z,d,kx,ky){const M=z&&z.hrr&&z.hp>0?HRRM[hrrKey(z.t)]:null;if(!M)return h0.apply(this,arguments);let D=+d||0;const was=M.st?M.st(z):0;try{if(M.hurt&&!z.icn){D=M.hurt(z,D,kx||0,ky||0);if(D===false)return}}catch(e){hrrSay('hurt',e);D=d}
  const r=h0.call(this,z,D,kx,ky);try{if(D>0){const h=Math.hypot(kx||0,ky||0)||1;z.hfl=.12;z.hfx=(kx||0)/h;z.hfy=(ky||0)/h;if(!z.gd&&!z.icn&&(kx||ky||z.hp<=0))zlSpray(z.x,z.y+16,kx||0,ky||0,Math.round((z.hp<=0?ZLBLOOD.kill:ZLBLOOD.hit)*ZLBLOOD.amt));if(M.hit)M.hit(z,D,kx||0,ky||0,was)}
   if(z.hp<=0&&!z._hd){z._hd=1;if(!z.icn)hrrFallen(z);if(M.die)M.die(z,kx||0,ky||0);if(!z.npay&&HRRN.all.xp>1)gainXP(HRRN.all.xp-1)}}catch(e){hrrSay('hit',e)}
  return r};for(const k in h0)hurt[k]=h0[k]}
// whoever dies near a paramedic can be got up again
{const p0=pKill;pKill=function(z,T){const r=p0.apply(this,arguments);if(zs.some(w=>w.md&&w.hp>0&&w!==z))try{mdcFell(z)}catch(e){hrrSay('fell',e)}return r}}
