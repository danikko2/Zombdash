// Ken: one standing view (down-right) showed a single leg, so it gets drawn ones
module.exports = require('./legs')({ id: 'ken', cut: [36, 38, 36, 38, 36, 36, 36, 37], shoeTop: 43, is: p => p[0] < p[2] + 12, stand: [1], shoe: { w: 2.5, h: 1.9, len: 7.6 }, taper: .85 });
