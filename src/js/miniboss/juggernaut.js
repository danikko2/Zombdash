//# miniboss/juggernaut.js — Archetype 2: the Juggernaut family (Juggernaut, Behemoth, Titan), as a boss definition
// An enormous zombie with natural bone armour. Slow, deliberate; heavy melee; most damage glances off its armour. Sustained
// fire builds its stagger meter (separate from health); when it fills, it drops to one knee and a bright weak point on the
// back of its neck opens for a few seconds. It takes a lot of fire to pop; popping it tears off a big share of its health
// (not a kill), and once popped it grows back as two spots at the next kneel. Then it stands and fights on, a little
// harder to stagger each time. Shot from the front for long enough, it raises its forearms (guard).
// Behemoth: heavier armour, more stagger needed, a wide sweep, shorter windows. Titan: tougher still, and a telegraphed
// shockwave as it stands up; two Titans can come together late on. No summoning (the old Juggernaut's Runners are gone).
// Added after the director's playtest (Dec 16): its armour stores the energy of the bullets it stops (a blue glow and a blue
// bar) and, full, releases it back at the players in a forward burst; shot hard from the front it braces (feet planted,
// forearms up: front fire does almost nothing and charges it fast) and then releases; after a release its armour
// overheats and opens for a few seconds (glowing vents: shoot it now); the further players keep away the faster it walks
// (never a run); shots on its raised guard can ricochet back; it throws nearby ordinary zombies at players who keep away;
// and popping its neck sends it into a rage. Every one of these is a "feature" that can be switched off tier by tier
// (Game Balance → Boss abilities).
// Director, Dec 19 (after seeing its sheet art): the family walks about a quarter slower (40 / 42 / 44, was 54 / 56 / 58)
// and takes half as much again before it kneels (stagger 85 / 120 / 165, was 55 / 80 / 110).
// Director, Dec 21: the Behemoth and Titan start with two neck parasites and grow back three once they're popped.
// Every number is a starting value for playtesting (Game Balance → Mini-bosses).
//
// This is the same format a community boss uses (docs/BOSS-FORMAT.md): "base" is what all three tiers share, each tier
// lists what it changes. Nothing below is code: the family is built from the ability library (melee, shockwave, guard)
// and behaviour rules, and loaded through the same checker as any other definition.
const MBJUG = {
  format: 'zombdash-boss', version: 1, id: 'jug', name: 'Juggernaut',
  base: {
    voice: 'roar', maxAtOnce: 3,
    weakPoints: [{ id: 'neck', radius: 9, damageScale: 1, popDamage: 250, popHealthShare: .2, spots: 1, regrowSpots: 2, spacing: 18, hitFromBehindDegrees: 110, behind: 8, height: .8, heightKneeling: .6, openIn: ['stagger'] }],
    pursuit: { fromDistance: 160, fullDistance: 420, maxScale: 1.7, rampSeconds: 3 },
    kinetic: { gain: 1, full: 380 },
    overheat: { seconds: 4, armorScale: .3 },
    bounce: { share: .3, damage: 1, speed: 380 },
    abilities: {
      smash: { kind: 'melee', arcDegrees: 110, trackShare: .5, damage: 3 },
      sweep: { kind: 'melee', arcDegrees: 220, trackShare: .3, damage: 2, recovery: .7 },
      guard: { kind: 'guard', windup: 0, recovery: 0 },
      quake: { kind: 'shockwave', speed: 260, thickness: 30, damage: 2, windup: 1, recovery: .6, cooldown: 0 },
      release: { kind: 'shockwave', arcDegrees: 80, trackShare: .8, radius: 300, speed: 480, thickness: 34, damage: 2, zombieDamage: 20, windup: .9, recovery: 1.4, cooldown: 3, energyCost: 1 },
      brace: { kind: 'guard', brace: true, seconds: 2.2, moveScale: 0, damageScale: .15, staggerScale: .1, energyScale: 2.5, windup: 0, recovery: 0, cooldown: 14 },
      roar: { kind: 'buff', effect: 'rage', value: 1.35, seconds: 8, windup: .4, recovery: .2, cooldown: 0 },
      stomp: { kind: 'shockwave', radius: 120, speed: 360, thickness: 26, damage: 2, zombieDamage: 10, windup: .7, recovery: .7, cooldown: 5 },
      cutoff: { kind: 'erupt', shape: 'arc', center: 'target', maxRange: 300, offset: 55, arcDegrees: 90, thickness: 44, damage: 2, zombieDamage: 20, windup: 1, trackShare: .5, recovery: .9, cooldown: 7 },
      fissure: { kind: 'erupt', shape: 'line', center: 'target', maxRange: 440, length: 440, thickness: 40, damage: 2, zombieDamage: 20, windup: 1, trackShare: .5, recovery: .9, cooldown: 6 },
      toss: { kind: 'throw', ammo: 'zombie', grabRange: 110, maxRange: 520, speed: 380, impactRadius: 40, damage: 2, zombieDamage: 10, windup: .8, recovery: .8, cooldown: 5 },
    },
    behavior: [
      { id: 'smash', use: 'smash', when: { withinReach: .92, angleDegrees: { lt: 34.4 } }, priority: 30 },
      { id: 'sweepMany', use: 'sweep', when: { playersNear: { reachScale: 1, gte: 2 } }, priority: 41 },
      { id: 'sweepSide', use: 'sweep', when: { withinReach: 1, angleDegrees: { gt: 40.1 } }, priority: 40 },
      { id: 'sweepClose', use: 'sweep', when: { withinReach: .7 }, priority: 20 },
      { id: 'quakeOnGetup', use: 'quake', on: 'getup' },
      { id: 'release', use: 'release', when: { energy: { gte: 1 }, distance: { lt: 320 }, lineOfSight: true }, priority: 70 },
      { id: 'stance', use: ['brace', 'release'], when: { frontDamage: { gte: 26 }, energy: { gte: .35 } }, priority: 65, cooldown: 10 },
      { id: 'rage', use: 'roar', on: 'pop', priority: 90 },
      { id: 'toss', use: 'toss', when: { distance: { gt: 280 }, lineOfSight: true }, priority: 50 },
      { id: 'stomp', use: 'stomp', when: { distance: { lt: 110 }, angleDegrees: { gt: 60 } }, priority: 45 },
      { id: 'cutoff', use: 'cutoff', when: { distance: { gt: 110, lt: 280 }, lineOfSight: true }, priority: 35 },
      { id: 'fissure', use: 'fissure', when: { distance: { gt: 180, lt: 440 }, lineOfSight: true }, priority: 36 },
    ],
    features: [
      { id: 'smash', name: 'Smash (with its lunge)', abilities: ['smash'] },
      { id: 'sweep', name: 'Sweep', abilities: ['sweep'] },
      { id: 'guard', name: 'Guard (forearms up)', abilities: ['guard'] },
      { id: 'bounce', name: 'Guard bounce (ricochets)', passive: 'bounce' },
      { id: 'quake', name: 'Shockwave when it stands up', abilities: ['quake'] },
      { id: 'kinetic', name: 'Kinetic retaliation', abilities: ['release'], passive: 'kinetic' },
      { id: 'stance', name: 'Defensive stance', abilities: ['brace'] },
      { id: 'overheat', name: 'Armour overheating', passive: 'overheat' },
      { id: 'pursuit', name: 'Relentless pursuit', passive: 'pursuit' },
      { id: 'rage', name: 'Rage when the neck pops', abilities: ['roar'] },
      { id: 'toss', name: 'Throw zombies', abilities: ['toss'] },
      { id: 'stomp', name: 'Stomp (players at its sides and back)', abilities: ['stomp'] },
      { id: 'cutoff', name: 'Ground bursts behind you (arc)', abilities: ['cutoff'] },
      { id: 'fissure', name: 'Fissure (a line of bursts)', abilities: ['fissure'] },
    ],
  },
  tiers: [
    { name: 'Juggernaut', health: 1500, speed: 40, scrap: 200, hitColor: '#9a9890', turnSpeed: 2.4, armor: .87, propDamage: 6, holdDistance: 40, spawnSeconds: .9,
      size: { wallRadius: 22, hitRadius: 42, footprint: 20, feetOffset: 40, height: 106, width: 52 },
      art: { body: 'brute', scale: 2.4, tint: 'rgba(118,122,128,.55)', bone: '#d9d2bc' },
      stagger: { max: 85, drainPerSecond: 8, drainDelay: 1.5, growth: 1.15, growthMax: 1.6, kneelSeconds: 4.5, standUpSeconds: .9 },
      abilities: {
        smash: { reach: 92, lungeDistance: 55, windup: .85, zombieDamage: 8, recovery: .8, cooldown: 2.2 },
        sweep: { reach: 104, windup: .75, zombieDamage: 8, cooldown: 3.4 },
        quake: { radius: 160, zombieDamage: 8 },
        guard: { seconds: 1.6, cooldown: 7, moveScale: .55, damageScale: .5, staggerScale: .4 } },
      behavior: [{ id: 'guard', use: 'guard', when: { frontDamage: { gte: 30 } }, priority: 60 }],
      featuresOff: ['sweep', 'quake', 'cutoff', 'fissure'] },
    { name: 'Behemoth', health: 2550, speed: 42, scrap: 300, hitColor: '#8e8a80', turnSpeed: 2.2, armor: .89, propDamage: 9, holdDistance: 44, spawnSeconds: .9,
      size: { wallRadius: 24, hitRadius: 46, footprint: 22, feetOffset: 44, height: 115, width: 56 },
      art: { body: 'brute', scale: 2.6, tint: 'rgba(104,100,96,.6)', bone: '#e2d8b8' },
      stagger: { max: 120, drainPerSecond: 10, drainDelay: 1.3, growth: 1.2, growthMax: 1.8, kneelSeconds: 3.2, standUpSeconds: .8 },
      weakPoints: [{ id: 'neck', radius: 8, damageScale: 1, popDamage: 370, popHealthShare: .18, spots: 2, regrowSpots: 3, spacing: 18, hitFromBehindDegrees: 105, behind: 9, height: .8, heightKneeling: .6, openIn: ['stagger'] }],
      kinetic: { full: 600 },
      abilities: {
        smash: { reach: 98, lungeDistance: 65, windup: .8, zombieDamage: 10, recovery: .75, cooldown: 2.4 },
        sweep: { reach: 110, windup: .7, zombieDamage: 8, cooldown: 3.2 },
        quake: { radius: 175, zombieDamage: 9 },
        guard: { seconds: 1.8, cooldown: 6, moveScale: .6, damageScale: .45, staggerScale: .35 } },
      behavior: [{ id: 'guard', use: 'guard', when: { frontDamage: { gte: 34 } }, priority: 60 },
        { id: 'stance', use: ['brace', 'release'], when: { frontDamage: { gte: 40 }, energy: { gte: .35 } }, priority: 65, cooldown: 10 }],
      featuresOff: ['quake', 'fissure'] },
    { name: 'Titan', health: 5400, speed: 44, scrap: 400, hitColor: '#7c776c', turnSpeed: 2.2, armor: .9, propDamage: 12, holdDistance: 48, spawnSeconds: 1,
      size: { wallRadius: 26, hitRadius: 49, footprint: 24, feetOffset: 47, height: 124, width: 60 },
      art: { body: 'brute', scale: 2.8, tint: 'rgba(92,86,80,.62)', bone: '#efe2bc' },
      stagger: { max: 165, drainPerSecond: 12, drainDelay: 1.2, growth: 1.2, growthMax: 2, kneelSeconds: 2.8, standUpSeconds: .7 },
      weakPoints: [{ id: 'neck', radius: 8, damageScale: 1, popDamage: 675, popHealthShare: .16, spots: 2, regrowSpots: 3, spacing: 18, hitFromBehindDegrees: 100, behind: 10, height: .8, heightKneeling: .6, openIn: ['stagger'] }],
      kinetic: { full: 850 },
      abilities: {
        smash: { reach: 104, lungeDistance: 75, windup: .75, zombieDamage: 12, recovery: .7, cooldown: 2.4 },
        sweep: { reach: 118, windup: .65, zombieDamage: 10, cooldown: 3 },
        quake: { radius: 190, zombieDamage: 10 },
        release: { radius: 340, arcDegrees: 90 },
        guard: { seconds: 2, cooldown: 6, moveScale: .6, damageScale: .4, staggerScale: .3 } },
      behavior: [{ id: 'guard', use: 'guard', when: { frontDamage: { gte: 38 } }, priority: 60 },
        { id: 'stance', use: ['brace', 'release'], when: { frontDamage: { gte: 52 }, energy: { gte: .35 } }, priority: 65, cooldown: 10 }] },
  ],
  encounter: { bosses: 1, supportShare: .35, pairLate: true },
};
{ const r = mbLoad(MBJUG, { official: 1 }); if (!r.ok) throw new Error('miniboss/juggernaut.js is not a valid boss definition: ' + r.errors.join(' · ')) }
