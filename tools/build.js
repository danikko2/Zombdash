#!/usr/bin/env node
// Zombdash build: joins src/ into one self-contained index.html (no dependencies, Node 16+).
//   node tools/build.js            → writes index.html at the repo root
//   node tools/build.js --check    → only checks that index.html is up to date with src/
//   node tools/build.js --public [file]
//                                  → a public release build (default dist/zombdash-public.html): modules marked "@dev" in
//                                    src/js/modules.txt (developer tools: official map publishing...) are left out. Check it with
//                                    node tools/release-check.js before shipping it anywhere public (Steam).
// As a library: require('./build').build({public, inject}) → the page's text (tools/dev.js builds in memory this way).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, 'src');
const read = p => fs.readFileSync(path.join(SRC, p), 'utf8');
// every source file ends with one newline that isn't part of the game
const body = t => t.endsWith('\n') ? t.slice(0, -1) : t;
// "//# ..." lines at the very top of a module are notes for people, not part of the game
const strip = t => { const L = t.split('\n'); let i = 0; while (i < L.length && L[i].startsWith('//#')) i++; return L.slice(i).join('\n'); };
function asset(name) {
  const p = path.join(SRC, 'assets', name);
  if (!fs.existsSync(p)) throw new Error('missing asset src/assets/' + name);
  return fs.readFileSync(p).toString('base64');
}
// a JSON file from src/ (for example src/maps/*.json), checked and written into the game as a JS value
function json(name) {
  const p = path.join(SRC, name);
  if (!fs.existsSync(p)) throw new Error('missing src/' + name);
  try { return JSON.stringify(JSON.parse(fs.readFileSync(p, 'utf8'))).replace(/<\//g, '<\\/'); } catch (e) { throw new Error('src/' + name + ' is not valid JSON: ' + e.message); }
}
// every JSON file in a folder of src/ (sorted by name), as a JS array: src/props/*.json, src/props/overrides/*.json
function jsondir(name) {
  const d = path.join(SRC, name); if (!fs.existsSync(d)) return '[]';
  return '[' + fs.readdirSync(d).filter(f => f.endsWith('.json')).sort().map(f => json(name + '/' + f)).join(',') + ']';
}
// every picture in a folder of src/assets/ (sorted by name), as a JS object: file name without its ending → data URL.
// src/assets/portraits/*.png: drop a picture in and it is in the game (ui/roster.js)
function assetdir(name) {
  const d = path.join(SRC, 'assets', name), MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp' }, o = {};
  if (fs.existsSync(d)) for (const f of fs.readdirSync(d).sort()) { const m = f.match(/^([a-z0-9_-]+)\.(png|jpe?g|webp)$/i); if (m) o[m[1].toLowerCase()] = 'data:' + MIME[m[2].toLowerCase()] + ';base64,' + fs.readFileSync(path.join(d, f)).toString('base64') }
  return JSON.stringify(o);
}
// modules.txt: one module per line, in load order; "@dev" after the name marks a developer-only module (left out of --public)
function modules() {
  return read('js/modules.txt').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')).map(l => { const [f, ...fl] = l.split(/\s+/); return { f, dev: fl.includes('@dev') } });
}
function build(o) {
  o = o || {};
  const list = modules(), seen = new Set();
  const mods = [];
  for (const { f, dev } of list) {
    if (seen.has(f)) throw new Error('module listed twice: ' + f); seen.add(f);
    if (dev && o.public) continue;
    mods.push(strip(body(read('js/' + f))));
  }
  // a module on disk but missing from modules.txt is almost always a mistake
  const all = []; (function walk(d, rel) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const r = rel ? rel + '/' + e.name : e.name; if (e.isDirectory()) walk(path.join(d, e.name), r); else if (r.endsWith('.js') && r !== 'early-error-screen.js') all.push(r) } })(path.join(SRC, 'js'), '');
  const extra = all.filter(f => !seen.has(f));
  if (extra.length) throw new Error('not listed in src/js/modules.txt: ' + extra.join(', '));
  const game = mods.join('\n').replace(/\{\{asset:([^}]+)\}\}/g, (_, n) => asset(n)).replace(/\{\{json:([^}]+)\}\}/g, (_, n) => json(n)).replace(/\{\{jsondir:([^}]+)\}\}/g, (_, n) => jsondir(n)).replace(/\{\{assetdir:([^}]+)\}\}/g, (_, n) => assetdir(n));
  let page = read('index.html').replace('{{CSS}}', () => body(read('css/game.css')))
    .replace('{{EARLY}}', () => body(read('js/early-error-screen.js')))
    .replace('{{GAME}}', () => (o.public ? 'var ZDPUBLIC=true;\n' : '') + game);
  // something set before the game starts (tools/dev.js: the map helper's address and key), in its own script tag
  if (o.inject) { const i = page.indexOf('<script>'); page = page.slice(0, i) + '<script>' + o.inject + '</script>\n' + page.slice(i) }
  return page;
}
module.exports = { build, modules, ROOT };
if (require.main !== module) return;
const pi = process.argv.indexOf('--public');
if (pi >= 0) {
  const out = build({ public: true }), file = path.resolve(process.argv[pi + 1] && !process.argv[pi + 1].startsWith('--') ? process.argv[pi + 1] : path.join(ROOT, 'dist', 'zombdash-public.html'));
  fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, out);
  console.log('built the public build ' + path.relative(process.cwd(), file) + ' · ' + (out.length / 1024 / 1024).toFixed(2) + ' MB (developer modules left out)');
  process.exit(0);
}
const out = build(), target = path.join(ROOT, 'index.html');
if (process.argv.includes('--check')) {
  const cur = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : '';
  if (cur !== out) { console.error('index.html is NOT up to date with src/ (run: node tools/build.js)'); process.exit(1); }
  console.log('index.html is up to date'); process.exit(0);
}
fs.writeFileSync(target, out);
console.log('built index.html · ' + (out.length / 1024 / 1024).toFixed(2) + ' MB');
