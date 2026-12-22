//# world/section2.js — Section 2's maps (Deadway Highway, Graveyard, Haunted Mansion, Enchanted Forest, Black Iron Foundry) on the 2.5D view: which of the per-map systems they use, and what more than one of them needs (each map's own pieces: world/s2-<map>.js)
//# (The owner, Dec 22, 2026: Section 2 at the level of the first five maps.) The first five are the quality benchmark; nothing here changes them.
// The lists other modules keep per map, with these five added: the newer drawing (PVNEW), pictures sized to the piece (PVTIGHT), and the piece sets that are
// opt-in per map: the yard's (PVYARD), the warehouse's (WHMAPS), the town's (TWN) and the store's (STN)
const S2MAPS=['builtin-highway','builtin-graveyard','builtin-mansion','builtin-forest','builtin-foundry'],S2SET=new Set(S2MAPS);
for(const m of S2MAPS)for(const L of[PVNEW,PVTIGHT,PVYARD,WHMAPS,TWN,STN])L.add(m);
// models for one of these maps, or several: s2Own('graveyard', {kind: [builder v → pvpKit(…).done(H), d (how far the model's middle stands north of the prop's
// base), base (what is solid at its foot, as in CMFTB; left out: as the kind has it)]}). The other maps keep what they had.
function s2Own(maps,T){for(const n of[].concat(maps)){const id='builtin-'+n,P=PVVPM[id]||(PVVPM[id]={}),B=CMFTBM[id]||(CMFTBM[id]={});for(const k in T){const[m,d,b]=T[k];if(m)P[k]={m,d:d||0};if(b!==undefined)B[k]=b}}}
// a vehicle's 3D model on these five maps only (kinds that had none): s2Veh('hmv', v => …done(H))
function s2Veh(k,m){m.opt=S2SET;PVVK[k]=m}
