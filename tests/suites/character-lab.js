// The Character Lab (dev/character-lab.js): the page, its look checks (zlCheck / zlCheckAll), and the command line
// `node tools/chars.js check-parts`.
const path = require('path'), { spawnSync } = require('child_process');
const H = require('../../tools/lib/headless');
const ROOT = H.ROOT, html = process.argv[2] || path.join(ROOT, 'index.html');
const pre = []; const pass = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) pre.push(m) };
{ const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'chars.js'), 'check-parts'], { cwd: ROOT, encoding: 'utf8', timeout: 300000 });
  pass(r.status === 0 && /0 errors/.test(r.stdout), 'check-parts: every outfit drawn in every direction and frame, no gaps, known colours: ' + (r.stdout || '').trim().split('\n').pop()) }
const errs = H.runSuite(`
boot();S.dev=1;
{
 balOpen();ok(/clbtn/.test(String(balOpen))&&/clabOpen/.test(String(balOpen)),'GAME BALANCE has a CHARACTER LAB button');
 clabOpen();ok(UIS=='clab'&&!!document.getElementById('clcv'),'the Lab opens with its picture');
 clabType(1);ok(CLAB.t==1&&/Runner/i.test(ui.innerHTML),'a type can be picked');
 clabType(2);ok(clabOuts(2).every(k=>ZLOUT[k].big)&&ZLOUT[CLAB.out].big,'Brutes list the big outfits');
 clabType(4);ok(clabOuts(4).every(k=>/^split_/.test(k)),'Splitters their own');
 clabType(0);clabOut('m_b');const P=clabParts('m_b');ok(P.length>2&&P.some(p=>p[0]=='arms'),'an outfit lists its colour choices and arms ('+P.map(p=>p[0]).join(',')+')');
 const k0=zlKey(clabLook());clabSet(P[0][0],P[0][2][1]);ok(zlKey(clabLook())!=k0,'changing a choice changes the look');
 ok(/As drawn/.test(ui.innerHTML),'the drawn colours are named As drawn');
 const L=clabLook(),W=zlCheck(L);ok(!W.some(w=>!/^cut off/.test(w)),'a good look has no errors ('+W.filter(w=>!/^cut off/.test(w)).join('; ')+')');
 const bad=Object.assign({},L,{topC:'nosuchcolour'});ok(zlCheck(bad).some(w=>/nosuchcolour/.test(w)),'an unknown colour is reported');
 const R=zlCheckAll();ok(!Object.keys(R).some(id=>R[id].some(w=>!/^cut off/.test(w))),'every outfit passes the checks');
 const cv=document.createElement('canvas');let er=null;try{clabDraw(cv.getContext('2d'),1000);CLAB.horde=1;clabDraw(cv.getContext('2d'),1500);CLAB.horde=0}catch(e){er=e}ok(!er,'the Lab draws a look and a horde ('+(er&&er.message)+')');
 clabHorde();ok(CLAB.horde&&/Mix/.test(ui.innerHTML),'the horde view picks a mix');clabPool('hospital');ok(CLAB.pool=='hospital','from any preset');clabHorde();
 S.dev=0;UIS='';clabOpen();ok(UIS!='clab'&&!/CHARACTER LAB/.test(ui.innerHTML),'outside test mode the Lab does not open');S.dev=1;
}
ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
`, { html });
console.log('TOTAL fails', pre.length + errs.length);
process.exit(pre.length + errs.length ? 1 : 0);
