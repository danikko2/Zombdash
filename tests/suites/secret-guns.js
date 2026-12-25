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
`, { search: '' });
process.exit(errs.length ? 1 : 0);
