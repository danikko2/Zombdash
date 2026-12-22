# Workshop expansion: Sprite Editor and Weapon Editor

The owner's brief (Dec 16, 2026): turn the Workshop into one toolkit with four editors (Map, Prop, Sprite, Weapon). The two things that matter most are that it is **easy to use** and that it can make **very small adjustments** (one pixel, one frame, one direction). Work is in phases on the branch `workshop-expansion`, with a private test build. Nothing goes to `main` until the owner approves each phase.

## Where things stand

| Phase | What | State |
|---|---|---|
| 1 | Workshop selection screen, four tiles, navigation, unsaved-changes guard | Approved by the owner Dec 16, in main |
| 2 | Shared pixel-editing framework (canvas, tools, colours, undo, drafts, live preview) | Approved by the owner Dec 16, in main |
| 3 | Sprite Editor | Approved by the owner Dec 16, in main |
| 4 | Weapon Editor | Approved by the owner Dec 16, in main |
| 5 | Integration and QA, the 22 acceptance tests; new weapons added to the game | Approved by the owner Dec 16, in main (the whole expansion was merged that day) |

## The owner's decisions (Dec 16)

- **Players see all four editors.** The Sprite Editor and Weapon Editor are in the public game, like the Map Editor and Prop Studio.
- **Permanent changes are a developer tool.** Players (and the owner in a browser) can draft, test and export. Writing into the game's own files is only offered when the game runs through the PC helper, exactly as publishing official maps and props.
- **The name Prop Studio stays.** The tile says Prop Editor; the tool inside is still Prop Studio.

## What the audit found (Dec 16)

**Workshop**
- The Workshop was one tab of the main menu that opened straight onto "Your maps", with a PROP STUDIO button in its header. There was no place for more editors.
- The Map Editor (`editor/editor.js`) and Prop Studio (`editor/prop-studio.js`) each have their own back button, their own unsaved-changes question, and their own undo. Only the Map Editor asked before the page was closed.

**Characters**
- 28 characters are on the character system (`CRDEF` in `chars/rig.js`). Each is a PNG atlas plus a `.json` in `src/assets/chars/`, 10 columns × 8 rows.
- Cells are 32 × 46 px for most. Penny's are 44 wide and the Mayor's 52 tall, so the editor must read the cell size from each character's `.json`, never assume it.
- Row order matches the brief: East, South-East, South, South-West, West, North-West, North, North-East. Columns 1–2 stand, 3–10 walk.
- Bodies are armless. The game draws arms and the gun from the pose (`crSnap`, `crPaint`).
- The atlas is baked into the build as a data URI and read once into a pixel buffer (`crImg0`, cache `CRIM`). Swapping that buffer changes the character everywhere at once, which is how drafts and live previews will work without touching the source file.
- The Character Lab (`dev/character-lab.js`) and the Test Room (`dev/test-room.js`) already preview characters and spawn zombies in test mode.

**Weapons**
- 19 weapons. Their numbers are one table, `WP` in `data/tables.js`. Their pictures are text rows from a fixed palette (`CRGA`, `CRGPAL` in `chars/guns.js`), with a grip, fore-end and barrel tip per gun, and a hold style per class.
- Game Balance (test mode) already edits most weapon numbers through sliders and share codes (`BALM`, groups Guns and Ammo).
- Several weapons are their own code (bows, Chicken Gun, Death Row, Life Saver, Bubble Cannon, Fire Hose).

**Saving**
- Official maps and props are published from the game through the local helper (`tools/dev.js`, started by `Zombdash Map Editor.cmd`): it writes into `src/`, keeps a backup, logs the change and rebuilds. It never commits. Push is a separate button.
- Player work lives on the device (IndexedDB).

## Proposed architecture

