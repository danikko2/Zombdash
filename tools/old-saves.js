#!/usr/bin/env node
// Does an update close anything for people who already play? Plays many random campaigns by the unlock rules of an older build,
// hands each account, after every map it beats, to the newer build, and asks both which maps are open. Whatever was open must still be.
// Run it whenever a map joins, leaves or moves in a section (src/js/campaign/sections.js), before the merge.
//   git show origin/main:index.html > /tmp/old.html
//   node tools/old-saves.js /tmp/old.html [NEW.html] [--n 400] [--seed 1]
// Every account is tried three times: as the old build saved it, without the marks for late maps (an account from before there were any),
// and after a trip through the account code. Exit code 1 if anything closed.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const H = require('./lib/headless');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : +process.argv[i + 1] };
const EXPOSE = ['mOpen', 'bmSet', 'bBt', 'SEC', 'MP', 'S', 'enc', 'dec'];

// (each build in a process of its own: they share their globals)
if (process.argv[2] === '--dump') {
  const [, , , html, out, n, seed] = process.argv, G = H.loadGame({ html, expose: EXPOSE });
  let r = +seed; const rnd = () => (r = (r * 1103515245 + 12345) % 2147483648) / 2147483648;
  const maps = G.SEC.flatMap(s => s.m).filter(m => m >= 0), fresh = JSON.stringify(G.S.ac), L = [], seen = new Set();
  const open = A => [0, 1, 2].map(d => maps.filter(m => G.mOpen(A, d, m)));
  for (let i = 0; i < +n; i++) {
    const A = JSON.parse(fresh); A.un = [0]; delete A.bm; delete A.slt; delete A.cp; delete A.cpE; delete A.cpH;
    const stay = i % 3, steps = 1 + Math.floor(rnd() * maps.length * 1.3);   // (which difficulty mostly, how far)
    for (let k = 0; k <= steps; k++) {
      const o = open(A), key = JSON.stringify([A.bm, A.slt]);
      if (!seen.has(key)) { seen.add(key); L.push({ A: JSON.stringify(A), open: o }) }
      const d = rnd() < .85 ? stay : Math.floor(rnd() * 3), c = o[d].filter(m => !G.bBt(A, d, m)); if (!c.length) continue;
      G.bmSet(A, d, c[Math.floor(rnd() * c.length)]);
    }
  }
  fs.writeFileSync(out, JSON.stringify({ L, names: Object.fromEntries(maps.map(m => [m, G.MP[m].n])), sec: G.SEC.map(s => ({ n: s.n, m: s.m })) }));
  process.exit(0);
}

const old = process.argv[2], neu = process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : path.join(H.ROOT, 'index.html');
if (!old) { console.log('usage: node tools/old-saves.js OLD.html [NEW.html] [--n 400] [--seed 1]'); process.exit(2) }
const tmp = path.join(os.tmpdir(), 'zd-old-saves-' + process.pid + '.json');
execFileSync(process.execPath, [__filename, '--dump', old, tmp, String(arg('n', 400)), String(arg('seed', 1))], { stdio: 'inherit' });
const D = JSON.parse(fs.readFileSync(tmp, 'utf8')); fs.unlinkSync(tmp);
const G = H.loadGame({ html: neu, expose: EXPOSE }), bad = new Map(); let tried = 0;
const ways = [['as saved', A => A], ['without marks', A => { delete A.slt; return A }], ['through the account code', A => G.dec(G.enc(A)) || A]];
for (const { A, open } of D.L) for (const [w, f] of ways) {
  const B = f(JSON.parse(A)); tried++;
  open.forEach((L, d) => { for (const m of L) if (!G.mOpen(B, d, m)) {
    const k = D.names[m] + ' (' + ['Easy', 'Normal', 'Hard'][d] + ', ' + w + ')', q = bad.get(k) || { n: 0 };
    q.n++; q.eg = q.eg || (JSON.parse(A).bm || []).map(b => D.sec.flatMap(s => s.m).filter(m => m >= 0 && b >> m & 1).map(m => D.names[m])); bad.set(k, q);
  } });
}
const nm = G.SEC.map(s => s.n + ': ' + s.m.filter(m => m >= 0).map(m => (D.names[m] ? '' : 'NEW ') + G.MP[m].n).join(', '));
console.log(nm.join('\n'));
console.log(D.L.length + ' accounts, ' + tried + ' tries');
for (const [k, q] of bad) console.log('CLOSED ' + k + ', ' + q.n + ' times; for example whoever has beaten, by difficulty: ' + JSON.stringify(q.eg));
console.log(bad.size ? bad.size + ' ways a map closes for people who had it open' : 'nothing that was open closes');
process.exit(bad.size ? 1 : 0);
