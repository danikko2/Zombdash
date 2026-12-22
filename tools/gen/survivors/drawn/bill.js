module.exports = require('./legs')({ id: 'bill', cut: 31, shoeTop: 39, is: p => p[0] < p[2] + 8, shoe: { w: 2.4, h: 2, len: 6.6 }, taper: .85, walk: { step: 5 } });