1. **One shared pixel editor** (`editor/pixel/`, Phase 2). A canvas that works on plain pixel buffers (`chars/pixels.js` format, the one the game already draws from), with no knowledge of what it is editing. The Sprite Editor and Weapon Editor are thin screens around it. Prop Studio keeps its own tools for now and can move onto the shared one later, if the owner wants.
2. **Precision by design.** The canvas has no snapping and no minimum sizes. Every tool works in whole source pixels. Zoom steps are whole numbers up to 48×, drawn with smoothing off. Arrow keys move a selection by exactly one pixel.
3. **Live preview by swapping the pixel buffer.** The preview draws with the game's own code (`crSnap`, `crPaint`) from the draft buffer on its own clock, so an edit shows on the next frame and playback never restarts.
4. **Drafts never touch originals.** A draft is a copy of the atlas kept on the device with its undo history. "Test In Game" swaps the draft in for that run only. "Apply Changes" writes the PNG into `src/assets/chars/` through the local helper, with a backup, a log line and a change summary first, exactly as map and prop publishing do. "Restore Original" puts the backup back.
5. **Weapon numbers reuse Game Balance.** The Weapon Editor's gameplay page is a friendlier front on the same rows (`BALM`), so codes, presets and the "hand over a code" routine keep working. New rows are added where a number has none.
6. **Weapon art becomes editable data.** Gun pictures move from text rows to the same pixel format with their grip, fore-end and tip points, read by the same drawing code. Existing guns must come out pixel-identical (a test will pin that).
7. **One list of editors** (`WSED` in `ui/workshop-home.js`). A new editor is one entry.

## Technical limits, said up front

- **Applying changes needs the PC helper.** In the browser build an editor can save drafts, test and export. Writing into the game's own files only works when the game is started with `Zombdash Map Editor.cmd`, as for official maps and props today.
- **Mouse and keyboard.** Like the Map Editor, the pixel editors are for a PC. They will not be usable on a phone.
- **New weapons.** Duplicating a standard gun (pistol, SMG, shotgun, rifle…) and changing its art and numbers can be data only. A new *behaviour* (something like the Chicken Gun) is still code. The editor will show those abilities as fixed for that weapon.
- **Weapon tables are parallel.** Adding a weapon touches several tables indexed by weapon number (stats, art, grip, ammo, sounds, store, blueprints tier). Phase 4 starts with a check tool (`tools/validate.js`, already on the planned list) so a new weapon can't be half-added.
- **Things with no mechanic yet** (ricochet, penetration settings, per-level upgrade trees) will be listed as "planned", not shown as controls that do nothing.
- **Hank's dual pistols, the Horseman, and bosses' special poses** have their own drawing and are outside the standard atlas. The Sprite Editor will open their atlas but mark what it can't preview.
- **Old survivor sheet.** `sprites/survivors.png` (the pre-rig art, still used by F8 and a few menu pictures) is not edited by the Sprite Editor.

## Phase 1 (built)

- **Selection screen:** main menu → WORKSHOP now opens four tiles: Map Editor, Prop Editor, Sprite Editor, Weapon Editor. Each has its own colour and a picture made from the game's own art.
- **Navigation:** MAIN MENU button on the selection screen. WORKSHOP button on "Your maps", in Prop Studio and on the two new pages. Esc does the same.
- **Map Editor and Prop Editor** open exactly what they opened before. The PROP STUDIO button moved from "Your maps" to its own tile. The map editor's top-left button now says MY MAPS.
- **Sprite Editor and Weapon Editor** open a page marked "being built" that already lists every character (28) and every weapon (19) straight from the game. Nothing on it can be changed yet.
- **Unsaved changes:** one shared guard (`wsGuard`). Prop Studio now also asks before the page is closed or reloaded; the Map Editor already did.
- **Files:** new `src/js/ui/workshop-home.js`; small edits in `ui/hub.js`, `ui/hub-tabs.js`, `ui/setup.js`, `editor/prop-studio.js`, `editor/editor.js`, `css/game.css`. New suite `tests/suites/workshop-home.js`.

## Add an editor to the Workshop

