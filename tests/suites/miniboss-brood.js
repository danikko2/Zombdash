// The Broodmother family (miniboss/broodmother.js: three tiers, working names) and what it brought to the library: the
// summon ability (its brood), keepAway.waitOutside (too big for doorways), weak points that expose it (exposeSeconds),
// the giant spider body and spider legs, web barrages (erupt look web), and the web snare and web patch (from the Wall Crawler).
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
let sd=7;Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
for(const a in MBG.pool)MBG.pool[a]=a=='brood'?1:0;   // this suite is about the Broodmother family
const fresh=(w)=>{MBG.on='off';setGM('f');mapId=0;sel=0;MPn=0;start();BRK=null;zs=[];bs=[];ep=[];toSp=0;spT=1e9;WL=[];MBPJ=[];MBHZ=[];MBRC=[];wave=w||10;P.inv=1e9;P.hp=P.mx;P.fx=null;HS.CEIL=null};
const C=MBA.brood,T3=C.tiers.map(D=>D.t),st=z=>z.mbo.st,until=(f,max)=>{let T=0;while(!f()&&T<(max||10)){tick(1);T+=1/60}return T};
const F0=C.tiers.map(D=>Object.assign({},D.fon)),solo=(i,L)=>{for(const F of C.tiers[i].feat)C.tiers[i].fon[F.id]=L.includes(F.id)?'1':'0'},all=()=>C.tiers.forEach((D,i)=>Object.assign(D.fon,F0[i]));
const hold=(x,y)=>{P.x=x;P.y=y;P.hp=P.mx};
const kinds=z=>[...new Set(zs.filter(w=>w.mbb===z).map(w=>w.t))].sort((a,b)=>a-b).join(',');

// ----- the family -----
{ok(C&&!C.community&&C.tiers.length==3&&C.tiers.every(D=>ZT[D.t].boss),'the Broodmother family: '+C.tiers.map(D=>D.n).join(', '));
 ok(C.tiers.every(D=>D.art.body=='spider'&&D.art.legs==8&&D.art.lgs=='spider'),'a very large spider: drawn by the game, eight jointed legs');
 ok(C.tiers.every(D=>D.r*2>56),'too big for a doorway (its body is '+C.tiers.map(D=>D.r*2).join(' / ')+' px across; doors are about 44)');
 ok(C.tiers.every(D=>D.kaw&&D.kaw.wo),'it keeps its distance and waits outside buildings');
 const on=D=>D.feat.filter(F=>(F.ab||[]).length&&mbFOn(D,F.id)).length;ok(C.tiers.every(D=>on(D)>=4),'at least four attacks on every tier ('+C.tiers.map(on).join(' / ')+')');
 ok(C.tiers[0].aoff.includes('rec'),'vulnerable while it recovers (armour off)')}

// ----- its brood: zombies crawl out of its sacs, never more than the cap -----
{fresh(10);const z=mbMake(T3[0],P.x+300,P.y);zs.push(z);solo(0,['brood']);const M=z.mbo,A=C.tiers[0].atk.brood;tick(30);M.seq=[];mbGo(z,'pursue');mbAttack(z,'brood');until(()=>st(z)=='rec',4);
 const n=zs.filter(w=>w.mbb===z).length;ok(n==A.n,'its sacs split: '+n+' zombies crawl out round it');ok(kinds(z)=='5','the first tier: weak crawling Splitlings');
 ok(st(z)=='rec'&&mbArmor(M)==0,'then it rests, its armour off');
 for(let k=0;k<5;k++){M.cd.brood=0;mbGo(z,'pursue');M.seq=[];mbAttack(z,'brood');until(()=>st(z)=='rec',3)}ok(zs.filter(w=>w.mbb===z&&w.hp>0).length<=A.cap,'never more than '+A.cap+' of its brood at once');
 ok(!MBAB.summon.can(z,M,A),'at the cap it does not use it');
 const kid=zs.find(w=>w.mbb===z);ok(C.tiers.every(D=>D.atk.brood.look=='spider')&&kid.sl&&kid.slb,'its brood are baby spiders');let er='';try{zDr(kid);for(let k=0;k<5;k++){kid.x+=2;zDr(kid)}}catch(e){er=String(e)}ok(!er&&kid.slw,'drawn as spiderlings that scuttle '+er);
 {const m0=mbSpiderling;let n=0;mbSpiderling=function(){n++;return m0.apply(this,arguments)};const b={x:P.x+90,y:P.y,t:15,ci:2,hp:50,mh:50,k:0,kx:0,ky:0,spm:1,ph:2,fa:0,cd:9,ab:9,tr:[]};zs.push(b);svSay(b,['Hi'],2);let e=null;try{zDr(b)}catch(x){e=x}ok(b.sl&&!n&&!e,'a survivor boss with a speech bubble is still drawn as himself, not as a baby spider '+(e||''));zs=zs.filter(z=>z!==b);const w=zs.find(w=>w.sl===1);if(w)zDr(w);ok(!w||n===1,'and a baby spider still as one');mbSpiderling=m0}
 for(let i=1;i<3;i++){fresh(30);const y=mbMake(T3[i],P.x+300,P.y);zs.push(y);tick(30);y.mbo.seq=[];mbGo(y,'pursue');mbAttack(y,'brood');until(()=>st(y)=='rec',4);for(let k=0;k<3;k++){y.mbo.cd.brood=0;mbGo(y,'pursue');y.mbo.seq=[];mbAttack(y,'brood');until(()=>st(y)=='rec',3)}
  ok(i==1?kinds(y).split(',').length>=2:kinds(y).includes('2'),C.tiers[i].n+': '+(i==1?'a mixed brood':'an armoured brood (Brutes)')+' ('+kinds(y)+')')}
 all()}

