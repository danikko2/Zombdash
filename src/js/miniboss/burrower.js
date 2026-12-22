//# miniboss/burrower.js — Archetype 6: the Burrower family (Gravedigger, Lurker, Undertaker), as a boss definition
// A low, broad mutation with shovel-like forelimbs. It dives head first into the ground and burrows like a mole, leaving
// a ridge of broken ground along its path that stays for a minute before it fades. underground, shots pass over it and only a mound of
// heaving ground shows where it is; it travels to its next ambush and bursts out (an impact all round it), then fights
// above ground for a while (its damage window) before it digs down again. An explosion or a heavy blow digs it out,
// stunned. It is never underground for long.
// Gravedigger: comes up beside its target; a wide sweep and a lunging claw; throws clods of earth at players far away.
// Lurker: can also come up at range and fire a spread of hardened spikes; a line of spikes out of the ground.
// Undertaker: chains ambushes (straight back down after a short time up), alternating near and far, and as it comes up
// near it drags nearby players toward it for a moment; a ring of spikes round its target.
// Every number is a starting value for playtesting (Game Balance → Mini-bosses); every feature can be switched off tier by
// tier (Game Balance → Boss abilities). Nothing here is code: it is built from the ability library and behaviour rules.
const MBBURROW = {
  format: 'zombdash-boss', version: 1, id: 'burrow', name: 'Burrower',
  base: {
    voice: 'roar', maxAtOnce: 2, armor: .3, armorOffIn: ['rec', 'stun'], turnSpeed: 3.2, holdDistance: 44, propDamage: 6,
    burrow: { upSeconds: 7, downSeconds: 4, digSeconds: .8, diveDistance: 80, diveHeight: 44, diveAirShare: .35, trailSeconds: 60, trailFadeSeconds: 8, trailWidth: 1, trailSlow: .6, speedScale: 2.2, emergeDistance: 60, emergeAtRange: 'never', rangeDistance: 260, chain: 0, chainUpSeconds: 2.5, stunSeconds: 2.5, knockbackToDigOut: 600 },
    abilities: {
      burst: { kind: 'shockwave', radius: 110, speed: 520, thickness: 30, damage: 2, zombieDamage: 20, push: 40, windup: .6, recovery: .5, cooldown: 0 },
      sweep: { kind: 'melee', reach: 96, arcDegrees: 220, trackShare: .4, damage: 2, zombieDamage: 14, windup: .6, recovery: .7, cooldown: 3 },
      claw: { kind: 'melee', reach: 76, arcDegrees: 90, trackShare: .6, damage: 2, zombieDamage: 12, lungeDistance: 60, lungeSeconds: .22, windup: .5, recovery: .6, cooldown: 2 },
      clod: { kind: 'throw', look: 'rock', maxRange: 480, speed: 360, impactRadius: 36, damage: 2, zombieDamage: 12, windup: .7, recovery: .5, cooldown: 4 },
      spikes: { kind: 'bolt', look: 'spike', count: 5, spreadDegrees: 50, speed: 460, maxRange: 480, width: 11, damage: 2, windup: .55, trackShare: .7, recovery: .5, cooldown: 4 },
      spikesUp: { kind: 'bolt', look: 'spike', count: 5, spreadDegrees: 50, speed: 460, maxRange: 480, width: 11, damage: 2, windup: .5, trackShare: .7, recovery: .5, cooldown: 0 },
      fissure: { kind: 'erupt', look: 'rock', delivery: 'ground', shape: 'line', center: 'target', maxRange: 440, length: 400, thickness: 38, damage: 2, zombieDamage: 15, windup: .9, trackShare: .5, recovery: .6, cooldown: 7 },
      pull: { kind: 'pull', radius: 240, distance: 90, seconds: .45, windup: .35, recovery: .1, cooldown: 0 },
      cage: { kind: 'erupt', look: 'rock', delivery: 'ground', shape: 'ring', center: 'target', maxRange: 440, radius: 105, thickness: 38, damage: 2, zombieDamage: 15, windup: 1, trackShare: .4, recovery: .6, cooldown: 11 },
    },
    behavior: [
      { id: 'burst', use: 'burst', on: 'emerge', when: { distance: { lt: 150 } }, priority: 50 },
      { id: 'burstPull', use: ['burst', 'pull', 'sweep'], on: 'emerge', when: { distance: { lt: 150 } }, priority: 55 },
      { id: 'emergeSpikes', use: 'spikesUp', on: 'emerge', when: { distance: { gte: 150 } }, priority: 52 },
      { id: 'sweep', use: 'sweep', when: { distance: { lt: 92 } }, priority: 50 },
      { id: 'claw', use: 'claw', when: { withinReach: .95, angleDegrees: { lt: 50 } }, priority: 48 },
      { id: 'clod', use: 'clod', when: { distance: { gt: 170 }, withinReach: 1, lineOfSight: true }, priority: 36 },
      { id: 'spikes', use: 'spikes', when: { distance: { gt: 120 }, withinReach: 1, lineOfSight: true }, priority: 40 },
      { id: 'fissure', use: 'fissure', when: { distance: { gt: 130, lt: 440 }, lineOfSight: true }, priority: 41 },
      { id: 'cage', use: 'cage', when: { distance: { gt: 130, lt: 440 }, lineOfSight: true }, priority: 42 },
    ],
    features: [
      { id: 'burrow', name: 'Burrows (shots pass over it)', passive: 'burrow' },
      { id: 'burst', name: 'Bursts out of the ground (impact)', abilities: ['burst'], rules: ['burst'] },
      { id: 'sweep', name: 'Sweep (wide, close)', abilities: ['sweep'], rules: ['sweep'] },
      { id: 'claw', name: 'Lunging claw', abilities: ['claw'] },
      { id: 'clod', name: 'Throws clods of earth', abilities: ['clod'] },
      { id: 'spikes', name: 'Spread of spikes', abilities: ['spikes', 'spikesUp'], rules: ['spikes', 'emergeSpikes'] },
      { id: 'fissure', name: 'Line of spikes from the ground', abilities: ['fissure'] },
      { id: 'pull', name: 'Drags you toward it as it comes up', abilities: ['pull'], rules: ['burstPull'] },
      { id: 'cage', name: 'Ring of spikes round you', abilities: ['cage'] },
    ],
  },
  tiers: [
    { name: 'Gravedigger', health: 900, speed: 60, scrap: 240, hitColor: '#6a5a4a', spawnSeconds: .9,
      size: { wallRadius: 18, hitRadius: 32, footprint: 17, feetOffset: 26, height: 62, width: 60 },
      art: { body: 'brute', scale: 1.9, widthScale: 1.3, tint: 'rgba(110,90,60,.55)', bone: '#c8b898' },
      featuresOff: ['spikes', 'fissure', 'pull', 'cage'] },
    { name: 'Lurker', health: 1900, speed: 64, scrap: 340, hitColor: '#5a4a40', spawnSeconds: .9,
      size: { wallRadius: 19, hitRadius: 34, footprint: 18, feetOffset: 28, height: 66, width: 64 },
      art: { body: 'brute', scale: 2.05, widthScale: 1.3, tint: 'rgba(90,80,70,.6)', bone: '#d0c0a0' },
      burrow: { emergeAtRange: 'sometimes', upSeconds: 6.5 },
      featuresOff: ['pull', 'cage'] },
    { name: 'Undertaker', health: 2900, speed: 68, scrap: 440, hitColor: '#4a3a38', spawnSeconds: 1,
      size: { wallRadius: 20, hitRadius: 36, footprint: 19, feetOffset: 30, height: 70, width: 68 },
      art: { body: 'brute', scale: 2.2, widthScale: 1.3, tint: 'rgba(70,60,70,.65)', bone: '#d8c8a8' },
      burrow: { emergeAtRange: 'alternate', upSeconds: 6, downSeconds: 3.5, chain: 2, chainUpSeconds: 2.5, speedScale: 2.5 },
      abilities: { spikes: { count: 7, spreadDegrees: 70, lead: .3 }, spikesUp: { count: 7, spreadDegrees: 70 }, burst: { radius: 125 } } },
  ],
  encounter: { bosses: 1, supportShare: .35 },
};
{ const r = mbLoad(MBBURROW, { official: 1 }); if (!r.ok) throw new Error('miniboss/burrower.js is not a valid boss definition: ' + r.errors.join(' · ')) }
