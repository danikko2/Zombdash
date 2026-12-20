//# miniboss/core.js — Mini-boss framework: one boss (state machine, targeting, movement, armour, stagger, weak points) and status effects
// What a boss can do lives in miniboss/abilities.js (MBAB); when it does it, in miniboss/rules.js; what a boss is, in its
// definition (miniboss/format.js, docs/BOSS-FORMAT.md). A tier object (M.D, shared by every boss of that tier) is never
// changed by a fight: everything that changes is in z.mbo, so any number of the same boss run side by side.
// A mini-boss is an ordinary zombie object (zs) whose type is a tier in MBT, with its own state in z.mbo. The main zombie
// loop (game/update.js) hands it to mbUpd, which returns the heading and the speed factor; the shared step then moves
// it, unsticks it (zombies/unstuck.js) and keeps it out of walls at its feet (mbWall). Damage goes through hurt(), wrapped
// here (mbHurt: armour, weak points, stagger; the original stays as hurt.base). Gameplay state lives in z.mbo only;
// drawing (miniboss/draw.js) reads it and never changes it, so a later online version can send z.mbo as it is.
//
// Positions: z.x, z.y is the boss's middle (bullets, blasts and every weapon aim at it, as for the old bosses).
// Its ground point (walls, paths, melee reach, draw order) is its feet less 16 px, the same as every other character:
// mbGX(z), mbGY(z).

const MBNOCODE = {};   // an archetype with no code of its own (every community one)
let MBHIT = null;      // the bullet hitting a mini-boss right now (game/update.js sets it round hurt): { ox, oy, x, y, vx, vy }
let MBKILL = [];      // ordinary zombies killed a moment ago (the revive ability): { t, x, y, k (type), u (raised already) }
let MBREV = [];
let MBTRAIL = [];      // the ridge of broken ground a burrower leaves behind: { x, y, a (heading), r (half width), t (made at MBCLK), L (lasts), F (fades), ind (indoors), s (seed) }       // zombies raised by a boss (w.mbr = the boss, w.rvT = seconds left)
let MBDK = null;       // what is hurting it right now, when not a bullet: 'boom' while an explosion (boom) deals its damage
let MBCLK = 0;         // game seconds (miniboss/encounters.js advances it while a run is playing)
let MBQZ = [];         // hits on ordinary zombies, applied after the zombie loop (so a zombie killed by a boss never acts again)
let MBDEAD = [];       // fallen mini-bosses (drawn by miniboss/draw.js)
let MBPJ = [];         // thrown things in the air (mbThrow): at most MBWG.pj
let MBHZ = [];         // hazard zones on the ground (mbZone): at most MBWG.hz
let MBRC = [];         // guard ricochets flying back at players (mbRicochet): at most MBWG.rc
const MBWG = { pj: 80, hz: 40, rc: 30 };
// irregular areas: every pool, landing spot and burst gets its own wobbly outline (a "blob": radius × these, round the
// circle), used for drawing it and for what it hits, so what you see is what hurts
function mbBlob(n) { n = n || 9; const B = []; for (let i = 0; i < n; i++) B.push(.6 + Math.random() * .7); for (let k = 0; k < 1; k++) for (let i = 0; i < n; i++) B[i] = (B[i] * 2 + B[(i + 1) % n] + B[(i + n - 1) % n]) / 4; return B }
function mbBlobK(B, a) { if (!B) return 1; const n = B.length, f = ((a / (2 * Math.PI)) % 1 + 1) % 1 * n, i = Math.floor(f) % n, t = f - Math.floor(f); return B[i] * (1 - t) + B[(i + 1) % n] * t }
// is (x, y) inside the blob of radius r round (cx, cy)? sq: the ground's squash (.75: drawn flatter), pad: extra px
function mbInBlob(cx, cy, r, B, x, y, pad, sq) { sq = sq || .75; const dx = x - cx, dy = (y - cy) / sq; return Math.hypot(dx, dy) < r * mbBlobK(B, Math.atan2(dy, dx)) + (pad || 0) }
const MBLOG = [];      // framework warnings (an archetype asking for a state it didn't list…), newest last
const mbLog = m => { if (MBLOG.length > 40) MBLOG.shift(); if (MBLOG[MBLOG.length - 1] != m) MBLOG.push(m) };
const mbGX = z => z.x, mbGY = z => z.y + (z.mbo ? z.mbo.D.fy - 16 : 0);
const mbAng = a => Math.atan2(Math.sin(a), Math.cos(a));
// the first wave of a tier (its health and speed grow from there)
const mbTierWave = i => [10, MBG.sched.t2, MBG.sched.t3][i] ?? MBG.sched.t3 + 20 * (i - 2);

// ---------- a new boss ----------
// how strong a boss is, from its context (one place for every rule, so the coming campaign and spawning overhaul changes
// numbers here, never in the archetypes): o.wave (default the current wave), o.level (campaign level 1…, default the
// current one in a campaign, else 0), o.role ('dedicated' or 'elite'), o.hpK. Players and Hard as the game is now.
// Returns { hp, sp (× walk), dmg (× damage to players), ctx }.
function mbScale(R, o) {
  const T = MBA[R.a].tiers[R.i], camp = typeof GMD != 'undefined' && GMD == 'c', role = o.role == 'elite' ? 'elite' : 'dedicated';
  const w = o.wave != null ? o.wave : (typeof wave == 'number' ? wave : 10), tr = Math.max(0, Math.floor((w - mbTierWave(R.i)) / 20));
  const level = o.level != null ? +o.level : camp && typeof cmpI == 'function' ? cmpI() + 1 : 0, pn = Math.max(1, Math.min(4, MPn || 1)) - 1;
  const at = (L, i) => (Array.isArray(L) && L.length ? +(L[Math.min(i, L.length - 1)]) : 1) || 1, lv = Math.max(0, level - 1);
  const eh = role == 'elite' ? at(MBG.elite.hp, R.i) : 1, ed = role == 'elite' ? at(MBG.elite.dmg, R.i) : 1;
  const hp = Math.max(1, T.hp * Math.pow(+MBG.grow || 1, tr) * (S.df ? +MBG.hard || 1 : 1) * (typeof DBH == 'function' ? DBH() : 1) * (+MBG.pl[pn] || 1) * (o.hpK || 1) * eh * (1 + (+MBG.lvl.hp || 0) * lv));
  const dmg = (S.df ? +MBG.dmg || 1 : 1) * ed * (1 + (+MBG.lvl.dmg || 0) * lv);
  return { hp, sp: Math.pow(+MBG.spGrow || 1, tr), dmg, pl: +MBG.pl[pn] || 1, ctx: { wave: w, level, mode: camp ? 'c' : 'f', players: pn + 1, hard: S.df ? 1 : 0, role } };
}
// z: a zombie of a mini-boss type (from mk or spawnZ). o: { wave, level, role, hpK (× health) } (mbScale)
function mbInit(z, o) {
  const T = ZT[z.t], R = MBT[z.t]; if (!R || z.mbo) return z; o = o || {};
  const K = mbScale(R, o);
  z.hp = z.mh = z.m0 = K.hp; z.spm = K.sp; z.bn = T.n; z.hr = T.hr; z.kx = z.ky = 0;
  const q = PL.filter(alive).sort((a, b) => Math.hypot(a.x - z.x, a.y - z.y) - Math.hypot(b.x - z.x, b.y - z.y))[0] || P;
  z.mbo = { a: R.a, i: R.i, D: T, A: MBA[R.a], C: MBCODE[R.a] || MBNOCODE, plK: K.pl, dk: K.dmg, role: K.ctx.role, ctx: K.ctx, key: mbKey(R.a, R.i), st: 'spawn', t: 0, d: T.spawnT || .8, fa: q ? Math.atan2(q.y - (z.y + T.fy - 16), q.x - z.x) : Math.PI / 2,
    cd: {}, gc: {}, ru: [], seq: [], evq: null, rl: null, grd: null, stg: 0, stgK: 1, hitT: -9, fd: 0, rd: 0, pops: 0, tt: 0, thr: [0, 0, 0, 0], wp: {}, atk: null, wv: null, fl: 0, ma: null, mk: 0, mv: 0,
    gp: { x: z.x, y: z.y, un: 0, uk: null }, pt: 0, n: 0, born: MBCLK };
  for (const w of T.wp || []) z.mbo.wp[w.id] = mbWpNew(z, w, w.n || 1);
  try { if (typeof zlDeal == 'function') z.mbo.lk = zlDeal(MBLOOK[(T.art || {}).body] ?? 2, z.x, z.y) } catch (e) {}   // placeholder look: an outfit of that zombie type (miniboss/draw.js)
  sfx(T.voice || 'roar', z.x, z.y);
  return z;
}
// the zombie types whose looks a placeholder body can borrow (tier art.body)
const MBLOOK = { walker: 0, runner: 1, brute: 2, spider: null };   // spider: drawn by the game (miniboss/draw.js mbSpider), no zombie outfit
// make one at x, y (the Test Room and the encounter spawner use it; the shared spawner places wave bosses)
function mbMake(t, x, y, o) { const z = mk(t, x, y); mbInit(z, o); mbWall(z); return z }

