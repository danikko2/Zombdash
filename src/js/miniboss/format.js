//# miniboss/format.js — Mini-boss framework: the boss definition format ("zombdash-boss"): field tables, checker, loader, exporter, community store
// A boss definition is plain data (JSON): its numbers, its abilities (kinds from miniboss/abilities.js, each with its own
// numbers), its behaviour rules (miniboss/rules.js), weak points, stagger, placeholder art and its encounter. The format
// is written up for people and outside AI tools in docs/BOSS-FORMAT.md, which tools/boss-format.js builds from the
// tables below (so the page can't drift from the game). The official bosses are definitions too (miniboss/juggernaut.js)
// and go through the same checker and loader.
//
//   mbCheck(text or object) → { ok, errors, warnings, id, name, tiers (tier objects), enc, def (the definition, checked,
//                                defaults filled in), hash }     never throws, never changes the game
//   mbLoad(text or object, { official, replace }) → the same, plus arch (its id in MBA) once it is in the game
//   mbExport(arch id, { id, name }) → a definition built from the boss as it is now (Game Balance changes included)
//   mbUnload(id) · mbStoreSave() / mbStoreLoad() (community bosses kept on this device) · mbManifest()
//
// Safety: a definition is untrusted. It is parsed as JSON and never run; only fields in the tables are copied, each
// checked against its limits; it can only name abilities, conditions, sounds and looks the game already has; anything
// that looks like code, a link or a file path is refused. A community boss lives under 'c:<id>' (never over an official
// one), is never dealt to boss waves or the campaign, and is kept in its own storage key (MBF.key), apart from the save.
// Older versions of the format are brought up to date by MBMIG (none yet: this is version 1).
const MBF = { format: 'zombdash-boss', version: 1, key: 'zombdashBosses', maxText: 65536, maxAb: 12, maxRules: 24, maxWp: 3, maxSeq: 4, maxTiers: 5, maxFeat: 16, maxCommunity: 16, minCycle: .25 };
const MBMIG = {};      // MBMIG[n](definition) → the same definition in version n + 1
const MBFNOTE = ['note', 'notes', 'description', 'comment', 'author'];   // free-text keys a definition may carry anywhere (ignored)
const MBFRESERVED = ['constructor', 'prototype', 'toString', 'valueOf', 'hasOwnProperty', 'kind', 'id'];

