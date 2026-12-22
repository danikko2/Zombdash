//# miniboss/encounters.js — Mini-boss encounters: which bosses a boss wave brings, its support horde and reinforcements; the wave hooks
// Boss waves stay where they are (free play every 10th wave, the campaign's wave 10). With MBG.on they bring an
// encounter instead of the old five: mbPlan(wave) picks the archetype (MBG.pool, the same one on a replayed wave), the
// tier (MBG.sched / MBG.camp), how many (two at the top tier from MBG.sched.pair; MBG.extra34 more with 3-4 players)
// and the encounter rules below. The wave ends as every wave does: nothing left to spawn and nothing alive.
//
// MBE[archetype]: the encounter that archetype brings. MBCAMP[map id]: a campaign map's own changes (any of the fields).
//   n bosses (before the extras) · pop support horde, share of a normal wave (.35 = today's boss waves)
//   alive most support zombies alive at once (0 = the usual cap; the rest wait) · gap × seconds between support spawns
//   mix { zombie type: weight } for the support horde (null = the usual mix and its caps)
//   rein { every seconds, n each time, max in all }: extra zombies while a boss lives (killing the bosses stops them)
//   cut 1 = once every boss is dead, support still waiting doesn't come (those alive must still be killed)
// Total wave population (pop, rein) and how many are alive at once (alive, the cap) are separate on purpose.
// (MBE and MBCAMP are declared in miniboss/defs.js; each boss definition fills its own MBE entry: its "encounter" section.)
let MBX = null;        // the encounter now: { a, i, n, t (ZT id), E, bz (its bosses), rt, rn (reinforcements sent), dead }

// the archetype a boss wave deals: weighted by MBG.pool, fixed for a given wave (a replayed wave brings the same)
function mbDealArch(w) {
  const off = Object.keys(MBA).filter(a => !MBA[a].community), L = off.filter(a => +MBG.pool[a] > 0); if (!L.length) return off[0];   // community bosses are never dealt
  let tot = 0; for (const a of L) tot += +MBG.pool[a]; let h = Math.imul((w | 0) + 17, 0x9E3779B1) >>> 0; let r = (h % 10007) / 10007 * tot;
  for (const a of L) { r -= +MBG.pool[a]; if (r < 0) return a } return L[L.length - 1];
}
// the support horde's share of a normal wave for tier i (0-based)
const mbPop = (E, i) => (E.pop == null ? .35 : +E.pop) + (i || 0) * (+E.popS || 0);
function mbPlan(w) {
  const camp = typeof GMD != 'undefined' && GMD == 'c', a = mbDealArch(w), A = MBA[a];
  let i; if (camp) { const m = (typeof cmpI == 'function' ? cmpI() : 0) + 1; i = m >= MBG.camp.t3 ? 2 : m >= MBG.camp.t2 ? 1 : 0 }
  else i = w >= MBG.sched.t3 ? 2 : w >= MBG.sched.t2 ? 1 : 0;
  const E = Object.assign({}, MBE[a] || MBE0, (camp && typeof mapId != 'undefined' && MBCAMP[mapId]) || {});
  let n = +E.n || 1; if (!camp && +E.pair && i == A.tiers.length - 1 && i == 2 && w >= MBG.sched.pair) n = Math.max(n, 2);
  if ((MPn || 0) >= 3) n += +MBG.extra34 || 0;
  n = Math.max(1, Math.min(n, A.tiers[i].max || 3));
  return { a, i, n, t: A.tiers[i].t, E };
}
// the bosses arrive (the first frame of the wave, as the old ones did): each near a random living player, placed by the
// shared spawner (built-in spawn points, a custom map's spawn zones, else a ring just off screen)
function mbStart() {
  const X = MBX; if (!X) return; const P0 = P;
  for (let k = 0; k < X.n; k++) { P = rndAlive(); const z = spawnZ(X.t); if (!z) continue; mbInit(z); for (let j = 0; j < 3; j++) mbWall(z); X.bz.push(z) }
  P = P0; sfx('horn');
}
const mbSupAlive = () => { let n = 0; for (const z of zs) if (!ZT[z.t].boss && z.hp > 0) n++; return n };
function mbMix(m) { let tot = 0; for (const k in m) tot += Math.max(0, +m[k] || 0); if (!(tot > 0)) return null; let r = Math.random() * tot; for (const k in m) { r -= Math.max(0, +m[k] || 0); if (r < 0) return +k } return null }

// ---------- hooks into the waves (all pass straight through while MBG.on is off and no mini-boss is about) ----------
function mbReset() { MBTRAIL = []; MBKILL = []; MBREV = []; MBX = null; MBQZ = []; MBDEAD = []; MBPJ = []; MBHZ = []; MBRC = [] }
{ const s0 = start; start = function () { mbReset(); return s0.apply(this, arguments) } }
if (typeof startMP == 'function') { const s0 = startMP; startMP = function () { mbReset(); return s0.apply(this, arguments) } }
{ const n0 = nextWave; nextWave = function () {
  MBX = null; MBQZ = [];
  const r = n0.apply(this, arguments);
  if (bossQ >= 0 && mbOn()) {
    const L = mbPlan(wave); MBX = Object.assign(L, { bz: [], rt: (L.E.rein && L.E.rein.every) || 0, rn: 0, dead: 0 });
    const pop = mbPop(L.E, L.i); if (pop != .35 && toSp > 0) toSp = Math.max(0, Math.round(toSp * pop / .35));
  }
  return r } }
{ const s0 = spawnZ; spawnZ = function (tf) {
  const X = MBX;
  if (X && tf == null && X.E) { if (X.E.alive > 0 && mbSupAlive() >= X.E.alive) return null; if (X.E.mix) { const t = mbMix(X.E.mix); if (t != null) tf = t } }
  const z = s0.call(this, tf); if (z && mbIs(z.t) && !z.mbo) mbInit(z); return z } }
{ const u0 = upd; upd = function (dt) {
  MBCLK += dt; mbWorldTick(dt);
  if (bossQ >= 0 && mbOn()) { if (!MBX) { const L = mbPlan(wave); MBX = Object.assign(L, { bz: [], rt: 0, rn: 0, dead: 0 }) } mbStart(); bossQ = -1 }
  for (const p of PL) { if (p.fx) { mbWebTick(p, dt); mbFxTick(p, dt, 1) } if (p.mbShk > 0) p.mbShk -= dt }
  const X = MBX, ts = toSp, r = u0.apply(this, arguments); if (bs.length) mbDazeShots();
  if (X && X === MBX) {
    const g = X.E.gap == null ? 1 : +X.E.gap; if (toSp < ts && g != 1 && g >= 0) spT *= g;
    const live = X.bz.some(z => z.hp > 0 && zs.includes(z)), R = X.E.rein || {};
    if (live && R.every > 0 && X.rn < (R.max || 0)) { X.rt -= dt; if (X.rt <= 0) { const k = Math.min(R.n || 0, R.max - X.rn); toSp += k; X.rn += k; X.rt = R.every } }
    if (!live && X.bz.length && !X.dead) { X.dead = 1; if (+X.E.cut) toSp = 0 }
  }
  return r } }
// hits on ordinary zombies from boss attacks land after the zombie loop, before the bullets (zSep runs there)
{ const z0 = zSep; zSep = function () { mbFlushZ(); return z0.apply(this, arguments) }; zSep.base = z0.base || z0 }
