// Section 5, the Island, in 2.5D (the owner, Dec 23, 2026: "a map for section 5 … a railroad coming into a large commercial port"). What holds for every new map of it, as in section4.js: the view and the
// collision at the feet are on, nothing that stands is a flat picture, every model builds, people stand right against tall pieces, things stand where they belong. Each map's own suite checks its places
// and its story (tests/suites/port.js). The Neighborhood (map 5) is still the old flat map: not among these.
//   S5MAP=port node tests/run.js section5      only that map
const H = require('../../tools/lib/headless'), { sectionChecks } = require('../../tools/lib/section-checks'), path = require('path'), html = process.argv[2] || path.join(H.ROOT, 'index.html');
const ONLY = process.env.S5MAP || '';
const errs = H.runSuite(`
boot();
const ALL5={port:21,beach:23},ONLY5=${JSON.stringify(ONLY)},IDX=Object.fromEntries(Object.entries(ALL5).filter(([k])=>!ONLY5||k==ONLY5)),DD={};for(const k in IDX)DD[k]=cmRead(JSON.stringify(BIMF[IDX[k]])).doc;
ok(Object.values(DD).every(D=>D.pv&&D.ft),'the maps have the 2.5D view and collision at the feet');
ok(SEC[3].m[5]===21&&SEC[4].m.join()=='23,-1,-1,-1,5'&&S5MAPS.length==4&&Object.values(DD).every(D=>S5SET.has(D.id)),'Port Mortem closes the Countryside (the owner: "it\\'s actually how you leave to go to the island"); Landfall opens the Island, Pearly Gates (the last battle) closes it');
ok(SLATE[21].join()=='7,4,6,19,20'&&CORD.length==MP.length&&SLATE[23].join()=='5'&&CORD.indexOf(21)==CORD.indexOf(23)-1&&CORD.indexOf(23)==CORD.indexOf(5)-1,'whoever had finished a section keeps it finished; the port, Landfall, the Neighborhood');
ok([PVNEW,PVTIGHT,PVYARD,WHMAPS,TWN,STN].every(L=>S5MAPS.every(m=>L.has(m))),'and use the piece sets of the first five');
// ----- how each thing is drawn -----
${sectionChecks()}// ----- the maps before them keep what they had -----
ok(['suburb','school','warehouse','market','mainst'].every(m=>!PVWMAT['builtin-'+m]&&!PVWPM['builtin-'+m]&&!PVWLONG.has('builtin-'+m)&&!CMFTBM['builtin-'+m]),'the first five maps have no part in these looks and bases');
ok(Object.keys(PVVK).every(k=>PVVK[k].opt!==S5SET||![...S2MAPS,...S3MAPS,...S4MAPS].some(m=>PVVK[k].opt.has(m))),'vehicles made for this section stand up here only');
mapOK=mo_;ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
`, { html });
console.log('TOTAL fails', errs.length);
