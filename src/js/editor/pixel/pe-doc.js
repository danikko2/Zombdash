//# editor/pixel/pe-doc.js — The shared pixel editor's document: frames as pixel buffers, exact-pixel tools (dot, line, fill, replace colour, outline), selections, the floating selection (move, resize, rotate, flip), clipboard, undo/redo, revert. No screen code: the Sprite Editor and Weapon Editor both build on it.
// ---------- pixel editor: the document ----------
// A buffer is the game's own pixel buffer (chars/pixels.js): {w, h, d: RGBA bytes}. Nothing here snaps, rounds or
// enforces a minimum size: every tool works on whole source pixels, one at a time if that is what is asked.
function peBuf(w, h) { return { w, h, d: new Uint8ClampedArray(w * h * 4) } }
function peCopy(b) { return { w: b.w, h: b.h, d: new Uint8ClampedArray(b.d) } }
function peSame(a, b) { if (a.w != b.w || a.h != b.h) return false; const x = a.d, y = b.d; for (let i = 0; i < x.length; i++) if (x[i] != y[i]) return false; return true }
function peGet(b, x, y) { if (x < 0 || y < 0 || x >= b.w || y >= b.h) return null; const i = (y * b.w + x) * 4; return [b.d[i], b.d[i + 1], b.d[i + 2], b.d[i + 3]] }
// put the exact colour (no blending: what the eyedropper picked is what lands); alpha 0 clears the pixel
function pePut(b, x, y, c) { if (x < 0 || y < 0 || x >= b.w || y >= b.h) return; const i = (y * b.w + x) * 4, a = c[3] == null ? 255 : c[3]; if (!a) { b.d[i] = b.d[i + 1] = b.d[i + 2] = b.d[i + 3] = 0; return } b.d[i] = c[0]; b.d[i + 1] = c[1]; b.d[i + 2] = c[2]; b.d[i + 3] = a }
const peEq = (a, b) => a[0] == b[0] && a[1] == b[1] && a[2] == b[2] && a[3] == b[3] || !a[3] && !b[3];

// o: {id, title, kind, w, h, frames: [buffers], orig: [buffers] (default: copies of frames), strips: [{n, f: [frame numbers]}], label: frame => text}
function peDoc(o) {
  return { id: o.id, title: o.title || '', kind: o.kind || '', w: o.w, h: o.h, frames: o.frames, orig: o.orig || o.frames.map(peCopy),
    strips: o.strips || [{ n: '', f: o.frames.map((_, i) => i) }], label: o.label || (i => 'Frame ' + (i + 1)), meta: o.meta || {},
    // ext: the host's own data that belongs to the picture (a weapon's grip points, hold and numbers), plain JSON. It is
    // undone, redone, drafted and restored together with the pixels. onext is called when undo / redo / restore changes it.
    ext: o.ext == null ? null : o.ext, ext0: JSON.stringify(o.ext == null ? null : o.ext), onext: o.onext || null,
    fi: 0, si: 0, sel: null, fl: null, undo: [], redo: [], seq: 0, mark: 0, ver: 0, open: null };
}
const peFrame = D => D.frames[D.fi];
const peTop = D => D.undo.length ? D.undo[D.undo.length - 1].id : 0;
const peDirty = D => peTop(D) !== D.mark;
function peSaved(D) { D.mark = peTop(D) }

// ----- undo / redo: an edit records the frames it touched, before and after -----
const PEHMAX = 300;
const peExtChanged = D => JSON.stringify(D.ext) !== D.ext0;
function peExtSet(D, json) { D.ext = JSON.parse(json); if (D.onext) { try { D.onext(D) } catch (e) {} } }
function peBegin(D, name, frames) { if (D.open) peEnd(D); D.open = { n: name, b: (frames || [D.fi]).map(f => [f, peCopy(D.frames[f])]), x: JSON.stringify(D.ext) } }
function peEnd(D) {
  const o = D.open; D.open = null; if (!o) return false;
  const ch = o.b.filter(([f, b]) => !peSame(b, D.frames[f])).map(([f, b]) => ({ f, b, a: peCopy(D.frames[f]) }));
  const xa = JSON.stringify(D.ext), xch = xa !== o.x; if (!ch.length && !xch) return false;
  D.undo.push({ id: ++D.seq, n: o.n, ch, xb: xch ? o.x : null, xa: xch ? xa : null }); if (D.undo.length > PEHMAX) D.undo.shift(); D.redo.length = 0; D.ver++; return true;
}
function peEdit(D, name, frames, fn) { peBegin(D, name, frames); fn(); return peEnd(D) }
function peUndo(D) {
  if (D.fl) { peFloatCancel(D); return 'Put back' } const u = D.undo.pop(); if (!u) return '';
  for (const c of u.ch) D.frames[c.f].d.set(c.b.d); D.redo.push(u); if (u.ch.length && !u.ch.some(c => c.f == D.fi)) D.fi = u.ch[0].f; D.sel = null; D.ver++; if (u.xb != null) peExtSet(D, u.xb); return u.n;
}
function peRedo(D) {
  if (D.fl) peDrop(D); const u = D.redo.pop(); if (!u) return '';
  for (const c of u.ch) D.frames[c.f].d.set(c.a.d); D.undo.push(u); if (u.ch.length && !u.ch.some(c => c.f == D.fi)) D.fi = u.ch[0].f; D.sel = null; D.ver++; if (u.xa != null) peExtSet(D, u.xa); return u.n;
}

