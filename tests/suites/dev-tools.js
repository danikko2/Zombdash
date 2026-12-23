// The shared development tools: the headless loader (tools/lib/headless.js, which this suite itself uses),
// the asset catalog (tools/catalog.js, docs/ASSETS.md up to date) and the map checker on every shipped map file.
// It is also the smallest example of a suite written with runSuite: copy it to start a new one.
const path = require('path'), { spawnSync } = require('child_process');
const H = require('../../tools/lib/headless');
const ROOT = H.ROOT, html = process.argv[2] || path.join(ROOT, 'index.html');
const sh = (args) => spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8', timeout: 300000 });
const pre = [];
const pass = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) pre.push(m) };

// ----- tools run from the command line -----
{
  const r = sh([path.join(ROOT, 'tools', 'catalog.js'), '--check']);
  pass(r.status === 0, 'docs/ASSETS.md is up to date with the game (if not: node tools/catalog.js) ' + (r.stdout || '').trim());
  const s = sh([path.join(ROOT, 'tools', 'catalog.js'), 'sofa']);
  pass(s.status === 0 && /Sofa/.test(s.stdout) && /Living room/.test(s.stdout), 'catalog search finds the sofa in the living room props');
  const fs = require('fs'), maps = fs.readdirSync(path.join(ROOT, 'src', 'maps')).filter(f => f.endsWith('.json')).map(f => path.join(ROOT, 'src', 'maps', f));
  const c = sh([path.join(ROOT, 'tools', 'check-map.js'), ...maps]);
  pass(c.status === 0, 'check-map finds no errors in the ' + maps.length + ' shipped map files' + (c.status ? ': ' + (c.stdout || '').split('\n').filter(l => /error/i.test(l)).slice(0, 4).join(' | ') : ''));
}

// ----- one global scope: no name twice (tv: the old flat television and the opening scene's, never used together) -----
{
  const D = require('../../tools/lib/dup-names').dupNames(ROOT).filter(d => d[0] != 'tv');
  pass(!D.length, 'no two modules declare the same function ' + D.map(d => d[0] + ' (' + d[1].join(', ') + ')').join('; '));
}

// ----- loadGame: globals for tools -----
{
  const G = H.loadGame({ html, expose: ['WP', 'CH', 'MP', 'edAssets', 'nope'] });
  pass(G.WP.length > 0 && G.CH[0].n == 'Dave' && G.MP[0].n == "Dave's House", 'loadGame exposes the game tables');
  pass(G.edAssets().length > 500 && G.nope === undefined, 'game functions work; an unknown name comes back undefined');
}

// ----- runSuite: the game in a test, with the shared helpers -----
const errs = H.runSuite(`
boot();
ok(typeof ok=='function'&&typeof tick=='function'&&typeof secs=='function'&&typeof key=='function'&&typeof near=='function','the helpers are there');
setGM('f');mapId=0;sel=0;start();
ok(mode=='play'&&P&&P.hp>0,'a Free Play run starts on Dave\\'s House');
BRK=null;wave=1;zs=[];nextWave();secs(6);
ok(zs.length>0,'zombies come once the wave starts ('+zs.length+')');
const x0=P.x;for(const f of winL.keydown||[])f({key:'d',code:'KeyD',target:null,preventDefault(){}});secs(.5);for(const f of winL.keyup||[])f({key:'d',code:'KeyD',target:null,preventDefault(){}});
ok(P.x!=x0,'the keyboard moves the player');
ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
`, { html });
console.log('TOTAL fails', pre.length + errs.length);
