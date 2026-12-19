//# miniboss/elites.js — V3 Phase C: unlocked tier 1 and tier 2 mini-bosses as elites in regular campaign waves (chance by wave, gaps, campaign stages, arrival timing and warning)
// =====================================================================================
// Only with Dynamic Spawning V2 on, only in the campaign (free play gets its own policy later). An elite is an
// archetype the account has introduced (miniboss/schedule.js: dsMbElite says which tiers may come on this level),
// spawned into a regular wave as one tougher enemy: role 'elite' (its elite health × MBG.elite, the small bar over its
// head, no boss intro, no boss music), scaled to the gun expected on the level (zombies/dynamic-waves.js).
//
// Each eligible wave (a chance above 0, not a boss wave, the survivor wave or a recovery wave, and an archetype ready)
// rolls DYNEL.p[wave] × its campaign stage's k. An elite wave brings n of them (the stage's nLo-nHi), each arriving at
// its own point of the wave (early 10-30%, middle 35-65% or late 70-90% of its spawns, by weight), announced DYNEL.warn
// seconds before (a line over every player and a growl; where it comes from is not shown), at a spawn spot off screen.
// Never more alive than the stage's `most` nor the archetype's own `max`; one waiting for room comes when there is.
// Randomness: after maxDry eligible waves in a row without an elite the next eligible wave has one; minGap waves at
// least between elite waves. A wave's plan is kept (a restarted wave brings the same). The wave can't end before its
// elites have come.
// =====================================================================================
var DYNEL = {
  on: 1, force: 0,                                // force: every eligible wave has one (testing)
  // % chance a campaign wave has elites, waves 1-19 (wave 10 is the dedicated boss, 11 recovery, 20 the survivor boss)
  p: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 25, 40, 40, 60, 60, 75, 75, 75],
  // campaign stages (levels up to `to`): k × the chance, t2 share of tier 2 (when tier 2 may come), most alive, elites per elite wave nLo-nHi
  st: [{ to: 5, k: 1, t2: 0, most: 1, nLo: 1, nHi: 1 }, { to: 10, k: 1.1, t2: .2, most: 1, nLo: 1, nHi: 1 }, { to: 15, k: 1.15, t2: .4, most: 2, nLo: 1, nHi: 2 },
    { to: 20, k: 1.2, t2: .5, most: 2, nLo: 1, nHi: 2 }, { to: 25, k: 1.25, t2: .6, most: 3, nLo: 2, nHi: 3 }],
  maxDry: 3, minGap: 0,
  when: { early: 1, mid: 1.5, late: 1 }, warn: 1.5,
  pay: [.3, .5]                                   // an elite's kill pays × its boss's scrap (tier 1, tier 2), like its elite health
};
const DYNELW = { early: [.1, .3], mid: [.35, .65], late: [.7, .9] };
let DYNELR = null, DYNELO = null;                 // this run's plans { w: {wave: plan}, dry, last } · the role mbInit gives the elite it is spawning
const dsElStage = L => DYNEL.st.find(s => L <= +s.to) || DYNEL.st[DYNEL.st.length - 1];
// the (archetype, tier) pairs that may come as elites on level L, with weights
function dsElPairs(L, S0) { const C = dsMbCfg(), out = [];
  for (const a of dsMbOn(C)) { const X = C.arch[a], A = MBA[a]; if (!A || !(+X.ew > 0)) continue;
    const t1 = dsMbElite(a, 0, L) && +MBG.eliteTiers[0], t2 = dsMbElite(a, 1, L) && +MBG.eliteTiers[1] && A.tiers.length > 2, h = Math.max(0, Math.min(1, +S0.t2 || 0));
    if (t1 && t2) { if (h < 1) out.push([a, 0, X.ew * (1 - h)]); if (h > 0) out.push([a, 1, X.ew * h]) } else if (t1) out.push([a, 0, +X.ew]); else if (t2) out.push([a, 1, +X.ew]) }
  return out }
