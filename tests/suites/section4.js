// Section 4, the Countryside, in 2.5D (the owner, Dec 23, 2026: the Campground and the Old West "up to the 2.5D", the Military Base redone as "Area 51 ... in the desert", a mini Las Vegas and a railroad
// junction in the woods as new maps). What holds for all five, as in section2.js and section3.js: the view and the collision at the feet are on, nothing that stands is a flat picture, every model
// builds, people stand right against tall pieces, things stand where they belong. Each map's own suite checks its places and its story.
//   S4MAP=vegas node tests/run.js section4      only that map (camp, oldwest, base, vegas, junction)
const H = require('../../tools/lib/headless'), { sectionChecks } = require('../../tools/lib/section-checks'), path = require('path'), html = process.argv[2] || path.join(H.ROOT, 'index.html');
const ONLY = process.env.S4MAP || '';
const errs = H.runSuite(`
boot();
const ALL4={camp:7,oldwest:4,base:6,vegas:19,junction:20},ONLY4=${JSON.stringify(ONLY)},IDX=Object.fromEntries(Object.entries(ALL4).filter(([k])=>!ONLY4||k==ONLY4)),DD={};for(const k in IDX)DD[k]=cmRead(JSON.stringify(BIMF[IDX[k]])).doc;
ok(Object.values(DD).every(D=>D.pv&&D.ft),'the maps have the 2.5D view and collision at the feet');
ok(SEC[3].m.slice(0,5).join()=='7,4,6,19,20'&&S4MAPS.length==5&&Object.values(DD).every(D=>S4SET.has(D.id)),'they are the first five maps of Section 4 (the sixth, Port Mortem, has its own suites: section5, port, george)');
ok(SFIN[20]&&SFIN[21]&&SEC[3].m.join()=='7,4,6,19,20,21'&&SLATE[19].join()=='7,4,6'&&SLATE[20].join()=='7,4,6,19'&&CORD.length>=21&&CORD.indexOf(20)==CORD.indexOf(19)+1,'Last Stop Junction comes last but one, Port Mortem last; whoever had finished the section keeps it finished');
ok([PVNEW,PVTIGHT,PVYARD,WHMAPS,TWN,STN].every(L=>S4MAPS.every(m=>L.has(m))),'and use the piece sets of the first five');
// ----- how each thing is drawn -----
${sectionChecks()}// ----- the maps before them keep what they had -----
ok(['suburb','school','warehouse','market','mainst'].every(m=>!PVWMAT['builtin-'+m]&&!PVWPM['builtin-'+m]&&!PVWLONG.has('builtin-'+m)&&!CMFTBM['builtin-'+m]),'the first five maps have no part in these looks and bases');
ok(Object.keys(PVVK).every(k=>PVVK[k].opt!==S4SET||![...S2MAPS,...S3MAPS].some(m=>PVVK[k].opt.has(m))),'vehicles made for this section stand up here only');
mapOK=mo_;ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
`, { html });
console.log('TOTAL fails', errs.length);
