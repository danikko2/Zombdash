//# miniboss/abilities.js — Mini-boss framework: the ability library (MBAB)
// An ability is one thing a boss can do: a melee swing, a shockwave, raising its guard… Each kind is written once here
// and any boss can use it, as many times as it likes under different names with different numbers (a quick jab and a
// slow wide sweep are both "melee"). A boss's abilities are data: tier.atk = { name: { k: kind, …numbers } }.
// Every use runs the same cycle in the state machine (miniboss/core.js): wind-up → the ability → recovery, then its
// cooldown. When a boss uses which ability is decided by its behaviour rules (miniboss/rules.js).
//
// A kind: { label, doc, P: [its own fields, see "field tables" in miniboss/defs.js], ws (sound as the wind-up starts),
//   reach(A) (how far it reaches, px, for "within reach" rules; absent = it has none),
//   start(z, M, A, c) → true when it is over at once, tick(z, M, A, dt, c) → true when it is over, end(z, M, A),
//   check(A) → a problem in plain words, or nothing (limits that depend on more than one field) }
// start/tick may set M.ma (heading) and M.mk (speed ×) to move the boss this frame. The telegraph of a kind is drawn by
// miniboss/draw.js (MBKD) from the same numbers, so what players see is what hits. Walls block every hit.
// New official mechanics (charge, leap, projectile volley, summon…) are added here as new kinds, with their archetype.

// fields every ability has
const MBABC = [
  mbN('windup', 'wind', .5, 0, 5, 'Wind-up: seconds of warning before it happens', { st: .05 }),
  mbN('recovery', 'rec', .5, 0, 5, 'Recovery: seconds it stands still afterwards', { st: .05 }),
  mbN('cooldown', 'cd', 2, 0, 120, 'Cooldown: seconds before it can use this again', { st: .1 }),
  { j: 'group', k: 'grp', d: '', t: 'text', doc: 'Shared cooldown group: abilities with the same group name wait for each other' },
  mbN('groupCooldown', 'gcd', 0, 0, 120, 'Shared cooldown: seconds every ability in its group waits after this one', { st: .1 }),
  mbN('windupJitter', 'wj', 0, 0, .8, 'Unpredictable timing: the wind-up is up to this share shorter or longer, at random each time', { st: .05 }),
  mbN('energyCost', 'ec', 0, 0, 1, 'Kinetic energy it spends when it acts: share of full (needs a "kinetic" section). An ability that spends energy sets off armour overheating, if the tier has it', { st: .05 }),
];
const MBAB = {};
const mbReach = A => { const K = A && MBAB[A.k]; return K && K.reach ? K.reach(A) : 0 };
// the least warning a damaging ability must give (players must be able to see it coming)
const MBWARN = .2;
const mbNeedsWarn = A => A.dmg > 0 && !(A.wind >= MBWARN) ? 'an ability that damages players needs a wind-up of at least ' + MBWARN + ' seconds' : '';

// ---------- melee: a swing that hits everything in an arc in front of it ----------
MBAB.melee = {
  label: 'Melee swing', doc: 'Hits every player (and ordinary zombie) inside an arc in front of the boss. A narrow arc is a smash; a wide one is a sweep.',
  ws: 'swoosh', reach: A => A.reach + (A.lng || 0), check: mbNeedsWarn,
  P: [mbN('reach', 'reach', 74, 10, 320, 'Reach, px from its feet', { st: 1 }), mbN('arcDegrees', 'arc', 110, 10, 360, 'Arc, degrees (360 = all round)', { st: 5 }),
    mbN('trackShare', 'track', .5, 0, 1, 'Share of the wind-up it still turns to follow its target (0 = aim is locked at once)', { st: .05 }),
    mbN('damage', 'dmg', 2, 0, 10, 'Damage to players', { st: 1 }), mbN('zombieDamage', 'zd', 8, 0, 200, 'Damage to ordinary zombies', { st: 1 }),
    mbN('lungeDistance', 'lng', 0, 0, 300, 'It steps this far forward at the end of its wind-up, px, so the swing lands further out than its reach (0 = it swings where it stands). It stops short of a target it is already on top of. The telegraph shows the ground the lunge will cover', { st: 5 }),
    mbN('lungeSeconds', 'lngT', .25, .1, 1, 'How long the lunge takes, seconds, at the end of the wind-up (its aim is locked by then)', { st: .05 })],
  // the lunge: the last lungeSeconds of the wind-up it drives forward along its facing (walls stop it as they stop its walk)
  wind(z, M, A, dt, c) { if (!(A.lng > 0)) return 0; const T = Math.min(A.lngT || .25, M.d * .6); if (M.t < M.d - T) return 0; if (c.d < A.reach * .55 && Math.abs(c.da) < 1) return 0; M.ma = M.fa; return A.lng / T / Math.max(1, M.D.sp) },
  start(z, M, A) {
    const gp = M.gp; gp.x = mbGX(z); gp.y = mbGY(z);
    sfx(A.arc > 180 ? 'swipe' : 'club', z.x, z.y); shk = Math.max(shk, .12);
    for (const q of PL) if (alive(q) && mbInArc(z, M, A, q.x, q.y, 8) && los(gp, q)) mbHitP(z, q, A.dmg);
    for (const w of zs) { if (w === z || w.hp <= 0 || ZT[w.t].boss || ZT[w.t].sv || w.alt > 4) continue;
      if (mbInArc(z, M, A, w.x, w.y, ZT[w.t].r) && los(gp, w)) { const a = Math.atan2(w.y - gp.y, w.x - gp.x); mbHitZ(z, w, A.zd, Math.cos(a) * 320, Math.sin(a) * 320) } }
    for (let i = 0; i < 14; i++) { const a = M.fa + (Math.random() - .5) * (A.arc * Math.PI / 180), r = A.reach * (.5 + Math.random() * .5);
      pt.push({ x: gp.x + Math.cos(a) * r, y: gp.y + Math.sin(a) * r, vx: Math.cos(a) * 60, vy: -30 - Math.random() * 40, l: .35, c: i % 2 ? '#8a7a68' : '#b8a890' }) }
    return true;
  },
};

// ---------- shockwave: a ring from its feet that travels outward ----------
// everything the ring passes (thickness px) is hit once, unless a wall stands between it and the boss
MBAB.shockwave = {
  label: 'Shockwave', doc: 'A ring that starts at the boss\'s feet and travels outward. It hits each player it passes once; walls stop it. With an arc under 360 it is a forward wave: only the part in front of the boss.',
  ws: 'slam', reach: A => A.rad, check: mbNeedsWarn,
  P: [mbN('radius', 'rad', 190, 20, 640, 'How far the ring travels, px', { st: 5 }), mbN('trackShare', 'track', 0, 0, 1, 'A forward wave: share of the wind-up it still turns to follow its target (0 = its aim is fixed when it starts)', { st: .05 }), mbN('arcDegrees', 'arc', 360, 30, 360, 'Arc, degrees: 360 = a full ring; less = a wave that only goes forward', { st: 5 }), mbN('speed', 'spd', 260, 20, 1500, 'Speed of the ring, px a second', { st: 10 }),
    mbN('thickness', 'band', 30, 4, 120, 'Thickness of the ring, px', { st: 2 }),
    mbN('damage', 'dmg', 2, 0, 10, 'Damage to players', { st: 1 }), mbN('zombieDamage', 'zd', 10, 0, 200, 'Damage to ordinary zombies', { st: 1 }),
    mbN('push', 'push', 0, 0, 300, 'How far each player it hits is knocked back, px (0 = not at all)', { st: 5 }),
    mbN('slowValue', 'sv', 1, .1, 1, 'Players it hits are slowed to × this speed (1 = not slowed)', { st: .05 }), mbN('slowSeconds', 'ss', 0, 0, 10, 'How long they are slowed, seconds', { st: .1 }),
    mbE('look', 'look', 'dust', ['dust', 'psychic'], 'What the ring looks like: dust, or a violet psychic pulse')],
  start(z, M, A) { M.wv = { x: mbGX(z), y: mbGY(z), r: 0, fa: M.fa, hit: new Set() }; sfx('slam', z.x, z.y); shk = Math.max(shk, .2);
    for (const q of PL) if (alive(q) && Math.hypot(q.x - M.wv.x, q.y - M.wv.y) < A.rad) q.mbShk = Math.max(q.mbShk || 0, .45); return false },
  tick(z, M, A, dt) { const W = M.wv; if (!W) return true; const r0 = W.r; W.r = Math.min(A.rad, W.r + A.spd * dt); const hb = (A.band || 24) / 2, g = { x: W.x, y: W.y };
    const full = !(A.arc < 360), inA = (x, y) => full || Math.abs(mbAng(Math.atan2(y - W.y, x - W.x) - W.fa)) <= A.arc * Math.PI / 360;
    for (const q of PL) { if (!alive(q) || W.hit.has(q)) continue; const d = Math.hypot(q.x - W.x, q.y - W.y); if (d <= W.r + hb && d >= r0 - hb) { W.hit.add(q); if (inA(q.x, q.y) && los(g, q)) { if (A.dmg > 0) mbHitP(z, q, A.dmg); const a = Math.atan2(q.y - W.y, q.x - W.x); if (A.push > 0) mbPush(q, Math.cos(a) * A.push, Math.sin(a) * A.push); if (A.sv < 1 && A.ss > 0) mbFxAdd(q, 'slow', A.sv, A.ss, z) } } }
    for (const w of zs) { if (w === z || w.hp <= 0 || W.hit.has(w) || ZT[w.t].boss || ZT[w.t].sv || w.alt > 4) continue; const d = Math.hypot(w.x - W.x, w.y - W.y);
      if (d <= W.r + hb && d >= r0 - hb) { W.hit.add(w); if (inA(w.x, w.y) && los(g, w)) { const a = Math.atan2(w.y - W.y, w.x - W.x); mbHitZ(z, w, A.zd, Math.cos(a) * 380, Math.sin(a) * 380) } } }
    if (Math.random() < dt * 40) { const a = full ? Math.random() * 6.283 : W.fa + (Math.random() - .5) * A.arc * Math.PI / 180; pt.push({ x: W.x + Math.cos(a) * W.r, y: W.y + Math.sin(a) * W.r * .75, vx: Math.cos(a) * 40, vy: -30, l: .3, c: A.look == 'psychic' ? '#c89aff' : '#a89878' }) }
    if (W.r >= A.rad) { M.wv = null; return true } return false },
  end(z, M) { M.wv = null },
};

// ---------- guard: forearms up; shots from the front do less ----------
MBAB.guard = {
  label: 'Guard', doc: 'Raises its guard for a few seconds and keeps walking, slower. While it is up, shots from the front do less damage and build less stagger; shots from the side or behind are not affected.',
  P: [mbN('seconds', 't', 1.6, .2, 12, 'Seconds the guard stays up', { st: .1 }), mbN('moveScale', 'move', .55, 0, 1, 'Speed × while guarding', { st: .05 }),
    mbN('damageScale', 'dmgK', .5, 0, 1, 'Front damage × while guarding', { st: .05 }), mbN('staggerScale', 'stgK', .4, 0, 1, 'Front stagger × while guarding', { st: .05 }),
    mbN('energyScale', 'chg', 1, 0, 5, 'Kinetic energy it stores while guarding × (needs a "kinetic" section)', { st: .1 }),
    { j: 'brace', k: 'br', d: 0, t: 'bool', doc: 'true: it plants its feet and braces (drawn crouched, glowing) instead of walking behind its guard' }],
  start(z, M, A) { M.grd = A; sfx('armor', z.x, z.y, .6); if (A.br) { sfx('kcharge', z.x, z.y, .6); M.fl = .15 } return false },
  tick(z, M, A, dt, c) { mbTurn(M, c.ta, dt, 1.2); M.ma = c.pa; M.mk = A.move; return M.t >= A.t },
  end(z, M) { M.grd = null },
};

