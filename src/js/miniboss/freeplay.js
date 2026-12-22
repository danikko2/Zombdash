//# miniboss/freeplay.js — V3 Phase C: free play under Dynamic Spawning V2 (archetype introduction policy, elites, growth caps) and the co-op controls (1-4 players)
// =====================================================================================
// Free play (with V2 on): every 10th wave is a dedicated top-tier encounter (zombies/dynamic-waves.js), the wave after
// it a recovery wave. Which archetype a boss wave brings, and which may come as elites, follows DYNFP.policy:
//   run       (default) archetypes are met through this run's boss waves: each boss wave brings one not yet met, the
//             lowest difficulty class first (Easy, Moderate, Hard, Very hard), until all are met, then any; elites only
//             of those met
//   campaign  the account's campaign introductions count from the start (for elites); boss waves still bring unmet ones first
//   all       every enabled archetype from the start; boss waves pick by repeat weight
//   pool      only the archetypes switched on in DYNFP.pool, all from the start
// Free play never writes the campaign records (this run's are DYNFPR, forgotten when the run ends).
// A free play wave counts as campaign level 1 + (its ten − 1) × DYNB.fpLv for every level-based rule (elite tiers,
// stages, the level × of chances, curves). Elite chances: DYNEL.fp1 for waves 1-9, DYNEL.fpN for the waves of every
// later ten (x2-x9; x1 is the recovery wave). Caps against health inflation at very high waves: DYNFP.zhpCap (ordinary
// zombies' wave health ×), DYNFP.bCap / bSpCap (a boss's growth past its first wave, health and speed).
//
// Co-op controls DYNCO (with V2 on, campaign and free play), one value per team size 1-4 players, on top of the legacy
// scaling (+60% zombies a player, MBG.pl boss health): × ordinary zombies, × their health, × boss health and damage
// (dedicated), × elite health and damage, × support zombies of boss waves, × elite chance, + most elites alive,
// + elites per elite wave. The defaults raise elite pressure with more players rather than health.
// =====================================================================================
var DYNFP = { policy: 'run', pool: {}, zhpCap: 30, bCap: 3.5, bSpCap: 1.3 };
for (const a in MBA) if (!MBA[a].community) DYNFP.pool[a] = 1;
var DYNCO = {
  n: [1, 1, 1, 1], hp: [1, 1, 1, 1], bhp: [1, 1, 1, 1], bdmg: [1, 1, 1, 1], ehp: [1, 1, 1, 1], edmg: [1, 1, 1, 1], sup: [1, 1, 1, 1],
  ech: [1, 1.15, 1.3, 1.45], emost: [0, 0, 1, 1], enum: [0, 0, 0, 1]
};
const DYNCON = { n: 'ordinary zombies ×', hp: 'ordinary zombie health ×', bhp: 'boss health × (dedicated)', bdmg: 'boss damage × (dedicated)', ehp: 'elite health ×', edmg: 'elite damage ×',
  sup: 'support zombies of boss waves ×', ech: 'chance of elites ×', emost: 'most elites alive +', enum: 'elites per elite wave +' };
let DYNFPR = null;                                // this free play run's records { i: { archetype: level }, last }
function dsPlayers() { return Math.max(1, Math.min(4, (typeof MPn == 'number' && MPn) || 1)) }   // (a function: the Spawning Lab can scale as if another team size played)
const dsCo = k => { const L = DYNCO[k], v = Array.isArray(L) ? +L[dsPlayers() - 1] : NaN; return isFinite(v) ? v : (k == 'emost' || k == 'enum' ? 0 : 1) };
// free play wave w as a campaign level
const dsFpLevel = w => Math.max(1, Math.min(25, 1 + Math.floor((Math.max(1, w) - 1) / 10) * (+DYNB.fpLv || 3)));
const dsFpRun = () => DYNFPR || (DYNFPR = { i: {}, last: null });
// the records free play rules read (policy): { i: { archetype: level it counts from } }
function dsFpRec() { const C = dsMbCfg(), en = dsMbOn(C), R = dsFpRun(), P0 = DYNFP.policy, out = { i: {}, s: {} };
  if (P0 == 'all') en.forEach(a => out.i[a] = 0); else if (P0 == 'pool') en.filter(a => +DYNFP.pool[a]).forEach(a => out.i[a] = 0);
  else { if (P0 == 'campaign') try { const c = (S.ac && S.ac.mbu && S.ac.mbu.c) || { i: {} }; for (const a in c.i) if (en.includes(a)) out.i[a] = 0 } catch (e) {}
    for (const a in R.i) if (en.includes(a) && out.i[a] == null) out.i[a] = R.i[a] }
  return out }
// the archetype free play boss wave w brings
function dsFpPick(w) { const C = dsMbCfg(), R = dsFpRun(), P0 = DYNFP.policy, rnd = dsRng((DYNS ^ Math.imul(w + 17, 0x9E3779B1)) | 0);
  let en = dsMbOn(C); if (P0 == 'pool') en = en.filter(a => +DYNFP.pool[a]); if (!en.length) return null;
  const roll = L => { let t = L.reduce((q, e) => q + e[1], 0); if (!(t > 0)) { L.forEach(e => e[1] = 1); t = L.length } let r = rnd() * t; for (const e of L) { r -= e[1]; if (r <= 0) return e[0] } return L[L.length - 1][0] };
  if (P0 == 'run' || P0 == 'campaign') { const un = en.filter(a => R.i[a] == null);
    if (un.length) { const K = Object.keys(C.cls), lo = Math.min(...un.map(a => K.indexOf(C.arch[a].cls) < 0 ? 9 : K.indexOf(C.arch[a].cls))), L = un.filter(a => (K.indexOf(C.arch[a].cls) < 0 ? 9 : K.indexOf(C.arch[a].cls)) == lo);
      return roll(L.map(a => [a, Math.max(0, +C.arch[a].w)])) } }
  const L = en.filter(a => en.length < 2 || a != R.last).map(a => [a, Math.max(0, +C.arch[a].rw)]); return roll(L) }

