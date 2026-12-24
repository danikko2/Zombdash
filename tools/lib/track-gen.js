// tools/lib/track-gen.js — laying railroad track in a map script (first written for Last Stop Junction, tools/gen/section4-junction.js; Port Mortem uses it too). Plain Node, no packages.
//   const { D, pose, step, flip, track, at, near, lenOf, part, rails } = require('../lib/track-gen');
//   A pose is a place and a heading (0 east, 90 south). A track grows from a pose: track(pose(x, y, deg)).line(length).arc(radius, degrees; + turns right).to(pose), then .P is its points, 10 px
//   apart. at(P, s): the pose s px along a line; near(P, x, y): the nearest place on it ({d, s, x, y}); part(P, s0, s1): a stretch of it; lenOf(P).
//   const { T, ST, lay, on } = rails();   lay('m1', track(…) , 'main', ['lead']) puts a track into T (what of its ends runs on top of the tracks named last is cut away, so that it starts at its own
//   switch); on('m1', x, y): the pose on that track nearest to a place.
'use strict';
const D = Math.PI / 180, pose = (x, y, deg) => ({ x, y, a: deg * D }), step = (p, l) => ({ x: p.x + Math.cos(p.a) * l, y: p.y + Math.sin(p.a) * l, a: p.a }), flip = p => ({ x: p.x, y: p.y, a: p.a + Math.PI });
class Track {
  constructor(p) { this.P = [[p.x, p.y]]; this.e = { ...p }; }
  line(l) { const n = Math.max(1, Math.round(l / 10)); for (let i = 1; i <= n; i++) { const q = step(this.e, l * i / n); this.P.push([q.x, q.y]); } this.e = step(this.e, l); return this; }
  arc(R, deg) { const t = deg * D, n = Math.max(2, Math.round(Math.abs(t) * R / 10)), s = Math.sign(t), p = this.e, cx = p.x - Math.sin(p.a) * R * s, cy = p.y + Math.cos(p.a) * R * s; for (let i = 1; i <= n; i++) { const a = p.a + t * i / n; this.P.push([cx + Math.sin(a) * R * s, cy - Math.cos(a) * R * s]); } this.e = { x: this.P.at(-1)[0], y: this.P.at(-1)[1], a: p.a + t }; return this; }
  to(B, ka = .42, kb = ka) { const p = this.e, d = Math.hypot(B.x - p.x, B.y - p.y), n = Math.max(4, Math.round(d / 10)), q = step(p, d * ka), r = step(B, -d * kb), f = (t, a, b, c, e) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * e; }; for (let i = 1; i <= n; i++) this.P.push([f(i / n, p.x, q.x, r.x, B.x), f(i / n, p.y, q.y, r.y, B.y)]); this.e = { ...B }; return this; }
}
const track = p => new Track(p), lenOf = P => { let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l; };
function at(P, s) { let run = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (run + l >= s || i === P.length - 1) { const t = l ? Math.min(1, Math.max(0, (s - run) / l)) : 0, h = j => { const p = P[Math.max(0, j - 1)], q = P[Math.min(P.length - 1, j + 1)]; return Math.atan2(q[1] - p[1], q[0] - p[0]); }, a0 = h(i - 1); let a1 = h(i); while (a1 - a0 > Math.PI) a1 -= 2 * Math.PI; while (a1 - a0 < -Math.PI) a1 += 2 * Math.PI; return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, a: a0 + (a1 - a0) * t }; } run += l; } }
function near(P, x, y) { let best = null, run = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1e-9, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (l * l))), qx = a[0] + dx * t, qy = a[1] + dy * t, d = Math.hypot(x - qx, y - qy); if (!best || d < best.d) best = { d, s: run + l * t, x: qx, y: qy }; run += l; } return best; }

const part = (P, s0, s1) => { const Q = [], n = Math.max(2, Math.round((s1 - s0) / 10)); for (let i = 0; i <= n; i++) { const q = at(P, s0 + (s1 - s0) * i / n); Q.push([q.x, q.y]); } return Q; };
// a set of tracks by name
function rails() {
  const T = {}, ST = {}, on = (k, x, y) => at(T[k], near(T[k], x, y).s);
  const lay = (n, P, st = 'yard', cut = []) => { P = P.P || P; const lies = p => cut.some(k => near(T[k], p[0], p[1]).d < .7); let a = 0, b = P.length - 1; if (cut.length) { while (a < b && lies(P[a + 1])) a++; while (b > a && lies(P[b - 1])) b--; } T[n] = P.slice(a, b + 1); ST[n] = st; return T[n]; };
  return { T, ST, lay, on };
}
module.exports = { D, pose, step, flip, Track, track, at, near, lenOf, part, rails };
