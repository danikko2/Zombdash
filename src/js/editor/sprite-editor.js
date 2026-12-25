//# editor/sprite-editor.js — Sprite Editor (Workshop → SPRITE EDITOR): the character library (search, groups, drafts, sprites of your own), and the shared pixel editor's host for a character atlas: the preview drawn by the game's own code (body, arms, any weapon; stand, walk, fire, reload, hit), a reference character with guide lines, test in the game, export, import and copies. Applying to the game's files is the developer tool dev/sprite-publish.js.
// ---------- sprite editor ----------
// An atlas is rows of directions (East, South-East, South, South-West, West, North-West, North, North-East: the order of
// the character's .json, dir[].th) by columns of frames (idle frames first, then the walk). Cell size comes from the
// character's own .json, never assumed: Penny's cells are wider and the Mayor's taller.
const SEDN = ['East', 'South-East', 'South', 'South-West', 'West', 'North-West', 'North', 'North-East'];
function seCols(j) { return (j.idle || 0) + (j.walk || 0) }
// cut an atlas (one pixel buffer) into frames, row by row; and put frames back together into an atlas (into `into` when given)
function seAtlasCut(px, j) { const cw = j.cell[0], ch = j.cell[1], cols = seCols(j), rows = j.dirs || 8, F = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const b = peBuf(cw, ch); for (let y = 0; y < ch; y++) { const sy = r * ch + y; if (sy >= px.h) break; const o = (sy * px.w + c * cw) * 4, n = Math.max(0, Math.min(cw, px.w - c * cw)) * 4; if (n > 0) b.d.set(px.d.subarray(o, o + n), y * cw * 4) } F.push(b) } return F }
function seAtlasJoin(F, j, into) { const cw = j.cell[0], ch = j.cell[1], cols = seCols(j), rows = j.dirs || 8, px = into && into.w == cw * cols && into.h == ch * rows ? into : peBuf(cw * cols, ch * rows); F.forEach((b, i) => { const r = Math.floor(i / cols), c = i % cols; for (let y = 0; y < ch; y++) px.d.set(b.d.subarray(y * cw * 4, (y + 1) * cw * 4), ((r * ch + y) * px.w + c * cw) * 4) }); return px }
// a picture (a character's built-in atlas, or any image address) as a pixel buffer
function sePixels(D0) { const src = typeof D0 == 'string' ? D0 : D0.src; return new Promise((res, rej) => { const im = new Image(); im.onload = () => { try { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height); res({ w: c.width, h: c.height, d: d.data }) } catch (e) { rej(e) } }; im.onerror = () => rej(new Error('The picture could not be read.')); im.src = src }) }