// ---------- states ----------
// The states an archetype may be in are listed in A.states (built from its definition: the cycle below, plus stagger and
// getup when it can be staggered); mbGo refuses any other, so a boss can never land in a state it has no way out of.
// A state: { enter(z, M), tick(z, M, dt, c) → speed factor (0 = stands), exit(z, M) }. Official archetypes can replace or
// add states in code (MBCODE[id].st). c: this frame's view of the target (see mbCtx).
// The cycle: spawn → pursue (chases; its rules choose an ability) → wind (wind-up) → act (the ability) → rec (recovery) →
// pursue, or straight on to the next ability of the rule's sequence. Any time: stagger (kneeling, weak points open) →
// getup → pursue. Also here: idle, stun, regen (stands healing), dying.
// Movement layers for later archetypes are flags on z.mbo, not states: M.lay = 'ground' | 'air' | 'low' | 'under' | 'wall';
// M.hide = 1 takes it out of bullet hits (burrowed, high flight). The shared step already skips walls for z.alt > 4.
const MBS = {
  spawn: { tick: (z, M, dt, c) => { if (M.t >= M.d && !mbEvent(z, 'spawn', c)) mbGo(z, 'pursue'); return 0 } },
  idle: { tick: (z, M, dt, c) => { if (c.q) mbGo(z, 'pursue'); return 0 } },
  pursue: { tick: (z, M, dt, c) => {
    mbTurn(M, c.ta, dt, 1); M.ma = c.pa;
    const BU = mbPas(M.D, 'burrow'); if (BU) { const r = mbBurrow(z, M, c, BU, dt); if (r != null) return r }   // a burrower: above ground to fight, underground to get to its next ambush
    const FL = mbPas(M.D, 'flight'); if (FL) { const r = mbFlight(z, M, c, FL, dt); if (r != null) return r }   // a flier: high out of sight, low to attack, grounded when its wings are gone
    if (M.evq) { const e = M.evq; M.evq = null; if (mbEvent(z, e, c)) return 0 }
    const P0 = M.C.pick; if (P0) { const k = P0(z, M, c); if (k) { M.seq = []; mbAttack(z, k); return 0 } }
    else if (M.D.ai && M.D.ai.length) { const i = mbRulePick(z, M, c, 'tick'); if (i >= 0) { mbRun(z, M, i); return 0 } }
    else { const k = mbPickAny(z, M, c); if (k) { M.seq = []; mbAttack(z, k); return 0 } }
    const ck = M.ck || 1;                                       // relentless pursuit (mbChase): faster the further away its target stays
    const CE = mbPas(M.D, 'ceiling'); if (CE) { const r = mbCeil(z, M, c, CE, dt); if (r != null) return r * ck }   // a ceiling runner: up onto the ceiling indoors
    const CL = mbPas(M.D, 'climb'); if (CL) { const r = mbClimb(z, M, c, CL, dt); if (r != null) return r }   // a wall crawler: to a wall, and along it
    const AM = mbPas(M.D, 'ambush'); if (AM) return mbAmbush(z, M, c, AM, dt) * ck;   // gets the jump on its target
    const SC = mbPas(M.D, 'screen'); if (SC) { const r = mbScreen(z, M, c, SC, dt); if (r != null) return r }   // stays behind the horde
    const KA = mbPas(M.D, 'keepAway'); if (KA) { const r = mbKeepAway(z, M, c, KA, dt); if (r != null) return r * ck }   // keeps its distance
    if (c.d < (M.D.hold ?? 36)) return 0;                      // close enough: it doesn't walk onto the player
    return (Math.abs(mbAng(c.pa - M.fa)) > 2.2 ? .35 : 1) * ck;  // turning round first: slow
  } },
  wind: { enter: (z, M) => { const A = M.D.atk[M.atk], K = A && MBAB[A.k]; if (K && K.ws) sfx(K.ws, z.x, z.y, .5) },
    tick: (z, M, dt, c) => { const A = M.D.atk[M.atk]; if (!A) { mbGo(z, 'pursue'); return 0 }
      if (M.t < M.d * (A.track ?? 0)) { if (A.aim > 0) { const s = A.aim * dt, da = mbAng(c.ta - M.fa); M.fa = mbAng(M.fa + Math.max(-s, Math.min(s, da))) } else mbTurn(M, c.ta, dt, 1) }
      if (M.t >= M.d) { mbGo(z, 'act'); return 0 } const K = MBAB[A.k]; return K && K.wind ? K.wind(z, M, A, dt, c) || 0 : 0 } },
  act: { enter: (z, M) => { const A = M.D.atk[M.atk], K = A && MBAB[A.k]; M.mk = 0; M.hc0 = M.hc || 0; if (A && A.ec > 0 && M.D.kin) { M.en = Math.max(0, (M.en || 0) - A.ec * M.D.kin.full); M.enT = .4; MBST.rel++ } M.done = K && K.start ? (K.start(z, M, A, mbCtx(z, M)) ? 1 : 0) : 1 },
    tick: (z, M, dt, c) => { const A = M.D.atk[M.atk], K = A && MBAB[A.k]; M.mk = 0; if (!M.done && K && K.tick) M.done = K.tick(z, M, A, dt, c) ? 1 : 0; else if (!K) M.done = 1;
      if (M.done && M.t >= .12) { if (A && A.ec > 0) mbHeat(z, M); if (A && M.D.rgm && ['melee', 'pounce', 'grab'].includes(A.k) && (M.hc || 0) == M.hc0) { mbRageAdd(z, M, M.D.rgm.miss); MBST.miss = (MBST.miss || 0) + 1 } mbGo(z, 'rec', (A ? A.rec : .5) / mbFxK(z, 'atk')) } return M.mk },
    exit: (z, M) => { const A = M.D.atk[M.atk], K = A && MBAB[A.k]; if (K && K.end) K.end(z, M, A) } },
  rec: { tick: (z, M) => { if (M.t >= M.d) { M.atk = null; while (M.seq.length) if (mbAttack(z, M.seq.shift())) return 0; mbGo(z, 'pursue') } return 0 } },   // abilities switched off are skipped
  stagger: { enter: (z, M) => { const D = M.D; M.stg = 0; M.stgK = Math.min(D.stg.rampMax || 9, M.stgK * (D.stg.ramp || 1)); M.atk = null; M.seq = []; M.n++;
      sfx('hard', z.x, z.y, .9); sfx('roar', z.x, z.y, .6); MBST.stag++; mbHook(z, 'onStagger') },
    tick: (z, M) => { if (M.t >= M.d) mbGo(z, 'getup', M.D.getup || .8); return 0 },
    exit: (z, M) => { M.wpF = 0 } },
  getup: { tick: (z, M, dt, c) => { if (M.t >= M.d && !mbEvent(z, 'getup', c)) mbGo(z, 'pursue'); return 0 } },
  stun: { tick: (z, M) => { if (M.t >= M.d) mbGo(z, 'pursue'); return 0 } },
  regen: { tick: (z, M, dt) => { z.hp = Math.min(z.mh, z.hp + (M.D.regen || 0) * dt); if (M.t >= M.d) mbGo(z, 'pursue'); return 0 } },
  dying: { tick: () => 0 },
};
// the states every boss has, and the two it has when it can be staggered
const MBSBASE = ['spawn', 'idle', 'pursue', 'wind', 'act', 'rec', 'stun', 'dying'], MBSSTG = ['stagger', 'getup'];
// how long each state lasts when mbGo is given none
const mbDur = (M, st) => st == 'stagger' ? M.D.vuln : st == 'getup' ? M.D.getup : st == 'stun' ? 2 : 0;
function mbState(M, st) { return (M.C.st && M.C.st[st]) || MBS[st] }
function mbGo(z, st, d) {
  const M = z.mbo; if (!M) return false;
  if (M.D.states && !M.D.states.includes(st) && !(M.C.st && M.C.st[st])) { mbLog(M.A.id + ': no state "' + st + '"'); return false }
  const S0 = mbState(M, M.st), S1 = mbState(M, st); if (!S1) { mbLog('unknown state ' + st); return false }
  if (M.hz && st != 'act') mbHoldFree(z, M);   // a zombie held for a throw that won't happen: let go
  if (S0 && S0.exit) S0.exit(z, M);
  M.st = st; M.t = 0; M.d = d != null ? d : mbDur(M, st);
  mbWpRegrow(z, M, st);
  if (S1.enter) S1.enter(z, M);
  return true;
}
// starts ability k (its wind-up; straight to the ability when it has none) and its cooldowns. Rage speeds attacks up.
function mbAttack(z, k) {
  const M = z.mbo, A = M.D.atk[k]; if (!A || !MBAB[A.k] || !mbAbOn(M.D, k)) return false;
  const w = (A.wind || 0) * (A.wj > 0 ? 1 + (Math.random() * 2 - 1) * A.wj : 1) / mbFxK(z, 'atk'); M.atk = k; M.cd[k] = (A.cd || 0) * (M.cdK || 1) + w; if (A.grp && A.gcd > 0) M.gc[A.grp] = A.gcd * (M.cdK || 1) + w;   // M.cdK: × time between attacks (an elite's own setting)
  return w > 0 ? mbGo(z, 'wind', w) : mbGo(z, 'act');
}
function mbHook(z, h, ...a) { const f = z.mbo && z.mbo.C[h]; if (typeof f == 'function') try { return f(z, z.mbo, ...a) } catch (e) { mbLog(h + ': ' + e.message) } }
// the choice for a tier without rules: the first ready ability whose reach holds the target, roughly ahead
function mbPickAny(z, M, c) { for (const k in M.D.atk) { const A = M.D.atk[k], r = mbReach(A); if (!r || !mbReady(M, k)) continue; if (c.d < r * .92 && Math.abs(c.da) < Math.max(.5, (A.arc || 360) * Math.PI / 360)) return k } return null }
function mbTurn(M, to, dt, k) { const t = (M.D.turn || 2) * dt * k, d = mbAng(to - M.fa); M.fa = mbAng(M.fa + Math.max(-t, Math.min(t, d))) }

// ---------- targeting (1-4 players) ----------
// Picks among living players (never downed or out ones): the nearest it can reach, pulled toward whoever has hurt it
// most lately; it keeps a target at least a second and only switches for a clearly better one.
function mbTarget(z, M, dt) {
  const gp = M.gp; gp.x = mbGX(z); gp.y = mbGY(z);
  if (!MPn) return z.tg = P;
  M.tt -= dt; let t = z.tg;
  if (!alive(t) || M.tt <= 0) {
    M.tt = 1; const sc = p => Math.hypot(p.x - gp.x, p.y - gp.y) + (los(gp, p) ? 0 : 120) - Math.min(150, (M.thr[p.pi] || 0) * 3);
    let best = null, bs = 1e9; for (const p of PL) if (alive(p)) { const s = sc(p); if (s < bs) { bs = s; best = p } }
    if (best && (!alive(t) || sc(t) - bs > 50)) t = best;
    for (let i = 0; i < 4; i++) M.thr[i] *= .5;
  }
  z.tg = alive(t) ? t : (PL.find(alive) || PL[0]); z.tw = 1e9;
  return z.tg;
}
// this frame's view of the target, for states and attack picks
function mbCtx(z, M) {
  const q = z.tg || P, gx = mbGX(z), gy = mbGY(z), ta = Math.atan2(q.y - gy, q.x - gx), d = Math.hypot(q.x - gx, q.y - gy);
  const gp = M.gp; gp.x = gx; gp.y = gy; gp.un = z.un; gp.t = z.t;
  let pa = ta; try { const P0 = P; P = q; pa = dirTo(gp); P = P0 } catch (e) {}
  const lk = q && q.a != null ? Math.abs(mbAng(q.a - Math.atan2(gy - q.y, gx - q.x))) : 0;   // how far its target aims away from it (0 = right at it)
  return { q, d, ta, da: mbAng(ta - M.fa), pa, lk, n: r => PL.filter(p => alive(p) && Math.hypot(p.x - gx, p.y - gy) < r).length };
}

// ---------- the boss's frame (called from the zombie loop in game/update.js) ----------
// returns [heading, speed factor]
function mbUpd(z, T, dt, a, m) {
  if (!z.mbo) mbInit(z);
  const M = z.mbo, D = M.D;
  M.fl = Math.max(0, M.fl - dt); M.hid = MBHZ.length ? mbHid(z) : false; M.hideBar = M.hid; if (M.vt > 0) M.vt -= dt; if (M.enT > 0) M.enT -= dt; const dk = Math.exp(-dt); M.fd *= dk; M.rd *= dk; for (const k in M.cd) M.cd[k] -= dt; for (const k in M.gc) M.gc[k] -= dt; for (const U of M.ru) if (U && U.cd > 0) U.cd -= dt;
  for (const k in M.wp) for (const p of M.wp[k].s) if (p.fl > 0) p.fl -= dt;
  if (M.expT > 0 && (M.expT -= dt) <= 0) { const w = M.expW, S = w && M.wp[w.id]; if (S && !S.s.length) { S.s = mbWpNew(z, w, w.regrow != null ? w.regrow || w.n || 1 : w.n || 1).s; sfx('splat', z.x, z.y, .5) } M.expW = null }   // its sacs grow back
  if (M.air == null && D.fly && mbPas(D, 'flight')) { M.air = 'high'; M.airT = D.fly.hi * .5; z.alt = 200; M.lift = D.fly.top }   // a flier arrives high
  if (D.rgm && mbPas(D, 'rage')) mbRageTick(z, M, D.rgm, dt);
  if (M.und == 'rise' && M.st != 'wind') mbSurface(z, M);   // it bursts out as its emergence attack lands (or at once, with none)
  if (!M.und && M.upT > 0 && M.st != 'stun') M.upT -= dt;   // a burrower's time above ground runs through its attacks
  if ((M.air == 'low' || M.air == 'ground') && M.st != 'stun') M.airT -= dt;   // its time low, or on foot, runs through its attacks too
  if (M.ceil && z.brn > 0) mbCeilOff(z, M, 1);   // set on fire up there: it drops
  if (M.ceil) { M.ceilT = (M.ceilT || 0) + dt; const CE = mbPas(D, 'ceiling'); if (CE && CE.mx > 0 && M.ceilT > CE.mx && M.st != 'act') mbCeilOff(z, M, 0) }   // up there maxSeconds (attacks included): it comes down
  z.kx *= .5; z.ky *= .5;                                             // barely moved by hits
  const q = mbTarget(z, M, dt); if (q) P = q;
  if (MBCLK - M.hitT > (D.stg.delay || 0)) M.stg = Math.max(0, M.stg - (D.stg.regen || 0) * dt);
  if (M.st != 'dying' && M.stg >= mbStgMax(z) && mbStgOK(M)) mbGo(z, 'stagger');
  const c = mbCtx(z, M), S = mbState(M, M.st); mbChase(M, c, dt);
  M.t += dt; M.ma = null;
  let k = S && S.tick ? S.tick(z, M, dt, c) : 0;
  if (D.bite > 0 && M.st == 'pursue' && c.d < (D.reach || 30)) mbHitP(z, c.q, D.bite);
  if (M.st == 'pursue' || M.grd) mbProps(z, M, dt, c);
  mbShove(z, M); mbSep(z, M);
  M.mv = k;
  return [M.ma != null ? M.ma : a, m * k];
}
const mbStgOK = M => !M.D.noStg && M.st != 'stagger' && M.st != 'getup' && M.st != 'dying' && M.st != 'spawn' && !mbNoStg(M);
// it can't be knocked to its knee while it braces or winds up / releases stored energy: the meter waits (it drops right after)
const mbNoStg = M => !!(M.grd && M.grd.br) || ((M.st == 'wind' || M.st == 'act') && M.atk && (M.D.atk[M.atk] || {}).ec > 0);
const mbStgMax = z => (z.mbo.D.stg.max || 1) * z.mbo.stgK * z.mbo.plK;

