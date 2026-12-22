// Hank: his sheet is eight standing views and nothing else, so he breathes and walks by code. Shrunk to game size his eyes
// and star were a smear: they are placed by hand. Left views mirror the right ones (x -> 43 - x). Blue cuffs over brown boots
const KEY = { K: '#15100f', W: '#f1ece2', S: '#d99b63', s: '#b9713f', r: '#b04a35', m: '#7a3c22', Y: '#f0c93e', y: '#c08a1e', h: '#fbe488', c: '#432719' };
const FACE = {
  2: [16, 15, ['sKKKKssKKKKs', 'SWKKKssKKKWS', 'SsKKSssSKKsS', 'SSSSSssSSSSS', 'SrSSSssSSSrS', 'SSrSSSSSSrSS', 'SSSSmmmmSSSS']],
  1: [22, 15, ['sKKKsKK', 'SWKKsWK', 'SsKKssK', 'SSSSSss', 'SrSSSsS', 'SSrSSSS', 'SSSSmmm']],
  0: [24, 15, ['SKKKS', 'SSWKS', 'SSsKS', 'SSSSS', 'SrSSS', 'SSrSS', 'SSSmm']] };
const STAR = { 2: [17, 27], 1: [19, 27], 3: [15, 27] };
module.exports = require('./legs')({ id: 'hank', cut: 35, shoeTop: 44, breathe: 1, is: p => p[0] > p[2] + 14, band: { c: '#46526e', at: .62 }, shoe: { w: 2.6, h: 1.6, len: 7 }, taper: .88, walk: { step: 5.2 },
  touch({ dir, set }) { const mir = dir == 3 || dir == 4, F = FACE[mir ? 4 - dir : dir];
    if (F) F[2].forEach((r, j) => [...r].forEach((k, i) => set(mir ? 43 - F[0] - i : F[0] + i, F[1] + j, KEY[k])));
    if (STAR[dir]) ['.h.', 'YYY', 'y.y'].forEach((r, j) => [...r].forEach((k, i) => set(STAR[dir][0] + i, STAR[dir][1] + j, KEY[k == '.' ? 'c' : k]))) } });
