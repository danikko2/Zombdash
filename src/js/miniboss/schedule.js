//# miniboss/schedule.js — V3 Phase C: which archetype each campaign level's wave 10 brings (the introduction scheduler, all ten by level 15), the unlock records, validation and a preview
// =====================================================================================
// Only with Dynamic Spawning V2 on (zombies/dynamic-waves.js) and only in the campaign. Off, boss waves deal their
// archetype by MBG.pool weights as before (mbDealArch).
//
// Records (the account, S.ac.mbu = { v: 1, seed, c: { i: { archetype: level it was introduced }, s: { level: archetype
// that level's wave 10 brings } } }): an archetype is introduced when players defeat its dedicated encounter on a
// campaign level. A level keeps the archetype it was given, so replaying a level, or retrying a lost wave 10, brings
// the same one. Free play, the Test Room, playtests and the override modes never write them (DYNMB.rec).
//
// The scheduler (dsPick): a level with no archetype yet gets one of
//   * an archetype fixed to this level (fix);
//   * a new one (not introduced or given to another level yet) whose levels (fix, else lo-hi, else its difficulty
//     class's range) include this one, by weight w × a bonus near its preferred level, but only if every other new one
//     still fits a level of its own before its latest level afterwards (a matching of archetypes to the levels still
//     free, so randomness can never break the guarantee);
//   * a repeat of one already met (by rw × rep, never the last `recent` ones), only when skipping an introduction here
//     still leaves room for every remaining one.
// After all are introduced, every level picks among them (rw). Seeded per account and level.
// Validation (dsMbCheck): ranges, fixed levels, the level 15 deadline and whether every archetype can be introduced in
// time. An invalid set-up never becomes active: the scheduler uses the defaults instead and Game Balance says why.
// =====================================================================================
const DYNMBCLS = { jug: 'easy', charger: 'easy', crusher: 'moderate', arty: 'moderate', burrow: 'moderate', brood: 'hard', harpy: 'hard', crawler: 'hard', bsk: 'vhard', ovl: 'vhard' };   // the director's classes (Dec 19, "for now")
var DYNMB = {
  deadline: 15, levels: 25,                     // every enabled archetype introduced by the deadline · campaign levels
  cls: { easy: [1, 4], moderate: [4, 8], hard: [8, 12], vhard: [11, 15] },   // the V3 spec's suggested introduction levels
  rep: .25, recent: 1, prefK: 2,                // repeat weight × · repeats skip the last N archetypes · preferred-level bonus
  rec: 'record',                                // records: record (the account's) · all (all introduced, not saved) · none · clear (wipe at the next run)
  arch: {}
};
const DYNMBCN = { easy: 'Easy', moderate: 'Moderate', hard: 'Hard', vhard: 'Very hard' };
// per archetype: on · cls · lo / hi / pref / fix (0 = from its class / none) · w first-time weight · rw repeat weight ·
// t1Lv / t1After: tier 1 elites from this campaign level and this many levels after its introduction · t2Lv / t2After the
// same for tier 2 · ew weight among regular-wave elites · max most alive at once as elites · hpK / dmgK its own campaign ×
// notOn: map ids its dedicated encounter never comes on (a map's line-up, e.g. too small for it; data only)
// el: as an elite, per tier (tier 1, tier 2): × health, × damage, × movement speed, × time between attacks, × armour, × its kill pay, × how often it is picked
const dsMbEl = () => ({ hp: 1, dmg: 1, spd: 1, cd: 1, arm: 1, pay: 1, w: 1 });
// e1 / eN: × health on campaign level 1, easing back to × 1 by level eN (early levels, where players have weak guns)
const dsMbDef = a => ({ on: 1, cls: DYNMBCLS[a] || 'moderate', lo: 0, hi: 0, pref: 0, fix: 0, w: 1, rw: 1, t1Lv: 1, t1After: 0, t2Lv: 6, t2After: 2, ew: 1, max: 1, hpK: 1, dmgK: 1, e1: 1, eN: 1, notOn: [], el: [dsMbEl(), dsMbEl()] });
for (const a in MBA) if (!MBA[a].community) DYNMB.arch[a] = dsMbDef(a);
// the director (Dec 19): the Juggernaut a little easier on level 1, easily killed with a pistol (Titan with the Pistol: 110 s → 67 s; SMG 47 s), normal by level 4
if (DYNMB.arch.jug) Object.assign(DYNMB.arch.jug, { e1: .6, eN: 4 });
const DYNMB0 = JSON.parse(JSON.stringify(DYNMB));
let DYNMBT = null;                               // this run's records when not the account's (override modes)

