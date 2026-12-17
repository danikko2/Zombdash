//# miniboss/charger.js — Archetype 3: the Charger family (Rampager, Stampede, Annihilator), as a boss definition
// A hunched mutation with enormous shoulders. It plants its feet (its lane is marked on the ground), then charges: fast,
// nearly straight, hitting survivors and ordinary zombies in its way and smashing furniture. Step out of the lane. Bait it
// into a wall and it is stunned. It has no armour at all, so every bullet counts in full: it is the most dangerous family and the quickest to kill.
// Rampager: single, predictable charges. Stampede: longer, faster charges and quicker recovery. Annihilator: three
// charges in a row and a swipe for whoever stands close.
// Rage (every tier, below half health): it roars, moves faster, and its charges zigzag or sweep round in a big curve.
// Every number is a starting value for playtesting (Game Balance → Mini-bosses). Nothing here is code: the family is
// built from the ability library (charge, melee) and behaviour rules (docs/BOSS-FORMAT.md).
const MBCHARGE = {
  format: 'zombdash-boss', version: 1, id: 'charger', name: 'Charger',
  base: {
    voice: 'kong', maxAtOnce: 2, armor: 0, contactDamage: 1, contactReach: 34, holdDistance: 30, propDamage: 20,
    abilities: { roar: { kind: 'buff', effect: 'rage', value: 1.25, seconds: 30, windup: .5, recovery: .3 },
      rubble: { kind: 'erupt', shape: 'scatter', center: 'self', count: 7, spread: 170, thickness: 46, damage: 2, zombieDamage: 20, windup: .7, trackShare: 0, recovery: .4, cooldown: 0 },
      quake: { kind: 'erupt', shape: 'arc', center: 'target', maxRange: 300, offset: 50, arcDegrees: 100, thickness: 46, damage: 2, zombieDamage: 20, windup: .9, trackShare: .5, recovery: .6, cooldown: 8 } },
    behavior: [
      // a charge; with "charges in a row" on, two more follow it (each turning right round to line up first)
      { id: 'charge', use: ['charge', 'again', 'last'], when: { withinReach: 1, distance: { gt: 70 }, angleDegrees: { lt: 35 }, lineOfSight: true }, priority: 40 },
      // rage, below half health: it roars (faster on its feet), and its charges stop being straight: a zigzag or one big curve
      { id: 'rage', use: 'roar', when: { health: { lt: .5 }, noEffect: 'rage' }, priority: 90 },
      { id: 'rageZig', use: ['zig', 'curve2', 'last'], when: { health: { lt: .5 }, withinReach: 1, distance: { gt: 70 }, angleDegrees: { lt: 35 }, lineOfSight: true }, priority: 42, weight: 1 },
      { id: 'rageCurve', use: ['curve', 'zig2', 'last'], when: { health: { lt: .5 }, withinReach: 1, distance: { gt: 70 }, angleDegrees: { lt: 35 }, lineOfSight: true }, priority: 42, weight: 1 },
      { id: 'swipe', use: 'swipe', when: { withinReach: .9, angleDegrees: { lt: 60 } }, priority: 45 },
      // when it crashes into a wall, rubble comes down round it (after its stun)
      { id: 'rubble', use: 'rubble', on: 'wall', priority: 80 },
      { id: 'quake', use: 'quake', when: { distance: { gt: 90, lt: 300 }, lineOfSight: true, health: { lt: .5 } }, priority: 41 },
    ],
    // each can be switched off tier by tier (Game Balance → Boss abilities)
    features: [
      { id: 'charge', name: 'Straight charge', abilities: ['charge'] },
      { id: 'chain', name: 'Charges in a row', abilities: ['again', 'last', 'zig2', 'curve2'] },
      { id: 'rage', name: 'Rage below half health', abilities: ['roar'], rules: ['rage', 'rageZig', 'rageCurve'] },
      { id: 'zigzag', name: 'Zigzag charge (rage)', abilities: ['zig', 'zig2'] },
      { id: 'curve', name: 'Curved charge (rage)', abilities: ['curve', 'curve2'] },
      { id: 'swipe', name: 'Close swipe', abilities: ['swipe'] },
      { id: 'rubble', name: 'Rubble falls when it hits a wall', abilities: ['rubble'] },
      { id: 'quake', name: 'Ground bursts behind you (rage)', abilities: ['quake'] },
    ],
  },
  tiers: [
    { name: 'Rampager', health: 1375, speed: 62, scrap: 220, hitColor: '#a0705c', turnSpeed: 3, spawnSeconds: .9,
      size: { wallRadius: 20, hitRadius: 38, footprint: 18, feetOffset: 37, height: 97, width: 56 },
      art: { body: 'brute', scale: 2.2, tint: 'rgba(140,70,50,.5)', bone: '#d8c0a8' },
      abilities: {
        charge: { kind: 'charge', speed: 400, distance: 420, steerDegrees: 25, halfWidth: 28, damage: 2, zombieDamage: 20, propDamage: 60, stunSeconds: 2.6, windup: 1, trackShare: .6, recovery: 1.3, cooldown: 2.2 },
        zig: { kind: 'charge', shape: 'zigzag', bendDegrees: 38, zigzagLength: 130, zigzagRounding: .8, distance: 525, speed: 400, halfWidth: 28, damage: 2, zombieDamage: 20, propDamage: 60, stunSeconds: 2.6, windup: 1, trackShare: .65, recovery: 1.3, cooldown: 2.2 },
        curve: { kind: 'charge', shape: 'curve', bendDegrees: 50, distance: 504, speed: 400, halfWidth: 28, damage: 2, zombieDamage: 20, propDamage: 60, stunSeconds: 2.6, windup: 1, trackShare: .65, recovery: 1.3, cooldown: 2.2 },
        again: { kind: 'charge', speed: 420, distance: 440, steerDegrees: 28, halfWidth: 28, damage: 2, zombieDamage: 20, propDamage: 60, stunSeconds: 2.6, windup: .6, trackShare: .75, aimSpeed: 9, recovery: .15, cooldown: 0 },
        last: { kind: 'charge', speed: 440, distance: 440, steerDegrees: 24, halfWidth: 28, damage: 3, zombieDamage: 20, propDamage: 60, stunSeconds: 3.0, windup: .6, trackShare: .75, aimSpeed: 9, recovery: 1.2, cooldown: 0 },
        zig2: { kind: 'charge', shape: 'zigzag', bendDegrees: 38, zigzagLength: 130, zigzagRounding: .8, distance: 520, speed: 420, halfWidth: 28, damage: 2, zombieDamage: 20, propDamage: 60, stunSeconds: 2.6, windup: .6, trackShare: .75, aimSpeed: 9, recovery: .15, cooldown: 0 },
        curve2: { kind: 'charge', shape: 'curve', bendDegrees: 50, distance: 500, speed: 420, halfWidth: 28, damage: 2, zombieDamage: 20, propDamage: 60, stunSeconds: 2.6, windup: .6, trackShare: .75, aimSpeed: 9, recovery: .15, cooldown: 0 },
        swipe: { kind: 'melee', reach: 70, arcDegrees: 150, trackShare: .5, damage: 2, zombieDamage: 14, windup: .45, recovery: .5, cooldown: 2.5 } },
      featuresOff: ['chain', 'quake'] },
    { name: 'Stampede', health: 2185, speed: 68, scrap: 320, hitColor: '#98644f', turnSpeed: 3.2, spawnSeconds: .9,
      size: { wallRadius: 21, hitRadius: 40, footprint: 19, feetOffset: 39, height: 103, width: 60 },
      art: { body: 'brute', scale: 2.35, tint: 'rgba(150,60,40,.55)', bone: '#e0c8ac' },
      abilities: {
        charge: { kind: 'charge', speed: 460, distance: 580, steerDegrees: 32, halfWidth: 30, damage: 2, zombieDamage: 26, propDamage: 90, stunSeconds: 1.8, windup: .85, trackShare: .65, recovery: .7, cooldown: 1.6 },
        zig: { kind: 'charge', shape: 'zigzag', bendDegrees: 38, zigzagLength: 130, zigzagRounding: .8, distance: 725, speed: 460, halfWidth: 30, damage: 2, zombieDamage: 26, propDamage: 90, stunSeconds: 1.8, windup: 0.85, trackShare: .65, recovery: 0.7, cooldown: 1.6 },
        curve: { kind: 'charge', shape: 'curve', bendDegrees: 50, distance: 696, speed: 460, halfWidth: 30, damage: 2, zombieDamage: 26, propDamage: 90, stunSeconds: 1.8, windup: 0.85, trackShare: .65, recovery: 0.7, cooldown: 1.6 },
        again: { kind: 'charge', speed: 480, distance: 440, steerDegrees: 28, halfWidth: 30, damage: 2, zombieDamage: 26, propDamage: 90, stunSeconds: 1.8, windup: .6, trackShare: .75, aimSpeed: 9, recovery: .15, cooldown: 0 },
        last: { kind: 'charge', speed: 500, distance: 440, steerDegrees: 24, halfWidth: 30, damage: 3, zombieDamage: 26, propDamage: 90, stunSeconds: 2.2, windup: .6, trackShare: .75, aimSpeed: 9, recovery: 1.2, cooldown: 0 },
        zig2: { kind: 'charge', shape: 'zigzag', bendDegrees: 38, zigzagLength: 130, zigzagRounding: .8, distance: 520, speed: 480, halfWidth: 30, damage: 2, zombieDamage: 26, propDamage: 90, stunSeconds: 1.8, windup: .6, trackShare: .75, aimSpeed: 9, recovery: .15, cooldown: 0 },
        curve2: { kind: 'charge', shape: 'curve', bendDegrees: 50, distance: 500, speed: 480, halfWidth: 30, damage: 2, zombieDamage: 26, propDamage: 90, stunSeconds: 1.8, windup: .6, trackShare: .75, aimSpeed: 9, recovery: .15, cooldown: 0 },
        swipe: { kind: 'melee', reach: 70, arcDegrees: 150, trackShare: .5, damage: 2, zombieDamage: 14, windup: .45, recovery: .5, cooldown: 2.5 } },
      featuresOff: ['chain'] },
    { name: 'Annihilator', health: 3670, speed: 74, scrap: 420, hitColor: '#8e5743', turnSpeed: 3.4, spawnSeconds: 1,
      size: { wallRadius: 22, hitRadius: 42, footprint: 20, feetOffset: 41, height: 110, width: 64 },
      art: { body: 'brute', scale: 2.5, tint: 'rgba(160,48,32,.6)', bone: '#e8d0b0' },
      abilities: {
        charge: { kind: 'charge', speed: 480, distance: 480, steerDegrees: 32, halfWidth: 32, damage: 2, zombieDamage: 30, propDamage: 120, stunSeconds: 1.6, windup: .85, trackShare: .65, recovery: .15, cooldown: 3.4 },
        zig: { kind: 'charge', shape: 'zigzag', bendDegrees: 38, zigzagLength: 130, zigzagRounding: .8, distance: 600, speed: 480, halfWidth: 32, damage: 2, zombieDamage: 30, propDamage: 120, stunSeconds: 1.6, windup: 0.85, trackShare: .65, recovery: 0.15, cooldown: 3.4 },
        curve: { kind: 'charge', shape: 'curve', bendDegrees: 50, distance: 576, speed: 480, halfWidth: 32, damage: 2, zombieDamage: 30, propDamage: 120, stunSeconds: 1.6, windup: 0.85, trackShare: .65, recovery: 0.15, cooldown: 3.4 },
        again: { kind: 'charge', speed: 500, distance: 440, steerDegrees: 28, halfWidth: 32, damage: 2, zombieDamage: 30, propDamage: 120, stunSeconds: 1.6, windup: .6, trackShare: .75, aimSpeed: 9, recovery: .15, cooldown: 0 },
        last: { kind: 'charge', speed: 520, distance: 440, steerDegrees: 24, halfWidth: 32, damage: 3, zombieDamage: 30, propDamage: 120, stunSeconds: 2.0, windup: .6, trackShare: .75, aimSpeed: 9, recovery: 1.2, cooldown: 0 },
        zig2: { kind: 'charge', shape: 'zigzag', bendDegrees: 38, zigzagLength: 130, zigzagRounding: .8, distance: 520, speed: 500, halfWidth: 32, damage: 2, zombieDamage: 30, propDamage: 120, stunSeconds: 1.6, windup: .6, trackShare: .75, aimSpeed: 9, recovery: .15, cooldown: 0 },
        curve2: { kind: 'charge', shape: 'curve', bendDegrees: 50, distance: 500, speed: 500, halfWidth: 32, damage: 2, zombieDamage: 30, propDamage: 120, stunSeconds: 1.6, windup: .6, trackShare: .75, aimSpeed: 9, recovery: .15, cooldown: 0 },
        swipe: { kind: 'melee', reach: 70, arcDegrees: 150, trackShare: .5, damage: 2, zombieDamage: 14, windup: .45, recovery: .5, cooldown: 2.5 } } },
  ],
  encounter: { bosses: 1, supportShare: .35 },
};
{ const r = mbLoad(MBCHARGE, { official: 1 }); if (!r.ok) throw new Error('miniboss/charger.js is not a valid boss definition: ' + r.errors.join(' · ')) }
