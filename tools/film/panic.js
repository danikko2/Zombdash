//# map=27 mode=c players=1 cols=4 k=.4
// General Gus Panic (bosses/panic*.js), everything he does on one sheet: his arrival, the three figures of the parade, HOLD THE LINE, a flag that falls and one that is raised, the glass, his moves, medics, the Riot Line, the last medal, the column and the squares,
// AT… EASE. Nobody can be hurt in it. (Needs a moment for the pictures: they are loaded first.)
//   node tools/film.js tools/film/panic.js OUT.png [--size 844x390 --touch] [--players 4]
fast(60); raidDevTo('para'); pncSheet(PNCI); pncSheet(PNCMI); try { hrrSheet('rio'); hrrSheet('mdc') } catch (e) { log('sheets: ' + e.message) } await wait(1200);
until(() => PNC, 1500); const E = PNC, z = E.z, p1 = PL[0];
const keep = () => { for (const p of PL) { p.inv = 9; p.hp = p.mx; p.dn = 0 } }, go = (f, n) => until(() => { keep(); return f() }, n || 2500), st = n => step(n, keep), pic = (n, f, k = 3, m) => { go(f, m); st(k); shot(n) }, put = (x, y) => PL.forEach((p, i) => { p.x = x + i * 30; p.y = y });
// he arrives
pic('His back to them', () => E.sg == 2 && E.t - E.s0 > 1); pic('YOU ARE LATE.', () => E.sg == 3 && E.t - E.s0 > 2); pic('ATTENTION!', () => E.sg == 4 && E.t - E.s0 > 1.6); pncComeEnd(E);
// the parade
put(1850, 860); pic('Part 1: FORWARD… MARCH!', () => E.B.length && E.B[0].st == 'march' && pncInside(E, E.B[0]), 8); pic('One company, an order', () => E.o && !E.o.ex && E.w && E.w.sd == 1 && E.nn > 0, 6); hurt(E.B[0].b, 1e6, 30, 0); st(50); shot('WHO TOLD YOU TO STOP?'); go(() => 0, 40); if (E.F.length) put(E.F[0].x, E.F[0].y - 16); go(() => 0, 70);
{ const W_ = [[1650, 640], [1650, 980], [2300, 980], [2300, 640]]; let i = 0; const walk = () => { keep(); const w = W_[i % 4], d = Math.hypot(w[0] - p1.x, w[1] - p1.y); if (d < 8) i++; else { p1.x += (w[0] - p1.x) / d * 1.9; p1.y += (w[1] - p1.y) / d * 1.9; p1.a = Math.atan2(w[1] - p1.y, w[0] - p1.x) } }; step(200, walk); shot('The dead follow whoever has the flag') }
pncDevPart(1, 2); put(2048, 960); pic('Two companies', () => E.nn > 1 && E.B.length == 2, 8); pic('HOLD… THE… LINE!', () => E.V.length && E.V[0].n1 - E.n <= 1, 8, 5000); pic('The volley', () => E.tr.length, 2);
pncDevPart(1, 3); put(2048, 960); pic('Four companies', () => E.nn > 2 && E.B.length == 4, 8, 4000); pic('… and an order later', () => E.nn > 4, 20, 4000);
// he comes down
pncDev(); pic('DO I HAVE TO DO EVERYTHING MYSELF?!', () => E.sg == 0 && E.t - E.s0 > 1.6); pic('The glass', () => E.sg == 1 && E.t - E.s0 > .55); pic('He jumps', () => E.sg == 2 && E.t - E.s0 > .35); go(() => E.ph == 'fight');
const mv = (k, o) => { go(() => !z.A && !(z.zap > 0) && !E.RL && !E.MD && !E.B.length, 1500); put(z.gx + (o ? o[0] : 150), Math.min(1010, z.gy + (o ? o[1] : 130))); E.nk = k; z.gp = 1; go(() => z.A && z.A.k == k) };
mv('cut'); pic('Part 2: three cuts', () => !z.A || z.A.s == 2, 6); pic('… the second', () => !z.A || z.A.s == 4, 8); pic('Stuck: now', () => !z.A || z.A.st, 14); for (let i = 0; i < 7; i++) { z.open = 0; hurt(z, 31, 0, -60) } st(9); shot('Medals fly off');
mv('gren', [80, 170]); pic('Grenades, by the dozen', () => E.G.length && E.G[0].ld, 16); pic('… row by row', () => E.X.length, 5); mv('att', [-170, 110]); pic('ATTENTION: whoever hears it', () => z.A && z.A.s == 2, 12); mv('abt', [40, 60]); pic('ABOUT… TURN!', () => z.A && z.A.s == 1, 10);
mv('pass'); pic('The second shift goes through', () => E.B.length && Math.abs(E.B[0].x - 2048) < 330, 4, 1500); mv('riot', [-300, 160]); pic('Behind the Riot Line', () => E.RL && E.RL.Z.some(q => Math.abs(q.x - 2048) < 420), 4, 1500); if (E.RL) for (const q of E.RL.Z) q.hp = 0; z.hp = z.mh * .7; mv('med', [70, 180]); pic('MEDICS! TO ME!', () => E.MD && E.MD.at > 2, 4, 1500);
{ const m = E.MD && E.MD.L[0]; if (m && m.md) mdcBurst(m, m.md); st(10); shot('A pack goes off beside him') } go(() => !(z.zap > 0));
// I AM PANIC
pncDev(); pic('FOR KEEPING CALM', () => E.sg == 0 && E.t - E.s0 > 3.4); pic('The lamps go out', () => E.sg == 1 && E.t - E.s0 > 1.8); pic('THERE IS NO REASON TO PANIC!', () => E.sg == 2 && E.t - E.s0 > 1.2); pic('I AM PANIC!', () => E.sg == 2 && E.t - E.s0 > 3); go(() => E.ph == 'fight'); put(1800, 930);
pic('Part 3: double time', () => E.K && E.K.st == 'run' && E.n - E.K.nr > 3, 6); pic('The squares glow', () => E.Q.length && E.Q[0].n1 - E.n == 1, 8); pic('… and go up', () => E.X.some(q => q.sq), 7); pic('A turn is announced', () => E.K.q, 5); E.K.nr = -99; pic('Out of breath', () => E.K.st == 'gasp', 50);
// AT… EASE.
go(() => E.K.st == 'run' && E.n - E.K.nr > 3); pncBeaten(E); pic('The last parade comes in', () => E.sg == 1 && E.t - E.s0 > 4.6); pic('One of them has his cap', () => E.sg == 2 && E.t - E.s0 > 2); pic('He puts it straight', () => E.sg == 3 && E.t - E.s0 > 3.4); pic('AT… EASE.', () => E.sg == 4 && E.t - E.s0 > 2.6); pic('Rank by rank', () => E.sg == 5 && E.t - E.s0 > 1.4); pic('And he', () => E.sg == 7 && E.t - E.s0 > .3); pic('Silence', () => E.ph == 'over', 40);
log('drawn without a fault: ' + (pncSaid.size ? 'NO, ' + [...pncSaid].join() : 'yes'), 'the raid goes on: ' + raidHas('boss'));
