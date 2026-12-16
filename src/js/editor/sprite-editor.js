//# editor/sprite-editor.js — Sprite Editor (Workshop → SPRITE EDITOR): opens a character's atlas in the shared pixel editor (editor/pixel/). Phase 2: every character opens for pixel editing with the eight-direction compass, the frame timeline and a live preview, and drafts stay on the device. (Phase 3 adds the game-drawn preview with arms and a weapon, onion skin, references, test in game and applying to the game's files.)
// ---------- sprite editor ----------
// An atlas is rows of directions (East, South-East, South, South-West, West, North-West, North, North-East: the order of
// the character's .json, dir[].th) by columns of frames (idle frames first, then the walk). Cell size comes from the
// character's own .json, never assumed: Penny's cells are wider and the Mayor's taller.
const SEDN = ['East', 'South-East', 'South', 'South-West', 'West', 'North-West', 'North', 'North-East'];
function seCols(j) { return (j.idle || 0) + (j.walk || 0) }
// cut an atlas (one pixel buffer) into frames, row by row; and put frames back together into an atlas
function seAtlasCut(px, j) { const cw = j.cell[0], ch = j.cell[1], cols = seCols(j), rows = j.dirs || 8, F = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const b = peBuf(cw, ch); for (let y = 0; y < ch; y++) { const sy = r * ch + y; if (sy >= px.h) break; const o = (sy * px.w + c * cw) * 4, n = Math.max(0, Math.min(cw, px.w - c * cw)) * 4; if (n > 0) b.d.set(px.d.subarray(o, o + n), y * cw * 4) } F.push(b) } return F }
function seAtlasJoin(F, j) { const cw = j.cell[0], ch = j.cell[1], cols = seCols(j), rows = j.dirs || 8, px = peBuf(cw * cols, ch * rows); F.forEach((b, i) => { const r = Math.floor(i / cols), c = i % cols; for (let y = 0; y < ch; y++) px.d.set(b.d.subarray(y * cw * 4, (y + 1) * cw * 4), ((r * ch + y) * px.w + c * cw) * 4) }); return px }
// the character's atlas picture as a pixel buffer (the built-in picture, untouched by colour variants or brightness)
function sePixels(D0) { return new Promise((res, rej) => { const im = new Image(); im.onload = () => { try { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height); res({ w: c.width, h: c.height, d: d.data }) } catch (e) { rej(e) } }; im.onerror = () => rej(new Error('The picture could not be read.')); im.src = D0.src }) }
// the pixel editor's host for a character: frames, the eight directions, labels, the walk at the speed the game plays it
function seHost(id, px) {
  const D0 = CRDEF[id], j = D0.j, cols = seCols(j), idle = j.idle || 0, walk = j.walk || 0, rows = j.dirs || 8, c = CH[D0.ci] || {}, name = c.n || id;
  const frames = seAtlasCut(px, j), strips = []; for (let r = 0; r < rows; r++) strips.push({ n: SEDN[r] || 'Row ' + (r + 1), f: Array.from({ length: cols }, (_, k) => r * cols + k) });
  // the game moves the walk by distance: one cycle every CRCYC px, at 115 px a second times the survivor's speed
  const wfps = walk ? Math.max(2, Math.min(30, walk * 115 * (c.sp || 1) / ((typeof CRCYC == 'object' && CRCYC[D0.ci]) || D0.cycle || 84))) : 8;
  return { id: 'char:' + id, title: name, kind: 'SPRITE EDITOR', backLabel: 'Characters', back: () => wsSoon('sprite'), palName: 'COLOURS IN ' + name.toUpperCase(),
    doc: { w: j.cell[0], h: j.cell[1], frames, strips, label: f => { const k = f % cols; return k < idle ? 'Stand ' + (k + 1) : 'Walk ' + (k - idle + 1) }, meta: { char: id, cols, rows, idle, walk } },
    dirs: rows == 8 ? { E: 0, SE: 1, S: 2, SW: 3, W: 4, NW: 5, N: 6, NE: 7 } : null,
    anims: [{ n: 'Walk', fps: wfps, frames: (D, si) => D.strips[si].f.slice(idle) }, { n: 'Stand', fps: 2, frames: (D, si) => D.strips[si].f.slice(0, idle || 1) }, { n: 'Every frame', fps: 6, frames: (D, si) => D.strips[si].f }] };
}
async function seOpen(id) {
  const D0 = CRDEF[id]; if (!D0) return; sfx('click'); let px; try { px = await sePixels(D0) } catch (e) { return wsSoon('sprite') }
  const E = await peOpen(seHost(id, px)); if (!E) return; E.D.si = 2; E.D.fi = E.D.strips[2] ? E.D.strips[2].f[0] : 0; peUITime(); peUIDir(); peChanged2(1); peTip(E.msg || 'Pick a tool on the left and click the picture. Nothing here changes the game.'); return E;
}
