// The Test Room (dev/test-room.js, GAME BALANCE → TEST ROOM): opens the room map, every gun with endless ammo, no
// waves, keys that make zombies, and leaving puts the account, map and switches back (balance changes are kept).
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
{
 S.dev=1;S.dt={};const ac0=JSON.stringify(S.ac),map0=mapId;
 trStart();
 ok(TRX&&mode=='play'&&mapId===CMPTK,'the test room opens as a playtest map');
 ok(P.own.length==WP.length,'every gun ('+P.own.length+')');
 ok(DT('god')&&DT('gcyc')&&DT('dtst'),'can\\'t die, gun cycle and death test keys are on');
 for(let i=0;i<240;i++)upd(1/60);
 ok(zs.length==0&&!BRK&&mode=='play','no zombies come by themselves and no break or shop starts');
 P.mg[P.cur]=0;upd(1/60);ok(P.mg[P.cur]>0,'endless ammo');
 const k=(key,sh)=>trKeys({key,shiftKey:!!sh});
 k('z');k('x');ok(zs.length==2&&zs[0].t==0&&zs[1].t==1,'Z and X make a Walker and a Runner');
 k('z',1);ok(zs.length==10,'Shift+Z makes 8 more');
 const L=trTypes();k('c');ok(zs[zs.length-1].t==L[0]&&!ZT[L[0]].boss,'C makes the picked type ('+trName(L[0])+')');
 k('c',1);k('c');ok(zs[zs.length-1].t==L[1],'Shift+C picks the next type ('+trName(L[1])+')');
 k('f');ok(zs.every(z=>!z.spm),'F freezes them');k('f');ok(zs.some(z=>z.spm),'F again lets them go');
 k('v');ok(zs.length==0&&ZLDEAD.L.length==0,'V clears zombies and bodies');
 S.bal=S.bal||{};S.bal.dPW=31;
 trEnd();
 ok(!TRX&&mode=='menu'&&mapId===map0&&!sv.off,'leaving goes back to the menu, the map and saving put back');
 ok(JSON.stringify(S.ac)==ac0&&!DT('god'),'the account and test switches are as before');
 ok(S.bal.dPW==31,'balance changes made in the room are kept');
}
ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
`, { html });
console.log('TOTAL fails', errs.length);
