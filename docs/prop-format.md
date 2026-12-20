# Prop file format (`zombdash-prop`, version 1)

A prop made in Prop Studio is one JSON object. The same object is:
- an official prop: `src/props/<id>.json`
- a player's prop: kept on their device (IndexedDB, `kv` key `props`)
- a `.zprop` file
- an entry in a map file's `customProps`

`props/registry.js` reads it (`prVal`). It is read with player rules everywhere except `src/props/`.

```json
{
 "format": "zombdash-prop", "version": 1,
 "id": "coffee_table_low", "name": "Low coffee table", "category": "living", "rev": 1,
 "art": { "w": 46, "h": 26, "pal": ["#00000000", "#7a4a2aff", "..."], "px": "base64…" },
 "outline": true,
 "foot": { "x": -22, "y": -12, "w": 44, "h": 12 },
 "solid": true, "shots": "over", "height": 12,
 "model": "box", "split": 4, "depth": 12,
 "occlude": "behind", "fade": 0.5, "alpha": 1,
 "shadow": { "len": 1 },
 "lights": [ { "x": 0, "y": -30, "r": 90, "color": "#ffe2a8", "strength": 1, "flicker": "flk" } ],
 "author": "…", "source": "…", "license": "…"
}
```

| Key | Meaning |
|---|---|
| `id` | 2–40 characters: `a-z 0-9 _`. A player's prop starts `u_` (Prop Studio makes `u_` + 6 random characters + the name). An official one must not start `u_`, and no id may be a built-in prop's name. |
| `name`, `category` | What the map editor's library shows; `category` is one of its categories (`EDCAT`), otherwise `other`. |
| `rev` | Counts up on every save or publish. A map carrying a newer copy of a prop replaces an older one from another map. |
| `art` | The picture: up to 256×256 pixels. `pal` is up to 256 colours `#rrggbbaa` (index 0 is clear). `px` is base64 of run-length pairs `[count−1, colour index]`, row by row (`prArtFrom` / `prArtPx`). |
| `outline` | Draw the game's dark outline around the picture, as the built-in props have (default `true`). |
| **The anchor** | The prop's map point is the **bottom middle of the picture**: it stands on the bottom edge. Prop Studio's Anchor tool pads the picture to move it. |
| `foot` | The ground box, in pixels from the anchor (`y` is negative: up from the bottom). Collision uses it. With no `foot` nothing blocks. A polygon ground box adds `pts`: `{"x":-10,"y":-12,"w":20,"h":12,"pts":[[-10,-2],[0,-12],[10,-2],[0,0]]}` (3 to 64 whole-pixel points from the anchor, not all in a line). `x, y, w, h` are then the box round the points (the game works them out; older games use that box). In the game it is the map's polygon shape (`{t:'p'}`, `cmShapeBoxes`) and turns with the prop. |
| `solid` | Players and zombies can't walk through the ground box. |
| `shots` | `"block"`: bullets stop. `"over"`: they fly over (a low table). `"through"`: they pass (a chain-link fence, cloth, leaves). `"auto"`: over when it's lower than 20 (`PRBH`, how high bullets fly), else block. Over and through are both collision flag 2, which bullets, enemy shots, sight lines and headlamp beams all pass; the two words keep the meaning. |
| `height` | The 2.5D height (0 = flat). On a 2.5D map the prop stands up this tall, like the built-in furniture (`PVPH`). The shadow is as long as this height. |
| `model` | The 2.5D shape: `"stack"` (its picture stacked up to its height: right for pictures seen from above) or `"box"` (a box with a top and a front, like the built-in furniture: right for pictures seen from the front). |
| `split`, `depth` | For a box: the picture's rows above `split` are its top, the rest its front; `depth` is how far back the box goes. It stands on the ground box (its front at the ground box's front edge; `PVMB` with its 4th value). |
| `occlude` | People and the prop: `"none"` (it's on the ground; people are drawn over it, as with every built-in prop), `"behind"` (it hides people whose feet are behind its ground box: depth sorting on flat maps), `"over"` (it hangs over everyone: tree tops, signs; it stays flat in 2.5D). |
| `fade` | 0.1–0.9: how much of it still shows over the people it covers (default 0.55 behind, 0.35 over). Phase 1's `seeThrough: x` reads as `occlude: "over", fade: x`. |
| `alpha` | 0.1–1: the whole prop's opacity (glass, a ghostly sign). |
| `shadow` | `{ "len": 0.1–3, "dir": 0–359 }`: it casts the characters' kind of shadow (`render/shadows.js`): its silhouette laid on the ground away from the map's light, long at sunrise and sunset, short and straight down under a roof or on a lights-only map. `len` scales it; `dir` (0 = right, 90 = down) fixes its direction. Painted with the map (`prShadow` in `cmPaint`). |
| `lights` | Up to 8 lamps: `x`, `y` from the anchor, `r` reach (8–400), `color`, `strength` (0.1–1.5), `flicker` (`flk` candle, `fire`, `glow`, `blink`, `flare`, `fault`), `beam` (half its width in degrees; left out: all round) and `aim` (0 down, 90 left, 180 up, 270 right). They light up with the map's lighting (`world/kit-lighting.js`). |
| `author`, `source`, `license` | Free text, up to 200 characters. Required in spirit for official props: see `docs/LICENSES.md`. |

### Phase 3: parts, frames, damage, colour variants
| Key | Meaning |
|---|---|
| `parts` | Built from parts (`props/parts.js`, up to 24): `{t, x, y, z, w, d, h, m, c, n, s}`. `t` box, cyl, top, legs, shelf, crate, panel, cushion; `x` across from the middle, `y` how far back, `z` raised; `w` width, `d` its top's rows, `h` its front's rows; `m` material (wood, darkwood, pine, metal, steel, paint, plastic, fabric, leather, stone, concrete, glass, card, rubber, brick); `c` colour; `n` how many (legs, shelves, drawers, hoops, seats); `s` style. Kept so the Studio can change them; `art` is still the picture the game draws (`ppRender` makes it). |
| `frames` | Up to 15 more pictures the same size as `art` (frame 0 is `art`). |
| `anim` | `{ "fps": 1–30, "seq": [frame numbers] }`: it plays those frames (left out: all but the damage looks). Each copy on a map starts at its own point in the loop. |
| `damage` | `{ "hp": 1–2000, "damaged": frame, "broken": frame, "rubble": true, "sound": "wood" \| "clank" \| "hit" }`: bullets break it (a pistol shot is about 10). At half its hp it shows `damaged`; at 0 `broken` (left out: it's gone) and its collision boxes go, unless `rubble`. Bullets always stop at a breakable prop. Each run starts it whole. |
| `variants` | Up to 8 `{ "name", "swaps": [{ "from": "#rrggbb", "to": "#rrggbb" }] }`: the map editor offers them as the prop's colours (`B.pc`); each turns the picture's colours near `from` (and their shades) to `to`'s hue (`prRecolor`). |

A prop with `anim` or `damage` is drawn each moment (`B.dyn`, `B.an`, `world/kit-effects.js`) instead of painted into the map: it stays flat in 2.5D, on the ground with people, and its shadow is drawn with it.

## Prefab files (`zombdash-prefab`)
A prefab (the map editor's Prefabs tab) is `{ n, cat, w, h, items: [{ t, o }], tiles?, d? }` (`editor/prefabs.js`). One that uses props of your own carries them in `customProps`, like a map. A `.zprefab` file is `{ "format": "zombdash-prefab", "version": 1, "prefab": {…} }` (or `"prefabs": [ … ]`). Official prefabs are `src/prefabs/<id>.json` (`id`, `rev` added), loaded into the ready-made set (`CMPFS`); they can't use player props. `edPfVal` checks any prefab.

## Edits of built-in props (`zombdash-prop-override`)
The developer's EDIT OFFICIAL PROP changes one of the code-drawn props. It is stored in `src/props/overrides/<kind>.json`:
```json
{ "format": "zombdash-prop-override", "version": 1, "kind": "couch", "rev": 2, "shots": "over", "solid": true, "foot": {"x": -30, "y": -14, "w": 60, "h": 14} }
```
Only the keys it has change the prop: `art` (a new picture), `foot`, `solid`, `shots`, `height`, `model`/`split`/`depth`, `occlude`/`fade`, `alpha`, `shadow` (`false` removes one), `lights` (`[]` removes the built-in light), `damage` (it becomes breakable: gone or faded rubble when broken), `name`, `category`. Prop Studio writes only what you changed. With no `art`, the built-in drawing stays, colour variants included. Delete the file (REVERT TO BUILT-IN) and the prop is exactly as before (`prUnoverride` puts back its tables: `PVPH`, `PVMB`, `CMLP`).

## Maps carrying props
When a map uses a prop that isn't official, the map file carries a copy in `customProps` (`cmWrite`, `prMapProps`). Opening the map registers those props for whoever opens it (`prRegMap`, max 200, player rules), so a shared map shows its props on any device. A broken entry is skipped; the map still opens. Official maps never carry props.

## Files
- `.zprop`: one prop.
- `.zprops`: `{ "format": "zombdash-props", "version": 1, "props": [ … ] }`, several props.
- `.zpropedit`: one override (developer).

A file from a newer game (a higher `version`) is refused with a message, never half-read.