// ---------- walls, barricades, the crowd ----------
// walls hold its ground point back by its own radius (not the old 22 px cap); squeezes to 6 px while unsticking, like everyone
function mbWall(z) {
  const M = z.mbo; if (!M) return; const gy = M.D.fy - 16, o = M.wo || (M.wo = { x: 0, y: 0 });
  o.x = z.x; o.y = z.y + gy; const ox = o.x, oy = o.y; push(o, z.un > 0 ? 6 : M.D.r); z.x = o.x; z.y = o.y - gy;
  if (M.D.rgm && Math.hypot(o.x - ox, o.y - oy) > 2.5 && !(M.wcT > MBCLK)) { M.wcT = MBCLK + .7; mbRageAdd(z, M, M.D.rgm.wall); MBST.bump = (MBST.bump || 0) + 1; sfx('hard', z.x, z.y, .5); shk = Math.max(shk, .06) }   // a berserker slamming into a wall: angrier, not stunned
}
// breakable props (props/registry.js): it smashes any it touches, and when only breakable props stand between it and its
// target it walks straight at them instead of round
const mbBrk = w => w && w.po && typeof cmOB == 'function' && (cmOB(w.po.k) || {}).dmg;
function mbLosB(a, b) { const d = Math.hypot(b.x - a.x, b.y - a.y), n = d / 8 | 0; for (let i = 1; i < n; i++) { const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n; if (wlAt(x, y).some(w => w[4] != 2 && !mbBrk(w) && x > w[0] && x < w[0] + w[2] && y > w[1] && y < w[1] + w[3])) return 0 } return 1 }
function mbProps(z, M, dt, c) {
  const D = M.D; if (!(D.prop > 0) || typeof prHit != 'function') return;
  const gx = mbGX(z), gy = mbGY(z), R = D.r + 8;
  if (c && M.st == 'pursue' && c.d < 260 && !los(M.gp, c.q) && mbLosB(M.gp, c.q)) M.ma = c.ta;
  M.pt -= dt; if (M.pt > 0) return;
  for (const w of wlAt(gx, gy)) { if (!mbBrk(w) || w[4] == 2) continue; const nx = Math.max(w[0], Math.min(gx, w[0] + w[2])), ny = Math.max(w[1], Math.min(gy, w[1] + w[3]));
    if (Math.hypot(gx - nx, gy - ny) > R) continue; M.pt = .5; try { prHit(w.po, { d: D.prop * .5, x: nx, y: ny, vx: 0, vy: 0 }) } catch (e) {} sfx('wood', nx, ny, .6); return }
}
// ordinary zombies step out of its footprint at its feet (it pushes through the horde; nothing pushes it)
function mbShove(z, M) {
  const gx = mbGX(z), gy = mbGY(z), R0 = M.D.foot || 18, fl = (typeof ZCR == 'object' && ZCR.flat) || .75;
  for (const w of zs) { if (w === z || w.hp <= 0 || ZT[w.t].boss || ZT[w.t].sv || ZT[w.t].gh || w.alt > 4 || w.ri > 0) continue;
    const R = R0 + ((typeof zcFoot == 'function' ? zcFoot(w) : 7)), dx = w.x - gx; if (dx >= R || dx <= -R) continue;
    const dy = (w.y - gy) / fl, d = Math.hypot(dx, dy); if (d >= R) continue;
    const ux = d > .01 ? dx / d : 1, uy = d > .01 ? dy / d : 0; w.x = gx + ux * R; w.y = gy + uy * R * fl;
  }
}
// two bosses never stand on one spot: they part at their feet
function mbSep(z, M) {
  const gx = mbGX(z), gy = mbGY(z);
  for (const w of zs) { if (w === z || w.hp <= 0 || !ZT[w.t].boss || ZT[w.t].sv) continue;
    const wx = mbGX(w), wy = mbGY(w), R = (M.D.foot || 18) + (w.mbo ? w.mbo.D.foot : Math.min(ZT[w.t].r, 22) * .8), dx = gx - wx, dy = gy - wy, d = Math.hypot(dx, dy);
    if (d >= R) continue; const ux = d > .01 ? dx / d : 1, uy = d > .01 ? dy / d : 0, k = (R - d) * .5;
    z.x += ux * k; z.y += uy * k; if (w.mbo) { w.x -= ux * k; w.y -= uy * k }
  }
}

// ---------- hitting players and zombies ----------
// one hit on player q: Hard doubles it (MBG.dmg); armour, perks and plating as for every hit (arm); downed players are safe
function mbHitP(z, q, dmg) {
  if (!alive(q) || q.inv > 0 || !(dmg > 0)) return 0;
  const P0 = P; P = q; P.hp -= arm(dmg * (z && z.mbo ? z.mbo.dk : S.df ? +MBG.dmg || 1 : 1)); P.inv = .8; q.mbShk = Math.max(q.mbShk || 0, .3);   // × its damage scale (mbScale)
  if (z && z.mbo) z.mbo.hc = (z.mbo.hc || 0) + 1;   // its hits (a berserker's rage counts its misses)
  for (let i = 0; i < 6; i++) pt.push({ x: q.x, y: q.y - 8, vx: (Math.random() - .5) * 140, vy: -40 - Math.random() * 60, l: .35, c: '#b32f2f' });
  if (P.hp <= 0 && ded()) pend = 1; P = P0; MBST.hitP++; return 1;
}
// an ordinary zombie hit by a boss's attack (applied after the zombie loop: mbFlushZ)
// knocks player q back by (dx, dy) px, a few px at a time, stopping at anything solid
function mbPush(q, dx, dy) { const L = Math.hypot(dx, dy), n = Math.ceil(L / 4); for (let i = 0; i < n; i++) { const x = q.x + dx / n, y = q.y + dy / n;
  if (x < 8 || y < 8 || x > WW - 8 || y > WH - 8 || wlAt(x, y).some(w => x > w[0] - 7 && x < w[0] + w[2] + 7 && y > w[1] - 7 && y < w[1] + w[3] + 7)) break; q.x = x; q.y = y } }
function mbHitZ(z, w, dmg, kx, ky) { if (!(dmg > 0) || !(MBG.zdmg > 0)) return; MBQZ.push([w, dmg * MBG.zdmg, kx, ky, z.tg || P]); if (MBQZ.length > 600) MBQZ.shift() }
function mbFlushZ() { if (!MBQZ.length) return; const P0 = P, L = MBQZ; MBQZ = []; for (const [w, d, kx, ky, q] of L) { if (w.hp <= 0) continue; P = q || P0; hurt(w, d, kx, ky) } P = P0 }
// is point (x, y) inside a melee arc from the boss's ground point? (pad: the target's own size)
function mbInArc(z, M, A, x, y, pad) {
  const gx = mbGX(z), gy = mbGY(z), d = Math.hypot(x - gx, y - gy); if (d > A.reach + pad) return false;
  if ((A.arc || 360) >= 360) return true; return Math.abs(mbAng(Math.atan2(y - gy, x - gx) - M.fa)) <= (A.arc * Math.PI / 360) + Math.atan2(pad, Math.max(1, d));
}

// ---------- taking damage: armour, weak points, stagger ----------
// stagger built by one point of damage from the gun that fired it (KG: the gun of the bullet being handled)
function mbStgGun() { const g = typeof KG == 'number' ? KG : -1, p = typeof ZLWPN == 'object' && ZLWPN[g]; const v = MBG.stg[p || 'other']; return v != null ? +v : +MBG.stg.other || 1 }
// Weak points are made of spots (M.wp[id].s: [{ hp, fl }]). Every hit on an open spot hurts the boss (w.mult, no armour)
// and wears the spot down (raw damage); a spot at 0 pops: the boss loses w.pop of its full health at once. When all are
// popped, they grow back the next time the weak point opens, as w.regrow spots (the Juggernaut: one, then two), side by side.
// A spot's health grows with the boss's (players, Hard, waves), so the share it takes to pop stays the same.
function mbWpNew(z, w, n) { const T = ZT[z.t], k = T && T.hp ? z.mh / T.hp : 1; return { s: Array.from({ length: Math.max(1, n | 0) }, (_, i) => ({ hp: (w.hp || 0) * k, fl: 0, li: i })), k, pops: 0 } }
// entering state st: a weak point that opens in it, with every spot popped, grows back (w.regrow spots; 0 = never)
function mbWpRegrow(z, M, st) { for (const w of M.D.wp || []) { const S = M.wp[w.id], n = w.regrow != null ? w.regrow : w.n || 1; if (S && !S.s.length && n > 0 && (w.in || []).includes(st)) S.s = mbWpNew(z, w, n).s } }
// is weak point w open now? (its states, or forced from the Test Room panel; and a spot left to hit)
const mbWpOpen = (M, w) => !!M.wp[w.id] && M.wp[w.id].s.length > 0 && (M.wpF || (w.in || []).includes(M.st) || (!!M.wall && (w.in || []).includes('wall')) || (M.air == 'low' && (w.in || []).includes('air')));
// where spot k of weak point w is drawn (and hit): behind its middle along its facing, at its height on the body; several
// spots sit side by side, w.side px apart, across its back
// limbs layout: one spot at each gripping limb (front left, front right, back left, back right), across and up its body
const MBLIMB = [[-.44, .36], [.44, .36], [-.4, .7], [.4, .7]];
function mbWpPos(z, w, k) {
  if (w.lay == 'wings') { const M = z.mbo, D = M.D, S = M.wp[w.id] && M.wp[w.id].s[k], o = (((S ? S.li : k) & 1) ? 1 : -1) * (w.side || 40) / 2;   // one on each wing, either side of its body
    return { x: z.x - Math.sin(M.fa) * o, y: z.y + D.fy - (w.up ?? .6) * D.h - (M.lift || 0) + Math.cos(M.fa) * o * .6 } }
  if (w.lay == 'limbs') { const M = z.mbo, D = M.D, S = M.wp[w.id] && M.wp[w.id].s[k], L = MBLIMB[(S ? S.li : k) % 4]; return { x: z.x + L[0] * D.w, y: z.y + D.fy - L[1] * D.h - (M.lift || 0) } }
  const A = mbArtWp(z, w, k); if (A) return A;   // kneeling with sheet art: on the neck of its frame (miniboss/art.js)
  const M = z.mbo, D = M.D, h = M.st == 'stagger' ? w.upK ?? w.up : w.up, n = (M.wp[w.id] && M.wp[w.id].s.length) || 1, o = ((k || 0) - (n - 1) / 2) * (w.side || 10);
  return { x: z.x - Math.cos(M.fa) * (w.back || 0) - Math.sin(M.fa) * o, y: z.y + D.fy - h * D.h - Math.sin(M.fa) * (w.back || 0) * .5 + Math.cos(M.fa) * o };
}
// does a bullet's path (ox, oy → x, y) pass an open weak point that sticks out past its body's hit circle (the neck growth
// of a kneeling boss drawn from its sheet sits at the top of the figure)? game/update.js counts that as hitting the boss.
function mbWpSeg(z, ox, oy, x, y) { const M = z.mbo; if (!M || !M.D.wp) return false;
  for (const w of M.D.wp) if (w.lay != 'limbs' && w.lay != 'wings' && mbWpOpen(M, w)) for (let k = 0; k < M.wp[w.id].s.length; k++) { const p = mbWpPos(z, w, k); if (svSegD(p.x, p.y, ox, oy, x, y) < w.r + 2) return true }
  return false }
