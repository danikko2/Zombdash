# Warehouse and Hometown Market polish pass

The owner's brief of Dec 13, 2026 ("Zombdash — Warehouse and Hometown Market Polish Pass"). Branch `warehouse-25d`, test build artifact MF4eQzoLdPgYjgMNi6jgSL. Nothing is on `main` or the public artifact until the owner says so.

- **Restore point:** branch `polish-wh-market-baseline` (commit `d19e438`): both maps and the code as they were before the pass.
- **Order:** the Warehouse first, complete and tested; then Hometown Market.
- **Rules kept:** map sizes and layouts stay; bosses, waves, weapons and crowd settings untouched; no other map changes (the protected fingerprints of every other map are unchanged); no flat picture stood up as a fake 3D piece.

## Map 1: the Warehouse (done)

Map changes: `tools/gen/warehouse-polish.js` (rebuilds the map from the baseline; run it again after changing its tables). Code: `src/js/world/dock-pieces.js` and small hooks listed below. Tests: `tests/suites/warehouse.js` ("the polish pass" block).

| # | The brief | What was done |
|---|---|---|
| 1 | Docks D1–D6 | Six dock doors in the west wall (new wall styles `dock` and `dockshut`; D5, the empty dock, is shut). The five trailers are turned to back onto their doors and stand against the wall (D1 moved 13 px south to clear the building's corner, D4 3 px south to clear the forklift door). A trailer at a dock is a new model: no rear doors in the way (the leaves are swung back along its sides), a plank floor, lined walls, pallets of cartons in three rows, darker toward the front. From inside the building the cargo shows through the open doors. (At first the first 104 px of its roof lifted for a player inside near the door; the owner wanted the roof solid, Dec 13: it stays on.) Round every door: a dock seal (foam side and head pads), rubber bumpers, a signal light, the door's number. The trailers stay solid; the dock doors are walls, so nothing about the robot's room or the zombies' paths changes. The in-belt runs out through D2's door (its old wall slot is gone). |
| 2 | Lanes | Nine loose props moved out of the marked lanes, the dock apron and the car park's aisle (table `MOVE`). The burning barrel stands east of the blue container north of the building (1498, 632), its flame, light and smoke with it. |
| 3 | Yard trucks | Two terminal tractors (`yardtruck`, white and yellow) nose-in in two marked spaces (Y1, Y2) just east of the grass by the guard shack. A real model: short frame, duals behind, the fifth wheel on its lift boom with its slot and guide ramps, chequer-plate deck, air lines, one-man cab on the left with glass all round, engine cover, exhaust stack, flat front with headlights in the bumper, steps, grab rails, mirrors, beacon. |
| 4 | Containers | The green and yellow containers north-east of the building stood 8 px apart; now 46 px. |
| 5 | Lights | The ten lamp posts are fourteen commercial lot lights (`lotlight` two heads, `lotlight4` four): a concrete footing, a 150 px steel pole, flat box heads. They stand on the grass by the gate, the north verge, the corners of the car park and the dock yard, the lot's perimeter; none in a lane, an aisle or the dock apron. Each head lights a 210–215 px pool on a dark map. **The Warehouse itself has no time of day set (it is a daytime map), so the pools only show if it is made dusk or night: the owner's call.** |
| 6 | Washrooms | Cause: the stalls stood against the south wall, inside the 58 px that wall's lean covers, so their partitions crossed its top edge on the screen. They now stand against the north wall (toilets facing south, partitions 52 px), the doors moved to the rooms' outer ends (36 px each) to make room. Both washrooms the same. |
| 7 | Roof | The roof feature is a flat roof now (`v: flat`, `rs: seam`: standing-seam metal, a new look of the flat roof) with 12 skylights, 6 exhaust fans, 2 air handlers, 2 condensers, vents, a hatch and a duct. It fades with the same rule as the School's: whole from 180 px away, gone at 40 px and inside. |
| 8 | Verification | See below. |

### Checks run
- `tests/suites/warehouse.js`: 0 fails (the old checks, with the moved pieces allowed for, and 22 new ones for the seven items above); `encounter.js` (the robot): 0 fails. Full suite: all 71 suites passed (1019 s).
- `node tools/check-map.js src/maps/warehouse.json`: only the standing "No crafting bench" warning.
- Protected maps: only `builtin-warehouse` changed; accepted.
- Looked at in a headless browser from inside, outside, each side and far off: the docks, the trailers' insides, the yard trucks, the containers, each kind of light, the washrooms, the roof fading in five steps, a night copy of the map for the light pools.
- Frame time on three walks (headless Chrome, software drawing, no zombies; mean ms a frame, before → after, runs taken in turn): inside along the docks 21.3 → 21.6; outside round the dock yard and the north side 18.7 → 20.5 (the roof is drawn there now); the car park and the north lot 16.9 → 17.5. First try it was 23 inside: a clip for each of the dock wall's fifteen pieces made the trailers slow to paint, and every cached picture was sized for a thing 110 px tall; both fixed (see the engine changes).

### Engine changes (all without effect on other maps)
- `perspective-models.js`: `pvWallHull(w, pr, h0, h1)`; in `pvAfter` an open dock door hides only its sill and head; pieces behind a dock wall are rubbed out of their picture in one go (a clip per wall piece was slow); `sbb` takes a height (a model's `tall`, `h0`); `pvOverDraw` asks a model's `ovf` how solid it is.
- `perspective-vehicles.js`: a face's `cn`/`cp` (drawn only from one side of a plane).
- `perspective-yard.js`: a kit model knows its highest point (`zt`).
- `perspective.js`: `PVTIGHT` (the Warehouse and the Market: each cached picture as tall as its piece, not 110 px); dock walls get a concrete cap.
- `perspective-flatroof.js`: `rs: 'seam'`.
- `warehouse-pieces.js`: `whTrailer` split into `whTrTex` and `whTrUnder` (the same drawing).

### Not done / to decide
- The Warehouse is a daytime map. Dusk or night would show the new light pools; say if it should change.
- Hand play-testing on a real machine, and co-op, were not done here (no display, no second player).

## Map 2: Hometown Market (done, but for the shelving pick)

Map changes: `tools/gen/market-polish.js` (rebuilds the map from the baseline). Code: `src/js/world/store-pieces.js` and the engine rules below. Tests: `tests/suites/market.js` ("the polish pass" block).

| Phase | The brief | What was done |
|---|---|---|
| 1 | Jitter | Cause found: the hanging signs were flat pictures drawn at a fixed place on the screen while everything under them leans with the camera, so they slid against the shelves; and every fixture was a top view on a box. Both are real models now, which lean and are corrected like the rest. The cached pictures' error while walking is as before (mean 0.5 px, 1.1 px at worst). |
| 1 | Wall fading | On the Market a wall inside fades by how near the player is to what it hides (`PVWNEAR`, `pvNearAl`: fully see-through within 105 px north of it, solid from 190; off its ends from 70 to 150), not for every wall within 420 px south of them. What stands behind a fading wall shows through it in six steps with the wall, not at full strength from the first step; people behind it show once it is two thirds faded. Doorways show what is behind them (a trailer through a dock door, the stockroom through a staff door). |
| 2 | Hanging signs | 14 department signs and 5 aisle markers: a rail under the ceiling, two drop rods, the board hanging straight down (the owner's call; it leaned back 42° at first), 56 px clear under it. Overhead models: people walk under them, they fade for anyone under one, and they go with the roof when the store is seen from outside (`ur`). The two EMPLOYEES ONLY signs sit on their doors' lintels (they stood on the floor in the doorways: their wall there is a door, which the mounting code skipped); the exit signs over those doors moved to the stockroom's side. |
| 2 | Shelving | Design A, the owner's pick from an A/B comparison: a 60 px block with its shelves and products painted on its sides, the footprint and aisles as before. Four kinds of product (boxes, cans, bottles and jars, bags), a kind to each side of a gondola, so neighbouring sections differ; the pharmacy's shelves carry boxes and bottles, the wine shelves bottles. (Design B, built in 3D, and the test switches that showed them were taken out.) |
| 2 | Coolers | The five dairy coolers and the three meat cases stood 33–45 px off the north wall, the wine room's two coolers 45 px off theirs: all against their walls now. The island freezers and the deli and bakery cases (a staff aisle behind them) stay where they were. |
| 2 | Doorways | Nothing solid stood in a doorway; what blocked the staff doors was their own signs (above). Checked every doorway: a clear 34 px each side. |
| 2 | Checkouts | Each lane: a belt counter with a scanner, the cashier's screen on a post and till, a card reader, a bagging stand with a rack of bags, a mat, the numbered lane light on a pole. The six flat grey boxes drawn on the floor beside the lanes are gone. Self-checkouts: bagging stand, scanner cabinet, tilted screen, card reader, light. |
| 2 | Pumpkins | The bins are crates with separate round pumpkins in them (Main Street's model). |
| 3 | Trees | 41 street trees are forest oaks, as on the School and Main Street, some in fall colours. |
| 3 | Entrance signs | The two ENTER boards stood in the middle of the driveways; they are small signs on two posts beside them now (`entrysign`). |
| 3 | Bench | The bench is the real one (seat, back, legs). |
| 3 | Roof | A flat commercial roof (parapet, two air handlers, two condensers, three fans, a hatch, two vents). Whole from 180 px away, gone inside. |
| 4 | Docks | Docks 1 and 3 are dock doors with their trailers backed right onto them, open inside with cargo, dock seals, as the Warehouse's. Docks 2 and 4 stay wide open roll-up doors: they are the ways into the stockroom. The tractor is coupled to its trailer (the trailer's front over its fifth wheel). |
| 4 | Trailers | Tires over bodies: on these two maps a trailer's wheels and frame are drawn in a layer under its body. Missing sections: a doorway cut everything behind it out of the picture, top to floor; now only its lintel does. |
| 4 | The semi | Rebuilt (frame, tanks, fifth wheel, sleeper cab, hood, grille, bumper, stacks, mirrors, fairing) in layers. The "grey shape": the game cut people behind a model by one box as tall as its tallest part, so anyone in front of the hood vanished behind an invisible 73 px box. People are cut by each of a model's boxes now (`BX`), on both maps. |
| 4 | Rear yard | The dumpsters, pallets, barrels and a box stack stood inside the strip the back wall's lean covers, so they showed through the wall whenever it went see-through. Moved out into the yard, 100 px clear (the most a wall's lean covers, with the wall at the top of the screen), and the dock cones with them: nearer, their tops showed over the wall as if on it. The floodlights along the back wall (and over the dock doors) are `wlampyd`, whose light falls out in the yard: lit at the wall, the pool was painted on the wall's face seen from inside. |
| 4 | Boarded door | New wall style `boards`: posts, a lintel and four slanted boards with gaps. The real ground and anyone behind show in the gaps (people are cut only where a board, a post or the lintel is). Still solid. |
| 5 | Forklift | Built in layers (wheels, body, seat, guard posts, guard, mast, forks) so no part shows through another. |
| 5 | Office wall | The nearness rule above; the desk, chair and plant moved to the north half of the office (they stood under the wall's lean). |
| 5 | Desk | The teacher's-desk model (top, drawers, legs) and a wooden chair. |
| 6 | Audit | Every prop kind on the map is a model built from its parts, except: the shelving (waiting), ceiling lights (light sources with no fixture drawn), a scrap of paper on the ground. |

Also moved out from under a south wall's lean: the washroom stalls (against the north wall, doors at the outer ends, as the Warehouse) and the wine room's till.

### Checks run
- `tests/suites/market.js`: 0 fails, with 24 new checks. Full suite: all 71 suites passed (1022 s; again after the owner's notes, 1059 s). (`mainst.js` used the Market as its "map without the town models"; it uses the School now.)
- `node tools/check-map.js src/maps/market.json`: only the standing "No crafting bench" warning.
- Protected maps: only `builtin-market` and `builtin-warehouse` changed; accepted.
- Looked at in a headless browser: every department, each fixture close up, the docks from inside and outside, the semi with the player at six spots in front of it, the office from four distances, the boarded door from both sides, the roof from the lot.
- Frame time (headless Chrome, software drawing, no zombies): a walk through the store at 60 a second 17.0 → 17.5 ms; with the limit off, in the aisles, 12.9 → 14.4 ms (the roof's own light layer and 19 sign pictures). Shelving: A 11.5 ms, as now 12.9, B 13.9.

### Decided (owner, Dec 13)
- Shelving: design A, with four kinds of product. Docks 2 and 4 stay open. Signs hang straight down. Washroom changes kept. Trailer roofs stay on. No merge until all four maps (School, Warehouse, Market, Main Street) are polished.

### To decide
- Docks 2 and 4 stay roll-up doors because they are how zombies and players reach the stockroom from the yard. Shut them and the stockroom has only the two staff doors.
- The washroom doors moved to the rooms' outer ends, as in the Warehouse.

### Not done
- Hand play-testing on a real machine and co-op.
- The ATM, the safe, the service desk and its cabinet still stand against the front wall, under its lean; they show when the player is near (the wall fades).

### Engine changes for both maps (per-map switches; no other map draws differently)
- `PVTIGHT` (Warehouse, Market): pictures sized to the piece; a doorway hides only what is behind its lintel; people cut part by part; what shows through a fading wall shows by degrees.
- `PVWNEAR` (Market): walls fade by nearness.
- `world/store-pieces.js`: the Market's models (`STKP`), wall style `boards`, `stCab`, `stForklift`. Town models (`TWN`) stand on the Market too.
