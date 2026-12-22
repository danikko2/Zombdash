// Tim: steel legs under his red tabard, whose tail hangs a row lower in front
module.exports = require('./legs')({ id: 'tim', cut: [37, 37, 37, 37, 37, 36, 36, 36], shoeTop: 44, is: p => Math.abs(p[0] - p[2]) < 15, hem: 1, midRow: 41, hip: 10.5, half: 3.4, r: 2.9, fold: 0, jeanQ: [.35, .5, .62, .76, .88, .97], shoe: { w: 2.9, h: 2, len: 7.4 }, taper: .95, walk: { step: 4.8 },
  keep: (p, x, y, d) => d < 5 && y < 39 && p[0] > p[2] + 40 });
