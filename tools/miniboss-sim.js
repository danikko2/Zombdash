#!/usr/bin/env node
// Measures mini-bosses in the real game, headless: how long a player takes to kill one with a given gun, and how much
// damage one does to a player a minute. Seeded, so runs compare.
//   node tools/miniboss-sim.js [--arch jug] [--tier 0|1|2|all] [--guns 0,1,2,3] [--wave N] [--players 1-4]
//                              [--only kill,hurt] [--set '{"MBG":{"dmg":2}}'] [--secs 120] [--map N]
// kill: for each gun, two scripted players: "body" keeps ~170 px off and shoots its middle (never flanks); "smart" does the
//       same until it kneels, then gets behind it and shoots the weak point. The player can't be hurt.
// hurt: damage a minute to a player standing in its reach ("still") and to one running a 220 px circle at full speed ("kite").
// --map: play on that map's walls near its player start (default: open ground, no walls, so runs are repeatable)
// --wave: the wave the boss scales for (default: the tier's first wave). --set: changes to MBG / tier fields first, e.g.
//   '{"tier":{"armor":.8}}' or '{"MBG":{"stg":{"pistol":1.5}}}'.
const H = require('./lib/headless'), path = require('path');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d };
const arch = arg('arch', 'jug'), tiers = arg('tier', 'all'), guns = arg('guns', '0,1,2,3').split(',').map(Number), only = arg('only', 'kill,hurt').split(','),
  wv = arg('wave', ''), map = arg('map', ''), np = +arg('players', 1), set = arg('set', '{}'), secs = +arg('secs', 120);
H.runSuite(`
boot();const A=MBA['${arch}'];if(!A){console.log('no archetype ${arch}: '+Object.keys(MBA));throw 0}
const SET=${set};if(SET.MBG)(function m(o,s){for(const k in s){if(s[k]&&typeof s[k]=='object'&&!Array.isArray(s[k]))m(o[k],s[k]);else o[k]=s[k]}})(MBG,SET.MBG);
const tiers='${tiers}'=='all'?[0,1,2]:'${tiers}'.split(',').map(Number);
const setup=(i,w)=>{let s=11;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};
 if(${np}>1){const sl=[{ci:0,ac:S.ac,inp:'km',v:0,rdy:1}];for(let k=1;k<${np};k++)sl.push({ci:k,ac:'G',inp:k-1,v:0,rdy:1});LBY={s:sl};mapId=${map||0};startMP()}else{setGM('f');mapId=${map||0};sel=0;MPn=0;start()}
 BRK=null;zs=[];bs=[];toSp=0;spT=1e9;${map===''?'WL=[];':''}wave=w;if(SET.tier)Object.assign(A.tiers[i],SET.tier);for(const p of PL){p.own=WP.map((w,i)=>i);if(!p.mg)amInit(p)}};
const tw=i=>${wv ? +wv : 0}||mbTierWave(i);
const i0=inp;
if('${only}'.includes('kill'))for(const i of tiers)for(const g of ${JSON.stringify(guns)})for(const mode of ['body','smart']){
 setup(i,tw(i));P.cur=g;const z=mbMake(A.tiers[i].t,P.x+260,P.y,{wave:tw(i)});zs.push(z);let aim=null,mv=null;
 inp=function(p){if(p!==PL[0])return{mx:0,my:0,fire:false};if(aim)p.a=Math.atan2(aim.y-p.y,aim.x-p.x);let mx=0,my=0;if(mv){const d=Math.hypot(mv.x-p.x,mv.y-p.y);if(d>6){mx=(mv.x-p.x)/d*50;my=(mv.y-p.y)/d*50}}return{mx,my,fire:!!aim}};
 let T=0,st=0,kn=0,last='';const w0=MBST.wp,p0=MBST.pops,h0=z.hp;
 while(z.hp>0&&T<${secs}){for(const p of PL){p.inv=9;p.hp=p.mx;for(const k in p.am)p.am[k]=999;if(p.mg)p.mg[p.cur]=99;p.rl=0}
  const M=z.mbo,gx=mbGX(z),gy=mbGY(z),w=(M.D.wp||[])[0];
  if(mode=='smart'&&w&&mbWpOpen(M,w)){const b=M.fa+Math.PI;mv={x:gx+Math.cos(b)*130,y:gy+Math.sin(b)*130};aim=mbWpPos(z,w,0)}
  else{const d=Math.hypot(P.x-gx,P.y-gy);mv=d<150?{x:P.x+(P.x-gx)/d*60,y:P.y+(P.y-gy)/d*60}:null;aim={x:z.x,y:z.y}}
  if(M.st!=last){if(M.st=='stagger')st++;last=M.st}if(M.st=='stagger')kn+=1/60;tick(1);T+=1/60}
 console.log('KILL '+A.tiers[i].n.padEnd(11)+' wave '+String(tw(i)).padEnd(3)+' '+WP[g].n.padEnd(10)+' '+mode.padEnd(5)+' health '+String(Math.round(h0)).padEnd(5)+(z.hp<=0?'killed in '+T.toFixed(1)+' s':'alive after ${secs} s')+' · staggers '+st+' · kneeling '+kn.toFixed(1)+' s · weak-point hits '+(MBST.wp-w0)+' · pops '+(MBST.pops-p0));
 inp=i0}
if('${only}'.includes('hurt'))for(const i of tiers)for(const mode of ['still','kite']){
 setup(i,tw(i));const z=mbMake(A.tiers[i].t,P.x+260,P.y,{wave:tw(i)});zs.push(z);z.hp=z.mh=1e6;const cx=P.x,cy=P.y;let T=0,dmg=0,ang=0;
 inp=function(p){if(mode!='kite'||p!==PL[0])return{mx:0,my:0,fire:false};const tx=cx+Math.cos(ang)*220,ty=cy+Math.sin(ang)*220,d=Math.hypot(tx-p.x,ty-p.y);return{mx:d>4?(tx-p.x)/d*50:0,my:d>4?(ty-p.y)/d*50:0,fire:false}};
 while(T<60){const h=P.hp;tick(1);T+=1/60;if(P.hp<h)dmg+=h-P.hp;P.hp=P.mx;P.dn=0;ang+=1/60*(150/220)}
 console.log('HURT '+A.tiers[i].n.padEnd(11)+' wave '+String(tw(i)).padEnd(3)+' '+mode.padEnd(5)+' '+dmg+' damage a minute'+(S.df?' (Hard)':''));inp=i0}
if(ERRS.length)console.log('game errors: '+ERRS.slice(0,3).join(' | '));
`, { html: path.join(H.ROOT, 'index.html') });
