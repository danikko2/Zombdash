//# world/section5.js — Port Mortem (the Countryside's last map since Dec 23, 2026; made as the Island's first) and what is built after it for the Island on the 2.5D view: which of the per-map systems they use, and what more than one of them needs (each map's own pieces: world/s5-<map>.js)
//# (The owner, Dec 23, 2026: claude/section5-brief.md in the project.) The first five maps are the quality benchmark; nothing here changes them or the maps of Sections 2 to 4.
const S5MAPS=['builtin-port','builtin-beach','builtin-gates','builtin-gates-road','builtin-ruins','builtin-quarry','builtin-volcano','builtin-throat','builtin-dayzero'],S5SET=new Set(S5MAPS);
// the lists other modules keep per map, as in section4.js: the newer drawing, pictures sized to the piece, the piece sets of the yard, the warehouse, the town and the store, long walls
for(const m of S5SET)for(const L of[PVNEW,PVTIGHT,PVYARD,WHMAPS,TWN,STN,PVWLONG])L.add(m);
// models for one of these maps, or several, as s2Own: s5Own('port', {kind: [builder v → pvpKit(…).done(H), d, base]})
const S5ALL=[...S5SET].map(m=>m.slice(8)),s5Own=s2Own;
// a vehicle's 3D model on these maps only (kinds that had none): s5Veh('tug', v => …done(H))
function s5Veh(k,m){m.opt=S5SET;PVVK[k]=m}
// ---------- what the sections before made that these maps have too: as Last Stop Junction has it ----------
// lit faces (M.lit), elevators and what else goes by S3SET while the game runs; the vehicles they share; covered bodies; trees
for(const m of S5SET){S3SET.add(m);S2BSET.add(m)}
{const S45=new Set([...S4SET,...S5SET]);for(const k in PVVK){const o=PVVK[k]&&PVVK[k].opt;if(o===S4SET)PVVK[k].opt=S45;else if(o instanceof Set&&o!==S5SET&&o.has('builtin-junction'))for(const m of S5SET)o.add(m)}}   // (Section 4's own list stays its own)
for(const k in PVTREEO)if(PVTREEO[k]&&PVTREEO[k].has&&PVTREEO[k].has('builtin-junction'))PVTREEO[k]=new Set([...PVTREEO[k],...S5SET]);
// their pieces
s5Own(S5ALL,Object.fromEntries(['statue','lantern','log','rubble','rtable','fuel','dead','baretree','deadtree','broom','well','coffin','cross','wreath'].filter(k=>S2SHARE[k]).map(k=>[k,S2SHARE[k]])));
s5Own(S5ALL,S3SHARE);for(const m of S5SET)PVVPM[m].ercanopy.hung=1;
for(const n of S5ALL){const T=TPLTM['builtin-'+n]||(TPLTM['builtin-'+n]={});T.lantern=TPLTM['builtin-highway'].lantern}
// another map's own models (its PVVPM entries, their bases and lamps) on one of these: s5From('port', 'junction', ['crate', …])
function s5From(to,map,L){const id='builtin-'+map,T={},miss=[];for(const k of L){const p=(PVVPM[id]||{})[k];if(p)T[k]=[p.m,p.d,(CMFTBM[id]||{})[k]];else miss.push(k)}s5Own(to,T);const A=TPLTM[id],B=TPLTM['builtin-'+to]||(TPLTM['builtin-'+to]={});for(const k of L)if(A&&A[k])B[k]=A[k];return miss}