// ---------- the field tables (see "field tables" in miniboss/defs.js) ----------
MBF.tier = [
  mbN('health', 'hp', 300, 10, 20000, 'Health at its first wave (the game scales it for more players, Hard and later waves)', { st: 5, re: 1 }),
  mbN('speed', 'sp', 50, 0, 220, 'Walking speed, px a second (a survivor walks at about 150)', { st: 1 }),
  mbN('scrap', 'v', 200, 0, 5000, 'Scrap for killing it', { st: 10 }),
  mbN('turnSpeed', 'turn', 2.4, .2, 12, 'Turning speed, radians a second', { st: .1 }),
  mbN('armor', 'armor', 0, 0, .97, 'Armour: share of body damage it stops (0 = none, 0.9 = stops 90%)', { st: .01 }),
  mbN('holdDistance', 'hold', 36, 0, 300, 'It stops walking this close to its target, px', { st: 1 }),
  mbN('contactDamage', 'bite', 0, 0, 10, 'Damage for touching it (0 = it hurts only with its abilities)', { st: 1 }),
  mbN('contactReach', 'reach', 30, 0, 200, 'How close counts as touching it, px', { st: 1 }),
  mbN('propDamage', 'prop', 0, 0, 200, 'Damage a second to breakable props in its way (0 = it walks round them)', { st: 1 }),
  mbN('maxAtOnce', 'max', 3, 1, 4, 'Most of this boss in one encounter', { st: 1 }),
  mbN('spawnSeconds', 'spawnT', .9, 0, 5, 'Seconds it roars on arrival before it moves', { st: .1 }),
  mbC('hitColor', 'c', '#9a9890', 'Colour of the bits that fly off when it is shot'),
  { j: 'voice', k: 'voice', d: 'roar', t: 'sound', doc: 'Sound it makes on arrival (the name of a game sound)' },
];
MBF.size = [
  mbN('wallRadius', 'r', 22, 6, 80, 'Wall radius at its feet, px (how close its feet get to walls)', { st: 1 }),
  mbN('hitRadius', 'hr', 42, 10, 140, 'Bullet hit radius round its middle, px', { st: 1, re: 1 }),
  mbN('footprint', 'foot', 20, 4, 70, 'Crowd footprint half-width, px (ordinary zombies step out of it)', { st: 1 }),
  mbN('height', 'h', 106, 30, 260, 'Drawn height, px (a survivor is about 43)', { st: 1 }),
  mbN('width', 'w', 52, 16, 200, 'Drawn width, px', { st: 1 }),
  mbN('feetOffset', 'fy', 40, 0, 130, 'Its feet are this far below its middle, px', { st: 1 }),
];
MBF.art = [
  mbE('body', 'body', 'brute', ['brute', 'walker', 'runner', 'spider'], 'Placeholder body: which zombie look it borrows (brute, walker or runner), or spider (a giant spider drawn by the game, legs and all)'),
  mbN('scale', 'scale', 2.4, 1, 4, 'Size of the placeholder body ×', { st: .1 }),
  mbC('tint', 'tint', 'rgba(118,122,128,.55)', 'Colour washed over the body'),
  mbC('bone', 'bone', '#d9d2bc', 'Colour of its bone plates'),
  mbN('sacs', 'sacs', 0, 0, 6, 'Placeholder: swollen acid sacs drawn on its back and shoulders (0 = none)', { st: 1 }),
  mbC('sacColor', 'sacc', '#8fd84a', 'Colour of its sacs'),
  mbN('legs', 'legs', 0, 0, 8, 'Animated legs drawn by the game: how many (0 = none). They step as it moves, grip walls and ceilings', { st: 1 }),
  mbE('legStyle', 'lgs', 'limb', ['limb', 'spider'], 'Its legs: limb (long muscular limbs, high elbows and knees, big clawed hands) or spider (thin jointed legs arching high over its body)'),
  mbN('legReach', 'lgr', 1, .3, 3, 'How far its feet reach from its middle × its width', { st: .05 }),
  mbN('kneeHeight', 'lgk', .5, 0, 2, 'How high its knees rise × its height', { st: .05 }),
  mbN('legThickness', 'lgw', 1, .3, 3, 'Thickness of its legs ×', { st: .05 }),
  mbN('wings', 'wng', 0, 0, 4, 'Placeholder: leathery wings drawn by the game, span × its width (0 = none)', { st: .1 }),
  mbC('wingColor', 'wgc', '#5a3a44', 'Colour of its wings'),
  mbN('widthScale', 'wsc', 1, .3, 2, 'Placeholder body: width × (under 1 = thinner)', { st: .05 }),
  mbN('headSize', 'head', 0, 0, 3, 'Placeholder: a swollen cranium drawn over its head, × (0 = none)', { st: .05 }),
  mbC('glowColor', 'glc', '#b48aff', 'Colour of the glowing veins on its cranium'),
  mbC('legColor', 'lgc', '#7a2c24', 'Colour of its legs'),
  mbN('stepSeconds', 'lgt', .2, .08, .6, 'Animated legs: how long a foot is in the air for one step at a walk, seconds (higher = slower, smoother steps; lower = snappier)', { st: .01 }),
];
MBF.stagger = [
  mbN('max', 'stg.max', 60, 1, 5000, 'Stagger: size of the meter (damage fills it; full = it kneels)', { st: 1 }),
  mbN('drainPerSecond', 'stg.regen', 8, 0, 200, 'Stagger: the meter drains this much a second while it is not being hit', { st: .5 }),
  mbN('drainDelay', 'stg.delay', 1.5, 0, 10, 'Stagger: seconds without a hit before the meter drains', { st: .1 }),
  mbN('growth', 'stg.ramp', 1.15, 1, 3, 'Stagger: the meter grows × this after each stagger', { st: .05 }),
  mbN('growthMax', 'stg.rampMax', 1.6, 1, 6, 'Stagger: the meter never grows past × this', { st: .05 }),
  mbN('kneelSeconds', 'vuln', 4, .2, 20, 'Kneeling: seconds it stays down', { st: .1 }),
  mbN('standUpSeconds', 'getup', .9, .1, 6, 'Seconds it takes to stand up again', { st: .1 }),
];
MBF.wp = [
  mbN('radius', 'r', 9, 2, 30, 'Radius of a spot, px', { st: 1 }),
  mbN('damageScale', 'mult', 1, 0, 10, 'Damage × each hit on a spot does to the boss (armour never applies)', { st: .1 }),
  mbN('popDamage', 'hp', 60, 1, 5000, 'Damage it takes to pop a spot (grows with the boss\'s health)', { st: 5, re: 1 }),
  mbN('popHealthShare', 'pop', .2, 0, .5, 'Share of its full health the boss loses when a spot pops', { st: .01 }),
  mbN('spots', 'n', 1, 1, 4, 'Spots at first', { st: 1, re: 1 }),
  mbN('regrowSpots', 'regrow', 1, 0, 4, 'Spots that grow back, the next time it opens, once all are popped (0 = it never grows back)', { st: 1 }),
  mbN('spacing', 'side', 18, 0, 160, 'Px between spots', { st: 1 }),
  mbN('hitFromBehindDegrees', 'from', 110, 10, 180, 'Shots count from this many degrees either side of straight behind it (180 = from anywhere)', { st: 5 }),
  mbN('behind', 'back', 8, -40, 40, 'How far behind its middle the spot sits, px (negative = in front)', { st: 1 }),
  mbN('height', 'up', .8, 0, 1.2, 'Height on its body, standing (0 = feet, 1 = top of the head)', { st: .05 }),
  mbN('heightKneeling', 'upK', .6, 0, 1.2, 'Height on its body, kneeling', { st: .05 }),
  mbE('layout', 'lay', 'row', ['row', 'limbs', 'wings'], 'Where the spots sit: row (side by side across its back), limbs (one at each of up to four gripping limbs; shots count from any side) or wings (one on each wing, "spacing" apart)'),
  mbN('armor', 'armor', 0, 0, .95, 'Share of the damage a spot itself shrugs off (partly armoured spots; the boss still takes the hit)', { st: .05 }),
  mbN('fallSeconds', 'fall', 0, 0, 10, 'Once every spot is popped while it clings to a wall (limbs) or flies low (a flier), it falls and is stunned this long (0 = it never falls)', { st: .1 }),
  mbN('exposeSeconds', 'expose', 0, 0, 20, 'Once every spot is popped its armour is gone for this long, seconds (the tissue under its protective sacs is exposed); then the spots grow back (0 = no exposing)', { st: .5 }),
];
MBF.rule = [
  mbN('priority', 'pri', 0, 0, 100, 'Priority (the highest rule that passes wins)', { st: 1 }),
  mbN('weight', 'w', 1, .01, 100, 'Weight (chance against rules of the same priority)', { st: .05 }),
  mbN('cooldown', 'cd', 0, 0, 600, 'Seconds before this rule can be used again', { st: .5 }),
  mbN('maxUses', 'max', 0, 0, 1000, 'Most uses in the boss\'s life (0 = no limit)', { st: 1 }),
];
MBF.enc = [
  mbN('bosses', 'n', 1, 1, 4, 'Bosses in the encounter (before the extra one with 3-4 players)', { st: 1 }),
  mbN('supportShare', 'pop', .35, 0, 3, 'Ordinary zombies that come with it: share of a normal wave', { st: .05 }),
  mbN('supportShareStep', 'popS', 0, 0, 2, 'Added to that share for each tier above the first (the Overlord: 1, 1.25, 1.5)', { st: .05 }),
  mbN('supportAliveMax', 'alive', 0, 0, 300, 'Most of those alive at once (0 = the game\'s usual cap)', { st: 5 }),
  mbN('spawnGapScale', 'gap', 1, .1, 5, 'Seconds between their spawns ×', { st: .05 }),
  mbN('reinforceEverySeconds', 'rein.every', 0, 0, 60, 'Reinforcements: every this many seconds while a boss lives (0 = none)', { st: 1 }),
  mbN('reinforceCount', 'rein.n', 0, 0, 40, 'Reinforcements: zombies each time', { st: 1 }),
  mbN('reinforceMax', 'rein.max', 0, 0, 400, 'Reinforcements: most in all', { st: 5 }),
  { j: 'stopSupportWhenBossesDie', k: 'cut', d: 0, t: 'bool', doc: 'true: once every boss is dead, zombies still waiting don\'t come' },
  { j: 'pairLate', k: 'pair', d: 0, t: 'bool', doc: 'true: late in free play its top tier comes two at a time (official bosses)' },
];
// passive mechanics a tier may have (each its own section in a tier; leave a section out and the tier hasn't got it)
MBF.pursuit = [
  mbN('fromDistance', 'from', 160, 0, 2000, 'Relentless pursuit: it starts walking faster once its target is further than this, px', { st: 10 }),
  mbN('fullDistance', 'to', 420, 10, 3000, 'Relentless pursuit: at this distance or more it is at its fastest, px', { st: 10 }),
  mbN('maxScale', 'max', 1.7, 1, 3, 'Relentless pursuit: its fastest walk, × its walking speed (it never runs)', { st: .05 }),
  mbN('rampSeconds', 'ramp', 3, .2, 30, 'Relentless pursuit: seconds it takes to build up to that speed (it slows again twice as fast)', { st: .1 }),
];
MBF.kinetic = [
  mbN('gain', 'gain', 1, 0, 5, 'Kinetic energy: share of the damage its armour stops that it stores', { st: .05 }),
  mbN('full', 'full', 300, 10, 20000, 'Kinetic energy: how much it holds when full (the "energy" condition is a share of this)', { st: 10 }),
];
MBF.overheat = [
  mbN('seconds', 't', 4, .5, 20, 'Armour overheating: seconds its armour stays open after an ability that spends energy', { st: .1 }),
  mbN('armorScale', 'ak', .3, 0, 1, 'Armour overheating: its armour × while open (0 = none at all)', { st: .05 }),
];
MBF.keepAway = [
  mbN('nearDistance', 'near', 230, 0, 1500, 'Keeps its distance: it backs away from its target when nearer than this, px', { st: 10 }),
  mbN('farDistance', 'far', 440, 0, 3000, 'Keeps its distance: it only walks in when its target is further than this, px (in between it holds its ground)', { st: 10 }),
  mbN('backScale', 'bk', .9, .1, 2, 'Keeps its distance: speed × while backing away (it sidesteps when a wall stops it)', { st: .05 }),
  { j: 'waitOutside', k: 'wo', d: 0, t: 'bool', doc: 'Keeps its distance: true = when its target is indoors (under a ceiling) it stays outside instead of walking in (a boss too big for doorways; its brood goes in)' },
];
MBF.rage = [
  mbN('max', 'max', 100, 10, 1000, 'Rage: size of its rage meter', { st: 5 }),
  mbN('fromDamage', 'dmg', 3, 0, 50, 'Rage: added for every 1% of its full health it loses', { st: .1 }),
  mbN('fromMiss', 'miss', 12, 0, 200, 'Rage: added for every attack that hits nobody', { st: 1 }),
  mbN('fromWall', 'wall', 20, 0, 200, 'Rage: added when it slams into a wall or something solid (it is not stunned)', { st: 1 }),
  mbN('drainPerSecond', 'drain', 4, 0, 100, 'Rage: the meter drains this much a second', { st: .5 }),
  mbN('lowHealthShare', 'lowS', .5, 0, 1, 'Rage: below this share of its health it builds rage faster', { st: .05 }),
  mbN('lowHealthScale', 'lowK', 1, 1, 5, 'Rage: × how fast it builds rage at low health', { st: .1 }),
  mbN('seconds', 'sec', 6, 1, 30, 'Rage: how long it rages once the meter is full, seconds', { st: .5 }),
  mbN('speedScale', 'spd', 1.45, 1, 2.5, 'Rage: speed and attack speed × while raging', { st: .05 }),
  mbN('aggression', 'agg', 1.6, 1, 4, 'Rage: its cooldowns run × this fast while raging (it attacks more often)', { st: .1 }),
  mbN('exhaustSeconds', 'exh', 3, 0, 15, 'Rage: after raging it is exhausted this long, seconds (it can\'t act; its armour is off)', { st: .1 }),
];
MBF.burrow = [
  mbN('upSeconds', 'up', 7, 1, 60, 'Burrowing: seconds it stays above ground, fighting, before it digs down again', { st: .5 }),
  mbN('downSeconds', 'down', 4, .5, 20, 'Burrowing: longest it stays underground, seconds (then it comes up where it is)', { st: .5 }),
  mbN('digSeconds', 'dig', .5, .1, 3, 'Burrowing: seconds its dive into the ground takes (it can still be hit)', { st: .05 }),
  mbN('diveDistance', 'dv', 50, 0, 200, 'Burrowing: how far forward it dives as it goes into the ground, px', { st: 5 }),
  mbN('diveHeight', 'dh', 40, 0, 150, 'Burrowing: how high it jumps as it dives, px', { st: 2 }),
  mbN('diveAirShare', 'da', .4, .1, .9, 'Burrowing: share of the dive spent in the air (quick); the rest it sinks into the ground, slowing as it goes in', { st: .05 }),
  mbN('trailSeconds', 'tr', 60, 0, 300, 'Burrowing: how long the ridge of broken ground it leaves behind stays, seconds (0 = no trail)', { st: 5 }),
  mbN('trailFadeSeconds', 'tf', 8, .5, 60, 'Burrowing: the last this many seconds of it, the ridge fades away', { st: .5 }),
  mbN('trailWidth', 'tw', 1, .3, 3, 'Burrowing: width of the ridge ×', { st: .05 }),
  mbN('trailSlow', 'tsl', .6, .1, 1, 'Burrowing: × the speed of players walking on the ridge (1 = no slow; it eases off as the ridge fades)', { st: .05 }),
  mbN('speedScale', 'k', 2.2, .5, 6, 'Burrowing: speed × underground', { st: .1 }),
  mbN('emergeDistance', 'near', 60, 0, 400, 'Burrowing: it comes up this far from its target, px', { st: 5 }),
  mbE('emergeAtRange', 'rng', 'never', ['never', 'sometimes', 'alternate'], 'Burrowing: it can also come up at range from its target: never, sometimes (half the time), or alternate (near, far, near…)'),
  mbN('rangeDistance', 'rd', 260, 60, 800, 'Burrowing: how far from its target it comes up at range, px', { st: 10 }),
  mbN('chain', 'chain', 0, 0, 5, 'Burrowing: ambushes chained: this many times in a row it goes straight back down after a short time up', { st: 1 }),
  mbN('chainUpSeconds', 'cup', 2.5, .5, 20, 'Burrowing: its short time above ground between chained ambushes, seconds', { st: .5 }),
  mbN('stunSeconds', 'stun', 2.5, 0, 10, 'Burrowing: stunned this long when an explosion or a heavy blow digs it out, seconds', { st: .1 }),
  mbN('knockbackToDigOut', 'kb', 600, 50, 5000, 'Burrowing: a blow with at least this much knockback digs it out (explosions always do)', { st: 50 }),
];
MBF.flight = [
  mbN('highSeconds', 'hi', 3, .5, 20, 'Flight: seconds it stays high, out of sight (only its shadow shows; nothing can hit it)', { st: .5 }),
  mbN('lowSeconds', 'lo', 9, 1, 60, 'Flight: seconds it stays low, in view, attacking (its wing weak points open)', { st: .5 }),
  mbN('groundSeconds', 'gr', 4, 0, 30, 'Flight: after a crash and its stun, seconds it fights on foot before its wings have grown back', { st: .5 }),
  mbN('highSpeedScale', 'hk', 2.6, 1, 6, 'Flight: speed × while high', { st: .1 }),
  mbN('lowHeight', 'low', 26, 0, 80, 'Flight: how high it is drawn in low flight, px', { st: 2 }),
  mbN('descendDistance', 'near', 170, 40, 600, 'Flight: how far from its target it comes down, px (on open ground, never indoors)', { st: 10 }),
  mbN('topHeight', 'top', 170, 60, 400, 'Flight: how high it climbs before it is out of sight, px', { st: 10 }),
];
MBF.frenzy = [
  mbN('sprint', 'sp', 2, 1, 4, 'Frenzy: zombies it strengthens run this many × their normal speed', { st: .05 }),
  { j: 'leap', k: 'lg', d: 1, t: 'bool', doc: 'Frenzy: they leap at a player the last few steps (Yes / No)' },
  mbN('lungeDistance', 'd', 60, 0, 200, 'Frenzy: how far they leap at a player the last few steps, px', { st: 5 }),
  mbN('lungeRange', 'rng', 90, 20, 300, 'Frenzy: they leap once a player is this close, px', { st: 5 }),
  mbN('lungeCooldown', 'cd', 1.6, .3, 10, 'Frenzy: seconds between one zombie\'s leaps', { st: .1 }),
];
MBF.mutate = [
  { j: 'walkers', k: 'wk', d: 1, t: 'bool', doc: 'Mutations: Walkers it strengthens mutate (Yes / No)' },
  { j: 'brutes', k: 'br', d: 1, t: 'bool', doc: 'Mutations: Brutes it strengthens mutate (Yes / No)' },
  { j: 'spitters', k: 'spt', d: 1, t: 'bool', doc: 'Mutations: Spitters it strengthens mutate (Yes / No)' },
  { j: 'exploders', k: 'exp', d: 1, t: 'bool', doc: 'Mutations: Exploders it strengthens mutate (Yes / No)' },
  mbN('walkerSpeed', 'ws', 1.46, 1, 3, 'Mutations: Walkers it strengthens get this × faster (1.46 = as fast as Runners)', { st: .02 }),
  mbN('bruteSize', 'bs', 1.35, 1, 2.5, 'Mutations: Brutes it strengthens grow this × bigger', { st: .05 }),
  mbN('bruteKnockback', 'bk', 70, 0, 300, 'Mutations: a strengthened Brute knocks a player it hits back this far, px', { st: 5 }),
  mbN('spitterShots', 'ss', 3, 1, 7, 'Mutations: a strengthened Spitter fires this many shots at once (a fan)', { st: 1 }),
  mbN('exploderRadius', 'er', 1.6, 1, 3, 'Mutations: a strengthened Exploder\'s blast is this × wider', { st: .05 }),
];
MBF.screen = [
  mbN('radius', 'R', 380, 50, 1500, 'Stays behind the horde: ordinary zombies this close to it count as its horde, px', { st: 10 }),
  mbN('behindDistance', 'bk', 110, 0, 600, 'Stays behind the horde: how far behind its horde\'s middle it stands, seen from its target, px', { st: 10 }),
  mbN('minZombies', 'min', 3, 1, 50, 'Stays behind the horde: with fewer than this round it, it acts as usual', { st: 1 }),
  mbN('closeDistance', 'close', 150, 0, 800, 'Stays behind the horde: its target nearer than this, it acts as usual (defends itself)', { st: 10 }),
];
MBF.ceiling = [
  mbN('upSeconds', 'us', .45, .1, 3, 'Ceiling run: how long it takes to get up onto the ceiling, seconds', { st: .05 }),
  mbN('speedScale', 'k', 1.3, .3, 3, 'Ceiling run: speed × on the ceiling', { st: .05 }),
  mbN('height', 'h', 44, 10, 120, 'Ceiling run: how high it is drawn on the ceiling, px', { st: 2 }),
  mbN('knockSeconds', 'kn', 2.4, 0, 10, 'Ceiling run: stunned this long when an explosion or fire knocks it down, seconds', { st: .1 }),
  mbN('cooldown', 'cd', 4, 0, 30, 'Ceiling run: seconds before it goes back up after coming down', { st: .5 }),
  mbN('maxSeconds', 'mx', 8, 0, 60, 'Ceiling run: it comes down by itself after this long up there, seconds (so a player without explosives or fire is never stuck; 0 = it stays up)', { st: .5 }),
];
MBF.climb = [
  mbN('searchRadius', 'R', 320, 50, 1200, 'Wall crawling: how far it looks for a wall to climb, px (none near: it fights on the ground)', { st: 10 }),
  mbN('minWallSize', 'min', 48, 8, 400, 'Wall crawling: the smallest wall it will climb (its longest side), px', { st: 4 }),
  mbN('speedScale', 'k', 1.5, .2, 4, 'Wall crawling: speed along a wall × its walking speed', { st: .05 }),
  mbN('lostGripScale', 'lg', .75, .1, 1, 'Wall crawling: speed × for every gripping limb it has lost (a popped sac)', { st: .05 }),
  mbN('lift', 'up', 14, 0, 60, 'Wall crawling: how high on the wall it is drawn, px', { st: 1 }),
  mbN('regripSeconds', 're', 1.2, 0, 10, 'Wall crawling: seconds on the ground after a pounce or a fall before it heads for a wall again', { st: .1 }),
];
MBF.ambush = [
  mbN('flankDistance', 'fd', 140, 0, 600, 'Gets the jump on you: how far behind its target\'s aim it tries to get (on a wall: the spot on the edge nearest that point), px', { st: 10 }),
  mbN('degrees', 'deg', 70, 10, 180, 'Gets the jump on you: its target counts as looking away when aiming more than this many degrees off it', { st: 5 }),
  mbN('sprintScale', 'spr', 1.5, 1, 3, 'Gets the jump on you: speed × while its target looks away (on the ground and on a wall)', { st: .05 }),
  mbN('veer', 'veer', 1.1, 0, 1.6, 'Gets the jump on you: how hard it veers off its target\'s line of fire while being aimed at, radians', { st: .05 }),
  mbN('closeDistance', 'close', 140, 0, 600, 'Gets the jump on you: nearer than this it stops veering and closes in, px', { st: 10 }),
];
MBF.bounce = [
  mbN('share', 'p', .3, 0, 1, 'Guard bounce: share of bullets on its raised guard that ricochet back at the shooter', { st: .05 }),
  mbN('damage', 'dmg', 1, 0, 10, 'Guard bounce: damage of a ricochet to players', { st: 1 }),
  mbN('speed', 'spd', 380, 100, 900, 'Guard bounce: speed of a ricochet, px a second', { st: 10 }),
];
// tier sections: merged field by field from base and tier; MBFPAS: the passive ones, their key in a tier object
const MBFPAS = { pursuit: 'chase', kinetic: 'kin', overheat: 'heat', bounce: 'bnc', keepAway: 'kaw', climb: 'clm', ambush: 'amb', ceiling: 'ceil', screen: 'scr', frenzy: 'frz', mutate: 'mut', flight: 'fly', burrow: 'bur', rage: 'rgm' };
const MBFSEC = ['size', 'art', 'stagger'].concat(Object.keys(MBFPAS));
// the states a weak point may open in
const MBFOPEN = ['stagger', 'getup', 'rec', 'wind', 'act', 'pursue', 'stun', 'wall', 'air'];   // 'wall': while it clings to a wall (a "climb" section)

