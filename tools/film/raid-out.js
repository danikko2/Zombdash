//# map=28 mode=c cols=4 k=.45
// The way out of Day Zero (raid/raid-escape.js): the clock comes in, floor lamps and arrows, what falls after its mark, floor that breaks away, the lava behind, the dead running along, a gate that shuts, the last door. Somebody runs
// the way at the speed of the slowest survivor. Look at this again when the escape or the light changes.
const R = raidE(), hold = () => { for (const p of PL) { p.hp = p.mx; p.inv = Math.max(p.inv, .3) } }; for (const E of R.EL) E.st = 3; for (const h of R.HL) h.st = 2; zs = []; raidXGo(R, 1); SCENE = null; const E = R.x, v = raidSlow();
step(12, hold); shot('it begins'); step(70, hold); shot('the clock goes up'); let d = 0;
const run = () => { hold(); if (!R.x) return; d = Math.min(E.W.len, d + v / 60); const q = raidXPt(E.W, d); PL.forEach((p, i) => { p.x = q[0] - Math.sin(q[2]) * i * 22; p.y = q[1] - 6 + Math.cos(q[2]) * i * 22; p.a = q[2]; p.mv = 1 }) };
const T = [...E.F.slice(0, 3).map(f => [f.s + v * .85, 'about to fall']), ...E.F.slice(0, 2).map(f => [f.s + v * 1.5, 'fallen']), ...E.B.slice(0, 2).map(b => [b.s + v * 1.8, 'the floor goes']), ...E.G.slice(0, 2).map(g => [g.s + v * 1.4, 'a gate']), [E.W.len * .33, 'a third'], [E.W.len * .6, 'the fire comes'], [E.W.len * .85, 'nearly'], [E.W.len - 90, 'the last door']].sort((a, b) => a[0] - b[0]);
for (const [s, n] of T) { if (d < s - 260) { d = s - 260; E.t = Math.max(E.t, E.T * d / E.W.len * .86); for (const p of PL) p.xp = d } until(() => { run(); return !R.x || d >= s }, 900); step(2, run); shot(n) }
until(() => { run(); return !R.x }, 400); step(20, hold); shot('out');
