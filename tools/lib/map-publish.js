// Official map publishing: the part of the developer map workflow that touches files. Used by tools/dev.js (the local helper the
// Map Workshop talks to) and by tools/map-normalise.js and the tests. Plain Node, no packages.
//
//   officialMaps()                     → [{m, file, path}] the campaign's map files, from BIMF in src/js/world/builtin-maps.js, and
//                                        their other levels from BIMX (m = 'x18': the hospital's roof, 'x18g': its garage)
//   canonical(textOrObj)               → the map as the game reads and writes it, in the standard layout (tools/lib/map-text.js)
//   check(text)                        → {errors, warnings, notes} from tools/check-map.js (the same checks as the CLI)
//   publish({m, map, base, note, force, by})
//                                      → writes the map into its official file: checks it first (errors block), refuses when the
//                                        file changed since the draft began (base = the hash the draft started from) unless force,
//                                        backs the old file up, writes safely (a temp file, then a rename), counts the revision up,
//                                        adds a line to docs/MAP-CHANGES.md and rebuilds index.html
//   history(m) / restore(m, name)      → the backups of a map, newest first; put one back (itself a publish, so it is checked,
//                                        backed up and logged too)
//   hash(text)                         → the fingerprint used for drafts and for official-map checks online (sha256, 16 hex)
//
// Safety: only the files BIMF names can be written, and only inside src/maps/. Backups go to .map-history/<file>/ (kept out of Git,
// the last 30 per map). Nothing is committed or pushed: the change shows up in `git diff` for you to review.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process');
const { mapText } = require('./map-text');
const ROOT = path.join(__dirname, '..', '..'), MAPS = path.join(ROOT, 'src', 'maps'), HIST = path.join(ROOT, '.map-history');
const LOG = path.join(ROOT, 'docs', 'MAP-CHANGES.md'), KEEP = 30;

