//# map=5 mode=c cols=6 k=.4
// Kirk and the last battle at Pearly Gates (bosses/kirk-*.js): the road, the walk, his arrival, every move with its warning, the four skies, the end. --players 2 or 4 for split screen, --touch --size 844x390 for a phone.
const say = () => { for (const t of FNLTH) FNL.th.add(t) }, all = (x, y) => PL.forEach((p, i) => { p.x = x + [0, 60, -60, 120][i]; p.y = y + (i > 1 ? 30 : 0) }), hold = () => { for (const p of PL) p.hp = p.mx };
if (FNL.ph == 'road') { until(() => FNL.t > 3); step(3); shot('the road'); all(800, 1500); fast(40); step(3); shot('the road, the hall'); all(800, FNLOUT + 20); until(() => FNL.ph == 'walk', 600) }
say(); FNL.fb = 0; all(2048, 820); fast(50); step(3); shot('nobody here'); all(2850, 1700); fast(50); step(3); shot('chairs for somebody'); all(3560, 1300); fast(50); step(3); shot('they dropped everything'); all(2048, 1990); fast(50); step(3); shot('the statue');
const at = (sg, t, n) => { until(() => FNL.sg == sg && FNL.t - FNL.s0 > t || FNL.sg > sg, 3000); step(3); shot(n) };
FNL.pull = 1; step(80); shot('the cloth'); at(1, 1.6, 'down he comes'); at(2, 1, 'he speaks'); at(4, .6, 'the sky'); at(6, .05, 'the mace'); at(7, .6, 'his name'); until(() => FNL.ph == 'fight', 2000);
const z = FNL.z;
// (the move, who stands where, he, the bar; then a picture at [part, seconds, name] …; 'any': so many seconds on)
const mv = (k, px, py, kx, ky, bar, L, o) => { z.A = null; z.stn = 0; z.gp = 9; z.iv = 0; z.gone = 0; z.mace = 1; z.hold = null; z.trail = null; for (const q of ['K', 'L', 'R', 'G']) FNL[q] = []; FNL.M = FNL.sun = null; FNL.bar = bar; for (const p of PL) { p.krg = 0; p.krv = [0, 0]; p.krx = p.x; p.kry = p.y } all(px, py); z.gx = kx; z.gy = ky; z.h = 20; z.sl = null; step(25, () => { hold(); z.gp = 9 }); krkDo(z, k, P, Object.assign({}, o || {}));
  for (const [s, t, n] of L) { let c = 0; while (c++ < 700 && !(z.A && z.A.k == k && z.A.s == s && z.A.t >= t || s == 'stn' && z.stn > 0 || s == 'any' && c / 60 >= t)) { hold(); if (s != 'any') z.gp = 9; fast(1) } hold(); step(1); shot(k + ': ' + n) } z.A = null; z.stn = 0; if (z.hold) krkClearHold(z) };
const sky = (a, b, bar) => { FNL.sky = [a, b, 0, .3]; FNL.skyN = b; if (bar) krkBar(z, bar) };
mv('cleave', 2048, 2300, 2300, 2350, 1, [[1, .45, 'warning'], [2, .06, 'strike']]);
mv('ram', 2048, 2300, 2420, 2200, 1, [[1, .6, 'warning'], [2, .16, 'flight'], ['stn', 0, 'into granite']]);
mv('dive', 2048, 2300, 2300, 2350, 1, [[0, .36, 'up'], [1, .9, 'shadow'], [3, .08, 'landed']]);
mv('car', 2048, 2300, 2300, 2350, 1, [[2, .9, 'aims'], [3, .4, 'in the air'], ['any', .6, 'after']]);
mv('roll', 1700, 2300, 1500, 2250, 2, [[2, .6, 'warning'], [3, .3, 'rolls']]);
mv('mace', 2048, 2300, 2300, 2250, 2, [[1, .5, 'warning'], [2, .4, 'out'], [2, 1.2, 'back']]);
mv('storm', 2048, 2300, 2300, 2250, 2, [[1, .9, 'marks'], [1, 1.35, 'strikes']]);
mv('grab', 2048, 2300, 2200, 2250, 2, [[1, .5, 'warning'], [3, 1, 'held'], [4, .3, 'thrown']]);
mv('house', 600, 860, 1100, 1100, 2, [[1, .5, 'up'], [3, .3, 'hit'], ['any', 1.4, 'creaks'], ['any', 2.6, 'down']], { hs: wrkHouse(600, 874) });
mv('roof', 2048, 2300, 2300, 2250, 2, [[2, .5, 'holds it'], [3, .35, 'in the air']]);
mv('crack', 2048, 2300, 2300, 2250, 3, [[1, .5, 'warning'], [2, .35, 'run']]);
mv('sun', 2048, 2300, 2300, 2150, 3, [[1, 1.2, 'rises'], [2, .4, 'burns']]);
mv('rain', 2048, 2300, 2300, 2250, 3, [[0, .9, 'they go up'], [1, 1, 'they come down']]);
sky('storm', 'night', 4); mv('dead', 2048, 2300, 2300, 2250, 4, [[0, .5, 'calls'], ['any', 1.2, 'they come']]);
z.A = null; z.iv = 0; z.gx = 2200; z.gy = 2250; all(2100, 2280); fast(40, hold); z.A = null; z.iv = 0; hurt(z, z.hp + 1, 0, 0); step(10); shot('he falls'); at(1, 1, 'his last words'); at(1, 14, 'gold'); until(() => FNL.sg == 2 && FNL.e4, 1500); step(8); shot('he breaks'); at(3, 6.6, 'nobody moved in');
log('ends on: ' + mode + ' ' + (FNL && FNL.ph), krkSaid.size ? 'errors in: ' + [...krkSaid].join(', ') : 'no errors of its own');
