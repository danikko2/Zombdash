//# dev/prop-publish.js — DEVELOPER ONLY (@dev: left out of public builds). In Prop Studio, with the local helper (tools/dev.js):
//#   OFFICIAL PROPS: the official data props, and EDIT A BUILT-IN PROP (any of the code-drawn ones: its picture and settings)
//#   PUBLISH: into src/props/ (a new prop) or src/props/overrides/ (an edit of a built-in one), through tools/lib/prop-publish.js;
//#            a prop of your own becomes official under a name you choose. Then PUSH TO GITHUB (dev/git-push.js).
//#   REVERT: a built-in prop back to its code drawing and settings.
// Hooks in editor/prop-studio.js: psDevList, psDevTop, psDevEdit (typeof checks).
let PPFQ='',PPN='',PPID='';
function psDevList(P){if(typeof mpOn!='function'||!mpOn())return'';const off=Object.keys(PRDEF).filter(k=>PRSRC[k]=='official');
 return`<span class=pss>OFFICIAL PROPS · DEVELOPER</span><div class=psli>${off.map(k=>`<button class="${P.def.id==k?'on':''}" onclick="psOpen('${k}',{edit:1})"><img alt="" src="${psThumb(PRDEF[k])}"><span>${psE(PRDEF[k].name)}</span></button>`).join('')||'<p>None published yet.</p>'}</div>
 <span class=pss>EDIT A BUILT-IN PROP</span><input class=psin placeholder="Search the game's props…" value="${psE(PPFQ)}" oninput="PPFQ=this.value;ppFind()"><div class=psli id=ppfind></div>${Object.keys(PROV).length?`<small>Edited: ${Object.keys(PROV).map(psE).join(', ')}</small>`:''}`}
function ppFind(){const L=document.getElementById('ppfind');if(!L)return;const q=PPFQ.toLowerCase().trim();if(q.length<2){L.innerHTML='';return}
 L.innerHTML=edAssets().filter(a=>a.t=='p'&&!PRDEF[a.k]&&(a.n.toLowerCase().includes(q)||a.k.includes(q))).slice(0,24).map(a=>`<button onclick="psOpen('${a.k}',{edit:1})" title="Edit the game's own ${psE(a.n)}"><img alt="" src="${edThumb(a)}"><span>${psE(a.n)}${PROV[a.k]?' (edited)':''}</span></button>`).join('')||'<p>Nothing by that name.</p>'}
// what EDIT OFFICIAL opens: an official data prop as it is; a built-in one as it's drawn now, with its settings (an edit keeps its picture)
function psDevEdit(id){if(PRDEF[id]&&PRSRC[id]=='official')return{def:JSON.parse(JSON.stringify(PRDEF[id])),kind:'official'};
 if(!cmOB(id)||PRDEF[id])return null;const d=prAsDef(id);if(!d)return null;const ov=PROV[id]||{};
 return{def:Object.assign(d,{id:undefined,kind:id,rev:ov.rev||1,outline:ov.art?ov.outline!==false:false}),kind:'override',keepArt:!!ov.art}}
function psDevTop(P){if(typeof mpOn!='function'||!mpOn())return'';const k=P.kind;
 return`<span class=psg><button class=go onclick="ppAsk()" title="${k=='override'?'Publish this edit of the built-in prop':k=='official'?'Publish this official prop':'Make it an official prop'}">PUBLISH${k=='mine'||k=='new'?' AS OFFICIAL':''}</button>${k=='override'&&PROV[P.def.kind]?'<button onclick="ppRevertAsk()">REVERT TO BUILT-IN</button>':''}<button onclick="gpOpen()">PUSH TO GITHUB</button></span>`}
function ppSlug(n){let s=String(n||'prop').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,32)||'prop';if(/^u_/.test(s))s='p'+s;let t=s,i=2;while(cmOB(t)&&!(PRDEF[t]&&PRSRC[t]=='official'&&PST&&PST.def.id==t))t=s+'_'+i++;return t}
function ppAsk(){const P=PST,k=P.kind,mine=k=='mine'||k=='new';PPN='';PPID=mine?ppSlug(P.def.name):'';
 psAsk('Publish '+psE(P.def.name||P.def.kind)+'?',(k=='override'?`<p>This changes the game's own <b>${psE(P.def.kind)}</b> everywhere it's used (src/props/overrides/${psE(P.def.kind)}.json).${P.dirtyArt?' Its picture is replaced by yours.':' Its picture stays the built-in drawing; only the settings change.'}</p>`:
  mine?`<p>This makes it an official prop for every player: src/props/<i>id</i>.json.</p><label>Its id (lowercase, digits, _)<input class=psin value="${PPID}" oninput="PPID=this.value"></label>`:`<p>This updates the official prop in src/props/${psE(P.def.id)}.json.</p>`)+
  `<label>What changed (for the log)<input class=psin maxlength=200 oninput="PPN=this.value" placeholder="e.g. shots fly over the coffee table"></label><p><small>The old version is backed up; nothing goes to GitHub until PUSH TO GITHUB.</small></p>`,[['CANCEL',''],['PUBLISH','go',ppPublish]])}
