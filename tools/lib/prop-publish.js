// Official prop publishing (Prop Studio's PUBLISH, through tools/dev.js). Plain Node, no packages. Like map publishing:
//   publish({def, note, by}) → a new official prop (src/props/<id>.json) or an edit of a built-in one (src/props/overrides/<kind>.json):
//                             checked by the game's own prVal, the old file backed up (.map-history/props/), written safely, the
//                             revision counted, logged in docs/ASSET-CHANGES.md, index.html rebuilt and docs/ASSETS.md regenerated
//   revert({kind, by})        → a built-in prop back to its code drawing and settings (its override removed, backed up first)
// Nothing is committed: PUSH TO GITHUB (tools/lib/git-push.js) does that.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { mapText } = require('./map-text');
const ROOT = path.join(__dirname, '..', '..'), PROPS = path.join(ROOT, 'src', 'props'), OVR = path.join(PROPS, 'overrides');
const HIST = path.join(ROOT, '.map-history', 'props'), LOG = path.join(ROOT, 'docs', 'ASSET-CHANGES.md'), KEEP = 30;
let G = null;
function game() {
  if (G) return G;
  const { loadGame } = require('./headless');
  G = loadGame({ html: path.join(ROOT, 'index.html'), expose: ['prVal', 'cmOB', 'PRDEF', 'PRSRC', 'PROV', 'edPfVal'] });
  if (!G.prVal) throw new Error('could not load the game (run node tools/build.js)');
  return G;
}
const order = d => { const o = {}; for (const k of ['format', 'version', 'id', 'kind', 'name', 'category', 'rev']) if (k in d) o[k] = d[k]; for (const k of Object.keys(d)) if (!(k in o) && d[k] !== undefined) o[k] = d[k]; return o };
function fileOf(d) {
  const ovr = d.format === 'zombdash-prop-override', name = ovr ? d.kind : d.id;
  if (!/^[a-z0-9_]{1,40}$/.test(String(name))) throw new Error('not a prop name: ' + name);
  const dir = ovr ? OVR : PROPS, f = path.join(dir, name + '.json');
  if (path.dirname(path.resolve(f)) !== path.resolve(dir)) throw new Error('refused: outside src/props');
  return { f, name, ovr };
}
function writeSafe(f, text) { const tmp = f + '.tmp-' + process.pid; fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(tmp, text); JSON.parse(fs.readFileSync(tmp, 'utf8')); fs.renameSync(tmp, f) }
function backup(name, text, rev) {
  const dir = path.join(HIST, name); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'r' + rev + '_' + new Date().toISOString().replace(/[:.]/g, '-') + '.json'), text);
  const all = fs.readdirSync(dir).sort().reverse(); for (const f of all.slice(KEEP)) fs.unlinkSync(path.join(dir, f));
}
function log(line) {
  let t = ''; try { t = fs.readFileSync(LOG, 'utf8') } catch (e) {}
  if (!t) t = '# Official asset changes\n\nEvery prop published or reverted from Prop Studio (newest first). Claude reads this before changing a prop.\n\n';
  const i = t.indexOf('\n- '); t = i < 0 ? t + line + '\n' : t.slice(0, i + 1) + line + '\n' + t.slice(i + 1); fs.writeFileSync(LOG, t);
}
function remake() {
  for (const a of [['tools/build.js'], ['tools/catalog.js']]) { const r = cp.spawnSync(process.execPath, [path.join(ROOT, a[0])], { cwd: ROOT, encoding: 'utf8', timeout: 300000 }); if (r.status !== 0) throw new Error(a[0] + ' failed: ' + String(r.stderr || r.stdout).slice(0, 300)) }
  G = null;
}
const when = () => new Date().toISOString().slice(0, 16).replace('T', ' ');
function publish(o) {
  const v = game().prVal(o.def || {});
  if (!v.ok) return { ok: false, errors: v.errors };
  const d = v.def; let F; try { F = fileOf(d) } catch (e) { return { ok: false, errors: [e.message] } }
  let old = null, oldText = ''; if (fs.existsSync(F.f)) { oldText = fs.readFileSync(F.f, 'utf8'); try { old = JSON.parse(oldText) } catch (e) {} }
  if (!F.ovr && !old && game().cmOB(d.id)) return { ok: false, errors: ['"' + d.id + '" is already a prop: pick another id.'] };
  d.rev = old ? (old.rev || 1) + 1 : 1;
  const text = mapText(order(d));
  if (old) backup(F.name, oldText, old.rev || 1);
  writeSafe(F.f, text);
  log('- ' + when() + ' · ' + (F.ovr ? 'built-in prop edited' : 'prop') + ' ' + (d.name || F.name) + ' (`' + F.name + '`) ' + (old ? 'r' + (old.rev || 1) + ' → r' + d.rev : 'new') + (o.note ? ' · ' + String(o.note).replace(/\s+/g, ' ').slice(0, 200) : '') + (o.by ? ' · ' + o.by : ''));
  if (!o.noBuild) remake();
  return { ok: true, file: path.relative(ROOT, F.f).replace(/\\/g, '/'), rev: d.rev, def: d };
}
function revert(o) {
  const kind = String(o.kind || ''); if (!/^[a-z0-9_]{1,40}$/.test(kind)) return { ok: false, errors: ['not a prop name'] };
  const f = path.join(OVR, kind + '.json'); if (!fs.existsSync(f)) return { ok: false, errors: ['"' + kind + '" has no published edit.'] };
  const t = fs.readFileSync(f, 'utf8'); let j = {}; try { j = JSON.parse(t) } catch (e) {}
  backup(kind, t, j.rev || 1); fs.unlinkSync(f);
  log('- ' + when() + ' · built-in prop ' + (j.name || kind) + ' (`' + kind + '`) back to the built-in drawing and settings' + (o.by ? ' · ' + o.by : ''));
  if (!o.noBuild) remake();
  return { ok: true, kind };
}
// an official prefab (the map editor's Prefabs tab): checked by the game's edPfVal, no player props in it, src/prefabs/<id>.json
const PREFABS = path.join(ROOT, 'src', 'prefabs');
function publishPrefab(o) {
  const P = game().edPfVal ? game().edPfVal(o.prefab || {}) : null;
  if (!P) return { ok: false, errors: ['That isn\'t a prefab the game can read.'] };
  const own = P.items.filter(it => it.t === 'o' && /^u_/.test(String(it.o.k || ''))).map(it => it.o.k);
  if (own.length || P.customProps) return { ok: false, errors: ['It uses props of your own (' + [...new Set(own)].join(', ') + '): publish them as official props first.'] };
  const id = String(o.id || P.id || '').toLowerCase();
  if (!/^[a-z0-9_]{2,40}$/.test(id)) return { ok: false, errors: ['The id may only have lowercase letters, digits and _ (2 to 40).'] };
  const f = path.join(PREFABS, id + '.json');
  if (path.dirname(path.resolve(f)) !== path.resolve(PREFABS)) return { ok: false, errors: ['refused: outside src/prefabs'] };
  let old = null, oldText = ''; if (fs.existsSync(f)) { oldText = fs.readFileSync(f, 'utf8'); try { old = JSON.parse(oldText) } catch (e) {} }
  const out = Object.assign({ format: 'zombdash-prefab', version: 1, id, rev: old ? (old.rev || 1) + 1 : 1 }, P); out.id = id; delete out.off; delete out.customProps;
  const text = mapText(out);
  if (old) backup('prefab_' + id, oldText, old.rev || 1);
  writeSafe(f, text);
  log('- ' + when() + ' · prefab ' + P.n + ' (`' + id + '`) ' + (old ? 'r' + (old.rev || 1) + ' → r' + out.rev : 'new') + (o.note ? ' · ' + String(o.note).replace(/\s+/g, ' ').slice(0, 200) : '') + (o.by ? ' · ' + o.by : ''));
  if (!o.noBuild) remake();
  return { ok: true, file: path.relative(ROOT, f).replace(/\\/g, '/'), rev: out.rev, prefab: out };
}
module.exports = { publish, revert, publishPrefab, ROOT, PROPS, OVR, LOG, PREFABS };
