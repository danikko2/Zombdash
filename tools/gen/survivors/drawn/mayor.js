// The Mayor: his gold sash hangs over the legs and stays
module.exports = require('./legs')({ id: 'mayor', cut: 39, shoeTop: 46, is: p => p[0] < 70, keep: (p, x, y, d) => y < 42 && p[0] > 90, shoe: { w: 2.5, h: 1.7, len: 7.2 }, taper: .9, walk: { step: 5.2 } });
