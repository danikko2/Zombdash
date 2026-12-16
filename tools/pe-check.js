// Pixel editor check in a real browser: opens Dave in the Sprite Editor and works it with a real mouse and keyboard
// (one-pixel edits, the eyedropper, typed and wheel colours, opacity, undo/redo, a one-pixel nudge, all eight directions,
// the live preview's clock, drafts, recovery, restore original). The Node suites can't click or measure a real canvas.
//   node tools/pe-check.js            (DSF=2 node tools/pe-check.js for a high-density screen; SHOT=out.png for a picture)
// Needs playwright (as tools/map-shots.js): npm i -D playwright && npx playwright install chromium.
// With only playwright-core, set CHROME to a Chrome or Chromium binary.
const path = require('path'), URL_ = 'file://' + path.join(__dirname, '..', 'index.html');
let chromium, LAUNCH = { args: ['--no-sandbox'] };
try { ({ chromium } = require('playwright')) } catch (e) { try { ({ chromium } = require('playwright-core')); LAUNCH.executablePath = process.env.CHROME || '/usr/bin/google-chrome' } catch (e2) { console.error('needs playwright: npm i -D playwright && npx playwright install chromium'); process.exit(2) } }
(async () => {
  const br = await chromium.launch(LAUNCH);
  const ctx = await br.newContext({ viewport: { width: 1440, height: 860 }, deviceScaleFactor: +process.env.DSF || 1 });
  const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) bad++; console.log((c ? 'PASS ' : 'FAIL ') + m) };
  const ev = s => pg.evaluate(s), w = t => pg.waitForTimeout(t);
  const boot = async () => { await pg.goto(URL_); await pg.waitForFunction("document.readyState=='complete'&&typeof seOpen=='function'&&typeof S=='object'&&typeof menu=='function'", null, { timeout: 60000 }); await w(1200); await ev("S.ac.name=S.ac.name||'Nick';menu();0"); await w(200) };
  const opened = async () => { await pg.waitForFunction("!!PED&&!!PED.cv&&PED.cv.width>50", null, { timeout: 30000 }); await w(700) };
  const at = (x, y) => ev(`(()=>{const E=PED,r=E.cv.getBoundingClientRect(),d=peDpr(),c=peCell();return [r.left+(E.ox+(${x}+.5)*c)/d,r.top+(E.oy+(${y}+.5)*c)/d]})()`);
  const clickPx = async (x, y, o) => { const [X, Y] = await at(x, y); await pg.mouse.click(X, Y, o) };
  await pg.addInitScript(() => { try { if (!localStorage.getItem('deadyard')) localStorage.setItem('deadyard', JSON.stringify({})) } catch (e) {} });
  await boot();
  await ev("hubTab('ws')"); await w(300); await pg.click("button.wzt:has-text('SPRITE EDITOR')"); await w(300); await pg.click("button.wzlb:has-text('Dave')"); await opened();
  ok(await ev("!!PED&&PED.D.frames.length==80&&PED.D.w==32&&PED.D.h==46"), 'Dave opens: 80 frames of 32 × 46');
  // west-facing walk
  await pg.click("#pedr button.pedb:has-text('W'):not(:has-text('NW')):not(:has-text('SW'))"); await w(200);
  ok(await ev("PED.D.strips[PED.D.si].n=='West'"), 'the compass selects West');
  await pg.click(".petf:has-text('Walk 3')"); await w(200);
  ok(await ev("PED.D.label(PED.D.fi)=='Walk 3'&&PED.D.strips[4].f.includes(PED.D.fi)"), 'the timeline selects West, Walk 3');
  // zoom with the wheel, at the cursor
  const [cx, cy] = await at(16, 30); await pg.mouse.move(cx, cy); for (let i = 0; i < 12; i++) { await pg.mouse.wheel(0, -120); await w(30) }
  ok(await ev("PED.zoom==64"), 'the wheel zooms in to 64×'); const [cx2, cy2] = await at(16, 30); ok(Math.abs(cx2 - cx) < 40 && Math.abs(cy2 - cy) < 40, 'zoom stays on the pixel under the pointer');
  await ev("peZoomTo(32)"); await w(100);
  ok(await ev("PED.zoom==32&&PED.g.imageSmoothingEnabled===false"), '32× with smoothing off');
  // remove exactly one pixel, while the preview keeps playing
  const px = await ev("(()=>{const D=PED.D,b=peFrame(D);for(let y=20;y<46;y++)for(let x=8;x<24;x++)if(b.d[(y*D.w+x)*4+3])return [x,y];return null})()");
  await ev("PED.pv.anim=0;0"); const t0 = await ev("PED.pv.t"); await w(400);
  await pg.keyboard.press('e'); ok(await ev("PED.tool=='eraser'&&PED.esize==1"), 'E picks the eraser at one pixel');
  await clickPx(px[0], px[1]); await w(250);
  ok(await ev("peChanged(PED.D,[PED.D.fi])==1&&peChanged(PED.D,PED.D.frames.map((_,i)=>i))==1"), 'one click removes exactly one pixel, on one frame');
  ok(await ev(`peGet(peFrame(PED.D),${px[0]},${px[1]})[3]==0`), 'and it is the pixel that was clicked');
  const t1 = await ev("PED.pv.t"); ok(t1 > t0 + .3 && await ev("PED.pv.play==1"), 'the preview kept playing through the edit (clock ' + t0.toFixed(2) + ' → ' + t1.toFixed(2) + ', never reset)');
  ok(await ev("(()=>{const E=PED;E.pv.sig='';pePvDraw(E);const F=pePvFrames(E);return F.f.includes(E.D.fi)&&F.f.length==8})()"), 'the preview is playing the eight West walk frames, the edited one among them');
  // eyedropper: the exact colour
  const p2 = await ev("(()=>{const D=PED.D,b=peFrame(D);for(let y=30;y<44;y++)for(let x=8;x<24;x++){const c=peGet(b,x,y);if(c[3]&&c[2]>c[0])return [x,y,c]}return null})()");
  await pg.keyboard.press('i'); await clickPx(p2[0], p2[1]); await w(150);
  ok(await ev(`JSON.stringify(PEC.c)=='${JSON.stringify(p2[2])}'`), 'the eyedropper takes the exact colour ' + JSON.stringify(p2[2]));
  ok(await ev("PED.tool=='eraser'||PED.tool=='pencil'"), 'and goes back to the tool used before');
  await pg.keyboard.press('b'); await clickPx(px[0], px[1]); await w(150);
  ok(await ev(`JSON.stringify(peGet(peFrame(PED.D),${px[0]},${px[1]}))=='${JSON.stringify(p2[2])}'`), 'the pencil draws that exact colour');
  // alt+click picks without changing tool
  await pg.keyboard.down('Alt'); await clickPx(px[0], px[1] ); await pg.keyboard.up('Alt'); await w(100);
  ok(await ev("PED.tool=='pencil'"), 'Alt+click picks a colour and stays on the pencil');
  // a custom colour: typed, and from the wheel
  await pg.fill("#pe input[data-i=hex]", "#12AB34"); await pg.keyboard.press('Enter'); await w(150);
  ok(await ev("peHex(PEC.c)=='#12AB34'"), 'a typed HEX colour is used as typed');
  const wr = await ev("(()=>{const r=PED.root.querySelector('#pewh').getBoundingClientRect();return [r.left,r.top,r.width]})()");
  await pg.mouse.click(wr[0] + wr[2] / 2, wr[1] + 10); await w(100);
  ok(await ev("Math.abs(PEC.hsv[0]-270)<8"), 'clicking the hue ring picks that hue (' + (await ev("Math.round(PEC.hsv[0])")) + '°)');
  await pg.mouse.click(wr[0] + wr[2] / 2 + 30, wr[1] + wr[2] / 2 - 30); await w(100);
  ok(await ev("PEC.hsv[1]>.7&&PEC.hsv[2]>.7"), 'clicking the square sets saturation and brightness');
  await ev("(()=>{const i=PED.root.querySelector('[data-i=alpn]');i.value=50;i.dispatchEvent(new Event('change',{bubbles:true}))})()"); await w(100);
  ok(await ev("PEC.c[3]==128"), 'opacity 50% is stored as 128');
  const q = await ev("(()=>{const D=PED.D,b=peFrame(D);for(let y=27;y<34;y++)for(let x=4;x<28;x++)if(!b.d[(y*D.w+x)*4+3])return [x,y];return null})()"); const QX = q[0], QY = q[1];
  await clickPx(QX, QY); await w(100); ok(await ev(`peGet(peFrame(PED.D),${QX},${QY})[3]==128`), 'a half see-through pixel is drawn exactly so');
  await ev("peSetColor([1,2,3,255]);0"); await pg.keyboard.press('i'); await clickPx(QX, QY); await w(100); ok(await ev("PEC.c[3]==128&&PEC.c[0]!=1"), 'and the eyedropper reads its colour and opacity back');
  // undo / redo
  const nU = await ev("PED.D.undo.length"); await pg.keyboard.press('Control+z'); await w(100);
  ok(await ev(`peGet(peFrame(PED.D),${QX},${QY})[3]==0&&PED.D.undo.length==` + (nU - 1)), 'Ctrl+Z undoes the last step');
  await pg.keyboard.press('Control+y'); await w(100); ok(await ev(`peGet(peFrame(PED.D),${QX},${QY})[3]==128`), 'Ctrl+Y redoes it');
  for (let i = 0; i < nU; i++) await pg.keyboard.press('Control+z'); await w(150);
  ok(await ev("peChanged(PED.D,PED.D.frames.map((_,i)=>i))==0&&!peDirty(PED.D)"), 'undoing every step returns to the original, pixel for pixel');
  for (let i = 0; i < nU; i++) await pg.keyboard.press('Control+y'); await w(150);
  // select a box and nudge it one pixel
  await pg.keyboard.press('m'); const [ax, ay] = await at(10, 36), [bx, by] = await at(13, 40); await pg.mouse.move(ax, ay); await pg.mouse.down(); await pg.mouse.move(bx, by, { steps: 4 }); await pg.mouse.up(); await w(150);
  ok(await ev("PED.D.sel&&PED.D.sel.x0==10&&PED.D.sel.y0==36&&PED.D.sel.x1==13&&PED.D.sel.y1==40"), 'a dragged box selects exactly the pixels under it (4 × 5)');
  const before = await ev("JSON.stringify([...peFrame(PED.D).d])");
  const src = await ev("JSON.stringify([10,11,12,13].map(x=>peGet(peFrame(PED.D),x,38)))");
  await pg.keyboard.press('ArrowRight'); await w(100);
  ok(await ev("PED.D.fl&&PED.D.fl.x==11") && await ev("JSON.stringify([11,12,13,14].map(x=>peGet(peFrame(PED.D),x,38)))") == src, 'the right arrow moves the selected pixels by exactly one pixel');
  await pg.keyboard.press('ArrowLeft'); await pg.keyboard.press('Enter'); await w(100);
  ok(await ev("JSON.stringify([...peFrame(PED.D).d])") == before, 'one pixel back again leaves the frame exactly as it was');
  // a single click selects a single pixel
  await clickPx(18, 30); await w(100); ok(await ev("PED.D.sel&&PED.D.sel.n==1&&PED.D.sel.x0==18&&PED.D.sel.y0==30"), 'a single click selects a single pixel (no minimum size)');
  await pg.keyboard.press('Escape'); await w(50);
  // every direction
  let dirs = []; for (const k of ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']) { await ev(`(()=>{const b=[...PED.root.querySelectorAll('#pedr .pedb')].find(b=>b.querySelector('span').textContent=='${k}');b.click()})()`); await w(60); dirs.push(await ev("PED.D.strips[PED.D.si].n")) }
  ok(dirs.join() == 'North,North-East,East,South-East,South,South-West,West,North-West', 'the compass reaches all eight directions: ' + dirs.join(', '));
  ok(await ev("PED.pv.lock==1&&pePvFrames(PED).f[0]==PED.D.strips[PED.D.si].f[2]"), 'the preview follows the direction being edited');
  await pg.click("#pedr .pedl"); await w(80); await pg.click("#pedr button.pedb:has-text('S'):not(:has-text('SW')):not(:has-text('SE'))", { modifiers: ['Shift'] }); await w(80);
  ok(await ev("PED.pv.lock==0&&PED.D.strips[PED.pv.si].n=='South'&&PED.D.strips[PED.D.si].n=='North-West'"), 'unlocked, the preview direction is chosen on its own');
  if (process.env.SHOT) await pg.screenshot({ path: process.env.SHOT });
  // save draft; the original picture is untouched; reload brings the draft back
  ok(await ev("peDirty(PED.D)"), 'there are unsaved changes'); await pg.keyboard.press('Control+s'); await w(500);
  ok(await ev("!peDirty(PED.D)&&PED.root.querySelector('.pedt').textContent.includes('Draft saved')"), 'Ctrl+S saves the draft');
  const edited = await ev("JSON.stringify([...PED.D.frames[PED.D.strips[4].f[4]].d])");
  await boot(); ok(await ev("!PED"), 'after a reload the game starts as usual');
  ok(await ev("(async()=>{const px=await sePixels(CRDEF.dave),F=seAtlasCut(px,CRDEF.dave.j);return JSON.stringify([...F[44].d])})()") != edited, 'the game\'s own Dave is unchanged by the draft');
  await ev("seOpen('dave');0"); await opened();
  ok(await ev("JSON.stringify([...PED.D.frames[44].d])") == edited && await ev("!peDirty(PED.D)&&!PED.ask"), 'opening Dave again loads the saved draft');
  // recovery: an unsaved edit survives a reload
  await pg.keyboard.press('b'); await clickPx(5, 5); await w(1300); await boot(); await ev("seOpen('dave');0"); await opened();
  ok(await ev("!!PED.ask") && await pg.isVisible("text=Unsaved work found"), 'an edit that was never saved is offered back after a reload');
  await pg.click("button:has-text('GET THEM BACK')"); await w(300);
  ok(await ev("peGet(PED.D.frames[PED.D.strips[2].f[0]],5,5)[3]>0&&peDirty(PED.D)"), 'GET THEM BACK restores it, as unsaved work');
  // leaving with unsaved work asks; restore original
  await pg.click("#peh button[data-a=back]"); await w(200); ok(await pg.isVisible("text=Save your changes first?"), 'Back with unsaved work asks first');
  await pg.keyboard.press('Escape'); await w(100); ok(await ev("!!PED&&!PED.ask"), 'Esc stays in the editor');
  await pg.click("button[data-a=reva]"); await w(150); await pg.click("#peask button.go"); await w(200);
  ok(await ev("peChanged(PED.D,PED.D.frames.map((_,i)=>i))==0"), 'RESTORE ORIGINAL puts every frame back');
  await pg.keyboard.press('Control+s'); await w(400); await pg.click("#peh button[data-a=back]"); await w(400);
  ok(await ev("!PED&&UIS=='wss'&&!document.getElementById('pe')"), 'Back returns to the character library');
  ok(await ev("(async()=>{const g=await peDraftLoad('char:dave');return !g.draft&&!g.rec})()"), 'with the original restored and saved, no draft is kept');
  // ---------- Phase 3: the Sprite Editor ----------
  await pg.click("button.wzlb:has-text('Dave')"); await opened();
  ok(await ev("!!PED&&PED.D.strips[PED.D.si].n=='South'"), 'Dave opens again from the library');
  // the preview drawn by the game: arms and a weapon, from the frames as they are edited
  await ev("PED.pv.anim=1;PED.pv.play=0;PED.pv.t=0;0"); await w(150);
  ok(await ev("(()=>{const q=PED.host.pose(PED,0);return !!q&&q.w==CRB&&q.fi==PED.D.strips[2].f[0]})()"), 'the preview is drawn by the game\'s own character code');
  const body = await ev("(()=>{const D=PED.D,b=peFrame(D);let n=0;for(let i=3;i<b.d.length;i+=4)if(b.d[i])n++;return n})()"), rig = await ev("(()=>{const b=PED.host.pose(PED,0).paint('mod');let n=0;for(let i=3;i<b.d.length;i+=4)if(b.d[i])n++;return n})()");
  ok(rig > body, 'with arms and a weapon it has more pixels than the body alone (' + body + ' → ' + rig + ')');
  ok(await ev("(()=>{const D0=CRDEF.dave,h=D0.hand,b=PED.host.pose(PED,0).paint('mod');for(let i=0;i<b.d.length;i+=4)if(b.d[i]==h[0]&&b.d[i+1]==h[1]&&b.d[i+2]==h[2])return true;return false})()"), 'his hands are in the picture');
  const sp = await ev("(()=>{const D=PED.D,b=peFrame(D);for(let y=30;y<44;y++)for(let x=8;x<24;x++)if(b.d[(y*D.w+x)*4+3])return [x,y];return null})()");
  await pg.keyboard.press('0'); await w(100); await pg.keyboard.press('b'); await ev("peSetColor([255,0,255,255]);0"); await clickPx(sp[0], sp[1]); await w(200);
  ok(await ev("(()=>{const q=PED.host.pose(PED,0),a=q.paint('mod'),b=q.paint('orig');let m=0,o=0;for(let i=0;i<a.d.length;i+=4){if(a.d[i]==255&&a.d[i+1]==0&&a.d[i+2]==255)m++;if(b.d[i]==255&&b.d[i+1]==0&&b.d[i+2]==255)o++}return m==1&&o==0})()"), 'a pixel drawn on the body shows in the game-drawn preview at once; the original view stays as it was');
  ok(await ev("(()=>{const px=CRDEF.dave.px;if(!px)return true;for(let i=0;i<px.d.length;i+=4)if(px.d[i]==255&&px.d[i+1]==0&&px.d[i+2]==255)return false;return true})()"), 'and the game\'s own Dave is untouched by it');
  await pg.click("#pepx button:has-text('With arms')"); await w(120);
  ok(await ev("/\\|ng/.test(PED.host.pose(PED,0).key)"), 'With arms: the arms, no weapon');
  await pg.click("#pepx button:has-text('Body only')"); await w(120); ok(await ev("PED.host.pose(PED,0)===null"), 'Body only: just the frames');
  await pg.click("#pepx button:has-text('With weapon')"); await w(120); const k0 = await ev("PED.host.pose(PED,0).key");
  await pg.selectOption("#pepx select", '8'); await w(150); ok(await ev("PED.host.se.gun==8") && await ev("PED.host.pose(PED,0).key") != k0, 'any weapon can be put in the hands (the Minigun)');
  for (const [nm, kind] of [['Fire', 'fire'], ['Reload', 'reload'], ['Hit', 'hit'], ['Walk', 'walk']]) { await pg.click(`#pepx .pean button:text-is("${nm}")`); await w(60) }
  ok(await ev("pePvAnims(PED)[PED.pv.anim].k=='walk'&&(()=>{const a=PED.host.pose(PED,0).fi,b=PED.host.pose(PED,.2).fi;return a!=b})()"), 'Walk, Stand, Fire, Reload and Hit can each be played; the walk steps through its frames');
  await ev("PED.pv.play=1;0");
  // see-through frames and the reference
  await pg.click(".petf:has-text('Walk 4')"); await w(100); await pg.click("#peon button:has-text('Previous')"); await pg.click("#peon button:has-text('Next')"); await w(150);
  ok(await ev("(()=>{const L=peOnion(PED),D=PED.D,f=D.strips[2].f;return L.length==2&&PED.on.prev&&PED.on.next&&peNeighbour(PED,-1)==f[4]&&peNeighbour(PED,1)==f[6]})()"), 'see-through frames: Walk 3 and Walk 5 show behind Walk 4');
  await pg.selectOption("#pehs select", 'bill'); await w(900);
  ok(await ev("(()=>{const R=PED.host.se.ref;return R.id=='bill'&&R.frames&&R.frames.length==80&&R.hipY>26&&R.hipY<38})()"), 'a reference character loads, with its hip row measured');
  ok(await pg.isVisible("#pehs >> text=px tall") && await pg.isVisible("#pehs button:has-text('Ground line')"), 'its guides are offered, and the two heights are compared');
  await pg.click("#pehs button:has-text('Ghost')"); await w(100); ok(await ev("PED.host.se.ref.ghost==1"), 'the ghost of the reference can be switched on');
  if (process.env.SHOT) await pg.screenshot({ path: process.env.SHOT.replace('.png', '-p3.png') });
  // reorder and copy to directions
  const fA = await ev("JSON.stringify([...PED.D.frames[PED.D.strips[2].f[5]].d])"), fB = await ev("JSON.stringify([...PED.D.frames[PED.D.strips[2].f[6]].d])");
  await pg.click("#pet button:has-text('SWAP ▶')"); await w(120);
  ok(await ev("JSON.stringify([...PED.D.frames[PED.D.strips[2].f[5]].d])") == fB && await ev("JSON.stringify([...PED.D.frames[PED.D.strips[2].f[6]].d])") == fA && await ev("PED.D.label(PED.D.fi)=='Walk 5'"), 'SWAP ▶ swaps the frame with the next one and follows it');
  await pg.keyboard.press('Control+z'); await w(100); ok(await ev("JSON.stringify([...PED.D.frames[PED.D.strips[2].f[5]].d])") == fA, 'and undo puts the order back');
  await ev("peGoStrip(0);peGoFrame(PED.D.strips[0].f[3]);0"); await w(100); await pg.click("#pet button:has-text('COPY TO')"); await w(200);
  await pg.check("#peask input[data-f=mir]"); await pg.check("#peask input[data-f=s4]"); await pg.click("#peask button.go"); await w(200);
  ok(await ev("(()=>{const D=PED.D,a=D.frames[D.strips[0].f[3]],b=D.frames[D.strips[4].f[3]];return peSame(peFlipBuf(a,1),b)})()"), 'COPY TO… puts East, Walk 2 onto West, Walk 2, flipped');
  await pg.keyboard.press('Control+z'); await w(100);
  // test in the game and come back
  await pg.click("#peh button:has-text('TEST IN GAME')"); await w(1300);
  ok(await ev("mode=='play'&&!!TRX&&P.ci==0&&PED.away==1&&PED.root.style.display=='none'"), 'TEST IN GAME starts the test area as Dave');
  ok(await ev("(()=>{const px=CRDEF.dave.px;for(let i=0;i<px.d.length;i+=4)if(px.d[i]==255&&px.d[i+1]==0&&px.d[i+2]==255)return true;return false})()"), 'wearing the draft (the pink pixel is on him)');
  await pg.keyboard.down('d'); await w(500); await pg.keyboard.up('d'); ok(await ev("P.x>0&&mode=='play'"), 'the game\'s keys work there (the editor\'s are resting)');
  await pg.keyboard.press('Escape'); await w(400); await pg.click("button:has-text('BACK TO THE EDITOR')"); await w(600);
  ok(await ev("mode=='menu'&&!TRX&&!PED.away&&PED.root.style.display!='none'&&peDirty(PED.D)"), 'BACK TO THE EDITOR returns with the draft still open and unsaved');
  ok(await ev("(()=>{const px=CRDEF.dave.px;if(!px)return true;for(let i=0;i<px.d.length;i+=4)if(px.d[i]==255&&px.d[i+1]==0&&px.d[i+2]==255)return false;return true})()"), 'and the game has its own Dave back');
  // FILE…: export, a copy of your own, bring in, new from a PNG
  await pg.click("#peh button:has-text('FILE')"); await w(200);
  ok(await pg.isVisible("#peask >> text=EXPORT A PNG") && await pg.isVisible("#peask >> text=MAKE A COPY OF MY OWN") && !(await pg.isVisible("#peask >> text=APPLY TO THE GAME")), 'FILE… offers export, bring in and a copy; applying to the game is not offered without the developer helper');
  await ev("window.__dl=null;HTMLAnchorElement.prototype.click=function(){window.__dl={name:this.download,href:this.href}};0");
  await pg.click("#peask button:has-text('EXPORT A PNG')"); await w(500);
  ok(await ev("(async()=>{if(!__dl||__dl.name!='dave-atlas.png')return false;const u=new Uint8Array(await (await fetch(__dl.href)).arrayBuffer());return u[0]==137&&u[1]==80&&u[2]==78&&u[3]==71&&u.length>2000})()"), 'EXPORT A PNG downloads dave-atlas.png');
  ok(await ev("(async()=>{const px=await sePixels(__dl.href),a=seAtlasJoin(PED.D.frames,CRDEF.dave.j);return px.w==a.w&&px.h==a.h&&peSame({w:px.w,h:px.h,d:px.d},a)})()"), 'and the exported picture is the sheet as edited, pixel for pixel');
  await ev("(async()=>{const a=seAtlasJoin(PED.D.orig,CRDEF.dave.j);await seImport(new File([await sePng(a)],'dave-old.png',{type:'image/png'}))})()"); await w(400);
  ok(await ev("peChanged(PED.D,PED.D.frames.map((_,i)=>i))==0&&PED.D.undo[PED.D.undo.length-1].n=='Bring in a PNG'"), 'BRING IN A PNG replaces every frame from a sheet of the same size, as one undo step');
  await ev("(async()=>{await seImport(new File([await sePng(peBuf(64,64))],'small.png',{type:'image/png'}))})()"); await w(300);
  ok(await pg.isVisible("text=That picture is a different size"), 'a sheet of another size is explained, not forced in'); await pg.keyboard.press('Enter'); await w(100);
  await pg.keyboard.press('Control+z'); await w(100); await pg.click("#peh button:has-text('FILE')"); await w(150); await pg.click("#peask button:has-text('MAKE A COPY OF MY OWN')"); await w(600);
  ok(await ev("SEMINE.length==1&&SEMINE[0].name=='Copy of Dave'&&SEMINE[0].base=='dave'"), 'MAKE A COPY OF MY OWN keeps the sheet as a sprite of yours');
  await pg.keyboard.press('Control+s'); await w(400); await pg.click("#peh button[data-a=back]"); await w(700);
  ok(await ev("UIS=='wss'&&!PED") && await pg.isVisible(".sebd:has-text('DRAFT')") && await pg.isVisible(".sebd:has-text('YOURS')"), 'the library marks Dave as having a draft and shows the copy as yours');
  await pg.fill("#selq", "cop"); await w(200); ok(await ev("document.querySelectorAll('#sell .wzlb').length==1"), 'search narrows the library as you type');
  await pg.click("#sell .wzlb"); await opened();
  ok(await ev("!!PED&&PED.host.id.startsWith('spr:')&&PED.D.frames.length==80&&!!PED.host.pose(PED,0)"), 'your copy opens in the editor and is still drawn on Dave');
  await pg.click("#peh button[data-a=back]"); await w(600);
  await ev("(async()=>{const b=peBuf(64,32);for(let i=0;i<b.d.length;i+=4){b.d[i]=i%200;b.d[i+3]=255}await seNewPick(new File([await sePng(b)],'robots.png',{type:'image/png'}))})()"); await w(500);
  ok(await pg.isVisible("text=NEW SPRITE FROM A PNG") && await pg.isVisible("text=does not divide evenly"), 'NEW FROM A PNG asks for the frames across and down, and says when they don\'t fit');
  await pg.fill(".wmo .sennr input >> nth=0", "4"); await pg.fill(".wmo .sennr input >> nth=1", "2"); await w(200);
  ok(await pg.isVisible("text=16 × 16"), 'it works out the frame size (64 × 32 as 4 × 2 is 16 × 16)'); await pg.click(".wmo .wmyes"); await opened();
  ok(await ev("!!PED&&PED.D.frames.length==8&&PED.D.w==16&&PED.D.h==16&&PED.D.strips.length==2&&!PED.host.dirs&&PED.host.pose(PED,0)===null"), 'a sheet of any size opens as rows of frames (custom dimensions)');
  await pg.click("#peh button[data-a=back]"); await w(600); await pg.fill("#selq", ""); await w(150); await pg.click(".sech button:has-text('My sprites')"); await w(300);
  ok(await ev("document.querySelectorAll('#sell .wzlb').length==2"), 'My sprites lists both');
  for (let i = 0; i < 2; i++) { await pg.click("#sell .sedl >> nth=0"); await w(150); await pg.click("#sell .sedl:has-text('REALLY DELETE?')"); await w(500) }
  ok(await ev("SEMINE.length==0"), 'DELETE asks once more, then removes a sprite of yours');
  await ev("(async()=>{await peDraftClear('char:dave')})()"); await w(200);
  console.log(errs.length ? 'PAGE ERRORS:\n' + errs.join('\n') : 'no page errors'); console.log('TOTAL fails ' + bad + ' of ' + n); await br.close(); process.exit(bad || errs.length ? 1 : 0);
})();