// ---------- buff: a status effect on itself (temporary armour, healing, rage) ----------
// the effects are the framework's status effects (miniboss/core.js, mbFxAdd); value means, by effect:
// resist: × damage it takes · heal: share of its full health a second · rage: × its speed and attack speed · slow: × its speed
const MBBUFF = { resist: [.1, 1], heal: [0, .1], rage: [1, 2.5], slow: [.2, 1] };
MBAB.buff = {
  label: 'Buff', doc: 'Puts a status effect on itself for a while. "resist" is temporary armour (value = × damage it takes, 0.4 = takes 40%); "heal" regenerates (value = share of its full health a second); "rage" makes it faster (value = × speed and attack speed); "slow" slows it (value = × speed).',
  P: [mbE('effect', 'fx', 'resist', Object.keys(MBBUFF), 'Which effect: resist, heal, rage or slow'), mbN('value', 'v', .5, 0, 2.5, 'Strength (its meaning depends on the effect)', { st: .01 }),
    mbN('seconds', 't', 5, .2, 30, 'Seconds the effect lasts', { st: .1 })],
  check(A) { const L = MBBUFF[A.fx]; return L && (A.v < L[0] || A.v > L[1]) ? 'for "' + A.fx + '" the value must be ' + L[0] + ' to ' + L[1] : '' },
  start(z, M, A) { mbFxAdd(z, A.fx, A.fx == 'heal' ? A.v * z.mh : A.v, A.t, 'ab'); sfx(A.fx == 'heal' ? 'heal' : 'roar', z.x, z.y, .6); M.fl = .2;
    const col = MBFXC[A.fx] || '#fff'; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; pt.push({ x: z.x + Math.cos(a) * 22, y: mbGY(z) + Math.sin(a) * 14, vx: Math.cos(a) * 30, vy: -70, l: .5, c: col }) }
    return true },
};
// colours of the status effects on a boss (particles here, the ring round its feet in miniboss/draw.js)
const MBFXC = { grab: '#ffe27a', resist: '#9fd8ff', heal: '#7dff8a', rage: '#ff5a3a', sprint: '#ffb02e', rush: '#ff2a1a', slow: '#b09cff', acid: '#b6e04a', toxic: '#6fd06a' };

// ---------- reposition: it walks off to a new spot ----------
MBAB.reposition = {
  label: 'Reposition', doc: 'Walks to a new spot: "away" backs off from its target, "side" circles round it. It ends when it gets there or the time runs out, and walls stop it as usual.',
  P: [mbE('mode', 'mode', 'away', ['away', 'side'], 'Where to: away (back off from its target) or side (circle round it)'), mbN('distance', 'dist', 140, 20, 400, 'How far to go, px', { st: 5 }),
    mbN('seconds', 't', 2, .2, 8, 'Most seconds it spends walking there', { st: .1 }), mbN('moveScale', 'mvk', 1, .1, 2, 'Speed × while repositioning', { st: .05 })],
  start(z, M, A, c) { const gx = mbGX(z), gy = mbGY(z), q = c.q, back = Math.atan2(gy - q.y, gx - q.x), a = A.mode == 'side' ? back + (Math.random() < .5 ? 1 : -1) * Math.PI / 2 : back;
    M.goal = A.mode == 'side' ? { x: q.x + Math.cos(a) * Math.max(60, c.d), y: q.y + Math.sin(a) * Math.max(60, c.d) } : { x: gx + Math.cos(a) * A.dist, y: gy + Math.sin(a) * A.dist }; return false },
  tick(z, M, A, dt, c) { const g = M.goal, gx = mbGX(z), gy = mbGY(z); if (!g || Math.hypot(g.x - gx, g.y - gy) < 12 || M.t >= A.t) return true;
    mbTurn(M, c.ta, dt, 1); M.ma = Math.atan2(g.y - gy, g.x - gx); M.mk = A.mvk; return false },
  end(z, M) { M.goal = null },
};

// ---------- throw: it tears up a chunk and lobs it at its target ----------
// The landing spot is fixed as it lets go (where the target stands then, no further than maxRange, short of any solid
// wall on the way) and shown on the ground while the chunk is in the air. It can break into fragments that land round it.
MBAB.throw = {
  label: 'Throw', doc: 'Lobs a chunk of debris at its target. Players have to guess where it will land: the game shows no mark (the Test Room outlines it). It hits everything in its impact radius; it can then break into fragments that scatter and land a moment later. Solid walls stop it.',
  ws: 'swoosh', reach: A => A.rng, check: mbNeedsWarn,
  P: [mbN('maxRange', 'rng', 620, 100, 900, 'Furthest it can throw, px', { st: 10 }), mbN('speed', 'pspd', 300, 100, 900, 'Speed of the chunk, px a second (it is in the air for at least half a second)', { st: 10 }),
    mbN('impactRadius', 'r', 46, 10, 160, 'Impact radius, px', { st: 1 }), mbN('damage', 'dmg', 2, 0, 10, 'Damage to players', { st: 1 }), mbN('zombieDamage', 'zd', 12, 0, 200, 'Damage to ordinary zombies', { st: 1 }),
    mbN('fragments', 'fn', 0, 0, 8, 'Fragments it breaks into on impact (0 = none)', { st: 1 }), mbN('fragmentRadius', 'fr', 28, 8, 80, 'Impact radius of a fragment, px', { st: 1 }),
    mbN('fragmentDamage', 'fd', 1, 0, 10, 'Damage of a fragment to players', { st: 1 }), mbN('fragmentScatter', 'fs', 90, 20, 200, 'How far fragments land from the impact, px', { st: 5 }),
    mbE('ammo', 'ammo', 'debris', ['debris', 'zombie'], 'What it throws: debris, or an ordinary zombie standing next to it (it lands alive; with none near, the boss does not use this)'),
    mbN('grabRange', 'grab', 110, 20, 300, 'Zombie ammo: how close to its feet an ordinary zombie must be to be grabbed, px', { st: 5 }),
    mbE('look', 'look', 'rock', ['rock', 'acid', 'web'], 'What the shot looks like: a chunk of rock, a glob of acid, or a ball of web (it does no damage unless damage is set)'),
    mbN('volley', 'vn', 1, 1, 6, 'Shots it lets go at once (the first at its target, the rest scattered round it)', { st: 1 }), mbN('volleySpread', 'vs', 90, 0, 300, 'How far the extra shots of a volley land from its target, px', { st: 5 }),
    mbN('airBurst', 'air', 0, 0, .9, 'Fragments split off in the air instead of on impact: at this share of the flight (0 = on impact). The shot itself never lands', { st: .05 }),
    mbN('poolRadius', 'pr', 0, 0, 160, 'Leaves a corrosive pool where it lands: radius, px (0 = no pool). Fragments leave smaller ones', { st: 5 }),
    mbN('poolSeconds', 'pt', 5, .5, 20, 'How long a pool lasts, seconds', { st: .5 }), mbN('poolDamage', 'pv', 1, 0, 4, 'Damage a second a pool does to players standing in it', { st: .1 }),
    mbN('poolZombieDamage', 'pz', 8, 0, 60, 'Damage a second a pool does to ordinary zombies (acid-immune types are spared)', { st: 1 }),
    mbE('poolEffect', 'pfx', 'acid', ['acid', 'slow'], 'What its pool does: acid (poolDamage = damage a second) or slow (poolDamage = × the speed of players walking on it, 0.3 = under a third)'),
    { j: 'markLanding', k: 'mark', d: 0, t: 'bool', doc: 'true: in the Test Room, a faint shadow also shows where each shot will land, under the red rings (the game shows no landing marks: players have to guess)' }],
  can(z, M, A) { return A.ammo != 'zombie' || !!mbGrabZ(z, A) },
  // zombie ammo: it snatches the zombie as the wind-up starts and holds it by the neck until the throw (mbHold)
  wind(z, M, A) { if (A.ammo == 'zombie') mbHold(z, M, A); return 0 },
  start(z, M, A, c) { const gx = mbGX(z), gy = mbGY(z), q = c.q, d = Math.max(1, Math.hypot(q.x - gx, q.y - gy)), k = Math.min(1, A.rng / d), e = mbClip(gx, gy, gx + (q.x - gx) * k, gy + (q.y - gy) * k), fd = Math.hypot(e.x - gx, e.y - gy);
    const w = A.ammo == 'zombie' ? mbHoldTake(z, M) || mbGrabZ(z, A) : null;
    const pool = A.pr > 0 ? { pr: A.pr, pt: A.pt, pv: A.pv, pz: A.pz, pfx: A.pfx } : {}, o = Object.assign({ r: A.r, dmg: A.dmg, zd: A.zd, big: A.r > 50 ? 1.6 : 1.1, fn: w ? 0 : A.fn, fr: A.fr, fd: A.fd, fzd: A.zd * .5, fs: A.fs, q, src: z, look: A.look, air: w ? 0 : A.air, mark: A.mark }, pool);
    const p = mbThrow(z.x, z.y - M.D.h * .35, e.x, e.y, Math.max(.5, Math.min(2.2, fd / A.pspd)), o);
    if (!w) for (let k = 1; k < (A.vn || 1); k++) { const a = Math.random() * 6.283, rr = A.vs * (.5 + .5 * Math.random()), f = mbClip(gx, gy, e.x + Math.cos(a) * rr, e.y + Math.sin(a) * rr * .8);   // the rest of a volley
      mbThrow(z.x, z.y - M.D.h * .35, f.x, f.y, Math.max(.5, Math.min(2.4, Math.hypot(f.x - gx, f.y - gy) / A.pspd)) + k * .08, Object.assign({}, o)) }
    if (p && w) { p.zz = w; p.spm = w.spm; p.gx = gx; p.gy = gy; p.h0 = M.D.h * .6; w.mbt = p; w.spm = 0; mbFlyZ(p); MBST.toss++ }
    sfx('throw', z.x, z.y); return true },
};

// a zombie held for a throw (M.hz): grabbed on the first tick of the wind-up, then kept off its feet beside the boss's
// throwing hand (lifted as the arm comes up) until the throw takes it; w.mbh is the boss holding it. Let go (mbHoldFree)
// if the throw doesn't happen (stagger, death, any other state); a held zombie that dies is simply dropped.
function mbHold(z, M, A) { let w = M.hz; if (w && (w.hp <= 0 || !zs.includes(w))) { mbHoldFree(z, M); w = null }
  if (!w && !M.hzT) { M.hzT = 1; w = mbGrabZ(z, A); if (w) { M.hz = w; w.mbh = z; w.mbt = 1; w.hzS = w.spm; w.spm = 0; w.kx = w.ky = 0 } }
  if (!w) return; const u = Math.min(1, M.t / Math.max(.01, M.d)), side = M.fa + Math.PI / 2, r = M.D.w * .45;
  w.x = z.x + Math.cos(side) * r - Math.cos(M.fa) * r * .3 * u; w.y = mbGY(z) + Math.sin(side) * r * .5 - Math.sin(M.fa) * r * .3 * u; w.alt = M.D.h * (.15 + .7 * u); w.kx = w.ky = 0 }
