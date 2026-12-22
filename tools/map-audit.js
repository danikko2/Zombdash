#!/usr/bin/env node
// Every check there is for a map, one after another, with one line each at the end: feet inside pieces, who hides whom, tall heads, parked cars, walls, where things stand, dead ends,
// a walk over the whole map, a horde, places out of reach, the map file. 5 to 15 minutes. For the start of a pass on a map (the numbers to beat) and for its end.
//   node tools/map-audit.js --map 8 [--out notes.txt]      the full output of each check goes to the file (default: only what was found is printed)
// The checks can be run alone too: tools/feet-audit.js, depth-audit.js, place-audit.js, walk-map.js, check-map.js.
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), A = process.argv, arg = (k, d) => { const i = A.indexOf('--' + k); return i > 0 && A[i + 1] ? A[i + 1] : d }, M = arg('map');
if (M == null) { console.log('usage: node tools/map-audit.js --map N [--out notes.txt]'); process.exit(1) }
const m = new RegExp(`[{,]${M}:\\{\\{json:(maps/[^}]+)\\}\\}`).exec(fs.readFileSync(path.join(ROOT, 'src/js/world/builtin-maps.js'), 'utf8')), FILE = m && 'src/' + m[1];
const L = [['feet inside pieces', 'feet-audit.js'], ['who hides whom', 'depth-audit.js'], ['heads of tall pieces', 'depth-audit.js', '--tall'], ['parked vehicles', 'depth-audit.js', '--order'], ['walls', 'depth-audit.js', '--walls'], ['where things stand', 'place-audit.js'],
  ['dead ends', 'walk-map.js'], ['a walk everywhere', 'walk-map.js', '--tour', '1'], ['a horde', 'walk-map.js', '--zombies', '60', '--secs', '70', '--seeds', '1,2'], ['places out of reach', 'walk-map.js', '--safe', '20']];
let all = '';
for (const [n, t, ...o] of L) { const r = spawnSync(process.execPath, [path.join(__dirname, t), '--map', M, ...o], { cwd: ROOT, encoding: 'utf8', timeout: 15 * 60 * 1000, maxBuffer: 32 << 20 }), out = (r.stdout || '') + (r.status ? r.stderr || '' : ''); all += `### ${n}: ${t} ${o.join(' ')}\n${out}\n`; const ls = out.split('\n').filter(s => s.trim()); console.log(`— ${n}`); console.log(ls.slice(0, 14).map(s => '  ' + s.slice(0, 180)).join('\n') + (ls.length > 14 ? `\n  … ${ls.length - 14} more lines` : '')) }
if (FILE) { const r = spawnSync(process.execPath, [path.join(__dirname, 'check-map.js'), FILE], { cwd: ROOT, encoding: 'utf8' }); all += `### the map file\n${r.stdout}\n`; console.log('— the map file\n' + r.stdout) }
if (arg('out')) fs.writeFileSync(arg('out'), all);
