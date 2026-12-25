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
- **A restart:** `runSuite(code, { storage: { deadyard: savedJson } })` starts the game with that in the browser's storage, to test what a save keeps (`tests/suites/roster.js`).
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

### Map screenshots (regression check)
- **Purpose:** proves a change that should not touch the maps didn't: every built-in map in the real game (headless Chrome), five spots each, with the clock and the dice frozen from before the game loads, so two runs of one build give the same pixels.
- **Where:** `tools/map-shots.js` (needs Playwright, like the gameplay recorder).
- **Use:** `node tools/map-shots.js OUTDIR [ROOT]` takes the 95 shots of `ROOT/index.html`; `node tools/map-shots.js --diff DIR_A DIR_B` compares two sets and exits 1 if any pixel differs. For a branch against main: `git worktree add /tmp/main origin/main`, shoot both, diff.
- **Why frozen:** without it the 2.5D maps (roof fades, banners, the minimap) differ by tens of thousands of pixels between two runs of the same build, and the old sprite can show for a moment before the character art decodes. It waits for the new art before the first shot.
- **With:** the `protected-maps` suite (fingerprints of what each map draws while it is built) and `git diff origin/main --stat -- src/maps src/js/world src/js/render`.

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

### Old saves against a new campaign
- **Purpose:** an update must never close a map somebody could already play. This finds it before the players do: it plays random campaigns by the unlock rules of an older build and asks the newer one about every account.
- **Where:** `tools/old-saves.js`.
- **Use:** `git show origin/main:index.html > /tmp/old.html`, then `node tools/old-saves.js /tmp/old.html [NEW.html] [--n 400] [--seed 1]`. A few seconds.
- **In → out:** two built games → the campaign's sections (new maps marked), how many accounts were tried, and each map that closed, with an account it closes for. Exit code 1 if any did.
- **When:** whenever a map joins, leaves or moves in a section (`campaign/sections.js`), before the merge.
- **Limits:** maps only; not survivors, guns or custom campaigns.
- **Check:** on the builds of Dec 23 before and after Section 4 it reports the locked Neighborhood; on the merge of Dec 24 nothing.

### Map Workshop
- **Purpose:** the in-game map editor, for players and for building the game's own maps.
- **Where:** `src/js/editor/`.
- **Use:** main menu → CREATE. The tools:
  - Room (O), Opening (D), Area, Path and road graph, Feature, Prefabs.
  - Layers, lock, collision shapes and Solid.
  - Time of day (lighting panel).
  - Problems list (`cmLint`), Playtest (keeps nothing it earns), import / export.
  - **CONTROLS** (top bar, or ? / F1): every key and mouse binding, with snapping on/off and its size. Shift+S snap; `,` `.` snap size (1–64 px, kept on the device); snap off places freely to 0.1 px; Ctrl (⌘) while dragging snaps the other way; arrows 1 px, Shift a snap step, Alt 0.1 px.
  - Points of paths, the road graph and polygon collision shapes: click, Shift+click, a box; drag; Alt+click or Delete removes; double-click a line adds (`editor/points.js`).