// ----- measuring a frame (for the reference guides) -----
function seBox(b) { let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (b.d[(y * b.w + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y } return x1 < 0 ? null : { x0, y0, x1, y1 } }
// the hip row of a figure seen from the front: going up from the feet, the first row where the two legs have joined into
// one piece. An estimate (62% of the way down when the legs never show apart).
function seHip(b) { const B = seBox(b); if (!B) return 0; let two = 0; for (let y = B.y1; y >= B.y0; y--) { let runs = 0, on = 0; for (let x = B.x0; x <= B.x1; x++) { const o = b.d[(y * b.w + x) * 4 + 3] > 0; if (o && !on) runs++; on = o } if (runs >= 2) two = 1; else if (two && runs == 1) return y } return Math.round(B.y0 + (B.y1 - B.y0) * .62) }

// a character's hip row: halfway from the shoulders to the feet (the .json knows both); a sheet without them is measured
function seHipOf(j, front) { const d = j.dir && (j.dir[2] || j.dir[0]); return d && j.anchor && d.shoulderY != null ? Math.round(d.shoulderY + (j.anchor[1] - d.shoulderY) * .5) : seHip(front) }
// ----- what is being edited: a built-in character, or a sprite of your own -----
// src = {key (the draft's id), name, base (the character whose body rules it uses, or ''), j (cell, idle, walk, dirs, anchor), mine (your sprite's record)}
function seSrcChar(id) { const D0 = CRDEF[id]; return D0 ? { key: 'char:' + id, name: (CH[D0.ci] && CH[D0.ci].n) || id, base: id, j: D0.j } : null }
function seSrcMine(r) { const B = r.base && CRDEF[r.base] && CRDEF[r.base].j.cell[0] == r.w && CRDEF[r.base].j.cell[1] == r.h && seCols(CRDEF[r.base].j) == r.cols && (CRDEF[r.base].j.dirs || 8) == r.rows ? CRDEF[r.base] : null; return { key: 'spr:' + r.id, name: r.name, base: B ? r.base : '', j: B ? B.j : { cell: [r.w, r.h], idle: 0, walk: r.cols, dirs: r.rows, anchor: [Math.floor(r.w / 2), r.h - 2] }, mine: r } }
// the pixel editor's host for it: frames, directions, labels, the preview the game draws, the reference, the buttons
function seHost(src, px) {
  if (typeof src == 'string') src = seSrcChar(src);
  const j = src.j, D0 = src.base ? CRDEF[src.base] : null, cols = seCols(j), idle = j.idle || 0, walk = j.walk || 0, rows = j.dirs || 8, c = (D0 && CH[D0.ci]) || {}, name = src.name;
  const frames = seAtlasCut(px, j), strips = []; for (let r = 0; r < rows; r++) strips.push({ n: rows == 8 ? SEDN[r] : 'Row ' + (r + 1), f: Array.from({ length: cols }, (_, k) => r * cols + k) });
  // the game moves the walk by distance: one cycle every CRCYC px, at 115 px a second times the survivor's speed
  const cyc0 = (D0 && typeof CRCYC == 'object' && CRCYC[D0.ci]) || (D0 && D0.cycle) || 84, wfps = E => walk ? Math.max(2, Math.min(40, walk * 115 * (c.sp || 1) / ((E && E.host.se.cyc) || cyc0))) : 8;
  const stand = (D, si) => D.strips[si].f.slice(0, idle || 1), A = [];
  if (idle) A.push({ n: 'Walk', k: 'walk', fps: wfps, frames: (D, si) => D.strips[si].f.slice(idle) }, { n: 'Stand', k: 'stand', fps: 2, frames: stand });
  if (idle && D0) A.push({ n: 'Fire', k: 'fire', fps: 2, frames: stand }, { n: 'Reload', k: 'reload', fps: 2, frames: stand }, { n: 'Hit', k: 'hit', fps: 2, frames: stand });
  A.push({ n: 'Every frame', k: 'all', fps: 6, frames: (D, si) => D.strips[si].f });
  const se = { src, D0, cols, idle, walk, rows, cyc: cyc0, cyc0, look: D0 ? 'gun' : 'body', gun: D0 ? (c.w || 0) : 0, p: null, atlas: null, av: -1, oatlas: null, pb: { mod: {}, orig: {} }, buf: {}, ref: { id: '', line: 1, ghost: 0, legs: 0, ground: 1, feet: 1, hip: 0, height: 1, centre: 0, a: 60, frames: null, j: null, hipY: 0 } };
  return { se, id: src.key, title: name, kind: 'SPRITE EDITOR' + (src.mine ? ' · YOUR SPRITE' : ''), backLabel: 'Characters', back: () => seLib(), palName: 'COLOURS IN ' + name.toUpperCase(),
    doc: { w: j.cell[0], h: j.cell[1], frames, strips, label: f => { const k = f % cols; return !idle ? 'Frame ' + (k + 1) : k < idle ? 'Stand ' + (k + 1) : 'Walk ' + (k - idle + 1) }, meta: { char: src.base, cols, rows, idle, walk } },
    dirs: rows == 8 ? { E: 0, SE: 1, S: 2, SW: 3, W: 4, NW: 5, N: 6, NE: 7 } : null, anims: A,
    // the frame before / after in the animation: the walk wraps round on itself, and so do the standing frames
    neighbour: (D, fi, dir) => { const k = fi % cols, r0 = fi - k; if (!idle) return r0 + (k + dir + cols) % cols; if (k < idle) return idle > 1 ? r0 + (k + dir + idle) % idle : -1; return r0 + idle + (k - idle + dir + walk) % walk },
    pose: sePose, pvControls: sePvControls, panels: sePanels, overlay: seOverlay, on: seOn, input: seInput,
    buttons: [['TEST IN GAME', 'test', D0 ? 'Play a quiet test area as ' + name + ' with your changes. Nothing there is kept, and the game is not changed' : 'A sprite needs a character to wear it before it can be played', ''], ['FILE…', 'file', 'Export a PNG, bring a PNG in, make a copy of your own' + (typeof seDevFile == 'function' ? ', apply to the game' : ''), '']] };
}
async function seOpen(id) {
  const src = seSrcChar(id); if (!src) return; sfx('click'); let px; try { px = await sePixels(CRDEF[id]) } catch (e) { return seLib('That character\'s picture could not be read.') }
  return seOpenWith(src, px);
}
async function seOpenWith(src, px) {
  const E = await peOpen(seHost(src, px)); if (!E) return; const si = E.D.strips[2] ? 2 : 0; E.D.si = si; E.D.fi = E.D.strips[si].f[0]; peUITime(); peUIDir(); peChanged2(1); peTip(E.msg || 'Pick a tool on the left and click the picture. Nothing here changes the game.'); return E;
}

// ----- the preview, drawn by the game's own character code (chars/rig.js) from the frames as they are being edited -----
function seAtlas(E, which) { const X = E.host.se, j = X.src.j; if (which == 'orig') return X.oatlas || (X.oatlas = seAtlasJoin(E.D.orig, j)); if (X.av !== E.D.ver) { X.atlas = seAtlasJoin(E.D.frames, j, X.atlas); X.av = E.D.ver; X.pb.mod = {} } return X.atlas }
// run f while the character's atlas is swapped for ours; whatever happens, the game's own atlas is put back
function seWithAtlas(D0, atlas, pb, f) { const px = D0.px, b = D0.pb, v = D0.pv; D0.px = atlas; D0.pb = pb; D0.pv = {}; try { return f() } finally { D0.px = px; D0.pb = b; D0.pv = v } }
function sePose(E, t) {
  const X = E.host.se, D0 = X.D0; if (!D0 || X.look == 'body') return null; const D = E.D, A = pePvAnims(E)[Math.min(E.pv.anim, pePvAnims(E).length - 1)], kind = A.k; if (kind == 'all') return null;
  const si = E.pv.lock ? D.si : E.pv.si, p = X.p || (X.p = { ci: D0.ci, v: 0, x: 0, y: 0, a: 0, cur: 0, mv: 0, fk: 0, rl: 0, inv: 0, _cr: { dir: 0, turn: 0, ph: 0, mv: 0, idle: 0, hurt: 0, inv: 0 } }), s = p._cr;
  p.cur = WP[X.gun] ? X.gun : 0; p.ng = X.look == 'arms' ? 1 : 0; p.a = si * Math.PI / 4; s.dir = si; s.turn = 0;
  const sp = 115 * ((CH[D0.ci] || {}).sp || 1), cyc = X.cyc || X.cyc0 || 84, RL = (typeof RLT != 'undefined' && RLT[p.cur]) || 1.5, gap = Math.max(.14, (WP[p.cur] || {}).r || .3);
  s.mv = kind == 'walk' ? 1 : 0; s.ph = ((t * sp / cyc) % 1 + 1) % 1; s.idle = Math.max(0, t); s.hurt = kind == 'hit' && ((t % 1.1) + 1.1) % 1.1 < .18 ? .1 : 0;
  p.fk = kind == 'fire' && ((t % gap) + gap) % gap < .07 ? 1 : 0; p.rl = kind == 'reload' ? Math.max(0, RL - ((t % (RL + .8)) + RL + .8) % (RL + .8)) : 0;
  const P0 = seWithAtlas(D0, seAtlas(E, 'mod'), X.pb.mod, () => crOn(p) ? crSnap(p) : null); if (!P0) return null;
  return { fi: D.strips[si].f[P0.col], key: P0.key + '|' + X.look + '|' + si, w: CRB, h: CRB, paint: which => { const b = X.buf[which] || (X.buf[which] = pxNew(CRB, CRB)); return seWithAtlas(D0, seAtlas(E, which), X.pb[which], () => crPaint(b, P0)) } };
}
function sePvControls(E) {
  const X = E.host.se; if (!X.D0) return '<small class=pehn style="margin-top:8px">This sprite is not worn by a character, so the preview plays its frames as they are.</small>';
  return `<div class=peseg>${[['body', 'Body only', 'Just the frames of the picture'], ['arms', 'With arms', 'The body with the arms the game draws'], ['gun', 'With weapon', 'As in the game: arms and a weapon']].map(([k, n, tip]) => `<button data-a="host:look" data-k=${k} class="${X.look == k ? 'on' : ''}" title="${tip}">${n}</button>`).join('')}</div>
${X.look == 'gun' ? `<div class=pehr><label>Weapon</label><select data-i="host:gun" title="Which weapon the preview holds">${WP.map((w, i) => arsEd(i) ? `<option value=${i}${X.gun == i ? ' selected' : ''}>${peEsc(w.n)}</option>` : '').join('')}</select></div>` : ''}
${X.look == 'gun' ? `<button class=pelk data-a="host:weapon" style="margin:6px 0 0" title="Open this weapon in the Weapon Editor. Your work here is kept and comes back when you return">Open the ${peEsc(WP[X.gun].n)} in the Weapon Editor</button>` : ''}
<details class=pead2${X.advT ? ' open' : ''}><summary data-a="host:advt">Walk timing</summary><div class=pesr><label title="How far the character walks during one full step cycle. A bigger number makes the legs move slower">Leg speed</label><input type=range min=30 max=140 step=1 value=${X.cyc} data-i="host:cyc"><input type=number min=30 max=140 step=1 value=${X.cyc} data-i="host:cycn"></div><small class=pehn>The game uses <b>${X.cyc0}</b> for ${peEsc(X.src.name)}. Try another number here and in TEST IN GAME. To keep it, set the same number in Game Balance → Walk.</small></details>`;
}

// ----- the reference character: its same frame shown faintly over yours, with guide lines taken from it -----
const SEREF = [['line', 'Outline', 'The outline of its same frame, drawn over yours'], ['ghost', 'Ghost', 'Its same frame, faintly behind yours (it shows where it sticks out)'], ['legs', 'Legs only', 'Show only its legs, to compare the step'], ['ground', 'Ground line', 'Where its feet stand'], ['feet', 'Foot marks', 'Under each part of its feet: bright where it touches the ground'], ['hip', 'Hip line', 'About where its legs join (estimated)'], ['height', 'Height line', 'The top of its head when standing'], ['centre', 'Centre line', 'The middle of its body']];
function sePanels(E) {
  const X = E.host.se, R = X.ref, L = wsChars().filter(c => c.id != X.src.base || X.src.mine);
  let info = ''; if (R.id && R.frames) { const D = E.D, mine = seBox(D.frames[D.strips[D.si].f[0]]), his = seBox(seRefFrame(E, D.strips[D.si].f[0])); if (mine && his) { const a = mine.y1 - mine.y0 + 1, b = his.y1 - his.y0 + 1; info = `Standing, ${peEsc(X.src.name)} is <b>${a}</b> px tall and ${peEsc(seRefName(R.id))} is <b>${b}</b>${a == b ? ' (the same)' : ': ' + peEsc(seRefName(R.id)) + ' is ' + Math.abs(a - b) + ' ' + (b > a ? 'taller' : 'shorter')}.` } }
  return `<section><span class=pek>REFERENCE CHARACTER</span><div class=pehr><label title="A character whose movement you trust. Its frames are only shown; yours are never changed to match">Compare with</label><select data-i="host:ref">${`<option value="">None</option>` + L.map(c => `<option value="${c.id}"${R.id == c.id ? ' selected' : ''}>${peEsc(c.n)}</option>`).join('')}</select></div>
${R.id ? `<div class=pebt style="margin-top:8px">${SEREF.map(([k, n, tip]) => `<button data-a="host:refg" data-k=${k} class="${R[k] ? 'on' : ''}" title="${tip}">${n}</button>`).join('')}</div><div class=pehr><label>Strength</label><input type=range min=10 max=90 step=5 value=${R.a} data-i="host:refa"></div><small class=pehn style="margin-top:6px">${info} These are guides to look at: nothing is changed for you.</small>` : '<small class=pehn style="margin-top:6px">Pick a character that moves well to see its frame and its ground, foot, hip and height lines over yours.</small>'}</section>`;
}
const seRefName = id => { const D0 = CRDEF[id]; return (D0 && CH[D0.ci] && CH[D0.ci].n) || id };
async function seRefLoad(E, id) {
  const R = E.host.se.ref; R.id = id; R.frames = null; R.cache = {}; peUIHost(); peRedraw(); if (!id || !CRDEF[id]) return;
  try { const px = await sePixels(CRDEF[id]), j = CRDEF[id].j; if (PED !== E || R.id != id) return; R.j = j; R.frames = seAtlasCut(px, j); R.cols = seCols(j); R.hipY = seHipOf(j, R.frames[2 * R.cols] || R.frames[0]) } catch (e) { R.id = '' } peUIHost(); peRedraw();
}
// the reference's frame that matches frame f of ours (same direction, same step), or null
function seRefFrame(E, f) { const X = E.host.se, R = X.ref; if (!R.frames) return null; const k = f % X.cols, r = Math.floor(f / X.cols); return R.frames[r * R.cols + Math.min(k, R.cols - 1)] || null }
// the reference's frame cut down to its legs when "Legs only" is on
function seRefShown(E, b) { const R = E.host.se.ref; if (!R.legs) return b; const key = 'l' + E.D.fi; if (!R.cache[key]) { const t = peCopy(b); t.d.fill(0, 0, Math.max(0, Math.min(b.h, R.hipY)) * b.w * 4); R.cache = { [key]: t } } return R.cache[key] }
// the outline of a figure as pixel-edge segments [x0, y0, x1, y1]
function seEdges(b) { const on = (x, y) => x >= 0 && y >= 0 && x < b.w && y < b.h && b.d[(y * b.w + x) * 4 + 3] > 0, L = []; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { if (!on(x, y)) continue; if (!on(x, y - 1)) L.push([x, y, x + 1, y]); if (!on(x, y + 1)) L.push([x, y + 1, x + 1, y + 1]); if (!on(x - 1, y)) L.push([x, y, x, y + 1]); if (!on(x + 1, y)) L.push([x + 1, y, x + 1, y + 1]) } return L }
// called twice by the canvas: under the picture (the ghost) and over it (the outline and the guide lines)
function seOverlay(g, o) {
  const E = o.E, X = E.host.se, R = X.ref; if (!R.id || !R.frames) return; const D = E.D, b0 = seRefFrame(E, D.fi); if (!b0) return; const b = seRefShown(E, b0);
  const c = o.c, d = o.d, J = X.src.j, rj = R.j, dx = (J.anchor ? J.anchor[0] : D.w / 2) - rj.anchor[0], dy = (J.anchor ? J.anchor[1] : D.h - 2) - rj.anchor[1], a = R.a / 100, row = Math.floor(D.fi / X.cols), col = '#6FD3FF';
  g.save(); g.beginPath(); g.rect(o.ox, o.oy, o.W, o.H); g.clip();
  if (o.under) { if (R.ghost) { g.globalAlpha = a; g.drawImage(peFrameCanvas(E, b, 'rc'), o.ox + dx * c, o.oy + dy * c, b.w * c, b.h * c) } g.restore(); return }
  g.lineWidth = Math.max(1, Math.round(d)); g.strokeStyle = col; g.fillStyle = col; g.font = `600 ${Math.round(11 * d)}px Barlow,system-ui,sans-serif`; g.textAlign = 'left';
  if (R.line) { const p = new Path2D(); for (const [x0, y0, x1, y1] of seEdges(b)) { p.moveTo(o.ox + (x0 + dx) * c + .5, o.oy + (y0 + dy) * c + .5); p.lineTo(o.ox + (x1 + dx) * c + .5, o.oy + (y1 + dy) * c + .5) } g.globalAlpha = Math.min(1, a + .25); g.lineWidth = Math.max(1, Math.round(1.5 * d)); g.strokeStyle = '#0A0E0C'; g.stroke(p); g.lineWidth = Math.max(1, Math.round(d)); g.strokeStyle = col; g.stroke(p); g.globalAlpha = 1 }
  const st0 = seRefFrame(E, row * X.cols), sb = st0 && seBox(st0), fb = seBox(b0);
  const hline = (y, lab, dash) => { const Y = Math.round(o.oy + (y + dy) * c) + .5; g.setLineDash(dash ? [6 * d, 4 * d] : []); g.globalAlpha = .9; g.beginPath(); g.moveTo(o.ox, Y); g.lineTo(o.ox + o.W, Y); g.stroke(); g.setLineDash([]); g.fillText(lab, o.ox + 4 * d, Y - 3 * d); g.globalAlpha = 1 };
  if (sb && R.ground) hline(sb.y1 + 1, 'ground');
  if (sb && R.height) hline(sb.y0, 'top of ' + seRefName(R.id), 1);
  if (R.hip && R.hipY) hline(R.hipY, 'hip (about)', 1);
  if (R.centre && rj.dir && rj.dir[row]) { const Xc = Math.round(o.ox + (rj.dir[row].cx + .5 + dx) * c) + .5; g.setLineDash([6 * d, 4 * d]); g.globalAlpha = .8; g.beginPath(); g.moveTo(Xc, o.oy); g.lineTo(Xc, o.oy + o.H); g.stroke(); g.setLineDash([]); g.globalAlpha = 1 }
  // foot marks: under every column of its legs, a mark at the lowest pixel; bright where that pixel stands on the ground
  if (R.feet && fb && sb) { const t = Math.max(2, Math.round(c / 5)); for (let x = fb.x0; x <= fb.x1; x++) { let y = -1; for (let yy = fb.y1; yy >= Math.max(R.hipY, fb.y0); yy--) if (b0.d[(yy * b0.w + x) * 4 + 3]) { y = yy; break } if (y < 0) continue; const touch = y >= sb.y1; g.globalAlpha = touch ? 1 : .45; g.fillStyle = touch ? '#FFCF40' : col; g.fillRect(o.ox + (x + dx) * c, o.oy + (y + 1 + dy) * c, c, t) } g.globalAlpha = 1 }
  g.restore();
}

// ----- buttons and fields the host adds -----
function seOn(a, el, ev) {
  const E = PED, X = E.host.se;
  if (a == 'look') { X.look = el.dataset.k; E.pv.sig = ''; peUIPrev(); return }
  if (a == 'advt') { X.advT = !X.advT; return }
  if (a == 'weapon') return seToWeapon();
  if (a == 'refg') { const k = el.dataset.k; X.ref[k] = X.ref[k] ? 0 : 1; X.ref.cache = {}; peUIHost(); peRedraw(); return }
  if (a == 'test') return seTest();
  if (a == 'file') return seFile();
  if (a == 'export') { peAnswer(0); return seExport() }
  if (a == 'import') { peAnswer(0); return sePick(f => seImport(f)) }
  if (a == 'dup') { peAnswer(0); return seDup() }
  if (a.startsWith('dev') && typeof seDevOn == 'function') { peAnswer(0); return seDevOn(a, E) }
}
function seInput(k, v, fin) {
  const E = PED, X = E.host.se;
  if (k == 'gun') { X.gun = +v || 0; E.pv.sig = ''; peUIPrev(); return }
  if (k == 'cyc' || k == 'cycn') { if (!isFinite(+v) || v === '') return; X.cyc = Math.max(30, Math.min(140, Math.round(+v))); const o = E.root.querySelector('[data-i="host:' + (k == 'cyc' ? 'cycn' : 'cyc') + '"]'); if (o && o !== document.activeElement) o.value = X.cyc; return }
  if (k == 'ref') { seRefLoad(E, v); return }
  if (k == 'refa') { X.ref.a = Math.max(10, Math.min(90, +v || 45)); peRedraw(); return }
}
// FILE…: what can be done with the whole picture, each with a line saying what it does
function seFile() {
  const E = PED, X = E.host.se, n = peChanged(E.D, E.D.frames.map((_, i) => i)), j = X.src.j, W = j.cell[0] * X.cols, H = j.cell[1] * X.rows;
  const row = (a, t, d, cls) => `<button class="pefb ${cls || ''}" data-a="host:${a}"><b>${t}</b><small>${d}</small></button>`;
  peAsk('File', `<div class=pefl>${row('export', 'EXPORT A PNG', 'Save the whole sheet as it looks now (' + W + ' × ' + H + ' px), to keep or to open in another program.')}${row('import', 'BRING IN A PNG', 'Replace every frame with a sheet of the same size (' + W + ' × ' + H + ' px). Undo brings yours back.')}${row('dup', 'MAKE A COPY OF MY OWN', 'Keep this as a separate sprite under My sprites, to change freely. ' + (X.D0 ? 'It can still be tested on ' + peEsc(seRefName(X.src.base)) + '.' : ''))}${typeof seDevFile == 'function' ? seDevFile(E, n) : ''}</div>
<p class=pesm>${typeof seDevFile == 'function' && typeof mpOn == 'function' && mpOn() ? '' : 'Drafts, tests and exports never change the game itself. Putting a change into the game for everyone is a developer step.'}</p>`, [['CLOSE', '']]);
}

// ----- test in the game: the quiet test area, played as this character with the draft on -----
let SETEST = null;
function seTest() {
  const E = PED, X = E.host.se, D0 = X.D0; if (!D0) { peTip('This sprite is not worn by a character, so it can\'t be played. Make it from a copy of a character to test it.'); return } if (SETEST) return;
  if (typeof trStart != 'function') { peTip('The test area is not in this build.'); return }
  const atlas = peCopy(seAtlasJoin(E.D.frames, X.src.j));
  SETEST = { E, D0, px: D0.px, pb: D0.pb, pv: D0.pv, cyc: typeof CRCYC == 'object' ? CRCYC[D0.ci] : undefined }; D0.px = atlas; D0.pb = {}; D0.pv = {}; if (typeof CRCYC == 'object' && X.cyc) CRCYC[D0.ci] = X.cyc;
  E.away = 1; E.root.style.display = 'none'; try { peRecWrite(E.D) } catch (e) {}
  trStart({ ws: 1, ci: D0.ci, gun: X.gun, title: X.src.name + ' with your changes', back: seTestBack, fail: m => { seTestBack(); peTip(m) } });
  if (!TRX) seTestBack();
}
function seTestBack() {
  const T = SETEST; if (!T) return; SETEST = null; const D0 = T.D0; D0.px = T.px; D0.pb = T.pb; D0.pv = T.pv; if (typeof CRCYC == 'object') { if (T.cyc === undefined) delete CRCYC[D0.ci]; else CRCYC[D0.ci] = T.cyc }
  try { for (const k in CRST) if (CRST[k].ci == D0.ci && CRST[k]._crc) CRST[k]._crc.key = '' } catch (e) {}
  const E = T.E; if (PED !== E) return; E.away = 0; E.root.style.display = ''; mode = 'menu'; peFocus(); peResize(); peTip('Back from the test. Your changes are still a draft here; the game is unchanged.');
}

// open the weapon of the preview in the Weapon Editor (unsaved work here is kept as a recovery copy and comes back by itself)
async function seToWeapon() { const E = PED, i = E.host.se.gun; if (typeof weOpen != 'function') return; if (E.D.fl) peDrop(E.D); if (peDirty(E.D)) { PEKEEP.add(E.D.id); await peRecWrite(E.D) } peClose(); return weOpen(i) }
// ----- export, import, copies -----
// an exact PNG of a pixel buffer (no canvas in between, so every colour and opacity is saved as it is)
const SECRC = (() => { const T = new Int32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; T[n] = c } return T })();
function seCrc(u) { let c = -1; for (let i = 0; i < u.length; i++) c = SECRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0 }
async function sePng(px) {
  const { w, h, d } = px, st = w * 4, raw = new Uint8Array((st + 1) * h); for (let y = 0; y < h; y++) raw.set(d.subarray(y * st, (y + 1) * st), y * (st + 1) + 1);
  let z = null; try { if (typeof CompressionStream == 'function') z = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer()) } catch (e) { z = null }
  if (!z) { // no compression available: zlib "stored" blocks
    const nb = Math.ceil(raw.length / 65535) || 1; z = new Uint8Array(2 + raw.length + nb * 5 + 4); let o = 0; z[o++] = 0x78; z[o++] = 1;
    for (let i = 0; i < nb; i++) { const a = i * 65535, n = Math.min(65535, raw.length - a); z[o++] = i == nb - 1 ? 1 : 0; z[o++] = n & 255; z[o++] = n >> 8; z[o++] = ~n & 255; z[o++] = (~n >> 8) & 255; z.set(raw.subarray(a, a + n), o); o += n }
    let s1 = 1, s2 = 0; for (let i = 0; i < raw.length; i++) { s1 = (s1 + raw[i]) % 65521; s2 = (s2 + s1) % 65521 } z[o++] = s2 >> 8; z[o++] = s2 & 255; z[o++] = s1 >> 8; z[o++] = s1 & 255;
  }
  const chunk = (t, data) => { const o = new Uint8Array(12 + data.length), v = new DataView(o.buffer); v.setUint32(0, data.length); for (let i = 0; i < 4; i++) o[4 + i] = t.charCodeAt(i); o.set(data, 8); v.setUint32(8 + data.length, seCrc(o.subarray(4, 8 + data.length))); return o };
  const hd = new Uint8Array(13), hv = new DataView(hd.buffer); hv.setUint32(0, w); hv.setUint32(4, h); hd[8] = 8; hd[9] = 6;
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', z), chunk('IEND', new Uint8Array(0))], out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length } return out;
}
const seFileName = n => (String(n || 'sprite').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') || 'sprite').toLowerCase();
async function seExport() {
  const E = PED, X = E.host.se; if (E.D.fl) { peDrop(E.D); peChanged2(1) } let png; try { png = await sePng(seAtlasJoin(E.D.frames, X.src.j)) } catch (e) { return peTip('The PNG could not be made: ' + (e && e.message || e)) }
  const fn = seFileName(X.src.name) + '-atlas.png';
  try { const u = URL.createObjectURL(new Blob([png], { type: 'image/png' })), a = document.createElement('a'); a.href = u; a.download = fn; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); peTip('Exported ' + fn + ' to your downloads. (A preview inside Claude can\'t download: use the game\'s own page.)') } catch (e) { peTip('The download could not start here.') }
}
function sePick(f) { let i; try { i = document.createElement('input'); i.type = 'file'; i.accept = 'image/png,image/*'; i.onchange = () => { const x = i.files && i.files[0]; if (x) f(x) }; i.click() } catch (e) {} }
async function seFilePixels(file) { if (file.size > 20e6) throw new Error('That file is too big to be a sprite sheet.'); const u = URL.createObjectURL(file); try { return await sePixels(u) } finally { setTimeout(() => URL.revokeObjectURL(u), 4000) } }
// bring a sheet in over every frame (it must be the same size); one undo step
async function seImport(file) {
  const E = PED, X = E.host.se, j = X.src.j, W = j.cell[0] * X.cols, H = j.cell[1] * X.rows; let px; try { px = await seFilePixels(file) } catch (e) { return peTip(String(e && e.message || 'That picture could not be read.')) } if (PED !== E) return;
  if (px.w != W || px.h != H) return peAsk('That picture is a different size', `<p><b>${peEsc(String(file.name || 'It').slice(0, 60))}</b> is ${px.w} × ${px.h} px. ${peEsc(X.src.name)}'s sheet is <b>${W} × ${H}</b> px: ${X.cols} frames across and ${X.rows} down, each ${j.cell[0]} × ${j.cell[1]}.</p><p class=pesm>To use a sheet of another size, go back to the character list and choose NEW FROM A PNG.</p>`, [['OK', 'go']]);
  if (E.D.fl) peDrop(E.D); const F = seAtlasCut(px, j), all = F.map((_, i) => i); peEdit(E.D, 'Bring in a PNG', all, () => F.forEach((b, i) => E.D.frames[i].d.set(b.d))); peUITime(); peChanged2(1); peTip('Brought in ' + String(file.name || 'the picture').slice(0, 40) + ' over every frame. Undo brings yours back.');
}

