// New walking legs under a survivor's own art. The survivor keeps their picture from the belt up and their standing frames,
// pixel for pixel (ID_body.png: the two standing columns of their atlas; ID_body.json: its geometry; both written by
// `make.js take ID`); the eight walking frames get legs drawn by doll.js in colours read from their own trousers and shoes.
// A survivor is one short file, ID.js:  module.exports = require('./legs')({ id, cut, shoe, ... })
//   cut      the last row that stays theirs: the top of the trousers (a number, or eight, one per direction)
//   shoeTop  the first row of the shoes (for reading colours)
//   walk     { step, lift, ... } over the defaults; step: half the distance between the feet at their widest
//   thick    how thick the legs are (1: read from the front view); taper: ankle against thigh; far: how much darker the far leg is
//   shoe     { w, h, len }: half width, half height, length of a shoe, in pixels
//   cuff     how far above the ankle the trousers end, so big shoes show (read from the leg's thickness)
//   jeanQ, shoeQ   which of the standing colours the ramps take, dark to light (0..1)
//   mats     { jean, shoe } to give the colours by hand; axD: the middle of the hips in each direction, else measured
//   from     { dir: 1 }: walk with the second standing frame's body in that direction; standLegs: which frame's legs to stand on
//   is       (pixel) => true: which pixels between cut and shoeTop are trousers (leaves out a rip, a stripe, an apron)
//   keep     (pixel, x, y, dir) => true: painted pixels below cut that stay on top of the legs (Scoops' apron)
//            (a fifth value, at(x, y), reads its neighbours: a cape's outline)
//   hem      1: what hangs over the legs is wider than they are (a skirt, a coat): its edge is left as it is and lifted feet show beside it. Give hip (the
//            height of the hidden hip) too, so the legs swing from under it; midRow: the row the legs' middle is measured on
//   bare     1: no colours between cut and shoeTop to read (only boots show): the legs take the shoes' colours
//   knee     '#hex' or { c, r }: a rip or patch on the front of each knee; band: { c: '#hex', at, w }: a stripe, cuff or sock
//            w pixels (1) deep round the shin (at: 0 the knee, 1 the ankle)
//   stand    1 (or a list of directions): the standing legs are drawn too (slimmer legs than their art has: Officer Ray); split: one foot this far ahead
//   touch    ({ dir, get, set }): repaints pixels of their art itself, standing and walking (Hank's eyes and star)
//   breathe  1: the second standing frame is the first with the body a pixel lower (a sheet with one standing pose)
//   standFrom { dir: [from, mirror, dx] }: in that direction stand on the painted legs of another view, mirrored or not, moved
//            dx pixels, with this view's own cape (keep) over them (Kirk: four views were caught mid-step)
//   fix      (pixels, dir) => ...: mends a flaw in the standing frames
const fs = require('fs'), path = require('path'), PNG = require('../../../lib/png'), { hex, lerp } = require('./doll');
const ramp = (dark, r, at, edge) => ({ dark: hex(dark), ramp: r.map(hex), at, edge: hex(edge) });
const lum = p => p[0] * .3 + p[1] * .59 + p[2] * .11;
const AT = { jean: [.12, .36, .56, .74, .92], shoe: [.1, .34, .56, .8] };

