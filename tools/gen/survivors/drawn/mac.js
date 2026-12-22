// Chief Mac: a yellow stripe round each trouser leg
module.exports = require('./legs')({ id: 'mac', cut: 38, shoeTop: 43, is: p => p[0] < 70, band: { c: '#c09a10', at: 0.5 }, shoe: { w: 2.5, h: 1.8, len: 7 }, taper: .9, walk: { step: 4.6 } });
