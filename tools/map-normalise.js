#!/usr/bin/env node
// Writes official map files the way the Map Workshop's Publish writes them (the game's own reader and writer, then the standard
// layout of tools/lib/map-text.js), so a later publish shows only its real changes in `git diff`.
//   node tools/map-normalise.js --fingerprints       → only rewrites docs/official-maps.json (see bimFp in the game)
//   node tools/map-normalise.js --check              → lists the official maps that are not in that form (exit 1 if any)
//   node tools/map-normalise.js [--skip a.json,...] [files...]
//                                                    → rewrites them (all official maps when none are named)
// Run it after hand-editing a map file. It keeps the map as the game reads it: values the editor rounds (var, scale) are
// rounded the same way, and anything without an id gets one.
'use strict';
const fs = require('fs'), path = require('path'), P = require('./lib/map-publish');
const args = process.argv.slice(2), checkOnly = args.includes('--check');
if (args.includes('--fingerprints')) { const f = P.fingerprints(); console.log('wrote docs/official-maps.json (' + Object.keys(f.maps).length + ' maps)'); process.exit(0) }
const si = args.indexOf('--skip'), skip = si >= 0 ? (args[si + 1] || '').split(',') : [];
const named = args.filter((a, i) => !a.startsWith('--') && !(si >= 0 && i === si + 1));
const all = P.officialMaps().filter(e => !skip.includes(e.file) && (!named.length || named.some(n => path.basename(n) === e.file)));
let bad = 0;
for (const e of all) {
  const t = fs.readFileSync(e.path, 'utf8');
  let c = t; for (let i = 0; i < 4; i++) { const n = P.canonical(c); if (n === c) break; c = n }
  if (c === t) { console.log('ok        ' + e.file); continue }
  bad++;
  if (checkOnly) { console.log('not tidy  ' + e.file); continue }
  fs.writeFileSync(e.path, c); console.log('rewrote   ' + e.file);
}
if (checkOnly && bad) { console.log(bad + ' map file(s) are not in the standard form: node tools/map-normalise.js'); process.exit(1) }
