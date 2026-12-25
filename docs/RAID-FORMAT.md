# The raid format: a map of rooms and tasks instead of waves

The secret base (campaign maps 27 and 28) is played as a raid (the owner, Dec 24, 2026). Everything that happens there is one plan per map, `src/js/raid/plan-*.js`; the engine is `src/js/raid/raid.js`. A new raid needs a map with the pieces below and a plan, no engine code.

Code: `src/js/raid/raid.js` (head comment), `raid-hud.js`, `raid-voice.js`, `raid-files.js`, `raid-escape.js`, `raid-numbers.js` (`RAIDN`), pieces in `src/js/world/raid-doors.js`, `raid-props.js`.
A complete small base with everything in it: `tools/gen/raid-test-map.js` (map and plan). From now on: additions, no renames.

**Try your map:** campaign, map 27 or 28 (in Free Play they are ordinary wave maps). Test mode: key U goes from task to task, the pause screen lists every room and task (WHAT HAPPENS NEXT).

## The pieces (props of the map file, each with an `id`)
Doors: **x, y = the middle of the opening on the wall's own line**, `rot` 0 (in a wall that runs east-west) or 90 (north-south); 180 and 270 mirror which way it slides. **Leave a GAP in the wall exactly as wide as the door, no lintel, no doorway style there:** the door brings posts (they lie 8 px over the ends of the wall), lintel and lamps, and finds out how thick the wall is. `text` = the sign on the lintel (1 or 2 digits: a big number on the leaf). Give the wall at least 12 px beside the opening.
| kind | opening | |
|---|---|---|
| `rdoor` | 96 | steel, slides |
| `rblast`, `rblast2` | 160, 224 | two halves with teeth |
| `rshut`, `rshut2` | 128, 192 | roller shutter |
| `rglass`, `rglass2` | 96, 160 | one looks through; a few shots break it, but not while it is locked or sealed (`brk:1` in the plan: always; `hard:1`: never) |
| `rcell` | 64 | bars: one looks and shoots through |

A door of your own (a shelf that is pushed aside): in your module `raidDoorKind('dzrshelf', {w:96, T:1.4, m:'side', n:'Shelf', look:(v, k, lamp) => { const K = pvpKit(v, 0); …; return K.done(H) }})`: k 0 shut … 1 open, m says how the solid part goes ('side', 'two' halves, 'up'). Your module is loaded before `raid-doors.js`: call it from a function that runs later (`RAIDLATER.push(() => raidDoorKind(…))`, see below) or put the line into your plan file (loaded after).
Lamps over a door: red locked, amber it opens when one comes or presses, green open.

Others: `rvent` (a grille the dead come out of: `var` under .5 in the floor, 48 × 48, its middle at x, y; .5 and up low in the wall behind it), `rhorn` (loudspeaker: on the wall up to 44 px north of it, or hung from the ceiling when there is none), `ralarm` (turning red lamp, same), `rcons` (the console, 64 × 26, its front to the south, `text` the word on it), `rfile` (something to read; `var` 0 on the floor, .2 at table height, .4 a tape, .6 a photo, .8 pinned to the wall behind it), `rcase` (the case with a gun), `rammo` (ammunition crate, 44 × 26: every one works by itself, once a run, for everybody), `rmed` (first aid on the wall behind it, 3 hearts). Lockers that burst: any piece of yours whose kind has "lock" in its name; `raidPiece(o).st` is 1 once it is open (ask for it in your model, `v.o` is the piece).
Free Play and the Workshop: doors stand open, files and cases are gone, the rest is furniture.