async function ppPublish(){const P=PST,d=psDef();if(P.kind=='mine'||P.kind=='new'){d.id=String(PPID||'').trim();d.rev=1}psMsg('Publishing…');let r;
 try{r=await mpApi('props/publish',{def:d,note:PPN})}catch(e){r=mpDown(e)}if(!PST)return;
 if(!r.ok)return psMsg('Not published: '+(r.errors||[]).join(' '));
 if(d.format=='zombdash-prop-override'){prOverride(r.def);PST.def=Object.assign({},PST.def,{rev:r.rev});PST.kind='override'}else{prReg(r.def,'official');PST.def=Object.assign({},r.def,{art:null});PST.kind='official'}
 PST.dirty=false;psRender();psMsg('Published: '+r.file+' (revision '+r.rev+'). It\'s in the game now; PUSH TO GITHUB to put it online.')}
function ppRevertAsk(){const k=PST.def.kind;psAsk('Back to the built-in '+psE(k)+'?','<p>Its published edit is removed (backed up first): the game draws it and treats it as before.</p>',[['CANCEL',''],['REVERT','go',async()=>{let r;try{r=await mpApi('props/revert',{kind:k})}catch(e){r=mpDown(e)}
 if(!r.ok)return psMsg('Not reverted: '+(r.errors||[]).join(' '));prUnoverride(k);psOpen(k,{edit:1}).then(()=>psMsg('Back to the built-in drawing and settings.'))}]])}

// ---- prefabs: PUBLISH AS OFFICIAL from the map editor's Prefabs tab (src/prefabs/<id>.json, then in everyone's ready-made prefabs) ----
function ppPfTop(P,mine){if(typeof mpOn!='function'||!mpOn())return'';return`<button onclick="ppPfAsk()" title="Make it an official prefab: everyone's ready-made prefabs">${P.off?'Publish update':'Publish as official'}</button>`}
function ppPfAsk(){const P=ED&&ED.pf;if(!P)return;const own=P.items.filter(it=>it.t=='o'&&/^u_/.test(String(it.o.k||''))).map(it=>it.o.k);
 if(own.length)return edModal('Not yet',`<p>This prefab uses props of your own (${[...new Set(own)].map(k=>edEsc((PRDEF[k]||{}).name||k)).join(', ')}). Publish them as official props first (Prop Studio → PUBLISH AS OFFICIAL), place those in the prefab, then publish it.</p>`,[['OK','go',()=>0]]);
 const id=P.off?P.id:String(P.n).toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,40)||'prefab';
 edModal('Publish prefab',`<p>It joins everyone's ready-made prefabs: src/prefabs/<i>id</i>.json. Nothing goes to GitHub until PUSH TO GITHUB.</p><label class=edf><span>Id</span><input id=ppfid maxlength=40 value="${edEsc(id)}" ${P.off?'disabled':''}></label><label class=edf><span>What changed (for the log)</span><input id=ppfn maxlength=200></label>`,
  [['Cancel','',()=>0],['Publish','go',async()=>{const q=k=>ED.root&&ED.root.querySelector('#'+k),i_=q('ppfid'),n_=q('ppfn');let r;try{r=await mpApi('prefabs/publish',{prefab:P,id:i_?i_.value:id,note:n_?n_.value:''})}catch(e){r=mpDown(e)}
   if(!r.ok)return edModal('Not published',`<p>${(r.errors||[]).map(edEsc).join('<br>')}</p>`,[['OK','go',()=>0]]);const Q=edPfVal(r.prefab);if(Q){Q.off=1;const i=CMPFS.findIndex(x=>x.id==Q.id);if(i>=0)CMPFS[i]=Q;else CMPFS.push(Q)}edToast('Published: '+r.file+' (revision '+r.rev+')');edLeft()}]])}
