//# ui/roster.js — The survivor roster: who shows and who can be played in Campaign and in Free Play, portraits, tiles
// ---------- the survivor roster ----------
// One roster for every survivor screen (the picker, the Survivors tab, the Free Play setup, the split-screen lobby):
//  - the ten starting survivors (RSTART in data/tables.js) come first. They are free from the start in both modes, and
//    they are all Campaign shows. One that isn't in the game yet (no ci) is a "coming soon" slot nobody can pick.
//  - every other survivor in CH follows, in CH order. They are recruited by beating their boss in the campaign
//    (A.un, as before) and are playable in Free Play only. Until then they are a dark silhouette with a question mark:
//    no name, look, gun or stats.
// A new survivor needs nothing here: add it to CH (and to RSTART if it is a starter).
// Portraits: src/assets/portraits/<name>.png, where <name> is the survivor's name in small letters and nothing else
// (rsId: 'The Mayor' → themayor). tools/gen/portraits/make.js makes them from the owner's art. A survivor without one
// shows its old sprite in a frame like the portraits' own, so every tile has the same shape.
const PORT={{assetdir:portraits}};
// ----- the order of the screens (the director, Dec 13) -----
// Free Play: the survivor first, then the map screen (ui/setup.js). Every way into Free Play goes through fpGo.
function fpGo(){setGM('f');RSV=null;HUBX=null;sfx('click');survs()}
// Campaign: a new account's first run asks who to play as. New accounts start with S.ac.csel 0 (ui/core-ui.js, the
// profile maker); it becomes 1 once they pick. An account from before this (no csel at all) is never asked (the
// director). After that the campaign map's CHANGE (Y) opens the same picker. True when it opened the picker.
function cAsk(){return!!(S.ac&&!S.ac.g&&S.ac.csel===0)}
function cFirst(){if(GMD!='c'||!cAsk())return false;RSV=null;HUBX=null;survs();return true}
let RSV=null;   // the coming-soon slot being looked at in the picker (its place in the roster), or null
function rsId(n){return String(n||'').toLowerCase().replace(/[^a-z0-9]/g,'')}
// the roster, in menu order: {n name, id, ci (null: coming soon), st (1: a starting survivor)}
function rsAll(){const st=RSTART.map(e=>{const ci=e.ci!=null&&CH[e.ci]?e.ci:null,n=ci!=null?CH[ci].n:e.n;return{n,id:rsId(n),ci,st:1}}),used=new Set(st.map(e=>e.ci));
return st.concat(CH.map((c,i)=>used.has(i)?null:{n:c.n,id:rsId(c.n),ci:i,st:0}).filter(Boolean))}
function rsOf(ci){return rsAll().find(e=>e.ci===ci)||null}
function rsStart(ci){return ci!=null&&RSTART.some(e=>e.ci===ci&&CH[ci])}
// account A has this survivor: a starter, or recruited (what Free Play goes by, and what may be shown)
function rsHas(A,ci){return ci!=null&&!!CH[ci]&&(rsStart(ci)||((A&&A.un)||[]).includes(ci))}
// account A may play survivor ci in game type g ('c' campaign: starters only; anything else: starters and recruits)
function rsCan(A,ci,g){return ci!=null&&!!CH[ci]&&(rsStart(ci)||((g||GMD)!='c'&&((A&&A.un)||[]).includes(ci)))}
// the roster entries a game type shows (campaign: the starters; soon: 0 leaves the coming-soon slots out)
function rsShow(g,soon,all){return(all||rsAll()).filter(e=>((g||GMD)!='c'||e.st)&&(soon!==0||e.ci!=null))}
// the survivors A can play in g, in roster order; and ci if A can play it there, else the first one they can
function rsList(A,g){return rsAll().filter(e=>rsCan(A,e.ci,g)).map(e=>e.ci)}
function rsFix(A,g,ci){if(rsCan(A,ci,g))return ci;const l=rsList(A,g);return l.length?l[0]:0}
// picking a survivor: remembered per game type (S.sg), so Free Play's pick comes back after a campaign run as a starter
function rsPick(ci,g){g=g||GMD;if(!rsCan(S.ac,ci,g))return false;sel=ci;if(g=='c'&&S.ac)S.ac.csel=1;S.sg=S.sg||{};S.sg[g=='c'?'c':'f']=ci;if(rsStart(ci)&&S.sg.c==null)S.sg.c=ci;return true}
// after the game type changes (setGM): the survivor last picked for it if they can still play there, else one who can
function rsMode(){try{const A=S.ac,k=GMD=='c'?'c':'f',m=S.sg&&S.sg[k];sel=rsCan(A,m,GMD)?m:rsFix(A,GMD,sel);if(SV!=null&&!rsShow(GMD).some(e=>e.ci===SV))SV=sel;RSV=null}catch(e){}}
// ----- pictures -----
// the portraits as CSS classes (.pt-<id>; .rp.pt-<id> so they beat .rp's black background wherever the styles sit), written once: a tile is redrawn on every click, and a class costs nothing then
let RSCSS=0;
function rsCss(){if(RSCSS)return;RSCSS=1;try{const st=document.createElement('style');st.id='rscss';st.textContent=Object.keys(PORT).map(k=>`.rp.pt-${k}{background-image:url(${PORT[k]})}`).join('\n');(document.head||document.body).appendChild(st)}catch(e){}}
const RSBUST='<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="33" r="19"/><path d="M12 104C12 70 28 58 50 58s38 12 38 46z"/></svg>';
const rsFs=n=>`--fs:${Math.min(9.5,Math.round(820/Math.max(4,n.length))/10)}cqw`;
// what a roster entry looks like to account A: 'soon', 'lock' (not recruited: nothing about them shows) or 'open'
function rsKind(e,A){return e.ci==null?'soon':rsHas(A,e.ci)?'open':'lock'}
// its picture: the new portrait, the old sprite in a matching frame, a locked silhouette, or a coming-soon slot
function rsPic(e,A,cls,v){rsCss();const k=rsKind(e,A),c=cls?' '+cls:'';
if(k=='soon')return `<i class="rp rps${c}"><i class=rpf>${RSBUST}<b style="${rsFs(e.n)}">${edEsc(e.n.toUpperCase())}</b></i></i>`;
if(k=='lock')return `<i class="rp rpl${c}"><i class=rpf>${RSBUST}<em>?</em><b style="${rsFs('???')}">???</b></i></i>`;
if(PORT[e.id])return `<i class="rp rpn pt-${e.id}${c}"></i>`;
return `<i class="rp rpo${c}"><i class=rpf><canvas class=nch data-ch=${e.ci} data-v=${v||(typeof slOn=='function'&&slOn(A,e.ci)?9:0)}></canvas><b style="${rsFs(e.n)}">${edEsc(e.n.toUpperCase())}</b></i></i>`}
// a survivor who came after the old sprite sheet (render/sprites.js lends them Dave's old art) is painted into a menu's picture (canvas data-ch) as they look in the game, once their atlas has loaded
function chNew(cv,i){if(!i||!CH[i]||PS[i]!==PS[0]||typeof crPic!='function')return 0;try{const g=cv.getContext('2d'),p={ci:i,v:+cv.dataset.v||0,x:0,y:0,a:1.15,cur:CH[i].w||0,mv:0,fk:0,rl:0,inv:0,ng:1};cv.width=44;cv.height=54;if(!crOn(p)){const n=(cv._t||0)+1;if(n<60){cv._t=n;setTimeout(()=>{if(cv.isConnected!==false)chNew(cv,i)},120)}return 1}
 const c=crPic(p).c.cv;g.imageSmoothingEnabled=false;if(c)g.drawImage(c,CRAX-22,CRAY-52,44,54,0,0,44,54);slh(cv,g)}catch(e){}return 1}
