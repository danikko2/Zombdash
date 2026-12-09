//# dev/map-publish.js — DEVELOPER ONLY (marked @dev in modules.txt: left out of public builds; tools/release-check.js checks).
//# Edit the official campaign maps in the Map Workshop and publish them into src/maps/ through the local helper (tools/dev.js),
//# which serves the game with ZDDEV = {token, api}. Without the helper (the website, a public build) none of this shows.
//#   Workshop → Built-in maps → EDIT OFFICIAL: the map itself, not a copy (ED.off = {m, base, rev, name, file, draftT}).
//#   SAVE DRAFT: kept on this computer (IndexedDB kv "odraft:<map>"), apart from your own maps; edits are also kept as you go.
//#   TEST PLAY: the editor's playtest (the real game), then back to the editor with nothing lost.
//#   PUBLISH: the helper checks the map (errors block), backs the old file up, writes it, logs it and rebuilds. It refuses when the
//#   file changed after your draft began (someone else published, or Claude changed it) unless you say publish anyway.
//#   VERSIONS: the backups, newest first, with the map's name and revision; RESTORE puts one back (itself checked and backed up).
// Hooks elsewhere are "typeof mp…=='function'" checks: editor/editor.js (top bar, save, autosave, buttons), world/builtin-maps.js.
let MPN='';
function mpOn(){return typeof ZDDEV=='object'&&!!ZDDEV&&typeof ZDDEV.token=='string'&&ZDDEV.token.length>8}
async function mpApi(p,body){const r=await fetch(ZDDEV.api+p,{method:body?'POST':'GET',headers:Object.assign({'X-ZD-Token':ZDDEV.token},body?{'Content-Type':'application/json'}:{}),body:body?JSON.stringify(body):undefined});
 let j=null;try{j=await r.json()}catch(e){}return j||{ok:false,errors:['The map helper gave no answer ('+r.status+').']}}
const mpDown=e=>({ok:false,errors:['The map helper is not answering. Is node tools/dev.js still running? ('+(e&&e.message||e)+')']});
// ---- the Workshop's built-in maps list ----
function mpListHead(){return mpOn()?'<p class=wsdev><b>Developer mode</b> (tools/dev.js): EDIT OFFICIAL changes the campaign map itself. Publish writes it into src/maps/ for you to review and commit; nothing goes to GitHub by itself.</p>':''}
function mpCardBtn(m,touch){return mpOn()?`<button class=go onclick="mpOpen(${m})"${touch?' disabled':''} title="Edit the official map itself, then publish it to the campaign">EDIT OFFICIAL</button>`:''}
async function mpOpen(m){if(!mpOn())return;sfx('click');let st;try{st=await mpApi('map?m='+m)}catch(e){st=mpDown(e)}
 if(!st.ok)return workshop(edEsc((st.errors||['Could not load the map.']).join(' ')));
 let dr=null;try{dr=await msGet('kv','odraft:'+m)}catch(e){}
 const nm=MP[m]?MP[m].n:st.file;
 const open=(json,base,rev,draft)=>{const r=cmRead(json);if(!r.doc){workshop('Could not read the map: '+edEsc((r.errors||[]).join('; ')));return 0}
  edOpen(r.doc,'official',!!draft);ED.off={m,base,rev,name:nm,file:st.file,draftT:draft?draft.t:0};edUI();return 1};
 if(!(dr&&dr.json))return open(st.json,st.hash,st.revision,null);
 if(!open(dr.json,dr.base,dr.rev,dr))return;
 const stale=dr.base!==st.hash;
 edModal('Your draft of '+nm,`<p>You are back in your draft from ${edEsc(new Date(dr.t).toLocaleString())} (not published).</p>`+(stale?`<p class=edwarn>The published map has changed since this draft began (it is now revision ${st.revision}). Publishing this draft would undo that change. If you are not sure what changed, start again from the published map and redo your edits.</p>`:''),
  [['Start from the published map','',()=>mpFresh(m)],['Keep my draft','go',()=>0]])}
