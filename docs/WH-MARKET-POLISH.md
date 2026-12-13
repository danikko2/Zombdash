# Warehouse and Hometown Market polish pass

The owner's brief of Dec 13, 2026 ("Zombdash — Warehouse and Hometown Market Polish Pass"). Branch `warehouse-25d`, test build artifact MF4eQzoLdPgYjgMNi6jgSL. Nothing is on `main` or the public artifact until the owner says so.

- **Restore point:** branch `polish-wh-market-baseline` (commit `d19e438`): both maps and the code as they were before the pass.
- **Order:** the Warehouse first, complete and tested; then Hometown Market.
- **Rules kept:** map sizes and layouts stay; bosses, waves, weapons and crowd settings untouched; no other map changes (the protected fingerprints of every other map are unchanged); no flat picture stood up as a fake 3D piece.

## Map 1: the Warehouse (done)

Map changes: `tools/gen/warehouse-polish.js` (rebuilds the map from the baseline; run it again after changing its tables). Code: `src/js/world/dock-pieces.js` and small hooks listed below. Tests: `tests/suites/warehouse.js` ("the polish pass" block).

| # | The brief | What was done |
|---|---|---|
| 1 | Docks D1–D6 | Six dock doors in the west wall (new wall styles `dock` and `dockshut`; D5, the empty dock, is shut). The five trailers are turned to back onto their doors and stand against the wall (D1 moved 13 px south to clear the building's corner, D4 3 px south to clear the forklift door). A trailer at a dock is a new model: no rear doors in the way (the leaves are swung back along its sides), a plank floor, lined walls, pallets of cartons in three rows, darker toward the front. From inside the building it shows through the open door, and the first 104 px of its roof lifts as a player inside comes within 450 → 330 px of the door, so the cargo is seen from above. Round every door: a dock seal (foam side and head pads), rubber bumpers, a signal light, the door's number. The trailers stay solid; the dock doors are walls, so nothing about the robot's room or the zombies' paths changes. The in-belt runs out through D2's door (its old wall slot is gone). |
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

## Map 2: Hometown Market (next)

Plan (the brief's six phases): rendering stability; interior assets (the shelving comparison A/B waits for the owner's pick: no map-wide replacement before it); exterior; docks and vehicles to the Warehouse's standard; stockroom and office; the asset audit. Progress is logged here as it is done.
