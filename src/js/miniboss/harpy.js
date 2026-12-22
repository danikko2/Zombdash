//# miniboss/harpy.js — Archetype 9: the Harpy family (Harpy, Screecher, Banshee), as a boss definition
// A mutated human with enormous leathery wings and clawed feet (it replaces the old Dragon). It flies:
//  - high: above the camera. Nothing can hit it; players follow its moving shadow and its wingbeats.
//  - low: it comes down on open ground near its target (never indoors) and attacks for a while: diving strikes that land
//    it on the ground for a moment (its weak moment), talons up close, acid spat and swept across the ground. A glowing
//    weak point on each wing is open while it is low.
//  - grounded: pop both wing spots and it crash-lands, stunned; then it fights on foot until its wings have grown back.
// Harpy: predictable passes, single dives. Screecher: faster dives, wider acid (a wedge, volleys). Banshee: dives in
// twos, a wing flap that blows players back as it takes off, and a sonic scream that dazes (slow, scattered shots, a
// shaking, blurring view, muffled ringing sound; about 1 s strong, 2 s fading).
// Every number is a starting value for playtesting (Game Balance → Mini-bosses); every feature can be switched off tier by
// tier (Game Balance → Boss abilities). Nothing here is code: it is built from the ability library and behaviour rules.
const MBHARPY = {
  format: 'zombdash-boss', version: 1, id: 'harpy', name: 'Harpy',
  base: {
    voice: 'shriek', maxAtOnce: 2, armor: 0, turnSpeed: 4.5, holdDistance: 50, propDamage: 3,
    flight: { highSeconds: 3.5, lowSeconds: 9, groundSeconds: 4, highSpeedScale: 2.6, lowHeight: 26, descendDistance: 170, topHeight: 170 },
    weakPoints: [{ id: 'wings', layout: 'wings', spots: 2, regrowSpots: 2, radius: 10, spacing: 78, height: .62, hitFromBehindDegrees: 180, popDamage: 110, popHealthShare: .05, damageScale: 1.25, fallSeconds: 3.5, openIn: ['air'] }],
    abilities: {
      dive: { kind: 'pounce', maxRange: 380, speed: 600, height: 46, landingRadius: 50, damage: 2, zombieDamage: 20, windup: .85, trackShare: .6, recovery: 1.5, cooldown: 4 },
      talon: { kind: 'melee', reach: 78, arcDegrees: 130, trackShare: .5, damage: 2, zombieDamage: 12, windup: .45, recovery: .5, cooldown: 1.8 },
      spit: { kind: 'throw', look: 'acid', maxRange: 520, speed: 360, impactRadius: 32, damage: 2, zombieDamage: 10, poolRadius: 46, poolSeconds: 3.5, poolDamage: 1, poolZombieDamage: 8, windup: .7, recovery: .4, cooldown: 3.5 },
      sweep: { kind: 'erupt', look: 'acid', delivery: 'barrage', shape: 'line', center: 'target', maxRange: 460, length: 400, thickness: 40, damage: 2, zombieDamage: 15, poolSeconds: 3, poolDamage: 1, poolZombieDamage: 8, windup: .9, trackShare: .5, recovery: .5, cooldown: 7 },
      wave: { kind: 'erupt', look: 'acid', delivery: 'barrage', shape: 'wedge', center: 'self', length: 300, arcDegrees: 90, thickness: 48, damage: 2, zombieDamage: 15, poolSeconds: 3, poolDamage: 1, poolZombieDamage: 8, windup: .8, trackShare: .6, recovery: .6, cooldown: 8 },
      volley: { kind: 'throw', look: 'acid', volley: 3, volleySpread: 90, maxRange: 520, speed: 380, impactRadius: 30, damage: 2, zombieDamage: 10, poolRadius: 44, poolSeconds: 3.5, poolDamage: 1, poolZombieDamage: 8, windup: .8, recovery: .5, cooldown: 6 },
      dive2: { kind: 'pounce', maxRange: 380, speed: 700, height: 40, landingRadius: 50, damage: 2, zombieDamage: 20, windup: .4, trackShare: .7, lead: .3, recovery: 1.1, cooldown: 0 },
      flap: { kind: 'shockwave', radius: 170, speed: 420, thickness: 30, damage: 1, zombieDamage: 6, push: 110, windup: .5, recovery: .2, cooldown: 0 },
      scream: { kind: 'scream', radius: 320, strongSeconds: 1, fadeSeconds: 2, slowValue: .5, spreadDegrees: 14, damage: 0, windup: 1.1, recovery: .6, cooldown: 14 },
    },
    behavior: [
      { id: 'dive', use: 'dive', when: { flying: true, withinReach: 1, distance: { gt: 110 }, lineOfSight: true }, priority: 44 },
      { id: 'chain', use: ['dive', 'dive2'], when: { flying: true, withinReach: 1, distance: { gt: 110 }, lineOfSight: true }, priority: 46 },
      { id: 'talon', use: 'talon', when: { withinReach: .95, angleDegrees: { lt: 65 } }, priority: 52 },
      { id: 'spit', use: 'spit', when: { distance: { gt: 130 }, withinReach: 1, lineOfSight: true }, priority: 36 },
      { id: 'sweep', use: 'sweep', when: { flying: true, distance: { gt: 120, lt: 460 }, lineOfSight: true }, priority: 40 },
      { id: 'wave', use: 'wave', when: { flying: true, distance: { lt: 300 }, angleDegrees: { lt: 60 }, lineOfSight: true }, priority: 42 },
      { id: 'volley', use: 'volley', when: { distance: { gt: 150 }, withinReach: 1, lineOfSight: true }, priority: 38 },
      { id: 'flap', use: 'flap', on: 'takeoff', when: {}, priority: 50 },
      { id: 'scream', use: 'scream', when: { withinReach: .9 }, priority: 48 },
    ],
    features: [
      { id: 'flight', name: 'Flies (high out of reach, low to attack)', passive: 'flight' },
      { id: 'dive', name: 'Diving strike', abilities: ['dive'], rules: ['dive'] },
      { id: 'talon', name: 'Talons (close)', abilities: ['talon'] },
      { id: 'spit', name: 'Acid spit', abilities: ['spit'] },
      { id: 'sweep', name: 'Acid sweep in a line', abilities: ['sweep'] },
      { id: 'wave', name: 'Wide acid wedge', abilities: ['wave'] },
      { id: 'volley', name: 'Acid volley of three', abilities: ['volley'] },
      { id: 'chain', name: 'Dives in twos (the second aimed ahead)', abilities: ['dive2'], rules: ['chain'] },
      { id: 'flap', name: 'Wing flap at takeoff (blows you back)', abilities: ['flap'] },
      { id: 'scream', name: 'Sonic scream (dazes you)', abilities: ['scream'] },
    ],
  },
  tiers: [
    { name: 'Harpy', health: 1300, speed: 84, scrap: 240, hitColor: '#7a5a5a', spawnSeconds: .8,
      size: { wallRadius: 15, hitRadius: 34, footprint: 14, feetOffset: 30, height: 82, width: 46 },
      art: { body: 'runner', scale: 2, tint: 'rgba(120,90,80,.5)', bone: '#d8c8b8', wings: 2.6, wingColor: '#6a4048' },
      featuresOff: ['wave', 'volley', 'chain', 'flap', 'scream'] },
    { name: 'Screecher', health: 2400, speed: 90, scrap: 340, hitColor: '#6a4a50', spawnSeconds: .8,
      size: { wallRadius: 16, hitRadius: 36, footprint: 15, feetOffset: 32, height: 88, width: 50 },
      art: { body: 'runner', scale: 2.15, tint: 'rgba(110,70,80,.55)', bone: '#e0d0c0', wings: 2.7, wingColor: '#5a3040' },
      flight: { highSeconds: 3, lowSeconds: 9 },
      weakPoints: [{ id: 'wings', layout: 'wings', spots: 2, regrowSpots: 2, radius: 9, spacing: 84, height: .62, hitFromBehindDegrees: 180, popDamage: 170, popHealthShare: .05, damageScale: 1.25, fallSeconds: 3, openIn: ['air'] }],
      abilities: { dive: { speed: 720, windup: .65, recovery: 1.2 }, sweep: { thickness: 48, length: 440 } },
      featuresOff: ['chain', 'flap', 'scream'] },
    { name: 'Banshee', health: 3900, speed: 96, scrap: 440, hitColor: '#5a3a48', spawnSeconds: .9,
      size: { wallRadius: 17, hitRadius: 38, footprint: 16, feetOffset: 34, height: 94, width: 54 },
      art: { body: 'runner', scale: 2.3, tint: 'rgba(90,60,90,.6)', bone: '#e8d8d0', wings: 2.8, wingColor: '#482438' },
      flight: { highSeconds: 2.5, lowSeconds: 10 },
      weakPoints: [{ id: 'wings', layout: 'wings', spots: 2, regrowSpots: 2, radius: 8, spacing: 90, height: .62, hitFromBehindDegrees: 180, popDamage: 240, popHealthShare: .05, damageScale: 1.25, fallSeconds: 2.5, openIn: ['air'] }],
      abilities: { dive: { speed: 760, windup: .6, recovery: 1, windupJitter: .3 }, sweep: { thickness: 48, length: 440 } } },
  ],
  encounter: { bosses: 1, supportShare: .35 },
};
{ const r = mbLoad(MBHARPY, { official: 1 }); if (!r.ok) throw new Error('miniboss/harpy.js is not a valid boss definition: ' + r.errors.join(' · ')) }
