//# miniboss/crusher.js — Archetype 7: the Crusher family (Crusher, Earthshaker, Cataclysm), as a boss definition
// A massive, ogre-like mutation (it takes the old Ogre's place). Slow. It slams the ground and a shockwave travels
// outward, far enough that ordinary guns (pistol, SMG, shotguns, rifles, minigun: about 336 px of bullet flight, some
// 390 px from its feet counting its bulk) have to be fired from inside the wave's reach; lasers, rockets and the bows
// outrange it. Players who stay outside the wave get chunks of the ground thrown at them; players who crowd it get
// swatted with its huge hands. After a slam it is spent:
// it stands still, and its armour is off until it recovers (the bright frame round its health bar).
// Crusher: a forward wave (step round it) and single rocks. Earthshaker: a full ring and boulders that break into
// fragments. Cataclysm: two slams in a row, then the ground stays cracked and slows whoever stands on it; its boulders
// scatter more fragments. Waves, rocks and fragments also hit ordinary zombies. It can't be staggered and has no weak point.
// Every number is a starting value for playtesting (Game Balance → Mini-bosses). Nothing here is code: the family is
// built from the ability library (shockwave, throw, hazard) and behaviour rules (docs/BOSS-FORMAT.md).
const MBCRUSH = {
  format: 'zombdash-boss', version: 1, id: 'crusher', name: 'Crusher',
  base: {
    voice: 'ogre', maxAtOnce: 2, turnSpeed: 1.6, holdDistance: 70, armorOffIn: ['rec'],
    abilities: {
      slam: { kind: 'shockwave', speed: 320, thickness: 30, damage: 2, windup: 1.2 },
      rock: { kind: 'throw', maxRange: 640, speed: 400, damage: 2, windup: 1, recovery: 1 },
      fissure: { kind: 'erupt', shape: 'line', center: 'target', maxRange: 460, length: 460, thickness: 44, damage: 2, zombieDamage: 24, windup: 1.1, trackShare: .5, recovery: 1, cooldown: 6 },
      cutoff: { kind: 'erupt', shape: 'arc', center: 'target', maxRange: 320, offset: 60, arcDegrees: 110, thickness: 50, damage: 2, zombieDamage: 24, poolSeconds: 3, poolEffect: 'slow', poolDamage: .6, windup: 1.1, trackShare: .5, recovery: 1, cooldown: 7 },
      cage: { kind: 'erupt', shape: 'ring', center: 'target', maxRange: 380, radius: 115, arcDegrees: 290, thickness: 42, damage: 2, zombieDamage: 24, windup: 1.2, trackShare: .4, recovery: 1.1, cooldown: 9 },
      swat: { kind: 'melee', reach: 92, arcDegrees: 160, trackShare: .4, damage: 2, zombieDamage: 14, windup: .7, recovery: .9, cooldown: 3 },
    },
    behavior: [
      { id: 'slam', use: ['slam', 'aftershock', 'cracks'], when: { withinReach: .8 }, priority: 40 },
      { id: 'swat', use: 'swat', when: { withinReach: .9, angleDegrees: { lt: 70 } }, priority: 50 },
      { id: 'rock', use: 'rock', when: { distance: { gt: 400 }, lineOfSight: true }, priority: 30 },
      { id: 'fissure', use: 'fissure', when: { distance: { gt: 180, lt: 460 }, lineOfSight: true }, priority: 41 },
      { id: 'cutoff', use: 'cutoff', when: { distance: { gt: 120, lt: 320 }, lineOfSight: true }, priority: 43 },
      { id: 'cage', use: 'cage', when: { distance: { gt: 140, lt: 380 }, lineOfSight: true }, priority: 42 },
    ],
    // each can be switched off tier by tier (Game Balance → Boss abilities); a slam's follow-ups are skipped when off
    features: [
      { id: 'slam', name: 'Slam (shockwave)', abilities: ['slam'] },
      { id: 'swat', name: 'Close-range swat', abilities: ['swat'] },
      { id: 'rock', name: 'Rock throw', abilities: ['rock'] },
      { id: 'aftershock', name: 'Second slam (aftershock)', abilities: ['aftershock'] },
      { id: 'cracks', name: 'Cracked ground (slows)', abilities: ['cracks'] },
      { id: 'fissure', name: 'Fissure (a line of bursts)', abilities: ['fissure'] },
      { id: 'cutoff', name: 'Ground bursts behind you (arc)', abilities: ['cutoff'] },
      { id: 'cage', name: 'Cage of bursts round you (gap toward it)', abilities: ['cage'] },
    ],
  },
  tiers: [
    { name: 'Crusher', health: 925, speed: 40, scrap: 250, hitColor: '#7d8a5c', armor: .55, propDamage: 10, spawnSeconds: 1,
      size: { wallRadius: 28, hitRadius: 54, footprint: 26, feetOffset: 50, height: 132, width: 70 },
      art: { body: 'brute', scale: 3, tint: 'rgba(96,110,70,.55)', bone: '#cdbf9a' },
      abilities: {
        slam: { radius: 400, arcDegrees: 120, zombieDamage: 12, recovery: 1.8, cooldown: 4 },
        aftershock: { kind: 'shockwave', radius: 400, arcDegrees: 120, speed: 300, thickness: 30, damage: 2, zombieDamage: 12, windup: .7, recovery: 1, cooldown: 0 },
        cracks: { kind: 'hazard', at: 'self', radius: 200, seconds: 5, effect: 'slow', value: .6, windup: 0, recovery: 1.5, cooldown: 0 },
        rock: { impactRadius: 46, zombieDamage: 12, cooldown: 4.5 } },
      behavior: [
        { id: 'slam', use: ['slam', 'aftershock', 'cracks'], when: { withinReach: .8, angleDegrees: { lt: 45 } }, priority: 40 }],
      featuresOff: ['aftershock', 'cracks', 'cutoff', 'cage'] },
    { name: 'Earthshaker', health: 1790, speed: 40, scrap: 350, hitColor: '#75805a', armor: .6, propDamage: 14, spawnSeconds: 1,
      size: { wallRadius: 30, hitRadius: 57, footprint: 28, feetOffset: 53, height: 141, width: 74 },
      art: { body: 'brute', scale: 3.2, tint: 'rgba(88,100,64,.6)', bone: '#d6c79c' },
      abilities: {
        slam: { radius: 400, arcDegrees: 360, zombieDamage: 14, recovery: 1.7, cooldown: 4.2 },
        aftershock: { kind: 'shockwave', radius: 400, arcDegrees: 360, speed: 300, thickness: 30, damage: 2, zombieDamage: 14, windup: .7, recovery: 1, cooldown: 0 },
        cracks: { kind: 'hazard', at: 'self', radius: 215, seconds: 5.5, effect: 'slow', value: .58, windup: 0, recovery: 1.8, cooldown: 0 },
        rock: { impactRadius: 56, zombieDamage: 14, cooldown: 4.5, fragments: 4, fragmentRadius: 28, fragmentDamage: 1, fragmentScatter: 90 } },
      featuresOff: ['aftershock', 'cracks', 'cage'] },
    { name: 'Cataclysm', health: 2670, speed: 42, scrap: 450, hitColor: '#6c7654', armor: .65, propDamage: 18, spawnSeconds: 1.1,
      size: { wallRadius: 32, hitRadius: 60, footprint: 30, feetOffset: 56, height: 150, width: 78 },
      art: { body: 'brute', scale: 3.4, tint: 'rgba(80,90,58,.62)', bone: '#e0d0a0' },
      abilities: {
        slam: { radius: 420, arcDegrees: 360, zombieDamage: 16, recovery: .35, cooldown: 6 },
        aftershock: { kind: 'shockwave', radius: 420, arcDegrees: 360, speed: 300, thickness: 30, damage: 2, zombieDamage: 16, windup: .7, recovery: .2, cooldown: 0 },
        cracks: { kind: 'hazard', at: 'self', radius: 230, seconds: 6, effect: 'slow', value: .55, windup: 0, recovery: 2, cooldown: 0 },
        rock: { impactRadius: 64, zombieDamage: 16, cooldown: 4, fragments: 6, fragmentRadius: 32, fragmentDamage: 1, fragmentScatter: 110 } },
      behavior: [
        { id: 'rock', use: 'rock', when: { distance: { gt: 420 }, lineOfSight: true }, priority: 30 }] },
  ],
  encounter: { bosses: 1, supportShare: .35 },
};
{ const r = mbLoad(MBCRUSH, { official: 1 }); if (!r.ok) throw new Error('miniboss/crusher.js is not a valid boss definition: ' + r.errors.join(' · ')) }
