//# zombies/dynamic-waves.js — Dynamic Spawning V2 (experimental, test mode): wave pacing, mixed introduction waves, a handful of types a wave, threat costs
// =====================================================================================
// The V3 spec's "Dynamic Spawning V2" beside the legacy spawning. Off (DYN.on = 'legacy', the default) every function
// below passes straight through and the game spawns exactly as before. The switch is read when a run starts (DYNV), so
// changing it in Game Balance never changes a run that is going.
//
// What V2 changes, all on top of the legacy wave manager (zombies/spawn-system.js: zPick, zPool, zOK, zWaveN) and its
// caps, which still apply:
//   * Wave pacing: every wave has a kind (warm-up, build-up, introduction, mixed, escalation, pressure, pre-boss, boss,
//     recovery, survivor boss); the kind multiplies how many zombies come and the seconds between them. A template for
//     the campaign's 20 waves, one for free play's first 10 and one for every later ten (11 = recovery after a boss).
//     A map can override single waves (DYNLV).
//   * Mixed introduction waves: a new type no longer gets a wave to itself. It is dealt into a normal wave at a share
//     (intro.share by kind of type, at least intro.min of them), spread evenly through the wave.
//   * A handful of types a wave: each wave picks its own set from the unlocked types (seeded, so a replayed wave brings
//     the same set): the filler (Walker), the type being introduced and the newest ones always, then random others by
//     their spawn weight, up to variety.base + variety.per × (wave − 1) types, never more of one combat role than its cap.
//   * Threat costs: each type has a cost (DYNZ). A wave whose mix is heavier than budget.ref sends fewer zombies, a
//     lighter one a few more (between budget.lo and budget.hi ×). Each type also has a most share of a wave (max %).
// Boss waves (every 10th) and the campaign's wave 20 are left to the boss systems.
// =====================================================================================
var DYN = {
  on: 'legacy',                                   // 'legacy' | 'dyn' (test mode only; read when a run starts)
  // what each kind of wave does: n = × zombies, gap = × seconds between spawns (set so a run's waves 1-19 send about
  // 5% more zombies than legacy: tools/wave-preview.js; legacy's introduction waves were smaller, all one type)
  kinds: {
    warmup: { n: .75, gap: 1.15 }, build: { n: .85, gap: 1 }, intro: { n: .8, gap: 1.05 }, mixed: { n: .8, gap: 1 },
    escalate: { n: .95, gap: .92 }, pressure: { n: 1.05, gap: .85 }, preboss: { n: .95, gap: .9 }, boss: { n: 1, gap: 1 },
    recovery: { n: .55, gap: 1.35 }, survivor: { n: 1, gap: 1 }
  },
  // campaign waves 1-20 (the V3 spec's example structure)
  camp: ['warmup', 'build', 'intro', 'mixed', 'escalate', 'intro', 'mixed', 'pressure', 'preboss', 'boss',
    'recovery', 'mixed', 'mixed', 'escalate', 'escalate', 'escalate', 'pressure', 'pressure', 'pressure', 'survivor'],
  free: ['warmup', 'build', 'intro', 'mixed', 'escalate', 'intro', 'mixed', 'pressure', 'preboss', 'boss'],     // free play 1-10
  freeLate: ['recovery', 'build', 'mixed', 'escalate', 'mixed', 'escalate', 'pressure', 'pressure', 'preboss', 'boss'],   // every ten after
  // a new type in its introduction wave: share % of the wave's spawns (special / ranged / other types), at least min of them
  intro: { sp: 25, rg: 20, other: 30, min: 3 },
  // types in one wave besides the filler: base + per × (wave − 1), at most max; keepNew newest types always in
  variety: { base: 3, per: .25, max: 8, keepNew: 2 },
  // most types of one combat role in a wave's set; from wave capUp each cap is one higher
  roleCap: { basic: 9, fast: 2, durable: 2, ranged: 1, area: 1, summoner: 1, disruptor: 1 }, capUp: 21,
  // threat budget: count × clamp(ref / the wave's average cost, lo, hi)
  budget: { ref: 1.25, lo: .6, hi: 1 }
};
// each regular zombie type's combat role, threat cost and most share of a wave (%). A type not listed: basic, 1, 100.
const DYNROLES = ['basic', 'fast', 'durable', 'ranged', 'area', 'summoner', 'disruptor'];
var DYNZ = {
  0: { role: 'basic', cost: 1, max: 100 }, 1: { role: 'fast', cost: 1.2, max: 45 }, 2: { role: 'durable', cost: 1.6, max: 35 },
  3: { role: 'fast', cost: 1.4, max: 35 }, 4: { role: 'summoner', cost: 1.6, max: 25 }, 9: { role: 'ranged', cost: 2, max: 20 },
  10: { role: 'area', cost: 1.3, max: 30 }, 11: { role: 'ranged', cost: 1.8, max: 20 }, 14: { role: 'fast', cost: 2, max: 25 },
  18: { role: 'area', cost: 1.6, max: 25 }, 19: { role: 'disruptor', cost: 1.8, max: 10 }, 20: { role: 'durable', cost: 2.5, max: 20 }
};
// a map's own wave kinds: DYNLV[map id] = { wave number: kind }, e.g. { 12: 'pressure' } (empty: every map uses the templates)
var DYNLV = {};

