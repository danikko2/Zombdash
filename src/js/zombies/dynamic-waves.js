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
// Dedicated boss waves (every 10th) under V2: always the family's top tier, scaled to the guns players are expected to
// have. Its health × (expected gun's damage a second / the reference gun's), the gun its top tier was tuned against
// (the Laser: tier 3 kill times are measured with it); then × the level curves (health = fight length, damage).
//   legacy / persist: the gun expected at wave 10 of campaign levels 1-25 under each weapon progression system (DYNWP,
//     read when a run starts; persist: the planned persistent campaign weapons, not built yet: its column is a placeholder
//     to be filled when that system exists; upgrades: × damage when fully upgraded, reached along `up`, [level, share]
//     points). When that system exists it can say what players have instead: a function wpExpect(level) returning
//     { dps } (damage a second, the DYNGUN measure) or { gun, up } is used under persistent weapons.
//   lowLegacy / lowPersist + cap: the weakest gun expected on each level; bosses are never scaled past its damage × cap
//   free: free play's 10th, 20th … 100th waves; fpLv: campaign levels per free play boss wave (for the curves)
//   hpc / dmgc: [level, ×] points, straight lines between (fight length and damage grow through the campaign)
//   pellet: share of a shotgun's pellets that hit a boss
//   elite / eref: tier 1 and 2 elites in regular waves scale the same way, their health right for eref[tier]
var DYNB = {
  top: 1, ref: 'Laser', pellet: .6, fpLv: 3,
  elite: 1, eref: ['Rifle', 'H.Rifle'],          // elites (regular waves) scaled the same way, against the gun their tier was measured with
  legacy: ['SMG', 'SMG', 'SMG', 'SMG', 'SMG', 'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle',
    'H.Rifle', 'H.Rifle', 'H.Rifle', 'H.Rifle', 'H.Rifle', 'H.Rifle', 'H.Rifle', 'H.Rifle', 'H.Rifle', 'H.Rifle'],
  persist: ['SMG', 'SMG', 'SMG', 'SMG', 'SMG', 'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle',
    'H.Rifle', 'H.Rifle', 'H.Rifle', 'H.Rifle', 'H.Rifle', 'Laser', 'Laser', 'Laser', 'Laser', 'Laser'],
  upgrades: 1.6, up: [[1, 0], [25, 1]],
  // the weakest gun a player can be expected to have at wave 10 of each level (the low end of the range) and the most
  // × longer a fight may get with it: a boss is never scaled past that gun's damage × cap (early campaign protection)
  lowLegacy: ['Pistol', 'Pistol', 'Pistol', 'Pistol', 'Pistol', 'SMG', 'SMG', 'SMG', 'SMG', 'SMG', 'SMG', 'SMG', 'SMG', 'SMG', 'SMG',
    'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle'],
  lowPersist: ['Pistol', 'Pistol', 'Pistol', 'Pistol', 'Pistol', 'SMG', 'SMG', 'SMG', 'SMG', 'SMG', 'SMG', 'SMG', 'SMG', 'SMG', 'SMG',
    'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle', 'Rifle'],
  cap: 2.5,
  free: ['SMG', 'Rifle', 'Rifle', 'H.Rifle', 'Laser', 'Laser', 'Laser', 'Laser', 'Laser', 'Laser'],
  hpc: [[1, .8], [8, .9], [15, 1], [25, 1.15]], dmgc: [[1, .6], [8, .8], [15, 1], [25, 1.2]]
};

// the weapon progression system: legacy (the Blueprints system) or persistent (the director's plan, not built yet: its
// expected guns are placeholders). Test mode only; read when a run starts (DYNWV), like the spawning switch, so the four
// combinations of the two switches can be tested. It only decides which guns bosses are scaled to; never what players carry.
var DYNWP = { on: 'legacy' };
let DYNV = false, DYNS = 1, DYNW = null, DYNNOI = 0, DYNWV = 'legacy';   // V2 on for this run · this run's seed · this wave's plan · hide the intro (inside V2's own calls)
const dsOn = () => DYNV && !TUT && !(typeof TRX != 'undefined' && TRX);   // never in the tutorial or the Test Room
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
{ const s0 = start; start = function () { DYNV = DYN.on == 'dyn'; DYNWV = DYNWP.on == 'persist' ? 'persist' : 'legacy'; DYNS = (Math.random() * 2147483647) | 0 || 1; DYNW = null; return s0.apply(this, arguments) } }
if (typeof startMP == 'function') { const s0 = startMP; startMP = function () { DYNV = DYN.on == 'dyn'; DYNWV = DYNWP.on == 'persist' ? 'persist' : 'legacy'; DYNS = (Math.random() * 2147483647) | 0 || 1; DYNW = null; return s0.apply(this, arguments) } }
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

