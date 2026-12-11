//# editor/prop-studio.js — Prop Studio (Workshop → PROP STUDIO): make props from pixels without code. New, import a PNG (pixel art
//# blown up by an image tool is shrunk back to its real pixels), add a PNG on top, pen / eraser / picker / fill / move, canvas size,
//# trim, scale, the anchor (where it stands) and its ground box (what blocks), the settings (props/registry.js), a preview drawn
//# the game's way, SAVE (to "My props" on this device, straight into the map editor's library), copy a built-in prop, open and
//# export .zprop files, TEST (a test arena played by the real game). The developer tools add PUBLISH and EDIT OFFICIAL PROP
//# (dev/prop-publish.js) through the hooks psDevList / psDevTop. The format is docs/prop-format.md.
let PST=null;
const psE=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const PSM=8;   // pixels of room around the picture on the canvas (a ground box may reach past it)
// ---- opening: a prop of mine (id), a built-in or official one to copy, or a new one ----
async function psOpen(id,o){o=o||{};await prLoadMine().catch(()=>{});let d=null,kind='new',keep=false;
 if(id&&PRDEF[id]&&PRSRC[id]!='official'){d=JSON.parse(JSON.stringify(PRDEF[id]));kind='mine'}
 else if(id&&o.edit&&typeof psDevEdit=='function'){const r=psDevEdit(id);if(r){d=r.def;kind=r.kind;keep=r.keepArt}}
 else if(id&&cmOB(id)){d=prAsDef(id);if(d){d.id=prNewId(d.name);d.name=('Copy of '+d.name).slice(0,40);d.source='copied from the built-in "'+id+'"';if(!PRDEF[id])d.outline=false}}
 if(!d){const w=24,h=24;d={format:'zombdash-prop',version:1,id:prNewId('prop'),name:'New prop',category:'other',rev:1,art:{w,h,pal:['#00000000'],px:prB64e([w*h-1>255?255:w*h-1,0])},outline:true,foot:{x:-8,y:-6,w:16,h:6},solid:true,shots:'block',height:0};d.art=prArtFrom(new Uint8ClampedArray(w*h*4),w,h)}
 psLoad(d,kind);if(keep){PST.dirtyArt=true}}
function psLoad(d,kind){const px=prArtPx(d.art)||new Uint8ClampedArray(d.art.w*d.art.h*4);
 PST={def:Object.assign({},d,{art:null}),kind,w:d.art.w,h:d.art.h,px,col:(PST&&PST.col)||'#8a5a32',tool:(PST&&PST.tool)||'pen',undo:[],dirty:kind=='new',dirtyArt:kind=='new',pv:PST?PST.pv:false,cnt:PST?PST.cnt:4,q:''};
 if(!PST.def.foot)PST.def.foot=null;psRender()}
