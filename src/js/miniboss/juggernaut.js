//# miniboss/juggernaut.js — Archetype 2: the Juggernaut family (Juggernaut, Behemoth, Titan)
// An enormous zombie with natural bone armour. Slow, deliberate; heavy melee; most damage glances off its armour. Sustained
// fire builds its stagger meter (separate from health); when it fills, it drops to one knee and a bright weak point on the
// back of its neck opens for a few seconds. It takes a lot of fire to pop; popping it tears off a big share of its health
// (not a kill), and once popped it grows back as two spots at the next kneel. Then it stands and fights on, a little harder to stagger each time.
// Behemoth: heavier armour, more stagger needed, a wide sweep, shorter windows. Titan: tougher still, and a telegraphed
// shockwave as it stands up; two Titans can come together late on. No summoning (the old Juggernaut's Runners are gone).
// Every number is a starting value for playtesting (Game Balance → Mini-bosses).
//
// Tier fields (the framework reads these; any archetype can use them):
//   n name · hp health at the tier's first wave · sp walking speed · v scrap · c colour of its hit bits · voice (sound)
//   r wall radius (its ground point, the feet) · hr bullet hit radius (round its middle) · foot crowd footprint half-width
//   fy feet below its middle (px) · h, w drawn size (px) · art: placeholder look (scale of the Brute body, tint, bone colour)
//   turn how fast it turns (radians a second) · armor share of body damage its armour takes away (0-1)
//   stg stagger meter: max, regen (a second, after delay seconds unhit), ramp (× max after each stagger, up to rampMax)
//   vuln seconds kneeling (the weak point open) · getup seconds standing up · spawnT seconds it roars on arrival
//   guard forearms up when shot from the front: trig (front damage in about a second), t seconds, cd cooldown,
//         move × speed, dmgK × front body damage, stgK × front stagger
//   wp weak points, each made of spots: id, r radius of a spot, mult × damage each hit does to the boss (no armour),
//      hp damage it takes to pop a spot (grows with the boss's health), pop share of the boss's full health lost when a
//      spot pops, n spots at first, regrow spots that grow back (at its next kneel) once all are popped, side px between
//      spots, from (degrees either side of straight behind that can hit it), back (px behind its middle), up / upK
//      (height above the feet as a share of its drawn height: standing / kneeling), in (states it is open in)
//   atk attacks by name (k = kind in MBK, miniboss/core.js): arc = melee arc (reach, arc degrees, wind, track = share of
//       the wind-up it still turns, dmg, zd damage to zombies, rec, cd); wave = shockwave travelling outward (rad, spd px a
//       second, band px thick, dmg, zd, wind, rec)
//   onGetup attack used as it stands up · prop damage a second to breakable props in its way · max most at once
//   hold: it stops walking this close to its target (px, from its feet) · bite: contact damage (0 = none: it hurts only with attacks)
const MBJ = mbArch('jug', {
  n: 'Juggernaut',
  states: ['spawn', 'pursue', 'guard', 'wind', 'act', 'rec', 'stagger', 'getup', 'stun', 'dying'],
  tiers: [
    { n: 'Juggernaut', hp: 360, sp: 46, v: 200, c: '#9a9890', voice: 'roar', r: 22, hr: 42, foot: 20, fy: 40, h: 106, w: 52,
      art: { scale: 2.4, tint: 'rgba(118,122,128,.55)', bone: '#d9d2bc' },
      turn: 2.4, armor: .87, stg: { max: 55, regen: 8, delay: 1.5, ramp: 1.15, rampMax: 1.6 }, vuln: 4.5, getup: .9, spawnT: .9,
      guard: { trig: 30, t: 1.6, cd: 7, move: .55, dmgK: .5, stgK: .4 },
      wp: [{ id: 'neck', r: 9, mult: 1, hp: 60, pop: .2, n: 1, regrow: 2, side: 18, from: 110, back: 8, up: .8, upK: .6, in: ['stagger'] }],
      atk: { smash: { k: 'arc', reach: 74, arc: 110, wind: .85, track: .5, dmg: 3, zd: 8, rec: .8, cd: 2.2 } },
      prop: 6, hold: 40, max: 3 },
    { n: 'Behemoth', hp: 630, sp: 48, v: 300, c: '#8e8a80', voice: 'roar', r: 24, hr: 46, foot: 22, fy: 44, h: 115, w: 56,
      art: { scale: 2.6, tint: 'rgba(104,100,96,.6)', bone: '#e2d8b8' },
      turn: 2.2, armor: .89, stg: { max: 80, regen: 10, delay: 1.3, ramp: 1.2, rampMax: 1.8 }, vuln: 3.2, getup: .8, spawnT: .9,
      guard: { trig: 34, t: 1.8, cd: 6, move: .6, dmgK: .45, stgK: .35 },
      wp: [{ id: 'neck', r: 8, mult: 1, hp: 90, pop: .18, n: 1, regrow: 2, side: 18, from: 105, back: 9, up: .8, upK: .6, in: ['stagger'] }],
      atk: { smash: { k: 'arc', reach: 80, arc: 110, wind: .8, track: .5, dmg: 3, zd: 10, rec: .75, cd: 2.4 },
             sweep: { k: 'arc', reach: 92, arc: 220, wind: .7, track: .3, dmg: 2, zd: 8, rec: .7, cd: 3.2 } },
      prop: 9, hold: 44, max: 3 },
    { n: 'Titan', hp: 960, sp: 50, v: 400, c: '#7c776c', voice: 'roar', r: 26, hr: 49, foot: 24, fy: 47, h: 124, w: 60,
      art: { scale: 2.8, tint: 'rgba(92,86,80,.62)', bone: '#efe2bc' },
      turn: 2.2, armor: .9, stg: { max: 110, regen: 12, delay: 1.2, ramp: 1.2, rampMax: 2 }, vuln: 2.8, getup: .7, spawnT: 1,
      guard: { trig: 38, t: 2, cd: 6, move: .6, dmgK: .4, stgK: .3 },
      wp: [{ id: 'neck', r: 8, mult: 1, hp: 120, pop: .16, n: 1, regrow: 2, side: 18, from: 100, back: 10, up: .8, upK: .6, in: ['stagger'] }],
      atk: { smash: { k: 'arc', reach: 86, arc: 110, wind: .75, track: .5, dmg: 3, zd: 12, rec: .7, cd: 2.4 },
             sweep: { k: 'arc', reach: 98, arc: 220, wind: .65, track: .3, dmg: 2, zd: 10, rec: .7, cd: 3 },
             quake: { k: 'wave', rad: 190, spd: 260, band: 30, dmg: 2, zd: 10, wind: 1, rec: .6, cd: 0 } },
      onGetup: 'quake', prop: 12, hold: 48, max: 3 },
  ],
  // which attack now (null: keep walking). c: { d ground distance to the target, da its angle off the facing (radians),
  // n(r) how many players stand within r }
  pick(z, M, c) {
    const A = M.D.atk, S = A.sweep, H = A.smash;
    if (S && !(M.cd.sweep > 0) && (c.n(S.reach) >= 2 || (c.d < S.reach && Math.abs(c.da) > .7))) return 'sweep';
    if (H && !(M.cd.smash > 0) && c.d < H.reach * .92 && Math.abs(c.da) < .6) return 'smash';
    if (S && !(M.cd.sweep > 0) && c.d < S.reach * .7) return 'sweep';
    return null;
  },
});
