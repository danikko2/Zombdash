// The Burrower family (miniboss/burrower.js: Gravedigger, Lurker, Undertaker) and what it brought to the library:
// burrowing (a tier's "burrow" section), the "emerge" rule event, being dug out by explosions, and the pull ability.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
let sd=7;Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
for(const a in MBG.pool)MBG.pool[a]=a=='burrow'?1:0;   // this suite is about the Burrower family
const fresh=(w)=>{MBG.on='off';setGM('f');mapId=0;sel=0;MPn=0;start();BRK=null;zs=[];bs=[];ep=[];toSp=0;spT=1e9;WL=[];MBPJ=[];MBHZ=[];MBRC=[];wave=w||10;P.inv=1e9;P.hp=P.mx;P.fx=null;HS.CEIL=null};
const C=MBA.burrow,T3=C.tiers.map(D=>D.t),st=z=>z.mbo.st,until=(f,max)=>{let T=0;while(!f()&&T<(max||10)){tick(1);T+=1/60}return T};
const F0=C.tiers.map(D=>Object.assign({},D.fon)),solo=(i,L)=>{for(const F of C.tiers[i].feat)C.tiers[i].fon[F.id]=L.includes(F.id)?'1':'0'},all=()=>C.tiers.forEach((D,i)=>Object.assign(D.fon,F0[i]));

// ----- the family -----
{ok(C&&!C.community&&['Gravedigger','Lurker','Undertaker'].every((n,i)=>C.tiers[i].n==n&&ZT[T3[i]].boss),'the Burrower family: Gravedigger, Lurker, Undertaker');
 ok(C.tiers.every(D=>D.bur&&D.bur.down<=4&&D.bur.up>=D.bur.down),'every tier burrows, never underground longer than '+C.tiers.map(D=>D.bur.down).join(' / ')+' s, and longer above than below');
 ok(C.tiers[0].bur.rng=='never'&&C.tiers[1].bur.rng=='sometimes'&&C.tiers[2].bur.rng=='alternate'&&C.tiers[2].bur.chain>0&&!C.tiers[0].bur.chain,'the Lurker can come up at range; the Undertaker alternates and chains its ambushes');
 ok(!mbFOn(C.tiers[0],'spikes')&&mbFOn(C.tiers[1],'spikes')&&!mbFOn(C.tiers[1],'pull')&&mbFOn(C.tiers[2],'pull'),'by default: spikes from the Lurker up, the pull only on the Undertaker')}

// ----- it digs down, travels underground out of reach, and bursts out beside its target -----
{fresh(10);const x0=P.x,y0=P.y;const z=mbMake(T3[0],x0+420,y0);zs.push(z);solo(0,['burrow','burst']);const M=z.mbo,BU=C.tiers[0].bur;until(()=>M.und=='dig',6);ok(M.und=='dig','after a moment above ground it digs down');
 const hD=z.hp;hurt(z,10,0,0);ok(z.hp<hD,'still hittable while it digs');until(()=>M.und=='down',2);ok(M.und=='down'&&z.und,'then it is underground');
 const h0=z.hp;hurt(z,50,0,0);bs.push({x:P.x,y:P.y,px:P.x,py:P.y,vx:900,vy:0,l:1,d:50,o:P,g:0});tick(15);ok(z.hp==h0,'shots pass over it');let er='';try{mbDraw(z,ZT[z.t])}catch(e){er=String(e)}ok(!er,'its mound draws '+er);
 const d0=Math.hypot(mbGX(z)-x0,mbGY(z)-y0);tick(30);P.x=x0;P.y=y0;ok(Math.hypot(mbGX(z)-x0,mbGY(z)-y0)<d0-30,'it travels toward its target, fast');
 P.inv=0;const hp0=P.hp;const T=until(()=>!M.und,6);P.x=x0;P.y=y0;const d=Math.hypot(mbGX(z)-x0,mbGY(z)-y0);ok(!M.und&&!z.und&&T<BU.down+1.5,'it bursts out after '+T.toFixed(1)+' s');ok(d<BU.near+40,'beside its target ('+Math.round(d)+' px)');
 until(()=>st(z)=='rec'||P.hp<hp0,2);ok(P.hp<hp0,'the burst hits a player standing there');P.inv=1e9;hurt(z,10,0,0);ok(z.hp<h0,'above ground it can be hurt');
 const T2=until(()=>M.und=='dig',BU.up+3);ok(Math.abs(T2-BU.up)<2,'above ground about '+BU.up+' s ('+T2.toFixed(1)+'), then down again');all()}