// keys typed while the focus is outside the Studio (on the page) are the Studio's too, never the game's underneath
function psOut(e){const r=document.getElementById('ps');if(!r){try{for(const k of['keydown','keyup','keypress'])removeEventListener(k,psOut,true)}catch(x){}return}if(r.contains&&r.contains(e.target))return;psKey(e)}
function psClose(){const d=document.getElementById('ps');if(d){if(d.remove)d.remove();else if(d.parentNode)d.parentNode.removeChild(d)}PST=null}
function psBack(){if(PST&&PST.dirty)return psAsk('Leave without saving?','<p>Your changes to this prop aren\'t saved.</p>',[['STAY',''],['LEAVE','go',()=>{psClose();workshop()}]]);psClose();workshop()}
// ---- the page ----
function psRender(){let r=document.getElementById('ps');if(!r){r=document.createElement('div');r.id='ps';for(const k of['keydown','keyup','keypress'])r.addEventListener(k,psKey);document.body.appendChild(r);try{for(const k of['keydown','keyup','keypress'])addEventListener(k,psOut,true)}catch(e){}}
 const D=PST.def,off=PST.kind=='official'||PST.kind=='override',cats=PRCAT().map(c=>`<option value="${c}"${D.category==c?' selected':''}>${psE((EDCAT.find(x=>x[0]==c)||[c,c])[1])}</option>`).join('');
 const T=[['pen','Pen'],['erase','Eraser'],['pick','Pick colour'],['fill','Fill'],['move','Move picture'],['foot','Ground box'],['anchor','Anchor']];
 r.innerHTML=`<header class=psh><b>PROP STUDIO</b><span class=pst>${psE(D.name||D.kind)}${off?' · <i>official</i>':''}${PST.dirty?' · unsaved':''}</span>
 <button onclick="psBack()">BACK</button><button onclick="psOpen()">NEW</button><button onclick="psPick('png')">IMPORT PNG</button><button onclick="psPick('add')">ADD PNG</button><button onclick="psPick('file')">OPEN FILE</button>
 ${off?'':'<button class=go onclick="psSave()">SAVE</button>'}<button onclick="psExport()">EXPORT</button>${PST.kind=='mine'?'<button onclick="psDup()">DUPLICATE</button><button onclick="psDel()">DELETE</button>':''}
 <span class=psg><button class=go onclick="psTest()">TEST</button><select onchange="PST.cnt=+this.value">${[1,4,25].map(n=>`<option value=${n}${PST.cnt==n?' selected':''}>${n}×</option>`).join('')}</select><label><input type=checkbox ${PST.pv?'checked':''} onchange="PST.pv=this.checked">2.5D</label></span>${typeof psDevTop=='function'?psDevTop(PST):''}</header>
 <aside class=psl><span class=pss>MY PROPS</span><div class=psli>${PRMINE.map(p=>`<button class="${PST.def.id==p.id?'on':''}" onclick="psOpen('${p.id}')"><img alt="" src="${psThumb(p)}"><span>${psE(p.name)}</span></button>`).join('')||'<p>None yet: NEW or IMPORT PNG.</p>'}</div>
 <span class=pss>COPY A BUILT-IN PROP</span><input class=psin placeholder="Search: couch, desk, crate…" value="${psE(PST.q)}" oninput="PST.q=this.value;psFind()"><div class=psli id=psfind></div>${typeof psDevList=='function'?psDevList(PST):''}</aside>
 <main class=psm><div class=pstb>${T.map(([k,n])=>`<button class="${PST.tool==k?'on':''}" onclick="PST.tool='${k}';psRender()">${n}</button>`).join('')}<input type=color value="${PST.col.slice(0,7)}" oninput="PST.col=this.value;psSw()" title="Colour"><span id=pssw class=pssw></span>
 <button onclick="psUndo()" title="Ctrl+Z">UNDO</button></div><div class=pscw><canvas id=psc></canvas></div>
 <div class=pstb><label>Size <input class=psn type=number min=1 max=256 value=${PST.w} onchange="psSize(+this.value,PST.h)"> × <input class=psn type=number min=1 max=256 value=${PST.h} onchange="psSize(PST.w,+this.value)"></label><button onclick="psTrim()">TRIM</button><button onclick="psScale(2)">×2</button><button onclick="psScale(.5)">×½</button><span class=psh2>${psHelp()}</span></div></main>
 <aside class=psr><span class=pss>IN THE GAME</span><canvas id=psp width=220 height=170></canvas><small id=psmsg>${psE(PST.msg||'')}</small><span class=pss>PROP</span><label>Name<input class=psin maxlength=40 value="${psE(D.name||'')}" oninput="PST.def.name=this.value;psDirty(0,1)" onchange="psRender()"></label>
 <label>Category<select class=psin onchange="PST.def.category=this.value;psDirty()">${cats}</select></label>
 <label class=psc><input type=checkbox ${D.solid?'checked':''} onchange="PST.def.solid=this.checked;if(this.checked&&!PST.def.foot)psAutoFoot();psDirty(1)"> Blocks walking (players and zombies)</label>
 <label class=psc><input type=checkbox ${D.shots=='over'?'checked':''} ${D.solid?'':'disabled'} onchange="PST.def.shots=this.checked?'over':'block';psDirty()"> Shots fly over it (a low table)</label>
 <small>${D.solid?(D.shots=='over'?'Blocks walking; bullets pass over.':'Blocks walking and bullets.'):'A decoration: walk and shoot through it.'}</small>
 <label>Ground box <small>(from the anchor, in pixels)</small><span class=ps4>${['x','y','w','h'].map(k=>`<input class=psn type=number value="${D.foot?D.foot[k]:''}" onchange="psFootSet('${k}',+this.value)" title="${k}">`).join('')}</span></label><button onclick="psAutoFoot();psDirty(1)">AUTO GROUND BOX</button>${D.foot?'<button onclick="PST.def.foot=null;PST.def.solid=false;psDirty(1)">NONE</button>':''}
 <label>2.5D height <small>(0 = flat; how tall it stands)</small><input class=psin type=number min=0 max=256 value="${D.height||0}" onchange="PST.def.height=Math.max(0,Math.min(256,+this.value|0));psDirty()"></label>
 <label class=psc><input type=checkbox ${D.seeThrough?'checked':''} onchange="PST.def.seeThrough=this.checked?.35:undefined;psDirty()"> See-through when someone is behind it (tall things: stands over people)</label>
 <label class=psc><input type=checkbox ${D.outline!==false?'checked':''} onchange="PST.def.outline=this.checked;psDirty()"> Dark outline (like the built-in props)</label>
 <label>Made by / source<input class=psin maxlength=200 value="${psE(D.author||D.source||'')}" oninput="PST.def.author=this.value;psDirty(0,1)"></label>
 <label>Licence<input class=psin maxlength=200 value="${psE(D.license||'')}" placeholder="own work" oninput="PST.def.license=this.value;psDirty(0,1)"></label>
 </aside>`;
 const c=document.getElementById('psc');if(c&&c.addEventListener){c.addEventListener('pointerdown',psDown);c.addEventListener('pointermove',psMove);c.addEventListener('pointerup',psUp);c.addEventListener('pointerleave',psUp)}
 psFind();psDraw();psSw()}
