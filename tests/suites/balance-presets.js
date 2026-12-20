// The Balance presets window (dev/balance-presets.js): the test switch, the L key, loading presets mid-level with the arrow keys,
// Shift+L back and forth, other tabs, your own presets, and nothing happening with the switch off or outside a run.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
{const press=(k,o)=>{const e=Object.assign({key:k,code:k.length==1?'Key'+k.toUpperCase():k,target:null,repeat:false,shiftKey:false,preventDefault(){},stopImmediatePropagation(){}},o||{});for(const f of winL.keydown||[])f(e)};
 ok(DTL.some(d=>d[0]=='bpre'&&/Balance presets/.test(d[1])),'the test switch Balance presets key is in the test mode list');
 S.dev=1;S.dt={};S.bal={};S.balp=[{t:'cr',n:'nick 1',v:{cS:'on',cE:7.5,cR:4,cN:25,cX:'on',cXr:15,cXp:0,cM:'on',cL:1.5}}];balApply();
 ok(!DT('bpre'),'entering the test code leaves it off');
 setGM('f');mapId=0;sel=0;start();BRK=null;wave=1;zs=[];nextWave();secs(2);ok(mode=='play','a run starts');
 press('l');bpwFrame();ok(!BPW.open,'switch off: L does nothing');
 press('ArrowDown');ok(!S.bal.cE,'and the arrows load nothing');
 dtSet('bpre',1);ok(DT('bpre'),'the switch turns on from the test mode menu');
 setGM('f');mapId=0;sel=0;start();BRK=null;wave=1;zs=[];nextWave();secs(2);ok(mode=='play','(a new run)');
 press('l');bpwFrame();ok(BPW.open==1&&bpwTab()=='cr'&&BPW.el&&BPW.el.style.display=='block','L opens the window, on the Crowd tab');
 {const h=bpwHtml();ok(/Game defaults/.test(h)&&/Crowd Behavior V1/.test(h)&&/Crowd Behavior V2/.test(h)&&/nick 1/.test(h)&&/\\(mine\\)/.test(h),'it lists the game defaults, the built-in presets and your own')}
 ok(bpwAt('cr')==0,'with nothing changed the game defaults are marked as loaded');
 const zd=ZCR.dist;S.bal.zH0=1.4;balApply();const other=JSON.stringify(bpwSnap('zhp'));
 press('ArrowDown');ok(ZCR.sep==7.5&&ZCR.space==2.1&&ZCR.fpct==25&&ZCR.dist=='off'&&bpwAt('cr')==1,'down: Crowd Behavior V1 loads at once, mid-level ('+ZCR.sep+')');
 press('ArrowDown');ok(ZCR.dist=='on'&&ZCR.ipred=='on'&&bpwAt('cr')==2,'down again: V2 (distributed targeting on)');
 ok(JSON.stringify(bpwSnap('zhp'))==other,'other tabs are left as they were');
 press('l',{shiftKey:true});ok(ZCR.dist=='off'&&bpwAt('cr')==1,'Shift+L: back to the one before (V1)');
 press('l',{shiftKey:true});ok(ZCR.dist=='on'&&bpwAt('cr')==2,'Shift+L again: V2 again (A/B)');
 press('ArrowUp');press('ArrowUp');ok(bpwAt('cr')==0&&!Object.keys(bpwSnap('cr')).length&&ZCR.dist==zd,'up twice: the game defaults, no Crowd changes left');
 press('ArrowUp');ok(bpwAt('cr')==bpwList('cr').length-1&&bpwList('cr')[bpwAt('cr')].n=='nick 1'&&ZCR.space==4&&ZCR.fpct==25,'up from the top wraps round to the last one, your own preset (nick 1)');
 {const h=bpwHtml();ok(/V3 – Approved Testing Baseline/.test(h)&&/V3.1 – Experimental/.test(h),'the V3 and V3.1 crowd presets are listed too')}
 bpwPick(1);ok(bpwAt('cr')==1,'clicking a row loads it');
 S.bal.cE=3.3;balApply();ok(bpwAt('cr')<0&&/no preset matches/.test(bpwHtml()),'a change made elsewhere: the window says no preset matches');
 {const ts=bpwTabs();ok(ts[0]=='cr'||ts.includes('cr'),'tabs with presets: '+ts.join(' '));
  press('ArrowRight');ok(bpwTab()!='cr'&&bpwTab()==ts[(ts.indexOf('cr')+1)%ts.length],'right: the next tab with presets ('+bpwName(bpwTab())+')');
  ok(/next wave|new spawns/.test(bpwHtml()),'and it says when that tab takes effect');press('ArrowLeft');ok(bpwTab()=='cr','left: back to Crowd')}
 press('l');bpwFrame();ok(!BPW.open&&BPW.el.style.display=='none','L shuts it');
 bpwPick(2);press('ArrowDown');ok(bpwAt('cr')==2,'shut: the arrows do nothing');
 press('l',{shiftKey:true});ok(bpwAt('cr')!=2,'Shift+L works with the window shut');
 press('l');pauseMenu();bpwFrame();ok(mode!='play'&&BPW.el.style.display=='none','paused: the window hides');press('ArrowDown');
 resume();bpwFrame();ok(mode=='play'&&BPW.el.style.display=='block','and comes back on resuming');
 S.dt.bpre=0;bpwFrame();ok(mode=='play'&&BPW.el.style.display=='none','switch off: the window goes');press('l');ok(!BPW.el||BPW.el.style.display=='none','and L does nothing');
 secs(1);ok(!ERRS.length,'no game errors: '+ERRS.join(' | '))}
`, { html });
console.log('TOTAL fails', errs.length);