## The plan
`RAID['builtin-throat'] = { … }` in `src/js/raid/plan-throat.js` (`plan-dayzero.js`). Without `start` there is no raid yet and the map runs as it always did.
```js
RAID['builtin-throat'] = {
 start: [x, y, a], scrap: 2500, w0: 8, w1: 17, // a: which way they look (radians). w0 … w1: the "wave" the strength of the dead follows from the first task to the last
 next: 28,                                     // the map that goes on with what they carry
 Z: { guard: {n: 'GUARD ROOM', r: [x0, y0, x1, y1]},             // a room: r one box, rs: [box, box, …] several, p: [[x, y], …] any outline (slanted corners); all three may be mixed
      dock:  {n: 'LOADING DOCK 1', r: […], seen: 1, safe: 1},    // seen: known from the start; safe: benches are open while nobody is fought, nothing spawns
      tanks: {n: 'THE TANK HALL', r: […], from: ['c5']},         // looked into (dimmed) while somebody is in c5; whoever is in it stands still
      tunnel:{r: […], off: '!r1', hid: 1} },                     // off: its lamps are out while this is so; hid: never seen from outside, only when entered (or raidSee('tunnel'))
 D: { d1: {o: 'door-1', by: 'near'} , …},
 E: { guard: {…} }, H: { r1: {…} }, C: { rec: {z: 'rec', at: [[x, y], … 4]} }, J: […], F: { 1: {o: 'file-1'} }, V: { armory: {o: 'case-1', gun: 19, e: 'armory'} },
 S: [{on: 'enter:mess', k: 'mess'}], A: [{on: 'war2', do: 'open:d14'}], U: [{at: [x, y], t: 'SMASH THE AMPLIFIER', do: 'flag:radio'}], B: {…}, X: {…},
 end: 'lift',                                  // the condition that wins the map
 go: R => {}, upd: (R, dt) => {}, life: R => {} // your own code: at the start, every frame, after a lost life
}
```
**Rooms (Z).** Boxes go from wall to wall: the inner faces of the walls (they may lie up to 8 px into the wall, never leave a strip). Every bit of floor one can walk on belongs to a room or a stretch of corridor. A room is black until somebody looks or steps into it: rays from every player, so an open door, a gap or a corner is enough, about 450 px far; through glass (`glass`, `sglass`, `sgdoor`, `window_x`, more: `RAIDGLS.add('style')`) and bars one only looks in: dimmed, for as long as one looks. Cut long corridors into stretches of 600 to 900 px. The name shows when somebody first steps in; no `n`, no name. Also: `at: [x, y]` where GO TO and an arrow lead (else the middle of its biggest box), `see: 'cond'` seen when this is so, `go: (R, z) => {}` the first time somebody steps in, `upd: (R, z, dt) => {}` every frame once it is seen.

**Conditions** are words, everywhere: `'guard'` (a flag), `'enter:zone'` (somebody has ever been in it), `'in:zone'` (is in it now), `'all:zone'` (everybody is), `'seen:zone'`, `'open:door'` (has ever been opened), `'near:x,y,r'`, `'clear:enc'`, `'run:enc'`, `'woke:enc'` (somebody in it has noticed them, is hurt or dead; also for those who stand in a shape of their own, like the shields), `'file:3'`, `'case:armory'` (its glass is broken); joined with `&` and `|` (& binds stronger), turned with `!`. A function `R => true/false` works too. Flags: letters and digits, no `:`, `&`, `|`, `!`.

**Doors (D):** `{o: the piece, by, need, st, side, t, r, auto}`. by: `'near'` (default) opens by itself when somebody is 96 px near (r: other), `'use'` E / A / touch (t: the words on the prompt), `'none'` never by a player (the door that is not a door; or only through `A`), or a condition: `by: 'guard'` = locked until so, then as 'near'. `need: 'cond'` the same for 'use' doors. `st: 'open'` stands open from the start. `side: 'reactor'` (or a list): the first time it opens only for somebody in that room (short cuts). `auto: 2` shuts again when nobody has been near for 2 s. A door once opened stays open, except while it is sealed. Door pieces that are not in the plan open by themselves when one comes.

