//# weapons/secret-late.js — the secret guns' hooks that must sit outside everybody else's: the trigger, what a hit does to an ice figure, zombies that stand still as ice, how they are drawn, how survivors hold the mace (Dec 25, 2026; loads after the zombies)
arsHook();
// a hit on an ice figure breaks it, whatever the hit (weapons/secret-4.js): no body, no blood, no wet sound
// ARSICE: the figure that is breaking at this moment: what is inside it does not go off (an Exploder's blast, a Toxic's gas, a Splitter's small ones)
let ARSICE = null;
{ const f0 = zPop; zPop = function () { if (ARSICE) return; return f0.apply(this, arguments) } }
{ const f0 = acid; acid = function () { if (ARSICE) return; return f0.apply(this, arguments) } }
{ const f0 = zQ; zQ = function (o) { if (ARSICE && ARSICE.t == 4 && o && o.t == 5) return; return f0.apply(this, arguments) } }
{ const s0 = sfx; sfx = function (n) { if (ARSNS && (n == 'splat' || n == 'hit' || n == 'split')) return; return s0.apply(this, arguments) } }
const arsRed = (n0, T, A) => { for (let i = n0; i < pt.length; i++) if (pt[i].c == T.c || pt[i].c == '#b32f2f' || ZLBLOOD.c.includes(pt[i].c)) pt[i].c = A[i % A.length] };   // the bits a kill throws, in other colours
{ const h0 = hurt; hurt = function (z, d, kx, ky) {
  if (z && z.brt > 0 && z.mbo) return h0.call(this, z, (+d || 0) * ARSN.cold.brD, kx, ky);
  if (z && ARSNB && z.hp > 0 && !(z.ice > 0)) { const n = pt.length, r = h0.apply(this, arguments); if (z.hp <= 0) arsRed(n, ZT[z.t], ARSBY == 'arc' ? ['#dff1ff', '#8fd0ff', '#4b4650', '#2e2b33'] : ['#d8f1ff', '#9fd6ee']); return r }
  if (!z || !(z.ice > 0) || !(z.hp > 0) || !(+d > 0) || ARSCB) return h0.apply(this, arguments);
  const n0 = pt.length, T = ZT[z.t], x = z.x, y = z.y; z.ice = 0; z.gz = z.gz0 || 0; z.icn = 1; z._zde = 1; ARSNS++; const I0 = ARSICE; ARSICE = z; let r; try { r = h0.call(this, z, 1e7, kx, ky) } finally { ARSNS--; ARSICE = I0 }
  if (z.hp <= 0) { arsRed(n0, T, ['#d8f1ff', '#9fd6ee']); try { arsShatter(z, P, kx, ky) } catch (e) { arsErr('shatter', e) } } else { z.icn = 0; z._zde = 0; arsThaw(z) } return r } }
{ const s0 = zlSpray; zlSpray = function () { if (ARSNB) return; return s0.apply(this, arguments) } }
{ const d0 = zlDie; zlDie = function (z) { if (z && z.icn) return; const r = d0.apply(this, arguments); if (z && ARSBY == 'arc') for (let i = 0; i < 4; i++) sk.push({ x: z.x + (Math.random() - .5) * 16, y: z.y + 4 + (Math.random() - .5) * 10, vx: (Math.random() - .5) * 8, vy: -18 - Math.random() * 16, l: 1.1, m: 1.3 }); return r } }
// which of them hit him and which way, for the fall, the flinch and the blood (chars/zombie-deaths.js reads z._zh)
function arsZh(z) { const h = z && z._zh, B = ARSPB; if (!B || !h || h[2]) return; h[2] = B; if (!h[0] && !h[1]) { h[0] = Math.cos(B.a); h[1] = Math.sin(B.a) } }
{ const e0 = zdEvent; zdEvent = function (z) { arsZh(z); return e0.apply(this, arguments) } }
{ const h0 = zdHit; zdHit = function (z) { arsZh(z); return h0.apply(this, arguments) } }
// how much each throws a mini-boss off balance, for every point of damage (miniboss/core.js, mbStgGun)
for (const [k, v] of [['rail', 1.2], ['mace', 2.6], ['cold', .3], ['arc', .5]]) if (MBG.stg[k] == null) MBG.stg[k] = v;
// a figure does nothing at all: the zombie loop leaves it out (game/update.js asks garZ for every zombie with z.gz)
{ const g0 = garZ; garZ = function (z, dt) { if (z.ice > 0) return 1; return g0.apply(this, arguments) } }
// Dr. Quill's needles break to the line and the mace as they do to bullets (bosses/quill.js)
ARSWAY.push((x0, y0, x1, y1, r) => { if (typeof QLL == 'undefined' || !QLL || !QLL.S || typeof qllNeedleBreak != 'function') return; for (const s of QLL.S) if (!s.dn && svSegD(s.x, s.y - 10, x0, y0, x1, y1) < r + 8) qllNeedleBreak(s) });
// ---------- drawing ----------
// a figure keeps the pose it froze in, for its shadow too
{ const f0 = zFr; zFr = function (z, T) { const F = z.ice > 0 && z.icF; if (F) { const I = z.icp; return Object.assign({}, F, { by0: z.y + (I ? I.d0 : 18), by: z.y + (I ? I.dy : 18) }) } return f0.apply(this, arguments) } }
{ const d0 = zDr; zDr = function (z) { if (z && (z.ice > 0 || z.ich > .06 || z.zap > 0 || z.brt > 0)) return arsZ(z, () => d0.apply(this, arguments)); return d0.apply(this, arguments) } }
// ---------- how a survivor holds the mace: the rig's pose for a sword (chars/rig.js), with the mace's picture in it ----------
// resting on his shoulder; back over it for a wind-up; across in front of him for a swing; nothing in his hands while it is away
function arsPose(p) {
  const A = p.ars, a = Number.isFinite(p.a) ? p.a : 0, c = Math.cos(a), sd = c >= 0 ? 1 : -1; if (A && A.mc) return { cb: { down: 1 } };
  if (A && A.sw) return { sw: arsSwA(A.sw, Math.min(1, A.sw.t / A.sw.T)) };
  if (A && A.wu > 0) { const u = 1 - A.wu / (A.wT || .1); return { sw: A.wk ? a + (A.side || 1) * (1.6 + .35 * u) : a - sd * (2.2 + .3 * u) } }
  // at rest: over his right shoulder, its head clear of his own (one side or the other of him; it changes sides with a little play)
  const s = Math.sin(a), x = -.85 * (c + s), k = A || {}; if (!k.rs || Math.abs(x) > .3) k.rs = x < 0 ? -1 : 1;
  return { sw: Math.atan2(-.6, k.rs * Math.max(.75, Math.abs(x))), rest: 1, back: s > .35 || s > -.35 && c < 0 };
}
{ const s0 = crSnap; crSnap = function (p) { if (!p || !arsNa(p.cur) || p.ng || p.cb || p.sw) return s0.apply(this, arguments); const q = arsPose(p), rl = p.rl; p.sw = q.sw; p.cb = q.cb; p.rl = 0; try { const r = s0.apply(this, arguments); if (q.rest && r.sw) r.sw.back = q.back; r.arsM = 1; r.arsG = crGunPx(p.cur, crCm(p), crCfr(p)); return r } finally { p.sw = null; p.cb = null; p.rl = rl } } }
{ const p0 = crPaint; crPaint = function (b, P0) { const G = P0 && P0.arsM && P0.sw && P0.arsG; if (!G) return p0.apply(this, arguments); const K = {}, S_ = CRSWORD; for (const k of ['b', 'p', 'R', 'big', 'rot']) { K[k] = S_[k]; S_[k] = G[k] } try { return p0.apply(this, arguments) } finally { Object.assign(S_, K) } } }
// what is lit on the gun, over the survivor (under him when the gun is on his far side); his hair on end
{ const c0 = crDrawP; crDrawP = function () { const p = P; if (!p || !arsK(p.cur) && !(p.ars && p.ars.hair > 0)) return c0.apply(this, arguments); let u = 0; try { const { P0 } = crPic(p); u = crGunBehind(P0) && !P0.sw && Math.sin(P0.qa) < -.5 } catch (e) {} const on = () => { try { if (arsK(p.cur)) arsOn(p) } catch (e) { arsErr('on the gun', e) } }; if (u) on(); const r = c0.apply(this, arguments); if (!u) on(); try { arsHair(p); if (arsK(p.cur) == 'rail') arsGuide(p) } catch (e) { arsErr('hair', e) } return r } }