// ----- sprites of your own (copies of characters, sheets brought in): kept on the device -----
let SEMINE = [], SEMOK = 0;
async function seMineLoad() { if (SEMOK) return SEMINE; try { const r = await msGet('kv', 'semine'); SEMINE = r && Array.isArray(r.list) ? r.list.filter(x => x && typeof x.id == 'string' && x.w > 0 && x.h > 0 && x.cols > 0 && x.rows > 0) : [] } catch (e) { SEMINE = [] } SEMOK = 1; return SEMINE }
async function seMinePut(rec, px) { await seMineLoad(); SEMINE = SEMINE.filter(x => x.id != rec.id).concat([rec]); await msWrite([['put', 'kv', { k: 'semine', list: SEMINE }], ['put', 'kv', { k: 'sespr:' + rec.id, w: px.w, h: px.h, d: peB64(px.d) }]]); return rec }
async function seMineDel(id) { await seMineLoad(); SEMINE = SEMINE.filter(x => x.id != id); await msWrite([['put', 'kv', { k: 'semine', list: SEMINE }], ['del', 'kv', 'sespr:' + id]]); await peDraftClear('spr:' + id) }
async function seMinePx(id) { const r = await msGet('kv', 'sespr:' + id); if (!r || !r.d) return null; const d = peUnB64(r.d); return d.length == r.w * r.h * 4 ? { w: r.w, h: r.h, d } : null }
const seUid = () => 's' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
// MAKE A COPY OF MY OWN: the sheet as it looks now becomes a sprite of yours
async function seDup() {
  const E = PED, X = E.host.se, j = X.src.j; if (E.D.fl) { peDrop(E.D); peChanged2(1) } await seMineLoad();
  let n = 'Copy of ' + X.src.name, k = 2; while (SEMINE.some(x => x.name == n)) n = 'Copy of ' + X.src.name + ' ' + k++;
  const rec = { id: seUid(), name: n.slice(0, 40), base: X.src.base || '', w: j.cell[0], h: j.cell[1], cols: X.cols, rows: X.rows, t: Date.now() };
  try { await seMinePut(rec, seAtlasJoin(E.D.frames, j)) } catch (e) { return peTip('The copy could not be saved: ' + (e && e.message || e)) } peTip('Saved as “' + rec.name + '”. It is under My sprites in the character list.');
}
async function seOpenMine(id) { await seMineLoad(); const r = SEMINE.find(x => x.id == id); if (!r) return seLib('That sprite is no longer on this device.'); sfx('click'); let px = null; try { px = await seMinePx(id) } catch (e) {} if (!px || px.w != r.w * r.cols || px.h != r.h * r.rows) return seLib('That sprite\'s picture could not be read.'); return seOpenWith(seSrcMine(r), px) }
// NEW FROM A PNG: any sheet, cut into the columns and rows you say
let SENEW = null;
async function seNewPick(file) { let px; try { px = await seFilePixels(file) } catch (e) { return seLib(edEsc(String(e && e.message || 'That picture could not be read.'))) } SENEW = { px, name: String(file.name || 'My sprite').replace(/\.[a-z0-9]+$/i, '').slice(0, 40) || 'My sprite', cols: 10, rows: 8 }; seNewDraw() }
function seNewFit(N) { const w = N.px.w / N.cols, h = N.px.h / N.rows; return Number.isInteger(w) && Number.isInteger(h) && w >= 1 && h >= 1 && w <= 256 && h <= 256 ? [w, h] : null }
function seNewBases(N) { const f = seNewFit(N); return f ? wsChars().filter(c => c.D.j.cell[0] == f[0] && c.D.j.cell[1] == f[1] && seCols(c.D.j) == N.cols && (c.D.j.dirs || 8) == N.rows) : [] }
function seNewDraw() {
  const N = SENEW; if (!N) return seLib(); const f = seNewFit(N), B = seNewBases(N); if (!B.some(c => c.id == N.base)) N.base = B.length ? B[0].id : '';
  show(wmUnder(seLibPage()) + wmWrap(`<b class=wmt>NEW SPRITE FROM A PNG</b><p class=wmp>The picture is <b>${N.px.w} × ${N.px.h}</b> px. Say how many frames it has across and down.</p>
<label class=wnf><span class=cwk>NAME</span><span class=wnin><input id=senn maxlength=40 value="${edEsc(N.name)}" autocomplete=off oninput="SENEW.name=this.value"></span></label>
<div class=sennr><label class=wnf><span class=cwk>FRAMES ACROSS</span><span class=wnin><input type=number min=1 max=64 value=${N.cols} oninput="SENEW.cols=Math.max(1,Math.min(64,+this.value|0));seNewNote()"></span></label><label class=wnf><span class=cwk>ROWS DOWN</span><span class=wnin><input type=number min=1 max=64 value=${N.rows} oninput="SENEW.rows=Math.max(1,Math.min(64,+this.value|0));seNewNote()"></span></label></div>
<p class=wmp id=senno></p>${wmBtns('CANCEL', 'SENEW=null;seLib()', 'MAKE IT', 'seNewOk()')}`, 'New sprite from a PNG', 'wmsm')); seNewNote();
}
function seNewNote() { const N = SENEW, el = document.getElementById('senno'), go = ui.querySelector && ui.querySelector('.wmo .wmyes'); if (!N || !el) return; const f = seNewFit(N), B = seNewBases(N); if (!B.some(c => c.id == N.base)) N.base = B.length ? B[0].id : ''; el.innerHTML = f ? `Each frame is <b>${f[0]} × ${f[1]}</b> px. ${B.length ? 'That is a character\'s size, so it can be worn and tested in the game on <select onchange="SENEW.base=this.value">' + B.map(c => `<option value="${c.id}"${c.id == N.base ? ' selected' : ''}>${edEsc(c.n)}</option>`).join('') + '</select>.' : 'No character has frames this size, so it can be drawn and exported but not played.'}` : `<span class=wsw>${N.px.w} × ${N.px.h} does not divide evenly into ${N.cols} across and ${N.rows} down.</span>`; if (go) go.disabled = !f }
async function seNewOk() { const N = SENEW, f = N && seNewFit(N); if (!f) return; const rec = { id: seUid(), name: String(N.name || 'My sprite').replace(/[<>]/g, '').trim().slice(0, 40) || 'My sprite', base: N.base || '', w: f[0], h: f[1], cols: N.cols, rows: N.rows, t: Date.now() }; try { await seMinePut(rec, N.px) } catch (e) { SENEW = null; return seLib('The sprite could not be saved: ' + edEsc(String(e && e.message || e))) } SENEW = null; seOpenMine(rec.id) }