function mbHoldTake(z, M) { const w = M.hz; M.hz = null; M.hzT = 0; if (!w || w.hp <= 0 || !zs.includes(w)) return null; w.mbh = null; w.mbt = null; w.spm = w.hzS; return w }
function mbHoldFree(z, M) { M.hzT = 0; const w = M.hz; M.hz = null; if (!w) return; w.mbh = null; w.mbt = null; if (w.hzS != null) w.spm = w.hzS; w.alt = 0 }
// an ordinary zombie it could grab and throw: the nearest one within grabRange of its feet (walkers, runners, brutes … : no
// shooters, no bosses, survivors or zombies already in the air)
function mbGrabZ(z, A) { const gx = mbGX(z), gy = mbGY(z); let b = null, bd = A.grab; for (const w of zs) { if (w === z || w.hp <= 0 || w.mbt || w.lp || w.alt > 4 || w.t >= 9 || ZT[w.t].boss || ZT[w.t].sv || w.mbo) continue; const d = Math.hypot(w.x - gx, w.y - gy); if (d < bd) { bd = d; b = w } } return b }

// ---------- spray: a short cone of acid in front of it (a defensive answer to players who come close) ----------
// It sprays for "seconds"; each player in the cone is hit once, ordinary zombies too, and it can leave a pool in front.
MBAB.spray = {
  label: 'Acid spray', doc: 'Sprays a short cone of acid in front of it for a moment (the cone is marked while it winds up). Each player in the cone is hit once; ordinary zombies too (acid-immune types are spared). It can leave a pool on the ground in front of it.',
  ws: 'hiss', reach: A => A.reach, check: mbNeedsWarn,
  P: [mbN('reach', 'reach', 120, 30, 300, 'Length of the cone, px', { st: 5 }), mbN('arcDegrees', 'arc', 70, 10, 180, 'Width of the cone, degrees', { st: 5 }), mbN('trackShare', 'track', .5, 0, 1, 'Share of the wind-up it still turns to follow its target', { st: .05 }),
    mbN('seconds', 't', .6, .1, 3, 'How long it sprays, seconds', { st: .05 }), mbN('damage', 'dmg', 2, 0, 10, 'Damage to players', { st: 1 }), mbN('zombieDamage', 'zd', 15, 0, 200, 'Damage to ordinary zombies', { st: 1 }),
    mbN('poolRadius', 'pr', 0, 0, 160, 'Pool left in front of it: radius, px (0 = none)', { st: 5 }), mbN('poolSeconds', 'pt', 4, .5, 20, 'How long the pool lasts, seconds', { st: .5 }),
    mbN('poolDamage', 'pv', 1, 0, 4, 'Damage a second the pool does to players', { st: .1 }), mbN('poolZombieDamage', 'pz', 8, 0, 60, 'Damage a second the pool does to ordinary zombies', { st: 1 })],
  start(z, M, A) { M.sp = new Set(); sfx('hiss', z.x, z.y, .9); if (A.pr > 0) mbZone(mbGX(z) + Math.cos(M.fa) * A.reach * .6, mbGY(z) + Math.sin(M.fa) * A.reach * .45, A.pr, A.pt, 'acid', A.pv, { zd: A.pz }); return false },
  tick(z, M, A, dt) { const gx = mbGX(z), gy = mbGY(z), H = M.sp || (M.sp = new Set());
    for (let i = 0; i < 3; i++) { const a = M.fa + (Math.random() - .5) * A.arc * Math.PI / 180, v = A.reach / A.t * (.6 + Math.random() * .6); pt.push({ x: gx + Math.cos(a) * 14, y: gy - 20 + Math.sin(a) * 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .8, l: .35, c: Math.random() < .5 ? '#8fd84a' : '#c8f07a' }) }
    for (const q of PL) if (alive(q) && !H.has(q) && mbInArc(z, M, A, q.x, q.y, 8) && los(M.gp, q)) { H.add(q); mbHitP(z, q, A.dmg) }
    for (const w of zs) if (w !== z && w.hp > 0 && !H.has(w) && mbAcidOK(w) && mbInArc(z, M, A, w.x, w.y, ZT[w.t].r)) { H.add(w); mbHitZ(z, w, A.zd, 0, 0) }
    return M.t >= A.t },
  end(z, M) { M.sp = null },
};

// ---------- cloud: a big cloud of toxic gas round itself; hidden inside it, it slips away ----------
// While it stands in its own cloud it is not drawn and its bar is hidden (mbHid); bullets fired into the cloud still hit it.
MBAB.cloud = {
  label: 'Gas cloud', doc: 'Puffs out a large cloud of toxic gas round itself (it swells and hisses as it winds up). Players inside take damage a second. While it stands inside its own cloud it can\'t be seen and its health bar is hidden, but shots fired blindly into the cloud still hit it. Follow it with a "reposition" in the same rule to slip away inside the cloud.',
  ws: 'hiss', reach: A => A.r, check: A => mbNeedsWarn(A) || (A.wind < .8 ? 'a gas cloud needs a wind-up of at least 0.8 seconds, so players can see it coming' : ''),
  P: [mbN('radius', 'r', 170, 40, 320, 'Radius of the cloud, px', { st: 5 }), mbN('seconds', 't', 7, 1, 20, 'Seconds the cloud lasts', { st: .5 }),
    mbN('damage', 'v', 1, 0, 4, 'Damage a second to players inside it', { st: .1 }), mbN('zombieDamage', 'zd', 0, 0, 60, 'Damage a second to ordinary zombies inside it (acid-immune types are spared)', { st: 1 })],
  start(z, M, A) { mbZone(mbGX(z), mbGY(z), A.r, A.t, 'toxic', A.v, { gas: 1, src: z, zd: A.zd }); sfx('hiss', z.x, z.y, 1); shk = Math.max(shk, .12); return true },
};

// ---------- erupt: the ground bursts in a shape (cracks or bubbling acid show where during the wind-up) ----------
// The shape is a list of circles (mbErShape), fixed once its aim locks (trackShare of the wind-up). Shapes: "arc" (a band
// behind its target, seen from the boss: it cuts off a player backing away), "ring" (round its target, with a gap facing the
// boss when arcDegrees < 360), "line" (from the boss toward its target), "cross" (an X over its target), "scatter" (blasts
// round its target), "wedge" (a wide filled sector in front of the boss). Everyone in it is hit once; it can leave pools.
const MBERSH = ['arc', 'ring', 'line', 'cross', 'scatter', 'wedge'];
MBAB.erupt = {
  label: 'Ground eruption', doc: 'The ground bursts in a shape: an arc behind its target (cuts off a player backing away), a ring round its target (with a gap facing the boss), a line toward its target, an X over its target, scattered blasts, or a wide wedge in front of it. No warning in the game: players have to guess (the Test Room shows cracks, bubbles and red outlines where it will burst). Everyone in it is hit once; it can leave pools.',
  reach: A => A.at == 'self' ? (A.sh == 'line' || A.sh == 'wedge' ? A.len : A.rad + A.th) : A.rng, check: mbNeedsWarn,
  P: [mbE('shape', 'sh', 'arc', MBERSH, 'The shape: arc, ring, line, cross, scatter or wedge'), mbE('center', 'at', 'target', ['target', 'self'], 'Where the shape is placed: on its target, or on itself'),
    mbN('maxRange', 'rng', 420, 50, 900, 'Furthest away its target may be, px (the shape is placed no further)', { st: 10 }),
    mbN('radius', 'rad', 120, 20, 500, 'Ring: its radius, px. Arc on itself: its distance, px', { st: 5 }), mbN('offset', 'off', 50, -100, 300, 'Arc on its target: how far past its target the band lies, px', { st: 5 }),
    mbN('arcDegrees', 'arc', 100, 20, 360, 'Arc and wedge: how wide, degrees. Ring: how much of the ring bursts (less than 360 leaves a gap facing the boss)', { st: 5 }),
    mbN('thickness', 'th', 44, 16, 160, 'Width of the band, line or blast, px', { st: 2 }), mbN('length', 'len', 420, 40, 900, 'Line, cross and wedge: their length, px', { st: 10 }),
    mbN('count', 'n', 6, 1, 16, 'Scatter: how many blasts', { st: 1 }), mbN('spread', 'spr', 160, 20, 400, 'Scatter: how far from its target they land, px', { st: 5 }),
    mbN('trackShare', 'track', .5, 0, 1, 'Share of the wind-up the shape still follows its target; after that it is fixed', { st: .05 }),
    mbN('damage', 'dmg', 2, 0, 10, 'Damage to players', { st: 1 }), mbN('zombieDamage', 'zd', 20, 0, 200, 'Damage to ordinary zombies (acid spares the immune types)', { st: 1 }),
    mbE('look', 'look', 'rock', ['rock', 'acid', 'web'], 'What bursts: rock (cracks, dust) or acid (bubbling, splashes); web only as a barrage (balls of web that leave sticky patches: poolEffect slow)'),
    mbN('poolSeconds', 'pt', 0, 0, 20, 'Pools it leaves where it burst, seconds (0 = none)', { st: .5 }), mbE('poolEffect', 'pfx', 'acid', ['acid', 'slow'], 'Pools: acid (damage a second) or slow (cracked ground)'),
    mbN('poolDamage', 'pv', 1, 0, 4, 'Pools: damage a second to players (acid), or × their speed (slow)', { st: .05 }), mbN('poolZombieDamage', 'pz', 6, 0, 60, 'Pools: damage a second to ordinary zombies', { st: 1 }),
    mbE('delivery', 'by', 'ground', ['ground', 'barrage'], 'How it gets there: the ground itself bursts, or a barrage of shots fired by the boss lands in the shape (their shadows show where)'),
    mbN('shotSpeed', 'pspd', 360, 100, 900, 'Barrage: speed of the shots, px a second', { st: 10 }), mbN('shotGap', 'gap', .07, 0, .5, 'Barrage: seconds between shots (they go in order along the shape)', { st: .01 }),
    mbN('maxShots', 'mx', 14, 1, 30, 'Barrage: most shots (a bigger shape gets fewer, bigger blasts)', { st: 1 })],
  wind(z, M, A, dt, c) { if (M.t <= dt * 1.5) sfx(A.look == 'acid' ? 'hiss' : 'hard', z.x, z.y, .6); if (M.t <= dt * 1.5 || M.t < M.d * A.track) M.er = mbErShape(z, M, A, c); return 0 },
  start(z, M, A, c) { const S = M.er || (M.er = mbErShape(z, M, A, c)), hit = new Set(), acid = A.look == 'acid'; M.erT = 0;
    if (A.by == 'barrage') { const k = Math.max(1, Math.ceil(S.L.length / A.mx)), gx = mbGX(z), gy = mbGY(z); sfx('throw', z.x, z.y, .9);   // fired from the boss, one after another along the shape
      for (let i = 0, j = 0; i < S.L.length; i += k, j++) { const e = S.L[i], r = e.r * (k > 1 ? Math.min(1.8, Math.sqrt(k) * .85) : 1), T = Math.max(.5, Math.min(2.4, Math.hypot(e.x - gx, e.y - gy) / A.pspd));
        mbThrow(z.x, z.y - M.D.h * .35, e.x, e.y, T, { r, dmg: A.dmg, zd: A.zd, big: .9, fn: 0, q: c.q, src: z, look: A.look, mark: 1, wait: j * A.gap, snd: j ? 'swoosh' : null, B: e.B, pr: A.pt > 0 ? r : 0, pt: A.pt, pv: A.pv, pz: A.pz, pfx: A.pfx }) }
      return true }
    sfx(acid ? 'splat' : 'slam', S.x, S.y, .9); shk = Math.max(shk, acid ? .08 : .16);
    for (const e of S.L) { for (let i = 0; i < 3; i++) pt.push({ x: e.x + (Math.random() - .5) * e.r, y: e.y + (Math.random() - .5) * e.r * .6, vx: (Math.random() - .5) * 60, vy: -60 - Math.random() * 80, l: .45, c: acid ? (i % 2 ? '#8fd84a' : '#c8f07a') : (i % 2 ? '#8a7a68' : '#b8a890') });
      for (const q of PL) if (alive(q) && !hit.has(q) && mbInBlob(e.x, e.y, e.r, e.B, q.x, q.y + 12, 6)) { hit.add(q); mbHitP(z, q, A.dmg) }
      for (const w of zs) if (w !== z && w.hp > 0 && !hit.has(w) && !ZT[w.t].boss && !ZT[w.t].sv && !(w.alt > 4) && (!acid || mbAcidOK(w)) && mbInBlob(e.x, e.y, e.r, e.B, w.x, w.y, ZT[w.t].r)) { hit.add(w); mbHitZ(z, w, A.zd, 0, -120) } }
    if (A.pt > 0) { const step = Math.max(1, Math.ceil(S.L.length / 10)); for (let i = 0; i < S.L.length; i += step) { const e = S.L[i]; mbZone(e.x, e.y, e.r * Math.min(2, step * .8 + .2), A.pt, A.pfx, A.pv, { zd: A.pfx == 'acid' ? A.pz : 0, B: e.B }) } }
    return true },
  end(z, M) { M.er = null },
};
// the circles of an eruption's shape, from where the boss stands and where its target is (o.x, o.y: the shape's centre)
function mbErShape(z, M, A, c) {
  const gx = mbGX(z), gy = mbGY(z), q = c.q, a = M.fa, L = [], old = M.er && M.er.L, add = (x, y, r) => { if (L.length < 60 && !wlAt(x, y).some(w => w[4] != 2 && !mbBrk(w) && x > w[0] && x < w[0] + w[2] && y > w[1] && y < w[1] + w[3])) L.push({ x, y, r, B: old && old[L.length] ? old[L.length].B : mbBlob(9) }) };   // each burst its own irregular outline (kept while the shape follows its target)
  let tx = gx, ty = gy; if (A.at != 'self' && q) { const d = Math.hypot(q.x - gx, q.y + 12 - gy), k = d > A.rng ? A.rng / d : 1; tx = gx + (q.x - gx) * k; ty = gy + (q.y + 12 - gy) * k }
  const r = A.th / 2, td = Math.hypot(tx - gx, ty - gy), ta = A.at == 'self' ? a : Math.atan2(ty - gy, tx - gx), step = A.th * .8;
  if (A.sh == 'arc') { const R = A.at == 'self' ? A.rad : td + A.off, h = A.arc * Math.PI / 360, n = Math.max(1, Math.ceil(2 * h * R / step)); for (let i = 0; i <= n; i++) { const b = ta - h + 2 * h * i / n; add(gx + Math.cos(b) * R, gy + Math.sin(b) * R * .75, r) } }
  else if (A.sh == 'ring') { const R = A.rad, cov = Math.min(360, A.arc) * Math.PI / 180, back = Math.atan2(gy - ty, gx - tx), n = Math.max(3, Math.ceil(cov * R / step)); for (let i = 0; i <= n; i++) { const b = back + (2 * Math.PI - cov) / 2 + cov * i / n; if (cov < 6.28 || i < n) add(tx + Math.cos(b) * R, ty + Math.sin(b) * R * .75, r) } }
  else if (A.sh == 'line') { const n = Math.ceil(A.len / step); for (let i = 1; i <= n; i++) add(gx + Math.cos(ta) * i * step, gy + Math.sin(ta) * i * step * .75, r) }
  else if (A.sh == 'cross') { for (const b of [ta + Math.PI / 4, ta - Math.PI / 4]) { const n = Math.ceil(A.len / step); for (let i = 0; i <= n; i++) { const s = (i / n - .5) * A.len; add(tx + Math.cos(b) * s, ty + Math.sin(b) * s * .75, r) } } }
  else if (A.sh == 'scatter') { add(tx, ty, r); for (let i = 1; i < A.n; i++) { const b = Math.random() * 6.283, s = A.spr * (.35 + .65 * Math.random()); add(tx + Math.cos(b) * s, ty + Math.sin(b) * s * .75, r) } }
  else if (A.sh == 'wedge') { const h = A.arc * Math.PI / 360; for (let R = 40; R <= A.len; R += step) { const n = Math.max(1, Math.ceil(2 * h * R / step)); for (let i = 0; i <= n; i++) { const b = ta - h + 2 * h * i / n; add(gx + Math.cos(b) * R, gy + Math.sin(b) * R * .75, r) } } }
  return { x: tx, y: ty, L };
}

