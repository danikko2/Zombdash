// The Berserker family (miniboss/berserker.js: Berserker, Frenzy, Bloodrage) and what it brought to the library: the rage
// meter (a tier's "rage" section: damage, misses and walls fill it; rage, then exhaustion), the "rage" rule event, the
// "raging" condition, and the grab (held, squeezed, mash to escape, teammates make it let go, immunity, throw).
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
let sd=7;Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
for(const a in MBG.pool)MBG.pool[a]=a=='bsk'?1:0;   // this suite is about the Berserker family
const fresh=(w)=>{MBG.on='off';setGM('f');mapId=0;sel=0;MPn=0;start();BRK=null;zs=[];bs=[];ep=[];toSp=0;spT=1e9;WL=[];MBPJ=[];MBHZ=[];MBRC=[];wave=w||10;P.inv=1e9;P.hp=P.mx;P.fx=null;P.mbG=null;P.mbGI=0;HS.CEIL=null};
const C=MBA.bsk,T3=C.tiers.map(D=>D.t),st=z=>z.mbo.st,until=(f,max)=>{let T=0;while(!f()&&T<(max||10)){tick(1);T+=1/60}return T};
const F0=C.tiers.map(D=>Object.assign({},D.fon)),solo=(i,L)=>{for(const F of C.tiers[i].feat)C.tiers[i].fon[F.id]=L.includes(F.id)?'1':'0'},all=()=>C.tiers.forEach((D,i)=>Object.assign(D.fon,F0[i]));
const act=(z,k)=>{z.mbo.seq=[];mbGo(z,'pursue');z.mbo.cd[k]=0;return mbAttack(z,k)};

// ----- the family -----
{ok(C&&!C.community&&['Berserker','Frenzy','Bloodrage'].every((n,i)=>C.tiers[i].n==n&&ZT[T3[i]].boss),'the Berserker family: Berserker, Frenzy, Bloodrage');
 ok(C.tiers.every(D=>D.rgm&&D.chase),'every tier has a rage meter and relentless pursuit');
 ok(C.tiers[0].rgm.dmg<C.tiers[1].rgm.dmg&&C.tiers[0].rgm.exh>C.tiers[1].rgm.exh&&C.tiers[1].rgm.exh>C.tiers[2].rgm.exh&&C.tiers[2].rgm.lowK>1,'rage builds faster and exhaustion is shorter tier by tier; the Bloodrage builds it faster still at low health');
 ok(!mbFOn(C.tiers[0],'grab')&&mbFOn(C.tiers[1],'grab')&&mbFOn(C.tiers[1],'combo3')&&!mbFOn(C.tiers[1],'chain')&&mbFOn(C.tiers[2],'chain')&&C.tiers[2].atk.grab.thr>0,'by default: grabs and three-hit combos from the Frenzy; chained lunges and a throw on the Bloodrage')}

