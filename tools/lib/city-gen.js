// Writing a city map as data (first used for Urban Outskirts, tools/gen/section3-urban.js): streets that bend, with their sidewalks and flared mouths where they
// meet; buildings made of rooms, their walls worked out from the rooms' edges; furniture put against a wall by naming the wall; and the checks that show at once
// what stands in a wall, in a doorway or in the street. Plain Node, no packages; the game's own code (the built index.html) is asked for sizes and for the walk grid.
//   const C = city({id, name, description, width, height, ground, lighting, created});
//   C.zone('gc')                               what is added from here on gets ids that start with gc (gcp1, gcw2 …: they stay the same when another zone changes)
//   C.prop(kind, x, y, {rot, color, text, var, …})  C.car(kind, x, y, rot, {…})  C.decal(…)  C.fx(…)  C.area(kind, x, y, w, h, {…})  C.path(kind, points, {…})
//   C.feature(kind, x, y, w, h, options)  C.wall(x, y, w, h, style, color)
//   C.street('mill', points, {w, walk, cl, rank, s})   a road (s: its surface, 'worn' unless said: 'dark' for a new one) and its sidewalks along a smooth curve (rank 0 lies over 1 …: a side street ends under the one it meets); C.meet('kiln', 'end', 'mill') opens its mouth onto another street
//   C.edge('mill', x, side)                    where a street's outer edge (its sidewalk's) is at x: y; side 'n' or 's' (C.edgeX for a street that runs north-south)
//   C.beside('mill', d, off)                   the point d px along a street and off px from its middle (+ to the right of its way), with its angle
//   C.building('gc', {style, rooms: {hall: [x, y, w, h, look]}, open: [[room, side, at, width, style, colour]…], roofs: [[x, y, w, h, options]…]})
//   C.top('gc', 0, [['tank', 60, 40] …])       pieces on roof number 0 of a building
//   C.fit('gc.hall', [['n', 'bed', 30, {…}] …])   furniture with its back to that side of the room; at: px along the wall from its west or north end (negative: from the other);
//                                              ['c', kind, [x, y]]: free in the room. It slides on from there until it stands in no doorway and in nothing else
//   C.done()                                   the map, in the order the game's own writer gives it; C.check(map) → what is wrong, as lines of text
'use strict';
const path = require('path'), { smooth } = require('../map-plan');
const NAMES = ['CMFTB', 'CMFTBM', 'OB', 'cmRead', 'cmWrite', 'cmLint', 'cmFtObjBoxes', 'cmVeh', 'cmPathBoxes', 'cmAreaBoxes', 'CMWI', 'cmDoorBlocks', 'cmPolyIn'];
let G = null;
function game(html) { return G || (G = require('./headless').loadGame({ html: html || path.join(__dirname, '../../index.html'), expose: NAMES })); }

// ---------- lines ----------
const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const offset = (P, d) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = len(a, b) || 1; return [p[0] - (b[1] - a[1]) / l * d, p[1] + (b[0] - a[0]) / l * d]; });
// how far a point is from a line, where on it (s: px along it), and on which side (+ right of its way)
function nearest(P, x, y) { let best = null, run = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = len(a, b); if (!l) continue; let t = ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (l * l); t = Math.max(0, Math.min(1, t)); const q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], d = Math.hypot(x - q[0], y - q[1]); if (!best || d < best.d) best = { d, s: run + l * t, q, side: Math.sign((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) }; run += l; } return best; }
function along(P, s) { let run = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = len(a, b); if (run + l >= s || i === P.length - 1) { const t = l ? (s - run) / l : 0; return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, a: Math.atan2(b[1] - a[1], b[0] - a[0]) }; } run += l; } }
const length = P => { let l = 0; for (let i = 1; i < P.length; i++)l += len(P[i - 1], P[i]); return l; };
function crossing(P, Q) { for (let i = 1; i < P.length; i++)for (let j = 1; j < Q.length; j++) { const a = P[i - 1], b = P[i], c = Q[j - 1], d = Q[j], u = [b[0] - a[0], b[1] - a[1]], v = [d[0] - c[0], d[1] - c[1]], k = u[0] * v[1] - u[1] * v[0]; if (Math.abs(k) < 1e-9) continue; const t = ((c[0] - a[0]) * v[1] - (c[1] - a[1]) * v[0]) / k, s = ((c[0] - a[0]) * u[1] - (c[1] - a[1]) * u[0]) / k; if (t >= 0 && t <= 1 && s >= 0 && s <= 1) return [a[0] + u[0] * t, a[1] + u[1] * t]; } return null; }