// ----- the character library (Workshop → SPRITE EDITOR) -----
let SELQ = '', SELC = 'all', SELD = new Set(), SELDEL = '';
const SELCH = [['all', 'All'], ['start', 'Starting survivors'], ['rec', 'Recruits'], ['draft', 'With a draft'], ['mine', 'My sprites']];
// which group a character is in: the starting ten, or a recruit (met as a boss first)
function seGroup(c) { try { return RSTART.some(e => e.ci === c.D.ci) ? 'start' : 'rec' } catch (e) { return 'rec' } }
async function seLib(msg) {
  mode = 'menu'; UIS = 'wss'; SELDEL = ''; try { music('menu'); duck(1) } catch (e) {} const h0 = seLibPage(msg); show(h0); wsPaint(); seMinePaint();
  try { await seMineLoad() } catch (e) {} const D = new Set(); try { await Promise.all(wsChars().map(c => peDraftLoad('char:' + c.id).then(g => { if (g.draft || g.rec) D.add('char:' + c.id) })).concat(SEMINE.map(r => peDraftLoad('spr:' + r.id).then(g => { if (g.draft || g.rec) D.add('spr:' + r.id) })))) } catch (e) {} SELD = D;
  if (UIS != 'wss' || mode != 'menu' || !document.getElementById('sell')) return; const h1 = seLibPage(msg); if (h1 != h0) { const q = document.getElementById('selq'), f = q && document.activeElement === q; show(h1); wsPaint(); seMinePaint(); if (f) { const n = document.getElementById('selq'); if (n) { n.focus(); try { n.setSelectionRange(n.value.length, n.value.length) } catch (e) {} } } }
}
function seLibList() {
  const q = SELQ.trim().toLowerCase(), C = wsChars().map(c => ({ key: 'char:' + c.id, n: c.n, g: seGroup(c), pic: `<canvas class=wzcv data-wzc="${c.id},2,0"></canvas>`, go: `seOpen('${c.id}')` })), M = SEMINE.map(r => ({ key: 'spr:' + r.id, n: r.name, g: 'mine', id: r.id, pic: `<canvas class=wzcv data-sem="${r.id}"></canvas>`, go: `seOpenMine('${r.id}')` }));
  return C.concat(M).filter(x => (!q || x.n.toLowerCase().includes(q)) && (SELC == 'all' || (SELC == 'draft' ? SELD.has(x.key) : x.g == SELC)));
}
function seLibCards() { const L = seLibList(); return L.length ? L.map(x => `<div class=sec><button data-q=1 class="wzli wzlb" onclick="${x.go}" title="Open ${edEsc(x.n)}">${x.pic}<span>${edEsc(x.n)}</span>${SELD.has(x.key) ? '<i class=sebd title="You have changes to this one that are not in the game">DRAFT</i>' : ''}${x.g == 'mine' ? '<i class="sebd sebm">YOURS</i>' : ''}</button>${x.g == 'mine' ? `<button data-q=1 class=sedl onclick="seLibDel('${x.id}')" title="Delete this sprite from this device">${SELDEL == x.id ? 'REALLY DELETE?' : 'DELETE'}</button>` : ''}</div>`).join('') : `<p class=note>${SELC == 'mine' && !SELQ ? 'No sprites of your own yet. Open a character and use FILE… → MAKE A COPY OF MY OWN, or NEW FROM A PNG.' : SELC == 'draft' && !SELQ ? 'No drafts. A character you change and save as a draft shows here.' : 'Nothing matches.'}</p>` }
function seLibPage(msg) {
  const n = wsChars().length, touch = wsTouch();
  return hubPage('ws', `<section class="hpan wzl" style="--wc:var(--nc)"><div class=wkh><button data-q=1 class=nb onclick="sfx('click');wsHome()" title="Back to the Workshop">${nxi('back')}WORKSHOP${kc('ESC')}</button><div><span class=cwk>SPRITE EDITOR · CHARACTERS</span><small>${n} characters from the game${SEMINE.length ? ' · ' + SEMINE.length + ' of your own' : ''}. Click one to open it.</small></div><button data-q=1 class=nb onclick="sePick(f=>seNewPick(f))" title="Make a sprite of your own from any sprite sheet picture">${nxi('plus', 18)}NEW FROM A PNG</button></div>
<input type=search id=selq class=wkq placeholder="Search characters" value="${edEsc(SELQ)}" oninput="seLibSearch(this.value)" autocomplete=off><div class=sech>${SELCH.map(([k, t]) => `<button data-q=1 class="${SELC == k ? 'on' : ''}" onclick="seLibChip('${k}')">${t}${k == 'draft' && SELD.size ? ' · ' + SELD.size : k == 'mine' && SEMINE.length ? ' · ' + SEMINE.length : ''}</button>`).join('')}</div>
${msg ? `<p class=wsmsg2>${msg}</p>` : ''}${touch ? '<p class=skhint>Editing sprites needs a mouse and keyboard.</p>' : ''}<div class="wzlg wzlg-sprite" id=sell>${seLibCards()}</div></section>
<section class="hpan wzr" style="--wc:var(--nc)"><b class=wzrt>SPRITE EDITOR</b><p class=wzrd>Fix a pixel, a leg or a boot on one frame, in one direction, and watch the character move while you do it.</p><span class=cwk>HOW IT WORKS</span><ul class=wzul>${['Your changes are a <b>draft</b> on this device. The game is not changed.', '<b>TEST IN GAME</b> plays a quiet test area with your draft on.', '<b>FILE…</b> exports a PNG, brings one in, or makes a copy of your own.', typeof seDevFile == 'function' && typeof mpOn == 'function' && mpOn() ? '<b>APPLY TO THE GAME</b> (developer) writes it into the game for everyone, with a backup.' : 'Putting a change into the game for everyone is a developer step.'].map(t => `<li>${nxi('check', 16)}<span>${t}</span></li>`).join('')}</ul>
<p class=wzrn>Weapons get the same tools in the Weapon Editor (Phase 4).</p><button data-q=1 class="np go" onclick="sfx('click');wsHome()">BACK TO WORKSHOP${nxi('back', 18)}</button></section>`);
}
function seLibRefresh() { const el = document.getElementById('sell'); if (el) { el.innerHTML = seLibCards(); wsPaint(el); seMinePaint(el) } }
function seLibSearch(v) { SELQ = v; SELDEL = ''; seLibRefresh() }
function seLibChip(k) { SELC = k; SELDEL = ''; sfx('click'); const q = SELQ; show(seLibPage()); wsPaint(); seMinePaint() }
async function seLibDel(id) { if (SELDEL != id) { SELDEL = id; sfx('click'); return seLibRefresh() } SELDEL = ''; try { await seMineDel(id) } catch (e) {} SELD.delete('spr:' + id); sfx('click'); if (UIS == 'wss') { show(seLibPage('Deleted.')); wsPaint(); seMinePaint() } }
// the little pictures of your own sprites: the first frame of the third row (the front view of a character sheet)
function seMinePaint(root) { root = root && root.querySelectorAll ? root : ui; if (!root.querySelectorAll) return; for (const cv of root.querySelectorAll('canvas[data-sem]')) { const r = SEMINE.find(x => x.id == cv.dataset.sem); if (!r) continue; cv.width = r.w; cv.height = r.h; cv.style.aspectRatio = r.w + '/' + r.h; seMinePx(r.id).then(px => { if (!px) return; const row = r.rows > 2 ? 2 : 0, g = cv.getContext('2d'), im = g.createImageData(r.w, r.h); for (let y = 0; y < r.h; y++) im.data.set(px.d.subarray(((row * r.h + y) * px.w) * 4, ((row * r.h + y) * px.w + r.w) * 4), y * r.w * 4); g.putImageData(im, 0, 0) }).catch(() => {}) } }
