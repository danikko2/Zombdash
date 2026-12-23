//# world/section4.js — Section 4's maps, the Countryside (Campground, Old West, Military Base, Lost Vegas, Last Stop Junction) on the 2.5D view: which of the per-map systems they use, and what more than one of them needs (each map's own pieces: world/s4-<map>.js; the desert's plants and rocks: world/kit-desert.js)
//# (The owner, Dec 23, 2026: claude/section4-brief.md in the project.) The first five maps are the quality benchmark; nothing here changes them, Section 2 or Section 3.
const S4MAPS=['builtin-camp','builtin-oldwest','builtin-base','builtin-vegas','builtin-junction'],S4SET=new Set(S4MAPS);
// the lists other modules keep per map, as in section3.js: the newer drawing, pictures sized to the piece, the piece sets of the yard, the warehouse, the town and the store, long walls
for(const m of S4SET)for(const L of[PVNEW,PVTIGHT,PVYARD,WHMAPS,TWN,STN,PVWLONG])L.add(m);
// models for one of these maps, or several, as s2Own: s4Own('vegas', {kind: [builder v → pvpKit(…).done(H), d, base]}). Names: camp, oldwest, base, vegas, junction
const S4ALL=[...S4SET].map(m=>m.slice(8)),s4Own=s2Own;
// a vehicle's 3D model on these maps only (kinds that had none): s4Veh('tank', v => …done(H))
function s4Veh(k,m){m.opt=S4SET;PVVK[k]=m}
// ---------- what Sections 2 and 3 made that these maps have too ----------
// lit faces (M.lit), elevators and what else goes by S3SET while the game runs; the vehicles they share; covered bodies
for(const m of S4SET)S3SET.add(m);
for(const k in PVVK){const o=PVVK[k]&&PVVK[k].opt;if(o instanceof Set&&o!==S4SET&&o.has('builtin-urban')&&o.has('builtin-stadium'))for(const m of S4SET)o.add(m)}
for(const m of S4SET)S2BSET.add(m);
// their pieces
s4Own(S4ALL,Object.fromEntries(['statue','lantern','log','rubble','rtable','fuel','dead','baretree','deadtree','broom','well','coffin','cross','wreath'].filter(k=>S2SHARE[k]).map(k=>[k,S2SHARE[k]])));
s4Own(S4ALL,S3SHARE);for(const m of S4SET)PVVPM[m].ercanopy.hung=1;
for(const n of S4ALL){const T=TPLTM['builtin-'+n]||(TPLTM['builtin-'+n]={});T.lantern=TPLTM['builtin-highway'].lantern}
// ---------- trees ----------
// (deadtree is a real tree of limbs here too) The forest trees lean as on the earlier maps; the camp's and the junction's conifers are cut from their own pictures: the crown without its
// trunk, hung from the tree's foot (s2TV, cutT in section2.js)
PVTREEO.deadtree=new Set([...PVTREEO.deadtree||[]].filter(m=>!S4SET.has(m)));
for(const k of['eoak','eoakv','epine','blackpine','canopytree'])PVTREEO[k]=new Set([...PVTREEO[k]||[],...S4SET]);
{const TC=new Map(),cut=(k,h,tc,r)=>({pine:1,tc,r:()=>r,q:o=>{const B=OB[k],v=Math.round(s2TV(o)*3)/3,key=k+'|'+v+'|'+(o.c||'');let sp=TC.get(key);if(!sp){sp=document.createElement('canvas');sp.width=B.w;sp.height=h;const g=sp.getContext('2d');if(g&&g.drawImage)g.drawImage(pvvMk(B.w,B.h,q=>B.f(q,B.w/2,B.h,v,o.c,o.tx)),0,0);TC.set(key,sp)}return{sp,sx:-Math.round(B.w/2),sy:-B.h}}});
 Object.assign(PVTK,{spruce:cut('spruce',96,'#4a3524',18),pine_g:cut('pine_g',130,'#4a3524',30),pine:cut('pine',66,'#5a3a22',18)});for(const k of['spruce','pine_g','pine'])PVTREEO[k]=new Set([...PVTREEO[k]||[],...S4SET])}
// ---------- the desert ----------
// the flat pictures' cactus and tumbleweed are the desert kit's here (on every other map they stay as they were)
s4Own(S4ALL,{cactus:[dsrSaguaro,8,{b:[-7,-15,7,0],s:1}],tumble:[dsrTumble,10]});
