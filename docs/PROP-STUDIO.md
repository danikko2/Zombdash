# Prop Studio: making and publishing props

Workshop → **PROP STUDIO** (next to IMPORT and NEW MAP). The file format is `docs/prop-format.md`.

## For everyone (players and the owner)
1. **Start a prop**
   - **NEW**: a blank prop.
   - **IMPORT PNG**: your picture. Pixel art saved big (each pixel a 2×2 … 8×8 block) is shrunk back to its real pixels. Anything over 256 is shrunk to fit.
   - **Copy a built-in prop**: type in the search box (couch, desk…) and click one. It becomes a copy in My props; the original isn't touched.
   - **OPEN FILE**: a `.zprop` (one prop) or `.zprops` (many) file.
2. **Draw**
   - Pen, Eraser, Pick colour, Fill, Move picture (drag).
   - Size (up to 256×256), TRIM (cut the empty edges), ×2 and ×½.
   - ADD PNG puts another picture on top. UNDO (Ctrl+Z).
3. **Where it stands and what blocks**
   - The prop stands on the **bottom edge** of its picture (the yellow line), at the middle (the yellow arrow). **Anchor**: click a column to make that the middle.
   - **Ground box**: drag the green box on the canvas, type the numbers, or press AUTO GROUND BOX. NONE: nothing blocks.
4. **Settings** (right column)
   - Name and category (where it shows in the map editor's library).
   - **Blocks walking**: players and zombies can't pass the ground box.
   - **Shots fly over it**: for low things (a coffee table). Off: it stops bullets.
   - **2.5D height**: how tall it stands on a 2.5D map (0 = flat).
   - **See-through when someone is behind it**: for tall things (a palm, a sign). It is drawn over people and fades when someone walks behind.
   - **Dark outline**: the outline the built-in props have.
   - **Made by / source** and **Licence**.
   - **In the game** (top right) shows it drawn the game's way, on grass, with its ground box shaded.
5. **TEST**: plays a test arena in the real game: your prop 1×, 4× or 25× (the menu next to TEST), built-in props beside it, a wall with a gap, zombies. Tick **2.5D** to test the 2.5D view. Walk into it, shoot past it, hide behind it. Esc → back to editor, then BACK returns to the Studio with your work as you left it. Nothing in the arena is saved, and no campaign map is touched.
6. **SAVE**: into **My props** on this device. It's in the map editor's library at once, in its category.
7. **Share**
   - **EXPORT**: a `.zprop` file.
   - A map that uses your props carries them, so anyone who opens the map sees them.
8. **Change or remove it**: click it under My props: edit, SAVE (its revision counts up), DUPLICATE, DELETE. Maps that already use a deleted prop keep their own copy.

## For the developer (the owner)
Start the developer editor: double-click `Zombdash Map Editor.cmd` (or `node tools/dev.js --open`). The Studio then shows the developer tools; the website never does.

- **A new official prop**: make it as above, then **PUBLISH AS OFFICIAL**. Give it an id (lowercase, digits, `_`) and a note for the log.
  - It's checked, written to `src/props/<id>.json`, logged in `docs/ASSET-CHANGES.md`, and the game and `docs/ASSETS.md` are rebuilt.
- **Update an official prop**: left column, OFFICIAL PROPS · DEVELOPER → the prop → edit → **PUBLISH**. The old version is backed up in `.map-history/props/<id>/`.
- **Edit a built-in prop** (any of the 600+ code-drawn ones): EDIT A BUILT-IN PROP → search → the prop.
  - Change its settings (ground box, blocks walking, shots over, height, see-through, name, category). Its picture can change too: paint on it.
  - **PUBLISH** writes `src/props/overrides/<kind>.json`. Every map that uses the prop changes.
  - If you only changed settings, the built-in drawing stays (colour variants too).
  - **REVERT TO BUILT-IN** removes the edit (backed up first).
- **Put it online**: **PUSH TO GITHUB** (the same panel as for maps). Nothing reaches GitHub before that.

## Notes for Claude
- Before changing an official prop: pull, read `docs/ASSET-CHANGES.md` and `git log -- src/props/`.
- Sample and generated official props are made by scripts in `tools/gen/props/` (`samples.js`).
- An outside picture needs its source and licence in the prop and a line in `docs/LICENSES.md` before it's published.
- `node tests/run.js props` tests all of this in a scratch copy of the repo.
