// Leah (survivor 21), drawn from her selection photo: a messy dark-brown bun with loose curls, a long electric-blue streak
// on her right, brown eyes with winged liner, blushed cheeks, silver earrings, a black choker, a crimson tank with a pale
// moon, charcoal sleeves (the shoulders only: the game draws her arms). The photo stops at the waist: below it she has
// charcoal jeans, a belt and pale sneakers, as in the director's sheets.
const { hex, lerp } = require('./doll');
const R = (dark, ramp, at, edge) => ({ dark: hex(dark), ramp: ramp.map(hex), at, edge: edge && hex(edge) });
const mats = {
  hair: R('#241416', ['#2f1c1d', '#462a2b', '#613d39', '#80554c'], [.12, .55, .9], '#160c0e'),
  curl: R('#2a1819', ['#3a2222', '#553432', '#764a42', '#9a6b5b'], [.1, .5, .86], '#160c0e'),
  blue: R('#0b2f8a', ['#0f45b8', '#1a68ec', '#3a8dff', '#86c1ff'], [.05, .42, .82], '#08163c'),
  skin: R('#a0502f', ['#c9713f', '#ee9a62', '#fdb983', '#ffcf9f'], [-.1, .3, 1.02], '#3a1a12'),
  tank: R('#4a0c18', ['#6e1424', '#961d30', '#b52a3e', '#cf4354'], [.05, .5, .9], '#24070d'),
  sleeve: R('#1c1316', ['#2f2226', '#43323a', '#584450', '#6b5662'], [.1, .5, .88], '#140d0f'),
  choker: R('#0f0a0c', ['#1a1214', '#2a1f22', '#3c2e32', '#3c2e32'], [.2, .6, .9]),
  jean: R('#1a1518', ['#2e262b', '#453a41', '#5b4e56', '#75666e'], [.08, .5, .86], '#120d10'),
  belt: R('#1c0f0a', ['#4a2a18', '#6b4025', '#855433', '#855433'], [.2, .6, .9]),
  shoe: R('#54474a', ['#a39296', '#cfc3c4', '#ece4e3', '#ffffff'], [.05, .45, .85], '#241a1c'),
};
const def = module.exports = {
  id: 'leah', cw: 44, ch: 50, ax: 22, ay: 46.3, anchor: [22, 48], pitch: .34, darken: .8, edge: hex('#160c0e'), mats,
  leg: { hip: 11.8, half: 1.9, stand: 2.2, track: 1.7, ankle: 2.1, thigh: 5, shin: 4.95, standF: { 1: -.7, 3: -.7 } },
  // step: half the distance between the feet at their widest; short steps, as the director asked
  walk: { step: 4, stance: .56, lift: 2.2, heel: .5, toeUp: .4, toeOff: .75, bob: [1, 1, 0, 0] },
  rig: [3, 4, 4.5, 4, 3, 4, 4.5, 4].map(half => ({ cx: 22, chestY: 28, shoulderY: 26, half })),
  figure(G, P) {
    const b = -P.bob, up = p => [p[0], p[1], p[2] + b, p[3]];
    // ---- legs ----
    const side = Math.cos(G.th), far = Math.abs(side) > .5 ? (side > 0 ? -1 : 1) : 0;         // the leg away from the camera is a shade darker
    for (const L of P.legs) { const sh = L.side == far ? -.5 : 0, g = 'leg' + L.side;
      G.part(g, { mat: 'jean', shade: sh, line: .4, tie: 1 }); G.tube([[...L.hip, 1.95], [...L.knee, 1.45], [...L.ankle, 1.2]], 14);
      G.part('shoe' + L.side, { mat: 'shoe', shade: sh, group: g, line: .4, tie: 1, weight: 1.2 });
      const ca = Math.cos(L.pitch), sa = Math.sin(L.pitch), at = (f, u) => [L.ankle[0] + f * ca - u * sa, L.ankle[1] * 1.12, L.ankle[2] + f * sa + u * ca];
      for (let k = 0; k <= 8; k++) { const f = lerp(-1, 2.5, k / 8), t = Math.max(0, k - 5); G.ball(at(f, -.95 - t * .1), [1.3, 1.65, 1.15 - t * .1]) } }
    // ---- body ----
    G.part('hips', { mat: 'jean' }); G.ball(up([-.3, 0, 12.8]), [2.6, 3.5, 2.2]);
    G.part('belt', { mat: 'belt', weight: 1.2 }); G.ball(up([0, 0, 14.7]), [2.6, 3.3, 1.4], (f, r, u) => Math.abs(u - 14.7 - b) < .6);
    G.part('tank', { mat: 'tank', line: .4 });
    G.ball(up([0, 0, 17]), [2.4, 3, 2.8], (f, r, u) => u > 15.2 + b); G.ball(up([.1, 0, 19.6]), [2.6, 3.7, 2.7]);
    for (const s of [1, -1]) G.ball(up([1.3, s * 1.5, 19.4]), 1.7);
    G.part('chest', { mat: 'skin' }); G.ball(up([.35, 0, 21]), [2.6, 2.6, 1.7], (f, r, u) => u > 20.5 + b && f > .4);
    G.part('sleeves', { mat: 'sleeve', line: .3 }); for (const s of [1, -1]) G.ball(up([-.1, s * 3.8, 20.2]), [1.7, 1.6, 2]);
    G.part('neck', { mat: 'skin', shade: -.35 }); G.tube([[0, 0, 21, 1.6], [.1, 0, 24, 1.5]].map(up), 6);
    G.part('choker', { mat: 'choker', weight: 1.5 }); G.ball(up([.1, 0, 22.4]), [2, 2, 2], (f, r, u) => Math.abs(u - 22.4 - b) < .85);
    // ---- head ----
    G.part('head', { mat: 'skin', line: .5, shade: .22 });
    G.ball(up([.2, 0, 30.6]), [6.9, 7.3, 6.8]); G.ball(up([1.3, 0, 27]), [5.3, 5.6, 4.2]);
    G.part('ears', { mat: 'skin', shade: -.15, line: .3 }); for (const s of [1, -1]) G.ball(up([-.6, s * 7.2, 28.8]), [1.3, .8, 1.7]);
    def.hair(G, P, up) },
  hair(G, P, up) {
    const b = -P.bob, sw = P.swing * .3;
    // the cap: hair pulled back to the bun, strands running up to it
    const line = r => { const x = r + 1; return 33.9 - .05 * x * x };                       // the hairline over the face
    G.part('cap', { mat: 'hair', line: .3 });
    G.ball(up([-.7, 0, 31.4]), [7.5, 8, 7.6], (f, r, u) => { u -= b; return u > 26.4 && f < -.8 - Math.max(0, 29 - u) * .5 || u > line(r) },
      (f, r, u) => { u -= b; return Math.sin(Math.atan2(r + .6, u - 24 + (f + 4) * .5) * 11) * .26 });
    // the bun: a loose pile of thick loops on the crown, toward the back and her left
    const B = [-2.8, -1.6, 38.8];
    G.part('bun', { mat: 'curl', line: .5 }); G.ball(up(B), [4.6, 5.2, 3.8], null, (f, r, u) => Math.sin(Math.atan2(u - 37.5 - b, r + 1.4 + f * .5) * 5) * .22);
    [[1.4, -2.6, 1, 2, .3], [1, 2, 1.4, 2, 1.1], [-2.4, 2.4, .4, 2, 2], [-2.6, -2, .8, 2, 2.7]].forEach(([f, r, u, q, a], i) => {
      G.part('loop' + i, { mat: 'curl', line: .5, group: 'loops' + i }); const pts = [];
      for (let k = 0; k <= 7; k++) { const t = a + k / 7 * 4.6; pts.push(up([B[0] + f + Math.sin(a) * Math.cos(t) * q, B[1] + r + Math.cos(a) * Math.cos(t) * q, B[2] + u + Math.sin(t) * q, 1.15])) } G.tube(pts, 5) });
    // her left: a swoop from the parting over the brow and back behind the ear
    G.part('swoop', { mat: 'curl', line: .4 }); G.tube([[5.2, .4, 36.4, 1.3], [5.4, -3.8, 35, 1.6], [2.6, -6.9, 33, 1.5], [-.6, -7.8, 31.4, 1.2]].map(up), 14);
    // loose curls: off the bun, at the temples and the nape
    const curls = [
      [[-5.6, 2.6, 38, 1], [-8, 4.4, 39, .9], [-9.2, 4.6, 36.6, .85], [-8.2, 4.6, 34.4, .7]],
      [[-2.4, -5, 40, 1], [-2.6, -7.4, 40.4, .95], [-2.4, -8.8, 39, .9], [-2.6, -8.2, 37.2, .85], [-2.4, -7, 37, .7]],
      [[-2, -7, 36.4, .8], [-2.2, -9.6, 36, .8], [-2, -10.6, 34, .75], [-2.2, -9.8, 32.2, .65]],
      [[-1.6, 2.6, 40, 1], [-1.6, 4.8, 40.2, .95], [-1.4, 6.2, 39, .9], [-1.4, 6.2, 37.4, .8]],
      [[-6.6, 3, 28, 1], [-7.2, 3.6, 25.8, .9], [-6.4, 3.3 + sw, 23.8, .8], [-7.2, 4 + sw * 2, 21.8, .6]],
      [[-6.6, -2.8, 28, 1], [-7.2, -3.4, 26, .9], [-6.4, -3 + sw, 24.2, .8], [-7, -3.8 + sw * 2, 22.6, .6]],
      [[.6, -7.4, 32.4, 1.1], [.6, -8.6, 29.6, 1], [1.2, -7.9, 26.8, .85], [.6, -8.7 + sw, 24.2, .6]],
      [[-3.2, 7.2, 31, 1.1], [-3.8, 8.3, 28.6, 1], [-3.2, 7.6, 26, .85], [-3.8, 8.3 + sw, 23.8, .6]]];
    curls.forEach((c, i) => { G.part('curl' + i, { mat: 'curl', line: .5 }); G.tube(c.map(up), 9) });
    // the blue streak: from the parting, over her right brow, down past her cheek to below the chin
    const st = [[3, -.8, 38, 1.1], [5.2, 1.9, 36.6, 1.6], [3.2, 6, 34.4, 1.7], [-.4, 8, 32, 1.55], [-.7, 8.6, 28.6, 1.4], [-1.9, 8, 25.2 + sw * .5, 1.2], [-1, 8.7 + sw * 2, 21.8, .7]];
    // seen from her left it hangs in front of the far cheek, as in the photo (it would hide her face from her right)
    const fw = { 3: 4.2, 4: 7.4 }[G.dir] || 0; if (fw) st.forEach((p, i) => { if (i > 1) { p[0] += fw * Math.min(1, (i - 1) / 2); if (G.dir == 4) p[1] -= 3 } }); if (G.dir == 4) st.length = 5;
    G.part('streak', { mat: 'blue', line: .5, weight: 1.15 }); G.tube(st.map(up), 14) },
  // ---- the face, placed pixel by pixel ---- (cell pixels, standing; the walk's bob moves it all). K liner, W white, I / i
  // iris, b brow, N nose, B blush, L / l lips, S skin, e / E silver, M moon. Left views are the right ones mirrored
  // (x -> 43 - x), but not her hair, so only the face is shared.
  face({ dir, pose, set }) {
    const key = { K: '#1a0d0c', W: '#fffaf4', I: '#a3561e', i: '#d98a3c', b: '#4a2618', N: '#d5743f', B: '#f28a62', L: '#d94f4b', l: '#f28d7c', S: '#fdb983', e: '#f2f5fb', E: '#aeb4c2', M: '#f0cfc6' };
    const px = (x0, y0, rows, mir) => rows.forEach((r, j) => [...r].forEach((c, i) => key[c] && set(mir ? 43 - x0 - i : x0 + i, y0 + j + pose.bob, key[c])));
    const three = ['.bb....bb.', '..........', 'KKKK...KKK', '.WKI...WKI', '.WKI...WKI', '.WWi.N.WWi', 'BB.....BB.', '....LLLL..', '.....ll...'], side = ['.bbb.', '.....', 'KKKK.', '.WKI.', '.WKI.', '.WWi.S', 'BB...S', '...LL', '...l.'];
    if (dir == 2) { px(16, 15, ['..bb....bb..', '............', 'KKKK....KKKK', '.WKI....WKI.', '.WKI....WKI.', '.WWi.N..WWi.', 'BB........BB', '....LLLL....', '.....ll.....']);
      px(28, 21, ['e', 'E', 'E']); px(15, 22, ['e', 'E']); px(21, 25, ['e', '.', '.M', 'M', 'M..M', '.M']) }
    if (dir == 1) { px(18, 15, three); px(17, 22, ['e', 'E']); px(23, 25, ['e', '.', '.M', 'M', 'M', '.M']) }
    if (dir == 3) { px(18, 15, three, 1); px(26, 21, ['e', 'E', 'E']); px(20, 25, ['e', '.', '.M', 'M', 'M', '.M']) }
    if (dir == 0) px(24, 15, side);
    if (dir == 4) { px(24, 15, side, 1); px(23, 23, ['e', 'E', 'E']) }
    if (dir == 5) px(18, 24, ['E']) },
};
