//# editor/prop-studio.js — Prop Studio (Workshop → PROP STUDIO): make props from pixels without code. New, import a PNG (pixel art
//# blown up by an image tool is shrunk back to its real pixels), add a PNG on top, pen / eraser / picker / fill / move, canvas size,
//# trim, scale, the anchor (where it stands) and its ground box (what blocks), the settings (props/registry.js), a preview drawn
//# the game's way, SAVE (to "My props" on this device, straight into the map editor's library), copy a built-in prop, open and
//# export .zprop files, TEST (a test arena played by the real game). The developer tools add PUBLISH and EDIT OFFICIAL PROP
//# (dev/prop-publish.js) through the hooks psDevList / psDevTop. The format is docs/prop-format.md.
let PST=null;
const psE=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
// the tools, [id, name]: drawing, then placing (the page and the Controls panel both use these)
const PST1=[['pen','Pen'],['erase','Eraser'],['line','Line'],['rect','Box'],['rectf','Box ■'],['oval','Oval'],['ovalf','Oval ●'],['fill','Fill'],['swap','Swap colour'],['dark','Darker'],['light','Lighter'],['pick','Pick']],PST2=[['move','Move picture'],['foot','Ground box'],['anchor','Anchor'],['split','Top/front'],['lamp','Lamp']];
// what each tool does with the mouse: the line under the picture, and the Controls panel
const PSTHELP={line:'Drag a line.',rect:'Drag a box (outline).',rectf:'Drag a filled box.',oval:'Drag an oval (outline).',ovalf:'Drag a filled oval.',swap:'Click a colour in the picture: all of it becomes your colour.',dark:'Paint to shade pixels darker.',light:'Paint to make pixels lighter.',split:'Click a row: above it is the top of the box, below it the front (2.5D).',
 lamp:'Click to put a lamp there; click a lamp to select it, drag it to move it. Arrows nudge the lamp selected, Delete removes it.',pen:'Click or drag to paint.',erase:'Click or drag to clear pixels.',pick:'Click a pixel to take its colour (and how see-through it is).',fill:'Click to fill an area of one colour.',move:'Drag to move the whole picture.',
 foot:'Drag inside the ground box to move it, drag its edge or corner to resize it, drag anywhere else for a new one. Arrows nudge it (Shift: 4 px). For any shape, pick Polygon on the right.',anchor:'Click a column: the prop stands on the bottom of the picture, there.'};
const PSNUDGE=4;   // Shift+arrow keys move the ground box or a lamp this many pixels (arrow keys alone: 1)
const PSM=8;   // pixels of room around the picture on the canvas (a ground box may reach past it)
// ---- opening: a prop of mine (id), a built-in or official one to copy, or a new one ----
async function psOpen(id,o){o=o||{};await prLoadMine().catch(()=>{});let d=null,kind='new',keep=false;
 if(id&&PRDEF[id]&&PRSRC[id]!='official'){d=JSON.parse(JSON.stringify(PRDEF[id]));kind='mine'}
 else if(id&&o.edit&&typeof psDevEdit=='function'){const r=psDevEdit(id);if(r){d=r.def;kind=r.kind;keep=r.keepArt}}
 else if(id&&cmOB(id)){d=prAsDef(id);if(d){d.id=prNewId(d.name);d.name=('Copy of '+d.name).slice(0,40);d.source='copied from the built-in "'+id+'"';if(!PRDEF[id])d.outline=false}}
 if(!d){const w=24,h=24;d={format:'zombdash-prop',version:1,id:prNewId('prop'),name:'New prop',category:'other',rev:1,art:{w,h,pal:['#00000000'],px:prB64e([w*h-1>255?255:w*h-1,0])},outline:true,foot:{x:-8,y:-6,w:16,h:6},solid:true,shots:'block',height:0};d.art=prArtFrom(new Uint8ClampedArray(w*h*4),w,h)}
 psLoad(d,kind);if(keep){PST.dirtyArt=true}}
function psLoad(d,kind){const px=prArtPx(d.art)||new Uint8ClampedArray(d.art.w*d.art.h*4);
 const O_=PST||{};if(O_.tm)clearInterval(O_.tm);const fr=[px].concat((d.frames||[]).map(a=>prArtPx(a)||new Uint8ClampedArray(d.art.w*d.art.h*4)));PST={def:Object.assign({},d,{art:null,frames:null}),orig:JSON.parse(JSON.stringify(Object.assign({},d,{art:null,frames:null}))),kind,w:d.art.w,h:d.art.h,px,fr,fi:0,bs:O_.bs||1,mir:!!O_.mir,ca:1,col:O_.col||'#8a5a32',tool:O_.tool||'pen',undo:[],redo:[],dirty:kind=='new',dirtyArt:kind=='new',pv:!!O_.pv,cnt:O_.cnt||4,tod:O_.tod||'day',pt:O_.pt||'day',walk:O_.walk!=null?O_.walk:true,li:-1,q:''};if(!PST.def.occlude)PST.def.occlude='none';
 PST.def.foot=PST.def.foot?JSON.parse(JSON.stringify(PST.def.foot)):null;/* its own copy: a polygon's points change in place */psRender();psWalk()}
// keys typed while the focus is outside the Studio (on the page) are the Studio's too, never the game's underneath
function psOut(e){const r=document.getElementById('ps');if(!r){try{for(const k of['keydown','keyup','keypress'])removeEventListener(k,psOut,true)}catch(x){}return}if(r.contains&&r.contains(e.target))return;psKey(e)}
function psClose(){if(wkCtlIs('ps'))wkCtlClose();if(PST&&PST.tm)clearInterval(PST.tm);const d=document.getElementById('ps');if(d){if(d.remove)d.remove();else if(d.parentNode)d.parentNode.removeChild(d)}PST=null}
function psBack(){if(PST&&PST.dirty)return psAsk('Leave without saving?','<p>Your changes to this prop aren\'t saved.</p>',[['STAY',''],['LEAVE','go',()=>{psClose();wsHome()}]]);psClose();wsHome()}
// ---- the page ----
function psRender(){let r=document.getElementById('ps');if(!r){r=document.createElement('div');r.id='ps';for(const k of['keydown','keyup','keypress'])r.addEventListener(k,psKey);document.body.appendChild(r);try{for(const k of['keydown','keyup','keypress'])addEventListener(k,psOut,true)}catch(e){}}
 // a change redraws the page: each column keeps where it was scrolled to, and the field being changed keeps the focus (number arrows)
 const keep={},ae=document.activeElement,sig=el=>el&&el.getAttribute?[el.tagName,el.getAttribute('type'),el.getAttribute('onchange'),el.getAttribute('oninput'),el.getAttribute('onclick')].join('|'):'';
 for(const q of['.psl','.psr','.pscw'])try{const el=r.querySelector(q);if(el)keep[q]=[el.scrollTop,el.scrollLeft]}catch(e){}const fs=ae&&r.contains&&r.contains(ae)&&ae!==r?sig(ae):'';
 const D=PST.def,off=PST.kind=='official'||PST.kind=='override',cats=PRCAT().map(c=>`<option value="${c}"${D.category==c?' selected':''}>${psE((EDCAT.find(x=>x[0]==c)||[c,c])[1])}</option>`).join('');
 const T=PST1,T2=PST2;
 r.innerHTML=`<header class=psh><b>PROP STUDIO</b><span class=pst>${psE(D.name||D.kind)}${off?' · <i>official</i>':''}${PST.dirty?' · unsaved':''}</span>
 <button onclick="psBack()" title="Back to the Workshop">‹ WORKSHOP</button><button onclick="psOpen()">NEW</button><button onclick="psPartsAsk()" title="Build a prop from boxes, legs, shelves, cylinders… in wood, metal, fabric…">NEW FROM PARTS</button><button onclick="psPick('png')">IMPORT PNG</button><button onclick="psPick('add')">ADD PNG</button><button onclick="psPick('file')">OPEN FILE</button>
 ${off?'':'<button class=go onclick="psSave()">SAVE</button>'}<button onclick="psExport()">EXPORT</button>${PST.kind=='mine'?'<button onclick="psDup()">DUPLICATE</button><button onclick="psDel()">DELETE</button>':''}
 <span class=psg><button class=go onclick="psTest()">TEST</button><select onchange="PST.cnt=+this.value">${[1,4,25].map(n=>`<option value=${n}${PST.cnt==n?' selected':''}>${n}×</option>`).join('')}</select><label><input type=checkbox ${PST.pv?'checked':''} onchange="PST.pv=this.checked">2.5D</label><select title="The arena's time of day" onchange="PST.tod=this.value">${[['day','Day'],['sunset','Sunset'],['night','Night'],['dark','Lights only']].map(([k,n])=>`<option value=${k}${PST.tod==k?' selected':''}>${n}</option>`).join('')}</select></span>${typeof psDevTop=='function'?psDevTop(PST):''}</header>
 <aside class=psl>${PST.def.parts?psPartsHTML():''}<span class=pss>MY PROPS</span><div class=psli>${PRMINE.map(p=>`<button class="${PST.def.id==p.id?'on':''}" onclick="psOpen('${p.id}')"><img alt="" src="${psThumb(p)}"><span>${psE(p.name)}</span></button>`).join('')||'<p>None yet: NEW or IMPORT PNG.</p>'}</div>
 <span class=pss>COPY A BUILT-IN PROP</span><input class=psin placeholder="Search: couch, desk, crate…" value="${psE(PST.q)}" oninput="PST.q=this.value;psFind()"><div class=psli id=psfind></div>${typeof psDevList=='function'?psDevList(PST):''}</aside>
 <main class=psm><div class=pstb>${T.map(([k,n])=>`<button class="${PST.tool==k?'on':''}" onclick="PST.tool='${k}';psRender()">${n}</button>`).join('')}
 <select title="Brush size" onchange="PST.bs=+this.value;psRender()">${[1,2,3,5].map(n=>`<option value=${n}${(PST.bs||1)==n?' selected':''}>${n} px</option>`).join('')}</select><label class=psc2><input type=checkbox ${PST.mir?'checked':''} onchange="PST.mir=this.checked;psDraw()"> Mirror</label>
 <input type=color value="${PST.col.slice(0,7)}" oninput="PST.col=this.value;psSw()" title="Colour"><span id=pssw class=pssw></span><label class=psc2 title="How see-through the colour is">Opacity <input type=range min=.1 max=1 step=.05 value="${PST.ca!=null?PST.ca:1}" oninput="PST.ca=+this.value;psRv(this,'%')"><b>${psRvT(PST.ca!=null?PST.ca:1,'%')}</b></label><button onclick="psUndo()" title="Ctrl+Z">UNDO</button><button onclick="psRedo()" title="Ctrl+Y or Ctrl+Shift+Z"${PST.redo&&PST.redo.length?'':' disabled'}>REDO</button><button data-ctl class="psctl${wkCtlIs('ps')?' on':''}" onclick="wkCtlToggle('ps')" title="Keyboard and mouse controls (? or F1)">CONTROLS</button></div>
 <div class=pstb>${psFramesHTML()}</div>
 <div class=pstb>${T2.map(([k,n])=>`<button class="${PST.tool==k?'on':''}" onclick="PST.tool='${k}';psRender()">${n}</button>`).join('')}<span class=pspal>${psPal().map(c=>`<i style="background:${c}" title="${c}" onclick="PST.col='${c}';if(!['pen','line','rect','rectf','oval','ovalf','fill','swap'].includes(PST.tool))PST.tool='pen';psRender()"${PST.col==c?' class=on':''}></i>`).join('')}</span></div>
 <div class=pscw><canvas id=psc></canvas></div>
 <div class=pstb><label>Size <input class=psn type=number min=1 max=256 value=${PST.w} onchange="psSize(+this.value,PST.h)"> × <input class=psn type=number min=1 max=256 value=${PST.h} onchange="psSize(PST.w,+this.value)"></label><button onclick="psTrim()">TRIM</button><button onclick="psScale(2)">×2</button><button onclick="psScale(.5)">×½</button><button onclick="psFlip(1)" title="Flip left-right (every frame)">FLIP ↔</button><button onclick="psFlip(0)" title="Flip upside down">FLIP ↕</button><button onclick="psRot()" title="A quarter turn">TURN ↻</button><span class=psh2>${psHelp()}</span></div></main>
 ${psPanel(D,cats)}`;
 const c=document.getElementById('psc');if(c&&c.addEventListener){c.addEventListener('pointerdown',psDown);c.addEventListener('pointermove',psMove);c.addEventListener('pointerup',psUp);c.addEventListener('pointerleave',psUp)}
 psFind();psDraw();psSw();
 for(const q in keep)try{const el=r.querySelector(q);if(el){el.scrollTop=keep[q][0];el.scrollLeft=keep[q][1]}}catch(e){}
 if(fs)try{for(const el of r.querySelectorAll('input,select,button'))if(sig(el)==fs){el.focus({preventScroll:true});break}}catch(e){}
 if(wkCtlIs('ps'))wkCtlSync()}