let DYNV = false, DYNS = 1, DYNW = null, DYNNOI = 0;   // V2 on for this run · this run's seed · this wave's plan · hide the intro (inside V2's own calls)
const dsOn = () => DYNV && !TUT;
const dsZ = t => DYNZ[t] || { role: 'basic', cost: 1, max: 100 };
const dsW = () => (DYNW && DYNW.w == wave && !DYNW.boss && dsOn() ? DYNW : null);
// a small seeded random number generator (mulberry32)
function dsRng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
// the kind of wave w on this run (a map's override first)
function dsKind(w) {
  const o = typeof mapId != 'undefined' && DYNLV[mapId]; if (o && o[w] && DYN.kinds[o[w]]) return o[w];
  let k; if (GMD == 'c') k = DYN.camp[Math.min(w, DYN.camp.length) - 1]; else k = w <= DYN.free.length ? DYN.free[w - 1] : DYN.freeLate[(w - 1) % DYN.freeLate.length];
  return DYN.kinds[k] ? k : 'mixed';
}
// a new type's share of its introduction wave (0-1)
const dsShare = t => { const c = ZC[t] || {}, I = DYN.intro; return Math.max(0, Math.min(100, +(c.sp ? I.sp : c.rg ? I.rg : I.other) || 0)) / 100 };
// the role caps for wave w
const dsCap = (r, w) => { const c = DYN.roleCap[r]; return (c == null ? 99 : +c) + (w >= (+DYN.capUp || 1e9) ? 1 : 0) };
// the set of types wave w may send (filler, the new type and the newest ones always; then random by spawn weight)
function dsSet(w, it) {
  const A = zPool(), V = DYN.variety, R = dsRng((DYNS ^ Math.imul(w + 1, 0x9E3779B1) ^ Math.imul((+mapId || 0) + 7, 0x85EBCA6B)) | 0);
  const need = Math.max(2, Math.min(+V.max || 8, Math.round((+V.base || 0) + (+V.per || 0) * (w - 1))) + 1), set = [], rc = {};
  const add = t => { if (t == null || set.includes(t) || !ZC[t]) return; set.push(t); const r = dsZ(t).role; rc[r] = (rc[r] || 0) + 1 };
  add(ZCFG.filler); add(it);
  Object.keys(IW).map(Number).filter(t => ZC[t] && ZC[t].of == null && IW[t] > 0 && IW[t] < w).sort((a, b) => IW[b] - IW[a]).slice(0, +V.keepNew || 0).forEach(add);
  let L = A.filter(([t]) => !set.includes(t));
  while (set.length < need) { L = L.filter(([t]) => (rc[dsZ(t).role] || 0) < dsCap(dsZ(t).role, w)); if (!L.length) break;
    let r = R() * L.reduce((q, e) => q + e[1], 0), i = 0; for (; i < L.length - 1; i++) { r -= L[i][1]; if (r <= 0) break }
    add(L[i][0]); L.splice(i, 1) }
  return set;
}
// the wave's average threat cost (the new type at its share, the rest by spawn weight)
function dsAvg(set, it) {
  let s = 0, n = 0; for (const t of set) { if (t === it || !ZC[t]) continue; const w = zW(t); s += w * dsZ(t).cost; n += w }
  const a = n > 0 ? s / n : 1; if (it == null) return a; const h = dsShare(it); return h * dsZ(it).cost + (1 - h) * a;
}
// may one more of type t come this wave (its most share)
const dsRoom = (W, t) => { const m = +dsZ(t).max; return !(m < 100) || (W.c[t] || 0) + 1 <= m / 100 * (W.sp + 1) + 1 };
const dsCount = (W, t) => { W.sp++; W.c[t] = (W.c[t] || 0) + 1; if (t === W.it) W.itN++ };

