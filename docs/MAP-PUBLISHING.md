# Editing and publishing the official maps

You edit a campaign map in the Map Workshop, test it in the real game, and publish it straight into the game's map files. Claude isn't needed for any of it. Nothing goes to GitHub until you commit and push.

## One-time setup (on your PC)

1. Install **Node.js** (the LTS version from nodejs.org) and **Git** (git-scm.com), if they aren't installed. Both are free.
2. Get a copy of the repo: `git clone https://github.com/danikko2/Zombdash.git`. If you already have one, open a terminal in that folder and run `git pull`.

## Start the map editor

Double-click **`Zombdash Map Editor.cmd`** in the repo folder. A small window opens (keep it open while you work; close it to stop) and the game opens in your browser at http://localhost:8787. It's built straight from `src/`, so it's always what's on your disk. Double-clicking again while it runs just opens the page.

Only this computer can use it, and only the game page it served can ask it to write anything.

No typing in a terminal is needed for everyday editing: getting the latest, editing, publishing and pushing are all buttons.

## Edit, draft, test, publish

1. **Workshop → OFFICIAL MAPS · DEVELOPER** (the top of the right-hand column) → click the map you want (EDIT OFFICIAL). You're editing the map itself, not a copy. The top bar shows *Official map · revision N*.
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

### Port Mortem (its boss throws the containers about)

The ten blocks of containers round the yard's middle (TURNING AREA) are part of the boss fight: the monster knocks boxes off them, those boxes shut the ring, and at the end it runs through the block in the middle of the east side. Everything else can be changed freely, these blocks a little:

- Leave each of the ten where it is (up to 60 px off is fine) and keep its rows. Colours, and how high the other boxes are stacked, are up to you.
- If one is gone or too far away, the list of problems says so, and in the game George comes on foot like any other survivor boss, without his monster.
- Keep the floor between them clear, and the way from the east wall to the pier: the monster runs there.

### Jones Farm (its boss drives a combine harvester)

At wave 20 Farmer Jones bursts out of the machine bay beside the red barn and hunts everybody over the farm. Everything can be changed, these a little:

- Leave the bay's big doors where they are (the wall `barnw8`; up to 24 px off is fine) and the ground before them clear. If they are gone or too far away, the list of problems says so, and in the game Jones comes on foot like any other survivor boss, without his machine.
- Betsy gets round the pond only while the strip between it and the woods stays about 260 px wide.
- Keep the farmyard before the barn open (from 1500,1130 to 3110,1570): the fight begins when everybody is there.
- She needs ways about 220 px wide. Where she does not fit she stops, takes a place in front of it and rams, so a narrower corner breaks nothing, but too many of them make a dull fight.
- Corn is drawn with three paths: `jnfcorn` (deep, thin, shut), `jnfmown` (a lane) and `jnfclear` (a clearing). Whoever starts or spawns must not stand in shut corn.

## Keep it: PUSH TO GITHUB

Publishing only changes files on your PC. To put them online, click **PUSH TO GITHUB**: it's in the Workshop's developer section, and in the editor's top bar as **PUSH**.

1. It shows every changed file, and how many newer changes GitHub has (Claude or another chat).
2. Write a commit message (what you changed), then **REVIEW AND PUSH…**.
3. It asks once more, saying exactly what will happen. **PUSH TO GITHUB** then does this:
   - commits everything that changed, as you
   - combines it with GitHub's newer changes. Generated files such as `index.html`, the map fingerprints and the change log are remade, not merged.
   - checks the maps, then pushes to `main` (and `blueprints`)
4. If anything goes wrong, nothing is pushed and the commit is undone, so your files are exactly as they were. This covers:
   - GitHub refused the push
   - the same lines were changed on both sides
   - a map is broken
   - you're not on `main`

   The panel says what happened.
5. **GET LATEST** appears when GitHub has newer changes and you have none of your own. It brings your copy up to date, then you reload.

Unpublished editor edits and drafts are not pushed. PUBLISH first.

Claude reads `docs/MAP-CHANGES.md` and pulls before it touches a map, so pushed changes are never overwritten. Tell Claude when you start editing a map it's also working on.

**First time only:** Git must know your name and email. If the panel says so, run these two lines once in any terminal:
```
git config --global user.name "Your Name"
git config --global user.email you@example.com
```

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
| The helper, publishing and pushing | `Zombdash Map Editor.cmd` → `tools/dev.js`, `tools/lib/map-publish.js`, `tools/lib/git-push.js` |
| The developer panels in the game | `src/js/dev/map-publish.js`, `src/js/dev/git-push.js` (`gpOpen`) |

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

A new developer tool (prefabs, Game Balance, survivors) can open the same push panel with `gpOpen({title, warn})`. It should:
- add an endpoint to `tools/dev.js`
- put its in-game panel in a module marked `@dev`, called from public code only behind `typeof name=='function'`
- add a marker to `tools/release-check.js` for any string of it that must never ship

After hand-editing a map file, run `node tools/map-normalise.js`, so the next publish's diff shows only that publish.
