#!/usr/bin/env node
// Draws a survivor's atlas from code (see doll.js):  node tools/gen/survivors/drawn/make.js leah [--out DIR]
// Writes src/assets/chars/ID.png and ID.json (or into DIR to look at first). Then: node tools/build.js, tools/chars.js check ID.
const fs = require('fs'), path = require('path'), PNG = require('../../../lib/png'), { atlas } = require('./doll');
const id = process.argv[2], o = process.argv.indexOf('--out'), dir = o > 0 ? process.argv[o + 1] : path.join(__dirname, '../../../../src/assets/chars');
if (!id) { console.log('which survivor? (' + fs.readdirSync(__dirname).filter(f => !/^(doll|make)\.js$/.test(f)).map(f => f.replace('.js', '')).join(', ') + ')'); process.exit(1) }
const A = atlas(require('./' + id)); PNG.write(path.join(dir, id + '.png'), A.png); fs.writeFileSync(path.join(dir, id + '.json'), JSON.stringify(A.json, null, 1));
console.log('drew ' + path.join(dir, id + '.png') + ' and ' + id + '.json');