// the plan for wave w (null: no elites this wave), made once a wave and kept
function dsElPlan(w) {
  const R = DYNELR || (DYNELR = { w: {}, dry: 0, last: 0 }); if (R.w[w] !== undefined) return R.w[w] && { list: R.w[w].list.map(e => Object.assign({}, e, { st: 'wait' })) };
  const keep = v => (R.w[w] = v, v && { list: v.list.map(e => Object.assign({}, e)) });
  if (!+DYNEL.on || !dsOn() || GMD != 'c' || zBossW(w) || w >= 20 || (DYNW && DYNW.w == w && DYNW.kind == 'recovery')) return keep(null);
  const L = dsLevel(); if (!(L > 0)) return keep(null);
  const S0 = dsElStage(L), A = dsElPairs(L, S0), p = Math.min(.95, (+DYNEL.p[w - 1] || 0) / 100 * (+S0.k || 1));
  if (!A.length || !(p > 0)) return keep(null);                                       // not an eligible wave
  if (R.last && +DYNEL.minGap > 0 && w - R.last <= +DYNEL.minGap) return keep(null);
  const rnd = dsRng((DYNS ^ Math.imul(w + 11, 0x9E3779B1) ^ Math.imul(L + 1, 0xC2B2AE35)) | 0), force = +DYNEL.force || (+DYNEL.maxDry > 0 && R.dry >= +DYNEL.maxDry);
  if (!force && rnd() >= p) { R.dry++; return keep(null) }
  R.dry = 0; R.last = w; const lo = Math.max(1, +S0.nLo || 1), n = lo + Math.floor(rnd() * (Math.max(lo, +S0.nHi || lo) - lo + 1)), list = [];
  const wt = e => e[e.length - 1], roll = L2 => { let r = rnd() * L2.reduce((q, e) => q + wt(e), 0); for (const e of L2) { r -= wt(e); if (r <= 0) return e } return L2[L2.length - 1] };   // weight = an entry's last item
  const WK = Object.keys(DYNELW).map(k => [k, Math.max(0, +DYNEL.when[k] || 0)]).filter(e => e[1] > 0);
  for (let k = 0; k < n; k++) { const [a, i] = roll(A), wk = WK.length ? roll(WK)[0] : 'mid', [x, y] = DYNELW[wk]; list.push({ a, i, when: wk, at: x + rnd() * (y - x), st: 'wait' }) }
  list.sort((x, y) => x.at - y.at); return keep({ list });
}
const dsElAlive = a => zs.filter(z => z.hp > 0 && z.mbo && z.mbo.role == 'elite' && (!a || z.mbo.a == a)).length;
// bring one elite in: off screen, at a spawn spot, near a random living player
function dsElSpawn(e) { const t = MBA[e.a].tiers[e.i].t, P0 = P; P = rndAlive(); DYNELO = { role: 'elite' }; let z = null;
  try { z = spawnZ(t) } finally { DYNELO = null; P = P0 } if (z) { for (let j = 0; j < 3; j++) mbWall(z); z.dsEl = 1; e.st = 'in'; MBST.elites = (MBST.elites || 0) + 1 } return z }
function dsElWarn(e) { const n = MBA[e.a].tiers[e.i].n; for (const q of PL) if (!q.dead) FT.push({ x: q.x, y: q.y - 46, t: 'ELITE INCOMING: ' + n.toUpperCase(), c: '#ff9a4a', l: Math.max(1.2, +DYNEL.warn + .6) });
  try { sfx('newz') } catch (er) {} e.st = 'warn'; e.t = +DYNEL.warn || 0 }
// the wave's elites: arrive when the wave has spawned their share, after the warning, when there is room
function dsElTick(dt) { const X = DYNEL.cur; if (!X || X.w != wave) return; const W = dsW(), done = W ? W.sp / Math.max(1, W.n) : 1, empty = toSp == 0 && !zs.length;
  const S0 = dsElStage(dsLevel()), room = e => dsElAlive() < Math.max(1, +S0.most || 1) && dsElAlive(e.a) < Math.max(1, +dsMbCfg().arch[e.a].max || 1);
  for (const e of X.list) { if (e.st == 'in') continue;
    if (e.st == 'wait' && (done >= e.at || empty)) dsElWarn(e);
    if (e.st == 'warn') { e.t -= dt; if ((e.t <= 0 && room(e)) || (empty && !zs.length)) dsElSpawn(e) } } }