function rsPicOf(ci,A,cls,v){return rsPic(rsOf(ci)||{n:(CH[ci]||CH[0]).n,id:'',ci,st:0},A,cls,v)}
// a tile for a grid. o: {i place in the roster, on, js (onclick), sub (the line under the picture, for an open one)}
function rsTile(e,A,o){const k=rsKind(e,A);
return `<button data-q=1 class="rst k-${k}${o.on?' on':''}" onclick="${o.js}" aria-label="${k=='lock'?'Locked survivor':edEsc(e.n)+(k=='soon'?', coming soon':'')}">${rsPic(e,A)}<small>${k=='lock'?'locked':k=='soon'?'soon':o.sub||''}</small></button>`}
// the grids of a survivor screen: the starters, then (outside Campaign) the recruits under their own heading.
// o: {g game type, cols, soon, flat (1: one grid, no headings), on(e,i), js(e,i), sub(e,i)}; i is the entry's place in rsAll()
function rsGrid(A,o){const all=rsAll(),L=rsShow(o.g,o.soon,all),t=e=>rsTile(e,A,{on:o.on(e,all.indexOf(e)),js:o.js(e,all.indexOf(e)),sub:o.sub&&rsKind(e,A)=='open'?o.sub(e,all.indexOf(e)):''}),st=L.filter(e=>e.st),un=L.filter(e=>!e.st),got=un.filter(e=>rsHas(A,e.ci)).length;
if(o.flat)return `<div class=rsg style="--rc:${o.cols||5}">${L.map(t).join('')}</div>`;
return `${un.length?`<span class="cwk rsh">STARTING SURVIVORS · ${st.length}</span>`:''}<div class=rsg style="--rc:${o.cols||5}">${st.map(t).join('')}</div>${un.length?`<span class="cwk rsh">RECRUITS · ${got} OF ${un.length}<small>beat a survivor boss in the campaign to recruit them</small></span><div class=rsg style="--rc:${o.cols||5}">${un.map(t).join('')}</div>`:''}`}
// where a locked survivor is found, without saying who they are
function rsWhere(ci){const m=typeof UNM!='undefined'?UNM[ci]:null;return m!=null&&MP[m]?MP[m].n:null}
