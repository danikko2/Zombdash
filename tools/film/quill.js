//# map=28 mode=c cols=6 k=.34
// Dr. Quill (the last boss of Day Zero's raid, bosses/quill*.js) on one sheet: her arrival, every move of her three bars with its warning and what it does, the cold in all three sizes, both changes, the last tank, the end.
//   node tools/film.js tools/film/quill.js OUT.png [--players 4] [--size 844x390 --touch --k .6]
const E = () => QLL, Z = () => QLL.z, hold = () => { for (const p of PL) { p.hp = p.mx; if (p.dn) p.dn = 0 } }, run = (f, m) => fast(m || 900, () => { hold(); return f() ? 1 : 0 }), full = n => shot(n);
const all = (x, y) => PL.forEach((p, i) => { p.x = x + [0, 70, -70, 140][i]; p.y = y + (i > 1 ? 40 : 0) }), W_ = 800, near = (n, w = W_) => { const z = Z(); shot(n, [(z.gx * 1.25 + P.x * .75) / 2, (z.gy * 1.25 + P.y * .75) / 2 - 14, w, w * .5625]) };
const at = (ph, sg, t, n) => { until(() => QLL.sg == sg && QLL.t - QLL.s0 > t || QLL.sg > sg || QLL.ph != ph, 3000); step(3); full(n) }, u = v => () => Z().A && Z().A.s == 1 && Z().A.t / Z().A.w > v, s = (n, t) => () => Z().A && Z().A.s == n && Z().A.t > t;
// one move, from where everybody is put: pictures when something is so
const mv = (k, a, za, L, w) => { run(() => !Z().A && !(Z().frz > 0), 1500); all(...a); if (za) { Z().gx = za[0]; Z().gy = za[1] } E().paC = 0; qllDevNext(k); run(() => Z().A && Z().A.k == k, 700); for (const [f, n] of L) { run(f, 700); step(2, hold); near(k + ': ' + n, w) } run(() => !Z().A || Z().A.k != k, 900) };
const bar = () => { run(() => !Z().A && !(Z().frz > 0), 1500); all(3219, 3640); Z().gx = 3219; Z().gy = 3400; Z().iv = 0; qllDev() }, turn = L => { for (const [t, n] of L) { run(() => QLL.ph != 'turn' || QLL.t > t); step(2, hold); near(n, 900) } run(() => QLL.ph == 'fight') };
step(10); raidDevTo('ante'); fast(160, hold); all(2640, 3570); until(() => !!QLL, 900);
at('come', 0, 1.9, 'she writes'); at('come', 1, .8, 'visitors'); at('come', 2, 1.2, 'round the desk'); at('come', 3, 1.6, 'the last needle'); at('come', 4, .6, 'in her own arm'); at('come', 5, 4.3, 'oh'); at('come', 6, 1, 'her name'); run(() => QLL.ph == 'fight');
mv('syr', [3219, 3500], [3219, 3290], [[u(.7), 'warning'], [s(2, .16), 'they fly']]); mv('lunge', [3219, 3560], [3219, 3290], [[u(.8), 'warning'], [s(3, .4), 'stuck']]);
mv('lunge', [2880, 3314], [2996, 3496], [[u(.8), 'a cold tank in her way'], [() => Z().frz > 0 && Z().frz < 3, 'frozen']]);
mv('noz', [3219, 3500], [3219, 3290], [[() => E().J && E().J.t / E().J.T > .7, 'warning'], [() => E().J && E().J.on && E().J.z > .3, 'steam']], 1000); mv('light', [3219, 3560], [3219, 3290], [[() => E().C.some(c => c.t / c.T > .6), 'she draws'], [() => E().C.some(c => c.t > c.T + .1), 'light']], 1000);
mv('pat', [3500, 3260], [3400, 3200], [[s(1, .2), 'the next patient']]);
bar(); turn([[1.3, 'it comes'], [1.66, 'out'], [2.5, 'a new one']]);
mv('ring', [3219, 3560], [3219, 3380], [[u(.8), 'gaps'], [() => Z().A && Z().A.n == 2 && Z().A.t > 1, 'rings']]); mv('fan', [3000, 3580], [3219, 3420], [[u(.8), 'her back'], [() => Z().A && Z().A.n == 1 && Z().A.t > .16, 'fan']]);
mv('call', [3000, 3560], null, [[() => E().hum && E().hum.t / E().hum.T > .7, 'they hum'], [() => E().N.some(n => n.k == 'b'), 'and come back']], 1000);
mv('roll', [3219, 3560], [3219, 3300], [[u(.85), 'the way'], [() => Z().A && Z().A.s == 2 && Z().A.i == 1, 'off the wall'], [s(3, .4), 'dizzy']], 1000); mv('roll', [3560, 3700], [3440, 3560], [[() => Z().frz > 0 && Z().frz < 3, 'frozen']]);
bar(); turn([[2.2, 'the lamps go'], [2.8, 'she grows'], [4.6, 'red light']]); step(60, hold); full('the room');
mv('slam', [3219, 3640], [3219, 3420], [[u(.8), 'a hand'], [s(2, .1), 'down']], 900); mv('sweep', [3219, 3560], [3219, 3440], [[u(.8), 'feet up'], [s(2, .3), 'an arm']], 900); mv('crawl', [3000, 3650], [3400, 3500], [[u(.8), 'she runs'], [s(3, .3), 'the wall']], 1000);
mv('throw', [3300, 3600], [3500, 3700], [[s(1, .5), 'she tears one loose'], [s(2, .9), 'holds it'], [() => Z().A && Z().A.s == 3 && Z().A.t > .35, 'throws']], 1000); mv('rain', [3100, 3640], [3300, 3440], [[() => E().G.some(g => g.t / g.T > .7), 'from above']], 900);
for (const k of E().K) if (k.st > 1) qllTankSet(k, 0); mv('crawl', [2900, 3700], [3080, 3560], [[() => Z().frz > 0 && Z().frz < 3, 'frozen']], 900);
run(() => !Z().A && !(Z().frz > 0)); all(3219, 3640); hurt(Z(), Z().hp * 3, 0, 0); step(50, hold); full('she does not stop'); qllFreeze(Z(), 5); step(60, hold); full('the last tank'); qllBeaten(Z());
at('end', 0, 1.2, 'white'); at('end', 1, 1.4, 'quiet'); at('end', 2, 2.6, 'four ten'); at('end', 3, 4.6, 'the lamps'); at('end', 4, 1.6, 'the clock'); step(110, hold); full('and out');
log('errors: ' + [...qllSaid].join() + ' ' + ERRS.slice(0, 3).join(' | '));
