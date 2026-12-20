//# editor/points.js — the points of a path, of the boss road graph and of a polygon collision shape, all edited the same way:
//# click a point to select it, Shift+click for more, drag a box over points, drag them (the point you hold lands on the snap and
//# the others keep their places round it), nudge them with the arrow keys, remove them (Alt+click, Delete), add one (double-click
//# a line; on the road graph that splits the road in two). Which modifier does what comes from EDMOUSE (editor/editor-keys.js).
// A point set is {k:'path'|'graph'|'poly', o, min, max, closed}. All three keep their points as offsets from o.x,o.y: a path's and
// the road graph's first point is their x,y itself (moving it leaves the others where they are); a polygon's points are offsets
// from the prop or vehicle it belongs to (moving them never moves the prop).
// the point set being edited: one selected path or road graph (its points always show), or the polygon shape being edited
function edPS() {
  const E = ED; if (!E || !E.d) return null;
  const so = edShapeObj(); if (so && so.sh.t == 'p') return { k: 'poly', o: so, min: 3, max: CMPOLYMAX, closed: 1 };
  const s = edOne(); if (!s || edLockIt(s) || !s.o.pts) return null;
  if (s.t == 'l') { const T = cmPath(s.o.p), c_ = !!(T && T.closed); return { k: 'path', o: s.o, min: c_ ? 3 : 2, max: 400, closed: c_ } }
  if (s.t == 'f') return { k: 'graph', o: s.o, min: 1, max: 400, closed: 0 };
  return null;
}
const edPSpts = ps => ps.k == 'poly' ? ps.o.sh.pts : ps.o.pts;
function edPSabs(ps) { const o = ps.o; return edPSpts(ps).map(p => [o.x + p[0], o.y + p[1]]) }
// put the points back from world positions
function edPSput(ps, A) {
  const o = ps.o;
  if (ps.k == 'poly') { o.sh.pts = A.map(p => [cmR1(p[0] - o.x), cmR1(p[1] - o.y)]); return }
  o.x = cmR1(A[0][0]); o.y = cmR1(A[0][1]); o.pts = A.map(p => [cmR1(p[0] - o.x), cmR1(p[1] - o.y)]);
}
// the points selected (indices), for this point set only
function edPSsel(ps) { const P = ED && ED.pts; if (!ps || !P || P.o !== ps.o) return []; const n = edPSpts(ps).length; return P.I.filter(i => i >= 0 && i < n) }
function edPSset(ps, I) { const E = ED; E.pts = ps && I.length ? { o: ps.o, I: [...new Set(I)].sort((a, b) => a - b) } : null; E.need = 1; edStatus(); edRight() }
// the point under a screen position: {ps, i}
function edPSHit(sx, sy) { const ps = edPS(); if (!ps) return null; const A = edPSabs(ps); for (let i = A.length - 1; i >= 0; i--) if (Math.abs(edSX(A[i][0]) - sx) <= 7 && Math.abs(edSY(A[i][1]) - sy) <= 7) return { ps, i }; return null }
// the nearest place on one of its lines to (x,y): {i, at, d}. i: where a new point goes (path, polygon) or which road (graph)
function edPSNear(ps, x, y) {
  const A = edPSabs(ps); let b = null;
  const seg = (p, q, i) => { const dx = q[0] - p[0], dy = q[1] - p[1], L = dx * dx + dy * dy, t = cl(L ? ((x - p[0]) * dx + (y - p[1]) * dy) / L : 0, 0, 1), px = p[0] + dx * t, py = p[1] + dy * t, d = Math.hypot(px - x, py - y); if (!b || d < b.d) b = { i, at: [px, py], d } };
  if (ps.k == 'graph') (ps.o.e || []).forEach((e, k) => { if (A[e[0]] && A[e[1]]) seg(A[e[0]], A[e[1]], k) });
  else { const n = A.length + (ps.closed ? 1 : 0); for (let i = 1; i < n; i++) seg(A[i - 1], A[i % A.length], i) }
  return b;
}
// snap a point of this set: a path's or the road graph's to the grid, a polygon's to the shape step
function edPSsnap(ps, x, y) { return ps.k == 'poly' ? { x: edSnapS(x), y: edSnapS(y) } : edSnapPt(x, y) }
// add a point on the line nearest (x,y) (a double-click): 1 if one was added
function edPSIns(ps, x, y) {
  const E = ED, o = ps.o; if (edPSpts(ps).length >= ps.max) { edToast('It can have up to ' + ps.max + ' points'); return 0 }
  const b = edPSNear(ps, x, y), tol = ps.k == 'path' ? Math.max(14, (o.w || 10) / 2 + 8) : Math.max(10 / E.cam.z, 3); if (!b || b.d > tol) return 0;
  const q = edPSsnap(ps, b.at[0], b.at[1]); let ni = 0;
  edMut('Add a point', [o], () => { const A = edPSabs(ps); if (ps.k == 'graph') { ni = A.length; A.push([q.x, q.y]); const e = o.e[b.i]; o.e.splice(b.i, 1, [e[0], ni], [ni, e[1]]) } else { ni = b.i; A.splice(b.i, 0, [q.x, q.y]) } edPSput(ps, A) });
  edPSset(ps, [ni]); return 1;
}
// remove points (one undo step); the road graph loses the roads that met there
function edPSDel(ps, I) {
  const o = ps.o, n = edPSpts(ps).length; I = [...new Set(I)].filter(i => i >= 0 && i < n); if (!I.length) return 0;
  if (n - I.length < ps.min) { edToast(ps.k == 'poly' ? 'A polygon shape needs at least 3 points' : 'It needs at least ' + ps.min + ' point' + (ps.min > 1 ? 's' : '')); return 0 }
  edMut(I.length > 1 ? 'Remove ' + I.length + ' points' : 'Remove a point', [o], () => {
    const A = edPSabs(ps), drop = new Set(I), map = []; let k = 0; for (let i = 0; i < A.length; i++) map[i] = drop.has(i) ? -1 : k++;
    if (ps.k == 'graph') o.e = (o.e || []).filter(e => map[e[0]] >= 0 && map[e[1]] >= 0).map(e => [map[e[0]], map[e[1]]]);
    edPSput(ps, A.filter((_, i) => !drop.has(i)));
  });
  edPSset(ps, []); return 1;
}
function edPSNudge(ps, I, dx, dy) { edMut(I.length > 1 ? 'Move ' + I.length + ' points' : 'Move a point', [ps.o], () => { const A = edPSabs(ps); for (const i of I) A[i] = [A[i][0] + dx, A[i][1] + dy]; edPSput(ps, A) }) }
// a box dragged over points selects them (add: Shift); 0 when the box has none of them
function edPSBox(ps, r, add) { const I = []; edPSabs(ps).forEach((p, i) => { if (p[0] >= r.x && p[0] <= r.x + r.w && p[1] >= r.y && p[1] <= r.y + r.h) I.push(i) }); if (!I.length) return 0; edPSset(ps, add ? edPSsel(ps).concat(I) : I); return 1 }
// a press on a point: Alt removes it, Shift adds it to (or takes it from) the points selected, else it is held to be dragged
function edPSDown(e, h, p, wx, wy) {
  const E = ED, ps = h.ps, i = h.i;
  if (edMod('ptdel', e)) { edPSDel(ps, [i]); return }
  let S = edPSsel(ps); if (edMod('ptadd', e)) { edPSset(ps, S.includes(i) ? S.filter(k => k != i) : S.concat([i])); return }
  if (!S.includes(i)) { S = [i]; edPSset(ps, S) }
  const A = edPSabs(ps); E.drag = { t: 'pt', ps, I: S, i, A0: A, B: edClone(ps.o), g: [A[i][0] - wx, A[i][1] - wy], sx: p.x, sy: p.y, go: 0, m: 0 };
}
function edPSMove(D_, p, wx, wy) {
  if (!D_.go) { if (Math.hypot(p.x - D_.sx, p.y - D_.sy) < EDDZ) return; D_.go = 1 }
  const ps = D_.ps, a = D_.A0[D_.i], q = edPSsnap(ps, wx + D_.g[0], wy + D_.g[1]), dx = q.x - a[0], dy = q.y - a[1];
  edPSput(ps, D_.A0.map((pt, k) => D_.I.includes(k) ? [pt[0] + dx, pt[1] + dy] : pt)); D_.m = dx || dy ? 1 : 0; D_.d = [dx, dy]; ED.mmNeed = 1;
}
function edPSUp(D_) { if (!D_.m) return; const o = D_.ps.o, B = D_.B, A = edClone(o); hPush({ n: D_.I.length > 1 ? 'Move ' + D_.I.length + ' points' : 'Move a point', undo() { edRestore(o, B) }, redo() { edRestore(o, A) } }) }
// the handles: selected points bigger and white
function edPSDraw(g) {
  const ps = edPS(); if (!ps) return; const S = new Set(edPSsel(ps));
  edPSabs(ps).forEach((p, i) => { const sx = edSX(p[0]), sy = edSY(p[1]), on = S.has(i), r = on ? 6 : 5; g.fillStyle = '#16111c'; g.fillRect(sx - r, sy - r, r * 2, r * 2); g.fillStyle = on ? '#ffffff' : '#4ae0ff'; g.fillRect(sx - r + 1, sy - r + 1, r * 2 - 2, r * 2 - 2); if (on) { g.fillStyle = '#16111c'; g.fillRect(sx - 1, sy - 1, 2, 2) } });
}
// one point selected: its position in the panel, to type exactly (world for paths and the road graph, from the prop for a polygon)
function edPSFieldsHTML() {
  const ps = edPS(); if (!ps) return ''; const I = edPSsel(ps), n = edPSpts(ps).length;
  let h = `<h4>Points</h4><p class=edhint>${n} point${n > 1 ? 's' : ''}${I.length ? ' · ' + I.length + ' selected' : ''}. ${edHintsOf('Points').join(' · ')} · arrows nudge · Delete removes.</p>`;
  if (I.length == 1) { const i = I[0], P = ps.k == 'poly' ? edPSpts(ps)[i] : edPSabs(ps)[i], t = ps.k == 'poly' ? 'From the prop\'s position' : 'On the map'; h += edPNum('Point ' + (i + 1) + ' X', 'ptx', P[0], .1, t) + edPNum('Point ' + (i + 1) + ' Y', 'pty', P[1], .1, t) }
  return h;
}
// the X or Y typed for the one point selected
function edPSField(f, v) {
  const ps = edPS(), I = ps ? edPSsel(ps) : []; if (I.length != 1 || !isFinite(v)) return edRight(); const i = I[0], k = f == 'ptx' ? 0 : 1;
  edMut('Move a point', [ps.o], () => { const A = edPSabs(ps); A[i][k] = ps.k == 'poly' ? (k ? ps.o.y : ps.o.x) + v : v; edPSput(ps, A) });
}
// the old names (kept for other code and the tests): one point of a selected path or road graph
function edPtObj() { const ps = edPS(); return ps && ps.k != 'poly' ? ps.o : null }
function edPtHandles(o) { return o && o.pts ? o.pts.map((p, i) => ['p' + i, o.x + p[0], o.y + p[1]]) : [] }
function edPtHandleAt(sx, sy) { const h = edPSHit(sx, sy); return h && h.ps.k != 'poly' ? { o: h.ps.o, i: h.i } : null }
const edPSof = o => o.f ? { k: 'graph', o, min: 1, max: 400, closed: 0 } : (T => ({ k: 'path', o, min: T && T.closed ? 3 : 2, max: 400, closed: !!(T && T.closed) }))(cmPath(o.p));
function edPtDel(o, i) { return edPSDel(edPSof(o), [i]) }
function edPtInsert(o, x, y) { return edPSIns(edPSof(o), x, y) }

// ---------- collision shape: nudging, and polygons ----------
// move the whole shape (arrow keys while editing it)
function edShapeNudge(o, dx, dy) { edMut('Change collision shape', [o], () => { const s = o.sh; if (s.t == 'p') s.pts = s.pts.map(p => [cmR1(p[0] + dx), cmR1(p[1] + dy)]); else { s.x = cmR1(s.x + dx); s.y = cmR1(s.y + dy) } }) }
// a polygon matching a box (its corners) or a circle (eight points round it)
function edPolyFrom(s) {
  if (s.t == 'c') { const P = []; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; P.push([cmR1(s.x + Math.cos(a) * s.r), cmR1(s.y + Math.sin(a) * s.r)]) } return { t: 'p', pts: P } }
  return { t: 'p', pts: [[s.x, s.y], [cmR1(s.x + s.w), s.y], [cmR1(s.x + s.w), cmR1(s.y + s.h)], [s.x, cmR1(s.y + s.h)]] };
}
