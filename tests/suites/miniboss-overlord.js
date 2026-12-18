// The Overlord family (miniboss/overlord.js: Overlord, Dominion, Hive Mind) and what it brought to the library: the
// empower, bolt, flank and revive abilities, shockwave push / slow / psychic look, the screen passive (stays behind the
// horde), the zombiesNearby condition, buffs on ordinary zombies (rage, resist, heal) that go when the boss dies, and the
// encounter's supportShareStep.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
let sd=7;Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
for(const a in MBG.pool)MBG.pool[a]=a=='ovl'?1:0;   // this suite is about the Overlord family
const fresh=(w)=>{MBG.on='off';setGM('f');mapId=0;sel=0;MPn=0;start();BRK=null;zs=[];bs=[];ep=[];toSp=0;spT=1e9;WL=[];MBPJ=[];MBHZ=[];MBRC=[];wave=w||10;P.inv=1e9;P.hp=P.mx;P.fx=null;HS.CEIL=null};
const C=MBA.ovl,T3=C.tiers.map(D=>D.t),st=z=>z.mbo.st,until=(f,max)=>{let T=0;while(!f()&&T<(max||10)){tick(1);T+=1/60}return T};
const F0=C.tiers.map(D=>Object.assign({},D.fon)),solo=(i,L)=>{for(const F of C.tiers[i].feat)C.tiers[i].fon[F.id]=L.includes(F.id)?'1':'0'},all=()=>C.tiers.forEach((D,i)=>Object.assign(D.fon,F0[i]));
const hold=(x,y)=>{P.x=x;P.y=y;P.hp=P.mx};
const horde=(x,y,n)=>{const L=[];for(let i=0;i<n;i++){const w=mk(0,x+(i%4)*22,y+Math.floor(i/4)*22);zs.push(w);L.push(w)}return L};
const act=(z,k)=>{z.mbo.seq=[];mbGo(z,'pursue');z.mbo.cd[k]=0;return mbAttack(z,k)};

// ----- the family -----
{ok(C&&!C.community&&['Overlord','Dominion','Hive Mind'].every((n,i)=>C.tiers[i].n==n&&ZT[T3[i]].boss),'the Overlord family: Overlord, Dominion, Hive Mind');
 ok(C.tiers.every(D=>D.art.wsc<.7&&D.art.head>1&&D.h>100),'tall, unnaturally thin, a swollen head');
 ok(C.tiers.every(D=>D.scr&&D.kaw),'it stays behind the horde, and keeps its distance');
 const E=MBE.ovl;ok([0,1,2].map(i=>mbPop(E,i)).join()=='1,1.25,1.5','its horde: a whole wave, 125%, 150% ('+[0,1,2].map(i=>mbPop(E,i)).join(' / ')+')');
 ok(E.rein&&E.rein.every>0&&E.rein.n>0&&E.rein.max>0&&+E.cut,'reinforcements while it lives; they stop when it dies');
 ok(mbPop(MBE.jug||MBE0,2)==mbPop(MBE.jug||MBE0,0),'other families keep their horde size on every tier');
 ok(!Object.values(C.tiers[0].atk).some(A=>A.k=='summon'),'it never makes zombies itself')}

// ----- empower: the zombies round it get faster and quicker to attack, and carry a mark -----
{fresh(10);const z=mbMake(T3[0],P.x+400,P.y);zs.push(z);solo(0,['empower']);const H=horde(P.x+300,P.y-40,6),far=mk(0,P.x-500,P.y);zs.push(far);tick(10);act(z,'empower');until(()=>st(z)=='rec',3);
 ok(H.every(w=>mbFxK(w,'move')>1.3&&w.mbov===z),'every zombie near it is strengthened and marked ('+H.filter(w=>w.mbov===z).length+')');ok(!far.fx,'not one far away');
 const w=H[0];w.cd=2;const c0=w.cd;mbFxZ(w,.5);ok(c0-w.cd>.5*.3,'they attack sooner (their attack timers run '+(1+(c0-w.cd)/.5).toFixed(2)+' × as fast)');
 let er='';try{zDr(w)}catch(e){er=String(e)}ok(!er,'the mark draws '+er);
 mbDie(z);ok(H.every(w=>!w.fx&&!w.mbov),'the moment it dies, all of it goes');all()}

// ----- the Dominion: tougher and healing too -----
{fresh(30);const z=mbMake(T3[1],P.x+400,P.y);zs.push(z);solo(1,['empower']);const H=horde(P.x+300,P.y-40,4);tick(10);act(z,'empower');until(()=>st(z)=='rec',3);const w=H[0];
 ok(mbFxK(w,'res')<1&&w.fx.some(f=>f.k=='heal'),'tougher (takes × '+mbFxK(w,'res')+') and healing');const h0=w.hp;hurt(w,1,0,0);ok(Math.abs((h0-w.hp)-mbFxK(w,'res'))<.01,'a hit does less to it');
 const h1=w.hp;for(let k=0;k<60;k++)mbFxZ(w,1/60);ok(w.hp>h1,'and it heals');all()}