// ---------- pounce: it leaps through the air onto its target ----------
// Where it will land is fixed when its aim locks (trackShare of the wind-up; "lead" aims where its target is heading) and
// marked only in the Test Room (no shadow in the game: players read its crouch); walls on the way stop it short. Everyone in its landing area is hit. A wall crawler lets go of its
// wall to pounce and stays on the ground a moment after (its recovery is its weak moment).
MBAB.pounce = {
  label: 'Pounce', doc: 'It crouches, then leaps through the air onto its target and lands hard: everyone in its landing area is hit. Where it will land is fixed part-way through the wind-up (marked only in the Test Room: players read its crouch); "lead" makes it aim where its target is heading. Solid walls on the way stop it short. A wall crawler lets go of its wall to pounce.',
  ws: 'dashwarn', reach: A => A.rng, check: mbNeedsWarn,
  P: [mbN('maxRange', 'rng', 360, 40, 900, 'Furthest it can leap, px', { st: 10 }), mbN('speed', 'spd', 520, 150, 1200, 'Speed through the air, px a second', { st: 10 }),
    mbN('height', 'ht', 60, 0, 200, 'How high it arcs, px (drawn)', { st: 5 }), mbN('landingRadius', 'r', 50, 10, 200, 'Landing area, px', { st: 2 }),
    mbN('damage', 'dmg', 2, 0, 10, 'Damage to players it lands on', { st: 1 }), mbN('zombieDamage', 'zd', 20, 0, 200, 'Damage to ordinary zombies it lands on', { st: 1 }),
    mbN('trackShare', 'track', .6, 0, 1, 'Share of the wind-up it still follows its target; after that its landing spot is fixed', { st: .05 }),
    mbN('lead', 'lead', 0, 0, 1.5, 'Aims where its target is heading: seconds of its target\'s movement ahead (0 = where it stands)', { st: .05 })],
  wind(z, M, A, dt, c) { const q = c.q; if (!q) return 0; const L = M.pql, vx = L ? (q.x - L.x) / Math.max(dt, 1e-3) : 0, vy = L ? (q.y - L.y) / Math.max(dt, 1e-3) : 0; M.pql = { x: q.x, y: q.y };
    if (M.t <= dt * 1.5 || M.t < M.d * A.track) { const gx = mbGX(z), gy = mbGY(z); let tx = q.x + vx * A.lead, ty = q.y + 12 + vy * A.lead; const d = Math.hypot(tx - gx, ty - gy); if (d > A.rng) { tx = gx + (tx - gx) * A.rng / d; ty = gy + (ty - gy) * A.rng / d }
      const e = mbClip(gx, gy, tx, ty); M.pj = { x0: gx, y0: gy, x1: e.x, y1: e.y, B: (M.pj && M.pj.B) || mbBlob(9) } } return 0 },
  start(z, M, A, c) { const J = M.pj || { x0: mbGX(z), y0: mbGY(z), x1: mbGX(z), y1: mbGY(z) }; M.pk = Object.assign({ t: 0, T: Math.max(.25, Math.min(1.3, Math.hypot(J.x1 - J.x0, J.y1 - J.y0) / A.spd)), a0: M.lift || 0 }, J);
    if (M.wall) { M.wall = null; sfx('wood', z.x, z.y, .5) } sfx('swoosh', z.x, z.y); return false },
  tick(z, M, A, dt) { const K = M.pk; if (!K) return true; K.t += dt; const u = Math.min(1, K.t / K.T), dy = M.D.fy - 16;
    z.x = K.x0 + (K.x1 - K.x0) * u; z.y = K.y0 + (K.y1 - K.y0) * u - dy; M.lift = Math.sin(u * Math.PI) * A.ht + (1 - u) * K.a0; M.ma = null;
    if (u < 1) return false;
    M.lift = 0; sfx('slam', z.x, z.y, .8); shk = Math.max(shk, .14); const gx = K.x1, gy = K.y1, hit = new Set();
    for (let i = 0; i < 12; i++) { const a = Math.random() * 6.283; pt.push({ x: gx, y: gy, vx: Math.cos(a) * 90, vy: Math.sin(a) * 50 - 30, l: .4, c: i % 2 ? '#8a7a68' : '#b8a890' }) }
    for (const q of PL) if (alive(q) && mbInBlob(gx, gy, A.r, K.B, q.x, q.y + 12, 8)) mbHitP(z, q, A.dmg);
    for (const w of zs) if (w !== z && w.hp > 0 && !ZT[w.t].boss && !ZT[w.t].sv && !(w.alt > 4) && mbInBlob(gx, gy, A.r, K.B, w.x, w.y, ZT[w.t].r)) { const a = Math.atan2(w.y - gy, w.x - gx); mbHitZ(z, w, A.zd, Math.cos(a) * 280, Math.sin(a) * 280) }
    const CL = mbPas(M.D, 'climb'); if (CL) M.regT = CL.re; return true },
  end(z, M) { M.pk = null; M.pj = null; M.lift = 0 },
};

// ---------- snare: it shoots a strand of web straight at its target; a player it hits is held still ----------
// The strand flies straight (dodge sideways), stops at solid walls and holds the first player it touches for "seconds"
// (status effect "web": no walking; shooting still works). Pushing to move struggles free faster (× struggle). Aim is
// fixed at trackShare of the wind-up; "lead" aims where its target is heading.
MBAB.snare = {
  label: 'Web snare', doc: 'It rears back and shoots a strand of web straight at its target. The first player it touches is webbed: held still for a few seconds (they can still shoot). Struggling (pushing to move) frees them sooner. The strand flies straight, so stepping sideways dodges it; solid walls stop it.',
  ws: 'swoosh', reach: A => A.rng, check: mbNeedsWarn,
  P: [mbN('maxRange', 'rng', 420, 60, 900, 'How far the strand flies, px', { st: 10 }), mbN('speed', 'spd', 520, 150, 1200, 'Speed of the strand, px a second', { st: 10 }),
    mbN('seconds', 'sec', 2, .2, 8, 'How long a webbed player is held still, seconds', { st: .1 }), mbN('struggle', 'sg', .8, 0, 4, 'Struggling: extra seconds of web shaken off for every second a webbed player pushes to move', { st: .05 }),
    mbN('width', 'r', 14, 4, 60, 'How close to a player the strand must pass to catch them, px', { st: 1 }), mbN('damage', 'dmg', 0, 0, 10, 'Damage to the player it catches', { st: 1 }),
    mbN('trackShare', 'track', .7, 0, 1, 'Share of the wind-up it still follows its target; after that its aim is fixed', { st: .05 }),
    mbN('lead', 'lead', 0, 0, 1.5, 'Aims where its target is heading: seconds of its target\'s movement ahead (0 = where it stands)', { st: .05 })],
  wind(z, M, A, dt, c) { const q = c.q; if (!q) return 0; const L = M.snl, vx = L ? (q.x - L.x) / Math.max(dt, 1e-3) : 0, vy = L ? (q.y - L.y) / Math.max(dt, 1e-3) : 0; M.snl = { x: q.x, y: q.y };
    if (M.t <= dt * 1.5 || M.t < M.d * A.track) M.sna = Math.atan2(q.y - 8 + vy * A.lead - (z.y - M.D.h * .35), q.x + vx * A.lead - z.x); M.fa = M.sna; return 0 },
  start(z, M, A, c) { const a = M.sna != null ? M.sna : c.ta, x = z.x, y = z.y - M.D.h * .35;
    mbShot(x, y, a, A.spd, A.rng / A.spd, { dmg: A.dmg, src: z, rad: A.r, look: 'web', fx: 'web', fv: 0, ft: A.sec, sg: A.sg }); sfx('swoosh', z.x, z.y, .7); M.sna = null; M.snl = null; return true },
};

