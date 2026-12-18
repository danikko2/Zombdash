//# miniboss/artillery.js — Archetype 4: the Artillery Mutation family (Mortar, Bombardier, Siegebreaker), as a boss definition
// A hunched mutation with swollen acid sacs across its back and shoulders. It keeps its distance (backs away from
// players who come near, sidesteps along walls) and lobs arcing globs of acid; where each lands is shown by a growing
// shadow, and each leaves a corrosive pool for a few seconds. Pools hurt players and ordinary zombies alike (Toxic zombies
// and Spitters are immune: Game Balance → Mini-bosses), so players can use them against the horde. Up close it sprays a
// short cone of acid. It has no armour and no stagger: it is hard to reach, not hard to hurt.
// Mortar: acid shots, pairs of shots, a line of acid geysers, and its spray. Bombardier: volleys of three, bigger pools, acid
// bursting behind a player who backs off (an arc) and all round them. Siegebreaker: all that, plus (below).
// Siegebreaker: cluster shots that split in the air and cover a wide area, and a toxic gas cloud when players get close:
// inside it, it can't be seen and its bar is hidden while it slips away (shots fired into the cloud still hit it).
// Its shaped attacks (a line, an arc behind you, a ring round you, a scatter, a wide wave) are barrages of acid shots it
// fires, landing in that shape one after another; where they land is not marked in the game (only in the Test Room).
// Every number is a starting value for playtesting (Game Balance → Mini-bosses); every feature can be switched off tier by
// tier (Game Balance → Boss abilities). Nothing here is code: it is built from the ability library and behaviour rules.
const MBARTY = {
  format: 'zombdash-boss', version: 1, id: 'arty', name: 'Artillery Mutation',
  base: {
    voice: 'roar', maxAtOnce: 2, armor: 0, turnSpeed: 3, holdDistance: 40, contactDamage: 1, contactReach: 30, propDamage: 4,
    keepAway: { nearDistance: 230, farDistance: 440, backScale: .9 },
    abilities: {
      lob: { kind: 'throw', look: 'acid', markLanding: true, maxRange: 560, speed: 330, impactRadius: 34, damage: 2, zombieDamage: 10, poolRadius: 50, poolSeconds: 4, poolDamage: 1, poolZombieDamage: 8, windup: .9, recovery: .7, cooldown: 2.4 },
      volley: { kind: 'throw', look: 'acid', markLanding: true, volley: 3, volleySpread: 100, maxRange: 560, speed: 320, impactRadius: 30, damage: 2, zombieDamage: 10, poolRadius: 46, poolSeconds: 4.5, poolDamage: 1, poolZombieDamage: 8, windup: 1.1, recovery: .9, cooldown: 5 },
      cluster: { kind: 'throw', look: 'acid', markLanding: true, airBurst: .55, fragments: 5, fragmentRadius: 26, fragmentDamage: 1, fragmentScatter: 120, maxRange: 580, speed: 320, impactRadius: 36, damage: 2, zombieDamage: 10, poolRadius: 50, poolSeconds: 4.5, poolDamage: 1, poolZombieDamage: 8, windup: 1.2, recovery: 1, cooldown: 6 },
      spray: { kind: 'spray', reach: 120, arcDegrees: 70, seconds: .6, damage: 2, zombieDamage: 15, windup: .5, recovery: .8, cooldown: 4 },
      cloud: { kind: 'cloud', radius: 170, seconds: 7, damage: 1, windup: 1.2, recovery: .1, cooldown: 18 },
      geyser: { kind: 'erupt', look: 'acid', delivery: 'barrage', shape: 'line', center: 'target', maxRange: 480, length: 480, thickness: 40, damage: 2, zombieDamage: 15, poolSeconds: 3, poolDamage: 1, poolZombieDamage: 8, windup: 1, trackShare: .5, recovery: .8, cooldown: 6 },
      cutoff: { kind: 'erupt', look: 'acid', delivery: 'barrage', shape: 'arc', center: 'target', maxRange: 300, offset: 50, arcDegrees: 100, thickness: 46, damage: 2, zombieDamage: 15, poolSeconds: 3.5, poolDamage: 1, poolZombieDamage: 8, windup: .9, trackShare: .5, recovery: .8, cooldown: 7 },
      scatter: { kind: 'erupt', look: 'acid', delivery: 'barrage', shape: 'scatter', center: 'target', maxRange: 520, count: 6, spread: 170, thickness: 52, damage: 2, zombieDamage: 15, poolSeconds: 3.5, poolDamage: 1, poolZombieDamage: 8, windup: 1.1, trackShare: .4, recovery: .9, cooldown: 8 },
      cage: { kind: 'erupt', look: 'acid', delivery: 'barrage', shape: 'ring', center: 'target', maxRange: 380, radius: 120, arcDegrees: 290, thickness: 44, damage: 2, zombieDamage: 15, poolSeconds: 4, poolDamage: 1, poolZombieDamage: 8, windup: 1.2, trackShare: .4, recovery: 1, cooldown: 10 },
      cross: { kind: 'erupt', look: 'acid', delivery: 'barrage', shape: 'cross', center: 'target', maxRange: 460, length: 280, thickness: 46, damage: 2, zombieDamage: 15, poolSeconds: 3, poolDamage: 1, poolZombieDamage: 8, windup: 1, trackShare: .4, recovery: .9, cooldown: 8 },
      wave: { kind: 'erupt', look: 'acid', delivery: 'barrage', shape: 'wedge', center: 'self', length: 260, arcDegrees: 80, thickness: 50, damage: 2, zombieDamage: 15, poolSeconds: 3, poolDamage: 1, poolZombieDamage: 8, windup: .8, trackShare: .6, recovery: .9, cooldown: 7 },
      slip: { kind: 'reposition', mode: 'side', distance: 180, seconds: 2.2, moveScale: 1.3, windup: 0, recovery: .3, cooldown: 0 },
    },
    behavior: [
      { id: 'lob', use: 'lob', when: { distance: { gt: 140 }, withinReach: 1, lineOfSight: true }, priority: 30 },
      { id: 'volley', use: 'volley', when: { distance: { gt: 160 }, withinReach: 1, lineOfSight: true }, priority: 34 },
      { id: 'cluster', use: 'cluster', when: { distance: { gt: 180 }, withinReach: 1, lineOfSight: true }, priority: 36 },
      { id: 'spray', use: 'spray', when: { withinReach: .9, angleDegrees: { lt: 50 } }, priority: 50 },
      { id: 'cloud', use: ['cloud', 'slip'], when: { distance: { lt: 170 } }, priority: 60 },
      { id: 'geyser', use: 'geyser', when: { distance: { gt: 160, lt: 480 }, lineOfSight: true }, priority: 35 },
      { id: 'cutoff', use: 'cutoff', when: { distance: { gt: 110, lt: 300 }, lineOfSight: true }, priority: 40 },
      { id: 'scatter', use: 'scatter', when: { distance: { gt: 200, lt: 520 }, lineOfSight: true }, priority: 37 },
      { id: 'cage', use: 'cage', when: { distance: { gt: 140, lt: 380 }, lineOfSight: true }, priority: 39 },
      { id: 'cross', use: 'cross', when: { distance: { gt: 160, lt: 460 }, lineOfSight: true }, priority: 38 },
      { id: 'wave', use: 'wave', when: { distance: { lt: 240 }, angleDegrees: { lt: 45 } }, priority: 52 },
    ],
    features: [
      { id: 'lob', name: 'Acid shot', abilities: ['lob'] },
      { id: 'volley', name: 'Acid volley (three at once)', abilities: ['volley'] },
      { id: 'cluster', name: 'Cluster shot (splits in the air)', abilities: ['cluster'] },
      { id: 'spray', name: 'Acid spray (close range)', abilities: ['spray'] },
      { id: 'cloud', name: 'Gas cloud (hides it)', abilities: ['cloud'] },
      { id: 'geyser', name: 'Barrage in a line', abilities: ['geyser'] },
      { id: 'cutoff', name: 'Barrage behind you (arc)', abilities: ['cutoff'] },
      { id: 'scatter', name: 'Barrage all round you', abilities: ['scatter'] },
      { id: 'cage', name: 'Barrage ring round you (gap toward it)', abilities: ['cage'] },
      { id: 'cross', name: 'Barrage in an X over you', abilities: ['cross'] },
      { id: 'wave', name: 'Wide barrage in front of it', abilities: ['wave'] },
      { id: 'keepAway', name: 'Keeps its distance', passive: 'keepAway' },
    ],
  },
  tiers: [
    { name: 'Mortar', health: 1400, speed: 50, scrap: 200, hitColor: '#7a9a4a', spawnSeconds: .9,
      size: { wallRadius: 18, hitRadius: 34, footprint: 16, feetOffset: 34, height: 92, width: 48 },
      art: { body: 'walker', scale: 2.1, tint: 'rgba(96,130,60,.5)', bone: '#c8c89a', sacs: 4 },
      abilities: { volley: { volley: 2, volleySpread: 80 } },
      featuresOff: ['cluster', 'cloud', 'cutoff', 'scatter', 'cage', 'cross', 'wave'] },
    { name: 'Bombardier', health: 2600, speed: 52, scrap: 300, hitColor: '#6e9040', spawnSeconds: .9,
      size: { wallRadius: 19, hitRadius: 36, footprint: 17, feetOffset: 36, height: 98, width: 52 },
      art: { body: 'walker', scale: 2.25, tint: 'rgba(90,124,50,.55)', bone: '#d0d0a0', sacs: 5 },
      abilities: { lob: { poolRadius: 58 }, volley: { poolRadius: 52 }, spray: { poolRadius: 50, poolSeconds: 4 } },
      featuresOff: ['cluster', 'cloud', 'cage', 'wave'] },
    { name: 'Siegebreaker', health: 3600, speed: 54, scrap: 400, hitColor: '#628638', spawnSeconds: 1,
      size: { wallRadius: 20, hitRadius: 38, footprint: 18, feetOffset: 38, height: 104, width: 56 },
      art: { body: 'walker', scale: 2.4, tint: 'rgba(84,118,44,.6)', bone: '#d8d8a8', sacs: 6 },
      abilities: { lob: { poolRadius: 60 }, volley: { poolRadius: 56 }, cluster: { fragments: 6, fragmentScatter: 140, poolRadius: 60 }, spray: { poolRadius: 55, poolSeconds: 4.5 } } },
  ],
  encounter: { bosses: 1, supportShare: .45, reinforceEverySeconds: 14, reinforceCount: 5, reinforceMax: 30 },
};
{ const r = mbLoad(MBARTY, { official: 1 }); if (!r.ok) throw new Error('miniboss/artillery.js is not a valid boss definition: ' + r.errors.join(' · ')) }
