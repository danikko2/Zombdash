// Penny: green trousers under her red apron
module.exports = require('./legs')({ id: 'penny', cut: [37, 37, 37, 38, 37, 37, 37, 37], shoeTop: 41, is: p => p[1] >= p[0] - 4, hem: 1, midRow: 40, hip: 8.5, half: 2.7, r: 2.2, shoe: { w: 2.3, h: 1.6, len: 6.2 }, taper: .9, walk: { step: 4.4 } });
