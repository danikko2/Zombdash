# Main Street overhaul (the owner's brief, Dec 12 2026)

Working notes for the six-phase overhaul of the official Main Street map (`src/maps/mainst.json`, map 15). Branch `warehouse-25d` (the test build). Read this before touching the map again.

## Rules from the brief
- Map size stays 109×89 tiles. No business removed without the owner's OK. Fall festival theme stays. Balance, progression and crowd settings stay.
- Each phase is finished and tested before the next. Baseline: branch `mainst-overhaul-baseline` (commit 7a415eb); the generator always starts from that commit's map file.

## How it is built
`node tools/gen/mainst-overhaul.js` rebuilds `src/maps/mainst.json` from the baseline every time (never from its own output), then `node tools/map-normalise.js src/maps/mainst.json` and `node tools/check-map.js src/maps/mainst.json`. Each phase is a function in that script; later phases run after earlier ones. Hand edits to the map file would be lost on the next run: put changes in the script.

## Phase 1 layout (numbers in px, y down)
| Street | Was | Now |
|---|---|---|
| Elm St (east-west, north) | road 416–516 (2 lanes), sidewalks 24 | sidewalk 392–432, road 432–576 (4 lanes, like Main), sidewalk 576–616 |
| Main St | road 1212–1356 (4 lanes), sidewalks 36 | road unchanged, sidewalks 48 (1164–1212, 1356–1404) |
| Maple St (east-west, south) | road 2096–2196 (2 lanes), sidewalks 24 | sidewalk 2034–2074, road 2074–2218 (4 lanes), sidewalk 2218–2258 |
| Oak St (north-south) | road 1828–1940 (2 lanes), sidewalks 36 | road 1836–1932 (2 lanes), sidewalks 44 |