const dsMbName = a => (MBA[a] && MBA[a].n) || a;
// an archetype's levels [lo, hi] in config C
function dsMbRange(C, a) { const X = C.arch[a] || dsMbDef(a), c = C.cls[X.cls] || [1, C.deadline]; if (+X.fix > 0) return [+X.fix, +X.fix]; return [+X.lo || +c[0], +X.hi || +c[1]] }
// the map campaign level L is played on (built-in order; later levels are custom slots: null)
const dsMbMap = L => (typeof LORD != 'undefined' && LORD[L - 1] != null ? LORD[L - 1] : null);
// may archetype a be introduced on level L (its range, its maps, not another archetype's fixed level)
function dsMbCan(C, a, L) { const [lo, hi] = dsMbRange(C, a), X = C.arch[a]; if (L < lo || L > hi || L < 1 || L > C.levels) return false;
  const m = dsMbMap(L); if (m != null && X && Array.isArray(X.notOn) && X.notOn.includes(m)) return false;
  for (const b in C.arch) if (b != a && C.arch[b].on && +C.arch[b].fix == L) return false; return true }
// archetypes of U that can't each get a free level of their own (a maximum matching); [] = all fit
function dsMbFit(C, U, slots) {
  const own = {}, adj = {}; for (const a of U) adj[a] = slots.filter(L => dsMbCan(C, a, L));
  const aug = (a, seen) => { for (const L of adj[a]) { if (seen.has(L)) continue; seen.add(L); if (own[L] == null || aug(own[L], seen)) { own[L] = a; return true } } return false };
  const miss = []; for (const a of U.slice().sort((x, y) => dsMbRange(C, x)[1] - dsMbRange(C, y)[1])) if (!aug(a, new Set())) miss.push(a); return miss;
}
const dsMbOn = C => Object.keys(C.arch).filter(a => MBA[a] && !MBA[a].community && +C.arch[a].on);
// problems with a set-up: { err: [...], warn: [...] }
function dsMbCheck(C) {
  const err = [], warn = [], en = dsMbOn(C), N = a => dsMbName(a);
  if (!en.length) err.push('No archetype is enabled.');
  for (const k in C.cls) { const c = C.cls[k]; if (+c[0] > +c[1]) err.push(DYNMBCN[k] + ': its first level ' + c[0] + ' is after its last ' + c[1] + '.') }
  const fx = {};
  for (const a of en) { const X = C.arch[a], [lo, hi] = dsMbRange(C, a);
    if (+X.fix > 0) { if (fx[X.fix]) err.push(N(a) + ' and ' + N(fx[X.fix]) + ' are both fixed to level ' + X.fix + '.'); fx[X.fix] = a }
    if (lo > hi) err.push(N(a) + ': earliest level ' + lo + ' is after its latest level ' + hi + '.');
    if (lo < 1 || hi > C.levels) err.push(N(a) + ': levels ' + lo + '-' + hi + ' are outside the campaign (1-' + C.levels + ').');
    if (hi > C.deadline) err.push(N(a) + ': latest level ' + hi + ' is after level ' + C.deadline + ' (every archetype must be introduced by then).');
    if (+X.pref > 0 && (+X.pref < lo || +X.pref > hi)) warn.push(N(a) + ': preferred level ' + X.pref + ' is outside its levels ' + lo + '-' + hi + ' (ignored).');
    if (!err.length) { let any = 0; for (let L = 1; L <= C.levels; L++) if (dsMbCan(C, a, L)) any = 1; if (!any) err.push(N(a) + ' can never be introduced: no level of ' + lo + '-' + hi + ' is open to it (fixed levels of others, maps it may not come on).') } }
  if (!err.length) { const all = []; for (let L = 1; L <= C.levels; L++) all.push(L); const miss = dsMbFit(C, en, all);
    if (miss.length) err.push('Impossible deadlines, not enough levels: ' + miss.map(N).join(', ') + ' cannot be introduced in time (' + en.length + ' archetypes need a level each within their ranges).') }
  if (en.length < 10) warn.push(en.length + ' archetypes enabled (the spec asks for all ten by level ' + C.deadline + ').');
  return { err, warn };
}
// the set-up in use: the Game Balance one, or the defaults when it is invalid
function dsMbCfg() { return dsMbCheck(DYNMB).err.length ? DYNMB0 : DYNMB }
// the records: the account's (mode record), else this run's
function dsMbRec() { if (DYNMB.rec == 'all' || DYNMB.rec == 'none') return DYNMBT || (DYNMBT = dsMbTmp());
  const A = (typeof S != 'undefined' && S.ac) || {}, m = A.mbu || (A.mbu = { v: 1, seed: (Math.random() * 2147483647 | 0) || 1 }); return m.c || (m.c = { i: {}, s: {} }) }
