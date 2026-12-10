# Editing and publishing the official maps

You edit a campaign map in the Map Workshop, test it in the real game, and publish it straight into the game's map files. Claude isn't needed for any of it. Nothing goes to GitHub until you commit and push.

## One-time setup (on your PC)

1. Install **Node.js** (the LTS version from nodejs.org) and **Git** (git-scm.com), if they aren't installed. Both are free.
2. Get a copy of the repo: `git clone https://github.com/danikko2/Zombdash.git`. If you already have one, open a terminal in that folder and run `git pull`.

## Start the developer helper

In a terminal, in the repo folder:

```
git pull
node tools/dev.js --open
```

The game opens at http://localhost:8787. It's built straight from `src/`, so it's always the current version on your disk. Keep the terminal open while you work; Ctrl+C stops the helper.

Only this computer can use the helper, and only the game page it served can ask it to write anything.

## Edit, draft, test, publish

1. **Workshop → Built-in maps → EDIT OFFICIAL** on the map you want. You're editing the map itself, not a copy. The top bar shows *Official map · revision N*.
2. Make your changes with the normal tools. Everything the editor can set is published, including:
   - where props are placed, their size and direction
   - collision shape, blocks walking (Solid), and shots fly over (Shots fly over)
   - height and draw order, lighting, effects and lights
   - spawn points and zones, doors and exits, decorations
3. **SAVE DRAFT** keeps your work on this computer, separate from your own Workshop maps. Your edits are also kept as you go. When you open the map again you can carry on with the draft or start again from the published map.
4. **TEST PLAY** runs the map in the real game: renderer, collision, lighting, zombies and bullets. Esc → *Back to editor* brings you back with nothing lost.
5. **PUBLISH**: write a few words about what you changed, then publish. The helper then:
   - checks the map with the same checks as `node tools/check-map.js`. Errors block publishing, and the map's id and size must stay the same.
   - refuses if the map file changed after your draft began, for example if Claude changed it. *Publish anyway* would undo that change, so only use it when you're sure.
   - backs up the current version
   - writes the new version into `src/maps/<map>.json` and raises its `revision`
   - adds a line to `docs/MAP-CHANGES.md`
   - updates `docs/official-maps.json`
   - rebuilds `index.html`
6. Reload the page and play the campaign: your change is there.

### The hospital roof (a second level)

The roof of Zombville General has its own card in Built-in maps: **Zombville General (roof)**. You reach it in the campaign by the elevator after the hospital's final boss. Edit it, draft it and publish it like any map. It has one extra button:

- **TEST ESCAPE** plays the real campaign ending onto your draft. It starts at the hospital at wave 20 with the boss beaten, then rides the elevator up to your roof, where you run for the helicopter. Esc → *Back to editor* or the end screen brings you back.
- Nothing is saved during the test. Your whole save is put aside and given back, and it writes no checkpoint and no score.
- **TEST PLAY** still plays the roof on its own: quicker for checking layout, collision and lighting.

## Keep it: review, commit, push

Publishing only changes files on your PC. To keep them, in the terminal:

```
git diff --stat              # which files changed
git diff src/maps            # exactly what changed in the map
git add -A
git commit -m "Dave's House: the sofa lets shots over it"
git push
```

Or tell Claude "commit my map changes" and it will review and push them.

Claude reads `docs/MAP-CHANGES.md` and pulls before it touches a map, so pushed changes are never overwritten. Tell Claude when you start editing a map it's also working on, so the two of you don't overlap.

## Undo a publish: VERSIONS

**VERSIONS** in the editor lists the earlier published versions of that map, newest first, with the map's name, revision and date. **RESTORE** publishes the one you pick as a new revision. It's checked, and the version it replaces is backed up first, so a restore can be undone too.

The backups are in `.map-history/<map>/` on your PC, and the last 30 per map are kept. Git doesn't track them, but Git keeps every committed version: `git log -- src/maps/suburb.json`.

## Where things are

| What | Where |
| --- | --- |
| Official map files (the game's maps) | `src/maps/*.json`, listed in `BIMF` in `src/js/world/builtin-maps.js`. Second levels are in `BIMX`: the roof, `hospital-roof.json`, key `x18`. |
| Change log (every publish and restore) | `docs/MAP-CHANGES.md` |
| Map fingerprints (for online checks) | `docs/official-maps.json` |
| Backups | `.map-history/` (your PC only) |
| Drafts | in the browser at http://localhost:8787 (IndexedDB, `odraft:<map>`) |
| The helper, and the publishing code | `tools/dev.js`, `tools/lib/map-publish.js` |
| The developer panel in the game | `src/js/dev/map-publish.js` |

## Players and public builds

- **The website and the artifact:** without the helper there is nothing to publish through. EDIT OFFICIAL doesn't even appear, and players' Workshop maps stay in their own storage with their own ids.
- **A public release (Steam):** `node tools/build.js --public` builds `dist/zombdash-public.html`. It leaves out every module marked `@dev` in `src/js/modules.txt`, which includes all official map publishing. Then run `node tools/release-check.js --strict`. It fails if any developer code is in the build or the game can't run without it.

  > ⚠ Today `--strict` still fails, because the test mode tools (Game Balance, Test Room, Character Lab…) are in public builds. They must be separated before a Steam release.
- **Online play and leaderboards:** a player can always change their own files, so the check belongs on the server. The game's `bimFp(m)` gives the fingerprint of the map it's running. A server should accept only the fingerprints in `docs/official-maps.json`.

## For future tools

Publishing is a library, `tools/lib/map-publish.js`:
- `publish`, `restore` and `history`
- `canonical` (the standard file layout)
- `check`, which runs check-map
- `fingerprints`

A new developer tool (prefabs, Game Balance, survivors) should:
- add an endpoint to `tools/dev.js`
- put its in-game panel in a module marked `@dev`, called from public code only behind `typeof name=='function'`
- add a marker to `tools/release-check.js` for any string of it that must never ship

After hand-editing a map file, run `node tools/map-normalise.js`, so the next publish's diff shows only that publish.
