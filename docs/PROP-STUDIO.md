# Prop Studio: making and publishing props

Workshop → **PROP STUDIO** (next to IMPORT and NEW MAP). The file format is `docs/prop-format.md`.

## For everyone (players and the owner)
1. **Start a prop**
   - **NEW**: a blank prop.
   - **IMPORT PNG**: your picture. Pixel art saved big (each pixel a 2×2 … 8×8 block) is shrunk back to its real pixels. Anything over 256 is shrunk to fit.
   - **Copy a built-in prop**: type in the search box (couch, desk…) and click one. It becomes a copy in My props; the original isn't touched.
   - **OPEN FILE**: a `.zprop` (one prop) or `.zprops` (many) file.
   - **NEW FROM PARTS**: a table, desk, shelves, crate, barrel, cabinet, sofa, locker, planter or bench (or empty), built from parts. The parts are listed on the left: each has a type, material, colour, size (W, D its top, H its front), place (X, Back, Up) and, for some, a count and style. ADD A PART…, ▲ ▼, COPY, ×. With **Ground box and 2.5D follow the parts** ticked, those settings come from the parts. Changing a part draws the picture again from the parts, so paint last.
2. **Draw**
   - Pen, Eraser, Line, Box, Box ■ (filled), Oval, Oval ●, Fill, Swap colour (every pixel of the colour you click becomes yours), Darker, Lighter, Pick.
   - Brush size (1, 2, 3, 5), **Mirror** (paints the other side too), the colour, **Opacity** (see-through paint), and swatches: the picture's own colours first.
   - Move picture (drag), Size (up to 256×256), TRIM, ×2, ×½, FLIP ↔, FLIP ↕, TURN ↻ (every frame).
   - ADD PNG puts another picture on top. UNDO (Ctrl+Z), REDO (Ctrl+Y or Ctrl+Shift+Z).
   - **CONTROLS** (next to REDO, or ? / F1): every key and every tool, in one list. Esc or × closes it.
   - **Frames** (above the picture): ADD FRAME copies the frame you're on, to change; click one to draw on it; DELETE FRAME; **Onion skin** shows the frame before, faintly.
3. **Where it stands and what blocks**
   - The prop stands on the **bottom edge** of its picture (the yellow line), at the middle (the yellow arrow). **Anchor**: click a column to make that the middle.
   - **Ground box**: with the Ground box tool, drag inside the green box to move it, drag its edge or corner to resize it, or drag anywhere else for a new one. Arrow keys move it 1 px (Shift: 4 px). Or type the numbers, or press AUTO GROUND BOX. NONE: nothing blocks. Positions are whole pixels (the picture is pixel art).
   - **Polygon ground box**: **Ground box shape → Polygon** turns the box into its 4 corners (Box turns it back into the box round it). With the Ground box tool, edit its points the map editor's way: click a point to select it, Shift+click for more, drag a box from outside the shape to select several, drag points to move them, double-click an edge to add a point, Alt+click or Delete to remove one (it keeps at least 3), Ctrl+A selects them all, Esc unselects. Drag inside the shape to move it all. Arrow keys move the points selected, or the whole shape when none is (Shift: 4 px). The point selected can be typed in. A warning shows when the points are all in a line (it can't be saved like that). TRIM, ×2, ×½ and FLIP ↔ keep the shape. Undo and redo cover all of it.
