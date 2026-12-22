// Leah (survivor 21): the director's own sprite from the belt up, pixel for pixel, on legs drawn from code. leah_body.png holds
// the two standing frames of his ChatGPT atlas in the eight directions; the walk uses the first of them, so her face and
// hair hold still instead of changing from frame to frame. Only her trousers and shoes are drawn, in the colours of his.
const path = require('path'), PNG = require('../../../lib/png'), { hex, lerp } = require('./doll');
const R = (dark, ramp, at, edge) => ({ dark: hex(dark), ramp: ramp.map(hex), at, edge: hex(edge) });
const body = PNG.read(path.join(__dirname, 'leah_body.png'));
const mats = {
  jean: R('#130c0b', ['#251b17', '#30221e', '#3b2c26', '#493530', '#5a3f39', '#694c45'], [.12, .36, .56, .74, .92], '#0b0909'),
  shoe: R('#1c1412', ['#694c45', '#8c675e', '#a79693', '#c0b8a9', '#c3c5c5'], [.1, .34, .56, .8], '#1c1412'),
};
// Standing, the legs are his too: taken from whichever standing frame has whole feet (the front one is mended: its good
// shoe, mirrored). COL: which frame. The walk draws them.
const COL = [0, 0, 0, 1, 0, 1, 0, 0];
const CUT = [35, 35, 35, 36, 36, 36, 36, 36];           // the last row that is his, in each direction: the top of the trousers
const def = module.exports = {
  id: 'leah', cw: 44, ch: 50, axD: [22.5, 22, 22.5, 22.5, 22.5, 23, 23, 22], ay: 46.3, anchor: [22, 48], pitch: .34, edge: hex('#0b0909'), mats, still: 1,
  leg: { hip: 11.7, half: 2.1, stand: 2.5, track: 1.9, ankle: 2.1, thigh: 4.85, shin: 4.85, standF: { 1: -.7, 3: -.7 } },
  // step: half the distance between the feet at their widest
  walk: { step: 5.4, stance: .56, lift: 2, heel: .5, toeUp: .4, toeOff: .75, bob: [1, 1, 0, 0] },
  rig: [[22.5, 3], [21.5, 3.5], [22.5, 4], [22.5, 3.5], [22.5, 2.5], [22.5, 3.5], [22.5, 4], [22, 3.5]].map(([cx, half]) => ({ cx, chestY: 28, shoulderY: 26, half })),
  figure(G, P) {
    const side = Math.cos(G.th), far = Math.abs(side) > .5 ? (side > 0 ? -1 : 1) : 0;         // the leg away from the camera is darker
    for (const L of P.legs) { const sh = L.side == far ? -.4 : 0, g = 'leg' + L.side, w = L.side * 1.3;
      const fold = (f, r, u) => Math.sin(u * 1.9 + f * .9 + w) * .11;                                    // creases in the cloth
      G.part(g, { mat: 'jean', shade: sh - .06, line: .4, tie: 1 }); const n = 16, H = L.hip, K = L.knee, A = L.ankle;
      for (let k = 0; k <= n * 2; k++) { const a = k <= n ? H : K, b = k <= n ? K : A, t = k <= n ? k / n : k / n - 1, w1 = k <= n ? lerp(2, 1.65, t) : lerp(1.65, 1.4, t);
        G.ball([0, 1, 2].map(i => lerp(a[i], b[i], t)), [w1 + (k <= n ? .8 * (1 - t) : 0), w1, w1], null, fold) }
      G.part('shoe' + L.side, { mat: 'shoe', shade: sh - .1, group: g, line: .4, tie: 1, weight: 1.2 });
      const ca = Math.cos(L.pitch), sa = Math.sin(L.pitch), at = (f, u) => [L.ankle[0] + f * ca - u * sa, L.ankle[1] * 1.1, L.ankle[2] + f * sa + u * ca];
      for (let k = 0; k <= 8; k++) { const f = lerp(-1.1, 2.5, k / 8), t = Math.max(0, k - 5); G.ball(at(f, -.95 - t * .1), [1.3, 1.7, 1.15 - t * .1], null, (pf, pr, pu) => (pf - L.ankle[0]) * .07 - (pu - L.ankle[2] + 1.1) * .34) } }
    G.part('hips', { mat: 'jean', shade: -.06 }); G.ball([-.1, 0, 11.6 - P.bob], [3.5, 4.3, 2.9]) },
  over({ out, dir, col, pose }) {
    const at = (c, x, y) => { const j = ((dir * 50 + y) * 88 + c * 44 + x) * 4; return body.d.subarray(j, j + 4) }, put = (x, y, p) => out.d.set(p[3] ? p : [0, 0, 0, 0], (y * 44 + x) * 4), b = pose.bob;
    if (col < 2) { for (let y = 0; y < 50; y++) for (let x = 0; x < 44; x++) put(x, y, at(y > CUT[dir] ? COL[dir] : col, x, y));
      if (dir == 2) for (let y = 43; y < 48; y++) for (let x = 17; x < 23; x++) put(x, y, at(0, 45 - x, y)); return }
    for (let y = 0; y <= CUT[dir] + b; y++) for (let x = 0; x < 44; x++) put(x, y, y < b ? [0, 0, 0, 0] : at(dir == 3 ? 1 : 0, x, y - b));   // (3: the first frame has a grey smudge by her eye)
    // where his hips jut out past the drawn legs, take the overhang in
    const px = (x, y) => (y * 44 + x) * 4;
    for (let y = CUT[dir] + b; y > CUT[dir] + b - 3; y--) for (const s of [1, -1]) { let x = s > 0 ? 10 : 34; while (x > 9 && x < 35 && !out.d[px(x, y) + 3]) x += s;
      if (!out.d[px(x, y + 1) + 3]) { put(x, y, [0, 0, 0, 0]); put(x + s, y, [...def.edge, 255]) } } },
};