// ----- it dives head first, and leaves a mole's ridge of broken ground that stays 60 s, then fades -----
{fresh(10);const x0=P.x,y0=P.y;const z=mbMake(T3[0],x0+420,y0);zs.push(z);solo(0,['burrow']);const M=z.mbo,BU=C.tiers[0].bur;until(()=>M.und=='dig',6);const g0=mbGX(z);let top=0,tip=0,tA=0,tG=0;until(()=>{top=Math.max(top,M.lift||0);tip=Math.max(tip,M.dvU||0);if(M.und=='dig'){if((M.dvU||0)<(M.dvA||1))tA+=1/60;else tG+=1/60}return M.und=='down'},2);ok(tA<tG,'quick through the air ('+tA.toFixed(2)+' s), slower going into the ground ('+tG.toFixed(2)+' s)');ok(top>BU.dh*.8&&tip>.9,'like a dive into a pool: it jumps '+Math.round(top)+' px up and comes down head first');let er0='';try{M.und='dig';M.dvU=.8;mbDraw(z,ZT[z.t]);M.und='down';M.dvU=0}catch(e){er0=String(e)}ok(!er0,'the dive draws '+er0);
 ok(g0-mbGX(z)>BU.dv*.5,'it dives forward into the ground ('+Math.round(g0-mbGX(z))+' px)');ok(MBTRAIL.length&&MBTRAIL[0].h,'leaving a hole where it went in');
 for(let k=0;k<90;k++){tick(1);P.x=x0;P.y=y0}const n=MBTRAIL.length;ok(n>5,'a ridge of broken ground follows its path ('+n+' pieces)');
 let er='';try{mbTrailDraw()}catch(e){er=String(e)}ok(!er,'it draws '+er);ok(BU.tr==60,'it stays '+BU.tr+' s');
 {const q=MBTRAIL[MBTRAIL.length-3],c0=MBCLK;P.hp=P.mx;P.fx=[];P.x=q.x;P.y=q.y-12;mbWorldTick(0);const k1=mbFxK(P,'move');ok(Math.abs(k1-BU.tsl)<.02&&BU.tsl<1,'walking on the ridge slows players (x'+k1.toFixed(2)+')');
  P.fx=[];MBCLK=q.t+q.L-q.F/2;mbWorldTick(0);const k2=mbFxK(P,'move');ok(k2>k1+.05&&k2<1,'less as it fades (x'+k2.toFixed(2)+')');
  P.fx=[];MBCLK=c0;P.x=q.x+500;P.y=q.y+500;mbWorldTick(0);ok(mbFxK(P,'move')==1,'off the ridge: no slow');P.x=x0;P.y=y0;P.fx=[]}
 const t0=MBTRAIL[0].t;MBCLK=t0+30;mbWorldTick(0);ok(MBTRAIL.length>=n,'still there after 30 s');MBCLK=t0+61;mbWorldTick(0);ok(!MBTRAIL.some(p=>p.t<=t0+.5),'gone after a minute');
 ok(cmCeilAt?1:1,'');balInit();ok(['burrowtr','burrowtf','burrowtw','burrowdv','burrowdh','burrowda'].every(k=>BALM['Mburrow0'+k]),'Game Balance: trail time, fade, width and dive distance');all()}

