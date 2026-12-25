// The Riot Guard (type 52): dark padded armour, a helmet with a clear visor, a baton; his long clear shield is a sheet of its own (rsh: whole, cracked, cracked badly), so that it can break; the sergeant (rsg) has a cap, a whistle
// between his teeth, a red sash, no shield. See ../horrors.js
'use strict';
const { FIG, palette, axes, at, into, inside, bones, solids, plate, step, WALK, RUN, RAD } = require('../horrors'), S = require('../../bosses/sculpt'), { add, lerp, nrm, sub, mix, cl } = S;
const smooth = x => x * x * (3 - 2 * x), sin = (f, n, o = 0) => Math.sin((f / n + o) * 2 * Math.PI);
const B = { hip: 15, hw: 3.9, th: 7.2, sh: 6.3, tl: 13, sw: 7.8, ua: 6.8, fa: 6.8, nk: .8, hr: 6, ft: 2.3, sd: 1.8, nf: .6, hf: .8 };
const SHW = 13.2, SH0 = 2.4, SH1 = 40;   // the shield: half its width, its lower and upper edge (px over the ground)
// where the shield is for a pose: its middle on the ground, the way it leans
const SHP = P => ({ f: 11 + (P.sf || 0), l: P.sl == null ? 1.6 : P.sl, z: P.sz || 0, lean: P.sn || 0 });
const STP = [[15, 3], [8, 12], [0, 6], [-8, 4], [-15, 10], [-7, 30], [9, 32], [17, 14]];
function pose(a, f, n, sg) {
  const u = f / n, L = step(sg || a === 'solo' ? WALK : STP, u), Q = step(sg || a === 'solo' ? WALK : STP, u + .5), s = sin(f, n), GR = (q, z = 21) => [8 + (q.sf || 0), 3.4, z - 15 + (q.sz || 0)];
  const base = { lean: 7, L: { t: 9, k: 10, o: 4 }, R: { t: -7, k: 8, o: 4 }, hd: [0, 2, 0], rh: { a: 34, o: 22, e: 66 }, z: -.6 };
  let P;
  if (a === 'stand') P = Object.assign(base, { z: -.6 + .35 * s, sz: .3 * s });
  else if (a === 'walk') P = Object.assign(base, { L: { t: L.t, k: L.k + 3, o: 3 }, R: { t: Q.t, k: Q.k + 3, o: 3 }, z: -.7 + .7 * Math.abs(sin(f, n, .06)), roll: 1.6 * s, tw: 3 * s, rh: { a: 34 + 6 * s, o: 22, e: 66 }, sz: .5 * Math.abs(s), sf: .5 * s });
  else if (a === 'solo') P = Object.assign(base, { lean: 14, L: { t: L.t * 1.25, k: L.k * 1.2, o: 3 }, R: { t: Q.t * 1.25, k: Q.k * 1.2, o: 3 }, z: -.6 + Math.abs(sin(f, n, .06)), roll: 2.4 * s, tw: 5 * s, rh: { a: 58 + 10 * s, o: 26, e: 74 }, sz: .8 * Math.abs(s), sf: 1 });
  else if (a === 'push') { const q = [[-3.4, -4, 8], [-4.6, -7, 10], [7, 20, 24], [4, 15, 22]][f]; P = Object.assign(base, { x: q[0] * .5, sf: q[0], lean: q[1], L: { t: q[2], k: 20, o: 5 }, R: { t: -q[2], k: 12, o: 5 }, z: -1.6, rh: { a: 10, o: 30, e: 80 }, sn: f > 1 ? 6 : -5, sz: f > 1 ? 1.5 : 0, hd: [0, -4, 0] }); }
  else if (a === 'bat') { const q = [[150, 24, 50, -14], [168, 20, 44, -22], [72, 6, 8, 16], [38, 10, 12, 18]][f]; P = Object.assign(base, { lean: f > 1 ? 16 : -2, tw: q[3], sf: f > 1 ? -1 : -2, sl: 4.4, L: { t: 18, k: 18, o: 5 }, R: { t: -14, k: 12, o: 5 }, z: -1.2, rh: { a: q[0], o: q[1], e: q[2] }, sn: -4 }); }
  else if (a === 'hit') P = Object.assign(base, { lean: -14, hd: [16, -10, 8], L: { t: 20, k: 14, o: 6 }, R: { t: -12, k: 16, o: 6 }, rh: { a: 60, o: 60, e: 40 }, sf: -2, sz: 1 });
  else if (a === 'blow') P = Object.assign(base, { lean: 0 + 3 * s, hd: [0, -12, 0], z: -.4, lh: { a: 20, o: 24, e: 60 }, rh: { a: 148, o: 30, e: 34 }, bl: 1 });
  else { const q = [[0, -10, 0], [-5, -26, 12], [-10.4, -58, 26], [-12.4, -84, 20], [-12.6, -88, 18]][f]; P = { z: q[0], x: -[0, 2, 6, 9, 9][f], lean: q[1], hd: [f * 6, -q[1] * .16, 0], L: { t: [14, 40, 70, 80, 82][f], k: [16, 60, 66, 24, 12][f], o: 12 }, R: { t: [-4, 22, 54, 84, 88][f], k: [14, 58, 70, 30, 14][f], o: 8 }, lh: { a: [30, 60, 100, 130, 134][f], o: 40, e: 20 }, rh: { a: [30, 70, 110, 100, 96][f], o: [40, 56, 60, 70, 74][f], e: 16 }, down: f }; }
  if (!P.lh) P.lh = sg ? { a: 18 + 8 * s, o: 16, e: 20 } : GR(P); return P;
}
function man(sg) {
  const pal = palette(), { C, R } = pal, LINE = C('#14161c'), SK = R('#4a5a48', '#6c7f60', '#8ea078', '#b2c096'), NAVY = R('#191e2a', '#283142', '#3b475e', '#56657f'), PAD = R('#1d2433', '#344056', '#53627c', '#7c8ca4', '#aab8ca'), BOOT = R('#14130f', '#25231f', '#3a3731'), HELM = R('#1a2130', '#33405a', '#566a88', '#8a9fb8', '#c8d6e4'), VIS = R('#3a5058', '#6a8a94', '#a4c4cc', '#e4f4f6'), RIM = C('#0d1016'), EYE = C('#ffd84a'), TOOTH = C('#d8d2b8'), MOUTH = C('#2a1418'), BAT = R('#1a1a1e', '#33343c', '#565864'), STRAP = C('#d8b43a'),
    RED = R('#5a1418', '#8e2226', '#c23a36', '#e8685a'), GOLD = R('#7a5a1c', '#b88c30', '#e8c25a', '#fff0b0'), WHITE = R('#a8a69c', '#d4d2c8', '#f4f2ea');
  function draw(a, f, n) {
    const P = pose(a, f, n, sg), J = bones(B, P), K = solids(), { cap, ell } = K, T = J.T, O = J.o, H = J.H, hc = J.hc, hp = v => at(hc, H, v), tp = v => at(O, T, v);
    for (const k of ['L', 'R']) { const g = J[k], G = 10 + (k === 'L' ? 0 : 3), M = axes(-g.s * 8, g.tp, 0);
      cap(G, 'cloth', add(g.h, [0, 0, .6]), g.k, 3.9, 3.1); cap(G, 'cloth', g.k, g.a, 3, 2.7); ell(G + 1, 'pad', add(lerp(g.k, g.a, .5), [.9, 0, 0]), [2.8, 3.1, 4], null, { k: 1 }); ell(G + 1, 'pad', add(g.k, [1.6, 0, .4]), [2.4, 2.9, 2.6], null, { k: 1 });
      ell(G + 2, 'boot', at(g.a, M, [1.6, 0, -.7]), [4.5, 2.9, 2.5], M); ell(G + 2, 'boot', at(g.a, M, [-1, 0, .4]), [2.9, 2.8, 2.9], M); }
    // padded vest, belt, shoulder and arm guards
    ell(20, 'cloth', tp([0, 0, 2]), [5.4, 6.4, 4.4], T, { k: 3 }); ell(20, 'vest', tp([.6, 0, 8]), [5.9, 7.7, 5.8], T, { k: 3 }); cap(20, 'vest', tp([.2, 4.6, 11]), tp([.2, -4.6, 11]), 3.6, 3.6, { k: 3 }); cap(21, 'pad', tp([.4, 4.4, .6]), tp([.4, -4.4, .6]), 5.4, 5.4, { k: 1 });
    cap(19, 'cloth', J.sh, add(J.nk, [0, 0, 1.4]), 3.4, 3.2);
    for (const k of ['l', 'r']) { const g = J[k], G = 30 + (k === 'l' ? 0 : 4); cap(G, 'cloth', g.s, g.e, 3.1, 2.6); cap(G, 'cloth', g.e, g.h, 2.6, 2.3); ell(G + 1, 'pad', add(g.s, [0, g.sd * .9, .7]), [3.5, 3.3, 3.3], T, { k: 0 }); cap(G + 1, 'pad', lerp(g.e, g.h, .18), lerp(g.e, g.h, .78), 2.9, 2.5, { k: 0 }); ell(G + 2, 'glove', add(g.h, g.d, .8), [2.2, 2.2, 2.2], null, { k: 0 }); }
    // the baton in his right hand (the sergeant's too), or lying beside him
    if (!(P.down > 2)) { const g = J.r, up = T[2], ax = nrm(add(add([0, 0, 0], g.d, a === 'bat' ? 1 : .25), a === 'bat' ? nrm(add(up, T[0], .4)) : up, a === 'bat' ? .5 : 1)), h0 = add(g.h, g.d, .8); cap(37, 'bat', add(h0, ax, -3), add(h0, ax, 14.5), 1.35, 1.35, { k: 0 }); }
    if (sg) {   // a peaked cap, a red band, the whistle on its cord, a sash
      ell(40, 'skin', hp([0, 0, .2]), [5.5, 5.3, 6], H, { k: 2 }); ell(40, 'skin', hp([1.6, 0, -3.4]), [4.6, 4.4, 3], H, { k: 2 }); for (const s of [1, -1]) { ell(41, 'skin', hp([-.4, s * 5.6, -.4]), [1.4, 1.1, 2.1], H, { k: 0 }); ell(43, 'eye', hp([5, s * 2.3, .6]), [.9, 1.1, .8], H, { k: 0, no: 1 }); } ell(42, 'skin', hp([5.8, 0, -1.2]), [1.4, 1.4, 1.1], H, { k: 1 });
      ell(50, 'cloth', hp([-.6, 0, 6.6]), [7.2, 7.6, 2.8], H, { k: 1 }); ell(51, 'red', hp([.1, 0, 3.7]), [6.5, 6.6, 1.9], H, { k: 0 }); ell(52, 'peak', hp([5.4, 0, 2.7]), [3.2, 4.8, .9], H, { k: 0 }); ell(53, 'gold', hp([6, 0, 5.8]), [1, 1.3, 1.5], H, { k: 0 });
      cap(54, 'gold', hp([6.4, 0, -3.4]), hp([9.4, 0, -3.6]), 1.05, 1.3, { k: 0 }); cap(24, 'red', tp([5.6, 5.4, 12]), tp([5.4, -4.4, 2]), 1.7, 1.7, { k: 0 });
    } else {      // the helmet, the visor over a face that is no longer well
      ell(40, 'skin', hp([.6, 0, -1.6]), [5.2, 4.9, 5], H, { k: 1.4 }); ell(41, 'mouth', hp([5.2, 0, -4]), [.8, 2.3, 1.1], H, { k: 0, no: 1 }); for (const s of [-1, 0, 1]) ell(42, 'tooth', hp([5.8, s * 1.4, -3.5]), [.5, .55, .7], H, { k: 0, no: 1 });
      for (const s of [1, -1]) ell(43, 'eye', hp([5.3, s * 2.2, -.2]), [.7, 1.1, .8], H, { k: 0, no: 1 });
      ell(50, 'helm', hp([-.7, 0, 1.6]), [7.4, 7.1, 6.5], H, { k: 1.6 }); cap(50, 'helm', hp([-4.4, 3.6, -3]), hp([-4.4, -3.6, -3]), 2.7, 2.7, { k: 2.4 }); for (const s of [1, -1]) cap(50, 'helm', hp([-1, s * 5.6, -1]), hp([-1.4, s * 5.2, -4.4]), 1.7, 1.5, { k: 2 }); cap(51, 'rim', hp([4.2, 4.6, 3.2]), hp([6.4, 0, 3.6]), .9, .9, { k: 0, no: 1 }); cap(51, 'rim', hp([4.2, -4.6, 3.2]), hp([6.4, 0, 3.6]), .9, .9, { k: 0, no: 1 });
      cap(44, 'strap', hp([-1, 5.4, -4.6]), hp([3.4, 0, -6.4]), .7, .7, { k: 0, no: 1 }); cap(44, 'strap', hp([-1, -5.4, -4.6]), hp([3.4, 0, -6.4]), .7, .7, { k: 0, no: 1 });
    }
    const band = q => { const z = q[2]; return z > 4.6 && z < 7.6; };
    const mats = { cloth: { ramp: NAVY }, glove: { ramp: BOOT }, pad: { ramp: PAD, tex: h => 0 }, boot: { ramp: BOOT }, bat: { ramp: BAT }, skin: { ramp: SK }, eye: { flat: 1, ramp: [EYE] }, mouth: { flat: 1, ramp: [MOUTH] }, tooth: { flat: 1, ramp: [TOOTH] }, strap: { flat: 1, ramp: [STRAP] }, rim: { flat: 1, ramp: [RIM] }, red: { ramp: RED }, gold: { ramp: GOLD, gain: 1.15 }, peak: { ramp: HELM, gain: 1.1 },
      // GUARD across the chest and the back, too small to read, there all the same
      vest: { ramp: PAD, pick: h => { const q = inside(O, T, h.p); return q[2] > 7.4 && q[2] < 9.6 && Math.abs(q[1]) < 4.8 && Math.abs(q[0]) > 3 ? (Math.floor(q[1] + 20) % 2 || Math.floor(q[2]) % 2 ? [WHITE[1], WHITE[1], WHITE[2], WHITE[2]] : null) : null; } },
      // a visor over the front of the helmet: one sees his face through it, with a bright streak
      helm: { ramp: HELM, gain: 1.1, pick: h => { const q = inside(hc, H, h.p); if (Math.abs(q[1]) < 1.15 && q[2] > .5) return GOLD; return null; } } };
    const s = SHP(P), e = O[0] - (P.x || 0); return { parts: K.P, mats, pts: [[s.f + e, s.l, s.z], add(J.r.h, J.r.d, 1)], pitch: a === 'die' ? 14 + 18 * Math.max(0, (f - 1) / 3) : 0 };
  }
  return { cell: [96, 92], anchor: [48, 68], pal, line: LINE, draw, gap: 2.2 };
}
FIG.rio = Object.assign(man(0), { anims: { stand: [2, 1.6], walk: [8, 8], solo: [8, 12], push: [4, 7, 1], bat: [4, 8, 1], hit: [1, 8, 1], die: [5, 9, 1] } });
FIG.rsg = Object.assign(man(1), { anims: { stand: [2, 1.6], walk: [8, 9], solo: [8, 13], blow: [2, 7], bat: [4, 8, 1], hit: [1, 8, 1], die: [5, 9, 1] } });
// ---------- the shield: a tall curved sheet of clear plastic with a dark rim, a white band that says STOP, a handle seen through it ----------
{
  const pal = palette(), { C } = pal, RIM = C('#1a2230'), RIM2 = C('#41546c'), CL = C('#bfe0f0', 58), CLD = C('#9cc4d8', 70), CLL = C('#ffffff', 135), BAND = C('#e9eef2', 225), BANDD = C('#b9c6d0', 225), INK = C('#1c2836'), CRK = C('#ffffff', 235), CRKD = C('#54788e', 210), GRIP = C('#28313e', 200), LINE = C('#10151e');
  const STOP = ['.##.###..#..##.', '#....#..#.#.#.#', '.#...#..#.#.##.', '..#..#..#.#.#..', '##...#...#..#..'];
  // cracks: from two blows, ragged lines outwards (seeded, the same in every direction)
  const rnd = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6D2B79F5 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296), web = (x0, y0, n, r, seed) => { const R = rnd(seed), L = []; for (let i = 0; i < n; i++) { let a = i / n * 6.283 + R() * .7, x = x0, y = y0, m = r * (.5 + R() * .5); for (let k = 0; k < 5; k++) { const X = x + Math.cos(a) * m / 5, Y = y + Math.sin(a) * m / 5; L.push([x, y, X, Y]); x = X; y = Y; a += (R() - .5) * 1.1; } } return L; };
  const CR = [[], web(4, 24, 7, 15, 7), web(4, 24, 9, 21, 7).concat(web(-6, 12, 8, 17, 23), web(-5, 35, 6, 12, 91))], near = (L, u, v, w) => { for (const [a, b, c, d] of L) { const x = c - a, y = d - b, t = cl(((u - a) * x + (v - b) * y) / (x * x + y * y || 1), 0, 1); if (Math.hypot(u - a - x * t, v - b - y * t) < w) return 1; } return 0; };
  const D = { cell: [72, 76], anchor: [36, 62], pal, line: LINE, anims: { s0: [1, 1], s1: [1, 1], s2: [1, 1] }, json: { hw: SHW, h: SH1 } };
  // painted by hand: a ray through each pixel against the curved sheet (a piece of a cylinder standing on the ground), no light but its own
  D.paint = (a, f, yaw) => { const k = +a[1], [w, h] = D.cell, [ax, ay] = D.anchor, o = new Uint8Array(w * h), cy = Math.cos(yaw * RAD), sy = Math.sin(yaw * RAD), sp = Math.sin(14 * RAD), cp = Math.cos(14 * RAD), seg = [], N = 40;
    // the sheet as narrow upright strips, from the far ones to the near ones
    for (let i = 0; i < N; i++) { const u0 = -SHW + i / N * SHW * 2, u1 = u0 + SHW * 2 / N, g = u => { const c = -2.6 * (u / SHW) ** 2; return [c, u]; }, p = g((u0 + u1) / 2), X = p[0] * cy + p[1] * sy, Y = p[0] * sy - p[1] * cy, n = [cy + p[1] / SHW * .55 * sy, sy - p[1] / SHW * .55 * cy]; seg.push({ u: (u0 + u1) / 2, X, Y, n, w: Math.max(1, Math.abs((g(u1)[0] - g(u0)[0]) * cy + (u1 - u0) * sy)) }); }
    seg.sort((p, q) => p.Y - q.Y); const back = sy < -.01, put = (x, y, c) => { if (x >= 0 && y >= 0 && x < w && y < h) o[y * w + x] = c; };
    for (const s of seg) for (let z = SH0; z <= SH1; z += .5) { const x0 = Math.round(ax + s.X - s.w / 2 - .25), x1 = Math.round(ax + s.X + s.w / 2 - .25), y = Math.round(ay - (z * cp - s.Y * sp) - .5), e = SHW - Math.abs(s.u), top = SH1 - z, bot = z - SH0, corner = (e < 2.2 && top < 2.2 && (2.2 - e) ** 2 + (2.2 - top) ** 2 > 5) || (e < 2.2 && bot < 2.2 && (2.2 - e) ** 2 + (2.2 - bot) ** 2 > 5); if (corner) continue; let c;
        if (e < 1.1 || top < 1.1 || bot < 1.1) c = z > 22 && e < 1 ? RIM2 : RIM; else if (z > 12.6 && z < 21.6) c = s.u < 8 ? BAND : BANDD; else { const lit = s.u - z * .35; c = (((lit % 23) + 23) % 23 < 2.2) ? CLL : s.n[0] < -.35 ? CL : CLD; if (back && Math.abs(z - 19) < 1.2 && Math.abs(s.u - 1) < 5.4) c = GRIP; }
        if (k && near(CR[k], s.u, z - 2, .42)) c = CRK; else if (k && c !== RIM && c !== RIM2 && near(CR[k], s.u + .7, z - 2.7, .34)) c = CRKD; for (let x = x0; x <= Math.max(x0, x1 - 1); x++) put(x, y, c); }
    if (sy > .01) { const k0 = Math.abs(sy) > .9 ? 1 : .66, cx = ax, by = Math.round(ay - 17.1 * cp) - 2; for (let vv = 0; vv < 5; vv++) for (let uu = 0; uu < 15; uu++) { if (STOP[vv][uu] !== '#') continue; const x = Math.round(cx - .5 + (uu - 7) * k0), t = (by + vv + (k0 < 1 ? Math.round((uu - 7) * -.16 * Math.sign(cy)) : 0)) * w + x; if (o[t] === BAND || o[t] === BANDD) o[t] = INK; } }
    const q = o.slice(); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const t = j * w + i; if (!o[t] && ((i && o[t - 1]) || (i < w - 1 && o[t + 1]) || (j && o[t - w]) || (j < h - 1 && o[t + w]))) q[t] = LINE; } return q; };
  FIG.rsh = D;
}