- **Changing a binding:** edit `EDKEYS` or `EDMOUSE` in `editor/editor-keys.js` (Prop Studio: `PSKEYS`, `PSTHELP`; its polygon ground box reads `EDMOUSE`'s Points rows, so a change there changes both). The handlers read them and the Controls panel lists them; `tests/suites/editor-controls.js` checks every key the editor had is still bound and the panel lists every binding.
- **In → out:** a map file in format v3 (`docs/map-format.md`).
- **Limits:**
  - Mouse and keyboard only.
  - The editor can't make new prop art. New props are code in `maps/props/`.
  - Player prefabs live on the device (IndexedDB).
- **Check:** `node tests/run.js map-editor building-kit editor-controls`.

### Workshop selection screen and the editor list
- **Purpose:** one way into every editor. Main menu → WORKSHOP shows a tile per editor.
- **Where:** `src/js/ui/workshop-home.js`: `WSED` (the editors), `wsHome` / `wsHomePage` / `wsTile`, `wsArt` and `wsPaint` (tile pictures from the game's art), `wsSoon` (the page of an editor still being built), `wsGuard` / `wsUnsaved` (unsaved work, asked about before the page closes).
- **Use:** a new editor is one entry in `WSED`; see `docs/WORKSHOP-EXPANSION.md` ("Add an editor"). Its unsaved work: `wsGuard(id, fn)`.
- **Reuse:** `wsChars()` lists every character on the character system; `canvas[data-wzc="id,row,col"]` and `canvas[data-wzg="weapon"]` painted by `wsPaint` show an atlas cell or a gun picture at 1 art px per canvas px in any menu.
- **Check:** `node tests/run.js workshop-home`.

### Shared pixel editor
- **Purpose:** one pixel-art editor for every editor that changes pictures (Sprite Editor now, Weapon Editor next): exact one-pixel tools, colours, selections, undo, drafts, a live preview. Details: `docs/WORKSHOP-EXPANSION.md` ("Phase 2").
- **Where:** `src/js/editor/pixel/`: `pe-doc.js` (document and pixel operations, no screen code), `pe-color.js`, `pe-view.js` (canvas, zoom, pointer), `pe-preview.js`, `pe-drafts.js`, `pe-ui.js` (`peOpen(host)`, `peClose`, `peBack`). `src/js/editor/sprite-editor.js` is the host for a character (`seOpen(id)`).
- **Use:** Workshop → SPRITE EDITOR → a character. From code: `peOpen({id, title, kind, doc: {w, h, frames, strips, label}, back, dirs, anims, preview, buttons, on})`.
- **Host hooks:** `pose(E, t)` (draw the preview its own way), `pvControls`, `panels`, `overlay(g, o)` (called under and over the picture), `neighbour` (which frame is before / after), `beside(E)` (more pictures for SIDE BY SIDE: `[{g, items: [{k, n, buf}]}]`, `buf()` a pixel buffer or a promise of one; the Weapon Editor's `weBeside` offers every other weapon), `buttons`, `on`, `input`.
- **Side by side** (`editor/pixel/pe-beside.js`; S, or SIDE BY SIDE on the zoom bar): a second canvas beside the picture showing the next or previous frame, any frame, this frame as it was, or a host's picture. Same zoom and pan (the two canvases are the same size, so a pixel sits at the same place in both); any click on it picks that pixel's exact colour; EDIT THIS ONE / Shift+S swaps which frame is edited. The timeline marks the frame beside. Open or closed, and next / previous / original, are kept in `zd_peui`.
- **Reuse:**
  - A new picture editor is a host; it writes no drawing code.
  - `pe-doc.js` works on plain pixel buffers (the `chars/pixels.js` format) and runs in Node: `peDot`, `peStroke`, `peFill`, `peReplace`, `peOutline`, `peSelRect`, `peSelPath`, `peLift` / `peFloatMove` / `peFloatSize` / `peFloatRot` / `peFloatFlip` / `peDrop`, `peEdit` (one undo step), `peRevert`, `peChanged`.
  - `seAtlasCut(px, j)` / `seAtlasJoin(frames, j)` turn a character atlas into frames and back (cell size from the character's `.json`).
  - `pePalette(frames)` lists the colours in any pixel buffers.
- **Limits:** mouse and keyboard only. Drafts live on the device (IndexedDB `kv`, keys `pedraft:<id>` and `perec:<id>`); nothing is written into `src/` yet (Phase 3, through the PC helper).
- **Check:** `node tests/run.js pixel-editor`, and in a real browser `node tools/pe-check.js`.

### Sprite Editor and applying character sheets
- **Purpose:** the owner fixes characters himself: a pixel, a frame, a direction, with the game's own drawing as the preview; players can draft, test and export too.
- **Where:** `src/js/editor/sprite-editor.js` (library `seLib`, host `seHost`, preview `sePose`, reference `seOverlay`, test `seTest`, `sePng`, sprites of your own `SEMINE`); developer part `src/js/dev/sprite-publish.js` (`@dev`) and `tools/lib/sprite-publish.js` (`publish`, `revert`, `state`), endpoints `/api/chars/*` in `tools/dev.js`.
- **Use:** Workshop → SPRITE EDITOR → a character. Developer: start `Zombdash Map Editor.cmd`, then FILE… → APPLY TO THE GAME, then PUSH TO GITHUB.
- **What applying does:** writes `src/assets/chars/<id>.png` (same size only), backs up the replaced file (`.map-history/chars/<id>/`), keeps the game's first sheet in `tools/gen/survivors/originals/<id>.png`, notes the id in `tools/gen/survivors/hand-edited.json`, logs in `docs/ASSET-CHANGES.md`, rebuilds. It never commits.
- **Before converting a survivor again:** `tools/gen/survivors/make.js` stops on an id in `hand-edited.json`. Check `docs/ASSET-CHANGES.md` and ask the owner before `--force 1`.
- **Reuse:**
  - `seWithAtlas(D0, atlas, cache, f)` runs any rig drawing with another sheet and always puts the game's back.
  - `sePng(px)` is an exact PNG writer in the browser (no canvas, so no colour drift).
  - `trStart({ws: 1, ci, gun, title, back})` (`dev/test-room.js`) is the Workshop's test area for any editor: no waves, no dying, every gun, back to the caller. The Weapon Editor will use it.
  - `seBox`, `seHipOf`, `seEdges` measure a figure.
- **Check:** `node tests/run.js sprite-editor`, and `node tools/pe-check.js`.

### Weapon Editor and applying weapons
- **Purpose:** the owner changes a weapon himself: its picture, where it sits in the hands (to the pixel), how it is held, its numbers; with the game's own drawing as the preview and a test against zombies. Players can draft, test and export too.
- **Where:** `src/js/editor/weapon-editor.js` (library `weLib`, host `weHost`, `weGameLook`, `weLookOf`, `weWear`, preview `wePose`, GAMEPLAY `weGameplay`, test `weTest`, weapons of your own `WEMINE`); game side `src/js/weapons/weapon-custom.js` and the generated `src/js/data/weapon-edits.js`; developer part `src/js/dev/weapon-publish.js` (`@dev`) and `tools/lib/weapon-publish.js` (`publish`, `revert`, `state`), endpoints `/api/weapons/*` in `tools/dev.js`.
- **Use:** Workshop → WEAPON EDITOR → a weapon. Developer: start `Zombdash Map Editor.cmd`, then FILE… → APPLY TO THE GAME, then PUSH TO GITHUB.
- **What applying does:** writes that weapon's entry in `src/js/data/weapon-edits.js` (never `data/tables.js` or `chars/guns.js`), backs up the file (`.map-history/weapons/`), logs in `docs/ASSET-CHANGES.md`, rebuilds. Revert removes the entry.
- **A new weapon for every player:** make it in the Weapon Editor (NEW WEAPON), then FILE… → ADD TO THE GAME. It takes the next weapon number for good and fires like the weapon it was made from. REMOVE FROM THE GAME takes out the newest added one only. Library: `add`, `remove`, `baseCount`; game side `wxAdd`, `WXBASE`, `WXNEW` in `weapons/weapon-custom.js`. A weapon that fires in a new way still needs code ("Adding a gun" in `docs/ARCHITECTURE.md`).
- **Before changing a weapon's numbers or art by hand:** look in `src/js/data/weapon-edits.js` and `docs/ASSET-CHANGES.md`. An entry there lies over the tables, so a table edit alone won't show. Never renumber or delete an added weapon by hand: saves keep guns by number.
- **Reuse:**
  - `WXF` is the one list of editable weapon numbers (range, step, plain explanation). Add a row there and the editor, the file format and the publisher all know it.
  - `wxGet(i)` / `wxPut(i, st)` read and write a weapon's numbers across `WP`, `MAG`, `RLT`, `AMT`, `FSN`, `FS`; `wxKeep` / `wxBack` put them back exactly.
  - `wxLook(i, look)` puts an exact picture, points, class, hold and recoil on a gun; `weWear(i, look, st, f)` does it only while `f` runs.
  - `trStart({ws: 1, ci, gun, stats: 1, real: 1, lock: 1, title, back})` is the weapon test: real reloads, group size, a numbers box (`trStats()`).
  - Shared editor: `D.ext` (data that undoes and saves with the picture), `host.tools` / `host.pointer` / `host.key` (a tool of the host's own), `peCenter(html)` (a host page over the canvas).
- **Check:** `node tests/run.js weapon-editor`, `node tools/pe-check.js`, `node tools/pe-dev-check.js`.

### Workshop acceptance tests (`tools/acceptance.js`)
- **Purpose:** the owner's 22 acceptance tests for the Workshop, done as he would: a real browser, mouse and keyboard, in the brief's order (enter the Workshop, each editor, one pixel off Dave's west walk, eyedropper, a new colour, undo and redo, eight directions, a draft, a test in the game, the Rifle one pixel up, its numbers, a test on zombies, a new weapon, restore, and the Map Editor, Prop Studio and a normal run). Then: every character and weapon opens unchanged, no canvases or memory left behind, drawing speed.
- **Use:** `node tools/acceptance.js` (`DSF=2`; `SHOT=dir` for pictures; `REPORT=file.json`). Needs playwright like `tools/pe-check.js`.
- **When:** before merging any Workshop change into main. Results of the last run are in `docs/WORKSHOP-EXPANSION.md`.

### Pixel editor browser check (`tools/pe-check.js`)
- **Purpose:** what the Node suites can't do: a real mouse and keyboard on the real canvas. Opens Dave, then the Rifle in the Weapon Editor, and checks one-pixel edits, the eyedropper's exact colour, typed and wheel colours, opacity, undo and redo, a one-pixel nudge, all eight directions, that the preview's clock is never reset by an edit, drafts, recovery and restore original, and side by side (Walk 5 beside Walk 4, picking colours off it, EDIT THIS ONE, the Pistol beside the Rifle). 151 checks.
- **Use:** `node tools/pe-check.js` (`DSF=2` for a high-density screen, `SHOT=out.png` / `SHOTB=out.png` (side by side) for a picture). Needs playwright like `tools/map-shots.js`; with only playwright-core, set `CHROME`.
- **Add to it:** new editor features get a check here when they depend on the pointer, the canvas or the keyboard.
- **The developer path:** `node tools/pe-dev-check.js` does APPLY TO THE GAME and RESTORE (a character, a weapon), and ADD TO THE GAME and REMOVE FROM THE GAME (a new weapon, played in a run), end to end with the real helper, in a scratch copy of the repo (the real one is never touched).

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
  - `src/js/editor/prop-studio.js`: the Studio (`psOpen`) and the test arena (`psTest`, `psArena`, `psReturn`). A ground box can be a polygon (`foot.pts`; `psPoly`, `psPolyDown`/`Move`/`Up`, `psPtIns`, `psPtDel`); in the game it becomes the map's polygon shape (`prFootOB`).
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
| Section 2's shared looks and pieces | `world/section2.js` | `s2Own(maps, {kind: [builder, d, base]})`: 3D models and solid feet for some maps only; `s2Veh`: a vehicle's model on those maps. Wall surfaces: `wmStone` (stone blocks in courses, moss), `wmWindow` (whole, broken, boarded windows in any wall, lit or dark, round-topped), `wmOf` (what wall a window or door sits in), `wmRule` (a face's ruler); `ironfence` walls as see-through iron bars. Shapes: `s2Prism` (a flat outline standing up), `s2Slab` (a front outline cut out of a slab, a picture on it), `s2Lean` (makes a piece crooked), `s2Bare` (a bare tree of real limbs: height, trunk, forks, spread). Pieces: gravestones of eight kinds, wooden cross, stone post, wreath, coffin, stake lantern, log, broom, rubble, well, round table, jerry cans, the semi. |
| Lights and shapes in `world/section2.js` | `s2RoofNight`, `S2BODY`, `s2Loft`, `s2Bole` | `s2RoofNight(q, amb, sky)` in a map's `CMLWALL`: the yard's lamps stay off the flat roofs drawn over the yard, the rooms' light glows in the skylights (the Foundry). `S2BODY`: covered bodies and body bags with a shape on all five maps. `s2Loft`: a soft low shape from cross-sections. `s2Bole`: a bare tree's trunk hides who is behind it. |
| A night map's light on its standing walls and roofs | `CMLWALL[map id]` in `world/kit-lighting.js` | The light map is the light on the ground; a wall or roof covers ground behind it on the screen. `CMLWALL[id] = (q, k, amb, t, flash) => …` repaints what they cover before the light goes on. Examples: `mnWallLight` (every wall and hedge lit by the lamps in front of it, `s2-mansion.js`), `s2RoofNight`. A single light on a wall or window: `gydFaceLt` (`s2-graveyard.js`). |
| Models with moving parts, over people, pits | `world/s2-foundry.js`, `s2-graveyard.js`, `s2-forest.js` | `biAt` (a part beside another, in the right order from both sides), `biOver` / `gydCov` (an overhead piece fades when it covers someone's picture), `M.see` (whoever is behind a building shows through it), `biTake` + `biLive` / `foMoves` (fire and melt drawn live on a piece that stays a cached picture), `gydPit` / `mnPit` (a real hole in the ground), `w.dh` (a doorway's own height in a wall taller than 100). |
| Figures and round shapes | `world/s2-mansion.js`, `s2-graveyard.js`, `s2-forest.js` | `mnLoft` (round and swelling parts, cloth in folds; faces with `nl`: no outline), `mnTurn` (a finished piece tipped over), `gydLoft`, `foLoft` / `foStone` / `foBark`; `mnDancers` (bones from thin rods, the kit prop `skelpair`). |
| Roads and barriers standing up | `world/s2-highway.js` | `HWPATH` {path kind: painter} makes paths stand (guard rail, median, sandbags, razor wire), `hwOver` (overhead sign boards), `hwCar` (smashed or burnt cars from a profile), `HWVL` (where a vehicle's lamps are), `hwTopAt(x, y)` (how high what stands there is), `HWSL` (Officer Ray's slide over cars). |
| Woods | `world/s2-forest.js`, `tools/gen/section2-forest.js` | `foEdge` (standing shrubs along `woods` paths), `foFew` (fewer outlines to cut a crowd at), `foSmoke` (pixel smoke from any height); in the script `cutPath` (a path through a woods outline), `widen`, `forest` (where a tree may stand). |
| One map's own look, by script | `tools/gen/section2-<map>.js`, `section3-<map>.js`, `section4-<map>.js`, `section5-<map>.js` | Each map's edits by id (`tools/lib/map-edit.js`; Urban Outskirts, the garage and Section 4's Old West, Military Base, Lost Vegas, Last Stop Junction and Port Mortem are written whole: `[--check] [--plan out.png] [--dry]`); safe to run again ("nothing to do"). Change the script, not the map file. |
| Section 3's shared pieces | `world/section3.js` | `S3MAPS` / `S3SET` (the five Zombville maps and the hospital's other levels), `S3ALL`, `s3Own` (as `s2Own`), `s3Veh`; helpers `s3Box` (a box with a picture on its top laid out as you see it), `s3Plate` (a two-sided board), `s3At` (parts in the right order from every side), `s3Tx` (a painted texture), `s3R` (a piece's own random numbers); models of folding chair, suitcase, police barriers, cardboard and monument signs, generators, riot gear, message trailer, portable toilet, tents, couch, cooler, ER canopy, tree in a tub. |
| Water, holes and stairs people stand in | `world/s3-park.js` | `pkmPond` (bank, lilies, decks), `pkmBowl`, `pkmStairs`; `pkmLift(x, y)` how high the ground is there, `pkmUp` draws someone there, `pkmLay` / `pkmBack` the same for bodies, blood, pools and shots. Works from `HS.CX.pkm`, the park only. |
| Standing fences, park roads | `world/s3-park.js` | `PKMPATH` {path kind: painter} (iron, chain, tape, hedge, gate leaves; `pkmRun` cuts a path into panels), `PKMRD` (cycle lanes, drains), `pkmDrives` (a lot's way in), `pkmTrails` (trails in one go, ends flush at floors). |
| Food trucks, live birds | `world/s3-park.js` | `pkmFTruck` (what it sells on the roof), `pkmDuckPic`, `pkmPigeonPic` (small models in 16 headings). |
| City Park's layout | `tools/gen/section3-park.js` | Every place by id; `grow` + `may` plant trees in clumps, the same every time, clear of roads, trails, gates and doors. `--trees` counts them. |
| Rooms with their own walls | `ZGROOM`, `ZGLOOK`, `zgInside`, `zgOutside`, `zgGlass` in `world/s3-hospital.js` | A look per room rectangle, painted once per stretch of wall and let go when unseen (`ZGK.max`). |
| Indoor light on standing walls | `zgWallLight`, `zgProf` in `world/s3-hospital.js` | A `CMLWALL` painter: each wall shows the light of the room it faces. |
| Lamps made from light effects | `zgLamps`, `zgStrip`, `zgRing`, `zgRedLamp`, `zgAlarm`, `zgGlow`, `zgShown` | A lamp over every `softlight`, its glow hidden by nearer walls. |
| A floor below in the tilted view | `zgLowDraw`, `zgLowPiece`, `zgBelow`, `ZGD` | Models at their depth; pictures kept under `PVMEM`. |
| Stairs | `ZGPIT`, `zgPitOne`; prop `stairup` | Pits with steps; a standing flight in four sizes. |
| Hospital pieces | `zgBody`, `zgBed`, `zgMon`, `zgVit`, `zgScanner`, `zgLeaf`, `zgTent` | Body under a sheet, bed, screens with running traces, scanner ring, plants, tents. |
| Placing by the model's middle | `put(id, x, y, face)` in `tools/gen/section3-hospital.js` | Works out x, y, rot from the middle and the way the front faces. |
| Desert and woodland | `world/kit-desert.js`, `world/kit-woods.js` | Terrains `desert`, `desert_red`, `desert_hard`, `playa`, `ballast`, `needles`, `meadow`, `meadow_dark`, `meadow_dry` (`dsrCells(g, x, y, tones, size, seed)`: ground without a tile pattern, for more of them); props `saguaro`, `pricklypear`, `barrelcac`, `yucca`, `joshua`, `sage`, `tumbleweed`, `sandrock`; `dsrStrata(K, s, t, R, H, seed, colours, layers)` for rock in layers of any size. |
| Rock in beds, earth mounds | `world/s4-base-2.js` | `glkLines` turns a height field into outlines, `glkBed` / `glkBeds` make and paint the layers, `glkRockTop`, `glkScree` the top and the stones (the hill and the ranges); `glkEarth`: an earth skin with the ground's grain. Large rock reads as layers with pixel grain, never as bare triangles. |
| A map nobody can leave | `world/s4-base.js` | Path `glkfence`: a closed double fence; everything outside is shut and only seen; `gate`, `gy` gates; holes `tx, ty, tr` must be plugged by something solid. |
| Another map's models, lattice that is cheap with a horde | `world/s4-base-3.js`, `world/s4-junction.js` | `glkLike(map, 'kinds')`, `jncFrom(map, kinds)`, `s5From(to, map, kinds)` (`world/section5.js`; with bases and lamps, says what it did not find): borrow models. `glkOver`: a lattice (mast, tower) hides people as an open frame, half the cost. |
| Frontier town buildings | `world/s4-oldwest.js` | `OWTB` {plot: roof, false front, porch, balcony, words, signs, chimneys}; the map's roof feature only names the plot (`ow`). Porches open over people (`OWTFD`). Letters: `owtWord` (own slab type, fits a box) |
| Desert town ground | `world/s4-oldwest.js` | Area `owland` (packed earth, dust, straw, dry grass, cracked clay from what stands on the map); paths `owstreet` (street, trail, ruts), `owriver`, `owtrack`, `owfence`; `owtField` (distance of a grid's cells to a line, fast) |
| Shapes with a whole shadow, scaled models | `world/s4-oldwest-2.js` | `owtCone`, `owtExtr` (their shadow stays joined to the piece), `owtKit(v, k)` (a model k times as big as its numbers), `owtWheel`, `owtStraw`, `owtOre` |
| Railroad | `world/s4-junction.js`, `world/s4-junction-2.js` | Path `jnctrack`: a track that ends on another becomes a real switch (`jncSwitches`); rolling stock (`jncCarReg`), cars to walk through or over; `JNCBS[kind]` (solid parts in a model's own frame, exact at any angle); `jncTurn` (a piece tipped over that keeps an outline per part); `jncHole` (pits); `jncRows` (round things painted from their own rows, cheaper); `jncRHSlope` / `jncRHLay` (roof slopes as pictures); area `jncmist` |
| Railroad tracks in a map script | `tools/lib/track-gen.js` | `track(pose(x, y, deg)).line(200).arc(r, deg).to(pose, bend)`, `rails()` → `lay(name, track, state, [parents])`, `on(name, x, y)`: tracks that leave another one tangentially, so the game finds the switch. Used by the junction's and the port's scripts. Track state `quay`: rails flush in paving |
| Water lower than the ground | `world/s5-port.js` | Path `prtsea` (closed; `d` how deep; walls down to it, swell, its own picture, solid), a ship in it is a slit in its outline plus path `prthull` (her deck is ground; `t`, `h`, `l` name, home port, letters; `a`, `b` where they stand). Over it: areas `prtdock` (wood, stone, float), `prtgang` (gang, ramp, plate), `prtbarge`; path `prtrocks`. `prtSeaAt(x, y)`: how low the water is there; a boat's model asks it and floats, or stands on blocks ashore |
| Containers, cranes, port machines | `world/s5-port-2.js` | `prtstk` (your words `11/22/33`: rows from north to south, how many high), `prtone` (shut, open, burnt, on its side), lines and their colours `PRTLN`; `prtsts` (ship crane), `prtrtg` (gantry: `236|NAME`), `prtstrad`, `prtreach`, `prthaul`; `prtrail`, `prtbulw`, `prtrope` paths |
| A gate that lies down | `prtGates` in `world/s5-port-4.js` | Police barriers bar a way until something opens it, then lie flat on the ground (their places in `PRTRG.GT`). |
| Boats, port buildings | `world/s5-port-3.js` | `prtBoatHull` (a hull from length, beam, sheer), `prttug`, `prtferry`, `prttrawl`, `prtpilot`, `prtskiff`; roof option `b` picks a building's walls and trim (`PRTWC`, `PRTWH`), `logo` / `logo2` words on its roof; `prtBoardTx` signs with arrows (`[` left, `]` right); effects `prtgulls`, `prthorn`; `V.PRTLHS` a turning beam |
| Corn to walk through, hide in and cut down | `world/s1-farm-2.js`, `-3` | Paths `jnfcorn` (closed; `k` deep, thin, shut), `jnfmown` (a lane mown out of it, with a width), `jnfclear` (closed: a clearing); any 2.5D map, also in the Workshop. `jnfAt(x, y)`: what grows there (0 none, 1 deep, 2 thin, 3 shut); `jnfBetween(ax, ay, bx, by)`: how many px of corn lie between two spots (sight, aim, shots); `jnfCut(x, y, angle, half length, half depth)`: a turned box of it falls, the ground becomes stubble, returns how many plants. Plants are painted once from a small model, eight at a time where nothing moves; a field of the whole screen costs about as much as Main Street. All numbers in `JNFC`. |
| Farm ground as one picture | `world/s1-farm-6.js` | `jnfGround`: a whole map's ground worked out from its paths at once (wear round doors and benches, wheel tracks, dry and lush grass, soil under the corn, edges frayed), 14 kinds of ground in `JNFMAT`; only on the farm itself, in the Workshop the paths draw themselves (`jnfground`: `s` ground, `e` ragged edge, `r` rows of seedlings; `jnfruts`: ruts, drive, foot path). |
| Warm lamps over green | `jnfShine` in `world/s1-farm-6.js`, `jnfBeams` in `bosses/jones.js` | A lamp in the light map gives grass back its daylight colour, which looks neon beside an evening's copper. So: weak lamps in `TPLTM`, and a warm shine laid over the picture after `cmLight` (added, not multiplied). Fits any evening map with grass. |
| Farm pieces | `world/s1-farm-4.js`, `-5` | Red barn (gambrel roof, gable, cupola), clapboard house with porch (roof option `jn`), silos, bin, tractor, bales, coop, stand, signs, scarecrow, machines, orchard, garden (`jnfveg`: six kinds), lofts and stalls. Their Workshop tab is Farm. |
| Taking a thing's shadow and mark off the painted ground | `jnfUnshade`, `jnfOnGround` in `world/s1-farm-7.js` | For things that are smashed or moved during a run: shadows are part of the ground picture, this lifts exactly the shadow again. |
| Lamps under something that hangs | `dpGlow` in `world/s5-port-3.js` | A lamp's glow is not drawn through an overhead piece above it (`M.oB`, the boxes `biOver` was given). Port only; the same few lines fit any map with cranes |
| Neon, lit signs, carpets, city ground with real edges | `world/s4-vegas.js`, `-2`, `-3` | `lvsLive` (a face with a few pictures by beat, painted once each), `lvsPic`, `lvsTx` (letters as tubes or bulbs), shared beats `LVSBT`; `LVSL`: looks for whole buildings, picked by a flat roof's option `lv`; path `lvground` (ground shapes whose edges run, crumble or have a kerb); `lvsReg` (like `spReg`, the editor's picture shows live and hanging parts too); `LVSMEM`: a smaller picture budget for one map; editor group Casino |
| Campground's looks | `world/s4-camp.js`, `-2`, `-3`, `-4` | `cgpGround` (ground painted once from soft fields: trails, earth, sand, needles), `cgpFirTx` / `cgpLeafTx` (conifers, oaks, birches), `cgpEdge` (woods' edge), `cgpFace` (log and board walls), `cgpGable` / `cgpRoofDraw` (gable roofs kept as pictures), `cgpLakeMake` / `cgpCreekMake`, `cgpBridge`, `cgpHull`. This map only. |
| Signs that read from above | `cgpAbc`, `CGPABC`, `cgpLean` in `world/s4-camp.js` | A 5×7 alphabet (M and W 7 wide) and a board that leans back. Make the picture's height a multiple of 5: faces are painted in bands of 5 rows. |
| Parking garage | `world/s3-garage.js`, `tools/gen/section3-garage.js` | Wall style `pgwall` (its colour is the paint band; small squares are lettered pillars), `pgsign`/`pghung` (your words, ← → ↑ ↓), `pgcab` (inside of an elevator car), `pgpipe`, `pgcable`, `pgfhose`, `pghose`, `pgcover`; a light with `dr` draws itself. The script refuses a file published from the Workshop unless `--force`. |
| Elevator ride between two levels | `campaign/escape.js` | `elvIn(E)`, `elvRide(E,dt,{F,T,build,done,out})`: floors shown, seconds, what is built, what comes then. |
| Upper floors, big upright pictures | `world/s3-urban.js` | roof option `up`; `ubPic` (a front, painted at each height when wanted), `ubFace` (kept and laid straight as the camera moves, exact at every height), `ubKept` (a roof piece as a picture), `ubTallBy` (a player shows through a tall piece) |
| The Stadium's stands and tents | `world/s3-stadium.js` | `smPic` (a big standing thing kept as pictures that follow the camera, a few repainted each frame), `smBowlMake` (stands from a `bowl` area), `smTentDoc` (tent areas become walls and a self-drawing roof), `smLift` (the ground's light laid on a raised surface). |
| Raised decks, openings over people | `world/s3-downtown.js` | `dtDeck({a, b, v0, v1, h0, h1, paint, bones, live, shade, dirt})` a straight raised deck drawn from geometry each frame, with its shade (list: `DTDECKS['builtin-<map>']`); `dtOpen(g, box, people, solid, bones)` with `dtPeople()` cuts soft openings in anything overhead round whoever is under or behind it (Urban Outskirts uses it too). |
| Downtown's buildings | `world/s3-downtown.js` | `DTB` tall buildings by the id of a `roof` area, `DTUP` upper floors by the id of a `roof` feature, `dtGlassWall`, `dtMason`. |
| Zombies led round tight gaps | `dtWays`, `DTWAY` in `world/s3-downtown.js` | Closes squares of the path grid too narrow for a mini-boss where another way exists (Downtown only). |
| Pictures that let go | `PVMEM`, `pvMemReg` in `world/perspective-models.js` | A phone's browser stops drawing canvases at about 380 MB of them. Over 150 MB together, the pieces' pictures nobody has looked at for 20 s are let go and painted again when they come back into view. A module with pictures of its own hands them in: `pvMemReg({cv, u: 0}, q => forget it)`, and `q.u = performance.now()` at every use. |
| Players inside an elevator | `pvElevFade`, `pvElevIn(x0, x1)` in `world/perspective-models.js` | On Section 3's levels you see into a car through its open doors, and its front goes see-through while somebody is in it; whatever else hangs over the doors asks `pvElevIn`. |
| Lit faces that stay bright at night | `M.lit` in `world/section3.js` | On a model `M.lit = [() => face or null, …]`: those faces are drawn once more after the night is laid over the world (letters, screens, exit boxes; null while it is off, for a flicker). The picture is see-through where nothing glows. Example: `rfSign` in `world/s3-roof.js`. |
| A machine drawn live from its faces | `world/s3-roof.js`, `bosses/truck-models.js` | `rfHull` (a body from rings: the helicopter), `rfHeliPr` (a moving machine's own frame at any height), `tmUp(x, y, h)` (where a point `h` up is on the screen, as an offset), `tmDraw` / `tmTurret` / `tmPark` (the trucks: body, cannon, left standing as a solid piece). |
| Looks of walls on one map | `PVWMAT`, `PVWPM` in `world/perspective.js` | `PVWMAT[map id] = (w, s) => painter` paints a wall's surface (also over doorways and round windows); `PVWPM[map id][style]` a whole face, `.cap[style]` the top's colour. `PVTHRU`: wall styles that are bars (people behind them are only cut by the rail). `PVWLONG`: maps whose very long walls are drawn while any of them is in view. |
| More kinds of forest tree | `PVTK` in `world/perspective.js` | kind → its crown's picture, where it hangs, how big it is, its trunk's colour; with the map in `PVTREEO[kind]` it leans like Dave's House's trees (the Enchanted Forest's 1842). |
| Solid feet and lamp light on one map | `CMFTBM` in `world/feet-collision.js`, `TPLTM` in `world/tall-pieces.js` | The base of a kind, and where a lamp's light falls, for one map id; the other maps keep theirs. |
| Opt-in models per map | `pvOptOK` in `world/perspective-props.js` | A `PVVP` entry's `opt`: 1 = the maps in `PVYARD`, or a Set of map ids (`WHMAPS`: the Warehouse and the Market); picture boxes use `PVMOPT[kind]`. Keeps approved maps unchanged when a kind gets a new model. |
| Wall styles drawn their own way in 2.5D | `PVWP` in `world/perspective.js` (+ `PVLOW` height) | `fence` (see-through chain-link, people cut only at its rail), `partition` (toilet partition, 60 px, a gap under it). Siding `metal` (ribbed panels, `pvRib`). Roll-up doors show their rolled door under the lintel. |
| Wall pieces that sit flat on a wall | `spWallBack(v)` in `world/school-pieces.js` | How far the wall behind a piece is (−t), across a doorway too, so a clock, sign or lamp dropped near a wall ends up flat on it. `wallSnap` in `tools/gen/school-polish.js` does the same for a map file: turns a prop's back to a wall and moves it up against it. |
| Pixel text on signs and posters | `spPix` (3×5 font) in `world/school-pieces.js` | Crisp capitals, digits and punctuation on any picture. |
| Posters on walls | board areas, option `pic` (`spPoster`, `pvpBoard`) | Menus, calendars, sports, reading, world map, alphabet strip, food, spirit banner, standing on their wall in 2.5D; chalk/white boards get frames and chalk trays, cork boards pinned notes. |
| Rocks and lumps | `spLump` in `world/school-pieces.js` | An irregular rock mesh (rings of jittered points, faces, cap) for boulders, rocks and anything lumpy. |
| Open doors | wall styles `sdoor`, `sdoor2` (`world/doors.js`) | Wooden doors swung open flat against the wall on the side with room (outside doors open outward), as see-through as their wall, a mullion in double doorways; not solid. |
| Brick | roof feature siding Brick (`pvBrick` in `world/perspective.js`) | Staggered brick courses with mortar on the outside walls in 2.5D. |
| Recorded lobby music | `audio/lobby-music.js` (`LBM`), file made by `tools/gen/audio/lobby.js` | `music('menu')` plays a recording, in the menus only (a run's breaks and results use `music('calm')`, the old synthesized tune): one file, one source, looped inside the file so no join falls on a file's edge. New version of the theme: `node tools/gen/audio/lobby.js FIRST.wav LOOP.wav` (needs ffmpeg) and copy the numbers it prints into `LBM`. If it can't be decoded, the old synthesized tune plays. Test: `startup-logo`. |
| Ambient loops | `audio/ambient.js` (`amb` on an `OB` entry) | A sound that loops where a prop stands, fading in and out with distance and panned (the generator's hum). Add a sound to `AMBS`. |
| 3D pieces from a prop's own picture | `hpReg` (and `hpRegW` on a wall, `hpRegH` hung, `hpRegM` by hand) in `world/hospital-pieces.js` | A short list of parts (`fb` a box whose front is the picture's rows, `b` a box with a top seen from above, `k` an upright card cut to the picture, bars, round parts) makes any prop a 2.5D piece with its art on the right faces; `wb` pulls its back to a wall. Kinds a protected 2.5D map uses go in `PVVPM[map]` (`hpSet`), so only that map changes. |
| Walls easing in and out of see-through | `PVSMOOTH`, `pvSmoothWalls` in `world/perspective.js` | Per-map: wall alpha eases at a rate per second, going solid waits `PVHOLD` (no flicker at the line), the corner fade too; wall pieces fade with their wall (`wq`); cached pieces slide with the camera. |
| People hidden behind walls | `pvActClip` in `world/perspective.js` | People and bodies are clipped at draw time against the wall faces in front of them (no redraw of walls over them). |
| People hidden behind solid pieces | `V.PH` in `world/perspective-models.js`, used by `pvActClip` | A standing 3D piece (at least `PVPHH` tall, its picture mostly solid: `pvSolid`) cuts people north of it where its box covers them, only when both are in the same place (one roof, or both outdoors). |
| Smooth see-through walls | `PVWF` in `world/perspective.js` | Walls ease to and from see-through (time constant `PVWF.t`); 0 is instant (tests). |
| Pieces on a wall fade with it | `wm` on a model, `pvWallOf` | A wall-mounted model (`spReg` with `sh:'wall'`, boards, hoods, `whWallPic`, awnings) takes its wall's see-through alpha. |
| Flat roofs and canopies | roof feature look `flat`, `world/perspective-flatroof.js` | A flat membrane roof with a parapet (`pi`, `ph`), its Rooftop unit features (`rtu`: air handler, condenser, fan, vent, skylight, hatch, duct, conduit), or with `open` a canopy slab with words on its front (`fd`, `logo`). Fades as hip roofs do. |
| Roof height and open roofs | roof options `h`, `open` (`pvRoof`) | Any roof at its own eave height (a pavilion at 60); an open roof lifts for zombies under it too, and the walls and lights under it stay outdoors. |
| Lights under roofs | `cmLtRoofs` in `world/kit-lighting.js` | Still lights under a 2.5D roof are baked into that roof's own picture and added as the roof lifts, so rooms don't glow through roofs (no per-frame cost). |
| Playground and grounds pieces | `world/school-grounds.js` | `bpillar3` (brick canopy pillar), `pgym3` (big play structure), `seesaw3`, `sgoal3` (small soccer goal), `ppost3` (pavilion post), the sandlot area's timber border (`edge`). |
| Text options in the editor | `'txt'` option type (`editor/kit-tools.js`) | A text box for a kit option (24 characters at most, as map options are). |
| Sea with surf one can wade in | paths `lflsea`, `lflcay`, `lflstream`, `lflpool` in `world/s5-beach-2.js` | Colours, reef, swell, foam and what is solid come from one field: how far from the shore (`lflShore`) |
| Island ground | paths `lflland`, `lflway` in `world/s5-beach.js` | 13 kinds of ground, ragged edges, litter by kind |
| Trees, thickets, plants | `world/s5-beach-3.js` | Props `lflpalm`, `lfltree`, `lflgiant`, `lflfig`, `lflbread`, `lflbanana`, `lfltfern`, `lflpandan`, `lflplant`; path `lfljungle` plants a closed forest by itself |
| Thatched houses | `world/s5-beach-4.js` | Roof option `i`: hip, prow, apse, cook, tin, canoe, hall; `t` age, `w` mat, cane or board, `hole` 1 for a torn roof; area `lflplat` puts a stone platform with steps under them |
| A hill that leaves the picture | path `lflmount` (`k` hill), `lflclimb` (road, gully, flow) in `world/s5-beach-6.js` | Heights worked out from the foot's line; numbers `LFLSL` |
| A whole volcano (no map uses it yet) | `world/s5-volcano.js` | `lflmount` with `k: 'cone'`, paths `lflcauldron` and `lfllava`, prop `lfltube` (var under .5), `LFLE.bombs` for flying stones. A new map adds its id to `LFLIDS` in `world/s5-beach.js` |
| What hides people, in a piece of many parts | `hd` in `lflReg`, `world/s5-beach-5.js` | A short list of boxes instead of every pole and ring: halves the time a crowd among posts takes |
| Plants in a row, painted once | `still: 1` on a `V.FN` entry (`pvFenceDraw`) | For rows that look the same from everywhere; no other map sets it |

### Protected maps (`tools/protect-maps.js`, `tools/lib/protect.js`)
- **Purpose:** keep polished campaign maps looking as accepted when shared code changes (the owner, Dec 12). Each built-in map is fingerprinted: a hash of every drawing call while it is built and painted, and of its 2.5D view from fixed spots (`PROTECT` in `tools/lib/protect.js`), each map in a fresh headless game. The fake canvas reports drawing calls to `global.__CTXREC` (`tools/lib/headless.js`).
- **Use:** `node tools/protect-maps.js` lists maps and views that changed; `--accept` stores the current fingerprints in `tests/fixtures/protected-maps.json` (only for changes the owner asked for). The `protected-maps` suite runs the same check.
- **Per-map drawing:** `PVNEW` in `world/perspective.js` lists the maps that use the 2.5D drawing added for the School (people clipped at wall faces, corner fade): the School and the Hospital; the rest keep the older drawing (`pvActClipV1`, `pvOcclude`). `PVSMOOTH` (easing walls) and `PVVPM` (a map's own 3D pieces) are per-map too.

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
  - Add a character: an atlas plus `.json` in `src/assets/chars/`, and an entry in `CRDEF` with arm sizes and colours. Arm colours: `m`/`l` the near arm, `fm`/`fl` the far arm; optional `fore: {m, l, fm, fl}` colours the forearm apart from the sleeve (rolled sleeves: Bret).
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
- **Finding settings on the GAME BALANCE page (Dec 21, the owner's request; step 1 of the overhaul):** `dev/balance-nav.js`. A search box over every setting of every tab (all words must match the tab, section or setting name; the current tab's matches first; at most 120 listed; tap a result's heading to open its tab at that section), sections that fold on long tabs (heading shows settings and changes; remembered in `S.balv.o`; only open sections are built; Open all / Fold all), and All · Changed: tab · Changed: all. No setting, key, preset or code changed. Tests that read a tab's rows set `BALV.all=1` (the `runSuite` prelude does it). Suite `balance-nav`.
- **Game Balance, step 2 (Dec 21): tabs inside the giant tabs, and My settings.** `dev/balance-views.js`. `BALVW[tab]` maps a section's name to an inner tab and, where there are several of the same thing, a pick: Mini-bosses = Shared + a tab per archetype with Tier 1/2/3 picks and the family's encounter; Boss abilities = a tab per archetype with tier picks; Elites = Shared + a tab per archetype; Deaths = General / Weapon impacts / Zombie types. A section over 40 settings is split into folding groups by the first part of its settings' names (Basics, Stagger, each Ability and Rule). My settings (first button of the tab bar): starred settings (`S.balv.fav`) and the last 20 changed (`S.balv.rec`). To give another tab inner tabs, add a mapping to `BALVW`. Suite `balance-views`.
- **Game Balance, step 3 (Dec 21): the tab bar in groups.** `BALGRP` in `dev/balance-views.js` sorts the tabs into Weapons & gear, Player & loot, Zombies, Waves & spawning, Bosses, Look & feel: a row of groups (after ★ My settings), then the open group's tabs; a group reopens the tab last used in it (`S.balv.gt`). A new tab that no group names shows under Other: add its key to `BALGRP`.
- **Settings that do nothing right now** are hidden, not removed: give the row a `hid` function (true = hide), as the leg details of bosses without drawn legs (`dev/miniboss-panel.js`). They show again when they matter or while changed; codes and presets still carry them (`balHid` in `dev/balance-nav.js`).
- **Quick settings bar (Dec 21, the owner's request):** test switch **Quick settings bar** (`qbar`, off until turned on). In a run, ` (left of 1) or the SETTINGS tab opens a bar along the bottom with the starred settings (`S.balv.fav`). Choosing one holds the game (`qstHold`, asked by `core/main-loop.js`) and opens its slider; ← → step, Tab the next, Esc or Carry on shuts it. Each says when a change shows (`balWhen`: live, new spawns, next boss, next wave, next run, in the store; a new tab that isn't live goes in `QSTW`). + opens the balance page with the run kept. Code `dev/balance-bar.js` (`@dev`), suite `balance-bar`.
- **GAME BALANCE from the pause screen (Dec 21):** in test mode the pause screen has a GAME BALANCE button. `BALP` = 1 while the page is open over a paused run: mode stays `pause`, Back and Esc return to the pause screen, BACK TO THE GAME resumes, and the lab and Test Room buttons are left out because they would end the run.
- **Balance presets window (Dec 20, the owner's request):** test switch **Balance presets key** (`bpre`, off until turned on). In a run, L opens a small window at the right listing one tab's presets (built-in `BALPRE`, your own `S.balp`, and Game defaults): ↑ ↓ load the one above or below at once, mid-level, without pausing; ← → another tab with presets; Shift+L swaps back to the tab's settings before the last load (also with the window shut); clicking a row loads it. The loaded preset is marked by comparing every row of the tab, so changes made on the balance page show too. Code: `dev/balance-presets.js` (`@dev`: left out of the public build); test: `tests/suites/balance-presets.js`. A tab gets presets (and so appears in the window) by adding to `BALPRE[tab]`.
- **Debug overlays:** test switch **Show crowd congestion** (`crc`): per zombie taking part, the count round it (red at the threshold), an orange ring when its way is crowded, the detection radius, its heading, a purple line to its dispersal spot with the seconds left, grey crosses at turned-down spots, a tag (CLOSE, DISPERSE, FLANK, POINT, PATH), and a count at the top (dispersing, crowded, cooling down, taking part). Test switch **Show crowd targeting** (`crd`, `zcDbgDr`): each zombie's line to what it heads for (red closing in, orange flanking, cyan its own point, pale its idea of the player), magenta crosses at predicted positions, the targeting radius round each player.
- **V3.1 (the director's brief, Dec 12; `zombies/crowd-natural.js`; three switches on the Crowd tab, all off by default, and with all three off none of it runs):** *smooth dispersal steering* (`sds`: eased turns into and out of a dispersal with `zcTurn`, a lean toward the player that grows over the dispersal, each zombie ± `sdvar` %), *variable dispersal speed* (`vds`: `z.cvm` eases to × `vdm` and back; multiplied into the voluntary walk in `game/update.js` and into what the unstuck check expects), *temporary disengagement* (`wan`: after a successful dispersal a walker may wander; hard cap `wcap` % of the living, wakes on a player within `wrad` body widths, damage, time, stuck, no route, `wforce` or fewer left, a boss or scripted event). States in `z._cr` 6–9; the switch Show crowd congestion shows them. Presets **Crowd Behavior V3 – Approved Testing Baseline** and **Crowd Behavior V3.1 – Experimental**.
- **Measuring V3.1:** `node tools/crowd-sim.js --n 200 --secs 90 --move kite --only v3a,v31` (also `v31s`, `v31v`, `v31w` for one switch each; `--zsp 0.6` slower zombies; `--kill 3` a dying wave). Columns `there` (successful dispersals), `snaps`/`snapWhy` (turns over 30° in a frame per dispersal and between which states), `trav`/`trav95` (seen turning), `wandNow`/`wandMax`/`wandCap`/`wandOver`/`wandSec`/`wEnds`. A numbered `--map` now really loads that map (before Dec 12 every number ran on Dave's House).
- **Measuring V3:** `node tools/crowd-sim.js --map funnel --move kite --only v1,v2s,v3,v2v3` (`--map funnel`: a wall with a 60 px doorway, the horde beyond it; scenarios `v3` = V1 + space 2.5 + V3, `v2s` = V1 + space 2.5 + V2, `v2v3` = both). Columns `groups` (separate groups of 3+), `bigGrp` (the biggest group's share), `dispNow`, `dispMin`, `ends`.
- **Measuring V2:** `node tools/crowd-sim.js --only v1,v2 --move kite` (also `v2dist`, `v2pred`, `v2react`; `--move rev` turns back every 3 s; `--cols` picks columns). New columns: `react50`/`reactSd` (how long far zombies take to change course after a turn-back, and how spread that is: small spread = turning in unison), `lockstep`, `burst95`, `ball` (how spread the horde is), `sec250`, `ahead` (share arriving from in front of the player).
- **Tests:** `tests/suites/zombie-crowd.js`.

### Dynamic Spawning V2 (Phase C of the V3 spawning spec, branch `spawn-v2`)
- **Purpose:** the V3 spec's experimental spawning beside the legacy one. Legacy stays the default and is untouched: every wrapper passes straight through when V2 is off.
- **Where:** `src/js/zombies/dynamic-waves.js`: settings `DYN` (switch `on`, wave `kinds`, templates `camp` / `free` / `freeLate`, `intro`, `variety`, `roleCap` / `capUp`, `budget`), each type's combat role, threat cost and most share `DYNZ`, map overrides `DYNLV`. It wraps the legacy wave manager (`zWaveN`, `zPick`, `zPool`, `zOK`, `zIntro`, `zSpGap`, `zdText`), whose caps still apply.
- **Switch:** Game Balance → **Dynamic spawning** → Switch (test mode only). Read when a run starts (`DYNV`), with a seed for the run (`DYNS`); changing it never changes a run that is going. Never in the tutorial.
- **What it does:** each wave has a kind (`dsKind`: warm-up, build, intro, mixed, escalate, pressure, pre-boss, boss, recovery, survivor) that multiplies the zombies and the seconds between spawns; a new type is mixed into a normal wave at its share (`intro`: ordinary 30%, special 25%, ranged 20%, at least 3), spread evenly and outside the special / ranged caps; each wave picks its own set of types (`dsSet`, seeded: a replayed wave picks the same; Walkers, the new type and the 2 newest always), under combat-role caps; the threat budget sends fewer zombies when the mix is heavier (`dsAvg`). The plan of the wave now is `DYNW` (also `ZD.dyn`; the spawn overlay shows a V2 line). Boss waves and the campaign's wave 20 are left alone.
- **Boss waves under V2** (`DYNB`): every 10th wave brings the family's top tier (`mbPlan` wrapped; the tier schedule is set aside, not changed) and `mbScale` (wrapped, dedicated bosses only; elites, the Test Room and the tutorial untouched) scales it to the gun players are expected to have: health × (that gun's damage a second / the Laser's, the gun tier 3 was tuned with) × the fight-length curve `hpc`, damage × the curve `dmgc` ([level, ×] points). Stagger, weak points and pops follow health. Expected guns per campaign level 1-25 for legacy weapons and (placeholder until that system is built) persistent weapons with an upgrade ×; free play by boss wave (10, 20 … 100). All in Game Balance → Dynamic spawning. `dsBossK(ctx)` gives the numbers.
- **Weapon progression switch and expected weapon power** (batch 5): Game Balance → Dynamic spawning → Switch has a second switch, **Weapon progression system** (`DYNWP.on`: legacy / persistent), read when a run starts (`DYNWV`), independent of the spawning switch, so all four combinations run. The persistent weapon system isn't built yet: the switch only decides which expected guns bosses are scaled to (`DYNB.persist`, placeholders). Each system has a range per level: the expected gun and the weakest gun (`DYNB.lowLegacy` / `lowPersist`); a boss is never scaled past the weakest gun's damage × `DYNB.cap` (2.5, early campaign protection). `dsWpExpect(level, wave, sys)` gives the numbers; when the weapon system exists it can define `wpExpect(level)` → `{ dps }` or `{ gun, up }` and bosses follow it under persistent weapons. `dsWpCheck(sys)` reports a level expecting a gun from a later section's blueprint tier (players can't have it yet), a weakest gun stronger than the expected one, or an unknown gun. The Game Balance section "Wave 10 boss…" shows a live preview of both systems (`dsWpPreview`). Bosses never change with what a player carries (tested).
- **Gun numbers:** `DYNGUN` = each gun's sustained damage a second at 170 px against a boss-sized target, measured by `node tools/gun-dps.js [--guns A,B] [--dist 170] [--radius N] [--js]` (burst with a bottomless magazine, sustained with real magazines and reloads). Rerun it when guns change and paste its `--js` line. Reusable for the weapon progression work (compare a gun before and after upgrades).
- **Simulator:** `node tools/miniboss-sim.js --v2 1 --level N` measures a dedicated boss as V2 scales it on campaign level N (`--set '{"DYNB":{...}}'`).
- **Boss introductions** (`src/js/miniboss/schedule.js`, campaign only, with V2 on): which archetype each level's wave 10 brings. Settings `DYNMB` (deadline 15, class ranges Easy 1-4 / Moderate 4-8 / Hard 8-12 / Very hard 11-15, repeat weight, preferred-level bonus, records mode; per archetype in `DYNMB.arch`: enabled, class, earliest / latest / preferred / fixed level, first-time and repeat weights, tier 1 and tier 2 elite eligibility, elite weight and most at once, campaign health and damage ×, `notOn` maps). `dsMbChoose` is the pure scheduler (a bipartite matching `dsMbFit` keeps every remaining archetype placeable before its latest level, so randomness can't break the level 15 guarantee; archetypes already overdue come first); `dsMbPick` keeps each level's archetype in the records (replays and retries bring the same). Records in the account: `S.ac.mbu = {v, seed, c: {i: {archetype: level introduced}, s: {level: archetype}}}`; written only by campaign runs with V2 (never free play, the Test Room, playtests or the override modes all / none; clear wipes them at the next run); not in account codes yet. `dsMbCheck` validates (fixed conflicts, ranges, past level 15, impossible deadlines, unplaceable archetypes); an invalid set-up is never active (`dsMbCfg` falls back to `DYNMB0`). `dsMbElite(a, tier, level)` answers elite eligibility (for regular-wave elites). Game Balance → **Boss introductions**, with a live preview of sample schedules, the account's records and any problems under the first heading (`dsMbPreview`). Game Balance sections can show such live text: `BALNOTE[section name] = () => text` (`dev/balance-editor.js`). Tests: `tests/suites/boss-schedule.js`.
- **Regular-wave elites** (`src/js/miniboss/elites.js`, campaign only, with V2 on): tier 1 and 2 of introduced archetypes (`dsMbElite`, `MBG.eliteTiers`) as elites in regular waves. Settings `DYNEL`: chance % per campaign wave 1-19 (`p`: waves 2-3 5, 4-6 10, 7-9 20 (the director's), 12 25, 13-14 40, 15-16 60, 17-19 75 (the V3 table); 0 on 1, 10, 11), × per campaign level `lk` (1-25), campaign stages `st` (levels up to `to`: tier 2 share, most alive, elites per elite wave), `maxDry` (eligible waves in a row from wave `dryFrom` = 12 without one, then one is certain), `minGap`, arrival weights `when` (early 10-30%, middle 35-65%, late 70-90% of the wave's spawns), `warn` seconds of warning ("ELITE INCOMING" over every player and a growl; no location shown), `pay` (× its boss's scrap: 0.3 / 0.5; the kill code's `ZT[t].v` is lowered for that one kill, `pKill` → `gainXP`), `force` (testing). A wave's plan is made once (`dsElPlan`, seeded; replays bring the same) and run by `dsElTick` (announce, then spawn through the shared spawner with role elite via `DYNELO` in an `mbInit` wrapper, room permitting); a wave can't end before its elites come. Elites scale like dedicated bosses against their tier's gun (`DYNB.eref`: Rifle, H.Rifle). Each archetype's elites have their own numbers per tier (`DYNMB.arch[a].el[tier]`: health, damage, movement speed `z.spm`, time between attacks `M.cdK`, armour `M.arK` (both read in `miniboss/core.js`, 1 when unset), kill pay, weight), plus its weight, most alive and tier eligibility; these apply to every elite, the Test Room's too. Game Balance → **Elites** has all of it. The spawn overlay lists the wave's elites. Tests: `tests/suites/boss-elites.js`. Measure one: `node tools/miniboss-sim.js --arch jug --tier 0 --role elite --v2 1 --level 3 --guns 1`.
- **Free play and co-op under V2** (`src/js/miniboss/freeplay.js`, Game Balance → **Free play & co-op**): `DYNFP.policy` decides which archetypes free play uses: `run` (default: each boss wave brings one not yet met in this run, lowest difficulty class first, all ten by wave 100, then any but the last; elites only of those met), `campaign` (the account's campaign introductions count from the start, read only), `all`, `pool` (`DYNFP.pool`). This run's records `DYNFPR` are never saved; free play never writes the campaign's. A free play ten counts as campaign level 1 + (ten − 1) × `DYNB.fpLv` for every level rule (`dsFpLevel`). Free play elite chances: `DYNEL.fp1` (waves 1-9) and `DYNEL.fpN` (waves x2-x9 of every later ten). Caps against health inflation (V2, both modes): ordinary zombies' wave health × at most `DYNFP.zhpCap` (30: reached about wave 100), a boss's growth past its first wave at most `bCap` (3.5) and speed `bSpCap` (1.3). Co-op controls `DYNCO` (per team size 1-4, on top of the legacy +60% zombies a player and `MBG.pl`): × ordinary zombies, × their health, × boss health and damage, × elite health and damage, × boss-wave support, × elite chance, + most elites alive, + elites a wave; defaults add elite pressure (4 players: chance × 1.45, +1 alive, +1 a wave), not health. `dsCo(k)` reads the value for this team. Tests: `tests/suites/freeplay-coop.js`.
- **Spawning Lab** (`src/js/dev/spawn-lab.js`, test mode, Game Balance → **SPAWNING LAB** beside TEST ROOM): start a lab run at any campaign level (1-19) or free play at any wave, choosing for that run only the spawning system, the boss system (new mini-bosses or old bosses), the weapon system and the unlock records (as in Game Balance, a copy of the account's, all, none); fix the next boss waves' archetype and tier, the F4 elite, a team size to scale for (1-4: `labAs` lets `zWaveCount`, `mbScale`, `mbPlan` and `dsPlayers` see it), the gun bosses expect (and give it to the players), a seed (the run's random numbers: the same waves, elites and bosses are planned again). Keys in a lab run: **F4** an elite now, **F6** end the wave now, **F7** the next boss wave; a box at the top shows the live bosses. Nothing lasts: the save is put back when the run ends (a menu or another run; `labEnd`), no online score, no checkpoint, the campaign records only in a copy; "Keep progress from this run" keeps it. **Combat diagnostics** (`DYNDG`, every test-mode run): per wave kind, what came by type, most alive, elites, seconds, damage players took; per boss (dedicated or elite) seconds alive, damage taken against what the team's guns could have dealt in that time (their `DYNGUN` damage a second), weak-point damage, players' damage taken, shots, seconds it could not be hit (`z.alt > 4`, `z.ceil`, `z.und`). The lab page shows the current or last run's report (`dgReport`); COPY REPORT copies it. Presets for the four new Game Balance tabs (`BALPRE.dyn`, `dynmb`, `dynel`, `dynfp`; "V3 starting values" resets a tab); a whole set-up is shared with the usual Game Balance code. Tests: `tests/suites/spawn-lab.js`.
- **Preview tool:** `node tools/wave-preview.js [--mode f|c] [--map N] [--waves 1-20] [--system both|legacy|dyn] [--seed N] [--set '{"DYN":{...},"DYNZ":{...}}']` plays the wave manager pick by pick without playing the game and prints each wave's kind, count, spawn gap and types, legacy and V2 side by side. Use it to judge changes before playtesting. JSON numbers need a leading 0 (`0.9`, not `.9`).
- **Tests:** `tests/suites/dynamic-waves.js`.

### Mini-boss framework
- **Purpose:** the new wave bosses ("mini-bosses"), built from shared parts so that a new boss is mostly data, and (the long-term goal) so that players can one day import bosses made with an outside AI. Plan and design: project docs `claude/miniboss-design-spec.md` (the approved 10 archetypes), `claude/miniboss-supplement.md` (modular abilities, the definition format, community creation), `claude/miniboss-overhaul-prompt.md`. Built so far: the framework, the Juggernaut family (Juggernaut, Behemoth, Titan) and the Crusher family (Crusher, Earthshaker, Cataclysm) on placeholder art, the ability library, behaviour rules, and the boss definition format. Art comes after all ten archetypes play right (the director, Dec 16).
- **Switch:** Game Balance → Mini-bosses → first row (`MBG.on`). Off (default): boss waves bring the old five, unchanged. On (test mode only): boss waves bring mini-boss encounters.
- **A boss is a definition** (`docs/BOSS-FORMAT.md`, format `zombdash-boss`): numbers, `abilities`, `behavior` rules, `weakPoints`, `stagger`, placeholder `art`, `encounter`; one form or up to three tiers sharing a `base`. The official bosses are written in it too (`miniboss/juggernaut.js`) and load through the same checker. A definition is data only and is treated as untrusted.
- **Where:** `src/js/miniboss/`:
  - `defs.js`: `MBG` (switch, tier schedule, player and difficulty scaling, stagger per gun, pool), the registry (`mbArch`: each tier becomes a `ZT` entry; `MBA`, `MBT`; community bosses under `c:<id>`), `MBE` (encounters), the field-table helpers (`mbN`, `mbE`, `mbC`).
  - `core.js`: one boss: `mbInit`/`mbMake`, the state machine (`MBS`, `mbGo`: spawn → pursue → wind → act → rec; stagger → getup), targeting for 1-4 players, armour/weak-point spots/stagger (`mbHurt`, wrapping `hurt`; the original is `MBH0`), walls at its feet, breakable props, status effects (`mbFxAdd`), `mbForce`. Everything that changes in a fight is in `z.mbo`; the tier object (`z.mbo.D`) is shared and never changed by a fight.
  - `abilities.js`: **the ability library `MBAB`**: `melee`, `shockwave` (a full ring, or a forward wave with `arcDegrees`), `guard`, `buff`, `reposition`, `throw` (lobbed debris with a marked landing, optional fragments), `hazard` (a zone on the ground: slow, acid or toxic). A kind has its own field table (`P`), `start`/`tick`/`end`, `reach`, `check`. A boss can use a kind several times under different names. **A new official mechanic (charge, leap, projectiles, summon…) is added here as a new kind**, with its telegraph in `draw.js` (`MBKD`); it then works for every boss and shows up in Game Balance, the checker and the format page by itself.
  - `rules.js`: **behaviour rules** (`tier.ai`): `use` (one ability or a sequence), `on` (`tick`, `spawn`, `getup`, `pop`), `when` (conditions `MBCOND`: distance, withinReach, angleDegrees, health, playersNear, players, time, staggers, pops, frontDamage, recentDamage, lineOfSight, hasEffect, noEffect), priority, weight, cooldown, maxUses. New conditions go in `MBCOND`.
  - `format.js`: the field tables (`MBF`), `mbCheck` (checks a definition; never throws, never changes the game), `mbLoad` / `mbUnload`, `mbExport` (a boss as it is now → a definition), `mbHash` / `mbManifest` (content fingerprints, for a later online game), `mbStoreSave` / `mbStoreLoad` (community bosses on this device, key `zombdashBosses`, apart from the save), `MBMIG` (format upgrades).
  - Thrown things and hazard zones are shared lists in `core.js` (`MBPJ`, `MBHZ`; `mbThrow`, `mbLand`, `mbZone`, `mbClip`, `mbWorldTick`), capped (`MBWG`). A tier's `armorOffIn` lists the states in which its armour is off (`mbArmor`).
  - **Features** (Game Balance → Boss abilities, `mba` tab): a definition's `features` list names groups of abilities, rules and passive mechanics; a tier's `featuresOff` switches some off by default. `mbFOn(D, id)`, `mbAbOn(D, ability)`, `mbPas(D, passive)` in `rules.js`; an ability that is off is never started and is skipped in a sequence; a rule that is off never passes. Every tier of a family lists every feature, so each can be tried on any tier.
  - **Passive mechanics** (tier sections, `MBFPAS` in `format.js`): `pursuit` (walks faster the further its target stays: `mbChase`), `kinetic` (stores what its armour stops: `M.en`; condition `energy`; abilities with `energyCost` spend it), `overheat` (after an ability that spends energy its armour × `armorScale` for `seconds`: `mbHeat`, `M.vt`), `bounce` (bullets on a raised guard ricochet at the shooter: `mbRicochet`, list `MBRC`). Guard `brace` / `energyScale`; throw `ammo: "zombie"` (`mbGrabZ`, `mbFlyZ`); shockwave `trackShare`.
  - **Scaling and roles** (ready for the spawning overhaul, project doc `claude/miniboss-spawning-v3.md`): `mbScale(R, o)` in `core.js` is the one place a boss's health, walk and damage are worked out, from a context (`wave`, campaign `level`, mode, players, Hard, `role`). Roles: `dedicated` (its boss wave, the big bar) or `elite` (in a regular wave: only the small bar over its head; `MBG.elite` health / damage × by tier, `MBG.eliteTiers`). Campaign shares `MBG.lvl` (0 = none). Each boss has `z.mbo.dk` (damage ×, also on its thrown things and ricochets), `role`, `ctx`, `key`. **Stable keys:** `mbKey(a, i)` = "jug:3", `mbFromKey`; keep these, never ZT type numbers, in anything saved. Families may have up to 5 tiers.
  - **Ground eruptions** (`erupt` ability, `mbErShape`): shapes `arc` (a band behind its target, seen from the boss: cuts off backing away), `ring` (round its target, gap facing the boss), `line`, `cross`, `scatter`, `wedge`; during the wind-up the ground cracks or bubbles where it will burst, with red outlines, only in the Test Room (the game shows no warning of where anything will land or burst: players guess); can leave acid or slowing pools. `delivery: "barrage"`: instead of the ground bursting, the boss fires a barrage of shots that land in the shape one after another (`shotSpeed`, `shotGap`, `maxShots`; each shot's landing shadow shows only in the Test Room) — the Artillery family's way. **Irregular areas:** every pool, burst and landing spot has its own wobbly outline (`mbBlob`, `mbBlobK`, `mbInBlob` in `core.js`, `mbBlobPath` in `draw.js`), used both to draw it and for what it hits. Used by every family. **Rule (director, Dec 17): every tier of every family has at least 4 attacks on by default, more at higher tiers** (checked in `miniboss-features`).
  - **Acid and range** (from the Artillery family): passive `keepAway` (`mbKeepAway`: backs off when nearer than `nearDistance`, holds, walks in beyond `farDistance` or when it can't see its target, sidesteps along walls); throw `look: "acid"`, `volley`, `airBurst` (`mbBurst`), pools (`poolRadius` …: an acid zone where it lands), `markLanding`; abilities `spray` (acid cone) and `cloud` (toxic gas that hides the boss inside it: `mbHid`, `M.hid`, `M.hideBar`); zones hurt ordinary zombies (`zd`), sparing `MBG.acidImmune` types (Game Balance → Mini-bosses) and anything that flies (`mbAcidOK`). Art `sacs` / `sacColor`.
  - **Wall crawling** (from the Wall Crawler family): passive `climb` (`mbClimb`: finds a wall within `searchRadius` (`mbWallPick`), climbs on, moves along its edge (`mbPerim`, `mbPerimS`) toward its target, slower per lost limb; lets go when it can't see its target for 1.5 s); `M.wall`, `M.lift`; conditions `clinging`, `clingSeconds` (names can't start with "on": the security scan reads those as code). Weak point `layout: "limbs"` (one spot per limb, hit from any side, the first on a bullet's path), `armor`, `fallSeconds` (`mbFall`: all popped → it drops, stunned; they regrow when it climbs on), open state `"wall"`. Ability `pounce` (a leap; its landing spot is outlined only in the Test Room, no shadow in the game; `lead`). Ability `snare` (a straight web strand: the player it hits gets status effect `web`, held still for `seconds`; pushing to move struggles free × `struggle`; straight shots go on `MBRC` via `mbShot`). Throw `look: "web"` with `poolEffect: "slow"`: a web patch (zone `look: "web"`). Passive `ambush` (`mbAmbush`, `mbAmbP`: veers out of its target's aim, heads for the target's blind side, × `sprintScale` while the target looks away). Conditions `targetAimDegrees`, `targetReloading`, `targetHasEffect`, `targetNoEffect`. Common ability field `windupJitter`. Legs drawn by `mbLegs`.
  - **Ceilings and the ceiling run** (Wall Crawler): where a map has a ceiling comes from `cmCeilBoxes` / `cmCeilAt` (`world/kit-core.js`: indoor floors, Building interior and Roof boxes, the Workshop's **Crawlable ceiling** boxes, minus its **No ceiling** boxes; `HS.CEIL`; the Workshop hatches them all while either tool is picked). Passive `ceiling` (`mbCeil`, `mbCeilOff`, `mbIndoor`): indoors with its target indoors it runs upside down on the ceiling (`z.ceil`; bullets pass under it, `game/update.js`; other hits do nothing); an explosion (`boom` sets `MBDK = 'boom'`) or fire (`z.brn`) knocks it down, stunned; it comes down by itself after `maxSeconds` (12 s; counted attacks included; a Game Balance slider per tier). The Test Room's own room has no ceiling unless the mini-boss panel's **room ceiling** toggle is on (`MBTRC`). Conditions `upOnCeiling`, `targetIndoors`.
  - **Tongue lash** (ability `lash`): a straight strike that shoots out to `maxRange` and back; first player hit is knocked back (`mbPush`). **Brood** (ability `summon`, `MBBROOD` kinds, `mbBroodN`): ordinary zombies crawl out round the boss (`w.mbb`), never more than `cap`; `look: "spider"` draws them as baby spiders (`w.sl`, `mbSpiderling` wraps the game's `zDr` and skips their cast shadow; the kind still shows: Brutes plated, Spitters glowing green, Runners and Dashers striped); condition `broodAlive`. `keepAway.waitOutside` (a boss too big for doorways waits outside while its target is indoors). Weak point `exposeSeconds` (all spots popped: no armour for a while, then they grow back). `erupt` `look: "web"` barrages leave web patches.
  - **Animated legs** (`art.legs`, `legStyle` limb / spider, `legReach`, `kneeHeight`, `legThickness`, `legColor`; `mbLegRig`, `mbLegDraw` in `draw.js`): a gait cycle driven by its speed: each foot is planted, then eases through a step (`stepSeconds`; higher = smoother, lower = snappier) to a spot a little ahead; two alternating groups; legs turn smoothly after its facing, trail after it in the air and while it climbs, and are dragged rather than stretched or teleported; they grip walls and ceilings. `art.body: "spider"` draws a giant spider (`mbSpider`) instead of a zombie body.
  - **Fliers** (Harpy family): passive `flight` (`mbFlight` in `core.js`; `M.air` = `high` (`z.alt` set: nothing hits it, only `mbAirShadow` is drawn, it flies straight over walls to `mbAirSpot`, open ground near its target, never indoors), `low` (fights as usual for `lowSeconds`, drawn `lowHeight` up), `up` (taking off: rule event `takeoff`), `ground` (crashed by `mbCrash` when every weak point that opens in `air` is popped; on foot for `groundSeconds`, then `mbWingsGrow`)). Weak point `layout: "wings"`, open state `air`. Condition `flying`. Art `wings`, `wingColor` (`mbWings`). Ability `scream` (status effect `daze` on players: slow that fades, shots scatter in `mbDazeShots`, view shake, `mbDazeDraw` vignette from a `hud` wrapper × `MBG.dazeV`, `mbDazeSnd` muffle and ring).
  - **Burrowers** (Burrower family): passive `burrow` (`mbBurrow` in `core.js`; `M.und` = `dig` (going down, hittable), `down` (`z.und`: bullets pass over it in `game/update.js`, other hits do nothing; it moves × `speedScale` to beside its target, or to `rangeDistance` when `emergeAtRange` says so; at most `downSeconds`), `rise` (the rule event `emerge` runs its emergence attack; `mbSurface` as it lands)). Its dive like into a pool (`digSeconds`, `diveDistance`, `diveHeight`, `diveAirShare`: a quick jump forward, tipping head first, swallowed by the ground from the head: `mbDiveDraw`; `mbDiveSplash`) and the mole ridge it leaves (`MBTRAIL`, `mbTrailAdd`, `mbTrailDraw` on the ground layer: `trailSeconds`, `trailFadeSeconds`, `trailWidth`; grey rubble indoors, earth outdoors; capped at 1500 pieces, cleared each game). `mbUnearth`: an explosion or a blow with knockback ≥ `knockbackToDigOut` digs it out, stunned. `chain` / `chainUpSeconds`: chained ambushes. Underground only `mbMound` is drawn (debris grey indoors, earth outdoors). Ability `pull` (drags players near it toward it for a moment).
  - **Rage and grabs** (Berserker family): passive `rage` (`mbRageAdd`, `mbRageTick` in `core.js`: the meter `M.rgv` fills from damage taken (per 1% of full health, after armour, in `mbHurt`), misses (an attack of kind melee / pounce / grab that hit no player: `M.hc` counted in `mbHitP`) and slamming into walls (`mbWall`); full: status effect rage on itself for `seconds`, cooldowns × `aggression`, rule event `rage`; then exhausted (`M.exT`: stunned, armour off, panting); a red meter under its health bar). Condition `raging`. Ability `grab` (`M.grb`, `p.mbG`: held in front of it, squeezed every `tickSeconds`; presses of fire or a direction counted in the `inp` wrapper break free at `presses`; teammates' damage ≥ `releaseShare` of its health makes it let go; `immunitySeconds` after; `throwDistance` at the end; `mbGrabFree`; prompt and meter `mbGrabDraw`, over the grabbed player only).
  - **Bosses that strengthen the horde** (Overlord family): ability `empower` (status effects from the boss on ordinary zombies near it: `rage` = × speed and attack speed (their attack timers in `mbFxZ`, the player's hit pause in `game/update.js`), `resist` (the `hurt` wrapper), `heal`; marked by `mbMarkDraw`), `flank` (zombies sent to a point beside the target, `w.mbf`, steered in a `zUnst` wrapper), `revive` (kills kept a few seconds in `MBKILL` by `mbKilled`; raised zombies `w.mbr` in `MBREV` crumble after `seconds` or when the boss dies, never raised twice), `bolt` (straight shots, a fan, optional slow; looks psychic / spike), shockwave `push`, `slowValue`/`slowSeconds`, `look: "psychic"`. Passive `screen` (`mbScreen`: stays behind its horde). Passive `frenzy` (zombies it empowers sprint at `sprint` × their normal speed, status effect `sprint`, and leap the last steps when `leap` is Yes: `z.mbk.lg`, in `mbFxZ`). Passive `mutate` (Yes / No per kind: `walkers`, `brutes`, `spitters`, `exploders`; by kind: Walkers faster, Brutes bigger and knock back via `mbZKnock` from `game/update.js`, Spitters a fan (`spit` wrapper), Exploders wider (`zBlow` wrapper); `z.mbk`). Ability `champion` (`w.mbc`: health, speed, size ×, knockback; drawn bigger by the `zDr` wrapper; `mbChampEnd` when the boss dies). Ability `rush` (status effect `rush` on every ordinary zombie on the map: × speed replacing other speed boosts, red glow; rare by cooldown and a `time` rule). Condition `zombiesNearby`. `mbOvlEnd`: when a boss dies everything it gave zombies goes. Encounter `supportShareStep` (`mbPop`: horde size by tier). Art `widthScale`, `headSize`, `glowColor` (`mbCranium`).
  - `juggernaut.js`, `crusher.js`, `charger.js`, `artillery.js`, `wallcrawler.js`, `broodmother.js`, `overlord.js`, `harpy.js`, `burrower.js`, `berserker.js`: the official families' definitions. `encounters.js`: `mbPlan(wave)` and the wave hooks. `draw.js`: placeholder body, telegraphs, weak points, bars, status rings, fallen bodies, **draw order by feet for every character** (`mbDepth`), developer overlays.
  - `dev/miniboss-panel.js` (`@dev`): Game Balance → Mini-bosses (`mbBal`: every row comes from the field tables) and the Test Room panel. `dev/miniboss-examples.js` (`@dev`, generated).
- **Add an official boss:** write its definition (a file like `juggernaut.js` calling `mbLoad(def, { official: 1 })`, added to `modules.txt` after `miniboss/format.js`). Only if it needs a mechanic the library lacks: add the ability kind / condition first. Code hooks for true one-offs: `MBCODE[id] = { st, pick, onStagger, onWpBreak, onDie }` (official bosses only).
- **Community bosses** (developer-only for now): loaded from a definition at run time, kept under `c:<id>` (never over an official one), never dealt to boss waves or the campaign, not in Game Balance, Test Room only. At most 16.
- **Test Room:** Game Balance → TEST ROOM, then M (a mini-boss at the pointer; Shift+M next variant), N (the panel), K clear, O overlays. The panel's pages: SPAWN + FORCE (count, place, wave, As dedicated boss / ELITE toggle, FULL WAVE toggle (an elite comes with a whole regular wave) (M and SPAWN bring the picked boss plus the horde its boss wave would bring, in the game's own mix for that wave: `trmbWave`, `trmbWavePick`), RUN ENCOUNTER, force stagger / kneel / attack / shockwave / guard / weak point…), ABILITIES + RULES (what the picked boss can do, TEST one ability, − / + on its numbers, its rules in words), DEFINITION (EXPORT, DUPLICATE AS A COPY, CHECK, LOAD THIS TEXT, examples, REMOVE). None of it works in the Workshop's test area.
- **Tools:** `node tools/boss-format.js` rewrites `docs/BOSS-FORMAT.md` and the examples module from the tables (`--check` in the tests); `node tools/boss-format.js check file.json` checks a definition file. `node tools/miniboss-sim.js [--arch jug] [--tier all] [--guns 0,1,2,3] [--wave N] [--players N] [--map N] [--only kill,hurt] [--set JSON] [--seed N] [--at X,Y]` (--seed: another random seed; for bosses whose fights vary a lot, try a few and take the middle time; --at: where the players start, e.g. outdoors on a map that starts them in a house, as the scripted player can't find doors) measures kill times and damage (with `--players N` the whole team plays, against the bosses that encounter brings). Targets set by the director: the easiest tier at least 90 s; a team about as long as one player.
- **Examples:** `docs/boss-examples/warden.json` (one form; jab + cleave, backs off when hurt, hardens then bursts at half health) and `bulwark.json` (two tiers, no stagger). Test fixtures, not official bosses.
- **Tests:** `tests/suites/miniboss-berserker.js` (the Berserker family: rage from damage, misses and walls, raging and exhaustion, the roar, the grab: held, squeezed, mash to escape, immunity, teammates, the throw; chained lunges), `tests/suites/miniboss-burrower.js` (the Burrower family: digging down, out of reach underground, bursting out, dug out by explosions, ranged emergence with spikes, chained ambushes, the pull), `tests/suites/miniboss-harpy.js` (the Harpy family: high flight out of reach and over walls, landing outdoors, wing spots and the crash, takeoff, dive, wing flap, scream and daze), `tests/suites/miniboss-overlord.js` (the Overlord family: empower and its end on death, tougher and healing zombies, staying behind the horde, repel, bolts, flanking, raising the dead), `tests/suites/miniboss-brood.js` (the Broodmother family: brood and its cap, waiting outside, exposing sacs, web snare, web patch, web barrages), `tests/suites/miniboss-crawler.js` (the Wall Crawler family: climbing, limb sacs and the fall, pounces, drops, ground fallback), `tests/suites/miniboss-artillery.js` (the Artillery family: keeping its distance, acid shots and pools, volleys, air bursts, spray, gas cloud, acid immunity), `tests/suites/miniboss-features.js` (features and their Game Balance rows; the Juggernaut's kinetic retaliation, overheating, pursuit, stance, guard bounce, zombie throw, rage), `tests/suites/miniboss-charger.js` (the Charger family, the `charge` ability, the `wall` event, the Crusher's swat), `tests/suites/miniboss.js` (the Juggernaut family, encounters, Game Balance), `tests/suites/miniboss-format.js` (abilities, rules, definitions, bad files, protection, the panel), `tests/suites/miniboss-crusher.js` (the Crusher family, throw, hazard, forward waves, reach against the real guns).
- **Not yet:** art, animations and sounds in a definition; a player-facing boss editor or import screen; online play; the other eight archetypes and their ability kinds.
### Feet against pieces (`tools/feet-audit.js`)
- **What:** can anybody stand with their feet inside a piece? Every place a player (or a zombie type) can reach is tried against the base of every standing piece, in the real game (headless Chrome, Playwright).
- **Use:** `node tools/feet-audit.js [--map 1,14] [--who P|0|2|20]` lists the pieces people can stand in (nothing listed: nobody walks on anything). `--bases` lists kinds whose collision base is not where their 3D piece stands: put it in `CMFTB` (`world/feet-collision.js`). `--fit src/maps/x.json --map 3` writes a hand-made box on the single objects that differ from their kind (slid out of a wall, an older picture).
- **For another map:** `node tools/gen/feet-collision.js src/maps/x.json` turns the switch on (it moves shapes already there), then `--fit`, then the audit. Dave's House needs none of it.

### Walking a map (`tools/walk-map.js`)
- **What:** floor nobody can get to, places zombies can't find the way to, and dead ends (pockets that a crowd standing in their mouth would cut off, with their depth). `--png out` draws them on the map.
- **Use:** `node tools/walk-map.js [--map 15] [--deep 230] [--big 9000]`; `--html old.html` runs it on another build to compare. `--tour 1` walks a player past every part of the map and lists where they got held up; `--zombies 100 --secs 80 [--seeds 1,2,3]` sends a horde from all over and lists the ones that stood still on the way; `--safe 20` puts a player into every narrow place the zombies' path grid leaves out (between a parked pickup and a garage wall) and lists the ones where nobody ever gets to them, so there is no spot to sit out the waves in.
- Run both after any change to a map's layout or to collision.

### Gaps too narrow for a big one (`tools/narrow-ways.js`)
- **What:** every zombie follows the same path grid, made for a walker; a mini-boss (up to 38 px round) is sent along it too and stands still where it slips between two things it doesn't fit between. Lists those places, how many ways lead through each, and the room there is.
- **Use:** `node tools/narrow-ways.js 17 [--r 26]`. Cure: widen the gap to twice the radius, or close it (under 16 px) so that the way goes round.

### Who hides whom (`tools/depth-audit.js`)
- **What:** is the picture of a piece what hides people behind it? On maps with `feetCollision`, measured in the real game: outlines against pictures ("cut": people vanish where nothing is drawn, an open cage that hides them; "over": people drawn over a part that should cover them).
- **Use:** `node tools/depth-audit.js [--map 15] [--kind hoop,lamp] [--png out.png]`. `--tall` puts a person in front of, behind and beside every piece over 58 high near the top, middle and bottom of the screen: what of its high parts they cover (should be nothing). `--order` takes every pair of parked vehicles near each other from far left, the middle and far right: drawn in the wrong order or leaning into each other. `--walls` moves the camera over the whole map and lists walls drawn over a wall in front of them (slits in a house front); it works on every map, but only `feetCollision` maps and Dave's House have the order that prevents it (the later maps still show some).
- The rules are in `world/depth-order.js`; a new tall piece needs `lamps`, `oh`, `HX` or `low` (see its head) only when the plain rule is wrong for it.

### Can a truck drive here (`tools/road-audit.js`)
- **What:** the roads of a map as a vehicle boss meets them: which crossings a truck of that size can get to, where its lane is too narrow and what narrows it, and a long hunt from all over the map (does it touch anything, get stuck, back down the street). `--png out.png` draws its way.
- **Use:** `node tools/road-audit.js --map 12 [--boss 13]` (13 the ice cream truck, 14 the fire engine); after any change to a map with a truck boss. In the suites: `truck-bosses`.

### Where things stand (`tools/place-audit.js`)
- **What:** what a careful look over a map would catch: pieces standing in walls or in each other, lamps and signs in parking stalls, driveways or roads, effects with nothing under them (the smoke of a bus that was taken away), furniture with its back to nothing (a stove in the middle of a room, its front to a wall), things in doorways, pieces that are still flat pictures.
- **Use:** `node tools/place-audit.js [--map 1,14,15,3] [--only walls,overlap,touch,lights,effects,backs,doors,flat] [--min 3]`. `touch`: a piece that reaches into the wall south of it shows on that wall's outside (Main Street's shelf `p751`). It lists, it never changes a map; "nothing to look at" is the goal. Kinds that belong together (a box on a pallet) are in its `PAIR` table. The rules on effects, lights and backs are in `tools/lib/place-rules.js` and run in the suite `section1-pass2` too.

### A whole map in one picture (`tools/map-picture.js`)
- **What:** the map as the game draws it, seen from everywhere at once (the middle bands of many views side by side). For a look over a map, before/after sheets (`--html old.html`), and the map cards' pictures.
- **Use:** `node tools/map-picture.js OUT.jpg --map 12 [--scale .4] [--bright] [--roofs open|shut]`; `node tools/map-picture.js --thumbs 11,12` writes `src/assets/thumbs/map-NN.jpg` (then build). Do the cards again after a map's look or layout changed.

### Pictures of every room (`tools/room-shots.js`)
- **What:** the real game's picture of every building or room with a person standing in it (roof and near walls faded), or the whole map screen by screen, put together on sheets. The quickest way to see what a map needs, and to compare two builds.
- **Use:** `node tools/room-shots.js OUT --map 15` (buildings), `--floors` (rooms), `--sweep` (the whole map), `--at 1590,1590 2300,1060,300,200` (close-ups), `--html old.html` (another build), `--walkers 1` (two zombies beside the person).

### Looking at models (`tools/model-view.js`)
- **What:** pieces on an empty floor as the game draws them, each at the top, the middle and the bottom of the screen: the quickest look at a model while building it.
- **Use:** `node tools/model-view.js OUT.png --map 2 g_round lantern coffin@60 veh:semi@90 'signboard:{"tx":"A|B"}' [--bright] [--person] [--dx 150]`. `--map` picks the per-map models, the floor and the light; `--person` puts zombies in front of, behind and beside each.

### What a map is made of (`tools/kind-sheet.js`)
- **What:** every kind of piece on a map on one sheet, with how many there are and what stands for it in the 2.5D view (model, boxes, stacked picture, tree, still flat). The list to start a map's conversion from (`docs/CONVERT-25D.md`).
- **Use:** `node tools/kind-sheet.js OUT.png --map 11 [--only flat]`. `node tools/kind-sheet.js OUT.txt --map 11 --all` writes every kind the game has by what would stand for it on that map (3D model, boxes, leaning tree, flat): what a new map can use as it is.

### Set-up scenes (`tools/scene-shots.js`)
- **What:** pictures of scenes you set up: where the player stands, where the camera looks, which zombies and bosses stand where; with `--before old.html` each one twice, the old build on the left.
- **Use:** `node tools/scene-shots.js OUT.png --map 2 --scenes '[{"n":"crypt","p":[900,930],"z":[[23,820,900]],"bright":1}]'` (fields in its head comment; a file works too).

### A scene or a fight as a sheet of pictures (`tools/film.js`)
- **What:** the real game stepped by a small script, frame by frame on its own clock, with a picture wherever the script wants one: a boss's whole encounter, an ending, anything that moves, without playing up to it. Any screen size, one to four players, touch; also frame times (`time()`: average, slowest 5 %, longest).
- **Use:** `node tools/film.js tools/film/george.js OUT.png [--map 21] [--mode c|f] [--size 1600x900] [--players 2] [--touch] [--cols 3] [--k .6] [--html old.html]`. What a script can call is in the tool's head comment; `tools/film/george.js` (30 pictures), `tools/film/sea.js`, `tools/film/jones.js` and `tools/film/kirk.js` (53 pictures: the road, the walk, every move with its warning, the end; `--players 4` for split screen) are the examples.
- **Limits:** no graphics card in the cloud session, so times compare builds with each other; they are not a player's. A stretch skipped with `fast` or `until` makes the next drawn frame long (everything new at once).

### A map from the air (`tools/map-aerial.js`)
- **What:** a true perspective picture of the real map (ground, models, walls, roofs, trees) with sky, distance and mountain, for the campaign card and for an arrival (`src/assets/views/`). About a minute. Made for Landfall; on other maps it draws ground, models, walls, roofs and the shared trees, but it was tried only there.
- **Use:** Landfall's two, again after every change to that map: `node tools/map-aerial.js src/assets/views/map-23.jpg --map 23 --size 1280x720 --eye 2240,6500,1250 --pitch 13.6 --f 1.38` and `node tools/map-aerial.js --card --map 23 --size 1440x1080 --eye 2140,6300,1560 --pitch 17.6 --f 1.3 --q .82`.

### Forest between drawn trails (`tools/lib/thicket.js`)
- **What:** for layout scripts: `thickets({ region, open, amp, min, small, seed })` gives closed, ragged shapes for everything that is not trail, clearing or water, so a forest looks grown instead of laid out in blocks; `ribbon(P)` makes a shape from a line whose points carry a width.
- **Use:** `tools/gen/section5-beach.js` is the example.

### A simulated player for a boss fight (`tools/bots/sea.js`)
- **What:** plays the ocean fight with Gill headless, with real lives and ammunition, a reaction time and warnings it overlooks, in five styles (`good`: shoots from the deck, runs to the wheel when he comes at the boat; `slow`: half a second later, overlooks one warning in four; `deck`: never goes to the wheel; `wheel`: never leaves it; `still`), one to four players, any gun: won or lost, lives, seconds, hearts lost, what hit it, how often each attack hit. For seeing what a change of numbers does; the start for a player of another boss fight.
- **Use:** `node tools/bots/sea.js good 1 0 7` (style, players, gun, seed); `BOTHTML=old.html` for another build; `BOTLOG=1` says for every hit where he stood and what he had seen. 10 to 30 s a run, take eight seeds. A script, not a person: compare with it, don't take its word for how a fight feels.
- **Whether an attack can be escaped at all** is another question than how often a player is hit: the suite `sea` tries each one from many places on deck with half a second to see it (`try_`), and counts the boat, too, not only the people. Do the same for a new boss: a simulated player that was hit by everything had hidden an attack nobody could escape.

### A simulated player for the last battle (`tools/bots/kirk.js`)
- **What:** plays Kirk's fight headless with real lives and ammunition. It looks at every mark on the ground after its reaction time, tries 17 directions a second and a half ahead and takes the one in which the least hits it; finds its way to shade and out of houses on the game's own grid. Styles `good`, `slow`, `run` (never shoots), `still`; `try` tests **every attack by itself** from many places, in every bar, for one survivor: whether it can be escaped at all. For another boss: change `haz` (what is dangerous where and when), keep the rest.
- **Use:** `node tools/bots/kirk.js good 0 7 1` (style, survivor, gun, seed), `node tools/bots/kirk.js try 4 0 3` (Tim, the slowest); `BOTSET='{"hp":2400}'` tries other numbers without a build, `BOTDIF=0|1|2` the difficulty, `BOTBAR=3` one bar only, `BOTONLY="ram sun"` some attacks, `BOTLOG=1` a line for every hit. 5 to 10 s a fight. The suite `final-fight` runs `try` for Tim and Dave.
- **Learned:** hits in `try` were first its own mistakes (forgetting a mark when the thing left his hand, stopping short of a corner) and then real ones: marks as long for a survivor who walks 86 px/s as for one who walks 160 cannot be fair, so the fight lengthens them for slow ones (`krkSlow`).

### Things that break (`src/js/world/wreck.js`)
- **What:** any map in the 2.5D view can be taken apart while it runs, from its own models: props and cars burst into pieces of their colours, walls get holes, a house creaks and falls when enough of its walls is gone, a piece can be picked up, carried and thrown, or change into another state of itself (a statue without its cloth). Collision, shadows, roofs and the walking grid follow.
- **Use:** give the map an entry in `WRKMAP` (which pieces never break; `off`: what happens when one of a kind goes, as the porches here that fall when their columns are gone); then `wrkBump`, `wrkFall`, `wrkTake` / `wrkThrow`, `wrkSwap`. `world/s5-gates-7.js` and `bosses/kirk-moves.js` are the example, `tests/suites/gates.js` the checks.

### Sounds in numbers (`tools/sound-check.js`)
- **What:** renders the synthesized sounds (`SF`) by the real code into a buffer and measures them: length, peak, the loudest tenth of a second, how bright; says which are silent, clip, click at the end, or are far louder or softer than the rest. For when nobody can listen; `--wav OUT.wav` writes them after each other for somebody who can.
- **Use:** `node tools/sound-check.js` (what stands out), `node tools/sound-check.js gill prt` (these, by the beginnings of their names).

### What stops walking and shots, before and after (`tools/solid-diff.js`)
- **Purpose:** after pieces got other solid feet: did something tall start to let shots through, did something solid lose its feet?
- **Use:** `git show main:index.html > /tmp/old.html`, then `node tools/solid-diff.js /tmp/old.html index.html 16`. Low furniture may let shots pass (as in Dave's House); machines, tanks and containers should not.
- **With:** `tools/feet-audit.js`, `tools/walk-map.js`.

### Every check on one map (`tools/map-audit.js`)
- **What:** all the audits above, `walk-map`'s four and `check-map`, one after another (5 to 15 minutes), with what each found. Run it before a pass (the numbers to beat) and after it.
- **Use:** `node tools/map-audit.js --map 8 [--out notes.txt]`.

### Bringing a flat map to the 2.5D view
- `docs/CONVERT-25D.md`: the owner's bar, the order of work, the mistakes to look for. Used for Sections 2 and 3 (Dec 22, 2026).
- **As a test:** `tools/lib/section-checks.js` (`sectionChecks({free, lie})`): what every map of a section must hold, as code inside a suite (nothing flat, every model builds at any angle, lamps, effects and furniture where they belong, the view draws from everywhere, nobody covers the top of a tall piece). Suites `section2`, `section3` (`S3MAP=park node tests/run.js section3` for one map or level).

### No function name twice (`tools/lib/dup-names.js`)
- **What:** all modules share one global scope: of two functions with the same name the later one silently wins, and something far away breaks. Lists them; the suite `dev-tools` fails on a new one.
- **Use:** `node tools/lib/dup-names.js`. Give each new module its own prefix.

### A city map as data (`tools/lib/city-gen.js`; first used by `tools/gen/section3-urban.js`)
- **What:** streets as curves with sidewalks and flared mouths, buildings as rooms (walls worked out from their edges), furniture with its back to a named wall that slides until it stands in nothing and in no doorway, pieces on roofs, ids by zone.
- **Use:** the file's header lists every call. `node tools/gen/section3-urban.js [--check] [--plan out.png] [--dry]`. It reads sizes from the built index.html: build, generate, build.

### A map as a plan (`tools/map-plan.js`)
- `node tools/map-plan.js src/maps/urban.json out.png [--scale .4] [--bare]`: streets, buildings, walls, furniture and spawns in about a second, without the game. For judging a layout first.

### Editing a map file by ids (`tools/lib/map-edit.js`)
- **What:** `mapEdit('school.json')` with `get`, `rm`, `set`, `add`, `split` (one wall into parts), `inBox`, `clear` (a house with all that is in it) and `save`. A script written with it can run again: the second run says "nothing to do". Example with all of it: `tools/gen/section1-pass2.js` (its `at(id, x, y, turn)` stands furniture against a wall: 0 back to the north, 90 east, 180 south, 270 west).
- Then `node tools/map-normalise.js`, `node tools/check-map.js src/maps/<file>.json`, and the audits above. The page all audits open is `tools/lib/live-map.js` (`openMap(br, html, map)`: the game on that map, standing still).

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
- **Wide hair or props (`cw`):** `cw: 44` makes the cells wider than 32 (feet on the middle, `anchor` `[cw/2, 44]`), so a ponytail fits at full height instead of shrinking the figure (Penny). The rig, `tools/chars.js` and the tests read the cell from the JSON.
- **Taller than the standard cell (`ch`):** `ch: 52` makes the cells taller (feet still 2 rows from the bottom, `anchor` `[cw/2, ch-2]`; `scale` keeps its meaning) so a survivor can stand taller than Dave (the Mayor, about 2.5 px taller).
- **White specks in hair (`hairFix: N`):** light, colourless pixels in the top N rows of each cell that touch brown or red hair and no skin take the colour of the hair around them; light greys too. Only the face counts as skin (patches of 12+ pixels), so eye whites are kept and the light-orange highlights in the curls don't block it. Rebecca's curls are the example (`hairFix: 28`).
- **Background trapped between the legs (`gaps: N`):** on an off-white background the fill can't reach gaps the figure shuts in, so they stay off-white (a "third leg"). In the bottom N rows of each figure, background-coloured patches ringed mostly by dark outline are cleared; shoe highlights (ringed by light grey) stay. Rebecca: `gaps: 12`. Options `gapTol` (12), `gapMin` (12 source px), `gapDark` (.6).
- **A repeated last frame (`use: N`):** only the first N source columns go into the atlas, for an atlas that repeats its last walk frame (Leah's first atlas, Darren, Jack: 10 columns, `use: 9`, so 7 walking; `tools/chars.js check` names the copied frame). `node tools/chars.js check` warns when two frames are the same.
- **Near-black hair (`hairDark: N`, with `hairFix`):** also counts dark, not-blue pixels (brightest channel under N) as hair, so specks in black or dark-brown hair are fixed too (Leah: `hairDark: 110`, `hairFix: 25`). Set `hairFix` to the last head row so a necklace or a print on the shirt is left alone.
- **See-through atlas (`flatten: 1`):** lays an atlas that came with a see-through background (and slightly see-through figures) on white first, so `bg: 'white'` works (Cassie).
- **Light edge between the legs (`fringe: N`):** in the bottom N rows, light grey pixels that touch the see-through background or sit between two dark ones are cleared: the anti-aliased edge of a narrow slit of background between the legs (Darren). Not for survivors with white shoes.
- **Another survivor's walk (`legsFrom: 'dave'`, `legCut`, `legMap`):** the legs below row `legCut` are replaced, every frame, by Dave's legs for the same direction and frame, recoloured with `legMap` (Dave's colour → this survivor's) and widened to this survivor's hips; the upper body is the standing frame moved by Dave's bob, and the walk cycle should then be Dave's (54). For a sheet whose steps are too small to read at 44 × 50 (Darren). `legStretch: N` repeats N of the borrowed thigh and shin rows (longer legs); `bodyCut` is the row of the survivor's own frame where its upper body ends, set on top of the legs (the shoulder row moves with it). `bodyStretch: N` repeats N torso rows below the shoulders (a longer torso). `legSrcDim` says how much the borrowed atlas was darkened after `legMap` was written (Dave .9), so the map still matches. `seamClip: N` trims the rows round the join to the torso's width (the top of the borrowed legs stuck out past Darren's slimmer hoodie). `legW` sets the legs to a share of the borrowed width (Darren .85: columns with the least outline dropped); without it they are widened to the survivor's own hips.
- **Taller without getting wider (`wide`):** under 1 narrows the figure against its height. After a smaller `scale` (taller), `wide` = old scale ÷ new scale keeps the old width (Tim .89, Bret .91); Darren .9 to slim him.
- **Darker (`darken: k`):** every colour of the atlas times k, for art brighter than the maps (Jack, Rebecca, Leah .78, Bret .76, Cassie .8, the Mayor .74; Tim, Penny, Bill, Susie, Robot and Darren .9; Dave as he is). Give the rig entry the same `dim: k` so the arms and hands match.
- **Long hair falling behind a side view (`lower: .25`):** each row is centred on the lowest share of the figure (default .4); when hair reaches into that, the feet end up off the anchor, so centre on the legs only (Heather).
- **Fewer walk frames (`cols`):** `cols: 9` for an atlas with 2 standing and 7 walking frames (Rebecca); the JSON's `walk` says how many, and the rig steps through them.
- **A missing direction (`fill`):** ChatGPT sometimes sends 7 rows. `fill: { 5: 7 }` makes North-West the mirror image of North-East (the atlas's 7 rows are then the other directions in order). The Mayor is the example.
- **Design sheets:** a sheet that is not on Dave's layout can be previewed at game size without writing anything: `node tools/gen/survivors/make.js bill --src SHEET.png --cols 1 --bg white --arms none --dry 1 --preview out.png` (crop it first to a column 32/46 as wide as one figure's cell is tall).
- **Converter `legLong: N`, `headK: k`** (`tools/gen/survivors/make.js`): redraws a survivor from its own art with legs N rows longer and the head at k of its size (Jack); rows given in the entry stay in the old frame's numbers. Move the rig's `head` and lamp rows up by N.
- **Converter `rowOrder`, `bgGrey`, `specks`** (`tools/gen/survivors/make.js`): `rowOrder: [8 source rows]` (a row may repeat, Rusty) restacks a sheet whose directions come in another order (cut at the empty bands between rows); `bgGrey: [lo, hi]` keys a grey background and soft grey shadows from the cell edges in (set `tol` small so whites lighter than the background stay); `specks: N` clears background flecks under N source pixels with nothing dark in them. Dr. Watts uses all three. `bg: 'black'` keys a black background (pixels whose brightest channel is under `tol`, default 14) for sheets with no dark outline (Buck). `cropW: N` uses only the sheet's first N pixels across (a cut-off extra column); `frameFrom: { dir: { col: fromCol } }` replaces a bad frame with another of the same direction (Ken). `rows: [8 files]` stacks one strip per direction (ChatGPT drawing one direction at a time) into the sheet, with `bg: 'magenta'` for strips on #FF00FF (magenta and the dark purple where the outline meets it are cleared everywhere); the feet are now moved up to the line as well as down (Leah, Dec 20). `skipRows: [r...]` drops source rows (a repeated view) so `fill: { dir: fromDir }` can mirror another direction in their place (Chief Mac).
- **Survivor walking legs** (`tools/gen/survivors/drawn/`): gives any survivor in trousers a proper walk under their own art. `make.js take ID` saves their standing art (`ID_body.png`, `.json`) and a starter `ID.js`; set `cut` (last row that stays theirs), `shoeTop`, `shoe` size and, if wanted, `walk.step`; `make.js ID --out DIR --look FILE.png` shows the old walk above the new; `make.js ID` installs it (`all`: everyone). `stand: 1` draws the standing legs too, to change their build (Ray). Colours, hip middle and leg thickness are read from the standing art. Settings are explained at the top of `legs.js`; `doll.js` draws (a 3D figure turned to eight directions, planted feet, knees, heel and toe) and could draw a whole person. Always 8 walking frames. The sheet converter refuses to run over these survivors without `--force 1`; after new art, `take` again. A new survivor needs only one picture of eight armless standing views in a row (right, down-right, front, down-left, left, up-left, back, up-right): `strip: 8, cols: 2` in `tools/gen/survivors/make.js`, then `take` with `breathe: 1`; small features lost in the shrink are placed with `touch` (Hank). Skirts, coats and capes: `hem`, `hip`, `midRow`, `keep`; see `susie.js`, `watts.js`, `kirk.js`.
- **Brightness of each survivor:** `CRBR` in `data/tables.js`, % by survivor (100 = the art as it is). Tune live in Game Balance → **Brightness**; `crBr`/`crBrC` in `chars/rig.js` scale the atlas (cached per value), arms and hands together. To make a value permanent, bake it into the art instead (converter `darken` and rig `dim`) and set it back to 100. Add each new survivor there.
- **Walk speed of the legs:** `CRCYC` in `data/tables.js`, px walked per walk cycle by survivor (Dave's 54 is the reference; ChatGPT walk rows step more often, so theirs are longer). Tune live in Game Balance → Walk; a survivor not listed walks at Dave's. Add each new survivor there and tune by eye against Dave.
- **Survivor bosses:** a `CRDEF` entry for a survivor also draws that survivor as a boss (`CRBP` in `chars/rig.js` wraps `svUpd` and `svBody`), with their own gun `CH[ci].w`. Their shots start at the rig's barrel tip (`crBossTip`, wraps `svShot`). When the old drawing puts the gun away (`svBody` option `gun: false`, e.g. Tim's sword charge) the rig draws a no-gun pose (`ng`) and the rig paints the pixel-art sword `CRSWORD` into the boss's picture like a gun (both hands side by side on the handle, behind the body when facing away), at the angle `CRSWA[ci](z)` gives (`'up'` = high guard, hands beside the head and the blade up and back over it; `'low'` = carried at the side, point forward and down; `{swing: 0..1}` = from the guard through the aim down to the low carry). `CRSWU[ci](z, dt)` keeps the visual state after each `svUpd` (Tim: swing at the closest pass of a player during the dash, or when it ends), and the old `svSword` is skipped (`CRSWD`). `CRDEF` `extDrop`: a pistol held that many px below the shoulders (Tim, so it stays under his helm). Robot's telescoping punch (`svPunch` in `bosses/survivors.js`) starts at `svPunchAt`: his shoulders on the new art (the old sprite's chin otherwise), and is drawn behind him when he punches away from the camera. A survivor shown standing apart from their boss body (the Mayor on City Hall's roof while his car chases the player) is drawn with `crStill(ci, key, x, feetY, aim)` in `chars/rig.js`; it returns false when the rig is off for them, and the caller then draws the old sprite.

### Survivor roster and select screens
- **Purpose:** one roster and one set of rules for every survivor screen: the picker (`survsNX`), the Survivors tab (`masteryNX`), the Free Play setup's survivor row, the campaign map's survivor row and the split-screen lobby.
- **Where:** `src/js/ui/roster.js`; the starters are `RSTART` in `data/tables.js`; styles under "the survivor roster" in `css/game.css`.
- **Rules:**
  - The ten starting survivors (`RSTART`, in menu order) are free from the start in Campaign and Free Play, and they are all Campaign shows. A starter without a `ci` is a "coming soon" slot nobody can pick.
  - Every other survivor in `CH` is a recruit: found by beating its boss in the campaign (`A.un`, unchanged), playable in Free Play only. Until then it is a silhouette with a question mark: no name, look, gun or stats.
  - `rsCan(A, ci, g)` is the one question "may account A play survivor ci in game type g"; `rsHas(A, ci)` "may anything about them show"; `rsList(A, g)` who a seat or a playtest may pick; `rsFix` a safe fallback.
  - Each game type remembers its own pick (`S.sg`, `rsPick`, `rsMode` from `setGM`), so Free Play's recruit comes back after a campaign run as a starter.
- **Screen order** (the director, Dec 13): Free Play opens on the survivor menu, whose button (CHOOSE MAP) leads to the map screen (`ui/setup.js`); Esc there goes back to the survivor menu. Every way into Free Play calls `fpGo()`. Campaign: a new account's first run asks who to play as (`cFirst()`, from the hub's campaign card and the campaign map's PLAY). Accounts made from Dec 14 start with `csel: 0`; picking sets it to 1; an account from before (no `csel`) is never asked (the director), and after that runs start straight away, with CHANGE (Y) on the campaign map for the picker.
- **Adding a survivor:** add it to the end of `CH`. A new survivor also needs a description (`CHD`), a perk (`SPK`, with its effect in the game code), titles (`TT`) and challenges (`SCH`), all at its number; a walk cycle (`CRCYC`); its `CRDEF`. It has no old sprite: the old-art paths (F8, gun pictures) borrow Dave's (`render/sprites.js`). Rebecca (20) is the example. A starter: also put its number in its `RSTART` entry (`{n:'Rebecca', ci:20}`). Nothing else: the screens, the lobby and the tests read the roster.
- **Tiles:** `rsGrid(A, {g, cols, on, js, sub})` draws the grids (starters, then recruits under their own heading; `flat: 1` for one grid); `rsPic(entry, A)` / `rsPicOf(ci, A)` one portrait box. All four kinds (new portrait, old sprite stand-in, locked, coming soon) are the same box (`.rp`), so tiles keep one shape.
- **Portraits:** `src/assets/portraits/<name>.png`, where `<name>` is the survivor's name in small letters and nothing else (`rsId`: `dave`, `themayor`, `officerray`, `drwatts`). The build embeds the whole folder (`{{assetdir:portraits}}` in `tools/build.js`), so a new or replaced portrait needs no code. A survivor without one shows its old sprite in a matching frame.
- **Making a portrait:** save the owner's picture as it came (any size, PNG) to `tools/gen/portraits/src/<name>.png`, run `node tools/gen/portraits/make.js [name]`, then `node tools/build.js`. The script cuts the black around the frame away, shrinks to 384 px wide (area average, no stretching) and saves with a 160-colour palette (about 50 KB; `encodeIndexed` in `tools/lib/png.js`).
- **Tests:** `tests/suites/roster.js` (the rules, hidden recruits, the lobby, portraits, a restart, an old save).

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

### Mini-boss sheet art (converter and runtime)
- **Purpose:** a mini-boss family drawn from ChatGPT sprite sheets instead of the placeholder body (the Juggernaut family first, Dec 19). One sheet per animation per direction (a row of figures on flat magenta; 5 drawn directions d, dr, r, ur, u, the other 3 mirrored). Prompts, decisions and the sheet format: project doc `claude/juggernaut-art.md`.
- **Converter:** `tools/gen/bosses/make.js` (plain Node, `tools/lib/png.js`).
  - `node tools/gen/bosses/make.js import ID ANIM-DIR FILE.png` stores a sheet as `tools/gen/bosses/src/ID/ANIM-DIR.png` (background made one flat colour: ~45% smaller).
  - `node tools/gen/bosses/make.js ID [--preview out.png] [--only ANIM] [--dry 1]` builds `src/assets/bosses/ID.png` (palette PNG) and `ID.json` from the config `tools/gen/bosses/ID.json`; the preview shows every animation and direction at game size ×2 beside the walk, anchors and fists marked.
  - What it does: frames found by shape (not columns: any number per sheet); ground = the sheet's lowest figure pixel; key-tinted edges pulled back; colours matched to the reference sheet (body colour only); scaled so the reference frame is `height` px, × the sheet's own factor `anims.ANIM.k.DIR` (ChatGPT draws some 7-27% too big); medoid sampling (crisp outlines); anchor = the middle of the torso (median column of the figure's pixels in its middle band, `band`) on the ground row (`"anchor": "hip"` uses the loincloth colour instead: unreliable, side views jumped up to 30 px); one k-means palette (`pal`); a 1 px dark outline; `anims.ANIM.bob` (0-1) calms a walk's up-and-down bob by stretching or squashing only the body above the hips (feet stay planted; the Juggernaut's walk uses .45: ±3 px instead of ±8); `fist` points (source px from the figure's top-left) give a hold point and the finger piece drawn again over a held thing.
  - A new family: import its sheets, copy `jug.json` (ref, height = the tier-1 `size.height`, frame counts, k factors from the preview, fists if it holds something), run, then add it to `MBART`.
- **Runtime:** `src/js/miniboss/art.js`: `MBART[archetype]` (atlas, frame table, `use` ability name → animation, `kind` fallback, `seq` frames per phase: wind and recovery spread over their length, act at `actFps`; kneel for stagger/getup; guard while `M.grd`; walk by ground covered; `tiers` colour washes), `MBARTG` (Game Balance → Mini-bosses → Sheet art: size, walk px per cycle, act fps, facing steadiness `hyst` and `dirEase`, stagger drop, held zombie). Facing (`mbArtOct`): while walking it faces its smoothed movement, otherwise `M.fa`; it changes view only `hyst` degrees past the edge between two views. `mbDraw` calls `mbArtDraw` instead of `mbBody` when `mbArtOK`; dead bodies play the death frames (`mbArtDead`). Overlays (kinetic glow, overheat, rage, hit flash) wash the frame like the placeholder's.
- **When a family's art is approved (the owner's rule, Dec 21; do it as the last step, only after the owner says the art is good):**
  1. `done: 1` on its `MBART` entry: its 12 placeholder settings per tier leave Game Balance, and it is always drawn from its sheet.
  2. In its definition delete every `art` field except `tint` and `bone` (other effects use them: grep `D.art.` for others the family needs). If its image can't be drawn, the plain default body is the backup.
  3. `node tests/run.js miniboss balance`. Old saves, presets and codes with the deleted settings still load; those values are ignored.
  4. When all 10 official families are done: remove the placeholder drawing (sacs, wings, cranium, animated legs, spider body in `miniboss/draw.js`), its `MBF.art` fields and the comparison switch, keeping the plain backup body. Check first what community bosses (`docs/BOSS-FORMAT.md`, `art`) still use: they have no sheets, so ask the owner. Done so far: Juggernaut.
- **Held zombie (Juggernaut toss):** the throw's `wind` hook grabs the zombie as the wind-up starts (`mbHold`; `w.mbh` the boss, `M.hz` the zombie) and holds it off its feet beside the boss; the throw takes it (`mbHoldTake`), any other state lets go (`mbHoldFree` in `mbGo` and `mbDie`). With sheet art the boss draws it (`mbArtHeld`: its usual drawing moved so its neck is in the fist, swinging), then the fingers again over its neck; `mbDepth` skips it.
- **Check:** `node tests/run.js miniboss-art`. Gameplay clips: `tools/chars-record.js` with `"follow": "window._bz"` and `mbForce(z,'use:NAME')` steps.

### Stand-in creatures (`tools/gen/bosses/sculpt.js`)
- **Purpose:** a big creature that can be played before its real sheets are drawn: modelled from simple solids (balls, eggs, tapered limbs, thin plates) in poses, painted as pixel art (few colours, a dark outline, lit from one side), packed into the same two files a real sheet gives. First: the sea monster (`tools/gen/bosses/gill.js`, 206 pictures) and George himself (`tools/gen/survivors/george.js`, then `drawn/make.js george` for his walking legs).
- **Use:** `node tools/gen/bosses/gill.js --look out.png [--only walk,roar] [--dirs d,r] [--k 3]` to look; without `--look` it writes `src/assets/bosses/gill.png` and `.json` (about 25 minutes, run it in the background). A new creature brings its solids, colours and poses; `paint()` is explained in the head comment of `sculpt.js`.
- **What the sea monster's table holds besides the frames:** `seat[ANIM][DIR][i]` = where George sits, x and y from the point on the ground between its feet, and, when part of the beast is nearer to us than he is, that part again: its box in the picture (x, y, w, h) and where it goes (x, y). `at[ANIM][DIR][i]` = the mouth (the water jet) and the middle between the hands (a container), the same way.
- **When the owner's sheets for it come:** import them with `make.js import gill ANIM-DIR FILE.png`, write `tools/gen/bosses/gill.json` like `jug.json`, and have the converter write `seat` and `at` too (points per frame in the config, like the Juggernaut's fists). The fight asks for these numbers of frames: walk 8, run 6, roar 4, jet 3, sweep 2, leap 4, throw 4, stun 3, panic 6, dive 2 and swim 4 (these two only to the right); walk, run and panic go round and may have any number; the others mean something pose by pose. Prompts: project doc `claude/section5-boss-art.md`.
- **Pose guides for the artist:** `node tools/gen/bosses/guide.js gill OUTDIR [--k 4]` writes a creature that is in the game as rows of square cells on magenta, a picture for each animation and direction (`ANIM-DIR.png`, `ref.png` the five standing views), in the format the real sheets shall have: to attach to a prompt.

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
| Vehicle boss that drives like a truck | `bosses/truck-drive.js` | `tdDrive(z,dt,tx,ty,speed)` in place of `tkDrive`: it plans its way with the truck's whole shape (corners, parked wrecks, turning round in up to five moves or in the next gap), never through anything. One row of numbers a truck in `TRKD` (turning circle, brakes, how far it goes past you); where most crossings can't be reached it keeps the rails. Look: `bosses/truck-models.js` (`TMK`). |
| Vehicle boss that hunts off the road | `bosses/jones-machine.js` | A heavy machine on open ground without a road graph: `jnfDrvGrid` (how far every spot is from the nearest solid thing), `jnfWayTo` (its own way there, only over ground it fits on), `jnfSteer` / `jnfTry` (back-wheel steering with a lag, a turn and then straight on, three-point turns), `jnfWayOut(G, m)` (a way out of a tight spot, several moves long, about 3 ms a search), `jnfDrive` (never inside anything), `jnfPlace` (a free place near a spot). `jnfSpot` / the siege in `jones.js`: where to stand when the player is somewhere it does not fit. Its shape is `JNFMB`; for another machine make the four functions take it as an argument first. |
| A machine as a model of parts that turns any way | `jnfBetsyParts`, `jnfBetsyOrder` in `bosses/jones-machine.js` | Built once from `pvpKit`, every part a model of its own, put in order each frame by where it is seen from; the reel has six pictures, the auger and the back wheels turn. About 2 ms a frame. |
| Things flung over something | `jnfBaleOut`, `jnfFly` in `bosses/jones.js` | A bale in an arc with its mark on the ground, lands, rolls, lies there solid, is run over or falls apart. |
| Boss encounters | `ENC` (data per map id), `ENCSTEP` (introduction steps), `ENCIDLE` (idle loops), `ENCC` (numbers) in `bosses/encounters.js` | A survivor boss living on his map before his wave: where he is, his idle loop (the Warehouse robot sorts boxes: `sorter`), the wave that brings him, an introduction as a list of steps (walk, face, reach, wait, say, state, sfx, visor, lights, strike, break, belts, boss), a glass panel he breaks (wall gone, `grid()` again), the real boss handed over in his place, his lines when beaten (`post`), and how the map starts outside the campaign (`free:'after'`: as the campaign left it). Hooks `cmBuild`, `svSpawn`, `svTick`, `svDown`, `svTalk`, `svMove`; nothing in the shared boss code changed except the wave hold (`encBusy`) and `KN.own`. A new one (Susie out of the school bus): an `ENC` entry, a room or a vehicle on the map, new steps or an idle loop if needed. Pieces: safety glass walls (`world/perspective-glass.js`, styles `sglass`/`sgdoor` in `kit-walls.js`), sorting props (`world/sorting-pieces.js`), belts it runs (`o._cv` in `whConveyor`), the rig's carry pose and red visor (`p.cb`, `p.rv`, `crImg(D,'rv')` in `chars/rig.js`). Tests: `tests/suites/encounter.js`. |
| A scene that takes the camera | `SCENE` in `bosses/george.js` (`geoScn`, `geoCam`, `geoZoom`) | While it is set the players stand still and safe, the panels are away behind black bars, and the camera goes where the scene looks, in one piece in split screen too (`camT`), showing about 720 px of the map's height on any screen (`elvR()` hands zoom and freeze to the same places the elevator ride uses). Set it, move `SCENE.cam`, clear it. |
| A big boss that carries somebody | `geoDraw`, `geoRider`, `geoHeld` in `bosses/george.js` | A sheet-drawn beast (`mbArtBlit`), a survivor drawn by the rig on its shoulders between its back and what is in front of him, a container over its head as a real 3D box. |
| Things that fall in a 3D map | `prtFly`, `prtBxLand`, `prtBxModel` in `world/s5-port-4.js` | A container flies from where it stood to where it shall lie (turning, rolling, bouncing, sinking), throws its shadow, is solid when it lies (`prtWall`, the paths of the zombies made anew once, `R.grid`), can be thrown and smashed. The blocks it came from are built again without it (`prtBlkTake`, `prtBlkShow`). |
| A boss that shuts the players in | `PRTRG` in `world/s5-port-4.js` (`prtRgShut`, `prtRgBreak`) | Which box of which block falls where and after which blow, what closes the last gaps, the floor inside for a big one (`in`, no corner pointing inward), the hole it breaks at the end. `tests/suites/george.js` floods the floor to prove the ring shuts and opens. |
| Something huge that moves freely | `bosses/sea-draw.js` | A small software renderer for one big figure: `seaMk` builds a mesh (points on one or two bones, shade, blend of two colour ramps, materials `SEAMT_`), `seaRasOpen` / `seaRasMesh` / `seaRasDone` turn it into pixels of 2 px for each frame with depth, dither, dark outlines, and the water it stands in. No pictures in memory, any direction and pose. Costs 5 to 8 ms a frame on a slow PC core for a head as large as half the screen. `seaRasAt(x, y)` says how high the figure stands there; the `test` of `seaRasDone` gives a second picture with only the cells before something else (`seaTop` for the boat). Also draws meshes made anew every frame (the wave `seaWaveMesh`). |
| A long body that swims | `seaSpine`, `seaSwimBy`, `seaPoseBody` in `bosses/sea-fight.js` and `sea-gill.js` | Rings that follow the path of the head (or hang on it like a rope when it backs off), along any curve through the air, never jumping; the head is steered to a place or a heading with speed, depth and pitch. |
| Things that float | `bosses/sea-float.js` | Any `seaKit` model that lies in open water: rocks with the swell, is cut off where the water is (`seaClipZ`: above it lit, below it a dim shape, a line of foam between), is pushed by round places (`seaFloPush`), flies when the water is struck (`seaShove`). A new kind is one line in `SEAFLK` (length, radius, weight, how deep it lies, how many, its model). The field round the boat never ends and costs 0.6 ms on a phone. |
| A long body that stands out of the water | `seaTower` in `bosses/sea-deep.js` | `G.tw = {B}`: from the head along a curve down to one place at the water and straight below it: rises, leans, falls, lies across something. |
| A warning from a side | `seaWarn`, `seaWarnHud` | Arrow and glow at the edge of the picture, pings that come faster, words for what to do (`SEAWT`), the time left as a bar; aimed at a side or, without one, at no side. |
| Water without an edge | `bosses/sea-water.js` | `seaWaterInto` works the sea out cell by cell: swell, wind waves, white caps, foam that dissolves in lace (`seaFoam`, `seaFoamRing`), smooth water, shapes in the deep (`seaDeep`), a whirlpool (`seaPool`), four palettes to mix (`SEAPL`). `seaSwell` gives the height for what floats. |
| A deck that turns with people on it | `seaCarry`, `seaKeep`, `seaW`, `seaD` in `bosses/sea.js` and `sea-boat.js` | The world stands still round the vehicle, the ground moves past; who is aboard is kept in deck coordinates between two frames, so shots, pickups, the mouse and the camera need no knowing that she moves. |
| A model of faces at any angle | `seaKit`, `seaFaces`, `seaOrder` in `bosses/sea-boat.js` | Boxes, drums, rods, rings, pictures on faces; pieces and people sorted by what stands before what (separating edge). |
| One picture for all in split screen | `draw` and `seaPanel` in `bosses/sea-show.js` | For scenes where all stand together. |
| Zombies dropping off something high | `geoDrops` in `bosses/george.js` | They stand up on a stack's edge, jump, land and go on as usual (`z.clb`, `escClimbUpd`). |
| Zombies | `ZT` (stats), `ZC` / `ZCFG` (`zombies/spawn-system.js`: tiers, caps, intro waves) | |
| Mini-bosses | `src/js/miniboss/` (`MBG`, `MBAB` abilities, `MBCOND` rules, `MBF` definition format, `MBE`), see "Mini-boss framework" and `docs/BOSS-FORMAT.md` | New wave bosses as data; the old five stay until the switch is approved. |
| Spawning | `ZSPN` (`zombies/spawn-near.js`), `ZUN` (`zombies/unstuck.js`), `ZPACE` (`zombies/wave-size.js`), `ZLIM` (`multiplayer/helpers.js`) | Crawl-outs, walking-distance band, freeing stuck zombies, wave pacing, alive limit. |
| Crafting | `BPG` (`crafting/blueprints.js`), `crafting/benches.js`, `break.js` | Benches, blueprints, Zombie Pts, the break between waves. |
| Campaign | `SEC`, `SLATE`, `SFIN` (`campaign/sections.js`), `campaign/custom-campaign.js`, `escape.js`, `lives.js` | Sections, slots, finales, lives. |
| Split screen | `src/js/multiplayer/` | Every feature must work with `PL` (all players), not just `P`. |
| Saves | `system/`, `core/boot.js`, `world/map-store.js` (IndexedDB maps) | Old saves must keep loading. |

## Balance

### Game Balance editor
- **Purpose:** edit most numbers live and share them as a code.
- **Where:** `dev/balance-editor.js` (`balInit`, `BALM`, `BALD`).
- **Use:** Options → Test code → GAME BALANCE. Codes are "ZDB1-" + base64 JSON. To make a code the new default, follow the procedure in `CLAUDE.md`. COPY THIS TAB'S CODE gives a code of only that tab's changes (`balCode(tab)`; its JSON has `_t`: the tab's id, which is not a setting); loading it replaces only that tab's rows.
- **Limits:** changes stay on the device (`S.bal`) until they are applied to the source.
- **Check:** `balance-editor-and-test-switches`.

### Playtest presets
- **Purpose:** 8 complete styles, with a scorecard and tuning guide.
- **Where:** the doc at https://claude.ai/artifact/JYgt1pAnPmwPtvmULaGLeK.
- **Check:** the tests check that every preset code still loads in full.

## Test mode and debugging
- **Test switches** (`dev/test-switches.js`, `DTL`): unlock everything, unlimited Scrap, infinite health, weapon cycle key (G / Shift+G steps through every weapon, `dtCyc`), horde test key (H adds 50 zombies, Shift+H removes 50, `dtHorde`), old zombie looks… each one its own switch. Real progress is backed up and restored (`dev/test-code.js`, `DVK`).
- **Boss intro key** (`encu`, `bosses/encounters.js` `encDev`): in game, U on a map with a boss encounter skips to its introduction (the campaign: its boss wave; nothing in Free Play, where the room starts as the campaign left it). At Port Mortem: the quiet yard of wave 20; pressed again, the monster is beaten; again, you stand on the pier.
- **Spawn diagnostics** (`dev/spawn-diagnostics.js`, PC only) and **Show stuck zombies**.
- **Frame time readout** (`dev/frame-meter.js`): update and draw time, and slow frames split into the game's own work and "outside the game". On a 2.5D map it also shows the pictures on screen and how many were painted again a frame.
- **2.5D picture check** (`dev/picture-check.js`, switch `pvc`): how many pixels the standing pieces are off, shown in the frame time readout (see "2.5D picture check" above).
- **Crash log** (`core/errors.js`: `showErr`, `errWhere`, `clErr`): Options → Crash log → Copy log. It records the function names and line of each error.

## The Island's middle: raids, real heights, live figures (Dec 25, 2026)

### Shared parts

- `node tools/protect-maps.js [words] [--accept]`: words pick maps (`ruins quarry`), the others keep what was accepted. Every map runs in a process of its own (all 29 together no longer fit into one); the five Island maps 24 to 28 are on the list with their best views, which `PROTECT` in `tools/lib/protect.js` also gives to any script that wants a picture tour.
- `node tests/run.js stages island`: `stages` checks the registry with a made-up stage (start, wave 20, lives, winning, test-mode keys); `island` starts maps 24 to 28 in the campaign and in Free Play, brings each boss with the test key and steps through both raids.

### Temple of Nobody (map 24)

- **Carving tool** (`src/js/world/carve.js`): statues, pillars, roots, blocks without pictures. Bodies (`RUIB.ball / limb / block / col / any`) melt into each other, `ruiCarve(key, () => spec)` cuts them into lit slices once, `ruiFig(v, carving, o)` makes a prop of it (hides people part by part, throws a shadow, leans with the camera), `ruiMirror` its reflection, `ruiTurn(bodies, origin, ruiAxes(up, front))` turns bodies in space. Spec: w, d, z0, z1, st (slice), q (cell), P, rmp, rmp2 + alt, t0, moss, mz, mn, course, crack, tone, noise, wet. Cost: `RUICT.by` (ms a figure). A new ramp: `RUIRMP.granite = [8 colours, light to dark]`.
- **Film of the temple** `node tools/film.js tools/film/ruins.js out.png`: a wave there (leaves, water, rim, bridge, stone, break), prints frame times and where the dead came from.
- Reusable pieces (map editor, category "Jungle temple"): terraces with steps (`ruiterr`, may stand on each other), a dig with strings (`ruidig`), rope bridges (`ruirope` + `ruipost`), deep water with cliffs or quays (`ruideep`), falls (`ruifall`), water to wade in (`ruiwade`: river, flooded hall, shining channel), moonlight (`ruimoon`), glowing plants, boards that lean back with your words (`ruisign`).

### Petra, the temple guardian

#### Stone figures drawn live (`src/js/bosses/petra-draw.js`)
- **Purpose:** a figure made of rigid blocks (statue, golem, machine) in any pose and direction, plates that come off one by one, cracks that light up with the damage, without a sheet of pictures.
- **How:** `ptrMk()` builds meshes (quad, box, drum, rod) with a carved surface on every side (`ptrTx`: bevels, grain, pits, cracks, moss, lines, spirals, steps); `ptrBones(pose, yaw)` → 19 bones (two-bone arms that really hold the pole); `ptrRas` + `ptrInk` → pixels with dark outlines (about 5 ms for all of her on the slow test machine), `ptrShot` keeps one as a picture. Every pixel knows how far south it stands: pillars hide her pixel by pixel (`ptrMask`, petra-show.js).
#### Film of the temple guardian (`tools/film/petra.js`)
- **Use:** `node tools/film.js tools/film/petra.js OUT.png` (arrival, every move, layers, end on one sheet; `--size 844x390 --touch`, `--players 4`).
#### A simulated player for the temple guardian (`tools/bots/petra.js`)
- **Use:** `node tools/bots/petra.js good 0 6 1` (style good | slow | run | still, survivor, gun, seed, max seconds, players), `… try 4 0 3` (every attack by itself, Tim, the slowest). `BOTSET='{"hp":1100}'`, `BOTDIF=0|1|2`, `BOTBAR=2`, `BOTONLY="run gaze"`, `BOTN=20`, `BOTLOG=1`. 15 to 20 s a fight.
#### Petra's figure (`tools/gen/survivors/petra.js`)
- As George's and Farmer Jones's: `node tools/gen/survivors/petra.js [--look out.png]`, then `node tools/gen/survivors/drawn/make.js petra`.

### Overtime Quarry (map 25)

- **Straight terraces**: `src/js/world/levels-rect.js`: a pit or a hill from two short tables → what `world/levels.js` asks a map for (`lvlTerr`, `lvlTerrSpec`); used by the quarry (`s5-quarry-5.js`).
- **Jumping down ledges**: `src/js/world/levels-jump.js` (numbers per map in `LVLJMP`, `LVLJON` is called where somebody lands).
- **Pieces of maps with levels whose middle hangs over lower ground** (a crane's boom): give the model `lvAt: [x, y]` (its foot), then it is drawn at the height of its foot (`s5-quarry-2.js`).
- **Film** `tools/film/quarry.js`: every machine of the quarry as one sheet, with frame times.
- **Suite** `tests/suites/quarry.js`.
- **Map script** `tools/gen/section5-quarry.js [--check] [--plan out.png] [--dry]`.

### Doug and Tiny

- **A machine with joints, any size, any angle** (`bosses/doug-3d.js`): `dugMesh(K => …)` parts from boxes, prisms, cylinders, balls, faces with pictures; matrices `dugMove/dugYaw/dugPit/dugRol/dugChain/dugFrom`; `dug3Draw(g, [[mesh, matrix, layer, {lt, tint, nosh}] …], ropes, {view, flash, cut})` draws them with a depth for every pixel, its own shadow on itself, lines; `dug3Layer`, `dug3Ground` (shadow on the ground), `dugMask` (people before and behind it). `dugKit(mesh, matrix, height)` turns a mesh into a piece of the map (`dugPut`), `dugFlatPic` a mesh into a picture for the floor.
- `tools/film/doug.js`: every move on one sheet. `tools/bots/doug.js [good|slow|run|still|try] SURVIVOR GUN SEED SECONDS PLAYERS`: the simulated player; `try`: whether each attack can be escaped.
- Adding a survivor without touching the shared lines: a module that writes his rows by number (`bosses/doug-survivor.js`).

### Cinder Crown (map 26), ground at real heights

#### Levels: ground at several real heights (`src/js/world/levels.js`, `levels-2.js`)
- **What:** one map whose floor lies at different heights (terraces, pits, a crater). The viewer's own level is always drawn as on any other map; the others move against it as they would really look. Players, zombies (also jumping, thrown, big), shots, blood, shadows, lights, marks on the ground, kit pieces, benches, the mouse and aim help all know it. Maps without it are not touched: not a line runs.
- **Use:** `LVLMAP['builtin-x'] = d => ({z(x,y), planes, ramps | parts, edges, walls(g,i), low(), …})`; the head of `levels.js` says what each part is. Examples: `s5-cinder-2.js` (a crater), `levels-rect.js` (steps and pits made of rectangles).
- **For bosses and effects:** `lvlZ(x,y)` height of the ground, `o.lvz` a height of its own, `lvlPr(x,y,z)` where a point shows, `lvlAt(z, fn)` draw as on flat ground at height z, `lvlLay(x,y,r,fn)` a mark that lies on every height it touches, `LVLXL` more lists of loose things, `cam.lvz` the height of a scene's camera.
#### Cinder Crown's generator (`tools/gen/section5-volcano.js`)
- `--plan out.png [--scale 0.5]` the crater as a plan with its heights, `--widths` how wide its ways are, `--dry` without writing.
#### A lake that rises (`src/js/world/s5-cinder-3.js`)
- `cdrLevel(stage, seconds)`, `cdrDry(x,y)`, the order in which a terrace floods along the paths out of it: the pattern for any map that gets smaller (flood, fire, fog).

### Clawdera

- `tools/gen/bosses/mesh.js`: **models out of formulas**, reusable: solids (`cap`, `run`, `ell`, `box`, `cone`, `cyl`, `tor`, `prism`, `fun`) melted into each other, cut, roughened; a skin round them (surface nets), thinned out to so many triangles, shade baked in; `builder()` for man-made pieces (boxes, turned bodies, plates); `pack` writes them small. Used by `tools/gen/bosses/clawdera.js` (`--only a,b` makes only these parts).
- `src/js/bosses/clawdera-ras.js`: **a renderer for anything big that has to turn and bend in the 2.5D view**: `clwRasOpen`, `clwRasMesh(mesh, bone, {heat, cracks, id …})`, `clwRasHide` (columns that hide it), `clwRasShadow`, `clwRasDone` -> a picture and what shines by itself in the dark. Colours are ramps (`CLWRA`), materials a table (`CLWMT`).
- `tools/film/clawdera.js`: the whole fight as a sheet of pictures (`//@ globalThis.CLWFILM='b1 end'` only parts of it).
- `tools/bots/clawdera.js`: a simulated player: `good`, `slow`, `run`, `still`, and `try` (every attack by itself: can it be escaped?).

### Raids

#### Raids (`src/js/raid/`, plans in `raid/plan-*.js`)
- **What it does:** a campaign map without waves: rooms, doors, encounters, reactors, checkpoints, tasks, files, a voice, a way out; all of it said by a plan (`RAID['builtin-…'] = {…}`) that another map can have too.
- **Use:** `docs/map-format.md`, "Raids"; a small complete example: `tools/gen/raid-test-map.js` (map and plan).
- **Reuse:** doors that move (`raidDoors()`, `raidOpen`, `raidDoorKind` for a kind of your own) work on any 2.5D map, also without a raid; light through doors (`raid-light.js`), the line on the floor (`raid-map.js raidWay/raidLineOf`), lava over real floor (`raid-escape.js raidXField/raidLavaDraw`), a handwriting drawn by strokes (`raid-cards.js raidInk`).
#### The plan checker (`tools/raid-check.js`)
- **Use:** `node tools/raid-check.js 27 | 28 | test [index.html] [--steps] [--floor]`. Names that do not exist, people standing in walls, floor without a room, doors that never open, lines never said, and whether every task can be reached and the end comes. 5 to 20 s.
#### A simulated player for the raids (`tools/bots/raid.js`)
- **Use:** `node tools/bots/raid.js 27 god 0 6 1` (map, style, survivor, gun, seed, players, most minutes). Styles god (only whether it can be played), good, slow, late (the way out with three pauses). `BOTALL=1` every dead end too, `BOTFROM=r2`, `BOTDIF=0|1|2`, `BOTLOG=1`, `BOTSET='{"rT":60}'`. Says time, hearts and lives for every task and where it got stuck. 2 to 6 min.
#### Films: `tools/film/raid.js` (doors, reactor, case, file; by the plan's own first ones), `tools/film/raid-out.js` (the way out).

### Iron Throat (map 27)

#### Rooms cut out of rock: `tools/lib/carve.js`
- **What:** for maps that are all inside (a base, a mine, catacombs). From tables of rooms (corners may be slanted), openings (with the kind of door), windows and pillars it makes the walls (24 px round every room, one shared wall where two rooms lie side by side), the solid rock behind them (few large hidden boxes), the collision under slanted corners, and the list of corners and panes; `check()` says what overlaps or leaves a gap; `at(x, y)` which room a place is in.
- **Use:** `const { carve } = require('../lib/carve'); const K = carve({ width, height, grid: 8, wall: 24 }); K.room('mess', x0, y0, x1, y1, { look, cut }); K.neck('d3', x0, y0, x1, y1, { door }); K.pane(…); K.build()`. Examples: `tools/gen/section5-throat.js`, the temple's catacombs.
#### Furniture against walls with a check: `tools/gen/throat-rooms.js`
- `put(kind, side, u, room)` stands a piece with its back to a wall of a room (it knows each piece's solid part: `BASE`), `free(kind, x, y)` anywhere; both report what would stand in another piece, in a wall, in a slanted corner or on a vent before anything is drawn. Worth lifting out for the next map that is all rooms.

#### The raid bot (`tools/bots/raid.js`), additions
- `who took them`: which enemy stood nearest when a heart was lost, per room; it leaves sleeping Night Shift alone, copes with plan entries that are functions, presses on for guards, cases and files, steps out of a closed cell. `BOTHP=40` shows where the hearts go over a whole raid.

#### A rule for raid plans
- A door that locks behind the players locks only together with a checkpoint on their side (`A: [{on: 'quar&enter:qn', do: R => { raidCp(R, …); raidDo(R, ['shut:d5', 'lock:d5']) }}]` in `plan-throat.js`): otherwise a lost life puts them on the wrong side. Tested on Iron Throat by losing a life in every one of its 21 fights.
- Windows into rooms one can't reach yet are armoured glass, not bars: through bars one can shoot, and the fight behind them begins without anybody in it.

### General Panic

- `node tools/bots/panic.js [good|slow|run|still|try] [survivor] [gun] [seed] [seconds] [players]`: simulated player for General Panic; `BOTPART`, `BOTFIG`, `BOTSET`, `BOTDIF`, `BOTLOG`. `try`: every move 40 times, can it be escaped.
- `node tools/film.js tools/film/panic.js OUT.png`: every move of his on one sheet (45 pictures).
- `node tools/gen/bosses/panic.js [--only gen|men] [--look OUT.png --anim walk --medals]`: his sheet and his men's (sculpted from solids with `sculpt.js`, about 3 minutes).
- Reusable: `pncReach(E, x, y, beats, T, speed, hot)` (panic-march.js): a search over floor and time, "where can somebody who walks this fast still be without being touched"; for any attack that must leave a way out. `pncBand(tune, beat, T, volume)` (panic-band.js): a tune of the game's own notation played one beat at a time, for anything that has to stay in step.
- Test mode in the hall: U steps on (arrival, figure after figure, part after part, the end); the pause screen has PARADE: ONE / TWO / FOUR, THE GENERAL HIMSELF, I AM PANIC, AT EASE and GENERAL NEXT: … for every order, move and pattern.

### Day Zero (map 28)

- `node tools/gen/section5-dayzero.js [--check] [--dry]`: writes `src/maps/dayzero.json` from the plan at the head of `world/s5-dayzero.js`. Order: build, this, build, `check-map`, `raid-check 28`.
- Game Balance → "Day Zero": strength from the first task to the last, how long Reactor 3 is held, May, cells, cold store, ice, belts (28 numbers, `DZRNL` in `raid/plan-dayzero.js`).
- Reusable: `dzrReg(kind, name, builder, foot, opts)` one line for a 3D piece with foot, words and light; `dzrLight(rooms, {k, c, f})` a room's light as a state (on, fault, alarm, fire, off); long corridors that are two rooms for the raid are listed in `DZRCUT` and have two lights; pits with falling parts and lava far below (`DZRPD`, `dzrPitSet`), belts in the floor (`DZRBL`), ice (`DZRIC`), whoever stands frozen (`dzrFreeze`), curtains one walks through (`dzrcurt`), `DZRUN` / `DZROV` lists for what moves under people's feet / hangs in the air over them.

### Dr. Quill

#### A figure drawn live (`src/js/bosses/quill-draw.js`)
- **What:** a small sculptor for a figure that has to be seen from any side in any pose: eggs, limbs, cloth and needles in space into one buffer with depth, soft joints, a light from the upper left, shade in folds, a dark ink line, frost (`fr`), a flash (`wh`). 0.4 ms for a person of 34 px, 1.6 ms for one twice as big, about 5 ms for one of 200 px with 300 quills; she is drawn 24 times a second.
- **Use:** `qllStart(yaw, pitch, x, y, scale)`, then `qllE` (egg), `qllC` (limb), `qllT` (cloth), `qllN` (needle), then `qllEnd({fr, wh})` gives the box to copy from `QLLB.im`. Colours are ramps (`qllRamp`). `bosses/quill-figure.js` is the example: poses are tables (`QLDP`).
#### Looking at it without the game (`tools/gen/bosses/quill-look.js`)
- **Use:** `node tools/gen/bosses/quill-look.js OUT.png --k 3 --cols 8 --cell 60x60 "[...turn('stand',8,()=>qllDocAt('stand',0))]"`.
#### A simulated player for Dr. Quill (`tools/bots/quill.js`)
- **What:** as `tools/bots/kirk.js`; the good one also stands so that she runs into a cold tank. **Use:** `node tools/bots/quill.js good 0 6 1` (style, survivor, gun, seed), `try 4 0 3` every attack by itself, `BOTSET`, `BOTDIF`, `BOTBAR`, `BOTONLY`, `BOTLOG=1`. 15 to 30 s a fight, take eight seeds.
- **Learned:** a fight that did not end was her standing in a corner behind a tank where no shot reached her: a boss must not be able to hide by accident (`qllOpen`).
#### `tools/film.js`
- Lines of a film script that begin with `//@ ` are run before the game starts (a raid's plan for a map that has none yet, a switch). `tools/film/quill.js`: her whole fight on one sheet.

### The secret base's own zombies

- `node tools/gen/zombies/horrors.js [nsh nsc nst rio mdc gsd] [--look out.png --anim a,b --dirs 2,1,0 --k 4]`: the figures of the base's zombies: a skeleton one can pose, solids on it, painted as pixel art from eight sides, packed into `src/assets/horrors/<key>.png` + `.json`. New figure: one file in `horror-figures/` (measures, poses, solids). `minus: 'nsh'` makes a layer (only what differs from another figure: a cap, a teddy bear); `marks` stamps crisp little pictures onto a spot (eyes); `V` in the json gives other colours made when the sheet is opened. nsh with its layers takes about 4 minutes, the others about one.
- `node tools/film.js tools/film/horrors.js OUT.png`: the five, move by move, on an arena of their own (`const PART` in the file picks one).
- Suite `tests/suites/horrors.js` (about 15 s): its arena function `HA(walls, start, w, h)` is handy for any zombie with a mind of its own.

### The four guns of the secret base

| Hand over a gun one can only find | `arsFound(p, gun)` in `weapons/secret.js` | the raids' cases call it. `{quiet: 1}`: no moment on the screen. Returns `{gun, fresh, out}`: how many accounts did not have it, which gun had to make room (-1: none) |
| A gun that only shows once it is found | WP `sg` + tier `ARST` | `arsHid(account, gun)`: show a dark shape (`arsPic`) and ???; `arsEd(gun)`: may the editors offer it |
| A gun with a trigger of its own | `weapons/secret-2.js`, `arsStep` | gets "down", "just pressed", "just let go"; the shared firing line never fires a gun with `sg`. Damage that counts for the right player and gun, whatever he holds by then: `arsDeal(p, gun, zombie, damage, 0, 0, bullet's path or null, direction)`; without blood: `arsQuiet` |
| Simulated players with the secret guns | `weapons/secret-2.js` (`p.arsB`), `tools/bots/trigger.js` | a script that replaces `inp` and just says `fire: true` gets by: the gun is let go when charged and rests before it bursts. For good play (catching the mace) put `trigger.js` into the page and call `arsBot()` after replacing `inp`; used by `tools/bots/kirk.js`, `sea.js`, `tools/gun-dps.js` |
| The four at work, move by move | `node tools/film.js tools/film/secret-guns.js OUT.png` | also `--map 2` (dark), `--size 844x390 --touch` |
| Frost on the floor, for whoever wants to know | `arsFrostAt(x, y)`, `ARSFR` | a boss with `z.cold = (seconds, player) => …` is told how much cold it gets and does the rest itself |
| A map's own breakable things | `ARSBRK.push((box, x, y, player, angle) => true if it gave way)` | the line and the mace ask it before they stop |

## Planned (build when a task needs it)
- **`tools/validate.js`:** checks that the parallel weapon tables are the same length, every survivor has every gun frame, every map passes check-map, and preset codes load.
- **Character system stage 2:** grips for every gun, reload/hurt/downed/revive poses, the headlamp, colour variants; then Bill and the Walker on the same tools.
- **In-game Character Preview** in test mode (8 directions, aim sweep, states at 1× and 4×) for director playtests.
- **Weapon DPS report** and **wave size calculator** from `WP`, `ZT`, `ZPACE` and Game Balance values.
- **`tools/gen/`:** generator scripts for maps and content.