4. **Settings** (right column). **In the game** at the top stays in view: the prop drawn the game's way, its shadow and lamps, at **Day**, **Sunset** or **Night**, with a survivor walking by just behind it (untick **someone walks by** to stop them).
   - **Prop**: name and category (where it shows in the map editor's library).
   - **Walking and bullets**: **Blocks walking** (players and zombies can't pass the ground box). **Bullets**: stop at it, fly over it (low things), pass through it (fences, cloth, leaves), or by its height (over if lower than 20). The line under it says what that comes to. Then the ground box.
   - **2.5D**: **Height** (0 = flat). **Shape**: *its picture, stacked up* (pictures seen from above: a crate, a rug) or *a box: a top and a front* (pictures seen from the front: a bookcase, a fridge). For a box, click a row with the **Top/front** tool (the blue line): above it is the top, below it the front. **Depth**: how far back it goes.
   - **People and it**: *they walk over it* (on the ground, like the built-in props), *it hides them when they're behind it* (a bookcase, a tall shelf), *it hangs over them* (tree tops, signs). **How much of it shows over them** and **Opacity** are sliders. **Dark outline**: the outline the built-in props have.
   - **Shadow**: **Casts a shadow** follows the map's light, like the characters' shadows: long at sunrise and sunset, short at midday, straight down under a roof. **Length**, and **Direction** (the map's light, or always the same way).
   - **Lights**: the **Lamp** tool: click the picture to put a lamp there; drag it to move it (arrow keys nudge the lamp selected, Delete removes it; all of it undoes). Each lamp has a colour, **Reach**, **Brightness**, a flicker (steady, candle, fire, soft pulse, blinking, flare, failing bulb) and all round or a beam (aimed down, left, up or right). They light up at sunset and night.
   - **Animation and damage**: *It plays its frames* (speed, and which frames), *Bullets can break it* (strength: about 10 per pistol shot; the look when half broken and when broken, or gone; whether what's left still blocks walking; the sound).
   - **Colour variants**: ADD A COLOUR: a name and a colour change (this colour → that one; its shades follow). SHOW previews it. Map makers then pick these colours for the prop in the map editor.
   - **Source**: made by / source and licence.
5. **TEST**: plays a test arena in the real game: your prop 1×, 4× or 25×, built-in props beside it, a wall with a gap, zombies. Next to TEST: **2.5D** (the 2.5D view) and the time of day (Day, Sunset, Night, Lights only; at night a street lamp stands beside it). Walk into it, shoot past it, hide behind it.
   - Esc → **BACK TO PROP STUDIO** returns straight to the Studio, with your work as you left it.
   - The test uses your unsaved changes, and afterwards the game has your saved prop again. Nothing in the arena is saved, and no campaign map is touched.
6. **SAVE**: into **My props** on this device. It's in the map editor's library at once, in its category.
7. **Share**
   - **EXPORT**: a `.zprop` file.
   - A map that uses your props carries them, so anyone who opens the map sees them.
8. **Change or remove it**: click it under My props: edit, SAVE (its revision counts up), DUPLICATE, DELETE. Maps that already use a deleted prop keep their own copy.

## Prefabs (the map editor's Prefabs tab)
- Select things on a map and **Save selection as prefab…** (as before). A prefab with props of your own carries them, so it works on any device.
- Choose a prefab: **Duplicate** (yours or a ready-made one), **Rename…** (yours), **Export** (a `.zprefab` file), and **Import prefab file…** at the top.

## For the developer (the owner)
Start the developer editor: double-click `Zombdash Map Editor.cmd` (or `node tools/dev.js --open`). The Studio then shows the developer tools; the website never does.

- **A new official prop**: make it as above, then **PUBLISH AS OFFICIAL**. Give it an id (lowercase, digits, `_`) and a note for the log.
  - It's checked, written to `src/props/<id>.json`, logged in `docs/ASSET-CHANGES.md`, and the game and `docs/ASSETS.md` are rebuilt.
- **Update an official prop**: left column, OFFICIAL PROPS · DEVELOPER → the prop → edit → **PUBLISH**. The old version is backed up in `.map-history/props/<id>/`.
- **Edit a built-in prop** (any of the 600+ code-drawn ones): EDIT A BUILT-IN PROP → search → the prop.
  - Change its settings (ground box, walking and bullets, 2.5D height and shape, people and it, opacity, shadow, lamps, name, category). It opens with the game's own values (its 2.5D box, its light). Its picture can change too: paint on it.
  - The edit holds only what you changed, on top of any earlier edit.
  - **PUBLISH** writes `src/props/overrides/<kind>.json`. Every map that uses the prop changes.
  - If you only changed settings, the built-in drawing stays (colour variants too).
  - **REVERT TO BUILT-IN** removes the edit (backed up first).
- **An official prefab**: in the map editor's Prefabs tab, choose your prefab → **Publish as official** (an id and a note). It must use official props only. It goes to `src/prefabs/<id>.json` and everyone's ready-made prefabs.
- **Make a built-in prop breakable**: EDIT A BUILT-IN PROP → *Bullets can break it* → PUBLISH.
- **Put it online**: **PUSH TO GITHUB** (the same panel as for maps). Nothing reaches GitHub before that.

## Notes for Claude
- Before changing an official prop: pull, read `docs/ASSET-CHANGES.md` and `git log -- src/props/`.
- Sample and generated official props are made by scripts in `tools/gen/props/` (`samples.js`).
- An outside picture needs its source and licence in the prop and a line in `docs/LICENSES.md` before it's published.
- `node tests/run.js props` tests all of this in a scratch copy of the repo.
- On a 2.5D map, a prop that stands up is drawn by the 2.5D view, like the built-in furniture: "hides people behind it" is for flat maps (the 2.5D view hides people behind walls).
- Shadows are painted with the map in the game and the arena; the map editor's canvas doesn't show them.