// the right column: the preview, then the settings by section (docs/prop-format.md)
function psPanel(D,cats){const sel=(v,o,js)=>`<select class=psin onchange="${js}">${o.map(([k,n])=>`<option value="${k}"${String(v)==String(k)?' selected':''}>${n}</option>`).join('')}</select>`,
 chk=(on,txt,js,dis)=>`<label class=psc><input type=checkbox ${on?'checked':''} ${dis?'disabled':''} onchange="${js}"> ${txt}</label>`,
 rng=(v,a,b,st,js,u)=>`<span class=psrg><input type=range min=${a} max=${b} step=${st} value="${v}" oninput="${js};psRv(this,'${u}');PST.dirty=true;psPrev()" onchange="psRender()"><b>${psRvT(v,u)}</b></span>`,L=D.lights||[],sh=D.shadow,box=D.model=='box';
 return`<aside class=psr><div class=psv><span class=pss>IN THE GAME</span><canvas id=psp width=250 height=190></canvas>
 <span class=psg>${[['day','Day'],['sunset','Sunset'],['night','Night']].map(([k,n])=>`<button class="${PST.pt==k?'on':''}" onclick="PST.pt='${k}';psRender()">${n}</button>`).join('')}<label class=psc><input type=checkbox ${PST.walk?'checked':''} onchange="PST.walk=this.checked;psWalk();psPrev()"> someone walks by</label></span><small id=psmsg>${psE(PST.msg||'')}</small></div>
 <span class=pss>PROP</span><label>Name<input class=psin maxlength=40 value="${psE(D.name||'')}" oninput="PST.def.name=this.value;psDirty(0,1)" onchange="psRender()"></label><label>Category<select class=psin onchange="PST.def.category=this.value;psDirty()">${cats}</select></label>
 <span class=pss>WALKING AND BULLETS</span>${chk(D.solid,'Blocks walking (players and zombies)',"PST.def.solid=this.checked;if(this.checked&&!PST.def.foot)psAutoFoot();psDirty(1)")}
 <label>Bullets ${sel(D.shots||'block',[['block','Stop at it'],['over','Fly over it (low things)'],['through','Pass through it (fences, cloth, leaves)'],['auto','By its height (over if lower than '+PRBH+')']],"PST.def.shots=this.value;psDirty()")}</label><small>${psShotTxt(D)}</small>
 <label>Ground box shape ${sel(psPoly()?'poly':'box',[['box','Box'],['poly','Polygon (any shape)']],"psFootShape(this.value)")}</label>
 ${psPoly()?psPolyFields(psPoly()):`<label>Ground box <small>(from the anchor, in pixels)</small><span class=ps4>${['x','y','w','h'].map(k=>`<input class=psn type=number value="${D.foot?D.foot[k]:''}" onchange="psFootSet('${k}',+this.value)" title="${k}">`).join('')}</span></label>`}<span class=psg><button onclick="psAutoFoot();psDirty(1)">AUTO GROUND BOX</button>${D.foot?'<button onclick="PST.def.foot=null;PST.def.solid=false;psDirty(1)">NONE</button>':''}</span>
 <span class=pss>2.5D</span><label>Height <small>(0 = flat: it lies on the ground)</small><input class=psin type=number min=0 max=256 value="${D.height||0}" onchange="PST.def.height=Math.max(0,Math.min(256,+this.value|0));psDirty()"></label>
 <label>Shape ${sel(box?'box':'stack',[['stack','Its picture, stacked up'],['box','A box: a top and a front']],"PST.def.model=this.value;if(this.value=='box')psAutoSplit();psDirty()")}</label>
 ${box?`<label>The top ends at row <small>(or the Top/front tool)</small><input class=psn type=number min=1 max=${PST.h-1} value="${D.split}" onchange="PST.def.split=Math.max(1,Math.min(PST.h-1,+this.value|0));psDirty()"></label><label>Depth <small>(how far back the box goes)</small><input class=psn type=number min=1 max=256 value="${D.depth}" onchange="PST.def.depth=Math.max(1,Math.min(256,+this.value|0));psDirty()"></label>`:''}
 <small>${D.occlude=='over'?'It hangs over people, so it stays flat on a 2.5D map.':D.height>0?'On a 2.5D map it stands '+D.height+' tall'+(box?' as a box, the rows above the blue line its top':'')+'. TEST with 2.5D ticked to see it.':'Give it a height to stand it up on 2.5D maps.'}</small>
 <span class=pss>PEOPLE AND IT</span>${sel(D.occlude||'none',[['none','They walk over it (it\'s on the ground)'],['behind','It hides them when they\'re behind it'],['over','It hangs over them (tree tops, signs)']],"PST.def.occlude=this.value;PST.def.fade=this.value=='over'?.35:.55;psDirty()")}
 ${D.occlude&&D.occlude!='none'?`<label>How much of it shows over them ${rng(D.fade||.5,.1,.9,.05,'PST.def.fade=+this.value','%')}</label>`:''}
 <label>Opacity ${rng(D.alpha||1,.1,1,.05,'PST.def.alpha=+this.value<.995?+this.value:undefined','%')}</label>${chk(D.outline!==false,'Dark outline (like the built-in props)',"PST.def.outline=this.checked;psDirty()")}
 <span class=pss>SHADOW</span>${chk(!!sh,'Casts a shadow (with the map\'s light: long at sunrise and sunset, straight down under a roof)',"PST.def.shadow=this.checked?{len:1}:undefined;psDirty()")}
 ${sh?`<label>Length ${rng(sh.len||1,.1,3,.1,'PST.def.shadow.len=+this.value','x')}</label><label>Direction ${sel(sh.dir==null?'map':'fixed',[['map','The map\'s light'],['fixed','Always the same way']],"if(this.value=='map')delete PST.def.shadow.dir;else PST.def.shadow.dir=35;psDirty()")}</label>${sh.dir!=null?`<label>It falls toward ${rng(sh.dir,0,355,5,'PST.def.shadow.dir=+this.value','deg')}</label>`:''}`:''}
 <span class=pss>LIGHTS</span><small>The Lamp tool: click the picture to put a lamp there (drag one to move it). Lamps light up at sunset and night.</small>
 ${L.map((l,i)=>`<div class="pslamp${PST.li==i?' on':''}"><span class=psg><b onclick="PST.li=${i};psRender()">Lamp ${i+1}</b><input type=color value="${l.color}" onchange="PST.def.lights[${i}].color=this.value;psDirty()" title="Colour"><button onclick="psLampDel(${i})">REMOVE</button></span>
  <label>Reach ${rng(l.r,8,400,2,'PST.def.lights['+i+'].r=+this.value','px')}</label><label>Brightness ${rng(l.strength,.1,1.5,.05,'PST.def.lights['+i+'].strength=+this.value','%')}</label>
  <span class=ps4>${sel(l.flicker||'',[['','Steady'],['flk','Candle flicker'],['fire','Fire'],['glow','Soft pulse'],['blink','Blinking'],['flare','Flare'],['fault','Failing bulb']],"if(this.value)PST.def.lights["+i+"].flicker=this.value;else delete PST.def.lights["+i+"].flicker;psDirty()")}
  ${sel(l.beam||0,[[0,'All round'],[15,'Narrow beam'],[30,'Beam'],[60,'Wide beam']],"const v=+this.value;if(v){PST.def.lights["+i+"].beam=v;PST.def.lights["+i+"].aim=PST.def.lights["+i+"].aim||0}else{delete PST.def.lights["+i+"].beam;delete PST.def.lights["+i+"].aim}psDirty()")}
  ${l.beam?sel(l.aim||0,[[0,'Down'],[90,'Left'],[180,'Up'],[270,'Right']],"PST.def.lights["+i+"].aim=+this.value;psDirty()"):''}</span></div>`).join('')}
 ${L.length<PRLT?'<button onclick="psLampAdd()">ADD LAMP</button>':''}
 ${psAnimHTML(D)}${PST.kind=='override'?'':psVarHTML(D)}
 <span class=pss>SOURCE</span><label>Made by / source<input class=psin maxlength=200 value="${psE(D.author||D.source||'')}" oninput="PST.def.author=this.value;psDirty(0,1)"></label>
 <label>Licence<input class=psin maxlength=200 value="${psE(D.license||'')}" placeholder="own work" oninput="PST.def.license=this.value;psDirty(0,1)"></label></aside>`}
function psRvT(v,u){v=+v;return u=='%'?Math.round(v*100)+'%':u=='x'?v.toFixed(1)+'×':u=='deg'?['→','↘','↓','↙','←','↖','↑','↗'][Math.round(v/45)%8]+' '+v+'°':v+' '+u}
function psRv(el,u){const b=el.nextElementSibling;if(b)b.textContent=psRvT(el.value,u)}
function psShotTxt(D){if(!D.solid||!D.foot)return'A decoration: people walk through it and bullets pass.';const f=prShotFlag(D,PST.h);return'Blocks walking; bullets '+(f==2?(D.shots=='through'?'pass through it':'fly over it'):'stop at it')+(D.damage?' (they can break it)':'')+'.'}
function psAutoSplit(){const D=PST.def;let t0=-1,b1=-1;for(let j=0;j<PST.h;j++)for(let i=0;i<PST.w;i++)if(PST.px[(j*PST.w+i)*4+3]>=170){if(t0<0)t0=j;b1=j;break}
 if(t0<0){t0=0;b1=PST.h-1}if(!(D.split>t0&&D.split<=b1))D.split=Math.max(t0+1,Math.min(b1,t0+Math.round((b1-t0)*.3)));if(!D.depth)D.depth=D.foot?D.foot.h:10;if(!(D.height>0))D.height=Math.max(8,Math.round(PST.h*.6))}
function psLampAdd(x,y){const D=PST.def;if((D.lights||[]).length>=PRLT)return;psPush();D.lights=D.lights||[];D.lights.push({x:x!=null?x:0,y:y!=null?y:-Math.round(PST.h*.7),r:80,color:'#ffe2a8',strength:1});PST.li=D.lights.length-1;PST.tool='lamp';if(PST.pt=='day')PST.pt='night';psDirty()}
function psLampDel(i){if(!PST.def.lights||!PST.def.lights[i])return;psPush();PST.def.lights.splice(i,1);PST.li=-1;psDirty()}
// the survivor walking by in the preview (and the lamps' flicker): redrawn while the Studio is open
function psWalk(){if(PST.tm){clearInterval(PST.tm);PST.tm=0}const anim=PST.walk||(PST.def.lights||[]).some(l=>l.flicker)||PST.def.anim&&PST.fr.length>1;if(!anim||typeof setInterval!='function')return;
 PST.tm=setInterval(()=>{if(!PST||!document.getElementById('psp')){if(PST&&PST.tm)clearInterval(PST.tm);return}psPrev(1)},90)}
// ---- BUILD FROM PARTS (props/parts.js): the parts list in the left column; any change draws the picture again from the parts ----
function psPartsAsk(){psAsk('New prop from parts','<p>Start from one of these and change its parts (sizes, materials, colours), or start empty.</p>',
 Object.keys(PPSTART).map(k=>[PPSTART[k][0],'',()=>psNewParts(k)]).concat([['Empty','',()=>psNewParts('')],['Cancel','',()=>0]]))}
function psNewParts(k){const L=k&&PPSTART[k]?JSON.parse(JSON.stringify(PPSTART[k][1])):[{t:'box',x:0,y:0,z:0,w:20,d:10,h:12,m:'wood'}],r=ppRender(L),name=k&&PPSTART[k]?PPSTART[k][0]:'Parts prop';
 psLoad({format:'zombdash-prop',version:1,id:prNewId(name),name,category:'furniture',rev:1,art:prArtFrom(r.px,r.w,r.h),outline:true,foot:null,solid:true,shots:'auto',height:0,parts:r.parts},'new');PST.pauto=true;psBake(1);psMsg('Built from parts: change them on the left.')}
