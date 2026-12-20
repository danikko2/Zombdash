//# editor/editor.js — The Map Workshop editor: layout, left panel, tools (terrain, roads, props, walls, spawns; the building kit's tools are in editor/kit-tools.js), mouse and keys, save, resize
// ---------- the map editor ----------
// Desktop mouse and keyboard. While it is open mode=='edit': the game's loop calls edFrame() instead of drawing the world,
// and key presses come to edKey(). The map being edited is ED.d (a doc, see world/map-schema.js); every change goes through
// the one history in editor/history.js. Selection, layers and collision shapes are in editor/selection.js, the right panel in editor/panels.js.
let ED=null;
const EDT=[ // tools: id, name, key, left panel tab, hint
['select','Select & move','V','','Click to select, Shift+click to add, drag a box to select several; drag to move. Space+drag or right-drag pans. R turns, Del deletes, Ctrl+C / V / D copy, paste, duplicate.'],
['brush','Paint','B','terrain','Drag to paint on the Terrain or Roads layer. Right-drag erases. [ and ] change the brush size.'],
['erase','Eraser','E','terrain','Drag to erase: back to the default ground on Terrain, back to nothing on Roads (or erase overlays when an overlay is picked).'],
['fill','Fill','F','terrain','Click to fill a connected area of the same ground.'],
['rect','Rectangle','U','terrain','Drag a rectangle to fill it. Right-drag erases a rectangle.'],
['pick','Eyedropper','I','terrain','Click a tile to pick its road or ground. Shift+click picks its overlay.'],
['place','Place prop','P','assets','Click to place the picked prop or vehicle. R turns it first. Right-click or Esc stops placing.'],
['wall','Walls','W','build','Drag to draw a wall. Right-drag (or Alt+drag) cuts a gap in walls.'],
['room','Room','O','build','Drag a rectangle: walls all round with a floor (and a doorway on the side you picked). Interior wall mode: drag a line inside a room.'],
['door','Openings','D','build','Click a wall to put a doorway, window, garage door or gap of the chosen width into it.'],
['area','Area piece','A','','Drag a box to place the picked floor, roof, marking or effect zone.'],
['path','Path','T','paths','Click to add points, double-click or Enter to finish. Backspace takes the last point back, Esc cancels. Closed shapes join back to the start.'],
['prefab','Place prefab','G','prefabs','Click to place the picked prefab: everything in it becomes separate things you can edit.'],
['start','Player start','S','markers','Click where the player starts.'],
['spawn','Spawn point','Z','markers','Click to add a zombie spawn point.'],
['zone','Spawn zone','X','markers','Drag to add a zone: zombies appear anywhere inside it.'],
['feat','Special feature','K','markers','Drag a box for the picked special feature.']];
const EDI={ // 16px icons
select:'<path d="M3 1v13l3-3 2.5 4.5 2-1L8 10h4.5z"/>',brush:'<path d="M13.5 1L15 2.5 9 8.5 7.5 7zM6.5 8L8 9.5C8 12.5 5 15 1.5 15c1-1 1-2 1-3 0-2.2 1.6-4 4-4z"/>',
erase:'<path d="M9.5 1.5l5 5L8 13H4.5L1.5 10zM3 10.5L5 12.5h2l1.3-1.3-3.5-3.5z"/>',fill:'<path d="M7 1L1 7l6 6 6-6zM7 3.6L3.6 7h6.8z M14 9.5s-2 2.6-2 3.7a2 2 0 004 0c0-1.1-2-3.7-2-3.7z" fill-rule="evenodd"/>',
rect:'<path d="M1 3h14v10H1zm2 2v6h10V5z" fill-rule="evenodd"/>',pick:'<path d="M11.5 1a2.1 2.1 0 013 3l-2 2 1 1-1.4 1.4-1-1L5 13.5H2.5V11l6.1-6.1-1-1L9 2.5l1 1z"/>',
place:'<path d="M2 2h12v12H2zm2 2v8h8V4z M4 4h2l6 6v2h-2L4 6z" fill-rule="evenodd"/>',wall:'<path d="M1 2h6v3H1zm8 0h6v3H9zM1 7h3v3H1zm5 0h5v3H6zm7 0h2v3h-2zM1 12h6v3H1zm8 0h6v3H9z"/>',
start:'<path d="M3 1h2v14H3zm3 1h9l-2.5 3L15 8H6z"/>',spawn:'<path d="M8 1C4.5 1 2 3.6 2 7c0 1.8.8 3.2 2 4v3h8v-3c1.2-.8 2-2.2 2-4 0-3.4-2.5-6-6-6zM4.8 6h2.4v3H4.8zm4 0h2.4v3H8.8zM7 11h2v2H7z" fill-rule="evenodd"/>',
zone:'<path d="M1 1h4v2H3v2H1zm10 0h4v4h-2V3h-2zM1 11h2v2h2v2H1zm12 0h2v4h-4v-2h2zM7 1h2v2H7zM1 7h2v2H1zm12 0h2v2h-2zM7 13h2v2H7z"/>',
undo:'<path d="M6 2L1 6.5 6 11V8h4a2.5 2.5 0 010 5H7v2h3a4.5 4.5 0 000-9H6z"/>',redo:'<path d="M10 2l5 4.5-5 4.5V8H6a2.5 2.5 0 000 5h3v2H6a4.5 4.5 0 010-9h4z"/>',
grid:'<path d="M1 1h14v14H1zm2 2v3h3V3zm5 0v3h5V3zM3 8v5h3V8zm5 0v5h5V8z" fill-rule="evenodd"/>',coll:'<path d="M1 1h14v14H1zm2 2v1.6L4.6 3zm4.4 0L3 7.4v2.8L10.2 3zm5.6 1.6L4.6 13h2.8L13 7.4zm0 5.6L10.2 13H13z" fill-rule="evenodd"/>',
snap:'<path d="M2 2h4v7a2 2 0 004 0V2h4v7A6 6 0 012 9zm1 1v2h2V3zm8 0v2h2V3z" fill-rule="evenodd"/>',keys:'<path d="M1 4h14v9H1zm1.5 1.5v6h11v-6zM3 6.5h2v1.5H3zm3 0h2v1.5H6zm3 0h2v1.5H9zm3 0h1.5v1.5H12zM3 9h1.5v1.5H3zm2.5 0h5v1.5h-5zm6 0h1.5v1.5H11.5z" fill-rule="evenodd"/>',check:'<path d="M8 1l7.5 14H.5zM7 6v4.5h2V6zm0 6v2h2v-2z" fill-rule="evenodd"/>',
save:'<path d="M1 1h11l3 3v11H1zm3 0v4h7V1zm0 8v5h8V9z" fill-rule="evenodd"/>',play:'<path d="M3 1l12 7-12 7z"/>',back:'<path d="M10 1L3 8l7 7 1.5-1.5L6 8l5.5-5.5z"/>',
left:'<path d="M10 1L3 8l7 7V1z"/>',right:'<path d="M6 1l7 7-7 7V1z"/>',
room:'<path d="M1 1h14v14H1zm2 2v10h10V3zm2 2h6v6H5z" fill-rule="evenodd"/>',door:'<path d="M1 1h14v14h-5V9H6v6H1zm2 2v10h1V7h8v6h1V3z" fill-rule="evenodd"/>',area:'<path d="M1 3h14v10H1zm2 2v6h10V5zm2 1h6v4H5z" fill-rule="evenodd"/>',
path:'<path d="M2 14C2 9 5 9 8 8s5-2 6-7l1.5.5C14.5 7 11 9 8.5 9.8S4 11 4 14z"/>',prefab:'<path d="M1 1h6v6H1zm8 0h6v6H9zM1 9h6v6H1zm8 0h6v6H9z" fill-rule="evenodd" opacity=".9"/>',feat:'<path d="M8 1l2 5h5l-4 3 1.5 5L8 11l-4.5 3L5 9 1 6h5z"/>'};
function edIco(k){return `<svg class=edi viewBox="0 0 16 16" aria-hidden="true">${EDI[k]||''}</svg>`}
function edEsc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])}
// ----- opening and closing -----
// src: 'saved' when the map is already in storage
function edOpen(d,src,dirty){if(ED)edTeardown();hReset();
ED={d,src:src||'saved',cam:{x:0,y:0,z:1},tool:'select',tab:'terrain',ter:'grass',terK:'t',brush:1,asset:null,rot:0,pvr:Math.random(),vcol:EDVC[0],pcol:{},wall:'wall',wth:8,
sel:[],she:0,al:'',pt:'t',rt:'props',dlV:-1,dl:null,hov:null,snap:1,step:16,flip:0,pts:null,grid:1,coll:0,pl:1,pr:1,drag:null,mouse:{x:0,y:0,wx:0,wy:0,in:0},ch:new Map(),ver:0,collV:-1,collC:null,mark:0,probs:cmLint(d),q:'',cat:'all',
need:1,mmDirty:1,mmNeed:1,vis:1,space:0,cvx:0,cvy:0,mmw:200,mmh:150,dt:0,tip:''};edKitInit(ED);edSnapLoad(ED);edPfLoad().then(()=>{if(ED&&ED.root&&ED.tab=='prefabs')edLeft()});
if(dirty)ED.mark=-1;mode='edit';UIS='';ui.innerHTML='';L=R=null;mouse.d=0;keys={};
try{edDom()}catch(e){ED.cv=null;ED.root=null}edFit();edUI()}
// headless (tests) or real: remove the editor's page parts
function edTeardown(){const E=ED;if(!E)return;if(wkCtlIs('ed'))wkCtlClose();clearTimeout(E.dt);if(E.root&&E.root.remove)E.root.remove();for(const c of E.ch.values()){c.cv.width=0;c.cv.height=0}E.ch.clear();ED=null}
function edIsDirty(){return !!ED&&hTop()!==ED.mark}
// back to the Workshop; asks first when there are unsaved changes
function edBack(){if(!ED)return;if(edIsDirty())return edModal('Unsaved changes',`<p>Save the changes to <b>${edEsc(ED.d.name)}</b> before closing?</p>`,[['Cancel','',()=>0],['Close without saving','red',()=>edClose(1)],['Save','go',()=>edSave().then(ok=>{if(ok)edClose()})]]);edClose()}
function edClose(discard){if(!ED)return;const pt=ED.src=='proptest';if(!pt&&(discard||!edIsDirty()))msWrite([['del','kv','draft']]).catch(()=>{});edTeardown();mode='menu';if(cmIs(mapId)){mapId=MP[S.mp]?S.mp:0;try{build()}catch(e){}}if(pt&&typeof psReturn=='function')return psReturn();workshop()}
// ----- page layout -----
function edDom(){const E=ED,r=document.createElement('div');r.id='ed';r.className='ed';
r.innerHTML=`<div class=edtop id=edtop></div><div class=edmid><div class=edl id=edl></div><button class="edcol edcl" data-a=pl title="Hide or show the left panel">${edIco('left')}</button><div class=edc id=edc><canvas id=edcv></canvas><canvas id=edmm title="Minimap: click or drag to move the view"></canvas><div class=edtoast id=edtoast></div><div class=edhint id=edhint></div></div><button class="edcol edcr" data-a=pr title="Hide or show the right panel">${edIco('right')}</button><div class=edr id=edr></div></div><div class=edst id=edst></div><div class=edmod id=edmod></div>`;
GM.appendChild(r);E.root=r;E.cv=r.querySelector('#edcv');E.g=E.cv.getContext('2d');E.mm=r.querySelector('#edmm');
r.addEventListener('click',edClick);r.addEventListener('change',edChange);r.addEventListener('input',edInput);r.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.tagName=='INPUT'&&e.target.blur)e.target.blur()});
const cv=E.cv;cv.addEventListener('pointerdown',edDown);cv.addEventListener('pointermove',edMove);cv.addEventListener('pointerup',edUp);cv.addEventListener('pointercancel',edUp);
cv.addEventListener('pointerleave',()=>{if(!ED)return;ED.mouse.in=0;ED.hov=null;ED.need=1;edStatus()});cv.addEventListener('wheel',edWheel,{passive:false});cv.addEventListener('contextmenu',e=>e.preventDefault());
const mm=E.mm;mm.addEventListener('pointerdown',e=>{E.mmd=1;try{mm.setPointerCapture(e.pointerId)}catch(_){}edMiniGo(e)});mm.addEventListener('pointermove',e=>{if(E.mmd)edMiniGo(e)});mm.addEventListener('pointerup',()=>{E.mmd=0});
edLay()}
// where the canvas sits inside #game (pointer positions come from gp(), which knows about screen rotation)
function edLay(){const E=ED;if(!E||!E.cv)return;let x=0,y=0,el=E.cv;while(el&&el!==GM){x+=el.offsetLeft||0;y+=el.offsetTop||0;el=el.offsetParent}E.cvx=x;E.cvy=y;
const d=E.d,MW=d.w*d.tile,MH=d.h*d.tile,mw=cl((E.cv.clientWidth||800)*.26,110,200),k=Math.min(mw/MW,mw*.75/MH);E.mmw=Math.round(MW*k);E.mmh=Math.round(MH*k);if(E.mm){E.mm.style.width=E.mmw+'px';E.mm.style.height=E.mmh+'px'}E.mmNeed=1;E.need=1}
function edLocal(e){const q=gp(e);return{x:q.x-ED.cvx,y:q.y-ED.cvy}}
function edMiniGo(e){const E=ED,q=gp(e);let ox=0,oy=0,el=E.mm;while(el&&el!==GM){ox+=el.offsetLeft||0;oy+=el.offsetTop||0;el=el.offsetParent}
const d=E.d,k=E.mmw/(d.w*d.tile),wx=(q.x-ox)/k,wy=(q.y-oy)/k;edCenter(wx,wy)}
function edVW(){return ED.cv?ED.cv.clientWidth||800:800}
function edVH(){return ED.cv?ED.cv.clientHeight||600:600}
function edCenter(x,y){const E=ED;E.cam.x=x-edVW()/2/E.cam.z;E.cam.y=y-edVH()/2/E.cam.z;E.need=1;E.mmNeed=1}
function edFit(){const E=ED,d=E.d,MW=d.w*d.tile,MH=d.h*d.tile;E.cam.z=cl(Math.min((edVW()-40)/MW,(edVH()-40)/MH),.08,4);edCenter(MW/2,MH/2)}
function edZoom(f,sx,sy){const E=ED;if(sx==null){sx=edVW()/2;sy=edVH()/2}const wx=E.cam.x+sx/E.cam.z,wy=E.cam.y+sy/E.cam.z;E.cam.z=cl(E.cam.z*f,.08,4);E.cam.x=wx-sx/E.cam.z;E.cam.y=wy-sy/E.cam.z;E.need=1;E.mmNeed=1;edStatus()}
// ----- panels -----
function edUI(){if(!ED||!ED.root)return;edTop();edLeft();edRight();edStatus();const r=ED.root;r.classList.toggle('nol',!ED.pl);r.classList.toggle('nor',!ED.pr);setTimeout(()=>{if(ED)edLay()},0)}
function edTB(a,ico,tip,on,dis,txt){return `<button data-a="${a}" class="${on?'on':''}" title="${edEsc(tip)}"${dis?' disabled':''}>${edIco(ico)}${txt?'<span>'+txt+'</span>':''}</button>`}
// the top bar: map name and save state, then every tool in named groups (Night Ops look, see css "map editor, Night Ops")
const EDTG=[['SELECT',['select']],['GROUND',['brush','fill','rect','erase','pick']],['BUILD',['wall','room','door','area']],['PLACE',['place','path','prefab']],['ZOMBIES & START',['start','spawn','zone','feat']]];
const EDTN={select:'Select',brush:'Paint',erase:'Erase',fill:'Fill',rect:'Box',pick:'Pick',place:'Prop',wall:'Walls',room:'Room',door:'Doors',area:'Area',path:'Path',prefab:'Prefab',start:'Start',spawn:'Spawn',zone:'Zone',feat:'Special'};
function edTop(){const E=ED;if(!E||!E.root)return;const el=E.root.querySelector('#edtop'),dirty=edIsDirty(),pc=E.probs.filter(p=>p.lv!='info').length;
el.innerHTML=`<div class=edbar>${edTB('back','back','Back to your maps (Workshop → Map Editor)',0,0,'MY MAPS')}<div class=edttl><b class=edname title="Map settings: name, size, ground, light" data-a=mapset>${edEsc(E.d.name)}</b>${E.off&&typeof mpTag=='function'?mpTag(E):''}<small class="${dirty?'eduns':'edok'}">${dirty?'● Unsaved changes':'✓ All changes saved'}</small></div><span class=edgrow></span>`+
`${edTB('undo','undo','Undo'+(EDH.u.length?': '+EDH.u[EDH.u.length-1].n:'')+' (Ctrl+Z)',0,!EDH.u.length,'UNDO')}${edTB('redo','redo','Redo'+(EDH.r.length?': '+EDH.r[EDH.r.length-1].n:'')+' (Ctrl+Y)',0,!EDH.r.length,'REDO')}`+
`<button data-a=probs class="edpc${pc?' bad':''}" title="Problems with the map: click one to go to it">${edIco('check')}<span>${pc?pc+' problem'+(pc>1?'s':''):'No problems'}</span></button>`+
`<button data-a=save class="${dirty?'edsave':'edsaved'}" title="${dirty?'Unsaved changes: save them (Ctrl+S)':'Everything is saved (Ctrl+S saves)'}">${edIco('save')}<span>${E.off?(dirty?'SAVE DRAFT':'DRAFT SAVED'):dirty?'SAVE':'SAVED'}</span></button><button data-a=playtest class=edgo title="Play this map with the real game, then come back here">${edIco('play')}<span>TEST PLAY</span></button>${E.off&&typeof mpTop=='function'?mpTop(E):''}</div>`+
`<div class=edtrow>${EDTG.map(([g,L])=>`<div class=edtg><span>${g}</span><div>${L.map(id=>{const t=EDT.find(x=>x[0]==id);return `<button data-a="tool:${id}" class="edtb${E.tool==id?' on':''}" title="${edEsc(t[1]+' ('+t[2]+') · '+t[4])}">${edIco(id)}<span>${EDTN[id]}</span></button>`}).join('')}</div></div>`).join('')}<span class=edgrow></span>`+
`<div class=edtv>${edTB('grid','grid','Grid (Shift+G)',E.grid,0,'Grid')}${edTB('coll','coll','Show what blocks: red stops bullets, orange is solid props, blue is see-through like fences and water (Shift+C)',E.coll,0,'Blocking')}${edTB('snap','snap',(E.snap?'Snapping to '+E.step+' px':'Snap off: free placement')+' (Shift+S; Ctrl while dragging snaps the other way)',E.snap,0,E.snap?'Snap':'Free')}<select class=edsnapsz data-f=snapsz title="Snap size (, and . change it)">${EDSNAPS.map(v=>`<option value=${v}${E.step==v?' selected':''}>${v} px</option>`).join('')}</select><button data-a=ctl data-ctl class="edctl${wkCtlIs('ed')?' on':''}" title="Keyboard and mouse controls (? or F1)">${edIco('keys')}<span>Controls</span></button></div></div>`;if(wkCtlIs('ed'))wkCtlSync()}
function edTerSw(t,ov){const k=(ov?'o:':'t:')+t.id;if(EDTH[k])return EDTH[k];const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');if(ov){(t.mk?CMTI.asphalt:CMTI.concrete).f(g,0,0,3,5);t.f(g,0,0,3,5)}else t.f(g,0,0,3,5);let u='';try{u=c.toDataURL()}catch(e){}return EDTH[k]=u}
// the library: one search over everything, or one kind at a time
const EDLT=[['terrain','Ground'],['build','Build'],['paths','Paths'],['assets','Props'],['decals','Decals'],['prefabs','Prefabs'],['markers','Markers']];
function edLeft(){const E=ED;if(!E||!E.root)return;const el=E.root.querySelector('#edl');if(E.qa==null)E.qa='';
el.innerHTML=`<div class=edlh><div class=edlt><b>LIBRARY</b><small>pick, then click the map</small></div><label class=edqa><svg class=edi viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3a7 7 0 015.6 11.2l5 5-1.4 1.4-5-5A7 7 0 1110 3zm0 2a5 5 0 100 10 5 5 0 000-10z"/></svg><input type=search data-f=qa placeholder="Search all: car, grass, fence…" value="${edEsc(E.qa)}" autocomplete=off aria-label="Search everything"><span class=edk>/</span></label>
<div class=edchips>${EDLT.map(t=>`<button data-a="tab:${t[0]}" class="${!E.qa.trim()&&E.tab==t[0]?'on':''}">${t[1]}</button>`).join('')}</div></div><div class=edpane id=edlp>${edLeftPane()}</div>`}
function edLeftPane(){const E=ED;if(E.qa&&E.qa.trim())return edFindAll(E.qa);let h='';
if(E.tab=='terrain'){
{const tl=cmLy(E.d,E.pt=='r'?'roads':'terrain');h+=`<h4>Paint on</h4><div class="edrow edseg"><button data-a="pt:t" class="${E.pt=='t'?'on':''}" title="The ground under everything">${edEsc(cmLy(E.d,'terrain').n)}</button><button data-a="pt:r" class="${E.pt=='r'?'on':''}" title="Tiles painted over the ground: erasing shows the ground again">${edEsc(cmLy(E.d,'roads').n)}</button></div>${tl.lock||tl.hid?`<p class=edhint>⚠ This layer is ${tl.lock?'locked':'hidden'}: ${tl.lock?'unlock':'show'} it in the Layers panel to paint.</p>`:''}`}
for(const[c,cn]of CMTCAT){const L=CMTER.filter(t=>t.cat==c);if(L.length)h+=`<h4>${cn}</h4><div class=edsw>${L.map(t=>`<button data-a="ter:${t.id}" class="${E.terK=='t'&&E.ter==t.id?'on':''}" title="${edEsc(t.n)}${t.walk===0?' (blocks walking)':''}${t.curb?' (curbs where it meets a road)':''}"><img alt="" src="${edTerSw(t)}"><span>${edEsc(t.n)}</span></button>`).join('')}</div>`}
const ovb=t=>`<button data-a="ovl:${t.id}" class="${E.terK=='o'&&E.ter==t.id?'on':''}" title="${edEsc(t.n)}${t.mk?': joins up with the same marking next to it':''}"><img alt="" src="${edTerSw(t,1)}"><span>${edEsc(t.n)}</span></button>`;
h+=`<h4>Road markings</h4><div class=edsw>${CMOVL.filter(t=>t.mk).map(ovb).join('')}</div>`;
h+=`<h4>Overlays</h4><div class=edsw>${CMOVL.filter(t=>!t.mk).map(t=>`<button data-a="ovl:${t.id}" class="${E.terK=='o'&&E.ter==t.id?'on':''}" title="${edEsc(t.n)}"><img alt="" src="${edTerSw(t,1)}"><span>${edEsc(t.n)}</span></button>`).join('')}</div>`;
h+=`<h4>Brush size</h4><div class=edrow><button data-a=bs- title="Smaller ([)">−</button><input type=range min=1 max=9 value="${E.brush}" data-f=brush aria-label="Brush size"><button data-a=bs+ title="Bigger (])">+</button><b class=edval>${E.brush}×${E.brush}</b></div>`;
h+=`<p class=edhint>${E.tool=='erase'?(E.terK=='o'?'The eraser removes overlays.':E.pt=='r'?'The eraser removes road tiles, showing the ground below.':'The eraser puts back the default ground ('+edEsc((CMTI[E.d.ground]||CMTER[0]).n)+') and removes overlays.'):(E.terK=='o'&&CMOI[E.ter]&&CMOI[E.ter].mk?'Road markings paint on top of any ground or road. Paint a row of tiles and the line joins up; a tile on its own makes one stripe. One marking or overlay per tile.':'Water blocks walking, on either layer. Bullets still fly over it. Overlays and road markings always go on the Terrain layer and show on top of roads.')}</p>`;}
else if(E.tab=='assets'){const A=edAssets(),q=E.q.trim().toLowerCase(),cats=EDCAT.filter(c=>c[0]=='all'||A.some(a=>a.cat==c[0]));
h+=`<input type=search data-f=q placeholder="Search props and vehicles" value="${edEsc(E.q)}" autocomplete=off><select data-f=cat aria-label="Category">${cats.map(c=>`<option value="${c[0]}"${E.cat==c[0]?' selected':''}>${c[1]}</option>`).join('')}</select>`;
const a=E.asset;if(a){h+=`<div class=edcur><img alt="" src="${edThumb(a)}"><div><b>${edEsc(a.n)}</b><small>Rotation ${Math.round(E.rot)}° · R / Shift+R turns</small></div></div>`;if(a.t=='v')h+=`<div class=edcols>${EDVC.map(c=>`<button data-a="vcol:${c}" class="${E.vcol==c?'on':''}" style="--c:${c}" title="${c}"></button>`).join('')}</div><label class=edf title="Any colour"><span>Custom</span><input type=color data-f=vcolnew value="${/^#[0-9a-f]{6}$/i.test(E.vcol)?E.vcol:EDVC[0]}"></label>`;
else{const P=edPalOf({k:a.k});if(P){const cur=E.pcol[a.k]||P[0][0];h+=`<h4>Colour</h4><div class=edcols>${P.map(([c,n])=>`<button data-a="pcol:${c}" class="${cur==c?'on':''}" style="--c:${c}" title="${edEsc(n)}"></button>`).join('')}</div><label class=edf title="Any colour"><span>Custom</span><input type=color data-f=pcolnew value="${cur}"></label><p class=edhint>New ones get this colour. Change a placed one in its properties.</p>`}}}
h+=`<div class=edag id=edag>${edGrid()}</div>`}
else if(E.tab=='prefabs')h+=edPfLeft();
else h+=edKitLeft(E.tab);
return h}
// search results from every part of the library; each one is the same button its own tab has
// how well a name matches: 3 a whole word, 2 the start of a word, 1 anywhere, 0 not at all (best groups and items first)
function edQS(n,q){n=String(n||'').toLowerCase();if(!n.includes(q))return 0;const W=n.split(/[^a-z0-9']+/);return W.includes(q)?3:W.some(w=>w.startsWith(q))?2:1}
function edFindAll(q0){const E=ED,q=q0.trim().toLowerCase(),m=s=>edQS(s,q)>0,out=[];let n=0;
const grp=(t,L,names)=>{if(!L.length)return;n+=L.length;const sc=names.map(x=>edQS(x,q)),ix=L.map((_,i)=>i).sort((a,b)=>sc[b]-sc[a]||a-b);L=ix.map(i=>L[i]);
out.push({s:sc[ix[0]],h:`<h4>${t} <small>${L.length}</small></h4><div class=edag>${L.slice(0,48).join('')}</div>${L.length>48?`<p class=edhint>${L.length-48} more: type more of the name.</p>`:''}`})};
{const A=CMTER.filter(t=>m(t.n)),B=CMOVL.filter(t=>m(t.n));grp('Ground',A.map(t=>edKB('ter:'+t.id,edTerSw(t),t.n,E.terK=='t'&&E.ter==t.id)).concat(B.map(t=>edKB('ovl:'+t.id,edTerSw(t,1),t.n,E.terK=='o'&&E.ter==t.id))),A.concat(B).map(t=>t.n))}
{const A=edAssets().filter(a=>m(a.n));grp('Props &amp; vehicles',A.map(a=>edKB(edEsc('asset:'+a.id),edThumb(a),a.n,E.asset&&E.asset.id==a.id)),A.map(a=>a.n))}
{const A=CMWALL.filter(s=>m(s.n));grp('Walls',A.map(s=>`<button data-a="wst:${s.id}" class="${E.tool=='wall'&&E.wall==s.id?'on':''}" title="${edEsc(s.n)}"><i class="edws edwsb" style="${edWallSw(s)}"></i><span>${edEsc(s.n)}</span></button>`),A.map(s=>s.n))}
{const A=CMAREA.filter(t=>m(t.n));grp('Floors, roofs &amp; areas',A.map(T=>edKB('ak:'+T.id,edAreaThumb(T),T.n,E.tool=='area'&&E.ak==T.id)),A.map(t=>t.n))}
{const A=CMPA.filter(t=>m(t.n));grp('Paths',A.map(T=>edKB('pk:'+T.id,edPathThumb(T),T.n,E.tool=='path'&&E.pk==T.id)),A.map(t=>t.n))}
{const a=E.asset,A=CMDEC.filter(t=>m(t.n)),B=CMFX.filter(t=>m(t.n));grp('Decals &amp; effects',A.map(T=>edKB('dc:'+T.id,edDecThumb(T),T.n,a&&a.t=='d'&&a.k==T.id)).concat(B.map(T=>edKB('fx:'+T.id,edFxThumb(T),T.n,a&&a.t=='x'&&a.k==T.id))),A.concat(B).map(t=>t.n))}
{const A=edPfAll().filter(p=>m(p.n));grp('Prefabs',A.map(p=>edKB(edEsc('pf:'+p.id),edPfThumb(p),p.n,E.pf===p)),A.map(p=>p.n))}
return (n?`<p class=edhint>${n} found for “${edEsc(q0.trim())}”. <button data-a=qaclr class=lnk>Clear</button></p>`:`<p class=edhint>Nothing matches “${edEsc(q0.trim())}”. <button data-a=qaclr class=lnk>Clear</button></p>`)+out.sort((x,y)=>y.s-x.s).map(o=>o.h).join('')}
function edWallSw(s){if(!s)return 'background:#7a695c';const c={wall:'#7a695c',brick:'#9a4632',concrete:'#8c9099',wood:'#8a5a2c',fence:'repeating-linear-gradient(45deg,#aab1bd 0 2px,transparent 2px 6px)',hidden:'rgba(170,110,255,.5)'}[s.id];if(c)return 'background:'+c;const u=edKitThumb('w:'+s.id,g=>{g.fillStyle='#3a4a3a';g.fillRect(0,0,48,48);s.f(g,2,20,44,9,s.pal?s.pal[0][0]:undefined)});return `background:url(${u}) center/cover`}
function edGrid(){const E=ED,q=E.q.trim().toLowerCase(),L=edAssets().filter(a=>(E.cat=='all'||a.cat==E.cat)&&(!q||a.n.toLowerCase().includes(q)||a.k.toLowerCase().includes(q)));
if(!L.length)return `<p class=edhint>Nothing matches “${edEsc(E.q)}”.</p>`;return L.map(a=>`<button data-a="asset:${a.id}" class="${E.asset&&E.asset.id==a.id?'on':''}" title="${edEsc(a.n)}${a.t=='v'||edPalOf({k:a.k})?' (comes in colours)':''}"><img alt="" loading=lazy src="${edThumb(a)}"><span>${edEsc(a.n)}</span></button>`).join('')}
function edStatus(){const E=ED;if(!E||!E.root)return;const el=E.root.querySelector('#edst'),m=E.mouse,d=E.d,T=d.tile,t=EDT.find(x=>x[0]==E.tool),dirty=edIsDirty();
const al=E.al&&cmLy(d,E.al),tl=al&&al.k=='o'?al.n:'Auto',f=v=>E.snap?Math.round(v):cmR1(v).toFixed(1);
el.innerHTML=`<span class=edxy>${m.in?`X ${f(m.wx)} Y ${f(m.wy)} · tile ${Math.floor(m.wx/T)}, ${Math.floor(m.wy/T)}`:'—'}</span>${E.sel.length?`<span class=edsl>${E.sel.length} selected</span>`:''}<span class=edtl><b>${t[1]}</b> ${edEsc(E.tip||t[4])}</span><span class="edsnp${E.snap?'':' off'}" title="Shift+S: snap on or off · , and .: snap size · hold Ctrl while dragging: the other way">${edEsc(edSnapTxt())}</span><span title="Where new things go (pick a layer in the Layers panel, L)">New → ${edEsc(tl)}</span><span>${d.w}×${d.h} tiles · ${Math.round(E.cam.z*100)}%</span><span class="${dirty?'eduns':'edok'}">${dirty?'● Unsaved changes':'✓ Saved'}</span>`;
const h=E.root.querySelector('#edhint');if(h){const q=edHintNow();h.innerHTML=q;h.classList.toggle('on',!!q)}}
// the short line of hints over the bottom of the map: what a drag does right now (exact numbers), or how to edit the points or the
// collision shape selected. The key names come from the binding tables (editor/editor-keys.js)
function edHintNow(){const E=ED,D_=E.drag,n=v=>String(cmR1(v)),sg=v=>(v>=0?'+':'−')+n(Math.abs(v)),sn=E.flip?' · <b>snap '+(edSnapOn()?'on':'off')+'</b> (Ctrl)':' · hold Ctrl: snap the other way';
if(D_&&(D_.go||D_.sx==null)){
if(D_.t=='move'&&D_.m)return `Moving: ${sg(D_.lx)}, ${sg(D_.ly)} px → ${n(D_.h.o.x)}, ${n(D_.h.o.y)}${sn} · Esc puts it back`;
if(D_.t=='pt'&&D_.m){const A=edPSabs(D_.ps)[D_.i],P=D_.ps.k=='poly'?[A[0]-D_.ps.o.x,A[1]-D_.ps.o.y]:A;return `Point ${D_.i+1}${D_.I.length>1?' (+'+(D_.I.length-1)+')':''}: ${n(P[0])}, ${n(P[1])} (${sg(D_.d[0])}, ${sg(D_.d[1])})${sn} · Esc puts it back`}
if(D_.t=='size'&&D_.m)return `${n(D_.o.w)} × ${n(D_.o.h)} at ${n(D_.o.x)}, ${n(D_.o.y)}${sn}`;
if((D_.t=='shmove'||D_.t=='shsize')&&D_.m){const s=D_.o.sh;return 'Shape: '+(s.t=='c'?`centre ${n(s.x)}, ${n(s.y)} · radius ${n(s.r)}`:s.t=='r'?`${n(s.x)}, ${n(s.y)} · ${n(s.w)} × ${n(s.h)}`:s.pts.length+' points')+sn}}
if(D_)return '';const ps=edPS();
if(ps)return `<b>${ps.k=='poly'?'Polygon shape':ps.k=='graph'?'Road graph':'Path'} points:</b> `+edHintsOf('Points').concat(edHintsOf('Select & move',['nudge']),edPSsel(ps).length?['Esc: unselect']:[]).join(' · ')+' · <b>?</b> all controls';
if(edShapeObj())return '<b>Collision shape:</b> '+edHintsOf('Collision shape').concat(['arrows: nudge it','Esc: done']).join(' · ')+' · <b>?</b> all controls';
return ''}
function edToast(t){const E=ED;if(!E||!E.root)return;const el=E.root.querySelector('#edtoast');el.textContent=t;el.classList.add('on');clearTimeout(E.tt);E.tt=setTimeout(()=>{el.classList.remove('on')},1800)}
// a small dialog over the editor; buttons: [label, class, fn]
function edModal(title,body,btns){const E=ED;if(!E||!E.root){const b=btns&&btns[btns.length-1];if(b)b[2]();return}const el=E.root.querySelector('#edmod');E.mb=btns;
el.innerHTML=`<div class=edbox role=dialog aria-modal=true><h3>${edEsc(title)}</h3><div class=edbody>${body}</div><div class=edrow>${btns.map((b,i)=>`<button data-a="mb:${i}" class="${b[1]}">${edEsc(b[0])}</button>`).join('')}</div></div>`;el.classList.add('on');
const f=el.querySelector('button.go')||el.querySelector('button');if(f&&f.focus)f.focus()}
function edModalOff(){const E=ED;if(!E||!E.root)return;const el=E.root.querySelector('#edmod');el.classList.remove('on');el.innerHTML='';E.mb=null}
function edModalOn(){return !!(ED&&ED.mb)}
// ----- clicks and fields in the panels -----
function edClick(e){const b=e.target.closest&&e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,E=ED;if(!E)return;
if(a.startsWith('mb:')){const fn=E.mb&&E.mb[+a.slice(3)];edModalOff();if(fn)fn[2]();return}
if(a.startsWith('tool:')){if(b.classList&&b.classList.contains('edtb'))E.qa='';return edTool(a.slice(5))}
if(a.startsWith('pt:')){E.pt=a[3]=='r'?'r':'t';if(E.pt=='r'&&E.terK=='o')E.terK='t';E.al=E.pt=='r'?'roads':'terrain';if(!['brush','erase','fill','rect','pick'].includes(E.tool))return edTool('brush');return edUI()}
if(a=='qaclr'){E.qa='';return edLeft()}
if(a.startsWith('tab:')){if(E.pd)edPathFinish();E.qa='';E.tab=a.slice(4);const at=E.asset&&E.asset.t,def={terrain:'brush',assets:at=='p'||at=='v'?'place':'select',build:['room','door','wall'].includes(E.tool)||E.tool=='area'&&['floor','build','struct'].includes((cmArea(E.ak)||{}).cat)?E.tool:'room',paths:E.pk&&E.pk!='@graph'?'path':'select',decals:at=='d'||at=='x'?'place':'select',prefabs:E.pf?'prefab':'select',markers:['start','spawn','zone','feat'].includes(E.tool)?E.tool:'zone'}[E.tab];return edTool(def,1)}
if(edKitClick(a)||edPfClick(a))return;
if(a.startsWith('ter:')||a.startsWith('ovl:')){E.terK=a[0]=='t'?'t':'o';E.ter=a.slice(4);if(E.terK=='o')E.pt='t';if(!['brush','erase','fill','rect'].includes(E.tool))E.tool='brush';return edUI()}
if(a.startsWith('asset:')){if(E.pd)edPathFinish();E.asset=edAssets().find(x=>x.id==a.slice(6))||null;E.pvr=Math.random();if(E.asset&&E.asset.t=='v'&&!E.vcol)E.vcol=EDVC[0];E.sel=[];return edTool('place',1)}
if(a.startsWith('vcol:')){E.vcol=a.slice(5);E.need=1;return edLeft()}
if(a.startsWith('pcol:')){if(E.asset)E.pcol[E.asset.k]=a.slice(5);E.need=1;return edLeft()}
if(a.startsWith('wst:')){E.wall=a.slice(4);E.tab='build';if(E.tool!='wall')return edTool('wall');return edLeft()}
if(a.startsWith('mp:')&&typeof mpAct=='function')return mpAct(a.slice(3));   // developer: official maps (dev/map-publish.js)
if(edZlClick(a)||edPanelClick(a))return;
switch(a){case 'back':return edBack();case 'undo':return edUndo();case 'redo':return edRedo();case 'grid':E.grid^=1;E.need=1;return edTop();case 'coll':E.coll^=1;E.need=1;return edTop();case 'snap':return edSnapToggle();case 'ctl':return wkCtlToggle('ed');
case 'probs':case 'check':E.probs=cmLint(E.d);E.rt='probs';E.pr=1;edUI();return edToast(E.probs.filter(p=>p.lv!='info').length?'Click a problem to go to it':'No problems found');
case 'mapset':E.sel=[];E.rt='props';E.pr=1;return edUI();case 'save':return edSave();case 'savecopy':return edSave(1);case 'export':return edExport();case 'playtest':return edPlaytest();
case 'pl':E.pl^=1;return edUI();case 'pr':E.pr^=1;return edUI();case 'bs-':E.brush=cl(E.brush-1,1,9);return edLeft();case 'bs+':E.brush=cl(E.brush+1,1,9);return edLeft();
case 'del':return edDelete();case 'rot-':return edRotate(-15);case 'rot+':return edRotate(15);
case 'resize':{const f=E.root.querySelector('[data-f=nw]'),g=E.root.querySelector('[data-f=nh]');return edResize(+f.value,+g.value)}}}
function edInput(e){const f=e.target.dataset&&e.target.dataset.f,E=ED;if(!f||!E)return;if(edLtField(f,e.target,0)||edZlField(f,e.target,0))return;if(f=='qa'){E.qa=e.target.value;const p=E.root.querySelector('#edlp');if(p)p.innerHTML=edLeftPane();for(const c of E.root.querySelectorAll('.edchips button'))c.classList.toggle('on',!E.qa.trim()&&c.dataset.a=='tab:'+E.tab);return}if(f=='q2'){E.q2=e.target.value;const pos=e.target.selectionStart;edLeft();const el=E.root.querySelector('[data-f=q2]');if(el&&el.focus){el.focus();try{el.setSelectionRange(pos,pos)}catch(_){}}return}if(f=='dsc'){edKitField(f,e.target);return}if(f=='q'){E.q=e.target.value;const g=E.root.querySelector('#edag');if(g)g.innerHTML=edGrid()}else if(f=='brush'){E.brush=cl(+e.target.value,1,9);const v=E.root.querySelector('.edval');if(v)v.textContent=E.brush+'×'+E.brush;E.need=1}}
function edChange(e){const t=e.target,f=t.dataset&&t.dataset.f,E=ED;if(!f||!E)return;const num=+t.value,ok=isFinite(num)&&t.value!=='';
if(f=='cat'){E.cat=t.value;const g=E.root.querySelector('#edag');if(g)g.innerHTML=edGrid();return}if(f=='qa'||f=='q'||f=='q2'||f=='brush'||f=='nw'||f=='nh')return;if(edKitField(f,t))return;
if(f=='vcolnew'||f=='pcolnew'){const v=String(t.value).toLowerCase();if(/^#[0-9a-f]{6}$/.test(v)){if(f=='vcolnew')E.vcol=v;else if(E.asset)E.pcol[E.asset.k]=v;E.need=1;edLeft()}return}
if(f=='snapsz')return edSnapSize(t.value);
if(f=='wth'){E.wth=cl(ok?Math.round(num):8,4,64);t.value=E.wth;return}
if(f=='name'){const v=String(t.value).replace(/[<>]/g,'').trim().slice(0,40)||'Untitled map';if(v!==E.d.name)edSet(E.d,{name:v},'Rename map');return}
if(f=='desc'){const v=String(t.value).replace(/[<>]/g,'').slice(0,240);if(v!==E.d.desc)edSet(E.d,{desc:v},'Change description');return}
if(f=='ground'){if(CMTI[t.value]&&t.value!==E.d.ground)edSet(E.d,{ground:t.value},'Change default ground');return}
if(edLtField(f,t,1)||edZlField(f,t,1))return;
return edPropChange(f,t)}
// ----- tools -----
function edTool(id,keepTab){const E=ED,t=EDT.find(x=>x[0]==id);if(!t)return;if(E.pd&&id!='path')edPathFinish();E.tool=id;E.tip='';if(id!='select')E.she=0;if(t[3]&&!keepTab)E.tab=t[3];if(id=='area'&&!keepTab){const T=cmArea(E.ak);E.tab=T&&T.cat=='ground'?'paths':T&&T.cat=='effect'?'decals':'build'}if(id!='select'&&id!='place')E.hov=null;if(id=='place'&&!E.asset)E.tab='assets';if(id=='place'&&!keepTab&&E.asset)E.tab=E.asset.t=='d'||E.asset.t=='x'?'decals':'assets';E.drag=null;E.need=1;if(E.cv)E.cv.style.cursor=id=='select'?'default':id=='place'?'copy':'crosshair';edUI()}
// snapping (editor/editor-keys.js): on, to the snap size; off, free (to a tenth of a pixel, what a map file keeps)
function edSnap(v){const E=ED;return edSnapOn()?Math.round(v/E.step)*E.step:cmR1(v)}
function edSnapPt(x,y){return{x:edSnap(x),y:edSnap(y)}}
// any change: redraw, refresh panels, keep a crash-safe draft
function edChanged(e){const E=ED;if(!E)return;E.ver++;E.need=1;E.mmNeed=1;E.mmDirty=1;E.sel=E.sel.filter(s=>edAlive(s)&&edVisIt(s)&&!edLyLocked(s));if(E.she&&!edShapeObj())E.she=0;if(E.al&&!cmLy(E.d,E.al))E.al='';edUI();clearTimeout(E.dt);E.dt=setTimeout(edDraft,2500);clearTimeout(E.lt);E.lt=setTimeout(edRelint,500)}
function edRelint(){const E=ED;if(!E)return;const a=JSON.stringify(E.probs);E.probs=cmLint(E.d);if(JSON.stringify(E.probs)!==a){edTop();if(E.rt=='probs'||!E.sel.length)edRight()}}
function edDraft(){const E=ED;if(!E||E.src=='proptest')return Promise.resolve();if(E.off&&typeof mpAutoDraft=='function')return mpAutoDraft();if(!edIsDirty())return msWrite([['del','kv','draft']]).catch(()=>{});let json;try{json=cmWrite(E.d)}catch(e){return Promise.resolve()}return msWrite([['put','kv',{k:'draft',id:E.d.id,name:E.d.name,src:E.src,t:Date.now(),json}]]).catch(()=>{})}
function edUndo(){const e=hUndo();if(e)edToast('Undo: '+e.n)}
function edRedo(){const e=hRedo();if(e)edToast('Redo: '+e.n)}
// change some fields of a map object, as one undo step
function edSet(o,ch,n){const b={};let same=1;for(const k in ch){b[k]=o[k];if(o[k]!==ch[k])same=0}if(same){edRight();return}Object.assign(o,ch);hPush({n,undo(){Object.assign(o,b)},redo(){Object.assign(o,ch)}})}
function edAdd(arr,o,n){arr.push(o);hPush({n,undo(){const k=arr.indexOf(o);if(k>=0)arr.splice(k,1)},redo(){arr.push(o)}})}
// ----- terrain painting -----
function edStroke(n){return{n,mt:new Map(),mo:new Map(),mr:new Map()}}
// lay: 't' ground, 'o' overlay, 'r' roads
function edSetT(S_,i,lay,v){const d=ED.d,a=lay=='o'?d.ovl:lay=='r'?d.rtr:d.ter;if(a[i]===v)return;const m=lay=='o'?S_.mo:lay=='r'?S_.mr:S_.mt;if(!m.has(i))m.set(i,a[i]);a[i]=v;edTileDirty(i)}
// the layer the paint tools change now, and whether it can be changed (locked or hidden layers can't)
function edPaintLy(){return cmLy(ED.d,ED.terK=='o'||ED.pt!='r'?'terrain':'roads')}
function edPaintOK(){const l=edPaintLy();if(!l)return 0;if(l.lock){edToast('The “'+l.n+'” layer is locked: unlock it in the Layers panel');return 0}if(l.hid){edToast('The “'+l.n+'” layer is hidden: show it in the Layers panel to paint');return 0}return 1}
// what a paint at tile i writes (er = erase)
function edPaintTile(S_,i,er){const E=ED,d=E.d;if(er){if(E.terK=='o')edSetT(S_,i,'o',0);else if(E.pt=='r')edSetT(S_,i,'r',0);else{edSetT(S_,i,'t',cmPi(d,d.ground));edSetT(S_,i,'o',0)}return}
if(E.terK=='o')edSetT(S_,i,'o',cmOi(d,E.ter));else if(E.pt=='r')edSetT(S_,i,'r',cmRi(d,E.ter));else edSetT(S_,i,'t',cmPi(d,E.ter))}
function edBrushAt(S_,tx,ty,n,er){const d=ED.d,o=Math.floor((n-1)/2);for(let y=ty-o;y<ty-o+n;y++)for(let x=tx-o;x<tx-o+n;x++)if(x>=0&&y>=0&&x<d.w&&y<d.h)edPaintTile(S_,y*d.w+x,er)}
function edLineAt(S_,x0,y0,x1,y1,n,er){const dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx-dy,x=x0,y=y0;for(let k=0;k<4096;k++){edBrushAt(S_,x,y,n,er);if(x==x1&&y==y1)break;const e2=e*2;if(e2>-dy){e-=dy;x+=sx}if(e2<dx){e+=dx;y+=sy}}}
function edStrokeEnd(S_){if(!S_.mt.size&&!S_.mo.size&&!S_.mr.size)return;const d=ED.d,pack=(m,arr)=>{const i=Int32Array.from(m.keys()),b=Uint8Array.from(m.values()),a=new Uint8Array(i.length);for(let k=0;k<i.length;k++)a[k]=d[arr][i[k]];return{i,b,a,arr}},P_=[pack(S_.mt,'ter'),pack(S_.mo,'ovl'),pack(S_.mr,'rtr')];
const put=w=>{const D_=ED.d;for(const p of P_){const A=D_[p.arr];for(let k=0;k<p.i.length;k++){A[p.i[k]]=p[w][k];edTileDirty(p.i[k])}}};hPush({n:S_.n,t:1,undo(){put('b')},redo(){put('a')}})}
function edFill(tx,ty,er){const E=ED,d=E.d;if(tx<0||ty<0||tx>=d.w||ty>=d.h)return;const lay=E.terK=='o'?'o':E.pt=='r'?'r':'t',a=lay=='o'?d.ovl:lay=='r'?d.rtr:d.ter,i0=ty*d.w+tx,src=a[i0],S_=edStroke(er?'Erase area':'Fill');
const seen=new Uint8Array(d.w*d.h),st=[i0];seen[i0]=1;while(st.length){const i=st.pop();edPaintTile(S_,i,er);const x=i%d.w,y=(i/d.w)|0;for(const[nx,ny]of[[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){if(nx<0||ny<0||nx>=d.w||ny>=d.h)continue;const n=ny*d.w+nx;if(seen[n]||a[n]!==src)continue;seen[n]=1;st.push(n)}}edStrokeEnd(S_)}
function edPick(tx,ty,ov){const E=ED,d=E.d;if(tx<0||ty<0||tx>=d.w||ty>=d.h)return;const i=ty*d.w+tx,rl=cmLy(d,'roads');if(ov){const o=d.opal[d.ovl[i]];if(!o)return edToast('No overlay on that tile');E.terK='o';E.ter=o;E.pt='t'}else if(d.rtr[i]&&!(rl&&rl.hid)){E.terK='t';E.ter=d.rpal[d.rtr[i]];E.pt='r'}else{E.terK='t';E.ter=d.pal[d.ter[i]];E.pt='t'}edToast('Picked '+(((E.terK=='o'?CMOI:CMTI)[E.ter]||{n:E.ter}).n));edTool(E.prevT&&E.prevT!='pick'?E.prevT:'brush')}
// ----- walls -----
// remove the box r from every wall it touches (walls are split into the pieces that are left)
function edCut(r){const d=ED.d,rm=[],ad=[];for(const w of d.walls){if(r.x>=w.x+w.w||r.x+r.w<=w.x||r.y>=w.y+w.h||r.y+r.h<=w.y)continue;const it={t:'w',o:w};if(!edVisIt(it)||edLockIt(it))continue;rm.push(w);
const P_=[[w.x,w.y,w.w,r.y-w.y],[w.x,r.y+r.h,w.w,w.y+w.h-(r.y+r.h)],[w.x,Math.max(w.y,r.y),r.x-w.x,Math.min(w.y+w.h,r.y+r.h)-Math.max(w.y,r.y)],[r.x+r.w,Math.max(w.y,r.y),w.x+w.w-(r.x+r.w),Math.min(w.y+w.h,r.y+r.h)-Math.max(w.y,r.y)]];
for(const p of P_)if(p[2]>=2&&p[3]>=2)ad.push(Object.assign(edClone(w),{id:cmUid('w'),x:p[0],y:p[1],w:p[2],h:p[3]}))}if(!rm.length)return 0;
const at=rm.map(w=>d.walls.indexOf(w));const apply=()=>{for(const w of rm){const k=d.walls.indexOf(w);if(k>=0)d.walls.splice(k,1)}d.walls.push(...ad)},back=()=>{for(const w of ad){const k=d.walls.indexOf(w);if(k>=0)d.walls.splice(k,1)}rm.forEach((w,j)=>d.walls.splice(Math.min(at[j],d.walls.length),0,w))};
apply();ED.sel=[];hPush({n:'Cut walls',undo:back,redo:apply});return 1}
// the box a wall drag makes: a line of the chosen thickness when it is mostly along one axis, else the box itself
function edWallBox(x0,y0,x1,y1){const E=ED,t=E.wth,dx=x1-x0,dy=y1-y0;if(Math.abs(dy)<t*1.5&&Math.abs(dx)>=Math.abs(dy))return{x:Math.min(x0,x1),y:y0-t/2,w:Math.abs(dx),h:t};if(Math.abs(dx)<t*1.5)return{x:x0-t/2,y:Math.min(y0,y1),w:t,h:Math.abs(dy)};return{x:Math.min(x0,x1),y:Math.min(y0,y1),w:Math.abs(dx),h:Math.abs(dy)}}
function edBoxOf(x0,y0,x1,y1){return{x:Math.min(x0,x1),y:Math.min(y0,y1),w:Math.abs(x1-x0),h:Math.abs(y1-y0)}}
// ----- picking things under the mouse -----
// a resize handle under the screen point: the selected wall or zone's ('size'), or the shape being edited ('sh')
function edHandleAt(sx,sy){const E=ED,so=edShapeObj();if(so){for(const[k,x,y]of edShapeHandles(so))if(Math.abs(edSX(x)-sx)<=7&&Math.abs(edSY(y)-sy)<=7)return{k,m:'sh'}}
const one=edOne();if(one&&!edLockIt(one))for(const[k,x,y]of edHandleList(one))if(Math.abs(edSX(x)-sx)<=7&&Math.abs(edSY(y)-sy)<=7)return{k,m:'size'};return null}
// ----- mouse -----
function edCursor(){const E=ED;if(E.cv)E.cv.style.cursor=E.tool=='select'?'default':E.tool=='place'||E.tool=='prefab'?'copy':E.tool=='door'?'cell':'crosshair'}
function edDown(e){const E=ED;if(!E||edModalOn())return;try{if(document.activeElement&&document.activeElement.blur&&document.activeElement!==document.body)document.activeElement.blur()}catch(_){}
try{E.cv.setPointerCapture(e.pointerId)}catch(_){}const p=edLocal(e),wx=E.cam.x+p.x/E.cam.z,wy=E.cam.y+p.y/E.cam.z,d=E.d,T=d.tile,tx=Math.floor(wx/T),ty=Math.floor(wy/T),b=e.button,t=E.tool;E.mouse={x:p.x,y:p.y,wx,wy,in:1};
E.flip=edMod('flip',e)?1:0;const pan=()=>{E.drag={t:'pan',sx:p.x,sy:p.y,cx:E.cam.x,cy:E.cam.y};E.cv.style.cursor='grabbing'};
if(b==1||(b==0&&E.space))return pan();
if(b==2){if(t=='brush'||t=='erase'){if(!edPaintOK())return;const S_=edStroke('Erase');edBrushAt(S_,tx,ty,E.brush,1);E.drag={t:'paint',S:S_,er:1,lx:tx,ly:ty};return}
if(t=='rect'){if(!edPaintOK())return;E.drag={t:'rect',x0:tx,y0:ty,er:1,r:null};return}if(t=='wall'){const q=edSnapPt(wx,wy);E.drag={t:'cut',x0:q.x,y0:q.y,r:null};return}
if(t=='path'&&E.pd){edPathFinish();return}if(['place','start','spawn','zone','room','door','area','feat','path','prefab'].includes(t))return edTool('select');return pan()}
if(b!=0)return;
if(['room','door','area','feat','path','prefab'].includes(t)){edKitDown(e,wx,wy);return}
if(t=='select'){
// the points of a selected path or road graph, or of the polygon shape being edited (editor/points.js): click selects,
// Shift+click selects more, Alt+click removes, drag moves; a double-click on a line adds a point
{const ph=edPSHit(p.x,p.y);if(ph)return edPSDown(e,ph,p,wx,wy);
const ps=edPS(),now=performance.now(),dbl=E.lsel&&now-E.lsel.t<400&&Math.hypot(E.lsel.x-p.x,E.lsel.y-p.y)<6;E.lsel={t:now,x:p.x,y:p.y};if(ps&&dbl&&edPSIns(ps,wx,wy)){E.lsel=null;return}}
// resize handles (the selected wall or zone, or the shape being edited) come first, then dragging the shape itself
// (the handle is held where it was pressed: it doesn't jump to the pointer, and nothing moves until the pointer has moved EDDZ px)
const hk=edHandleAt(p.x,p.y);if(hk&&hk.m=='sh'){const o=edShapeObj(),H=edShapeHandles(o).find(q=>q[0]==hk.k);E.drag={t:'shsize',o,k:hk.k,B:edClone(o.sh),b0:edShapeRect(o),g:[H[1]-wx,H[2]-wy],sx:p.x,sy:p.y,m:0};return}
if(hk){const it=edOne(),o=it.o,mn=it.t=='a'?Math.min(...((cmArea(o.a)||{min:[8,8]}).min||[8,8])):it.t=='f'?16:0;const H=edHandleList(it).find(q=>q[0]==hk.k)||[0,wx,wy];E.drag={t:'size',o,k:hk.k,b:{x:o.x,y:o.y,w:o.w,h:o.h},z:it.t=='z',mn,g:[H[1]-wx,H[2]-wy],sx:p.x,sy:p.y,m:0};return}
const so=edShapeObj();if(so&&edInShape(so,wx,wy)){E.drag={t:'shmove',o:so,B:edClone(so.sh),dx:wx,dy:wy,sx:p.x,sy:p.y,m:0};return}
const h=edHit(wx,wy);
// Shift: add to or take from the selection; Shift-drag on empty ground adds a box of things
// (with a point set being edited, a box over some of its points selects those points instead: edUp)
const ps0=edPS();if(edMod('seladd',e)){if(h)return edSelToggle(h);E.drag={t:'box',x0:wx,y0:wy,r:null,add:1,ps:ps0};return}
// drag a thing: it (and the rest of the selection, when it is part of it) moves
if(h){if(!edSelOf(h.o))edSelect([h]);const L=edFree();if(!L.length){if(edLockIt(h))edToast('Locked: unlock it to move it');if(E.sel.length>1)edSelect([h]);return}
E.drag={t:'move',h,L:L.map(s=>({o:s.o,b:{x:s.o.x,y:s.o.y}})),ax:h.o.x,ay:h.o.y,dx:h.o.x-wx,dy:h.o.y-wy,lx:0,ly:0,sx:p.x,sy:p.y,m:0,n:edNameOf(L,'Move')};E.need=1;return}
// empty ground: drag a box to select what is inside it
if(ps0){E.drag={t:'box',x0:wx,y0:wy,r:null,add:0,ps:ps0,clr:1};return}if(E.sel.length)edSelect([]);E.drag={t:'box',x0:wx,y0:wy,r:null,add:0};return}
if(t=='brush'||t=='erase'){if(!edPaintOK())return;const S_=edStroke(t=='erase'?'Erase':'Paint '+(((E.terK=='o'?CMOI:CMTI)[E.ter]||{n:E.ter}).n).toLowerCase()+(E.pt=='r'&&E.terK!='o'?' road':''));edBrushAt(S_,tx,ty,E.brush,t=='erase');E.drag={t:'paint',S:S_,er:t=='erase',lx:tx,ly:ty};return}
if(t=='fill'){if(!edPaintOK())return;return edFill(tx,ty,0)}if(t=='rect'){if(!edPaintOK())return;E.drag={t:'rect',x0:tx,y0:ty,er:0,r:null};return}if(t=='pick')return edPick(tx,ty,edMod('pickov',e));
if(t=='place'){const a=E.asset;if(!a)return edToast('Pick a prop or vehicle on the left first');const q=edSnapPt(wx,wy);let o;
if(a.t=='d'){const T=cmDec(a.k);o={id:cmUid('d'),dc:a.k,x:q.x,y:q.y,r:E.rot,vr:Math.round(E.pvr*100)/100};if(E.dsc!==1)o.sc=E.dsc;if(T&&T.pal&&E.pcol['d:'+a.k])o.c=E.pcol['d:'+a.k]}
else if(a.t=='x'){const T=cmFx(a.k);o={id:cmUid('x'),fx:a.k,x:q.x,y:q.y};if(E.rot)o.r=E.rot;if(E.dsc!==1)o.sc=E.dsc;if(T&&T.pal)o.c=E.pcol['x:'+a.k]||(T.def&&T.def.c)||T.pal[0][0];if(T&&T.def&&T.def.o)o.o=edClone(T.def.o)}
else{o=a.t=='v'?{id:cmUid('v'),veh:a.k,x:q.x,y:q.y,r:E.rot,c:E.vcol}:{id:cmUid('p'),k:a.k,x:q.x,y:q.y,r:E.rot,vr:Math.round(E.pvr*100)/100};if(a.t=='p'&&E.pcol[a.k]&&edPalOf(o))o.c=E.pcol[a.k]}
const ly=edTargetLy('o',o);if(!ly)return;o.ly=ly;E.pvr=Math.random();edAdd(d.obj,o,'Place '+a.n);return}
if(t=='wall'){const q=edSnapPt(wx,wy),cut=edMod('wallcut',e);if(!cut&&!edTargetLy('w'))return;E.drag={t:cut?'cut':'wall',x0:q.x,y0:q.y,r:null};return}
if(t=='start'){const q=edSnapPt(wx,wy);if(!d.start){const st={x:q.x,y:q.y};d.start=st;hPush({n:'Place player start',undo(){d.start=null},redo(){d.start=st}});return}return edSet(d.start,{x:q.x,y:q.y},'Move player start')}
if(t=='spawn'){const ly=edTargetLy('s');if(!ly)return;const q=edSnapPt(wx,wy),o={id:cmUid('s'),x:q.x,y:q.y,on:true,ly};edAdd(d.spawns,o,'Add spawn point');return}
if(t=='zone'){if(!edTargetLy('z'))return;const q=edSnapPt(wx,wy);E.drag={t:'zone',x0:q.x,y0:q.y,r:null};return}}
// collision shapes snap finer than the grid (edShapeStep: the snap size, at most 4 px)
function edSnapS(v){const s=edShapeStep();return edSnapOn()?Math.round(v/s)*s:cmR1(v)}
function edMove(e){const E=ED;if(!E)return;const p=edLocal(e),wx=E.cam.x+p.x/E.cam.z,wy=E.cam.y+p.y/E.cam.z,T=E.d.tile,D_=E.drag;E.mouse={x:p.x,y:p.y,wx,wy,in:1};E.need=1;E.flip=edMod('flip',e)?1:0;
// a press only becomes a drag once the pointer has moved EDDZ px (so a click never nudges anything)
if(D_&&D_.t!='pan'&&D_.sx!=null&&!D_.go){if(Math.hypot(p.x-D_.sx,p.y-D_.sy)<EDDZ){edStatus();return}D_.go=1}
if(D_){if(D_.t=='pan'){E.cam.x=D_.cx-(p.x-D_.sx)/E.cam.z;E.cam.y=D_.cy-(p.y-D_.sy)/E.cam.z;E.mmNeed=1}
else if(D_.t=='paint'){const tx=Math.floor(wx/T),ty=Math.floor(wy/T);if(tx!=D_.lx||ty!=D_.ly){edLineAt(D_.S,D_.lx,D_.ly,tx,ty,E.brush,D_.er);D_.lx=tx;D_.ly=ty}}
else if(D_.t=='rect'){const tx=Math.floor(wx/T),ty=Math.floor(wy/T);D_.r={x:Math.min(tx,D_.x0)*T,y:Math.min(ty,D_.y0)*T,w:(Math.abs(tx-D_.x0)+1)*T,h:(Math.abs(ty-D_.y0)+1)*T}}
else if(D_.t=='wall'){const q=edSnapPt(wx,wy);D_.r=edWallBox(D_.x0,D_.y0,q.x,q.y)}
else if(D_.t=='cut'||D_.t=='zone'){const q=edSnapPt(wx,wy);D_.r=edBoxOf(D_.x0,D_.y0,q.x,q.y)}
else if(D_.t=='box')D_.r=edBoxOf(D_.x0,D_.y0,wx,wy);
else if(D_.t=='pt')edPSMove(D_,p,wx,wy);
else if(edKitMove(D_,wx,wy)){}
else if(D_.t=='move'){const ddx=edSnap(wx+D_.dx)-D_.ax,ddy=edSnap(wy+D_.dy)-D_.ay;if(ddx!==D_.lx||ddy!==D_.ly){D_.lx=ddx;D_.ly=ddy;for(const q of D_.L){q.o.x=q.b.x+ddx;q.o.y=q.b.y+ddy}D_.m=ddx||ddy?1:0;E.mmNeed=1}}
else if(D_.t=='size'){const o=D_.o,b=D_.b,k=D_.k,q=edSnapPt(wx+D_.g[0],wy+D_.g[1]),mn=D_.mn||(D_.z?16:2);let x0=b.x,y0=b.y,x1=b.x+b.w,y1=b.y+b.h;if(k.includes('w'))x0=Math.min(q.x,x1-mn);if(k.includes('e'))x1=Math.max(q.x,x0+mn);if(k.includes('n'))y0=Math.min(q.y,y1-mn);if(k.includes('s'))y1=Math.max(q.y,y0+mn);o.x=x0;o.y=y0;o.w=x1-x0;o.h=y1-y0;D_.m=1}
else if(D_.t=='shmove'){const o=D_.o,dx=edSnapS(wx-D_.dx),dy=edSnapS(wy-D_.dy);if(D_.B.t=='p')o.sh.pts=D_.B.pts.map(q=>[cmR1(q[0]+dx),cmR1(q[1]+dy)]);else{o.sh.x=cmR1(D_.B.x+dx);o.sh.y=cmR1(D_.B.y+dy)}D_.m=1}
else if(D_.t=='shsize'){const o=D_.o,s=o.sh,qx=edSnapS(wx+D_.g[0]),qy=edSnapS(wy+D_.g[1]);if(s.t=='c')s.r=Math.max(4,cmR1(Math.hypot(qx-(o.x+s.x),qy-(o.y+s.y))));
else{const b=D_.b0,k=D_.k;let x0=b.x0,y0=b.y0,x1=b.x1,y1=b.y1;if(k.includes('w'))x0=Math.min(qx,x1-4);if(k.includes('e'))x1=Math.max(qx,x0+4);if(k.includes('n'))y0=Math.min(qy,y1-4);if(k.includes('s'))y1=Math.max(qy,y0+4);s.x=cmR1(x0-o.x);s.y=cmR1(y0-o.y);s.w=cmR1(x1-x0);s.h=cmR1(y1-y0)}D_.m=1}}
else if(E.tool=='select'){const ph=edPSHit(p.x,p.y);if(ph){E.cv.style.cursor='move';E.hov=null;edStatus();return}const hk=edHandleAt(p.x,p.y),h=hk&&hk.k;E.cv.style.cursor=h?(h=='n'||h=='s'?'ns-resize':h=='e'||h=='w'?'ew-resize':h=='nw'||h=='se'?'nwse-resize':'nesw-resize'):'default';
const so=!h&&edShapeObj();if(so&&edInShape(so,wx,wy)){E.cv.style.cursor='move';E.hov=null}else{const hv=h?null:edHit(wx,wy);if((hv&&hv.o)!==(E.hov&&E.hov.o))E.hov=hv;if(!h&&hv)E.cv.style.cursor=edLockIt(hv)?'not-allowed':'move'}}
edStatus()}
function edUp(e){const E=ED;if(!E)return;const D_=E.drag;E.drag=null;E.flip=0;if(!D_)return;const d=E.d,T=d.tile;
if(D_.t=='pan')return edCursor();if(D_.t=='pt')return edPSUp(D_);if(edKitUp(D_))return;
if(D_.t=='paint')return edStrokeEnd(D_.S);
if(D_.t=='rect'){const r=D_.r||{x:D_.x0*T,y:D_.y0*T,w:T,h:T},S_=edStroke(D_.er?'Erase rectangle':'Fill rectangle');for(let y=r.y/T;y<(r.y+r.h)/T;y++)for(let x=r.x/T;x<(r.x+r.w)/T;x++)if(x>=0&&y>=0&&x<d.w&&y<d.h)edPaintTile(S_,y*d.w+x,D_.er);return edStrokeEnd(S_)}
if(D_.t=='wall'){const r=D_.r;if(!r||r.w<2||r.h<2)return edToast('Drag to draw a wall');const ly=edTargetLy('w');if(!ly)return;const w={id:cmUid('w'),x:r.x,y:r.y,w:r.w,h:r.h,s:E.wall,ly};edAdd(d.walls,w,'Draw wall');return}
if(D_.t=='cut'){const r=D_.r;if(!r||r.w<1||r.h<1)return;if(!edCut(r))edToast('No wall there to cut (locked or hidden walls are skipped)');return}
if(D_.t=='zone'){const r=D_.r;if(!r||r.w<16||r.h<16)return edToast('Drag a bigger box to make a spawn zone');const ly=edTargetLy('z');if(!ly)return;const z={id:cmUid('z'),x:r.x,y:r.y,w:r.w,h:r.h,on:true,ly};edAdd(d.zones,z,'Add spawn zone');return edSelect([{t:'z',o:z}])}
if(D_.t=='box'){const r=D_.r,big=r&&(r.w*E.cam.z>4||r.h*E.cam.z>4),ps=edPS();if(big&&D_.ps&&ps&&ps.o===D_.ps.o&&edPSBox(ps,r,D_.add))return;if(big)edBoxSel(r,D_.add);else if(D_.clr)edSelect([]);else E.need=1;return}
// a click (no drag) on one thing of a bigger selection selects just that thing
if(D_.t=='move'){if(!D_.m){if(E.sel.length>1&&D_.h)edSelect([D_.h]);return}const L=D_.L.map(q=>({o:q.o,b:q.b,a:{x:q.o.x,y:q.o.y}}));hPush({n:D_.n,undo(){for(const q of L)Object.assign(q.o,q.b)},redo(){for(const q of L)Object.assign(q.o,q.a)}});return}
if(D_.t=='size'){if(!D_.m)return;const o=D_.o,a={x:o.x,y:o.y,w:o.w,h:o.h},b=D_.b;hPush({n:'Resize',undo(){Object.assign(o,b)},redo(){Object.assign(o,a)}});return}
if(D_.t=='shmove'||D_.t=='shsize'){if(!D_.m)return;const o=D_.o,B=D_.B,A=edClone(o.sh);hPush({n:'Change collision shape',undo(){o.sh=edClone(B)},redo(){o.sh=edClone(A)}})}}
function edWheel(e){if(!ED||edModalOn())return;e.preventDefault();const p=edLocal(e),k=e.ctrlKey?.01:.0015;edZoom(Math.exp(-cl(e.deltaY,-300,300)*k),p.x,p.y)}
// ----- keys (the game's keydown listener sends everything here while the editor is open, so nothing reaches the player) -----


// ----- map size -----
function edResize(nw,nh){const E=ED,d=E.d,T=d.tile;nw=cl(Math.round(nw)||d.w,CMMIN[0],CMMAX);nh=cl(Math.round(nh)||d.h,CMMIN[1],CMMAX);if(nw==d.w&&nh==d.h){edRight();return}
const MW=nw*T,MH=nh*T,gone={obj:d.obj.filter(o=>o.x>MW||o.y>MH),walls:d.walls.filter(w=>w.x>=MW||w.y>=MH),spawns:d.spawns.filter(s=>s.x>MW||s.y>MH),zones:d.zones.filter(z=>z.x>=MW||z.y>=MH),areas:d.areas.filter(a=>a.x>=MW||a.y>=MH),paths:d.paths.filter(l=>l.x>MW||l.y>MH),feats:d.feats.filter(f=>f.x>MW||f.y>MH)};
const n=gone.obj.length+gone.walls.length+gone.spawns.length+gone.zones.length+gone.areas.length+gone.paths.length+gone.feats.length,cut=d.w*d.h-Math.min(d.w,nw)*Math.min(d.h,nh)>0&&(nw<d.w||nh<d.h);
const go=()=>edResizeNow(nw,nh,gone);if(!n&&!cut)return go();
const parts=[];if(gone.obj.length)parts.push(gone.obj.length+' prop'+(gone.obj.length>1?'s':''));if(gone.walls.length)parts.push(gone.walls.length+' wall'+(gone.walls.length>1?'s':''));if(gone.spawns.length)parts.push(gone.spawns.length+' spawn point'+(gone.spawns.length>1?'s':''));if(gone.zones.length)parts.push(gone.zones.length+' spawn zone'+(gone.zones.length>1?'s':''));for(const[k,nm]of[['areas','area'],['paths','path'],['feats','special feature']])if(gone[k].length)parts.push(gone[k].length+' '+nm+(gone[k].length>1?'s':''));
edModal('Make the map smaller?',`<p>The map becomes ${nw}×${nh} tiles. Ground painted beyond that is cut off${parts.length?', and these are removed: <b>'+parts.join(', ')+'</b>':''}.</p><p>You can undo this.</p>`,[['Cancel','',()=>{edRight()}],['Resize','red',go]])}
function edResizeNow(nw,nh,gone){const E=ED,d=E.d,T=d.tile,MW=nw*T,MH=nh*T,b={w:d.w,h:d.h,ter:d.ter,ovl:d.ovl,rtr:d.rtr,start:d.start?{x:d.start.x,y:d.start.y}:null},gi=d.pal.indexOf(d.ground)>=0?d.pal.indexOf(d.ground):cmPi(d,d.ground);
const nt=new Uint8Array(nw*nh).fill(gi),no=new Uint8Array(nw*nh),nr=new Uint8Array(nw*nh);for(let y=0;y<Math.min(d.h,nh);y++)for(let x=0;x<Math.min(d.w,nw);x++){nt[y*nw+x]=d.ter[y*d.w+x];no[y*nw+x]=d.ovl[y*d.w+x];nr[y*nw+x]=d.rtr[y*d.w+x]}
const rem=[];for(const k of['obj','walls','spawns','zones','areas','paths','feats'])for(const o of gone[k])rem.push({k,o,i:d[k].indexOf(o)});rem.sort((a,c)=>a.i-c.i);
const clips=[];for(const w of d.walls.concat(d.zones,d.areas,d.feats.filter(f=>!f.pts)))if(!rem.some(r=>r.o===w)&&(w.x+w.w>MW||w.y+w.h>MH))clips.push({o:w,b:{w:w.w,h:w.h},a:{w:Math.min(w.w,MW-w.x),h:Math.min(w.h,MH-w.y)}});
const a={w:nw,h:nh,ter:nt,ovl:no,rtr:nr,start:d.start?{x:cl(d.start.x,8,MW-8),y:cl(d.start.y,8,MH-8)}:null};
const apply=s=>{d.w=s.w;d.h=s.h;d.ter=s.ter;d.ovl=s.ovl;d.rtr=s.rtr;if(d.start&&s.start){d.start.x=s.start.x;d.start.y=s.start.y}};
const redo=()=>{apply(a);for(let j=rem.length-1;j>=0;j--){const r=rem[j],k=d[r.k].indexOf(r.o);if(k>=0)d[r.k].splice(k,1)}for(const c of clips)Object.assign(c.o,c.a);ED.sel=[];edAllDirty();edLay()},
undo=()=>{apply(b);for(const r of rem)d[r.k].splice(Math.min(r.i,d[r.k].length),0,r.o);for(const c of clips)Object.assign(c.o,c.b);edAllDirty();edLay()};
redo();hPush({n:'Resize map',t:1,undo,redo});edFit()}
// ----- saving -----
async function edSave(copy){const E=ED;if(!E||E.saving)return 0;if(E.src=='proptest'&&!copy){E.mark=hTop();edToast('The prop test arena isn\'t saved: BACK returns to Prop Studio');edUI();return 1}if(E.off&&!copy&&typeof mpSaveDraft=='function')return mpSaveDraft();   // an official map saves a draftE.saving=1;edToast('Saving…');let ok=0;
try{let d=E.d;if(copy){d=cmClone(E.d);d.id=cmUid('m');d.name=(E.d.name.slice(0,33)+' (copy)');d.created=new Date().toISOString()}d.updated=new Date().toISOString();
const json=cmWrite(d),thumb=edMakeThumb(d);await msWrite([['put','maps',{id:d.id,json}],['put','meta',{id:d.id,name:d.name,desc:d.desc,w:d.w,h:d.h,created:d.created,updated:d.updated,thumb}],['del','kv','draft']]);
if(!ED)return 1;if(copy){hReset();E.d=d;E.off=null;edAllDirty()}E.mark=hTop();E.src='saved';E.probs=cmLint(E.d);ok=1;cmLoadAll().catch(()=>{});edToast(copy?'Saved a copy: you are now editing it':msMem()?'Saved for this visit only (export to keep it)':'Saved')}
catch(err){edModal('Could not save',`<p>${edEsc(err&&err.message||err)}</p><p>Your changes are still here. Use Export JSON to keep a copy on your computer.</p>`,[['OK','',()=>0],['Export JSON','go',edExport]])}
finally{if(ED){ED.saving=0;edUI()}}return ok}
function edExport(){const E=ED;if(!E)return;cmDownload(E.d.name,cmWrite(E.d)).then(ok=>edToast(ok?'Exported':'Export cancelled'))}
// download a map file
// inside the Claude artifact viewer files go through its save prompt (the "downloads" capability); everywhere else, a normal download.
// Resolves 1 when the file was handed over, 0 when the viewer said no.
function cmDownload(name,json){const fn=(String(name||'map').replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'-')||'map')+'.zombdash-map.json',txt=JSON.stringify(json,null,1);
const plain=()=>{try{const b=new Blob([txt],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}catch(e){}return 1};
let cu=null;try{const C=globalThis.claude;if(C&&typeof C.use=='function')cu=C.use('downloads')}catch(e){}if(!cu)return Promise.resolve(plain());
return Promise.resolve(cu).then(dl=>dl?dl.save({filename:fn,data:txt}).then(()=>1,e=>e&&e.code=='declined'?0:plain()):plain(),()=>plain())}
// ----- playtest -----
function edPlaytest(){const E=ED,u=rsList(S.ac,'f'),ci=u.includes(E.ptc!=null?E.ptc:sel)?(E.ptc!=null?E.ptc:sel):u[0],pr=E.probs.filter(p=>p.lv=='err');
edModal('Playtest',`<p>Plays this map in the real game. Nothing you earn is kept, and Esc → Back to editor returns here with everything as you left it.</p>${pr.length?`<p class=edwarn>⚠ ${edEsc(pr[0].m)}</p>`:''}
<label class=edf><span>Survivor</span><select id=edptc>${u.map(i=>`<option value=${i}${i==ci?' selected':''}>${edEsc(CH[i].n)}</option>`).join('')}</select></label>
<label class=edf><span>Start at wave</span><select id=edptw>${[1,5,9,10,15,19,20].map(w=>`<option${w==(E.ptw||1)?' selected':''}>${w}</option>`).join('')}</select></label>
<label class=edf><span>Difficulty</span><select id=edptd>${[0,1,2].map(i=>`<option value=${i}${i==(E.ptd!=null?E.ptd:S.dlf)?' selected':''}>${DNm(i,0)}</option>`).join('')}</select></label>`,
[['Cancel','',()=>0],['Start','go',()=>{const q=id=>{const el=E.root&&E.root.querySelector('#'+id);return el?+el.value:null};E.ptc=q('edptc')??ci;E.ptw=q('edptw')||1;E.ptd=q('edptd')??S.dlf;edModalOff();ptStart({ci:E.ptc,w:E.ptw,dif:E.ptd})}]])}
function edHide(){const E=ED;if(!E)return;if(wkCtlIs('ed'))wkCtlClose();E.vis=0;if(E.root)E.root.style.display='none'}
function edShow(){const E=ED;if(!E)return;E.vis=1;mode='edit';if(E.root)E.root.style.display='';E.need=1;E.mmNeed=1;edUI()}
// leaving the page with unsaved changes: the browser asks first (and the draft is kept)
addEventListener('beforeunload',e=>{if(ED&&edIsDirty()){edDraft();e.preventDefault();e.returnValue=''}});