// which spot of weak point w does the bullet (MBHIT) pass? (-1: none) Its path, carried on in a straight line, must come
// within w.r of the spot, and it must come from behind: within w.from degrees of straight behind the boss.
function mbWpHit(z, w, H) {
  const M = z.mbo, vl = Math.hypot(H.vx, H.vy); if (!vl) return -1; const ux = H.vx / vl, uy = H.vy / vl;
  if (w.lay != 'limbs' && ux * Math.cos(M.fa) + uy * Math.sin(M.fa) < Math.cos((w.from || 90) * Math.PI / 180)) return -1;
  let best = -1, bd = 1e9; const n = M.wp[w.id].s.length;
  for (let k = 0; k < n; k++) { const p = mbWpPos(z, w, k), px = p.x - H.ox, py = p.y - H.oy, along = px * ux + py * uy; if (along < -w.r) continue;
    const d = Math.abs(px * uy - py * ux); if (d <= w.r + 2 && along < bd) { bd = along; best = k } }   // the first spot on its path
  return best;
}
// spot k of weak point w pops: a burst, and the boss loses w.pop of its full health (returned)
function mbWpPop(z, w, k) {
  const M = z.mbo, S = M.wp[w.id], p = mbWpPos(z, w, k); S.s.splice(k, 1); S.pops++; M.pops++; M.evq = 'pop'; MBST.pops++;
  sfx('splat', z.x, z.y); sfx('hard', z.x, z.y, .8); shk = Math.max(shk, .15); M.fl = .3; const PAR = MBARTG.on && MBART[M.a] && MBART[M.a].wpStyle == 'parasite';   // a neck parasite bursts blood red
  for (let i = 0; i < 26; i++) { const a = Math.random() * 6.283, v = 60 + Math.random() * 160; pt.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, l: .5, c: i % 3 ? (PAR ? '#9a1018' : '#ff4fb0') : (PAR ? '#ffb22a' : '#ffe27a') }) }
  mbHook(z, 'onWpBreak', w);
  if (!S.s.length && w.fall > 0 && M.air == 'low') mbCrash(z, M, w.fall);   // both wings gone: it crash-lands
  if (w.lay == 'limbs' && !S.s.length && w.fall > 0 && M.wall) mbFall(z, M, w.fall);   // every sac gone: it loses its grip and falls
  if (!S.s.length && w.expose > 0) { M.expT = w.expose; M.expW = w; MBST.expose = (MBST.expose || 0) + 1; if (typeof FT != 'undefined') FT.push({ x: z.x, y: z.y - M.D.h - 20, t: 'EXPOSED!', c: '#ff4fb0', l: 1.2 }) }   // every protective sac gone: its armour is off for a while
  return z.mh * (w.pop || 0);
}
// its armour right now: none in the states its definition lists as exposed (armorOffIn), nor while its sacs are all popped (exposeSeconds)
const mbArmor = M => M.expT > 0 || (M.D.aoff && M.D.aoff.includes(M.st)) ? 0 : Math.min(.95, (M.D.armor || 0) * (M.vt > 0 && M.D.heat ? M.D.heat.ak : 1) * (M.arK == null ? 1 : M.arK));   // M.arK: × armour (an elite's own setting)
// ---------- passive mechanics (a tier's "pursuit", "kinetic", "overheat" and "bounce" sections; each can be switched off) ----------
// ---------- wall crawling (a tier's "climb" section) ----------
// It looks for a wall near it (and toward its target), walks to it and climbs on; on the wall it moves along the wall's
// edge to the point nearest its target, faster than it walks (slower for every gripping limb it has lost). It lets go to
// pounce (MBAB.pounce) and falls when every sac is popped (mbFall); after either it stays on the ground for regripSeconds.
// M.wall: the wall rect it clings to; M.ws: where along its edge; M.lift: how high it is drawn.
const mbWallOK = (w, CL) => w && w[4] != 2 && !mbBrk(w) && Math.max(w[2], w[3]) >= CL.min && Math.min(w[2], w[3]) >= 8;
function mbPerim(w, s) { const W = w[2], H = w[3], L = 2 * (W + H); s = ((s % L) + L) % L;
  if (s < W) return { x: w[0] + s, y: w[1], nx: 0, ny: -1 }; s -= W; if (s < H) return { x: w[0] + W, y: w[1] + s, nx: 1, ny: 0 }; s -= H;
  if (s < W) return { x: w[0] + W - s, y: w[1] + H, nx: 0, ny: 1 }; s -= W; return { x: w[0], y: w[1] + H - s, nx: -1, ny: 0 } }
function mbPerimS(w, x, y) { const W = w[2], H = w[3], cx = Math.max(w[0], Math.min(x, w[0] + W)), cy = Math.max(w[1], Math.min(y, w[1] + H)), d = [cy - w[1], w[0] + W - cx, w[1] + H - cy, cx - w[0]], m = d.indexOf(Math.min(...d));
  return m == 0 ? cx - w[0] : m == 1 ? W + (cy - w[1]) : m == 2 ? W + H + (w[0] + W - cx) : 2 * W + H + (w[1] + H - cy) }
const mbRectD = (w, x, y) => Math.hypot(Math.max(w[0] - x, 0, x - w[0] - w[2]), Math.max(w[1] - y, 0, y - w[1] - w[3]));
function mbWallPick(z, M, q, CL) { const gx = mbGX(z), gy = mbGY(z); let best = null, bs = 1e9;
  for (const w of (typeof WL != 'undefined' ? WL : [])) { if (!mbWallOK(w, CL)) continue; const d = mbRectD(w, gx, gy); if (d > CL.R) continue; const s = d + .5 * (q ? mbRectD(w, q.x, q.y + 12) : 0); if (s < bs) { bs = s; best = w } }
  return best }
function mbClimb(z, M, c, CL, dt) {
  const D = M.D, q = c.q, dy = D.fy - 16; if (M.regT > 0) { M.regT -= dt; M.lift = Math.max(0, (M.lift || 0) - 60 * dt); return null }
  if (M.wall && !WL.includes(M.wall)) M.wall = null;
  const AM = mbPas(D, 'ambush'), am = q && AM ? mbAmbP(q, AM) : q ? { x: q.x, y: q.y + 12 } : null;
  if (M.wall) { const w = M.wall, L = 2 * (w[2] + w[3]), want = am ? mbPerimS(w, am.x, am.y) : M.ws; let ds = want - M.ws; if (ds > L / 2) ds -= L; if (ds < -L / 2) ds += L;
    const S = (M.D.wp || []).find(v => v.lay == 'limbs'), lost = S ? Math.max(0, (S.n || 4) - ((M.wp[S.id] && M.wp[S.id].s.length) || 0)) : 0, v = D.sp * (z.spm || 1) * CL.k * Math.pow(CL.lg, lost) * (AM && c.lk > AM.deg * Math.PI / 180 ? AM.spr : 1) * dt;
    M.ws += Math.max(-v, Math.min(v, ds)); const p = mbPerim(w, M.ws), r = D.r + 2; z.x = p.x + p.nx * r; z.y = p.y + p.ny * r - dy; M.wn = p; M.lift = Math.min(CL.up, (M.lift || 0) + 60 * dt);
    if (q) mbTurn(M, c.ta, dt, 2); M.ma = null;
    if (q && !los({ x: z.x, y: z.y }, q)) { if ((M.wnl = (M.wnl || 0) + dt) > 1.5) { M.wall = null; M.wnl = 0; M.regT = CL.re + 1; M.wgo = null; return null } } else M.wnl = 0;   // can't see its target from here: it lets go and comes after it
    if (q && mbRectD(w, q.x, q.y + 12) > CL.R * 1.3 && (M.wpk = (M.wpk || 0) - dt) <= 0) { M.wpk = .5; const b = mbWallPick(z, M, q, CL); if (b && b !== w && mbRectD(b, q.x, q.y + 12) < mbRectD(w, q.x, q.y + 12) - 80) M.wall = null }   // a wall nearer its target: let go and go there
    return 0 }
  if ((M.wpk = (M.wpk || 0) - dt) <= 0) { M.wpk = .4; M.wgo = mbWallPick(z, M, q, CL) }
  const w = M.wgo; if (!w || !WL.includes(w)) return null;   // no wall near: it fights on the ground
  const gx = mbGX(z), gy = mbGY(z), s = mbPerimS(w, gx, gy), p = mbPerim(w, s), tx = p.x + p.nx * (D.r + 2), ty = p.y + p.ny * (D.r + 2);
  if (Math.hypot(tx - gx, ty - gy) < 16) { M.wall = w; M.ws = s; M.wgo = null; M.wallT = MBCLK; sfx('wood', z.x, z.y, .4); for (const v of D.wp || []) if (v.lay == 'limbs') { const S = M.wp[v.id]; if (S && !S.s.length) S.s = mbWpNew(z, v, v.regrow != null ? v.regrow : v.n || 4).s }   // on the wall again: its sacs have grown back
    return 0 }
  M.ma = Math.atan2(ty - gy, tx - gx); return AM && c.lk > AM.deg * Math.PI / 180 ? AM.spr : 1 }
// ---------- ceilings (a tier's "ceiling" section) ----------
// Indoors (HS.CEIL: world/kit-core.js cmCeilBoxes; the Workshop's Crawlable ceiling and No ceiling boxes) it runs upside
// down on the ceiling while its target is indoors too: z.ceil and M.ceil set, drawn up at CE.h. Shots pass under it
// (game/update.js skips z.ceil); an explosion or fire knocks it down, stunned (mbCeilOff). It comes down by itself when its
// target goes outside, it reaches the ceiling's edge or it has been up maxSeconds. Returns × its walking speed, or null (not on a ceiling).
let MBTRC = 0;   // the Test Room's own room has a ceiling only when its panel says so (dev/miniboss-panel.js); Workshop test areas keep their map's
const mbIndoor = (x, y) => (typeof TRX != 'undefined' && TRX && !TRX.ws && !MBTRC) ? false : cmCeilAt(HS.CEIL, x, y);
function mbCeil(z, M, c, CE, dt) { const q = c.q, gx = mbGX(z), gy = mbGY(z); if (M.ceilCd > 0) M.ceilCd -= dt;
  if (!M.ceil && !M.wall && M.lift > 0 && !(M.regT > 0)) M.lift = Math.max(0, M.lift - 260 * dt);   // dropping back down
  if (M.ceil) { if (!q || !mbIndoor(gx, gy) || !mbIndoor(q.x, q.y)) { mbCeilOff(z, M, 0); return null } M.lift = Math.min(CE.h, (M.lift || 0) + CE.h / CE.us * dt); return M.lift < CE.h * .6 ? .3 : CE.k }
  if (M.wall || M.ceilCd > 0 || !q || !mbIndoor(gx, gy) || !mbIndoor(q.x, q.y)) return null;
  M.ceil = 1; z.ceil = 1; M.ceilT = 0; M.wall = null; MBST.ceil = (MBST.ceil || 0) + 1; sfx('swoosh', z.x, z.y, .6); return .3 }
// off the ceiling: knocked (an explosion or fire: falls and is stunned) or not (drops down by itself)
function mbCeilOff(z, M, knocked) { if (!M.ceil) return; const CE = mbPas(M.D, 'ceiling') || {}; M.ceil = 0; z.ceil = 0; M.ceilCd = (CE.cd || 0) + (knocked ? CE.kn || 0 : 0);
  if (knocked) { MBST.knock = (MBST.knock || 0) + 1; mbFall(z, M, CE.kn || 1.5); if (typeof FT != 'undefined') FT.push({ x: z.x, y: z.y - 40, t: 'KNOCKED DOWN!', c: '#ffb02e', l: 1 }) }
  else sfx('wood', z.x, z.y, .4) }
function mbFall(z, M, sec) { M.wall = null; M.lift = 0; mbGo(z, 'stun', sec); const CL = mbPas(M.D, 'climb'); M.regT = sec + (CL ? CL.re : 0); MBST.fall = (MBST.fall || 0) + 1;
  sfx('slam', z.x, z.y); shk = Math.max(shk, .2); for (let i = 0; i < 16; i++) { const a = Math.random() * 6.283; pt.push({ x: z.x, y: mbGY(z), vx: Math.cos(a) * 100, vy: Math.sin(a) * 60 - 40, l: .5, c: i % 2 ? '#8a7a68' : '#ff4fb0' }) } }
