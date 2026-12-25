//# map=26 mode=c cols=6 k=.4
// Clawdera on Cinder Crown (bosses/clawdera*.js): the island in the waves before, the eye in the lava, how she wakes, every move with its warning, both claws coming off, the crown that breaks, the end down to the steel door.
// --players 2 or 4 for split screen, --touch --size 844x390 for a phone. Only a part of it: put //@ globalThis.CLWFILM='b1' (isle, come, b1, b2, b3, turn, end; several with a blank between) before it.
const want = typeof CLWFILM == 'string' ? CLWFILM.split(' ') : ['isle', 'come', 'b1', 'turn', 'b2', 'b3', 'end'], on = k => want.includes(k), D2 = Math.PI / 180;
const all = (x, y) => PL.forEach((p, i) => { p.x = x + [0, 60, -60, 120][i]; p.y = y + (i > 1 ? 30 : 0) }), hold = () => { for (const p of PL) { p.hp = p.mx; p.inv = Math.max(p.inv || 0, .2) } }, put = (a, d) => { const p = clwPos(a * D2, d); all(p[0], p[1] - 16) };
const quiet = w => { wave = w; toSp = 0; zs = []; nq = []; FT = []; BRK = { t: 1e9, T: 1e9, k: 3 }; cdrSet(cdrStageOf(w)); clwArena() };
if (on('isle')) {
  for (const [w, a, n] of [[1, 90, 'wave 1'], [1, -60, 'wave 1, from the north'], [6, 90, 'wave 6']]) { quiet(w); put(a, 40); fast(30, hold); step(3); shot('the island: ' + n) }
  quiet(17); put(80, 60); fast(20, hold); const I = clwIsle(); for (let i = 0; i < 6 && !I.ey; i++) { I.ne = 0; step(2, hold) } for (const [t, n] of [[1.5, 'aside'], [2.5, 'at him']]) { while (I.ey && I.ey.t < t) step(1, hold); if (I.ey) shot('an eye: ' + n) }
}
wave = 20; toSp = 0; zs = []; nq = []; FT = []; BRK = null; cdrSet(4); all(1950, 3085); fast(5); stgW20(); const E = CLW;
const at = (sg, t, n) => { until(() => CLW.ph != 'come' || CLW.sg == sg && CLW.pt - CLW.s0 > t || CLW.sg > sg, 3000); step(2); shot(n) };
if (on('come')) { at(1, 3.6, 'the telescope'); at(2, 1.3, 'the parasol'); at(3, 1.2, 'one eye'); at(3, 3.8, 'two'); at(4, 1.4, 'she stands up'); at(5, 1.2, 'her name'); at(6, .9, 'to the shore') } else CLW.dvS = 1;
until(() => CLW.ph == 'fight', 900); E.fb = 0; fast(30, hold); for (const k of ['siT', 'waT', 'dvS_']) E[k] = 1;
const bar = b => { E.gc = [b > 1 ? 1 : 0, b > 2 ? 1 : 0]; E.up = b > 2 ? 1 : 0; clwBar(E, b); E.A = null; E.op = null; E.gp = 9; E.ph = 'fight'; E.iv = 0 };
const near = a => { const q = E.up ? clwPos(a * D2 + .3, 100) : clwStand(a * D2, CLWE.nr); E.b.x = q[0]; E.b.y = q[1]; E.b.a = a * D2; E.b.vx = E.b.vy = 0; E.ft = null };
// (the move, where the player stands: direction in degrees, px in from the shore; a picture at [step, seconds, name] …; 'any': so many seconds on)
const mv = (k, a, d, L, f) => { E.A = null; E.op = null; E.sf_ = null; for (const q of ['GB', 'WV', 'PO', 'TH', 'D']) E[q] = []; zs = zs.filter(z => z.clw); put(a, d); near(a); E.gp = 9; fast(E.up ? 90 : 40, hold); E.Q = P; if (CLWK[k].can) CLWK[k].can(E, P); clwDo(E, k, P);
  for (const [s, t, n] of L) { let c = 0; while (c++ < 900 && !(E.A && E.A.k == k && (E.A.s == s && E.A.t >= t || E.A.s > s) || s == 'any' && c / 60 >= t || !E.A && s != 'any')) { hold(); E.gp = 9; fast(1); if (f) f(E.A) } hold(); step(1); shot(k + ': ' + n) } E.A = null };