Add one entry to `WSED` in `src/js/ui/workshop-home.js`: `id`, `n` (name), `k` (small line), `d` (what it's for), `c` (colour), `go` (what it opens), `st` (status line). While it is being built, give it `ph` (phase), `lib` and `will`, and its tile opens the "being built" page. Add its picture to `wsArt`. Register unsaved work with `wsGuard(id, fn)`.

## Phase 2 (built): the shared pixel editor

Open it: Workshop → SPRITE EDITOR → click a character. Everything stays a draft on the device; the game is not changed.

- **Layout:** tools and colours on the left, the canvas in the middle, the live preview, direction compass and selection on the right, the frame timeline along the bottom. The three dividers drag; sizes are remembered.
- **Precision:** no snapping and no minimum sizes anywhere. Zoom is whole numbers from 1× to 64× with smoothing off, at any screen density. The mouse wheel zooms on the pixel under the pointer. Space-drag or the middle mouse pans.
- **Tools:** Pencil and Eraser (size 1 to 32, starting at one pixel), Eyedropper, Fill, Swap colour (this frame, this direction, or everything), Move, Select box, Select freehand. Shift adds to a selection, Alt takes away, one click selects one pixel.
- **Moving and changing a part:** drag it, or use the arrow keys for exactly one pixel. Resize by the handles or by number, flip, quarter turns, or turn by any number of degrees. Enter puts it down, Esc puts it back. Copy, cut and paste; paste lands where it was copied from, in any frame or direction.
- **Colours:** the eyedropper (also Alt+click or right-click) takes the exact colour and opacity. Colour wheel with a saturation and brightness square, sliders with number boxes, opacity, HEX and R G B entry, the colours already in the frame or the whole character, recent colours, favourites kept on the device, X to switch to the colour before.
- **Live preview:** plays on its own clock and reads the frames as they are edited, so a change shows on the next frame and playback never restarts. Play, pause, restart, frame steps, speed (game speed, slow motion, any speed), size (game size up to 12×), edited / original / side by side, backgrounds (checkerboard, colours, grass, street). It follows the direction being edited, or has its own when unlocked.
- **Eight-direction compass**, and Shift+, / Shift+. to turn.
- **Safeguards:** undo and redo (300 steps), revert selection, revert frame, restore original, hold to see the original, SAVE DRAFT, an automatic recovery copy a moment after every edit, and a question before leaving or closing the page with unsaved work.
- **Help:** a tooltip on every control, a line of tips under the canvas that follows the tool (TIPS turns it off), and a shortcuts list (?).

### Files
- `src/js/editor/pixel/pe-doc.js`: the document and every pixel operation. No screen code.
- `pe-color.js`: colours, palette, recents, favourites.
- `pe-view.js`: the canvas, zoom and pan, the pointer.
- `pe-preview.js`: the live preview and the timeline's thumbnails.
- `pe-drafts.js`: Save Draft and recovery (IndexedDB `kv`: `pedraft:<id>`, `perec:<id>`).
- `pe-ui.js`: the screen, buttons, keyboard, dialogs. `peOpen(host)` opens it.
- `src/js/editor/sprite-editor.js`: the host for a character (`seOpen(id)`, `seHost`, `seAtlasCut`, `seAtlasJoin`).
- Tests: `tests/suites/pixel-editor.js` (78 checks on the logic) and `tools/pe-check.js` (43 checks with a real mouse and keyboard in a browser, run at screen densities 1, 1.25 and 2).

### A host (how the Weapon Editor will plug in)
`peOpen({id, title, kind, doc: {w, h, frames, strips, label}, back, backLabel, dirs, anims, palName, preview, buttons, on})`. `strips` are the groups of frames on the timeline (directions for a character). `dirs` maps compass names to strips. `anims` are what the preview can play. `preview(g, o)` lets a host draw the preview itself: Phase 3 uses it to draw the character with the game's own code, arms and weapon included. `buttons` and `on` add header buttons (Test In Game, Apply Changes, Export).

### Known limits of Phase 2
- The preview plays the frames of the atlas. Arms and the weapon are drawn by the game, so they arrive with Phase 3's game-drawn preview.
- Walk timing is worked out from the game's numbers (8 frames every `CRCYC` px at 115 px a second times the survivor's speed). It is the right rate, not yet the game's own drawing.
- Test In Game, Apply Changes and Export are Phase 3.
- Turning a part by an odd angle redraws its pixels and can roughen edges, as in any pixel-art program. Quarter turns, flips and moves are exact.
- Mouse and keyboard only.

