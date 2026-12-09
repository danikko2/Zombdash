#!/usr/bin/env node
// Zombdash developer helper: plays the game straight from src/ on your own computer and lets the Map Workshop publish the official
// campaign maps into src/maps/. Plain Node (16+), no packages, nothing to install.
//
//   node tools/dev.js [--port 8787] [--open]
//   then open http://localhost:8787 (it prints the address). Workshop → Built-in maps → EDIT OFFICIAL.
//
// It answers only this computer (127.0.0.1), and only pages it served itself (a fresh key each run, sent with every request).
// Publishing is in tools/lib/map-publish.js: checks, backups (.map-history/), safe writes inside src/maps/, the change log
// (docs/MAP-CHANGES.md) and a rebuild of index.html. It never commits or pushes: review with `git diff`, then commit.
// The game page is built in memory from src/ on every load, so a reload shows what is on disk now.
'use strict';
const http = require('http'), crypto = require('crypto'), path = require('path'), fs = require('fs'), cp = require('child_process');
const { build } = require('./build'), P = require('./lib/map-publish');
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
    if (req.method !== 'POST') return send(res, 405, { ok: false, errors: ['POST only'] });
    const b = await readBody(req);
    if (r === 'publish') { const out = P.publish({ m: b.m, map: b.map, base: b.base, note: b.note, force: !!b.force, by: b.by || who }); delete (out || {}).json; return send(res, 200, out) }
    if (r === 'restore') { const out = P.restore(b.m, String(b.name || ''), { note: b.note, by: who }); delete (out || {}).json; return send(res, 200, out) }
    return send(res, 404, { ok: false, errors: ['no such request'] });
  } catch (e) { return send(res, 500, { ok: false, errors: [String(e && e.message || e)] }) }
}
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
    console.log('Zombdash developer helper\n  game:     ' + url + '\n  maps:     src/maps/ (backups in .map-history/, log in docs/MAP-CHANGES.md)\n  stop:     Ctrl+C\nWorkshop → Built-in maps → EDIT OFFICIAL. Publishing writes files only; review with `git diff`, then commit and push.');
    if (process.argv.includes('--open')) { const c = process.platform === 'win32' ? 'start ""' : process.platform === 'darwin' ? 'open' : 'xdg-open'; cp.exec(c + ' ' + url) }
  });
  server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? 'Port ' + PORT + ' is in use: try node tools/dev.js --port 8788' : e.message); process.exit(1) });
}
module.exports = { server, TOKEN };
