# Zombdash: instructions for Claude

Zombdash is the owner's pixel-art, top-down zombie survival game for the browser (later a desktop/Steam build). The whole game ships as one file, `index.html`, built from `src/`. These instructions load in every session. Keep this file short: details belong in `docs/`.

## Where things are
- **Repo:** `danikko2/Zombdash`.
  - `main` is the game. A GitHub action rebuilds `index.html` and GitHub Pages serves it.
  - `blueprints` is an old branch kept in step with main: push the same commit to it.
  - `classic` is "Zombdash Classic", an offline keepsake with its own save. Don't touch it unless asked.
  - `wip-*` branches belong to other work. Leave them alone.
- **Main artifact:** https://claude.ai/artifact/TaVtECV5xr3R3ae4mR8yWC. It is public, so use `shared_live: "public"` and `artifact_title: "Zombdash"`. Publish `index.html` there after every change that alters it. The old Blueprints artifact (5PaKz5kzuMCX27CYmd4AKh) is no longer updated.
- **Playtest Presets doc:** https://claude.ai/artifact/JYgt1pAnPmwPtvmULaGLeK (preset codes, scorecard, tuning guide).
- **Docs, read in this order and only as far as needed:**
  1. `docs/NOTES.md`: current state, open issues, next tasks.
  2. `docs/TOOLS.md`: every reusable tool and system, with how to run it.
  3. `docs/ARCHITECTURE.md`: the code map. Its "Where to change things" table comes first.
  4. `docs/map-format.md`: the map file format.
  5. `docs/LICENSES.md`: asset sources.

  The claude.ai project "Zombie Game" also has notes (`claude/*.md`).
- **Assets:** search with `node tools/catalog.js word`. Don't read `docs/ASSETS.md` whole.