// ----- rage: damage, misses and walls fill it; full: it rages, then is exhausted -----
{fresh(10);const z=mbMake(T3[0],P.x+300,P.y);zs.push(z);solo(0,['rage']);const M=z.mbo,R=C.tiers[0].rgm;tick(30);const ar=1-mbArmor(M);hurt(z,z.mh*.05,0,0);ok(Math.abs(M.rgv-5*ar*R.dmg)<1,'damage fills it ('+M.rgv.toFixed(1)+' for 5% of its health, after armour)');
 const v0=M.rgv;tick(60);ok(M.rgv<v0,'it drains slowly');
 const v1=M.rgv;M.seq=[];mbGo(z,'pursue');C.tiers[0].fon.combo='1';act(z,'swipe');until(()=>st(z)=='rec',2);ok(M.rgv>v1+R.miss-4,'a missed swipe fills it');
 const v2=M.rgv;WL.push([mbGX(z)-60,mbGY(z)-100,20,200,0]);z.x-=30;mbWall(z);ok(M.rgv>v2+R.wall*.8&&st(z)!='stun','slamming into a wall fills it (and does not stun it)');
 M.rgv=R.max-1;hurt(z,z.mh*.01,0,0);ok(M.rgT>0&&mbFxK(z,'move')==R.spd&&mbFxK(z,'atk')==R.spd,'full: it rages (× '+R.spd+' speed and attack speed)');
 const h0=z.hp;hurt(z,z.mh*.1,0,0);ok(M.rgT>0&&M.rgv>=R.max*.95,'raging, damage does not add more');ok(z.hp<h0,'');
 until(()=>M.exT>0,R.sec+1);ok(M.exT>0&&st(z)=='stun'&&mbArmor(M)==0&&mbFxK(z,'move')==1,'then it is exhausted: it can\\'t act, its armour is off');
 hurt(z,z.mh*.05,0,0);ok(!(M.rgv>0),'no rage while exhausted');until(()=>!(M.exT>0),R.exh+1);ok(st(z)!='stun','then it fights again');
 let er='';try{M.rgT=2;mbDraw(z,ZT[z.t]);M.rgT=0}catch(e){er=String(e)}ok(!er,'its rage draws '+er);all()}

// ----- its roar when it starts raging -----
{fresh(10);const z=mbMake(T3[0],P.x+100,P.y);zs.push(z);solo(0,['rage']);const M=z.mbo;tick(30);const x0=P.x;P.inv=0;M.rgv=M.D.rgm.max-1;hurt(z,z.mh*.01,0,0);let r=0;for(let k=0;k<90;k++){tick(1);if(M.atk=='roar')r=1}ok(r&&P.x<x0-30,'it roars as it rages and pushes a player close by back');P.inv=1e9;all()}

// ----- the grab: held, squeezed; mashing breaks free; immunity -----
{fresh(30);P.mx=P.hp=200;const z=mbMake(T3[1],P.x+70,P.y);zs.push(z);solo(1,['grab']);const M=z.mbo,A=C.tiers[1].atk.grab;tick(5);P.x=mbGX(z)-60;P.y=mbGY(z);M.fa=Math.PI;P.inv=0;const h0=P.hp;act(z,'grab');until(()=>M.grb||st(z)=='rec',2);
 ok(M.grb&&P.mbG,'it seizes the player');let I=inp(P);ok(I.mx==0&&I.my==0&&!I.fire,'held: they can\\'t move or shoot');
 for(let k=0;k<60*1.1;k++)tick(1);ok(P.hp<h0,'squeezed: they take damage');
 let n=0;while(M.grb&&n<A.n+4){keys[' ']=0;P.inv=1e9;inp(P);keys.d=1;inp(P);keys.d=0;inp(P);n++;tick(1)}ok(!M.grb&&!P.mbG,'mashing breaks them free ('+n+' rounds of presses)');ok(st(z)=='stun','and it reels');
 ok(P.mbGI>MBCLK,'then they can\\'t be grabbed again for '+A.imm+' s');M.cd.grab=0;P.x=mbGX(z)-60;P.y=mbGY(z);until(()=>st(z)!='stun',2);M.fa=Math.PI;act(z,'grab');until(()=>st(z)=='rec'||M.grb,2);ok(!M.grb,'a second grab misses them');
 let er='';P.mbGI=0;M.cd.grab=0;P.x=mbGX(z)-60;P.y=mbGY(z);M.fa=Math.PI;act(z,'grab');until(()=>M.grb,2);try{mbDraw(z,ZT[z.t])}catch(e){er=String(e)}ok(M.grb&&!er,'the grab and its prompt draw '+er);
 hurt(z,z.mh*A.rel*2,0,0);tick(2);ok(!M.grb&&!P.mbG,'shot by a teammate it lets go');all()}

// ----- held to the end: let go; the Bloodrage throws them -----
{fresh(50);P.mx=P.hp=200;const z=mbMake(T3[2],P.x+70,P.y);zs.push(z);solo(2,['grab']);const M=z.mbo,A=C.tiers[2].atk.grab;tick(5);P.x=mbGX(z)-60;P.y=mbGY(z);M.fa=Math.PI;P.inv=0;act(z,'grab');until(()=>M.grb,2);const gx=P.x;
 until(()=>!M.grb,A.sec+1);ok(!P.mbG&&Math.abs(P.x-gx)>A.thr*.6,'held to the end, it throws the player ('+Math.round(Math.abs(P.x-gx))+' px)');P.inv=1e9;
 const y=mbMake(T3[2],P.x+70,P.y);zs.push(y);tick(2);P.mbGI=0;y.mbo.fa=Math.atan2(P.y-mbGY(y),P.x-mbGX(y));act(y,'grab');until(()=>y.mbo.grb,2);mbDie(y);ok(!P.mbG,'a dying Berserker lets go');all()}

// ----- the Bloodrage chains lunges -----
{fresh(50);const z=mbMake(T3[2],P.x+200,P.y);zs.push(z);solo(2,['lunge','chain']);const M=z.mbo;tick(5);const L=[];for(let k=0;k<60*4;k++){tick(1);if(M.atk&&L[L.length-1]!=M.atk)L.push(M.atk)}ok(L.join().includes('lunge,lunge2,lunge3'),'three lunges in a row ('+L.slice(0,4).join(', ')+')');all()}

// ----- Game Balance, the definition -----
{balInit();ok(['ragemax','ragedmg','ragemiss','ragewall','ragesec','rageexh','abgrabn','abgrabsec','abgrabthr'].every(k=>BALM['Mbsk2'+k]),'Game Balance has the rage meter and the grab');
 const c=mbCheck(mbExportText('bsk'));ok(c.ok&&c.tiers.length==3,'the family exports to a definition that checks clean')}
`, { html });
process.exit(errs.length ? 1 : 0);