## Phase 3 (built): the Sprite Editor

Open it: Workshop → SPRITE EDITOR. The tile now opens the character library.

- **Library:** all 28 characters with pictures and names, search, and groups (All, Starting survivors, Recruits, With a draft, My sprites). A character with unsaved or saved changes is marked DRAFT.
- **Preview drawn by the game:** the preview is painted by the game's own character code from the frames as they are edited. Body only, With arms, or With weapon (any of the 19). Walk, Stand, Fire, Reload, Hit, or every frame. Original, edited or side by side.
- **Walk timing:** under the preview, "Walk timing" has a leg-speed number to try in the preview and in the test. To keep it, set the same number in Game Balance → Walk (where the owner already tunes it).
- **See-through frames (onion skin):** Previous, Next and Original, each with its own strength. They sit behind the picture so it stays sharp (a tick lays them over it), tinted red and blue unless the tint is off. The walk wraps round: the frame before Walk 1 is Walk 8.
- **Side by side (added Dec 20):** S, or SIDE BY SIDE on the zoom bar, shows a second picture beside the one being edited: the next frame (Walk 5 beside Walk 4, following as you move), the previous one, any frame of any direction, the frame as it was, or, in the Weapon Editor, any other weapon or one of your own. Both share the zoom and pan, so the same pixel is at the same place; any click on it picks that pixel's exact colour (the Pencil stays the Pencil). EDIT THIS ONE (Shift+S) edits the frame beside and puts the other beside it. The timeline marks the frame beside with a gold outline.
- **Reference character:** pick any character. Its same frame is shown as an outline over yours, or a ghost behind, or legs only, with a ground line, foot marks (bright where a foot touches the ground), a hip line, a height line and a centre line, and the two standing heights are compared in words. Nothing of yours is changed to match.
- **Timeline:** COPY, PASTE, PASTE FLIPPED, ◀ SWAP and SWAP ▶ (reorder), and COPY TO… (this frame or the whole direction onto other directions, flipped for the opposite side).
- **TEST IN GAME:** plays a quiet test area as that character with the draft on: no waves, you can't die, every gun, Z / X / C put zombies at the pointer, G is the next gun. Esc → BACK TO THE EDITOR. Nothing is kept and the game is not changed.
- **FILE…:** EXPORT A PNG (exact, no colour drift), BRING IN A PNG (same size, one undo step), MAKE A COPY OF MY OWN.
- **Sprites of your own:** copies of characters, and NEW FROM A PNG for a sheet of any size (say how many frames across and down). A sheet whose frames are a character's size can be worn by that character for the preview and the test. They live on the device.
- **Developer (PC helper only): APPLY TO THE GAME.** In FILE…, when the game runs through `Zombdash Map Editor.cmd`. It lists the frames that changed, by direction, asks for a note, then writes `src/assets/chars/<id>.png`. The replaced file is backed up, the game's first sheet is kept as the original (`tools/gen/survivors/originals/`), the change is logged in `docs/ASSET-CHANGES.md`, and the game is rebuilt. RESTORE THE GAME'S ORIGINAL puts that first sheet back. PUSH TO GITHUB is the same button as for maps and props. Nothing is committed or pushed by itself.
- **The converter is guarded.** `tools/gen/survivors/make.js` now stops on a character that was edited by hand (`tools/gen/survivors/hand-edited.json`), so converting again can't throw the hand work away. `--force 1` overrides.

### Files
- `src/js/editor/sprite-editor.js`: the library, the host, the game-drawn preview (`sePose`), the reference (`sePanels`, `seOverlay`), TEST IN GAME (`seTest`), export / import / copies (`sePng`, `seImport`, `seDup`, `seNewPick`).
- `src/js/dev/sprite-publish.js` (`@dev`): the developer part of FILE….
- `tools/lib/sprite-publish.js`: `publish`, `revert`, `state`; endpoints `/api/chars/publish`, `/api/chars/revert`, `/api/chars/state` in `tools/dev.js`.
- `src/js/dev/test-room.js`: `trStart({ws: 1, ci, gun, title, back})` opens the room to every player as the Workshop's test area. It must stay in public builds (the release check knows).
- Shared editor additions: host hooks `pose`, `pvControls`, `panels`, `overlay`, `neighbour`, `input`; see-through frames; SWAP and COPY TO…; a write queue for drafts.
- Tests: `tests/suites/sprite-editor.js` (in a scratch copy of the repo for the applying part), more checks in `pixel-editor`, and `tools/pe-check.js` now runs 79 checks with a real mouse and keyboard.

