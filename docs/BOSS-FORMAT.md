# Boss definition format ("zombdash-boss", version 1)

*This page is built from the game's own tables by `node tools/boss-format.js`. Don't edit it by hand: change the tables (`src/js/miniboss/format.js`, `abilities.js`, `rules.js`) or the text in the tool, then run the tool.*

A boss definition is one JSON file that describes a mini-boss: its numbers, what it can do (abilities), when it does it (behavior rules), its weak points and how it staggers. The game reads the file, checks it and builds the boss from parts it already has. A definition is **data only**: it can't contain code, links or files, and it can only use abilities, conditions, sounds and looks the game already has. A new *combination* needs no programming. A new *mechanic* (something no ability does yet) has to be added to the game first.

The official bosses (the Juggernaut family, `src/js/miniboss/juggernaut.js`) are written in this same format.

## The smallest boss

```json
{
 "format": "zombdash-boss",
 "version": 1,
 "id": "my-brute",
 "name": "My Brute",
 "base": {
  "health": 300,
  "abilities": { "smash": { "kind": "melee", "reach": 70, "damage": 2, "windup": 0.8 } },
  "behavior": [ { "use": "smash", "when": { "withinReach": 0.9 } } ]
 }
}
```

Every field you leave out takes its default.

## The file

| Field | Needed | What it is |
|---|---|---|
| `format` | yes | Always `"zombdash-boss"`. |
| `version` | yes | Always `1` for now. The game refuses a newer version than it knows and brings older ones up to date. |
| `id` | yes | 3 to 32 small letters, numbers or dashes, starting with a letter: `"bone-warden"`. It names the boss for the game; change it to make a separate boss. |
| `name` | yes | The name players see: 1 to 24 letters, numbers, spaces or `. ' -`. |
| `base` | yes* | The boss: its numbers, `size`, `art`, `stagger`, `weakPoints`, `abilities`, `behavior`. (*or `tiers`) |
| `tiers` | no | Up to 5 mutation tiers. Leave it out for a boss with one form. See "Tiers". |
| `encounter` | no | What comes with it. See "Encounter". |
| `requires` | no | A list of what the boss needs from the game (`"ability:melee"`, `"look:brute"`, `"sound:roar"`). The game works this out by itself; if you list something the game doesn't have, the file is refused. |

`note`, `notes`, `description`, `comment`, `author` can be added anywhere as free text (up to 500 characters each); the game ignores them.

## How a boss fights

1. It arrives, roars (`spawnSeconds`) and then **chases** the nearest player it can reach (with several players it prefers whoever is hurting it most, and leaves downed players alone).
2. While it chases, its **behavior rules** are looked at every frame. The best rule that passes picks an **ability**.
3. The ability runs: **wind-up** (the warning players see) → the ability itself → **recovery** (it stands still). Then the ability's **cooldown** starts and the boss chases again. If the rule lists several abilities, they run one after another.
4. If the boss has a `stagger` section, damage fills a stagger meter. When it is full the boss **kneels** for `kneelSeconds`, then stands up. Whatever it was doing is cancelled.
5. **Weak points** open in the states you list (`openIn`), usually while it kneels or recovers. Hits on a spot ignore armour and wear the spot down; when it pops, the boss loses a share of its health.
6. If no rule passes, it just keeps walking at its target. A boss with no rules at all uses the first ability whose reach holds its target.

The states a boss can be in: `spawn`, `pursue` (chasing), `wind` (wind-up), `act` (the ability), `rec` (recovery), `stun`, and, with a `stagger` section, `stagger` (kneeling) and `getup`.

## The boss's numbers (in `base`, or in a tier)

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `health` | `300` | 10 to 20000 | Health at its first wave (the game scales it for more players, Hard and later waves) |
| `speed` | `50` | 0 to 220 | Walking speed, px a second (a survivor walks at about 150) |
| `scrap` | `200` | 0 to 5000 | Scrap for killing it |
| `turnSpeed` | `2.4` | 0.2 to 12 | Turning speed, radians a second |
| `armor` | `0` | 0 to 0.97 | Armour: share of body damage it stops (0 = none, 0.9 = stops 90%) |
| `holdDistance` | `36` | 0 to 300 | It stops walking this close to its target, px |
| `contactDamage` | `0` | 0 to 10 | Damage for touching it (0 = it hurts only with its abilities) |
| `contactReach` | `30` | 0 to 200 | How close counts as touching it, px |
| `propDamage` | `0` | 0 to 200 | Damage a second to breakable props in its way (0 = it walks round them) |
| `maxAtOnce` | `3` | 1 to 4 | Most of this boss in one encounter |
| `spawnSeconds` | `0.9` | 0 to 5 | Seconds it roars on arrival before it moves |
| `hitColor` | `"#9a9890"` | a colour: `"#rrggbb"` or `"rgba(r,g,b,a)"` | Colour of the bits that fly off when it is shot |
| `voice` | `"roar"` | the name of a game sound, e.g. `"roar"` | Sound it makes on arrival (the name of a game sound) |

`immune`: a list of status effects it ignores, from `"acid"`, `"toxic"`, `"slow"`, `"resist"`, `"heal"`, `"rage"`, `"dis"`, `"grab"`, `"web"`, `"sprint"`, `"rush"`, `"daze"`, `"grab"`. Default: none.

`armorOffIn`: a list of states in which its armour is off (a window when it is vulnerable), from the states above, for example `["rec"]` = while it recovers from an ability. Default: none (its armour is always on).

### `size`

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `wallRadius` | `22` | 6 to 80 | Wall radius at its feet, px (how close its feet get to walls) |
| `hitRadius` | `42` | 10 to 140 | Bullet hit radius round its middle, px |
| `footprint` | `20` | 4 to 70 | Crowd footprint half-width, px (ordinary zombies step out of it) |
| `height` | `106` | 30 to 260 | Drawn height, px (a survivor is about 43) |
| `width` | `52` | 16 to 200 | Drawn width, px |
| `feetOffset` | `40` | 0 to 130 | Its feet are this far below its middle, px |

### `art` (the placeholder body)