**Encounters (E):** `{on, zone, seal, w, flag, scrap, say, go, done, heal, alarm, set, over, wait, wake, lv, upd, clear}`
- `on` the condition that starts it (default `enter:` its own room). The room is the one with the same name, or `zone: 'id'`.
- `seal: ['d0','d1']` shut while it lasts: when the first is in, everybody is waited for (3 s, then fetched).
- `w`: groups. Each: `z: [[type, how many], …]` and / or `mb: [['jug', 1], ['crusher|charger', 2], ['?', 2]]` (mini-bosses: family, tier 1 to 3; `a|b` one of them, `?` any; never one that came just before; harpies only where a plan names nobody else: they fly over walls and ceilings) and / or `el: […]` the same as elites (small bar, less health). Families: jug crusher charger arty crawler brood ovl harpy burrow bsk.
  `at`: `'spread'` (default), `[[x, y, degrees], …]`, `'vents'` / `'vents:v1,v2'`, `'door:d2'` (they come in through it), `'lockers'` / `'lockers:l1,l2'`, `'rise'` (out of the ground), `'drop'` (from the ceiling), `'hid'` (somewhere out of sight), **`'wall:x,y'`** (new: three knocks, then about 130 px of the wall nearest to that point fall into the room and they stand in the dust; rubble lies in the hole, one shoots over it, nobody climbs it; `'wall:x,y,open'` leaves the hole open: only where the floor behind it may be walked on). With **`smash: 1`** a group at `'door:d9'` knocks three times and breaks that door out of its frame for good.
  When: the first at once; the others when all before are dead, or `left: 6` only so many are left, or `dt: 8` so many seconds after the one before, or `on: 'cond'` (any of them that is given).
  **By difficulty:** `left` and `dt` may be lists of three, Easy, Medium, Hard (`left: [0, 0, null], dt: [null, null, 10]`: on Hard ten seconds later, else only when nobody is left); so may a mini-boss's tier (`['ovl|arty', [0, 1, 2]]`, 0: does not come at all) and `gap` and `max` of a reactor's `rush`. A plain number of a rush is taken × `RAIDN.rK` / `rM`, a tier + `RAIDN.mbT` (never below 1), a mini-boss's health × `mbH`, his blows × `mbD`.
  The first group with 'spread' or places **stands there already** when the room is first seen; `as`: `'stand'`, `'look'`, `'patrol'` (up and down), `'wall'` (faces away: give degrees), `'eat'`; `pre: 1` on the groups after it: they stand there too. They notice whoever comes within 210 px in sight, or a hit.
  `a: 90` which way they look (degrees, 0 east, 90 south), `fix: 1` exactly so many (else × difficulty and number of players), `go: 'key'` or a function when it comes.
- Types 51 to 55 come through `HRRSP`: `{z: [[52, 5]], at: [[x, y, 180]]}` one line of five looking west; `{z: [[51, 8]], at: [[x, y]], o: {…}}` (o is handed on).
- `over: 'cond'` it is over when this is so, whoever is left (the mess hall: `on: 'enter:mess', over: 'enter:kitchen|enter:quarters'`). `wake: 0` starting it wakes nobody.
- `flag` set when cleared, `scrap` for everybody, `say` what the voice says then, `go` / `done` a key of the voice or a function `(R, e) => {}`. Cleared also means: the fallen get up, 5 / 3 / 2 hearts for everybody by difficulty (`heal`: another number), the doors open again.

