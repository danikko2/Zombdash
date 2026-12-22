//# miniboss/berserker.js — Archetype 8: the Berserker family (Berserker, Frenzy, Bloodrage), as a boss definition
// A lean mutation with long limbs, exposed muscle and an aggressive stance. It never stops coming (relentless pursuit)
// and attacks in quick combinations and lunges. Its rage meter (the red bar under its health) fills as it takes damage,
// misses and slams into walls (slamming into a wall makes it angrier, it is not stunned). Full: it roars and rages
// (flushed red, faster, attacking more often), then must rest, exhausted, its armour off: the moment to hurt it.
// Berserker: slower rage, a long exhaustion; two-hit combos, a lunge, an overhead smash, a leap.
// Frenzy: faster rage; three-hit combos; it grabs and squeezes (mash fire or a direction to break free; teammates can
// shoot it to make it let go).
// Bloodrage: rage builds twice as fast below half health; chained lunges; a harder grab that ends with a throw.
// Every number is a starting value for playtesting (Game Balance → Mini-bosses); every feature can be switched off tier by
// tier (Game Balance → Boss abilities). Nothing here is code: it is built from the ability library and behaviour rules.
const MBBERSERK = {
  format: 'zombdash-boss', version: 1, id: 'bsk', name: 'Berserker',
  base: {
    voice: 'roar', maxAtOnce: 2, armor: .25, armorOffIn: ['rec', 'stun'], turnSpeed: 5, holdDistance: 40, propDamage: 6,
    pursuit: { fromDistance: 140, fullDistance: 380, maxScale: 1.6, rampSeconds: 2 },
    rage: { max: 100, fromDamage: 2.5, fromMiss: 10, fromWall: 18, drainPerSecond: 4, lowHealthShare: .5, lowHealthScale: 1, seconds: 6, speedScale: 1.45, aggression: 1.6, exhaustSeconds: 3.5 },
    abilities: {
      swipe: { kind: 'melee', reach: 82, arcDegrees: 130, trackShare: .6, damage: 2, zombieDamage: 12, windup: .38, recovery: .2, cooldown: 1.2 },
      swipe2: { kind: 'melee', reach: 86, arcDegrees: 150, trackShare: .5, damage: 2, zombieDamage: 12, windup: .22, recovery: .35, cooldown: 0 },
      swipe3: { kind: 'melee', reach: 92, arcDegrees: 200, trackShare: .4, damage: 2, zombieDamage: 14, windup: .25, recovery: .5, cooldown: 0 },
      smash: { kind: 'melee', reach: 96, arcDegrees: 70, trackShare: .5, damage: 3, zombieDamage: 20, windup: .6, recovery: .6, cooldown: 3.5 },
      lunge: { kind: 'melee', reach: 70, arcDegrees: 90, trackShare: .6, damage: 2, zombieDamage: 12, lungeDistance: 140, lungeSeconds: .25, windup: .5, recovery: .6, cooldown: 3 },
      lunge2: { kind: 'melee', reach: 70, arcDegrees: 90, trackShare: .7, damage: 2, zombieDamage: 12, lungeDistance: 130, lungeSeconds: .22, windup: .3, recovery: .25, cooldown: 0 },
      lunge3: { kind: 'melee', reach: 74, arcDegrees: 100, trackShare: .7, damage: 2, zombieDamage: 14, lungeDistance: 130, lungeSeconds: .22, windup: .3, recovery: .7, cooldown: 0 },
      leap: { kind: 'pounce', maxRange: 320, speed: 600, height: 40, landingRadius: 50, damage: 2, zombieDamage: 20, windup: .6, trackShare: .6, recovery: .9, cooldown: 5 },
      grab: { kind: 'grab', reach: 82, arcDegrees: 100, trackShare: .5, seconds: 3, damage: 1, tickSeconds: 1, presses: 12, releaseShare: .05, immunitySeconds: 3, reelSeconds: .8, windup: .6, recovery: .4, cooldown: 7 },
      roar: { kind: 'shockwave', radius: 140, speed: 500, thickness: 30, damage: 0, zombieDamage: 8, push: 80, windup: .35, recovery: .2, cooldown: 0 },
    },
    behavior: [
      { id: 'combo', use: ['swipe', 'swipe2'], when: { withinReach: .95, angleDegrees: { lt: 60 } }, priority: 50, weight: .5 },
      { id: 'combo3', use: ['swipe', 'swipe2', 'swipe3'], when: { withinReach: .95, angleDegrees: { lt: 60 } }, priority: 50, weight: 1 },
      { id: 'grab', use: 'grab', when: { withinReach: .9, angleDegrees: { lt: 50 } }, priority: 50, weight: .7 },
      { id: 'smash', use: 'smash', when: { withinReach: .95, angleDegrees: { lt: 40 } }, priority: 50, weight: .35 },
      { id: 'lunge', use: 'lunge', when: { distance: { gt: 90, lt: 210 }, lineOfSight: true }, priority: 44 },
      { id: 'chain', use: ['lunge', 'lunge2', 'lunge3'], when: { distance: { gt: 90, lt: 230 }, lineOfSight: true }, priority: 47 },
      { id: 'leap', use: 'leap', when: { distance: { gt: 200 }, withinReach: 1, lineOfSight: true }, priority: 42 },
      { id: 'roar', use: 'roar', on: 'rage', when: {}, priority: 50 },
    ],
    features: [
      { id: 'pursuit', name: 'Relentless pursuit', passive: 'pursuit' },
      { id: 'rage', name: 'Rage, then exhaustion', passive: 'rage', abilities: ['roar'] },
      { id: 'combo', name: 'Two-hit combo', abilities: ['swipe', 'swipe2'], rules: ['combo'] },
      { id: 'smash', name: 'Overhead smash', abilities: ['smash'] },
      { id: 'lunge', name: 'Lunge', abilities: ['lunge'], rules: ['lunge'] },
      { id: 'leap', name: 'Leap at you', abilities: ['leap'] },
      { id: 'combo3', name: 'Three-hit combo', abilities: ['swipe3'], rules: ['combo3'] },
      { id: 'grab', name: 'Grab and squeeze (mash to escape)', abilities: ['grab'] },
      { id: 'chain', name: 'Chained lunges', abilities: ['lunge2', 'lunge3'], rules: ['chain'] },
    ],
  },
  tiers: [
    { name: 'Berserker', health: 1100, speed: 74, scrap: 240, hitColor: '#8a3a30', spawnSeconds: .8,
      size: { wallRadius: 16, hitRadius: 30, footprint: 15, feetOffset: 32, height: 86, width: 46 },
      art: { body: 'runner', scale: 2.2, widthScale: .85, tint: 'rgba(170,60,50,.5)', bone: '#e8c8b8' },
      featuresOff: ['combo3', 'grab', 'chain'] },
    { name: 'Frenzy', health: 2000, speed: 80, scrap: 340, hitColor: '#7a2a28', spawnSeconds: .8,
      size: { wallRadius: 17, hitRadius: 32, footprint: 16, feetOffset: 34, height: 92, width: 50 },
      art: { body: 'runner', scale: 2.35, widthScale: .85, tint: 'rgba(160,40,40,.55)', bone: '#f0d0c0' },
      rage: { fromDamage: 3.5, fromMiss: 14, fromWall: 24, exhaustSeconds: 2.8 },
      featuresOff: ['chain'] },
    { name: 'Bloodrage', health: 3100, speed: 86, scrap: 440, hitColor: '#6a1a20', spawnSeconds: .9,
      size: { wallRadius: 18, hitRadius: 34, footprint: 17, feetOffset: 36, height: 98, width: 54 },
      art: { body: 'runner', scale: 2.5, widthScale: .85, tint: 'rgba(150,20,30,.6)', bone: '#f8d8c8' },
      rage: { fromDamage: 3.5, fromMiss: 14, fromWall: 24, lowHealthScale: 2, speedScale: 1.55, exhaustSeconds: 2.3 },
      abilities: { grab: { seconds: 3.5, damage: 2, tickSeconds: .8, presses: 16, throwDistance: 150, throwDamage: 2 } } },
  ],
  encounter: { bosses: 1, supportShare: .35 },
};
{ const r = mbLoad(MBBERSERK, { official: 1 }); if (!r.ok) throw new Error('miniboss/berserker.js is not a valid boss definition: ' + r.errors.join(' · ')) }