// ---------- lash: a tongue (or tentacle, or whip) shot out in a straight line, then pulled back ----------
// Aim fixed at trackShare of the wind-up ("lead": where its target is heading). Out at "speed" to maxRange (walls stop it
// short), it hits the first player it touches (damage, pushed back by "push" px) and ordinary zombies along it, then it
// snaps back. M.lsh: { a, L (how far it can go), x, y (where it starts), out (how far out now), back (pulling back) }.
MBAB.lash = {
  label: 'Tongue lash', doc: 'It rears its head back, then its tongue shoots out very far in a straight line and snaps back. The first player it touches is hit and knocked back; ordinary zombies along it are hit too. Stepping sideways dodges it; walls stop it.',
  ws: 'swoosh', reach: A => A.rng, check: mbNeedsWarn,
  P: [mbN('maxRange', 'rng', 240, 40, 700, 'How far the tongue reaches, px', { st: 10 }), mbN('speed', 'spd', 1100, 200, 3000, 'How fast it shoots out (and back), px a second', { st: 50 }),
    mbN('width', 'r', 12, 4, 60, 'How close to a player it must pass to hit them, px', { st: 1 }), mbN('damage', 'dmg', 2, 0, 10, 'Damage to the player it hits', { st: 1 }),
    mbN('push', 'push', 40, 0, 200, 'How far the player it hits is knocked back, px', { st: 5 }), mbN('zombieDamage', 'zd', 10, 0, 200, 'Damage to ordinary zombies along it', { st: 1 }),
    mbN('trackShare', 'track', .75, 0, 1, 'Share of the wind-up it still follows its target; after that its aim is fixed', { st: .05 }),
    mbN('lead', 'lead', 0, 0, 1.5, 'Aims where its target is heading: seconds of its target\'s movement ahead (0 = where it stands)', { st: .05 })],
  wind(z, M, A, dt, c) { const q = c.q; if (!q) return 0; const L = M.lsl, vx = L ? (q.x - L.x) / Math.max(dt, 1e-3) : 0, vy = L ? (q.y - L.y) / Math.max(dt, 1e-3) : 0; M.lsl = { x: q.x, y: q.y };
    const y0 = z.y - M.D.h * .3 - (M.ceil ? 0 : M.lift || 0); if (M.t <= dt * 1.5 || M.t < M.d * A.track) M.lsa = Math.atan2(q.y - 8 + vy * A.lead - y0, q.x + vx * A.lead - z.x); M.fa = M.lsa; return 0 },
  start(z, M, A) { const a = M.lsa != null ? M.lsa : M.fa, x = z.x, y = z.y - M.D.h * .3 - (M.ceil ? 0 : M.lift || 0); let L = A.rng;
    for (let s = 8; s <= A.rng; s += 8) { const px = x + Math.cos(a) * s, py = y + Math.sin(a) * s + M.D.h * .3; if (wlAt(px, py).some(w => w[4] != 2 && px > w[0] && px < w[0] + w[2] && py > w[1] && py < w[1] + w[3])) { L = s - 8; break } }
    M.lsh = { a, L, x, y, out: 0, back: 0, hit: 0, zh: [] }; sfx('swoosh', z.x, z.y, .8); M.lsa = null; M.lsl = null; MBST.lash = (MBST.lash || 0) + 1; return false },
  tick(z, M, A, dt) { const T = M.lsh; if (!T) return true; const ca = Math.cos(T.a), sa = Math.sin(T.a);
    if (!T.back) { const o0 = T.out; T.out = Math.min(T.L, T.out + A.spd * dt);
      for (const q of PL) { if (T.hit || !alive(q)) continue; const dx = q.x - T.x, dy = q.y - 8 - T.y, al = dx * ca + dy * sa; if (al < o0 - A.r || al > T.out + A.r || Math.abs(-dx * sa + dy * ca) > A.r) continue;
        mbHitP(z, q, A.dmg); T.hit = 1; T.out = Math.max(0, al); T.back = 1; if (A.push > 0) mbPush(q, ca * A.push, sa * A.push); MBST.lashHit = (MBST.lashHit || 0) + 1; sfx('club', q.x, q.y, .7) }
      for (const w of zs) { if (w === z || w.hp <= 0 || ZT[w.t].boss || ZT[w.t].sv || w.alt > 4 || T.zh.includes(w)) continue; const dx = w.x - T.x, dy = w.y - 8 - T.y, al = dx * ca + dy * sa;
        if (al > o0 - 10 && al < T.out + 10 && Math.abs(-dx * sa + dy * ca) < A.r + (ZT[w.t].r || 8)) { T.zh.push(w); mbHitZ(z, w, A.zd, ca * 200, sa * 200) } }
      if (T.out >= T.L) T.back = 1; return false }
    T.out -= A.spd * 1.3 * dt; if (T.out > 0) return false; M.lsh = null; return true },
  end(z, M) { M.lsh = null },
};

// ---------- summon: its sacs split and a group of ordinary zombies crawl out round it (its brood) ----------
// "count" at a time, never more than "cap" of its brood alive (w.mbb === the boss). They are ordinary zombies of up to three
// kinds, picked at random; they rise out of the ground (zRise) a little way round it, where nothing solid stands.
const MBBROOD = { walker: 0, runner: 1, brute: 2, dasher: 3, splitter: 4, splitling: 5, bones: 9, toxic: 10, spitter: 11, eater: 14, exploder: 18, healer: 19 };
const mbBroodN = z => zs.reduce((n, w) => n + (w.mbb === z && w.hp > 0 ? 1 : 0), 0);
MBAB.summon = {
  label: 'Brood', doc: 'Its sacs split open and a group of ordinary zombies (its brood) crawl out round it. They go where it cannot, such as through doorways. Never more than "cap" of its brood alive at once.',
  ws: 'roar', reach: () => 1e5,
  P: [mbN('count', 'n', 4, 1, 12, 'How many crawl out each time', { st: 1 }), mbN('cap', 'cap', 8, 1, 30, 'Most of its brood alive at once (it does not use this when the cap is reached)', { st: 1 }),
    mbN('radius', 'rad', 70, 20, 300, 'How far from its middle they appear, px', { st: 5 }),
    mbE('look', 'look', 'zombie', ['zombie', 'spider'], 'What its brood looks like: ordinary zombies, or baby spiders (they still fight as the kinds below; a Splitter\'s Splitlings look like zombies)'),
    mbE('kind1', 'k1', 'splitling', Object.keys(MBBROOD), 'Its brood: first kind of ordinary zombie'), mbE('kind2', 'k2', 'none', ['none'].concat(Object.keys(MBBROOD)), 'Its brood: second kind (none = only the first)'),
    mbE('kind3', 'k3', 'none', ['none'].concat(Object.keys(MBBROOD)), 'Its brood: third kind (none = only the first two)')],
  can(z, M, A) { return mbBroodN(z) < A.cap },
  start(z, M, A) { const K = [A.k1, A.k2, A.k3].filter(k => k && k != 'none' && MBBROOD[k] != null), n = Math.min(A.n, A.cap - mbBroodN(z)), gx = mbGX(z), gy = mbGY(z); let made = 0;
    for (let i = 0, tries = 0; i < n && tries < n * 6; tries++) { const a = Math.random() * 6.283, r = A.rad * (.6 + Math.random() * .5), x = gx + Math.cos(a) * r, y = gy + Math.sin(a) * r * .75;
      if (x < 10 || y < 10 || x > WW - 10 || y > WH - 10 || wlAt(x, y).some(w => x > w[0] - 10 && x < w[0] + w[2] + 10 && y > w[1] - 10 && y < w[1] + w[3] + 10) || !los({ x: gx, y: gy }, { x, y })) continue;
      const w = mk(MBBROOD[K[Math.random() * K.length | 0]], x, y); w.mbb = z; if (A.look == 'spider') { w.sl = 1; w.slb = { c: M.D.art && M.D.art.tint && !/rgba/.test(M.D.art.tint) ? M.D.art.tint : '#3a2a24', m: (M.D.art && M.D.art.bone) || '#c8b08a' } } try { zRise(w) } catch (e) {} zs.push(w); i++; made++;
      for (let j = 0; j < 6; j++) pt.push({ x, y, vx: (Math.random() - .5) * 90, vy: -30 - Math.random() * 60, l: .45, c: j % 2 ? '#e8e4c8' : '#7a8a4a' }) }
    MBST.brood = (MBST.brood || 0) + made; sfx('splat', z.x, z.y, .9); return true },
};

// ---------- empower: a pulse that strengthens the ordinary zombies round it (the Overlord's) ----------
// Every ordinary zombie within "radius" (nearest first, up to "max") gets status effects from this boss for "seconds":
// rage (× speed and attack speed), resist (× damage taken) and heal (share of its health a second); 1 / 1 / 0 = left out.
// They carry a mark while it lasts (miniboss/draw.js mbMarkDraw). Its effects go the moment the boss dies (mbOvlEnd).
const mbZNear = (z, r) => { const gx = mbGX(z), gy = mbGY(z); let n = 0; for (const w of zs) if (w !== z && w.hp > 0 && !w.mbo && !ZT[w.t].boss && !ZT[w.t].sv && !ZT[w.t].gh && Math.hypot(w.x - gx, w.y - gy) < r) n++; return n };
MBAB.empower = {
  label: 'Empower', doc: 'A pulse that strengthens the ordinary zombies round it for a while: faster and quicker to attack, tougher, healing. Each carries a glowing mark while it lasts. Everything it gave goes the moment the boss dies.',
  ws: 'roar', reach: () => 1e5,
  P: [mbN('radius', 'rad', 320, 50, 900, 'Zombies this close to it are strengthened, px', { st: 10 }), mbN('max', 'max', 10, 1, 60, 'Most zombies strengthened at once (the nearest first)', { st: 1 }),
    mbN('seconds', 'sec', 6, .5, 30, 'How long it lasts, seconds', { st: .5 }), mbN('speed', 'spd', 1.35, 1, 2.5, 'Their speed and attack speed × (1 = no change)', { st: .05 }),
    mbN('resist', 'res', 1, .1, 1, 'Damage they take × (1 = no change)', { st: .05 }), mbN('heal', 'heal', 0, 0, .2, 'They heal this share of their health a second (0 = none)', { st: .005 })],
  can(z, M, A) { return mbZNear(z, A.rad) > 0 },
  start(z, M, A) { const gx = mbGX(z), gy = mbGY(z), L = zs.filter(w => w !== z && w.hp > 0 && !w.mbo && !ZT[w.t].boss && !ZT[w.t].sv && !ZT[w.t].gh && Math.hypot(w.x - gx, w.y - gy) < A.rad).sort((a, b) => Math.hypot(a.x - gx, a.y - gy) - Math.hypot(b.x - gx, b.y - gy)).slice(0, A.max);
    const FR = mbPas(M.D, 'frenzy'), MU = mbPas(M.D, 'mutate');
    for (const w of L) { let ok = 0; if (A.spd > 1) ok |= mbFxAdd(w, 'rage', A.spd, A.sec, z); if (A.res < 1) ok |= mbFxAdd(w, 'resist', A.res, A.sec, z); if (A.heal > 0) ok |= mbFxAdd(w, 'heal', A.heal * (w.m0 || w.hp), A.sec, z);
      // frenzy: they run sprint × their normal speed in all (the rage above included); mutations by kind (Walkers as fast as Runners, Brutes grow and knock back, Spitters fan, Exploders bigger)
      const on = k => MU && +MU[k] !== 0 && MU[k] !== false, sp = (FR ? FR.sp / Math.max(1, A.spd) : 1) * (on('wk') && w.t == 0 ? MU.ws : 1); if (sp > 1) ok |= mbFxAdd(w, 'sprint', sp, A.sec, z);
      if (ok) { w.mbov = z; w.mbk = { z, lg: FR && +FR.lg !== 0 && FR.lg !== false && FR.d > 0 ? FR : null, sz: on('br') && w.t == 2 ? MU.bs : 1, kb: on('br') && w.t == 2 ? MU.bk : 0, sp: on('spt') && w.t == 11 ? MU.ss : 1, ex: on('exp') && w.t == 18 ? MU.er : 1 } } }
    M.empT = MBCLK; M.empR = A.rad; M.empL = L; MBST.emp = (MBST.emp || 0) + L.length; sfx('roar', z.x, z.y, .5); M.fl = .2; return true },
};

