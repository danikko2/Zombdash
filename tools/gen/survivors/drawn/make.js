#!/usr/bin/env node
// New walking legs for a survivor (legs.js has the settings, doll.js the drawing):
//   node tools/gen/survivors/drawn/make.js take ID        start one: saves the standing art of src/assets/chars/ID.png and a starter ID.js
//   node tools/gen/survivors/drawn/make.js ID [ID ...]    writes src/assets/chars/ID.png and ID.json   (all: everyone done so far)
//     --out DIR          write there instead, to look first
//     --look FILE.png    the old walk above the new one, all eight directions (old: main's sheet, or --was REF)
// Then: node tools/build.js, node tools/chars.js check ID.
const fs = require('fs'), path = require('path'), PNG = require('../../../lib/png'), { atlas } = require('./doll');
const root = path.join(__dirname, '../../../..'), chars = path.join(root, 'src/assets/chars'), av = process.argv.slice(2);
const opt = k => { const i = av.indexOf('--' + k); return i < 0 ? null : av.splice(i, 2)[1] }, dir = opt('out') || chars, look = opt('look'), was = opt('was') || 'origin/main';
const done = fs.readdirSync(__dirname).filter(f => /\.js$/.test(f) && !/^(doll|legs|make)\.js$/.test(f)).map(f => f.replace('.js', ''));
if (!av.length) { console.log('which survivor? (' + done.join(', ') + ', all), or: take ID'); process.exit(1) }
if (av[0] == 'take') { const id = av[1], A = PNG.read(path.join(chars, id + '.png')), J = JSON.parse(fs.readFileSync(path.join(chars, id + '.json'))), [w, h] = J.cell;
  PNG.write(path.join(__dirname, id + '_body.png'), PNG.crop(A, 0, 0, w * 2, h * 8));
  fs.writeFileSync(path.join(__dirname, id + '_body.json'), JSON.stringify({ cell: J.cell, anchor: J.anchor, bob: J.bob.map(b => b.slice(0, 2)), dir: J.dir }) + '\n');
  const f = path.join(__dirname, id + '.js'); if (!fs.existsSync(f)) fs.writeFileSync(f, "module.exports = require('./legs')({ id: '" + id + "', cut: 36, shoeTop: 43 });\n");
  console.log('took ' + id + ': now set cut and shoeTop in ' + path.relative(root, f)); process.exit(0) }
for (const id of av[0] == 'all' ? done : av) { const A = atlas(require('./' + id));
  PNG.write(path.join(dir, id + '.png'), A.png); fs.writeFileSync(path.join(dir, id + '.json'), JSON.stringify(A.json, null, 1)); console.log('drew ' + path.join(dir, id + '.png') + ' and ' + id + '.json');
  if (look) { const git = f => require('child_process').execFileSync('git', ['show', was + ':src/assets/chars/' + id + f], { cwd: root, maxBuffer: 1e8 }), t = path.join(require('os').tmpdir(), 'was_' + id + '.png'); fs.writeFileSync(t, git('.png'));
    const O = PNG.read(t), [w, h] = A.json.cell, n = Math.max(O.w, A.png.w), S = PNG.blank(n * 2, h * 8); for (let i = 0; i < S.d.length; i += 4) S.d.set([96, 112, 92, 255], i);
    for (let d = 0; d < 8; d++) for (const [im, y] of [[O, 0], [A.png, 1]]) for (let j = 0; j < h; j++) for (let x = 0; x < im.w; x++) { const a = ((d * h + j) * im.w + x) * 4, X = (d >> 2) * n + x, Y = ((d % 4) * 2 + y) * h + j; if (im.d[a + 3]) S.d.set(im.d.subarray(a, a + 4), (Y * S.w + X) * 4) }
    const f = av.length > 1 || av[0] == 'all' ? look.replace(/\.png$/, '_' + id + '.png') : look; PNG.write(f, PNG.scale(S, 3)); console.log('old above new: ' + f) } }
