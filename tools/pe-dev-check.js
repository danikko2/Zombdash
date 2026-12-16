// The Sprite Editor's developer path, end to end with the real helper: in a scratch copy of the repo it starts tools/dev.js,
// opens Dave in a real browser, changes two pixels, uses FILE… → APPLY TO THE GAME, checks the file on disk (exactly those
// pixels, the original kept, the note logged, the game rebuilt), reloads, then RESTORE THE GAME'S ORIGINAL (byte for byte).
// Then the same for the Weapon Editor: the Rifle's picture, hold and two numbers applied to src/js/data/weapon-edits.js and restored.
// Nothing in the real repo is touched.   node tools/pe-dev-check.js   (needs playwright, as tools/pe-check.js)
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
let chromium, LAUNCH = { args: ['--no-sandbox'] };
try { ({ chromium } = require('playwright')) } catch (e) { try { ({ chromium } = require('playwright-core')); LAUNCH.executablePath = process.env.CHROME || '/usr/bin/google-chrome' } catch (e2) { console.error('needs playwright: npm i -D playwright && npx playwright install chromium'); process.exit(2) } }
const ROOT = path.join(__dirname, '..'), SB = fs.mkdtempSync(path.join(os.tmpdir(), 'zd-e2e-')), PNG = require('./lib/png.js'), PORT = +process.env.PORT || 8799;
for (const d of ['src', 'tools', 'docs']) fs.cpSync(path.join(ROOT, d), path.join(SB, d), { recursive: true }); fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(SB, 'index.html'));
try { fs.rmSync(path.join(SB, 'tools', 'gen', 'survivors', 'originals'), { recursive: true, force: true }); fs.unlinkSync(path.join(SB, 'tools', 'gen', 'survivors', 'hand-edited.json')) } catch (e) {}
(async () => {
  let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) bad++; console.log((c ? 'PASS ' : 'FAIL ') + m) };
  const srv = cp.spawn(process.execPath, [SB + '/tools/dev.js', '--port', String(PORT)], { cwd: SB, stdio: 'pipe' }); await new Promise(r => setTimeout(r, 1500));
  const br = await chromium.launch(LAUNCH), pg = await br.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); const ev = s => pg.evaluate(s), w = t => pg.waitForTimeout(t);
  try {
    await pg.goto('http://localhost:' + PORT + '/'); await pg.waitForFunction("document.readyState=='complete'&&typeof seOpen=='function'", null, { timeout: 60000 }); await w(1200);
    ok(await ev("typeof mpOn=='function'&&mpOn()&&typeof seDevFile=='function'"), 'the helper serves the game with the developer tools on');
    await ev("S.ac.name='Nick';menu();seOpen('dave');0"); await pg.waitForFunction("!!PED&&!!PED.cv&&PED.cv.width>50"); await w(600);
    const f = SB + '/src/assets/chars/dave.png', before = fs.readFileSync(f), im0 = PNG.read(f);
    await ev("peGoStrip(4);peGoFrame(PED.D.strips[4].f[4]);peEdit(PED.D,'Pencil',null,()=>{peDot(PED.D,1,1,[255,0,255,255],1);peDot(PED.D,2,1,[255,0,255,128],1)});peChanged2(1);0"); await w(200);
    await pg.click("#peh button:has-text('FILE')"); await w(200); ok(await pg.isVisible("#peask >> text=APPLY TO THE GAME") && await pg.isVisible("#peask >> text=RESTORE THE GAME'S ORIGINAL"), 'FILE… now has the developer part');
    await pg.click("#peask button:has-text('APPLY TO THE GAME')"); await w(300);
    ok(await pg.isVisible("text=Apply Dave to the game?") && await pg.isVisible("#peask >> text=West:") && await pg.isVisible("#peask >> text=Walk 3 (2)"), 'before anything is written it lists what changed: West, Walk 3, 2 pixels');
    await pg.fill("#peask input[data-f=note]", "two test pixels"); await pg.click("#peask button.go"); await pg.waitForFunction("!PED.ask&&/Applied/.test(PED.root.querySelector('#petip').textContent)", null, { timeout: 60000 }); await w(300);
    const im1 = PNG.read(f), at = (x, y) => { const i = ((4 * 46 + y) * im1.w + 4 * 32 + x) * 4; return [...im1.d.slice(i, i + 4)].join() };
    ok(at(1, 1) == '255,0,255,255' && at(2, 1) == '255,0,255,128', 'APPLY wrote exactly those pixels into src/assets/chars/dave.png (opacity kept)');
    let diff = 0; for (let i = 0; i < im1.d.length; i += 4) if (im1.d[i] != im0.d[i] || im1.d[i + 1] != im0.d[i + 1] || im1.d[i + 2] != im0.d[i + 2] || im1.d[i + 3] != im0.d[i + 3]) diff++;
    ok(diff == 2, 'and nothing else in the sheet changed (' + diff + ' pixels differ)');
    ok(fs.readFileSync(SB + '/tools/gen/survivors/originals/dave.png').equals(before) && /dave/.test(fs.readFileSync(SB + '/tools/gen/survivors/hand-edited.json', 'utf8')) && /two test pixels/.test(fs.readFileSync(SB + '/docs/ASSET-CHANGES.md', 'utf8')), 'the original is kept, the edit is noted and logged with the note');
    ok(fs.readFileSync(SB + '/index.html', 'utf8').includes(fs.readFileSync(f).toString('base64').slice(0, 300)), 'the game was rebuilt with the new sheet');
    ok(await ev("!peDirty(PED.D)&&peChanged(PED.D,PED.D.frames.map((_,i)=>i))==0&&CRDEF.dave.px.d[((4*46+1)*320+4*32+1)*4]==255"), 'in the page, the applied sheet is now the original and the game\'s Dave');
    ok(await ev("(async()=>{const g=await peDraftLoad('char:dave');return !g.draft&&!g.rec})()"), 'and the draft is gone, since it is in the game now');
    await pg.reload(); await pg.waitForFunction("document.readyState=='complete'&&typeof seOpen=='function'"); await w(1200); await ev("S.ac.name='Nick';menu();seOpen('dave');0"); await pg.waitForFunction("!!PED&&!!PED.cv&&PED.cv.width>50"); await w(600);
    ok(await ev("JSON.stringify(peGet(PED.D.frames[PED.D.strips[4].f[4]],1,1))=='[255,0,255,255]'&&peChanged(PED.D,PED.D.frames.map((_,i)=>i))==0"), 'after a reload the game itself has the edit');
    await pg.click("#peh button:has-text('FILE')"); await w(200); await pg.click("#peask button:has-text(\"RESTORE THE GAME'S ORIGINAL\")"); await w(300); await pg.click("#peask button.go"); await pg.waitForFunction("!PED.ask&&/original/.test(PED.root.querySelector('#petip').textContent)", null, { timeout: 60000 }); await w(300);
    ok(fs.readFileSync(f).equals(before), 'RESTORE THE GAME\'S ORIGINAL puts the file back, byte for byte');
    ok(await ev("CRDEF.dave.px.d[((4*46+1)*320+4*32+1)*4+1]!=0||CRDEF.dave.px.d[((4*46+1)*320+4*32+1)*4+3]==0"), 'and the page\'s Dave is the original again');
    // ===== the Weapon Editor's developer path =====
    const wf = SB + '/src/js/data/weapon-edits.js', wbefore = fs.readFileSync(wf, 'utf8'), tables = fs.readFileSync(SB + '/src/js/data/tables.js', 'utf8'), guns = fs.readFileSync(SB + '/src/js/chars/guns.js', 'utf8');
    await pg.click("#peh button[data-a=back]"); await w(600); if (await pg.isVisible("#peask")) { await ev("PED&&(PED.D.mark=peTop(PED.D));0") }
    await ev("try{peClose()}catch(e){};menu();weOpen(3);0"); await pg.waitForFunction("!!PED&&!!PED.cv&&PED.cv.width>50&&PED.host.id=='wpn:g3'"); await w(600);
    const g0 = await ev("JSON.stringify([WP[3].d,MAG[3],crHold(3)])"), pix = await ev("(()=>{const f=PED.D.frames[0];for(let y=0;y<f.h;y++)for(let x=0;x<f.w;x++)if(f.d[(y*f.w+x)*4+3]==255)return [x,y]})()");
    await ev(`peEdit(PED.D,'Pencil',[0],()=>{peDot(PED.D,${pix[0]},${pix[1]},[255,0,255,128],1)});peBegin(PED.D,'t',[]);PED.D.ext.st.d=9;PED.D.ext.st.mag=41;PED.D.ext.hold='hip';PED.D.ext.kick=3;peEnd(PED.D);peChanged2(1);0`); await w(200);
    await pg.click("#peh button:has-text('FILE')"); await w(200); ok(await pg.isVisible("#peask >> text=APPLY TO THE GAME") && await pg.isVisible("#peask >> text=RESTORE THE GAME'S ORIGINAL"), 'Weapon Editor: FILE… has the developer part');
    await pg.click("#peask button:has-text('APPLY TO THE GAME')"); await w(300);
    ok(await pg.isVisible("text=Apply the Rifle to the game?") && await pg.isVisible("#peask >> text=damage:") && await pg.isVisible("#peask >> text=the picture") && await pg.isVisible("#peask >> text=Gameplay numbers change"), 'before anything is written it lists what changed (picture, hold, damage, magazine) and warns that numbers change');
    await pg.fill("#peask input[data-f=note]", "weapon e2e"); await pg.click("#peask button.go"); await pg.waitForFunction("!PED.ask&&/Applied/.test(PED.root.querySelector('#petip').textContent)", null, { timeout: 60000 }); await w(300);
    const W1 = require(SB + '/tools/lib/weapon-publish.js').state().entries[3];
    ok(W1 && W1.st.d === 9 && W1.st.mag === 41 && Object.keys(W1.st).length == 2 && W1.hold == 'hip' && W1.kick === 3 && W1.art && W1.pts.p && W1.pts.t, 'APPLY wrote the look and only the two changed numbers into src/js/data/weapon-edits.js');
    { const d = Buffer.from(W1.art.b64, 'base64'); let half = 0; for (let i = 0; i < d.length; i += 4) if (d[i] == 255 && d[i + 1] == 0 && d[i + 2] == 255 && d[i + 3] == 128) half++; ok(d.length == W1.art.w * W1.art.h * 4 && half == 1, 'the picture is exact: the one changed pixel, half see-through, as drawn') }
    ok(fs.readFileSync(SB + '/src/js/data/tables.js', 'utf8') === tables && fs.readFileSync(SB + '/src/js/chars/guns.js', 'utf8') === guns, 'the weapon tables and the drawn gun art are not rewritten (the original stays in the source)');
    ok(fs.readdirSync(SB + '/.map-history/weapons').length == 1 && /weapon 3 `Rifle` changed in the Weapon Editor: look and numbers \(d, mag\) · weapon e2e/.test(fs.readFileSync(SB + '/docs/ASSET-CHANGES.md', 'utf8')), 'the file replaced is backed up and the change logged with the note');
    ok(fs.readFileSync(SB + '/index.html', 'utf8').includes('"3": {') && fs.readFileSync(SB + '/index.html', 'utf8').includes(W1.art.b64.slice(0, 80)), 'the game was rebuilt with it');
    ok(await ev("!peDirty(PED.D)&&WP[3].d==9&&MAG[3]==41&&crHold(3)=='hip'&&!!CRGX[3]&&!!WXORIG[3]"), 'in the page, the game\'s Rifle is now the applied one and the editor has nothing unsaved');
    await pg.reload(); await pg.waitForFunction("document.readyState=='complete'&&typeof weOpen=='function'"); await w(1200);
    ok(await ev("WP[3].d==9&&MAG[3]==41&&crHold(3)=='hip'&&CRGA[3].k==3&&!!CRGX[3]&&!!WXORIG[3]"), 'after a reload the game itself has the weapon as applied');
    ok(await ev("balInit(),Object.keys(BALM).filter(k=>BALM[k]&&BALD[k]!=null).length>0&&BALR.filter(e=>e.o===WP[3]&&e.f=='d').every(e=>BALD[e.k]==9)"), 'and Game Balance takes the applied damage as its default');
    await ev("S.ac.name='Nick';menu();weOpen(3);0"); await pg.waitForFunction("!!PED&&!!PED.cv&&PED.cv.width>50"); await w(600);
    ok(await ev("!peDirty(PED.D)&&PED.D.ext.st.d==9&&PED.D.ext.hold=='hip'"), 'opened again, the applied weapon is the starting point');
    await pg.click("#peh button:has-text('FILE')"); await w(200); await pg.click("#peask button:has-text(\"RESTORE THE GAME'S ORIGINAL\")"); await w(300); await pg.click("#peask button.go"); await pg.waitForFunction("!PED.ask&&/original/.test(PED.root.querySelector('#petip').textContent)", null, { timeout: 60000 }); await w(300);
    ok(fs.readFileSync(wf, 'utf8') === wbefore, 'RESTORE THE GAME\'S ORIGINAL empties the edits file again, byte for byte');
    ok(await ev("JSON.stringify([WP[3].d,MAG[3],crHold(3)])") == g0 && await ev("!CRGX[3]&&!WXORIG[3]"), 'and the page\'s Rifle is the original again (' + g0 + ')');
    await pg.reload(); await pg.waitForFunction("document.readyState=='complete'&&typeof weOpen=='function'"); await w(1200); ok(await ev("JSON.stringify([WP[3].d,MAG[3],crHold(3)])") == g0 && await ev("Object.keys(WPED).length==0"), 'as is the rebuilt game');
  } catch (e) { ok(false, 'crashed: ' + (e && e.stack || e)) }
  console.log(errs.length ? 'PAGE ERRORS: ' + errs.join('\n') : 'no page errors'); console.log('TOTAL fails ' + bad + ' of ' + n);
  await br.close(); srv.kill(); try { fs.rmSync(SB, { recursive: true, force: true }) } catch (e) {} process.exit(bad || errs.length ? 1 : 0);
})();