// ---------- checking one value ----------
const mbfS = v => { const s = typeof v == 'string' ? '"' + v + '"' : String(JSON.stringify(v)); return s.length > 44 ? s.slice(0, 40) + '…' : s };
const MBFCOL = /^(#[0-9a-fA-F]{3,8}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(,\s*(0|1|0?\.\d{1,3})\s*)?\))$/;
function mbfSound(n) { try { return !!SF[n] } catch (e) { return true } }
function mbfVal(f, v, path, E) {
  if (f.t == 'num') { if (typeof v != 'number' || !isFinite(v)) { E.err(path + ': must be a number, not ' + mbfS(v)); return f.d } if (v < f.mn || v > f.mx) { E.err(path + ': ' + v + ' is outside ' + f.mn + ' to ' + f.mx); return f.d } return v }
  if (f.t == 'enum') { if (!f.of.includes(v)) { E.err(path + ': ' + mbfS(v) + ' is not one of: ' + f.of.join(', ')); return f.d } return v }
  if (f.t == 'bool') { if (typeof v != 'boolean') { E.err(path + ': must be true or false'); return f.d } return v ? 1 : 0 }
  if (f.t == 'color') { if (typeof v != 'string' || !MBFCOL.test(v)) { E.err(path + ': ' + mbfS(v) + ' is not a colour (use #rrggbb or rgba(r,g,b,a))'); return f.d } return v }
  if (f.t == 'sound') { if (typeof v != 'string' || !/^[a-zA-Z0-9]{1,16}$/.test(v) || !mbfSound(v)) { E.err(path + ': ' + mbfS(v) + ' is not a sound the game has'); return f.d } return v }
  if (f.t == 'text') { if (typeof v != 'string' || !/^([a-zA-Z][a-zA-Z0-9]{0,15})?$/.test(v)) { E.err(path + ': must be a short name of letters and numbers'); return f.d } return v }
  return f.d;
}
// reads the fields of one table from src (part of a definition) into dst (a tier object or part of one)
function mbfRead(spec, src, dst, path, E, also) {
  if (src == null) src = {}; else if (typeof src != 'object' || Array.isArray(src)) { E.err(path + ': must be { … }'); src = {} }
  const known = new Set(also || []);
  for (const f of spec) { known.add(f.j); const v = src[f.j]; mbSet(dst, f.k, v == null ? f.d : mbfVal(f, v, (path ? path + '.' : '') + f.j, E)) }
  for (const k of Object.keys(src)) if (!known.has(k) && !MBFNOTE.includes(k)) E.warn((path ? path + '.' : '') + k + ': not a field the game knows (ignored)');
  return dst;
}
const mbfOut = (spec, src) => { const o = {}; for (const f of spec) { const v = mbGet(src, f.k); if (v !== undefined) o[f.j] = f.t == 'bool' ? !!+v : v } return o };
const mbfOps = ['lt', 'lte', 'gt', 'gte'];
function mbfCond(k, v, path, E) {
  const C = MBCOND[k];
  if (C.t == 'num') return mbfVal({ t: 'num', mn: C.mn, mx: C.mx, d: 1 }, v, path, E);
  if (C.t == 'bool') { if (typeof v != 'boolean') E.err(path + ': must be true or false'); return !!v }
  if (C.t == 'fx') { if (!MBFXK.includes(v)) E.err(path + ': ' + mbfS(v) + ' is not a status effect (' + MBFXK.join(', ') + ')'); return v }
  if (!v || typeof v != 'object' || Array.isArray(v)) { E.err(path + ': must be { … } with lt, lte, gt or gte, like { "lt": 100 }'); return {} }
  const o = {}; let n = 0;
  for (const key of Object.keys(v)) {
    if (mbfOps.includes(key)) { o[key] = mbfVal({ t: 'num', mn: C.mn, mx: C.mx, d: C.mn }, v[key], path + '.' + key, E); n++ }
    else if (C.t == 'near' && key == 'radius') o.r = mbfVal({ t: 'num', mn: 10, mx: 800, d: 100 }, v[key], path + '.radius', E);
    else if (C.t == 'near' && key == 'reachScale') o.k = mbfVal({ t: 'num', mn: .1, mx: 3, d: 1 }, v[key], path + '.reachScale', E);
    else if (!MBFNOTE.includes(key)) E.err(path + '.' + key + ': not something this condition understands (use lt, lte, gt, gte' + (C.t == 'near' ? ', radius, reachScale' : '') + ')');
  }
  if (!n) E.err(path + ': needs at least one of lt, lte, gt, gte');
  return o;
}
const mbfCondOut = (k, v) => { const C = MBCOND[k]; if (C.t != 'ops' && C.t != 'near') return v; const o = {}; if (v.r != null) o.radius = v.r; if (v.k != null) o.reachScale = v.k; for (const p of mbfOps) if (v[p] != null) o[p] = v[p]; return o };

// ---------- one tier: definition → tier object, and back ----------
function mbfTier(T, name, pre, E) {
  const D = { n: name, art: {}, stg: {} }, P = k => pre + k;
  mbfRead(MBF.tier, T, D, pre.replace(/\.$/, ''), E, ['name', 'size', 'art', 'stagger', 'weakPoints', 'abilities', 'behavior', 'immune', 'armorOffIn', 'features', 'featuresOff'].concat(Object.keys(MBFPAS)));
  mbfRead(MBF.size, T.size, D, P('size'), E); mbfRead(MBF.art, T.art, D.art, P('art'), E);
  if (T.stagger == null || T.stagger === false) { D.noStg = 1; mbfRead(MBF.stagger, {}, D, P('stagger'), E) } else mbfRead(MBF.stagger, T.stagger, D, P('stagger'), E);
  D.states = MBSBASE.concat(D.noStg ? [] : MBSSTG);
  for (const s in MBFPAS) if (T[s] != null && T[s] !== false) D[MBFPAS[s]] = mbfRead(MBF[s], T[s], {}, P(s), E);
  // status effects it ignores
  D.imm = []; if (T.immune != null) { if (!Array.isArray(T.immune)) E.err(P('immune') + ': must be a list like ["acid"]'); else for (const k of T.immune) { if (!MBFXK.includes(k)) E.err(P('immune') + ': ' + mbfS(k) + ' is not a status effect (' + MBFXK.join(', ') + ')'); else if (!D.imm.includes(k)) D.imm.push(k) } }
  // states in which its armour is off
  D.aoff = []; if (T.armorOffIn != null) { if (!Array.isArray(T.armorOffIn)) E.err(P('armorOffIn') + ': must be a list of states like ["rec"]'); else for (const st of T.armorOffIn) { if (!MBFOPEN.includes(st) || !D.states.includes(st)) E.err(P('armorOffIn') + ': ' + mbfS(st) + ' is not a state this boss has (' + MBFOPEN.filter(s => D.states.includes(s)).join(', ') + ')'); else if (!D.aoff.includes(st)) D.aoff.push(st) } }
  // abilities
  D.atk = {}; const AB = T.abilities == null ? {} : T.abilities;
  if (typeof AB != 'object' || Array.isArray(AB)) E.err(P('abilities') + ': must be { "name": { "kind": … }, … }');
  else { const names = Object.keys(AB).filter(k => AB[k] != null).sort(); if (names.length > MBF.maxAb) E.err(P('abilities') + ': ' + names.length + ' abilities is too many (at most ' + MBF.maxAb + ')');
    for (const k of names.slice(0, MBF.maxAb)) { const s = AB[k], p = P('abilities.' + k);
      if (!/^[a-z][a-zA-Z0-9]{0,15}$/.test(k) || MBFRESERVED.includes(k)) { E.err(P('abilities') + ': ' + mbfS(k) + ' can\'t be an ability name (use a short word like "smash": letters and numbers, starting with a small letter)'); continue }
      if (!s || typeof s != 'object' || Array.isArray(s)) { E.err(p + ': must be { "kind": … }'); continue }
      const K = typeof s.kind == 'string' && Object.prototype.hasOwnProperty.call(MBAB, s.kind) ? MBAB[s.kind] : null;
      if (!K) { E.err(p + '.kind: ' + mbfS(s.kind) + ' is not an ability the game has (it has: ' + Object.keys(MBAB).join(', ') + ')'); continue }
      const A = mbfRead(MBABC.concat(K.P), s, { k: s.kind }, p, E, ['kind']); const bad = K.check && K.check(A); if (bad) E.err(p + ': ' + bad);
      if (A.wind + A.rec + A.cd < MBF.minCycle) E.err(p + ': it would repeat too fast (wind-up + recovery + cooldown must add up to at least ' + MBF.minCycle + ' seconds)');
      D.atk[k] = A } }
  // weak points
  D.wp = []; const WP0 = T.weakPoints == null ? [] : T.weakPoints;
  if (!Array.isArray(WP0)) E.err(P('weakPoints') + ': must be a list [ { … } ]');
  else { if (WP0.length > MBF.maxWp) E.err(P('weakPoints') + ': ' + WP0.length + ' weak points is too many (at most ' + MBF.maxWp + ')');
    WP0.slice(0, MBF.maxWp).forEach((s, i) => { const p = P('weakPoints[' + i + ']'); if (!s || typeof s != 'object' || Array.isArray(s)) { E.err(p + ': must be { … }'); return }
      if (typeof s.id != 'string' || !/^[a-z][a-zA-Z0-9]{0,15}$/.test(s.id) || MBFRESERVED.includes(s.id)) { E.err(p + '.id: needs a short id like "neck"'); return }
      if (D.wp.some(w => w.id == s.id)) { E.err(p + '.id: two weak points are called ' + mbfS(s.id)); return }
      const w = mbfRead(MBF.wp, s.heightKneeling == null && typeof s.height == 'number' ? Object.assign({}, s, { heightKneeling: s.height }) : s, { id: s.id }, p, E, ['id', 'openIn']);
      const O = s.openIn == null ? ['stagger'] : s.openIn; w.in = [];
      if (!Array.isArray(O) || !O.length) E.err(p + '.openIn: must be a list of states like ["stagger"]');
      else for (const st of O) { if (!MBFOPEN.includes(st)) E.err(p + '.openIn: ' + mbfS(st) + ' is not a state a weak point can open in (' + MBFOPEN.join(', ') + ')'); else if (st != 'wall' && st != 'air' && !D.states.includes(st)) E.err(p + '.openIn: "' + st + '" needs a "stagger" section (this boss can\'t be staggered)'); else if (!w.in.includes(st)) w.in.push(st) }
      D.wp.push(w) }) }
  // behaviour rules
  D.ai = []; const RL = T.behavior == null ? [] : T.behavior;
  if (!Array.isArray(RL)) E.err(P('behavior') + ': must be a list [ { "use": … }, … ]');
  else { if (RL.length > MBF.maxRules) E.err(P('behavior') + ': ' + RL.length + ' rules is too many (at most ' + MBF.maxRules + ')');
    RL.slice(0, MBF.maxRules).forEach((s, i) => { const p = P('behavior[' + i + ']'); if (!s || typeof s != 'object' || Array.isArray(s)) { E.err(p + ': must be { "use": … }'); return }
      const R = mbfRead(MBF.rule, s, {}, p, E, ['id', 'use', 'on', 'when']);
      R.id = s.id == null ? 'r' + (i + 1) : s.id; if (typeof R.id != 'string' || !/^[a-zA-Z][a-zA-Z0-9]{0,23}$/.test(R.id) || MBFRESERVED.includes(R.id)) { E.err(p + '.id: must be a short name of letters and numbers'); return }
      if (D.ai.some(r => r.id == R.id)) { E.err(p + '.id: two rules are called "' + R.id + '"'); return }
      const U = typeof s.use == 'string' ? [s.use] : s.use;
      if (!Array.isArray(U) || !U.length || U.length > MBF.maxSeq) { E.err(p + '.use: must be the name of an ability, or a list of 1 to ' + MBF.maxSeq + ' names done one after another'); return }
      let ok = 1; for (const k of U) if (typeof k != 'string' || !Object.prototype.hasOwnProperty.call(D.atk, k)) { E.err(p + '.use: there is no ability called ' + mbfS(k) + ' (this boss has: ' + (Object.keys(D.atk).join(', ') || 'none') + ')'); ok = 0 }
      if (!ok) return; R.use = U.slice();
      R.on = s.on == null ? 'tick' : s.on; if (!MBEVENTS.includes(R.on)) { E.err(p + '.on: ' + mbfS(R.on) + ' is not one of: ' + MBEVENTS.join(', ')); return }
      R.when = {}; const W = s.when == null ? {} : s.when;
      if (typeof W != 'object' || Array.isArray(W)) { E.err(p + '.when: must be { … }'); return }
      for (const j of Object.keys(W)) { if (MBFNOTE.includes(j)) continue; const k = Object.keys(MBCOND).find(k => MBCOND[k].j == j);
        if (!k) { E.err(p + '.when.' + (j.length > 30 ? j.slice(0, 30) + '…' : j) + ': not a condition the game has (it has: ' + Object.keys(MBCOND).map(k => MBCOND[k].j).join(', ') + ')'); continue }
        if ((k == 'reach' || (k == 'near' && W[j] && W[j].radius == null)) && !mbReach(D.atk[U[0]])) { E.err(p + '.when.' + j + ': the ability "' + U[0] + '" has no reach to measure against; use "distance" or a "radius"'); continue }
        R.when[k] = mbfCond(k, W[j], p + '.when.' + j, E) }
      D.ai.push(R) });
    D.ai.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0) }
  // features: named groups of its abilities, rules and passive mechanics that can be switched off one by one (Game Balance →
  // Boss abilities). An ability that belongs to a feature that is off is never used (a rule that starts with it never
  // passes; in a sequence it is skipped); a rule that belongs to one never passes; a passive one does nothing.
  D.feat = []; D.fon = {}; D.abF = {}; const FL = T.features == null ? [] : T.features;
  if (!Array.isArray(FL)) E.err(P('features') + ': must be a list [ { "id": …, "name": …, "abilities": [ … ] }, … ]');
  else { if (FL.length > MBF.maxFeat) E.err(P('features') + ': ' + FL.length + ' features is too many (at most ' + MBF.maxFeat + ')');
    FL.slice(0, MBF.maxFeat).forEach((s, i) => { const p = P('features[' + i + ']'); if (!mbfObj(s)) { E.err(p + ': must be { … }'); return }
      for (const k of Object.keys(s)) if (!['id', 'name', 'abilities', 'rules', 'passive'].includes(k) && !MBFNOTE.includes(k)) E.warn(p + '.' + k + ': not a field the game knows (ignored)');
      if (typeof s.id != 'string' || !/^[a-z][a-zA-Z0-9]{0,23}$/.test(s.id) || MBFRESERVED.includes(s.id)) { E.err(p + '.id: needs a short id like "pursuit"'); return }
      if (D.feat.some(f => f.id == s.id)) { E.err(p + '.id: two features are called ' + mbfS(s.id)); return }
      if (typeof s.name != 'string' || !/^[\p{L}\p{N}][\p{L}\p{N} .,'()+\-]{0,39}$/u.test(s.name)) { E.err(p + '.name: must be 1 to 40 letters, numbers, spaces or . , \' ( ) + -'); return }
      const F = { id: s.id, n: s.name, ab: [], ru: [], pas: null }; let ok = 1;
      for (const [j, L, has] of [['abilities', F.ab, k => Object.prototype.hasOwnProperty.call(D.atk, k)], ['rules', F.ru, k => D.ai.some(r => r.id === k)]]) { const v = s[j]; if (v == null) continue;
        if (!Array.isArray(v) || v.length > 12) { E.err(p + '.' + j + ': must be a list of up to 12 names'); ok = 0; continue }
        for (const k of v) { if (typeof k != 'string' || !has(k)) { E.err(p + '.' + j + ': there is no ' + (j == 'abilities' ? 'ability' : 'rule') + ' called ' + mbfS(k)); ok = 0 } else if (!L.includes(k)) L.push(k) } }
      if (s.passive != null) { if (typeof s.passive != 'string' || !MBFPAS[s.passive]) { E.err(p + '.passive: ' + mbfS(s.passive) + ' is not one of: ' + Object.keys(MBFPAS).join(', ')); ok = 0 } else if (!D[MBFPAS[s.passive]]) { E.err(p + '.passive: this tier has no "' + s.passive + '" section'); ok = 0 } else F.pas = s.passive }
      if (!ok) return; if (!F.ab.length && !F.ru.length && !F.pas) { E.err(p + ': a feature needs "abilities", "rules" or a "passive"'); return }
      D.feat.push(F); D.fon[F.id] = '1'; for (const k of F.ab) (D.abF[k] || (D.abF[k] = [])).push(F.id); for (const r of D.ai) if (F.ru.includes(r.id)) (r.ft || (r.ft = [])).push(F.id) }) }
  if (T.featuresOff != null) { if (!Array.isArray(T.featuresOff)) E.err(P('featuresOff') + ': must be a list of feature ids'); else for (const k of T.featuresOff) { if (typeof k != 'string' || !D.fon[k]) E.err(P('featuresOff') + ': there is no feature called ' + mbfS(k)); else D.fon[k] = '0' } }
  for (const w of D.wp) if (w.in.every(st => st == 'wind' || st == 'act' || st == 'rec') && !Object.keys(D.atk).length) E.warn(P('weakPoints') + ': "' + w.id + '" never opens (the boss has no abilities)');
  return D;
}
// a tier object → its part of a definition (every field written out)
function mbfExt(D) {
  const T = Object.assign({ name: D.n }, mbfOut(MBF.tier, D)); T.size = mbfOut(MBF.size, D); T.art = mbfOut(MBF.art, D.art || {});
  if (!D.noStg) T.stagger = mbfOut(MBF.stagger, D);
  if (D.imm && D.imm.length) T.immune = D.imm.slice();
  if (D.aoff && D.aoff.length) T.armorOffIn = D.aoff.slice();
  for (const s in MBFPAS) if (D[MBFPAS[s]]) T[s] = mbfOut(MBF[s], D[MBFPAS[s]]);
  T.weakPoints = (D.wp || []).map(w => Object.assign({ id: w.id }, mbfOut(MBF.wp, w), { openIn: w.in.slice() }));
  T.abilities = {}; for (const k of Object.keys(D.atk).sort()) { const A = D.atk[k]; T.abilities[k] = Object.assign({ kind: A.k }, mbfOut(MBABC.concat(MBAB[A.k].P), A)) }
  T.behavior = (D.ai || []).map(R => { const o = { id: R.id, use: R.use.length == 1 ? R.use[0] : R.use.slice(), on: R.on }, W = {}; for (const k in R.when) W[MBCOND[k].j] = mbfCondOut(k, R.when[k]);
    if (Object.keys(W).length) o.when = W; return Object.assign(o, mbfOut(MBF.rule, R)) });
  if (D.feat && D.feat.length) { T.features = D.feat.map(F => { const o = { id: F.id, name: F.n }; if (F.ab.length) o.abilities = F.ab.slice(); if (F.ru.length) o.rules = F.ru.slice(); if (F.pas) o.passive = F.pas; return o });
    const off = D.feat.filter(F => D.fon[F.id] === '0' || D.fon[F.id] === 0).map(F => F.id); if (off.length) T.featuresOff = off }
  return T;
}

