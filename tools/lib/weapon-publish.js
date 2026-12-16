// Applying a weapon from the Weapon Editor (APPLY TO THE GAME, through tools/dev.js). Plain Node, no packages.
// Like map, prop and character publishing, but a weapon's own tables and drawn art are never rewritten: what the editor
// changed is kept beside them, by weapon number, in the generated file src/js/data/weapon-edits.js (const WPED = {…}),
// which weapons/weapon-custom.js lays over the tables when the game loads. So the original is always still in the source.
//   publish({i, name, look, st, note, by}) → WPED[i] gets the look sent ({w, h, b64 of RGBA, pts, cls, hold, kick}; left as it
//       was when none is sent) and the numbers sent (merged over the ones already there; each kept inside the range
//       weapon-custom.js's WXF gives it). The file being replaced is backed up (.map-history/weapons/, on this computer),
//       the change is logged in docs/ASSET-CHANGES.md, index.html is rebuilt and the asset catalog (docs/ASSETS.md) regenerated.
//   revert({i, name, by}) → WPED[i] removed (the file backed up first). Not for an added weapon: that is remove().
//   add({i, from, name, look, st, note, by}) → a NEW weapon for every player: WPED[i] = {from, the look, every number}. i must be
//       the next weapon number (the tables' count, read from data/tables.js, plus the weapons already added), because saves
//       keep guns by number and an added weapon keeps its number for good. It fires the way weapon `from` does.
//   remove({i, name, by}) → an added weapon taken out again. Only the newest one, so no other weapon's number moves.
//   state()               → {edited: [weapon numbers], entries}
// Nothing is committed: PUSH TO GITHUB (tools/lib/git-push.js) does that.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), FILE = path.join(ROOT, 'src', 'js', 'data', 'weapon-edits.js'), CUSTOM = path.join(ROOT, 'src', 'js', 'weapons', 'weapon-custom.js');
const HIST = path.join(ROOT, '.map-history', 'weapons'), LOG = path.join(ROOT, 'docs', 'ASSET-CHANGES.md'), KEEP = 40, MARK = 'const WPED = ';
const TABLES = path.join(ROOT, 'src', 'js', 'data', 'tables.js');
const CLS = ['pistol', 'rifle', 'heavy'], HOLD = ['extend', 'chest', 'shoulder', 'hip', 'over'];
const when = () => new Date().toISOString().slice(0, 16).replace('T', ' ');
const clean = (t, n) => String(t == null ? '' : t).replace(/[<>&"`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
// the editable numbers and their ranges: the one list in weapons/weapon-custom.js
function fields() { const t = fs.readFileSync(CUSTOM, 'utf8'), a = t.indexOf('const WXF = ['), b = t.indexOf('];', a); if (a < 0 || b < 0) throw new Error('WXF not found in weapons/weapon-custom.js'); return new Function('return ' + t.slice(a + 12, b + 1))() }
function read() { const t = fs.readFileSync(FILE, 'utf8'), a = t.lastIndexOf(MARK); if (a < 0) throw new Error('src/js/data/weapon-edits.js has no "' + MARK.trim() + '"'); const j = JSON.parse(t.slice(a + MARK.length).replace(/;\s*$/, '')); if (!j || typeof j != 'object' || Array.isArray(j)) throw new Error('weapon-edits.js does not hold an object'); return { head: t.slice(0, a), j } }
function write(head, j) {
  const keys = Object.keys(j).sort((a, b) => a - b), body = keys.length ? '{\n' + keys.map(k => ' ' + JSON.stringify(k) + ': ' + JSON.stringify(j[k])).join(',\n') + '\n}' : '{}';
  const out = head + MARK + body + ';\n'; new Function(out + '\nreturn WPED');   // it must still be code
  try { fs.mkdirSync(HIST, { recursive: true }); fs.writeFileSync(path.join(HIST, new Date().toISOString().replace(/[:.]/g, '-') + '.js'), fs.readFileSync(FILE)); const all = fs.readdirSync(HIST).sort().reverse(); for (const f of all.slice(KEEP)) fs.unlinkSync(path.join(HIST, f)) } catch (e) { throw new Error('the backup could not be written: ' + e.message) }
  const tmp = FILE + '.tmp-' + process.pid; fs.writeFileSync(tmp, out); fs.renameSync(tmp, FILE);
}
function log(line) {
  let t = ''; try { t = fs.readFileSync(LOG, 'utf8') } catch (e) {}
  if (!t) t = '# Official asset changes\n\nEvery official asset published or reverted from the Workshop (newest first). Claude reads this before changing one.\n\n';
  const i = t.indexOf('\n- '); t = i < 0 ? t + line + '\n' : t.slice(0, i + 1) + line + '\n' + t.slice(i + 1); fs.writeFileSync(LOG, t);
}
// the asset catalog (docs/ASSETS.md) lists every gun by name: keep it in step (a failure here is not fatal)
function recat() { try { cp.spawnSync(process.execPath, [path.join(ROOT, 'tools', 'catalog.js')], { cwd: ROOT, encoding: 'utf8', timeout: 300000 }) } catch (e) {} }
function remake() { const r = cp.spawnSync(process.execPath, [path.join(ROOT, 'tools', 'build.js')], { cwd: ROOT, encoding: 'utf8', timeout: 300000 }); if (r.status !== 0) throw new Error('tools/build.js failed: ' + String(r.stderr || r.stdout).slice(0, 300)) }
const num = (v, f) => { v = +v; if (!isFinite(v)) return null; v = Math.max(f[3], Math.min(f[4], v)); return f[5] >= 1 ? Math.round(v) : Math.round(v * 1000) / 1000 };
const pt = v => Array.isArray(v) && v.length == 2 && v.every(n => typeof n == 'number' && isFinite(n) && Math.abs(n) < 400) ? [Math.round(v[0] * 100) / 100, Math.round(v[1] * 100) / 100] : null;
// the look sent, checked: → {art, pts, cls, hold, kick} or an error string
function look(L) {
  if (!L || typeof L != 'object') return 'The picture did not arrive.'; const w = L.w | 0, h = L.h | 0; if (w < 2 || h < 1 || w > 96 || h > 64) return 'A weapon\'s picture is between 2 × 1 and 96 × 64 pixels; this is ' + w + ' × ' + h + '.';
  let d; try { d = Buffer.from(String(L.b64 || ''), 'base64') } catch (e) { return 'The picture did not arrive whole.' } if (d.length !== w * h * 4) return 'The picture did not arrive whole.';
  let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; if (!n) return 'The picture is empty.';
  const P = L.pts || {}, p = pt(P.p), t = pt(P.t); if (!p || !t) return 'It needs a grip and a barrel tip.';
  const pts = { p, t }; for (const k of ['f', 's', 'o']) { const v = pt(P[k]); if (v) pts[k] = v }
  if (!CLS.includes(L.cls)) return 'Unknown kind of gun: ' + clean(L.cls, 20); if (!HOLD.includes(L.hold)) return 'Unknown hold: ' + clean(L.hold, 20);
  const o = { art: { w, h, b64: d.toString('base64') }, pts, cls: L.cls, hold: L.hold }; if (L.kick != null && isFinite(+L.kick)) o.kick = Math.max(0, Math.min(8, Math.round(+L.kick * 10) / 10)); return o;
}
function numbers(st) {
  const o = {}, F = fields(); if (!st || typeof st != 'object') return o;
  for (const f of F) if (st[f[0]] != null) { const v = num(st[f[0]], f); if (v != null) o[f[0]] = v }
  if (typeof st.n == 'string' && clean(st.n, 24)) o.n = clean(st.n, 24);
  if (typeof st.amt == 'string' && /^[a-z0-9_]{1,12}$/i.test(st.amt)) o.amt = st.amt; if (typeof st.fsn == 'string' && /^[a-z0-9_]{1,24}$/i.test(st.fsn)) o.fsn = st.fsn;
  if (st.nf != null) o.nf = st.nf ? 1 : 0;
  if (st.x && typeof st.x == 'object') { const x = {}; for (const k of Object.keys(st.x).slice(0, 24)) if (/^[a-z][a-z0-9]{0,7}$/i.test(k) && isFinite(+st.x[k]) && Math.abs(+st.x[k]) < 1e6) x[k] = Math.round(+st.x[k] * 1000) / 1000; if (Object.keys(x).length) o.x = x }
  return o;
}
function publish(o) {
  o = o || {}; const i = +o.i; if (!Number.isInteger(i) || i < 0 || i > 63) return { ok: false, errors: ['Not a weapon number: ' + clean(o.i, 12)] };
  let R, st, L = null; try { R = read(); st = numbers(o.st) } catch (e) { return { ok: false, errors: [e.message] } }
  if (o.look != null) { L = look(o.look); if (typeof L == 'string') return { ok: false, errors: [L] } }
  if (!L && !Object.keys(st).length) return { ok: false, errors: ['Nothing was sent to change.'] };
  const cur = R.j[i] || {}, next = Object.assign({}, cur); if (L) { delete next.kick; Object.assign(next, L) }
  if (Object.keys(st).length) { next.st = Object.assign({}, cur.st || {}, st); if (st.x) next.st.x = Object.assign({}, (cur.st && cur.st.x) || {}, st.x) }
  if (JSON.stringify(next) === JSON.stringify(cur)) return { ok: false, errors: ['Nothing differs from what is already applied.'] };
  R.j[i] = next; try { write(R.head, R.j) } catch (e) { return { ok: false, errors: [e.message] } }
  const what = [L ? 'look' : '', Object.keys(st).length ? 'numbers (' + Object.keys(st).filter(k => k != 'x').concat(st.x ? Object.keys(st.x) : []).join(', ') + ')' : ''].filter(Boolean).join(' and ');
  log('- ' + when() + ' · weapon ' + i + (o.name ? ' `' + clean(o.name, 24) + '`' : '') + ' changed in the Weapon Editor: ' + what + (o.note ? ' · ' + clean(o.note, 200) : '') + (o.by ? ' · ' + clean(o.by, 60) : ''));
  if (!o.noBuild) { try { remake() } catch (e) { return { ok: false, errors: ['Written, but the game did not rebuild: ' + e.message] } } recat() }
  return { ok: true, file: 'src/js/data/weapon-edits.js', i, look: L ? 1 : 0, numbers: Object.keys(st) };
}
function revert(o) {
  o = o || {}; const i = +o.i; if (!Number.isInteger(i) || i < 0 || i > 63) return { ok: false, errors: ['Not a weapon number: ' + clean(o.i, 12)] };
  let R; try { R = read() } catch (e) { return { ok: false, errors: [e.message] } } if (!R.j[i]) return { ok: false, errors: ['That weapon has no applied changes, so the game already has its original.'] };
  if (R.j[i].from != null) return { ok: false, errors: ['That weapon was added from the Weapon Editor: it has no original to go back to. REMOVE FROM THE GAME takes it out.'] };
  delete R.j[i]; try { write(R.head, R.j) } catch (e) { return { ok: false, errors: [e.message] } }
  log('- ' + when() + ' · weapon ' + i + (o.name ? ' `' + clean(o.name, 24) + '`' : '') + ' put back to its original' + (o.by ? ' · ' + clean(o.by, 60) : ''));
  if (!o.noBuild) { try { remake() } catch (e) { return { ok: false, errors: ['Written, but the game did not rebuild: ' + e.message] } } recat() }
  return { ok: true, file: 'src/js/data/weapon-edits.js', i };
}
// how many weapons the tables hold themselves (the WP list in data/tables.js), or 0 when it can't be read
function baseCount() { try { const t = fs.readFileSync(TABLES, 'utf8'), a = t.indexOf('const WP=['); if (a < 0) return 0; let d = 0, n = 0; for (let k = a + 9; k < t.length; k++) { const c = t[k]; if (c == '[' || c == '{') { if (c == '{' && d == 1) n++; d++ } else if (c == ']' || c == '}') { d--; if (!d) break } } return n } catch (e) { return 0 } }
const added = j => Object.keys(j).map(Number).filter(k => j[k] && j[k].from != null).sort((a, b) => a - b);
function add(o) {
  o = o || {}; const i = +o.i, from = +o.from; let R, st; try { R = read(); st = numbers(o.st) } catch (e) { return { ok: false, errors: [e.message] } }
  const base = baseCount(), A = added(R.j), next = base ? base + A.length : (A.length ? A[A.length - 1] + 1 : i);
  if (!Number.isInteger(i) || i < 1 || i > 63) return { ok: false, errors: ['Not a weapon number: ' + clean(o.i, 12)] };
  if (i !== next) return { ok: false, errors: ['The next free weapon number is ' + next + ', not ' + i + '. Reload the game and try again.'] };
  if (R.j[i]) return { ok: false, errors: ['Weapon ' + i + ' already has an entry.'] };
  if (!Number.isInteger(from) || from < 0 || from >= i) return { ok: false, errors: ['It has to be made from one of the game\'s weapons.'] };
  const name = clean(o.name || st.n, 24); if (!name) return { ok: false, errors: ['It needs a name.'] };
  const L = look(o.look); if (typeof L == 'string') return { ok: false, errors: [L] };
  st.n = name; R.j[i] = Object.assign({ from }, L, { st }); try { write(R.head, R.j) } catch (e) { return { ok: false, errors: [e.message] } }
  log('- ' + when() + ' · NEW weapon ' + i + ' `' + name + '` added from the Weapon Editor (made from weapon ' + from + ')' + (o.note ? ' · ' + clean(o.note, 200) : '') + (o.by ? ' · ' + clean(o.by, 60) : ''));
  if (!o.noBuild) { try { remake() } catch (e) { return { ok: false, errors: ['Written, but the game did not rebuild: ' + e.message] } } recat() }
  return { ok: true, file: 'src/js/data/weapon-edits.js', i, name, from };
}
function remove(o) {
  o = o || {}; const i = +o.i; let R; try { R = read() } catch (e) { return { ok: false, errors: [e.message] } } const A = added(R.j);
  if (!Number.isInteger(i) || !R.j[i] || R.j[i].from == null) return { ok: false, errors: ['That is not a weapon added from the Weapon Editor.'] };
  if (A[A.length - 1] !== i) return { ok: false, errors: ['Only the newest added weapon (number ' + A[A.length - 1] + ') can be removed, so that no other weapon\'s number changes in players\' saves.'] };
  const name = (R.j[i].st && R.j[i].st.n) || o.name || ''; delete R.j[i]; try { write(R.head, R.j) } catch (e) { return { ok: false, errors: [e.message] } }
  log('- ' + when() + ' · added weapon ' + i + (name ? ' `' + clean(name, 24) + '`' : '') + ' removed from the game' + (o.by ? ' · ' + clean(o.by, 60) : ''));
  if (!o.noBuild) { try { remake() } catch (e) { return { ok: false, errors: ['Written, but the game did not rebuild: ' + e.message] } } recat() }
  return { ok: true, file: 'src/js/data/weapon-edits.js', i };
}
function state() { try { const j = read().j; return { ok: true, edited: Object.keys(j).map(Number), added: added(j), base: baseCount(), entries: j } } catch (e) { return { ok: false, errors: [e.message] } } }
module.exports = { publish, revert, add, remove, state, baseCount, ROOT, FILE };