// an elite's kill pays its share of the boss's scrap: the kill code reads ZT[t].v right after pKill (solo through
// zCash, split screen directly), so it is lowered for that one kill and put back at gainXP, which always follows
let DYNELV = null; const dsElPut = () => { if (DYNELV) { DYNELV[0].v = DYNELV[1]; DYNELV = null } };
{ const k0 = pKill; pKill = function (z, T) { dsElPut(); if (z && z.mbo && z.mbo.role == 'elite' && T && T.v > 0) { const k = +DYNEL.pay[Math.min(z.mbo.i, DYNEL.pay.length - 1)]; if (k >= 0 && k != 1) { DYNELV = [T, T.v]; T.v = Math.round(T.v * k) } } return k0.apply(this, arguments) } }
{ const g0 = gainXP; gainXP = function () { dsElPut(); return g0.apply(this, arguments) } }
// the role an elite is given when the shared spawner inits it
{ const i0 = mbInit; mbInit = function (z, o) { if (DYNELO && !o) o = DYNELO; return i0.call(this, z, o) } }
// a new wave: its elite plan
{ const n0 = nextWave; nextWave = function () { const r = n0.apply(this, arguments); const P1 = dsElPlan(wave); DYNEL.cur = P1 ? Object.assign({ w: wave }, P1) : null; return r } }
{ const u0 = upd; upd = function (dt) { dsElPut(); if (DYNEL.cur && mode == 'play') dsElTick(dt || 0); return u0.apply(this, arguments) } }
{ const s0 = start; start = function () { DYNELR = null; DYNEL.cur = null; return s0.apply(this, arguments) } }
if (typeof startMP == 'function') { const s0 = startMP; startMP = function () { DYNELR = null; DYNEL.cur = null; return s0.apply(this, arguments) } }
// the spawn overlay: this wave's elites
if (typeof zdText == 'function') { const d0 = zdText; zdText = function () { const s = d0.apply(this, arguments), X = DYNEL.cur; if (!X || X.w != wave) return s;
  return s + '\nElites: ' + X.list.map(e => MBA[e.a].tiers[e.i].n + ' ' + e.when + ' ' + Math.round(e.at * 100) + '% ' + e.st).join(', ') } }

// Game Balance → Boss introductions: the elites
function dsElBal(add) {
  const g = 'dynmb', s = 'Elites in regular campaign waves (tier 1 and 2 of introduced archetypes)', YN = [['1', 'Yes'], ['0', 'No']];
  add('Deon', g, s, 'Elites in regular waves', DYNEL, 'on', 0, 0, 0, YN); add('Defc', g, s, 'Testing: every eligible wave has one', DYNEL, 'force', 0, 0, 0, [['0', 'No'], ['1', 'Yes']]);
  DYNEL.p.forEach((_, i) => add('Dep' + (i + 1), g, s, 'Wave ' + (i + 1) + ': chance of elites %' + (i == 9 ? ' (boss wave: never)' : i == 10 ? ' (recovery)' : ''), DYNEL.p, i, 0, 100, 5));
  add('Dedry', g, s, 'At most this many eligible waves in a row without one (0 = no rule)', DYNEL, 'maxDry', 0, 10, 1); add('Degap', g, s, 'At least this many waves between elite waves', DYNEL, 'minGap', 0, 10, 1);
  add('Dewe', g, s, 'Arrival: early in the wave (weight)', DYNEL.when, 'early', 0, 5, .1); add('Dewm', g, s, 'Arrival: middle (weight)', DYNEL.when, 'mid', 0, 5, .1);
  add('Dewl', g, s, 'Arrival: late (weight)', DYNEL.when, 'late', 0, 5, .1); add('Dewn', g, s, 'Warning before it arrives, seconds', DYNEL, 'warn', 0, 6, .1);
  DYNEL.pay.forEach((_, i) => add('Depy' + i, g, s, 'Tier ' + (i + 1) + ' elite kill pays × its boss\'s scrap', DYNEL.pay, i, 0, 2, .05));
  DYNEL.st.forEach((S0, k) => { const lo = k ? DYNEL.st[k - 1].to + 1 : 1, ss = 'Elites on campaign levels ' + lo + '-' + S0.to;
    add('Des' + k + 'k', g, ss, 'Chance ×', S0, 'k', 0, 3, .05); add('Des' + k + 't2', g, ss, 'Share that are tier 2 (when tier 2 may come)', S0, 't2', 0, 1, .05);
    add('Des' + k + 'm', g, ss, 'Most elites alive at once', S0, 'most', 1, 6, 1); add('Des' + k + 'lo', g, ss, 'Elites in an elite wave: fewest', S0, 'nLo', 1, 6, 1); add('Des' + k + 'hi', g, ss, 'Elites in an elite wave: most', S0, 'nHi', 1, 6, 1) });
}
