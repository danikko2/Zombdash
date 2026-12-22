//# editor/editor-keys.js — the map editor's keyboard and mouse bindings, one table each. edKey runs every key from EDKEYS; the
//# mouse code asks EDMOUSE which modifier does what (edMod); the Controls panel (editor/controls.js) and the hints under the map
//# list the same two tables, so what they say is always what the keys and the mouse do. Snapping lives here too: on or off
//# (Shift+S), its size (EDSNAPS, the , and . keys), and Ctrl (⌘) held while dragging snaps the other way for that drag.
// ---------- snapping ----------
const EDSNAPS = [1, 2, 4, 8, 16, 32, 64];   // the snap sizes offered (px; a tile is 32)
const EDDZ = 3;                             // screen px the pointer travels before a press becomes a drag: a click never moves anything
// is snapping on for what happens now? (Ctrl held during a pointer move flips it for that drag)
function edSnapOn() { const E = ED; return !!E && !!E.snap !== !!E.flip }
// collision shapes and their points snap finer than the grid: to the snap size, at most 4 px
function edShapeStep() { return Math.min(ED.step, 4) }
function edSnapTxt() { const E = ED; return E.snap ? 'Snap on · ' + E.step + ' px' : 'Snap off · free (to 0.1 px)' }
function edSnapToggle() { const E = ED; if (!E) return; E.snap ^= 1; edToast(E.snap ? 'Snap on: ' + E.step + ' px' : 'Snap off: free placement'); edTop(); edStatus() }
// the snap size: one of EDSNAPS; kept on this device for the next map
function edSnapSize(v) { const E = ED; if (!E) return; v = +v; if (!EDSNAPS.includes(v)) return; E.step = v; try { localStorage.setItem('zdEdSnap', String(v)) } catch (e) {} edToast('Snap size: ' + v + ' px' + (E.snap ? '' : ' (snap is off: Shift+S)')); edTop(); edStatus() }
function edSnapStep(d) { const E = ED; if (!E) return; const i = EDSNAPS.indexOf(E.step); edSnapSize(EDSNAPS[cl((i < 0 ? 4 : i) + d, 0, EDSNAPS.length - 1)]) }
function edSnapLoad(E) { try { const v = +localStorage.getItem('zdEdSnap'); if (EDSNAPS.includes(v)) E.step = v } catch (e) {} }