### Known limits of Phase 3
- Applying changes the picture only. A character's `.json` (shoulder row, body centre, how the body bobs) is not recalculated, which is right for small fixes; a big redraw of the body's shape needs the converter.
- BRING IN A PNG and NEW FROM A PNG read the file through the browser, which can shift the colour of half see-through pixels by a shade. Solid and empty pixels are exact. EXPORT is always exact.
- EXPORT can't download inside the Claude preview (it blocks downloads). It works on the game's own page and in the PC helper.
- Hank (dual pistols) has no sheet on the character system, so he is not in the library.
- A fix found while fixing a bug: Save Draft could be followed by a late recovery copy, so the next visit asked about "unsaved work" that was already saved. Draft writes now wait their turn.

## Phase 4 (built): the Weapon Editor

Open it: Workshop → WEAPON EDITOR. The tile now opens the weapon library. All four tiles are live.

- **Library:** all 19 weapons with their pictures, search, and groups (Guns, Shotguns, Energy, Bows, Explosive, Special, With a draft, My weapons). NEW WEAPON starts a weapon of your own from any of the game's; FROM A FILE brings in an exported weapon.
- **The picture:** the weapon's art opens in the shared pixel editor, one pixel at a time, on a canvas with room to grow. Every tool from the Sprite Editor works: eyedropper with exact colour and opacity, undo and redo, drafts, recovery, RESTORE ORIGINAL.
- **Preview drawn by the game:** any survivor holds the draft, painted by the game's own character code. Stand, Walk, Fire (with the muzzle flash and recoil), Walk and fire, Reload. Eight directions or any angle. Original, edited or side by side. It keeps playing while you edit.
- **Grip points (T):** the grip, the second hand, the barrel tip, and for some holds the butt or the shoulder rest. Drag them, type exact numbers, or move the chosen one with the arrow keys (one pixel; Shift: half).
- **MOVE IT IN THE HANDS:** four buttons, each moves the weapon exactly one pixel in the hands, and the bar says how far it now is from where it started. For a shouldered weapon the game hangs it from the butt, so the butt is written down as a real point the first time it is moved.
- **How it is held:** kind of gun (Pistol, Long gun, Heavy), hold (Arms out, Chest, Shoulder, Hip, On the shoulder), and a recoil of its own or the usual for its kind.
- **Presets:** "Hold it like another weapon" copies any weapon's kind, hold and recoil and puts the grip and second hand at the same places along the picture. SAVE AS A PRESET keeps a hold of your own for other weapons.
- **Size:** SMALLER and BIGGER scale the picture a tenth, its points with it. One undo step.
- **GAMEPLAY:** the numbers in groups, each with a slider, an exact number box, a reset, and a line saying what it does: damage, pellets, seconds between shots, spread, bullet speed and flight time, magazine, reload, ammo type, store price, blueprint tier, firing sound, muzzle flash and its size, the name, and a special weapon's own numbers (read from Game Balance's list). A summary works out shots a second, damage a shot, damage a second with and without reloads, reach, and seconds to empty.
- **Not in the game yet:** knockback, bullets going through zombies, ricochet, recoil that moves the aim, a store description, upgrade levels and campaign unlock rules have no rule in the game today. The page lists them as planned. It does not show controls that would do nothing.
- **TEST IN GAME:** the quiet test area with the draft in hand, real magazines and reloads, and a numbers box: damage a hit, the last hit measured, damage a second (worked out, with reloads, and measured over 3 s), magazine, reload, the nearest zombie, kills and total damage. Z / X / C put zombies down, − and + set how many, T starts over, F freezes them. Esc → BACK TO THE EDITOR.
- **FILE…:** EXPORT THE PICTURE (exact PNG), EXPORT THE WEAPON (one file: picture, points, hold, numbers), BRING IN A PICTURE, MAKE A NEW WEAPON FROM THIS.
- **Weapons of your own:** kept on the device under My weapons. Each is tested in the place of the weapon it came from and fires the way that one does.
- **Between the editors:** "Open <survivor> in the Sprite Editor" under the preview, and "Open the <weapon> in the Weapon Editor" in the Sprite Editor. Unsaved work is kept and comes back by itself on return.
- **Developer (PC helper only): APPLY TO THE GAME.** It lists exactly what changed (and warns when gameplay numbers change), asks for a note, then writes the weapon's entry into the generated file `src/js/data/weapon-edits.js`. The weapon tables and the drawn gun art are never rewritten, so the original is always still in the source. The file is backed up, the change logged in `docs/ASSET-CHANGES.md`, the game rebuilt. RESTORE THE GAME'S ORIGINAL removes the entry.

