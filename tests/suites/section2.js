// Section 2 in 2.5D (the owner, Dec 22, 2026: "I want everything made into 2.5D ... nothing clips through anything ... Use the first five maps as your benchmark"):
// Deadway Highway, the Graveyard, the Haunted Mansion, the Enchanted Forest and the Black Iron Foundry. What holds for all five: the view and the collision at the feet
// are on, nothing that stands is a flat picture, every model builds, the walls paint, people stand right against tall pieces, things stand where they belong.
// Each map's own suite checks its places and its story; how it all looks is checked in a browser: tools/depth-audit.js, tools/room-shots.js.
const H = require('../../tools/lib/headless'), { sectionChecks } = require('../../tools/lib/section-checks'), path = require('path'), html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
const IDX={highway:8,graveyard:2,mansion:9,forest:10,foundry:16},DD={};for(const k in IDX)DD[k]=cmRead(JSON.stringify(BIMF[IDX[k]])).doc;
ok(Object.values(DD).every(D=>D.pv&&D.ft),'all five maps have the 2.5D view and collision at the feet');
ok(SEC[1].m.join()=='8,2,9,10,16'&&S2MAPS.length==5&&Object.values(DD).every(D=>S2SET.has(D.id)),'they are the five maps of Section 2');
ok([PVNEW,PVTIGHT,PVYARD,WHMAPS,TWN,STN].every(L=>S2MAPS.every(m=>L.has(m))),'and use the piece sets of the first five');
// ----- how each thing is drawn -----
${sectionChecks()}// ----- the first five maps keep what they had -----
ok(['suburb','school','warehouse','market','mainst'].every(m=>!PVWMAT['builtin-'+m]&&!PVWPM['builtin-'+m]&&!PVWLONG.has('builtin-'+m)&&!CMFTBM['builtin-'+m]),'the first five maps have no part in these looks and bases');
ok(['hmv','mtruck','ftruck','semi','semif','flatbed','hearseo'].every(k=>!PVVK[k]||S2MAPS.every(m=>PVVK[k].opt.has(m))&&!['suburb','school','warehouse','market','mainst'].some(m=>PVVK[k].opt.has('builtin-'+m))),'the new vehicles stand up on these maps, not on the first five');
mapOK=mo_;ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
`, { html });
console.log('TOTAL fails', errs.length);