// ----- too big for doorways: with its target indoors it waits outside -----
{fresh(10);const x0=P.x,y0=P.y;HS.CEIL={on:[{x:x0-100,y:y0-100,w:200,h:200}],off:[]};const z=mbMake(T3[0],x0+500,y0);zs.push(z);solo(0,['keepAway']);const g0=mbGX(z);tick(120);hold(x0,y0);
 ok(Math.abs(mbGX(z)-g0)<20,'its target indoors: it stays outside');HS.CEIL=null;tick(120);hold(x0,y0);ok(mbGX(z)<g0-40,'outdoors it comes on');all()}

// ----- the Brood Empress: protective sacs; all popped and it is exposed (no armour), then they grow back -----
{fresh(50);const z=mbMake(T3[2],P.x+300,P.y);zs.push(z);solo(2,[]);const M=z.mbo,W=M.D.wp[0];tick(120);ok(W&&W.n==4&&W.expose>0&&mbWpOpen(M,W),'four protective sacs on its abdomen');
 ok(mbArmor(M)>=.5,'armoured while they last ('+mbArmor(M)+')');while(M.wp[W.id].s.length)mbWpPop(z,W,0);ok(M.expT>0&&mbArmor(M)==0,'all popped: exposed, no armour, for '+W.expose+' s');
 until(()=>!(M.expT>0),W.expose+1);ok(M.wp[W.id].s.length==W.regrow&&mbArmor(M)>0,'then they grow back');all()}

// ----- a web net behind you and a web cage round you: barrages of web that leave sticky patches -----
{fresh(30);const z=mbMake(T3[2],P.x+300,P.y);zs.push(z);tick(30);const M=z.mbo;M.seq=[];mbGo(z,'pursue');mbAttack(z,'net');let T=0;while(MBHZ.length<3&&T<5){tick(1);T+=1/60;hold(P.x,P.y)}
 ok(MBHZ.length>=3&&MBHZ.every(h=>h.look=='web'&&h.fx=='slow'),'the net: '+MBHZ.length+' balls of web land in an arc and leave sticky patches');all()}

// ----- the web snare: a strand that holds a player still; struggling frees them sooner -----
{fresh(30);const z=mbMake(T3[1],P.x+260,P.y);zs.push(z);solo(1,['snare']);HS.CEIL=null;const M=z.mbo,A=C.tiers[1].atk.snare;tick(60);P.inv=0;mbGo(z,'pursue');M.seq=[];mbAttack(z,'snare');until(()=>!M.atk||st(z)=='rec',3);
 let T=0;while(!mbFxHas(P,'web')&&T<2){tick(1);T+=1/60;hold(P.x,P.y)}ok(mbFxHas(P,'web'),'the strand flies straight at the player and webs them');
 const W=P.fx.find(f=>f.k=='web');ok(Math.abs(W.t-A.sec)<.2,'held for '+A.sec+' s');
 keys.d=1;const I=inp(P);ok(I.mx==0&&I.my==0&&P.mbPush,'webbed: pushing to move does not move them (they can still shoot)');
 const t1=W.t;tick(30);ok(t1-W.t>.5*1.5,'struggling shakes it off faster ('+(t1-W.t).toFixed(2)+' s gone in 0.5 s)');keys.d=0;inp(P);
 until(()=>!mbFxHas(P,'web'),4);ok(!mbFxHas(P,'web'),'then they are free');
 fresh(30);WL.push([P.x+100,P.y-100,30,200,0]);const z2=mbMake(T3[1],P.x+260,P.y);zs.push(z2);z2.mbo.seq=[];mbGo(z2,'pursue');mbAttack(z2,'snare');let T2=0;while(T2<2){tick(1);T2+=1/60;hold(P.x,P.y)}ok(!mbFxHas(P,'web'),'a wall stops the strand');
 ok(C.tiers[0].atk.snare.sec<C.tiers[1].atk.snare.sec&&C.tiers[1].atk.snare.sec<C.tiers[2].atk.snare.sec,'held longer tier by tier ('+C.tiers.map(D=>D.atk.snare.sec).join(' / ')+' s)');
 P.inv=1e9;all()}

// ----- the web patch: a big web on the ground that slows players right down -----
{fresh(10);const z=mbMake(T3[0],P.x+260,P.y);zs.push(z);tick(30);solo(0,['web']);const M=z.mbo,A=C.tiers[0].atk.web;const x0=P.x-80,y0=P.y;hold(x0,y0);mbGo(z,'pursue');M.seq=[];mbAttack(z,'web');let T=0;while(!MBHZ.length&&T<4){tick(1);T+=1/60;hold(x0,y0)}
 const h=MBHZ[0];ok(h&&h.look=='web'&&h.fx=='slow'&&Math.abs(h.v-A.pv)<.01&&h.B,'a ball of web lands and leaves an uneven web patch ('+(h&&h.r)+' px, '+A.pt+' s)');
 tick(5);hold(h.x,h.y-12);tick(5);ok(mbFxHas(P,'slow')&&mbFxK(P,'move')<=.35,'walking on it: the player moves at × '+mbFxK(P,'move').toFixed(2));
 ok(P.hp==P.mx,'it does no damage');all()}

// ----- the definition -----
{const c=mbCheck(mbExportText('brood'));ok(c.ok&&c.tiers.length==3,'the family exports to a definition that checks clean')}
`, { html });
process.exit(errs.length ? 1 : 0);
