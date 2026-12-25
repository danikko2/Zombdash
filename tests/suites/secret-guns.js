// The four guns of the secret base (weapons/secret.js, secret-2.js, secret-3.js): Final Notice, Return to Sender, Cold Case,
// Power Trip. Part 1: finding and keeping (nothing else gives them away; saves and codes carry them; what the lists show
// before and after). Part 2: each gun's own behaviour. Part 3: looks, sounds, balance, test room, split screen.
const H = require('../../tools/lib/headless');
const errs = H.runSuite(`
boot();
${require('../../tools/bots/trigger')}
const RAIL=19,MACE=20,COLD=21,ARC=22,L4=[19,20,21,22];
const bare=()=>{const A=S.ac;A.bp=[];A.bl=1;A.bpv=1;delete S.dt;S.dt={};S.dev=0};
// ---------- tables ----------
ok(WP.length==23&&['Final Notice','Return to Sender','Cold Case','Power Trip'].every((n,k)=>WP[19+k].n==n),'guns 20 to 23 are the four secret ones, in the story\\'s order');
ok(WP.slice(0,19).every(w=>!w.sg)&&L4.every(i=>arsIs(i))&&ARSG.join()==='19,20,21,22','only these four are secret');
ok([RLS,RLT,MAG,AMT,MZ,FS,FSN,SHK].every(a=>a.length>=WP.length&&L4.every(i=>a[i]!=null)),'every per-gun table has a row for them');
ok(MAG.slice(0,19).join()=='18,45,6,30,1,8,30,40,200,8,120,10,3,6,1,10,1,4,100','older magazines keep their values');
ok(L4.every(i=>typeof SF[FSN[i]]=='function'&&typeof SF[RLS[i]]=='function'),'fire and reload sounds exist');
ok(Object.keys(PS).every(k=>PS[k].gun.length==WP.length),'the old sheet answers for every gun number');
ok(L4.every(i=>CRGA[i]&&CRGX[i]&&CRG[i]&&CRGHOLD[i]&&ZLWPN[i]&&ZLIMP[ZLWPN[i]]),'pictures, holds and falls are set');
// ---------- nothing else gives them away ----------
bare();
ok(L4.every(i=>arsHid(S.ac,i)&&!bpHas(S.ac,i)&&!shVis({own:[0],ac:S.ac},i)),'a new account has none of them');
ok(L4.every(i=>![0,1,2,3,4,5,6,7].some(t=>bpGuns(t).includes(i)))&&bpNT()==SEC.length,'they belong to no campaign section');
S.ac.pts=1e9;S.ac.bl=BPMAX;ok(L4.every(i=>bpBuyWhy(S.ac,i)=='lvl'),'no Zombie Pts and no bench level buys one');
{const A={name:'Old',un:[0],cp:99,cv:4,cpE:99,cpH:99,bm:[0,1,2].map(()=>2**MP.length-1),pts:0};bpInit(A);ok(A.bp.length>8&&!A.bp.some(arsIs),'an account from before the blueprints with every section done gets those sections\\' guns and none of the four ('+A.bp.length+')');}
setGM('f');mapId=0;sel=0;start();P.cash=1e6;const n0=P.own.length;buy(RAIL);ok(P.own.length==n0&&P.cash==1e6,'a workbench does not sell one that is not found');
{let hit=0;for(let k=0;k<400;k++){const q=mkCh({un:[0]},k%2?'d':'w',Math.random,Object.keys(CHT).filter(x=>x!='gun'));if(arsIs(q.a))hit++}ok(!hit,'no challenge ever names one');}
ok(CH.every(c=>!arsIs(c.w)),'nobody starts with one');
wxPut(RAIL,{tr:3});ok(bpTier(RAIL)==ARST&&!bpGuns(3).includes(RAIL),'a tier set in the Weapon Editor gives none away either');WP[RAIL].tr=5;
// ---------- what the lists say before ----------
const T=()=>ui.innerHTML,names=/Final Notice|Return to Sender|Cold Case|Power Trip|FINAL NOTICE|RETURN TO SENDER|COLD CASE|POWER TRIP/;
shop();ok(!names.test(T())&&/\\?\\?\\?/.test(T())&&/4 more guns · somewhere in the secret base/.test(T())&&(T().match(/data-ars=/g)||[]).length==4,'the store: four dark shapes, ??? and where, no name');
SHX.t='ammo';SHX.am='rk';shop();ok(!names.test(T())&&/Fire Hose/.test(T()),'the store\\'s ammo page names none of them');SHX.t='guns';
mode='menu';bpTab();ok(!names.test(T())&&/THE SECRET BASE/.test(T())&&/0 \\/ 4 FOUND/.test(T())&&(T().match(/<b>\\?\\?\\?<\\/b>/g)||[]).length==4,'the blueprints page: a group of its own, four times ???');
bpPick(MACE);ok(!names.test(T())&&/NOT FOUND YET/.test(T())&&!/BUY BLUEPRINT/.test(T()),'picked: not found yet, no buy button');BPS=null;
armory(0);ok(!names.test(T())&&(T().match(/\\?\\?\\?/g)||[]).length==4,'the armory: four times ???');
armory(COLD);ok(!names.test(T())&&/NOT FOUND YET/.test(T())&&!/eqCam/.test(T()),'one of them picked in the armory: no name, no camos');armory(0);
ok(L4.every(i=>!arsEd(i))&&!names.test(weLibCards())&&/\\?\\?\\?/.test(weLibCards()),'the Weapon Editor shows ??? for them');
// ---------- found ----------
setGM('f');mapId=0;start();P.own=[0,3];P.cur=3;amFix(P);const R1=arsFound(P,RAIL);
ok(R1&&R1.fresh==1&&R1.out==-1&&P.cur==RAIL&&P.own.join()=='0,3,19'&&P.mg[RAIL]==MAG[RAIL]&&P.am.rk>=WP[RAIL].apr*2,'found with a slot to spare: in his hands, loaded, with spare ammunition ('+P.am.rk+' rockets)');
ok(bpHas(S.ac,RAIL)&&!arsHid(S.ac,RAIL)&&arsLeft(S.ac)==3,'and for good on the account');
ok(ARSM&&ARSM.gun==RAIL&&ARSM.p===P&&(P.nt||[]).some(t=>/Found: Final Notice/.test(t)),'the moment on the screen is on, the result screen will name it');
draw();secs(ARSN.find.T+.3);ok(!ARSM,'the moment passes by itself');
const R2=arsFound(P,RAIL);ok(R2&&R2.fresh==0&&P.own.filter(i=>i==RAIL).length==1,'found again: no second one');
ok(arsFound(P,3)===null&&!S.ac.bp.includes(3),'arsFound gives none of the ordinary guns');
// full slots
P.own=[0,3,6,7];P.paid={3:500,6:1750,7:4000};P.cur=6;amFix(P);P.mg[6]=30;P.am.ri=100;const R3=arsFound(P,MACE);
ok(R3.out==6&&P.own.join()=='0,3,20,7'&&P.cur==MACE&&P.am.ri==130&&P.arsW.length==1,'full slots: it takes the slot of the gun in his hands; that gun\\'s rounds go back to the pocket');
shopNX(500,30,0);ok(P.own.length==4&&P.arsW.length==1&&/H\\.Rifle(<.b>)? waits here for you/.test(T()),'at a bench with no slot to spare the old gun goes on waiting');
P.own=[0,20,7];arsBench(P);ok(P.own.join()=='0,20,7,6'&&!P.arsW.length&&P.paid[6]==1750&&P.mg[6]==30,'with a slot to spare it is back by itself, free, loaded, worth what it was');
P.own=[0,3,6,7];P.cur=0;P.arsW=[];const R4=arsFound(P,COLD);ok(R4.out==3&&P.own.join()=='0,21,6,7','the starting gun in his hands never goes: the cheapest other one makes room');
// ---------- after: the lists, the stores, for sale again in the next run ----------
S.ac.bp=[19];start();P.cash=1e6;ok(P.own.length==1,'a new run starts with the starting gun as always');shop();ok(/Final Notice/.test(T())&&/3 more guns · somewhere in the secret base/.test(T()),'the store sells the found one from now on, the other three are still ???');
buy(RAIL);ok(P.own.includes(RAIL)&&P.cash==1e6-pc(WP[RAIL].cost),'bought at the bench like any other');
mode='menu';bpTab();ok(/Final Notice/.test(T())&&/1 \\/ 4 FOUND/.test(T())&&/YOURS FOR GOOD/.test(T()),'the blueprints page has it');armory(RAIL);ok(/FINAL NOTICE/.test(T())&&/eqCam\\(19/.test(T()),'the armory has it, with its camos');
// ---------- saves and codes ----------
S.ac.bp=[3,19,22];S.ac.bl=3;wpA(S.ac);S.ac.wp[19].k=77;S.ac.wp[19].l=4;const code_=enc(S.ac),B=dec(code_);
ok(B&&B.bp.join()=='3,19,22'&&B.wp[19].k==77&&B.wp[19].l==4&&B.wp.length==23,'an account code carries the found guns and their levels');
{const A={name:'Tom',lv:3,xp:5,sp:0,sk:{},pts:10,un:[0],bp:[3,6],bl:2,bpv:1,wp:WP.slice(0,19).map(()=>({x:1,l:2,k:3,n:0,m:0,h:0,b:0})),cm:Array(19).fill(0)},f=enc(A).split('.');f[8]=f[8].split('_').slice(0,19).join('_');const b=f.slice(1,-1).join('.'),old=dec('ZD.'+b+'.'+ck(b));
 ok(old&&old.wp.length==23&&old.wp[18].k==3&&old.wp[19].k==0&&old.bp.join()=='3,6'&&arsLeft(old)==4,'a code from before (19 guns) still loads: levels kept, the four fresh and not found');}
{const J=JSON.parse(JSON.stringify(S.ac));bpInit(J);ok(J.bp.join()=='3,19,22','a save keeps them');delete J.wp;wpA(J);ok(J.wp.length==23,'a save without them loads')}
{const A=devSample_(),c=enc(A),B2=dec(c);codeIn();const mx=+(ui.innerHTML.match(/id=cdi maxlength=(\\d+)/)||[])[1];ok(c.length<mx&&B2&&B2.un.length==CH.length&&B2.bp.length==A.bp.length,'the longest code still fits its box and loads ('+c.length+' of '+mx+')');}
{const n=CH.length;while(CH.length<33)CH.push(Object.assign({},CH[0],{n:'Test '+CH.length}));const A={name:'Two',lv:2,xp:0,sp:0,sk:{},pts:0,un:[0,5,31,32]},f=enc(A).split('.'),m=parseInt(f[7],36);CH.length=n;ok(m==2**32+2**31+33,'survivors past number 30 go into a code as they should');}
function devSample_(){const A={name:'ABCDEFGHIJKL',lv:999,xp:99999,sp:999,sk:{},pts:99999999,un:CH.map((_,i)=>i),bp:WP.map((_,i)=>i).filter(i=>bpTier(i)>0),bl:5,bpv:1,cp:30,cpE:30,cpH:30,bm:[2**30-1,2**30-1,2**30-1]};wpA(A);A.wp=A.wp.map(()=>({x:300,l:20,k:99999,n:9999,m:9999,h:99999,b:999}));A.cm=A.cm.map(()=>9);msA(A);A.ms=A.ms.map(()=>({x:3000,l:10,k:99999,w:99,b:999,n:9999,m:9999,c:9999,d:999,hw:99,sk:99999,cd:31}));return A}
// ---------- the unlock switch ----------
bare();S.dev=1;S.dt={unl:1};ok(L4.every(i=>bpHas(S.ac,i)&&!arsHid(S.ac,i))&&!S.ac.bp.length,'the test switch that unlocks everything shows them, and puts none on the account');S.dt={};S.dev=0;
// ================= part 2: how each of them shoots, with the mouse as a player has it =================
{
S.ac.bp=[19,20,21,22];S.ac.wp=null;wpA(S.ac);let AIM=null;const x0=900,y0=700;
const keep=()=>{P.hp=P.mx;P.inv=9;toSp=1;spT=1e9;bossQ=-1;BRK=null;banner=0;DR=DR.filter(d=>d.mine)};
const aimNow=()=>{MSE.on=1;if(AIM){mouse.x=(AIM[0]-cam.x)*tutZ();mouse.y=(AIM[1]-cam.y)*tutZ()}};
const go=(n,f)=>{for(let i=0;i<n;i++){keep();if(f&&f(i)===1)return i;aimNow();tick(1)}return n};
const fresh=(g,w)=>{MBG.on='off';setGM('f');mapId=0;sel=0;MPn=0;start();BRK=null;zs=[];bs=[];ep=[];fr=[];toSp=1;spT=1e9;WL=[];wave=w||5;P.x=x0;P.y=y0;P.own=[0,g];P.cur=g;amFix(P);for(const k in AMI)P.am[k]=AMI[k].max;P.mg[g]=AMG(g,0);P.cds[g]=0;P.rl=0;P.ars=null;mouse.d=0;AIM=[x0+300,y0];go(3)};
const Z=(t,x,y,hp)=>{const z=mk(t,x,y);z.spm=1e-6;if(hp){z.hp=z.m0=z.mh=hp}zs.push(z);return z};
// ---------- Final Notice ----------
fresh(RAIL);{const z=Z(0,x0+200,y0-8,1e4),am=P.am.rk;keys.d=true;const a0=P.x;go(20);const v0=(P.x-a0)/20;mouse.d=1;go(20);const b0=P.x;go(10);const v1=(P.x-b0)/10;keys.d=false;
 ok(P.ars.ch>0&&P.ars.ch<1&&v1<v0*.75&&v1>0,'Final Notice: held down it charges, and he walks slower ('+(v0*60).toFixed(0)+' to '+(v1*60).toFixed(0)+' px/s)');
 mouse.d=0;}
fresh(RAIL);{const z=Z(0,x0+200,y0-8,1e4);mouse.d=1;go(14);mouse.d=0;go(30);ok(z.hp==1e4&&P.mg[RAIL]==1&&!(P.ars.ch>0),'let go too soon: nothing is spent and nothing happens');
 mouse.d=1;go(30);mouse.d=0;go(3);ok(z.hp==1e4&&P.ars.ch>0,'let go late in the charge: it goes on by itself');go(20);ok(z.hp<1e4,'and fires');}
fresh(RAIL);{const L=[60,140,260,420,700].map((d,i)=>Z(i%2?2:0,x0+d,y0-8,50)),off=Z(0,x0+260,y0-8+90,50),bh=Z(0,x0-120,y0,50),am=P.am.rk;let sh=0;{const h0=hurt;hurt=function(){if(ARSTHRU&&ARSBY=='rail')sh++;return h0.apply(this,arguments)};mouse.d=1;go(50);ok(P.ars.ch==1&&L.every(z=>z.hp==50),'fully charged it waits for him to let go');mouse.d=0;go(2);hurt=h0}
 ok(L.every(z=>z.hp<=0)&&off.hp==50&&bh.hp==50,'the line goes through everybody on it, and nobody beside or behind');ok(sh==5,'and says that shields do not count (ARSTHRU)');
 ok(P.mg[RAIL]==0&&!(P.rl>0),'one round; first the recoil');go(30);ok(P.rl>0,'then the reload');go(150);ok(P.mg[RAIL]==1&&P.am.rk==am-WP[RAIL].apr,'which takes '+WP[RAIL].apr+' rockets');}
fresh(RAIL);{WL=[[x0+300,y0-200,40,400,0]];const a=Z(0,x0+200,y0-8,50),b=Z(0,x0+420,y0-8,50);mouse.d=1;go(50);mouse.d=0;go(3);ok(a.hp<=0&&b.hp==50,'a wall stops it');ok(ARSHL.length==1&&Math.abs(ARSHL[0].x-(x0+300))<6&&ARSHL[0].n[0]==-1,'and there is the hole of light in the wall');ckClear();ok(!ARSHL.length&&!ARSBM.length,'gone with the next wave');}
fresh(RAIL);{const near=Z(0,x0+30,y0-60,1e4),far=Z(0,x0+300,y0+60,1e4);mouse.d=1;go(50);mouse.d=0;go(12);ok(near.y<y0-66&&far.hp==1e4,'whoever stands at the muzzle is pushed away');}
fresh(RAIL);{const z=Z(6,x0+200,y0-8);if(z.mbo||ZT[6].boss){z.hp=z.mh=1e5}const h=z.hp;mouse.d=1;go(50);mouse.d=0;go(3);ok(z.hp<h&&Math.abs(z.x-x0-200)<12,'somebody big is hit and stands like a rock')}
fresh(RAIL);{const L=[120,220,320,430].map(d=>Z(0,x0+d,y0-8+d*.07,50));const m=muzzle(),b=arsLineUp(m,P.a);ok(Math.abs(b-Math.atan2(.07*320,320))<.03,'with a stick or a thumb the line finds the most of them within '+ARSN.rail.help+' degrees');ok(arsLineUp(m,1.5)==1.5,'and does not turn round for them');ARSN.rail.help=0;ok(arsLineUp(m,P.a)==P.a,'0: no help');ARSN.rail.help=6}
// ---------- Return to Sender ----------
fresh(MACE);{const a=Z(0,x0+150,y0-10,1e4),b=Z(0,x0+300,y0-10,1e4),am=JSON.stringify(P.am);mouse.d=1;go(9);mouse.d=0;ok(P.ars.mc&&amTxt(P,MACE)=='MAILED'&&amTxt(P,0)!='MAILED','Return to Sender: thrown, nothing in his hands ("MAILED")');
 let h1=0;go(300,()=>{if(P.ars.mc&&P.ars.mc.ph==0){h1=[a.hp,b.hp]}return P.ars.mc?0:1});ok(h1[0]<1e4&&h1[1]<1e4&&a.hp<h1[0]&&b.hp<h1[1],'it breaks both on the way out and both on the way back ('+(1e4-a.hp).toFixed(0)+')');ok(!P.ars.mc&&amTxt(P,MACE)=='∞'&&JSON.stringify(P.am)==am,'back in his hand; no ammunition is ever used');}
fresh(MACE);{mouse.d=1;go(9);mouse.d=0;const M=P.ars.mc;keys.s=true;let v=0;const y1=P.y;go(30);v=(P.y-y1)/30*60;go(300,()=>P.ars.mc?0:1);keys.s=false;ok(P.y>y0+80&&!P.ars.mc&&Math.hypot(M.x-P.x,M.y-P.y)<30,'it comes back to where he is by then');
 const y2=P.y;keys.s=true;go(30);keys.s=false;ok(v>(P.y-y2)*2*1.15,'while it is away he runs ('+v.toFixed(0)+' px/s, else '+((P.y-y2)*2).toFixed(0)+')')}
{const T_=l=>{fresh(MACE);wpA(S.ac)[MACE].l=l;mouse.d=1;go(9);mouse.d=0;const t=go(400,()=>P.ars.mc?0:1);return t},a=T_(1),b=T_(20);wpA(S.ac)[MACE].l=1;ok(b<a&&b>a*.75,'at gun level 20 it is back sooner ('+(a/60).toFixed(2)+' s, then '+(b/60).toFixed(2)+')')}
// caught at the right moment, too soon, not at all
{const play=w=>{fresh(MACE);const z=Z(0,x0+150,y0-10,1e6);mouse.d=1;go(9);mouse.d=0;let n=0,h=z.hp;go(400,()=>{const M=P.ars.mc;if(!M)return 1;if(M.n)return 1;if(M.ph==1&&arsEta(M)<w&&!n){mouse.d=1;n=1}else mouse.d=0});mouse.d=0;return[P.ars.mc&&P.ars.mc.n||0,z]};
 const g=play(ARSN.mace.win*.6)[0],s=play(ARSN.mace.win*2.2)[0],no=play(-1)[0];ok(g==1,'a press just before it is in his hand: it flies on at once (×2)');ok(s==0,'a press too soon does not count');ok(no==0,'no press: it stays in his hand');
 const [n,z]=play(ARSN.mace.win*.6),h=z.hp;go(60,()=>z.hp<h?1:0);ok(Math.abs((h-z.hp)/(WP[MACE].d*(1+ARSN.mace.dn))-1)<.6&&h-z.hp>WP[MACE].d*1.1,'and hits harder ('+(h-z.hp).toFixed(1)+', first '+WP[MACE].d+')')}
fresh(MACE);{WL=[[x0+200,y0-200,40,400,0]];const b=Z(0,x0+320,y0-10,1e4);mouse.d=1;go(9);mouse.d=0;let mx=0;go(300,()=>{const M=P.ars.mc;if(!M)return 1;mx=Math.max(mx,M.x)});ok(mx<x0+204&&b.hp==1e4&&!P.ars.mc,'a wall turns it round')}
fresh(MACE);{const d={x:x0+150,y:y0,k:'hp',l:9,mine:1};DR.push(d);mouse.d=1;go(9);mouse.d=0;go(300,()=>P.ars.mc?0:1);go(3);ok(!DR.includes(d)||Math.hypot(d.x-P.x,d.y-P.y)<40,'it brings along what lies on its way')}
fresh(MACE);{const z=Z(0,x0+44,y0,1e4);mouse.d=1;go(8);const sw=!!P.ars.sw,no=!P.ars.mc;go(14);mouse.d=0;ok(sw&&no&&z.hp==1e4-ARSN.mace.sd&&z.x>x0+90,'somebody close by is hit with it instead, and flies ('+(z.x-x0-44).toFixed(0)+' px)');go(30)}
fresh(MACE);{mouse.d=1;go(9);mouse.d=0;ok(!!P.ars.mc,'(thrown)');ckClear();ok(!P.ars.mc&&!ARSMC.length,'a new wave: it is in his hand');mouse.d=1;go(12);mouse.d=0;P.cur=0;go(300,()=>P.ars.mc?0:1);ok(!P.ars.mc,'with another gun in hand it comes back all the same');P.cur=MACE;go(4);mouse.d=1;go(18);mouse.d=0;amRel(P);ok(P.ars.mc&&P.ars.mc.ph==1,'the reload key calls it back');go(200)}
// ---------- Cold Case ----------
fresh(COLD);{const z=Z(0,x0+90,y0-6),am=P.mg[COLD];mouse.d=1;let t=0;t=go(200,()=>z.ice>0?1:0);ok(z.ice>0&&z.hp>0&&t/60>ARSN.cold.fz*.8&&t/60<ARSN.cold.fz*2.4,'Cold Case: a Walker is ice after '+(t/60).toFixed(2)+' s, and alive');mouse.d=0;z.spm=1;const zx=z.x,zy=z.y;P.x=x0-200;go(30);ok(z.x==zx&&z.y==zy&&P.mg[COLD]<am,'he stands still');
 P.x=x0;go(1);const k0=kills;P.cur=0;P.a=0;arsDeal(P,COLD,z,1,60,0);ok(!(z.hp>0)&&ARSSD.length>3&&kills==k0+1,'the next hit breaks him into splinters, and he counts');}
fresh(COLD);{const T_=l=>{fresh(COLD);wpA(S.ac)[COLD].l=l;const z=Z(2,x0+90,y0-6);mouse.d=1;const t=go(400,()=>z.ice>0?1:0);mouse.d=0;return t},a=T_(1),b=T_(20);wpA(S.ac)[COLD].l=1;ok(b<a*.9&&b>a*.7,'at gun level 20 it freezes sooner ('+(a/60).toFixed(2)+' s, then '+(b/60).toFixed(2)+')');fresh(COLD);const L=[0,1,2,3].map(i=>Z(0,x0+90+i*34,y0-6)),W=Z(0,x0+90,y0+160);for(const z of L)arsFreeze(z,P,.01,COLD);go(3);arsDeal(P,COLD,L[0],1,60,0);go(40);ok(L.every(z=>!(z.hp>0)),'one breaks the next: a chain');ok(W.hp>0&&!(W.ich>0),'as far as the splinters reach')}
fresh(COLD);{const z=Z(0,x0+90,y0-6);z.hp=z.m0=2;mouse.d=1;go(60,()=>z.ice>0?1:0);mouse.d=0;ok(z.ice>0&&z.hp>0,'nobody dies of the cold before he is ice');arsThaw(z);ok(!(z.ice>0)&&!z.gz&&z.ich>.4,'he thaws, still cold');}
fresh(COLD);{fr.push({x:x0+80,y:y0,l:9,r:20});ep.push({x:x0+100,y:y0-6,vx:0,vy:0,l:5,k:3,d:1});P.bn=2;mouse.d=1;go(4);mouse.d=0;ok(!fr.some(q=>q.l>0)&&!ep.some(e=>e.k==3&&e.l>0)&&!(P.bn>0),'fire on the floor, a ball of fire in the air and the flames on himself go out');}
fresh(COLD);{const g=Z(17,x0+90,y0-6,50);let c=0;const q=Z(0,x0+90,y0+20,1e4);q.cold=(k,p)=>{c+=k;ok_=p===P};let ok_=0;mouse.d=1;go(60);mouse.d=0;ok(!(g.ich>0)&&!(g.ice>0),'a ghost feels no cold');ok(c>.4&&c<1.4&&!(q.ice>0)&&!(q.ich>0),'who has a z.cold of his own is told ('+c.toFixed(2)+' s of it), and does the rest himself')}
fresh(COLD);{const z=Z(0,x0+90,y0-6);arsFrost(z.x,z.y+14,30);ok(arsFrostAt(z.x,z.y+14)&&!arsFrostAt(z.x+200,z.y),'arsFrostAt: where the floor is white');const mv=()=>{z._ix=z.x;z._iy=z.y;const x1=z.x;z.x-=2;arsColdUpd(.001);return x1-z.x};const a=mv();ARSFR=[];const b=mv();z.ich=1;z.icd=9;const c=mv();ok(Math.abs(a-2*ARSN.cold.frS)<.01&&b==2&&Math.abs(c-2*(1-ARSN.cold.sl))<.01,'zombies are slower on it, and slower still when they are cold through ('+[b,a,c].map(v=>v.toFixed(2)).join(', ')+' px a step)')}
{const fall=(t,ice)=>{fresh(COLD);rg=[];const z=Z(t,x0+160,y0);if(ice)arsFreeze(z,P,.01,COLD);go(2);let bo=0;const b0=boom;boom=function(){bo++;return b0.apply(this,arguments)};if(ice)arsDeal(P,COLD,z,1,60,0);else{KG=0;hurt(z,1e6,0,0)}const gas=rg.some(r=>r.r==62);boom=b0;go(6);return[zs.filter(q=>q.t==5).length,gas,bo,z.hp<=0]};const S_=fall(4,0),S2=fall(4,1),T1=fall(10,0),T2=fall(10,1),E1=fall(18,0),E2=fall(18,1);ok(S_[0]==3&&S2[0]==0&&S2[3],'a Splitter that breaks as ice does not split');ok(T1[1]&&!T2[1]&&T2[3],'a Toxic leaves no gas');ok(E1[2]==1&&E2[2]==0&&E2[3],'an Exploder does not go off')}
// ---------- Power Trip ----------
fresh(ARC);{const L=[0,1,2,3,4,5].map(i=>Z(0,x0+90+i*50,y0-6+(i%2)*20,1e5));mouse.d=1;go(6);ok(L.filter(z=>z.hp<1e5).length==2,'Power Trip: it jumps to two at first');go(130);const n=L.filter(z=>z.hp<1e5).length;ok(n==6&&L.every((z,i)=>!i||z.hp>=L[i-1].hp),'to more and more the longer he holds it, each a little weaker');const h=P.ars.heat;ok(h>.5&&h<1,'the gun warms up ('+h.toFixed(2)+')');mouse.d=0;go(170);ok(!(P.ars.heat>0)&&!P.ars.dead,'and cools down when he lets go')}
fresh(ARC);{const z=Z(0,x0+70,y0-6,1e5);mouse.d=1;go(400,()=>P.ars.dead>0?1:0);const x1=z.x,h1=z.hp;ok(P.ars.dead>0&&P.ars.hair>0&&ARSRG.length==1,'too long: it bursts, and his hair stands on end');go(20);ok(z.x>x1+25,'everybody round him is thrown back');go(60);ok(z.hp==h1,'the gun is dead');mouse.d=0;go(60*ARSN.arc.dead);mouse.d=1;z.x=x0+90;z.y=y0-6;go(8);ok(z.hp<h1,'for '+ARSN.arc.dead+' seconds');mouse.d=0}
fresh(ARC);{const a=Z(0,x0+90,y0-6,1e5),b=Z(0,x0+90+ARSN.arc.J+60,y0-6,1e5);mouse.d=1;go(80);ok(a.hp<1e5&&b.hp==1e5,'it cannot jump farther than ARSN.arc.J');mouse.d=0}
// the shared firing line never fires one of them
{let n=0;for(const g of L4){fresh(g);const i0=inp;inp=()=>({mx:0,my:0,fire:true});go(20);inp=i0;n+=bs.length}ok(!n,'whatever says fire to the shared firing line: no ordinary bullet leaves one of them')}
{const i0=inp;for(const g of L4){fresh(g);MSE.on=0;const z=Z(0,x0+110,y0-8,g==COLD?0:5);inp=p=>({mx:0,my:0,fire:true});let b=0;for(let i=0;i<600&&z.hp>0;i++){keep();P.a=0;tick(1);if(P.ars&&P.ars.dead>0)b=1}ok(!(z.hp>0)&&!b,'and a simulated player that only holds the trigger can use the '+WP[g].n)}inp=i0}
ok(!ERRS.length&&!arsSaid.size,'no error on the way '+ERRS.slice(0,2).join(' ')+[...arsSaid].join(' '));
// ================= part 3: levels, bosses, balance, editor, test area, simulated players =================
// kills and camos are those of the gun that did it, whatever he holds by then
{const D={[RAIL]:[z=>{mouse.d=1;go(50);mouse.d=0;go(3)}],[MACE]:[z=>{mouse.d=1;go(8);mouse.d=0;P.cur=0;go(60)}],[COLD]:[z=>{mouse.d=1;go(200,()=>z.hp>0?0:1);mouse.d=0}],[ARC]:[z=>{mouse.d=1;go(60);mouse.d=0}]};
 for(const g of L4){fresh(g);const w=wpA(S.ac)[g],k=w.k,o=wpA(S.ac)[0].k,z=Z(0,x0+120,y0-8,g==COLD?0:3);D[g][0](z);ok(!(z.hp>0)&&wpA(S.ac)[g].k==k+1&&wpA(S.ac)[0].k==o,WP[g].n+': the kill counts for it (levels, camos)')}}
// mini-bosses: cold makes the armour brittle for a while and gives it back; the line takes little notice of armour; the mace springs off and does not hit twice
{fresh(COLD);const T=MBA.jug.tiers[1].t,z=mbMake(T,x0+120,y0,{wave:20,role:'dedicated'});zs.push(z);z.hp=z.mh=1e7;const a0=mbArmor(z.mbo),pin=()=>{z.x=x0+120;z.y=y0;z.kx=z.ky=0};let t=0;mouse.d=1;t=go(600,()=>{pin();P.mg[COLD]=80;return z.brt>0?1:0});mouse.d=0;const a1=mbArmor(z.mbo);
 ok(a0>.2&&!(z.ice>0)&&z.brt>0&&a1<a0*.5,'a mini-boss never freezes: after '+(t/60).toFixed(1)+' s of cold its armour is brittle ('+a0.toFixed(2)+' to '+a1.toFixed(2)+')');const h=z.hp;KG=0;hurt(z,10,0,0);const d1=h-z.hp;go(Math.ceil(60*ARSN.cold.brT)+30,pin);const h2=z.hp;KG=0;hurt(z,10,0,0);ok(!(z.brt>0)&&Math.abs(mbArmor(z.mbo)-a0)<.02&&d1>(h2-z.hp)*1.5,'for '+ARSN.cold.brT+' s everything hurts it more, then its armour is as it was');
 P.cur=RAIL;P.rl=0;P.mg[RAIL]=1;P.cds[RAIL]=0;z.mbo.grd=null;const h3=z.hp;mouse.d=1;go(50,pin);mouse.d=0;go(3,pin);const took=h3-z.hp,want=WP[RAIL].d;ok(took>want*(1-a0)*1.15&&took<want*1.01,'the line goes through most of that armour ('+took.toFixed(0)+' of '+want+', a bullet '+(want*(1-a0)).toFixed(0)+')');
 P.cur=MACE;const H=[];{const d0=arsMaceHit;arsMaceHit=function(M,q){H.push([M.ph,q===z]);return d0.apply(this,arguments)};mouse.d=1;go(9,pin);mouse.d=0;let mh=0;go(300,()=>{pin();const M=P.ars.mc;if(!M)return 1;mh=Math.max(mh,M.h)});arsMaceHit=d0;ok(H.length==1&&H[0][0]==0&&mh>30,'the mace springs up off it ('+mh.toFixed(0)+' px) and hits it once for a throw')}}
// survivors as bosses get only a little slower; Kirk, Gill and the like not at all
{fresh(COLD);const z=mk(15,x0+100,y0);z.hp=z.mh=1e6;zs.push(z);arsChill(z,9,P,COLD);ok(z.ich==1&&!(z.ice>0)&&!(z.brt>0),'a survivor never freezes');for(const f of ['krk','sea','gil','jnf']){const q=mk(15,x0,y0);q[f]=1;arsChill(q,9,P,COLD);if(q.ich>0)ok(0,f+' feels cold')}ok(1,'Kirk, the thing in the sea, Gill and Jones feel none')}
{const ray=g=>{fresh(g);const z=Object.assign(mk(15,x0+140,y0-8),{ci:9,tr:[],ph:2,h2:1,bn:'RAY',q:0,gp:1});z.hp=z.mh=1e5;z.fa=Math.PI;z.sh=9;zs.push(z);const pin=()=>{z.x=x0+140;z.y=y0-8;z.fa=Math.PI;z.sh=9;z.iv=0;z.ab=z.cd=z.ab2=9};mouse.d=1;go(g==RAIL?50:20,pin);mouse.d=0;go(g==RAIL?3:30,pin);return 1e5-z.hp};ok(ray(RAIL)>0&&ray(MACE)==0,'Officer Ray behind his riot shield: the line goes through it, the mace rings off')}
// ---------- numbers ----------
{balInit();const L=[];for(const k in ARSN)for(const f in ARSN[k])if(!ARSNL[k]||!ARSNL[k][1].some(q=>q[0]==f))L.push(k+'.'+f);ok(!L.length,'every number of ARSN has a line in Game Balance '+L.join(' '));const R=BALR.filter(r=>r.g=='ars');ok(R.length>70&&R.every(r=>r.o[r.f]===BALD[r.id]&&(r.op||r.mn<=r.o[r.f]&&r.o[r.f]<=r.mx)),'and stands within its range as it is ('+R.length+' lines)');ok(BALG.some(g=>g[0]=='ars'),'in a tab of its own');
 const id=R.find(r=>r.o===ARSN.rail&&r.f=='ch').id,v=ARSN.rail.ch;ok(!!BALM[id]&&BALM[id].o===ARSN.rail,'(the charge has the id '+id+')');ok(['rail','mace','cold','arc'].every(k=>MBG.stg[k]>0&&ZLIMP[k]&&ZLIMP[k].slide===0),'each has a fall and a stagger of its own')}
// ---------- a weapon made from one of them in the Weapon Editor is an ordinary weapon that shoots like it ----------
{const i=wxAdd(RAIL);wxPut(i,{n:'My Rail',tr:2,cost:900});ok(i==23&&!arsIs(i)&&arsK(i)=='rail'&&bpTier(i)==2&&!arsHid({bp:[]},i),'a weapon made from one of them: not secret, has a price and a section, shoots like it');
 fresh(i);const z=Z(0,x0+150,y0-8,50);mouse.d=1;go(50);mouse.d=0;go(3);ok(z.hp<=0,'(it does)');WP.length=23;for(const a of [AMT,MAG,RLT,FSN,RLS])a.length=23;delete WXNEW[i];delete MZ[i];delete FS[i];SHG.forEach(g=>{g[1]=g[1].filter(q=>q!=i)});for(const c in PS)if(PS[c]&&PS[c].gun)PS[c].gun.length=23;S.ac.wp=null;wpA(S.ac)}
{bare();const n=()=>weLibList().filter(x=>x.n=='???').length,a=n();S.ac.bp=[21];const L=weLibList();ok(a==4&&n()==3&&L.some(x=>x.key=='wpn:g21'&&x.n=='Cold Case')&&!L.some(x=>x.key=='wpn:g19'),'the Weapon Editor shows four ???, and opens one once it is found');}
// ---------- the Workshop's open test area: G passes over what is not found ----------
{bare();const T0=TRX;TRX={ws:{},ac:JSON.stringify({bp:[20]})};fresh(0);const seen=new Set();P.own=WP.map((_,i)=>i);for(let k=0;k<30;k++){trKeys({key:'g',shiftKey:false});seen.add(P.cur)}ok(seen.has(20)&&!seen.has(19)&&!seen.has(21)&&!seen.has(22)&&seen.has(18)&&seen.has(0),'G shows the ones he has found and passes over the others');TRX=T0}
// ---------- simulated players ----------
{S.ac.bp=[19,20,21,22];const i0=inp;for(const g of L4){fresh(g);MSE.on=0;const L=[0,1,2,3].map(i=>Z(i==3?2:0,x0+110+i*30,y0-8));inp=p=>{const z=L.find(q=>q.hp>0);if(z)p.a=Math.atan2(z.y-p.y,z.x-p.x);return{mx:0,my:0,fire:!!z}};arsBot({miss:0});let n=0;for(;n<1500&&L.some(z=>z.hp>0);n++){keep();tick(1)}inp=i0;ok(L.every(z=>!(z.hp>0)),'a simulated player clears four with the '+WP[g].n+' ('+(n/60).toFixed(1)+' s)')}}
// ---------- two at one screen ----------
{S.ac.bp=[];S.ac.un=[0,1];setGM('f');mapId=0;const G=n=>({name:n,xp:0,lv:1,sp:0,sk:{},pts:0,un:[0,2,3],cp:9,bp:[],bl:1,bpv:1});S.prof=[G('Two')];LBY={s:[{inp:'km',ac:S.ac,ci:0,v:0,rdy:1},{inp:0,ac:S.prof[0],ci:1,v:1,rdy:1}]};startMP();const A=PL[0],B=PL[1];const r=arsFound(B,ARC);ok(MPn==2&&r.fresh==2&&S.ac.bp.includes(ARC)&&B.ac.bp.includes(ARC)&&B.own.includes(ARC)&&!A.own.includes(ARC),'two players: in the hands of who took it, for good for both');
 const i0=inp;inp=arsInpW(p=>({mx:0,my:0,fire:p===B}));zs=[];toSp=1;spT=1e9;for(let i=0;i<30;i++)tick(1);ok(B.ars&&B.ars.heat>0&&!(A.ars&&A.ars.heat>0),'each has his own trigger');inp=i0;MPn=0;LBY=null;S.prof=[]}
ok(!ERRS.length&&!arsSaid.size,'no error on the way '+ERRS.slice(0,2).join(' ')+[...arsSaid].join(' '));
}
`, { search: '' });
process.exit(errs.length ? 1 : 0);
