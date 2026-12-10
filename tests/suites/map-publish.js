// Official map publishing (the developer map workflow): tools/lib/map-publish.js, tools/dev.js, dev/map-publish.js in the game,
// the public build and tools/release-check.js. Everything that writes runs in a scratch copy of the repo, never on src/maps/.
// Dave's House is the test map: furniture collision and shots flying over furniture are edited, drafted, published, read back by
// the game, refused when stale or broken, and restored.
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), { spawnSync } = require('child_process');
const H = require('../../tools/lib/headless'), ROOT = H.ROOT;
const fails = []; let n = 0;
const ok = (c, m) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m) };
const done = () => { console.log('TOTAL fails ' + fails.length + ' of ' + n); process.exit(0) };
// ----- a scratch copy of the repo -----
const SB = fs.mkdtempSync(path.join(os.tmpdir(), 'zd-publish-'));
for (const d of ['src', 'tools', 'docs']) fs.cpSync(path.join(ROOT, d), path.join(SB, d), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(SB, 'index.html'));
try { fs.unlinkSync(path.join(SB, 'docs', 'MAP-CHANGES.md')) } catch (e) {}
const P = require(path.join(SB, 'tools', 'lib', 'map-publish.js'));
const file = f => path.join(SB, 'src', 'maps', f), read = f => fs.readFileSync(file(f), 'utf8');
// lines of b that a doesn't have (a diff's added lines)
const added = (a, b) => { const m = new Map(); for (const l of a.split('\n')) m.set(l, (m.get(l) || 0) + 1); let k = 0; for (const l of b.split('\n')) { const c = m.get(l) || 0; if (c) m.set(l, c - 1); else k++ } return k };
const run = (args, cwd) => spawnSync(process.execPath, args, { cwd: cwd || SB, encoding: 'utf8', timeout: 300000 });
(async () => {
try {
  // ----- the official maps and their files -----
  const L = P.officialMaps();
  ok(L.length >= 16 && L.find(e => e.m === 0 && e.file === 'suburb.json') && L.find(e => e.m === 3 && e.file === 'school.json'), 'the official maps come from BIMF (' + L.length + ')');
  // every official map file is in the standard layout, so a publish's diff is only its change
  const nc = run([path.join(SB, 'tools', 'map-normalise.js'), '--check']);
  ok(nc.status === 0, 'the official map files are in the standard layout (if not: node tools/map-normalise.js) ' + (nc.stdout.match(/not tidy.*/g) || []).join(' '));
  const t0 = read('suburb.json'), j0 = JSON.parse(t0), base = P.hash(t0);
  ok(P.canonical(t0) === t0, 'Dave\'s House reads and writes back exactly (no noise in a publish)');
  // ----- publish: furniture collision and shots over furniture -----
  // a piece of furniture (the map may have been published since: work from whatever it is now)
  const R0 = j0.revision || 1, edit = JSON.parse(t0), sofa = edit.props.find(p => p.kind === 'sofa3') || edit.props.find(p => /sofa|couch|table|bed/.test(p.kind));
  const so0 = !!sofa.shotsOver;
  ok(!!sofa, 'a piece of furniture to edit (' + sofa.kind + ', shots ' + (so0 ? '' : 'don\'t ') + 'fly over it now)');
  sofa.shotsOver = !so0; sofa.shape = { type: 'rect', x: -27, y: -38, w: 22, h: 54 };
  const r1 = P.publish({ m: 0, map: edit, base, note: 'sofa: shots fly over it, smaller collision', by: 'test', noBuild: true });
  ok(r1.ok && r1.revision === R0 + 1 && /1 changed/.test(r1.summary), 'publishing the edit works: the next revision, "' + r1.summary + '" ' + (r1.errors || []).join(' '));
  const t1 = read('suburb.json'), j1 = JSON.parse(t1), s1 = j1.props.find(p => p.id === sofa.id);
  ok(!!s1.shotsOver === !so0 && s1.shape.w === 22 && j1.revision === R0 + 1 && j1.id === j0.id && j1.name === j0.name, 'the file has the new collision and shots-over, the next revision, the same id and name');
  const d1 = added(t0, t1);
  ok(d1 <= 3, 'the file\'s diff is just the changed lines (' + d1 + ': the sofa, the revision, the date)');
  ok(fs.readdirSync(path.join(SB, '.map-history', 'suburb')).some(f => f.startsWith('r' + R0 + '_')), 'the old version is backed up (.map-history/suburb/r' + R0 + '_…)');
  const log = fs.readFileSync(path.join(SB, 'docs', 'MAP-CHANGES.md'), 'utf8');
  ok(log.includes("Dave's House (`suburb.json`) r" + R0 + ' → r' + (R0 + 1) + ' · 1 changed · sofa: shots fly over it'), 'the change log has a line for it');
  const fp = JSON.parse(fs.readFileSync(path.join(SB, 'docs', 'official-maps.json'), 'utf8'));
  ok(fp.maps[0].revision === R0 + 1 && fp.maps[0].fp === P.hash(JSON.stringify(j1)), 'the official fingerprints are updated');
  // the game reads the published map (a rebuild of the scratch copy) the way the campaign will
  const b = run([path.join(SB, 'tools', 'build.js')]); ok(b.status === 0, 'the scratch copy builds');
  const G = H.loadGame({ html: path.join(SB, 'index.html'), expose: ['bimDoc', 'bimFp', 'BIMF', 'cmBuild', 'mpOpen', 'ZDPUBLIC'] });
  const g = G.bimDoc(0), gs = g.obj.find(o => o.id === sofa.id);
  ok(gs && !!gs.so === !so0 && gs.sh && gs.sh.w === 22 && g.rev === R0 + 1, 'the game\'s campaign map has the sofa\'s new collision and shots fly over it (revision ' + g.rev + ')');
  ok(await G.bimFp(0) === fp.maps[0].fp, 'the game\'s fingerprint of the map matches docs/official-maps.json');
  // ----- refusals -----
  const r2 = P.publish({ m: 0, map: edit, base, note: 'stale', noBuild: true });
  ok(!r2.ok && r2.conflict && read('suburb.json') === t1, 'a draft begun before the last publish is refused, nothing written ("' + (r2.message || '').slice(0, 60) + '…")');
  const bad1 = JSON.parse(t1); delete bad1.playerStart;
  const r3 = P.publish({ m: 0, map: bad1, base: P.hash(t1), noBuild: true });
  ok(!r3.ok && r3.errors.some(e => /player start/.test(e)) && read('suburb.json') === t1, 'a map without a player start is refused');
  const bad0 = JSON.parse(t1); bad0.zombieSpawns = { points: [], zones: [] };
  ok(!P.publish({ m: 0, map: bad0, base: P.hash(t1), noBuild: true }).ok, 'a map whose spawns were all removed is refused');
  const bad2 = JSON.parse(t1); bad2.id = 'something-else';
  ok(!P.publish({ m: 0, map: bad2, base: P.hash(t1), noBuild: true }).ok, 'a map that changes its id is refused');
  const bad3 = JSON.parse(t1); bad3.width = 50;
  ok(!P.publish({ m: 0, map: bad3, base: P.hash(t1), noBuild: true }).ok, 'a map that changes its size is refused');
  ok(!P.publish({ m: 0, map: '{"format":"zombdash-map",', base: P.hash(t1), noBuild: true }).ok, 'a broken file is refused');
  const same = P.publish({ m: 0, map: JSON.parse(t1), base: P.hash(t1), noBuild: true });
  ok(!same.ok && /Nothing changed/.test(same.errors[0]), 'publishing with no changes is refused');
  let th = 0; try { P.publish({ m: 99, map: JSON.parse(t1) }) } catch (e) { th = /not an official map/.test(e.message) }
  ok(th, 'only official map files can be written (map 99 is refused)');
  th = 0; try { P.restore(0, '../../../etc/passwd') } catch (e) { th = /not a backup name/.test(e.message) }
  ok(th, 'a restore can only name a backup file (no paths)');
  ok(read('suburb.json') === t1 && !fs.readdirSync(file('.').replace(/\/\.$/, '')).some(f => /\.tmp-|^\.check-/.test(f)), 'after the refusals the file is untouched and no temp files are left');
  // ----- versions and restore -----
  const h = P.history(0);
  ok(h.length === 1 && h[0].revision === R0 && h[0].map === "Dave's House", 'VERSIONS lists the backup with the map\'s name and revision');
  const r4 = P.restore(0, h[0].name, { noBuild: true });
  const t4 = read('suburb.json'), j4 = JSON.parse(t4);
  ok(r4.ok && j4.revision === R0 + 2 && !!j4.props.find(p => p.id === sofa.id).shotsOver === so0, 'restoring the earlier revision puts the old furniture back, as the revision after');
  ok(added(t0, t4) <= 2, 'after the restore the file differs from the original only in revision and date');
  ok(P.history(0).length === 2, 'the version it replaced (revision 2) is backed up too');
  // ----- every other campaign map (the School included) publishes and restores the same way -----
  {const bad = [];
   for (const e of L.filter(x => x.m !== 0)) {
     const t = read(e.file), j = JSON.parse(t), p0 = (j.props || [])[0]; if (!p0) { bad.push(e.file + ': no props'); continue }
     p0.x += 1; const r = P.publish({ m: e.m, map: j, base: P.hash(t), note: 'test', noBuild: true });
     if (!r.ok) { bad.push(e.file + ': ' + (r.errors || []).slice(0, 2).join('; ')); continue }
     const back = P.restore(e.m, P.history(e.m)[0].name, { noBuild: true }), k = JSON.parse(read(e.file));
     if (!back.ok || k.props[0].x !== JSON.parse(t).props[0].x) bad.push(e.file + ': the restore did not put it back');
   }
   ok(!bad.length, 'every other campaign map (' + (L.length - 1) + ', the School too) publishes an edit and restores it ' + bad.join(' | '))}
  // ----- the helper: serves the game with its key; answers only that page -----
  const dev = require(path.join(SB, 'tools', 'dev.js')); await new Promise(r => dev.server.listen(0, '127.0.0.1', r));
  const port = dev.server.address().port;
  const req = (p, o) => new Promise((res, rej) => { const q = http.request({ host: '127.0.0.1', port, path: p, method: o && o.body ? 'POST' : 'GET', headers: Object.assign({ Host: 'localhost:' + port }, o && o.h || {}) }, r => { let s = ''; r.on('data', c => s += c); r.on('end', () => res({ code: r.statusCode, body: s })) }); q.on('error', rej); if (o && o.body) q.end(JSON.stringify(o.body)); else q.end() });
  const page = await req('/');
  ok(page.code === 200 && page.body.includes('var ZDDEV={"token":"' + dev.TOKEN + '"'), 'the helper serves the game, built from src/, with its key');
  ok((await req('/api/hello')).code === 403, 'without the key the helper refuses');
  ok((await req('/api/hello', { h: { 'X-ZD-Token': dev.TOKEN, Host: 'evil.example:' + port } })).code === 403, 'from another host name it refuses (no DNS rebinding)');
  ok((await req('/api/hello', { h: { 'X-ZD-Token': dev.TOKEN, Origin: 'http://evil.example' } })).code === 403, 'from another site it refuses');
  const hi = JSON.parse((await req('/api/hello', { h: { 'X-ZD-Token': dev.TOKEN } })).body);
  ok(hi.ok && hi.maps.find(m => m.m === 0).revision === R0 + 2, 'with the key it answers (Dave\'s House\'s current revision)');
  const mp = JSON.parse((await req('/api/map?m=0', { h: { 'X-ZD-Token': dev.TOKEN } })).body), e2 = JSON.parse(mp.json);
  e2.props.find(p => p.id === sofa.id).solid = false;
  const pr = JSON.parse((await req('/api/publish', { h: { 'X-ZD-Token': dev.TOKEN, 'Content-Type': 'application/json' }, body: { m: 0, map: e2, base: mp.hash, note: 'walk through the sofa' } })).body);
  ok(pr.ok && pr.revision === R0 + 3 && JSON.parse(read('suburb.json')).props.find(p => p.id === sofa.id).solid === false, 'publishing through the helper works (revision 4, the sofa no longer blocks walking)');
  dev.server.close();
  // ----- in the game: the developer panel only with the helper; drafts kept apart from players' maps -----
  global.__zdOk = ok;
  const errs = H.runSuite(`
  {const T=(c,m)=>__zdOk(c,m);
   T(!mpOn()&&mpCardBtn(0,0)==''&&mpListHead()=='','without the helper the Workshop shows nothing of it (the website)');
   ZDDEV={token:'t0123456789',api:'/api/'};const txt=JSON.stringify(BIMF[0]);let last=null;
   fetch=async(u,o)=>{last={u,o};return{status:200,json:async()=>u.indexOf('map?m=0')>=0?{ok:true,m:0,file:'suburb.json',json:txt,hash:'h1',revision:1}:{ok:true}}};
   T(/EDIT OFFICIAL/.test(wsBuiltins())&&/Developer mode/.test(wsBuiltins()),'with the helper the built-in maps offer EDIT OFFICIAL');
   globalThis.__zdP=mpOpen(0).then(async()=>{T(ED&&ED.off&&ED.off.m===0&&ED.off.base=='h1'&&ED.d.id=='builtin-suburb','EDIT OFFICIAL opens the map itself (not a copy)');
    const o=ED.d.obj.find(q=>!q.dc&&!q.fx&&!q.veh);o.x+=17;const oid=o.id,nx=o.x;
    await edSave();const dr=await msGet('kv','odraft:0');T(dr&&dr.json.props.find(q=>q.id==oid).x==nx&&dr.base=='h1','SAVE DRAFT keeps the draft (with the edit) on this computer');
    const mine=await msGet('maps','builtin-suburb');T(!mine,'an official map is never saved among the player\\'s own maps');
    edTeardown();await mpOpen(0);T(ED.d.obj.find(q=>q.id==oid).x==nx,'opening it again resumes the draft');
    T(typeof mpTop(ED)=='string'&&/PUBLISH/.test(mpTop(ED))&&/VERSIONS/.test(mpTop(ED)),'the editor shows PUBLISH and VERSIONS for an official map');
    await mpPublish(0);T(last&&/publish$/.test(last.u)&&last.o.headers['X-ZD-Token']=='t0123456789'&&JSON.parse(last.o.body).map.props.find(q=>q.id==oid).x==nx,'PUBLISH sends the map, with the helper\\'s key');
    }).catch(e=>T(0,'the developer panel: '+e.message))}
  `, { html: path.join(SB, 'index.html') });
  await global.__zdP;
  ok(!errs || !errs.length, 'the developer panel runs without errors');
  // ----- the hospital's roof (a second level, BIMX): its own card, publishing, and TEST ESCAPE (the real ending, nothing saved) -----
  ok(L.some(e => e.m === 'x18' && e.file === 'hospital-roof.json'), 'the hospital roof is an official map file too (key x18)');
  const errs2 = H.runSuite(`
  {const T=(c,m)=>__zdOk(c,m);ZDDEV={token:'t0123456789',api:'/api/'};const txt=JSON.stringify(BIMX[18]);
   fetch=async(u)=>({status:200,json:async()=>u.indexOf('map?m=x18')>=0?{ok:true,m:'x18',file:'hospital-roof.json',json:txt,hash:'hr',revision:1}:{ok:true}});
   T(/EDIT OFFICIAL/.test(mpLevelCards(0))&&/roof/i.test(mpLevelCards(0))&&/mpOpen\\('x18'\\)/.test(wsBuiltins()),'the Workshop shows the roof\\'s card with EDIT OFFICIAL');
   globalThis.__zdP2=mpOpen('x18').then(async()=>{
    T(ED&&ED.off&&ED.off.m==='x18'&&ED.d.id=='builtin-hospital-roof'&&/TEST ESCAPE/.test(mpTop(ED)),'EDIT OFFICIAL opens the roof itself, with TEST ESCAPE');
    const o=ED.d.obj.find(q=>!q.dc&&!q.fx);o.x+=37;const id=o.id,nx=o.x;
    localStorage[CPK]='keep';const before=JSON.stringify(S);let scored=0,used=null;olScore=()=>{scored=1};const rd=mpRoofDoc;mpRoofDoc=m=>{const d=rd(m);if(d)used=d;return d};
    mpRoofTest();T(PTX&&GMD=='c'&&mapId==18&&ESC&&ESC.el,'TEST ESCAPE starts the campaign ending: hospital, wave 20, the elevator');
    for(let i=0;i<Math.ceil(12/.016)&&!(ESC&&ESC.rf);i++){for(const p of PL)p.hp=p.mx;tick(1)}
    T(ESC&&ESC.rf&&used&&used.obj.find(q=>q.id==id).x==nx,'the elevator rides up and the roof is the draft (the moved prop is where the draft has it)');
    over(1);T(!scored&&localStorage[CPK]=='keep','winning in the test writes no score and keeps the campaign checkpoint');
    ptEnd();T(JSON.stringify(S)===before&&mode=='edit'&&ED&&ED.off.m==='x18'&&GMD!='c','back in the editor with the whole save as it was')
   }).catch(e=>T(0,'the roof test: '+e.message))}
  `, { html: path.join(SB, 'index.html') });
  await global.__zdP2;
  ok(!errs2 || !errs2.length, 'the roof test runs without errors ' + (errs2 || []).slice(0, 2).join(' '));
  // ----- the public build: no developer functionality; the release check catches it if there is -----
  const pub = require(path.join(SB, 'tools', 'build.js')).build({ public: true });
  ok(!/X-ZD-Token|function mpOpen|odraft:/.test(pub) && /var ZDPUBLIC=true;/.test(pub), 'the public build has no official map publishing in it');
  const rc = run([path.join(SB, 'tools', 'release-check.js')]);
  ok(rc.status === 0 && /OK to ship/.test(rc.stdout), 'the release check passes the public build');
  const mt = path.join(SB, 'src', 'js', 'modules.txt'); fs.writeFileSync(mt, fs.readFileSync(mt, 'utf8').replace('dev/map-publish.js @dev', 'dev/map-publish.js'));
  const rc2 = run([path.join(SB, 'tools', 'release-check.js')]);
  ok(rc2.status === 1 && /do not ship/.test(rc2.stdout) && /mpOpen/.test(rc2.stdout), 'the release check fails a public build with the publishing module left in');
} catch (e) { ok(false, 'the suite crashed: ' + (e && e.stack || e)) }
finally { try { fs.rmSync(SB, { recursive: true, force: true }) } catch (e) {} }
done();
})();