// the switch is read when a run starts; each run gets its own seed
{ const s0 = start; start = function () { DYNV = DYN.on == 'dyn'; DYNS = (Math.random() * 2147483647) | 0 || 1; DYNW = null; return s0.apply(this, arguments) } }
if (typeof startMP == 'function') { const s0 = startMP; startMP = function () { DYNV = DYN.on == 'dyn'; DYNS = (Math.random() * 2147483647) | 0 || 1; DYNW = null; return s0.apply(this, arguments) } }
// V2 hides the introduction from the legacy manager when it deals other types (no intro-only wave, no 'intro' rejections)
{ const i0 = zIntro; zIntro = function (w) { return DYNNOI && (w == null || w == wave) ? null : i0.apply(this, arguments) } }
{ const o0 = zOK; zOK = function () { if (!dsW()) return o0.apply(this, arguments); const k = DYNNOI; DYNNOI = 1; try { return o0.apply(this, arguments) } finally { DYNNOI = k } } }
{ const q0 = zPool; zPool = function () { const A = q0.apply(this, arguments), W = dsW(); if (!W) return A;
  return A.filter(([t]) => W.set.includes(t) && !(W.hide && t === W.it) && dsRoom(W, t)) } }
// the wave's plan and its size: kind × threat budget (boss waves untouched)
{ const w0 = zWaveN; zWaveN = function (n) {
  DYNW = null; if (!dsOn()) return w0.apply(this, arguments);
  const it = zIntro(wave); let v; DYNNOI = 1; try { v = w0.apply(this, arguments) } finally { DYNNOI = 0 } ZD.it = it;
  if (zBossW(wave)) { DYNW = { w: wave, boss: 1 }; return v }
  const kind = dsKind(wave), K = DYN.kinds[kind], set = dsSet(wave, it), avg = dsAvg(set, it), B = DYN.budget;
  const f = (+K.n || 1) * Math.max(+B.lo || 0, Math.min(+B.hi || 9, (+B.ref || 1) / Math.max(.1, avg)));
  v = Math.max(1, Math.round(v * f));
  const itT = it == null ? 0 : Math.min(v, Math.max(+DYN.intro.min || 0, Math.round(dsShare(it) * v)));
  DYNW = { w: wave, kind, K, set, it, itT, itN: 0, sp: 0, c: {}, n0: n, n: v, avg, f }; ZD.dyn = DYNW;
  if (ZDON()) try { console.log('[spawn] wave ' + wave + ' (V2 ' + kind + '): ' + v + ' zombies (normal ' + n + ' × ' + f.toFixed(2) + '), types ' + set.map(t => ZC[t].n).join(', ') + (it != null ? '; introduces ' + ZC[it].n + ' (' + itT + ')' : '')) } catch (e) {}
  return v } }
// picking: the new type at its share, spread through the wave (outside the special / ranged caps: its share is its
// limit); the rest from the wave's set, under the caps
{ const p0 = zPick; zPick = function () {
  const W = dsW(); if (!W) return p0.apply(this, arguments); let t;
  if (WRC && WRC.rp && WRC.i < WRC.t.length) {   // a replayed wave: as recorded
    if (W.it != null && WRC.t[WRC.i] === W.it) { WRC.i++; ZD.wt = 0; t = W.it } else { DYNNOI = 1; try { t = p0.apply(this, arguments) } finally { DYNNOI = 0 } } }
  else { const need = W.itT - W.itN, take = W.it != null && need > 0 && (toSp <= need || W.itN + 1 <= W.itT / Math.max(1, W.n) * (W.sp + 1) + 1e-9);
    if (take) { t = p0.apply(this, arguments); const c = ZC[t]; if (t === W.it && c && !c.free) { const T = ZD.tw; T.n--; if (c.rg) T.r--; if (c.sp) T.s-- } }   // the new type has its own share: outside the caps
    else { DYNNOI = 1; W.hide = 1; try { t = p0.apply(this, arguments) } finally { DYNNOI = 0; W.hide = 0 } } }
  if (t != null) dsCount(W, t); return t } }
