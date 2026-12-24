// tools/gen/bosses/guide.js — pose guides for the artist from a creature that is in the game already (a stand-in made with sculpt.js, or approved sheets): every animation and direction as a row of
// square cells on flat magenta, enlarged, the feet on one line, in the very format the real sheets shall have (make.js). To attach to a ChatGPT prompt: "same poses, same order, your drawing".
//   node tools/gen/bosses/guide.js gill OUTDIR [--k 4] [--only walk,roar]     OUTDIR/ANIM-DIR.png, and OUTDIR/ref.png: the first standing picture in each direction, side by side
'use strict';
const fs = require('fs'), path = require('path'), PNG = require('../../lib/png'), ROOT = path.join(__dirname, '../../..'), A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A.splice(i, 2)[1] };
const k = +opt('k', 4), only = opt('only', null), [id, out] = A; if (!id || !out) { console.log(fs.readFileSync(__filename, 'utf8').split('\n').filter(l => l.startsWith('//')).join('\n')); process.exit(1) }
const J = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/assets/bosses', id + '.json'), 'utf8')), I = PNG.read(path.join(ROOT, 'src/assets/bosses', id + '.png')), PAD = 6;
// a row of frames [x, y, w, h, anchor x, anchor y]: cells as large as the largest needs, the anchors in the middle and on one ground line
function row(L) {
  let up = 0, dn = 0, sd = 0; for (const [, , w, h, ax, ay] of L) { up = Math.max(up, ay); dn = Math.max(dn, h - ay); sd = Math.max(sd, ax, w - ax) }
  const c = Math.max(up + dn, sd * 2) + PAD * 2, R = PNG.blank(c * L.length, c, [255, 0, 255, 255]);
  L.forEach(([x, y, w, h, ax, ay], n) => PNG.paste(R, PNG.crop(I, x, y, w, h), n * c + (c >> 1) - ax, c - PAD - dn - ay));
  return PNG.scale(R, k);
}
fs.mkdirSync(out, { recursive: true }); let n = 0; const wr = (f, P) => { PNG.write(path.join(out, f), P); n++ };
for (const a in J.anims) if (!only || only.split(',').includes(a)) for (const d in J.anims[a]) wr(a + '-' + d + '.png', row(J.anims[a][d]));
if (!only && J.anims.walk) wr('ref.png', row(J.dirs.map(d => J.anims.walk[d][0])));
console.log(n + ' guides in ' + out);
