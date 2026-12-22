// Robot: a dark joint at each knee; a white strip of background between his legs goes
module.exports = require('./legs')({ id: 'robot', cut: 30, shoeTop: 39, is: p => p[0] < 170, hem: 1, fold: 0, jeanQ: [.35, .52, .68, .82, .92, .98], half: 3.4, r: 3, band: { c: '#1c191b', at: 0 }, shoe: { w: 3, h: 2.1, len: 8 }, taper: 1, walk: { step: 5 },
  fix: ({ dir, put, at }) => { if ([2, 3, 6].includes(dir)) for (let y = 31; y < 43; y++) for (let x = 13; x < 19; x++) if (at(x, y)[3] && Math.min(...at(x, y).slice(0, 3)) > 128 && [-1, 1].every(i => at(x + i, y)[0] < 60)) put(x, y, [0, 0, 0, 0]) } });
