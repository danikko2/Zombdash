// The four guns of the secret base (weapons/secret.js, secret-2.js, secret-3.js): Final Notice, Return to Sender, Cold Case,
// Power Trip. Part 1: finding and keeping (nothing else gives them away; saves and codes carry them; what the lists show
// before and after). Part 2: each gun's own behaviour. Part 3: looks, sounds, balance, test room, split screen.
const H = require('../../tools/lib/headless');
const errs = H.runSuite(`
boot();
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
// ---------- Return to Sender ----------
fresh(MACE);{const a=Z(0,x0+150,y0-10,1e4),b=Z(0,x0+300,y0-10,1e4),am=JSON.stringify(P.am);mouse.d=1;go(9);mouse.d=0;ok(P.ars.mc&&amTxt(P,MACE)=='IN THE POST'&&amTxt(P,0)!='IN THE POST','Return to Sender: thrown, nothing in his hands ("IN THE POST")');
 let h1=0;go(300,()=>{if(P.ars.mc&&P.ars.mc.ph==0){h1=[a.hp,b.hp]}return P.ars.mc?0:1});ok(h1[0]<1e4&&h1[1]<1e4&&a.hp<h1[0]&&b.hp<h1[1],'it breaks both on the way out and both on the way back ('+(1e4-a.hp).toFixed(0)+')');ok(!P.ars.mc&&amTxt(P,MACE)=='∞'&&JSON.stringify(P.am)==am,'back in his hand; no ammunition is ever used');}
fresh(MACE);{mouse.d=1;go(9);mouse.d=0;const M=P.ars.mc;keys.s=true;let v=0;const y1=P.y;go(30);v=(P.y-y1)/30*60;go(300,()=>P.ars.mc?0:1);keys.s=false;ok(P.y>y0+80&&!P.ars.mc&&Math.hypot(M.x-P.x,M.y-P.y)<30,'it comes back to where he is by then');
 const y2=P.y;keys.s=true;go(30);keys.s=false;ok(v>(P.y-y2)*2*1.15,'while it is away he runs ('+v.toFixed(0)+' px/s, else '+((P.y-y2)*2).toFixed(0)+')')}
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
fresh(COLD);{const L=[0,1,2,3].map(i=>Z(0,x0+90+i*34,y0-6)),W=Z(0,x0+90,y0+160);for(const z of L)arsFreeze(z,P,.01,COLD);go(3);arsDeal(P,COLD,L[0],1,60,0);go(40);ok(L.every(z=>!(z.hp>0)),'one breaks the next: a chain');ok(W.hp>0&&!(W.ich>0),'as far as the splinters reach')}
fresh(COLD);{const z=Z(0,x0+90,y0-6);z.hp=z.m0=2;mouse.d=1;go(60,()=>z.ice>0?1:0);mouse.d=0;ok(z.ice>0&&z.hp>0,'nobody dies of the cold before he is ice');arsThaw(z);ok(!(z.ice>0)&&!z.gz&&z.ich>.4,'he thaws, still cold');}
fresh(COLD);{fr.push({x:x0+80,y:y0,l:9,r:20});ep.push({x:x0+100,y:y0-6,vx:0,vy:0,l:5,k:3,d:1});P.bn=2;mouse.d=1;go(4);mouse.d=0;ok(!fr.some(q=>q.l>0)&&!ep.some(e=>e.k==3&&e.l>0)&&!(P.bn>0),'fire on the floor, a ball of fire in the air and the flames on himself go out');}
fresh(COLD);{const g=Z(17,x0+90,y0-6,50);let c=0;const q=Z(0,x0+90,y0+20,1e4);q.cold=(k,p)=>{c+=k;ok_=p===P};let ok_=0;mouse.d=1;go(60);mouse.d=0;ok(!(g.ich>0)&&!(g.ice>0),'a ghost feels no cold');ok(c>.4&&c<1.4&&!(q.ice>0)&&!(q.ich>0),'who has a z.cold of his own is told ('+c.toFixed(2)+' s of it), and does the rest himself')}
fresh(COLD);{const z=Z(0,x0+90,y0-6);arsFrost(z.x,z.y+14,30);ok(arsFrostAt(z.x,z.y+14)&&!arsFrostAt(z.x+200,z.y),'arsFrostAt: where the floor is white');z.spm=1;const go1=()=>{const d0=Math.hypot(z.x-P.x,z.y-P.y);go(20);return d0-Math.hypot(z.x-P.x,z.y-P.y)};const a=go1();ARSFR=[];z.x=x0+90;z.y=y0-6;const b=go1();ok(a>0&&a<b*.95,'zombies are slower on it ('+a.toFixed(1)+' and '+b.toFixed(1)+' px)')}
// ---------- Power Trip ----------
fresh(ARC);{const L=[0,1,2,3,4,5].map(i=>Z(0,x0+90+i*50,y0-6+(i%2)*20,1e5));mouse.d=1;go(6);ok(L.filter(z=>z.hp<1e5).length==2,'Power Trip: it jumps to two at first');go(130);const n=L.filter(z=>z.hp<1e5).length;ok(n==6&&L.every((z,i)=>!i||z.hp>=L[i-1].hp),'to more and more the longer he holds it, each a little weaker');const h=P.ars.heat;ok(h>.5&&h<1,'the gun warms up ('+h.toFixed(2)+')');mouse.d=0;go(170);ok(!(P.ars.heat>0)&&!P.ars.dead,'and cools down when he lets go')}
fresh(ARC);{const z=Z(0,x0+70,y0-6,1e5);mouse.d=1;go(400,()=>P.ars.dead>0?1:0);const x1=z.x,h1=z.hp;ok(P.ars.dead>0&&P.ars.hair>0&&ARSRG.length==1,'too long: it bursts, and his hair stands on end');go(20);ok(z.x>x1+25,'everybody round him is thrown back');go(60);ok(z.hp==h1,'the gun is dead');mouse.d=0;go(60*ARSN.arc.dead);mouse.d=1;z.x=x0+90;z.y=y0-6;go(8);ok(z.hp<h1,'for '+ARSN.arc.dead+' seconds');mouse.d=0}
fresh(ARC);{const a=Z(0,x0+90,y0-6,1e5),b=Z(0,x0+90+ARSN.arc.J+60,y0-6,1e5);mouse.d=1;go(80);ok(a.hp<1e5&&b.hp==1e5,'it cannot jump farther than ARSN.arc.J');mouse.d=0}
// the shared firing line never fires one of them
{let n=0;for(const g of L4){fresh(g);const i0=inp;inp=()=>({mx:0,my:0,fire:true});go(20);inp=i0;n+=bs.length}ok(!n,'whatever says fire to the shared firing line: no ordinary bullet leaves one of them')}
ok(!ERRS.length,'no error on the way '+ERRS.slice(0,2).join(' '));
}
`, { search: '' });
process.exit(errs.length ? 1 : 0);
