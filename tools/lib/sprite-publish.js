// Applying a character sheet from the Sprite Editor (APPLY TO THE GAME, through tools/dev.js). Plain Node, no packages.
// Like map and prop publishing:
//   publish({id, w, h, rgba, note, by}) → src/assets/chars/<id>.png replaced by the sheet sent (rgba: base64 of its RGBA bytes).
//       It must be an existing character and the same size as the sheet it replaces. The first time, the game's sheet is
//       kept as the original (tools/gen/survivors/originals/<id>.png, in Git); every time, the file being replaced is backed
//       up (.map-history/chars/<id>/, on this computer). The id is noted in tools/gen/survivors/hand-edited.json so the
//       converter (tools/gen/survivors/make.js) won't overwrite hand work, the change is logged in docs/ASSET-CHANGES.md,
//       and index.html is rebuilt.
//   revert({id, by}) → the original sheet back (the current one backed up first); returns its pixels for the page
//   state()          → {edited: [ids]}
// Nothing is committed: PUSH TO GITHUB (tools/lib/git-push.js) does that.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const PNG = require('./png');
const ROOT = path.join(__dirname, '..', '..'), CHARS = path.join(ROOT, 'src', 'assets', 'chars'), GEN = path.join(ROOT, 'tools', 'gen', 'survivors');
const ORIG = path.join(GEN, 'originals'), EDITED = path.join(GEN, 'hand-edited.json'), HIST = path.join(ROOT, '.map-history', 'chars'), LOG = path.join(ROOT, 'docs', 'ASSET-CHANGES.md'), KEEP = 30;
const when = () => new Date().toISOString().slice(0, 16).replace('T', ' ');
function fileOf(id) {
  if (!/^[a-z0-9_]{1,40}$/.test(String(id))) throw new Error('not a character id: ' + id);
  const f = path.join(CHARS, id + '.png'); if (path.dirname(path.resolve(f)) !== path.resolve(CHARS)) throw new Error('refused: outside src/assets/chars');
  if (!fs.existsSync(f) || !fs.existsSync(path.join(CHARS, id + '.json'))) throw new Error('"' + id + '" is not one of the game\'s characters.');
  return f;
}
function edited() { try { const j = JSON.parse(fs.readFileSync(EDITED, 'utf8')); return j && typeof j == 'object' ? j : {} } catch (e) { return {} } }
function setEdited(j) { const o = {}; for (const k of Object.keys(j).sort()) o[k] = j[k]; fs.mkdirSync(GEN, { recursive: true }); fs.writeFileSync(EDITED, JSON.stringify(o, null, 1) + '\n') }
function backup(id, buf) { const dir = path.join(HIST, id); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, new Date().toISOString().replace(/[:.]/g, '-') + '.png'), buf); const all = fs.readdirSync(dir).sort().reverse(); for (const f of all.slice(KEEP)) fs.unlinkSync(path.join(dir, f)) }
function writeSafe(f, buf) { const tmp = f + '.tmp-' + process.pid; fs.writeFileSync(tmp, buf); PNG.read(tmp); fs.renameSync(tmp, f) }
function log(line) {
  let t = ''; try { t = fs.readFileSync(LOG, 'utf8') } catch (e) {}
  if (!t) t = '# Official asset changes\n\nEvery prop published or reverted from Prop Studio (newest first). Claude reads this before changing a prop.\n\n';
  const i = t.indexOf('\n- '); t = i < 0 ? t + line + '\n' : t.slice(0, i + 1) + line + '\n' + t.slice(i + 1); fs.writeFileSync(LOG, t);
}
function remake() { const r = cp.spawnSync(process.execPath, [path.join(ROOT, 'tools', 'build.js')], { cwd: ROOT, encoding: 'utf8', timeout: 300000 }); if (r.status !== 0) throw new Error('tools/build.js failed: ' + String(r.stderr || r.stdout).slice(0, 300)) }
function publish(o) {
  o = o || {}; let f; try { f = fileOf(o.id) } catch (e) { return { ok: false, errors: [e.message] } }
  const old = PNG.read(f), w = o.w | 0, h = o.h | 0; let d; try { d = new Uint8ClampedArray(Buffer.from(String(o.rgba || ''), 'base64')) } catch (e) { return { ok: false, errors: ['The picture did not arrive whole.'] } }
  if (w !== old.w || h !== old.h) return { ok: false, errors: ['The sheet is ' + w + ' × ' + h + ' but ' + o.id + '.png is ' + old.w + ' × ' + old.h + '. A character\'s sheet keeps its size.'] };
  if (d.length !== w * h * 4) return { ok: false, errors: ['The picture did not arrive whole.'] };
  let px = 0; for (let i = 0; i < d.length; i += 4) { const a = d[i + 3], b = old.d[i + 3]; if (a !== b || (a && (d[i] !== old.d[i] || d[i + 1] !== old.d[i + 1] || d[i + 2] !== old.d[i + 2]))) px++ }
  if (!px) return { ok: false, errors: ['Nothing differs from the sheet already in the game.'] };
  const cur = fs.readFileSync(f), of = path.join(ORIG, o.id + '.png'), first = !fs.existsSync(of);
  if (first) { fs.mkdirSync(ORIG, { recursive: true }); fs.writeFileSync(of, cur) }
  backup(o.id, cur); writeSafe(f, PNG.encode({ w, h, d }));
  const E = edited(); E[o.id] = { at: when(), by: o.by || '', note: String(o.note || '').replace(/\s+/g, ' ').slice(0, 200), times: ((E[o.id] && E[o.id].times) || 0) + 1 }; setEdited(E);
  log('- ' + when() + ' · character sheet `' + o.id + '` edited in the Sprite Editor (' + px + ' pixel' + (px == 1 ? '' : 's') + ')' + (o.note ? ' · ' + String(o.note).replace(/\s+/g, ' ').slice(0, 200) : '') + (o.by ? ' · ' + o.by : ''));
  if (!o.noBuild) remake();
  return { ok: true, file: 'src/assets/chars/' + o.id + '.png', pixels: px, first, original: 'tools/gen/survivors/originals/' + o.id + '.png' };
}
function revert(o) {
  o = o || {}; let f; try { f = fileOf(o.id) } catch (e) { return { ok: false, errors: [e.message] } }
  const of = path.join(ORIG, o.id + '.png'); if (!fs.existsSync(of)) return { ok: false, errors: ['"' + o.id + '" has never been changed from the Sprite Editor, so the game already has its original.'] };
  const orig = fs.readFileSync(of), im = PNG.read(of); backup(o.id, fs.readFileSync(f)); writeSafe(f, orig); fs.unlinkSync(of);
  const E = edited(); delete E[o.id]; setEdited(E);
  log('- ' + when() + ' · character sheet `' + o.id + '` put back to its original' + (o.by ? ' · ' + o.by : ''));
  if (!o.noBuild) remake();
  return { ok: true, file: 'src/assets/chars/' + o.id + '.png', w: im.w, h: im.h, rgba: Buffer.from(im.d.buffer, im.d.byteOffset, im.d.length).toString('base64') };
}
function state() { return { ok: true, edited: Object.keys(edited()) } }
module.exports = { publish, revert, state, ROOT };
