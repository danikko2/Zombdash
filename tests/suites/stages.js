// game/stages.js: what takes over from the waves (a raid for a whole run, a boss with a story of its own at wave 20) without a line of its own in the shared code.
// Made-up stages on ordinary campaign maps: they start, run in place of the waves, see to a lost life, are won, and leave nothing behind.
const H = require('../../tools/lib/headless'), path = require('path'), html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();S.lm='off';const A=S.ac;A.un=[0];A.tut=1;S.tut=1;A.cp=CORD.length;A.bm=[0,1,2].map(()=>CORD.reduce((v,m)=>v|1<<m,0));S.dlc=1;
ok(STG===null&&!noHurry()&&stgOfMap(0)===null&&stgBossOf(26)===(STGS.find(s=>s.w20&&s.w20(26))||null),'nothing is on in the menu; ordinary maps have none');
// ----- a whole run -----
const L=[];let on=1;
stgReg({id:'tRun',map:m=>on&&m===7,start(){L.push('start');wave=9;STG=stgNew('tRun',{a:1});stgOpen(1)},upd(dt){L.n=(L.n||0)+1},life(){L.push('life');stgClear();stgUp(HS.px,HS.py)},back:()=>'BACK TO THE DOOR',again:()=>'from the door',lv:()=>'RAID',left:()=>'ROOM 1',end:()=>['3/9','ROOMS'],quiet:()=>true,view:()=>({z:.9}),hud(){L.h=1},over(){L.o=1},pay:w=>w?500:100,win:()=>'<h2>OUT</h2>',dev(){L.push('dev')},devs:()=>[['GO TO ROOM 2','L.push(2)']]});
setGM('c');mapId=7;S.mp=7;sel=0;start();
ok(STG&&STG.id=='tRun'&&L.join()=='start'&&mode=='play'&&wave==9&&!toSp&&!zs.length,'a run on its map begins with it, without a wave');
{const w=wave;secs(3);ok(L.n>10&&STG.t>1&&wave===w&&BRK&&BRK.t>1e8&&noHurry(),'it runs every frame; no wave comes; the benches are open without a clock')}
drawW();ok(L.h&&L.o,'it draws in the world and on the screen');ok(elvR()&&elvR().z===.9,'the picture can step back');
{const n=LIVES;zs=[mk(0,P.x+40,P.y)];bs=[];P.hp=0;P.dead=1;lifeLost();ok(LIVES===n-1&&L.includes('life')&&!zs.length&&P.hp===P.mx&&!P.dead&&STG&&wave==9,'a lost life is its own business: back on his feet, still on')}
ok(garWv().includes('3/9')&&garWv().includes('ROOMS'),'result screens show its count in place of the wave');
{const c0=S.cp;cpSave();ok(S.cp===c0,'no checkpoint of the waves is kept')}
S.dev=1;S.dt=Object.assign(S.dt||{},{encu:1});encDev();ok(L.includes('dev'),'test mode: U steps on');ok(encPause().includes('GO TO ROOM 2'),'and the pause screen has its buttons');
stgWin();ok(CWIN&&CWIN.stg=='tRun'&&mode=='over'&&cwH().includes('OUT'),'won: its own words on the win screen');ok(zpEarn(P,true,0).base===500+(+BPG.zc||0),'and its own pay');
menu();ok(STG===null,'the menu: nothing is on any more');
setGM('f');mapId=7;S.mp=7;start();ok(STG===null&&wave>=1,'Free Play has waves as ever');menu();
setGM('c');mapId=0;S.mp=0;start();ok(STG===null&&wave===1&&toSp>0,'other maps too');menu();on=0;
// ----- a boss at wave 20 of a map without a survivor -----
stgReg({id:'tBoss',w20:m=>on===2&&m===19,go(){L.push('go');STG=stgNew('tBoss')},upd(){}});on=2;
setGM('c');mapId=19;S.mp=19;start();ok(STG===null&&toSp>0,'the map begins with waves');encDev();ok(wave===20&&STG&&STG.id=='tBoss','test mode: U goes straight to wave 20');menu();setGM('c');mapId=19;S.mp=19;start();L.length=0;wave=19;zs=[];toSp=0;nextWave();
ok(wave===20&&STG&&STG.id=='tBoss'&&L.includes('go')&&toSp===0,'wave 20 is its fight');secs(2);ok(STG&&!CLR&&!CWIN,'and is not over because nobody is there');
{const n=LIVES;zs=[];lifeLost();ok(LIVES===n-1&&wave===20&&STG&&STG.id=='tBoss'&&L.filter(x=>x=='go').length===2,'a lost life without a word of its own: the fight begins again')}
STGI[19]={goal:'Survive 20 waves, then the thing',boss:'THE THING',small:'WHO LIVES THERE',sub:'nobody knows'};
{const b=A.bm;A.bm=[0,1,2].map(()=>CORD.reduce((v,m)=>m==19?v:v|1<<m,0));setGM('c');menu();mapId=19;S.mp=19;CMV=3;play();ok(ui.innerHTML.includes('THE THING')&&ui.innerHTML.includes('then the thing'),'the campaign map says who waits there');A.bm=b}
delete STGI[19];ok(!stgSaid.size,'no errors in a stage: '+[...stgSaid].join());ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
`, { html });
console.log('TOTAL fails', errs.length);
if (errs.length) process.exitCode = 1;