// ---------- rage (a tier's "rage" section: the Berserker) ----------
// M.rgv: the meter (0..max). Damage taken (per 1% of its full health), missed attacks and slamming into walls fill it,
// × lowHealthScale below lowHealthShare of its health; it drains slowly. Full: it rages for seconds (status effect rage:
// speed and attack speed × speedScale; cooldowns run × aggression; the "rage" rule event: its roar). Then it must rest:
// exhausted (stunned, armour off) for exhaustSeconds; the meter stays empty until it recovers.
function mbRageAdd(z, M, v) { const R = M.D.rgm; if (!R || !mbPas(M.D, 'rage') || M.rgT > 0 || M.exT > 0 || !(v > 0) || M.st == 'dying') return; const low = z.hp < z.mh * R.lowS ? R.lowK : 1;
  M.rgv = Math.min(R.max, (M.rgv || 0) + v * low); if (M.rgv < R.max) return;
  M.rgT = R.sec; M.rgv = R.max; mbFxAdd(z, 'rage', R.spd, R.sec + 30, 'rg'); MBST.rage = (MBST.rage || 0) + 1; sfx('roar', z.x, z.y, 1); shk = Math.max(shk, .15);
  if (typeof FT != 'undefined') FT.push({ x: z.x, y: z.y - M.D.h - 22, t: 'RAGE!', c: '#ff3a2a', l: 1.2 }); M.evq = 'rage' }
function mbRageTick(z, M, R, dt) {
  if (M.exT > 0) { M.exT -= dt; if (Math.random() < dt * 4) pt.push({ x: z.x + Math.cos(M.fa) * 10, y: z.y + M.D.fy - M.D.h * .8, vx: Math.cos(M.fa) * 30, vy: -20, l: .7, c: 'rgba(230,230,240,.6)' }); return }   // panting
  if (M.rgT > 0) { M.rgT -= dt; for (const k in M.cd) M.cd[k] -= dt * (R.agg - 1); M.rgv = R.max * Math.max(0, M.rgT / R.sec);
    if (Math.random() < dt * 14) pt.push({ x: z.x + (Math.random() - .5) * M.D.w * .7, y: z.y + M.D.fy - M.D.h * (.3 + Math.random() * .6), vx: (Math.random() - .5) * 20, vy: -50 - Math.random() * 40, l: .45, c: Math.random() < .5 ? '#ff3a2a' : '#ff9a6a' });
    if (M.rgT > 0 || M.grb) return;   // it never drops a player it is squeezing to go tired
    if (z.fx) { z.fx = z.fx.filter(f => !(f.k == 'rage' && f.s === 'rg')); if (!z.fx.length) z.fx = null } M.rgT = 0; M.rgv = 0;
    if (R.exh > 0 && M.st != 'dying') { M.exT = R.exh; M.atk = null; M.seq = []; mbGo(z, 'stun', R.exh); MBST.exhaust = (MBST.exhaust || 0) + 1; if (typeof FT != 'undefined') FT.push({ x: z.x, y: z.y - M.D.h - 22, t: 'EXHAUSTED', c: '#9ad8ff', l: 1.2 }) } return }
  if (M.rgv > 0) M.rgv = Math.max(0, M.rgv - R.drain * dt) }
// ---------- burrowing (a tier's "burrow" section) ----------
// M.und: null (above ground for upSeconds: it fights as usual), 'dig' (going down, digSeconds, still hittable), 'down'
// (underground, z.und set: shots pass over it, it moves × speedScale toward where it will come up: beside its target, or
// at range from it when emergeAtRange says so; never longer than downSeconds), 'rise' (under its spot: the "emerge" rule
// event runs its emergence attack, and it bursts out as that lands). An explosion or a heavy blow digs it out, stunned
// (mbUnearth). With "chain" it goes straight back down after a short time up, that many times in a row.
function mbBurrow(z, M, c, BU, dt) { const q = c.q;
  if (!M.und) { if (M.upT == null) M.upT = BU.up * .4; if (M.upT > 0 || !q) return null; M.und = 'dig'; M.undT = BU.dig; M.diveA = c.pa; sfx('swoosh', z.x, z.y, .6); return 0 }
  if (M.und == 'dig') { M.ma = M.diveA; const T = Math.max(.05, BU.dig), a = Math.min(.9, Math.max(.1, BU.da || .4)), u = 1 - Math.max(0, M.undT) / T, inAir = u < a;   // the dive: like into a pool, a quick jump forward and up, head first, then it slows as the ground takes it
    const sp = (inAir ? BU.dv * .88 / (a * T) : BU.dv * .12 / ((1 - a) * T)) / Math.max(1, M.D.sp);
    M.lift = inAir ? Math.sin(u / a * Math.PI) * (BU.dh || 40) : 0; M.dvU = u; M.dvA = a;
    if ((M.undT -= dt) > 0) { if (!inAir && !M.dvS) { M.dvS = 1; mbDiveSplash(z, M) } return sp } M.dvS = 0; M.lift = 0; M.dvU = 0; mbTrailAdd(z, M, BU, 1); M.und = 'down'; z.und = 1; M.undT = BU.down; MBST.burrow = (MBST.burrow || 0) + 1;
    M.undR = BU.rng == 'alternate' ? (M.undA = !M.undA) : BU.rng == 'sometimes' ? Math.random() < .5 : false; return 0 }
  if (M.und != 'down') return 0;
  M.undT -= dt; mbTrailAdd(z, M, BU, 0); if (!q) return 0; const want = M.undR ? BU.rd : BU.near, far = c.d > want + 16, near = M.undR && c.d < want - 60;
  if (M.undT > 0 && (far || near || (M.undR && !los(M.gp, q)))) { M.ma = near ? mbAng(c.ta + Math.PI) : c.pa; return BU.k }
  M.und = 'rise'; mbEvent(z, 'emerge', c); return 0 }
// the trail: a new piece of the ridge every few px it moves underground (first: the hole where it dived in)
// players walking on a burrower's ridge are slowed (v = × speed), less as the ridge fades; the strongest point under them counts
function mbTrailSlow() { for (const q of PL) { if (!alive(q)) continue; const x = q.x, y = q.y + 12; let k = 1;
    for (const p of MBTRAIL) { if (!(p.v < 1) || Math.abs(p.x - x) > 40 || Math.abs(p.y - y) > 40) continue; const r = p.r + 4; if ((p.x - x) * (p.x - x) + (p.y - y) * (p.y - y) > r * r) continue;
      const f = Math.min(1, (p.L - (MBCLK - p.t)) / (p.F || 1)), v = 1 - (1 - p.v) * Math.max(0, f); if (v < k) k = v }
    if (k < 1) mbFxAdd(q, 'slow', k, .25, 'trail') } }
function mbTrailAdd(z, M, BU, hole) { if (!(BU.tr > 0)) return; const x = mbGX(z), y = mbGY(z), L = M.trL;
  if (!hole && L && Math.hypot(x - L.x, y - L.y) < 9) return; const a = L && !hole ? Math.atan2(y - L.y, x - L.x) : M.fa;
  M.trL = { x, y }; MBTRAIL.push({ x, y, a, r: M.D.w * .28 * (BU.tw || 1) * (hole ? 1.5 : 1), t: MBCLK, L: BU.tr, F: BU.tf, v: BU.tsl == null ? .6 : BU.tsl, ind: mbIndoor(x, y), s: Math.random() * 9, h: hole ? 1 : 0 });
  if (MBTRAIL.length > 1500) MBTRAIL.splice(0, MBTRAIL.length - 1500) }
// the splash of earth as it dives in
function mbDiveSplash(z, M) { const x = mbGX(z), y = mbGY(z), ind = mbIndoor(x, y); sfx('hard', x, y, .8); shk = Math.max(shk, .1);
  for (let i = 0; i < 20; i++) { const a = M.fa + Math.PI + (Math.random() - .5) * 2.4, v = 50 + Math.random() * 140; pt.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .5 - 80, l: .55, c: ind ? (i % 2 ? '#8a8a90' : '#5a5a62') : (i % 2 ? '#6a4a30' : '#3e2a1a') }) } }
// it bursts out of the ground
function mbSurface(z, M) { M.trL = null; const BU = mbPas(M.D, 'burrow') || {}; M.und = null; z.und = 0; if (M.chL == null) M.chL = BU.chain | 0; if (M.chL > 0) { M.chL--; M.upT = BU.cup } else { M.chL = null; M.upT = BU.up }
  MBST.emerge = (MBST.emerge || 0) + 1; sfx('slam', z.x, z.y, .8); shk = Math.max(shk, .16); const gy = mbGY(z), ind = mbIndoor(z.x, gy);
  for (let i = 0; i < 22; i++) { const a = Math.random() * 6.283, v = 60 + Math.random() * 150; pt.push({ x: z.x, y: gy, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .5 - 90, l: .55, c: ind ? (i % 2 ? '#8a8a90' : '#5a5a62') : (i % 2 ? '#6a4a30' : '#3e2a1a') }) } }
// dug out by an explosion or a heavy blow: up at once, stunned
function mbUnearth(z, M, BU) { M.trL = null; M.und = null; z.und = 0; M.atk = null; M.seq = []; M.chL = null; M.upT = BU.up || 6; mbGo(z, 'stun', BU.stun || 2); MBST.unearth = (MBST.unearth || 0) + 1; sfx('slam', z.x, z.y, .9);
  if (typeof FT != 'undefined') FT.push({ x: z.x, y: z.y - M.D.h - 20, t: 'DUG OUT!', c: '#ffb02e', l: 1.2 }) }
// ---------- flight (a tier's "flight" section) ----------
// M.air: 'high' (above the camera: z.alt set, nothing can hit it, only its shadow shows; it flies straight over walls to a
// spot of open ground near its target), 'low' (down in view for lowSeconds: it fights as usual, drawn lowHeight up, and
// weak points that open in "air" are open), 'up' (taking off: the "takeoff" rule event may run one last attack),
// 'ground' (every "air" weak point popped: it crashed, stunned, then fights on foot for groundSeconds until its wings
// have grown back). Returns × its walking speed, or null (fight as usual).
const mbAirFree = (x, y, r) => x > 24 && y > 24 && x < WW - 24 && y < WH - 24 && !mbIndoor(x, y) && !wlAt(x, y).some(w => w[4] != 2 && x > w[0] - r && x < w[0] + w[2] + r && y > w[1] - r && y < w[1] + w[3] + r);
function mbAirSpot(z, q, FL) { const r = z.mbo.D.r + 6, a0 = Math.atan2(mbGY(z) - q.y, mbGX(z) - q.x); for (let k = 0; k < 24; k++) { const a = a0 + (Math.random() - .5) * (.6 + k * .3), d = FL.near * (.7 + k * .08), x = q.x + Math.cos(a) * d, y = q.y + 12 + Math.sin(a) * d * .8; if (mbAirFree(x, y, r)) return { x, y } } return { x: q.x, y: q.y + 12 } }
function mbWingsGrow(z, M) { for (const w of M.D.wp || []) if ((w.in || []).includes('air')) { const S = M.wp[w.id]; if (S && !S.s.length) S.s = mbWpNew(z, w, w.regrow || w.n || 1).s } }
function mbFlight(z, M, c, FL, dt) { const q = c.q, gx = mbGX(z), gy = mbGY(z);
  if (M.air == 'ground') { if (M.airT > 0) return null; mbWingsGrow(z, M); M.air = 'up'; mbEvent(z, 'takeoff', c); return 0 }
  if (M.air == 'low') { M.lift = (M.lift || 0) + (FL.low - (M.lift || 0)) * Math.min(1, dt * 6); if (M.airT > 0) return null; M.air = 'up'; mbEvent(z, 'takeoff', c); return 0 }
  if (M.air == 'up') { M.air = 'high'; M.airT = FL.hi; M.airP = null; z.alt = 200; sfx('swoosh', z.x, z.y, .7); MBST.takeoff = (MBST.takeoff || 0) + 1 }
  M.lift = Math.min(FL.top, (M.lift || 0) + FL.top * dt * 2.5); z.alt = 200; M.airT -= dt;
  if ((M.flapT = (M.flapT || 0) - dt) <= 0) { sfx('swoosh', z.x, z.y, .35); M.flapT = .7 }   // its wingbeats: heard while it is out of sight
  if (!q) return 0;
  if (!M.airP || Math.hypot(M.airP.qx - q.x, M.airP.qy - q.y) > FL.near) { M.airP = mbAirSpot(z, q, FL); M.airP.qx = q.x; M.airP.qy = q.y }   // where it will come down: open ground near its target
  const tx = M.airP.x, ty = M.airP.y, d = Math.hypot(tx - gx, ty - gy);
  if (d > 12) { M.ma = Math.atan2(ty - gy, tx - gx); return FL.hk * Math.min(1, d / 60 + .15) }
  if (M.airT <= 0 && mbAirFree(gx, gy, M.D.r)) { M.air = 'low'; z.alt = 0; M.airT = FL.lo; mbWingsGrow(z, M); sfx('swoosh', z.x, z.y, .8); MBST.descend = (MBST.descend || 0) + 1 }
  else if (M.airT <= -2) M.airP = null;   // no room here: another spot
  return 0 }
