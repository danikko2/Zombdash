# Bringing a flat map to the 2.5D view

How Section 2 (five maps) was done in one pass on Dec 22, 2026, written down so that the next maps go the same way. The first five maps (Dave's House, School, Warehouse, Hometown Market, Main Street) are the quality benchmark. Tools named here are in `docs/TOOLS.md`; the file format is in `docs/map-format.md` ("The 2.5D view").

## The owner's bar
- Everything that stands is a real model: no flat pictures, and no flat picture given height.
- Nobody (players, zombies, bosses) walks through or into anything; who stands behind something is hidden by it.
- Hanging things hang straight down; lamps shine from their own lens.
- No dead ends, no spot zombies can't reach, no unnecessary obstacles added.
- Nothing is deleted without asking: move it, fix it, or propose it.
- Each pass goes on a short branch and the private test build; it is merged after the owner's OK.

## The order of work
1. **Take stock.** `node tools/kind-sheet.js OUT.png --map N`: every kind of piece, and which are still flat. `node tools/room-shots.js OUT --map N --sweep`: the whole map as it is now ("before"). `docs/MAP-CHANGES.md` and the map's suite: what must stay.
2. **Switch it on.** `"perspective": true` in the map file, then `node tools/gen/feet-collision.js src/maps/x.json` (collision at the feet). Add the map's id to the per-map lists (one place: a `world/section<N>.js` like `world/section2.js`: `PVNEW`, `PVTIGHT`, `PVYARD`, `WHMAPS`, `TWN`, `STN`, `PVWLONG`). At once every kind the first maps have as a model is a model here too.
3. **The numbers to beat.** `node tools/map-audit.js --map N --out before.txt` (10 minutes).
4. **What several maps need** first (walls of one material, trees, graves…), in the section's shared module. Then each map's own module, `world/s2-<map>.js`: `s2Own('<map>', {kind: [builder, d, base]})` for models and their solid feet, `s2Veh` for vehicles, `PVWMAT` / `PVWPM` for walls, `TPLTM` for where a lamp's light falls. Nothing in these touches another map.
5. **Models, biggest and most seen first.** Look at each with `node tools/model-view.js OUT.png --map N kind … --bright --person`: at the top, the middle and the bottom of the screen, left and right. A model that looks like a plain box is not done: give it the details of its flat picture.
6. **Buildings:** a `roof` feature over every building (it also makes the walls inside indoor walls), walls of their real material inside and out, windows, doors (`sdoor`), rooms furnished with backs to walls.
7. **Lights and effects** were placed for flat pictures: move them to the model's flame, lamp or chimney (`tpLit`, `TPLTM`, `vlBind` for vehicles).
8. **The map file** only through a script that can run again (`tools/gen/section2-<map>.js` with `tools/lib/map-edit.js`), then `map-normalise`, `check-map`, a line in `docs/MAP-CHANGES.md`.
9. **Movement:** `feet-audit`, `walk-map` (dead ends, `--tour`, `--zombies`, `--safe`), bosses and big zombies beside the big pieces and in the doorways (`tools/scene-shots.js`).
10. **Look at the whole map again, screen by screen**, at least twice, dark maps also bright. Then the checks once more, the map's suite, `section2`, `protect-maps` (only this map may be listed), the full run.

## Things that went wrong before
Flat pictures given height; tall things lower than a person; lights and signs in stalls, on roads, in walls; smoke or blinkers with nothing under them; furniture with its back to nothing; things in walls, in each other, in doorways; walls seen through walls; parked cars leaning into each other; long sun shadows indoors; rooms glowing through roofs; doors that lead nowhere; pockets with one way in; gaps too narrow for a big zombie.

## What Section 2 taught (Dec 22, 2026)
- **The camera stops at the map's edge.** What stands within about 130 px of the north edge loses its top, and near a side edge, on a wide window, a building's side wall leans over whoever is beside it. Move the piece (the Graveyard's bell tower), widen the map (the Forest, for the cabin's chimney), or let the wall fade. Look at 1920 px wide too, not only 1280.
- **Flat marks vanish under models.** Cobwebs, glows, writing, moonlight and floor text were placed for the flat view: go through the decals and effects one by one. A decal less than about 55 px north of a wall is hidden by it.
- **What was drawn standing should stand,** also when it was made of decals (the Mansion's dancing skeletons).
- **Light lies on the ground.** Standing walls show the light of what is behind them and roofs catch the yard's lamps: `CMLWALL`, `s2RoofNight`.
- **A piece that touches the wall south of it shows on that wall's outside:** half a pixel or more between them (`place-audit`, `touch`).
- **An unseen roof (`v: none`) makes a place indoors,** also for mini-bosses, which then wait outside: over an open-air place add a `noceil` box.
- **Solid feet change what stops shots:** check with `tools/solid-diff.js`.
- **Effects belong to their piece:** one blinker, siren or fire per vehicle, at its own lamps; doubled ones look like one that is too strong.
- **Bosses move too:** a boss that jumps or slides goes over what is there at its real height (Officer Ray, `HWSL`).
- **One global scope:** two functions with the same name in different modules, and the later one silently wins. Give each map's module its own prefix (`hw`, `gyd`, `mn`, `fo`, `bi`).
- **Headless scripts:** `start()` loads another map if this one is locked: set `mapOK = () => true` and check `HS.CM`.
- **A copy made in the Workshop has another id,** so it doesn't get a map's own pieces (true of Section 1's maps too). Editing the official map itself is fine.

## What Section 3 taught (Dec 22, 2026)
- **Look at the whole map in one picture first** (`node tools/map-picture.js`): a grid, bare corners and jumbled corners show at once. A layout that has to change is planned as a map before any model is made (`tools/map-plan.js`, `tools/lib/city-gen.js`).
- **Room is measured, not guessed:** `tools/narrow-ways.js` lists gaps too tight for a big zombie or a crowd; Main Street is the yardstick. `tools/road-audit.js` drives the truck bosses' ways: a road needs 160 px with cars parked on it, and gaps to turn round in.
- **Anything solid over about 44 px high stops shots.** `so: 1` in a base lets them pass: only for low things and open frames. A piece that hangs has the base `{bs: [], s: 1}`.
- **Late-drawn things** (benches, glows, lamps, signs) can show on a closed roof: walk round every building from outside.
- **Riders in an elevator** are see-through half of the time while nobody can hurt them, and the car's front hides them: keep `inv` at .58 or more and let the front fade (`pvElevFade`).
- **Pictures cost memory.** A phone's browser stops at about 380 MB of canvases. Hand every picture a module keeps to `pvMemReg`, and make it no larger than what it shows.
- **A wrapper passes every argument on** (`(a, b, ...r) => f0(a, b, ...r)`): one that dropped one broke another map's module.
- **Names clash only when the branches meet:** `node tools/lib/dup-names.js` (also in the `dev-tools` suite) lists functions defined twice. Do a trial merge of all branches early and run the game on it.
- **A lamp's light is not its glow:** a glow drawn late shines through walls unless something hides it (`zgShown`).
- **Six agents at once** can use up the account's five-hour allowance. They go on from their last commit, so commit often.

## What Section 4 taught (Dec 23, 2026)
- **A new map starts as a plan picture and a list of places,** then ground and streets, then buildings with a script that writes the whole file (`tools/gen/section4-<map>.js`), then models. Five maps took five agents about five hours that way.
- **Big rock is layers, not triangles.** Large flat facets look unfinished beside pixel ground: use beds of stone with lit ledges, joints and the ground's grain (`glkBeds`, `dsrStrata`).
- **Two grounds never meet in a straight tile edge.** Sand and gravel wander into each other; asphalt and paving get a kerb or a crumbled rim (`lvground`, `jncpatch`, `glkground`).
- **A night map is lit first.** A zombie has to show from 300 px away on every street without a flashlight, on a phone too: strong lamps, light from doors and signs, night 0.5 rather than 0.6. Floors with a pattern stay calmer than the zombies on them.
- **Big zombies jam in slots of 20 to 90 px** between a big piece and the map's edge or a fence: flush, or 90 px clear.
- **Tall lattice is dear.** Masts and towers that hide people strut by strut doubled the frame cost with a horde; as an open frame they cost half (`glkOver`). Round things painted from their own rows are cheaper too (`jncRows`).
- **Signs on the ground need big letters:** one short line. A board that leans back reads from above (`cgpLean`).
- **Words, pieces and jokes:** each map got invented names only, no real brands or railroads; the Old West has no gallows.
- **Card pictures** of maps with big letters on roofs: `node tools/map-picture.js --thumbs 20 --step 96,96` (the default step cuts letters up).

## What Section 5 taught (Dec 23, 2026)
- **Water lies lower than the ground:** a negative height in the same view, a wall down to it, its picture a little bigger than its outline. What floats needs its depth as its own lowest height (`M.h0`), or it slides against the quay.
- **A place one can get shut in is tested by shutting it:** the port's suite closes all ways aboard but one, one after the other, and puts a crowd at twelve spots of the deck. That found a bow with a single way in that the eye had passed.
- **Narrow ways, asked for the whole map:** `node tools/narrow-ways.js 21 --goals "x,y x,y …"` with places on the ship, the docks, the lanes and the corners found ten gaps more than with the rooms alone (between a crane's wheels and the water, a truck and a crane, a bench and a wall). Close them (under 16 px) or make them 56 px and more. The port's suite keeps the check, 1620 ways to 56 places.
- **Check that a barrier blocks:** a path with a `coll` still needs its `fl`; the rocks did not stop anybody until the feet audit was read closely.
- **A map file's words are cut** (24 characters in an option, < and > taken out): read a sign and a name in the picture, not in the script.
- **High blocks to the south, low ones to the north** in every stack of boxes, so nobody is lost behind them.

## Sizes
A person is about 80 units tall, a wall 100, a doorway's lintel starts at 80. Chair seat 14, table 24 to 30, counter 30, bookshelf 64, street lamps 112 to 136, a semi's trailer 90. At the middle of the screen 100 units are about 53 px, at the top about 90, at the bottom about 10.

## Several maps at once
One agent per map works well when each has its own worktree and branch, its own module, map script and suite, and the shared engine and docs stay with one coordinator. Two CPU cores are enough for five if every browser picture waits for a free slot. Section 2 took five agents about four hours. Have them commit often and keep a list of what is done: a restart of the session stops them, and they go on from their last commit. A trial merge half way shows clashes early; there were none, because no two agents shared a file. The brief for an agent is this page plus what is on its map.
