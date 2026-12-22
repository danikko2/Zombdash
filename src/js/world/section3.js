//# world/section3.js — Section 3's maps (Urban Outskirts, City Park, Downtown Zombville, Zombville Stadium, Zombville General with its roof and its garage) on the 2.5D view: which of the per-map systems they use, and what more than one of them needs (each map's own pieces: world/s3-<map>.js)
//# (The owner, Dec 22, 2026: "everything you did basically to update 2 goes into 3".) The first five maps are the quality benchmark; nothing here changes them or Section 2.
// The lists other modules keep per map, with these added: the newer drawing (PVNEW), pictures sized to the piece (PVTIGHT), and the piece sets that are
// opt-in per map: the yard's (PVYARD), the warehouse's (WHMAPS), the town's (TWN) and the store's (STN); long walls painted only where they are seen (PVWLONG)
const S3MAPS=['builtin-urban','builtin-park','builtin-downtown','builtin-stadium','builtin-hospital'],S3LEV=['builtin-hospital-roof','builtin-hospital-garage'],S3SET=new Set([...S3MAPS,...S3LEV]);
for(const m of S3SET)for(const L of[PVNEW,PVTIGHT,PVYARD,WHMAPS,TWN,STN,PVWLONG])L.add(m);
// models for one of these maps, or several, as s2Own: s3Own('urban', {kind: [builder v → pvpKit(…).done(H), d, base]}). Names: urban, park, downtown, stadium, hospital, hospital-roof, hospital-garage
const S3ALL=[...S3SET].map(m=>m.slice(8)),s3Own=s2Own;
// a vehicle's 3D model on these maps only (kinds that had none): s3Veh('citybus', v => …done(H))
function s3Veh(k,m){m.opt=S3SET;PVVK[k]=m}
// ---------- what Section 2 made that these maps have too ----------
// its vehicles (army trucks, semis, flatbeds, the taxi …) and its covered bodies
{const S23=new Set([...S2SET,...S3SET]);for(const k in PVVK)if(PVVK[k]&&PVVK[k].opt===S2SET)PVVK[k].opt=S23;for(const m of S3SET)S2BSET.add(m)}
// its pieces
s3Own(S3ALL,Object.fromEntries(['statue','lantern','log','rubble','rtable','fuel','dead','baretree','deadtree','broom'].map(k=>[k,S2SHARE[k]])));
PVTREEO.deadtree=new Set([...PVTREEO.deadtree||[]].filter(m=>!S3SET.has(m)));   // (a real tree of limbs, as in Section 2)
for(const n of S3ALL){const T=TPLTM['builtin-'+n]||(TPLTM['builtin-'+n]={});T.lantern=TPLTM['builtin-highway'].lantern}