async function mpFresh(m){try{await msWrite([['del','kv','odraft:'+m]])}catch(e){}if(ED)edTeardown();return mpOpen(m)}
// ---- the editor ----
function mpTag(E){const o=E.off;return o?` <small class=edoff title="${edEsc(o.file)} in src/maps/">Official map · revision ${o.rev}${o.draftT?' · draft saved':''}</small>`:''}
function mpTop(E){return E.off?`<button data-a=mp:publish class=edgo title="Write this map into the campaign (src/maps/${edEsc(E.off.file)}): checked first, the old version backed up">${edIco('save')}<span>PUBLISH</span></button><button data-a=mp:versions title="Earlier published versions of this map: restore one">${edIco('undo')}<span>VERSIONS</span></button>`:''}
function mpDraftRec(E){return{k:'odraft:'+E.off.m,m:E.off.m,name:E.off.name,json:cmWrite(E.d),base:E.off.base,rev:E.off.rev,t:Date.now()}}
async function mpSaveDraft(){const E=ED;if(!E||!E.off||E.saving)return 0;E.saving=1;let ok=0;
 try{await msWrite([['put','kv',mpDraftRec(E)]]);E.off.draftT=Date.now();E.mark=hTop();E.probs=cmLint(E.d);ok=1;edToast(msMem()?'Draft kept for this visit only':'Draft saved (not published yet)')}
 catch(err){edModal('Could not save the draft',`<p>${edEsc(err&&err.message||err)}</p>`,[['OK','',()=>0]])}finally{if(ED){ED.saving=0;edUI()}}return ok}
// the editor's keep-as-you-go: an official map's edits go to its draft, never to your own maps
function mpAutoDraft(){const E=ED;if(!E||!E.off||!edIsDirty())return Promise.resolve();let r;try{r=mpDraftRec(E)}catch(e){return Promise.resolve()}return msWrite([['put','kv',r]]).then(()=>{if(ED===E)E.off.draftT=r.t}).catch(()=>{})}
function mpAct(a){const E=ED;if(!E||!E.off)return;if(a=='publish')return mpPublishAsk(0);if(a=='force')return mpPublishAsk(1);if(a=='versions')return mpVersions();
 if(a.startsWith('restore:'))return mpRestoreAsk(a.slice(8))}
function mpPublishAsk(force){const E=ED;E.probs=cmLint(E.d);const er=E.probs.filter(p=>p.lv=='err');
 if(er.length){E.rt='probs';E.pr=1;edUI();return edModal('Fix these first',`<p>The map has ${er.length} problem${er.length>1?'s':''} that would stop it working, so it can't be published yet:</p><ul>${er.slice(0,10).map(p=>'<li>'+edEsc(p.m)+'</li>').join('')}</ul><p>They are in the Problems list: click one to go to it.</p>`,[['OK','go',()=>0]])}
 MPN='';edModal((force?'Publish anyway: ':'Publish ')+E.off.name,`<p>This writes your map into the campaign: <b>src/maps/${edEsc(E.off.file)}</b>, revision ${E.off.rev} → ${E.off.rev+1}. It is checked first and the current version is backed up, so you can restore it from VERSIONS.</p>`+
  (force?'<p class=edwarn>The published map changed after your draft began. Publishing now replaces that change with your draft.</p>':'')+
  `<p><label>What did you change? (for the change log)<br><input class=edin id=mpnote maxlength=200 placeholder="e.g. the couch blocks walking, shots fly over it" oninput="MPN=this.value"></label></p><p><small>Nothing goes to GitHub. Afterwards: review with <code>git diff</code>, then commit and push (or ask Claude to).</small></p>`,
  [['Cancel','',()=>0],[force?'PUBLISH ANYWAY':'PUBLISH','go',()=>mpPublish(force)]])}