// ----- an explosion digs it out, stunned -----
{fresh(10);const z=mbMake(T3[0],P.x+500,P.y);zs.push(z);solo(0,['burrow']);const M=z.mbo;until(()=>M.und=='down',8);const h0=z.hp;boom(z.x,z.y,30);
 ok(!M.und&&!z.und&&st(z)=='stun'&&z.hp<h0,'an explosion digs it out, stunned (and hurts it)');
 fresh(10);const y=mbMake(T3[0],P.x+500,P.y);zs.push(y);until(()=>y.mbo.und=='down',8);hurt(y,5,C.tiers[0].bur.kb+50,0);ok(!y.mbo.und&&st(y)=='stun','so does a heavy blow');all()}

// ----- the Lurker comes up at range and fires spikes -----
{fresh(30);const x0=P.x,y0=P.y;const z=mbMake(T3[1],x0+600,y0);zs.push(z);solo(1,['burrow','spikes']);const M=z.mbo;C.tiers[1].bur.rng='alternate';M.undA=false;until(()=>M.und=='down',8);ok(M.undR,'this time it means to come up at range');
 until(()=>MBRC.length>0||(!M.und&&st(z)=='pursue'),8);const d=Math.hypot(mbGX(z)-x0,mbGY(z)-y0);ok(M.atk=='spikesUp'&&MBRC.length==C.tiers[1].atk.spikes.n&&MBRC.every(r=>r.look=='spike'),'it comes up and fires a spread of '+MBRC.length+' spikes');ok(d>150&&d<C.tiers[1].bur.rd+60,'from range ('+Math.round(d)+' px)');C.tiers[1].bur.rng='sometimes';all()}

// ----- the Undertaker: chained ambushes, and a pull as it comes up -----
{fresh(50);const x0=P.x,y0=P.y;const z=mbMake(T3[2],x0+300,y0);zs.push(z);solo(2,['burrow','burst']);const M=z.mbo,BU=C.tiers[2].bur;BU.rng='never';const ups=[];let last=null,t=0,tUp=0;for(let k=0;k<60*40&&ups.length<4;k++){tick(1);t+=1/60;P.x=x0;P.y=y0;if(!M.und&&last){tUp=t}if(M.und=='dig'&&last!='dig'&&tUp)ups.push(t-tUp);last=M.und}
 ok(ups.length>=3&&ups[0]<BU.cup+1.5&&ups[1]<BU.cup+1.5&&ups[2]>BU.up-1.5,'two short stays above ground, then a long one ('+ups.slice(0,3).map(v=>v.toFixed(1)).join(', ')+' s)');BU.rng='alternate';all();
 fresh(50);const y=mbMake(T3[2],P.x+60,P.y);zs.push(y);solo(2,[]);const A=C.tiers[2].atk.pull;P.x=mbGX(y)-180;P.y=mbGY(y);const d0=Math.hypot(P.x-mbGX(y),P.y-mbGY(y));y.mbo.seq=[];mbGo(y,'pursue');C.tiers[2].fon.pull='1';mbAttack(y,'pull');until(()=>st(y)=='rec',3);
 const d1=Math.hypot(P.x-mbGX(y),P.y-mbGY(y));ok(d0-d1>A.dist*.7&&d0-d1<=A.dist+2,'its pull drags a nearby player '+Math.round(d0-d1)+' px toward it, in '+A.sec+' s');ok(mbFOn(F0[2]?C.tiers[2]:C.tiers[2],'pull')&&C.tiers[2].ai.find(r=>r.id=='burstPull').use.join()=='burst,pull,sweep','as it comes up: burst, pull, sweep');all()}

// ----- Game Balance, the definition -----
{balInit();ok(['burrowup','burrowdown','burrowk','burrownear','burrowrng','burrowchain','burrowstun','abpulldist'].every(k=>BALM['Mburrow2'+k]),'Game Balance has every burrowing number');
 const c=mbCheck(mbExportText('burrow'));ok(c.ok&&c.tiers.length==3,'the family exports to a definition that checks clean')}
`, { html });
process.exit(errs.length ? 1 : 0);
