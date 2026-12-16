# Zombdash tool registry

Every reusable tool and system, with the least you need to use it. Code details are in `docs/ARCHITECTURE.md`; assets are in `node tools/catalog.js word`. **Update this file whenever a tool is added, changed or removed.**

Entry format: **Purpose** · **Where** · **Use** · **In → out** · **Needs** · **Limits** · **Check**

Index: [Build](#build-and-publish) · [Testing](#testing) · [Content and maps](#content-and-maps) · [Characters](#character-system-new-dec-2026) · [Art](#art-and-sprites) · [Gameplay systems](#gameplay-systems-reuse-before-writing-new-ones) · [Balance](#balance) · [Test mode](#test-mode-and-debugging) · [Planned](#planned-build-when-a-task-needs-it)

## Build and publish

### build.js
- **Purpose:** joins `src/` into the one-file game, `index.html`.
- **Where:** `tools/build.js`.
- **Use:**
  - `node tools/build.js` builds the game.
  - `--check` exits with 1 when `index.html` is out of date with `src/`.
  - `npm run build` / `npm run check` do the same.
- **In → out:** `src/index.html`, `src/css/game.css` and the `src/js/**` modules (in `modules.txt` order), with `{{asset:…}}` and `{{json:…}}` → `index.html`.
- **Needs:** Node only, no packages.
- **Limits:** refuses to build if a `.js` file is missing from `modules.txt` or listed twice. `//#` header lines are left out of the build.
- **Check:** `--check` after a fresh pull.

### Build action
- **Purpose:** rebuilds and commits `index.html` when `src/` or `tools/` changes on `main`.
- **Where:** `.github/workflows/build.yml`.
- **Limits:** it commits only `index.html`, not `docs/ASSETS.md`.

### Artifact publish
- **Purpose:** the playable copy on claude.ai.
- **Use:** `publish_files` with `index.html` to https://claude.ai/artifact/TaVtECV5xr3R3ae4mR8yWC, with `shared_live: "public"`, `artifact_title: "Zombdash"` and `base_version` from `get_artifact`.
- **Limits:** other chats publish too. If the publish is refused, merge; never overwrite.

## Testing

### Test runner
- **Purpose:** runs the test suites against the built game.
- **Where:** `tests/run.js`, suites in `tests/suites/`.
- **Use:**
  - `node tests/run.js` runs all 62 suites (about 8 min).
  - `node tests/run.js spawn ammo` runs only the suites whose file name contains one of the words.
- **In → out:** `index.html` → an ok / FAIL line per suite, and exit code 1 on any failure.
- **Limits:**
  - Random-chance checks are retried up to 3 times (`FLAKY`).
  - Known flaky: qb-boss, ken-boss wall bolt. Rerun alone first.
  - A suite passes when it prints no FAIL line and a clean `TOTAL errors 0` / `TOTAL fails 0`.

### Headless loader
- **Purpose:** runs the real game in Node with a fake browser. One copy, shared by tools and new suites.
- **Where:** `tools/lib/headless.js`.
- **Use:**
  - In a tool: `H.loadGame({expose:['WP','CH']})` returns those globals after boot.
  - In a suite: `H.runSuite(\`test code\`)` runs the code inside the game's scope, with these helpers:
    - `ok(cond, msg)`
    - `tick(n)` (16 ms frames) and `secs(s)`
    - `near`
    - `key(k)`
    - `boot()`
    - `docL` / `winL` (listeners), `errs`, and `ERRS` (the game's own errors).
- **Needs:** a built `index.html`.
- **Limits:**
  - Nothing is drawn: `getImageData` returns flat grey.
  - Audio and timers are fake; the timers run only through `tick`.
  - Test code is a template literal: no backticks, and double every backslash.
  - The 58 older suites still carry their own copy of the fake browser. Move a suite to the loader only when you are editing it anyway.
- **Check:** `node tests/run.js dev-tools`.

### Suite template
- **Purpose:** the smallest working suite. Copy it to start a new one.
- **Where:** `tests/suites/dev-tools.js`. It also checks the catalog, check-map on every shipped map, and the loader.

### Wall fixtures
- **Purpose:** the old maps' collision boxes, which the converted map files are checked against.
- **Where:** `tests/fixtures/*-walls.json`.

## Content and maps

### Asset catalog
- **Purpose:** find what already exists before making something new.
- **Where:** `tools/catalog.js` writes `docs/ASSETS.md`.
- **Use:**
  - `node tools/catalog.js sofa` or `node tools/catalog.js light hosp` searches; a line must contain every word.
  - `node tools/catalog.js` rewrites `docs/ASSETS.md`.
  - `--check` reports whether the file is stale.
- **In → out:** the built game → lists of maps, survivors (with sprite frame counts), zombies, weapons, extras, projectile sprites, sounds (synthesized `SF` and recorded files), props and vehicles (size, solid, category), ground, wall styles, areas, paths, decals, effects, special features, starter prefabs, and the number of Game Balance values. Each list names its source table.
- **Needs:** a built `index.html`.
- **Limits:**
  - It reads registries at runtime, so a thing that isn't in a registry (a hand-coded detail inside one map's code) isn't listed.
  - The build action doesn't regenerate it. Run it after content changes; the dev-tools suite fails while it is stale.
- **Check:** `node tests/run.js dev-tools`.

### Map checker
- **Purpose:** checks map files the way the game loads them.
- **Where:** `tools/check-map.js`.
- **Use:** `node tools/check-map.js [--strict] [--json] file.json …`
- **In → out:** map files → errors (the game refuses the file), warnings (it loads, but something won't work) and notes.
- **Needs:** a built `index.html`.
- **Limits:** it can't judge looks or how a map plays.
- **Check:** the dev-tools suite runs it on every `src/maps/*.json`.

### Map Workshop
- **Purpose:** the in-game map editor, for players and for building the game's own maps.
- **Where:** `src/js/editor/`.
- **Use:** main menu → CREATE. The tools:
  - Room (O), Opening (D), Area, Path and road graph, Feature, Prefabs.
  - Layers, lock, collision shapes and Solid.
  - Time of day (lighting panel).
  - Problems list (`cmLint`), Playtest (keeps nothing it earns), import / export.
- **In → out:** a map file in format v3 (`docs/map-format.md`).
- **Limits:**
  - Mouse and keyboard only.
  - The editor can't make new prop art. New props are code in `maps/props/`.
  - Player prefabs live on the device (IndexedDB).
- **Check:** `node tests/run.js map-editor building-kit`.

### Official map publishing (developer)
- **Purpose:** the owner edits official campaign maps in the Workshop and publishes them into `src/maps/` without Claude. The full guide is `docs/MAP-PUBLISHING.md`.
- **Where:**
  - `tools/dev.js`: the local helper. It serves the game from `src/` with a per-run key; 127.0.0.1 only.
  - `tools/lib/map-publish.js`: publish, restore, history, check, canonical, fingerprints.
  - `src/js/dev/map-publish.js` (`@dev`): EDIT OFFICIAL, SAVE DRAFT, PUBLISH, VERSIONS. Its hooks are `typeof mp…` checks in `editor/editor.js` and `world/builtin-maps.js`.
- **Use:** double-click `Zombdash Map Editor.cmd` (or `node tools/dev.js --open`), then Workshop → OFFICIAL MAPS · DEVELOPER (`mpHubPanel`, top of the right column of `wsPage` in `ui/hub-tabs.js`) → a map.
  - Second levels (`BIMX`, key `x` + map number: the hospital roof `x18`) have their own cards. TEST ESCAPE (`mpRoofTest`) plays the campaign ending onto the draft (`mpRoofDoc`, hooked in `escRoof`). It's a playtest with the whole save put aside (`PTX.full`). Playtests write no checkpoint and no score (`start`, `over`, `cpSave` check `PTX`).
  - Publish checks the map (check-map plus the campaign rules: same id and size, a player start, spawns) and refuses a stale draft.
  - It backs up the old file to `.map-history/`, writes safely, raises `revision`, logs to `docs/MAP-CHANGES.md`, updates `docs/official-maps.json` and rebuilds.
  - It never commits.
- **Add to it:** a new developer tool gets an endpoint in `tools/dev.js` and a `@dev` module, and adds markers to `tools/release-check.js`.
- **Check:** `node tests/run.js map-publish`. It runs in a scratch copy: Dave's House furniture collision and shots-over, draft, publish, game read-back, refusals, restore, the helper's security, and the public build.

### Push to GitHub (developer)
- **Purpose:** the owner commits and pushes from the game, with no terminal.
- **Where:**
  - `tools/lib/git-push.js`: `status`, `push`, `update`, and `REMAKE`, the generated files remade instead of merged.
  - `tools/dev.js`: `/api/git/status`, `/api/git/push` and `/api/git/update`. Push and update need `confirm:true` and the status `key`.
  - `src/js/dev/git-push.js` (`@dev`): `gpOpen({title, warn})`.
- **Safety:**
  - only on `main`; never forced; refused while a rebase or merge is half done
  - commits everything changed, then rebases onto `origin/main`
  - checks the changed maps; any failure undoes the commit (reset to the user's exact files)
  - also pushes `blueprints`
  - "Get latest" only fast-forwards, and only with no local changes
- **Reuse:** any developer tool opens the panel with `gpOpen`. A new generated file goes in `REMAKE`.
- **Check:** `node tests/run.js git-push` (scratch repos: combining, overlap refusal, GitHub refusing, a broken map, the key and confirm, the panel).
- **Launcher:** `Zombdash Map Editor.cmd` (double-click) runs `node tools/dev.js --open`. A second start opens the running one.

### Prop Studio and the prop registry
- **Purpose:** props as data, not code: players make their own, the owner publishes official ones and edits built-in ones, without Claude. Guide: `docs/PROP-STUDIO.md`; format: `docs/prop-format.md`.
- **Where:**
  - `src/js/props/registry.js`: `prVal` (the format), `prArtFrom`/`prArtPx` (pictures), `prReg`/`prUnreg`, `prOverride`/`prUnoverride`, `prAsDef` (any prop → editable), My props (`prLoadMine`, `prPutMine`, `prDelMine`), maps carrying props (`prMapProps`, `prRegMap`).
  - `src/props/*.json` (official props) and `src/props/overrides/*.json` (edits of built-in props), put in the build by `{{jsondir:…}}` in `tools/build.js`.
  - `src/js/editor/prop-studio.js`: the Studio (`psOpen`) and the test arena (`psTest`, `psArena`, `psReturn`).
  - `src/js/dev/prop-publish.js` (`@dev`) and `tools/lib/prop-publish.js` (`publish`, `revert`); endpoints `/api/props/publish`, `/api/props/revert` in `tools/dev.js`; the log `docs/ASSET-CHANGES.md`.
- **Use:** Workshop → PROP STUDIO. Developer: start `Zombdash Map Editor.cmd`, then PUBLISH / EDIT A BUILT-IN PROP in the Studio, then PUSH TO GITHUB.
- **Generate official props:** a script in `tools/gen/props/` (like `samples.js`) writes `src/props/<id>.json` with `prArtFrom`; then `node tools/build.js` and `node tools/catalog.js`.
- **Phase 3:** `props/parts.js` (`ppRender`, `ppAuto`, `PPMAT`, `PPSTART`: build from parts; also usable in `tools/gen` scripts through the headless game), frames/`anim`/`damage`/`variants` in `prEntry` (`props/registry.js`), `editor/prefab-files.js` (prefab files, official prefabs `src/prefabs/`), `publishPrefab` in `tools/lib/prop-publish.js` (`/api/prefabs/publish`). Hooks: `cmProp` skips `B.dyn` props (drawn each moment by `B.an`), `cmObjBoxes` tags a breakable prop's boxes (`.po`), the bullet loop in `game/update.js` calls `prHit`.
- **Phase 2 hooks in the game:** `prShadow` (shadows painted in `cmPaint`), `B.occ` in `cmOverhead` (`world/kit-effects.js`: redrawn over people behind it), `PVMB`'s 4th value (`world/perspective-models.js`: a box standing on its ground box), lamps as `B.lt` (`world/kit-lighting.js`).
- **Reuse:** any prop works everywhere a built-in one does (map editor, collision, 2.5D, lighting, the over-people layer) because it goes into `OB` and the 2.5D and light tables. A new prop setting: `prVal` (check), `prApply` or `prPV` (into the game), `prAsDef2` (a built-in prop's value), `PSK` and `psPanel` (the Studio), `docs/prop-format.md`.
- **Check:** `node tests/run.js props` (format, samples, My props, customProps, overrides, Studio and arena, publish/revert in a scratch copy, the helper's key, the public build).

### Map file layout (`tools/map-normalise.js`, `tools/lib/map-text.js`)
- **Purpose:** one layout for official map files (top-level keys and list items one per line), written through the game's own reader and writer. A publish's diff then shows only its changes.
- **Use:**
  - `node tools/map-normalise.js` after hand-editing a map file.
  - `--check` lists the files not in the standard form.
  - `--fingerprints` rewrites `docs/official-maps.json`.
- **Notes:**
  - The editor's writer leaves out default layers and an `order` that equals the lists' order.
  - It rounds `var` and `scale` to 2 decimals and gives ids to things without one.

### Public builds and the release check
- **Purpose:** keep developer code out of public releases (Steam).
- **Use:**
  - `node tools/build.js --public [file]` builds `dist/zombdash-public.html` without the modules marked `@dev` in `src/js/modules.txt` (`var ZDPUBLIC=true`).
  - `node tools/release-check.js [--strict] [--list]` checks:
    - no `@dev` declarations, and no unguarded uses of them
    - no developer markers
    - every official map builds, and the build plays
- **Limits:** the test mode tools (`dev/*.js` other than map-publish) are still in public builds. The check warns about them, and `--strict` fails until they're made `@dev`.
- **Online:** `bimFp(m)` in the game is the fingerprint of the map it's running, the same as `docs/official-maps.json`. A server should accept only listed fingerprints.

### Built-in map files
- **Purpose:** the game's own maps, kept as data.
- **Where:** `src/maps/*.json`, linked by `BIMF` in `world/builtin-maps.js`.
- **Use:** to change one, publish it from the Workshop ([Official map publishing](#official-map-publishing-developer), below). Or by hand: edit the file, `node tools/map-normalise.js`, build, run `check-map` and that map's suite.
- **Before changing a map:** pull, and read `docs/MAP-CHANGES.md` (the owner publishes maps too).
- **Limits:**
  - Old West, Neighborhood and Military Base (maps 4–6) are still map code (`maps/*.js`).
  - A map keeps its number in `MP` forever: progress, slots and leaderboards depend on it.
- **Check:** each map has its own suite (`suburb.js` is Dave's House, `hospital.js` is Zombville General…).

### Building kit registries
- **Purpose:** the pieces maps are made of.
- **Where:**
  - ground: `CMTER`, `CMOVL`
  - walls: `CMWALL` (`world/kit-walls.js`)
  - areas: `CMAREA` (`kit-areas.js`)
  - paths: `CMPA` (`kit-paths.js`)
  - decals: `CMDEC` (`kit-decals.js`, `kit-gore.js`)
  - effects: `CMFX` (`kit-effects.js`)
  - features: `CMFEAT` (`kit-core.js`)
  - props: `OB` (`maps/props/*.js`), with names and categories in `EDPN` (`editor/assets.js`)
  - per-map kits: `world/kit-<map>.js` and `maps/props/kit-<map>.js`
- **Use:** add a piece to the right registry and it appears in the Workshop library, the map loader, check-map and the catalog by itself. A prop with no `EDPN` line shows under "Other".
- **Limits:**
  - Prop art is drawn in code.
  - New sprite-sheet frames go below the old ones so nothing moves.
- **Check:** `building-kit`, `map-editor`, then run `node tools/catalog.js`.

### Map systems to reuse
| System | Where | What it gives a map |
|---|---|---|
| 2.5D view | `world/perspective*.js` (`"perspective": true`) | Walls, roofs and trees stand up toward the camera. Dave's House is the reference. |
| 2.5D prop models | `PVVP` in `world/perspective-vehicles.js`; `pvpKit` in `world/perspective-yard.js` | Turn a prop into a 3D model: write a builder from bars (`rod`), boxes (`box`), sloped slabs (`slab`) and round parts (`ring`, `cyl`, `disc`), in `layer()`s with `hook(fn)` for moving bits, call `done(height)`, add a `PVVP` line (`d`: its middle's distance north of its base). Shadow and sorting come free. Buses, the playground, picnic tables, the outdoor lights, rocks/grass/bushes/hedges (opt-in per map: `PVYARD`), planters, cafeteria tables, lockers and the kitchen line use it. The kit's `box` takes separate textures for the long sides and the ends (`{top, long, end}`); `cylAt` places a round part anywhere. |
| Time of day and lights | `world/kit-lighting.js` (file `lighting`) | Day to night, lamps, light props with beams. |
| Hideouts | `world/hideout.js` | A shut room where a survivor boss waits. |
| Level below | `world/lower-level.js` | Ground under the play floor; bullets fly over. |
| Escape | `campaign/escape.js` | A finale escape to the roof (Zombville General). |
| No-spawn zones and spawn points | `cmFeatHS`, `cmSpawnAt` | Where zombies may appear. |
| Walk-behind | `world/vehicles.js` (`wb: 1`) | Tall props hide what walks behind them. |
| Doorway check | `cmDoors`, `cmDoorBlocks` | Lint for blocked doors. |
| 3D pieces as library props | `spReg` in `world/school-pieces.js` | One call makes a `pvpKit` builder a prop: its 2.5D model, a flat editor picture drawn from the same model, a ground box, a name, colours, text, a shadow kind (`sh: 'in'` short and soft indoors, `'wall'` none) and an ambient sound (`amb`). Wall pieces copy an old prop's flat picture (`like`). |
| Warehouse and industrial 3D pieces | `world/warehouse-pieces.js` | 3D models for existing prop kinds on any 2.5D map (flat maps keep their pictures): `trailer` and `hatch` vehicles, `wcont`, `guardbooth`, `lotgate`, `dirsign2`, `conveyor`, `panel`, `forklift`, `pallet`, `pbox`, `barrel`, `firebarrel`, `cone`, `tire`, `can`, `lockstrip`, `btable`; opt-in per map (`WHMAPS`): `shelf`, `crate`, `box`, `deskpc`, `ochair`, `hplant`, `wc`, `sinkrow`. Helpers: `whBox` (a picture per face), `whWheel`, `whCone`, `whDrum`, `whBackTo` (turn a piece's back to the nearest wall), `whIn` (short indoor shadow under a roof). |
| Dock doors, docked trailers, yard pieces | `world/dock-pieces.js` | Any map: a `dock` wall behind a trailer's rear opens the trailer (back doors swung open, cargo seen through them, roof on); `dockshut` for an empty dock; props `dockseal`, `yardtruck`, `lotlight`, `lotlight4`, `wlampyd` (a wall floodlight over a yard: its light falls past the wall's lean, so it is not painted on the wall's face). Helpers for other models: `dkQuad` (one standing face with a picture), `dkFlat` (a level one), `dkCrop` (part of a picture), a face's `cn`/`cp` (drawn only from one side of a plane: a part repeated in a later layer), a model's `ovf` (an overhead piece that says how solid it is), `tall`/`h0` (a picture sized to a tall piece). |
| Pictures sized to the piece | `PVTIGHT` in `world/perspective.js` | Maps listed there size each cached picture to the piece's own height (`zt`) instead of 110 px: far fewer pixels drawn a frame. Add a map id after checking its pieces (a model whose parts are drawn by a hook stays as it was). |
| When a 2.5D picture is painted again | `pvHonest`, `pvPick` in `world/perspective-models.js` | Every cached piece: its error in px is the most any point of it can be off (its full height's lean; half its height range if it is flat and hangs). A new kind of piece needs nothing: a model's `pf.z0`/`pf.z1` (lowest and highest points, `pvpProfile`) decide. Numbers: `PVCE` 1 px, `PVCMS`–`PVCMX` 4–9 ms a frame, `PVCJN`, `PVCNR`. Check a change with the 2.5D picture check. |
| Store fixtures as real models | `world/store-pieces.js` | On the maps in `STN` (the Market): `STKP` kind → builder. Helpers: `stProd` (rows of products on shelves), `stTops` (their tops), `stProf` (a profile pushed along a fixture: cases, stands, racks), `stHung` (a board hung from a ceiling rail, an overhead piece), `stBoxy` (a cabinet with a front picture). Shelving: `stGondolaA` (design A, the owner's pick); `stProd(..., {st})` paints a kind of product (0 boxes, 1 cans, 2 bottles and jars, 3 bags), `o.sts` the kinds a gondola may carry. |
| Walls that fade by nearness | `PVWNEAR`, `PVWN`, `pvNearAl` in `world/perspective.js` | Add a map id to `PVWNEAR`: its inside walls go see-through only near the player. |
| Store and street 3D pieces | `world/market-pieces.js` | Picture-built store fixtures (`PVMB` entries; a split below 1 is a fraction of the picture's height), `whWallPic` (a prop's own picture as a sign on the nearest wall, or a blade sign sticking out), carts, cart rows and corrals, street trees, `whWagon` (any car from a body and a cabin profile: SUV, van, hatchback-style), the semi cab, counter areas standing (`whCounterArea`). |
| Town models (no flat boards) | `world/town-pieces.js` | Real models for signs, signals, poles, banners, graves, yard, festival and furniture pieces on the maps in `TWN`. Add a kind: a builder `v → pvpKit(...).done(H)` and a line in `TWP` (`kind: [builder, d]`). Helpers: `twSign` (any sign on a post, its plate cut from the prop's own picture), `twBoard`, `twPlate` (a thin two-sided picture plate), `twCone` (cones, pyramids, tapers), `twPorch` (porch railings), `twOver` (lines hung between poles in the view), `twExtr` (any outline pushed along an axis: barriers, wedges, logs, gables), `twCase` (a cabinet with its own picture on the front), `twFenceAdd` / `TWF` (picket, chain-link and iron fences, hedges, sandbag lines standing up: add a kind to `TWF` and a branch in `twFenceBit`). To give another map the models, add its id to `TWN`. |
| Town 3D pieces | `world/street-pieces.js` | `whStandee` (any front-view picture standing upright with its silhouette shadow: a one-line `PVVP` entry), `whAwning` (an awning sloping out from the nearest wall, door walls included; an overhead piece: `M.ov`, drawn over what is under it by `pvOverDraw`), `whRoofArea` (a roof area standing as a building block), `whCanopyArea` (a canopy on posts), ambulance, fire truck, police car, limo; `PVTREEO` makes more tree kinds lean, per map. |
| Opt-in models per map | `pvOptOK` in `world/perspective-props.js` | A `PVVP` entry's `opt`: 1 = the maps in `PVYARD`, or a Set of map ids (`WHMAPS`: the Warehouse and the Market); picture boxes use `PVMOPT[kind]`. Keeps approved maps unchanged when a kind gets a new model. |
| Wall styles drawn their own way in 2.5D | `PVWP` in `world/perspective.js` (+ `PVLOW` height) | `fence` (see-through chain-link, people cut only at its rail), `partition` (toilet partition, 60 px, a gap under it). Siding `metal` (ribbed panels, `pvRib`). Roll-up doors show their rolled door under the lintel. |
| Wall pieces that sit flat on a wall | `spWallBack(v)` in `world/school-pieces.js` | How far the wall behind a piece is (−t), across a doorway too, so a clock, sign or lamp dropped near a wall ends up flat on it. `wallSnap` in `tools/gen/school-polish.js` does the same for a map file: turns a prop's back to a wall and moves it up against it. |
| Pixel text on signs and posters | `spPix` (3×5 font) in `world/school-pieces.js` | Crisp capitals, digits and punctuation on any picture. |
| Posters on walls | board areas, option `pic` (`spPoster`, `pvpBoard`) | Menus, calendars, sports, reading, world map, alphabet strip, food, spirit banner, standing on their wall in 2.5D; chalk/white boards get frames and chalk trays, cork boards pinned notes. |
| Rocks and lumps | `spLump` in `world/school-pieces.js` | An irregular rock mesh (rings of jittered points, faces, cap) for boulders, rocks and anything lumpy. |
| Open doors | wall styles `sdoor`, `sdoor2` (`world/doors.js`) | Wooden doors swung open flat against the wall on the side with room (outside doors open outward), as see-through as their wall, a mullion in double doorways; not solid. |
| Brick | roof feature siding Brick (`pvBrick` in `world/perspective.js`) | Staggered brick courses with mortar on the outside walls in 2.5D. |
| Ambient loops | `audio/ambient.js` (`amb` on an `OB` entry) | A sound that loops where a prop stands, fading in and out with distance and panned (the generator's hum). Add a sound to `AMBS`. |
| People hidden behind walls | `pvActClip` in `world/perspective.js` | People and bodies are clipped at draw time against the wall faces in front of them (no redraw of walls over them). |
| People hidden behind solid pieces | `V.PH` in `world/perspective-models.js`, used by `pvActClip` | A standing 3D piece (at least `PVPHH` tall, its picture mostly solid: `pvSolid`) cuts people north of it where its box covers them, only when both are in the same place (one roof, or both outdoors). |
| Smooth see-through walls | `PVWF` in `world/perspective.js` | Walls ease to and from see-through (time constant `PVWF.t`); 0 is instant (tests). |
| Pieces on a wall fade with it | `wm` on a model, `pvWallOf` | A wall-mounted model (`spReg` with `sh:'wall'`, boards, hoods, `whWallPic`, awnings) takes its wall's see-through alpha. |
| Flat roofs and canopies | roof feature look `flat`, `world/perspective-flatroof.js` | A flat membrane roof with a parapet (`pi`, `ph`), its Rooftop unit features (`rtu`: air handler, condenser, fan, vent, skylight, hatch, duct, conduit), or with `open` a canopy slab with words on its front (`fd`, `logo`). Fades as hip roofs do. |
| Roof height and open roofs | roof options `h`, `open` (`pvRoof`) | Any roof at its own eave height (a pavilion at 60); an open roof lifts for zombies under it too, and the walls and lights under it stay outdoors. |
| Lights under roofs | `cmLtRoofs` in `world/kit-lighting.js` | Still lights under a 2.5D roof are baked into that roof's own picture and added as the roof lifts, so rooms don't glow through roofs (no per-frame cost). |
| Playground and grounds pieces | `world/school-grounds.js` | `bpillar3` (brick canopy pillar), `pgym3` (big play structure), `seesaw3`, `sgoal3` (small soccer goal), `ppost3` (pavilion post), the sandlot area's timber border (`edge`). |
| Text options in the editor | `'txt'` option type (`editor/kit-tools.js`) | A text box for a kit option (24 characters at most, as map options are). |

### Protected maps (`tools/protect-maps.js`, `tools/lib/protect.js`)
- **Purpose:** keep polished campaign maps looking as accepted when shared code changes (the owner, Dec 12). Each built-in map is fingerprinted: a hash of every drawing call while it is built and painted, and of its 2.5D view from fixed spots (`PROTECT` in `tools/lib/protect.js`), each map in a fresh headless game. The fake canvas reports drawing calls to `global.__CTXREC` (`tools/lib/headless.js`).
- **Use:** `node tools/protect-maps.js` lists maps and views that changed; `--accept` stores the current fingerprints in `tests/fixtures/protected-maps.json` (only for changes the owner asked for). The `protected-maps` suite runs the same check.
- **Per-map drawing:** `PVNEW` in `world/perspective.js` lists the maps that use the 2.5D drawing added for the School (people clipped at wall faces, corner fade); the rest keep the older drawing (`pvActClipV1`, `pvOcclude`).

### School polish script (`tools/gen/school-polish.js`)
- **Purpose:** the Dec 11 School polish pass applied to `src/maps/school.json`: the old flat props swapped for the 3D pieces and stood against their walls, the bus lot, the doors, the plaza, the generator, posters and the rest. Safe to run again.
- **Use:** `node tools/gen/school-polish.js [--dry]`, then `node tools/map-normalise.js src/maps/school.json` and `node tools/check-map.js src/maps/school.json`.
- **Reuse:** `wallFace`, `wallSnap` (turn a prop's back to a wall and move it up against it), `doorGaps` (the doorways between walls on one line) for other maps.

### Warehouse 2.5D script (`tools/gen/warehouse-25d.js`)
- **Purpose:** the Dec 11 Warehouse 2.5D pass on `src/maps/warehouse.json`: view on, unseen metal-panel roof, doors in every doorway, toilet partitions, cabinets and toilets against their walls, `fcab3`/`exit3`. Safe to run again.
- **Use:** `node tools/gen/warehouse-25d.js [--dry]`, then `node tools/map-normalise.js src/maps/warehouse.json` and `node tools/check-map.js src/maps/warehouse.json`.
- **Reuse:** `convert` is a template for the next map: reuses `wallSnap` and `doorGaps` from the School script.

### Market 2.5D script (`tools/gen/market-25d.js`)
- **Purpose:** Hometown Market's 2.5D pass on `src/maps/market.json`: view on, an unseen brick roof over the store, open doors inside. Safe to run again.
- **Use:** `node tools/gen/market-25d.js [--dry]`, then `node tools/map-normalise.js src/maps/market.json`.

### Main Street 2.5D script (`tools/gen/mainst-25d.js`)
- **Purpose:** Main Street's 2.5D pass: view on, a roof per building (`buildings()` finds them as clusters of touching walls; siding/wood/plank: shingled hip roof, brick/stone/concrete: unseen), open doors. Safe to run again.
- **Reuse:** `buildings()` and the roof rule work for any town map (Downtown, Urban Outskirts).

### Warehouse sorting room script (`tools/gen/warehouse-enclosure.js`)
- **Purpose:** the Dec 12 robot encounter's room on `src/maps/warehouse.json`: industrial safety glass (`sglass`, a breakable panel `wsgbrk`, the locked door `sgdoor`) south and east of the NW conveyor corner, the belts and panels moved in, the scanner tunnels, wall slot, sorting monitor, terminal, light bars and beacons, the forklift moved 25 px south. Refuses to run twice.
- **Use:** `node tools/gen/warehouse-enclosure.js [--dry]`, then `node tools/map-normalise.js src/maps/warehouse.json` and `node tools/check-map.js src/maps/warehouse.json`.
- **Reuse:** `enclose(d)` is a template for a boss's room on another map (walls by id, props moved by id, new props).

### Dead-end finder (`tools/map-deadends.js`)
- **Purpose:** lists a built-in map's outdoor dead ends (ground with a single way in and no way off the map), unreachable ground and one-door rooms, from the game's own way-finding grid. For layout work on any map.
- **Use:** `node tools/map-deadends.js <map number> [--png out.png] [--file older-map.json] [--min 12] [--wide 2]`. `--file` runs it on another version of the map file (before and after). The picture: dead ends red (indoor amber), their one way in blue.
- **Reuse:** `analyse(grid)` takes any blocked-cell grid; `grab(map)` builds a map headless and returns the grid.

### Main Street overhaul script (`tools/gen/mainst-overhaul.js`)
- **Purpose:** the Dec 12 Main Street overhaul (plan, numbers and progress in `docs/MAINST-OVERHAUL.md`). Rebuilds `src/maps/mainst.json` from the baseline (`mainst-overhaul-baseline`) on every run, phase by phase.
- **Use:** `node tools/gen/mainst-overhaul.js [--dry]`, then `node tools/map-normalise.js src/maps/mainst.json` and `node tools/check-map.js src/maps/mainst.json`. Don't hand-edit the map file while the overhaul is in progress: the next run would undo it.
- **Reuse:** `dyOf`/band moves (widening streets inside a fixed map), `stalls()` + `park()` (a parking lot from a rectangle: stall lines, a seeded pick of cars), `lotClear()`.

### Market polish script (`tools/gen/market-polish.js`)
- **Purpose:** the Dec 13 Hometown Market polish pass (`docs/WH-MARKET-POLISH.md`). Rebuilds `src/maps/market.json` from the baseline (branch `polish-wh-market-baseline`) on every run; prints anything standing within 34 px of a doorway (`doorClear`).
- **Use:** `node tools/gen/market-polish.js [--dry]`, then `node tools/map-normalise.js src/maps/market.json` and `node tools/check-map.js src/maps/market.json`.
- **Depends on:** git (the baseline branch).

### Warehouse polish script (`tools/gen/warehouse-polish.js`)
- **Purpose:** the Dec 13 Warehouse polish pass (docks, lanes, yard trucks, containers, lot lights, washrooms, roof; `docs/WH-MARKET-POLISH.md`). Rebuilds `src/maps/warehouse.json` from the baseline (branch `polish-wh-market-baseline`) on every run.
- **Use:** `node tools/gen/warehouse-polish.js [--dry]`, then `node tools/map-normalise.js src/maps/warehouse.json` and `node tools/check-map.js src/maps/warehouse.json`. Tables at the top: `DOCKS`, `LIGHTS`, `MOVE`.
- **Depends on:** git (the baseline branch).

### Warehouse dock yard script (`tools/gen/warehouse-dock-yard.js`)
- **Purpose:** the Dec 12 dock yard on `src/maps/warehouse.json`: widens the map 448 px on the west (everything east of the road moves east; the west lot, road, gate and booth stay), dock bays with trailers on the building's west wall (one on the robot's infeed), an open yard, staging stalls in the south lot. Refuses to run twice. `ENC['builtin-warehouse']` in `bosses/encounters.js` holds map coordinates and was moved 448 px by hand with it.
- **Use:** `node tools/gen/warehouse-dock-yard.js [--dry]`, then `node tools/map-normalise.js src/maps/warehouse.json` and `node tools/check-map.js src/maps/warehouse.json`.
- **Reuse:** `yard(d)` shows how to widen a finished map on one side (terrain rows, every object and path point past a line shifted, strips that should run on extended). The older `warehouse-enclosure.js` holds coordinates from before the widening.

### School expansion script (`tools/gen/school-expand.js`)
- **Purpose:** the Dec 12 School Polish Pass V2 layout: grows the old 69×57 map to 103×70 (west +576, north +320 with the woods kept at the top, the front sidewalk ×2.4 and +96 below), fills the woods out, makes their edge solid, adds the staff lot, the recreation grounds, the portico and the flat roof's units. It refuses a map already done.
- **Use:** `node tools/gen/school-expand.js [--dry]` on the old map, then `node tools/map-normalise.js` and `node tools/check-map.js src/maps/school.json`.
- **Reuse:** `shiftMap(d, fx, fy, keep)` moves everything on a map by two functions (areas, walls and features by their corners); `forestEdge(trees, width)` works out a woods' solid edge from its trunks.

### Quality references
- Dave's House (`src/maps/suburb.json`, 2.5D) and Zombville General (`src/maps/hospital.json`, made by a generator script that wasn't kept).
- From now on, keep generator scripts in `tools/gen/`.

## Character system (new, Dec 2026)

Dave is in main (Dec 7). Zombie looks are on branch `zombie-looks` (Phase 2) until the director approves.

### Character runtime
- **Purpose:** draws a character from an 8-direction atlas at screen resolution (1 art px = 1 screen px), with:
  - a distance-driven walk
  - turning through the sectors in between
  - two arms bent at the elbow from the real shoulders to the gun's grip
  - one pose that gives the sprite, the shadow (one silhouette, one opacity) and the muzzle (bullet origin).
- **Where:** `src/js/chars/pixels.js` (pixel buffers, limbs, outlines, pixel-safe rotation, shared with the tools) and `src/js/chars/rig.js`.
  - `CRDEF`: characters.
  - `CRG`: gun grip setups.
  - `crTick`: state, after movement.
  - `crSnap`: the pose.
  - `crPaint` / `crPic`: the picture.
  - Wrappers on `drawP`, `muzzle`, `csP`, `updP`.
- **Use:**
  - Add a character: an atlas plus `.json` in `src/assets/chars/`, and an entry in `CRDEF` with arm sizes and colours.
  - Add a gun: an entry in `CRG` with its picture as text rows, the grip `p` and the barrel tip `t`.
  - F8 (test mode only) switches old/new art in game for comparisons.
  - Hold styles: `CRGHOLD` in `chars/guns.js` lists guns held at the shoulder (butt in the shooting shoulder, `s` = butt point, else the rearmost columns); pistols (cls 'pistol') are held out in both hands with straight arms ('extend', tuned by `CREXT` in rig.js); 'hip' = low at the waist (`CRHIP`); 'over' = launcher tube on the shoulder (`CROVER`, gun field `o` = rest point); the rest use the chest hold. Long guns aimed at or away from the camera ease into a thin top view (`crGunSq`, `crGunTop`). F9 (`CRSH`, test mode only) puts every gun back on the chest hold for comparison.
- **Covered (Stage 2):**
  - Every gun: the Pistol is drawn by hand; the others use their old pictures without the arm (`gunOnly`, camo included), shrunk to screen size with `pxShrink`. They are held by class (`CRGC`: pistol, rifle, heavy), with grip and fore-end per gun (`CRG`); the stock goes behind the chest.
  - Recoil, reload (the gun tips down, the support hand works the magazine), a short flinch on a hit, downed (lying body, `crDown`), the headlamp (strap, lens and beam from the same pose), colour variants (jacket recoloured) and the Zombie Slayer outline.
- **Limits:**
  - Dual pistols (Hank only) keep the old drawing.
  - Guns made from old pictures need a browser canvas, so the headless tests check the Pistol pixel by pixel and the others only by pose.
- **Check:** `node tests/run.js characters`.

### Gun art
- **Purpose:** complete gun pictures at screen resolution, the same ones in the hand and in the store (camo painted on by the store's rule).
- **Where:** `src/js/chars/guns.js`.
  - `CRGA`: each gun as text rows from the `CRGPAL` palette, with grip `p`, fore-end `f`, tip `t` and hold class `cls`.
  - `CRGOPT`: options waiting for a choice; `CRGPICK` says which option the game uses meanwhile.
  - `crGunArt(i, camo, frame)` and a `paintGuns` wrapper for the store.
- **Use:**
  - A new gun or a redesign: add or edit its rows. `node tools/chars.js guns out.png` shows every picture and option at 1:1 and enlarged, with the grip (green), fore-end (blue) and tip (red).
- **Limits:** other survivors still hold their old guns in hand (their old sprites); the store shows the new pictures for everyone.

### Character tool
- **Purpose:** preview and validate characters using the game's own drawing code (no browser needed).
- **Where:** `tools/chars.js`.
- **Use:**
  - `list`
  - `sheet ID out.png` (16 aims × every frame)
  - `turn ID out.png` (64-step aim sweep)
  - `guns out.png` (every gun picture and option)
  - `looks out.png` (a wave's zombie looks: 8 directions standing, a walk and an attack strip, and the bake time)
  - `check ID`: atlas size, empty/duplicate frames, half-transparent pixels, feet on the anchor, direction geometry, hands on the grip, barrel along the aim.
- **Check:** the characters suite runs `check dave`.

### Gameplay recorder
- **Purpose:** frame-exact clips of the real game in headless Chrome. Old vs new side by side, GIF / MP4, contact sheets.
- **Where:** `tools/chars-record.js`.
- **Following something else:** `"follow": "window._bz"` (script or take) centres the crop on any game object, e.g. a boss. Tip for boss clips: with `"zombies": true`, spawn the boss in a step's `do` and stop waves with `zs=[];toSp=1e9`.
- **Use:** `node tools/chars-record.js script.json outdir`. The script format is at the top of the file: map, start spot, moves, aim, fire, `"art": "both"`, and `"do"` (game code at the start of a step, e.g. `P.cur=3` or `P.rl=RLT[P.cur]`).
- **Needs:** Playwright with Chromium and ffmpeg, both free. Not needed by the game or the tests.

### Pixel reducer
- **Purpose:** brings hi-res pixel art down to screen resolution by dropping the least important repeated rows and columns, with quotas per body part and protected rows (the face). No resampling.
- **Where:** `tools/lib/pixel-reduce.js`. Also `tools/lib/png.js`, a package-free PNG reader/writer.

### Dave generator
- **Purpose:** makes `src/assets/chars/dave.png` and `.json` from V17 Style B (`tools/gen/dave/src/`). The steps:
  - reduce
  - repairs (the collar stub)
  - V17's idle legs plus a breathing frame
  - 8 walk frames whose legs are laid row by row in V17's jeans stripe style, with a joined denim seat, the pelvis turning, boots re-outlined, and the hips dropping a pixel at each contact
  - shoulder and chest geometry for the arms.
- **Use:** `node tools/gen/dave/make.js [--preview out.png]`. It is the template for Bill and the Walker.

### Zombie looks
- **Purpose:** zombies built from parts (head and hair, top, bottom, shoes, belt) on the standard body, so a horde varies. Plan: project doc `claude/zombie-appearance-plan.md`.
- **Where:**
  - `src/js/chars/zombie-parts.js`: `ZLP`, the part pictures as text rows (5 drawn directions: S, SE, E, NE, N; the other 3 are mirrored when drawn). Letters are colour ramps (key at the top of the file).
  - `src/js/chars/zombie-bodies.js`: generated bodies from ChatGPT atlases (`ZLBODIES`; head and shirt part, shoulder geometry, the atlas's colours).
  - `src/js/chars/zombie-looks.js`:
    - tables: `ZLRAMP` (colour ramps), `ZLBOT` (how a bottom paints the legs), `ZLTYPE` (which zombie types use looks, and their skin), `ZLOUT` (outfits), `ZLPOOL` (map pools: weighted groups of outfits; `ZLMAP` picks a map's pool, e.g. Zombville General → hospital)
    - picking: `zlMake` (one look), `zlWave` (the wave's `ZLN` looks from the run seed `ZLSEED`), `zlDeal` (a shuffled deck per wave; sets `z.lk` in `mk`)
    - drawing: `zlFrame` (legs and arms from the rig, parts on top), `zlBake` (all frames of a look), `zlPut` (into a slot of the shared page `ZLPG` and its shadow page), `zlGet` (cache of `ZLMAX` looks, baking at most about 4 ms per frame), `zlFr` (the frame for `zFr`, with 8-direction facing and a walk by ground covered)
- **Use:**
  - Add an outfit: its pictures in `ZLP` if new, an entry in `ZLOUT`, then add it to a pool in `ZLPOOL` with a weight.
  - Convert a zombie type: an entry in `ZLTYPE`.
  - Preview: `node tools/chars.js looks out.png [--n 12 --pool suburb --seed 1 --wave 1 --scale 4]`.
  - Compare in game: test mode switch "Old zombie looks".
- **Bodies from ChatGPT atlases (the approved route, Dec 7):** ChatGPT draws each outfit as a game-ready atlas (8 standing figures, no arms; the prompt is in the project doc `claude/zombie-appearance-plan.md`). `node tools/gen/zombies/from-atlas.js ID tools/gen/zombies/src/FILE.png [--px 6] [--preview out.png]` reads it back to true pixels, sorts every pixel into skin / hair / shirt / blood / eyes by colour (recolourable letters), keeps the head and shirt as the body part and takes the jeans and shoe colours as ramps, into `src/js/chars/zombie-bodies.js` (generated). An outfit uses it with `body: ID` in `ZLOUT`. `--mode fixed` keeps every colour but the skin as drawn (caps, vests, plaid, hoodies, scrubs) and finds the art-pixel size itself (`--px auto`); `--mode layered` for a top over a light second layer and a skirt with bare legs (Female A: `--px 4 --mode layered`). Atlas Walkers keep their own skin and eye colours; `ZLONE` is the share of zombies reaching with one arm (the other hangs).
- **Zombie types on the looks:** `ZLTYPE` in `chars/zombie-looks.js` turns a type on (`skin` ramp, `gait: 'run'` for the run cycle, `stride` px per cycle). Walker and Runner are on.
- **Death animations and weapon impacts** (`chars/zombie-deaths.js`): a dying zombie is drawn in pieces (atlas head and torso turned on their own, rig-painted arms and legs that bend), with height, knock-back, slide, bounce and a contact shadow; once settled it is one static picture in a slot on a shared page. Data: `ZLIMP` (impact profiles: pistol, SMG, rifle, laser, shotgun, rocket/blast), `ZLWPN` (which profile each gun uses), `ZLWT` (zombie weight and resistances), `ZLDG` (switches, speed, active limit), `ZLHIT` (hit reactions on shots that don't kill: mode, push, recoil, lean, time), `ZLBLOOD` (blood amount, drops per hit/kill, splat life). Strength fades with distance by `zdFall(profile, px)`. All editable in **GAME BALANCE → Deaths** (test mode; saved on the device, shared as a code; apply a code as the new default like any balance code). Test switches: **Old deaths** (compare) and **Death test keys** (J ring of 8 around you, Shift+J clear, I kill the ring with the chosen impact, Shift+I next impact, `;` blast at the pointer, `[` slow motion, `]` pause, `\` step). A death is one event (`zdEvent`: position, look, profile, strength, direction, seed) that replays the same fall anywhere: send that for online play, not limbs. **Adding a weapon:** give it a profile in `ZLWPN` (or a new `ZLIMP` entry). **Adding a zombie type:** a `ZLWT` entry plus its looks.
- **Test Room** (`dev/test-room.js`; map `src/maps/testroom.json` from `node tools/gen/testroom.js`): GAME BALANCE → **TEST ROOM** (test mode). A quiet concrete room played like a Workshop playtest (nothing kept, saving off, account and map put back on leaving; Game Balance changes kept). Every gun, endless ammo, can't die, no waves. Keys: Z Walker / X Runner at the pointer (Shift: 8), C the picked type (Shift+C next), F freeze, V clear, G next gun, B GAME BALANCE (then BACK TO TEST ROOM), plus the Death test keys; Esc → Quit leaves. `trStart()`, `trBack()`, `trEnd()`, `trKeys(e)`. Suite `tests/suites/test-room.js`.
- **Death sheet:** `node tools/death-sheet.js out.png [--type 0|1] [--gun pistol|...|rocket] [--at 0.15,2] [--outfits m_a,f_b] [--set elbows=1]` kills every outfit facing all 8 directions (real game, headless Chrome) and photographs the fall and the body lying: check deaths after adding an outfit or a zombie type.
- **Death benchmark:** `node tools/bench-deaths.js [--only kill,corpses,breakdown,rocket,sustained] [--set dold=1] [--json out.json]` times kills at once (1-100), 160 bodies with 0/100 living, mass breakdown, blasts, sustained kills with heap. Compare `--set dold=1` (old deaths) with the default.
- **Dead bodies:** `ZLDEAD` in `chars/zombie-looks.js` (fall time and kinds, spread, blood pool, life, breakdown time, cap, phone cap; `blow`: guns that throw bodies back, [power, reach]). `ZLBLOOD`: blood drops on hits and kills and their splats. `zlPose(c, age)` gives a body's pose at any age. `zlDie(z)` adds one (hooked on `pKill`), `zlDeadDraw()` draws them on the ground (hooked after `zHoles`).
- **All bodies at once:** `node tools/gen/zombies/bodies.js [ID ...]` re-runs `from-atlas.js` on every atlas with its own options (the list lives in that file; add each new atlas there). Run it after any converter change.
- **Level heads (automatic):** the converter brings each direction's top to the middle height of the five by taking out or doubling the most alike torso rows, so a zombie doesn't grow or shrink as it turns. `--level 0` turns it off.
- **Sheet of several outfits:** `node tools/gen/zombies/sheet-cut.js SHEET.png PREFIX [--tol 16] [--grey N] [--scale K] [--names a,b]` cuts a sheet of outfits side by side (ChatGPT, flat background, even JPEG) into one transparent column each for from-atlas; `--scale` makes the art pixel a whole number (from-atlas needs it). `from-atlas.js --despur 1` then takes away JPEG specks and spurs round a figure (big dark areas stay).
- **Crawlers (Splitlings):** `--legs keep --level 0 --despur 1` with a coarser `--px` (6–8) so they come out Splitling size; sheets on white get `sheet-cut.js --tol 30` first. `ZLTYPE[t].crawl` picks `zlCrawlFrame` and the flat death; `.trail` adds the blood trail (`ZLTRAIL`). Preview: `node tools/chars.js looks out.png --type 5 --n 3`; deaths: `node tools/death-sheet.js out.png --type 5 --outfits crawl_a,crawl_b,crawl_c`.
- **Baked cell (`ZLBW`, 40 px):** looks are baked 4 px wider each side (`ZLBP`) than the 32 px drawing cell, so a Brute swaying or a crawler reaching is never cut off; everything is still drawn in 32-px-cell coordinates (pixel buffers carry the offset as `b.m`, honoured by `pxAt` and `pxBlit`). The look page is 25% wider.
- **Big bodies (`--legs keep`):** keeps the atlas's drawn legs (and arms) for big bodies; the game waddles them (`zlBigFrame`) and draws thicker, wider-set legs when they die. Big outfits are `ZLBIGOUT` / pool `ZLBIG` in `chars/zombie-looks.js`; types with `fam: 'large'` in `ZLTYPE` (Brute 2, Splitter 4) wear them. Atlases `tools/gen/zombies/src/brute_*_raw.png`, bodies `big_*`. Splitters wear their own 6 (`ZLBIG.split`, bodies `split_*` from `splitter_*_raw.png`); atlases that come at game size (32×416) are scaled ×4 nearest and converted with `--px 4`.
- **Shoulder row (`--shy N`):** sets where the arms join, N rows under the top of the head, when the converter places it badly (Male C and Female B use 20).
- **Garments that change colour (`--garb`, fixed mode):** e.g. `--garb "hat:h0-14,s.4,y<13;flannel:h0-14,s.4,y>=13;vest:h20-32,s.4,l.2-.52,body"`. Each garment is picked out by hue (degrees), saturation and lightness ranges, a zone (`head`, `body`, `all`, `y<N`, `y>=N` rows from the top) and a smallest patch (`nN`, default 6, so a mouth or blood drop of the same colour stays). Its pixels get letters of their own (`garb` in `zombie-bodies.js`). In `zombie-looks.js` an outfit lists colour choices per garment (`garb: { hat: [...] }`, cloth ramps; a garment named `hair` takes hair ramps; the body's own name keeps the drawn colour) and `slg` names the garment the arms' sleeves are. `zlGarbFn` shades the drawn colours into the chosen ramp.
- **Head styles from Dave's head:** `node tools/gen/zombies/head-styles.js out.png [--only 1,2 --scale 5]` turns Dave's head (all 5 directions) into zombie heads in 10 styles (skin, eyes, brows, mouth, blood) and renders a review sheet with the game's own baking. The chosen style becomes the heads in `zombie-parts.js`.
- **Map pools, codes and presets** (`chars/zombie-pools.js`, brief phase 5): a map's zombie mix is a spec (map file `zombieLooks`, a spawn zone's `looks`; docs/map-format.md): `zlSpecClean` (reads it safely), `zlResolve` (ready to deal: groups, Brutes, women's share, colour variety), `zlCode` / `zlUncode` (`ZAP1-` share codes), `zlPresets` / `zlPresetSave` / `zlPresetDel` (the built-in `ZLPOOL` plus the player's own, saved in `S.zap`), `zlPoolAt(x, y)` (which pool a new zombie is dealt from: a zone's, else the map's). Each pool gets its own look list per wave from the run seed, so every player's game deals the same. Previews: `zlPvDraw` (one look, any direction, pose and scale), `zlPvHorde` (a ring of looks walking).
- **Map Workshop → Zombie mix** (`editor/zombie-looks-panel.js`): in the Map panel (the map's) and on a selected spawn zone (its own; "Same as the map" by default): preset, group weights, outfits on/off per group, women's share, colour variety, Brute outfits, **Preview horde**, **Copy code** / **Paste code**, **Save as preset** / **Delete preset**, **Reset**. One undo step per change.
- **Character Lab** (`dev/character-lab.js`): GAME BALANCE → **CHARACTER LAB** (test mode). Pick a type (Walker, Runner, Brute, Splitter, Splitling), an outfit and each of its colour choices; see it in all 8 directions standing, walking and attacking at 1×, 2× or 4×; **RANDOMISE**; **Horde** shows 12 zombies from any mix; **COPY LOOK** copies the look as JSON. Warnings under the picture come from `zlCheck(look)`: nothing drawn, a gap across the body, pixels on the cell edge, unknown colours.
- **Check every outfit:** `node tools/chars.js check-parts [--warnings 1]` runs the Lab's checks on every outfit (errors fail; pixels the baked cell cuts off in some frame are warnings: frames are drawn with `ZLPAD` px of room each side to see them). Run it after adding or redrawing an outfit. Art that only touches the edge is fine.
- **What a cell crops at conversion:** `node tools/gen/zombies/from-atlas.js ID SRC.png … --figs out.png [--wide 40]` draws every direction's whole figure as the 32 px cell cuts it (top) and in a wider cell (bottom).
- **Online-ready deaths** (`chars/zombie-deaths.js`, `ZDNET`): kills and hits are packets (`zdPack` / `zdUnpack`, ~250 bytes JSON with the zombie's look in it: `zlLookPack` / `zlLookUnpack`); the fall, the limbs and every blood drop come from the packet's seed, and this screen plays its own kills from the packed copy too. For the netcode: set `ZDNET.on = 1` and `ZDNET.send = (kind, packet) => …` ('d' death, 'h' hit), and call `zdNetIn(kind, packet, zombie)` for each one received. The deaths settings must match on every screen. Test: `node tests/run.js online-deaths`.
- **Check:** `node tests/run.js zombie-looks zombie-pools character-lab online-deaths` (seeded dealing, variety, whole frames, feet on the ground, no gaps, game numbers unchanged, pools and the Workshop panel, the Lab, death packets).

### Zombie crowd behaviour
- **Purpose:** one shared system for how every zombie type moves in a crowd, with nothing per variant: soft collision on the feet (footprints), separation, flanking and movement prediction. It only turns a zombie's heading or nudges overlapping zombies apart; spawn rates, speeds, health and damage are never touched. With every switch off it is the game before it exactly (a test compares positions frame by frame). **Defaults (director, Dec 11):** soft collision on, separation 0.25, flanking on at 15%, movement prediction off.
- **Where:** `src/js/zombies/crowd.js` (`ZCR` settings, `ZCG` grid). It wraps `zSep` and `zSpreadA` (`zombies/spread.js`); the originals are `.base`. Test mode: Game Balance → **Crowd** (every switch and slider; settings codes carry them).
- **Soft collision:** each zombie has an elliptical footprint at its feet (half-width `ZCR.foot[type]`: walker 7, runner 6.5, brute 11, splitter 11; other types from their size; depth `flat` .75), pushed apart at `push` per second (45; today's body circles 10). Players have a footprint (`pfoot` 5 px) that zombies' feet keep off, never wider than a zombie's biting reach less 3 px, so bites land as before. Bosses are never pushed.
- **Separation:** strength `sep` (0 = off): zombies steer away from neighbours inside `space` × both footprints, at most `turn` radians (never backwards), fading out within `near2` px of the player. At most 12 neighbours count.
- **Flanking:** `flank` on: `fpct` % of plain walkers (type 0; a per-zombie roll, so the slider works live) head for a point `fdist` px out to one side and `fwrap` × that past the player; they commit to their side for `fmin`–`fmax` s and switch only if that side is blocked when the time is up; a slow weave (`wv`) keeps them from moving in step. Close to the player (60 px) they go straight in.
- **Movement prediction:** `pred` on: zombies that can see the player aim at where the player will be (smoothed velocity × up to `lead` s). Off by default.
- **Neighbours:** one grid per frame in typed arrays (feet position and footprint per zombie), cell = the widest personal space, built after zombies move and read by the next frame's steering.
- **Measure it:** `node tools/crowd-sim.js [--map open|N] [--n 130] [--secs 30] [--from ring|east] [--move still|circle] [--set '{"sep":0.5}'] [--only current,both] [--perf 1]` runs the four scenarios (current, separation, flanking, both) on the same seeded horde in the headless game and prints arrival times, contact, stacking, bites per minute, spacing on the way in, side arrivals, flanker switches, wobble, stuck zombies and (with `--perf`) ms per frame at n and 4n zombies.
- **V2 (the director's brief, Dec 11; each its own switch on the Crowd tab, all off by default, and with all three off the V1 code path runs untouched):** *distributed targeting* (`dist`: `ddir` % pursue directly, the rest head for their own point `drad` body widths round the player, kept `dmin`–`dmax` s, closing in as they near; only while the way is clear), *individual movement prediction* (`ipred`: `ppct` % predict, each with its own look-ahead `pmin`–`pmax` s for life; off = `pred`/`lead` for everyone), *individual reaction delays* (`rdel`: each zombie refreshes its idea of the player every `rmin`–`rmax` s on its own clock). Priority per zombie: close in (within `ZSPR.near` or `dnear` body widths) → flank → own point → the usual path; close-in always uses the real player. A body width is 2 × the type's body radius (walker 16 px). `zcV2A`, `zcAnchor`, `zcDistA`, `zcLook` in `zombies/crowd.js`.
- **V3 (the director's brief, Dec 12; its own switch, off by default; off = V2 exactly):** *congestion-aware movement* (`cong`): `cpct` % of zombies (kept for life) check every `cint` s on their own clocks; with `cthr` or more zombies within `crad` body widths and a good share of them ahead, a zombie picks a spot to one side `cdmin`–`cdmax` body widths away (left/right candidates scored on crowding at the spot and on the way, others already heading near it, a little chance; only spots with a straight way there) and walks to it for `ccmin`–`ccmax` s, then `ccd` s cooldown. Fixed on the ground; ends on arriving, time, blocked way, stuck, or within `cnear` widths of its player. No straight way out (corridors, doorways) = no dispersal. Priority: close in → dispersing → flank → own point → the usual path. `zcCongA`, `zcCongEval`, `zcCount` (grid query), `ZCDS` in `zombies/crowd.js`.
- **Fix with V2 (Dec 12):** a distributed zombie whose point is unusable (not walkable, way blocked) picks a new point instead of waiting out its commitment on the usual path. On Dave's House about 95% of far zombies' points were unusable round the house, so distributed targeting hardly ran there; on open ground nothing changes (same positions as before, seeded check).
- **Crowd presets:** Game Balance → Crowd → PRESETS: built-in **Crowd Behavior V1 – Baseline**, **Crowd Behavior V2 – Starting values** (`BALPRE` in `dev/balance-editor.js`) and your own (SAVE AS PRESET, kept on the device in `S.balp`). Loading one sets every row on the tab (rows it doesn't name go to the defaults) and leaves other tabs alone. Other tabs can get presets by adding to `BALPRE`.
- **Debug overlays:** test switch **Show crowd congestion** (`crc`): per zombie taking part, the count round it (red at the threshold), an orange ring when its way is crowded, the detection radius, its heading, a purple line to its dispersal spot with the seconds left, grey crosses at turned-down spots, a tag (CLOSE, DISPERSE, FLANK, POINT, PATH), and a count at the top (dispersing, crowded, cooling down, taking part). Test switch **Show crowd targeting** (`crd`, `zcDbgDr`): each zombie's line to what it heads for (red closing in, orange flanking, cyan its own point, pale its idea of the player), magenta crosses at predicted positions, the targeting radius round each player.
- **Measuring V3:** `node tools/crowd-sim.js --map funnel --move kite --only v1,v2s,v3,v2v3` (`--map funnel`: a wall with a 60 px doorway, the horde beyond it; scenarios `v3` = V1 + space 2.5 + V3, `v2s` = V1 + space 2.5 + V2, `v2v3` = both). Columns `groups` (separate groups of 3+), `bigGrp` (the biggest group's share), `dispNow`, `dispMin`, `ends`.
- **Measuring V2:** `node tools/crowd-sim.js --only v1,v2 --move kite` (also `v2dist`, `v2pred`, `v2react`; `--move rev` turns back every 3 s; `--cols` picks columns). New columns: `react50`/`reactSd` (how long far zombies take to change course after a turn-back, and how spread that is: small spread = turning in unison), `lockstep`, `burst95`, `ball` (how spread the horde is), `sec250`, `ahead` (share arriving from in front of the player).
- **Tests:** `tests/suites/zombie-crowd.js`.

### 2.5D picture check (`dev/picture-check.js`, `tools/pv-jitter.js`)
- **Purpose:** measures how far the 2.5D view's cached pictures are from fresh paintings while the camera moves, instead of trusting the game's own estimate. The maps "jittered" three times (Dec 11, 13, 15) because pictures were further off than reckoned; this is how to find out which and by how much.
- **In the game (any device):** test mode switches **2.5D picture check** and **Frame time readout**. The panel adds: pictures on screen, new paintings a frame, the ms allowed for them; and with the check on, the mean and worst edge error in px and how many checked pictures were 2 px or more off (10 pictures a frame, in turn). Good: mean under half a pixel, worst 2. It costs a few ms a frame while on.
- **From the command line:** `node tools/pv-jitter.js` runs ten standard walks over the six 2.5D maps (one line each: pieces, new pictures a frame, mean error, how many were ever 2 px / 3 px off). `--map 1 --from 560,400 --by 0,2.2` runs one walk and lists its worst pieces with the game's estimate beside the true error ("est 0.3 / true 5" is a wrong rule). `--old 1` the rules before Dec 15; `--budget 6` ms a frame (12 is like a fast PC); `--shear 0|1`.
- **How it compares:** `pvChkCmp(a, t, w, h)`: in every row and column where both pictures have something, how far apart their first and last solid pixels are; the mean and the 90th percentile.
- **Needs:** the command line tool needs the recorder's Playwright set-up (as the horde benchmark). The in-game check needs nothing.
- **Tests:** `tests/suites/pictures.js`.

### Horde benchmark
- **Purpose:** how many zombies the game runs smoothly: times the update and the drawing per frame in the real game (headless Chrome) for each horde size, old sprites against the new looks.
- **Where:** `tools/bench-horde.js`.
- **Use:** `node tools/bench-horde.js --n 0,60,130,300,500 --onscreen 1 --types 0 [--old 1]`. Headless Chrome draws on the CPU, so the numbers are a worst case; compare runs, don't read them as real fps. On a real device: test mode switches "Horde test key" (H adds 50 zombies) and "Frame time readout".
- **Needs:** the recorder's Playwright set-up.

### Survivor atlas converter
- **Purpose:** turns a ChatGPT atlas drawn on Dave's layout (10 columns: 2 idle + 8 walk; 8 rows E SE S SW W NW N NE; any size, no exact pixel grid) into a game atlas: brought down to 32×46, one shared palette, drawn arms removed if there are any (sleeves found by colour in the full-size art; over the body they take the body's colour, outside it they are cleared), every frame on the ground row, a dark outline, and the json (shoulder row and width from the sleeves, or for an armless atlas from the shoulder row and the torso's width against Dave's; body bob).
- **Where:** `tools/gen/survivors/make.js`, sources in `tools/gen/survivors/src/` (`ID_atlas_raw.png`). Settings per survivor are the table `S` at the top: source, layout, white background (`bg`), the sleeve test (`arms`, or `null` for an armless atlas), sharpening, palette size, smoothing and the rows they apply to. `tools/gen/bill/make.js` still works (it runs `survivors/make.js bill`).
- **Smoothing:** 1–2 px bulges on an otherwise straight edge of the torso (left over from the arm cut) are trimmed (`--smooth 0` turns it off).
- **Sharpness:** each pixel takes the medoid colour of the middle 70% of its footprint (`--sample medoid --core .7`), not the average, and the head is lightly sharpened (`--sharp .8`) before the palette (`--pal 56`), so the face reads at screen size.
- **Use:** add an entry to `S` (copy Bill's; for an armless atlas set `arms: null`), then `node tools/gen/survivors/make.js ID [--preview out.png]`, `node tools/chars.js check ID` and `node tools/chars.js sheet ID out.png`. Command-line options override the entry.
- **Figures off an even grid (`grid: 'auto'`):** for atlases whose cells are not 32:46 or whose figures sit off an even grid (Susie's): the figures' columns and rows are found, a line through their middles and ground lines gives each cell, the row pitch sets the scale (`scale` to change it), and each direction is centred on the body below the head (`lower`, default .4), not on a bun or brim.
- **Figures spaced unevenly (`grid: 'runs'`):** like `auto`, but each cell sits on its own figure's column and row (not a straight line through them) and samples only its own figure's box, so a neighbour's plume or hair never gets in (Tim's atlas: rows and columns up to 15 px off).
- **Design sheets:** a sheet that is not on Dave's layout can be previewed at game size without writing anything: `node tools/gen/survivors/make.js bill --src SHEET.png --cols 1 --bg white --arms none --dry 1 --preview out.png` (crop it first to a column 32/46 as wide as one figure's cell is tall).
- **Survivor bosses:** a `CRDEF` entry for a survivor also draws that survivor as a boss (`CRBP` in `chars/rig.js` wraps `svUpd` and `svBody`), with their own gun `CH[ci].w`. Their shots start at the rig's barrel tip (`crBossTip`, wraps `svShot`). When the old drawing puts the gun away (`svBody` option `gun: false`, e.g. Tim's sword charge) the rig draws a no-gun pose (`ng`) and the rig paints the pixel-art sword `CRSWORD` into the boss's picture like a gun (both hands side by side on the handle, behind the body when facing away), at the angle `CRSWA[ci](z)` gives (`'up'` = high guard, hands beside the head and the blade up and back over it; `'low'` = carried at the side, point forward and down; `{swing: 0..1}` = from the guard through the aim down to the low carry). `CRSWU[ci](z, dt)` keeps the visual state after each `svUpd` (Tim: swing at the closest pass of a player during the dash, or when it ends), and the old `svSword` is skipped (`CRSWD`). `CRDEF` `extDrop`: a pistol held that many px below the shoulders (Tim, so it stays under his helm). Robot's telescoping punch (`svPunch` in `bosses/survivors.js`) starts at `svPunchAt`: his shoulders on the new art (the old sprite's chin otherwise), and is drawn behind him when he punches away from the camera.

## Art and sprites

### Sprite atlases
- **Purpose:** characters, zombies and projectiles.
- **Where:**
  - `src/assets/sprites/zombies.png` (`ZS`) and `survivors.png` (`PS`, `XS`, `HLA`).
  - The frame tables are in `render/sprites.js`.
- **Use:**
  - A survivor has 6 walk, 4 idle and one gun frame per gun (19 now): 48×64 body, 80×32 gun, each with its pivot.
  - Boss poses are extra keys, for example `PS[19].lsm`.
- **Limits:**
  - Frames are placed by hand. A new gun needs a frame for every survivor.
  - New frames go below the old ones.
- **Check:** `node tools/catalog.js sprite`; `headlamp.js` checks that old frames didn't move.

### Other art systems
- **Survivor colours and camos:** `render/survivor-colours.js`, `render/camos.js` (`gunOnly` / `gunPic` for store pictures).
- **Shadows:** `render/shadows.js`. Every sprite casts one automatically from `zFr` / `pfr`.

## Gameplay systems (reuse before writing new ones)

| System | Where | Notes |
|---|---|---|
| Weapons | `WP` (`data/tables.js`) plus parallel tables `AMT`, `MAG`, `RLT`, `RLS`, `FSN`, `MZ`, `FS` and `PS[i].gun` | Follow ARCHITECTURE's "Adding a gun" checklist. Special guns have their own modules in `weapons/`. Blueprint tier `tr`. |
| Extras (gear) | `EXI` (`extras/extras.js`) | 2 slots, separate from the 4 weapon slots. The Headlamp (`extras/headlamp.js`) is the example. |
| Survivors | `CH` (`data/tables.js`), unlocks in `progress/survivor-unlocks.js`, mastery and perks in `progress/mastery.js` | |
| Survivor bosses | Stats `SVS` and shared AI in `bosses/survivors.js`; each boss's own file in `bosses/` | Bill, Ken and Watts show phases, rotations and map hooks. `CCBOSS` lists the bosses that work on any map. |
| Vehicle boss that drives like a car | `bosses/cruiser-drive.js` | `crDrive(z,dt,tx,ty,speed)` in place of `tkDrive` for a boss with `z.L`, `z.W`, `z.hd`, `z.sp` on a map with a road graph: it goes round whatever stands on the roads, turns on a turning circle and never ends up inside anything. The roads' widths come from the map's road paths (`HS.RG.rd`). Tune in `CRUZ` (its turning speed `ts` is in Game Balance → Speed). `crDraw3` draws it as the 3D police car in the 2.5D view. A map is ready for it when a lane of three grid cells stays open along every road (the check in `tests/suites/mainst.js`, "a lane with room for the cruiser"). |
| Boss encounters | `ENC` (data per map id), `ENCSTEP` (introduction steps), `ENCIDLE` (idle loops), `ENCC` (numbers) in `bosses/encounters.js` | A survivor boss living on his map before his wave: where he is, his idle loop (the Warehouse robot sorts boxes: `sorter`), the wave that brings him, an introduction as a list of steps (walk, face, reach, wait, say, state, sfx, visor, lights, strike, break, belts, boss), a glass panel he breaks (wall gone, `grid()` again), the real boss handed over in his place, his lines when beaten (`post`), and how the map starts outside the campaign (`free:'after'`: as the campaign left it). Hooks `cmBuild`, `svSpawn`, `svTick`, `svDown`, `svTalk`, `svMove`; nothing in the shared boss code changed except the wave hold (`encBusy`) and `KN.own`. A new one (Susie out of the school bus): an `ENC` entry, a room or a vehicle on the map, new steps or an idle loop if needed. Pieces: safety glass walls (`world/perspective-glass.js`, styles `sglass`/`sgdoor` in `kit-walls.js`), sorting props (`world/sorting-pieces.js`), belts it runs (`o._cv` in `whConveyor`), the rig's carry pose and red visor (`p.cb`, `p.rv`, `crImg(D,'rv')` in `chars/rig.js`). Tests: `tests/suites/encounter.js`. |
| Zombies | `ZT` (stats), `ZC` / `ZCFG` (`zombies/spawn-system.js`: tiers, caps, intro waves) | |
| Spawning | `ZSPN` (`zombies/spawn-near.js`), `ZUN` (`zombies/unstuck.js`), `ZPACE` (`zombies/wave-size.js`), `ZLIM` (`multiplayer/helpers.js`) | Crawl-outs, walking-distance band, freeing stuck zombies, wave pacing, alive limit. |
| Crafting | `BPG` (`crafting/blueprints.js`), `crafting/benches.js`, `break.js` | Benches, blueprints, Zombie Pts, the break between waves. |
| Campaign | `SEC`, `SLATE`, `SFIN` (`campaign/sections.js`), `campaign/custom-campaign.js`, `escape.js`, `lives.js` | Sections, slots, finales, lives. |
| Split screen | `src/js/multiplayer/` | Every feature must work with `PL` (all players), not just `P`. |
| Saves | `system/`, `core/boot.js`, `world/map-store.js` (IndexedDB maps) | Old saves must keep loading. |

## Balance

### Game Balance editor
- **Purpose:** edit most numbers live and share them as a code.
- **Where:** `dev/balance-editor.js` (`balInit`, `BALM`, `BALD`).
- **Use:** Options → Test code → GAME BALANCE. Codes are "ZDB1-" + base64 JSON. To make a code the new default, follow the procedure in `CLAUDE.md`.
- **Limits:** changes stay on the device (`S.bal`) until they are applied to the source.
- **Check:** `balance-editor-and-test-switches`.

### Playtest presets
- **Purpose:** 8 complete styles, with a scorecard and tuning guide.
- **Where:** the doc at https://claude.ai/artifact/JYgt1pAnPmwPtvmULaGLeK.
- **Check:** the tests check that every preset code still loads in full.

## Test mode and debugging
- **Test switches** (`dev/test-switches.js`, `DTL`): unlock everything, unlimited Scrap, infinite health, weapon cycle key (G / Shift+G steps through every weapon, `dtCyc`), horde test key (H adds 50 zombies, Shift+H removes 50, `dtHorde`), old zombie looks… each one its own switch. Real progress is backed up and restored (`dev/test-code.js`, `DVK`).
- **Boss intro key** (`encu`, `bosses/encounters.js` `encDev`): in game, U on a map with a boss encounter skips to its introduction (the campaign: its boss wave; nothing in Free Play, where the room starts as the campaign left it).
- **Spawn diagnostics** (`dev/spawn-diagnostics.js`, PC only) and **Show stuck zombies**.
- **Frame time readout** (`dev/frame-meter.js`): update and draw time, and slow frames split into the game's own work and "outside the game". On a 2.5D map it also shows the pictures on screen and how many were painted again a frame.
- **2.5D picture check** (`dev/picture-check.js`, switch `pvc`): how many pixels the standing pieces are off, shown in the frame time readout (see "2.5D picture check" above).
- **Crash log** (`core/errors.js`: `showErr`, `errWhere`, `clErr`): Options → Crash log → Copy log. It records the function names and line of each error.

## Planned (build when a task needs it)
- **`tools/validate.js`:** checks that the parallel weapon tables are the same length, every survivor has every gun frame, every map passes check-map, and preset codes load.
- **Character system stage 2:** grips for every gun, reload/hurt/downed/revive poses, the headlamp, colour variants; then Bill and the Walker on the same tools.
- **In-game Character Preview** in test mode (8 directions, aim sweep, states at 1× and 4×) for director playtests.
- **Weapon DPS report** and **wave size calculator** from `WP`, `ZT`, `ZPACE` and Game Balance values.
- **`tools/gen/`:** generator scripts for maps and content.
