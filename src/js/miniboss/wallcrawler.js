//# miniboss/wallcrawler.js — Archetype 1: the Wall Crawler family (Stalker, Ravager, Nightmare), as a boss definition
// A mutated humanoid with long limbs and an arched back that moves like a spider. It finds a wall near it, climbs on and
// scuttles along the wall's edge toward its target, then lets go and pounces (no landing mark in the game: players read its
// crouch). It always tries to get the jump on you: it creeps round to your blind side, darts in while you look away and
// pounces when your back is turned or you reload. Its tongue shoots out very far and slaps a player. Indoors it runs upside
// down on the ceiling (where a map has one: HS.CEIL, editable in the Workshop): shots can't reach it up there, but an
// explosion or fire knocks it down, stunned; it claws anyone who comes close underneath. Animated limbs (art.legs).
// After a pounce it is on the ground for a moment: its weak moment (no armour while it recovers), and it claws and lashes
// its tail at anyone close. With no wall near, it fights on the ground.
// Its weak point: four glowing mutation sacs, one at each gripping limb, open while it clings to a wall. Each has its own
// health; popping one loses that limb's grip (it crawls slower, the limb dangles); popping all four drops it off the
// wall, stunned. They grow back when it climbs on again.
// Stalker: big, easy sacs, long recovery, single pounces and a drop onto players who walk under its wall.
// Ravager: smaller, tougher sacs; spits acid and fires lines of acid shots from the wall.
// Nightmare: partly armoured sacs, short recovery, pounces that come in twos, at uneven times, aimed where you are going,
// and acid barrages all round you.
// Every number is a starting value for playtesting (Game Balance → Mini-bosses); every feature can be switched off tier by
// tier (Game Balance → Boss abilities). Nothing here is code: it is built from the ability library and behaviour rules.
const MBCRAWL = {
  format: 'zombdash-boss', version: 1, id: 'crawler', name: 'Wall Crawler',
  base: {
    voice: 'shriek', maxAtOnce: 2, armor: .5, armorOffIn: ['rec', 'stun'], turnSpeed: 4, holdDistance: 50, propDamage: 4,
    climb: { searchRadius: 320, minWallSize: 48, speedScale: 1.7, lostGripScale: .75, lift: 14, regripSeconds: .8 },
    ambush: { flankDistance: 140, degrees: 70, sprintScale: 1.5, veer: 1.1, closeDistance: 140 },
    ceiling: { upSeconds: .45, speedScale: 1.3, height: 44, knockSeconds: 2.4, cooldown: 4, maxSeconds: 12 },
    weakPoints: [{ id: 'sacs', layout: 'limbs', spots: 4, regrowSpots: 4, radius: 10, popDamage: 80, popHealthShare: .04, damageScale: 1, fallSeconds: 3.5, openIn: ['wall'] }],
    abilities: {
      pounce: { kind: 'pounce', maxRange: 380, speed: 650, height: 60, landingRadius: 48, damage: 2, zombieDamage: 20, windup: .75, trackShare: .6, recovery: 1.6, cooldown: 3.5 },
      drop: { kind: 'pounce', maxRange: 200, speed: 700, height: 30, landingRadius: 56, damage: 3, zombieDamage: 24, windup: .45, trackShare: .5, recovery: 1.4, cooldown: 4 },
      claw: { kind: 'melee', reach: 72, arcDegrees: 110, trackShare: .5, damage: 2, zombieDamage: 12, windup: .45, recovery: .5, cooldown: 1.6 },
      tail: { kind: 'melee', reach: 90, arcDegrees: 240, trackShare: .3, damage: 2, zombieDamage: 10, windup: .6, recovery: .6, cooldown: 3.5 },
      spit: { kind: 'throw', look: 'acid', volley: 2, volleySpread: 70, maxRange: 520, speed: 360, impactRadius: 30, damage: 2, zombieDamage: 10, poolRadius: 44, poolSeconds: 3, poolDamage: 1, poolZombieDamage: 8, windup: .8, recovery: .5, cooldown: 4 },
      streak: { kind: 'erupt', look: 'acid', delivery: 'barrage', shape: 'line', center: 'target', maxRange: 420, length: 420, thickness: 40, damage: 2, zombieDamage: 15, poolSeconds: 3, poolDamage: 1, poolZombieDamage: 8, windup: 1, trackShare: .5, recovery: .6, cooldown: 7 },
      pounce2: { kind: 'pounce', maxRange: 380, speed: 680, height: 50, landingRadius: 48, damage: 2, zombieDamage: 20, windup: .4, trackShare: .7, lead: .35, recovery: 1.1, cooldown: 0 },
      tongue: { kind: 'lash', maxRange: 240, speed: 1100, width: 12, damage: 2, push: 40, zombieDamage: 10, windup: .55, trackShare: .75, recovery: .5, cooldown: 6 },
      ceilClaw: { kind: 'melee', reach: 80, arcDegrees: 200, trackShare: .6, damage: 2, zombieDamage: 10, windup: .35, recovery: .45, cooldown: 1.4 },
      rain: { kind: 'erupt', look: 'acid', delivery: 'barrage', shape: 'scatter', center: 'target', maxRange: 520, count: 7, spread: 180, thickness: 46, damage: 2, zombieDamage: 15, poolSeconds: 3, poolDamage: 1, poolZombieDamage: 8, windup: 1.1, trackShare: .4, recovery: .6, cooldown: 9 },
    },
    behavior: [
      { id: 'pounce', use: 'pounce', when: { clinging: false, upOnCeiling: false, withinReach: 1, distance: { gt: 110 }, lineOfSight: true }, priority: 40 },
      { id: 'pounceWall', use: 'pounce', when: { clingSeconds: { gte: 2 }, withinReach: 1, distance: { gt: 110 }, lineOfSight: true }, priority: 40 },
      { id: 'drop', use: 'drop', when: { clingSeconds: { gte: .6 }, distance: { lt: 190 }, lineOfSight: true }, priority: 60 },
      { id: 'claw', use: 'claw', when: { clinging: false, upOnCeiling: false, withinReach: .95, angleDegrees: { lt: 55 } }, priority: 50 },
      { id: 'tail', use: 'tail', when: { clinging: false, upOnCeiling: false, distance: { lt: 95 }, angleDegrees: { gt: 70 } }, priority: 48 },
      { id: 'spit', use: 'spit', when: { clinging: true, distance: { gt: 160 }, withinReach: 1, lineOfSight: true }, priority: 34 },
      { id: 'streak', use: 'streak', when: { clinging: true, distance: { gt: 160, lt: 420 }, lineOfSight: true }, priority: 36 },
      { id: 'double', use: ['pounce', 'pounce2'], when: { withinReach: 1, distance: { gt: 110 }, lineOfSight: true, clingSeconds: { gte: 1 } }, priority: 44 },
      { id: 'doubleGround', use: ['pounce', 'pounce2'], when: { clinging: false, upOnCeiling: false, withinReach: 1, distance: { gt: 110 }, lineOfSight: true }, priority: 44 },
      { id: 'rain', use: 'rain', when: { clinging: true, distance: { gt: 180, lt: 520 }, lineOfSight: true }, priority: 37 },
      { id: 'ambush', use: 'pounce', when: { upOnCeiling: false, targetAimDegrees: { gt: 70 }, withinReach: 1, distance: { gt: 90 }, lineOfSight: true }, priority: 47 },
      { id: 'ambushReload', use: 'pounce', when: { upOnCeiling: false, targetReloading: true, withinReach: 1, distance: { gt: 90 }, lineOfSight: true }, priority: 47 },
      { id: 'tongue', use: 'tongue', when: { distance: { gt: 90 }, withinReach: 1, lineOfSight: true }, priority: 42 },
      { id: 'ceilClaw', use: 'ceilClaw', when: { upOnCeiling: true, withinReach: .95 }, priority: 70 },
    ],
    features: [
      { id: 'climb', name: 'Climbs walls', passive: 'climb' },
      { id: 'pounce', name: 'Pounce', abilities: ['pounce'], rules: ['pounce', 'pounceWall'] },
      { id: 'drop', name: 'Drops onto you from its wall', abilities: ['drop'] },
      { id: 'claw', name: 'Claw (close)', abilities: ['claw'] },
      { id: 'tail', name: 'Tail lash (sides and back)', abilities: ['tail'] },
      { id: 'spit', name: 'Acid spit from the wall', abilities: ['spit'] },
      { id: 'streak', name: 'Acid barrage in a line from the wall', abilities: ['streak'] },
      { id: 'double', name: 'Pounces in twos (the second aimed ahead)', abilities: ['pounce2'], rules: ['double', 'doubleGround'] },
      { id: 'rain', name: 'Acid barrage all round you', abilities: ['rain'] },
      { id: 'ambush', name: 'Gets the jump on you', passive: 'ambush', rules: ['ambush', 'ambushReload'] },
      { id: 'tongue', name: 'Tongue lash (long reach)', abilities: ['tongue'] },
      { id: 'ceiling', name: 'Ceiling run indoors (claws from above)', passive: 'ceiling', abilities: ['ceilClaw'] },
    ],
  },
  tiers: [
    { name: 'Stalker', health: 950, speed: 100, scrap: 220, hitColor: '#8a6a8a', spawnSeconds: .9,
      size: { wallRadius: 16, hitRadius: 30, footprint: 15, feetOffset: 30, height: 80, width: 50 },
      art: { body: 'runner', scale: 1.9, tint: 'rgba(110,80,120,.55)', bone: '#bfb0c8', legs: 4, legStyle: 'limb', legReach: 1.05, kneeHeight: .4, stepSeconds: .22, legColor: '#7a2c24' },
      featuresOff: ['spit', 'streak', 'double', 'rain'] },
    { name: 'Ravager', health: 1800, speed: 108, scrap: 320, hitColor: '#7a5a80', spawnSeconds: .9,
      size: { wallRadius: 17, hitRadius: 32, footprint: 16, feetOffset: 32, height: 86, width: 54 },
      art: { body: 'runner', scale: 2.05, tint: 'rgba(100,70,110,.6)', bone: '#c8b8d0', legs: 4, legStyle: 'limb', legReach: 1.05, kneeHeight: .4, stepSeconds: .22, legColor: '#6e2630' },
      weakPoints: [{ id: 'sacs', layout: 'limbs', spots: 4, regrowSpots: 4, radius: 8, popDamage: 110, popHealthShare: .04, damageScale: 1, fallSeconds: 2.8, openIn: ['wall'] }],
      abilities: { pounce: { recovery: 1.2 }, drop: { recovery: 1.1 }, tongue: { maxRange: 270 } },
      featuresOff: ['double', 'rain'] },
    { name: 'Nightmare', health: 3300, speed: 116, scrap: 420, hitColor: '#6a4a70', spawnSeconds: 1,
      size: { wallRadius: 18, hitRadius: 34, footprint: 17, feetOffset: 34, height: 92, width: 58 },
      art: { body: 'runner', scale: 2.2, tint: 'rgba(90,50,100,.65)', bone: '#d0c0d8', legs: 4, legStyle: 'limb', legReach: 1.05, kneeHeight: .4, stepSeconds: .22, legColor: '#5e1e2a' },
      weakPoints: [{ id: 'sacs', layout: 'limbs', spots: 4, regrowSpots: 4, radius: 7, popDamage: 130, popHealthShare: .04, damageScale: 1, armor: .4, fallSeconds: 2.2, openIn: ['wall'] }],
      abilities: { pounce: { recovery: .9, windupJitter: .35, lead: .3 }, drop: { recovery: .9, windupJitter: .3 }, tongue: { maxRange: 300, lead: .3, cooldown: 4.5 } },
      behavior: [{ id: 'pounceWall', use: 'pounce', when: { clingSeconds: { gte: 1 }, withinReach: 1, distance: { gt: 110 }, lineOfSight: true }, priority: 40 }] },
  ],
  encounter: { bosses: 1, supportShare: .4 },
};
{ const r = mbLoad(MBCRAWL, { official: 1 }); if (!r.ok) throw new Error('miniboss/wallcrawler.js is not a valid boss definition: ' + r.errors.join(' · ')) }
