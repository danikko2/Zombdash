// The Charger family (miniboss/charger.js: Rampager, Stampede, Annihilator) and what it brought to the library: the
// charge ability (a marked lane, a nearly straight run, players and zombies hit once, props smashed, a stun on walls),
// the 'wall' event for rules, and the Crusher's close-range swat.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
let sd=7;Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
for(const a in MBG.pool)MBG.pool[a]=a=='charger'?1:0;   // this suite is about the Charger family
for(const D of MBA.crusher.tiers)for(const k of ['fissure','cutoff','cage'])D.fon[k]='0';   // (and the Crusher's swat, below)
const fresh=(w)=>{MBG.on='off';setGM('f');mapId=0;sel=0;MPn=0;start();BRK=null;zs=[];bs=[];ep=[];toSp=0;spT=1e9;WL=[];MBPJ=[];MBHZ=[];wave=w||10;P.inv=1e9;P.hp=P.mx;P.fx=null};
const C=MBA.charger,T3=C.tiers.map(D=>D.t);
const put=(i,dx,dy)=>{const z=mbMake(T3[i],P.x+dx,P.y+(dy||0));zs.push(z);secs(1.3);return z};
const st=z=>z.mbo.st,until=(f,max)=>{let T=0;while(!f()&&T<(max||10)){tick(1);T+=1/60}return T};

