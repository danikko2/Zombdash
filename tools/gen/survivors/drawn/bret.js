// Bret: overalls with rolled cuffs
module.exports = require('./legs')({ id: 'bret', cut: 36, shoeTop: 43, half: 3, r: 2.7, band: { c: '#a8662a', at: 0.62 }, shoe: { w: 2.4, h: 1.7, len: 7 }, taper: .85,
  fix: ({ put, at }) => { for (let y = 38; y < 47; y++) for (let x = 18; x < 27; x++) { const p = at(x, y); if (p[3] && Math.min(p[0], p[1], p[2]) > 90) put(x, y, [0, 0, 0, 0]) } } });   // a white strip of background between his legs
