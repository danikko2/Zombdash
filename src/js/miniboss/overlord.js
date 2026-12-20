//# miniboss/overlord.js — Archetype 10: the Overlord family (Overlord, Dominion, Hive Mind), as a boss definition
// A tall, unnaturally thin humanoid with a swollen head, long arms and glowing growths along its spine. It is dangerous
// through the horde, not by itself: it stays behind the zombies round it (passive screen) and strengthens them with
// pulses (empower: faster and quicker to attack; marked with a glowing eye). It does not make zombies: its encounter
// brings a bigger horde (a whole wave and more) and reinforcements while it lives. Up close it pushes players away and
// slows them (a short psychic pulse); from afar it sends a wider pulse, psychic bolts and bone spines out of the ground.
// The glowing growths on its back are its weak point: they open while it uses an ability (hit from behind: flank the horde).
// Overlord: zombies faster and quicker to attack.
// Dominion: also tougher and healing; a fan of bolts that slow; a line of spines.
// Hive Mind: stronger pulses; sends groups of zombies to come at you from both sides; raises zombies killed near it a
// moment ago for a while (each only once; they crumble when it dies); a ring of spines round you.
// The zombies it strengthens go into a frenzy (they sprint at twice their speed and leap the last steps onto you) and
// mutate by kind (Walkers as fast as Runners, Brutes grow and knock you back, Spitters fire a fan, Exploders blow wider).
// It overcharges zombies into champions (bigger, glowing, four times the health, knock you back), and now and then it
// screams a rush: every zombie on the map runs at twice its normal speed for 10 s, glowing red (rare: a long cooldown).
// Everything it gave the horde goes the moment it dies. Every number is a starting value for playtesting (Game Balance →
// Mini-bosses); every feature can be switched off tier by tier (Game Balance → Boss abilities).
const MBOVL = {
  format: 'zombdash-boss', version: 1, id: 'ovl', name: 'Overlord',
  base: {
    voice: 'shriek', maxAtOnce: 1, armor: .2, armorOffIn: ['rec', 'stun'], turnSpeed: 3, holdDistance: 60, propDamage: 3,
    screen: { radius: 380, behindDistance: 110, minZombies: 3, closeDistance: 150 },
    keepAway: { nearDistance: 240, farDistance: 460, backScale: .9 },
    frenzy: { sprint: 2, lungeDistance: 60, lungeRange: 90, lungeCooldown: 1.6 },
    mutate: { walkerSpeed: 1.46, bruteSize: 1.35, bruteKnockback: 70, spitterShots: 3, exploderRadius: 1.6 },
    weakPoints: [{ id: 'spine', layout: 'row', spots: 3, regrowSpots: 3, radius: 7, spacing: 10, behind: 8, height: .62, heightKneeling: .5, hitFromBehindDegrees: 120, popDamage: 90, popHealthShare: .05, damageScale: 1.5, openIn: ['wind', 'act', 'rec', 'stun'] }],
    abilities: {
      empower: { kind: 'empower', radius: 320, max: 10, seconds: 6, speed: 1.35, resist: 1, heal: 0, windup: .8, recovery: .6, cooldown: 7 },
      pulse: { kind: 'shockwave', look: 'psychic', radius: 300, speed: 260, thickness: 26, damage: 2, zombieDamage: 0, windup: 1, recovery: .7, cooldown: 6 },
      repel: { kind: 'shockwave', look: 'psychic', radius: 150, speed: 460, thickness: 30, damage: 1, zombieDamage: 0, push: 90, slowValue: .5, slowSeconds: 2, windup: .45, recovery: .5, cooldown: 4 },
      bolt: { kind: 'bolt', look: 'psychic', count: 1, speed: 420, maxRange: 520, width: 12, damage: 2, windup: .6, trackShare: .7, recovery: .4, cooldown: 3 },
      spines: { kind: 'erupt', look: 'rock', delivery: 'ground', shape: 'scatter', center: 'target', maxRange: 480, count: 5, spread: 110, thickness: 40, damage: 2, zombieDamage: 0, windup: 1, trackShare: .5, recovery: .6, cooldown: 8 },
      lance: { kind: 'erupt', look: 'rock', delivery: 'ground', shape: 'line', center: 'target', maxRange: 460, length: 420, thickness: 38, damage: 2, zombieDamage: 0, windup: .9, trackShare: .5, recovery: .6, cooldown: 7 },
      flank: { kind: 'flank', radius: 420, count: 8, sideDistance: 170, seconds: 4, speedScale: 1.3, windup: .7, recovery: .5, cooldown: 10 },
      revive: { kind: 'revive', count: 5, withinSeconds: 10, radius: 420, seconds: 12, healthShare: .6, cap: 10, windup: 1, recovery: .8, cooldown: 12 },
      champion: { kind: 'champion', radius: 420, count: 1, cap: 1, healthScale: 4, speedScale: 1.3, sizeScale: 1.5, knockback: 80, windup: .9, recovery: .6, cooldown: 14 },
      rush: { kind: 'rush', speed: 2, seconds: 10, windup: 1.6, recovery: 1, cooldown: 55 },
      cage: { kind: 'erupt', look: 'rock', delivery: 'ground', shape: 'ring', center: 'target', maxRange: 460, radius: 110, thickness: 40, damage: 2, zombieDamage: 0, windup: 1.1, trackShare: .4, recovery: .7, cooldown: 12 },
    },
    behavior: [
      { id: 'empower', use: 'empower', when: { zombiesNearby: { gte: 2 } }, priority: 46 },
      { id: 'repel', use: 'repel', when: { distance: { lt: 130 } }, priority: 60 },
      { id: 'pulse', use: 'pulse', when: { distance: { lt: 290 }, lineOfSight: true }, priority: 44 },
      { id: 'bolt', use: 'bolt', when: { distance: { gt: 140 }, withinReach: 1, lineOfSight: true }, priority: 38 },
      { id: 'spines', use: 'spines', when: { distance: { gt: 150, lt: 480 }, lineOfSight: true }, priority: 40 },
      { id: 'lance', use: 'lance', when: { distance: { gt: 150, lt: 460 }, lineOfSight: true }, priority: 41 },
      { id: 'flank', use: 'flank', when: { zombiesNearby: { gte: 4 }, distance: { gt: 160 } }, priority: 48 },
      { id: 'revive', use: 'revive', when: {}, priority: 47 },
      { id: 'champion', use: 'champion', when: { zombiesNearby: { gte: 1 } }, priority: 49 },
      { id: 'rush', use: 'rush', when: { time: { gte: 25 } }, priority: 70 },
      { id: 'cage', use: 'cage', when: { distance: { gt: 150, lt: 460 }, lineOfSight: true }, priority: 42 },
    ],
    features: [
      { id: 'screen', name: 'Stays behind the horde', passive: 'screen' },
      { id: 'empower', name: 'Empowers the zombies round it', abilities: ['empower'] },
      { id: 'repel', name: 'Repel (pushes you away, slows)', abilities: ['repel'] },
      { id: 'pulse', name: 'Psychic pulse', abilities: ['pulse'] },
      { id: 'bolt', name: 'Psychic bolts', abilities: ['bolt'] },
      { id: 'spines', name: 'Bone spines (scattered)', abilities: ['spines'] },
      { id: 'lance', name: 'Bone spines in a line', abilities: ['lance'] },
      { id: 'flank', name: 'Sends zombies round both sides', abilities: ['flank'] },
      { id: 'revive', name: 'Raises the dead for a while', abilities: ['revive'] },
      { id: 'cage', name: 'Ring of spines round you', abilities: ['cage'] },
      { id: 'frenzy', name: 'Frenzy (its zombies sprint and leap)', passive: 'frenzy' },
      { id: 'mutate', name: 'Mutations by kind of zombie', passive: 'mutate' },
      { id: 'champion', name: 'Champions (overcharged zombies)', abilities: ['champion'] },
      { id: 'rush', name: 'Rush (every zombie runs at you)', abilities: ['rush'] },
    ],
  },
  tiers: [
    { name: 'Overlord', health: 1300, speed: 52, scrap: 260, hitColor: '#7a5a8a', spawnSeconds: 1,
      size: { wallRadius: 16, hitRadius: 26, footprint: 15, feetOffset: 34, height: 104, width: 40 },
      art: { body: 'walker', scale: 2.7, widthScale: .62, tint: 'rgba(150,120,170,.55)', bone: '#d8c8e0', headSize: 1.15, glowColor: '#b48aff' },
      featuresOff: ['lance', 'flank', 'revive', 'cage'] },
    { name: 'Dominion', health: 3000, speed: 54, scrap: 360, hitColor: '#6a4a7a', spawnSeconds: 1,
      size: { wallRadius: 17, hitRadius: 28, footprint: 16, feetOffset: 36, height: 110, width: 42 },
      art: { body: 'walker', scale: 2.85, widthScale: .6, tint: 'rgba(130,100,160,.6)', bone: '#e0d0e8', headSize: 1.25, glowColor: '#c86aff' },
      frenzy: { sprint: 2.1, lungeDistance: 70, lungeRange: 95, lungeCooldown: 1.4 }, mutate: { bruteKnockback: 85 },
      abilities: { champion: { cap: 2 }, rush: { cooldown: 50 }, empower: { speed: 1.45, resist: .6, heal: .03, seconds: 7, max: 12 }, bolt: { count: 3, spreadDegrees: 24, slowValue: .6, slowSeconds: 1.5 }, repel: { push: 110 } },
      featuresOff: ['flank', 'revive', 'cage'] },
    { name: 'Hive Mind', health: 4600, speed: 56, scrap: 460, hitColor: '#5a3a6a', spawnSeconds: 1.1,
      size: { wallRadius: 18, hitRadius: 30, footprint: 17, feetOffset: 38, height: 116, width: 44 },
      art: { body: 'walker', scale: 3, widthScale: .58, tint: 'rgba(110,80,150,.65)', bone: '#e8d8f0', headSize: 1.35, glowColor: '#e06aff' },
      weakPoints: [{ id: 'spine', layout: 'row', spots: 3, regrowSpots: 3, radius: 6, spacing: 10, behind: 8, height: .62, heightKneeling: .5, hitFromBehindDegrees: 110, popDamage: 140, popHealthShare: .05, damageScale: 1.5, openIn: ['wind', 'act', 'rec', 'stun'] }],
      frenzy: { sprint: 2.25, lungeDistance: 80, lungeRange: 100, lungeCooldown: 1.2 }, mutate: { bruteKnockback: 100, spitterShots: 5, exploderRadius: 1.8 },
      abilities: { champion: { count: 2, cap: 3 }, rush: { cooldown: 45 }, empower: { speed: 1.6, resist: .5, heal: .05, seconds: 8, max: 16, cooldown: 6 }, bolt: { count: 5, spreadDegrees: 40, slowValue: .6, slowSeconds: 1.5, lead: .3 }, repel: { push: 130 }, pulse: { radius: 340 } } },
  ],
  encounter: { bosses: 1, supportShare: 1, supportShareStep: .25, reinforceEverySeconds: 8, reinforceCount: 4, reinforceMax: 40, stopSupportWhenBossesDie: true },
};
{ const r = mbLoad(MBOVL, { official: 1 }); if (!r.ok) throw new Error('miniboss/overlord.js is not a valid boss definition: ' + r.errors.join(' · ')) }