**Reactors (H):** `r1: {o: 'cons-1', at: [x, y] (where one stands at the button), z: 'r1', n: 'REACTOR 1', t: 'START THE REACTOR', T: 75 or [60, 75, 90], need: 'cond', seal: […], rush: {mix: {0: 6, 1: 2, 2: 1}, gap: 1.1, max: 26, at: 'vents:v1,v2'}, half: {mb: [['jug', 2]], at: 'door:d9', smash: 1} or at: 'wall:x,y', **shut: ['s1', ['s2', .4], …]** (new: doors, best `rshut` with `by: 'none'`, that roll up one after another while it runs, or at that share of the bar; from then on the stream comes through them too), w: [groups with t: .25 (share of the bar)], alarm: ['corridor'] (more rooms where the lamps turn), flag: 'r1', go: 'r1go', mid: 'r1mid', done: 'r1done', scrap: 600, cp: [[x, y], … 4]}`. The bar fills only while somebody is in the room. Full: a wave of air fells the small ones, mini-bosses have to be beaten, then the doors open and it is a checkpoint. For your model: `raidReactor('r1')` → `{st: 'idle' | 'run' | 'on', k: 0 … 1, t}` (without a raid: on).

A fight that was going on when a life was lost begins again when somebody is in its room again. While the way out runs no fight, reactor or boss begins and nobody of the dead who hunt there is faster than the slowest survivor.
**Checkpoints (C):** `rec: {z: 'rec', at: [[x, y], …]}` reached when somebody steps in while nobody is fought. After a lost life: everybody back there; what was cleared stays cleared, what was running starts anew.
**Tasks (J):** `[{t: 'GET PAST THE GUARD ROOM', at: 'door:d1' | 'zone' | 'r1' | 'case or piece id' | [x, y], till: 'cond'}, …]` in order. The arrow leads to `at`. Strength (w0 to w1) and test mode go by this list: 12 to 25 tasks are good.
**Files (F):** the number of STORY.md, the piece; `need: 'cond'`. **Cases (V):** the piece, the gun, `e` the encounter that guards it (`on: 'case:armory'` for guards that come when the glass breaks; guards that stand about: `on: 'enter:armory'`, and the case waits until they are dead: `need: 'clear:armory'`). **Changed Dec 25:** the gun is in one's hands, and for good, the moment the glass breaks (the owner's words: yours for good once you hold it); the guard (`on: 'case:…'`) comes 1.5 s later, after a lost life when somebody is back in the room.
**Voice (S):** `{on, k: key of STORY.md, dt: seconds later, now: 1 before others}`. In code `raidSay('key')`, or your own line `raidSay(['one', 'two'])`.
**Anything (A):** `{on, dt, rep: 1, do}`; do: a function `R => {}` or words, one or a list: `'open:d1' 'shut:d1' 'lock:d1' 'unlock:d1' 'smash:d1' 'flag:x' 'say:key' 'see:zone' 'shake:.4' 'sound:name'`.
**Things to press (U):** `{at, r: 64, t: 'words', on: 'cond', do, rep: 1, id}`.
**Light.** Steel doors stop light: what falls through an open one is cut to its opening as it moves (nothing to do for you; lamps within reach of a door are enough). Zones whose `off` ends get their lamps one after another. `alarm: 1` on an encounter (or a list of rooms) and every running reactor: red lamps turn, the room's own light goes down to a third and a red one breathes in it.
**The line on the floor** to the task and the little map come by themselves (`raid-map.js`); the line follows the grid the dead walk by.
**Bosses (B):** `panic: {z: 'parade', on: 'enter:parade', seal: […], at: {…whatever the boss wants…}, flag: 'boss', scrap: 1500, done: 'boss1done'}`. The boss's module: `RAIDBOSS.panic = {go(R, b), upd(dt), again(), over(), hud(), view(), left(), talks(), dev(), devs()}`: go when everybody is in and the doors are shut (b.D is the entry, b.D.at yours), again after a lost life (then go comes anew when they are back), talks → 1 while he speaks (the loudspeaker waits), raidBossDone('panic') when he is beaten. Until he exists a big Juggernaut stands in.
**Keeping a run.** Saved at every checkpoint and every cleared room; a map's own state that has to survive: `save: R => ({…})` and `load: (R, own) => {}` in the plan. `wt: 2.5` seconds between the last condition and the end screen.
**The way out (X):** `{on: 'boss', way: [[x, y], …], open: […], shut: […], gates: [{d: 'e3', s: .3, T: 6}], fall: [{at: [x, y], r: 46, s: .2}], crumble: [{r: [x0, y0, x1, y1], s: .45}], run: {mix: {0: 5, 1: 4}, gap: 1.6, max: 16}, say: [[.2, 'esc1'], …], flag: 'out', done: 'last'}`. way: the line one runs along, its first point is where they start (and come back to after a lost life), its last one the exit. s: how far along the way (a share, or px when over 1). The clock: way ÷ the slowest survivor's speed × 1.45 / 1.30 / 1.20 + 10 s, fixed when it begins (T: other: a number, three, or `(speed, length, difficulty) => s`). open / shut: doors when it begins; gates: doors that begin to shut slowly when the first of them is at s, always reachable; fall: something comes down there, marked 1.1 s before; crumble: floor that breaks away once the last one is past s (a pit of lava from then on). Lava fills the real floor behind the way, up to 36 steps into open side rooms. r up to 34 (or `k: 'lamp'`): a lamp, 1 heart; bigger: a slab, 2 hearts, it stays as a heap where one can still pass. In `run`: `flee: .5` the share that runs along the way itself, past everybody.

