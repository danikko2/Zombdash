//# dev/git-push.js — DEVELOPER ONLY (@dev in modules.txt: left out of public builds). PUSH TO GITHUB for the developer tools, with the
//# local helper (tools/dev.js → tools/lib/git-push.js). Shows the changed files and what is newer on GitHub, takes a commit message,
//# asks once more, then commits and pushes to main; the helper undoes its commit if anything fails. Without the helper nothing shows.
//#   gpOpen({title, warn})  → the panel (any developer tool can open it: the Workshop's developer section, the official map editor)
// It is its own overlay (#gpx), so it works over any screen; keys typed in it don't reach the game.
let GPS=null;
function gpBox(html){let d=document.getElementById('gpx');if(!d){d=document.createElement('div');d.id='gpx';for(const k of['keydown','keyup','keypress'])d.addEventListener(k,e=>{e.stopPropagation();if(k=='keydown'&&e.key=='Escape')gpClose()});document.body.appendChild(d)}
 d.innerHTML=`<div class=gpb role=dialog aria-modal=true>${html}</div>`;return d}
function gpClose(){const d=document.getElementById('gpx');if(d){if(d.remove)d.remove();else if(d.parentNode)d.parentNode.removeChild(d)}GPS=null}
const gpE=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const gpSt=st=>({M:'changed',A:'new','??':'new',D:'removed',R:'renamed'})[st]||st;
async function gpOpen(o){if(typeof mpOn!='function'||!mpOn())return;o=o||{};GPS={o};
 gpBox(`<h3>${gpE(o.title||'Push to GitHub')}</h3><p>Checking what changed here and what's new on GitHub…</p>`);
 let s;try{s=await mpApi('git/status')}catch(e){s=mpDown(e)}if(!GPS)return;GPS.s=s;gpShow()}
function gpShow(err){const{o,s}=GPS,F=s.files||[],can=s.ok&&(F.length||s.ahead);
 const files=F.length?`<div class=gpf>${F.slice(0,40).map(f=>`<div><i>${gpE(gpSt(f.st))}</i>${gpE(f.path)}</div>`).join('')}${F.length>40?`<div>…and ${F.length-40} more</div>`:''}</div>`:'<p>No changed files.</p>';
 gpBox(`<h3>${gpE(o.title||'Push to GitHub')}</h3>`+
  (s.problems&&s.problems.length?`<div class=gpw>${s.problems.map(p=>'<p>'+gpE(p)+'</p>').join('')}</div>`:'')+
  (s.branch?`<p>Branch <b>${gpE(s.branch)}</b> · ${F.length} changed file${F.length==1?'':'s'}${s.ahead?` · ${s.ahead} earlier commit${s.ahead>1?'s':''} of yours not on GitHub yet`:''}</p>`:'')+files+
  (s.behind?`<p class=gpn>GitHub has ${s.behind} newer change${s.behind>1?'s':''}. They are combined with yours before pushing.${(s.both||[]).length?` Also changed there: <b>${s.both.map(gpE).join(', ')}</b>. If those changes overlap yours, nothing is pushed and your files stay as they are.`:''}</p>`:'')+
  (o.warn?`<p class=gpn>${gpE(o.warn)}</p>`:'')+(err?`<div class=gpw>${err}</div>`:'')+
  (can?`<label class=gpl>Commit message<input id=gpm maxlength=120 placeholder="e.g. Dave's House: couch lets shots over it" value="${gpE(GPS.msg||'')}" oninput="GPS.msg=this.value"></label>`:'')+
  `<div class=gpr><button onclick="gpClose()">${can?'CANCEL':'CLOSE'}</button>`+(!F.length&&!s.ahead&&s.ok&&s.behind?`<button class=go onclick="gpUpdate()">GET LATEST</button>`:'')+(can?`<button class=go onclick="gpReview()">REVIEW AND PUSH…</button>`:'')+`</div>`);
 const m=document.getElementById('gpm');if(m&&m.focus)m.focus()}
function gpReview(){const m=String(GPS.msg||'').trim();if(m.length<3)return gpShow('<p>Write a short commit message: what you changed.</p>');const s=GPS.s,n=(s.files||[]).length;
 gpBox(`<h3>Push to GitHub?</h3><p>This commits <b>${n} file${n==1?'':'s'}</b>${s.ahead?` (and ${s.ahead} earlier commit${s.ahead>1?'s':''})`:''} to <b>main</b> as</p><p class=gpq>“${gpE(m)}”</p><p>and pushes ${s.behind?'them, combined with GitHub\'s newer changes, ':'them '}to GitHub, where the website and everyone pulling get them. It can't be undone from here (Claude can revert it).</p>
 <div class=gpr><button onclick="gpShow()">BACK</button><button class=go onclick="gpPush()">PUSH TO GITHUB</button></div>`)}
async function gpPush(){const s=GPS.s;gpBox('<h3>Pushing…</h3><p>Committing, combining with GitHub and pushing. This can take a minute.</p>');let r;
 try{r=await mpApi('git/push',{message:GPS.msg,key:s.key,confirm:true})}catch(e){r=mpDown(e)}if(!GPS)return;
 if(r.ok)return gpBox(`<h3>Pushed</h3><p><b>${gpE(r.commit||'')}</b> is on GitHub's main${r.blueprints?' (and blueprints)':''}: ${(r.files||[]).length} file${(r.files||[]).length==1?'':'s'}${r.combined?`, combined with ${r.combined} newer change${r.combined>1?'s':''}`:''}.</p><p>The website updates in a minute or two. Claude updates the main artifact next time it works on the game.</p><div class=gpr><button class=go onclick="gpClose();${r.combined?'location.reload()':''}">${r.combined?'OK (RELOAD)':'OK'}</button></div>`);
 if(r.stale){let s2;try{s2=await mpApi('git/status')}catch(e){s2=mpDown(e)}GPS.s=s2;return gpShow('<p>'+gpE((r.errors||[]).join(' '))+'</p>')}
 gpBox(`<h3>Not pushed</h3><div class=gpw>${(r.errors||['Unknown problem.']).map(x=>'<p>'+gpE(x)+'</p>').join('')}</div><p>${r.rolledBack?'The commit was undone: your files are exactly as they were.':'Nothing was committed: your files are as they were.'}</p><div class=gpr><button class=go onclick="gpClose()">OK</button></div>`)}
async function gpUpdate(){gpBox('<h3>Getting the latest…</h3>');let r;try{r=await mpApi('git/update',{key:GPS.s.key,confirm:true})}catch(e){r=mpDown(e)}if(!GPS)return;
 if(r.ok){gpBox(`<h3>Up to date</h3><p>${r.updated?`Got ${r.updated} newer change${r.updated>1?'s':''} from GitHub. Reload to play them.`:'Nothing new.'}</p><div class=gpr><button class=go onclick="${r.updated?'location.reload()':'gpClose()'}">${r.updated?'RELOAD':'OK'}</button></div>`);return}
 gpBox(`<h3>Not updated</h3><div class=gpw>${(r.errors||[]).map(x=>'<p>'+gpE(x)+'</p>').join('')}</div><div class=gpr><button class=go onclick="gpClose()">OK</button></div>`)}