Where the room comes from (no building removed):
- Elm widens to the south only (the north houses sit at the map's top edge): the parking lots behind the Main Street shops give up about 90 px.
- The shop rows on Main move 12 px back from the road on each side.
- Maple widens both ways: 38 px off the lots north of it, and the south row (houses, church, cemetery, lots) moves 38 px south into the spare lawn before the tracks. The depot and the railroad stay.
- Edge houses: the two by Elm move 48 px south, the two by Maple 20 px north; the others stay.

Objects move by `dyOf(x, y)` (one offset per column and band; lots and lawns between fixed bands are squeezed, then the lots are laid out again by `lot()`).

## Progress
- [x] Baseline, audit.
- [x] Phase 1: layout and navigation (Dec 12), in the test build. Done by `phase1` (streets, band moves), `lots` (every lot laid out again: one row of 50×88 stalls and a wide aisle; 98 → 65 vehicles), `trees`, `open` (fences, gates, driveways, wrecks, meters), `townPark`.
  - Dead ends (`node tools/map-deadends.js 15`): 14 outdoor dead ends before, 4 small ones now (a nook by the crash on Main, a corner of the graveyard, the sandbags at the police station, a corner by City Hall).
  - Parking items from the brief: police gate clear (the van and the sign moved off it); cafe lot one column and a 128 px aisle; ways in from Maple behind City Hall and by the depot; PIZZA PICKUP and PATIENT PARKING signs beside the ways in; gas station: nothing parked across the mart's front, three stalls down its west side; the crash on Main and the SUV on Oak leave a clear lane.
  - Driveways: four of the six northern driveways run up the side of their houses; the other two lead into garages under the house, so they stay short.
  - Not done here (later phases): the City Hall plaza and its market stands (Phase 4), trees, poles and signs as proper 2.5D pieces (Phase 3).
  - For the owner to judge: the lots are half as full as before; the two edge houses by Elm now sit 70 px from their neighbours; the park's hedges along Maple are gone.
- [x] Phase 2: rendering (Dec 13), in the test build. Map work by `roofs`, `canopies`, `doorMats`; engine work in `world/perspective-models.js` (shared by the four converted maps, `pvNew()`).
  - Jitter, the cause (measured, not guessed): the shops had unseen roofs (`v:'none'`), so every shop interior was drawn all the time: about 290 cached pictures on screen. Each has to be painted again after 1000/height px of camera travel and only ~20 fit in a frame, so pictures ran up to 4 px behind the walls and then snapped; tree crowns and awnings jumped 9–13 px. The only correction was a sideways shear for thin upright pieces: nothing for walking north or south, for deep pieces, crowns or awnings.
  - Jitter, the fix: (1) real roofs hide the interiors (about 190 pictures on screen); (2) every out-of-date picture is drawn corrected for the camera's move in both directions (`pvCacheFix`), floating pieces moved whole (`pvpProfile`); (3) the repaint time a frame grows where there is room (`pvBudget`). Walking at 60 steps a second: repaints needed 20–26 → 1–8 a frame, pictures off by 1 px or more 8–50 → 1–8, frame time unchanged. What is left is 1 px lines on a few pieces.
  - Roofs: none unseen any more. 16 flat roofs with rooftop units, shingles on the two brick houses (the northern one included). They fade by `pvFade` exactly as the School's (40–180 px from the nearest player).
  - Canopies: gas station at 110 (its 96 px pillars end under it), bank drive-thru and ambulance bay at 72 on `ppost3` posts. Whole from afar, 20% (`ma`, `CANMA`) while a player or zombie is under them, so cars, pumps and people show beneath.
  - Awnings are overhead pieces (`M.ov`): drawn after people and cars, thinning to 30% over anyone under them. The bank's awning hung sideways off a window wall (the tall dark wedge in the lobby): `whWallFace` now counts door walls. The yellow crashed car sits under the BARBER awning; the window crash is as it was.
  - Doorways: a 16 px mat outside each door facing south, east or west (shops red, houses brown).
  - Known, for later phases: the Roxy marquee can be covered by the theater's flat roof from the north (Phase 4 mounts it properly); trees, poles, signs are still Phase 3.
  - For the owner to judge: the 20% ghost of a canopy overhead; rooftop units are placed by a seeded rule, not by hand.
- [x] Phase 3: proper 2.5D pieces (Dec 13), in the test build. The models are in `src/js/world/town-pieces.js` (Main Street only: `TWN`; the table `TWP` lists kind → builder); the map's part is `phase3` in the script (`trees3`, `signals`).
  - Audit (`TWP`, 44 kinds): every "standee" (a flat picture stood upright: 29 kinds) and the flat or picture-on-a-box town pieces now have a model built from parts: posts with thickness, plates, boxes, round parts, their own shadows. Signs keep their own picture's words on the plate.
  - Trees: the 73 street and yard trees (`stree` stacked octagons, `ytree` a circle over a box) are the School's forest oaks (`foak`), in a fall mix (`FALL`). Maples, oaks and the dead tree were already the leaning picture trees.
  - Power poles: a wooden pole, crossarm across its wires (from the power line path through its foot), insulators, a brace, some with a transformer; drawn over the roofs (they stand in front of the houses), never see-through. Wires run from insulator to insulator with a sag, in the view (`twOver`).
  - Signs: stop (turned to face their traffic), street, school crossing, gas price (a box), parking boards (raised over the cars, readable both sides), railroad crossings (striped post, crossbuck, lamps, a gate arm).
  - Signals: four mast-arm signals on the corners of Oak and Main, each arm over the far side of the junction for the traffic coming toward it; Main shows green, Oak red.
  - Banners: each hangs between the two poles beside it, 78–104 px up, readable from both sides, fading to 55% when someone is under it. Bunting hangs from the lamp posts' tops (55 px), in the view.
  - Furniture: bench, table, stool, pew, barber chair. Yard: trampoline, fire pit, patio umbrella, wheelbarrow, mailbox, flowers, porch railings (`twPorch`: every porch, a gap at the door). Festival: hay bales, pumpkin crates, market stalls (posts, a sloping striped canopy, a hanging sign), scarecrow. Also: gazebo, watchtower, bus shelter, hydrant, flagpole, graves and the angel.
  - Overhead pieces (`M.ov`, fade by `M.ovm`): signals, banners, stalls, gazebo, watchtower, bus shelter, poles.
  - Left for Phase 4: the Roxy marquee, shop interiors (counters, shelves, displays stay boxes with their picture), City Hall's plaza.
  - For the owner to judge: the fall colours on the trees; the forest oaks are plainer than the maples' pictures (they are what the School uses).
- [x] Phase 4: buildings (Dec 13), in the test build. Map work by `phase4` and `cityPlaza` in the script; the marquee and bookshelf models are in `town-pieces.js`.
  - Roxy: the marquee is a lit box mounted on the theater's wall over the entrance, 52 px up (people pass under it), its own title panel on the front, tie rods back to the wall, the ROXY sign standing on top (`twMarquee`). It thins to 35% when someone is under it. This also ends the Phase 2 note about the roof covering it.
  - Pizzeria: the order counter along the kitchen wall, two booths at the windows, a table for two (real table and chairs), the kitchen door left clear.
  - Diner: a back bar on the kitchen wall (worktop, cabinet, coffee machine), the counter with a service aisle behind it, six stools, the three window booths.
  - Bakery: bread racks and the coffee machine on the back wall, one service line (pastry case, then the till), two small tables at the window. Ten pieces out, eleven in, but in three clear zones.
  - Bookstore: eight shelves, seven of them against the back, west and east walls, one island; the till by the door; the reading corner kept. The bookshelf is now a case standing on its own footprint (`twShelf`; the old piece stood 34 px north of its point).
  - City Hall: the four food stands in front of it are gone (the park keeps its two); the fountain sits in the middle of the plaza, clear of the steps; two more benches, two planters, bunting between the plaza's lamps; hay, pumpkins, jack-o'-lanterns, scarecrow and flags stay.
  - Audit of the rest (gas mart, urgent care, hardware, barber, ice cream, police, cafe, firehouse, bank, flowers, post office, church): looked at with the roofs lifted; layouts read correctly and nothing stood in a wall, so they are unchanged apart from the Phase 3 models.
  - For the owner to judge: whether any of the four removed stands should come back somewhere else; the pizzeria now seats ten.
- [x] Phase 5: the Mayor's cruiser and the map's navigation (Dec 13), in the test build. Code: `src/js/bosses/cruiser-drive.js` (`crDrive`, numbers in `CRUZ`); map part: `phase5` in the script.
  - What was wrong (measured): the cruiser rode the road graph like a rail (`tkDrive`, shared with the Ice Cream Man's truck and the Fire Chief's engine): always on the centre line, turning on the spot, through anything on the road. In a minute of chase it spent up to 718 of 3750 steps inside a wreck or a post.
  - Now: a 16 px grid over the roads, each as wide as the road painted under it (`crGrid`), marks every collision box grown by half the car's width; a route over the free cells (`crPath`, A*) that prefers the middle of the road and going on over turning round; steering toward a point a little ahead with a turning circle of 60 px, slower into sharp turns; its own 96×42 box tested against the map every step (`crHit`). Turning round is a planned three-point turn (`crTurnPlan`, up to four legs, each leg tested), backing and filling where a road is too narrow for one. If it has still not moved for 2.5 s it is set on the nearest free road (`crFree`, counted).
  - Kept as it was: where it heads (the road nearest the player, on to the next crossing after a pass, round again), its speeds (165 / 205 / 255), running people over (`tkTouch`), the pistol bursts, the Mayor on the roof, phase 2. Other vehicle bosses and other maps keep `tkDrive`.
  - Measured over twelve one-minute chases (player on each street, at the junction, on the plaza, in a lot): 0 steps inside anything, 0 times set free, 0 to 12 stops short of something; it first reaches the player as soon as before; it covers about 15% less ground in a minute (8.5k to 10.3k px against 10.2k to 12.3k), which is the price of real turns.
  - Under the banners, signal arms, wires and bunting: nothing overhead blocks it, and it is drawn under them.
  - Map (`phase5`): five wrecks moved so a lane with room stays open past each (Oak's SUV along the east kerb, the crash by City Hall nose to nose in the north lanes, the vans and sedan on Elm and Maple by a kerb). The suite checks every road, step by step.
  - Collision and navigation after all the layout changes: the gazebo, trampolines and watchtower block where their Phase 3 models stand (per-prop `shape`); the festival corner moved off the mouth of the alley between City Hall and the flower shop, so that alley is a way through. `map-deadends`: 3 small pockets left, each open 64 to 112 px wide (14 dead ends before the overhaul). Campaign waves in the suite: 287 of 287 zombies reached the player, none slow.
  - For the owner to judge: the moving cruiser is still drawn as the flat top-down car (the parked police cars are 3D models); it can be given the 3D model if wanted.
- [x] Phase 6: QA (Dec 13), in the test build, with three things the owner added: the cruiser as a 3D car, a turning speed setting, and every prop and structure in real 2.5D.
- [x] Phase 7 (Dec 13, the owner's request): the park corner. West half of Hometown Park a parking lot joined to City Hall's and to the garage's driveway; east half a small open park; a sidewalk through the alley behind the corner shop. `phase7()`, numbers in `PC`.
  - The cruiser is drawn as the 3D police car (`crDraw3`: the parked cars' model, built once and painted where the cruiser is, with the flashing light bar and the officer leaning out); its wreck too. Off the 2.5D view it is the flat car as before.
  - Game Balance → Speed → "the Mayor's cruiser": Turning speed (`CRUZ.ts`, 0.5 to 3, 1 by default): how fast it takes corners and three-point turns.
  - Props: the eleven kinds that were their picture stacked upward (altar, column, drinking fountain, hospital bed, fridge, pantry, lockers, teacher's desk, tire stack, trophy case, vending machine), the open grave, and the ones that were a top view on a box or the wrong shape for a box (booth, bunk, planter bed, cafe table, canoe, merry-go-round, steeple, locomotive, boxcars, gas pumps, doghouse, jack-o'-lanterns, propane cage, log pile, bathtub, jersey barrier, trash can, piano, theater seats, dumpster, newspaper box, water cooler, flower stand, sacks, soil bags, two gravestones) are real models: `TWP` now lists 86 kinds. Eight tall pieces moved back against the wall behind them (`phase6`, `BACK`).
  - Structures: picket, chain-link and iron fences, the hedge and the sandbag lines stand up (`twFenceAdd`, `TWF`; 17 runs), as the wood fences already did.
  - What is still not a built model, on purpose: ground cover (floors, rugs, decals, the flower patch, the pond, the tracks); the two ceiling light kinds (they have no picture, only light); the trees (the School's leaning tree pictures, as asked in Phase 3); and about forty boxy pieces of furniture and appliances that are boxes carrying their own picture's top on top and front on the front (counters, fridges, cabinets, desks, shelves) with Dave's House's furniture models (beds, sofas, chairs, toilets). The suite checks that no prop on the map is flat or stacked.
  - QA results:
    - Tests: all suites pass (see the report); the Main Street suite has 93 checks, among them campaign waves 1–4 and 19 (287 of 287 zombies reached the player), wave 20 and the Mayor, Free Play, split screen, low memory and the Workshop copy.
    - Jitter, walking on Elm, pictures a pixel or more out of place per frame: 151 / 86 / 13 / 56 (north / east / south / west) before the overhaul, 6 / 6 / 1 / 5 now.
    - A crowd (wave 18 at Oak and Main, 39 zombies on screen, headless Chrome): 52 ms a frame before, 43 ms now.
    - The cruiser: 0 steps inside anything and never set free in twelve one-minute chases.
    - Dead ends: 14 before, 3 small pockets now, each open 64 to 112 px wide.
    - Kept: the map is 109 × 89 tiles; all 14 shop fronts, the Roxy, City Hall, the police and fire stations, the church, the depot and the park are there; other maps' protected fingerprints are unchanged; saves and old map files are untouched (the map file is the same format).
  - Remaining, for the owner: see the report's list.
