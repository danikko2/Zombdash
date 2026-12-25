// The survivor roster and select screens (src/js/ui/roster.js): Campaign shows the ten starting survivors and nothing else,
// Free Play the whole roster with recruits behind silhouettes until their boss is beaten; portraits; the split-screen lobby;
// recruits and progress survive a restart. Written with runSuite (see dev-tools.js).
const path = require('path'), fs = require('fs');
const H = require('../../tools/lib/headless'), PNG = require('../../tools/lib/png');
const ROOT = H.ROOT, html = process.argv[2] || path.join(ROOT, 'index.html');
const pre = [];
const pass = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) pre.push(m) };

// ----- the portrait files -----
{
  const dir = path.join(ROOT, 'src', 'assets', 'portraits'), files = fs.readdirSync(dir).filter(f => /\.png$/.test(f));
  pass(files.length >= 7, 'portraits are in src/assets/portraits (' + files.length + ')');
  const bad = files.filter(f => { const im = PNG.read(path.join(dir, f)); return im.w != 384 || Math.abs(im.h - 388) > 6 });
  pass(bad.length == 0, 'every portrait is 384 px wide and the same shape' + (bad.length ? ' (not: ' + bad.join(', ') + ')' : ''));
  const big = files.filter(f => fs.statSync(path.join(dir, f)).size > 120 * 1024);
  pass(big.length == 0, 'every portrait is under 120 KB' + (big.length ? ' (not: ' + big.join(', ') + ')' : ''));
  global.__portFiles = files.map(f => f.replace(/\.png$/, ''));
}