## The owner's standing rules
- Every change goes to GitHub `main` and to the main artifact, except map polish passes (the owner, Dec 21): each goes on a short branch off `main`, published to the test artifact (https://claude.ai/artifact/MF4eQzoLdPgYjgMNi6jgSL, private) for review, and is merged to `main` and published to the main artifact only after the owner OKs that pass.
- Never share the Supabase service_role key. The anon key is public by design.
- Don't do the usage updates.
- Other chats also push to main and publish the artifact. Always fetch and rebase first. If a publish is refused because a newer version is live, check what's new and merge onto it. Never overwrite it.
- Keep replies short and plain. Say what changed and where.
- The studio name in README and package.json stays as it is.
- The owner decides major creative and architectural questions (see "Ask first").

## Saving usage
- Start from NOTES → TOOLS → the ARCHITECTURE table. Don't read whole modules or big JSON maps.
- Source lines can be very long. Search with `grep -n PATTERN file | cut -c1-300`, then read only a line range.
- Use the catalog and existing tools before writing new code. Don't re-analyse systems the docs already describe.
- Run targeted tests first (`node tests/run.js word`). Run the full suite once, before pushing.
- Hand a long, narrow job (a full test run, checking many maps) to an agent in `.claude/agents/` only when it keeps big output out of the main conversation.

## Build, test, publish
- Edit `src/`, never `index.html`. Modules are joined in the order of `src/js/modules.txt` into one global scope. Code that runs at load time must come after what it uses. Build with `node tools/build.js`; `--check` verifies the build. Commit the built `index.html` too.
- **Tests:** `node tests/run.js [words]` runs 116 suites, about 60 min for all on two cores (run it in the background), using the real game in Node with a fake browser.
  - Timing-flaky suites: qb-boss, ken-boss wall bolt, and the `FLAKY` list in `tests/run.js`. Rerun one alone before treating a failure as real.
- **New suites:** use `tools/lib/headless.js` (`runSuite`) and copy `tests/suites/dev-tools.js`. Test code is a template literal: no backticks inside, and double every backslash. Keep test names inside a block so they don't clash with game globals.
- After adding or renaming content (props, kit pieces, guns, survivors, zombies, sounds, prefabs), run `node tools/catalog.js`. The dev-tools suite fails while `docs/ASSETS.md` is stale.
- Map files: `node tools/check-map.js src/maps/<file>.json`. Keep any script that generates a map or content in `tools/gen/`.
- The owner publishes official maps from the Workshop (`docs/MAP-PUBLISHING.md`). Before changing a map: pull, then read `docs/MAP-CHANGES.md` and `git log -- src/maps/<file>`. After hand-editing one: `node tools/map-normalise.js`.
- **Order for publishing:**
  1. Build, then run targeted tests, then the full suite.
  2. `git fetch` and rebase. If `index.html` conflicts, rebuild it; don't merge it by hand.
  3. Push `main` and the same commit to `blueprints`.
  4. Publish `index.html` to the main artifact with `publish_files`. Get `base_version` from `get_artifact` right before publishing.
- **Balance codes** (Options → test mode → GAME BALANCE; "ZDB1-" + base64 JSON of the changed values). When the owner hands one over as the new balance:
  1. Decode it and find each id's table and field with `balInit()` (`BALM[id]`). A key `_t` only names the tab of a tab's code: skip it.
  2. Edit the source tables.
  3. Confirm every `BALD[id]` equals the code's value.
  4. Update the tests that pin old numbers.
- **Protected maps:** polished campaign maps (every built-in map) must keep their look and layout when shared systems change. The `protected-maps` suite fingerprints what each draws. If it fails, find out why. Accept with `node tools/protect-maps.js --accept` only for a change the owner asked for on that map, and name the maps in the commit. A shared change made for one map's polish goes behind a per-map switch (as `PVNEW` in `world/perspective.js`).
- **Saves:** the main save is `localStorage.deadyard`. Never break an old save, an old settings code or an old map file. Map format upgrades go through `CMMIG`.

## Reusability Review (every development task)
**Before:**
1. Is there a tool or system for this already? Check TOOLS.md, the catalog and the ARCHITECTURE table.
2. Can one be extended instead of writing new code?
3. Was something similar done before? Check `git log --grep`, NOTES and the existing maps, bosses and weapons.
4. Will this kind of task come back?
5. Would a tool clearly save future time or usage?

Prefer improving what exists over rebuilding it.

**During:**
- Keep shared code apart from content-specific code.
- Put numbers in tables, Game Balance or options, not inline.
- Leave room for one-off behaviour: unique bosses, maps, weapons and story events must stay possible, and so must manual overrides.
- Stay compatible with saves, split screen, the Map Workshop and old map files.
- Never trade visual quality for automation.

**After:**
1. What could be reused?
2. Register new or changed tools in `docs/TOOLS.md`.
3. Regenerate the catalog.
4. Add a line to `docs/NOTES.md`.
5. Put a reusability line in the report.

Don't build a tool for a one-off. Build it when the work recurs and the time it saves outweighs the cost of keeping it up.

## Ask first (explain, then wait for the owner's OK)
- Major architectural changes. Explain:
  - what changes
  - the files and systems affected
  - compatibility risks (saves, multiplayer, Workshop, Steam)
  - the test plan
  - the reusable benefit

  Work on a branch and don't merge into main until approved.
- Deleting existing functionality. Changing `classic`.
- Publishing new official content made on Claude's own initiative. Work the owner asked for is published as usual.
- Any paid service, subscription or dependency. Tools stay plain Node scripts with no packages, or in-game editors, so they keep working on any Claude plan.
- Any outside asset whose license is unclear. Record every outside asset in `docs/LICENSES.md`.

Keep restore points: commit before risky steps and never force-push `main`.

## Report at the end of a task
Keep it short; a minor task gets 2–3 lines. Include:
- what was done
- files and systems changed
- tools reused or created
- tests run
- known issues
- decisions the owner must make
- next step
- one reusability line
