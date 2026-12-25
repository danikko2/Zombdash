# Zombdash code map

> **Workbench & Blueprints is the main game (since Nov 22, 2026):** shops are workbenches on the map, money is Scrap, there is a break between waves, and guns are unlocked as blueprints bought with Zombie Pts (see "Workbench & Blueprints" below). It was tried first on the `blueprints` branch with a save of its own (`localStorage.zombdash_bp`, custom maps in `zombdash-bp-maps`); `core/boot.js` moves that save into the main one (`deadyard`) once, keeping the replaced save as `deadyard_pre_bp`, and `world/map-store.js` (`cmBpMig`) copies those maps into `zombdash-maps` once. The game from before is kept on the `classic` branch as **Zombdash Classic**: offline only, with its own save (`zombdash_classic`, started from a copy of the main save), checkpoint `zdc_cp` and map database `zombdash-classic-maps`.

The game ships as **one self-contained file**, `index.html` (what GitHub Pages serves, what the Claude artifact shows, and what a future desktop/Steam build will wrap). That file is **generated**: the real source lives in `src/` and `tools/build.js` joins it back together.

> **Don't edit `index.html` by hand.** Edit the files in `src/`, then build. On GitHub, editing a file in `src/` is enough: the *Build index.html* action rebuilds and commits `index.html` for you.

## Folders

