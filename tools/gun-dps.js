#!/usr/bin/env node
// Measures each gun's real damage a second in the game, headless: a player stands --dist px from a large target that
// doesn't move and fires for --secs seconds, aiming at its middle. Two numbers per gun:
//   burst      = with a bottomless magazine (no reloads; how tools/miniboss-sim.js fights)
//   sustained  = with the real magazine and reloads (reserve ammo bottomless): what a player really puts out
// The sustained numbers fill DYNGUN in zombies/dynamic-waves.js (bosses scaled to the gun expected on a level).
// Weapon progress (mastery) is off: a fresh account. Seeded, so runs compare.
//   node tools/gun-dps.js [--guns Pistol,SMG] [--dist 170] [--secs 20] [--seed 3] [--radius N] [--js]   (--js: print a DYNGUN table)
// Guns with a trigger of their own (the secret guns) are worked as a good hand works them (tools/bots/trigger.js).
// --radius: the target's hit radius (default: the average of the mini-boss families' top tiers, a boss-sized target)
// For the weapon progression work: compare a gun before and after a change by running this on both builds.
const H = require('./lib/headless');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d };
const rad = +arg('radius', 0) || 0, guns = arg('guns', ''), dist = +arg('dist', 170) || 170, secs = +arg('secs', 20) || 20, seed = Math.max(1, +arg('seed', 3) || 3), js = process.argv.includes('--js');
H.runSuite(`
boot();${require('./bots/trigger')}const RAD=${rad}||(()=>{const L=Object.keys(MBA).filter(a=>!MBA[a].community).map(a=>{const T=ZT[MBA[a].tiers[MBA[a].tiers.length-1].t];return T.hr||T.r||20});return L.reduce((q,v)=>q+v,0)/L.length})();console.log('target radius '+RAD.toFixed(0)+' px, '+${dist}+' px away');const want=${JSON.stringify(guns)}?${JSON.stringify(guns)}.split(','):WP.filter(w=>w.d>0).map(w=>w.n);const R={};
for(const n of want){const g=WP.findIndex(w=>w.n==n);if(g<0){console.log('no gun '+n);continue}const res=[];
 for(const sus of [0,1]){let s=${seed};Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};
  setGM('f');mapId=0;sel=0;MPn=0;MBG.on='off';start();BRK=null;zs=[];bs=[];ep=[];toSp=0;spT=1e9;WL=[];wave=5;P.own=WP.map((w,i)=>i);if(!P.mg)amInit(P);P.cur=g;P.ci=0;
  const x0=P.x,y0=P.y,z=mk(2,x0+${dist},y0);z.hp=z.m0=z.mh=1e9;z.hr=RAD;zs.push(z);const h0=z.hp;
  inp=function(p){p.a=Math.atan2(z.y-p.y,z.x-p.x);return{mx:0,my:0,fire:true}};arsBot();
  let T=0;while(T<${secs}){P.inv=9;P.hp=P.mx;P.x=x0;P.y=y0;z.x=x0+${dist};z.y=y0;z.kx=z.ky=0;z.hp=Math.max(z.hp,1e8);for(const k in P.am)P.am[k]=999;if(!sus){if(P.mg)P.mg[P.cur]=99;P.rl=0}tick(1);T+=1/60}
  res.push((h0-z.hp)/T)}
 R[n]=res;console.log(n.padEnd(14)+' burst '+res[0].toFixed(1).padStart(6)+'   sustained '+res[1].toFixed(1).padStart(6))}
if(${js})console.log('var DYNGUN = {'+Object.keys(R).filter(n=>R[n][1]<1e5).map(n=>JSON.stringify(n)+': '+R[n][1].toFixed(1)).join(', ')+'};');
`, { html: arg('html', H.ROOT + '/index.html') });