const dsMbTmp = () => { const R = { i: {}, s: {} }; if (DYNMB.rec == 'all') for (const a of dsMbOn(dsMbCfg())) R.i[a] = 0; return R };
const dsMbSeed = () => (DYNMB.rec == 'record' && typeof S != 'undefined' && S.ac && S.ac.mbu && S.ac.mbu.seed) || 1;
// may this run write the account's records
const dsMbWrite = () => DYNMB.rec == 'record' && GMD == 'c' && dsOn() && !(typeof PTX != 'undefined' && PTX);
// the archetype for level L (pure: C config, R records, seed); gives { a, kind: 'fixed' | 'new' | 'repeat' | 'kept' }
function dsMbChoose(C, R, L, seed) {
  const en = dsMbOn(C); if (R.s[L] && en.includes(R.s[L])) return { a: R.s[L], kind: 'kept' };
  const intro = new Set(Object.keys(R.i).filter(a => en.includes(a))), pend = new Set();
  for (const l in R.s) if (+l != L && en.includes(R.s[l]) && !intro.has(R.s[l])) pend.add(R.s[l]);
  const U = en.filter(a => !intro.has(a) && !pend.has(a)), used = new Set(Object.keys(R.s).map(Number).filter(l => l != L)), slots = [];
  for (let l = Math.floor(L) + 1; l <= C.levels; l++) if (!used.has(l)) slots.push(l);   // the levels still to come (an earlier level left without one is a replay: not counted on)
  const fx = U.find(a => +C.arch[a].fix == L); if (fx) return { a: fx, kind: 'fixed' };
  const od = U.filter(a => dsMbRange(C, a)[1] < L && L >= dsMbRange(C, a)[0]);   // overdue (records from before V2, a changed set-up): introduce now
  if (od.length) { const r0 = dsRng((seed ^ Math.imul(L + 5, 0x85EBCA6B)) | 0)(); return { a: od[Math.min(od.length - 1, Math.floor(r0 * od.length))], kind: 'new' } }
  const rnd = dsRng((seed ^ Math.imul(L + 3, 0x9E3779B1)) | 0), past = Object.keys(R.s).map(Number).filter(l => l < L).sort((a, b) => b - a).slice(0, +C.recent || 0).map(l => R.s[l]);
  const m = dsMbMap(L), bar = a => m != null && Array.isArray(C.arch[a].notOn) && C.arch[a].notOn.includes(m);
  let nw = U.filter(a => dsMbCan(C, a, L) && !dsMbFit(C, U.filter(b => b != a), slots).length);
  const repOK = !dsMbFit(C, U, slots).length;
  let rp = repOK ? en.filter(a => (intro.has(a) || pend.has(a)) && !past.includes(a) && !bar(a)) : [];
  if (!nw.length && !rp.length) { nw = U.filter(a => dsMbCan(C, a, L)); if (!nw.length) rp = en.filter(a => intro.has(a) || pend.has(a)); if (!nw.length && !rp.length) nw = en.slice() }   // nothing fits (a level outside every range): the closest thing
  const pk = a => { const X = C.arch[a], [lo, hi] = dsMbRange(C, a), p = +X.pref > 0 ? +X.pref : (lo + hi) / 2; return 1 + (+C.prefK || 0) * Math.max(0, 1 - Math.abs(L - p) / 2) };
  const W = nw.map(a => [a, Math.max(0, +C.arch[a].w) * pk(a), 'new']).concat(rp.map(a => [a, Math.max(0, +C.arch[a].rw) * (nw.length ? +C.rep || 0 : 1), 'repeat']));
  let tot = W.reduce((q, e) => q + e[1], 0); if (!(tot > 0)) { W.forEach(e => e[1] = 1); tot = W.length } if (!W.length) return { a: null, kind: 'none' };
  let r = rnd() * tot; for (const e of W) { r -= e[1]; if (r <= 0) return { a: e[0], kind: e[2] } } const e = W[W.length - 1]; return { a: e[0], kind: e[2] };
}
// the campaign level of this run (1-based)
const dsLevel = () => { try { return GMD == 'c' && typeof cmpI == 'function' ? cmpI() + 1 : 0 } catch (e) { return 0 } };
// the level as the records know it: a map put in between later (LHALF, campaign/modes.js) has half a step of its own, so it neither takes nor gives another map's archetype
const dsRecL = () => { const L = dsLevel(); try { return L > 0 && LHALF[cCampId()] != null ? L - .5 : L } catch (e) { return L } };
// this level's archetype, kept in the records (replays and retries bring the same one)
function dsMbPick(L) { const C = dsMbCfg(), R = dsMbRec(), c = dsMbChoose(C, R, L, dsMbSeed()); if (c.a && !R.s[L]) { R.s[L] = c.a; if (dsMbWrite()) try { sv() } catch (e) {} } return c.a }
// an archetype was introduced: its dedicated encounter on level L was defeated
function dsMbIntro(a, L) { const R = dsMbRec(); if (R.i[a] != null) return false; R.i[a] = L; if (DYNMB.rec == 'record' && dsMbWrite()) try { sv() } catch (e) {} return true }
// is archetype a introduced (for elites, batch C4), and may its tier i (0-based) be an elite on level L
const dsMbKnown = a => dsMbRec().i[a] != null;
function dsMbElite(a, i, L, R) { R = R || dsMbRec(); const X = dsMbCfg().arch[a];   // R: other records (free play's)
  if (!X || !+X.on || R.i[a] == null) return false; const since = L - (+R.i[a] || 0);
  if (i == 0) return L >= +X.t1Lv && since >= +X.t1After; if (i == 1) return L >= +X.t2Lv && since >= +X.t2After; return false }

