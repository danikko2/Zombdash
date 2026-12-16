# Workshop expansion: Sprite Editor and Weapon Editor

The owner's brief (Dec 16, 2026): turn the Workshop into one toolkit with four editors (Map, Prop, Sprite, Weapon). The two things that matter most are that it is **easy to use** and that it can make **very small adjustments** (one pixel, one frame, one direction). Work is in phases on the branch `workshop-expansion`, with a private test build. Nothing goes to `main` until the owner approves each phase.

## Where things stand

| Phase | What | State |
|---|---|---|
| 1 | Workshop selection screen, four tiles, navigation, unsaved-changes guard | Approved by the owner Dec 16 (on the branch) |
| 2 | Shared pixel-editing framework (canvas, tools, colours, undo, drafts, live preview) | Built on the branch, waiting for approval |
| 3 | Sprite Editor | Not started (every character already opens in the pixel editor) |
| 4 | Weapon Editor | Not started |
| 5 | Integration and QA, the 22 acceptance tests | Not started |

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
