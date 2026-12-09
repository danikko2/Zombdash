#!/usr/bin/env node
// Rebuilds every zombie body in src/js/chars/zombie-bodies.js from its ChatGPT atlas, with the options each one needs.
//   node tools/gen/zombies/bodies.js [ID ...]     (no IDs: all of them)
// Add a new atlas here once its options are settled, so a converter change can be re-run on all of them at once.
const { execFileSync } = require('child_process'), path = require('path');
const S = f => path.join(__dirname, 'src', f);
// garments (--garb, fixed mode): see from-atlas.js step 4
const BIG = ['--mode', 'fixed', '--alpha', '224', '--legs', 'keep', '--shy', '16'];
const BODIES = {
  walker_m_a: [S('walker_male_a_raw.png'), '--px', '6'],
  walker_f_a: [S('walker_female_a_raw.png'), '--px', '4', '--mode', 'layered', '--nohands', '1'],
  walker_f_a2: [S('walker_female_a2_raw.png'), '--px', '4', '--mode', 'layered', '--alpha', '224', '--nohands', '1'],
  walker_m_b: [S('walker_male_b_raw.png'), '--mode', 'fixed', '--alpha', '224', '--nohands', '1', '--garb', 'hat:h0-14,s.4,y<13;flannel:h0-14,s.4,y>=13;vest:h20-32,s.4,l.2-.52,body'],
  walker_f_b: [S('walker_female_b_raw.png'), '--mode', 'fixed', '--alpha', '224', '--nohands', '1', '--skinmin', '.86', '--shy', '20', '--garb', 'hair:h21-35,s.38;top:h13-21,s.15-.62,l.3-.85,body'],
  walker_m_c: [S('walker_male_c_raw.png'), '--mode', 'fixed', '--alpha', '224', '--nohands', '1', '--rows', '0,1,2,3,4,5,6,7', '--shy', '20', '--garb', 'hoodie:h235-262,s.1'],
  walker_f_c: [S('walker_female_c_raw.png'), '--mode', 'fixed', '--alpha', '224', '--nohands', '1', '--hem', '30', '--garb', 'hair:h10-25,s.28-.42,l.1-.42'],
  // big bodies (Brute, Splitter): drawn legs kept and waddled, drawn arms kept
  big_m_a: [S('brute_m_a_raw.png'), ...BIG], big_m_b: [S('brute_m_b_raw.png'), ...BIG], big_f_a: [S('brute_f_a_raw.png'), ...BIG],
  big_m_c: [S('brute_m_c_raw.png'), ...BIG], big_m_d: [S('brute_m_d_raw.png'), ...BIG], big_f_b: [S('brute_f_b_raw.png'), ...BIG]
};
const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(BODIES);
for (const id of want) {
  if (!BODIES[id]) { console.error('unknown body ' + id); process.exit(1) }
  console.log('== ' + id);
  process.stdout.write(execFileSync(process.execPath, [path.join(__dirname, 'from-atlas.js'), id, ...BODIES[id]], { encoding: 'utf8' }).split('\n').filter(l => /^(heads|garment|wrote|expected)/.test(l)).join('\n') + '\n');
}
module.exports = BODIES;