if (on('b1')) {
  mv('slam', 90, 120, [[1, .8, 'warning'], [3, .05, 'down'], [3, 1.3, 'stuck']], A => { if (A && A.s == 1 && A.t > .85) put(96, 150) }); mv('sweep', 90, 90, [[1, 1, 'warning'], [2, .4, 'along the shore'], [3, 1, 'at the column']]); mv('spit', 90, 120, [[1, .5, 'spits'], [2, .3, 'comes down']]);
  mv('wave', 100, 175, [[1, 2.4, 'draws herself up'], [3, .45, 'in'], [3, 1.1, 'back']]); mv('brood', 90, 120, [[0, .9, 'rattles'], ['any', 1.6, 'little ones']]);
}
if (on('turn')) { bar(1); put(90, 130); near(90); fast(30, hold); hurt(E.Z.claw, 1e7, 0, 0); fast(70); step(2); shot('the big claw: cracks'); until(() => E.ts == 1 && E.tt > .5, 300); step(2); shot('… flies'); until(() => E.ts == 1 && E.tt > 2.4, 300); step(2); shot('… lies there'); until(() => E.ph == 'fight', 900) } else { bar(2) }
if (on('b2')) {
  if (E.bar != 2) bar(2); mv('jab', 100, 150, [[1, .6, 'warning'], [2, .05, 'snaps'], [3, .6, 'the last one']]); mv('toss', 100, 130, [[0, .6, 'feels about'], [2, .8, 'aims'], [3, .5, 'in the air']]); mv('dive', 100, 130, [[1, 1.1, 'the flag'], [2, .9, 'bubbles'], [3, .8, 'boils'], [5, .3, 'out of the lava']]);
}
if (on('turn')) { bar(2); put(90, 130); near(90); fast(30, hold); hurt(E.Z.small, 1e7, 0, 0); until(() => E.t4_ && E.tt > 5.4, 900); step(2); shot('up onto the crown'); until(() => E.ph == 'fight', 900); step(2); shot('up') } else { bar(3); E.ft = null }
if (on('b3')) {
  const c = CLWAR.C.map(c => [Math.abs(clwTurn(1.6, c.a)), c]).sort((a, b) => a[0] - b[0])[0][1], mid = c.a + .13;
  mv('sit', c.a / D2, c.d + 70, [[1, 1.2, 'over you'], [3, .5, 'on the column'], [3, 2.5, 'ouch']], A => { if (A && A.s == 1 && A.t > .4) put(c.a / D2, c.d + c.r + 24) }); mv('stamp', 90, 110, [[1, .7, 'marks'], [1, 1.6, 'stamps']]);
  for (const c of CLWAR.C) c.g_ = c.gone, c.gone = 1; mv('sit', mid / D2, 130, [[3, .6, 'no column: it cracks'], ['any', 3.2, 'gone']], A => { if (A && A.s >= 2) put(mid / D2 + 22, 130) }); for (const c of CLWAR.C) c.gone = c.g_;
}
if (on('end')) {
  E.A = null; E.iv = 0; put(90, 120); fast(20, hold); E.iv = 0; hurt(E.z, 1e8, 0, 0);
  const e2 = (sg, t, n) => { let c = 0; while (c++ < 2400 && !(CLW.ph != 'end' || CLW.sg == sg && CLW.pt - CLW.s0 > t || CLW.sg > sg)) fast(1); step(1); shot(n) };
  e2(0, 2, 'she staggers'); e2(1, 1, 'the shell slides off'); e2(2, 1.8, 'out of the steam'); e2(3, .9, 'small'); e2(3, 3.2, 'everybody is looking'); e2(4, .4, 'there!'); e2(5, 2.5, 'how does it sit'); e2(5, 6.6, 'it does'); e2(6, 2, 'off'); e2(6, 4.6, 'the flag last'); e2(7, 2, 'she was the plug'); e2(7, 5, 'like a bath'); e2(8, 3, 'STAFF ONLY');
  until(() => CLW.ph == 'walk', 900); fast(150); step(2); shot('down there'); const D = clwDoor(); all(D.x, D.y + 60); fast(20); step(2); shot('at the door'); fast(75); step(2); shot('it opens'); fast(38); step(2); shot('in he goes'); fast(200); log('won: ' + !!CWIN);
}
log('ends on: ' + mode + ' ' + (CLW && CLW.ph), clwSaid.size ? 'errors in: ' + [...clwSaid].join(', ') : 'no errors of its own');