// seconds between spawns × the wave kind's gap
{ const g0 = zSpGap; zSpGap = function (w) { const v = g0.apply(this, arguments), W = w == null && dsW(); return W ? v * (+W.K.gap || 1) : v } }
// the spawn diagnostics overlay (F-key in test mode) gets a V2 line
if (typeof zdText == 'function') { const d0 = zdText; zdText = function () { const s = d0.apply(this, arguments), W = dsW(); if (!W) return s;
  return s + '\nV2 ' + W.kind + ' · ' + W.sp + '/' + W.n + (W.it != null ? ' · new ' + ZC[W.it].n + ' ' + W.itN + '/' + W.itT : '') + ' · types: ' + W.set.map(t => ZC[t].n + ' ' + (W.c[t] || 0)).join(', ') } }

// Game Balance → Dynamic spawning (dev/balance-editor.js calls this; overrides apply in test mode only)
function dsBal(add) {
  const g = 'dyn', KN = Object.keys(DYN.kinds), KO = KN.map(k => [k, k]);
  add('Don', g, 'Switch', 'Enemy spawning system (takes effect at the next run)', DYN, 'on', 0, 0, 0, [['legacy', 'Legacy spawning'], ['dyn', 'Dynamic Spawning V2']]);
  const sk = 'Wave kinds (× zombies, × seconds between spawns)';
  for (const k of KN) { add('Dkn' + k, g, sk, k + ': zombies ×', DYN.kinds[k], 'n', .1, 3, .05); add('Dkg' + k, g, sk, k + ': seconds between spawns ×', DYN.kinds[k], 'gap', .3, 3, .05) }
  DYN.camp.forEach((_, i) => add('Dc' + (i + 1), g, 'Campaign waves', 'Wave ' + (i + 1), DYN.camp, i, 0, 0, 0, KO));
  DYN.free.forEach((_, i) => add('Df' + (i + 1), g, 'Free play waves 1-10', 'Wave ' + (i + 1), DYN.free, i, 0, 0, 0, KO));
  DYN.freeLate.forEach((_, i) => add('Dl' + (i + 1), g, 'Free play: every later ten', 'Waves ' + (i + 11) + ', ' + (i + 21) + '…', DYN.freeLate, i, 0, 0, 0, KO));
  const si = 'Introducing a new type (mixed into a normal wave)';
  add('Dio', g, si, 'Share of the wave (% of its spawns): ordinary types', DYN.intro, 'other', 0, 100, 5); add('Dis', g, si, 'Share: special types', DYN.intro, 'sp', 0, 100, 5);
  add('Dir', g, si, 'Share: ranged types', DYN.intro, 'rg', 0, 100, 5); add('Dim', g, si, 'At least this many of the new type', DYN.intro, 'min', 0, 30, 1);
  const sv = 'Types in one wave';
  add('Dvb', g, sv, 'Types besides Walkers at wave 1', DYN.variety, 'base', 1, 12, 1); add('Dvp', g, sv, 'More types every wave (+ this × waves)', DYN.variety, 'per', 0, 2, .05);
  add('Dvm', g, sv, 'At most this many types besides Walkers', DYN.variety, 'max', 1, 14, 1); add('Dvk', g, sv, 'The newest this many types always come', DYN.variety, 'keepNew', 0, 6, 1);
  const sr = 'Combat roles: most types of one role in a wave';
  for (const r of DYNROLES) add('Dr' + r, g, sr, r, DYN.roleCap, r, 0, 9, 1); add('Dru', g, sr, 'From this wave each cap is one higher', DYN, 'capUp', 1, 200, 1);
  const sb = 'Threat budget';
  add('Dbr', g, sb, 'Usual average cost (a heavier wave sends fewer zombies)', DYN.budget, 'ref', .5, 4, .05);
  add('Dbl', g, sb, 'Fewest: × zombies', DYN.budget, 'lo', .1, 1, .05); add('Dbh', g, sb, 'Most: × zombies', DYN.budget, 'hi', 1, 2, .05);
  const sz = 'Each type: role, threat cost, most share of a wave (%)';
  for (const k in ZC) { const t = +k, c = ZC[t]; if (c.of != null) continue; if (!DYNZ[t]) DYNZ[t] = { role: 'basic', cost: 1, max: 100 };
    add('Dzr' + t, g, sz, c.n + ': role', DYNZ[t], 'role', 0, 0, 0, DYNROLES.map(r => [r, r])); add('Dzc' + t, g, sz, c.n + ': threat cost', DYNZ[t], 'cost', .2, 10, .05);
    add('Dzm' + t, g, sz, c.n + ': most share of a wave %', DYNZ[t], 'max', 1, 100, 1) }
}
