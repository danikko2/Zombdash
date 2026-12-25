//# world/levels-jump.js — OVER THE EDGE: on a map with levels (world/levels.js) the dead jump down a ledge after whoever is below, and a player who presses against a ledge for a moment hops down (Dec 25, 2026; first used by Overtime Quarry)
//# USE. LVLJMP['builtin-x']={share, near, reach, run, fly, down, press, sees}: share of the dead that would jump (0..1; big ones never do), near: how close a player has to be to tempt them (px), reach: from how far off they run for the ledge, run: how fast (times their own pace),
//#   fly: seconds in the air, down: seconds on the ground before they get up again, press: seconds a player has to press against a ledge (0: players never jump), drop: least height of a ledge that counts. Nobody jumps up, nobody jumps into something solid. LVLJON(p|z, x, y): called where somebody has landed, for dust and noise.
//# o._qf is somebody's jump: from (x0, y0, z0) to (x1, y1, z1), t; o.lvz carries his height meanwhile. o._qd: how long he still lies there.
const LVLJMP={},LVLJD={share:.4,near:560,reach:230,run:1.25,fly:.46,down:.7,press:.26,drop:80};
let LVLJON=null;
const lvlJN=()=>typeof HS!='undefined'&&HS&&HS.LVL&&LVLJMP[HS.CM]||null,lvlJFt=()=>HS.FT?CMFTY:0;
// is there room for a body at (x, y)?
function lvlJFree(x,y,r){if(x<30||y<30||x>WW-30||y>WH-30)return 0;for(const w of wlAt(x,y)){const a=Math.max(w[0],Math.min(x,w[0]+w[2])),b=Math.max(w[1],Math.min(y,w[1]+w[3]));if(Math.hypot(x-a,y-b)<r)return 0}return 1}
// the next ledge down in direction (dx, dy): {d: how far, z: how high the ground below it lies}; null: none within max, or the ground rises first
function lvlJEdge(o,dx,dy,max,drop){const f=lvlJFt(),z0=lvlZ(o.x,o.y+f-2);for(let d=6;d<=max;d+=7){const h=lvlZ(o.x+dx*d,o.y+f-2+dy*d);if(h>z0+9)return null;if(h<=z0-drop)return{d,z:h,z0}}return null}
function lvlJGo(o,dx,dy,e,C,r){const f=lvlJFt();for(const L of[e.d+40,e.d+58,e.d+80])for(const s of[0,24,-24,48,-48]){const x=o.x+dx*L-dy*s,y=o.y+dy*L+dx*s;if(Math.abs(lvlZ(x,y+f-2)-e.z)<4&&lvlJFree(x,y,r)){o._qf={x0:o.x,y0:o.y,z0:e.z0,x1:x,y1:y,z1:e.z,t:0,T:C.fly*(.85+Math.min(.5,(e.z0-e.z)/500))};o.lvz=e.z0;return 1}}return 0}
// one step of a jump; 1: he has landed
function lvlJFly(o,dt){const j=o._qf,u=Math.min(1,(j.t+=dt)/j.T);o.x=j.x0+(j.x1-j.x0)*u;o.y=j.y0+(j.y1-j.y0)*u;o.lvz=j.z0+(j.z1-j.z0)*u*u+Math.sin(Math.min(1,u*1.25)*Math.PI)*16;if(u<1)return 0;o._qf=null;o.lvz=null;return 1}
const lvlJBig=z=>{const T=ZT[z.t];return!!(T.boss||T.sv||T.gh||z.mbo||(T.r||12)>=16||typeof mbIs=='function'&&mbIs(z.t))};
function lvlJTick(dt,C){const now=(lvlJTick.t=(lvlJTick.t||0)+dt),land=o=>{if(LVLJON)try{LVLJON(o,o.x,o.y)}catch(e){lvlSay('landed',e)}};
 for(const z of zs){if(!(z.hp>0)){if(z._qf){z._qf=null;z.lvz=null}continue}if(z._qf){z.alt=5;if(lvlJFly(z,dt)){z.alt=0;z._qd=C.down*(.8+Math.random()*.5);z._qx=z.x;z._qy=z.y;land(z)}continue}
  if(z._qd>0){z._qd-=dt;z.x=z._qx;z.y=z._qy;z.kx=z.ky=0;continue}
  if(z.alt>4||z.ri>0||z._ln>0||z.dug)continue;if(z._qj==null)z._qj=!lvlJBig(z)&&z.t!=14&&Math.random()<C.share?1:0;if(!z._qj)continue;
  if(z._qr){// on his way to the ledge: straight at it, whatever the ways say
   const q=z._qr,dx=q.x-z.x,dy=q.y-z.y,l=Math.hypot(dx,dy)||1;q.t+=dt;z.x=q.lx+dx/l*q.v*dt;z.y=q.ly+dy/l*q.v*dt;push(z,Math.min(ZT[z.t].r,22));const got=Math.hypot(z.x-q.lx,z.y-q.ly);q.s=got<q.v*dt*.35?q.s+dt:0;q.lx=z.x;q.ly=z.y;const e=lvlJEdge(z,q.dx,q.dy,34,C.drop);
   if(e){z._qr=null;if(!lvlJGo(z,q.dx,q.dy,e,C,Math.min(ZT[z.t].r,14)))z._qw=now+3}else if(q.s>.5||q.t>4){z._qr=null;z._qw=now+3}continue}
  if(now<(z._qw||0))continue;z._qw=now+.25+Math.random()*.2;let p=null,bd=C.near;for(const q of PL)if(alive(q)){const d=Math.hypot(q.x-z.x,q.y-z.y);if(d<bd){bd=d;p=q}}if(!p||bd<40)continue;const h=lvlZF(z);if(lvlZF(p)>h-C.drop)continue;
  // along the straight line to the player, or square to the ledge that lies in it
  const dx=(p.x-z.x)/bd,dy=(p.y-z.y)/bd,A=Math.abs(dx)>Math.abs(dy)?[[Math.sign(dx),0],[0,Math.sign(dy)||1]]:[[0,Math.sign(dy)],[Math.sign(dx)||1,0]];for(const[a,b]of A){const e=lvlJEdge(z,a,b,C.reach,C.drop);if(!e)continue;const T=ZT[z.t];z._qr={x:z.x+a*(e.d+20),y:z.y+b*(e.d+20),dx:a,dy:b,t:0,s:0,lx:z.x,ly:z.y,v:Math.max(40,T.sp*(z.spm||1)*C.run*(typeof DSP=='function'?DSP():1))};break}}
 for(const p of PL)if(p._qf&&(p.dead||p.dn)){p._qf=null;p.lvz=null}}
{const t0=svTick;svTick=function(dt){t0.apply(this,arguments);const C=lvlJN();if(C&&mode=='play')try{lvlJTick(dt,C)}catch(e){lvlSay('jump',e)}}}
// a player: whoever walks against a ledge is pushed back by it; after a moment of that he is over it
{const u0=updP;updP=function(dt){const C=lvlJN(),p=P;if(!C||!(C.press>0)||!alive(p)||mode!='play')return u0.apply(this,arguments);if(p._qf){const x=p.x,y=p.y,r=u0.apply(this,arguments);p.x=x;p.y=y;if(!p._qf)return r;if(lvlJFly(p,dt)){push(p,9);p.inv=Math.max(p.inv||0,.25);if(LVLJON)try{LVLJON(p,p.x,p.y)}catch(e){}}return r}
  const k0=push;let v=null;push=function(o,r){if(o!==p)return k0(o,r);const x=o.x,y=o.y;k0(o,r);const a=x-o.x,b=y-o.y;if(Math.abs(a)+Math.abs(b)>.15)v=[a,b]};let r;try{r=u0.apply(this,arguments)}finally{push=k0}
  if(v&&p.mv){const h=Math.abs(v[0])>Math.abs(v[1]),dx=h?Math.sign(v[0]):0,dy=h?0:Math.sign(v[1]),e=lvlJEdge(p,dx,dy,36,C.drop);if(e){p._qp=(p._qp||0)+dt;if(p._qp>=C.press){p._qp=0;if(lvlJGo(p,dx,dy,e,C,10))sfx('lvljump',p.x,p.y,.7)}return r}}p._qp=Math.max(0,(p._qp||0)-dt*2);return r}}
Object.assign(SF,{lvljump:(t,d)=>{noise(t,.16,.16,d,'bandpass',700,1700,1.2,.03);return .2},lvlland:(t,d)=>{osc('sine',150,48,t,.16,.45,d,.001);noise(t,.14,.3,d,'lowpass',700,200,.8,.001);return .26}});
