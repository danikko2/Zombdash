// node tools/protect-maps.js [words] [--accept] — fingerprints of what each protected (polished) map draws (tools/lib/protect.js);
// words: only the maps whose id holds one of them (ruins quarry).
// Without --accept: compares with tests/fixtures/protected-maps.json and lists the maps and views that changed (exit code 1).
// --accept: writes the current fingerprints there. Only after checking the change is intended (screenshots), and say so in the commit.
const fs = require('fs'), path = require('path'), H = require('./lib/headless'), { pmRun, pmDiff, FX } = require('./lib/protect');
const words = process.argv.slice(2).filter(a => a[0] !== '-'), cur = pmRun(null, words), accept = process.argv.includes('--accept');
let old = {}; try { old = JSON.parse(fs.readFileSync(FX, 'utf8')) } catch (e) {}
if (words.length) for (const id in old) if (!cur[id]) cur[id] = old[id];   // the maps not asked for stay as they are
const ch = pmDiff(old, cur);
if (accept) { fs.writeFileSync(FX, JSON.stringify(cur, null, 1) + '\n'); console.log('accepted ' + Object.keys(cur).length + ' maps' + (ch.length ? ': ' + ch.join('; ') : ' (no change)')) }
else { console.log(ch.length ? 'CHANGED: ' + ch.join('; ') : 'all ' + Object.keys(cur).length + ' protected maps draw as accepted'); if (ch.length) process.exitCode = 1 }