module.exports = o => {
  const body = PNG.read(path.join(__dirname, o.id + '_body.png')), J = JSON.parse(fs.readFileSync(path.join(__dirname, o.id + '_body.json')));
  const [cw, ch] = J.cell, W2 = cw * 2, ground = J.anchor[1] - 1, CUT = Array.isArray(o.cut) ? o.cut : Array(8).fill(o.cut);
  const at = (d, c, x, y) => { if (x < 0 || y < 0 || x >= cw || y >= ch) return [0, 0, 0, 0]; const j = ((d * ch + y) * W2 + c * cw + x) * 4; return body.d.subarray(j, j + 4) };
  if (o.touch) for (let d = 0; d < 8; d++) for (const c of [0, 1]) o.touch({ dir: d, get: (x, y) => at(d, c, x, y), set: (x, y, h) => body.d.set([...hex(h), 255], ((d * ch + y) * W2 + c * cw + x) * 4) });
  const span = (d, y, c = 0) => { let a = -1, b = -1; for (let x = 0; x < cw; x++) if (at(d, c, x, y)[3]) { if (a < 0) a = x; b = x } return [a, b + 1] };
  // the middle of the hips in each direction, the width of the trousers from the front
  const mid = o.axD || CUT.map((c, d) => { let s = 0; const m = o.midRow || c; for (let y = m - 1; y <= m + 1; y++) { const [a, b] = span(d, y); s += (a + b) / 2 } return Math.round(s / 3 * 2) / 2 });
  const fw = (() => { const [a, b] = span(2, CUT[2] + 2); return (b - a - 2) / 4 })();
  // colours: the inner pixels of the standing trousers or shoes, from dark to light
  const read = (y0, y1, at_, q, ok) => { const P = [], E = []; for (let d = 0; d < 8; d++) for (let y = y0(d); y < y1; y++) for (let x = 0; x < cw; x++) { const p = at(d, 0, x, y); if (!p[3] || ok && !ok(p)) continue;
      ([[1, 0], [-1, 0], [0, 1]].some(([i, j]) => !at(d, 0, x + i, y + j)[3]) ? E : P).push([...p.slice(0, 3)]) }
    P.sort((a, b) => lum(a) - lum(b)); E.sort((a, b) => lum(a) - lum(b));
    const pick = (A, k) => { const i = Math.round(k * (A.length - 1)), n = Math.max(1, A.length >> 5), S = A.slice(Math.max(0, i - n), i + n + 1); return [0, 1, 2].map(c => S.map(p => p[c]).sort((a, b) => a - b)[S.length >> 1]) };
    return { dark: pick(P, .04), ramp: q.map(k => pick(P, k)), at: at_, edge: pick(E, .3) } };
  const top = o.shoeTop, mats = o.mats ? { jean: ramp(...o.mats.jean, AT.jean, o.mats.jeanEdge), shoe: ramp(...o.mats.shoe, AT.shoe, o.mats.shoeEdge) }
    : { jean: !o.bare && read(d => CUT[d] + 1, top - 1, AT.jean, o.jeanQ || [.2, .36, .5, .65, .8, .93], o.is), shoe: read(() => top, ground, AT.shoe, o.shoeQ || [.2, .4, .6, .78, .93]) };
  // one colour, a little darker in shade: for knee rips and shin stripes
  if (o.bare) mats.jean = Object.assign({}, mats.shoe, { ramp: [0, .3, 1, 2, 3, 3.5].map(k => mats.shoe.ramp[Math.floor(k)].map((v, c) => Math.round(lerp(v, mats.shoe.ramp[Math.min(4, Math.floor(k) + 1)][c], k % 1)))), at: AT.jean });
  const plain = c => { const p = hex(c); return { dark: p.map(v => v * .7 | 0), ramp: [p.map(v => v * .72 | 0), p], at: [.12], edge: mats.jean.edge } };
  const kn = o.knee && (typeof o.knee == 'string' ? { c: o.knee } : o.knee); if (kn) mats.knee = plain(kn.c);
  const stands = d => Array.isArray(o.stand) ? o.stand.includes(d) : !!o.stand;
  const S = Object.assign({ w: 1.7, h: 1.15, len: 6.2 }, o.shoe), k6 = S.len / 6.2, r0 = o.r || fw * .92 * (o.thick || 1), tp = o.taper || .7, ankle = o.ankle || 2 * S.h - .2, ay = ground - .7;
  const hip = o.hip || ay - CUT.reduce((a, b) => a + b) / 8 + 1, bone = o.bone || (hip - ankle + .1) / 2, z = (hip - ankle) / 9.6, cuff = o.cuff == null ? r0 * tp * .75 : o.cuff, half = o.half || fw;
  const def = { id: o.id, cw, ch, axD: mid, ay, anchor: J.anchor, pitch: .34, edge: mats.jean.edge, mats, still: 1,
    leg: { hip, half, stand: half, track: o.track || half * .9, ankle, level: o.stand, split: o.stand ? (o.split == null ? 1.8 : o.split) : 0, thigh: bone, shin: bone },
    walk: Object.assign({ step: 5.4 * z, stance: .56, lift: 2 * Math.sqrt(z), heel: .5, toeUp: .4, toeOff: .75, bob: [1, 1, 0, 0] }, o.walk),
    rig: J.dir.map(({ th, ...r }) => r), idleBob: o.breathe ? J.bob.map(() => [0, 1]) : J.bob,
    figure(G, P) {
      const side = Math.cos(G.th), far = Math.abs(side) > .5 ? (side > 0 ? -1 : 1) : 0;      // the leg away from the camera is darker
      for (const L of P.legs) { const sh = L.side == far ? -(o.far || .4) : 0, g = 'leg' + L.side, w = L.side * 1.3;
        const fold = (f, r, u) => Math.sin(u * 1.9 + f * .9 + w) * (o.fold == null ? .11 : o.fold);   // creases in the cloth
        G.part(g, { mat: 'jean', shade: sh - .06, line: .4, tie: 1 }); const n = 16, H = L.hip, K = L.knee, A = L.ankle, mr = r0 * (.475 + tp / 2);
        for (let k = 0; k <= n * 2; k++) { const a = k <= n ? H : K, b = k <= n ? K : A, t = k <= n ? k / n : (k / n - 1) * (1 - cuff / bone), w1 = k <= n ? lerp(r0, mr, t) : lerp(mr, r0 * tp, t);
          G.ball([0, 1, 2].map(i => lerp(a[i], b[i], t)), [w1 + (k <= n ? r0 * .4 * (1 - t) : 0), w1, w1], null, fold) }
        if (kn) { const q = kn.r || 1.25; G.part('knee' + L.side, { mat: 'knee', shade: sh + .1, group: g, weight: 3 }); G.ball([K[0] + mr - q * .45, K[1], K[2] - .2], [q, q, q * .8]) }
        G.part('shoe' + L.side, { mat: 'shoe', shade: sh - .1, group: g, line: .4, tie: 1, weight: 1.2 });
        const ca = Math.cos(L.pitch), sa = Math.sin(L.pitch), P2 = (f, u) => [L.ankle[0] + f * ca - u * sa, L.ankle[1] * 1.1, L.ankle[2] + f * sa + u * ca];
        for (let k = 0; k <= 8; k++) { const f = lerp(-1.1, 2.5, k / 8) * k6, t = Math.max(0, k - 5); G.ball(P2(f, S.h - ankle - t * .1), [1.3 * k6, S.w, S.h - t * .1], null, (pf, pr, pu) => (pf - L.ankle[0]) * .07 - (pu - L.ankle[2] + ankle - S.h + .15) * .391 / S.h) } }
      G.part('hips', { mat: 'jean', shade: -.06 }); G.ball([-.1, 0, hip - .1 - P.bob], [r0 * 1.75, half + r0 * 1.1, Math.min(2.9, hip * .3)]) },
    // the stripe: every pixel of that leg level with one point on the shin, square to the shin on the screen
    face: o.band && (({ dir, pose, proj, own, parts, set }) => { const side = Math.cos(dir * Math.PI / 4), far = Math.abs(side) > .5 ? (side > 0 ? -1 : 1) : 0;
      for (const L of pose.legs) { const p = proj(...L.knee.map((v, i) => lerp(v, L.ankle[i], o.band.at))), k = proj(...L.knee), a = proj(...L.ankle); let ux = a[0] - k[0], uy = a[1] - k[1]; const n = Math.hypot(ux, uy); if (n < 1.5 || Math.abs(uy) > Math.abs(ux) * 2) { ux = 0; uy = 1 } else { ux /= n; uy /= n }
        const c = hex(o.band.c).map(v => L.side == far ? v * .7 | 0 : v), y0 = uy == 1 ? Math.floor(p[1]) + .5 : p[1];
        for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const q = own[y * cw + x]; if (q < 0 || parts[q].name != 'leg' + L.side) continue; const d = (x + .5 - p[0]) * ux + (y + .5 - y0) * uy; if (d > -.5 && d <= (o.band.w || 1) - .5) set(x, y, c) } } }),
    over({ out, dir, col, pose }) {
      const i4 = (x, y) => (y * cw + x) * 4, put = (x, y, p) => out.d.set(p[3] ? p : [0, 0, 0, 0], i4(x, y)), b = pose.bob, cut = CUT[dir], from = col < 2 ? col : (o.from || {})[dir] || 0;
      if (col < 2 && !stands(dir)) { const lc = o.standLegs ? o.standLegs[dir] : col; for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) put(x, y, o.breathe && col && y <= cut + 1 ? at(dir, 0, x, y ? y - 1 : 0) : at(dir, y > cut ? lc : col, x, y));
        const sf = (o.standFrom || {})[dir];
        if (sf) { const [f, m, dx] = sf, hung = (d, c, x, y) => { const p = at(d, c, x, y); return p[3] && o.keep && o.keep(p, x, y, d, (X, Y) => at(d, c, X, Y)) };   // both frames on the same feet: they hold still
          for (let y = cut + 1; y < ch; y++) for (let x = 0; x < cw; x++) { const X = m ? cw - x + dx : x - dx; put(x, y, hung(dir, col, x, y) ? at(dir, col, x, y) : hung(f, 0, X, y) ? [0, 0, 0, 0] : at(f, 0, X, y)) }
          // a slit between the leg and the cape is closed
          for (let y = cut + 1; y < ground - 4; y++) for (let x = 2; x < cw - 3; x++) if (!out.d[i4(x, y) + 3] && out.d[i4(x - 1, y) + 3] && (out.d[i4(x + 1, y) + 3] || out.d[i4(x + 2, y) + 3])) put(x, y, [...def.edge, 255]) }
        if (o.fix) o.fix({ dir, col, put, at: (x, y, c = 0) => at(dir, c, x, y) }); return }
      for (let y = 0; y <= cut + b; y++) for (let x = 0; x < cw; x++) { const p = y < b ? [0, 0, 0, 0] : at(dir, from, x, y - b); if (!p[3] && o.hem && y > cut + b - 6) continue; put(x, y, p) }   // a foot lifted behind a hem shows beside it
      if (o.keep) for (let y = cut + 1; y < ground; y++) for (let x = 0; x < cw; x++) { const p = at(dir, from, x, y); if (p[3] && o.keep(p, x, y, dir, (X, Y) => at(dir, from, X, Y))) put(x, y + b, p) }
      // where the hips jut out past the drawn legs, take the overhang in
      if (!o.hem) for (let y = cut + b; y > cut + b - 3; y--) for (const s of [1, -1]) { let x = s > 0 ? 9 : cw - 10; while (x > 8 && x < cw - 8 && !out.d[i4(x, y) + 3]) x += s;
        if (!out.d[i4(x, y + 1) + 3]) { put(x, y, [0, 0, 0, 0]); put(x + s, y, [...def.edge, 255]) } } } };
  return def };
