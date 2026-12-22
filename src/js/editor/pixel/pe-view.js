//# editor/pixel/pe-view.js — The shared pixel editor's canvas: whole-number zoom up to 64× with no smoothing, smooth panning, the pixel grid, the selection and its handles, and what the pointer does with each tool
// ---------- pixel editor: the canvas ----------
// PED is the open editor (null when closed). The canvas is drawn in device pixels so one source pixel is always a whole
// number of screen pixels, at every zoom. Nothing snaps: the pointer is turned into the one source pixel under it.
let PED = null;
const PEZ = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64];
const peDpr = () => Math.max(1, (typeof devicePixelRatio == 'number' && devicePixelRatio) || 1);
const peCell = () => Math.max(1, Math.round(PED.zoom * peDpr()));
function peRedraw() { const E = PED; if (!E || E.raf) return; E.raf = requestAnimationFrame(() => { if (PED !== E) return; E.raf = 0; peDraw() }) }
// fit the canvas' pixel size to its box
function peFitCanvas() { const E = PED, cv = E.cv, r = cv.parentNode.getBoundingClientRect(), d = peDpr(), w = Math.max(50, Math.floor(r.width * d)), h = Math.max(50, Math.floor(r.height * d)); if (cv.width != w || cv.height != h) { cv.width = w; cv.height = h; cv.style.width = r.width + 'px'; cv.style.height = r.height + 'px' } }
// the biggest zoom that shows the whole frame, centred
function peZoomFit() { const E = PED, D = E.D; peFitCanvas(); const d = peDpr(), H = peFitH(E), cw = E.cv.width / d, ch = H / d, m = Math.min((cw - 60) / D.w, (ch - 60) / D.h); let z = PEZ[0]; for (const q of PEZ) if (q <= m) z = q; E.zoom = z; const c = peCell(); E.ox = Math.round((E.cv.width - D.w * c) / 2); E.oy = Math.round((H - D.h * c) / 2); peRedraw(); peUIStat() }
// the height both pictures can be seen in (side by side, the one beside has its bar under it)
function peFitH(E) { if (!(E.bs && E.bs.on && E.bcv)) return E.cv.height; peFitCv(E.bcv); return Math.min(E.cv.height, E.bcv.height) }
// zoom to level z keeping the source point under (mx, my) (device px) where it is
function peZoomTo(z, mx, my) { const E = PED; z = Math.max(PEZ[0], Math.min(PEZ[PEZ.length - 1], z)); if (z == E.zoom) return; if (mx == null) { mx = E.cv.width / 2; my = E.cv.height / 2 } const c0 = peCell(), sx = (mx - E.ox) / c0, sy = (my - E.oy) / c0; E.zoom = z; const c = peCell(); E.ox = Math.round(mx - sx * c); E.oy = Math.round(my - sy * c); peClampPan(); peRedraw(); peUIStat() }
function peZoomStep(dir, mx, my) { const E = PED; let i = PEZ.indexOf(E.zoom); if (i < 0) i = PEZ.findIndex(q => q >= E.zoom); i = Math.max(0, Math.min(PEZ.length - 1, i + dir)); peZoomTo(PEZ[i], mx, my) }
// the frame can be pushed around freely, but never wholly off the canvas
function peClampPan() { const E = PED, c = peCell(), W = E.D.w * c, H = E.D.h * c, k = Math.round(40 * peDpr()); E.ox = Math.max(k - W, Math.min(E.cv.width - k, E.ox)); E.oy = Math.max(k - H, Math.min(E.cv.height - k, E.oy)) }
// pointer event → the source pixel under it (x, y may be outside the frame), plus device px
function pePos(e) { const E = PED, r = E.cv.getBoundingClientRect(), d = peDpr(), mx = (e.clientX - r.left) * d, my = (e.clientY - r.top) * d, c = peCell(); return { x: Math.floor((mx - E.ox) / c), y: Math.floor((my - E.oy) / c), mx, my, bx: Math.round((mx - E.ox) / c), by: Math.round((my - E.oy) / c) } }