const hash = t => crypto.createHash('sha256').update(String(t)).digest('hex').slice(0, 16);
function officialMaps() {
  const src = fs.readFileSync(path.join(ROOT, 'src', 'js', 'world', 'builtin-maps.js'), 'utf8');
  const line = /const BIMF=\{([^\n]*)\};/.exec(src); if (!line) throw new Error('BIMF not found in builtin-maps.js');
  const out = [], re = /(\d+):\{\{json:maps\/([\w.-]+\.json)\}\}/g; let r;
  while ((r = re.exec(line[1]))) out.push({ m: +r[1], file: r[2], path: path.join(MAPS, r[2]) });
  // other levels (BIMX: the hospital's roof, its garage), keyed "x" + their key there (18, '18g'): the map's number, and a letter
  const lx = /const BIMX=\{([^\n]*)\};/.exec(src), rx = /'?(\d+\w*)'?:\{\{json:maps\/([\w.-]+\.json)\}\}/g; if (lx) while ((r = rx.exec(lx[1]))) out.push({ m: 'x' + r[1], file: r[2], path: path.join(MAPS, r[2]), level: 2, of: parseInt(r[1]) })
  return out;
}
function mapFile(m) {
  const e = officialMaps().find(x => String(x.m) === String(m)); if (!e) throw new Error('map ' + m + ' is not an official map file');
  const real = path.resolve(e.path); if (path.dirname(real) !== path.resolve(MAPS)) throw new Error('refused: ' + e.file + ' is outside src/maps');
  return e;
}
// the game's own reader and writer, loaded once from the built index.html
let G = null;
function game() {
  if (G) return G;
  const { loadGame } = require('./headless');
  G = loadGame({ html: path.join(ROOT, 'index.html'), expose: ['cmRead', 'cmWrite', 'MP'] });
  if (!G.cmRead || !G.cmWrite) throw new Error('could not load the game (run node tools/build.js)');
  return G;
}
// 'revision' just after 'version' (cmWrite keeps unknown top-level fields first; this keeps the file tidy either way)
function order(o) { const k = Object.keys(o), out = {}; for (const x of ['format', 'version', 'revision']) if (x in o) out[x] = o[x]; for (const x of k) if (!(x in out)) out[x] = o[x]; return out }
function canonical(x) {
  const txt = typeof x === 'string' ? x : JSON.stringify(x), r = game().cmRead(txt);
  if (!r.doc) throw Object.assign(new Error('the map could not be read: ' + (r.errors || []).join('; ')), { errors: r.errors || [] });
  return mapText(order(game().cmWrite(r.doc)));
}
function check(text) {
  const tmp = path.join(MAPS, '.check-' + process.pid + '-' + Date.now() + '.json');
  fs.writeFileSync(tmp, text);
  try {
    const r = cp.spawnSync(process.execPath, [path.join(ROOT, 'tools', 'check-map.js'), '--json', tmp], { encoding: 'utf8', maxBuffer: 64 << 20 });
    const j = JSON.parse(r.stdout || '[]')[0] || { errors: ['check-map gave no answer: ' + (r.stderr || '').slice(0, 300)] };
    return { errors: j.errors || [], warnings: j.warnings || [], notes: j.notes || [] };
  } finally { try { fs.unlinkSync(tmp) } catch (e) {} }
}
// campaign rules on top of check-map: the map keeps its identity and size, and still has a start and its zombies' way in
function campaignErrors(oldJ, newJ) {
  const E = [];
  if (newJ.id !== oldJ.id) E.push('The map\'s id changed (' + oldJ.id + ' → ' + newJ.id + '). An official map keeps its id: progress, slots and leaderboards use it.');
  if (newJ.format !== 'zombdash-map') E.push('Not a Zombdash map file.');
  if (!newJ.playerStart || typeof newJ.playerStart.x !== 'number') E.push('The map has no player start.');
  // spawns: maps without any use the map's edges; a map that had some and now has none was probably emptied by accident
  const nsp = o => { const q = o.zombieSpawns || {}; return (q.points || []).length + (q.zones || []).length };
  if (nsp(oldJ) && !nsp(newJ)) E.push('All the zombie spawn points and zones were removed. Leave at least one, or ask Claude if the map should use its edges.');
  if (newJ.width !== oldJ.width || newJ.height !== oldJ.height) E.push('The map\'s size changed (' + oldJ.width + '×' + oldJ.height + ' → ' + newJ.width + '×' + newJ.height + '). Resize official maps with Claude, so code that places things on them is checked too.');
  return E;
}
// what changed, by id, for the log and the report
const LISTS = ['props', 'vehicles', 'walls', 'decals', 'effects', 'areas', 'paths', 'features'];
function summary(a, b) {
  const out = [];
  const lists = o => { const m = new Map(); for (const k of LISTS) for (const x of o[k] || []) if (x && x.id != null) m.set(k + ':' + x.id, JSON.stringify(x)); for (const x of (o.zombieSpawns || {}).points || []) if (x && x.id != null) m.set('spawns:' + x.id, JSON.stringify(x)); return m };
  const A = lists(a), B = lists(b); let add = 0, del = 0, chg = 0;
  for (const [k, v] of B) if (!A.has(k)) add++; else if (A.get(k) !== v) chg++;
  for (const k of A.keys()) if (!B.has(k)) del++;
  if (add) out.push(add + ' added'); if (del) out.push(del + ' removed'); if (chg) out.push(chg + ' changed');
  const top = Object.keys(Object.assign({}, a, b)).filter(k => !LISTS.includes(k) && !['revision', 'updated', 'order', 'zombieSpawns'].includes(k) && JSON.stringify(a[k]) !== JSON.stringify(b[k]));
  if (JSON.stringify((a.zombieSpawns || {}).zones) !== JSON.stringify((b.zombieSpawns || {}).zones)) top.push('spawn zones');
  if (top.length) out.push('also ' + top.join(', '));
  return out.join(', ') || 'no changes';
}
function writeSafe(file, text) {
  const real = path.resolve(file); if (path.dirname(real) !== path.resolve(MAPS) || !real.endsWith('.json')) throw new Error('refused to write outside src/maps: ' + file);
  const tmp = real + '.tmp-' + process.pid;
  const fd = fs.openSync(tmp, 'w'); try { fs.writeSync(fd, text); fs.fsyncSync(fd) } finally { fs.closeSync(fd) }
  JSON.parse(fs.readFileSync(tmp, 'utf8'));          // it reads back whole before it replaces anything
  fs.renameSync(tmp, real);
}
function backup(e, text) {
  const dir = path.join(HIST, e.file.replace(/\.json$/, '')); fs.mkdirSync(dir, { recursive: true });
  let j = {}; try { j = JSON.parse(text) } catch (x) {}
  const stamp = new Date().toISOString().replace(/[:.]/g, '-'), name = 'r' + (j.revision || 1) + '_' + stamp + '.json';
  fs.writeFileSync(path.join(dir, name), text);
  const all = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort((x, y) => fs.statSync(path.join(dir, y)).mtimeMs - fs.statSync(path.join(dir, x)).mtimeMs);
  for (const f of all.slice(KEEP)) fs.unlinkSync(path.join(dir, f));
  return name;
}
function log(line) {
  let t = ''; try { t = fs.readFileSync(LOG, 'utf8') } catch (e) {}
  if (!t) t = '# Official map changes\n\nEvery publish and restore from the Map Workshop (newest first). Claude reads this before changing a map.\n\n';
  const i = t.indexOf('\n- '); t = i < 0 ? t + line + '\n' : t.slice(0, i + 1) + line + '\n' + t.slice(i + 1);
  fs.writeFileSync(LOG, t);
}
function rebuild() {
  const r = cp.spawnSync(process.execPath, [path.join(ROOT, 'tools', 'build.js')], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error('the build failed: ' + (r.stderr || r.stdout).slice(0, 400));
  G = null;                                            // the next read uses the new build
}
// o: {m, map (object or text), base (hash the draft began from), note, force, by, restoredFrom, noBuild}
function publish(o) {
  const e = mapFile(o.m), cur = fs.readFileSync(e.path, 'utf8'), curJ = JSON.parse(cur), curHash = hash(cur);
  if (o.base && o.base !== curHash && !o.force)
    return { ok: false, conflict: true, current: curHash, revision: curJ.revision || 1, message: e.file + ' changed after your draft began (now revision ' + (curJ.revision || 1) + '). Your draft is kept. Publishing now would undo that change: reload to see it, or publish anyway.' };
  let text; try { text = canonical(o.map) } catch (x) { return { ok: false, errors: x.errors && x.errors.length ? x.errors : [x.message] } }
  const nj = JSON.parse(text);
  const errs = campaignErrors(curJ, nj);
  const chk = check(text); errs.push(...chk.errors);
  if (errs.length) return { ok: false, errors: errs, warnings: chk.warnings };
  const sum = summary(curJ, nj);
  if (sum === 'no changes' && !o.restoredFrom) return { ok: false, errors: ['Nothing changed: the draft is the same as the published map.'] };
  const rev = (curJ.revision || 1) + 1; nj.revision = rev; nj.updated = new Date().toISOString();
  text = mapText(order(nj));
  const saved = backup(e, cur);
  writeSafe(e.path, text);
  const when = nj.updated.slice(0, 16).replace('T', ' ');
  log('- ' + when + ' · ' + (nj.name || e.file) + ' (`' + e.file + '`) r' + (rev - 1) + ' → r' + rev + ' · ' + (o.restoredFrom ? 'restored ' + o.restoredFrom : sum) + (o.note ? ' · ' + String(o.note).replace(/\s+/g, ' ').slice(0, 200) : '') + (o.by ? ' · ' + o.by : ''));
  if (!o.noBuild) rebuild();
  try { fingerprints() } catch (x) {}
  return { ok: true, file: e.file, revision: rev, summary: sum, backup: saved, hash: hash(text), warnings: chk.warnings, json: nj };
}
function history(m) {
  const e = mapFile(m), dir = path.join(HIST, e.file.replace(/\.json$/, ''));
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => /^r\d+_.*\.json$/.test(f)).map(f => {
    const st = fs.statSync(path.join(dir, f)); let j = {}; try { j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) } catch (x) {}
    return { name: f, revision: j.revision || 1, map: j.name || e.file, saved: st.mtime.toISOString() };
  }).sort((a, b) => b.saved.localeCompare(a.saved));
}
function restore(m, name, o) {
  const e = mapFile(m); if (!/^r\d+_[\w-]+\.json$/.test(String(name))) throw new Error('not a backup name: ' + name);
  const f = path.join(HIST, e.file.replace(/\.json$/, ''), name); if (!fs.existsSync(f)) throw new Error('no such backup: ' + name);
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  return publish(Object.assign({}, o || {}, { m, map: j, force: true, restoredFrom: 'r' + (j.revision || 1) + ' (' + name + ')' }));
}
// the official maps' fingerprints (the same as bimFp in the game) → docs/official-maps.json, for a server to check maps against
function fingerprints(write) {
  const out = { note: 'Official campaign maps: fingerprint = sha256(JSON.stringify(map))[0..16], the same as bimFp(m) in the game. Written by tools/lib/map-publish.js on every publish; regenerate with node tools/map-normalise.js --fingerprints.', maps: {} };
  for (const e of officialMaps()) { const t = fs.readFileSync(e.path, 'utf8'), j = JSON.parse(t); out.maps[e.m] = { file: e.file, name: j.name, revision: j.revision || 1, fp: hash(JSON.stringify(j)) } }
  const text = JSON.stringify(out, null, 1) + '\n'; if (write !== false) fs.writeFileSync(path.join(ROOT, 'docs', 'official-maps.json'), text); return out;
}
function state() { return officialMaps().map(e => { let t = '', j = {}; try { t = fs.readFileSync(e.path, 'utf8'); j = JSON.parse(t) } catch (x) {} return { m: e.m, file: e.file, name: j.name || e.file, revision: j.revision || 1, hash: hash(t) } }) }
module.exports = { fingerprints, officialMaps, canonical, check, publish, history, restore, state, summary, hash, mapText, ROOT, MAPS, HIST, LOG };