// its wings are gone: it crash-lands, stunned, then fights on foot until they have grown back
function mbCrash(z, M, sec) { const FL = mbPas(M.D, 'flight') || {}; M.air = 'ground'; M.airT = FL.gr || 4; z.alt = 0; M.lift = 0; mbGo(z, 'stun', sec); MBST.crashLand = (MBST.crashLand || 0) + 1; sfx('slam', z.x, z.y, .9); shk = Math.max(shk, .2);
  if (typeof FT != 'undefined') FT.push({ x: z.x, y: z.y - M.D.h - 20, t: 'GROUNDED!', c: '#ffb02e', l: 1.2 }); for (let i = 0; i < 16; i++) { const a = Math.random() * 6.283; pt.push({ x: z.x, y: z.y + M.D.fy, vx: Math.cos(a) * 110, vy: -Math.random() * 70, l: .5, c: i % 2 ? '#8a7a68' : '#5a4a5a' }) } }
// ---------- the sonic scream's daze on players (status effect "daze": slowed, shots scatter, the edges of their view blur; it fades) ----------
const mbDaze = p => { const e = p && p.fx && p.fx.find(f => f.k == 'daze'); return e ? { e, s: Math.min(1, e.t / (e.fd || 2)) } : null };
function mbDazeShots() { for (const b of bs) { if (b.mbS) continue; b.mbS = 1; const d = b.o && b.o.fx ? mbDaze(b.o) : null; if (!d || !(d.e.spr > 0)) continue; const a = (Math.random() - .5) * 2 * d.e.spr * Math.PI / 180 * d.s, c = Math.cos(a), s = Math.sin(a), vx = b.vx; b.vx = vx * c - b.vy * s; b.vy = vx * s + b.vy * c } }
function mbDazeSnd() { try { const c = AU && AU.c; if (!c || !AU.m) return; const t = c.currentTime, g = AU.m.gain, v = g.value || .9; g.cancelScheduledValues(t); g.setValueAtTime(v * .3, t); g.linearRampToValueAtTime(.9, t + 3);   // everything muffled, coming back
    const o = c.createOscillator(), og = c.createGain(); o.type = 'sine'; o.frequency.value = 3400; og.gain.setValueAtTime(.05, t); og.gain.exponentialRampToValueAtTime(.0005, t + 2.6); o.connect(og); og.connect(c.destination); o.start(t); o.stop(t + 2.7) } catch (e) {} }   // and a ringing
// ---------- stays behind the horde (a tier's "screen" section) ----------
// With at least minZombies ordinary zombies within radius of it, it heads for a spot behindDistance px behind their middle,
// seen from its target, so the horde stays between them. Fewer, or its target nearer than closeDistance: null (as usual).
function mbScreen(z, M, c, SC, dt) { const q = c.q; if (!q || c.d < SC.close) return null; const gx = mbGX(z), gy = mbGY(z); let n = 0, sx = 0, sy = 0;
  for (const w of zs) if (w !== z && w.hp > 0 && !w.mbo && !ZT[w.t].boss && !ZT[w.t].sv && !ZT[w.t].gh && Math.hypot(w.x - gx, w.y - gy) < SC.R) { n++; sx += w.x; sy += w.y }
  if (n < SC.min) return null; sx /= n; sy /= n; const dx = sx - q.x, dy = sy - q.y, L = Math.hypot(dx, dy) || 1, tx = sx + dx / L * SC.bk, ty = sy + dy / L * SC.bk;
  M.scr = { x: tx, y: ty }; if (Math.hypot(tx - gx, ty - gy) < 20) return 0; M.ma = Math.atan2(ty - gy, tx - gx); return 1 }
// ---------- gets the jump on its target (a tier's "ambush" section) ----------
// The point it heads for: behind its target's aim by "flankDistance" (on a wall: the spot on the edge nearest that point).
const mbAmbP = (q, AM) => ({ x: q.x - Math.cos(q.a || 0) * AM.fd, y: q.y + 12 - Math.sin(q.a || 0) * AM.fd });
// on the ground: while its target aims near it, it veers off the line of fire (keeping one side for a while); when the
// target looks away (more than "degrees" off it) it darts in at × sprintScale. Returns × its walking speed.
function mbAmbush(z, M, c, AM, dt) { const off = AM.deg * Math.PI / 180, seen = c.lk < off;
  if (c.d < (M.D.hold ?? 36)) return 0;
  if (seen && c.d > AM.close && los(M.gp, c.q)) { if (!M.ams || (M.amT -= dt) <= 0) { M.ams = Math.random() < .5 ? 1 : -1; M.amT = 1.2 + Math.random() * 1.5 } M.ma = mbAng(c.pa + M.ams * AM.veer * (1 - c.lk / off)) }
  return seen ? 1 : AM.spr }
// keeps its distance: backs away (facing its target) when it is too near, holds between near and far, walks in beyond
// far or when it can't see its target. If a wall stops it backing off it sidesteps along it for a moment. null = walk in as usual.
function mbKeepAway(z, M, c, KA, dt) {
  if (KA.wo && c.q && mbIndoor(c.q.x, c.q.y) && !mbIndoor(mbGX(z), mbGY(z))) { M.kas = 0; return 0 }   // too big for doorways: it waits outside (its brood goes in)
  if (c.d > KA.far || !los(M.gp, c.q)) { M.kas = 0; return null }   // too far, or a wall in the way: it comes round to find a shot
  if (c.d >= KA.near) { M.kas = 0; return 0 }
  const gx = mbGX(z), gy = mbGY(z), L = M.kal; M.kal = { x: gx, y: gy };
  const stuck = L && Math.hypot(gx - L.x, gy - L.y) < M.D.sp * KA.bk * dt * .25;
  if (M.kaT > 0) { M.kaT -= dt; if (stuck && (M.kas = (M.kas || 0) + dt) > .25) { M.kaS = -M.kaS; M.kas = 0 } M.ma = mbAng(c.ta + Math.PI + M.kaS * 1.3); return KA.bk }   // a corner: it turns the other way
  if (stuck) { if ((M.kas = (M.kas || 0) + dt) > .25) { M.kaT = .9; M.kaS = M.kaS || (Math.random() < .5 ? 1 : -1); M.kas = 0 } } else M.kas = 0;   // keeps the side it chose
  M.ma = mbAng(c.ta + Math.PI); return KA.bk }
// relentless pursuit: × its walking speed. It builds up while its target stays far, and drops twice as fast when it is close
function mbChase(M, c, dt) { const C = mbPas(M.D, 'pursuit'); if (!C) { M.ck = 1; return 1 } const u = Math.max(0, Math.min(1, (c.d - C.from) / Math.max(1, C.to - C.from))), tg = 1 + (C.max - 1) * u, r = (C.max - 1) / Math.max(.1, C.ramp) * dt;
  M.ck = M.ck || 1; M.ck = tg > M.ck ? Math.min(tg, M.ck + r) : Math.max(tg, M.ck - 2 * r); return M.ck }
// armour overheating: after an ability that spends energy its armour opens for a while (bright vents; armour × heat.ak)
function mbHeat(z, M) { const H = mbPas(M.D, 'overheat'); if (!H) return; M.vt = H.t; sfx('hiss', z.x, z.y, .8) }
// guard bounce: a bullet on its raised guard flies back at the shooter (hits the first player in its way)
// a straight shot (on MBRC): from (x, y) at angle a, speed spd, for T seconds. o: { dmg, src, rad (catch radius), look
// ('web'), fx / fv / ft (a status effect put on the player it hits: kind, value, seconds), sg (web: struggle) }
function mbShot(x, y, a, spd, T, o) { if (MBRC.length >= MBWG.rc) MBRC.shift(); const r = Object.assign({ x, y, x0: x, y0: y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, l: T, dmg: 0 }, o); MBRC.push(r); return r }
function mbRicochet(z, H, B) { if (MBRC.length >= MBWG.rc) return; const a = Math.atan2(-H.vy, -H.vx) + (Math.random() - .5) * .25;
  MBRC.push({ x: H.x, y: H.y, vx: Math.cos(a) * B.spd, vy: Math.sin(a) * B.spd, l: 1.1, dmg: B.dmg, src: z }); MBST.bounce++; sfx('clank', z.x, z.y, .5, .15);
  for (let i = 0; i < 4; i++) pt.push({ x: H.x, y: H.y, vx: (Math.random() - .5) * 160, vy: (Math.random() - .5) * 160, l: .2, c: '#9fd8ff' }) }
function mbHurt(z, d, kx, ky, h0) {
  const M = z.mbo, D = M.D; if (M.st == 'dying' || M.hide) return;
  if (M.air && z.alt > 4) return;   // flying high: out of reach
  if (M.und == 'down' || M.und == 'rise') { const BU = mbPas(D, 'burrow') || {}; if (MBDK == 'boom' || Math.hypot(kx || 0, ky || 0) >= (BU.kb || 1e9)) mbUnearth(z, M, BU); else return }   // underground: only an explosion or a heavy blow reaches it, and digs it out
  if (M.ceil) { if (MBDK == 'boom' || z.brn > 0) mbCeilOff(z, M, 1); else return }   // on the ceiling: shots can't reach it; an explosion or fire knocks it down (and still hurts)
  let raw = +d || 0; if (z.fx) raw *= mbFxK(z, 'res');
  const H = MBHIT, fx = Math.cos(M.fa), fy = Math.sin(M.fa), vx = H ? H.vx : kx || 0, vy = H ? H.vy : ky || 0, vl = Math.hypot(vx, vy);
  const front = vl > 0 && (vx * fx + vy * fy) / vl < -.35;
  let wp = null, wk = -1; if (H && D.wp) for (const w of D.wp) if (mbWpOpen(M, w)) { wk = mbWpHit(z, w, H); if (wk >= 0) { wp = w; break } }
  let dmg;
  if (wp) {
    dmg = raw * (wp.mult ?? 1); const sp = M.wp[wp.id].s[wk], p = mbWpPos(z, wp, wk); sp.fl = .18; MBST.wp++;
    for (let i = 0; i < 5; i++) pt.push({ x: p.x, y: p.y, vx: (Math.random() - .5) * 120, vy: -60 - Math.random() * 60, l: .3, c: i % 2 ? '#ffd84a' : '#ff6a3a' });
    sp.hp -= raw * (1 - (wp.armor || 0)); if (sp.hp <= 0) dmg += mbWpPop(z, wp, wk);
  } else {
    const G = front && M.grd, ar = mbArmor(M); dmg = raw * (1 - ar); if (G) dmg *= G.dmgK;
    const K = mbPas(D, 'kinetic'); if (K && M.st != 'dying') M.en = Math.min(K.full, (M.en || 0) + (raw - dmg) * K.gain * (M.grd && M.grd.chg != null ? M.grd.chg : 1));   // kinetic energy: what its armour stopped
    if (G && H && Math.random() < ((mbPas(D, 'bounce') || {}).p || 0)) mbRicochet(z, H, mbPas(D, 'bounce'));
    if (mbStgOK(M)) { let s = raw * mbStgGun(); if (G) s *= G.stgK; M.stg += s }
    if (ar > .5) sfx('clank', z.x, z.y, .3, .07);
  }
  M.hitT = MBCLK; M.rd += raw; if (front) M.fd += raw; M.thr[(P && P.pi) || 0] = (M.thr[(P && P.pi) || 0] || 0) + raw;
  M.fl = Math.max(M.fl, wp ? .14 : .06); MBST.dmg += dmg; MBST.raw += raw; if (M.D.rgm && dmg > 0) mbRageAdd(z, M, dmg / Math.max(1, z.mh) * 100 * M.D.rgm.dmg);
  h0(z, dmg, kx, ky);
  if (z.hp <= 0) mbDie(z);
}
let MBH0 = null;   // hurt as it was before mini-bosses (the kill, scrap and drops of every zombie)
{ const b0 = boom; boom = function () { const k = MBDK; MBDK = 'boom'; try { return b0.apply(this, arguments) } finally { MBDK = k } }; boom.base = b0 }   // explosions knock a ceiling runner down
{ const h0 = MBH0 = hurt; hurt = function (z, d, kx, ky) { if (z && z.mbo && z.hp > 0) return mbHurt(z, d, kx, ky, h0); if (!z || !z.fx) { const was = z && z.hp > 0, r = h0.apply(this, arguments); if (was && z.hp <= 0) mbKilled(z); return r }
  const was = z.hp > 0, r = h0.call(this, z, (+d || 0) * mbFxK(z, 'res'), kx, ky); if (was && z.hp <= 0) mbKilled(z); return r }; hurt.base = h0 }   // ordinary zombies: a boss's resist on them; kills kept for revive