// ---------- bolt: straight shots (one, or a fan of them) fired at its target ----------
// Aim fixed at trackShare of the wind-up ("lead": where its target is heading). Each flies straight at "speed" to
// maxRange; walls stop it; it hits the first player it touches (damage, and a slow if slowValue < 1). Shots go on MBRC.
MBAB.bolt = {
  label: 'Bolt', doc: 'Fires straight shots at its target: one, or a fan of them. Each flies straight (stepping sideways dodges it) until it hits a player or a wall.',
  ws: 'swoosh', reach: A => A.rng, check: mbNeedsWarn,
  P: [mbN('count', 'n', 1, 1, 12, 'Shots each time (a fan)', { st: 1 }), mbN('spreadDegrees', 'spr', 20, 0, 180, 'Angle between the outermost shots of the fan, degrees', { st: 2 }),
    mbN('speed', 'spd', 420, 100, 1500, 'Speed of the shots, px a second', { st: 10 }), mbN('maxRange', 'rng', 520, 40, 1200, 'How far they fly, px', { st: 10 }),
    mbN('width', 'r', 12, 3, 60, 'How close to a player a shot must pass to hit, px', { st: 1 }), mbN('damage', 'dmg', 2, 0, 10, 'Damage to the player each shot hits', { st: 1 }),
    mbN('slowValue', 'sv', 1, .1, 1, 'A player hit is slowed to × this speed (1 = not slowed)', { st: .05 }), mbN('slowSeconds', 'ss', 0, 0, 10, 'How long, seconds', { st: .1 }),
    mbN('trackShare', 'track', .7, 0, 1, 'Share of the wind-up it still follows its target; after that its aim is fixed', { st: .05 }),
    mbN('lead', 'lead', 0, 0, 1.5, 'Aims where its target is heading: seconds of its target\'s movement ahead (0 = where it stands)', { st: .05 }),
    mbE('look', 'look', 'psychic', ['psychic', 'spike'], 'What the shots look like: violet psychic bolts, or bone spikes')],
  wind(z, M, A, dt, c) { const q = c.q; if (!q) return 0; const L = M.bll, vx = L ? (q.x - L.x) / Math.max(dt, 1e-3) : 0, vy = L ? (q.y - L.y) / Math.max(dt, 1e-3) : 0; M.bll = { x: q.x, y: q.y };
    if (M.t <= dt * 1.5 || M.t < M.d * A.track) M.bla = Math.atan2(q.y - 8 + vy * A.lead - (z.y - M.D.h * .5), q.x + vx * A.lead - z.x); M.fa = M.bla; return 0 },
  start(z, M, A, c) { const a0 = M.bla != null ? M.bla : c.ta, x = z.x, y = z.y - M.D.h * .5, n = Math.max(1, A.n | 0), sp = A.spr * Math.PI / 180;
    for (let i = 0; i < n; i++) { const a = a0 + (n > 1 ? (i / (n - 1) - .5) * sp : 0); mbShot(x, y, a, A.spd, A.rng / A.spd, { dmg: A.dmg, src: z, rad: A.r, look: A.look, fx: A.sv < 1 && A.ss > 0 ? 'slow' : null, fv: A.sv, ft: A.ss }) }
    sfx('swoosh', z.x, z.y, .7); MBST.bolt = (MBST.bolt || 0) + n; M.bla = null; M.bll = null; return true },
};

// ---------- champion: it overcharges one of the zombies round it into a mini-elite ----------
// Brutes first, then the nearest: health × healthScale, speed × speedScale, size × sizeScale, it knocks a player it hits
// back. Never more than "cap" of its champions at once. A champion goes back to normal the moment the boss dies.
const mbChampN = z => zs.reduce((n, w) => n + (w.mbc && w.mbc.z === z && w.hp > 0 ? 1 : 0), 0);
const mbChampOK = (z, w) => w !== z && w.hp > 0 && !w.mbo && !w.mbc && !w.mbr && !ZT[w.t].boss && !ZT[w.t].sv && !ZT[w.t].gh && !(w.alt > 4);
MBAB.champion = {
  label: 'Champion', doc: 'Overcharges one of the zombies round it into a champion: bigger, glowing, much tougher, faster, and it knocks you back when it hits. Brutes are picked first. It goes back to normal the moment the boss dies.',
  ws: 'roar', reach: () => 1e5,
  P: [mbN('radius', 'rad', 420, 50, 1200, 'Zombies this close to it can be picked, px', { st: 10 }), mbN('count', 'n', 1, 1, 6, 'Champions made each time', { st: 1 }), mbN('cap', 'cap', 1, 1, 10, 'Most of its champions at once', { st: 1 }),
    mbN('healthScale', 'hpK', 4, 1, 20, 'A champion\'s health ×', { st: .5 }), mbN('speedScale', 'spK', 1.3, 1, 3, 'A champion\'s speed ×', { st: .05 }),
    mbN('sizeScale', 'szK', 1.5, 1, 3, 'A champion\'s size ×', { st: .05 }), mbN('knockback', 'kb', 80, 0, 300, 'How far a champion knocks a player it hits back, px', { st: 5 })],
  can(z, M, A) { const gx = mbGX(z), gy = mbGY(z); return mbChampN(z) < A.cap && zs.some(w => mbChampOK(z, w) && Math.hypot(w.x - gx, w.y - gy) < A.rad) },
  start(z, M, A) { const gx = mbGX(z), gy = mbGY(z), L = zs.filter(w => mbChampOK(z, w) && Math.hypot(w.x - gx, w.y - gy) < A.rad).sort((a, b) => ((b.t == 2) - (a.t == 2)) || Math.hypot(a.x - gx, a.y - gy) - Math.hypot(b.x - gx, b.y - gy)).slice(0, Math.min(A.n, A.cap - mbChampN(z)));
    for (const w of L) { const T = ZT[w.t]; w.mbc = { z, k: A.hpK, s: A.spK, sz: A.szK, kb: A.kb, hr: w.hr }; w.hp *= A.hpK; w.m0 = (w.m0 || w.hp / A.hpK) * A.hpK; w.spm = (w.spm || 1) * A.spK; w.hr = (w.hr || T.hr || T.r) * A.szK; w.mbov = z;
      for (let j = 0; j < 14; j++) { const a = j / 14 * 6.283; pt.push({ x: w.x + Math.cos(a) * 14, y: w.y + Math.sin(a) * 10, vx: Math.cos(a) * 50, vy: -60, l: .5, c: j % 2 ? '#c89aff' : '#ffffff' }) } }
    MBST.champ = (MBST.champ || 0) + L.length; sfx('roar', z.x, z.y, .7); return true },
};
// a champion goes back to normal (its boss died)
function mbChampEnd(w) { const C = w.mbc; if (!C) return; w.m0 = (w.m0 || 0) / C.k; w.hp = Math.min(w.hp, w.m0); w.spm = (w.spm || 1) / C.s; w.hr = C.hr; w.mbc = null }

// ---------- rush: a scream that sends every ordinary zombie on the map running at the players ----------
// Each runs "speed" × its normal speed for "seconds" (status effect rush: it replaces any other speed boost, nothing else
// is strengthened), glowing red. Meant to be rare: a long cooldown, and a rule that waits a while into the fight.
MBAB.rush = {
  label: 'Rush', doc: 'A long scream, then every ordinary zombie on the map runs at the players, twice its normal speed, glowing red, for a while. Nothing else about them is strengthened. A rare, powerful attack.',
  ws: 'roar', reach: () => 1e5,
  P: [mbN('speed', 'spd', 2, 1, 4, 'They run this many × their normal speed (it replaces other speed boosts)', { st: .05 }), mbN('seconds', 'sec', 10, 1, 30, 'How long, seconds', { st: .5 })],
  can() { return zs.some(w => w.hp > 0 && !w.mbo && !ZT[w.t].boss && !ZT[w.t].sv && !ZT[w.t].gh) },
  start(z, M, A) { let n = 0; for (const w of zs) { if (w.hp <= 0 || w.mbo || ZT[w.t].boss || ZT[w.t].sv || ZT[w.t].gh) continue; if (mbFxAdd(w, 'rush', A.spd, A.sec, z)) { w.mbov = w.mbov || z; n++ } }
    MBST.rush = (MBST.rush || 0) + 1; sfx('roar', z.x, z.y, 1); shk = Math.max(shk, .3); if (typeof FT != 'undefined') FT.push({ x: z.x, y: z.y - M.D.h - 24, t: 'RUSH!', c: '#ff3a2a', l: 1.4 });
    for (let j = 0; j < 24; j++) { const a = j / 24 * 6.283; pt.push({ x: z.x, y: z.y - M.D.h * .8, vx: Math.cos(a) * 160, vy: Math.sin(a) * 120, l: .6, c: j % 2 ? '#ff3a2a' : '#ffb0a0' }) } return true },
};

// ---------- flank: it sends groups of the zombies round it to come at its target from both sides ----------
// Up to "count" ordinary zombies within "radius" of it are split in two groups; each heads for a point "sideDistance" px
// to one side of its target (and a little beyond), faster (× speedScale), for up to "seconds" or until it gets there,
// then charges as usual. They carry a mark (miniboss/draw.js). The order goes the moment the boss dies.
MBAB.flank = {
  label: 'Flank', doc: 'Sends groups of the zombies round it to come at its target from both sides at once, faster, then charge. They carry a mark while they go.',
  ws: 'roar', reach: () => 1e5,
  P: [mbN('radius', 'rad', 420, 50, 1200, 'Zombies this close to it can be sent, px', { st: 10 }), mbN('count', 'n', 8, 2, 40, 'Most zombies sent each time', { st: 1 }),
    mbN('sideDistance', 'side', 170, 40, 600, 'How far to each side of its target they go, px', { st: 10 }), mbN('seconds', 'sec', 4, .5, 15, 'Longest they keep to it, seconds', { st: .5 }),
    mbN('speedScale', 'spd', 1.3, 1, 2.5, 'Their speed × while they go', { st: .05 })],
  can(z, M, A) { return mbZNear(z, A.rad) >= 2 },
  start(z, M, A, c) { const q = c.q; if (!q) return true; const gx = mbGX(z), gy = mbGY(z), ta = Math.atan2(q.y - gy, q.x - gx), L = zs.filter(w => w !== z && w.hp > 0 && !w.mbo && !ZT[w.t].boss && !ZT[w.t].sv && !ZT[w.t].gh && !(w.alt > 4) && Math.hypot(w.x - gx, w.y - gy) < A.rad).slice(0, A.n);
    // each goes to the side it is already on (seen from the line between the boss and its target), keeping the groups even
    const side = w => Math.sign(Math.cos(ta) * (w.y - gy) - Math.sin(ta) * (w.x - gx)) || 1; let nl = 0, nr = 0;
    for (const w of L) { let s = side(w); if (s > 0 && nr > nl + 1) s = -1; else if (s < 0 && nl > nr + 1) s = 1; if (s > 0) nr++; else nl++;
      w.mbf = { s, q, z, t: A.sec, d: A.side, a: ta }; mbFxAdd(w, 'rage', A.spd, A.sec, z); w.mbov = z }
    MBST.flank = (MBST.flank || 0) + L.length; sfx('roar', z.x, z.y, .6); return true },
};

