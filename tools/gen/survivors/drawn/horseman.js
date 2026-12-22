// The Horseman: the crimson cape hangs over the legs and stays
module.exports = require('./legs')({ id: 'horseman', cut: 36, shoeTop: 42, is: p => p[0] < 75, hem: 1, axD: [24, 24, 22.5, 21, 20, 21, 21.5, 22.5], hip: 11.5, half: 2.8, r: 2.5, shoe: { w: 2.4, h: 2, len: 7.4 }, taper: .85, walk: { step: 5.2 },
  keep: (p, x, y, d, at) => { const cape = q => q[3] && q[0] > 60 && q[2] > q[1] + 18 && q[0] > q[2] + 18; return y < 41 && (cape(p) || p[0] < 45 && [[1, 0], [-1, 0], [0, -1], [0, 1]].some(([i, j]) => cape(at(x + i, y + j)))) } });