Bosses are drawn with a placeholder for now: a zombie body from the game, scaled up, washed with a colour, with bone plates. Art of your own can't come with a definition yet.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `body` | `"brute"` | `"brute"`, `"walker"`, `"runner"`, `"spider"` | Placeholder body: which zombie look it borrows (brute, walker or runner), or spider (a giant spider drawn by the game, legs and all) |
| `scale` | `2.4` | 1 to 4 | Size of the placeholder body × |
| `tint` | `"rgba(118,122,128,.55)"` | a colour: `"#rrggbb"` or `"rgba(r,g,b,a)"` | Colour washed over the body |
| `bone` | `"#d9d2bc"` | a colour: `"#rrggbb"` or `"rgba(r,g,b,a)"` | Colour of its bone plates |
| `sacs` | `0` | 0 to 6 | Placeholder: swollen acid sacs drawn on its back and shoulders (0 = none) |
| `sacColor` | `"#8fd84a"` | a colour: `"#rrggbb"` or `"rgba(r,g,b,a)"` | Colour of its sacs |
| `legs` | `0` | 0 to 8 | Animated legs drawn by the game: how many (0 = none). They step as it moves, grip walls and ceilings |
| `legStyle` | `"limb"` | `"limb"`, `"spider"` | Its legs: limb (long muscular limbs, high elbows and knees, big clawed hands) or spider (thin jointed legs arching high over its body) |
| `legReach` | `1` | 0.3 to 3 | How far its feet reach from its middle × its width |
| `kneeHeight` | `0.5` | 0 to 2 | How high its knees rise × its height |
| `legThickness` | `1` | 0.3 to 3 | Thickness of its legs × |
| `wings` | `0` | 0 to 4 | Placeholder: leathery wings drawn by the game, span × its width (0 = none) |
| `wingColor` | `"#5a3a44"` | a colour: `"#rrggbb"` or `"rgba(r,g,b,a)"` | Colour of its wings |
| `widthScale` | `1` | 0.3 to 2 | Placeholder body: width × (under 1 = thinner) |
| `headSize` | `0` | 0 to 3 | Placeholder: a swollen cranium drawn over its head, × (0 = none) |
| `glowColor` | `"#b48aff"` | a colour: `"#rrggbb"` or `"rgba(r,g,b,a)"` | Colour of the glowing veins on its cranium |
| `legColor` | `"#7a2c24"` | a colour: `"#rrggbb"` or `"rgba(r,g,b,a)"` | Colour of its legs |
| `stepSeconds` | `0.2` | 0.08 to 0.6 | Animated legs: how long a foot is in the air for one step at a walk, seconds (higher = slower, smoother steps; lower = snappier) |

### `stagger` (leave the whole section out for a boss that can't be staggered)

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `max` | `60` | 1 to 5000 | Stagger: size of the meter (damage fills it; full = it kneels) |
| `drainPerSecond` | `8` | 0 to 200 | Stagger: the meter drains this much a second while it is not being hit |
| `drainDelay` | `1.5` | 0 to 10 | Stagger: seconds without a hit before the meter drains |
| `growth` | `1.15` | 1 to 3 | Stagger: the meter grows × this after each stagger |
| `growthMax` | `1.6` | 1 to 6 | Stagger: the meter never grows past × this |
| `kneelSeconds` | `4` | 0.2 to 20 | Kneeling: seconds it stays down |
| `standUpSeconds` | `0.9` | 0.1 to 6 | Seconds it takes to stand up again |

## `weakPoints` (a list, at most 3)

