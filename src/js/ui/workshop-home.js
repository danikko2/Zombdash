//# ui/workshop-home.js — The Workshop selection screen (main menu → WORKSHOP): one big tile per editor (WSED), the "being built" page of an editor that isn't in yet, and the shared unsaved-changes guard (wsGuard)
// ---------- workshop home ----------
// WSED is the list of editors, in the order of the tiles. A NEW EDITOR IS ONE ENTRY HERE (and nothing else on this screen):
//   id    short id (also the picture kind in wsArt)
//   n     the name on the tile                      k     the small line over it
//   d     one sentence: what it's for               c     its accent colour (a Night Ops CSS variable)
//   go    what the tile opens (a function)          st    a function → the status line under the text
//   ph    the phase it arrives in, while it is still being built (leave out once the editor is in: the tile then opens it)
//   lib   a function → [{n, pic, go}] its library (go: js that opens the item, once that works), will: [...] what it will do,
//         note: the small print; all shown on the "being built" page. cta: the words on the tile's bar
const WSED=[
{id:'map',n:'MAP EDITOR',k:'MAPS',d:'Create, modify, and test maps.',c:'--na',go:()=>workshop(),
 st:()=>CMLOK?CML.length+(CML.length==1?' map':' maps')+' of yours':'Your maps'},
{id:'prop',n:'PROP EDITOR',k:'PROP STUDIO',d:'Create and modify environmental assets.',c:'--ng',go:()=>psOpen(),
 st:()=>PRMINE.length?PRMINE.length+(PRMINE.length==1?' prop':' props')+' of yours':'Trees, furniture, signs, lights…'},
{id:'sprite',n:'SPRITE EDITOR',k:'CHARACTERS',d:'Create, modify, and animate character sprites.',c:'--nc',ph:3,go:()=>wsSoon('sprite'),cta:'TRY THE PIXEL TOOLS',
 st:()=>wsChars().length+' characters ready to load',lib:()=>wsChars().map(c=>({n:c.n,pic:`<canvas class=wzcv data-wzc="${c.id},2,0"></canvas>`,go:`seOpen('${c.id}')`})),
 note:'The pixel tools are in (Phase 2): click a character to open it. You can draw, pick colours, move parts a pixel at a time, undo, and save a draft on this device. The game itself is not changed.',
 will:['Done: fix a single pixel, a leg or a boot on one frame, in one direction','Done: watch the walk keep playing beside the frame you are fixing','Done: pick any colour off the character with the eyedropper','Phase 3: the preview drawn by the game, with arms and a weapon','Phase 3: see-through neighbouring frames and a reference character','Phase 3: test a draft in the game, then apply it (developer)']},
{id:'weapon',n:'WEAPON EDITOR',k:'WEAPONS',d:'Create, modify, configure, and test weapons.',c:'--nr',ph:4,go:()=>wsSoon('weapon'),
 st:()=>WP.length+' weapons ready to load',lib:()=>WP.map((w,i)=>({n:w.n,pic:`<canvas class=wzcv data-wzg="${i}"></canvas>`})),
 will:['Redraw a weapon pixel by pixel','Move it in the hands one pixel at a time, with any survivor holding it','Change damage, fire rate, spread, price and the rest with sliders and exact numbers','Try it on zombies in a test area, then go back to editing']}];