function psBake(noPush){const D=PST.def,r=ppRender(D.parts);if(!r)return;if(!noPush)psPush();if(r.w!=PST.w||r.h!=PST.h)psResize(r.w,r.h);psPx(new Uint8ClampedArray(r.px));D.parts=r.parts;
 if(PST.pauto){const a=ppAuto(D.parts,r.h);if(a){D.foot=a.foot;D.solid=true;D.height=a.height;D.model='box';D.split=a.split;D.depth=a.depth}}PST.dirty=PST.dirtyArt=true;PST.eC=null;psRender()}
function psPart(i,k,v){const p=PST.def.parts[i];if(!p)return;if(k=='c'&&!v)delete p.c;else p[k]=v;psBake()}
function psPartAdd(t){const P=PST.def.parts||(PST.def.parts=[]);if(P.length>=PPLIM.N)return;const top=P.reduce((a,p)=>Math.max(a,p.z+p.h),0),D={box:{w:20,d:10,h:12},top:{w:30,d:12,h:3,z:top},legs:{w:26,d:8,h:12,n:4,m:'metal'},cyl:{w:16,d:6,h:18,s:'plain'},shelf:{w:30,d:6,h:40,n:3,s:'books'},crate:{w:20,d:10,h:14,s:'planks'},panel:{w:30,d:3,h:20,s:'plain'},cushion:{w:30,d:10,h:5,n:1,m:'fabric',z:top}}[t]||{};
 P.push(Object.assign({t,x:0,y:0,z:0,m:'wood'},D));PST.pi=P.length-1;psBake()}
function psPartMove(i,d){const P=PST.def.parts,j=i+d;if(j<0||j>=P.length)return;[P[i],P[j]]=[P[j],P[i]];PST.pi=j;psBake()}
function psPartCopy(i){const P=PST.def.parts;if(P.length>=PPLIM.N)return;const q=Object.assign({},P[i]);q.x=Math.min(PPLIM.XY,q.x+q.w+2);P.splice(i+1,0,q);PST.pi=i+1;psBake()}
function psPartDel(i){PST.def.parts.splice(i,1);PST.pi=-1;if(!PST.def.parts.length){delete PST.def.parts;psRender();return}psBake()}
function psPartsHTML(){const P=PST.def.parts,num=(i,k,lab,a,b,t)=>`<label title="${t}">${lab}<input class=psn type=number min=${a} max=${b} value="${P[i][k]??''}" onchange="psPart(${i},'${k}',+this.value)"></label>`,
 sel=(i,k,o,v)=>`<select onchange="psPart(${i},'${k}',this.value)">${o.map(([a,n])=>`<option value="${a}"${v==a?' selected':''}>${n}</option>`).join('')}</select>`;
 return`<span class=pss>BUILT FROM PARTS</span><label class=psc><input type=checkbox ${PST.pauto?'checked':''} onchange="PST.pauto=this.checked;if(this.checked)psBake()"> Ground box and 2.5D follow the parts</label>
 <small>Changing a part draws the picture again from the parts: paint last.</small>${P.map((p,i)=>`<div class="pspart${PST.pi==i?' on':''}"><span class=psg><b onclick="PST.pi=${i};psRender()">${i+1}. ${psE(PPTYPE[p.t].split(' (')[0])}</b><button title="Further back in the list" onclick="psPartMove(${i},-1)">▲</button><button title="Further on" onclick="psPartMove(${i},1)">▼</button><button onclick="psPartCopy(${i})">COPY</button><button onclick="psPartDel(${i})">×</button></span>
  <span class=ps4>${sel(i,'m',Object.keys(PPMAT).map(m=>[m,PPMAT[m][0]]),p.m)}<input type=color value="${p.c||PPMAT[p.m][1]}" onchange="psPart(${i},'c',this.value)" title="Colour">${p.c?`<button title="The material's own colour" onclick="psPart(${i},'c','')">↺</button>`:''}</span>
  <span class=ps6>${num(i,'w','W',1,PPLIM.W,'Width')}${num(i,'d','D',0,PPLIM.D,'Depth: its top, seen from above')}${num(i,'h','H',0,PPLIM.H,'Height: its front')}${num(i,'x','X',-PPLIM.XY,PPLIM.XY,'Left (−) or right (+) of the middle')}${num(i,'y','Back',0,PPLIM.XY,'How far back it stands')}${num(i,'z','Up',0,PPLIM.H,'How high it is raised (a top on legs)')}</span>
  ${['legs','shelf','crate','cyl','cushion'].includes(p.t)?`<span class=ps4>${num(i,'n',{legs:'Legs',shelf:'Shelves',crate:'Drawers',cyl:'Hoops',cushion:'Seats'}[p.t],1,12,'How many')}${PPSTY[p.t]?sel(i,'s',PPSTY[p.t],p.s):''}</span>`:PPSTY[p.t]?`<span class=ps4>${sel(i,'s',PPSTY[p.t],p.s)}</span>`:''}</div>`).join('')}
 <select onchange="if(this.value)psPartAdd(this.value)"><option value="">ADD A PART…</option>${Object.keys(PPTYPE).map(t=>`<option value=${t}>${PPTYPE[t]}</option>`).join('')}</select>`}
// ---- frames: more pictures the same size, for animation and damage looks (PST.fr; frame 1 is the prop's own picture) ----
function psFrThumb(px){try{const c=document.createElement('canvas');c.width=PST.w;c.height=PST.h;const g=c.getContext('2d');if(!g||!g.putImageData||typeof ImageData=='undefined')return'';g.putImageData(new ImageData(new Uint8ClampedArray(px),PST.w,PST.h),0,0);return c.toDataURL?c.toDataURL():''}catch(e){return''}}
function psFramesHTML(){const n=PST.fr.length;return`<span class=psfl>FRAMES</span>${PST.fr.map((f,i)=>`<button class="psfrb${i==PST.fi?' on':''}" onclick="psFrame(${i})" title="Frame ${i+1}"><img alt="" src="${psFrThumb(f)}"><span>${i+1}</span></button>`).join('')}
 ${n<1+PRLIM.FR?'<button onclick="psFrameAdd()" title="A copy of this frame, to change">ADD FRAME</button>':''}${n>1?`<button onclick="psFrameDel()">DELETE FRAME</button><label class=psc2><input type=checkbox ${PST.onion?'checked':''} onchange="PST.onion=this.checked;psDraw()"> Onion skin</label>`:''}`}
function psFrame(i){PST.fi=i;PST.px=PST.fr[i];psRender()}
function psFrameAdd(){psPush();PST.fr.splice(PST.fi+1,0,new Uint8ClampedArray(PST.px));PST.fi++;PST.px=PST.fr[PST.fi];psFrFix(PST.fi,1);PST.dirty=PST.dirtyArt=true;PST.eC=null;psRender()}
function psFrameDel(){if(PST.fr.length<2)return;psPush();PST.fr.splice(PST.fi,1);psFrFix(PST.fi,-1);PST.fi=Math.min(PST.fi,PST.fr.length-1);PST.px=PST.fr[PST.fi];PST.dirty=PST.dirtyArt=true;PST.eC=null;psRender()}
// frame numbers in the settings follow a frame added or taken out at i
function psFrFix(i,dlt){const D=PST.def,f=v=>v==null?v:dlt>0?(v>=i?v+1:v):(v==i?null:v>i?v-1:v);if(D.damage){D.damage.damaged=f(D.damage.damaged);D.damage.broken=f(D.damage.broken);for(const k of['damaged','broken'])if(D.damage[k]==null)delete D.damage[k]}
 if(D.anim&&D.anim.seq){D.anim.seq=D.anim.seq.map(f).filter(v=>v!=null);if(D.anim.seq.length<2)delete D.anim.seq}if(PST.fr.length<2)delete D.anim}
