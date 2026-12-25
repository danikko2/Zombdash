//# weapons/secret-late.js — the secret guns' hooks that must sit outside everybody else's: the trigger, what a hit does to an ice figure, zombies that stand still as ice, how they are drawn, how survivors hold the mace (Dec 25, 2026; loads after the zombies)
arsHook();
// a hit on an ice figure breaks it, whatever the hit (weapons/secret-4.js): no body, no blood, no wet sound
{ const s0 = sfx; sfx = function (n) { if (ARSNS && (n == 'splat' || n == 'hit')) return; return s0.apply(this, arguments) } }
{ const h0 = hurt; hurt = function (z, d, kx, ky) {
  if (!z || !(z.ice > 0) || !(z.hp > 0) || !(+d > 0) || ARSCB) return h0.apply(this, arguments);
  const n0 = pt.length, T = ZT[z.t], x = z.x, y = z.y; z.ice = 0; z.gz = z.gz0 || 0; z.icn = 1; z._zde = 1; ARSNS++; let r; try { r = h0.call(this, z, 1e7, kx, ky) } finally { ARSNS-- }
  if (z.hp <= 0) { for (let i = n0; i < pt.length; i++) if (pt[i].c == T.c || pt[i].c == '#b32f2f' || ZLBLOOD.c.includes(pt[i].c)) pt[i].c = i % 2 ? '#d8f1ff' : '#9fd6ee'; try { arsShatter(z, P, kx, ky) } catch (e) { arsErr('shatter', e) } } else { z.icn = 0; z._zde = 0; arsThaw(z) } return r } }
{ const s0 = zlSpray; zlSpray = function () { if (ARSNB) return; return s0.apply(this, arguments) } }
{ const d0 = zlDie; zlDie = function (z) { if (z && z.icn) return; return d0.apply(this, arguments) } }
// a figure does nothing at all: the zombie loop leaves it out (game/update.js asks garZ for every zombie with z.gz)
{ const g0 = garZ; garZ = function (z, dt) { if (z.ice > 0) return 1; return g0.apply(this, arguments) } }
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
  return { sw: -Math.PI / 2 - sd * (.62 + .16 * Math.abs(c)) };
}
{ const s0 = crSnap; crSnap = function (p) { if (!p || !arsNa(p.cur) || p.ng || p.cb || p.sw) return s0.apply(this, arguments); const q = arsPose(p), rl = p.rl; p.sw = q.sw; p.cb = q.cb; p.rl = 0; try { const r = s0.apply(this, arguments); r.arsM = 1; r.arsG = crGunPx(p.cur, crCm(p), crCfr(p)); return r } finally { p.sw = null; p.cb = null; p.rl = rl } } }
{ const p0 = crPaint; crPaint = function (b, P0) { const G = P0 && P0.arsM && P0.sw && P0.arsG; if (!G) return p0.apply(this, arguments); const K = {}, S_ = CRSWORD; for (const k of ['b', 'p', 'R', 'big', 'rot']) { K[k] = S_[k]; S_[k] = G[k] } try { return p0.apply(this, arguments) } finally { Object.assign(S_, K) } } }
// what is lit on the gun, over the survivor (under him when the gun is on his far side); his hair on end
{ const c0 = crDrawP; crDrawP = function () { const p = P; if (!p || !arsIs(p.cur) && !(p.ars && p.ars.hair > 0)) return c0.apply(this, arguments); let u = 0; try { const { P0 } = crPic(p); u = crGunBehind(P0) && !P0.sw } catch (e) {} const on = () => { try { if (arsIs(p.cur)) arsOn(p) } catch (e) { arsErr('on the gun', e) } }; if (u) on(); const r = c0.apply(this, arguments); if (!u) on(); try { arsHair(p); if (p.cur === ARSGN.rail) arsGuide(p) } catch (e) { arsErr('hair', e) } return r } }
