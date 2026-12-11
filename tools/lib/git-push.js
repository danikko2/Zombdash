// "Push to GitHub" for the developer tools (tools/dev.js → the panel in src/js/dev/git-push.js). Plain Node and the git you already
// use (your own sign-in to GitHub), no packages. Built to be hard to misuse:
//   - only on branch main, never with a rebase or merge half done, never a force push
//   - you see the changed files first; the push only goes ahead with the same files you saw (a key) and your commit message
//   - everything changed is committed together (nothing half-committed); GitHub's newer changes are combined first (rebase), and the
//     generated files that always clash (index.html, the map fingerprints, the change log, the asset list) are remade, not merged
//   - the maps are checked after combining; if anything goes wrong, or GitHub refuses the push, the commit is undone and your files
//     are exactly as they were
//
//   status({fetch})            → {ok, branch, files:[{path, st}], ahead, behind, upstream:[...], both:[...], key, problems:[...]}
//   push({message, key})       → {ok, commit, files, combined, blueprints} or {ok:false, errors, rolledBack}
//   update({key})              → fast-forward to GitHub's main when you have no changes of your own ("Get latest")
// Reuse: any developer tool calls these through tools/dev.js (/api/git/status, /api/git/push, /api/git/update) and opens the panel
// with gpOpen({title, warn}). A new generated file that should be remade rather than merged goes in REMAKE below.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..', '..'), BRANCH = 'main', REMOTE = 'origin';
const ENV = Object.assign({}, process.env, { GIT_TERMINAL_PROMPT: '0', GIT_EDITOR: 'true', GIT_MERGE_AUTOEDIT: 'no' });
function git(args, o) {
  const r = cp.spawnSync('git', args, { cwd: ROOT, env: ENV, encoding: 'utf8', timeout: (o && o.timeout) || 60000, maxBuffer: 64 << 20 });
  if (r.error) return { ok: false, out: '', err: String(r.error.message || r.error) };
  return { ok: r.status === 0, out: o && o.raw ? (r.stdout || '') : (r.stdout || '').trim(), err: (r.stderr || '').trim() };
}
const node = (...a) => { const r = cp.spawnSync(process.execPath, a.map((x, i) => i ? x : path.join(ROOT, x)), { cwd: ROOT, encoding: 'utf8', timeout: 300000 }); if (r.status === 0) return null; const t = String(r.stderr || r.stdout || 'failed').trim().split('\n'); return (t.filter(l => /error|Error|not /.test(l)).slice(-1)[0] || t.slice(-1)[0]).slice(0, 300) };
// generated files: remade from the combined sources instead of merged by hand (order matters: index.html last)
const REMAKE = {
  'docs/MAP-CHANGES.md': p => unionLog(p),
  'docs/ASSET-CHANGES.md': p => unionLog(p),
  'docs/official-maps.json': () => { try { require('./map-publish').fingerprints(); return null } catch (e) { return e.message } },
  'docs/ASSETS.md': () => node('tools/catalog.js'),
  'index.html': () => node('tools/build.js'),
};
// the change log: newest first, one line per publish; keep both sides' lines
function unionLog(p) {
  const f = path.join(ROOT, p), t = fs.readFileSync(f, 'utf8');
  const out = t.replace(/^<<<<<<<[^\n]*\n([\s\S]*?)^=======\n([\s\S]*?)^>>>>>>>[^\n]*\n/gm, (m, a, b) => { const seen = new Set(); return (b + a).split('\n').filter(l => l !== '' && !seen.has(l) && seen.add(l)).join('\n') + '\n' });
  fs.writeFileSync(f, out); return /^(<<<<<<<|>>>>>>>)/m.test(out) ? 'could not combine the change log' : null;
}
const busy = () => ['rebase-merge', 'rebase-apply', 'MERGE_HEAD', 'CHERRY_PICK_HEAD'].some(x => fs.existsSync(path.join(ROOT, '.git', x)));
function changed() {
  const r = git(['status', '--porcelain=v1', '-z', '--untracked-files=all'], { raw: true }); if (!r.ok) return null;   // raw: a leading space is part of the first entry
  const parts = r.out.split('\0').filter(Boolean), files = [];
  for (let i = 0; i < parts.length; i++) { const st = parts[i].slice(0, 2), p = parts[i].slice(3); if (st[0] === 'R' || st[0] === 'C') i++; files.push({ path: p, st: st.trim() || st }) }
  return files.sort((a, b) => a.path.localeCompare(b.path));
}
const list = r => r.ok && r.out ? r.out.split('\n').filter(Boolean) : [];
function status(o) {
  o = o || {};
  const problems = [];
  if (!git(['rev-parse', '--is-inside-work-tree']).ok) return { ok: false, problems: ['This folder is not a Git copy of the game.'] };
  const branch = git(['rev-parse', '--abbrev-ref', 'HEAD']).out;
  if (branch !== BRANCH) problems.push('You are on branch "' + branch + '", not ' + BRANCH + '. Ask Claude to sort the branches out.');
  if (busy()) problems.push('Git has a rebase or merge half done. Ask Claude to finish it.');
  let offline = false;
  if (o.fetch !== false) { const f = git(['fetch', '--quiet', REMOTE, BRANCH], { timeout: 90000 }); if (!f.ok) { offline = true; problems.push('Could not reach GitHub (' + (f.err.split('\n')[0] || 'no answer') + ').') } }
  const files = changed() || [], head = git(['rev-parse', 'HEAD']).out, up = git(['rev-parse', REMOTE + '/' + BRANCH]).out;
  const n = a => +(git(['rev-list', '--count', a]).out || 0);
  const behind = up ? n('HEAD..' + up) : 0, ahead = up ? n(up + '..HEAD') : 0;
  const upstream = up && behind ? list(git(['diff', '--name-only', 'HEAD...' + up])) : [];
  const mine = new Set(files.map(f => f.path).concat(up && ahead ? list(git(['diff', '--name-only', up + '...HEAD'])) : []));
  const both = upstream.filter(p => mine.has(p) && !REMAKE[p]);
  const who = git(['config', 'user.name']).out, mail = git(['config', 'user.email']).out;
  if (!who || !mail) problems.push('Git doesn\'t know your name and email yet: run once  git config --global user.name "Your Name"  and  git config --global user.email you@example.com');
  const key = crypto.createHash('sha256').update(JSON.stringify([branch, head, up, files])).digest('hex').slice(0, 16);
  return { ok: !problems.length, branch, files, ahead, behind, upstream, both, key, problems, offline, who };
}
// the maps changed by this push still read and check out after combining
function checkMaps(paths) {
  const errs = [];
  for (const p of paths) if (/^src\/maps\/[\w.-]+\.json$/.test(p) && fs.existsSync(path.join(ROOT, p))) {
    try { JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8')) } catch (e) { errs.push(p + ' is not a whole map file after combining: ' + e.message); continue }
    const r = cp.spawnSync(process.execPath, [path.join(ROOT, 'tools', 'check-map.js'), '--json', path.join(ROOT, p)], { cwd: ROOT, encoding: 'utf8', timeout: 120000 });
    try { const j = JSON.parse(r.stdout)[0]; for (const e of j.errors || []) errs.push(p + ': ' + e) } catch (e) {}
  }
  return errs;
}
let LOCK = false;
function push(o) {
  o = o || {};
  if (LOCK) return { ok: false, errors: ['A push is already running.'] };
  LOCK = true;
  const msg = String(o.message || '').replace(/\s+/g, ' ').trim();
  let orig = null, mine = null, done = false;
  const undo = why => {
    if (busy()) git(['rebase', '--abort']);
    if (mine) { git(['reset', '-q', '--hard', mine]); git(['reset', '-q', '--soft', orig]); git(['reset', '-q']) }
    return { ok: false, errors: [].concat(why), rolledBack: !!mine };
  };
  try {
    if (msg.length < 3) return { ok: false, errors: ['Write a short commit message (what you changed).'] };
    const s = status({ fetch: true });
    if (!s.ok) return { ok: false, errors: s.problems };
    if (o.key !== s.key) return { ok: false, errors: ['Something changed since you looked (files, or GitHub). Look again, then push.'], stale: true };
    if (!s.files.length && !s.ahead) return { ok: false, errors: ['Nothing to push: no changes.'] };
    // index.html follows src/ (a publish rebuilds it; a hand edit might not have)
    if (node('tools/build.js', '--check')) { const e = node('tools/build.js'); if (e) return { ok: false, errors: ['The game does not build: ' + e] } }
    orig = git(['rev-parse', 'HEAD']).out;
    const files = (changed() || []).map(f => f.path);
    if (files.length) {
      if (!git(['add', '-A']).ok) return undo('Could not stage the files.');
      const c = git(['commit', '-q', '-m', msg]); if (!c.ok) return undo('Could not commit: ' + c.err.split('\n')[0]);
      mine = git(['rev-parse', 'HEAD']).out;
    }
    // GitHub's newer changes first: rebase, remaking the generated files instead of merging them
    let combined = 0;
    if (s.behind) {
      combined = s.behind;
      let r = git(['rebase', '-q', REMOTE + '/' + BRANCH], { timeout: 120000 });
      for (let k = 0; !r.ok && busy() && k < 30; k++) {
        const U = list(git(['diff', '--name-only', '--diff-filter=U']));
        const bad = U.filter(p => !REMAKE[p]);
        if (bad.length) return undo('These files were changed on GitHub too, in the same places as yours: ' + bad.join(', ') + '. Nothing was pushed. Ask Claude to combine them.');
        for (const p of Object.keys(REMAKE)) if (U.includes(p)) { const e = REMAKE[p](p); if (e) return undo('Could not remake ' + p + ': ' + e); git(['add', '--', p]) }
        if (!U.length && !list(git(['diff', '--cached', '--name-only'])).length) r = git(['rebase', '--skip']); else r = git(['rebase', '--continue'], { timeout: 120000 });
      }
      if (busy()) return undo('Could not combine with GitHub\'s newer changes.');
      // the combined sources may need a fresh index.html
      if (node('tools/build.js', '--check')) { const e = node('tools/build.js'); if (e) return undo('The combined game does not build: ' + e); git(['add', 'index.html']); git(['commit', '-q', '--amend', '--no-edit']) }
    }
    const errs = checkMaps(files); if (errs.length) return undo(['A map has problems after combining, so nothing was pushed:'].concat(errs.slice(0, 8)));
    const p = git(['push', '--quiet', REMOTE, 'HEAD:' + BRANCH], { timeout: 180000 });
    if (!p.ok) return undo('GitHub refused the push (' + (p.err.split('\n').find(l => /error|rejected|denied|fatal/i.test(l)) || p.err.split('\n')[0] || 'no answer') + '). Nothing was pushed; your files are as they were.');
    done = true;
    const commit = git(['rev-parse', '--short', 'HEAD']).out;
    const bp = git(['push', '--quiet', REMOTE, 'HEAD:blueprints'], { timeout: 180000 });   // the old branch kept in step (CLAUDE.md); never forced
    return { ok: true, commit, files, combined, blueprints: bp.ok, message: msg };
  } catch (e) { return done ? { ok: true, note: String(e.message || e) } : undo('Something went wrong: ' + (e && e.message || e)) }
  finally { LOCK = false }
}
// "Get latest": only when you have nothing of your own to lose (no changes, nothing unpushed)
function update(o) {
  const s = status({ fetch: true });
  if (!s.ok) return { ok: false, errors: s.problems };
  if (o && o.key && o.key !== s.key) return { ok: false, errors: ['Something changed since you looked. Look again.'], stale: true };
  if (s.files.length || s.ahead) return { ok: false, errors: ['You have changes of your own: push them first (they are combined with GitHub\'s then).'] };
  if (!s.behind) return { ok: true, updated: 0 };
  const r = git(['merge', '--ff-only', '-q', REMOTE + '/' + BRANCH]);
  return r.ok ? { ok: true, updated: s.behind } : { ok: false, errors: ['Could not get the latest: ' + r.err.split('\n')[0]] };
}
module.exports = { status, push, update, REMAKE, ROOT };