// ---------- revive: it raises ordinary zombies killed near it a moment ago, for a while ----------
// Kills are kept for a few seconds (MBKILL, core.js). Each raised zombie (w.mbr = the boss) crumbles after "seconds", or
// when the boss dies; one raised already is never raised again, so there is no loop.
MBAB.revive = {
  label: 'Revive', doc: 'Raises ordinary zombies killed near it a moment ago. They crumble again after a while, or the moment the boss dies; a zombie is only ever raised once.',
  ws: 'roar', reach: () => 1e5,
  P: [mbN('count', 'n', 5, 1, 20, 'Most raised each time', { st: 1 }), mbN('withinSeconds', 'win', 10, 1, 30, 'Only zombies killed in the last this many seconds', { st: 1 }),
    mbN('radius', 'rad', 420, 50, 1200, 'Only zombies killed this close to it, px', { st: 10 }), mbN('seconds', 'sec', 12, 1, 60, 'How long a raised zombie lasts before it crumbles, seconds', { st: 1 }),
    mbN('healthShare', 'hpS', .6, .1, 1, 'A raised zombie\'s health × its full health', { st: .05 }), mbN('cap', 'cap', 10, 1, 40, 'Most of its raised zombies about at once', { st: 1 })],
  can(z, M, A) { return mbRevN(z) < A.cap && mbRevPick(z, A).length > 0 },
  start(z, M, A) { const L = mbRevPick(z, A).slice(0, Math.min(A.n, A.cap - mbRevN(z))); for (const k of L) { k.u = 1; const w = mk(k.k, k.x, k.y); w.hp = w.m0 = w.hp * A.hpS; w.mbr = z; w.rvT = A.sec; w.mbov = z;
      try { zRise(w) } catch (e) {} zs.push(w); MBREV.push(w); for (let j = 0; j < 8; j++) pt.push({ x: k.x, y: k.y, vx: (Math.random() - .5) * 60, vy: -40 - Math.random() * 60, l: .6, c: j % 2 ? '#b48aff' : '#e0d0ff' }) }
    MBST.rev = (MBST.rev || 0) + L.length; sfx('roar', z.x, z.y, .5); return true },
};

// ---------- scream: a sonic scream that dazes every player in reach ----------
// Players within "radius" get the status effect daze for strongSeconds + fadeSeconds: full strength at first, then it
// fades. While dazed: slowed (× slowValue at full strength), their shots scatter (± spreadDegrees), their own view shakes
// and blurs at the edges (miniboss/draw.js mbDazeDraw; strength × MBG.dazeV), sound is muffled and rings. Controls stay
// responsive. Walls do not stop it.
MBAB.scream = {
  label: 'Sonic scream', doc: 'It rears back and screams. Every player in reach is dazed for a few seconds: slowed, their shots scatter, their view shakes and blurs at the edges, sound is muffled and rings. It is strongest at first, then fades. Getting out of reach during the wind-up avoids it.',
  ws: 'roar', reach: A => A.rad, check: mbNeedsWarn,
  P: [mbN('radius', 'rad', 320, 60, 900, 'Players this close are dazed, px', { st: 10 }), mbN('strongSeconds', 'st', 1, .2, 5, 'Seconds at full strength', { st: .1 }), mbN('fadeSeconds', 'fd', 2, .2, 8, 'Seconds it then takes to fade away', { st: .1 }),
    mbN('slowValue', 'sv', .5, .1, 1, 'Speed × of a dazed player at full strength', { st: .05 }), mbN('spreadDegrees', 'spr', 14, 0, 45, 'A dazed player\'s shots scatter up to this many degrees either way at full strength', { st: 1 }),
    mbN('damage', 'dmg', 0, 0, 10, 'Damage to each player it dazes', { st: 1 })],
  start(z, M, A) { const gx = mbGX(z), gy = mbGY(z); let n = 0; for (const q of PL) { if (!alive(q) || Math.hypot(q.x - gx, q.y - gy) > A.rad) continue; if (A.dmg > 0) mbHitP(z, q, A.dmg);
      if (!mbFxAdd(q, 'daze', A.sv, A.st + A.fd, z)) continue; const e = q.fx.find(f => f.k == 'daze' && f.s === z); if (e) { e.t = A.st + A.fd; e.fd = A.fd; e.spr = A.spr } q.mbShk = Math.max(q.mbShk || 0, .7); n++ }
    M.scrT = MBCLK; M.scrR = A.rad; MBST.scream = (MBST.scream || 0) + 1; MBST.dazed = (MBST.dazed || 0) + n; sfx('roar', z.x, z.y, 1); shk = Math.max(shk, .15); if (n) mbDazeSnd(); return true },
};

// ---------- pull: it drags the players round it toward itself for a moment ----------
// Every player within "radius" (walls in the way stop it) is dragged up to "distance" px toward it over "seconds", never
// nearer than 40 px. They keep their controls and can walk against it.
MBAB.pull = {
  label: 'Pull', doc: 'For a moment it drags every player near it toward itself (the ground gives way under them). They keep their controls and can walk against it; walls in the way stop it.',
  ws: 'hard', reach: A => A.rad, check: mbNeedsWarn,
  P: [mbN('radius', 'rad', 240, 40, 700, 'Players this close are pulled, px', { st: 10 }), mbN('distance', 'dist', 90, 10, 400, 'How far each is dragged toward it, px', { st: 5 }), mbN('seconds', 'sec', .45, .1, 2, 'How long the pull lasts, seconds', { st: .05 })],
  start(z, M, A) { M.plT = 0; MBST.pull = (MBST.pull || 0) + 1; sfx('hard', z.x, z.y, .7); return false },
  tick(z, M, A, dt) { const gx = mbGX(z), gy = mbGY(z), g = { x: gx, y: gy }; M.plT += dt; for (const q of PL) { if (!alive(q)) continue; const d = Math.hypot(q.x - gx, q.y - gy); if (d > A.rad || d < 40 || !los(g, q)) continue;
      const s = Math.min(d - 40, A.dist * Math.max(0, Math.min(dt, A.sec - (M.plT - dt))) / A.sec); mbPush(q, (gx - q.x) / d * s, (gy - q.y) / d * s); if (Math.random() < .3) pt.push({ x: q.x, y: q.y + 10, vx: (gx - q.x) / d * 60, vy: -20, l: .3, c: '#6a4a30' }) }
    return M.plT >= A.sec },
};

// ---------- grab: it seizes a player in front of it and squeezes ----------
// After a wind-up (its arms spread: dodge it), the nearest player in its arc is seized (unless they broke free from a grab
// less than immunitySeconds ago). Held still in front of it, they take damage every tickSeconds. Every press of fire or a
// direction by that player alone (p.mbG, counted in the inp wrapper, core.js) fills their escape meter: "presses" breaks
// them free, and it reels for a moment. Teammates who shoot it make it let go once it loses releaseShare of its full
// health. Otherwise it lets go after "seconds" (throwDistance > 0: it throws them that far, for throwDamage).
function mbGrabFree(z, M, why) { const G = M.grb; if (!G) return; const q = G.q, A = G.A; M.grb = null; if (q) { q.mbG = null; q.mbGf = q.mbGm = 0; q.mbGI = MBCLK + (A ? A.imm : 2); if (q.fx) { q.fx = q.fx.filter(f => f.k != 'grab'); if (!q.fx.length) q.fx = null } }
  MBST['grab_' + why] = (MBST['grab_' + why] || 0) + 1; if (typeof FT != 'undefined' && q && why != 'dead') FT.push({ x: q.x, y: q.y - 34, t: why == 'escaped' ? 'BROKE FREE!' : why == 'shot' ? 'RELEASED!' : why == 'thrown' ? 'THROWN!' : 'LET GO', c: '#ffe27a', l: 1 }) }
MBAB.grab = {
  label: 'Grab', doc: 'It spreads its arms, then seizes the nearest player in front of it and squeezes: held still, they take damage now and then. Mashing fire or a direction breaks them free; teammates shooting it make it let go; otherwise it lets go after a while (or throws them). After breaking free a player can\'t be grabbed again for a few seconds.',
  ws: 'roar', reach: A => A.reach, check: mbNeedsWarn,
  P: [mbN('reach', 'reach', 80, 20, 250, 'Reach, px from its feet', { st: 2 }), mbN('arcDegrees', 'arc', 100, 20, 360, 'Arc in front of it, degrees', { st: 5 }),
    mbN('trackShare', 'track', .5, 0, 1, 'Share of the wind-up it still turns to follow its target', { st: .05 }),
    mbN('seconds', 'sec', 3, .5, 10, 'Longest it holds a player, seconds', { st: .1 }), mbN('damage', 'dmg', 1, 0, 10, 'Damage each squeeze', { st: 1 }), mbN('tickSeconds', 'tk', 1, .2, 5, 'Seconds between squeezes', { st: .05 }),
    mbN('presses', 'n', 12, 2, 60, 'Presses of fire or a direction a player needs to break free', { st: 1 }), mbN('releaseShare', 'rel', .05, 0, .5, 'Teammates make it let go once it loses this share of its full health while holding (0 = never)', { st: .01 }),
    mbN('immunitySeconds', 'imm', 3, 0, 15, 'After a grab a player can\'t be grabbed again for this long, seconds', { st: .5 }),
    mbN('reelSeconds', 'reel', .8, 0, 5, 'It reels (stunned) this long when a player breaks free, seconds', { st: .1 }),
    mbN('throwDistance', 'thr', 0, 0, 400, 'When time runs out it throws the player this far, px (0 = it just lets go)', { st: 10 }), mbN('throwDamage', 'thd', 0, 0, 10, 'Damage of the throw', { st: 1 })],
  can(z, M, A, c) { const q = c && c.q; return !q || !(q.mbGI > MBCLK) },
  wind(z, M, A, dt, c) { if (M.t < M.d * A.track) mbTurn(M, c.ta, dt, 1.5); return 0 },
  start(z, M, A) { const gx = mbGX(z), gy = mbGY(z), g = { x: gx, y: gy }; let best = null, bd = 1e9;
    for (const q of PL) { if (!alive(q) || q.mbG || q.mbGI > MBCLK || !mbInArc(z, M, A, q.x, q.y, 8) || !los(g, q)) continue; const d = Math.hypot(q.x - gx, q.y - gy); if (d < bd) { bd = d; best = q } }
    sfx('swipe', z.x, z.y, .8); if (!best) return true;
    M.grb = { q: best, A, t: 0, tk: 0, h0: z.hp, need: A.n }; best.mbG = { z, n: 0, need: A.n }; best.mbGf = 1; best.mbGm = 1; mbFxAdd(best, 'grab', 0, A.sec + 1, z); MBST.grab = (MBST.grab || 0) + 1; sfx('hard', best.x, best.y, .9); return false },
  tick(z, M, A, dt) { const G = M.grb; if (!G) return true; const q = G.q; if (!alive(q)) { mbGrabFree(z, M, 'dead'); return true }
    G.t += dt; const hx = z.x + Math.cos(M.fa) * (M.D.r + 12), hy = z.y + M.D.fy - 12 + Math.sin(M.fa) * (M.D.r + 12) * .6; q.x = hx; q.y = hy;
    if ((G.tk += dt) >= A.tk) { G.tk -= A.tk; q.inv = 0; mbHitP(z, q, A.dmg); sfx('hard', q.x, q.y, .5); shk = Math.max(shk, .05) }
    if (q.mbG.n >= G.need) { mbGrabFree(z, M, 'escaped'); if (A.reel > 0) { M.atk = null; M.seq = []; mbGo(z, 'stun', A.reel) } return true }
    if (A.rel > 0 && G.h0 - z.hp >= z.mh * A.rel) { mbGrabFree(z, M, 'shot'); return true }
    if (G.t >= A.sec) { if (A.thr > 0) { const a = M.fa; mbGrabFree(z, M, 'thrown'); q.inv = 0; if (A.thd > 0) mbHitP(z, q, A.thd); mbPush(q, Math.cos(a) * A.thr, Math.sin(a) * A.thr); shk = Math.max(shk, .15) } else mbGrabFree(z, M, 'held'); return true }
    return false },
  end(z, M) { if (M.grb) mbGrabFree(z, M, 'held') },
};

