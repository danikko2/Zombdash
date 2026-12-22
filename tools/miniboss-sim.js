#!/usr/bin/env node
// Measures mini-bosses in the real game, headless: how long a player takes to kill one with a given gun, and how much
// damage one does to a player a minute. Seeded, so runs compare.
//   node tools/miniboss-sim.js [--arch jug] [--tier 0|1|2|all] [--guns 0,1,2,3] [--wave N] [--players 1-4]
//                              [--only kill,hurt] [--set '{"MBG":{"dmg":2}}'] [--secs 120] [--map N] [--role elite] [--level N] [--seed N] [--at X,Y]
// kill: for each gun, two scripted styles (with --players N the whole team plays that way, against the bosses the
//       encounter brings: one, or two with 3-4 players): "body" keeps ~170 px off and shoots its middle (never flanks); "smart" does the
//       same until it kneels, then gets behind it and shoots the weak point. Both walk in when it is further than 290 px or
//       out of sight (a boss that keeps its distance). The player can't be hurt.
// hurt: damage a minute to a player standing in its reach ("still") and to one running a 220 px circle at full speed ("kite").
// --map: play on that map's walls near its player start (default: open ground, no walls, so runs are repeatable)
// --role elite: the boss as an elite of a regular wave (its elite health and damage, MBG.elite). --level N: as on campaign
//   level N (MBG.lvl shares; 0 by default changes nothing). --wave: the wave the boss scales for (default: the tier's first wave). --set: changes to MBG / tier fields first, e.g.
//   '{"tier":{"armor":.8}}' or '{"MBG":{"stg":{"pistol":1.5}}}'. --at X,Y: where the players start (e.g. outdoors on a map that starts them inside a house: the scripted player
//   walks straight at the boss and can't find a door).
// --v2 1: Dynamic Spawning V2 on (a dedicated boss is scaled to the gun expected on --level N, or by --wave in free play;
//   DYNB in zombies/dynamic-waves.js; --set '{"DYNB":{"weap":"persist"}}').
//   --seed N: another random seed (default 11); try a few for bosses whose
//   fights vary a lot (a pounce that lands or misses), and take the middle time.
const H = require('./lib/headless'), path = require('path');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d };
const arch = arg('arch', 'jug'), tiers = arg('tier', 'all'), guns = arg('guns', '0,1,2,3').split(',').map(Number), only = arg('only', 'kill,hurt').split(','),
  wv = arg('wave', ''), map = arg('map', ''), np = +arg('players', 1), set = arg('set', '{}'), secs = +arg('secs', 120), role = arg('role', 'dedicated'), lvl = arg('level', ''), seed = Math.max(1, +arg('seed', 11) | 0), at = String(arg('at', '')).split(',').map(Number);