// each gun's sustained damage a second at 170 px against a boss-sized target (hit radius 43 px), measured in the game with real magazines and
// reloads and no weapon progress: node tools/gun-dps.js --js (rerun it when guns change). The Chicken Gun eats zombies
// whole, so it has no number; a gun missing here (an added one) is estimated from its table row.
var DYNGUN = { Pistol: 9.8, SMG: 14, Shotgun: 18.7, Rifle: 25.9, Rocket: 13.5, 'H.Shotgun': 32.5, 'H.Rifle': 41.4, Laser: 62.4, Minigun: 47.8, 'L.Shotgun': 68.4,
  'L.Minigun': 48.9, Crossbow: 9.4, Blastbow: 20.7, 'Death Row': 5.4, Firebow: 12.4, 'Bubble Cannon': 69, 'Fire Hose': 4.4,
  'Final Notice': 63, 'Return to Sender': 74, 'Cold Case': 15, 'Power Trip': 43.6 };   // (the secret guns, played by a good hand; Cold Case: on somebody who cannot freeze)
// a gun's damage a second for the scaling: measured, else estimated (a magazine and its reload; shotguns: pellet share hits)
function dsGunDps(n) { if (+DYNGUN[n] > 0) return +DYNGUN[n]; const i = WP.findIndex(w => w.n == n); if (i < 0) return 1; const w = WP[i], m = Math.max(1, +MAG[i] || 1), rl = +RLT[i] || 1.5;
  const per = (+w.d || 0) * ((w.p || 1) > 1 ? w.p * (+DYNB.pellet || 1) : 1); return Math.max(.5, m * per / (m * (+w.r || .2) + rl)) }
// straight lines between [x, y] points
const dsCurve = (L, x) => { if (!Array.isArray(L) || !L.length) return 1; const P = L.slice().sort((a, b) => a[0] - b[0]); if (x <= P[0][0]) return +P[0][1];
  for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const [a, b] = P[i - 1], [c, d] = P[i]; return +b + (+d - +b) * (x - a) / Math.max(1e-9, c - a) } return +P[P.length - 1][1] };
