// The doll: draws a survivor's whole atlas from code, no source picture (Node only, no packages). A survivor is a small 3D
// figure made of balls and tubes; it is turned to each of the eight directions, posed for 2 standing and 8 walking frames,
// and turned into pixels at game size: flat colour ramps, a line where one part passes in front of another, a dark outline.
// So every direction is the same person, a one-sided detail (Leah's blue streak) stays on its side, and the feet really
// are planted while the body passes over them. A survivor's own file (leah.js) holds only her shapes, colours and face.
//
// Figure space, in game pixels: f forward, r to the figure's own right, u up from the ground.
//   part(name, { mat, line, shade }): starts a part; line: draw a dark line where it passes in front of another part
// A survivor can also keep a painted body and have only the legs drawn: `over` lays it on top (leah.js).
//   ball([f, r, u], R) or ball(c, [Rf, Rr, Ru], clip)     tube([[f, r, u, R], ...], n)   (a smooth curve through the points)
const PNG = require('../../../lib/png');
const S = 6;                                            // samples per pixel, each way
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));

// ---------- the walk ----------
// One leg at phase t (0..1): the foot's place along the ground (f), its lift (u) and its pitch (toe up +). On the ground
// (the first `stance` of the cycle) it slides back at one steady speed under the body; then it swings forward, low.
function foot(t, W) {
  t = ((t % 1) + 1) % 1; const A = W.step, st = W.stance;
  if (t < st) { const k = t / st;                       // heel lands, foot flat, heel comes up
    return { f: lerp(A, -A, k), u: k > .78 ? (k - .78) / .22 * W.heel : 0, a: k < .14 ? lerp(W.toeUp, 0, k / .14) : k > .7 ? -lerp(0, W.toeOff, (k - .7) / .3) : 0 } }
  const k = (t - st) / (1 - st), e = k * k * (3 - 2 * k);
  return { f: lerp(-A, A, e), u: Math.sin(Math.PI * Math.pow(k, .8)) * W.lift + (1 - k) * W.heel * (1 - k), a: lerp(-W.toeOff, W.toeUp, Math.min(1, k * 1.25)) } }
// knee between hip and ankle, bending forward
function knee(h, a, l1, l2) {
  const df = a[0] - h[0], du = a[2] - h[2], D = Math.min(Math.hypot(df, du), (l1 + l2) * .999), q = (l1 * l1 - l2 * l2 + D * D) / (2 * D), b = Math.sqrt(Math.max(0, l1 * l1 - q * q));
  const uf = df / D, uu = du / D; return [h[0] + uf * q - uu * b, lerp(h[1], a[1], .5), h[2] + uu * q + uf * b] }

