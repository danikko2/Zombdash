// Dave: jeans ripped at the knees
module.exports = require('./legs')({ id: 'dave', cut: 30, shoeTop: 39, is: p => p[0] < p[2], knee: { c: '#a87850', r: 1.05 }, shoe: { w: 2.3, h: 1.9, len: 6.6 }, taper: .9, walk: { step: 5 } });