function psHelp(){return{pen:'Click or drag to paint.',erase:'Click or drag to clear pixels.',pick:'Click a pixel to take its colour.',fill:'Click to fill an area of one colour.',move:'Drag to move the whole picture.',foot:'Drag a box on the ground: the part that blocks walking and bullets.',anchor:'Click a column: the prop stands on the bottom of the picture, there.'}[PST.tool]||''}
function psSw(){const s=document.getElementById('pssw');if(s&&s.style)s.style.background=PST.col}
function psDirty(redraw,quiet){PST.dirty=true;if(quiet)return;psRender()}
function psThumb(d){try{const c=prCanvas(d.art,d.outline);return c&&c.toDataURL?c.toDataURL():''}catch(e){return''}}
function psFind(){const L=document.getElementById('psfind');if(!L)return;const q=String(PST.q||'').toLowerCase().trim();if(q.length<2){L.innerHTML='';return}
 const hits=edAssets().filter(a=>a.t=='p'&&!(PRDEF[a.k]&&PRSRC[a.k]!='official')&&(a.n.toLowerCase().includes(q)||a.k.includes(q))).slice(0,24);
 L.innerHTML=hits.map(a=>`<button onclick="psOpen('${a.k}')" title="Make a copy of it in My props"><img alt="" src="${edThumb(a)}"><span>${psE(a.n)}</span></button>`).join('')||'<p>Nothing by that name.</p>'}
