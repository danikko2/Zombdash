// Pixel editor check in a real browser: opens Dave in the Sprite Editor and works it with a real mouse and keyboard
// (one-pixel edits, the eyedropper, typed and wheel colours, opacity, undo/redo, a one-pixel nudge, all eight directions,
// the live preview's clock, drafts, recovery, restore original), then the Rifle in the Weapon Editor (one pixel, grip points,
// a one-pixel move in the hands, hold, recoil, size, gameplay numbers, draft, test in the game, a weapon of your own), then SIDE BY SIDE
// (the next frame beside Dave's walk, picking colours off it, EDIT THIS ONE; the Pistol beside the Rifle). The Node suites can't click or measure a real canvas.
//   node tools/pe-check.js            (DSF=2 node tools/pe-check.js for a high-density screen; SHOT=out.png, SHOTB=out.png (side by side) for a picture)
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

  // ===== the Weapon Editor =====
  {
  const game0 = await ev("JSON.stringify([WP,MAG,RLT,AMT,FSN,FS,CRGHOLD,Object.keys(CRGX)])");
  const pvHash = () => ev("(()=>{const c=document.querySelector('#pepc'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=0;for(let i=0;i<d.length;i+=4)h=(h*31+d[i]+d[i+1]*3+d[i+2]*7+d[i+3])|0;return h})()");
  const tip = () => ev("PED.root.querySelector('#petip').textContent");
  const atf = (x, y) => ev(`(()=>{const E=PED,r=E.cv.getBoundingClientRect(),d=peDpr(),c=peCell();return [r.left+(E.ox+(${x})*c)/d,r.top+(E.oy+(${y})*c)/d]})()`);
  await ev("menu();hubTab('ws');0"); await w(300); await pg.click("button.wzt:has-text('WEAPON EDITOR')"); await w(700);
  if (process.env.DBG) console.log('lib', await ev("UIS+' '+document.querySelectorAll('#well .wzlb').length+' '+WP.length+' '+ui.innerHTML.includes('WEAPON EDITOR · WEAPONS')"));
  ok(await ev("UIS=='wss'&&document.querySelectorAll('#well .wzlb').length==WP.length&&ui.innerHTML.includes('WEAPON EDITOR · WEAPONS')"), 'the Weapon Editor tile opens the weapon library, with every weapon');
  await pg.fill("#welq", "rif"); await w(200); ok(await ev("document.querySelectorAll('#well .wzlb').length==2"), 'search narrows it (rif: Rifle, H.Rifle)'); await pg.fill("#welq", ""); await w(150);
  await pg.click(".sech button:has-text('Shotguns')"); await w(200); ok(await ev("[...document.querySelectorAll('#well .wzlb span')].every(e=>/shotgun/i.test(e.textContent))&&document.querySelectorAll('#well .wzlb').length>=2"), 'the groups filter it (Shotguns)'); await pg.click(".sech button:has-text('All')"); await w(200);
  await pg.click("#well .wzlb:has-text('Rifle') >> nth=0"); await opened();
  ok(await ev("PED.host.id=='wpn:g3'&&PED.D.frames.length==1&&!peDirty(PED.D)&&!!PED.host.pose(PED,0)"), 'the Rifle opens: one picture, nothing changed, a survivor holding it in the preview');
  ok(await pg.isVisible("#pe >> text=HOW IT IS HELD") && await pg.isVisible("#pe >> text=POINTS ON THE PICTURE") && await pg.isVisible("#pe >> text=Held by") && !(await pg.isVisible("#pe >> text=SEE-THROUGH FRAMES")), 'its panels: how it is held, the points, who holds it (and no frame tools it has no use for)');
  await ev("PED.pv.anim=0;PED.pv.play=0;PED.pv.t=0.1;peUIPrev();0"); await w(300); const h0 = await pvHash();
  // one pixel of the picture
  const gp = await ev("(()=>{const f=PED.D.frames[0];for(let y=0;y<f.h;y++)for(let x=0;x<f.w;x++)if(f.d[(y*f.w+x)*4+3]==255&&f.d[(y*f.w+x)*4]>60)return [x,y,[...f.d.slice((y*f.w+x)*4,(y*f.w+x)*4+4)]]})()");
  await pg.keyboard.press('i'); await clickPx(gp[0], gp[1]); await w(150);
  ok(await ev("JSON.stringify(PEC.c)") == JSON.stringify(gp[2]), 'the eyedropper takes a pixel\'s exact colour from the weapon (' + gp[2].join() + ')');
  await ev("peSetColor([255,0,255,255]);peUIColor();0"); await pg.keyboard.press('b'); await clickPx(gp[0], gp[1]); await w(250);
  ok(await ev(`JSON.stringify(peGet(PED.D.frames[0],${gp[0]},${gp[1]}))=='[255,0,255,255]'&&peChanged(PED.D,[0])==1`), 'the pencil changes exactly one pixel of it');
  const h1 = await pvHash(); ok(h1 != h0, 'and the survivor in the preview is holding the changed weapon at once');
  ok(await ev("!CRGX[3]") && await ev("JSON.stringify([WP,MAG,RLT,AMT,FSN,FS,CRGHOLD,Object.keys(CRGX)])") == game0, 'while the game\'s own Rifle is untouched');
  await pg.keyboard.press('Control+z'); await w(250); ok(await pvHash() == h0 && await ev("!peDirty(PED.D)"), 'undo puts picture and preview back');
  // the preview keeps running through an edit
  await ev("PED.pv.play=1;PED.pv.anim=1;peUIPrev();0"); await w(400); const t1 = await ev("PED.pv.t"); await pg.keyboard.press('Control+y'); await w(400); const t2 = await ev("PED.pv.t");
  ok(t2 > t1 + .2, 'the walking preview keeps playing through an edit (it does not restart)'); await pg.keyboard.press('Control+z'); await w(150);
  // grip points
  await pg.keyboard.press('t'); await w(100); ok(await ev("PED.tool=='points'"), 'T picks the Grip points tool');
  const p0 = await ev("PED.D.ext.pts.p.slice()"), t0 = await ev("PED.D.ext.pts.t.slice()"), f0 = await ev("PED.D.ext.pts.f.slice()");
  { const a = await atf(p0[0], p0[1]), b = await atf(p0[0] - 2, p0[1] + 1); await pg.mouse.move(...a); await pg.mouse.down(); await pg.mouse.move(...b, { steps: 6 }); await pg.mouse.up(); await w(200) }
  ok(await ev("JSON.stringify(PED.D.ext.pts.p)") == JSON.stringify([p0[0] - 2, p0[1] + 1]) && await ev("PED.D.undo.length==1&&peDirty(PED.D)"), 'dragging the grip moves it by exactly what was dragged (2 left, 1 down), as one undo step');
  ok(await ev("JSON.stringify(PED.D.ext.pts.t)") == JSON.stringify(t0), 'and the barrel tip stays where it was');
  await pg.keyboard.press('ArrowRight'); await w(100); ok(await ev("PED.D.ext.pts.p[0]") == p0[0] - 1, 'an arrow key moves the chosen point one pixel');
  await pg.keyboard.press('Shift+ArrowUp'); await w(100); ok(await ev("PED.D.ext.pts.p[1]") == p0[1] + .5, 'with Shift, half a pixel');
  await pg.fill("#pehs input[data-i='host:pt_t_0']", String(t0[0] + 3)); await pg.keyboard.press('Tab'); await w(150); ok(await ev("PED.D.ext.pts.t[0]") == t0[0] + 3, 'a point can be typed as an exact number');
  await ev("document.activeElement&&document.activeElement.blur();peFocus();0"); for (let i = 0; i < 4; i++) { await pg.keyboard.press('Control+z'); await w(60) } ok(await ev("!peDirty(PED.D)&&JSON.stringify(PED.D.ext.pts.p)") == JSON.stringify(p0), 'undo walks all of it back');
  // one-pixel move in the hands
  await ev("PED.pv.anim=0;PED.pv.play=0;PED.pv.t=0.1;peUIPrev();0"); await w(250); const hA = await pvHash();
  await pg.click("#pehs .wenp button:has-text('up')"); await w(250);
  ok(await ev("JSON.stringify([PED.D.ext.pts.p,PED.D.ext.pts.f,PED.D.ext.pts.t])") == JSON.stringify([[p0[0], p0[1] + 1], [f0[0], f0[1] + 1], t0]) && /1 px up/.test(await tip()) && await ev("PED.D.ext.hold!='shoulder'||!!PED.D.ext.pts.s"), 'MOVE IT IN THE HANDS ▲ moves the weapon exactly one pixel up in the hands, and says how far it is from where it started');
  ok(await pvHash() != hA, 'and the preview shows it');
  { const d = await ev("(()=>{const X=PED.host.we,L=weNow(PED),p=X.p;const a=weWear(X.slot,null,null,()=>crSnap(p)),b=weWear(X.slot,L,null,()=>crSnap(p));return [a.T[0]-b.T[0],a.T[1]-b.T[1]]})()"); ok(Math.abs(d[0]) < .01 && Math.abs(Math.abs(d[1]) - 1) < .01, 'in the game\'s own drawing the weapon sits one pixel higher (barrel tip moved ' + d.map(v => Math.round(v * 100) / 100).join(', ') + ')') }
  await pg.keyboard.press('Control+z'); await w(150);
  // hold, kind, recoil
  await pg.click("#pehs button[data-a='host:hold'][data-k=hip]"); await w(250); ok(await ev("PED.D.ext.hold=='hip'&&PED.D.undo.length==1") && await pvHash() != hA, 'choosing another hold (Hip) changes how it is held in the preview, as one undo step');
  await pg.fill("#pehs input[data-i='host:kickn']", "4"); await pg.keyboard.press('Tab'); await w(200); ok(await ev("PED.D.ext.kick===4") && await pg.isVisible("#pehs >> text=Its own recoil"), 'recoil can be set for this weapon alone');
  await pg.click("#pehs button[data-a='host:kickoff']"); await w(150); ok(await ev("PED.D.ext.kick===null"), 'or handed back to the usual for its kind');
  // size
  const sz0 = await ev("(()=>{const B=seBox(PED.D.frames[0]);return [B.x1-B.x0+1,B.y1-B.y0+1]})()"); await pg.click("#pehs button:has-text('BIGGER')"); await w(250); const sz1 = await ev("(()=>{const B=seBox(PED.D.frames[0]);return [B.x1-B.x0+1,B.y1-B.y0+1]})()");
  ok(sz1[0] == Math.round(sz0[0] * 1.1) && await ev("PED.D.ext.box===null"), 'BIGGER scales the picture a tenth (' + sz0.join('×') + ' → ' + sz1.join('×') + '), points with it'); await pg.keyboard.press('Control+z'); await w(150);
  ok(await ev("(()=>{const B=seBox(PED.D.frames[0]);return B.x1-B.x0+1})()") == sz0[0] && await ev("PED.D.ext.box!==null"), 'undo puts the size back');
  // hold it like another weapon
  await pg.click("#pehs summary:has-text('Hold it like another weapon')"); await w(150); await pg.selectOption("#pehs select[data-i='host:like']", "0"); await pg.click("#pehs button:has-text('USE THAT HOLD')"); await w(250);
  ok(await ev("PED.D.ext.cls=='pistol'&&PED.D.ext.hold==crHold(0)"), 'a positioning preset: hold it like the Pistol'); await pg.keyboard.press('Control+z'); await w(150);
  await pg.click("#pehs button:has-text('SAVE AS A PRESET')"); await w(300); ok(await ev("WEPRE.length==1") && await ev("document.querySelector(\"#pehs select[data-i='host:like']\").innerHTML.includes('Rifle hold')"), 'and a hold can be saved as a preset of your own');
  // gameplay numbers
  await pg.click("#peh button:has-text('GAMEPLAY')"); await w(300);
  ok(await pg.isVisible("#pecx >> text=POWER") && await pg.isVisible("#pecx >> text=MAGAZINE AND RELOAD") && await pg.isVisible("#pecx >> text=STORE AND UNLOCKING") && await pg.isVisible("#pecx >> text=How much health one bullet"), 'GAMEPLAY lists the numbers in groups, each with what it does');
  ok(await pg.isVisible("#pecx >> text=Not in the game yet") && await pg.isVisible("#pecx >> text=knockback"), 'what the game has no rule for yet is listed as planned, not offered as a dead control');
  const d0 = await ev("WP[3].d"), sum0 = await ev("document.querySelector('#wesum').textContent");
  await pg.fill("#pecx input[data-i='host:sn_d']", "12"); await pg.keyboard.press('Tab'); await w(250);
  ok(await ev("PED.D.ext.st.d==12") && await ev("WP[3].d") == d0 && await ev("document.querySelector('#wesum').textContent") != sum0, 'changing Damage changes the draft and the worked-out damage a second, not the game');
  ok(await ev("document.querySelector(\"#pecx input[data-i='host:st_d']\").value=='12'") && await pg.isVisible("#pecx .wegr.ch >> text=Damage"), 'slider and number box stay in step, and the changed row is marked');
  await pg.fill("#pecx input[data-i='host:sn_mag']", "99999"); await pg.keyboard.press('Tab'); await w(200); ok(await ev("PED.D.ext.st.mag==500"), 'a number out of range is kept inside it (magazine 500 at most)');
  await pg.click("#pecx .wegr.ch button[data-k=mag]"); await w(200); ok(await ev("PED.D.ext.st.mag==MAG[3]"), 'each row can be reset on its own');
  await pg.keyboard.press('Escape'); await w(200); ok(await ev("!PED.cx&&!!PED") && await pg.isVisible("#pecv"), 'Esc goes back to the picture (not out of the editor)');
  await pg.keyboard.press('Control+z'); await pg.keyboard.press('Control+z'); await pg.keyboard.press('Control+z'); await w(200); ok(await ev("PED.D.ext.st.d") == d0, 'numbers undo like everything else'); await pg.keyboard.press('Control+y'); await pg.keyboard.press('Control+y'); await pg.keyboard.press('Control+y'); await w(200);
  // draft, back, library badge, reopen
  await pg.click("#pehs .wenp button:has-text('forward')"); await w(150); await pg.click("#peh button:has-text('SAVE DRAFT')"); await w(500);
  ok(await ev("!peDirty(PED.D)") && await ev("(async()=>!!(await peDraftLoad('wpn:g3')).draft)()"), 'SAVE DRAFT keeps picture, points and numbers on this device');
  await pg.click("#peh button[data-a=back]"); await w(800); ok(await ev("UIS=='wss'&&!PED") && await pg.isVisible("#well .wzlb:has-text('Rifle') >> nth=0 >> text=DRAFT"), 'back in the library the Rifle is marked DRAFT');
  await pg.click(".sech button:has-text('With a draft')"); await w(250); ok(await ev("document.querySelectorAll('#well .wzlb').length==1"), 'and With a draft lists it'); await pg.click(".sech button:has-text('All')"); await w(200);
  await pg.click("#well .wzlb:has-text('Rifle') >> nth=0"); await opened();
  ok(await ev("PED.D.ext.st.d==12") && await ev("JSON.stringify(PED.D.ext.pts.p)") == JSON.stringify([p0[0] - 1, p0[1]]) && await ev("peChanged2&&peExtChanged(PED.D)"), 'reopened, the draft is back: damage 12, the weapon one pixel forward');
  // test in the game
  await pg.click("#peh button:has-text('TEST IN GAME')"); await w(1500);
  ok(await ev("mode=='play'&&!!TRX&&TRX.ws.stats==1&&P.cur==3&&WP[3].d==12&&!!CRGX[3]"), 'TEST IN GAME: playing with the draft weapon in hand');
  ok(await ev("!!TRS.sb&&TRS.sb.style.display=='block'&&/Damage per hit\\s+12/.test(TRS.sb.textContent)&&/with reloads/.test(TRS.sb.textContent)"), 'with its numbers on screen (damage per hit 12, damage a second with reloads)');
  await pg.mouse.move(980, 430); await pg.keyboard.press('='); await pg.keyboard.press('z'); await w(300); ok(await ev("zs.length==2"), 'a group of zombies to shoot at');
  await pg.mouse.down(); await w(2200); await pg.mouse.up(); await w(200); ok(await ev("trStats().total>0"), 'shooting them counts real damage (' + await ev("Math.round(trStats().total*10)/10") + ')');
  await pg.keyboard.press('Escape'); await w(400); await pg.click("button:has-text('BACK TO THE EDITOR')"); await w(700);
  ok(await ev("mode=='menu'&&!TRX&&!!PED&&PED.root.style.display!='none'&&PED.D.ext.st.d==12"), 'BACK TO THE EDITOR returns to the weapon, still a draft');
  ok(await ev("JSON.stringify([WP,MAG,RLT,AMT,FSN,FS,CRGHOLD,Object.keys(CRGX)])") == game0, 'and the game\'s Rifle is exactly as it was');
  // to the Sprite Editor and back without losing work
  await ev("peTool('pencil',1);peSetColor([0,255,0,255]);0"); await clickPx(gp[0], gp[1]); await w(200); ok(await ev("peDirty(PED.D)"), '(an unsaved pixel on top of the draft)');
  await pg.click("#pe button[data-a='host:sprite']"); await opened(); ok(await ev("PED.host.id=='char:dave'"), 'Open Dave in the Sprite Editor goes straight there');
  await ev("PED.host.se.gun=3;peUIPrev();0"); await w(300); await pg.click("#pe button[data-a='host:weapon']"); await opened();
  ok(await ev(`PED.host.id=='wpn:g3'&&JSON.stringify(peGet(PED.D.frames[0],${gp[0]},${gp[1]}))=='[0,255,0,255]'&&PED.D.ext.st.d==12&&peDirty(PED.D)`) && !(await pg.isVisible("#peask")), 'and coming back, the unsaved work is there again without being asked');
  // a weapon of your own
  await pg.click("#peh button:has-text('FILE')"); await w(200); ok(await pg.isVisible("#peask >> text=EXPORT THE WEAPON") && await pg.isVisible("#peask >> text=BRING IN A PICTURE") && !(await pg.isVisible("#peask >> text=APPLY TO THE GAME")), 'FILE… has export, import and copies, and no developer part in a player\'s game');
  await pg.click("#peask button:has-text('MAKE A NEW WEAPON FROM THIS')"); await w(600); ok(await ev("WEMINE.length==1&&WEMINE[0].from==3&&WEMINE[0].name=='New Rifle'"), 'MAKE A NEW WEAPON FROM THIS keeps it as a weapon of your own');
  // restore original
  await pg.click("#pe button[data-a=reva]"); await w(200); await pg.click("#peask button.go"); await w(300);
  ok(await ev("peChanged(PED.D,[0])==0&&!peExtChanged(PED.D)&&PED.D.ext.st.d==WP[3].d") && await ev("JSON.stringify(PED.D.ext.pts.p)") == JSON.stringify(p0), 'RESTORE ORIGINAL puts picture, points and numbers back to the game\'s');
  await ev("(async()=>{await peDraftClear('wpn:g3')})()"); await w(200); await ev("PED.D.mark=peTop(PED.D);0"); await pg.click("#peh button[data-a=back]"); await w(800);
  if (await pg.isVisible("#peask")) { await pg.click("#peask button:has-text('LEAVE')").catch(() => {}); await w(500) }
  await pg.click(".sech button:has-text('My weapons')"); await w(400); ok(await ev("document.querySelectorAll('#well .wzlb').length==1") && await pg.isVisible("#well >> text=New Rifle"), 'My weapons lists the new one');
  await pg.click("#well .wzlb:has-text('New Rifle')"); await opened(); ok(await ev("PED.host.id.startsWith('wpn:m')&&PED.D.ext.st.d==12&&PED.D.ext.st.n=='New Rifle'&&PED.host.we.slot==3&&!peDirty(PED.D)"), 'it opens with the numbers it was made with, as its own original');
  await pg.click("#peh button:has-text('GAMEPLAY')"); await w(200); await pg.fill("#pecx input[data-i='host:st_n']", "Longshot"); await pg.keyboard.press('Tab'); await w(200); ok(await ev("PED.D.ext.st.n=='Longshot'"), 'and can be renamed'); await pg.keyboard.press('Escape'); await w(150);
  await ev("PED.D.mark=peTop(PED.D);0"); await pg.click("#peh button[data-a=back]"); await w(800);
  await pg.click("#well .sedl >> nth=0"); await w(150); await pg.click("#well .sedl:has-text('REALLY DELETE?')"); await w(500); ok(await ev("WEMINE.length==0"), 'DELETE asks once more, then removes a weapon of yours');
  // NEW WEAPON from the library
  await pg.click("button:has-text('NEW WEAPON')"); await w(300); ok(await pg.isVisible("text=A new weapon starts as a copy"), 'NEW WEAPON asks for a name and which weapon to start from');
  await pg.fill("#wenn", "Sawn-off"); await pg.selectOption(".wmo select", "2"); await pg.click(".wmo .wmyes"); await opened();
  ok(await ev("PED.host.we.slot==2&&PED.D.ext.st.n=='Sawn-off'&&WEMINE.length==1&&PED.host.kind.includes('YOUR WEAPON')"), 'it opens as your own weapon, a copy of the Shotgun');
  await pg.click("#peh button[data-a=back]"); await w(800); await ev("(async()=>{for(const r of WEMINE.slice())await weMineDel(r.id);await msWrite([['del','kv','wepre']]);WEPRE=[]})()"); await w(300);
  ok(await ev("JSON.stringify([WP,MAG,RLT,AMT,FSN,FS,CRGHOLD,Object.keys(CRGX)])") == game0, 'after all of it the game\'s weapons are exactly as they began');
  // SIDE BY SIDE (S): another frame beside the one being edited, same zoom and place; a click on it picks its colour
  {
    const atB = (x, y) => ev(`(()=>{const E=PED,r=E.bcv.getBoundingClientRect(),d=peDpr(),c=peCell();return [r.left+(E.bs.ox+(${x}+.5)*c)/d,r.top+(E.bs.oy+(${y}+.5)*c)/d]})()`);
    await ev("seOpen('dave');0"); await opened(); if (await ev("PED.bs.on")) { await pg.keyboard.press('s'); await w(150) }
    await ev("(()=>{const D=PED.D,si=D.strips.findIndex(s=>s.n=='West');peGoStrip(si);peGoFrame(D.strips[si].f.find(f=>D.label(f)=='Walk 4'))})()"); await w(200);
    const cw0 = await ev("PED.cv.width"), z0 = await ev("PED.zoom"); await pg.keyboard.press('s'); await w(300);
    ok(await pg.isVisible('#pebs') && await ev("peBsWhat(PED).n") == 'West · Walk 5', 'side by side: S shows the next frame beside Walk 4 (West · Walk 5)');
    ok(await ev("PED.zoom") == z0 && Math.abs(await ev("PED.cv.width-PED.bcv.width")) <= 2 * (+process.env.DSF || 1) && await ev("PED.cv.width") < cw0 * .6, 'two panes of the same width, the zoom kept');
    ok(await ev("(()=>{const t=document.querySelectorAll('.petf.besd');return t.length==1&&t[0].textContent.trim()=='Walk 5'})()"), 'the timeline marks the frame beside');
    const px = await ev("(()=>{const D=PED.D,b=peBsWhat(PED).b,a=D.frames[D.fi];for(let y=0;y<D.h;y++)for(let x=0;x<D.w;x++){const i=(y*D.w+x)*4;if(b.d[i+3]==255&&a.d[i+3]==0)return[x,y,[b.d[i],b.d[i+1],b.d[i+2],255]]}return null})()");
    await ev("peTool('pencil');peSetColor([1,2,3,255])"); const v0 = await ev("PED.D.ver"); let [X, Y] = await atB(px[0], px[1]); await pg.mouse.move(X, Y); await w(80);
    ok(/West · Walk 5 · x \d+ · y \d+/.test(await pg.textContent('#pexy')), 'hovering it, the status line names the frame and pixel');
    await pg.mouse.click(X, Y); await w(150);
    ok(JSON.stringify(await ev("PEC.c")) == JSON.stringify(px[2]) && await ev("PED.tool") == 'pencil' && await ev("PED.D.ver") == v0, 'a click on it picks the exact colour; the Pencil stays, nothing is drawn');
    [X, Y] = await at(px[0], px[1]); await pg.mouse.click(X, Y); await w(150);
    ok(await ev(`JSON.stringify(peGet(PED.D.frames[PED.D.fi],${px[0]},${px[1]}))`) == JSON.stringify(px[2]), 'then a click on Walk 4 draws with it at the same pixel');
    await pg.keyboard.press('Control+z'); await w(150);
    const zA = await ev("PED.zoom"); [X, Y] = await atB(10, 10); await pg.mouse.move(X, Y); await pg.mouse.wheel(0, -120); await w(150); ok(await ev("PED.zoom") > zA, 'the wheel over it zooms both');
    await pg.keyboard.press('0'); await w(150);
    const sf = await ev("PED.D.strips.find(s=>s.n=='South').f.find(f=>PED.D.label(f)=='Walk 4')"); await pg.selectOption('#pebh select', 'f:' + sf); await w(150);
    ok(await ev("peBsWhat(PED).n") == 'South · Walk 4', 'the BESIDE list shows any frame of any direction'); await pg.selectOption('#pebh select', 'next'); await w(150);
    await pg.click('#pebh button:has-text("EDIT THIS ONE")'); await w(200); ok(await ev("PED.D.label(PED.D.fi)") == 'Walk 5' && await ev("peBsWhat(PED).n") == 'West · Walk 4', 'EDIT THIS ONE: Walk 5 is edited, Walk 4 beside');
    await pg.keyboard.press('Shift+S'); await w(200); ok(await ev("PED.D.label(PED.D.fi)") == 'Walk 4' && await ev("peBsWhat(PED).n") == 'West · Walk 5', 'Shift+S swaps back');
    await ev("peRecClear(PED.D.id);PED.D.mark=peTop(PED.D);0");
    await ev("peClose();weOpen(3);0"); await opened(); ok(await pg.isVisible('#pebs') && await ev("peBsWhat(PED).orig==1"), 'the Rifle: still side by side, beside it the picture as it was');
    const pi = await ev("WP.findIndex(x=>x&&x.n=='Pistol')"); await pg.selectOption('#pebh select', 'h:g' + pi); await w(250);
    const pp = await ev("(()=>{const b=peBsWhat(PED).b;for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++){const i=(y*b.w+x)*4;if(b.d[i+3]==255)return[x,y,[b.d[i],b.d[i+1],b.d[i+2],255]]}})()");
    [X, Y] = await atB(pp[0], pp[1]); await pg.mouse.click(X, Y); await w(150); ok(await ev("peBsWhat(PED).n") == 'Pistol' && JSON.stringify(await ev("PEC.c")) == JSON.stringify(pp[2]), 'the Pistol beside the Rifle: a click picks its colour');
    if (process.env.SHOTB) await pg.screenshot({ path: process.env.SHOTB });
    await pg.click('#pebh .pebx'); await w(200); ok(!(await pg.isVisible('#pebs')), '× closes it'); await ev("peClose();0");
  }
  if (process.env.SHOTW) { await ev("weOpen(3)"); await opened(); await pg.screenshot({ path: process.env.SHOTW }) }
  }
  console.log(errs.length ? 'PAGE ERRORS:\n' + errs.join('\n') : 'no page errors'); console.log('TOTAL fails ' + bad + ' of ' + n); await br.close(); process.exit(bad || errs.length ? 1 : 0);
})();
