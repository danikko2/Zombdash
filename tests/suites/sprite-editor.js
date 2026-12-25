// The Sprite Editor (editor/sprite-editor.js): what it opens (characters and sprites of your own), its animations and
// neighbouring frames, the reference measurements, the exact PNG export, sprites kept on the device, the character
// library's search and groups, TEST IN GAME (the Workshop's test area in dev/test-room.js) and, in a scratch copy of the
// repo, APPLY TO THE GAME (tools/lib/sprite-publish.js, tools/dev.js, dev/sprite-publish.js) and the public build.
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), { spawnSync } = require('child_process');
const H = require('../../tools/lib/headless'), ROOT = H.ROOT, PNG = require('../../tools/lib/png');
const html = process.argv[2] || path.join(ROOT, 'index.html');
const fails = []; let n = 0;
const ok = (c, m) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m) };
const done = () => { console.log('TOTAL fails ' + fails.length + ' of ' + n); process.exit(0) };
global.__zdOk = ok;
const SB = fs.mkdtempSync(path.join(os.tmpdir(), 'zd-sprites-'));
(async () => {
try {
  H.runSuite(`
boot();
globalThis.__zdW=(async()=>{
const ok=(c,m)=>__zdOk(c,m),J=JSON.stringify,settle=async()=>{for(let q=0;q<40;q++)await 0};
const j=CRDEF.dave.j,px=peBuf(j.cell[0]*10,j.cell[1]*8);for(let i=0;i<px.d.length;i+=4){px.d[i]=i%251;px.d[i+1]=(i>>3)%241;px.d[i+2]=7;px.d[i+3]=i%5?255:0}
// ----- what it opens -----
{const Hh=seHost('dave',px),X=Hh.se;
ok(Hh.id=='char:dave'&&Hh.title=='Dave'&&X.D0===CRDEF.dave&&X.look=='gun'&&X.gun==CH[0].w,'a character opens with the preview the game draws, holding its own weapon');
ok(J(Hh.anims.map(a=>a.n))==J(['Walk','Stand','Fire','Reload','Hit','Every frame']),'it can play Walk, Stand, Fire, Reload, Hit, or every frame');
ok(Hh.neighbour(null,42,-1)==49&&Hh.neighbour(null,49,1)==42&&Hh.neighbour(null,45,1)==46,'the walk wraps round on itself (the frame before Walk 1 is Walk 8)');
ok(Hh.neighbour(null,40,1)==41&&Hh.neighbour(null,41,1)==40,'and so do the two standing frames');
ok(Hh.buttons.map(b=>b[1]).join()=='test,file','its own buttons: TEST IN GAME and FILE');
ok(X.cyc==CRCYC[0]&&Math.abs(Hh.anims[0].fps({host:Hh})-8*115*CH[0].sp/CRCYC[0])<.01,'the walk plays at the speed the game walks him');X.cyc=108;ok(Math.abs(Hh.anims[0].fps({host:Hh})-8*115*CH[0].sp/108)<.01&&CRCYC[0]==54,'a leg speed tried in the editor slows the preview and leaves the game\\'s number alone');
const r={id:'s1',name:'Copy of Dave',base:'dave',w:32,h:46,cols:10,rows:8},S1=seSrcMine(r);ok(S1.key=='spr:s1'&&S1.base=='dave'&&S1.j===CRDEF.dave.j,'a copy of a character is worn on that character');
const S2=seSrcMine({id:'s2',name:'Odd',base:'dave',w:20,h:20,cols:4,rows:3});ok(S2.base==''&&S2.j.cell[0]==20&&S2.j.walk==4&&S2.j.dirs==3,'a sheet of another size is not worn by anyone');
const H2=seHost(S2,peBuf(80,60));ok(H2.doc.frames.length==12&&H2.doc.strips.length==3&&H2.doc.strips[1].n=='Row 2'&&!H2.dirs&&H2.se.look=='body'&&J(H2.anims.map(a=>a.n))==J(['Every frame'])&&H2.doc.label(5)=='Frame 2','it opens as plain rows of frames, with no compass');
ok(seSrcMine({id:'s3',name:'P',base:'penny',w:32,h:46,cols:10,rows:8}).base=='','a sheet can only be worn by a character with frames its size');}
// ----- measuring for the reference guides -----
{const b=peBuf(12,20),fill=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)pePut(b,x,y,[9,9,9,255])};fill(4,2,7,6);fill(3,7,8,12);fill(3,13,4,18);fill(7,13,8,18);
ok(J(seBox(b))==J({x0:3,y0:2,x1:8,y1:18}),'the box round a figure');ok(seHip(b)==12,'the hip is the first row above the feet where the legs have joined');
const c=peBuf(12,20);for(let y=2;y<=18;y++)for(let x=4;x<=7;x++)pePut(c,x,y,[9,9,9,255]);ok(seHip(c)==Math.round(2+16*.62),'legs that never show apart: an estimate');ok(seBox(peBuf(4,4))===null&&seHip(peBuf(4,4))==0,'an empty frame has none');
ok(seHipOf(CRDEF.dave.j,null)==32&&seHipOf({cell:[12,20]},b)==12,'a character\\'s hip row is halfway from its shoulders to its feet; a plain sheet is measured');
ok(seEdges(b).length>20&&seEdges(peBuf(4,4)).length==0,'the outline of a figure, for drawing a reference over the picture');}
// ----- the game's atlas is swapped only while something is drawn -----
{const D0=CRDEF.dave,p0=D0.px,b0=D0.pb,a={w:1,h:1,d:new Uint8ClampedArray(4)};let seen=null;seWithAtlas(D0,a,{},()=>{seen=D0.px});ok(seen===a&&D0.px===p0&&D0.pb===b0,'the draft is used for the drawing and the game gets its own atlas back');
try{seWithAtlas(D0,a,{},()=>{throw new Error('x')})}catch(e){}ok(D0.px===p0,'even when the drawing fails');}
// ----- exact PNG -----
{const q=peBuf(5,3);for(let i=0;i<q.d.length;i++)q.d[i]=(i*37+11)&255;globalThis.__png1=await sePng(q);const CS=globalThis.CompressionStream;globalThis.CompressionStream=undefined;globalThis.__png2=await sePng(q);globalThis.CompressionStream=CS;globalThis.__pngSrc=q;
ok(__png1[0]==137&&__png1[1]==80&&__png2[0]==137,'export makes a PNG, with or without the browser\\'s compression');ok(seFileName('The Mayor!')=='the-mayor','and names the file after the character');}
// ----- sprites of your own -----
{await seMineLoad();ok(SEMINE.length==0,'no sprites of your own to start with');
const rec={id:'sx1',name:'Copy of Dave',base:'dave',w:32,h:46,cols:10,rows:8,t:1};await seMinePut(rec,px);SEMOK=0;await seMineLoad();
ok(SEMINE.length==1&&SEMINE[0].name=='Copy of Dave','a copy is kept on the device');const back=await seMinePx('sx1');ok(back&&back.w==320&&peSame(back,px),'with its picture, exactly');
SELQ='';SELC='all';ok(seLibList().length==Object.keys(CRDEF).length+1,'the library lists the characters and your sprites');
SELC='mine';ok(seLibList().length==1&&seLibList()[0].go=="seOpenMine('sx1')",'My sprites shows only yours');
SELC='start';ok(seLibList().length==RSTART.length&&seLibList().some(x=>x.n=='Dave'),'Starting survivors: the '+RSTART.length+' starters');
SELC='rec';ok(seLibList().length==Object.keys(CRDEF).length-RSTART.length,'Recruits: the rest');
SELC='all';SELQ='may';ok(seLibList().length==1&&seLibList()[0].n=='The Mayor','search finds a character by name');SELQ='zzqx';ok(seLibList().length==0&&seLibCards().includes('Nothing matches'),'and says when nothing matches');
SELQ='';SELC='draft';SELD=new Set(['char:bill']);ok(seLibList().length==1&&seLibList()[0].n=='Bill','With a draft: only those you have changed');SELC='all';
await seLib();await settle();ok(UIS=='wss'&&ui.innerHTML.includes('SPRITE EDITOR · CHARACTERS')&&ui.innerHTML.includes('NEW FROM A PNG')&&ui.innerHTML.includes('YOURS'),'the library page');
await seLibDel('sx1');ok(SEMINE.length==1&&SELDEL=='sx1','delete asks first');await seLibDel('sx1');ok(SEMINE.length==0&&!(await seMinePx('sx1')),'and then removes the sprite and its picture');
SENEW={px:peBuf(320,368),name:'New',cols:10,rows:8};ok(J(seNewFit(SENEW))=='[32,46]'&&seNewBases(SENEW).some(c=>c.id=='dave')&&!seNewBases(SENEW).some(c=>c.id=='penny'),'a new sheet of 320 × 368 as 10 × 8 fits the characters with 32 × 46 frames');
SENEW.cols=7;ok(seNewFit(SENEW)===null,'a size that does not divide evenly is refused');SENEW=null;}
// ----- TEST IN GAME: the Workshop's test area, for every player -----
{const dev0=S.dev;S.dev=0;const sel0=sel,best0=S.best;let backs=0;
trStart();ok(!TRX,'test mode\\'s own Test Room stays with test mode');
trStart({ws:1,ci:2,gun:3,title:'Bill with your changes',back:()=>{backs++}});
ok(TRX&&TRX.ws&&mode=='play'&&P.ci==2&&P.cur==3&&P.own.length==WP.filter((_,i)=>arsEd(i)).length,'the test area starts as the chosen survivor with the chosen weapon and every gun');
P.hp=1;tick(3);ok(P.hp==P.mx,'you can\\'t die there');ok(arm(5)==0,'hits do nothing');
const z0=zs.length;secs(3);ok(zs.length==z0,'nothing spawns by itself');
ok(trKeys({key:'g',shiftKey:false})==1&&P.cur==4,'G is the next gun');ok(trKeys({key:'b',shiftKey:false})==0,'GAME BALANCE stays with test mode');
ok(trKeys({key:'z',shiftKey:false})==1&&zs.length==z0+1,'Z puts a Walker at the pointer');
pauseMenu();ok(ui.innerHTML.includes('TEST AREA · BILL WITH YOUR CHANGES')&&ui.innerHTML.includes('BACK TO THE EDITOR')&&!ui.innerHTML.includes('END RUN'),'the pause menu offers BACK TO THE EDITOR');
trEnd();ok(!TRX&&backs==1&&mode=='menu'&&sel==sel0&&S.best==best0&&!sv.off,'leaving goes back to the editor with the save as it was');
S.dev=dev0;}
ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
})();
`, { html, quiet: false });
  await global.__zdW;
  // the exported PNGs read back exactly
  for (const k of ['__png1', '__png2']) { const f = path.join(SB, k + '.png'); fs.writeFileSync(f, Buffer.from(global[k])); const im = PNG.read(f), s = global.__pngSrc; ok(im.w == s.w && im.h == s.h && Buffer.from(im.d).equals(Buffer.from(s.d)), 'the exported PNG reads back pixel for pixel (' + (k == '__png1' ? 'compressed' : 'stored') + ')') }

  // ----- APPLY TO THE GAME, in a scratch copy of the repo -----
  for (const d of ['src', 'tools', 'docs']) fs.cpSync(path.join(ROOT, d), path.join(SB, d), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(SB, 'index.html'));
  try { fs.rmSync(path.join(SB, 'tools', 'gen', 'survivors', 'originals'), { recursive: true, force: true }); fs.unlinkSync(path.join(SB, 'tools', 'gen', 'survivors', 'hand-edited.json')) } catch (e) {}
  const SP = require(path.join(SB, 'tools', 'lib', 'sprite-publish.js')), f = path.join(SB, 'src', 'assets', 'chars', 'bill.png'), before = fs.readFileSync(f), im0 = PNG.read(f);
  const b64 = d => Buffer.from(d.buffer, d.byteOffset, d.length).toString('base64'), ed = new Uint8ClampedArray(im0.d); ed[0] = 255; ed[1] = 0; ed[2] = 255; ed[3] = 255; ed[4 * 7 + 3] = ed[4 * 7 + 3] ? 0 : 255;
  ok(!SP.publish({ id: '../../x', w: 1, h: 1, rgba: '' }).ok && !SP.publish({ id: 'nobody', w: 1, h: 1, rgba: '' }).ok, 'only one of the game\'s characters can be applied (no paths, no unknown names)');
  ok(!SP.publish({ id: 'bill', w: im0.w - 1, h: im0.h, rgba: b64(ed) }).ok, 'a sheet of another size is refused');
  ok(!SP.publish({ id: 'bill', w: im0.w, h: im0.h, rgba: b64(ed).slice(0, 400) }).ok, 'a picture that did not arrive whole is refused');
  { const r0 = SP.publish({ id: 'bill', w: im0.w, h: im0.h, rgba: b64(im0.d), noBuild: true }); ok(!r0.ok && /Nothing differs/.test(r0.errors[0]) && fs.readFileSync(f).equals(before), 'an unchanged sheet is not applied'); }
  const r = SP.publish({ id: 'bill', w: im0.w, h: im0.h, rgba: b64(ed), note: 'test edit', by: 'tester', noBuild: true });
  ok(r.ok && r.pixels === 2 && r.first && r.file === 'src/assets/chars/bill.png', 'APPLY writes the sheet and says how many pixels changed (' + (r.pixels) + ')');
  const im1 = PNG.read(f); ok(im1.w == im0.w && Buffer.from(im1.d).equals(Buffer.from(ed)), 'the file now holds exactly the pixels sent');
  ok(fs.readFileSync(path.join(SB, 'tools', 'gen', 'survivors', 'originals', 'bill.png')).equals(before), 'the game\'s first sheet is kept as the original');
  ok(fs.readdirSync(path.join(SB, '.map-history', 'chars', 'bill')).length === 1, 'and the replaced file is backed up');
  const he = JSON.parse(fs.readFileSync(path.join(SB, 'tools', 'gen', 'survivors', 'hand-edited.json'), 'utf8')); ok(he.bill && he.bill.note === 'test edit' && he.bill.times === 1 && SP.state().edited.join() === 'bill', 'the character is noted as edited by hand');
  ok(/character sheet `bill` edited in the Sprite Editor \(2 pixels\) · test edit · tester/.test(fs.readFileSync(path.join(SB, 'docs', 'ASSET-CHANGES.md'), 'utf8')), 'the change is logged in docs/ASSET-CHANGES.md');
  { const c = spawnSync(process.execPath, [path.join(SB, 'tools', 'gen', 'survivors', 'make.js'), 'bill'], { cwd: SB, encoding: 'utf8', timeout: 120000 }); ok(c.status === 3 && /edited by hand in the Sprite Editor/.test(c.stderr) && fs.readFileSync(f).equals(Buffer.from(fs.readFileSync(f))) && Buffer.from(PNG.read(f).d).equals(Buffer.from(ed)), 'the converter refuses to overwrite a hand-edited character'); }
  ed[8] = 1; ed[11] = 255; const r2 = SP.publish({ id: 'bill', w: im0.w, h: im0.h, rgba: b64(ed), noBuild: true });
  ok(r2.ok && !r2.first && fs.readFileSync(path.join(SB, 'tools', 'gen', 'survivors', 'originals', 'bill.png')).equals(before) && fs.readdirSync(path.join(SB, '.map-history', 'chars', 'bill')).length === 2, 'a second APPLY keeps the same original and adds a backup');
  // the helper: the endpoints need its key; the build carries the new sheet
  const dev = require(path.join(SB, 'tools', 'dev.js')); await new Promise(res => dev.server.listen(0, '127.0.0.1', res)); const port = dev.server.address().port;
  const req = (p, o) => new Promise((res, rej) => { const body = o && o.body ? JSON.stringify(o.body) : null, q = http.request({ host: '127.0.0.1', port, path: p, method: body ? 'POST' : 'GET', headers: Object.assign({ Host: 'localhost:' + port }, o && o.h || {}) }, r => { let s = ''; r.on('data', c => s += c); r.on('end', () => res({ code: r.statusCode, body: s })) }); q.on('error', rej); if (body) q.write(body); q.end() });
  ok((await req('/api/chars/publish', { body: { id: 'bill' } })).code === 403 && (await req('/api/chars/revert', { body: { id: 'bill' } })).code === 403, 'without the key the helper refuses to apply or restore');
  const TK = { 'X-ZD-Token': dev.TOKEN, 'Content-Type': 'application/json' };
  ok(JSON.parse((await req('/api/chars/state', { h: TK })).body).edited.join() === 'bill', 'with the key it says which characters were edited');
  ed[12] = 9; ed[15] = 255; const hp = JSON.parse((await req('/api/chars/publish', { h: TK, body: { id: 'bill', w: im0.w, h: im0.h, rgba: b64(ed), note: 'via the helper' } })).body);
  ok(hp.ok && fs.readFileSync(path.join(SB, 'index.html'), 'utf8').includes(fs.readFileSync(f).toString('base64').slice(0, 400)), 'with the key it applies, and the rebuilt game carries the new sheet');
  const rv = JSON.parse((await req('/api/chars/revert', { h: TK, body: { id: 'bill' } })).body);
  ok(rv.ok && fs.readFileSync(f).equals(before) && rv.w === im0.w && Buffer.from(rv.rgba, 'base64').equals(Buffer.from(im0.d.buffer, im0.d.byteOffset, im0.d.length)), 'RESTORE puts the original file back, byte for byte, and returns its pixels');
  ok(!fs.existsSync(path.join(SB, 'tools', 'gen', 'survivors', 'originals', 'bill.png')) && SP.state().edited.length === 0, 'and the character is no longer noted as edited');
  ok(!JSON.parse((await req('/api/chars/revert', { h: TK, body: { id: 'bill' } })).body).ok, 'a character never changed has nothing to restore');
  dev.server.close();
  // the developer dialog in the game: only with the helper
  const errs2 = H.runSuite(`
  {const T=(c,m)=>__zdOk(c,m);const E={D:peDoc({id:'char:bill',title:'Bill',w:2,h:2,frames:[peBuf(2,2),peBuf(2,2)],strips:[{n:'East',f:[0]},{n:'West',f:[1]}]}),host:{se:{D0:CRDEF.bill,src:{base:'bill'}}}};
   T(typeof seDevFile=='function'&&seDevFile(E,0)==='','without the helper the FILE dialog has no developer part');
   ZDDEV={token:'t0123456789',api:'/api/'};T(/APPLY TO THE GAME/.test(seDevFile(E,3))&&/RESTORE THE GAME/.test(seDevFile(E,3))&&/src\\/assets\\/chars\\/bill\\.png/.test(seDevFile(E,3)),'with the helper it offers APPLY TO THE GAME and RESTORE');
   E.host.se.src.mine={id:'x'};T(seDevFile(E,3)==='','a sprite of your own is never applied to the game');E.host.se.src.mine=null;
   pePut(E.D.frames[1],0,0,[1,2,3,255]);pePut(E.D.frames[1],1,1,[1,2,3,255]);const S_=seDevSummary(E);T(S_.frames==1&&S_.px==2&&/West/.test(S_.html)&&!/East/.test(S_.html),'the summary before applying lists the frames that changed, by direction');
   ZDDEV=undefined}
  `, { html: path.join(ROOT, 'index.html') });
  ok(errs2.length === 0, 'no errors in the developer checks');
  // the public build: the editor for players, no applying
  const pub = require(path.join(ROOT, 'tools', 'build.js')).build({ public: true });
  ok(/function seOpen/.test(pub) && /function peOpen/.test(pub) && /function seTest/.test(pub) && /function trStart/.test(pub), 'the public build has the Sprite Editor, the pixel editor and the test area');
  ok(!/function seDevFile|chars\/publish|chars\/revert|function seDevApply/.test(pub), 'the public build has no applying to the game in it');
} catch (e) { ok(false, 'the suite crashed: ' + (e && e.stack || e)) }
finally { try { fs.rmSync(SB, { recursive: true, force: true }) } catch (e) {} }
done();
})();
