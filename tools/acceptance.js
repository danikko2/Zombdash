// The Workshop's 22 acceptance tests (the owner's brief, section 15), done the way he would do them: a real browser, a real
// mouse and keyboard, in the brief's order. Each numbered line is one of the 22. After them, three checks the brief's Phase 5
// asks for: every character and weapon opens unchanged, the editors don't leak memory, and the editor draws fast enough.
//   node tools/acceptance.js          (DSF=2 for a high-density screen; SHOT=dir for a picture after each part)
// Needs playwright like tools/pe-check.js; with only playwright-core, set CHROME. The developer's APPLY / RESTORE / ADD TO THE
// GAME are checked end to end by tools/pe-dev-check.js (they need the PC helper).
const path = require('path'), fs = require('fs'), URL_ = 'file://' + path.join(__dirname, '..', 'index.html');
let chromium, LAUNCH = { args: ['--no-sandbox', '--enable-precise-memory-info', '--js-flags=--expose-gc'] };
try { ({ chromium } = require('playwright')) } catch (e) { try { ({ chromium } = require('playwright-core')); LAUNCH.executablePath = process.env.CHROME || '/usr/bin/google-chrome' } catch (e2) { console.error('needs playwright: npm i -D playwright && npx playwright install chromium'); process.exit(2) } }
(async () => {
  const br = await chromium.launch(LAUNCH), ctx = await br.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: +process.env.DSF || 1 }), pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  let bad = 0; const res = [], T = (n, c, m) => { if (!c) bad++; res.push([n, !!c, m]); console.log((c ? 'PASS ' : 'FAIL ') + (n ? String(n).padStart(2) + '. ' : '    ') + m) };
  const ev = s => pg.evaluate(s), w = t => pg.waitForTimeout(t), shot = async n => { if (process.env.SHOT) await pg.screenshot({ path: path.join(process.env.SHOT, n + '.png') }) };
  const opened = async () => { await pg.waitForFunction("!!PED&&!!PED.cv&&PED.cv.width>50", null, { timeout: 30000 }); await w(700) };
  const at = (x, y) => ev(`(()=>{const E=PED,r=E.cv.getBoundingClientRect(),d=peDpr(),c=peCell();return [r.left+(E.ox+(${x}+.5)*c)/d,r.top+(E.oy+(${y}+.5)*c)/d]})()`);
  const centre = (x, y) => ev(`(()=>{const E=PED;E.ox=E.cv.width/2-(${x}+.5)*peCell();E.oy=E.cv.height/2-(${y}+.5)*peCell();peRedraw()})()`);
  const clickPx = async (x, y) => { await centre(x, y); await w(60); const [X, Y] = await at(x, y); await pg.mouse.click(X, Y) };
  const px = (f, x, y) => ev(`JSON.stringify(peGet(PED.D.frames[${f}],${x},${y}))`);
  const GAME = "JSON.stringify([WP,MAG,RLT,AMT,FSN,FS,CRGHOLD,Object.keys(CRGX)])", ATLAS = id => `(()=>{const d=CRDEF.${id}.px.d;let h=0;for(let i=0;i<d.length;i++)h=(h*31+d[i])|0;return h})()`;
  await pg.addInitScript(() => { try { if (!localStorage.getItem('deadyard')) localStorage.setItem('deadyard', JSON.stringify({})) } catch (e) {} });
  try {
    await pg.goto(URL_); await pg.waitForFunction("document.readyState=='complete'&&typeof seOpen=='function'&&typeof S=='object'&&typeof menu=='function'", null, { timeout: 60000 }); await w(1200); await ev("S.ac.name=S.ac.name||'Nick';menu();0"); await w(300);
    const game0 = await ev(GAME);
    // 1
    await pg.click("[onclick*=\"hubTab('ws')\"]"); await w(400);
    T(1, await ev("UIS=='wsh'&&document.querySelectorAll('button.wzt').length==4"), 'Enter the Workshop from the main menu: the selection screen with four editors'); await shot('01-workshop');
    // 2
    { const seen = [];
      await pg.click("button.wzt:has-text('MAP EDITOR')"); await w(500); seen.push(await ev("UIS=='ws'&&ui.innerHTML.includes('MAP EDITOR · YOUR MAPS')")); await pg.keyboard.press('Escape'); await w(300);
      await pg.click("button.wzt:has-text('PROP EDITOR')"); await w(700); seen.push(await ev("!!document.getElementById('ps')&&!!PST")); await ev("PST.dirty=false;psBack();0"); await w(400);
      await pg.click("button.wzt:has-text('SPRITE EDITOR')"); await w(500); seen.push(await ev("UIS=='wss'&&ui.innerHTML.includes('SPRITE EDITOR · CHARACTERS')")); await pg.keyboard.press('Escape'); await w(300);
      await pg.click("button.wzt:has-text('WEAPON EDITOR')"); await w(700); seen.push(await ev("UIS=='wss'&&ui.innerHTML.includes('WEAPON EDITOR · WEAPONS')")); await pg.keyboard.press('Escape'); await w(300);
      T(2, seen.every(Boolean) && await ev("UIS=='wsh'"), 'Select any of the four editors: Map, Prop, Sprite and Weapon each open, and each comes back to the Workshop (' + seen.map(v => v ? 'ok' : 'NO').join(', ') + ')') }
    // 3
    await pg.click("button.wzt:has-text('SPRITE EDITOR')"); await w(400); await pg.click("button.wzlb:has-text('Dave')"); await opened();
    await pg.waitForFunction("!!crImg0(CRDEF.dave,0)&&!!CRDEF.dave.px", null, { timeout: 20000 }); const atlas0 = await ev(ATLAS('dave'));
    T(3, await ev("PED.host.id=='char:dave'&&PED.D.frames.length==80&&!peDirty(PED.D)"), 'Open an existing character: Dave, 80 frames, nothing changed');
    // 4
    await pg.click("#pedr button.pedb:has-text('W'):not(:has-text('NW')):not(:has-text('SW'))"); await w(200); await pg.click("#pe button:has-text('Walk') >> nth=0"); await w(300); await pg.click(".petf:has-text('Walk 3')"); await w(200);
    const fi = await ev("PED.D.fi");
    T(4, await ev("PED.D.strips[PED.D.si].n=='West'&&PED.D.label(PED.D.fi)=='Walk 3'&&pePvAnims(PED)[PED.pv.anim].n=='Walk'&&PED.pv.play==1"), 'Select its west-facing running animation: West, frame Walk 3, the preview playing the walk');
    // 5
    const tgt = await ev(`(()=>{const f=PED.D.frames[${fi}];for(let y=4;y<f.h;y++)for(let x=0;x<f.w;x++)if(f.d[(y*f.w+x)*4+3]==255&&(x==0||!f.d[(y*f.w+x-1)*4+3]))return [x,y]})()`);
    for (let i = 0; i < 3; i++) { await pg.click("#pe button[data-a=zin]"); await w(80) } await ev("peZoomTo(32);0"); await w(200);
    const tA = await ev("PED.pv.t"); await pg.keyboard.press('e'); await clickPx(tgt[0], tgt[1]); await w(250);
    T(5, await ev(`PED.zoom>=32&&peChanged(PED.D,PED.D.frames.map((_,i)=>i))==1&&peGet(PED.D.frames[${fi}],${tgt[0]},${tgt[1]})[3]==0`), 'Zoom in and remove exactly one pixel from one frame: at ' + await ev("PED.zoom") + '×, one pixel gone at ' + tgt.join(',') + ', nothing else changed'); await shot('05-one-pixel');
    // 6
    { const tB = await ev("PED.pv.t"), dif = await ev(`(()=>{const E=PED,A=pePvAnims(E)[E.pv.anim];let t=0,P0=null;for(let k=0;k<400;k++){P0=E.host.pose(E,k/50);if(P0&&P0.fi==${fi})break;P0=null}if(!P0)return -1;const a=peCopy(P0.paint('mod')),b=P0.paint('orig');let n=0;for(let i=0;i<a.d.length;i+=4)if(a.d[i]!=b.d[i]||a.d[i+1]!=b.d[i+1]||a.d[i+2]!=b.d[i+2]||a.d[i+3]!=b.d[i+3])n++;return n})()`);
      await w(500); const tC = await ev("PED.pv.t");
      T(6, tB > tA && tC > tB + .3 && dif >= 1, 'See it immediately in the running preview without restarting playback: the preview clock never went back (' + [tA, tB, tC].map(v => v.toFixed(2)).join(' → ') + ' s) and the game-drawn walk now differs from the original on that frame (' + dif + ' px)') }
    // 7
    const src = await ev(`(()=>{const f=PED.D.frames[${fi}];for(let y=20;y<f.h;y++)for(let x=0;x<f.w;x++){const i=(y*f.w+x)*4;if(f.d[i+3]==255&&f.d[i]+f.d[i+1]+f.d[i+2]>120)return [x,y,[f.d[i],f.d[i+1],f.d[i+2],f.d[i+3]]]}})()`);
    await pg.keyboard.press('i'); await clickPx(src[0], src[1]); await w(150);
    T(7, await ev("JSON.stringify(PEC.c)") == JSON.stringify(src[2]), 'Use the eyedropper to copy an exact existing colour: rgba(' + src[2].join(',') + ') from pixel ' + src[0] + ',' + src[1]);
    // 8
    await pg.keyboard.press('b'); const P8 = [[tgt[0], tgt[1]], [tgt[0], tgt[1] - 1], [tgt[0], tgt[1] - 2]]; for (const [x, y] of P8) { await clickPx(x, y); await w(80) }
    T(8, (await Promise.all(P8.map(([x, y]) => px(fi, x, y)))).every(v => v == JSON.stringify(src[2])), 'Use that colour to redraw part of the character: three pixels drawn, each exactly that colour');
    // 9
    await pg.fill("#pe input[data-i=hex]", "#12AB9F"); await pg.keyboard.press('Enter'); await w(150); await ev("document.activeElement&&document.activeElement.blur();peFocus();0"); await clickPx(tgt[0] + 1, tgt[1]); await w(150);
    T(9, await px(fi, tgt[0] + 1, tgt[1]) == '[18,171,159,255]' && !(await ev(`(()=>{const o=PED.D.orig,c=[18,171,159];for(const f of o)for(let i=0;i<f.d.length;i+=4)if(f.d[i]==c[0]&&f.d[i+1]==c[1]&&f.d[i+2]==c[2]&&f.d[i+3])return 1;return 0})()`)), 'Select an entirely new custom colour: #12AB9F typed in, a colour the character did not have, drawn exactly');
    // 10
    const nU = await ev("PED.D.undo.length"), ch1 = await ev("peChanged(PED.D,PED.D.frames.map((_,i)=>i))");
    for (let i = 0; i < nU; i++) { await pg.keyboard.press('Control+z'); await w(50) } const ch0 = await ev("peChanged(PED.D,PED.D.frames.map((_,i)=>i))");
    for (let i = 0; i < nU; i++) { await pg.keyboard.press('Control+y'); await w(50) } const ch2 = await ev("peChanged(PED.D,PED.D.frames.map((_,i)=>i))");
    T(10, nU >= 5 && ch0 == 0 && ch2 == ch1 && await px(fi, tgt[0] + 1, tgt[1]) == '[18,171,159,255]', 'Undo and redo those adjustments: ' + nU + ' undos back to the original (0 px changed), ' + nU + ' redos forward again (' + ch2 + ' px)');
    // 11
    { const names = []; for (const d of ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']) { const sel = d.length == 1 ? `#pedr button.pedb:has-text('${d}')` + ['N', 'S'].map(a => ['E', 'W'].map(b => a + b)).flat().filter(q => q.includes(d)).map(q => `:not(:has-text('${q}'))`).join('') : `#pedr button.pedb:has-text('${d}')`; await pg.click(sel); await w(90); names.push(await ev("PED.D.strips[PED.D.si].n")) }
      T(11, JSON.stringify(names) == JSON.stringify(['North', 'North-East', 'East', 'South-East', 'South', 'South-West', 'West', 'North-West']), 'Switch between all eight directions: ' + names.join(', ')) }
    // 12
    await pg.click("#peh button[data-a=save]"); await w(600);
    T(12, await ev("!peDirty(PED.D)") && await ev("(async()=>!!(await peDraftLoad('char:dave')).draft)()") && await ev(ATLAS('dave')) == atlas0, 'Save a draft without overwriting the original atlas: the draft is on this device and the game\'s Dave sheet is byte for byte the same');
    // 13
    await pg.click("#peh button:has-text('TEST IN GAME')"); await w(1500);
    const col13 = await ev(`(()=>{const D0=CRDEF.dave,j=D0.j,fi=${fi},col=fi%10,row=(fi/10)|0,i=((row*j.cell[1]+${tgt[1]})*D0.px.w+col*j.cell[0]+${tgt[0]}+1)*4;return [D0.px.d[i],D0.px.d[i+1],D0.px.d[i+2]].join()})()`);
    await pg.mouse.move(900, 450); await pg.keyboard.down('a'); await w(700); await pg.keyboard.up('a'); await shot('13-test');
    await pg.keyboard.press('Escape'); await w(400); await pg.click("button:has-text('BACK TO THE EDITOR')"); await w(700);
    T(13, col13 == '18,171,159' && await ev("mode=='menu'&&!!PED&&PED.host.id=='char:dave'") && await ev(ATLAS('dave')) == atlas0, 'Test the modified character in-game: played as Dave with the edited sheet (the new colour was on the sheet in play), then back in the editor with the game\'s own sheet restored');
    // 14
    await pg.click("#peh button[data-a=back]"); await w(700); await pg.keyboard.press('Escape'); await w(300); await pg.click("button.wzt:has-text('WEAPON EDITOR')"); await w(700); await pg.click("#well .wzlb:has-text('Rifle') >> nth=0"); await opened();
    T(14, await ev("PED.host.id=='wpn:g3'&&PED.D.frames.length==1&&!peDirty(PED.D)"), 'Open an existing weapon in the Weapon Editor: the Rifle, nothing changed');
    // 15
    await pg.selectOption("#pe select[data-i='host:ch']", 'bill'); await w(500);
    T(15, await ev("PED.host.we.ch=='bill'&&!!PED.host.pose(PED,0)&&PED.host.we.p.ci==CRDEF.bill.ci&&PED.host.we.p.cur==3"), 'Select a character holding that weapon: Bill holds the Rifle in the preview');
    // 16 + 17
    await ev("PED.pv.anim=0;PED.pv.play=0;PED.pv.t=0.1;peUIPrev();0"); await w(300);
    const hv = () => ev("(()=>{const c=document.querySelector('#pepc'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=0;for(let i=0;i<d.length;i+=4)h=(h*31+d[i]+d[i+1]*3+d[i+2]*7+d[i+3])|0;return h})()"), h0 = await hv();
    await pg.click("#pehs .wenp button:has-text('up')"); await w(300);
    const mv = await ev("(()=>{const X=PED.host.we,L=weNow(PED),p=X.p;const a=weWear(X.slot,null,null,()=>crSnap(p)),b=weWear(X.slot,L,null,()=>crSnap(p));return [b.T[0]-a.T[0],b.T[1]-a.T[1]]})()");
    T(16, Math.abs(mv[0]) < .01 && Math.abs(mv[1] + 1) < .01, 'Adjust the weapon\'s position by one pixel: MOVE IT IN THE HANDS ▲ moved it exactly 1 px up in the game\'s own drawing (' + mv.map(v => Math.round(v * 100) / 100).join(', ') + ')');
    const h1 = await hv(); await ev("PED.pv.play=1;peUIPrev();0"); const c1 = await ev("PED.pv.t"); await pg.click("#pehs .wenp button:has-text('forward')"); await w(400); const c2 = await ev("PED.pv.t");
    T(17, h1 != h0 && c2 > c1 + .2, 'See the adjustment immediately in the live preview: the preview picture changed at once, and it keeps playing through the next adjustment'); await shot('17-weapon');
    // 18
    await pg.click("#peh button:has-text('GAMEPLAY')"); await w(300); const d0 = await ev("WP[3].d");
    await pg.fill("#pecx input[data-i='host:sn_d']", "9"); await pg.keyboard.press('Tab'); await pg.fill("#pecx input[data-i='host:sn_mag']", "12"); await pg.keyboard.press('Tab'); await pg.fill("#pecx input[data-i='host:sn_rlt']", "0.8"); await pg.keyboard.press('Tab'); await w(250);
    T(18, await ev("PED.D.ext.st.d==9&&PED.D.ext.st.mag==12&&PED.D.ext.st.rlt==0.8") && await ev("WP[3].d") == d0 && await pg.isVisible("#pecx >> text=Not in the game yet"), 'Adjust supported weapon statistics: damage 9, magazine 12, reload 0.8 s in the draft (the game still has ' + d0 + '); unsupported mechanics are listed as planned'); await shot('18-gameplay');
    await pg.keyboard.press('Escape'); await w(200);
    // 19
    await pg.click("#peh button:has-text('TEST IN GAME')"); await w(1500); await pg.mouse.move(1000, 430); await pg.keyboard.press('f'); await pg.keyboard.press('='); await pg.keyboard.press('='); await pg.keyboard.press('z'); await w(300); const z0 = await ev("zs.length");
    await pg.mouse.down(); await w(3000); await pg.mouse.up(); await w(300); const st19 = await ev("JSON.stringify(trStats())"), s19 = JSON.parse(st19); await shot('19-weapon-test');
    T(19, z0 == 3 && s19.hit == 9 && s19.magMax == 12 && s19.kills >= 1 && s19.total > 0 && await ev("mode=='play'&&P.cur==3"), 'Test the weapon against zombies: 3 zombies put down and held still, shot with the draft Rifle (9 a hit, 12 in the magazine): ' + s19.kills + ' killed, ' + Math.round(s19.total * 10) / 10 + ' health taken off them');
    await pg.keyboard.press('Escape'); await w(400); await pg.click("button:has-text('BACK TO THE EDITOR')"); await w(700);
    // 20
    await pg.click("#peh button:has-text('FILE')"); await w(200); await pg.click("#peask button:has-text('MAKE A NEW WEAPON FROM THIS')"); await w(700);
    const mine = await ev("WEMINE.length==1&&WEMINE[0].name=='New Rifle'&&WEMINE[0].from==3&&WEMINE[0].id");
    await pg.click("#peh button[data-a=save]"); await w(500); await pg.click("#peh button[data-a=back]"); await w(800); await pg.click(".sech button:has-text('My weapons')"); await w(400); await pg.click("#well .wzlb:has-text('New Rifle')"); await opened();
    await ev("peSetColor([255,60,60,255]);peTool('pencil',1);0"); await clickPx(20, 10); await w(150); await pg.click("#peh button[data-a=save]"); await w(600);
    T(20, !!mine && await ev("PED.host.id=='wpn:m'+WEMINE[0].id&&PED.D.ext.st.d==9&&PED.D.ext.st.n=='New Rifle'&&!peDirty(PED.D)") && await ev("(async()=>!!(await peDraftLoad(PED.host.id)).draft)()") && await ev(GAME) == game0, 'Duplicate an existing weapon and create a new draft weapon: "New Rifle" made from the Rifle (damage 9 kept), changed and saved as its own draft; the game\'s weapons are untouched');
    // 21
    await pg.click("#peh button[data-a=back]"); await w(700); await pg.click(".sech button:has-text('All')"); await w(300); await pg.click("#well .wzlb:has-text('Rifle') >> nth=0"); await opened();
    const hadW = await ev("peExtChanged(PED.D)"); await pg.click("#pe button[data-a=reva]"); await w(200); await pg.click("#peask button.go"); await w(300);
    const okW = await ev("peChanged(PED.D,[0])==0&&!peExtChanged(PED.D)&&PED.D.ext.st.d==WP[3].d"); await pg.click("#peh button[data-a=save]"); await w(500);
    await pg.click("#peh button[data-a=back]"); await w(700); await pg.keyboard.press('Escape'); await w(300); await pg.click("button.wzt:has-text('SPRITE EDITOR')"); await w(400); await pg.click("button.wzlb:has-text('Dave')"); await opened();
    const hadS = await ev("peChanged(PED.D,PED.D.frames.map((_,i)=>i))"); await pg.click("#pe button[data-a=reva]"); await w(200); await pg.click("#peask button.go"); await w(300);
    const okS = await ev("peChanged(PED.D,PED.D.frames.map((_,i)=>i))==0"); await pg.click("#peh button[data-a=save]"); await w(500);
    T(21, hadW && okW && hadS > 0 && okS && await ev(GAME) == game0 && await ev(ATLAS('dave')) == atlas0, 'Restore original assets: RESTORE ORIGINAL put the Rifle (picture, points, numbers) and Dave (' + hadS + ' px) back; the game\'s own weapons and Dave\'s sheet are exactly as at the start');
    await pg.click("#peh button[data-a=back]"); await w(700);
    // 22
    { await ev("(async()=>{await wsHome()})()"); await w(400); await pg.click("button.wzt:has-text('MAP EDITOR')"); await w(500); await ev("(async()=>{wsNew();WSN.name='Acceptance';await wsCreate()})()"); await w(1500);
      const mapOk = await ev("mode=='edit'&&!!ED&&ED.d.name=='Acceptance'"); await shot('22-map-editor'); await ev("(async()=>{edClose()})()"); await w(800); const mapBack = await ev("mode=='menu'&&UIS=='ws'&&CML.some(e=>e.meta.name=='Acceptance')");
      await ev("(async()=>{const e=CML.find(e=>e.meta.name=='Acceptance');if(e&&typeof cmDel=='function')try{await cmDel(e.id)}catch(x){};await wsHome()})()"); await w(500);
      await pg.click("button.wzt:has-text('PROP EDITOR')"); await w(800); const propOk = await ev("!!document.getElementById('ps')&&!!PST"); await shot('22-prop-studio'); await ev("PST.dirty=false;psBack();0"); await w(400);
      // a normal game: start, move, shoot
      await ev("menu();0"); await w(300); await ev("start();0"); await w(1500); await pg.mouse.move(1000, 400); await pg.mouse.down(); await pg.keyboard.down('d'); await w(2500); await pg.keyboard.up('d'); await pg.mouse.up(); await w(200);
      const play = await ev("mode=='play'&&!TRX&&P.hp>0&&WP.length==" + JSON.parse(game0)[0].length); await shot('22-game'); await ev("try{mode='menu';menu()}catch(e){};0"); await w(300);
      T(22, mapOk && mapBack && propOk && play && !errs.length, 'Map Editor, Prop Editor and the game still work: a new map opened in the Map Editor and was saved, Prop Studio opened, and a normal run started, moved and fired with no page error (the full test suite covers the rest)') }

    // ----- Phase 5 extras -----
    // every character and every weapon opens unchanged
    { const r = await ev("(async()=>{let c=0,bad=[];for(const id of Object.keys(CRDEF)){const D0=CRDEF[id];try{await crImg0(D0)}catch(e){}let px=D0.px;for(let k=0;k<40&&!px;k++){await new Promise(r=>setTimeout(r,100));px=D0.px}if(!px){bad.push(id+':no sheet');continue}const F=seAtlasCut(px,D0.j),J2=seAtlasJoin(F,D0.j);if(J2.w!=px.w||J2.h!=px.h||!peSame(J2,px))bad.push(id);c++}let g=0;for(let i=0;i<WP.length;i++){const s=weSrcGame(i);if(!s){bad.push('gun'+i);continue}const H0=weHost(s),L=weLookOf(H0.doc.frames[0],H0.doc.ext);if(!L||!peSame(L.b,s.look.b)||JSON.stringify(L.pts)!=JSON.stringify(s.look.pts))bad.push('gun'+i);g++}return {c,g,bad}})()");
      T(0, r.c >= 28 && r.g >= 19 && !r.bad.length, 'Asset compatibility: all ' + r.c + ' characters cut into frames and joined back are the same sheet, and all ' + r.g + ' weapons open and go back as the same picture and points' + (r.bad.length ? ' — NOT: ' + r.bad.join(', ') : '')) }
    // memory: open and close both editors many times
    { const heap = async () => { await ev("window.gc&&window.gc()"); await w(150); return ev("performance.memory?performance.memory.usedJSHeapSize/1048576:0") }, cnt = () => ev("document.querySelectorAll('canvas').length");
      await ev("(async()=>{await peDraftClear('char:dave');await peDraftClear('wpn:g3')})()"); const round = async () => { await ev("(async()=>{await seOpen('bill')})()"); await opened(); await ev("peClose();0"); await ev("(async()=>{await weOpen(5)})()"); await opened(); await ev("peClose();0") };
      for (let i = 0; i < 3; i++) await round(); const m0 = await heap(), c0 = await cnt(); for (let i = 0; i < 12; i++) await round(); const m1 = await heap(), c1 = await cnt();
      T(0, c1 <= c0 && (m0 == 0 || m1 - m0 < 25), 'Memory: 12 more open-and-close rounds of both editors left no canvases behind (' + c0 + ' → ' + c1 + ') and the heap ' + (m0 ? 'went from ' + m0.toFixed(0) + ' to ' + m1.toFixed(0) + ' MB' : 'could not be measured here')) }
    // speed: the editor drawing with the preview running, at 32x
    { await ev("(async()=>{await seOpen('dave')})()"); await opened(); await ev("peZoomTo(32);PED.pv.play=1;PED.pv.anim=0;peUIPrev();0"); await w(300);
      const r = await ev("(async()=>{const E=PED;let n=0,t0=performance.now(),worst=0,last=t0;await new Promise(res=>{const f=()=>{const t=performance.now();worst=Math.max(worst,t-last);last=t;n++;peRedraw();if(t-t0<2000)requestAnimationFrame(f);else res()};requestAnimationFrame(f)});const a=performance.now();for(let i=0;i<200;i++)peDraw();const one=(performance.now()-a)/200;const b=performance.now();for(let i=0;i<200;i++)E.host.pose(E,i/30).paint('mod');const pv=(performance.now()-b)/200;return {fps:n/2,worst,one,pv}})()");
      T(0, r.one < 8 && r.pv < 4, 'Speed: one redraw of the 32× canvas takes ' + r.one.toFixed(2) + ' ms and one game-drawn preview frame ' + r.pv.toFixed(2) + ' ms (' + Math.round(r.fps) + ' frames a second in this headless browser, slowest gap ' + Math.round(r.worst) + ' ms)'); await ev("peClose();0") }
    await ev("(async()=>{for(const r of (typeof WEMINE!='undefined'?WEMINE.slice():[]))await weMineDel(r.id);await peDraftClear('char:dave');await peDraftClear('wpn:g3')})()"); await w(300);
  } catch (e) { T(0, false, 'the run crashed: ' + (e && e.stack || e)) }
  T(0, !errs.length, errs.length ? 'page errors: ' + errs.join(' | ') : 'no page errors in the whole run');
  const n22 = res.filter(r => r[0] && r[1]).length; console.log('\nACCEPTANCE ' + n22 + ' of 22 passed' + (bad ? ' · ' + bad + ' check(s) failed' : ' · all extra checks passed'));
  if (process.env.REPORT) fs.writeFileSync(process.env.REPORT, JSON.stringify(res, null, 1));
  await br.close(); process.exit(bad ? 1 : 0);
})();