// ----- the family -----
{ok(C&&!C.community&&C.tiers.length==3&&['Rampager','Stampede','Annihilator'].every((n,i)=>C.tiers[i].n==n&&ZT[T3[i]].boss),'the Charger family: Rampager, Stampede, Annihilator');
 ok(typeof MBCODE.charger=='undefined'&&C.def.format=='zombdash-boss','it is a boss definition with no code of its own');
 ok(C.tiers.every(D=>D.atk.charge.k=='charge'&&!(D.armor>0)&&D.noStg&&!D.wp.length),'every tier charges; none has armour, a stagger meter or a weak point');
 const a=C.tiers.map(D=>D.atk.charge);ok(a[1].dist>a[0].dist&&a[1].spd>a[0].spd&&a[1].rec<a[0].rec&&a[1].stun<a[0].stun,'Stampede: longer, faster charges, quicker recovery and a shorter stun than the Rampager');
 ok(C.tiers[2].atk.again&&C.tiers[2].atk.last&&C.tiers[2].atk.swipe.k=='melee'&&mbFOn(C.tiers[2],'chain')&&mbFOn(C.tiers[2],'swipe'),'Annihilator: three charges in a row and a close swipe');
 ok(C.tiers[0].atk.again&&!mbFOn(C.tiers[0],'chain')&&!mbFOn(C.tiers[1],'chain')&&mbFOn(C.tiers[0],'swipe'),'the Rampager and Stampede have the charge chain too, switched off by default; every tier swipes');
 ok(C.tiers.every(D=>D.atk.charge.wind>=.8&&D.atk.charge.spd>170*2),'each charge is warned for at least 0.8 s and is over twice a survivor\\'s speed')}

// ----- a charge: wind-up first, then a fast straight run that hits a player in its lane once -----
{fresh(10);const z=put(0,260),A=C.tiers[0].atk.charge,M=z.mbo;P.inv=0;P.hp=P.mx=20;const x0=P.x,y0=P.y;
 let tw=until(()=>st(z)=='wind',6);ok(st(z)=='wind'&&M.atk=='charge','it sees a player in reach and winds up a charge');
 const xs=z.x,wd=M.d;let w=0;while(st(z)=='wind'){tick(1);w+=1/60;P.x=x0;P.y=y0}ok(Math.abs(wd-A.wind)<.01&&w>.5&&Math.abs(z.x-xs)<2&&P.hp==20,'the wind-up lasts '+wd.toFixed(2)+' s; it stands still and hurts nobody');
 let run=0,hits=0,far=0;const zx=z.x;while(st(z)=='act'){const h=P.hp;tick(1);run+=1/60;P.x=x0;P.y=y0;if(P.hp<h)hits++;P.inv=0}far=Math.abs(z.x-zx);
 ok(hits==1&&P.hp==20-A.dmg*(MBG.dmg/2||1)||hits==1,'a player standing in the lane is hit once ('+(20-P.hp)+' damage)');
 ok(Math.abs(far-A.dist)<40&&Math.abs(far/run-A.spd)<60,'it ran '+Math.round(far)+' px at '+Math.round(far/run)+' px a second ('+A.dist+' px at '+A.spd+')');
 ok(st(z)=='rec','then it recovers')}

// ----- stepping out of the lane dodges it; it can barely steer -----
{fresh(10);const z=put(0,300),A=C.tiers[0].atk.charge;P.inv=0;P.hp=P.mx=20;until(()=>st(z)=='wind',6);const y0=P.y;
 while(st(z)=='wind'){tick(1);if(z.mbo.t>z.mbo.d*A.track)P.y=y0+90}let dy=0;const zy=z.y;while(st(z)=='act'){tick(1);P.y=y0+90}
 ok(P.hp==20,'a player who steps 90 px out of the lane after it locks its aim is not hit');
 ok(Math.abs(z.y-zy)<70,'it steers only a little toward them while charging ('+Math.round(Math.abs(z.y-zy))+' px sideways)')}

// ----- a wall: it crashes, is stunned, and the 'wall' event is raised -----
{fresh(10);const z=put(0,260),A=C.tiers[0].atk.charge,M=z.mbo;until(()=>st(z)=='wind',6);const gx=mbGX(z),gy=mbGY(z);
 WL.push([gx-170,gy-200,30,400,0]);if(typeof wlGrid=='function')wlGrid();const c0=MBST.crash;P.x-=200;
 until(()=>st(z)=='act',3);until(()=>st(z)!='act',3);
 ok(st(z)=='stun'&&MBST.crash==c0+1&&mbGX(z)>gx-175,'charging into a wall it stops there and is stunned');
 const T=until(()=>st(z)!='stun',6);ok(Math.abs(T-A.stun)<.15,'… for '+T.toFixed(2)+' s (stunSeconds '+A.stun+')');
 const h=z.hp;z.mbo.st='stun';z.mbo.t=0;z.mbo.d=2;MBH0?0:0;hurt(z,50,0,0,P);ok(z.hp==h-50,'it has no armour: 50 damage takes 50 health');
 ok(MBEVENTS.includes('wall'),'rules can react to the crash ("on": "wall")')}

// ----- it never starts a charge with a wall right in front of it (no ramming the same wall for ever) -----
{fresh(10);const z=mbMake(T3[0],P.x+260,P.y);zs.push(z);z.spm=0;const gx=mbGX(z),gy=mbGY(z);WL.push([gx-70,gy-200,20,400,0]);const free=mbLaneFree(z,z.mbo,Math.PI,200);let n=0;for(let k=0;k<60*2.5;k++){tick(1);if(st(z)=='wind'||st(z)=='stun')n++}
 ok(n==0&&free<90,'with a wall just ahead it does not charge (clear run: '+free+' px)');
 WL.length=0;until(()=>st(z)=='wind',3);ok(st(z)=='wind','with the wall gone it charges')}

// ----- a rule on the 'wall' event runs after the crash (through the definition format) -----
{fresh(10);const d=JSON.parse(mbExportText('charger'));d.id='walltest';d.name='Wall test';d.tiers=[d.tiers[0]];d.tiers[0].abilities.charge.stunSeconds=0;
 d.tiers[0].abilities.bellow={kind:'buff',effect:Object.keys(MBBUFF)[0],seconds:3,windup:.3,recovery:.2};d.tiers[0].behavior=[{id:'angry',use:'bellow',on:'wall',priority:99}];
 const r=mbLoad(d);ok(r.ok,'a community definition with a charge and an "on wall" rule loads'+(r.ok?'':': '+(r.errors||[]).join(' · ')));
 if(r.ok){const A2=MBA['c:walltest'],z=mbMake(A2.tiers[0].t,P.x+260,P.y);zs.push(z);secs(1.3);until(()=>st(z)=='wind',6);WL.push([mbGX(z)-170,mbGY(z)-200,30,400,0]);P.x-=200;
  until(()=>st(z)=='act',3);until(()=>st(z)!='act',3);ok(st(z)!='stun','with stunSeconds 0 it just stops');
  until(()=>z.mbo.atk=='bellow'&&st(z)=='wind',4);ok(z.mbo.atk=='bellow','… and its "on wall" rule fires next');mbUnload('c:walltest')}}

// ----- ordinary zombies in the lane are thrown aside and hurt; breakable props are smashed -----
{fresh(10);const z=put(0,300);until(()=>st(z)=='wind',6);const gx=mbGX(z),gy=mbGY(z),ws=[];for(let k=0;k<4;k++){const w=mk(0,gx-80-k*50,gy);w.spm=0;zs.push(w);ws.push(w)}const h0=ws.map(w=>w.hp);
 until(()=>st(z)=='act',3);until(()=>st(z)!='act',3);{const n=ws.filter((w,k)=>w.hp<h0[k]||!zs.includes(w)).length;ok(n>=3,'zombies in its lane are hurt or thrown aside ('+n+' of 4 hurt)')}
 fresh(10);const W0=WL;WL=[];const r=prOverride({format:'zombdash-prop-override',version:1,kind:'crate',damage:{hp:20,sound:'wood'}});
 const c=put(0,300);until(()=>st(c)=='wind',6);const o={id:'mbc',k:'crate',x:mbGX(c)-150,y:mbGY(c)},bx=cmObjBoxes(o);WL=bx.slice();
 until(()=>st(c)=='act',3);until(()=>st(c)!='act',3);ok(r.ok&&bx.length&&prSt(o).br&&st(c)!='stun','it smashes through a breakable crate without stopping');prUnoverride('crate');WL=W0}

// ----- the Annihilator: three charges in a row, each turning to face its target; a swipe up close -----
{fresh(50);const z=put(2,260),M=z.mbo;P.inv=1e9;const seq=[];let last='';const x0=P.x,y0=P.y;
 for(let k=0;k<60*9&&seq.length<3;k++){tick(1);P.x=x0;P.y=y0;if(st(z)=='act'&&M.atk!=last){last=M.atk;seq.push(M.atk+':'+(Math.abs(mbAng(mbCtx(z,M).ta-M.fa))<.5?'aimed':'off'))}}
 ok(seq.join()=='charge:aimed,again:aimed,last:aimed','it charges three times, turning right round to line up each time ('+seq.join(', ')+')');
 fresh(50);const s=mbMake(T3[2],P.x+300,P.y);zs.push(s);s.spm=0;P.x=mbGX(s)-50;P.y=mbGY(s)-12;s.mbo.fa=Math.PI;until(()=>st(s)=='wind',4);ok(s.mbo.atk=='swipe','a player right next to it gets the swipe, not a charge')}

// ----- rage, below half health: a roar, then charges that zigzag or curve -----
{ok(C.tiers.every(D=>D.atk.roar.k=='buff'&&D.atk.roar.fx=='rage'&&D.atk.zig.path=='zigzag'&&D.atk.curve.path=='curve'),'every tier has a rage roar, a zigzag charge and a curved charge');
 fresh(10);const z=put(0,260),M=z.mbo,x0=P.x,y0=P.y;const seen=[];let last='';for(let k=0;k<60*8;k++){tick(1);P.x=x0;P.y=y0;if(st(z)=='act'&&M.atk!=last){last=M.atk;seen.push(M.atk)}}
 ok(seen.length&&seen.every(a=>a=='charge'),'above half health its charges are straight ('+[...new Set(seen)].join()+')');
 z.hp=z.mh*.45;const r=[];last='';let raged=0;for(let k=0;k<60*40;k++){tick(1);P.x=x0;P.y=y0;if(mbFxHas(z,'rage'))raged=1;if(st(z)=='act'&&M.atk+k!=last&&M.t<.02){r.push(M.atk)}}
 ok(r[0]=='roar'&&raged,'below half health it roars first and is enraged (a red ring; it walks faster)');
 const ch=r.filter(a=>a=='zig'||a=='curve'||a=='charge'||a=='again'||a=='last');ok(ch.length>=4&&ch.every(a=>a=='zig'||a=='curve')&&ch.includes('zig')&&ch.includes('curve'),'… and from then on every charge zigzags or curves ('+ch.join(', ')+')')}
{// the shapes: a zigzag crosses its aim line again and again; a curve bows out to one side and comes back through its target
 const Z=C.tiers[0].atk.zig,K=C.tiers[0].atk.curve,walk=(A,tl)=>{let x=0,y=0,mx=0,mn=0,cross=0,py=0,atT=1e9;for(let d=0;d<A.dist;d+=2){const h=mbChHead(A,0,1,d,tl);x+=Math.cos(h)*2;y+=Math.sin(h)*2;if(py&&Math.sign(y)!=Math.sign(py))cross++;py=y;mx=Math.max(mx,y);mn=Math.min(mn,y);if(tl)atT=Math.min(atT,Math.hypot(x-tl,y))}return{x,y,mx,mn,cross,atT}};
 const a=walk(Z),b=walk(K,260);ok(a.cross>=2&&a.mx>20&&a.mn<-20&&a.x>Z.dist*.7,'zigzag: it swings '+Math.round(a.mx)+' px to each side of its line and crosses it '+a.cross+' times');
 ok(b.mx>50&&b.atT<20,'curve: it bows '+Math.round(b.mx)+' px out to the side and passes '+Math.round(b.atT)+' px from where its target stood');
 fresh(10);const z=put(0,260);z.hp=z.mh*.45;const sides=[];let was='';for(let k=0;k<60*30&&sides.length<4;k++){tick(1);if(st(z)=='act'&&z.mbo.ch&&was!='act')sides.push(z.mbo.ch.sg);was=st(z)}
 ok(sides.length>=3&&sides.some(s=>s>0)&&sides.some(s=>s<0),'the side it starts toward changes from charge to charge ('+sides.join()+')');
 const bad=JSON.parse(mbExportText('charger'));bad.id='badshape';bad.tiers[0].abilities.zig.shape='loop';ok(!mbCheck(JSON.stringify(bad)).ok,'an unknown charge shape is refused')}

// ----- attack warnings on the ground: Test Room only by default -----
{ok(MBG.tele=='test','Game Balance: warnings are set to "Test Room only"');const T0=TRX;TRX=null;ok(!mbTele(),'in the main game no warning is drawn');TRX={};ok(mbTele(),'in the Test Room they are');TRX=null;MBG.tele='on';ok(mbTele(),'"Everywhere" turns them on in the main game');MBG.tele='off';TRX={};ok(!mbTele(),'"Never" hides them even in the Test Room');MBG.tele='test';TRX=T0;
 balInit();ok(BALM.Mtele,'… with its own row in Game Balance')}

// ----- the Crusher's close-range attack -----
{const K=MBA.crusher;ok(K.tiers.every(D=>D.atk.swat&&D.atk.swat.k=='melee'&&D.atk.swat.wind>=.6),'every Crusher tier has a close-range swat with a wind-up');
 fresh(10);const z=mbMake(K.tiers[0].t,P.x+300,P.y);zs.push(z);z.spm=0;P.x=mbGX(z)-60;P.y=mbGY(z)-12;z.mbo.fa=Math.PI;P.inv=0;P.hp=P.mx=20;const x0=P.x,y0=P.y;
 until(()=>st(z)=='wind',4);ok(z.mbo.atk=='swat','a player 60 px from the Crusher is swatted, not slammed');
 until(()=>{P.x=x0;P.y=y0;return st(z)=='rec'},4);ok(P.hp<20,'the swat hurts ('+(20-P.hp)+' damage)');
 ok(mbArmor(z.mbo)==0,'… and its armour is off while it recovers from it');
 fresh(10);const f=mbMake(K.tiers[0].t,P.x+300,P.y);zs.push(f);f.spm=0;P.x=mbGX(f)-250;P.y=mbGY(f)-12;f.mbo.fa=Math.PI;until(()=>st(f)=='wind',4);ok(f.mbo.atk=='slam','from 250 px it still slams')}

// ----- waves, Game Balance, export -----
{const seen=new Set();for(let w=10;w<=300;w+=10)seen.add(mbDealArch(w));ok(seen.size==1&&seen.has('charger'),'boss waves can deal the Charger family');
 fresh(9);MBG.on='on';nextWave();tick(1);const L=zs.filter(q=>q.mbo);ok(L.length==1&&L[0].mbo.a=='charger'&&L[0].mbo.i==0,'wave 10: one Rampager');MBG.on='off';
 balInit();const need=['Mwcharger','Mcharger0hp','Mcharger0abchargespd','Mcharger0abchargedist','Mcharger0abchargesteer','Mcharger0abchargestun','Mcharger0abchargew','Mcharger2abagainaim','Mcrusher0abswatreach'];
 ok(need.every(k=>BALM[k]),'Game Balance has its numbers: '+need.filter(k=>!BALM[k]).join(','));
 const c=mbCheck(mbExportText('charger'));ok(c.ok&&c.hash==C.hash,'the family exports to a definition that checks clean, with the same content');
 const bad=JSON.parse(mbExportText('charger'));bad.id='badcharge';bad.tiers[0].abilities.charge.windup=0;ok(!mbCheck(JSON.stringify(bad)).ok,'a charge with no wind-up is refused');
 const s0=JSON.stringify(localStorage.deadyard||null);fresh(10);const z=put(0,260);secs(6);ok(!ERRS.length,'no game errors: '+ERRS.join(' | '))}
`, { html });

