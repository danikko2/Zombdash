//# world/s1-farm.js — Jones Farm (map 22, Hometown's second) in the 2.5D view: its own models, wall looks, collision bases, its corn and lights (Dec 23, 2026)
//# Its functions and constants start with jnf / JNF (one global scope: two modules with the same name, and the later one silently wins). The map file is written by tools/gen/section1-farm.js.
const JNFID='builtin-farm',jnfOn=d=>{d=d||(typeof PVMD!='undefined'?PVMD:null);return !!(d&&d.id===JNFID)};
const jnfErr=[];   // what went wrong while building (the suite wants none)
// the lists other modules keep per map, as world/section5.js: the newer drawing, pictures sized to the piece, the piece sets of the yard, the warehouse, the town and the store, long walls, lit faces
for(const L of[PVNEW,PVTIGHT,PVYARD,WHMAPS,TWN,STN,PVWLONG,S3SET,S2BSET])L.add(JNFID);
for(const k in PVVK){const o=PVVK[k]&&PVVK[k].opt;if(o instanceof Set&&o!==S5SET&&o!==S4SET&&o.has('builtin-junction')&&o.has('builtin-port'))o.add(JNFID)}
for(const k in PVTREEO)if(PVTREEO[k]&&PVTREEO[k].has&&PVTREEO[k].has('builtin-junction'))PVTREEO[k]=new Set([...PVTREEO[k],JNFID]);
s5Own(['farm'],Object.fromEntries(['statue','lantern','log','rubble','rtable','fuel','dead','baretree','deadtree','broom','well','coffin','cross','wreath'].filter(k=>S2SHARE[k]).map(k=>[k,S2SHARE[k]])));
s5Own(['farm'],S3SHARE);if(PVVPM[JNFID]&&PVVPM[JNFID].ercanopy)PVVPM[JNFID].ercanopy.hung=1;
{const T=TPLTM[JNFID]||(TPLTM[JNFID]={});T.lantern=TPLTM['builtin-highway'].lantern}
// the farmhouse's furniture, the washing line, a stove, a cask: other maps' models (what is not there any more is named here; the suite wants none)
const jnfMissing=[['oldwest',['bed','mbed','wardrobe','dress_m','dress_w','nstand','armch','gclock','fplace','bookshelf','piano','wtable','chair','candle','stove','footlk','plant','barrel','shovel']],['camp',['kc_long','kc_sink','kc_range','kfridge','kpantry','clothesl','bush','cabbage']],['vegas',['sofa3','coffeetable','toilet','table']],['port',['ktable','msink','toolbox']]].flatMap(([m,L])=>s5From('farm',m,L));