function city(o) {
  const T = 32, W = o.width * T, H = o.height * T, M = { props: [], vehicles: [], decals: [], effects: [], areas: [], paths: [], features: [], walls: [] }, N = {}, S = {}, RM = {}, BD = {}, notes = [];
  let Z = 'm'; const LT = { props: 'p', vehicles: 'v', decals: 'd', effects: 'x', areas: 'a', paths: 'l', features: 'f', walls: 'w' };
  const R1 = v => Math.round(v * 10) / 10;
  const add = (list, q) => { const k = Z + LT[list]; N[k] = (N[k] || 0) + 1; const it = Object.assign({ id: q.id || k + N[k] }, q); for (const f in it) if (it[f] === undefined) delete it[f]; M[list].push(it); return it; };
  // the same "random" number every time for the same thing: a street's litter doesn't move when something else is added
  const rnd = (...a) => { let h = 2166136261; for (const c of a.join('|')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const C = { W, H, M, S, rooms: RM, buildings: BD, rnd, offset, along, nearest, length, crossing, notes,
    zone(z) { Z = z; return C; }, get id() { return Z; },
    prop: (kind, x, y, q = {}) => add('props', { kind, x: R1(x), y: R1(y), ...q }),
    car: (kind, x, y, rot, q = {}) => add('vehicles', { kind, x: R1(x), y: R1(y), rot, ...q }),
    decal: (kind, x, y, q = {}) => add('decals', { kind, x: R1(x), y: R1(y), ...q }),
    fx: (kind, x, y, q = {}) => add('effects', { kind, x: R1(x), y: R1(y), ...q }),
    area: (kind, x, y, w, h, q = {}) => add('areas', { kind, x, y, w, h, ...q }),
    path: (kind, points, q = {}) => add('paths', { kind, points: points.map(p => [Math.round(p[0]), Math.round(p[1])]), ...q }),
    feature: (kind, x, y, w, h, options, q = {}) => add('features', { kind, x, y, w, h, options, ...q }),
    wall: (x, y, w, h, style, color) => add('walls', { x: R1(x), y: R1(y), w: R1(w), h: R1(h), style, color }),
    // ---------- streets ----------
    // a sidewalk on each side, a little way under the road; roads lie over every sidewalk, a main street over the side streets that end in it (main: 1)
    street(name, points, q = {}) {
      const w = q.w || 104, k = q.walk == null ? 30 : q.walk, P = smooth(points, false); S[name] = { name, P, w, k, R: w / 2 + k, L: length(P) };
      if (k) for (const d of [-1, 1]) { const E = offset(P, d * (w / 2 + k / 2 - 3)), n = Math.max(2, Math.round(length(E) / 34)); C.path('walk', Array.from({ length: n + 1 }, (_, i) => { const e = along(E, length(E) * i / n); return [e.x, e.y]; }), { width: k + 6, color: q.walkColor || '#aaa498', order: 2, sharp: true }); }
      add('paths', { kind: 'road', points, width: w, options: { cl: q.cl || 'dash', lanes: 1, curb: 1, ...(q.s ? { s: q.s } : { fade: 1, s: 'worn' }) }, order: 12 - (q.rank || (q.main ? 0 : 3)) }); return S[name];
    },
    // the end of one street opens into another: its asphalt over the other's kerb, the kerb round both corners (r: how round)
    meet(side, end, main, r = 34) {
      const A = S[side], B = S[main], P = end === 'start' ? A.P : A.P.slice().reverse(), sd = nearest(B.P, along(P, 160).x, along(P, 160).y).side, E = offset(B.P, sd * (B.w / 2)), pts = [], arcs = [];
      for (const k of [1, -1]) { const e = offset(P, k * A.w / 2), X = crossing(e, E); if (!X) { notes.push('no corner: ' + side + ' ' + end + ' at ' + main + ' ' + k); continue; } const a = nearest(e, ...X).s, b = nearest(E, ...X).s, p2 = along(e, a + r), away = nearest(E, p2.x, p2.y).s >= b ? 1 : -1, cs = [1, -1].map(j => along(E, b + j * r)), c = cs[0], d = cs[1], mid = along(P, a + r), p1 = Math.hypot(c.x - mid.x, c.y - mid.y) > Math.hypot(d.x - mid.x, d.y - mid.y) ? c : d, arc = []; for (let i = 0; i <= 6; i++) { const t = i / 6; arc.push([(1 - t) ** 2 * p1.x + 2 * t * (1 - t) * X[0] + t * t * p2.x, (1 - t) ** 2 * p1.y + 2 * t * (1 - t) * X[1] + t * t * p2.y]); } arcs.push(arc); void away; }
      if (arcs.length < 2) return; const m = along(P, nearest(P, ...arcs[0][6]).s), c0 = nearest(B.P, m.x, m.y).q, pull = p => { const l = Math.hypot(c0[0] - p[0], c0[1] - p[1]) || 1; const q = nearest(B.P, ...p).q, d = len(p, q) || 1; void l; return [p[0] + (q[0] - p[0]) / d * 12, p[1] + (q[1] - p[1]) / d * 12]; };
      const eb = [];{ const a = nearest(B.P, ...arcs[1][0]).s, b = nearest(B.P, ...arcs[0][0]).s, IN = offset(B.P, sd * (B.w / 2 - 13)), n = Math.max(2, Math.round(Math.abs(b - a) / 14)); for (let i = 1; i < n; i++) { const m0 = along(B.P, a + (b - a) * i / n), q = nearest(IN, m0.x, m0.y).q; eb.push(q); } }
      pts.push(pull(arcs[0][0]), ...arcs[0], ...arcs[1].slice().reverse(), pull(arcs[1][0]), ...eb); C.path('oldpave', pts, { sharp: true, options: { s: 'mouth' }, order: 20 }); for (const a of arcs) C.path('line', a, { width: 4, color: '#8a8a84', sharp: true, order: -77 });
      S[side]['mouth_' + end] = { at: c0, m };
    },
    beside(name, d, off = 0) { const p = along(S[name].P, d); return { x: p.x - Math.sin(p.a) * off, y: p.y + Math.cos(p.a) * off, a: p.a, deg: Math.round(p.a * 180 / Math.PI) }; },
    // where a street's outer edge crosses a column x (C.edge) or a row y (C.edgeX)
    edge(name, x, side, extra = 0) { const s = S[name], d = s.R + extra, E = [offset(s.P, d), offset(s.P, -d)].map(e => crossing(e, [[x, -4000], [x, 8000]])).filter(Boolean).map(p => p[1]); return E.length ? (side === 'n' ? Math.min(...E) : Math.max(...E)) : null; },
    edgeX(name, y, side, extra = 0) { const s = S[name], d = s.R + extra, E = [offset(s.P, d), offset(s.P, -d)].map(e => crossing(e, [[-4000, y], [9000, y]])).filter(Boolean).map(p => p[0]); return E.length ? (side === 'w' ? Math.min(...E) : Math.max(...E)) : null; },
    // how far a point is from the nearest street's asphalt (below 0: on it) and from its sidewalk
    street_at(x, y) { let b = null; for (const n in S) { const q = nearest(S[n].P, x, y); if (!b || q.d - S[n].w / 2 < b.d) b = { n, d: q.d - S[n].w / 2, walk: q.d - S[n].R, s: q.s, side: q.side }; } return b; },
    // ---------- buildings ----------
    // Rooms are floor boxes that share their edges; every edge becomes a wall 6 px thick, outside ones in the building's style, those between two rooms painted. An
    // opening [room, side, at, width, style, colour] cuts the wall it falls on (at: px from the side's west or north end to its middle, negative: from the other end).
    building(name, b) {
      const st = b.style || 'brick', inn = b.inner || 'wall', V = new Map(), Hz = new Map(), rooms = b.rooms, keep = Z; if (b.zone !== 0) Z = name; const list = Object.entries(rooms).map(([k, r]) => { const q = { n: k, x: r[0], y: r[1], w: r[2], h: r[3], look: r[4] || 'plain', b: name }; RM[name + '.' + k] = q; return q; }); BD[name] = { name, list, res: b.use || '' };
      const put = (M_, key, a, e, side) => { if (!M_.has(key)) M_.set(key, []); M_.get(key).push([a, e, side]); };
      for (const r of list) { put(Hz, r.y, r.x, r.x + r.w, 1); put(Hz, r.y + r.h, r.x, r.x + r.w, -1); put(V, r.x, r.y, r.y + r.h, 1); put(V, r.x + r.w, r.y, r.y + r.h, -1); }
      const cut = new Map(), OP = []; for (const q of b.open || []) { const [rn, side, at, w = 48, style = 'door', color] = q, r = RM[name + '.' + rn]; if (!r) throw new Error(name + ': no room ' + rn); const hz = side === 'n' || side === 's', line = side === 'n' ? r.y : side === 's' ? r.y + r.h : side === 'w' ? r.x : r.x + r.w, L = hz ? r.w : r.h, c = (hz ? r.x : r.y) + (at < 0 ? L + at : at), key = (hz ? 'h' : 'v') + line; if (!cut.has(key)) cut.set(key, []); const e = { a: c - w / 2, b: c + w / 2, style, color, hz, line, id: q[6] }; cut.get(key).push(e); OP.push(e); }
      const pieces = (M_, hz) => { for (const [line, L] of [...M_].sort((p, q) => p[0] - q[0])) {
          const X = [...new Set(L.flatMap(i => [i[0], i[1]]))].sort((p, q) => p - q), seg = []; for (let i = 1; i < X.length; i++) { const a = X[i - 1], e = X[i], m = (a + e) / 2, on = L.filter(q => q[0] < m && q[1] > m); if (!on.length) continue; const both = on.some(q => q[2] === 1) && on.some(q => q[2] === -1), last = seg[seg.length - 1]; if (last && last.e === a && last.both === both) last.e = e; else seg.push({ a, e, both }); }
          const CT = (cut.get((hz ? 'h' : 'v') + line) || []).sort((p, q) => p.a - q.a);
          for (const s of seg) {
            const inside = hz ? [] : [...Hz.keys()].filter(y => Hz.get(y).some(q => q[0] <= line && q[1] >= line) && y > s.a - 1 && y < s.e + 1).sort((p, q) => p - q); let parts = [[s.a, s.e]];
            if (hz) { const l = seg.some(q => q !== s && q.e === s.a), r_ = seg.some(q => q !== s && q.a === s.e); parts = [[l ? s.a : s.a - 3, r_ ? s.e : s.e + 3]]; } else { parts = []; let a = s.a; for (const y of inside) { if (y - 3 > a) parts.push([a, y - 3]); a = Math.max(a, y + 3); } if (s.e > a) parts.push([a, s.e]); }
            for (const [p0, p1] of parts) { let a = p0; const style = s.both ? inn : st, col = s.both || !/^(siding|plank)$/.test(st) ? undefined : b.color, w = (u, v, sty, c) => { if (v - u < .5) return; if (hz) C.wall(u, line - 3, v - u, 6, sty, c); else C.wall(line - 3, u, 6, v - u, sty, c); };
              for (const q of CT) { if (q.b <= a || q.a >= p1) continue; const u = Math.max(a, q.a), v = Math.min(p1, q.b); w(a, u, style, col); w(u, v, q.style, q.color); q.done = 1; a = v; } w(a, p1, style, col); } } } };
      pieces(Hz, true); pieces(V, false); for (const q of OP) if (!q.done) notes.push(name + ': an opening on no wall, line ' + q.line + ' ' + q.a + '..' + q.b); BD[name].open = OP;
      for (const r of list) { const L = (b.looks || {})[r.look] || LOOKS[r.look] || LOOKS.plain; if (r.look !== 'none') C.area('floor', r.x, r.y, r.w, r.h, { color: L[1], color2: L[2], options: { pt: L[0], in: 1, ...(L[3] || {}) } }); }
      for (const [x, y, w, h, op] of b.roofs || []) C.feature('roof', x - 3, y - 3, w + 6, h + 6, op); BD[name].roofs = b.roofs || []; Z = keep; return C;
    },
    // what stands on a building's roof: [kind, x, y] from the north-west corner of its roof number i (or of a box of its own)
    top(name, i, L) { const r = Array.isArray(i) ? i : BD[name].roofs[i], keep = Z; Z = name; for (const [k, x, y, o] of L) C.feature('rtu', Math.round(r[0] + x - 16), Math.round(r[1] + y - 16), 32, 32, { k, ...(o || {}) }); Z = keep; return C; },
    // ---------- furniture ----------
    base(kind, q = {}) { const g = game(o.html), T_ = (g.CMFTBM[o.id] || {})[kind] !== undefined ? g.CMFTBM[o.id][kind] : g.CMFTB[kind], t = typeof T_ === 'function' ? T_({ vr: q.var }) : T_; if (t && t.b) return t.b; if (t && t.c) return [t.c[0] - t.c[2], t.c[1] - t.c[2], t.c[0] + t.c[2], t.c[1] + t.c[2]]; if (t && t.bs) return [Math.min(...t.bs.map(q => q[0])), Math.min(...t.bs.map(q => q[1])), Math.max(...t.bs.map(q => q[2])), Math.max(...t.bs.map(q => q[3]))]; if (FLATB[kind]) return FLATB[kind]; const B = g.OB[kind]; if (!B) { notes.push('no such piece: ' + kind); return [-10, -10, 10, 0]; } const c = Array.isArray(B.c) ? B.c : [B.w * .8, Math.min(20, B.h * .5)]; return [-c[0] / 2, -c[1], c[0] / 2, 0]; },
    // what may not be stood on in a room: the way in at every doorway (its width and 34 px of floor); in front of a window only for tall pieces
    room(name) { const r = RM[name]; if (!r) throw new Error('no room ' + name); if (r.Q) return r; r.Q = []; for (const e of BD[r.b].open) { const hz = e.hz, on = hz ? (Math.abs(e.line - r.y) < 1 ? 'n' : Math.abs(e.line - r.y - r.h) < 1 ? 's' : 0) : Math.abs(e.line - r.x) < 1 ? 'w' : Math.abs(e.line - r.x - r.w) < 1 ? 'e' : 0; if (!on || Math.min(e.b, hz ? r.x + r.w : r.y + r.h) - Math.max(e.a, hz ? r.x : r.y) < 6) continue;
        const way = PASS.test(e.style), d = way ? Math.min(34, (hz ? r.h : r.w) * .36) : 16, m = way ? 2 : -2; if (!way && !/^window|^glass|^bars|^winb/.test(e.style)) continue; r.Q.push(Object.assign(on === 'n' ? { x0: e.a - m, x1: e.b + m, y0: r.y, y1: r.y + d } : on === 's' ? { x0: e.a - m, x1: e.b + m, y0: r.y + r.h - d, y1: r.y + r.h } : on === 'w' ? { x0: r.x, x1: r.x + d, y0: e.a - m, y1: e.b + m } : { x0: r.x + r.w - d, x1: r.x + r.w, y0: e.a - m, y1: e.b + m }, { win: !way })); } return r; },
    // each piece slides along its wall (or about, a free one) from where it was asked for until it stands in nobody's way; what finds no place is left out, with a note.
    // q: gap (px off the wall), slide (how far it may go), on: 1 (stands on another piece or lies on the floor: not checked), the rest goes into the map file
    fit(name, L) { const r = C.room(name), keep = Z; Z = r.b;
      for (const [side, kind, at, q = {}] of L) { const { gap = .5, slide = 200, on, ...rest } = q, b = C.base(kind, q), f = 3 + gap, hz = side === 'n' || side === 's', tall = TALL.test(kind);
        const spot = (u, v = 0) => { if (side === 'c') { const x = r.x + u, y = r.y + v, k = (rest.rot || 0) % 360, B = turn(b, k); return { x, y, R: { x0: x + B[0], y0: y + B[1], x1: x + B[2], y1: y + B[3] }, q: rest }; }
          if (side === 'n') return { x: r.x + u, y: r.y + f - b[1], R: { x0: r.x + u + b[0], x1: r.x + u + b[2], y0: r.y + f, y1: r.y + f + b[3] - b[1] }, q: rest }; if (side === 's') return { x: r.x + u, y: r.y + r.h - f + b[1], R: { x0: r.x + u - b[2], x1: r.x + u - b[0], y0: r.y + r.h - f - b[3] + b[1], y1: r.y + r.h - f }, q: { rot: 180, ...rest } };
          if (side === 'e') return { x: r.x + r.w - f + b[1], y: r.y + u, R: { x0: r.x + r.w - f - b[3] + b[1], x1: r.x + r.w - f, y0: r.y + u + b[0], y1: r.y + u + b[2] }, q: { rot: 90, ...rest } }; return { x: r.x + f - b[1], y: r.y + u, R: { x0: r.x + f, x1: r.x + f + b[3] - b[1], y0: r.y + u - b[2], y1: r.y + u - b[0] }, q: { rot: 270, ...rest } }; };
        const free = P => { const R = P.R; return R.x0 >= r.x + 3 && R.x1 <= r.x + r.w - 3 && R.y0 >= r.y + 3 && R.y1 <= r.y + r.h - 3 && !r.Q.some(z => (!z.win || tall) && R.x0 < z.x1 && R.x1 > z.x0 && R.y0 < z.y1 && R.y1 > z.y0); };
        let P = null; const u0 = side === 'c' ? 0 : at < 0 ? (hz ? r.w : r.h) + at : at; if (side === 'c') { for (let d = 0; d <= Math.min(slide, 60) && !P; d += 6)for (let k = 0; k < (d ? 8 : 1) && !P; k++) { const p = spot(at[0] + Math.cos(k * Math.PI / 4) * d, at[1] + Math.sin(k * Math.PI / 4) * d); if (on || free(p)) P = p; } } else for (let d = 0; d <= slide && !P; d += 4)for (const k of d ? [1, -1] : [1]) { const p = spot(u0 + d * k); if (on || free(p)) { P = p; break; } }
        if (!P) { notes.push('no room for ' + kind + ' in ' + name + ' (' + side + ' ' + at + ')'); continue; } if (!on && !WALLB.test(kind)) r.Q.push(P.R); C.prop(kind, P.x, P.y, P.q); } Z = keep; return C; },
    // decals on a room's floor: [kind, x, y, {…}] from its north-west corner
    mark(room, L) { const r = RM[room], keep = Z; Z = r.b; for (const [kind, x, y, q] of L) C.decal(kind, r.x + x, r.y + y, q || {}); Z = keep; return C; },
    // signs, words and machines on the outside of a south wall: just clear of the building's roof, or they would count as indoors
    onwall() { for (const p of M.props) { if (!WALLB.test(p.kind) && !/^(deptsign|satdish)$/.test(p.kind) || p.rot) continue; for (const f of M.features) if (f.kind === 'roof' && p.x > f.x && p.x < f.x + f.w && p.y > f.y + f.h - 12 && p.y < f.y + f.h + 2) p.y = R1(f.y + f.h + 2); } return C; },
    // ---------- the check: what stands in a wall, in something else, or in a doorway ----------
    // the outline of a piece's foot on the ground, turned as it stands
    foot(p) { const V = M.vehicles.includes(p), b = V ? (v => v ? [-v.L / 2, -v.W / 2, v.L / 2, v.W / 2] : [-40, -18, 40, 18])(game(o.html).cmVeh({ veh: p.kind, x: 0, y: 0 })) : C.base(p.kind, p), a = (p.rot || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(q => [p.x + q[0] * c - q[1] * s, p.y + q[0] * s + q[1] * c]); },
    check(free = /^(ubspray|ubnote|ubmbox|acwin|satdish|mattress|tuft|tgrass|tgrass_w|wallbreak|walllight|ubporch|ubstoop|tpole|candle|poster|deptsign|nameplate|gcanopy)$/) {
      const out = [], sep = (A, B, m) => { for (const [P, Q] of [[A, B], [B, A]]) for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], nx = b[1] - a[1], ny = a[0] - b[0], l = Math.hypot(nx, ny) || 1; let hi = -1e9, lo = 1e9; for (const p of P) hi = Math.max(hi, (p[0] * nx + p[1] * ny) / l); for (const q of Q) lo = Math.min(lo, (q[0] * nx + q[1] * ny) / l); if (lo > hi - m) return true; } return false; };
      const L = M.props.concat(M.vehicles).filter(p => !free.test(p.kind)).map(p => ({ p, F: C.foot(p) })), box = w => [[w.x, w.y], [w.x + w.w, w.y], [w.x + w.w, w.y + w.h], [w.x, w.y + w.h]], bb = F => [Math.min(...F.map(q => q[0])), Math.min(...F.map(q => q[1])), Math.max(...F.map(q => q[0])), Math.max(...F.map(q => q[1]))], hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
      for (const e of L) e.b = bb(e.F); const Ws = M.walls.map(w => ({ w, F: box(w), b: [w.x, w.y, w.x + w.w, w.y + w.h] })), nm = p => p.kind + ' ' + p.id + ' (' + Math.round(p.x) + ',' + Math.round(p.y) + ')';
      for (let i = 0; i < L.length; i++) { const e = L[i]; for (const w of Ws) if (hit(e.b, w.b) && !sep(e.F, w.F, 1.5)) { out.push(nm(e.p) + ' in a wall ' + w.w.style + ' ' + Math.round(w.w.x) + ',' + Math.round(w.w.y)); break; } for (let j = i + 1; j < L.length; j++) { const f = L[j]; if (hit(e.b, f.b) && !sep(e.F, f.F, 1.5)) out.push(nm(e.p) + ' in ' + nm(f.p)); } }
      // outside doors: 40 px clear before each
      for (const n in BD) for (const e of BD[n].open || []) { if (!PASS.test(e.style)) continue; const zs = e.hz ? [[e.a + 3, e.line - 30, e.b - 3, e.line - 4], [e.a + 3, e.line + 4, e.b - 3, e.line + 30]] : [[e.line - 30, e.a + 3, e.line - 4, e.b - 3], [e.line + 4, e.a + 3, e.line + 30, e.b - 3]]; for (const z of zs) for (const f of L) if (hit(z, f.b) && !sep([[z[0], z[1]], [z[2], z[1]], [z[2], z[3]], [z[0], z[3]]], f.F, 2)) out.push(nm(f.p) + ' before a doorway of ' + n + ' (' + e.style + ' ' + Math.round((e.a + e.b) / 2) + ',' + Math.round(e.line) + ')'); }
      return out; },
    // ---------- the finished map ----------
    done() { const m = { format: 'zombdash-map', version: 3, id: o.id, name: o.name, description: o.description, tileSize: T, width: o.width, height: o.height, ground: o.ground, perspective: true, feetCollision: true, lighting: o.lighting, layers: o.layers, ...M, playerStart: o.playerStart, zombieSpawns: o.zombieSpawns, created: o.created, updated: o.updated || o.created }; if (o.terrain) m.terrain = o.terrain; return m; }
  };
  return C;
}
// a box turned about its foot by quarter turns
const turn = (b, k) => k === 90 ? [-b[3], b[0], -b[1], b[2]] : k === 180 ? [-b[2], -b[3], -b[0], -b[1]] : k === 270 ? [b[1], -b[2], b[3], -b[0]] : b;
// doorways one can walk through; pieces that hide a window; pieces on the wall; how much floor pieces take that have no solid foot
const PASS = /^(door|sdoor|sdoor2|french|autodoor|rollup|garage|hole|winbroke|bridge|sgdoor)$/, TALL = /^(kfridge|kfridge2|wardrobe|bookshelf|dress_t|cabinet|fcab|vending|fridge|gshelf|wineshelf|rxshelf|safe|candy|garageshelf|lockerx|icebox|display|atm)$/, WALLB = /^(ubmbox|ubspray|ubnote|acwin|walllight|poster)$/,
  FLATB = { mattress: [-34, -38, 34, -2], ubmbox: [-19, -6, 19, 0], ubspray: [-40, -2, 40, 0], ubnote: [-23, -2, 23, 0], wallbreak: [-30, -44, 30, -4], tuft: [-8, -6, 8, 0], tgrass: [-14, -8, 14, 0] };
// floors by name: [pattern, colour, second colour, options]
const LOOKS = { plain: ['plain', '#a09888'], lino: ['check', '#b6ad97', '#a39a84'], kitchen: ['check', '#c2b79c', '#8f866f'], bath: ['tile', '#c4c6c2', '#aeb2b0'], wood: ['plank', '#8d6a48'], darkwood: ['plank', '#6e5038'], hall: ['check', '#9c9280', '#8a806e'], grey: ['carpet', '#6c6a70'], rose: ['carpet', '#7d5a58'], olive: ['carpet', '#6a6c4a'], tan: ['carpet', '#8c7a5c'], blue: ['carpet', '#565f74'], concrete: ['concrete', '#8e8a82'], shop: ['tile', '#c6bda8', '#b4aa94'], white: ['tile', '#cfcdc6', '#bcbab2'], charred: ['charred', '#332a26'], terrazzo: ['terrazzo', '#b0a99c'] };
module.exports = { city, game, smooth, offset, nearest, along, length, crossing, LOOKS };
