// Game Balance navigation (dev/balance-nav.js): search across tabs, folding sections, changed-only lists.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
{S.dev=1;S.bal={};S.balv=null;balApply();balInit();BALV.all=0;BALV.q='';BALV.f=0;const ui_=()=>ui.innerHTML,body=()=>balBody('');
 const n0=BALR.length,keys=BALR.map(e=>e.k).join(',');
 balOpen('cr');ok(/id=balq/.test(ui_())&&/Search all/.test(ui_())&&/>All</.test(ui_())&&/Changed: tab \\(0\\)/.test(ui_())&&/Changed: all \\(0\\)/.test(ui_()),'the page has the search box and the three filters');
 ok(balFolds('cr')&&balSecs('cr').length>5,'Crowd is a long tab: its sections fold ('+balSecs('cr').length+')');
 ok(!/id=bal\\d+/.test(body())&&/Flanking/.test(body())&&/settings/.test(body()),'folded: headings with their counts, no rows built');
 const fl=balSecs('cr').find(s=>/^Flanking/.test(s.sub));balTog(fl.j);ok(S.balv.o['cr|'+fl.sub]==1&&/Flankers/.test(body())&&(body().match(/id=bal\\d+/g)||[]).length==fl.rows.length,'opening a section builds just its rows ('+fl.rows.length+')');
 balOpen('guns');balOpen('cr');ok(/Flankers/.test(body()),'and the page remembers it was open');
 balTog(fl.j);ok(!S.balv.o['cr|'+fl.sub]&&!/id=bal\\d+/.test(body()),'tapping again folds it');
 balFoldAll(1);ok((body().match(/id=bal\\d+/g)||[]).length==BALR.filter(e=>e.g=='cr').length,'Open all shows every row of the tab');balFoldAll(0);ok(!/id=bal\\d+/.test(body()),'Fold all folds them');
 ok(!balFolds('zhp')&&(()=>{BALT='zhp';const b=body();BALT='cr';return /id=bal\\d+/.test(b)})(),'a short tab shows everything, no folding');
 BALV.all=1;ok((body().match(/id=bal\\d+/g)||[]).length==BALR.filter(e=>e.g=='cr').length,'(tests can ask for every section open)');BALV.all=0;
 // search
 let L=balFind('flank');const L0=L.length;ok(L.length>3&&L.every(e=>/flank/i.test(balTabName(e.g)+e.sub+e.lab))&&L.some(e=>e.g=='cr'),'search flank: '+L.length+' settings');
 L=balFind('shotgun damage');ok(L.length>0&&L.length<balFind('shotgun').length&&L.every(e=>/shotgun/i.test(balHay(e))&&/damage/i.test(balHay(e))),'every word must match (shotgun damage: '+L.length+')');
 ok(balFind('SHOTGUN').length==balFind('shotgun').length&&balFind('   ').length==0&&balFind('zzqx').length==0,'case does not matter; nothing typed or no match lists nothing');
 ok(new Set(balFind('speed').map(e=>e.g)).size>2,'results come from several tabs');
 BALT='cr';ok(balFind('flank')[0].g=='cr'&&balFind('flank').length==L0,'the tab you are on comes first in the results');
 balQ('flank');ok(/Crowd ›/.test(body())&&/balGo\\('cr',\\d+\\)/.test(body())&&/id=bal\\d+/.test(body()),'results are listed under Tab › Section headings with their rows');
 balQ('speed');{const b=body(),n=(b.match(/id=bal\\d+/g)||[]).length,t=balFind('speed').length;ok(t>BALCAP&&n==BALCAP&&/showing the first/.test(b),'a wide search shows the first '+BALCAP+' of '+t+' and says so')}
 balQ('zzqx');ok(/No setting matches/.test(body()),'no match says so');
 balQ('flank');balGo('cr',fl.j);ok(BALT=='cr'&&BALV.q==''&&S.balv.o['cr|'+fl.sub]==1&&/Flankers/.test(body()),'tapping a result heading opens its tab with that section open');
 // changed only
 const e1=BALR.find(e=>e.k=='cE'),e2=BALR.find(e=>e.g=='guns'&&!e.opt);balSet(BALR.indexOf(e1),e1.o[e1.f]+1);balSet(BALR.indexOf(e2),e2.o[e2.f]+1);
 balOpen('cr');ok(/Changed: tab \\(1\\)/.test(ui_())&&/Changed: all \\(2\\)/.test(ui_()),'the filters count the changes');
 ok(/1 changed/.test(balSecCount(balSecs('cr')[e1._sj])),'a section heading counts its changes');
 balF(1);{const b=body();ok((b.match(/id=bal\\d+/g)||[]).length==1&&b.includes('id=bal'+BALR.indexOf(e1)),'Changed: this tab lists only the changed row')}
 balF(2);{const b=body();ok((b.match(/id=bal\\d+/g)||[]).length==2&&/Guns ›/.test(b)&&/Crowd ›/.test(b),'Changed: all tabs lists both, under their tabs')}
 balQ('separ');ok((body().match(/id=bal\\d+/g)||[]).length==1,'search and changed-only work together');balQ('');
 balSet(BALR.indexOf(e1),null);balSet(BALR.indexOf(e2),null);ok(/Nothing is changed/.test(body()),'nothing changed says so');balF(0);
 ok(BALR.length==n0&&BALR.map(e=>e.k).join(',')==keys&&!Object.keys(S.bal).length,'no setting was added, removed or moved, and nothing is left changed');
 {const c=balCode();ok(typeof c=='string','settings codes still work')}
 S.balv=null;balOpen('cr');ok(!/id=bal\\d+/.test(body()),'an old save (no fold memory) opens with sections folded');
 ok(!ERRS.length,'no game errors: '+ERRS.join(' | '))}
`, { html });
console.log('TOTAL fails', errs.length);
