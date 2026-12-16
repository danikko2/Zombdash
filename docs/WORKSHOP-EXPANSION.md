# Workshop expansion: Sprite Editor and Weapon Editor

The owner's brief (Dec 16, 2026): turn the Workshop into one toolkit with four editors (Map, Prop, Sprite, Weapon). The two things that matter most are that it is **easy to use** and that it can make **very small adjustments** (one pixel, one frame, one direction). Work is in phases on the branch `workshop-expansion`, with a private test build. Nothing goes to `main` until the owner approves each phase.

## Where things stand

| Phase | What | State |
|---|---|---|
| 1 | Workshop selection screen, four tiles, navigation, unsaved-changes guard | Built on the branch, waiting for approval |
| 2 | Shared pixel-editing framework (canvas, tools, colours, undo, drafts, live preview) | Not started |
| 3 | Sprite Editor | Not started |
| 4 | Weapon Editor | Not started |
| 5 | Integration and QA, the 22 acceptance tests | Not started |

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