// ----- first run: a new player -----
const errs = H.runSuite(`
boot();
{const hx=()=>ui.innerHTML,tiles=()=>(hx().match(/class="rst /g)||[]).length,START=['Dave','Rebecca','Darren','Sora','Jack','Cassie','John','Heather','Bret','Leah'];
const recruits=CH.map((c,i)=>i).filter(i=>!rsStart(i)),secret=i=>[CH[i].n.toUpperCase(),CHD[i],SPK[i].n].filter(Boolean);
const txt=()=>hx().replace(/<[^>]*>/g,' ').toUpperCase(),shows=(i)=>new RegExp('\\b'+CH[i].n.toUpperCase().replace('.','\\.')+'\\b').test(txt())||[CHD[i],SPK[i].n].filter(Boolean).some(t=>txt().includes(String(t).toUpperCase()));const which=()=>recruits.filter(shows).map(i=>CH[i].n).join(',');
// the roster
ok(JSON.stringify(RSTART.map(e=>e.n))==JSON.stringify(START),'the ten starting survivors, in order');
ok(rsAll().length==10+recruits.length&&rsAll().slice(0,10).every(e=>e.st)&&rsAll().slice(10).every(e=>!e.st),'the roster: the ten starters first, then every other survivor ('+rsAll().length+')');
ok(rsAll().slice(10).map(e=>e.ci).join()==recruits.join(),'recruits follow in the survivor table order');
ok(CH[7].n=='Kirk'&&CH[28].n=='John'&&rsAll()[6].n=='John'&&rsAll()[6].ci==28,'the old John is Kirk; the starter John is survivor 28');
// nothing about a survivor changed but that name
ok(JSON.stringify(CH.map(c=>c.n))==JSON.stringify(['Dave','Robot','Bill','Susie','Tim','Charles','Steve','Kirk','Hank','Officer Ray','Abigail','Horseman','Rusty','Scoops','Chief Mac','Penny','The Mayor','Ken','Buck','Dr. Watts','Rebecca','Leah','Bret','Cassie','Darren','Jack','Sora','Heather','John','George','Farmer Jones','Petra','Doug']),'the survivor table: same thirty-three, same order');
ok(JSON.stringify(CH.map(c=>[c.hp,c.sp,c.w]))=='[[5,1.15,0],[8,0.8,0],[6,1,2],[3,1.4,1],[9,0.75,2],[10,0.85,2],[4,1.3,1],[6,1.2,1],[6,1.1,0],[7,1.05,2],[3,1.35,0],[7,1,2],[6,1.05,1],[6,1.05,1],[7,1,2],[5,1.25,0],[7,1,2],[8,0.9,2],[6,1.2,1],[6,1.1,1],[4,1.25,0],[6,1.05,0],[7,1,0],[5,1.2,0],[6,1.1,0],[4,1.2,0],[5,1.15,0],[6,1.1,0],[5,1.2,0],[5,1.1,0],[6,1,2],[7,0.95,2],[8,0.9,2]]','health, speed and starting gun of every survivor are unchanged '+JSON.stringify(CH.map(c=>[c.hp,c.sp,c.w])));
ok(JSON.stringify(UNM)=='{"1":1,"2":0,"3":3,"4":2,"5":7,"6":6,"7":5,"8":4,"9":8,"10":9,"11":10,"12":11,"13":12,"14":13,"15":14,"16":15,"17":16,"18":17,"19":18,"29":21,"30":22,"31":24,"32":25}','every recruit is still found on the same map');
ok(JSON.stringify(CRCYC)=='{"0":54,"1":75,"2":70,"3":98,"4":72,"5":84,"6":84,"7":84,"8":84,"9":84,"10":84,"11":84,"12":84,"13":84,"14":84,"15":98,"16":66,"17":84,"18":84,"19":84,"20":84,"21":98,"22":84,"23":98,"24":54,"25":84,"26":84,"27":84,"28":98,"29":78,"30":78,"31":78,"32":78}','the walk speeds the director set are unchanged');
// a new player
ok(S.ac.csel===0,'a new account has not picked a campaign survivor yet');S.ac.un=[0];
ok(rsList(S.ac,'c').join()=='0,20,24,26,25,23,28,27,22,21'&&rsList(S.ac,'f').join()=='0,20,24,26,25,23,28,27,22,21','a new player can play all ten starters: Dave, Rebecca, Darren, Sora, Jack, Cassie, John, Heather, Bret and Leah (the starters still to come are not pickable)');
ok(rsCan(S.ac,0,'c')&&rsCan(S.ac,0,'f')&&!rsCan(S.ac,2,'c')&&!rsCan(S.ac,2,'f'),'Dave is free in both game types; Bill is not');
// Campaign: the ten starters and nothing else
setGM('c');mapId=0;survs();
ok(UIS=='surv'&&tiles()==10,'Campaign picker shows exactly ten survivors ('+tiles()+')');
ok(rsShow('c').map(e=>e.n).join()==START.join()&&START.filter(n=>n!='Dave'&&n!='Rebecca'&&n!='Leah'&&n!='Bret'&&n!='Cassie'&&n!='Darren'&&n!='Jack'&&n!='Sora'&&n!='Heather'&&n!='John').every(n=>hx().includes(n.toUpperCase())),'they are the ten starting survivors');
ok(recruits.every(i=>!shows(i))&&!hx().includes('rpl')&&!hx().includes('RECRUITS ·'),'no other survivor shows in Campaign, not even as a locked tile');
ok(hx().includes('pt-dave')&&/onclick="rsPick\\(0\\);start\\(\\)"/.test(hx()),'Dave has his portrait and can start');
{const J6=RSTART[6].ci;delete RSTART[6].ci;viewSoon(6);ok(sel==0&&hx().includes('COMING SOON')&&hx().includes('JOHN')&&!/rsPick\\(/.test(hx()),'a starter who is not in the game yet (John\\'s slot emptied for the check) is a coming-soon slot nobody can pick');RSTART[6].ci=J6}
RSV=null;viewS(0);viewS.t=0;rsStep(1);ok(SV==20&&sel==20,'right steps to Rebecca');viewS.t=0;rsStep(-1);ok(SV==0&&RSV==null&&sel==0,'left and right walk the tiles on show');
// Free Play: the whole roster, recruits behind silhouettes
setGM('f');survs();
ok(tiles()==rsAll().length&&hx().includes('STARTING SURVIVORS · 10')&&hx().includes('RECRUITS · 0 OF '+recruits.length),'Free Play picker shows the whole roster: 10 starters, then '+recruits.length+' recruits ('+tiles()+' tiles)');
ok(hx().indexOf('STARTING SURVIVORS')<hx().indexOf('RECRUITS ·'),'the starters come first');
ok((hx().match(/rp rpl/g)||[]).length==recruits.length+0&&recruits.every(i=>!shows(i)),'every recruit not found yet is a silhouette: no name, description or perk');
ok(!/data-ch=(?!0\\b)/.test(hx()),'and no sprite of theirs is drawn');
viewS(2);ok(SV==2&&sel==0&&hx().includes('NOT RECRUITED YET')&&hx().includes('???')&&!shows(2)&&/GO TO DAVE/.test(hx())&&!/rsPick\\(2\\)/.test(hx()),'looking at a locked recruit: who they are stays hidden, only where to find them; they cannot start');
play();ok(UIS=='map'&&hx().includes('susv')&&hx().includes('DAVE')&&recruits.every(i=>!shows(i)),'the Free Play setup shows your survivor and no recruit '+which());
hubTab('surv');ok(recruits.every(i=>!shows(i))&&(hx().match(/rp rpl/g)||[]).length==recruits.length,'the Survivors tab hides them too');
mastery(2);ok(hx().includes('NOT RECRUITED YET')&&!shows(2),'and a locked one opened there');mastery(0);
// beating a survivor boss in the campaign recruits them, for Free Play only
setGM('c');S.dlc=1;mapId=0;sel=0;start();P.mx=10;P.hp=1e9;wave=19;zs=[];nq=[];toSp=0;nextWave();
{const b=zs.find(z=>z.ci==2);ok(!!b,'Bill is the wave 20 boss of Dave\\'s House');if(b){b.hp=1;hurt(b,99,0,0);tick(30);P.hp=1e9;tick(400)}}
ok(S.ac.un.includes(2),'beating Bill recruits him');
mode='menu';setGM('c');mapId=0;survs();ok(tiles()==10&&!shows(2)&&!rsCan(S.ac,2,'c'),'Campaign still shows only the ten starters');
viewS(2);ok(sel==0&&SV==0,'and Bill cannot be picked there');
setGM('f');survs();ok(hx().includes('pt-bill')&&hx().includes('RECRUITS · 1 OF '+recruits.length)&&(hx().match(/rp rpl/g)||[]).length==recruits.length-1,'Free Play now shows Bill with his portrait; the others stay hidden');
viewS(2);ok(sel==2&&hx().includes('BILL')&&/onclick="rsPick\\(2\\);play\\(\\)"/.test(hx())&&hx().includes('CHOOSE MAP'),'Bill can be picked in Free Play, and the button goes on to the map screen');
// each game type remembers its own pick
setGM('c');ok(sel==0,'switching to Campaign goes back to a starter');play();ok(hx().includes('DAVE')&&!hx().includes('BILL CHANGE'),'the campaign map shows Dave');
setGM('f');ok(sel==2,'back in Free Play, Bill is still the pick');
start();ok(mode=='play'&&P.ci==2&&P.mx==CH[2].hp&&P.cur==CH[2].w,'a Free Play run as Bill: his health and gun');mode='menu';
hubCampGo();ok(mode=='play'&&rsStart(P.ci),'the hub\\'s campaign button plays as a starter');mode='menu';
// the order of the screens (the director, Dec 13)
{const A=S.ac;A.csel=0;menu();hubCampGo();ok(mode=='menu'&&UIS=='surv'&&GMD=='c'&&hx().includes('WHO DO YOU WANT TO PLAY AS')&&tiles()==10,'the first campaign run opens the survivor menu (the ten starters)');
 ok(/onclick="rsPick\\(0\\);start\\(\\)"/.test(hx()),'its START starts the run');rsPick(0);start();ok(mode=='play'&&A.csel==1,'once picked, the choice is remembered');mode='menu';
 menu();hubCampGo();ok(mode=='play','the next campaign run starts straight away');mode='menu';
 A.csel=0;setGM('c');mapId=campFront();cMap();mapGo();ok(UIS=='surv'&&mode=='menu','the campaign map\\'s PLAY asks too on the first run');A.csel=1;
 menu();fpGo();ok(GMD=='f'&&UIS=='surv'&&hx().includes('Pick your survivor, then the map')&&tiles()==rsAll().length,'Free Play opens on the survivor menu, with the whole roster');
 ok(!/start\\(\\)/.test(hx())&&hx().includes('CHOOSE MAP'),'there the button leads on to the map screen, not into a run');
 rsPick(0);play();ok(UIS=='map'&&hx().includes('sustrip')&&hx().includes('ndif'),'then the map screen: map, difficulty, start wave');
 nxKey('escape');ok(UIS=='surv'&&GMD=='f','Esc on the map screen goes back to the survivor menu')}

// portraits and stand-ins
ok(JSON.stringify(Object.keys(PORT).sort())==JSON.stringify(['abigail','bill','bret','buck','cassie','charles','chiefmac','darren','dave','drwatts','hank','heather','horseman','jack','john','ken','kirk','leah','officerray','penny','rebecca','robot','rusty','scoops','sora','steve','susie','themayor','tim']),'the twenty-nine new portraits are in the game: '+Object.keys(PORT).join(', '));
ok(Object.values(PORT).every(u=>u.startsWith('data:image/png;base64,')),'each as a picture the page carries with it');
ok(Object.keys(PORT).every(k=>rsAll().some(e=>e.id==k)),'every portrait file is named after a survivor on the roster');
S.ac.un=[0,2,5,7,8,16];
{const a=rsPicOf(0,S.ac),b=(()=>{const P8=PORT.hank;delete PORT.hank;const h=rsPicOf(8,S.ac);PORT.hank=P8;return h})(),c=rsPicOf(1,S.ac),d=(()=>{const J6=RSTART[6].ci;delete RSTART[6].ci;const h=rsPic(rsAll()[6],S.ac);RSTART[6].ci=J6;return h})();
ok(a.includes('rp rpn pt-dave'),'Dave: the new portrait');ok(rsPicOf(16,S.ac).includes('pt-themayor'),'The Mayor: his (themayor.png)');
ok(b.includes('rp rpo')&&b.includes('data-ch=8')&&b.includes('HANK'),'a survivor with no new portrait (Hank, his taken away for the check: every survivor has one now): the old sprite in a matching frame, as a stand-in');ok(rsPicOf(8,S.ac).includes('pt-hank'),'Hank: his new portrait (hank.png)');ok(rsPicOf(7,S.ac).includes('pt-kirk'),'Kirk: his new portrait (kirk.png)');ok(rsPicOf(5,S.ac).includes('pt-charles'),'Charles: his new portrait (charles.png)');
ok(c.includes('rp rpl')&&c.includes('???')&&!c.toUpperCase().includes('ROBOT')&&!c.includes('data-ch'),'Robot, not recruited: a silhouette with a question mark, whatever portrait exists');
ok(d.includes('rp rps')&&d.includes('JOHN'),'a starter not in the game yet (John\\'s slot emptied): a coming-soon slot');
ok([a,b,c,d].every(h=>/^<i class="rp /.test(h)),'all four kinds are the same portrait box, so every tile has the same shape')}
// the split-screen lobby: up to four players, the same rules
S.ac.un=[0,2];setGM('f');lobby();joinL(10);joinL(11);joinL(12);rL();
ok(LBY.s.length==4,'four players in the lobby');
cycCh(LBY.s[1],1);rL();ok(LBY.s[1].ci==20,'a seat steps to the next starter (Rebecca)');cycCh(LBY.s[1],1);rL();ok(LBY.s[1].ci==24,'then Darren');cycCh(LBY.s[1],1);rL();ok(LBY.s[1].ci==26,'then Sora');cycCh(LBY.s[1],1);rL();ok(LBY.s[1].ci==25,'then Jack');cycCh(LBY.s[1],1);rL();ok(LBY.s[1].ci==23,'then Cassie');cycCh(LBY.s[1],1);rL();ok(LBY.s[1].ci==28,'then John');cycCh(LBY.s[1],1);rL();ok(LBY.s[1].ci==27,'then Heather');cycCh(LBY.s[1],1);rL();ok(LBY.s[1].ci==22,'then Bret');cycCh(LBY.s[1],1);rL();ok(LBY.s[1].ci==21,'then Leah');cycCh(LBY.s[1],1);rL();ok(LBY.s[1].ci==2,'in Free Play a seat can step to a recruit (Bill)');
ok(ui.innerHTML.includes('pt-bill')&&ui.innerHTML.includes('pt-dave'),'the lobby shows portraits');
lbMode('c');ok(LBY.s.every(s=>rsStart(s.ci)),'switching the lobby to Campaign puts every seat on a starter');
ok(new Set(LBY.s.map(s=>s.ci+':'+(s.v||0))).size==4,'four players on starters get four different looks');
cycCh(LBY.s[0],1);rL();cycCh(LBY.s[0],1);rL();ok(rsStart(LBY.s[0].ci),'and a Campaign seat only steps between starters');
mapId=0;startMP();ok(mode=='play'&&PL.length==4&&PL.every(p=>rsStart(p.ci)),'a four-player Campaign run starts, all on starters');mode='menu';MPn=0;
mode='lobby';lbMode('f');LBY.s[2].ci=0;cycCh(LBY.s[2],1);rL();cycCh(LBY.s[2],1);rL();cycCh(LBY.s[2],1);rL();cycCh(LBY.s[2],1);rL();cycCh(LBY.s[2],1);rL();cycCh(LBY.s[2],1);rL();cycCh(LBY.s[2],1);rL();cycCh(LBY.s[2],1);rL();cycCh(LBY.s[2],1);rL();cycCh(LBY.s[2],1);rL();startMP();ok(mode=='play'&&PL.length==4&&PL[2].ci==2,'a four-player Free Play run starts with Bill in seat 3');mode='menu';MPn=0;
// room to grow: a new starter needs a line in the survivor table and its number on the starter list
{const J6=RSTART[6].ci;delete RSTART[6].ci;ok(rsAll()[6].ci==null&&rsAll()[6].n=='John','a starter slot with no survivor yet stays in its place, coming soon');RSTART[6].ci=J6;
ok(rsCan({un:[0]},J6,'c')&&rsCan({un:[0]},J6,'f')&&rsAll()[6].ci==J6,'once its survivor is in the table (John) he is a free starter in both game types')}
// Rebecca (20): the first new starter
{ok(rsAll()[1].ci==20&&rsStart(20)&&rsCan({un:[0]},20,'c')&&rsCan({un:[0]},20,'f'),'Rebecca is a starter, free in both game types');
 ok(CH[20].hp==4&&CH[20].sp==1.25&&CH[20].w==0&&CH[20].hp<CH[0].hp&&CH[20].sp>CH[0].sp,'a pistol like Dave, a little less health, a little faster');
 ok(rsPicOf(20,S.ac).includes('pt-rebecca')&&!UNM[20],'her portrait; she is nobody\\'s boss');
 ok(CHD[20]&&SPK[20]&&TT[20].length==5&&SCH[20].length==5&&msA(S.ac).length==CH.length,'a description, a perk, titles and challenges');
 setGM('c');survs();ok(tiles()==10&&hx().includes('pt-rebecca'),'the campaign picker shows her portrait');viewS(20);ok(sel==20&&/rsPick\\(20\\);start/.test(hx()),'and she can start a campaign run');
 start();ok(mode=='play'&&P.ci==20&&P.mx==4&&P.cur==0&&!!CRDEF.rebecca,'a run as Rebecca: 4 health, the pistol (her new art: characters suite)');
 msA(P.ac)[20].l=3;P.sb=0;P.ar=0;P.shd=0;const d=arm(1);ok(d==1&&P.sb>1,'Hit and Run: a hit gives her a burst of speed');msA(P.ac)[20].l=1;P.sb=0;arm(1);ok(!(P.sb>0),'(only from mastery 3)');
 CRX=0;try{draw()}catch(e){ok(false,'old art: '+e)}CRX=1;ok(PS[20]===PS[0],'with old art (F8) she borrows Dave\\'s old sprite');mode='menu';sel=0;setGM('f')}
// Leah (21): the second new starter
{ok(rsAll()[9].ci==21&&rsStart(21)&&rsCan({un:[0]},21,'c')&&rsCan({un:[0]},21,'f'),'Leah is a starter (the last tile), free in both game types');
 ok(CH[21].hp==6&&CH[21].sp==1.05&&CH[21].w==0&&CH[21].hp>CH[0].hp&&CH[21].sp<CH[0].sp,'a pistol like Dave, a little more health, a little slower');
 ok(rsPicOf(21,S.ac).includes('pt-leah')&&!UNM[21],'her portrait; she is nobody\\'s boss');
 ok(CHD[21]&&SPK[21]&&TT[21].length==5&&SCH[21].length==5&&msA(S.ac).length==CH.length,'a description, a perk, titles and challenges');
 setGM('c');survs();ok(tiles()==10&&hx().includes('pt-leah'),'the campaign picker shows her portrait');viewS(21);ok(sel==21&&/rsPick\\(21\\);start/.test(hx()),'and she can start a campaign run');
 start();ok(mode=='play'&&P.ci==21&&P.mx==6&&P.cur==0&&!!CRDEF.leah,'a run as Leah: 6 health, the pistol (her new art: characters suite)');
 const bite=l=>{msA(P.ac)[21].l=l;mode='play';toSp=0;const z=mk(0,P.x+6,P.y);z.hp=z.m0=100;zs=[z];P.inv=0;P.hp=P.mx;const h=P.hp;upd(1/60);return[100-z.hp,h-P.hp]};
 let b=bite(3);ok(b[1]>0&&Math.abs(b[0]-WP[0].d)<.01,'Bites Back: a zombie that hits her takes a pistol shot of damage ('+b+')');
 b=bite(1);ok(b[1]>0&&b[0]==0,'(only from mastery 3)');zs=[];msA(P.ac)[21].l=1;
 CRX=0;try{draw()}catch(e){ok(false,'old art: '+e)}CRX=1;ok(PS[21]===PS[0],'with old art (F8) she borrows Dave\\'s old sprite');mode='menu';sel=0;setGM('f')}
// Bret (22): the third new starter
{ok(rsAll()[8].ci==22&&rsStart(22)&&rsCan({un:[0]},22,'c')&&rsCan({un:[0]},22,'f'),'Bret is a starter (the ninth tile), free in both game types');
 ok(CH[22].hp==7&&CH[22].sp==1&&CH[22].w==0&&CH[22].hp>CH[0].hp&&CH[22].sp<CH[0].sp,'a pistol like Dave, more health, slower');
 ok(rsPicOf(22,S.ac).includes('pt-bret')&&!UNM[22],'his portrait; he is nobody\\'s boss');
 ok(CHD[22]&&SPK[22]&&TT[22].length==5&&SCH[22].length==5&&msA(S.ac).length==CH.length,'a description, a perk, titles and challenges');
 setGM('c');survs();ok(tiles()==10&&hx().includes('pt-bret'),'the campaign picker shows his portrait');viewS(22);ok(sel==22&&/rsPick\\(22\\);start/.test(hx()),'and he can start a campaign run');
 start();ok(mode=='play'&&P.ci==22&&P.mx==7&&P.cur==0&&!!CRDEF.bret,'a run as Bret: 7 health, the pistol (his new art: characters suite)');
 const st=l=>{msA(P.ac)[22].l=l;P.stb=0;P.ar=0;P.shd=0;P.hp=5;const a=arm(9),b=arm(9);return[a,b]};
 let r=st(3);ok(r[0]==4&&P.stb==1&&r[1]==9,'Stubborn: the first hit that would take him down leaves him on 1 health, once ('+r+')');
 r=st(1);ok(r[0]==9,'(only from mastery 3)');msA(P.ac)[22].l=3;P.stb=1;P.hp=P.mx;wave=3;nextWave();ok(P.stb==0,'a new wave gives it back');msA(P.ac)[22].l=1;
 CRX=0;try{draw()}catch(e){ok(false,'old art: '+e)}CRX=1;ok(PS[22]===PS[0],'with old art (F8) he borrows Dave\\'s old sprite');mode='menu';sel=0;setGM('f')}
// Cassie (23): the fourth new starter
{ok(rsAll()[5].ci==23&&rsStart(23)&&rsCan({un:[0]},23,'c')&&rsCan({un:[0]},23,'f'),'Cassie is a starter (the sixth tile), free in both game types');
 ok(CH[23].hp==5&&CH[23].sp==1.2&&CH[23].w==0,'a pistol and health like Dave, a little faster');
 ok(rsPicOf(23,S.ac).includes('pt-cassie')&&!UNM[23],'her portrait; she is nobody\\'s boss');
 ok(CHD[23]&&SPK[23]&&TT[23].length==5&&SCH[23].length==5&&msA(S.ac).length==CH.length,'a description, a perk, titles and challenges');
 setGM('c');survs();ok(tiles()==10&&hx().includes('pt-cassie'),'the campaign picker shows her portrait');viewS(23);ok(sel==23&&/rsPick\\(23\\);start/.test(hx()),'and she can start a campaign run');
 start();ok(mode=='play'&&P.ci==23&&P.mx==5&&P.cur==0&&!!CRDEF.cassie,'a run as Cassie: 5 health, the pistol (her new art: characters suite)');
 const food=l=>{msA(P.ac)[23].l=l;mode='play';P.hp=1;DR=[{x:P.x,y:P.y,k:'hp',l:5,ph:0}];const h=P.hp;upd(1/60);return P.hp-h};
 const a=food(1),b=food(3);ok(a>0&&b==a+1,'Comfort Food: from mastery 3 a health pick-up heals her 1 more ('+a+' then '+b+')');DR=[];msA(P.ac)[23].l=1;
 CRX=0;try{draw()}catch(e){ok(false,'old art: '+e)}CRX=1;ok(PS[23]===PS[0],'with old art (F8) she borrows Dave\\'s old sprite');mode='menu';sel=0;setGM('f')}
// Darren (24): the fifth new starter
{ok(rsAll()[2].ci==24&&rsStart(24)&&rsCan({un:[0]},24,'c')&&rsCan({un:[0]},24,'f'),'Darren is a starter (the third tile), free in both game types');
 ok(CH[24].hp==6&&CH[24].sp==1.1&&CH[24].w==0,'a pistol, a little more health than Dave, a little slower');
 ok(rsPicOf(24,S.ac).includes('pt-darren')&&!UNM[24],'his portrait; he is nobody\\'s boss');
 ok(CHD[24]&&SPK[24]&&TT[24].length==5&&SCH[24].length==5&&msA(S.ac).length==CH.length,'a description, a perk, titles and challenges');
 setGM('c');survs();ok(tiles()==10&&hx().includes('pt-darren'),'the campaign picker shows his portrait');viewS(24);ok(sel==24&&/rsPick\\(24\\);start/.test(hx()),'and he can start a campaign run');
 start();ok(mode=='play'&&P.ci==24&&P.mx==6&&P.cur==0&&!!CRDEF.darren,'a run as Darren: 6 health, the pistol (his new art: characters suite)');
 const am=l=>{msA(P.ac)[24].l=l;amInit(P);P.am.pa=0;const r0=Math.random;Math.random=()=>.5;amPick({x:P.x,y:P.y,a:'pa'});Math.random=r0;return P.am.pa};
 const a=am(1),b=am(3);ok(a>0&&b>a&&Math.abs(b-Math.min(AMI.pa.max,Math.round(a*1.5)))<=1,'Pack Mule: from mastery 3 an ammo pick-up gives him 50% more ('+a+' then '+b+')');msA(P.ac)[24].l=1;
 CRX=0;try{draw()}catch(e){ok(false,'old art: '+e)}CRX=1;ok(PS[24]===PS[0],'with old art (F8) he borrows Dave\\'s old sprite');mode='menu';sel=0;setGM('f')}
// Jack (25): the sixth new starter
{ok(rsAll()[4].ci==25&&rsStart(25)&&rsCan({un:[0]},25,'c')&&rsCan({un:[0]},25,'f'),'Jack is a starter (the fifth tile), free in both game types');
 ok(CH[25].hp==4&&CH[25].sp==1.2&&CH[25].w==0,'a pistol, a little less health than Dave, a little faster');
 ok(rsPicOf(25,S.ac).includes('pt-jack')&&!UNM[25],'his portrait; he is nobody\\'s boss');
 ok(CHD[25]&&SPK[25]&&TT[25].length==5&&SCH[25].length==5&&msA(S.ac).length==CH.length,'a description, a perk, titles and challenges');
 setGM('c');survs();ok(tiles()==10&&hx().includes('pt-jack'),'the campaign picker shows his portrait');viewS(25);ok(sel==25&&/rsPick\\(25\\);start/.test(hx()),'and he can start a campaign run');
 start();ok(mode=='play'&&P.ci==25&&P.mx==4&&P.cur==0&&!!CRDEF.jack,'a run as Jack: 4 health, the pistol (his new art: characters suite)');
 const dd=l=>{msA(P.ac)[25].l=l;mode='play';P.dd=0;DR=[{x:P.x,y:P.y,k:'dd',l:5,ph:0}];upd(1/60);return P.dd};
 const a=dd(1),b=dd(3);ok(a>0&&Math.abs(b-a*1.5)<.1,'Lab Work: from mastery 3 a 2X damage power-up lasts 50% longer ('+a.toFixed(2)+' then '+b.toFixed(2)+')');DR=[];P.dd=0;msA(P.ac)[25].l=1;
 CRX=0;try{draw()}catch(e){ok(false,'old art: '+e)}CRX=1;ok(PS[25]===PS[0],'with old art (F8) he borrows Dave\\'s old sprite');mode='menu';sel=0;setGM('f')}
// Sora (26): the seventh new starter
{ok(rsAll()[3].ci==26&&rsStart(26)&&rsCan({un:[0]},26,'c')&&rsCan({un:[0]},26,'f'),'Sora is a starter (the fourth tile), free in both game types');
 ok(CH[26].hp==5&&CH[26].sp==1.15&&CH[26].w==0,'a pistol, Dave\\'s health and speed');
 ok(rsPicOf(26,S.ac).includes('pt-sora')&&!UNM[26],'her portrait; she is nobody\\'s boss');
 ok(CHD[26]&&SPK[26]&&TT[26].length==5&&SCH[26].length==5&&msA(S.ac).length==CH.length,'a description, a perk, titles and challenges');
 setGM('c');survs();ok(tiles()==10&&hx().includes('pt-sora'),'the campaign picker shows her portrait');viewS(26);ok(sel==26&&/rsPick\\(26\\);start/.test(hx()),'and she can start a campaign run');
 start();ok(mode=='play'&&P.ci==26&&P.mx==5&&P.cur==0&&!!CRDEF.sora,'a run as Sora: 5 health, the pistol (her new art: characters suite)');
 const t=+Object.keys(DROPT).find(k=>DROPT[k].am>0),pc=DROPT[t].am,sc=l=>{msA(P.ac)[26].l=l;DR=[];const z=mk(t,P.x+200,P.y),r0=Math.random;Math.random=()=>pc*1.12/100;drop(z,{});Math.random=r0;return DR.filter(d=>d.k=='am').length};
 const a=sc(1),b=sc(3);ok(a==0&&b>=1,'Scavenger: from mastery 3 her kills drop pick-ups 25% more often (a roll just over the normal chance drops ammo: '+a+' then '+b+')');DR=[];zs=[];msA(P.ac)[26].l=1;
 CRX=0;try{draw()}catch(e){ok(false,'old art: '+e)}CRX=1;ok(PS[26]===PS[0],'with old art (F8) she borrows Dave\\'s old sprite');mode='menu';sel=0;setGM('f')}
// Heather (27): the eighth new starter
{ok(rsAll()[7].ci==27&&rsStart(27)&&rsCan({un:[0]},27,'c')&&rsCan({un:[0]},27,'f'),'Heather is a starter (the eighth tile), free in both game types');
 ok(CH[27].hp==6&&CH[27].sp==1.1&&CH[27].w==0,'a pistol, a little more health than Dave, a little slower');
 ok(rsPicOf(27,S.ac).includes('pt-heather')&&!UNM[27],'her portrait; she is nobody\\'s boss');
 ok(CHD[27]&&SPK[27]&&TT[27].length==5&&SCH[27].length==5&&msA(S.ac).length==CH.length,'a description, a perk, titles and challenges');
 setGM('c');survs();ok(tiles()==10&&hx().includes('pt-heather'),'the campaign picker shows her portrait');viewS(27);ok(sel==27&&/rsPick\\(27\\);start/.test(hx()),'and she can start a campaign run');
 start();ok(mode=='play'&&P.ci==27&&P.mx==6&&P.cur==0&&!!CRDEF.heather,'a run as Heather: 6 health, the pistol (her new art: characters suite)');
 const shot=l=>{msA(P.ac)[27].l=l;mode='play';zs=[];toSp=0;P.dd=0;bs.length=0;P.cur=0;P.a=0;P.cds[0]=0;const r0=Math.random;Math.random=()=>.99;mouse.d=1;mouse.x=P.x+400;mouse.y=P.y;upd(1/60);mouse.d=0;Math.random=r0;const b=bs[bs.length-1];return b?b.d:0};
 const a=shot(1),b=shot(3);ok(a>0&&Math.abs(b/a-1.2)<.01,'Steady Aim: from mastery 3 her pistol does 20% more damage ('+a+' then '+b+')');bs.length=0;msA(P.ac)[27].l=1;
 CRX=0;try{draw()}catch(e){ok(false,'old art: '+e)}CRX=1;ok(PS[27]===PS[0],'with old art (F8) she borrows Dave\\'s old sprite');mode='menu';sel=0;setGM('f')}
// John (28): the ninth new starter, the last of the ten
{ok(rsAll()[6].ci==28&&rsStart(28)&&rsCan({un:[0]},28,'c')&&rsCan({un:[0]},28,'f'),'John is a starter (the seventh tile), free in both game types');
 ok(CH[28].hp==5&&CH[28].sp==1.2&&CH[28].w==0,'a pistol, Dave\\'s health, a little faster');
 ok(rsPicOf(28,S.ac).includes('pt-john')&&!UNM[28],'his portrait; he is nobody\\'s boss');
 ok(CHD[28]&&SPK[28]&&TT[28].length==5&&SCH[28].length==5&&msA(S.ac).length==CH.length,'a description, a perk, titles and challenges');
 setGM('c');survs();ok(tiles()==10&&hx().includes('pt-john')&&!hx().includes('COMING SOON'),'the campaign picker shows his portrait, and no starter is coming soon any more');viewS(28);ok(sel==28&&/rsPick\\(28\\);start/.test(hx()),'and he can start a campaign run');
 start();ok(mode=='play'&&P.ci==28&&P.mx==5&&P.cur==0&&!!CRDEF.john,'a run as John: 5 health, the pistol (his new art: characters suite)');
 const cd=l=>{msA(P.ac)[28].l=l;mode='play';zs=[];toSp=0;bs.length=0;P.cur=0;P.a=0;P.cds[0]=0;mouse.d=1;mouse.x=P.x+400;mouse.y=P.y;upd(1/60);mouse.d=0;return P.cds[0]};
 const a=cd(1),b=cd(3);ok(a>0&&Math.abs(a/b-1.15)<.02,'Button Masher: from mastery 3 his pistol fires 15% faster ('+a.toFixed(3)+' then '+b.toFixed(3)+' s between shots)');bs.length=0;msA(P.ac)[28].l=1;
 CRX=0;try{draw()}catch(e){ok(false,'old art: '+e)}CRX=1;ok(PS[28]===PS[0],'with old art (F8) he borrows Dave\\'s old sprite');mode='menu';sel=0;setGM('f')}
// saved for the restart test
S.ac.un=[0,2];msA(S.ac)[2].l=4;S.sg={c:0,f:2};sv();
ok(!ERRS.length,'no game errors: '+ERRS.join(' | '))}
`, { html });

