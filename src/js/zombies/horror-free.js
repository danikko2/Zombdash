//# zombies/horror-free.js — the secret base's own zombies in Free Play on its two maps (and one at a time from the Spawning Lab, F9): from the third wave on a few of them come in place of ordinary ones; on no other map (Dec 25, 2026)
// HRRN.free: from which wave each may come, how many of each at once, how likely. Sleepers and strangers stand somewhere out of sight and wait to be found; the others come as everybody does.
// They never hold a wave up: once nobody else is left, an alarm clock goes off, the sleepers wake and come to where somebody stands, again and again; a stranger loses its patience.
const HRRFM=['builtin-throat','builtin-dayzero'];let HRRFT=0;
const hrrFree=()=>GMD=='f'&&!!HS&&HRRFM.includes(HS.CM)&&!STG&&!(typeof TRX!='undefined'&&TRX);
// a place on the map one can walk to, out of everybody's sight, at least d0 px off
function hrrSpot(r,d0){const A=PL.filter(alive);if(!A.length||!bl||!fd)return null;let b=null;for(let i=0;i<120;i++){const x=rnd(50,WW-50),y=rnd(60,WH-50),k=(y/gs|0)*gw+(x/gs|0);if(bl[k]||!(fd[k]>0)||zsWall(x,y,r+6)||spBad(x,y)||NOGO.some(q=>x>q[0]&&x<q[2]&&y>q[1]&&y<q[3])||zs.some(z=>z.hrr&&Math.hypot(z.x-x,z.y-y)<75))continue;const d=Math.min(...A.map(p=>Math.hypot(p.x-x,p.y-y)));if(d<d0)continue;if(!b)b=[x,y];if(d<2200&&!A.some(p=>los(p,{x,y})))return[x,y]}return b}
// n of type t somewhere near the players (as anybody who comes now), ready in zs; null: no place
function hrrBring(t,n){let L=null;if(t==51||t==54){const s=hrrSpot(ZT[t].r,420);if(!s)return null;L=HRRSP[t](s[0],s[1],n||1,{a:rnd(-3.1,3.1)});zs.push(...L);return L}
 const q=zsPick(t)||hrrSpot(ZT[t].r,300);if(!q)return null;L=HRRSP[t](q[0],q[1],n||1,{a:Math.atan2(P.y-q[1],P.x-q[0])});for(const z of L){if(q[2])zRise(z);zs.push(z)}return L.length?L:null}
function hrrFreeOne(){const F=HRRN.free;if(Math.random()>=Math.min(F.pm,F.p0+F.pw*wave))return null;const n={};for(const z of zs)if(z.hrr&&z.hp>0)n[z.t]=(n[z.t]||0)+1;
 const L=[51,52,53,54,55].filter(t=>wave>=F['f'+t]&&(t==52?RIOL.length<F.m52&&toSp>4:(n[t]||0)<F['m'+t]));if(!L.length)return null;const t=L[Math.random()*L.length|0],k=t==52?Math.min(7,3+(wave/8|0),toSp-2):1,G=hrrBring(t,k);if(!G)return null;toSp=Math.max(1,toSp-G.length+1);return G[0]}
{const s0=spawnZ;spawnZ=function(tf){if(tf==null&&hrrFree()&&wave>=HRRN.free.f51){let z=null;try{z=hrrFreeOne()}catch(e){hrrSay('free play',e)}if(z)return z}return s0.apply(this,arguments)}}
// nobody else left: the alarm clock
const hrrLazy=z=>z.ns?z.ns.st=='s'||z.ns.st=='q'||z.ns.st=='l'||z.ns.st=='b':z.mi?z.mi.st=='sit':false;
function hrrAlarm(){let n=0;for(const z of zs){if(!(z.hp>0))continue;const p=hrrNear(z.x,z.y);if(!p)return;if(z.ns){if(z.ns.st=='s'||z.ns.st=='q'||z.ns.st=='l'||z.ns.st=='b'){if(n++<3)sfx('nalarm',z.x,z.y,1);FT.push({x:z.x,y:z.y-62,t:'RRRRING',c:'#ffe08a',l:1.1});nshWake(z,p.x+rnd(-20,20),p.y+rnd(-20,20),p,null)}}else if(z.mi&&z.mi.st=='sit')mimUnfold(z)}}
{const u0=upd;upd=function(){const r=u0.apply(this,arguments);if(HRRFT||NSHL.length||zs.length&&zs.length<4)try{const dt=arguments[0]||0;if(mode=='play'&&hrrFree()&&toSp<=0&&!nq.length&&zs.length&&zs.every(z=>!(z.hp>0)||hrrLazy(z))){HRRFT+=dt;if(HRRFT>=HRRN.free.al){HRRFT=.001;hrrAlarm()}}else HRRFT=0}catch(e){hrrSay('alarm',e)}return r}}
Object.assign(SF,{
 // a clock with two bells
 nalarm:(t,d)=>{for(let i=0;i<14;i++){const u=t+i*.055;osc('triangle',i%2?2480:2090,i%2?2470:2080,u,.07,.12,d,.002);osc('sine',i%2?4960:4180,i%2?4900:4100,u,.05,.05,d,.001);noise(u,.012,.1,d,'highpass',5200)}return .95}});