// ---------- base + tier: what a tier adds to (or changes in) the shared base ----------
const mbfObj = v => v && typeof v == 'object' && !Array.isArray(v);
const mbfEq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// base and tier merged: plain fields replace; size / art / stagger / each ability merge field by field (an ability set to
// null is taken out); rules merge by id (a rule { "id": …, "remove": true } is taken out); weak points replace as a list
function mbfMerge(base, tier) {
  const o = {}; base = mbfObj(base) ? base : {}; tier = mbfObj(tier) ? tier : {};
  for (const k of Object.keys(base)) o[k] = base[k]; for (const k of Object.keys(tier)) if (k != 'abilities' && k != 'behavior' && !MBFSEC.includes(k)) o[k] = tier[k];
  for (const k of MBFSEC) { const b = base[k], t = tier[k]; if (t === null || t === false) o[k] = null; else if (mbfObj(b) || mbfObj(t)) o[k] = Object.assign({}, mbfObj(b) ? b : {}, mbfObj(t) ? t : {}); else if (t !== undefined) o[k] = t }
  if (mbfObj(base.abilities) || mbfObj(tier.abilities)) { const A = o.abilities = {}, b = mbfObj(base.abilities) ? base.abilities : {}, t = mbfObj(tier.abilities) ? tier.abilities : {};
    for (const k of Object.keys(b)) A[k] = b[k]; for (const k of Object.keys(t)) A[k] = t[k] === null ? null : mbfObj(A[k]) && mbfObj(t[k]) ? Object.assign({}, A[k], t[k]) : t[k] }
  else if (tier.abilities !== undefined) o.abilities = tier.abilities;
  if (Array.isArray(base.behavior) || Array.isArray(tier.behavior)) { const L = (Array.isArray(base.behavior) ? base.behavior : []).slice();
    for (const r of Array.isArray(tier.behavior) ? tier.behavior : []) { const i = mbfObj(r) && r.id != null ? L.findIndex(x => mbfObj(x) && x.id === r.id) : -1; if (mbfObj(r) && r.remove === true) { if (i >= 0) L.splice(i, 1) } else if (i >= 0) L[i] = r; else L.push(r) }
    o.behavior = L }
  else if (tier.behavior !== undefined) o.behavior = tier.behavior;
  return o;
}
// the reverse: full tiers → a base (what they all share) and what each tier changes
function mbfFactor(L) {
  if (L.length == 1) { const b = Object.assign({}, L[0]); delete b.name; return { base: b, tiers: [] } }
  const base = {}, T = L.map(t => ({ name: t.name })), all = k => L.every(t => t[k] !== undefined);
  for (const k of Object.keys(L[0])) { if (k == 'name') continue;
    if (MBFSEC.includes(k)) { if (!all(k)) continue; for (const f of Object.keys(L[0][k])) if (L.every(t => mbfEq(t[k][f], L[0][k][f]))) (base[k] || (base[k] = {}))[f] = L[0][k][f] }
    else if (k == 'abilities') { for (const a of Object.keys(L[0].abilities)) { if (!L.every(t => t.abilities[a])) continue; for (const f of Object.keys(L[0].abilities[a])) if (L.every(t => mbfEq(t.abilities[a][f], L[0].abilities[a][f]))) ((base.abilities || (base.abilities = {}))[a] || (base.abilities[a] = {}))[f] = L[0].abilities[a][f] } }
    else if (k == 'behavior') { for (const r of L[0].behavior) if (L.every(t => t.behavior.some(x => mbfEq(x, r)))) (base.behavior || (base.behavior = [])).push(r) }
    else if (all(k) && L.every(t => mbfEq(t[k], L[0][k]))) base[k] = L[0][k] }
  L.forEach((t, i) => { const o = T[i];
    for (const k of Object.keys(t)) { if (k == 'name') continue;
      if (MBFSEC.includes(k)) { const d = {}; for (const f of Object.keys(t[k])) if (!base[k] || !(f in base[k])) d[f] = t[k][f]; if (Object.keys(d).length || !base[k]) o[k] = d }
      else if (k == 'abilities') { const d = {}; for (const a of Object.keys(t.abilities)) { const b = base.abilities && base.abilities[a], x = {}; for (const f of Object.keys(t.abilities[a])) if (!b || !(f in b)) x[f] = t.abilities[a][f]; if (Object.keys(x).length || !b) d[a] = x } if (Object.keys(d).length) o.abilities = d }
      else if (k == 'behavior') { const d = t.behavior.filter(r => !(base.behavior || []).some(x => mbfEq(x, r))); if (d.length) o.behavior = d }
      else if (!(k in base)) o[k] = t[k] } });
  return { base, tiers: T };
}