H.runSuite(`
boot();const A=MBA['${arch}'];if(!A){console.log('no archetype ${arch}: '+Object.keys(MBA));throw 0}
const SET=${set};DYN.on=${JSON.stringify(arg('v2', '') ? 'dyn' : 'legacy')};if(SET.DYNB)Object.assign(DYNB,SET.DYNB);if(SET.DYNMB)(function m(o,s){for(const k in s){if(s[k]&&typeof s[k]=='object'&&!Array.isArray(s[k])&&o[k])m(o[k],s[k]);else o[k]=s[k]}})(DYNMB,SET.DYNMB);if(SET.MBG)(function m(o,s){for(const k in s){if(s[k]&&typeof s[k]=='object'&&!Array.isArray(s[k]))m(o[k],s[k]);else o[k]=s[k]}})(MBG,SET.MBG);
const tiers='${tiers}'=='all'?[0,1,2]:'${tiers}'.split(',').map(Number);
const setup=(i,w)=>{let s=${seed};Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};
 if(${np}>1){const sl=[{ci:0,ac:S.ac,inp:'km',v:0,rdy:1}];for(let k=1;k<${np};k++)sl.push({ci:k,ac:'G',inp:k-1,v:0,rdy:1});LBY={s:sl};mapId=${map||0};startMP()}else{setGM('f');mapId=${map||0};sel=0;MPn=0;start()}
 BRK=null;zs=[];bs=[];toSp=0;spT=1e9;${map===''?'WL=[];':''}wave=w;if(SET.tier)Object.assign(A.tiers[i],SET.tier);for(const p of PL){p.own=WP.map((w,i)=>i);if(!p.mg)amInit(p)}${at.length==2&&at.every(v=>v>=0)?'PL.forEach((p,k)=>{p.x='+at[0]+'+k*30;p.y='+at[1]+'});':''}};
const tw=i=>${wv ? +wv : 0}||mbTierWave(i);
const i0=inp;
if('${only}'.includes('kill'))for(const i of tiers)for(const g of ${JSON.stringify(guns)})for(const mode of ['body','smart']){
 setup(i,tw(i));const nb=Math.max(1,Math.min(A.tiers[i].max||3,(+(MBE['${arch}']||MBE0).n||1)+(${np}>=3?+MBG.extra34||0:0))),B=[];
 for(let k=0;k<nb;k++){const z=mbMake(A.tiers[i].t,P.x+260,P.y+(k-(nb-1)/2)*220,{wave:tw(i),role:'${role}'${lvl!==''?',level:'+lvl:''}});zs.push(z);B.push(z)}PL.forEach((p,k)=>{p.cur=g;p.y+=k*30});
 // every player plays the same way, each against the boss nearest to them
 inp=function(p){const L=B.filter(z=>z.hp>0);if(!L.length)return{mx:0,my:0,fire:false};const z=L.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0],M=z.mbo,gx=mbGX(z),gy=mbGY(z),w=(M.D.wp||[])[0];let aim,mv;
  if(mode=='smart'&&w&&mbWpOpen(M,w)){const b=M.fa+Math.PI+(p.pi||0)*.25;mv={x:gx+Math.cos(b)*130,y:gy+Math.sin(b)*130};aim=mbWpPos(z,w,(p.pi||0)%Math.max(1,M.wp[w.id].s.length))}
  else{const d=Math.hypot(p.x-gx,p.y-gy);mv=d<150?{x:p.x+(p.x-gx)/d*60,y:p.y+(p.y-gy)/d*60}:(d>290||!los(p,{x:z.x,y:z.y}))?{x:gx,y:gy}:null;aim={x:z.x,y:z.y}}   // too far or out of sight (a boss that keeps away): go after it
  p.a=Math.atan2(aim.y-p.y,aim.x-p.x);let mx=0,my=0;if(mv){const d=Math.hypot(mv.x-p.x,mv.y-p.y);if(d>6){mx=(mv.x-p.x)/d*50;my=(mv.y-p.y)/d*50}}return{mx,my,fire:true}};
 let T=0,st0=MBST.stag;const w0=MBST.wp,p0=MBST.pops,h0=B[0].hp;
 while(B.some(z=>z.hp>0)&&T<${secs}){for(const p of PL){p.inv=9;p.hp=p.mx;p.dn=0;for(const k in p.am)p.am[k]=999;if(p.mg)p.mg[p.cur]=99;p.rl=0}tick(1);T+=1/60}
 console.log('KILL '+A.tiers[i].n.padEnd(11)+' wave '+String(tw(i)).padEnd(3)+' '+WP[g].n.padEnd(10)+' '+mode.padEnd(5)+' ${np} player(s), '+nb+' boss(es) of health '+String(Math.round(h0)).padEnd(5)+(B.every(z=>z.hp<=0)?'killed in '+T.toFixed(1)+' s':'alive after ${secs} s ('+B.map(z=>Math.round(Math.max(0,z.hp)/z.mh*100)+'%').join(', ')+' left)')+' · staggers '+(MBST.stag-st0)+' · weak-point hits '+(MBST.wp-w0)+' · pops '+(MBST.pops-p0));
 inp=i0}
if('${only}'.includes('hurt'))for(const i of tiers)for(const mode of ['still','kite']){
 setup(i,tw(i));const z=mbMake(A.tiers[i].t,P.x+260,P.y,{wave:tw(i),role:'${role}'${lvl!==''?',level:'+lvl:''}});zs.push(z);z.hp=z.mh=1e6;const cx=P.x,cy=P.y;let T=0,dmg=0,ang=0;
 inp=function(p){if(mode!='kite'||p!==PL[0])return{mx:0,my:0,fire:false};const tx=cx+Math.cos(ang)*220,ty=cy+Math.sin(ang)*220,d=Math.hypot(tx-p.x,ty-p.y);return{mx:d>4?(tx-p.x)/d*50:0,my:d>4?(ty-p.y)/d*50:0,fire:false}};
 while(T<60){const h=P.hp;tick(1);T+=1/60;if(P.hp<h)dmg+=h-P.hp;P.hp=P.mx;P.dn=0;ang+=1/60*(150/220)}
 console.log('HURT '+A.tiers[i].n.padEnd(11)+' wave '+String(tw(i)).padEnd(3)+' '+mode.padEnd(5)+' '+dmg+' damage a minute'+(S.df?' (Hard)':''));inp=i0}
if(ERRS.length)console.log('game errors: '+ERRS.slice(0,3).join(' | '));
`, { html: path.join(H.ROOT, 'index.html') });
