//# editor/prefab-files.js — prefabs, further (Prop Studio Phase 3): a prefab carries the custom props it uses (like a map file), so it works
//# on another device; prefab files (.zprefab: export and import); DUPLICATE (yours or a ready-made one) and RENAME; official prefabs from
//# src/prefabs/*.json, added to the ready-made set (CMPFS). The developer's PUBLISH AS OFFICIAL is in dev/prop-publish.js (ppPfTop).
// Hooks in editor/prefabs.js: edPfAdd → edPfProps, edPrefabPlace → prRegMap, edPfLeft → edPfTools, edPfClick → edPfClick2.
const PFOFF={{jsondir:prefabs}},PFLIM={ITEMS:1500,BYTES:1500000,TILES:200};
// a prefab checked from anywhere (a file, the developer's publish): only its known shape, bounded; a clean copy, or null
function edPfVal(x){if(!x||typeof x!='object'||!Array.isArray(x.items))return null;let s;try{s=JSON.stringify(x)}catch(e){return null}if(s.length>PFLIM.BYTES)return null;const P=JSON.parse(s);
 const T=new Set(['o','w','a','l','f','s','z']),items=P.items.slice(0,PFLIM.ITEMS).filter(it=>it&&T.has(it.t)&&it.o&&typeof it.o=='object'&&Number.isFinite(+it.o.x)&&Number.isFinite(+it.o.y)&&(it.t!='o'||typeof it.o.k=='string'&&it.o.k.length<=60||typeof it.o.veh=='string'||it.o.dc||it.o.fx));
 if(!items.length)return null;const q={id:/^[a-z0-9_-]{1,60}$/i.test(P.id)?P.id:'pf_'+Math.random().toString(36).slice(2,9),n:String(P.n||'Prefab').replace(/[<>]/g,'').trim().slice(0,40)||'Prefab',cat:EDPFCAT.includes(P.cat)?P.cat:'Other',w:Math.max(1,Math.min(20000,+P.w||1)),h:Math.max(1,Math.min(20000,+P.h||1)),items};
 if(P.d)q.d=String(P.d).replace(/[<>]/g,'').slice(0,200);if(P.tiles&&typeof P.tiles=='object'&&+P.tiles.tw<=PFLIM.TILES&&+P.tiles.th<=PFLIM.TILES)q.tiles=P.tiles;
 if(Array.isArray(P.customProps)&&typeof prVal=='function'){const C=P.customProps.slice(0,200).map(c=>prVal(c,{player:true})).filter(v=>v.ok).map(v=>v.def);if(C.length)q.customProps=C}return q}
// the custom props a prefab's things use (player props: u_…), carried in it
function edPfProps(P){if(!P||typeof prMapProps!='function')return P;const cp=prMapProps({obj:P.items.filter(it=>it.t=='o').map(it=>it.o)});if(cp.length)P.customProps=cp;else delete P.customProps;return P}
// the official prefabs (published from the Workshop by the developer) join the ready-made ones
for(const x of PFOFF){const P=edPfVal(x);if(P){P.off=1;CMPFS.push(P)}}
// ---- the Prefabs tab: what you can do with the chosen prefab ----
function edPfTools(P){const mine=P&&EDPF.includes(P);let h=`<div class=edrow><button data-a=pfimp title="Add prefabs from a .zprefab file">Import prefab file…</button></div>`;
 if(P)h+=`<div class=edrow><button data-a=pfdup title="A copy among your prefabs, to change">Duplicate</button>${mine?'<button data-a=pfren>Rename…</button>':''}<button data-a=pfexp title="Save it as a file (with the custom props it uses)">Export</button>${typeof ppPfTop=='function'?ppPfTop(P,mine):''}</div>`;return h}
function edPfClick2(a){const E=ED,P=E&&E.pf;
 if(a=='pfimp'){edPfImport();return 1}
 if(a=='pfdup'&&P){const Q=edPfVal(Object.assign({},P,{id:cmUid('pf'),n:('Copy of '+P.n).slice(0,40)}));if(Q){delete Q.off;edPfAdd(Q)}return 1}
 if(a=='pfexp'&&P){const Q=edPfProps(JSON.parse(JSON.stringify(P)));delete Q.off;cmDownload(String(P.n).replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'-')+'.zprefab',JSON.stringify({format:'zombdash-prefab',version:1,prefab:Q},null,1));return 1}
 if(a=='pfren'&&P&&EDPF.includes(P)){edModal('Rename prefab',`<label class=edf><span>Name</span><input id=edpfn maxlength=40 value="${edEsc(P.n)}"></label><label class=edf><span>Group</span><select id=edpfc>${EDPFCAT.map(c=>`<option${c==P.cat?' selected':''}>${c}</option>`).join('')}</select></label><label class=edf><span>Note</span><input id=edpfd maxlength=200 value="${edEsc(P.d||'')}"></label>`,
  [['Cancel','',()=>0],['Save','go',()=>{const q=id=>E.root&&E.root.querySelector('#'+id),n=q('edpfn'),c=q('edpfc'),dd=q('edpfd');P.n=String(n&&n.value||P.n).replace(/[<>]/g,'').slice(0,40)||P.n;P.cat=c&&EDPFCAT.includes(c.value)?c.value:P.cat;P.d=String(dd&&dd.value||'').replace(/[<>]/g,'').slice(0,200);if(!P.d)delete P.d;edPfSave();edLeft()}]]);return 1}
 return 0}
// a .zprefab file (one prefab, or {prefabs:[…]}): checked, its custom props registered, added to yours with new ids
function edPfImport(){let f;try{f=document.createElement('input');f.type='file';f.accept='.zprefab,.json,application/json';f.onchange=async()=>{const x=f.files&&f.files[0];if(!x)return;let j=null;try{if(x.size>PFLIM.BYTES*2)throw 0;j=JSON.parse(await x.text())}catch(e){return edToast('That isn’t a prefab file')}edPfTake(j)};f.click()}catch(e){}}
function edPfTake(j){const L=j&&j.format=='zombdash-prefab'?(Array.isArray(j.prefabs)?j.prefabs:[j.prefab]):[];if(j&&+j.version>1)return edToast('That prefab file is from a newer version of the game'),0;let n=0;
 for(const x of L.slice(0,100)){const P=edPfVal(x);if(!P)continue;P.id=cmUid('pf');delete P.off;if(P.customProps&&typeof prRegMap=='function')prRegMap(P.customProps);EDPF.push(P);n++}
 if(n){edPfSave();if(ED){ED.pf=EDPF[EDPF.length-1];ED.tab='prefabs';edLeft()}edToast('Added '+n+' prefab'+(n>1?'s':''))}else edToast('No prefab in that file could be read');return n}
