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
];
const MBAB = {};
const mbReach = A => { const K = A && MBAB[A.k]; return K && K.reach ? K.reach(A) : 0 };
// the least warning a damaging ability must give (players must be able to see it coming)
const MBWARN = .2;
const mbNeedsWarn = A => A.dmg > 0 && !(A.wind >= MBWARN) ? 'an ability that damages players needs a wind-up of at least ' + MBWARN + ' seconds' : '';

// ---------- melee: a swing that hits everything in an arc in front of it ----------
MBAB.melee = {
  label: 'Melee swing', doc: 'Hits every player (and ordinary zombie) inside an arc in front of the boss. A narrow arc is a smash; a wide one is a sweep.',
  ws: 'swoosh', reach: A => A.reach, check: mbNeedsWarn,
  P: [mbN('reach', 'reach', 74, 10, 320, 'Reach, px from its feet', { st: 1 }), mbN('arcDegrees', 'arc', 110, 10, 360, 'Arc, degrees (360 = all round)', { st: 5 }),
    mbN('trackShare', 'track', .5, 0, 1, 'Share of the wind-up it still turns to follow its target (0 = aim is locked at once)', { st: .05 }),
    mbN('damage', 'dmg', 2, 0, 10, 'Damage to players', { st: 1 }), mbN('zombieDamage', 'zd', 8, 0, 200, 'Damage to ordinary zombies', { st: 1 })],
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
  label: 'Shockwave', doc: 'A ring that starts at the boss\'s feet and travels outward. It hits each player it passes once; walls stop it.',
  ws: 'slam', reach: A => A.rad, check: mbNeedsWarn,
  P: [mbN('radius', 'rad', 190, 20, 640, 'How far the ring travels, px', { st: 5 }), mbN('speed', 'spd', 260, 20, 1500, 'Speed of the ring, px a second', { st: 10 }),
    mbN('thickness', 'band', 30, 4, 120, 'Thickness of the ring, px', { st: 2 }),
    mbN('damage', 'dmg', 2, 0, 10, 'Damage to players', { st: 1 }), mbN('zombieDamage', 'zd', 10, 0, 200, 'Damage to ordinary zombies', { st: 1 })],
  start(z, M, A) { M.wv = { x: mbGX(z), y: mbGY(z), r: 0, hit: new Set() }; sfx('slam', z.x, z.y); shk = Math.max(shk, .2);
    for (const q of PL) if (alive(q) && Math.hypot(q.x - M.wv.x, q.y - M.wv.y) < A.rad) q.mbShk = Math.max(q.mbShk || 0, .45); return false },
  tick(z, M, A, dt) { const W = M.wv; if (!W) return true; const r0 = W.r; W.r = Math.min(A.rad, W.r + A.spd * dt); const hb = (A.band || 24) / 2, g = { x: W.x, y: W.y };
    for (const q of PL) { if (!alive(q) || W.hit.has(q)) continue; const d = Math.hypot(q.x - W.x, q.y - W.y); if (d <= W.r + hb && d >= r0 - hb) { W.hit.add(q); if (los(g, q)) mbHitP(z, q, A.dmg) } }
    for (const w of zs) { if (w === z || w.hp <= 0 || W.hit.has(w) || ZT[w.t].boss || ZT[w.t].sv || w.alt > 4) continue; const d = Math.hypot(w.x - W.x, w.y - W.y);
      if (d <= W.r + hb && d >= r0 - hb) { W.hit.add(w); if (los(g, w)) { const a = Math.atan2(w.y - W.y, w.x - W.x); mbHitZ(z, w, A.zd, Math.cos(a) * 380, Math.sin(a) * 380) } } }
    if (Math.random() < dt * 40) { const a = Math.random() * 6.283; pt.push({ x: W.x + Math.cos(a) * W.r, y: W.y + Math.sin(a) * W.r * .75, vx: Math.cos(a) * 40, vy: -30, l: .3, c: '#a89878' }) }
    if (W.r >= A.rad) { M.wv = null; return true } return false },
  end(z, M) { M.wv = null },
};

// ---------- guard: forearms up; shots from the front do less ----------
MBAB.guard = {
  label: 'Guard', doc: 'Raises its guard for a few seconds and keeps walking, slower. While it is up, shots from the front do less damage and build less stagger; shots from the side or behind are not affected.',
  P: [mbN('seconds', 't', 1.6, .2, 12, 'Seconds the guard stays up', { st: .1 }), mbN('moveScale', 'move', .55, 0, 1, 'Speed × while guarding', { st: .05 }),
    mbN('damageScale', 'dmgK', .5, 0, 1, 'Front damage × while guarding', { st: .05 }), mbN('staggerScale', 'stgK', .4, 0, 1, 'Front stagger × while guarding', { st: .05 })],
  start(z, M, A) { M.grd = A; sfx('armor', z.x, z.y, .6); return false },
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
const MBFXC = { resist: '#9fd8ff', heal: '#7dff8a', rage: '#ff5a3a', slow: '#b09cff', acid: '#b6e04a', toxic: '#6fd06a' };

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
