// PUSH TO GITHUB (tools/lib/git-push.js, tools/dev.js /api/git/*, dev/git-push.js) and the Workshop's developer section
// (mpHubPanel in ui/hub-tabs.js). All Git work is in scratch repos: a bare "GitHub", the owner's copy W and another copy O that
// pushes changes meanwhile (Claude, another chat).
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), cp = require('child_process');
const H = require('../../tools/lib/headless'), ROOT = H.ROOT;
const fails = []; let n = 0;
const ok = (c, m) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m) };
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'zd-git-')), GH = path.join(T, 'github.git'), W = path.join(T, 'owner'), O = path.join(T, 'other');
const sh = (cwd, ...a) => { const r = cp.spawnSync('git', a, { cwd, encoding: 'utf8', env: Object.assign({}, process.env, { GIT_TERMINAL_PROMPT: '0' }) }); return (r.stdout || '').trim() };
const nodeIn = (cwd, ...a) => cp.spawnSync(process.execPath, a, { cwd, encoding: 'utf8', timeout: 300000 });
const rd = (d, f) => fs.readFileSync(path.join(d, f), 'utf8'), wr = (d, f, t) => fs.writeFileSync(path.join(d, f), t);
// a prop's x in Dave's House, by id, on its own line (the standard layout: one prop per line)
const moveProp = (d, id, x) => { const f = 'src/maps/suburb.json', t = rd(d, f), re = new RegExp('(\\{"id":"' + id + '"[^\\n]*?"x":)(\\d+)'); if (!re.test(t)) throw new Error('no prop ' + id); wr(d, f, t.replace(re, '$1' + x)) };
const logLine = (d, line) => { const f = 'docs/MAP-CHANGES.md', t = rd(d, f), i = t.indexOf('\n- '); wr(d, f, i < 0 ? t + line + '\n' : t.slice(0, i + 1) + line + '\n' + t.slice(i + 1)) };
(async () => {
try {
  // ----- the repos -----
  sh(T, 'init', '-q', '--bare', '-b', 'main', GH);
  fs.mkdirSync(W);
  for (const d of ['src', 'tools', 'docs']) fs.cpSync(path.join(ROOT, d), path.join(W, d), { recursive: true });
  for (const f of ['index.html', '.gitignore']) fs.copyFileSync(path.join(ROOT, f), path.join(W, f));
  sh(W, 'init', '-q', '-b', 'main'); sh(W, 'config', 'user.name', 'Owner'); sh(W, 'config', 'user.email', 'o@x'); sh(W, 'add', '-A'); sh(W, 'commit', '-q', '-m', 'base');
  sh(W, 'remote', 'add', 'origin', GH); sh(W, 'push', '-q', 'origin', 'main'); sh(W, 'branch', '-q', '--set-upstream-to=origin/main');
  sh(T, 'clone', '-q', GH, O); sh(O, 'config', 'user.name', 'Claude'); sh(O, 'config', 'user.email', 'c@x');
  const G = require(path.join(W, 'tools', 'lib', 'git-push.js'));
  const pid = (rd(W, 'src/maps/suburb.json').match(/\{"id":"(p\w+)","kind":"[a-z0-9_]+","x":\d+/g) || []).map(s => s.match(/"id":"(p\w+)"/)[1]);
  const P1 = pid[0], P2 = pid[Math.floor(pid.length / 2)];   // far apart in the file: two separate changes
  let s = G.status();
  ok(s.ok && s.branch === 'main' && !s.files.length && !s.behind, 'a clean copy: on main, nothing changed, up to date');
  // ----- the owner publishes a map change and pushes it -----
  moveProp(W, P1, 111); logLine(W, '- test · Dave\'s House r2 → r3 · owner'); nodeIn(W, 'tools/build.js');
  s = G.status();
  ok(s.files.some(f => f.path === 'src/maps/suburb.json') && s.files.some(f => f.path === 'docs/MAP-CHANGES.md'), 'the changed files are listed (' + s.files.map(f => f.path).join(', ') + ')');
  const before = rd(W, 'src/maps/suburb.json'), h0 = sh(W, 'rev-parse', 'HEAD');
  let r = G.push({ message: 'test', key: 'wrong' });
  ok(!r.ok && r.stale && rd(W, 'src/maps/suburb.json') === before && sh(W, 'rev-parse', 'HEAD') === h0, 'a push with a stale key is refused, nothing committed');
  r = G.push({ message: 'x', key: s.key });
  ok(!r.ok && /commit message/.test(r.errors[0]), 'a push needs a commit message');
  // meanwhile Claude pushes another change (a doc, a log line, and a different prop in the same map, plus a rebuilt index.html)
  wr(O, 'docs/NOTES.md', rd(O, 'docs/NOTES.md') + '\n- from the other copy\n'); logLine(O, '- test · Claude\'s line'); moveProp(O, P2, 222);
  wr(O, 'src/js/modules.txt', rd(O, 'src/js/modules.txt'));   // unchanged source...
  wr(O, 'src/css/game.css', rd(O, 'src/css/game.css') + '\n/* other copy */\n'); nodeIn(O, 'tools/build.js');   // ...but a rebuilt index.html that clashes
  sh(O, 'add', '-A'); sh(O, 'commit', '-q', '-m', 'other'); sh(O, 'push', '-q', 'origin', 'main');
  s = G.status();
  ok(s.behind === 1 && s.upstream.includes('index.html') && s.both.includes('src/maps/suburb.json') && !s.both.includes('index.html'), 'GitHub is one change ahead; the shared map file is flagged, generated files are not');
  r = G.push({ message: 'Dave\'s House: moved a prop', key: s.key });
  ok(r.ok && r.combined === 1 && r.blueprints, 'the push combines GitHub\'s newer change and goes through (and to blueprints) ' + (r.errors || []).join(' '));
  const gh = sh(W, 'rev-parse', 'origin/main'), mapNow = rd(W, 'src/maps/suburb.json');
  ok(gh === sh(W, 'rev-parse', 'HEAD') && sh(GH, 'rev-parse', 'main') === gh, 'GitHub\'s main is the owner\'s commit');
  ok(new RegExp('"id":"' + P1 + '"[^\\n]*"x":111').test(mapNow) && new RegExp('"id":"' + P2 + '"[^\\n]*"x":222').test(mapNow), 'both prop moves are in the map (the owner\'s and Claude\'s, different lines)');
  const log = rd(W, 'docs/MAP-CHANGES.md');
  ok(log.includes("Dave's House r2 → r3 · owner") && log.includes("Claude's line") && !/<<<<<<<|>>>>>>>/.test(log), 'the change log keeps both lines');
  ok(nodeIn(W, 'tools/build.js', '--check').status === 0 && rd(W, 'index.html').includes('/* other copy */'), 'index.html is remade from the combined sources');
  ok(sh(W, 'log', '-1', '--format=%an %s') === "Owner Dave's House: moved a prop" && !sh(W, 'status', '--porcelain'), 'committed as the owner, with their message; nothing left over');
  // ----- an overlapping change: nothing is pushed, the owner's files are as they were -----
  sh(O, 'pull', '-q', '--rebase', 'origin', 'main'); moveProp(O, P1, 333); sh(O, 'commit', '-qam', 'other 2'); sh(O, 'push', '-q', 'origin', 'main');
  moveProp(W, P1, 444); const mine = rd(W, 'src/maps/suburb.json'), h1 = sh(W, 'rev-parse', 'HEAD');
  s = G.status(); r = G.push({ message: 'clash', key: s.key });
  ok(!r.ok && r.rolledBack && /suburb\.json/.test(r.errors.join(' ')), 'the same prop changed on GitHub too: refused, the commit undone (' + (r.errors || [])[0].slice(0, 70) + '…)');
  ok(rd(W, 'src/maps/suburb.json') === mine && sh(W, 'rev-parse', 'HEAD') === h1 && /suburb\.json/.test(sh(W, 'status', '--porcelain')) && !fs.existsSync(path.join(W, '.git', 'rebase-merge')), '... the owner\'s file, HEAD and Git are exactly as before');
  ok(sh(GH, 'rev-parse', 'main') === sh(O, 'rev-parse', 'HEAD'), '... and GitHub has only the other change');
  // ----- GitHub refuses the push: rolled back -----
  sh(W, 'checkout', '-q', '--', '.'); sh(W, 'merge', '-q', '--ff-only', 'origin/main');
  fs.writeFileSync(path.join(GH, 'hooks', 'pre-receive'), '#!/bin/sh\necho "denied by test" >&2\nexit 1\n', { mode: 0o755 });
  moveProp(W, P2, 555); const m2 = rd(W, 'src/maps/suburb.json'), h2 = sh(W, 'rev-parse', 'HEAD');
  s = G.status(); r = G.push({ message: 'refused', key: s.key });
  ok(!r.ok && r.rolledBack && /refused/.test(r.errors[0]) && rd(W, 'src/maps/suburb.json') === m2 && sh(W, 'rev-parse', 'HEAD') === h2, 'GitHub refuses: the commit is undone and the files are as they were');
  fs.unlinkSync(path.join(GH, 'hooks', 'pre-receive'));
  // ----- a broken map never goes up -----
  wr(W, 'src/maps/suburb.json', m2.slice(0, -40));   // cut short: not a whole map file
  const hb = sh(W, 'rev-parse', 'HEAD'); s = G.status(); r = G.push({ message: 'broken', key: s.key });
  ok(!r.ok && /does not build|problems/.test(r.errors[0]) && sh(W, 'rev-parse', 'HEAD') === hb && sh(GH, 'rev-parse', 'main') === hb, 'a broken map is never pushed (' + (r.errors || [])[0].slice(0, 90) + ')');
  sh(W, 'checkout', '-q', '--', '.');
  // ----- only on main -----
  sh(W, 'checkout', '-q', '-b', 'side'); s = G.status();
  ok(!s.ok && /branch "side"/.test(s.problems[0]) && !G.push({ message: 'side', key: s.key }).ok, 'not on main: refused');
  sh(W, 'checkout', '-q', 'main'); sh(W, 'branch', '-q', '-D', 'side');
  // ----- get latest: only with nothing of your own to lose -----
  wr(O, 'docs/NOTES.md', rd(O, 'docs/NOTES.md') + '- again\n'); sh(O, 'commit', '-qam', 'other 3'); sh(O, 'push', '-q', 'origin', 'main');
  moveProp(W, P2, 666); s = G.status();
  ok(!G.update({ key: s.key }).ok, 'GET LATEST is refused while you have changes');
  sh(W, 'checkout', '-q', '--', '.'); s = G.status(); r = G.update({ key: s.key });
  ok(r.ok && r.updated === 1 && sh(W, 'rev-parse', 'HEAD') === sh(GH, 'rev-parse', 'main'), 'with no changes it fast-forwards to GitHub');
  // ----- the helper: key, confirm -----
  const dev = require(path.join(W, 'tools', 'dev.js')); await new Promise(res => dev.server.listen(0, '127.0.0.1', res)); const port = dev.server.address().port;
  const req = (p, body, h) => new Promise((res, rej) => { const q = http.request({ host: '127.0.0.1', port, path: p, method: body ? 'POST' : 'GET', headers: Object.assign({ Host: 'localhost:' + port }, h || {}) }, x => { let t = ''; x.on('data', c => t += c); x.on('end', () => res({ code: x.statusCode, j: (() => { try { return JSON.parse(t) } catch (e) { return {} } })() })) }); q.on('error', rej); q.end(body ? JSON.stringify(body) : undefined) });
  ok((await req('/api/git/status')).code === 403, 'the helper refuses git requests without its key');
  moveProp(W, P2, 777); const st = (await req('/api/git/status', null, { 'X-ZD-Token': dev.TOKEN })).j;
  ok(st.ok && st.files.length === 1, 'with the key it shows the changed file');
  const nc = (await req('/api/git/push', { message: 'no confirm', key: st.key }, { 'X-ZD-Token': dev.TOKEN })).j;
  ok(!nc.ok && /Not confirmed/.test(nc.errors[0]) && /suburb/.test(sh(W, 'status', '--porcelain')), 'a push without confirm does nothing');
  const yes = (await req('/api/git/push', { message: 'via the helper', key: st.key, confirm: true }, { 'X-ZD-Token': dev.TOKEN })).j;
  ok(yes.ok && sh(GH, 'log', '-1', '--format=%s', 'main') === 'via the helper', 'confirmed, it pushes');
  dev.server.close();
  // ----- in the game: the Workshop's developer section, and the panel -----
  global.__zdOk = ok;
  const errs = H.runSuite(`
  {const T=(c,m)=>__zdOk(c,m);const page=()=>wsPage('');
   T(!/EDIT OFFICIAL|PUSH TO GITHUB/.test(page()),'without the helper the Workshop page has no developer section');
   ZDDEV={token:'t0123456789',api:'/api/'};const p=page(),N=Object.keys(BIMF).length+Object.keys(BIMX).length,k=(p.match(/EDIT OFFICIAL/g)||[]).length;
   T(k===N&&(p.match(/PUSH TO GITHUB/g)||[]).length===1&&/mpOpen\\(0\\)/.test(p)&&/mpOpen\\('x18'\\)/.test(p),'with the helper: one EDIT OFFICIAL per official map ('+k+' of '+N+', the roof too) and one PUSH TO GITHUB');
   let last=null;fetch=async(u,o)=>{last={u,o};return{status:200,json:async()=>/git\\/status/.test(u)?{ok:true,branch:'main',files:[{path:'src/maps/suburb.json',st:'M'}],ahead:0,behind:2,upstream:['index.html'],both:[],key:'k1',problems:[]}:{ok:true,commit:'abc1234',files:['src/maps/suburb.json'],combined:2,blueprints:true}}};
   globalThis.__zdP=(async()=>{await gpOpen();const box=()=>document.getElementById('gpx').innerHTML;
    T(/src\\/maps\\/suburb\\.json/.test(box())&&/2 newer changes/.test(box())&&/REVIEW AND PUSH/.test(box()),'the panel lists the changed file and GitHub\\'s newer changes');
    gpReview();T(/Write a short commit message/.test(box()),'it wants a commit message first');
    GPS.msg='Dave\\'s House tweak';gpReview();T(/Push to GitHub\\?/.test(box())&&/1 file/.test(box()),'then it asks once more, saying what will happen');
    await gpPush();const b=JSON.parse(last.o.body);T(/git\\/push$/.test(last.u)&&b.confirm===true&&b.key=='k1'&&b.message=='Dave\\'s House tweak'&&/abc1234/.test(box()),'PUSH TO GITHUB sends the message, the key and the confirm, and shows the commit');
    gpClose();T(GPS===null,'the panel closes')})().catch(e=>T(0,'the panel: '+e.message))}
  `, { html: path.join(ROOT, 'index.html') });
  await global.__zdP;
  ok(!errs || !errs.length, 'the developer section and panel run without errors ' + (errs || []).slice(0, 2).join(' '));
} catch (e) { ok(false, 'the suite crashed: ' + (e && e.stack || e)) }
finally { try { fs.rmSync(T, { recursive: true, force: true }) } catch (e) {} }
console.log('TOTAL fails ' + fails.length + ' of ' + n); process.exit(0);
})();
