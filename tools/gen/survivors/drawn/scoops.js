// Scoops: his striped apron hangs over the legs and stays
module.exports = require('./legs')({ id: 'scoops', cut: [36, 36, 36, 36, 36, 37, 37, 37], shoeTop: 43, is: p => Math.max(...p.slice(0, 3)) < 75 && Math.abs(p[0] - p[2]) < 14,
  keep: (p, x, y, d) => d < 5 && y < 40 && (p[2] > 90 || p[0] > 90), half: 3.4, r: 3.1, shoe: { w: 3, h: 2, len: 8 }, taper: .85, walk: { step: 5 } });
