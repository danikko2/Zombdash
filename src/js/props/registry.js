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
const PRLIM={W:256,H:256,PAL:256,NAME:40,FOOT:512,HEIGHT:256,BYTES:400000,FR:15};
// bullets: stop, fly over (low things), pass through (fences, cloth, leaves) or by height (over when lower than PRBH, how high bullets fly);
// lamps flicker the lighting's ways (world/kit-lighting.js); people: walk over it (none), hidden behind it, or it hangs over them
const PRSHOT=['block','over','through','auto'],PRFLK=['','flk','fire','glow','blink','flare','fault'],PROCC=['none','behind','over'],PRBH=20,PRLT=8;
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
 if(x.foot!=null){const f=x.foot;
  // a polygon ground box: pts (whole pixels from the anchor, 3 to CMPOLYMAX); x,y,w,h are kept as the box round it (older games use that)
  if(f.pts!=null){const P=Array.isArray(f.pts)?f.pts:[];if(P.length<3||P.length>CMPOLYMAX||!P.every(q=>Array.isArray(q)&&q.length==2&&Number.isFinite(+q[0])&&Number.isFinite(+q[1])))E.push('A polygon ground box needs 3 to '+CMPOLYMAX+' points.');
   else{const Q=P.map(q=>[num(q[0],-PRLIM.FOOT,PRLIM.FOOT,0),num(q[1],-PRLIM.FOOT,PRLIM.FOOT,0)]);if(cmPolyArea(Q)<1)E.push('The polygon ground box has no room inside: its points are all in a line.');else{const b=cmPolyBB(Q);d.foot={x:b.x0,y:b.y0,w:Math.max(1,b.x1-b.x0),h:Math.max(1,b.y1-b.y0),pts:Q}}}}
  else d.foot={x:num(f.x,-PRLIM.FOOT,PRLIM.FOOT,0),y:num(f.y,-PRLIM.FOOT,PRLIM.FOOT,0),w:num(f.w,1,PRLIM.FOOT,8),h:num(f.h,1,PRLIM.FOOT,8)}}
 if(x.solid!=null||!ovr)d.solid=!!x.solid&&!!d.foot||ovr&&!!x.solid;
 if(x.shots!=null||!ovr)d.shots=PRSHOT.includes(x.shots)?x.shots:'block';
 if(x.height!=null||!ovr)d.height=num(x.height,0,PRLIM.HEIGHT,0);
 const fl=(v,a,b,dd)=>{v=+v;return Number.isFinite(v)?Math.round(Math.max(a,Math.min(b,v))*100)/100:dd};
 // the 2.5D shape: 'stack' (its picture stacked up to its height) or 'box' (the picture's rows above split are its top, the rest its front; depth deep)
 if(x.model!=null||!ovr){d.model=x.model=='box'?'box':'stack';if(d.model=='box'){d.split=num(x.split,1,PRLIM.H,1);d.depth=num(x.depth,1,PRLIM.FOOT,10)}}
 // people and it: occlude 'none' (they walk over it), 'behind' (it hides them when they're behind it), 'over' (it hangs over them); fade: how much of it
 // still shows over them. seeThrough is Phase 1's name for occlude 'over'
 let oc=x.occlude;if(oc==null&&x.seeThrough!=null&&x.seeThrough!==false)oc='over';
 if(oc!=null||!ovr)d.occlude=PROCC.includes(oc)?oc:'none';
 if(d.occlude&&d.occlude!='none'){const a=x.fade!=null?x.fade:x.seeThrough;d.fade=fl(a===true||a==null?(d.occlude=='over'?.35:.55):a,.1,.9,.35)}
 if(x.alpha!=null&&+x.alpha<.995)d.alpha=fl(x.alpha,.1,1,1);
 // a shadow on the ground, the characters' way: len × the light's length; dir (degrees, 0 = right, 90 = down) instead of the map's light
 if(x.shadow!=null||!ovr){const s=x.shadow;if(s===true||s&&typeof s=='object'){d.shadow={len:fl(s.len,.1,3,1)};if(s.dir!=null&&s.dir!==''&&Number.isFinite(+s.dir))d.shadow.dir=num(s.dir,0,359,0)}else if(ovr)d.shadow=false}
 // lamps: where (from the anchor), how far, colour, strength, flicker; beam = half its width in degrees (aim 0 = down, 90 = left, 180 = up)
 if(x.lights!=null){const L=Array.isArray(x.lights)?x.lights.slice(0,PRLT):[];d.lights=L.filter(l=>l&&typeof l=='object').map(l=>{const o_={x:num(l.x,-PRLIM.FOOT,PRLIM.FOOT,0),y:num(l.y,-PRLIM.FOOT,PRLIM.FOOT,0),r:num(l.r,8,400,80),color:/^#[0-9a-f]{6}$/i.test(l.color)?String(l.color).toLowerCase():'#ffe2a8',strength:fl(l.strength,.1,1.5,1)};
  if(l.flicker&&PRFLK.includes(l.flicker))o_.flicker=l.flicker;if(+l.beam>0){o_.beam=num(l.beam,1,180,30);o_.aim=num(l.aim,-360,360,0)}return o_});if(!d.lights.length&&!ovr)delete d.lights}
 // more pictures the same size (frames 1, 2…: animation, damage looks)
 if(Array.isArray(x.frames)&&d.art){const F=[];for(const a of x.frames.slice(0,PRLIM.FR)){if(!a||a.w!=d.art.w||a.h!=d.art.h||!Array.isArray(a.pal)||a.pal.length>PRLIM.PAL||String(a.px||'').length>PRLIM.BYTES||!prArtPx(a)){E.push('A frame of the picture is damaged or not the same size.');break}F.push({w:a.w|0,h:a.h|0,pal:a.pal.map(String),px:String(a.px)})}if(F.length)d.frames=F}
 const nf=1+(d.frames?d.frames.length:0),fi=v=>v==null||v===''||!(+v>=0&&+v<nf)?null:+v|0;
 // animation: the frames it plays (seq, frame numbers from 0) and how fast (fps)
 if(x.anim&&typeof x.anim=='object'&&nf>1){const q=(Array.isArray(x.anim.seq)?x.anim.seq:[]).map(fi).filter(v=>v!=null).slice(0,32);d.anim={fps:num(x.anim.fps,1,30,6)};if(q.length>1)d.anim.seq=q}
 // breakable: hp; the frames it shows when damaged (half its hp gone) and broken (none: it's gone); rubble keeps blocking; its sound
 if(x.damage&&typeof x.damage=='object'){const g=x.damage;d.damage={hp:num(g.hp,1,2000,40),sound:['wood','clank','hit'].includes(g.sound)?g.sound:'wood'};const a=fi(g.damaged),b=fi(g.broken);if(a!=null)d.damage.damaged=a;if(b!=null)d.damage.broken=b;if(g.rubble)d.damage.rubble=true}
 // colour variants (the map editor's colour choice): each changes colours of the picture, keeping their shading (prRecolor)
 if(Array.isArray(x.variants)){const V=[];for(const v of x.variants.slice(0,8)){if(!v||typeof v!='object')continue;const S_=(Array.isArray(v.swaps)?v.swaps:[]).filter(s=>s&&/^#[0-9a-f]{6}$/i.test(s.from)&&/^#[0-9a-f]{6}$/i.test(s.to)).slice(0,4).map(s=>({from:s.from.toLowerCase(),to:s.to.toLowerCase()}));
  if(S_.length)V.push({name:String(v.name||'Colour').replace(/[<>]/g,'').trim().slice(0,24)||'Colour',swaps:S_})}if(V.length)d.variants=V}
 // built from parts (props/parts.js): the parts are kept so the Studio can change them; the picture is still the art
 if(Array.isArray(x.parts)&&typeof ppVal=='function'){const P=x.parts.slice(0,PPLIM.N).map(ppVal).filter(Boolean);if(P.length)d.parts=P}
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
function prFootOB(e,f,solid,flag){delete e.sh;delete e.ns;if(!f){delete e.c;return e}e.c=[f.w,f.h];if(f.pts)e.sh={t:'p',pts:f.pts.map(q=>[q[0],q[1]])};/* a polygon ground box: the map's polygon shape (cmShapeBoxes) */else if(Math.abs(f.x+f.w/2)>.5||Math.abs(f.y+f.h)>.5)e.sh={t:'r',x:f.x,y:f.y,w:f.w,h:f.h};if(!solid)e.ns=1;e.cf=flag;return e}
// the collision flag for bullets (2: they pass, as everything that shoots or looks reads it; 1: they stop); 'auto' goes by its height
function prShotFlag(d,h){const s=d.shots;if(d.damage)return 1;/* bullets have to hit what they can break */if(s=='over'||s=='through')return 2;if(s=='auto')return(d.height>0?d.height:h||(d.art?d.art.h:99))<PRBH?2:1;return 1}
// ---- registering ----
function prSee(e,a,w){if(a){e.ov=1;e.ova=a;e.ovt=4;e.sw=Math.max(8,Math.round(w*.7));e.swh=6}return e}/* ovt: fade as soon as someone overlaps the picture (the canopies wait 30 px) *//* the game's over-people props (kit-effects.js) */
// the Phase 2 settings onto an OB entry (a copy; for an override only the fields it has): people and it, opacity, shadow, lamps
function prApply(e,d){
 if(d.occlude!=null){delete e.ov;delete e.ova;delete e.ovt;delete e.occ;if(d.occlude=='over')prSee(e,d.fade,e.w);else if(d.occlude=='behind'){e.occ=1;e.ova=d.fade}}
 if(d.alpha){const f=e.f,a=d.alpha;e.f=(g,...r)=>{const a0=g.globalAlpha;g.globalAlpha=a0*a;try{f(g,...r)}finally{g.globalAlpha=a0}}}
 if(d.shadow!=null){if(d.shadow)e.shd=d.shadow;else delete e.shd}
 if(d.lights!=null){if(d.lights.length)e.lt=d.lights.map(l=>{const h={dx:l.x,dy:l.y,r:l.r,c:l.color,i:l.strength};if(l.flicker)h.f=l.flicker;if(l.beam){h.w=l.beam;h.a=l.aim||0}return h});else delete e.lt}
 return e}
// the 2.5D tables (world/perspective*.js): PVPH its height (anything that stands up), PVMB/PVMK a box with a top and a front
function prPV(k,d,ovr){if(typeof PVPH=='undefined')return;const box=typeof PVMB!='undefined'&&typeof PVMK!='undefined';
 if(!ovr){const up=d.height>0&&d.occlude!='over'&&!d.anim&&!d.damage;if(up)PVPH[k]=d.height;else delete PVPH[k];
  if(box){if(up&&d.model=='box'){const t=prRows(d.art);PVMB[k]=[Math.max(t[0]+1,Math.min(t[1],d.split)),d.depth,d.height,(d.foot?d.foot.y+d.foot.h:0)-d.depth];PVMK.add(k)}else{delete PVMB[k];PVMK.delete(k)}}return}
 if(d.damage){delete PVPH[k];if(box){delete PVMB[k];PVMK.delete(k)}return}
 if(d.height!=null){if(d.height>0)PVPH[k]=d.height;else delete PVPH[k]}
 if(box&&d.model!=null){if(d.model=='box'){const o=PVMB[k];PVMB[k]=[d.split,d.depth,d.height!=null&&d.height>0?d.height:o?o[2]:PVPH[k]||30];PVMK.add(k)}else{delete PVMB[k];PVMK.delete(k)}}
 else if(box&&PVMB[k]&&d.height>0)PVMB[k]=[PVMB[k][0],PVMB[k][1],d.height]}
// the first and last rows of a picture with something in them
function prRows(art){const p=prArtPx(art);let a=-1,b=-1;if(p)for(let j=0;j<art.h;j++){let any=0;for(let i=0;i<art.w;i++)if(p[(j*art.w+i)*4+3]>=170){any=1;break}if(any){if(a<0)a=j;b=j}}return a<0?[0,art.h-1]:[a,b]}
// ---- the shadow a prop casts, painted on the ground with the map (cmPaint): its silhouette laid flat from its feet away from the light, as the
// characters' shadows are (render/shadows.js: CST how long and dark at each time of day, CSU the way they fall, CSD straight down under a roof) ----
const PRSIL=new WeakMap();
function prSil(B){if(PRSIL.has(B))return PRSIL.get(B);let c=null;try{if(typeof document!='undefined'&&document.createElement){const s=document.createElement('canvas');s.width=B.w;s.height=B.h;const q=s.getContext('2d');
 if(q&&q.fillRect){B.f(q,B.w/2,B.h,.5);q.globalCompositeOperation='source-in';q.fillStyle='#0a0710';q.fillRect(0,0,B.w,B.h);c=s}}}catch(e){c=null}PRSIL.set(B,c);return c}
function prShadowAt(o,d,B0){const B=B0||cmOB(o.k);if(!B||!B.shd)return null;const t=d&&d.lt&&+d.lt.a>0?d.lt.t:'day',S=typeof CST!='undefined'&&CST[t]||{L:.75,a:.46};
 const roof=(d&&d.feats||[]).some(f=>f.f=='roof'&&o.x>=f.x&&o.x<=f.x+f.w&&o.y>=f.y&&o.y<=f.y+f.h)||!!(d&&d.rt&&typeof csIn=='function'&&csIn(o.x,o.y)),down=!!(S.dn||roof);
 let u=down?(typeof CSD!='undefined'?CSD:[.18,.98]):(typeof CSU!='undefined'?CSU:[.9,.43]);if(!down&&B.shd.dir!=null){const a=B.shd.dir*Math.PI/180;u=[Math.cos(a),Math.sin(a)]}
 const H=o.hh||(typeof PVPH!='undefined'&&PVPH[o.k])||B.h;return{B,u,L:(down?.3:S.L)*(B.shd.len||1)*H/B.h,a:down?.42:S.a}}
function prShadow(g,o,d,B0){if(!o||o.veh||o.dc||o.fx)return;const s=prShadowAt(o,d,B0);if(!s||s.B.dyn&&!(d&&d.rt))return;const B=s.B,c=prSil(B);if(!c)return;
 g.save();try{g.translate(o.x,o.y);g.transform(1,0,-s.L*s.u[0],-s.L*s.u[1],0,0);if(o.r)g.rotate(o.r*Math.PI/180);g.globalAlpha=s.a*(o.op!=null?+o.op:1);g.drawImage(c,-B.w/2,-B.h)}finally{g.restore()}}
function prTouch(k){PRVER++;if(typeof EDAS!='undefined')EDAS=null;if(typeof EDTH!='undefined'){delete EDTH['p:'+k]}}
// ---- colour variants: a palette's colours near "from" take on "to"'s hue, keeping their own light and shade ----
function prHSL(h){const n=parseInt(h.slice(1,7),16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,dd=mx-mn;let H=0,S_=0;
 if(dd){S_=l>.5?dd/(2-mx-mn):dd/(mx+mn);H=mx==r?((g-b)/dd+(g<b?6:0)):mx==g?(b-r)/dd+2:(r-g)/dd+4;H*=60}return[H,S_,l]}
function prRGBh(H,S_,l){H=((H%360)+360)%360;const c=(1-Math.abs(2*l-1))*S_,x=c*(1-Math.abs(H/60%2-1)),m=l-c/2,[r,g,b]=H<60?[c,x,0]:H<120?[x,c,0]:H<180?[0,c,x]:H<240?[0,x,c]:H<300?[x,0,c]:[c,0,x];
 return'#'+[r,g,b].map(v=>Math.round(Math.max(0,Math.min(1,v+m))*255).toString(16).padStart(2,'0')).join('')}
function prNear(P,F){const dh=Math.abs(((P[0]-F[0])%360+540)%360-180);return F[1]<.15?P[1]<.2&&Math.abs(P[2]-F[2])<.32:P[1]>.1&&dh<24&&Math.abs(P[2]-F[2])<.45}
function prRecolor(art,swaps){if(!swaps||!swaps.length)return art;const S_=swaps.map(s=>[prHSL(s.from),prHSL(s.to)]);
 return Object.assign({},art,{pal:art.pal.map((c,i)=>{if(!i||c.length<9)return c;const P=prHSL(c);for(const[F,T]of S_)if(prNear(P,F)){const s=F[1]>.05?Math.min(1,P[1]*T[1]/F[1]):T[1];return prRGBh(T[0]+(F[1]<.15?0:P[0]-F[0]),s,Math.max(.03,Math.min(.97,P[2]+T[2]-F[2])))+c.slice(7)}return c})})}
// a picture's main colour (its commonest solid one)
function prMain(art){const p=prArtPx(art),n=new Map();let best='#888888',bn=0;if(p)for(let k=0;k<p.length;k+=4){if(p[k+3]<200)continue;const h='#'+[0,1,2].map(q=>p[k+q].toString(16).padStart(2,'0')).join(''),c=(n.get(h)||0)+1;n.set(h,c);if(c>bn){bn=c;best=h}}return best}
// ---- frames: animation (anim) and damage looks; such a prop is drawn every frame (dyn) instead of painted into the map ----
// the per-run state of breakable props (a new map, a new run: HS is new) and what bullets do to them (game/update.js calls prHit)
const PRHP=new WeakMap();
function prSt(o){if(typeof HS=='undefined'||!HS)return null;let M=PRHP.get(HS);if(!M){M=new Map();PRHP.set(HS,M)}let s=M.get(o);if(!s){const B=cmOB(o.k);s={hp:B&&B.dmg?B.dmg.hp:1,br:0};M.set(o,s)}return s}
function prHit(o,b){const B=cmOB(o.k);if(!B||!B.dmg)return;const s=prSt(o);if(!s||s.br)return;const dm=Math.max(1,+(b&&b.d)||1);s.hp-=dm;s.t=performance.now()/1000;
 const c=B.dmc||'#9a6238';if(typeof pt!='undefined')for(let i=0;i<4;i++)pt.push({x:b.x,y:b.y,vx:(Math.random()-.5)*120-(b.vx||0)*.05,vy:(Math.random()-.5)*120-(b.vy||0)*.05,l:.35,c});
 if(typeof sfx=='function')try{sfx(B.dmg.sound||'wood',o.x,o.y)}catch(e){}if(s.hp<=0)prBreak(o,B,s)}
function prBreak(o,B,s){s.br=1;s.hp=0;const c=B.dmc||'#9a6238';if(!B.dmg.rubble&&typeof WL!='undefined'){WL=WL.filter(w=>w.po!==o)}
 if(typeof pt!='undefined')for(let i=0;i<16;i++){const a=Math.random()*6.283,v=40+Math.random()*120;pt.push({x:o.x+(Math.random()-.5)*B.w*.6,y:o.y-Math.random()*B.h*.6,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,l:.5+Math.random()*.3,c})}
 if(typeof sfx=='function')try{sfx(B.dmg.sound||'wood',o.x,o.y);sfx('hit',o.x,o.y)}catch(e){}}
// which frame a prop shows now: broken / damaged looks, else its animation, else the first
function prFrame(B,o,t){const D=B.dmg,s=D&&o?prSt(o):null;if(s&&s.br)return D.broken!=null?D.broken:-1;if(s&&D.damaged!=null&&s.hp<=D.hp/2)return D.damaged;
 const A=B.anm;if(A){const q=A.seq||B.fr.map((_,i)=>i).filter(i=>!D||i!==D.damaged&&i!==D.broken);if(q.length)return q[Math.floor(t*A.fps+(o?(o.x*7+o.y*3)%17/17*q.length:0))%q.length]}return 0}
// a prop's OB entry from its checked def (prReg, and the Studio's preview): picture, variants, ground box, settings, frames
function prEntry(d){const arts=[d.art].concat(d.frames||[]),main=prMain(d.art),V=(d.variants||[]).map(v=>({v,col:prRGBh(...(()=>{const T=prHSL(v.swaps[0].to);return[T[0],T[1],T[2]]})()),arts:arts.map(a=>prRecolor(a,v.swaps))}));
 const used=new Set([main]);for(const x of V){while(used.has(x.col))x.col=prRGBh(prHSL(x.col)[0]+3,prHSL(x.col)[1],prHSL(x.col)[2]);used.add(x.col)}
 const pick=col=>{const x=col&&V.find(q=>q.col==String(col).toLowerCase());return x?x.arts:arts},drawF=(i,col)=>{const A=pick(col)[i];return A?prDraw(A,d.outline):null};
 const e=prApply(prFootOB({w:d.art.w,h:d.art.h,f:(g,x,y,v,col)=>{const f=drawF(0,col);if(f)f(g,x,y)},pr:d},d.foot,d.solid,prShotFlag(d)),d);
 if(V.length)e.pc=[[main,'Original']].concat(V.map(x=>[x.col,x.v.name]));
 if(d.anim||d.damage){e.fr=arts;if(d.anim)e.anm=d.anim;if(d.damage){e.dmg=d.damage;e.dmc=main}e.dyn=1;delete e.ov;delete e.occ;
  e.an=(o,t)=>{const i=prFrame(e,o,t);if(i<0)return;if(e.shd&&!(o&&prSt(o)&&prSt(o).br&&!e.dmg.rubble))prShadow(X,o,{lt:HS&&HS.LT,rt:1},e);const f=drawF(i,o&&o.c);if(!f)return;const a0=X.globalAlpha;if(d.alpha)X.globalAlpha=a0*d.alpha;try{f(X,o.x,o.y)}finally{X.globalAlpha=a0}}}
 e.drawF=drawF;return e}
function prReg(def,src){const v=prVal(def,{player:src!='official'});if(!v.ok)return v;const d=v.def;
 const e=prEntry(d);
 OB[d.id]=e;PRDEF[d.id]=d;PRSRC[d.id]=src||'mine';if(typeof EDPN!='undefined')EDPN[d.id]=[d.name,d.category];prPV(d.id,d);prTouch(d.id);return{ok:true,def:d}}
function prUnreg(id){if(!PRDEF[id])return;delete OB[id];delete PRDEF[id];delete PRSRC[id];if(typeof EDPN!='undefined')delete EDPN[id];if(typeof PVPH!='undefined')delete PVPH[id];if(typeof PVMB!='undefined'){delete PVMB[id];PVMK.delete(id)}prTouch(id)}
// an override of a built-in prop: only the fields it has; the original stays in OB0 (prUnoverride puts it back)
function prOverride(ov){const v=prVal(ov);if(!v.ok)return v;const d=v.def,k=d.kind;
 if(!OB0[k]){OB0[k]={e:OB[k],n:typeof EDPN!='undefined'?EDPN[k]:null,h:typeof PVPH!='undefined'?PVPH[k]:undefined,mb:typeof PVMB!='undefined'?PVMB[k]:undefined,mk:typeof PVMK!='undefined'&&PVMK.has(k),lp:typeof CMLP!='undefined'?CMLP[k]:undefined}}
 else prUnoverride(k,1);
 const B=OB0[k].e,e=Object.assign({},B);if(d.art){e.w=d.art.w;e.h=d.art.h;e.f=prDraw(d.art,d.outline!==false)}
 const fl=d.shots?prShotFlag(d,e.h):B.cf||1;if(d.foot)prFootOB(e,d.foot,d.solid!==false,fl);else{if(d.solid===false)e.ns=1;if(d.shots)e.cf=fl}
 prApply(e,d);if(d.lights!=null&&typeof CMLP!='undefined')delete CMLP[k];
 // a built-in prop made breakable: drawn every frame (its own drawing), gone when broken (or left as faded rubble)
 if(d.damage){const f0=e.f;e.dmg=d.damage;e.dmc=d.art?prMain(d.art):'#8a6a4a';e.dyn=1;delete e.ov;delete e.occ;
  e.an=(o,t)=>{const s=prSt(o);if(s&&s.br&&!d.damage.rubble)return;X.save();try{if(s&&s.br)X.globalAlpha*=.55;f0(X,o.x,o.y,o.vr!=null?o.vr:cmH(o.x,o.y,3),o.c,o.tx)}finally{X.restore()}}}/* the lighting reads CMLP before a prop's own lamps */
 e.prov=d;OB[k]=e;PROV[k]=d;if(typeof EDPN!='undefined'&&(d.name||d.category)){const n0=OB0[k].n||[k,'other'];EDPN[k]=[d.name||n0[0],d.category||n0[1]]}
 prPV(k,d,1);prTouch(k);return{ok:true,def:d}}
// keep: only the tables go back (prOverride re-applies an edit over the original)
function prUnoverride(k,keep){const o=OB0[k];if(!o)return;OB[k]=o.e;if(typeof EDPN!='undefined'&&o.n)EDPN[k]=o.n;if(typeof PVPH!='undefined'){if(o.h!=null)PVPH[k]=o.h;else delete PVPH[k]}
 if(typeof PVMB!='undefined'){if(o.mb)PVMB[k]=o.mb;else delete PVMB[k];if(o.mk)PVMK.add(k);else PVMK.delete(k)}if(typeof CMLP!='undefined'&&o.lp)CMLP[k]=o.lp;
 if(keep)return;delete PROV[k];delete OB0[k];prTouch(k)}
// a prop as an editable def: a data prop as it is; a built-in one drawn into pixels, with its settings (for EDIT OFFICIAL and DUPLICATE)
function prAsDef(k){if(PRDEF[k])return JSON.parse(JSON.stringify(PRDEF[k]));const B=cmOB(k);if(!B||typeof document=='undefined')return null;
 const c=document.createElement('canvas');c.width=B.w;c.height=B.h;const g=c.getContext('2d');try{B.f(g,B.w/2,B.h,0)}catch(e){return null}
 let px;try{px=g.getImageData(0,0,B.w,B.h).data}catch(e){return null}const n=typeof EDPN!='undefined'&&EDPN[k]||[k,'other'];
 return{format:'zombdash-prop',version:1,id:k,name:n[0],category:n[1],rev:1,art:prArtFrom(px,B.w,B.h),outline:false,foot:B.c?(B.sh&&B.sh.t=='p'?(b=>({x:Math.round(b.x0),y:Math.round(b.y0),w:Math.max(1,Math.round(b.x1-b.x0)),h:Math.max(1,Math.round(b.y1-b.y0)),pts:B.sh.pts.map(q=>[Math.round(q[0]),Math.round(q[1])])}))(cmPolyBB(B.sh.pts)):B.sh&&B.sh.t=='r'?{x:B.sh.x,y:B.sh.y,w:B.sh.w,h:B.sh.h}:{x:-B.c[0]/2,y:-B.c[1],w:B.c[0],h:B.c[1]}):undefined,solid:!!B.c&&!B.ns,shots:B.cf==2?'over':'block',height:typeof PVPH!='undefined'&&PVPH[k]||0,...prAsDef2(k,B)}}
// a built-in prop's Phase 2 settings as the game has them: its 2.5D box, how it stands with people, its shadow, its lamps (CMLP or lt)
function prAsDef2(k,B){const o={model:'stack',occlude:B.ov?'over':B.occ?'behind':'none'};const mb=typeof PVMB!='undefined'&&PVMB[k];if(mb){o.model='box';o.split=mb[0];o.depth=mb[1]}
 if(o.occlude!='none')o.fade=B.ova||(B.ov?.35:.55);if(B.shd)o.shadow=Object.assign({},B.shd);const P=typeof CMLP!='undefined'&&CMLP[k];
 if(P){const l={x:Math.round(P[0]),y:Math.round(P[1]),r:P[2],color:/^#[0-9a-f]{6}$/i.test(P[3])?P[3]:'#ffe2a8',strength:P[4]||1};if(P[5]&&PRFLK.includes(P[5]))l.flicker=P[5];o.lights=[l]}
 else if(B.lt)o.lights=B.lt.slice(0,PRLT).map(h=>{const l={x:Math.round(h.dx||0),y:Math.round(h.dy||0),r:h.r||80,color:/^#[0-9a-f]{6}$/i.test(h.c)?h.c:'#fff2c8',strength:h.i||1};if(h.f&&PRFLK.includes(h.f))l.flicker=h.f;if(h.w){l.beam=h.w;l.aim=h.a||0}return l});
 return o}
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
