// The Crusher family (miniboss/crusher.js: Crusher, Earthshaker, Cataclysm) and the abilities it brought to the library:
// forward and full shockwaves that travel, thrown debris with a marked landing and fragments, slowing ground cracks,
// armour that is off while it recovers; its reach against the real guns; boss waves with two families.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
let sd=7;const R0=Math.random,seed=n=>{sd=n};Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const fresh=(w)=>{MBG.on='off';setGM('f');mapId=0;sel=0;MPn=0;start();BRK=null;zs=[];bs=[];ep=[];toSp=0;spT=1e9;WL=[];MBPJ=[];MBHZ=[];wave=w||10;P.inv=1e9;P.hp=P.mx;P.fx=null};
for(const a in MBG.pool)if(a!='jug'&&a!='crusher')MBG.pool[a]=0;   // this suite is about two families
const C=MBA.crusher,T3=C.tiers.map(D=>D.t);
for(const D of C.tiers)for(const k of ['fissure','cutoff','cage'])D.fon[k]='0';   // this suite is about its slam, swat and rocks (the ground bursts: miniboss-features)
const put=(i,dx,dy)=>{const z=mbMake(T3[i],P.x+dx,P.y+(dy||0));zs.push(z);z.spm=0;secs(1.3);return z};
const at=(z,d,a)=>{P.x=mbGX(z)+Math.cos(a||0)*d;P.y=mbGY(z)+Math.sin(a||0)*d};

// ----- the family -----
{ok(C&&!C.community&&C.tiers.length==3&&['Crusher','Earthshaker','Cataclysm'].every((n,i)=>C.tiers[i].n==n&&ZT[T3[i]].boss),'the Crusher family: Crusher, Earthshaker, Cataclysm');
 ok(typeof MBCODE.crusher=='undefined'&&C.def.format=='zombdash-boss','it is a boss definition with no code of its own');
 ok(C.tiers.every(D=>D.atk.slam.k=='shockwave'&&D.atk.rock.k=='throw')&&C.tiers[2].atk.cracks.k=='hazard'&&MBA.jug.tiers[2].atk.quake.k=='shockwave','its slam is the same shockwave ability the Titan uses; throw and hazard are new to the library');
 ok(C.tiers[0].atk.slam.arc==120&&C.tiers[1].atk.slam.arc==360&&C.tiers[1].atk.rock.fn==4&&C.tiers[2].atk.rock.fn==6&&C.tiers[0].atk.rock.fn==0,'tiers differ by mechanics: a forward wave and plain rocks; a full ring and boulders that break (4); two slams, cracks and 6 fragments');
 ok(C.tiers.every(D=>D.noStg&&!D.wp.length&&D.aoff.join()=='rec'),'none can be staggered; their armour is off while they recover');
 ok(C.tiers[0].h>MBA.jug.tiers[0].h&&C.tiers[2].h>MBA.jug.tiers[2].h,'they stand taller than the Juggernaut family ('+C.tiers.map(D=>D.h).join(', ')+' px)')}

// ----- its wave reaches past ordinary guns (from the real weapon table) -----
{const reach=w=>(w.bv||(w.rk?300:w.lz?900:480))*(w.bl||(w.rk?1.5:w.lz?.5:.7));const std=[0,1,2,3,5,6,8],far=[4,7,11];
 for(const i of [0,1,2]){const D=C.tiers[i],R=D.atk.slam.rad;
  ok(std.every(g=>reach(WP[g])+D.hr<R),D.n+': the '+std.map(g=>WP[g].n).join(', ')+' ('+reach(WP[0])+' px of flight + its bulk '+D.hr+') must be fired from inside its '+R+' px wave');
  ok(far.every(g=>reach(WP[g])+D.hr>R),'… the '+far.map(g=>WP[g].n).join(', ')+' can stay outside it')}
 fresh(30);const z=put(1,500);z.mbo.st='spawn';z.mbo.d=1e9;for(const p of PL){p.own=WP.map((w,k)=>k);if(!p.mg)amInit(p);p.cur=0}const R=C.tiers[1].atk.slam.rad;
 const fire=d=>{bs=[];P.x=z.x-d;P.y=z.y;const h=z.hp;bs.push({x:P.x,y:P.y,px:P.x,py:P.y,vx:480,vy:0,l:.7,d:3.5,o:P,g:0});for(let k=0;k<60;k++)tick(1);return z.hp<h};
 ok(!fire(R+8)&&fire(R-30),'a real pistol bullet fired from just outside the wave falls short; from inside, it hits')}