// ---- the canvas ----
function psZoom(){const W_=typeof innerWidth=='number'?innerWidth-640:600,H_=typeof innerHeight=='number'?innerHeight-200:500;return Math.max(2,Math.min(16,Math.floor(Math.min(W_/(PST.w+PSM*2),H_/(PST.h+PSM*2)))||2))}
function psDraw(){const c=document.getElementById('psc');if(!c||!c.getContext)return;const z=psZoom(),W_=(PST.w+PSM*2)*z,H_=(PST.h+PSM*2)*z;c.width=W_;c.height=H_;PST.z=z;const g=c.getContext('2d');if(!g)return;
 g.fillStyle='#24202c';g.fillRect(0,0,W_,H_);for(let j=0;j<PST.h;j++)for(let i=0;i<PST.w;i++){g.fillStyle=(i+j)&1?'#3a3542':'#4a4552';g.fillRect((PSM+i)*z,(PSM+j)*z,z,z)}
 const dx=PST.drag&&PST.tool=='move'?PST.drag.di:0,dy=PST.drag&&PST.tool=='move'?PST.drag.dj:0;
 for(let j=0;j<PST.h;j++)for(let i=0;i<PST.w;i++){const k=(j*PST.w+i)*4;if(PST.px[k+3]==0)continue;g.fillStyle=`rgba(${PST.px[k]},${PST.px[k+1]},${PST.px[k+2]},${PST.px[k+3]/255})`;g.fillRect((PSM+i+dx)*z,(PSM+j+dy)*z,z,z)}
 if(z>=6){g.strokeStyle='rgba(255,255,255,.06)';g.lineWidth=1;g.beginPath();for(let i=0;i<=PST.w;i++){g.moveTo((PSM+i)*z+.5,PSM*z);g.lineTo((PSM+i)*z+.5,(PSM+PST.h)*z)}for(let j=0;j<=PST.h;j++){g.moveTo(PSM*z,(PSM+j)*z+.5);g.lineTo((PSM+PST.w)*z,(PSM+j)*z+.5)}g.stroke()}
 const ax=(PSM+PST.w/2)*z,ay=(PSM+PST.h)*z,f=PST.drag&&PST.tool=='foot'&&PST.drag.f||PST.def.foot;
 g.strokeStyle='rgba(255,210,122,.8)';g.setLineDash&&g.setLineDash([4,4]);g.beginPath();g.moveTo(0,ay+.5);g.lineTo(W_,ay+.5);g.stroke();g.setLineDash&&g.setLineDash([]);
 if(f){g.fillStyle=PST.def.solid?'rgba(120,220,120,.16)':'rgba(200,200,200,.15)';g.strokeStyle=PST.def.solid?'#7adc7a':'#aaa';g.lineWidth=2;g.fillRect(ax+f.x*z,ay+f.y*z,f.w*z,f.h*z);g.strokeRect(ax+f.x*z+1,ay+f.y*z+1,f.w*z-2,f.h*z-2)}
 g.fillStyle='#ffd27a';g.beginPath();g.moveTo(ax,ay);g.lineTo(ax-6,ay+10);g.lineTo(ax+6,ay+10);g.closePath();g.fill();psPrev()}
// the preview, drawn by the game's own prop drawing (prDraw), on grass, with the ground box faint
function psPrev(){const c=document.getElementById('psp');if(!c||!c.getContext)return;const g=c.getContext('2d');if(!g)return;const W_=c.width,H_=c.height,s=Math.max(1,Math.min(3,Math.floor(Math.min((W_-20)/PST.w,(H_-30)/PST.h))));
 g.fillStyle='#5f7f3c';g.fillRect(0,0,W_,H_);g.fillStyle='#6b8a44';for(let y=0;y<H_;y+=8)for(let x=(y/8&1)*8;x<W_;x+=16)g.fillRect(x,y,8,8);
 const art=prArtFrom(PST.px,PST.w,PST.h);g.save();g.imageSmoothingEnabled=false;g.translate(W_/2,H_-14);g.scale(s,s);
 if(PST.def.foot){const f=PST.def.foot;g.fillStyle='rgba(0,0,0,.22)';g.fillRect(f.x,f.y,f.w,f.h)}try{prDraw(art,PST.def.outline!==false)(g,0,0)}catch(e){}g.restore()}