// ---------- keys ----------
// A key is written the way the Controls panel shows it: 'Shift+S', 'Ctrl+Z', 'Arrows', 'Delete', '[', 'F1'. Letters and named
// keys need exactly the modifiers written; punctuation ignores Shift (keyboards differ where , . ? + sit), except with Ctrl.
// Ctrl also means ⌘ on a Mac. loose: Shift and Alt don't matter (Delete, Esc…).
const EDKD = { Plus: '+', Minus: '-', Arrows: 'Arrow keys', Esc: 'Esc', Space: 'Space', Delete: 'Delete', Backspace: 'Backspace', Enter: 'Enter' };
function edKeyTxt(spec) { const T = spec.split('+'), k = T.pop(); return T.concat([EDKD[k] || k]).join('+') }
function edKeyIs(spec, e, loose) {
  const T = spec.split('+'), key = T.pop(), M = new Set(T), k = e.key || '', c = !!(e.ctrlKey || e.metaKey), punct = /^(Plus|Minus|[\[\]\/?,.0])$/.test(key) && !M.has('Ctrl');
  if (c != M.has('Ctrl')) return false;
  if (!loose && !punct && !!e.shiftKey != M.has('Shift')) return false;
  if (!loose && !!e.altKey != M.has('Alt')) return false;
  switch (key) {
    case 'Arrows': return k.startsWith('Arrow');
    case 'Plus': return k == '+' || k == '=';
    case 'Minus': return k == '-' || k == '_';
    case 'Esc': return k == 'Escape';
    case 'Space': return k == ' ';
    case '[': return k == '[' || M.has('Ctrl') && k == '{';
    case ']': return k == ']' || M.has('Ctrl') && k == '}';
    default: return key.length == 1 ? k.toLowerCase() == key.toLowerCase() : k == key;
  }
}
const edArrowD = e => { const k = e.key; return [k == 'ArrowLeft' ? -1 : k == 'ArrowRight' ? 1 : 0, k == 'ArrowUp' ? -1 : k == 'ArrowDown' ? 1 : 0] };
// the arrow keys: the points selected, else the collision shape being edited, else the things selected, else the view.
// step: px, or 'snap' for one snap step (the grid for things and path points, the shape step for shapes)
function edArrow(e, step) {
  const E = ED, [dx, dy] = edArrowD(e), ps = edPS(), I = ps ? edPSsel(ps) : [], so = edShapeObj();
  const st = q => step == 'snap' ? (q ? edShapeStep() : E.step) : step;
  if (ps && I.length) { const s = st(ps.k == 'poly'); return edPSNudge(ps, I, dx * s, dy * s) }
  if (so) { const s = st(1); return edShapeNudge(so, dx * s, dy * s) }
  if (E.sel.length) { const s = st(0); return edNudge(dx * s, dy * s) }
  E.cam.x += dx * 80 / E.cam.z; E.cam.y += dy * 80 / E.cam.z; E.need = 1; E.mmNeed = 1;
}
// Esc, one step at a time: the drag in progress (put back), the Controls panel, the points selected, shape editing, the tool, the selection
function edEscStep() {
  const E = ED;
  if (E.drag) { const D_ = E.drag; E.drag = null; if (D_.t == 'move') for (const q of D_.L) Object.assign(q.o, q.b); if (D_.t == 'pt') edRestore(D_.ps.o, D_.B); if (D_.t == 'size') Object.assign(D_.o, D_.b); if (D_.t == 'shmove' || D_.t == 'shsize') D_.o.sh = edClone(D_.B); if (D_.t == 'paint') edStrokeEnd(D_.S); E.flip = 0; E.need = 1; edCursor(); return edUI() }
  if (wkCtlIs('ed')) return wkCtlClose();
  { const ps = edPS(); if (ps && edPSsel(ps).length) return edPSset(ps, []) }
  if (E.she) { E.she = 0; E.need = 1; return edRight() }
  if (E.tool != 'select') return edTool('select');
  if (E.sel.length) edSelect([]);
}
const edNoPd = E => !E.pd;
// id, section, keys, what it does, when (E, typing) it applies, and what it runs. The first that fits runs.
// modal: works while a dialog is open; typing: works while typing in a box; loose: Shift and Alt don't matter; h: short hint
const EDKEYS = [
  { id: 'dlg', sec: 'General', keys: ['Esc'], d: 'Close a dialog (Cancel)', modal: 1, loose: 1, when: () => edModalOn(), run: () => { const b = ED.mb && ED.mb[0]; edModalOff(); if (b && b[0] == 'Cancel') b[2]() } },
  { id: 'save', sec: 'General', keys: ['Ctrl+S'], d: 'Save (works while typing too)', typing: 1, run: e => { if (e.target && e.target.blur && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName || '')) e.target.blur(); edSave() } },
  { id: 'blur', sec: 'General', keys: ['Esc'], d: 'Leave a text box', typing: 1, loose: 1, when: (E, ty) => ty, run: e => { if (e.target && e.target.blur) e.target.blur() } },
  { id: 'help', sec: 'General', keys: ['?', 'F1'], d: 'Show or hide these controls', run: () => wkCtlToggle('ed') },
  { id: 'search', sec: 'General', keys: ['/'], d: 'Search the library on the left', when: E => !!E.root && !!E.root.querySelector('[data-f=qa]'), run: () => { const E = ED; if (!E.pl) { E.pl = 1; edUI() } const q = E.root.querySelector('[data-f=qa]'); if (q) { q.focus(); if (q.select) q.select() } } },
  { id: 'pdend', sec: 'Path tool', keys: ['Enter'], d: 'Finish the path', loose: 1, when: E => !!E.pd, run: () => edPathFinish() },
  { id: 'pdback', sec: 'Path tool', keys: ['Backspace', 'Delete'], d: 'Take the last point back', loose: 1, when: E => !!E.pd, run: () => { const E = ED; E.pd.pts.pop(); if (!E.pd.pts.length) E.pd = null; E.need = 1 } },
  { id: 'pdesc', sec: 'Path tool', keys: ['Esc'], d: 'Throw the path away', loose: 1, when: E => !!E.pd, run: () => { ED.pd = null; ED.need = 1; edToast('Path cancelled') } },
  { id: 'undo', sec: 'General', keys: ['Ctrl+Z'], d: 'Undo', run: () => edUndo() },
  { id: 'redo', sec: 'General', keys: ['Ctrl+Shift+Z', 'Ctrl+Y'], d: 'Redo', run: () => edRedo() },
  { id: 'copy', sec: 'Select & move', keys: ['Ctrl+C'], d: 'Copy', run: () => edCopy() },
  { id: 'cut', sec: 'Select & move', keys: ['Ctrl+X'], d: 'Cut', run: () => edCopy(1) },
  { id: 'paste', sec: 'Select & move', keys: ['Ctrl+V'], d: 'Paste where the mouse is', run: () => edPaste() },
  { id: 'dup', sec: 'Select & move', keys: ['Ctrl+D'], d: 'Duplicate (one snap step along)', run: () => edDup() },
  { id: 'all', sec: 'Select & move', keys: ['Ctrl+A'], d: 'Select everything', run: () => { if (ED.tool != 'select') edTool('select'); edSelAll() } },
  { id: 'fwd', sec: 'Select & move', keys: ['Ctrl+]'], d: 'Draw it one step higher', run: () => edOrder(1) },
  { id: 'bwd', sec: 'Select & move', keys: ['Ctrl+['], d: 'Draw it one step lower', run: () => edOrder(-1) },
  { id: 'front', sec: 'Select & move', keys: ['Ctrl+Shift+]'], d: 'Draw it on top of its layer', run: () => edOrder('front') },
  { id: 'back', sec: 'Select & move', keys: ['Ctrl+Shift+['], d: 'Draw it under everything on its layer', run: () => edOrder('back') },
  { id: 'pan', sec: 'View', keys: ['Space'], d: 'Hold and drag to pan the view', loose: 1, run: () => { const E = ED; E.space = 1; if (E.cv) E.cv.style.cursor = 'grab' } },
  { id: 'esc', sec: 'General', keys: ['Esc'], d: 'Step back: cancel the drag, close this list, unselect points, stop editing a shape, back to Select, unselect', loose: 1, run: () => edEscStep() },
  { id: 'ptdel', sec: 'Points', keys: ['Delete', 'Backspace'], d: 'Remove the points selected', h: 'Delete: remove', loose: 1, when: () => { const ps = edPS(); return !!ps && edPSsel(ps).length > 0 }, run: () => { const ps = edPS(); edPSDel(ps, edPSsel(ps)) } },
  { id: 'del', sec: 'Select & move', keys: ['Delete', 'Backspace'], d: 'Delete what is selected', loose: 1, run: () => edDelete() },
  { id: 'grid', sec: 'View', keys: ['Shift+G'], d: 'Grid on or off', run: () => { ED.grid ^= 1; ED.need = 1; edTop() } },
  { id: 'coll', sec: 'View', keys: ['Shift+C'], d: 'Show what blocks (collision) on or off', run: () => { ED.coll ^= 1; ED.need = 1; edTop() } },
  { id: 'snap', sec: 'Snapping', keys: ['Shift+S'], d: 'Snap on or off', run: () => edSnapToggle() },
  { id: 'snapdn', sec: 'Snapping', keys: [','], d: 'Smaller snap size', run: () => edSnapStep(-1) },
  { id: 'snapup', sec: 'Snapping', keys: ['.'], d: 'Bigger snap size', run: () => edSnapStep(1) },
  { id: 'rot', sec: 'Select & move', keys: ['R'], d: 'Turn 15° (the prop being placed, or what is selected)', run: () => edRotate(15) },
  { id: 'rotb', sec: 'Select & move', keys: ['Shift+R'], d: 'Turn 15° the other way', run: () => edRotate(-15) },
  { id: 'less', sec: 'Paint & place', keys: ['['], d: 'Smaller brush (or smaller decal or effect being placed)', run: () => edSizeKey(-1) },
  { id: 'more', sec: 'Paint & place', keys: [']'], d: 'Bigger brush (or bigger decal or effect being placed)', run: () => edSizeKey(1) },
  { id: 'zin', sec: 'View', keys: ['Plus'], d: 'Zoom in', stop: 0, run: () => edZoom(1.25) },
  { id: 'zout', sec: 'View', keys: ['Minus'], d: 'Zoom out', stop: 0, run: () => edZoom(1 / 1.25) },
  { id: 'fit', sec: 'View', keys: ['0'], d: 'Fit the whole map', stop: 0, run: () => edFit() },
  { id: 'nudge', sec: 'Select & move', keys: ['Arrows'], d: 'Nudge 1 px: points selected, the shape being edited, or what is selected (nothing selected: scroll)', h: 'arrows nudge (Shift: a snap step, Alt: 0.1 px)', run: e => edArrow(e, 1) },
  { id: 'nudges', sec: 'Select & move', keys: ['Shift+Arrows'], d: 'Nudge one snap step', run: e => edArrow(e, 'snap') },
  { id: 'nudgef', sec: 'Select & move', keys: ['Alt+Arrows'], d: 'Nudge 0.1 px (fine)', run: e => edArrow(e, .1) },
  { id: 'layers', sec: 'View', keys: ['L'], d: 'Layers panel on the right (again: Properties)', run: () => { const E = ED; E.rt = E.rt == 'layers' ? 'props' : 'layers'; E.pr = 1; edUI() } },
];
// the tools, one key each, straight from the tool list (EDT in editor/editor.js)
function edToolKeys() { return EDT.map(t => ({ id: 'tool:' + t[0], sec: 'Tools', keys: [t[2]], d: t[1], run: () => { if (t[0] == 'pick') ED.prevT = ED.tool; edTool(t[0]) } })) }
// [ and ]: the size of the decal or effect being placed, else the brush
function edSizeKey(d) { const E = ED; if (E.tool == 'place' && E.asset && (E.asset.t == 'd' || E.asset.t == 'x')) { E.dsc = cl(Math.round((E.dsc + d * .25) * 100) / 100, .25, 4); E.need = 1; return edLeft() } E.brush = cl(E.brush + d, 1, 9); E.need = 1; edLeft() }
// every key binding, in the order they are tried
function edKeyList() { return EDKEYS.concat(edToolKeys()) }
function edKeyFind(e, typing) {
  const E = ED, modal = edModalOn();
  for (const b of edKeyList()) {
    if (modal && !b.modal) continue; if (typing && !b.typing) continue; if (b.when && !b.when(E, typing)) continue;
    if (b.keys.some(s => edKeyIs(s, e, b.loose))) return b;
  }
  return null;
}
function edKey(e) {
  const E = ED; if (!E) return; const tg = e.target && e.target.tagName, typing = tg == 'INPUT' || tg == 'TEXTAREA' || tg == 'SELECT';
  if (e.key == 'Control' || e.key == 'Meta') { if (E.drag && !E.flip) { E.flip = 1; edStatus() } return }
  const b = edKeyFind(e, typing); if (!b) return;
  if (b.stop !== 0 && e.preventDefault) e.preventDefault();
  return b.run(e);
}
function edKeyUp(e) { const E = ED; if (!E) return; if (e.key == ' ') { E.space = 0; if (!E.drag) edCursor() } if ((e.key == 'Control' || e.key == 'Meta') && E.flip) { E.flip = 0; edStatus() } }

