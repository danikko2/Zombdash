//# map=0 mode=f cols=4 k=.62
// The four guns of the secret base (weapons/secret.js to secret-6.js) at work, move by move: charging, the line, the hole in the wall; the mace out, back, caught, off a mini-boss, as a swing; the breath, ice, one figure breaking the
// next; the arc growing, too hot, the burst, hair on end; and the moment one is found.
//   node tools/film.js tools/film/secret-guns.js OUT.png [--map 2 (dark)] [--size 844x390 --touch] [--players 2 (the first one shoots)]
step(4); zs = []; toSp = 1; spT = 1e9; BRK = null; const only = 0;   // (19 to 22: one of them only)
PL.forEach(p => { p.mx = p.hp = 5; p.own = [0, 19, 20, 21, 22]; amFix(p); for (const k in AMI) p.am[k] = AMI[k].max; crOn(p) }); await wait(900); step(2);
const spot = (w, h) => { let b = null; for (let y = 160; y < WH - 160; y += 16) for (let x = 160; x < WW - 160; x += 16) { if (WL.some(q => q[4] != 2 && q[0] < x + w && q[0] + q[2] > x - 40 && q[1] < y + h && q[1] + q[3] > y - h)) continue; const d = Math.hypot(x - HS.px, y - HS.py); if (!b || d < b.d) b = { x, y, d } } return b };
const s = spot(420, 170) || spot(330, 110) || spot(220, 80) || { x: P.x, y: P.y }; P.x = s.x; P.y = s.y; let aimX = 300, down = 0;
const keep = () => { for (const p of PL) { p.hp = p.mx; p.inv = 1e9 } toSp = 1; spT = 1e9; bossQ = -1; BRK = null; banner = 0 };
// one's own hand on the trigger, whatever the screen: the mouse, or the right stick on a touch screen
{ const i0 = inp; inp = arsInpW(p => { if (p !== P && p !== PL[0]) return i0(p); p.a = Math.atan2(-6, aimX); return { mx: 0, my: 0, fire: !!down } }) }
const go = (n, f) => step(n, i => { keep(); return f && f(i) }), N = (n, w, h) => shot(n, [P.x + 130, P.y - 10, w || 420, h || 270]);
const Z = (t, x, y, o) => { const z = mk(t, x, y); Object.assign(z, { spm: 1e-4 }, o || {}); zs.push(z); return z };
const row = (hp, n) => { zs = []; [0, 1, 0, 2, 0, 1, 0, 0, 1].slice(0, n || 9).forEach((t, i) => Z(t, P.x + 90 + (i % 3) * 52, P.y - 46 + (i / 3 | 0) * 44 + (i % 3) * 8, hp ? { hp } : {})) };
const gun = g => { P = PL[0]; P.cur = g; P.rl = 0; P.mg[g] = AMG(g, 0); down = 0; go(8) }, home = () => until(() => { keep(); return !P.ars || !P.ars.mc && !P.ars.sw }, 300);
if (!only || only == 19) { gun(19); row(); go(6); down = 1; go(20); N('Final Notice: charging'); go(26); N('charged'); down = 0; go(3); N('the line'); go(14); N('+14') }
if (!only || only == 20) { gun(20); row(1e4, 3); down = 1; go(20); down = 0; N('Return to Sender: out'); go(20); N('and back'); until(() => { keep(); const M = P.ars.mc; if (!M) return 1; down = M.ph == 1 && arsEta(M) < ARSN.mace.win * .5 && M.pr == null ? 1 : 0; return M.n }, 400); down = 0; go(10); N('caught: harder'); home();
  zs = []; const z = mbMake(28, P.x + 150, P.y, { wave: 20, role: 'dedicated' }), x = z.x; zs.push(z); const pin = () => { z.x = x; z.y = P.y; z.kx = z.ky = 0 }; down = 1; go(9, pin); down = 0; go(16, pin); N('off a mini-boss'); home(); zs = []; go(20); Z(0, P.x + 42, P.y, { hp: 1e4 }); go(4); down = 1; go(12); down = 0; N('a swing'); home() }
if (!only || only == 21) { gun(21); row(); down = 1; go(22); N('Cold Case: the breath'); go(34); N('ice'); down = 0; const f = zs.find(z => z.ice > 0); if (f) arsDeal(P, 21, f, 1, 60, 0); go(9); N('one breaks'); go(14); N('and the next') }
if (!only || only == 22) { gun(22); row(1e5); down = 1; go(8); N('Power Trip: two'); go(150); N('more, and hot'); until(() => { keep(); return P.ars.dead > 0 }, 300); go(6); N('it bursts'); down = 0; go(60); N('hair on end') }
zs = []; arsFound(P, 20); go(40); shot('found', [cam.x + W / 2, cam.y + (H < 480 ? H - 135 : H * .13 + 125), Math.min(W, 560), 270]);
