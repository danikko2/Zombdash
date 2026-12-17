//# miniboss/juggernaut.js — Archetype 2: the Juggernaut family (Juggernaut, Behemoth, Titan), as a boss definition
// An enormous zombie with natural bone armour. Slow, deliberate; heavy melee; most damage glances off its armour. Sustained
// fire builds its stagger meter (separate from health); when it fills, it drops to one knee and a bright weak point on the
// back of its neck opens for a few seconds. It takes a lot of fire to pop; popping it tears off a big share of its health
// (not a kill), and once popped it grows back as two spots at the next kneel. Then it stands and fights on, a little
// harder to stagger each time. Shot from the front for long enough, it raises its forearms (guard).
// Behemoth: heavier armour, more stagger needed, a wide sweep, shorter windows. Titan: tougher still, and a telegraphed
// shockwave as it stands up; two Titans can come together late on. No summoning (the old Juggernaut's Runners are gone).
// Every number is a starting value for playtesting (Game Balance → Mini-bosses).
//
// This is the same format a community boss uses (docs/BOSS-FORMAT.md): "base" is what all three tiers share, each tier
// lists what it changes. Nothing below is code: the family is built from the ability library (melee, shockwave, guard)
// and behaviour rules, and loaded through the same checker as any other definition.
const MBJUG = {
  format: 'zombdash-boss', version: 1, id: 'jug', name: 'Juggernaut',
  base: {
    voice: 'roar', maxAtOnce: 3,
    weakPoints: [{ id: 'neck', radius: 9, damageScale: 1, popDamage: 500, popHealthShare: .2, spots: 1, regrowSpots: 2, spacing: 18, hitFromBehindDegrees: 110, behind: 8, height: .8, heightKneeling: .6, openIn: ['stagger'] }],
    abilities: {
      smash: { kind: 'melee', arcDegrees: 110, trackShare: .5, damage: 3 },
      guard: { kind: 'guard', windup: 0, recovery: 0 },
    },
    behavior: [
      { id: 'smash', use: 'smash', when: { withinReach: .92, angleDegrees: { lt: 34.4 } }, priority: 30 },
    ],
  },
  tiers: [
    { name: 'Juggernaut', health: 3000, speed: 46, scrap: 200, hitColor: '#9a9890', turnSpeed: 2.4, armor: .87, propDamage: 6, holdDistance: 40, spawnSeconds: .9,
      size: { wallRadius: 22, hitRadius: 42, footprint: 20, feetOffset: 40, height: 106, width: 52 },
      art: { body: 'brute', scale: 2.4, tint: 'rgba(118,122,128,.55)', bone: '#d9d2bc' },
      stagger: { max: 55, drainPerSecond: 8, drainDelay: 1.5, growth: 1.15, growthMax: 1.6, kneelSeconds: 4.5, standUpSeconds: .9 },
      abilities: {
        smash: { reach: 92, lungeDistance: 55, windup: .85, zombieDamage: 8, recovery: .8, cooldown: 2.2 },
        guard: { seconds: 1.6, cooldown: 7, moveScale: .55, damageScale: .5, staggerScale: .4 } },
      behavior: [{ id: 'guard', use: 'guard', when: { frontDamage: { gte: 30 } }, priority: 60 }] },
    { name: 'Behemoth', health: 5100, speed: 48, scrap: 300, hitColor: '#8e8a80', turnSpeed: 2.2, armor: .89, propDamage: 9, holdDistance: 44, spawnSeconds: .9,
      size: { wallRadius: 24, hitRadius: 46, footprint: 22, feetOffset: 44, height: 115, width: 56 },
      art: { body: 'brute', scale: 2.6, tint: 'rgba(104,100,96,.6)', bone: '#e2d8b8' },
      stagger: { max: 80, drainPerSecond: 10, drainDelay: 1.3, growth: 1.2, growthMax: 1.8, kneelSeconds: 3.2, standUpSeconds: .8 },
      weakPoints: [{ id: 'neck', radius: 8, damageScale: 1, popDamage: 740, popHealthShare: .18, spots: 1, regrowSpots: 2, spacing: 18, hitFromBehindDegrees: 105, behind: 9, height: .8, heightKneeling: .6, openIn: ['stagger'] }],
      abilities: {
        smash: { reach: 98, lungeDistance: 65, windup: .8, zombieDamage: 10, recovery: .75, cooldown: 2.4 },
        sweep: { kind: 'melee', reach: 110, arcDegrees: 220, windup: .7, trackShare: .3, damage: 2, zombieDamage: 8, recovery: .7, cooldown: 3.2 },
        guard: { seconds: 1.8, cooldown: 6, moveScale: .6, damageScale: .45, staggerScale: .35 } },
      behavior: [
        { id: 'guard', use: 'guard', when: { frontDamage: { gte: 34 } }, priority: 60 },
        { id: 'sweepMany', use: 'sweep', when: { playersNear: { reachScale: 1, gte: 2 } }, priority: 41 },
        { id: 'sweepSide', use: 'sweep', when: { withinReach: 1, angleDegrees: { gt: 40.1 } }, priority: 40 },
        { id: 'sweepClose', use: 'sweep', when: { withinReach: .7 }, priority: 20 }] },
    { name: 'Titan', health: 10800, speed: 50, scrap: 400, hitColor: '#7c776c', turnSpeed: 2.2, armor: .9, propDamage: 12, holdDistance: 48, spawnSeconds: 1,
      size: { wallRadius: 26, hitRadius: 49, footprint: 24, feetOffset: 47, height: 124, width: 60 },
      art: { body: 'brute', scale: 2.8, tint: 'rgba(92,86,80,.62)', bone: '#efe2bc' },
      stagger: { max: 110, drainPerSecond: 12, drainDelay: 1.2, growth: 1.2, growthMax: 2, kneelSeconds: 2.8, standUpSeconds: .7 },
      weakPoints: [{ id: 'neck', radius: 8, damageScale: 1, popDamage: 1350, popHealthShare: .16, spots: 1, regrowSpots: 2, spacing: 18, hitFromBehindDegrees: 100, behind: 10, height: .8, heightKneeling: .6, openIn: ['stagger'] }],
      abilities: {
        smash: { reach: 104, lungeDistance: 75, windup: .75, zombieDamage: 12, recovery: .7, cooldown: 2.4 },
        sweep: { kind: 'melee', reach: 118, arcDegrees: 220, windup: .65, trackShare: .3, damage: 2, zombieDamage: 10, recovery: .7, cooldown: 3 },
        quake: { kind: 'shockwave', radius: 190, speed: 260, thickness: 30, damage: 2, zombieDamage: 10, windup: 1, recovery: .6, cooldown: 0 },
        guard: { seconds: 2, cooldown: 6, moveScale: .6, damageScale: .4, staggerScale: .3 } },
      behavior: [
        { id: 'guard', use: 'guard', when: { frontDamage: { gte: 38 } }, priority: 60 },
        { id: 'sweepMany', use: 'sweep', when: { playersNear: { reachScale: 1, gte: 2 } }, priority: 41 },
        { id: 'sweepSide', use: 'sweep', when: { withinReach: 1, angleDegrees: { gt: 40.1 } }, priority: 40 },
        { id: 'sweepClose', use: 'sweep', when: { withinReach: .7 }, priority: 20 },
        { id: 'quakeOnGetup', use: 'quake', on: 'getup' }] },
  ],
  encounter: { bosses: 1, supportShare: .35, pairLate: true },
};
{ const r = mbLoad(MBJUG, { official: 1 }); if (!r.ok) throw new Error('miniboss/juggernaut.js is not a valid boss definition: ' + r.errors.join(' · ')) }