// ----- the shockwave travels; the Crusher's only goes forward; walls stop it -----
{fresh(30);const z=put(1,600),A=C.tiers[1].atk.slam;z.mbo.fa=0;at(z,300,Math.PI/2);P.inv=0;P.hp=P.mx=20;mbForce(z,'use:slam');z.mbo.t=z.mbo.d;let T=0,hit=-1;const y0=P.y,x0=P.x;
 for(let k=0;k<200&&hit<0;k++){const h=P.hp;tick(1);T+=1/60;P.x=x0;P.y=y0;if(P.hp<h)hit=T}
 ok(Math.abs(hit-300/A.spd)<.2,'Earthshaker: the ring reaches a player 300 px away after '+hit.toFixed(2)+' s (300 ÷ '+A.spd+' px a second), not at once');
 ok(z.mbo.st=='act'||z.mbo.st=='rec','… a full ring: it hits a player at its side');
 fresh(10);const c=put(0,600),B=C.tiers[0].atk.slam;const run=a=>{c.mbo.st='pursue';c.mbo.cd={};c.mbo.fa=0;at(c,200,a);P.inv=0;P.hp=P.mx=20;const x=P.x,y=P.y;mbForce(c,'use:slam');c.mbo.t=c.mbo.d;let h=P.hp;for(let k=0;k<150;k++){tick(1);P.x=x;P.y=y;P.inv=Math.min(P.inv,0)}return P.hp<h};
 ok(run(0)&&run(.9),'Crusher: its wave hits players in front of it (inside the '+B.arc+'° arc)');ok(!run(Math.PI)&&!run(1.4),'… and misses players behind it or at its side: step round it');
 c.mbo.st='pursue';c.mbo.cd={};c.mbo.fa=0;at(c,200,0);const gx=mbGX(c),gy=mbGY(c),w=[gx+90,gy-120,16,240,0];WL.push(w);P.inv=0;P.hp=P.mx=20;const px=P.x,py=P.y;mbForce(c,'use:slam');c.mbo.t=c.mbo.d;let h=P.hp;for(let k=0;k<150;k++){tick(1);P.x=px;P.y=py}
 ok(P.hp==h,'a wall between them stops the wave');WL=[];P.inv=1e9}

// ----- reacting to the wind-up gets you out -----
{fresh(30);seed(4);const z=mbMake(T3[1],P.x+150,P.y);zs.push(z);secs(1.2);const i0=inp;let ran=0;P.inv=0;P.hp=P.mx=20;
 inp=function(p){const M=z.mbo;if(M.atk=='slam'&&(M.st=='wind'||M.st=='act')){ran=1;const a=Math.atan2(p.y-mbGY(z),p.x-mbGX(z));return{mx:Math.cos(a)*50,my:Math.sin(a)*50,fire:false}}return{mx:0,my:0,fire:false}};
 let h=P.hp,seen=0;for(let k=0;k<60*9;k++){tick(1);if(z.mbo.st=='rec'&&z.mbo.atk=='slam'){seen=1;break}}
 inp=i0;ok(ran&&seen&&P.hp==h,'a player 150 px from an Earthshaker who runs straight out when the slam winds up is never caught by the ring');P.inv=1e9}

