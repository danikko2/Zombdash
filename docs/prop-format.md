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
 "seeThrough": 0.35,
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
| `foot` | The ground box, in pixels from the anchor (`y` is negative: up from the bottom). Collision uses it. With no `foot` nothing blocks. |
| `solid` | Players and zombies can't walk through the ground box. |
| `shots` | `"block"`: bullets stop. `"over"`: bullets fly over (a low table; collision flag 2). |
| `height` | The 2.5D height (0 = flat). On a 2.5D map the prop stands up this tall, like the built-in furniture (`PVPH`). |
| `seeThrough` | 0.1–0.9 (or `true` = 0.35). The prop is drawn over people, and fades to this when someone stands behind it: tall plants, signs, canopies (`ov`/`ova`, `world/kit-effects.js`). It then doesn't stack up in 2.5D. |
| `author`, `source`, `license` | Free text, up to 200 characters. Required in spirit for official props: see `docs/LICENSES.md`. |

## Edits of built-in props (`zombdash-prop-override`)
The developer's EDIT OFFICIAL PROP changes one of the code-drawn props. It is stored in `src/props/overrides/<kind>.json`:
```json
{ "format": "zombdash-prop-override", "version": 1, "kind": "couch", "rev": 2, "shots": "over", "solid": true, "foot": {"x": -30, "y": -14, "w": 60, "h": 14} }
```
Only the keys it has change the prop: `art` (a new picture), `foot`, `solid`, `shots`, `height`, `seeThrough`, `name`, `category`. With no `art`, the built-in drawing stays, colour variants included. Delete the file (REVERT TO BUILT-IN) and the prop is exactly as before.

## Maps carrying props
When a map uses a prop that isn't official, the map file carries a copy in `customProps` (`cmWrite`, `prMapProps`). Opening the map registers those props for whoever opens it (`prRegMap`, max 200, player rules), so a shared map shows its props on any device. A broken entry is skipped; the map still opens. Official maps never carry props.

## Files
- `.zprop`: one prop.
- `.zprops`: `{ "format": "zombdash-props", "version": 1, "props": [ … ] }`, several props.
- `.zpropedit`: one override (developer).

A file from a newer game (a higher `version`) is refused with a message, never half-read.