### How the game reads it
- `data/weapon-edits.js` holds `WPED = {"<weapon number>": {st, art, pts, cls, hold, kick}}`. It is empty today.
- `weapons/weapon-custom.js` lays `st` over the tables at load, before Game Balance reads its defaults, and `wxArt()` puts the look on once the gun art is loaded. `WXORIG` keeps what was there.
- `chars/guns.js`: `CRGX[i]` is an exact picture for gun `i`. `crGunArt` uses it as it is (no automatic shading); camo still works.
- `chars/rig.js`: a gun can carry its own recoil (`CRGA[i].k`); without one the class's is used, as before.
- With `WPED` empty the game draws and plays exactly as before. The suite checks that a weapon opened and left alone is drawn pixel for pixel as the game draws it.

### Files
- `src/js/editor/weapon-editor.js`: library (`weLib`), host (`weHost`), the look read from and put on the game (`weGameLook`, `weLookOf`, `weWear`), preview (`wePose`), points tool (`wePointer`), panels, GAMEPLAY (`weGameplay`), test (`weTest`), files and weapons of your own.
- `src/js/weapons/weapon-custom.js`: `WXF` (every editable number: range, step, explanation), `wxGet`, `wxPut`, `wxKeep`, `wxBack`, `wxLook`, `wxLookKeep`, `wxLookBack`.
- `src/js/data/weapon-edits.js` (generated), `src/js/dev/weapon-publish.js` (`@dev`), `tools/lib/weapon-publish.js`, endpoints `/api/weapons/publish`, `/api/weapons/revert`, `/api/weapons/state`.
- `src/js/dev/test-room.js`: `trStart({ws: 1, …, stats: 1, real: 1, lock: 1})`, `trStats()`.
- Shared editor additions: data beside the picture that undoes and saves with it (`D.ext`), a host's own tools on the canvas (`host.tools`, `host.pointer`, `host.key`), a host page over the canvas (`peCenter`), single-picture documents, and work that comes back without asking after a hand-over to another editor (`PEKEEP`).
- Tests: `tests/suites/weapon-editor.js` (86 checks), `tools/pe-check.js` (138 with a real mouse and keyboard), `tools/pe-dev-check.js` (26, APPLY and RESTORE for a character and a weapon in a scratch copy).

### Known limits of Phase 4
- (Changed in Phase 5: a new weapon can now be added to the game, see below.)
- How a special weapon fires (chickens, bubbles, bows, the hose) is code. Its numbers can be changed; its behaviour can't.
- Applied gameplay numbers change the game for every player. Tests that pin the old numbers must be updated before a push, as with a balance code.
- The Fire Hose's flame width and a few other numbers stay in Game Balance only.
- A picture with an applied edit is used as drawn: the automatic shading that the built-in art gets is already in it.
- Reload has no weapon-specific animation in the game (the arms lower the gun), so the preview shows that.
- BRING IN A PICTURE reads through the browser (half see-through pixels can shift by a shade); EXPORT is exact. Downloads don't work inside the Claude preview.
- Mouse and keyboard only.