function psAnimHTML(D){const n=PST.fr.length,A=D.anim,G=D.damage,fo=(v,none)=>[[ '',none]].concat(PST.fr.map((_,i)=>[i,'Frame '+(i+1)])).map(([k,t])=>`<option value="${k}"${String(v??'')===String(k)?' selected':''}>${t}</option>`).join(''),seq=A&&(A.seq||PST.fr.map((_,i)=>i).filter(i=>!G||i!==G.damaged&&i!==G.broken));
 return`<span class=pss>ANIMATION AND DAMAGE</span>${n<2?'<small>ADD FRAME (above the picture) to animate it, or to give it damaged and broken looks.</small>':''}
 <label class=psc><input type=checkbox ${A?'checked':''} ${n<2?'disabled':''} onchange="if(this.checked)PST.def.anim={fps:6};else delete PST.def.anim;psDirty()"> It plays its frames (animation)</label>
 ${A?`<label>Speed <span class=psrg><input type=range min=1 max=30 step=1 value="${A.fps}" oninput="PST.def.anim.fps=+this.value;psRv(this,'fps');PST.dirty=true;PST.eC=null" onchange="psRender()"><b>${A.fps} fps</b></span></label><span class=psg>${PST.fr.map((_,i)=>`<label class=psc2><input type=checkbox ${seq.includes(i)?'checked':''} onchange="psSeq(${i},this.checked)"> ${i+1}</label>`).join('')}</span>`:''}
 <label class=psc><input type=checkbox ${G?'checked':''} onchange="if(this.checked)PST.def.damage={hp:40,sound:'wood'};else delete PST.def.damage;psDirty()"> Bullets can break it</label>
 ${G?`<label>Strength <small>(about 10 for a pistol shot)</small><input class=psn type=number min=1 max=2000 value="${G.hp}" onchange="PST.def.damage.hp=Math.max(1,Math.min(2000,+this.value|0));psDirty()"></label>
  <label>When half broken <select class=psin onchange="psDmg('damaged',this.value)">${fo(G.damaged,'It looks the same')}</select></label><label>When broken <select class=psin onchange="psDmg('broken',this.value)">${fo(G.broken,'It\'s gone')}</select></label>
  <label class=psc><input type=checkbox ${G.rubble?'checked':''} onchange="PST.def.damage.rubble=this.checked||undefined;psDirty()"> What's left still blocks walking</label><label>Sound <select class=psin onchange="PST.def.damage.sound=this.value;psDirty()">${[['wood','Wood'],['clank','Metal'],['hit','Soft']].map(([k,t])=>`<option value=${k}${G.sound==k?' selected':''}>${t}</option>`).join('')}</select></label>`:''}
 ${A||G?'<small>Animated and breakable props are drawn as they are each moment: they stay flat in 2.5D and on the ground with people.</small>':''}`}
function psSeq(i,on){const D=PST.def,G=D.damage,cur=D.anim.seq||PST.fr.map((_,k)=>k).filter(k=>!G||k!==G.damaged&&k!==G.broken),s=new Set(cur);if(on)s.add(i);else s.delete(i);D.anim.seq=[...s].sort((a,b)=>a-b);if(D.anim.seq.length<2)delete D.anim.seq;psDirty()}
function psDmg(k,v){if(v==='')delete PST.def.damage[k];else PST.def.damage[k]=+v;psDirty()}
// ---- colour variants: the map editor offers them as the prop's colours ----
function psVarHTML(D){const V=D.variants||[],main=prMain(prArtFrom(PST.fr[0],PST.w,PST.h));
 return`<span class=pss>COLOUR VARIANTS</span><small>Map makers choose one of these colours for it in the map editor. Each changes a colour of the picture (and its shades) to another.</small>
 <span class=psg><button class="${PST.pvar==null||PST.pvar<0?'on':''}" onclick="PST.pvar=-1;PST.eC=null;psRender()"><i class=psdot style="background:${main}"></i>Original</button></span>
 ${V.map((v,i)=>`<div class=pslamp><span class=psg><input class=psin style="flex:1" maxlength=24 value="${psE(v.name)}" oninput="PST.def.variants[${i}].name=this.value;psDirty(0,1)" onchange="psRender()"><button class="${PST.pvar==i?'on':''}" onclick="PST.pvar=${i};PST.eC=null;psRender()">SHOW</button><button onclick="PST.def.variants.splice(${i},1);if(!PST.def.variants.length)delete PST.def.variants;PST.pvar=-1;psDirty()">×</button></span>
  ${v.swaps.map((s,j)=>`<span class=psg><input type=color value="${s.from}" onchange="PST.def.variants[${i}].swaps[${j}].from=this.value;psDirty()" title="This colour in the picture (and its shades)"> → <input type=color value="${s.to}" onchange="PST.def.variants[${i}].swaps[${j}].to=this.value;psDirty()" title="becomes this">${v.swaps.length>1?`<button onclick="PST.def.variants[${i}].swaps.splice(${j},1);psDirty()">×</button>`:''}</span>`).join('')}
  ${v.swaps.length<4?`<button onclick="PST.def.variants[${i}].swaps.push({from:'${main}',to:'${main}'});psDirty()">ANOTHER COLOUR CHANGE</button>`:''}</div>`).join('')}
 ${V.length<8?`<button onclick="psVarAdd('${main}')">ADD A COLOUR</button>`:''}`}
function psVarAdd(main){const D=PST.def,V=D.variants||(D.variants=[]),H=prHSL(main),to=prRGBh(H[0]+[200,120,40,280,160,320,80,240][V.length%8],Math.max(.35,H[1]),H[2]);V.push({name:'Colour '+(V.length+1),swaps:[{from:main,to}]});PST.pvar=V.length-1;psDirty()}
function psHelp(){return PST.tool=='foot'&&psPoly()?psPolyHelp():PSTHELP[PST.tool]||''}
function psSw(){const s=document.getElementById('pssw');if(s&&s.style)s.style.background=PST.col}
function psDirty(redraw,quiet){PST.dirty=true;PST.eC=null;if(quiet)return;psRender();psWalk()}
function psThumb(d){try{const c=prCanvas(d.art,d.outline);return c&&c.toDataURL?c.toDataURL():''}catch(e){return''}}
function psFind(){const L=document.getElementById('psfind');if(!L)return;const q=String(PST.q||'').toLowerCase().trim();if(q.length<2){L.innerHTML='';return}
 const hits=edAssets().filter(a=>a.t=='p'&&!(PRDEF[a.k]&&PRSRC[a.k]!='official')&&(a.n.toLowerCase().includes(q)||a.k.includes(q))).slice(0,24);
 L.innerHTML=hits.map(a=>`<button onclick="psOpen('${a.k}')" title="Make a copy of it in My props"><img alt="" src="${edThumb(a)}"><span>${psE(a.n)}</span></button>`).join('')||'<p>Nothing by that name.</p>'}
// ---- the canvas ----
function psZoom(){const W_=typeof innerWidth=='number'?innerWidth-640:600,H_=typeof innerHeight=='number'?innerHeight-200:500;return Math.max(2,Math.min(16,Math.floor(Math.min(W_/(PST.w+PSM*2),H_/(PST.h+PSM*2)))||2))}
function psDraw(){const c=document.getElementById('psc');if(!c||!c.getContext)return;const z=psZoom(),W_=(PST.w+PSM*2)*z,H_=(PST.h+PSM*2)*z;c.width=W_;c.height=H_;PST.z=z;const g=c.getContext('2d');if(!g)return;
 g.fillStyle='#24202c';g.fillRect(0,0,W_,H_);for(let j=0;j<PST.h;j++)for(let i=0;i<PST.w;i++){g.fillStyle=(i+j)&1?'#3a3542':'#4a4552';g.fillRect((PSM+i)*z,(PSM+j)*z,z,z)}
 if(PST.onion&&PST.fi>0){const F=PST.fr[PST.fi-1];g.globalAlpha=.28;for(let j=0;j<PST.h;j++)for(let i=0;i<PST.w;i++){const k=(j*PST.w+i)*4;if(!F[k+3])continue;g.fillStyle=`rgb(${F[k]},${F[k+1]},${F[k+2]})`;g.fillRect((PSM+i)*z,(PSM+j)*z,z,z)}g.globalAlpha=1}
 const dx=PST.drag&&PST.tool=='move'?PST.drag.di:0,dy=PST.drag&&PST.tool=='move'?PST.drag.dj:0;
 for(let j=0;j<PST.h;j++)for(let i=0;i<PST.w;i++){const k=(j*PST.w+i)*4;if(PST.px[k+3]==0)continue;g.fillStyle=`rgba(${PST.px[k]},${PST.px[k+1]},${PST.px[k+2]},${PST.px[k+3]/255})`;g.fillRect((PSM+i+dx)*z,(PSM+j+dy)*z,z,z)}
 if(z>=6){g.strokeStyle='rgba(255,255,255,.06)';g.lineWidth=1;g.beginPath();for(let i=0;i<=PST.w;i++){g.moveTo((PSM+i)*z+.5,PSM*z);g.lineTo((PSM+i)*z+.5,(PSM+PST.h)*z)}for(let j=0;j<=PST.h;j++){g.moveTo(PSM*z,(PSM+j)*z+.5);g.lineTo((PSM+PST.w)*z,(PSM+j)*z+.5)}g.stroke()}
 // a shape being dragged (and its mirror image), the mirror's middle line, an onion skin of the frame before
 if(PST.drag&&PSSHP.has(PST.tool)){const q=PST.drag.q||PST.drag.p,c=psRGBA();g.fillStyle=`rgba(${c[0]},${c[1]},${c[2]},.75)`;for(const[x0,y0]of psShape(PST.tool,PST.drag.p.i,PST.drag.p.j,q.i,q.j))psStamp(x0,y0,(x,y)=>g.fillRect((PSM+x)*z,(PSM+y)*z,z,z))}
 if(PST.mir){g.strokeStyle='rgba(255,120,200,.7)';g.setLineDash&&g.setLineDash([3,3]);g.beginPath();g.moveTo((PSM+PST.w/2)*z+.5,PSM*z-8);g.lineTo((PSM+PST.w/2)*z+.5,(PSM+PST.h)*z+8);g.stroke();g.setLineDash&&g.setLineDash([])}
 const ax=(PSM+PST.w/2)*z,ay=(PSM+PST.h)*z,f=PST.drag&&PST.tool=='foot'&&PST.drag.f||PST.def.foot;
 g.strokeStyle='rgba(255,210,122,.8)';g.setLineDash&&g.setLineDash([4,4]);g.beginPath();g.moveTo(0,ay+.5);g.lineTo(W_,ay+.5);g.stroke();g.setLineDash&&g.setLineDash([]);
 if(f){g.fillStyle=PST.def.solid?'rgba(120,220,120,.16)':'rgba(200,200,200,.15)';g.strokeStyle=PST.def.solid?'#7adc7a':'#aaa';g.lineWidth=2;if(f.pts)psPolyDraw(g,f,ax,ay,z);else{g.fillRect(ax+f.x*z,ay+f.y*z,f.w*z,f.h*z);g.strokeRect(ax+f.x*z+1,ay+f.y*z+1,f.w*z-2,f.h*z-2)}}
 const D=PST.def;if(D.model=='box'&&D.split>0){const y=(PSM+D.split)*z+.5;g.strokeStyle='#5ad0ff';g.setLineDash&&g.setLineDash([6,3]);g.lineWidth=2;g.beginPath();g.moveTo(PSM*z-6,y);g.lineTo((PSM+PST.w)*z+6,y);g.stroke();g.setLineDash&&g.setLineDash([]);
  g.fillStyle='#5ad0ff';g.font='bold 11px sans-serif';g.fillText('top ↑   front ↓',PSM*z,Math.max(11,y-5))}
 (D.lights||[]).forEach((l,i)=>{const x=ax+l.x*z,y=ay+l.y*z,on=PST.li==i;g.strokeStyle='rgba(255,226,140,'+(on?.55:.25)+')';g.lineWidth=1;g.beginPath();g.arc(x,y,l.r*z,0,7);g.stroke();
  if(l.beam){const a=(90+(l.aim||0))*Math.PI/180,w=l.beam*Math.PI/180;g.beginPath();g.moveTo(x,y);g.arc(x,y,Math.min(l.r*z,260),a-w,a+w);g.closePath();g.fillStyle='rgba(255,226,140,.14)';g.fill()}
  g.fillStyle=l.color;g.strokeStyle=on?'#ffffff':'#16111c';g.lineWidth=2;g.beginPath();g.arc(x,y,6,0,7);g.fill();g.stroke()});
 g.fillStyle='#ffd27a';g.beginPath();g.moveTo(ax,ay);g.lineTo(ax-6,ay+10);g.lineTo(ax+6,ay+10);g.closePath();g.fill();psPrev()}
// the preview: the prop drawn the game's way (prDraw), its shadow (prShadow) and its lamps (the game's lighting, cmLightPaint) at the time of day
// chosen, on grass, with a survivor walking by just behind it, put together with it the way the game does (people and it)
function psPrev(tick){const c=document.getElementById('psp');if(!c||!c.getContext)return;const g=c.getContext('2d');if(!g||!g.fillRect)return;const W_=c.width,H_=c.height,D=PST.def,oy=D.shadow?Math.round(H_*.74):H_-24,s=Math.max(1,Math.min(3,Math.floor(Math.min((W_-30)/PST.w,(oy-12)/PST.h))));
 if(!tick||!PST.eC){let e=null;try{const v=prVal(Object.assign(psDef(),{id:'u_preview_x'}),{player:true});if(v.ok)e=prEntry(v.def)}catch(x){}if(!e){const art=prArtFrom(PST.px,PST.w,PST.h);e=prApply(prFootOB({w:art.w,h:art.h,f:prDraw(art,D.outline!==false)},D.foot,D.solid,1),Object.assign({},D,{occlude:D.occlude||'none'}))}PST.eC=e}
 const e=PST.eC,ox=W_/2,t=(typeof performance!='undefined'?performance.now():Date.now())/1000,oc=D.occlude||'none';
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.imageSmoothingEnabled=false;
 g.fillStyle='#5f7f3c';g.fillRect(0,0,W_,H_);g.fillStyle='#6b8a44';for(let y=0;y<H_;y+=8)for(let x=(y/8&1)*8;x<W_;x+=16)g.fillRect(x,y,8,8);
 g.save();try{g.translate(ox,oy);g.scale(s,s);
  if(e.shd&&oc!='over')prShadow(g,{k:'',x:0,y:0,hh:D.height||0},{lt:{t:PST.pt,a:1}},e);
  if(D.foot){const f=D.foot;g.fillStyle='rgba(0,0,0,.12)';if(f.pts){g.beginPath();f.pts.forEach((q,k)=>g[k?'lineTo':'moveTo'](q[0],q[1]));g.closePath();g.fill()}else g.fillRect(f.x,f.y,f.w,f.h)}
  let who=null;if(PST.walk&&typeof PS!='undefined'&&PS[0]&&PS[0].walk&&typeof PIMG!='undefined'&&PIMG.naturalWidth){const span=PST.w+70,x=((t*26)%span)-span/2,fr=PS[0].walk[Math.floor(t*10)%PS[0].walk.length],k=40/fr[3];who={x,fy:D.foot?D.foot.y-3:-3,fr,k}}
  const drawWho=()=>{if(!who)return;const{x,fy,fr,k}=who;g.drawImage(PIMG,fr[0],fr[1],fr[2],fr[3],x-fr[2]*k/2,fy-fr[3]*k,fr[2]*k,fr[3]*k)},vc=PST.pvar>=0&&e.pc&&e.pc[PST.pvar+1]?e.pc[PST.pvar+1][0]:null,fi=D.anim&&PST.fr.length>1&&e.anm?prFrame(Object.assign({},e,{dmg:null}),null,t):PST.fi,drawIt=a=>{const a0=g.globalAlpha;g.globalAlpha=a0*a*(D.alpha||1);try{const f=e.drawF?e.drawF(fi,vc):null;if(f)f(g,0,0);else e.f(g,0,0)}catch(x){}g.globalAlpha=a0},under=who&&Math.abs(who.x)<PST.w/2+10;
  if(oc=='over'){if(e.shd)prShadow(g,{k:'',x:0,y:0,hh:D.height||0},{lt:{t:PST.pt,a:1}},e);drawWho();drawIt(under?D.fade||.35:1)}
  else{drawIt(1);drawWho();if(oc=='behind'&&who&&under){g.save();g.beginPath();g.rect(who.x-14,who.fy-44,28,48);g.clip();drawIt(D.fade||.55);g.restore()}}}finally{g.restore()}
 if(PST.pt!='day'&&typeof cmLightPaint=='function'){const L=(D.lights||[]).map(l=>{const q={x:ox+l.x*s,y:oy+l.y*s,r:l.r*s,c:l.color,i:l.strength,ph:0};if(l.flicker)q.f=l.flicker;if(l.beam){q.cw=l.beam*Math.PI/180;q.ca=(90+(l.aim||0))*Math.PI/180}return q});
  try{cmLightPaint(g,{t:PST.pt,a:PST.pt=='night'?.8:.6},L,0,0,W_,H_,1,t,0)}catch(x){}}}
function psAt(e){const c=document.getElementById('psc'),b=c.getBoundingClientRect?c.getBoundingClientRect():{left:0,top:0},z=PST.z||psZoom();return{i:Math.floor((e.clientX-b.left)/z)-PSM,j:Math.floor((e.clientY-b.top)/z)-PSM,fx:Math.round((e.clientX-b.left)/z-PSM-PST.w/2),fy:Math.round((e.clientY-b.top)/z-PSM-PST.h),rx:(e.clientX-b.left)/z-PSM-PST.w/2,ry:(e.clientY-b.top)/z-PSM-PST.h}}
// ---- the pixels: PST.fr holds every frame (animation, damage looks), PST.px is the one being drawn on (PST.fr[PST.fi]) ----
function psPx(o){PST.px=o;PST.fr[PST.fi]=o}
function psEach(fn){PST.fr=PST.fr.map(fn);PST.px=PST.fr[PST.fi]}
// a snapshot for undo and redo: the frames, size, ground box, lamps and parts
function psSnap(){return{fr:PST.fr.map(f=>new Uint8ClampedArray(f)),fi:PST.fi,w:PST.w,h:PST.h,foot:PST.def.foot&&JSON.parse(JSON.stringify(PST.def.foot)),lights:JSON.stringify(PST.def.lights||null),parts:PST.def.parts?JSON.stringify(PST.def.parts):null}}
function psKeepN(){return PST.w*PST.h*PST.fr.length>60000?12:60}
function psPush(){PST.undo.push(psSnap());PST.redo=[];while(PST.undo.length>psKeepN())PST.undo.shift()}
function psRestore(u){PST.fr=u.fr;PST.fi=Math.min(u.fi,u.fr.length-1);PST.px=PST.fr[PST.fi];PST.w=u.w;PST.h=u.h;PST.def.foot=u.foot;if(u.lights!=null){const L=JSON.parse(u.lights);if(L)PST.def.lights=L;else delete PST.def.lights;if(!(PST.li<(PST.def.lights||[]).length))PST.li=-1}if(u.parts)PST.def.parts=JSON.parse(u.parts);PST.dirty=PST.dirtyArt=true;PST.eC=null;psRender()}
function psUndo(){const u=PST.undo.pop();if(!u)return;(PST.redo=PST.redo||[]).push(psSnap());psRestore(u)}
function psRedo(){const u=PST.redo&&PST.redo.pop();if(!u)return;PST.undo.push(psSnap());while(PST.undo.length>psKeepN())PST.undo.shift();psRestore(u)}
function psRGBA(){const v=parseInt(PST.col.slice(1,7),16);return[v>>16&255,v>>8&255,v&255,Math.round(255*(PST.ca!=null?PST.ca:1))]}
function psSet(i,j,c){if(i<0||j<0||i>=PST.w||j>=PST.h)return;const k=(j*PST.w+i)*4;PST.px[k]=c[0];PST.px[k+1]=c[1];PST.px[k+2]=c[2];PST.px[k+3]=c[3]}
// a brush stroke at a pixel: the brush's size (square), and its mirror image across the middle when Mirror is on
function psStamp(i,j,fn){const b=PST.bs||1,o=-Math.floor((b-1)/2),xs=[];for(let y=0;y<b;y++)for(let x=0;x<b;x++){xs.push([i+o+x,j+o+y]);if(PST.mir)xs.push([PST.w-1-(i+o+x),j+o+y])}for(const[x,y]of xs)if(x>=0&&y>=0&&x<PST.w&&y<PST.h)fn(x,y)}
function psPaint(i,j,t,D_){const c=psRGBA();psStamp(i,j,(x,y)=>{const k=(y*PST.w+x)*4;
 if(t=='erase')psSet(x,y,[0,0,0,0]);
 else if(t=='dark'||t=='light'){if(!PST.px[k+3]||D_&&D_.seen&&D_.seen.has(k))return;if(D_&&D_.seen)D_.seen.add(k);const m=t=='dark'?.84:1.16;for(let n=0;n<3;n++)PST.px[k+n]=t=='dark'?PST.px[k+n]*m:PST.px[k+n]+(255-PST.px[k+n])*(m-1)*1.2}
 else if(c[3]<255&&PST.px[k+3]){const a=c[3]/255;for(let n=0;n<3;n++)PST.px[k+n]=PST.px[k+n]*(1-a)+c[n]*a;PST.px[k+3]=Math.max(PST.px[k+3],c[3])}else psSet(x,y,c)})}
// the cells of a line, a box or an oval from (x0, y0) to (x1, y1)
function psShape(t,x0,y0,x1,y1){const C=[];if(t=='line'){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let s=0;s<=n;s++)C.push([Math.round(x0+(x1-x0)*s/n),Math.round(y0+(y1-y0)*s/n)]);return C}
 const ax=Math.min(x0,x1),bx=Math.max(x0,x1),ay=Math.min(y0,y1),by=Math.max(y0,y1);
 if(t=='rect'||t=='rectf'){for(let y=ay;y<=by;y++)for(let x=ax;x<=bx;x++)if(t=='rectf'||x==ax||x==bx||y==ay||y==by)C.push([x,y]);return C}
 const cx=(ax+bx+1)/2,cy=(ay+by+1)/2,rx=(bx-ax+1)/2,ry=(by-ay+1)/2,inE=(x,y)=>((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1.0001;
 for(let y=ay;y<=by;y++)for(let x=ax;x<=bx;x++)if(inE(x,y)&&(t=='ovalf'||!inE(x+1,y)||!inE(x-1,y)||!inE(x,y+1)||!inE(x,y-1)))C.push([x,y]);return C}
const PSSHP=new Set(['line','rect','rectf','oval','ovalf']);
function psDown(e){const p=psAt(e);if(e.preventDefault)e.preventDefault();const t=PST.tool;
 if(t=='split'){if(p.j<1||p.j>PST.h-1)return;PST.def.model='box';psAutoSplit();PST.def.split=p.j;psDirty();return}
 if(t=='foot'&&psPoly())return psPolyDown(e,p);
 if(t=='lamp'){const L=PST.def.lights||[],z=PST.z||psZoom(),hit=L.findIndex(l=>Math.hypot(l.x-p.fx,l.y-p.fy)*z<10);if(hit>=0){PST.li=hit;const l=L[hit];PST.drag={lamp:hit,p,l0:{x:l.x,y:l.y},mv:0};psDraw();return}psLampAdd(p.fx,p.fy);return}
 const inside=p.i>=0&&p.j>=0&&p.i<PST.w&&p.j<PST.h,k=(p.j*PST.w+p.i)*4;
 if(t=='pick'){if(inside&&PST.px[k+3]){PST.col='#'+[0,1,2].map(n=>PST.px[k+n].toString(16).padStart(2,'0')).join('');PST.ca=Math.round(PST.px[k+3]/255*100)/100;PST.tool=PST.lastPaint||'pen';psRender()}return}
 if(t=='anchor'){if(p.i<0||p.i>PST.w)return;psPush();psRepad(p.i);return}
 if(t=='swap'){if(!inside)return;psPush();const c0=[PST.px[k],PST.px[k+1],PST.px[k+2],PST.px[k+3]],c=psRGBA();for(let q=0;q<PST.px.length;q+=4)if(PST.px[q]==c0[0]&&PST.px[q+1]==c0[1]&&PST.px[q+2]==c0[2]&&PST.px[q+3]==c0[3]){PST.px[q]=c[0];PST.px[q+1]=c[1];PST.px[q+2]=c[2];PST.px[q+3]=c[3]}PST.dirty=PST.dirtyArt=true;psRender();return}
 psPush();if(t=='fill'){psFill(p.i,p.j,psRGBA());if(PST.mir)psFill(PST.w-1-p.i,p.j,psRGBA());PST.dirty=PST.dirtyArt=true;psDraw();return}
 PST.drag={p,di:0,dj:0,f:null,q:p,seen:new Set()};if(t=='foot')PST.drag.fm=psFootAt(p);if(['pen','erase','dark','light'].includes(t)){psPaint(p.i,p.j,t,PST.drag);PST.dirtyArt=true;psDraw()}else if(PSSHP.has(t))psDraw()}
function psMove(e){if(!PST||!PST.drag)return;const p=psAt(e),D_=PST.drag,t=PST.tool;
 if(D_.pt||D_.pbox)return psPolyMove(p,D_);
 if(t=='lamp'&&D_.lamp!=null){const l=(PST.def.lights||[])[D_.lamp];if(l){const x=D_.l0.x+Math.round(p.rx-D_.p.rx),y=D_.l0.y+Math.round(p.ry-D_.p.ry);if(!D_.mv&&(x!=l.x||y!=l.y)){psPush();D_.mv=1}l.x=x;l.y=y;PST.dirty=true;psDraw()}return}
 if(['pen','erase','dark','light'].includes(t)){const a=D_.q||p;for(const[x,y]of psShape('line',a.i,a.j,p.i,p.j))psPaint(x,y,t,D_);D_.q=p;psDraw()}
 else if(PSSHP.has(t)){D_.q=p;psDraw()}
 else if(t=='move'){D_.di=p.i-D_.p.i;D_.dj=p.j-D_.p.j;psDraw()}
 else if(t=='foot'&&D_.fm){const f=PST.def.foot,X=Math.round(p.rx-D_.p.rx),Y=Math.round(p.ry-D_.p.ry),k=D_.fm;if(k=='move')D_.f={x:f.x+X,y:f.y+Y,w:f.w,h:f.h};else{let x0=f.x,y0=f.y,x1=f.x+f.w,y1=f.y+f.h;if(k.includes('w'))x0=Math.min(x0+X,x1-1);if(k.includes('e'))x1=Math.max(x1+X,x0+1);if(k.includes('n'))y0=Math.min(y0+Y,y1-1);if(k.includes('s'))y1=Math.max(y1+Y,y0+1);D_.f={x:x0,y:y0,w:x1-x0,h:y1-y0}}psDraw()}
 else if(t=='foot'){const x0=Math.min(D_.p.fx,p.fx),y0=Math.min(D_.p.fy,p.fy),x1=Math.max(D_.p.fx,p.fx),y1=Math.max(D_.p.fy,p.fy);D_.f={x:x0,y:y0,w:Math.max(1,x1-x0),h:Math.max(1,y1-y0)};psDraw()}}
// the ground box under the pointer (Ground box tool): 'move' inside it, an edge or corner ('n','se'…) to resize it, else null (a new box)
function psFootAt(p){const f=PST.def.foot;if(!f)return null;const z=PST.z||psZoom(),m=5/z,x1=f.x+f.w,y1=f.y+f.h;if(p.rx<f.x-m||p.rx>x1+m||p.ry<f.y-m||p.ry>y1+m)return null;
 const dw=Math.abs(p.rx-f.x),de=Math.abs(p.rx-x1),dn=Math.abs(p.ry-f.y),ds=Math.abs(p.ry-y1),v=Math.min(dn,ds)<=m?(dn<=ds?'n':'s'):'',h=Math.min(dw,de)<=m?(dw<=de?'w':'e'):'';return v+h||'move'}
function psUp(){if(!PST||!PST.drag)return;const D_=PST.drag,t=PST.tool;PST.drag=null;if(D_.pt||D_.pbox)return psPolyUp(D_);if(t=='lamp'&&D_.lamp!=null&&!D_.mv){psDraw();return}
 if(PSSHP.has(t)){const q=D_.q||D_.p;for(const[x,y]of psShape(t,D_.p.i,D_.p.j,q.i,q.j))psPaint(x,y,'pen');PST.dirtyArt=true}
 if(t=='move'&&(D_.di||D_.dj)){const o=new Uint8ClampedArray(PST.px.length);for(let j=0;j<PST.h;j++)for(let i=0;i<PST.w;i++){const ni=i+D_.di,nj=j+D_.dj;if(ni<0||nj<0||ni>=PST.w||nj>=PST.h)continue;for(let n=0;n<4;n++)o[(nj*PST.w+ni)*4+n]=PST.px[(j*PST.w+i)*4+n]}psPx(o);PST.dirtyArt=true}
 if(t=='foot'&&D_.f){PST.def.foot=D_.f;if(!PST.def.solid&&PST.def.foot)PST.def.solid=true}
 if(['pen','erase','dark','light','fill','swap'].concat([...PSSHP]).includes(t))PST.lastPaint=t;
 PST.dirty=true;PST.eC=null;psRender()}
function psFill(i,j,c){if(i<0||j<0||i>=PST.w||j>=PST.h)return;const k0=(j*PST.w+i)*4,t=[PST.px[k0],PST.px[k0+1],PST.px[k0+2],PST.px[k0+3]];if(t.every((v,n)=>v==c[n]))return;
 const st=[[i,j]],same=k=>PST.px[k+3]==t[3]&&(t[3]==0||PST.px[k]==t[0]&&PST.px[k+1]==t[1]&&PST.px[k+2]==t[2]);let n=0;
 while(st.length&&n<70000){const[x,y]=st.pop();if(x<0||y<0||x>=PST.w||y>=PST.h)continue;const k=(y*PST.w+x)*4;if(!same(k))continue;psSet(x,y,c);n++;st.push([x+1,y],[x-1,y],[x,y+1],[x,y-1])}}
// a new canvas size, every frame (the picture stays on the ground line, centred); the ground box stays where it is from the anchor
function psSize(w,h,ox,oy){w=Math.max(1,Math.min(256,w|0));h=Math.max(1,Math.min(256,h|0));if(w==PST.w&&h==PST.h&&!ox&&!oy)return;psPush();psResize(w,h,ox,oy);PST.dirty=PST.dirtyArt=true;PST.eC=null;psRender()}
function psResize(w,h,ox,oy){
 const dx=ox!=null?ox:Math.floor((w-PST.w)/2),dy=oy!=null?oy:h-PST.h,W0=PST.w,H0=PST.h;
 psEach(px=>{const o=new Uint8ClampedArray(w*h*4);for(let j=0;j<H0;j++)for(let i=0;i<W0;i++){const ni=i+dx,nj=j+dy;if(ni<0||nj<0||ni>=w||nj>=h)continue;for(let n=0;n<4;n++)o[(nj*w+ni)*4+n]=px[(j*W0+i)*4+n]}return o});
 PST.w=w;PST.h=h}
// the anchor: the picture is padded so that column i is its middle
function psRepad(i){const L=i,R=PST.w-i,w=Math.max(1,Math.min(256,2*Math.max(L,R)));PST.undo.pop();psSize(w,PST.h,w/2-i|0,0)}
function psTrim(){let x0=1e9,y0=1e9,x1=-1,y1=-1;for(const px of PST.fr)for(let j=0;j<PST.h;j++)for(let i=0;i<PST.w;i++)if(px[(j*PST.w+i)*4+3]){x0=Math.min(x0,i);y0=Math.min(y0,j);x1=Math.max(x1,i);y1=Math.max(y1,j)}
 if(x1<0)return;const w=x1-x0+1,h=y1-y0+1,f=PST.def.foot,ax0=PST.w/2,ay0=PST.h,ax1=x0+w/2,ay1=y1+1;psSize(w,h,-x0,-y0);
 if(f){const dx=-(ax1-ax0),dy=-(ay1-ay0);PST.def.foot=f.pts?psFootBox({pts:f.pts.map(q=>[Math.round(q[0]+dx),Math.round(q[1]+dy)])}):{x:Math.round(f.x+dx),y:Math.round(f.y+dy),w:f.w,h:f.h}}psRender()}
function psScale(s){const w=Math.max(1,Math.min(256,Math.round(PST.w*s))),h=Math.max(1,Math.min(256,Math.round(PST.h*s)));if(w==PST.w&&h==PST.h)return;psPush();const W0=PST.w,H0=PST.h;
 psEach(px=>{const o=new Uint8ClampedArray(w*h*4);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const si=Math.min(W0-1,Math.floor(i/s)),sj=Math.min(H0-1,Math.floor(j/s));for(let n=0;n<4;n++)o[(j*w+i)*4+n]=px[(sj*W0+si)*4+n]}return o});
 const f=PST.def.foot;if(f)PST.def.foot=f.pts?psFootBox({pts:f.pts.map(q=>[Math.round(q[0]*s),Math.round(q[1]*s)])}):{x:Math.round(f.x*s),y:Math.round(f.y*s),w:Math.max(1,Math.round(f.w*s)),h:Math.max(1,Math.round(f.h*s))};PST.w=w;PST.h=h;PST.dirty=PST.dirtyArt=true;PST.eC=null;psRender()}
// flip (h: left-right, else upside down) and a quarter turn, every frame; a left-right flip mirrors the ground box and the lamps too
function psFlip(hz){psPush();const W_=PST.w,H_=PST.h;psEach(px=>{const o=new Uint8ClampedArray(px.length);for(let j=0;j<H_;j++)for(let i=0;i<W_;i++){const si=hz?W_-1-i:i,sj=hz?j:H_-1-j;for(let n=0;n<4;n++)o[(j*W_+i)*4+n]=px[(sj*W_+si)*4+n]}return o});
 if(hz){const f=PST.def.foot;if(f&&f.pts)PST.def.foot=psFootBox({pts:f.pts.map(q=>[-q[0],q[1]])});else if(f)f.x=-(f.x+f.w);for(const l of PST.def.lights||[]){l.x=-l.x;if(l.beam)l.aim=(360-(l.aim||0))%360}}PST.dirty=PST.dirtyArt=true;PST.eC=null;psRender()}
function psRot(){psPush();const W_=PST.w,H_=PST.h;psEach(px=>{const o=new Uint8ClampedArray(px.length);for(let j=0;j<H_;j++)for(let i=0;i<W_;i++){const ni=H_-1-j,nj=i;for(let n=0;n<4;n++)o[(nj*H_+ni)*4+n]=px[(j*W_+i)*4+n]}return o});PST.w=H_;PST.h=W_;PST.dirty=PST.dirtyArt=true;PST.eC=null;psRender()}
// the colours to pick from: the picture's own (most used first), then a few basics
const PSBAS=['#16111c','#ffffff','#e8e2d2','#9a948a','#5a5a62','#7a4a2a','#9a6238','#c89858','#c0392b','#d87a2a','#d8b030','#3f8a4a','#2e8a8a','#3a6ab0','#7a4a9a','#e08a8a'];
function psPal(){const n=new Map(),px=PST.px;for(let k=0;k<px.length;k+=4){if(px[k+3]<16)continue;const h='#'+[0,1,2].map(q=>px[k+q].toString(16).padStart(2,'0')).join('');n.set(h,(n.get(h)||0)+1)}
 const own=[...n.entries()].sort((a,b)=>b[1]-a[1]).slice(0,18).map(e=>e[0]);return own.concat(PSBAS.filter(c=>!own.includes(c))).slice(0,30)}
function psAutoFoot(){const w=Math.max(4,Math.round(PST.w*.8)),h=Math.max(4,Math.min(12,Math.round(PST.h*.4)));PST.def.foot={x:-Math.round(w/2),y:-h,w,h}}
function psFootSet(k,v){if(!Number.isFinite(v)||psPoly())return;const f=PST.def.foot||{x:-8,y:-6,w:16,h:6};f[k]=k=='w'||k=='h'?Math.max(1,v|0):v|0;PST.def.foot=f;psDirty()}
// ---- a polygon ground box (foot.pts: whole pixels from the anchor; x,y,w,h stay the box round it). Its points are edited the map
// editor's way, with the same mouse bindings (the Points rows of EDMOUSE, read with edMod) and keys (PSKEYS). PST.fpi: points selected ----
const PSPTR=7;   // how near (screen px) the pointer must be to take a point
function psPoly(){const f=PST&&PST.def&&PST.def.foot;return f&&Array.isArray(f.pts)?f:null}
function psFootBox(f){const b=cmPolyBB(f.pts);f.x=b.x0;f.y=b.y0;f.w=Math.max(1,b.x1-b.x0);f.h=Math.max(1,b.y1-b.y0);return f}
function psFpi(){const f=psPoly(),n=f?f.pts.length:0;return(PST.fpi||[]).filter(i=>i>=0&&i<n)}
// Box → Polygon: its 4 corners; Polygon → Box: the box round it. One undo step
function psFootShape(t){if((t=='poly')==!!psPoly())return;psPush();if(t=='poly'){if(!PST.def.foot)psAutoFoot();const b=PST.def.foot;PST.def.foot=psFootBox({pts:[[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.h],[b.x,b.y+b.h]]})}
 else{const f=PST.def.foot;PST.def.foot={x:f.x,y:f.y,w:f.w,h:f.h}}PST.fpi=[];psDirty(1)}
// the point under the pointer (the last drawn wins), or -1
function psPtAt(p){const f=psPoly(),z=PST.z||psZoom();if(!f)return-1;for(let i=f.pts.length-1;i>=0;i--)if(Math.abs(f.pts[i][0]-p.rx)*z<=PSPTR&&Math.abs(f.pts[i][1]-p.ry)*z<=PSPTR)return i;return-1}
function psPtSel(I){PST.fpi=[...new Set(I)].sort((a,b)=>a-b);psRender()}
function psPtMove(I,dx,dy){const f=psPoly();for(const i of I)f.pts[i]=[f.pts[i][0]+dx,f.pts[i][1]+dy];psFootBox(f)}
// add a point on the edge nearest p (a double-click): 1 if it did (or said why not)
function psPtIns(p){const f=psPoly(),z=PST.z||psZoom(),b=cmPolyNear(f.pts,p.rx,p.ry,1);if(!b||b.d*z>8)return 0;if(f.pts.length>=CMPOLYMAX){psMsg('A polygon ground box has up to '+CMPOLYMAX+' points.');return 1}
 psPush();f.pts.splice(b.i,0,[Math.round(b.at[0]),Math.round(b.at[1])]);psFootBox(f);PST.fpi=[b.i];psDirty(1);return 1}
function psPtDel(I){const f=psPoly();if(!f||!I.length)return;if(f.pts.length-I.length<3)return psMsg('A polygon ground box needs at least 3 points.');
 psPush();const drop=new Set(I);f.pts=f.pts.filter((_,i)=>!drop.has(i));psFootBox(f);PST.fpi=[];psDirty(1)}
// a point's place typed in (when one point is selected)
function psPtSet(k,v){const f=psPoly(),I=psFpi();if(!f||I.length!=1||!Number.isFinite(v))return;psPush();f.pts[I[0]][k=='x'?0:1]=Math.round(v);psFootBox(f);psDirty()}
// the mouse (Ground box tool): a point (select, Shift+click more, Alt+click remove, drag), a double-click on an edge (add), inside
// (drag the whole shape), elsewhere (drag a box to select points)
function psPolyDown(e,p){const f=psPoly(),i=psPtAt(p),I=psFpi(),z=PST.z||psZoom(),now=typeof performance!='undefined'?performance.now():Date.now(),L=PST.lclk,dbl=(e.detail|0)>=2||!!L&&now-L.t<400&&Math.hypot(L.x-p.rx,L.y-p.ry)*z<6;PST.lclk={t:now,x:p.rx,y:p.ry};
 if(i>=0){if(edMod('ptdel',e))return psPtDel([i]);if(edMod('ptadd',e))return psPtSel(I.includes(i)?I.filter(k=>k!=i):I.concat(i));
  if(!I.includes(i))PST.fpi=[i];PST.drag={pt:1,p,I:psFpi(),P0:f.pts.map(q=>q.slice()),mv:0};return psRender()}
 if(dbl&&psPtIns(p)){PST.lclk=null;return}
 if(cmPolyIn(f.pts,p.rx,p.ry)){PST.drag={pt:1,p,I:f.pts.map((_,k)=>k),P0:f.pts.map(q=>q.slice()),mv:0};return}
 PST.drag={pbox:1,p,q:p,add:edMod('ptadd',e)};psDraw()}
// whole pixels from where the drag started; the first real move is the undo step
function psPolyMove(p,D_){if(D_.pbox){D_.q=p;return psDraw()}const f=psPoly();if(!f)return;const dx=Math.round(p.rx-D_.p.rx),dy=Math.round(p.ry-D_.p.ry);if(!D_.mv&&!dx&&!dy)return;if(!D_.mv){psPush();D_.mv=1}
 f.pts=D_.P0.map(q=>q.slice());psPtMove(D_.I,dx,dy);PST.dirty=true;PST.eC=null;psDraw()}
function psPolyUp(D_){const f=psPoly();if(!f)return psRender();
 if(D_.pbox){const q=D_.q,x0=Math.min(D_.p.rx,q.rx),x1=Math.max(D_.p.rx,q.rx),y0=Math.min(D_.p.ry,q.ry),y1=Math.max(D_.p.ry,q.ry),z=PST.z||psZoom();
  if((x1-x0)*z<3&&(y1-y0)*z<3)return psPtSel(D_.add?psFpi():[]);const I=[];f.pts.forEach((pt,k)=>{if(pt[0]>=x0&&pt[0]<=x1&&pt[1]>=y0&&pt[1]<=y1)I.push(k)});return psPtSel((D_.add?psFpi():[]).concat(I))}
 if(D_.mv)return psDirty(1);psRender()}
function psPolyDraw(g,f,ax,ay,z){const bad=cmPolyArea(f.pts)<1;g.beginPath();f.pts.forEach((q,k)=>g[k?'lineTo':'moveTo'](ax+q[0]*z,ay+q[1]*z));g.closePath();g.fill();if(bad)g.strokeStyle='#ff6a5a';g.stroke();
 if(PST.tool!='foot')return;const I=psFpi();f.pts.forEach((q,k)=>{const x=Math.round(ax+q[0]*z),y=Math.round(ay+q[1]*z);g.fillStyle=I.includes(k)?'#ffffff':'#7adc7a';g.strokeStyle='#16111c';g.lineWidth=1.5;g.fillRect(x-4,y-4,8,8);g.strokeRect(x-3.5,y-3.5,7,7)});
 const D_=PST.drag;if(D_&&D_.pbox){const q=D_.q;g.strokeStyle='#ffffff';g.lineWidth=1;g.setLineDash&&g.setLineDash([3,3]);g.strokeRect(ax+Math.min(D_.p.rx,q.rx)*z+.5,ay+Math.min(D_.p.ry,q.ry)*z+.5,Math.abs(q.rx-D_.p.rx)*z,Math.abs(q.ry-D_.p.ry)*z);g.setLineDash&&g.setLineDash([])}}
// the panel under Ground box shape: how many points, a warning when it has no room inside, the place of the one point selected
function psPolyFields(f){const I=psFpi(),bad=cmPolyArea(f.pts)<1;let h=`<small>${f.pts.length} points${I.length?', '+I.length+' selected':''}. ${bad?'<b class=psbad>Its points are all in a line: move one off it.</b> ':''}Edit them with the Ground box tool.</small>`;
 if(I.length==1){const q=f.pts[I[0]];h+=`<label>Point ${I[0]+1} <small>(from the anchor, in pixels)</small><span class=ps4>${[0,1].map(n=>`<input class=psn type=number value="${q[n]}" onchange="psPtSet('${'xy'[n]}',+this.value)" title="${'xy'[n]}">`).join('')}</span></label>`}return h}
// the line under the picture and the Controls panel rows, from the same bindings as the map editor's points
function psPolyHelp(){return'Polygon: '+EDMOUSE.filter(b=>b.sec=='Points'&&b.h&&['ptdrag','ptadd','ptdel','ptins'].includes(b.id)).map(b=>b.h.replace('a line','an edge')).concat([PSKEYS.find(b=>b.id=='fptdel').keys.map(edKeyTxt).join('/')+': remove','drag inside: move it all','arrows: nudge (Shift: '+PSNUDGE+' px)']).join(' · ')}
const PSPTD={ptclick:'Select it',ptbox:'Select the points inside it (start outside the shape; Shift+drag adds)',ptdel:'Remove it (a polygon keeps at least 3 points)',ptins:'Add a point there'};
function psPolyMouse(){return EDMOUSE.filter(b=>b.sec=='Points').map(b=>({sec:'Ground box (polygon)',keys:b.keys.replace('a line','an edge'),d:PSPTD[b.id]||b.d})).concat([{sec:'Ground box (polygon)',keys:'Drag inside the shape',d:'Move the whole shape'}])}
// Prop Studio's keys, the first that fits runs (same key names as the map editor's: edKeyIs in editor/editor-keys.js). The Controls
// panel (editor/controls.js) lists this table, so it stays right. typing: works in a text box too; loose: Shift and Alt don't matter
const PSKEYS=[
 {id:'dlg',sec:'General',keys:['Esc'],d:'Close a question (Cancel)',typing:1,loose:1,when:()=>!!document.getElementById('psask'),run:()=>psAnswer(0)},
 {id:'ctlx',sec:'General',keys:['Esc'],d:'Close this list of controls',loose:1,when:()=>wkCtlIs('ps'),run:()=>wkCtlClose()},
 {id:'help',sec:'General',keys:['?','F1'],d:'Show or hide these controls',run:()=>wkCtlToggle('ps')},
 {id:'undo',sec:'General',keys:['Ctrl+Z'],d:'Undo (the picture, its size and frames, the ground box, lamps, parts)',run:()=>psUndo()},
 {id:'redo',sec:'General',keys:['Ctrl+Shift+Z','Ctrl+Y'],d:'Redo',run:()=>psRedo()},
 {id:'fptall',sec:'Ground box',keys:['Ctrl+A'],d:'Select every point of a polygon ground box (Ground box tool)',when:()=>PST.tool=='foot'&&!!psPoly(),run:()=>psPtSel(psPoly().pts.map((_,i)=>i))},
 {id:'fptesc',sec:'Ground box',keys:['Esc'],d:'Unselect the polygon points',loose:1,when:()=>PST.tool=='foot'&&psFpi().length>0,run:()=>psPtSel([])},
 {id:'fptdel',sec:'Ground box',keys:['Delete','Backspace'],d:'Remove the polygon points selected (it keeps at least 3)',loose:1,when:()=>PST.tool=='foot'&&psFpi().length>0,run:()=>psPtDel(psFpi())},
 {id:'fptnudge',sec:'Ground box',keys:['Arrows'],d:'Move the polygon points selected 1 px',when:()=>PST.tool=='foot'&&psFpi().length>0,run:e=>psNudge(e,1)},
 {id:'fptnudges',sec:'Ground box',keys:['Shift+Arrows'],d:'Move the polygon points selected '+PSNUDGE+' px',when:()=>PST.tool=='foot'&&psFpi().length>0,run:e=>psNudge(e,PSNUDGE)},
 {id:'fnudge',sec:'Ground box',keys:['Arrows'],d:'Move the ground box 1 px (Ground box tool; a polygon with no point selected moves whole)',when:()=>PST.tool=='foot'&&!!PST.def.foot,run:e=>psNudge(e,1)},
 {id:'fnudges',sec:'Ground box',keys:['Shift+Arrows'],d:'Move the ground box '+PSNUDGE+' px',when:()=>PST.tool=='foot'&&!!PST.def.foot,run:e=>psNudge(e,PSNUDGE)},
 {id:'lnudge',sec:'Lamps',keys:['Arrows'],d:'Move the lamp selected 1 px (Lamp tool)',when:()=>PST.tool=='lamp'&&PST.li>=0,run:e=>psNudge(e,1)},
 {id:'lnudges',sec:'Lamps',keys:['Shift+Arrows'],d:'Move the lamp selected '+PSNUDGE+' px',when:()=>PST.tool=='lamp'&&PST.li>=0,run:e=>psNudge(e,PSNUDGE)},
 {id:'ldel',sec:'Lamps',keys:['Delete','Backspace'],d:'Remove the lamp selected (Lamp tool)',loose:1,when:()=>PST.tool=='lamp'&&PST.li>=0,run:()=>psLampDel(PST.li)}];
// the mouse, per tool (from PSTHELP) and the canvas
function psMouseList(){return PST1.map(([k,n])=>({sec:'Drawing tools',keys:n,d:PSTHELP[k]})).concat(PST2.map(([k,n])=>({sec:'Placing tools',keys:n,d:PSTHELP[k]})),psPolyMouse(),[{sec:'General',keys:'Click a tool, then use it on the picture',d:'Each tool says what it does on the line under the picture'}])}
function psKeyFind(e,typing){for(const b of PSKEYS){if(typing&&!b.typing)continue;if(b.when&&!b.when())continue;if(b.keys.some(k=>edKeyIs(k,e,b.loose)))return b}return null}
function psKey(e){if(e.stopPropagation)e.stopPropagation();if(e.type!='keydown'||!PST)return;const tg=e.target&&e.target.tagName,typing=tg=='INPUT'||tg=='TEXTAREA'||tg=='SELECT';
 const b=psKeyFind(e,typing);if(!b)return;if(e.preventDefault)e.preventDefault();b.run(e)}
// the arrow keys: the ground box (Ground box tool) or the lamp selected (Lamp tool), by n px; one undo step each
function psNudge(e,n){const k=e.key,dx=k=='ArrowLeft'?-n:k=='ArrowRight'?n:0,dy=k=='ArrowUp'?-n:k=='ArrowDown'?n:0;if(!dx&&!dy)return;
 if(PST.tool=='foot'&&PST.def.foot){psPush();const P=psPoly();if(P){const I=psFpi();psPtMove(I.length?I:P.pts.map((_,i)=>i),dx,dy);return psDirty()}const f=PST.def.foot;PST.def.foot={x:f.x+dx,y:f.y+dy,w:f.w,h:f.h};return psDirty()}
 const l=(PST.def.lights||[])[PST.li];if(PST.tool=='lamp'&&l){psPush();l.x+=dx;l.y+=dy;psDirty()}}
// ---- PNGs: pixel art blown up by an image tool (blocks of k×k) comes back to its real size; too big is shrunk to fit ----
function psPick(kind){let f;try{f=document.createElement('input');f.type='file';f.accept=kind=='file'?'.zprop,.zprops,.json,application/json':'image/png,image/*';f.onchange=()=>{const x=f.files&&f.files[0];if(x)(kind=='file'?psOpenFile(x):psPng(x,kind=='add'))};f.click()}catch(e){}}
function psBlock(px,w,h){for(let k=8;k>=2;k--){if(w%k&&h%k)continue;let ok=0,all=0;for(let j=0;j+k<=h;j+=k)for(let i=0;i+k<=w;i+=k){all++;const b=(j*w+i)*4;let same=1;for(let y=0;y<k&&same;y++)for(let x=0;x<k;x++){const q=((j+y)*w+i+x)*4;if(Math.abs(px[q]-px[b])+Math.abs(px[q+1]-px[b+1])+Math.abs(px[q+2]-px[b+2])+Math.abs(px[q+3]-px[b+3])>40){same=0;break}}ok+=same}if(all>20&&ok/all>.92)return k}return 1}
function psShrink(px,w,h,k){const W_=Math.floor(w/k),H_=Math.floor(h/k),o=new Uint8ClampedArray(W_*H_*4);for(let j=0;j<H_;j++)for(let i=0;i<W_;i++){const q=((j*k+(k>>1))*w+i*k+(k>>1))*4;for(let n=0;n<4;n++)o[(j*W_+i)*4+n]=px[q+n]}return{px:o,w:W_,h:H_}}
async function psPng(file,add){let url='';try{url=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(file)})}catch(e){return psMsg('Could not read that file.')}
 const im=new Image();try{await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=url})}catch(e){return psMsg('That isn\'t a picture the browser can open.')}
 let w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;if(!w||!h||w*h>16e6)return psMsg('That picture is too big.');const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(im,0,0);let px=g.getImageData(0,0,w,h).data,note='';
 const k=psBlock(px,w,h);if(k>1){({px,w,h}=psShrink(px,w,h,k));note=`It was pixel art drawn ${k}× big: brought back to ${w}×${h}. `}
 if(w>256||h>256){const s=Math.ceil(Math.max(w,h)/256);({px,w,h}=psShrink(px,w,h,s));note+=`Shrunk to ${w}×${h} to fit (256 at most). `}
 if(!add){const base=String(file.name||'prop').replace(/\.[a-z0-9]+$/i,'').replace(/[^\w ]+/g,' ').trim().slice(0,40)||'Prop';
  psLoad({format:'zombdash-prop',version:1,id:prNewId(base),name:base,category:'other',rev:1,art:{w,h,pal:['#00000000'],px:''},outline:false,foot:null,solid:false,shots:'block',height:0},'new');PST.w=w;PST.h=h;PST.fr=[new Uint8ClampedArray(px)];PST.fi=0;PST.px=PST.fr[0];psAutoFoot();PST.def.solid=true;PST.dirty=PST.dirtyArt=true;psRender();return psMsg(note+'Imported. Set its ground box and settings, then SAVE.')}
 psPush();const W_=Math.min(256,Math.max(PST.w,w)),H_=Math.min(256,Math.max(PST.h,h));if(W_!=PST.w||H_!=PST.h){PST.undo.pop();psSize(W_,H_);psPush()}
 const ox=Math.floor((PST.w-w)/2),oy=PST.h-h;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const q=(j*w+i)*4;if(px[q+3]<16)continue;psSet(i+ox,j+oy,[px[q],px[q+1],px[q+2],px[q+3]])}PST.dirty=PST.dirtyArt=true;psRender();psMsg(note+'Added on top, standing on the ground line. Move it with the Move tool.')}
function psMsg(t){if(PST)PST.msg=t;const m=document.getElementById('psmsg');if(m)m.textContent=t}
// ---- saving, files ----
// the prop as a file: a prop of its own (everything), or an edit of a built-in prop (only what changed from the game's own, on top of an earlier edit)
const PSK=['name','category','foot','solid','shots','height','outline','model','split','depth','occlude','fade','alpha','shadow','lights','damage','author','license'];
function psDef(){const D=PST.def,art=prArtFrom(PST.fr[0],PST.w,PST.h),frames=PST.fr.length>1?PST.fr.slice(1).map(f=>prArtFrom(f,PST.w,PST.h)):null;
 if(PST.kind=='override'){const O=PST.orig||{},prev=PROV[D.kind]||{},d={format:'zombdash-prop-override',version:1,kind:D.kind,rev:D.rev||1},same=(a,b)=>JSON.stringify(a==null?null:a)===JSON.stringify(b==null?null:b);
  for(const k of PSK)if(k in prev&&!['format','version','kind','rev'].includes(k))d[k]=prev[k];
  for(const k of PSK)if(!same(D[k],O[k]))d[k]=D[k]==null?(k=='shadow'?false:k=='lights'?[]:k=='alpha'?1:k=='occlude'?'none':undefined):D[k];
  if(d.model!=null||d.split!=null||d.depth!=null){d.model=D.model||'stack';if(d.model=='box'){d.split=D.split;d.depth=D.depth}else{delete d.split;delete d.depth}}
  if(d.occlude!=null||d.fade!=null){d.occlude=D.occlude||'none';if(d.occlude!='none')d.fade=D.fade;else delete d.fade}
  if(PST.dirtyArt||prev.art)d.art=PST.dirtyArt?art:prev.art;for(const k in d)if(d[k]===undefined)delete d[k];return d}
 const d={format:'zombdash-prop',version:1,id:D.id,name:D.name,category:D.category,rev:D.rev||1,art,outline:D.outline!==false,solid:!!D.solid&&!!D.foot,shots:PRSHOT.includes(D.shots)?D.shots:'block',height:D.height|0};
 if(D.foot)d.foot=D.foot;if(D.height>0&&D.model=='box'){d.model='box';d.split=D.split;d.depth=D.depth}
 if(D.occlude&&D.occlude!='none'){d.occlude=D.occlude;d.fade=D.fade}if(D.alpha&&D.alpha<.995)d.alpha=D.alpha;
 if(D.shadow)d.shadow=Object.assign({},D.shadow);if(D.lights&&D.lights.length)d.lights=D.lights.map(l=>Object.assign({},l));
 if(D.parts&&D.parts.length)d.parts=D.parts.map(p=>Object.assign({},p));if(frames)d.frames=frames;
 if(D.anim&&frames)d.anim=Object.assign({},D.anim);if(D.damage)d.damage=Object.assign({},D.damage);if(D.variants&&D.variants.length)d.variants=JSON.parse(JSON.stringify(D.variants));
 for(const k of['source','license','author'])if(D[k])d[k]=D[k];return d}
async function psSave(){const d=psDef();if(PRDEF[d.id]&&PRSRC[d.id]=='mine')d.rev=(PRDEF[d.id].rev||1)+(PST.dirty?1:0);let r;try{r=await prPutMine(d)}catch(e){r={ok:false,errors:[String(e&&e.message||e)]}}
 if(!r.ok)return psMsg('Not saved: '+(r.errors||[]).join(' '));PST.def=Object.assign({},r.def,{art:null});PST.kind='mine';PST.dirty=PST.dirtyArt=false;psRender();psMsg('Saved in My props: it\'s in the map editor\'s library now ('+(EDCAT.find(c=>c[0]==r.def.category)||['','Other'])[1]+').')}
function psDup(){const d=psDef();d.id=prNewId(d.name);d.name=('Copy of '+d.name).slice(0,40);d.rev=1;psLoad(d,'new');psMsg('A copy: SAVE to keep it.')}
function psDel(){const id=PST.def.id;psAsk('Delete '+psE(PST.def.name)+'?','<p>It goes from My props on this device. Maps that already use it keep their own copy.</p>',[['KEEP',''],['DELETE','go',async()=>{await prDelMine(id);psOpen()}]])}
function psSaveFile(name,obj){const fn=(String(name||'prop').replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'-')||'prop'),txt=JSON.stringify(obj,null,1);
 try{const C=globalThis.claude,cu=C&&typeof C.use=='function'?C.use('downloads'):null;if(cu)return Promise.resolve(cu).then(dl=>dl.save({filename:fn,data:txt}))}catch(e){}
 try{const b=new Blob([txt],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}catch(e){}}
function psExport(){const d=psDef();psSaveFile(d.name+(d.format=='zombdash-prop-override'?'.zpropedit':'.zprop'),d)}
function psExportAll(){psSaveFile('my-props.zprops',{format:'zombdash-props',version:1,props:PRMINE})}
async function psOpenFile(file){let j=null;try{if(file.size>8e6)throw 0;j=JSON.parse(await file.text())}catch(e){return psMsg('That isn\'t a prop file.')}
 const fix=x=>{const y=Object.assign({},x);if(!/^u_/.test(String(y.id||''))||PRDEF[y.id]&&PRSRC[y.id]!='mine')y.id=prNewId(y.name);return y};
 if(j&&j.format=='zombdash-props'&&Array.isArray(j.props)){let n=0,bad=0;for(const x of j.props.slice(0,500)){const r=await prPutMine(fix(x));r.ok?n++:bad++}psRender();return psMsg(`Added ${n} prop${n==1?'':'s'} to My props${bad?` (${bad} could not be read)`:''}.`)}
 const v=prVal(fix(j||{}),{player:true});if(!v.ok)return psMsg('That prop file has problems: '+v.errors.join(' '));psLoad(v.def,'new');psMsg('Opened: SAVE to keep it in My props.')}
// ---- TEST: a test arena played by the real game (the map editor's playtest): your prop 1, 4 or 25 times, built-in props beside it,
// a wall with a gap, zombies; Esc → back to the editor's view of it, BACK → here. Nothing is saved, no campaign map is touched. ----
function psArena(id,n,pv,tod){const B=cmOB(id),w=B?B.w:32,h=B?B.h:32,gx=Math.max(w,48)+28,gy=Math.max(h,40)+28,k=Math.round(Math.sqrt(n)),W_=40*32,H_=30*32,props=[];
 for(let j=0;j<k;j++)for(let i=0;i<k;i++)props.push({id:'t'+i+'_'+j,kind:id,x:Math.round(W_/2+(i-(k-1)/2)*gx),y:Math.round(H_/2+(j-(k-1)/2)*gy+h/2)});
 for(const[kd,x,y]of[['crate',220,560],['sofa3',220,700],['bookshelf',1060,560],['ctable',1060,720]].concat(tod&&tod!='day'?[['lamp',1060,860]]:[]))if(cmOB(kd))props.push({id:'c_'+kd,kind:kd,x,y});
 return{format:'zombdash-map',version:3,id:'prop-test',name:'Prop test: '+((PRDEF[id]||{}).name||id),tileSize:32,width:40,height:30,ground:'concrete',perspective:!!pv,lighting:tod&&tod!='day'?{time:tod,amount:typeof cmLtDef=='function'?cmLtDef(tod):.75}:undefined,
  walls:[{id:'w1',x:160,y:200,w:420,h:8,style:'wall'},{id:'w2',x:700,y:200,w:420,h:8,style:'wall'}],props,playerStart:{x:W_/2,y:H_-90},zombieSpawns:{points:[{id:'s1',x:80,y:80},{id:'s2',x:W_-80,y:80},{id:'s3',x:80,y:H_-80},{id:'s4',x:W_-80,y:H_-80}]}}}
function psTest(){const d=psDef(),id=d.id||d.kind,ovr=d.format!='zombdash-prop';
 // what the game had before the test is put back afterwards (psUnTest): a test never changes a prop for good
 const back=ovr?{kind:id,ov:PROV[id]?JSON.parse(JSON.stringify(PROV[id])):null}:{id,def:PRDEF[id]?JSON.parse(JSON.stringify(PRDEF[id])):null,src:PRSRC[id]};
 const r0=ovr?prOverride(d):prReg(d,PRDEF[id]?PRSRC[id]:'mine');if(!r0.ok){psUnTest(back);return psMsg('Can\'t test yet: '+r0.errors.join(' '))}
 const r=cmRead(JSON.stringify(psArena(id,PST.cnt||4,PST.pv,PST.tod)));if(!r.doc){psUnTest(back);return psMsg('The test arena could not be made: '+(r.errors||[]).join(' '))}
 PSRET={def:Object.assign({},PST.def),fr:PST.fr.map(f=>new Uint8ClampedArray(f)),fi:PST.fi,px:new Uint8ClampedArray(PST.px),w:PST.w,h:PST.h,back,orig:PST.orig,kind:PST.kind,dirty:PST.dirty,dirtyArt:PST.dirtyArt,cnt:PST.cnt,pv:PST.pv,tod:PST.tod,pt:PST.pt,walk:PST.walk,col:PST.col,tool:PST.tool,undo:PST.undo};psClose();
 edOpen(r.doc,'proptest');if(ED){ED.mark=typeof hTop=='function'?hTop():ED.mark;const u=rsList(S.ac,'f'),ci=u.includes(sel)?sel:u[0]||0;let err='';try{ptStart({ci,w:1,dif:S.dlf})}catch(e){err=String(e&&e.message||e)}if(mode!='play'){if(ED)edClose(true);if(!PST)psReturn();psMsg('The test could not start'+(err?': '+err:'.'))}}}
function psUnTest(b){if(!b)return;if(b.kind){if(b.ov)prOverride(b.ov);else prUnoverride(b.kind)}else if(b.def)prReg(b.def,b.src);else prUnreg(b.id)}
let PSRET=null;
// back from the arena (the editor's BACK): the Studio, as it was (unsaved changes too)
function psReturn(){const R=PSRET;PSRET=null;if(!R)return psOpen();psUnTest(R.back);
 PST=PST||{};Object.assign(PST,{cnt:R.cnt,pv:R.pv,tod:R.tod,pt:R.pt,walk:R.walk,col:R.col,tool:R.tool});psLoad(Object.assign({},R.def,{art:prArtFrom(R.fr[0],R.w,R.h)}),R.kind);
 Object.assign(PST,{fr:R.fr,fi:R.fi||0,px:R.fr[R.fi||0],w:R.w,h:R.h,orig:R.orig,dirty:R.dirty,dirtyArt:R.dirtyArt,undo:R.undo||[]});PST.eC=null;psRender()}
// ---- a small question box ----
function psAsk(t,body,btns){const r=document.getElementById('ps');if(!r)return;let m=document.getElementById('psask');if(!m){m=document.createElement('div');m.id='psask';r.appendChild(m)}PSQA=btns;
 m.innerHTML=`<div class=psab><h3>${t}</h3>${body}<div class=psar>${btns.map((b,i)=>`<button class="${b[1]}" onclick="psAnswer(${i})">${b[0]}</button>`).join('')}</div></div>`}
let PSQA=null;
function psAnswer(i){const m=document.getElementById('psask');if(m){if(m.remove)m.remove();else if(m.parentNode)m.parentNode.removeChild(m)}const b=PSQA&&PSQA[i];PSQA=null;if(b&&b[2])b[2]()}