// ----- drawing the canvas -----
function peFrameCanvas(E, b, slot) { let c = E[slot]; if (!c) { c = E[slot] = document.createElement('canvas') } if (c.width != b.w || c.height != b.h) { c.width = b.w; c.height = b.h } const g = c.getContext('2d'), im = g.createImageData(b.w, b.h); im.data.set(b.d); g.putImageData(im, 0, 0); return c }
function peDraw() {
  const E = PED; if (!E || !E.cv || E.away) return; peFitCanvas(); const D = E.D, g = E.g, c = peCell(), W = D.w * c, H = D.h * c, ox = E.ox, oy = E.oy, d = peDpr();
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.fillStyle = '#070A09'; g.fillRect(0, 0, E.cv.width, E.cv.height);
  // the frame's area: a checkerboard shows through wherever the picture is empty
  g.save(); g.beginPath(); g.rect(ox, oy, W, H); g.clip();
  peChecker(g, ox, oy, W, H, c, d);
  const show = E.cmp ? D.orig[D.fi] : D.frames[D.fi];
  // see-through neighbouring frames sit behind the picture (so it stays sharp and they show where they stick out), or in
  // front when asked; the host lays its own things under and over it (a reference character, guide lines)
  const on = E.cmp ? [] : peOnion(E), lay = () => { for (const o of on) { g.globalAlpha = o.a; g.drawImage(peFrameCanvas(E, o.b, 'oc'), ox, oy, W, H) } g.globalAlpha = 1 }, hostLay = under => { if (!E.cmp && E.host.overlay) { try { E.host.overlay(g, { E, ox, oy, c, W, H, d, under }) } catch (e) {} g.globalAlpha = 1; g.setLineDash([]) } };
  hostLay(1); if (!E.on.front) lay();
  g.drawImage(peFrameCanvas(E, show, 'fc'), ox, oy, W, H);
  if (E.on.front) lay(); hostLay(0);
  if (E.grid && c >= 6) { g.fillStyle = 'rgba(255,255,255,.09)'; for (let x = 1; x < D.w; x++) g.fillRect(ox + x * c, oy, 1, H); for (let y = 1; y < D.h; y++) g.fillRect(ox, oy + y * c, W, 1) }
  g.restore();
  g.strokeStyle = 'rgba(236,243,230,.35)'; g.lineWidth = 1; g.strokeRect(ox - .5, oy - .5, W + 1, H + 1);
  if (E.cmp) { g.fillStyle = '#FFCF40'; g.font = `600 ${Math.round(12 * d)}px Barlow,system-ui,sans-serif`; g.fillText('ORIGINAL', ox, oy - 6 * d) }
  const ants = (path, t) => { g.lineWidth = Math.max(1, Math.round(d)); g.setLineDash([]); g.strokeStyle = '#0A0E0C'; g.stroke(path); g.setLineDash([4 * d, 4 * d]); g.lineDashOffset = -t; g.strokeStyle = '#fff'; g.stroke(path); g.setLineDash([]) };
  const t = Math.floor(performance.now() / 120) % 8 * d;
  const F = D.fl && D.fl.f == D.fi ? D.fl : null;
  if (F) {
    const x = ox + (F.x + F.ox) * c, y = oy + (F.y + F.oy) * c, w = F.out.w * c, h = F.out.h * c, p = new Path2D(); p.rect(x + .5, y + .5, w - 1, h - 1); ants(p, t);
    if (!F.rot) for (const [hx, hy] of peHandles(F)) { const X = ox + hx * c, Y = oy + hy * c, s = Math.round(4 * d); g.fillStyle = '#fff'; g.fillRect(X - s, Y - s, s * 2, s * 2); g.strokeStyle = '#0A0E0C'; g.lineWidth = 1; g.strokeRect(X - s + .5, Y - s + .5, s * 2 - 1, s * 2 - 1) }
  } else if (D.sel) {
    if (E.selv !== D.sel) { E.selv = D.sel; E.sele = peSelEdges(D) }
    const p = new Path2D(); for (const [x0, y0, x1, y1] of E.sele) { p.moveTo(ox + x0 * c + .5, oy + y0 * c + .5); p.lineTo(ox + x1 * c + .5, oy + y1 * c + .5) } ants(p, t);
  }
  // what is being dragged out right now
  const G = E.drag;
  if (G && G.k == 'rect') { const x0 = Math.min(G.p.x, G.q.x), y0 = Math.min(G.p.y, G.q.y), x1 = Math.max(G.p.x, G.q.x) + 1, y1 = Math.max(G.p.y, G.q.y) + 1, p = new Path2D(); p.rect(ox + x0 * c + .5, oy + y0 * c + .5, (x1 - x0) * c - 1, (y1 - y0) * c - 1); ants(p, t) }
  if (G && G.k == 'lasso') { const p = new Path2D(); G.pts.forEach(([x, y], i) => i ? p.lineTo(ox + (x + .5) * c, oy + (y + .5) * c) : p.moveTo(ox + (x + .5) * c, oy + (y + .5) * c)); ants(p, t) }
  // the pixel (or brush) under the pointer
  const hv = E.hover;
  if (hv && !G && !E.space) {
    const sz = E.tool == 'pencil' ? E.size : E.tool == 'eraser' ? E.esize : 1, o = Math.floor((sz - 1) / 2), x = ox + (hv.x - o) * c, y = oy + (hv.y - o) * c, s = sz * c;
    if (['pencil', 'eraser', 'fill', 'replace', 'pick'].includes(E.tool)) { if (E.tool == 'pencil' && c >= 4) { g.globalAlpha = .55; g.fillStyle = peCss(PEC.c); g.fillRect(x, y, s, s); g.globalAlpha = 1 } g.lineWidth = 1; g.strokeStyle = '#0A0E0C'; g.strokeRect(x - .5, y - .5, s + 1, s + 1); g.strokeStyle = '#fff'; g.strokeRect(x + .5, y + .5, s - 1, s - 1) }
  }
  peBsMarkMain(g); peBsDraw();   // side by side: the pixel under the pointer beside it, then the picture beside it
  if ((D.sel || F || G) && !E.ant) E.ant = setInterval(() => { const X = PED; if (X !== E) { clearInterval(E.ant); E.ant = 0; return } if (!(X.D.sel || X.D.fl || X.drag)) { clearInterval(E.ant); E.ant = 0; return } peRedraw() }, 120);
}
// the outline of the selection, as pixel-edge segments
function peSelEdges(D) { const S_ = D.sel, m = S_.m, on = (x, y) => x >= 0 && y >= 0 && x < D.w && y < D.h && m[y * D.w + x], L = []; for (let y = S_.y0; y <= S_.y1; y++) for (let x = S_.x0; x <= S_.x1; x++) { if (!m[y * D.w + x]) continue; if (!on(x, y - 1)) L.push([x, y, x + 1, y]); if (!on(x, y + 1)) L.push([x, y + 1, x + 1, y + 1]); if (!on(x - 1, y)) L.push([x, y, x, y + 1]); if (!on(x + 1, y)) L.push([x + 1, y, x + 1, y + 1]) } return L }
// the floating selection's eight resize handles: [x, y (source px, on pixel edges), which edges it moves]
function peHandles(F) { const x0 = F.x, y0 = F.y, x1 = F.x + F.w, y1 = F.y + F.h, xm = (x0 + x1) / 2, ym = (y0 + y1) / 2; return [[x0, y0, 'nw'], [xm, y0, 'n'], [x1, y0, 'ne'], [x1, ym, 'e'], [x1, y1, 'se'], [xm, y1, 's'], [x0, y1, 'sw'], [x0, ym, 'w']] }
function peHandleAt(p) { const E = PED, F = E.D.fl; if (!F || F.rot || F.f != E.D.fi) return ''; const c = peCell(), r = 7 * peDpr(); for (const [hx, hy, k] of peHandles(F)) if (Math.abs(E.ox + hx * c - p.mx) <= r && Math.abs(E.oy + hy * c - p.my) <= r) return k; return '' }