const wsEd=id=>WSED.find(e=>e.id==id);
// every character on the character system: [{id, n, D}] (from CRDEF, so a new survivor shows up by itself)
function wsChars(){const L=[];try{for(const id in CRDEF){const D=CRDEF[id];L.push({id,n:(CH[D.ci]&&CH[D.ci].n)||id,D})}}catch(e){}return L}
// ----- the selection screen -----
async function wsHome(msg){mode='menu';UIS='wsh';MPn=0;try{music('menu');duck(1)}catch(e){}const h0=wsHomePage(msg);show(h0);wsPaint();
try{await cmLoadAll()}catch(e){}try{WSD=await msGet('kv','draft')}catch(e){WSD=null}try{await prLoadMine()}catch(e){}
if(UIS!='wsh'||mode!='menu')return;const h1=wsHomePage(msg);if(h1!=h0){show(h1);wsPaint()}}
function wsHomePage(msg){const D_=WSD&&WSD.json?WSD:null;
const notes=(msg?`<p class=wsmsg2>${msg}</p>`:'')+(D_?`<div class=cpb><b>Unsaved map changes found</b><small>Your changes to “${edEsc(D_.name)}” were never saved. Open the Map Editor to get them back.</small><div class=row><button data-q=1 class=nb onclick="wsEdGo('map')">OPEN MAP EDITOR</button></div></div>`:'');
return hubPage('ws',`<div class=wzh><div class=wzhd><button data-q=1 class=nb onclick="sfx('click');menu()" title="Back to the main menu">${nxi('back')}MAIN MENU${kc('ESC')}</button><div class=wzhn><b>WORKSHOP</b><small>Your game-making toolkit. Pick what you want to work on.</small></div></div>${notes}
<div class=wzg style="--n:${WSED.length}">${WSED.map(wsTile).join('')}</div></div>`)}
function wsTile(e){let st='';try{st=e.st?e.st():''}catch(x){}
return `<button data-q=1 class="wzt${e.ph?' soon':''}" style="--wc:var(${e.c})" onclick="wsEdGo('${e.id}')" aria-label="${e.n}. ${e.d}"><span class="wza wza-${e.id}">${wsArt(e.id)}${e.ph?`<i class=wzph>BEING BUILT · PHASE ${e.ph}</i>`:''}</span>
<span class=wzb><span class=wzk>${e.k}</span><span class=wzn>${e.n}</span><span class=wzd>${e.d}</span><span class=wzs>${edEsc(st)}</span></span><span class=wzo>${e.cta||(e.ph?'SEE WHAT IS COMING':'OPEN')}${nxi('r',18)}</span></button>`}
function wsEdGo(id){const e=wsEd(id);if(!e)return;sfx('click');e.go()}
// the picture on a tile, made from the game's own art (canvases are painted by wsPaint after the page is shown)
function wsArt(id){try{
if(id=='map'){const u=mpImg(0)||mpImg(S.mp);return u?`<img class=wzim alt="" src="${u}">`:''}
if(id=='prop'){const A=edAssets().filter(a=>a.t=='p'),pick=[/tree/i,/couch|sofa/i,/barrel/i,/vending/i].map(r=>A.find(a=>r.test(a.n))).filter(Boolean);return `<span class=wzpr>${(pick.length>=3?pick:A.slice(0,4)).map(a=>`<img alt="" src="${edThumb(a)}">`).join('')}</span>`}
if(id=='sprite')return `<span class=wzsp>${[[4,3],[2,0],[0,5]].map(([r,c])=>`<canvas class=wzcv data-wzc="dave,${r},${c}"></canvas>`).join('')}</span>`;
if(id=='weapon')return `<span class=wzgn>${[2,3,0].map(i=>`<canvas class=wzcv data-wzg="${i}"></canvas>`).join('')}</span>`}catch(e){}return ''}
// paint the character cells (data-wzc="id,row,column" of its atlas) and the gun pictures (data-wzg="weapon number") at one art pixel per canvas pixel
function wsPaint(root){root=root&&root.querySelectorAll?root:ui;if(!root.querySelectorAll)return;
for(const cv of root.querySelectorAll('canvas[data-wzc]')){try{const [id,r,c]=cv.dataset.wzc.split(','),D=CRDEF[id];if(!D)continue;const cw=D.j.cell[0],ch=D.j.cell[1];cv.width=cw;cv.height=ch;cv.style.aspectRatio=cw+'/'+ch;
 let im=CRIM[D.j.id];if(!im){im=CRIM[D.j.id]=new Image();im.src=D.src}const dr=()=>{try{const g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,cw,ch);g.drawImage(im,c*cw,r*ch,cw,ch,0,0,cw,ch)}catch(e){}};
 if(im.complete&&im.naturalWidth)dr();else im.addEventListener('load',dr,{once:true})}catch(e){}}
for(const cv of root.querySelectorAll('canvas[data-wzg]')){try{const b=crGunArt(+cv.dataset.wzg);if(!b){cv.style.display='none';continue}cv.width=b.w;cv.height=b.h;cv.style.aspectRatio=b.w+'/'+b.h;cv.style.setProperty('--gw',b.w);
 const g=cv.getContext('2d'),d=g.createImageData(b.w,b.h);d.data.set(b.d);g.putImageData(d,0,0)}catch(e){}}}
// ----- an editor that is still being built: its library is already here to look at, nothing in it can be changed yet -----
function wsSoon(id){const e=wsEd(id);if(!e||!e.ph)return wsHome();mode='menu';UIS='wss';let L=[];try{L=e.lib?e.lib():[]}catch(x){}
show(hubPage('ws',`<section class="hpan wzl" style="--wc:var(${e.c})"><div class=wkh><button data-q=1 class=nb onclick="sfx('click');wsHome()" title="Back to the Workshop">${nxi('back')}WORKSHOP${kc('ESC')}</button><div><span class=cwk>${e.n} · LIBRARY</span><small>${L.length} loaded from the game. ${L.some(x=>x.go)?'Click one to open it.':'Looking only for now: editing arrives in Phase '+e.ph+'.'}</small></div></div>
<div class="wzlg wzlg-${e.id}">${L.map(x=>x.go?`<button data-q=1 class="wzli wzlb" onclick="${x.go}" title="Open ${edEsc(x.n)}">${x.pic}<span>${edEsc(x.n)}</span></button>`:`<div class=wzli>${x.pic}<span>${edEsc(x.n)}</span></div>`).join('')}</div></section>
<section class="hpan wzr" style="--wc:var(${e.c})"><span class=wzph>BEING BUILT · PHASE ${e.ph}</span><b class=wzrt>${e.n}</b><p class=wzrd>${e.d}</p><span class=cwk>WHAT YOU WILL BE ABLE TO DO</span><ul class=wzul>${(e.will||[]).map(t=>`<li>${nxi('check',16)}<span>${t}</span></li>`).join('')}</ul>
<p class=wzrn>${e.note||'Nothing here changes the game yet. The Map Editor and Prop Editor work as before.'}</p><button data-q=1 class="np go" onclick="sfx('click');wsHome()">BACK TO WORKSHOP${nxi('back',18)}</button></section>`));wsPaint()}
// ----- unsaved changes: one guard for every editor -----
// An editor registers a function that says whether it holds unsaved work (a name to show, or ''). Closing or reloading the page then
// asks first. (Leaving an editor through its own Back button is that editor's own question: edBack, psBack.)
const WSGUARD={};
function wsGuard(id,fn){WSGUARD[id]=fn}
function wsUnsaved(){const L=[];for(const id in WSGUARD){try{const n=WSGUARD[id]();if(n)L.push(n===true?id:String(n))}catch(e){}}return L}
wsGuard('prop',()=>typeof PST!='undefined'&&PST&&PST.dirty?'Prop Editor: '+(PST.def.name||'a prop'):'');
if(typeof addEventListener=='function')addEventListener('beforeunload',e=>{if(wsUnsaved().length){e.preventDefault();e.returnValue=''}});
