// The quick settings bar (dev/balance-bar.js) and GAME BALANCE from the pause screen of a run (BALP, dev/balance-editor.js).
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
{const press=(k,o)=>{const e=Object.assign({key:k,code:k==String.fromCharCode(96)?'Backquote':k.length==1?'Key'+k.toUpperCase():k,target:null,repeat:false,shiftKey:false,preventDefault(){},_s:0,stopImmediatePropagation(){this._s=1}},o||{});for(const f of winL.keydown||[]){f(e);if(e._s)break}};
 const BQ=String.fromCharCode(96),bar=()=>QSTB.el?QSTB.el.innerHTML:'',shown=()=>!!QSTB.el&&QSTB.el.style.display=='flex';
 BALV.all=0;S.dev=1;S.dt={};S.bal={};S.balv={fav:['cE','cS','hZ0','goneKey']};balApply();
 ok(DTL.some(d=>d[0]=='qbar'&&/Quick settings bar/.test(d[1])),'the switch is in the test mode list, off at first');
 const go=()=>{setGM('f');mapId=0;sel=0;start();BRK=null;wave=1;zs=[];nextWave();secs(2)};
 go();press(BQ);qstDraw(1);ok(!QSTB.open&&!shown(),'switch off: the key does nothing');
 S.dt.qbar=1;qstDraw(1);ok(shown()&&/SETTINGS/.test(bar())&&!/class=qb>/.test(bar()),'switch on: only the small tab shows');
 press(BQ);ok(QSTB.open==1&&/class=qb>/.test(bar())&&/qstPick\\('cE'\\)/.test(bar())&&/qstPick\\('hZ0'\\)/.test(bar())&&!/goneKey/.test(bar()),'the key opens the bar with the starred settings (one that is gone is skipped)');
 const t0=WT_();function WT_(){return performance.now()}
 // running with the bar open, held with a slider open
 let n=0;const u0=upd;upd=function(){n++;return u0.apply(this,arguments)};tick(10);ok(n==10,'the game runs with the bar open');
 qstPick('cE');n=0;const zx=zs.map(z=>z.x+','+z.y).join();tick(30);ok(qstHold()&&n==0&&zs.map(z=>z.x+','+z.y).join()==zx&&mode=='play','choosing a setting holds the game');
 ok(/type=range/.test(bar())&&/Crowd/.test(bar())&&/LIVE/.test(bar())&&/Game paused/.test(bar()),'its slider is up, marked LIVE');
 const v0=ZCR.sep,e=BALM.cE;press('ArrowRight');ok(Math.abs(ZCR.sep-v0-e.st)<1e-9&&S.bal.cE==ZCR.sep,'right: one step up, applied and saved as on the balance page');
 press('ArrowLeft',{shiftKey:true});ok(ZCR.sep<v0&&ZCR.sep>=e.mn,'Shift+left: ten steps down, never under its lowest');
 qstSet(5);ok(ZCR.sep==5,'the slider sets it');qstSet(null);ok(ZCR.sep==BALD.cE&&!('cE' in S.bal),'back to the default');
 const cur=P.cur;press('2');press('w');ok(P.cur==cur&&!keys.w,'other keys do not reach the held game');
 press('Tab');ok(QSTB.k=='cS'&&/<select/.test(bar()),'Tab: the next one, a list to choose from');const s0=ZCR.soft;press('ArrowRight');ok(ZCR.soft!=s0,'arrows change its choice');qstSet(null);
 press('Tab');ok(QSTB.k=='hZ0'&&/shows: new spawns/.test(bar()),'a health setting says it shows on new spawns');
 press('Escape');ok(!QSTB.k&&QSTB.open==1&&mode=='play','Esc shuts the slider, not the bar, and does not open the pause screen');n=0;tick(10);ok(n==10,'and the game carries on');
 qstPick('cE');qstPick('cE');ok(!QSTB.k,'tapping its button again shuts it');qstPick('cE');press(BQ);ok(!QSTB.k&&QSTB.open==1,'the key shuts an open slider first');press(BQ);ok(!QSTB.open,'then the bar');
 {const w=k=>balWhen(BALM[k]);ok(w('cE')=='live'&&w('hZ0')=='new spawns'&&w('nB')=='next wave'&&w('hP0')=='next run'&&w('sP0')=='next run'&&w('sZ0')=='live'&&w('gP0')=='in the store'&&w('gD0')=='live','when each kind of setting shows');
  ok(BALR.filter(x=>x.g=='mb'&&/\\(respawn\\)/.test(x.lab)).every(x=>balWhen(x)=='new spawns'),'mini-boss settings marked (respawn) say new spawns')}
 ok(qstOf(BALM.hZ0)=='Zombie HP'&&qstOf(BALM.sZ0)=='Speed'&&qstOf(BALM.gD0)=='Pistol'&&qstOf(BALM.Mjug0hp)=='Juggernaut','short names say what they belong to');
 // GAME BALANCE from the pause screen
 press(BQ);const W0=wave,Z0=zs.length,K0=kills;press('Escape');ok(mode=='pause'&&/GAME BALANCE/.test(ui.innerHTML),'the pause screen has GAME BALANCE in test mode');qstDraw(1);ok(!shown(),'the bar hides on the pause screen');
 balOpen('cr');ok(mode=='pause'&&BALP==1&&/BACK TO THE GAME/.test(ui.innerHTML)&&/id=balq/.test(ui.innerHTML)&&/pauseMenu\\(\\)/.test(ui.innerHTML)&&!/onclick="menu\\(\\)"/.test(ui.innerHTML),'it opens the whole page, the run paused behind it, with no way out to the main menu');
 n=0;tick(30);ok(n==0&&wave==W0&&zs.length==Z0,'nothing moves meanwhile');
 press('p');press('w');ok(mode=='pause'&&BALP==1&&!keys.w,'typing (a p too) neither resumes nor reaches the game');
 balOpen('guns');balF(2);balF(0);ok(mode=='pause'&&BALP==1,'moving round the page keeps the run');
 balFav(BALR.indexOf(BALM.cR));press('Escape');ok(mode=='pause'&&BALP==0&&/PAUSED/.test(ui.innerHTML),'Esc goes back to the pause screen');press('Escape');
 ok(mode=='play'&&wave==W0&&zs.length==Z0&&kills==K0,'and Esc again to the same game: same wave, same zombies');qstDraw(1);ok(shown()&&/qstPick\\('cR'\\)/.test(bar()),'the setting starred there is on the bar');
 qstMore();ok(mode=='pause'&&BALP==1,'the bar\\'s + opens the page the same way');resume();ok(mode=='play'&&!BALP&&ui.innerHTML=='','BACK TO THE GAME goes straight back');n=0;tick(5);ok(n==5,'running');
 S.balv.fav=[];qstDraw(1);ok(/No starred settings yet/.test(bar()),'with nothing starred it says how');
 S.dev=0;pauseMenu();ok(!/GAME BALANCE/.test(ui.innerHTML),'without test mode the pause screen has no GAME BALANCE');qstDraw(1);resume();qstDraw(1);ok(!shown(),'and no bar');S.dev=1;
 quitRun();balOpen('cr');ok(mode=='menu'&&!BALP&&/options\\(\\)/.test(ui.innerHTML)&&!/BACK TO THE GAME/.test(ui.innerHTML),'from the menus the page is as before');
 upd=u0;ok(!ERRS.length,'no game errors: '+ERRS.join(' | '))}
`, { html });
console.log('TOTAL fails', errs.length);
