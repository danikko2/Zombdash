//# miniboss/broodmother.js — Archetype 5: the Broodmother family (three tiers; working names), as a boss definition
// A very large spider (the director's look, Dec 18: it replaces the spec's swollen humanoid). It puts pressure on players
// through its brood rather than by chasing them: every so often its sacs split and a group of ordinary zombies crawl out
// round it (baby spiders: ordinary zombies underneath, drawn as spiderlings), never more than a cap at once; after that it rests, its armour off (its weak moment). It keeps its distance,
// webs players still from afar (web snare: struggle to break free) and throws web patches that slow anyone on them to a
// crawl. Players who come close get stabbed with its front legs.
// It is too big for doorways and doesn't try: when its target is indoors it waits outside (keepAway.waitOutside) and
// sends its brood in.
// Tier 1: weak crawling brood (Splitlings); it backs away from nearby players.
// Tier 2: a mixed brood (Splitlings, Runners, Spitters); a sweep of its legs all round; a net of web thrown in an arc behind
// a player backing away.
// Tier 3: an armoured brood (Brutes, Dashers, Splitlings); four protective sacs on its abdomen: pop them all and the
// tissue under them is exposed (no armour for a while), then they grow back; a cage of web all round a player.
// Every number is a starting value for playtesting (Game Balance → Mini-bosses); every feature can be switched off tier by
// tier (Game Balance → Boss abilities). Nothing here is code: it is built from the ability library and behaviour rules.
const MBBROODM = {
  format: 'zombdash-boss', version: 1, id: 'brood', name: 'Broodmother',
  base: {
    voice: 'shriek', maxAtOnce: 1, armor: .35, armorOffIn: ['rec', 'stun'], turnSpeed: 2.2, holdDistance: 80, propDamage: 6,
    keepAway: { nearDistance: 220, farDistance: 420, backScale: .8, waitOutside: true },
    abilities: {
      brood: { kind: 'summon', look: 'spider', count: 4, cap: 8, radius: 90, kind1: 'splitling', windup: 1, recovery: 2.5, cooldown: 9 },
      snare: { kind: 'snare', maxRange: 420, speed: 520, seconds: 1.6, struggle: .8, width: 16, windup: .7, trackShare: .75, recovery: .5, cooldown: 8 },
      web: { kind: 'throw', look: 'web', maxRange: 500, speed: 380, impactRadius: 40, damage: 0, zombieDamage: 0, poolRadius: 130, poolSeconds: 8, poolEffect: 'slow', poolDamage: .3, poolZombieDamage: 0, windup: .7, recovery: .5, cooldown: 9 },
      stab: { kind: 'melee', reach: 115, arcDegrees: 120, trackShare: .5, damage: 2, zombieDamage: 12, windup: .55, recovery: .6, cooldown: 2 },
      sweep: { kind: 'melee', reach: 120, arcDegrees: 320, trackShare: .2, damage: 2, zombieDamage: 14, windup: .8, recovery: .7, cooldown: 6 },
      net: { kind: 'erupt', look: 'web', delivery: 'barrage', shape: 'arc', center: 'target', maxRange: 460, radius: 90, arcDegrees: 120, thickness: 44, damage: 0, zombieDamage: 0, poolSeconds: 6, poolEffect: 'slow', poolDamage: .3, poolZombieDamage: 0, windup: 1, trackShare: .5, recovery: .6, cooldown: 10 },
      cage: { kind: 'erupt', look: 'web', delivery: 'barrage', shape: 'ring', center: 'target', maxRange: 460, radius: 110, thickness: 44, damage: 0, zombieDamage: 0, poolSeconds: 6, poolEffect: 'slow', poolDamage: .3, poolZombieDamage: 0, windup: 1.2, trackShare: .4, recovery: .7, cooldown: 14 },
    },
    behavior: [
      { id: 'brood', use: 'brood', when: {}, priority: 45 },
      { id: 'snare', use: 'snare', when: { distance: { gt: 110 }, withinReach: 1, lineOfSight: true, targetNoEffect: 'web' }, priority: 42 },
      { id: 'web', use: 'web', when: { distance: { gt: 150 }, withinReach: 1, lineOfSight: true }, priority: 38 },
      { id: 'stab', use: 'stab', when: { withinReach: .95, angleDegrees: { lt: 60 } }, priority: 55 },
      { id: 'sweep', use: 'sweep', when: { distance: { lt: 115 } }, priority: 52 },
      { id: 'net', use: 'net', when: { distance: { gt: 150, lt: 460 }, lineOfSight: true }, priority: 40 },
      { id: 'cage', use: 'cage', when: { distance: { gt: 150, lt: 460 }, lineOfSight: true, targetNoEffect: 'slow' }, priority: 41 },
    ],
    features: [
      { id: 'keepAway', name: 'Keeps away (waits outside buildings)', passive: 'keepAway' },
      { id: 'brood', name: 'Brood (zombies crawl out of its sacs)', abilities: ['brood'] },
      { id: 'snare', name: 'Web snare (holds you still)', abilities: ['snare'] },
      { id: 'web', name: 'Web patch (slows you)', abilities: ['web'] },
      { id: 'stab', name: 'Leg stab (close)', abilities: ['stab'] },
      { id: 'sweep', name: 'Leg sweep all round', abilities: ['sweep'] },
      { id: 'net', name: 'Web net behind you (arc)', abilities: ['net'] },
      { id: 'cage', name: 'Web cage all round you', abilities: ['cage'] },
    ],
  },
  tiers: [
    { name: 'Broodmother', health: 1200, speed: 58, scrap: 240, hitColor: '#5a4a3a', spawnSeconds: 1.2,
      size: { wallRadius: 34, hitRadius: 58, footprint: 30, feetOffset: 30, height: 70, width: 140 },
      art: { body: 'spider', tint: '#3a2a24', bone: '#c8b08a', legs: 8, legStyle: 'spider', legReach: 1.45, kneeHeight: 1, legThickness: 1.2, legColor: '#3a2a24' },
      featuresOff: ['sweep', 'net', 'cage'] },
    { name: 'Brood Queen', health: 2400, speed: 62, scrap: 340, hitColor: '#4a3a40', spawnSeconds: 1.2,
      size: { wallRadius: 36, hitRadius: 62, footprint: 32, feetOffset: 32, height: 76, width: 152 },
      art: { body: 'spider', tint: '#2a1e2a', bone: '#b8586a', legs: 8, legStyle: 'spider', legReach: 1.45, kneeHeight: 1.05, legThickness: 1.25, legColor: '#2a1e2a' },
      armor: .45,
      abilities: { brood: { count: 5, cap: 10, kind1: 'splitling', kind2: 'runner', kind3: 'spitter' }, snare: { seconds: 2, speed: 560 } },
      featuresOff: ['cage'] },
    { name: 'Brood Empress', health: 4200, speed: 66, scrap: 440, hitColor: '#3a2a30', spawnSeconds: 1.3,
      size: { wallRadius: 38, hitRadius: 66, footprint: 34, feetOffset: 34, height: 82, width: 166 },
      art: { body: 'spider', tint: '#1e1418', bone: '#d84a3a', legs: 8, legStyle: 'spider', legReach: 1.45, kneeHeight: 1.1, legThickness: 1.3, legColor: '#1e1418' },
      armor: .6,
      weakPoints: [{ id: 'sacs', layout: 'row', spots: 4, regrowSpots: 4, radius: 9, spacing: 17, behind: 40, height: .45, heightKneeling: .45, hitFromBehindDegrees: 180, popDamage: 220, popHealthShare: .03, damageScale: 1, exposeSeconds: 4, openIn: ['pursue', 'wind', 'act', 'rec', 'stun'] }],
      abilities: { brood: { count: 5, cap: 12, kind1: 'brute', kind2: 'dasher', kind3: 'splitling', cooldown: 10 }, snare: { seconds: 2.4, speed: 600, lead: .3, cooldown: 7 }, web: { poolRadius: 155, cooldown: 8 } } },
  ],
  encounter: { bosses: 1, supportShare: .3 },
};
{ const r = mbLoad(MBBROODM, { official: 1 }); if (!r.ok) throw new Error('miniboss/broodmother.js is not a valid boss definition: ' + r.errors.join(' · ')) }