// ----- selection: a mask over the frame, any shape, down to one pixel -----
function peSelFix(D, m) {
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, n = 0;
  for (let y = 0; y < D.h; y++) for (let x = 0; x < D.w; x++) if (m[y * D.w + x]) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
  D.sel = n ? { m, x0, y0, x1, y1, n } : null; return D.sel;
}
// how: 'new' (default), 'add' or 'sub'
function peSelBase(D, how) { return how == 'add' || how == 'sub' ? (D.sel ? new Uint8Array(D.sel.m) : new Uint8Array(D.w * D.h)) : new Uint8Array(D.w * D.h) }
function peSelRect(D, xa, ya, xb, yb, how) {
  const m = peSelBase(D, how), v = how == 'sub' ? 0 : 1, x0 = Math.max(0, Math.min(xa, xb)), x1 = Math.min(D.w - 1, Math.max(xa, xb)), y0 = Math.max(0, Math.min(ya, yb)), y1 = Math.min(D.h - 1, Math.max(ya, yb));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) m[y * D.w + x] = v; return peSelFix(D, m);
}
// freehand: every pixel the path crossed, plus every pixel whose centre is inside the closed path
function peSelPath(D, pts, how) {
  const m = peSelBase(D, how), v = how == 'sub' ? 0 : 1, n = pts.length; if (!n) return D.sel;
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; peLinePts(a[0], a[1], b[0], b[1], (x, y) => { if (x >= 0 && y >= 0 && x < D.w && y < D.h) m[y * D.w + x] = v }) }
  if (n > 2) for (let y = 0; y < D.h; y++) for (let x = 0; x < D.w; x++) {
    let ins = false; for (let i = 0, j = n - 1; i < n; j = i++) { const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1]; if ((yi > y) != (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins }
    if (ins) m[y * D.w + x] = v;
  }
  return peSelFix(D, m);
}
function peSelAll(D) { return peSelFix(D, new Uint8Array(D.w * D.h).fill(1)) }
function peSelNone(D) { if (D.fl) peDrop(D); D.sel = null }
const peIn = (D, x, y) => x >= 0 && y >= 0 && x < D.w && y < D.h && (!D.sel || D.sel.m[y * D.w + x] == 1);

