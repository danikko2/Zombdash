//# props/registry.js — props made of data (Prop Studio, docs/prop-format.md) next to the built-in props drawn by code (OB).
//# A prop file ("zombdash-prop") is pixels + a ground box + collision and 2.5D settings. prReg turns one into an ordinary OB entry
//# (and its name, category and 2.5D height), so the map editor's library, collision, the 2.5D view and the Workshop pick it up with
//# no code per prop. Overrides ("zombdash-prop-override") change a built-in prop's settings and, if given, its picture.
//# Sources, all checked by prVal:
//#   official props   src/props/*.json            (built in: PROFF)      ids: lowercase letters, digits, _ (never a built-in name)
//#   official edits   src/props/overrides/*.json  (built in: PROVR)      the built-in prop's own name in "kind"
//#   the player's     this device (IndexedDB kv "props")                  ids start "u_"
//#   a map's own      a map file's "customProps"  (shared maps carry theirs)
const PROFF={{jsondir:props}},PROVR={{jsondir:props/overrides}};
const PRDEF={},PRSRC={},PROV={},OB0={};   // data props by id; where each came from; overrides by kind; built-in entries before an override
let PRMINE=[],PRVER=0,PRLD=0;
const PRLIM={W:256,H:256,PAL:256,NAME:40,FOOT:512,HEIGHT:256,BYTES:400000};
const PRCAT=()=>typeof EDCAT!='undefined'?EDCAT.map(c=>c[0]).filter(c=>c!='all'):['other'];
// ---- the pixels: a palette (index 0 = clear) and run-length pairs [count-1, index] in base64 ----
const PRB64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function prB64e(b){let s='';for(let i=0;i<b.length;i+=3){const n=(b[i]<<16)|((b[i+1]||0)<<8)|(b[i+2]||0);s+=PRB64[n>>18&63]+PRB64[n>>12&63]+(i+1<b.length?PRB64[n>>6&63]:'=')+(i+2<b.length?PRB64[n&63]:'=')}return s}
function prB64d(s){s=String(s).replace(/[^A-Za-z0-9+/]/g,'');const o=[];for(let i=0;i<s.length;i+=4){const n=(PRB64.indexOf(s[i])<<18)|(PRB64.indexOf(s[i+1])<<12)|((PRB64.indexOf(s[i+2])&63)<<6)|(PRB64.indexOf(s[i+3])&63);o.push(n>>16&255);if(i+2<s.length)o.push(n>>8&255);if(i+3<s.length)o.push(n&255)}return o}
// RGBA pixels (Uint8ClampedArray, w×h) → art; more than 255 colours are merged (fewer bits per channel until they fit)
function prArtFrom(px,w,h){const q=(v,b)=>b>=8?v:((v>>(8-b))<<(8-b))+(1<<(7-b));let bits=8,map;
 for(;bits>=3;bits--){map=new Map();for(let i=0;i<w*h;i++){const a=px[i*4+3];if(a<16)continue;const k=q(px[i*4],bits)<<24|q(px[i*4+1],bits)<<16|q(px[i*4+2],bits)<<8|(a>239?255:a);map.set(k>>>0,1);if(map.size>255)break}if(map.size<=255)break}
 const pal=['#00000000'],idx=new Map(),hx=v=>v.toString(16).padStart(2,'0'),run=[];let last=-1,n=0;
 for(let i=0;i<w*h;i++){const a=px[i*4+3];let k=0;if(a>=16){const key=(q(px[i*4],bits)<<24|q(px[i*4+1],bits)<<16|q(px[i*4+2],bits)<<8|(a>239?255:a))>>>0;k=idx.get(key);if(k==null){k=pal.length;idx.set(key,k);pal.push('#'+hx(key>>>24)+hx(key>>16&255)+hx(key>>8&255)+hx(key&255))}}
  if(k===last&&n<256)n++;else{if(n)run.push(n-1,last);last=k;n=1}}if(n)run.push(n-1,last);
 return{w,h,pal,px:prB64e(run)}}
