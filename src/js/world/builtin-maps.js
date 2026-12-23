//# world/builtin-maps.js — Built-in maps made from map files: the Suburb (map 0) is src/maps/suburb.json, the Warehouse (map 1) src/maps/warehouse.json, the Graveyard (map 2) src/maps/graveyard.json, the School (map 3) src/maps/school.json, Hometown Market (map 14) src/maps/market.json, Main Street (map 15) src/maps/mainst.json, the Enchanted Forest (map 10) src/maps/forest.json, Urban Outskirts (map 11) src/maps/urban.json, the City Park (map 12) src/maps/park.json, Downtown Zombville (map 13) src/maps/downtown.json, Zombville Stadium (map 17) src/maps/stadium.json, the Old West (map 4) src/maps/oldwest.json, the Military Base (map 6) src/maps/base.json, Lost Vegas (map 19) src/maps/vegas.json, Last Stop Junction (map 20) src/maps/junction.json, Port Mortem (map 21) src/maps/port.json, the Black Iron Foundry (map 16) src/maps/foundry.json, built by the custom-map loader (cmBuild); the first map build at boot
// ---------- built-in maps from map files ----------
// BIMF[mapId] is the map file (embedded by tools/build.js). The map keeps its built-in number, so its campaign slot, records,
// leaderboard board, checkpoints and boss stay those of map 0. The Workshop offers a copy to edit (wsBuiltins).
const BIMF={0:{{json:maps/suburb.json}},1:{{json:maps/warehouse.json}},2:{{json:maps/graveyard.json}},3:{{json:maps/school.json}},4:{{json:maps/oldwest.json}},6:{{json:maps/base.json}},7:{{json:maps/camp.json}},8:{{json:maps/highway.json}},9:{{json:maps/mansion.json}},10:{{json:maps/forest.json}},11:{{json:maps/urban.json}},12:{{json:maps/park.json}},13:{{json:maps/downtown.json}},14:{{json:maps/market.json}},15:{{json:maps/mainst.json}},16:{{json:maps/foundry.json}},17:{{json:maps/stadium.json}},18:{{json:maps/hospital.json}},19:{{json:maps/vegas.json}},20:{{json:maps/junction.json}},21:{{json:maps/port.json}}};
// a map's other levels, built in place of it during a run: 18, Zombville General's roof, where its campaign run ends (campaign/escape.js); '18g', its parking garage, where that
// run starts (campaign/garage.js)
const BIMX={18:{{json:maps/hospital-roof.json}},'18g':{{json:maps/hospital-garage.json}}};
function bimDocX(m){const r=cmRead(JSON.stringify(BIMX[m]));if(!r.doc)throw new Error('built-in map '+m+' (another level): '+(r.errors||[]).join('; '));return r.doc}
// an official map's fingerprint (sha256 of the map as the game holds it, 16 hex): the same as docs/official-maps.json, which
// tools/lib/map-publish.js writes on every publish. For online play and leaderboards: send it, and let the server accept only the
// listed ones (a local file can always be changed, so the check belongs on the server). Resolves null where hashing isn't there.
async function bimFp(m){try{if(!BIMF[m]||typeof crypto=='undefined'||!crypto.subtle)return null;const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(BIMF[m])));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,16)}catch(e){return null}}
function bimIs(m){return!!(typeof BIMF!='undefined'&&BIMF[m])}
// the map's document, read fresh each time (so only the map being played is in memory; cmRead checks it, and a broken file is a build bug, so it throws)
function bimDoc(m){const r=cmRead(JSON.stringify(BIMF[m]));if(!r.doc)throw new Error('built-in map '+m+': '+(r.errors||[]).join('; '));return r.doc}
function bimBuild(m){cmBuild(bimDoc(m))}
// ---------- the Workshop's Built-in maps list ----------
// EDIT A COPY makes the player's own map from the built-in one (a new id, every piece editable); the built-in map itself
// only changes through the repo (src/maps/*.json).
function wsBuiltins(){const touch=wsTouch(),L=Object.keys(BIMF).map(Number);if(!L.length)return '';return `<h3 class=wssh>Built-in maps</h3><div class=wsl>${L.map(m=>{const j=BIMF[m],img=typeof MPI!='undefined'&&MPI[m]||'';return `<div class=wsc>${img?`<img class=wst alt="" src="${img}">`:'<i class=wst></i>'}<div class=wsi><b>${edEsc(MP[m].n)}</b><small>${j.width}×${j.height} tiles · map ${m+1} of the game</small><small>${edEsc(j.description||'')}</small><div class=wsa><button class=go onclick="wsBuiltin(${m},1)"${touch?' disabled':''}>EDIT A COPY</button><button onclick="wsBuiltin(${m},0)">ADD A COPY TO MY MAPS</button></div></div></div>`}).join('')}</div>`}
async function wsBuiltin(m,edit){if(!bimIs(m)){sfx('deny');return}const d=cmClone(bimDoc(m));d.id=cmUid('m');d.name=(MP[m].n+' (my copy)').slice(0,40);d.created=d.updated=new Date().toISOString();sfx('click');
try{await wsStore(d)}catch(err){return workshop('Could not copy the map: '+edEsc(err&&err.message||err))}if(edit)return edOpen(cmClone(d),'saved');workshop('Added “'+edEsc(d.name)+'” to your maps: PLAY or EDIT it from the list.')}
// the first map build: here, after the map file and every kit piece it uses are loaded
try{build()}catch(e){console.error(e);mapId=0;S.mp=0;build()}