function psAt(e){const c=document.getElementById('psc'),b=c.getBoundingClientRect?c.getBoundingClientRect():{left:0,top:0},z=PST.z||psZoom();return{i:Math.floor((e.clientX-b.left)/z)-PSM,j:Math.floor((e.clientY-b.top)/z)-PSM,fx:Math.round((e.clientX-b.left)/z-PSM-PST.w/2),fy:Math.round((e.clientY-b.top)/z-PSM-PST.h)}}
function psPush(){PST.undo.push({px:new Uint8ClampedArray(PST.px),w:PST.w,h:PST.h,foot:PST.def.foot&&Object.assign({},PST.def.foot)});if(PST.undo.length>60)PST.undo.shift()}
function psUndo(){const u=PST.undo.pop();if(!u)return;PST.px=u.px;PST.w=u.w;PST.h=u.h;PST.def.foot=u.foot;PST.dirty=PST.dirtyArt=true;psRender()}
function psRGBA(){const v=parseInt(PST.col.slice(1,7),16);return[v>>16&255,v>>8&255,v&255,255]}
function psSet(i,j,c){if(i<0||j<0||i>=PST.w||j>=PST.h)return;const k=(j*PST.w+i)*4;PST.px[k]=c[0];PST.px[k+1]=c[1];PST.px[k+2]=c[2];PST.px[k+3]=c[3]}
function psDown(e){const p=psAt(e);if(e.preventDefault)e.preventDefault();const t=PST.tool;
 if(t=='pick'){if(p.i>=0&&p.j>=0&&p.i<PST.w&&p.j<PST.h){const k=(p.j*PST.w+p.i)*4;if(PST.px[k+3]){PST.col='#'+[0,1,2].map(n=>PST.px[k+n].toString(16).padStart(2,'0')).join('');PST.tool='pen';psRender()}}return}
 if(t=='anchor'){if(p.i<0||p.i>PST.w)return;psPush();psRepad(p.i);return}
 psPush();if(t=='fill'){psFill(p.i,p.j,psRGBA());PST.dirty=PST.dirtyArt=true;psDraw();return}
 PST.drag={p,di:0,dj:0,f:null};if(t=='pen'||t=='erase'){psSet(p.i,p.j,t=='pen'?psRGBA():[0,0,0,0]);PST.dirtyArt=true;psDraw()}}
function psMove(e){if(!PST||!PST.drag)return;const p=psAt(e),D_=PST.drag,t=PST.tool;
 if(t=='pen'||t=='erase'){psSet(p.i,p.j,t=='pen'?psRGBA():[0,0,0,0]);psDraw()}
 else if(t=='move'){D_.di=p.i-D_.p.i;D_.dj=p.j-D_.p.j;psDraw()}
 else if(t=='foot'){const x0=Math.min(D_.p.fx,p.fx),y0=Math.min(D_.p.fy,p.fy),x1=Math.max(D_.p.fx,p.fx),y1=Math.max(D_.p.fy,p.fy);D_.f={x:x0,y:y0,w:Math.max(1,x1-x0),h:Math.max(1,y1-y0)};psDraw()}}
function psUp(){if(!PST||!PST.drag)return;const D_=PST.drag,t=PST.tool;PST.drag=null;
 if(t=='move'&&(D_.di||D_.dj)){const o=new Uint8ClampedArray(PST.px.length);for(let j=0;j<PST.h;j++)for(let i=0;i<PST.w;i++){const ni=i+D_.di,nj=j+D_.dj;if(ni<0||nj<0||ni>=PST.w||nj>=PST.h)continue;for(let n=0;n<4;n++)o[(nj*PST.w+ni)*4+n]=PST.px[(j*PST.w+i)*4+n]}PST.px=o;PST.dirtyArt=true}
 if(t=='foot'&&D_.f){PST.def.foot=D_.f;if(!PST.def.solid&&PST.def.foot)PST.def.solid=true}
 PST.dirty=true;psRender()}