// ----- drawing: all of it stays inside the selection when there is one -----
function peLinePts(x0, y0, x1, y1, f) { let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy; for (;;) { f(x0, y0); if (x0 == x1 && y0 == y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx } if (e2 <= dx) { e += dx; y0 += sy } } }
// a square brush of `size` source pixels; size 1 is exactly the pixel under the pointer
function peBrush(x, y, size, f) { const o = Math.floor((size - 1) / 2); for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) f(x - o + i, y - o + j) }
function peDot(D, x, y, c, size) { const b = peFrame(D); peBrush(x, y, size || 1, (i, j) => { if (peIn(D, i, j)) pePut(b, i, j, c) }) }
function peStroke(D, x0, y0, x1, y1, c, size) { peLinePts(x0, y0, x1, y1, (x, y) => peDot(D, x, y, c, size)) }
// fill the connected area of exactly the clicked colour
function peFill(D, x, y, c) {
  const b = peFrame(D), t = peGet(b, x, y); if (!t || !peIn(D, x, y) || peEq(t, c)) return 0;
  const st = [[x, y]], seen = new Uint8Array(D.w * D.h); let n = 0;
  while (st.length) { const [i, j] = st.pop(); if (!peIn(D, i, j) || seen[j * D.w + i]) continue; seen[j * D.w + i] = 1; if (!peEq(peGet(b, i, j), t)) continue; pePut(b, i, j, c); n++; st.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]) }
  return n;
}
// every pixel of exactly colour `from` becomes `to`, in the frames given (the current frame keeps to the selection)
function peReplace(D, frames, from, to) {
  let n = 0; for (const f of frames) { const b = D.frames[f]; for (let y = 0; y < D.h; y++) for (let x = 0; x < D.w; x++) { if (f == D.fi && !peIn(D, x, y)) continue; const p = peGet(b, x, y); if (p[3] && peEq(p, from)) { pePut(b, x, y, to); n++ } } } return n;
}
// a one-pixel outline in colour c around the drawing (around the selected part when there is a selection)
function peOutline(D, c) {
  const b = peFrame(D), on = (x, y) => x >= 0 && y >= 0 && x < D.w && y < D.h && b.d[(y * D.w + x) * 4 + 3] > 0 && (!D.sel || D.sel.m[y * D.w + x]), put = [];
  for (let y = 0; y < D.h; y++) for (let x = 0; x < D.w; x++) if (!b.d[(y * D.w + x) * 4 + 3] && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) put.push([x, y]);
  for (const [x, y] of put) pePut(b, x, y, c); return put.length;
}
// clear the selected pixels (or the whole frame)
function peClear(D) { const b = peFrame(D); let n = 0; for (let y = 0; y < D.h; y++) for (let x = 0; x < D.w; x++) if (peIn(D, x, y) && b.d[(y * D.w + x) * 4 + 3]) { pePut(b, x, y, [0, 0, 0, 0]); n++ } return n }
// back to the original: the selected pixels, the frame, or frames given
function peRevert(D, frames, selOnly) {
  let n = 0; for (const f of frames) { const b = D.frames[f], o = D.orig[f]; if (!o) continue; for (let y = 0; y < D.h; y++) for (let x = 0; x < D.w; x++) { if (selOnly && !peIn(D, x, y)) continue; const i = (y * D.w + x) * 4; if (b.d[i] != o.d[i] || b.d[i + 1] != o.d[i + 1] || b.d[i + 2] != o.d[i + 2] || b.d[i + 3] != o.d[i + 3]) { b.d[i] = o.d[i]; b.d[i + 1] = o.d[i + 1]; b.d[i + 2] = o.d[i + 2]; b.d[i + 3] = o.d[i + 3]; n++ } } } return n;
}
// how many pixels differ from the original (per frame list)
function peChanged(D, frames) { let n = 0; for (const f of frames) { const b = D.frames[f].d, o = D.orig[f] && D.orig[f].d; if (!o) continue; for (let i = 0; i < b.length; i += 4) if (b[i] != o[i] || b[i + 1] != o[i + 1] || b[i + 2] != o[i + 2] || b[i + 3] != o[i + 3]) n++ } return n }