// ---------- the checker ----------
// looks through everything in the parsed file for things a definition may never hold, whatever field they sit in
function mbfScan(o, E) {
  let n = 0;
  (function walk(v, path, depth) {
    if (++n > 6000) return; if (depth > 12) { if (n < 6001) { E.err(path + ': nested too deep'); n = 6001 } return }
    if (typeof v == 'string') { if (v.length > 120) E.err(path + ': text too long (' + v.length + ' characters)'); else if (/^\s*(https?:|data:|file:|javascript:|\/\/)|<\s*script|\.\.[\/\\]|[\/\\][^\/\\]+\.[a-z0-9]{2,4}$|=>|\bfunction\s*\(|\beval\s*\(/i.test(v)) E.err(path + ': ' + mbfS(v) + ' looks like a link, a file path or code; a definition can only name things the game already has'); return }
    if (!v || typeof v != 'object') return;
    for (const k of Object.keys(v)) { const p = path ? path + '.' + k : k;
      if (k == '__proto__' || k == 'constructor' || k == 'prototype') E.err(p + ': not allowed');
      else if (/^(on[A-Z_].*|script|code|eval|function|js|javascript|run|exec)$/.test(k)) E.err(p + ': a definition is data only: it can\'t carry code. Use "abilities" and "behavior" to say what the boss does');
      else if (/^(src|url|href|file|path|atlas|image|images|sprite|sprites|png|audio|sounds)$/i.test(k)) E.err(p + ': art and sound files can\'t come with a definition yet. Use the placeholder body ("art") and a game sound ("voice")');
      else if (MBFNOTE.includes(k)) { if (typeof v[k] != 'string' || v[k].length > 500) E.err(p + ': a note must be text of at most 500 characters') }   // free text: never read, so not looked into
      else walk(v[k], p, depth + 1) }
  })(o, '', 0);
  if (n > 6000) E.err('the definition is too big');
}
function mbCheck(src) {
  const errors = [], warnings = [], E = { err: m => { if (errors.length < 40) errors.push(m) }, warn: m => { if (warnings.length < 40) warnings.push(m) } }, fail = m => { if (m) errors.push(m); return { ok: false, errors, warnings } };
  let o;
  try { if (typeof src == 'string') { if (src.length > MBF.maxText) return fail('The definition is too big (' + src.length + ' characters; at most ' + MBF.maxText + ').'); o = JSON.parse(src) } else o = JSON.parse(JSON.stringify(src)) }
  catch (e) { return fail('This is not valid JSON, so it can\'t be read: ' + String(e && e.message || e).slice(0, 120)) }
  if (!mbfObj(o)) return fail('A boss definition must be one { … } object.');
  if (o.format !== MBF.format) return fail('This is not a boss definition: "format" must be "' + MBF.format + '".');
  if (typeof o.version != 'number' || o.version % 1 || o.version < 1) return fail('"version" must be a whole number (this game reads version ' + MBF.version + ').');
  if (o.version > MBF.version) return fail('This definition is version ' + o.version + ', made for a newer version of the game (this one reads up to version ' + MBF.version + ').');
  try { for (let v = o.version; v < MBF.version; v++) { if (!MBMIG[v]) return fail('Version ' + v + ' definitions can\'t be brought up to date.'); o = MBMIG[v](o); o.version = v + 1 } } catch (e) { return fail('This older definition could not be brought up to date.') }
  mbfScan(o, E); if (errors.length) return fail();
  if (typeof o.id != 'string' || !/^[a-z][a-z0-9-]{2,31}$/.test(o.id)) E.err('id: must be 3 to 32 small letters, numbers or dashes, starting with a letter (like "bone-warden")');
  if (typeof o.name != 'string' || !/^[\p{L}\p{N}][\p{L}\p{N} .'\-]{0,23}$/u.test(o.name)) E.err('name: must be 1 to 24 letters, numbers, spaces or . \' -');
  for (const k of Object.keys(o)) if (!['format', 'version', 'id', 'name', 'base', 'tiers', 'encounter', 'requires'].includes(k) && !MBFNOTE.includes(k)) E.warn(k + ': not a field the game knows (ignored)');
  if (o.base != null && !mbfObj(o.base)) E.err('base: must be { … }');
  let TS = o.tiers == null ? [] : o.tiers; if (!Array.isArray(TS)) { E.err('tiers: must be a list of up to ' + MBF.maxTiers + ' tiers'); TS = [] }
  if (TS.length > MBF.maxTiers) { E.err('tiers: ' + TS.length + ' tiers is too many (at most ' + MBF.maxTiers + ')'); TS = TS.slice(0, MBF.maxTiers) }
  if (!TS.length && o.base == null) E.err('base: a boss needs a "base" section with its numbers, abilities and behavior');
  if (errors.length) return fail();
  const tiers = [], RN = ['I', 'II', 'III'];
  if (!TS.length) tiers.push(mbfTier(mbfMerge(o.base, {}), o.name, '', E));
  else TS.forEach((t, i) => { if (!mbfObj(t)) { E.err('tiers[' + i + ']: must be { … }'); return }
    let nm = t.name == null ? (TS.length > 1 ? o.name + ' ' + RN[i] : o.name) : t.name; if (typeof nm != 'string' || !/^[\p{L}\p{N}][\p{L}\p{N} .'\-]{0,23}$/u.test(nm)) { E.err('tiers[' + i + '].name: must be 1 to 24 letters, numbers, spaces or . \' -'); nm = o.name }
    tiers.push(mbfTier(mbfMerge(o.base, t), nm, 'tiers[' + i + '].', E)) });
  const enc = mbfRead(MBF.enc, o.encounter, { mix: null, rein: {} }, 'encounter', E);
  // what it needs from the game (worked out; a "requires" list in the file is checked against what the game has)
  const need = new Set(); for (const D of tiers) { for (const k in D.atk) need.add('ability:' + D.atk[k].k); need.add('look:' + D.art.body); need.add('sound:' + D.voice) }
  if (o.requires != null) { if (!Array.isArray(o.requires)) E.err('requires: must be a list'); else for (const r of o.requires) { const m = typeof r == 'string' && /^(ability|look|sound):([a-zA-Z0-9]{1,24})$/.exec(r);
    if (!m || (m[1] == 'ability' && !Object.prototype.hasOwnProperty.call(MBAB, m[2])) || (m[1] == 'look' && !Object.prototype.hasOwnProperty.call(MBLOOK, m[2])) || (m[1] == 'sound' && !mbfSound(m[2]))) E.err('requires: this boss needs ' + mbfS(r) + ', which this version of the game doesn\'t have') } }
  if (errors.length) return fail();
  const F = mbfFactor(tiers.map(mbfExt)), def = { format: MBF.format, version: MBF.version, id: o.id, name: o.name, requires: [...need].sort(), base: F.base };
  if (F.tiers.length) def.tiers = F.tiers; def.encounter = mbfOut(MBF.enc, enc);
  return { ok: true, errors, warnings, id: o.id, name: o.name, tiers, enc, def, hash: mbHash({ id: o.id, name: o.name, tiers: tiers.map(mbfExt), enc: def.encounter }) };
}
// a short fingerprint of a definition's content (the same for two files that make the same boss), so that later two
// players' games can tell whether they have the same boss
function mbHash(o) {
  const canon = v => Array.isArray(v) ? '[' + v.map(canon).join(',') + ']' : v && typeof v == 'object' ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}' : JSON.stringify(v);
  const s = canon(o); let a = 0x811c9dc5, b = 0x9747b28c; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ c, 0x5bd1e995); b ^= b >>> 13 }
  return ((a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0'));
}

// ---------- loading, unloading, exporting ----------
const mbCommunity = () => Object.keys(MBA).filter(a => MBA[a].community);
function mbLoad(src, o) {
  o = o || {}; const C = mbCheck(src); if (!C.ok) return C;
  const id = o.official ? C.id : 'c:' + C.id, had = !!MBA[id];
  if (o.official && had) { C.ok = false; C.errors.push('An official boss with the id "' + C.id + '" is already there.'); return C }
  if (!o.official) {
    if (had && !o.replace) { C.ok = false; C.errors.push('A community boss with the id "' + C.id + '" is already loaded. Give this one another id, or load it as a replacement.'); return C }
    if (!had && mbCommunity().length >= MBF.maxCommunity) { C.ok = false; C.errors.push('There are already ' + MBF.maxCommunity + ' community bosses loaded; remove one first.'); return C }
    if (MBA[C.id]) C.warnings.push('An official boss also has the id "' + C.id + '". This one is kept apart as a community boss and does not replace it.');
  }
  if (had) { try { zs = zs.filter(z => !(z.mbo && z.mbo.a == id)); MBDEAD = [] } catch (e) {} }     // bosses of the old version leave the field
  const A = { n: C.name, tiers: C.tiers, def: C.def, hash: C.hash, text: typeof src == 'string' ? src : JSON.stringify(C.def) }; if (!o.official) A.community = 1;
  mbArch(id, A); MBE[id] = C.enc;
  if (!o.official) for (const D of C.tiers) { try { if (!DROPT[D.t]) DROPT[D.t] = { am: 100, at: 'rand', am2: 100, cash: 100, dd: 0, hp: 100 } } catch (e) {} }
  C.arch = id; return C;
}
function mbUnload(id) {
  if (!MBA[id] && MBA['c:' + id]) id = 'c:' + id; const A = MBA[id]; if (!A || !A.community) return false;
  try { zs = zs.filter(z => !(z.mbo && z.mbo.a == id)); MBDEAD = [] } catch (e) {}
  mbArchDrop(id); delete MBE[id]; return true;
}
// the boss as it is now → a definition (o.id, o.name: give the copy another id and name)
function mbExport(id, o) {
  const A = MBA[id]; if (!A) return null; o = o || {};
  const F = mbfFactor(A.tiers.map(mbfExt)), need = new Set(); for (const D of A.tiers) { for (const k in D.atk) need.add('ability:' + D.atk[k].k); need.add('look:' + D.art.body); need.add('sound:' + D.voice) }
  const def = { format: MBF.format, version: MBF.version, id: o.id || id.replace(/^c:/, ''), name: o.name || A.n, requires: [...need].sort(), base: F.base };
  if (F.tiers.length) def.tiers = F.tiers; if (MBE[id]) def.encounter = mbfOut(MBF.enc, MBE[id]);
  return def;
}
const mbExportText = (id, o) => { const d = mbExport(id, o); return d ? JSON.stringify(d, null, 1) : '' };
// every boss in this game and the fingerprint of its content (for a later online game to compare between players)
const mbManifest = () => Object.keys(MBA).sort().map(id => ({ id, community: !!MBA[id].community, version: MBF.version, hash: mbHash({ id: id.replace(/^c:/, ''), name: MBA[id].n, tiers: MBA[id].tiers.map(mbfExt), enc: MBE[id] ? mbfOut(MBF.enc, MBE[id]) : null }) }));

// ---------- community bosses kept on this device (their own key; the save is never touched) ----------
function mbStoreSave() { try { localStorage[MBF.key] = JSON.stringify({ v: 1, list: mbCommunity().map(a => mbExportText(a)) }); return true } catch (e) { return false } }
// loads them back (each one checked again; a bad one is skipped). Returns [{ id, ok, errors }]
function mbStoreLoad() {
  const out = []; let S0 = null; try { S0 = JSON.parse(localStorage[MBF.key] || 'null') } catch (e) {}
  if (!S0 || !Array.isArray(S0.list)) return out;
  for (const t of S0.list.slice(0, MBF.maxCommunity)) { let r; try { r = mbLoad(String(t), { replace: true }) } catch (e) { r = { ok: false, errors: ['could not be read'] } } out.push({ id: r.id, ok: r.ok, errors: r.errors }) }
  return out;
}