Each weak point is one or more spots drawn on the boss. Each needs an `id` (a short name like `"neck"`) and can have:

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `radius` | `9` | 2 to 30 | Radius of a spot, px |
| `damageScale` | `1` | 0 to 10 | Damage × each hit on a spot does to the boss (armour never applies) |
| `popDamage` | `60` | 1 to 5000 | Damage it takes to pop a spot (grows with the boss's health) |
| `popHealthShare` | `0.2` | 0 to 0.5 | Share of its full health the boss loses when a spot pops |
| `spots` | `1` | 1 to 4 | Spots at first |
| `regrowSpots` | `1` | 0 to 4 | Spots that grow back, the next time it opens, once all are popped (0 = it never grows back) |
| `spacing` | `18` | 0 to 160 | Px between spots |
| `hitFromBehindDegrees` | `110` | 10 to 180 | Shots count from this many degrees either side of straight behind it (180 = from anywhere) |
| `behind` | `8` | -40 to 40 | How far behind its middle the spot sits, px (negative = in front) |
| `height` | `0.8` | 0 to 1.2 | Height on its body, standing (0 = feet, 1 = top of the head) |
| `heightKneeling` | `0.6` | 0 to 1.2 | Height on its body, kneeling |
| `layout` | `"row"` | `"row"`, `"limbs"`, `"wings"` | Where the spots sit: row (side by side across its back), limbs (one at each of up to four gripping limbs; shots count from any side) or wings (one on each wing, "spacing" apart) |
| `armor` | `0` | 0 to 0.95 | Share of the damage a spot itself shrugs off (partly armoured spots; the boss still takes the hit) |
| `fallSeconds` | `0` | 0 to 10 | Once every spot is popped while it clings to a wall (limbs) or flies low (a flier), it falls and is stunned this long (0 = it never falls) |
| `exposeSeconds` | `0` | 0 to 20 | Once every spot is popped its armour is gone for this long, seconds (the tissue under its protective sacs is exposed); then the spots grow back (0 = no exposing) |

`openIn`: the states it is open in, from `"stagger"`, `"getup"`, `"rec"`, `"wind"`, `"act"`, `"pursue"`, `"stun"`, `"wall"`, `"air"`. Default: `["stagger"]`. (`"stagger"` and `"getup"` need a `stagger` section.)

## `abilities`

`"abilities": { "name": { "kind": …, … }, … }`. The name is yours (a short word starting with a small letter, like `"smash"`); rules use it. At most 12 abilities. A boss can have the same kind several times under different names with different numbers.

Every ability has these:

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `windup` | `0.5` | 0 to 5 | Wind-up: seconds of warning before it happens |
| `recovery` | `0.5` | 0 to 5 | Recovery: seconds it stands still afterwards |
| `cooldown` | `2` | 0 to 120 | Cooldown: seconds before it can use this again |
| `group` | none | a short name | Shared cooldown group: abilities with the same group name wait for each other |
| `groupCooldown` | `0` | 0 to 120 | Shared cooldown: seconds every ability in its group waits after this one |
| `windupJitter` | `0` | 0 to 0.8 | Unpredictable timing: the wind-up is up to this share shorter or longer, at random each time |
| `energyCost` | `0` | 0 to 1 | Kinetic energy it spends when it acts: share of full (needs a "kinetic" section). An ability that spends energy sets off armour overheating, if the tier has it |

Wind-up + recovery + cooldown must add up to at least 0.25 seconds. An ability that damages players needs a wind-up of at least 0.2 seconds, so players can see it coming.

The kinds the game has (24):

### `"melee"`: Melee swing

Hits every player (and ordinary zombie) inside an arc in front of the boss. A narrow arc is a smash; a wide one is a sweep.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `reach` | `74` | 10 to 320 | Reach, px from its feet |
| `arcDegrees` | `110` | 10 to 360 | Arc, degrees (360 = all round) |
| `trackShare` | `0.5` | 0 to 1 | Share of the wind-up it still turns to follow its target (0 = aim is locked at once) |
| `damage` | `2` | 0 to 10 | Damage to players |
| `zombieDamage` | `8` | 0 to 200 | Damage to ordinary zombies |
| `lungeDistance` | `0` | 0 to 300 | It steps this far forward at the end of its wind-up, px, so the swing lands further out than its reach (0 = it swings where it stands). It stops short of a target it is already on top of. The telegraph shows the ground the lunge will cover |
| `lungeSeconds` | `0.25` | 0.1 to 1 | How long the lunge takes, seconds, at the end of the wind-up (its aim is locked by then) |

### `"shockwave"`: Shockwave

A ring that starts at the boss's feet and travels outward. It hits each player it passes once; walls stop it. With an arc under 360 it is a forward wave: only the part in front of the boss.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `radius` | `190` | 20 to 640 | How far the ring travels, px |
| `trackShare` | `0` | 0 to 1 | A forward wave: share of the wind-up it still turns to follow its target (0 = its aim is fixed when it starts) |
| `arcDegrees` | `360` | 30 to 360 | Arc, degrees: 360 = a full ring; less = a wave that only goes forward |
| `speed` | `260` | 20 to 1500 | Speed of the ring, px a second |
| `thickness` | `30` | 4 to 120 | Thickness of the ring, px |
| `damage` | `2` | 0 to 10 | Damage to players |
| `zombieDamage` | `10` | 0 to 200 | Damage to ordinary zombies |
| `push` | `0` | 0 to 300 | How far each player it hits is knocked back, px (0 = not at all) |
| `slowValue` | `1` | 0.1 to 1 | Players it hits are slowed to × this speed (1 = not slowed) |
| `slowSeconds` | `0` | 0 to 10 | How long they are slowed, seconds |
| `look` | `"dust"` | `"dust"`, `"psychic"` | What the ring looks like: dust, or a violet psychic pulse |

### `"guard"`: Guard

Raises its guard for a few seconds and keeps walking, slower. While it is up, shots from the front do less damage and build less stagger; shots from the side or behind are not affected.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `seconds` | `1.6` | 0.2 to 12 | Seconds the guard stays up |
| `moveScale` | `0.55` | 0 to 1 | Speed × while guarding |
| `damageScale` | `0.5` | 0 to 1 | Front damage × while guarding |
| `staggerScale` | `0.4` | 0 to 1 | Front stagger × while guarding |
| `energyScale` | `1` | 0 to 5 | Kinetic energy it stores while guarding × (needs a "kinetic" section) |
| `brace` | `false` | `true` / `false` | true: it plants its feet and braces (drawn crouched, glowing) instead of walking behind its guard |

### `"buff"`: Buff

Puts a status effect on itself for a while. "resist" is temporary armour (value = × damage it takes, 0.4 = takes 40%); "heal" regenerates (value = share of its full health a second); "rage" makes it faster (value = × speed and attack speed); "slow" slows it (value = × speed).

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `effect` | `"resist"` | `"resist"`, `"heal"`, `"rage"`, `"slow"` | Which effect: resist, heal, rage or slow |
| `value` | `0.5` | 0 to 2.5 | Strength (its meaning depends on the effect) |
| `seconds` | `5` | 0.2 to 30 | Seconds the effect lasts |

Allowed `value` by effect: `resist` 0.1 to 1, `heal` 0 to 0.1, `rage` 1 to 2.5, `slow` 0.2 to 1.

### `"reposition"`: Reposition

Walks to a new spot: "away" backs off from its target, "side" circles round it. It ends when it gets there or the time runs out, and walls stop it as usual.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `mode` | `"away"` | `"away"`, `"side"` | Where to: away (back off from its target) or side (circle round it) |
| `distance` | `140` | 20 to 400 | How far to go, px |
| `seconds` | `2` | 0.2 to 8 | Most seconds it spends walking there |
| `moveScale` | `1` | 0.1 to 2 | Speed × while repositioning |

### `"throw"`: Throw

Lobs a chunk of debris at its target. Players have to guess where it will land: the game shows no mark (the Test Room outlines it). It hits everything in its impact radius; it can then break into fragments that scatter and land a moment later. Solid walls stop it.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `maxRange` | `620` | 100 to 900 | Furthest it can throw, px |
| `speed` | `300` | 100 to 900 | Speed of the chunk, px a second (it is in the air for at least half a second) |
| `impactRadius` | `46` | 10 to 160 | Impact radius, px |
| `damage` | `2` | 0 to 10 | Damage to players |
| `zombieDamage` | `12` | 0 to 200 | Damage to ordinary zombies |
| `fragments` | `0` | 0 to 8 | Fragments it breaks into on impact (0 = none) |
| `fragmentRadius` | `28` | 8 to 80 | Impact radius of a fragment, px |
| `fragmentDamage` | `1` | 0 to 10 | Damage of a fragment to players |
| `fragmentScatter` | `90` | 20 to 200 | How far fragments land from the impact, px |
| `ammo` | `"debris"` | `"debris"`, `"zombie"` | What it throws: debris, or an ordinary zombie standing next to it (it lands alive; with none near, the boss does not use this) |
| `grabRange` | `110` | 20 to 300 | Zombie ammo: how close to its feet an ordinary zombie must be to be grabbed, px |
| `look` | `"rock"` | `"rock"`, `"acid"`, `"web"` | What the shot looks like: a chunk of rock, a glob of acid, or a ball of web (it does no damage unless damage is set) |
| `volley` | `1` | 1 to 6 | Shots it lets go at once (the first at its target, the rest scattered round it) |
| `volleySpread` | `90` | 0 to 300 | How far the extra shots of a volley land from its target, px |
| `airBurst` | `0` | 0 to 0.9 | Fragments split off in the air instead of on impact: at this share of the flight (0 = on impact). The shot itself never lands |
| `poolRadius` | `0` | 0 to 160 | Leaves a corrosive pool where it lands: radius, px (0 = no pool). Fragments leave smaller ones |
| `poolSeconds` | `5` | 0.5 to 20 | How long a pool lasts, seconds |
| `poolDamage` | `1` | 0 to 4 | Damage a second a pool does to players standing in it |
| `poolZombieDamage` | `8` | 0 to 60 | Damage a second a pool does to ordinary zombies (acid-immune types are spared) |
| `poolEffect` | `"acid"` | `"acid"`, `"slow"` | What its pool does: acid (poolDamage = damage a second) or slow (poolDamage = × the speed of players walking on it, 0.3 = under a third) |
| `markLanding` | `false` | `true` / `false` | true: in the Test Room, a faint shadow also shows where each shot will land, under the red rings (the game shows no landing marks: players have to guess) |

### `"spray"`: Acid spray

Sprays a short cone of acid in front of it for a moment (the cone is marked while it winds up). Each player in the cone is hit once; ordinary zombies too (acid-immune types are spared). It can leave a pool on the ground in front of it.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `reach` | `120` | 30 to 300 | Length of the cone, px |
| `arcDegrees` | `70` | 10 to 180 | Width of the cone, degrees |
| `trackShare` | `0.5` | 0 to 1 | Share of the wind-up it still turns to follow its target |
| `seconds` | `0.6` | 0.1 to 3 | How long it sprays, seconds |
| `damage` | `2` | 0 to 10 | Damage to players |
| `zombieDamage` | `15` | 0 to 200 | Damage to ordinary zombies |
| `poolRadius` | `0` | 0 to 160 | Pool left in front of it: radius, px (0 = none) |
| `poolSeconds` | `4` | 0.5 to 20 | How long the pool lasts, seconds |
| `poolDamage` | `1` | 0 to 4 | Damage a second the pool does to players |
| `poolZombieDamage` | `8` | 0 to 60 | Damage a second the pool does to ordinary zombies |

### `"cloud"`: Gas cloud

Puffs out a large cloud of toxic gas round itself (it swells and hisses as it winds up). Players inside take damage a second. While it stands inside its own cloud it can't be seen and its health bar is hidden, but shots fired blindly into the cloud still hit it. Follow it with a "reposition" in the same rule to slip away inside the cloud.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `radius` | `170` | 40 to 320 | Radius of the cloud, px |
| `seconds` | `7` | 1 to 20 | Seconds the cloud lasts |
| `damage` | `1` | 0 to 4 | Damage a second to players inside it |
| `zombieDamage` | `0` | 0 to 60 | Damage a second to ordinary zombies inside it (acid-immune types are spared) |

### `"erupt"`: Ground eruption

The ground bursts in a shape: an arc behind its target (cuts off a player backing away), a ring round its target (with a gap facing the boss), a line toward its target, an X over its target, scattered blasts, or a wide wedge in front of it. No warning in the game: players have to guess (the Test Room shows cracks, bubbles and red outlines where it will burst). Everyone in it is hit once; it can leave pools.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `shape` | `"arc"` | `"arc"`, `"ring"`, `"line"`, `"cross"`, `"scatter"`, `"wedge"` | The shape: arc, ring, line, cross, scatter or wedge |
| `center` | `"target"` | `"target"`, `"self"` | Where the shape is placed: on its target, or on itself |
| `maxRange` | `420` | 50 to 900 | Furthest away its target may be, px (the shape is placed no further) |
| `radius` | `120` | 20 to 500 | Ring: its radius, px. Arc on itself: its distance, px |
| `offset` | `50` | -100 to 300 | Arc on its target: how far past its target the band lies, px |
| `arcDegrees` | `100` | 20 to 360 | Arc and wedge: how wide, degrees. Ring: how much of the ring bursts (less than 360 leaves a gap facing the boss) |
| `thickness` | `44` | 16 to 160 | Width of the band, line or blast, px |
| `length` | `420` | 40 to 900 | Line, cross and wedge: their length, px |
| `count` | `6` | 1 to 16 | Scatter: how many blasts |
| `spread` | `160` | 20 to 400 | Scatter: how far from its target they land, px |
| `trackShare` | `0.5` | 0 to 1 | Share of the wind-up the shape still follows its target; after that it is fixed |
| `damage` | `2` | 0 to 10 | Damage to players |
| `zombieDamage` | `20` | 0 to 200 | Damage to ordinary zombies (acid spares the immune types) |
| `look` | `"rock"` | `"rock"`, `"acid"`, `"web"` | What bursts: rock (cracks, dust) or acid (bubbling, splashes); web only as a barrage (balls of web that leave sticky patches: poolEffect slow) |
| `poolSeconds` | `0` | 0 to 20 | Pools it leaves where it burst, seconds (0 = none) |
| `poolEffect` | `"acid"` | `"acid"`, `"slow"` | Pools: acid (damage a second) or slow (cracked ground) |
| `poolDamage` | `1` | 0 to 4 | Pools: damage a second to players (acid), or × their speed (slow) |
| `poolZombieDamage` | `6` | 0 to 60 | Pools: damage a second to ordinary zombies |
| `delivery` | `"ground"` | `"ground"`, `"barrage"` | How it gets there: the ground itself bursts, or a barrage of shots fired by the boss lands in the shape (their shadows show where) |
| `shotSpeed` | `360` | 100 to 900 | Barrage: speed of the shots, px a second |
| `shotGap` | `0.07` | 0 to 0.5 | Barrage: seconds between shots (they go in order along the shape) |
| `maxShots` | `14` | 1 to 30 | Barrage: most shots (a bigger shape gets fewer, bigger blasts) |

### `"pounce"`: Pounce

It crouches, then leaps through the air onto its target and lands hard: everyone in its landing area is hit. Where it will land is fixed part-way through the wind-up (marked only in the Test Room: players read its crouch); "lead" makes it aim where its target is heading. Solid walls on the way stop it short. A wall crawler lets go of its wall to pounce.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `maxRange` | `360` | 40 to 900 | Furthest it can leap, px |
| `speed` | `520` | 150 to 1200 | Speed through the air, px a second |
| `height` | `60` | 0 to 200 | How high it arcs, px (drawn) |
| `landingRadius` | `50` | 10 to 200 | Landing area, px |
| `damage` | `2` | 0 to 10 | Damage to players it lands on |
| `zombieDamage` | `20` | 0 to 200 | Damage to ordinary zombies it lands on |
| `trackShare` | `0.6` | 0 to 1 | Share of the wind-up it still follows its target; after that its landing spot is fixed |
| `lead` | `0` | 0 to 1.5 | Aims where its target is heading: seconds of its target's movement ahead (0 = where it stands) |

### `"snare"`: Web snare

It rears back and shoots a strand of web straight at its target. The first player it touches is webbed: held still for a few seconds (they can still shoot). Struggling (pushing to move) frees them sooner. The strand flies straight, so stepping sideways dodges it; solid walls stop it.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `maxRange` | `420` | 60 to 900 | How far the strand flies, px |
| `speed` | `520` | 150 to 1200 | Speed of the strand, px a second |
| `seconds` | `2` | 0.2 to 8 | How long a webbed player is held still, seconds |
| `struggle` | `0.8` | 0 to 4 | Struggling: extra seconds of web shaken off for every second a webbed player pushes to move |
| `width` | `14` | 4 to 60 | How close to a player the strand must pass to catch them, px |
| `damage` | `0` | 0 to 10 | Damage to the player it catches |
| `trackShare` | `0.7` | 0 to 1 | Share of the wind-up it still follows its target; after that its aim is fixed |
| `lead` | `0` | 0 to 1.5 | Aims where its target is heading: seconds of its target's movement ahead (0 = where it stands) |

### `"lash"`: Tongue lash

It rears its head back, then its tongue shoots out very far in a straight line and snaps back. The first player it touches is hit and knocked back; ordinary zombies along it are hit too. Stepping sideways dodges it; walls stop it.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `maxRange` | `240` | 40 to 700 | How far the tongue reaches, px |
| `speed` | `1100` | 200 to 3000 | How fast it shoots out (and back), px a second |
| `width` | `12` | 4 to 60 | How close to a player it must pass to hit them, px |
| `damage` | `2` | 0 to 10 | Damage to the player it hits |
| `push` | `40` | 0 to 200 | How far the player it hits is knocked back, px |
| `zombieDamage` | `10` | 0 to 200 | Damage to ordinary zombies along it |
| `trackShare` | `0.75` | 0 to 1 | Share of the wind-up it still follows its target; after that its aim is fixed |
| `lead` | `0` | 0 to 1.5 | Aims where its target is heading: seconds of its target's movement ahead (0 = where it stands) |

### `"summon"`: Brood

Its sacs split open and a group of ordinary zombies (its brood) crawl out round it. They go where it cannot, such as through doorways. Never more than "cap" of its brood alive at once.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `count` | `4` | 1 to 12 | How many crawl out each time |
| `cap` | `8` | 1 to 30 | Most of its brood alive at once (it does not use this when the cap is reached) |
| `radius` | `70` | 20 to 300 | How far from its middle they appear, px |
| `look` | `"zombie"` | `"zombie"`, `"spider"` | What its brood looks like: ordinary zombies, or baby spiders (they still fight as the kinds below; a Splitter's Splitlings look like zombies) |
| `kind1` | `"splitling"` | `"walker"`, `"runner"`, `"brute"`, `"dasher"`, `"splitter"`, `"splitling"`, `"bones"`, `"toxic"`, `"spitter"`, `"eater"`, `"exploder"`, `"healer"` | Its brood: first kind of ordinary zombie |
| `kind2` | `"none"` | `"none"`, `"walker"`, `"runner"`, `"brute"`, `"dasher"`, `"splitter"`, `"splitling"`, `"bones"`, `"toxic"`, `"spitter"`, `"eater"`, `"exploder"`, `"healer"` | Its brood: second kind (none = only the first) |
| `kind3` | `"none"` | `"none"`, `"walker"`, `"runner"`, `"brute"`, `"dasher"`, `"splitter"`, `"splitling"`, `"bones"`, `"toxic"`, `"spitter"`, `"eater"`, `"exploder"`, `"healer"` | Its brood: third kind (none = only the first two) |

### `"empower"`: Empower

A pulse that strengthens the ordinary zombies round it for a while: faster and quicker to attack, tougher, healing. Each carries a glowing mark while it lasts. Everything it gave goes the moment the boss dies.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `radius` | `320` | 50 to 900 | Zombies this close to it are strengthened, px |
| `max` | `10` | 1 to 60 | Most zombies strengthened at once (the nearest first) |
| `seconds` | `6` | 0.5 to 30 | How long it lasts, seconds |
| `speed` | `1.35` | 1 to 2.5 | Their speed and attack speed × (1 = no change) |
| `resist` | `1` | 0.1 to 1 | Damage they take × (1 = no change) |
| `heal` | `0` | 0 to 0.2 | They heal this share of their health a second (0 = none) |

### `"bolt"`: Bolt

Fires straight shots at its target: one, or a fan of them. Each flies straight (stepping sideways dodges it) until it hits a player or a wall.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `count` | `1` | 1 to 12 | Shots each time (a fan) |
| `spreadDegrees` | `20` | 0 to 180 | Angle between the outermost shots of the fan, degrees |
| `speed` | `420` | 100 to 1500 | Speed of the shots, px a second |
| `maxRange` | `520` | 40 to 1200 | How far they fly, px |
| `width` | `12` | 3 to 60 | How close to a player a shot must pass to hit, px |
| `damage` | `2` | 0 to 10 | Damage to the player each shot hits |
| `slowValue` | `1` | 0.1 to 1 | A player hit is slowed to × this speed (1 = not slowed) |
| `slowSeconds` | `0` | 0 to 10 | How long, seconds |
| `trackShare` | `0.7` | 0 to 1 | Share of the wind-up it still follows its target; after that its aim is fixed |
| `lead` | `0` | 0 to 1.5 | Aims where its target is heading: seconds of its target's movement ahead (0 = where it stands) |
| `look` | `"psychic"` | `"psychic"`, `"spike"` | What the shots look like: violet psychic bolts, or bone spikes |

### `"champion"`: Champion

Overcharges one of the zombies round it into a champion: bigger, glowing, much tougher, faster, and it knocks you back when it hits. Brutes are picked first. It goes back to normal the moment the boss dies.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `radius` | `420` | 50 to 1200 | Zombies this close to it can be picked, px |
| `count` | `1` | 1 to 6 | Champions made each time |
| `cap` | `1` | 1 to 10 | Most of its champions at once |
| `healthScale` | `4` | 1 to 20 | A champion's health × |
| `speedScale` | `1.3` | 1 to 3 | A champion's speed × |
| `sizeScale` | `1.5` | 1 to 3 | A champion's size × |
| `knockback` | `80` | 0 to 300 | How far a champion knocks a player it hits back, px |

### `"rush"`: Rush

A long scream, then every ordinary zombie on the map runs at the players, twice its normal speed, glowing red, for a while. Nothing else about them is strengthened. A rare, powerful attack.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `speed` | `2` | 1 to 4 | They run this many × their normal speed (it replaces other speed boosts) |
| `seconds` | `10` | 1 to 30 | How long, seconds |

### `"flank"`: Flank

Sends groups of the zombies round it to come at its target from both sides at once, faster, then charge. They carry a mark while they go.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `radius` | `420` | 50 to 1200 | Zombies this close to it can be sent, px |
| `count` | `8` | 2 to 40 | Most zombies sent each time |
| `sideDistance` | `170` | 40 to 600 | How far to each side of its target they go, px |
| `seconds` | `4` | 0.5 to 15 | Longest they keep to it, seconds |
| `speedScale` | `1.3` | 1 to 2.5 | Their speed × while they go |

### `"revive"`: Revive

Raises ordinary zombies killed near it a moment ago. They crumble again after a while, or the moment the boss dies; a zombie is only ever raised once.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `count` | `5` | 1 to 20 | Most raised each time |
| `withinSeconds` | `10` | 1 to 30 | Only zombies killed in the last this many seconds |
| `radius` | `420` | 50 to 1200 | Only zombies killed this close to it, px |
| `seconds` | `12` | 1 to 60 | How long a raised zombie lasts before it crumbles, seconds |
| `healthShare` | `0.6` | 0.1 to 1 | A raised zombie's health × its full health |
| `cap` | `10` | 1 to 40 | Most of its raised zombies about at once |

### `"scream"`: Sonic scream

It rears back and screams. Every player in reach is dazed for a few seconds: slowed, their shots scatter, their view shakes and blurs at the edges, sound is muffled and rings. It is strongest at first, then fades. Getting out of reach during the wind-up avoids it.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `radius` | `320` | 60 to 900 | Players this close are dazed, px |
| `strongSeconds` | `1` | 0.2 to 5 | Seconds at full strength |
| `fadeSeconds` | `2` | 0.2 to 8 | Seconds it then takes to fade away |
| `slowValue` | `0.5` | 0.1 to 1 | Speed × of a dazed player at full strength |
| `spreadDegrees` | `14` | 0 to 45 | A dazed player's shots scatter up to this many degrees either way at full strength |
| `damage` | `0` | 0 to 10 | Damage to each player it dazes |

### `"pull"`: Pull

For a moment it drags every player near it toward itself (the ground gives way under them). They keep their controls and can walk against it; walls in the way stop it.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `radius` | `240` | 40 to 700 | Players this close are pulled, px |
| `distance` | `90` | 10 to 400 | How far each is dragged toward it, px |
| `seconds` | `0.45` | 0.1 to 2 | How long the pull lasts, seconds |

### `"grab"`: Grab

It spreads its arms, then seizes the nearest player in front of it and squeezes: held still, they take damage now and then. Mashing fire or a direction breaks them free; teammates shooting it make it let go; otherwise it lets go after a while (or throws them). After breaking free a player can't be grabbed again for a few seconds.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `reach` | `80` | 20 to 250 | Reach, px from its feet |
| `arcDegrees` | `100` | 20 to 360 | Arc in front of it, degrees |
| `trackShare` | `0.5` | 0 to 1 | Share of the wind-up it still turns to follow its target |
| `seconds` | `3` | 0.5 to 10 | Longest it holds a player, seconds |
| `damage` | `1` | 0 to 10 | Damage each squeeze |
| `tickSeconds` | `1` | 0.2 to 5 | Seconds between squeezes |
| `presses` | `12` | 2 to 60 | Presses of fire or a direction a player needs to break free |
| `releaseShare` | `0.05` | 0 to 0.5 | Teammates make it let go once it loses this share of its full health while holding (0 = never) |
| `immunitySeconds` | `3` | 0 to 15 | After a grab a player can't be grabbed again for this long, seconds |
| `reelSeconds` | `0.8` | 0 to 5 | It reels (stunned) this long when a player breaks free, seconds |
| `throwDistance` | `0` | 0 to 400 | When time runs out it throws the player this far, px (0 = it just lets go) |
| `throwDamage` | `0` | 0 to 10 | Damage of the throw |

### `"hazard"`: Hazard zone

Leaves a zone on the ground for a while, at its own feet or under its target. Players standing in it get a status effect: "slow" (value = × their speed, 0.55 = just over half speed), or "acid" / "toxic" (value = damage a second). It leaves when its time is up.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `at` | `"self"` | `"self"`, `"target"` | Where: self (its own feet) or target (under its target) |
| `radius` | `120` | 20 to 300 | Radius of the zone, px |
| `seconds` | `6` | 0.5 to 20 | Seconds the zone lasts |
| `effect` | `"slow"` | `"slow"`, `"acid"`, `"toxic"` | Which effect: slow, acid or toxic |
| `value` | `0.55` | 0 to 4 | Strength (its meaning depends on the effect) |

### `"charge"`: Charge

After its wind-up it runs fast in a nearly straight line (the lane is marked on the ground during the wind-up). It hits each player and ordinary zombie in its way once and smashes breakable props. If it runs into a wall or another solid thing it is stunned for "stunSeconds" (0 = it just stops) and rules with "on": "wall" are looked at. Players dodge by stepping out of the lane, and can bait it into walls.

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `speed` | `420` | 100 to 900 | Speed of the charge, px a second (a survivor runs at about 170) |
| `distance` | `420` | 80 to 900 | How far it runs, px |
| `steerDegrees` | `25` | 0 to 180 | How much it can turn toward its target while charging, degrees a second (0 = dead straight) |
| `halfWidth` | `30` | 10 to 80 | Half the width of its lane, px |
| `trackShare` | `0.6` | 0 to 1 | Share of the wind-up it still turns to line up on its target; after that its lane is fixed |
| `aimSpeed` | `0` | 0 to 20 | How fast it turns to line up during the wind-up, radians a second (0 = its ordinary turnSpeed). Raise it for follow-up charges that must turn right round |
| `damage` | `2` | 0 to 10 | Damage to players |
| `zombieDamage` | `20` | 0 to 200 | Damage to ordinary zombies |
| `shape` | `"straight"` | `"straight"`, `"zigzag"`, `"curve"` | The shape of its run: straight (it can steer a little), zigzag (it cuts from side to side across its aim line) or curve (one big bow out to a side and back). Zigzags and curves cannot steer; the side they start toward alternates |
| `bendDegrees` | `35` | 5 to 80 | Zigzag: the angle of each leg off its aim line. Curve: how far off the line it starts (it ends the same angle the other way). Degrees |
| `zigzagLength` | `110` | 30 to 400 | Zigzag: the length of each leg, px |
| `zigzagRounding` | `0.5` | 0 to 1 | Zigzag: how rounded its turns are (0 = sharp points, 1 = one smooth snaking wave) |
| `propDamage` | `60` | 0 to 500 | Damage to a breakable prop it runs into (one that survives it counts as solid) |
| `stunSeconds` | `2.5` | 0 to 8 | Seconds it is stunned after running into something solid (0 = not stunned) |

## `behavior` (a list of rules, at most 24)

A rule says: use this ability when these things are true.

| Field | Default | What it is |
|---|---|---|
| `use` | needed | The name of one of the boss's abilities, or a list of up to 4 names done one after another: `["harden", "burst"]`. |
| `on` | `"tick"` | When the rule is looked at: `"tick"` = all the time while it chases; `"spawn"` = once, as it finishes arriving; `"getup"` = each time it has stood up from a stagger; `"pop"` = each time a weak-point spot pops; `"wall"` = each time one of its charges runs into something solid (after its stun). |
| `when` | `{}` | Conditions; all of them must be true. An empty `when` is always true. |
| `priority` | `0` | Priority (the highest rule that passes wins) (0 to 100) |
| `weight` | `1` | Weight (chance against rules of the same priority) (0.01 to 100) |
| `cooldown` | `0` | Seconds before this rule can be used again (0 to 600) |
| `maxUses` | `0` | Most uses in the boss's life (0 = no limit) (0 to 1000) |
| `id` | `"r1"`, `"r2"`… | A short name for the rule. Give one if a tier should change or remove the rule. |

Of the `"tick"` rules that pass, the one with the highest `priority` is used; if several share it, one is picked at random by `weight`. A rule only passes if its first ability is off cooldown.

### Conditions (inside `when`)

| Condition | Value | True when |
|---|---|---|
| `distance` | `{ "lt": n }`, `"lte"`, `"gt"`, `"gte"` (0 to 2000) | Distance to its target, px |
| `withinReach` | a number, 0.1 to 3 | Its target is within this × the reach of the rule's first ability (1 = just in reach) |
| `angleDegrees` | `{ "lt": n }`, `"lte"`, `"gt"`, `"gte"` (0 to 180) | How far its target is off its facing, degrees (0 = dead ahead, 180 = right behind) |
| `health` | `{ "lt": n }`, `"lte"`, `"gt"`, `"gte"` (0 to 1) | Its health as a share of full (0.5 = half) |
| `playersNear` | `{ "radius": px }` or `{ "reachScale": n }`, plus `"lt"`, `"lte"`, `"gt"`, `"gte"` (a count, 0 to 4) | How many players stand within "radius" px, or within "reachScale" × the reach of the rule's first ability |
| `players` | `{ "lt": n }`, `"lte"`, `"gt"`, `"gte"` (1 to 4) | How many players are in the game |
| `time` | `{ "lt": n }`, `"lte"`, `"gt"`, `"gte"` (0 to 3600) | Seconds since it arrived |
| `staggers` | `{ "lt": n }`, `"lte"`, `"gt"`, `"gte"` (0 to 1000) | How many times it has been staggered |
| `pops` | `{ "lt": n }`, `"lte"`, `"gt"`, `"gte"` (0 to 1000) | How many of its weak-point spots have been popped |
| `frontDamage` | `{ "lt": n }`, `"lte"`, `"gt"`, `"gte"` (0 to 100000) | Damage it took from the front in about the last second |
| `recentDamage` | `{ "lt": n }`, `"lte"`, `"gt"`, `"gte"` (0 to 100000) | Damage it took from anywhere in about the last second |
| `lineOfSight` | `true` / `false` | true: it can see its target; false: a wall is in the way |
| `hasEffect` | a status effect name | It has this status effect now |
| `energy` | `{ "lt": n }`, `"lte"`, `"gt"`, `"gte"` (0 to 1) | Its stored kinetic energy as a share of full (needs a "kinetic" section; 1 = full) |
| `clingSeconds` | `{ "lt": n }`, `"lte"`, `"gt"`, `"gte"` (0 to 600) | Seconds it has been clinging to its wall (not on a wall: never passes) |
| `clinging` | `true` / `false` | true: it is clinging to a wall now (a "climb" section); false: it is on the ground |
| `targetAimDegrees` | `{ "lt": n }`, `"lte"`, `"gt"`, `"gte"` (0 to 180) | How far its target is aiming away from it, degrees (0 = aiming right at it, 180 = its back is turned) |
| `targetReloading` | `true` / `false` | true: its target is reloading now |
| `upOnCeiling` | `true` / `false` | true: it is up on a ceiling now (a "ceiling" section); false: it is not |
| `targetIndoors` | `true` / `false` | true: its target is indoors (under a crawlable ceiling: indoor floors, building interiors, roofs, the Workshop's ceiling boxes) |
| `broodAlive` | `{ "lt": n }`, `"lte"`, `"gt"`, `"gte"` (0 to 50) | How many of its brood (zombies its summon made) are alive |
| `flying` | `true` / `false` | true: it is in low flight now (a "flight" section); false: it is on the ground |
| `raging` | `true` / `false` | true: it is raging now (a "rage" section); false: it is not |
| `zombiesNearby` | `{ "lt": n }`, `"lte"`, `"gt"`, `"gte"` (0 to 100) | How many ordinary zombies are within 320 px of it |
| `targetHasEffect` | a status effect name | Its target has this status effect now (e.g. "web": held still by a web) |
| `targetNoEffect` | a status effect name | Its target does not have this status effect now |
| `noEffect` | a status effect name | It does not have this status effect now |

Number conditions take `lt` (less than), `lte` (at most), `gt` (more than), `gte` (at least), one or two of them: `"distance": { "gt": 120, "lt": 260 }`.

Examples:

- Do something once at half health: `{ "use": ["harden", "burst"], "when": { "health": { "lt": 0.5 } }, "priority": 90, "maxUses": 1 }`
- Sweep when two players are close: `{ "use": "sweep", "when": { "playersNear": { "reachScale": 1, "gte": 2 } }, "priority": 40 }`
- Raise a guard when shot from the front: `{ "use": "guard", "when": { "frontDamage": { "gte": 30 } }, "priority": 60 }`
- Shockwave each time it stands up: `{ "use": "quake", "on": "getup" }`

## Tiers

A boss can be one form (just `base`) or up to 5 mutation tiers. With `tiers`, `base` holds what the tiers share and each tier lists what it changes:

- plain numbers and `weakPoints`: the tier's value replaces the base's;
- `size`, `art`, `stagger` and each ability: merged field by field, so a tier can change one number (`"abilities": { "slam": { "damage": 3 } }`). `"name": null` removes an ability; `"stagger": null` removes stagger;
- `behavior`: merged by rule `id`. A rule with the same `id` replaces the base rule; a new `id` is added; `{ "id": "x", "remove": true }` removes one.

Each tier can have its own `name`. In free play tier 1 comes first, tier 2 from wave 30, tier 3 from wave 50 (the game's settings).

## `encounter`

| Field | Default | Allowed | What it is |
|---|---|---|---|
| `bosses` | `1` | 1 to 4 | Bosses in the encounter (before the extra one with 3-4 players) |
| `supportShare` | `0.35` | 0 to 3 | Ordinary zombies that come with it: share of a normal wave |
| `supportShareStep` | `0` | 0 to 2 | Added to that share for each tier above the first (the Overlord: 1, 1.25, 1.5) |
| `supportAliveMax` | `0` | 0 to 300 | Most of those alive at once (0 = the game's usual cap) |
| `spawnGapScale` | `1` | 0.1 to 5 | Seconds between their spawns × |
| `reinforceEverySeconds` | `0` | 0 to 60 | Reinforcements: every this many seconds while a boss lives (0 = none) |
| `reinforceCount` | `0` | 0 to 40 | Reinforcements: zombies each time |
| `reinforceMax` | `0` | 0 to 400 | Reinforcements: most in all |
| `stopSupportWhenBossesDie` | `false` | `true` / `false` | true: once every boss is dead, zombies still waiting don't come |
| `pairLate` | `false` | `true` / `false` | true: late in free play its top tier comes two at a time (official bosses) |

## Limits, and what is refused

- The file: at most 65536 characters of JSON. Nothing else: no code, no links, no file paths, no pictures or sounds of its own. Anything that looks like one is refused, whatever field it is in.
- Every number must be inside the limits in the tables above. A number outside them is an error, not quietly changed.
- An ability `kind`, a condition, a sound or a look the game doesn't have is an error.
- A field the game doesn't know is ignored, with a note.
- A boss loaded from a file is a **community boss**. It is kept apart from the official bosses (it can never replace one, even with the same `id`), it never appears in boss waves or the campaign, and it is stored apart from the save game.
- Nothing in this version of the format creates zombies. Thrown things and hazard zones are capped by the game (at most 24 in the air and 12 zones at once), so a definition can't flood it.

## Not in the format yet

These need new abilities in the game first; they come with the official bosses that use them: straight-flying projectiles, summoning, grabs, flight, burrowing, knockback on players, buffs on other zombies. Art, animations and sounds of your own can't come with a definition yet either.

## Loading and checking one

- In the game (developer): Options → test mode → GAME BALANCE → TEST ROOM, press **N** for the mini-boss panel, open **DEFINITION**, paste the JSON and press **CHECK** or **LOAD THIS TEXT**. Errors are listed in plain words. A loaded boss appears among the variants with a `*`; **M** spawns it. EXPORT writes any boss out as a definition (with the numbers as they are now); DUPLICATE AS A COPY makes a community copy to change.
- From a terminal: `node tools/boss-format.js check my-boss.json`.

## Asking an AI for a boss

Give the AI this whole page and say what you want, for example: *"Using this format, write a Zombdash boss definition for a fast, lightly armoured boss that jabs, backs off when hurt, and at half health hardens and then sends out a shockwave. Use only the abilities and conditions on this page. Reply with the JSON only."* Then check the result as above.

## A full example

`docs/boss-examples/warden.json` (a developer test boss; `bulwark.json` beside it shows tiers and a boss without stagger):

```json
{
 "format": "zombdash-boss",
 "version": 1,
 "id": "warden",
 "name": "Warden",
 "note": "Developer test fixture, not an official boss: a quick skirmisher built only from abilities the Juggernaut family already uses, put together differently. Never in the campaign or in boss waves.",
 "base": {
  "health": 240,
  "speed": 78,
  "scrap": 150,
  "turnSpeed": 3.6,
  "armor": 0.45,
  "holdDistance": 34,
  "hitColor": "#7a8fa0",
  "size": { "wallRadius": 16, "hitRadius": 32, "footprint": 15, "height": 84, "width": 42, "feetOffset": 31 },
  "art": { "body": "runner", "scale": 1.9, "tint": "rgba(70,110,150,.5)", "bone": "#cfe3f2" },
  "stagger": { "max": 70, "drainPerSecond": 10, "drainDelay": 1.2, "growth": 1.1, "growthMax": 1.5, "kneelSeconds": 3, "standUpSeconds": 0.7 },
  "weakPoints": [
   { "id": "core", "radius": 8, "damageScale": 1.5, "popDamage": 45, "popHealthShare": 0.15, "spots": 1, "regrowSpots": 1,
     "hitFromBehindDegrees": 180, "behind": -4, "height": 0.55, "openIn": ["rec", "stagger"] }
  ],
  "abilities": {
   "jab": { "kind": "melee", "reach": 52, "arcDegrees": 70, "windup": 0.35, "trackShare": 0.8, "damage": 1, "zombieDamage": 4, "recovery": 0.3, "cooldown": 0.9 },
   "cleave": { "kind": "melee", "reach": 88, "arcDegrees": 200, "windup": 0.8, "trackShare": 0.2, "damage": 2, "zombieDamage": 10, "recovery": 0.9, "cooldown": 5 },
   "backstep": { "kind": "reposition", "mode": "away", "distance": 150, "seconds": 1.4, "moveScale": 1.5, "windup": 0, "recovery": 0.1, "cooldown": 6 },
   "harden": { "kind": "buff", "effect": "resist", "value": 0.4, "seconds": 6, "windup": 0.6, "recovery": 0, "cooldown": 20 },
   "burst": { "kind": "shockwave", "radius": 150, "speed": 220, "thickness": 26, "damage": 2, "zombieDamage": 8, "windup": 0.9, "recovery": 0.8, "cooldown": 8 }
  },
  "behavior": [
   { "id": "lastStand", "use": ["harden", "burst"], "when": { "health": { "lt": 0.5 } }, "priority": 90, "maxUses": 1 },
   { "id": "retreat", "use": "backstep", "when": { "distance": { "lt": 70 }, "recentDamage": { "gte": 25 } }, "priority": 50 },
   { "id": "cleaveCrowd", "use": "cleave", "when": { "playersNear": { "reachScale": 1, "gte": 2 } }, "priority": 40 },
   { "id": "jab", "use": "jab", "when": { "withinReach": 0.95, "angleDegrees": { "lt": 30 } }, "priority": 30, "weight": 3 },
   { "id": "cleave", "use": "cleave", "when": { "withinReach": 0.9 }, "priority": 30, "weight": 1 },
   { "id": "afterPop", "use": "burst", "on": "pop", "cooldown": 10 }
  ]
 },
 "encounter": { "bosses": 1, "supportShare": 0.2 }
}
```