## Phase 5 (built): new weapons in the game, integration, and the 22 acceptance tests

### New weapons, added to the game (the owner's decision, Dec 16: "new weapons should be able to be built and added to the game")
- **Build it:** Weapon Editor → NEW WEAPON (or FILE… → MAKE A NEW WEAPON FROM THIS). It starts as a copy of one of the game's weapons. Change its picture, how it is held, its name and its numbers; test it. It lives under My weapons.
- **Add it (developer, PC helper):** FILE… → ADD TO THE GAME. It shows what the weapon will be (its number, which weapon it fires like, its store group, price and blueprint tier), asks for a note, writes it into `src/js/data/weapon-edits.js`, rebuilds, and the game reloads. It is then a real weapon for every player: in the store beside its source, in the blueprints at its tier, in the armory with levels and camos, in Game Balance, in the Weapon Editor's list (marked ADDED).
- **Change it later:** open it like any weapon, APPLY TO THE GAME.
- **Take it out:** FILE… → REMOVE FROM THE GAME, for the newest added weapon only. A copy goes back to My weapons.
- **Its number is for good.** Saves remember guns by number. An added weapon takes the next number and keeps it. That is why only the newest can be removed: removing one in the middle would shift every later weapon in every player's save.
- **How it fires:** like the weapon it was made from (its entry in every per-weapon table starts as a copy: `WP` with its behaviour flags, `AMT`, `MAG`, `RLT`, `FSN`, `RLS`, `MZ`, `FS`, `SHK`, the store group in `SHG`, `CRG`, `ZLWPN`). A weapon that fires in a brand-new way still needs code.
- **Old saves:** a save grows a level and camo row for a new weapon by itself (`wpA`). A save that knows a weapon the game no longer has loads cleanly: that gun's blueprint, levels and place in a saved run are dropped, nothing else changes.
- **Pictures in the store and menus:** those came from the old survivor sheet. A weapon with an exact picture from the editor (an applied edit, or an added weapon) is now shown from that picture everywhere (`wxPic`): store, split-screen store, armory, camo tiles, survivor select.
- **Tests that pin the 19 built-in weapons** now pin `WXBASE` and the old sheet's own frames, so they keep passing when a weapon is added (`headlamp`, `blastbow…`, `crossbow…`, `ken-boss`, `qb-boss`, `workbench-blueprints`).