// ----- the pointer -----
const PEDRAW = ['pencil', 'eraser', 'fill', 'replace'];
const peHostTool = E => !!(E.host.tools && E.host.tools.some(t => t[0] == E.tool));
function peDown(e) {
  const E = PED; if (!E) return; const D = E.D, p = pePos(e); try { E.cv.setPointerCapture(e.pointerId) } catch (x) {} if (e.preventDefault) e.preventDefault(); peFocus();
  if (E.space || e.button == 1) { E.drag = { k: 'pan', mx: p.mx, my: p.my, ox: E.ox, oy: E.oy }; E.cv.style.cursor = 'grabbing'; return }
  if (E.cmp) return;
  // a tool the host added (the Weapon Editor's grip points) handles the pointer itself
  if (peHostTool(E)) { if (E.host.pointer && E.host.pointer('down', p, e)) E.drag = { k: 'host' }; return }
  if (e.button == 2 || (e.altKey && PEDRAW.includes(E.tool)) || E.tool == 'pick') { pePick(p, E.tool == 'pick'); return }
  const t = E.tool, how = e.shiftKey ? 'add' : e.altKey ? 'sub' : 'new';
  if (t == 'pencil' || t == 'eraser') { if (D.fl) peDrop(D); const c = t == 'pencil' ? PEC.c : [0, 0, 0, 0], sz = t == 'pencil' ? E.size : E.esize; peBegin(D, t == 'pencil' ? 'Pencil' : 'Eraser'); peDot(D, p.x, p.y, c, sz); D.ver++; E.drag = { k: 'draw', last: p, c, sz }; peChanged2(); return }
  if (t == 'fill') { if (D.fl) peDrop(D); let n = 0; if (peEdit(D, 'Fill', null, () => { n = peFill(D, p.x, p.y, PEC.c) })) peUsed(PEC.c); peTip(n ? 'Filled ' + n + ' pixel' + (n == 1 ? '' : 's') + '.' : D.sel && !peIn(D, p.x, p.y) ? 'That is outside the selection. Press Esc to clear the selection.' : 'Nothing to fill there.'); peChanged2(1); return }
  if (t == 'replace') { if (D.fl) peDrop(D); const from = peGet(peFrame(D), p.x, p.y); if (!from || !from[3]) { peTip('Click a coloured pixel: every pixel of that exact colour changes to your colour.'); return } const fr = E.scope == 'all' ? D.frames.map((_, i) => i) : E.scope == 'strip' ? D.strips[D.si].f : [D.fi]; let n = 0; if (peEdit(D, 'Swap colour', fr, () => { n = peReplace(D, fr, from, PEC.c) })) peUsed(PEC.c); peTip('Changed ' + n + ' pixel' + (n == 1 ? '' : 's') + ' from ' + peHex(from) + ' to ' + peHex(PEC.c) + (fr.length > 1 ? ' in ' + fr.length + ' frames.' : '.')); peChanged2(1); return }
  const hd = peHandleAt(p);
  if (hd) { const F = D.fl; E.drag = { k: 'size', hd, x0: F.x, y0: F.y, x1: F.x + F.w, y1: F.y + F.h }; return }
  const inFl = D.fl && p.x >= D.fl.x + D.fl.ox && p.y >= D.fl.y + D.fl.oy && p.x < D.fl.x + D.fl.ox + D.fl.out.w && p.y < D.fl.y + D.fl.oy + D.fl.out.h, inSel = !D.fl && D.sel && peIn(D, p.x, p.y);
  if (t == 'move' || ((t == 'select' || t == 'lasso') && how == 'new' && (inFl || inSel))) { const F = peLift(D, 'Move'); if (!F) { peTip('This frame is empty: there is nothing to move.'); return } E.drag = { k: 'move', p, x: F.x, y: F.y }; peChanged2(); return }
  if (D.fl) { peDrop(D); peChanged2(1) }
  if (t == 'select') { E.drag = { k: 'rect', p, q: p, how }; peRedraw(); return }
  if (t == 'lasso') { E.drag = { k: 'lasso', pts: [[p.x, p.y]], how }; peRedraw(); return }
}
function peMove(e) {
  const E = PED; if (!E) return; const D = E.D, p = pePos(e), G = E.drag;
  E.hover = p; peUIStat(p);
  if (peHostTool(E) && (!G || G.k == 'host')) { if (E.host.pointer) E.host.pointer(G ? 'move' : 'hover', p, e); peRedraw(); return }
  if (!G) { const hd = peHandleAt(p); E.cv.style.cursor = E.space ? 'grab' : hd ? ({ n: 'ns', s: 'ns', e: 'ew', w: 'ew', nw: 'nwse', se: 'nwse', ne: 'nesw', sw: 'nesw' })[hd] + '-resize' : E.tool == 'move' ? 'move' : 'crosshair'; peRedraw(); return }
  if (G.k == 'pan') { E.ox = Math.round(G.ox + p.mx - G.mx); E.oy = Math.round(G.oy + p.my - G.my); peClampPan(); peRedraw(); return }
  if (G.k == 'draw') { if (p.x != G.last.x || p.y != G.last.y) { peStroke(D, G.last.x, G.last.y, p.x, p.y, G.c, G.sz); G.last = p; D.ver++; peChanged2() } return }
  if (G.k == 'move') { const F = D.fl; if (!F) return; const nx = G.x + p.x - G.p.x, ny = G.y + p.y - G.p.y; if (nx != F.x || ny != F.y) { F.x = nx; F.y = ny; peFloatShow(D); peChanged2() } return }
  if (G.k == 'size') { let { x0, y0, x1, y1 } = G; const h = G.hd; if (h.includes('w')) x0 = Math.min(p.bx, x1 - 1); if (h.includes('e')) x1 = Math.max(p.bx, x0 + 1); if (h.includes('n')) y0 = Math.min(p.by, y1 - 1); if (h.includes('s')) y1 = Math.max(p.by, y0 + 1); const F = D.fl; if (F && (x0 != F.x || y0 != F.y || x1 - x0 != F.w || y1 - y0 != F.h)) { peFloatName(D, 'Resize'); peFloatSize(D, x0, y0, x1 - x0, y1 - y0); peChanged2() } return }
  if (G.k == 'rect') { G.q = p; peRedraw(); peUIStat(p); return }
  if (G.k == 'lasso') { const l = G.pts[G.pts.length - 1]; if (l[0] != p.x || l[1] != p.y) { G.pts.push([p.x, p.y]); peRedraw() } return }
}
function peUp(e) {
  const E = PED; if (!E) return; const D = E.D, G = E.drag; E.drag = null; if (!G) return; try { E.cv.releasePointerCapture(e.pointerId) } catch (x) {}
  if (G.k == 'pan') { E.cv.style.cursor = E.space ? 'grab' : 'crosshair'; return }
  if (G.k == 'host') { if (E.host.pointer) E.host.pointer('up', pePos(e), e); return }
  if (G.k == 'draw') { if (peEnd(D) && G.c[3]) peUsed(G.c); peChanged2(1); return }
  if (G.k == 'rect') { peSelRect(D, G.p.x, G.p.y, G.q.x, G.q.y, G.how); peChanged2(1); peTip(D.sel ? 'Selected ' + D.sel.n + ' pixel' + (D.sel.n == 1 ? '' : 's') + '. Drag it or use the arrow keys to move it one pixel at a time.' : 'Nothing selected.'); return }
  if (G.k == 'lasso') { peSelPath(D, G.pts, G.how); peChanged2(1); peTip(D.sel ? 'Selected ' + D.sel.n + ' pixel' + (D.sel.n == 1 ? '' : 's') + '. Drag it or use the arrow keys to move it one pixel at a time.' : 'Nothing selected.'); return }
  if (G.k == 'move' || G.k == 'size') { peChanged2(1); peTip('Enter puts it down. Esc puts it back where it was.'); return }
}
function peWheel(e) { const E = PED; if (!E) return; if (e.preventDefault) e.preventDefault(); const p = pePos(e); E.wh = (E.wh || 0) + e.deltaY; if (Math.abs(E.wh) < 30 && e.deltaMode === 0) return; const dir = E.wh > 0 ? -1 : 1; E.wh = 0; peZoomStep(dir, p.mx, p.my) }
// take the exact colour (and opacity) of the pixel under the pointer; after the eyedropper tool, go back to the tool used before
function pePick(p, back) {
  const E = PED, c = peGet(E.cmp ? E.D.orig[E.D.fi] : peFrame(E.D), p.x, p.y);
  if (!c || !c[3]) { peTip('That pixel is empty, so there is no colour to pick.'); return }
  peSetColor(c); if (back && E.last && E.last != 'pick') peTool(E.last, 1); peUIColor(); peRedraw(); peTip('Picked ' + peHex(c) + (c[3] < 255 ? ' (' + Math.round(c[3] / 2.55) + '% opacity)' : '') + ': the exact colour of that pixel. Now drawing with it.');
}