async function mpPublish(force){const E=ED;if(!E||!E.off)return;edToast('Publishing…');let r;
 try{r=await mpApi('publish',{m:E.off.m,map:cmWrite(E.d),base:E.off.base,note:MPN,force:!!force})}catch(e){r=mpDown(e)}
 if(!ED||ED!==E)return;
 if(r.conflict)return edModal('The map changed after your draft began',`<p>${edEsc(r.message||'')}</p><p>Your draft is still here and saved.</p>`,[['Cancel','',()=>0],['Publish anyway','',()=>mpPublishAsk(1)]]);
 if(!r.ok)return edModal('Not published',`<p>The map was not changed. Fix these and publish again:</p><ul>${(r.errors||[]).slice(0,12).map(x=>'<li>'+edEsc(x)+'</li>').join('')}</ul>`,[['OK','go',()=>0]]);
 try{await msWrite([['del','kv','odraft:'+E.off.m]])}catch(e){}
 E.off.base=r.hash;E.off.rev=r.revision;E.off.draftT=0;E.d.rev=r.revision;E.mark=hTop();
 // the campaign uses it straight away in this visit too (a reload reads it from the file)
 try{BIMF[E.off.m]=Object.assign(cmWrite(E.d),{revision:r.revision})}catch(e){}
 edUI();edModal('Published',`<p><b>${edEsc(E.off.name)}</b> is now revision ${r.revision}: ${edEsc(r.summary||'')}.</p><p>Written to src/maps/${edEsc(r.file)}, the old version backed up (VERSIONS), the change logged in docs/MAP-CHANGES.md and index.html rebuilt.</p>`+
  ((r.warnings||[]).length?`<p>Worth a look (it still works):</p><ul>${r.warnings.slice(0,8).map(x=>'<li>'+edEsc(x)+'</li>').join('')}</ul>`:'')+
  `<p><small>To keep it: <code>git diff</code> to review, then <code>git add -A</code>, <code>git commit -m "…"</code> and <code>git push</code> (or ask Claude to commit it).</small></p>`,[['OK','go',()=>0]])}
async function mpVersions(){const E=ED;let r;try{r=await mpApi('history?m='+E.off.m)}catch(e){r=mpDown(e)}if(!ED||ED!==E)return;
 if(!r.ok)return edModal('Versions',`<p>${edEsc((r.errors||[]).join(' '))}</p>`,[['OK','go',()=>0]]);
 const L=r.list||[];edModal('Versions of '+E.off.name,L.length?`<p>Now: revision ${E.off.rev}. Earlier versions kept on this computer (newest first):</p><div class=mpv>${L.map(v=>`<div class=mpvi><span><b>${edEsc(v.map)}</b> · revision ${v.revision} · replaced ${edEsc(new Date(v.saved).toLocaleString())}</span><button data-a="mp:restore:${edEsc(v.name)}">RESTORE</button></div>`).join('')}</div><p><small>Git keeps every committed version too (git log -- src/maps/${edEsc(E.off.file)}).</small></p>`:'<p>No earlier versions yet: one is kept each time you publish.</p>',[['Close','go',()=>0]])}
function mpRestoreAsk(name){const E=ED;const m_=/^r(\d+)_/.exec(name),rv=m_?m_[1]:'?';
 edModal('Restore '+E.off.name+' to revision '+rv+'?',`<p>This publishes the version you picked as the map's new revision (${E.off.rev+1}). The current version (revision ${E.off.rev}) is backed up first, so you can come back to it.</p>`+(edIsDirty()?'<p class=edwarn>Your unsaved editor changes are dropped (save a draft first if you want them).</p>':''),
  [['Cancel','',()=>0],['RESTORE','go',()=>mpRestore(name)]])}
async function mpRestore(name){const E=ED,m=E.off.m;let r;try{r=await mpApi('restore',{m,name})}catch(e){r=mpDown(e)}if(!ED||ED!==E)return;
 if(!r.ok)return edModal('Not restored',`<ul>${(r.errors||[]).slice(0,10).map(x=>'<li>'+edEsc(x)+'</li>').join('')}</ul>`,[['OK','go',()=>0]]);
 let st;try{st=await mpApi('map?m='+m)}catch(e){st=mpDown(e)}if(!st.ok)return workshop('Restored, but could not reload the map: '+edEsc((st.errors||[]).join(' ')));
 try{BIMF[m]=JSON.parse(st.json)}catch(e){}edTeardown();const d=cmRead(st.json).doc;edOpen(d,'official');ED.off={m,base:st.hash,rev:st.revision,name:E.off.name,file:st.file,draftT:0};edUI();edToast('Restored: now revision '+st.revision)}