function psFill(i,j,c){if(i<0||j<0||i>=PST.w||j>=PST.h)return;const k0=(j*PST.w+i)*4,t=[PST.px[k0],PST.px[k0+1],PST.px[k0+2],PST.px[k0+3]];if(t.every((v,n)=>v==c[n]))return;
 const st=[[i,j]],same=k=>PST.px[k+3]==t[3]&&(t[3]==0||PST.px[k]==t[0]&&PST.px[k+1]==t[1]&&PST.px[k+2]==t[2]);let n=0;
 while(st.length&&n<70000){const[x,y]=st.pop();if(x<0||y<0||x>=PST.w||y>=PST.h)continue;const k=(y*PST.w+x)*4;if(!same(k))continue;psSet(x,y,c);n++;st.push([x+1,y],[x-1,y],[x,y+1],[x,y-1])}}
// a new canvas size (the picture stays on the ground line, centred); the ground box stays where it is from the anchor
function psSize(w,h,ox,oy){w=Math.max(1,Math.min(256,w|0));h=Math.max(1,Math.min(256,h|0));if(w==PST.w&&h==PST.h&&!ox&&!oy)return;psPush();
 const dx=ox!=null?ox:Math.floor((w-PST.w)/2),dy=oy!=null?oy:h-PST.h,o=new Uint8ClampedArray(w*h*4);
 for(let j=0;j<PST.h;j++)for(let i=0;i<PST.w;i++){const ni=i+dx,nj=j+dy;if(ni<0||nj<0||ni>=w||nj>=h)continue;for(let n=0;n<4;n++)o[(nj*w+ni)*4+n]=PST.px[(j*PST.w+i)*4+n]}
 PST.px=o;PST.w=w;PST.h=h;PST.dirty=PST.dirtyArt=true;psRender()}
// the anchor: the picture is padded so that column i is its middle
function psRepad(i){const L=i,R=PST.w-i,w=Math.max(1,Math.min(256,2*Math.max(L,R)));PST.undo.pop();psSize(w,PST.h,w/2-i|0,0)}
function psTrim(){let x0=1e9,y0=1e9,x1=-1,y1=-1;for(let j=0;j<PST.h;j++)for(let i=0;i<PST.w;i++)if(PST.px[(j*PST.w+i)*4+3]){x0=Math.min(x0,i);y0=Math.min(y0,j);x1=Math.max(x1,i);y1=Math.max(y1,j)}
 if(x1<0)return;const w=x1-x0+1,h=y1-y0+1,f=PST.def.foot,ax0=PST.w/2,ay0=PST.h,ax1=x0+w/2,ay1=y1+1;psSize(w,h,-x0,-y0);
 if(f){PST.def.foot={x:Math.round(f.x-(ax1-ax0)),y:Math.round(f.y-(ay1-ay0)),w:f.w,h:f.h}}psRender()}
function psScale(s){const w=Math.max(1,Math.min(256,Math.round(PST.w*s))),h=Math.max(1,Math.min(256,Math.round(PST.h*s)));if(w==PST.w&&h==PST.h)return;psPush();const o=new Uint8ClampedArray(w*h*4);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const si=Math.min(PST.w-1,Math.floor(i/s)),sj=Math.min(PST.h-1,Math.floor(j/s));for(let n=0;n<4;n++)o[(j*w+i)*4+n]=PST.px[(sj*PST.w+si)*4+n]}
 const f=PST.def.foot;if(f)PST.def.foot={x:Math.round(f.x*s),y:Math.round(f.y*s),w:Math.max(1,Math.round(f.w*s)),h:Math.max(1,Math.round(f.h*s))};PST.px=o;PST.w=w;PST.h=h;PST.dirty=PST.dirtyArt=true;psRender()}