Limits, said plainly:
- Hank (dual pistols) is not on the character system, so in his hands an added weapon is drawn as the weapon it was made from.
- Perks tied to one built-in gun (for example a survivor's bonus with the SMG) do not carry over to a weapon made from it.
- The store label under the name ("SHOTGUN · CLOSE RANGE") is the source's.
- Tier 0 means every player has it from the start. Tiers 1 to 5 are blueprints; players who already finished that campaign section get it the way they got that tier's other guns.
- After adding or removing a weapon, run the full suite before a push, as after any balance change.

### Integration
- All four tiles are live; every editor goes back to the Workshop; Esc and the back buttons agree; unsaved work is asked about or kept.
- Sprite Editor ↔ Weapon Editor hand-over keeps unsaved work on both sides.
- A saved mid-run checkpoint that holds a removed weapon is cleaned on load (`system/phones-checkpoints-crashlog.js`).

### The 22 acceptance tests (`node tools/acceptance.js`: a real browser, mouse and keyboard, in the brief's order)

| # | Result | What was done |
|---|---|---|
| 1 | Pass | Enter the Workshop from the main menu: the selection screen with four editors |
| 2 | Pass | Select any of the four editors: Map, Prop, Sprite and Weapon each open, and each comes back to the Workshop (ok, ok, ok, ok) |
| 3 | Pass | Open an existing character: Dave, 80 frames, nothing changed |
| 4 | Pass | Select its west-facing running animation: West, frame Walk 3, the preview playing the walk |
| 5 | Pass | Zoom in and remove exactly one pixel from one frame: at 32×, one pixel gone at 5,4, nothing else changed |
| 6 | Pass | See it immediately in the running preview without restarting playback: the preview clock never went back (1.65 → 2.13 → 2.67 s) and the game-drawn walk now differs from the original on that frame (1 px) |
| 7 | Pass | Use the eyedropper to copy an exact existing colour: rgba(106,63,39,255) from pixel 11,20 |
| 8 | Pass | Use that colour to redraw part of the character: three pixels drawn, each exactly that colour |
| 9 | Pass | Select an entirely new custom colour: #12AB9F typed in, a colour the character did not have, drawn exactly |
| 10 | Pass | Undo and redo those adjustments: 5 undos back to the original (0 px changed), 5 redos forward again (4 px) |
| 11 | Pass | Switch between all eight directions: North, North-East, East, South-East, South, South-West, West, North-West |
| 12 | Pass | Save a draft without overwriting the original atlas: the draft is on this device and the game's Dave sheet is byte for byte the same |
| 13 | Pass | Test the modified character in-game: played as Dave with the edited sheet (the new colour was on the sheet in play), then back in the editor with the game's own sheet restored |
| 14 | Pass | Open an existing weapon in the Weapon Editor: the Rifle, nothing changed |
| 15 | Pass | Select a character holding that weapon: Bill holds the Rifle in the preview |
| 16 | Pass | Adjust the weapon's position by one pixel: MOVE IT IN THE HANDS ▲ moved it exactly 1 px up in the game's own drawing (0, -1) |
| 17 | Pass | See the adjustment immediately in the live preview: the preview picture changed at once, and it keeps playing through the next adjustment |
| 18 | Pass | Adjust supported weapon statistics: damage 9, magazine 12, reload 0.8 s in the draft (the game still has 5.75); unsupported mechanics are listed as planned |
| 19 | Pass | Test the weapon against zombies: 3 zombies put down and held still, shot with the draft Rifle (9 a hit, 12 in the magazine): 2 killed, 6.3 health taken off them |
| 20 | Pass | Duplicate an existing weapon and create a new draft weapon: "New Rifle" made from the Rifle (damage 9 kept), changed and saved as its own draft; the game's weapons are untouched |
| 21 | Pass | Restore original assets: RESTORE ORIGINAL put the Rifle (picture, points, numbers) and Dave (4 px) back; the game's own weapons and Dave's sheet are exactly as at the start |
| 22 | Pass | Map Editor, Prop Editor and the game still work: a new map opened in the Map Editor and was saved, Prop Studio opened, and a normal run started, moved and fired with no page error (the full test suite covers the rest) |

Also checked in the same run:
- Pass: Asset compatibility: all 28 characters cut into frames and joined back are the same sheet, and all 19 weapons open and go back as the same picture and points
- Pass: Memory: 12 more open-and-close rounds of both editors left no canvases behind (1 → 1) and the heap went from 77 to 80 MB
- Pass: Speed: one redraw of the 32× canvas takes 1.58 ms and one game-drawn preview frame 0.26 ms (48 frames a second in this headless browser, slowest gap 31 ms)
- Pass: no page errors in the whole run

The developer's steps (APPLY TO THE GAME, RESTORE THE GAME'S ORIGINAL, ADD TO THE GAME, REMOVE FROM THE GAME) need the PC helper and are run end to end, in a scratch copy of the repo, by `node tools/pe-dev-check.js` (40 checks).

### Files (Phase 5)
- `src/js/weapons/weapon-custom.js`: `WXBASE`, `WXNEW`, `wxAdd`, `wxIsNew`, `wxLate`, `wxPic`, `wxPicDraw`.
- `src/js/dev/weapon-publish.js`: `weDevAddAsk`, `weDevAdd`, `weDevRemoveAsk`. `tools/lib/weapon-publish.js`: `add`, `remove`, `baseCount`; endpoints `/api/weapons/add`, `/api/weapons/remove`.
- Small hooks in existing files: `render/camos.js` (`gunOnly`, `paintCam`), `ui/core-ui.js`, `ui/map-and-survivor-select.js` (gun pictures), `chars/zombie-deaths.js` (`wxLate()`), `system/phones-checkpoints-crashlog.js`.
- `tools/acceptance.js` (new), `tools/pe-dev-check.js`, `tests/suites/weapon-editor.js` (120 checks).

