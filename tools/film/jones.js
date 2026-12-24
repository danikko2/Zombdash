//# map=22 mode=c cols=4 k=.45
// Farmer Jones and Betsy at Jones Farm, the whole encounter: the cough in the barn, the light between the boards, the doors, every attack, the jam, the stall, the end (bosses/jones.js). Look at this again when his own art comes in.
step(6); wave = 19; zs = []; toSp = 0; BRK = null; nextWave(); step(10); PL.forEach((p, i) => { p.x = 1700 + i * 24; p.y = 1090 }); step(20); shot('wave 20: quiet'); PL.forEach((p, i) => { p.x = 1950 + i * 24; p.y = 1262 }); step(2); await wait(300);
const at = (t, n) => { until(() => JNFJ.t >= t, 900); step(3); shot(n) };
at(2.8, 'light between the boards'); at(3.9, 'she is awake'); at(4.35, 'the doors'); at(4.7, 'out'); at(5.3, 'into the yard'); at(7, 'the two of them'); until(() => JNFJ.ph == 'fight'); step(20); shot('harvest time');
let stuck = 0; const hold = () => { if ((JNFJ.stk || 0) > stuck) { stuck = JNFJ.stk; log('set down anew at ' + [z.m.x | 0, z.m.y | 0]) } for (const p of PL) { p.hp = p.mx; p.inv = Math.max(p.inv, .2) } }, z = jnfBoss(), quiet = () => { for (const k in z.T) z.T[k] = 99 };
// (x, y, heading; where the player stands; mood)
const set = (x, y, h, px, py, md) => { z.hp = z.mh * [0, 1, .6, .3][md || 1]; z.md = md || 1; jnfOn_(z); quiet(); Object.assign(z.m, { x, y, h, v: 0, st: 0, fill: 0, hold: 0, w: null, wt: 0, bk: 0, cu: 0 }); z.stn = 0; z.sl = null; z.hs = 0; z.hg = null; z.gw = 0; z.G = null; z.auT = 0; zs = [z]; JNFJ.C = []; JNFJ.wy = 0; jnfPut(z); PL.forEach((p, i) => { p.x = px + i * 26; p.y = py; p.jch = 0; p.a = Math.atan2(y - py, x - px) }) };
const go = (n, name) => { step(n, hold); shot(name) };
set(1900, 1690, .7, 2220, 2010); step(1, hold); go(80, 'into the corn after you'); go(70, 'and through it');
set(1850, 1700, 0, 2300, 1700); step(1, hold); z.T.c = 0; until(() => { hold(); return z.st == 'aim' }, 300); go(40, 'she aims'); until(() => { hold(); return z.st == 'charge' }, 300); go(26, 'the charge'); go(40, 'straight on');
set(2300, 1290, 0, 2700, 1290); go(30, 'a bale in her way?'); jnfJam(z, 1); go(70, 'jammed: he gets down'); go(60, 'and kicks her'); go(110, 'again');
set(2000, 1300, 0, 2200, 1300); jnfStall(z, z.m); go(30, 'stalled');
set(2500, 1350, Math.PI, 2230, 1300, 2); z.T.h = 0; go(24, 'chaff on its way'); go(70, 'in the cloud');
set(2560, 1330, Math.PI, 2230, 1300, 2); jnfBaleOut(z, z.m, P); go(36, 'a bale over the cab'); go(44, 'there it lies');
set(1560, 1230, -Math.PI / 2, 1300, 900, 2); z.T.c = 1; until(() => { hold(); return z.st == 'aim' }, 900); go(40, 'somebody indoors'); until(() => { hold(); return z.st == 'stall' }, 400); go(10, 'knock, knock');
set(1950, 1290, 0, 2300, 1300, 3); go(60, 'forty years she had');
z.iv = 0; hurt(z, 1e7, 0, 0); step(30); shot('Betsy?'); until(() => JNFJ.sg >= 1 || JNFJ.ph != 'end'); step(14); shot('that was her engine'); step(80); shot('he climbs down'); step(90); shot('forty harvests'); until(() => JNFJ.ph == 'done', 900); step(60); shot('truce'); step(150); shot('he joins'); until(() => mode != 'play', 1500);
log('ends on: ' + mode, 'stuck ' + (JNFJ && JNFJ.stk || 0), jnfErr.length ? jnfErr.join(' | ') : 'no errors of its own');
