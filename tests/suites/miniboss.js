// The mini-boss framework (miniboss/*, dev/miniboss-panel.js) and the Juggernaut family: tiers, armour, stagger, the neck
// weak point, recovery, the Titan's shockwave, targeting with 1-4 players, encounters and their support horde, wave end,
// Game Balance rows, the old bosses with the switch off, draw order and the developer tools staying in test mode.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
let sd=7;const R0=Math.random;Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
for(const a in MBG.pool)MBG.pool[a]=a=='jug'?1:0;   // this suite is about the Juggernaut family: boss waves deal only it
const fresh=(w)=>{MBG.on='off';setGM('f');mapId=0;sel=0;MPn=0;start();BRK=null;zs=[];bs=[];ep=[];toSp=0;spT=1e9;wave=w||10;P.inv=1e9;P.hp=P.mx};
const T3=MBA.jug.tiers.map(D=>D.t);
const shot=(x0,y0,x1,y1,d,g)=>{const a=Math.atan2(y1-y0,x1-x0),v=900;bs.push({x:x0,y:y0,px:x0,py:y0,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,d,o:P,g:g??0});for(let i=0;i<30&&bs.length;i++)tick(1)};

// ----- tiers, independent instances -----
{fresh(10);
 ok(MBA.jug&&T3.length==3&&T3.every(t=>ZT[t].boss&&mbIs(t)),'the Juggernaut family registers three tiers as boss types: '+T3.join(','));
 ok(['Juggernaut','Behemoth','Titan'].every((n,i)=>ZT[T3[i]].n==n),'tier names Juggernaut, Behemoth, Titan');
 const L=T3.map((t,i)=>{const z=mbMake(t,P.x-200+i*200,P.y-260);zs.push(z);return z});
 ok(L.every((z,i)=>z.mbo&&z.mbo.i==i&&z.mbo.st=='spawn'&&Math.abs(z.hp-ZT[z.t].hp)<1e-6),'each tier spawns on its own, at its own health (solo, Normal, its first wave)');
 ok(!JSON.stringify(Object.keys(MBA.jug.tiers[0].atk)).includes('summon')&&!MBA.jug.tiers.some(D=>D.atk.summon),'no summoning: the old Juggernaut\\'s Runners are gone');
 mbForce(L[0],'kneel');tick(1);ok(L[0].mbo.st=='stagger'&&L[1].mbo.st!='stagger'&&L[2].mbo.st!='stagger','three at once keep their own state (one kneels, the others don\\'t)');
 const z2=mbMake(T3[0],P.x+300,P.y);zs.push(z2);ok(z2.mbo!==L[0].mbo&&z2.mbo.wp!==L[0].mbo.wp,'two of the same tier have separate state');
 secs(4);ok(!ERRS.length,'four mini-bosses run 4 s without errors '+ERRS.join(' | '))}

// ----- armour, stagger, kneeling, the weak point -----
{fresh(10);const D=MBA.jug.tiers[0];const z=mbMake(T3[0],P.x+260,P.y);zs.push(z);secs(1.2);
 const h0=z.hp,s0=z.mbo.stg;hurt(z,10,0,0);
 ok(Math.abs((h0-z.hp)-10*(1-D.armor))<1e-9,'biological armour: a 10 hit takes '+(h0-z.hp).toFixed(2)+' ('+Math.round(D.armor*100)+'% stopped)');
 ok(z.mbo.stg-s0>9,'the same hit builds stagger: '+(z.mbo.stg-s0).toFixed(1));
 const h1=z.hp;z.mbo.hitT=-99;secs(2);ok(z.hp==h1&&z.mbo.stg<s0+10,'stagger drains on its own and never heals or hurts it (health '+h1.toFixed(1)+' → '+z.hp.toFixed(1)+')');
 z.hp=z.mh;const sm=mbStgMax(z);for(let i=0;i<200&&z.mbo.st!='stagger';i++){shot(P.x,P.y,z.x,z.y,3.5,0);if(z.mbo.st!='stagger')tick(2)}
 ok(z.mbo.st=='stagger','sustained pistol fire from the front makes it kneel (meter '+sm+')');
 ok(z.hp>z.mh*.5,'it kneels long before it dies: health '+Math.round(z.hp/z.mh*100)+'%: stagger is apart from health');
 const w=D.wp[0],S=z.mbo.wp.neck,sp0=S.s[0].hp;
 ok(S.s.length==1&&Math.abs(sp0-w.hp)<1e-6,'first kneel: one neck spot, '+w.hp+' damage to pop');
 // from behind: the neck
 let wp0=MBST.wp,hp0=z.hp;const b=z.mbo.fa+Math.PI,p=mbWpPos(z,w,0);shot(p.x+Math.cos(b)*40,p.y+Math.sin(b)*40,p.x,p.y,3.5,0);   // close: while it drops to its knee the spot moves with the frame
 ok(MBST.wp==wp0+1&&Math.abs((hp0-z.hp)-3.5*w.mult)<1e-6&&Math.abs(S.s[0].hp-(sp0-3.5))<1e-6,'kneeling, a shot from behind hits the neck: '+(hp0-z.hp).toFixed(2)+' damage, no armour, and wears the spot down ('+S.s[0].hp.toFixed(1)+' left)');
 // from the front: armour
 wp0=MBST.wp;hp0=z.hp;const f=z.mbo.fa;shot(p.x+Math.cos(f)*160,p.y+Math.sin(f)*160,p.x,p.y,3.5,0);
 ok(MBST.wp==wp0&&(hp0-z.hp)<1,'the same shot from the front hits armour, not the neck ('+(hp0-z.hp).toFixed(2)+')');
 // popping it: a lot of fire, a big share of its health, not a kill
 z.mbo.t=0;let n=0;hp0=z.hp;const pops0=MBST.pops;while(S.s.length&&n<200){const q=mbWpPos(z,w,0),bb=z.mbo.fa+Math.PI;shot(q.x+Math.cos(bb)*40,q.y+Math.sin(bb)*40,q.x,q.y,3.5,0);n++;z.mbo.t=0}
 const lost=hp0-z.hp;ok(MBST.pops==pops0+1&&n>=Math.floor((sp0-3.5)/3.5),'it takes '+(n+1)+' pistol hits on the neck to pop it');
 ok(lost>=z.mh*w.pop-1e-6&&z.hp>0,'popping it tears off '+Math.round(lost)+' health ('+Math.round(w.pop*100)+'% of '+Math.round(z.mh)+' plus the hits) and is not a kill');
 ok(!mbWpOpen(z.mbo,w)&&z.mbo.st=='stagger','once popped the neck is shut for the rest of this kneel');
 // recovery
 const k0=z.mbo.stgK;secs(D.vuln+D.getup+.3);ok(z.mbo.st!='stagger'&&z.mbo.st!='getup','after '+D.vuln+' s kneeling and '+D.getup+' s standing it fights on ('+z.mbo.st+')');
 ok(z.mbo.stgK>k0-1e-9&&mbStgMax(z)>sm,'each stagger makes the next a little harder: meter '+sm+' → '+mbStgMax(z).toFixed(1));
 // the next kneel: it grows back as two spots, side by side, popped one by one
 mbGo(z,'stagger');z.mbo.t=.5;ok(S.s.length==w.regrow&&S.s.every(q=>Math.abs(q.hp-w.hp)<1e-6),'at the next kneel the neck has grown back as '+S.s.length+' spots');
 const a0=mbWpPos(z,w,0),a1=mbWpPos(z,w,1);ok(Math.hypot(a0.x-a1.x,a0.y-a1.y)>w.r,'the two spots sit apart ('+Math.hypot(a0.x-a1.x,a0.y-a1.y).toFixed(1)+' px)');
 wp0=MBST.wp;const bb=z.mbo.fa+Math.PI;shot(a1.x+Math.cos(bb)*40,a1.y+Math.sin(bb)*40,a1.x,a1.y,3.5,0);ok(MBST.wp==wp0+1&&S.s[1].hp<w.hp&&S.s[0].hp==w.hp,'a shot at one spot wears only that one');
 const hp1=z.hp;mbForce(z,'breakwp');ok(S.s.length==0&&MBST.pops==pops0+3&&hp1-z.hp>=2*z.mh*w.pop-1e-6,'popping both takes '+Math.round(w.pop*200)+'% of its full health');
 // standing, the neck is closed
 secs(D.vuln+D.getup+.3);wp0=MBST.wp;const p2=mbWpPos(z,w,0),b2=z.mbo.fa+Math.PI;shot(p2.x+Math.cos(b2)*40,p2.y+Math.sin(b2)*40,p2.x,p2.y,3.5,0);
 ok(MBST.wp==wp0,'standing, the neck is closed (a shot from behind is a body hit)');
 // a spot's health grows with the boss's
 const zz=mbMake(T3[0],0,0,{hpK:2});ok(Math.abs(zz.mbo.wp.neck.s[0].hp-2*w.hp)<1e-6,'with twice the health, the neck takes twice as much to pop')}

// ----- the weak point follows its facing (8 directions) -----
{fresh(10);const WL0=WL,AO=MBARTG.on;MBARTG.on=0;WL=[];const z=mbMake(T3[1],P.x+300,P.y);zs.push(z);const w=MBA.jug.tiers[1].wp[0];let good=0,bad=[];
 for(let k=0;k<8;k++){z.mbo.fa=k*Math.PI/4;mbGo(z,'stagger');const p=mbWpPos(z,w,0),dx=p.x-z.x,dy=p.y-z.y;
  const ny=z.y+z.mbo.D.fy-w.upK*z.mbo.D.h,behind=dx*Math.cos(z.mbo.fa)<=1e-6&&(p.y-ny)*Math.sin(z.mbo.fa)<=1e-6;
  const b=z.mbo.fa+Math.PI,H0=MBST.wp;z.mbo.t=0;z.fx=null;
  const sx=p.x+Math.cos(b)*150,sy=p.y+Math.sin(b)*150;shot(sx,sy,p.x,p.y,1,0);if(MBST.wp>H0&&behind)good++;else bad.push(k)}
 WL=WL0;MBARTG.on=AO;ok(good==8,'placeholder body: facing each of 8 directions, the neck sits behind it and a shot from behind finds it ('+good+'/8'+(bad.length?' missed '+bad:'')+')')}

// ----- the Titan: shockwave as it stands, travelling outward, stopped by walls -----
{fresh(50);const D=MBA.jug.tiers[2],A=D.atk.quake;const z=mbMake(T3[2],P.x+400,P.y);zs.push(z);z.spm=0;secs(1.2);
 const gx=mbGX(z),gy=mbGY(z);P.x=gx+150;P.y=gy;P.inv=0;P.hp=P.mx=20;mbGo(z,'stagger');z.mbo.t=z.mbo.d;let hitAt=-1,T=0,wav=0;
 for(let i=0;i<300&&hitAt<0;i++){const h=P.hp;tick(1);T+=1/60;if(z.mbo.st=='act'&&z.mbo.wv)wav=1;if(P.hp<h)hitAt=T;P.x=gx+150;P.y=gy}
 const when=D.getup+A.wind+150/A.spd;
 ok(wav&&hitAt>0,'getting up, the Titan sends a shockwave that hits a player 150 px away');
 ok(hitAt>D.getup+A.wind+.3&&Math.abs(hitAt-when)<.25,'the wave travels: it reaches 150 px at '+hitAt.toFixed(2)+' s (stand-up + wind-up + travel '+when.toFixed(2)+' s), not at once');
 P.hp=P.mx;P.inv=0;P.x=gx+120;P.y=gy;const w=[gx+60,gy-80,16,160,0];WL.push(w);mbGo(z,'stagger');z.mbo.t=z.mbo.d;let hit=0;
 for(let i=0;i<200;i++){const h=P.hp;tick(1);if(P.hp<h)hit=1;P.x=gx+120;P.y=gy;P.inv=0}
 WL.splice(WL.indexOf(w),1);ok(!hit,'a wall between them stops the shockwave');P.inv=1e9}

// ----- melee: the telegraphed arc is the hit area -----
{fresh(10);const D=MBA.jug.tiers[0],A=D.atk.smash;const z=mbMake(T3[0],P.x+300,P.y);zs.push(z);z.spm=0;secs(1.2);
 const gx=mbGX(z),gy=mbGY(z);z.mbo.fa=Math.PI;P.inv=0;P.hp=P.mx=20;
 P.x=gx-54;P.y=gy;mbAttack(z,'smash');z.mbo.t=z.mbo.d;let h=P.hp;tick(2);ok(P.hp<h,'the smash hits a player in the wedge in front of it');
 P.inv=0;P.hp=P.mx;P.x=gx+40;P.y=gy;z.mbo.fa=Math.PI;z.mbo.cd={};mbAttack(z,'smash');z.mbo.t=z.mbo.d;h=P.hp;tick(2);ok(P.hp==h,'… and never one standing behind it');
 P.inv=1e9}

// ----- standard weapons stay viable: a pistol kills a Juggernaut using its weak point -----
{fresh(10);for(const p of PL){p.own=WP.map((w,i)=>i);if(!p.mg)amInit(p);p.cur=0}
 const z=mbMake(T3[0],P.x+260,P.y);zs.push(z);let aim=null,mv=null;const i0=inp;
 inp=function(p){if(aim)p.a=Math.atan2(aim.y-p.y,aim.x-p.x);let mx=0,my=0;if(mv){const d=Math.hypot(mv.x-p.x,mv.y-p.y);if(d>6){mx=(mv.x-p.x)/d*50;my=(mv.y-p.y)/d*50}}return{mx,my,fire:!!aim}};
 let T=0;const st0=MBST.stag,wp0=MBST.wp;while(z.hp>0&&T<90){P.inv=9;P.hp=P.mx;for(const k in P.am)P.am[k]=999;P.mg[0]=99;P.rl=0;const M=z.mbo,gx=mbGX(z),gy=mbGY(z);
  if(M.st=='stagger'){const b=M.fa+Math.PI;mv={x:gx+Math.cos(b)*130,y:gy+Math.sin(b)*130};aim=mbWpPos(z,M.D.wp[0],0)}else{const d=Math.hypot(P.x-gx,P.y-gy);mv=d<150?{x:P.x+(P.x-gx)/d*60,y:P.y+(P.y-gy)/d*60}:null;aim={x:z.x,y:z.y}}
  tick(1);T+=1/60}
 inp=i0;const lost=1-z.hp/z.mh;ok(MBST.stag-st0>=3&&MBST.wp-wp0>10&&lost>.08,'the starting Pistol stays viable: in 90 s it staggers a Juggernaut '+(MBST.stag-st0)+' times, lands '+(MBST.wp-wp0)+' neck hits and takes '+Math.round(lost*100)+'% of its health (a full kill is meant to be a long fight)');P.inv=1e9}

// ----- several survivors: targets, switching, downed players -----
{MBG.on='off';LBY={s:[{ci:0,ac:S.ac,inp:'km',v:0,rdy:1},{ci:3,ac:'G',inp:0,v:0,rdy:1},{ci:1,ac:'G',inp:1,v:0,rdy:1},{ci:2,ac:'G',inp:2,v:0,rdy:1}]};mapId=0;startMP();BRK=null;zs=[];toSp=0;spT=1e9;
 ok(MPn==4&&PL.length==4,'a 4-player game');for(const p of PL){p.inv=1e9}
 const z=mbMake(T3[0],PL[0].x+300,PL[0].y);zs.push(z);
 PL[1].x=z.x+60;PL[1].y=mbGY(z);PL[0].x=z.x-400;PL[2].x=z.x-500;PL[3].x=z.x-600;secs(1.5);
 ok(z.tg===PL[1],'it goes for the survivor next to it (P2)');
 PL[1].dn=1;PL[1].rt=99;secs(1.5);ok(z.tg!==PL[1]&&alive(z.tg),'a downed survivor is left alone: it picks another ('+(z.tg?'P'+(z.tg.pi+1):'none')+')');PL[1].dn=0;
 PL[1].x=z.x-40;PL[1].y=mbGY(z);PL[2].x=z.x+40;PL[2].y=mbGY(z);for(const p of PL)p.inv=0;const hp=PL.map(p=>p.hp);
 z.mbo.D.atk.smash.arc=360;z.mbo.cd={};mbAttack(z,'smash');z.mbo.t=z.mbo.d;tick(2);z.mbo.D.atk.smash.arc=110;
 ok(PL[1].hp<hp[1]&&PL[2].hp<hp[2],'one swing hits every survivor in its area, not just its target');
 for(const p of PL)p.inv=1e9;
 // health scales with players
 ok(Math.abs(mbMake(T3[0],0,0).hp-ZT[T3[0]].hp*MBG.pl[3])<1e-6,'4 players: health × '+MBG.pl[3]);
 MPn=0;PL=[PL[0]];P=PL[0]}

// ----- encounters: the switch, tiers by wave, two Titans, support horde, reinforcements, wave end -----
{fresh(9);MBG.on='off';nextWave();ok(bossQ>=0&&[6,7,8,12,13].includes(bossQ),'switch off: wave 10 brings an old boss ('+ZT[bossQ].n+')');tick(1);
 ok(zs.some(z=>[6,7,8,12,13].includes(z.t))&&!zs.some(z=>z.mbo),'… spawned the old way, no mini-boss');
 fresh(9);const nzOld=(()=>{nextWave();return toSp})();
 fresh(9);MBG.on='on';nextWave();ok(MBX&&MBX.a=='jug'&&MBX.i==0&&MBX.n==1,'switch on: wave 10 plans one Juggernaut');ok(toSp==nzOld,'… with today\\'s support horde (35% of a wave: '+toSp+')');
 tick(1);const B=zs.filter(z=>z.mbo);ok(B.length==1&&B[0].mbo.i==0&&bossQ<0,'the Juggernaut arrives on the first frame');
 for(const [w,i,n] of [[30,1,1],[50,2,1],[70,2,2]]){fresh(w-1);MBG.on='on';nextWave();tick(1);const L=zs.filter(z=>z.mbo);ok(L.length==n&&L.every(z=>z.mbo.i==i),'free play wave '+w+': '+n+' × '+MBA.jug.tiers[i].n)}
 // two Titans
 {fresh(69);MBG.on='on';nextWave();tick(1);const L=zs.filter(z=>z.mbo);P.inv=1e9;secs(10);
  ok(L.length==2&&L.every(z=>z.hp>0&&z.mbo.st!='dying'),'two Titans run together for 10 s');
  ok(Math.hypot(mbGX(L[0])-mbGX(L[1]),mbGY(L[0])-mbGY(L[1]))>L[0].mbo.D.foot,'… never standing on one spot');
  mbForce(L[0],'kneel');tick(1);ok(L[0].mbo.st=='stagger'&&L[1].mbo.st!='stagger','… and each keeps its own state')}
 // support horde size, alive limit, reinforcements
 {const E=MBE.jug,keep=JSON.stringify(E);E.pop=.7;fresh(9);MBG.on='on';nextWave();ok(Math.abs(toSp-nzOld*2)<=1,'support horde .7: twice today\\'s ('+toSp+')');
  E.pop=.35;E.alive=5;fresh(9);MBG.on='on';nextWave();for(let i=0;i<60*20;i++){P.inv=1e9;tick(1);spT=Math.min(spT,.05)}const sup=zs.filter(z=>!ZT[z.t].boss).length;
  ok(sup<=5&&sup>=3,'at most 5 support zombies alive at once: '+sup+' (and '+toSp+' waiting)');
  E.alive=0;E.rein={every:2,n:3,max:6};fresh(9);MBG.on='on';nextWave();const t0=toSp;for(let i=0;i<60*5;i++){P.inv=1e9;tick(1);spT=1e9}
  ok(toSp-t0==6&&MBX.rn==6,'reinforcements while the boss lives: 3 every 2 s up to 6 ('+(toSp-t0)+')');
  for(const z of zs)if(z.mbo)z.hp=0;zs=zs.filter(z=>z.hp>0);tick(2);const t1=toSp;secs(3);ok(toSp<=t1&&MBX.dead,'killing the boss stops them');
  E.cut=1;fresh(9);MBG.on='on';nextWave();tick(1);for(const z of zs)if(z.mbo){z.hp=1;hurt(z,999,0,0)}tick(3);ok(toSp==0,'cut on: support still waiting doesn\\'t come once the bosses are dead');
  Object.assign(E,JSON.parse(keep))}
 // the wave ends as every wave does
 {fresh(9);MBG.on='on';nextWave();tick(1);toSp=0;for(const z of zs){z.hp=1;hurt(z,9999,0,0)}tick(3);secs(1);ok(BRK||mode!='play','killing the Juggernaut and the rest ends the wave');}
 // the campaign's boss wave
 {MBG.on='on';S.ac.bm=[65535,65535,65535];setGM('c');mapId=0;start();BRK=null;zs=[];wave=9;nextWave();ok(MBX&&MBX.i==0,'campaign map 1, wave 10: a Juggernaut');
  const c0=cmpI;cmpI=()=>14;wave=9;nextWave();ok(MBX&&MBX.i==2,'campaign map 15: a Titan');cmpI=c0;wave=19;nextWave();ok(!MBX&&zs.some(z=>ZT[z.t].sv),'wave 20 is still the survivor boss');MBG.on='off'}
 // same boss on a replayed wave
 ok(mbDealArch(30)==mbDealArch(30)&&JSON.stringify(mbPlan(30))==JSON.stringify(mbPlan(30)),'a replayed wave plans the same encounter')}

// ----- the smash lunges: it steps forward at the end of the wind-up and hits past its bare reach -----
{fresh(10);const W0=WL;WL=[];const D=MBA.jug.tiers[0],A=D.atk.smash;const z=mbMake(T3[0],P.x+300,P.y);zs.push(z);const sp0=z.spm;z.spm=0;secs(1.2);const gx=mbGX(z),gy=mbGY(z);z.mbo.fa=Math.PI;z.spm=sp0;
 ok(A.lng>=40&&A.reach>=90&&MBA.jug.tiers.every((t,i,L)=>t.atk.smash.lng>0&&(!i||t.atk.smash.reach>L[i-1].atk.smash.reach)),'the smash of every tier has a lunge; reach grows with the tier ('+MBA.jug.tiers.map(t=>t.atk.smash.reach+'+'+t.atk.smash.lng).join(', ')+' px)');
 P.inv=0;P.hp=P.mx=20;P.x=gx-(A.reach+A.lng-22);P.y=gy-12;const x0=P.x,y0=P.y;z.mbo.cd={};mbAttack(z,'smash');let moved=0,early=0;const d0=z.mbo.d;
 while(z.mbo.st=='wind'){tick(1);P.x=x0;P.y=y0;if(z.mbo.st=='wind'&&z.mbo.t<d0-A.lngT-.05)early=Math.max(early,Math.abs(mbGX(z)-gx))}const h=P.hp;tick(3);moved=gx-mbGX(z);
 ok(early<3&&moved>A.lng*.7&&moved<A.lng*1.25,'it stands for most of the wind-up, then steps '+Math.round(moved)+' px forward (lungeDistance '+A.lng+')');
 ok(P.hp<20,'a player '+Math.round(A.reach+A.lng-22)+' px away, outside its bare reach of '+A.reach+', is hit');
 const z2=mbMake(T3[0],x0+300,y0);zs.length=0;zs.push(z2);z2.spm=0;secs(1.2);z2.spm=sp0;z2.mbo.fa=Math.PI;P.x=mbGX(z2)-30;P.y=mbGY(z2)-12;const g2=mbGX(z2);z2.mbo.cd={};mbAttack(z2,'smash');while(z2.mbo.st=='wind'){const px=P.x,py=P.y;tick(1);P.x=px;P.y=py}
 ok(Math.abs(mbGX(z2)-g2)<12,'with its target already at its feet it does not lunge through them');WL=W0}

// ----- props in its way break -----
{fresh(10);const W0=WL;WL=[];const r=prOverride({format:'zombdash-prop-override',version:1,kind:'crate',damage:{hp:20,sound:'wood'}});
 const z=mbMake(T3[0],P.x+300,P.y);zs.push(z);const gy=mbGY(z),o={id:'mbc',k:'crate',x:P.x+150,y:gy},bx=cmObjBoxes(o);WL=bx.slice();
 secs(15);ok(r.ok&&bx.length&&prSt(o).br,'walking into a breakable barricade, it smashes through ('+(prSt(o)&&prSt(o).hp)+' hp left)');
 prUnoverride('crate');WL=W0}

// ----- Game Balance -----
{balInit();ok(BALG.some(g=>g[0]=='mb'),'Game Balance has a Mini-bosses tab');
 const need=['Mon','Ms2','Ms3','Msp','Mp4','Mjug0hp','Mjug0armor','Mjug0stgmax','Mjug0vuln','Mjug0wp0mult','Mjug0wp0hp','Mjug0wp0pop','Mjug0wp0regrow','Mjug0absmashreach','Mjug0abguardt','Mjug0ruguardfdgte','Mjug1absweeparc','Mjug1rusweepSidepri','Mjug2abquakerad','Mjug2abquakespd','Mejugpop','Mejugreinevery','Mgpistol'];
 ok(need.every(k=>BALM[k]),'its rows cover the switch, schedule, scaling, armour, stagger, the weak point, every ability, the rules and the encounter: '+need.filter(k=>!BALM[k]).join(','));
 ok(BALR.filter(e=>e.g=='mb').length>100,'… '+BALR.filter(e=>e.g=='mb').length+' rows');
 const D=MBA.jug.tiers[0],a0=D.armor;const i=BALR.indexOf(BALM.Mjug0armor);S.dev=1;balSet(i,.5);ok(D.armor==.5,'a slider changes the live value (armour .5)');
 fresh(10);const z=mbMake(T3[0],P.x+300,P.y);zs.push(z);const h=z.hp;hurt(z,10,0,0);ok(Math.abs(h-z.hp-5)<1e-6,'… and a boss already out uses it at once');
 balSet(i,null);ok(D.armor==a0,'reset puts the default back');
 balSet(BALR.indexOf(BALM.Mon),'on');ok(MBG.on=='on','the switch is a Game Balance option (saved in settings codes)');balSet(BALR.indexOf(BALM.Mon),null);ok(MBG.on=='off','… default off');
 const c=balCode();ok(/^ZDB1-/.test(c),'settings codes still work')}

// ----- drawing: no errors, draw order by feet -----
{fresh(10);const z=mbMake(T3[2],P.x,P.y-120);zs.push(z);const w=mk(0,P.x+4,P.y+30);zs.push(w);secs(1.2);
 let e='';try{mbForce(z,'kneel');tick(1);zDr(z);MBDBG.on=1;S.dev=1;drawW();MBDBG.on=0}catch(x){e=x.stack}ok(!e,'a mini-boss, its weak point, bars and the overlays draw without errors '+e.slice(0,200));
 const w1=mk(0,P.x+300,P.y+100),w2=mk(0,P.x+300,P.y+40);const A=mbDepth([w1,w2]);ok(A[0]===w2&&A[1]===w1,'zombies draw back to front by their feet');
 P.x=z.x;P.y=z.y+z.mbo.D.fy-40;const B=mbDepth([z]);ok(!B.includes(z)&&MBDQ.def.includes(z),'a boss standing in front of a player is drawn after that player');
 P.y=z.y+z.mbo.D.fy+40;const C=mbDepth([z]);ok(C.includes(z)&&!MBDQ.def.includes(z),'… and before a player standing in front of it')}

// ----- developer tools stay in test mode -----
{S.dev=0;fresh(10);const n=zs.length;trmbKeys({key:'m',shiftKey:false});ok(zs.length==n,'outside the Test Room, M does nothing');
 balOpen('mb');ok(UIS!='bal','Game Balance (and its Mini-bosses tab) needs test mode');
 trStart();ok(!TRX,'the Test Room needs test mode');
 S.dev=1;trStart();ok(TRX,'with test mode the Test Room opens');zs=[];trmbKeys({key:'m',shiftKey:false});ok(zs.some(z=>z.mbo),'M spawns a mini-boss in the Test Room');
 trmbDo('var','jug:2');trmbDo('n',2);trmbDo('spawn');ok(zs.filter(z=>z.mbo&&z.mbo.i==2).length==2,'the panel spawns two Titans');
 trmbDo('f','kneel');ok(zs.some(z=>z.mbo&&z.mbo.st=='stagger'),'the panel forces a kneel');
 trmbDo('reset');trmbDo('enc');ok(MBX&&MBX.room&&zs.some(z=>z.mbo),'RUN ENCOUNTER starts one in the room');secs(3);ok(zs.some(z=>!ZT[z.t].boss),'… and its support horde comes in');
 { // FULL WAVE: M brings the boss you picked plus the horde its wave would bring, in the game's own mix for that wave
 trmbDo('reset');trmbDo('n',1);trmbDo('var','charger:0');trmbDo('w',30);ok(!TRMB.fw,'FULL WAVE is off by default: M brings the boss alone');zs=[];trmbKeys({key:'m',shiftKey:false});ok(!MBX&&!TRMB.left,'… and no horde');
 trmbDo('reset');trmbDo('fw');zs=[];trmbKeys({key:'m',shiftKey:false});const bz=zs.filter(z=>z.mbo),want=Math.round(zWaveCount(30)*.35);
 ok(TRMB.fw&&bz.length==1&&bz[0].mbo.a=='charger'&&MBX&&MBX.room&&TRMB.left==want,'FULL WAVE on: M brings the picked Rampager and a wave-30 horde of '+TRMB.left+' (normal wave size '+zWaveCount(30)+' × 0.35, as a boss wave)');
 const seen={};let nn=0;for(let k=0;k<60*120&&TRMB.left>0;k++){const b=zs.length;tick(1);for(const z of zs.slice(b))if(!z.mbo){seen[z.t]=(seen[z.t]||0)+1;nn++}for(const z of zs)if(!z.mbo&&z.hp>0&&Math.random()<.02)z.hp=0}
 const types=Object.keys(seen).map(Number),w0=wave;wave=30;const okT=types.every(t=>zUnl(t));wave=w0;
 ok(nn>=want-3&&TRMB.left==0,'the whole horde arrives ('+nn+')');ok(okT&&types.length>=2,'in the mix of wave 30: '+types.map(t=>ZT[t].n||t).join(', '));
 ok(ZD.tw.n==0||ZD.tw!==TRMB.tw,'the room keeps its own tally (spawn counts of the real game untouched)');trmbDo('fw');trmbDo('w',10);trmbDo('reset');}
 trEnd();ok(!TRX&&!MBX,'leaving the room ends it');S.dev=0}

ok(!MBLOG.length,'the framework logged no problems '+MBLOG.join(' | '));
ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
Math.random=R0;
`, { html });
