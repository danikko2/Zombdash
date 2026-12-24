//# map=21 mode=c cols=4 k=.5
// The ocean fight (bosses/sea.js) on one sheet: out of the harbour, the wheel, the omen, how he comes up, one picture or more of each attack in the weather of its mood, his end, the last stretch.
// Reaches each moment by itself, so the sheet is the same length every time. Phone: --size 844x390 --touch --k .8. Split screen: --players 4. For frame times add: log(time(120, hold)).
step(4); wave = 19; zs = []; toSp = 0; BRK = null; nextWave(); banner = 0; step(4); zs = []; geoFree(GEO); GEO.ph = 'sail'; SCENE = geoScn(); geoCast(GEO); await wait(200);
const hold = () => { banner = 0; for (const p of PL) if (!p.dn) p.hp = p.mx }, to = (t0, t) => step(Math.max(1, Math.round((t - t0) * 60)), hold);
step(150, hold); shot('she casts off'); until(() => seaOn(), 900); step(110, hold); await wait(300); shot('open water');
seaPut(P, 84, 0); seaUse(P); keys.d = 1; step(100, hold); keys.d = 0; keys.s = 1; step(70, hold); shot('at the wheel, turning'); keys.s = 0; keys.d = 1; step(80, hold);
seaTo('omen'); to(0, 4.6); shot('the omen: a shadow'); to(4.6, 6); shot('longer than the picture'); to(6, 9.4); shot('two eyes'); keys.d = 0; until(() => SEA.ph == 'rise', 400);
to(0, 2.7); shot('he comes up'); to(2.7, 3.5); shot('his duck'); to(3.5, 4.5); shot('he sees them'); to(4.5, 5.8); shot('GILL'); until(() => SEA.ph == 'fight', 500);
// one attack: at which seconds a picture; the mood; where P stands, or steers
const G = SEA.G; SEA.crT = SEA.ct = 1e9; SEA.helm = null;
const att = (k, md, T, o = {}) => { until(() => !G.A, 900); G.md = md; G.hp = G.mh * [1, 1, .6, .3][md]; if (G.Z.face) G.Z.face.hp = G.hp; G.gp = 1e9; SEA.wT = SEA.wx = [0, .15, .6, 1][md]; SEA.say = null; SEA.helm = null; seaPut(P, ...(o.at || [-60, 0])); step(40, hold); if (o.st) { seaPut(P, 84, 0); SEA.helm = P } seaGo(G, k); let l = 0; T.forEach((t, i) => { for (const c of ['w', 'a', 's', 'd']) keys[c] = 0; if (o.st) for (const c of o.st) keys[c] = 1; to(l, t); l = t; shot(k + ' ' + t) }); for (const c of ['w', 'a', 's', 'd']) keys[c] = 0; for (let i = 0; i < 40 && G.A; i++) step(20, hold) };
att('claw', 1, [1.2, 1.9]); att('bite', 1, [1.5, 2.3]); att('wave', 1, [3.2, 4.2]); att('under', 1, [3.4, 4.6], { st: 'd' }); att('jet', 2, [2.2]); att('tail', 2, [1.1, 1.5]); att('charge', 2, [2.6], { st: 'd' }); att('whirl', 3, [3.2], { st: 'd' });
seaCrew(5); step(330, hold); shot('the swimming dead'); until(() => !G.A, 900); G.gp = 1e9; step(120, hold);
seaBeat(); to(0, 2.2); shot('beaten'); to(2.2, 5.4); shot('down the drain'); to(5.4, 6.8); shot('a last wave'); to(6.8, 10.6); shot('the duck'); until(() => SEA.ph == 'cross', 500); to(0, 8.4); shot('on to the Island'); to(8.4, 13.4); shot('land');
until(() => mode != 'play', 600); log('ends in mode', mode, CWIN && CWIN.ci, seaErr.concat(prtErr).join(' | ') || 'no errors');