// boss waves in free play: the policy's archetype
{ const d0 = mbDealArch; mbDealArch = function (w) { if (!dsOn() || GMD != 'f' || !+DYNB.top) return d0.apply(this, arguments); const a = dsFpPick(w); if (a && MBA[a]) { dsFpRun().last = a; return a } return d0.apply(this, arguments) } }
// a defeated free play boss wave: met in this run (never the campaign's records)
{ const u0 = upd; upd = function () { const X = MBX, r = u0.apply(this, arguments);
  if (X && X === MBX && X.dead && !X.dsFp && dsOn() && GMD == 'f' && zBossW(wave)) { X.dsFp = 1; const R = dsFpRun(); if (R.i[X.a] == null) R.i[X.a] = dsFpLevel(wave) }
  return r } }
{ const s0 = start; start = function () { DYNFPR = null; return s0.apply(this, arguments) } }
if (typeof startMP == 'function') { const s0 = startMP; startMP = function () { DYNFPR = null; return s0.apply(this, arguments) } }

// caps against health inflation (V2, both modes; only very high free play waves reach them by default)
{ const h0 = zHpK; zHpK = function (w) { const v = h0.apply(this, arguments); if (!dsOn()) return v; const c = +DYNFP.zhpCap; return (c > 0 ? Math.min(v, c) : v) * dsCo('hp') } }
{ const s0 = mbScale; mbScale = function (R, o) { const K = s0.apply(this, arguments); if (!dsOn()) return K;
  const tr = Math.max(0, Math.floor((K.ctx.wave - mbTierWave(R.i)) / 20)), g = Math.pow(+MBG.grow || 1, tr), gs = Math.pow(+MBG.spGrow || 1, tr);
  if (+DYNFP.bCap > 0 && g > +DYNFP.bCap) K.hp *= +DYNFP.bCap / g; if (+DYNFP.bSpCap > 0 && gs > +DYNFP.bSpCap) K.sp *= +DYNFP.bSpCap / gs;
  if (K.ctx.role == 'elite') { K.hp *= dsCo('ehp'); K.dmg *= dsCo('edmg') } else { K.hp *= dsCo('bhp'); K.dmg *= dsCo('bdmg') }
  K.hp = Math.max(1, K.hp); return K } }
// co-op: ordinary zombies and boss-wave support
{ const w0 = zWaveN; zWaveN = function (n) { const v = w0.apply(this, arguments); if (!dsOn() || !DYNW || DYNW.w != wave) return v;
  const k = DYNW.boss ? dsCo('sup') : dsCo('n'); if (k == 1) return v; const v2 = Math.max(1, Math.round(v * k)); if (!DYNW.boss) { DYNW.n = v2; if (DYNW.it != null) DYNW.itT = Math.min(v2, Math.max(+DYN.intro.min || 0, Math.round(dsShare(DYNW.it) * v2))) } return v2 } }

// Game Balance → Free play & co-op
function dsFpBal(add) {
  const g = 'dynfp', s = 'Free play (Dynamic Spawning V2)', YN = [['1', 'Yes'], ['0', 'No']];
  add('Dfpol', g, s, 'Archetypes in free play', DYNFP, 'policy', 0, 0, 0, [['run', 'Met through this run\'s boss waves'], ['campaign', 'Campaign introductions count'], ['all', 'All from the start'], ['pool', 'Only the pool below, from the start']]);
  add('Dffl', g, s, 'A free play ten counts as this many campaign levels', DYNB, 'fpLv', 0, 5, .5);
  add('Dfzc', g, s, 'Most ordinary zombie health × from waves (0 = no cap)', DYNFP, 'zhpCap', 0, 500, 1);
  add('Dfbc', g, s, 'Most boss health growth × past its first wave (0 = no cap)', DYNFP, 'bCap', 0, 50, .1); add('Dfbs', g, s, 'Most boss speed growth × (0 = no cap)', DYNFP, 'bSpCap', 0, 3, .05);
  for (const a in DYNFP.pool) add('Dfp' + a, g, 'Free play pool (policy: only the pool)', dsMbName(a), DYNFP.pool, a, 0, 0, 0, YN);
  DYNEL.fp1.forEach((_, i) => add('Dfe' + (i + 1), g, 'Free play elites: chance % in waves 1-9', 'Wave ' + (i + 1), DYNEL.fp1, i, 0, 100, 1));
  DYNEL.fpN.forEach((_, i) => add('Dfn' + (i + 2), g, 'Free play elites: chance % in every later ten (x1 is recovery)', 'Waves ' + (i + 12) + ', ' + (i + 22) + ', ' + (i + 32) + '…', DYNEL.fpN, i, 0, 100, 1));
  for (const k in DYNCO) DYNCO[k].forEach((_, i) => add('Dco' + k + (i + 1), g, 'Co-op (V2): ' + DYNCON[k], (i + 1) + ' player' + (i ? 's' : ''), DYNCO[k], i, k == 'emost' || k == 'enum' ? 0 : .1, k == 'emost' || k == 'enum' ? 4 : 4, k == 'emost' || k == 'enum' ? 1 : .05));
}