## For code
`raidE()` the state or null · `raidFlag('x')`, `raidHas('x')` · `raidK('r1')` 0 … 1 · `raidOpen(id)`, `raidShut(id)`, `raidLock(id, 1)`, `raidDoor(id)` (`.k` 0 shut … 1 open), `raidDoorSmash(id, direction)` · `raidSee('zone')` · `raidZoneAt(x, y)` · `p.rz` the room player p is in · `raidSpawn({z: [[0, 4]], at: 'vents:v3', zone: 'hall', rz: 'hall', as: 'patrol'})` a group now (rz: the encounter it belongs to; as: they stand there and have noticed nobody) → the zombies · `raidHold(z, 'stand', a)` a zombie notices nobody until `raidWakeZ(z)` · `raidUse({x, y, r, t, f: p => {}, on: R => true})` something to press · `raidAlarmOn(x, y)` · `raidErr(what, e)` says something once in the console.
`raidDoors()` and all of this answer without a raid too (doors open, no zones).
The light on the walls: a wall shows the light of the ground behind it, and a room not seen has its lamps out. Give your map a `CMLWALL['builtin-…']` as the Mansion has one (`world/s2-mansion.js`), or walls beside dark rooms look too dark.

## Checking a plan
- `node tools/raid-check.js 27 [index.html]`: names, floor without a room, whether every task can be reached and the end comes; what stands in something; which lines are never said.
- `node tools/bots/raid.js 27 god 0 6 1`: a simulated player from the first door to the last (god: only whether it can be played; good, slow: with real lives; late: the escape with pauses). `BOTLOG=1` line by line, `BOTFROM=r2` from there, `BOTALL=1` also every dead end. Both through the queue. Dec 25, 09:00: Iron Throat won with every dead end in 13:54, Day Zero from door to door in 16:58, the way out by the slowest survivor with three stops of 2 s and 37 s to spare.
- `node tests/suites/raid.js`: the engine on its own small base, and both plans.

## What the engine sees to (Dec 25, 2026, the last round)
- A boss begins: whoever still stands about or hunts in other rooms is gone and nothing begins anywhere while he fights (`raidStandDown`); the rooms are filled again afterwards.
- A reactor is full: the wave knocks over everybody but mini-bosses, the Night Shift and the Riot Line (`raidBig`). While a mini-boss of the reactor lives, the rush comes `RAIDN.rBig` × slower.
- On small screens the loudspeaker waits while somebody thinks aloud.
- `BOTCONT=12 node tools/bots/raid.js 28 good 0 7 1 1 60`: the simulated player with real lives takes CONTINUE up to twelve times; it reads what a mini-boss winds up for, but it does not know the rules of the two bosses (they have bots of their own, `tools/bots/panic.js`, `quill.js`).