// ---------- drawing ----------
function render(def, dir, col) {
  const { cw, ch, ay, pitch } = def, ax = def.axD ? def.axD[dir] : def.ax, W = cw * S, H = ch * S, th = dir * Math.PI / 4, c = Math.cos(th), s = Math.sin(th), sp = Math.sin(pitch), cp = Math.cos(pitch);
  const zb = new Float32Array(W * H).fill(-1e9), pid = new Int16Array(W * H).fill(-1), lit = new Float32Array(W * H), parts = [];
  let cur = null;
  // f, r, u -> screen x, y (pixels) and depth toward the camera
  const proj = (f, r, u) => { const gx = f * c - r * s, gy = f * s + r * c; return [ax + gx, ay - u + gy * sp, gy * cp + u * sp] };
  const Lx = -.42, Ly = -.72, Lz = .55;                 // light: from the upper left, in front
  const G = {
    dir, th, proj,
    part(name, o) { cur = Object.assign({ name, id: parts.length, line: 0, shade: 0 }, o); parts.push(cur); return cur },
    ball(p, R, clip, tex) {
      const [Rf, Rr, Ru] = Array.isArray(R) ? R : [R, R, R], [x0, y0, z0] = proj(p[0], p[1], p[2]), M = Math.max(Rf, Rr, Ru) + .2;
      const X0 = Math.max(0, Math.floor((x0 - M) * S)), X1 = Math.min(W - 1, Math.ceil((x0 + M) * S)), Y0 = Math.max(0, Math.floor((y0 - M) * S)), Y1 = Math.min(H - 1, Math.ceil((y0 + M) * S));
      // the view ray through a screen point, in figure space scaled to a unit ball
      for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) {
        const dx = (X + .5) / S - x0, dy = (Y + .5) / S - y0;
        // point = a + t * v, with screen offset (dx, dy): gx = dx; u = -dy + gy * sp; depth t = gy (scaled)
        const v = [s / Rf, c / Rr, sp / Ru], a = [dx * c / Rf, -dx * s / Rr, -dy / Ru];
        const A = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], B = a[0] * v[0] + a[1] * v[1] + a[2] * v[2], C = a[0] * a[0] + a[1] * a[1] + a[2] * a[2] - 1, Q = B * B - A * C;
        if (Q < 0) continue;
        const rt = Math.sqrt(Q);
        for (const t of [(-B + rt) / A, (-B - rt) / A]) {
          const nf = a[0] + v[0] * t, nr = a[1] + v[1] * t, nu = a[2] + v[2] * t, pf = p[0] + nf * Rf, pr = p[1] + nr * Rr, pu = p[2] + nu * Ru;
          if (clip && !clip(pf, pr, pu)) continue;
          const z = z0 + t * cp + (-dy + t * sp) * sp, i = Y * W + X;
          if (z > zb[i]) { let gf = nf / Rf, gr = nr / Rr, gu = nu / Ru; const g = Math.hypot(gf, gr, gu) || 1; gf /= g; gr /= g; gu /= g;
            const sx = gf * c - gr * s, gy = gf * s + gr * c;
            zb[i] = z; pid[i] = cur.id; lit[i] = sx * Lx - gu * Ly + gy * Lz + cur.shade + (tex ? tex(pf, pr, pu) : 0) }
          break } } },
    tube(pts, n = 12) {                                 // Catmull-Rom through the points, balls along it
      const P = [pts[0], ...pts, pts[pts.length - 1]];
      for (let i = 1; i < P.length - 2; i++) for (let k = 0; k <= n; k++) { const t = k / n, q = [0, 1, 2, 3].map(j => { const a = P[i - 1][j], b = P[i][j], e = P[i + 1][j], d = P[i + 2][j];
        return .5 * (2 * b + (e - a) * t + (2 * a - 5 * b + 4 * e - d) * t * t + (3 * b - a - 3 * e + d) * t * t * t) }); G.ball(q, Math.max(.2, q[3])) } },
  };
  const pose = posed(def, col, dir); def.figure(G, pose);
  // samples -> pixels
  const im = PNG.blank(cw, ch), own = new Int16Array(cw * ch).fill(-1), dep = new Float32Array(cw * ch).fill(-1e9);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const n = {}; let cov = 0;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const q = (y * S + j) * W + x * S + i; if (pid[q] < 0) continue; cov++; const e = n[pid[q]] || (n[pid[q]] = { k: 0, l: 0, z: 0 }); const w = parts[pid[q]].weight || 1; e.k += w; e.l += lit[q] * w; e.z += zb[q] * w }
    if (cov < S * S * .45) continue;
    let b = -1; for (const k in n) if (b < 0 || n[k].k > n[b].k) b = +k;
    const e = n[b], P = parts[b], M = def.mats[P.mat], l = e.l / e.k, i = y * cw + x; own[i] = b; dep[i] = e.z / e.k;
    let q = 0; while (q < M.at.length && l > M.at[q]) q++; im.d.set([...M.ramp[q], 255], i * 4) }
  // a pixel hanging on by one side is a spur: it goes
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const i = y * cw + x; if (own[i] < 0) continue; const has = (X, Y) => X >= 0 && Y >= 0 && X < cw && Y < ch && own[Y * cw + X] >= 0;
    if (has(x - 1, y) + has(x + 1, y) + has(x, y - 1) + has(x, y + 1) < 2) { own[i] = -1; im.d[i * 4 + 3] = 0 } }
  // a line where a part passes in front of another: on the part behind
  const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], line = [];
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const i = y * cw + x; if (own[i] < 0) continue; const P = parts[own[i]];
    for (const [dx, dy] of D4) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= cw || Y >= ch) continue; const j = Y * cw + X; if (own[j] < 0 || own[j] == own[i]) continue; const Q = parts[own[j]];
      const dz = dep[j] - dep[i]; if (Q.line && (Q.group || Q.name) != (P.group || P.name) && (dz > Q.line || Q.tie && P.tie && Math.abs(dz) <= Q.line && own[j] > own[i])) { line.push([i, P]); break } } }
  for (const [i, P] of line) im.d.set([...def.mats[P.mat].dark, 255], i * 4);
  if (def.face) def.face({ im, dir, pose, proj, own, parts, set: (x, y, h) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < cw && y < ch) im.d.set([...(typeof h == 'string' ? hex(h) : h), 255], (y * cw + x) * 4) } });
  // the outline: every empty pixel beside the figure, a dark shade of what it borders
  const out = PNG.blank(cw, ch); out.d.set(im.d);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const i = (y * cw + x) * 4; if (im.d[i + 3]) continue;
    for (const [dx, dy] of D4) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= cw || Y >= ch || !im.d[(Y * cw + X) * 4 + 3]) continue; const o = own[Y * cw + X]; out.d.set([...(o >= 0 && def.mats[parts[o].mat].edge || def.edge), 255], i); break } }
  if (def.darken) for (let i = 0; i < out.d.length; i += 4) if (out.d[i + 3]) for (let k = 0; k < 3; k++) out.d[i + k] = Math.round(out.d[i + k] * def.darken);
  if (def.over) def.over({ out, dir, col, pose });       // a painted body laid over drawn legs (Leah)
  return { im: out, bob: pose.bob } }

