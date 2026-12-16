#!/usr/bin/env node
// Zombdash developer helper: plays the game straight from src/ on your own computer and lets the Map Workshop publish the official
// campaign maps into src/maps/. Plain Node (16+), no packages, nothing to install.
//
//   double-click "Zombdash Map Editor.cmd" (Windows), or: node tools/dev.js [--port 8787] [--open]
//   then open http://localhost:8787 (it prints the address). Workshop → Built-in maps → EDIT OFFICIAL.
//
// It answers only this computer (127.0.0.1), and only pages it served itself (a fresh key each run, sent with every request).
// Publishing is in tools/lib/map-publish.js: checks, backups (.map-history/), safe writes inside src/maps/, the change log
// (docs/MAP-CHANGES.md) and a rebuild of index.html. Publishing never commits; PUSH TO GITHUB (tools/lib/git-push.js) does, after you
// confirm, and undoes its commit if anything fails.
// The game page is built in memory from src/ on every load, so a reload shows what is on disk now.
'use strict';
const http = require('http'), crypto = require('crypto'), path = require('path'), fs = require('fs'), cp = require('child_process');
const { build } = require('./build'), P = require('./lib/map-publish'), GP = require('./lib/git-push'), PP = require('./lib/prop-publish'), SP = require('./lib/sprite-publish'), WPP = require('./lib/weapon-publish');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : d };
const PORT = +arg('--port', 8787), HOST = '127.0.0.1', TOKEN = crypto.randomBytes(18).toString('hex');
const who = (() => { try { return cp.execSync('git config user.name', { cwd: P.ROOT, encoding: 'utf8' }).trim() } catch (e) { return '' } })();