| Path | What it is |
|---|---|
| `src/index.html` | The page shell (head, canvas, menu layer). `{{CSS}}`, `{{EARLY}}` and `{{GAME}}` mark where the build puts the styles and code. |
| `src/css/game.css` | All the styles for menus and the HUD. |
| `src/js/early-error-screen.js` | Tiny script that shows a "Startup error" box if the game fails to load. |
| `src/js/modules.txt` | **Load order** of the game modules. |
| `src/js/**` | The game, split into 302 modules (listed below). The Map Workshop is in `src/js/editor/`, the custom map format, loader and building kit in `src/js/world/`. |
| `src/maps/` | Map files that ship with the game, embedded by the build with `{{json:maps/<file>}}`: `suburb.json`, `warehouse.json`, `graveyard.json`, `school.json`, `highway.json`, `mansion.json`, `market.json`, `mainst.json`, `foundry.json`, `forest.json` and `downtown.json` are the Suburb, the Warehouse, the Graveyard, the School, Deadway Highway, the Haunted Mansion, Hometown Market, Main Street and the Black Iron Foundry (maps 0, 1, 2, 3, 8, 9, 14, 15 and 16, built-in maps made from files, see "Built-in maps from map files"); `samples/town-block.zombdash-map.json` is the Workshop's sample map. |
| `src/assets/sprites/` | `zombies.png` (zombie atlas, plus the Chicken Gun's rubber chicken and the bolts of the Crossbow, Blastbow and Firebow: `ZS.chicken`, `ZS.bolt`, `ZS.bbolt`, `ZS.fbolt`, the Life Saver's heart, `ZS.heart`, the Bubble Cannon's bubble, `ZS.bubble`, and the Fire Hose's flame, `ZS.flame`) and `survivors.png` (player atlas, with every gun in each survivor's hand, plus Ken's MIG welding gun, `PS[17].mig`, which only his boss holds, and Buck's football in his hand, `PS[18].ball`, his boss minigun carried hanging at his side, `PS[18].mini`, and that gun on its own, `PS[18].minid`; Dr. Watts's boss poses (`PS[19].pad`, `clr`, `clr2`, `can`, `hand`, `rem`), his thrown canister (`cnp`), his hand-drawn Zombie-Slayer frames (`PS[19].sl`, the same frames in the same order; `skinImg` copies them in), and the Life Support 3000: its chassis, powered and damaged with two tread frames each (`lsm`, `lsd`), an arm (`lsa`, `lsad`, turned on its shoulder), Watts in the cockpit (`wcp`: grin, angry, dazed) and the glass over him (`lsg`); and the Headlamp: its store icon and its lamp lit and dark, `XS.hl`, with where it sits on every survivor's head in each walk and idle frame, `HLA`). Frame positions are in `ZS` / `PS` / `XS` / `HLA` in `render/sprites.js`. New frames go below the old ones so nothing moves. |
| `src/assets/thumbs/map-NN.jpg` | Map preview pictures; `NN` is the map's number in `MP`. |
| `src/assets/sounds/` | Recorded reload sounds and the lobby music (everything else is synthesized in `audio/sound.js`). |
| `src/assets/logo/zombdash.webp` | The Zombdash logo on black (`intro/logo.js`). |
| `tools/build.js` | The build (Node, no packages needed). |
| `tools/catalog.js`, `tools/lib/headless.js` | The asset catalog (`docs/ASSETS.md`; `node tools/catalog.js word` searches it) and the shared headless loader that runs the built game in Node for tools and new test suites. Every tool is listed in `docs/TOOLS.md`. |
| `tools/check-map.js` | The map checker: `node tools/check-map.js map.json` reports errors, missing assets and other problems in map files (see `docs/map-format.md`). |
| `tests/run.js`, `tests/suites/` | Automated tests that load the real game in Node with a fake browser. `tests/fixtures/suburb-walls.json`, `warehouse-walls.json` and `school-walls.json` are the old maps' collision, start, spawns and no-spawn box, which `tests/suites/suburb.js`, `warehouse.js` and `school.js` check the converted maps against; `tests/suites/market.js` checks Hometown Market (redesigned, so no old-collision fixture). |
| `docs/` | `NOTES.md` (current state and next tasks), `TOOLS.md` (tool registry), `ASSETS.md` (generated catalog), `LICENSES.md` (asset sources), this file, the map editor plan (`map-editor-plan.md`), the map file format (`map-format.md`) and the Supabase setup SQL for online accounts. |

## Build and test

```
node tools/build.js          # src/ → index.html
node tools/build.js --check  # fails if index.html is out of date with src/
node tests/run.js            # every test suite (60, about 8 minutes)
node tests/run.js spawn ammo # only suites whose name contains a word
```
(`npm run build`, `npm run check` and `npm test` do the same.)

## How the modules fit together

* Every module is a plain script; the build joins them **in the order of `modules.txt`** into one `<script>`. They all share one global scope, exactly like before the split.
* Order only matters for code that runs **while the page loads** (top-level `const`/`let` values, wrappers such as `devBox=function(){…}`, and anything called at the top level). Functions can call any other function once the game is running.
* To add a module: create the file and add its path to `modules.txt` after everything it needs during loading. The build refuses to run if a `.js` file isn't listed, or is listed twice.
* Lines starting with `//#` at the very top of a module are notes for people; the build leaves them out.
* Pictures and sounds are written as `data:image/png;base64,{{asset:sprites/zombies.png}}`; the build swaps in the file from `src/assets/`. To change a sprite sheet, replace the PNG.
* JSON files from `src/` are embedded with `{{json:maps/samples/town-block.zombdash-map.json}}` (the build writes the file's JSON there, with `</` escaped); that is how map files ship with the game.
* The split was done so that the built `index.html` is **byte-for-byte identical** to the single file it came from, so nothing in the game changed.

## Where to change things

| To change… | Look at |
|---|---|
| A boss, a finale or an ending for a map | `stgReg({…})` in the boss's own module, `STGI[map]` for its words, a line in `tests/suites/stages.js`; `game/stages.js` calls it from every place that used to need its own hook |
| The order of the campaign's maps | `CORD`, `SFIN`, `LPIN`, `DYNMB.levels` in `config/modes.js` and `campaign/sections.js`; the places on the campaign map are `CLM` in `campaign/map-screens.js` |
| A kind of ground only one map uses | write its map's id into `LFLMO` (`world/s5-beach.js`), so it is painted only there and no other map changes or pays for it |
| What | Where |
| Figures carved in stone or wood (tool) | `world/carve.js` |
| Temple: ground, gorge, moat, river, falls, hooks (`RUIMK`, `RUILOW`, `RUITK`, `RUIAIR`, `RUIDW`, `RUIDA`, `RUIWA`, `RUILT`, `RUISH`, `RUIZN`, `RUIUSE`, `RUIDRY`) | `world/s5-ruins.js` |
| Pillars, the statues of the man, the giant, the one with a face | `world/s5-ruins-2.js` |
| Rope bridges, hollow tree, stones; rising from the water; what E does on this map | `world/s5-ruins-3.js` |
| The glow, its warning, light map, mist, moonlight, single sounds | `world/s5-ruins-4.js` |
| The temple: walls, stepped roofs, halls, mirrors, wall pictures, altar | `world/s5-ruins-5.js` |
| The sleeper, the colossus, hands, votive figures, the giant's cup | `world/s5-ruins-6.js` |
| Terraces, gates, broken walls, leaning stones; moon and stars in the water | `world/s5-ruins-7.js` |
| Dig camp and ticket hut | `world/s5-ruins-8.js` |
| Out of the leaves, ambience, bats, Game Balance tab | `world/s5-ruins-9.js` |
| module | what |
| Doug's fight | numbers `bosses/doug-numbers.js` (DUGE; rows of Game Balance: DUGBAL) · what she does `doug-moves.js` (DUGMV, its marks DUGMKS, which move when DUGRT) · arena, driving, hits, crew, drawing `doug.js` · her looks `doug-machine.js` · arrival, end, words (DUGLN), screen, test mode `doug-scene.js` · sounds, tunes `doug-show.js` · survivor 32 `doug-survivor.js` |
| Cinder Crown: when the lake rises, how fast, what it costs; stones, burning dead, ash and gusts | GAME BALANCE → Cinder Crown (`CDRE`, `CDRW`, `CDRS`); layout `tools/gen/section5-volcano.js`; checks `tests/suites/volcano.js` |
| Ground at several heights | `world/levels.js`, `levels-2.js` |
| What | Where |
| Clawdera's numbers | `bosses/clawdera-numbers.js` (`CLWE`), Game Balance > Clawdera |
| how she looks, her joints | `bosses/clawdera-draw.js` (`clwBones`, `clwRas`), parts: `tools/gen/bosses/clawdera.js` |
| her renderer, colours, materials | `bosses/clawdera-ras.js` |
| how she moves, where a hit counts, the picture's frame, see-through | `bosses/clawdera.js` |
| one of her attacks | `bosses/clawdera-moves.js`: `CLWK.name = {can, b, u, g, o}` |
| arrival, claws coming off, a life lost, the end, the island in the waves before, the eye | `bosses/clawdera-scene.js` |
| her sounds, tunes, bars, words | `bosses/clawdera-show.js` |
| A raid's rooms, doors, who comes, tasks | the map's plan `raid/plan-*.js`; numbers for all: `raid/raid-numbers.js` |
| What the loudspeaker says, the files | `raid/raid-voice.js` `RAIDLN`; `raid/raid-files.js` `RAIDFL`, how a paper looks: `raid/raid-cards.js` `RAIDCD` |
| A door that moves, a new kind of one | `world/raid-doors.js` `RAIDDK`, `raidDoorKind` |
| Iron Throat: the rooms, doors and windows; what stands in them; who fights where, tasks, checkpoints, the voice; steam, trays, water under current, the lift | `tools/gen/throat-layout.js`; `tools/gen/throat-rooms.js`; `raid/plan-throat.js`; GAME BALANCE → Iron Throat (`IRTN` in `world/s5-throat-7.js`); checks `tests/suites/throat.js`, `tools/raid-check.js 27` |
| Change | where |
| Day Zero: rooms, doors, glass, belts, ice, light, floors, walls | `world/s5-dayzero.js` (plan table first) |
| … its library pieces, main laboratory, cells, tanks | `world/s5-dayzero-2.js` |
| … model of Pearly Gates, film, mail room, archive | `world/s5-dayzero-3.js` |
| … its tick, who is in the cells | `world/s5-dayzero-4.js` |
| … pits, reactor | `world/s5-dayzero-5.js` |
| … cold store, Cold Case, quarantine, first patient | `world/s5-dayzero-6.js` |
| … ward, office, staff room, lobby, signs, posters, coloured lines | `world/s5-dayzero-7.js` |
| … disinfection, trail, workshop, source, clean room, pumps, fire | `world/s5-dayzero-8.js` |
| … who is where, tasks, voice, May, the reactor's end, the way out | `raid/plan-dayzero.js` |
| `zombies/horror-numbers.js` | `HRRN` (all numbers), `HRRSP` (how they are put on a map), what the five share: ways to a place (`hrrField`, `hrrWay`), a step (`hrrStep`), hits (`hrrHit`, `hrrThrow`), the hook into `garZ`. |
| `zombies/night-shift.js` (`z.ns`, hearing | `nshHear`), `riot-line.js` (`z.ri_`, `RIOL`), `paramedic.js` (`z.md`, `MDCD`), `mimic.js` + `mimic-draw.js` (`z.mi`), `ghost-soldier.js` (`z.gd`; at its end the shared `hurt` and `pKill` wrappers). |
| `zombies/horror-draw.js` | sheets, figures, layers, bodies, shadows, what shows over the light. `zombies/horror-free.js`: Free Play on the two maps, alarm clock. `zombies/horror-balance.js`: the tab in Game Balance. |
| How they look → `tools/gen/zombies/horror-figures/*.js`, then the generator; the Stranger | `mimic-draw.js`. |
| The four guns of the secret base (charge, line, mace, catching, breath, ice, chains, arc, heat, burst) | `ARSN` in `weapons/secret.js`, all in GAME BALANCE → Secret guns; damage, seconds a round lasts, price: `WP`; magazine, reload, ammunition: `weapons/ammo-and-inventory.js` |
| How bodies fall from them, how they throw mini-bosses off balance | `ARSZI` in `weapons/secret-3.js` (put into `ZLIMP`), `MBG.stg` rail, mace, cold, arc (`weapons/secret-late.js`) |
| Where they are found, one line on each | `ARSW` in `weapons/secret.js` |
| Flat roofs, canopies, rooftop units; roof eave height, open roofs | `world/perspective-flatroof.js` (`pvFlatRoof`, `pvFlatModel`, `pvFlatDraw`, `pvFlatTex`), `pvRoof` / `pvFade` / `pvBake` in `world/perspective.js`; lights under roofs `cmLtRoofs` in `world/kit-lighting.js` |
| Who is drawn in front of whom by height; a tall piece's top over people; parked cars, walls and trees in the right order | `world/depth-order.js`; heights and heads of street furniture `world/tall-pieces.js`; checks `tools/depth-audit.js` |
| Section 2's maps in the 2.5D view: a piece, a wall's look, what is solid at its foot, where a lamp's light falls | `world/s2-<map>.js` (one map), `world/section2.js` (several); checks `tests/suites/section2.js`; how it was done `docs/CONVERT-25D.md` |
| Section 3's maps (Zombville) in the 2.5D view, the hospital's roof and garage | `world/s3-<map>.js`, `world/section3.js`; checks `tests/suites/section3.js` |
| Section 4's maps (the Countryside) in the 2.5D view, Steve's hangar | `world/s4-<map>.js`, `world/section4.js`, `world/kit-desert.js`, `world/kit-woods.js`; checks `tests/suites/section4.js` and one suite per map |
| The campaign: which map is in which section, in what order, what opens when, what stays open for old accounts; how hard a map counts | `SEC`, `SLATE`, `SEVER`, `SFIN` in `campaign/sections.js`; `CORD` (order), `LHALF` / `LORD` (difficulty steps) in `campaign/modes.js`; places on the campaign map `CWR`, little pictures `CLM` in `campaign/map-screens.js`; checks `tests/suites/campaign-sections.js`, `custom-campaign.js`, the end of `george.js`; before a merge `node tools/old-saves.js OLD.html` (does it close anything for old accounts?) |
| Port Mortem and the Island's new maps in the 2.5D view | `world/s5-<map>.js`, `world/section5.js`; checks `tests/suites/section5.js` and one suite per map |
| Landfall: wading speeds, the rumble, ash, smoke, glow, animals; how long the arrival stands; the layout; the volcano's pieces that wait for the volcano map | GAME BALANCE → Landfall (`LFLC`, `LFLAR`, `LFLE` in `world/s5-beach*.js`); `LFLAV.s` in `world/s5-beach-8.js`; `tools/gen/section5-beach.js`; `world/s5-volcano.js`; checks `tests/suites/beach.js` |
| Jones Farm: the corn (who gets through it, how fast, how far shots go, how far one sees in it, wind, shaking, eyes) | `JNFC` in `bosses/jones-numbers.js`, all in GAME BALANCE → Farmer Jones; where it grows: paths `jnfcorn`, `jnfmown`, `jnfclear` in `tools/gen/section1-farm.js`; how it looks `world/s1-farm-2.js` (`jnfPlant`, `JNFCOL`), what it does `-3`; checks `tests/suites/farm.js` |
| Farmer Jones and Betsy (speed, turning, charge, jam, stall, chaff, bales, shotgun, ramming, the dead and ammunition during the fight, moods, how big the farm looks on a phone) | `JNFE` in `bosses/jones-numbers.js` (health `SVS[30]`); what he says `JNFLN` in `bosses/jones.js`; what gives way to her `JNFHAY`, `JNFLOW` in `bosses/jones-machine.js`; checks `tests/suites/jones-boss.js`, `tools/film.js tools/film/jones.js` |
| George and his sea monster (every attack's warning, speed, reach, damage, gaps; when its mood changes; the scene's speed; the zombies and ammo in the ring; the way to the boat) | `GEC` in `bosses/george-numbers.js` (health and first speed `SVS[29]`), what comes after what `GEOR` in `bosses/george.js`; all in GAME BALANCE → George & Gill; which containers fall where `PRTRG` in `world/s5-port-4.js`; checks `tests/suites/george.js`, `tools/film.js tools/film/george.js` |
| The ocean fight with Gill (every attack's warning, reach, damage; how he swims; over the side; the boat's speed and turning; who may shoot at the wheel; the swimming dead; crates; the view) | `SEAC` in `bosses/sea-numbers.js`, all in GAME BALANCE → Gill at sea; what comes after what `SEAQ`, one attack each `SEAK`, which ones one answers at the wheel `SEAWH_`, the warning `seaWarn` in `bosses/sea-fight.js`; its words `SEAWT` in `bosses/sea-show.js`; he vanishes and falls across her `bosses/sea-deep.js`; what drifts on the sea `SEAFLK` in `bosses/sea-float.js`; somebody in the water `bosses/sea-over.js`; what is said `SEALN`, the run of it `seaTick` in `bosses/sea-scene.js`; the boat's shape `seaHw`, `SEASP`, furniture `seaPieces`, where feet can go `SEABX`, `SEARIM` in `bosses/sea-boat.js`; the sea's colours `SEAPL` in `bosses/sea-water.js`; his figure `seaGillMake` in `bosses/sea-gill.js` and `tools/gen/bosses/gill-sea.js`; checks `tests/suites/sea.js`, `tools/film.js tools/film/sea.js` |
| The last battle with Kirk (his four bars, every attack's warning, reach, damage and how many in a row; what stuns him; hearts and ammunition; when he comes; the Scrap at the start; the camera) | `KRKE` in `bosses/kirk-numbers.js`, all in GAME BALANCE → Kirk, the last battle; what comes after what `KRKR` in `bosses/kirk-fight.js`; the moves `KRKA` in `bosses/kirk-moves.js`; what he and the survivors say `KRKLN`, `FNLTH`, `FNLRT` in `bosses/kirk-scene.js`; measured with `tools/bots/kirk.js`; checks `tests/suites/final-fight.js` |
| What breaks on a map, how houses fall, things picked up and thrown | `world/wreck.js`; which pieces never break: `WRKMAP[map id]` (Pearly Gates: `world/s5-gates-7.js`); `WRKN` how much it takes |
| How the ice cream truck and the fire engine drive and look | `bosses/truck-drive.js` (`TRKD`), `bosses/truck-models.js`; checks `tests/suites/truck-bosses.js`, `tools/road-audit.js` |
| A 3D model for a prop on one map only | `PVVPM[map id][kind] = {m, d}` (`world/perspective-vehicles.js`); on every `feetCollision` map `tpSet` (`world/tall-pieces.js`) |
| The School's grounds pieces (portico pillar, play structure, seesaw, soccer goal, pavilion post, sand border) | `world/school-grounds.js`; layout `tools/gen/school-expand.js` |
| Open doors in doorways, their look and swing | `world/doors.js` (wall styles `sdoor`, `sdoor2`; `sdDoorItem`, `sdDoorDraw`), drawn through `pvFrench` in `world/perspective-models.js` |
| 3D furniture and fixtures (vending machines, desks, signs, clocks, lamps, generator, bike rack, rocks…) | `world/school-pieces.js` (`spReg` and the builders) |
| The Hospital's 3D pieces (furniture, equipment, wall fixtures, hanging lights and signs, tents) | `world/hospital-pieces.js` (`hpReg` part lists) |
| Posters and boards on walls in 2.5D | `pvpBoard`, `spPoster` in `world/school-pieces.js`; the area `board` in `world/kit-school.js` (options `marks`, `pic`) |
| A sound that loops where a prop stands | `audio/ambient.js` (`AMBS`, `amb` on the prop) |
| An official map (props, collision, spawns, lighting…) | Publish it from the Workshop with `node tools/dev.js` (`docs/MAP-PUBLISHING.md`). Read `docs/MAP-CHANGES.md` first. |
| Bullets breaking props (breakable props) | `prHit`, `prBreak`, `prSt` in `props/registry.js`; the bullet loop in `game/update.js`; the boxes' `.po` in `cmObjBoxes` (`world/map-schema.js`) |
| A prop's picture or settings, without code | Prop Studio (`docs/PROP-STUDIO.md`): official ones in `src/props/`, edits of built-in ones in `src/props/overrides/`. Read `docs/ASSET-CHANGES.md` first. |
| Keep developer code out of public builds | Mark the module `@dev` in `src/js/modules.txt`, guard its uses with `typeof`, and run `node tools/release-check.js` |
| Weapon damage, fire rate, spread, store price | `WP` in `data/tables.js` |
| Survivors: health, speed, starting gun, unlock price | `CH` in `data/tables.js` |
| Zombie / wave boss health, speed, size, cash per kill | `ZT` in `data/tables.js` |
| A weapon changed from the Weapon Editor (numbers, exact picture, grip points, hold, recoil) | `WPED` in the generated `data/weapon-edits.js`, laid over the tables by `weapons/weapon-custom.js` (`wxPut`, `wxLook`, `wxArt`). Check it before editing a weapon's table row or art: an entry there wins |
| Which weapon numbers the Weapon Editor can change, their ranges and explanations | `WXF` in `weapons/weapon-custom.js` |
| Magazine sizes, ammo types (max, per purchase, price, pickup size) | `MAG`, `AMI` in `weapons/ammo-and-inventory.js` |
| Fire and reload sounds of each gun | `FSN`, `RLS` in `weapons/ammo-and-inventory.js` |
| Crossbow bolts (speed, life) and the Chicken Gun (rockets per chicken; how many chickens are out at once, how many zombies each eats, the health that counts as two, their speed) | `WP` (`bv`, `bl`, `apr`) in `data/tables.js`, `CKG` in `weapons/chickens.js` |
| Blastbow (blast damage to the zombie it sticks in and around it, blast radius, fuse), Death Row (damage range, most zombies in a chain, jump distance, reach) and Firebow (burn time, fire damage per second) | `WP` (`bx`, `bs`, `br`, `bf`; `d`, `dx`, `zn`, `zj`, `zr`; `bt`, `bd`) in `data/tables.js`, explained at the top of `weapons/bows-and-lightning.js` |
| Life Saver (health a heart heals, rockets per heart, heart speed, wall bounces, how long a heart flies) | `WP` (`hl`, `apr`, `lv`, `lb`, `ll`) in `data/tables.js`; its 3 s reload is `RLT` in `weapons/ammo-and-inventory.js` |
| Bubble Cannon (damage of each pop, bubbles a shot, rockets per shot, splash radius, float time, bubble speed) | `WP` (`d`, `bn0`, `bn1`, `apr`, `br`, `bt`, `bv`) in `data/tables.js`; magazine and reload are `MAG` / `RLT` in `weapons/ammo-and-inventory.js` |
| Fire Hose (damage a second in the flame, reach, half-width, afterburn seconds and damage, seconds of flame per round, rounds of flame per rocket) | `WP` (`d`, `fr`, `fw`, `fb0`, `fb1`, `fbd`, `r`, `rpu`) in `data/tables.js`; magazine (100 rounds) and reload are `MAG` / `RLT`; rounds per rocket and the spare rounds kept in `p.amx` are `RPU`, `amTake`, `amGive` in `weapons/ammo-and-inventory.js` |
| Extras slots and the Headlamp (store price, how far its light goes, brightness, beam width, how it fades going out) | `EXG.slots` and `EXI` (`cost`, `r`, `i`, `w`, `fd`) in `extras/extras.js`; the fade is drawn by `cmLtOne` in `world/kit-lighting.js` (lights with `fd`); GAME BALANCE has them on the Extras tab |
| What each zombie / boss drops and how often | `DROPT`, `DROPG` in `game/drop-table.js` |
| Zombie tiers, special/ranged caps, new-type schedule, campaign sections | `ZC`, `ZCFG` in `zombies/spawn-system.js` |
| Exploder, Healer, Rotwood tuning | `ZX`, `ZH`, `ZR` in `zombies/spawn-system.js` |
| How many zombies per wave (formula and per-map %) | `ZWN`, `ZMAPM` in `zombies/wave-size.js` |
| Dynamic Spawning V2 (test mode): wave kinds and templates, mixed introduction waves, types a wave, combat roles, threat costs, map overrides | `DYN`, `DYNZ`, `DYNLV` in `zombies/dynamic-waves.js` (Game Balance → Dynamic spawning) |
| Dynamic Spawning V2: the wave-10 boss (top tier, scaled to the expected gun per campaign level / free play boss wave, fight-length and damage curves) and each gun's measured damage a second | `DYNB`, `DYNGUN` in `zombies/dynamic-waves.js`; measure guns with `tools/gun-dps.js` |
| Which mini-boss each campaign level introduces under V2 (classes, levels, weights, fixed levels, elite eligibility), the unlock records | `DYNMB` in `miniboss/schedule.js` (Game Balance → Boss introductions); records in `S.ac.mbu` |
| Elites in regular campaign waves under V2: chance by wave, stages, gaps, arrival timing, warning, kill pay | `DYNEL` in `miniboss/elites.js`; each archetype's elite numbers per tier in `DYNMB.arch[a].el` (Game Balance → Elites) |
| Free play under V2 (which archetypes, its elite chances, health caps) and co-op scaling per team size | `DYNFP`, `DYNCO` in `miniboss/freeplay.js` (Game Balance → Free play & co-op) |
| Zombies alive at once (one player; added per extra split-screen player; split-screen most) | `ZLIM` (`ZCAP`, `ZCAPn`) in `multiplayer/helpers.js` (Game Balance → Caps) |
| A wave's pacing: seconds between spawns (start, faster per wave, fastest), health growth per wave and every 5 waves, speed growth every 5 waves and its limit | `ZPACE` (`zSpGap`, `zHpK`, `zSpK`) in `zombies/wave-size.js` (Game Balance → Zombie count → Pacing) |
| Where zombies appear (the walking-distance band from the player, the share that crawl out of the ground, how close a crawl-out may come, crawl-out seconds; or Classic spawning) | `ZSPN` in `zombies/spawn-near.js` (Game Balance → Spawning) |
| Zombies getting unstuck (seconds between progress checks, how little progress counts as caught, side-step length, seconds before a caught zombie is lifted onto an open square) | `ZUN` in `zombies/unstuck.js` (Game Balance → Spawning) |
| How zombies move in a crowd: soft collision on the feet (footprint sizes per type, push speed, the player's footprint), separation strength, flanking (on/off, % of walkers, distance, how far round, commitment), movement prediction | `ZCR` in `zombies/crowd.js` (Game Balance → Crowd); V2: distributed targeting, individual prediction, reaction delays, the crowd targeting overlay; V3: congestion-aware movement and its overlay; V3.1: smooth dispersal steering, dispersal speed, wandering (`zombies/crowd-natural.js`); crowd presets (`BALPRE`) |
| Mini-bosses: the switch, which tier comes when, player and Hard scaling, stagger per gun | `MBG` in `miniboss/defs.js` (Game Balance → Mini-bosses) |
| A mini-boss's numbers, abilities, behaviour rules, weak points and encounter | its definition, e.g. `miniboss/juggernaut.js` (Game Balance → Mini-bosses); the format: `docs/BOSS-FORMAT.md` |
| A mini-boss's sheet art: which animation an ability plays, frame timing, size, a tier's colouring, the atlas | `MBART`, `MBARTG` in `miniboss/art.js` (Game Balance → Mini-bosses → Sheet art); the atlas from `tools/gen/bosses/make.js` and its config `tools/gen/bosses/ID.json` |
| What a mini-boss ability does (melee, shockwave, guard, buff, reposition, throw, hazard), or a new kind | `MBAB` in `miniboss/abilities.js` (telegraph: `MBKD` in `miniboss/draw.js`) |
| A condition a behaviour rule can test | `MBCOND` in `miniboss/rules.js` |
| What a boss definition may contain, its limits, the checker | `MBF`, `mbCheck` in `miniboss/format.js`, then `node tools/boss-format.js` |
| Survivor boss health and speed | `SVS` in `bosses/survivors.js` |
| A character that sparks instead of bleeding (the Robot); how many sparks, their colours | `mech:1` on its `CH` entry (`data/tables.js`); `MECHS` in `bosses/survivors.js` |
| A boss living on his map before his wave (the Warehouse robot): where he stands, what he does, his introduction's steps and timings, the room, the panel he breaks, his lines when beaten; belt speed, box feed, walk and run speed | `ENC` (per map id) and `ENCC` in `bosses/encounters.js`; the room's glass from `tools/gen/warehouse-enclosure.js` |
| Ken's lightning (reach, bolt speed, gap between zaps, the overcharged gap, the warning crackle) | `SVS[17]` (`br`, `bv`, `cd`, `c3`, `ch`) in `bosses/survivors.js`, explained at the top of `bosses/ken.js`; all in GAME BALANCE → Speed |
| Buck's charge and minigun (charge speed and length, ghost teammates, the crouch before the snap, the break between plays; the minigun's fire rate, burst length, turn speed, bullet speed) | `SVS[18]` (`cv`, `cl`, `gn`, `cw`, `ca`; `mr`, `mt`, `mtr`, `mv`, `ml`, `ms`) in `bosses/survivors.js`, explained at the top of `bosses/quarterback.js`; all but `ml` and `ms` in GAME BALANCE → Speed |
| Dr. Watts's fight (each attack's warning, count, gap, speed, radius, damage and cooldown; phase speeds and thresholds; the blackouts and their 5–8 s limits; the transformation and the machine; his Easy / Normal / Hard table; Medical Expertise) | `WTC` in `bosses/watts.js` (health and phase 1 speed: `SVS[19]`); all in GAME BALANCE → Dr. Watts |
| Bill's dodge rolls and cover (the chance a roll comes off, the wait after a miss, the cooldown, the roll's length and time, how far ahead and how close a bullet must come; how often he looks for a corner, how far from you it may be, how long he ducks and peeks, how many peeks; the jog over from the garage; seconds between his taunts) and the Boss hideout's garage doors (seconds to roll up, his walk out) | `BLC` in `bosses/bill.js`, `HDC` in `world/hideout.js`; all in GAME BALANCE → Speed & reach |
| Easy / Normal / Hard multipliers | `core/difficulty.js` |
| Map list and names | `MP` in `world/map-list-and-pathfinding.js`; descriptions `MPD` in `ui/map-and-survivor-select.js` |
| Zombie pathfinding | `flow()` / `bfs()` / `bfsCore()` in `world/map-list-and-pathfinding.js`: walking-distance maps (`fd`, or `p.fd` per player in split screen) refreshed about 7 times a second. `world/pathfinding-worker.js` (`PFW`, `pfAsk`) works them out on a background thread; until it answers, or if a page can't start one, `flow()` does it itself, one split-screen player per call. A player squeezed into a gap the path grid counts as wall: the walk starts from the open squares round them. |
| The Suburb's, the Warehouse's, the Graveyard's, the School's, Deadway Highway's, the Haunted Mansion's, Hometown Market's, Main Street's, the Black Iron Foundry's, the Enchanted Forest's, Downtown Zombville's, Zombville Stadium's, the City Park's, Urban Outskirts', the Campground's, the Old West's, the Military Base's, Lost Vegas's, Last Stop Junction's, Port Mortem's or Zombville General's layout (and its roof) | `src/maps/suburb.json`, `src/maps/warehouse.json`, `src/maps/graveyard.json`, `src/maps/school.json`, `src/maps/highway.json`, `src/maps/mansion.json`, `src/maps/market.json`, `src/maps/mainst.json`, `src/maps/foundry.json`, `src/maps/forest.json`, `src/maps/downtown.json`, `src/maps/stadium.json`, `src/maps/park.json`, `src/maps/urban.json`, `src/maps/camp.json`, `src/maps/oldwest.json`, `src/maps/base.json`, `src/maps/vegas.json`, `src/maps/junction.json`, `src/maps/port.json`, `src/maps/hospital.json` and `src/maps/hospital-roof.json` (a map file: edit a copy in the Workshop, export it, and replace the file; check it with `tools/check-map.js` and `tests/suites/suburb.js`) |
| Campaign sections and map order | `SEC` in `campaign/sections.js`, `CORD` in `campaign/modes.js` |
| Which survivor holds out on each map (the wave-20 boss) | `UNM` / `MUN` in `progress/survivor-unlocks.js` (a map left out has no survivor yet: clearing wave 20 wins it) |
| Which survivor bosses custom campaign maps may use | `CCBOSS` / `CCNOT` in `campaign/custom-campaign.js` |
| Skill tree | `SKB` in `ui/core-ui.js` |
| Online accounts / leaderboards | `online/supabase.js` and `docs/supabase-setup.sql` |
| Test code and its switches | `dev/test-code.js`, `dev/test-switches.js`, `dev/balance-editor.js` |
| The in-game Balance presets window (L) | `dev/balance-nav.js` | GAME BALANCE navigation: search, folding sections, changed-only lists |
| `dev/balance-views.js` | GAME BALANCE: tabs inside the giant tabs (per archetype, tier picks), grouped big sections, My settings (favourites, recent) |
| `dev/balance-bar.js` | Quick settings bar: starred Game Balance settings along the bottom of a run, the game held while a slider is open |
| `dev/balance-presets.js` |
| Where feet stop at props, cars, fences and walls (maps with `feetCollision`); which kinds are solid there; who is hidden behind what | `CMFT`, `CMFTB`, `CMFTA`, `cmFtMove`, `ftFront` in `world/feet-collision.js`; `pvHideParts` (`world/perspective-models.js`), `pvActClipV2` (`world/perspective.js`) |
| Terrain types for custom maps (add one with `cmAddTer`) | `CMTER` in `world/map-schema.js` |
| Blood / burn overlays, wall styles for custom maps | `CMOVL`, `CMWALL` in `world/map-schema.js` |
| Carpet colours, farm soil, road markings | `CMCARPET`, `cmAddOvl(...)` in `world/terrain-more.js` |
| House props (kitchen, living room, bedroom, bathroom, garage) and their colour choices | `maps/props/home-props.js` (`PCAB`, `PFAB`, `PAPP`, `PMET`, `PTIL`, `PBRK`) |
| Forest and farm props, leaf / grass colours | `maps/props/forest-props.js` (`PLEAF`, `PGRS`, `PBARK`) |
| Names and categories in the editor's prop browser | `EDPN` (props), `EDVN` (vehicles), `EDCAT` in `editor/assets.js` |
| Building kit pieces: decals, areas, paths, effects (add one with `cmAddDec` / `cmAddArea` / `cmAddPath` / `cmAddFx`) | `world/kit-decals.js`, `kit-areas.js`, `kit-paths.js`, `kit-effects.js` |
| Special features (no-spawn, building interior, store, City Hall roof, road graph) and what the game does with them | `CMFEAT` in `world/kit-core.js`, `cmFeatHS` in `world/custom-maps.js` |
| Wall styles incl. windows, doorways, glass, bars | `world/kit-walls.js` (added to `CMWALL`) |
| Kit terrains (lawns, forest floor, pavers, floors, deep water…) | `CMTK` in `world/terrain-kit.js` |
| Kit props (signs with text, portraits, wrecks, office / school / bath rows…) | `maps/props/kit-props.js` |
| Openings the editor's Opening tool offers, room wall styles | `EDOPEN`, `EDROOMW` in `editor/kit-tools.js` |
| Starter prefabs | `CMPFS` in `editor/prefab-starter.js` |
| Blood colours, more blood, dead zombies (their zombie kinds), body parts, the blood trail path | `PDBLOOD` in `world/kit-decals.js`; `world/kit-gore.js` (`CMDZ`, `PDSKIN`, `PDSHIRT`, `PDPANTS`) |
| Time of day: the looks, which props give light | `CMLT`, `CMLP` in `world/kit-lighting.js` |
| Workshop sample maps | `CMSAMPLES` in `editor/samples.js` (files in `src/maps/samples/`) |

Values changed in the in-game **GAME BALANCE** menu only live on that device; use its *Copy changes as a list* button and ask Claude to make them permanent in these files.

## Custom maps (the Map Workshop)

**CREATE** on the main menu opens the Map Workshop (`editor/workshop.js`): your maps with thumbnails, search, new, edit, play, rename, duplicate, export, import and delete. The editor itself (`editor/editor.js`) is for mouse and keyboard; maps made with it play everywhere, split screen included.

* **Maps are data.** A custom map is a JSON file (format below). `cmRead` checks and loads one, `cmWrite` writes one, and `cmBuild` (`world/custom-maps.js`) turns it into a playable map the same way a `mapXxx()` function does: it sets `WW`/`WH`, paints `BG` with the real props (`OB`) and vehicles (`hwDraw`), fills `WL` (walls, water, solid props, `hwCol` for vehicles) and sets `HS` (player start, `HS.CZ` = spawn points and zones, which `spawnZ` uses).
* **Where they live.** On the device, in IndexedDB (`zombdash-maps`, see `world/map-store.js`), never in `S` or the online saves. Without IndexedDB they last until the page closes and the Workshop says so. The editor keeps a crash-safe draft of unsaved changes, offered back in the Workshop.
* **In the game.** Custom maps get no slot in `MP`. While the game runs, each saved map has a map key from 1000 up (`CMKEY`) and the playtest map is 900 (`CMPTK`); `mapId` holds that key and `build()` hands it to `cmBuild`. `cmIs(m)` tells them apart, `cmPT(m)` is the playtest, `cmIdOf(key)` / `cmKeyById(id)` go between keys and map ids. Free Play lists them after the built-in maps (`ORD`). Custom maps never touch `S.mp`.
* **Records on custom maps** (Free Play runs, never playtests):
  * **Best waves** are kept per map id in `S.ac.cmw` (`mBest`, `mapUnl` in `progress/survivor-unlocks.js`) and shown in the map select.
  * **Crash checkpoint:** `cpSave` writes `m:-1` and `cm:<map id>`; `cpMap(c)` finds the map again, and the checkpoint is only offered while that map is on the device.
  * **Leaderboards:** a custom-map score is posted as `map = 63` with the map's id in the `cmap` column (`olRow` in `online/supabase.js`, `CMLBM`). Everyone who has the same map file (same id) shares a board. "All maps" leaves map 63 out. The `cmap` column must exist on the server: run the current `docs/supabase-setup.sql` once (it is safe to run again); until then the server refuses custom-map scores and the built-in boards carry on as before.
* **Playtest** (`editor/playtest.js`) plays the edited map with the real game (`start()`), with saving switched off (`sv.off`); afterwards the account, best wave and settings are put back exactly, so a playtest earns nothing and writes no checkpoint or score.
* **Problems.** `cmLint` lists what the editor warns about, each with a `ref` to the thing it is about (the Problems tab jumps to it): no player start, the start or a spawn inside a wall, spawns zombies can't walk from to the player, things outside the map, missing props / vehicles / terrain.

### A campaign map with no survivor yet, and maps added to a finished section

* **No survivor yet.** A built-in campaign map with no entry in `MUN` (none now: the Black Iron Foundry, map 16, was one until Ken came and Zombville Stadium, map 17, until Buck came; `tests/suites/foundry.js` still checks it with Ken's entry taken out) has no wave-20 boss: `campNoBoss()` (`bosses/survivors.js`) is true, so `nextWave` lets wave 20 play like any wave (a regular boss wave), and when it is cleared `update.js` calls `campClear()`: "WAVE 20 SURVIVED!", `campRec(null)` marks the map beaten for everyone playing (the same notes as a survivor win, nobody recruited), and after 3.5 s (`CLR`) `campWin()` shows the end screen; `cwH`, `cMunT` and the split-screen lobby say no survivor holds out there yet. To give the map its survivor, add it to `UNM` and the fight takes over.
* **Maps added to a section later.** `secDone` would close the next section for players who had finished the old section. `SLATE = {16: [8, 2, 9, 10], 17: [11, 12, 13], 18: [11, 12, 13, 17]}` (`campaign/sections.js`) names each new map and the maps its section had before; `slInit(A)` records once per map per account (`A.slt`, bit d = difficulty d) whether it had already beaten all of those, from its progress before its next win (`bmSet` calls it first) or the first time the section is checked. Such an account keeps the section finished (`secLate`), and the new map stays there to play. Split screen merges `A.slt` (`cMerge`). Save codes don't carry `A.slt`, so an imported code is judged by its progress when it is first used. (Until Nov 4, 2026 it was kept in `A.sl`, which is the mastery screen's Zombie-Slayer looks: the two shared slots 16 and 17, so it was moved and starts over.)

### Zombville's finale: Zombville General and the roof escape (map 18)

* **The building** (`src/maps/hospital.json`, 128×120 tiles, made by a generator script): played on an upper floor. An old brick wing (west) and a new tower (east) joined by a glass atrium (south: the fountain, the elevators, the main stairs down to the street) and a glass skybridge (north) over a courtyard; outside is the level below (`lower` boxes, see above). Zombies come up the four stairwells and the main stairs (the map's five spawn points).
* **Locked until the rest.** `SFIN = {18: 1}` (`campaign/sections.js`): `mOpen` opens a finale only once every other map of its section is beaten (it is in `CORD` after the Stadium). Players who had finished Zombville before it came keep the section finished (`SLATE`).
* **The boss: Dr. Watts** (`bosses/watts.js`, `UNM[19] = 18`; Abigail stood in until Nov 29, 2026, and `MSTAND` is empty now). Four phases on one health bar; from phase 2 he cuts the power in the hospital's four zones (`WTZ`: the north hall, the old wing, the atrium, the east tower, as shares of the map). A power cut never touches the map: `wtDark()` hands `cmLight` the dark boxes, and `cmLightPaint` draws the map's own lights (`S.ml`; lights of the level below too) first, darkens those boxes, then adds everything that stays lit (players' lights, fire, electricity, the map's red `alarm` lights). Beaten, his machine breaks down for 5 s (`KN.t` starts at -5), he says "Well... I suppose you're healthy enough to leave." every time (`KN.ln`) and is saved as unlocked the first time (`wtUnlock`, the usual `pNote`); then the escape starts as before.
* **The escape** (`campaign/escape.js`, `ESC`). Campaign only (`escOK()`: a built-in map with a `BIMX` level, not the tutorial). When the boss gives up (`KN`) or wave 20 is cleared (`CLR`), `update.js` calls `escStart()` instead of `campWin()`; the map is not marked beaten yet (`svDown` and `campClear` leave `campRec` to the escape). `escUpd` runs in place of the wave timer, in phases: `go` (the escape car, dark and shut until now like the others, lights up and its doors open (`elEsc` in `world/kit-hospital.js`; its light, kind `escel` in `world/kit-lighting.js`, is on only while `ESC.el` is that car), `escUnbar` takes its walls out, zombies keep coming (two every 1–1.5 s, `escTrickle`; the rates are in `ESCR`); the HUD prompt and an arrow). From the moment someone is in the car until the doors open on the roof, `escGuard()` (called by `update.js` before the zombies move) puts any zombie in the car or at its doorway back out past the door and frees anyone latched; once everyone is in (input frozen) the players also can't be hurt or grabbed, `in` (everyone still standing in the car: the camera closes in on it with the rest blacked out, as in the tutorial: `tutZ` and `camT` return `ESC.z` and `ESC.cam`, `escDark` draws the black round the car; input is frozen, `ESC.fz`), `ride` (the floor display counts up, a fade to black), then `escRoof()` builds the roof in place of the hospital like `build()` does, puts the players in the roof's car and the helicopter on the `hpad` (its body is walls tagged `heli`), `arrive` (the doors open), `out` (the camera pulls back), `run` (zombies climb over the `parapet` walls, `escClimb`, a rush of 14 at first and a stream that thickens to three at a time every quarter second (`ESCR`): `z.clb`, drawn and timed by `escClimbDr` / `escClimbUpd` through the crawl-out hooks in `zombies/spawn-near.js`; the door gunner, `escHeli`, fires at the zombies nearest the helicopter and the players; everyone still standing in the door zone together for half a second, nobody down), `lift` (players aboard, `p.ab`; it lifts and flies off) and `escWin()`: `campRec`, `CWIN.esc`, the end screen `escCwH`. Split screen keeps its views (no close-up; the blackout still closes in).
* **Losing a life** on the way (`lifeLost` → `escLife`): everyone is back on their feet at the current elevator (in the hospital or on the roof), the zombies gone; the boss never comes back. Free Play on map 18 is a normal endless run.
* **Its kit:** `world/kit-hospital.js` (the `hfount`, `elev`, `rdeck`, `hpad`, `skyl`, `below` areas, the `hwall`, `winbroke`, `parapet` walls, the `ftube`, `softlight`, `sparks`, `alarm` and `hanglight` effects, eight decals; the elevator asks `escElevK` / `escElevFloor` / `escElevCall` how far its doors are open, what its display says and whether its button is lit), `maps/props/kit-hospital.js` (the props), the `cold` lighting and the `alarm`, `hang` and `spk` light kinds in `world/kit-lighting.js`, the sounds `ding`, `edoor` and `rotor`.

### Custom maps in the campaign (step 3)

* **Slots.** The `-1` entries in `SEC` are the free "Coming Soon" slots: 6 of them (Countryside 4–5, Island 2–5; `ccFree()`). Custom maps never change `SEC`. When a built-in map takes a free slot (the Black Iron Foundry took slot 5 of Wrong Turn, Zombville Stadium slot 4 of Zombville, Zombville General slot 5), the slot goes in `CCWAS`, and `ccClean` moves a custom map stored there to the first free slot left (a later section first) with a note in the warnings (`CCMV`, shown with `CCW`); with no free slot it comes out of the campaign. A custom map goes into a slot from the Workshop (**campaign** on its row) or from the slot on the section map (**ADD A MAP**); the dialog is `editor/workshop-campaign.js`.
* **Device data, not save data.** Which map is in which slot, its boss, and which built-in maps are replaced live in IndexedDB next to the maps (`kv` record `campaign`, in memory as `CCS`), so they never reach `S` or the online save. A map is in one place at a time (one slot, or one replacement).
* **In a run** a slot map keeps its runtime key (≥1000) in `mapId`. `secOf()` returns its slot's section, so it gets that section's `ZCFG.camp` line-up and caps; campaign lives and difficulty work as on any campaign map, and `cmpI()` scales it like the toughest map of its section (`ccScaleIdx`). At wave 20 `svSpawn()` brings the boss picked for the slot (`cBossNow()`).
* **Bosses.** Only bosses whose fight works on any map are offered (`CCBOSS`, 14 of them: Ken and Buck too). Not offered (`CCNOT`): the Ice Cream Man and the Fire Chief (they drive the map's road graph `HS.RG`, and the Chief blasts into its buildings `HS.HO`), Penny (the Hometown Market shelves `HS.SHF` / store `HS.ST` and cart corrals `HS.CRL`), the Mayor (City Hall's roof `HS.CH` and the cruiser on the road graph), and Dr. Watts (his power cuts follow Zombville General's wings; the owner asked for him to be hospital only).
* **Progress.** Custom maps are recorded per account in `A.cmc = {<map id>: bits}` (bit d = beaten on difficulty d; harder counts for easier), never in the beaten-map masks `A.bm` (one bit per built-in map, 17 now; save codes write them in base 36, so more maps fit). `bBt` / `bmSet` / `mOpen` send custom keys there (`bmSet` also ignores anything outside the built-in map numbers). Slots are optional: `secDone` only counts built-in maps, so they never block the next section. Removing a map from its slot keeps its record. Beating the boss marks the map beaten and opens it in Free Play; the survivor gives up but is not recruited (that stays on their own map). A custom map that is in a slot is locked in Free Play until it is beaten there (`ccFreeOK`); maps that aren't in the campaign are always open.
* **Replacing a campaign map.** A custom map can be played instead of a built-in campaign map whose own boss works anywhere (`ccRepOK`: all but City Park, Downtown, Hometown Market and Main Street). Only the campaign is affected. When the run starts (`start` / `startMP` → `ccRunRep`) `mapId` becomes the custom map's key and `CREP = {o, id, key}` remembers the original, so none of the built-in map's own code runs; its section, boss, difficulty scaling and progress stay the original's (`cCampId()`). Leaving the run (`ccRunBack`, called from the menus, the campaign map and the lobby) puts the original back. Restoring is one click; replacing asks first.
* **Checkpoints** on a slot map store `cm` (its id) and are offered only while it is still in a slot; on a replaced map they store the original map number plus `cr` (the replacement's id) and are offered only while that replacement is still active.
* **Leaderboards:** campaign runs never post scores (`olRow` is Free Play only), so custom campaign maps and replaced maps post nothing.
* **Missing maps.** `ccCheck()` runs whenever the maps are (re)loaded: a map that is gone is taken out of the campaign (its slot shows Coming Soon again) with a warning (`CCW`, shown on the section map and in the Workshop); one that is still there but can't be opened keeps its slot, which shows Coming Soon until it's fixed. Deleting a map in the Workshop takes it out of the campaign.

### Layers, draw order and collision shapes (step 2)

* **Layers** (`d.layers`, defaults in `CMLAY`): Terrain and Roads & paths are tile layers (`d.ter`, `d.rtr`, always the bottom two); the rest are object layers (Buildings, Walls & collision, Environmental props, Interior props, Vehicles, Zombie spawns). Every prop, vehicle, wall and spawn marker has `ly`; new things go on the layer of their kind (`cmKindLy`) unless a layer is picked. Layers can be added, renamed, reordered, hidden and locked; deleting one moves its things to another layer or deletes them.
* **Draw order** (`cmDrawList`): by layer (bottom to top), then the object's draw order `z`, then depth (how far down it stands), then age. The editor and the game (`cmPaint`) use the same list. Hiding a layer (or one object, `hd`) only hides it in the editor; the game always paints and collides with everything.
* **Roads & paths** is a second tile layer painted over Terrain: an empty road tile shows the ground below. Overlays (blood, burn) are drawn with the terrain. Water on either layer blocks walking.
* **Solid** (`sol`): `true`/`false` overrides the default (walls and props with a base size in `OB` are solid, vehicles always). **Collision shapes** (`sh`) replace the picture's collision: `{t:'r',x,y,w,h}` a box, `{t:'c',x,y,r}` a circle or `{t:'p',pts:[[x,y],…]}` a polygon (3 to `CMPOLYMAX` 64 points), as offsets from the object's x,y. The game only has boxes, so `cmShapeBoxes` turns a circle into a stack of thin boxes inside it (strips about 8px high) and a polygon into rows `CMPOLYROW` 4 px high (`cmPolyBoxes`, the same as closed path shapes). A polygon turns exactly with its object (`cmTurnShape`). Shapes stay upright; turning an object turns the shape's offset with it, and a quarter turn swaps a box's width and height. A solid prop with neither a base size nor a shape gets a strip along the bottom of its picture (`cmAutoBox`).
* **Locks:** a locked layer or a locked object (`lk`) can't be selected by box, moved, turned, deleted or painted. A locked object can still be clicked, to unlock it in the properties panel.
* **Editing points and snapping:** `editor/points.js` edits the points of a selected path, of the road graph and of a polygon shape the same way (`edPS` is the point set; select, Shift+click, a box, drag, nudge, Alt+click and Delete remove, double-click adds; the road graph splits a road). `editor/editor-keys.js` has snapping (`E.snap`, `E.step` from `EDSNAPS`, free placement to 0.1 px when off, `edShapeStep` for shapes, Ctrl held while dragging flips it: `E.flip`) and **every key and mouse binding in two tables**, `EDKEYS` (edKey runs keys only from it) and `EDMOUSE` (the mouse code reads its modifiers with `edMod`). The Controls panel (`editor/controls.js`) and the hint line under the map list those tables, so change a binding there, never in the handlers. Drags start only after `EDDZ` 3 screen px and keep the grab offset. Prop Studio's polygon ground box (`psPoly*` in `editor/prop-studio.js`) is edited the same way with the same `EDMOUSE` Points rows; `cmPolyNear` (`world/kit-core.js`) finds the edge to add a point on for both.
* **Editor code:** `editor/selection.js` has the selection, group moves and turns, the clipboard (`EDCB`), layer operations and shape editing; `editor/panels.js` the right-hand panel (Properties, Layers, Problems). Every change goes through the one history (`edMut` snapshots the objects it changes).

### Building kit (format version 3)

The kit lets custom maps be as detailed as the hand-coded maps. The whole format, with every piece and an example, is in **`docs/map-format.md`**; the audit of what the built-in maps needed is in `docs/map-editor-plan.md`.

* **Five kinds of pieces** besides props, vehicles and walls: **decals** (`d.obj` items with `dc`), **effects** (`d.obj` items with `fx`), **areas** (`d.areas`, boxes: floors, porches, docks, parking, roofs, fog…), **paths** (`d.paths`, a first point `x,y` and `pts` relative to it: roads, trails, fences, ponds) and **special features** (`d.feats`: boxes, or the road graph's `pts` and edges `e`). Registries: `CMDEC`/`CMDI`, `CMAREA`/`CMAI`, `CMPA`/`CMPAI`, `CMFX`/`CMFXI`, `CMFEAT`/`CMFEI` (`world/kit-core.js`); each entry is data plus drawing functions.
* **Drawing.** `cmPaintIt` sends each draw-list entry to `cmWallDraw`, `cmAreaDraw`, `cmPathDraw`, `cmDecDraw`, `cmFxBake` (an effect's still part) or the prop / vehicle drawing. Kit pieces of the same layer and order stack by `cmPri` (darkness, floors, rugs, decals, props, effects).
* **Collision** (`cmColl`): walls by style (`walk` styles such as doorways make no box; `fl` 2 styles such as fences and bars let bullets through), solid areas (`cmAreaBoxes`: roofs, the stadium, pools, the skyline band), paths (`cmPathBoxes`: fences as chains of boxes, ponds and streams as rows of see-through boxes), and walk areas (`dock`, `bridge`) that dry the water tiles under them and cut pond / stream boxes away (`cmWalkR`, `cmMinus`).
* **In the game.** `cmBuild` ends with `cmFeatHS(d)` and `HS.CX = cmFxData(d)`. `cmFeatHS` sets the same `HS` fields the built-in maps set: smoke effects → `SM`; `nospawn` → `HS.nx0…`, `HS.NS`, `NOGO` (and `cmSpawnAt` skips spawns inside them); `house` features and indoor floors → `HS.HO`; `roadgraph` → `HS.RG = {N, A}`; `cityhall` → `HS.CH`; `store` → `HS.ST`, its `gshelf` props → `HS.SHF`, `corral`/`cartrow` props → `HS.CRL`; `stree` props → `HS.TRK`. `HS.CX = {A, T, E, O}` holds the animated effects and areas (`cmFxAnim`, drawn under people next to the built-in maps' animations), the ones drawn over people (`cmFxTop`: fog, wisps, and the lines of power-line and bunting paths, `kmTopItems`), portrait eyes and the overhead props (`ov`: hanging signs, street banners; `cmOverhead` draws each from a picture made once, see-through while someone stands under it). While `cmBuild` paints the background `CMGP` is set, so overhead paths leave their lines out of it (only their shadow is painted; the editor draws them whole); both are called from `drawW` (`render/world-and-hud.js`) and only draw what is on screen.
* **The level below** (`world/lower-level.js`, the `lower` special feature): ground a floor or more under the floor people play on (Zombville General's courtyard, plaza and ambulance drive). `cmColl` makes each box solid with flag 2 (bullets fly over), `cmFeatHS` adds the boxes to `NOGO`. `cmBuild` splits the map (`lowSplit`): everything else is painted into `BG` as usual, then what stands in a box is painted into `BG` too, clipped to the boxes and with `vRec` off (no walk-behind pictures); `HS.LOW = lowMake(...)` keeps the boxes, `s` (how much smaller the level is drawn: 0.9 one floor down), the facades (every wall side that faces a box, with the wall's style: brick, concrete or glass), the lights and the animated effects down there; `HS.LT` and `HS.CX` come from the rest. Each frame, first thing in world space, `lowDraw` draws the boxes again from `BG` (or `BGL`) scaled by `s` around the middle of the screen (so the ground slides past slower than the floor), the effects down there, a haze, then the facades from each wall's face down to where it meets the ground (only those facing the camera) and the shadows; the menu background draws it too. `cmLight` adds the lights below through `lowLights`, moved and shrunk the same way, clipped to the boxes (`cr`) and not blocked by walls (`vis: 0`). The editor shows the boxes as tinted features and draws everything flat.
* **The 2.5D view** (`world/perspective.js`, a map's `"perspective": true`, Dave's House): walls, roofs (`roof` / `chimney` features) and trees stand up toward a camera over the middle of the screen. `cmPaint` leaves the trees out of the background and calls `pvBake` (their shadows and the houses', after the ground layer); `cmBuild` sets `HS.PV = pvMake(d)`; `drawW` calls `pvDraw` before the lighting (and behind the menus). Each roof is painted once seen straight down, in pixel-art shingle tabs (`pvRoofTex`) and drawn course by course, each course scaled about the middle of the screen for its height; forest trees are plain copies of their cached pictures moved by their lean. `pvFade` lifts roofs near players and dims the room lights under the others. Furniture, appliances and cars (`world/perspective-props.js`): `cmPaint` hands each to `pvPropAdd` instead of painting it (it keeps a cut-out and side copies; the TV is three boxes), `pvMake` takes the list (`V.PP`, each with its roof) and `pvFrame` stacks them before the walls. The camera is tilted (`PVK`: the point things rise away from is 480 px below the middle of the screen); inside a house, its walls south of the player near them are see-through (`w.al`; outside, none), each wall's top follows its own faces and hidden end faces are dropped. Furniture kinds in `PVMK` are 3D pieces (`world/perspective-models.js`: `pvModelAdd` from `pvPropAdd`, `pvModelFit` slides them out of walls, `pvModelDraw`); `pvAfter`, after the walls, draws them, the TVs, the open French doors (`french` walls, `pvFrench`) and the benches (`world/perspective-bench.js`; `bnDraw` leaves them to it) back to front, clipping each to the walls nearer the camera. Each is painted into its own cached picture (`pvCache`) and painted again when a wall in front of it changes or it changes, and, for camera moves, when its error (how far its top is off: camera moved × height / (Z − height)) reaches `PVCE` px: the worst first, as many a frame as fit in `PVCMS` ms (at least `PVCB`), at once only after a jump (`PVCJ`); where the canvas is drawn on the graphics card (`pvShearOK`, measured once) a picture painted for an older camera is drawn sheared to where a new one would be (exact for upright faces; pieces deeper than `PVCD` are not). On the converted maps (`pvNew()`) every out-of-date picture is drawn corrected instead (`pvCacheFix`: the front face's rows sheared and stretched about its foot, a side face's strip by columns, the top moved as one; a piece that mostly floats, such as a tree's crown or an awning, is moved whole: each kit model reports how much of it floats, `pvpProfile` → `M.pf`), a piece's error counts only what the correction leaves, and the time for new pictures a frame grows where the frame has room (`pvBudget`, `PVCMS` to `PVCMX` ms). On the maps in `TWN` (`world/town-pieces.js`) the town's standees and flat pieces are real kit models (`TWP`), and power lines and bunting hang in the view (`twOver`, after the overhead pieces) instead of in the flat top layer. Models flagged `ov` (awnings, signals, banners, stalls; `ovm`: their least alpha) are drawn after the roofs, over the people and cars under them, and thin out when a player or zombie is under them (`pvOverDraw`, `PVOV`); the fence's stretches and the yard oaks (`pvYard`) are cached the same way. The wood rail fence (`woodfence` paths) is `V.FN` (`pvFenceAdd` / `pvFenceDraw`). Only drawing changes.
* **Boss hideouts** (`world/hideout.js`, the `hideout` feature: Dave's House, the garage next door where Bill waits; Zombville General, Dr. Watts's room on the north corridor and his Life Support 3000's room by the lab). `HS.HIDS` (one per role: `boss`, `lsm`); `HS.HID` is the boss's. Shut from the start of every run until it opens: its garage doors are solid as always, its doorways are locked doors (blockers in `WL`, tagged `'hd'`), its roof never lifts, it is blacked out (`hdDark` gives `cmLight` its floor as a dark box, unless a roof of its own is down over it), nothing spawns inside. `nextWave` calls `hdOpen()` at wave 20 (campaign and free play) for the boss's; the doors open in 1.4 s and stop being solid halfway (they and the blockers leave `WL`, `grid()` redoes the walk grid). In the campaign `svSpawn` asks `hdBoss(ci)` where the boss starts: inside, behind the door nearest the players that has room behind it (next door's pickup blocks the left one), and `svUpd` runs `hdExit` instead of his fight until he's outside (he can't be hurt inside); then the room lights up (`H.out`, `H.lt`). Bosses that drive, fly or ride (6, 7, 13, 14, 16) start the usual way, and Dr. Watts (19) only from a room with a doorway. At half health `wtP3` asks `hdLsm(z)`: the machine's room opens, the machine waits for the doors, drives out and along `hdPath` (a walk-grid route) to him; its room lights up once it is out.
* **Time of day** (`world/kit-lighting.js`): a map's `d.lt = {t, a}` (file `lighting`). `cmBuild` keeps `HS.LT = cmLightData(d)` (the time, the amount and the light sources `cmLightSrc` finds: light, flicker, fire, big fire, flare, glow, wisp, siren and hazard effects, lit-window decals, lamp / lot light / candle / lantern / fireplace / traffic light props, light props' lamp heads, room lights, and areas and paths whose kit entry has `lts`: the stands' exit lights, tents with their lights on, string lights). The times are day, sunrise, morning, dusk, night and `dark` ("Lights only": no sun and no moon, a near-black neutral, as at Zombville Stadium). `drawW` calls `cmLight()` after the world (and before the aim marker and HUD) when `cmLtOn()`: it fills a small light-map canvas (half the screen's resolution, a quarter in low-memory mode) with the time's colour mixed with white by the amount, adds a radial light per source on screen (plus every living player, burning ground and fireballs; sirens take turns, hazards blink, flames flicker), then multiplies the world by it and adds a faint coloured glow (`cmLightPaint`). Floating texts are then drawn on top (`ftTexts` in `game/pickups.js`). Lights that never change (no flicker, blink or siren, not a player's) are drawn once into a picture of the whole map, light and glow (`cmLtCache`, kept on `HS.LT.K`, at most 2048 px across); each frame copies its part and adds only the changing lights (`K.dyn`), so a map with a hundred lamps costs about the same as one with a few. The glow is only drawn once the light strength (`lit × amount`) is over 0.5: fainter, at dusk, it can't be seen and costs a full-screen blend. The editor previews it with the same function (`edDraw`, still picture, the player's light at the start) and map thumbnails are darkened too. The built-in maps drawn by their own code never have it; of the ones made from map files, the School is set at dusk.
* **Turned effects:** an effect's `r` (file `rot`) turns everything it draws (`fxTurn` in `cmFxBake`, `cmFxEd`, `cmFxAnim`, `cmFxTop`); light sources of sirens and hazards turn with it.
* **Decal options:** decals can have `opts` like effects (the dead zombie's kind, pool and mirror); `cmDecDraw` passes them, defaults filled in, as `f(g, v, K, t, O)`.
* **Animated props.** A kit prop with `an(o, t)` (the LED message trailer) is collected with the under-people effects in `cmFxData` and drawn each frame over its own picture in the ground.
* **Walk-behind.** `vehWrap` (`world/vehicles.js`) puts tall props on the walk-behind list: the old list plus every prop with `wb: 1` (kit and forest props), forwarding colour and text. A custom map's vehicle gets a walk-behind box that hugs it, turned or not (`cmCar`).
* **Light props and beams** (`maps/props/kit-props.js`, `world/kit-lighting.js`): a prop's `lt` lists its lamp heads `{dx, dy, r, w, a}` (`dx, dy` is where the lamp is in the picture, from the prop's foot, so a tower's beams start at the lamps on top); `cmLightSrc` turns each into a light source with a beam (`cw` half-width and `ca` direction, from the prop's turn), which `cmLightPaint` fills as a soft wedge. Props with `nr: 1` (poles, towers, tripods) keep their picture standing when turned: `cmPR(o)` gives the turn of a thing's picture and is used by the game (`cmProp`, `cmFoot`) and the editor (drawing, selection, hit tests). `edLtAim` shows a selected light's beams in the editor. A lamp head can carry a flicker kind (`f`): `ceilflk` and `wallflk` use `fault`, a failing bulb (`cmLtNow`: steady, with a short stutter every 3.5–9 s, its rhythm from the light's phase); flickering lights are never cached. **Hanging signs** (props with `ov: 1`: `hsign`, `haisle`) hang from the ceiling: `cmProp` paints only a faint shadow on the floor, `cmFxData` keeps them (`HS.CX.O`) and `cmOverhead` (`world/kit-effects.js`, from `cmFxTop`) draws each from a picture made once over players and zombies, fading it to see-through while anyone stands under it. Props marked `eo: 1` (the ceiling light) are drawn only by the editor: `cmProp` skips them, so the game and map thumbnails show just their light. A `roomlight` area becomes a box light source (`rect`), which `cmLightPaint` fills evenly with a short soft spill past its edges, so a whole room reads as lit. **Walls block light:** `cmLtBlk(d)` lists what stops light (solid wall pieces whose style has `fl: 0` and no `lp: 1` — so not windows, glass, fences, bars, hedges or invisible blockers — plus roof and stadium areas) in a 128 px grid; `cmLtVis` casts rays from a light to the corners of the walls in its reach (and round its edge) and gives the outline it can see (`vis`, 0 when no wall is in reach). `cmLightSrc` works it out once per light and keeps the walls on the list as `L.O`; `cmLightPaint` clips each light (and its glow) to its outline, and works out the outline every frame only for lights that move (players, fires). A room light keeps its whole box lit and only its spill is cut, so it leaves a room through doorways and windows.
* **Vehicle stripes:** a vehicle's `c2` (file `color2`) becomes `hwDraw`'s stripe colour `st` (trailers and semis; the editor's Stripe swatches); `"none"` draws no stripe (`trl`).
* **Editor** (`editor/kit-tools.js`, `editor/kit-view.js`): the Room tool (O: drag a rectangle → floor + walls in the chosen style with a doorway; Interior wall mode), Opening (D: click a wall → doorway, window, storefront glass, automatic doors, roll-up / garage door, bars or a gap; the wall is split, `edGapSplit`), Area (A), Path (T: click points, Enter / double-click to finish; Backspace, Esc), Feature (K) and Prefab (G) tools. A selected path or road graph shows point handles (drag; Alt+click deletes; double-click on the line adds). Areas and paths are cached as small pictures per piece in the editor (`edKitImg`). Every action is one undo step (`edApply` can also carry a tile patch). Seven left tabs: Terrain, Build, Paths, Props, Decals, Prefabs, Markers.
* **Prefabs** (`editor/prefabs.js`, starter set `editor/prefab-starter.js`): `edPfFrom` turns a selection (and optionally the tiles under it) into a prefab; `edPrefabPlace` places one as new, separate things with one undo step. Your prefabs live in IndexedDB (`kv` record `prefabs`).
* **Samples** (`editor/samples.js`): `CMSAMPLES` are map files built into the game, listed under "Sample maps" in the Workshop (**ADD TO MY MAPS** / **EDIT A COPY**). Built-in maps made from files are listed under "Built-in maps" (see below).
* **Checker:** `tools/check-map.js` loads the built game in Node and runs `cmRead` + `cmLint` plus authoring checks on map files.

### Built-in maps from map files (step 4)

Built-in maps are being converted one by one from map code (`mapXxx()`) to map files. A converted map keeps its number in `MP`, so its campaign slot, survivor boss, progress bitmasks, best waves, leaderboard board and checkpoints don't change.

* **`world/builtin-maps.js`:** `BIMF[mapId]` is the embedded map file (`suburb.json` for map 0, `warehouse.json` for map 1, `graveyard.json` for map 2, `school.json` for map 3, `highway.json` for map 8, `mansion.json` for map 9, `market.json` for map 14, `mainst.json` for map 15, `foundry.json` for map 16, `forest.json` for map 10, `downtown.json` for map 13, `stadium.json` for map 17, a new map, `park.json` for map 12, `urban.json` for map 11, `camp.json` for map 7, `oldwest.json` for map 4, `base.json` for map 6, `hospital.json` for map 18, `vegas.json` for map 19, `junction.json` for map 20 and `port.json` for map 21, new maps); `BIMX[mapId]` is a map's second level (only `hospital-roof.json`, map 18's roof, which the roof escape builds: `bimDocX(m)`); `bimDoc(m)` reads it with `cmRead` each time it is needed, so only the map being played stays in memory (a broken file throws: it is a build bug); `MP[m].f` is `()=>bimBuild(m)`, which calls `cmBuild`. So `build()` → `cmBuild` exactly as for a custom map, but `cmIs(m)` stays false and records use the built-in number. `HS.CM` (the map's id, here `builtin-suburb`) means "built from a map file": kit effects and time-of-day lighting check it. `cmBuild` also sets `HS.sp` from the spawn points, which the survivors' fallback position reads.
* **Boot order:** the first `build()` now runs at the end of `world/builtin-maps.js` (after the editor modules), because the Suburb needs the map loader, every kit registry and the kit props (`maps/props/kit-props.js`), which load long after `world/map-list-and-pathfinding.js`.
* **Editing:** the Workshop lists them under "Built-in maps" (`wsBuiltins`): **EDIT A COPY** / **ADD A COPY TO MY MAPS** (`wsBuiltin`) store your own copy with a new id; the built-in map only changes through `src/maps/*.json` in the repo.
* **Shared walk-behind pictures:** walk-behind entries with `sh: 1` (the forest trees' canopies, one canvas per size and shade from `subSpr` or the Enchanted Forest's `efSpr`, `kpWB` in `kit-props.js`) are not freed by `bgFree` when the next map is built.
* **Converted so far:** the Suburb (map 0; replaced on Nov 23, 2026 by Dave's House, a new map in the same file and slot), the Warehouse (map 1), the Graveyard (map 2, at night in a lightning storm: the old layout and its open space kept, with the glowing mausoleum pulsing and something moving behind its bars, an open-air crypt in the middle, the chapel's stained glass, bell tower and side door, dug-up graves with hands coming out, an interrupted funeral, the hearse, the EVERGREEN REST gate, the groundskeeper's shed, wisps and crows), the School (map 3), Deadway Highway (map 8, at dusk with more lights, effects and roadside detail, median light poles, sign gantries and an army roadblock), the Haunted Mansion (map 9, at night in a lightning storm, darker and redesigned: a secret room, a locked room, a grand ballroom wing, the family crypt, a hedge maze), Hometown Market (map 14, redesigned at the owner's request: truck route, docks side by side, a fuller store, new rooms; Penny's fight reads the `store` feature, its `gshelf` props and the corrals and cart rows outside it) and Main Street (map 15, redesigned at the owner's request: parking lots behind the stations, City Hall, the restaurants and urgent care, the park moved, houses all round the edge of town, a movie theater, a bank, a church, the railroad and depot, the festival; the Mayor's fight reads the `cityhall` feature and the `roadgraph`). The Enchanted Forest (map 10, Nov 4, 2026, at night: a misshapen oval trail as wide as the road loops round the map with short detours to the landmarks, the woods are solid `woods` shapes with the trees standing in them, the witch's cabin is a log cabin full of candles, iron lamps on the road, lanterns along the trail, a car crash, a tree down over one lane, a stream under a wooden bridge, fireflies, owls and wolves). Downtown Zombville (map 13, Nov 4, 2026, redone bigger at sunrise: two skyscrapers on superblocks, the front of a real-size stadium turned field hospital along the top, the front of Zombville General and its quarantine zone along the east side, military and police checkpoints at the edges, the elevated railway, crashes, blood and smashed windows). The Black Iron Foundry (map 16) was made as a map file from the start (the owner's new Wrong Turn map: a foggy foundry and fab shop at night). The houses' floor plans were generated (rooms in columns, furniture placed by a room-filling script that keeps doorways clear), so each is ordinary walls, floors and props in the file. `tests/suites/suburb.js`, `warehouse.js` and `school.js` check them against the old maps' collision (`tests/fixtures/*-walls.json`); the School keeps every old wall but on purpose has split offices, more desks and lights (dusk), so its test checks the old walls are all still there rather than an exact match.
* **Spawning:** `spBad(x,y)` (`game/waves-and-shop.js`) keeps random off-screen spawns out of every no-spawn zone of a map file (`HS.NS`, the zones with `skip` on; a zone at the map's edge also covers the strip just outside it); after 24 tries it falls back to a random allowed spot on the map's edge.
* **Doorways** (`cmDoors`, `cmDoorBlocks` in `world/map-schema.js`): openings are gaps of 20–140 px between solid walls in line, plus walk-through pieces (doorway, automatic doors, roll-up); a prop or vehicle within 24 px of one (by its collision, or its base when it isn't solid) is listed by `cmLint` (Problems tab, `tools/check-map.js`). Props with `dk: 1` (awnings, wall and exit lights, curtains) belong at doors and are left out.

### Custom map files

The full reference is **`docs/map-format.md`** (version 3, every piece, prefabs, the checker, a complete example). In short: a JSON file with `format: "zombdash-map"`, `version: 3`, size in 32px tiles (20×15 to 128×128), tile grids (`terrain`, `roads`, `overlay`: rows of legend letters), `layers`, `props`, `vehicles`, `walls`, `decals`, `effects`, `areas`, `paths`, `features`, `playerStart` and `zombieSpawns`. Positions are pixels. Unknown kinds load with a warning and are written back unchanged; a file with mistakes is refused with a list of what's wrong.

* **Upgrades:** version 1 files load as version 2 (every thing on the layer of its kind, an empty roads layer; `CMMIG[1]`), version 2 as version 3 (adds the Ground detail, Effects & lights and Special features layers; `CMMIG[2]`). Nothing else changes; saving writes version 3.
* A file without `layers` gets the 11 default layers.

## Modules (in load order)

### Core (`src/js/core/`)

| File | What's in it |
|---|---|
| `core/boot.js` | Canvas, screen rotation/resize, the save object S and sv() |
| `core/state.js` | Global game state: mode, players, zombies, bullets, wave counters, map state |
| `core/errors.js` | On-screen error reporting |
| `core/difficulty.js` | Difficulty levels and scaling |
| `core/main-loop.js` | Main loop and pointer/keyboard listeners |
| `core/start.js` | Starts the game |

### Audio (`src/js/audio/`)

| File | What's in it |
|---|---|
| `audio/sound.js` | Web Audio: music sequencer, every sound effect (SF), zombie voices, footstep surfaces |
| `audio/lobby-music.js` | The recorded lobby theme (`LBM`): the `menu` track of `music()`, looping without a gap |

### Data tables (`src/js/data/`)

| File | What's in it |
|---|---|
| `data/tables.js` | Core data: survivors (CH), weapons (WP), zombie and boss types (ZT) |
| `data/weapon-edits.js` | **Generated** by `tools/lib/weapon-publish.js` (don't edit by hand): `WPED`, what the Weapon Editor's APPLY TO THE GAME changed, by weapon number, and the weapons ADD TO THE GAME added (entries with `from`, numbered on from the tables' count; never renumber them: saves keep guns by number). Empty means every weapon is as its tables say |

### Maps (`src/js/maps/`)

| File | What's in it |
|---|---|
| `maps/map-helpers.js` | Shared helpers of the built-in maps: walls with doorways (`hwall`, `vwall`), the pathfinding grid (`grid`), ground and checker floors, wall painting, trailers, parked cars, the round tree sprites (`subSpr`). The Suburb itself is `src/maps/suburb.json` |
| `maps/props/objects.js` | Prop library: object sprites (OB), fences, scatter, put() and paintDec() |
| `maps/props/houses.js` | Props of the built-in maps (school, office, store, farm and play pieces, beds, couches) and the wheel helper |
| `maps/props/school-objects.js` | School props: lockers, cracks, signs and more objects |
| `maps/old-west.js` | Props that came with the old Old West map (the map itself is `src/maps/oldwest.json` since Dec 23, 2026) |
| `maps/props/furniture.js` | Furniture and garden props (sofas, kitchens, crops) |
| `maps/neighborhood.js` | Neighborhood map |
| `maps/military-camp-shared.js` | The flat army props (once drawn by the Military Base and the Campground, both map files now) and painters the kit's helipad, barbed wire and scorch marks use |
| `maps/highway.js` | Top-down vehicles (`HWV` sizes, `hwDraw`, `hwCol` collision) shared by the map-file builder, the editor, other maps and the bosses (Deadway Highway itself is `src/maps/highway.json`) |
| `maps/props/home-props.js` | House props for custom maps (kitchen, living room, bedroom, bathroom, garage), `obc()` for props that come in colours |
| `maps/props/forest-props.js` | Forest and farm props for custom maps: trees, long grass, ferns, reeds, crops, big rotting fallen trees |
| `maps/props/kit-graveyard.js` | The Graveyard's props: the glowing mausoleum, sarcophagi, the fire bowl, the funeral (canopy, casket, folding chairs, an umbrella), the gate (posts with lanterns, the arch with your text, iron gate leaves), small headstones, bare trees, a tipped wheelbarrow, a wooden arrow sign |
| `maps/props/kit-forest.js` | The Enchanted Forest's props: its teal and violet oaks and black pines (`eoak`, `eoakv`, `epine`, canopies from `efSpr`), glowing mushrooms, iron street lamps (one failing), lantern posts (lit, smashed, knocked over), the crossroads signpost, the stone chimney, the potion shelf, log-cabin corners, an oak fallen across a road |
| `maps/props/kit-downtown.js` | Downtown Zombville's props after the outbreak: police sawhorses, infection screening and field-hospital tents, cots, the watchtower, the stadium's gates and lettering, monument and quarantine and cardboard signs, the ER canopy, the missing-persons wall, the subway entrance, the elevated railway (pillars, track, train cars), the crashed helicopter and the same wreck on fire (`helixf`: `dtHeli` draws the scorched wreck, `dtHeliFire` is its `an`: firelight clipped to the body, glowing holes and cracks, flames out of the engine, cockpit, tail and along the hull, drawn with the shared `fxTk` / `fxBurn` / `fxLicks` from `world/kit-effects.js`), HELP on a roof, the flashing LED message trailer (`an`: drawn each frame), riot gear, suitcases |
| `maps/props/kit-stadium.js` | Zombville Stadium's props: goalposts, pylons, team benches, drinks tables, TV cameras, kicking nets; generators (`gen` puffs exhaust and blinks its panel each frame, `genx` has run dry), the diesel tank, mobile light towers (`ltower`, failing `ltowerf`, dead `ltowerx`, knocked over and still shining `ltowerd`), pop-up canopies (`canopy`, `canopyw`: overhead, fading while anyone is under them: `ovf` = anywhere on the footprint, `ova` = how far), gurneys, wheelchairs, crash carts, oxygen, biohazard bins, supply pallets and shelves, the command table, the patient board, privacy screens, water stations, portable toilets, crowd barriers, the video board (`vboard`: an emergency alert drawn each frame, `stBoardAn`) and the stadium's light banks |
| `maps/props/kit-park.js` | The City Park's props: park benches, trash cans, the map board, the founder's statue, the picnic pavilion and shade sails (overhead, they fade over people), spring riders, seesaws, the tire swing, the climbing dome, strollers, life rings; the dog park's agility pieces, water fountain and bag dispensers; the skate park's quarter pipes, fun box, rails, ledges, mini ramp, kickers and stairs; basketball hoops from above, bleachers, the umpire's chair, the ball cart; the food trucks' menu boards and the ice cream cart |
| `maps/props/kit-urban.js` | Urban Outskirts' props: junk (mattresses, a fridge on its back, washers, a cart of belongings, tire piles, overflowing dumpsters), holdouts (spray-painted plywood, a furniture barricade, yard signs), homes (window AC units, satellite dishes, kiddie pools, clotheslines), the camp's tarp lean-to, cobra-head street lights (lit, failing, dead), payphones, electrical cabinets, the motel's pole sign (`ubMotelAn` flickers its VACANCY), the gas station's canopy (overhead) and pump islands, and the salvage yard's crushed cars, car stacks, grapple loader and office trailer |
| `maps/props/kit-camp.js` | The Campground's props: the camp bell, split-log benches, the lifeguard chair, kayaks and the kayak rack, life jackets, the swim raft, a canoe on sawhorses, a table on its side (the last stand), the bear box, the outhouse, a hammock, the notice board (your text), camp bunks (some left mid-packing), dome tents (some collapsed), the mic stand, picnic tables set for supper, archery targets, the tetherball pole |
| `maps/props/kit-hospital.js` | Zombville General's props: the lobby, the surgery center, patient care, radiology, the lab and the pharmacy, the morgue, the cafeteria and its kitchen, the gift shop, the little things on the walls, and the roof (air handlers, exhaust fans, the antenna, a windsock, the rooftop sign) |
| `maps/props/kit-foundry.js` | The Black Iron Foundry's props: the ladle of molten metal, forging and arc furnaces, the big forklift, welding tables and machines, steel stock, the bridge and gantry cranes (drawn over people, with a work light), high-bay lights |
| `maps/props/kit-props.js` | Building kit props: what the built-in maps drew in their own code (signs with your text, awnings, portraits, wrecks, containers, office / school / bath rows, rooftop units…) |

### World systems (`src/js/world/`)

| File | What's in it |
|---|---|
| `world/map-list-and-pathfinding.js` | The map list (MP), build() to load a map, zombie pathfinding flow field, wall push-out |
| `world/map-schema.js` | Custom map format: terrain (CMTER), overlays, wall styles, layers (CMLAY), cmRead / cmWrite with the v1 → v2 → v3 upgrades, collision and shapes (cmColl), draw order (cmDrawList), problem checks (cmLint) |
| `world/terrain-more.js` | More custom-map terrain: loop-pile carpet in seven colours, farm soil, road markings that join up |
| `world/terrain-kit.js` | Building kit terrain: the built-in maps' remaining ground textures, terrain groups, curbs where sidewalks meet roads |
| `world/kit-core.js` | Building kit core: registries for decals, areas, paths, effects and special features; shared geometry (curves, polygons, boxes along a line) |
| `world/kit-decals.js` | Decals: cracks, stains, skid marks, blood, leaves, painted words and arrows, shadows… |
| `world/kit-areas.js` | Areas: floors, rugs, porches, steps, docks, pools, parking, intersections, courts, roofs, the stadium, the skyline, fog and darkness; their collision |
| `world/kit-paths.js` | Paths: roads, highway lanes, trails, sidewalks, rails, streams, painted lines, fences and rails, ponds and patches; their collision; the road graph from roads |
| `world/kit-walls.js` | Wall styles: windows, storefront glass, doorways, automatic / roll-up / garage doors, bars, planks, metal, siding, stone, barricades, sound walls, hedges and fences |
| `world/kit-effects.js` | Effects: fountain spray, water, fire, the big fire (`blaze`: layered flames, licks, sparks, and black smoke drawn solid into its own picture so the puffs merge, then faded and laid over everyone), smoke, flickering and still lights, sirens, hazard blinkers, flares, glows, wisps, ducks; turning them (`fxTurn`); `cmFxData` / `cmFxAnim` / `cmFxTop` for the game |
| `world/kit-gore.js` | More blood (spray, smear, drops, big splatter, footprints, crawl marks), the blood trail path, dead zombies drawn from the zombie sprites, body parts |
| `world/kit-lighting.js` | Time-of-day lighting: the looks (`CMLT`), light sources (`cmLightSrc`), the light map (`cmLightPaint`, with Dr. Watts's power cuts as dark boxes), `cmLight` for the game |
| `world/lower-level.js` | The level below (`lower` special feature): ground a floor down seen from the floor people play on: `lowSplit` / `lowMake` at build, `lowDraw` each frame (parallax, facades, shadows, haze), `lowLights` |
| `world/hideout.js` | Boss hideouts (`hideout`; role `boss` or `lsm`): `hdMake` at build (`HS.HIDS`, `HS.HID`: garage doors, doorways locked with `'hd'` blockers in `WL`, the dark floor box, the box added to `HS.NS`); shut until opened (`hdLock` / `hdUp` for the wall faces, `hdFade` keeps a roof down, `hdDark` for the light map); `hdOpen` at wave 20 in any mode, `hdOpenH`, `hdTick` (doors, then lights); `hdBoss` / `hdWay` (where the wave-20 survivor boss starts, inside, and the door he comes out of), `hdExit` (his walk out); `hdLsm` / `hdPath` (Dr. Watts's machine out of its room and along the corridors); `hdDrawS` (the open doors' thresholds) |
| `world/garage-button.js` | The Garage door button prop (`gdbtn`): `gbMake` at build (its garage doors start open), `gbUse` (a player's use button at it: E / A from `bnKey` / `bnPads`, the on-screen button from `bnDom`, crafting/break.js) shuts/opens them, `gbTick` each frame from `svTick` rolls them (solid halfway), `gbTop` the prompt, `gbUp` (how far up, for the 2.5D walls), `gbDrawS` (flat maps: the open floor; the button's light) |
| `world/feet-collision.js` | Collision at people's feet (`feetCollision` maps): the boxes `cmColl` makes, moved (`cmFtMove`), bases that match the 3D pieces (`CMFTB`), solid lockers and planters (`cmFtArea`), who stands behind what (`ftFront`), fences over people (`ftFenceOver`), shadows ending at walls (`ftShClip`) |
| `world/depth-order.js` | Depth by height, on `feetCollision` maps (Dec 21): `dpOrder` (which of two pieces is in front, by where the camera is), `dpHead` / `dpHangs` / `dpOver` (what of a tall piece stays over people: a lamp's head, a hoop's rim, a raised gate arm), `dpEye` / `dpLim` (vehicles lean only so far), `dpPr` (a point at a height on the screen), `dpWalls` (what stands behind a wall is drawn before it: house fronts had slits and missing pieces), `dpTreeWalls` / `dpTrees` (a tree's crown behind the walls in front of it, under the lamps and signs in front of it), `dpAbove` (a light's arm stays over the car it hangs above) |
| `world/tall-pieces.js` | Street furniture at its real height on `feetCollision` maps (Dec 21): lamps, lot lights, floodlights, road signs, hoops, gates (`lotgate`, `lotgateup`), `parksign`; `tpSet` (a second model for those maps), `tpSplit` (a pole whose foot and top sort apart), `dpGlow` (the glow at the lamps' own lenses) |
| `world/vehicle-lights.js` | Sirens, blinkers, headlights and fires on the vehicle they belong to (`vlBind`, `vlDraw`, `vlFires`), on `feetCollision` maps |
| `world/school-fixtures.js` | The School's second pass (Dec 21): trophy case, couch, cooler, fallen lockers, broom, rubble, banner, flag on a stand, restroom signs, flagpole, hydrant as 3D pieces; `PVVPM['builtin-school']` |
| `world/market-fixtures.js` | The Market's second pass (Dec 21): `prodround`, `prodcart`, `prodbin`, `monosign` (`mfMonoW`: its width), the wall style `tilewall` |
| `world/street-fixtures.js` | Main Street's second pass (Dec 21-22): `gatesign`, `wallsign`, the decal `freshgrave`, fire and smoke in big pixels (`fxPixFire`, `fxPixSmoke`), reception desks (`rdesk`, `rdesk_s`), the bank's round door and safes, the lunch counter, chairs and pastry case (`PVVPM['builtin-mainst']`) |
| `world/section2.js` | Section 2's five maps on the 2.5D view (Dec 22): `S2MAPS`, their place in the per-map lists, `s2Own` / `s2Veh` (models for some maps only), wall looks (`wmStone`, `wmWindow`, iron fences), the enchanted and mansion trees (`PVTK`), pieces several of them share (gravestones, bare trees, well, lantern, semi…) |
| `world/s2-highway.js`, `world/s2-graveyard.js`, `world/s2-mansion.js`, `world/s2-forest.js`, `world/s2-foundry.js` | Each of the five maps' own models, wall looks, solid feet and lights (Dec 22). They wrap shared functions (`pvMake`, `pvOverDraw`, `dpGlow`, `cmDecDraw`, `cmLtBlk`, `twFenceAdd`…), each wrapper only for its own map id. Also in them: Officer Ray's slide over cars at their real height (`s2-highway.js`), zombies from outside the cemetery fence walked to its nearest gap (`s2-graveyard.js`), roofs that draw themselves (`r.dr`: mansard and gable, `s2-mansion.js`), the kit prop `skelpair` |
| `world/section3.js` | Section 3's five maps and the hospital's other levels on the 2.5D view (Dec 22): `S3MAPS`, `S3LEV`, `S3SET`, their place in the per-map lists, `s3Own` / `s3Veh`, pieces several of them share, `M.lit` (lit faces after the dark) |
| `world/s3-urban.js`, `world/s3-park.js`, `world/s3-downtown.js`, `world/s3-stadium.js`, `world/s3-hospital.js`, `world/s3-garage.js`, `world/s3-roof.js` | Each of the maps' own models, wall looks, solid feet and lights, as Section 2's. `s3-downtown.js` has the raised deck (`dtDeck`, `DTDECKS`: the elevated railway with its train and station), `s3-roof.js` the helicopter (`rfHeliModel`) and the view of the city below; `s3-roof.js` wraps the escape's drawing functions for its level only |
| `world/s3-downtown.js`, in short | Decks, buildings, stadium front, shops, trees, light, pieces; it wraps drawing functions and `grid`, each wrap does nothing on other maps |
| `world/s3-hospital.js`, in short | Room looks, doors, lamps and light, the level below, fountain, stairs, elevator front, all its furniture |
| `world/s3-park.js`, in short | The ground is drawn in this order there: water and bowl (`lowDraw`), pools, scoops, low floors (`pvDrawLo`, called from `zHoles`), bodies, shadows, people |
| `world/s3-stadium.js`, in short | Stands, tents, camp, string lights, light on what stands, Buck's fight among tents |
| `world/s3-urban.js`, in short | Buildings with upper floors, the freeway deck, the smokestack, kept pictures for upright fronts |
| `world/s3-garage.js` | The parking garage's pieces, its light on floor and walls, its shadows |
| `world/section4.js` | Section 4's five maps on the 2.5D view (Dec 23): `S4MAPS`, `S4SET`, their place in the per-map lists, `s4Own` / `s4Veh`, the conifers that lean there |
| `world/s4-camp.js`, `-2`, `-3`, `-4` | The Campground: ground, trees, walls, roofs, light · lake, docks, creek, boats · posts, signs, tents, range, gate · string lights, stage, crafts tent, garden, rooms, lawn pieces, dropped things. Wrappers only for `builtin-camp`; errors collect in `cgpErr` |
| `world/s4-oldwest.js`, `-2`, `-3` | The Old West: letters, walls, buildings, ground · pieces out of doors, the train, the bluff · pieces indoors, feet and lights |
| `world/s4-base.js`, `-2`, `-3` | The Military Base: ground, fence, roofs and walls, searchlights, Steve's hangar and flight · outdoor models, rock · indoor models, registrations, the Workshop's tabs (`GLKCT`) |
| `world/s4-vegas.js`, `-2`, `-3` | Lost Vegas: neon, carpets, ground, fronts, walls, roofs, light, flood channel · street pieces, fountains, light vault, wheel, rooftop units · inside the casinos |
| `world/s4-junction.js`, `-2` | Last Stop Junction: ground patches, roads, tracks with switches, rolling stock, ground heights · walls, buildings, loading places, woods, creek, mist, furniture. Wrappers of shared functions do nothing on other maps |
| `world/section5.js` | Section 5's maps on the 2.5D view (Dec 23): `S5MAPS`, `S5SET`, their place in the per-map lists, `s5Own` / `s5Veh`, `s5From` (another map's models) |
| `world/s5-port.js`, `-2`, `-3` | Port Mortem: ground, painted lines, water, quay walls, hull, docks, picture memory · containers, cranes, machines, ship's gear, hold · light, boats, docks' things, buildings, borrowed models, gulls and horn, lamps under cranes. Wrappers do nothing on other maps; errors collect in `prtErr` |
| `world/s5-port-4.js` | Port Mortem's containers in motion: boxes that fly, fall, lie, are smashed or sink; blocks that lose a box (`prtBlk*`); the ring round the yard's middle and the hole in the east wall (`PRTRG`, `HS.PRG`: made with the map, open from the start in Free Play), the barriers on the piers' gangways, the footbridge the monster breaks (`prtBridge`), a boat's wake |
| `world/s5-beach.js`, `-2`, `-3`, `-4` | Landfall: light, ground, lagoon colours, `LFLIDS` · surf, stream, pools, wading, footprints · trees, thickets, plants, their shade · houses, roofs, platforms, floors |
| `world/s5-beach-5.js`, `-7` | Its pieces: village, gardens, low walls, fences, stepping stones · jetty, boats, shop, school, clinic, watch hut, gate, traces of the invasion |
| `world/s5-beach-6.js` | The hill in the north, the old flow, the waterfall, steam, smoke and ash |
| `world/s5-volcano.js` | Cone, crater, lava lake, lava fall, live river, cracks, their light: kept for the volcano map |
| `world/s5-beach-8.js` | Numbers (`LFLE`), animals and birds, shafts of light, the rumble, sounds, footsteps, the arrival (`LFLAV`) |
| `world/s5-gates.js` | Pearly Gates (map 5): ids, light moods, the ground (`gtsground`, lawns, marble, pavers …), the plaza |
| `world/s5-gates-2.js` | The big houses: seven looks (`GTSH`), wall pictures, upper floors, roofs, dormers; a roof that shakes, falls or is carried off |
| `world/s5-gates-3.js`, `-4`, `-6` | Pieces: the neighborhood's (statue in four states, thrones, laid tables, ribbon …) · the building site's · trees, hedges, the palace's throne, model and plan, sprinklers |
| `world/s5-gates-5.js` | The tunnel's mouth (open, caved in), the golden gates, the estate wall |
| `world/s5-gates-7.js` | What never breaks here (`WRKMAP`), the skies of the battle (`GTSKY`, `gtsSky(from, to, u)`) |
| `world/s5-gates-8.js` | The road under the mountain: walls that go from rock to marble, ribs with lamps and signs, the cave-in, words on the road, light on its walls |
| `world/wreck.js` | Things that break while a map runs: `wrkBump(x, y, r, dir, v)` (something strong goes through here), `wrkCut` (a hole in a wall), `wrkFall` (a house comes down), `wrkTake` / `wrkThrow` (a piece picked up, thrown), `wrkSwap` (the same piece in another state); works from the map's own models, on any map that has a `WRKMAP` entry |
| `world/s1-farm.js` | Jones Farm (map 22): its id `JNFID`, its error list `jnfErr` (the suites want it empty) |
| `world/s1-farm-2.js` | Corn: the field as the rules know it (`jnfField`, one byte a cell of 8 px), its plants (`jnfPlants`), their pictures, drawing among the view's pieces (`jnfItems`), the dead among the rows (`jnfDead`), the corn over players (`jnfCover`), eyes (`jnfEyes`), soil |
| `world/s1-farm-3.js` | What corn does: stirring and calming, players held at its edge (`jnfHold`), the dead pushing through, shots, aim, being lost in it, cutting (`jnfCut`), its shade on the ground, the small map, the view from inside (`jnfVeil`), sounds |
| `world/s1-farm-4.js` | Farm ground for the Workshop, lanes, laid corn; the barn's, the bay's and the house's walls and roofs, porch posts |
| `world/s1-farm-5.js` | The farm's pieces, all models |
| `world/s1-farm-6.js` | Light `harvest`, the farm's ground as one picture, pond, sun through the barn's boards, lamps and their warm shine |
| `world/s1-farm-7.js` | Marks and shadows that come off the ground, the scarecrow that is never quite where it was (sign text WANDERS), hens |
| `world/kit-desert.js`, `world/kit-woods.js` | Ground that drifts softly from tone to tone (`dsrN`, `dsrCells`: desert sand, red desert, hardpan, dry lake, ballast, needles, meadows) and the desert's plants and rocks as 3D pieces (`dsrStrata`: layered sandstone for boulders, ledges, cliffs) |
| `campaign/garage.js` | The parking garage: where map 18's campaign run starts (`GAR`, numbers in `GART`; `garOK()` says whether a run starts there) |
| `campaign/garage-rush.js` | Its street gate: the generator opens it and a horde runs in until the elevator has shut (`GAR.rs`; `garRush` every frame, `rushPace` how fast they run, `rushAgain` after a life lost, `rushCam` the picture of the gate's camera; the open gate itself: `pgGate`, `pgRampTx`, `pgMoonIn` in `world/s3-garage.js`) |
| `world/perspective.js` | The 2.5D view: `pvMake` at build, `pvBake` (shadows into the background), `pvDraw` each frame (trees, walls, roofs, chimneys), `pvFace_` (one wall face), `pvOcclude` (walls drawn again over whoever is behind them), `pvNorthWall` (a building's north wall: see-through with the player behind it), `pvFade` (roofs lift near players), `pvMini` (trees on the minimap) |
| `world/perspective-props.js` | The 2.5D view's furniture and cars: `pvPropOK` (which ones), `pvPropAdd` (from `cmPaint`: drawn on its own, cut to its solid pixels, side copies), `pvTVAdd` (the TV's cabinet, stand and screen), `pvPropsTake` (from `pvMake`), `pvPropsDraw` (each frame, under the walls), `pvTVDraw` (from `pvAfter`); the wood rail fence (`pvFenceAdd`, `pvFenceDraw`) |
| `world/perspective-models.js` | The 2.5D view's 3D furniture: `PVMB` / `PVMK` (which kinds and how), `pvModel` (the parts from the picture), `pvModelAdd`, `pvModelFit` (out of walls), `pvModelDraw`; open French doors (`pvFrench`, `pvFrenchDraw`); `pvAfter` (each frame after the walls: TVs, furniture, French doors, benches, each clipped to the walls in front of it) The picture cache (Dec 15, the honest rule): `pvCache` (a piece's picture, whole), `pvCachePut` (drawn as painted or moved as one), `pvHonest` (its error: the most any point can be off), `pvPick` (which are painted again this frame: worst first, by real cost, within `pvBudget`), walls cut out at draw time in `pvAfter` (`_dim`: the see-through picture), `PVCN` (counters, switches). |
| `world/perspective-bench.js` | The crafting bench in the 2.5D view: `pvBenchPieces` (a bench level's boxes and wall picture), `pvBenchItems` / `pvBenchDraw` (from `pvAfter`), `pvBenchGlow` |
| `world/perspective-vehicles.js` | Sedans, pickups, the camper van and the school buses as 3D models in the 2.5D view: `pvVehAdd` (from `pvPropAdd`; the shadow into the background), `pvvCar` / `pvvCamper` / `pvvBus` (the models), `PVVP` (props built as models: kind → builder and offset), `pvvExtrude` / `pvvBox` / `pvvRod` / `pvvPainter` (profiles pushed out, boxes, bars between any two points, faces drawn back to front, the tyres before the body so they show only through the arches) |
| `world/perspective-yard.js` | Yard pieces as 3D models (the playground, picnic tables, lamp posts, the lot's double lights, floodlights, the plaza fountain with moving water, the plaza's raised flower beds): `pvpKit` (a piece's bars, boxes, slabs, round walls, columns and discs in draw layers with hooks, and their shadow cast east, `pvpShadow`; `pvpQueue` for a model that is not a prop), `pvpSwing` / `pvpSlide` / `pvpJgym` / `pvpHoop` / `pvpPicnic` / `pvpLamp` / `pvpPLight` / `pvpFlood` (a hoop faces the nearest other hoop, through `PVMD`, the map being painted) |
| `world/perspective-flatroof.js` | Flat roofs in the 2.5D view (roof look `flat`): the membrane picture, the parapet, the rooftop units (`rtu` features) as one model, an open canopy's slab and fascia words |
| `world/warehouse-pieces.js` | The Warehouse's 3D pieces for the 2.5D view (Dec 11): trailers and hatchbacks (`PVVK` builders), yard, dock, warehouse, office and washroom pieces as `PVVP` models; `WHMAPS` opt-in; helpers `whBox`, `whWheel`, `whCone`, `whDrum`, `whBackTo`, `whIn` |
| `world/dock-pieces.js` | The loading docks and the yard (Dec 13): wall styles `dock` and `dockshut` and their 2.5D faces (`dkFace`, numbers `DKH`); a trailer at a dock (`dkDock` finds the door, `dkTrailer` builds it with its back doors swung open and cargo inside, its roof on: the cargo shows through the doors; `DKT`); `wlampyd` (a wall floodlight whose light falls out in the yard, past the wall's lean); `dkSeal`, `dkYardTruck`, `dkLot` (lot lights in three pieces: footing, pole drawn live, heads). `pvAfter` cuts only a dock door's sill and head out of what stands behind it, and rubs dock walls out of a picture in one go instead of a clip per wall piece. |
| `world/store-pieces.js` | Hometown Market's models (Dec 13): `STN` the maps, `STKP` kind → builder, registered like `TWP`; hanging signs (`stHung`, overhead pieces), signs on lintels (`stDept`), `entrysign`, the semi's tractor (`stCab`), the forklift in layers (`stForklift`), wall style `boards` (`STBD`, `stBoardParts`; `pvActClipV2` cuts people only at its boards), the shelving (`stGondolaA`, design A, the owner's pick; `stProd` paints four kinds of product: boxes, cans, bottles and jars, bags). Hanging signs hang straight down (`STHT` 0). |
| `world/market-pieces.js` | Hometown Market's 3D pieces (Dec 11): picture-built fixtures (`PVMB`, `PVMOPT`), `whWallPic`, carts and corrals, street trees, `whWagon` (SUV, van), `whCab`, `whCounterArea` (from `arCounter`) |
| `world/street-pieces.js` | Main Street's 3D pieces (Dec 11): `whStandee`, `whAwning`, `whRoofArea` (from `arRoof`), `whCanopyArea` (from `arCanopy`), ambulance, fire truck, police car, limo; more `PVMB` boxes; `PVTREEO` |
| `world/kit-school.js` | The School's kit pieces: lockers, boards and cubbies along walls, counters (plain, sinks, towels), a kitchen line, the round plaza, a paver walkway, playground sand; the crest and lawn-bit decals; schoolyard grass |
| `world/kit-market.js` | Hometown Market's kit pieces: the market lawn terrain (its props are in `maps/props/kit-props.js`) |
| `world/kit-graveyard.js` | The Graveyard's kit pieces: the `doorshade` effect (a shape crossing behind a barred, glowing door), `hands` (hands clawing out of the ground), `crows` (they fly off with a caw when a player comes near and settle again later; their state is kept per effect in `GYST`), the `stainglass` wall style (its props are in `maps/props/kit-graveyard.js`) |
| `world/kit-forest.js` | The Enchanted Forest's kit pieces: the `woods` shape (dense woods, solid like a pond: people go round it, bullets pass) and the `logs` wall style (a log cabin's walls); effects `fireflies` (a blinking swarm that lights its spot faintly), `owl` (blinking eyes in the trees, hoots now and then: the `owl` sound) and `howl` (wolves far off: the `howl` sound) |
| `world/kit-downtown.js` | Downtown Zombville's kit pieces: the `arena` shape (a stadium's front, solid), `tape`, the `sunshadow` area (a long shadow in low sun), `sunbeam` and `spray` decals, effects `glint` (sun on tower glass), `pigeons` (scatter when you come near: the `flap` sound), `steam`, `litter` |
| `world/kit-stadium.js` | Zombville Stadium's kit pieces: the `bowl` area (the stands all round a field-level floor with round corners: rows of seats, aisles, entry-tunnel portals with exit lights, the padded wall and its ad boards, tunnels out at field level, a press box; solid; `stBowl` works out the plan once), the `gridiron` area (a football field), the `tent` area (a walk-in tent: canvas walls with doors that block walking but not bullets, a tarp floor; its roof is drawn over people (`arTentTop`) and fades while a player is inside or near, a little while a zombie is; its lights on, off or flickering), the `tarp` area, the `bulbs` path (string lights hung between poles, drawn over people, lighting the ground under them), decals `sleepbag`, `blanket`, `medlitter`, `chains`, `toy`. Areas and paths can give light (`lts(o, L)`, called by `cmLightSrc`) |
| `world/kit-park.js` | The City Park's kit pieces: the `tennis` area (court, lines and the net, which stops people: `arTennisColl`) and the `skbowl` area (a skate bowl drawn from a depth field, `arSkD`, so kidney lobes join cleanly), and its decals (skateboards, balls, rackets, dog toys, leashes, paw prints, picnics, ice creams, kites, hopscotch, chalk art) |
| `world/kit-urban.js` | Urban Outskirts' kit pieces: the `overpass` area (`ubOvG` lays out its pillars, `arOverpassColl` makes them solid, `ubDeck` paints the deck once into a canvas cached per area (`UBOV`), `arOverpassTop` draws it over people in 48 px strips that open up round a player under it), the `drypool` and `weeds` areas, and six decals (trash piles, an oil sheen, a cardboard bed, loose boards, a hubcap, beer cans). The skyline's `dawn` look is in `world/kit-areas.js` (`arSkyDawn`; `arSkyWall` draws the wall or hedge for every look) |
| `world/kit-camp.js` | The Campground's kit pieces: the `stage` area (a wooden stage you walk up onto, a banner along the back), the `buoys` path (a buoy line on the water) and decals (a backpack, a duffel bag, clothes, a teddy bear, s'mores sticks, a guitar, a flashlight, a canoe paddle, a camp T-shirt) |
| `world/kit-hospital.js` | Zombville General's kit pieces: the `hfount` lobby fountain, the `elev` elevator car (doors, floor display, call button; the roof escape's car), the roof's `rdeck` deck, `hpad` helipad, `skyl` skylights and `below` (the city far below), the `hwall`, `winbroke` and `parapet` walls, the `ftube` fluorescent light, `softlight`, `sparks`, `alarm` strobe and `hanglight` effects, and eight decals (a biohazard mark, a wet floor, pills, gauze, X-ray film, a syringe, an IV bag, a chart) |
| `world/kit-foundry.js` | The Black Iron Foundry's kit pieces: the `molten` effect (bubbles that swell and pop with a bloop, a bright skin, embers) and the `weldarc` effect (bursts of blue-white light with sparks; its light uses the `weld` flicker, `fdWeld`) (its props are in `maps/props/kit-foundry.js`) |
| `world/kit-highway.js` | Deadway Highway's kit pieces: the highway verge terrain `grass_hwy` and the `headlights` effect (two beams and tail lights on a car; its props are in `maps/props/kit-props.js`) |
| `world/kit-mainst.js` | Main Street's kit pieces: power lines and festival bunting (paths whose lines the game draws over everyone; the background gets only their shadow), the Main Street lawn terrain (its props are in `maps/props/kit-props.js`) |
| `world/map-store.js` | Custom map storage on the device (IndexedDB) |
| `world/custom-maps.js` | Custom maps in the game: map keys, the Free Play list (CML), cmBuild(), painting in draw order, spawning from zones |
| `world/wall-index.js` | Fast wall lookup grid |
| `world/vehicles.js` | Vehicle drawing and walk-behind handling |
| `world/levels-rect.js` | levels from rectangles (terraces, ramps, stairs) for `levels.js` |
| `world/levels-jump.js` | the dead jump down ledges, players hop down (any map with levels) |
| `world/s5-quarry.js` | tables of the pit, white noon, kinds of ground, what of Landfall stays quiet here |
| `world/s5-quarry-2.js` | granite and the machines of the works as models |
| `world/s5-quarry-3.js` | the yard, the camp, boards, tent, house walls inside, drill |
| `world/s5-quarry-5.js` | the pit: its cut walls, stairs, rails, what is painted on its ground |
| `world/s5-quarry-4.js` | what moves: belts, crusher, charges, trucks, nose, whistle; dust, heat, sounds, numbers |
| `world/levels.js`, `-2` | LEVELS: grounds, walls kept as pictures, pieces per level · people, shots, marks, light, aiming |
| `world/s5-cinder.js`, `-2` | Cinder Crown: the crater as a field of basalt columns (`cdrGeo`, also used by its generator), its path kinds · its levels, walls, ways up, crest |
| `world/s5-cinder-3.js` | The lake: stages, rising front, who is caught, surface, light, stream and falls; `cdrSink`, `cdrRope` for the boss |
| `world/s5-cinder-4.js` | Light `cinderdusk`, the painted ground, the world outside the rim |
| `world/s5-cinder-5.js` | Pieces: columns (`CDRCOL`), station, cable car, vents, camera, arch, bridge, steel door |
| `world/s5-cinder-6.js` | What happens: steam, ash, tracks, gusts, stones, burning dead, the warning, what the lake takes, first look, sounds, Game Balance |
| `world/s5-cinder-7.js` | What it leaves behind: burnt terraces, last pools, the bed |
| `world/raid-doors.js` | eight doors as 2.5D pieces in motion: solid exactly where the leaf is, never through a person; glass that breaks; lamps; sounds |
| `world/raid-props.js` | console, loudspeaker horn, alarm lamp, vent, file, case, ammunition crate, first aid; `raidPiece(o)` the state of one; broken concrete |
| `world/s5-throat.js` | Iron Throat: its dark (`irtdark`), floors (every joint, square and crack at its place in the world), the looks of the rooms (`IRTLK`), walls that look like the room they face, windows, the rock |
| `world/s5-throat-2.js`, `-3`, `-4`, `-5` | Its pieces: stencil letters, painted lines and words, lamps, signs, flags, slanted corners, the stand · bunks, lockers, mess tables, turnstiles, laundry, showers, telephones, welded and painted doors, the cave-in · reactor 1, the shaft of reactor 2, fan, pumps, water, half-track, crane, pit, ring, range, vault, lift platform · signal board, switchboard, tape machines, amplifier, war table, great map, portraits, trophies, waiting room |
| `world/s5-throat-6.js` | Power (`irtRun`: how far a reactor or pump runs), light on walls and doors as the lamps come on, guide lines that glow in the colour of the task |
| `world/s5-throat-7.js` | Small things and what lives: steam jets, trays the Night Shift hears, water under current, lamps that give up, the towns' lamps, telephone, the lift's shaft, thoughts, `IRTN` |

### Map Workshop (`src/js/editor/`)

| File | What's in it |
|---|---|
| `editor/assets.js` | The prop browser: names and categories for OB props and HWV vehicles, sprite and thumbnail cache |
| `editor/history.js` | The one undo/redo history |
| `editor/editor-view.js` | Drawing the editor: cached terrain chunks, props, walls, spawns, overlays, minimap, map thumbnails |
| `editor/editor.js` | The editor: layout, the top bar (title bar plus every tool in named groups, `EDTG` / `EDTN`), the library panel (one search over everything, `edFindAll`, or one kind at a time), tools, mouse and keys, save, resize, playtest options |
| `editor/editor-keys.js` | The map editor's bindings: `EDKEYS` (every key: id, section, keys, what it does, when), `EDMOUSE` (the mouse, with the modifier each action uses: `edMod`), `edKey`, `edKeyIs` (a key written as 'Shift+S' matches the key pressed), snapping (`EDSNAPS`, `edSnapOn`, `edShapeStep`, `edSnapSize`), nudging (`edArrow`), Esc step by step (`edEscStep`), hints (`edHintsOf`) |
| `editor/points.js` | Points of a path, the road graph and a polygon collision shape: `edPS`, `edPSsel` / `edPSset`, `edPSDown` / `edPSMove` / `edPSUp`, `edPSIns`, `edPSDel`, `edPSNudge`, `edPSBox`, `edPSFieldsHTML`; polygon helpers `edPolyFrom`, `edShapeNudge` |
| `editor/controls.js` | The Controls panel of the map editor and Prop Studio (`wkCtlOpen`, `wkCtlToggle`, `wkCtlHTML`), built from `EDKEYS` / `EDMOUSE` or `PSKEYS` / `psMouseList` |
| `editor/selection.js` | Multi-select, group move / turn / delete, copy / paste / duplicate, layer operations, solid and collision shapes |
| `editor/panels.js` | The right panel: Properties (one or several things), Layers, Problems |
| `editor/playtest.js` | Playtest with the real game, keeping nothing it earns |
| `props/registry.js` | Props as data (`docs/prop-format.md`): official (`src/props/`), edits of built-in props (`src/props/overrides/`), My props, props carried in maps; all go into `OB` and the 2.5D (`PVPH`, `PVMB`) and light tables; `prShadow` paints their shadows with the map |
| `props/parts.js` | Props built from parts: types, materials, `ppRender` (pixels, no canvas needed), `ppAuto` (ground box and 2.5D), the starts (`PPSTART`) |
| `editor/prefab-files.js` | Prefabs carry their custom props; `.zprefab` files; DUPLICATE, RENAME; official prefabs from `src/prefabs/` (`PFOFF` into `CMPFS`) |
| `editor/prop-studio.js` | Prop Studio (`psOpen`): draw, import, ground box (a box or a polygon: `foot.pts`, `psPoly*`, the map editor's point bindings) and anchor, settings, preview, SAVE/EXPORT, TEST in an arena (`ED.src=='proptest'`: never saved, BACK returns to the Studio) |
| `editor/workshop.js` | The Map Workshop screen: list, new, open, rename, duplicate, delete, import / export, unsaved-changes recovery |
| `editor/workshop-campaign.js` | The campaign dialog: put a map in a free slot with a wave-20 boss, or play it instead of a campaign map (and restore) |
| `editor/kit-view.js` | Drawing kit pieces in the editor: cached area / path pictures, effect frames, fog overlays, special features, point handles, minimap marks |
| `editor/kit-tools.js` | The kit tools: Room, Opening, Area, Path (and road graph), Feature; their tabs, previews and property fields |
| `editor/lighting-panel.js` | The Map panel's Time of day choice and Amount slider (live, one undo step per drag), the editor preview switch |
| `editor/zombie-looks-panel.js` | The Zombie mix section of the Map panel and of a selected spawn zone (presets, groups and outfits, women's share, colour variety, Brutes, horde preview, codes, saved presets) |
| `editor/prefabs.js` | Prefabs: save a selection, place a prefab, the Prefabs tab, your prefabs on the device |
| `editor/prefab-starter.js` | The 33 starter prefabs, laid out after the built-in maps |
| `editor/samples.js` | Sample maps built into the Workshop (`CMSAMPLES`) |
| `world/builtin-maps.js` | Built-in maps made from map files (map 0, Dave's House, `src/maps/suburb.json`): `BIMF`, `bimBuild`, the Workshop's Built-in maps list (`wsBuiltins`), and the first map build at boot |

### Menus and screens (`src/js/ui/`)

| File | What's in it |
|---|---|
| `ui/core-ui.js` | UI helpers: show(), canvas painting for menus, skill tree data |
| `ui/nx-core.js` | Night Ops look for the new screens: the scaled 1280×720 stage (`nxWrap`, `--nxs`), icons, key hints, the shared top bar (`nxTop`: Back, where you are, Main Menu, settings), segmented choices, difficulty, settings-style pages (`nxPage`: options, accounts, online, game balance) and small cards (`nxCard`: your name, new profile, account codes) |
| `ui/hub.js` | The main menu: tab bar (Play, Loadout, Survivors, Progress, Workshop), the Play tab cards, and the frame that shows older screens under the tab bar (`HUBX`, `hubFrame`) |
| `ui/shop.js` | The single-player store between waves: Guns / Gear / Ammo / Health tabs, a grouped list, the picked item with stats against your gun, your loadout and START WAVE (`shopNX`, `SHX`) |
| `ui/run-screens.js` | Pause menu, the leave-the-run dialog (Main Menu and Campaign Map keep the run as a checkpoint; End Run finishes it), and the end-of-run screens with Main Menu / Campaign Map / Next buttons |
| `ui/lobby-screen.js` | The split-screen lobby on one screen (`lobbyNX`, called by `rL()`) |
| `ui/hub-tabs.js` | The main menu's other tabs: Loadout (guns, levels, camos), Survivors (mastery, perk, Play as), Progress (skills with challenges, challenges, leaderboards, titles), Workshop; and the survivor picker (`survsNX`) |
| `ui/split-shop.js` | The split-screen store (`msNX`, called by `mshop()`): a small store in each player's part of the screen with GUNS / GEAR / AMMO / HEALTH tabs, a list and the picked item; each player's tab and pick live in `p.sx`; controller (`msPads`) and keyboard (`msKey`) controls; the info panel for the empty quarter with three players |
| `ui/workshop-forms.js` | The Workshop's small forms: dialogs drawn over the Workshop tab (`wsMod`, Esc / Enter via `wmKey`), the new map card with a preview (`wsNewNX`, state in `WSN`), rename, delete, import problems, the add-to-campaign page (`wcPage`) and its confirm dialog, and picking a map for an empty campaign slot |
| `ui/workshop-home.js` | The Workshop selection screen: one tile per editor (`WSED`), the "being built" page of an editor that isn't in yet (`wsSoon`), tile pictures (`wsArt`, `wsPaint`), the shared unsaved-changes guard (`wsGuard`) |
| `editor/pixel/pe-doc.js` | The shared pixel editor's document: frames as pixel buffers, exact-pixel tools, selections, the floating selection (move, resize, turn, flip), clipboard, undo/redo, revert. No screen code |
| `editor/pixel/pe-color.js` | Its colours: exact RGBA, HEX / RGB / hue-saturation-brightness, the palette of an asset, recents, favourites (`PEC`) |
| `editor/pixel/pe-view.js` | Its canvas: whole-number zoom to 64× with no smoothing, pan, grid, selection outline and handles, what the pointer does with each tool (`PED` is the open editor) |
| `editor/pixel/pe-preview.js` | Its live preview (own clock, reads the frames as they are edited) and the timeline thumbnails |
| `editor/pixel/pe-drafts.js` | Save Draft and the automatic recovery copy (IndexedDB `kv`) |
| `editor/pixel/pe-ui.js` | Its screen: panels, buttons, sliders, keyboard, dialogs, dividers; `peOpen(host)` |
| `editor/pixel/pe-beside.js` | Side by side: a second canvas beside the picture (next / previous / any frame, the original, or the host's `beside` pictures) at the same zoom and pan; a click picks a colour; EDIT THIS ONE swaps (`peBsWhat`, `peBsDraw`, `peBsSet`, `peUIBeside`) |
| `editor/sprite-editor.js` | Sprite Editor: the character library (`seLib`), the pixel editor's host for a character atlas (`seOpen`, `seHost`, `seAtlasCut`, `seAtlasJoin`), the rig-drawn preview (`sePose`, `seWithAtlas`), the reference character (`sePanels`, `seOverlay`), TEST IN GAME (`seTest`), exact PNG export (`sePng`), import, copies and sprites of your own (`SEMINE`) |
| `editor/weapon-editor.js` | Weapon Editor: the weapon library (`weLib`), the pixel editor's host for a weapon (`weOpen`, `weHost`): its picture plus data beside it (`D.ext`: points, class, hold, recoil, numbers), the look read from and worn on the game (`weGameLook`, `weLookOf`, `weWear`), the rig-drawn preview (`wePose`, `weFlash`), the Grip points tool (`wePointer`, `weKey`), the panels (`wePanels`), GAMEPLAY (`weGameplay`, `weSumHtml`), TEST IN GAME (`weTest`), weapon files (`weFileData`, `weFileRead`) and weapons of your own (`WEMINE`) |
| `ui/setup.js` | New game setup for Free Play on one screen (map strip, the survivor with CHANGE opening the picker, difficulty, start wave); Q/E, LB/RB and Esc for the new screens (`nxKey`, `nxPads`) |
| `ui/roster.js` | The survivor roster: the ten starters, then the recruits; who shows and who can be played in Campaign and Free Play (`rsCan`, `rsHas`, `rsList`); portraits (`PORT`, `src/assets/portraits/`) and the tiles every survivor screen draws (`rsGrid`, `rsPic`). See TOOLS "Survivor roster and select screens" |
| `ui/menus.js` | Name screen, main menu, options, pause |
| `ui/map-and-survivor-select.js` | play() / mapGo() / mapStep(), the survivor screen, map descriptions and thumbnails |
| `ui/armory.js` | Armory and challenge screens, gun progress in codes |

### Progression (`src/js/progress/`)

| File | What's in it |
|---|---|
| `progress/skills.js` | Skills and XP |
| `progress/weapon-levels.js` | Weapon levels and camos |
| `progress/challenges.js` | Daily and weekly challenges |
| `progress/mastery.js` | Survivor mastery, perks, titles, badges |
| `progress/survivor-unlocks.js` | Survivor unlocks per map |

### Gameplay (`src/js/game/`)

| File | What's in it |
|---|---|
| `game/waves-and-shop.js` | Run start, waves, the shop, game over, zombie spawning (spawnZ, mk) |
| `game/pickups.js` | Items on the ground, pickups, floating text |
| `game/combat.js` | Damage, explosions, acid, line of sight, targeting |
| `game/player.js` | Player input (keyboard, mouse, touch, controller) and player update |
| `game/update.js` | The main per-frame game update (zombies, bullets, waves) |
| `game/drop-table.js` | Drop chances per zombie / boss (DROPT, DROPG) |
| `game/stages.js` | The last act of a map as a registered stage: `stgReg({id, map, build, start, w20, go, upd, life, back, again, lv, left, end, quiet, view, over, hud, pay, win, dev, devs})`, one state `STG`, helpers `stgNew stgAsk stgFree stgClear stgUp stgOpen stgWin`, `noHurry()`, and per map `STGI[map] = {goal, boss, small, sub, lob, done}` for the briefing, the lobby and the campaign map. Bosses, raids and endings plug in here, so the shared files (waves, lobby, escape, shop, pause, map screen) never name them |

### Drawing (`src/js/render/`)

| File | What's in it |
|---|---|
| `render/sprites.js` | Zombie and survivor sprite atlases + drawing, wave boss drawing (`zFr` picks a sprite zombie's frame, `zsp` draws it) |
| `render/shadows.js` | Shadows: every character and enemy casts its own sprite, blacked out (`csSil`, one copy per sheet) and laid flat from its feet away from the light, in one pass under everybody (`csDraw`, called by `drawW` before the zombies and players). Length and darkness by the map's time of day (`CST`; no lighting counts as day), straight down and short on a lamps-only map or under a 2.5D roof (`csAt`; walking in or out from under a roof, it swings round over `CSF` seconds, kept on the character as `_csk`). Zombies and bosses from `zFr`, players from `pfr` (body and gun), survivor bosses through `svBody` with `o.img`; mounts, vehicles and sprite-less bosses get an oval (`csBlob`); ghosts and zombies climbing out get none. Reads only; changes nothing |
| `render/world-and-hud.js` | Drawing the world and the HUD |
| `render/survivor-colours.js` | Survivor colour variants |
| `render/camos.js` | Camo pattern rendering; `gunOnly` / `paintGuns`: gun pictures without the survivor's arm (`canvas[data-gn]`, used by the store) |

### Split screen (`src/js/multiplayer/`)

| File | What's in it |
|---|---|
| `multiplayer/helpers.js` | Split screen: player setup, respawn, camera |
| `multiplayer/lobby.js` | Split-screen lobby |
| `multiplayer/shop-and-game-over.js` | Split-screen shop and game over |
| `multiplayer/split-screen-draw.js` | Split-screen viewports, minimap, HUD |
| `multiplayer/campaign-map-pick.js` | Split-screen campaign map picking |
| `campaign/custom-campaign.js` | Custom maps in the campaign: the free slots, their bosses, replacing a built-in map, custom-map progress (A.cmc) |

### Input (`src/js/input/`)

| File | What's in it |
|---|---|
| `input/controllers.js` | Gamepads and controller menu navigation |
| `input/aim-reticle.js` | Mouse / right-stick aiming reticle |

### Accounts (`src/js/accounts/`)

| File | What's in it |
|---|---|
| `accounts/profiles-and-codes.js` | Profiles and account transfer codes |

### Test mode tools (`src/js/dev/`)

| File | What's in it |
|---|---|
| `dev/map-publish.js` | **Developer only** (`@dev` in `modules.txt`, left out of public builds): EDIT OFFICIAL, SAVE DRAFT, PUBLISH and VERSIONS for official maps. It talks to `tools/dev.js` (`ZDDEV`). |
| `dev/git-push.js` | **Developer only** (`@dev`): the PUSH TO GITHUB panel (`gpOpen`), via `tools/dev.js` and `tools/lib/git-push.js` |
| `dev/prop-publish.js` | **Developer only** (`@dev`): Prop Studio's PUBLISH, EDIT A BUILT-IN PROP and REVERT (`psDevTop`, `psDevList`, `psDevEdit`), via `tools/lib/prop-publish.js` |
| `dev/sprite-publish.js` | **Developer only** (`@dev`): the Sprite Editor's APPLY TO THE GAME and RESTORE THE GAME'S ORIGINAL (`seDevFile`, `seDevOn`, `seDevSummary`), via `tools/lib/sprite-publish.js` |
| `dev/weapon-publish.js` | **Developer only** (`@dev`): the Weapon Editor's APPLY TO THE GAME and RESTORE THE GAME'S ORIGINAL (`weDevFile`, `weDevOn`, `weDevDiff`), via `tools/lib/weapon-publish.js` |
| `dev/test-code.js` | Test code entry, unlock-everything backup/restore |
| `dev/spawn-diagnostics.js` | Spawn diagnostics panel (test mode, PC) |
| `dev/test-switches.js` | Test mode on/off switches and infinite health |
| `dev/picture-check.js` | Test mode's 2.5D picture check: `pvChk` (called by `pvCache` when the switch `pvc` is on), `pvChkCmp` (two pictures compared edge by edge), `pvChkText` (the frame meter's lines), `PVK_` (the running numbers) |
| `dev/balance-editor.js` | GAME BALANCE editor and settings codes |
| `dev/balance-presets.js` | Balance presets window: L in a run (test switch Balance presets key), arrows load presets mid-level, Shift+L swaps back |
| `dev/test-room.js` | Also the Workshop's test area for every player (`trStart({ws: 1, …})`: TEST IN GAME in the Sprite Editor; stays in public builds). The Test Room (GAME BALANCE → TEST ROOM): a playtest of `src/maps/testroom.json` with every gun, endless ammo, no waves and keys that make zombies |
| `dev/character-lab.js` | The Character Lab (GAME BALANCE → CHARACTER LAB): a zombie look part by part in every direction and animation, a horde from any mix, warnings (`zlCheck`, `zlCheckAll`; `tools/chars.js check-parts`) |

### Workbench & Blueprints (`src/js/crafting/`)

| File | What's in it |
|---|---|
| `crafting/blueprints.js` | `BPG`, every tunable number (blueprint price per tier, bench upgrade costs, section multipliers, replay %, Hard bonus, break length, craft times; Game Balance → Blueprints edits them). Weapon tiers (`WP[i].tr`: 0 Start, 1–5 = campaign sections), each account's blueprints `A.bp`, bench level `A.bl` and `A.bpv` (accounts from before get the tiers of sections they had cleared, `bpGrant`), account-code field (`bpEnc` / `bpDec`), Zombie Pts earning (`zpRun` marks first clears at the start of a run, `zpEarn`, `zpNote` for the end screen), Scrap helpers (`scr()` HTML, `scrNut()` canvas) |
| `crafting/benches.js` | `BN`, the benches of the map: `bnPlace` (Workshop pieces `HS.BNP`; else 1 bench by the player start and, on maps over 6.5 / 9.5 M px², 2 / 3 benches in the middle of the other regions of reachable ground), the bench art for levels 1–5 (`bnArt`, made from the Workbench prop plus pegboard, chest, cabinet, lamps and a better sign each level), drawing (`bnDraw`, `bnTop` prompts and progress rings, `bnArrow`), walking up (`bnNear`, `bnUse`, `bnOpen`, `bnLeave`), mid-wave ammo crafting (`bnCraft`, jobs in `p.bj[bench]`, `bnUpd`), the minimap (`bnMini`) and the Map Workshop's Crafting Bench piece (`OB.craftbench`, drawn by the game, not painted into the map) |
| `crafting/break.js` | The break between waves (`BRK`; `brkStart` does the old wave-cleared bookkeeping, `brkTick`, `brkEnd`, `brkRdy`), the countdown (`brkHud`), the buttons over the game in `#bx` (`bnDom`: READY, the touch bench button) and keys / controllers while playing (`bnKey`, `bnPads`) |
| `crafting/blueprints-tab.js` | Progress → Blueprints: the workbench and its upgrade, every tier's blueprints, buying (`bpTab`, `bpBuy`, `bpUp`) |

How it fits: a cleared wave calls `brkStart` (game/update.js) instead of opening the store. The game keeps running; at a bench `bnUse` opens the store (`shop()`: one player gets the full store in mode `'shop'`, where the countdown keeps going; in split screen each player gets their small store over their part of the screen, in `#bx`). The Guns tab only lists guns with a blueprint (`shVis`); `buy()` refuses the others. During a wave a bench only makes ammo for the gun in hand (or the next carried gun that takes ammo), 10 s minus 1.5 s per bench level; finished ammo waits on the bench and is collected when its player comes back. The store's money is still `p.cash` in the code; everything the player sees calls it Scrap.



| File | What's in it |
|---|---|
| `campaign/modes.js` | Campaign / free play mode, map order, campaign end screens |
| `campaign/lives.js` | Campaign lives |
| `campaign/wave-replay.js` | A restarted wave replays the same zombies |
| `campaign/life-lost.js` | "You were eaten" screen |
| `campaign/sections.js` | Campaign sections (SEC) and progress |
| `campaign/escape.js` | The roof escape: Zombville General's ending (after the wave-20 boss, the elevator to the roof, the run for the helicopter) |
| `campaign/map-screens.js` | Campaign map navigation (cMap, cGo, cPick, slots) and the painted world art (`cWorldArt`) |
| `campaign/world-map.js` | The campaign on one world map: whole-world view and a camera that zooms into a section with its neighbours still around it; pins, labels, the side panel |

### Characters (`src/js/chars/`, branch `chars-dave`)

| File | What's in it |
|---|---|
| `chars/pixels.js` | Pixel buffers shared by the game, the art tools and the tests: blit, limbs with pixel-art shading, outlines, RotSprite-style turning (`px*`) |
| `chars/rig.js` | The character system: `CRDEF` characters (Dave, Bill: `src/assets/chars/<id>.png` + `.json`; a survivor with an entry is also drawn this way as a boss, `CRBP`), `CRG` gun grips, `crTick` (facing, walk by distance), `crSnap` (one pose), `crPaint` / `crPic` (one picture per player), and wrappers on `drawP`, `muzzle`, `csP`, `updP`; F8 switches old/new. See docs/TOOLS.md. |
| `chars/zombie-parts.js` | Zombie looks' part pictures (`ZLP`: heads, tops) as text rows, 5 drawn directions |
| `chars/zombie-looks.js` | Zombie looks: colour ramps, outfits and map pools (`ZLRAMP`, `ZLOUT`, `ZLPOOL`), seeded dealing per wave (`zlWave`, `zlDeal`, `z.lk`), the rig for legs and reaching arms, baking into one shared page with its shadow page, the cache, and `zlFr` (wraps `zFr`, `zFeet`, `mk`) |
| `chars/zombie-pools.js` | Zombie mixes for maps and spawn zones: the spec (`zombieLooks` / a zone's `looks`), `ZAP1-` codes, presets (`S.zap`), `zlPoolAt` (the pool a new zombie is dealt from), preview helpers (`zlPvDraw`, `zlPvHorde`) |
| `chars/zombie-bodies.js` | Generated by `tools/gen/zombies/from-atlas.js`: zombie bodies from ChatGPT atlases (`ZLBODIES` → `ZLP.body`, ramps in `ZLRAMP`) |
| `chars/garrison-looks.js` | Zombie looks `garrison` and `kitchen`: uniforms, helmets, caps, a cook's hat |

### Raids (`src/js/raid/`)

| Module | What it does |
|---|---|
| `raid/raid-numbers.js` | `RAIDN`, `raidD` (a number by difficulty), `RAIDLATER` (what a map's module wants done once the raid's files are there) |
| `raid/raid-music.js`, `raid/raid-sound.js` | three tracks; hum of the air and the reactors, far sounds, klaxon, knocks |
| `raid/raid.js` | the engine: plan, conditions, rooms and who sees them, doors, encounters, reactors, bosses, checkpoints, tasks, things to press, cases; registers as a stage (`game/stages.js`) |
| `raid/raid-voice.js` | the loudspeaker: lines, plate, horns, its voice without words |
| `raid/raid-cards.js`, `raid/raid-files.js` | sixteen papers drawn by code; reader, album, title Well Read, account code |
| `raid/raid-hud.js` | covers over rooms not seen, task line, bars, arrows, prompts, test mode |
| `raid/raid-light.js` | lamps of a room, light through doors, the alarm |
| `raid/raid-map.js` | the line on the floor, the little map, the big one (M) |
| `raid/raid-escape.js` | the way out: clock, what falls, lava over the real floor, gates, the dead that run along, its ending |
| `raid/raid-save.js` | a run kept, CONTINUE, what is carried into the next half |
| `raid/raid-balance.js` | the Game Balance tab |
| `raid/plan-throat.js`, `raid/plan-throat-map.js` | What happens where in Iron Throat; its rooms (written by the map's script, not by hand) |

### Bosses (`src/js/bosses/`)

| File | What's in it |
|---|---|
| `bosses/survivors.js` | Survivor bosses: stats (SVS), shared AI, the first survivors, drawing; their speech bubbles (`svSay` sets one, `svTalk` draws them all and the beaten boss's line, after the roofs and the lighting so a roof or the dark never hides one) |
| `bosses/officer-ray.js` | Officer Ray boss |
| `bosses/girl-horseman-mechanic.js` | Abigail, the Headless Horseman, the Mechanic |
| `bosses/ice-cream-and-fire-chief.js` | Ice Cream Man and Fire Chief (vehicle bosses) |
| `bosses/penny-and-mayor.js` | Penny and the Mayor |
| `bosses/cruiser-drive.js` | The Mayor's cruiser driving like a car: `crGrid` (the roads as a grid, obstacles grown by half the car), `crPath` (A* route), `crDrive` (steering with a turning circle, its box tested each step), `crTurnPlan` (three-point turns), `crFree` (last resort); numbers in `CRUZ` |
| `bosses/truck-drive.js` | The Ice Cream Man's truck and the Fire Chief's engine driving (Dec 22): `tdGrid` (distance to anything solid, distance to the road's edge), `tdField` (the way over the roads), `tdPlan` / `tdSeek` (a search over short pieces of driving with the whole truck), `tdTurn` (turning round), `tdDrive`, `tdOn` (rails where the roads are too tight); numbers `TRKD` |
| `bosses/truck-models.js` | Both trucks as 3D vehicles in the 2.5D view: `TMK`, `tmDraw`, `tmTurret` (the cone, the cannon), `tmPark` / `tmUnpark` (the truck left behind is a solid standing piece, the Mayor's cruiser too), `tmBeside` |
| `bosses/quarterback.js` | Buck the quarterback (Zombville Stadium's survivor, 18): the charge with a ghost football team in lanes beside him (`QBG`, `QBF`; their lanes drawn on the ground while they crouch, `qbDrawS`; each runner tackles for 2, `qbTackle`), the minigun that turns toward the player slowly (`qbMz`), the two-minute warning at half health, the ghostly copy of his frames (`qbGhostImg`), sounds |
| `bosses/watts.js` | Dr. Watts (Zombville General's survivor, 19): the four phases (`wtCut` stops a hit at each threshold), the attack rotations (`WTR`, `wtPick`, `wtGo`), Electric Shots, CLEAR!, Anesthesia (canisters `WCN`, clouds `WCD`; `P.an` slows a player in `game/player.js`, lingering `P.anl` s after he leaves the gas, `wtDaze` draws it), floor grids (`WGR`, Critical Overload's; Code Blue, which used them too, was taken out), Emergency Transport (beds `WBD` down corridors, `wtLanes`), the power zones and outages (`WTZ`, `wtPow`, `wtDark`), the Life Support 3000 (the transformation `wtTf`, the arms `z.ar` each aimed on its own shoulder, Dual Defibrillators, Shock Barrage, High Voltage, Emergency Grounding, Critical Overload `wtCO`), shockwaves `WCL`, the defeat (`wtDown`, `wtKN`, `wtUnlock`), drawing (after the light: `wtLit`), lights (`wtLights`) and sounds; all numbers in `WTC` |
| `bosses/george-numbers.js` | `GEC`: every number of George's fight (its own module, early: Game Balance needs it at load) |
| `bosses/george.js` | George on his sea monster Gill (Port Mortem's survivor, 29; both names stand-ins): `GEO` with its phases wait, enter, again, fight, panic, run, sail (`geoUpd` runs in place of the wave timer); `geoTake` (wave 20 without a spawn: the scene waits in the yard's middle), `geoScene`, `svGeorge` and the attacks `GEOA` (rush, sweep, flop, jet, toss, chum), `geoBeat` / `geoFlee` (the panic, the wall, the dive), `geoRun` (George leads to the boat), `geoSail` / `geoWin`, a life lost on the way (`geoLife`), drawing (`geoDraw`, `geoRider`, `geoHeld`), sounds. A yard whose blocks were moved has no ring: he comes on foot (`z.gil` not set) and the map ends as usual |
| `bosses/sea-numbers.js` | `SEAC`: every number of the ocean fight (early: Game Balance needs it at load) |
| `bosses/sea-boat.js` | The SOLE SURVIVOR at sea: deck coordinates (u to the bow, v to starboard) and back (`seaW`, `seaD`), where feet can go (`seaKeep`, `seaThrow`), how she handles and rocks (`seaDrive`, `seaRock`, `seaKnock`), her model and its drawing |
| `bosses/sea-water.js` | The open sea, worked out for every frame: swell, foam map, palettes, what lies in the deep (and a whirlpool, `seaPool`, that version 2 of the fight does not use) |
| `bosses/sea-draw.js` | The software renderer for a huge figure (meshes on bones → cells with depth) |
| `bosses/sea-gill.js` | Gill's figure at sea (five times the small one: `SEAGZ`), his rig (head out of a few numbers, a body of `SEANR` rings along a line of places, hands), his picture under, behind and before the boat |
| `bosses/sea.js` | `SEA`, the level (`seaBuild`, no map file), the wheel, carrying everybody (`seaCarry`), wake and spray, the camera, the order of drawing |
| `bosses/sea-over.js` | Over the side and back: `p.thr` (in the air), `p.ov` (in the water, swimming, climbing), `p.grb` (in his jaws), `p.hh` how high somebody is drawn; `seaHurl`, `seaOver`, `seaOverUpd`; `seaUpon(p)` in sea-fight.js = stands on her deck |
| `bosses/sea-fight.js` | His mind: how he swims (`seaSwimBy`, `seaRoam`; his body follows his head's path, `seaSpine`), the warning (`seaWarn`), the attacks `SEAK` (rush, tail, snatch, leap, under, wave, hunt, roar), who is hit (`seaSmite`), where he can be hit (`seaSpots`: things of type 15 in `zs` with `sea` and `part`), openings, moods |
| `bosses/sea-deep.js` | `SEAK.deep`: he vanishes, then one great blow; his body standing out of the water like a tower and falling (`seaTower`, `G.tw`), everybody off (`seaCrash`), bubbles (`seaBub`), the dark edge of the picture (`SEA.qt`, `seaHushDraw`), `seaGoneQ()` = he is gone just now |
| `bosses/sea-float.js` | What drifts on the open sea (`SEA.FL`, kinds `SEAFLK`): models that lie in the water, rock, are cut off at the waterline; pushed by the boat and by Gill (`seaFloUpd`), by a splash (`seaShove`), by a swimmer (`seaFloPart`); the field runs on for ever (`SEAFLR`) |
| `bosses/sea-scene.js` | From `seaStart` (called at the end of `geoSail`) to `geoWin`: calm, omen, rise, fight, again, end, cross; George aboard, gulls, crates, the swimming dead (`z.swm`, `z.brd`; `seaHands`: they wait while one is needed at the wheel), weather, a lost life, test mode's key and what he does next (`seaNext`) |
| `bosses/sea-show.js` | Marks on deck and water (`seaMarks`: lane, bands, spots), the warning on the screen's edge (`seaWarnHud`), the rail's glow, shadows, the wave's mesh, rain, the screen's words, fish finder, one picture in split screen, sounds, loops, two tunes (`MUS.seacalm`, `MUS.seaboss`) |
| `bosses/jones-numbers.js` | `JNFE` (every number of the fight) and `JNFC` (every number of the corn); early, Game Balance needs them at load |
| `bosses/jones-machine.js` | Betsy: her model, what she covers, what she goes through, how she finds her way, steers and drives |
| `bosses/jones.js` | Farmer Jones (Jones Farm's survivor, 30; a stand-in look): `JNFJ` with its phases wait, scene, again, fight, end, done (`jnfEnc`, before the wave timer); `jnfTake` (wave 20 without a spawn), `jnfScene`, `jnfBurst`; the fight `jnfFight` with the states `JNFA` (drive, aim, charge, again, stall, jam), siege and ram, chaff, bales, shotgun, ammunition; `jnfClear` (a lost life), `jnfEnd` / `jnfWalk`, headlights, HUD, sounds |
| `bosses/kirk-numbers.js` | `KRKE`: every number of the last battle; early, Game Balance needs it at load |
| `bosses/kirk-draw.js`, `bosses/kirk-show.js` | Kirk's figure (flying sheet, armless figure with arms, mace; poses in `krkFig`), what he holds, lightning · sounds and four tunes |
| `bosses/kirk-fight.js` | His mind: where he keeps, what comes after what (`KRKR`), bars, stuns, supplies, what is on its way (`krkHaz`: cracks, lightning, rolling cars, the mace), marks on the ground, light |
| `bosses/kirk-moves.js` | The moves (`KRKA`), who he sees (`krkSees`), the way on foot to the next good spot (`krkWalk`) |
| `bosses/kirk-scene.js` | `FNL`: the road, the walk, his arrival, lost lives, his end, the screen; hooks into start, update, benches, result screens |
| `bosses/bill.js` | Bill (Dave's House's survivor, 2): `svBill` runs his fight. Dodge rolls (`blThreat` finds a player bullet on course to pass close in the next moment; a roll comes off `BLC.dc` of the time, sideways to the bullet, `blRollA`, with no invulnerability; `blDraw` tumbles him), shooting from cover (`blCover` finds a corner near the player: a spot that sees them a step from one that doesn't; he ducks, peeks and shoots, ducks back; a corner that doesn't work sends him on for a bit), the jog over from the garage (`z.hj`), his lines as speech bubbles (`BLL`: coming out, `blOut`; a taunt now and then and at half health; beaten, `KN.ln`) |
| `bosses/ken.js` | Ken the welder (the Black Iron Foundry's survivor, 17): his MIG gun's lightning (survivor-boss bullets `ep` with `lb`, drawn as one bolt from the torch tip to the head until they hit; the whole bolt hits anyone it crosses, `knOn`), the black burn marks where they hit (`KSC`), three bolts at a time from half health, their light on dark maps (`knLights`), sounds |
| `bosses/petra-numbers.js` | `PTRE`: every number of the temple guardian (Game Balance tab "Petra, the temple guardian") |
| `bosses/petra-draw.js` | the renderer for stone figures (`ptrMk`, `ptrTx`, `ptrRas`, `ptrInk`), her three layers, her broom, bones and poses (`PTRPS`) |
| `bosses/petra.js` | the encounter's core: what a shot is worth, layers and plates, how she walks round stones, the run's ray, crashes and stuns, supplies, the dead |
| `bosses/petra-moves.js` | her moves (`PTRA`), the jumping floor, the gaze's shadows, rolling drums, small guards, roots |
| `bosses/petra-show.js` | drawing in the game: hiding behind pillars, light, marks, plates in the air, stands and statues (kinds `ptrstand`, `ptrguard`), gates, gaze, dark |
| `bosses/petra-sound.js` | her sounds, tunes `ptr1`, `ptr2` |
| `bosses/petra-scene.js` | lines (`PTRLN`), stage `petra`, arrival, bars and hints, life lost, end, test mode; Petra's perk SET IN STONE |
| `bosses/panic-numbers.js` | `PNCE`: every number of General Panic (Game Balance tab `pnc`); `pncC()` the numbers as they hold now (Easy: one beat more warning) |
| `bosses/panic-band.js` | his band (`PNCTN`, `pncBand`) and his sounds |
| `bosses/panic-draw.js` | his sheet with the medals that come off (`PNCMD`), his men as zombies (`zFr`, `zFeet`), flags, the fallen, the glass, the hall's lamps while he is about |
| `bosses/panic-march.js` | the companies, orders and how he picks them, HOLD THE LINE, crowd, the fallen flag |
| `bosses/panic-moves.js` | he himself: medals, moves (`PNCA`), the column, the squares (`PNCSQ`) |
| `bosses/panic.js` | the fight: beat, parts, arrival, changes, end, words, floor marks, screen, test mode, `RAIDBOSS.panic` |

### Tutorial (`src/js/tutorial/`)

| File | What's in it |
|---|---|
| `tutorial/tutorial.js` | Tutorial: Dave's house on map 0 (`tutGeo`: the house's long block, its front and patio doors, the doors kept shut until the lesson ends) |

### Weapons (`src/js/weapons/`)

| File | What's in it |
|---|---|
| `weapons/ammo-and-inventory.js` | Inventory, ammo types (AMI), magazines (MAG), reloads, ammo HUD, reload sounds |
| `weapons/weapon-custom.js` | Weapons as editable data: `WXF` (the editable numbers, their ranges and explanations), `wxGet` / `wxPut` / `wxKeep` / `wxBack`, an exact look on a gun (`wxLook`, `wxLookKeep`, `wxLookBack`), weapons added to the game (`WXBASE` = the tables' own count, `WXNEW`, `wxAdd`, `wxIsNew`, `wxLate`), a gun's picture for the store and menus when it has an exact one (`wxPic`, `wxPicDraw`), and applying `WPED` at load (`wxArt`, `WXORIG`) |
| `weapons/chickens.js` | The Crossbow's bolts and the Chicken Gun's rubber chickens: hunting, eating, ballooning, popping, blood splatters, their sounds |
| `weapons/bows-and-lightning.js` | The Blastbow's bolts that stick, blink faster and faster and blow up; Death Row's chain lightning; the Firebow's burning zombies; their drawing and sounds |
| `weapons/life-saver.js` | The Life Saver's hearts: flying through zombies, bouncing off walls, healing a friend or the shooter, reviving a friend who is down; drawing and sounds |
| `weapons/bubble-cannon.js` | The Bubble Cannon's bubbles: the burst, floating and drifting, bouncing off walls, popping in a water splash that hurts nearby zombies, wet patches; drawing and sounds |
| `weapons/fire-hose.js` | The Fire Hose: the cone of flame (damage while it touches, walls block it), the afterburn (using the Firebow's burning), flame puffs, the pilot light, the light it gives on dark maps (`fhLights`); sounds |
| `extras/extras.js` | Extras: store items that aren't guns, in their own slots (2 a player, apart from the 4 weapon slots): `EXI`, buying and selling, the store buttons and EXTRAS slots (single-player and split-screen stores), older saves |
| `extras/headlamp.js` | The Headlamp: on/off (F, controller B, the LIGHT button, the store), the strap and lamp drawn on the survivor's head, its beam as a light on dark maps (`hlLights`) and a faint beam cut by walls in daylight (`hlDraw`); sounds |
| `weapons/secret.js` | The four guns one finds: who is secret (`arsIs`), who only shoots like one (`arsK`: also a weapon made from one in the Weapon Editor), finding and keeping (`arsFound`, `arsBench`), a gun that needs no ammunition (WP `na`), what every list says before and after, `ARSN` and its lines in Game Balance, the moment on the screen |
| `weapons/secret-2.js` | Their trigger (round `inp`, `ckOK` and `updP`), damage (`arsDeal`), breaking props, wrecks and corn; Final Notice (`arsRail…`) and Return to Sender (`arsMace…`) |
| `weapons/secret-4.js` | Cold Case (`arsCold…`, `arsFreeze`, `arsShatter`, frost, fires put out) and Power Trip (`arsArc…`, `arsBurst`) |
| `weapons/secret-5.js` | Their sounds: one-shots (`SF`), and those that go on (`arsLoop`: hum, whirr, breath, crackle) |
| `weapons/secret-3.js` | Their pictures by code (from the side and from above), holds, falls, the dark shapes, the picture of the found moment |
| `weapons/secret-6.js` | What they do, drawn: line and hole, mace and swing, breath, frost, ice figures, splinters, arc, burst, hair on end; lights on dark maps; what is lit on the guns; bars beside the ammunition |
| `weapons/secret-late.js` | Hooks that must load after the zombies: what a hit does to an ice figure, figures that stand still, how they are drawn, falls and stagger, how a survivor holds the mace |

**Adding a gun.** A gun that fires like an existing one needs no code: make it in the Weapon Editor and use FILE… → ADD TO THE GAME (`wxAdd` in `weapons/weapon-custom.js` gives it a copy of its source's row in every table below, then its own numbers and picture from `data/weapon-edits.js`; `docs/WORKSHOP-EXPANSION.md`, Phase 5). A gun with a new way of firing is added by hand: a gun is its index in `WP`; give it an entry at the same index in `AMT`, `MAG`, `RLT`, `RLS`, `FSN` (`weapons/ammo-and-inventory.js`) and `MZ`, `FS` (`render/sprites.js`), and a frame in every survivor's `PS[ci].gun` (it is also the store and armory picture). Keep the arm pixels exactly as in the other gun frames, or `armMask` (camos) changes. Levels, camos, the store, the inventory and the GAME BALANCE guns tab pick it up by themselves. Gun progress codes accept 11 guns or more (`gDec`), and Outbreak stays at 11 Gold guns (`OBK`).

### Phones and saves (`src/js/system/`)

| File | What's in it |
|---|---|
| `system/phones-checkpoints-crashlog.js` | Low-memory mode, checkpoints, crash log |

### Online (`src/js/online/`)

| File | What's in it |
|---|---|
| `online/supabase.js` | Online accounts, cloud saves, leaderboards |

### Zombies (`src/js/zombies/`)

| File | What's in it |
|---|---|
| `zombies/spawn-system.js` | Zombie classes (ZC), caps and schedule (ZCFG), campaign sections, spawn manager |
| `zombies/special-behaviors.js` | Exploder, Healer and Rotwood behavior and drawing, split-screen kill cash |
| `zombies/spread.js` | Zombies fan out in open ground and push apart instead of chasing in single file (ZSPR, zSpreadA, zSep) |
| `zombies/spawn-near.js` | Zombies appear within walking reach of the player they are after (ZSPN, zsPick): part crawl out of the ground (zRise, the crawl-out drawing zRiseDr, holes left behind ZHL), the rest from the map's spawn points in that band or the ring just off the screen |
| `zombies/unstuck.js` | Zombies caught on a corner, tree or wall squeeze past (a slim body, walking the middle of each path square), side-step, and at last are lifted onto an open square (ZUN, zUnst); a zombie held up by another just waits; the "Show stuck zombies" test switch (zStkDr) |
| `zombies/wave-size.js` | Wave size formula and per-map % |
| `zombies/dynamic-waves.js` | Dynamic Spawning V2 (experimental, test mode): wraps the wave manager when on; off = legacy. See docs/TOOLS.md |
| `miniboss/schedule.js` | V2 campaign: the mini-boss introduction scheduler (all by level 15), unlock records, validation, preview. See docs/TOOLS.md |
| `miniboss/elites.js` | V2 campaign: tier 1-2 elites of introduced archetypes in regular waves (chance, stages, gaps, arrival, warning, pay). See docs/TOOLS.md |
| `miniboss/freeplay.js` | V2 free play (archetype policy, its elites, caps on health growth) and the co-op controls for 1-4 players. See docs/TOOLS.md |
| `dev/spawn-lab.js` | Test mode: the Spawning Lab (lab runs at any level / wave, F4 / F6 / F7), combat diagnostics, presets for the V2 tabs. See docs/TOOLS.md |

### Mini-bosses (`src/js/miniboss/`)

The new wave bosses (docs/TOOLS.md "Mini-boss framework"; the definition format: docs/BOSS-FORMAT.md). Loaded before `game/drop-table.js` (their tiers are `ZT` entries).

| File | What's in it |
|---|---|
| `miniboss/defs.js` | `MBG` shared settings and the switch, the registry (`mbArch`, `MBA`, `MBT`), `MBE` encounters, field-table helpers |
| `miniboss/core.js` | One boss: state machine, targeting, armour, weak-point spots, stagger, walls at the feet, props, status effects, `mbForce` |
| `miniboss/abilities.js` | The ability library `MBAB` (melee, shockwave, guard, buff, reposition, throw, hazard) and each kind's field table |
| `miniboss/rules.js` | Behaviour rules: conditions `MBCOND`, events, `mbRulePick`, `mbRun`, `mbEvent` |
| `miniboss/format.js` | The boss definition format: field tables `MBF`, `mbCheck`, `mbLoad`, `mbExport`, `mbHash`, the community store |
| `miniboss/juggernaut.js` | The Juggernaut family's definition (Juggernaut, Behemoth, Titan) |
| `miniboss/crusher.js` | The Crusher family's definition (Crusher, Earthshaker, Cataclysm) |
| `miniboss/charger.js` | The Charger family's definition (Rampager, Stampede, Annihilator); the `charge` ability itself is in `abilities.js` |
| `miniboss/artillery.js` | The Artillery Mutation family's definition (Mortar, Bombardier, Siegebreaker); its abilities (`spray`, `cloud`, acid throws) are in `abilities.js` |
| `miniboss/wallcrawler.js` | The Wall Crawler family's definition (Stalker, Ravager, Nightmare); wall crawling (`mbClimb`) is in `core.js`, the `pounce` in `abilities.js` |
| `world/kit-core.js` `cmCeilBoxes` | Where a map has crawlable ceilings (game `HS.CEIL` and the Workshop's hatching); the Crawlable ceiling / No ceiling features |
| `miniboss/broodmother.js` | The Broodmother family's definition (a giant spider; working tier names); its brood is the `summon` ability, its body `mbSpider` in `draw.js` |
| `miniboss/overlord.js` | The Overlord family's definition (Overlord, Dominion, Hive Mind); its horde abilities (`empower`, `flank`, `revive`, `bolt`) are in `abilities.js`, buffs on zombies and their cleanup in `core.js` |
| `miniboss/harpy.js` | The Harpy family's definition (Harpy, Screecher, Banshee); flight (`mbFlight`) is in `core.js`, the `scream` in `abilities.js`, wings and the daze overlay in `draw.js` |
| `miniboss/burrower.js` | The Burrower family's definition (Gravedigger, Lurker, Undertaker); burrowing (`mbBurrow`) is in `core.js`, the `pull` in `abilities.js`, the mound in `draw.js` |
| `miniboss/berserker.js` | The Berserker family's definition (Berserker, Frenzy, Bloodrage); its rage meter (`mbRageAdd`, `mbRageTick`) is in `core.js`, the `grab` in `abilities.js`, the grab prompt in `draw.js` |
| `miniboss/encounters.js` | `mbPlan` and the wave hooks |
| `miniboss/draw.js` | Placeholder body, telegraphs, weak points, bars, status rings, fallen bodies, draw order by feet (every character), overlays |
| `miniboss/art.js` | Sheet art (the Juggernaut family): `MBART` atlases and animation tables, `mbArtPose` (state → animation and frame), `mbArtDraw`, the held zombie in the fist, death frames, Game Balance rows |
| `dev/miniboss-panel.js` | Game Balance → Mini-bosses rows (from the field tables) and the Test Room's mini-boss panel (`@dev`) |
| `dev/miniboss-examples.js` | Example definitions for the panel, generated from `docs/boss-examples/` (`@dev`) |

### Intro (`src/js/intro/`)

| File | What's in it |
|---|---|
| `intro/cutscene.js` | The studio door (DOORHOUSE GAMES); the old opening scene, now only with the test switch Old opening |
| `intro/logo.js` | The Zombdash logo after the door, moved in code over black on the music's clock (`ZLG`: every timing), then the menu; tap to skip |