function psAutoFoot(){const w=Math.max(4,Math.round(PST.w*.8)),h=Math.max(4,Math.min(12,Math.round(PST.h*.4)));PST.def.foot={x:-Math.round(w/2),y:-h,w,h}}
function psFootSet(k,v){if(!Number.isFinite(v))return;const f=PST.def.foot||{x:-8,y:-6,w:16,h:6};f[k]=k=='w'||k=='h'?Math.max(1,v|0):v|0;PST.def.foot=f;psDirty()}
function psKey(e){if(e.stopPropagation)e.stopPropagation();if(e.type=='keydown'&&e.key=='Escape'&&document.getElementById('psask')){psAnswer(0);return}if(e.type=='keydown'&&(e.ctrlKey||e.metaKey)&&(e.key=='z'||e.key=='Z')&&!(e.target&&e.target.tagName=='INPUT')){if(e.preventDefault)e.preventDefault();psUndo()}}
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
  psLoad({format:'zombdash-prop',version:1,id:prNewId(base),name:base,category:'other',rev:1,art:{w,h,pal:['#00000000'],px:''},outline:false,foot:null,solid:false,shots:'block',height:0},'new');PST.px=new Uint8ClampedArray(px);PST.w=w;PST.h=h;psAutoFoot();PST.def.solid=true;PST.dirty=PST.dirtyArt=true;psRender();return psMsg(note+'Imported. Set its ground box and settings, then SAVE.')}
 psPush();const W_=Math.min(256,Math.max(PST.w,w)),H_=Math.min(256,Math.max(PST.h,h));if(W_!=PST.w||H_!=PST.h){PST.undo.pop();psSize(W_,H_);psPush()}
 const ox=Math.floor((PST.w-w)/2),oy=PST.h-h;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const q=(j*w+i)*4;if(px[q+3]<16)continue;psSet(i+ox,j+oy,[px[q],px[q+1],px[q+2],px[q+3]])}PST.dirty=PST.dirtyArt=true;psRender();psMsg(note+'Added on top, standing on the ground line. Move it with the Move tool.')}
function psMsg(t){if(PST)PST.msg=t;const m=document.getElementById('psmsg');if(m)m.textContent=t}
// ---- saving, files ----
function psDef(){const D=PST.def,art=prArtFrom(PST.px,PST.w,PST.h);
 if(PST.kind=='override')return Object.assign({format:'zombdash-prop-override',version:1,kind:D.kind,name:D.name,category:D.category,rev:D.rev||1,foot:D.foot||undefined,solid:!!D.solid,shots:D.shots,height:D.height|0,outline:D.outline!==false,author:D.author,license:D.license},D.seeThrough?{seeThrough:D.seeThrough}:{},PST.dirtyArt?{art}:{});
 const d={format:'zombdash-prop',version:1,id:D.id,name:D.name,category:D.category,rev:D.rev||1,art,outline:D.outline!==false,solid:!!D.solid&&!!D.foot,shots:D.shots=='over'?'over':'block',height:D.height|0};if(D.seeThrough)d.seeThrough=D.seeThrough;if(D.foot)d.foot=D.foot;for(const k of['source','license','author'])if(D[k])d[k]=D[k];return d}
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
function psArena(id,n,pv){const B=cmOB(id),w=B?B.w:32,h=B?B.h:32,gx=Math.max(w,48)+28,gy=Math.max(h,40)+28,k=Math.round(Math.sqrt(n)),W_=40*32,H_=30*32,props=[];
 for(let j=0;j<k;j++)for(let i=0;i<k;i++)props.push({id:'t'+i+'_'+j,kind:id,x:Math.round(W_/2+(i-(k-1)/2)*gx),y:Math.round(H_/2+(j-(k-1)/2)*gy+h/2)});
 for(const[kd,x,y]of[['crate',220,560],['sofa3',220,700],['bookshelf',1060,560],['ctable',1060,720]])if(cmOB(kd))props.push({id:'c_'+kd,kind:kd,x,y});
 return{format:'zombdash-map',version:3,id:'prop-test',name:'Prop test: '+((PRDEF[id]||{}).name||id),tileSize:32,width:40,height:30,ground:'concrete',perspective:!!pv,
  walls:[{id:'w1',x:160,y:200,w:420,h:8,style:'wall'},{id:'w2',x:700,y:200,w:420,h:8,style:'wall'}],props,playerStart:{x:W_/2,y:H_-90},zombieSpawns:{points:[{id:'s1',x:80,y:80},{id:'s2',x:W_-80,y:80},{id:'s3',x:80,y:H_-80},{id:'s4',x:W_-80,y:H_-80}]}}}
