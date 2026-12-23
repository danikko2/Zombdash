// Section 3 in 2.5D (the owner, Dec 22, 2026: "make sure that all those maps have the same fixes and everything ... everything you did basically to update 2 goes into 3"):
// Urban Outskirts, City Park, Downtown Zombville, Zombville Stadium and Zombville General. What holds for all five, as in section2.js: the view and the collision at
// the feet are on, nothing that stands is a flat picture, every model builds, people stand right against tall pieces, things stand where they belong. The Hospital's
// other two levels (the roof, the garage) are checked for the same. Each map's own suite checks its places and its story.
//   S3MAP=park node tests/run.js section3      only that map (urban, park, downtown, stadium, hospital) or level (roof, garage)
const H = require('../../tools/lib/headless'), { sectionChecks } = require('../../tools/lib/section-checks'), path = require('path'), html = process.argv[2] || path.join(H.ROOT, 'index.html');
const ONLY = process.env.S3MAP || '';
const LEVELS = { roof: '18', garage: '18g' };
const errs = LEVELS[ONLY] ? [] : H.runSuite(`
boot();
const ALL3={urban:11,park:12,downtown:13,stadium:17,hospital:18},ONLY3=${JSON.stringify(ONLY)},IDX=Object.fromEntries(Object.entries(ALL3).filter(([k])=>!ONLY3||k==ONLY3)),DD={};for(const k in IDX)DD[k]=cmRead(JSON.stringify(BIMF[IDX[k]])).doc;
ok(Object.values(DD).every(D=>D.pv&&D.ft),'the maps have the 2.5D view and collision at the feet');
ok(SEC[2].m.join()=='11,12,13,17,18'&&S3MAPS.length==5&&Object.values(DD).every(D=>S3SET.has(D.id)),'they are the five maps of Section 3');
ok([PVNEW,PVTIGHT,PVYARD,WHMAPS,TWN,STN].every(L=>S3MAPS.every(m=>L.has(m))),'and use the piece sets of the first five');
// ----- how each thing is drawn -----
${sectionChecks()}// ----- the first five maps and Section 2 keep what they had -----
ok(['suburb','school','warehouse','market','mainst'].every(m=>!PVWMAT['builtin-'+m]&&!PVWPM['builtin-'+m]&&!PVWLONG.has('builtin-'+m)&&!CMFTBM['builtin-'+m]),'the first five maps have no part in these looks and bases');
ok(Object.keys(PVVK).every(k=>!PVVK[k].opt||!['suburb','school','warehouse','market','mainst'].some(m=>PVVK[k].opt.has('builtin-'+m))||!PVVK[k].opt.has('builtin-urban')||PVVK[k].opt===TWN||PVVK[k].opt===WHMAPS),'the new vehicles stand up on these maps, not on the first five');
mapOK=mo_;ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
`, { html });
// ----- the hospital's other levels: each in the hospital's place, with the same checks -----
for (const [name, key] of Object.entries(LEVELS)) if (!ONLY || ONLY === name) errs.push(...H.runSuite(`
boot();
const DOC_=BIMX[${JSON.stringify(key)}];if(!DOC_)ok(1,'(no level called ${name} in this build)');else{BIMF[18]=DOC_;
const IDX={${name}:18},DD={${name}:cmRead(JSON.stringify(DOC_)).doc};
ok(DD.${name}.pv&&DD.${name}.ft&&S3LEV.includes(DD.${name}.id)&&S3SET.has(DD.${name}.id),'${name}: the 2.5D view, collision at the feet and the pieces of the section');
${sectionChecks()}mapOK=mo_}
ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
`, { html }));
console.log('TOTAL fails', errs.length);
