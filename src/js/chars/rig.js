//# chars/rig.js — The character system: 8-direction bodies at screen resolution, a distance-driven walk, arms that really hold the gun, one picture per player for sprite, shadow and muzzle
// ---------- characters ----------
// A character with an entry in CRDEF is drawn by this system instead of the old two-direction sprite (PS / drawP):
//  * its body comes from an 8-direction atlas (1 art pixel = 1 screen pixel; made by tools/gen/<id>/), idle + walk frames;
//  * crTick (after the player moves, never while drawing) turns the body toward the aim a sector at a time and advances the
//    walk by the distance really travelled (backwards when backpedalling);
//  * crSnap builds one pose from that state: body frame, shoulders, both arms bent at the elbow to the gun's grip, the gun at
//    the exact aim angle, the barrel tip; draw, shadow and muzzle all use the same pose;
//  * crPic paints the pose into a small buffer (chars/pixels.js) — far arm, body, gun, near arm in depth order — and that one
//    picture is drawn, cast as the shadow (one silhouette, one opacity) and asked for the muzzle.
// Weapons without a grip setup yet, colour variants and downed players use the old drawing for now (stage 2).
var CRX = 1;                               // 1: new art where a character has it; F8 switches (comparisons until approved)
const CRB = 72, CRAX = 36, CRAY = 62;       // picture size and where the feet are in it
const CRO = pxC('#241a17');
const CRDEF = {
  dave: {
    ci: 0, src: 'data:image/png;base64,{{asset:chars/dave.png}}', j: {{json:assets/chars/dave.json}},
    cycle: 54,                             // pixels travelled per walk cycle (two steps): V16's slower cadence
    reach: 7, chest: 1, lift: .3,                    // how far in front of the chest the gun is held; grip this much below the chest row
    arm: { up: 4.4, lo: 4.2, r: 1.35, m: pxC('#76462b'), l: pxC('#a36537'), fm: pxC('#653e28'), fl: pxC('#8a5532') },
    hand: pxC('#efac73'), handD: pxC('#c98a5a')
  }
};
// Grip setups by gun index. A gun picture is pixel art at screen resolution; p = the grip (where the hands go), t = barrel tip.
const CRG = {
  0: { two: 1, rows: ['.########.', '#aaaaaaaa#', '#bbbbbbbb#', '##cc######', '.#cc#.....', '.####.....'], c: { '#': '#1c1a20', a: '#8e95a1', b: '#4b505b', c: '#2c2a31' }, p: [2.5, 3.5], t: [10, 1.5] }
};
const CRIM = {}, CRGP = {};
function crDef(p) { if (!p || p.v) return null; for (const k in CRDEF) if (CRDEF[k].ci === (p.ci || 0)) return CRDEF[k]; return null }
function crImg(D) {   // the atlas as a pixel buffer (once it has loaded)
  if (D.px) return D.px;
  let im = CRIM[D.j.id]; if (!im) { im = CRIM[D.j.id] = new Image(); im.src = D.src }
  if (!im.complete || !im.naturalWidth || typeof document == 'undefined') return null;
  try { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height); D.px = { w: c.width, h: c.height, d: d.data } } catch (e) { return null }
  return D.px;
}
function crGunPx(i) {
  if (CRGP[i]) return CRGP[i]; const G = CRG[i]; if (!G) return null;
  const b = pxNew(G.rows[0].length, G.rows.length); G.rows.forEach((r, y) => [...r].forEach((ch, x) => { if (G.c[ch]) pxSet(b, x, y, pxC(G.c[ch])) }));
  return CRGP[i] = { b, rot: {} };
}
// the gun turned to angle step k of 64, mirrored top-bottom when pointing left (so it is never upside down)
function crGunRot(i, k) { const g = crGunPx(i), G = CRG[i], key = k; if (g.rot[key]) return g.rot[key]; const a = k * Math.PI / 32, fy = Math.cos(a) < 0; return g.rot[key] = { b: pxRot(g.b, a, G.p[0], G.p[1], 12, fy), a, fy } }
function crOn(p) { const D = crDef(p); return !!(CRX && D && CRG[p.cur] && !(CH[p.ci || 0] && CH[p.ci || 0].dw) && crImg(D)) }
// ---------- state (simulation side) ----------
const crAD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
function crS(p) { let s = p._cr; if (!s) { const a = Number.isFinite(p.a) ? p.a : 0; s = p._cr = { dir: ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8, turn: 0, ph: 0, mv: 0, idle: 0 } } return s }
// after the player moved this update: (x0, y0) is where they were before it
function crTick(p, x0, y0, dt) {
  const D = crDef(p); if (!D) return; const s = crS(p); dt = Math.max(0, Math.min(.1, dt || 0));
  const dx = p.x - x0, dy = p.y - y0, dist = Math.hypot(dx, dy);
  // facing: the sector nearest the aim, kept a little past its edge so it never flickers; a big swing turns through the
  // sectors in between (40 ms each) instead of snapping round
  const a = Number.isFinite(p.a) ? p.a : 0, cur = s.dir * Math.PI / 4, off = crAD(a, cur);
  s.turn = Math.max(0, s.turn - dt);
  if (Math.abs(off) > Math.PI / 8 + .12 && s.turn <= 0) { s.dir = (s.dir + (off > 0 ? 1 : 7)) % 8; s.turn = .04 }
  // walking: the legs advance by the distance really covered (pushed against a wall, they slow down with you); walking
  // away from where the body faces plays the cycle backwards (backpedalling)
  s.mv = p.mv && dist > .05 ? 1 : 0;
  if (s.mv) { const fx = Math.cos(s.dir * Math.PI / 4), fy = Math.sin(s.dir * Math.PI / 4), back = (dx * fx + dy * fy) / dist < -.3; s.ph = ((s.ph + (back ? -1 : 1) * dist / D.cycle) % 1 + 1) % 1; s.idle = 0 }
  else s.idle += dt;
}
// ---------- the pose (drawing side; reads the state, changes nothing) ----------
function crSnap(p) {
  const D = crDef(p), J = D.j, s = crS(p), dir = s.dir, Dg = J.dir[dir];
  const col = s.mv ? J.idle + (Math.floor(s.ph * J.walk) % J.walk) : (s.idle % 2.4 < 1.6 ? 0 : 1);
  const bob = J.bob[dir][col], th = dir * Math.PI / 4, kg = J.kg;
  // cell coordinates → picture coordinates
  const ox = CRAX - J.anchor[0], oy = CRAY - J.anchor[1];
  const R = [-Math.sin(th), Math.cos(th) * kg];                      // the body's right side on screen
  const a = Number.isFinite(p.a) ? p.a : 0, k = ((Math.round(a / (Math.PI / 32)) % 64) + 64) % 64, qa = k * Math.PI / 32;
  // the grip: in front of the chest along the aim, foreshortened like the ground
  let gx = Math.cos(qa), gy = Math.sin(qa) / kg; const gn = Math.hypot(gx, gy); gx /= gn; gy /= gn;
  const chx = ox + Dg.cx, chy = oy + Dg.chestY + bob + D.chest;
  const G = [chx + gx * D.reach, chy + gy * D.lift * D.reach];   // lift < kg: aiming up or down moves the hands less than the ground would
  const GN = CRG[p.cur], g = crGunRot(p.cur, k), fy = g.fy, px = GN.p[0], py = fy ? GN.rows.length - GN.p[1] : GN.p[1], tx = GN.t[0], ty = fy ? GN.rows.length - GN.t[1] : GN.t[1];
  const T = [G[0] + (tx - px) * Math.cos(qa) - (ty - py) * Math.sin(qa), G[1] + (tx - px) * Math.sin(qa) + (ty - py) * Math.cos(qa)];
  // shoulders and depth (toward the camera = positive)
  const arms = [1, -1].map(side => {
    const S = [ox + Dg.cx + side * Dg.half * R[0], oy + Dg.shoulderY + bob + side * Dg.half * R[1] * .5];   // the far shoulder sits only a little higher
    const dS = side * Dg.half * Math.cos(th), dH = D.reach * gy;
    // the support hand sits a pixel behind the shooting hand on the grip
    const H = side == 1 ? G : [G[0] - Math.cos(qa) * .9, G[1] - Math.sin(qa) * .9];
    return { side, S, H, E: crElbow(S, H, D.arm.up, D.arm.lo, side, R), depth: (dS + dH) / 2, dS };
  }).sort((u, v) => u.dS - v.dS || u.S[0] - v.S[0]);
  return { D, J, dir, col, bob, ox, oy, k, qa, G, T, arms, gunD: D.reach * gy, gun: p.cur, key: dir + '|' + col + '|' + k + '|' + p.cur };
}
// elbow of a two-bone arm from shoulder S to hand H: of the two ways it can bend, the one that hangs lower and further out
// from the body (an elbow never rises over the shoulder toward the face)
function crElbow(S, H, u, l, side, R) {
  let dx = H[0] - S[0], dy = H[1] - S[1], d = Math.hypot(dx, dy) || 1e-6;
  if (d >= u + l) return [S[0] + dx * u / (u + l), S[1] + dy * u / (u + l)];   // stretched: straight arm
  const a = (u * u - l * l + d * d) / (2 * d), h = Math.sqrt(Math.max(0, u * u - a * a)), mx = S[0] + dx * a / d, my = S[1] + dy * a / d;
  const n = [-dy / d, dx / d], E1 = [mx + n[0] * h, my + n[1] * h], E2 = [mx - n[0] * h, my - n[1] * h];
  const score = E => (E[1] - S[1]) + .6 * side * ((E[0] - S[0]) * R[0] + (E[1] - S[1]) * R[1]) / (Math.hypot(R[0], R[1]) || 1);
  return score(E1) >= score(E2) ? E1 : E2;
}
// ---------- the picture ----------
const CRT = pxNew(CRB, CRB);
function crArm(b, D, A, far) {
  const t = pxClear(CRT), W = [A.H[0] - (A.H[0] - A.E[0]) * .35, A.H[1] - (A.H[1] - A.E[1]) * .35];
  pxLimb(t, [A.S, A.E, W], D.arm.r, { m: far ? D.arm.fm : D.arm.m, l: far ? D.arm.fl : D.arm.l });
  const hx = Math.floor(A.H[0] - .5), hy = Math.floor(A.H[1] - .5);
  pxSet(t, hx, hy, D.hand); pxSet(t, hx + 1, hy, D.hand); pxSet(t, hx, hy + 1, D.handD); pxSet(t, hx + 1, hy + 1, far ? D.handD : D.hand);
  pxOutline(t, CRO); pxBlit(b, t, 0, 0, CRB, CRB, 0, 0);
}
function crGun(b, P0) { const g = crGunRot(P0.gun, P0.k); pxBlit(b, g.b, 0, 0, g.b.w, g.b.h, Math.floor(P0.G[0]) - 12, Math.floor(P0.G[1]) - 12) }
function crPaint(b, P0) {
  const D = P0.D, J = P0.J, img = crImg(D); pxClear(b);
  // depth order: far arm, gun, near arm; whatever is behind the chest (depth < 0) goes under the body
  const L = [{ f: () => crArm(b, D, P0.arms[0], 1), d: P0.arms[0].depth }, { f: () => crGun(b, P0), d: P0.gunD - .5 }, { f: () => crArm(b, D, P0.arms[1], 0), d: P0.arms[1].depth }];
  for (const q of L) if (q.d < 0) q.f();
  pxBlit(b, img, P0.col * J.cell[0], P0.dir * J.cell[1], J.cell[0], J.cell[1], P0.ox, P0.oy);
  for (const q of L) if (q.d >= 0) q.f();
  return b;
}
// one canvas per player, repainted only when the pose changes
function crPic(p) {
  const P0 = crSnap(p); let c = p._crc;
  if (!c) { c = p._crc = { b: pxNew(CRB, CRB), key: '' }; if (typeof document != 'undefined' && document.createElement) { c.cv = document.createElement('canvas'); c.cv.width = c.cv.height = CRB; c.g = c.cv.getContext('2d'); c.id = c.g && c.g.createImageData ? c.g.createImageData(CRB, CRB) : null; c.sv = document.createElement('canvas'); c.sv.width = c.sv.height = CRB; c.sg = c.sv.getContext('2d') } }
  if (c.key !== P0.key) {
    crPaint(c.b, P0); c.key = P0.key;
    if (c.id) { c.id.data.set(c.b.d); c.g.clearRect(0, 0, CRB, CRB); c.g.putImageData(c.id, 0, 0) }
    if (c.sg) { c.sg.globalCompositeOperation = 'source-over'; c.sg.clearRect(0, 0, CRB, CRB); c.sg.drawImage(c.cv, 0, 0); c.sg.globalCompositeOperation = 'source-in'; c.sg.fillStyle = '#0a0710'; c.sg.fillRect(0, 0, CRB, CRB); c.sg.globalCompositeOperation = 'source-over' }
  }
  return { c, P0 };
}
// where the feet are in the world (the old sprite's foot line, so nothing moves on the map)
const crFeet = p => p.y + 18;
// ---------- hooks into the old drawing ----------
function crDrawP() {
  const { c, P0 } = crPic(P), fx = Math.round(P.x), fy = Math.round(crFeet(P));
  X.fillStyle = 'rgba(0,0,0,.28)'; X.beginPath(); X.ellipse(P.x, fy - 2, 9, 3, 0, 0, 7); X.fill();
  if (P.v == 9) slAura(fy, 30, 40);
  if (c.cv) { const sm = X.imageSmoothingEnabled; X.imageSmoothingEnabled = false; X.drawImage(c.cv, fx - CRAX, fy - CRAY); X.imageSmoothingEnabled = sm }
  if (P.fk > 0 && !WP[P.cur].rk && !WP[P.cur].nf) {     // muzzle flash at the barrel tip, along the aim
    const k = .8 + Math.random() * .5, fw = FS[P.cur][0] * k, fh = FS[P.cur][1] * k, LV = CLV(), LF = LV ? LV.f : ['#7ae8ff', '#2ab8e8', '#9af0ff'], LZ = WP[P.cur].lz || LV;
    X.save(); X.translate(fx - CRAX + P0.T[0], fy - CRAY + P0.T[1]); X.rotate(P0.qa);
    X.globalAlpha = .3; X.fillStyle = LZ ? LF[0] : '#ffd84a'; X.beginPath(); X.arc(fw * .4, 0, fw * .9, 0, 7); X.fill(); X.globalAlpha = 1;
    X.fillStyle = LZ ? LF[1] : '#ff9a2e'; X.fillRect(0, -fh / 2, fw, fh); X.fillStyle = LZ ? LF[2] : '#ffd84a'; X.fillRect(1, -fh / 2 + 1.5, fw * .8, fh - 3); X.fillStyle = '#fff8d8'; X.fillRect(1, -fh / 4, fw * .5, fh / 2);
    X.restore();
  }
}
function crMuzzle() { const { P0 } = crPic(P); return { x: Math.round(P.x) - CRAX + P0.T[0], y: Math.round(crFeet(P)) - CRAY + P0.T[1] } }
function crShadow(S) {
  const { c } = crPic(P); if (!c.sv) return; const fy = Math.round(crFeet(P));
  S = csAt(S, P.x, fy, P); X.save(); csOn(S, Math.round(P.x), fy); X.drawImage(c.sv, -CRAX, -CRAY); X.restore();
}
// wrap the old functions: new art when the player has it, the old drawing otherwise
{
  const d0 = drawP, m0 = muzzle, s0 = csP, u0 = updP;
  drawP = function () { if (crOn(P)) return crDrawP(); return d0() };
  muzzle = function () { if (crOn(P)) return crMuzzle(); return m0() };
  csP = function (S) { if (crOn(P)) return crShadow(S); return s0(S) };
  updP = function (dt) { const x = P.x, y = P.y, r = u0(dt); try { if (!P.dead && !P.dn) crTick(P, x, y, dt) } catch (e) {} return r };
}
addEventListener('keydown', e => { if (e.key == 'F8' || e.code == 'F8') { if (e.preventDefault) e.preventDefault(); if (e.repeat) return; CRX = CRX ? 0 : 1; try { FT.push({ x: P.x, y: P.y - 40, t: CRX ? 'NEW DAVE' : 'OLD DAVE', c: '#9be860', l: 1.2 }) } catch (_) {} } });