function psTest(){const d=psDef();let id=d.id||d.kind;if(d.format=='zombdash-prop'){if(!PRDEF[id]||PST.dirty){const r=prReg(d,PRDEF[id]?PRSRC[id]:'mine');if(!r.ok)return psMsg('Can\'t test yet: '+r.errors.join(' '))}}else if(typeof prOverride=='function'){const r=prOverride(d);if(!r.ok)return psMsg('Can\'t test yet: '+r.errors.join(' '))}
 const r=cmRead(JSON.stringify(psArena(id,PST.cnt||4,PST.pv)));if(!r.doc)return psMsg('The test arena could not be made: '+(r.errors||[]).join(' '));
 PSRET={def:psDef(),kind:PST.kind,dirty:PST.dirty,dirtyArt:PST.dirtyArt,cnt:PST.cnt,pv:PST.pv,col:PST.col,tool:PST.tool,undo:PST.undo};const keep=PST;psClose();
 edOpen(r.doc,'proptest');if(ED){ED.mark=typeof hTop=='function'?hTop():ED.mark;const u=(S.ac.un||[0]).filter(i=>CH[i]),ci=u.includes(sel)?sel:u[0]||0;let err='';try{ptStart({ci,w:1,dif:S.dlf})}catch(e){err=String(e&&e.message||e)}if(mode!='play'){if(ED)edClose(true);if(!PST)psReturn();psMsg('The test could not start'+(err?': '+err:'.'))}}}
let PSRET=null;
// back from the arena (the editor's BACK): the Studio, as it was (unsaved changes too)
function psReturn(){const R=PSRET;PSRET=null;if(!R)return psOpen();psLoad(R.def.format=='zombdash-prop'?R.def:Object.assign({},R.def,{art:R.def.art||(prAsDef(R.def.kind)||{}).art}),R.kind);PST.dirty=R.dirty;PST.dirtyArt=R.dirtyArt;PST.cnt=R.cnt;PST.pv=R.pv;PST.col=R.col||PST.col;PST.tool=R.tool||PST.tool;PST.undo=R.undo||[];psRender()}
// ---- a small question box ----
function psAsk(t,body,btns){const r=document.getElementById('ps');if(!r)return;let m=document.getElementById('psask');if(!m){m=document.createElement('div');m.id='psask';r.appendChild(m)}PSQA=btns;
 m.innerHTML=`<div class=psab><h3>${t}</h3>${body}<div class=psar>${btns.map((b,i)=>`<button class="${b[1]}" onclick="psAnswer(${i})">${b[0]}</button>`).join('')}</div></div>`}
let PSQA=null;
function psAnswer(i){const m=document.getElementById('psask');if(m){if(m.remove)m.remove();else if(m.parentNode)m.parentNode.removeChild(m)}const b=PSQA&&PSQA[i];PSQA=null;if(b&&b[2])b[2]()}
