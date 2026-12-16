// The Workshop selection screen (ui/workshop-home.js): one tile per editor, the way in and back out of each,
// the "being built" pages with the real character and weapon libraries, the editor list (WSED) and the unsaved-changes guard.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const fails = []; let n = 0;
global.__zdOk = (c, m) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m) };
(async () => {
try {
  H.runSuite(`
boot();
globalThis.__zdW=(async()=>{
const ok=(c,m)=>__zdOk(c,m),hx=()=>ui.innerHTML,cnt=(re)=>(hx().match(re)||[]).length,settle=async()=>{for(let q=0;q<30;q++)await 0};
S.ac.name=S.ac.name||'Tester';menu();
ok(UIS=='hub'&&hx().includes("hubTab('ws')"),'the main menu has one Workshop tab and no editor buttons of its own');
ok(!/MAP EDITOR|PROP EDITOR|SPRITE EDITOR|WEAPON EDITOR/.test(hx()),'the main menu itself stays clean');
// ----- the selection screen -----
hubTab('ws');
ok(UIS=='wsh'&&HUBX=='ws'&&mode=='menu','Workshop opens the selection screen');
ok(['MAP EDITOR','PROP EDITOR','SPRITE EDITOR','WEAPON EDITOR'].every(n=>hx().includes('<span class=wzn>'+n+'</span>'))&&cnt(/class="wzt/g)==4,'four tiles: Map, Prop, Sprite and Weapon Editor');
ok(['Create, modify, and test maps.','Create and modify environmental assets.','Create, modify, and animate character sprites.','Create, modify, configure, and test weapons.'].every(t=>hx().includes(t)),'each tile says what its editor is for');
ok(hx().includes('MAIN MENU')&&hx().includes('onclick="sfx(\\'click\\');menu()"'),'the Workshop has a Back to Main Menu button');
ok(cnt(/BEING BUILT · PHASE 3/g)==0&&cnt(/BEING BUILT · PHASE 4/g)==1,'the editor not built yet says so on its tile');
ok(nxKey('q')&&HUBX=='prog'&&nxKey('e')&&HUBX=='ws'&&UIS=='wsh','Q and E still switch tabs, and come back to the selection screen');
ok(nxKey('escape')&&UIS=='hub','Esc on the selection screen goes to the main menu');
// ----- Map Editor -----
hubTab('ws');wsEdGo('map');await settle();
ok(UIS=='ws'&&hx().includes('MAP EDITOR · YOUR MAPS')&&hx().includes('NEW MAP')&&hx().includes('IMPORT'),'the Map Editor tile opens your maps, as before');
ok(hx().includes('onclick="sfx(\\'click\\');wsHome()"')&&hx().includes('WORKSHOP<span class=kc>ESC'),'your maps has a Back to Workshop button');
ok(nxKey('escape')&&UIS=='wsh','Esc there goes back to the selection screen, not out to the main menu');
await workshop();wsNew();WSN.name='Tile Test';await wsCreate();
ok(mode=='edit'&&ED&&ED.d.name=='Tile Test','a new map still opens the map editor');
edClose();await settle();
ok(mode=='menu'&&UIS=='ws'&&CML.some(e=>e.meta.name=='Tile Test'),'closing the map editor comes back to your maps with the map saved');
// ----- Prop Editor -----
await wsHome();wsEdGo('prop');await settle();
ok(document.getElementById('ps')&&PST,'the Prop Editor tile opens Prop Studio');
PST.dirty=false;ok(!wsUnsaved().length,'a saved prop is not unsaved work');
PST.dirty=true;ok(wsUnsaved().length==1&&/Prop Editor/.test(wsUnsaved()[0]),'an edited prop counts as unsaved work (closing the page asks first)');
psBack();ok(PST,'Back with unsaved changes asks first and stays');
PST.dirty=false;psBack();
ok(!PST&&UIS=='wsh'&&mode=='menu','Back from Prop Studio returns to the Workshop');
// ----- Sprite Editor: the character library; Weapon Editor: being built, its library loaded from the game -----
wsEdGo('sprite');await settle();
ok(UIS=='wss'&&hx().includes('SPRITE EDITOR · CHARACTERS')&&!hx().includes('BEING BUILT'),'the Sprite Editor tile opens the character library');
ok(cnt(/data-wzc=/g)==Object.keys(CRDEF).length&&Object.keys(CRDEF).length>=28&&hx().includes('<span>Dave</span>')&&hx().includes('<span>The Mayor</span>'),'it lists every character on the character system ('+Object.keys(CRDEF).length+'), by name');
ok(cnt(/onclick="seOpen\\('/g)==Object.keys(CRDEF).length,'and every one opens in the editor');
ok(hx().includes('onclick="sfx(\\'click\\');wsHome()"'),'with a Back to Workshop button');
ok(nxKey('escape')&&UIS=='wsh','Esc goes back to the Workshop');
wsEdGo('weapon');
ok(UIS=='wss'&&hx().includes('WEAPON EDITOR · LIBRARY')&&hx().includes('BEING BUILT · PHASE 4')&&cnt(/data-wzg=/g)==WP.length&&hx().includes('<span>Shotgun</span>'),'the Weapon Editor page lists every weapon ('+WP.length+')');
ok(hx().includes('BACK TO WORKSHOP'),'and has a Back to Workshop button');
// ----- the list of editors: a new one is one entry -----
WSED.push({id:'fx',n:'EFFECT EDITOR',k:'TEST',d:'A fifth editor.',c:'--na',go:()=>{globalThis.__fx=1}});
await wsHome();
ok(cnt(/class="wzt/g)==5&&hx().includes('EFFECT EDITOR')&&hx().includes('--n:5'),'adding an entry to WSED adds a tile');
wsEdGo('fx');ok(globalThis.__fx==1,'and the tile opens it');
WSED.pop();
// ----- the guard -----
wsGuard('t1',()=>'Sprite Editor: Dave');ok(wsUnsaved().join()=='Sprite Editor: Dave','any editor can register unsaved work');
{let asked=0;for(const f of winL.beforeunload||[])f({preventDefault(){asked++}});ok(asked>=1,'closing the page with unsaved work asks first')}
wsGuard('t1',()=>'');
{let asked=0;for(const f of winL.beforeunload||[])f({preventDefault(){asked++}});ok(asked==0,'and does not ask when everything is saved')}
ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
})();
`, { html, quiet: false });
  await global.__zdW;
} catch (e) { global.__zdOk(false, 'the suite crashed: ' + (e && e.stack || e)) }
console.log('TOTAL fails ' + fails.length + ' of ' + n); process.exit(0);
})();