// art → RGBA pixels, or null when it doesn't add up
function prArtPx(art){if(!art||!(art.w>0)||!(art.h>0)||!Array.isArray(art.pal))return null;const P=art.pal.map(c=>{const m=/^#([0-9a-f]{8})$/i.exec(String(c));if(!m)return null;const v=parseInt(m[1],16)>>>0;return[v>>>24,v>>16&255,v>>8&255,v&255]});
 if(P.some(p=>!p))return null;const b=prB64d(art.px||''),N=art.w*art.h,o=new Uint8ClampedArray(N*4);let i=0;
 for(let j=0;j+1<b.length;j+=2){const n=b[j]+1,c=P[b[j+1]];if(!c||i+n>N)return null;for(let k=0;k<n;k++,i++){o[i*4]=c[0];o[i*4+1]=c[1];o[i*4+2]=c[2];o[i*4+3]=c[3]}}return i===N?o:null}
// ---- checking a prop (or an override) from anywhere: only known fields, in range; {ok, def, errors} ----
function prVal(x,o){o=o||{};const E=[],num=(v,a,b,d)=>{v=+v;return Number.isFinite(v)?Math.max(a,Math.min(b,Math.round(v))):d};
 if(!x||typeof x!='object')return{ok:false,errors:['Not a prop.']};
 const ovr=x.format=='zombdash-prop-override';if(x.format!='zombdash-prop'&&!ovr)E.push('Not a Zombdash prop file.');
 if(+x.version>1)E.push('Made by a newer version of the game.');
 const d={format:ovr?'zombdash-prop-override':'zombdash-prop',version:1};
 if(ovr){d.kind=String(x.kind||'');if(!/^[a-z0-9_]{1,40}$/.test(d.kind)||!(OB0[d.kind]||typeof OB!='undefined'&&cmOB(d.kind)&&!PRDEF[d.kind]))E.push('An override must name a built-in prop.')}
 else{d.id=String(x.id||'');if(!/^[a-z0-9_]{2,40}$/.test(d.id))E.push('The id may only have lowercase letters, digits and _ (2 to 40).');
  if(o.player&&!/^u_/.test(d.id))E.push('A player\'s prop id starts with u_.');if(!o.player&&/^u_/.test(d.id))E.push('An official prop id can\'t start with u_.');
  if(OB0[d.id]||(typeof OB!='undefined'&&cmOB(d.id)&&!PRDEF[d.id]))E.push('"'+d.id+'" is a built-in prop\'s name.')}
 if(x.name!=null||!ovr)d.name=String(x.name||'').replace(/[<>]/g,'').trim().slice(0,PRLIM.NAME)||'Prop';
 if(x.category!=null||!ovr){d.category=PRCAT().includes(x.category)?x.category:'other'}
 d.rev=num(x.rev,1,1e6,1);
 if(x.art!=null||!ovr){const a=x.art;if(!a||!(a.w>=1&&a.w<=PRLIM.W&&a.h>=1&&a.h<=PRLIM.H))E.push('The picture must be 1 to '+PRLIM.W+' pixels each way.');
  else if(!Array.isArray(a.pal)||a.pal.length>PRLIM.PAL||String(a.px||'').length>PRLIM.BYTES)E.push('The picture data is too big.');
  else if(!prArtPx(a))E.push('The picture data is damaged.');else d.art={w:a.w|0,h:a.h|0,pal:a.pal.map(String),px:String(a.px)}}
 if(x.outline!=null||!ovr)d.outline=x.outline!==false;
 if(x.foot!=null){const f=x.foot;d.foot={x:num(f.x,-PRLIM.FOOT,PRLIM.FOOT,0),y:num(f.y,-PRLIM.FOOT,PRLIM.FOOT,0),w:num(f.w,1,PRLIM.FOOT,8),h:num(f.h,1,PRLIM.FOOT,8)}}
 if(x.solid!=null||!ovr)d.solid=!!x.solid&&!!d.foot||ovr&&!!x.solid;
 if(x.shots!=null||!ovr)d.shots=x.shots=='over'?'over':'block';
 if(x.height!=null||!ovr)d.height=num(x.height,0,PRLIM.HEIGHT,0);
 if(x.seeThrough!=null&&x.seeThrough!==false){const a=x.seeThrough===true?.35:+x.seeThrough;d.seeThrough=Number.isFinite(a)?Math.round(Math.max(.1,Math.min(.9,a))*100)/100:.35}/* stands over people, fading to this when someone is behind it */
 for(const k of['source','license','author'])if(x[k]!=null)d[k]=String(x[k]).replace(/[<>]/g,'').slice(0,200);
 return E.length?{ok:false,errors:E}:{ok:true,def:d}}
// ---- drawing: the picture (with the game's dark outline) from a cache; the map point is its bottom middle ----
const PRCV=new Map();
function prCanvas(art,outline){const key=art.px+'|'+art.w+'|'+art.h+'|'+art.pal.join()+'|'+!!outline;let c=PRCV.get(key);if(c)return c;
 const p=prArtPx(art);if(!p||typeof document=='undefined')return null;c=document.createElement('canvas');c.width=art.w;c.height=art.h;const q=c.getContext('2d');
 if(outline){const o=new Uint8ClampedArray(p),w=art.w,h=art.h;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(p[(j*w+i)*4+3]==0)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=i+dx,ny=j+dy;if(nx>=0&&ny>=0&&nx<w&&ny<h&&p[(ny*w+nx)*4+3]>0){const k=(j*w+i)*4;o[k]=22;o[k+1]=17;o[k+2]=28;o[k+3]=255;break}}q.putImageData(new ImageData(o,w,h),0,0)}
 else q.putImageData(new ImageData(p,art.w,art.h),0,0);
 if(PRCV.size>600)PRCV.delete(PRCV.keys().next().value);PRCV.set(key,c);return c}
function prDraw(art,outline){return(g,x,y)=>{const c=prCanvas(art,outline);if(c)g.drawImage(c,Math.round(x-art.w/2),Math.round(y-art.h))}}
// the OB fields for a ground box: c = its size (centred, on the ground line) and sh when it sits elsewhere
function prFootOB(e,f,solid,shots){delete e.sh;delete e.ns;if(!f){delete e.c;return e}e.c=[f.w,f.h];if(Math.abs(f.x+f.w/2)>.5||Math.abs(f.y+f.h)>.5)e.sh={t:'r',x:f.x,y:f.y,w:f.w,h:f.h};if(!solid)e.ns=1;e.cf=shots=='over'?2:1;return e}
// ---- registering ----
function prSee(e,a,w){if(a){e.ov=1;e.ova=a;e.ovt=4;e.sw=Math.max(8,Math.round(w*.7));e.swh=6}return e}/* ovt: fade as soon as someone overlaps the picture (the canopies wait 30 px) *//* the game's over-people props (kit-effects.js) */
function prTouch(k){PRVER++;if(typeof EDAS!='undefined')EDAS=null;if(typeof EDTH!='undefined'){delete EDTH['p:'+k]}}
function prReg(def,src){const v=prVal(def,{player:src!='official'});if(!v.ok)return v;const d=v.def;
 const e=prFootOB({w:d.art.w,h:d.art.h,f:prDraw(d.art,d.outline),pr:d},d.foot,d.solid,d.shots);
 prSee(e,d.seeThrough,d.art.w);OB[d.id]=e;PRDEF[d.id]=d;PRSRC[d.id]=src||'mine';if(typeof EDPN!='undefined')EDPN[d.id]=[d.name,d.category];
 if(typeof PVPH!='undefined'){if(d.height>0&&!d.seeThrough)PVPH[d.id]=d.height;else delete PVPH[d.id]}prTouch(d.id);return{ok:true,def:d}}
function prUnreg(id){if(!PRDEF[id])return;delete OB[id];delete PRDEF[id];delete PRSRC[id];if(typeof EDPN!='undefined')delete EDPN[id];if(typeof PVPH!='undefined')delete PVPH[id];prTouch(id)}
// an override of a built-in prop: only the fields it has; the original stays in OB0 (prUnoverride puts it back)
function prOverride(ov){const v=prVal(ov);if(!v.ok)return v;const d=v.def,k=d.kind;if(!OB0[k]){OB0[k]={e:OB[k],n:typeof EDPN!='undefined'?EDPN[k]:null,h:typeof PVPH!='undefined'?PVPH[k]:undefined}}
 const B=OB0[k].e,e=Object.assign({},B);if(d.art){e.w=d.art.w;e.h=d.art.h;e.f=prDraw(d.art,d.outline!==false)}
 if(d.foot)prFootOB(e,d.foot,d.solid!==false,d.shots||(B.cf==2?'over':'block'));else{if(d.solid===false)e.ns=1;if(d.shots)e.cf=d.shots=='over'?2:1}
 if(d.seeThrough)prSee(e,d.seeThrough,e.w);e.prov=d;OB[k]=e;PROV[k]=d;if(typeof EDPN!='undefined'&&(d.name||d.category)){const n0=OB0[k].n||[k,'other'];EDPN[k]=[d.name||n0[0],d.category||n0[1]]}
 if(typeof PVPH!='undefined'&&d.height!=null){if(d.height>0)PVPH[k]=d.height;else delete PVPH[k]}prTouch(k);return{ok:true,def:d}}
function prUnoverride(k){const o=OB0[k];if(!o)return;OB[k]=o.e;if(typeof EDPN!='undefined'&&o.n)EDPN[k]=o.n;if(typeof PVPH!='undefined'){if(o.h!=null)PVPH[k]=o.h;else delete PVPH[k]}delete PROV[k];delete OB0[k];prTouch(k)}
// a prop as an editable def: a data prop as it is; a built-in one drawn into pixels, with its settings (for EDIT OFFICIAL and DUPLICATE)
function prAsDef(k){if(PRDEF[k])return JSON.parse(JSON.stringify(PRDEF[k]));const B=cmOB(k);if(!B||typeof document=='undefined')return null;
 const c=document.createElement('canvas');c.width=B.w;c.height=B.h;const g=c.getContext('2d');try{B.f(g,B.w/2,B.h,0)}catch(e){return null}
 let px;try{px=g.getImageData(0,0,B.w,B.h).data}catch(e){return null}const n=typeof EDPN!='undefined'&&EDPN[k]||[k,'other'];
 return{format:'zombdash-prop',version:1,id:k,name:n[0],category:n[1],rev:1,art:prArtFrom(px,B.w,B.h),outline:false,foot:B.c?(B.sh&&B.sh.t=='r'?{x:B.sh.x,y:B.sh.y,w:B.sh.w,h:B.sh.h}:{x:-B.c[0]/2,y:-B.c[1],w:B.c[0],h:B.c[1]}):undefined,solid:!!B.c&&!B.ns,shots:B.cf==2?'over':'block',height:typeof PVPH!='undefined'&&PVPH[k]||0}}
// ---- the player's props on this device ----
async function prLoadMine(){if(PRLD)return PRMINE;PRLD=1;let r=null;try{r=await msGet('kv','props')}catch(e){}PRMINE=[];
 for(const d of Array.isArray(r&&r.list)?r.list:[]){const v=prReg(d,'mine');if(v.ok)PRMINE.push(v.def)}return PRMINE}
function prSaveMine(){try{return msWrite([['put','kv',{k:'props',list:PRMINE}]])}catch(e){return Promise.reject(e)}}
async function prPutMine(def){await prLoadMine();const v=prReg(def,'mine');if(!v.ok)return v;const i=PRMINE.findIndex(p=>p.id==v.def.id);if(i<0)PRMINE.push(v.def);else PRMINE[i]=v.def;await prSaveMine();return v}
async function prDelMine(id){await prLoadMine();PRMINE=PRMINE.filter(p=>p.id!=id);prUnreg(id);await prSaveMine()}
// ---- maps: the custom props a map uses travel in it ----
function prMapProps(d){const used=new Set((d.obj||[]).filter(o=>!o.dc&&!o.fx&&!o.veh).map(o=>o.k));return[...used].filter(k=>PRDEF[k]&&PRSRC[k]!='official').map(k=>PRDEF[k])}
function prRegMap(list){const out=[];if(!Array.isArray(list))return out;for(const x of list.slice(0,200)){const v=prVal(x,{player:true});if(!v.ok)continue;
 const cur=PRDEF[v.def.id];if(!cur||PRSRC[v.def.id]=='map'&&cur.rev<v.def.rev)prReg(v.def,'map');out.push(v.def)}return out}
// a new player prop id: u_ + 6 random letters/digits + a short name
function prNewId(name){const r=Math.random().toString(36).slice(2,8).padEnd(6,'0'),s=String(name||'prop').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,20)||'prop';return'u_'+r+'_'+s}
// ---- at load: the official props and edits ----
for(const d of PROFF)prReg(d,'official');for(const o of PROVR)prOverride(o);

// the player's props load from this device as soon as storage is there (the map editor and maps find them by then)
if(typeof msGet=='function')setTimeout(()=>{prLoadMine().catch(()=>{})},0);
