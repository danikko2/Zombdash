// Rooms cut out of solid rock (first used for Iron Throat, tools/gen/section5-throat.js): one names the floors and the openings between them; the walls are worked out.
// For maps that are all inside: a base in a mountain, a mine, a cellar. Plain Node, no packages.
//   const K = carve({width: 4096, height: 4096, grid: 8, wall: 24});
//   K.room('mess', [x0, y0, x1, y1], {look: 'mess', n: 'MESS HALL', cut: 120})       a floor; cut: px taken off all four corners at 45 degrees (or [nw, ne, se, sw])
//   K.neck('d4', [x0, y0, x1, y1], {door: 'rdoor', …})                               an opening through a wall: floor as well, as wide as its door
//   K.pane('w1', [x0, y0, x1, y1], {style: 'glass'})                                 a stretch of wall one sees through (it stays a wall)
//   K.pillar([x0, y0, x1, y1])                                                       a piece of wall standing free in a room
//   K.build() → {walls: [{x, y, w, h, k}], solid: […], stairs: […], corners: […]}    walls: the lining, `wall` px thick round every floor, one box per pair of spaces it parts
//                                                                                     (so each side of a box looks into one space: it can be painted by that space's look);
//                                                                                     solid: the rock behind it, in large boxes; stairs: small boxes under the slanted corners;
//                                                                                     corners: {x, y, c, q}: the slanted corners themselves (x, y the corner of the box, c the cut, q nw ne se sw)
//   K.check() → lines of text: spaces that overlap, stand too near each other, openings that join nothing or are not where a wall is
//   K.at(x, y) → the space a point lies in (or null);  K.S: all of them, in order
'use strict';
function carve(o) {
  const G = o.grid || 8, T = o.wall || 24, W = o.width, H = o.height, nx = Math.round(W / G), ny = Math.round(H / G), t = Math.round(T / G), S = [], P = [], PL = [], id = {};
  const add = (kind, name, b, q = {}) => { if (id[name]) throw new Error('two spaces called ' + name); for (const v of b) if (v % G) throw new Error(name + ': ' + v + ' is not on the grid of ' + G); const s = Object.assign({ id: name, kind, x0: b[0], y0: b[1], x1: b[2], y1: b[3] }, q); if (s.cut && !Array.isArray(s.cut)) s.cut = [s.cut, s.cut, s.cut, s.cut]; id[name] = s; (kind === 'pane' ? P : S).push(s); return s; };
  // how far a point is inside a slanted corner of a space (above 0: in the rock)
  const inCut = (s, x, y) => { if (!s.cut) return 0; const [a, b, c, d] = s.cut, l = x - s.x0, r = s.x1 - x, u = y - s.y0, v = s.y1 - y; return Math.max(a && a - l - u, b && b - r - u, c && c - r - v, d && d - l - v); };
  let F = null, D = null, WN = null;
  function grid() {
    if (F) return; F = new Int16Array(nx * ny); D = new Uint8Array(nx * ny); WN = new Int16Array(nx * ny);
    S.forEach((s, k) => { for (let j = Math.max(0, s.y0 / G); j < Math.min(ny, s.y1 / G); j++)for (let i = Math.max(0, s.x0 / G); i < Math.min(nx, s.x1 / G); i++) { const c = j * nx + i, x = i * G + G / 2, y = j * G + G / 2; if (inCut(s, x, y) > 0) { if (!F[c]) D[c] = 1; continue; } F[c] = k + 1; D[c] = 0; } });
    P.forEach((s, k) => { for (let j = s.y0 / G; j < s.y1 / G; j++)for (let i = s.x0 / G; i < s.x1 / G; i++) { WN[j * nx + i] = k + 1; F[j * nx + i] = 0; } });
    PL.forEach(b => { for (let j = b[1] / G; j < b[3] / G; j++)for (let i = b[0] / G; i < b[2] / G; i++)F[j * nx + i] = 0; });
  }
  const at = (x, y) => { grid(); const i = Math.floor(x / G), j = Math.floor(y / G); if (i < 0 || j < 0 || i >= nx || j >= ny) return null; const k = F[j * nx + i]; return k ? S[k - 1] : null; };
  function build() {
    grid(); const typ = new Uint8Array(nx * ny), key = new Array(nx * ny), used = new Uint8Array(nx * ny), walls = [], solid = [], stairs = [], corners = [];
    const see = (i, j, di, dj) => { for (let d = 1; d <= t; d++) { const a = i + di * d, b = j + dj * d; if (a < 0 || b < 0 || a >= nx || b >= ny) return 0; const c = b * nx + a; if (F[c]) return F[c]; if (WN[c]) return 0; } return 0; };
    // the first floor beyond the lining, when the whole wall is no thicker than twice the lining
    const far = (i, j, di, dj) => { let b = 1; while (b <= t && !F[(j - dj * b) * nx + i - di * b]) b++; for (let e = 1; e + b - 1 <= 2 * t; e++) { const x = i + di * e, y = j + dj * e; if (x < 0 || y < 0 || x >= nx || y >= ny) return 0; const c = y * nx + x; if (WN[c]) return 0; if (F[c]) return F[c]; } return 0; };
    for (let j = 0; j < ny; j++)for (let i = 0; i < nx; i++) {
      const c = j * nx + i; if (F[c]) continue; if (WN[c]) { typ[c] = 9; continue; } if (D[c]) { typ[c] = 5; continue; }
      let u = see(i, j, 0, -1), d = see(i, j, 0, 1), l = see(i, j, -1, 0), r = see(i, j, 1, 0);
      // (two rooms up to twice the lining apart: one thick wall between them, not two back to back)
      if (u && !d) d = far(i, j, 0, 1); else if (d && !u) u = far(i, j, 0, -1); if (l && !r) r = far(i, j, 1, 0); else if (r && !l) l = far(i, j, -1, 0);
      if (u || d) { if (l && r && !(u && d)) { typ[c] = 2; key[c] = l + '|' + r; } else { typ[c] = 1; key[c] = u + '|' + d; } } else if (l || r) { typ[c] = 2; key[c] = l + '|' + r; }
      else { let n = 0; for (let b = -t; b <= t && !n; b++)for (let a = -t; a <= t && !n; a++) { const p = i + a, q = j + b; if (p >= 0 && q >= 0 && p < nx && q < ny && F[q * nx + p]) n = 1; } if (n) { typ[c] = 3; key[c] = 'c'; } else typ[c] = 4; }
    }
    const take = (ty, across, out) => {
      const go = (i, j) => { const c = j * nx + i; if (used[c] || typ[c] !== ty) return; const k = key[c], ok = (a, b) => a < nx && b < ny && !used[b * nx + a] && typ[b * nx + a] === ty && key[b * nx + a] === k; let w = 1, h = 1;
        if (across) { while (ok(i + w, j)) w++; for (; ;) { let y = 1; for (let a = 0; a < w; a++)if (!ok(i + a, j + h)) { y = 0; break; } if (!y) break; h++; } } else { while (ok(i, j + h)) h++; for (; ;) { let y = 1; for (let b = 0; b < h; b++)if (!ok(i + w, j + b)) { y = 0; break; } if (!y) break; w++; } }
        for (let b = 0; b < h; b++)for (let a = 0; a < w; a++)used[(j + b) * nx + i + a] = 1; out.push({ x: i * G, y: j * G, w: w * G, h: h * G, k: k || '' }); };
      if (across) for (let j = 0; j < ny; j++)for (let i = 0; i < nx; i++)go(i, j); else for (let i = 0; i < nx; i++)for (let j = 0; j < ny; j++)go(i, j);
    };
    take(1, 1, walls); take(2, 0, walls); take(3, 1, walls);
    // the rock: the largest box first
    { const free = new Uint8Array(nx * ny); let left = 0; for (let c = 0; c < nx * ny; c++)if (typ[c] === 4) { free[c] = 1; left++; }
      const hgt = new Int32Array(nx); while (left > 0) { hgt.fill(0); let best = null; for (let j = 0; j < ny; j++) { const st = []; for (let i = 0; i <= nx; i++) { const h = i < nx ? (hgt[i] = free[j * nx + i] ? hgt[i] + 1 : 0) : 0; let s = i; while (st.length && st[st.length - 1][1] >= h) { const [a, b] = st.pop(); const A = b * (i - a); if (b && (!best || A > best[0])) best = [A, a, j - b + 1, i - a, b]; s = a; } st.push([s, h]); } } if (!best) break; const [, a, b, w, h] = best; for (let q = b; q < b + h; q++)for (let p = a; p < a + w; p++)free[q * nx + p] = 0; left -= w * h; solid.push({ x: a * G, y: b * G, w: w * G, h: h * G }); } }
    // under the slanted corners: rows of small boxes, their inner ends on the slant
    for (const s of S) if (s.cut) s.cut.forEach((c, q) => { if (!c) return; const e = q === 1 || q === 2, b = q > 1; corners.push({ id: s.id, x: e ? s.x1 : s.x0, y: b ? s.y1 : s.y0, c, q }); for (let d = 0; d < c; d += G) { const w = c - d, y = b ? s.y1 - d - G : s.y0 + d; stairs.push({ x: e ? s.x1 - w : s.x0, y, w, h: G }); } });
    return { walls, solid, stairs, corners, panes: P, pillars: PL };
  }
  function check() {
    const out = [], gap = (a, b) => [Math.max(a.x0 - b.x1, b.x0 - a.x1), Math.max(a.y0 - b.y1, b.y0 - a.y1)], R = S.filter(s => s.kind === 'room'), N = S.filter(s => s.kind === 'neck');
    for (let i = 0; i < R.length; i++)for (let j = i + 1; j < R.length; j++) { const [x, y] = gap(R[i], R[j]), m = Math.max(x, y); if (m < 0) { if (!(R[i].over || []).includes(R[j].id) && !(R[j].over || []).includes(R[i].id)) out.push(R[i].id + ' and ' + R[j].id + ' overlap'); } else if (m > 0 && m < T && x < T && y < T) out.push(R[i].id + ' and ' + R[j].id + ' are only ' + m + ' px apart'); }
    for (const n of N) { const hz = n.along ? n.along === 'x' : n.x1 - n.x0 < n.y1 - n.y0, m = [(n.x0 + n.x1) / 2, (n.y0 + n.y1) / 2], a = hz ? at(n.x0 - 4, m[1]) : at(m[0], n.y0 - 4), b = hz ? at(n.x1 + 4, m[1]) : at(m[0], n.y1 + 4); n.a = a && a.id; n.b = b && b.id; if (!a || !b) out.push('opening ' + n.id + ' joins ' + (a ? a.id : 'nothing') + ' and ' + (b ? b.id : 'nothing'));
      for (const e of [-1, 1]) for (const v of [2, 10]) { const p = hz ? [m[0], e < 0 ? n.y0 - v : n.y1 + v] : [e < 0 ? n.x0 - v : n.x1 + v, m[1]], q = at(...p); if (q && !n.wide) { out.push('opening ' + n.id + ' has no wall beside it at ' + p.join(',')); break; } } }
    for (const s of S.concat(P)) if (s.x1 <= s.x0 || s.y1 <= s.y0) out.push(s.id + ' has no size');
    return out;
  }
  return { room: (n, b, q) => add('room', n, b, q), neck: (n, b, q) => add('neck', n, b, q), pane: (n, b, q) => add('pane', n, b, q), pillar: b => PL.push(b), build, check, at, S, P, PL, id, inCut, G, T, W, H };
}
module.exports = { carve };