// ----- the floating selection: lifted pixels that can be moved, resized, turned and flipped before they are put down -----
// fl = {f, before (the frame as it was), under (the frame without the lifted pixels), src (the lifted pixels, as lifted),
//       x, y (where its top-left sits now), w, h (its size now), rot (degrees), out (src at that size and angle), ox, oy (out's offset from x, y)}
function peLift(D, name) {
  if (D.fl) return D.fl; const b = peFrame(D);
  let x0 = 0, y0 = 0, x1 = D.w - 1, y1 = D.h - 1, m = null;
  if (D.sel) { ({ x0, y0, x1, y1, m } = D.sel) }
  else { x0 = 1e9; y0 = 1e9; x1 = -1; y1 = -1; for (let y = 0; y < D.h; y++) for (let x = 0; x < D.w; x++) if (b.d[(y * D.w + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y } if (x1 < 0) return null }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, src = peBuf(w, h), under = peCopy(b);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x0 + x, Y = y0 + y; if (m && !m[Y * D.w + X]) continue; const p = peGet(b, X, Y); if (!p[3]) continue; pePut(src, x, y, p); pePut(under, X, Y, [0, 0, 0, 0]) }
  D.fl = { f: D.fi, n: name || 'Move', before: peCopy(b), under, src, x: x0, y: y0, w, h, rot: 0, out: src, ox: 0, oy: 0 }; return D.fl;
}
// paste: the copied pixels float over the frame, at the place they were copied from (so a part lines up frame to frame)
function pePasteBuf(D, src, x, y) {
  if (D.fl) peDrop(D); const b = peFrame(D);
  D.fl = { f: D.fi, n: 'Paste', before: peCopy(b), under: peCopy(b), src: peCopy(src), x, y, w: src.w, h: src.h, rot: 0, out: src, ox: 0, oy: 0 }; D.sel = null; peFloatShow(D); return D.fl;
}
function peScale(s, w, h) { if (w == s.w && h == s.h) return s; const o = peBuf(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (Math.min(s.h - 1, Math.floor((y + .5) * s.h / h)) * s.w + Math.min(s.w - 1, Math.floor((x + .5) * s.w / w))) * 4, k = (y * w + x) * 4; o.d[k] = s.d[i]; o.d[k + 1] = s.d[i + 1]; o.d[k + 2] = s.d[i + 2]; o.d[k + 3] = s.d[i + 3] } return o }
function peFlipBuf(s, hz) { const o = peBuf(s.w, s.h); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4, k = ((hz ? y : s.h - 1 - y) * s.w + (hz ? s.w - 1 - x : x)) * 4; o.d[k] = s.d[i]; o.d[k + 1] = s.d[i + 1]; o.d[k + 2] = s.d[i + 2]; o.d[k + 3] = s.d[i + 3] } return o }
// quarter turns are exact; any other angle turns a smoothed-edge enlargement (the game's pxBig) and samples it back, which keeps
// one-pixel lines whole. Returns {b, dx, dy}: the turned picture and how far its top-left moved so its centre stays put.
function peTurn(s, deg) {
  deg = ((deg % 360) + 360) % 360; if (!deg) return { b: s, dx: 0, dy: 0 };
  if (deg % 90 == 0) {
    const q = deg / 90, W = q % 2 ? s.h : s.w, H = q % 2 ? s.w : s.h, o = peBuf(W, H);
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const nx = q == 1 ? s.h - 1 - y : q == 2 ? s.w - 1 - x : y, ny = q == 1 ? x : q == 2 ? s.h - 1 - y : s.w - 1 - x, i = (y * s.w + x) * 4, k = (ny * W + nx) * 4; o.d[k] = s.d[i]; o.d[k + 1] = s.d[i + 1]; o.d[k + 2] = s.d[i + 2]; o.d[k + 3] = s.d[i + 3] }
    return { b: o, dx: Math.floor((s.w - W) / 2), dy: Math.floor((s.h - H) / 2) };
  }
  const a = deg * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a), W = Math.ceil(Math.abs(s.w * c) + Math.abs(s.h * sn)), H = Math.ceil(Math.abs(s.w * sn) + Math.abs(s.h * c)), o = peBuf(W, H);
  let big = null, K = 1; try { if (typeof pxBig == 'function') { big = pxBig(s); K = 8 } } catch (e) { big = null } if (!big) { big = s; K = 1 }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = x + .5 - W / 2, dy = y + .5 - H / 2, sx = s.w / 2 + dx * c + dy * sn, sy = s.h / 2 - dx * sn + dy * c, bx = Math.floor(sx * K), by = Math.floor(sy * K);
    if (bx < 0 || by < 0 || bx >= big.w || by >= big.h) continue; const i = (by * big.w + bx) * 4; if (!big.d[i + 3]) continue;
    // the enlargement only smooths edges: take the colour and opacity of the source pixel it came from
    const p = peGet(s, Math.min(s.w - 1, Math.floor(sx)), Math.min(s.h - 1, Math.floor(sy))), k = (y * W + x) * 4; if (!p || !p[3]) { o.d[k] = big.d[i]; o.d[k + 1] = big.d[i + 1]; o.d[k + 2] = big.d[i + 2]; o.d[k + 3] = big.d[i + 3]; continue }
    o.d[k] = p[0]; o.d[k + 1] = p[1]; o.d[k + 2] = p[2]; o.d[k + 3] = p[3];
  }
  return { b: o, dx: Math.floor((s.w - W) / 2), dy: Math.floor((s.h - H) / 2) };
}
// rebuild what the floating selection looks like and draw it into its frame (so the canvas and the live preview both show it)
function peFloatShow(D) {
  const F = D.fl; if (!F) return; const sc = peScale(F.src, Math.max(1, F.w), Math.max(1, F.h)), t = peTurn(sc, F.rot); F.out = t.b; F.ox = t.dx; F.oy = t.dy;
  const b = D.frames[F.f]; b.d.set(F.under.d);
  for (let y = 0; y < F.out.h; y++) for (let x = 0; x < F.out.w; x++) { const p = peGet(F.out, x, y); if (p[3]) pePut(b, F.x + F.ox + x, F.y + F.oy + y, p) }
  D.ver++;
}
function peFloatMove(D, dx, dy) { const F = D.fl; if (!F) return; F.x += dx; F.y += dy; peFloatShow(D) }
function peFloatSize(D, x, y, w, h) { const F = D.fl; if (!F) return; F.x = x; F.y = y; F.w = Math.max(1, w | 0); F.h = Math.max(1, h | 0); peFloatShow(D) }
function peFloatRot(D, deg) { const F = D.fl; if (!F) return; F.rot = ((deg % 360) + 360) % 360; peFloatShow(D) }
function peFloatFlip(D, hz) { const F = D.fl; if (!F) return; F.src = peFlipBuf(F.src, hz); peFloatShow(D) }
// put the floating selection down: one undo step, and the selection becomes what was put down
function peDrop(D) {
  const F = D.fl; if (!F) return false; D.fl = null; const b = D.frames[F.f], m = new Uint8Array(D.w * D.h);
  for (let y = 0; y < F.out.h; y++) for (let x = 0; x < F.out.w; x++) { const X = F.x + F.ox + x, Y = F.y + F.oy + y; if (X >= 0 && Y >= 0 && X < D.w && Y < D.h && F.out.d[(y * F.out.w + x) * 4 + 3]) m[Y * D.w + X] = 1 }
  const fi = D.fi; D.fi = F.f; peSelFix(D, m); D.fi = fi; if (fi != F.f) D.sel = null;
  if (peSame(F.before, b)) return false; D.undo.push({ id: ++D.seq, n: F.n, ch: [{ f: F.f, b: F.before, a: peCopy(b) }] }); if (D.undo.length > PEHMAX) D.undo.shift(); D.redo.length = 0; D.ver++; return true;
}
function peFloatCancel(D) { const F = D.fl; if (!F) return; D.fl = null; D.frames[F.f].d.set(F.before.d); D.ver++ }
// the name of the floating selection's undo step follows what was last done to it
function peFloatName(D, n) { if (D.fl && D.fl.n != 'Paste') D.fl.n = n }