// an ordinary zombie just died: kept a few seconds for a boss that can raise the dead (never one already raised)
function mbKilled(w) { const T = ZT[w.t]; if (!T || T.boss || T.sv || T.gh || w.mbr || w.mbo) return; MBKILL.push({ t: MBCLK, x: w.x, y: w.y, k: w.t, u: 0 }); if (MBKILL.length > 60) MBKILL.shift() }
const mbRevN = z => MBREV.reduce((n, w) => n + (w.mbr === z && w.hp > 0 ? 1 : 0), 0);
function mbRevPick(z, A) { const gx = mbGX(z), gy = mbGY(z); return MBKILL.filter(k => !k.u && MBCLK - k.t <= A.win && Math.hypot(k.x - gx, k.y - gy) <= A.rad) }
// a raised zombie crumbles (no scrap, no kill)
function mbCrumble(w) { if (!(w.hp > 0)) return; w.hp = 0; for (let j = 0; j < 10; j++) pt.push({ x: w.x, y: w.y - 6, vx: (Math.random() - .5) * 70, vy: -20 - Math.random() * 50, l: .55, c: j % 2 ? '#6a5a7a' : '#b48aff' }) }
// the boss is gone: everything it gave the zombies goes with it (buffs, flank orders, the dead it raised)
function mbOvlEnd(z) { for (const w of zs) { if (w.mbk && w.mbk.z === z) w.mbk = null; if (w.mbc && w.mbc.z === z) mbChampEnd(w); if (w.fx && w.fx.some(f => f.s === z)) { w.fx = w.fx.filter(f => f.s !== z); if (!w.fx.length) w.fx = null } if (w.mbov === z) w.mbov = null; if (w.mbf && w.mbf.z === z) w.mbf = null; if (w.mbr === z) mbCrumble(w) } }
// a strengthened Brute or a champion knocks the player it hits back (game/update.js calls this)
function mbZKnock(z) { const kb = Math.max(z.mbk ? z.mbk.kb || 0 : 0, z.mbc ? z.mbc.kb || 0 : 0); if (!(kb > 0)) return; const a = Math.atan2(P.y - z.y, P.x - z.x); mbPush(P, Math.cos(a) * kb, Math.sin(a) * kb) }
// a strengthened Spitter fires a fan; a strengthened Exploder's blast is wider
if (typeof spit == 'function') { const s0 = spit; spit = function (z) { const n0 = ep.length, r = s0.apply(this, arguments), n = z && z.mbk ? z.mbk.sp | 0 : 1;
  if (n > 1 && ep.length > n0) { const b = ep[ep.length - 1]; for (let i = 1; i < n; i++) { const a = (Math.ceil(i / 2) * (i % 2 ? 1 : -1)) * .26, c = Math.cos(a), s = Math.sin(a); ep.push(Object.assign({}, b, { vx: b.vx * c - b.vy * s, vy: b.vx * s + b.vy * c })) } } return r }; spit.base = s0 }
if (typeof zBlow == 'function') { const b0 = zBlow; zBlow = function (z) { const k = z && z.mbk ? z.mbk.ex || 1 : 1; if (k == 1) return b0.apply(this, arguments); const r0 = ZX.rad; ZX.rad = r0 * k; try { return b0.apply(this, arguments) } finally { ZX.rad = r0 } }; zBlow.base = b0 }
// a zombie sent to flank (w.mbf): heads for its point beside its target, then charges as usual
function mbFlankA(w, a, dt) { const F = w.mbf; if (!F || !F.q || !alive(F.q) || (F.t -= dt) <= 0) { w.mbf = null; return a } const q = F.q, px = q.x + Math.cos(F.a + F.s * Math.PI / 2) * F.d + Math.cos(F.a) * F.d * .35, py = q.y + Math.sin(F.a + F.s * Math.PI / 2) * F.d + Math.sin(F.a) * F.d * .35;
  if (Math.hypot(px - w.x, py - w.y) < 40) { w.mbf = null; return a } return Math.atan2(py - w.y, px - w.x) }
{ const u0 = zUnst; zUnst = function (z, T, a, m, dt) { if (z.mbf) a = mbFlankA(z, a, dt); return u0.call(this, z, T, a, m, dt) } }
// numbers for tests and the measuring tool: damage dealt (after armour), raw damage, weak-point hits, staggers, hits on players
const MBST = { dmg: 0, raw: 0, wp: 0, pops: 0, stag: 0, hitP: 0, crash: 0, bounce: 0, toss: 0, rel: 0 };

// ---------- thrown things and hazard zones (shared by every boss; both lists are capped) ----------
// the last free point on the way from (x0, y0) to (x1, y1): a thrown thing stops at the first solid wall (low walls,
// type 2, are flown over)
function mbClip(x0, y0, x1, y1) {
  const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, d / 8 | 0); let px = x0, py = y0;
  for (let i = 1; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (wlAt(x, y).some(w => w[4] != 2 && x > w[0] && x < w[0] + w[2] && y > w[1] && y < w[1] + w[3])) return { x: px, y: py, cut: 1 }; px = x; py = y }
  return { x: x1, y: y1, cut: 0 };
}
// something lobbed from (x0, y0) to land at (x1, y1) after T seconds: o = { r impact radius, dmg, zd, big (drawn size),
// fn fragments, fr / fd / fzd their radius and damage, fs how far they scatter, q the player it was thrown at }
// a thrown ordinary zombie (a throw with ammo "zombie"): it flies with the throw (lifted, not walking) and lands alive
function mbFlyZ(p) { const w = p.zz; if (!w) return; if (w.hp <= 0 || !zs.includes(w)) { p.zz = null; return } const u = Math.min(1, p.t / p.T), d = Math.hypot(p.x1 - p.gx, p.y1 - p.gy);
  w.x = p.gx + (p.x1 - p.gx) * u; w.y = p.gy + (p.y1 - p.gy) * u; w.alt = Math.max(5, Math.sin(u * Math.PI) * Math.min(120, 30 + d * .25) + (1 - u) * p.h0); w.kx = w.ky = 0 }
// o.wait: seconds before it is let go (a barrage: shots one after another); o.B: the outline of where it lands (made if absent)
function mbThrow(x0, y0, x1, y1, T, o) { if (MBPJ.length >= MBWG.pj) return null; const p = Object.assign({ x0, y0, x1, y1, t: 0, T: Math.max(.2, T) }, o); if (p.wait > 0) p.t = -p.wait; if (!p.B) p.B = mbBlob(9); MBPJ.push(p); return p }
// an air burst: the shot splits in the air (at share p.air of its flight) into p.fn smaller ones that land round its target
function mbBurst(p) { const u = Math.min(1, p.t / p.T), d = Math.hypot(p.x1 - p.x0, p.y1 - p.y0), x = p.x0 + (p.x1 - p.x0) * u, y = p.y0 + (p.y1 - p.y0) * u, h = Math.sin(u * Math.PI) * Math.min(120, 30 + d * .25) + (p.h0 || 0) * (1 - u);
  sfx('splat', x, y, .7); for (let i = 0; i < 8; i++) pt.push({ x, y: y - h, vx: (Math.random() - .5) * 120, vy: (Math.random() - .5) * 120, l: .3, c: p.look == 'acid' ? '#a8f05a' : '#958b7a' });
  const a0 = Math.random() * 6.283; for (let i = 0; i < p.fn; i++) { const a = a0 + i / p.fn * 6.283 + (Math.random() - .5) * .5, rr = p.fs * (.45 + .55 * Math.random()), e = mbClip(p.x1, p.y1, p.x1 + Math.cos(a) * rr, p.y1 + Math.sin(a) * rr * .8);
    mbThrow(x, y, e.x, e.y, Math.max(.35, p.T * (1 - u) * .9), { r: p.fr, dmg: p.fd, zd: p.fzd, big: .6, fn: 0, q: p.q, src: p.src, look: p.look, h0: h, flat: 1, pr: p.pr * .7, pt: p.pt, pv: p.pv, pz: p.pz, pfx: p.pfx, mark: p.mark }) } }
function mbLand(p) {
  const g = { x: p.x1, y: p.y1 }, zz = p.zz; if (zz) { zz.x = p.x1; zz.y = p.y1; zz.alt = 0; zz.mbt = null; zz.spm = p.spm; p.zz = null } const web = p.look == 'web'; if (web) sfx('splat', p.x1, p.y1, .7); else { sfx(p.fn > 0 || p.big > 1 ? 'slam' : 'hard', p.x1, p.y1, .8); shk = Math.max(shk, p.big > 1 ? .18 : .1) }
  for (const q of PL) if (p.dmg > 0 && alive(q) && mbInBlob(p.x1, p.y1, p.r, p.B, q.x, q.y, 8, 1) && los(g, q)) mbHitP(p.src || null, q, p.dmg);
  for (const w of zs) { if (!(p.zd > 0)) break; if (w === zz || w.hp <= 0 || ZT[w.t].boss || ZT[w.t].sv || w.alt > 4 || (p.look == 'acid' && !mbAcidOK(w))) continue; if (mbInBlob(p.x1, p.y1, p.r, p.B, w.x, w.y, ZT[w.t].r, 1) && los(g, w)) { const a = Math.atan2(w.y - p.y1, w.x - p.x1); mbHitZ({ tg: p.q }, w, p.zd, Math.cos(a) * 300, Math.sin(a) * 300) } }
  for (let i = 0; i < 12; i++) { const a = Math.random() * 6.283, v = 40 + Math.random() * 110; pt.push({ x: p.x1, y: p.y1, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .6 - 50, l: .45, c: web ? (i % 2 ? '#e8e8f0' : '#a8a8b8') : i % 2 ? '#7d7466' : '#a59a86' }) }
  if (p.pr > 0) { const fx = p.pfx || 'acid'; mbZone(p.x1, p.y1, p.pr, p.pt, fx, p.pv, { zd: fx == 'acid' ? p.pz : 0, B: p.pr == p.r ? p.B : mbBlob(10), look: p.look }); if (!web) for (let i = 0; i < 10; i++) pt.push({ x: p.x1, y: p.y1, vx: (Math.random() - .5) * 150, vy: -30 - Math.random() * 60, l: .4, c: i % 2 ? '#8fd84a' : '#c8f07a' }) }   // an acid shot leaves a pool, a web ball a sticky patch
  if (p.fn > 0 && !p.air) { const a0 = Math.random() * 6.283; for (let i = 0; i < p.fn; i++) { const a = a0 + i / p.fn * 6.283 + (Math.random() - .5) * .5, e = mbClip(p.x1, p.y1, p.x1 + Math.cos(a) * p.fs, p.y1 + Math.sin(a) * p.fs * .8);
    mbThrow(p.x1, p.y1, e.x, e.y, .45 + Math.random() * .15, { r: p.fr, dmg: p.fd, zd: p.fzd, big: .6, fn: 0, q: p.q, src: p.src, look: p.look, pr: p.pr * .7, pt: p.pt, pv: p.pv, pz: p.pz, pfx: p.pfx, mark: p.mark }) } }
}
// a zone on the ground for T seconds: players standing in it get the status effect fx (slow: × speed; acid / toxic: damage a second)
// o: { zd (damage a second to ordinary zombies standing in it; acid-immune types are spared, MBG.acidImmune), gas (a
// cloud that hides the boss o.src while it stands inside: mbHid), src }
function mbZone(x, y, r, T, fx, v, o) { if (MBHZ.length >= MBWG.hz) MBHZ.shift(); const h = Object.assign({ x, y, r, t: T, T, fx, v, B: mbBlob(10) }, o || {}); MBHZ.push(h); return h }
// can mini-boss acid and gas hurt this zombie? (bosses never; the types in MBG.acidImmune and anything that flies, never)
const mbAcidOK = w => !ZT[w.t].boss && !ZT[w.t].sv && !ZT[w.t].fly && !(+MBG.acidImmune[w.t]) && !(w.alt > 4);
// is this boss hidden in its own gas cloud? (it is not drawn and its bar is hidden; bullets still hit it)
function mbHid(z) { const gx = mbGX(z), gy = mbGY(z); return MBHZ.some(h => h.gas && h.src === z && h.t > .4 && Math.hypot(gx - h.x, (gy - h.y) / .75) < h.r * .75) }
// time passing for both (called once a frame while a run is playing, miniboss/encounters.js)
function mbWorldTick(dt) {
  if (MBTRAIL.length && MBCLK - MBTRAIL[0].t > MBTRAIL[0].L) MBTRAIL = MBTRAIL.filter(p => MBCLK - p.t < p.L);   // old ridge fades away
  if (MBTRAIL.length) mbTrailSlow();
  if (MBREV.length) { for (const w of MBREV) if (w.hp > 0 && (w.rvT -= dt) <= 0) mbCrumble(w); MBREV = MBREV.filter(w => w.hp > 0 && zs.includes(w)) }
  if (MBPJ.length) { const L = MBPJ; MBPJ = []; const keep = []; for (const p of L) { p.t += dt; if (p.t >= p.T) mbLand(p); else if (p.air && p.fn > 0 && p.t >= p.T * p.air) mbBurst(p); else { if (p.t >= 0) mbFlyZ(p); if (p.t >= 0 && p.t - dt < 0 && p.snd) sfx(p.snd, p.x0, p.y0, .4); keep.push(p) } } MBPJ = keep.concat(MBPJ) }
  if (MBRC.length) { for (const r of MBRC) { for (let k = 0; k < 2 && r.l > 0; k++) { r.x += r.vx * dt / 2; r.y += r.vy * dt / 2; if (wlAt(r.x, r.y).some(w => w[4] != 2 && r.x > w[0] && r.x < w[0] + w[2] && r.y > w[1] && r.y < w[1] + w[3])) r.l = 0 } r.l -= dt;
      if (r.l > 0) for (const q of PL) if (alive(q) && Math.hypot(q.x - r.x, q.y - 8 - r.y) < (r.rad || 13)) { if (r.dmg > 0) mbHitP(r.src || null, q, r.dmg); if (r.fx == 'web') mbWeb(q, r); else if (r.fx) mbFxAdd(q, r.fx, r.fv, r.ft, r.src || 'shot'); r.l = 0; break } } MBRC = MBRC.filter(r => r.l > 0) }
  if (MBHZ.length) { for (const h of MBHZ) { h.t -= dt; for (const q of PL) if (alive(q) && mbInBlob(h.x, h.y, h.r, h.gas ? null : h.B, q.x, q.y + 12)) mbFxAdd(q, h.fx, h.v, .35, 'hz');
      if (h.zd > 0) for (const w of zs) if (w.hp > 0 && mbAcidOK(w) && mbInBlob(h.x, h.y, h.r, h.gas ? null : h.B, w.x, w.y)) mbFxAdd(w, h.fx == 'slow' ? 'acid' : h.fx, h.zd * (+MBG.zdmg || 0), .35, 'hz') }
    if (MBHZ.some(h => h.t <= 0)) MBHZ = MBHZ.filter(h => h.t > 0) }
}