// ----- its armour is off while it recovers -----
{fresh(10);const z=put(0,500),D=C.tiers[0];z.mbo.st='pursue';let h=z.hp;hurt(z,10,0,0);ok(Math.abs(h-z.hp-10*(1-D.armor))<1e-6,'chasing, a 10 hit takes '+(h-z.hp).toFixed(1)+' ('+Math.round(D.armor*100)+'% armour)');
 mbGo(z,'rec',1.5);h=z.hp;hurt(z,10,0,0);ok(Math.abs(h-z.hp-10)<1e-6&&mbArmor(z.mbo)==0,'recovering, the same hit takes the full 10');
 secs(1.7);h=z.hp;z.mbo.st='pursue';hurt(z,10,0,0);ok(h-z.hp<5,'… and the armour is back afterwards');
 for(let k=0;k<60;k++)hurt(z,20,0,0);ok(z.mbo.st!='stagger'&&z.mbo.stg==0,'no amount of fire staggers it')}

// ----- thrown debris -----
{fresh(10);seed(9);const z=put(0,560),A=C.tiers[0].atk.rock;z.spm=0;at(z,520,0);secs(.2);let used='';for(let k=0;k<90&&!used;k++){tick(1);if(z.mbo.atk)used=z.mbo.atk}
 ok(used=='rock','a player who stays outside the wave ('+520+' px) gets a rock thrown');
 while(!MBPJ.length&&z.mbo.st!='pursue')tick(1);const p=MBPJ[0];ok(p&&Math.hypot(p.x1-P.x,p.y1-P.y)<2&&p.T>=.5,'it is aimed at where the player stands as it is let go, and is in the air '+(p?p.T.toFixed(2):'?')+' s (the landing is marked on the ground meanwhile)');
 P.inv=0;P.hp=P.mx=20;let h=P.hp;const px=P.x,py=P.y;while(MBPJ.length){tick(1);P.x=px;P.y=py}ok(P.hp<h,'standing still, the player is hit when it lands');
 z.mbo.st='pursue';z.mbo.cd={};P.inv=0;P.hp=P.mx;mbForce(z,'use:rock');z.mbo.t=z.mbo.d;tick(2);const q=MBPJ[0];h=P.hp;P.x+=A.r+30;const qx=P.x;while(MBPJ.length){tick(1);P.x=qx;P.y=py}ok(q&&P.hp==h,'stepping '+(A.r+30)+' px out of the mark, they are not');
 const w=mk(0,px,py);zs.push(w);z.mbo.st='pursue';z.mbo.cd={};P.x=px;P.y=py;P.inv=1e9;mbForce(z,'use:rock');z.mbo.t=z.mbo.d;tick(2);while(MBPJ.length)tick(1);tick(3);ok(w.hp<=0||!zs.includes(w),'a rock kills an ordinary zombie it lands on');
 // walls
 z.mbo.st='pursue';z.mbo.cd={};const gx=mbGX(z),gy=mbGY(z),wl=[gx+250,gy-200,16,400,0];WL.push(wl);at(z,520,0);mbForce(z,'use:rock');z.mbo.t=z.mbo.d;tick(2);const r=MBPJ[0];ok(r&&r.x1<gx+250&&r.x1>gx+200,'a solid wall on the way stops it: it lands short, on the near side');WL=[];MBPJ=[];
 // fragments
 fresh(30);const e=put(1,560),B=C.tiers[1].atk.rock;at(e,520,0);mbForce(e,'use:rock');e.mbo.t=e.mbo.d;tick(2);const big=MBPJ[0],ix=big.x1,iy=big.y1;while(MBPJ.includes(big))tick(1);
 ok(MBPJ.length==B.fn&&MBPJ.every(f=>f.fn==0&&Math.hypot(f.x1-ix,f.y1-iy)<=B.fs+1&&f.r==B.fr),'the Earthshaker\\'s boulder breaks into '+B.fn+' fragments that land within '+B.fs+' px (and never break again)');
 P.inv=0;P.hp=P.mx=20;const f0=MBPJ[0];P.x=f0.x1;P.y=f0.y1;h=P.hp;const fx=P.x,fy=P.y;while(MBPJ.length){tick(1);P.x=fx;P.y=fy}ok(P.hp<h,'a fragment hurts a player it lands on');P.inv=1e9;
 fresh(50);const g=put(2,560);at(g,520,0);mbForce(g,'use:rock');g.mbo.t=g.mbo.d;tick(2);const bg=MBPJ[0];while(MBPJ.includes(bg))tick(1);ok(MBPJ.length==6,'the Cataclysm\\'s scatters 6');
 MBPJ=[];for(let k=0;k<200;k++)mbThrow(0,0,10,10,1,{r:10,dmg:0,zd:0,fn:8,fr:10,fd:0,fzd:0,fs:50});ok(MBPJ.length==MBWG.pj,'never more than '+MBWG.pj+' things in the air at once');for(let k=0;k<80;k++)tick(1);ok(MBPJ.length<=MBWG.pj,'… fragments included');MBPJ=[]}

// ----- the Cataclysm: two slams, then cracked ground that slows -----
{fresh(50);seed(2);const z=put(2,600),D=C.tiers[2];at(z,200,0);z.mbo.st='pursue';const seq=[];let last='';for(let k=0;k<60*9;k++){tick(1);const a=z.mbo.atk;if(a&&a!=last){seq.push(a);last=a}if(!a)last='';if(seq.length>=3&&z.mbo.st=='rec')break}
 ok(seq.slice(0,3).join()=='slam,aftershock,cracks','close by, it slams, slams again, then cracks the ground: '+seq.join(' → '));
 const hz=MBHZ[0];ok(MBHZ.length==1&&hz.fx=='slow'&&hz.r==D.atk.cracks.r,'the cracks are a zone '+D.atk.cracks.r+' px round it for '+D.atk.cracks.t+' s');
 z.mbo.st='spawn';z.mbo.d=1e9;P.x=hz.x+40;P.y=hz.y;tick(2);ok(mbFxHas(P,'slow'),'a player standing on them is slowed');
 const walk=()=>{const x=P.x;for(const f of winL.keydown||[])f({key:'d',code:'KeyD',target:null,preventDefault(){}});secs(.5);for(const f of winL.keyup||[])f({key:'d',code:'KeyD',target:null,preventDefault(){}});return P.x-x};
 const slow=walk();P.x=hz.x+hz.r+200;secs(.6);ok(!mbFxHas(P,'slow'),'off them, the slow is gone within half a second');const fast=walk();
 ok(fast>20&&Math.abs(slow/fast-D.atk.cracks.v)<.12,'on the cracks they walk at '+Math.round(slow/fast*100)+'% speed (set: '+Math.round(D.atk.cracks.v*100)+'%)');
 secs(D.atk.cracks.t);ok(!MBHZ.length,'the cracks close after their time');
 for(let k=0;k<40;k++)mbZone(k,0,50,5,'slow',.5);ok(MBHZ.length==MBWG.hz,'never more than '+MBWG.hz+' zones at once');MBHZ=[];
 // in split screen only the player on the cracks is slowed
 LBY={s:[{ci:0,ac:S.ac,inp:'km',v:0,rdy:1},{ci:3,ac:'G',inp:0,v:0,rdy:1}]};mapId=0;startMP();BRK=null;zs=[];toSp=0;spT=1e9;WL=[];for(const p of PL)p.inv=1e9;mbZone(PL[0].x,PL[0].y+12,80,5,'slow',.5);PL[1].x=PL[0].x+400;tick(2);
 ok(mbFxHas(PL[0],'slow')&&!mbFxHas(PL[1],'slow'),'with two players, only the one on the cracks is slowed');MBHZ=[];MPn=0;PL=[PL[0]];P=PL[0]}

// ----- the wave and ordinary zombies -----
{fresh(30);const z=put(1,600);const ws=[];for(let k=0;k<6;k++){const a=k/6*6.283,w=mk(0,mbGX(z)+Math.cos(a)*150,mbGY(z)+Math.sin(a)*150);w.spm=0;zs.push(w);ws.push(w)}at(z,900,0);mbForce(z,'use:slam');z.mbo.t=z.mbo.d;for(let k=0;k<120;k++)tick(1);
 ok(ws.every(w=>w.hp<=0||!zs.includes(w)),'its shockwave kills the ordinary zombies round it')}

// ----- boss waves with two families; Game Balance; out and in again -----
{const seen=new Set();for(let w=10;w<=600;w+=10)seen.add(mbDealArch(w));ok(seen.has('jug')&&seen.has('crusher')&&seen.size==2,'boss waves now deal both families ('+[...seen].join(', ')+')');
 ok(mbDealArch(40)==mbDealArch(40),'… the same one for a replayed wave');
 const wv=a=>{for(let w=70;w<=600;w+=10)if(mbDealArch(w)==a)return w};fresh(wv('crusher')-1);MBG.on='on';nextWave();tick(1);let L=zs.filter(q=>q.mbo);ok(L.length==1&&L[0].mbo.a=='crusher'&&L[0].mbo.i==2,'late on, one Cataclysm comes (wave '+wv('crusher')+')');
 fresh(wv('jug')-1);MBG.on='on';nextWave();tick(1);L=zs.filter(q=>q.mbo);ok(L.length==2&&L.every(q=>q.mbo.a=='jug'&&q.mbo.i==2),'… while Titans still come in twos (wave '+wv('jug')+')');MBG.on='off';
 MBG.pool.crusher=0;const only=new Set();for(let w=10;w<=300;w+=10)only.add(mbDealArch(w));MBG.pool.crusher=1;ok(only.size==1&&only.has('jug'),'its weight in Game Balance set to 0 takes it out of the waves');
 balInit();const need=['Mwcrusher','Mcrusher0hp','Mcrusher0armor','Mcrusher0abslamrad','Mcrusher0abslamarc','Mcrusher0abslamspd','Mcrusher0abslamdmg','Mcrusher0abrockr','Mcrusher1abrockfn','Mcrusher2abcracksv','Mcrusher2abcrackst','Mcrusher0rurockdistgt','Mecrusherpop'];
 ok(need.every(k=>BALM[k]),'Game Balance has its numbers (the wave\\'s radius, speed and damage each on their own row): '+need.filter(k=>!BALM[k]).join(','));
 C.tiers.forEach((D,i)=>{D.fon.fissure='1';D.fon.cutoff=i?'1':'0';D.fon.cage=i==2?'1':'0'});   // back to the design before comparing
 const c=mbCheck(mbExportText('crusher'));ok(c.ok&&c.hash==C.hash,'the family exports to a definition that checks clean, with the same content');
 const r=mbLoad(mbExportText('crusher',{id:'crusher-copy'}),{});ok(r.ok&&MBA['c:crusher-copy'].tiers[2].atk.cracks.k=='hazard','a community copy of it loads: throw and hazard work for any boss');mbUnload('c:crusher-copy')}

// ----- a whole fight draws and runs clean -----
{fresh(50);seed(8);S.dev=1;const z=mbMake(T3[2],P.x+300,P.y);zs.push(z);for(let k=0;k<8;k++)zs.push(mk(0,P.x-200+k*20,P.y+150));let e='';try{for(let k=0;k<60*14;k++){tick(1);if(k%20==0){MBDBG.on=k%40?1:0;drawW()}if(k==300)at(z,520,0)}}catch(x){e=x.stack}MBDBG.on=0;S.dev=0;
 ok(!e,'14 s against a Cataclysm with zombies about, drawn with and without the overlays: no errors '+e.slice(0,300))}

ok(!MBLOG.length,'the framework logged no problems '+MBLOG.join(' | '));
ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
Math.random=R0;
`, { html });