// the × health and × damage of a dedicated boss in context ctx (mbScale's): a campaign level, else free play by wave
// (ctx.sys: a weapon system to ask about instead of this run's, for previews)
function dsBossK(ctx, tier) {
  const B = DYNB, ref = ctx.role == 'elite' && B.eref && B.eref[tier] ? B.eref[tier] : B.ref, camp = ctx.level > 0, L = camp ? Math.max(1, Math.min(25, ctx.level | 0)) : 1 + (Math.max(1, Math.floor((ctx.wave || 10) / 10)) - 1) * (+B.fpLv || 3);
  const E = dsWpExpect(camp ? L : 0, ctx.wave, ctx.sys), cut = E.dps > E.lo * (+B.cap || 1e9), pw = (cut ? E.lo * +B.cap : E.dps) / dsGunDps(ref);
  return { hp: pw * dsCurve(B.hpc, L), dmg: dsCurve(B.dmgc, L), gun: E.gun, low: E.low, level: L, power: pw, cut, sys: E.sys };
}
// what players are expected to have at wave 10: level L (0 = free play by wave w) under weapon system sys (default this
// run's): { gun, dps (× upgrades), low (weakest gun), lo (its damage a second), sys }
function dsWpExpect(L, w, sys) {
  const B = DYNB; sys = sys || DYNWV; if (!(L > 0)) { const g = B.free[Math.min(B.free.length - 1, Math.max(0, Math.floor((w || 10) / 10) - 1))], d = dsGunDps(g); return { gun: g, dps: d, low: g, lo: d, sys: 'free' } }
  const per = sys == 'persist', T = per ? B.persist : B.legacy, LT = per ? B.lowPersist : B.lowLegacy, i = Math.min(T.length - 1, L - 1), low = LT[Math.min(LT.length - 1, L - 1)];
  let gun = T[i], dps = dsGunDps(gun) * (per ? 1 + ((+B.upgrades || 1) - 1) * Math.max(0, Math.min(1, dsCurve(B.up, L))) : 1);
  if (per && typeof wpExpect == 'function') try { const x = wpExpect(L); if (x && +x.dps > 0) { dps = +x.dps; gun = x.gun || 'persistent weapons' } else if (x && x.gun) { gun = x.gun; dps = dsGunDps(x.gun) * (+x.up || 1) } } catch (e) {}
  return { gun, dps, low, lo: Math.min(dsGunDps(low), dps), sys };
}
// problems with the expected guns of a weapon system: a gun from a later section's blueprint tier than the level's
// section (players can't have it yet), a weakest gun stronger than the expected one, a gun the game doesn't have
function dsWpCheck(sys) { const B = DYNB, per = sys == 'persist', T = per ? B.persist : B.legacy, LT = per ? B.lowPersist : B.lowLegacy, out = [];
  for (let L = 1; L <= 25; L++) { const g = T[L - 1], lw = LT[L - 1], sec = Math.ceil(L / 5);
    for (const n of [g, lw]) { const i = WP.findIndex(w => w.n == n); if (i < 0) out.push('Level ' + L + ': no gun called ' + n + '.'); else if ((WP[i].tr || 0) > sec) out.push('Level ' + L + ': ' + n + ' is a ' + bpTn(WP[i].tr) + ' blueprint, a later section than level ' + L + ' (' + bpTn(sec) + '): players can\'t have it yet.') }
    if (dsGunDps(lw) > dsGunDps(g) * (per ? 1 + ((+B.upgrades || 1) - 1) * Math.max(0, Math.min(1, dsCurve(B.up, L))) : 1) + 1e-9) out.push('Level ' + L + ': the weakest gun ' + lw + ' is stronger than the expected ' + g + '.') }
  return out }
// the preview (Game Balance): each level's expected and weakest gun and what a tier 3 boss's health becomes
function dsWpPreview() { const out = []; for (const sys of ['legacy', 'persist']) { const L = [];
    for (let l = 1; l <= 25; l++) { const K = dsBossK({ level: l, wave: 10, sys }); L.push(l + ' ' + K.gun + (K.low != K.gun ? '/' + K.low : '') + ' ×' + K.hp.toFixed(2) + (K.cut ? '!' : '')) }
    out.push((sys == 'persist' ? 'Persistent weapons (placeholder guns' + (typeof wpExpect == 'function' ? '; the weapon system reports its own' : '') + ')' : 'Legacy weapons') + (DYNWV == sys ? ' [this run]' : '') + ': level gun/weakest ×tier 3 health:');
    for (let i = 0; i < 25; i += 5) out.push('  ' + L.slice(i, i + 5).join(' · '));
    const w = dsWpCheck(sys); if (w.length) out.push('  WARNING: ' + w.join(' ')) }
  out.push('! = scaled to the weakest gun × ' + DYNB.cap + ' (the expected gun is more than that stronger). Bosses never change with what a player actually carries.');
  return out.join('\n') }
// boss waves: the top tier (the schedule's tier rules are set aside), scaled as above; elites scaled against their tier's gun; the Test Room untouched
{ const p0 = mbPlan; mbPlan = function (w) { if (!dsOn() || !+DYNB.top) return p0.apply(this, arguments);
  const c = MBG.camp.t3, f = MBG.sched.t3; MBG.camp.t3 = 0; MBG.sched.t3 = 0; try { return p0.apply(this, arguments) } finally { MBG.camp.t3 = c; MBG.sched.t3 = f } } }
{ const s0 = mbScale; mbScale = function (R, o) { const K = s0.apply(this, arguments); if (!dsOn() || !+(K.ctx.role == 'elite' ? DYNB.elite : DYNB.top)) return K;
  const B = dsBossK(K.ctx, R.i); K.hp = Math.max(1, K.hp * B.hp); K.pl *= B.hp; K.dmg *= B.dmg; K.ctx.v2 = B; return K } }   // K.pl: the stagger meter too (weak points and pops already follow health)