// ---------- the mouse ----------
// What the mouse does, for the Controls panel and the hints. mod: the modifier key the editor's mouse code checks for it (edMod),
// so changing it here changes both what happens and what the list says. h: a short hint for the line under the map.
const EDMOUSE = [
  { id: 'click', sec: 'Select & move', keys: 'Click', d: 'Select a thing' },
  { id: 'seladd', sec: 'Select & move', keys: 'Shift+click', d: 'Add a thing to the selection, or take it out', mod: 'shift' },
  { id: 'box', sec: 'Select & move', keys: 'Drag on empty ground', d: 'Select everything inside a box (Shift+drag adds)' },
  { id: 'drag', sec: 'Select & move', keys: 'Drag a thing', d: 'Move it, with the rest of the selection' },
  { id: 'resize', sec: 'Select & move', keys: 'Drag a yellow handle', d: 'Resize a wall, spawn zone, area or special feature' },
  { id: 'flip', sec: 'Snapping', keys: 'Hold Ctrl (⌘) while dragging or clicking', d: 'Snap the other way for that move: free while snap is on, on the snap while it is off', mod: 'ctrl', h: 'hold Ctrl: snap the other way' },
  { id: 'ptclick', sec: 'Points', keys: 'Click a point', d: 'Select it (a path or road graph shows its points when selected; a polygon shape while you edit it)', h: 'click: select' },
  { id: 'ptadd', sec: 'Points', keys: 'Shift+click a point', d: 'Select more points, or take one out', mod: 'shift', h: 'Shift+click: more' },
  { id: 'ptbox', sec: 'Points', keys: 'Drag a box over points', d: 'Select the points inside it (Shift+drag adds)', h: 'drag a box: several' },
  { id: 'ptdrag', sec: 'Points', keys: 'Drag a point', d: 'Move it; the other points selected move with it', h: 'drag: move' },
  { id: 'ptdel', sec: 'Points', keys: 'Alt+click a point', d: 'Remove it', mod: 'alt', h: 'Alt+click: remove' },
  { id: 'ptins', sec: 'Points', keys: 'Double-click a line', d: 'Add a point there (on a road graph it splits the road)', h: 'double-click a line: add' },
  { id: 'shmove', sec: 'Collision shape', keys: 'Drag inside the shape', d: 'Move the whole shape (while editing it: the shape button in Properties)', h: 'drag inside: move it' },
  { id: 'shsize', sec: 'Collision shape', keys: 'Drag a cyan handle', d: 'Resize a box or circle shape (a polygon: drag its points)', h: 'drag a handle: resize' },
  { id: 'pan', sec: 'View', keys: 'Space+drag · right-drag · middle-drag', d: 'Pan the view' },
  { id: 'zoom', sec: 'View', keys: 'Mouse wheel', d: 'Zoom in and out, round the mouse' },
  { id: 'erase', sec: 'Paint & place', keys: 'Right-drag (Paint, Eraser, Box)', d: 'Erase' },
  { id: 'wallcut', sec: 'Paint & place', keys: 'Right-drag or Alt+drag (Walls)', d: 'Cut a gap in walls', mod: 'alt' },
  { id: 'pickov', sec: 'Paint & place', keys: 'Shift+click (Eyedropper)', d: 'Pick the tile\'s overlay instead', mod: 'shift' },
  { id: 'pathpt', sec: 'Path tool', keys: 'Click (Path)', d: 'Add a point; double-click the last point, or click the first point of a closed shape, to finish' },
  { id: 'stop', sec: 'Paint & place', keys: 'Right-click (placing tools)', d: 'Stop placing: back to Select' },
];
// does event e hold the modifier EDMOUSE gives action id? (Ctrl is ⌘ on a Mac)
function edMod(id, e) { const m = (EDMOUSE.find(b => b.id == id) || {}).mod; if (!m || !e) return false; return m == 'ctrl' ? !!(e.ctrlKey || e.metaKey) : !!e[m + 'Key'] }
// the short hints of one section (for the line under the map), from both tables
function edHintsOf(sec, ids) { return EDMOUSE.concat(EDKEYS).filter(b => b.sec == sec && b.h && (!ids || ids.includes(b.id))).map(b => b.h) }