// ----- second run: the game is closed and opened again -----
const saved = global.localStorage && global.localStorage.deadyard;
pass(!!saved && JSON.parse(saved).ac.un.join() == '0,2', 'the save holds the recruit');
// ... and an old save from before this change: recruits it already had, an old campaign pick, no S.sg
const old = JSON.parse(saved || '{}'); if (old.ac) { old.ac.un = [0, 1, 2, 15]; delete old.sg; delete old.ac.csel }
const errs2 = H.runSuite(`
boot();
{const hx=()=>ui.innerHTML;
ok(S.ac.un.join()=='0,2'&&msA(S.ac)[2].l==4,'after a restart Bill is still recruited, with his mastery level');
setGM('f');survs();ok(hx().includes('pt-bill')&&sel==2,'Free Play shows him and remembers him as the pick');
setGM('c');survs();ok((hx().match(/class="rst /g)||[]).length==10&&sel==0,'Campaign still shows the ten starters');
ok(!ERRS.length,'no game errors: '+ERRS.join(' | '))}
`, { html, storage: { deadyard: saved } });
const errs3 = H.runSuite(`
boot();
{const hx=()=>ui.innerHTML;
ok(S.ac.un.join()=='0,1,2,15','an old save keeps every survivor it had recruited');
setGM('f');survs();ok(['pt-robot','pt-bill','pt-penny'].every(k=>hx().includes(k))&&hx().includes('RECRUITS · 3 OF'),'they are all playable in Free Play');
viewS(15);start();ok(mode=='play'&&P.ci==15,'and a run starts as one of them');mode='menu';
ok(S.ac.csel===undefined,'an account from before has no campaign pick saved');menu();hubCampGo();ok(mode=='play'&&GMD=='c','and is not asked: its campaign run starts straight away');mode='menu';
sv();ok(JSON.parse(localStorage.deadyard).ac.un.join()=='0,1,2,15','saving again loses nothing');
ok(!ERRS.length,'no game errors: '+ERRS.join(' | '))}

{ok(String(rsCss).indexOf('.rp.pt-')>=0,'portrait classes are .rp.pt-<id>, so they beat the black tile background wherever the page puts the styles (the public page, Dec 15)')}
`, { html, storage: { deadyard: JSON.stringify(old) } });
console.log('TOTAL fails', pre.length + errs.length + errs2.length + errs3.length);