// the pose of an atlas column: 0 and 1 stand (1 breathes out), 2..9 walk. bob: whole pixels the upper body sinks
function posed(def, col, dir) {
  const W = def.walk, L = def.leg, walking = col >= 2, t = walking ? (col - 2) / 8 : 0;
  const bob = walking ? W.bob[(col - 2) % 4] : def.still ? 0 : col, hip = L.hip - (walking ? bob * .7 : 0), legs = [];
  for (const side of [1, -1]) {                         // 1 her right leg, -1 her left, half a cycle apart
    const F = walking ? foot(t + (side > 0 ? 0 : .5), W) : { f: ((L.standF || {})[dir] || 0) + (L.split || 0) * -side * Math.cos(dir * Math.PI / 4), u: 0, a: 0 };
    // a planted foot's heel lifts: the ankle rises and moves forward round the toe
    const an = [F.f + (F.a < 0 ? -F.a * .9 : 0), side * (walking ? L.track : L.stand), L.ankle + F.u + (F.a < 0 ? -F.a * 1.6 : 0)], h = [0, side * L.half, hip];
    if (!walking && L.level) an[2] += (an[0] * Math.sin(dir * Math.PI / 4) + an[1] * Math.cos(dir * Math.PI / 4)) * Math.sin(def.pitch);   // both standing feet on one row
    legs.push({ side, hip: h, ankle: an, knee: knee(h, an, L.thigh, L.shin), pitch: F.a, lift: F.u }) }
  return { col, walking, t, bob, legs, sway: walking ? Math.sin(t * TAU * 2) : 0, swing: walking ? Math.sin(t * TAU) : 0 } }

// the whole atlas and its geometry file (the same format tools/gen/survivors/make.js writes)
function atlas(def) {
  const { cw, ch } = def, A = PNG.blank(cw * 10, ch * 8), bob = [], dirs = [];
  for (let d = 0; d < 8; d++) { bob.push([]); for (let c = 0; c < 10; c++) { const R = render(def, d, c); bob[d].push(def.idleBob && c < 2 ? def.idleBob[d][c] : R.bob); PNG.paste(A, R.im, c * cw, d * ch) }
    dirs.push(Object.assign({ th: d * Math.PI / 4 }, def.rig[d])) }
  return { png: A, json: { id: def.id, note: 'bob[dir][col]: how many pixels the upper body sits lower than in idle frame 0', cell: [cw, ch], anchor: def.anchor, dirs: 8, kg: .5, idle: 2, walk: 8, bob, dir: dirs } } }
module.exports = { render, atlas, hex, clamp, lerp, TAU };