// campaign boss waves under V2 deal the scheduled archetype (free play: miniboss/freeplay.js)
{ const d0 = mbDealArch; mbDealArch = function (w) { if (!dsOn() || GMD != 'c' || !+DYNB.top) return d0.apply(this, arguments); const L = dsRecL(); if (!(L > 0)) return d0.apply(this, arguments);
  const a = dsMbPick(L); return a && MBA[a] ? a : d0.apply(this, arguments) } }
// its own campaign × on top of the V2 scaling
{ const s0 = mbScale; mbScale = function (R) { const K = s0.apply(this, arguments); if (!dsOn() || !(K.ctx.level > 0)) return K; const X = dsMbCfg().arch[R.a]; if (X) { K.hp *= (+X.hpK || 1) * dsMbEarly(X, K.ctx.level); K.dmg *= +X.dmgK || 1 } return K } }
// its early-levels health ×: e1 on level 1, straight back to 1 by level eN
function dsMbEarly(X, L) { const e1 = X.e1 == null ? 1 : +X.e1, eN = Math.max(1, +X.eN || 1); if (e1 == 1 || L >= eN) return 1; if (eN <= 1) return L <= 1 ? e1 : 1; return e1 + (1 - e1) * Math.max(0, L - 1) / (eN - 1) }
// the run: clear the records when asked; override modes get fresh in-run records
{ const s0 = start; start = function () { DYNMBT = null;
  if (DYNMB.rec == 'clear') { try { if (S.ac && S.ac.mbu) S.ac.mbu.c = { i: {}, s: {} }; DYNMB.rec = 'record'; if (S.bal) delete S.bal.Dmrec; sv() } catch (e) {} }
  return s0.apply(this, arguments) } }
// a defeated dedicated encounter on a campaign level introduces its archetype
{ const u0 = upd; upd = function () { const X = MBX, r = u0.apply(this, arguments);
  if (X && X === MBX && X.dead && !X.dsRec && dsOn() && GMD == 'c' && zBossW(wave) && X.i == MBA[X.a].tiers.length - 1) { X.dsRec = 1; const L = dsRecL(); if (L > 0) dsMbIntro(X.a, L) }
  return r } }