// ---------- hazard: a zone on the ground that affects players standing in it ----------
const MBHAZ = { slow: [.3, 1], acid: [0, 4], toxic: [0, 4] };
MBAB.hazard = {
  label: 'Hazard zone', doc: 'Leaves a zone on the ground for a while, at its own feet or under its target. Players standing in it get a status effect: "slow" (value = × their speed, 0.55 = just over half speed), or "acid" / "toxic" (value = damage a second). It leaves when its time is up.',
  P: [mbE('at', 'at', 'self', ['self', 'target'], 'Where: self (its own feet) or target (under its target)'), mbN('radius', 'r', 120, 20, 300, 'Radius of the zone, px', { st: 5 }), mbN('seconds', 't', 6, .5, 20, 'Seconds the zone lasts', { st: .5 }),
    mbE('effect', 'fx', 'slow', Object.keys(MBHAZ), 'Which effect: slow, acid or toxic'), mbN('value', 'v', .55, 0, 4, 'Strength (its meaning depends on the effect)', { st: .05 })],
  check(A) { const L = MBHAZ[A.fx]; if (L && (A.v < L[0] || A.v > L[1])) return 'for "' + A.fx + '" the value must be ' + L[0] + ' to ' + L[1]; return A.fx != 'slow' && A.v > 0 && !(A.wind >= MBWARN) ? 'a zone that damages players needs a wind-up of at least ' + MBWARN + ' seconds' : '' },
  start(z, M, A, c) { const q = c.q; mbZone(A.at == 'target' ? q.x : mbGX(z), A.at == 'target' ? q.y + 12 : mbGY(z), A.r, A.t, A.fx, A.v); sfx('hard', z.x, z.y, .7); return true },
};
MBFXC.slow = '#b09cff'; MBFXC.web = '#e8e8f0';

// ---------- charge: it plants its feet, then runs in a nearly straight line ----------
// It hits every player and ordinary zombie in its lane once, smashes breakable props it meets, and stops when it has
// run its distance or meets something solid. Meeting something solid stuns it (stunSeconds; 0 = it just stops) and
// raises the 'wall' event for its rules. It can only turn a little while charging (steerDegrees a second).
// how far a boss could run from where it stands toward angle a before something solid (not a breakable prop), up to max px
function mbLaneFree(z, M, a, max) { const gx = mbGX(z), gy = mbGY(z), ux = Math.cos(a), uy = Math.sin(a), r0 = M.D.r + 8;
  for (let d = 0; d < max; d += 8) { const x = gx + ux * (r0 + d), y = gy + uy * (r0 + d); if (wlAt(x, y).some(w => !mbBrk(w) && x > w[0] && x < w[0] + w[2] && y > w[1] && y < w[1] + w[3])) return d } return max }
// the heading of a charge after s px: straight, a zigzag across its aim line, or one big curve that bows out to a side
// and comes back to the line. sg (1 or -1) is the side it starts toward; it alternates from one charge to the next
const mbChSide = M => (M.cn | 0) % 2 ? 1 : -1;
// A curve is aimed to cross its aim line where its target stood when the aim locked (tl px away), then runs on straight.
const mbChLen = (A, tl) => { const b = (A.bend || 0) * Math.PI / 180; return Math.max(120, Math.min(A.dist, (tl || A.dist) * b / Math.max(.2, Math.sin(b)))) };
function mbChHead(A, fa0, sg, s, tl) { const b = (A.bend || 0) * Math.PI / 180; if (A.path == 'curve') return fa0 + sg * b * (1 - 2 * Math.min(1, s / mbChLen(A, tl))); if (A.path == 'zigzag') { const L = Math.max(30, A.zl || 110); const k = 1 / Math.max(.05, A.zr ?? .5); return fa0 + sg * b * Math.max(-1, Math.min(1, k * Math.cos(Math.PI * s / L))) } return fa0 }
MBAB.charge = {
  label: 'Charge', doc: 'After its wind-up it runs fast in a nearly straight line (the lane is marked on the ground during the wind-up). It hits each player and ordinary zombie in its way once and smashes breakable props. If it runs into a wall or another solid thing it is stunned for "stunSeconds" (0 = it just stops) and rules with "on": "wall" are looked at. Players dodge by stepping out of the lane, and can bait it into walls.',
  ws: 'dashwarn', reach: A => A.dist, check: mbNeedsWarn,
  // it never starts a charge with something solid right in front of it: it needs a clear run for at least half the way
  // to its target (and 90 px), so it walks round a wall first instead of ramming it again and again
  can(z, M, A, c) { const need = Math.max(90, Math.min(c.d, A.dist) * .5); return mbLaneFree(z, M, c.ta, need) >= need },
  P: [mbN('speed', 'spd', 420, 100, 900, 'Speed of the charge, px a second (a survivor runs at about 170)', { st: 10 }), mbN('distance', 'dist', 420, 80, 900, 'How far it runs, px', { st: 10 }),
    mbN('steerDegrees', 'steer', 25, 0, 180, 'How much it can turn toward its target while charging, degrees a second (0 = dead straight)', { st: 1 }),
    mbN('halfWidth', 'w', 30, 10, 80, 'Half the width of its lane, px', { st: 1 }), mbN('trackShare', 'track', .6, 0, 1, 'Share of the wind-up it still turns to line up on its target; after that its lane is fixed', { st: .05 }), mbN('aimSpeed', 'aim', 0, 0, 20, 'How fast it turns to line up during the wind-up, radians a second (0 = its ordinary turnSpeed). Raise it for follow-up charges that must turn right round', { st: .5 }), mbN('damage', 'dmg', 2, 0, 10, 'Damage to players', { st: 1 }), mbN('zombieDamage', 'zd', 20, 0, 200, 'Damage to ordinary zombies', { st: 1 }),
    mbE('shape', 'path', 'straight', ['straight', 'zigzag', 'curve'], 'The shape of its run: straight (it can steer a little), zigzag (it cuts from side to side across its aim line) or curve (one big bow out to a side and back). Zigzags and curves cannot steer; the side they start toward alternates'),
    mbN('bendDegrees', 'bend', 35, 5, 80, 'Zigzag: the angle of each leg off its aim line. Curve: how far off the line it starts (it ends the same angle the other way). Degrees', { st: 1 }), mbN('zigzagLength', 'zl', 110, 30, 400, 'Zigzag: the length of each leg, px', { st: 5 }), mbN('zigzagRounding', 'zr', .5, 0, 1, 'Zigzag: how rounded its turns are (0 = sharp points, 1 = one smooth snaking wave)', { st: .05 }),
    mbN('propDamage', 'prop', 60, 0, 500, 'Damage to a breakable prop it runs into (one that survives it counts as solid)', { st: 5 }), mbN('stunSeconds', 'stun', 2.5, 0, 8, 'Seconds it is stunned after running into something solid (0 = not stunned)', { st: .1 })],
  wind(z, M, A, dt, c) { if (M.t <= dt * 1.5 || M.t < M.d * (A.track ?? 0)) M.chl = c.d; return 0 },   // how far its target is, until its aim locks
  start(z, M, A) { M.ch = { d: 0, x: z.x, y: z.y, hit: new Set(), slow: 0, fa0: M.fa, sg: mbChSide(M), tl: M.chl }; if (A.path && A.path != 'straight') M.fa = mbChHead(A, M.fa, M.ch.sg, 0, M.chl); sfx('charge', z.x, z.y); return false },
  tick(z, M, A, dt, c) {
    const H = M.ch; if (!H) return true; const gx = mbGX(z), gy = mbGY(z), mv = Math.hypot(z.x - H.x, z.y - H.y); H.d += mv; H.x = z.x; H.y = z.y;
    if (H.d >= A.dist || M.t > A.dist / A.spd * 1.6 + .4) return true;
    if (A.path && A.path != 'straight') M.fa = mbAng(mbChHead(A, H.fa0, H.sg, H.d, H.tl)); else { const st = A.steer * Math.PI / 180 * dt, da = mbAng(c.ta - M.fa); M.fa = mbAng(M.fa + Math.max(-st, Math.min(st, da))) }
    const ux = Math.cos(M.fa), uy = Math.sin(M.fa), px = gx + ux * (M.D.r + 8), py = gy + uy * (M.D.r + 8), inW = w => px > w[0] && px < w[0] + w[2] && py > w[1] && py < w[1] + w[3];
    // what is right ahead: breakable props take the hit; anything still standing there is solid. Also solid: it has
    // stopped moving (the shared step holds it out of walls its side has caught)
    let solid = false; for (const w of wlAt(px, py)) { if (!inW(w)) continue; if (mbBrk(w) && A.prop > 0) { try { prHit(w.po, { d: A.prop, x: px, y: py, vx: ux * 300, vy: uy * 300 }) } catch (e) {} } }
    if (wlAt(px, py).some(inW)) solid = true; if (M.t > .15 && mv < A.spd * dt * .25 && z.spm !== 0) { if (++H.slow >= 3) solid = true } else H.slow = 0;
    if (solid) { sfx('slam', z.x, z.y); shk = Math.max(shk, .22); M.fl = .25; for (let i = 0; i < 16; i++) { const a = M.fa + Math.PI + (Math.random() - .5) * 2; pt.push({ x: px, y: py, vx: Math.cos(a) * (60 + Math.random() * 90), vy: Math.sin(a) * 80 - 40, l: .45, c: i % 2 ? '#8a7a68' : '#b8a890' }) }
      M.evq = 'wall'; MBST.crash++; if (A.stun > 0) { mbGo(z, 'stun', A.stun); return false } return true }
    for (const q of PL) if (alive(q) && !H.hit.has(q) && Math.hypot(q.x - gx, q.y + 12 - gy) < A.w + 10) { H.hit.add(q); mbHitP(z, q, A.dmg) }
    for (const w of zs) { if (w === z || w.hp <= 0 || H.hit.has(w) || ZT[w.t].boss || ZT[w.t].sv || w.alt > 4) continue; if (Math.hypot(w.x - gx - ux * 24, w.y - gy - uy * 24) < A.w + ZT[w.t].r + 6) { H.hit.add(w); const s = (w.x - gx) * -uy + (w.y - gy) * ux > 0 ? 1 : -1; mbHitZ(z, w, A.zd, (ux * .5 - uy * s) * 340, (uy * .5 + ux * s) * 340) } }
    if (Math.random() < dt * 30) pt.push({ x: gx - ux * 10, y: gy - uy * 10, vx: -ux * 30, vy: -20, l: .35, c: '#a89878' });
    M.ma = M.fa; M.mk = A.spd / Math.max(1, M.D.sp); return false;
  },
  end(z, M) { M.ch = null; M.cn = (M.cn | 0) + 1 },
};
