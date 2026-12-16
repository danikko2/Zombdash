#!/usr/bin/env node
// Release check for public builds (Steam, any public download): builds the public version in memory and fails if developer
// functionality is in it, or if the game can't run without it.
//   node tools/release-check.js            → a report; exit code 1 on any problem
//   node tools/release-check.js --list     → also lists the developer modules and what they declare
//   node tools/release-check.js --strict   → developer tools still in the build (warnings) fail it too: use this for Steam
// Checks:
//   1. no module marked @dev in src/js/modules.txt is in the build (every name a @dev module declares is undeclared in it)
//   2. nothing in the public code still uses one of those names, except behind a "typeof NAME" check
//   3. none of the developer markers below (the map helper's key header, draft store keys, publish requests) is in it
//   4. it is marked public (ZDPUBLIC) and it starts: every official map builds and plays a few seconds headless, and the
//      Workshop's built-in list offers no EDIT OFFICIAL
// Add a marker here when a new developer tool has a string that must never ship.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const { build, modules, ROOT } = require('./build');
const MARKERS = ['X-ZD-Token', 'odraft:', "'publish'", 'tools/dev.js still running', 'git/push', 'git/update', 'props/publish', 'props/revert', 'prefabs/publish', 'chars/publish', 'chars/revert', 'weapons/publish', 'weapons/revert', 'weapons/add', 'weapons/remove'];
// top-level declarations: this codebase starts each one at the beginning of a line (names inside functions are mid-line)
const DECL = [/^(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(/gm, /^(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/gm];
const declared = t => { const s = new Set(); for (const re of DECL) { re.lastIndex = 0; let r; while ((r = re.exec(t))) s.add(r[1]) } return s };
const problems = [], notes = [];
const dev = modules().filter(x => x.dev), pub = build({ public: true });
const names = new Map();
for (const { f } of dev) { const t = fs.readFileSync(path.join(ROOT, 'src', 'js', f), 'utf8'); for (const n of declared(t)) names.set(n, f) }
const pubDecl = declared(pub);
for (const [n, f] of names) if (pubDecl.has(n)) problems.push('"' + n + '" (declared in the developer module ' + f + ') is declared in the public build');
// uses of a developer name outside a typeof check, in the public code (strings and comments aside: a rough scan, good enough)
const code = pub.slice(pub.lastIndexOf('<script>'));
for (const [n, f] of names) {
  if (n.length < 4) continue;
  const re = new RegExp('(^|[^\\w$.\'"])' + n.replace(/\$/g, '\\$') + '(?![\\w$])', 'g'); let r, bad = 0, at = '';
  while ((r = re.exec(code))) { const before = code.slice(Math.max(0, r.index - 200), r.index + r[1].length); if (/typeof\s*$/.test(before) || new RegExp('typeof\\s+' + n.replace(/\$/g, '\\$') + '\\s*[=!]=').test(before)) continue; bad++; if (!at) at = code.slice(Math.max(0, r.index - 50), r.index + n.length + 30).replace(/\s+/g, ' ') }
  if (bad) problems.push('the public code uses "' + n + '" (from the developer module ' + f + ') ' + bad + '× without a typeof check, e.g. …' + at + '…');
}
for (const m of MARKERS) if (pub.includes(m)) problems.push('developer marker found in the public build: ' + m);
if (!/var ZDPUBLIC=true;/.test(pub)) problems.push('the build is not marked public (ZDPUBLIC)');
// it runs
const tmp = path.join(os.tmpdir(), 'zd-public-' + process.pid + '.html'); fs.writeFileSync(tmp, pub);
try {
  const { loadGame } = require('./lib/headless');
  const G = loadGame({ html: tmp, expose: ['BIMF', 'bimBuild', 'wsBuiltins', 'mpOpen', 'ZDDEV', 'MP'] });
  if (G.mpOpen !== undefined) problems.push('official map publishing (mpOpen) is in the public build');
  try { const h = G.wsBuiltins(); if (/EDIT OFFICIAL/.test(h)) problems.push('the Workshop offers EDIT OFFICIAL in the public build') } catch (e) { problems.push('the Workshop list fails: ' + e.message) }
  for (const m of Object.keys(G.BIMF || {}).map(Number)) { try { G.bimBuild(m) } catch (e) { problems.push('official map ' + m + ' does not build in the public build: ' + e.message) } }
  const { runSuite } = require('./lib/headless');
  const errs = runSuite(`boot();setGM('f');for(const m of [0,3,18]){mapId=m;S.mp=m;start();for(let i=0;i<240;i++)upd(1/60);drawW()}`, { html: tmp });
  if (errs && errs.length) problems.push('the public build fails while playing: ' + errs.slice(0, 3).join(' | '));
} catch (e) { problems.push('the public build does not start: ' + (e && e.stack || e).toString().split('\n').slice(0, 3).join(' | ')) }
finally { try { fs.unlinkSync(tmp) } catch (e) {} }
// developer tools that are still in public builds (src/js/dev/ modules not marked @dev yet): warnings, failures with --strict
// dev/test-room.js stays in public builds for good: it is the Workshop's test area (TEST IN GAME in the Sprite Editor), and
// its test-mode extras are behind S.dev. (It still leans on dev/test-switches.js and dev/balance-editor.js at load time: give
// it typeof guards before those two are ever marked @dev.)
const KEEP = ['dev/test-room.js'], still = modules().filter(x => !x.dev && /^dev\//.test(x.f) && !KEEP.includes(x.f)).map(x => x.f);
if (process.argv.includes('--list')) for (const { f } of dev) notes.push('developer module ' + f + ': ' + [...names].filter(x => x[1] === f).map(x => x[0]).join(', '));
console.log('Release check · public build ' + (pub.length / 1024 / 1024).toFixed(2) + ' MB · ' + dev.length + ' developer module(s) left out: ' + dev.map(x => x.f).join(', '));
for (const n of notes) console.log('  ' + n);
if (still.length) { console.log('  ⚠ still in the public build (test mode tools; make them @dev before a Steam release): ' + still.join(', ')); if (process.argv.includes('--strict')) problems.push(still.length + ' developer tool module(s) still in the build') }
if (problems.length) { for (const p of problems) console.log('  ✖ ' + p); console.log(problems.length + ' problem(s): do not ship this build.'); process.exit(1) }
console.log('  ✔ no developer functionality, and it runs. OK to ship.');