// the preview: n sample campaigns from empty records (every wave 10 won), the account's records, and any problems
function dsMbPreview(n) {
  const C = dsMbCfg(), ck = dsMbCheck(DYNMB), out = [], sh = a => dsMbName(a).replace('Artillery Mutation', 'Artillery');
  if (ck.err.length) out.push('NOT ACTIVE, using the defaults: ' + ck.err.join(' '));
  if (ck.warn.length) out.push('Note: ' + ck.warn.join(' '));
  for (let k = 1; k <= (n || 3); k++) { const R = { i: {}, s: {} }, L = [];
    for (let l = 1; l <= Math.max(C.deadline, 15) + 3; l++) { const c = dsMbChoose(C, R, l, k * 7919); if (!c.a) continue; R.s[l] = c.a; const nw = R.i[c.a] == null; if (nw) R.i[c.a] = l; L.push(l + ' ' + sh(c.a) + (nw ? '*' : '')) }
    out.push('Sample ' + k + ': ' + L.join(' · ')) }
  out.push('(* = introduced there; levels after ' + C.deadline + ' pick among all.)');
  try { const R = dsMbRec(), i = Object.keys(R.i); out.push((DYNMB.rec == 'record' ? 'Your campaign records: ' : 'This run (' + DYNMB.rec + '): ') + (i.length ? i.map(a => sh(a) + ' (level ' + R.i[a] + ')').join(', ') : 'nothing introduced yet') +
    (Object.keys(R.s).length ? ' · levels given: ' + Object.keys(R.s).map(l => l + ' ' + sh(R.s[l])).join(', ') : '')) } catch (e) {}
  return out.join('\n');
}

// Game Balance → Boss introductions
function dsMbBal(add) {
  const g = 'dynmb', CO = Object.keys(DYNMBCN).map(k => [k, DYNMBCN[k]]), YN = [['1', 'Yes'], ['0', 'No']];
  const s0 = 'Introduction schedule (campaign, Dynamic Spawning V2)';
  if (typeof BALNOTE == 'object') BALNOTE[s0] = () => dsMbPreview(3);
  add('Dmrec', g, s0, 'Records used', DYNMB, 'rec', 0, 0, 0, [['record', 'This account\'s (saved)'], ['all', 'All introduced (not saved)'], ['none', 'None introduced (not saved)'], ['clear', 'Clear this account\'s at the next run']]);
  add('Dmdl', g, s0, 'Every archetype introduced by level', DYNMB, 'deadline', 1, 25, 1);
  add('Dmrep', g, s0, 'Repeat encounters while new ones wait (weight ×)', DYNMB, 'rep', 0, 3, .05); add('Dmrc', g, s0, 'A repeat skips the archetypes of the last this many levels', DYNMB, 'recent', 0, 5, 1);
  add('Dmpk', g, s0, 'Bonus near an archetype\'s preferred level', DYNMB, 'prefK', 0, 10, .25);
  for (const k in DYNMB.cls) { add('Dmc' + k + '0', g, s0, DYNMBCN[k] + ': first level', DYNMB.cls[k], 0, 1, 25, 1); add('Dmc' + k + '1', g, s0, DYNMBCN[k] + ': last level', DYNMB.cls[k], 1, 1, 25, 1) }
  for (const a in DYNMB.arch) { const X = DYNMB.arch[a], s = dsMbName(a) + ' (introduction and progression)';
    add('Dm' + a + 'on', g, s, 'Enabled', X, 'on', 0, 0, 0, YN); add('Dm' + a + 'cls', g, s, 'Difficulty class', X, 'cls', 0, 0, 0, CO);
    add('Dm' + a + 'lo', g, s, 'Earliest level (0 = its class\'s)', X, 'lo', 0, 25, 1); add('Dm' + a + 'hi', g, s, 'Latest level (0 = its class\'s)', X, 'hi', 0, 25, 1);
    add('Dm' + a + 'pref', g, s, 'Preferred level (0 = the middle)', X, 'pref', 0, 25, 1); add('Dm' + a + 'fix', g, s, 'Fixed introduction level (0 = none)', X, 'fix', 0, 25, 1);
    add('Dm' + a + 'w', g, s, 'Selection weight, first time', X, 'w', 0, 10, .1); add('Dm' + a + 'rw', g, s, 'Selection weight, repeats', X, 'rw', 0, 10, .1);
    add('Dm' + a + 'hp', g, s, 'Campaign health ×', X, 'hpK', .1, 5, .05); add('Dm' + a + 'dm', g, s, 'Campaign damage ×', X, 'dmgK', .1, 5, .05);
    add('Dm' + a + 'e1', g, s, 'Early levels: health × on level 1', X, 'e1', .1, 2, .05); add('Dm' + a + 'eN', g, s, 'Early levels: back to × 1 by level', X, 'eN', 1, 25, 1) }
  if (typeof dsElBal == 'function') dsElBal(add);   // the Elites tab (miniboss/elites.js)
}