function send(res, code, body, type) {
  res.writeHead(code, { 'Content-Type': type || 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}
// a request from a page this helper served: right host (no DNS rebinding), same origin, the run's key
function trusted(req) {
  const host = String(req.headers.host || ''), origin = req.headers.origin;
  if (!/^(localhost|127\.0\.0\.1):\d+$/.test(host)) return false;
  if (origin && origin !== 'http://' + host) return false;
  const k = String(req.headers['x-zd-token'] || '');
  return k.length === TOKEN.length && crypto.timingSafeEqual(Buffer.from(k), Buffer.from(TOKEN));
}
function readBody(req) {
  return new Promise((ok, no) => { let n = 0; const ch = []; req.on('data', c => { n += c.length; if (n > 32 << 20) { no(new Error('too large')); req.destroy() } else ch.push(c) }); req.on('end', () => { try { ok(JSON.parse(Buffer.concat(ch).toString('utf8') || '{}')) } catch (e) { no(new Error('not JSON')) } }); req.on('error', no) });
}
async function api(req, res, u) {
  if (!trusted(req)) return send(res, 403, { ok: false, errors: ['Refused: this helper only answers the game page it served (reload the page).'] });
  const q = u.searchParams, r = u.pathname.slice(5);
  try {
    if (r === 'hello') return send(res, 200, { ok: true, maps: P.state(), root: P.ROOT, who });
    if (r === 'map') { const e = P.officialMaps().find(x => String(x.m) === String(q.get('m'))); if (!e) return send(res, 404, { ok: false, errors: ['not an official map'] }); const t = fs.readFileSync(e.path, 'utf8'), j = JSON.parse(t); return send(res, 200, { ok: true, m: e.m, file: e.file, json: t, hash: P.hash(t), revision: j.revision || 1 }) }
    if (r === 'history') return send(res, 200, { ok: true, list: P.history(q.get('m')) });
    if (r === 'git/status') return send(res, 200, GP.status({ fetch: q.get('fetch') !== '0' }));
    if (r === 'chars/state') return send(res, 200, SP.state());
    if (r === 'weapons/state') return send(res, 200, WPP.state());
    if (req.method !== 'POST') return send(res, 405, { ok: false, errors: ['POST only'] });
    const b = await readBody(req);
    if (r === 'publish') { const out = P.publish({ m: b.m, map: b.map, base: b.base, note: b.note, force: !!b.force, by: b.by || who }); delete (out || {}).json; return send(res, 200, out) }
    // Push to GitHub (tools/lib/git-push.js): only with the key of the status you looked at, and an explicit confirm
    if (r === 'git/push') return send(res, 200, b.confirm === true ? GP.push({ message: b.message, key: b.key }) : { ok: false, errors: ['Not confirmed.'] });
    if (r === 'git/update') return send(res, 200, b.confirm === true ? GP.update({ key: b.key }) : { ok: false, errors: ['Not confirmed.'] });
    // Prop Studio's PUBLISH and REVERT (tools/lib/prop-publish.js)
    if (r === 'props/publish') return send(res, 200, PP.publish({ def: b.def, note: b.note, by: b.by || who }));
    if (r === 'props/revert') return send(res, 200, PP.revert({ kind: b.kind, by: who }));
    // the Sprite Editor's APPLY TO THE GAME and RESTORE THE GAME'S ORIGINAL (tools/lib/sprite-publish.js)
    if (r === 'chars/publish') return send(res, 200, SP.publish({ id: b.id, w: b.w, h: b.h, rgba: b.rgba, note: b.note, by: b.by || who }));
    if (r === 'chars/revert') return send(res, 200, SP.revert({ id: b.id, by: who }));
    // the Weapon Editor's APPLY TO THE GAME and RESTORE THE GAME'S ORIGINAL (tools/lib/weapon-publish.js)
    if (r === 'weapons/publish') return send(res, 200, WPP.publish({ i: b.i, name: b.name, look: b.look, st: b.st, note: b.note, by: b.by || who }));
    if (r === 'weapons/revert') return send(res, 200, WPP.revert({ i: b.i, name: b.name, by: who }));
    if (r === 'weapons/add') return send(res, 200, WPP.add({ i: b.i, from: b.from, name: b.name, look: b.look, st: b.st, note: b.note, by: b.by || who }));
    if (r === 'weapons/remove') return send(res, 200, WPP.remove({ i: b.i, name: b.name, by: who }));
    if (r === 'prefabs/publish') return send(res, 200, PP.publishPrefab({ prefab: b.prefab, id: b.id, note: b.note, by: who }));
    if (r === 'restore') { const out = P.restore(b.m, String(b.name || ''), { note: b.note, by: who }); delete (out || {}).json; return send(res, 200, out) }
    return send(res, 404, { ok: false, errors: ['no such request'] });
  } catch (e) { return send(res, 500, { ok: false, errors: [String(e && e.message || e)] }) }
}
function openUrl(url) { const c = process.platform === 'win32' ? 'start ""' : process.platform === 'darwin' ? 'open' : 'xdg-open'; cp.exec(c + ' ' + url) }
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://' + (req.headers.host || 'localhost'));
  if (u.pathname.startsWith('/api/')) return api(req, res, u);
  if (u.pathname === '/' || u.pathname === '/index.html') {
    try { return send(res, 200, build({ inject: 'var ZDDEV=' + JSON.stringify({ token: TOKEN, api: '/api/' }) + ';' }), 'text/html; charset=utf-8') }
    catch (e) { return send(res, 500, '<pre>The build failed:\n' + String(e.message).replace(/</g, '&lt;') + '</pre>', 'text/html; charset=utf-8') }
  }
  send(res, 404, 'not found', 'text/plain');
});
if (require.main === module) {
  server.listen(PORT, HOST, () => {
    const url = 'http://localhost:' + PORT + '/';
    console.log('Zombdash developer helper\n  game:     ' + url + '\n  maps:     src/maps/ (backups in .map-history/, log in docs/MAP-CHANGES.md)\n  stop:     Ctrl+C\nWorkshop → OFFICIAL MAPS · DEVELOPER: EDIT OFFICIAL, then PUBLISH; PUSH TO GITHUB when you want it online. Close this window to stop.');
    if (process.argv.includes('--open')) openUrl(url);
  });
  // started twice (a second double-click): the helper is already there, so just open its page
  server.on('error', e => {
    if (e.code !== 'EADDRINUSE') { console.error(e.message); process.exit(1) }
    http.get({ host: HOST, port: PORT, path: '/api/hello', headers: { Host: 'localhost:' + PORT } }, r => {
      if (r.statusCode === 403) { console.log('The map editor is already running: opening http://localhost:' + PORT + '/'); if (process.argv.includes('--open')) openUrl('http://localhost:' + PORT + '/'); setTimeout(() => process.exit(0), 500) }
      else { console.error('Port ' + PORT + ' is used by something else: try node tools/dev.js --port 8788'); process.exit(1) }
    }).on('error', () => { console.error('Port ' + PORT + ' is in use: try node tools/dev.js --port 8788'); process.exit(1) });
  });
}
module.exports = { server, TOKEN };