// Game Balance → Dynamic spawning (dev/balance-editor.js calls this; overrides apply in test mode only)
function dsBal(add) {
  const g = 'dyn', KN = Object.keys(DYN.kinds), KO = KN.map(k => [k, k]);
  add('Don', g, 'Switch', 'Enemy spawning system (takes effect at the next run)', DYN, 'on', 0, 0, 0, [['legacy', 'Legacy spawning'], ['dyn', 'Dynamic Spawning V2']]);
  add('Dwpon', g, 'Switch', 'Weapon progression system (next run; persistent is not built yet: only the guns bosses expect change)', DYNWP, 'on', 0, 0, 0, [['legacy', 'Legacy weapons (Blueprints)'], ['persist', 'Persistent campaign weapons']]);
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
  const sw = 'Wave 10 boss: always the top tier, scaled to the expected gun', GO = WP.filter(w => w.d > 0).map(w => [w.n, w.n]);
  add('Dwt', g, sw, 'Boss waves bring the top tier, scaled (off: the old tier schedule)', DYNB, 'top', 0, 0, 0, [['1', 'Yes'], ['0', 'No']]);
  if (typeof BALNOTE == 'object') BALNOTE[sw] = dsWpPreview;
  add('Dwc', g, sw, 'Fights with the weakest gun at most × longer (early campaign protection)', DYNB, 'cap', 1, 6, .1);
  add('Dwr', g, sw, 'Reference gun (the top tier\'s health is right for it)', DYNB, 'ref', 0, 0, 0, GO); add('Dwp', g, sw, 'Shotgun pellets that hit a boss (share)', DYNB, 'pellet', .1, 1, .05);
  add('Dwe', g, sw, 'Elites in regular waves scaled the same way', DYNB, 'elite', 0, 0, 0, [['1', 'Yes'], ['0', 'No']]); DYNB.eref.forEach((_, i) => add('Dwe' + i, g, sw, 'Elite tier ' + (i + 1) + ': reference gun', DYNB.eref, i, 0, 0, 0, GO));
  [[1, 'hpc', 'Fight length ×'], [0, 'dmgc', 'Boss damage ×']].forEach(([_, k, n]) => DYNB[k].forEach((q, i) => add('Dw' + k + i, g, sw, n + ' at campaign level ' + q[0], q, 1, .1, 3, .05)));
  add('Dwu', g, sw, 'Persistent: damage × of fully upgraded guns', DYNB, 'upgrades', 1, 4, .05); add('Dwf', g, sw, 'Free play: campaign levels per boss wave (for the curves)', DYNB, 'fpLv', 0, 5, .5);
  DYNB.legacy.forEach((_, i) => add('Dwl' + (i + 1), g, 'Expected gun at wave 10: legacy weapons', 'Level ' + (i + 1), DYNB.legacy, i, 0, 0, 0, GO));
  DYNB.lowLegacy.forEach((_, i) => add('Dwlo' + (i + 1), g, 'Weakest gun expected at wave 10: legacy weapons', 'Level ' + (i + 1), DYNB.lowLegacy, i, 0, 0, 0, GO));
  DYNB.persist.forEach((_, i) => add('Dwq' + (i + 1), g, 'Expected gun at wave 10: persistent weapons (placeholder)', 'Level ' + (i + 1), DYNB.persist, i, 0, 0, 0, GO));
  DYNB.lowPersist.forEach((_, i) => add('Dwqo' + (i + 1), g, 'Weakest gun expected at wave 10: persistent weapons (placeholder)', 'Level ' + (i + 1), DYNB.lowPersist, i, 0, 0, 0, GO));
  DYNB.free.forEach((_, i) => add('Dwv' + (i + 1), g, 'Expected gun: free play boss waves', 'Wave ' + (i + 1) * 10 + (i == 9 ? ' and later' : ''), DYNB.free, i, 0, 0, 0, GO));
  const sz = 'Each type: role, threat cost, most share of a wave (%)';
  for (const k in ZC) { const t = +k, c = ZC[t]; if (c.of != null) continue; if (!DYNZ[t]) DYNZ[t] = { role: 'basic', cost: 1, max: 100 };
    add('Dzr' + t, g, sz, c.n + ': role', DYNZ[t], 'role', 0, 0, 0, DYNROLES.map(r => [r, r])); add('Dzc' + t, g, sz, c.n + ': threat cost', DYNZ[t], 'cost', .2, 10, .05);
    add('Dzm' + t, g, sz, c.n + ': most share of a wave %', DYNZ[t], 'max', 1, 100, 1) }
}