// ----- clipboard (shared by every open document, so a part can be copied from one frame, direction or asset to another) -----
let PECLIP = null;
function peCopySel(D) {
  if (D.fl) { PECLIP = { b: peCopy(D.fl.out), x: D.fl.x + D.fl.ox, y: D.fl.y + D.fl.oy }; return PECLIP }
  const b = peFrame(D), S_ = D.sel || { x0: 0, y0: 0, x1: D.w - 1, y1: D.h - 1, m: null }, w = S_.x1 - S_.x0 + 1, h = S_.y1 - S_.y0 + 1, o = peBuf(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (S_.m && !S_.m[(S_.y0 + y) * D.w + S_.x0 + x]) continue; const p = peGet(b, S_.x0 + x, S_.y0 + y); if (p[3]) pePut(o, x, y, p) }
  PECLIP = { b: o, x: S_.x0, y: S_.y0 }; return PECLIP;
}
function peCut(D) { if (D.fl) { peCopySel(D); const F = D.fl; D.fl = null; D.frames[F.f].d.set(F.under.d); if (!peSame(F.before, D.frames[F.f])) { D.undo.push({ id: ++D.seq, n: 'Cut', ch: [{ f: F.f, b: F.before, a: peCopy(D.frames[F.f]) }] }); D.redo.length = 0 } D.ver++; D.sel = null; return true } peCopySel(D); return peEdit(D, 'Cut', null, () => peClear(D)) }
function pePaste(D) { if (!PECLIP) return null; return pePasteBuf(D, PECLIP.b, PECLIP.x, PECLIP.y) }
// a whole frame onto another (frame to frame, direction to direction); mirror flips it left-right on the way
function peFrameCopy(D, from, to, mirror) { return peEdit(D, mirror ? 'Mirror frame' : 'Copy frame', [to], () => { const s = mirror ? peFlipBuf(D.frames[from], 1) : D.frames[from]; D.frames[to].d.set(s.d) }) }
// swap two frames (reordering a strip, one step at a time)
function peFrameSwap(D, a, b) { return peEdit(D, 'Reorder frames', [a, b], () => { const t = new Uint8ClampedArray(D.frames[a].d); D.frames[a].d.set(D.frames[b].d); D.frames[b].d.set(t) }) }
// a frame with every pixel pulled toward one colour (see-through neighbours are tinted so they can be told apart)
function peTintBuf(b, c, k) { const o = peCopy(b), d = o.d; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { d[i] += (c[0] - d[i]) * k; d[i + 1] += (c[1] - d[i + 1]) * k; d[i + 2] += (c[2] - d[i + 2]) * k } return o }