// ---------- death ----------
function mbDie(z) {
  const M = z.mbo; if (!M || M.st == 'dying') return; if (M.grb) mbGrabFree(z, M, 'dead'); M.st = 'dying'; mbOvlEnd(z);
  mbHook(z, 'onDie');
  mbHoldFree(z, M); MBDEAD.push({ x: z.x, y: z.y, fa: M.fa, lk: M.lk, D: M.D, t0: MBCLK, a: M.a, i: M.i, o: M.artO }); if (MBDEAD.length > 6) MBDEAD.shift();
  sfx('slam', z.x, z.y, .8); shk = Math.max(shk, .25);
}

// ---------- status effects (any zombie, boss or player) ----------
// o.fx: [{ k, v, t, s }] (kind, value, seconds left, source). Kinds: acid / toxic (damage a second), slow (× movement),
// resist (× damage taken), heal (health a second), web (held still: × movement, 0), rage (× movement and × attack speed: read by archetypes), dis
// (disoriented: a flag archetypes and players' aim can read), grab (grab immunity: a flag). A tier's imm: [kinds] it
// ignores; ordinary zombie types can list theirs in MBFXIMM[type]. At most MBFXG.max effects each; one per kind and source.
const MBFXG = { max: 6, tick: .5 };
const MBFXIMM = {};
function mbFxAdd(o, k, v, t, s) {
  if (!o || !(t > 0)) return false; const T = o.t != null && ZT[o.t];
  if ((T && T.imm && T.imm.includes(k)) || (T && MBFXIMM[o.t] && MBFXIMM[o.t].includes(k))) return false;
  const L = o.fx || (o.fx = []), e = L.find(f => f.k == k && f.s === s);
  if (e) { e.v = v; e.t = Math.max(e.t, t); return true }
  if (L.length >= MBFXG.max) L.shift(); L.push({ k, v, t, s, a: 0 }); return true;
}
// ordinary zombies (and bosses): game/update.js calls this for any zombie with effects; returns its movement factor
function mbFxZ(z, dt) { mbFxTick(z, dt, 0); if (z.mbk && !(z.fx && z.fx.some(f => f.s === z.mbk.z))) z.mbk = null; if (!z.fx) return 1;
  const K = z.mbk && z.mbk.lg; if (K && !z.mbo) { if ((z.lgT = (z.lgT || 0) - dt) <= 0) { const q = (typeof MPn != 'undefined' && MPn && z.tg) || P, d = Math.hypot(q.x - z.x, q.y - z.y);   // frenzy: it leaps the last few steps
    if (alive(q) && d < K.rng && d > 18) { const a = Math.atan2(q.y - z.y, q.x - z.x); z.kx += Math.cos(a) * K.d * 9; z.ky += Math.sin(a) * K.d * 9; z.lgT = K.cd; MBST.lunge = (MBST.lunge || 0) + 1 } } } const ka = mbFxK(z, 'atk'); if (ka > 1 && !z.mbo) { if (z.cd != null) z.cd -= dt * (ka - 1); if (z.sw != null) z.sw -= dt * (ka - 1) } return mbFxK(z, 'move') }   // rage: ordinary zombies' attack timers run faster too
const mbFxHas = (o, k) => !!(o && o.fx && o.fx.some(f => f.k == k));
// the combined factor of one kind: 'move' (slow, rage), 'res' (resist), 'atk' (rage)
function mbFxK(o, w) { let k = 1; if (!o.fx) return 1; for (const f of o.fx) { if (w == 'move' && f.k == 'daze') k *= 1 - (1 - f.v) * Math.min(1, f.t / (f.fd || 2)); else if (w == 'move' && (f.k == 'slow' || f.k == 'web' || f.k == 'grab' || ((f.k == 'rage' || f.k == 'sprint') && !o.fx.some(g => g.k == 'rush')) || f.k == 'rush')) k *= f.v; else if (w == 'res' && f.k == 'resist') k *= f.v; else if (w == 'atk' && f.k == 'rage') k *= f.v } return k }
// time passing: damage and healing every MBFXG.tick seconds; isP: a player (damage through arm, downs as usual)
function mbFxTick(o, dt, isP) {
  const L = o.fx; if (!L || !L.length) return;
  for (const f of L) { f.t -= dt; f.a += dt; while (f.a >= MBFXG.tick) { f.a -= MBFXG.tick; const n = f.v * MBFXG.tick;
    if (f.k == 'acid' || f.k == 'toxic') { if (isP) { if (alive(o)) { const P0 = P; P = o; P.hp -= arm(n); if (P.hp <= 0 && ded()) pend = 1; P = P0 } } else if (o.hp > 0) hurt(o, n, 0, 0) }
    else if (f.k == 'heal' && o.hp > 0) { if (isP) o.hp = Math.min(o.mx, o.hp + n); else o.hp = Math.min(o.mh || o.m0 || o.hp + n, o.hp + n) } } }
  o.fx = L.filter(f => f.t > 0); if (!o.fx.length) o.fx = null;
}
// a player caught by a web strand (r: the shot): held still for r.ft seconds (status effect "web"); struggling frees sooner
function mbWeb(q, r) { if (!mbFxAdd(q, r.fx, r.fv, r.ft, r.src || 'web')) return; const e = q.fx.find(f => f.k == r.fx && f.s === (r.src || 'web')); if (e) e.sg = r.sg || 0;
  MBST.web = (MBST.web || 0) + 1; sfx('splat', q.x, q.y, .8); if (typeof FT != 'undefined') FT.push({ x: q.x, y: q.y - 34, t: 'WEBBED! MOVE TO BREAK FREE', c: '#e8e8f0', l: 1.4 });
  for (let i = 0; i < 10; i++) { const a = Math.random() * 6.283; pt.push({ x: q.x, y: q.y - 8, vx: Math.cos(a) * 70, vy: Math.sin(a) * 50, l: .35, c: i % 2 ? '#f0f0f8' : '#b8b8c8' }) } }
// a webbed player struggling (pushing to move; inp below records it): every second shakes off sg extra seconds of web
function mbWebTick(p, dt) { if (!p.fx || !p.mbPush) return; for (const f of p.fx) if (f.k == 'web' && f.sg > 0) f.t -= dt * f.sg }
// players: slowing effects scale their movement input (one player's effects never touch another's)
{ const i0 = inp; inp = function (p) { const r = i0.apply(this, arguments);
  if (p && p.mbG && r) { const f = !!r.fire, m = Math.abs(r.mx) + Math.abs(r.my) > 10; if (f && !p.mbGf) p.mbG.n++; if (m && !p.mbGm) p.mbG.n++; p.mbGf = f; p.mbGm = m; r.fire = false; r.mx = 0; r.my = 0; return r }   // grabbed: each press of fire or a direction counts toward breaking free; nothing else
  if (p && p.fx && r) { p.mbPush = Math.abs(r.mx) + Math.abs(r.my) > 10; const k = mbFxK(p, 'move'); if (k != 1) { r.mx *= k; r.my *= k } } return r }; inp.base = i0 }
// players: a shake of their own view only (q.mbShk, seconds; split screen shakes just that player's part)
{ const c0 = camT; camT = function (p) { const t = c0.apply(this, arguments); if (p && p.mbShk > 0 && t) { const k = Math.min(1, p.mbShk) * 10; return { x: t.x + (Math.random() - .5) * k, y: t.y + (Math.random() - .5) * k } } return t }; camT.base = c0 }

// ---------- developer controls (Test Room panel; they only touch the boss given) ----------
function mbForce(z, what) {
  const M = z && z.mbo; if (!M || M.st == 'dying') return false;
  if (what == 'stagger') { if (M.D.noStg) return false; M.stg = mbStgMax(z) + 1; return true }
  if (what == 'kneel') return mbGo(z, 'stagger');
  const first = kind => Object.keys(M.D.atk).find(k => M.D.atk[k].k == kind);
  if (what.slice(0, 4) == 'use:') { M.seq = []; return mbAttack(z, what.slice(4)) }       // one named ability, whatever its cooldown
  if (what == 'attack') { const k = first('melee') || Object.keys(M.D.atk)[0]; M.seq = []; return k ? mbAttack(z, k) : false }
  if (what == 'quake') { const k = first('shockwave'); M.seq = []; return k ? mbAttack(z, k) : false }
  if (what == 'guard') { const k = first('guard'); M.seq = []; return k ? mbAttack(z, k) : false }
  if (what == 'recover') return mbGo(z, 'rec', .8);
  if (what == 'stun') return mbGo(z, 'stun', 2);
  if (what == 'expose') { M.wpF = M.wpF ? 0 : 1; return true }
  if (what == 'breakwp') { let d = 0; for (const w of M.D.wp || []) while (M.wp[w.id].s.length) d += mbWpPop(z, w, 0); if (d > 0) MBH0(z, d, 0, 0); if (z.hp <= 0) mbDie(z); return true }
  if (what == 'rage') return mbFxAdd(z, 'rage', 1.4, 6, 'dev');
  if (what == 'regen') return mbFxAdd(z, 'heal', z.mh * .05, 5, 'dev');
  return false;
}