// ----- it stays behind the horde -----
{fresh(10);const x0=P.x,y0=P.y;const z=mbMake(T3[0],x0+260,y0);zs.push(z);solo(0,['screen']);const H=horde(x0+200,y0-30,8);for(const w of H)w.spm=0;let T=0;while(T<5){tick(1);T+=1/60;hold(x0,y0);for(const w of H){w.x=w.x0??(w.x0=w.x);w.y=w.y0??(w.y0=w.y)}}
 const cx=H.reduce((s,w)=>s+w.x,0)/H.length;ok(mbGX(z)>cx+60,'it keeps the horde between itself and the player ('+Math.round(mbGX(z)-x0)+' px away, the horde at '+Math.round(cx-x0)+')');all()}

// ----- repel: up close it pushes the player away and slows them -----
{fresh(10);const z=mbMake(T3[0],P.x+90,P.y);zs.push(z);solo(0,['repel']);const x0=P.x,y0=P.y;tick(5);hold(x0,y0);P.inv=0;act(z,'repel');let T=0;while(!mbFxHas(P,'slow')&&T<2){tick(1);T+=1/60}
 ok(mbFxHas(P,'slow')&&mbFxK(P,'move')<=.55,'the player is slowed');ok(Math.hypot(P.x-x0,P.y-y0)>40,'and pushed away ('+Math.round(Math.hypot(P.x-x0,P.y-y0))+' px)');P.inv=1e9;all()}

// ----- bolts: straight shots; the Dominion's fan slows -----
{fresh(30);const z=mbMake(T3[1],P.x+320,P.y);zs.push(z);solo(1,['bolt']);const x0=P.x,y0=P.y;tick(10);P.inv=0;const h0=P.hp;act(z,'bolt');until(()=>MBRC.length,2);const n=MBRC.length;let T=0;while(T<2&&!(P.hp<h0)){tick(1);T+=1/60;P.x=x0;P.y=y0}
 ok(n==3&&MBRC.every(r=>r.look=='psychic'),'a fan of 3 psychic bolts');ok(P.hp<h0&&mbFxHas(P,'slow'),'one hits the player and slows them');P.inv=1e9;all()}

// ----- the Hive Mind sends zombies round both sides -----
{fresh(50);const x0=P.x,y0=P.y;const z=mbMake(T3[2],x0+420,y0);zs.push(z);solo(2,['flank']);const H=horde(x0+330,y0-40,8);tick(10);hold(x0,y0);act(z,'flank');until(()=>st(z)=='rec',3);
 const S=H.filter(w=>w.mbf);ok(S.length>=6&&S.some(w=>w.mbf.s>0)&&S.some(w=>w.mbf.s<0),'it sends '+S.length+' zombies, in two groups, one to each side');
 const L=S.filter(w=>w.mbf.s<0),Rr=S.filter(w=>w.mbf.s>0);for(let k=0;k<90;k++){tick(1);hold(x0,y0)}const ay=g=>g.reduce((s,w)=>s+w.y,0)/g.length;ok(Math.abs(ay(L)-ay(Rr))>80,'they spread to come at the player from both sides');all()}

// ----- the Hive Mind raises zombies killed near it, for a while, each only once -----
{fresh(50);const z=mbMake(T3[2],P.x+400,P.y);zs.push(z);solo(2,['revive']);const H=horde(P.x+300,P.y-40,4);tick(5);for(const w of H)hurt(w,999,0,0);tick(1);ok(MBKILL.length>=4,'kills near it are kept a moment');
 act(z,'revive');until(()=>st(z)=='rec',3);const R=zs.filter(w=>w.mbr===z);ok(R.length==4,'it raises them ('+R.length+')');
 const A=z.mbo.D.atk.revive;ok(!MBAB.revive.can(z,z.mbo,A),'none is raised twice');hurt(R[0],999,0,0);tick(1);ok(!MBKILL.some(k=>MBCLK-k.t<1&&k.x==R[0].x),'a raised zombie killed again is not kept for raising');
 for(let k=0;k<60*(A.sec+.5);k++)tick(1);ok(R.every(w=>!(w.hp>0)),'they crumble after '+A.sec+' s');
 const H2=horde(P.x+300,P.y-40,3);for(const w of H2)hurt(w,999,0,0);z.mbo.cd.revive=0;act(z,'revive');until(()=>st(z)=='rec',3);const R2=zs.filter(w=>w.mbr===z&&w.hp>0);mbDie(z);ok(R2.length&&R2.every(w=>!(w.hp>0)),'and at once when it dies');all()}

// ----- every tier: at least four attacks; the definition -----
{const NA=['guard','buff','reposition','empower','flank','revive'];C.tiers.forEach(D=>{const L=Object.keys(D.atk).filter(k=>!NA.includes(D.atk[k].k)&&mbAbOn(D,k));ok(L.length>=4,D.n+': '+L.length+' attacks ('+L.join(', ')+')')});
 const c=mbCheck(mbExportText('ovl'));ok(c.ok&&c.tiers.length==3,'the family exports to a definition that checks clean')}
`, { html });
process.exit(errs.length ? 1 : 0);
