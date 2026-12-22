//# editor/pixel/pe-beside.js — The shared pixel editor's side-by-side view: a second picture beside the one being edited (the next or previous frame, any frame, this frame's original, or one the host offers such as another weapon), live, at the same zoom and place; a click on it picks that pixel's exact colour
// ---------- pixel editor: side by side ----------
// E.bs = {on, src}. src is what shows beside:
//   'next' / 'prev'  the frame after / before the one being edited (it follows as you move through the frames)
//   'orig'           this frame as it was before your changes
//   'f:<frame>'      one frame, pinned (EDIT THIS ONE swaps: the frame you were editing is pinned beside)
//   'h:<key>'        one of the host's: host.beside() → [{g: group name, items: [{k, n: name, buf: () => pixel buffer, or a promise of one}]}]
// It shares the main canvas' zoom and pan (the two canvases are the same size), so a pixel sits at the same place in both;
// a picture of another size is centred on the one being edited. S opens and closes it, Shift+S edits the frame beside.
const PEBSM = ['next', 'prev', 'orig'];   // the choices kept between visits (a pinned frame or a host's picture is not)
function peBsItems(E) { let G = []; try { G = E.host.beside ? E.host.beside(E) || [] : [] } catch (e) { G = [] } return G }
function peBsName(D, f) { const s = D.strips.find(q => q.f.includes(f)); return (D.strips.length > 1 && s && s.n ? s.n + ' · ' : '') + D.label(f) }
// what is beside now: {b: pixel buffer, n: its name, f: its frame in this document (-1 if none), dx, dy: where it sits, in source px}
function peBsWhat(E) {
  const D = E.D, s = E.bs.src || 'next'; let w = null;
  if (s == 'next' || s == 'prev') { const f = peNeighbour(E, s == 'next' ? 1 : -1); if (f >= 0 && f != D.fi) w = { b: D.frames[f], n: peBsName(D, f), f } }
  else if (s.startsWith('f:')) { const f = +s.slice(2); if (D.frames[f]) w = { b: D.frames[f], n: peBsName(D, f), f } }
  else if (s.startsWith('h:')) {
    const it = peBsItems(E).flatMap(g => g.items || []).find(i => 'h:' + i.k == s);
    if (it) { if (E.bs.hk !== s) { E.bs.hk = s; E.bs.hb = null; let r = null; try { r = it.buf() } catch (e) {} if (r && r.then) r.then(b => { if (PED === E && E.bs.hk === s) { E.bs.hb = b || false; peRedraw() } }, () => { if (PED === E && E.bs.hk === s) { E.bs.hb = false; peRedraw() } }); else E.bs.hb = r || false }
      w = E.bs.hb ? { b: E.bs.hb, n: it.n, f: -1 } : { b: E.bs.blank && E.bs.blank.w == D.w && E.bs.blank.h == D.h ? E.bs.blank : (E.bs.blank = peBuf(D.w, D.h)), n: it.n + (E.bs.hb === false ? ' (it could not be read)' : ' (loading)'), f: -1 } }
  }
  if (!w) w = { b: D.orig[D.fi], n: peBsName(D, D.fi) + ' as it was', f: -1, orig: 1 };
  w.dx = Math.round((D.w - w.b.w) / 2); w.dy = Math.round((D.h - w.b.h) / 2); return w;
}
// the empty area's checkerboard (both canvases)
function peChecker(g, ox, oy, W, H, c, d) { const cq = c >= 8 ? c : c * Math.ceil(8 * d / c); g.fillStyle = '#2B302E'; g.fillRect(ox, oy, W, H); g.fillStyle = '#353B38'; for (let y = 0, j = 0; y < H; y += cq, j++) for (let x = (j & 1) * cq; x < W; x += cq * 2) g.fillRect(ox + x, oy + y, cq, cq) }
function peFitCv(cv) { const r = cv.parentNode.getBoundingClientRect(), d = peDpr(), w = Math.max(50, Math.floor(r.width * d)), h = Math.max(50, Math.floor(r.height * d)); if (cv.width != w || cv.height != h) { cv.width = w; cv.height = h; cv.style.width = r.width + 'px'; cv.style.height = r.height + 'px' } }
// a pixel's outline at device position (x, y), s wide: the one under the pointer on the other canvas
function peMark(g, x, y, s, d) { g.lineWidth = Math.max(1, Math.round(d)); g.strokeStyle = '#0A0E0C'; g.strokeRect(x - .5, y - .5, s + 1, s + 1); g.strokeStyle = '#FFCF40'; g.strokeRect(x + .5, y + .5, s - 1, s - 1) }
// drawn after the main canvas, every time it is
function peBsDraw() {
  const E = PED, cv = E && E.bcv; if (!cv || !E.bs.on) return; peFitCv(cv); const D = E.D, g = E.bg, c = peCell(), d = peDpr(), w = E.bs.w = peBsWhat(E), b = w.b, ox = E.ox + w.dx * c, oy = E.oy + w.dy * c, W = b.w * c, H = b.h * c;
  E.bs.ox = ox; E.bs.oy = oy;
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.fillStyle = '#070A09'; g.fillRect(0, 0, cv.width, cv.height);
  g.save(); g.beginPath(); g.rect(ox, oy, W, H); g.clip(); peChecker(g, ox, oy, W, H, c, d); g.drawImage(peFrameCanvas(E, b, 'bfc'), ox, oy, W, H);
  if (E.grid && c >= 6) { g.fillStyle = 'rgba(255,255,255,.09)'; for (let x = 1; x < b.w; x++) g.fillRect(ox + x * c, oy, 1, H); for (let y = 1; y < b.h; y++) g.fillRect(ox, oy + y * c, W, 1) }
  g.restore(); g.strokeStyle = 'rgba(236,243,230,.35)'; g.lineWidth = 1; g.strokeRect(ox - .5, oy - .5, W + 1, H + 1);
  // the pixel under the pointer on the picture being edited shows here too, at the same place
  const hv = E.hover; if (hv && !E.drag && hv.x >= 0 && hv.y >= 0 && hv.x < D.w && hv.y < D.h) peMark(g, E.ox + hv.x * c, E.oy + hv.y * c, c, d);
  const bh = E.bs.hv; if (bh && !E.bs.drag && bh.x >= 0 && bh.y >= 0 && bh.x < b.w && bh.y < b.h) { const x = ox + bh.x * c, y = oy + bh.y * c; g.lineWidth = 1; g.strokeStyle = '#0A0E0C'; g.strokeRect(x - .5, y - .5, c + 1, c + 1); g.strokeStyle = '#fff'; g.strokeRect(x + .5, y + .5, c - 1, c - 1) }
}
// on the picture being edited: the pixel under the pointer on the one beside (called from peDraw)
function peBsMarkMain(g) { const E = PED, bh = E.bs && E.bs.on && E.bs.hv, w = E.bs && E.bs.w; if (!bh || !w || E.bs.drag) return; const x = bh.x + w.dx, y = bh.y + w.dy; if (x < 0 || y < 0 || x >= E.D.w || y >= E.D.h) return; const c = peCell(); peMark(g, E.ox + x * c, E.oy + y * c, c, peDpr()) }
// open or close it. The pixel in the middle of the picture stays in the middle; the zoom stays
function peBsSet(on, quiet) {
  const E = PED; if (!E) return; on = on ? 1 : 0; if (E.bs.on == on) return; peFitCanvas(); const c = peCell(), sx = (E.cv.width / 2 - E.ox) / c;
  E.bs.on = on; E.bs.hv = null; E.root.classList.toggle('bson', !!on); peFitCanvas(); E.ox = Math.round(E.cv.width / 2 - sx * c); peClampPan(); peUIBeside(); peUISave(); peRedraw();
  if (!quiet) peTip(on ? 'Beside it: ' + peBsWhat(E).n + '. Click it to pick a colour; zoom and pan move both. S closes it.' : '');
}
function peBsSrc(v) { const E = PED; if (!E) return; E.bs.src = v; E.bs.hk = null; E.bs.hb = null; if (PEBSM.includes(v)) peUISave(); peUIBeside(); peRedraw(); peFocus(); peTip('Beside it: ' + peBsWhat(E).n + '.') }   // the keys go back to the editor
// EDIT THIS ONE: edit the frame beside; the one you were editing goes beside, pinned, so pressing it again swaps back
function peBsSwap() {
  const E = PED; if (!E) return; if (!E.bs.on) return peBsSet(1); const w = peBsWhat(E); if (w.f < 0) { peTip('Only a frame of this picture can be edited from here.'); return }
  const was = E.D.fi; E.bs.src = 'f:' + was; peGoFrame(w.f); peUIBeside(); peTip('Now editing ' + peBsName(E.D, w.f) + '; ' + peBsName(E.D, was) + ' is beside it. Shift+S swaps back.');
}
// ----- its pointer: any click picks a colour; Space+drag or the middle button pans both; the wheel zooms both -----
function peBsPos(e) { const E = PED, r = E.bcv.getBoundingClientRect(), d = peDpr(), mx = (e.clientX - r.left) * d, my = (e.clientY - r.top) * d, c = peCell(); return { x: Math.floor((mx - E.bs.ox) / c), y: Math.floor((my - E.bs.oy) / c), mx, my } }
function peBsDown(e) {
  const E = PED; if (!E || !E.bs.on) return; if (!E.bs.w) peBsDraw(); const p = peBsPos(e); try { E.bcv.setPointerCapture(e.pointerId) } catch (x) {} if (e.preventDefault) e.preventDefault(); peFocus();
  if (E.space || e.button == 1) { E.bs.drag = { mx: p.mx, my: p.my, ox: E.ox, oy: E.oy }; E.bcv.style.cursor = 'grabbing'; return }
  peBsPick(p);
}
function peBsMove(e) { const E = PED; if (!E || !E.bs.on) return; if (!E.bs.w) peBsDraw(); const p = peBsPos(e), G = E.bs.drag; if (G) { E.ox = Math.round(G.ox + p.mx - G.mx); E.oy = Math.round(G.oy + p.my - G.my); peClampPan(); peRedraw(); return } E.bs.hv = p; E.bcv.style.cursor = E.space ? 'grab' : 'crosshair'; peBsStat(p); peRedraw() }
function peBsUp(e) { const E = PED; if (!E) return; try { E.bcv.releasePointerCapture(e.pointerId) } catch (x) {} if (E.bs.drag) { E.bs.drag = null; E.bcv.style.cursor = E.space ? 'grab' : 'crosshair' } }
function peBsLeave() { const E = PED; if (!E) return; E.bs.hv = null; peUIStat(); peRedraw() }
function peBsWheel(e) { const E = PED; if (!E) return; if (e.preventDefault) e.preventDefault(); const p = peBsPos(e); E.wh = (E.wh || 0) + e.deltaY; if (Math.abs(E.wh) < 30 && e.deltaMode === 0) return; const dir = E.wh > 0 ? -1 : 1; E.wh = 0; peZoomStep(dir, p.mx, p.my) }
// the exact colour (and opacity) of a pixel beside; after the eyedropper tool, back to the tool used before
function peBsPick(p) {
  const E = PED, w = E.bs.w || peBsWhat(E), c = peGet(w.b, p.x, p.y);
  if (!c || !c[3]) { peTip('That pixel is empty, so there is no colour to pick.'); return }
  peSetColor(c); if (E.tool == 'pick' && E.last && E.last != 'pick') peTool(E.last, 1); peUIColor(); peRedraw(); peTip('Picked ' + peHex(c) + (c[3] < 255 ? ' (' + Math.round(c[3] / 2.55) + '% opacity)' : '') + ' from ' + w.n + ': the exact colour of that pixel. It is your colour now.');
}
function peBsStat(p) { const E = PED, w = E.bs.w; if (!w) return; const el = E.root.querySelector('#pexy'); if (!el) return; const c = p && peGet(w.b, p.x, p.y); el.innerHTML = c ? `${peEsc(w.n)} · x ${p.x + w.dx} · y ${p.y + w.dy} · ${c[3] ? `<i style="--c:${peCss(c)}"></i>${peHex(c)}${c[3] < 255 ? ' ' + Math.round(c[3] / 2.55) + '%' : ''}` : 'empty'}` : peEsc(w.n) }
// ----- its bar: what is beside, EDIT THIS ONE, close -----
function peUIBeside() {
  const E = PED, el = E && E.root && E.root.querySelector('#pebh'), bt = E && E.root && E.root.querySelector('#pebsb'); if (!E || !E.root) return; if (bt) bt.classList.toggle('on', !!E.bs.on);
  const w = E.bs.on ? peBsWhat(E) : null;   // the frame beside is marked on the timeline too
  for (const t of E.root.querySelectorAll('.petf')) t.classList.toggle('besd', !!w && w.f >= 0 && +t.dataset.f == w.f);
  if (!el || !E.bs.on) return;
  const D = E.D, s = E.bs.src, nf = peNeighbour(E, 1), pf = peNeighbour(E, -1), o = (v, n) => `<option value="${peEsc(v)}"${v == s ? ' selected' : ''}>${peEsc(n)}</option>`;
  let h = '';
  if (D.frames.length > 1) h += o('next', 'Next frame' + (nf >= 0 && nf != D.fi ? ' (' + peBsName(D, nf) + ')' : '')) + o('prev', 'Previous frame' + (pf >= 0 && pf != D.fi ? ' (' + peBsName(D, pf) + ')' : ''));
  h += o('orig', 'This frame as it was');
  if (D.frames.length > 1) for (const S_ of D.strips) h += `<optgroup label="${peEsc(S_.n || 'Frames')}">${S_.f.map(f => o('f:' + f, peBsName(D, f) + (f == D.fi ? ' (editing)' : ''))).join('')}</optgroup>`;
  for (const G of peBsItems(E)) if (G.items && G.items.length) h += `<optgroup label="${peEsc(G.g)}">${G.items.map(i => o('h:' + i.k, i.n)).join('')}</optgroup>`;
  el.innerHTML = `<span class=pek>BESIDE</span><select data-i=bs_src title="What to show beside the picture you are editing. Click it to pick a colour; zoom and pan move both">${h}</select>${w.f >= 0 ? `<button data-a=bsedit title="Edit this frame instead; the one you are editing goes beside it (Shift+S)">EDIT THIS ONE</button>` : ''}<small>Click it to pick a colour</small><button data-a=bs class=pebx title="Close side by side (S)">×</button>`;
}
